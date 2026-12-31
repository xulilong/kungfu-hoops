'use strict';
// Season content. Public, immutable definitions are separate from the local save.
// Only indices and centimetres are persisted. Keep order stable for existing players.
const Looks=(()=>{
 const faces=['阳光','痞帅','硬朗','棱角','霜须','长脸','宽颌','英气','鹅蛋','高颧','圆脸','心形'];
 const hair=['束带','板寸','偏分','发髻','背头','短碎','马尾','双髻','前刺','纹理烫'];
 const cuts=model=>model>=8?[0,1,2,3,4,5,6,7]:[0,1,2,3,4,5,8,9,6,7];
 const frame=['精瘦','匀称','健壮','厚实'];
 const preset=(model=0,cut=5,height=186,body=1)=>({model,cut,height,body});
 const normal=u=>{
  const pick=(key,lo,hi,fallback)=>Number.isInteger(u?.[key])&&u[key]>=lo&&u[key]<=hi?u[key]:fallback;
  return preset(pick('model',0,11,0),pick('cut',0,u?.model>=8?7:9,u?.model?0:5),pick('height',165,210,186),pick('body',0,3,1))
 };
 const wear=u=>{
  const a=normal(u);
  return {...a,build:[.943,1,1.047,1.1][a.body]*(a.model>=8?.94:1)}
 };
 const rivals=[
  preset(7,0,176,0),preset(4,4,182,1),preset(8,6,174,1),preset(6,1,205,3),
  preset(9,7,183,0),preset(1,5,191,2),preset(3,3,198,2),preset()
 ];
 return {faces,hair,cuts,frame,preset,normal,wear,rivals}
})();
const Road=(()=>{
 const cast=[
  ['阿炳','快腿小子','他喜欢贴边加速。守住篮下，别跟着他跑。','快下','空切更快，接球后突破冷却缩短。','runner',0xd74c23,'09'],
  ['张掌柜','济生堂主','他会等你出拳。引他格挡，再拉开跳投。','听劲','同队格挡消耗减半。','bracer',0x388372,'18'],
  ['白芷','南街神射','她在弧顶等空位。贴近后及时起跳封盖。','落雁','队友拉到外线，接球跳投更准。','ghost',0xf2dfbe,'30'],
  ['铁牛','码头力士','他在篮下很难挡。趁他合球前抢断。','铁壁','队友守住篮下，全队倒地恢复更快。','iron',0xbb3322,'34'],
  ['燕十三','飞檐客','她会提前起跳。吸引封盖，再传到另一边。','踏风','队友向篮下空切，传球后更远起扣。','cloud',0x4555aa,'13'],
  ['冷锋','擂台拳手','他擅长贴身重击。等他出拳，格挡后立刻反抢。','寸劲','全队重拳破势更强。','fist',0x993945,'06'],
  ['金城','卫冕球王','他会换防并提前分球。用传切拉开防线。','双星','传球更快，配合得分额外回气。','bolt',0xe62423,'01'],
  ['我方','初出茅庐','','','','',0xffbe17,'1']
 ].map(([name,title,tip,perk,effect,gift,color,no],id)=>({
  name,title,tip,perk,effect,gift,color,no,
  ...Looks.wear(Looks.rivals[id])
 }));
 // Local captains are not new recruit slots. Their ids sit beyond the original
 // eight save-bound ids. Their tactics reuse the same on-court roles.
 for(const [name,title,no,role,look,tip] of [
  ['伍震','电车厂','21',0,Looks.preset(0,5,181,0),'他出手后就往前跑。守住长传，别跟球扎堆。'],
  ['沈岚','师范附校','08',2,Looks.preset(11,3,185,1),'她接球就投。传球一出手，先封住两翼。'],
  ['石岩','船坞队','35',5,Looks.preset(5,1,198,2),'贴身时别硬运，分给弱侧，再冲篮下。'],
  ['陆钧','铁路队','44',3,Looks.preset(1,4,208,3),'引他离开篮下，再击地传给切入的队友。']
 ])cast.push({id:cast.length,name,title,no,role,tip,color:0xc32625,...Looks.wear(look)});
 const chapters=['两盏灯','请师父出山','南街神射','码头铁牛','第五个名字','夜班替补','三人预赛','全场合练','决赛之夜'];
 const objectives=[
  '组队参加篮球大会，赢奖金给大院装灯。','去济生堂，请张掌柜带队。','去南街找白芷，补上队里的远投。',
  '去码头请铁牛来守篮下。','争取燕十三，凑齐五人首发。','找冷锋当替补，赶上报名。',
  '通过三人半场预赛，拿到正赛门票。','练好攻防转换，准备五人正赛。','赢下大会冠军，兑现给大院装灯的约定。'
 ];
 // No saved copy of the script. The opening always uses the current
 // player's name and the starting style originally chosen on this save.
 function prologue(c){
  const move=['他教的闪身步，成了我过人的第一招。','出拳前先稳住呼吸。罚球时，我也这么做。','学会从脚下发力后，我第一次摸到了篮筐。'];
  return [
   ['我叫'+c.name,'我从小就住在长乐里大院。\n八岁那年，隔壁阿炳把这颗旧球送给了我。'],
   ['跟着掌柜学拳','后来，我给济生堂送药，跟张掌柜学拳。\n'+move[c.root]],
   ['天黑以后','每回送完药，孩子们都得摸黑收球。\n我想给球场装两盏灯，陪他们再打一场。']
  ]
 }
 const places=['长乐里大院','济生堂后院','南街夜市','黄浦码头','振武馆','地下擂台','市立体育馆','市立训练馆','天下篮球大会'];
 const rules={
  final:'全场 · 24 秒进攻',plain:'徒手赛 · 无宝箱',open:'街球夺宝',fast:'快攻 · 9 秒进攻',pair:'接传球得分多 1 分',
  chase:'逆转 · 落后 4 分开局',long:'远投 · 三分变四分',sky:'上篮、扣篮多 1 分',
  rush:'满气开局 · 回气加快',iron:'硬桥 · 双方免疫击倒',last:'决胜 · 双方 15 分开局',
  breakaway:'快攻 6 秒内得分多 1 分',relay:'两次传球后得分多 1 分'
 };
 const missions={
  dunk:['扣篮得分',s=>s.dunks],assist:['传球后得分',s=>s.assists],guard:['盖帽或抢断',s=>s.steals+s.blocks],
  jump:['跳投得分',s=>s.hits-s.dunks-s.layups],arc:['命中三分',s=>s.threes],kung:['连招衔接得分',s=>s.links],
  clean:['不击倒对手',s=>!s.knocks],super:['使出绝技',s=>s.specials],combo:['完成三连击',s=>s.combos],
  pick:['捡到道具',s=>s.loot],lay:['上篮得分',s=>s.layups],relay:['连续两传后得分',s=>s.relays],
  sprint:['6 秒内快攻得分',s=>s.breaks],spread:['三名球员得分',s=>s.contributors>=3]
 };
 // Pregame dialogue sets the challenge. The closing line resolves it and
 // hands a specific job, person or place to the next match.
 const stages=[
 // chapter, title, captain, size, points, time, rule, feat, pregame, aftermath, second, recruit
 [0,'一颗旧球',0,1,5,75,'plain','dunk','天快黑了。老规矩，谁先拿五分谁赢！','球滚到篮架下，阿炳捡到一张招帖。篮球大会的冠军奖金，够装两盏灯。'],
 [0,'两盏灯',0,1,7,80,'open','pick','咱俩组队吧。赢了，院里就能打夜球了！','你和阿炳在招帖上签了名。报名还缺个领队，去请张掌柜吧。',null,0],
 [1,'请师父出山',1,1,7,85,'plain','jump','领队我来当。先让我看看你的球。','张掌柜在报名表上盖了章，约你和阿炳明早来练传球。'],
 [1,'第一堂课',1,2,9,90,'pair','assist','阿炳跑出空位了。现在，传！','你俩都爱往篮下冲。掌柜让你去南街，请个能投远球的帮手。',5],
 [2,'灯笼下的三分',2,1,9,90,'long','arc','想请我入队？先陪我投几球。','白芷解下围裙，要和阿炳搭档，试试你能不能跟上她的快攻。'],
 [2,'九秒快攻',0,2,11,90,'fast','assist','我跟白芷一队。九秒一攻，敢不敢？','白芷指了指街口的擂台。再赢一场，她就跟你们去打大会。',2],
 [2,'南街擂主',2,2,11,100,'open','super','赢了这场，三分线外交给我。','白芷入队了。她给码头的铁牛打了个电话，队里还缺个抢篮板的。',0,2],
 [3,'码头大个子',3,1,11,90,'iron','jump','白芷说你有本事从我手里抢篮板？','船笛响了，铁牛得先卸货。你和白芷留下来帮忙。'],
 [3,'最后一班船',3,2,11,95,'chase','guard','搬完了？让我们四分，接着打！','最后一箱货落了地。铁牛想再看一场，看看你敢不敢冲进篮下。',2],
 [3,'篮下见真章',3,2,13,105,'sky','dunk','打赢我，装灯那天我来扛灯柱。','铁牛按下手印。还差一人凑齐首发，他推荐了振武馆的燕十三。',4,3],
 [4,'檐下飞燕',4,1,11,100,'sky','lay','脚步这么重，哪躲得开我的帽？','燕十三不肯入队。张掌柜赶到武馆，提起了当年那场决赛。'],
 [4,'旧日决赛',1,2,13,110,'iron','assist','那年我硬闯篮下，输了一分。你试试传球。','燕十三认出了师父的旧队友。她想替师父再打一次决赛。',4],
 [4,'第五个名字',4,2,13,110,'rush','super','我想把师父当年输的那一分赢回来。','燕十三签了名，五人首发凑齐。铁牛有夜班，还得找个替补。',3,4],
 [5,'夜班替补',5,1,11,90,'fast','kung','想让我替铁牛出场？先接我一招。','听说你们想给大院装灯，冷锋愣了。他小时候也在那儿摸黑找过球。'],
 [5,'断电前四分',5,2,13,110,'chase','combo','快拉闸了。还差四分，追得上吗？','灯灭了。冷锋把车灯照向篮筐，邀你再打一场。',0],
 [5,'车灯下的约定',5,2,15,120,'open','clean','最后试一场。上了赛场，得护着队友。','冷锋答应替补出场。报名成功，先打三人半场，出线后再打五人全场。',3,5],
 [6,'赛前热身',6,3,11,105,'long','arc','我叫金城。开赛前，陪你们热热身。','卫冕冠军金城提醒你拉开空间。明天的首个对手是电车厂队。'],
 [6,'预赛首轮',8,3,13,110,'pair','assist','两个人夹你，你能找到空位吗？','拿下首轮。再赢师范附校，就能进五人正赛。'],
 [6,'最后一张门票',9,3,15,115,'relay','relay','第一传我盯住了。第二传呢？','你们拿到了正赛门票。只剩三天，张掌柜借了块场地练全场。'],
 [7,'第一次跑全场',1,3,7,95,'plain','assist','往右攻，投完就往左回防！','掌柜一记长传就打穿了防线。明天约船坞队，练四人回防。'],
 [7,'谁来补位',10,4,11,120,'breakaway','sprint','再多一个人，看看谁先跑到那头。','回防跟上了，底角却总漏人。铁路队答应陪练最后一晚。'],
 [7,'底角的空位',11,4,13,125,'relay','relay','底角空了！球再倒一手。','五件球衣摆上长凳。明早交首发名单，第一场又是电车厂队。'],
 [8,'五人正赛',8,5,15,150,'pair','spread','三人赛输给你们，今天五打五再来！','你们闯进八强。铁牛在地上画出了下一场对手船坞队的包夹路线。'],
 [8,'八强突围',10,5,17,160,'iron','guard','热身时让你跑了快攻，今天可没那么容易。','你们冲进四强。隔壁场哨响，沈岚投进压哨球，半决赛再见。'],
 [8,'半决赛十五平',9,5,21,95,'last','guard','十五平。还记得三人赛那一传吗？','决赛前，阿炳把儿时那颗旧球递给你。球场另一头，金城在等你。'],
 [8,'决赛之夜',6,5,21,180,'final','assist','还记得那两盏灯吗？赢了我去帮忙。','你们用奖金买了两盏灯。铁牛扛来灯柱，金城扶稳梯子，阿炳接通了电。']
 ].map(([chapter,title,rival,size,goal,seconds,rule,feat,line,after,second,join],index)=>({
  chapter,title,rival,size,goal,seconds,rule,feat,line,after,second,join,index,
  venue:Math.min(chapter,7),full:chapter>=7,team:size>=3,lesson:chapter===7&&size===3
 }));

 const attrs=[
  ['运球','突破冷却缩短'],['投篮','跳投准度提升'],['扣篮','起扣距离增加'],['传球','传球飞行加快'],['防守','抢断冷却缩短'],['弹跳','延长盖帽滞空'],['速度','跑动速度提升'],
  ['拳法','轻拳破势增强'],['腿法','第三击破势增强'],['轻功','突破消耗降低'],['内力','真气恢复加快'],['格挡','格挡消耗降低'],['身法','变向衔接时间延长'],['抗击打','倒地恢复加快'],
  ['抗干扰','篮下受干扰时更准']
 ];
 const roots=[['突破','运球、速度、身法',[0,6,12]],['投射','投篮、传球、内力',[1,3,10]],['强攻','扣篮、拳法、抗击打',[2,7,13]]];
 const defaultName=look=>look?.model>=8?'阿琳':'阿龙';
 const jerseyNo=n=>n===1?'1':String(n).padStart(2,'0');
 const clean=(v,look)=>Array.from(String(v||'').replace(/[^\u3400-\u9FFFa-zA-Z0-9]/gu,'')).slice(0,6).join('')||defaultName(look);
 const make=(name,num=1,root=0,appearance)=>({name:clean(name,appearance),num,root,look:Looks.normal(appearance),xp:0,rank:0,season:1,
  stats:attrs.map(()=>0),school:-1,learned:[],color:0,wear:-1,buddy:-1,crew:[],bonds:Array(8).fill(0),
  runs:stages.map(()=>({games:0,stars:0,best:null})),wins:0,played:0,history:[],training:0});
 const level=c=>1+Math.floor(c.xp/100),points=c=>2*(level(c)-1)-c.stats.reduce((a,b)=>a+b,0);
 const stars=c=>c.runs.reduce((sum,r)=>sum+r.stars,0);
 const badges=c=>c.history.length?'天下球王':c.rank>=stages.length?'天下球王':c.rank>=16?'全城名将':c.rank>=10?'武馆高手':c.rank>=4?'街头新锐':'无名小卒';
 const stat=(c,i)=>(c.stats[i]??0)+(roots[c.root][2].includes(i)?1:0);
 const saved='kungfu.changle.career.3';
 const integer=(value,min=0,max=1e7)=>Number.isInteger(value)&&value>=min&&value<=max;
 const valid=c=>c&&[c.stats,c.runs,c.learned,c.crew,c.bonds,c.history].every(Array.isArray)
  &&integer(c.rank,0,c.runs.length)&&integer(c.root,0,2)&&integer(c.num,0,99)&&integer(c.color,0,3)
  &&integer(c.season,1)&&integer(c.training,0,3)&&integer(c.xp)&&integer(c.played)&&integer(c.wins,0,c.played)
  &&c.history.every(h=>h&&integer(h.season,1)&&integer(h.stars,0,3*stages.length))
  &&integer(c.buddy,-1,6)&&integer(c.wear,-1,6)&&integer(c.school,-1,2)
  &&[20,stages.length].includes(c.runs.length)&&c.runs.every(r=>r&&integer(r.games)&&integer(r.stars,0,3)&&(!r.stars||Array.isArray(r.best)&&r.best.length===2&&r.best.every(n=>integer(n))))
  &&[14,attrs.length].includes(c.stats.length)&&c.stats.every(n=>integer(n,0,5))&&c.bonds.length===8&&c.bonds.every(n=>integer(n))
  &&c.crew.every(n=>integer(n,0,6))&&c.learned.every(n=>integer(n,0,2));
 function sign(c,id){
  if(id==null||c.crew.includes(id))return false;
  c.crew.push(id);if(c.buddy<0)c.buddy=id;return true
 }
 // The original final keeps its record and its winning lineup. Completed
 // seasons can revisit the six unplayed games without having to reclaim a title.
 function upgrade(c){
  // Append only. Keep the 14 existing attribute indices and all spent points.
  if(c.stats.length===14)c.stats.push(0);
  if(c.runs.length===20){
   const final=c.runs.pop();
   c.runs.push(...make().runs.slice(19,-1),final);
   if(c.rank===20)c.rank=stages.length;
   for(const s of stages)if(s.join!=null&&c.runs[s.index].stars)sign(c,s.join)
  }
  return c
 }
 function load(store){
  for(const key of [saved,saved+'.bak']){
   try{const c=JSON.parse(store.getItem(key));if(valid(c)){c.look=Looks.normal(c.look);c.name=clean(c.name,c.look);return upgrade(c)}}catch{}
  }
  return null
 }
 function save(c,store){
  try{
   if(!valid(c))return false;
   const old=store.getItem(saved);
   if(old){try{if(valid(JSON.parse(old)))store.setItem(saved+'.bak',old)}catch{}}
   store.setItem(saved,JSON.stringify(c));return true
  }catch{return false}
 }
 function train(c,i){
  if(!attrs[i]||points(c)<=0||c.stats[i]>=5)return false;
  c.stats[i]=(c.stats[i]||0)+1;return true
 }
 const allowance=c=>+(c.rank>=3)+ +(c.rank>=8)+ +(c.rank>=13);
 function learn(c,i){
  if(!schools[i])return false;
  if(!c.learned.includes(i)){
   if(c.learned.length>=allowance(c)&&!c.history.length)return false;
   c.learned.push(i)
  }
  c.school=i;return true
 }
 const eligible=(c,i)=>i!==1&&i<7&&cast[i]&&stages.some(s=>s.rival===i&&(s.index>0||i!==0)&&(c.runs[s.index].stars||c.history.length));
 function recruit(c,i){
  if(!eligible(c,i))return false;
  if(!c.crew.includes(i))c.crew.push(i);
  c.buddy=i;return true
 }
 const gift=(c,i)=>cast[i]&&i<7&&(c.history.length||stages.some(s=>s.rival===i&&c.runs[s.index].stars));
 const resolveMate=(c,s)=>[c.buddy,...c.crew].find(n=>n>=0&&n!==s.rival)??-1;
 function settle(c,m){
  if(m.reward||!m.finished)return m.reward;
  const s=m.stage,r=c.runs[s.index],won=m.score[0]>m.score[1],first=won&&!r.stars,story=s.index===c.rank;
  const feat=!!missions[s.feat][1](m.stats),margin=m.score[0]-m.score[1];
  const rating=won?1+(+feat)+(margin>=4?1:0):0;
  const extra=Math.max(0,rating-r.stars),old=level(c);
  const xp=(first?100:won?15:story&&r.games<3?25:0)+extra*15;
  c.xp+=xp;c.played++;r.games++;
  if(won){
   c.wins++;if(story)c.rank++;
   if(!r.best||margin>r.best[0]-r.best[1])r.best=m.score.slice();
   r.stars=Math.max(r.stars,rating);
   if(s.team){
    if(story&&s.index===stages.length-1)c.titleFive=m.five.slice();
    for(const id of m.five)if(id>=0)c.bonds[id]++
   }else if(m.partner>=0)c.bonds[m.partner]++;
  }
  const joined=first&&sign(c,s.join);
  return m.reward={won,xp,first,feat,rating,extra,joined,up:level(c)-old,complete:won&&story&&c.rank===stages.length}
 }
 function next(c){
  if(c.rank!==stages.length)return false;
  c.history.push({stars:stars(c),season:c.season});c.season++;c.rank=0;c.runs=make().runs;return true
 }
 return {cast,stages,chapters,objectives,prologue,places,rules,missions,attrs,roots,defaultName,jerseyNo,clean,make,valid,load,save,level,points,stat,train,allowance,learn,recruit,eligible,gift,resolveMate,stars,badges,settle,next}
})();

