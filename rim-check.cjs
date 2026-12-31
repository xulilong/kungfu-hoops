'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
for(const name of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+name+'.js','utf8'));
const tick=(m,n=1)=>{for(let i=0;i<n;i++)m.tick(1/120)};
function game(z=1.4,x=0,size=1){
 const m=new QuickGame(size,0,false,()=>{},-1);
 m.reset(0);m.assisted=true;m.drops=[];m.ai=()=>[0,0];m.grace=0;
 Object.assign(m.user,{x,z,angle:Math.atan2(-x,-z)});
 for(const p of m.players.slice(1))Object.assign(p,{x:5,z:4+p.i});
 m.hand();return m
}
// The gather starts before lift. The same shot must finish with the finger
// still down, including a bank, a reverse, and a contested poster.
for(const [x,z,qx,qz,kind] of [[0,1.94,5,5,'dunk'],[1.26,.89,5,5,'reverse'],[0,1.7,0,.8,'poster'],[1.26,1.82,1.68,.94,'bank']]){
 const m=game(z,x);Object.assign(m.players[1],{x:qx,z:qz});
 m.input('shot',true);assert(m.action?.inside&&m.user.shoot);assert.equal(m.charge,null);
 const a=m.action;let worst=0;
 for(let i=0;i<125&&m.action;i++){
  const b={...m.ball};tick(m);
  worst=Math.max(worst,Math.hypot(dist(m.ball,b),m.ball.y-b.y));
  assert.equal(m.charge,null);
  if(i===15)assert.equal(a.style||a.touch||m.user.finish.type,kind)
 }
 assert(worst<.16,kind+' jump '+worst);
 assert(m.fly?.inside&&!m.fly.perfect);m.input('shot',false);assert.equal(m.stats.shots,1)
}
for(const cancel of [false,true]){
 const m=game();m.input('shot',true);tick(m,6);
 if(cancel)m.cancelHeld();else m.input('shot',false);
 tick(m,25);assert(m.action.layup&&!m.action.dunk);assert.equal(m.charge,null)
}
for(const assisted of [true,false])for(const full of [true,false])for(const far of [true,false]){
 const gameAt=(x,z)=>{
  const m=game(z,x);m.assisted=assisted;m.full=full;
  if(far){m.user.rimZ=COURT_SPAN;m.user.z=COURT_SPAN-z;m.user.angle=0;m.endZ=26}
  m.hand();return m
 };
 for(const [x,z] of [[0,1.35],[0,3.24],[0,3.28],[-2.29,4.09],[2.29,4.09],[2.8,.8]]){
  const m=gameAt(x,z);m.input('shot',true);assert(m.action?.inside&&!m.aiming);tick(m,18);
  assert.equal(m.charge,null);assert.equal(m.stats.shots,1);m.input('shot',false);
  assert(m.action?.inside&&!m.aiming)
 }
 const walk=gameAt(0,4.18);walk.input('shot',true);assert(walk.aiming);
 for(let i=0;i<40&&!walk.action;i++)tickWalk();
 function tickWalk(){walk.tick(1/120,0,far?1:-1);if(walk.inPaint(walk.user))assert(!walk.aiming)}
 assert(walk.action?.inside&&walk.action.touch==='float');assert.equal(walk.charge,null);
 walk.input('shot',false);assert.equal(walk.stats.shots,1)
}
for(const d of [4.15,5,7]){
 const m=game(d);m.input('shot',true);tick(m,70);
 assert(m.charge!==null&&!m.action);m.input('shot',false);assert(!m.action.inside);
 tick(m,55);assert(m.fly?.perfect&&m.fly?.good)
}
const old=Road.make('阿琳');old.stats.pop();old.stats[13]=2;old.stats[1]=3;old.xp=500;
const store=new Map(),local={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
assert(Road.save(old,local));
const hero=Road.load(local);
assert.equal(hero.stats.length,15);assert.deepEqual(hero.stats.slice(0,14),old.stats);
assert.equal(Road.points(hero),5);assert.equal(Road.stat(hero,14),0);
for(let i=0;i<5;i++)assert(Road.train(hero,14));
assert(!Road.train(hero,14));assert.equal(Road.points(hero),0);
assert(Road.save(hero,local));assert.deepEqual(Road.load(local),hero);
const season=new SeasonGame(Road.load(local),0,()=>{});
assert.equal(season.skills[14],5);assert.equal(season.skills[13],2);
store.set('kungfu.changle.career.3','{');assert.equal(Road.load(local).stats[14],0);
// Evaluate the actual release against 1000 evenly spaced random rolls per
// situation, at the same instant relative to a fixed defender. Excludes blocks.
function shots(lvl,defense,dunk=false,far=false){
 const m=game(1.5,0,2),p=m.user,q=m.players[1],r=m.players[3];
 m.skills=Array(15).fill(0);m.skills[14]=lvl;
 if(far){m.full=true;m.endZ=26;p.rimZ=COURT_SPAN;p.z=COURT_SPAN-1.5;p.angle=0}
 const dir=far?1:-1;
 if(defense!=='open')Object.assign(q,{x:0,z:p.z+.75*dir});
 if(defense==='behind')q.z=p.z-.75*dir;
 if(defense==='side')Object.assign(q,{x:.75,z:p.z});
 if(defense==='up')q.jump=.34;
 if(defense==='stun')q.stun=1;
 if(defense==='down')q.down=1;
 if(defense==='help')Object.assign(r,{x:.61,z:p.z+.44*dir});
 m.hand();m.shoot(p,false,.7,dunk?'dunk':'layup');
 const a=m.action,random=Math.random;
 let hits=0;
 try{
  for(let i=0;i<1000;i++){
   m.action=a;m.owner=p;a.timing=(i%3)*.35;
   Math.random=()=>(i+.5)/1000;m.release();
   assert(!m.fly.perfect);hits+=Number(m.fly.good)
  }
 }finally{Math.random=random}
 return hits/10
}
for(const dunk of [false,true]){
 const rates={};
 for(const defense of ['open','behind','side','front','help','up','stun','down']){
  const v=Array.from({length:6},(_,i)=>shots(i,defense,dunk));
  assert(v.every((n,i)=>!i||n>=v[i-1]));
  assert.equal(v[0],shots(0,defense,dunk,true));rates[defense]=[v[0],v[5]]
 }
 const {open,behind,side,front,help,up,stun,down}=rates;
 assert.equal(open[0],open[1]);assert.deepEqual(open,stun);assert.deepEqual(open,down);
 assert(open[0]>behind[0]&&behind[0]>side[0]&&side[0]>front[0]&&front[0]>help[0]&&help[0]>up[0]);
 assert(front[1]>front[0]&&front[1]<open[1]);assert(Math.abs(2*front[1]-open[0]-front[0])<.2);
 console.log(dunk?'Dunk %':'Layup %',JSON.stringify(rates))
}
// Real-time contact. A well-timed block still works against max resistance.
// An early jump, a rear jump or a jump after the shot cannot erase a make.
for(const test of ['block','late','early','rear']){
 const m=game(1.7),q=m.players[1];m.skills=season.skills;
 Object.assign(q,{x:0,z:test==='rear'?2.4:.8});m.teams[0].gear[3]='dragon';
 m.input('shot',true);m.input('shot',false);assert(!m.action.protected);
 if(test==='early')q.jump=.68;
 tick(m,37);if(test==='block'||test==='rear')q.jump=.68;
 tick(m,32);if(test==='block'){assert(m.loose&&m.boardLive);continue}
 assert(m.action);tick(m,40);assert(m.fly?.inside);m.fly.good=true;
 Object.assign(q,{x:0,z:.15,jump:.44});m.flight(m.fly.len);assert.equal(m.score[0],2)
}
console.log('Instant gathers, seamless holds, block windows, contested finishes and 14-slot save upgrade passed');
