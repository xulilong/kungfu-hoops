'use strict';
// Short, skippable pre-game performances. No match tick, reward, AI, or input
// timers run here. A player can enter the match on any frame of a performance.
class Faceoff extends Arena{
 constructor(c,index){
  const stage=Road.stages[index];
  super(stage.team?3:index===3?2:1,0,false);
  this.walkOn='brief';this.duel=true;this.intro=index+1;this.venue=stage.venue;this.drops=[];
  this.uniform=[outfit(c),Road.cast[stage.rival]];
  if(this.size===2){
   const id=Road.resolveMate(c,stage);
   this.uniform.push({...Cup.member(id<0?-2:id),color:0x5dd9ff},Road.cast[stage.second])
  }
  if(this.size===3){
   const home=Cup.shirts(c,Cup.lineup(c,stage.size));
   this.uniform=[home[0],Road.cast[stage.rival],...home.slice(1)];
   this.players.length=this.uniform.length;
   if(this.intro===18||this.intro===24){
    this.uniform[3]=Cup.opponents(stage)[1]
   }
   for(const p of this.players)if(p.i>1)p.team=p.i===3&&(this.intro===18||this.intro===24)?1:0
  }
  this.owner=null;this.team=0;this.spinBall=0;
  for(const p of this.players){p.out=true;p.cue=null}
  this.warm(0)
 }
 lens(x,y,z,tx,ty,tz,fov=36,aspect=1.86){this.cameraShot={x,y,z,tx,ty,tz,fov,aspect}}
 stand(p,x,z,angle,cue={}){
  Object.assign(p,{out:false,x,z,angle,cue});
  return p
 }
 // Targets are wrist joints in local metres. The rig solves the elbows,
 // fingers and knees after applying each player's proportions.
 hold(p,x,y,z){
  const pos=this.world(p,x,y,z);
  Object.assign(this.ball,pos);
  const r=.152/this.scale(p);
  p.cue.right=[x-r,y-.043,z-.058];p.cue.left=[x+r,y-.043,z-.058];
  p.cue.grasp=true
 }
 world(p,x,y,z){
  const k=this.scale(p),c=Math.cos(p.angle),s=Math.sin(p.angle);
  x*=this.uniform[p.i].build;
  return {x:p.x+k*(x*c+z*s),y:y*k+p.lift,z:p.z+k*(z*c-x*s)}
 }
 bounce(p,dt){
  this.owner=p;this.team=p.team;p.cue=null;
  while(dt>0){const d=Math.min(dt,1/120);this.dribble(p,d);dt-=d}
  this.hand()
 }
 warm(dt){
  this.elapsed+=dt;
  const t=this.elapsed,s=Math.sin(t*1.68),v=Math.sin(t*2.1),wave=.5+.5*s;
  const beat=(n,a,b,c,d)=>smooth01((n-a)/(b-a))*(1-smooth01((n-c)/(d-c)));
  const [a,b,ally,rival]=this.players;
  const h=Math.max(0,this.scale(a)-1,this.scale(b)-1);
  this.lens(.21*s,1.24,7.55,0,1.24+h,4.64,35);
  this.stand(a,-.76,5.13,2.05,{hip:.89,lean:.19,right:[-.42,1.12,.38],left:[.41,1.25,.33]});
  this.stand(b,.78,4.62,-.82);
  switch(this.intro){
   case 1: // A street check: bounce the old ball across the painted line.
    a.angle=1.83;b.angle=-1.31;
    this.lens(.3*s,.78,8.37,0,.97+h,4.9,36);
    this.exchange(b,a,t+.61,4.1,true);
    break;
   case 2: // A low duel. The marker bites on the first change of hand.
    this.stand(b,.34,4.9,-.32);this.bounce(b,dt);
    this.stand(a,-.97,5.29,1.96,{hip:.78+.031*s,lean:.33,shift:.082*v,spread:.343,
     right:[-.49,.96,.43],left:[.33,1.22+.26*b.sideMix,.54]});
    this.lens(-.27+.16*v,.51,8.05,0,.91+h,4.83,37);
    break;
   case 3:{ // Zhang greets the challenger with a palm over his fist.
    const bow=beat((t+.92)%4.9,.25,.96,1.16,1.84);
    this.hold(a,-.21,1.06,.407);
    this.stand(b,.63,4.79,-.57,{hip:.985-.072*bow,lean:.046+.24*bow,nod:.16*bow,spread:.168,
     right:[-.077,1.368-.092*bow,.358+.119*bow],left:[.079,1.39-.092*bow,.386+.119*bow],salute:true});
    this.lens(.31+.08*s,1.36,7.34,.114,1.325+h,4.83,32);
    break
   }
   case 4: // The user's actual teammate returns a chest pass under Zhang's eye.
    this.stand(a,-1.19,5,1.61);this.stand(ally,1.17,4.95,-1.55);
    this.stand(b,0,3.89,.29*v,{lean:.061,left:[.29,1.56,.36],right:[-.27,.958,.1]});
    this.exchange(a,ally,t+.94,3.32,false);
    this.lens(.14*s,1.59,8.4,0,1.17+h,4.66,37);
    break;
   case 5:case 10:case 11:case 17:case 19:case 25:
    this.highlight(a,b,t);break;
   case 6:{ // A burst down the sideline, then a hard stop and a return cut.
    const k=t*2.53,x=.92*Math.sin(k);
    this.stand(b,x,4.84,.82*Math.cos(k));b.vx=2.33*Math.cos(k);b.phase=t*12;
    this.bounce(b,dt);
    this.stand(a,.87*Math.sin(k-.68),3.55,.25*Math.cos(k),
     {shift:.14*v,hip:.77,lean:.24,spread:.37,left:[.651,1.14,.3],right:[-.6,1.34,.29]});
    a.vx=2.2*Math.cos(k-.68);a.phase=t*11;
    this.lens(.53*x,1.02,8.62,.41*x,.95+h,4.64,34);break
   }
   case 7:{ // White's pump fake becomes a rip-through in the opposite direction.
    const n=(t+.96)%3.8,fake=beat(n,.53,1,1.31,1.77),rip=beat(n,1.43,2.09,2.51,3.27);
    a.cue.left=[.23,1.21+.71*fake,.41];a.cue.lean=.18-.17*fake;
    this.stand(b,.51,4.97,-.51,{turn:.31-.77*rip,hip:.871+.102*fake-.117*rip,shift:.077-.172*rip,spread:.284,lean:.177-.138*fake});
    this.hold(b,.19-.3*fake-.41*rip,1.058+.557*fake-.212*rip,.43);
    this.lens(.28*s,1.06,7.93,0,1.18+h,4.86,34);break
   }
   case 8:{ // The dock centre squares up and closes the lane.
    const wall=beat((t+1.2)%4.6,.39,.91,2.07,2.81);
    this.stand(a,-.87,5.44,2.4,{hip:.839,turn:-.19,lean:.2});this.hold(a,-.15,1,.42);
    this.stand(b,.384,4.37,-.39,{hip:.952-.156*wall,spread:.366,lean:.13+.092*wall,
     right:[-.204-.501*wall,1.53-.107*wall,.25],left:[.18+.489*wall,1.47+.153*wall,.31]});
    this.lens(-.25,.63+.1*s,7.98,-.046,1.275,4.6,36);break
   }
   case 9:{ // Back down, protect the ball and look over the inside shoulder.
    const turn=beat((t+.84)%3.73,.53,1.21,1.65,2.46);
    this.stand(b,.227,5.04,1.03,{turn:-.89*turn,hip:.813+.073*turn,shift:-.084*s,lean:.151,gaze:-.64+.26*turn,spread:.34});
    this.hold(b,.089-.256*turn,1.06+.469*turn,.413);
    this.stand(a,-.677,4.69,1.25,{hip:.84,lean:.19,left:[.19,1.38,.326],right:[-.26,1.47+.398*turn,.345]});
    this.lens(.8+.22*s,1.37,8.1,0,1.15+h,4.95,33);break
   }
   case 12:{ // Soft circular parry; opposite hands exchange high and low.
    const w=Math.cos(t*1.8),u=Math.sin(t*1.8);
    this.stand(b,.47,4.57,-.57,{hip:.82,shift:.092*u,turn:.49*u,spread:.345,
     right:[-.22+.186*u,1.27+.24*w,.452],left:[.215+.16*u,1.268-.22*w,.44],palms:true});
    this.stand(a,-.841,5.22,2.055,{hip:.84,lean:.28,turn:-.33*u});
    this.hold(a,.232*u,1.16-.18*w,.414);
    this.lens(-.43+.22*u,1.53,7.53,.04,1.14+h,4.81,34);break
   }
   case 13:{ // A short toss with sidespin. Catch in one palm, bend to absorb.
    const n=(t+.65)%3.62,u=cap((n-.46)/.97,0,1),flight=4*u*(1-u),dip=beat(n,0,.26,.32,.51)+beat(n,1.41,1.64,1.77,2.17);
    const y=1.224-.225*dip+.137*Math.sin(t*1.736);
    a.out=true;
    this.stand(b,.115,4.85,-.25,{hip:.976-.116*dip,lean:.047,gaze:-.12,nod:-.386*flight,
     right:[-.361,y-.161,.218],left:[.37,1.035,.12],under:true});
    Object.assign(this.ball,this.world(b,-.36,y+.968*flight,.306));this.spinBall=t*6+u*2*Math.PI;
    this.lens(-.95+.34*s,.85,7.94,0,1.354,4.91,37);break
   }
   case 14:case 15:case 16:
    this.spar(a,b,t,beat);break;
   case 18: // The captain fakes the outside pass, then goes back door.
    a.out=true;
    this.stand(b,-1.29,4.79,1.29);this.stand(rival,1.21,5,-1.88);
    this.exchange(b,rival,t+.58,3.72,true);
    b.cue.gaze=-.68*beat((t+.58)%3.72,.12,.47,1.15,1.49);
    this.lens(-.56+.203*s,.76,8.81,0,1.027,4.93,32);break;
   case 20:{ // Zhang sends the outlet behind the captain's back.
    const k=t*1.66;
    this.stand(a,.26+.35*Math.sin(k),5.73,2.71+.77*Math.cos(k),
     {turn:.38*Math.cos(k),hip:.826,lean:.21,gaze:-.58*s,spread:.33,left:[.42,1.22,.36],right:[-.42,1.11,.34]});
    this.stand(b,-1.57,4.54,1.44);this.stand(ally,1.76,4.81,-1.66);
    this.exchange(b,ally,t+.77,3.42,false);
    this.lens(-.56*s,1.68,8.84,0,1.14+h,4.89,35);break
   }
   case 21:{ // Training lanes. The trailing teammate signals for the pass.
    const stride=t*2.15,dx=Math.cos(stride);
    b.out=true;this.teamShot=true;
    this.stand(a,.92*Math.sin(stride),5.42,.71*dx);a.vx=1.98*dx;a.phase=t*11;
    this.bounce(a,dt);
    this.stand(ally,1.42*Math.sin(stride-.67),3.24,1.03*Math.cos(stride-.67),{hip:.865,lean:.18,left:[.3,1.66+.16*s,.38]});
    ally.vx=3.06*Math.cos(stride-.67);ally.phase=t*13.4;
    this.lens(.61*Math.sin(stride),.75,8.88,.21*Math.sin(stride),1+h,4.7,34);break
   }
   case 22:{ // Two perimeter passes while the defender guards the paint.
    b.out=true;this.teamShot=true;
    this.stand(a,0,3.61,.19*v);this.stand(ally,-1.73,5.12,2.21);
    this.stand(rival,1.83,5.12,-2.26);
    const cycle=(t+.31)%5.6;
    const other=cycle<2.8?ally:rival;
    const side=other===ally?-1:1;
    a.angle=side*.86*Math.sin(Math.PI*(cycle%2.8)/2.8);
    this.exchange(a,other,cycle,2.8,side>0);
    this.lens(1.15*s,2.25,9.19,0,1.08+h,4.54,36);break
   }
   case 23:{ // The five starters meet centre court before the first official tip.
    b.out=true;this.teamShot=true;
    const close=beat((t+1.42)%4.61,.26,1.22,1.99,2.91);
    for(const [j,index] of [0,2,3,4,5].entries()){
     const p=this.players[index],col=[0,-1,1,-2,2][j],side=Math.sign(col),d=Math.abs(col);
     this.stand(p,col*(.916-.13*close),3.36+d*.69,-side*(d===2?1.74:.97),
      {hip:.952-.15*close,lean:.07+.2*close,spread:.216,nod:.23*close,
       right:[-.295,1+.39*close,.27+.278*close],left:[.341,1.064,.17],fists:true})
    }
    this.hold(a,0,1.43-.29*close,.4);
    this.lens(.34*v,2.12,8.86,0,1.21+h,4.36,36);break
   }
   case 24:{ // Two defenders close the trap. The handler protects the ball.
    const press=beat((t+1.4)%3.82,.28,1.3,1.76,2.89);
    this.stand(a,0,4.49,.42-.91*press,{hip:.87-.138*press,turn:-.45*press,lean:.185,spread:.31});
    this.hold(a,.24-.47*press,1.12+.51*press,.37);
    for(const [p,side] of [[b,-1],[rival,1]]){
     this.stand(p,side*(1.65-.67*press),5.29,-side*2.23,
      {lean:.173,spread:.324,hip:.846,shift:.08*v,left:[.44,1.43+.339*press,.32],right:[-.43,1.04+.17*s,.43]})
    }
    this.lens(.93*s,1.04,8.72,0,1.09+h,4.85,33);break
   }
   case 26:{ // Captain and the actual four starters answer the challenge.
    b.out=true;this.teamShot=true;
    const order=[0,2,3,4,5];
    for(const [j,index] of order.entries()){
     const p=this.players[index],col=[0,-1,1,-2,2][j],q=beat((t+1.54)%6,.18+j*.15,.79+j*.15,2.41+j*.13,3.18+j*.13);
     this.stand(p,col*.892,5.17-.462*Math.abs(col),-.16*col,
      {hip:.965-.039*q,spread:.214,lean:.072,gaze:.042*s,nod:.134*(1-q),
       right:[-.331+.158*q,1.013+.393*q,.19+.116*q],left:[.328,.946+.071*q,.149],fists:true})
    }
    this.hold(a,0,1.284-.147*wave,.412);
    this.lens(.171*s,1.03,9.16+.18*s,0,1.19+h,4.61,35,1.96);break
   }
  }
 }
 // Two hands push, release, then wait for the return. The pass is in world
 // space, including the exact floor bounce and the height of each receiver.
 exchange(first,second,t,period,floor){
  const n=t%period,half=period/2,u=(n%half)/half;
  const from=n<half?first:second,to=from===first?second:first;
  const out=smooth01((u-.17)/.176),v=cap((u-.346)/.314,0,1);
  const relax=smooth01((u-.384)/.32),receive=smooth01((u-.66)/.226);
  from.cue={lean:.126+.14*(out-relax),hip:.919-.078*(out-relax)};
  to.cue={lean:.126+.14*(v-receive),hip:.919-.078*(v-receive)};
  const h=floor?1.04:1.364;
  this.hold(from,0,interpolate(1.205,h,out),.398+.209*out);
  const start={...this.ball},r=.161/this.scale(from);
  for(const [key,side] of [['right',-1],['left',1]]){
   const wrist=from.cue[key];
   wrist[0]=side*interpolate(r,.326,relax);wrist[1]=interpolate(wrist[1],1.083,relax);wrist[2]-=.191*relax
  }
  this.hold(to,0,interpolate(h,1.205,receive),.398+.209*(1-receive));
  const end=this.ball;
  for(const key of ['x','y','z'])end[key]=interpolate(start[key],end[key],v);
  if(floor)end.y-=Math.max(0,end.y-.146)*(1-Math.abs(v*2-1))**1.47;
  else end.y+=.431*v*(1-v);
  this.spinBall=2*Math.PI*v*(from===first?1:-1)
 }