const teamColors=[0xffbe17,0xf4ead2,0x62e0b9,0xf58a40];
function outfit(c){
 return {name:c.name,no:Road.jerseyNo(c.num),color:teamColors[c.color],...Looks.wear(c.look)}
}
// Only idle footwork, breathing and the normal dribble advance here.
// This court never ticks the match clock, simulates a steal or awards XP.
class Warmup extends Arena{
 constructor(player,page,id,venue){
  super(1,0,false);
  this.walkOn=page;this.venue=venue;this.drops=[];
  this.uniform=[outfit(player),Road.cast[id]];
  this.focus=id!==7?1:0;
  this.own(this.players[this.focus]);
  Object.assign(this.owner,{x:-1.69,z:4.3,angle:this.focus?.61:Math.PI-.21});
  if(page==='lobby'){
   Object.assign(this.owner,{x:-1.84,z:6.25,angle:.19,beat:.47});
   if(player.wear>=0&&Road.gift(player,player.wear))this.take(this.user,Road.cast[player.wear].gift,true)
  }
  if(page==='archive'||page==='seasonEnd'&&!this.focus){
   this.owner.angle=-.21
  }
  if(page==='fitting'){
   this.portrait=true;this.zoom=true;this.owner.angle=-.05
  }
  this.yaw=this.owner.angle;
  this.hand()
 }
 warm(dt){
  this.elapsed+=dt;
  this.owner.angle=this.yaw+.038*Math.sin(this.elapsed*1.83);
  if(this.portrait)return;
  while(dt>0){
   const step=Math.min(dt,1/120);
   this.dribble(this.owner,step);dt-=step
  }
  this.hand()
 }
}
// The captain plays for the visitors even after a rematch. Negative ids are distinct reserves.
const Cup=(()=>{
 const available=[0,2,3,4,5];
 const roles=['快攻','习武','远投','护筐','空切','破防','控场'];
 function lineup(c,size=5){
  const ids=[];
  for(const id of [...(Array.isArray(c.starters)?c.starters:[]),c.buddy,...available]){
   if(available.includes(id)&&c.crew.includes(id)&&!ids.includes(id))ids.push(id)
  }
  while(ids.length<4)ids.push(-1-ids.length);
  return ids.slice(0,size-1)
 }
 const player=(name,no,look)=>({name,no,...Looks.wear(look)});
 const bench=[
  player('阿全','23',Looks.preset(1,1,179,1)),player('小梅','12',Looks.preset(10,6,178,1)),
  player('大勇','27',Looks.preset(5,2,192,2)),player('老周','40',Looks.preset(4,5,203,3))
 ];
 // Opposing squads keep their names and shirts from qualifiers to knockouts.
 const squads={
  1:['小顺','阿英','喜子','常安'],6:['严飞','江月','高远','陈岳'],
  8:['小唐','季秋','冯成','阿福'],9:['桐子','文秀','徐敏','小艾'],
  10:['阿泉','苏荷','大刘','东升'],11:['小钟','余清','刚子','大梁']
 };
 function opponents(stage){
  const id=stage.rival,cap=Road.cast[id],offset=Object.keys(squads).indexOf(String(id));
  const roles=[0,2,5,3],nums=['03','16','32','55'];
  const roster=squads[id].slice(0,stage.size-1).map((name,i)=>{
   const face=id===9?[10,8,9,11][i]:[0,10,7,6][i];
   const hair=id===9?[2,3,0,6][i]:[(offset+1)%6,offset%2?6:7,(offset+3)%6,1][i];
   const look=Looks.preset(face,hair,[177,184,192,204][i]+offset-2,i);
   return {...player(name,nums[i],look),role:roles[i]}
  });
  return [cap,...roster]
 }
 const member=id=>id>=0?Road.cast[id]:bench[-id-1];
 function shirts(c,ids){
  const used=new Set();
  return [outfit(c),...ids.map(member)].map(u=>{
   let no=u.no;
   while(used.has(+no))no=String((+no+1)%100).padStart(2,'0');
   used.add(+no);return {...u,no,color:0xffbe17}
  })
 }
 return {lineup,available,roles,member,opponents,shirts}
})();

