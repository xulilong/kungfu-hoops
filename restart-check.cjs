'use strict';
// Exercise the packaged UI event handlers in a new VM on each visit.
// The score is set at the buzzer; normal match settlement saves the result.
// Only the simulated device storage survives. No network or player account.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>fs.readFileSync('dist/'+f,'utf8');
const html=read('index.html'),ids=Array.from(html.matchAll(/\bid="([a-zA-Z0-9]+)"/g),m=>m[1]);
const code=new vm.Script([...html.matchAll(/<script src="([^"]+)"/g)]
 .filter(m=>m[1]!=='three.js').map(m=>read(m[1])).join('\n'));
const codeIsCurrent=read('game.js').includes('data-save-state');
async function launch(device,mode){
 const events={},web=new Map(),els={};let next,now=0,active;
 const unexpected=()=>assert.fail('unexpected platform request');
 const tap={onHide:f=>events.hide=f,onShow:f=>events.show=f,getUserInfo:unexpected,
  requirePrivacyAuthorize:unexpected,getLeaderboardManager:()=>({loadCurrentPlayerLeaderboardScore:({callback})=>callback.onSuccess({currentUserScore:{user:{openid:'restart'}}}),submitScores:unexpected}),createAchievementManager:unexpected};
 if(mode==='cache')Object.assign(tap,{getStorageSync:k=>device.get(k)||'',setStorageSync:(k,v)=>device.set(k,v)});
 if(mode==='files')tap.getFileSystemManager=()=>({
  readFileSync(k){if(!device.has(k))throw {errno:1300002};return device.get(k)},
  writeFileSync(k,v){device.set(k,v)}
 });
 if(mode==='async')Object.assign(tap,{
  getStorage({key,success,fail}){setImmediate(()=>device.has(key)?success({data:device.get(key)}):fail({errMsg:'not found'}))},
  setStorage({key,data,success}){setImmediate(()=>{device.set(key,data);success({})})}
 });
 function elem(){return {
  style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},
  firstElementChild:{style:{}},lastElementChild:{style:{}},addEventListener(){},setAttribute(){},setPointerCapture(){},
  getBoundingClientRect:()=>({width:100,height:100,x:60,y:290}),querySelector(selector){return selector==='[data-save-state]'?this.saveNote:null},
  querySelectorAll(){
   const note=this.innerHTML.match(/<span data-save-state="short">([^<]*)<\/span>/);
   this.saveNote=note?{dataset:{saveState:'short'},textContent:note[1]}:null;
   this.buttons=[...this.innerHTML.matchAll(/data-do="(.*?)" class="(.*?)" value="(.*?)"/g)]
    .map(b=>({dataset:{do:b[1]},value:b[3],isConnected:true}));return this.buttons
  }
 }}
 for(const id of ids)els[id]=elem();
 els.overlay.hidden=true;
 const document={createElement:elem,getElementById:id=>els[id],addEventListener(){}};
 const window={tap,location:{search:'',pathname:'/dist/index.html',hash:''},addEventListener:(k,f)=>events[k]=f};
 const ctx=vm.createContext({window,document,console,innerWidth:844,innerHeight:390,performance:{now:()=>now},
  atob,setTimeout,clearTimeout,localStorage:{getItem:k=>web.get(k)??null,setItem:(k,v)=>web.set(k,v)},
  requestAnimationFrame:f=>next=f,cancelAnimationFrame:()=>next=null});
 code.runInContext(ctx);
 ctx.createView=()=>({resize(){},render(m){active=m},portrait(){},toggle(){}});
 function step(){for(let i=0;i<4;i++){now+=1000/60;if(next)next(now)}}
 async function settle(){for(let n=0;n<25;n++)await new Promise(r=>setImmediate(r))}
 await settle();assert(els.overlay.hidden);assert(els.lobbyName.textContent);
 const click=(key,n)=>{
  const b=els.panel.buttons.find(x=>x.dataset.do==='c-'+key&&(n==null||+x.value===n));
  assert(b,'button '+key);b.onclick();step()
 };
 return {els,click,settle,events,step,active:()=>active}
}
async function run(mode){
 const device=new Map();
 let ui=await launch(device,mode);
 assert.equal(ui.els.beginText.textContent,'江湖生涯');
 ui.events.show();ui.events.hide();ui.events.show();await ui.settle();assert.equal(device.size,0);
 assert(!ui.els.glory.innerHTML);
 ui.els.journey.onclick();ui.step();ui.click('sex',1);ui.click('acceptLook');
 ui.els.heroName={value:'阿琳'};ui.els.heroNum={value:'17'};ui.click('make');
 // 3.6.10 takes a new player via the courtyard. 3.7 goes straight to tip-off.
 if(ui.els.panel.buttons.some(b=>b.dataset.do==='c-brief'))ui.click('brief',0);
 else{ui.click('yard');ui.els.trip.onclick();ui.step()}
 ui.click('play',0);
 const m=ui.active();assert.equal(m.stage.index,0);
 m.score=[m.goal,0];m.finished=true;ui.step();
 if(mode==='async'&&codeIsCurrent)assert.match(ui.els.panel.saveNote.textContent,/正在存档/);
 ui.events.hide();await ui.settle();
 if(codeIsCurrent)assert.equal(ui.els.panel.saveNote.textContent,'');
 assert(device.size>0);
 for(let j=0;j<3;j++){
  ui=await launch(device,mode);
  assert.equal(ui.els.beginText.textContent,'继续生涯');
  assert.equal(ui.els.lobbyName.textContent,'阿琳');assert(ui.els.beginStage.textContent.includes('02'));
  ui.els.journey.onclick();ui.step();assert(ui.active().yard);
  ui.els.trip.onclick();ui.step();assert.equal(ui.active().intro,2);
  ui.click('play',1);assert.equal(ui.active().stage.index,1);
  assert.equal(ui.active().uniform[0].no,'17');
  ui.events.hide();await ui.settle()
 }
 console.log(mode,'fresh start, registration, first win, three empty WebViews, #17 and stage 02 replay passed')
}
(async()=>{for(const mode of ['cache','files','async'])await run(mode)})()
 .catch(e=>{console.error(String(e).slice(-300),e.stack?.slice(-570));process.exitCode=1});
