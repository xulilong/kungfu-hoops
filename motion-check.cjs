const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
for(const n of ['match','arena'])vm.runInThisContext(fs.readFileSync('dist/'+n+'.js','utf8'));
const fresh=(x=0,z=4)=>{const m=new Arena(2,0,false);m.ai=()=>[0,0];m.drops=[];m.players[1].x=5;m.players[3].x=6;
 Object.assign(m.user,{x,z,angle:Math.atan2(-x,-z)});m.hand();return m};
const step=(m,n)=>{for(let i=0;i<n;i++)m.tick(1/120)};
const tap=(m,id='shot')=>{m.input(id,true);m.input(id,false)};
for(const [x,z,type] of [[1,1,'dunk'],[-1,1,'dunk'],[-1.7,2,'layup'],[1.7,2,'layup'],[0,4.3,'jump']]){
 const m=fresh(x,z),p=m.user;tap(m);assert.equal(p.finish.type,type);
 if(x)assert.equal(p.finish.hand,-Math.sign(x));
 let prev={...m.ball},max=0;
 while(m.action){
  step(m,1);const b=m.ball;
  max=Math.max(max,Math.hypot(b.x-prev.x,b.y-prev.y,b.z-prev.z));prev={...b}
 }
 assert(max<.24,'ball discontinuity '+max);
 assert(m.fly&&m.fly.type==='shot');
 if(type==='dunk'){assert(Math.hypot(m.ball.x,m.ball.z)<.02);assert(Math.abs(m.ball.y-3.33)<.01)}
 else if(type==='layup'){assert(m.fly.layup);assert(m.ball.y>2.7&&m.ball.y<3.05)}
 let h=p.lift;
 while(p.shoot){step(m,1);assert(p.lift<=h+.0001);h=p.lift}
 assert(p.lift===0&&p.landing>0);step(m,27);assert(!p.landing)
}
let m=fresh(0,5);tap(m,'move');step(m,12);tap(m);step(m,24);assert(m.action?.dunk);
m=fresh(0,5.9);tap(m,'move');step(m,12);tap(m);step(m,24);assert(m.action?.layup);
m=fresh(0,5);tap(m,'move');tap(m,'pass');step(m,40);assert.equal(m.fly.type,'pass');tap(m);step(m,Math.ceil((m.fly.len-m.fly.t)*120)+1);assert(m.action&&m.user.i===2&&!m.buffer);
m=fresh(0,5);tap(m,'move');tap(m);m.cancelHeld();step(m,36);assert(!m.action&&!m.buffer);
m=fresh();tap(m,'pass');m.input('shot',true);step(m,65);assert(m.charge>0);m.input('shot',false);assert(m.action);
console.log('Mirrored finishes, gather continuity, rim contact, landing, drive buffering, catch-and-shoot and cancel passed')
// Reversing the stick after the push should change the next touch, never the
// hand or trajectory mid-bounce. Test both directions with real match ticks.
for(const dir of [-1,1]){
 const m=fresh(),p=m.user;
 for(let n=0;n<13;n++)m.tick(1/120,.94*dir,0);
 const initial=p.side;
 m.tick(1/120,-.96*dir,0);
 assert(p.cutWindow>0);assert.equal(p.cutDir,dir);assert.equal(p.side,initial);
 for(let n=0;n<72&&p.cutWindow>0;n++){
  const last=p.beat;
  m.tick(1/120,-.96*dir,0);
  if(p.cutWindow)assert.equal(p.side,initial);
  else assert(last<.5&&p.beat>=.5);
 }
 assert.equal(p.cutWindow,0);assert.equal(p.side,dir);
 assert.equal(p.handle,'step');assert.equal(p.stepDir,dir);assert(p.stepTime>0);
}
// Check both paths through the centre line, and the height of the bounce.
{
 const m=fresh(),p=m.user;
 let low=Infinity,delay=0,cross=0,split=0,stepThrough=0,peak=0;
 for(let n=0;n<320;n++){
  step(m,1);let b=m.localBall(p);
  low=Math.min(low,b.y);peak=Math.max(peak,b.y);
  if(p.hesitate>.76)delay++;
  if(p.side!==p.oldSide&&Math.abs(b.x)<.08){
   if(p.handle==='split'){assert(Math.abs(b.z)<.145&&b.y<.299);split++}
   else {assert(b.z>.42);cross++;if(p.handle==='step')stepThrough++}
  }
 }
 assert(low>=.145&&low<.2);assert(delay>7);assert(peak>1.04);assert(cross>0&&split>0&&stepThrough>0)
}
for(const x of [-1.1,1.1]){
 const m=fresh(x,1);tap(m);
 const p=m.user;let back=0,max=0;
 while(m.action){
  step(m,1);let b=m.localBall(p);
  if(b.z<-.18){assert(b.x*p.finish.hand>.23);back++}
  max=Math.max(max,m.ball.y)
 }
 assert(back>3);assert(max>3.38);assert(Math.hypot(m.ball.x,m.ball.z)<.02)
}
{
 const m=fresh(0,6.12),p=m.user;tap(m);while(m.action)step(m,1);
 assert(p.z>6.3);assert.equal(m.fly.points,2);assert(m.ball.y>2.67);
 const z=p.z;step(m,30);assert(p.z>z);
 const edge=fresh(0,8.46);tap(edge);step(edge,86);assert(edge.user.z<=8.5)
}
console.log('Hesitation, low crossover, mirrored tomahawks, fade drift, boundary and takeoff scoring OK');