// Five teammates stand for the lineup and the cup photo. Never advance the live game.
class TeamPhoto extends Arena{
 constructor(c,page,seat,stage){
  super(3,0,false);
  this.walkOn=page;this.venue=stage?.venue??7;this.photo=this.portrait=true;this.drops=[];
  this.players.length=stage?.size??5;this.owner=null;this.focus=0;
  const victory=page==='champion';
  const ids=victory&&Array.isArray(c.titleFive)&&c.titleFive.length===4&&c.titleFive.every((id,i)=>Number.isInteger(id)&&(id===-1-i||Cup.available.includes(id)))?c.titleFive:Cup.lineup(c,this.players.length);
  this.uniform=Cup.shirts(c,ids);
  this.players.forEach((p,i)=>{
   const slot=this.players.length===5?[0,-2,-1,1,2][i]:this.players.length===4?[-.5,-1.5,.5,1.5][i]:[0,-1,1][i];
   const side=Math.sign(slot),outer=Math.abs(slot)>1;
   const featured=!victory&&i===seat+1;
   Object.assign(p,{team:0,angle:-side*(outer?.34:.21)-.055,x:-2.42+slot*(this.players.length<5?.74:.64),
    z:4.46-(outer?.79:i?.37:0)+(featured?.32:0),phase:i*1.25})
  })
 }
 warm(dt){this.elapsed+=dt}
}

