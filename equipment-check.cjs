const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const name of ['match','arena'])vm.runInThisContext(fs.readFileSync('dist/'+name+'.js','utf8'));
let seed=7451;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const spawnGame=(n=1,practice=-1)=>new Arena(n,0,false,()=>{},practice);
function run(m,n,x=0,z=0){for(let i=0;i<n;i++)m.tick(1/120,x,z)}
let total=0;
function test(name,fn){try{fn();total++}catch(e){console.error(name);throw e}}
const fix=()=>{let m=spawnGame();m.drops=[];m.ai=()=>[0,0];let p=m.user,q=m.players[1];q.x=p.x;q.z=p.z-1.08;return [m,p,q]};
test('quality',()=>{let a=[0,0,0,0,0];for(let i=0;i<10000;i++)a[rarity(i/10000)]++;assert.deepEqual(a,[4500,3000,1500,800,200])});
test('collection',()=>{for(const it of codex){let m=spawnGame(2);m.take(m.user,it.id);assert(m.found.has(it.id));assert.equal(m.stats.loot,1);if(it.slot<4){assert(m.has(m.mate(m.user),it.id));m.reset(1);assert(m.has(m.user,it.id))}run(m,10)}assert.equal(codex.length,31)});
test('trial',()=>{for(let i=0;i<5;i++){let m=spawnGame(2,i);assert(m.combo(m.user,i));assert.equal(m.found.size,0)}});
test('no carry-over',()=>{let m=spawnGame();m.take(m.user,'fist');m=spawnGame();assert(!m.has(m.user,'fist'))});
test('supply rotation, spacing, expiry & guaranteed gold',()=>{
 for(const n of [1,2]){
  const m=spawnGame(n);assert.equal(m.drops.length,n);assert.equal(m.nextSupply,n===1?7:6);
  m.drops=[];
  function next(){m.age=m.nextSupply;m.updateLoot(.01)}
  next();next();next();
  assert.deepEqual(m.drops.map(d=>d.kind),['item','chest']);
  m.drops=[];m.lastDrop=m.nextSupply-1;next();assert.equal(m.drops.length,0);
  m.time=29;m.updateLoot(.01);m.updateLoot(.01);
  const gold=m.drops.filter(d=>d.kind==='gold');assert.equal(gold.length,1);assert.equal(items[m.roll(m.user,gold[0])].rank,4);
  m.spawn(4,1);m.spawn(4,4);m.spawn(-4,3,'scroll',3);
  assert(m.drops.includes(gold[0]));m.updateLoot(31);assert(!m.drops.includes(gold[0]))
 }
});
const tap=(m,k)=>{m.input(k,true);m.input(k,false)};
test('neutral cut curves, directional drive stays manual',()=>{
 for(const manual of [false,true]){
  const [m,p]=fix();tap(m,'fight');run(m,12);assert(m.canLink(p));
  m.input('move',true,manual?1:0,0);assert(!p.punch&&p.dash>0&&p.cd>0&&p.stamina<80);
  assert.equal(!!p.cut,!manual);run(m,6);const x=p.dx;run(m,20);
  if(manual)assert.equal(p.dx,1);else assert(x*p.dx<0);
  run(m,12);assert(!p.cut)
 }
});
test('early shot only on confirmed hit',()=>{
 for(const outcome of ['hit','miss','blocked']){
  const [m,p,q]=fix();if(outcome==='miss')q.x=4;if(outcome==='blocked'){q.guard=.45;q.guardAI=1}
  tap(m,'fight');run(m,5);tap(m,'shot');run(m,10);
  assert.equal(!!p.shoot,outcome==='hit');assert.equal(m.charge,null);run(m,28);
  if(outcome!=='hit')assert(!p.shoot&&!m.action)
 }
});
test('second hit into shot, no late cancel',()=>{
 const [m,p]=fix();tap(m,'fight');run(m,24);tap(m,'fight');run(m,27);
 assert.equal(p.combo,2);assert(m.canLink(p));tap(m,'shot');assert(p.shoot&&!p.punch);
 const [b,a]=fix();tap(b,'fight');run(b,70);assert(!b.canLink(a))
});
test('hit into pass and handover',()=>{
 const m=spawnGame(2),p=m.user,q=m.players[1],mate=m.mate(p);m.drops=[];m.ai=()=>[0,0];
 q.x=p.x;q.z=p.z-1.02;tap(m,'fight');run(m,12);tap(m,'pass');
 assert.equal(m.fly.type,'pass');assert(!p.punch);assert(m.fly.len<.49);
 const frames=Math.ceil(m.fly.len*120);run(m,frames-1);assert(!m.owner);
 run(m,2);assert.equal(m.user,mate)
});
test('parry opens a directional counter-steal, respects protected possession',()=>{
 for(const locked of [false,true]){
  const [m,p,q]=fix();m.own(q);m.grace=locked?1:0;
  m.input('guard',true);m.strike(q);run(m,13);assert.equal(m.canCounter(p),!locked);
  m.input('move',true,1,0);assert.equal(m.owner,locked?q:p)
 }
});
test('scroll cooldown belongs to the attacking team',()=>{
 const [m,p,q]=fix();
 for(const age of [1,2,9.1]){m.age=age;q.poise=100;m.hit(p,q,{chain:3})}
 assert.equal(m.drops.filter(d=>d.kind==='scroll').length,2)
});
test('swap and strip',()=>{const [m,p,q]=fix();m.take(p,'fist');m.take(p,'staff');assert(!m.has(p,'fist'));m.take(q,'dart');assert(!m.has(p,'staff'));assert.equal(m.drops[0].id,'staff');let d=m.drops[0];q.x=d.x;q.z=d.z;run(m,58);assert(m.has(q,'staff'))});
test('heavy breaks guard',()=>{let [m,p,q]=fix();q.guard=.6;q.guardAI=2;m.input('fight',true);run(m,108);assert(q.down);assert.equal(m.stats.knocks,1)});
test('perfect guard',()=>{let [m,p,q]=fix();m.input('guard',true);m.strike(q,true);run(m,21);assert(q.stun>0);assert.equal(p.poise,100)});
test('counter',()=>{let [m,p,q]=fix();m.take(p,'thorn');m.input('guard',true);run(m,30);m.strike(q);run(m,16);assert(q.poise<100);assert.equal(p.poise,100)});
test('combo, knockdown, scroll, loose ball',()=>{let [m,p,q]=fix();m.own(q);for(let i=0;i<3;i++){m.input('fight',true);m.input('fight',false);run(m,i===2?16:46)}assert.equal(m.stats.combos,1);assert(q.down);assert(m.loose);assert(m.drops.find(d=>d.kind==='scroll'))});
test('armor synergy and replacement',()=>{let [m,p,q]=fix();m.take(p,'thorn');m.take(p,'iron');assert(m.combo(p,2));p.guard=.4;m.hit(q,p,{heavy:true});assert(!p.down);m.take(p,'bracer');assert(!m.combo(p,2))});
test('bell immunity',()=>{let [m,p,q]=fix();m.take(q,'bell');assert(!m.fall(q,p));assert(m.fall(q,p))});
test('dummy',()=>{let [m,p,q]=fix();m.take(q,'dummy');m.hit(p,q,{heavy:true});assert.equal(q.poise,100);assert(m.traps[0].dummy)});
test('immunity and wind',()=>{let [m,p,q]=fix();m.take(p,'stone');assert(!m.fall(p,q));m.take(q,'wind');m.strike(q);assert.equal(q.stamina,100);m.updateLoot(11);assert(m.fall(p,q))});
test('double jump',()=>{let [m,p,q]=fix();m.own(q);m.take(p,'cloud');m.input('shot',true);run(m,32);m.input('shot',true);assert(p.airJump);assert(p.windHold>.2)});
test('blinking twin',()=>{let m=spawnGame(1,1);let p=m.user;m.input('move',true,1,0);assert.equal(p.twins,2);assert(p.x>1)});
test('giant dunk',()=>{let [m,p]=fix();m.take(p,'giant');p.z=3.2;m.input('shot',true);assert(m.action.dunk);run(m,97);assert.equal(m.score[0],2)});
test('dragon',()=>{let [m,p,q]=fix();m.take(p,'dragon');m.shoot(p,false,.7);q.jump=.68;run(m,185);assert.equal(m.score[0],3)});
test('defense counters',()=>{for(let id of ['ice','bolt']){let [m,p,q]=fix();m.own(q);m.grace=0;m.take(q,id);m.steal(p,false);assert.equal(m.owner,p);assert(m.buff(p,'frozen')||p.stun>0)}});
test('volcano',()=>{let m=spawnGame(1,0);m.user.z=2;m.players[1].z=1.3;m.input('super',true);run(m,104);assert.equal(m.volcano,1);assert(m.players[1].down)});
test('21 wins',()=>{let m=spawnGame();m.score[0]=18;m.energy=100;m.school=1;m.input('super',true);run(m,425);assert.equal(m.score[0],21);assert(m.finished)});
test('long randomized fights',()=>{
 for(let i=0;i<30;i++){
  let m=new Arena(1+i%2,i%3,!!(i%4<2),()=>{},i%6-1);
  for(let j=0;j<35000&&!m.finished;j++){
   let x=Math.sin(j*.016),z=Math.cos(j*.01);
   if(j%43===0){let key=pickOne(['fight','fight','heavy','guard','shot','pass','move','super']);m.input(key,true,x,z)}
   if(j%43===12)m.input('fight',false);
   if(j%43===30)m.input('guard',false);
   if(j%43===40)m.input('shot',false);
   m.tick(1/120,x,z);
   assert(m.drops.length<=3);assert(m.owner&&!m.fly||!m.owner&&m.fly||m.dead>0||m.finished);
   for(let p of m.players)assert(Number.isFinite(p.x+p.z+p.angle+p.poise+p.lift+p.stamina));
   assert(Number.isFinite(m.ball.x+m.ball.y+m.ball.z+m.time));
  }
  assert(m.finished)
 }
});
console.log(total,'equipment & combat tests passed, including 30 simulated matches');
{
 const [m,p,q]=fix();m.own(q);
 for(let j=0;j<3;j++){m.input('fight',true);m.input('fight',false);run(m,25)}
 run(m,34);assert.equal(m.stats.combos,1);assert(q.down);
 const a=spawnGame();a.score[0]=18;a.updateLoot(.008);assert.equal(a.drops.filter(d=>d.kind==='gold').length,1);
 console.log('Buffered combo and early endgame drop passed');
}
