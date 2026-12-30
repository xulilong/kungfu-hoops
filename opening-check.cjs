const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict');
global.window={};require('./dist/three.js');global.THREE=window.THREE;
let camera,scene;
THREE.WebGLRenderer=class {shadowMap={};capabilities={getMaxAnisotropy:()=>4};setPixelRatio(){}setSize(){}render(s,c){camera=c;scene=s;c.updateMatrixWorld();s.updateMatrixWorld()}};
THREE.TextureLoader=class {load(){return new THREE.Texture()}};
const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
const elements={};
global.document={createElement:()=>({getContext:()=>ctx}),getElementById:id=>elements[id]??={style:{}}};
global.devicePixelRatio=3;global.matchMedia=()=>({matches:true});
for(const file of ['match','arena','career','openings','player','view'])vm.runInThisContext(fs.readFileSync('dist/'+file+'.js','utf8'));
const canvas={clientWidth:844,clientHeight:390},view=createView(canvas),V=THREE.Vector3;
const captain=Object.assign(Road.make('云',7,1,Looks.preset(9,6,210,1)),{rank:19,crew:[0,2,3,4,5],buddy:0});
// Cover the roster (including the two prologue opponents) at the portrait LOD.
for(let i=0;i<12;i++){
 const c=Road.make(null,1,0,Looks.preset(i,i>=8?6:5,186,1)),photo=new Warmup(c,'fitting',7,0);
 photo.zoom=true;photo.warm(.03);view.render(photo,.03);
 let front=0;
 scene.traverse(mesh=>{
  const attrs=mesh.geometry?.attributes,fp=attrs?.facePoint;if(!fp||!mesh.visible)return;
  for(let j=0;j<fp.count;j++){
   const weight=fp.getZ(j);
   assert(weight>=0&&weight<=1);
   if(weight>0){assert(attrs.position.getZ(j)>.0799);front++}
  }
 });
 assert(front>0,'missing face '+i)
}
console.log('12 faces: projection ends before ear and jaw, front retained');
const before=JSON.stringify(captain),performances=new Set();
assert.equal(Road.objectives.length,Road.chapters.length);
assert.equal(new Set([0,1,2].map(id=>Road.prologue(Road.make('新秀',1,id))[1][1])).size,3);
for(const [w,h] of [[844,390],[667,375],[768,576]]){
 canvas.clientWidth=w;canvas.clientHeight=h;view.resize();
 for(const [model,height] of [[0,165],[8,210]])for(let i=0;i<3;i++){
  const c=Road.make(null,1,i,Looks.preset(model,model?6:5,height));
  const state=JSON.stringify(c),scene=new OriginScene(c,i);
  const lines=Road.prologue(c)[i][1].split('\n');
  assert.equal(lines.length,2);assert(lines.every(s=>s.length<=22));
  assert(Road.prologue(c)[0][0].includes(model?'阿琳':'阿龙'));
  assert.equal(scene.players.filter(p=>!p.out).length,i===2?1:2);
  for(let j=0;j<6;j++){
   scene.warm(.06);view.render(scene,.06);
   for(let p of scene.players.filter(p=>!p.out)){
    const pt=new V(p.x,1.7*scene.scale(p),p.z).project(camera);
    assert(Math.abs(pt.x)<1&&Math.abs(pt.y)<1,JSON.stringify({w,h,i,height,pt}))
   }
  }
  assert.equal(JSON.stringify(c),state)
 }
}
canvas.clientWidth=844;canvas.clientHeight=390;view.resize();
// The pass must travel once from the neighbour to the player. Sample the exact
// bounce and the final settled pose as well as the moving camera.
for(const height of [165,180,210])for(const model of [0,8]){
 const c=Road.make(null,1,0,Looks.preset(model,model?6:5,height,model?0:3));
 for(const page of [0,1,2]){
  const intro=new OriginScene(c,page);
  let lastX=Infinity;
  const bounce=.92+.87*.484;
  for(const t of page===0?[0,.92,1.14,bounce,1.56,1.79,2.3,3.1,7]:[0,.35,2.3,7]){
   intro.warm(t-intro.elapsed);view.render(intro,0);
   const ball=new V().copy(intro.ball),pt=ball.clone().project(camera);
   assert(Math.abs(pt.x)<.84&&Math.abs(pt.y)<.85,JSON.stringify({height,t,page,pt}));
   if(page===0){
    if(t===bounce)assert(Math.abs(ball.y-.146)<1e-6);
    else assert(ball.y>.146);
    if(t>=.92&&t<=1.79){assert(lastX>ball.x);lastX=ball.x}
   }
   let faces=0;
   scene.traverseVisible(o=>{
    if(!o.geometry?.attributes.facePoint)return;
    const head=o.skeleton.bones[1],eye=head.getWorldPosition(new V());
    const angle=new V(0,0,1).transformDirection(head.matrixWorld).dot(camera.position.clone().sub(eye).normalize());
    const top=head.localToWorld(new V(0,.166,0)).project(camera);
    assert(angle>.5&&top.y<.96,JSON.stringify({angle,height,page,top,t}));
    const contact=o.material.userData.leather;
    if(contact.w>0){
     const centre=new V(contact.x,contact.y,contact.z).applyMatrix4(o.matrixWorld);
     assert(centre.distanceTo(ball)<.0001,'palm constraint must follow ball in world space')
    }
    faces++
   });
   assert.equal(faces,page===2?1:2)
  }
 }
}
console.log('Camera framing, face angle, bounce, grip and ball positions passed for both leads at three heights');
console.log('Opening: names, three roots, framing and save isolation passed');
for(const stage of Road.stages){
 const m=new Faceoff(captain,stage.index);
 const poses=new Set(),signature=[],count=[23,26].includes(m.intro)?5:[4,20,22,24].includes(m.intro)?3:[5,10,11,13].includes(m.intro)?1:2;
 const stats=JSON.stringify(m.stats);let peak=0,through=false,handCount=0;
 const expected=({5:'jump',10:'dunk',11:'layup',17:'jump',19:'jump',25:'jump'})[m.intro];
 if(expected)assert.equal(m.action.p.finish.type,expected);
 if([23,26].includes(m.intro))assert.deepEqual(m.uniform.slice(2).map(p=>p.name),Cup.lineup(captain).map(i=>Cup.member(i).name));
 for(let j=0;j<266;j++){
  if(j)m.warm(.04);
  view.render(m,.04);
  const wrist=[];
  scene.traverseVisible(o=>{
   if(!o.geometry?.attributes.knuckles)return;
   const bones=o.skeleton.bones;
   const head=new V(0,.13,0).applyMatrix4(bones[1].matrixWorld).project(camera);
   assert(head.y<.975,'lost head on '+m.intro);
   for(const i of [4,10])wrist.push(...new V().setFromMatrixPosition(bones[i].matrixWorld).toArray());
  });
  assert.equal(wrist.length,count*6);
  assert(wrist.every(Number.isFinite));
  const key=wrist.map(n=>Math.round(n*100)).join(',');
  poses.add(key);if(j%20===0)signature.push(key);
  if(!m.hideBall){
   const ball=new V(m.ball.x,m.ball.y,m.ball.z).project(camera);
   assert(Number.isFinite(ball.y)&&Math.abs(ball.x)<.99&&ball.y<.98,'lost ball on '+m.intro);
   peak=Math.max(peak,m.ball.y);
   if(m.net&&Math.hypot(m.ball.x,m.ball.z)<.15)through=true;
   if(m.action)handCount++
  }
 }
 assert(poses.size>14,'motion '+m.intro);
 if(expected){assert(peak>2.4&&handCount>5);if(m.intro!==19)assert(through)}
 assert.deepEqual(m.score,[0,0]);assert.equal(m.clock,14);assert.equal(m.time,180);assert.equal(JSON.stringify(m.stats),stats);
 performances.add(signature.join('/'))
}
assert.equal(performances.size,Road.stages.length);
assert.equal(JSON.stringify(captain),before);
console.log('26 distinct animated openings, live lineup, launches, hoop contact, camera and save isolation passed');
for(const height of [165,186,210]){
 const m=new SeasonGame(Road.make('云',7,0,Looks.preset(8,6,height,0)),0),p=m.user;
 m.ai=()=>[0,0];m.drops=[];m.players[1].x=5;
 let bones,min=Infinity,changes=new Set(),strides=new Set();
 for(let j=0;j<730;j++){
  m.tick(1/120,0,0);if(j%2)continue;view.render(m,1/60);
  if(!bones)scene.traverseVisible(o=>{if(o.geometry?.attributes.knuckles&&o.parent.position.x===p.x)bones=o.skeleton.bones});
  const ball=new V(m.ball.x,m.ball.y,m.ball.z);
  const joint=i=>new V().setFromMatrixPosition(bones[i].matrixWorld);
  for(const i of [6,12]){
   const foot=new V(...athleteData.b[i+1]).sub(new V(...athleteData.b[i])).applyMatrix4(bones[i].matrixWorld);
   const knee=joint(i),hip=joint(i-1);
   if(p.handle==='split'){
    for(const end of [foot,hip])min=Math.min(min,ball.distanceTo(new THREE.Line3(knee,end).closestPointToPoint(ball,true,new V())));
    const q=m.localBall(p);
    if(Math.abs(q.x)<.065&&Math.abs(q.z)<.09&&q.y<.24)changes.add(p.side)
   }
   if(p.stepTime>0&&(i===6?1:-1)===p.stepDir){
    const x=foot.sub(new V(p.x,0,p.z)).applyAxisAngle(new V(0,1,0),-p.angle).x;
    if(x*p.stepDir>.02)strides.add(p.stepDir)
   }
  }
 }
 assert.equal(changes.size,2);assert.equal(strides.size,2);assert(min>.225);
 console.log(height+' cm: both scissor bounces and both crossover steps, closest distance to leg axis '+min.toFixed(3)+' m')
}

for(const id of Arts.ids){
 const m=new Sparring(captain,id);
 for(let frame=0;frame<186;frame++){
  m.warm(.04);view.render(m,.04);
  let actors=0;
  scene.traverseVisible(o=>{
   if(!o.geometry?.attributes.knuckles)return;
   actors++;
   for(const bone of o.skeleton.bones)assert(bone.matrixWorld.elements.every(Number.isFinite),'non-finite rig '+id);
   const head=new V(0,.13,0).applyMatrix4(o.skeleton.bones[1].matrixWorld).project(camera);
   assert(Math.abs(head.x)<.995&&head.y<.995,'dojo framing '+id+' frame '+frame+' '+head.toArray())
  });
  assert.equal(actors,id===6&&m.special?3:2)
 }
}
assert.equal(JSON.stringify(captain),before);
console.log('14 live sparring scenes: camera, bones, pass recipient, save isolation passed');