// Each style has a real three-hit string, a charged move and an independent
// recovery timer. A form also drives the wrist, hip and ankle tracks in view.js.
const Arts=(()=>{
 // name, contact delay, total duration, bare reach, poise damage, impulse
 const forms={
  jab:['直拳',.082,.252,1.52,.91,.83], hook:['摆拳',.107,.312,1.54,1.05,1.25],
  palm:['推掌',.114,.328,1.63,.92,1.55],circle:['云手',.133,.352,1.64,.96,1.24],
  double:['双推掌',.156,.417,1.75,1.08,1.34],elbow:['顶肘',.091,.287,1.33,1.29,1.04],
  shoulder:['靠肩',.161,.44,1.48,1.21,1.62],upper:['冲天拳',.122,.32,1.46,1.09,1.18],
  sweep:['低扫',.122,.33,1.85,.93,.89],knee:['提膝',.105,.284,1.34,1.15,1.03],
  kick:['正蹬',.147,.412,1.93,1,1.17],round:['鞭腿',.173,.463,1.98,1.04,1.08],
  spin:['回旋踢',.239,.54,2.06,1.04,1.14],chop:['劈掌',.124,.313,1.57,1.02,1.03],
  vault:['飞膝',.206,.49,1.77,.96,.97],stomp:['震脚',.226,.55,1.92,.91,1.15],
  feint:['虚步',.128,.29,1.52,.68,.83],fake:['托球',.221,.428,1.74,.5,.67]
 };
 const styles=[
  ['穿花步','sweep knee kick','feint',5,'虚晃让开正面，绕过防守人。'],
  ['听劲','circle palm double','circle',7,'开掌化拳，贴身借力夺球。'],
  ['鹤点头','palm chop round','fake',7,'托球骗跳，后撤一步投篮。'],
  ['铁山靠','hook elbow shoulder','shoulder',8,'沉肩向前顶开防守，清出篮下。'],
  ['燕返','knee kick spin','vault',7,'腾身飞膝，两秒内可以更远起扣。'],
  ['寸劲','jab hook elbow','jab',7,'近身连出三记短拳，迅速破势。'],
  ['双星','palm elbow spin','palm',8,'推开盯防，传给空位队友并加快回传。'],
  null,
  ['截地腿','jab sweep kick','sweep',7,'扫断地面运球，跳起可以避开。'],
  ['拂云手','chop upper palm','chop',7,'起跳拦截出手，近身挑掉对手手里的球。'],
  ['旋风腿','elbow round spin','spin',9,'回身扫开四周的包夹。'],
  ['千斤坠','shoulder knee stomp','stomp',9,'震脚定身，震退周围贴防者。'],
  ['游龙步','jab sweep round','round',6,'鞭腿命中后，斜切一步抢身位。'],
  ['摘星掌','circle chop upper','upper',7,'挑开对手后撤，接跳投时起跳更高。'],
  ['开山掌','palm shoulder double','double',8,'双掌直推，破开正面防线。']
 ].map((row,id)=>{
  if(!row)return null;
  const [name,sequence,special,cd,desc]=row,chain=sequence.split(' ');
  return {id,name,chain,special,cd,desc,steps:chain.map(k=>forms[k][0]).join(' · ')}
 });
 const label=id=>id>=12?Road.roots[id-12][0]:Road.cast[id]?.name;
 const ids=styles.filter(Boolean).map(s=>s.id);
 function set(m,p,id){
  p.art=styles[id]||null;p.readyAt=0;p.listenUntil=0;p.riseUntil=0;p.reachUntil=0;p.anchorUntil=0;p.passUntil=0
 }
 function prepare(m,p,a){
  const art=p.art;
  if(!art||!a)return;
  const charged=a.heavy&&p.readyAt<=m.age;
  const key=charged?art.special:a.heavy?art.chain[2]:art.chain[a.chain-1];
  const [name,delay,len,reach,power,force]=forms[key];
  const rate=(m.has(p,'nunchuck')&&!a.heavy?.82:1)*(a.heavy&&!charged?1.14:1);
  Object.assign(a,{form:key,moveName:charged?art.name:name,skill:charged?art.id:null,
   delay:delay*rate,len:len*rate,reach,force,power,wide:charged&&[10,11].includes(art.id)});
  if(charged){
   p.readyAt=m.age+art.cd;
   const id=art.id;
   if(id===5){a.delay=.078;a.len=.489;a.power=.36;a.force=.15;a.burst=1}
   if(id===3){p.pushX+=Math.sin(p.angle)*5.2;p.pushZ+=Math.cos(p.angle)*5.2}
   if(id===11)p.anchorUntil=m.age+1.55;
   if(id===1)p.listenUntil=m.age+.53;
   if(id===4||id===9){p.jump=.68;p.windHold=id===9?.18:0}
   if(id===4){p.reachUntil=m.age+2.45;p.pushX+=Math.sin(p.angle)*5;p.pushZ+=Math.cos(p.angle)*5}
   if(id===13)p.riseUntil=m.age+2;
   if(id===2||id===0)a.power=0;
   if(id===14)a.power=1.34;
   if(id===1||id===6||id===9)a.power=.65;
   if(id===4)a.power=.75;
   if(id===0||id===2||id===5||id===6)a.force=.31;
   if(!p.team||p.i===1||dist(m.user,p)<2.6)m.say((m.uniform?.[p.i]?.name||['龙','虎','云','雷'][p.i])+' · '+art.name,'dash')
  }
  p.fightCD=a.len
 }
 function impact(m,p,a,landed){
  const id=a.skill;
  if(id==null||p.stun||p.down||p.punch!==a)return;
  const q=m.enemy(p),gap=dist(p,q),k=Math.sin(p.angle),z=Math.cos(p.angle);
  if(id===0||id===12&&landed){
   const side=p.x>4?-1:p.x<-4?1:q.x>=p.x?-1:1;
   const angle=Math.atan2(-p.x,(p.rimZ||0)-p.z);
   p.dx=Math.sin(angle);p.dz=Math.cos(angle);
   if(m.owner!==p){p.dx=k;p.dz=z}
   p.drive=.52;p.dash=id===0?.296:.204;
   p.cut={x:p.dx,z:p.dz,side,len:p.dash};p.cd=.52;
   p.inv=Math.max(p.inv,.18)
  }
  if(id===2||id===13){
   p.pushX-=k*(id===2?10:7);p.pushZ-=z*(id===2?10:7);
   if(id===2&&m.owner===p&&gap<2.31&&!q.jump&&!q.down&&!q.guard&&!q.shoot&&!q.stun&&!q.punch){
    q.jump=.68;q.cd=.75
   }
  }
  if(id===6&&m.owner===p&&m.size>1){
   const mate=m.mate(p);
   if(mate&&!mate.stun&&!mate.down&&!mate.shoot){
    m.throwTo(p);
    if(m.fly?.type==='pass'){m.boostPass(.67);mate.passUntil=m.age+2.8;p.fightCD=.36}
   }
  }
 }
 return {ids,styles,label,forms,set,prepare,impact}
})();


