'use strict';
// Additive pose tracks and court trajectories, independent of the player mesh.
const courtMotion={"motion":{"Breathe":{"duration":3.2,"tracks":[[0,[0,0.768,1.504,2.496,3.2],[0,0,0,1,-0.005227,0.005245,0.001718,0.999971,-0.008726,0.007854,-0.000069,0.999931,0.002187,-0.002613,-0.002187,0.999992,0,0,0,1]],[1,[0,0.768,1.504,2.496,3.2],[0,0,0,1,0.005236,-0.009599,-0.00005,0.99994,0.005162,-0.013989,0.005162,0.999875,-0.003506,0.00872,-0.001776,0.999954,0,0,0,1]]]},"Run":{"duration":0.48,"tracks":[[0,[0,0.0672,0.144,0.1968,0.24,0.3072,0.384,0.4368,0.48],[0.009179,-0.02602,-0.017674,0.999463,0.026122,0.008883,-0.005878,0.999602,0.00474,0.043579,0.008908,0.998999,-0.008111,0.035045,0.017137,0.999206,0.009179,0.02602,0.017674,0.999463,0.026122,-0.008883,0.005878,0.999602,0.00474,-0.043579,-0.008908,0.998999,-0.008111,-0.035045,-0.017137,0.999206,0.009179,-0.02602,-0.017674,0.999463]],[1,[0,0.0672,0.144,0.1968,0.24,0.3072,0.384,0.4368,0.48],[0.000122,0.017452,0.00698,0.999823,-0.008727,0.000023,0.002618,0.999959,-0.005234,-0.026177,0.000137,0.999644,0.004499,-0.026154,-0.005348,0.999633,0.000122,-0.017452,-0.00698,0.999823,-0.008727,-0.000023,-0.002618,0.999959,-0.005234,0.026177,-0.000137,0.999644,0.004499,0.026154,0.005348,0.999633,0.000122,0.017452,0.00698,0.999823]],[3,[0,0.0672,0.144,0.1968,0.24,0.3072,0.384,0.4368,0.48],[0,0,0,1,0,0,0,1,0.043619,0,0,0.999048,0.156429,-0.001365,0.008619,0.987651,0.104524,-0.000912,0.008679,0.994484,0.017452,-0.000152,0.008725,0.99981,-0.061049,0,0,0.998135,-0.034899,0,0,0.999391,0,0,0,1]],[2,[0,0.0672,0.144,0.1968,0.24,0.3072,0.384,0.4368,0.48],[0.104524,0.000912,-0.008679,0.994484,0.017452,0.000152,-0.008725,0.99981,-0.061049,0,0,0.998135,-0.034899,0,0,0.999391,0,0,0,1,0,0,0,1,0.043619,0,0,0.999048,0.156429,0.001365,-0.008619,0.987651,0.104524,0.000912,-0.008679,0.994484]]]},"Slide":{"duration":0.58,"tracks":[[0,[0,0.145,0.29,0.435,0.58],[0.008495,0.008952,-0.026099,0.999583,0.026168,0.026168,0.000685,0.999315,0.008495,-0.008952,0.026099,0.999583,0.026168,-0.026168,-0.000685,0.999315,0.008495,0.008952,-0.026099,0.999583]],[1,[0,0.145,0.29,0.435,0.58],[-0.008802,-0.00865,0.008802,0.999885,-0.01745,-0.01745,0.000305,0.999695,-0.008802,0.00865,-0.008802,0.999885,-0.01745,0.01745,-0.000305,0.999695,-0.008802,-0.00865,0.008802,0.999885]]]},"Brake":{"duration":0.27,"tracks":[[0,[0,0.054,0.1242,0.1944,0.27],[0,0,0,1,0.052624,-0.016513,-0.018339,0.998309,0.035181,-0.034573,-0.009934,0.998733,-0.01739,0.008847,0.006828,0.999786,0,0,0,1]],[1,[0,0.054,0.1242,0.1944,0.27],[0,0,0,1,-0.034894,0.000609,0.017442,0.999239,-0.017217,0.026324,0.008265,0.999471,0.008764,-0.008688,-0.004439,0.999914,0,0,0,1]]]},"Cut":{"duration":0.38,"tracks":[[0,[0,0.0608,0.1292,0.1976,0.2888,0.38],[0,0,0,1,0.02793,-0.069025,-0.02793,0.996833,0.039704,-0.093838,-0.055404,0.993251,0.026161,0.034888,0.000914,0.999048,0.011134,0.069408,0.035422,0.996897,0,0,0,1]],[1,[0,0.0608,0.1292,0.1976,0.2888,0.38],[0,0,0,1,-0.008111,0.035045,0.017137,0.999206,-0.023788,0.087779,0.023788,0.995572,-0.009921,0.069591,-0.018018,0.997364,-0.008035,-0.026395,-0.025939,0.999283,0,0,0,1]]]},"Gather":{"duration":0.54,"tracks":[[0,[0,0.108,0.2052,0.3348,0.4644,0.54],[0,0,0,1,0.026909,-0.043141,-0.018571,0.998534,-0.03364,0.036074,0.03364,0.998216,-0.024522,0.061691,0.024522,0.997493,0.008725,0.017452,0.000152,0.99981,0,0,0,1]],[1,[0,0.108,0.2052,0.3348,0.4644,0.54],[0,0,0,1,-0.025856,0.035115,0.007805,0.999018,0.017752,-0.017143,-0.017752,0.999538,0.018339,-0.052016,-0.018339,0.998309,0,0,0,1,0,0,0,1]]]},"Land":{"duration":0.215,"tracks":[[0,[0,0.0473,0.09675,0.1591,0.215],[0,0,0,1,0.034898,-0.008721,-0.000305,0.999353,0.052174,-0.017884,0.0078,0.998447,-0.008726,0.008726,-0.000076,0.999924,0,0,0,1]],[1,[0,0.0473,0.09675,0.1591,0.215],[0,0,0,1,-0.017452,0,0,0.999848,-0.034898,0.008721,-0.000305,0.999353,0.008727,0,0,0.999962,0,0,0,1]]]}},"handles":{"cross":[[405,67,151,662,-192,-725,-167,-533,-11,-343,263,-902,174,-506,-214],[396,35,148,654,-258,-711,-195,-509,6,-355,237,-904,194,-504,-208],[383,-1,123,643,-330,-691,-219,-483,27,-362,214,-907,208,-503,-202],[377,17,119,613,-394,-685,-241,-451,44,-361,185,-914,221,-503,-189],[365,3,118,582,-460,-671,-258,-415,61,-369,150,-917,227,-502,-174],[366,26,117,533,-519,-669,-267,-377,80,-361,118,-925,231,-499,-154],[367,4,125,491,-577,-653,-263,-344,106,-339,99,-936,230,-496,-136],[364,8,126,408,-654,-637,-263,-307,147,-330,80,-941,222,-494,-120],[368,22,125,291,-725,-624,-254,-271,196,-316,75,-946,210,-493,-109],[368,20,134,144,-771,-621,-243,-240,242,-283,69,-957,200,-494,-95],[379,5,135,17,-793,-609,-226,-222,282,-218,70,-973,191,-496,-78],[384,9,134,-122,-776,-619,-204,-221,317,-163,69,-984,180,-498,-65],[386,15,142,-207,-737,-644,-186,-243,338,-113,59,-992,169,-501,-49],[383,21,143,-259,-686,-680,-174,-276,345,-54,49,-997,157,-502,-33],[376,17,152,-257,-618,-743,-152,-336,332,-13,28,-1000,146,-504,-16],[367,46,161,-270,-549,-791,-130,-398,321,8,15,-1000,139,-504,-7],[359,45,176,-244,-493,-835,-118,-453,302,6,2,-1000,132,-505,0],[357,80,189,-161,-447,-880,-102,-503,274,5,4,-1000,130,-503,-1],[357,98,207,6,-399,-917,-89,-544,236,-19,9,-1000,126,-503,-7],[357,113,220,228,-334,-914,-84,-572,188,-28,22,-999,130,-503,-15],[358,111,233,402,-260,-878,-75,-587,139,-45,46,-998,132,-502,-29]],"split":[[608,106,40,119,-120,-986,-100,-579,59,-328,177,-928,99,-513,-133],[637,126,26,111,-88,-990,-105,-586,40,-261,141,-955,79,-523,-99],[627,125,10,116,-40,-992,-103,-586,12,-191,96,-977,58,-528,-63],[627,107,-8,104,3,-995,-104,-582,-12,-171,15,-985,36,-546,-14],[613,78,-28,99,42,-994,-109,-575,-35,-95,-31,-995,11,-537,15],[613,48,-47,114,79,-990,-111,-566,-58,15,-77,-997,-14,-517,40],[592,54,-67,82,102,-991,-119,-561,-67,29,-165,-986,-36,-508,84],[617,73,-86,83,129,-988,-126,-554,-83,56,-228,-972,-46,-488,112],[611,63,-111,68,149,-986,-134,-548,-92,70,-276,-959,-49,-466,131],[599,38,-124,96,153,-984,-139,-540,-97,70,-310,-948,-41,-440,141],[585,19,-134,118,155,-981,-144,-531,-101,32,-351,-936,-17,-414,155],[573,14,-138,134,158,-978,-149,-523,-105,-9,-402,-916,19,-391,171],[566,23,-127,148,156,-977,-155,-516,-106,-20,-479,-878,66,-368,199],[570,27,-127,177,160,-971,-158,-506,-112,12,-596,-803,122,-333,249],[563,8,-153,187,167,-968,-165,-498,-117,60,-722,-689,178,-282,311],[561,-29,-159,207,172,-963,-170,-490,-124,138,-824,-550,213,-218,380],[584,-53,-170,215,171,-961,-177,-487,-127,194,-879,-436,248,-158,429],[581,-94,-180,230,163,-959,-181,-487,-126,279,-864,-420,272,-137,461],[581,-94,-181,228,150,-962,-181,-491,-120,390,-794,-466,288,-134,470],[581,-92,-162,235,136,-962,-173,-495,-112,468,-699,-541,293,-158,459],[583,-94,-154,251,129,-959,-156,-502,-109,452,-675,-583,271,-209,452],[569,-114,-149,280,117,-953,-133,-516,-103,406,-669,-622,221,-279,444],[554,-126,-137,257,102,-961,-112,-530,-86,388,-620,-682,172,-355,421],[525,-146,-122,201,83,-976,-90,-538,-64,423,-528,-736,117,-428,374],[494,-140,-106,112,61,-992,-70,-542,-42,446,-438,-781,66,-483,309]],"shoot":[[481,-82,76,172,-352,-920,-13,-465,176,278,-484,-830,-140,-437,208],[486,-73,66,86,-403,-911,19,-459,205,211,-593,-777,-183,-415,268],[492,-68,63,89,-459,-884,39,-443,234,131,-656,-743,-182,-382,305],[500,-71,72,119,-505,-855,48,-413,251,240,-741,-627,-180,-344,337],[486,-81,86,106,-572,-813,44,-380,273,303,-798,-521,-176,-304,364],[455,-78,89,73,-647,-759,38,-340,294,324,-855,-404,-170,-251,395],[423,-63,96,30,-720,-693,32,-296,308,322,-898,-299,-164,-201,426],[383,-106,95,53,-796,-603,4,-250,331,326,-930,-169,-183,-144,443],[348,-115,95,45,-870,-492,-18,-202,355,326,-943,-64,-190,-97,459],[311,-114,103,17,-927,-375,-38,-154,379,332,-943,38,-198,-51,470],[281,-104,104,-55,-968,-246,-54,-99,402,340,-931,137,-205,-5,476],[250,-112,106,-146,-980,-133,-77,-46,423,343,-908,239,-218,41,468],[225,-115,106,-224,-974,-44,-102,4,434,338,-883,326,-231,81,460],[205,-116,103,-283,-959,25,-118,46,432,324,-863,388,-233,117,455],[189,-135,106,-356,-931,78,-130,85,425,319,-834,450,-237,148,443],[174,-123,98,-412,-903,122,-129,115,417,324,-802,501,-228,178,432],[145,-120,90,-453,-877,157,-127,138,406,318,-774,547,-224,204,418],[117,-150,84,-502,-847,177,-129,158,389,303,-745,595,-225,227,399],[106,-138,69,-539,-820,192,-129,173,378,297,-713,634,-224,248,384],[90,-137,55,-573,-794,203,-125,184,367,292,-689,664,-219,264,370],[73,-130,45,-597,-775,209,-122,191,358,294,-668,684,-216,274,361],[57,-140,14,-616,-766,182,-137,193,351,270,-653,708,-226,280,345],[52,-176,8,-626,-766,146,-158,196,348,248,-650,719,-240,280,336],[57,-169,0,-619,-775,128,-177,201,357,242,-652,718,-245,278,335],[58,-170,0,-589,-800,117,-215,215,384,244,-656,714,-257,272,338],[66,-172,-14,-527,-839,139,-257,233,431,234,-663,711,-260,274,341],[68,-140,-12,-461,-864,204,-265,253,471,244,-667,704,-252,278,351],[76,-89,-24,-255,-897,361,-263,269,484,246,-665,706,-246,284,354],[83,-118,-24,-270,-912,309,-281,247,485,235,-654,719,-251,291,347],[91,-134,-20,-448,-883,139,-284,221,489,239,-639,731,-249,298,342],[103,-131,-10,-474,-875,102,-277,208,495,264,-622,737,-238,304,342]]}};