 spar(a,b,t,beat){
  const n=this.intro,k=(t+(n===15?1.78:.75))%4.38;
  if(n===16){
   // Refuse the bait. Cross the forearms, then offer an open lane.
   const open=beat(k,1.59,2.21,3.22,3.87);
   this.stand(b,.51,4.89,-.75,{hip:.985,lean:.036,turn:-.167+.193*open,nod:.19*(1-open),spread:.214,
    right:[.145-.583*open,1.23-.199*open,.233],left:[-.15+.527*open,1.36-.138*open,.287+.129*open]});
   this.hold(a,.157,1.22,.43);this.lens(.38,1.19,7.43,.13,1.35,4.91,32);
   return
  }
  const kick=n===15,dodge=kick?beat(k,1.44,1.87,2.06,2.76):beat(k,.34,.8,1,1.62);
  this.stand(a,-.741,5.1,1.89,{hip:.861-.093*dodge,lean:.149-.47*dodge,roll:.13*dodge,turn:.37*dodge,
   right:[-.18,1.382,.23],left:[.16,1.45,.31+.18*dodge],fists:true});
  this.stand(b,.636,4.72,-1.298,null);
  this.hideBall=true;this.team=1;
  b.punch=null;b.combo=1;b.lastHit=t;
  const moves=kick?[[.21,.65,1],[.84,.64,2],[1.53,1.08,3]]:[[.59,.72,1],[1.81,.99,2]];
  for(const [at,len,chain] of moves)if(k>=at&&k<at+len)b.punch={t:k-at,len,delay:len*.351,chain};
  this.lens(kick?-.15:.912,.87+.055*Math.cos(k*1.41),kick?8.41:7.69,0,kick?1.138:1.23,4.89,kick?34:33)
 }
 // Reuse the live launch, hand and landing poses. The ball follows a scripted
 // arc so the performance cannot alter the score or take over the match.
 highlight(a,b,t){
  const n=this.intro,dunk=n===10,lay=n===11,block=n===19,long=n===17||n===25;
  const p=block?a:b,q=p===a?b:a;
  q.out=!(block||long);
  const [x,z]=dunk?[-1.52,.78]:lay?[2.53,.93]:n===25?[-3.29,5.37]:long?[-4.81,1.49]:block?[-3.14,.86]:[3.69,1.13];
  if(!this.finishShot){
   p.x=x;p.z=z;p.angle=Math.atan2(-x,-z);this.owner=p;this.team=p.team;
   this.hand();
   const shots=this.stats.shots;
   Match.prototype.shoot.call(this,p,this.walkOn==='quickPick',.7);
   this.stats.shots=shots;
   this.finishShot=this.action;
   this.finishShot.start={x:-.163*this.scale(p),y:1.12*this.scale(p),z:.412*this.scale(p)};
   this.finishShot.charged=true
  }
  const shot=this.finishShot,finish=p.finish;
  const travel=dunk?.123:lay?.512:.62+.054*shot.d;
  const cycle=shot.len+travel+(block?.212:.548);
  const reel=t*(dunk?.258:lay?.317:.385)+shot.len*(dunk?.65:lay?.54:.43);
  const clock=reel%cycle,flight=clock-shot.len,air=cap(flight/travel,0,1);
  const u=Math.min(1,clock/shot.len),angle=Math.floor(reel/cycle)%2;
  if(this.finishShotAngle!==angle){this.finishShotAngle=angle;this.cut=(this.cut||0)+1}
  this.hideBall=false;this.owner=p;this.action=shot;shot.t=shot.len*u;p.cue=null;
  p.follow=0;p.landing=0;p.shoot=shot.len+finish.descent-clock;
  this.poseShot(shot,u);
  const since=flight-travel;
  this.net=since>=0&&!block?Math.max(0,.46-since):0;
  if(flight>=0){
   this.action=this.owner=null;
   const end={x:0,z:0,y:3.05};
   if(block){
    end.x=this.ball.x+.27;end.y=this.ball.y+.117;end.z=this.ball.z;
    const v=smooth01(flight/.081),r=Math.max(0,flight-.081);
    this.ball.x=interpolate(this.ball.x,end.x,v)-r*3.84;
    this.ball.y=interpolate(this.ball.y,end.y,v)-r*2-4.905*r*r;
    this.ball.z+=r*1.42;this.hideBall=this.ball.y<.146
   }else{
    for(const axis of ['x','y','z'])this.ball[axis]=interpolate(this.ball[axis],end[axis],air);
    this.ball.y+=4.905*travel*travel*air*(1-air);
    if(since>0)this.ball.y-=since*(dunk?3.04:2.45)+4.905*since*since
   }
   this.spinBall=-flight*9;
   const fall=cap(flight/finish.descent,0,1);
   p.shoot=Math.max(0,finish.descent-flight);p.lift=finish.peak*(1-fall*fall);
   p.follow=Math.max(0,(dunk?.425:lay?.435:.56)-flight);
   p.x-=Math.sin(finish.dir)*finish.fade*.29*fall*(2-fall);
   p.z-=Math.cos(finish.dir)*finish.fade*.29*fall*(2-fall);
   if(flight>finish.descent)p.landing=Math.max(0,.215+finish.descent-flight);
   if(!block&&this.ball.y<.146)this.ball.y=.146+(.146-this.ball.y)*.45
  }else this.spinBall=0;
  if(block||long){
   const jump=cap((clock-(long?.167:.082))/.68,0,1);
   this.stand(q,x+(long?1.49:.987),z-.168,-1.35,null);
   q.jump=jump>0&&jump<1?.68*(1-jump):0;
   q.lift=(block?.984:.653)*4*jump*(1-jump);
   if(block){
    const reach=smooth01((clock-.101)/.25)*(1-smooth01((clock-.51)/.279));
    q.cue={hip:.884+.128*reach,lean:.13-.225*reach,spread:.249,
     right:[-.294,1.201+.793*reach,.368],left:[.283,1.165+.625*reach,.282]}
   }
  }
  // The camera follows the release, then picks up the basket. Each replay
  // cuts between two real camera stations, never rewinds the player's limbs.
  const peak=smooth01(u)*(1-smooth01((flight-.018)/.45));
  const pan=smooth01((air-.08)/.88),rise=smooth01(u)*smooth01((.33-since)/.47);
  if(dunk||lay){
   const sign=dunk?1:-1;
   const panX=sign*(angle?.259:1.94);
   this.lens(panX,angle?1.77:.76,angle?5.61:4.49,
    p.x*.71,1.264+peak*1.054+(lay?.73*smooth01(air/.66)*smooth01((.39-since)/.39):0), .33,angle?35:40);
  }else if(block){
   this.lens(angle?-4.64:-1.3,1.11,5.17,-2.9,1.26+.698*peak,.89,39)
  }else{
   const focus=interpolate(p.x*.897,0,pan),offset=long?1:-1;
   if(n===25){
    this.lens(-6.69+pan*2,1.35+rise*1.45,8.79+rise*.65,focus,1.27+rise*(.93+Math.sin(air*Math.PI))+.76*pan,interpolate(5.12,0,pan),38);return
   }
   this.lens(focus*.587+(angle?.19:1.75)*offset,angle?2.02:1.345,
    (angle?6.32:5.62)+.71*rise,focus,1.27+rise*(.75+1.02*Math.sin(air*Math.PI))+.76*pan,.63,36)
  }
 }
}