class MartialGame extends Arena{
 strike(p,heavy=false){
  const prev=p.punch;
  super.strike(p,heavy);
  if(p.punch&&prev!==p.punch)Arts.prepare(this,p,p.punch)
 }
 range(p){
  const reach=p.punch?.reach;
  if(!reach)return super.range(p);
  return super.range(p)>1.68?Math.max(reach,super.range(p)):reach
 }
 tryStyle(p){
  if(!p.art||!p.team||p.readyAt>this.age||p.stamina<32||p.windup!==null||p.punch||p.stun||p.jump||p.guard||p.dash||p.shoot||p.fightCD||p.waitAI||this.dead||this.fly||this.action||this.grace>.1)return false;
  if(p!==this.owner&&p!==this.enemy(this.owner||this.user))return false;
  const d=dist(p,this.enemy(p)),id=p.art.id;
  const max=id===2||id===6?2.3:id===3||id===4?2.02:id===5?1.54:1.81;
  if(d>max||this.stage?.lesson||this.stage?.index===0&&this.age<3)return false;
  if((id===2||id===6||id===0)&&this.owner!==p||id===8&&this.owner===p)return false;
  p.windup=.16;p.waitAI=1.28;
  return true
 }


 hit(p,q,a){
  const owner=this.owner===q;
  if(q.listenUntil>this.age&&!q.stun&&!q.down&&!q.shoot){
   q.listenUntil=0;p.punch=p.windup=null;p.stun=.42;this.spark(q,'parry');
   if(this.owner===p&&!this.action)this.steal(q,true);
   this.say('听劲 · 借力反抢','parry');return false
  }
  if((a.form==='sweep'||a.form==='stomp')&&q.jump)return false;
  const ok=super.hit(p,q,a);
  if(ok&&owner&&this.owner===q&&!this.action){
   if(a.skill===1||a.skill===8)this.steal(p,true);
   if(a.skill===9)this.rebound((q.x-p.x)*1.85,(q.z-p.z)*1.85,2.8)
  }
  if(ok&&q.anchorUntil>this.age)q.pushX=q.pushZ=0;
  if(ok&&a.form==='circle'&&!q.down){const x=q.pushX;q.pushX=-q.pushZ;q.pushZ=x}
  if(this.stage&&ok&&!p.team&&q.team){
   this.pressure=Math.min(6,this.pressure+(owner?1:.5));
   if(!q.down&&this.stage.index>0&&a.chain===1){
    q.parryAt=this.age+.19;
    q.intent=Math.random()<(.14+.33*this.tier+this.pressure*.052)*(1-this.assist*.12)
   }
  }
  return ok
 }
 swing(p,a){
  if(this.rule==='plain')this.nextScroll=[Infinity,Infinity];
  const landed=super.swing(p,a);
  Arts.impact(this,p,a,landed);
  if(a.skill===5&&p.punch===a&&a.burst<3&&!p.stun){
   a.burst++;a.t=0;a.landed=false;a.form=a.burst===2?'hook':'elbow';
   a.delay=a.burst===2?.089:.112;a.len=a.burst===2?.155:.278;
   a.power=a.burst===2?.36:.67;a.force=a.burst===2?.135:.91;
   p.fightCD=a.len
  }
  if(a.skill!=null&&p.punch===a&&(!p.team||p.i===1||dist(this.user,p)<2.6))this.say((this.uniform?.[p.i]?.name||['龙','虎','云','雷'][p.i])+' · '+p.art.name,'punch');
  if(p.opening>this.age&&p===this.user)p.opening+=.032*(this.skills?.[12]||0)
 }
 // Leave a beat after impact for a block or a sidestep. Only follow a
 // confirmed light attack, and never pursue a player who has passed the ball.
 followCombo(p){
  if(!p.team||!p.art||!p.combo||p.combo>=3||p.punch||p.fightCD||p.stun||p.guard||
     p.windup!==null||p.jump||p.dash||p.shoot||p.stamina<16||this.stage?.lesson||
     this.action||this.fly||!this.owner||this.dead)return false;
  const gap=this.elapsed-p.lastHit;
  if(gap<.32||gap>.72||this.stage?.index<3&&p.combo===2)return false;
  const q=this.enemy(p);
  if(q.down||q.inv||q.dash||q!==this.owner&&p!==this.owner)return false;
  const reach=Arts.forms[p.art.chain[p.combo]][3];
  if(dist(p,q)>reach-.02)return false;
  this.strike(p);return !!p.punch
 }
 ai(p,dt){
  if(!this.stage&&(this.tryKung(p)||this.followCombo(p)||this.tryStyle(p)))return [0,0];
  return super.ai(p,dt)
 }
}

class QuickGame extends MartialGame{
 constructor(size,school,hard,emit,trial,root=0){
  super(size,school,hard,emit,trial);
  const ids=[12+root,5,root===1?2:13,3];
  for(const p of this.players)Arts.set(this,p,ids[p.i])
 }
}

