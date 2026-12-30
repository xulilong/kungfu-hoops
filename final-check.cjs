const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const f of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+f+'.js','utf8'));
let seed=391;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const player=Object.assign(Road.make('王七',9),{rank:Road.stages.length-1,buddy:6,crew:[0,2,3,4,5,6],school:1,starters:[2,3,0,4]});
const final=()=>new SeasonGame(player,Road.stages.length-1);
function step(m,count){for(let j=0;j<count;j++)m.tick(1/120,0,0)}
assert.deepEqual(Road.stages.slice(16).map(s=>s.size),[3,3,3,3,4,4,5,5,5,5]);
for(const crew of [[],[6],[2,6,2],[0,2,3,4,5]]){
 const g=new SeasonGame({...player,crew},Road.stages.length-1);
 assert.equal(g.size,5);assert.equal(g.players.length,10);
 assert.equal(new Set(g.uniform.map(u=>u.name)).size,10);
 assert.equal(new Set(g.uniform.filter((_,i)=>i%2===0).map(u=>u.no)).size,5);
 assert(!g.five.includes(6));assert(g.five.every(id=>id<0||crew.includes(id)));
 assert.equal(g.clock,24);
 assert(Math.abs(g.user.z-COURT_SPAN*.5)<1)
}
// Each direction must target the chosen teammate and hand off control after the catch.
for(const slot of [2,4,6,8]){
 const g=final(),p=g.user,q=g.players[slot];
 const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
 g.input('pass',true,dx/d,dz/d);assert.equal(g.fly?.target,q);
 const len=g.fly.len;
 step(g,Math.ceil(len*120));assert.equal(g.owner,q);assert.equal(g.user,q);
 assert(g.clock<24&&g.passUntil>g.age);
}
for(const team of [0,1])for(const z of [1.1,2.5,6.8]){
 const g=final();g.reset(team);g.ai=()=>[0,0];
 const p=g.owner,goal=team?COURT_SPAN:0;
 Object.assign(p,{x:.4,z:team?goal-z:z});
 g.hand();g.shoot(p,false,.7);assert.equal(g.action.points,z>6?3:2);
 for(let j=0;j<120&&!g.fly;j++)step(g,1);
 assert.equal(g.fly.type,'shot');assert(Math.abs(g.fly.end.z-goal)<.25);
 if(z<2){assert(g.fly.dunk);assert(Math.abs(g.fly.start.z-goal)<.02)}
 g.fly.good=true;
 for(let j=0;j<220&&!g.dead;j++)step(g,1);
 assert.equal(g.score[team],z>6?3:2);assert.equal(g.scorers[team],g.score[team]);
 step(g,108);assert.equal(g.team,1-team);assert(Math.abs(g.owner.z-goal)<1.5);
 if(!team){g.input('pass',true);assert(g.user.i>0&&!g.user.team)}
}
const champ=final();champ.score=[21,17];champ.finished=true;
assert(Road.settle(player,champ).complete);assert.equal(player.rank,Road.stages.length);
assert.deepEqual(player.bonds,[1,0,1,1,1,0,0,0]);
Road.settle(player,champ);assert.equal(player.wins,1);
player.starters=[0,2,3,5];
const photo=new TeamPhoto(player,'champion',0);
assert.deepEqual(photo.uniform,champ.uniform.filter((_,i)=>!(i%2)));
console.log('5v5 roster and reserves, four passing targets, both baskets, switching, restart, title and bonds passed');
