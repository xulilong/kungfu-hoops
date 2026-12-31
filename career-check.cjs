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
const c=Road.make('<阿远>',17),store=new Map(),local={getItem:key=>store.get(key),setItem:(k,v)=>store.set(k,v)};
assert.equal(c.name,'阿远');assert(!Road.recruit(c,0));assert(!Road.learn(c,1));assert(!Road.train(c,0));assert(!Road.next(c));
assert(Road.save(c,local));const old=Road.load(local);c.rank=3;assert(Road.train({...c,stats:c.stats.slice(),xp:150},0));assert(Road.save(c,local));assert.deepEqual(Road.load(local),c);
store.set('kungfu.changle.career.3','{');assert.deepEqual(Road.load(local),old);
assert(!Road.save(c,{setItem(){throw Error('quota')}}));
assert(Road.learn(c,2));assert(!Road.learn(c,1));assert(Road.learn(c,2));
const screen={clientWidth:844,clientHeight:390},m=new Yard(c),view=createView(screen);
function validate(){
 scene.traverseVisible(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite));
  if(o.isSkinnedMesh){o.skeleton.update();assert(o.skeleton.boneMatrices.every(Number.isFinite))}
 });
}
function run(m,n){for(let j=0;j<n;j++){m.tick(1/120,0,0);if(j%6===0){view.render(m,1/20);validate()}}}
for(const [width,height] of [[844,390],[667,375],[768,576],[920,360]]){
 screen.clientWidth=width;screen.clientHeight=height;view.resize();
 for(const page of ['creation','master','brief']){
  const rehearsal=page==='brief'?new Faceoff(c,2):new Warmup(c,page,page==='creation'?7:1,0);
  for(let t=0;t<4;t++){
   rehearsal.warm(.04);view.render(rehearsal,.04);validate();
   for(const p of rehearsal.players){
    if(p!==rehearsal.owner&&!rehearsal.duel)continue;
    const head=new THREE.Vector3(p.x,1.73,p.z).project(camera);
    assert(Math.abs(head.y)<1);
    assert(rehearsal.duel?Math.abs(head.x)<.88:head.x<-.36);
   }
  }
 }
}
console.log('Skinned pregame actors and player registration framed at four aspect ratios');
screen.clientWidth=844;screen.clientHeight=390;view.resize();
run(m,48);console.log('Yard loaded');
for(let i of [3,0,2,4,1]){
 m.path=i;m.arrival=null;run(m,410);assert.equal(m.arrival,i);
 m.input('shot',true);run(m,70);m.input('shot',false);run(m,240);
 assert.equal(m.owner,m.user)
}
for(const s of Road.stages){
 const entry=new Faceoff(c,s.index);
 entry.warm(.04);view.render(entry,.04);validate();
 const g=new SeasonGame(c,s.index);
 assert.equal(entry.uniform[1].model,g.uniform[1].model);
 run(g,48);view.portrait(g);validate();
 g.score=[g.goal,0];g.dead=.03;run(g,10);assert(g.finished)
}
function onCourt(m){
 view.render(m,0);validate();
 let meshes=0;scene.traverseVisible(o=>{if(o.isSkinnedMesh)meshes++});
 return meshes
}
const q=new Arena(2,0,true);
const count=onCourt(q);
for(const stage of Road.stages.filter(s=>s.size===2)){
 for(const buddy of [0,3,4]){
  const g=new SeasonGame({...c,buddy},stage.index);
  assert.equal(onCourt(g),count,'teams should have 4 bodies even if a model is shared');
  view.portrait(g);validate()
 }
}
assert.equal(onCourt(q),count);
run(q,36);assert.equal(q.clock>12,true);
console.log('All stops, shot returns, 26 match scenes, skeletons, points and save recovery passed')

