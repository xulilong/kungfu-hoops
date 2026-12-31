'use strict';
const finishHold=.12;
const qualities=['普通','精良','稀有','史诗','传说'],hues=['#f3eee0','#61f6a7','#58baff','#d395ff','#ffbf37'];
const slots=['兵器','护具','轻功','灵球','奇物','秘籍'];
const codex=[
 ['nunchuck','双截棍','连击更快，第三击横扫身边对手。'],
 ['staff','少林棍','攻击距离增至 2.45 米，横扫多人。'],
 ['fist','大力拳套','重拳击飞更远，额外削减 35 点架势。'],
 ['fan','乾坤扇','扇出 3.2 米气浪，击退正面的对手。'],
 ['pole','如意神棍','伸长到 3.6 米，可拦截附近传球。'],
 ['iron','铁布衫','遭受的架势伤害降低 40%。'],
 ['bell','金钟罩','免疫一次击倒和掉球，12 秒后恢复。'],
 ['thorn','反震甲','格挡时反震对手，削减其架势。'],
 ['bracer','玄武护腕','有七成概率抵挡普通抢断。'],
 ['belt','不倒翁腰带','倒地时间缩短至 0.35 秒。'],
 ['runner','草上飞','移动速度提升 20%。'],
 ['wheel','风火轮','冲刺带火，撞击沿途的对手。'],
 ['cloud','踏云靴','起跳后再按盖帽，可在空中再跳一次。'],
 ['blink','瞬影鞋','闪避瞬移 2.6 米，冷却缩短。'],
 ['spring','弹簧鞋','跳跃高度提升一半，扩大封盖范围。'],
 ['rock','千斤篮球','普通盖帽无法拦截，仍需把握出手时机。'],
 ['ice','寒冰篮球','被抢断时，令对手减速 3 秒。'],
 ['bolt','雷电篮球','加快传球，抢断者短暂麻痹。'],
 ['ghost','幻影篮球','投篮分裂两颗假球，减弱干扰。'],
 ['dragon','神龙篮球','金龙护送投篮，绿区出手必进且无法封盖。'],
 ['fire','烈焰篮球','投篮击退贴防球员，冲破封盖。'],
 ['banana','香蕉皮','在身后埋伏 9 秒，对手踩中摔倒。'],
 ['small','缩小药水','全队缩小，移速翻倍，持续 7 秒。'],
 ['giant','巨人药水','全队巨大化，4 米内可直接扣篮，持续 8 秒。'],
 ['magnet','磁铁手套','自动吸附附近的自由球，持续 10 秒。'],
 ['reverse','乾坤颠倒符','敌方移动方向颠倒 2 秒。'],
 ['dart','金钱镖','随机打落对方一件本局道具。'],
 ['dummy','替身木桩','12 秒内抵消一次攻击并移开，留下替身。'],
 ['focus','聚气诀','立即恢复 45 点真气和全部体力。'],
 ['wind','疾风诀','10 秒内出招不消耗体力。'],
 ['stone','磐石诀','10 秒内免疫击倒和击退。']
].map(([id,name,desc],i)=>({id,name,desc,slot:i<20?Math.floor(i/5):i===20?3:i<28?4:5,rank:i<20?i%5:i===20?2:i<28?Math.min(4,i-21):i-26}));
const items=Object.fromEntries(codex.map(a=>[a.id,a]));
const builds=[
 ['火山暴扣',['fist','spring','fire'],'扣篮命中震倒篮下敌人，下一回合敌方迟滞。'],
 ['分身突破',['blink','ghost'],'突破产生两道分身，2 秒内免疫抢断。'],
 ['金刚不坏',['iron','thorn'],'两件护具熔合，格挡反震并免疫正面击倒。'],
 ['御风飞行',['cloud','fan'],'起跳时在最高点滞空，扩大封盖范围。'],
 ['旋风连打',['nunchuck','wheel'],'冲刺中旋转，持续攻击沿途敌人。']
];
const pickOne=a=>a[Math.floor(Math.random()*a.length)],equip=()=>({gear:[null,null,null,null],fusion:false,buff:{},bell:0});
function rarity(r){return r<.45?0:r<.75?1:r<.9?2:r<.98?3:4}
const ballColors={fire:0xff4515,rock:0x9eacd0,bolt:0x57eaff,ghost:0xbd61ff,ice:0x8dbaff,dragon:0xffd843};
class Arena extends Match {
 constructor(size,school,hard,emit,practice=-1){
  super(size,school,hard,emit);
  Object.assign(this,{time:180,practice,teams:[equip(),equip()],drops:[],traps:[],nextSupply:size===1?7:6,supplyTurn:0,lastDrop:-10,nextDunk:0,nextScroll:[0,0],finalBox:false,serial:0,impact:null,tip:null,found:new Set(),age:0,slowMotion:0});
  Object.assign(this.stats,{loot:0,knocks:0,hitsLanded:0,combos:0});
  for(const p of this.players)this.restore(p);
  if(practice>=0){for(let id of builds[practice][1])this.take(this.user,id,true);this.energy=100}
  if(size===1)this.spawn(-1.69,4.86,'chest',2).fall=.19;
  else{
   this.spawn(2.54,5.04,'chest',2).fall=.38;
   this.spawn(-4.12,2.85,'chest',1).fall=.58
  }
 }
 restore(p){
  p.kungReady=p.dragonUntil=p.redirectUntil=0;
  Object.assign(p,{stamina:100,poise:100,guard:0,down:0,inv:0,punch:null,queued:false,windup:null,chain:0,lastHit:-10,combo:0,opening:0,counter:0,counterId:-1,cut:null,pushX:0,pushZ:0,fightCD:0,waitAI:.92+p.i*.18,flash:0,fallTime:0,airJump:false,twins:0,spin:0,spinCD:0,windHold:0,poseTime:0})
 }
 reset(team){
  this.buffer=null;super.reset(team);
  if(!this.teams)return;
  for(let p of this.players){this.restore(p);if(this.volcano===p.team)p.stun=.92}
  this.volcano=null
 }
 has(p,id){const t=this.teams[p.team];return t.gear[items[id].slot]===id||t.fusion&&(id==='iron'||id==='thorn')}
 combo(p,n){return builds[n][1].every(id=>this.has(p,id))}
 buff(p,id){return this.teams[p.team].buff[id]>0}
 scale(p){
  const k=(this.uniform?.[p.i]?.height??186)/186;
  return k*(this.buff(p,'giant')?1.36:this.buff(p,'small')?.62:1)
 }
 toast(text,color='#ffdd81',detail=''){this.tip={text,color,detail,end:this.elapsed+2.4}}
 spark(p,type='hit'){this.impact={x:p.x,y:type==='loot'?.61:1.1,z:p.z,type,t:this.elapsed};this.shake=type==='loot'?.04:type==='knock'?.31:.117}
 spawn(x,z,kind='chest',rank=rarity(Math.random()),id=null,lock=-1){
  const drop={x:cap(x,-5.95,5.95),z:cap(z,.3,this.full?COURT_SPAN-.3:7.55),kind,rank,id,uid:++this.serial,life:kind==='gold'?30:kind==='chest'?25:13,fall:id?.38:1.05,lock,delay:1.6};
  // Leave room for earned rewards. Replace spent drops first, then supplies.
  if(this.drops.length>=3){
   const j=this.drops.findIndex(d=>d.life<=0);
   const supply=this.drops.findIndex(d=>d.kind==='chest'||d.kind==='item');
   const oldest=this.drops.findIndex(d=>d.kind!=='gold');
   this.drops.splice(j>=0?j:supply>=0?supply:oldest,1)
  }
  this.lastDrop=this.age;
  this.drops.push(drop);return drop
 }
 randomBox(kind){
  let p;
  for(let i=0;i<10;i++){
   p={x:Math.random()*9.7-4.85,z:this.full?cap(this.ball.z+(this.team?1:-1)*(2+Math.random()*5),1.45,COURT_SPAN-1.45):Math.random()*5.2+1.15};
   if(this.players.every(a=>dist(a,p)>1.5)&&this.drops.every(a=>dist(a,p)>1.4))break
  }
  if(kind==='item'){const it=pickOne(codex.filter(a=>a.slot===4));return this.spawn(p.x,p.z,kind,it.rank,it.id)}
  return this.spawn(p.x,p.z,kind)
 }
 roll(p,d){
  if(d.id)return d.id;
  if(d.kind==='item')return pickOne(codex.filter(a=>a.slot===4)).id;
  if(d.kind==='scroll')return pickOne(['focus','wind','stone']);
  let rank=d.rank;
  if(this.score[1-p.team]-this.score[p.team]>5&&Math.random()<.52)rank=Math.min(4,rank+2);
  let pool=codex.filter(a=>a.slot<4&&a.rank===rank&&!this.has(p,a.id));
  if(!pool.length)pool=codex.filter(a=>a.slot<4&&a.rank===rank);
  const empty=pool.filter(a=>!this.teams[p.team].gear[a.slot]);
  const pair=pool.filter(a=>builds.some(([,ids])=>ids.includes(a.id)&&ids.some(id=>this.has(p,id))));
  return pickOne(pair.length&&Math.random()<.77?pair:empty.length?empty:pool).id
 }
 strip(p){
  const t=this.teams[p.team],ids=t.gear.filter(Boolean);if(!ids.length)return false;
  const id=pickOne(ids),s=items[id].slot;
  t.gear[s]=null;if(s===1)t.fusion=false;
  this.spawn(p.x+(p.x>0?-.95:.95),p.z+.32,'gear',items[id].rank,id,p.team);return true
 }
 take(p,id,trial=false){
  const t=this.teams[p.team],q=this.teams[1-p.team],item=items[id],s=item.slot;
  const before=builds.map((_,i)=>this.combo(p,i));
  if(s<4){
   const old=t.gear[s];
   if(s===1)t.fusion=(old==='thorn'&&id==='iron'||old==='iron'&&id==='thorn'||t.fusion&&['iron','thorn'].includes(id));
   t.gear[s]=id;if(id==='bell')t.bell=0;
   if(old===id&&!p.team)this.gain(22)
  }else if(id==='banana')this.traps.push({x:p.x-Math.sin(p.angle)*.55,z:p.z-Math.cos(p.angle)*.55,team:p.team,life:9});
  else if(id==='reverse')q.buff.reverse=2;
  else if(id==='dart'){if(!this.strip(this.enemy(p)))this.enemy(p).stun=.58}
  else if(id==='focus'){p.stamina=100;if(!p.team)this.gain(45);else this.teams[1].buff.wind=8}
  else{
   if(id==='small'||id==='giant')t.buff.small=t.buff.giant=0;
   t.buff[id]=({small:7,giant:8,magnet:10,dummy:12,wind:10,stone:10})[id]
  }
  if(trial)return;
  this.spark(p,'loot');
  if(!p.team){
   this.stats.loot++;this.found.add(id);
   const newSet=builds.findIndex((_,i)=>!before[i]&&this.combo(p,i));
   this.toast(newSet>=0?'合璧 · '+builds[newSet][0]:(p===this.user?'获得':'队友拾取')+' · '+item.name,hues[item.rank],newSet>=0?builds[newSet][2]:item.desc);
   this.emit('',newSet>=0?'forge':'loot')
  }else if(!this.tip||this.tip.end<this.elapsed)this.toast('白虎获得 · '+item.name,'#86dfff');
 }
 // Only live play advances this clock. Scoring breaks cannot bunch up supplies.
 supply(){
  if(!this.finalBox&&(this.time<=30||Math.max(...this.score)>=18)){
   this.finalBox=true;this.spawn(0,this.full?COURT_SPAN/2:4.1,'gold',4);this.say('中场 · 传说宝箱','forge')
  }
  if(this.age<this.nextSupply)return;
  // One rotating slot. A crowded court skips the turn, without a catch-up burst.
  this.nextSupply=this.age+(this.full?10:this.size===1?7:6);
  const kind=this.supplyTurn++%3===0?'item':'chest';
  if(this.drops.length<2&&this.age-this.lastDrop>=2.5)this.randomBox(kind)
 }
 updateLoot(dt){
  this.age+=dt;
  for(const t of this.teams){t.bell=Math.max(0,t.bell-dt);for(const k in t.buff)t.buff[k]=Math.max(0,t.buff[k]-dt)}
  this.supply();
  for(const d of [...this.drops]){
   d.fall=Math.max(0,d.fall-dt);d.life-=dt;d.delay-=dt;
   if(d.fall||d.life<=0)continue;
   const near=this.players.filter(p=>!p.stun&&!p.shoot&&p.lift<.52&&(p.team!==d.lock||d.delay<=0)&&dist(p,d)<.86).sort((a,b)=>dist(a,d)-dist(b,d))[0];
   if(near){d.life=0;this.take(near,this.roll(near,d))}
  }
  this.drops=this.drops.filter(d=>d.life>0);
  for(let d of this.traps){
   d.life-=dt;if(d.dummy)continue;
   for(let p of this.players)if(p.team!==d.team&&!p.inv&&!p.stun&&!p.dash&&!p.shoot&&p.lift<.3&&dist(p,d)<.68){
    this.fall(p,this.enemy(p));d.life=0;break
   }
  }
  this.traps=this.traps.filter(d=>d.life>0)
 }
 range(p){return this.has(p,'pole')?3.6:this.has(p,'fan')?3.2:this.has(p,'staff')?2.45:1.68}
 spend(p,n){
  if(this.buff(p,'wind'))return true;
  if(p.stamina<n){if(p===this.user)this.say('体力不足');return false}
  p.stamina-=n;return true
 }
 strike(p,heavy=false){
  if(p.fightCD||p.stun||p.shoot||p.jump||p.dash||p.punch||!this.spend(p,heavy?32:13))return;
  const enemy=this.enemy(p);
  p.angle=Math.atan2(enemy.x-p.x,enemy.z-p.z);p.guard=0;p.queued=false;
  const chain=heavy?0:this.elapsed-p.lastHit<1.08?(p.combo%3)+1:1;
  const fast=this.has(p,'nunchuck');
  p.opening=p.counter=0;
  p.punch={heavy,chain,t:0,landed:false,delay:heavy?.158:fast?.082:chain===3?.128:chain===2?.108:.086,len:heavy?.49:fast?.235:chain===3?.41:.296};
  p.fightCD=p.punch.len;this.emit('','pass')
 }
 fall(p,attacker){
  if(this.buff(p,'stone')||this.combo(p,2)&&p.guard){p.poise=60;return false}
  const t=this.teams[p.team];
  if(this.has(p,'bell')&&!t.bell){t.bell=12;p.poise=90;this.say('金钟护体','parry');return false}
  p.fallTime=p.stun=p.down=this.has(p,'belt')?.35:1.6;p.inv=p.down+.53;p.poise=100;
  p.opening=p.counter=0;p.cut=null;
  p.footwork=null;p.punch=p.windup=null;p.guard=p.jump=p.lift=p.dash=p.shoot=p.windHold=0;
  if(this.owner===p){this.ball.y=1;this.rebound((p.x-attacker.x)*1.4,1.8,2.15)}
  if(Math.random()<.45)this.strip(p);
  if(!attacker.team){this.stats.knocks++;this.gain(17)}
  this.spark(p,'knock');this.say(p.team?'破防击倒':'被击倒','smash');return true
 }
 hit(p,q,attack){
  if(q.inv||q.down||q.shoot||q.lift>.55)return false;
  if(q.redirectUntil>this.age&&!q.stun){
   // Redirect one committed attack, leaving possession to be contested.
   q.redirectUntil=0;q.punch=p.punch=null;q.fightCD=0;
   p.stun=.58;p.pushX=8*Math.cos(q.angle);p.pushZ=-8*Math.sin(q.angle);
   if(q===this.user){this.gain(16);q.counter=this.age+.52;q.counterId=p.i}
   this.spark(q,'parry');this.say('借力打力 · 反击','parry');return false
  }
  if(q.dash){if(q===this.user){this.gain(12);this.say('极限闪避','dash');this.slowMotion=.12}return false}
  if(this.buff(q,'dummy')){
   this.teams[q.team].buff.dummy=0;this.traps.push({x:q.x,z:q.z,life:1.3,dummy:true});
   q.x=cap(q.x+(q.x<0?2:-2),-6.55,6.55);q.inv=.58;this.say('替身木桩','dash');return false
  }
  const heavy=attack.heavy,third=attack.chain===3;
  if(q.guard&&q.guard<.22){
   p.opening=0;
   if(this.owner===p&&q===this.user){q.counter=this.age+.52;q.counterId=p.i}
   p.stun=.62;p.punch=null;p.windup=null;p.poise=Math.max(1,p.poise-36);
   if(!q.team)this.gain(22);this.spark(q,'parry');this.say('完美格挡','parry');return false
  }
  if(q.guard&&!heavy&&q.stamina>8){
   q.stamina-=8;
   if(this.has(q,'thorn')){p.poise-=34;p.stun=.27;if(p.poise<=0)this.fall(p,q)}
   this.spark(q,'parry');this.say('格挡','parry');return false
  }
  let damage=(heavy?75+(this.has(p,'fist')?35:0):third?61:24)*(this.has(q,'iron')?.6:1);
  if(q.guard&&heavy&&!this.combo(q,2))damage=120;
  if(this.skills&&!p.team)damage+=heavy?(this.partner===5?23:0):third?this.skills[8]*5:this.skills[7]*2.3;
  damage*=attack.power??1;
  q.opening=q.counter=0;
  q.contact=q.contactDuration=heavy||third?.26:.165;q.reaction=attack.chain===2?-1:1;
  q.poise-=damage;q.poseTime=1.85;q.flash=.2;q.punch=null;q.windup=null;
  if(q===this.user)this.charge=null;
  let n=dist(p,q)||1,push=heavy?(this.has(p,'fist')?14:9):this.has(p,'fan')?9:third?7:1.55;
  push*=attack.force??1;
  if(this.buff(q,'stone')||this.combo(q,2)&&q.guard)push=0;
  q.pushX=(q.x-p.x)*push/n;q.pushZ=(q.z-p.z)*push/n;
  if(!p.team){this.stats.hitsLanded++;this.gain(7)}
  this.spark(q);
  const reward=third&&this.age>=this.nextScroll[p.team];
  if(reward){
   this.spawn(q.x+.45,q.z+.48,'scroll',3);
   this.nextScroll[p.team]=this.age+8
  }
  if(third&&!p.team)this.stats.combos++;
  if(q.poise>0||!this.fall(q,p)){
   q.stun=heavy?.4:.19;this.say(heavy?attack.moveName||'铁山靠':reward?'三连击 · 秘籍掉落':third?'三连击':attack.chain===2?'二连击':'命中','punch')
  }
  q.guard=0;return true
 }
 // Every technique has a tell, one stamina payment and a shared recovery.
 technique(p,tech,burst=false){
  const forms={
   lion:['stomp',.41,.82,2.38,.44,.82,29],
   frog:['double',.48,.89,1.52,.95,1.13,32],
   dragon:['palm',.26,.56,1.88,.54,.25,24],
   lastPalm:['double',.22,.76,2.32,1.05,1.38,14],
   redirect:['circle',.24,.72,0,0,0,18]
  };
  const [form,delay,len,reach,power,force,cost]=forms[tech];
  const finisher=tech==='lastPalm';
  if(!burst&&!finisher&&p.kungReady>this.age){
   if(p===this.user)this.say('调息中 · '+(p.kungReady-this.age).toFixed(1)+' 秒');
   return false
  }
  if(p.fightCD||p.punch||p.guard||p.shoot||p.stun||p.jump||p.down||p.dash||p.footwork||(!burst&&!this.spend(p,cost)))return false;
  if(!finisher)p.kungReady=this.age+(p.team?7:tech==='redirect'?2.5:3.8);
  p.dragonUntil=p.combo=p.opening=0;p.queued=false;
  const q=this.enemy(p);
  const angle=Math.atan2(q.x-p.x,q.z-p.z);
  const origin=p.angle,turn=Math.atan2(Math.sin(angle-origin),Math.cos(angle-origin));
  if(tech==='redirect')p.redirectUntil=this.age+.41;
  p.punch={tech,origin,turn,heavy:true,chain:0,form,t:0,delay,len,reach,power,force,landed:false,moveName:trickNames[tech]};
  p.fightCD=len;
  if(burst){p.punch.power*=1.45;p.punch.force*=1.3;p.punch.burst=true}
  this.say((burst?'绝技 · ':p.team?'对手 · ':'')+trickNames[tech],burst||tech==='lion'?'power':'dash');
  return true
 }
 techniqueHit(p,a){
  if(a.tech==='redirect')return false;
  let hit=false;
  const area=a.tech==='lion';
  for(const q of this.players.filter(q=>q.team!==p.team).sort((q,r)=>dist(p,q)-dist(p,r))){
   const d=dist(p,q),front=(q.x-p.x)*Math.sin(p.angle)+(q.z-p.z)*Math.cos(p.angle);
   if(d>a.reach||(!area&&front<d*.51)||area&&q.jump)continue;
   const ok=this.hit(p,q,a);
   hit=hit||ok;
   if(!p.punch||!area)break
  }
  if(hit&&a.tech==='dragon'&&p.punch===a){
   p.dragonUntil=this.age+1.14;
   if(p===this.user)this.say('命中 · 可追击亢龙有悔','punch')
  }
  return hit
 }
 tryKung(p){
  if(!p.team||p.i!==1||this.demo||this.stage?.lesson||this.action||this.fly||this.dead||!this.owner||
   !(this.hard||this.stage?.index>=9)||this.age<5||p.waitAI||p.windup!==null||p.stamina<34||this.grace>.1)return false;
  const d=dist(p,this.user);
  if(p.dragonUntil>this.age&&d<2.22)return this.technique(p,'lastPalm');
  if(p.kungReady>this.age||d>2.78||this.user.down||this.user.jump||this.user.shoot)return false;
  return this.technique(p,d>2?'frog':this.owner===p?'lion':'dragon')
 }
 swing(p,a){
  if(a.tech)return this.techniqueHit(p,a);
  let landed=false;
  if(a.skill===0||a.skill===2)return false;
  for(let q of this.players){
   if(q.team===p.team||dist(q,p)>this.range(p))continue;
   const forward=(q.x-p.x)*Math.sin(p.angle)+(q.z-p.z)*Math.cos(p.angle);
   if(forward<0&&!a.wide&&!a.spin&&!this.has(p,'staff')&&!(this.has(p,'nunchuck')&&a.chain===3))continue;
   if(this.hit(p,q,a))landed=true;
   if(!a.spin&&!p.punch)break
  }
  p.combo=landed?a.chain:0;p.lastHit=this.elapsed;
  // Only a confirmed light hit while carrying the ball can shorten recovery.
  if(landed&&this.owner===p&&p===this.user&&!a.spin&&!a.heavy&&a.chain<=2&&!p.stun){
   p.opening=this.age+.42;
   const follow=a.follow;
   if(follow)this.replayInput(follow)
  }
  return landed
 }

