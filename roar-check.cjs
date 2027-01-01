// Shift + A, with and without the ball. Exercise both skeletons at three render rates.
const assert=require('node:assert/strict'),sample=require('./tools/sample-court.cjs');
let cases=0,frames=0,near=Infinity,reach=Infinity;
for(const id of [0,8])for(const ball of [false,true])for(const side of [-1,1])for(const fps of [30,60,120]){
 const {m,p,human,draw}=sample(id);
 const step=120/fps,context=[id,ball,side,fps].join('/');
 m.demo=0;m.ai=()=>[0,0];m.owner=ball?p:m.players[1];
 Object.assign(p,{x:0,z:5.6,angle:Math.PI,side,oldSide:side,beat:.21,handle:'pound'});
 Object.assign(m.players[1],{x:0,z:1.5});m.hand();
 let peak=0,attack;
 for(let t=0;t<156;t++){
  if(t===10)m.input('guard',true);
  if(t===24){
   m.input('fight',true);attack=p.punch;
   assert.equal(attack?.tech,'lion',context)
  }
  if(t===132){m.input('fight',false);m.input('guard',false)}
  m.tick(1/120,0,0);
  if((t+1)%step)continue;
  m.elapsed-=1/fps;draw(1/fps); // tick already advanced game time
  if(t<24||!p.punch)continue;
  assert.equal(p.punch,attack,context);
  const wrist=s=>human.skeleton.bones[s<0?4:10].position;
  const palm=wrist(ball?-side:1),other=wrist(ball?side:-1);
  assert([palm,other].every(v=>v.toArray().every(Number.isFinite)),context);
  if(ball)assert.equal(p.side,side,context+' changed dribble hand');
  if(t>=36&&t<=110){
   assert(palm.z>.095&&other.z>(ball?-.03:.095),context+' behind torso '+t+' '+[palm.z,other.z]);
   near=Math.min(near,palm.z,other.z);
   frames++
  }
  if(t>=65&&t<=83){
   peak=Math.max(peak,palm.z);
   if(!ball)assert(other.z>.18&&other.z<palm.z,context+' cover')
  }
 }
 assert(peak>.5,context+' no forward strike');
 assert(!p.guard&&!p.punch,context+' did not recover');
 reach=Math.min(reach,peak);cases++
}
console.log('Lion roar',cases,'cases,',frames,'poses. Min wrist Z',near.toFixed(3),'minimum peak reach',reach.toFixed(3))
