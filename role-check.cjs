'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
for(const name of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+name+'.js','utf8'));
let seed=375;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const tick=(m,n,x=0,z=0)=>{for(let i=0;i<n;i++)m.tick(1/120,x,z)};
const tap=(m,k)=>{m.input(k,true);m.input(k,false)};
function game(team=0,school=0){
 const m=new QuickGame(1,school,false,()=>{},-1);
 m.reset(team);m.assisted=true;m.drops=[];m.ai=()=>[0,0];m.grace=0;
 Object.assign(m.owner,{x:0,z:5});Object.assign(m.enemy(m.owner),{x:0,z:3.8});
 m.hand();return m
}
// Feed the same two metre drive at the rim to a planted defender, a late
// defender and a human player sliding across with the movement stick alone.
function lane(offset,stick=0,full=false,behind=false){
 const m=game(1),o=m.owner,g=m.user,dir=full?1:-1;
 if(full){m.full=true;m.endZ=26;o.rimZ=COURT_SPAN}
 Object.assign(g,{x:offset,z:5+dir*(behind?-1:1.2)});
 Object.assign(o,{dx:0,dz:dir,dash:.25,drive:.3});
 tick(m,12,stick);
 const stopped=o.dash===0;
 tick(m,24);
 assert.equal(m.owner,o);assert.equal(m.stats.steals,0);assert(!g.guard&&!g.jump&&!g.punch);
 return {stopped,travel:(o.z-5)*dir}
}
for(const full of [false,true]){
 const blocked=lane(0,0,full),late=lane(1.16,0,full),rear=lane(0,0,full,true);
 assert(blocked.stopped&&blocked.travel<.35);
 assert(!late.stopped&&late.travel>2);
 assert(!rear.stopped&&rear.travel>2);
 console.log(full?'Full court':'Half court','head on / clear / behind (m)',...[blocked,late,rear].map(t=>t.travel.toFixed(2)))
}
const slide=game(1);slide.user.x=.79;tick(slide,19,-1);assert(Math.abs(slide.user.x)<.17);
Object.assign(slide.owner,{dx:0,dz:-1,dash:.25});tick(slide,10);
assert.equal(slide.owner.dash,0);assert(slide.owner.z>4.6);
const free=game(1);free.user.stun=.6;Object.assign(free.owner,{dx:0,dz:-1,dash:.25});tick(free,27);assert(free.owner.z<3.1);
const stationary=game(1);tick(stationary,90);assert.equal(stationary.user.z,3.8);
// One move should consume one cooldown and select a plausible, non-repeating
// dribble even without a direction. A held key must never reroll the animation.
for(const [gx,gz,options] of [[0,4.05,['wrap','split','turn']],[0,3.35,['sham','hesi','cross','stride']],[1,4,['wrap','turn','split','cross']],[4,6,['stride','cross','turn']]]){
 const m=game(),p=m.user,seen=new Set();
 for(let i=0;i<18;i++){
  m.reset(0);Object.assign(p,{x:0,z:5});Object.assign(m.players[1],{x:gx,z:gz});m.hand();
  const last=p.lastDribble;tap(m,'move');
  assert(p.footwork);const kind=p.footwork.kind;assert(options.includes(kind));assert.notEqual(kind,last);
  assert(!m.doubleDrive);tap(m,'move');assert.equal(p.footwork.kind,kind);
  assert.equal(p.stamina,82);seen.add(kind);tick(m,92);
  assert(Number.isFinite(p.x+p.z+m.ball.y))
 }
 assert(seen.size>=2)
}
function finish(x,z,n,pressure=false){
 const m=game();Object.assign(m.user,{x,z});Object.assign(m.players[1],{x:pressure?x+.42:5,z:pressure?z-.88:7});m.hand();
 m.input('shot',true);tick(m,n);m.input('shot',false);
 assert(m.action);return m.action
}
assert(finish(0,1.38,4).layup);
assert(finish(0,1.38,28).dunk);
assert.equal(finish(1.25,.89,28).style,'reverse');
assert(finish(1.25,.89,3).jelly);
assert.equal(finish(1.26,1.82,4,true).touch,'hook');
assert.equal(finish(1.26,1.82,30,true).touch,'bank');
assert.equal(finish(.2,4.1,5).touch,'float');
assert.equal(finish(0,7,70).points,3);
for(const team of [0,1])for(const school of [0,1,2]){
 const options=new Set();
 for(let i=0;i<36;i++){
  const m=game(team,school);m.energy=100;m.user.stamina=0;
  tap(m,'burst');assert.equal(m.energy,0);assert.equal(m.stats.specials,1);
  options.add(m.action?.ult?'shot':m.owner===m.user&&team?'steal':m.user.punch?.tech);
  tap(m,'burst');assert.equal(m.stats.specials,1)
 }
 assert(!options.has(undefined)&&options.size>=3);
 if(team&&school===2)assert(options.has('steal'));
 if(!team&&school!==2)assert(options.has('shot'))
}
for(const hold of [5,29]){
 const m=game();m.user.z=1.39;m.players[1].x=4;
 m.hand();m.user.dx=m.user.dz=0;m.startDrive(m.user,'cross');
 m.input('shot',true);tick(m,hold);m.input('shot',false);tick(m,52-hold);
 assert.equal(m.action?.dunk,hold===29);assert.equal(m.action?.layup,hold===5)
}
const invalid=game();invalid.energy=100;invalid.user.stun=1;tap(invalid,'burst');assert.equal(invalid.energy,100);
invalid.user.stun=0;invalid.apprentice=true;tap(invalid,'burst');assert.equal(invalid.energy,100);
console.log('Position defense, side exits, automatic footwork, timed finishes and one-tap energy passed');