 canLink(p){
  return p===this.user&&this.owner===p&&this.age<p.opening&&!p.stun&&!p.down&&!p.guard&&!p.shoot&&!p.dash&&p.windup===null&&this.charge===null&&!this.action
 }
 canCounter(p){
  const o=this.owner;
  return this.age<p.counter&&o?.i===p.counterId&&o.team!==p.team&&o.stun>0&&!this.action&&!p.cd&&!p.stun&&!p.punch&&!p.jump&&!p.dash&&this.grace<=0&&dist(p,o)<1.38
 }
 touchAttack(p,kind,x,z,quiet=false){
   this.touchShot=kind;
   try{this.shoot(p,false,.61)}finally{this.touchShot=null}
   const m=this.action;if(m?.p!==p)return;
   m.touch=p.finish.touch=kind;
   m.len=kind==='float'?.47:kind==='bank'?.79:.61;
   p.finish.peak=kind==='float'?.49:.54;p.shoot=m.len+p.finish.descent;
   const side=Math.sign(((p.rimZ||0)-p.z)*x+p.x*z);
   if(kind==='hook'&&side)p.finish.hand=side;
   const clean=kind==='bank'?Math.abs(p.x)>.58:kind==='float'?m.d>1.95:dist(p,this.enemy(p))<1.65;
   m.accuracy=(m.accuracy||0)+(clean?.075:-.096);
   if(!quiet)this.say(trickNames[kind],'jump')
 }
 behindPass(p){
   this.throwTo(p);
   const f=this.fly;if(f?.type!=='pass')return;
   const s=p.side,c=Math.cos(p.angle),h=Math.sin(p.angle);
   const point=(x,y,z)=>({x:p.x+c*x+h*z,y,z:p.z-h*x+c*z});
   const aim=Math.atan2(f.dx,f.dz)+s*2.35-p.angle;
   const twist=Math.atan2(Math.sin(aim),Math.cos(aim));
   const angle=p.angle+twist;
   Object.assign(f,{behind:true,origin:p.angle,twist,load:f.load+.15,len:f.len+.15,bend:s*Math.min(.77,dist(p,f.target)*.19),
    hip:point(s*.49,.96,-.08),back:point(0,1.01,-.44),
    out:{x:p.x-.47*s*Math.cos(angle)-.32*Math.sin(angle),y:1.1,z:p.z+.47*s*Math.sin(angle)-.32*Math.cos(angle)}});
   p.pass=.46;this.say(trickNames.behind,'pass')
 }
 // Start gathering on button down. A hold changes the finish during the
 // first step, without restarting the shot or waiting for a release event.
 beginFinish(p){
  const d=rimDistance(p),side=Math.sign(p.x)||p.side;
  if(this.buff(p,'giant'))return this.shoot(p,false,.7,'dunk');
  const canDunk=d<2.04||this.finishType(p)==='dunk';
  const q=this.enemy(p),pressured=!q.down&&!q.stun&&dist(p,q)<1.36;
  if(!canDunk&&d>1.55&&pressured&&Math.abs(p.x)>.68){
   this.touchAttack(p,'hook',side,0,true);
   this.action.rimHeld='bank';return
  }
  this.shoot(p,false,.7,'layup');
  const a=this.action;
  if(canDunk)a.rimHeld='dunk';
  if(d>.92&&(pressured||Math.abs(p.x)>d*.64)){
   a.jelly=p.finish.jelly=true;p.finish.hand=-side;
   a.len=.88;p.shoot=a.len+p.finish.descent
  }
 }
 chooseFinish(a,strong){
  const kind=a.rimHeld,p=a.p,f=p.finish,u=a.t/a.len;
  a.rimHeld=null;
  if(strong&&u>0)a.gatherFrom={u,hand:f.hand};
  if(kind==='bank'){
   if(strong){a.touch=f.touch='bank';a.len=.79}
   this.say(trickNames[a.touch],'jump')
  }else if(strong){
   const side=Math.sign(a.x)||p.side;
   a.layup=a.jelly=f.jelly=false;a.dunk=p.dunking=true;
   f.type='dunk';f.peak=3.33-2.025*f.scale;f.descent=.46;
   f.hand=Math.abs(a.x)>.38?-Math.sign(a.x):p.side;
   a.len=.534;
   const guard=a.d>1.05&&this.rimGuard(p);
   if(guard)this.setDunk('poster',f.hand,guard);
   else if(a.d>1&&Math.abs(a.x)>a.d*.62)this.setDunk('reverse',side)
  }
  // Both animations share the same normalized gather and original ball.
  a.t=u*a.len;p.shoot=a.len-a.t+f.descent
 }
 assistedShot(p){
  const d=rimDistance(p),timing=this.charge<.158?.46:this.power;
  if(this.charge<.236&&d>=3.24&&d<=4.8){
   this.pullup=false;this.charge=null;return this.touchAttack(p,'float',0,0)
  }
  this.shoot(p,false,timing,'jump')
 }
 // Work in the attacker's basket frame. Preserve a deliberate stick direction,
 // but use free space, the nearest defender and court edges for a neutral tap.
 assistedDrive(p,neutral){
  const q=this.enemy(p),d=rimDistance(p)||1,fx=-p.x/d,fz=((p.rimZ||0)-p.z)/d;
  const gx=q.x-p.x,gz=q.z-p.z,gap=Math.hypot(gx,gz),lane=fz*gx-fx*gz;
  const close=gap<2.25&&gx*fx+gz*fz>-.32&&!q.down&&!q.stun;
  const across=fz*p.dx-fx*p.dz,along=fx*p.dx+fz*p.dz;
  let side=!neutral&&Math.abs(across)>.22?Math.sign(across):close&&Math.abs(lane)>.12?-Math.sign(lane):-p.side;
  if(neutral&&Math.abs(p.x)>4.95&&fz*side*p.x>0)side=-side;
  const choices=!neutral&&along<-.8?['stepback','split']:
   !neutral&&Math.abs(across)>.7?['cross','split','wrap']:
   !close?['stride','cross','turn']:
   Math.abs(lane)>.53?['wrap','turn','split','cross']:
   gap<1.25?['wrap','split','turn']:['sham','hesi','cross','stride'];
  const kind=pickOne(choices.filter(k=>k!==p.lastDribble));
  p.lastDribble=kind;p.cut=null;
  if(neutral){
   const angle=close?.83:.44;
   p.dx=fx*Math.cos(angle)+side*fz*Math.sin(angle);
   p.dz=fz*Math.cos(angle)-side*fx*Math.sin(angle)
  }
  if(['wrap','stride','sham','hesi'].includes(kind))this.trickDrive(p,kind,p.dx,p.dz,side);
  else this.startDrive(p,kind);
 }
 // Draw only usable moves. A tap starts exactly one action and spends energy
 // only after it succeeds. The equipped school's signature keeps extra weight.
 burst(p){
  if(this.apprentice||this.energy<100||!this.owner||this.action||this.fly||this.charge!==null||
     p.down||p.stun||p.guard||p.windup!==null||p.punch||p.dash||p.footwork||p.shoot||p.jump)return false;
  const carrier=this.owner,defending=!!carrier.team;
  if(!defending&&carrier!==p)return false;
  const gap=dist(this.enemy(p),p),pool=[];
  if(defending?this.school===2&&dist(carrier,p)<=4:this.school===1||this.school===0&&rimDistance(p)<=5)
   pool.push('school','school');
  if(gap<2.3&&!p.fightCD)pool.push('lion','dragon');
  if(gap<3.03&&!p.fightCD)pool.push('frog');
  if(pool.length<2||gap>=2.3){
   pool.push('shield',defending&&dist(p,carrier)>1.45?'chase':'shadow')
  }
  const pick=pickOne(pool);
  if(pick==='school'){
   if(defending)this.steal(p,true);else this.shoot(p,true,.7)
  }else if(pick==='chase'){
   const n=dist(p,carrier)||1;
   p.dx=(carrier.x-p.x)/n;p.dz=(carrier.z-p.z)/n;
   p.dash=Math.min(.39,(n-.86)/9);p.inv=Math.max(p.inv,.54);p.cd=0;
   this.say('踏雪无痕 · 追防','power')
  }else if(pick==='shadow'){
   p.twins=3;p.cd=0;this.say(defending?'移形换影 · 分身':'移形换影 · 护球','power')
  }else if(pick==='shield'){
   p.inv=Math.max(p.inv,2.6);p.stamina=100;this.spark(p,'parry');this.say('金刚护体','power')
  }else if(!this.technique(p,pick,true))return false;
  this.energy=0;
  this.stats.specials=(this.stats.specials||0)+1;
  return true
 }
 // Include the portion of a shot hold spent waiting for the ball, so a
 // deliberate dunk queued mid-drive cannot collapse into a zero-length tap.
 replayInput(b){
  this.input(b.key,true,b.x,b.z);
  if(this.assisted&&b.key==='shot'&&b.start!==undefined){
   const held=Math.max(0,(b.end??this.age)-b.start);
   if(this.charge!==null)this.charge=1.18*held;
   else if(this.action?.rimHeld){
    this.action.heldBefore=held;
    if(held>=finishHold)this.chooseFinish(this.action,true)
   }
  }
  if(b.released)this.input(b.key,false)
 }
 cancelHeld(){if(this.action?.rimHeld)this.action.rimHeld=null;this.doubleDrive=null;this.runner=false;this.buffer=null;this.charge=null;for(const p of this.players)if(!p.team){p.box=false;p.guard=0;p.windup=null;p.queued=false;if(p.punch)p.punch.follow=null}}
 input(k,down,x=0,z=0){
  const p=this.user;
  if(this.finished||this.dead>0)return;
  if(!down){
   if(k==='move'&&this.doubleDrive)this.doubleDrive.lifted=true;
   if(k==='shot'&&this.action?.rimHeld&&this.action.p===p)return this.chooseFinish(this.action,false);
   if(k==='shot'&&this.assisted&&this.charge!==null&&this.owner===p){
    if(p.stun||p.down){this.charge=null;this.pullup=false;return}
    return this.assistedShot(p)
   }
   if(k==='shot'&&this.runner){
    this.runner=false;
    if(this.owner===p&&this.charge!==null&&this.charge<.158&&!p.stun&&!p.down&&rimDistance(p)<=4.8){
     this.charge=null;this.pullup=false;return this.touchAttack(p,'float',x,z)
    }
   }
   if(k==='move')p.box=false;
   if(p.punch?.follow?.key===k){p.punch.follow.end=this.age;p.punch.follow.released=true;return}
   if(this.buffer?.key===k){this.buffer.end=this.age;this.buffer.released=true;return}
   if(k==='guard'){p.guard=0;return}
   if(k==='fight'){
    if(p.windup!==null){const heavy=p.windup>=.38;p.windup=null;this.strike(p,heavy)}return
   }
   return super.input(k,false,x,z)
  }
  if(k==='burst')return this.burst(p);
  if(this.boardLive&&(k==='move'||k==='shot')&&!p.down&&!p.stun&&!p.jump&&!p.punch&&!p.dash&&!p.shoot){
   p.guard=0;p.windup=null;this.doubleDrive=null;
   if(k==='move'){p.box=p.stamina>5;return}
   p.box=false;p.jump=.68;p.airJump=false;p.windHold=this.combo(p,3)?.39:0;
   this.emit('','jump');return
  }
  if(k==='fight'&&p.dragonUntil>this.age&&p.punch?.tech==='dragon'&&(p.stamina>=14||this.buff(p,'wind'))){
   p.punch=null;p.fightCD=0
  }
  // The first tap starts moving immediately. A second press changes the
  // footwork in flight without paying twice or extending dash invulnerability.
  const first=this.doubleDrive;this.doubleDrive=null;
  if(k==='move'&&first?.lifted&&this.age<=first.until&&this.owner===p&&first.player===p.i&&
     (p.dash||p.footwork)&&!p.stun&&!p.down&&!p.shoot&&!p.punch){
   const kind=this.trickPick(first,'move',x,z);
   this.trickDrive(p,kind,x,z);this.say(trickNames[kind],'dash');return
  }
  if(k==='move'&&this.canCounter(p)){
   p.guard=p.counter=0;this.steal(p,false);return
  }
  const exit=k==='shot'||(k==='move'&&!p.cd&&(p.stamina>=18||this.buff(p,'wind')))||
   (k==='pass'&&this.size>1&&!this.mate(p).down&&!this.mate(p).stun&&!this.mate(p).shoot);
  if(exit&&p.punch&&!p.punch.landed&&this.owner===p&&!p.punch.heavy&&p.punch.chain<=2){
   p.punch.follow={key:k,x,z,released:false,start:this.age};return
  }
  const link=exit&&this.canLink(p);
  if(link){
   p.punch=null;p.queued=false;p.combo=0;p.opening=0;this.buffer=null
  }
  // A quick tap during a drive or incoming pass survives the animation lock.
  const receive=this.fly?.type==='pass'&&!this.team?this.fly.target:null;
  // Keep a pass or putback tapped during the descent from a high catch.
  if((k==='pass'||k==='shot')&&p.jump&&this.owner===p&&p.outlet>this.elapsed){
   this.buffer={player:p.i,key:k,x,z,released:false,start:this.age,until:this.elapsed+p.jump+.18};return
  }
  if((k==='shot'||k==='pass'||k==='move'&&receive)&&(receive||this.owner===p&&(p.dash||p.footwork||p.punch&&p.punch.len-p.punch.t<.155))){
   this.buffer={player:(receive||p).i,key:k,x,z,released:false,start:this.age,until:this.elapsed+(receive?this.fly.len-this.fly.t+.15:p.footwork?p.footwork.len+.12:.34)};return
  }
  if(k==='pass'&&(this.team||this.loose)){this.cancelHeld();return super.input(k,true,x,z)}
  if(k==='fight'&&p.punch&&!p.punch.heavy&&p.punch.t>.038){p.punch.follow=null;p.queued=true;return}
  if(p.stun||p.shoot||p.punch||p.dash||p.footwork||this.charge!==null)return;
  if(p.jump){
   if(k==='shot'&&!p.airJump&&this.has(p,'cloud')&&p.jump<.44){p.airJump=true;p.jump=.5;p.windHold=.23;this.say('踏云二段跳','jump')}
   return
  }
  if(k==='guard'){if(p.stamina>8&&!p.guard){p.guard=.001;p.windup=null}return}
  if(k==='tech'||k==='fight'&&p.guard){
   p.guard=0;p.windup=null;
   return this.technique(p,this.trickPick(p,'fight',x,z))
  }
  if(p.guard||p.windup!==null)return;
  if(k==='fight'&&p.dragonUntil>this.age){this.technique(p,'lastPalm');return}
  if(this.owner===p){
   // On the outer part of the key use a running floater. This also
   // covers legacy layouts, court practice and a buffered catch.
   if(k==='shot'&&!this.action&&this.inPaint(p)&&this.finishType(p)==='jump'){
    this.runner=false;return this.touchAttack(p,'float',0,0)
   }
   if(k==='shot'&&this.assisted&&!this.action){
    if(this.finishType(p)!=='jump')return this.beginFinish(p);
    this.pullup=p.runTime>0&&p.drive<=0;
    this.gather=this.localBall(p);this.charge=0;return
   }
   if(k==='shot'&&!this.buff(p,'giant')){
    const finish=this.touchFinish(p,x,z);
    this.runner=finish==='float';
    if(finish&&!this.runner)return this.touchAttack(p,finish,x,z)
   }
   if(k==='pass'&&this.size>1){
    const mate=this.mate(p);
    if(this.backPass(p,mate)&&!mate.stun&&!mate.down&&!mate.shoot){
     this.behindPass(p);if(link)this.boostPass(.87);return
    }
   }
  }
  if(k==='fight'){if(!p.fightCD)p.windup=0;return}
  if(k==='heavy'){this.strike(p,true);return}
  if(k==='move'&&!p.cd&&(this.owner===p||this.loose||Math.hypot(x,z)>.18)){
   if(!this.spend(p,18))return;
   if(this.buff(p,'reverse')){x=-x;z=-z}
   let n=Math.hypot(x,z);const neutral=n<.15;
   if(n<.15){const target=this.loose?this.ball:{x:0,z:0};x=target.x-p.x;z=target.z-p.z;n=Math.hypot(x,z)||1}
   p.dx=x/n;p.dz=z/n;p.dash=.28;p.drive=.53;p.cd=this.school===2?.86:1.48;
   if(this.has(p,'blink')){p.x=cap(p.x+p.dx*2.6,-6.55,6.55);p.z=cap(p.z+p.dz*2.6,-.78,this.endZ);p.dash=.1;p.cd=.7}
   // With a neutral stick, cut around the defender then turn back to the rim.
   // Explicit direction, blink and reversed controls keep their normal behaviour.
   if(link&&neutral&&!this.has(p,'blink')&&!this.buff(p,'reverse')&&dist(p)>.96){
    const q=this.enemy(p),offset=(q.x-p.x)*(-p.dz)+(q.z-p.z)*p.dx;
    const side=Math.abs(offset)>.08?-Math.sign(offset):p.side;
    p.dash=cap((dist(p)-.65)/9,.12,.28);
    p.cut={x:p.dx,z:p.dz,side,len:p.dash}
   }else p.cut=null;
   if(this.assisted&&this.owner===p&&!this.has(p,'blink')&&!this.combo(p,4)&&!this.buff(p,'reverse'))this.assistedDrive(p,neutral);
   else if(!neutral&&this.owner===p&&!this.has(p,'blink')&&!this.combo(p,4))this.startDrive(p);
   if(!this.assisted&&this.owner===p&&!this.has(p,'blink')&&!this.combo(p,4)&&!this.buff(p,'reverse'))
    this.doubleDrive={player:p.i,x:p.x,z:p.z,rimZ:p.rimZ||0,until:this.age+.25,lifted:false};
   if(this.combo(p,1))p.twins=2;
   if(this.combo(p,4))p.spin=.45;
   this.gain(6);this.emit('','dash');return
  }
  if(k==='shot'&&this.owner===p&&this.buff(p,'giant')&&dist(p)<4){this.shoot(p,false,.7);return}
  super.input(k,true,x,z);
  if(link&&k==='pass'&&this.fly?.type==='pass')this.boostPass(.87);
  if(k==='shot'&&p.jump){p.airJump=false;p.windHold=this.combo(p,3)?.39:0}
 }
 own(p){
  const prev=this.user,oldTeam=this.team;
  const next=this.fly?.target===p&&this.buffer?.player===p.i?this.buffer:null;
  super.own(p);
  if(!this.teams)return;
  if(prev!==this.user||oldTeam!==p.team){
   this.cancelHeld();this.buffer=next
  }
  for(const a of this.players){a.opening=a.counter=0}
 }
 steal(p,ult){
  const old=this.owner;
  if(!old||this.action)return;
  if(!ult&&(old.twins||old.guard||old.inv||this.has(old,'bracer')&&Math.random()<.7)){
   p.cd=1.1;p.swipe=.25;this.say('护球成功','parry');return
  }
  const ice=this.has(old,'ice'),bolt=this.has(old,'bolt');
  super.steal(p,ult);
  if(this.owner===p){
   old.windup=old.punch=null;old.guard=0;
   if(ice)this.teams[p.team].buff.frozen=3;
   if(bolt)p.stun=.48
  }
 }
 throwTo(p){
  const t=this.mate(p);if(!t||t.down){if(!p.team)this.say('队友倒地');return}
  if(t.stun||t.shoot){if(!p.team)this.say('队友尚未准备好');return}
  super.throwTo(p);if(this.has(p,'bolt'))this.boostPass(.5)
 }
 shoot(p,ult,timing,finish){
  if(p.stun||p.punch||p.guard)return;
  super.shoot(p,ult,timing,finish);
  const a=this.action;
  a.orb=this.teams[p.team].gear[3];
  a.protected=ult||['rock','fire'].includes(a.orb)||a.orb==='dragon'&&!a.inside&&Math.abs(timing-.7)<.121;
  if(a.orb==='fire')for(let q of this.players)if(q.team!==p.team&&dist(q,p)<2){q.pushX=(q.x-p.x)*6;q.pushZ=(q.z-p.z)*6}
 }
 release(){
  const a=this.action;
  super.release();this.fly.orb=a.orb;this.fly.protected=a.protected
 }
 basket(f){
  super.basket(f);
  if(f.dunk){
   if(this.age>=this.nextDunk&&this.age-this.lastDrop>=2.5&&this.drops.length<2&&Math.random()<.4){
    this.spawn(Math.random()<.5?-2:2,f.from.rimZ?COURT_SPAN-2:2,'chest',Math.random()<.7?2:3);
    this.nextDunk=this.age+9
   }
   if(this.combo(f.from,0)){
    this.volcano=1-f.from.team;
    for(let q of this.players)if(q.team!==f.from.team&&Math.hypot(q.x,q.z-(f.from.rimZ||0))<3.5)this.fall(q,f.from);
    this.say('火山暴扣  +2','smash')
   }
  }
 }
 ai(p,dt){
  if(p.stun||p.shoot||p.punch||p.guard||p.windup!==null)return [0,0];
  const enemy=this.enemy(p),target=this.owner===p;
  if(!p.jump&&!p.dash&&!this.action&&!this.loose&&!p.waitAI&&dist(p,enemy)<this.range(p)&&!enemy.stun&&!enemy.inv&&!p.fightCD){
   p.waitAI=1.45+Math.random()*(this.hard?.9:1.85);
   let r=Math.random();
   if(r<.18){p.guard=.001;p.guardAI=.44}
   else if(r<.55&&p.stamina>36){p.windup=0}
   else this.strike(p);
   return [0,0]
  }
  if(!this.loose&&!this.action&&!this.fly&&this.clock>5&&(!target||this.aiTime<1)){
   let best=null,cost=Infinity;
   for(const d of this.drops){
    if(d.fall>.5||d.lock===p.team&&d.delay>0)continue;
    let n=dist(p,d);
    if(n>(d.rank===4?5.2:target?1.6:p.i>=2?3.4:1.85))continue;
    if(n-d.rank*.6<cost){cost=n-d.rank*.6;best=d}
   }
   if(best){const n=Math.max(.3,dist(p,best));return [(best.x-p.x)*3.9/n,(best.z-p.z)*3.9/n]}
  }
  return super.ai(p,dt)
 }
 combat(dt){
  for(let p of this.players){
   for(const k of ['poseTime','inv','down','waitAI','flash','fightCD','twins','spin','spinCD'])p[k]=Math.max(0,p[k]-dt);
   if(!p.poseTime)p.poise=Math.min(100,p.poise+dt*19);
   if(p.stun||p.down){p.dragonUntil=p.redirectUntil=0;if(p===this.user){this.doubleDrive=null;this.runner=false}}
   if(p.guard){
    p.guard+=dt;p.stamina=Math.max(0,p.stamina-dt*15);
    if(!p.stamina||p!==this.user&&p.guard>=(p.guardAI||.4))p.guard=0
   }else if(!p.box&&!p.punch&&p.windup===null&&!p.dash)p.stamina=Math.min(100,p.stamina+dt*23);
   if(p.windup!==null){
    p.windup+=dt;
    if(p.windup>=(p===this.user?.62:.45)){p.windup=null;this.strike(p,true)}
   }
   if(p.punch){
    const a=p.punch,prev=a.t;a.t+=dt;
    if(a.tech)p.angle=a.origin+a.turn*smooth01(a.t/Math.min(.18,a.delay*.67));
    if(a.tech==='frog'||a.tech==='dragon'){
     const frog=a.tech==='frog',at=frog?.24:.04;
     const step=t=>smooth01((t-at)/(a.delay-at));
     const advance=Math.min((step(a.t)-step(prev))*(frog?1.64:.46),Math.max(0,dist(p,this.enemy(p))-.84));
     p.x+=advance*Math.sin(p.angle);p.z+=advance*Math.cos(p.angle)
    }
    if(a.t>=a.delay&&!a.landed){a.landed=true;this.swing(p,a)}
    if(a.t>=a.len){p.punch=null;p.fightCD=0;if(p.queued&&p===this.user&&!p.stun){p.queued=false;this.strike(p)}}
   }
   if(p.cut){
    if(!p.dash||this.owner!==p)p.cut=null;
    else{
     const {x,z,side,len}=p.cut;
     const a=.82*side*Math.cos(Math.PI*(1-p.dash/len));
     p.dx=x*Math.cos(a)-z*Math.sin(a);p.dz=z*Math.cos(a)+x*Math.sin(a)
    }
   }
   if((p.dash&&this.has(p,'wheel')||p.spin)&&!p.spinCD){
    this.swing(p,{heavy:false,chain:1,spin:true});p.spinCD=p.spin?.115:.32
   }
   p.x+=p.pushX*dt;p.z+=p.pushZ*dt;
   p.pushX*=Math.exp(-7*dt);p.pushZ*=Math.exp(-7*dt);
   if(p.jump&&p.jump<=.35&&p.windHold>0){p.jump+=dt;p.windHold=Math.max(0,p.windHold-dt)}
  }
 }
 tick(dt,x=0,z=0){
  if(this.finished)return;
  if(this.slowMotion>0){this.slowMotion-=dt;dt*=.76}
  if(this.dead<=0){
   this.updateLoot(dt);
   if(this.doubleDrive&&this.age>this.doubleDrive.until)this.doubleDrive=null;
   this.combat(dt)
  }
  else for(let p of this.players)p.down=Math.max(0,p.down-dt);
  const shot=this.action;
  if(shot?.rimHeld&&shot.t+dt+(shot.heldBefore||0)>=finishHold)this.chooseFinish(shot,true);
  super.tick(dt,x,z);
  const b=this.buffer;
  if(b){
   const p=this.players[b.player];
   if(this.elapsed>b.until||this.team||this.dead||this.loose||this.finished||p.stun)this.buffer=null;
   else if(this.owner===p&&!p.jump&&!p.dash&&!p.footwork&&!p.punch){
    this.buffer=null;this.replayInput(b)
   }
  }
 }
}
if(typeof module!=='undefined')module.exports={Arena,items,builds,rarity,codex};
