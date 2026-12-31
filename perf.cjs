const fs=require('fs'),vm=require('vm');
global.window={};require('./dist/three.js');global.THREE=window.THREE;
let scene,cam,renderer;
THREE.WebGLRenderer=class {shadowMap={};capabilities={getMaxAnisotropy:()=>4};setPixelRatio(q){this.ratio=q}setSize(){}render(s,c){renderer=this;scene=s;cam=c;c.updateMatrixWorld();s.updateMatrixWorld()}};
THREE.TextureLoader=class {load(){return new THREE.Texture()}};
const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
global.document={createElement:()=>({getContext:()=>ctx})};global.devicePixelRatio=3;global.matchMedia=()=>({matches:true});
for(let file of ['match','arena','player','view'])vm.runInThisContext(fs.readFileSync((process.argv[2]==='old'?'../kungfu-hoops-2/':'')+'dist/'+file+'.js','utf8'));
let canvas={clientWidth:824,clientHeight:384},view=createView(canvas);
for(let size of [1,2]){
 const m=new Arena(size,0,false);m.drops.length=0;m.spawn(2.54,5.04,'chest',2).fall=0;
 for(let i=0;i<80;i++)view.render(m,.016);
 let visible=0,shadow=0,tris=0;
 let fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 scene.traverseVisible(o=>{
  if(!o.geometry||!o.layers.test(cam.layers))return;
  if(o.castShadow&&renderer.shadowMap.enabled)shadow++;
  if(!o.frustumCulled||fr.intersectsObject(o)){visible++;if(o.isMesh)tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}
  if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox();const box=o.boundingBox.clone().applyMatrix4(o.matrixWorld),c=box.getCenter(new THREE.Vector3());if(!m.players.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<.42))throw Error("offset");if(!Number.isFinite(o.boundingBox.min.x)||o.boundingBox.max.y<1.4||o.boundingBox.max.y>2.2)throw Error('skin')}
 });
 console.log({size,visible,shadow,tris,ratio:renderer.ratio})
}
{
 const assert=require('node:assert/strict');
 const m=new Arena(2,0,false);m.take(m.user,'fist');m.take(m.user,'fire');m.take(m.user,'blink');
 view.render(m,.016);
 const before=JSON.stringify(m);
 view.portrait(m);
 assert.equal(JSON.stringify(m),before);
 let skinCount=0;
 scene.traverseVisible(o=>{if(o.isSkinnedMesh){skinCount++;o.skeleton.update();o.computeBoundingBox();let bounds=o.boundingBox.clone().applyMatrix4(o.matrixWorld);let center=bounds.getCenter(new THREE.Vector3()).project(cam);assert(center.x>.30&&center.x<.62)}});
 assert.equal(skinCount,2);view.render(m,0);
 assert(!cam.view.enabled);assert.equal(JSON.stringify(m),before);console.log('Portrait and resume keep game state intact')
}
{
 const assert=require('node:assert/strict');
 const m=new Arena(2,0,false);
 m.demo=6;m.portrait=true;m.owner=null;m.drops=[];
 for(const [i,p] of m.players.entries()){
  m.user=p;
  Object.assign(p,{x:0,z:4.2});
  for(const angle of [-1.16,-.26,1.21,3.13]){
   p.angle=angle;m.elapsed+=.03;
   const old=JSON.stringify(m);view.render(m,.03);assert.equal(JSON.stringify(m),old);
   let count=0;
   scene.traverseVisible(o=>{
    if(!o.isSkinnedMesh||!o.geometry.attributes.facePoint)return;
    count++;o.skeleton.update();o.computeBoundingBox();
    assert.equal(o.geometry.attributes.facePoint.count,o.geometry.attributes.position.count);
    assert(o.geometry.attributes.knuckles.array.every(Number.isFinite));
    const {position,color}=o.geometry.attributes;
    for(let k=0;k<position.count;k++){
     if(position.getY(k)>.02&&Math.abs(position.getX(k))>.165)
      assert(Math.min(color.getX(k),color.getY(k),color.getZ(k))>.4,'arm tint overflow');
    }
    assert.equal(scene.fog.density,.115);
    const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};
    o.material.onBeforeCompile(shader);assert(shader.fragmentShader.includes('texture2D(faces'));assert(shader.vertexShader.includes('knuckles.xyz'));
    const head=new THREE.Vector3().setFromMatrixPosition(o.skeleton.bones[1].matrixWorld).project(cam);
    assert(Math.abs(head.x)<.4&&head.y<.75&&head.y>0);
    assert(o.boundingBox.max.y<2&&o.boundingBox.max.y>1.72)
   });assert.equal(count,1)
  }
 }
 const game=new Arena(2,0,false);
 view.render(game,.016);
 let bodies=0;
 scene.traverseVisible(o=>{if(o.geometry?.attributes.facePoint)bodies++});
 assert.equal(scene.fog.density,.019);assert.equal(renderer.ratio,1.35);
 view.reduce();view.reduce();view.render(game,0);assert.equal(renderer.ratio,1.35*.66);
 assert(!renderer.shadowMap.enabled);view.recover();view.render(game,0);
 assert.equal(renderer.ratio,1.35*.82);assert(renderer.shadowMap.enabled);
 view.recover();view.recover();view.render(game,0);assert.equal(renderer.ratio,1.35);
 assert.equal(bodies,4);console.log('Gallery skeleton, landmarks, finger attributes, 4 orientations, return to 2V2 OK')
}
{
 // Use the real player rig at the three scheduled contacts, including the
 // step into the kick. The heel of the supporting leg must not drift.
 const assert=require('node:assert/strict'),T=THREE;
 const m=new Arena(1,0,false),p=m.user,q=m.players[1];
 m.demo=2;m.ai=()=>[0,0];m.drops=[];
 Object.assign(p,{x:0,z:5.8,angle:Math.PI});Object.assign(q,{x:0,z:4.76,angle:0});m.own(q);m.hand();
 let body,heel,worst=0,hits=0;
 for(let n=0;n<150;n++){
  if([43,66,102].includes(n)){m.input('fight',true);m.input('fight',false)}
  m.tick(1/120,0,n>=94&&n<132?-.495:0);view.render(m,1/120);
  if(!body)scene.traverseVisible(o=>{if(!body&&o.geometry?.attributes.knuckles)body=o});
  const bones=body.skeleton.bones;
  const point=i=>new T.Vector3().setFromMatrixPosition(bones[i].matrixWorld);
  const ankle=i=>new T.Vector3(...athleteData.b[i+1]).sub(new T.Vector3(...athleteData.b[i])).applyMatrix4(bones[i].matrixWorld);
  if(p.punch?.chain===3&&p.punch.t>.046&&p.punch.t<.21){
   const pos=ankle(6);heel??=pos;
   worst=Math.max(worst,heel.distanceTo(pos))
  }
  if(hits!==m.stats.hitsLanded){
   hits++;
   const grip=body.material.userData.grip;
   assert(Math.min(grip.x,grip.y)>.94,'open guard on contact');
   if(hits===1)assert(point(8).distanceTo(point(10))>.56,'jab collapsed');
   if(hits===3)assert(ankle(12).y>1,'kick missed waist')
  }
 }
 assert.equal(hits,3);assert(worst<.018,'heel slide '+worst);
 console.log('Closed fists, jab extension, kick height and support-foot lock passed. Max drift (mm)',(worst*1000).toFixed(2))
}
{
 // Replay the same inputs on the 120 Hz simulation, sampling the real match
 // skeletons at three render cadences, including the off-ball receiver.
 const assert=require('node:assert/strict'),V=THREE.Vector3;
 for(const fps of [30,60,120]){
  const stride=120/fps,stats={wrist:0,ankle:0,closest:Infinity,farthest:0,held:0};
  for(const mode of ['cross','jump','layup','dunk','pass','block','poster','reverse','line','jelly','pullup','turn','stepback','split','wide']){
   const m=new Arena(2,0,false),p=m.user,q=m.players[1],r=m.mate(p);
   m.ai=()=>[0,0];m.drops=[];
   const drive={turn:[1,-1],stepback:[0,1],split:[1,1],wide:[1,0]}[mode];
   const finish=['dunk','reverse','line','poster'].includes(mode)?'dunk':mode==='jelly'?'layup':mode==='pullup'?'jump':mode;
   Object.assign(p,{x:0,z:mode==='pullup'?6.18:mode==='line'?4.48:finish==='dunk'?1.65:finish==='layup'?2.62:5,angle:Math.PI});
   q.x=-6;q.z=7;m.players[3].x=6;m.players[3].z=7;r.x=3.6;r.z=4.7;
   if(mode==='block')m.own(q);
   if(mode==='poster'){q.x=.05;q.z=.55}
   if(mode==='line')m.energy=100;
   m.hand();view.render(m,0);
   const sk=[];
   scene.traverseVisible(o=>{if(o.geometry?.attributes.knuckles)sk.push(o.skeleton.bones)});
   assert.equal(sk.length,4);
   const joints=(bones)=>[4,10].map(j=>new V().setFromMatrixPosition(bones[j].matrixWorld)).concat(
    [6,12].map(j=>new V(...athleteData.b[j+1]).sub(new V(...athleteData.b[j])).applyMatrix4(bones[j].matrixWorld)));
   let last,contacts=0,reached=0,landed=false;
   const end=mode==='cross'?430:222;
   for(let i=0;i<end;i++){
    if(i===42&&mode!=='cross'){
     const id=mode==='pass'?'pass':drive?'move':mode==='line'?'super':'shot';
     const [x,z]=drive||[mode==='reverse'||mode==='jelly'?1:0,0];
     m.input(id,true,x,z);m.input(id,false);
     if(drive)assert(p.footwork);
     if(['line','reverse','poster'].includes(mode))assert.equal(m.action.style,mode);
     if(mode==='jelly'||mode==='pullup')assert(m.action[mode])
    }
    m.tick(1/120,mode==='cross'?(i<140?.74:i<255?-.89:0):0,mode==='pullup'&&i<42?-1:0);
    if((i+1)%stride)continue;
    view.render(m,1/fps);
    if(mode==='pass'&&m.fly?.type==='pass'&&m.fly.t>m.fly.load+.08){
     let glow=0,ring=false;
     scene.traverseVisible(o=>{
      if(o.material?.color?.getHex()!==0x69ffdc)return;
      if(o.material.blending===THREE.AdditiveBlending){
       assert(o.position.x<m.ball.x&&o.position.x>=m.fly.out.x);glow++
      }else if(o.position.x===r.x&&o.position.z===r.z)ring=true
     });
     assert(glow>0&&ring,'pass should keep a short trail and the receiver ring')
    }
    const pose=joints(sk[0]),ball=new V(m.ball.x,m.ball.y,m.ball.z);
    if(mode==='pass')pose.push(...joints(sk[2]));
    for(let j=0;j<pose.length;j++){
     assert(Number.isFinite(pose[j].lengthSq()));
     if(last&&i>28){
      const key=j%4<2?'wrist':'ankle';
      stats[key]=Math.max(stats[key],pose[j].distanceTo(last[j])/stride)
     }
    }
    last=pose;
    if(m.action&&m.action.t/m.action.len>.36||mode==='cross'&&p.beat>.32&&p.beat<.68){
     const side=m.action?p.finish.hand:p.beat<.5?p.side:p.oldSide;
     const gap=pose[side>0?1:0].distanceTo(ball);
     stats.closest=Math.min(stats.closest,gap);stats.farthest=Math.max(stats.farthest,gap);
     contacts++
    }
    if(p.jump)reached=Math.max(reached,pose[0].y,pose[1].y);
    if(p.landing)landed=true
   }
   if(mode==='block'){assert(reached>2.55);assert(landed)}
   else if(mode==='pass')assert.equal(m.owner,r);
   else if(drive)assert(!p.footwork&&m.owner===p);
   else{
    if(mode!=='cross'){assert.equal(p.finish.type,finish);assert(landed)}
    assert(contacts>0);stats.held+=contacts
   }
  }
  console.log(fps+' Hz skeleton samples',stats);
  assert(stats.closest>.132&&stats.farthest<.236,'lost contact with the basketball');
  assert(stats.wrist<.15&&stats.ankle<.145,'discontinuous limb target')
 }
}

{
 const assert=require('node:assert/strict'),m=new Arena(1,0,false);
 const models=()=>{
  view.render(m,0);
  const list=[];scene.traverseVisible(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.facePoint)list.push(o)});
  assert.equal(list.length,2);
  // Replacing an actor changes scene insertion order. The controlled
  // player is the detailed mesh in this 1v1 fixture.
  return list.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count)
 };
 m.uniform=[{model:0,cut:5,no:1,name:'阿龙',color:0xffc312,body:1}];
 const initial=models()[0],geo=initial.geometry;
 for(const cut of [8,9,0,5]){
  m.uniform[0].cut=cut;const next=models()[0];
  assert.equal(next.geometry===geo,true);assert.notEqual(next.skeleton===initial.skeleton,true)
 }
 m.uniform[0].body=2;assert.notEqual(models()[0].geometry===geo,true);
 console.log('Hair changes reused bind-space geometry with a separate skeleton. Quality recovered in two steps.')
}
