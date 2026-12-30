'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let clock=0,active=new Map(),serial=0;
const env={
 setInterval(fn,ms){assert(ms>=20);active.set(++serial,fn);return serial},
 clearInterval(id){active.delete(id)}
};
function step(n){for(let i=0;i<n;i++){clock+=.04;for(const f of active.values())f()}}
const {courtMix,createCourtTrack}=vm.runInNewContext(fs.readFileSync('dist/music.js','utf8')+';({courtMix,createCourtTrack})',env);
const match={time:180,clock:14};
for(const state of ['home','yard','demo','end'])assert.equal(courtMix(state,match),'lobby');
for(const state of ['pause','story'])assert.equal(courtMix(state,match),'quiet');
assert.equal(courtMix('play',match),'play');
for(const change of [{clock:3},{owner:{dash:.12}},{full:true,clock:21,owner:{vz:-4}},{action:{ult:true}}])assert.equal(courtMix('play',{...match,...change}),'rush');
for(const change of [{time:10},{golden:true}])assert.equal(courtMix('play',{...match,...change}),'final');
assert.equal(courtMix('play',{...match,finished:true,time:0}),'lobby');
let mode='lobby';

const levels=[],players=[],revoked=[];
env.Audio=class {
 constructor(){players.push(this);this.plays=0;this.pauses=0}
 play(){this.plays++;return Promise.resolve()}
 pause(){this.pauses++}
 removeAttribute(){}
 load(){}
};
env.URL={createObjectURL:file=>'blob:'+file,revokeObjectURL:url=>revoked.push(url)};
const c={get currentTime(){return clock},destination:{},
 createMediaElementSource(){return {connect(){},disconnect(){}}},
 createGain(){return {connect(){},disconnect(){},gain:{setTargetAtTime(...args){levels.push(args)},cancelScheduledValues(t){assert.equal(t,clock);while(levels.length&&levels.at(-1)[1]>t)levels.pop()}}}}
};
let errors=0;
const track=createCourtTrack(c,()=>mode,'mock',()=>errors++);
assert.equal(active.size,0);track.play();track.play();step(7);
assert.equal(active.size,1);assert.equal(players[0].plays,1);assert(players[0].loop);
const lobbyGain=levels.at(-1)[0];
mode='play';step(5);const gameGain=levels.at(-1)[0];assert(gameGain>lobbyGain);
track.duck();assert(levels.at(-2)[0]<gameGain);assert.equal(levels.at(-1)[0],gameGain);
assert(levels.at(-1)[1]>levels.at(-2)[1]);
mode='quiet';step(1);assert(levels.every(([,t])=>t<=clock));step(4);assert(levels.at(-1)[0]<lobbyGain);
track.stop();assert.equal(active.size,0);assert.equal(players[0].pauses,1);
track.play();assert.equal(players[0].plays,2);track.dispose();track.dispose();
assert.deepEqual(revoked,['blob:mock']);assert.equal(errors,0);
assert.equal(active.size,0);
const bad=createCourtTrack(c,()=>mode,'bad',()=>errors++);bad.play();
players.at(-1).onerror();assert.equal(errors,1);assert.equal(active.size,0);
assert.equal(revoked.at(-1),'blob:bad');
console.log('Local music loop, scene volume, shot ducking, pause, cleanup & error handling passed');

const code=fs.readFileSync('dist/music.js','utf8');
assert(!code.includes('lamps.mp3')&&!fs.existsSync('dist/lamps.mp3'));
const hasMusic=fs.existsSync('dist/fastbreak.mp3');
assert.equal(hasMusic,code.includes("const courtMusicFile='fastbreak.mp3';"));
if(hasMusic)assert(fs.statSync('dist/fastbreak.mp3').size<500000);
const factory=source=>vm.runInNewContext(source+';createCourtTrack',{...env});
const empty=factory(code.replace("const courtMusicFile='fastbreak.mp3';",'const courtMusicFile=null;'));
const count=players.length;
assert.throws(()=>empty(c,()=>mode,null),/No built-in court music/);
assert.equal(players.length,count);
const withFile=factory(code.replace('const courtMusicFile=null;', "const courtMusicFile='fastbreak.mp3';"));
const builtIn=withFile(c,()=>mode,null,()=>errors++);
assert.equal(players.at(-1).src,'fastbreak.mp3');assert.equal(players.at(-1).preload,'none');
assert.equal(players.at(-1).plays,0);builtIn.play();assert.equal(players.at(-1).plays,1);
const revokedBefore=revoked.length;builtIn.dispose();assert.equal(revokedBefore,revoked.length);
console.log('No retired music, no empty audio source, optional bundled file passed');

(async()=>{
 const audio=withFile(c,()=>mode,null,()=>errors++),player=players.at(-1);
 for(const name of ['AbortError','NotAllowedError']){
  player.play=()=>Promise.reject({name});audio.play();await Promise.resolve();
  assert.equal(active.size,0);assert.equal(errors,1)
 }
 let reject;
 player.play=()=>new Promise((_,no)=>reject=no);audio.play();audio.stop();
 player.play=()=>Promise.resolve();audio.play();reject({name:'NotSupportedError'});
 await Promise.resolve();assert.equal(active.size,1);assert.equal(errors,1);
 audio.dispose();assert.equal(active.size,0);
 console.log('Interrupted playback, foreground retry and stale playback rejection passed')
})().catch(e=>{console.error(e);process.exitCode=1})
