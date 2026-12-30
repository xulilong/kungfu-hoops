'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
for(const file of ['match','arena','career','ball-sounds']){
 vm.runInThisContext(fs.readFileSync('dist/'+file+'.js','utf8'))
}
const events=[];
const emit=(msg,id,v)=>{if(id)events.push([id,v])};
const of=id=>events.filter(e=>e[0]===id);
const clear=()=>events.length=0;
for(const hz of [20,30,60,120]){
 const m=new Arena(1,0,false,emit),p=m.owner;
 m.ai=()=>[0,0];m.players[1].stun=20;
 clear();
 for(let i=0;i<hz*5;i++)m.tick(1/hz);
 assert.equal(of('bounce').length,p.beats);assert(p.beats>6);
 const count=p.beats;
 clear();p.dash=.27;p.dx=1;p.dz=0;
 for(let i=0;i<hz*3;i++)m.tick(1/hz,1,0);
 assert.equal(of('bounce').length,p.beats-count);
 assert(Math.max(...of('bounce').map(e=>e[1]))>1);
 clear();m.gather=m.localBall(p);m.charge=0;
 for(let i=0;i<hz;i++)m.tick(1/hz);
 assert.equal(of('bounce').length,0)
}
const m=new Arena(1,0,false,emit);
for(const [good,dunk,sound] of [[false,false,'rim'],[true,false,'net'],[true,true,'slam']]){
 clear();m.reset(0);m.shoot(m.owner,false,.7);m.release();m.fly.good=good;m.fly.dunk=dunk;
 clear();m.flight(m.fly.len-.01);assert.equal(events.length,0);
 m.flight(.011);assert.deepEqual(events.map(e=>e[0]),[sound]);
 if(good){for(let i=0;i<98;i++)m.tick(1/120);assert.equal(of('bounce').length,1)}
}
clear();m.reset(0);m.shoot(m.owner,false,.7);m.block(m.players[1]);assert.equal(of('block').length,1);assert.equal(of('rim').length,0);
clear();m.rebound(0,0,-1.2);m.ball={x:4,y:3.1,z:1};
for(let i=0;i<450;i++)m.flight(1/120);
const b=of('bounce');assert(b.length>=3);for(let i=1;i<b.length;i++)assert(b[i][1]<b[i-1][1]);
const hero=Road.make(),yard=new Yard(hero,emit),lobby=new Warmup(hero,'lobby',7,0);
for(const [scene,tick] of [[lobby,()=>lobby.warm(1/30)],[yard,()=>yard.tick(1/30)]]){
 clear();scene.emit=emit;for(let i=0;i<120;i++)tick();assert.equal(of('bounce').length,scene.owner.beats);assert(of('bounce').length>=5)
}
const team=new QuickTeamGame(hero,5,0,false,emit);
clear();team.basket({from:team.user,points:3,afterPass:true});assert.equal(of('net').length,1);
const outputs=[];
let buffers=0;
const c={
 createBuffer(n,len,sr){buffers++;assert.equal(sr,32000);const data=new Float32Array(len);return {getChannelData:()=>data}},
 createGain(){return {gain:{},connect(){},disconnect(){}}},
 createBufferSource(){return {playbackRate:{value:1},connect(g){this.g=g},disconnect(){},start(){outputs.push(this);this.onended()}}}
};
const play=createBallSounds(c),initial=Math.random;
try{
 Math.random=()=>{throw Error('Sound changed game RNG')};
 for(const id of ['bounce','net','rim','slam','block']){
  assert(play(id));const voice=outputs.at(-1),x=voice.buffer.getChannelData(0);
  assert(x.every(Number.isFinite));assert(Math.abs(x.at(-1))<.001);
  const peak=Math.max(...x.map(Math.abs)),rms=Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/x.length);
  assert(peak<=1.0001&&rms>.03);assert(voice.g.gain.value*peak<.85);
  console.log(id,Math.round(1000*x.length/32000)+' ms',Math.round(20*Math.log10(rms*voice.g.gain.value))+' dBFS RMS')
 }
 play('bounce',.5);assert.notEqual(outputs.at(-1).playbackRate.value,outputs[0].playbackRate.value);
 assert.equal(buffers,5);assert.equal(outputs.at(-1).g.gain.value,.5*outputs[0].g.gain.value);
 assert.equal(play('parry'),false)
}finally{Math.random=initial}
console.log('Ball contacts, rebounds, practice, makes/misses, dunk, block, lobby, 5V5 and buffer reuse passed');
