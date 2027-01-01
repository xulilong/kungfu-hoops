'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
for(const file of ['match','arena'])vm.runInThisContext(fs.readFileSync('dist/'+file+'.js','utf8'));
function start(size=1){
 const m=new Arena(size,0,false);
 m.ai=()=>[0,0];m.drops=[];
 Object.assign(m.user,{x:0,z:5.6,angle:Math.PI});
 for(const player of m.players.slice(1))Object.assign(player,{x:(player.i-5)*1.15,z:.64});
 m.hand();
 return m
}
for(const dir of [-1,1]){
 // Running across the arc should result in a run, not a defensive slide.
 for(const size of [1,2,3,5]){
  const m=start(size),p=m.user;
  let last=null,contacts=0;
  for(let i=0;i<117;i++){
   const a=p.angle,side=p.side,b=p.beat;
   m.tick(1/120,dir,0);
   assert(Math.abs(p.angle-a)<.084,'hip snap');
   if(p.side!==side)assert(b<.5&&p.beat>=.5,'early hand change');
   if(i<58)continue;
   assert(dir*Math.sin(p.angle)>.78,'sideways shuffle');
   assert.equal(p.side,-dir);
   if(p.beat<b){
    contacts++;const local=m.localBall(p);
    assert(local.z>.57&&-dir*local.x>.35&&m.ball.y<.24,'forward push')
   }
   if(last)assert(Math.hypot(m.ball.x-last.x,m.ball.z-last.z)<.12,'running ball jumped');
   last={...m.ball}
  }
  assert(contacts>=1);
  for(let i=0;i<85;i++)m.tick(1/120,-dir,0);
  assert.equal(p.side,dir);assert(-dir*Math.sin(p.angle)>.81,'cut did not exit with the lead hip');
  for(let i=0;i<70;i++)m.tick(1/120,0,0);
  assert(p.travel<.005&&Math.cos(p.angle-Math.atan2(-p.x,-p.z))>.997,'failed to square up')
 }
 // Hold a defender beside the ball handler. The bounce should get lower
 // and stay in the far hand, even if the stick points straight at the rim.
 const m=start(),p=m.user;
 let top=0;
 for(let i=0;i<115;i++){
  Object.assign(m.players[1],{x:dir*1.07,z:p.z-.18});
  m.tick(1/120,0,-.9);
  if(i>54){top=Math.max(top,m.ball.y);assert.equal(p.side,dir)}
 }
 assert(p.pressure>.85&&top>.6&&top<.81,'protect the dribble');
 for(const side of [dir,-dir]){
  const a=start(),r=a.user;
  r.oldSide=r.side=side;r.beat=.5;a.hand();
  a.input('move',true,dir,0);a.input('move',false);
  assert.equal(r.footwork.from,side);
  let load=false,cross=false,exit=false,lowest=Infinity;
  for(let j=0;j<47;j++){
   a.tick(1/120,dir,0);
   if(j<10&&r.vx*dir<-.5)load=true;
   if(j>=12&&j<34)lowest=Math.min(lowest,Math.abs(r.sideMix));
   if(r.sideMix*side<0)cross=true;
   if(j>22&&r.vx*dir>9)exit=true
  }
  assert(load&&exit);
  assert.equal(cross,side===dir,'same hand must stay on its side');
  assert(lowest<.37);
  assert.equal(r.side,-dir)
 }
}
console.log('Both directions, 1/2/3/5 per team, pressure, braking, exit, rest and same-hand fake passed');
// The default control scheme uses assistedDrive. Exercise the real move key,
// pinning only the automatic selection for deterministic branch coverage.
for(const dir of [-1,1])for(const pick of [.1,.5,.9]){
 const game=start(),p=game.user;
 game.assisted=true;
 const random=Math.random;
 try{
  Math.random=()=>pick;
  game.input('move',true,dir,0);game.input('move',false)
 }finally{Math.random=random}
 assert.equal(p.footwork.kind,['cross','split','wrap'][Math.floor(pick*3)]);
 for(let j=0;j<95;j++){
  game.tick(1/120,dir,0);
  assert(Number.isFinite(game.ball.x+game.ball.y+game.ball.z+p.angle))
 }
 assert(!p.footwork&&dir*p.x>1&&dir*Math.sin(p.angle)>.7)
}
