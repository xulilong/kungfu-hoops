const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const name of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+name+'.js','utf8'));
const hero=Object.assign(Road.make('晓岳',9,1,Looks.preset(8,6,173,0)),{buddy:0,crew:[0,2,3,4],rank:19,school:0});
function pass(m,p,q){
 m.hand();const [x,z]=[q.x-p.x,q.z-p.z],d=Math.hypot(x,z);
 if(!p.team)m.input('pass',true,x/d,z/d);else m.throwTo(p);
 assert.equal(m.fly?.target,q);
 m.flight(m.fly.len*.5);assert.equal(m.user.team,0)
}
for(const make of [()=>new Arena(2,0,false),()=>new SeasonGame(hero,3),...[16,19,20,22,25].map(i=>()=>new SeasonGame(hero,i))]){
 const m=make(),[a,x,b,y]=m.players;
 const roster=JSON.stringify(m.uniform),stats=[m.scale(a),m.scale(b)];
 const to=m.size>=4?m.players[6]:b;
 pass(m,a,to);assert.equal(m.user,a);m.flight(m.fly.len*.51);
 assert.equal(m.user,to);assert.equal(m.owner,to);
 assert.equal(JSON.stringify(m.uniform),roster);assert.deepEqual([m.scale(a),m.scale(b)],stats);
 pass(m,to,a);m.flight(m.fly.len*.51);assert.equal(m.user,a);
 // The defender who is closest while the ball is in the air is not necessarily
 // closest at reception. A catch must trigger exactly one decision.
 m.reset(1);m.ai=()=>[0,0];m.drops=[];
 const t=m.mate(x),near=m.players.at(-2);

 pass(m,x,t);assert.equal(m.user,a);Object.assign(t,{x:2,z:4});
 Object.assign(a,{x:2,z:5.6});Object.assign(near,{x:2,z:3});
 m.flight(m.fly.len*.51);assert.equal(m.owner,t);assert.equal(m.user,near);
 const marks=m.players.filter(p=>!p.team).map(q=>m.assignment(q).i);
 assert.equal(new Set(marks).size,m.size);
 m.input('pass',true);assert.notEqual(m.user,near);
 const manual=m.user;for(let i=0;i<12;i++)m.tick(1/120);
 assert.equal(m.user,manual);assert.equal(JSON.stringify(m.uniform),roster);
 m.reset(1);const r=m.mate(x);
 m.input('guard',true);pass(m,x,r);
 Object.assign(r,{x:3,z:4});Object.assign(a,{x:3,z:5});Object.assign(near,{x:3,z:4.1,down:1,stun:1});
 m.flight(m.fly.len*.51);
 assert.equal(m.user,a);assert(a.guard>0);
 m.reset(0);
 pass(m,a,to);m.input('move',true,0,-1);m.input('move',false);
 for(let j=0;j<90&&!to.dash;j++)m.tick(1/120);
 assert.equal(m.user,to);assert(to.dash>0&&to.dz<-.9);
 console.log(m.stage?.title||'Quick 2v2','fixed roster, both handoffs, closest on catch, assignment, manual override, guard, buffered drive passed')
}