// A repeatable pad drill. Simulate the same button presses and hit windows
// as a match, but leave the player's career, inventory and clock untouched.
class Sparring extends SeasonGame{
 constructor(actor,id){
  super(Road.make(),id===6?3:0);
  this.style=id;this.walkOn='dojo';this.duel=true;this.spinBall=0;this.venue=0;
  this.uniform[0]=id>=12?outfit(actor):Road.cast[id];
  this.uniform[1]={...Road.cast[id===5?3:5],color:0x274566};
  if(id===6)this.uniform[2]=Road.cast[2];
  Arts.set(this,this.players[0],id);
  this.rule='plain';this.timer=0;this.slow=false;this.setRound(false)
 }
 setRound(special){
  this.reset(0);this.time=90;this.drops=[];this.slowMotion=0;
  this.beatIndex=-1;this.special=special;this.timer=0;
  const [p,q,ally,other]=this.players;
  const passing=this.style===6&&special;
  const attack=special&&[0,2,3,4,6,10,11,12,13,14].includes(this.style);
  const gap=special?this.style===3||this.style===4?1.56:1.1:1;
  Object.assign(p,{x:-gap*.5,z:4.87,angle:1.84,readyAt:0});
  Object.assign(q,{x:gap*.5,z:4.61,angle:-1.32});
  if(ally){
   Object.assign(ally,{out:!passing,x:passing?-1.74:-5.2,z:passing?3.58:2.2});
   Object.assign(other,{out:true,x:5.3,z:1.37})
  }
  this.own(attack?p:q);this.user=p;this.hand();
  this.cameraShot={x:special?1.27:.46,y:special?1.16:1.42,z:special?9.02:8.78,
   tx:passing?-.34:0,ty:.95,tz:special&&this.style===0?3.91:4.72,fov:special?39:37,aspect:1.9}
 }
 ai(){return [0,0]}
 updateLoot(dt){this.age+=dt}
 hit(p,q,a){
  const landed=super.hit(p,q,a);q.intent=false;return landed
 }
 warm(dt){
  let left=dt*(this.slow?.33:.64);
  while(left>1e-7){
   const step=Math.min(left,1/120);left-=step;
   this.timer+=step;
   if(this.timer>(this.special?2.32:2.39)){this.setRound(!this.special);continue}
   const i=this.special?0:Math.min(2,Math.floor((this.timer-.28)/.573));
   if(this.timer>=.28&&i>this.beatIndex){
    this.beatIndex=i;
    this.input('fight',true);
    if(!this.special)this.input('fight',false)
   }
   this.tick(step);
   // Step into range again after absorbing a light blow.
   const [p,q]=this.players;
   if(!this.special&&this.beatIndex<2&&!q.stun){
    const d=dist(p,q);
    if(d>1.04){
     const delta=Math.min(d-1.04,step*1.4)/d;
     q.x+=(p.x-q.x)*delta;q.z+=(p.z-q.z)*delta
    }
   }
   if(!p.punch&&!p.dash&&!p.pass&&this.timer<1)p.angle=Math.atan2(q.x-p.x,q.z-p.z);
   if(!q.down&&!q.jump&&!q.stun)q.angle=Math.atan2(p.x-q.x,p.z-q.z);
   // Track the midpoint of the two bodies, including the space a fall takes.
   const camera=this.cameraShot,ease=1-Math.exp(-step*10);
   const fall=q.down?Math.min(1,(q.fallTime-q.down)*5,q.down*5):0;
   const jump=Math.max(p.lift,q.lift);
   const center=(p.x+q.x+fall*1.16)*.5;
   const follow=(this.special&&this.style===6?-.34:0)+center*.86;
   camera.tx+=(follow-camera.tx)*ease;
   camera.x+=((this.special?1.27:.46)+follow*.76-camera.x)*ease;
   camera.ty+=(.98+jump*.41-camera.ty)*ease;
   const width=Math.max(0,dist(p,q)+fall*1.45-1.42);
   camera.z+=((this.special?9.02:8.78)+width*.47+jump*.62-camera.z)*ease;
   if(this.owner)this.hand()
  }
 }
}

