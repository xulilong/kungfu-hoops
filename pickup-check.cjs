'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
for(const f of ['match','arena','career','openings'])vm.runInThisContext(fs.readFileSync('dist/'+f+'.js','utf8'));
let seed=71;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const c=Road.make('阿琳',23,1,Looks.preset(8,6,180,1));
Object.assign(c,{crew:[3,5],xp:380,rank:11,school:2,wear:3});
const initial=JSON.stringify(c);
for(const school of [0,1,2]){
 const m=new SchoolPreview(c,school);
 for(let i=0;i<245;i++){
  m.warm(1/30);
  assert(Number.isFinite(m.ball.y+m.ball.x+m.ball.z+m.cameraShot.x));
  assert(!m.players[0].out);assert.equal(m.uniform[0].name,'阿琳')
 }
 assert.equal(m.score.join(','),'0,0');assert.equal(m.time,180)
}
for(const size of [3,5])for(const hard of [true,false])for(const school of [0,1,2]){
 const make=(trial=-1)=>new QuickTeamGame(c,size,school,hard,()=>{},trial);
 let m=make();
 assert(!m.stage);assert(m.fixture.quick);assert.equal(m.hard,hard);
 assert.equal(m.school,school);assert.equal(m.energy,60);assert.equal(m.full,size===5);
 assert.equal(m.clock,m.full?24:14);assert.equal(m.goal,21);
 assert.equal(m.uniform.length,2*size);assert.equal(m.players.length,2*size);
 assert.equal(new Set(m.uniform.filter((_,i)=>i%2===0).map(u=>+u.no)).size,size);
 assert.equal(new Set(m.players.map(p=>p.x+','+p.z)).size,2*size);
 assert.equal(m.uniform[0].name,c.name);assert.equal(m.user.art.id,13);
 for(const to of m.players.filter(p=>!p.team&&p.i)){
  m.reset(0);
  const p=m.user,dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz);
  for(const q of m.players)if(q.team)q.stun=2;
  m.input('pass',true,dx/d,dz/d);
  assert.equal(m.fly?.target?.i,to.i);
  for(let i=0;i<65&&m.fly;i++)m.tick(1/60,0,0);
  assert.equal(m.user.i,to.i);assert.equal(m.owner?.i,to.i)
 }
 m.reset(1);assert.equal(m.team,1);assert.equal(m.clock,m.full?24:14);
 if(m.full){assert.equal(m.owner.rimZ,COURT_SPAN);assert(m.owner.z<1)}
 const was=m.user;m.input('pass',true,0,0);assert.notEqual(was,m.user);
 m=make(4);assert(m.combo(m.user,4));assert.equal(m.energy,100);
 m=make();m.score[0]=19;m.energy=100;
 if(school===2){
  m.reset(1);m.user.x=m.owner.x+.8;m.user.z=m.owner.z;
  m.input('super',true);assert.equal(m.owner.team,0);assert.equal(m.energy,0)
 }else{
  for(const q of m.players)if(q.team)q.stun=3;
  m.user.z=school===1?6.73:2;m.hand();m.input('super',true);
  for(let i=0;i<230&&!m.finished;i++)m.tick(1/60,0,0);
  assert.equal(m.finished,true);assert.equal(m.score[0],school===1?22:21)
 }
 m=make();
 for(let i=0;i<1500&&!m.finished;i++){
  if(i%240===90)m.input('pass',true);
  if(i%240===165){m.input('shot',true);m.input('shot',false)}
  m.tick(1/60,0,-.6);
  assert(m.players.every(p=>Number.isFinite(p.x+p.z+p.stamina)))
 }
 assert.equal(JSON.stringify(c),initial)
}
console.log('Three school animations, 3v3 and 5v5: 12 combinations of school and difficulty, aiming, catches, switches, trial kits, super moves, AI and isolated career passed');