const legacy={...Road.make('铁脚',19,1),xp:470,rank:9,crew:[2],buddy:2,school:1,learned:[1,2]};
delete legacy.look;
const restored=Road.load({getItem:()=>JSON.stringify(legacy)});
assert.deepEqual(restored,{...legacy,look:Looks.preset()});
assert.equal(Road.cast[1].name,'张掌柜');
assert.deepEqual(Road.cast.filter(o=>o.model>=8).map(o=>o.name),['白芷','燕十三','沈岚']);
assert.equal(new Set(Road.cast.slice(0,7).map(o=>o.model)).size,7);
for(let id=0;id<12;id++){
 const cc=Road.make('球员',3,2,Looks.preset(id,id%8,id%2?165:210,id%4));
 const a=new Warmup(cc,'fitting',7,0);
 for(const zoom of [true,false]){a.zoom=zoom;a.warm(.04);view.render(a,.04);validate()}
 // In bind space the cornea must meet both eyelids instead of exposing the
 // cavity behind them. Check from the front and from an oblique view.
 let tested=0;
 scene.traverseVisible(o=>{
  if(!o.isSkinnedMesh||!o.geometry.attributes.facePoint)return;
  const face=new THREE.Mesh(o.geometry,o.material);
  for(const side of [-1,1])for(const yaw of [-.48,0,.48]){
   const dir=new THREE.Vector3(Math.sin(yaw),0,-Math.cos(yaw));
   const origin=new THREE.Vector3(side*.0336,.7016,.128).addScaledVector(dir,-.3);
   const hit=new THREE.Raycaster(origin,dir).intersectObject(face,false)[0];
   assert(hit&&hit.point.z>.123&&hit.point.z<.134,'cornea depth for model '+id);
   tested++
  }
 });
 assert.equal(tested,6)
}
console.log('Both eyes on all 12 detailed heads passed frontal and oblique ray tests');
for(const height of [165,210]){
 const user=Road.make('测试',23,0,Looks.preset(8,6,height,2)),a=new SeasonGame(user,0),p=a.user;
 Object.assign(p,{x:0,z:5.5,angle:0});
 let crosses=0,low=Infinity,hang=0;
 for(let i=0;i<480;i++){
  const before=p.beat,side=p.side;
  a.dribble(p,1/120);a.hand();
  if(before<.5&&p.beat>=.5){
   assert.equal(p.side,-side);
   assert(a.ball.x*side>.39*height/186);
   crosses++
  }
  low=Math.min(low,a.ball.y);hang=Math.max(hang,p.hesitate)
 }
 assert(crosses>=6&&low>=.146&&low<.18&&hang>.95);
 const d=new SeasonGame(user,0);d.ai=()=>[0,0];
 Object.assign(d.user,{x:.42,z:1.23,angle:Math.PI});d.players[1].stun=4;
 d.hand();d.shoot(d.user,false,.7);assert(d.action.dunk);
 for(let i=0;i<100&&!d.fly;i++)d.tick(1/120,0,0);
 assert(d.fly?.dunk);
 const r=d.fly.start;
 assert(Math.abs(r.y-3.33)<.01&&Math.hypot(r.x,r.z)<.02,JSON.stringify(r));
}
console.log('Legacy roster, 12 face presets, 165/210 cm crossovers and rim alignment passed');
// The pregame and championship photographs retain every real starter, while gameplay
// reuses the same ten models and releases the extra six when returning to the yard.
const starter={...restored,rank:19,crew:[0,2,3,4,5],starters:[5,0,2,4],num:9};
const full=new SeasonGame(starter,Road.stages.length-1);
assert.equal(onCourt(full),count*2.5);
const shirts=full.uniform.filter((_,i)=>i%2===0);
for(const page of ['squad','champion']){
 const group=new TeamPhoto(starter,page,3);group.warm(.04);
 assert.deepEqual(group.uniform,shirts);
 for(const [w,h] of [[844,390],[667,375],[768,576],[920,360]]){
  screen.clientWidth=w;screen.clientHeight=h;view.resize();
  assert.equal(onCourt(group),count*5/4);
  for(const p of group.players){
   const head=new THREE.Vector3(p.x,1.82*group.scale(p),p.z).project(camera);
   assert(head.x>-.99&&head.x<-.09&&Math.abs(head.y)<1,JSON.stringify(head));
   for(const side of [-1,1]){
    const edge=new THREE.Vector3(p.x+side*.46*group.scale(p),1.14,p.z+.12).project(camera);
    assert(edge.x>-.995&&edge.x<-.09,JSON.stringify({w,h,edge}))
   }
  }
 }
}
run(full,70);view.portrait(full);validate();run(m,10);assert.equal(onCourt(q),count);
console.log('Five-player lineup, championship photo, trophy and ten-player court lifecycle passed');
// Observe the woven jersey materials on the actual scene graph, not just the save.
function threads(){
 const tops=[];
 scene.traverseVisible(o=>{
  if(o.material?.isMeshStandardMaterial&&(o.material.map?.image?.width===1024&&o.material.map.image.height===512||o.material.map?.image?.width===512&&o.material.map.image.height===256&&o.material.onBeforeCompile.toString().includes('textile')))
   tops.push([o.uuid,o.material.map.uuid,o.material.color.getHex(),o.material.map.image.width])
 });
 return tops
}
for(const g of [new Arena(2,0,false),new SeasonGame(starter,3),new SeasonGame(starter,Road.stages.length-1)]){
 view.render(g,0);
 const before=threads();
 assert.equal(before.length,g.size*2);
 assert.equal(before.filter(x=>x[3]===1024).length,1);
 assert.equal(before.filter(x=>x[3]===512).length,g.size*2-1);
 for(let k=0;k<2;k++){
  g.throwTo(g.user);const q=g.fly.target;g.flight(1);g.elapsed+=1;view.render(g,.016);
  assert.equal(g.user,q);assert.deepEqual(threads(),before)
 }
}
const centreTest=new SeasonGame(Road.make(),Road.stages.length-1);
const sample=(x,y,z)=>new THREE.Vector3(x,y,z).project(camera);
for(const [w,h] of [[844,390],[667,375],[768,576],[920,360]]){
 screen.clientWidth=w;screen.clientHeight=h;view.resize();
 const g=centreTest,p=g.user;
 for(const [x,z] of [[0,12.5],[0,2],[-5,2],[5,3],[6.5,6],[-6.5,12.5],[6.5,18]]){
  Object.assign(p,{x,z});g.hand();
  for(let j=0;j<25;j++)view.render(g,.04);
  const feet=sample(x,0,z),head=sample(x,1.86,z);
  assert(Math.abs(feet.x)<.79&&Math.abs(feet.y)<.82&&Math.abs(head.y)<.8);
  if(x===0&&z===12.5){
   assert((head.y-feet.y)*.5>.218);
   view.toggle();view.render(g,0);
   assert(sample(x,1.86,z).y-sample(x,0,z).y<(head.y-feet.y)*.66);
   view.toggle();view.render(g,0)
  }
 }
}
console.log('Fixed jersey maps, colours and numbers. Near and wide framing passed at four aspect ratios.');

