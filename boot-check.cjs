'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const read=f=>fs.readFileSync('dist/'+f,'utf8'),html=read('index.html');
global.window={};require('./dist/three.js');const THREE=window.THREE;
const ids=Array.from(html.matchAll(/\bid="([\w-]+)"/g),x=>x[1]);
const scripts=Array.from(html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)).filter(x=>x[1]!=='three.js')
 .map(x=>new vm.Script(x[1]?read(x[1]):x[2],{filename:x[1]||'inline'}));
async function visit(model,expected,error,search=''){
 const events={},elements={},requests=[],renders=[],marks=[],timers=[],idle=[],queue=new Map();
 const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
 const el=()=>({classList:{toggle(){},add(){}},setAttribute(k,v){this[k]=v},clientWidth:844,clientHeight:390,
  style:{setProperty(){}},lastElementChild:{style:{}},firstElementChild:{style:{}},addEventListener(k,f){events[k]=f},getContext:()=>ctx,querySelectorAll:()=>[],remove(){this.removed=true}});
 for(const id of ids)elements[id]=el();
 elements.game.inert=true;elements.entryAction.hidden=elements.overlay.hidden=true;
 const document={createElement:el,getElementById:id=>elements[id],addEventListener(){}};
 const performance={now:()=>50,mark:k=>marks.push(k)};
 const window={document,performance,
  tap:{getLeaderboardManager(){assert.fail('Native sync before consent')},getUserInfo(){assert.fail('Nickname before consent')}},
  location:{search,pathname:'/dist/index.html',hash:''},
  addEventListener(){},removeEventListener(){},requestIdleCallback:f=>idle.push(f)};
 let uid=1,save=null;
 const sandbox=vm.createContext({window,document,THREE,Uint8Array,Float32Array,Int16Array,Uint16Array,Uint32Array,atob,performance,devicePixelRatio:2,innerWidth:844,innerHeight:390,matchMedia:()=>({matches:true}),
  requestAnimationFrame:f=>{queue.set(++uid,f);return uid},cancelAnimationFrame:i=>queue.delete(i),
  setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},clearTimeout:i=>timers[i-1].disabled=true,
  localStorage:{getItem:k=>k==='kungfu.changle.career.3'?save:
   k==='kungfu.court.v2'?'{"earned":42,"school":"constructor","played":-3,"duoBest":0,"triple":false}':null,setItem:()=>assert.fail('Startup must not change the player save')},
  console:{log(){},warn(){},error(...a){if(!error)console.error(...a)}}});
 THREE.TextureLoader=class {load(src,ok,progress,fail){requests.push({src,ok,fail});return new THREE.Texture()}};
 THREE.WebGLRenderer=class {
  shadowMap={};capabilities={getMaxAnisotropy:()=>2};setPixelRatio(){}setSize(){}
  render(s){let actors=0;s.traverseVisible(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.facePoint)actors++});renders.push(actors)}
 };
 const pump=async()=>{
  const fns=[...queue.values()];queue.clear();for(const fn of fns)fn(110);
  await new Promise(ok=>setImmediate(ok))
 };
 for(const s of scripts){
  if(!save&&model!=null&&vm.runInContext('typeof Road',sandbox)!=='undefined')
   save=vm.runInContext('JSON.stringify(Road.make(undefined,1,0,Looks.preset('+model+')))',sandbox);
  s.runInContext(sandbox)
 }
 assert(window.courtBoot.locked);await pump();
 assert.deepEqual(requests.map(r=>r.src),['lane.webp',expected+'.webp']);
 const pending=elements.entryMeter['aria-valuenow'];
 requests[1].ok();await pump();assert(+elements.entryMeter['aria-valuenow']>+pending);
 assert(elements.game.inert);assert(!renders.length);
 if(error){
  if(error==='timeout')timers.find(t=>t.ms===35000).fn();else requests[0].fail();
  await pump();assert(!elements.entryAction.hidden);assert(elements.game.inert&&window.courtBoot.locked);
  await pump();assert(!marks.includes('court:interactive'));return
 }
 requests[0].ok();await pump();await pump();assert.deepEqual(renders,[1]);
 assert(elements.game.inert,'do not expose the canvas until the next frame');
 await pump();assert.equal(+elements.entryMeter['aria-valuenow'],100);
 if(search){assert(elements.game.inert);elements.entryAction.onclick()}
 assert(!elements.game.inert&&!window.courtBoot.locked);
 assert.deepEqual(marks,['court:cover','court:code','court:textures','court:first-render','court:ready','court:interactive']);
 assert.equal(requests.length,2);
 while(idle.length){idle.shift()();requests.at(-1).ok();await pump()}
 assert.equal(requests.length,6);assert.equal(new Set(requests.map(r=>r.src)).size,6);
 assert(elements.overlay.hidden,'No mandatory login or leaderboard prompt on entry');
 elements.start.onclick();await pump();assert.equal(renders.at(-1),4);assert.equal(requests.length,6);
 assert(!elements.firstPlay.hidden);assert(elements.firstPlay.textContent.includes('突破'));
 let prevented=0;
 events.webglcontextlost({preventDefault(){prevented++}});
 assert.equal(prevented,1);assert(!elements.restoreCourt.hidden&&elements.reloadCourt.hidden);
 assert.equal(queue.size,0);
 timers.find(t=>t.ms===8000).fn();assert(!elements.reloadCourt.hidden);
 events.webglcontextrestored();await pump();
 assert(elements.restoreCourt.hidden);assert(!elements.overlay.hidden);
 assert(elements.panel.innerHTML.includes('继续比赛'));
 assert.equal(queue.size,0,'a recovered game must stay paused until the player resumes')
}
(async()=>{
 for(const [m,face] of [[null,'captains'],[8,'captains'],[3,'faces'],[6,'roster'],[11,'women']])await visit(m,face);
 await visit(0,'captains',false,'?preview=1&loading=1');await visit(null,'captains','timeout');await visit(null,'captains','missing');
 console.log('Loading cover, saved faces, first visible player, delayed textures, retry, timeout, preview and 2V2 passed')
})().catch(e=>{console.error(e);process.exitCode=1});
