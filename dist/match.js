'use strict';
const cap=(x,l,h)=>Math.max(l,Math.min(h,x)),dist=(a,b={x:0,z:0})=>Math.hypot(a.x-b.x,a.z-b.z);
const interpolate=(a,b,t)=>a+(b-a)*t,smooth01=t=>{let q=cap(t,0,1);return q*q*(3-2*q)};
const schools=[
 {name:'飞龙',skill:'龙腾灌篮',desc:'离筐 5 米内腾空暴扣，穿过防线。'},
 {name:'流云',skill:'流云穿心',desc:'任意位置凌空出手，无视干扰，弧外得三分。'},
 {name:'伏虎',skill:'伏虎擒球',desc:'防守时隔空夺球，范围 4 米。突破冷却更快。'}
];
// The visitors attack toward +Z. Half-court players share the near rim.
const COURT_SPAN=24.84;
const dunkNames={reverse:'转身背扣',line:'罚球线起扣',poster:'隔人骑扣'};
const rimDistance=p=>Math.hypot(p.x,p.z-(p.rimZ||0));
const trickNames={wrap:'背后运球',stride:'交叉步',hesi:'拜佛',sham:'山姆高德',behind:'背身传球',float:'抛投',hook:'勾手',bank:'背身勾手打板',lion:'狮子吼',frog:'蛤蟆功',dragon:'降龙十八掌',lastPalm:'亢龙有悔',redirect:'借力打力'};
class Match {
 constructor(size,school,hard,emit=()=>{}){
  Object.assign(this,{size,school,hard,emit,score:[0,0],time:180,elapsed:0,golden:false,energy:60,players:[],stats:{rebounds:0,timedBoards:0,shots:0,hits:0,blocks:0,steals:0,dunks:0,layups:0},ball:{x:0,y:1,z:0},finished:false,net:0,shake:0});
  for(let i=0;i<size*2;i++)this.players.push({i,team:i%2,phase:0});
  this.full=size===5;
  this.endZ=this.full?COURT_SPAN+1.16:8.5;
  if(this.full)for(const p of this.players)p.rimZ=p.team?COURT_SPAN:0;
  this.reset(0);
 }
 reset(team){
  for(const p of this.players){
   let off=team===p.team,side=p.i<2?-1:1;
   Object.assign(p,{x:side*(p.i<2?(off?1.55:.32):(off?3.86:2.73)),z:p.i<2?(off?6.64:4.05):(off?3.12:1.9),vx:0,vz:0,footwork:null,runTime:0,angle:off?Math.PI:0,dash:0,cd:0,jump:0,swipe:0,lock:0,shoot:0,pass:0,stun:0,lift:0,beat:.27,side:-1,oldSide:-1,idleBeats:0,cutBeat:0,handle:'pound',cutDir:0,cutWindow:0,stepDir:0,stepTime:0,catchTime:0,follow:0,finish:null,landing:0,drive:0,dunking:false,contact:0,sideMix:-1,beats:0,hesitate:0})
  }
  this.user=this.players[0];this.fly=null;this.dead=0;this.action=null;this.own(this.players[team]);this.grace=.65;this.hand();
 }
 // The roster is immutable during play. A catch changes the input cursor only.
 cover(o){
  let best=null,score=Infinity;
  for(const q of this.players){
   if(q.team===o.team)continue;
   const locked=q.down||q.stun||q.jump||q.shoot||q.punch||q.dash;
   const d=(q.x-o.x)**2+(q.z-o.z)**2+(locked?10000:0);
   if(d<score||d===score&&q===this.user){score=d;best=q}
  }
  return best
 }
 assignment(p){
  const q=this.players[p.i^1],carrier=this.owner;
  // If the selected defender takes the ball handler, his teammate picks up the free man.
  if(!p.team&&carrier?.team){
   if(p===this.user)return carrier;
   if(q===carrier)return this.players[this.user.i^1]
  }
  return q
 }
 own(p){
  this.doubleDrive=null;this.runner=false;
  for(const q of this.players){q.box=false;q.dragonUntil=0;q.outlet=0}
  const caught=this.fly?.type==='pass'&&this.fly.target===p;
  if(!p.team)this.user=p;
  else if(this.size>1&&(caught||this.full&&this.team!==p.team))this.user=this.cover(p);
  if(this.owner)this.owner.footwork=null;
  this.pullup=false;p.footwork=null;
  this.owner=p;this.team=p.team;
  p.travel=p.pressure=p.bankTurn=0;
  p.handle='pound';p.oldSide=p.side;p.cutDir=p.cutWindow=p.stepTime=p.stepDir=p.cutBeat=0;
  this.fly=null;this.action=null;this.charge=null;this.clock=14;this.grace=.38;this.aiTime=0;this.aiAim=1.9+Math.random()*1.8;this.passed=false;
 }
 gain(n){this.energy=Math.min(100,this.energy+n)}
 say(t,s='tick'){this.emit(t,s)}
 enemy(p){return this.players.filter(q=>q.team!==p.team).sort((a,b)=>dist(a,p)-dist(b,p))[0]}
 mate(p){return this.players.find(q=>p.team===q.team&&p!==q)}
 // Include the whole painted lane, mirrored for the visitors in 5v5.
 inPaint(p){
  return Math.abs(p.x)<=(this.full?2.39:2.31)&&Math.abs(p.z-(p.rimZ||0))<=(this.full?COURT_SPAN/2-8.32:4.11)
 }
 freeFinish(p){return this.finishType(p)!=='jump'||this.inPaint(p)}
 get aiming(){return this.charge!==null&&this.owner===this.user&&!this.freeFinish(this.user)}
 get power(){return this.charge===null?0:1-Math.abs(1-this.charge%2)}
 get loose(){return this.fly&&this.fly.type==='loose'}
 input(key,down,x=0,z=0){
  const p=this.user,o=this.owner;
  if(this.dead||this.finished)return;
  if(!down){
   if(key==='shot'&&this.charge!==null&&o===p){this.shoot(p,false,this.charge<.158?.46:this.power);this.charge=null}
   return;
  }
  if(key==='pass'&&this.size>1){
   if(o===p&&!this.action&&this.charge===null)this.throwTo(p);
   else if(this.team===1||this.loose)this.user=this.mate(p);
   return
  }
  if(p.stun>0||p.jump>0||p.shoot>0||p.dash>0||this.charge!==null)return;
  if(key==='super'){
   if(this.energy<100)return this.say('还差 '+Math.ceil(100-this.energy)+' 点真气');
   if(this.school===2){
    if(!o||!o.team||this.action)return this.say('对方运球时使用');
    if(dist(o,p)>4)return this.say('靠近对手至 4 米内');
    this.energy=0;this.steal(p,true)
   }else{
    if(o!==p||this.action)return this.say('持球时使用');
    if(!this.school&&rimDistance(p)>5)return this.say('进入篮下 5 米范围');
    this.energy=0;this.shoot(p,true,.7)
   }return
  }
  if(key==='shot'){
   if(o===p&&!this.action){
    if(this.freeFinish(p)){
     const type=this.finishType(p);
     this.shoot(p,false,.7,type==='jump'?'layup':type);
     // A lateral finish becomes a reverse at the rim or a double clutch from farther out.
     const lateral=((p.rimZ||0)-p.z)*x+p.x*z;
     if(this.action?.dunk&&Math.abs(lateral)>.53*rimDistance(p)){
      this.setDunk('reverse',Math.sign(lateral))
     }else if(this.action?.layup&&Math.abs(lateral)>.53*rimDistance(p)){
      const a=this.action;
      a.jelly=p.finish.jelly=true;p.finish.hand=-Math.sign(lateral);
      a.len=.88;p.shoot=a.len+p.finish.descent
     }
    }else {
     this.pullup=p.runTime>0&&p.drive<=0;
     this.gather=this.localBall(p);this.charge=0
    }
   }else if(this.team===1||this.loose){
    p.jump=.68;this.emit('','jump')
   }
  }
  if(key==='move'&&p.cd<=0){
   if(o===p&&!this.action||this.loose){
    let d=Math.hypot(x,z);if(d<.15){let t=this.loose?this.ball:{x:0,z:0};x=t.x-p.x;z=t.z-p.z;d=Math.hypot(x,z)||1}
    p.dx=x/d;p.dz=z/d;p.dash=.28;p.cd=this.school===2?.86:1.48;this.gain(6);this.emit('','dash')
   }else if(o&&o.team&&!this.action)this.steal(p,false)
  }
 }
 steal(p,ult){
  let o=this.owner;if(!o||o.team===p.team||this.action)return;
  p.swipe=.32;p.cd=1.13;
  if(ult||this.grace<=0&&!o.dash&&dist(p,o)<(p===this.user?1.38:1.03)&&(p===this.user||Math.random()<(this.hard?.46:.23))){
   o.stun=.53;this.own(p);if(!p.team){this.stats.steals++;if(!ult)this.gain(24)}
   this.say(ult?'伏虎擒球':p.team?'被抢断':'抢断成功','dash')
  }else if(p===this.user)this.say('未抢到球')
 }
 throwTo(p){
  const target=this.mate(p);if(!target)return;
  const dx=target.x-p.x,dz=target.z-p.z,n=Math.hypot(dx,dz)||1;
  // Only the adjustable portion of the flight can be shortened by stacked bonuses.
  const load=.10,minAir=.18+Math.min(.34,n*.015),extra=.044+.011*Math.min(n,13);
  const push=Math.min(.64,n*.32),loft=4*(.18+Math.min(.41,n*.036));
  this.fly={type:'pass',from:p,target,start:{...this.ball},t:0,load,minAir,loft,len:load+minAir+extra,
   out:{x:p.x+dx/n*push,y:1.42*(this.teams?this.scale(p):1),z:p.z+dz/n*push},dx:dx/n,dz:dz/n};
  if(p.outlet>this.elapsed){
   this.fly.outlet=true;this.boostPass(.48);p.outlet=0
  }
  p.pass=.3;this.owner=null;this.emit('','pass')
 }
 boostPass(factor){
  const f=this.fly;if(f?.type!=='pass')return;
  const floor=f.load+f.minAir;
  f.len=floor+Math.max(0,f.len-floor)*cap(factor,.05,1)
 }
 // Select once at gather so an approach cannot turn into another move midair.
 finishType(p){
  const d=rimDistance(p);
  if(this.teams&&this.buff(p,'giant')&&d<4)return 'dunk';
  if(d<1.82||p.drive>0&&d<2.45)return 'dunk';
  return d<3.24?'layup':'jump'
 }
 // The half-court and full-court markings lie 4.11 and 4.10 m from the hoop.
 atLine(p){
  const distance=Math.abs(p.z-(p.rimZ||0)),line=this.full?COURT_SPAN/2-8.32:4.11;
  return Math.abs(p.x)<=2.15&&distance>=line-.22&&distance<=line+.86
 }
 rimGuard(p){
  const d=rimDistance(p)||1,fx=-p.x/d,fz=((p.rimZ||0)-p.z)/d;
  return this.players.find(q=>{
   if(q.team===p.team||q.down||q.stun||q.out||q.shoot)return false;
   const x=q.x-p.x,z=q.z-p.z,ahead=x*fx+z*fz;
   return ahead>.34&&ahead<d-.13&&Math.abs(x*fz-z*fx)<.61&&rimDistance(q)<1.35
  })
 }
 setDunk(style,side,guard=null){
  const a=this.action,p=a.p,f=p.finish;
  a.style=f.style=style;a.guard=guard;a.twist=side;
  a.len=style==='line'?.83:style==='reverse'?.72:.68;
  p.shoot=a.len+f.descent;
  if(style==='reverse')f.hand=-side;
  if(style==='line'){
   const distance=Math.abs(a.z-(p.rimZ||0)),line=this.full?COURT_SPAN/2-8.32:4.11;
   a.plantTravel=cap((distance-line)/distance*a.d/Math.max(.1,a.d-.415*f.scale),0,.32)
  }
 }
 shoot(p,ult,timing,finish){
  const d=rimDistance(p),type=ult?(this.school===0?'dunk':'jump'):this.touchShot?'layup':finish||this.finishType(p);
  const dunk=type==='dunk',layup=type==='layup',close=dunk||layup;
  const hand=close?(Math.abs(p.x)>.38?-Math.sign(p.x):p.side):-1;
  const scale=this.teams?this.scale(p):1;
  const pullup=!!(this.pullup&&this.charge!==null&&p===this.user&&!close&&!ult);
  const len=dunk?(ult?.69:.534):layup?.75:pullup?.404:.365;
  const descent=dunk?.46:layup?.39:.37;
  const peak=dunk?3.33-2.025*scale:layup?Math.max(.48,2.77-1.94*scale):.62;
  const direction=Math.atan2(-p.x,(p.rimZ||0)-p.z);
  const origin=p.angle,turn=Math.atan2(Math.sin(direction-origin),Math.cos(direction-origin));
  this.action={p,d,dunk,layup,pullup,ult,timing,charged:this.charge!==null&&this.charge>.13,t:0,len,x:p.x,z:p.z,start:this.localBall(p),origin,turn,points:d>=6.25&&!dunk?3:2};
  // Only floaters outside the paint use the distance-shot rules.
  this.action.inside=close&&(this.touchShot!=='float'||this.inPaint(p));
  if(this.action.inside)this.action.pressure=this.rimPressure(this.action);
  // Lock the takeoff point and preserve the original scoring distance.
  const fade=close?0:pullup?-.085:ult?.135:cap(.41-.044*Math.max(d-3,0),.19,.41);
  p.finish={hand,type,descent,peak,scale,fade,pullup,dir:direction};this.pullup=false;p.runTime=0;
  p.dunking=dunk;p.shoot=len+descent;p.dash=p.drive=p.follow=p.landing=0;p.vx=p.vz=0;this.charge=null;
  if(dunk){
   if(ult&&this.atLine(p))this.setDunk('line',hand);
   else if(!ult&&d>1.05){
    const q=this.rimGuard(p);
    if(q)this.setDunk('poster',hand,q)
   }
  }
  if(!p.team)this.stats.shots++;
  if(ult)this.say(schools[this.school].skill,'power');else this.emit('','jump');
 }
 settle(p,dt){
  p.landing=Math.max(0,p.landing-dt);
  p.follow=Math.max(0,p.follow-dt);
  if(!p.shoot)return;
  p.shoot=Math.max(0,p.shoot-dt);
  if(!p.shoot){p.landing=.215;p.lift=0;return}
  const f=p.finish;
  if(f&&this.action?.p!==p){
   const t=1-cap(p.shoot/f.descent,0,1);
   p.lift=f.peak*(1-t*t);
   if(f.style==='poster'&&f.releaseX!==undefined){
    // Coast past the contest instead of landing on the defender. A missed
    // dunk goes straight back into live collision handling at touchdown.
    const glide=smooth01(t),side=f.clearSide;
    p.x=cap(f.releaseX+.72*side*Math.cos(f.dir)*glide,-6.55,6.55);
    p.z=cap(f.releaseZ-.72*side*Math.sin(f.dir)*glide,-.78,this.endZ)
   }
   if(f.fade&&p.follow&&f.releaseX!==undefined){
    const coast=f.fade*.29*t*(2-t);
    p.x=cap(f.releaseX-Math.sin(f.dir)*coast,-6.55,6.55);
    p.z=cap(f.releaseZ-Math.cos(f.dir)*coast,-.78,this.endZ)
   }
  }
 }
 // Coordinates relative to the hips, with local -X on the player's right.
 localBall(p){
  const dx=this.ball.x-p.x,dz=this.ball.z-p.z,c=Math.cos(p.angle),s=Math.sin(p.angle);
  return {x:dx*c-dz*s,y:this.ball.y-p.lift,z:dx*s+dz*c}
 }
 // Input is relative to the attacking basket, including the side-on full court.
 driveKind(p,x,z){
  const n=Math.hypot(x,z)*rimDistance(p);if(n<.001)return '';
  const forward=((p.rimZ||0)-p.z)*z-p.x*x;
  const dir=forward/n;
  return dir<-.915?'stepback':dir<-.38?'split':dir<.38?'cross':dir<.915?'turn':''
 }
 // Interpret the stick in basket space. Attacking the other end flips both axes.
 trickPick(p,k,x,z){
  const sector=Math.hypot(x,z)<.2?0:({cross:2,split:3,stepback:3}[this.driveKind(p,x,z)]||1);
  return ({move:['hesi','stride','wrap','sham'],fight:['lion','dragon','redirect','frog']})[k]?.[sector]
 }
 touchFinish(p,x,z){
  const d=rimDistance(p);
  if(d>4.8||Math.hypot(x,z)<.32)return '';
  const axis=this.driveKind(p,x,z);
  if(d>=3.24&&this.finishType(p)==='jump')return axis===''?'float':'';
  if(d<.78||d>=3.24)return '';
  return axis==='stepback'?'bank':axis==='split'?'hook':''
 }
 backPass(p,q){
  if(!q||p.outlet>this.elapsed)return false;
  const fwd=(q.z-p.z)*((p.rimZ||0)-p.z)-(q.x-p.x)*p.x;
  return fwd<-.39*rimDistance(p)*dist(p,q)
 }
 trickDrive(p,kind,x,z,chosenSide){
  const d=rimDistance(p)||1,fx=-p.x/d,fz=((p.rimZ||0)-p.z)/d;
  const len={hesi:.64,wrap:.52,stride:.46,sham:.62}[kind];
  const side=chosenSide||(kind==='hesi'?p.side:kind==='sham'?-p.side:Math.sign(fz*x-fx*z)||-p.side);
  p.footwork={kind,len,side,from:p.side,u:0,angle:p.angle,start:this.localBall(p),fx,fz,
   bounce:{hesi:.72,wrap:.51,stride:.42,sham:.39}[kind]};
  p.lift=0;p.oldSide=kind==='wrap'?-side:p.side;p.side=side;p.drive=len+.21;p.dash=kind==='hesi'?0:Math.min(.18,p.dash);
  p.stepTime=p.cutWindow=p.hesitate=p.catchTime=0;p.cut=null;p.handle='pound'
 }
 startDrive(p,kind=this.driveKind(p,p.dx,p.dz)){
  if(!kind)return;
  const len={cross:.39,split:.42,turn:.49,stepback:.34}[kind];
  const side=Math.sign(((p.rimZ||0)-p.z)*p.dx+p.x*p.dz)||p.side;
  const start=this.localBall(p);
  // A same-side drive is an in-and-out. Never teleport an airborne
  // ball to the opposite hand just to start the crossover animation.
  const from=kind==='cross'?(Math.sign(start.x)||p.side):kind==='stepback'?p.side:-side;
  p.footwork={kind,len,side,from,u:0,angle:p.angle,start};
  p.oldSide=from;p.side=kind==='stepback'||kind==='turn'?from:side;
  p.stepTime=p.cutWindow=p.hesitate=p.catchTime=0;
  p.handle=kind==='split'?'split':kind==='cross'?'snap':'pound';
  p.drive=len+.23
 }
 driveVelocity(p,dt){
  const w=p.footwork,{kind,len,side}=w;
  const last=w.u,u=w.u=Math.min(1,last+dt/len);
  if(w.bounce){
   const {fx,fz,bounce}=w;
   if(last<bounce&&u>=bounce){p.beats++;this.emit('','bounce',1.18)}
   p.beat=u<bounce?.5+.5*u/bounce:.5*(u-bounce)/(1-bounce);
   const arc=(a,b)=>Math.sin(Math.PI*cap((u-a)/(b-a),0,1));
   let run,cut;
   if(kind==='hesi'){
    if(last<.32&&u>=.32){
     const q=this.enemy(p);
     if(q!==this.user&&dist(p,q)<1.85&&!q.guard&&!q.jump&&!q.stun&&!q.down&&!q.punch&&!q.dash&&(!this.hard||Math.random()<.48)){
      q.jump=.68;this.say('晃起防守 · 突破','jump')
     }
    }
    run=8.8*arc(.48,1);cut=2.3*arc(.52,1)
   }else if(kind==='sham'){
    run=2.6*arc(0,.41)+6.5*arc(.53,1);cut=-4.2*arc(0,.37)+9.3*arc(.39,1)
   }else if(kind==='wrap'){
    run=3.3*arc(0,1);cut=9*arc(.16,1)
   }else{
    run=9.4*arc(.09,1);cut=-4*arc(0,.25)+5.1*arc(.23,.9)
   }
   return [fx*run+fz*side*cut,fz*run-fx*side*cut]
  }
  if(last<.5&&u>=.5){p.beats++;this.emit('','bounce',1.16)}
  p.beat=(u+.5)%1;
  const peak=Math.sin(Math.PI*u);
  let speed=10.4*peak,bend=0;
  if(kind==='cross'){
   // Sell the opposite direction with the shoulders and outside foot.
   speed=10.85*Math.sin(Math.PI*cap((u-.135)/.865,0,1))-2.21*Math.sin(Math.PI*cap(u/.21,0,1))
  }else if(kind==='turn'){
   speed=8.9*peak;bend=-side*4.2*Math.sin(2*Math.PI*u)
  }else if(kind==='stepback')speed=6.15*peak;
  return [p.dx*speed-p.dz*bend,p.dz*speed+p.dx*bend]
 }
 // Local +X is the left hand. Read the stick in basket space even after
 // the pelvis has turned into the run. A change of hand is latched at contact.
 carryLine(p,dt,speed,rim){
  const direction=Math.atan2(p.vx,p.vz)-rim;
  const yaw=Math.atan2(Math.sin(direction),Math.cos(direction));
  const stride=smooth01((speed-.55)/3.3)*(1-smooth01((Math.abs(yaw)-2.24)/.68));
  let nearest=9;
  for(const q of this.players){
   if(q.team===p.team||q.down||q.stun)continue;
   const dx=q.x-p.x,dz=q.z-p.z;
   if(dx*p.vx+dz*p.vz<-.42*speed)continue;
   nearest=Math.min(nearest,dx*dx+dz*dz)
  }
  const tight=1-smooth01((Math.sqrt(nearest)-.95)/1.27);
  const mix=1-Math.exp(-dt*14);
  p.pressure=interpolate(p.pressure||0,tight,mix);
  p.travel=interpolate(p.travel||0,stride,mix);
  // A running cut has a short braking step. Stay open to the basket for
  // a retreat or a defender within arm's reach.
  const follow=this.full?1:.84;
  const turn=cap(yaw,-2.02,2.02)*stride*(follow-.36*p.pressure);
  // On a reversal stay open as the ball crosses the shoe line.
  // The stick still moves the player while the ball is airborne.
  const exchanging=p.side!==p.oldSide&&Math.sign(yaw)===p.side;
  const phase=(p.beat+.5)%1;
  const waiting=Math.abs(Math.sin(yaw)*speed)>1.14&&Math.sign(yaw)!==p.side&&p.pressure<.38;
  const open=p.cutWindow>0||waiting ? .18 : exchanging ? .18+.82*smooth01((phase-.32)/.44) : 1;
  return rim+turn*open*(1-.64*smooth01((p.cutBeat-.035)/.11))
 }
 dribble(p,dt){
  if(p.footwork)return;
  const speed=cap(Math.hypot(p.vx,p.vz)/5,0,1);
  if(p.catchTime>0)p.catchTime=Math.max(0,p.catchTime-dt);
  const last=p.beat;
  // Choose the receiving hand only at the apex. One decision drives the ball and both wrists.
  const style=this.uniform?.[p.i]?.body??1;
  const hold=style===0?4:style===3?2:3;
  const hang=p.beats%hold===1&&!p.dash&&speed<.82?1-smooth01(Math.abs(last-.5)/.195):0;
  p.hesitate=hang;
  // A direction reversal is latched until the next palm contact. Never redirect
  // a ball in free flight, or pause the player's movement waiting for a beat.
  p.cutWindow=Math.max(0,p.cutWindow-dt);
  p.stepTime=Math.max(0,p.stepTime-dt);
  const rhythm=p.handle==='split'?.87:p.handle==='step'?.94:p.handle==='snap'?1.14:1;
  const run=p.travel||0;
  // One forward push over a running stride. A shorter, faster bounce
  // returns when crowded. Avoid a repeated hesitation during a sprint.
  const pace=[2.08,1.93,1.86,1.78][style]+.55*speed;
  const tempo=(interpolate(pace,1.62+.32*speed+.46*(p.pressure||0),run)+(p.dash?.56:0)+(p.cutBeat>0?.69:0))*rhythm;
  p.beat=(last+dt*tempo*(1-.56*hang))%1;
  if(p.beat<last){
   p.beats++;
   // Beat zero is floor contact. Crossing it once also works at low frame rates.
   if(!p.catchTime&&!p.lift&&p.punch?.form!=='fake'&&this.charge===null&&!this.action)
    this.emit('','bounce',p.dash?1.14:.82+.22*speed)
  }
  if(last<.5&&p.beat>=.5){
   const c=Math.cos(p.angle),s=Math.sin(p.angle);
   const across=(p.vx*((p.rimZ||0)-p.z)+p.vz*p.x)/Math.max(.1,rimDistance(p));
   const lateral=run>.18?across:p.vx*c-p.vz*s;
   p.oldSide=p.side;
   const threat=!this.walkOn&&!this.yard&&speed>.16?this.enemy(p):null;
   const side=threat?(threat.x-p.x)*c-(threat.z-p.z)*s:0;
   const cut=p.cutWindow>0&&p.cutDir,still=speed<.24;
   // Keep the live hand through a block or roar. A forced switch at
   // the top of the bounce would swap the issuing palm mid-strike.
   if(p.guard||p.punch?.tech==='lion')p.side=p.oldSide;
   else if(p.punch||p.windup!==null)p.side=-1;
   else if(cut)p.side=cut;
   else if(run>.2&&p.pressure>.23&&threat&&dist(p,threat)<1.48&&Math.abs(side)>.38)p.side=-Math.sign(side);
   else if(Math.abs(lateral)>1.14)p.side=Math.sign(lateral);
   else if(run>.55)p.side=p.oldSide;
   else if(threat&&dist(p,threat)<1.5&&Math.abs(side)>.31)p.side=-Math.sign(side);
   else if(!p.dash&&(speed<.56||p.beats%2===0))p.side=-p.side;
   const change=p.side!==p.oldSide;
   // Alternate quick crossovers with a slower scissor step. On the move
   // protect the bounce in traffic, or plant and run past the outside hip.
   if(p.punch||p.dash||p.windup!==null)p.handle=change?'snap':'pound';
   else if(cut)p.handle=change?'step':'inside';
   else if(run>.35)p.handle=change?'snap':p.pressure>.53&&p.beats%3===1?'inside':'pound';
   else if(!change)p.handle=p.beats%3===1?'inside':'pound';
   else if(still||this.demo===1)p.handle=['snap','split','step','cross','split','step','snap','cross'][p.beats%8];
   else if(speed<.72&&(threat&&dist(p,threat)<1.92||p.beats%3===0))p.handle='split';
   else p.handle=(Math.abs(lateral)>1.14||p.beats%4===0)?'step':'snap';
   p.cutWindow=0;
   if(p.handle==='step'){p.stepTime=.61;p.stepDir=p.side}
  }
 }
 hand(){
  const p=this.owner;if(!p)return;
  const c=Math.cos(p.angle),s=Math.sin(p.angle),beat=p.beat;
  const phase=beat>=.5?beat-.5:beat+.5;
  const speed=cap(Math.hypot(p.vx,p.vz)/5,0,1);
  const cross=p.oldSide!==p.side,side=interpolate(p.oldSide,p.side,smooth01((phase-.105)/.79));
  p.sideMix=side;
  const change=cross?Math.sin(phase*Math.PI):0;
  const peak=.957-speed*.135-.089*change+.146*p.hesitate-.067*cap(p.dash*12,0,1);
  const push=cap((p.vx*s+p.vz*c)/5,-1,1);
  let h=.146+4*(peak-.146)*beat*(1-beat);
  let x=side*(.538-.044*Math.cos(phase*Math.PI*2)+.042*p.hesitate-.066*speed);
  let z=.348+push*.127+.056*Math.cos(beat*Math.PI*2)+(cross?.164*(1-side*side):0)-.067*p.hesitate;
  const path=Math.sin(Math.PI*phase),gate=path*path;
  if(p.handle==='split'){
   // Approach from in front of the trailing knee. Bounce under the pelvis,
   // come out behind the leading calf and wrap around the outside thigh.
   const back=smooth01((phase-.371)/.241)*(1-smooth01((phase-.682)/.30));
   z=interpolate(z,.493-.775*back+.065*Math.cos(phase*2*Math.PI),smooth01(phase/.23)*smooth01((1-phase)/.20));
   x+=side*.105*gate;
   h-=.125*gate*4*beat*(1-beat)
  }else if(p.handle==='inside'){
   const fake=smooth01(phase/.32)*(1-smooth01((phase-.32)/.39));
   x+=p.side*(-.344*fake+.088*gate);z+=.177*fake
  }else if(cross){
   const quick=p.handle==='snap';
   x+=side*gate*(quick?.126:.064);
   h-=gate*4*beat*(1-beat)*(quick?.152:.082);
   z+=gate*(.126+(1-gate)*(p.handle==='step'?.291:.147))
  }
  if(p.travel&&!p.footwork&&!p.punch&&!p.catchTime){
   const room=1-p.pressure,run=p.travel;
   // Send the dribble ahead of the stride and receive it near the hip.
   // Ease in from either hand at the apex so changing clip never pops.
   const open=room*run;
   const stride=run*(1-(cross?.78:p.handle==='inside'?.56:0)*gate);
   x=interpolate(x,side*(.405+.051*gate+.035*p.pressure),stride);
   z=interpolate(z,.28+.11*room+(.079+.178*room)*gate+.047*Math.sin(phase*2*Math.PI),stride);
   h+=4*beat*(1-beat)*(.084*open-.089*p.pressure*run)
  }
  if(this.teams){let k=this.scale(p);x*=k;z*=k;h=.146+(h-.146)*k}
  if(p.footwork&&!p.footwork.bounce){
   const {u,kind,start,from}=p.footwork,k=this.teams?this.scale(p):1;
   const take=smooth01(u/.23),sweep=kind==='cross'?smooth01((u-.185)/.63):smooth01((u-.24)/.52),gate=Math.sin(Math.PI*u);
   const fake=kind==='cross'&&from===p.side;
   const dip=fake?smooth01((u-.09)/.335)*smooth01((.83-u)/.405):0;
   const hand=interpolate(from,p.side,sweep)*(1-.70*dip);
   p.sideMix=hand;
   // Keep the ball outside the pivot leg. For the split, cross under the hips.
   const behind=kind==='split'?smooth01((u-.31)/.32)*(1-smooth01((u-.68)/.29)):0;
   const reach=kind==='cross'?.191:kind==='turn'?.193:.137;
   const depth=kind==='split'?.174:kind==='turn'?-.27:kind==='cross'?.272+.07*dip:.11;
   x=interpolate(start.x,k*hand*(.494+reach*gate),take);
   z=interpolate(start.z,k*(.292+depth*gate-.73*behind),take);
   const rebound=4*beat*(1-beat);
   h=interpolate(start.y,.146+(.805-.19*gate)*k*rebound,take)-p.lift
  }
  if(p.footwork?.bounce){
   const {u,kind,start,bounce,side,from}=p.footwork,k=this.teams?this.scale(p):1;
   const take=smooth01(u/.21),gate=Math.sin(Math.PI*u),snatch=smooth01((u-bounce+.12)/.36);
   let hand=interpolate(from,side,snatch),reach=.46*hand,depth=.31,high=.86;
   if(kind==='wrap'){
    // Follow the belt line from the outside hip and bounce behind the heels.
    const w=smooth01((u-.18)/.64);
    reach=-side*.55*Math.cos(Math.PI*w);depth=.25-.78*Math.sin(Math.PI*w);
    hand=reach/.55;high=.73
   }else if(kind==='sham'){
    const sell=Math.sin(Math.PI*cap(u/.78,0,1));
    reach=hand*(.46+.21*sell);depth+=.47*sell;high=.95
   }else if(kind==='hesi'){
    const fake=smooth01(u/.3)*smooth01((.61-u)/.24);
    reach*=1-.69*fake;depth+=.11*fake;
    high=.86+.92*fake
   }else{depth+=.18*gate;reach*=1+.2*gate}
   const phase=u<bounce?u/bounce:(1-u)/(1-bounce);
   const height=.146+high*k*(1-phase*phase)+(kind==='hesi'?.31*smooth01(u/.32)*smooth01((.56-u)/.22):0);
   p.sideMix=hand;x=interpolate(start.x,k*reach,take);z=interpolate(start.z,k*depth,take);h=interpolate(start.y,height,take)
  }
  if(p.catchTime){
   const q=smooth01(p.catchTime/.22);x=interpolate(x,p.receive.x,q);h=interpolate(h,p.receive.y,q);z=interpolate(z,p.receive.z,q)
  }
  if(this.charge!==null){
   const q=smooth01(this.charge/.216),r=smooth01((this.charge-.15)/.56),start=this.gather,k=this.teams?this.scale(p):1;
   x=interpolate(start.x,(-.15+.03*r)*k,q);h=interpolate(start.y,(1.02+.39*r)*k,q);z=interpolate(start.z,(.43-.065*r)*k,q)
  }
  if(this.action&&!this.action.touch){
   const m=this.action,u=cap(m.t/m.len,0,1),{scale:k,hand:r}=p.finish;
   // Two hands secure the ball first. Separate the guide hand as the arm extends.
   const gather=smooth01(u/.32),rise=smooth01((u-.23)/.54),snap=smooth01((u-.71)/.29);
   const dip=(m.dunk||m.layup?1.09:Math.max(1.02,m.start.y/k-.065));
   const hand=m.gatherFrom?interpolate(m.gatherFrom.hand,r,smooth01((u-m.gatherFrom.u)/.16)):r;
   x=interpolate(m.start.x,hand*.175*k,gather);
   h=interpolate(m.start.y,dip*k,gather);
   z=interpolate(m.start.z,.424*k,gather);
   if(m.layup){
    const extend=smooth01((u-.395)/.40),roll=smooth01((u-.765)/.235);
    const show=m.jelly?smooth01((u-.32)/.26)*(1-smooth01((u-.58)/.29)):0;
    const scoop=m.jelly?Math.sin(Math.PI*smooth01((u-.53)/.39)):0;
    x+=r*k*(.265*extend-.112*roll-.559*show);
    z+=k*(.107*extend+.097*scoop-.035*roll-.083*show);
    h+=k*(.53*extend+.32*roll+.286*show-.389*scoop)
   }else if(m.dunk){
    // Sweep outside the shoulder, load behind it, then snap down through the hoop.
    const load=smooth01((u-.27)/.44),hammer=smooth01((u-.69)/.31);
    const arc=Math.sin(Math.PI*hammer);
    const reach=smooth01((u-.40)/.36);
    if(m.style==='reverse'){
     // Circle outside the shoulder first. Finish behind the head, facing away.
     x+=r*k*(.22*rise-.395*hammer);
     z+=k*(-.32*reach-.519*hammer);
     h+=k*(.883*rise+.052*hammer+.065*arc)
    }else{
     const wind=m.style==='line'?.15:m.style==='poster'?.078:0;
     x+=r*k*(.295*rise-.132*load-.335*hammer+wind*(load-hammer));
     z+=k*(-.737*load+.728*hammer+wind*Math.sin(Math.PI*rise));
     h+=k*(.947*rise-.012*hammer+.115*arc)
    }
   }else{
    // Bring the ball to the shooting eye before the late wrist release.
    const set=smooth01((u-.2)/.45),flick=smooth01((u-.69)/.31);
    x-=r*k*(.042*set+.025*flick);
    z+=k*(-.237*set+.101*flick);
    h+=k*((1.81-dip)*set+.268*flick)
   }
  }
  if(this.action?.touch){
   const m=this.action,u=cap(m.t/m.len,0,1),{scale:k,hand:r}=p.finish;
   const gather=smooth01(u/.32),up=smooth01((u-(m.touch==='bank'?.41:.23))/(m.touch==='bank'?.59:.77)),hook=m.touch!=='float';
   const sweep=Math.sin(up*Math.PI);
   x=interpolate(m.start.x,r*k*(.19+(hook?.41:.06)*sweep+(hook?.16:0)*up),gather);
   z=interpolate(m.start.z,k*(.42-(hook?.25:.09)*up),gather);
   h=interpolate(m.start.y,k*(1.08+.99*up),gather)
  }
  if(p.punch?.form==='fake'&&!this.action){
   const k=this.scale(p),u=p.punch.t/p.punch.len;
   const up=smooth01(u/.47)*smooth01((1-u)/.51);
   x=interpolate(x,-.16*k,up);z=interpolate(z,.39*k,up);h=interpolate(h,1.68*k,up)
  }
  Object.assign(this.ball,{x:p.x+c*x+s*z,y:h+p.lift,z:p.z-s*x+c*z})
 }
 // Sample an actual finish independently of its scoring and collision rules.
 poseShot(m,u){
  const p=m.p;
  const close=m.dunk||m.layup,plant=m.layup?.445:m.style==='line'?.17:m.style==='poster'?.21:m.dunk?.295:m.pullup?.255:.19;
  const ascent=cap((u-plant)/(1-plant),0,1);
  p.lift=p.finish.peak*ascent*(2-ascent);
  p.angle=m.origin+m.turn*smooth01(u/.36);
  if(m.touch){
   const dir=m.origin+m.turn,hook=m.touch!=='float',bank=m.touch==='bank';
   const spring=cap((u-(bank?.46:.24))/(bank?.54:.76),0,1);
   const reach=Math.min(m.d*.48,hook?.26:.68)*smooth01(u);
   p.lift=p.finish.peak*spring*(2-spring);
   if(hook){
    const turn=1.28*smooth01(u/.66),pivot=2.91*smooth01(u/.4)-1.61*smooth01((u-.4)/.6);
    const blend=m.gatherFrom?smooth01((u-m.gatherFrom.u)/.23):1;
    p.angle-=p.finish.hand*(bank?interpolate(turn,pivot,blend):turn)
   }
   p.x=m.x+Math.sin(dir)*reach;p.z=m.z+Math.cos(dir)*reach;
   this.hand();return false
  }
  if(m.style==='reverse')p.angle+=m.twist*Math.PI*smooth01((u-.20)/.65);
  if(m.style==='poster')p.lift+=.16*Math.sin(Math.PI*ascent);
  if(close){
   const dir=m.origin+m.turn,r=m.dunk?.415*p.finish.scale:Math.min(1.14,m.d*.52);
   // The long gather step and short plant lead into a continuous airborne glide.
   let travel=m.layup?(u<.245?.305*smooth01(u/.245):u<plant?.305+.197*smooth01((u-.245)/(plant-.245)):.502+.498*ascent):u*(1.28-.28*u);
   if(m.style==='line')travel=u<plant?m.plantTravel*u/plant:interpolate(m.plantTravel,1,ascent);
   if(m.style==='poster')travel=.08*smooth01(u/plant)+.92*ascent;
   p.x=interpolate(m.x,-Math.sin(dir)*r,travel);
   p.z=interpolate(m.z,(p.rimZ||0)-Math.cos(dir)*r,travel);
   if(m.gatherFrom&&u<m.gatherFrom.u+.16){
    // Cross-fade the first layup step into a dunk plant rather than
    // snapping the feet to the new path when a tap becomes a hold.
    const lead=(m.d-Math.min(1.14,m.d*.52))*.305*smooth01(u/.245);
    const blend=smooth01((u-m.gatherFrom.u)/.16);
    p.x=interpolate(m.x+Math.sin(dir)*lead,p.x,blend);
    p.z=interpolate(m.z+Math.cos(dir)*lead,p.z,blend)
   }
   if(m.style==='poster'){
    const sway=m.twist*.28*Math.sin(Math.PI*ascent);
    p.x+=Math.cos(dir)*sway;p.z-=Math.sin(dir)*sway
   }
  }else{
   const back=p.finish.fade*ascent*(1.35-.35*ascent);
   p.x=cap(m.x-Math.sin(p.finish.dir)*back,-6.55,6.55);
   p.z=cap(m.z-Math.cos(p.finish.dir)*back,-.78,this.endZ)
  }
  this.hand();
  return close
 }
 // Measure pressure in the takeoff direction, even on a spinning finish.
 // Count the best defender and a partial help contest, never the entire crowd.
 rimPressure(m){
  const p=m.p,dir=m.origin+m.turn,fx=Math.sin(dir),fz=Math.cos(dir);
  let best=0,help=0;
  for(const q of this.players){
   if(q.team===p.team||q.down||q.stun||q.out||q.shoot)continue;
   const x=q.x-p.x,z=q.z-p.z,gap=Math.hypot(x,z);
   if(gap>=1.85)continue;
   const front=cap(.62+.48*(fx*x+fz*z)/Math.max(.22,gap),.12,1);
   const lift=cap(1-Math.abs(q.jump-.34)/.31,0,1);
   const pressure=cap((1.85-gap)/1.1,0,1)*front*(.64+.36*lift);
   if(pressure>best){help=best;best=pressure}else help=Math.max(help,pressure)
  }
  return Math.min(1,best+.26*help)
 }
 rimBlocker(m,u){
  if(u<.59||u>.94)return;
  const p=m.p,dir=m.origin+m.turn,fx=Math.sin(dir),fz=Math.cos(dir);
  return this.players.find(q=>{
   if(q.team===p.team||q.down||q.stun||q.out||q.shoot||q.jump<.2||q.jump>.49)return false;
   const x=q.x-p.x,z=q.z-p.z;
   const reach=q.punch?.skill===9?1.85:this.combo(q,3)?1.65:this.has(q,'spring')||q.airJump?1.34:1.04;
   return x*fx+z*fz>=-.18&&Math.hypot(x,z)<reach&&dist(q,this.ball)<reach+.12
  })
 }
 rimChance(m,contest){
  // Only offset lost accuracy. Training never improves a wide-open finish.
  const resistance=m.p.team?0:cap(this.skills?.[14]||0,0,5);
  const base=m.dunk?.98:m.touch?.88:.94;
  return base-contest*(m.dunk?.48:.62)*(1-.10*resistance)
 }
 release(){
  const m=this.action,{p,d,dunk,ult,timing,points}=m,def=this.enemy(p),gap=dist(p,def);
  const perfect=!m.inside&&Math.abs(timing-.7)<.121;
  const pressure=m.inside?Math.max(m.pressure,this.rimPressure(m)):def.stun?0:cap((1.95-gap)/1.3,0,1);
  const contest=pressure*(m.orb==="ghost"?.22:1);
  const chance=m.inside?this.rimChance(m,contest):(d<4?.84:d<6.25?.72:.55)-Math.abs(timing-.7)*.84-contest*(def.jump?.53:.25)+(p.team?(this.hard?.1:-.1):.08)+(m.accuracy||0);
  const good=ult||m.orb==="dragon"&&perfect||(!this.full||d<=8.4?(!p.team&&perfect&&!dunk&&!m.touch&&contest<.85||Math.random()<chance):Math.random()<Math.min(.55,chance)*Math.exp(-.38*(d-8.4)));
  const len=m.touch==='bank'?.85:m.touch==='float'?.91:m.touch==='hook'?.73:dunk?.105:m.layup?.523:.64+Math.min(d,12)*.055,theta=Math.random()*Math.PI*2;
  const miss=good?.032:.235;
  let end={x:Math.cos(theta)*miss,z:(p.rimZ||0)+Math.sin(theta)*miss,y:3.05};
  p.follow=dunk?.425:m.layup?.435:.56;
  p.finish.releaseX=p.x;p.finish.releaseZ=p.z;
  if(m.style==='poster'){
   const lateral=(m.guard.x-p.x)*Math.cos(p.finish.dir)-(m.guard.z-p.z)*Math.sin(p.finish.dir);
   p.finish.clearSide=Math.abs(lateral)<.001?m.twist:-Math.sign(lateral)
  }
  // A defender who moved away before contact doesn't count as a poster.
  const style=m.style==='poster'&&(m.guard.down||dist(p,m.guard)>1.12)?null:m.style;
  this.fly={type:'shot',from:p,style,t:0,len,start:{...this.ball},end,points,ult,dunk,layup:m.layup,good,perfect,inside:m.inside,contest};
  if(m.touch){
   this.fly.touch=m.touch;
   // The glass sits 41 cm past the rim. The centre stays a ball radius in front.
   if(m.touch==='bank')this.fly.board={x:cap(p.x*.21,-.46,.46),y:3.47,z:(p.rimZ||0)+(p.rimZ?.265:-.265)}
  }
  if(!p.team){this.gain(ult?0:10);if(!dunk&&!m.layup&&!ult)this.say(perfect?'完美出手':timing<.58?'出手偏早':'出手偏晚','pass')}
  this.owner=null;this.action=null
 }
 block(p){
  const o=this.action?this.action.p:this.fly.from;
  if(!p.team){this.stats.blocks++;this.gain(25)}
  this.say(p.team?'被封盖':'凌空封盖','block');
  if(this.action&&o.finish){
   o.finish.peak=o.lift;o.shoot=o.finish.descent=Math.max(.14,Math.sqrt(o.lift/5))
  }
  this.rebound((p.x-o.x)*-2.6,o.rimZ?-3.5:3.5,1.25,true);
 }
 get boardLive(){return !!this.fly?.boardPlay||this.fly?.type==='shot'}
 get boardSpot(){
  if(!this.loose||!this.fly.boardPlay)return null;
  const b=this.ball,f=this.fly;
  // Forecast the descending ball at reach height, not its eventual floor bounce.
  const t=cap((f.vy+Math.sqrt(Math.max(0,f.vy*f.vy+19.62*(b.y-2.39))))/9.81,0,.84);
  const wall=(x,l,r)=>x<l?l+.7*(l-x):x>r?r-.7*(x-r):x;
  return {x:wall(b.x+f.vx*t,-6.6,6.6),z:wall(b.z+f.vz*t,-.84,this.endZ+.1),t,
   ready:t>.16&&t<.43&&b.y>1.8}
 }
 boxed(q,b){
  const dx=b.x-q.x,dz=b.z-q.z,d=Math.hypot(dx,dz);
  if(d<.48)return false;
  return this.players.some(p=>{
   if(!p.box||p.team===q.team||p.stun||p.down||p.jump)return false;
   const x=p.x-q.x,z=p.z-q.z,a=(dx*x+dz*z)/d;
   return a>.24&&a<Math.min(d+.2,1.22)&&Math.abs(x*dz-z*dx)<.69*d
  })
 }
 chaseBoard(p){
  const spot=this.boardSpot;if(!spot)return this.ball;
  const d=dist(p,spot);
  if(!p.jump&&!p.stun&&!p.shoot&&!p.down&&this.ball.y>1.78&&d<1.18){
   if(spot.t<.32&&spot.t>.09&&!this.boxed(p,spot)){p.jump=.68;p.box=false}
   else if(spot.t>=.32&&d<.74&&p.stamina>20)p.box=true
  }else if(d>.9)p.box=false;
  return spot
 }
 grabBoard(){
  const b=this.ball,f=this.fly;
  if(f.t<.155||b.y>3.48)return;
  let winner=null,best=-Infinity;
  for(const q of this.players){
   if(q.stun||q.down||q.shoot||q.punch)continue;
   const d=dist(q,b),jump=q.jump>0,magnet=this.buff(q,'magnet');
   const reach=(jump?2.04:1.65)*(this.teams?this.scale(q):1)+q.lift;
   if(b.y>reach||d>(magnet?3.25:jump?1.29:.97)||!magnet&&this.boxed(q,b))continue;
   const rating=(jump?.32+q.lift*.4:0)+(q.box?.28:0)-d;
   if(rating>best){best=rating;winner=q}
  }
  if(!winner)return;
  const p=winner,high=p.jump&&p.lift>.51&&b.y>1.93;
  this.own(p);p.catchTime=.22;p.receive=this.localBall(p);p.beat=.08;
  if(!f.boardPlay){this.say(p.team?'对方拿球':'抢到球');return}
  if(!p.team){
   this.stats.rebounds++;this.gain(high?20:14);
   if(high){this.stats.timedBoards++;p.outlet=this.elapsed+1.45}
  }
  this.say(p.team?'对方篮板':high?(this.size>1?'高点摘板 · 快传':'高点摘板 · 真气 +20'):'抢到篮板','pass')
 }
 rebound(vx,vz,vy,boardPlay=false){
  this.doubleDrive=null;this.runner=false;
  this.owner=null;this.action=null;this.fly={type:'loose',vx,vz,vy,t:0,boardPlay};this.charge=null
 }
 basket(f){
  const team=f.from.team;this.score[team]+=f.points;
  if(!team){this.stats.hits++;if(f.dunk)this.stats.dunks++;if(f.layup)this.stats.layups++;this.gain(f.ult?0:16)}else this.gain(13);
  this.net=.55;this.shake=f.dunk?.27:.09;this.dead=.88;this.fly=null;this.next=1-team;
  this.say((team?'对方':f.dunk?(dunkNames[f.style]||'暴扣'):f.touch?trickNames[f.touch]:f.layup?'上篮':f.points===3?'三分命中':'空心入网')+'  +'+f.points,f.dunk?'slam':'net');
 }
 flight(dt){
  const f=this.fly,b=this.ball;if(!f)return;f.t+=dt;
  if(f.type==='loose'){
   f.vy-=9.81*dt;b.x+=f.vx*dt;b.y+=f.vy*dt;b.z+=f.vz*dt;
   if(b.y<.135){b.y=.135;f.vy*=-.61;f.vx*=.78;f.vz*=.78;if(f.vy>.8)this.emit('','bounce',cap(f.vy/4.2,.21,1.1))}
   if(Math.abs(b.x)>6.6)f.vx*=-.7;if(b.z>this.endZ+.1||b.z<-.84)f.vz*=-.7;
   b.x=cap(b.x,-6.6,6.6);b.z=cap(b.z,-.84,this.endZ+.1);
   this.grabBoard();
   return
  }
  const pass=f.type==='pass',load=pass?f.load:0;
  if(pass&&f.t<load){
   const q=smooth01(f.t/load);
   if(f.behind){
    const path=[f.start,f.hip,f.back,f.out],i=Math.min(2,Math.floor(q*3));
    for(const k of ['x','y','z'])b[k]=interpolate(path[i][k],path[i+1][k],q*3-i)
   }else for(const k of ['x','y','z'])b[k]=interpolate(f.start[k],f.out[k],q);
   return
  }
  const u=cap((f.t-load)/(f.len-load),0,1),e=f.end||{x:f.target.x-f.dx*.4,y:1.31*(this.teams?this.scale(f.target):1),z:f.target.z-f.dz*.4};
  const start=pass?f.out:f.start;
  for(const k of ['x','y','z'])b[k]=start[k]+(e[k]-start[k])*u;
  b.y+=(pass?f.loft:4.905*f.len*f.len)*u*(1-u);
  if(f.board){
   const bank=u>=.73;
   const a=bank?f.board:start,c=bank?e:f.board,r=bank?(u-.73)/.27:u/.73;
   for(const k of ['x','y','z'])b[k]=interpolate(a[k],c[k],r);
   b.y+=4.905*(f.len*(bank?.27:.73))**2*r*(1-r);
   if(bank&&!f.glass){f.glass=true;this.emit('','rim',.44)}
  }
  if(f.behind){const curl=4*f.bend*u*(1-u);b.x+=f.dz*curl;b.z-=f.dx*curl}
  if(f.type==='pass'){
   const snag=this.players.find(p=>p.team!==f.from.team&&!p.stun&&((p.swipe>0&&dist(p,b)<.83)||(this.has(p,"pole")&&dist(p,b)<1.5&&u>.2&&u<.86)));
   if(snag){this.own(snag);this.say('传球被截');return}
   if(u===1&&f.target.stun){this.rebound(.8,.5,.75);return}
   if(u===1){let r=this.clock;this.own(f.target);f.target.catchTime=.22;f.target.beat=.08;
    f.target.receive=this.localBall(f.target);this.passed=true;this.clock=r;if(!this.team)this.gain(5)}
  }else{
   // Inside finishes have already passed the block window. A late jump
   // beside a descending layup or a ball in the hoop cannot swat it out.
   const blocker=!f.inside&&this.players.find(p=>p.team!==f.from.team&&!p.stun&&p.jump>.12&&p.jump<.61&&dist(p,b)<(this.combo(p,3)?2.2:1.15)&&b.y<(this.has(p,"spring")||p.airJump?3.43:2.97));
   if(blocker&&!f.protected)return this.block(blocker);
   if(u===1){
    if(f.good)this.basket(f);else{this.say(f.inside&&!f.from.team&&f.contest>.42?'受到干扰 · 抢篮板':'抢篮板','rim');this.rebound(f.end.x*11,(f.from.rimZ?-1:1)*(2+Math.random()*1.7),1.65,true)}
   }
  }
 }
 ai(p,dt){
  const o=this.owner,opp=this.assignment(p),b=this.ball;
  let tx=p.x,tz=p.z,speed=p.team?(this.hard?4.55:3.62):3.85;
  if(this.loose){
   const spot=this.chaseBoard(p);tx=spot.x;tz=spot.z
  }else if(p===o){
   this.aiTime+=dt;let g=dist(this.enemy(p),p),d=dist(p);
   tx=Math.sin(this.aiTime*2.8+p.i)*1.85;tz=1.16;
   if(!this.action&&!p.stun&&!p.jump){
    if(this.size===2&&!this.passed&&this.aiTime>1.1&&g<1.65&&Math.random()<dt*1.35)this.throwTo(p);
    else if(this.aiTime>this.aiAim||d<1.66&&this.aiTime>.85||this.clock<1)this.shoot(p,false,.58+Math.random()*.32)
   }
  }else if(this.fly?.target===p){return [0,0]}else if(this.team===p.team){
   // Open a passing lane. Cut toward the rim, then flare out opposite the handler.
   const wing=(o?o.x:b.x)>0?-1:1,cut=.5-.5*Math.cos(this.elapsed*1.79);
   const inside=dist(o||b)<2.8;
   tx=wing*(inside?4.55:3.9-.92*cut);
   tz=inside?4.23:3.19-1.7*cut;
  }else{
   const target=this.size===1||p.i===(this.user.i^1)&&p.team?this.user:opp;
   let d=dist(target)||1;
   tx=target.x*(1-1.08/d);tz=target.z*(1-1.08/d);
   if(o===target&&dist(p,o)<1.55){
    if(this.action&&!p.jump&&this.action.t<.21&&Math.random()<dt*(this.hard?3:1.25))p.jump=.68;
    else if(!this.action&&!p.cd&&this.grace<=0&&Math.random()<dt*.84)this.steal(p,false)
   }
  }
  let dx=tx-p.x,dz=tz-p.z,r=Math.max(.65,Math.hypot(dx,dz));
  return [dx/r*speed,dz/r*speed]
 }
 // A planted defender owns the lane in front of the handler. Resolve only
 // the closing component along the contact normal. Sliding across the body
 // and changing direction away from it are always allowed.
 contain(o,g,d,dt){
  if(this.demo||this.walkOn||this.yard||this.action||o.team===g.team||
     g.down||g.stun||g.jump||g.shoot||g.punch||g.dash||o.down||o.stun||o.shoot||o.jump)return false;
  const fx=-o.x,fz=(o.rimZ||0)-o.z,toRim=Math.hypot(fx,fz);
  if(toRim<.25)return false;
  const nx=(g.x-o.x)/d,nz=(g.z-o.z)/d;
  const front=(nx*fx+nz*fz)/toRim;
  if(front<=.14)return false;
  const square=smooth01((front-.14)/.74);
  const radius=.75+.22*square;
  if(d>=radius)return false;
  const closing=o.vx*nx+o.vz*nz,retreat=g.vx*nx+g.vz*nz;
  const rush=o.dash||o.footwork;
  const stop=rush&&square>.76&&closing>3.05&&closing-retreat>2.4;
  if(stop){
   o.dash=o.drive=0;o.footwork=o.cut=null;o.handle='pound';o.oldSide=o.side;
   if(o===this.user)this.doubleDrive=null;
   if(o===this.user||g===this.user)this.say(o===this.user?'突破受阻':'封住路线')
  }
  const shared=Math.max(0,retreat),brake=Math.max(0,closing-shared)*(stop?1:.6+.4*square);
  o.vx-=nx*brake;o.vz-=nz*brake;
  if(retreat<0){g.vx-=nx*retreat;g.vz-=nz*retreat}
  // The attacker absorbs a drive. Running into an idle ball carrier cannot
  // bulldoze them backward or award the defender a free steal.
  const correction=Math.min(radius-d,dt*13);
  const share=closing>0?cap(closing/(closing+Math.max(0,-retreat)),.35,1):0;
  o.x-=nx*correction*share;o.z-=nz*correction*share;
  g.x+=nx*correction*(1-share);g.z+=nz*correction*(1-share);
  return true
 }
 tick(dt,x=0,z=0){
  if(this.finished)return;
  this.elapsed+=dt;this.shake=Math.max(0,this.shake-dt);this.net=Math.max(0,this.net-dt);
  if(this.dead>0){
   this.dead-=dt;const high=this.ball.y>.14;this.ball.y=Math.max(.14,this.ball.y-5*dt);
   if(high&&this.ball.y===.14)this.emit('','bounce',.76);
   for(let p of this.players){this.settle(p,dt);if(!p.shoot)p.lift=Math.max(0,p.lift-dt*3.2);p.jump=Math.max(0,p.jump-dt);p.vx=p.vz=0}
   if(this.dead<=0){
    if(Math.max(...this.score)>=(this.goal||21)||this.golden||!this.time&&this.score[0]!==this.score[1])this.finished=true;
    else this.reset(this.next)
   }return
  }
  this.time=Math.max(0,this.time-dt);this.grace-=dt;
  if(!this.time&&!this.golden&&!this.action&&this.fly?.type!=='shot'){
   if(this.score[0]!==this.score[1]){this.finished=true;return}
   this.golden=true;this.say('金球决胜')
  }
  if(this.owner||this.fly?.type==='pass')this.clock-=dt;
  if(this.clock<=0&&!this.action&&!this.loose&&this.fly?.type!=='shot'){this.reset(1-this.team);this.say('进攻超时 · 换边');return}
  if(this.charge!==null)this.charge+=dt*1.18;
  for(const p of this.players){
   this.settle(p,dt);
   const wasJumping=p.jump;
   for(const k of ['stun','jump','swipe','cd','dash','drive','pass','contact'])p[k]=Math.max(0,p[k]-dt);
   if(wasJumping&&!p.jump&&!p.shoot)p.landing=.215;
   let [vx,vz]=p===this.user?[x*5.05,z*5.05]:this.ai(p,dt);
   let rate=this.buff(p,'small')?2:this.has(p,'runner')?1.2:1;
   if(this.buff(p,'reverse'))rate*=-1;
   if(this.buff(p,'frozen'))rate*=.48;
   if(p.guard||p.windup!==null)rate*=.36;
   if(p.box){
    if(!this.boardLive||p.stun||p.shoot||p.punch||p.down||p.jump||p.guard||p.stamina<1)p.box=false;
    else{rate*=.33;p.stamina-=dt*11}
   }
   if(p.punch)rate*=.41;
   vx*=rate;vz*=rate;
   if(p.footwork&&(this.owner!==p||p.stun||p.shoot||p.down||p.footwork.u>=1)){
    p.footwork=null;p.oldSide=p.side;p.handle='pound'
   }
   if(p.footwork)[vx,vz]=this.driveVelocity(p,dt);
   else if(p.dash){vx=p.dx*10.8;vz=p.dz*10.8}
   if(p.shoot||p.stun){vx=vz=0}
   let smooth=Math.min(1,dt*(p.dash?58:p===this.user?(vx*p.vx+vz*p.vz<=0?44:32):15));
   if(p===this.owner&&p===this.user&&!p.dash&&!p.footwork&&!p.shoot&&!p.stun){
    const rim=Math.atan2(-p.x,(p.rimZ||0)-p.z);
    const c=Math.cos(rim),s=Math.sin(rim),across=vx*c-vz*s;
    if(Math.abs(across)>1.45&&across*(p.vx*c-p.vz*s)<-1.75){
     if(!p.cutBeat||Math.sign(across)!==p.cutDir){
      p.cutDir=Math.sign(across);p.cutWindow=.62;p.cutBeat=.18
     }
    }
   }
   if(p.cutBeat)p.cutBeat=Math.max(0,p.cutBeat-dt);
   if(p===this.owner&&p===this.user&&p.cutBeat>.095&&!p.footwork&&!p.dash&&this.charge===null){
    const plant=.4+.6*smooth01((.18-p.cutBeat)/.085);
    vx*=plant;vz*=plant
   }
   const marking=p===this.user&&this.owner?.team===1&&!this.action&&!p.jump&&!p.dash&&!p.stun&&
    !p.shoot&&!p.guard&&!p.punch&&dist(p,this.owner)<2.6;
   if(marking){
    // Quicker lateral planting, no automatic pursuit or movement with a neutral stick.
    smooth=1-Math.exp(-dt*48)
   }else if(this.full&&p===this.user&&!p.dash&&!p.footwork&&!p.shoot&&!p.stun){
    // A short stick movement is a measured step. A hard cut plants before reversing.
    const speed=Math.hypot(p.vx,p.vz),wish=Math.hypot(vx,vz);
    const against=speed>2.1&&wish>1.3&&vx*p.vx+vz*p.vz<-.35*speed*wish;
    const factor=.69+.31*smooth01(wish/4.9);
    vx*=factor;vz*=factor;
    smooth=1-Math.exp(-dt*(wish<.18?33:against?17:speed<1.35?24:19));
   }
   if(p.footwork)smooth=1;
   if(p===this.owner&&this.charge!==null&&this.pullup){vx=vz=0;smooth=Math.min(1,dt*21)}
   p.vx+=(vx-p.vx)*smooth;p.vz+=(vz-p.vz)*smooth;
   let factor=p===this.owner&&this.charge!==null?(this.pullup?1:.24):p.jump?.55:1;
   p.x+=p.vx*factor*dt;p.z+=p.vz*factor*dt;const speed=Math.hypot(p.vx,p.vz)*factor;
   if(p===this.owner)p.runTime=speed>2.15&&!p.drive?.14:Math.max(0,p.runTime-dt);
   p.phase+=Math.min(18,Math.min(1,speed*1.6)*(6.6+speed*1.24))*dt;
   let look=this.demo===2&&p.team?this.user:p.pass&&this.fly?.from===p&&this.fly.type==='pass'?this.fly.target:p===this.owner?{x:0,z:p.rimZ||0}:this.ball;
   if(marking)look=this.owner;
   if(p.box&&this.loose)look=this.boardSpot||this.ball;
   let ang=Math.atan2(look.x-p.x,look.z-p.z);
   if(this.full&&p!==this.owner&&!p.box&&!p.pass&&!p.jump&&!p.shoot&&!p.guard&&!p.swipe&&!p.catchTime&&speed>1.7){
    // Run upcourt with the hips turned, then square up to the handler or the rim in traffic.
    const target=this.owner||this.ball;
    const space=dist(p,target);
    const run=smooth01((speed-1.7)/2.3)*smooth01((space-2.2)/3.8);
    const turn=Math.atan2(p.vx,p.vz)-ang;
    ang+=Math.atan2(Math.sin(turn),Math.cos(turn))*run
   }
   const carry=p===this.owner&&!this.walkOn&&!p.footwork&&!p.guard&&!p.punch&&
    !p.jump&&!p.shoot&&!p.stun&&!p.down&&!p.pass&&!p.dash&&!p.catchTime&&this.charge===null;
   if(carry)ang=this.carryLine(p,dt,speed,ang);
   else p.travel=p.pressure=0;
   if(this.fly?.behind&&this.fly.from===p&&p.pass){
    const f=this.fly;p.angle=f.origin+f.twist*smooth01(f.t/f.load)
   }else if(!p.shoot&&!p.punch&&!p.down){
    const turn=Math.atan2(Math.sin(ang-p.angle),Math.cos(ang-p.angle));
    p.angle+=carry?cap(turn*(1-Math.exp(-dt*14)),-dt*10,dt*10):turn*Math.min(1,dt*15)
   }
   p.bankTurn=0;
   if(carry){
    const lookBack=Math.atan2(-p.x,(p.rimZ||0)-p.z)-p.angle;
    p.bankTurn=Math.atan2(Math.sin(lookBack),Math.cos(lookBack))
   }
   if(p.footwork){
    const {u,kind,angle,side}=p.footwork;
    const rim=Math.atan2(-p.x,(p.rimZ||0)-p.z);
    const face=Math.atan2(Math.sin(rim-angle),Math.cos(rim-angle));
    if(kind==='cross'){
     const show=Math.sin(Math.PI*cap(u/.4,0,1));
     p.angle=angle+face*smooth01(u/.42)+side*(.741*smooth01((u-.414)/.573)-.19*show)
    }else p.angle=angle+face*smooth01(u);
    if(kind==='turn')p.angle+=side*2*Math.PI*smooth01((u-.07)/.89);
    if(kind==='stepback')p.lift=.126*Math.sin(Math.PI*cap((u-.17)/.68,0,1))
   }else if(!p.shoot)p.lift=p.jump?.76*(this.has(p,"spring")?1.5:p.airJump?1.4:1)*Math.sin(Math.PI*p.jump/.68):0;
  }
  for(let p of this.players){
   for(let q of this.players)if(q.i>p.i){
    let d=dist(p,q)||.001;
    if(d<.97&&this.owner&&(p===this.owner||q===this.owner)&&
       this.contain(this.owner,p===this.owner?q:p,d,dt))continue;
    if((p.box||q.box)&&p.team!==q.team&&d<1.04&&!p.down&&!q.down){
     const push=Math.min(1.04-d,dt*5)/d,w=p.box&&q.box?.5:p.box?.08:.92;
     const x=(p.x-q.x)*push,z=(p.z-q.z)*push;
     p.x+=w*x;p.z+=w*z;q.x-=(1-w)*x;q.z-=(1-w)*z;
    }else if(d<.75&&!p.down&&!q.down&&!p.dash&&!q.dash&&!p.shoot&&!q.shoot){let a=Math.min((.75-d)*.5,(p.landing||q.landing)?dt*3.6:.375)/d,dx=(p.x-q.x)*a,dz=(p.z-q.z)*a;p.x+=dx;p.z+=dz;q.x-=dx;q.z-=dz}
   }
   p.x=cap(p.x,-6.55,6.55);p.z=cap(p.z,-.78,this.endZ)
  }
  // A held shot can cross the lane line before release. Re-evaluate after
  // movement and collisions so the gather takes over on that very frame.
  if(this.charge!==null&&this.owner===this.user&&!this.action&&this.freeFinish(this.user)){
   const held=this.charge/1.18;
   this.charge=null;this.runner=this.pullup=false;
   this.input('shot',true);
   if(this.action?.rimHeld)this.action.heldBefore=held
  }
  if(this.action){
   let m=this.action,p=m.p;m.t+=dt;let u=Math.min(1,m.t/m.len);
   const close=this.poseShot(m,u);
   // Track contact through the gather and rise. Brief contact fades if
   // the attacker beats the defender before releasing the ball.
   if(m.inside)m.pressure=Math.max(m.pressure*Math.exp(-dt*1.25),this.rimPressure(m));
   const def=m.inside?this.rimBlocker(m,u):this.players.find(q=>q.team!==p.team&&!q.stun&&q.jump>.09&&q.jump<.62&&(close?dist(q,p):dist(q,this.ball))<(q.punch?.skill===9?2.46:this.combo(q,3)?2.3:this.has(q,"spring")?1.85:1.48));
   if(!m.protected&&def&&u>.56)this.block(def);else if(u>=1)this.release()
  }else if(this.owner){if(this.charge===null)this.dribble(this.owner,dt);this.hand()}else this.flight(dt);
  this.gain(dt*1.3)
 }
}
if(typeof module!=='undefined')module.exports=Match;