// Shared passing, defense and full-court rules. Only story games expose a stage to the save and results code.
class CourtGame extends MartialGame{
 formTeam(c){
  this.five=Cup.lineup(c,this.size);
  this.bonds=c.bonds.slice();this.scorers=Array(this.players.length).fill(0);
  this.drops=[];this.nextSupply=8;this.passes=0;
  const home=Cup.shirts(c,this.five),away=Cup.opponents(this.fixture);
  for(let i=0;i<this.size;i++){
   this.uniform[i*2]=home[i];
   if(i)this.players[i*2].styleId=this.five[i-1];
   this.uniform[i*2+1]={...away[i],club:this.fixture.rival===6?'金城队':this.fixture.rival===1?'济生堂':away[0].title,color:0xc32625};
   this.foes[i*2+1]=away[i].role??away[i].id;this.players[i*2+1].styleId=this.foes[i*2+1]
  }
  if(this.rule!=='plain')this.spawn(-4.9,this.full?COURT_SPAN*.5:4.12,'chest',2)
 }
 inbound(team,opening){
  if(!this.full){
   for(const p of this.players){
    const off=p.team===team,lane=p.i>>1;
    Object.assign(p,{x:[0,-4.35,4.35][lane]*(off?1:.77),z:(lane?4.05:6.52)-(off?0:1.67),angle:off?Math.PI:0})
   }
   this.user=this.players[0];this.clock=14;this.grace=.82;this.passes=0;this.hand();return
  }
  // A half-court check opens the game. After a basket restart at the conceding baseline.
  const start=opening?COURT_SPAN*.5+.62:COURT_SPAN-.54;
  for(const p of this.players){
   const off=team===p.team,lane=p.i>>1;
   const x=[.1,-4.87,4.8,-2.52,2.62][lane];
   const lead=[0,3.56,2.9,6.79,7.73][lane];
   const z=start-lead-(off?0:opening?1.83:lane?5.73:4.9);
   Object.assign(p,{x:x*(off?1:.85),z:team?COURT_SPAN-z:z,angle:off!==!!team?Math.PI:0})
  }
  this.user=this.players[0];this.clock=24;this.grace=1;this.passes=0;this.hand()
 }
 mate(p){
  if(!this.fixture?.team)return super.mate(p);
  const def=!p.team&&(this.team||this.loose);
  const ref=this.owner||this.ball;
  const a=!p.team&&this.aimPass,n=a?Math.hypot(a.x,a.z):0;
  let best=null,top=-Infinity;
  for(const q of this.players){
   if(q===p||p.team!==q.team)continue;
   const gap=dist(q,p)||.01,progress=(this.full&&p.team?1:-1)*(q.z-p.z);
   const lane=n>.24?((q.x-p.x)*a.x+(q.z-p.z)*a.z)/(gap*n):0;
   let grade;
   if(def)grade=n>.24?lane*25-gap*.16:-dist(q,ref)+(q.z>=ref.z?1:0);
   else{
    const space=Math.min(3.6,dist(q,this.enemy(q)));
    grade=n>.24?lane*30-gap*.13+space*.16:
     space*1.13+progress*.42-Math.max(0,gap-10)*.48+(rimDistance(q)<2.3?.85:0);
    if(q.styleId===2&&rimDistance(q)>=6.25&&space>1.5)grade+=.58
   }
   if(q.down||q.stun||q.shoot)grade-=100;
   if(grade>top){best=q;top=grade}
  }
  return best
 }
 cupAI(p,dt){
  if(p.stun||p.shoot||p.punch||p.guard||p.windup!==null||p.dash)return [0,0];
  const o=this.owner,b=this.ball,t=this.team,front=z=>this.full&&t?COURT_SPAN-z:z;
  const toward=(x,z,v)=>{let dx=x-p.x,dz=z-p.z,r=Math.max(.5,Math.hypot(dx,dz));return [dx*v/r,dz*v/r]};
  const role=p.styleId,slot=p.i>>1,side=slot%2?-1:1;
  const pace=(p.team?4.32+(this.fixture.quick?(this.hard?.24:-.27):0)-this.assist*.11-(this.fixture.chapter===7?.62:this.fixture.chapter===6?.36:0):4.92)+(role===0?.54:role===3?-.15:0);
  const depth=front(p.z),ballDepth=front((o||b).z);
  if(this.loose){
   const spot=this.chaseBoard(p);
   const nearer=this.players.filter(a=>a.team===p.team&&dist(a,b)<dist(p,b)).length;
   if(nearer<2)return toward(spot.x,spot.z,pace);
   return toward(side*(slot<3?4.3:2.1),front(Math.max(1.4,ballDepth+(p.team===t?2:-2))),pace)
  }
  if(o===p){
   this.aiTime+=dt;
   const q=this.enemy(p),gap=dist(q,p),d=rimDistance(p),ready=!p.jump&&!this.action;
   if(ready){
    // Give a first-time full-court player time to read the change of ends.
    if(this.fixture.lesson&&this.aiTime<1.15&&this.clock>3)return toward(p.x,front(Math.max(depth-.33,2.2)),2.25);
    if(this.clock<1.05||d<1.76||d<7.1&&gap>1.86&&(role===2||role===6)&&this.aiTime>.45||d<5.4&&this.aiTime>2.35){
     this.shoot(p,false,.59+Math.random()*.22);return [0,0]
    }
    if(this.aiTime>.52&&this.passes<3&&this.clock>3.1&&(gap<1.91||depth>11)){
     const mate=this.mate(p);
     if(mate&&!mate.stun&&!mate.down&&!mate.shoot&&front(mate.z)<depth+(gap<1.45?2:-3.4)&&dist(mate,this.enemy(mate))>.92){
      this.throwTo(p);return [0,0]
     }
    }
    if(gap<1.61&&d>2.3&&!p.cd&&this.grace<=0){
     p.dash=.18;p.cd=1.63;p.dx=p.x>4?-1:p.x<-4?1:q.x>p.x?-1:1;p.dx*=.68;p.dz=this.full?.73:-.73;return [0,0]
    }
    if(!p.dash&&gap<1.36&&!p.waitAI&&p.stamina>30&&!p.fightCD&&!this.action){
     p.waitAI=2;this.strike(p);return [0,0]
    }
   }
   return toward(cap(Math.sin(this.age*1.7)*1.65,-d*.42,d*.42),front(.65),pace)
  }
  if(this.fly?.target===p)return [0,0];
  const fired=!!(this.action||this.fly?.type==='shot');
  if(p.team===t){
   // Five different lanes: point, two wings, a cutter and a low-post target.
   const lead=role===0?9:role===4?7.2:slot>=3?5.7:3.6;
   let x=[0,-5.68,5.62,-2.36,2.47][slot];
   let z=[7.12,3.86,4.1,1.22,2.37][slot];
   if(role===2){x=side*5.58;z=4.08}
   if(role===3){x=side*1.65;z=1.48}
   if((role===0||role===4)&&ballDepth<8.6){
    const cut=.5+.5*Math.sin(this.age*2.2+slot);
    x=side*(1.14+cut*3.12);z=1.23+cut*3.49
   }
   if(role===5&&!fired&&ballDepth<7&&ballDepth>2.3){
    x=cap(b.x+side*1.25,-5.8,5.8);z=ballDepth-.8;
    const defender=this.enemy(p);
    if(dist(p,defender)<1.32&&!p.waitAI&&!p.fightCD&&p.stamina>35&&!defender.inv){
     p.waitAI=2.65;this.strike(p,true);return [0,0]
    }
   }
   if(fired&&slot>=3){x=side*1.37;z=1}
   if(ballDepth<8&&Math.abs(x-b.x)<1.8&&Math.abs(z-ballDepth)<2.22){x=x>0?x-2.76:x+2.76;z+=1.5}
   return toward(x,front(Math.max(z,ballDepth-lead)),pace)
  }
  // Match up in transition. The closest unoccupied help defender protects the lane.
  const mark=this.assignment(p),d=Math.hypot(mark.x,front(mark.z))||.1;
  const lead=cap((d-3)*.24,.83,4.65);
  let x=mark.x*(1-lead/d),z=Math.max(.55,front(mark.z)-lead);
  if(o){
   const gap=dist(o,p),near=dist(this.enemy(o),o);
   if(mark===o||near>1.78&&gap<=near+.1||role===3&&ballDepth<3.18){
    x=o.x*.89;z=Math.max(.46,ballDepth-(gap<2?.79:1.45));
    if(!this.fixture.lesson&&gap<1.5&&!p.jump&&!p.cd&&!this.action&&this.grace<=0&&Math.random()<dt*.56){
     this.steal(p,false);return [0,0]
    }
    if(!this.fixture.lesson&&gap<1.48&&!p.jump&&!fired&&!p.waitAI&&!p.fightCD&&!o.inv&&p.stamina>22){
     p.waitAI=1.7+Math.random()*1.4;
     if(Math.random()<.48){this.strike(p);return [0,0]}
    }
    if(this.action&&gap<1.7&&!p.jump&&!p.cd&&Math.random()<dt*1.46){p.jump=.66;p.cd=1.32}
   }else if(role===3&&ballDepth<9){x=cap(x,-2,2);z=Math.min(z,2.46)}
  }
  if(fired&&slot>=3){x=side*1.19;z=1.51}
  return toward(x,front(z),pace+(depth>ballDepth+1?.83:0))
 }

