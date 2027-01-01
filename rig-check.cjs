const assert=require('node:assert/strict'),fs=require('node:fs'),sample=require('./tools/sample-court.cjs');
const old=!!process.env.COURT_COMPARE;
const V=THREE.Vector3;
if(!old){
 // This release must keep the production 3.7.8 players. Review this fixture
 // explicitly if a future release deliberately changes their appearance.
 const assets={
   "player.js": "13ba16db6ef9f0fb4e6ff860d57532014c67ac6847ed4534ebefb1281b3fe134",
   "kit.webp": "e839eb4c5eca24649a23a9eab66990f1e052550472cd0d6a6d01f3073ba41266",
   "faces.webp": "b451d315996ffde800b5c5434374a2d0e240460bfc3a774d70a3cf31e8267335",
   "women.webp": "79a98aa42742f3bbb94c7d866a101c9189d4944679631bdb7b4307073cc9d52d",
   "roster.webp": "7cebaf72956f1f1b85c119f72b0103df4126a60c023b3776f054327ff2affc33",
   "captains.webp": "e29ada761c7ce17e405b07d294b4e7fe3f96f7f16e39906b3ecb3b79b9a90789"
 };
 for(const [file,sum] of Object.entries(assets)){
  assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync('dist/'+file)).digest('hex'),sum,file);
 }
 assert.deepEqual(Object.keys(courtMotion.handles).sort(),['cross','shoot','split']);
 assert.deepEqual(Object.keys(courtMotion.motion).sort(),['Brake','Breathe','Cut','Gather','Land','Run','Slide']);
 for(const rows of Object.values(courtMotion.handles))assert(rows.length>1&&rows.every(r=>r.length===15&&r.every(Number.isFinite)));
}
for(const fps of [30,60,120]){
 for(const id of [0,8]){
  const {p,m,draw,human}=sample(id),bones=human.skeleton.bones;
  assert.equal(bones.length,14);
  const dt=1/fps;
  let worst=0,count=0,prev=[],brake=0,touch=0,worstPivot=0,turns=0;
  const ankle=i=>new V(...athleteData.b[i+1]).sub(new V(...athleteData.b[i])).applyMatrix4(bones[i].matrixWorld);
  function step(n){
   draw(dt);
   for(const [side,i] of [[-1,6],[1,12]]){
    const a=ankle(i),phase=(p.phase/(2*Math.PI)+(side<0?.5:0))%1;
    assert(a.toArray().every(Number.isFinite)&&a.y>.084,'bad ankle');
    if(prev[i]){
     const gap=Math.hypot(a.x-prev[i].x,a.z-prev[i].z);
     if(n<1.5&&phase<.29&&prev[i].phase<phase&&prev[i].phase<.29&&prev[i].y<.13&&a.y<.13){
      worst=Math.max(worst,gap);count++
     }
     if(n>1.5+dt&&n<1.7&&prev[i].y<.105&&a.y<.105){brake=Math.max(brake,gap);touch++}
     if(n>2+dt&&n<2.4){worstPivot=Math.max(worstPivot,gap);turns++}
    }
    prev[i]=Object.assign(a,{phase})
   }
  }
  for(let j=0;j<fps*2.4;j++){
   const n=j*dt;
   p.vz=n<1.5?4:0;
   p.z+=p.vz*dt;
   if(p.vz)p.phase+=dt*(6.6+1.24*p.vz);
   if(n>=2)p.angle+=.45*dt;
   step(n)
  }
  console.log(id?'Lin':'Long',fps,'Hz, max planted motion per frame (mm)',...[worst,brake,worstPivot].map(x=>(1000*x).toFixed(2)),count,touch,turns);
  if(!old){
   assert(count>=fps*.23&&touch>0&&turns>0);
   assert(worst<.001,'stride slide');assert(brake<.012,'brake slide');assert(worstPivot<.001,'pivot slide');
   // A cut/teleport cannot leave a shoe anchored at the previous location.
   m.cut++;p.z=2;draw(dt);
   for(const i of [6,12])assert(Math.abs(ankle(i).z-2)<.44)
  }
 }
}
// Rehearse fixed-speed lateral motion, recovery after a landing, and one
// planted crossover. Sample the bone endpoint, not a UI marker or a target.
for(const fps of [30,60,120])for(const id of [0,8]){
 const stats=[];
 for(const kind of ['slide','landing','cross']){
  const {p,m,human,draw}=sample(id),dt=1/fps;
  if(kind==='slide')m.team=1;
  const prev={};let max=0,frames=0;
  for(let k=0;k<fps*(kind==='slide'?1.4:.21);k++){
   const t=k*dt;
   if(kind==='slide'){
    p.vx=3.5;p.x+=p.vx*dt;p.phase+=dt*(6.6+1.24*p.vx)
   }else if(kind==='landing')p.landing=Math.max(0,.215-t);
   else p.footwork={kind:'cross',u:Math.min(1,t/.38),side:1};
   draw(dt);
   for(const i of [6,12]){
    const a=new V(...athleteData.b[i+1]).sub(new V(...athleteData.b[i])).applyMatrix4(human.skeleton.bones[i].matrixWorld);
    assert(a.toArray().every(Number.isFinite)&&a.y>.084);
    const phase=(p.phase/(2*Math.PI)+(i===6?.5:0))%1;
    const held=kind==='slide'?phase<.22:kind==='landing'?t<.192:i===6&&t>=.04&&t<=.145;
    if(held&&prev[i]?.held){
     max=Math.max(max,Math.hypot(a.x-prev[i].x,a.z-prev[i].z));frames++
    }
    prev[i]=Object.assign(a,{held})
   }
  }
  assert(frames>0);if(!old)assert(max<.001,kind+' slide at '+fps+' Hz');
  stats.push(kind+' '+(1000*max).toFixed(2)+' mm ('+frames+')')
 }
 console.log(id?'Lin':'Long',fps,'Hz',stats.join(', '))
}
