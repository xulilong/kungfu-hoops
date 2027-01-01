'use strict';
// Native storage is shared across sessions. Every restart has fresh JS globals
// and a new, empty WebView. No real player data or score services are touched.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>fs.readFileSync('dist/'+f,'utf8');
const base=['match','arena','career','saves'].map(f=>read(f+'.js')).join('\n');
const api=new vm.Script(base+'\n;({Road,Looks,createCourtSaves})');
const fresh=()=>api.runInNewContext({setTimeout,clearTimeout});
const {Road,Looks}=fresh();
const career='kungfu.changle.career.3',prefs='kungfu.court.v2',slot=i=>'kungfu.hoops.save.'+i;
const db=()=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,s)=>m.set(k,s)}};
const host=m=>({getStorageSync:k=>m.get(k)??'',setStorageSync:(k,s)=>m.set(k,s)});
const file=m=>({env:{USER_DATA_PATH:'tapfile://usr'},getFileSystemManager:()=>({
 readFileSync(k,encoding){assert.equal(encoding,'utf8');if(!m.has(k))throw {errno:1300002};return m.get(k)},
 writeFileSync(k,s,encoding){assert.equal(encoding,'utf8');m.set(k,s)}
})});
const slow=(m,t=1)=>({
 getStorage({key,success,fail}){setTimeout(()=>m.has(key)?success({data:m.get(key)}):fail({errMsg:'getStorage:fail data not found'}),t)},
 setStorage({key,data,success}){setTimeout(()=>{m.set(key,data);success({})},t)}
});
async function start(tap,web=db(),preview=false){
 const {createCourtSaves}=fresh(),s=createCourtSaves(tap,()=>web,'',preview);await s.open();return s
}
const same=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
const idle=async s=>{for(let n=0;n<50&&s.status()==='pending';n++)await new Promise(r=>setTimeout(r,5));assert.equal(s.status(),'ok')};
const old=Object.assign(Road.make('阿琳',17,1,Looks.preset(8,6,180,1)),{rank:3,played:5,wins:3,xp:382,learned:[1],school:1,crew:[0],buddy:0});
old.runs[2]={best:[9,4],games:2,stars:3};
const settings={music:false,win:3,played:8,seen:['pole'],earned:['KF_FIRST'],tapConsent:0};
async function run(){
 // Pre-3.7.6 native snapshot, no WebView cache: load, spend and restart.
 for(const make of [host,file,slow]){
  const tap=make(new Map()),before=JSON.parse(JSON.stringify(old));
  before.stats=before.stats.slice(0,14);before.stats[13]=2;
  let storage=await start(tap);assert(Road.save(before,storage));await idle(storage);
  storage=await start(tap);const upgraded=Road.load(storage);
  same(upgraded.stats.slice(0,14),before.stats);
  assert.equal(upgraded.stats[14],0);assert.equal(Road.points(upgraded),Road.points(before));
  assert(Road.train(upgraded,14));assert(Road.save(upgraded,storage));await idle(storage);
  same(Road.load(await start(tap)),upgraded)
 }
 console.log('Native 14-slot career migration, contact training and cold restart passed');
 const w=db();w.setItem(career,JSON.stringify(old));w.setItem(prefs,JSON.stringify(settings));
 for(const make of [host,file,slow]){
  const m=new Map(),tap=make(m);let s=await start(tap,w);
  await idle(s);same(Road.load(s),old);
  s=await start(tap);const h=Road.load(s);same(h,old);same(JSON.parse(s.getItem(prefs)),settings);
  for(let n=0;n<8;n++){
   h.played++;h.rank++;h.xp+=100;
   if(n===7)h.videoBonus={day:'2026-12-30',time:17,count:1};
   assert(Road.save(h,s))
  }
  await idle(s);same(Road.load(await start(tap)),h);
  const entries=[...m].sort((a,b)=>JSON.parse(b[1]).rev-JSON.parse(a[1]).rev);
  assert.equal(entries.length,2);
  m.set(entries[0][0],'{');const back=Road.load(await start(tap));
  same(back,JSON.parse(entries[1][1]).hero);
  console.log(make.name,'migration, cold restart, rapid saves and corrupt current slot fallback passed')
 }
 const web=db();web.setItem(career,'{');web.setItem(career+'.bak',JSON.stringify(old));
 const mem=new Map(),files=new Map(),native={...host(mem),...file(files)};
 let s=await start(native,web);same(Road.load(s),old);
 const h=Road.load(s);h.rank=4;h.xp=509;assert(Road.save(h,s));mem.clear();
 s=await start(native);same(Road.load(s),h);assert(mem.size);
 files.clear();same(Road.load(await start(native)),h);assert(files.size);
 h.rank=26;Road.next(h);assert(Road.save(h,s));same(Road.load(await start(native)),h);
 const blocked={getItem(){throw Error('denied')},setItem(){throw Error('quota')}};
 s=await start(native,blocked);h.xp++;assert(Road.save(h,s));same(Road.load(await start(native,blocked)),h);
 const denied=await start({getStorageSync(){return ''},setStorageSync(){}},blocked);
 assert.equal(Road.save(old,denied),false);assert.equal(denied.status(),'error');
 const count=[...mem];const demo=await start(native,web,true);assert(!Road.load(demo));Road.save(old,demo);same([...mem],count);
 const row=mem.get(slot(0));let writes=0;
 await start({getStorageSync(){throw Error('unreachable')},setStorageSync(){writes++}},w);
 assert.equal(writes,0);assert.equal(mem.get(slot(0)),row);
 const asyncFiles=new Map();
 const fa={getFileSystemManager:()=>({
  readFile(o){setImmediate(()=>asyncFiles.has(o.filePath)?o.success({data:asyncFiles.get(o.filePath)}):o.fail({errno:1300002}))},
  writeFile(o){asyncFiles.set(o.filePath,o.data);setImmediate(o.success)}
 })};
 s=await start(fa,w);await idle(s);same(Road.load(await start(fa)),old);
 const bad=await start({getStorageSync(){throw Error('offline')},setStorageSync(){writes++}});
 assert(bad.unread());assert(!Road.save(old,bad));assert.equal(writes,0);
 const saved=[...mem];s=await start(host(mem),w);same(Road.load(s),h);same([...mem],saved);
 console.log('File-only async, platform cache eviction, blocked WebView, 2nd season, web backup, read error and preview isolation passed');
 // Broken sync shims must never take priority over a functioning async API.
 const shim=new Map(),trap=()=>{throw Error('method not supported')};
 const unsupported={...slow(shim),getStorageSync:trap,setStorageSync:trap};
 const silent={...slow(shim),getStorageSync(){return ''},setStorageSync(){}};
 const fallbackWeb=db();fallbackWeb.setItem(career,JSON.stringify(old));
 s=await start(silent,fallbackWeb);await idle(s);same(Road.load(await start(unsupported)),old);
 const updated=Road.load(s);updated.rank++;updated.played++;assert(Road.save(updated,s));await idle(s);
 same(Road.load(await start(unsupported)),updated);
 const staleWeb=db();staleWeb.setItem(career,JSON.stringify(old));
 const staleWindow=await start(silent,staleWeb);
 same(Road.load(staleWindow),updated);
 same(Road.load(await start(unsupported)),updated);
 const corrupt=new Map([[slot(0),'bad']]),emptyFiles=new Map();
 const guard=await start({...host(corrupt),...file(emptyFiles)});
 assert(guard.unread());assert(!Road.save(old,guard));assert.equal(emptyFiles.size,0);
 console.log('Sync exceptions, silent writes, stale fallbacks and damaged sole backup passed');
 const staged=db(),delayed=new Map(),device=host(delayed);
 const backup=await start(device,staged),profile=Road.make('阿龙',1);
 assert(Road.save(profile,backup));backup.setItem(prefs,'{"tapConsent":1}');
 device.setStorageSync=()=>{};
 profile.num=33;profile.look=Looks.preset(2,2,181,1);
 assert(Road.save(profile,backup));backup.setItem(prefs,'{"tapConsent":0}');
 assert.equal(backup.status(),'web');
 for(const storage of [staged,db()]){
  const healed=await start(host(delayed),storage);
  same(Road.load(healed),profile);assert.equal(JSON.parse(healed.getItem(prefs)).tapConsent,0);
  assert.equal(healed.status(),'ok')
 }
 const conflict=db();
 conflict.setItem('kungfu.hoops.save.mirror',JSON.stringify({v:1,rev:17,hero:profile,prefs:{tapConsent:0}}));
 const oldOptIn=new Map([[slot(0),JSON.stringify({v:1,rev:17,hero:profile,prefs:{tapConsent:1}})]]);
 const safe=await start(host(oldOptIn),conflict);
 assert.equal(JSON.parse(safe.getItem(prefs)).tapConsent,0);
 assert.equal(JSON.parse((await start(host(oldOptIn))).getItem(prefs)).tapConsent,0);
 const noSpace=await start({...slow(new Map()),setStorage(o){o.fail(Error('quota'))}},blocked);
 const result=new Promise(resolve=>noSpace.onStatus(resolve));
 Road.save(profile,noSpace);assert.equal(noSpace.status(),'pending');
 assert.equal(await result,'error');assert.equal(noSpace.status(),'error');
 console.log('Same-stage changes and consent survive native write failure and repair. Total storage failure reported.');
 await bootTest()
}
async function bootTest(){
 const html=read('index.html'),ids=[...html.matchAll(/\bid="([\w-]+)"/g)].map(x=>x[1]);
 const script=new vm.Script([...html.matchAll(/<script src="([^"]+)"/g)].filter(x=>x[1]!=='three.js').map(x=>read(x[1])).join('\n'));
 const m=new Map(),flags=[];
 async function boot(tap,search=''){
  const els={};const el=()=>({style:{setProperty(){}},classList:{toggle(){}},lastElementChild:{style:{}},firstElementChild:{style:{}},addEventListener(){},setAttribute(){},querySelectorAll:()=>[]});
  for(const id of ids)els[id]=el();
  els.overlay.hidden=true;
  const document={getElementById:id=>els[id],createElement:el,addEventListener(){}};
  const spy=()=>flags.push('unexpected consent, nickname, or sync');
  const window={document,location:{search,pathname:'/dist/index.html',hash:''},addEventListener(){},
   tap:{...tap,requirePrivacyAuthorize:spy,getLeaderboardManager:()=>({loadCurrentPlayerLeaderboardScore:({callback})=>callback.onSuccess({currentUserScore:{user:{openid:'resume'}}}),submitScores:spy}),createAchievementManager:spy,getUserInfo:spy}};
  const ctx=vm.createContext({window,document,performance:{now:()=>0},localStorage:db(),console,atob,setTimeout,clearTimeout,requestAnimationFrame(){},cancelAnimationFrame(){},innerWidth:844,innerHeight:390});
  script.runInContext(ctx);
  for(let n=0;n<60&&!els.lobbyName.textContent;n++)await new Promise(r=>setTimeout(r,4));
  assert(els.overlay.hidden);assert.equal(flags.length,0);
  return els
 }
 let els=await boot(host(m));assert.equal(els.beginText.textContent,'江湖生涯');assert.equal(m.size,0);
 const owner=vm.runInNewContext(read('account.js')+';CourtAccount.key("resume")');
 const s=fresh().createCourtSaves(host(m),()=>db(),'',false,owner);await s.open();assert(Road.save(old,s));
 els=await boot(slow(m,12),'?preview=1');
 assert.equal(els.lobbyName.textContent,'阿琳');assert.equal(els.beginText.textContent,'继续生涯');assert(els.beginStage.textContent.includes('04'));
 console.log('Real game wiring in new VM: first visit no dialog, delayed restore before lobby, #17 阿琳 stage 04 passed')
}
run().catch(e=>{console.error(String(e).slice(-280),e.stack?.slice(-700));process.exitCode=1})