 constructor(c,s,emit,trial=-1){
  const index=s.index;
  super(s.size,Math.max(0,c.school),s.quick?s.hard:index>=10||c.season>1,emit);
  this.fixture=s;
  if(!s.quick)this.stage=s;
  this.goal=s.goal;this.time=s.seconds;this.rule=s.rule;this.venue=s.venue;
  // A three-player lineup plays on both layouts. Set the floor independently
  // of roster size before the first handoff, including the visitors' target.
  if(s.full&&!this.full){
   this.full=true;this.endZ=COURT_SPAN+1.16;
   for(const p of this.players)p.rimZ=p.team?COURT_SPAN:0
  }
  this.practice=trial;this.season=c.season;this.apprentice=c.school<0;
  this.partner=s.size===2?Road.resolveMate(c,s):-1;
  this.friend=this.partner<0?0:Math.min(3,Math.floor(c.bonds[this.partner]/2));
  this.skills=Road.attrs.map((_,i)=>Road.stat(c,i));
  this.foes=[-1,s.rival,-1,s.second===this.partner?[5,3,4,0].find(id=>id!==s.rival&&id!==this.partner):s.second];
  this.uniform=[outfit(c),Road.cast[s.rival],Road.cast[this.partner]||{name:'街坊',no:'23',...Looks.wear(Looks.preset(10,2,178,2))},Road.cast[this.foes[3]]];
  if(s.team)this.formTeam(c);
  else if(s.size===2){
   const ally=this.uniform[2],no=ally.no===this.uniform[0].no?(ally.no==='23'?'08':'23'):ally.no;
   this.uniform[2]={...ally,no,color:0x5dd9ff}
  }
  for(const p of this.players){
   const id=!p.i?12+c.root:p.team?(p.i===1?s.rival:this.foes[p.i]):s.team?this.five[p.i/2-1]:this.partner;
   let style=id<0?[0,2,5,3][-id-1]:id;
   if(p.i>=2&&(id<0||p.team)&&this.players.some(q=>q.i<p.i&&q.team===p.team&&q.art?.id===style)){
    style=[4,3,5,0,2,1,8].find(n=>!this.players.some(q=>q.i<p.i&&q.team===p.team&&q.art?.id===n))
   }
   Arts.set(this,p,style)
  }
  this.passUntil=this.linkUntil=-1;this.pressure=0;
  this.tier=s.quick?(s.hard?.89:.23):Math.min(1,(index+Math.min(c.season-1,3)*4)/(Road.stages.length-1));
  this.assist=s.quick?(s.hard?0:2):Math.min(3,c.runs[index].stars?0:c.runs[index].games);
  Object.assign(this.stats,{assists:0,threes:0,links:0,specials:0,relays:0,breaks:0,contributors:0});
  if(this.rule==='last')this.score=[15,15];
  if(this.rule==='chase')this.score[1]=4;
  this.energy=s.quick?60:this.apprentice?0:this.rule==='rush'?100:Math.min(100,60+this.assist*12);
  if(trial>=0){
   for(const item of builds[trial][1])this.take(this.user,item,true);
   this.energy=100
  }
  if(this.rule==='plain')this.drops=[];
  else if(c.wear>=0&&Road.gift(c,c.wear))this.take(this.user,Road.cast[c.wear].gift,true);
  this.setup()
  if(this.fixture.team)this.inbound(0,true)
 }
 setup(){
  if(this.rule==='fast')this.clock=9;
  for(const p of this.players){
   p.listenUntil=p.riseUntil=p.reachUntil=p.anchorUntil=p.passUntil=0;p.dodgeAfter=0;p.readAfter=0;p.parryAt=0;p.intent=false;
   if(!p.team)p.waitAI=1.34;
   else p.waitAI=.97-this.tier*.4+Math.random()*.45
  }
  this.passUntil=this.linkUntil=-1
 }
 reset(team){
  super.reset(team);
  if(this.fixture){this.setup();if(this.fixture.team)this.inbound(team,false)}
 }
 own(p){
  const turnover=this.team!==p.team;
  const from=this.fly?.type==='pass'&&this.fly.target===p;
  super.own(p);
  if(!this.fixture)return;
  if(this.rule==='fast')this.clock=9;
  if(this.fixture.team){
   this.clock=this.full?24:14;
   if(!from)this.passes=0;
   if(turnover&&p.team&&!this.dead){
    this.grace=.63
   }
  }
  this.passUntil=from?this.age+2.4:-1;
  if(p.team)this.linkUntil=-1;
  if(from&&(this.fixture.team?this.five[p.i/2-1]===0:p.i===2&&this.partner===0))p.cd*=.48
 }
 supply(){
  if(this.rule==='plain')return;
  if(!this.finalBox&&Math.max(...this.score)>=this.goal-3){
   this.finalBox=true;this.spawn(0,this.full?COURT_SPAN/2:4.1,'gold',4);this.say('中场 · 传说宝箱','forge')
  }
  super.supply()
 }
 gain(n){if(!this.apprentice)super.gain(n*(1+.045*this.skills[10])*(this.rule==='rush'?1.4:1))}
 spend(p,n){return super.spend(p,!p.team&&n===18?n-1.5*this.skills[9]:n)}
 input(k,down,x=0,z=0){
  if(k==='super'&&this.apprentice)return;
  const p=this.user,cd=p.cd,jump=p.jump,link=down&&this.canLink(p),energy=this.energy;
  if(this.fixture.team&&k==='pass'&&down)this.aimPass={x,z};
  super.input(k,down,x,z);
  this.aimPass=null;
  if(!cd&&p.cd>0)p.cd*=1-.055*this.skills[p.dash?0:4];
  if(!jump&&p.jump>0&&!this.boardLive)p.jump+=.021*this.skills[5];
  if(link&&(p.dash||p.shoot||this.charge!==null||this.fly?.type==='pass'))this.linkUntil=this.age+2.8;
  if(k==='super'&&down&&energy===100&&this.energy<100)this.stats.specials++
 }
 throwTo(p){
  super.throwTo(p);
  if(this.fly?.type!=='pass')return;
  if(p.passUntil>this.age){this.boostPass(.64);p.passUntil=0}
  if(this.fixture.team){
   this.passes++;
   this.boostPass(.86);
   if(!p.team){
    const id=this.five[this.fly.target.i/2-1];
    this.boostPass(1-.052*this.skills[3]-.027*Math.min(3,Math.floor((this.bonds[id]||0)/2)))
   }
  }else if(!p.team)this.boostPass(1-.052*this.skills[3]-(this.partner===6?.12:0)-this.friend*.027)
 }
 finishType(p){
  const kind=super.finishType(p);
  const reach=p.team?(this.foes[p.i]===3?.45:0):.105*this.skills[2]+((this.fixture.team?this.five[p.i/2-1]:this.partner)===4&&this.passUntil>this.age?.72:0);
  return kind==='layup'&&rimDistance(p)<1.82+reach+(this.age<p.reachUntil?.72:0)?'dunk':kind
 }
 shoot(p,ult,timing,finish){
  super.shoot(p,ult,timing,finish);
  const a=this.action;if(!a||a.p!==p)return;
  if(this.age<p.riseUntil&&!a.dunk&&!a.layup){p.finish.peak+=.24;p.riseUntil=0}
  a.afterPass=this.passUntil>=this.age;a.linked=this.linkUntil>=this.age;
  if(!p.team&&!a.dunk){
   a.accuracy=.027*this.skills[1]+(a.afterPass&&(this.fixture.team?this.five[p.i/2-1]:this.partner)===2?.14:0)+this.assist*.015
  }
  if(p.team){
   const id=this.foes[p.i];
   a.accuracy=(id===2||id===6?.12:0)-this.assist*.04;
  }
  a.relay=this.passes>=2;
  a.quick=this.full&&this.clock>=18;
  if(this.rule==='relay'&&a.relay||this.rule==='breakaway'&&a.quick||this.rule==='pair'&&a.afterPass||this.rule==='sky'&&(a.layup||a.dunk)||this.rule==='long'&&a.points===3)a.points++
 }
 release(){
  const a=this.action;super.release();
  this.fly.relay=a.relay;this.fly.quick=a.quick;this.fly.afterPass=a.afterPass;this.fly.linked=a.linked;this.fly.arc=a.d>=6.25&&!a.dunk
 }
 basket(f){
  if(!f.from.team){
   if(f.afterPass){this.stats.assists++;this.gain(this.partner===6?22:8)}
   if(f.arc)this.stats.threes++;
   if(f.relay)this.stats.relays++;if(f.quick)this.stats.breaks++;
   if(f.linked)this.stats.links++
  }
  if(this.rule==='plain')this.nextDunk=Infinity;
  if(this.fixture.team){
   if(!f.from.team&&!this.scorers[f.from.i])this.stats.contributors++;
   this.scorers[f.from.i]+=f.points
  }
  super.basket(f);
  if(!f.from.team&&(this.rule==='breakaway'&&f.quick||this.rule==='relay'&&f.relay))this.say((this.rule==='relay'?'连续传切':'快攻')+'  +'+f.points,null);
  else if(f.afterPass||f.points>3)this.say((f.from.team?'对方':f.afterPass?'妙传得分':'远射')+'  +'+f.points,null)
 }
 fall(p,q){
  if(this.rule==='iron'){p.poise=82;return false}
  const falls=super.fall(p,q);
  if(falls){
   const duration=p.team?1.1-.3*this.tier:1.08-.07*this.skills[13]-((this.fixture.team?this.five.includes(3):this.partner===3)?.21:0);
   p.stun=p.down=p.fallTime=Math.min(p.down,duration);p.inv=p.down+.58
  }
  return falls
 }
 combat(dt){
  for(const p of this.players){
   if(!p.team&&p.guard)p.stamina=Math.min(100,p.stamina+dt*(this.skills[11]*1.2+(this.partner===1?7.5:0)));
   if(p.team&&p.intent&&this.age>=p.parryAt){
    p.intent=false;
    if(!p.down&&!p.jump&&!p.shoot&&!p.punch&&!p.dash&&this.owner&&!this.action&&p.stamina>=15){
     p.guard=.001;p.guardAI=.37;p.waitAI=.58
    }
   }
  }
  super.combat(dt)
 }
 ai(p,dt){
  if(this.tryKung(p)||this.followCombo(p)||this.tryStyle(p))return [0,0];
  if(this.fixture.team)return this.cupAI(p,dt);
  if(p.stun||p.shoot||p.punch||p.guard||p.windup!==null||p.jump||p.dash||this.loose||this.action||this.fly)return super.ai(p,dt);
  const o=this.owner;
  if(!o)return super.ai(p,dt);
  const toward=(x,z,v)=>{const a=x-p.x,b=z-p.z,l=Math.max(.47,Math.hypot(a,b));return [a*v/l,b*v/l]};
  if(!p.team){
   if(p.i===2&&this.partner===3&&o.team&&dist(o)>3)return toward(.5*o.x,1.6,3.87);
   if(!o.team&&p.i===2){
    const side=o.x>0?-1:1;
    if(this.partner===2)return toward(side*5.35,3.64,4.2);
    if(this.partner===4||this.partner===0)return toward(side*(this.partner===4?1.04:1.95),1.08+Math.sin(this.age*2)*.55,4.65)
   }
   return super.ai(p,dt)
  }
  const id=this.foes[p.i],q=this.enemy(p),gap=dist(p,q),d=dist(p);
  const pace=(3.3+this.tier*1.27+(id===0?.55:id===3?-.24:0))*(1-.045*this.assist);
  if(o===p){
   // Read position and previous exchanges, never a pending player input.
   if(gap<2.3&&this.age>=p.dodgeAfter&&!p.cd&&this.fixture.index>0&&this.aiTime>.18){
    p.dodgeAfter=this.age+1.28;
    const read=.18+this.pressure*.076+this.tier*.29+(id===1||id===6?.13:0)-.07*this.assist;
    if(Math.random()<read){
     const mate=this.mate(p);
     if(mate&&!this.passed&&!mate.down&&!mate.stun&&dist(mate,this.enemy(mate))>.8){
      this.throwTo(p);return [0,0]
     }
     if(id===1||id===5){p.guard=.001;p.guardAI=.43;p.cd=.8;return [0,0]}
     if(d>2){
      p.dash=.19;p.cd=1.1;p.dx=p.x>1.4?-1:p.x<-1.4?1:q.x>=p.x?-1:1;p.dx*=.84;p.dz=-.54;return [0,0]
     }
    }
   }
   if((id===2||id===6)&&d>=5.05&&this.aiTime>.34&&gap>1.6){
    this.shoot(p,false,.7);return [0,0]
   }
   if(id===3&&gap>1.28&&d>1.75&&this.aiTime<2.6){
    this.aiTime+=dt;return toward(0,.75,pace)
   }
   if(id===0&&d>2.25&&this.aiTime<1.9){
    this.aiTime+=dt;return toward(Math.cos(this.aiTime*4)*2.5,.87,pace)
   }
  }else if(!o.team){
   if((id===4||id===3||id===6)&&d<3.6&&dist(o)<2.95&&dist(p,o)<1.82&&!p.cd&&Math.random()<dt*3){
    p.jump=.64;p.cd=.89;return [0,0]
   }
   if(this.size===2&&dist(o)<3.6&&dist(this.players[p.i^1],o)>.5&&dist(o,this.players[p.i===1?3:1])>1.94&&!p.cd){
    return toward(o.x*.51,o.z*.48,pace)
   }
   if(id===1&&gap<2.13&&this.age>p.readAfter){
    p.readAfter=this.age+1.95;p.guard=.001;p.guardAI=.56;return [0,0]
   }
  }
  if(id===5&&!p.waitAI&&gap<1.62&&p.stamina>34&&!p.fightCD){
   p.waitAI=1.24;p.windup=.245;return [0,0]
  }
  const [x,z]=super.ai(p,dt),f=pace/(this.hard?4.55:3.62);
  return [x*f,z*f]
 }
 tick(dt,x,z){
  if(this.finished)return;
  const pace=1+.021*this.skills[6];
  const before=this.stats.hitsLanded;
  super.tick(dt,(x||0)*pace,(z||0)*pace);
  if(this.stats.hitsLanded===before)this.pressure=Math.max(0,this.pressure-dt*.29)
 }
}

