const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const src of ['match','arena','career','openings'])vm.runInThisContext(fs.readFileSync('dist/'+src+'.js','utf8'));
const captain=Object.assign(Road.make('小满',7,1),{rank:25,buddy:0,crew:[0,2,3,4,5]});
const initial=JSON.stringify(captain);
assert.equal(Arts.ids.length,14);
assert.equal(new Set(Arts.ids.map(n=>Arts.styles[n].steps)).size,14);
assert.equal(new Set(Arts.ids.map(n=>Arts.styles[n].name)).size,14);
const used=new Set();
for(const id of Arts.ids){
 const m=new Sparring(captain,id),p=m.players[0],q=m.players[1],art=p.art;
 const forms=[],events=new Set();
 for(let i=0;i<443;i++){
  m.warm(.016);
  assert([m.ball.x,m.ball.y,m.ball.z,p.x,p.z,q.x,q.z].every(Number.isFinite));
  if(p.punch){
   const a=p.punch;used.add(a.form);
   if(!a.heavy&&forms.at(-1)!==a.form)forms.push(a.form);
   if(a.heavy&&a.skill===id&&a.moveName===art.name)events.add('charged')
  }
  if(!m.special)continue;
  if(q.jump)events.add('bait');
  if(p.jump)events.add('jump');
  if(p.dash)events.add('cut');
  if(m.owner===p)events.add('own');
  if(m.fly?.type==='pass')events.add('pass');
  if(m.loose)events.add('loose');
  if(q.down)events.add('knock');
  if(q.pushX>7)events.add('push')
 }
 assert.deepEqual(forms,art.chain);
 assert(events.has('charged')&&p.readyAt>m.age,id);
 const expected=['cut','own','bait','push','jump','knock','pass',null,'own','loose','push','push','cut','push','knock'][id];
 assert(events.has(expected),id+' missing '+expected+' got '+[...events]);
 if(id===5)assert.equal(m.stats.hitsLanded,6);
 const reopen=p.readyAt;
 m.reset(0);m.strike(p,true);
 assert.equal(p.readyAt,reopen);
 assert.equal(p.punch.skill,null);
 assert.equal(p.punch.form,art.chain[2]);
 m.reset(0);m.age=reopen+.01;m.strike(p,true);assert.equal(p.punch.skill,id)
}
assert.deepEqual([...used].sort(),Object.keys(Arts.forms).sort());
for(const stage of Road.stages){
 const m=new SeasonGame(captain,stage.index);
 assert.equal(m.players[1].art.id,stage.rival);
 assert.equal(m.players[0].art.id,13);
 for(const side of [0,1]){
  const group=m.players.filter(p=>p.team===side);
  assert.equal(new Set(group.map(p=>p.art.id)).size,m.size,'duplicate '+stage.index)
 }
 if(m.size===1)continue;
 const prev=m.user,target=m.mate(prev);
 prev.readyAt=3;target.readyAt=5;
 m.throwTo(prev);m.own(target);
 assert.equal(m.user,target);assert.equal(target.readyAt,5);assert.equal(prev.readyAt,3);
 assert.equal(target.art.id,m.stage.team?m.five[target.i/2-1]:m.partner)
}
for(let root=0;root<3;root++){
 const m=new QuickGame(2,0,false,()=>{},-1,root);
 assert.equal(new Set(m.players.map(p=>p.art.name)).size,4);
 assert.equal(m.user.art.id,12+root)
}
{
 const m=new SeasonGame(captain,2),[p,q]=m.players;
 q.waitAI=0;m.grace=0;p.z=5.1;q.z=4;p.x=q.x=0;
 assert(m.tryStyle(q));for(let j=0;j<30;j++)m.combat(.01);
 assert.equal(q.punch.skill,1);
 m.strike(p);assert(!m.hit(p,q,p.punch));assert.equal(m.owner,q);assert(p.stun>0)
}
{
 const m=new SeasonGame(captain,17),[p,q]=m.players;
 q.waitAI=0;m.grace=0;p.z=5.1;q.z=4;p.x=q.x=0;
 assert(m.tryStyle(q));for(let j=0;j<30;j++)m.combat(.01);p.jump=.64;
 assert(!m.hit(q,p,q.punch));assert.equal(m.owner,p);
 m.reset(0);m.strike(q);q.punch=null;q.fightCD=0;q.combo=1;q.lastHit=m.elapsed-.36;
 p.z=5.1;q.z=4;p.x=q.x=0;
 assert(m.followCombo(q));assert.equal(q.punch.form,'sweep')
}
assert.equal(JSON.stringify(captain),initial);
console.log('14 unique strings, 18 moves, charged effects, counters, AI, quick match, passing, cooldowns and save isolation passed');
