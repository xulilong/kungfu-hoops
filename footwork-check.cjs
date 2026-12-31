'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
for(const f of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+f+'.js','utf8'));
const fresh=(x,z,n=1)=>{
 const m=new Arena(n,0,false);m.ai=()=>[0,0];m.drops=[];
 for(const q of m.players.slice(1))Object.assign(q,{x:6,z:6});
 Object.assign(m.user,{x,z,angle:Math.atan2(-x,-z)});m.hand();return m
};
const tick=(m,n=1)=>{for(let i=0;i<n;i++)m.tick(1/120)};
const tap=(m,id,x=0,z=0)=>{m.input(id,true,x,z);m.input(id,false)};
for(const dir of [-1,1]){
 for(const [kind,x,z] of [['cross',dir,0],['turn',dir,-1],['split',dir,1],['stepback',0,1]]){
  const m=fresh(0,5),p=m.user;
  let impacts=0,angle=0,low=99,maximum=0,behind=0;
  m.emit=(_,s)=>{if(s==='bounce')impacts++};
  tap(m,'move',x,z);assert.equal(p.footwork.kind,kind);assert.equal(p.dash,.28);
  const start=p.angle;
  for(let i=0;p.footwork&&i<74;i++){
   const b={...m.ball};tick(m);
   const local=m.localBall(p);
   maximum=Math.max(maximum,Math.hypot(b.x-m.ball.x,b.y-m.ball.y,b.z-m.ball.z));
   low=Math.min(low,m.ball.y);behind=Math.min(behind,local.z);angle=Math.max(angle,Math.abs(p.angle-start));
   assert(m.ball.y>=.145);assert(p.lift>=0);
  }
  assert(!p.footwork&&p.lift===0&&impacts===1&&low<.19&&maximum<.21,JSON.stringify({kind,low,maximum,impacts}));
  if(kind==='turn')assert(angle>5.5&&!p.spin&&Math.abs(Math.sin(p.angle-Math.atan2(-p.x,-p.z)))<.01,'turn '+angle);
  if(kind==='cross')assert(p.x*dir>2.1);
  if(kind==='stepback')assert(p.z>6&&p.z<6.55);
  if(kind==='split')assert(behind<-.19);
  for(const key of ['shot','pass']){
   const a=fresh(0,5,2);tap(a,'move',x,z);tap(a,key);assert(a.buffer);tick(a,66);
   assert(!a.buffer&&(key==='shot'?a.action:a.fly?.type==='pass'))
  }
  const edge=fresh(dir*6.54,8.49);tap(edge,'move',x,z);tick(edge,72);
  assert(Math.abs(edge.user.x)<=6.55&&edge.user.z<=8.5)
 }
 for(const kind of ['reverse','line','poster','dunk','jelly','layup']){
  const far=kind==='line',m=fresh(dir*.14,far?4.69:['jelly','layup'].includes(kind)?2.68:1.72),p=m.user;
  if(kind==='poster')Object.assign(m.players[1],{x:0,z:.65});
  m.energy=100;tap(m,far?'super':'shot',['reverse','jelly'].includes(kind)?dir:0);
  const a=m.action;assert.equal(a.style||(a.jelly?'jelly':p.finish.type),kind);
  if(kind==='poster')assert(!a.protected);
  let takeoff=null,worst=0;
  for(let i=0;m.action&&i<120;i++){
   const b={...m.ball};tick(m);
   if(p.lift>0&&takeoff===null)takeoff=p.z;
   worst=Math.max(worst,Math.hypot(m.ball.x-b.x,m.ball.y-b.y,m.ball.z-b.z))
  }
  assert(worst<.24,kind+' discontinuity '+worst);
  if(far)assert(Math.abs(takeoff-4.11)<.064&&m.energy<3&&a.protected);
  if(kind==='reverse')assert(Math.abs(Math.cos(p.angle-p.finish.dir)+1)<.001);
  if(a.dunk)assert(rimDistance(m.ball)<.02&&Math.abs(m.ball.y-3.33)<.01);
  assert.equal(m.fly.type,'shot');assert.equal(m.fly.points,2);
  tick(m,61);assert(p.lift===0&&!p.shoot)
 }
}
{
 const m=fresh(0,1.73),q=m.players[1];q.x=0;q.z=.65;
 tap(m,'shot');tick(m,21);q.jump=.68;tick(m,32);
 assert(!m.action&&m.fly?.type==='loose','a timed block must still work on a poster')
}
{
 const m=fresh(0,6.1),p=m.user;
 for(let n=0;n<24;n++)m.tick(1/120,0,-1);
 const plant=p.z;
 m.input('shot',true);
 for(let n=0;n<71;n++)m.tick(1/120,0,-1);
 assert(plant-p.z>0&&plant-p.z<.28);m.input('shot',false);assert(m.action.pullup);
 const n=fresh(0,5);tap(n,'shot');assert(!n.action.pullup)
}
for(const n of [2,6,12,20]){
 const times=[];
 for(const boosted of [0,1,2]){
  const c=Road.make('阿琳',1,boosted?1:0,Looks.preset(8,6,178,1));c.stats[3]=boosted?5:0;
  c.buddy=0;c.crew=[0,2,3,4];c.school=0;c.bonds.fill(boosted===2?6:0);
  const m=new SeasonGame(c,n>12?25:3),p=m.user,r=m.players[2];
  Object.assign(p,{x:0,z:1+n});Object.assign(r,{x:0,z:1});
  if(boosted===2){m.take(p,'bolt');p.passUntil=m.age+1}
  if(m.full)m.aimPass={x:0,z:-1};
  m.hand();m.throwTo(p);const f=m.fly;if(boosted===2)m.boostPass(.67);
  assert.equal(f.target,r);assert.equal(f.load,.1);
  assert(f.len-f.load>=.18+Math.min(.34,.015*n));
  times.push(f.len);
  m.flight(f.load);assert(Math.abs(m.ball.z-f.out.z)<.001&&m.user===p);
  m.flight((f.len-f.load)/2);assert(m.ball.z>1&&m.ball.z<n+1&&m.ball.y>1.44);
  assert(!m.owner&&m.user===p);
  m.flight((f.len-f.load)/2+.0001);assert(m.user===r&&m.owner===r&&r.catchTime>0)
 }
 assert(times[0]>times[1]&&times[1]>times[2]);
 console.log(n+' m total pass time (regular / max / stacked) ms',times.map(t=>Math.round(t*1000)))
}
console.log('Mirrored dribbles, steps, buffered inputs, takeoff, releases, poster block and pass floors passed')
// A missed poster has no dead-ball freeze to hide an overlap correction.
for(const dx of [-.13,0,.13]){
 const m=fresh(0,1.67),p=m.user,q=m.players[1];q.x=dx;q.z=.66;tap(m,'shot');
 while(m.action)tick(m);
 m.fly.good=false;
 for(let n=0;n<65;n++){
  const x=p.x,z=p.z;tick(m);
  assert(Math.hypot(p.x-x,p.z-z)<.06,'landing snap on contested miss')
 }
 assert(dist(p,q)>.74)
}