// Three short, non-scoring tableaux. These are the current athletes
// remembering the old court. A player can leave at any moment.
class OriginScene extends Faceoff{
 constructor(c,page){
  super(c,page===1?2:0);
  this.page=page;this.intro=0;this.venue=page===1?1:0;
  this.elapsed=0;this.warm(0)
 }
 warm(dt){
  if(this.page==null)return;
  this.elapsed+=dt;
  const t=this.elapsed,u=Math.sin(t*.73),[a,b]=this.players;
  const k=this.scale(a),height=Math.max(0,k-1);
  if(this.page===0){
   this.stand(a,-.63,5.09,1.26);this.stand(b,.85,4.69,-1.12);
   this.exchange(b,a,t+.47,5.6,true);
   this.lens(-.07+.12*u,.98,8.62,.02,.91+height,4.95,35,1.62)
  }else if(this.page===1){
   const bow=.5+.5*Math.sin(1.6*t);
   this.stand(a,-.61,5.12,1.33,{hip:.926,turn:.063,lean:.08,nod:.082*bow});
   this.hold(a,-.12,1.08,.419);
   this.stand(b,.57,4.66,-.69,{hip:.97-.046*bow,lean:.055+.155*bow,nod:.115*bow,spread:.176,
    right:[-.077,1.368-.074*bow,.358],left:[.079,1.39-.074*bow,.386],salute:true});
   this.lens(.34+.075*u,1.37,7.93,.085,1.23+height,4.87,32,1.73)
  }else{
   b.out=true;
   this.stand(a,-1.39,4.52,2.61,{hip:.96,turn:-.04,lean:.047,gaze:.12,nod:-.29+.02*u});
   this.hold(a,-.28,1.09,.37);
   this.lens(-2.19+.12*u,1.33,7.66,-.51,1.83,3.68,43,1.69)
  }
 }
}

