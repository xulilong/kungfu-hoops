'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
for(const name of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+name+'.js','utf8'));
const tick=(m,n=1)=>{for(let i=0;i<n;i++)m.tick(1/120)};
const tap=(m,k,x=0,z=0)=>{m.input(k,true,x,z);m.input(k,false,x,z)};
function court(size=1,z=5){
 const m=new QuickGame(size,0,false,()=>{},-1);
 m.drops=[];m.ai=()=>[0,0];m.grace=0;
 for(const p of m.players)Object.assign(p,{x:p.i?5:0,z:p.i?7:z,angle:Math.PI});
 m.hand();return m
}
for(const [name,x,z] of [['hesi',0,0],['stride',0,-1],['sham',0,1],['wrap',1,0],['wrap',-1,0]]){
 const m=court(),p=m.user;
 tap(m,'move',x,z);tick(m,13);
 const stamina=p.stamina,cd=p.cd;
 tap(m,'move',x,z);
 assert.equal(p.footwork.kind,name);assert.equal(p.stamina,stamina);assert.equal(p.cd,cd);
 let low=10,high=0,rear=1,worst=0,beats=0;
 m.emit=(_,s)=>{if(s==='bounce')beats++};
 for(let i=0;i<84&&p.footwork;i++){
  const b={...m.ball};tick(m);
  low=Math.min(low,m.ball.y);high=Math.max(high,m.ball.y);rear=Math.min(rear,m.localBall(p).z);
  worst=Math.max(worst,Math.hypot(dist(m.ball,b),m.ball.y-b.y))
 }
 assert.equal(beats,1);assert(low<.2&&low>.14&&worst<.24,JSON.stringify({name,worst,low}));
 if(name==='wrap')assert(rear<-.4&&x*p.x>1.9);
 if(name==='hesi')assert(high>1.61);
 assert(!p.footwork)
}
{
 const m=court();tap(m,'move',1,0);tick(m,32);tap(m,'move',1,0);
 assert.equal(m.user.footwork.kind,'cross','late taps must not change the drive');
 const q=court();tap(q,'move');q.cancelHeld();tap(q,'move');assert(!q.user.footwork)
}
for(const far of [true,false])for(const [kind,x,z] of [['float',0,-1],['hook',1,1],['bank',0,1]]){
 const m=court(1,kind==='float'?4:2.5),p=m.user;
 if(far){p.rimZ=COURT_SPAN;p.z=COURT_SPAN-p.z;p.angle=0;m.full=true;m.endZ=26}
 m.hand();tap(m,'shot',x,far?-z:z);
 assert.equal(m.action.touch,kind);assert(!m.action.protected);
 let max=0,turn=0;
 while(m.action){
  const b={...m.ball};tick(m);max=Math.max(max,Math.hypot(dist(m.ball,b),m.ball.y-b.y));
  turn=Math.max(turn,Math.abs(p.angle-(far?0:Math.PI)))
 }
 assert(max<.21,kind+' ball discontinuity '+max);assert.equal(m.fly.touch,kind);
 const f=m.fly;let glass=0;m.emit=(_,s)=>{if(s==='rim')glass++};
 f.good=true;
 if(kind==='bank'){
  assert(turn>2.76);
  m.flight(f.len*.73);assert(dist(m.ball,f.board)<.001&&Math.abs(m.ball.y-3.47)<.001);
  m.flight(.01);assert.equal(glass,1);assert((m.ball.z-f.board.z)*(far?-1:1)>0)
 }
 m.flight(f.len);assert.equal(m.score[0],2);assert.equal(glass,kind==='bank'?1:0)
}
{
 const inside=court(1,4);inside.input('shot',true,0,-1);tick(inside,12);
 assert(inside.action?.inside&&inside.action.touch==='float'&&!inside.aiming);
 const m=court(1,4.4);m.input('shot',true,0,-1);tick(m,68);m.input('shot',false);
 assert(!m.action.touch&&m.action.charged);
 const a=court(1,2.4);tap(a,'shot',0,1);tick(a,50);
 Object.assign(a.players[1],{x:.1,z:2,jump:.43});tick(a,7);
 assert(a.loose&&a.boardLive,'hook can be blocked')
}
{
 const m=court(2,3),p=m.user,r=m.mate(p);
 Object.assign(r,{x:1.2,z:6.5});tap(m,'pass');
 const f=m.fly;assert(f.behind);assert(f.len-f.load>=f.minAir);
 m.flight(f.load*.61);assert(m.localBall(p).z<-.25);
 m.flight(f.load*.39+(f.len-f.load)/2);
 assert(Math.abs(m.ball.x-(f.out.x+r.x-f.dx*.4)/2)>.36);
 m.flight(f.len);assert.equal(m.user,r);assert(r.catchTime)
}
{
 const m=court(2),p=m.user,q=m.enemy(p);
 m.ball={x:0,y:3.05,z:0};m.rebound(0,2,2.76,true);
 Object.assign(p,{x:0,z:1.32});Object.assign(q,{x:.1,z:2.17});
 m.input('move',true);assert(p.box&&m.boxed(q,m.ball));
 tick(m,47);assert(m.boardSpot.ready&&p.stamina<100);
 tap(m,'shot');assert(!p.box&&p.jump);tick(m,44);
 assert.equal(m.owner,p);assert.equal(m.stats.timedBoards,1);assert.equal(m.stats.rebounds,1);
 tap(m,'pass');assert(m.buffer);tick(m,50);assert(m.fly.outlet&&!m.fly.behind&&m.fly.len>=m.fly.load+m.fly.minAir);
 const a=court();a.ball={x:0,y:1,z:5};a.rebound(0,0,.1);tick(a,30);assert.equal(a.stats.rebounds,0)
}
function duel(gap=1.16){
 const m=court(),p=m.user,q=m.players[1];Object.assign(q,{x:0,z:p.z-gap});m.own(q);m.hand();m.grace=0;
 return [m,p,q]
}
{
 const [m,p,q]=duel();m.input('guard',true);tap(m,'fight',0,-1);
 assert.equal(p.punch.tech,'dragon');tick(m,35);assert(p.dragonUntil>m.age);
 tap(m,'fight');assert.equal(p.punch.tech,'lastPalm');tick(m,36);assert(q.down);
 const [b,h,k]=duel();tap(b,'tech',0,-1);tick(b,21);k.guard=.001;k.guardAI=.5;tick(b,14);assert(h.stun&&!h.dragonUntil&&!h.punch);
 const [c,u]=duel(4);tap(c,'tech',0,-1);tick(c,80);assert(!u.dragonUntil);
 tap(c,'tech');assert(!u.punch,'techniques share cooldown')
}
{
 const [m,p,q]=duel(2.64);tap(m,'tech',0,1);tick(m,31);assert(p.z>4.96);tick(m,31);assert(p.z<3.5&&q.stun);
 const [a,h,k]=duel();tap(a,'tech',1,0);a.strike(k,true);tick(a,21);assert(k.stun&&!h.stun&&a.canCounter(h));tap(a,'move');assert.equal(a.owner,h);
 const b=court(2);Object.assign(b.players[1],{x:0,z:6});Object.assign(b.players[3],{x:0,z:4});
 tap(b,'tech');tick(b,19);b.players[3].jump=.68;tick(b,33);
 assert(b.players[1].stun&&!b.players[3].stun&&b.owner===b.user);
}
console.log('Double taps, legacy charge, hook, floater, two-sided glass, blocks, passes, box out, outlet, counters, guard and air dodge passed')
