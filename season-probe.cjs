const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const f of ['match','arena','career'])vm.runInThisContext(fs.readFileSync('dist/'+f+'.js','utf8'));
const count=+process.argv[2]||4;
const styles=['drive','fight','team'];
function trial(index,style,seed){
 let k=97543+seed*251+Road.stages[index].size*145;
 Math.random=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296);
 const c=Road.make();c.rank=index;c.school=index>=3?seed%3:-1;
 if(index>=2){c.buddy=0;c.crew=[0]}
 const m=new SeasonGame(c,index);let next=0,pass=0;
 for(let i=0;i<31000&&!m.finished;i++){
  const p=m.user,q=m.enemy(p),o=m.owner,drive=p===o,a=m.loose?m.ball:drive?{x:0,z:0}:o||m.ball;
  let dx=a.x-p.x,dz=a.z-p.z,n=Math.max(.32,Math.hypot(dx,dz));dx/=n;dz/=n;
  if(i%12===0&&!m.action&&!m.dead&&!m.fly&&!p.stun&&!p.shoot&&m.age>next){
   let key;
   if(style==='team'&&drive&&m.size>1&&!m.passed&&dist(p,q)<2.2){key='pass';pass++}
   else if(style==='team'&&drive&&m.energy>=100&&m.school===0&&dist(p)<4.8)key='super';
   else if(style!=='drive'&&dist(p,q)<1.62&&!q.down&&!q.stun&&!q.inv&&!p.punch&&p.stamina>14)key='fight';
   else if(drive&&(dist(p)<1.77||m.clock<4))key='shot';
   else if(!drive&&o?.team&&dist(p,o)<1.25&&!p.cd)key='move';
   else if(drive&&dist(p)>4&&!p.cd)key='move';
   if(key){m.input(key,true,dx,dz);m.input(key,false);next=m.age+(key==='fight'?.18:.27)}
  }
  m.tick(1/120,dx,dz);
 }
 assert(m.finished&&m.score[0]!==m.score[1]);assert(m.players.every(p=>Number.isFinite(p.x+p.z)));
 const r=Road.settle(c,m);assert.equal(c.rank,index+Number(r.won));assert.equal(c.played,1);
 return [Number(r.won),...m.score,m.stats.assists,pass]
}
for(const s of Road.stages.filter(s=>!process.argv[3]||process.argv[3].split(',').includes(String(1+s.index)))){
 console.log(1+s.index,s.title,...styles.map(style=>{
  const v=Array.from({length:count},(_,i)=>trial(s.index,style,i));
  return style+' '+v.reduce((n,r)=>n+r[0],0)+'/'+count+' '+[1,2,3].map(j=>(v.reduce((n,r)=>n+r[j],0)/count).toFixed(1)).join('/')
 }))
}
