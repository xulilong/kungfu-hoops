'use strict';
// Short mono impulse responses for the ball, sprung rim and a woven net.
// Use a private noise stream. Audio settings must not affect shot or loot rolls.
function courtSample(kind,rate=32000){
 const rim=kind==='rim'||kind==='slam',net=kind==='net'||kind==='slam';
 const length=kind==='slam'?.74:rim?.62:net?.49:.32;
 const pcm=new Float32Array(Math.ceil(rate*length));
 let seed=318745;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1;
 function mode(at,freq,level,decay,bend=0){
  const end=Math.min(pcm.length,Math.round((at+decay*7)*rate));
  for(let i=Math.round(at*rate);i<end;i++){
   const t=Math.max(0,i/rate-at);
   pcm[i]+=level*Math.sin(2*Math.PI*(freq*t+bend*.009*(1-Math.exp(-t/.009))))*Math.exp(-t/decay)*Math.min(1,t*1700)
  }
 }
 // A band of noise with independent rise and decay, down to individual strands.
 function burst(at,low,high,level,rise,decay){
  const a=1-Math.exp(-2*Math.PI*low/rate),b=1-Math.exp(-2*Math.PI*high/rate);
  const end=Math.min(pcm.length,Math.ceil((at+rise+decay*6)*rate));
  let l=0,h=0;
  for(let i=Math.ceil(at*rate);i<end;i++){
   const n=random(),t=i/rate-at;
   l+=a*(n-l);h+=b*(n-h);
   const env=t<rise?Math.sin(t/rise*Math.PI/2):Math.exp((rise-t)/decay);
   pcm[i]+=(h-l)*level*env
  }
 }
 if(kind==='bounce'||kind==='block'||rim){
  const hand=kind==='block';
  // Rubber slap followed by the air cavity. Wood contributes a lower knock.
  burst(0,480,8400,.94,.00045,.005);
  burst(.002,240,1420,.47,.0018,.014);
  mode(0,hand?207:164,.46,.067,17);
  mode(.002,191,.24,.051,12);
  mode(.002,375,.15,.037,17);
  mode(.001,563,.11,.026,37);
  if(!hand&&!rim){
   mode(0,76,.55,.045,26);
   mode(.006,122,.12,.058);
   burst(.009,850,2900,.19,.003,.027);
   burst(.026,360,4700,.14,.009,.045)
  }
 }
 if(rim){
  const dunk=kind==='slam';
  // Metal modes ring at fixed, nonharmonic frequencies. A dunk shakes the frame.
  for(const [f,v,d] of [[264,.21,.083],[431,.18,.048],[746,.25,.064],[1047,.092,.109],[1181,.14,.044],[1731,.14,.092],[2817,.068,.061],[3943,.061,.041]])
   mode(.001,f,v,d*(dunk?1.27:1));
  burst(.001,1600,9500,.78,.0008,.017);
  burst(.026,1400,7100,.28,.002,.024);
  burst(.038,350,4800,.35,.003,.029);mode(.039,274,.19,.032);
  if(dunk){
   mode(.006,72,.65,.075,50);mode(.03,138,.29,.072);
   burst(.062,260,1700,.61,.003,.052);burst(.122,750,5900,.27,.002,.037)
  }
 }
 if(net){
  const at=kind==='slam'?.054:.003;
  // The net stretches, the ball pulls through the cords, then the bottom snaps back.
  burst(at,230,1700,.6,.044,.038);
  burst(at+.008,1210,7800,.19,.059,.043);
  burst(at+.05,490,3800,.55,.044,.057);
  burst(at+.095,1820,9400,.21,.018,.054);
  burst(at+.135,380,3120,.35,.026,.042);
  burst(at+.195,440,3650,.14,.012,.041);
  for(let i=0;i<29;i++){
   const t=(i+random()*.38)/29;
   burst(at+.02+.171*t,840+410*random(),6300+1600*random(),.08+.46*Math.sin(Math.PI*t),.0007,.003+.002*random())
  }
  burst(at+.106,620,6800,.76,.001,.011);
  burst(at+.113,130,870,.93,.003,.016);
  burst(at+.171,1020,6950,.51,.002,.011)
 }
 // Quiet early court reflections. Read the dry signal for each tap.
 const dry=pcm.slice();
 for(const [delay,v] of [[.021,.165],[.038,-.105],[.064,.076],[.095,-.056],[.137,.036]]){
  const gap=Math.round(delay*rate);
  for(let i=gap;i<pcm.length;i++)pcm[i]+=dry[i-gap]*v
 }
 let peak=.001;
 for(const v of pcm)peak=Math.max(peak,Math.abs(v));
 for(let i=0;i<pcm.length;i++)pcm[i]*=Math.min(1,(pcm.length-i)/128)/peak;
 return pcm
}

function createBallSounds(c){
 const voices=new Map(),levels={bounce:.49,rim:.62,net:.61,slam:.76,block:.43};
 const rates=[1,.982,1.024,.992,1.013,.978,1.008];
 let index=0;
 return (id,strength=1)=>{
  if(!levels[id])return false;
  let buffer=voices.get(id);
  if(!buffer){
   const data=courtSample(id);
   buffer=c.createBuffer(1,data.length,32000);
   buffer.getChannelData(0).set(data);voices.set(id,buffer)
  }
  const src=c.createBufferSource(),gain=c.createGain();
  src.buffer=buffer;
  if(id==='bounce')src.playbackRate.value=rates[index++%rates.length]+.025*(strength-1);
  gain.gain.value=levels[id]*strength;
  src.connect(gain);gain.connect(c.destination);
  src.onended=()=>{src.disconnect();gain.disconnect()};
  src.start();return true
 }
}
