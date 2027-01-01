// Run the real pose path without a WebGL context. No DOM or player save is used.
const fs=require('node:fs'),vm=require('node:vm');
global.window={};require('../dist/three.js');global.THREE=window.THREE;
let scene;
THREE.WebGLRenderer=class {
 shadowMap={};capabilities={getMaxAnisotropy:()=>4};
 setPixelRatio(){}setSize(){}
 render(s,c){scene=s;c.updateMatrixWorld();s.updateMatrixWorld()}
};
THREE.TextureLoader=class {load(){return new THREE.Texture()}};
const ctx=new Proxy({getImageData:()=>({data:[]}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
global.document={createElement:()=>({getContext:()=>ctx})};global.devicePixelRatio=1;global.matchMedia=()=>({matches:false});
for(const file of ['match','arena','career','openings','player','view']){
 const src=process.env.COURT_COMPARE&&['player','view'].includes(file)?process.env.COURT_COMPARE+'base-':'dist/';
 vm.runInThisContext(fs.readFileSync(src+file+'.js','utf8'))
}
const view=createView({clientWidth:1280,clientHeight:720});
function sample(id,body=1){
 const m=new Arena(1,0,false),p=m.user;
 m.demo=6;m.owner=null;m.drops=[];
 m.uniform=[{model:id,cut:id>=8?6:5,body,no:1,name:id===8?'阿琳':'阿龙',color:0xffb800}];
 Object.assign(p,{x:0,z:4.2,angle:0,phase:0,vx:0,vz:0});
 const draw=(dt=1/60)=>{m.elapsed+=dt;view.render(m,dt)};
 draw();
 let human;
 scene.traverseVisible(o=>{if(o.geometry?.attributes.facePoint)human=o});
 return {m,p,draw,human,root:human.parent}
}
module.exports=sample;
