// Reproduce both directions of the finger-roll demo, including the frame
// where the wrist used to face into the forearm and the elbow entered the chest.
const assert=require('node:assert/strict'),sample=require('./tools/sample-court.cjs');
const vector=(...xyz)=>new THREE.Vector3(...xyz);
let total=0,clearance=Infinity,guideAngle=0;
for(const id of [0,8])for(const dir of [-1,1])for(const fps of [30,60,120]){
 const {p,m,draw,human}=sample(id);
 m.demo=4;m.clip='jelly';m.ai=()=>[0,0];m.own(p);
 p.x=dir*.43;p.z=4.04;p.angle=Math.atan2(-p.x,-p.z);
 m.players[1].x=-6.4;m.players[1].z=0;m.hand();
 const bones=human.skeleton.bones,pos=j=>bones[j].getWorldPosition(vector());
 let prev,checked=0;
 for(let k=0;k<180;k++){
  if(k===40)m.input('shot',true,-dir,0);
  m.tick(1/120,0,k<40?-.82:0);
  if((k+1)%(120/fps))continue;
  // draw advances the clock for tests with no simulation; here tick did it.
  m.elapsed-=1/fps;draw(1/fps);
  if(!p.finish?.jelly)continue;
  assert.equal(p.finish.hand,-dir);
  const torso=bones[0].matrixWorld.clone().invert(),u=m.action?m.action.t/m.action.len:1;
  for(const j of [2,8]){
   const side=j===2?-1:1,shoot=side===p.finish.hand;
   const elbow=pos(j+1),wrist=pos(j+2);
   const fore=wrist.clone().sub(elbow);
   const palm=vector(side*.211,-.73,.65).applyQuaternion(bones[j+2].quaternion).transformDirection(human.parent.matrixWorld);
   const angle=fore.angleTo(palm)*180/Math.PI;
   const frame=[id,dir,fps,k+1,j].join('/');
   assert(angle<(shoot?72:43),'wrist folded '+frame+' '+angle);
   if(!shoot)guideAngle=Math.max(guideAngle,angle);
   if(prev)assert(elbow.distanceTo(prev[j])*fps<10,'elbow jump '+frame);
   if(u>.46&&u<.73){
    const e=elbow.applyMatrix4(torso),w=wrist.clone().applyMatrix4(torso);
    if(shoot){
     // The elbow must wrap around the front panel during the cross-body fake.
     const r=Math.hypot(e.x/.203,e.z/.167);
     clearance=Math.min(clearance,r);
     assert(r>1.06&&w.z>.24,'arm through jersey '+frame+' '+r);
     const gap=wrist.distanceTo(vector(m.ball.x,m.ball.y,m.ball.z));
     assert(gap>.134&&gap<.216,'scoop lost the ball '+frame);
    }else{
     assert(e.x*side>.32&&w.x*side>.39,'guide arm crossed torso '+frame);
     checked++
    }
   }
  }
  prev={2:pos(3),8:pos(9)};total++
 }
 assert(checked>=6);
}
console.log('Both hands, Long and Lin, 30/60/120 fps:',total,'samples, max guide angle',guideAngle.toFixed(1),'min elbow ellipse radius',clearance.toFixed(2))
