'use strict';
// Run the release scripts in two independent VMs. Test doubles implement the
// public board callbacks, three persistence layers, and lifecycle events.
// No network APIs, login credentials or real player files enter this harness.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('dist/'+f,'utf8'),html=read('index.html');
assert(html.includes('data-tap-package="true"'));
const ids=[...html.matchAll(/\bid="([\w-]+)"/g)].map(x=>x[1]);
const code=new vm.Script([...html.matchAll(/<script src="([^"]+)"/g)].filter(x=>x[1]!=='three.js').map(x=>read(x[1])).join('\n'));
const world={setTimeout,clearTimeout,window:{}};
const {Road,Looks,CourtAccount,createCourtSaves,importCourtCareer}=vm.runInNewContext(
 ['match','arena','career','saves','account'].map(f=>read(f+'.js')).join('\n')+'\n;({Road,Looks,CourtAccount,createCourtSaves,importCourtCareer})',world);
const memory=()=>({web:new Map(),kv:new Map(),file:new Map()});
const pref='kungfu.court.v2',career='kungfu.changle.career.3',key=CourtAccount.key;
const idle=async()=>{for(let j=0;j<20;j++)await new Promise(r=>setImmediate(r))};
function services(db,account){
 const events={},calls=[],reads=[],deferred=[];
 const record=(kind,value)=>calls.push([account.id,kind,value]);
 const web={getItem:k=>db.web.get(k)??null,setItem:(k,v)=>db.web.set(k,v)};
 const tap={
  onHide(f){events.hide=f},onShow(f){events.show=f},
  getStorageSync:k=>db.kv.get(k)??'',setStorageSync:(k,v)=>db.kv.set(k,v),
  env:{USER_DATA_PATH:'tapfile://usr'},getFileSystemManager:()=>({
   readFileSync(k){if(!db.file.has(k))throw {errno:1300002};return db.file.get(k)},
   writeFileSync(k,v){db.file.set(k,v)}}),
  getLeaderboardManager:()=>({
   loadCurrentPlayerLeaderboardScore(o){
    assert.equal(o.collection,'public');reads.push(o.leaderboardId);
    const id=account.id;
    const send=()=>o.callback.onSuccess({currentUserScore:{user:{openid:id,name:'同名玩家'}}});
    if(account.wait){deferred.push(send);return}
    if(account.unavailable)return o.callback.onFailure(500001,'test');
    if(account.missing)return o.callback.onSuccess({currentUserScore:{user:{name:'同名玩家',unionid:'unused'}}});
    send()
   },
   submitScores(o){
    record('score',o.scores.map(s=>s.score).join('/'));
    if(account.reject)return o.callback.onFailure();
    o.callback.onSuccess({})
   }}),
  createAchievementManager(){let cb;return {registerListener(o){cb=o},unlockAchievement(o){
   record('badge',o.achievementId);
   if(account.reject)return cb.onAchievementFailure(o.achievementId,1,'offline');
   cb.onAchievementSuccess(0,o)
  }}},
  getUserInfo(){record('nickname')},
  requirePrivacyAuthorize(o){if(account.delayConsent)deferred.push(o.success);else o.success({})}
 };
 return {web,tap,events,calls,reads,deferred}
}
async function seed(db,id,rank,consent,player='测甲'){
 const {tap,web}=services(db,{id});
 const s=createCourtSaves(tap,()=>web,'',false,id?key(id):'');await s.open();
 const hero=Object.assign(Road.make(player,17,1,Looks.preset(8)),{rank,wins:rank,played:rank,xp:rank*120+22});
 for(let i=0;i<rank;i++)hero.runs[i]={games:1,stars:i%3+1,best:[9,4]};
 assert(Road.save(hero,s));
 s.setItem(pref,JSON.stringify({tapConsent:consent,win:rank,played:rank,sound:false,music:false,duoBest:player==='测甲'?7:0}));
 assert.equal(s.status(),'ok')
}
async function boot(db,id,flags={}){
 const account={id,...flags},env=services(db,account),{web,tap,events}=env;
 const el=()=>({style:{setProperty(){}},dataset:{},classList:{toggle(){},contains(){return false}},
  firstElementChild:{style:{}},lastElementChild:{style:{}},addEventListener(){},setAttribute(){},
  querySelectorAll(){
   return this.buttons=[...this.innerHTML.matchAll(/data-do="(.*?)" class="(.*?)" value="(.*?)"/g)].map(b=>({dataset:{do:b[1]},value:b[3],isConnected:true}))
  }});
 const e=Object.fromEntries(ids.map(x=>[x,el()]));e.game.dataset.tapPackage='true';e.identityCover.hidden=e.overlay.hidden=true;
 const document={createElement:el,getElementById:k=>e[k],addEventListener(k,f){events[k]=f}};
 const window={tap:flags.noHost?undefined:tap,location:{search:'',pathname:'/dist/index.html',hash:''},addEventListener(k,f){events[k]=f}};
 const context=vm.createContext({window,document,performance:{now:()=>0},localStorage:web,console,atob,setTimeout,clearTimeout,
  requestAnimationFrame(){},cancelAnimationFrame(){},innerWidth:780,innerHeight:360});
 code.runInContext(context);context.createView=()=>({render(){},resize(){}});await idle();
 const click=k=>{const b=e.panel.buttons.find(x=>x.dataset.do===k);assert(b,'expected '+k);return b.onclick()};
 const recover=async()=>{e.journey.onclick();click('legacy');await click('import');await idle()};
 return {...env,account,e,click,recover,document}
}
(async()=>{
 for(const mask of [0,1,2,3,4,5,6,7]){
  const db=memory(),other=memory();
  for(const [n,k] of ['web','kv','file'].entries())if(mask&(1<<n))other[k]=db[k];
  await seed(db,'A',3,1);
  const a=await boot(db,'A');assert.equal(a.e.lobbyName.textContent,'测甲');
  assert.equal(a.calls.filter(x=>x[1]==='badge').length,3);assert.deepEqual(a.calls.find(x=>x[1]==='score'),['A','score','6/7']);
  a.events.hide();a.account.id='B';
  const b=await boot(other,'B');assert.equal(b.e.beginText.textContent,'江湖生涯');assert.match(b.e.beginStage.textContent,/01/);assert.equal(b.calls.length,0);
  b.e.sound.onclick();assert(other.kv.has(key('B')+'kungfu.hoops.save.0'));
  const before=a.calls.length;a.events.show();await idle();a.events.online();await idle();
  assert.equal(a.calls.length,before);assert.equal(a.e.identityCover.hidden,false);assert.match(a.e.identityTitle.textContent,/已切换/);
  const back=await boot(db,'A');assert.equal(back.e.lobbyName.textContent,'测甲');assert.match(back.e.beginStage.textContent,/04/);
  assert(back.calls.every(x=>x[0]==='A'))
 }
 console.log('PASS A -> B -> A in 8 shared-store combinations. Independent saves and consent.');
 for(const rank of [1,6]){
  const db=memory();await seed(db,'A',3,1);await seed(db,'B',rank,0,'测乙');
  const [a,b]=await Promise.all([boot(db,'A'),boot(db,'B')]);
  assert.equal(a.e.lobbyName.textContent,'测甲');assert.equal(b.e.lobbyName.textContent,'测乙');
  assert(b.e.beginStage.textContent.includes(rank===1?'02':'07'));assert.equal(b.calls.length,0);
  b.e.league.onclick();b.click('t-terms');b.click('t-on');await idle();
  assert.deepEqual(b.calls.find(x=>x[1]==='score'),['B','score',rank===1?'1':'12']);
  assert(!b.calls.some(x=>x[2]==='KF_DUO'));b.click('t-terms');b.click('t-off');await idle();
  const again=await boot(db,'B');assert.equal(again.calls.length,0)
 }
 console.log('PASS both earlier and later B profiles, separate score totals, opt-in and revocation.');
 {
  const db=memory();await seed(db,'',3,1);const snapshot=structuredClone(db);
  const a=await boot(db,'A');assert.equal(a.e.beginText.textContent,'江湖生涯');assert.deepEqual(db,snapshot);
  a.e.journey.onclick();a.click('legacy');assert(!a.e.panel.innerHTML.includes('测甲'));a.click('home');
  assert.equal(a.e.beginText.textContent,'江湖生涯');await a.recover();
  assert.equal(a.e.lobbyName.textContent,'测甲');assert.match(a.e.beginStage.textContent,/04/);
  assert.equal(a.calls.length,0);assert.equal(JSON.parse(db.web.get(key('A')+pref)).tapConsent,0);
  assert(!JSON.parse(db.web.get(key('A')+pref)).duoBest);
  for(const store of Object.keys(db))for(const [k,v] of snapshot[store])assert.equal(db[store].get(k),v);
  const b=await boot(db,'B');await b.recover();assert.match(b.e.panel.innerHTML,/未能导入/);assert.equal(b.calls.length,0);
  assert(!db.web.has(key('B')+career));
  const again=await boot(db,'A');assert.equal(again.e.lobbyName.textContent,'测甲');assert.equal(again.calls.length,0);
  db.web.clear();const c=await boot(db,'C');await c.recover();assert.match(c.e.panel.innerHTML,/未能导入/)
 }
 console.log('PASS explicit import once only, original unchanged, no legacy score/consent, no auto-import.');
 {
  const db=memory();await seed(db,'A',3,1);
  const a=await boot(db,'A',{reject:true});assert(a.calls.length===4);
  a.events.hide();a.account.id='B';a.account.reject=false;a.events.show();await idle();
  a.events.online();await idle();assert.equal(a.calls.length,4);assert.match(a.e.identityTitle.textContent,/已切换/);
  const b=await boot(db,'A',{reject:true});b.account.id='B';b.events.online();await idle();
  assert.equal(b.calls.length,4);assert.match(b.e.identityTitle.textContent,/已切换/);
  const c=await boot(db,'A',{reject:true});c.account.wait=true;c.events.online();await idle();
  assert(c.deferred.length);c.events.hide();c.account.wait=false;c.account.id='B';c.events.show();await idle();
  c.deferred.shift()();await idle();assert.equal(c.calls.length,4);assert.match(c.e.identityTitle.textContent,/已切换/);
  const d=await boot(db,'A',{reject:true});d.events.hide();d.account.reject=false;d.events.show();await idle();assert.equal(d.calls.length,8);
  const u=await boot(db,'B',{delayConsent:true});u.e.league.onclick();u.click('t-terms');u.click('t-on');
  u.events.hide();u.account.id='A';u.events.show();await idle();u.deferred.shift()();await idle();
  assert.equal(u.calls.length,0);assert(!db.web.has(key('B')+pref))
 }
 console.log('PASS reconnect with/without hide, delayed identity and authorization, valid same-user retry.');
 {
  // Some clients have only the async TapTap key/value API. Acknowledge the
  // claim but drop the save itself to detect false-positive imports.
  const db=memory();await seed(db,'',3,1);
  let drop=true;
  const tap=world.window.tap={
   getStorage(o){setImmediate(()=>o.success({data:db.kv.get(o.key)||''}))},
   setStorage(o){setImmediate(()=>{
    if(!drop||o.key.endsWith('.claim'))db.kv.set(o.key,o.data);
    o.success({})
   })}
  };
  const web=()=>{throw Error('web disabled')};
  const make=async id=>{
   const store=createCourtSaves(tap,web,'',false,key(id));await store.open();
   const session={active:()=>true,verify:async()=>true,run:fn=>fn(),owner:key(id)};
   return {store,importOld:()=>importCourtCareer(session,store,web)}
  };
  const a=await make('A');assert.equal(await a.importOld(),false);assert.equal(Road.load(a.store),null);
  drop=false;assert.equal(await (await make('B')).importOld(),false);
  assert.equal((await a.importOld()).name,'测甲');
  const restart=await make('A');assert.equal(Road.load(restart.store).name,'测甲');
  assert.equal(JSON.parse(restart.store.getItem(pref)).tapConsent,0);
  assert.equal(await restart.importOld(),false);
 }
 console.log('PASS async-only import verifies persistence, same-owner retry after dropped writes.');
 for(const flags of [{noHost:true},{missing:true},{unavailable:true}]){
  const db=memory();await seed(db,'',3,1);const snapshot=structuredClone(db);
  const a=await boot(db,'B',flags);assert.match(a.e.identityTitle.textContent,/无法确认/);assert(!a.e.lobbyName.textContent);
  a.e.identityGuest.onclick();a.e.sound.onclick();a.e.league.onclick();assert.equal(a.calls.length,0);assert.deepEqual(db,snapshot)
 }
 console.log('PASS absent host, missing ID, lookup error: no storage access or platform writes in temporary play.');
})().catch(err=>{console.error(err);process.exitCode=1});