// The cover and the renderer share each texture. Only visible assets block entry.
function createCourtArt(){
 const sources={lane:'lane.webp',captains:'captains.webp',faces:'faces.webp',roster:'roster.webp',women:'women.webp',world:'world.webp'};
 const cache=new Map();
 const face=i=>i===0||i===1||i===8||i===9?'captains':i<4?'faces':i<8?'roster':'women';
 function load(key){
  if(cache.has(key))return cache.get(key);
  let resolve;
  const ready=new Promise(ok=>{resolve=ok});
  const image=new THREE.TextureLoader().load(sources[key],()=>resolve(true),undefined,()=>{cache.delete(key);resolve(false)});
  image.colorSpace=THREE.SRGBColorSpace;
  const item={image,ready};
  cache.set(key,item);return item
 }
 function warm(){
  const remaining=['faces','roster','women','captains','world'].filter(key=>!cache.has(key));
  const later=window.requestIdleCallback?fn=>window.requestIdleCallback(fn,{timeout:1100}):fn=>setTimeout(fn,120);
  const next=()=>{if(remaining.length)later(()=>load(remaining.shift()).ready.then(next))};
  next()
 }
 return {load,face,warm,keys:Object.keys(sources)}
}
function createView(canvas,art=createCourtArt()){
 const T=THREE,PI=Math.PI,V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
 const mobile=typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse)').matches;
 const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance',alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.08,160);
 const mats=new Map(),basic=(color,opt={})=>new T.MeshBasicMaterial({color,...opt});
 function mat(c){
  if(typeof c==='object')return c;
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.74}));return mats.get(c)
 }
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 const mesh=(parent,geo,m,x=0,y=0,z=0)=>{let o=new T.Mesh(geo,mat(m));o.position.set(x,y,z);parent.add(o);return o};
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,8);
 function box(parent,m,x,y,z,w,h,d){let o=mesh(parent,cube,m,x,y,z);o.scale.set(w,h,d);return o}
 function oval(parent,m,x,y,z,w,h=w,d=w){let o=mesh(parent,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
 const tube=(parent,m,a,b,r,t=r)=>{let o=mesh(parent,new T.CylinderGeometry(t,r,1,10),m);return span(o,a,b)};
 const downAxis=V(0,-1,0),flip=new T.Quaternion().setFromAxisAngle(V(1,0,0),PI);
 function span(o,a,b){
  o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b);
  const d=V().subVectors(b,a).normalize();
  if(o.limb)o.quaternion.setFromUnitVectors(downAxis,d).multiply(flip);
  else o.quaternion.setFromUnitVectors(up,d);
  return o
 }
 function lathe(g,m,profile,s=1){
  const o=mesh(g,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),14),m);o.scale.z=s;return o
 }
 function tex(w,h,draw){
  let el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(2,renderer.capabilities.getMaxAnisotropy());return t
 }
 function plane(g,m,x,y,z,w,h){return mesh(g,new T.PlaneGeometry(w,h,w>16&&w<22?12:1,w>16&&w<22?12:1),m,x,y,z)}
 function ring(g,m,r,t){let a=mesh(g,new T.TorusGeometry(r,t,8,48),m);a.rotation.x=PI/2;return a}
 // One light casts shadows. Plaster texture and ambient occlusion are baked.
 const ink=0x10151d,gold=0xffb92e,white=0xfaf3df,red=0xc52115;
 const lane=art.load('lane').image;lane.colorSpace=T.SRGBColorSpace;lane.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 scene.background=new T.Color(0x202935);scene.fog=new T.FogExp2(0x37495a,.019);
 const sun=new T.DirectionalLight(0xffda9e,3.86);sun.position.set(-6,10,-3);sun.target.position.set(0,0,4);scene.add(sun,sun.target);
 const fill=new T.DirectionalLight(0xc7e8ff,1.85);fill.position.set(4,7,6);
 const rim=new T.DirectionalLight(0xffe2a5,2.12);rim.position.set(1,3,-7);
 scene.add(fill,rim,new T.HemisphereLight(0xe1ebff,0xa07759,.97));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-8.7,right:8.7,top:7.8,bottom:-7.8,near:.4,far:32});sun.shadow.normalBias=.019;sun.shadow.bias=-.00036;
 let seed=703;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Render court markings in design coordinates. A phone doesn't need
 // a 12 MiB canvas plus a full-resolution mip chain for the floor alone.
 const floor=tex(mobile?1536:2048,mobile?1152:1536,(c,w,h)=>{
  if(mobile){c.scale(.75,.75);w=2048;h=1536}
  c.fillStyle='#1a2228';c.fillRect(0,0,w,h);
  c.fillStyle='#988877';c.fillRect(0,0,w,h);
  for(let i=0;i<(mobile?1350:4000);i++){
   c.fillStyle=i%2?'#352d2210':'#fff1cc0e';c.beginPath();c.arc(rand()*w,rand()*h,rand()*37,0,PI*2);c.fill()
  }
  c.save();c.translate(1024,384);c.scale(94,94);
  const circle=(x,y,r,a=0,b=PI*2)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
  c.fillStyle='#5b352893';c.beginPath();c.rect(-11,-4.2,22,17);c.rect(-7,-1.42,14,10.42);c.fill('evenodd');
  c.strokeStyle='#af5c42';c.lineWidth=.042;c.strokeRect(-7.13,-1.55,14.26,10.68);
  c.fillStyle='#294a42aa';c.fillRect(-2.31,-1.42,4.62,5.53);
  c.lineWidth=.061;c.strokeStyle='#fff7e5';c.strokeRect(-7,-1.42,14,10.42);
  c.strokeRect(-2.31,-1.42,4.62,5.53);
  circle(0,4.11,1.8,0,PI);c.setLineDash([.31,.16]);circle(0,4.11,1.8,PI,PI*2);c.setLineDash([]);
  circle(0,0,1.26,0,PI);
  c.beginPath();c.moveTo(-6.25,-1.42);c.lineTo(-6.25,0);c.arc(0,0,6.25,PI,0,true);c.lineTo(6.25,-1.42);c.stroke();
  for(let s of [-1,1]){
   c.fillStyle='#fff8de';for(let j=0;j<4;j++)c.fillRect(s*2.31,.27+j*.93,s*.18,.06);
   c.fillRect(1.26*s-.03,-.46,.06,.5);
   c.save();c.translate(4.2*s,-1.91);c.font='italic 900 .44px Arial';c.textAlign='center';c.fillStyle='#e9c893';c.fillText('長 樂 里',0,.15);c.restore()
  }
  c.save();c.translate(0,9);c.beginPath();c.arc(0,0,1.64,PI,2*PI);c.fillStyle='#294a42aa';c.fill();c.stroke();c.restore();
  for(let i=0;i<750;i++){
   let x=rand()*14-7,z=rand()*10-1;
   c.fillStyle=rand()>.5?'#2913031b':'#fff1c826';c.save();c.translate(x,z);c.rotate(rand()*PI);c.fillRect(0,0,rand()*.31,.009);c.restore()
  }
  c.restore();
  const g=c.createRadialGradient(w*.5,h*.47,110,w*.5,h*.47,1100);
  g.addColorStop(0,'#f9dda400');g.addColorStop(.65,'#24150922');g.addColorStop(1,'#020711a8');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<(mobile?3500:12000);i++){
   c.fillStyle=i%2?'#221c1848':'#f6f4e83b';c.fillRect(rand()*w,rand()*h,rand()*5,rand()*4)
  }
  for(let i=0;i<w;i+=263){
   c.fillStyle='#211c183a';c.fillRect(i,0,1.8,h);c.fillRect(0,i,w,1.8);
   c.fillStyle='#fff9e337';c.fillRect(i+2,0,1,h);c.fillRect(0,i+2,w,1)
  }
  for(let k=0;k<32;k++){
   let x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);
   for(let j=0;j<15;j++)c.lineTo(x+=rand()*11-3,y+=rand()*12-3);
   c.strokeStyle='#2b272449';c.lineWidth=1.6;c.stroke()
  }
  // Raking shadows beneath the arcades and across one corner.
  c.save();c.transform(1,-.19,.53,1,-348,0);
  c.fillStyle='#1c263849';c.fillRect(-350,-100,3500,660);
  for(let i=0;i<16;i++)c.fillRect(125*i,560,12,115);
  c.fillRect(0,672,2300,7);c.restore();
  const edge=c.createLinearGradient(0,0,0,260);
  edge.addColorStop(0,'#09080ac4');edge.addColorStop(1,'#35231200');c.fillStyle=edge;c.fillRect(0,0,w,260)
 });
 const floorMat=new T.MeshLambertMaterial({map:floor,color:0xc6d6df});
 const ground=plane(scene,floorMat,0,0,384/94,2048/94,1536/94);
 ground.rotation.x=-PI/2;ground.receiveShadow=true;
 const glow=tex(128,128,c=>{let gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff');gr.addColorStop(.22,'#ffffff60');gr.addColorStop(1,'#fff0');c.fillStyle=gr;c.fillRect(0,0,128,128)});
 // Build up the alley with recessed entrances and projecting upper galleries.
 const facade=basic(0xd3dddc,{map:lane}),sideWall=basic(0xd1d4c6,{map:lane});
 // The same mounted wooden plaque covers the shop on all four gallery walls.
 const sign=tex(192,768,(c,w,h)=>{
  c.fillStyle='#33241c';c.fillRect(0,0,w,h);
  c.fillStyle='#1d2520';c.fillRect(8,8,w-16,h-16);
  c.strokeStyle='#c18e4c';c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);
  c.lineWidth=1.5;c.strokeRect(20,20,w-40,h-40);
  for(let x=22;x<w-22;x+=3){
   c.fillStyle=x%5?'#deac6912':'#140a0240';c.fillRect(x,22,1,h-44)
  }
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffdc91';
  c.font='bold 130px "STKaiti","Kaiti SC","KaiTi",serif';
  [...'济生堂'].forEach((letter,i)=>c.fillText(letter,96,178+i*205));
  c.fillStyle='#b3301c';c.fillRect(78,668,36,36)
 });
 const plaque=basic(0xf3e2d0,{map:sign});
 function hangSign(g){plane(g,plaque,6.598,2.075,.045,.556,2.074)}
 const houses=[];
 function row(x,z,turn){
  const g=group(scene,x,0,z);g.rotation.y=turn;
  const w=21,h=7.95;
  function strip(left,right,base,top,d0,d1){
   const geo=new T.PlaneGeometry(w*(right-left),h*(top-base));
   const {position,uv}=geo.attributes;
   for(let i=0;i<4;i++){
    const u=uv.getX(i),v=uv.getY(i);
    uv.setXY(i,left+(right-left)*u,base+(top-base)*v);
    position.setZ(i,d0+(d1-d0)*u)
   }
   mesh(g,geo,turn?sideWall:facade,w*(left+right-1)/2,h*(top+base)/2,0)
  }
  if(turn)strip(0,1,0,.422,0,0);
  else{
   strip(0,.443,0,.422,0,0);strip(.443,.47,0,.422,0,-.63);
   strip(.47,.53,0,.422,-.63,-.63);strip(.53,.557,0,.422,-.63,0);
   strip(.557,1,0,.422,0,0);
  }
  strip(0,1,.422,1,.45,.45);
  for(const y of [3.35,5.56,7.86]){
   box(g,0x68513c,0,y,.23,21,.093,.62);
   box(g,0x382b1e,0,y-.09,.22,21,.09,.5)
  }
  for(let i=-2;i<=2;i++)for(let y of [3.25,5.46])box(g,0x563923,4*i,y-.085,.22,.146,.21,.55);
  hangSign(g);batchDetails(g);houses.push(g)
 }
 row(0,-4,0);row(-10.45,6.43,PI/2);row(10.45,6.43,-PI/2);
 // Close the fourth side of the courtyard only when the demo looks back from the key.
 const rear=plane(scene,sideWall,0,3.975,11.7,21,7.95);
 rear.rotation.y=PI;rear.visible=false;
 plane(rear,plaque,6.598,2.075-3.975,.045,.556,2.074);
 const props=group(scene);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const x=s*(i?9.47:7.94),z=i?i*3.3-5:-3.38;
   const pot=lathe(props,i%2?0x77422c:0x514438,[[0,.16],[.13,.24],[.35,.25],[.44,.22],[.49,.24],[.51,.19]]);
   pot.position.set(x,0,z);
   for(let j=0;j<10;j++){
    const a=j*2.4,r=.18+rand()*.37;
    const tip=V(x+r*Math.cos(a),.74+rand()*.88,z+r*Math.sin(a)),base=V(x,.42,z);
    const leaf=oval(props,[0x506125,0x2b4123,0x757b2c][j%3],0,0,0,.092,1,.035);
    span(leaf,base,tip);leaf.scale.y*=.52
   }
  }
 }
 batchDetails(props);
 // Low foreground laundry line framing the court, outside the playing area.
 const ropes=[];
 for(let s of [-1,1])for(let i=0;i<20;i++)for(let j of [i,i+1]){
  const t=j/20;ropes.push(V(s*(4+6*t),5.15-.46*Math.sin(t*PI),-3.42+t*5.3))
 }
 const laundry=new T.LineSegments(new T.BufferGeometry().setFromPoints(ropes),new T.LineBasicMaterial({color:0x372212}));scene.add(laundry);
 const pole=group(scene);
 box(pole,ink,0,.37,-2.48,1.22,.74,1.68);
 box(pole,0x282f36,0,1.49,-2.62,.36,2.98,.48);
 box(pole,0x324437,0,1.02,-2.03,.73,2.04,.7);
 box(pole,0xe58e2c,0,1.89,-1.665,.71,.05,.04);
 for(let s of [-1,1]){
   tube(pole,0x606775,V(s*.24,2.08,-2.45),V(s*.24,3.41,-.527),.061);
   tube(pole,0x343a42,V(0,3.35,-1.92),V(s*.78,3.75,-.51),.033);
   tube(pole,0x3c4350,V(s*.14,2.14,-2.34),V(s*.63,2.94,-.51),.036);
   box(pole,ink,s*.94,3.425,-.462,.055,1.14,.089)
 }
 box(pole,0x20262e,0,3.33,-1.62,.2,.25,2.28);
 for(let y of [2.88,3.98])box(pole,0x182330,0,y,-.46,1.93,.055,.096);
 box(pole,0x202a35,0,2.87,-.44,1.94,.095,.14);
 const panel=tex(768,460,(c,w,h)=>{
  c.fillStyle='#304337';c.fillRect(0,0,w,h);
  for(let j=0;j<460;j+=66){
   c.fillStyle='#122918';c.fillRect(0,j,w,3);
   for(let k=0;k<64;k++){c.fillStyle=rand()<.4?'#fce3b91d':'#0e0e0e38';c.fillRect(rand()*w,j+rand()*65,rand()*240,1.7)}
  }
  let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fdf4ca26');g.addColorStop(.38,'#647e9249');g.addColorStop(.39,'#f3e9d625');g.addColorStop(.51,'#beddec4e');g.addColorStop(1,'#0c201b84');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#fff2cb';c.lineWidth=14;c.strokeRect(20,20,w-40,h-40);c.strokeRect(258,184,252,185)});
 plane(pole,basic(0xffffff,{map:panel,transparent:true,side:T.DoubleSide,depthWrite:false}),0,3.43,-.412,1.86,1.088);
 box(pole,red,0,3.04,-.324,.22,.105,.181);
 batchDetails(pole);pole.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
 const hoop=group(scene,0,3.05,0);ring(hoop,0xff3a0c,.262,.024);
 const net=group(hoop);
 let pts=[];for(let i=0;i<16;i++)for(let s of [-1,1])for(let j=0;j<5;j++){
  for(let k of [j,j+1]){let a=(i+s*k*.5)*PI/8,r=.264-.086*Math.sin(k*.31);pts.push(V(Math.cos(a)*r,-k*.094,Math.sin(a)*r))}
 }
 net.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xfff7e9})));
 const shadowTex=tex(128,128,c=>{let gr=c.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#090421d0');gr.addColorStop(.45,'#07031c88');gr.addColorStop(1,'#0b062000');c.fillStyle=gr;c.fillRect(0,0,128,128)});
 function shadow(w){let o=plane(scene,basic(0xffffff,{map:shadowTex,transparent:true,depthWrite:false}),0,.012,0,w,w*.75);o.rotation.x=-PI/2;return o}
 const ball=group(scene),ballShade=shadow(.49),shotAxis=V();
 const leather=tex(512,256,(c,w,h)=>{
  const patina=c.createLinearGradient(0,0,w,h);
  patina.addColorStop(0,'#a64323');patina.addColorStop(.45,'#c76029');patina.addColorStop(1,'#a34420');
  c.fillStyle=patina;c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){
   let u=x+(y%8?2:0)+.2*Math.sin(y*23+x);
   c.fillStyle='#4b230f52';c.beginPath();c.arc(u,y,1.62,0,2*PI);c.fill();
   c.fillStyle='#ffc89455';c.beginPath();c.arc(u-.3,y-.32,1.13,0,2*PI);c.fill()
  }
 });
 mesh(ball,new T.SphereGeometry(.139,32,22),new T.MeshStandardMaterial({map:leather,bumpMap:leather,bumpScale:.002,roughness:.56})).castShadow=true;
 for(let a of [0,PI/2]){let band=ring(ball,0x281915,.138,.004);band.rotation.x=a}
 ring(ball,0x281915,.138,.004).rotation.set(0,PI/2,0);
 for(let s of [-1,1]){let path=[];for(let i=0;i<48;i++){let a=i*PI/24;path.push(V(Math.cos(a),s*(.49+.32*Math.cos(2*a)),Math.sin(a)).normalize().multiplyScalar(.138))}mesh(ball,new T.TubeGeometry(new T.CatmullRomCurve3(path,true),48,.004,4,true),ink)}
 ball.scale.setScalar(1.05);batchDetails(ball);
 const trail=Array.from({length:7},(_,i)=>oval(scene,basic(0xffb62f,{transparent:true,opacity:.72*(1-i/16),blending:T.AdditiveBlending,depthWrite:false}),0,0,0,.144-i*.006));
 const circle=group(scene);
 function band(inner,outer,color,opacity=1){
  const o=mesh(circle,new T.RingGeometry(inner,outer,52),basic(color,{transparent:true,opacity,depthWrite:false}));
  o.rotation.x=-PI/2;o.renderOrder=3;return o
 }
 band(0,.54,0xffbf09,.09);band(.54,.63,0x221002,.76);band(.555,.614,0xffdf31).renderOrder=4;
 const anchor=V(),marker=typeof document.getElementById==='function'?document.getElementById('me'):null;
 const boardRings=[.62,1].map(r=>ring(scene,basic(0x8bffed,{transparent:true,opacity:.85,depthWrite:false}),r,.028));
 const techniqueWaves=[];
 function tell(m){
  const spot=m.boardSpot;
  for(const [i,o] of boardRings.entries()){
   o.visible=!!spot&&!m.walkOn&&!m.portrait;
   if(o.visible){
    o.position.set(spot.x,.055+i*.006,spot.z);
    o.material.color.setHex(spot.ready?0xffc547:0x81ffea);
    o.scale.setScalar(i?.33+spot.t*1.12:1)
   }
  }
  let used=0;
  for(const p of m.players){
   const a=p.punch;if(!a?.tech||p.out||m.walkOn)continue;
   const wind=cap(a.t/a.delay,0,1),release=cap((a.t-a.delay)/(a.len-a.delay),0,1);
   const shield=a.tech==='redirect',area=a.tech==='lion'||shield;
   const color=p.team?0xff6948:shield?0x62ffe5:a.tech==='frog'?0x9ae882:0xffcb57;
   const wave=()=>{
    let o=techniqueWaves[used++];
    if(!o){o=ring(scene,basic(color,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),1,.023);techniqueWaves.push(o)}
    o.visible=true;o.material.color.setHex(color);return o
   };
   const floor=wave(),range=a.reach||.81,reach=area?0:range*.52;
   floor.position.set(p.x+reach*Math.sin(p.angle),.063,p.z+reach*Math.cos(p.angle));
   floor.rotation.set(-PI/2,p.angle,0,'YXZ');floor.scale.set(area?range:.72,area?range:reach,1);
   floor.material.opacity=(.21+.53*wind)*(1-smooth01(release*3));
   for(let i=0;i<3;i++){
    const u=release*1.5-i*.19;
    if(u<=0||u>=1)continue;
    const o=wave(),t=1-(1-u)**2,d=area?0:range*t;
    o.position.set(p.x+Math.sin(p.angle)*d,.89+.32*t,p.z+Math.cos(p.angle)*d);
    o.rotation.set(area?-PI/2:0,p.angle,0,'YXZ');
    o.scale.setScalar(area?.32+(range-.32)*t:.24+.35*t);
    o.material.opacity=.79*(1-u)
   }
  }
  for(;used<techniqueWaves.length;used++)techniqueWaves[used].visible=false
 }
 const targetRing=ring(scene,basic(0x69ffdc,{transparent:true,opacity:.96,depthWrite:false}),.53,.064);
 const targetEdge=ring(targetRing,basic(0x063932,{transparent:true,opacity:.93,depthWrite:false}),.62,.025);
 targetEdge.rotation.x=0;
 targetRing.visible=false;
 let tracked=null,flash=0,W=0,H=0;
 function track(m){
   const p=m.user;
   if(p!==tracked){tracked=p;flash=m.elapsed+.38}
   circle.position.set(p.x,.044,p.z);
   circle.scale.setScalar((1+Math.max(0,flash-m.elapsed)*.62)*Math.max(.88,m.scale(p)));
   if(!marker)return;
   // Keep the gold floor ring. Clear the sightline from wrist to rim.
   marker.hidden=!!(p.shoot||p.jump||p.follow||m.action?.p===p);
   if(marker.hidden)return;
   camera.updateMatrixWorld();
   anchor.set(p.x,(p.down?.95:1.98)*m.scale(p)+p.lift,p.z).project(camera);
   const X=cap((anchor.x+1)*W*.5,22,W-22),Y=cap((1-anchor.y)*H*.5,H*.098,H*.91);
   marker.style.transform='translate3d('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px,0) translate(-50%,-100%) scale('+(1+Math.max(0,flash-m.elapsed)*.57).toFixed(2)+')'
 }
 // Bake the static detail on each body part into one local mesh.
 function batchDetails(g){
  const parts=g.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial&&!o.material.map);
  if(parts.length<2)return;
  const pts=[],normals=[],colors=[],faces=[];
  for(const part of parts){
   part.updateMatrix();
   const geo=part.geometry,{position,normal}=geo.attributes;
   const nmat=new T.Matrix3().getNormalMatrix(part.matrix),offset=pts.length/3;
   for(let j=0;j<position.count;j++){
    const p=V().fromBufferAttribute(position,j).applyMatrix4(part.matrix);
    const n=V().fromBufferAttribute(normal,j).applyNormalMatrix(nmat);
    pts.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
    if(geo.attributes.color)colors.push(...new T.Color().fromBufferAttribute(geo.attributes.color,j).toArray());
    else colors.push(...part.material.color.toArray())
   }
   for(let v of geo.index.array)faces.push(offset+v);
   g.remove(part)
  }
  const merged=new T.BufferGeometry();
  merged.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  merged.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  merged.setAttribute('color',new T.Float32BufferAttribute(colors,3));merged.setIndex(faces);
  mesh(g,merged,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}))
 }
 // The four travel environments share an atlas. Only one set of walls is drawn.
 const journeys=group(scene),market=group(scene),signs=group(scene);
 const pan=basic(0xffffff,{side:T.DoubleSide});
 const panels=[];
 for(const [x,z,turn] of [[0,-4,0],[-10.46,6.43,PI/2],[10.46,6.43,-PI/2]]){
  const wall=plane(journeys,pan,x,5.5,z,21,11);wall.rotation.y=turn;
  panels.push(wall.geometry.attributes.uv)
 }
 const stageBox=group(journeys),lamp=group(scene);
 for(let side of [-1,1]){
  for(const z of [1.5,5.8]){
   box(stageBox,0x62391d,side*9.23,.5,z,1.22,1,1.16);
   for(const dz of [-.45,.45])box(stageBox,0x291c16,side*9.23,.51,z+dz,1.25,1.04,.096)
  }
  for(const x of [3.4,6.7,9.2]){
   tube(lamp,0x502717,V(side*x,4.88,-2.88),V(side*x,4.15,-2.88),.014);
   oval(lamp,0xbf290d,side*x,3.94,-2.88,.252,.34,.242);
   for(const y of [3.62,4.25])oval(lamp,0xe7a044,side*x,y,-2.88,.173,.052,.173);
   tube(lamp,0xbe4517,V(side*x,3.64,-2.88),V(side*x,3.36,-2.88),.032,.068)
  }
 }
 batchDetails(stageBox);batchDetails(lamp);
 // Tea stall, cloth merchant, practice dummy and a delivery bicycle.
 for(const s of [-1,1]){
  const x=s*8.02,z=3.95;
  for(const d of [-1,1])box(market,0x35241b,x+.82*d,1.21,z+.51,.075,2.42,.075);
  const awning=box(market,s<0?0x81502a:0x913121,x,2.43,z,2.22,.082,1.93);awning.rotation.x=.13;
  box(market,0x694129,x,.445,z,1.95,.89,.86);
  box(market,0x341c11,x,.923,z,2.1,.076,1.03);
  for(let j=0;j<5;j++){
   if(s===1)tube(market,[0xdb8b37,0x2d4a49,0x7a241b,0xe2bc85,0x495875][j],V(x-.7+.34*j,.94,z-.3),V(x-.7+.34*j,1.06,z+.36),.15);
   else oval(market,j===2?0x572317:0xd7c19d,x+(j-2)*.33,j===2?1.1:1.02,z,j===2?.176:.077,j===2?.149:.056)
  }
  const flag=tex(192,256,(c,w,h)=>{
   c.fillStyle=s<0?'#142f27':'#9e2d19';c.fillRect(0,0,w,h);c.fillStyle='#ffe6ac';c.font='bold 143px KaiTi,STKaiti,serif';c.textAlign='center';c.fillText(s<0?'茶':'衣',96,183);
   c.strokeStyle=c.fillStyle;c.lineWidth=4;c.strokeRect(6,6,180,244)
  });
  plane(signs,basic(0xffffff,{map:flag,side:T.DoubleSide}),x-.82*s,1.99,z+1,.47,.62)
 }
 const post=V(-5.22,0,-.37);
 tube(market,0x764428,post,post.clone().add(V(0,1.7,0)),.122);
 for(const j of [-1,0,1])tube(market,0x543523,V(-5.22,j?1.26:.63,-.37),V(-5.1+j*.27,j?1.3:.62,-.73),.047,.03);
 for(const x of [3.81,4.99]){
  mesh(market,new T.TorusGeometry(.39,.031,5,32),0x181517,x,.41,-2.76);
  for(let i=0;i<6;i++)tube(market,0x756c50,V(x+Math.sin(i*.524)*.39,.41+Math.cos(i*.524)*.39,-2.76),V(x-Math.sin(i*.524)*.39,.41-Math.cos(i*.524)*.39,-2.76),.006)
 }
 for(const [a,b,x,y] of [[3.81,.41,4.41,.41],[3.81,.41,4.22,.92],[4.41,.41,4.19,1.05],[4.41,.41,4.89,.91],[4.22,.92,4.89,.91],[4.99,.41,4.86,1.14],[4.86,1.14,4.68,1.19]])tube(market,0x152420,V(a,b,-2.76),V(x,y,-2.76),.023);
 oval(market,0x502711,4.15,1.06,-2.76,.16,.046,.086);batchDetails(market);
 const cat=group(scene);
 oval(cat,0xb85f28,0,.177,0,.207,.108,.085);oval(cat,0xd08843,.176,.266,0,.095,.09,.085);
 for(const k of [-1,1]){tube(cat,0xb45e22,V(.17,.315,.056*k),V(.16,.41,.066*k),.045,.002);
  for(const x of [.105,-.122])tube(cat,0xc68641,V(x,.19,.044*k),V(x,.022,.044*k),.023)
 }
 tube(cat,0x9b4a1c,V(-.155,.19,0),V(-.304,.38,0),.026);
 batchDetails(cat);
 // Build the hardwood and the second end on entering the first full-court practice.
 let finals=null,secondRim,secondNet,followZ=0,sideMatch=null,closeUp=0;
 const centre=COURT_SPAN/2;
 function stadium(){
  const hall=group(scene),mid=group(hall,0,0,centre);
  const maple=tex(2048,1024,(c,w,h)=>{
   c.fillStyle='#162d2b';c.fillRect(0,0,w,h);
   c.save();c.translate(w/2,h/2);c.scale(54,54);
   c.save();c.beginPath();c.rect(-14,-7.5,28,15);c.clip();
   c.fillStyle='#ce995e';c.fillRect(-14,-7.5,28,15);
   for(let y=-7.5;y<7.5;y+=.18){
    for(let x=-14-rand()*2;x<14;){
     const l=1+rand()*2.4;
     c.fillStyle=['#61351018','#ffeab41a','#522f1b15','#ffe1ac2a','#ffc28d38'][Math.floor(rand()*5)];
     c.fillRect(x,y,l,.18);
     c.strokeStyle='#3d230f50';c.lineWidth=.01;c.strokeRect(x,y,l,.18);
     for(let k=0;k<4;k++){c.fillStyle=k%2?'#ffe2b024':'#46261619';c.fillRect(x,y+rand()*.18,l*rand(),.01)}
     x+=l
    }
   }
   c.restore();
   const arc=(x,y,r,a=0,b=2*PI)=>{c.beginPath();c.arc(x,y,r,a,b);c.stroke()};
   const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
   c.lineWidth=.06;c.strokeStyle='#fff2cb';c.strokeRect(-14,-7.5,28,15);
   line(0,-7.5,0,7.5);
   c.textAlign='center';c.textBaseline='middle';
   for(const side of [-1,1]){
    c.save();c.scale(side,side);
    c.fillStyle='#773627e5';c.fillRect(8.32,-2.39,5.68,4.78);
    c.strokeRect(8.32,-2.39,5.68,4.78);
    arc(8.32,0,1.8,PI/2,PI*1.5);c.setLineDash([.22,.16]);arc(8.32,0,1.8,-PI/2,PI/2);c.setLineDash([]);
    arc(centre,0,1.25,PI/2,PI*1.5);
    arc(centre,0,6.25,PI/2,PI*1.5);
    for(const j of [-1,1]){
     line(centre,j*6.25,14,j*6.25);
     for(let k=0;k<4;k++)line(9.3+k*.91,j*2.4,9.3+k*.91,j*2.62);
     line(centre,1.25*j,centre+.45,1.25*j)
    }
    c.translate(14.64,0);c.rotate(-PI/2);c.fillStyle='#ffdf9c';c.font='bold 0.68px KaiTi,serif';c.fillText('天 下 籃 球 大 會',0,0);c.restore()
   }
   c.fillStyle='#112e28';arc(0,0,1.83);c.fill();c.strokeStyle='#ebc179';arc(0,0,1.65);
   c.fillStyle='#f5cc83';c.font='900 2.22px KaiTi,serif';c.fillText('武',0,.16);
   for(const x of [-11,-6,-1,4,9]){
    const light=c.createRadialGradient(x,-6,.2,x,-6,6);
    light.addColorStop(0,'#fff4d540');light.addColorStop(1,'#ffdc7a00');c.fillStyle=light;c.fillRect(x-6,-12,12,12)
   }
   c.restore()
  });
  const court=plane(mid,new T.MeshLambertMaterial({map:maple}),0,0,0,2048/54,1024/54);
  court.rotation.set(-PI/2,PI/2,0,'YXZ');court.receiveShadow=true;
  const backing=basic(0xffe9ca,{map:art.load('world').image,side:T.DoubleSide});
  for(const [x,z,yaw,width] of [[-9.45,0,PI/2,34],[0,17,PI,22],[0,-17,0,22]]){
   const wall=plane(mid,backing,x,6.65,z,width,13.35);wall.rotation.y=yaw;
   const uv=wall.geometry.attributes.uv;
   for(let k=0;k<uv.count;k++)uv.setXY(k,.503+.494*uv.getX(k),.005+.487*uv.getY(k))
  }
  const bleachers=group(mid);
  for(let i=-5;i<=5;i++){
   box(bleachers,0x32211d,-8.91,.39,i*3,.22,.78,2.97);
   box(bleachers,0xb18a50,-8.86,.802,i*3,.27,.055,2.97)
  }
  batchDetails(bleachers);
  // Repaint the same texture only when the round changes.
  let round=null;
  const banner=tex(1024,96,()=>{});
  hall.roundSign=stage=>{
   const next=stage?.index??25;
   if(round===next)return;
   round=next;
   const c=banner.image.getContext('2d'),w=1024,h=96;
   const legend=['三 人 合 練','四 人 快 攻','弱 側 接 應','首 輪','八 強','四 強','決 賽'][round-19]||'全 場';
   c.fillStyle='#511a13';c.fillRect(0,0,w,h);
   c.fillStyle='#ffde9e';c.font='bold 58px KaiTi,serif';c.textAlign='center';
   c.fillText(stage?.quick?'快 速 賽     ◆     5 V 5   全 場':(round<22?'市 立 訓 練 館':'天 下 籃 球 大 會')+'     ◆     '+legend,w/2,68);
   banner.needsUpdate=true
  };
  const ad=plane(mid,basic(0xffffff,{map:banner}),-8.78,.428,0,8.4,.74);ad.rotation.y=PI/2;
  const away=group(hall,0,0,COURT_SPAN);away.rotation.y=PI;
  secondRim=hoop.clone();secondNet=secondRim.children[hoop.children.indexOf(net)];
  away.add(pole.clone(),secondRim);
  return hall
 }
 // World +X is the near sideline. Keep that axis fixed so stick direction never flips.
 let followX=0,followY=1,boom=10,lastWide=-1,wasDead=false;
 const cue=marker?document.getElementById('passCue'):null;
 function broadcast(m,dt){
  const p=m.user,b=m.ball,f=m.fly,passing=f?.type==='pass',shot=f?.type==='shot';
  const reset=sideMatch!==m||zoom!==lastWide||wasDead&&!m.dead;
  sideMatch=m;lastWide=zoom;wasDead=m.dead>0;
  // Track the carrier's hips, not the ball's dribble oscillations. Start moving toward
  // the receiver during the pass and ease the camera out of it after the catch.
  const carrier=m.owner||b,rimZ=m.team?COURT_SPAN:0;
  const to=passing?f.target:shot?f.end:null,lead=passing?.31:shot?.24:0;
  const bx=to?interpolate(b.x,to.x,lead):carrier.x;
  const bz=to?interpolate(b.z,to.z,lead):carrier.z;
  const gap=Math.hypot(bx-p.x,bz-p.z);
  const drive=1-smooth01((Math.hypot(bx,bz-rimZ)-1.9)/4.1);
  const atRim=m.action?.dunk||f?.dunk||m.action?.layup||f?.layup||m.net>.18;
  const blend=reset?1:1-Math.exp(-dt*(passing?10:7.6));
  closeUp+=((!zoom&&gap<5?drive*(atRim?1:.51):0)-closeUp)*(reset?1:1-Math.exp(-dt*6));
  const dir=m.team?1:-1;
  const looking=cap((carrier.vz||0)*.13,-.94,.94);
  const ahead=(1-smooth01((gap-1)/6))*(dir*(zoom?1.74:1.42)+looking);
  const anchorX=interpolate(p.x,bx,passing?.68:.56);
  const anchorZ=interpolate(p.z,bz,passing?.68:.56);
  const x=zoom?anchorX*.3:anchorX*(1-.21*drive);
  const z=cap(anchorZ+ahead,zoom?4.65:1.83,COURT_SPAN-(zoom?4.65:1.83));
  const height=zoom?.68:1.03+.39*closeUp+(shot?.19:0);
  followX+=(x-followX)*blend;followZ+=(z-followZ)*blend;followY+=(height-followY)*blend;
  const angle=zoom?.593:.41-.085*closeUp,cs=Math.cos(angle),sn=Math.sin(angle);
  const fov=zoom?46:40,tan=Math.tan(fov*PI/360),width=tan*camera.aspect;
  // Fit the actual projection of feet, head and ball inside the screen. Only widen
  // for the necessary span, never for all ten athletes by default.
  function reach(x,y,z,mx,my){
   const a=x-followX,h=y-followY;
   return cs*a+sn*h+Math.max(Math.abs(z-followZ)/(mx*width),Math.abs(h*cs-a*sn)/(my*tan))
  }
  const body=(q,mx)=>Math.max(reach(q.x,0,q.z,mx,.81),reach(q.x,1.98*m.scale(q)+q.lift,q.z,mx,.76));
  const near=zoom?17.7:9.48-1.59*closeUp;
  let min=Math.max(near,body(p,.78),reach(b.x,b.y,b.z,.88,.865));
  if(m.owner&&m.owner!==p)min=Math.max(min,body(m.owner,.85));
  // Give the hoop room on drives, and anticipate the arc of long jump shots.
  if(drive>.05||shot||m.action){
   const weight=shot||m.action?1:smooth01(drive/.71);
   min=Math.max(min,interpolate(near,reach(0,3.38,rimZ,.88,.855),weight))
  }
  let desired=min;
  if(passing)desired=Math.max(desired,body(f.target,.88));
  if(shot)desired=Math.max(desired,reach((f.start.x+f.end.x)*.5,(f.start.y+f.end.y)*.5+1.226*f.len*f.len,(f.start.z+f.end.z)*.5,.9,.86));
  const rate=desired>boom?8:3.9;
  boom=reset?desired:Math.max(min,interpolate(boom,desired,1-Math.exp(-dt*rate)));
  camera.clearViewOffset();camera.fov=fov;
  camera.position.set(followX+boom*cs,followY+boom*sn,followZ);
  camera.lookAt(followX,followY,followZ);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  sun.position.z=followZ-7;sun.target.position.z=followZ;
  track(m);
  if(cue&&targetRing.visible){
   const q=passing?f.target:m.passTarget;
   anchor.set(q.x,.1,q.z).project(camera);
   const visible=anchor.z<1&&Math.abs(anchor.x)<.96&&Math.abs(anchor.y)<.91;
   if(!visible){
    const sign=anchor.z>1?-1:1;
    const dx=anchor.x*sign,dy=-anchor.y*sign;
    const r=Math.max(.01,Math.abs(dx)/.91,Math.abs(dy)/.8);
    const u=dx/r,v=Math.min(dy/r,Math.abs(u)>.44?.02:.73);
    cue.style.transform='translate3d('+((1+u)*W/2).toFixed(1)+'px,'+((1+v)*H/2).toFixed(1)+'px,0) translate(-50%,-50%) rotate('+Math.atan2(dy*H,dx*W)+'rad)';
    cue.hidden=false
   }
  }
 }
 // Two warm reflectors for the championship return. Additive planes reuse
 // the glow map, with no additional shadow pass or per-frame texture work.
 const yardLights=group(scene);
 const bulb=basic(0xfff8d6);
 for(const side of [-1,1]){
  const x=side*4.61;
  tube(yardLights,0x463a2c,V(x,0,-1.83),V(x,3.17,-1.83),.043);
  tube(yardLights,0x463a2c,V(x,3.17,-1.83),V(x,3.17,-1.39),.042);
  box(yardLights,0x251d17,x,3.07,-1.4,.75,.388,.209).rotation.x=-.25;
  box(yardLights,bulb,x,3.042,-1.275,.65,.264,.047).rotation.x=-.25;
  const light=(x,y,z,w,h,opacity)=>plane(yardLights,basic(0xffba58,{map:glow,transparent:true,opacity,
   depthWrite:false,blending:T.AdditiveBlending}),x,y,z,w,h);
  light(x,3.042,-1.19,3.46,3.15,.84);
  light(x,2.77,-3.3,7,6,.5);
  light(side*3.3,.015,2.83,9.3,13.1,.56).rotation.x=-PI/2
 }
 yardLights.visible=false;
 let lastPlace=-1,lastMemory=-1;
 function location(m){
  const ch=m.venue||0,yard=!!m.yard,active=ch>=2;
  const lit=!!(yard&&m.lit);
  const memory=m.origin?m.page:-1;
  if(memory!==lastMemory){
   lastPlace=-1;lastMemory=memory;
   if(!lit){facade.color.setHex(0xd3dddc);sideWall.color.setHex(0xd1d4c6)}
  }
  if(yardLights.visible!==lit){
   lastPlace=-1;yardLights.visible=lit;
   facade.color.setHex(lit?0x67789a:0xd3dddc);sideWall.color.setHex(lit?0x505e7d:0xd1d4c6)
  }
  market.visible=signs.visible=cat.visible=yard;
  if(yard){
   cat.position.set(4.75*Math.sin(m.elapsed*.22),.008+.018*Math.abs(Math.sin(m.elapsed*9)),1.52+Math.cos(m.elapsed*.51)*.32);
   cat.rotation.y=Math.cos(m.elapsed*.22)>0?0:PI
  }
  if(m.full){
   finals??=stadium();finals.roundSign(m.fixture||m.stage);
   finals.visible=true;ground.visible=laundry.visible=journeys.visible=props.visible=lamp.visible=false;
   if(lastPlace!==8){
    for(const o of houses)o.visible=false;
    lastPlace=8;sun.intensity=3.04;rim.intensity=2.14
   }
   return
  }
  if(finals?.visible){
   finals.visible=false;ground.visible=laundry.visible=true;
   sun.position.z=-3;sun.target.position.z=4;sideMatch=null
  }
  if(ch===lastPlace)return;
  if(active&&!pan.map){pan.map=art.load('world').image;pan.needsUpdate=true}
  lastPlace=ch;journeys.visible=active;lamp.visible=ch===2||ch===5||ch===1;
  stageBox.visible=ch===3;props.visible=!active;
  for(const o of houses)o.visible=!active;
  const tile=[0,0,0,1,2,0,3,3][ch],dark=ch===5||ch===2;
  for(const uv of panels){
   for(let i=0;i<4;i++)uv.setXY(i,(tile%2)*.5+.003+.494*(i%2),tile<2?.508+.405*(i<2):.007+.439*(i<2));
   uv.needsUpdate=true
  }
  pan.color.setHex([0xffffff,0xffffff,0xffebd1,0xffecd9,0xffe7c9,0x8592ad,0xc3d2d9,0xffe4bf][ch]);
  floorMat.color.setHex([0xc6d6df,0xe1c294,0x99999c,0xe7b08c,0xe2c6ab,0x748798,0xbacddf,0xe6c9ae][ch]);
  sun.intensity=dark?1.76:3.86;rim.intensity=dark?3.4:2.12;
  if(lit){floorMat.color.setHex(0x8497ae);sun.intensity=1.36;rim.intensity=3.74}
 }
 // Soften only the distant masonry in story shots. A single mip-biased
 // sample keeps the actors, the ball and the painted court lines sharp.
 const backdrop={value:0};
 for(const wall of [facade,sideWall,plaque])wall.onBeforeCompile=shader=>{
  shader.uniforms.wallSoftness=backdrop;
  shader.fragmentShader='uniform float wallSoftness;\n'+shader.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor *= texture2D(map,vMapUv,wallSoftness);')
 };
 let lighting='';
 function portraitLight(m){
  const key=m.origin?'memory'+m.page:m.walkOn==='fitting'?'fitting':m.walkOn==='lobby'?'lobby':'court';
  if(key===lighting)return;
  const night=m.origin&&m.page===2,story=m.origin;
  if(!m.yard&&!m.full&&(key!=='court'||!m.venue)){
   facade.color.setHex(night?0x556086:story?0xbfb9a9:0xd3dddc);
   sideWall.color.setHex(night?0x4a526a:story?0xb3aaa2:0xd1d4c6);
   if(story){
    floorMat.color.setHex(night?0x465b75:0xdbc49a);
    sun.intensity=night?1.04:3.54;rim.intensity=night?3.6:2.45;
   }
  }
  fill.color.setHex(night?0xb6d7ff:key==='court'?0xc7e8ff:0xffefdf);
  backdrop.value=story?1.88:key==='fitting'?1.49:key==='lobby'?.57:0;
  lighting=key
 }
 function courtWalk(m){
  const x=m.user.x,z=m.user.z;
  camera.clearViewOffset();camera.fov=44+Math.max(0,1.86-camera.aspect)*23;
  camera.position.set(x*.79,4.62+z*.098,11.48+Math.max(0,z-4.4)*.91);
  camera.lookAt(x*.61,1.22,2.35+z*.37);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  circle.position.set(x,.044,z);circle.scale.setScalar(.89);
  if(marker)marker.hidden=true
 }
 // Models belong to people, while tactics, possession and jerseys use court slots.
 const actors=[];
 function callPlayers(m){
  if(!m.full)while(actors.length>Math.max(4,m.players.length))actors.pop()?.dispose();
  for(const p of m.players){
   if(p.out||m.walkOn&&!m.duel&&!m.photo&&p.i!==m.focus)continue;
   const u=m.uniform?.[p.i],idx=u?.model??p.i,cut=u?.cut??[5,1,2,3][p.i],frame=u?.body??1;
   const key=idx*64+cut*4+frame;
   if(actors[p.i]?.key===key)continue;
   const old=actors[p.i];
   actors[p.i]=makeActor(idx,cut,frame);
   actors[p.i].key=key;
   old?.dispose()
  }
 }
 const burst=group(scene);
 const arcs=[];
 for(let j=0;j<3;j++){
  let path=[];for(let k=0;k<32;k++){
   const u=k/31,a=u*PI*1.72+j*2.094,r=.59+.26*Math.sin(u*PI);
   path.push(V(Math.sin(a)*r,.09+u*2.07,Math.cos(a)*r))
  }
  let arc=mesh(burst,new T.TubeGeometry(new T.CatmullRomCurve3(path),32,j===0?.029:.014,5,false),basic(j===1?0xff4922:0xffb027,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));arcs.push(arc)
 }
 const embers=new T.BufferGeometry(),xyz=new Float32Array(30*3);
 embers.setAttribute('position',new T.BufferAttribute(xyz,3));
 let sparks=new T.Points(embers,new T.PointsMaterial({color:0xffc23a,transparent:true,depthWrite:false,size:.074,blending:T.AdditiveBlending}));sparks.frustumCulled=false;scene.add(sparks);
 const shock=ring(scene,basic(0xffb834,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),1,.03);
 let lastImpact=null,pulse=0,origin=V(),trigger=false;

 const lootModels=[],traps3D=[];
 const brass=0xb18a50,walnut=0x4e2d1c,hide=0x51291d,cord=0x78281e;
 function treasure(){
  const root=group(scene),caseG=group(root),chest=group(caseG),scroll=group(caseG),jar=group(caseG);
  const iron=0x3a3026,parchment=0xc6aa76;
  for(let k=0;k<4;k++)box(chest,[0x663920,walnut,0x5a3421,0x70402a][k],0,.071+k*.098,0,.698,.095,.431);
  for(const x of [-.29,.29]){
   box(chest,iron,x,.212,0,.053,.412,.447);
   for(const y of [.075,.339])for(const z of [-.225,.225])oval(chest,brass,x,y,z,.012,.012,.006)
  }
  for(let y of [.045,.297,.41])box(chest,brass,0,y,0,.711,.019,.451);
  box(chest,iron,0,.255,.231,.121,.145,.018);
  box(chest,brass,0,.255,.244,.089,.126,.012);
  box(chest,ink,0,.25,.252,.019,.042,.008);
  tube(scroll,parchment,V(-.279,0,0),V(.279,0,0),.109);
  for(const sign of [-1,1]){
   tube(scroll,walnut,V(sign*.28,0,0),V(sign*.345,0,0),.055);
   tube(scroll,brass,V(sign*.327,0,0),V(sign*.343,0,0),.059);
   tube(scroll,0x38372d,V(sign*.22,0,0),V(sign*.264,0,0),.112);
   tube(scroll,cord,V(sign*.018,0,0),V(sign*.044,0,0),.117);
   tube(scroll,cord,V(0,.105,0),V(sign*.11,.07,.095),.012)
  }
  scroll.rotation.z=.164;scroll.position.y=.158;
  lathe(jar,0x365349,[[.012,.1],[.035,.141],[.13,.182],[.232,.169],[.304,.087],[.35,.076],[.41,.094],[.43,.075]]);
  tube(jar,cord,V(0,.321,0),V(0,.366,0),.094);
  tube(jar,brass,V(0,.391,0),V(0,.421,0),.098);
  tube(jar,walnut,V(0,.417,0),V(0,.481,0),.062);
  for(const o of [chest,scroll,jar]){
   batchDetails(o);o.children[0].castShadow=true;o.children[0].receiveShadow=true
  }
  const tint=basic(0xffffff,{transparent:true,opacity:.74,depthWrite:false});
  const mark=ring(root,tint,.435,.011);mark.position.y=.018;
  const contact=plane(root,basic(0xffffff,{transparent:true,map:shadowTex,depthWrite:false}),0,.014,0,1.25,.97);
  contact.rotation.x=-PI/2;
  return {root,show(d,t){
   root.visible=!!d;if(!d)return;
   root.position.set(d.x,0,d.z);
   tint.color.set(hues[d.rank]);tint.opacity=.63+.14*Math.sin(t*3+d.uid);
   jar.visible=d.kind==='item';scroll.visible=d.kind==='scroll';chest.visible=!jar.visible&&!scroll.visible;
   caseG.rotation.y=.47*Math.sin(d.uid*4.5)+d.fall*1.17;
   caseG.position.y=3.9*d.fall*d.fall+.008;caseG.scale.setScalar(scroll.visible?.68:jar.visible?.86:d.rank===4?1.07:.9);
   contact.material.opacity=1-Math.min(1,d.fall);
   root.scale.setScalar(Math.min(1,d.life*2))
  }}
 }
 const orbGlow=oval(scene,basic(0xffc13b,{transparent:true,opacity:.115,depthWrite:false,blending:T.AdditiveBlending}),0,0,0,.175);
 const decoys=[-1,1].map(()=>oval(scene,basic(0xdba3ff,{transparent:true,opacity:.68}),0,0,0,.143));
 const dragon=group(scene);
 for(let j=0;j<12;j++){
  const part=oval(dragon,basic(j%2?0xff8327:0xffdc45),0,0,0,.088*(1-j*.044));
  if(!j)for(let s of [-1,1]){let horn=mesh(part,new T.ConeGeometry(.29,2.1,6),basic(0xffe389),s*.87,1.14,.28);horn.rotation.z=-s*.56}
 }
 function dress(root,body,legs,arms){
  const staff=group(root),club=group(root),fan=group(root);
  const handles=group(root),gloves=[],soles=[],pads=[];
  tube(staff,walnut,V(0,-.8,0),V(0,.8,0),.032);
  for(let s of [-1,1]){
   tube(staff,brass,V(0,.68*s,0),V(0,.805*s,0),.036);
   tube(staff,hide,V(0,.06*s,0),V(0,.21*s,0),.035)
  }
  for(const stick of [club,handles]){
   const y=stick===club?0:.11;
   tube(stick,walnut,V(0,y,0),V(0,y+.39,0),.032);
   for(const dy of [0,.344])tube(stick,brass,V(0,y+dy,0),V(0,y+dy+.049,0),.035)
  }
  tube(handles,0x594b38,V(),V(0,.11,0),.011);
  for(let j=-5;j<=5;j++){
   const angle=j*.193,r=.371;
   const leaf=box(fan,j%2?0xb99a6c:0xd8c397,-Math.sin(angle)*r,Math.cos(angle)*r,0,.104,.28,.012);
   leaf.rotation.z=angle;
   tube(fan,walnut,V(),V(-Math.sin(angle)*.513,Math.cos(angle)*.513,.011),.007)
  }
  for(const g of [staff,club,fan,handles])batchDetails(g);
  const trim=mat(0x65452f),shoe=mat(0x98764a);
  for(let j=0;j<2;j++){
   const s=j?1:-1;
   const glove=group(root);
   oval(glove,hide,0,.073,0,.076,.084,.071);
   oval(glove,0x46251a,.047*s,.034,.031,.036,.057,.039);
   tube(glove,0x382520,V(0,-.052,0),V(0,.017,0),.052,.058);
   tube(glove,brass,V(0,-.039,0),V(0,-.029,0),.054);
   batchDetails(glove);gloves.push(glove);
   const pad=group(root);
   tube(pad,trim,V(0,-.155,0),V(0,-.008,0),.062,.048);
   for(const y of [-.146,-.041])tube(pad,brass,V(0,y,0),V(0,y+.012,0),y<-.1?.063:.053);
   batchDetails(pad);pads.push(pad);
   const sole=group(legs[j].foot);
   const wheel=ring(sole,shoe,.048,.007);wheel.rotation.set(0,Math.PI/2,0);wheel.position.set(.067*s,.019,.001);
   const wing=box(sole,shoe,.067*s,.016,.016,.006,.014,.09);wing.rotation.x=.41;
   soles.push({sole,wheel,wing})
  }
  const ward=oval(root,basic(0x72efff,{transparent:true,opacity:.17,depthWrite:false}),0,.98,.045,.68,1.08,.65);
  const arc=ring(root,basic(0xedc582,{transparent:true,opacity:.32,depthWrite:false}),.86,.009);arc.position.y=.95;
  const ghosts=[-1,1].map(s=>{
   const echo=group(root),m=basic(0xb685ff,{transparent:true,opacity:.42,depthWrite:false});
   oval(echo,m,0,1.59,0,.162,.18,.155);oval(echo,m,0,1.135,0,.258,.413,.15);
   for(let sign of [-1,1]){
    tube(echo,m,V(sign*.1,.88,0),V(sign*.26,.09,sign*.24),.09);
    tube(echo,m,V(sign*.19,1.42,0),V(sign*.42,.98,.21),.074)
   }
   echo.position.x=s*.88;return echo
  });
  const bar=group(scene);
  box(bar,basic(0x091029),0,0,0,.86,.086,.025);
  const fill=box(bar,basic(0xff693d),0,0,.018,.82,.049,.025);
  return {bar,pose(p,m,t,ext){
   const [w,a,b]=m.teams[p.team].gear;
   bar.visible=!!p.team&&!p.down&&(p.poise<54||p.windup!==null);
   bar.position.set(p.x,1.98*m.scale(p)+p.lift,p.z);bar.quaternion.copy(camera.quaternion);
   fill.scale.x=.82*(p.windup!==null?Math.min(1,p.windup/.4):p.poise/100);fill.position.x=(fill.scale.x-.82)/2;
   fill.material.color.setHex(p.windup!==null?0xff3211:p.guard?0x44eaff:0xffb544);
   const h=V(0,.069,0).applyQuaternion(arms[1].hand.quaternion).add(arms[1].hand.position);
   for(const o of [staff,club,fan]){o.position.copy(h);o.rotation.set(.36+ext*1.22,0,-.43+ext*.66)}
   staff.visible=w==='staff'||w==='pole';staff.scale.y=w==='pole'?1.25+ext*1.3:1;
   if(staff.visible)staff.position.add(V(0,ext*(w==='pole'?1.56:.65),0).applyEuler(staff.rotation));
   handles.visible=club.visible=w==='nunchuck';
   handles.position.copy(V(0,.39,0).applyEuler(club.rotation).add(h));handles.rotation.set(1.92+ext*3,0,-.62+Math.sin(t*9)*.54);
   fan.visible=w==='fan';if(fan.visible)fan.rotation.x=.16;
   for(let j=0;j<2;j++){
    const {sole,wheel,wing}=soles[j];sole.visible=!!b;wheel.visible=b==='wheel';wing.visible=!wheel.visible;
    const hand=arms[j].hand;
    pads[j].visible=!!a;gloves[j].visible=w==='fist';
    for(const piece of [pads[j],gloves[j]])if(piece.visible){
     piece.position.copy(hand.position);piece.quaternion.copy(hand.quaternion)
    }
    ghosts[j].visible=p.twins>1.25;ghosts[j].position.z=-.1+.25*Math.sin(t*11+j*3)
   }
   ward.visible=!!(p.guard||p.flash||p.inv&&!p.down||m.buff(p,'stone'));
   ward.material.color.setHex(p.flash?0xff7039:p.guard?0x52ecff:0xffd65a);
   arc.visible=p.spin>0||p.windup>.28;arc.scale.setScalar(.79+ext*.37);arc.rotation.x=1.28+.23*Math.sin(t*21)
  }}
 }
 function effects(m,t){
  while(lootModels.length<m.drops.length)lootModels.push(treasure());
  lootModels.forEach((o,j)=>o.show(m.drops[j],t));
  while(traps3D.length<m.traps.length){
   const g=group(scene),skin=group(g),post=group(g);
   for(let i=0;i<3;i++){
    const angle=i*2.094;
    const peel=oval(skin,0xb59142,.147*Math.sin(angle),.029,.147*Math.cos(angle),.057,.024,.196);
    peel.rotation.y=angle
   }
   tube(skin,0x8e692d,V(),V(.05,.152,0),.052,.024);batchDetails(skin);
   tube(post,walnut,V(),V(0,1.53,0),.159);
   for(let y of [.25,.96,1.37])tube(post,0x3d3026,V(0,y,0),V(0,y+.04,0),.166);
   for(let j of [-1,0,1])tube(post,0x734628,V(0,j?1.18:.69,0),V(.24*j,j?1.23:.67,.39),.045,.036);
   batchDetails(post);traps3D.push({g,skin,post})
  }
  traps3D.forEach(({g,skin,post},j)=>{const d=m.traps[j];g.visible=!!d;if(d){g.position.set(d.x,0,d.z);skin.visible=!d.dummy;post.visible=!!d.dummy}});
  const orb=m.fly?.orb||m.teams[m.team].gear[3],flight=m.fly?.type==='shot';
  orbGlow.visible=!!orb;orbGlow.position.copy(ball.position);orbGlow.material.color.setHex(ballColors[orb]||0xffaf00);
  ball.children[0].material.emissive.setHex(ballColors[orb]||0);ball.children[0].material.emissiveIntensity=.14;
  decoys.forEach((d,i)=>{d.visible=flight&&orb==='ghost';if(d.visible){d.position.copy(ball.position);d.position.x+=(i?1:-1)*1.21*Math.sin(Math.PI*m.fly.t/m.fly.len)}});
  dragon.visible=flight&&orb==='dragon';
  if(dragon.visible)dragon.children.forEach((o,i)=>{let a=t*13+i*.55;o.position.copy(ball.position).add(V(.28*Math.sin(a),.24*Math.cos(a),i*.078))});
 }

 // One draw per actor. Attached binding cancels the parent transform after skinning.
 function skinActor(root,cloth,foe){
  const nodes=[],xyz=[],normal=[],indices=[],colors=[],weights=[],bones=[],dye=[];
  const main=new T.Color(cloth),side=new T.Color(0x54ceef);
  root.traverse(o=>{
   if(!o.isMesh||o.material.map||o.material.transparent)return;
   const g=o.geometry,a=g.attributes,offset=xyz.length/3;
   for(let j=0;j<a.position.count;j++){
    const n=V().fromBufferAttribute(a.normal,j),pt=V().fromBufferAttribute(a.position,j);
    // Non-uniform limb scaling needs the inverse transpose of the bone transform.
    n.divide(o.scale).divide(o.scale);
    if(o.limb)n.y/=o.limb**2;
    n.normalize();
    xyz.push(pt.x,pt.y,pt.z);normal.push(n.x,n.y,n.z);
    let color=a.color?new T.Color().fromBufferAttribute(a.color,j):o.material.color;
    if(Math.abs(color.r-main.r)+Math.abs(color.g-main.g)+Math.abs(color.b-main.b)<.0001)dye.push(colors.length/3);
    colors.push(color.r,color.g,color.b);bones.push(nodes.length,0,0,0);weights.push(1,0,0,0)
   }
   for(const i of g.index.array)indices.push(offset+i);
   nodes.push(o);o.layers.set(1)
  });
  const geo=new T.BufferGeometry(),tint=new T.Float32BufferAttribute(colors,3);
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.setAttribute('color',tint);geo.setIndex(indices);
  const skin=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.71}));
  // Fine grain follows the crown in local space instead of shimmering in screen space.
  skin.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 groom;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n groom=position;');
   shader.fragmentShader='varying vec3 groom;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float frequency=fwidth(groom.x+groom.z*.22+groom.y*.51)*1430.;
    if(vColor.r<.019 && vColor.g<.012 && vColor.b<.013 && groom.y>.005){
     float strand=(groom.x+groom.z*.22+groom.y*.51)*1430.+sin(groom.y*54.)*3.;
     float grain=sin(strand)*max(0.,1.-frequency*.19);
     roughnessFactor=.84+grain*.052;
     diffuseColor.rgb*=1.08+.3*grain;
    }`)
  };
  skin.castShadow=true;skin.receiveShadow=true;skin.frustumCulled=false;skin.bindMode=T.AttachedBindMode;
  skin.bind(new T.Skeleton(nodes,nodes.map(()=>new T.Matrix4())),new T.Matrix4());
  root.add(skin);
  let controlled=cloth;
  return active=>{
   if(active===controlled)return;controlled=active;
   const c=new T.Color(active);
   for(let j of dye)tint.setXYZ(j,c.r,c.g,c.b);
   tint.needsUpdate=true
  }
 }
 // Cross sections: height, radii, sagittal offset. The same UV seam runs inside each limb.
 function form(parent,material,rows,n=16,deform){
  let positions=[],uv=[],idx=[];
  for(let j=0;j<rows.length;j++){
   const [h,x,z,shift=0]=rows[j];
   for(let k=0;k<=n;k++){
    const u=k/n,a=2*PI*u-PI/2,p=V(Math.sin(a)*x,h,Math.cos(a)*z+shift);
    if(deform)deform(p,a,j);
    positions.push(...p.toArray());uv.push(u,(h-rows[0][0])/(rows.at(-1)[0]-rows[0][0]));
    const q=j*(n+1)+k;if(k<n&&j)idx.push(q-n-1,q-n,q,q-n,q+1,q)
   }
  }
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  let normal=geo.attributes.normal;
  for(let j=0;j<rows.length;j++){
   let k=j*(n+1),v=V().fromBufferAttribute(normal,k).add(V().fromBufferAttribute(normal,k+n)).normalize();
   for(let i of [k,k+n])normal.setXYZ(i,v.x,v.y,v.z)
  }
  return mesh(parent,geo,material)
 }
 function jerseyTexture(i,uniform,small){
  // Distant mobile kits occupy fewer than 100 screen pixels. Keep the full
  // atlas for the player, story and inspection, scaling other prints once.
  const width=small?512:1024;
  return tex(width,width/2,(c,w,h)=>{
   if(small){c.scale(.5,.5);w=1024;h=512}
   c.fillStyle='#fafaf8';c.fillRect(0,0,w,h);
   let dark=i%2&&uniform?.color!==0xf2dfbe?'#ffe6b7':'#131821',stripe=i%2?'#491019':'#202126';
   for(let x of [0,512,1024]){
    c.fillStyle=stripe;c.fillRect(x-48,0,96,512);c.fillStyle='#fffaea';c.fillRect(x-32,0,4,512);c.fillRect(x+28,0,4,512);
    c.fillStyle='#0003';for(let y=0;y<510;y+=10)c.fillRect(x-20,y,40,3)
   }
   c.fillStyle='#1b202a';c.fillRect(0,468,w,44);c.fillStyle='#f2eddb';c.fillRect(0,476,w,5);
   for(let x of [256,768]){
    c.save();c.translate(x,0);c.scale(.86,1);c.textAlign='center';c.fillStyle=dark;
    c.font='900 47px KaiTi, STKaiti, serif';if(x<500&&(!uniform||!(i%2&&uniform.club))){
     c.save();c.translate(0,136);c.strokeStyle=stripe;c.lineWidth=3.4;
     c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.moveTo(-18,0);c.lineTo(18,0);c.moveTo(0,-18);c.lineTo(0,18);
     for(const sign of [-1,1]){c.moveTo(sign*12,-13);c.quadraticCurveTo(sign*4,0,sign*12,13)}
     c.stroke();c.restore()
    }else c.fillText(x<500?uniform.club:uniform?uniform.name:['阿龙','H U','Y U N','L E I'][i],0,153,301);
    c.font='1000 191px Arial';c.lineWidth=13;c.strokeStyle=i%2?'#4f0d09':'#ffe7ba';c.strokeText(uniform?.no||['1','11','23','33'][i],0,329);
    c.fillText(uniform?.no||['1','11','23','33'][i],0,329);
    c.restore()
   }
   // Tonal weave. Keep the number flat and legible through a turn.
   for(let x=60;x<w;x+=12){
    c.fillStyle='#29210b08';c.fillRect(x,0,2,466)
   }
   for(let u of [0,512,1024]){
    for(let sign of [-1,1]){
     c.beginPath();c.moveTo(u+sign*137,-12);c.quadraticCurveTo(u+sign*125,134,u+sign*38,182);c.lineTo(u,188);c.lineTo(u,0);c.fillStyle=stripe;c.fill();
     c.strokeStyle='#e7d4ab';c.lineWidth=4;c.stroke()
    }
   }
   // Tonal chevrons below the numbers, woven arm panels and a hem label.
   for(let x of [256,768]){
    c.save();c.translate(x,0);
    for(const s of [-1,1]){
     c.beginPath();c.moveTo(s*199,247);c.quadraticCurveTo(s*192,393,s*136,447);
     c.lineTo(s*195,421);c.lineTo(s*220,216);c.closePath();c.fillStyle=stripe;c.fill();
     c.strokeStyle='#ebc77b';c.lineWidth=3;c.stroke()
    }
    c.fillStyle='#23232c';c.fillRect(89,409,44,26);c.fillStyle='#ffe6b7';c.fillRect(94,414,34,3);c.fillRect(94,421,23,7);c.restore()
   }
   c.fillStyle=stripe;c.fillRect(0,0,w,18);
   c.fillStyle='#e8bd72';c.fillRect(0,12,w,3);
   if(c.createPattern){
    const tile=document.createElement('canvas');tile.width=5;tile.height=10;
    const dot=tile.getContext('2d');dot.fillStyle='#0404052d';dot.fillRect(0,0,2,2);dot.fillRect(2,5,2,2);
    c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,w,h)
   }
  })
 }
 // Shared bind geometry. The game mesh and portrait mesh use the same joint palette.
 function anatomy(data){
  const unpack=str=>{
   if(Uint8Array.fromBase64)return Uint8Array.fromBase64(str);
   const raw=atob(str),bytes=new Uint8Array(raw.length);
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
   return bytes
  };
  const geo=new T.BufferGeometry(),base=new Int16Array(unpack(data.p).buffer);
  // The detailed head has empty orbital cavities. Two curved corneal surfaces
  // sit just behind the lids. Use the same head joint, material and draw call.
  const detail=data===athleteData,cols=12,rows=8;
  const attr=unpack(data.w),count=base.length/3,n=count+(detail?2*(cols+1)*(rows+1):0);
  const pos=new Float32Array(n*3),indices=new Uint16Array(n*4),weights=new Float32Array(n*4),tint=new Uint8Array(n*3);
  const triangles=new Uint16Array(unpack(data.i).buffer),faces=new Uint16Array(triangles.length+(detail?12*cols*rows:0));
  faces.set(triangles);
  for(let j=0;j<base.length;j++)pos[j]=base[j]/20000;
  let k=count,ix=triangles.length;
  if(detail)for(const side of [-1,1])for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++,k++){
   const u=2*col/cols-1,v=2*row/rows-1;
   pos.set([side*.0336+.018*u,.7016+.012*v+.0012*u*side,.128-.0016*u*side-.0054*u*u-.008*v*v],k*3);
   indices[4*k]=1;weights[4*k]=1;tint.fill(255,3*k,3*k+3);
   if(row&&col){
    const a=k-cols-2;faces.set([a,a+1,k,a,k,k-1],ix);ix+=6
   }
  }
  for(let j=0;j<count;j++){
   indices[4*j]=attr[6*j];indices[4*j+1]=attr[6*j+1];
   weights[4*j]=1-attr[6*j+2]/255;weights[4*j+1]=1-weights[4*j];
   tint.set(attr.subarray(j*6+3,j*6+6),3*j)
  }
  for(const [name,a,count] of [['position',pos,3],['skinIndex',indices,4],['skinWeight',weights,4],['color',tint,3]])geo.setAttribute(name,new T.BufferAttribute(a,count,name==='color'));
  geo.setIndex(new T.BufferAttribute(faces,1));geo.computeVertexNormals();return geo
 }
 // Bind the face atlases to rest-space landmarks, independent of the animated head.
 const profiles=[
  [320,134,438,1.015,1.045,1.068],[950.5,240,477,.921,1.035,1.05],
  [325,839,1085,1.043,1.113,1.158],[950,835,1081,1.088,1.1,1.14],
  [324,207,460,.985,1.01,1.07],[950,210,457,.92,.99,.99],
  [325,827,1073,1.19,1.19,1.22],[952,834,1080,1,1.02,1.04],
  [317.5,225,458,.885,.90,.845],[941,227,462,.872,.93,.89],
  [317.5,854,1088,.959,.95,.93],[944,856,1096,.844,.90,.86]
 ];
 // Each painted tile is calibrated in pixels against the eyelid opening,
 // nostril base and closed lip seam of the bind mesh. Coordinates never
 // extend into a neighbour, the hairline or a painted ear.
 const inkFaces={
  0:[320,134,438,137,325,324],
  1:[947,139,445,140,949,951],
  8:[324,767,1067,139,329,332],
  9:[950,767,1069,140,955,959]
 };
 function skinSurface(skin,i){
  const paint=art.load(art.face(i)).image;paint.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const mat=new T.MeshStandardMaterial({color:skin,vertexColors:true,roughness:.79});
  mat.userData.grip=new T.Vector2();
  mat.userData.salute={value:0};
  mat.userData.leather=new T.Vector4(0,0,0,0);
  mat.userData.width={value:1};
  mat.userData.blink={value:0};
  mat.userData.expression=new T.Vector2();
  mat.onBeforeCompile=shader=>{
   shader.uniforms.grip={value:mat.userData.grip};
   shader.uniforms.salute=mat.userData.salute;
   shader.uniforms.leather={value:mat.userData.leather};
   shader.uniforms.bodyWidth=mat.userData.width;
   const portrait=inkFaces[i], [cx,eye,mouth]=portrait||profiles[i];
   shader.uniforms.faces={value:paint};
   shader.uniforms.landmarks={value:V(cx/1254,1-eye/1254,(mouth-eye)/1254)};
   shader.uniforms.lid=mat.userData.blink;
   shader.uniforms.expression={value:mat.userData.expression};
   shader.uniforms.spacing={value:portrait?portrait[3]/1254:0};
   shader.uniforms.paintTint={value:portrait?(i<8?V(.99,1.095,1.21):V(1.073,1.18,1.22)):V(1,1,1)};
   shader.vertexShader='uniform vec4 leather; uniform float bodyWidth; attribute vec4 knuckles; uniform vec2 grip; uniform float salute; attribute vec3 facePoint; varying vec3 vFacePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFacePoint=facePoint; transformed+=knuckles.xyz*mix(grip.x,grip.y,knuckles.w);\n if(salute>0. && skinIndex.y==10.) transformed+=salute*(vec3(.211,-.73,.65)*facePoint.y+facePoint.x*normalize(cross(vec3(-.484,-.655,-.58),vec3(.211,-.73,.65))));').replace('#include <skinning_vertex>',`
    #include <skinning_vertex>
    // In attached bind mode the skinned vertex is now in player metres.
    // Only the palm and fingers receive a one-way contact constraint.
    if(leather.w>0.0 && (skinIndex.y==4.0 || skinIndex.y==10.0)){
     vec3 delta=(transformed-leather.xyz)*vec3(bodyWidth,1.0,1.0);
     float d=max(length(delta),.0001);
     transformed+=delta/vec3(bodyWidth,1.0,1.0)*(max(0.,leather.w-d)/d);
    }
   `);
   shader.fragmentShader='uniform sampler2D faces; uniform vec2 expression; uniform float lid,spacing; uniform vec3 landmarks,paintTint; varying vec3 vFacePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float edgeFade=0.;
    if(vFacePoint.z>.001){
     vec2 fp=vFacePoint.xy;
     vec2 st=landmarks.xy+vec2(fp.x,fp.y*landmarks.z);
     // A small lateral gaze change is confined to the iris. Never pan the eyelids.
     float pupil=spacing>0.?spacing:.083;
     vec2 eyeUV=vec2((abs(fp.x)-pupil)/.052,fp.y/.124);
     float iris=1.-smoothstep(.19,1.,dot(eyeUV,eyeUV));
     st.x-=expression.x*iris*(1.-lid);
     float lipCorner=smoothstep(.007,.076,abs(fp.x))*(1.-smoothstep(.076,.112,abs(fp.x)));
     st.y-=expression.y*lipCorner*(1.-smoothstep(.045,.24,abs(fp.y+1.)))*landmarks.z;
     vec3 albedo=texture2D(faces,st,-.42).rgb*paintTint;
     // Lift only the existing catchlight, keeping a single iris at all angles.
     albedo+=iris*vec3(.15,.17,.19)*smoothstep(.36,.72,albedo.g);
     // Lids sweep down over the fixed cornea. The brow, skin, iris and
     // catchlight keep their original UVs throughout the blink.
     if(lid>.0 && spacing>.0 && abs(fp.y)<.155){
      float k=(abs(fp.x)-spacing)/.074;
      float margin=1.-smoothstep(.72,1.07,abs(k));
      float crease=-.061+.041*k*k+.006*k;
      float lash=mix(.112-.12*k*k,crease,lid);
      float cover=smoothstep(lash-.012,lash+.012,fp.y)*margin*(1.-smoothstep(.062,.15,fp.y));
      vec3 tone=texture2D(faces,vec2(st.x,landmarks.y-.14*landmarks.z)).rgb*paintTint;
      albedo=mix(albedo,tone*vec3(1.,.95,.925),cover*smoothstep(.0,.25,lid));
      albedo=mix(albedo,tone*.095,margin*smoothstep(.04,.5,lid)*(1.-smoothstep(.003,.013,abs(fp.y-lash))));
     }
     // Skin stays continuous from temples to throat. Only high-information
     // landmarks get full pigment; no rectangular cutout on the side of a cheek.
     float side=abs(fp.x);
     vec2 orbital=vec2((side-pupil)/(spacing>0.?.089:.074),(fp.y-.072)/.276);
     vec2 lipPos=vec2(side/.115,(fp.y+1.)/.246);
     vec2 nosePos=vec2(side/.071,(fp.y+.559)/.39);
     float lip=1.-smoothstep(.42,1.,dot(lipPos,lipPos));
     float bridge=1.-smoothstep(.17,1.,dot(nosePos,nosePos));
     float eyes=1.-smoothstep(.43,1.15,dot(orbital,orbital));
     float feature=max(eyes,max(lip,.80*bridge));
     float upper=1.-smoothstep(.02,.128,abs(fp.y+1.));
     float pigment=upper*lip*smoothstep(.19,.31,albedo.r-albedo.g);
     albedo*=mix(vec3(1.),vec3(1.014,.79,.93),pigment);
     edgeFade=vFacePoint.z*(1.-smoothstep(spacing>0.?.154:.124,spacing>0.?.181:.156,side));
     // Blend the cheeks into both the skin and the colour of the lip.
     // Keep dark lip detail, but suppress the baked highlight on the chin.
     float highlight=lip*smoothstep(.015,.153,albedo.g-diffuseColor.g);
     // Suppress baked light along the lip edge without lifting lip shadows.
     vec3 base=mix(albedo,min(albedo,diffuseColor.rgb*vec3(1.08,1.035,1.05)),highlight*.82);
     vec3 tint=mix(diffuseColor.rgb,base,(.17+.83*feature)*(1.-.68*highlight));
     vec2 cheek=vec2((side-.122)/.068,(fp.y+.454)/.35);
     tint*=mix(vec3(1.),vec3(1.015,.95,.943),1.-smoothstep(.0,1.,dot(cheek,cheek)));
     diffuseColor.rgb=mix(diffuseColor.rgb,tint,edgeFade);
    }`).replace('#include <opaque_fragment>',`
     // Soft diffuse bounce with a warm terminator on the jaw and forearms.
     float skinMask=smoothstep(.09,.21,diffuseColor.r)*smoothstep(.0,.08,diffuseColor.r-diffuseColor.b);
     float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     vec3 bounce=diffuseColor.rgb*vec3(.98,.938,.92)*(.57+.43*nv);
     outgoingLight=mix(outgoingLight,bounce,.22*skinMask);
     if(vFacePoint.z>.001){
      vec2 uv=vec2(abs(vFacePoint.x),vFacePoint.y);
      vec2 eye=(uv-vec2(spacing>0.?spacing:.083,.015))/vec2(.094,.263);
      vec2 lip=(uv-vec2(.0,-1.))/vec2(.136,.39);
      float gazeMask=1.-smoothstep(.28,1.,dot(eye,eye));
      float mouthMask=1.-smoothstep(.04,.66,dot(lip,lip));
      float marks=max(gazeMask,.44*mouthMask);
      float wrap=.89+.105*nv+.07*normal.y;
      vec3 portraitColor=diffuseColor.rgb*mix(wrap,.995,gazeMask);
      outgoingLight=mix(outgoingLight,portraitColor,(.22+.68*marks)*edgeFade);
     }
     float edge=1.-nv;
     outgoingLight+=vec3(.052,.024,.011)*edge*edge*max(0.,normal.y+.32);
     #include <opaque_fragment>`)
  };
  return mat
 }
 function sculpt(geo,i,frame){
  const [,,,jaw,shoulders,mass]=profiles[i],attrs=geo.attributes,p=attrs.position,col=attrs.color;
  const curl=new Float32Array(p.count*4),uv=new Float32Array(p.count*3),rig=athleteData.b.map(a=>V(...a)),q=V(),d=V(),a=V();
  for(let j=0;j<p.count;j++){
   q.fromBufferAttribute(p,j);
   const {x,y,z}=q,ax=Math.abs(x),s=x<0?-1:1;
   const joint=x<0?2:8;
   let shade=1;
   if(attrs.skinIndex.getY(j)===joint+2){
    // Resolve the thumb in the hand's own frame. Fold around the knuckle
    // row, preserving finger thickness as the fingertip returns to the palm.
    const forward=V(.211*s,-.73,.65).normalize(),across=V(-.484*s,-.655,-.58).cross(forward).normalize().multiplyScalar(s);
    const normal=forward.clone().cross(across).multiplyScalar(s);
    const local=q.clone().sub(rig[joint+2]),length=local.dot(forward),u=local.dot(across),v=local.dot(normal);
    const thumb=smooth01((u-.059)/.027)*smooth01((.137-length)/.033);
    const bend=Math.max(0,length-(.094-.011*smooth01((-u-.018)/.036)));
    const radius=.022,phi=Math.min(4.06,bend/radius),r=radius-v*.73;
    const close=smooth01((length-.049)/.092);
    const fold=forward.clone().multiplyScalar(Math.sin(phi)*r-bend)
      .addScaledVector(normal,(1-Math.cos(phi))*r)
      .addScaledVector(across,-u*.39*close);
    if(s>0){
     const squeeze=-u*.32*close*(1-thumb)-.052*thumb*close;
     uv[3*j]=squeeze;
     uv[3*j+1]=thumb*close*.021;
    }
    const opposition=smooth01((length-.023)/.071);
    fold.lerp(across.clone().multiplyScalar(-.076*opposition).addScaledVector(normal,.043*opposition)
      .addScaledVector(forward,-.022*opposition),thumb);
    curl.set([fold.x,fold.y,fold.z,s>0?1:0],4*j);
    shade=.93+.065*smooth01(length/.094)
   }else if(y>.555&&ax<.126){
    const front=smooth01((z-.043)/.061);
    const jawline=smooth01((.697-y)/.1);
    // Align both irises with the actual aperture, tapering back to the original
    // mouth, temples and hairline. Keep this projection on the low detail head too.
    const orbit=smooth01((y-.646)/.042)*smooth01((.765-y)/.042)*smooth01((.073-ax)/.024);
    const v=y-.696-.0056*orbit;
    uv[3*j]=cap(x*(2.585-.215*orbit),-.191,.191);
    uv[3*j+1]=cap(v/(v>0?.073:.071)/(1+.24*orbit),-1.58,.68);
    uv[3*j+2]=front*smooth01((.087-ax)/.029)*smooth01((y-.563)/.029)*smooth01((.765-y)/.027);
    const cheek=Math.exp(-(((y-.664)/.032)**2));
    const nose=front*Math.exp(-((x*x)/.00032)-(((y-.663)/.025)**2));
    const female=i>=8;
    const neck=smooth01((.608-y)/.047);
    q.x*=1+(jaw-1)*jawline*(1-neck)+([.01,.03,-.01,.035,-.02,-.025,.065,.04,-.02,.045,.054,-.032][i])*cheek+(female?-.028:.015*(frame-1))*neck;
    q.z+=nose*[0,.002,-.002,.001,.004,.001,-.005,.001,-.004,-.002,-.005,-.004][i];
    q.y+=front*jawline*(1-neck)*[0,-.002,.001,0,-.005,-.004,.003,0,.006,.004,.005,.008][i];
    if(i===0){
     const jawBlend=smooth01((.636-y)/.054)*smooth01((y-.542)/.03);
     const upperCheek=cheek*Math.exp(-(((ax-.045)/.027)**2));
     const brow=Math.exp(-(((y-.715)/.011)**2)-(((ax-.034)/.028)**2));
     q.x*=1+.022*upperCheek+.036*jawBlend-.066*nose;
     q.y+=front*(.006*jawBlend+.001*upperCheek);
     q.z+=front*(.0007*orbit+.0023*upperCheek-.0038*brow-.001*jawBlend)-.001*nose;
     // Soften the mouth projection in profile and the transition into the ear.
     q.z-=.0042*front*Math.exp(-(((y-.624)/.019)**2)-((x/.036)**2));
     const ear=smooth01((ax-.075)/.011)*smooth01((.073-z)/.022)*smooth01((y-.634)/.022);
     q.x*=1-.058*ear;
    }else if(female||i<4){
     // Both LODs use the same landmark space. The atlas cells differ in
     // pupil distance. Anchor each independently, leaving mouth width natural.
     const pupils=(female?[104,102.5,103.5,101.5][i-8]:[102.5,105.5,107.5][i-1])/1254;
     uv[3*j]=cap(x*(2.51+(pupils/.0336-2.51)*orbit),-.191,.191);
     // Nose base, lip seam and eyes have separate landmarks on the head.
     // Nonlinear remapping keeps the painted and geometric lip seams together.
     const mouth=smooth01((.649-y)/.026),noseBase=Math.exp(-(((y-.652)/.012)**2));
     uv[3*j+1]=cap((v+.0037*mouth-.0042*noseBase)/(v>0?.073:.071)/(1+.105*orbit),-1.51,.67);
    }
    if(i>0&&i<4){
     const chin=smooth01((.646-y)/.061)*(1-neck);
     const brow=Math.exp(-(((y-.715)/.012)**2)-(((ax-.034)/.029)**2));
     q.y+=front*chin*[.004,.006,.002,0][i];
     q.x*=1-nose*[.074,.093,.038,.012][i];
     q.z+=front*(.0016*orbit-.0027*brow+.0019*cheek);
    }
    if(female){
     const hairline=smooth01((y-.73)/.032),brow=Math.exp(-(((y-.715)/.009)**2));
     const chin=smooth01((.65-y)/.063)*smooth01((y-.548)/.043);
     const arch=Math.exp(-(((ax-.033)/.023)**2));
     const apple=cheek*Math.exp(-(((ax-.045)/.02)**2));
     q.z+=front*(-.0035*smooth01((.69-y)/.035)-.0046*brow*arch+.0038*apple-.003*chin+.002*hairline);
     q.y+=front*(.0045*chin+.001*apple);
     // Distinct female silhouette. Reduce the lower-face length, broaden
     // the chin pad and bring the nose back without flattening the bridge.
     const pad=smooth01((.644-y)/.057)*smooth01((y-.541)/.042);
     q.x*=1+.114*pad+.034*front*cheek;
     q.y+=front*(.008*pad-.001*apple);
     q.z+=front*(.002*apple-.0026*nose+.002*pad);
     q.x*=1+.042*orbit*front;
     q.x*=1+.044*arch*jawline*(1-neck)-.024*front*brow+.046*apple;
     // Slightly soften the brow, reduce the nasal bridge, taper the lower
     // cheeks and round the chin without translating the eye apertures.
     q.x*=1-.095*nose-.024*cheek*front;
     q.z+=.0015*arch*orbit*front;
    }
    if(inkFaces[i]){
     const [cx,,,distance,noseCentre,lipCentre]=inkFaces[i];
     const noseZone=smooth01((.697-y)/.04),mouthZone=smooth01((.653-y)/.031);
     const offset=(noseCentre-cx)*noseZone+(lipCentre-noseCentre)*mouthZone;
     const eyeBand=smooth01((y-.655)/.037)*smooth01((.744-y)/.02);
     const px=ax*(distance/.0336+130*noseZone-595*mouthZone);
     const limit=px<201?px:201+29*Math.tanh((px-201)/29);
     uv[3*j]=(offset+s*limit)/1254;
     const lidSpace=Math.exp(-(((y-.7016)/.019)**2));
     const py=(y-.7016)/.0806*(1-(female?.16:.105)*lidSpace);
     uv[3*j+1]=cap(py+.002*eyeBand-.03*Math.exp(-(((y-.654)/.013)**2)),-1.485,.342);
     uv[3*j+2]=smooth01((y-.57)/.022)*smooth01((.738-y)/.012);
     // A shallow nasal bridge and the mouth seam meet the painted landmarks.
     q.z-=front*.0028*Math.exp(-(((y-.626)/.015)**2)-((x/.028)**2));
     const smile=smooth01(ax/.026)*smooth01((.053-ax)/.027)*Math.exp(-(((y-.621)/.017)**2));
     q.y+=front*(female?.0022:.0016)*smile;
     if(i===0){
      q.y+=.0025*front*jawline;
      q.x*=1-.026*front*jawline;
     }
    }
    // Every portrait uses the same ear exclusion. Older male faces used
    // to project a cheek crease and even painted ear hair onto the jaw.
    uv[3*j+2]*=smooth01((.069-ax)/.02)*smooth01((z-.08)/.036);
    q.z+=front*((i===1?.004:0)*jawline+.0025*Math.exp(-(((y-.71)/.012)**2)));
    // Avoid darkening the eye sockets twice.
    if(z>.081&&y>.578)col.setXYZ(j,1,.994,.985);
    shade=1-(inkFaces[i]?.16:.24)*smooth01((y-.719)/.037)-.16*jawline*(1-front);
    const flush=Math.exp(-(((y-.667)/.022)**2)-(((ax-.044)/.024)**2))*front;
    const ear=smooth01((ax-.072)/.018)*smooth01((.066-z)/.036);
    col.setXYZ(j,col.getX(j),col.getY(j)*(1-.092*flush-.18*ear),col.getZ(j)*(1-.049*flush-.142*ear))
   }else if(y>.019&&ax>.135&&ax<.539){
    const upper=ax<.37&&y>.22;
    const base=upper?joint:joint+1;
    d.subVectors(rig[base+1],rig[base]);a.subVectors(q,rig[base]);
    const t=cap(a.dot(d)/d.lengthSq(),0,1);
    a.addScaledVector(d,-t);
    const bell=(c,r)=>Math.exp(-(((t-c)/r)**2));
    const gain=upper?.17*bell(.15,.23)+.098*bell(.57,.24):.109*bell(.29,.29);
    const mask=smooth01((ax-.143)/.064)*smooth01((.55-ax)/.066)*smooth01((.54-y)/.06);
    q.addScaledVector(a,mask*(gain+mass-1+[-.075,0,.068,.119][frame]));
    q.x+=s*.008*mask*bell(.24,.45);
    shade=1-(upper?.17*bell(.346,.063)+.23*bell(.982,.16):.17*bell(.075,.135)+.09*bell(.78,.12));
    shade*=.9+.10*smooth01((a.z+.029)/.068);
    shade*=.84+.16*smooth01((ax-.155)/.069)
   }else if(y<-.28){
    const calf=Math.exp(-(((y+.625)/.118)**2));
    const calfGain=[.03,.10,.17,.205][frame]-(i>=8?.056:0);
    q.x+=(x-s*.175)*calf*calfGain;q.z+=z*calf*calfGain;
    shade=.85+.15*calf
   }else if(y>.41&&y<.555){
    shade=.72+.23*smooth01((.56-y)/.14);
    q.x*=1+(shoulders-1)*.48+(frame-1)*.018
   }
   if(y>.494&&y<.634&&ax<.12){
    // Preserve the mandible as the head turns. Blend neck vertices towards
    // the clavicles independently of the forward part of the chin.
    const mandible=smooth01((z-.067)/.039)*smooth01((y-.553)/.023);
    const side=smooth01((ax-.03)/.024)*smooth01((.102-z)/.034);
    const edge=.579+.54*ax-.43*(z-.035);
    shade*=1-.10*side*Math.exp(-(((y-edge)/.023)**2));
    const throat=smooth01((y-.499)/.058)*smooth01((.632-y)/.054)*(1-mandible);
    const taper=throat*smooth01((.111-ax)/.044);
    const tendon=Math.exp(-(((ax-.024-(y-.534)*.34)/.009)**2));
    q.x*=1-(i===0?.177:i>=8?.213:.14)*taper;
    q.z-=taper*smooth01((z+.031)/.09)*(.010-.0023*tendon);
    const shadow=smooth01((y-.522)/.055)*(1-smooth01((y-.575)/.036));
    shade*=1-.38*shadow*(1-mandible*.91)*smooth01((z+.05)/.09);
    if(mandible>0&&attrs.skinIndex.getX(j)===0&&attrs.skinIndex.getY(j)===1){
     const h=attrs.skinWeight.getY(j);
     const weight=h+(1-h)*mandible;
     attrs.skinWeight.setXY(j,1-weight,weight)
    }
    uv[3*j+2]*=smooth01((z-.065)/.042)
   }
   p.setXYZ(j,q.x,q.y,q.z);
   // Normalized byte attributes wrap at 256 on bright skin.
   shade=cap(shade,0,1);
   col.setXYZ(j,col.getX(j)*shade,col.getY(j)*shade,col.getZ(j)*shade)
  }
  {
   // Ease the angular jaw and creases of the base mesh. Apply only at mesh
   // creation, using fixed weights so eyelids and animated joints stay put.
   const tri=geo.index.array,adj=new Map(),blend=new Float32Array(p.count);
   for(let j=0;j<p.count;j++){
    const x=Math.abs(p.getX(j)),y=p.getY(j),z=p.getZ(j);
    if(y<.56||y>.689||x>.093||z<.047)continue;
    const lower=smooth01((.681-y)/.064),tip=smooth01((.686-y)/.027)*smooth01((.025-x)/.01);
    blend[j]=smooth01((z-.047)/.034)*smooth01((.093-x)/.017)*Math.max(.51*lower,.35*tip);
    adj.set(j,new Set())
   }
   for(let k=0;k<tri.length;k+=3)for(let a=0;a<3;a++){
    const neighbors=adj.get(tri[k+a]);
    if(neighbors)neighbors.add(tri[k+(a+1)%3]).add(tri[k+(a+2)%3])
   }
   const saved=p.array.slice();
   for(let step=0;step<4;step++){
    saved.set(p.array);
    for(const [j,near] of adj){
     if(!near.size)continue;
     q.set(0,0,0);
     for(const id of near)q.add(d.fromArray(saved,id*3));
     q.multiplyScalar(1/near.size).lerp(d.fromArray(saved,j*3),1-blend[j]);
     p.setXYZ(j,q.x,q.y,q.z)
    }
   }
  }
  // Neck deformation and smoothing move the underside of the jaw a few
  // millimetres. Recheck the final positions before interpolating coverage.
  for(let j=0;j<p.count;j++)uv[3*j+2]*=smooth01((p.getZ(j)-.08)/.016);
  geo.setAttribute('knuckles',new T.BufferAttribute(curl,4));geo.setAttribute('facePoint',new T.BufferAttribute(uv,3));geo.computeVertexNormals();
  // Normals on the recessed orbital rim can face backwards on the source
  // mesh. Blend toward the curved lid, keeping the actual socket silhouette.
  const ns=geo.attributes.normal;
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   if(z<.095||y<.594||y>.749)continue;
   const eye=smooth01((.03-Math.abs(y-.701))/.018)*smooth01((.032-Math.abs(Math.abs(x)-.034))/.016);
   const lip=smooth01((.024-Math.abs(y-(i>=8?.632:.624)))/.013)*smooth01((.044-Math.abs(x))/.021);
   const f=.77*Math.max(eye,lip)*smooth01((z-.102)/.016);
   if(!f)continue;
   q.fromBufferAttribute(ns,j).lerp(d.set(x*8,0,1).normalize(),f).normalize();
   ns.setXYZ(j,q.x,q.y,q.z)
  }
  return geo
 }
 let baseBody,detailedBody;
 // Only the immutable bind-space buffers are shared. Hair, cloth, skeleton,
 // pose, expression and material uniforms belong to each player.
 const shapes=new Map(),idleShapes=new Set();
 function shape(index,frame,sharp){
  const k=(index*4+frame)*2+Number(sharp);
  let entry=shapes.get(k);
  if(!entry){
   const base=sharp?(detailedBody??=anatomy(athleteData)):(baseBody??=anatomy(athleteData.lod));
   const geo=sculpt(base.clone(),index,frame);
   entry={geo,users:0,key:k};shapes.set(k,entry)
  }
  idleShapes.delete(entry);
  entry.users++;return entry
 }
 function releaseShape(entry){
  if(!entry||--entry.users)return;
  idleShapes.add(entry);
  if(idleShapes.size>(mobile?2:4)){
   const first=idleShapes.values().next().value;
   idleShapes.delete(first);shapes.delete(first.key);first.geo.dispose()
  }
 }
 function bindHuman(root,body,head,arms,legs,skin,index,frame){
  // Build only the LOD that actually goes to the screen. In particular
  // the lobby never needs to sculpt both a game and portrait mesh.
  let matchShape,portraitShape;
  const rest=athleteData.b.map(p=>V(...p)),bones=[body,head,...rest.slice(2).map(()=>group(root))];
  const human=new T.SkinnedMesh(undefined,skinSurface(skin,index));
  human.bind(new T.Skeleton(bones,rest.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))),new T.Matrix4());
  human.userData.release=()=>{releaseShape(matchShape);releaseShape(portraitShape);matchShape=portraitShape=null};
  human.castShadow=human.receiveShadow=true;human.frustumCulled=false;root.add(human);
  const palm=V(),cross=V(),rotation=new T.Matrix4();
  // The thumb stays on the medial side when the palm turns from dribble to gather.
  function palmFrame(forward,facing){
   cross.crossVectors(facing,forward).normalize();
   palm.crossVectors(forward,cross).normalize();
   return rotation.makeBasis(cross,palm,forward)
  }
  const neutral=[-1,1].map(s=>palmFrame(V(.211*s,-.730,.65).normalize(),V(-.484*s,-.655,-.58)).clone().transpose());
  const dir=V(),axis=V(),rot=new T.Quaternion(),oldHand=new T.Quaternion(),stretch=new T.Matrix4();
  function link(i,a,b){
   const bone=bones[i],ratio=dir.subVectors(b,a).length()/axis.subVectors(rest[i+1],rest[i]).length();
   rot.setFromUnitVectors(axis.normalize(),dir.normalize());
   const {x,y,z}=axis,k=ratio-1;
   stretch.set(1+k*x*x,k*x*y,k*x*z,0,k*y*x,1+k*y*y,k*y*z,0,k*z*x,k*z*y,1+k*z*z,0,0,0,0,1);
   bone.matrixAutoUpdate=false;bone.matrix.makeRotationFromQuaternion(rot).multiply(stretch).setPosition(a);bone.matrixWorldNeedsUpdate=true
  }
  const update=(p,m,guardPose,dt)=>{
   // Keep the two home players at matching detail in pairs. Close-range detail in
   // the final depends on distance from the lens, never on who holds the controls.
   const closeLens=m.full&&!zoom&&!quality&&Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<(human.geometry===portraitShape?.geo?9.5:8.7);
   const sharp=m.origin||m.walkOn==='fitting'||m.walkOn==='lobby'||(m.photo?(!mobile&&!quality||p.i===0):(!m.full&&!p.team&&!quality||closeLens||m.portrait||m.demo||m.walkOn&&!quality));
   if(sharp)human.geometry=(portraitShape??=shape(index,frame,true)).geo;
   else human.geometry=(matchShape??=shape(index,frame,false)).geo;
   const phase=((m.elapsed||0)+.57*p.i+(index%4)*.313)%(12.3+.16*(index%5));
   const blink=t=>smooth01(t/.069)*smooth01((.166-t)/.084);
   human.material.userData.blink.value=sharp&&inkFaces[index]&&m.walkOn?blink(phase-2.78)+blink(phase-6.11)+blink(phase-10.62):0;
   human.material.userData.salute.value=p.cue?.salute?1:0;
   const idleEyes=sharp&&inkFaces[index]&&(m.walkOn==='lobby'||m.walkOn==='fitting');
   const glance=idleEyes?.0046*(smooth01((phase-2.81)/.14)-smooth01((phase-3.74)/.15))
    -.0033*(smooth01((phase-7.65)/.1)-smooth01((phase-8.22)/.16)):0;
   human.material.userData.expression.set(p.cue?.glance??glance,
    m.walkOn&&inkFaces[index]?(p.cue?.smile??(index>=8?.035:.026)):0);
   for(let j=0;j<2;j++){
    const i=2+j*6,l=legs[j],a=arms[j],hand=bones[i+2],w=a.hand.position;
    link(i,a.shoulder.position,a.elbow.position);link(i+1,a.elbow.position,w);
    hand.position.copy(w);
    dir.subVectors(w,a.elbow.position).normalize();
    const controlling=a.control>.01;
    const guiding=m.action||m.charge!==null||p.catchTime>.09||p.pass;
    const weapon=m.teams[p.team].gear[0],holding=weapon&&(weapon==='fist'||a.s===1);
    const fist=!controlling&&(p.cue?.fists||p.cue?.salute||guardPose>.01||p.guard||p.windup!==null||holding);
    const goal=controlling?(p.cue?.grasp ? .265 : p.cue?.salute ? .105 : guiding?.19:.12):fist?(p.cue||p.guard||p.windup!==null?1:holding?.88:guardPose):p.follow?.06:.24;
    const grip=human.material.userData.grip;
    const curl=interpolate(grip.getComponent(j),goal,dt?1-Math.exp(-dt*(fist?68:29)):1);
    grip.setComponent(j,curl);hand.scale.setScalar(.985-.031*curl);
    const prev=oldHand.copy(hand.quaternion);
    if(controlling){
     dir.copy(a.tangent).normalize();axis.copy(a.normal).normalize();
     if(Math.abs(axis.dot(dir))>.97)axis.set(-a.s*.62,.18,.45).normalize();
     hand.quaternion.setFromRotationMatrix(palmFrame(dir,axis).multiply(neutral[j]))
    }else if(fist){
     // Align the striking knuckles with the ulna, rotating into pronation
     // on extension. The cover hand stays vertical next to the chin.
     const swing=p.punch,active=swing&&swing.chain!==3&&a.s===(swing.chain===2&&m.owner!==p?-1:1);
     const roll=active?smooth01((w.z-.27)/.42):0;
     axis.set(-a.s*(1-.82*roll),-.15-roll,.13);
     if(p.cue?.salute){
      dir.set(.78,.11,.61).normalize();axis.set(.27,-.91,-.2)
     }
     hand.quaternion.setFromRotationMatrix(palmFrame(dir,axis).multiply(neutral[j]))
    }else{
     if(m.portrait&&!m.demo&&a.s<0)dir.set(.67,-.39,.62).normalize();
     if(p.jump&&!m.portrait)dir.lerp(axis.set(-a.s*.18,.97,.23),smooth01(p.jump/.12)).normalize();
     if(p.follow&&!m.portrait&&a.s===p.finish?.hand){
      const release=smooth01(p.follow/.17),finish=p.finish.type;
      const follow=V(-.09*a.s,finish==='layup'?.31:finish==='dunk'?-.61:-.93,.73).normalize();
      dir.lerp(follow,release).normalize()
     }
     if((p.follow&&a.s===p.finish?.hand||p.jump)&&!m.portrait){
      axis.set(-a.s*.22,p.jump?-.28:-.65,1);
      hand.quaternion.setFromRotationMatrix(palmFrame(dir,axis).multiply(neutral[j]))
     }else hand.quaternion.setFromUnitVectors(axis.set(a.s*.211,-.73,.65).normalize(),dir)
    }
    if(dt)hand.quaternion.slerp(prev,Math.exp(-dt*(fist||controlling?66:33)));
    if(p.finish&&p.finish.type!=='jump'&&(p.follow||p.shoot)&&!m.portrait){
     // Rotate the whole palm around the wrist, preserving the thumb side
     // and the ball roll. Don't leave the fingers pointing at the gather
     // target after the wrist is already moving away from the ball.
     const fore=dir.subVectors(w,a.elbow.position).normalize();
     const palm=axis.set(a.s*.211,-.73,.65).normalize().applyQuaternion(hand.quaternion);
     const limit=a.s===p.finish.hand?1.16:.69;
     const angle=fore.angleTo(palm);
     if(angle>limit){
      rot.setFromUnitVectors(palm,fore);
      rot.rotateTowards(oldHand.identity(),limit);
      hand.quaternion.premultiply(rot)
     }
    }
    link(i+3,l.hip,l.knee.position);link(i+4,l.knee.position,l.foot.position)
   }
  };
  update.leather=human.material.userData.leather;
  update.width=human.material.userData.width;
  return update
 }
 // A shared, mipmapped comb of fine fibres. Its alpha separates individual
 // strands near the tip of a curved lock without sorting transparent meshes.
 let fibreMat;
 function hairMaterial(){
  if(fibreMat)return fibreMat;
  const map=tex(256,512,(c,w,h)=>{
   let seed=723;
   const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let j=0;j<460;j++){
    const u=next(),x=8+240*u,x1=x+(next()-.5)*28;
    const y=h*(.015+.18*next()+.22*(2*u-1)**2);
    const v=Math.round(17+next()**2*42);
    c.lineWidth=.7+next()*2.1;c.lineCap='round';
    c.strokeStyle='rgb('+v+','+Math.round(.855*v)+','+Math.round(.798*v)+')';
    c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x-11,h*.62,x1+12,h*.33,x1,y);c.stroke()
   }
  });
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  fibreMat=new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.38,side:T.DoubleSide,roughness:.87});
  // These ribbons carry the scalp's outward normals. Lighting the reverse
  // side as a flat backface produces black wedges where two locks overlap.
  fibreMat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
    '#include <normal_fragment_begin>\n normal=normalize(vNormal);')
  };
  return fibreMat
 }
 // Tracks retain glTF's local quaternions. The match clock and the actual
 // stride phase drive sampling, including on phones rendering below 60 Hz.
 const layers=Object.fromEntries(Object.entries(courtMotion.motion).map(([name,c])=>[
  name,c.tracks.map(([id,time,values])=>[id,new T.QuaternionKeyframeTrack(name,time,values).createInterpolant()])
 ]));
 function makeMotion(){
  const offsets=[V(),V(),V(),V()],q=new T.Quaternion(),e=new T.Euler();
  let braking=1,previous=0,sign=1,move=0,slide=0;
  function add(name,u,w,mirror=1){
   if(w<.001)return;
   const seconds=cap(u,0,1)*courtMotion.motion[name].duration;
   for(const [axis,track] of layers[name]){
    e.setFromQuaternion(q.fromArray(track.evaluate(seconds)));
    // These are small additive rotations, all within 18 degrees of rest.
    const a=offsets[axis];a.x+=w*e.x;a.y+=mirror*w*e.y;a.z+=mirror*w*e.z
   }
  }
  return (dt,t,phase,run,shuffle,stop,lateral,drive,finish,reach,landing,active)=>{
   for(const v of offsets)v.setScalar(0);
   const fade=dt?1-Math.exp(-dt*23):1;
   move+=(run-move)*fade;slide+=(shuffle-slide)*fade;
   if(!active||!dt)braking=1;
   else if(stop>.16&&previous<=.16&&braking>.7){braking=0;sign=lateral>=0?1:-1}
   previous=stop;
   if(!active)return offsets;
   braking=Math.min(1,braking+dt/courtMotion.motion.Brake.duration);
   const u=phase/(2*PI)%1,free=finish||landing?0:drive?.42:1;
   add('Breathe',t/courtMotion.motion.Breathe.duration%1,(1-move)*free);
   add('Run',u,Math.max(0,move-slide)*free);
   add('Slide',u,slide*free);
   if(braking<1)add('Brake',braking,free,sign);
   if(drive)add('Cut',drive.u,drive.kind==='turn'?.48:1,drive.side<0?-1:1);
   if(finish)add('Gather',finish,1,reach);
   if(landing)add('Land',landing,1);
   return offsets
  }
 }
 function makeActor(i,cut,frame){
  const foe=i%2,female=i>=8;
  const skin=[0xe8a881,0xd08c64,0xd79b73,0xa96d4a,0xb77d5a,0xd69a76,0xac6947,0xc98b64,0xf8bd97,0xf0b490,0xe2a681,0xf3bda0][i],cloth=foe?0xd2211c:0xffb800,trim=foe?0x501216:0x141c29,edge=0xfff0ca;
  const root=group(scene),body=group(root),head=group(body,0,.704,.031),shade=shadow(1.32);
  // Reserve the map slot so batchDetails keeps the jersey independent until first pose.
  const jersey=new T.MeshStandardMaterial({color:cloth,map:new T.Texture(),roughness:.77});
  // White fabric takes team dye, while ink, panel piping and number edging retain their own color.
  jersey.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 textile=texture2D(map,vMapUv).rgb;
    float unprinted=smoothstep(.23,.83,textile.r);
    diffuseColor.rgb=mix(textile,textile*diffuseColor.rgb,unprinted);
    if(textile.r>textile.b*1.37 && textile.r>.55) diffuseColor.rgb=textile;
   `)
  };
  const top=form(body,jersey,[[-.056,.222,.158],[-.046,.225,.16],[-.018,.218,.153],[.009,.214,.149],[.033,.205,.145],[.068,.189,.136],[.104,.17,.122],[.18,.178,.126],[.254,.192,.139],[.336,.221,.155],[.405,.21,.153],[.456,.195,.137],[.494,.18,.112],[.517,.148,.103],[.528,.104,.091],[.539,.079,.083],[.542,.056,.053,.006]],52,(p,a,j)=>{
   const folds=(Math.sin(11*a+p.y*4)*.004+Math.cos(16*a-p.y*5)*.003)*(j>11?.28:1);
   p.x+=Math.sin(a)*folds;p.z+=Math.cos(a)*folds;
   if(j>=10){
    const front=Math.max(0,Math.cos(a));
    p.y-=Math.min(1,(j-9)*.25)*.058*front**2;
    if(!female)p.y+=.013*smooth01((j-11)/3)*(1-front*front);
    if(j>12)p.z+=.015*front*front
   }
   const chest=smooth01((p.y-.17)/.18);
   const waist=Math.exp(-(((p.y-.122)/.104)**2));
   p.x*=1+chest*(profiles[i][4]-1)*.48+waist*(frame===3?.093:frame===0?-.04:0);
   p.z*=1+(frame-1)*.034;
   if(female){
    p.x*=1-.072*waist+.041*smooth01((.06-p.y)/.08);
    p.z+=Math.max(0,Math.cos(a))*.023*Math.exp(-(((p.y-.305)/.093)**2))
   }
   if(j<13)p.z+=Math.cos(a)*Math.sin(17*p.y+2*Math.sin(4*a))*.004;
   p.z+=.008*Math.cos(a)*Math.pow(Math.sin(2*a),2)*chest;
   if(j<7){
    const drape=Math.sin(a*3+j*.47);
    p.y+=drape*.006;
    p.z+=Math.cos(a)*(.004*Math.sin(p.y*68+2.3*drape))
   }
  });top.castShadow=top.receiveShadow=true;
  form(body,trim,[[-.154,.143,.11],[-.117,.191,.138],[-.054,.194,.136],[.012,.183,.131]]);
  // Cloth tabs lie along the outside seam and lift slightly when running.
  const tails=[];
  for(let j=0;j<2;j++){
   const tail=group(body,.199,-.021,-.046);tails.push(tail);
   const length=.183+.038*j;
   form(tail,j?trim:cloth,[[-length,.009,.002],[-.88*length,.014,.003],[-.082,.019,.004],[0,.016,.004]],8,
    (p,a,k)=>{p.z+=.015*Math.sin(k*1.44);p.x+=.015*Math.sin(k*.7)})
  }
  // Layer tapered locks over a fitted scalp. Batch into the existing clothing skin.
  const cropped=cut===1,tied=cut===3||cut===6||cut===7,silver=cut===4;
  const hair=female?0x25181a:silver?0x292726:0x191516;
  const line=female?[0x211416,0x2b1917,0x352321,0x402a23]:silver?[0x302f2e,0x373431,0x49443e,0x3d3936]:[0x100e11,0x191619,0x201c1b,0x28201e];
  const spikes=!female&&cut===8,waves=!female&&cut===9;
  const fringe=!female&&(cut===0||cut===5||spikes||waves);
  let wave=179+i*76+cut*431;
  const jitter=()=>((wave=Math.imul(1664525,wave)+1013904223>>>0)/4294967296);
  const strand=(g,color,path,r,thin=.03)=>{
   const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)));
   const steps=female&&path.length>=5?18:silver?13:8;
   const tube=new T.TubeGeometry(curve,steps,r,6,false),pos=tube.attributes.position;
   for(let j=0;j<=steps;j++){
    const t=j/steps,a=curve.getPointAt(t),f=(1-(1-thin)*t*t)*(.82+.18*Math.sin(Math.PI*t))*(female?.2+.8*smooth01(t/.13):1);
    for(let n=0;n<=6;n++){const k=7*j+n,q=V().fromBufferAttribute(pos,k).lerp(a,1-f);pos.setXYZ(k,q.x,q.y,q.z)}
   }
   tube.computeVertexNormals();
   if(female||silver){
    const n=tube.attributes.normal;
    for(let j=0;j<=steps;j++){
     const k=7*j,v=V().fromBufferAttribute(n,k).add(V().fromBufferAttribute(n,k+6)).normalize();
     n.setXYZ(k,v.x,v.y,v.z);n.setXYZ(k+6,v.x,v.y,v.z)
    }
   }
   mesh(g,tube,color)
  };
  form(head,hair,[[-.078,.069,.084,-.036],[-.033,.083,.105,-.022],[.012,.091,.122,-.008],[.055,.096,.121,-.005],[.084,.095,.115,-.005],[.103,.09,.108,-.005],[.121,.079,.096,-.005],[.136,.061,.073,-.006],[.145,.039,.046,-.007],[.149,.001,.002,-.007]],64,(p,a,j)=>{
   const front=smooth01((Math.cos(a)+.25)/.93);
   if(j<4)p.y+=[.115,.081,.047,.017][j]*front;
   if(j<3)p.z+=front*[.059,.027,.002][j];
   if(female){
    const a0=Math.abs(Math.sin(a)),peak=.009*Math.sin(a0*3.5)-.01*a0**2;
    if(j<=3)p.y+=front*(.015+peak)*(1-j*.24);
    p.x*=1.02;p.y+=.006*smooth01((p.y-.083)/.052);
   }
   if(female&&j<4){
    // Leave the pinna exposed. The shell used to cut through its folds.
    const temple=Math.exp(-(((Math.cos(a)-.015)/.38)**2));
    p.y+=temple*[.056,.033,.011,.002][j];
    if(tied){
     const nape=smooth01((.1-Math.cos(a))/.69);
     p.y+=nape*[.013,.006,0,0][j];
     p.z+=nape*[.031,.015,.003,0][j];
     p.x*=1-nape*[.154,.06,.017,0][j]
    }
    p.x*=1-temple*[.17,.13,.082,.008][j]
   }
   if(!female&&j<=3){
    // Taper through the occipital curve into the nape. Terminate within
    // the neck at the centre and rise around the ears.
    const side=Math.abs(Math.sin(a)),rear=1-front;
    p.z+=rear*[.032,.008,.001,0][j];
    p.x*=1-rear*[.128,.071,.038,0][j];
    const edge=.002*Math.sin(17*a)+.0018*Math.sin(31*a+.4);
    const ear=Math.exp(-(((Math.cos(a)-.04)/.39)**2));
    p.y+=rear*(.005+.007*side**3+.029*ear+.36*edge)*[1,.39,.08,0][j];
    if(fringe){
     const split=Math.exp(-(((Math.sin(a)+.23)/.28)**2));
     p.y+=front*(.009+.012*split+edge+(spikes?.016:0))*[1,.73,.4,.24][j];
    }
   }
   const t=smooth01((p.y-.055)/.097);
   if(cropped||spikes){p.x*=.962;p.y-=t*.012;p.z*=.987}
   if(fringe&&j<5)p.x*=.965;
   if(j>1&&j<9){
    const angle=a+t*(cut===2?-.66:.54);
    const ridge=(Math.cos(29*angle)+.52*Math.sin(11*angle))*(cropped?.00044:.0017);
    p.x+=ridge*Math.sin(a);p.z+=ridge*Math.cos(a);
    p.y+=t*(.0024*Math.sin(8*angle)+ridge)
   }
  });
  for(const sign of [-1,1]){
   if(female){
    strand(head,hair,[[sign*.077,.067,.061],[sign*.084,.037,.055],[sign*.082,.008,.044]],.009,.085);
   }
   else for(let j=0;j<4;j++){
    const n=j*.006;
    strand(head,hair,[[sign*.074,.069,.057-n],[sign*.084,.035,.06-n],[sign*.08,.013,.056-n],[sign*.076,-.006+.005*jitter(),.046-n]],.007,.035)
   }
  }
  if(fringe){
   // Broad, curved locks follow the scalp, narrowing and separating at the
   // fringe. Build one indexed surface for all layers, including the flyaways.
   const xyz=[],norm=[],rgb=[],uv=[],idx=[];
   const lock=(centre,width,from,to,lift,lean,tip,steps,cols)=>{
    const phase=6.28*jitter(),tint=.78+.62*jitter(),flip=jitter()<.5;
    for(let k=0;k<=steps;k++){
     const t=k/steps,arc=Math.sin(t*PI),end=smooth01((t-.47)/.53);
     const a=from+(to-from)*t;
     const sweep=lean*arc+tip*end+(waves?.106:.041)*Math.sin((waves?3.4:2)*PI*t+phase);
     const lifted=spikes&&to>1;
     const spread=width*(.82+.19*arc)*(1-(lifted?.94:.84)*end**1.55);
     for(let j=0;j<=cols;j++){
      const s=2*j/cols-1,angle=centre+s*spread+sweep;
      // Keep the swept locks short of the pole. Crossing it folds the strip
      // back on itself, exposing a lit underside above the ear.
      const w=Math.abs(angle)<=1.03?angle:Math.sign(angle)*(1.03+.34*Math.tanh((Math.abs(angle)-1.03)/.34));
      const groove=Math.sin(7*s+phase+.85*t),h=1-s*s;
      const r=lift*(.28+.72*arc)*(.36+.64*h)+.00052*groove;
      const theta=a-.075*s*s*t,cs=Math.cos(w);
      const dir=V(Math.sin(w),cs*Math.cos(theta),cs*Math.sin(theta));
      const height=waves?.008*Math.cos(t*12+phase)*arc:0;
      let x=((spikes?.093:.098)+r)*dir.x;
      let y=.032+((spikes?.112:.12)+r+height)*dir.y;
      let z=-.005+(.132+r+height)*dir.z;
      const n=V(Math.cos(w),-Math.sin(w)*Math.cos(theta),-Math.sin(w)*Math.sin(theta));
      n.multiplyScalar(.3*s+.041*groove).add(dir);
      if(lifted){
       // Grow from the forehead upward. The previous forward strip folded
       // back over itself and lit its underside at the tips.
       const side=Math.abs(Math.sin(w)),length=.98-.45*side*side;
       const root=.048-.023*side+.003*Math.sin(phase);
       const rise=.112+.014*Math.cos(phase)+.007*h;
       x=(.084+.009*arc)*Math.sin(w)+(.011*Math.sin(phase)+.009)*t*t;
       y=root+t*rise*length;
       z=-.006+(.12+.012*arc+.005*groove*arc+.009*t*t*Math.cos(phase)-.036*t*t)*cs;
       n.set(Math.sin(w)+s*.14,.24+.65*t,cs*(1.-.36*t))
      }
      n.normalize();
      const light=tint*(.52+.54*h+.16*groove+.32*arc+.15*t);
      const b=xyz.length/3,e=b+cols+1;
      xyz.push(x,y,z);norm.push(n.x,n.y,n.z);
      rgb.push(light,light,light);uv.push(flip?1-j/cols:j/cols,t);
      if(j<cols&&k<steps)idx.push(b,e,b+1,b+1,e,e+1)
     }
    }
   };
   for(let j=-12;j<=12;j++){
    const u=j/12,w=1.32*u+.052*(jitter()-.5),part=Math.exp(-(((w+.23)/.22)**2));
    const fall=cut===0?1.25+.064*(jitter()-.5):
     (spikes?1.188:waves?1.54:1.455)-(spikes?0:.231)*part+.164*(jitter()-.5)+.18*u*u;
    const drift=spikes?-.06*w:w<-.23?-.21:.29;
    lock(w,.188+jitter()*.075,-.92,fall,(waves?.013:.006)+.007*jitter(),drift,drift*.5+.11*(jitter()-.5),16,6);
    // Sparse, staggered tips break up the hairline without hiding either eye.
    if(cut!==0&&Math.abs(u)<.91&&j%3!==0)lock(w+.033,.044+.038*jitter(),.43,fall+.041+.116*jitter(),
     .012,.72*drift,-.04+.145*(jitter()-.5),9,4)
   }
   for(let j=-9;j<=9;j++){
    const w=j*.131;
    lock(w,.14+.068*jitter(),-1.21,.56+.43*jitter(),(spikes?.015:.009)+.012*jitter(),
     -.13+.18*jitter(),.16+.12*jitter(),12,6)
   }
   // Short layers blend the temples and back, following the head as it turns.
   for(let j=0;j<48;j++){
    const angle=1.1+j*(2*PI-2.2)/47;
    const side=Math.abs(Math.sin(angle)),ear=Math.exp(-(((Math.cos(angle)-.04)/.45)**2));
    const endY=-.059+.025*side+.032*ear+.011*(jitter()-.5);
    for(let k=0;k<=7;k++){
     const t=k/7,y=.095+(endY-.095)*t;
     for(let n=0;n<=3;n++){
      const u=n/3,a=angle+(u-.5)*(.27-.085*t)+.17*(1-t);
      const radius=1-.13*(1-t)**3-.168*t**4+(spikes?-.05:0);
      const x=.095*radius*Math.sin(a),z=-.011+.126*radius*Math.cos(a);
      const b=xyz.length/3;
      xyz.push(x,y,z);norm.push(Math.sin(a),.31-.4*t,Math.cos(a));
      const tint=.65+.31*t+.16*Math.cos(angle*39);
      rgb.push(tint,tint,tint);uv.push(u,t);
      if(n<3&&k<7)idx.push(b,b+4,b+1,b+1,b+4,b+5)
     }
    }
   }
   const locks=new T.BufferGeometry();
   for(const [key,data] of [['position',xyz],['normal',norm],['color',rgb]])locks.setAttribute(key,new T.Float32BufferAttribute(data,3));
   locks.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   locks.setIndex(idx);mesh(head,locks,hairMaterial())
  }
  if(!female&&(cut===2||silver)){
   for(let j=0;j<26;j++){
    const t=j/25,x=(t-.5)*.165,side=t<.37?-1:1;
    const bend=silver?.023*(1-.63*Math.abs(2*t-1))+.004*Math.sin(t*9.):side*.031;
    strand(head,line[j%4],[[x,.058,.085],[x,.089,.105-.043*Math.abs(2*t-1)],[x+bend*.7,.144+.011*jitter()-.052*(2*t-1)**2,.043],[x+bend,.129-.055*(2*t-1)**2,-.052],[x*.94,.057,-.1+.031*Math.abs(2*t-1)]],.009+.004*jitter())
   }
   if(silver)for(const sign of [-1,1])for(let j=0;j<8;j++){
    const d=j*.003;
    strand(head,j%3===0?0x756e65:0x4d4946,[[sign*(.071-d),.068,.081],[sign*(.086-d*.52),.08,.056+1.4*d],[sign*.092,.067,.021+d],[sign*.087,.02,.016+d ]],.0017)
   }
   if(!silver)for(let j=0;j<6;j++)strand(head,line[j%4],[[-.011,.112,.081],[.025,.117,.103],[.064,.085,.096],[.081,.011+.01*j,.054]],.009)
  }
  const bun=(x,y,z,r)=>{
   oval(head,hair,x,y,z,r,r*.92,r*.96);
   for(let j=0;j<9;j++){
    const t=j*.698;
    strand(head,line[j%4],[[x,y-r,z],[x+r*Math.cos(t),y-.012,z+r*Math.sin(t)],[x+.84*r*Math.cos(t+.6),y+.59*r,z+.84*r*Math.sin(t+.6)],[x,y+r,z]],r*.22)
   }
   tube(head,cloth,V(x,y-r*.72,z+.014),V(x,y-r*.45,z+.011),r*.89,r*.94)
  };
  if(!female&&tied)for(let j=-7;j<=7;j++){
   const u=j/7;
   strand(head,line[(j+7)%3],[[u*.081,.054,.084],[u*.079,.114-.035*u*u,.092-.036*u*u],[u*.074,.143-.034*u*u,.021],[u*.069,.133-.026*u*u,-.051],[u*.038,.093,-.101]],.009)
  }
  if(female&&!cropped){
   // Two swept banks of hair follow the skull from a soft part at the forehead.
   // These and the loose locks are batched into the animated head surface.
   const part=cut===2?-.024:cut===6?-.017:0;
   for(const sign of [-1,1]){
    // Each side of the part is a continuous combed surface. Fine ridges
    // follow the sweep and share normals, without stacked open tube ends.
    const xyz=[],idx=[],color=[],cols=30,rows=44;
    const baseTint=new T.Color(0x2c1a18);
    for(let j=0;j<=rows;j++){
     const u=j/rows,fringe=cut===5?.021:0;
     const curl=Math.sin(1.57*u),rise=.055+.10*curl-fringe*(1-u);
     const split=part+.006*Math.sin(5*u)-.003;
     const curve=new T.CatmullRomCurve3([
      [split-.003*sign,rise+.001,.097-.10*u*u],
      [split+.014*sign,rise+.006,.119-.123*u*u],
      [split+.038*sign,rise+.009-.008*u,.116-.15*u*u],
      [sign*(.069+.014*u-.03*u*u),.049+.079*curl-fringe,.091-.156*u*u],
      [sign*(.087+.009*u-.049*u*u),.023+.076*curl,.053-.157*u*u],
      [sign*(.077-.038*u),.001+.085*curl,-.048-.064*u],
      [sign*.013,tied?.069:-.04,-.11]
     ].map(p=>V(...p)));
     for(let k=0;k<=cols;k++){
      const t=k/cols,q=curve.getPoint(t);
      const phase=u*59+Math.sin(8*t+6*u)*.6,g=Math.sin(phase)+.33*Math.cos(1.9*phase);
      const r=.00043*g*Math.sin(Math.PI*t);
      if(t<.79){
       const edge=(1.-smooth01(u/.17))*Math.sin(t*4.);
       q.y+=edge*(.0025*Math.sin(t*22.+sign)+.00083*Math.cos(t*58.+u*21.))
      }
      q.x+=r*sign*t;q.y+=r*(1-t);q.z+=r*(1-u);
      xyz.push(q.x,q.y,q.z);
      const sheen=Math.exp(-(((t-.34+.11*u)/.091)**2));
      // Break up the smooth highlight into bands which follow the curved part.
      const fibre=.13*Math.sin(103*u+1.7*Math.cos(5*t))+.09*Math.cos(63*u-4*t);
      const light=(.96+.15*g+fibre+sheen*(.54+fibre))*(.79+.21*smooth01(u/.14));
      color.push(baseTint.r*light,baseTint.g*light,baseTint.b*light);
      const a=j*(cols+1)+k,b=a+cols+1;
      if(j<rows&&k<cols)idx.push(...(sign>0?[a,a+1,b,a+1,b+1,b]:[a,b,a+1,b,b+1,a+1]))
     }
    }
    // Follow the comb across the part, tapering short wisps over the
    // hairline and around the ear without painting lines down the cheek.
    for(let j=0;j<19;j++){
     const k=2+j,v=.003+.106*jitter(),tips=[];
     const reach=j<13?.004+.009*jitter():.004*jitter();
     for(let n=0;n<=4;n++){
      const t=n/4,ix=3*((cols+1)*Math.round((1-t)*rows*v)+k+n-2);
      const a=xyz[ix],b=xyz[ix+1],c=xyz[ix+2],f=k/cols;
      tips.push([a+.0035*sign*f,b-t*t*reach+.0015*(1-t),c+.0026-.0022*f+.001*Math.sin(3*t)])
     }
     strand(head,line[j%4],tips,.00054+.00072*jitter(),.013)
    }
    const sweep=new T.BufferGeometry();
    sweep.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    sweep.setAttribute('color',new T.Float32BufferAttribute(color,3));
    sweep.setIndex(idx);sweep.computeVertexNormals();mesh(head,sweep,hair);
    // Tuck a narrow fan into the temple. Keep the eyes, cheek and
    // ear clear in profile, including on the lowest mobile tier.
    for(let j=0;j<4;j++){
     const f=.002*j;
     strand(head,line[j],[[sign*.049,.094,.084],[sign*(.064+f),.063,.088],
       [sign*(.078+f),.034+f,.066-f],[sign*(.084+f),.017+f,.036],
       [sign*.08,.018,-.022]],.0052-j*.00092,.06)
    }
    if(cut===2||cut===5||cut===4)for(let j=0;j<6;j++){
     const u=j/5,r=jitter()*.014;
     strand(head,line[j%3],[[.072*sign,.059,-.031],[.091*sign,.01,-.028-u*.061],
       [.09*sign,-.062,-.042-u*.051],[.082*sign,-.117-r,-.034-.045*u],
       [sign*(.097+.024*u),cut===5?-.14-r:-.214-r,-.056-u*.05]],.011+.002*r,.045)
    }
   }
   if(cut===2){
    for(let j=0;j<3;j++){
     const x=.078+.002*j,y=.038-.009*j,z=.091-.005*j;
     const petal=oval(head,0xffce75,x,y,z,.0035,.008,.003);
     petal.rotation.z=.86+.22*j
    }
   }
  }
  if(cut===3)bun(0,.147,-.097,.065);
  if(cut===7)for(const s of [-1,1])bun(s*.096,.105,-.067,.055);
  let pony;
  if(cut===6){
   pony=group(head,0,.105,-.105);
   tube(head,cloth,V(0,.092,-.098),V(0,.121,-.139),.038,.033);
   tube(head,0xffdf88,V(0,.114,-.128),V(0,.118,-.133),.036,.035);
   // Thick inner mass and finer flyaways share one draw. Twist the locks
   // through the arc so the silhouette stays soft in profile as well as front-on.
   for(let j=0;j<16;j++){
    const a=j*2.40,outer=j>=9,r=outer?.035:.026*Math.sqrt(j/8);
    const x=r*Math.cos(a),y=r*Math.sin(a),roll=.63+.51*jitter();
    const dx=r*Math.cos(a+roll),dy=r*Math.sin(a+roll);
    const end=-.386+.062*jitter()+(outer?.032:0);
    const curl=(jitter()-.5)*.036;
    strand(pony,line[outer?j%4:j%3],[[x*.55,y*.35,0],[x*.78,.025+y*.75,-.055],
      [x*1.19,.026+y,-.105],[x+.31*dx,-.05,-.163+y],[dx*1.13+.009,-.156,-.177+dy],
      [dx*.9+.032,-.257,-.196+dy*1.23],[dx+.027+curl,end,-.247+dy+curl]],
      outer?.0028+.003*jitter():.023+.005*jitter(),outer?.034:.016)
   }
   batchDetails(pony)
  }
  const ribbons=[];
  if(cut===0){
   const wrap=(p,a)=>{
    p.y+=.004*Math.cos(a*2+.3)+.004*Math.sin(a);
    p.z*=1.071;p.x*=1.034
   };
   form(head,cloth,[[.024,.097,.123,-.005],[.028,.099,.124,-.005],[.042,.1,.125,-.005],[.053,.101,.126,-.005],[.059,.099,.124,-.006]],40,wrap);
   form(head,trim,[[.028,.1,.125,-.005],[.03,.1,.125,-.005]],40,wrap);
   for(let s of [-1,1]){
    const g=group(head,0,.044,-.123);
    form(g,cloth,[[0,.015,.004],[.08,.018,.004],[.173,.013,.003],[s<0?.242:.302,.011,.003]],5,(p,a,j)=>{p.z+=Math.sin(p.y*22+s)*.016;p.x+=s*p.y*.22});
    ribbons.push(g)
   }
  }
  const legs=[],arms=[];
  for(let s of [-1,1]){
   const foot=group(root);
   // Layered gum sole, reinforced toe, collar and crossed cotton laces.
   const rubber=0x392c22,canvas=foe?0x5e231e:0x242932,lace=0xcdbd9e;
   const shoeShape=(v,angle,j)=>{
    const toe=smooth01((v.z-.08)/.135);
    v.y+=.017*toe*toe;v.x+=s*(.005-.012*toe);
    v.x*=1+.078*toe-.11*Math.exp(-(((v.z-.022)/.049)**2))
   };
   form(foot,rubber,[[-.096,.02,.095,.052],[-.093,.068,.155,.06],[-.081,.07,.159,.06]],16,shoeShape);
   form(foot,0xbfa886,[[-.082,.07,.159,.06],[-.073,.071,.16,.06],[-.054,.07,.158,.06]],16,shoeShape);
   form(foot,canvas,[[-.056,.07,.157,.06],[-.029,.068,.15,.055],[-.006,.065,.135,.045],[.009,.064,.111,.023],[.042,.064,.08,.003],[.083,.062,.068,-.006],[.094,.049,.057,-.006]],16,shoeShape);
   form(foot,0x493626,[[.073,.064,.068,-.006],[.085,.063,.066,-.006],[.089,.058,.062,-.006]],12);
   for(let j=0;j<4;j++)for(const f of [-1,1]){
    const a=.062+j*.021,y=.056-j*.014;
    tube(foot,lace,V(f*.033,y-.006,a),V(-f*.032,y-.018,a+.022),.0034)
   }
   for(const f of [-1,1]){
    const x=.059*f+.003*s;
    box(foot,0x624436,x,-.021,.004,.012,.047,.082).rotation.x=.42;
    box(foot,0xb89463,x+.006*f,-.018,.012,.004,.004,.096).rotation.x=.42
   }
   const tights=s===1?0x171a24:skin;
   const hem=.647;
   const thigh=form(root,trim,[[0,.081,.105],[.11,.097,.116],[.23,.118,.137],
    [.33,.119,.138],[.45,.116,.13],[.55,.113,.129],[.559,.113,.129],
    [.578,.114,.13],[.586,.114,.13],[hem,.111,.127],[hem,.09,.102]],32,(p,a,j)=>{
    if(j===10)return;
    const v=.0034*Math.sin(a*8+p.y*6)+.0025*Math.cos(a*6-p.y*3);
    p.x+=v*Math.sin(a);p.z+=v*Math.cos(a);
    p.y-=.032*smooth01((p.y-.22)/.31)*Math.max(0,s*Math.sin(a))**6
   });
   const tc=[],at=thigh.geometry.attributes.position;
   for(let j=0;j<at.count;j++){
    const row=Math.floor(j/33),out=s*at.getX(j)>.087&&Math.abs(at.getZ(j))<.025;
    const color=row===10?tights:out||row===6||row===7?cloth:trim;
    tc.push(...new T.Color(color).toArray())
   }
   thigh.geometry.setAttribute('color',new T.Float32BufferAttribute(tc,3));
   const knee=group(root);
   const sock=tube(root,white,V(),up,.063,.049),ankle=tube(root,trim,V(),up,.064,.062);
   thigh.limb=.463;thigh.geometry.translate(0,-.5,0);legs.push({s,hip:V(),thigh,foot,knee,sock,ankle});
   const shoulder=group(root);
   // A small inset closes the underarm, leaving the skinned deltoid exposed.
   oval(shoulder,skin,-s*.019,-.026,0,.049,.055,.046);
   const wrist=tube(root,s===1?trim:white,V(),up,.042,.034),band=tube(root,cloth,V(),up,.043,.041);
   arms.push({s,shoulder,wrist,band,elbow:group(root),hand:group(root),normal:V(),tangent:V(),control:0})
  }
  for(let piece of [head,body,...tails,...legs.map(l=>l.foot)])batchDetails(piece);
  const kit=skinActor(root,cloth,foe),rig=bindHuman(root,body,head,arms,legs,skin,i,frame);
  const gear=dress(root,body,legs,arms);
  // Analytic two-link IK. Project the previous bend onto the new limb
  // plane near singularities. Preserve the target for a ball grip or a
  // planted ankle even when the original animation exceeds natural reach.
  function hinge(l,a,b,hint,upper,lower,dt){
   const axis=V().subVectors(b,a),distance=axis.length();
   if(distance<1e-6)axis.set(0,-1,0);else axis.multiplyScalar(1/distance);
   const bend=hint.addScaledVector(axis,-hint.dot(axis));
   const prev=l.pole??=V();
   prev.addScaledVector(axis,-prev.dot(axis));
   if(dt&&prev.lengthSq()>.0001){
    const influence=smooth01(bend.length()/.24)*(1-Math.exp(-dt*51));
    bend.normalize().lerp(prev.normalize(),1-influence)
   }
   if(bend.lengthSq()<.00001){
    bend.set(0,0,1);
    if(Math.abs(axis.z)>.9)bend.set(l.s,0,0);
    bend.addScaledVector(axis,-bend.dot(axis))
   }
   prev.copy(bend.normalize());
   const len=cap(distance,Math.abs(upper-lower)+.001,upper+lower-.0008);
   const along=(len*len+upper*upper-lower*lower)/(2*len);
   return V().lerpVectors(a,b,along/len).addScaledVector(prev,Math.sqrt(Math.max(0,upper*upper-along*along)))
  }
  const sampleMotion=makeMotion();
  // Blend pose targets in local space. Keep physics and contact timing independent of FPS.
  let printed=null;
  let lastCut=0,previous=null,lastFrame=0,lastHip=0,fightPose=0;
  const lean=V(),velocity=V(),brake=V(),ballLocal=V();
  const passAim=V(),reachAim=V(),stepDelta=V();
  // 30 Hz CMU FK samples in pelvis space. Phase follows the simulation,
  // so changing frame rate never moves a shot release or a ball contact.
  const capture=new Float32Array(15);
  function readCapture(name,u){
   const rows=courtMotion.handles[name],q=cap(u,0,1)*(rows.length-1);
   const k=Math.min(rows.length-2,Math.floor(q)),f=q-k;
   for(let i=0;i<15;i++)capture[i]=.001*(rows[k][i]*(1-f)+rows[k+1][i]*f);
   return Math.sin(PI*cap(u,0,1))**2
  }
  let lastX=0,lastZ=0,lastAngle=0,stance=1,oldPortrait=false;
  // Limit a change of pose in metres per second, independently of render FPS.
  function approach(target,from,dt,limit){
   if(!dt)return;
   stepDelta.subVectors(target,from);
   if(stepDelta.lengthSq()>limit*limit*dt*dt)target.copy(from).addScaledVector(stepDelta.normalize(),limit*dt)
  }
  function pose(p,m){
   const delta=m.elapsed-lastFrame;
   const reset=lastCut!==m.cut||previous!==p||oldPortrait!==!!m.portrait||delta<0||delta>=.15||Math.hypot(lastX-p.x,lastZ-p.z)>1.15;
   lastCut=m.cut;oldPortrait=!!m.portrait;
   // A pause or high-refresh frame can render the same physics tick twice.
   if(!delta&&!reset&&!m.portrait&&!m.walkOn)return;
   const dt=reset?0:Math.max(0,delta),blend=dt?Math.exp(-dt*27):0;
   previous=p;lastFrame=m.elapsed;lastX=p.x;lastZ=p.z;
   let t=m.elapsed,run=Math.min(1,Math.hypot(p.vx,p.vz)/3.5)*(p.shoot?0:1),air=p.lift,balling=m.owner===p,def=!m.yard&&p.team!==m.team;
   const ph=p.phase,low=balling&&m.charge!==null,upshot=p.shoot>0;
   const pose=p.cue,drive=p.footwork;
   const weight=drive?Math.sin(PI*drive.u):0;
   const plantLoad=low&&m.pullup?smooth01(m.charge/.12):m.action?.p===p&&m.action.pullup?Math.sin(PI*cap(m.action.t/.165,0,1)):0;
   const braceDunk=m.action?.guard===p&&!p.jump&&!p.down&&!p.stun&&!p.punch&&dist(m.action.p,p)<1.1?
    smooth01((m.action.t/m.action.len-.27)/.40):0;
   const dribbling=balling&&!low&&!m.action&&!m.portrait,side=p.beat<.5?p.side:p.oldSide;
   const moveFactor=low?.24:p.jump?.55:1;
   run*=moveFactor;
   const advancing=dribbling&&!drive&&!p.punch&&!pose&&!p.guard&&!p.jump&&!p.pass?(p.travel||0):0;
   const braking=advancing*smooth01((p.cutBeat-.014)/.13);
   const crossDrive=drive?.kind==='cross';
   // The outside shoe takes the weight before the hips go the other way.
   const sell=crossDrive?Math.sin(PI*cap(drive.u/.43,0,1)):0;
   const burst=crossDrive?Math.sin(PI*cap((drive.u-.31)/.69,0,1)):0;
   const crossover=dribbling&&p.side!==p.oldSide;
   const bouncePhase=(p.beat+.5)%1;
   const exchange=smooth01(((crossDrive?drive.u:bouncePhase)-.27)/.46);
   const split=dribbling&&p.handle==='split'?smooth01(bouncePhase/.335)*smooth01((1-bouncePhase)/.244):0;
   const scissor=split*p.side;
   const plant=dribbling&&p.handle==='step'?smooth01((bouncePhase-.415)/.30):0;
   const thread=dribbling&&p.stepTime>0?(1-advancing)*Math.max(plant,smooth01((.46-p.stepTime)/.145))*smooth01(p.stepTime/.193):0;
   const feint=dribbling&&p.handle==='inside'?Math.sin(2*PI*bouncePhase)*Math.sin(PI*bouncePhase):0;
   const recoil=dribbling?.5+.5*Math.cos((p.beat-.13)*2*PI):0;
   const shift=dribbling&&p.side!==p.oldSide?1-Math.abs(p.sideMix):0;
   const pauseBeat=dribbling?p.hesitate:0;
   const shot=m.action?.p===p?m.action:null,progress=shot?shot.t/shot.len:0;
   const reach=p.finish?.hand??-1,finish=p.finish?.type;
   const closeShot=!!p.finish&&(upshot||p.follow)&&finish!=='jump',lay=closeShot&&finish==='layup',slam=closeShot&&!lay;
   const landing=p.landing&&!m.portrait?cap(1-p.landing/.215,0,1):0;
   const land=smooth01(landing/.32)*(1-smooth01((landing-.32)/.68));
   // Start the shoulder turn just before the fake. The ball crosses the
   // centre line while the planted foot still points toward the basket.
   const showBall=shot?.jelly?smooth01((progress-.255)/.258)*(1-smooth01((progress-.56)/.237)):0;
   const descent=upshot&&!shot&&p.finish?smooth01(1-p.shoot/p.finish.descent):0;
   const flyPass=m.fly?.type==='pass'?m.fly:null;
   const sending=flyPass?.from===p,receiving=flyPass?.target===p;
   const passLoad=sending?flyPass.load:0;
   const passOut=passLoad?smooth01(flyPass.t/passLoad):0;
   const passBack=p.pass?smooth01(p.pass/.16):0;
   const ready=receiving?smooth01(1-(flyPass.len-flyPass.t)/.235):0;
   const catchGrip=balling&&p.catchTime?smooth01(p.catchTime/.136):0;
   const contest=p.jump?smooth01((.68-p.jump)/.16)*smooth01(p.jump/.19):0;
   const swipe=p.swipe?Math.sin(PI*smooth01((.32-p.swipe)/.32)):0;
   const high=shot?smooth01((progress-.12)/.68):p.follow?smooth01(p.follow/.32):0;
   const coil=low?smooth01(m.charge/.2):shot?(1-smooth01((progress-.22)/.34))*(closeShot?smooth01(progress/.19):1):0;
   const co=Math.cos(p.angle),si=Math.sin(p.angle),stride=Math.max(5,Math.hypot(p.vx,p.vz)),dx=(p.vx*co-p.vz*si)/stride,dz=(p.vx*si+p.vz*co)/stride;
   const scale=m.scale(p),build=m.uniform?.[p.i]?.build||1;
   const bx=(m.ball.x-p.x)/scale,bz=(m.ball.z-p.z)/scale;
   ballLocal.set((bx*co-bz*si)/build,(m.ball.y-air)/scale,bx*si+bz*co);
   rig.leather.set(ballLocal.x,ballLocal.y,ballLocal.z,!m.hideBall&&(pose?.grasp||((advancing||crossDrive)&&ballLocal.y>.42)) ? .148/scale : 0);
   rig.width.value=build;
   if(flyPass)passAim.set(flyPass.dx*co-flyPass.dz*si,0,flyPass.dx*si+flyPass.dz*co);
   // Brake into the last stride. Use world velocity so turning to track the
   // ball without moving does not trigger a fake change of direction.
   const vx=p.vx*moveFactor,vz=p.vz*moveFactor;
   if(!dt){velocity.set(vx,0,vz);brake.set(0,0,0);for(const l of legs)l.brace=l.plant=l.takeoff=null}
   brake.multiplyScalar(Math.exp(-dt*12));
   if(dt&&!p.shoot&&!p.dash&&!p.punch&&!p.down&&!p.stun){
    const tx=velocity.x-vx,tz=velocity.z-vz;
    if(tx*velocity.x+tz*velocity.z>0){
     brake.x+=tx*.18;brake.z+=tz*.18;brake.clampLength(0,1)
    }
   }
   velocity.set(vx,0,vz);
   const lateral=brake.x*co-brake.z*si,forward=brake.x*si+brake.z*co,stop=brake.length();
   const loadLeg=cap(lateral*1.65,-1,1);
   const shuffle=def&&!p.jump&&!p.shoot&&!p.down&&!p.punch?run*smooth01((Math.abs(dx)-.17)/.6):0;
   const gather=shot?smooth01(progress/.31):0;
   // Hysteresis avoids swapping the contest arm at every centre-line crossing.
   if(reset||Math.abs(ballLocal.x)>.115)stance=ballLocal.x>=0?1:-1;
   const point=stance;
   const press=def&&!p.down&&!p.stun&&!p.punch&&!p.guard&&!m.portrait?1-smooth01((Math.hypot(bx,bz)-.85)/2.25):0;
   root.position.set(p.x,air,p.z);root.rotation.y=p.angle;shade.position.set(p.x,.012,p.z);shade.material.opacity=1-air*.55;
   const punch=p.punch,form=punch?.form,hook=form?form==='hook':punch?.chain===2;
   const kick=form?['sweep','kick','round','spin','knee','vault','stomp'].includes(form):punch?.chain===3;
   const jab=punch&&(form?form==='jab':punch.chain===1);
   const strike=punch?cap(punch.t/punch.delay,0,1):0;
   const back=punch?smooth01((punch.t-punch.delay)/(punch.len-punch.delay)):0;
   const ext=smooth01(kick?(strike-.36)/.64:strike)*(1-back);
   // Lion roar. Compress over the support leg, drive the lead palm
   // on foot contact and recover to guard before returning to locomotion.
   const roar=punch?.tech==='lion';
   const breath=roar?smooth01(strike/.52)*(1-smooth01((strike-.52)/.4)):0;
   const issue=roar?smooth01((strike-.49)/.51)*(1-smooth01((back-.10)/.82)):0;
   const chamber=Math.sin(PI*strike)+.53*Math.sin(PI*back);
   const tuck=kick?smooth01(strike/.55)*(1-smooth01((back-.46)/.54)):0;
   const fightTarget=punch||p.windup!==null?1:(!m.portrait&&!p.down&&!p.stun&&!p.shoot&&!balling&&!p.dash&&p.combo&&t-p.lastHit<.37?1:0);
   fightPose=interpolate(fightTarget,fightPose,blend?(fightTarget?Math.exp(-delta*54):Math.exp(-delta*16)):0);
   const recoilHit=p.contact&&!p.down&&!m.portrait?Math.sin(PI*p.contact/p.contactDuration):0;
   const down=p.down?Math.min(1,(p.fallTime-p.down)*6.8,p.down*5.7):0;
   const tilt=smooth01(down)*1.53,load=p.windup===null?0:Math.min(1,p.windup/.4);
   const yawDelta=lastAngle-p.angle;lastAngle=p.angle;
   const pivotTurn=dt&&Math.abs(Math.sin(yawDelta))>.004&&(!punch||punch.tech)&&!p.spin&&!down&&!p.shoot;
   root.rotation.order='YXZ';root.rotation.x=-tilt;
   root.rotation.y+=p.spin?p.spin*15:kick&&!balling?-.22*ext:0;
   // Turn the hips over the planted leg. Keep the live dribble in world space.
   if(form==='spin'&&!balling)root.rotation.y+=2*PI*smooth01(strike);
   root.scale.setScalar(scale);root.scale.x*=build;root.position.y+=down*.117;
   let hip=m.portrait?1.005+.005*Math.sin(t*2.53):.964+.009*Math.sin(t*3.5)-run*.038+run*.023*Math.cos(2*ph)-(def?.089:0)-coil*.122-.049*recoil+high*.047-(p.dash?.083:0)-load*.056;
   const transfer=dribbling?(1-run*.66):0;
   const loadSide=dribbling?p.sideMix*(.93-.18*shift):0;
   if(dribbling)hip+=.082*pauseBeat-.065-.061*shift-.023*recoil;
   hip-=.085*plantLoad+.184*braceDunk;
   if(drive)hip-=weight*(drive.kind==='cross'?.076:drive.kind==='turn'?.045:.025);
   const fakeUp=drive?.kind==='hesi'?smooth01(drive.u/.29)*smooth01((.61-drive.u)/.24):0;
   const crouch=punch?.tech==='frog'?smooth01(strike/.46)*(1-smooth01((strike-.51)/.49)):0;
   hip+=.139*fakeUp-(p.box?.139:0)-.246*crouch;
   if(shot?.layup&&!shot.touch&&progress<.445)hip+=.055*Math.sin(4*PI*progress/.89)-.075*smooth01(progress/.445);
   hip-=.068*split+.042*thread+.046*Math.abs(feint);
   hip-=land*.149+(p.guard?.116:0)+(punch?(.097*chamber+.062*ext):0);
   hip-=.094*stop+.036*shuffle+.045*press+.063*swipe;
   if(p.jump)hip-=.055*(1-contest);
   if(form==='shoulder'||form==='sweep'||form==='stomp')hip-=.093*ext;
   if(form==='upper'||form==='fake')hip+=.084*ext-.048*chamber;
   if(pose)hip=(pose.hip??.952)+.008*Math.sin(t*2.62+p.i);
   if(advancing)hip=interpolate(hip,.914+.022*Math.cos(2*ph)-.028*recoil-.063*shift-.05*p.pressure-.074*braking,advancing);
   if(crossDrive)hip=interpolate(hip,.873-.095*sell-.097*weight+.038*burst,smooth01(weight/.5));
   hip+=(lastHip-hip)*blend;lastHip=hip;
   body.position.set(-run*.024*Math.cos(ph),hip,0);body.rotation.x=(m.portrait?.01:m.walkOn==='lobby'?.117:balling?.218:.158)+run*dz*.23+(low?.23:0)+(p.stun?.41:0)+(p.dash?.32:0)-(upshot?.18:0);body.rotation.z=-dx*.16;
   body.rotation.y=run*.19*Math.sin(ph-.21)+(m.portrait?-.09:.04*Math.sin(t*3)+(balling?.16:0));
   if(dribbling){
    body.position.x+=loadSide*(.082+.049*transfer+recoil*.023);
    body.rotation.x+=.069*shift-.162*pauseBeat;
    body.rotation.y+=.11*p.side*shift-.121*loadSide*transfer;
    body.rotation.x+=.038+recoil*.082;
    body.rotation.z-=loadSide*(.112+.073*recoil);body.rotation.y-=loadSide*.196;
    body.rotation.y+=.35*scissor+.28*p.stepDir*thread+.24*feint*p.side;
    body.rotation.x+=.122*split+.075*thread;
    body.position.x+=.067*thread*p.stepDir-.078*feint*p.side;
    body.rotation.z-=.08*p.stepDir*thread-.107*p.side*feint;
   }
   if(advancing){
    // Let the shoulders counter the pelvis. Keep the eyes on the play.
    const swivel=.107*Math.sin(ph-.2)-.11*loadSide+.164*p.bankTurn;
    body.position.x=interpolate(body.position.x,.038*loadSide-.019*Math.cos(ph)-.07*p.cutDir*braking,advancing);
    body.rotation.x=interpolate(body.rotation.x,.258+.046*recoil+.052*p.pressure+.084*shift+.081*braking,advancing);
    body.rotation.y=interpolate(body.rotation.y,swivel+.118*shift*p.side,advancing);
    body.rotation.z=interpolate(body.rotation.z,-.099*dx-.056*loadSide+.143*p.cutDir*braking,advancing)
   }
   if(drive){
    const lean=weight*drive.side;
    if(crossDrive){
     const transfer=drive.side*(burst-sell);
     const amount=smooth01(weight/.52);
     body.rotation.z=interpolate(body.rotation.z,-.206*transfer,amount);
     body.rotation.y=interpolate(body.rotation.y,.226*transfer,amount);
     body.rotation.x=interpolate(body.rotation.x,.304+.115*weight,amount);
     body.position.x=interpolate(body.position.x,.115*transfer,amount)
    }else if(drive.kind==='turn'){
     body.rotation.y+=.44*drive.side*Math.sin(2*PI*drive.u);
     body.rotation.x-=.23*weight;body.rotation.z+=.143*lean
    }else if(drive.kind==='stepback')body.rotation.x-=.33*weight
   }
   body.position.x+=.084*lateral+.037*dx*shuffle+.055*swipe*point;
   body.position.z+=.055*forward+.058*swipe;
   body.rotation.z-=.083*lateral+.092*point*swipe;
   body.rotation.x+=.16*forward+.22*swipe+.08*press-.19*contest;
   body.rotation.y+=.146*point*press;
   if(sending)body.rotation.y+=passAim.x*.39*passBack;
   if(receiving)body.rotation.y-=passAim.x*.28*ready;
   if(!m.portrait&&(high||coil)){
    body.rotation.y=interpolate(body.rotation.y,.21,Math.max(high,coil));
    body.rotation.x=interpolate(body.rotation.x,.27*coil-.035*high,Math.max(high,coil))
   }
   if(!closeShot&&!m.portrait&&high){
    body.rotation.x-=high*(.125+.092*(shot?smooth01((progress-.48)/.35):1-descent));
    body.rotation.y+=high*.19;
    body.rotation.z-=high*.068;
   }
   if(closeShot){
    const swing=shot?Math.sin(PI*progress):0;
    const torque=slam&&shot?smooth01((progress-.23)/.46)*(1-smooth01((progress-.69)/.31)):0;
    body.rotation.y+=reach*(slam?.86*torque:.41*swing);
    body.position.x+=reach*high*(lay?.068:.036);
    body.position.z+=high*(lay?.062:.046);
    body.rotation.z-=reach*(lay?.21:.14)*high;
    body.rotation.x+=(slam?-.39*torque+.15*high:-.12*high)
   }
   if(shot?.jelly){
    const scoop=Math.sin(PI*smooth01((progress-.46)/.53));
    body.rotation.z+=.30*reach*scoop;
    body.rotation.y=interpolate(body.rotation.y-.42*reach*scoop,-.58*reach,showBall);
    body.position.x-=reach*.103*showBall;
    body.rotation.x-=.10*scoop
   }
   if(slam&&p.finish.style){
    const stretch=shot?Math.sin(PI*smooth01((progress-.19)/.81)):0;
    if(p.finish.style==='reverse'){
     body.rotation.x-=.255*high;body.rotation.y-=reach*stretch*.55;
     body.rotation.z+=reach*.155*stretch
    }else if(p.finish.style==='line')body.rotation.z-=.18*reach*stretch;
    else body.rotation.x+=.195*stretch
   }
   body.rotation.x+=.26*braceDunk;
   body.rotation.x+=land*.34-recoilHit*.52;
   if(down)body.rotation.x=interpolate(body.rotation.x,-.028,down);
   body.rotation.z+=recoilHit*(p.reaction||1)*.25;
   if(punch||load){
    body.rotation.y=(hook&&!balling?.86:kick?-.78:jab?-.34:-.66)*ext+.42*load+.26*chamber;
    body.rotation.x=(kick?-.34:punch?.heavy?.47:jab?.018:.28)*ext+.31*load+.1;
    body.rotation.z+=(kick?.32:hook?-.18:.075)*ext;
   }
   if(form){
    const lead=balling?-side:1;
    const turn=(yaw,pitch,lean=0)=>{
     body.rotation.y+=(-yaw*lead*ext-body.rotation.y)*ext;
     body.rotation.x+=(pitch-body.rotation.x)*ext;
     body.rotation.z+=(lead*lean-body.rotation.z)*ext
    };
    switch(form){
     case 'shoulder':turn(1.17,.56,-.36);body.position.z+=.128*ext;break;
     case 'elbow':turn(.92,.24,.08);break;
     case 'double':turn(.04,.38);break;
     case 'palm':turn(.48,.2);break;
     case 'circle':turn(-.57,.18,-.14);body.position.x+=lead*.091*chamber;break;
     case 'upper':turn(.69,-.19,.17);break;
     case 'chop':turn(.52,.34,-.07);break;
     case 'knee':case 'vault':turn(.44,-.1,.1);break;
     case 'stomp':turn(.14,.39,-.14);break;
     case 'sweep':turn(.98,.09,.48);break;
     case 'round':case 'spin':turn(1.18,-.29,.56);break;
     case 'feint':turn(-.52,.42,.42);body.position.x-=.16*ext;break;
     case 'fake':turn(.12,-.08,.02);break
    }
   }
   if(p.guard){body.rotation.x+=.24;body.rotation.y-=.42}
   if(p.box){body.rotation.x=.21;body.rotation.y=.19;body.position.z-=.1}
   if(sending&&flyPass.behind)body.rotation.y+=.54*flyPass.from.side*Math.sin(PI*passOut);
   if(shot?.touch&&shot.touch!=='float'){
    body.rotation.z+=reach*.21*high;body.rotation.y-=reach*.24*Math.sin(PI*progress)
   }
   if(drive?.bounce){
    const lead=drive.side*weight,across=Math.cos(PI*drive.u);
    if(drive.kind==='wrap'){body.rotation.y-=.66*lead*across;body.rotation.x+=.18*weight}
    if(drive.kind==='stride'){body.rotation.y+=.58*lead;body.rotation.z-=.18*lead}
    if(drive.kind==='hesi')body.rotation.x=interpolate(body.rotation.x,-.094,fakeUp);
    if(drive.kind==='sham'){body.position.x-=.28*lead*across;body.rotation.z+=.54*lead*across;body.rotation.x+=.16*weight}
   }
   if(crouch)body.rotation.x+=.58*crouch;
   if(roar){
    body.rotation.x=.112+.128*breath+.067*issue;
    body.rotation.y=(balling?-p.side:1)*(.085*breath-.157*issue);
    body.rotation.z*=.32
   }
   if(punch?.tech==='lastPalm')body.rotation.x+=.18*ext;
   if(pose){
    body.rotation.set(pose.lean??.104,pose.turn??.027*Math.sin(t*2.7+p.i),pose.roll??-.37*(pose.shift||0));
    body.position.x=pose.shift||0
   }
   const offsets=sampleMotion(dt,t,ph,run,shuffle,stop,lateral,drive,shot&&closeShot?progress:0,reach,landing,
    !pose&&!punch&&!down&&!p.stun&&!p.spin&&!p.guard&&!p.jump&&!m.portrait);
   const spine=offsets[0],gaze=offsets[1];
   body.rotation.x+=spine.x;body.rotation.y+=spine.y;body.rotation.z+=spine.z;
   let clip='',strength=0,mirror=1;
   if(!pose&&!down&&!punch&&!p.guard&&!p.stun&&!m.portrait&&!p.spin&&!receiving&&!sending){
    if(shot&&!closeShot&&!shot.layup&&!shot.dunk&&finish==='jump'){
     clip='shoot';strength=readCapture(clip,progress);mirror=-reach
    }else if(dribbling){
     const move=drive?.kind||p.handle;
     if(move==='cross'||move==='snap'||move==='split'){
      clip=move==='split'?'split':'cross';strength=readCapture(clip,drive?.u??bouncePhase);
      mirror=(drive?.side||p.side||1)*(clip==='cross'?-1:1)
     }
    }
   }
   root.userData.motion=clip;
   if(strength){
    const weight=strength*(clip==='shoot'?.49:.37);
    body.rotation.x+=(capture[0]-body.rotation.x)*weight;
    body.rotation.y+=mirror*capture[1]*strength*.78;
    body.rotation.z+=mirror*capture[2]*strength*.64
   }
   const mix=blend*(punch?.16:1);
   lean.lerp(V(body.rotation.x,body.rotation.y,body.rotation.z),1-mix);
   body.rotation.set(lean.x,lean.y,lean.z);
   body.position.z+=ext*(roar?.054:kick?-.09:punch?.heavy?.21:hook?.273:jab?-.045:.105)-load*.082;
   body.position.x-=.124*tuck;
   head.rotation.x=-body.rotation.x*.85+(m.portrait?.02:upshot?-.335:dribbling?.046:-.068);
   head.rotation.z=-body.rotation.z*.65;
   head.rotation.y=m.photo?-.73*p.angle+.016*Math.sin(p.phase+t):m.portrait?.24:-body.rotation.y*.81+.12*dx;
   if(!m.portrait){
    // Eyes track the receiver or the ball before the torso finishes turning.
    if(sending||receiving)head.rotation.y+=cap((sending?1:-1)*passAim.x,-1,1)*.34;
    if(!balling&&!down&&!punch)head.rotation.x+=cap((1.22-ballLocal.y)*.13,-.39,.105);
    if(advancing)head.rotation.y+=advancing*cap(.40*p.bankTurn,-.62,.62);
    if(balling&&dribbling)head.rotation.y+=(m.duel?.025:.075)*p.sideMix;
    if(m.duel&&balling)head.rotation.x-=.075;
    if(shot?.touch&&shot.touch!=='float')head.rotation.y+=reach*.81*high;
    if(fakeUp)head.rotation.x-=.32*fakeUp;
    if(shot)head.rotation.x+=.105*(1-high)
   }
   if(pose){
    head.rotation.y=pose.gaze??-body.rotation.y*.68;
    head.rotation.x=-body.rotation.x*.74+(pose.nod||0)
   }
   head.rotation.x+=gaze.x;head.rotation.y+=gaze.y;head.rotation.z+=gaze.z;
   if(m.demo===6||m.walkOn==='fitting')head.rotation.y=(m.walkOn==='fitting'?.05:.094)*Math.sin(t*1.22);
   {
    // Rotate around the base of the skull. A slight lift leaves clearance
    // between the chin and the jersey while dribbling and at portrait zoom.
    if(m.walkOn==='lobby')head.rotation.x-=.048;
    head.position.set(0,.068,.018).applyQuaternion(head.quaternion);
    head.position.y+=.636+(female?.001:.007);head.position.z+=.013
   }
   if(pony){
    pony.rotation.x=-.041-.84*run-.27*air-.055*Math.sin(7*t+ph);
    pony.rotation.z=.107*Math.sin(4.7*t+.5)+.215*dx+.15*body.rotation.y
   }
   tails.forEach((g,j)=>{g.rotation.x=.29+.19*j+.42*run+.066*Math.sin(t*10+j);g.rotation.z=.14-.105*j+.042*Math.cos(t*7+j)});
   ribbons.forEach((g,j)=>{g.rotation.x=(m.portrait?-2.45:-2.23)+run*.71+.13*Math.sin(t*10+j);g.rotation.z=(j?1:-1)*(.31+.12*Math.sin(t*7))});
   body.updateMatrix();
   for(const l of legs){
    const s=l.s,jump=cap(air*1.7,0,1);
    // Heel strike, support and recovery, offset half a cycle. Plant moves back at ground speed.
    // A sideways plant is shorter. Land in front of the moving hip so
    // the trailing leg never has to step across the other leg to keep up.
    const phase=((ph/(2*PI)+(s<0?.5:0))%1),support=.46-run*.157-.078*shuffle;
    const recovery=cap((phase-support)/(1-support),0,1);
    const kneeUp=Math.sin(PI*recovery);
    const swing=phase<support?.5-phase/support:smooth01(recovery)-.5;
    const rate=Math.min(18,6.6+stride*1.24);
    const step=cap(2*PI*stride*support/rate,0,.83)*swing;
    const a=V(s*.111,hip-.016,-s*.041*Math.sin(ph)*run),b=V(s*(def?.298:.186)+step*dx,.096+run*(.11+.155*Math.abs(dz))*kneeUp*kneeUp+jump*(s===1?.36:.13),step*dz+s*(.113-run*.07)+jump*(s===1?.22:-.33));
    if(shuffle){
     // A lateral slide opens with the outside foot. The trailing foot comes
     // under the hip without crossing the lead leg.
     const reach=Math.min(.385,Math.abs(vx*co-vz*si)*2*PI*support/rate);
     b.x=interpolate(b.x,s*.301+Math.sign(dx)*reach*swing,shuffle);
     b.z=interpolate(b.z,s*.126+step*dz*.72,shuffle);
     b.y=interpolate(b.y,.096+.095*kneeUp*kneeUp,shuffle)
    }
    if(stop&&!air&&!punch){
     b.x+=.082*loadLeg+.046*s*stop;
     b.z+=.118*forward+.074*s*stop
    }
    if(dribbling){
     // Load the knee above the planted foot. Float only the trailing heel.
     a.x+=body.position.x*.74;
     b.x+=s*(1-run)*.153;
     if(advancing){
      const width=.124+.046*p.pressure+.088*braking;
      b.x=interpolate(b.x,s*width+cap(step*dx,-.089,.089),advancing);
      b.y-=.083*kneeUp*kneeUp*advancing*run*Math.abs(dz);
      b.z-=s*.039*advancing
     }
     b.z+=s*(1-run)*.018;
     b.y+=Math.max(0,-s*loadSide)*.034*(1-run)
    }
    if(upshot||p.landing){
     const leading=s===reach;
     const plant=shot&&closeShot?smooth01(progress/.19)*(1-smooth01((progress-.23)/.14)):0;
     const lift=smooth01(air/(closeShot?.63:.57));
     const trail=1-smooth01((descent-.21)/.79);
     const brace=smooth01((descent-.46)/.54)*(1-landing);
     b.set(s*(.195+.054*land+.043*brace),.096,-s*.072);
     if(!closeShot){
      // Feet sweep forward with the fade, then separate for a staggered landing.
      b.z+=(leading?.315:.104)*lift;
      b.y+=lift*(leading?.07:.118);
      b.x+=s*.034*lift
     }else{
      // Opposite foot plants. Bring the shooting-side knee up first, then
      // unfold it on descent instead of holding a fixed pose until contact.
      b.z=(leading?-.15:.205)*plant+(leading?.082:-.082)*(1-plant)
         +(leading?(lay?.235:.143):-.405)*lift*trail;
      b.y+=lift*(leading?(lay?.512:.384):slam?.352:.241)*trail+plant*(leading?.087:0);
      b.x+=s*lift*(slam?.104:.053);
      if(p.finish.jelly){
       // Free leg trails the takeoff while the other knee folds toward the ball.
       const tuck=lift*trail;
       b.y+=tuck*(leading?.098:.027);
       b.z+=tuck*(leading?.063:-.087);
       b.x+=s*.036*tuck
      }
     }
     if(slam&&p.finish.style){
      const sail=lift*trail;
      if(p.finish.style==='line'){
       b.z+=sail*(leading?.31:-.215);b.y+=sail*(leading?.091:-.16)
      }else if(p.finish.style==='poster'){
       b.x+=s*sail*.266;b.y+=sail*.171;b.z+=sail*(leading?.126:.292)
      }else{
       // Counterbalance the rotating shoulders with a staggered scissor.
       b.z-=sail*(leading?.365:-.45);
       b.y+=sail*(leading?.183:-.105);
       b.x+=s*.048*sail
      }
     }
     b.z+=brace*(leading?.094:-.085);
     if(p.landing)b.x+=s*.03*(1-landing)
    }else if(p.jump){
     b.set(s*(.228-.083*contest),.096+contest*(s===point?.18:.275),s*point*(.069+.126*contest))
    }
    if(!kick)l.brace=null;
    if(shot&&!lay&&progress<(shot.style==='line'?.17:shot.style==='poster'?.21:slam?.295:shot.pullup?.255:.19)&&(!closeShot||s!==reach)){
     const sole=l.takeoff;
     if(!sole||sole.shot!==shot){
      const z=closeShot?.205:b.z;
      l.takeoff={shot,x:shot.x+(co*b.x+si*z)*scale,z:shot.z+(-si*b.x+co*z)*scale}
     }
     const x=(l.takeoff.x-p.x)/scale,z=(l.takeoff.z-p.z)/scale;
     b.x=cap(co*x-si*z,-.36,.36);b.z=cap(si*x+co*z,-.405,.405)
    }else l.takeoff=null;
    const pivot=kick?tuck:hook?(s<0?ext:0):(s>0?ext:0);
    if(fightPose){
     // Front heel stays under the supporting hip. Pivot the rear foot
     // on the forefoot so the heel follows the hip on a cross.
     const heel=!kick?.225*pivot:0;
     const turn=s*.21+(kick?-1.17:hook?-.47:.52)*pivot;
     const facing=turn+(kick&&!balling?-.22*ext:0);
     const toe=.155;
     const plant=V(s*.237+toe*(Math.sin(s*.21)-Math.sin(facing)),
       .096+toe*Math.sin(heel),-s*.152+toe*(Math.cos(.21)-Math.cos(facing)*Math.cos(heel)));
     if(kick&&s<0){
      // Rotate about the planted heel, not the root of the character.
      if(!l.brace||!blend)l.brace={x:p.x-.237*co+.152*si,z:p.z+.237*si+.152*co};
      const x=l.brace.x-p.x,z=l.brace.z-p.z;
      plant.set(co*x-si*z,.096,si*x+co*z).applyAxisAngle(up,balling?0:.22*ext);
      plant.z=cap(plant.z,-.36,.36);plant.x=cap(plant.x,-.42,.08)
     }
     if(kick&&s>0)plant.set(.237+.083*tuck-.20*ext,.096+.586*tuck+.398*ext,-.152+.248*tuck+.791*ext);
     if(form==='shoulder')plant.z+=s*.376*ext;
     if(form==='feint')plant.x-=.33*ext*(s<0?1:.22);
     if(kick&&s>0){
      const arc=Math.sin(strike*PI)-.57*Math.sin(back*PI);
      if(form==='sweep')plant.set(.237+.49*arc-.29*ext,.096+.135*tuck+.056*ext,-.152+.19*tuck+.753*ext);
      if(form==='round'||form==='spin')plant.set(.237+.47*arc-.26*ext,.096+.535*tuck+.515*ext,-.152+.165*tuck+.793*ext);
      if(form==='knee'||form==='vault')plant.set(.237-.09*ext,.096+.322*tuck+.153*ext,-.152+.12*tuck+.24*ext);
      if(form==='stomp')plant.set(.237+.14*ext,.096+.42*Math.sin(PI*strike),-.152+.48*ext)
     }
     if(form==='vault'&&s<0)plant.set(-.21,.096+.246*tuck,-.15-.46*ext);
     b.lerp(plant,fightPose)
    }
    if(down)b.lerp(V(s*.214,.18+(s>0?.22:0),s>0?.15:.013),down);
    if(p.guard)b.x*=1.24;
    if(!air&&!punch&&!run)b.lerp(l.foot.position,blend*.64);
    if(pose&&!run&&!p.jump){
     a.x+=.77*body.position.x;
     b.set(s*(pose.spread??.217),.096,s*(pose.stagger??.098))
    }
    if(split){
     const leading=p.side===s;
     b.x=interpolate(b.x,s*.39,split);
     b.z=interpolate(b.z,leading?.345:-.321,split);
     b.y=interpolate(b.y,.096,split)+.093*Math.sin(PI*split)*(leading?1:.54)
    }else if(thread){
     // The trailing foot actually crosses the midline as the new hand receives.
     const lead=p.stepDir!==s;
     b.x=interpolate(b.x,lead?p.stepDir*.074:s*.264,thread);
     b.z=interpolate(b.z,lead?.399:-.205,thread);
     b.y=interpolate(b.y,.096,thread)+(lead?.137:.032)*Math.sin(PI*thread)
    }
    if(drive&&!split){
     const lead=s===drive.side,u=drive.u;
     if(drive.kind==='stride'){
      const step=Math.sin(PI*smooth01((u-.09)/.83));
      b.lerp(reachAim.set(lead?s*.27:-s*.118,.096+(lead?0:.209*step),lead?-.21:.409),step)
     }else if(drive.kind==='sham'||drive.kind==='wrap'){
      const push=smooth01((u-.23)/.47);
      b.x+=s*.213*weight*(lead?push:1-push);
      b.z+=(lead?.237:-.18)*weight;b.y+=.108*Math.sin(PI*push)*(lead?1:.21)
     }else if(drive.kind==='stepback'){
      b.lerp(reachAim.set(s*.24,.096+weight*(lead?.058:.145),lead?.24:-.28),weight)
     }else if(drive.kind==='cross'){
      const push=smooth01((u-.31)/.45);
      if(lead){
       b.lerp(reachAim.set(s*(.18+.224*push),.096+.104*Math.sin(PI*push),.09+.184*push),weight)
      }else{
       b.lerp(reachAim.set(s*(.357-.187*push),.096+.112*burst*push,-.048-.229*push),smooth01(weight/.56))
      }
     }else if(drive.kind==='turn'){
      // The inside foot turns first, the outside leg swings around it.
      const swing=Math.sin(PI*cap((u-(lead?.10:.46))/.45,0,1));
      b.lerp(reachAim.set(s*(.17+.12*swing),.096+.22*swing,(lead?1:-1)*.237*Math.cos(2*PI*u)),weight)
     }
    }
    if(plantLoad)b.lerp(reachAim.set(s*.26,.096,s===reach?.21:-.17),plantLoad);
    if(p.box)b.set(s*.396,.096,s*.113);
    if(crouch)b.lerp(reachAim.set(s*.36,.096,s*.21),crouch);
    if(shot?.touch&&shot.touch!=='float'){
     const turn=Math.sin(PI*progress);
     b.lerp(reachAim.set(s*.23,.096+(s===reach?.17:0)*turn,s===reach?.29:-.182),turn)
    }
    if(shot?.layup&&!shot.touch&&progress<.54){
     const leading=s===reach,first=cap(progress/.245,0,1),second=cap((progress-.245)/.2,0,1);
     const stride=leading?.28*Math.sin(first*PI/2)-.453*second:.165-.456*first+.519*second;
     const arc=Math.sin(PI*(leading?first:second));
     b.lerp(reachAim.set(s*.192,.096+.183*arc,stride),1-smooth01((progress-.445)/.095))
    }
    if(dt&&!punch&&!down&&!m.portrait){
     // Retain the previous world-space contact when the pelvis turns.
     const prevFoot=pivotTurn?reachAim.copy(l.foot.position).applyAxisAngle(up,yawDelta):l.foot.position;
     approach(b,prevFoot,dt,upshot?6.7:crossDrive&&s!==drive.side?5.4:p.dash?9.7:5.95)
    }
    if(kick&&s>0&&a.distanceTo(b)>.918)b.sub(a).setLength(.918).add(a);
    // Solve only after correcting shoe height, keeping the ankle attached.
    let pitch=run*kneeUp*Math.max(-.12,.29-swing*.98)+jump*(closeShot?(s===reach?.24:.84):.49);
    if(upshot)pitch=(s===reach?(closeShot?.30:.22):(closeShot?.89:.38))*jump*(1-descent*.72);
    if(shot&&closeShot&&s!==reach)pitch+=.31*smooth01((progress-.17)/.135)*(1-smooth01((progress-.32)/.19));
    let yaw=s*(.21+.102*shuffle)+.078*loadLeg,roll=0;
    if(advancing)yaw=interpolate(yaw,.094*s+cap(Math.atan2(dx,dz),-.56,.56)*.59,advancing);
    if(land)roll=s*.042*land;
    if(fightPose){
     pitch=interpolate(pitch,kick?(s>0?.32*tuck-1.65*ext:0):.225*pivot,fightPose);
     yaw+=(kick?(s<0?-1.17:.26):hook?-.47:.52)*pivot;
     if(s>0&&(form==='stomp'||form==='sweep'))pitch=.18*chamber;
     if(s>0&&(form==='knee'||form==='vault'))pitch=.77*tuck;
     if(kick&&s>0)roll=-.54*ext
    }
    const flex=offsets[s<0?2:3];
    pitch+=flex.x;roll+=flex.z;yaw+=flex.y;
    const footEase=blend?Math.exp(-delta*(punch?69:32)):0;
    l.foot.rotation.order='YXZ';
    const rot=l.foot.rotation;
    rot.set(interpolate(pitch,rot.x,footEase),interpolate(yaw,rot.y,footEase),interpolate(roll,rot.z,footEase));
    // Contact is the final constraint, after all authored offsets and easing.
    // Capture once in court metres; keep yaw for a small pivot, then release.
    const walking=run>.23&&phase<support;
    const brace=run<=.23&&(stop>.035||!!p.landing||Math.abs(yawDelta)>.001||l.plant?.rest);
    const cutFoot=drive&&s!==drive.side&&['cross','stride','sham','wrap'].includes(drive.kind)&&drive.u>.09&&drive.u<.39;
    const blocked=pose||(drive&&!cutFoot)||split||thread||upshot||air||punch||(p.dash&&!cutFoot)||down||
     p.jump||p.spin||p.stun||p.box||p.guard||m.portrait||m.walkOn||plantLoad;
    if(shuffle>.75&&walking&&!l.plant){
     // A sudden first slide can begin mid-stride. Reserve enough travel
     // for the lead foot to stay on its own side until the next lift.
     const travel=Math.max(0,s*(vx*co-vz*si))*(support-phase)*2*PI/rate;
     b.x=s*Math.max(s*b.x,Math.min(.49,.068+travel))
    }
    if(!blocked&&(walking||brace||cutFoot)&&b.y<.133){
     let pin=l.plant;
     if(!pin||!dt||!cutFoot&&walking&&(pin.rest||phase<pin.phase)){
      pin=l.plant={x:p.x+scale*(co*b.x*build+si*b.z),z:p.z+scale*(co*b.z-si*b.x*build),yaw:p.angle+rot.y}
     }
     const wx=pin.x-p.x,wz=pin.z-p.z;
     const x=(co*wx-si*wz)/(build*scale),z=(si*wx+co*wz)/scale;
     const turn=Math.atan2(Math.sin(pin.yaw-p.angle-rot.y),Math.cos(pin.yaw-p.angle-rot.y));
     if(Math.hypot(wx,wz)<.62*scale&&Math.abs(turn)<.47&&
       (!cutFoot||Math.hypot(x-a.x,.096-a.y,z-a.z)<.95)&&
       (!brace||Math.hypot(x-b.x,z-b.z)<.19)&&s*x>-.16){
      b.x=x;b.z=z;b.y=.096;
      rot.y+=turn;rot.x=rot.z=0;
      pin.phase=phase;pin.rest=!!brace&&!cutFoot
     }else l.plant=null
    }else l.plant=null;
    // Keep the toe box and the back of the outsole above the court.
    if(!down){
     const pitchSin=Math.sin(rot.x);
     b.y=Math.max(b.y,.092*Math.cos(rot.x)+Math.max(.198*pitchSin,-.089*pitchSin)+.055*Math.abs(Math.sin(rot.z)))
    }
    const mid=hinge(l,a,b,V(s*.32+.54*tuck*s,.52*tuck,1),.467,.459,dt);
    l.hip.copy(a);span(l.thigh,a,mid);l.knee.position.copy(mid);span(l.sock,mid.clone().lerp(b,.55),b);span(l.ankle,mid.clone().lerp(b,.565),mid.clone().lerp(b,.615));
    l.foot.position.copy(b)
   }
   for(const l of arms){
    const s=l.s,a=V(s*(.199+.081*(profiles[i][4]-1)),.439+high*.033,0).applyMatrix4(body.matrix);
    let b=V(s*.306,hip-.032+run*(.254+.115*s*Math.cos(ph)),.234-s*.342*run*Math.cos(ph-.64));
    const normal=l.normal,tangent=l.tangent;
    l.control=0;
    if(def){
     const near=s===point;
     b.set(s*(.55-.113*run+.042*shuffle),hip+.26+.071*Math.sin(t*3.2+s)+press*(near?.164:-.035),.288+.135*press-s*.125*run*Math.sin(ph));
     if(press)b.y+=cap(ballLocal.y-1,-.27,.48)*press*(near?.55:.24)
    }
    if(sending&&p.pass&&!flyPass.behind){
     const aim=passAim;
     const flare=.155+.066*passOut;
     const x=aim.x*.573+s*aim.z*flare,z=aim.z*.573-s*aim.x*flare;
     b.set(x,1.383,z);
     if(flyPass.t<passLoad){
      reachAim.copy(ballLocal);
      reachAim.x+=s*.152*aim.z-.068*aim.x;reachAim.z-=s*.152*aim.x+.068*aim.z;
      reachAim.y=Math.max(hip-.04,reachAim.y-.034);
      b.lerp(reachAim,1-passOut)
     }
     b.lerp(reachAim.set(s*.37,hip+.255,.268),1-passBack);
     normal.set(aim.x-s*aim.z*.6,.19,aim.z+s*aim.x*.6);
     tangent.set(s*aim.z*.38,.75,-s*aim.x*.38);
     l.control=passBack
    }
    if(sending&&flyPass.behind&&p.pass){
     const hand=s===flyPass.from.side,load=flyPass.t<passLoad;
     const follow=load?0:smooth01((flyPass.t-passLoad)/.16);
     b.set(s*.427,hip+.326,.239);
     if(hand){
      const target=load?reachAim.set(ballLocal.x+s*.092,Math.max(.87,ballLocal.y),ballLocal.z+.052):reachAim.set(-s*.36,1.07,-.38);
      b.lerp(target,1-follow);normal.set(-s,.2,-.49);tangent.set(-s*.6,.5,-.52);l.control=passBack
     }
    }
    if(receiving){
     b.lerp(reachAim.set(-passAim.x*.35-s*.156*passAim.z,1.29,-passAim.z*.35+s*.156*passAim.x),ready);
     normal.set(-passAim.x+s*passAim.z*.64,.15,-passAim.z-s*passAim.x*.64);
     tangent.set(-passAim.x,.73,-passAim.z);l.control=ready
    }
    if(swipe){
     if(s===point)b.lerp(reachAim.set(cap(ballLocal.x,-.47,.47),cap(ballLocal.y,hip-.08,hip+.66),.71),swipe);
     else b.lerp(reachAim.set(s*.57,hip+.15,.023),swipe)
    }
    if(contest){
     const strong=s===point;
     b.lerp(reachAim.set(s*(strong?.18:.485)+cap(ballLocal.x*.13,-.16,.16),hip+(strong?1.09:.77),strong?.25:.04),contest)
    }
    if(p.follow&&!balling&&!m.portrait){
     const hold=smooth01(p.follow/(slam?.38:.27));
     const target=slam?V(s*.08,hip+.932-.255*descent,.343+.148*descent):lay?V(s*.309,hip+.858,.391):V(-.11,hip+.985,.235);
     if(slam&&p.finish.style==='reverse')target.z*=-1;
     b.lerp(s===reach?target:closeShot?V(s*.542,hip+.16,-.129):V(.33,hip+.46+.34*hold,.34),s===reach?hold:hold*hold)
    }
    if(balling&&!m.portrait){
     const {x,y,z}=ballLocal;
     const guiding=low||shot;
     const strong=shot?reach:-1;
     // Each hand follows its own half of the crossover. The receiving palm
     // waits above the next bounce, rather than cutting through the ball.
     const carry=crossover?(s===p.oldSide?1-exchange:exchange):s===side?1:0;
     const pressDown=smooth01((p.beat-.48)/.32)*(1-smooth01((p.beat-.85)/.15));
     const radius=.146/scale;
     if(m.walkOn==='lobby'){
      // Relax the free arm in front of the ribs. The dribbling hand still
      // follows the exact simulated bounce, including through a crossover.
      const lift=Math.sin(t*2.44+.36)+.38*Math.cos(t*4.17);
      b.set(s*(.285+.018*lift),hip+.168+.02*lift,.316+.026*lift)
     }else b.set(s*.393,hip+.257+.027*Math.sin(t*5),.402);
     if(dribbling&&!m.walkOn&&!pose&&!punch&&!p.guard){
      // The off hand shields the ribs. Move with the chest instead of
      // stretching a fixed world-space wrist out to the side.
      const shield=p.pressure||0, counter=advancing*s*Math.sin(ph+.37);
      b.set(s*(.228+.05*shield+.036*shift),.229+.038*counter-.051*shift,
       .274+.048*shield+.099*counter+.036*burst).applyMatrix4(body.matrix);
     }else if(shift)b.lerp(reachAim.set(s*.366,hip+.122,.397),shift);
     if(split&&s===p.side)b.lerp(reachAim.set(s*.486,hip+.126,-.128),split);
     if(thread&&s!==p.stepDir)b.lerp(reachAim.set(s*.31,hip+.442,.463),thread);
     if(carry){
      const floor=hip-.13+.046*(1-pressDown)+advancing*(.079-.052*pressDown);
      reachAim.set(x+s*(.02+.04*shift),Math.max(floor,y+radius+.014),z-.076-.026*pressDown);
      b.lerp(reachAim,carry);
      l.control=carry;
      normal.set(-s*(.195+.32*pressDown),-1,.14);
      tangent.set(-s*(.21+.38*shift+.23*pressDown),.085-.81*pressDown,1);
      if(split){
       normal.z-=.31*split;
       tangent.x-=s*.197*split;
       if(s===p.side)b.x+=s*.025*split
      }
     }
     if(catchGrip&&!guiding){
      b.lerp(reachAim.set(x+s*(radius+.011),Math.max(hip-.072,y-.03),z-.054),catchGrip);
      normal.set(-s,.14,.25);tangent.set(-.1*s,.42,1);l.control=Math.max(l.control,catchGrip)
     }
     if(guiding){
      const collect=low?smooth01(m.charge/.15):shot.charged?1:gather;
      if(s===strong){
       const extend=shot?smooth01((progress-.44)/.54):0;
       const sweep=slam&&shot?smooth01((progress-.35)/.32)*(1-smooth01((progress-.68)/.29)):0;
       const underneath=lay?.99:slam?.66-.14*sweep:.83;
       normal.set(-s*(.52-.47*extend),underneath,.66-.52*sweep).normalize();
       tangent.set(-s*.105,lay?.21:slam?.84:.66,lay?1:slam?.42:.88);
       reachAim.set(x+s*.064*(1-extend),y-(radius+.01)*underneath,z-(slam?.137:lay?.086:.101));
       if(slam)reachAim.x-=s*.068*sweep;
       if(slam&&shot.style==='reverse'){
        const back=smooth01((progress-.53)/.36);
        reachAim.z+=.24*back;tangent.z-=1.04*back;normal.z-=.79*back
       }
       if(lay){
        reachAim.z+=.02*extend;
        const roll=smooth01((progress-.77)/.23);
        tangent.y+=.53*roll;normal.z-=.31*roll;
        if(shot?.jelly)normal.x+=s*.48*Math.sin(PI*smooth01((progress-.46)/.51))
       }
       b.lerp(reachAim,collect);l.control=Math.max(l.control,collect)
      }else{
       const separate=shot?smooth01(closeShot?(progress-.29)/.34:(progress-.56)/.32):0;
       reachAim.set(x+s*(radius+.015),y-.028,z-.048);
       b.lerp(reachAim,collect);
       const counter=closeShot?Math.sin(PI*smooth01((progress-.39)/.61)):0;
       reachAim.set(s*(closeShot?.619:.351),hip+(closeShot?.18:.773),closeShot?-.165:.32);
       if(shot?.jelly){
        reachAim.y+=.22*counter;reachAim.z-=.18*counter;reachAim.x+=s*.066*counter
       }else if(shot?.style==='reverse'){
        reachAim.y-=.203*counter;reachAim.z+=.19*counter;reachAim.x+=s*.06*counter
       }
       b.lerp(reachAim,separate);
       normal.set(-s,.18,.29);tangent.set(-s*.13,.44+.34*high,.83);
       l.control=Math.max(carry*(1-collect),collect)*(1-separate)
      }
     }
    }
    // Sweep the balance arm relative to the turning shoulder. A target
    // fixed in court space could pull the forearm through the side seam.
    if(closeShot&&s!==reach){
     const away=shot?smooth01((progress-.265)/.30):smooth01(p.follow/.24);
     const sweep=shot?Math.sin(PI*smooth01((progress-.36)/.59)):0;
     const spanBack=shot?.jelly ? .34 : .19;
     const lateral=.27+.064*sweep, trailing=-.105-spanBack*sweep;
     reachAim.set(s*lateral,-.405+.164*sweep,trailing).applyQuaternion(body.quaternion).add(a);
     b.lerp(reachAim,away);
     l.control*=1-smooth01((away-.015)/.37)
    }
    if(fakeUp){
     b.lerp(reachAim.set(ballLocal.x+s*.13,ballLocal.y-.076,ballLocal.z-.05),fakeUp);
     normal.set(-s,.5,.36);tangent.set(-s*.15,.77,.48);l.control=Math.max(l.control,fakeUp)
    }
    if(p.box)b.set(s*.56,hip+.38,-.15);
    if(m.loose&&contest){
     b.lerp(reachAim.set(s*.18+cap(ballLocal.x*.32,-.26,.26),hip+1.059,.29),contest);
     normal.set(-s,.46,.13);tangent.set(-s*.2,.96,.11);l.control=contest
    }
    if(p.guard&&(!balling||l.control<.01)){
     b.set(s*.134,s<0?.578:.512,s<0?.258:.224).applyMatrix4(body.matrix);
     l.control=0
    }
    if(fightPose){
     const fist=balling?(roar?-p.side:-side):hook?-1:1;
     let target=V(.155*s,hip+.565+(s<0?.044:0),s<0?.307:.213);
     if(s===fist&&!kick&&punch){
      if(hook)target.set(s*(.18+.251*chamber-.13*ext),hip+.552+.044*chamber-.029*ext,.276+.646*ext+.056*chamber);
      else target.set(s*(.18-.123*ext+.045*chamber),hip+.535+.077*load-.037*ext,.226+ext*(punch.heavy?.679:.565)-.13*load-.071*chamber)
     }else if(kick){
      target.set(s*(.166+(s>0?.38:.056)*tuck),hip+.578-(s>0?.35:.014)*tuck,.251-(s>0?.59:.085)*tuck)
     }else target.z-=.045*ext;
     if(punch&&!balling&&(s!==fist||kick&&s<0)){
      // Keep the off hand inside the shoulder line and in front of the cheek.
      const cover=V(.179*s,.571,.008).applyMatrix4(body.matrix);
      cover.z+=.187;cover.x*=.78;
      target.lerp(cover,smooth01(ext*1.6))
     }
     if(form==='shoulder'||form==='elbow'){
      if(s===fist)target.set(s*(.16-.24*ext),hip+.526-.127*ext,.263+.092*ext);
      else target.set(s*.207,hip+.43,.28-.075*ext)
     }
     if(form==='stomp')target.set(s*(.18+.418*ext),hip+.556-.37*ext,.245);
     if(form==='feint')target.set(s*.31,hip+.443-.137*ext,.319);
     if((s===fist||form==='double')&&!kick){
      if(form==='upper')target.set(s*(.21-.096*ext),hip+.455-.28*chamber+.334*ext,.23+.301*ext);
      if(form==='palm'||form==='double')target.set(s*(.184+.086*chamber),hip+.41+.105*ext,.231+.575*ext);
      if(form==='circle')target.set(s*(.175+.39*chamber-.389*ext),hip+.476+.193*chamber,.226+.449*ext);
      if(form==='chop')target.set(s*(.188+.108*chamber-.112*ext),hip+.51+.365*chamber-.161*ext,.243+.487*ext);
      if(['palm','circle','chop','double'].includes(form)){
       normal.set(-s*.33,form==='chop'?-.84:.07,1);tangent.set(-s*.28,1,.1);l.control=1
      }
     }
     if(roar){
      // In chest space the cover hand stays by the chin even in a
      // turn. Let the live dribble own its wrist during a handoff.
      const lead=s===fist;
      if(lead)target.set(s*(.155+.029*breath+.063*issue),.546-.156*breath-.063*issue,.24-.052*breath+.309*issue);
      else target.set(s*(.146+.03*breath),.565-.116*breath-.082*issue,.224-.037*breath+.067*issue);
      target.applyMatrix4(body.matrix);
      if(lead&&(!balling||l.control<.01)){
       normal.set(-s*.29,.08,1).applyQuaternion(body.quaternion);
       tangent.set(-s*.17,1,.12).applyQuaternion(body.quaternion);
       l.control=issue
      }
     }
     if(crouch)target.lerp(reachAim.set(s*.278,hip-.23,.52),crouch);
     if(punch?.tech==='dragon')target.set(s*.18,hip+.52,.29+.55*(s===fist?ext:chamber));
     if(form==='fake'&&balling){
      const lift=smooth01(strike/.81)*(1-back);
      b.lerp(target.set(ballLocal.x+s*.139,ballLocal.y-.054,ballLocal.z-.084),lift);
      normal.set(-s,.23,.45);tangent.set(-s*.14,.62,1);l.control=1
     }else if(roar&&balling){
      const active=crossover?(s===p.oldSide?1-exchange:exchange):s===side?1:0;
      b.lerp(target,fightPose*(1-active))
     }else if(!balling||s!==side)b.lerp(target,fightPose)
    }
    if(down)b.lerp(V(s*.565,hip-.012+(s>0?.19:0),.028+.25*Math.sin(PI*down)),down);
    if(m.photo){
     const raised=m.walkOn==='champion'&&((p.i===1&&s===-1)||(p.i===4&&s===1));
     if(raised)b.set(s*.43,hip+.956+.022*Math.sin(t*3),.18);
     else if(p.i&&s===(p.i<3?1:-1))b.set(s*.225,hip+.11,.146);
     else b.set(s*.298,hip-.104+.014*Math.sin(t*2+s+p.i),.084+s*.025)
    }else if(m.demo===6||m.walkOn==='fitting')b.set(s*.324,hip-.094+.016*Math.sin(t*2+s),.092+s*.033);
    else if(m.portrait)b.set(s<0?-.394:.342,hip+(s<0?.203:-.161),s<0?.212:.136);
    if(pose){
     const target=s<0?pose.right:pose.left;
     if(target)b.set(...target);else b.set(s*.322,hip+.017+.019*Math.sin(t*2.3+s),.114);
     l.control=0;
     if(pose.grasp){
      normal.set(-s,.153,.25);tangent.set(-s*.134,.35,1);l.control=1
     }else if(pose.salute&&s>0){
      normal.set(-.46,-.24,-.87);tangent.set(-.6,.84,.05);l.control=1
     }else if(pose.under&&s<0){
      normal.set(0,1,.083);tangent.set(.17,-.021,1);l.control=1
     }else if(pose.palms){
      normal.set(-s*.33,.07,1);tangent.set(-s*.28,1,.1);l.control=1
     }
    }
    if(!m.portrait){
     const track=l.control>.04||sending||receiving||upshot;
     const ease=punch||p.guard?blend*.34:dt?Math.exp(-dt*(track?158:p.swipe?66:34)):0;
     const prevHand=pivotTurn?reachAim.copy(l.hand.position).applyAxisAngle(up,yawDelta):l.hand.position;
     b.lerp(prevHand,ease);
     if(punch?.tech)approach(b,prevHand,dt,9.4);
     else if(!punch)approach(b,prevHand,dt,shot&&slam&&progress>.56?12.5:track?8.1:6.7)
    }
    const contact=balling&&!m.portrait&&l.control>.8&&(!shot||progress>.31);
    if(contact){
     // Project the wrist back to the leather if frame interpolation carried
     // it inside a fast moving ball. The palm extends beyond the wrist.
     const radius=.146/scale+.009;
     if(b.distanceToSquared(ballLocal)<radius*radius){
      stepDelta.subVectors(b,ballLocal);
      if(stepDelta.lengthSq()<.000001)stepDelta.copy(normal).negate();
      b.copy(ballLocal).addScaledVector(stepDelta.normalize(),radius)
     }
    }
    const channel=mirror*s<0?3:9;
    if(strength&&!advancing&&!crossDrive&&clip!=='shoot'&&l.control<.15&&s!==side){
     reachAim.set(mirror*capture[channel+3],capture[channel+4],capture[channel+5]).add(a);
     b.lerp(reachAim,.31*strength*(1-l.control/.15))
    }
    const armLimit=dribbling&&!punch&&!pose&&!p.guard&&!m.walkOn ? .513+.101*l.control : .614;
    if(a.distanceToSquared(b)>armLimit*armLimit)b.sub(a).setLength(armLimit).add(a);
    const elbow=(low||shot||p.follow)&&s===(low?-1:reach)?V(s*(closeShot?.54:.09),-.985,.32):V(s*(hook?1.1:.45),hook?-.19:-.86,-.64);
    if(fightPose&&!balling)elbow.set(s*(hook&&s<0?1.38:.45),hook&&s<0?-.98+1.14*ext:-1,-.52);
    if(roar||p.guard)elbow.set(s*.40,-1,-.23).applyQuaternion(body.quaternion);
    if(slam&&shot&&s===reach)elbow.set(s*.82,.41,.46);
    if(dribbling&&l.control>.2)elbow.set(s*.33,-.58,-1);
    if((shot||p.follow)&&s===reach&&!closeShot)elbow.set(s*.12,-.97,.51);
    if(lay&&shot&&s===reach)elbow.set(s*.3,-.88,-.52);
    if(closeShot&&s!==reach){
     const free=shot?smooth01((progress-.24)/.28):smooth01(p.follow/.31);
     elbow.lerp(reachAim.set(s*.84,-.07,-.75).applyQuaternion(body.quaternion),free)
    }
    if(showBall&&s===reach){
     elbow.lerp(reachAim.set(s*.90,-1.21,-.30).applyQuaternion(body.quaternion),showBall)
    }
    if(sending||receiving)elbow.set(s*.82,-.64,-.58);
    if(contest)elbow.set(s*.81,-.21,-.64);
    if(form==='elbow'&&s===(balling?-side:1))elbow.set(.63*s,-.3+.44*ext,1.38*ext);
    if(form==='upper')elbow.set(.44*s,-1,.46*ext);
    if(strength){
     reachAim.set(mirror*capture[channel],capture[channel+1],capture[channel+2]);
     elbow.lerp(reachAim,strength*(l.control>.15?.18:.36))
    }
    const mid=hinge(l,a,b,elbow,.318,.304,dt);
    l.shoulder.position.copy(a);l.elbow.position.copy(mid);l.hand.position.copy(b);
    l.hand.quaternion.setFromUnitVectors(up,b.clone().sub(mid).normalize());
    span(l.wrist,mid.clone().lerp(b,.626),b);span(l.band,mid.clone().lerp(b,.66),mid.clone().lerp(b,.74))
   }
   const slot=p.i,uniform=m.uniform?.[slot],small=mobile&&slot>0&&!m.walkOn&&!m.demo&&!m.portrait;
   const label=(small?'small':'large')+(uniform?(m.photo||m.teamShot?'team':'')+slot+uniform.name+uniform.no+uniform.color+(uniform.club||''):'');
   if(label!==printed){
    printed=label;const old=jersey.map;jersey.map=jerseyTexture(m.photo||m.teamShot?0:slot,uniform,small);old?.dispose()
   }
   const paint=m.photo||m.teamShot?0xffbe17:m.fixture?.team?(p.team?0xc72526:0xffc132):m.yard&&slot!==0?uniform.color:p.team?(uniform?.color||0xe32624):slot===0?(uniform?.color||0xffbe17):0x5dd9ff;
   jersey.color.setHex(paint);jersey.emissive.setHex(m.full?(p.team?0x610408:0x664000):0);kit(paint);rig(p,m,fightPose,blend?delta:0);gear.pose(p,m,t,ext)
  }
  // The slot owns its shirt and borrows its body buffers. Shared textures live for the view.
  function dispose(){
   for(const obj of [root,shade,gear.bar]){
    obj.removeFromParent();
    obj.traverse(o=>{
     if(!o.isMesh)return;
     if(o.userData.release)o.userData.release();
     else if(o.geometry!==cube&&o.geometry!==sphere)o.geometry.dispose();
     if(o.isSkinnedMesh){o.skeleton.dispose();o.material.dispose()}
    })
   }
   jersey.map?.dispose();jersey.dispose();shade.material.dispose()
  }
  return {root,shade,pose,gear,dispose}
 }
 let camX=0,camZ=0,close=0,zoom=0,prev=null,quality=0,driveView=0,sideView=0;
 let gallery=false,actorFocus=false,pixels=0;
 function studio(active){
  if(gallery===active)return;
  gallery=active;
  pole.visible=hoop.visible=!gallery;
  scene.fog.density=gallery?.115:.019;
  scene.fog.color.setHex(gallery?0x101c23:0x37495a);
  if(gallery)fill.position.set(2,4,9);else fill.position.set(4,7,6);
  fill.intensity=gallery?2.55:1.85;
  resize()
 }
 function resize(){
  const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
  camera.aspect=w/h;
  // Keep cinematics independent of any adaptive downshift from the last game.
  const ratio=actorFocus?Math.min(devicePixelRatio,mobile?2:1.85,Math.sqrt((mobile?1500000:2150000)/w/h)):gallery?Math.min(1.8,Math.sqrt(1440000/w/h)):Math.min(devicePixelRatio,mobile?1.35:1.55,Math.sqrt((mobile?820000:1640000)/w/h));
  const next=ratio*(actorFocus?1:[1,.82,.66][quality]);
  if(w===W&&h===H&&next===pixels)return;
  W=w;H=h;
  if(next!==pixels)renderer.setPixelRatio(pixels=next);
  renderer.setSize(w,h,false);
 }
 // A paused portrait uses the live player rig without changing any match state.
 function portrait(m){
  studio(false);targetRing.visible=false;
  ball.visible=true;
  const player={...m.user,x:1.75,z:5.5,vx:0,vz:0,angle:-.35,lift:0,phase:0,spin:0,down:0,jump:0,shoot:0,stun:0,guard:0,inv:0,twins:0,dash:0,punch:null,windup:null,flash:0,follow:0,pass:0,swipe:0,catchTime:0};
  const stand=Object.assign(Object.create(m),{portrait:true,user:player,owner:player,action:null,fly:null,team:0,charge:null,scale:()=>m.scale(m.user),buff:()=>false});
  const ratio=stand.scale();
  camera.fov=37;camera.position.set(1.75,1.39*ratio,5.5+2.15*ratio);camera.lookAt(1.75,1.282*ratio,5.5);
  camera.setViewOffset(W,H,-.223*W,0,W,H);camera.updateProjectionMatrix();
  for(let j=0;j<actors.length;j++){
   const a=actors[j];if(!a)continue;
   a.root.visible=a.shade.visible=j===player.i;
   if(j===player.i)a.pose(player,stand);a.gear.bar.visible=false
  }
  for(let d of lootModels)d.root.visible=false;for(let d of traps3D)d.g.visible=false;
  for(let o of [...trail,...decoys,circle,burst,sparks,shock,orbGlow,dragon,ballShade])o.visible=false;
  ball.position.set(1.75-.395*ratio,1.04*ratio,5.5+.07*ratio);ball.rotation.set(.17,-.65,.28);
  ball.children[0].material.emissive.setHex(0);
  renderer.render(scene,camera)
 }
 // Compose for the rotated game viewport, including narrower landscape phones.
 let prize;
 function trophy(){
  const g=group(scene,-2.42,0,5.1);
  const brass=new T.MeshStandardMaterial({color:0xe9a236,metalness:.46,roughness:.24,emissive:0x492202});
  const gilt=new T.MeshStandardMaterial({color:0xffdf80,metalness:.33,roughness:.17,emissive:0x5b310a});
  const wood=mat(0x391a0d);
  lathe(g,wood,[[0,.221],[.052,.224],[.089,.196],[.335,.165],[.367,.203],[.39,.205]]);
  lathe(g,gilt,[[.05,.228],[.069,.224],[.078,.2],[.09,.198]]);
  box(g,gilt,0,.23,.181,.243,.113,.015);
  lathe(g,brass,[[.39,.167],[.421,.163],[.454,.091],[.542,.041],[.647,.063],[.708,.133],[.829,.174],[.89,.168],[.905,.196],[.942,.201],[.942,.182],[.824,.15],[.77,.09],[.736,0]]);
  for(const side of [-1,1]){
   const grip=new T.CatmullRomCurve3([V(.15*side,.871,0),V(.266*side,.89,0),V(.298*side,.77,0),V(.125*side,.694,0)]);
   mesh(g,new T.TubeGeometry(grip,18,.019,7,false),gilt)
  }
  for(const [y,r] of [[.409,.17],[.534,.055],[.925,.2]])ring(g,gilt,r,.014).position.y=y;
  const shade=plane(g,basic(0xffffff,{map:shadowTex,transparent:true,depthWrite:false}),0,.018,0,.9,.64);
  shade.rotation.x=-PI/2;
  return g
 }
 function sidelines(m){
  const aspect=camera.aspect,lean=Math.sin(.33*m.elapsed);
  circle.visible=rear.visible=false;
  camera.clearViewOffset();
  if(m.photo){
   ballShade.visible=false;
   const distance=Math.max(4.48,11.24/aspect);
   camera.fov=39;camera.position.set(-2.42+.065*lean,1.11,4.46+distance);
   camera.lookAt(-2.42,1.08,4.46);
   camera.setViewOffset(W,H,W*.272,0,W,H);
   camera.updateProjectionMatrix();return
  }
  if(m.walkOn==='lobby'){
   const k=m.scale(m.user),{x,z}=m.user;
   camera.fov=36.4+Math.max(0,1.69-aspect)*8;
   camera.position.set(x+.08*lean,1.13*k,z+3.92*k);
   camera.lookAt(x,.954*k,z);
   camera.setViewOffset(W,H,W*(.084+Math.max(0,1.65-aspect)*.066),0,W,H);
   camera.updateProjectionMatrix();return
  }
  if(m.walkOn==='fitting'){
   ballShade.visible=false;
   const k=m.scale(m.user),x=m.user.x,h=m.zoom?1.61*k:1.1;
   camera.fov=m.zoom?28:35;
   camera.position.set(x,h+(m.zoom?.131:.034),4.3+(m.zoom?1.43*k:4.26));
   camera.lookAt(x,h,4.3);
   camera.setViewOffset(W,H,W*.241,0,W,H);
   camera.updateProjectionMatrix();return
  }
  if(m.duel){
   const shot=m.cameraShot;
   camera.fov=shot.fov+Math.max(0,shot.aspect-aspect)*25;
   camera.position.set(shot.x,shot.y,shot.z);camera.lookAt(shot.tx,shot.ty,shot.tz);
   if(m.walkOn==='quickPick')camera.setViewOffset(W,H,W*.272,0,W,H)
  }else{
   const fitting=m.walkOn==='creation'||m.walkOn==='clothes';
   camera.fov=(fitting?32:36)+Math.max(0,1.77-aspect)*13;
   const x=m.owner.x;
   camera.position.set(x+.065*lean,fitting?1.25:1.06,fitting?6.79:7.14);
   camera.lookAt(x,fitting?1.135:1.053,4.3);
   const focus=fitting?.273:aspect>1.86?.227:aspect>1.55?.208:.18;
   camera.setViewOffset(W,H,W*(.5-focus),0,W,H)
  }
  camera.updateProjectionMatrix()
 }
 function render(m,dt){
  location(m);studio(m.demo===6);
  const framing=!!(m.origin||m.walkOn==='fitting'||m.walkOn==='lobby');
  if(framing!==actorFocus){actorFocus=framing;resize()}
  portraitLight(m);
  if(m.walkOn==='champion')prize??=trophy();
  if(prize)prize.visible=m.walkOn==='champion';
  if(cue)cue.hidden=true;
  const delivery=m.fly?.type==='pass'?m.fly:null;
  const marked=delivery?.target||(m.owner===m.user&&!m.action&&!m.dead&&!m.walkOn&&!m.yard&&
   (m.fixture?.team?m.passTarget:m.size===2&&(!m.demo||m.demo===7)?m.mate(m.user):null));
  const passColor=delivery?.from.team?0xffb658:0x69ffdc;
  targetRing.visible=!!(marked&&!marked.down&&!marked.stun&&!marked.shoot);
  if(targetRing.visible){
   targetRing.position.set(marked.x,.046,marked.z);
   targetRing.scale.setScalar(delivery?1+.17*Math.sin(Math.PI*delivery.t/delivery.len):1);
   targetRing.material.color.setHex(passColor)
  }
  if(m.full&&mobile)renderer.shadowMap.enabled=false;
  else renderer.shadowMap.enabled=quality<2;
  if(m.walkOn){
   fill.position.set(1.3,3.4,7.4);fill.intensity=2.46;
   if(m.duel){
    const {x,y,z}=m.cameraShot;fill.position.set(x-.69,y+.88,z+1.2);fill.intensity=3.18
   }
   if(m.walkOn==='lobby'){fill.position.set(-1.6,3.5,8.2);fill.intensity=1.95}
   if(m.origin){fill.position.set(-2.2,2.94,7.57);fill.intensity=m.page===2?1.82:2.32}
   if(m.walkOn==='fitting'){fill.position.set(-2.74,3.28,7.3);fill.intensity=2.02}
  }else if(m.full){
   fill.position.set(8,5,1.5);fill.intensity=2.23
  }else if(!gallery){
   fill.position.set(4,7,6);fill.intensity=1.85
  }
  circle.visible=ballShade.visible=true;
  tell(m);
  if(prev!==m||m.grace>.57&&driveView>.2){prev=m;pulse=0;trigger=false;camX=m.size===2?0:-.84;camZ=1.77;close=driveView=sideView=0;trail.forEach(o=>o.visible=false)}
  if(m.full)broadcast(m,dt);
  callPlayers(m);
  actors.forEach((o,i)=>{
   const shown=!!m.players[i]&&!m.players[i].out&&(!m.walkOn||m.duel||m.photo||i===m.focus)&&(m.demo===6?m.user.i===i:!m.demo||!i||m.demo===2||m.demoGuard&&i===1||m.demo===7&&i===2);
   o.root.visible=o.shade.visible=shown;
   if(shown)o.pose(m.players[i],m);else o.gear.bar.visible=false
  });
  ball.visible=!m.hideBall&&!m.photo&&m.demo!==6&&m.walkOn!=='fitting';
  if(m.demo===6){
   for(const o of [...trail,...decoys,circle,burst,sparks,shock,orbGlow,dragon,ballShade,rear])o.visible=false;
   for(const o of lootModels)o.root.visible=false;
   for(const o of traps3D)o.g.visible=false;
   const wide=m.fullBody;
   camera.clearViewOffset();camera.fov=wide?36:29;
   camera.position.set(0,wide?1.05:1.62,wide?8.24:5.66);
   camera.lookAt(0,wide?.795:1.566,4.2);camera.updateProjectionMatrix();
   renderer.render(scene,camera);return
  }
  let p=m.user,b=m.ball;
  
  ball.position.set(b.x,b.y,b.z);
  // Backspin is relative to the shot direction, even from the wings.
  if(m.fly?.type==='shot'){
   const angle=m.fly.from.finish?.dir??m.fly.from.angle;
   shotAxis.set(-Math.cos(angle),0,Math.sin(angle));
   ball.rotateOnWorldAxis(shotAxis,dt*(m.fly.dunk?3.4:m.fly.layup?8:14))
  }else if(delivery){
   shotAxis.set(-delivery.dz,0,delivery.dx);ball.rotateOnWorldAxis(shotAxis,dt*11)
  }else if(m.owner){
   const carry=m.action||m.charge!==null;
   ball.rotateX(-dt*(carry?.79:3.55));
   ball.rotateZ(dt*m.owner.sideMix*(carry?.35:1.66))
  }else ball.rotateX(dt*(m.fly?6.7:2.6));
  if(m.duel){
   ballShade.visible=ball.visible;circle.visible=false;
   if(!m.owner||m.action)ball.rotation.set(.23,m.intro===13?m.spinBall:.52,m.intro===13?-.21:m.spinBall)
  }
  ballShade.position.set(b.x,.018,b.z);ballShade.material.opacity=1/(1+b.y*.65);
  effects(m,m.elapsed);
  let power=m.action?.ult||m.fly?.ult;
  burst.visible=!!power;
  if(burst.visible){
   burst.position.set(p.x,p.lift,p.z);burst.rotation.y=m.elapsed*11;burst.scale.y=p.dash?.52:1;
   arcs.forEach(o=>{o.material.opacity=power?.92:.56})
  }
  const event=!m.duel&&m.net>.41||p.swipe>.24||p.dash>.25;
  if(!trigger&&event){pulse=.33;if(m.net>.41)origin.set(0,3.08,m.full&&m.team?COURT_SPAN:0);else origin.set(p.x,.45,p.z)}
  if(m.impact&&m.impact.type!=='loot'&&m.impact!==lastImpact){
   lastImpact=m.impact;origin.copy(m.impact);pulse=.33;
   let color=m.impact.type==='parry'?0x74faff:m.impact.type==='knock'?0xff5b25:0xffd14a;
   shock.material.color.setHex(color);sparks.material.color.setHex(color)
  }
  trigger=event;pulse=Math.max(0,pulse-dt);sparks.visible=shock.visible=pulse>0;
  if(pulse){
   const a=.33-pulse;shock.position.copy(origin);shock.scale.setScalar(a*1.8+.105);shock.material.opacity=pulse*.64;
   for(let i=0;i<30;i++){
    const v=i*2.4,r=.046+a*(.8+i%8*.26);
    xyz[i*3]=origin.x+Math.cos(v)*r;xyz[i*3+1]=origin.y+a*(1.8+Math.sin(i*1.69)*2.2)-a*a*4.6;xyz[i*3+2]=origin.z+Math.sin(v)*r
   }
   embers.attributes.position.needsUpdate=true;sparks.material.opacity=pulse*1.7
  }

  // Sample the same parabola as the live ball so the tail has the same length at any FPS.
  const airTime=delivery?delivery.len-delivery.load:0;
  const uPass=delivery?(delivery.t-delivery.load)/airTime:0;
  for(let j=trail.length-1;j>=0;j--){let o=trail[j];
   if(delivery){
    const r=uPass-(j+1)*Math.min(.029,.012/airTime);
    o.visible=r>0;
    if(o.visible){
     const a=delivery.out,v=r/uPass;
     const bend=delivery.behind?4*delivery.bend*r*(uPass-r):0;
     o.position.set(interpolate(a.x,b.x,v)+delivery.dz*bend,interpolate(a.y,b.y,v)+delivery.loft*r*(uPass-r),interpolate(a.z,b.z,v)-delivery.dx*bend);
     o.material.color.setHex(passColor);o.material.opacity=.42*(1-j/trail.length)
    }
    continue
   }
   o.visible=!!(power||m.fly?.type==='shot'||m.owner?.dash);let src=j?trail[j-1]:ball;
   if(!src.visible||o.position.distanceTo(src.position)>1.4)o.position.copy(ball.position);else o.position.lerp(src.position,Math.min(1,dt*58));
   o.material.opacity=(power?.95:.19)*(1-j/trail.length);o.material.color.setHex(ballColors[m.fly?.orb]||(power?0xffb31d:0xff9341))
  }
  net.scale.y=1+Math.sin(m.net*19)*m.net*.58;net.rotation.z=m.net*Math.cos(m.net*23)*.3;hoop.rotation.x=m.net*Math.sin(m.net*27)*.17;
  if(m.full){
   secondNet.scale.y=m.team?net.scale.y:1;secondNet.rotation.z=m.team?net.rotation.z:0;secondRim.rotation.x=m.team?hoop.rotation.x:0;
   if(m.team){net.scale.y=1;net.rotation.z=hoop.rotation.x=0}
   rear.visible=false;renderer.render(scene,camera);return
  }
  const k=1-Math.exp(-dt*5.8),far=zoom?2.56:m.fixture?.team ? .86 : 0;
  const passing=m.fly?.type==='pass',shotView=!!(m.action||m.fly?.type==='shot');
  const partner=passing?m.fly.target:m.size===2?m.mate(p):m.passTarget;
  // Include the far wing while keeping the controlled player clear of both thumbs.
  const shift=partner?cap((partner.x-p.x)*.24,-1.42,1.42)*cap(1.36-Math.abs(p.x)*.23,0,1):0;
  const aim=cap(passing?p.x*.26+b.x*.52+partner.x*.22:p.x*.65+b.x*.085+shift,-5.1,5.1);
  close+=((shotView?1:0)-close)*(1-Math.exp(-dt*6));
  const inside=p.finish&&p.finish.type!=='jump'&&(p.shoot||p.follow);
  const targetView=zoom?0:inside?1:cap((4.9-dist(p))*.16,0,.37);
  driveView+=(targetView-driveView)*(1-Math.exp(-dt*(inside?4.8:3.9)));
  sideView+=((inside?-p.finish.hand:0)-sideView)*(1-Math.exp(-dt*4.3));
  camX+=(aim-camX)*k;
  camZ+=(Math.max(0,p.z-5.35)*1.16-camZ)*k;
  const depth=Math.max(camZ,(p.z-5.55)*1.23,0)+(partner?.28:0);
  camera.clearViewOffset();camera.position.set(camX*1.13+sideView*2.32,3.37+depth*.34+far*.62-driveView*.9,11.12+depth+far-driveView*3.42);
  camera.fov=45+Math.max(0,1.75-camera.aspect)*22;
  camera.lookAt(camX*.77,1.38+close*.42,3.25+depth*.41-driveView*2.75);
  camera.updateProjectionMatrix();
  rear.visible=m.demo===1||m.demo===2;
  if(m.demo){
   circle.visible=false;
   const solo=m.demo!==2&&!m.demoGuard;
   actors[1].root.visible=actors[1].shade.visible=!solo;actors[1].gear.bar.visible=false;
   camera.fov=(m.demo===1?39:m.demo===2?38:44)+Math.max(0,1.54-camera.aspect)*18;
   if(m.demo===1){
    if(m.clip==='wrap'){camera.position.set(p.x+2.84,1.28,p.z+2.98);camera.lookAt(p.x,.88,p.z)}
    else{camera.position.set(.58*Math.sin(m.elapsed*.96)+.52*p.x,1.03,p.z-4.13);camera.lookAt(p.x*.82,.91,p.z)}
   }else if(m.demo===7){
    if(m.clip==='behind'){camera.position.set(5.9,2.65,8.49);camera.lookAt(.19,1.01,5.04)}
    else{camera.position.set(.2,2.85,11.07);camera.lookAt(0,1.02,4.75)}
   }else if(m.demo===2){
    if(m.clip==='combo'){camera.position.set(4.84,1.29,5.52);camera.lookAt(0,.68,4.91)}
    else{camera.position.set(5.85,1.69,5.94);camera.lookAt(0,1.01,4.31)}
   }else if(m.demoLine){
    camera.position.set(7.9,1.72,4.9);camera.lookAt(.18,1.52,2.17)
   }else if(m.demo===8){
    camera.position.set(5.56,2.06,4.43);camera.lookAt(0,1.53,1.01)
   }else if(m.demoGuard){
    camera.position.set(5.51,1.31,3.97);camera.lookAt(0,1.52,1.1)
   }else if(m.demo===3){
    camera.position.set(8.07,1.86,3.82);camera.lookAt(.57,1.51,2.4)
   }else{
    const side=m.demo===4?-1:1;
    camera.position.set(side*6.88,1.02,2.52);camera.lookAt(.54*side,1.29,1.08)
   }
   camera.updateProjectionMatrix()
  }else if(m.walkOn)sidelines(m);else if(m.yard)courtWalk(m);else track(m);
  renderer.render(scene,camera)
 }
 resize();
 return {render,resize,portrait,get wide(){return zoom},toggle(){zoom=1-zoom},recover(){if(quality>0){quality--;resize()}},reduce(){if(quality<2){quality++;if(quality===2)renderer.shadowMap.enabled=false;resize()}}}
}