// The home player shares the dribble and character rig but never the career clock.
for(const [width,height] of [[844,390],[667,375],[768,576],[920,360]]){
 screen.clientWidth=width;screen.clientHeight=height;view.resize();
 for(const model of [0,8]){
  const actor=Road.make('球员',19,1,Looks.preset(model,model?6:0,model?165:210,1));
  const saved=JSON.stringify(actor),lobby=new Warmup(actor,'lobby',7,0);
  for(const yaw of [.19,1.56,3.14,4.69]){
   lobby.yaw=yaw;lobby.warm(.14);view.render(lobby,.14);validate();
   const {x,z}=lobby.user;
   for(const y of [0,1.94*lobby.scale(lobby.user)]){
    const pt=new THREE.Vector3(x,y,z).project(camera);
    assert(Math.abs(pt.y)<.94&&pt.x>-.22&&pt.x<-.08,'lobby player cropped');
   }
   assert.equal(lobby.time,180);assert.equal(JSON.stringify(actor),saved);
  }
 }
}
console.log('Live lobby: player above the floor, full body in frame at four sizes, both height limits, four rotations, unchanged career.');

// The chin follows the head while the collar stays on the torso.
// Keep the projection inside the portrait and off the ears and neck.
{
 const groom=new Warmup(Road.make(),'fitting',7,0);
 assert.equal(groom.uniform[0].cut,5);
 view.render(groom,0);validate();
 let tested=0;
 scene.traverseVisible(o=>{
  if(!o.isSkinnedMesh||!o.geometry.attributes.facePoint)return;
  const {position:p,skinIndex:b,skinWeight:w,facePoint:face}=o.geometry.attributes;
  let chin=0,neck=0,reach=0,throat=0,halfWidth=0;
  for(let j=0;j<p.count;j++){
   const x=Math.abs(p.getX(j)),y=p.getY(j),z=p.getZ(j);
   if(face.getZ(j)>.001){
    assert(Math.abs(face.getX(j))<=.3371,'sampled ear from the portrait');
    assert(x<.071&&z>.08,'portrait extends into side of head');
   }
   if(y>.58&&y<.603&&z>.118&&x<.021){
    chin++;reach=Math.max(z,reach);
    const influence=b.getX(j)===1?w.getX(j):b.getY(j)===1?w.getY(j):0;
    assert(influence>.96,'jaw attached to torso during head turn');
   }
   if(y>.552&&y<.565&&x<.09&&z<.076){
    neck++;halfWidth=Math.max(halfWidth,x);throat=Math.max(throat,z)
   }
  }
  assert(chin>0&&neck>0&&halfWidth<.061&&reach-throat>.046,'under-chin clearance');
  tested++
 });
 assert.equal(tested,1);
 console.log('Default short hair, mandibular weights, neck width and chin clearance passed');
}
// New cuts must not collide with the next face in the actor cache.
for(const [model,cut] of [[0,8],[1,0],[0,9],[1,1],[0,5]]){
 const player=Road.make('阿龙',1,0,Looks.preset(model,cut)),modelSave=new Map();
 const storage={getItem:k=>modelSave.get(k),setItem:(k,v)=>modelSave.set(k,v)};
 assert(Road.save(player,storage));assert.equal(Road.load(storage).look.cut,cut);
 const g=new Warmup(player,'fitting',7,0);
 view.render(g,.05);validate();
 let fibres=0;scene.traverseVisible(o=>{
  if(o.isMesh&&o.material.alphaTest===.38&&o.material.map){
   fibres++;
   const a=o.geometry.attributes;
   assert.equal(a.uv.count,a.position.count);
   assert.equal(a.uv.getY(0),0);assert.equal(a.uv.getY(16*7),1);
   const shader={fragmentShader:'#include <normal_fragment_begin>'};
   o.material.onBeforeCompile(shader);assert(shader.fragmentShader.includes('normal=normalize(vNormal)'));
   if(cut===8){
    // All 25 primary front locks start at the hairline and end above it.
    let first=0;
    for(let j=-12;j<=12;j++){
     for(let row=0;row<16;row++){
      const centre=first+row*7+3;
      assert(a.position.getY(centre+7)>a.position.getY(centre))
     }
     first+=17*7+(Math.abs(j/12)<.91&&j%3!==0?10*5:0)
    }
   }
   assert(a.position.array.every(Number.isFinite));
   assert(a.uv.array.every(n=>n>=0&&n<=1))
  }
 });
 assert.equal(fibres,cut===1?0:1)
}
console.log('Short hair, textured waves, spikes, slot reuse and restored cuts passed');
