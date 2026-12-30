'use strict';
// Read the same clocks used by the referee. No extra timers or RNG in the simulation.
function courtMix(state,m){
 if(state==='pause'||state==='story')return 'quiet';
 if(state!=='play'||!m||m.finished)return 'lobby';
 if(m.golden||m.time<=10)return 'final';
 if(!m.dead&&(m.clock<=4||m.action?.ult))return 'rush';
 const carrier=m.owner;
 if(carrier?.dash>0||m.full&&m.clock>=18&&carrier&&Math.abs(carrier.vz)>2)return 'rush';
 return 'play'
}

// Browser-local music. No URL leaves the device and no audio is saved in a player profile.
// Use a streaming element so long tracks never have to be decoded fully into game memory.
function createCourtTrack(c,readMode,file,onError){
 const bundled=file==null;
 const url=bundled?'lamps.mp3':URL.createObjectURL(file);
 const player=new Audio();
 player.loop=true;
 const bus=c.createGain();
 bus.gain.value=0;bus.connect(c.destination);
 const source=c.createMediaElementSource(player);
 source.connect(bus);
 const levels={quiet:.075,lobby:.16,play:.25,rush:.27,final:.28};
 let timer=null,mode='',removed=false;
 function update(){
  const next=readMode();
  if(next===mode)return;
  mode=next;
  bus.gain.setTargetAtTime(levels[mode],c.currentTime,.095)
 }
 function stop(){
  clearInterval(timer);timer=null;mode='';
  player.pause()
 }
 function dispose(){
  if(removed)return;
  removed=true;stop();player.onerror=null;
  player.removeAttribute('src');player.load();
  if(!bundled)URL.revokeObjectURL(url);
  source.disconnect();bus.disconnect()
 }
 function fail(){
  if(removed)return;
  dispose();onError()
 }
 player.onerror=fail;
 player.preload='none';player.src=url;
 return {
  play(){
   if(timer!==null||removed)return;
   update();timer=setInterval(update,110);
   player.play()?.catch(e=>{if(e.name!=='AbortError'&&!removed)fail()})
  },stop,dispose,
  duck(){
   if(timer===null)return;
   const t=c.currentTime;
   bus.gain.cancelScheduledValues(t);
   bus.gain.setTargetAtTime(levels[mode]*.38,t,.009);
   bus.gain.setTargetAtTime(levels[mode],t+.16,.085)
  }
 }
}