class SeasonGame extends CourtGame{
 constructor(c,index,emit){super(c,Road.stages[index],emit)}
}

// A pickup team shares no mutable data with the player's career. Use the
// captain's appearance and starting style, never campaign upgrades or rewards.
class QuickTeamGame extends CourtGame{
 constructor(player,size,school,hard,emit,trial=-1){
  if(size!==3&&size!==5)throw new RangeError('Invalid quick team size');
  const c=Road.make(player.name,player.num,player.root,player.look);
  c.crew=[0,2,3,4];c.school=school;
  const fixture={quick:true,team:true,hard,full:size===5,size,goal:21,seconds:180,
   rule:'open',venue:0,rival:hard?6:8,index:-1};
  super(c,fixture,emit,trial)
 }
}

// The courtyard shares the match rig, ball handoff and shot arc, but has no combat or shot clock.
const stops=[
 ['街口','赛程',-6.45,-.48],['球场','约战',0,1.35],['济生堂','拜师',6.25,-.48],
 ['茶摊','招募',-5.75,4.85],['裁缝铺','行装',5.75,4.85]
].map(([label,action,x,z])=>({label,action,x,z}));
class Yard extends Arena{
 constructor(c,emit){
  super(2,0,false,emit);this.yard=true;this.drops=[];this.path=-1;this.venue=0;
  this.apply(c);
  const pos=[[0,6.5,Math.PI],[5.67,-1.2,-.37],[-6.62,4.3,1.72],[-4.8,-.9,-.43]];
  this.players.forEach((p,i)=>Object.assign(p,{x:pos[i][0],z:pos[i][1],angle:pos[i][2]}));this.hand()
 }
 apply(c){
  this.lit=c.rank===Road.stages.length||c.history.length>0;
  this.uniform=[outfit(c),Road.cast[1],Road.cast[c.buddy<0?0:c.buddy],Road.cast[5]];
  this.teams[0].gear.fill(null);
  if(c.wear>=0)this.take(this.user,Road.cast[c.wear].gift,true)
 }
 ai(){return [0,0]}
 shoot(p,u,t,finish){super.shoot(p,u,t,finish);this.action.protected=true}
 basket(f){
  this.stats.hits++;this.net=.5;this.emit('进球',f.dunk?'slam':'net');this.fly=null;this.returning=.36
 }
 rebound(){this.action=this.fly=null;this.returning=.27}
 tick(dt,x=0,z=0){
  const p=this.user;
  this.clock=14;this.time=180;
  if(this.returning>0){
   this.returning-=dt;if(this.returning<=0){this.own(p);this.hand()}
  }
  if(x||z)this.path=-1;
  if(this.path>=0){
   const spot=stops[this.path],len=Math.max(.2,dist(p,spot));
   if(len<.48){this.arrival=this.path;this.path=-1}
   else{x=(spot.x-p.x)/len;z=(spot.z-p.z)/len}
  }
  this.age+=dt;
  Match.prototype.tick.call(this,dt,x*.82,z*.82);
  for(let i=1;i<4;i++){
   const q=this.players[i];q.angle=i===1?-.42:i===2?1.84:-.4;
   if(i===3){
    const t=this.elapsed%3.8;q.punch=t<.4?{t,len:.4,delay:.15,chain:1}:t<.86?{t:t-.4,len:.46,delay:.18,chain:2}:t<1.44?{t:t-.86,len:.58,delay:.23,chain:3}:null
   }
  }
  if(p===this.owner&&!this.action&&!p.shoot){
   if((x||z)&&this.charge===null){
    const yaw=Math.atan2(x,z)-p.angle;p.angle+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*Math.min(1,dt*24)
   }
   this.hand()
  }
 }
}