// Preview the player's actual shirt, proportions and shot rig. No match ticks,
// input events, inventory, or career stats are shared with this short loop.
class SchoolPreview extends Faceoff{
 constructor(c,school){
  super(c,0);
  this.walkOn='quickPick';this.school=school;this.venue=0;
  this.intro=[10,25,0][school];this.elapsed=0;this.warm(0)
 }
 warm(dt){
  if(this.walkOn!=='quickPick')return;
  this.elapsed+=dt;
  const t=this.elapsed,[p,q]=this.players;
  if(this.school!==2){
   // The captain performs the finish, with the same launch and release as play.
   p.out=false;this.highlight(q,p,t);
   q.out=true;
   this.cameraShot.aspect=1.87;
   return
  }
  // A stealing hand draws the ball across the gap before securing it.
  const beat=(t+.69)%3.3,reach=smooth01((beat-.52)/.39),caught=smooth01((beat-1.18)/.46);
  const flight=smooth01((beat-.94)/.39),lean=reach-caught;
  this.stand(q,.83,4.71,-1.06,{hip:.933-.095*flight,lean:.121-.154*flight});
  this.hold(q,-.04,1.12+.036*Math.sin(beat*5),.411);
  const start={...this.ball};
  this.stand(p,-.84,5.1,1.01-.74*caught,{hip:.867+.094*caught,turn:-.09*lean,lean:.121+.19*lean,spread:.23});
  this.hold(p,-.09,1.02+.201*lean,.376+.31*lean);
  if(beat<1.34)p.cue.left=[.414,1.138,.208];
  if(flight>0){
   q.cue.right=[-.36,1.146,.405];q.cue.left=[.314,1.047,.324];
   for(const key of ['x','y','z'])this.ball[key]=interpolate(start[key],this.ball[key],flight);
   this.ball.y+=.72*flight*(1-flight)
  }else Object.assign(this.ball,start);
  this.spinBall=flight*6.28;
  this.lens(.16-.62*caught,1.13,9.33,-.044-.376*caught,.952,4.84,35,1.98)
 }
}
