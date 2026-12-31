const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
let seed=3541;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
global.window={};require('./dist/three.js');global.THREE=window.THREE;
let scene,cam;
THREE.WebGLRenderer=class {shadowMap={};capabilities={getMaxAnisotropy:()=>4};setPixelRatio(){}setSize(){}render(s,c){scene=s;cam=c;c.updateMatrixWorld();s.updateMatrixWorld()}};
THREE.TextureLoader=class {load(){return new THREE.Texture()}};
const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
global.document={createElement:()=>({getContext:()=>ctx})};global.devicePixelRatio=2;
vm.runInThisContext(fs.readFileSync('./dist/match.js','utf8'));
vm.runInThisContext(fs.readFileSync('./dist/arena.js','utf8'));
vm.runInThisContext(fs.readFileSync('./dist/player.js','utf8'));vm.runInThisContext(fs.readFileSync('./dist/view.js','utf8'));
const step=(m,n,x=0,z=0)=>{for(let i=0;i<n;i++)m.tick(1/120,x,z)};
const fresh=()=>new Arena(2,0,false);
let m=fresh();
m.input("pass",true);step(m,60);assert.equal(m.owner.i,2);assert.ok(m.clock<13.6);
m.input("shot",true);step(m,71);m.input("shot",false);step(m,175);assert.equal(m.score[0],2);
m=fresh();m.input('shot',true);step(m,71);m.input('shot',false);step(m,190);assert.deepEqual(m.score,[3,0]);step(m,160);assert.equal(m.team,1);
m=fresh();m.user.x=.9;m.user.z=1;m.input('shot',true);step(m,78);assert.equal(m.score[0],2);
m=fresh();m.input('move',true,0,-1);step(m,34);assert.ok(m.user.z<4.2);m.energy=100;m.input('super',true);step(m,109);assert.equal(m.stats.dunks,1);
m=new Arena(1,1,false);m.energy=100;m.input('super',true);step(m,211);assert.equal(m.score[0],3);
m=new Arena(1,2,false);m.reset(1);m.energy=100;m.input('super',true);assert.equal(m.team,0);
m=fresh();m.reset(1);m.user.z=m.owner.z-.4;m.grace=0;m.input('move',true);assert.equal(m.team,0);
m=fresh();m.reset(1);m.user.z=m.owner.z-.7;m.shoot(m.owner,false,.7);m.input('shot',true);step(m,26);assert.equal(m.stats.blocks,1);
// Isolate the clock from random contests. The preceding test covers a
// blocked attempt. A legal block in overtime must not count as a victory.
m=fresh();m.ai=()=>[0,0];m.time=.03;step(m,6);assert.ok(m.golden);m.input('shot',true);step(m,71);m.input('shot',false);step(m,490);assert.ok(m.finished);assert.deepEqual(m.score,[3,0]);
m=fresh();m.ai=()=>[0,0];m.time=.91;m.input('shot',true);step(m,71);m.input('shot',false);step(m,490);assert.ok(m.finished);assert.equal(m.score[0],3);
m=fresh();m.ai=()=>[0,0];step(m,1710);assert.equal(m.team,1);
console.log('12 scripted game checks passed');
let canvas={clientWidth:1280,clientHeight:720},view=createView(canvas);
function proj(x,y,z){let vec=new THREE.Vector3(x,y,z).project(cam);return [Math.round((vec.x+1)*50),Math.round((1-vec.y)*50)]}
for(let a of [1.34,1.78,2.17]){
 canvas.clientWidth=720*a;view.resize();m=fresh();
 for(let i=0;i<100;i++)view.render(m,.016);
 console.log(a,'rim',proj(0,3.05,0),'feet & heads',m.players.map(p=>[proj(p.x,0,p.z),proj(p.x,2,p.z)]));
 for(let [x,z] of [[6.5,8.5],[-6.55,.1],[0,1.5],[0,8.5]]){
  m.user.x=x;m.user.z=z;m.hand();for(let i=0;i<65;i++)view.render(m,.016);
  console.log('edge',x,z,proj(x,0,z),proj(0,3.05,0));
 }
}
let total=0,finish=0,errors=0,states=new Set(),deviation=0;
for(let i=0;i<48;i++){
 const m=new Arena(1+i%2,i%3,!!(i%4<2));
 for(let f=0;f<30000&&!m.finished;f++){
  const p=m.user,o=m.owner;
  let x=0,z=0;
  if(m.loose||m.team===1){
   x=cap(m.ball.x-p.x,-1,1);z=cap(m.ball.z-p.z,-1,1);
   if(m.action&&Math.random()<.026)m.input('shot',true);
   else if(Math.random()<.01)m.input('move',true);
  }else if(o===p){
   if(f%63===0&&Math.random()<.25)m.input('pass',true);
   if(m.charge!==null&&m.charge>.4+Math.random()*.52)m.input('shot',false);
   if(f%90===0)m.input('shot',true);
   if(f%31===0)m.input('super',true);
   if(f%150===0)m.input('move',true,0,-1);
   z=-.53
  }
  m.tick(1/120,x,z);
  assert.ok(Number.isFinite(m.ball.y+m.ball.x+m.ball.z+m.energy+m.clock));
  if(f%24===0&&i<6){
   view.render(m,.2);
   scene.traverseVisible(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite))});
   let uv=proj(m.user.x,1,m.user.z);
   if(uv.some(a=>a<0||a>100))deviation++;
   total++;
  }
  states.add(m.fly?.type||'held');
 }
 if(m.finished)finish++;else{console.log('stalled',m.time,m.golden,m.score,m.fly?.type,m.owner?.i,m.clock);errors++}
}
console.log({finish,errors,total,states,deviation});assert.equal(errors,0);
