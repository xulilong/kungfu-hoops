const fs=require('fs'),vm=require('vm');
const path=process.argv[2]||'dist/arena.js';
for(const name of ['dist/match.js',path])vm.runInThisContext(fs.readFileSync(name,'utf8'));
function trial(size,style,seed){
 const index=seed;seed=97543+seed*251+size*145;
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const m=new Arena(size,index%3,!!(index%2));let born=[],taken=[],overflow=0,earlyErase=0,crowd=0,full=0,S=0,quiet=0,quietmax=0,blocked=0;
 const record=d=>{d.created=m.age;born.push({t:d.created,k:d.kind});return d};
 m.drops.forEach(record);
 const old=m.spawn,roll=m.roll;
 m.spawn=function(...args){
  const prev=this.drops.slice();const d=old.apply(this,args);
  for(const x of prev)if(!this.drops.includes(x)&&x.life>0){overflow++;if(m.age-x.created<4)earlyErase++}
  if(d&&d.uid)record(d);return d
 };
 m.roll=function(p,d){taken.push({t:m.age,k:d.kind,u:p===m.user,team:p.team});return roll.call(m,p,d)};
 let next=0;
 for(let i=0;i<31000&&!m.finished;i++){
  const p=m.user,q=m.enemy(p),o=m.owner,drive=p===o;
  let a=m.loose?m.ball:drive?{x:0,z:0}:o||m.ball;
  if(style==='loot'&&!m.loose&&!m.fly&&!m.action&&m.clock>4){
   let cost=Infinity;
   for(let d of m.drops)if(d.fall<.5&&!(p.team===d.lock&&d.delay>0)&&dist(p,d)<cost&&dist(p,d)<5.25){a=d;cost=dist(p,d)}
  }
  let dx=a.x-p.x,dz=a.z-p.z,n=Math.max(.32,Math.hypot(dx,dz));dx/=n;dz/=n;
  if(i%12===0&&!m.action&&!m.dead&&!m.fly&&!p.stun&&!p.shoot&&m.age>next){
   let key;
   if(style==='fight'&&dist(p,q)<1.62&&!q.down&&!q.stun&&!q.inv&&!p.punch&&p.stamina>14)key='fight';
   else if(drive&&(dist(p)<1.77||m.clock<4))key='shot';
   else if(!drive&&o?.team&&dist(p,o)<1.25&&!p.cd)key='move';
   else if(drive&&style!=='loot'&&dist(p)>4&&!p.cd)key='move';
   if(key){m.input(key,true,dx,dz);m.input(key,false);next=m.age+(key==='fight'?.18:.27)}
  }
  m.tick(1/120,dx,dz);
  if(!m.dead){
   let count=m.drops.length;
   S++;crowd+=count>1;full+=count===3;
   if(!count){quiet+=1/120;quietmax=Math.max(quietmax,quiet)}else quiet=0
  }
 }
 const ch=d=>['chest','gold','gear'].includes(d.k);
 let own=taken.filter(d=>!d.team&&ch(d)),first=own[0]?.t??m.age,stacks=0;
 for(let j=1;j<born.length;j++)if(born[j].t>0&&born[j].t-born[j-1].t<1.5)stacks++;
 let rate=60/m.age;
 const late=born.filter(d=>d.t>=m.age-25);
 return {age:m.age,first,no:!own.length,at10:first<=10,teamEquip:own.length,personal:own.filter(d=>d.u).length,spm:born.length*rate,loot:born.length,late:late.length,boxes:born.filter(ch).length,items:born.filter(d=>d.k==='item').length,scrolls:born.filter(d=>d.k==='scroll').length,taken:taken.length,stacks,crowd:crowd/S,full:full/S,overflow,earlyErase,quietmax,dunks:m.stats.dunks,combos:m.stats.combos,finished:+!!m.finished}
}
for(let size of [1,2])for(let style of ['drive','loot','fight']){
 const rows=Array.from({length:+process.argv[3]||12},(_,i)=>trial(size,style,i));
 const avg=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,+((rows.reduce((a,r)=>a+Number(r[k]),0))/rows.length).toFixed(2)]));
 const times=rows.map(r=>r.first).sort((a,b)=>a-b);avg.median=times[Math.floor(times.length/2)].toFixed(2);
 console.log(size,style,JSON.stringify(avg));
}
