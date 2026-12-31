const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const src of ['match','arena','career','openings'])vm.runInThisContext(fs.readFileSync('dist/'+src+'.js','utf8'));
const stages=Road.stages;
assert.equal(stages.length,26);
assert.equal(new Set(stages.map(s=>s.after)).size,stages.length);
assert(stages.every(s=>s.line&&Road.missions[s.feat]&&Road.rules[s.rule]&&Road.places[s.chapter]&&s.venue<=7));
assert.deepEqual(stages.slice(16).map(s=>s.size*(s.full?1:-1)),[-3,-3,-3,3,4,4,5,5,5,5]);
const key='kungfu.changle.career.3',mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
for(const rank of [0,2,7,10,13,16,17,18,19,20]){
 const old=Object.assign(Road.make('林小鱼',12),{rank,played:rank+2,wins:rank,xp:2171,history:[{season:1,stars:60}],season:2,
    crew:[2],buddy:2,starters:[2,4,0,3],titleFive:[2,4,0,3]});
 old.runs.length=20;
 for(const r of old.runs.slice(0,rank))Object.assign(r,{stars:3,best:[21,12],games:2});
 if(rank===19)old.runs[19].games=2;
 mem.set(key,JSON.stringify(old));
 const c=Road.load(store);
 assert.equal(c.runs.length,26);assert.equal(c.rank,rank===20?26:rank);
 assert.equal(Road.stars(c),rank*3);assert.equal(c.xp,old.xp);
 assert.deepEqual(c.runs[25],old.runs[19]);assert(c.runs.slice(19,25).every(r=>!r.games&&!r.stars));
 assert.deepEqual(c.starters,old.starters);assert.equal(c.buddy,2);
 assert.deepEqual(c.titleFive,old.titleFive);assert.deepEqual(c.history,old.history);
 assert(stages.slice(0,rank).filter(s=>s.join!=null).every(s=>c.crew.includes(s.join)));
 assert(Road.save(c,store));assert.deepEqual(Road.load(store),c);
 mem.set(key,'truncated');assert.deepEqual(Road.load(store),c);
 if(rank===20){
  const bonus=new SeasonGame(c,21);bonus.score=[15,8];bonus.finished=true;
  const r=Road.settle(c,bonus);assert(!r.complete);assert.equal(c.rank,26);assert.deepEqual(c.titleFive,old.titleFive);
  assert(Road.next(c));assert.equal(c.rank,0);assert(Road.save(c,store))
 }
}
const c=Road.make();assert(!new Yard(c).lit);
for(const s of stages){
 const g=new SeasonGame(c,s.index);
 assert.equal(g.players.length,2*s.size);assert.equal(g.full,s.full);
 assert.equal(g.clock,s.full?24:s.rule==='fast'?9:14);
 if(s.team){
  assert.equal(g.five.length,s.size-1);assert(g.five.every(id=>id>=0));
  assert.deepEqual(g.uniform.filter((_,i)=>!(i%2)),new TeamPhoto(c,'squad',0,s).uniform);
  assert.equal(new Set(g.uniform.map(u=>u.name)).size,g.players.length);
  assert.equal(g.uniform[1].name,Road.cast[s.rival].name);
  assert.equal(g.players[1].rimZ||0,s.full?COURT_SPAN:0);
  for(const team of [0,1]){
   g.reset(team);assert.equal(g.owner.team,team);
   assert.equal(new Set(g.players.map(p=>p.x+','+p.z)).size,s.size*2);
   assert(g.players.every(p=>p.z>=-.78&&p.z<=g.endZ))
  }
 }
 g.finished=true;g.score=[s.goal,s.goal-3];
 assert.equal(Road.settle(c,g).complete,s.index===25);
 assert.equal(c.rank,s.index+1);assert(Road.save(c,store));
 if(s.index<25)assert(!c.titleFive);
 if(s.join!=null)assert(c.crew.includes(s.join));
}
assert.deepEqual(c.crew,[0,2,3,4,5]);assert(new Yard(c).lit);assert.deepEqual(c.titleFive,[0,2,3,4]);
for(const i of [18,21,20]){
 const game=new SeasonGame(c,i);game.ai=()=>[0,0];game.drops=[];
 for(const p of game.players)if(p.team){p.x=6;p.stun=3}
 const bonus=game.rule==='relay';
 for(let k=0;k<(bonus?2:1);k++){
  const to=game.players[2*k+2],a=game.owner;
  game.input('pass',true,to.x-a.x,to.z-a.z);assert.equal(game.fly.target,to);
  game.flight(game.fly.len);assert.equal(game.owner,to)
 }
 const p=game.owner;p.x=.1;p.z=1;game.hand();game.shoot(p,false,.7);
 assert.equal(game.action.points,3);game.release();game.basket(game.fly);
 assert.equal(game.score[0],3);assert.equal(game.stats.contributors,1);
 assert.equal(game.stats[bonus?'relays':'breaks'],1);assert(Road.missions[game.stage.feat][1](game.stats));
 game.reset(0);game.clock=17.9;game.user.z=1;game.user.x=0;game.hand();game.shoot(game.user,false,.7);
 assert.equal(game.action.points,2)
}
console.log('Season: 26 stages, 5 joins, 3/4/5-a-side, scoring, 10 legacy saves, champion return, backup and NG+ passed')
