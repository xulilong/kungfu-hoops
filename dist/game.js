'use strict';
(()=>{
const $=id=>document.getElementById(id),on=(id,fn)=>$(id).onclick=fn;
const home=$('home'),hud=$('hud'),overlay=$('overlay'),panel=$('panel'),stick=$('stick');
let state='home',match,view,context,film=0,last=0,slow=0,notice=0,stickId=null,ax=0,az=0,keys={},held={},round=0;
const inClient=!!window.tap||$('game')?.dataset?.tapPackage==='true';
let rehearsal=!inClient&&window.location?.search?.split(/[?&]/).includes('preview=1');
// Never let a late host attach a real account to a browser or guest profile.
const trialPrefix=!inClient&&window.location?.pathname?.endsWith('/court360.html')?'court360.':'';
let session=null,saves;
function platform(){return session?.active()?window.tap:null}
async function prepareAccount(){
 const owner=await CourtAccount.identify(window.tap);
 const scoped=createCourtSaves(window.tap,()=>localStorage,'',false,owner);
 await scoped.open();
 // Account selection can change while the native asynchronous stores load.
 if(await CourtAccount.identify(window.tap)!==owner)throw Error('account changed');
 session=CourtAccount.watch(owner);saves=scoped
}
function practiceOnly(){
 rehearsal=true;session=null;
 saves=createCourtSaves(null,()=>null,'',true);saves.open();
 startCourt()
}
if(inClient){
 window.courtBoot?.stage(38,'正在确认 TapTap 账号');
 prepareAccount().then(startCourt,()=>CourtAccount.failed(practiceOnly))
  .catch(()=>window.courtBoot?.fail('启动中断，请重新加载'))
}else{
 saves=createCourtSaves(null,()=>localStorage,trialPrefix,rehearsal);
 saves.open();startCourt()
}
function startCourt(){
const dial=$('fight');
let grip=null;
let prefs={size:1,school:0,hard:false,sound:true,win:0,played:0};
try{if(!rehearsal)Object.assign(prefs,JSON.parse(saves.getItem('kungfu.court.v2')||saves.getItem('kungfu.court.v1')))}catch{}
// A damaged preferences record must never lock a valid career out of the game.
for(const key of ['win','played','duoBest'])if(!Number.isSafeInteger(prefs[key])||prefs[key]<0)prefs[key]=0;
if(!Array.isArray(prefs.earned))prefs.earned=[];
prefs.music??=prefs.sound!==false;
// Upgrade existing installs once, including old saved joystick defaults.
// A later explicit choice of the legacy controls survives future launches.
if(!prefs.roles375){prefs.touchLayout='fixed';prefs.roles375=true}
const touchNames={fixed:'攻防四键',duo:'双键',stick:'出招摇杆',classic:'独立按键'};
if(!Object.prototype.hasOwnProperty.call(touchNames,prefs.touchLayout))prefs.touchLayout=prefs.classic?'classic':'fixed';
prefs.classic=prefs.touchLayout==='classic';
const fixed=()=>prefs.touchLayout==='fixed';
const easy=()=>fixed()||prefs.touchLayout==='duo';
// One physical control per pair. A turnover changes only its label.
function showRoles(m){
 const def=!!m.team;
 const labels=def?['盖帽','抢断','换人']:['投篮','变向','传球'];
 for(const [i,id] of ['shot','move','pass'].entries()){
  const label=$(id).firstElementChild;
  if(label.textContent!==labels[i])label.textContent=labels[i]
 }
 $('actions').classList.toggle('defense',def)
}
function applyTouch(){
 const classic=prefs.touchLayout==='classic',simple=easy();
 const hud=$('actions');
 hud.classList.toggle('compact',!classic);hud.classList.toggle('easy',simple);
 hud.classList.toggle('solo',match.size===1);
 hud.classList.toggle('fixed',fixed());
 match.assisted=fixed();
 dial.hidden=prefs.touchLayout==='duo';$('pass').hidden=dial.hidden||match.size===1;
 $('burstCue').hidden=true;
 dial.classList.toggle('longName',false);
 dial.classList.toggle('signature',false);
 dial.classList.toggle('charging',false);
 dial.firstElementChild.textContent=simple?'格斗':'出招';
 if(fixed())showRoles(match);
 else{$('move').firstElementChild.textContent='突破';$('shot').firstElementChild.textContent='投篮'}
 keyHints();
 $('guard').hidden=!classic;$('super').hidden=!classic||!!match.apprentice;
 $('easyPreview').hidden=true;lastHud=-1
}
if(!prefs.lane24){prefs.size=2;prefs.lane24=true}
if(![1,2,3,5].includes(prefs.size))prefs.size=2;
if(!Number.isInteger(prefs.school)||!schools[prefs.school])prefs.school=0;
prefs.seen=[...new Set((Array.isArray(prefs.seen)?prefs.seen:[]).filter(id=>items[id]))];
function save(){if(rehearsal)return;try{saves.setItem('kungfu.court.v2',JSON.stringify(prefs))}catch{}}
// Arrow keys and action keys use separate hands. One source supplies the
// keyboard event handlers, on-court labels, shooting drill and move book.
const layouts={
 arrows:{fight:'A',shot:'S',move:'D',pass:'W',guard:'Shift',super:'空格',heavy:'H'},
 classic:{fight:'F',shot:'K',move:'J',pass:'L',guard:'G',super:'C',heavy:'H'}
};
const keyLabels=()=>prefs.legacyKeys?layouts.classic:layouts.arrows;
function keyboardMap(){
 const map={};
 for(const [name,key] of Object.entries(keyLabels())){
  if(key==='Shift')map.ShiftLeft=map.ShiftRight=name;
  else map[key==='空格'?'Space':'Key'+key]=name
 }
 if(prefs.legacyKeys)map.Space='shot';
 return map
}
let keyActions=keyboardMap();
const movementKey=code=>code.startsWith('Arrow')||prefs.legacyKeys&&['KeyW','KeyA','KeyS','KeyD'].includes(code);
function keyHints(){
 const labels=keyLabels();
 for(const id of ['shot','move','pass','guard','super','fight'])$(id).lastElementChild.textContent=labels[id];
 $('actions').style.setProperty('--attackKey','" '+labels.fight+'"');
 $('actions').style.setProperty('--ultimateHint','"'+labels.super+' 绝技"')
}
function drawPrefs(){
 keyHints();
 $('book').innerHTML=icon(5)+'道具图鉴';
 $('guide').innerHTML=icon(0)+'招式';
 $('quickInfo').textContent=prefs.size+'V'+prefs.size+' · '+(prefs.hard?'高手':'新秀')+' · '+schools[prefs.school].name;

 const needsFile=musicUnavailable&&!track, enabled=!needsFile&&prefs.music;
 $('musicSlash').style.display=enabled?'none':'';
 $('music').title=needsFile?'选择本地音乐':enabled?'关闭背景音乐':'开启背景音乐';
 $('music').setAttribute?.('aria-label',$('music').title);
 $('music').setAttribute?.('aria-pressed',String(enabled));
 $('sound').setAttribute?.('aria-pressed',String(prefs.sound));
 $('waves').style.display=prefs.sound?'':'none';$('muted').style.display=prefs.sound?'none':''
}
// Create a single audio context after a gesture. Effects keep their own path
// to the speakers, so muting either channel leaves the other one alone.
let track=null,musicUnavailable=!courtMusicFile,away=false,interacted=false,videoOpen=false;
const sessionStart=performance.now();
let pendingCredit=null;
const video=VictoryVideo.create(platform,open=>{
 videoOpen=open;
 if(open)track?.stop();
 else audio()
});
function audio(){
 if(videoOpen||!interacted||away||document.hidden||(!prefs.sound&&!prefs.music))return;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state==='suspended'||context.state==='interrupted')context.resume()?.catch(()=>{});
  // Start a streaming loop on the first gesture, never on the loading path.
  if(prefs.music&&!track&&!musicUnavailable&&typeof Audio==='function'){
   track=createCourtTrack(context,()=>courtMix(state,match),null,()=>{
    musicUnavailable=true;track=null;prefs.music=false;refreshAudio()
   })
  }
  if(prefs.music)track?.play()
 }catch{/* A blocked or unsupported audio device must not prevent a game. */}
}
function unlock(e){
 if(window.courtBoot?.locked)return;
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.target?.tagName==='INPUT'||e.repeat)return;
 if(e.target?.closest?.('#sound,#music,[data-do="music"],[data-do="song"]'))return;
 interacted=true;away=false;
 audio()
}
document.addEventListener('pointerdown',unlock,true);
document.addEventListener('pointerup',unlock,true);
document.addEventListener('keydown',unlock,true);
function pickMusic(){
 const input=$('courtSong');
 input.value='';
 input.click()
}
function refreshAudio(){
 drawPrefs();
 if(state==='pause'&&panel.querySelector?.('.locker[data-page="options"]'))locker('options')
}
$('courtSong').onchange=e=>{
 const file=e.target.files?.[0];
 if(!file)return;
 interacted=true;away=false;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  const next=createCourtTrack(context,()=>courtMix(state,match),file,()=>{
   track=null;refreshAudio();flash('这首音乐无法播放，请选择其他音频')
  });
  track?.dispose();track=next;prefs.music=true;audio();save();refreshAudio()
 }catch{flash('当前设备无法播放本地音乐')}
};
function toggleMusic(){
 if(!track&&musicUnavailable)return pickMusic();
 away=false;interacted=true;prefs.music=!prefs.music;
 if(prefs.music)audio();else track?.stop();
 save();drawPrefs()
}
on('music',toggleMusic);
let windSeed=35771;
const noises=new Map();
let ballSounds;
function sound(id,strength=1){
 if(videoOpen||!id||!prefs.sound||!context||away||document.hidden)return;
 ballSounds??=createBallSounds(context);
 if(ballSounds(id,strength)){
  if(id==='net'||id==='rim'||id==='slam')track?.duck();
  return
 }
 const c=context,t=c.currentTime;
 function blip(f,end,vol,len,type='sine',delay=0){
  const g=c.createGain(),o=c.createOscillator();o.type=type;
  o.frequency.setValueAtTime(f,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+len);
  g.gain.setValueAtTime(.0001,t+delay);g.gain.linearRampToValueAtTime(vol,t+delay+.006);g.gain.exponentialRampToValueAtTime(.0001,t+delay+len);
  o.connect(g);g.connect(c.destination);o.start(t+delay);o.stop(t+delay+len+.01)
 }
 function wind(len,v,f){
  let s=c.createBufferSource(),buf=noises.get(len);if(!buf){buf=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate);let data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++){
   windSeed=(Math.imul(windSeed,1664525)+1013904223)>>>0;
   data[i]=(windSeed/2147483648-1)*v*(1-i/data.length)**2
  }
  noises.set(len,buf)}
  const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(f*.24,t+len);
  s.buffer=buf;s.connect(filter);filter.connect(c.destination);s.start()
 }
 if(id==='jump'||id==='pass')wind(.19,.17,2300);
 if(id==='dash'||id==='power'){wind(.48,.48,1750);blip(209,48,.2,.45,'triangle')}
 if(id==='parry'){blip(593,385,.1,.21,'triangle');wind(.11,.36,2700)}
 if(id==='punch'||id==='smash'){wind(.18,.48,1150);blip(id==='punch'?155:112,33,.38,.22,'triangle')}
 if(id==='loot'||id==='forge'){blip(478,1120,.13,.17);blip(1160,1820,.09,.21,'sine',.072);if(id==='forge')wind(.5,.34,2100)}
 if(id==='tick')blip(620,810,.055,.1)
}
on('sound',()=>{interacted=true;prefs.sound=!prefs.sound;audio();sound('tick');save();drawPrefs()});
function show(html){
 if(drill){drill.release(true);drill=null}
 if(state==='home')cancelAnimationFrame(film);
 bridge.unmount();
 overlay.classList.toggle('story',html.startsWith('<div class="chapter '));
 home.inert=true;$('sound').inert=true;
 hud.hidden=true;overlay.hidden=false;panel.classList.toggle('result',html.startsWith('<div class="victory'));overlay.classList.toggle('showKit',html.startsWith('<div class="locker'));overlay.classList.toggle('inspect',html.startsWith('<div class="inspection'));panel.innerHTML=html;
 panel.querySelectorAll('button').forEach(el=>{el.onclick=()=>{const act=el.dataset.do;
 if(act==='bonus')return watchBonus(el);
 video.cancel();
 if(act!=='drill'&&act!=='audio')sound('tick');
 if(act==='legacy')return askImport();
 if(act==='import')return restoreLegacy();
 if(act.startsWith('t-'))return leagueAction(act.slice(2),+el.value);
 if(act.startsWith('c-'))return roadKey(act.slice(2),+el.value);
 if(act==='home')goHome();if(act==='start')start();if(act==='resume')resume();
 if(act==='lesson'){lesson=+el.value;return playbook()}
 if(act==='device'){keysMode=!!+el.value;return playbook()}
 if(act==='lessonDemo'){
  if(drill){drill.release(true);drill=null}
  lessonDemo=true;$('exitDemo').textContent='‹　招式谱';return demo(+el.value,lesson>=12?[5,2,0,1][lesson-12]:0)
 }
 if(act==='guide')guide();if(act==='pause')pause();if(act==='zoom'){view.toggle();view.render(match,0);locker('options')}
 if(act==='options'||act==='bag')locker(act)
 if(act==='keyboard'){
  clear();prefs.legacyKeys=!prefs.legacyKeys;keyActions=keyboardMap();keyHints();save();locker('options');return
 }
 if(act==='keys'){
  clear();prefs.touchLayout=({fixed:'duo',duo:'stick',stick:'classic',classic:'fixed'})[prefs.touchLayout];
  prefs.classic=prefs.touchLayout==='classic';save();applyTouch();locker('options')
 }
 if(act==='inspect')inspect();
 if(act==='music'){toggleMusic();locker('options')}
 if(act==='song')pickMusic()
 if(act==='audio'){$('sound').onclick();locker('options')}
 if(act==='gear'){selectedGear=+el.value;locker('bag')}
 if(act==='pick')pick();if(act==='stats')stats();if(act==='result')result();
 if(act==='book')book(0);if(act==='tab')book(+el.value);if(act==='select')book(page,+el.value);
 if(act==='trial'&&state==='home')start(+el.value);
 if(act==='retryCareer')return window.location.reload();
 if(act==='save'){save();drawPrefs();goHome()}
 if(act==='size'||act==='school'||act==='hard'){prefs[act]=act==='hard'?!!+el.value:+el.value;pick()}
 }})
}
function btn(id,title,cls='',v=0){return '<button data-do="'+id+'" class="'+cls+'" value="'+v+'">'+title+'</button>'}
function pick(){
 const opt=(k,n,t)=>btn(k,t,+prefs[k]===n?'chosen':'',n).replace('<button ','<button aria-pressed="'+(+prefs[k]===n)+'" ');
 const sizes=[[1,'单挑'],[2,'搭档'],[3,'半场'],[5,'全场']].map(([n,s])=>opt('size',n,'<b>'+n+'V'+n+'</b><span>'+s+'</span>')).join('');
 const levels=opt('hard',0,'新秀')+opt('hard',1,'高手');
 const paths=[
  'M2 16 13 5h8v7l-7 8 1-7-8 7 1-5z M16 9h1',
  'M2 10c4 1 5-5 10-5 4 0 6 3 4 6-2 3-6 2-5 0 M2 15c8 2 8-9 16-7 5 1 5 9-1 10H7',
  'M3 4 9 7h6l6-3-1 12-8 5-8-5z M7 11l2 2m8-2-2 2M10 16h4m-2-9v4'
 ];
 const list=schools.map((s,i)=>opt('school',i,'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'+s.name)).join('');
 const school=schools[prefs.school],full=prefs.size===5;
 const row=(label,kind,buttons)=>'<div class="optionRow '+kind+'"><span>'+label+'</span><div role="group" aria-label="'+label+'">'+buttons+'</div></div>';
 const head='<div class="chapterHead">'+btn('save',backIcon+'大厅')+'</div>';
 const record=prefs.played?'<span class="pickupWins">'+prefs.win+' 胜　'+(prefs.played-prefs.win)+' 负</span>':'';
 const copy=['持球靠近篮筐 5 米内，飞身暴扣。','持球时无视干扰，弧线外出手得三分。','防守时夺走 4 米内对手的球。'][prefs.school];
 const skill='<div class="moveCaption"><strong>'+school.skill+'</strong><div>'+copy+'</div></div>';
 const title='<div class="scriptTitle"><strong>快速赛</strong>'+record+'</div>';
 const selections=row('赛制','pickSize',sizes)+row('难度','pickLevel',levels)+row('门派','pickSchool',list);
 const clock='<div class="pickClock">'+(full?'全场':'半场')+'　·　3 分钟　·　21 分制　·　进攻 '+(full?24:14)+' 秒</div>';
 scenePage('quickPick',0,head+skill+'<div class="quickSheet">'+title+selections+clock+btn('start','开始比赛'+arrow,'serve')+'</div>')
}
const symbols=[
 'M4 4l16 16M20 4L4 20M3 8L8 3M16 21l5-5',
 'M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6zM12 7v9M8 11h8',
 'M3 5h8l2 6 8 4v4H3zM3 16h18M2 9h5M2 12h4',
 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2v20M5 5q9 7 0 14M19 5q-9 7 0 14',
 'M8 3h8M10 4v4c-9 8-7 13 2 13s11-5 2-13V4M6 14h12',
 'M4 4h15v16H4V4M7 4v16M10 9h6M10 13h5',
 'M2 8l8 1 2-7 3 7 7-1-5 6 2 7-7-4-7 4 2-7z'
];
function icon(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[n]+'"/></svg>'}
drawPrefs();
// Interactive playbook. Only the shot meter advances while a game is paused.
let lesson=0,keysMode=!window.matchMedia?.('(pointer:coarse)').matches&&!(globalThis.navigator?.maxTouchPoints>0);
let lessonDemo=false,drill=null;
function guide(){lesson=0;playbook()}
function playbook(){
 const pause=state==='pause',touch=!keysMode,compact=touch&&!prefs.classic,simple=touch&&easy();
 const hot=keyLabels();
 const button=(mobile,key)=>touch?'「'+mobile+'」':key+' 键';
 const move=button('突破',hot.move),shot=button('投篮',hot.shot),hit=button(fixed()?'格斗':'出招',hot.fight);
 const combat=fixed()?'「格斗」':'「突破」';
 const stick=touch?'左手拖动摇杆':prefs.legacyKeys?'用 WASD 或方向键':'用方向键',stop=touch?'松开左手摇杆':prefs.legacyKeys?'松开方向键和 WASD':'松开方向键';
 const guard=simple?combat+'下划按住':compact?'右摇杆下推，按住别松':'按住'+button('格挡',hot.guard);
 const school=pause?match.school:prefs.school,skill=schools[school].skill;
 const art=pause?match.user.art:Arts.styles[12+(hero?.root??0)];
 const solo=(pause?match.size:prefs.size)===1;
 const tech=simple?combat+'右划松手':compact?'右摇杆向右推再松手':touch?'右滑「出招」':hot.guard+' ＋ '+hot.fight;
 const entries=[
  ['投篮','怎么投得准？','持球，站到禁区外练习跳投。','按住'+shot+'，看白线移动。','白线进入绿色区域时松手。',touch?'投篮':hot.shot,2],
  ['突破','怎么换手过人？','朝篮筐侧面移动，点'+move+'变向。','斜前方加突破转身，斜后方加突破走胯下。','向后突破，再按'+shot+'后撤跳投。',touch?'突破':hot.move,0],
  ['上篮扣篮','怎么在篮下得分？','持球冲到篮下，点'+shot+'上篮或扣篮。','同时向侧面移动，可做果冻上篮或背扣。','有人守在篮下，正面起扣可骑扣。',simple?'投篮':touch?'扣篮':hot.shot,4],
  ['传球','怎么把球给队友？',solo?'单挑没有队友，搭档赛里可以传球。':'自己拿球，等队友跑出空位。',simple?'在「突破」上向左划，松手传球。':compact?'点「传球」或右摇杆左推松手。':'点一下'+button('传球',hot.pass)+'，接球后你控制队友。','青圈是接球人。3V3、5V5 可按方向选人。',touch?'传球':hot.pass,6],
  ['抢断','怎么把球抢回来？',stick+'靠近带球的对手。',simple?'贴身后，不必松开摇杆。':stop+'，等「闪避」变成「抢断」。',simple?'点「突破」抢断，隔得远会闪避。':'马上点一下'+button('抢断',hot.move)+'。',simple?'突破':touch?'抢断':hot.move],
  ['盖帽','怎么拦住投篮？','站到持球人和篮筐之间。',simple?'对手抬手时，点「投篮」盖帽。':'对手抬手投篮时，点一下'+button('盖帽',hot.shot)+'。','球弹框后，同一个键可以跳起抢板。',simple?'投篮':touch?'盖帽':hot.shot],
  ['格挡反抢','对手出拳怎么办？','等持球的对手靠近、准备出拳。',guard+'。',simple?'完美格挡后松手，点「突破」反抢。':'挡准后出现「反抢」，立刻点'+button('反抢',hot.move)+'。',compact?'↓ 按住':touch?'格挡':hot.guard],
  ['换人','怎么换队友防守？',solo?'单挑不能换人，搭档赛里可以换。':'等对方持球，或球落地。',simple?'在「突破」上向左划，松手换人。':compact?'点「换人」或右摇杆左推松手。':'点一下'+button('换人',hot.pass)+'。','看脚下的金圈，移动新球员去防守。',touch?'换人':hot.pass],
  simple?['三连击','怎么打出三连击？',fixed()?'点「格斗」出拳，贴身按住可连招。':'贴近对手，按住「突破」。','每次命中才接下一拳，最多三击。','松手停连招，前两击命中后可接投篮。',fixed()?'按住格斗':'按住突破',1]:['三连击','怎么打出三连击？','贴近对手，轻点'+hit+'。','第一拳打中，再轻点两次，别长按。','持球时前两拳命中，也可以接投篮。',touch?'出招':hot.fight,1],
  simple?['个人招式','怎么用'+(art?.name||'重击')+'？','从'+combat+'向右划，先别松手。','按住约半秒，看到招式名再松手。','冷却中改为重击，拉回原位取消。','右划按住']:['个人招式','怎么用'+(art?.name||'重击')+'？','靠近对手，等出招键的倒计时结束。','按住'+hit+'约半秒再松开。',art?.desc||'没有个人招式时会打出重击。',touch?'出招':hot.fight],
  ['门派绝技','怎么用'+skill+'？',pause&&match.apprentice?'先打完第三战，拜师学会绝技。':'先攒满 100 点真气。',['持球到篮筐 5 米内，试试从罚球线起跳。','自己持球，找一个空位。','对手持球时，靠近到 4 米内。'][school],simple?combat+'上划松手，拉回原位可取消。':compact?'右摇杆上推再松手，拉回中心可取消。':'点一下'+button('绝技',hot.super)+'。',simple?'↑ 上划':compact?'↑ 上推':touch?'绝技':hot.super],
  ['捡道具','球场的宝箱怎么开？','等宝箱落地，找到发光的圆圈。',stick+'，跑进光圈就能自动拾取。','队友也能捡，效果只留在这一局。',touch?'摇杆':prefs.legacyKeys?'WASD':'方向键'],
  ['花式过人','怎么晃开防守？','推方向，快速点两次'+move+'。','朝篮筐交叉步，横向背后运球。','后拉山姆高德，松方向拜佛骗跳。',touch?'突破':hot.move,0],
  ['巧投背传','怎么躲开封盖？','禁区边缘轻点'+shot+'抛投。','近筐斜后勾手，正后背身勾手打板。',simple?'队友在身后，「突破」左划背传。':'队友在身后，按'+button('传球',hot.pass)+'自动背传。',touch?'投篮':hot.shot,3],
  ['抢篮板','怎么抢到高点？','球出手后，站在对手和篮筐之间。',simple?'按住「突破」卡位，靠近落点圈。':'按住'+button('卡位',hot.move)+'挡人，靠近落点圈。',simple?'圈变金时松手起跳，也可点「投篮」。':'圈变金时按'+button('起跳',hot.shot)+'。摘板后可接快传。',simple?'突破':touch?'卡位':hot.move,7],
  ['拆招','怎么接亢龙有悔？','朝篮筐，'+tech+'使降龙十八掌。',simple?'打中再点'+combat+'追击，后拉使蛤蟆功。':'打中再点'+hit+'追击。后拉使蛤蟆功。','不推方向狮子吼，横向借力反击。',simple?'右划松手':compact?'右推松手':touch?'右滑':hot.guard+'+'+hot.fight,1]
 ];
 if(fixed()){
  const cut=button('变向',hot.move),pass=button('传球',hot.pass);
  const sw=button('换人',hot.pass),steal=button('抢断',hot.move);
  const guardKey=touch?'在「格斗」上往下滑，按住不放。':'按住 '+hot.guard+' 格挡。';
  const box=touch?'变向或抢断':hot.move;
  const place=(i,heading,question,a,b,c,label)=>{
   entries[i]=[heading,question,a,b,c,label,entries[i][6]]
  };
  place(1,'变向','怎么过人？','左手选空位，点一下'+cut+'。','不推方向时，球员会自己找空当。','正面被堵住，先往侧面拉开。',touch?'变向':hot.move);
  place(2,'上篮扣篮','怎么选择上篮和扣篮？','禁区内轻点'+shot+'上篮，不用看绿区。','贴筐按住就扣，禁区边缘自动抛投。','避开正面防守，修炼抗干扰也能投得更稳。',touch?'投篮':hot.shot);
  place(3,'传球','怎么传给队友？',solo?'单挑没有队友，组队赛才有传球。':'青圈标出准备接球的队友。','持球时点'+pass+'，接球后接管队友。','多人赛可用方向选择接球人。',touch?'传球':hot.pass);
  place(4,'贴防抢断','怎么挡住带球人？',stick+'，站到对手和篮筐之间。','跟着对手横移，正面挡住突破。','贴身点'+steal+'，不必松开'+(touch?'摇杆。':'方向键。'),touch?'抢断':hot.move);
  place(5,'盖帽','怎么拦住投篮？','先用脚步挡住进攻路线。','等对方抬手，点'+button('盖帽',hot.shot)+'。','球弹框后，同一个键可跳起抢板。',touch?'盖帽':hot.shot);
  place(6,'格挡反抢','怎么挡拳？',guardKey,'对方出拳前一刻挡住，能震住对手。','松手，贴身点'+steal+'夺球。',touch?'↓ 格挡':hot.guard);
  place(7,'换人','怎么换队友防守？',solo?'单挑全程自己防守。':'传球和换人在同一个位置。','组队防守时，点'+sw+'切换球员。','看脚下标记，先封住突破路线。',touch?'换人':hot.pass);
  place(8,'格斗','怎么出拳？','点'+hit+'出拳。',touch?'贴身按住可连招，松手停。':'贴身连按，命中后接下一拳。','真气满了，轻点会改放大招。',touch?'格斗':hot.fight);
  place(10,'随机大招','真气满了怎么放？',pause&&match.apprentice?'先打完第三战，再去拜师。':'格斗外圈亮满，等球落到人手里。','轻点'+hit+'，随机使出一招。','能用时，门派绝技「'+skill+'」也会入选。',touch?'格斗':hot.fight);
  place(12,'花式过人','怎么做花式运球？','迎着防守人点一下'+cut+'。','贴身时背运或转身，留空时可拜佛。','只选路线，动作由球员自己接。',touch?'变向':hot.move);
  place(13,'巧投背传','怎么躲开封盖？','中近距离轻点'+shot+'抛投。','近筐侧面被贴防，自动勾手或打板。','队友在身后，点'+pass+'自动背传。',touch?'投篮':hot.shot);
  place(14,'抢篮板','怎么抢到高点？','出手后，站在对手和篮筐之间。','按住'+box+'卡位，靠近落点。',touch?'圈变金时松手起跳。':'圈变金时按 '+hot.shot+' 起跳。',box);
 }
 const row=entries[lesson],group=Math.floor(lesson/4);
 const choice=(id,name,j,selected)=>btn(id,name,selected?'picked':'',j);
 const tabs=['进攻','防守','功夫与道具','花式'].map((t,j)=>choice('lesson',t,4*j,group===j)).join('');
 const menu=entries.slice(group*4,group*4+4).map(([name],j)=>choice('lesson',name,j+4*group,lesson%4===j)).join('');
 const steps=row.slice(2,5).map((v,j)=>'<li><i>'+(j+1)+'</i><span>'+v+'</span></li>').join('');
 const hint=lesson===0?'<div class="shotDrill"><div class="drillBar"><i></i><u id="needle"></u></div><span id="verdict" role="status">'+(touch?'按住右边的投篮键试试':'按住 '+hot.shot+' 键试试')+'</span>'+btn('drill',row[5],'practiceKey').replace('<button','<button id="tryShot"')+'</div>':
  '<div class="keyHint"><strong>'+(simple&&!fixed()&&[3,7].includes(lesson)?'← 左划':row[5])+'</strong><span>'+(fixed()&&({1:'点一次就够',2:'轻点上篮，按住扣篮',4:'先封路线，再抢断',7:'组队防守时可用',8:'轻点出拳',10:'满气时点一下',12:'自动选择动作',14:touch?'圈变金松手':'圈变金时起跳'})[lesson]||simple&&({4:'贴身时点一下',8:'松手停连招',9:'出现招式名再松手',14:'松手起跳'})[lesson]||['','朝空当移动时点一下','靠近篮筐再按','持球时传球','停住再抢','跟着对手起跳','挡住后马上反抢','防守时切换球员','轻点三次','长按约半秒','真气满时使用','跑进光圈，无需开箱','快速点两次','侧面打板更准','起跳后自动松开','跳起可躲狮子吼'][lesson])+'</span></div>';
 const watch=!pause&&row[6]!=null?btn('lessonDemo','看'+['跳投','运球','扣篮','传球','','','','','连招','','','','背运','抛投','抢板','掌法'][lesson]+'演示','gold',row[6]):'';
 const more=lesson===11||pause?btn('book','道具图鉴'):cb('arts','人物招式',0,'');
 show('<div class="playbook"><header><h2>招式谱</h2><div>'+choice('device','手机',0,touch)+choice('device','键盘',1,!touch)+'</div></header><nav>'+tabs+'</nav><div class="training"><aside>'+menu+'</aside><div class="tips"><strong>'+row[1]+'</strong><ol>'+steps+'</ol>'+hint+'</div></div><footer>'+btn(pause?'pause':'home','返回')+more+watch+'</footer></div>');
 if(lesson===0)shotLesson()
}
function shotLesson(){
 const target=$('tryShot'),pin=$('needle'),verdict=$('verdict');
 if(!target||!pin||!verdict)return;
 let start=null,raf=null,ptr=null;
 const power=()=>1-Math.abs(1-(performance.now()-start)*.00118%2);
 function tick(){pin.style.left=power()*100+'%';raf=requestAnimationFrame(tick)}
 const press=()=>{
  if(start!==null)return;
  start=performance.now();target.classList.toggle('held',true);verdict.textContent='进绿区就松手';tick()
 };
 const release=(cancel=false)=>{
  if(start===null)return;
  const p=power();cancelAnimationFrame(raf);pin.style.left=p*100+'%';target.classList.toggle('held',false);
  if(!cancel)sound(Math.abs(p-.7)<.121?'net':'rim');
  verdict.textContent=cancel?'再试一次':Math.abs(p-.7)<.121?'好球！时机正好':p<.58?'还没到绿区，再多按一会儿':'过了绿区，下次早一点松手';
  start=null;ptr=null
 };
 drill={press,release};
 target.onpointerdown=e=>{if(start!==null)return;e.preventDefault();ptr=e.pointerId;target.setPointerCapture(ptr);press()};
 target.onpointerup=e=>{if(e.pointerId===ptr)release()};
 target.onpointercancel=target.onlostpointercapture=e=>{if(e.pointerId===ptr)release(true)}
}
function exitMotion(){
 const back=lessonDemo;goHome();if(back)playbook()
}
let page=0,selected=0;
function book(n=page,sel=0){
 page=n;const sets=n===6,tab=sets?builds:codex.filter(it=>it.slot===n);selected=Math.min(sel,tab.length-1);
 let current=tab[selected],owned=id=>prefs.seen.includes(id);
 let tabs=slots.concat('套装').map((name,j)=>btn('tab',name,n===j?'chosen':'',j)).join('');
 let list=tab.map((it,j)=>{
  const name=sets?it[0]:it.name,mark=sets?it[1].every(owned):owned(it.id);
  return btn('select','<i style="color:'+(sets?'#ffcc60':hues[it.rank])+'">'+(sets?icon(n):kitGlyph(n,it.id))+'</i><span>'+name+'</span><small>'+(sets?(mark?'都捡过':'可试用'):mark?'捡到过':qualities[it.rank])+'</small>',j===selected?'chosen':'',j)
 }).join('');
 const head=sets?current[0]:current.name,body=sets?current[2]:current.desc;
 const subtitle=sets?current[1].map(id=>items[id].name).join(' ＋ '):qualities[current.rank]+' · '+slots[n]+(owned(current.id)?'　捡到过':'　还没捡到');
 const rule=sets?'同一局中凑齐对应道具，套装自动生效。':n===5?'三连击命中后，跑进卷轴光圈拾取。':n===4?'场上会出现奇物，跑进光圈就能使用。':'宝箱落地后跑进光圈，随机捡到一件道具。';
 const giftId=sets?-1:Road.cast.slice(0,7).findIndex(p=>p.gift===current.id);
 const source=giftId<0?'':hero&&Road.gift(hero,giftId)
  ?(hero.wear===giftId?'生涯信物已选，开场携带。':'信物已解锁，可在裁缝铺选带。')
  :'生涯战胜'+Road.cast[giftId].name+'可解锁同款信物，在裁缝铺选带。';
 const how=sets?(selected===2?'先后拾取两件护具即可熔合。':'同队共享效果，换掉其中一件会失效。'):n>=4?(n===5?'捡到立即生效。每队每 8 秒最多掉一本。':'捡到立即使用，无法留到下一局。'):'全队共享。'+(n===1&&['iron','thorn'].includes(current.id)?'铁布衫与反震甲可熔合。':'同类道具会替换。')+source;
 const back=state==='pause'?'pause':'home';
 show('<div class="book"><header>道具图鉴 <small>捡到过 '+prefs.seen.length+' / '+codex.length+'</small></header><div class="lootRule">'+icon(5)+rule+'</div><nav>'+tabs+'</nav><div class="page"><div class="index">'+list+'</div><div class="desc"><div style="color:'+(sets?'#ffcc60':hues[current.rank])+'">'+(sets?icon(n):kitGlyph(n,current.id))+'<strong>'+head+'</strong></div><small>'+subtitle+'</small><p>'+body+'</p><div class="howTo">'+how+'</div>'+(sets&&back==='home'?btn('trial','试用这套搭配','gold',selected):'')+'</div></div><footer>'+btn(back,'返回')+'<span>'+(sets?'试用不计战绩，也不点亮图鉴':'只记录捡过的道具，效果当局有效')+'</span>'+(sets?btn('tab','看道具','',0):btn('tab','套装搭配','gold',6))+'</footer></div>')
}
on('book',()=>book(0));on('loadout',()=>pause('bag'));
let selectedGear=-1;
// Four gear categories followed by the fire ball, consumables and scrolls.
function kitGlyph(slot,id){
 const n=codex.findIndex(it=>it.id===id);
 if(n<0)return icon(slot);
 const extra=n>=20,k=extra?n-20:n,cols=extra?4:5,rows=extra?3:4;
 const x=k%cols*100/(cols-1),y=Math.floor(k/cols)*100/(rows-1);
 return '<span class="relic'+(extra?' rare-set':'')+'" aria-hidden="true" style="background-position:'+x+'% '+y+'%"></span>'
}
function locker(page='main'){
 const gear=match.teams[0].gear,count=gear.filter(Boolean).length;
 const sec=Math.ceil(match.time),time=match.golden?'金球':String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
 const heading=match.practice>=0?'试练暂停':'比赛暂停';
 const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 const tune=svg('M3 7h5m4 0h9M3 17h9m4 0h5M8 4v6h4V4zM12 14v6h4v-6z');
 const leave=svg('M11 4H4v16h7m-1-8h11m-4-4 4 4-4 4');
 const face=svg('M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-1c0-8 16-8 16 0v1');
 const resume=btn('resume','<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 3v18l15-9z"/></svg>继续比赛','go');
 let inner;
 if(page==='main'){
  const team=(name,score)=>'<div class="club"><strong>'+score+'</strong><span>'+name+'</span></div>';
  inner='<header>'+btn(match.stage?'c-yard':'home',leave+'退出')+'<span>'+heading+'</span>'+btn('options',tune+'设置')+'</header>'+
   '<div class="scoreline">'+team(match.stage?'我方':'龙门',match.score[0])+'<time>'+time+'</time>'+team(match.stage?.team?opponent(match.stage):match.stage?C[match.stage.rival].name:'虎门',match.score[1])+'</div>'+resume+
   '<nav>'+btn('bag',icon(1)+'本局道具'+(count?'<sup>'+count+'</sup>':''))+btn('inspect',face+'球员')+btn('guide',icon(0)+'招式')+btn('book',icon(5)+'道具图鉴')+'</nav>'
 }else{
  const slotsPanel=page==='bag';
  const back=btn('pause',svg('M14 5l-7 7 7 7')+'返回');
  let body;
  if(slotsPanel){
   if(!gear[selectedGear])selectedGear=gear.findIndex(Boolean);
   const item=items[gear[selectedGear]],sets=activeSets(match);
   const strip=gear.map((id,i)=>{
    if(!id)return '<div class="slot empty">'+icon(i)+'<span>'+slots[i]+'</span></div>';
    const owned=items[id];
    return btn('gear','<i style="color:'+hues[owned.rank]+'">'+kitGlyph(i,id)+'</i><span>'+owned.name+'</span>','slot'+(i===selectedGear?' current':''),i)
   }).join('');
   const detail=item?'<b style="color:'+hues[item.rank]+'">'+qualities[item.rank]+'</b>'+item.desc:'等待宝箱落地，跑进光圈就能拾取';
   body='<div class="rack">'+strip+'</div><div class="perk">'+detail+'</div><small>'+sets+'</small>'
  }else{
   body='<div class="options">'+btn('keyboard','键盘方案<span>'+(prefs.legacyKeys?'经典 · WASD 移动':'方向键移动 · ASDW 操作')+'　⇄</span>')+btn('keys','触屏布局<span>'+touchNames[prefs.touchLayout]+'　⇄</span>')+btn('zoom','比赛视角<span>'+(view.wide?'全景':'近景')+'　⇄</span>')+btn('music','背景音乐<span>'+(musicUnavailable&&!track?'选择本地音乐　›':(prefs.music?'开启':'关闭')+'　⇄')+'</span>')+btn('audio','比赛音效<span>'+(prefs.sound?'开启':'关闭')+'　⇄</span>')+'</div>'
  }
  inner='<header>'+back+'<span>'+(slotsPanel?'本局道具':'比赛设置')+'</span>'+(slotsPanel?btn('book',icon(5)+'道具图鉴'):musicUnavailable&&!track?'':btn('song','换一首'))+'</header><div class="drawer">'+body+'</div>'+resume
 }
 show('<div class="locker" data-page="'+page+'">'+inner+'</div>')
}
function inspect(){
 view.portrait(match);
 show('<div class="inspection">'+btn('pause','‹　返回暂停页')+btn('resume','继续比赛','gold')+'</div>')
}
function activeSets(m){return builds.filter((_,i)=>m.combo(m.user,i)).map(s=>s[0]).join(' · ')}
function panelGear(m,p,txt){
 const t=m.teams[0],code=t.gear.join('|')+'|'+t.fusion;
 if(code!==lastGear){lastGear=code;
   $('loadout').innerHTML=t.gear.map((id,j)=>id?'<i aria-label="'+items[id].name+'" style="color:'+hues[items[id].rank]+'">'+icon(j)+'</i>':'').join('');
   $('loadout').hidden=!t.gear.some(Boolean)
 }
 $('stamina').style.transform='scaleX('+Math.round(p.stamina)/100+')';
 $('poise').style.transform='scaleX('+Math.round(p.poise)/100+')';
 $('status').hidden=p.stamina>98&&p.poise>98;
 const note=m.tip;
 if(note&&note!==lastTip){
  lastTip=note;$('dropTip').style.color=note.color;txt($('dropTip'),note.text.split(' · ').pop())
 }
 $('dropTip').hidden=!note||note.end-m.elapsed<1.25||note.text.startsWith('白虎');
 const effect=t.buff.reverse>0?'反向':t.buff.frozen>0?'冰冻':'';
 txt($('buffs'),effect);$('buffs').hidden=!effect;
 if(!easy()){
  const art=p.art,rest=Math.max(0,(p.readyAt||0)-m.age);
  dial.classList.toggle('signature',!!art);
  txt(dial.lastElementChild,art?(rest>0?rest.toFixed(1)+'s':art.name):keyLabels().fight);
  const strikeName=art&&p.punch?.form?p.punch.moveName:p.combo&&m.elapsed-p.lastHit<1.08&&p.combo<3?'连击':'出招';
  txt(dial.firstElementChild,p.guard?'格挡':p.windup!==null?(p.windup>.38?(art&&!rest?'绝活':'重击'):'蓄力'):strikeName);
  dial.classList.toggle('charging',p.windup!==null);
  $('guard').classList.toggle('blocking',!!p.guard)
 }
 if(m.practice<0&&m.found.size!==known){
  known=m.found.size;let fresh=false;
  for(const id of m.found)if(!prefs.seen.includes(id)){prefs.seen.push(id);fresh=true}
  if(fresh){if(prefs.seen.length===10)honor();save()}
 }
}
let lastGear='',lastTip=null,known=0;
const screenKey=$('fullscreen');
if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
 screenKey.hidden=false;
 screenKey.onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen()
  }catch{screenKey.hidden=true}
 }
}
on('pick',pick);on('guide',guide);on('start',()=>start());on('pause',pause);
function clear(){
 for(const h of Object.values(held))$(h.origin).classList.toggle('pressed',false);
 resetDial();keys={};held={};resetStick();
 if(match)match.cancelHeld()
}
function goHome(){
 if(drill){drill.release(true);drill=null}
 lessonDemo=false;$('exitDemo').textContent='‹　大厅';
 bridge.unmount();refreshHome();
 hud.classList.toggle('walking',false);$('neighborhood').hidden=true;$('roadTag').hidden=true;
 pending=-1;card='';
 home.inert=false;$('sound').inert=false;
 $('showcase').hidden=true;
 clear();save();drawPrefs();state='home';hud.hidden=overlay.hidden=true;home.hidden=$('sound').hidden=false;cancelAnimationFrame(film);startLobby()
}
function pause(page){
 if(!['play','pause'].includes(state))return;
 if(state==='play')selectedGear=-1;
 state='pause';hideCoach();clear();cancelAnimationFrame(film);
 if(!courtLost)view.render(match,0);
 locker(page==='bag'?page:'main')
}
function resume(){
 if(courtLost)return;
 if(drill){drill.release(true);drill=null}
 slow=sampleN=sampleSum=steady=0;
 if(state==='pause')view.render(match,0);state='play';overlay.hidden=true;hud.hidden=false;last=performance.now();cancelAnimationFrame(film);film=requestAnimationFrame(frame)
}
// First possession only. Hints follow the live button labels. They never
// pause a clock, inject a move, change the opponent or block a touch.
let firstRun=false,usingKeys=keysMode,highlighted='';
function highlight(action){
 if(highlighted!==action){
  highlighted=action;
  $('actions').setAttribute?.('data-hint',action)
 }
}
function hideCoach(){$('firstPlay').hidden=true;highlight('')}
function showMeter(power,charging){
 const bar=$('meter');
 bar.hidden=!charging;
 if(charging)bar.lastElementChild.style.left=100*power+'%';
 bar.classList.toggle('inZone',charging&&power>=.58&&power<=.82)
}
function firstPlay(m,p,moving){
 const ui=$('firstPlay');
 if(grip?.easy||!firstRun||m.elapsed>23||m.dead||m.finished||m.action||m.fly||p.down||p.stun||p.dash||p.jump||p.shoot||m.elapsed<notice){
  hideCoach();return
 }
 const key=keyLabels(),press=(action,name)=>usingKeys?'按 '+key[action]:'点「'+name+'」';
 let line='',hint='';
 if(m.charge!==null){
  line=m.power>.82?'等白线回到绿区':m.power>=.58?(usingKeys?'松开 '+key.shot+'！':'现在松手！'):'白线进绿区就松手';
  hint='shot'
 }
 else if(m.owner===p){
  const type=m.finishType(p);
  if(type==='jump'&&m.inPaint(p))hint='shot',line=press('shot','投篮')+'直接抛投';
  else if(type!=='jump')hint='shot',line=fixed()?'轻点'+(usingKeys?key.shot:'「投篮」')+'上篮，篮下按住扣篮':press('shot','投篮')+(type==='dunk'?'扣篮':'上篮');
  else if(m.elapsed<3.8&&!moving&&!p.cd&&!m.stats.shots)
   hint='move',line=usingKeys?'方向键移动　'+key.move+' 突破　'+key.shot+' 投篮':fixed()?'左手拖动　点「变向」突破':'左手拖动　右手点「突破」';
  else if(dist(m.enemy(p),p)<1.58&&!p.punch&&!p.fightCD)
   hint=easy()&&!fixed()&&!usingKeys?'move':'fight',line=easy()&&!usingKeys?(fixed()?'点「格斗」出拳，按住连招':'按住「突破」连招'):press('fight','出招')+'打出空当';
  else if(!m.stats.shots&&!p.dash)hint='shot',line=(usingKeys?'按住 '+key.shot:'按住「投篮」')+'，进绿区松手';
  else if(m.size>1&&m.stats.shots===1&&!p.dash)hint=easy()&&!fixed()&&!usingKeys?'move':'pass',line=easy()&&!fixed()&&!usingKeys?'「突破」左划传球':press('pass','传球')+'，换队友进攻'
 }else if(m.team&&m.owner&&m.elapsed<17&&!p.cd&&!m.stats.steals){
  if(dist(p,m.owner)>=1.38)line='贴近持球人，准备抢断';
  else if(!m.owner.dash&&m.grace<=0){
   if(fixed()){hint='move';line=usingKeys?'按 '+key[hint]+' 抢断':'点「抢断」夺球'}
   else if(moving&&(usingKeys||!easy()))line=usingKeys?'松开方向键，再按 '+key.move+' 抢断':'先松开摇杆，再点抢断';
   else if(easy()&&!usingKeys)hint='move',line='点「突破」抢断';
   else if(m.canCounter(p))hint='move',line=press('move','反抢');
   else hint='move',line=press('move','抢断')
  }
 }
 highlight(hint);
 if(line&&ui.textContent!==line)ui.textContent=line;
 ui.hidden=!line
}
function start(trial=-1,stage=-1){
 clear();audio();sound('tick');save();
 try{view??=createView($('court'));view.resize()}catch(e){
 console.error(e);show('<h2>无法启动 3D 球场</h2><p>请在支持 WebGL 2 的浏览器或 TapTap 客户端中打开，并开启硬件加速。</p><footer>'+btn('home','返回大厅')+'</footer>');return}
 home.hidden=$('sound').hidden=overlay.hidden=true;hud.hidden=false;
 hud.classList.toggle('walking',false);$('neighborhood').hidden=true;
 const notify=(msg,id,strength)=>{
  const release=msg==='出手偏早'||msg==='出手偏晚';
  if(msg&&(release&&firstRun||!['命中','格挡','二连击','未抢到球','对方篮板','抢到篮板','出手偏早','出手偏晚','抢篮板','传球被截'].includes(msg))){
    $('notice').textContent=msg.replace('三连击 · 秘籍掉落','三连击').replace('中场 · 传说宝箱','传说宝箱');notice=match.elapsed+.72
   }sound(id,strength)
 };
 const player=hero||{...draft,color:0};
 if(stage>=0)match=new SeasonGame(hero,stage,notify);
 else if(prefs.size>=3)match=new QuickTeamGame(player,prefs.size,prefs.school,prefs.hard,notify,trial);
 else{
  match=new QuickGame(prefs.size,prefs.school,prefs.hard,notify,trial,player.root);
  match.uniform=[outfit(player)];
  if(match.size===2){
   const look=Looks.preset(player.look.model===2?5:2,player.look.cut===2?5:2,182,1);
   match.uniform[2]={name:'云',no:player.num===23?'08':'23',color:0x5dd9ff,...Looks.wear(look)}
  }
  match.hand()
 }
 $('roadTag').hidden=stage<0&&!match.fixture?.team;
 if(stage>=0)$('roadTag').textContent=opponent(match.stage)+'　·　'+match.goal+' 分制';
 firstRun=trial===-1&&!match.hard&&match.size<=2&&
  (stage===0&&hero.rank===0&&hero.runs[0].games<2||stage<0&&prefs.played<2&&!prefs.win&&!hero?.played);
 lastGear="";known=0;lastTip=null;notice=0;round=0;slow=0;
 applyTouch();
 $('notice').textContent='';lastHud=-1;slow=0;sampleN=0;sampleSum=0;
 update();view.render(match,.016);resume()
}
function finish(){
 let m=match,won=m.score[0]>m.score[1];state='end';clear();
 if(m.stage){Road.settle(hero,m);persist(m);seasonResult();return}
 if(m.practice<0){prefs.played++;if(won)prefs.win++;honor(m);save()}
 result()
}
function recap(m){
 const s=m.stats;
 if(m.practice>=0)return '试用结束　·　不计入战绩';
 if(!s.hits)return s.shots?'下局试试突破到篮下再出手':'靠近篮筐，点一下就能上篮';
 const best=[['暴扣',s.dunks],['三连击',s.combos],['盖帽',s.blocks],['抢断',s.steals],['上篮',s.layups]].find(([,n])=>n);
 return '全队命中 '+s.hits+' / '+s.shots+(best?'　·　'+best[0]+' '+best[1]+' 次':'')
}
function result(){
 const m=match,win=m.score[0]>m.score[1];
 show('<div class="victory '+(win?'':'loss')+'"><div class="laurel"><svg viewBox="0 0 64 52"><path d="M16 3h32v6h12c0 15-7 22-19 23l-5 4v7h8l2 6H18l2-6h8v-7l-5-4C11 31 4 24 4 9h12zm0 10H9q1 11 11 14zm32 0-4 14q10-3 11-14z" fill-rule="evenodd"/><path d="m32 8 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#462308"/></svg></div><div class="outcome">'+(win?'胜利':'惜败')+'</div><div class="finalScore"><strong>'+m.score[0]+'</strong><span>:</span><strong>'+m.score[1]+'</strong></div><div class="boxScore">'+recap(m)+'</div></div><footer>'+btn('home','大厅')+btn('start',m.practice>=0?'正式比赛':'再来一场','gold')+'</footer>'+btn('stats','战报  ›','more'))
}
function stats(){
 const m=match,s=m.stats;
 show('<h2>战报</h2><div class="numbers">'+[['投中',s.hits+'/'+s.shots],['上篮',s.layups],['暴扣',s.dunks],['抢断',s.steals],['盖帽',s.blocks],['拾取',s.loot],['命中对手',s.hitsLanded],['三连击',s.combos],['击倒',s.knocks]].map(([key,n])=>'<div><strong>'+n+'</strong>'+key+'</div>').join('')+'</div><p>'+(m.practice>=0?'试装局 · 不计战绩':'篮板 '+s.rebounds+'　高点摘板 '+s.timedBoards+'　收集 '+m.found.size+' 种　图鉴 '+prefs.seen.length+' / '+codex.length)+'</p><footer>'+btn('result','返回')+btn('start',m.practice>=0?'正式比赛':'再来一场','gold')+'</footer>')
}
let rolesTeam=-1,lastHud=-1,sampleN=0,sampleSum=0,steady=0;
function update(){
 const m=match,p=m.user,sec=Math.ceil(m.time),off=m.team===0;
 if(grip&&(grip.p!==p||p.stun||p.down||m.dead||m.finished))cancelTouch({pointerId:grip.id});
 // The label belongs to the shirt under the cursor, even on the first frame after a catch.
 const shirt=m.uniform?.[p.i];
 txt($('me'),m.size===1?'我':m.stage?shirt.name.slice(0,3):'#'+(shirt?.no||(p.i?'23':'1')));
 function txt(el,str){if(el.textContent!==String(str))el.textContent=str}
 showMeter(m.power,m.aiming);
 if(firstRun&&(m.charge!==null||m.action&&highlighted==='shot'))firstPlay(m,p,false);
 if(fixed()&&rolesTeam!==m.team){showRoles(m);rolesTeam=m.team;lastHud=-1}
 if(lastHud>=0&&m.elapsed-lastHud<.048&&!m.finished&&known===m.found.size)return;
 lastHud=m.elapsed;
 txt($('us'),m.score[0]);txt($('them'),m.score[1]);txt($('clock'),m.golden?'金球':('0'+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')));
 $('score').classList.toggle('defending',!off);
 txt($('possession'),Math.max(0,Math.ceil(m.clock)));$('possession').hidden=m.clock>5||!m.owner||!!m.action;
 const available=fixed()?!m.apprentice&&m.energy>=100:special(m);
 $('burstCue').hidden=!fixed()||!available||!m.owner||!!m.action||!!grip||!!m.dead||!!p.down||!!p.stun||!!p.punch||!!p.dash||!!p.footwork||!!p.guard||!!p.jump||!!p.shoot||m.charge!==null;
 $('actions').style.setProperty('--charge',Math.floor(m.energy)+'%');
 $('actions').classList.toggle('charged',available);
 $('actions').classList.toggle('guarding',!!p.guard);
 $('super').classList.toggle('ready',available);
 $('notice').hidden=m.elapsed>=notice;
 const [stickX,stickZ]=gameAxis(),moving=Math.hypot(stickX,stickZ)>.18;
 const kind=!easy()&&off&&moving&&!p.cd&&!m.has(p,'blink')&&!m.combo(p,4)&&!m.buff(p,'reverse')?m.driveKind(p,stickX,stickZ):'';
 const driveLabel={cross:'变向',turn:'转身',split:'胯下',stepback:'后撤'}[kind]||'突破';
 if(!easy())txt($('shot').firstElementChild,m.loose?'篮板':off?({jump:'投篮',layup:'上篮',dunk:'扣篮'})[p.shoot?p.finish.type:m.finishType(p)]:'盖帽');
 const link=m.canLink(p),counter=m.canCounter(p);
 $('actions').classList.toggle('opening',!!link);
 const cut=link&&!p.cd&&(p.stamina>=18||m.buff(p,'wind'));
 const mate=link&&m.size>1&&m.mate(p);
 $('actions').classList.toggle('linkPass',!!mate&&!mate.stun&&!mate.down&&!mate.shoot);
 $('actions').classList.toggle('linkMove',!!cut);
 $('actions').classList.toggle('counter',!fixed()&&!!counter);
 if(!easy())txt($('move').firstElementChild,counter?'反抢':p.cd>0?p.cd.toFixed(1):m.loose?'冲刺':off?(cut&&!moving&&!m.has(p,'blink')&&!m.buff(p,'reverse')&&dist(p)>.96?'变向':driveLabel):moving?'闪避':'抢断');
 if(!fixed())txt($('pass').firstElementChild,off&&!m.loose?'传球':'换人');
 if(m.fixture?.team){
  const [x,z]=gameAxis();
  m.aimPass={x,z};
  const receiver=m.owner===p&&!m.action&&m.charge===null?m.mate(p):null;
  m.aimPass=null;
  m.passTarget=receiver&&!receiver.down&&!receiver.stun&&!receiver.shoot?receiver:null;
  const coach=m.fixture.quick?(m.full?'向右进攻　向左回防':'指向队友再传球'):m.stage.index===16?'指向队友再传球':m.stage.lesson?'向右进攻　向左回防':'';
  const lesson=coach&&m.elapsed<4.2&&off?coach:m.rule==='relay'&&off?'传球　'+Math.min(2,m.passes)+' / 2':m.rule==='breakaway'&&off&&m.clock>18?'快攻　'+Math.ceil(m.clock-18)+' 秒':'';
  txt($('roadTag'),lesson||(m.full?(off?'进攻　→':'←　回防'):m.fixture.quick?'3V3 半场　·　21 分制':opponent(m.stage)+'　·　'+m.goal+' 分制'));
 }
 if(m.charge===null||!firstRun)firstPlay(m,p,moving);
 panelGear(m,p,txt);
 $('actions').classList.toggle('followPalm',p.dragonUntil>m.age);
 if(m.boardLive){
  if(!easy())txt($('move').firstElementChild,p.box?'卡住':'卡位');
  if(!easy())txt($('shot').firstElementChild,m.loose||!m.team?'起跳':'盖帽');
  $('shot').classList.toggle('boardNow',!!m.boardSpot?.ready);
 }else{
  $('shot').classList.toggle('boardNow',false);
  if(!fixed()&&p.outlet>m.elapsed&&off)txt($('pass').firstElementChild,'快传');
  if(!easy()&&m.doubleDrive?.lifted&&m.owner===p){
   const next=m.trickPick(m.doubleDrive,'move',stickX,stickZ);
   txt($('move').firstElementChild,({wrap:'背运',hesi:'拜佛',stride:'交叉',sham:'回拉'})[next])
  }
  if(m.owner===p&&!p.shoot&&!m.buff(p,'giant')&&m.charge===null){
   const finish=!easy()&&m.touchFinish(p,stickX,stickZ);
   if(finish)txt($('shot').firstElementChild,({bank:'打板',hook:'勾手',float:'抛投'})[finish]);
   if(!fixed()&&m.size>1&&m.backPass(p,m.fixture?.team?m.passTarget:m.mate(p)))txt($('pass').firstElementChild,'背传')
  }
  if(!easy()&&p.dragonUntil>m.age){
   txt($('fight').firstElementChild,'亢龙有悔');txt($('fight').lastElementChild,'追击')
  }
 }
 if(easy())paintPreview(m,p,txt);
 else if(!prefs.classic){
  txt($('fightLeft'),dialLeft(m));
  dial.classList.toggle('longName',dial.firstElementChild.textContent.length>2);
  paintDial()
 }
}
function axis(){
 let x=ax+(prefs.legacyKeys&&keys.KeyD||keys.ArrowRight?1:0)-(prefs.legacyKeys&&keys.KeyA||keys.ArrowLeft?1:0),z=az+(prefs.legacyKeys&&keys.KeyS||keys.ArrowDown?1:0)-(prefs.legacyKeys&&keys.KeyW||keys.ArrowUp?1:0);
 let len=Math.max(1,Math.hypot(x,z));return [x/len,z/len]
}
function frame(t){
 if(state!=='play')return;
 const raw=(t-last)/1000,dt=cap(raw,0,.12);last=t;
 // Only reduce quality on sustained frame pressure, ignoring launch and tab switches.
 if(match.elapsed>1&&raw>0&&raw<.5){
  sampleN++;sampleSum+=raw;if(raw>.025)slow++;
  if(sampleN===32){
   // Require five healthy windows before restoring a single quality step.
   if(slow>16&&sampleSum>.834){view.reduce();steady=0}
   else if(slow<=2&&sampleSum<.608){
    if(++steady>=5){view.recover?.();steady=0}
   }else steady=0;
   slow=sampleN=sampleSum=0
  }
 }
 let [x,z]=gameAxis();round+=dt;
 while(round>=1/120){if(grip?.easy)easyTick();match.tick(1/120,x,z);round-=1/120}
 update();view.render(match,dt);
 if(match.finished)finish();else film=requestAnimationFrame(frame)
}
function drag(e){
 if(stickId!==e.pointerId)return;
 const r=stickRect,dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2;
 const rot=innerHeight>innerWidth,lim=r.width*.246,mag=Math.hypot(dx,dy);
 const strength=cap((mag/lim-.083)/.917,0,1);
 const l=strength>0?mag/Math.pow(strength,.87):Infinity;
 ax=(rot?dy:dx)/l;az=(rot?-dx:dy)/l;
 stick.firstElementChild.style.transform='translate('+ax*lim+'px,'+az*lim+'px)'
}
let stickRect;
function resetStick(){
 stickId=null;ax=az=0;stick.firstElementChild.style.transform='';
 stick.style.left=stick.style.top=stick.style.bottom=''
}
const pad=$('pad');
for(const zone of [pad,stick]){
 zone.onpointerdown=e=>{
  if(stickId!==null||state!=='play'&&state!=='yard')return;
  if(state==='yard')closeMenus();
  usingKeys=false;stickId=e.pointerId;zone.setPointerCapture(stickId);
  const r=stick.getBoundingClientRect(),rot=innerHeight>innerWidth;
  stickRect=r;
  if(zone===pad){
   const radius=r.width*.5;
   const x=rot?e.clientY:e.clientX,y=rot?innerWidth-e.clientX:e.clientY;
   stick.style.left=(x-radius)+'px';stick.style.top=(y-radius)+'px';stick.style.bottom='auto';
   stickRect={x:e.clientX-radius,y:e.clientY-radius,width:r.width,height:r.width}
  }
  drag(e)
 };
 zone.onpointermove=drag;
 zone.onpointerup=zone.onpointercancel=zone.onlostpointercapture=e=>{if(!e||stickId===e.pointerId)resetStick()}
}
function gameAxis(){
 const [x,z]=axis();
 return match.full?[z,-x]:[x,z]
}
function action(k,d){if(state==='play')match.input(k,d,...gameAxis())}
function special(m){
 return !m.apprentice&&!m.action&&m.energy>=100&&(m.school===2?m.owner?.team===1&&dist(m.user,m.owner)<=4:m.owner===m.user&&(m.school===1||rimDistance(m.user)<=5))
}
// Keep captions independent of player state. Only a deliberate gesture
// opens a separate preview. Normal taps never need a menu or a mode switch.
const HOLD_COMBO=.24,HOLD_ART=.40;
function paintPreview(m,p,txt){
 const h=grip,preview=$('easyPreview');
 let text='';
 if(h?.aim){
  if(!h.dir)text='松手取消';
  else if(h.art)text=(p.readyAt>m.age?'重击':p.art?.name||'重击')+' · 松手发动';
  else text=dialHint(m,h)
 }else if(h?.board&&p.box)text='松手起跳';
 else if(h?.combat&&!h.combo&&!h.done&&m.age-h.start>=HOLD_COMBO)text='贴近对手出拳';
 preview.hidden=!text;
 if(text)txt(preview,text)
}
function validEasy(h){
 const m=match,p=h.p;
 return m.user===p&&!p.down&&!p.stun&&!m.dead&&!m.finished&&m.team===h.team&&
  (fixed()&&h.key==='fight'||(h.board?m.boardLive:!m.boardLive))
}
function combatTap(){
 if(fixed()&&!match.apprentice&&match.energy>=100&&match.owner&&!match.action&&match.user.dragonUntil<=match.age)
  action('burst',true);
 else pulse('fight')
}
function pulse(key){
 action(key,true);action(key,false)
}
// Reuse the regular hit check, stamina costs and recovery. Stop at one
// string, and never queue another swing after release, a miss or a block.
function easyTick(){
 const h=grip;
 if(!h?.easy)return;
 if(!validEasy(h)){cancelTouch({pointerId:h.id});return}
 if(h.board)return;
 const m=match,p=h.p;
 if(h.aim){
  if(h.dir==='right')h.art=m.age-h.since>=HOLD_ART;
  return
 }
 if(h.done||m.age-h.start<HOLD_COMBO)return;
 if(!h.combo&&h.ownerAtStart!==m.owner){h.done=true;return}
 if(!h.combat){
  // A held basketball button can only start a single basketball move.
  h.done=true;basketballTap(h);return
 }
 if(h.combo){
  const a=h.combo;
  if(p.punch===a)return;
  if(!a.landed){h.done=true;return}
  if(p.punch||a.chain>=3||p.combo!==a.chain||p.lastHit<h.startHit||m.owner!==h.owner||
    h.target.down||h.target.inv||m.enemy(p)!==h.target||dist(h.target,p)>m.range(p)){
   h.done=true;return
  }
 }else{
  if(p.punch||p.dash||p.footwork||p.jump||m.action||m.fly||p.shoot||m.charge!==null)return;
  if(p.dragonUntil>m.age){pulse('fight');h.done=true;return}
  // Holding outside reach lets the player close the gap without punching air.
  const target=m.enemy(p);
  if(target.down||target.inv||dist(p,target)>m.range(p))return;
  h.target=target;h.owner=m.owner
 }
 h.startHit=m.elapsed;
 pulse('fight');
 h.combo=p.punch;
 if(!h.combo||h.combo.heavy)h.done=true
}
function releaseEasy(h){
 if(h.board){
  if(h.key!=='move')return;
  const lift=h.p.box;action('move',false);
  if(lift)pulse('shot');
  return
 }
 if(h.combo||h.done)return;
 if(h.aim){
  if(h.dir==='down')action('guard',false);
  if(h.dir==='left'&&h.pass)pulse('pass');
  if(h.dir==='right'&&h.combat)pulse(h.art?'heavy':'tech');
  if(h.dir==='up'&&h.combat){
   if(special(match))pulse('super');else match.say(dialHint(match,h))
  }
  return
 }
 if(h.ownerAtStart!==match.owner)return;
 if(h.key==='fight'){
  if(match.age-h.start<HOLD_COMBO)combatTap();
  return
 }
 if(h.combat&&match.age-h.start>=HOLD_COMBO)return;
 if(h.combat&&h.p.dragonUntil>match.age)pulse('fight');
 else basketballTap(h)
}
function basketballTap(h){
 const p=h.p;
 if(match.owner?.team===1&&dist(p,match.owner)<1.38){
  // Steal in reach without asking the player to lift their left thumb.
  match.input('move',true,0,0);match.input('move',false,0,0)
 }else pulse('move')
}
function resetDial(){
 if(!grip)return;
 const simple=grip.easy;grip=null;
 if(simple){
  $('easyPreview').hidden=true;
  lastHud=-1;return
 }
 dial.style.setProperty('--fx','0px');dial.style.setProperty('--fy','0px');
 dial.setAttribute('data-dir','');dial.classList.toggle('steering',false);
 $('fightHint').hidden=true;
 if(match)dial.firstElementChild.textContent=match.user.guard?'格挡':'出招'
}
function dialLeft(m){
 return m.size>1?$('pass').firstElementChild.textContent:
  m.boardLive?'卡位':m.loose?'冲刺':m.team===0?'突破':m.canCounter(m.user)?'反抢':Math.hypot(...gameAxis())>.18?'闪避':'抢断'
}
function dialHint(m,h){
 const p=h.p;
 if(h.dir==='down')return p.guard?'格挡中 · 松手结束':'无法格挡';
 if(h.dir==='right'){
  if(p.kungReady>m.age)return '调息 '+(p.kungReady-m.age).toFixed(1)+' 秒';
  return trickNames[m.trickPick(p,'fight',...gameAxis())]+' · 松手发动'
 }
 if(h.dir==='up'){
  if(m.apprentice)return '拜师后解锁绝技';
  if(m.energy<100)return '还差 '+Math.ceil(100-m.energy)+' 点真气';
  if(special(m))return schools[m.school].skill+' · 松手发动';
  return m.school===2?m.owner?.team===1?'靠近对手至 4 米内':'等对方持球':m.owner===p?'进入篮下 5 米内':'需要持球'
 }
 if(h.dir==='left')return '松手'+dialLeft(m);
 return '已回中 · 松手取消'
}
function paintDial(){
 const h=grip;if(!h||!h.aim)return;
 const hint=$('fightHint'),label=({up:'绝技',down:'格挡',left:dialLeft(match),right:'武学'})[h.dir]||'取消';
 const text=dialHint(match,h);
 if(hint.textContent!==text)hint.textContent=text;
 hint.hidden=false;
 if(dial.firstElementChild.textContent!==label)dial.firstElementChild.textContent=label
}
function slide(e){
 const h=held[e.pointerId];if(!h||state!=='play'||match.user!==h.p)return;
 if(h.easy){if(h.board||h.combo||h.done)return}
 else if(h.key!=='fight')return;
 const rot=innerHeight>innerWidth,dx=e.clientX-h.x,dy=e.clientY-h.y;
 const x=rot?dy:dx,y=rot?-dx:dy,ax=Math.abs(x),ay=Math.abs(y),r=Math.hypot(x,y);
 if(!Number.isFinite(r))return;
 if(h!==grip){
  if(x>h.min&&x>ay&&!h.p.punch){h.p.windup=null;h.key='tech';action('tech',true)}
  return
 }
 if((h.easy&&!validEasy(h))||h.p.stun||h.p.down||match.dead||match.finished||h.winding&&!h.aim&&h.p.windup===null){
  cancelTouch(e);return
 }
 // Separate engage and return radii, plus a small angular margin at diagonals.
 let dir=h.dir;
 if(r<h.min*.53)dir='';
 else if(r>=h.min){
  const horizontal=ax>ay;
  if(!dir||Math.max(ax,ay)>Math.min(ax,ay)*1.18)
   dir=horizontal?(x<0?'left':'right'):(y<0?'up':'down')
 }
 if(h.easy&&dir){
  // Do not let drift on a basketball tap turn it into a combat action.
  if(fixed()&&(dir==='up'||dir==='left')){h.aim=true;dir=''}
  else if(dir==='left'?!h.pass:!h.combat)dir=h.aim?'':null;
  if(dir===null)return
 }
 if(h.dir!==dir){
  if(h.dir==='down')action('guard',false);
  if(!h.easy)h.p.windup=null;
  h.aim=true;h.dir=dir;h.since=match.age;h.art=false;
  if(dir==='down'){
   action('guard',true);
   // Crossing the centre must not grant another perfect block in one drag.
   if(h.p.guard){
    h.guardAt??=match.age;h.p.guard=Math.max(h.p.guard,match.age-h.guardAt)
   }
  }
  if(h.easy){lastHud=-1;return}
  dial.setAttribute('data-dir',dir);dial.classList.toggle('steering',true)
 }
 if(h.easy)return;
 const travel=h.aim&&dir?Math.min(h.range,r):0;
 const scale=travel/Math.max(1,r);
 dial.style.setProperty('--fx',(x*scale).toFixed(1)+'px');
 dial.style.setProperty('--fy',(y*scale).toFixed(1)+'px');
 paintDial()
}
function cancelTouch(e){
 const h=held[e.pointerId];if(!h)return;
 $(h.origin).classList.toggle('pressed',false);
 if(h.key==='fight'&&!h.easy)h.p.windup=null;
 if(h.key==='guard'||h.dir==='down')h.p.guard=0;
 if(h===grip)resetDial();
 if(h.key==='move'&&(!h.easy||h.board)){h.p.box=false;match.doubleDrive=null}
 if(h.key==='shot'){
  match.charge=null;match.runner=false;
  if(match.action?.rimHeld)match.action.rimHeld=null;
  if(h.p.punch?.follow?.key==='shot')h.p.punch.follow=null
 }
 if(!h.easy&&match.buffer?.key===h.key)match.buffer=null;
 delete held[e.pointerId]
}
function releaseDial(h){
 resetDial();
 if(!h.aim){
  if(h.defer)action('fight',true);
  action('fight',false);return
 }
 if(!h.dir)return;
 if(h.dir==='down'){action('guard',false);return}
 if(h.dir==='up'&&!special(match)){match.say(dialHint(match,h));return}
 const key=h.dir==='left'?(match.size>1?'pass':'move'):h.dir==='up'?'super':'tech';
 action(key,true);action(key,false)
}
for(let key of ['move','pass','shot','super','fight','guard']){
 const el=$(key);el.onpointerdown=e=>{
  e.preventDefault();if(state!=='play'||el.hidden||held[e.pointerId]||Object.values(held).some(h=>h.origin===key))return;
  usingKeys=false;el.setPointerCapture(e.pointerId);
  const p=match.user,h=held[e.pointerId]={id:e.pointerId,key,origin:key,p,x:e.clientX,y:e.clientY,min:cap(Math.min(innerHeight,innerWidth)*.061,18,34)};
  el.classList.toggle('pressed',true);
  if(fixed()&&h.key==='move'&&!match.boardLive){
   // Take off on contact. On defense, a held direction must never dodge.
   if(match.team)match.input('move',true,0,0);else action('move',true);
   return
  }
  if((h.key==='move'||h.key==='fight')&&easy()){
   // Keep only one gesture owner. A late release from the previous
   // finger must never cancel a new guard or dispatch a second action.
   if(grip)cancelTouch({pointerId:grip.id});
   h.combat=h.key==='fight'||!fixed();
   h.pass=!fixed()&&h.key==='move'&&match.size>1;
   grip=h;h.easy=true;h.dir='';h.start=match.age;h.team=match.team;h.ownerAtStart=match.owner;h.board=!!match.boardLive&&(!fixed()||h.key==='move');
   h.min=cap(el.getBoundingClientRect().width*.24,15,26);
   if(h.board&&h.key==='move')action('move',true);
   return
  }
  if(key==='fight'&&prefs.touchLayout==='stick'){
   grip=h;
   const size=dial.getBoundingClientRect().width;
   h.range=size*.222;h.min=cap(size*.15,13,23);h.dir='';
   // Queue the next punch only after a tap is confirmed, never on a swipe.
   h.defer=!!(p.punch||p.guard||p.dragonUntil>match.age);
   if(h.defer)return
  }
  action(h.key,true);
  if(h===grip)h.winding=p.windup!==null
 };
 el.onpointermove=slide;
 el.onpointerup=e=>{
  slide(e);
  const h=held[e.pointerId];if(!h)return;
  if(state!=='play'||h===grip&&match.user!==h.p||h.easy&&!validEasy(h)){cancelTouch(e);return}
  el.classList.toggle('pressed',false);delete held[e.pointerId];
  if(h.easy){resetDial();releaseEasy(h)}
  else if(h===grip)releaseDial(h);else action(h.key,false)
 };
 el.onpointercancel=el.onlostpointercapture=cancelTouch
}
document.onkeydown=e=>{
 if(session&&!session.active()||courtLost||window.courtBoot?.locked||(videoOpen&&e.code!=='Escape'))return;
 if(e.code==='Escape')video.cancel();
 if(e.target?.tagName==='INPUT'||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 const code=e.code,cmd=keyActions[code],direction=movementKey(code);
 if(drill&&cmd==='shot'){e.preventDefault();if(!e.repeat)drill.press();return}
 if((state==='play'&&(cmd||direction))||(state==='yard'&&(cmd==='shot'||direction)))e.preventDefault();
 if(e.repeat)return;
 if(lessonDemo&&code==='Escape')return exitMotion();
 if(state==='yard'){
  if(code==='Escape'){
   if(!$('routeList').hidden||!$('shortcuts').hidden)return closeMenus();
   return goHome()
  }
  if(code==='Enter')return nextGame();
  if(cmd==='shot')shootAround(true);
  if(cmd==='shot'||direction)keys[code]=true;
  return
 }
 if(code==='Escape'&&platformPage)return closeLeague();
 if(state==='story'&&code==='Escape'){hero&&card!=='quickPick'?enterYard():goHome();return}
 if(code==='Escape'){if(state==='play')pause();else if(state==='pause')resume();else goHome();return}
 if(state!=='play'||(!direction&&!cmd))return;
 usingKeys=true;
 if(cmd&&Object.keys(keys).some(k=>keyActions[k]===cmd)){keys[code]=true;return}
 keys[code]=true;
 if(cmd){
  const k=cmd;
  if(fixed()&&k==='move'&&match.team)match.input(k,true,0,0);
  else if(fixed()&&k==='fight'&&match.energy>=100&&!match.apprentice&&!match.user.guard&&match.user.dragonUntil<=match.age)combatTap();
  else action(k,true)
 }
};
document.onkeyup=e=>{
 const cmd=keyActions[e.code];
 if(drill&&cmd==='shot'){drill.release();return}
 if(!keys[e.code])return;
 delete keys[e.code];
 if(!cmd||Object.keys(keys).some(k=>keyActions[k]===cmd))return;
 if(state==='yard'&&cmd==='shot')shootAround(false);
 else action(cmd,false)
};
document.oncontextmenu=e=>e.preventDefault();
function hide(){if(!writeOK&&hero&&!rehearsal)writeOK=Road.save(hero,saves);saves.retry();away=true;if(video.loading())video.cancel();track?.stop();drill?.release(true);if(state==='play')pause();else if(state==='yard')clear()}
function foreground(){if(!courtLost&&!document.hidden){away=false;audio()}}
if(!session){
 document.addEventListener('visibilitychange',()=>document.hidden?hide():foreground());
 window.addEventListener('focus',foreground);window.addEventListener('pageshow',foreground);
 window.addEventListener('blur',hide);window.addEventListener('pagehide',hide)
}
let portraitLayout=innerHeight>innerWidth;
window.addEventListener('resize',()=>{
 if(portraitLayout!==(innerHeight>innerWidth)){
  portraitLayout=!portraitLayout;
  if(state==='play'||state==='yard')clear()
 }
 if(!courtLost)view?.resize();
 if(card==='creation'&&!platformPage&&bridge.allowed()&&!nameTyped)mountName();if(platformPage==='rename'&&!newName)readRename();if(state==='story'&&sceneCard)view.render(sceneCard,0);if(state==='pause'){if(overlay.classList.contains('inspect'))view.portrait(match);else view.render(match,0)}if(stickId!==null)resetStick()});
// On phones a GPU context can disappear after the loading cover has already
// been removed. Freeze the simulation and let Three restore its own resources.
let courtLost=false,reloadTimer;
$('reloadCourt').onclick=()=>window.location.reload();
function offerReload(){
 if(!courtLost)return;
 $('restoreMessage').textContent=writeOK?'画面未恢复，重新加载会结束当前对局':'存档未写入，请先等待画面恢复';
 $('reloadCourt').hidden=false
}
$('court').addEventListener('webglcontextlost',e=>{
 e.preventDefault();
 if(window.courtBoot?.locked){window.courtBoot.fail('球场画面已中断，请重试');return}
 if(courtLost)return;
 courtLost=true;
 hide();cancelAnimationFrame(film);lobbyDrag=null;
 $('restoreCourt').hidden=false;$('reloadCourt').hidden=true;
 $('restoreMessage').textContent='正在恢复球场';
 reloadTimer=setTimeout(offerReload,8000)
});
$('court').addEventListener('webglcontextrestored',()=>{
 if(!courtLost)return;
 // The renderer also handles this event. Wait until all listeners have run.
 requestAnimationFrame(()=>{
  if(!courtLost||$('court').getContext('webgl2')?.isContextLost?.())return;
  try{
   view.resize();last=performance.now();round=0;
   if(state==='home'){
    if(lobbyScene)view.render(lobbyScene,0);
    if(overlay.hidden)startLobby(true)
   }else{
    const scene=state==='story'?sceneCard:match;
    if(scene)view.render(scene,0);
    const loop={story:warmFrame,yard:walk,demo:demoFrameLoop}[state];
    if(loop)film=requestAnimationFrame(loop)
   }
   clearTimeout(reloadTimer);courtLost=false;$('restoreCourt').hidden=true;foreground()
  }catch{offerReload()}
 })
});

// Each demonstration uses the live match physics, rig and action inputs, without saving a result.
const demoIds=['bounce','combo','jumper','fingerRoll','slam','face','passDemo','boards'];
// Motion names share one input recipe across keyboard layouts and touch.
const sequences=[
 [
  ['dribble','自由运球','观察换手和拍球节奏'],
  ['cross','大幅变向','横向 ＋ {move}'],
  ['turn','转身运球','斜向篮筐 ＋ {move}'],
  ['split','胯下运球','斜后方 ＋ {move}'],
  ['stepback','后撤步','背离篮筐 ＋ {move}'],
  ['wrap','背后运球','横向，双击{move}'],
  ['stride','交叉步','朝篮筐，双击{move}'],
  ['hesi','拜佛','松方向，双击{move}'],
  ['sham','山姆高德','后拉，双击{move}']
 ],
 [['combo','三连击','贴近对手，连按三次{fight}'],
  ['dragon','降龙十八掌 · 亢龙有悔','朝篮筐，{tech}，命中再按'],
  ['lion','狮子吼','松方向，{tech}'],
  ['frog','蛤蟆功','后拉，{tech}'],
  ['redirect','借力打力','对手起手时，横向 ＋ {tech}']],
 [
  ['pullup','急停跳投','跑动中按住{shot}，绿区松手'],
  ['jumper','定点跳投','站定按住{shot}，绿区松手'],
  ['fade','后撤步跳投','后撤步时按{shot}']
 ],
 [['layup','三步上篮','冲到篮下按{lay}'],['jelly','果冻上篮','靠近篮筐，横向 ＋ {lay}'],
  ['float','抛投','禁区边缘朝筐轻点{shot}'],
  ['hook','勾手','近筐斜后 ＋ {shot}'],
  ['bank','背身勾手打板','近筐正后 ＋ {shot}']],
 [
  ['reverse','转身背扣','冲到篮下，横向 ＋ {slam}'],
  ['line','罚球线起扣','飞龙真气满，罚球线附近{super}'],
  ['poster','隔人骑扣','有人守筐，正面冲到篮下按{slam}'],
  ['dunk','单手暴扣','冲到篮下按{slam}']
 ],
 [],[['pass','满级传球','按{pass}，看青圈队友接球'],
  ['behind','背身传球','队友在身后，按{pass}']],
 [['board','卡位摘板','按住{box}，圈变金时按{jump}']]
];
let variation=0;
function selectMove(step){
 const variants=sequences[demoIndex];
 $('moveStrip').hidden=!variants.length;
 if(!variants.length)return;
 variation=(variation+step+variants.length)%variants.length;
 const [,name,hint]=variants[variation];
 $('moveName').textContent=name;
 const key=keyLabels(),labels={box:'卡位',jump:'起跳',move:'突破',shot:'投篮',lay:'上篮',slam:'扣篮',fight:'出招',pass:'传球'};
 const combat=fixed()?'「格斗」':'「突破」';
 const clip=variants[variation][0],shot=keysMode?key.shot:'「投篮」',pass=keysMode?key.pass:'「传球」';
 const byRole=fixed()&&(
  demoIndex===0&&clip!=='dribble'?'点'+(keysMode?key.move:'「变向」')+'，根据防守站位自动过人':
  ({layup:'近筐轻点'+shot,jelly:'侧面靠近篮筐，轻点'+shot,float:'中近距离轻点'+shot,
    hook:'近筐侧面被贴防，轻点'+shot,bank:'近筐侧面被贴防，按住'+shot,
    dunk:'篮下按住'+shot,reverse:'从侧面切入，按住'+shot,
    poster:'正面遇到守筐人，按住'+shot,line:'飞龙满气，罚球线点格斗有机会触发',
    pass:'点'+pass+'，青圈队友接球',behind:'队友在身后，点'+pass+'自动背传',
    board:keysMode?'按住变向或抢断键卡位，按 '+key.shot+' 起跳':'按住变向或抢断卡位，圈变金松手起跳'
   })[clip]
 );
 const simpleHint=!keysMode&&easy()&&({
  combo:'贴身按住'+combat+'，命中自动接招',dragon:'朝篮筐，'+combat+'右划，命中再点一次',
  pass:'「突破」左划，青圈队友接球',behind:'队友在身后，「突破」左划背传',board:'按住「突破」卡位，圈变金松手起跳'
 })[variants[variation][0]];
 $('moveHow').textContent=byRole||simpleHint||hint.replace(/\{(\w+)\}/g,(_,id)=>{
  if(id==='tech')return keysMode?key.guard+' ＋ '+key.fight:easy()?combat+'右划松手':prefs.classic?'右滑「出招」':'右摇杆右推松手';
  if(id==='super')return keysMode?'按'+key.super:easy()?combat+'上划松手':prefs.classic?'按「绝技」':'右摇杆上推松手';
  if(!keysMode)return '「'+(easy()&&['lay','slam'].includes(id)?'投篮':labels[id])+'」';
  return ' '+key[({lay:'shot',slam:'shot',box:'move',jump:'shot'})[id]||id]+' 键'
 });
 $('movePrev').hidden=$('moveNext').hidden=variants.length<2
}
for(const [id,dir] of [['movePrev',-1],['moveNext',1]])on(id,()=>{selectMove(dir);initDemo();round=0});
let demoIndex=0,demoFrame=0,playRate=.65;
function demo(index,option=0){
 clear();cancelAnimationFrame(film);
 try{view??=createView($('court'));view.resize()}catch{goHome();show('<h2>请开启 WebGL 2</h2>'+btn('home','返回'));return}
 state='demo';demoIndex=index;home.hidden=hud.hidden=overlay.hidden=$('sound').hidden=true;
 $('showcase').hidden=false;$('rate').hidden=index===5;$('gallery').hidden=index!==5;
 dragPlayer=null;variation=option;selectMove(0);
 demoIds.forEach((id,i)=>$(id).classList.toggle('selected',i===index));
 initDemo();round=0;last=performance.now();film=requestAnimationFrame(demoFrameLoop)
}
function ballCue(text,id,strength){sound(id,strength)}
function initDemo(){
 demoFrame=0;
 const clip=sequences[demoIndex][variation]?.[0];
 if(demoIndex===6){
  const player=hero||draft;
  const c=Road.make(player.name,player.num,1,player.look);c.stats[3]=5;c.crew=[0];c.buddy=0;c.school=0;
  match=new SeasonGame(c,3,ballCue)
 }else match=new Arena(demoIndex===5?2:1,0,false,ballCue);
 const m=match;
 m.demo=demoIndex+1;m.clip=clip;m.drops=[];m.ai=()=>[0,0];
 if(demoIndex===5){
  m.portrait=true;m.owner=null;m.user=m.players[modelId];m.fullBody=fullBody;
  for(const p of m.players){p.x=0;p.z=4.2;p.angle=modelYaw}
  return
 }
 // Keep the user's shirt in every clip, including the isolated max-pass build.
 m.uniform??=[];m.uniform[0]=outfit(hero||{...draft,color:0});
 const p=m.user,q=m.players[1];
 p.x=[0,0,1.3,-1.75,1.31][demoIndex];p.z=[5.4,5.8,4.5,3.33,2.57][demoIndex];
 if(demoIndex===6){
  p.x=-2.94;p.z=4.85;Object.assign(m.players[2],{x:2.94,z:4.5,angle:-1.55});
  Object.assign(m.players[3],{x:6.2,z:.3})
 }
 if(clip==='board'){
  p.x=.18;p.z=1.38;m.demoGuard=true
 }
 if(clip==='float'){p.x=-.51;p.z=3.76}
 if(clip==='hook'||clip==='bank'){p.x=-1.28;p.z=2.21}
 if(clip==='behind'){p.x=-1.48;p.z=3.32;Object.assign(m.players[2],{x:1.64,z:7.1})}
 if(clip==='pullup'){p.z=5.81;p.x=.68}
 if(clip==='fade'){p.z=4.21;p.x=0}
 if(clip==='poster'){p.x=0;p.z=2.81;m.demoGuard=true}
 if(clip==='line'){p.x=.23;p.z=5.71;m.energy=100;m.demoLine=true}
 if(clip==='reverse'){p.x=.4;p.z=2.76}
 if(clip==='jelly'){p.x=-.43;p.z=4.04}
 p.angle=Math.atan2(-p.x,-p.z);
 q.x=demoIndex===1?0:-6.4;q.z=demoIndex===1?p.z-1.04:0;
 if(m.demoGuard)Object.assign(q,{x:-.11,z:.63,angle:0});
 if(demoIndex===1){m.own(q);q.angle=0;if(clip==='frog')q.z=p.z-2.67}
 if(clip==='board'){
  Object.assign(q,{x:.35,z:2.26,angle:Math.PI});
  m.owner=null;m.ball={x:0,y:3.05,z:0};m.rebound(.12,2.02,2.76,true)
 }
 m.hand()
}
function stepDemo(){
 const m=match,i=demoIndex,n=demoFrame++;
 let x=0,z=0;
 const clip=m.clip;
 const tap=(key,dx=0,dz=0)=>{m.input(key,true,dx,dz);m.input(key,false)};
 if(i===0&&variation>=5){
  if(n===26||n===38)tap('move',...({wrap:[-1,0],stride:[0,-1],hesi:[0,0],sham:[0,1]})[clip])
 }else if(i===0&&variation){
  if(n===38){
   const [dx,dz]={cross:[-1,0],turn:[-1,-1],split:[-1,1],stepback:[0,1]}[clip];
   m.input('move',true,dx,dz)
  }
 }else if(i===0){
  // Open on a stationary front view, then push off the outside leg and return.
  if(n>247&&n<=361)x=.87;
  if(n>361&&n<476)x=-.87
 }
 if(i===1&&variation){
  if(n===37)tap('tech',...({dragon:[0,-1],lion:[0,0],frog:[0,1],redirect:[1,0]})[clip]);
  if(n===79&&clip==='dragon'){m.input('fight',true);m.input('fight',false)}
  if(n===46&&clip==='redirect')m.strike(m.players[1],true)
 }
 if(i===1&&!variation&&[43,66,102].includes(n)){m.input('fight',true);m.input('fight',false)}
 if(i===2){
  if(clip==='pullup'&&n<38)z=-.95;
  if(clip==='fade'&&n===18)m.input('move',true,0,1);
  const gather=clip==='fade'?62:38;
  if(n===gather||n===gather+71)m.input('shot',n===gather)
 }else if(i===3&&variation>=2){
  if(n===34)tap('shot',...({float:[0,-1],hook:[.26,.97],bank:[-.51,.86]})[clip])
 }else if(i===3||i===4){
  if(n<40){x=clip==='layup'?.38:clip==='dunk'?-.4:0;z=-.82}
  if(n===40){
   if(m.demoLine)m.input('super',true);
   else m.input('shot',true,clip==='jelly'||clip==='reverse'?1:0,0)
  }
 }else if(i===7){
  if(n===1)m.input('move',true);
  if(n===48){m.input('shot',true);m.input('move',false)}
 }else if(clip==='behind'){
  if(n===35)tap('pass',.62,.78)
 }else if(i===6&&(n===35||n===144))m.input('pass',true);
 m.tick(1/120,x,z);
 if(demoFrame>=(i===0&&variation?167:[564,225,320,variation>=2?297:247,229,0,244,169][i]))initDemo()
}
function demoFrameLoop(t){
 if(state!=='demo')return;
 if(document.hidden){last=t;film=requestAnimationFrame(demoFrameLoop);return}
 if(demoIndex===5){
  const dt=cap((t-last)/1000,0,.08);last=t;
  match.elapsed+=dt;
  const p=match.user;
  p.angle=modelYaw+(dragPlayer?0:.082*Math.sin(match.elapsed*.81));
  view.render(match,dt);film=requestAnimationFrame(demoFrameLoop);return
 }
 const dt=cap((t-last)*playRate/1000,0,.1);last=t;round+=dt;
 while(round>=1/120){stepDemo();round-=1/120}
 view.render(match,dt);film=requestAnimationFrame(demoFrameLoop)
}
on('demo',()=>demo(4));on('exitDemo',exitMotion);
demoIds.forEach((id,i)=>on(id,()=>demo(i)));
on('rate',()=>{playRate=playRate===1?.35:playRate===.35?.65:1;$('rate').textContent=playRate+'×'});
let modelId=0,modelYaw=-.26,dragPlayer=null,fullBody=false;
function choosePlayer(dir){
 modelId=(modelId+dir+4)%4;modelYaw=-.26;dragPlayer=null;initDemo()
}
on('prevPlayer',()=>choosePlayer(-1));on('nextPlayer',()=>choosePlayer(1));
on('focusPlayer',()=>{match.fullBody=fullBody=!fullBody;$('focusPlayer').textContent=fullBody?'近景':'全身'});
const gallery=$('gallery'),screenX=e=>innerWidth<innerHeight?e.clientY:e.clientX;
gallery.onpointerdown=e=>{
 if(e.target!==gallery||dragPlayer)return;
 gallery.setPointerCapture(e.pointerId);dragPlayer={id:e.pointerId,x:screenX(e),start:match.user.angle}
};
gallery.onpointermove=e=>{
 if(e.pointerId!==dragPlayer?.id)return;
 modelYaw=dragPlayer.start+(screenX(e)-dragPlayer.x)*7.3/Math.max(innerWidth,innerHeight)
};
gallery.onpointerup=gallery.onlostpointercapture=gallery.onpointercancel=e=>{
 if(e.pointerId===dragPlayer?.id)dragPlayer=null
};
// Local career hub. Test previews never touch a user's save or collection.
let warnedStore=false,hero=null,writeOK=true,draft={name:Road.defaultName(),num:1,root:0,look:Looks.preset()},yard=null,card='',pending=-1,detail=0;
try{if(!rehearsal)hero=Road.load(saves)}catch{}
let toastTimer,platformPage='',resumeAt='home',nameTyped=false;
const crest=i=>'<i class="crest" style="--mx:'+i%3*50+'%;--my:'+Math.floor(i/3)*50+'%"></i>';
function flash(message,id=-1){
 const banner=$('glory');banner.hidden=false;
 banner.innerHTML=(id<0?'':crest(id))+'<span>'+message+'</span>';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>banner.hidden=true,2800)
}
const bridge=League.connect(platform,flash,rehearsal||!!trialPrefix,session);
const totals=()=>League.tally(prefs,hero);
function honor(m){
 if(rehearsal||m&&(!m.finished||m.practice!==-1))return;
 const data=League.tally(prefs,hero,m),old=prefs.earned||[];
 const diff=League.badges.filter(([id])=>data.won.includes(id)&&!old.includes(id));
 if(diff.length||data.combo!==!!prefs.triple||(prefs.duoBest||0)!==data.values[1]){
  prefs.duoBest=data.values[1];prefs.earned=data.won;prefs.triple=data.combo;save();
  if(diff.length&&(m||state!=='home'))flash('成就解锁　'+diff.map(b=>b[1]).join(' · '),League.badges.indexOf(diff[0]))
 }
 bridge.sync(data)
}
// A warm-up scene shares the game renderer. Never advance a match or touch a
// save here. Stop the loop while any menu, demo, or real game owns the screen.
let lobbyScene=null,lobbyDrag=null,lobbyAt=0,lobbyFacing=.19;
function refreshHome(){
 const player=hero||{...draft,xp:0,color:0},rank=hero?.rank||0;
 $('playerKit').innerHTML=shirt(outfit(player));
 $('lobbyName').textContent=player.name;
 $('lobbyTitle').textContent=hero?Road.badges(hero):'无名小卒';
 $('lobbyLv').textContent='Lv.'+(hero?Road.level(hero):1);
 $('xpBar').style.width=player.xp%100+'%';
 $('lobbyXP').textContent=player.xp%100+' / 100 XP';
 $('journey').setAttribute?.('aria-label',titleTag());
 $('beginStage').textContent=rank<S.length?'第 '+stamp(rank+1)+' 战 · '+S[rank].title:'回大院开灯';
}
function startLobby(prepared=false){
 if(state!=='home'||home.hidden||!overlay.hidden||!$('court')?.getContext)return;
 cancelAnimationFrame(film);lobbyAt=0;lobbyDrag=null;if(!prepared)lobbyScene=null;
 film=requestAnimationFrame(lobbyFrame)
}
function lobbyFrame(t){
 if(state!=='home'||home.hidden||!overlay.hidden)return;
 if(!lobbyScene||!document.hidden&&t-lobbyAt>=(still?500:33)){
  try{
   if(!lobbyScene){
    view??=createView($('court'));view.resize();
    lobbyScene=lobbyPlayerScene();
   }
   const dt=still||!lobbyAt?0:Math.min(.07,(t-lobbyAt)/1000);
   lobbyScene.yaw=lobbyFacing;lobbyScene.warm(dt);view.render(lobbyScene,dt);lobbyAt=t;
   home.classList.toggle('ready',true)
  }catch(err){home.classList.toggle('ready',false);console.warn('Court preview unavailable',err);return}
 }
 film=requestAnimationFrame(lobbyFrame)
}
const spinLobby=$('spinLobby');
spinLobby.onpointerdown=e=>{
 if(lobbyDrag)return;
 lobbyDrag={id:e.pointerId,x:screenX(e),yaw:lobbyFacing};
 spinLobby.setPointerCapture(e.pointerId)
};
spinLobby.onpointermove=e=>{
 if(e.pointerId!==lobbyDrag?.id)return;
 lobbyFacing=lobbyDrag.yaw+(screenX(e)-lobbyDrag.x)*12/Math.max(innerWidth,innerHeight);
 if(still)lobbyAt=-1000
};
spinLobby.onlostpointercapture=spinLobby.onpointercancel=spinLobby.onpointerup=()=>lobbyDrag=null;
on('wardrobe',()=>{audio();sound('tick');beginLook()});
on('lobbyPlayer',()=>{audio();sound('tick');hero?profile():beginLook()});
function closeLeague(){
 if(platformPage==='terms'){
  if(!bridge.allowed())bridge.use(false);
  return resumeLeague()
 }
 const rename=platformPage==='rename';
 platformPage='';bridge.unmount();
 if(rename)return archive();
 goHome()
}
function terms(back){
 resumeAt=back;platformPage='terms';
 const connected=bridge.allowed();
 show('<div class="consent"><h2>TapTap 球员服务</h2>'+
 '<p>开启后，仅将当前账号在本机的最佳成绩和成就提交到 TapTap。平台排行榜会展示你的名次和账号资料。</p>'+
 '<p>球员名可单独授权使用 TapTap 昵称，取前六个汉字、字母或数字。本机按 TapTap 账号分别保存球员名和进度，不读取好友列表。</p>'+
 '<p>可在排行榜内关闭同步。关闭后停止上报，已提交的成绩仍由平台保留。</p>'+
 '<footer>'+btn('t-skip',connected?'返回':'仅本机游玩')+btn(connected?'t-off':'t-on',connected?'关闭同步':'同意并开启','gold')+'</footer></div>')
}
function resumeLeague(){
 const back=resumeAt;platformPage='';
 if(back==='name'){createCard(bridge.allowed());return}
 if(back==='rename'){if(bridge.allowed())renameCard();else archive();return}
 if(back==='home')return goHome();
 hub(back)
}
function mountName(force=false){
 const el=panel.querySelector?.('.nameLink');if(!el)return;
 const currentName=$('heroName');
 bridge.nick(el,name=>{
  if(card!=='creation'||$('heroName')!==currentName||!force&&nameTyped)return;
  currentName.value=Road.clean(name);nameTyped=true;previewPrint();
  el.textContent='已使用 TapTap 昵称'
 },force)
}
// Existing saves retain the original jersey until the player confirms.
let newName='';
function readRename(manual=false){
 const el=panel.querySelector?.('.nameLink');if(!el)return;
 bridge.nick(el,name=>{if(platformPage==='rename')renameCard(Road.clean(name))},manual)
}
function renameCard(value=''){
 platformPage='rename';newName=value;
 show('<div class="consent"><h2>更换球员名</h2><p>当前球员　'+hero.name+'　#'+Road.jerseyNo(hero.num)+'</p>'+
  '<p>'+(value?'新球员名　'+value:'可使用 TapTap 昵称的前六个汉字、字母或数字。')+'</p>'+
  '<p>仅修改本机球员名和球衣背印，原有生涯进度保留。</p><footer>'+btn('t-back','取消')+
  (value?btn('t-apply','确认换名','gold'):btn('t-read','使用 TapTap 昵称','nameLink'))+'</footer></div>');
 if(!value)readRename()
}
function hub(tab='rank',active=0){
 platformPage=tab;const data=totals(),isRank=tab==='rank',online=bridge.allowed();
 const supported=isRank?bridge.hasBoards():bridge.hasBadges();
 const tabBar='<header>'+btn('t-back',backIcon+'大厅')+'<nav>'+btn('t-rank','排行榜',isRank?'current':'')+btn('t-badges','成就',isRank?'':'current')+'</nav>'+
 (supported||online?btn('t-terms',online?'已开启同步':'连接 TapTap','switchTap'):'<small>本机战绩</small>')+'</header>';
 const badge=League.badges[active],has=id=>data.won.includes(id),value=data.values;
 const ranks=League.boards.map(([id,title,rule,unit],i)=>'<div class="ranking">'+crest(i?6:3)+'<div><strong>'+title+'</strong><small>'+rule+'</small></div><div class="rankValue"><b>'+ (value[i]||'—')+'</b>'+unit+'</div>'+
 (bridge.hasBoards()?btn('t-open',online?'查看榜单':'开启同步','gold',i):'')+'</div>').join('');
 const tiles=League.badges.map(([id,label],i)=>btn('t-badges',crest(i)+'<span>'+label+'</span>',(i===active?'current ':'')+(has(id)?'earned':'dim'),i)).join('');
 const medals='<div class="trophyRoom"><div class="tiles">'+tiles+'</div><div class="badgeInfo">'+crest(active)+'<strong>'+badge[1]+'</strong><span>'+badge[2]+'</span><b>'+(has(badge[0])?'已解锁':'待挑战')+'　·　'+data.won.length+' / 9</b>'+
 (bridge.hasBadges()?btn('t-show',online?'TapTap 成就':'开启同步','gold'):'')+'</div></div>';
 const tip=!supported?(inClient?'当前客户端暂不支持此功能，已显示本机记录':''):
  online?'TapTap　·　上榜和解锁状态以平台为准':isRank?'开启同步后可提交本机最佳成绩':'开启同步后可提交本机成就';
 const hint=tip?'<div class="hallHint">'+tip+'</div>':'';
 show('<div class="hall">'+tabBar+'<div class="case">'+(isRank?ranks:medals)+'</div>'+hint+'</div>');
 if(online)bridge.sync(data)
}
function leagueAction(k,i){
 if(k==='back')return closeLeague();
 if(k==='rename'&&hero)return bridge.allowed()?renameCard():terms('rename');
 if(k==='read'&&platformPage==='rename')return readRename(true);
 if(k==='apply'&&platformPage==='rename'&&newName&&hero){
  hero.name=newName;newName=platformPage='';persist();refreshHome();return enterYard()
 }
 if(k==='name'){
  draftInputs();
  if(!bridge.allowed())return terms('name');
  return mountName(true)
 }
 if(k==='terms')return terms(platformPage);
 if(k==='rank'||k==='badges')return hub(k,i);
 if(k==='open'||k==='show'){
  if(!bridge.allowed())return terms(platformPage);
  return k==='open'?bridge.open(i):bridge.show()
 }
 if(k==='on')return bridge.enable(ok=>{
  if(!ok||platformPage!=='terms')return;
  prefs.tapConsent=1;save();honor();resumeLeague()
 });
 if(k==='off'||k==='skip'){
  if(k==='off'||!bridge.allowed()){bridge.use(false);prefs.tapConsent=0;save()}
  resumeLeague()
 }
}
on('league',()=>hub('rank'));on('medals',()=>hub('badges'));

const C=Road.cast,S=Road.stages,lastStage=S.length-1;
const opponent=s=>s.rival>7?C[s.rival].title:s.rival===6?'金城队':C[s.rival].name;
const format=s=>(s.team?(s.full?'全场 ':'半场 '):'')+s.size+'V'+s.size;
const cb=(key,label,value=0,cls='')=>btn('c-'+key,label,cls,value);
const star=n=>'<span class="stars">'+'★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i></span>';
function shirt(u){
 const paint='#'+u.color.toString(16).padStart(6,'0');
 const ink=[0xd74c23,0x388372,0xbb3322,0x4555aa,0x993945,0xe62423].includes(u.color)?'#fff3d9':'#1d1b15';
 return '<svg class="shirt" viewBox="0 0 50 54" aria-hidden="true"><path fill="'+paint+'" stroke="#fff5d355" d="M9 5 18 2Q25 16 32 2L41 5Q38 18 46 21L45 51H5L4 21Q12 18 9 5Z"/><path stroke="'+ink+'" opacity=".66" stroke-width="1.6" fill="none" d="M15 4Q25 22 35 4M6 46H44"/><text x="25" y="37" text-anchor="middle" fill="'+ink+'" font-size="24" font-family="Arial" font-weight="900">'+u.no+'</text></svg>'
}
const stamp=n=>String(n).padStart(2,'0');
const caption=()=>rehearsal?(inClient?'临时试玩 · 不存档':'预览 · 不存档'):!writeOK||saves.status()==='error'?'存档异常 · 请勿关闭':
 saves.status()==='pending'?'正在存档…':saves.status()==='web'?'仅网页存档 · 重进可能丢失':'本机自动存档';
const savedDetail=()=>writeOK&&!rehearsal&&saves.status()==='ok'?'':'　·　'+caption();
function refreshSaving(){
 $('roadSave').textContent=caption();
 const note=panel.querySelector?.('[data-save-state]');
 if(note)note.textContent=note.dataset.saveState==='short'?savedDetail():caption();
 const bonus=panel.querySelector?.('.bonusXP[data-waiting]');
 if(bonus&&saves.status()==='ok'&&match&&canOfferBonus(match)){
  bonus.hidden=false;bonus.removeAttribute('data-waiting')
 }
}
saves.onStatus(status=>{
 if(!hero)return;
 refreshSaving();
 if(status==='web'||status==='error')flash('未能确认平台存档，请勿关闭游戏')
});
const titleTag=()=>hero?'继续生涯':'江湖生涯';
function persist(completed){
 const previous=writeOK;
 if(!rehearsal)try{writeOK=Road.save(hero,saves)}catch{writeOK=false}
 honor(completed);
 if(previous&&!writeOK)flash('存档失败，请勿关闭游戏')
 else if(!previous&&writeOK)flash('已恢复自动存档')
 else if(hero&&!rehearsal&&saves.status()==='web'&&!warnedStore){
  warnedStore=true;flash('仅保存到网页，平台存档暂不可用')
 }
 $('beginText').textContent=titleTag();refreshSaving()
}
$('beginText').textContent=titleTag();
function askImport(){
 if(!session?.active()||hero||saves.unread())return;
 show('<div class="consent"><h2>导入本机旧生涯</h2>'+
  '<p>旧版本未记录所属账号。仅当这台设备上的旧生涯属于你，且已登录原账号时，才确认导入。</p>'+
  '<p>旧生涯仅可关联一个账号。保留原始备份，不导入快速赛成绩和同步授权。导入后需自行开启上榜。</p>'+
  '<footer>'+btn('home','取消')+btn('import','这是我的旧档，确认导入','gold')+'</footer></div>')
}
async function restoreLegacy(){
 if(!session?.active()||hero||saves.unread())return;
 cancelAnimationFrame(film);
 show('<h2>正在核对旧生涯…</h2>');
 try{
  const imported=await importCourtCareer(session,saves,()=>localStorage);
  if(imported){
   bridge.use(false);prefs.tapConsent=0;hero=imported;
   $('beginText').textContent=titleTag();goHome();
   return flash('已导入旧生涯，平台同步已关闭')
  }
 }catch{}
 show('<div class="consent"><h2>未能导入</h2><p>没有可用的旧档、旧档已关联，或暂时无法验证。请确认原账号、网络和存储状态后重试。</p><footer>'+btn('home','回大厅','gold')+'</footer></div>')
}
function openCareer(){
 if(!hero&&saves.unread()){
  show('<h2>暂时读不到生涯</h2><p>为保护原有进度，暂不创建新档。你可以先玩快速赛，或重新读取存档。</p><footer>'+btn('home','回大厅')+btn('retryCareer','重新读取','gold')+'</footer>');return
 }
 hero?enterYard():beginLook()
}
on('journey',()=>{audio();sound('tick');openCareer()});
const ribbon=(label,small='')=>'<div class="scriptTitle"><strong>'+label+'</strong><span>'+small+'</span></div>';

const foot=(left,right)=>'<div class="chapterFoot">'+left+right+'</div>';
let sceneCard=null;
const still=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
const arrow=svg('<path d="M3 12h17m-7-7 7 7-7 7"/>');
const backIcon=svg('<path d="M15 5 8 12l7 7"/>');
const infoIcon=svg('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-10v.5"/>');
const spinIcon=svg('<path d="M6 8C-.5 9 0 16 12 16c12 0 12.5-7 6-8M9 12l4 4-4 4"/>');
const spinArea='<div class="turn" id="spinKit">'+spinIcon+'</div>';
function turnPlayer(){
 const pad=$('spinKit');if(!pad)return;
 let turn;
 pad.onpointerdown=e=>{
  if(turn)return;
  turn={id:e.pointerId,x:screenX(e),yaw:sceneCard.yaw};
  pad.setPointerCapture(e.pointerId)
 };
 pad.onpointermove=e=>{
  if(turn?.id!==e.pointerId)return;
  sceneCard.yaw=turn.yaw+(screenX(e)-turn.x)*11/Math.max(innerWidth,innerHeight);
  if(still){sceneCard.warm(0);view.render(sceneCard,0)}
 };
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=()=>turn=null
}
// Reuse the actual opening, then let its subtitle carry the scene into the next
// contest. The regular archive only plays won stages. The review URL is isolated.
// The player sets the reading pace. Existing saves can revisit the opening
// from the chapter map without entering another match or receiving a reward.
let originBack='yard';
function originScene(n,back=originBack){
 const pages=Road.prologue(hero);if(!pages[n])return;
 originBack=back;
 const [title,line]=pages[n],end=n===pages.length-1;
 const progress=pages.map((_,j)=>'<i class="'+(j===n?'now':j<n?'read':'')+'"></i>').join('');
 const first=back==='yard'&&!hero.rank&&!hero.runs[0].games;
 const controls='<div class="chapterHead"><div class="filmSteps">序章'+progress+'</div>'+
  cb(first?'brief':back,back==='map'?'回江湖路':back==='archive'?'回荣誉簿':'跳过',0,'skipOrigin')+'</div>';
 const slide='<div class="openingCaption"><strong>'+title+'</strong><div>'+line+'</div></div>';
 const nav='<div class="tipoff">'+(n?cb('opening',backIcon+'上一幕',n-1,'aux'):'')+
  cb(end?(first?'brief':back):'opening',(end?(first?'第一战':back==='yard'?'进大院':'看完了'):'下一幕')+arrow,end?0:n+1,'serve')+'</div>';
 scenePage('brief originFilm',7,controls+slide+nav,0,n)
}
let reel=null;
function storyPage(i,paused=false){
 const end=review?S.length:hero.rank;
 if(i<0||i>=end)return;
 const s=S[i],atEnd=i===end-1;
 pending=i;reel={i,end,time:0,paused};
 const next=atEnd?(end===S.length?cb('lights','回大院'+arrow):cb('next','继续征战'+arrow)):cb('scene','下一幕'+arrow,i+1);
 const top='<div class="chapterHead">'+cb('map',backIcon+'江湖路')+
  '<nav>'+(i?cb('scene',backIcon+'上一幕',i-1):'')+cb('holdStory',paused?'播放':'暂停',0,'holdStory')+next+'</nav></div>';
 const text='<div class="subtitles"><small>第 '+stamp(i+1)+' 战　'+s.title+'</small>'+
  '<div class="spoken"><b>'+C[s.rival].name+'</b>'+s.line+'</div><div class="narrated">'+s.after+'</div></div>';
 scenePage('brief reel',s.rival,top+text+'<div class="tipoff">'+cb('brief','上场'+arrow,i,'takeFloor')+'</div><i class="reelTime"></i>',s.venue,i)
}
function runReel(dt){
 if(reel.paused||document.hidden)return false;
 reel.time+=dt;
 const node=panel.querySelector('.reel');
 const elapsed=reel.time,duration=8.4;
 if(node){
  node.classList.toggle('after',elapsed>=3.25);
  node.style.setProperty('--played',Math.min(1,elapsed/duration))
 }
 if(elapsed<duration)return false;
 if(reel.i+1<reel.end){storyPage(reel.i+1);return true}
 reel.paused=true;
 const button=panel.querySelector('.holdStory');if(button)button.textContent='重播';
 return false
}
function lights(){
 if(review){
  hero=Road.make();Object.assign(hero,{rank:S.length,played:S.length,wins:S.length,school:0,learned:[0],buddy:0,crew:Cup.available.slice()});
  for(const r of hero.runs)Object.assign(r,{games:1,stars:1,best:[21,17]});
  persist()
 }
 enterYard()
}
let returnFromDojo=null;
function dojo(id=0){
 const ids=Arts.ids,k=ids.indexOf(id),art=Arts.styles[id],count=ids.length;
 if(!art)return;
 const top='<div class="chapterHead">'+cb('dojoExit',backIcon+'返回')+
  '<nav>'+cb('pace','慢放',0,'slowArt')+cb('arts',backIcon+'上一位',ids[(k+count-1)%count])+
  cb('arts','下一位'+arrow,ids[(k+1)%count])+'</nav></div>';
 const title=id>=12?'主角 · '+Arts.label(id):Arts.label(id);
 const text='<div class="subtitles"><small>'+stamp(k+1)+' / '+count+'　'+title+'</small>'+
  '<div class="steps">'+art.steps.split(' · ').map(t=>'<b>'+t+'</b>').join('<i>›</i>')+'</div></div>'+
  '<div class="signatureNote"><small>'+(keysMode?'长按 '+keyLabels().fight:fixed()?'格斗右划按住':easy()?'突破右划按住':'长按出招')+'</small><strong>'+art.name+'</strong><div>'+art.desc+'</div></div>';
 scenePage('brief reel dojo',id,top+text)
}
function warmFrame(t){
 if(state!=='story')return;
 if(document.hidden||videoOpen){last=t;film=requestAnimationFrame(warmFrame);return}
 // Cap decorative scenes at 30 fps. No time debt on tab changes.
 if(t-last>=(still&&!(sceneCard instanceof Sparring)?350:32)){
  const dt=cap((t-last)/1000,0,still?.45:.1);last=t;
  if(card==='brief reel'){
   if(runReel(dt))return;
   if(reel.paused){film=requestAnimationFrame(warmFrame);return}
  }
  if(sceneCard instanceof Sparring){
   sceneCard.warm(dt);
   panel.querySelector('.dojo').classList.toggle('second',sceneCard.special);
   panel.querySelectorAll('.steps b').forEach((node,i)=>node.classList.toggle('live',i===sceneCard.beatIndex&&!sceneCard.special))
  }else sceneCard.warm(still?0:dt);
  view.render(sceneCard,still?0:dt)
 }
 film=requestAnimationFrame(warmFrame)
}
function scenePage(name,pic,markup,venue=0,stage=-1){
 clear();cancelAnimationFrame(film);
 try{view??=createView($('court'));view.resize()}catch{
  goHome();show('<h2>需要 WebGL 2</h2>'+btn('home','返回'));return
 }
 const keep=(stage<0||sceneCard?.intro===stage+1)&&state==='story'&&card===name&&sceneCard?.venue===venue&&sceneCard.uniform[1]===C[pic];
 state='story';card=name;home.hidden=$('sound').hidden=true;
 const wearer=hero||{...draft,color:0};
 const actor=name==='fitting'?{...wearer,look:fitting}:wearer;
 if(name==='fitting'&&!hero&&!nameTyped)actor.name=Road.defaultName(fitting);
 if(name==='quickPick'){
  if(!keep||sceneCard.school!==prefs.school)sceneCard=new SchoolPreview(actor,prefs.school)
 }else if(name==='brief originFilm')sceneCard=new OriginScene(actor,stage);
 else if(name==='brief reel dojo')sceneCard=new Sparring(actor,pic);
 else if(name==='squad'||name==='champion')sceneCard=new TeamPhoto(hero,name,swapSeat,name==='squad'?S[pending]:null);
 else if(stage>=0){
  if(!keep)sceneCard=new Faceoff(actor,stage)
 }
 else if(!keep)sceneCard=new Warmup(actor,name,pic,venue);
 else sceneCard.uniform[0]=outfit(actor);
 show('<div class="chapter '+name+'">'+markup+'</div>');
 if(stage>=0&&review&&name==='brief'){
  for(const [cls,label] of [['prevClip','上一战'],['nextClip','下一战']])panel.querySelector('.'+cls)?.setAttribute('aria-label',label)
 }
 turnPlayer();
 last=performance.now();view.render(sceneCard,0);film=requestAnimationFrame(warmFrame)
}
function sheet(name,pic,tag,title,body,buttons,back='yard',value=0,venue=0){
 const head='<div class="chapterHead">'+cb(back,backIcon+(back==='brief'?'赛前':back==='map'?'江湖路':'大院'),value)+'<span>'+tag+'</span></div>';
 scenePage(name,pic,head+(['squad','champion'].includes(name)?'':spinArea)+'<div class="folio">'+title+body+'</div>'+buttons,venue)
}
// Changes stay in the fitting room until the player confirms.
let fitting=null,fitBack='yard';
function beginLook(){
 if(!hero&&saves.unread())return openCareer();
 fitBack=hero&&state!=='home'?card==='clothes'?'clothes':'yard':'home';
 fitting=Looks.normal(hero?.look||draft.look);
 editLook(true)
}
function editLook(close){
 const f=fitting,woman=f.model>=8;
 const step=(name,key,value)=>{
  const adjust=(n,which)=>cb(key,backIcon,n,'nudge '+which).replace('<button ','<button aria-label="'+(n<0?'上一个':'下一个')+name+'" ');
  return '<div class="adjust"><span>'+name+'</span>'+adjust(-1,'less')+'<strong>'+value+'</strong>'+adjust(1,'more')+'</div>'
 };
 const zoom=cb('zoomLook',close?'全身':'近景',0,'fitLens');
 const legacy=session&&!hero?btn('legacy','导入旧生涯'):'';
 const head='<div class="chapterHead">'+cb(fitBack,backIcon+'返回',hero?.wear??0)+legacy+zoom+'</div>';
 const select='<div class="sex">'+cb('sex','男球员',0,woman?'':'picked')+cb('sex','女球员',1,woman?'picked':'')+'</div>';
 const rows=step('脸型','face',Looks.faces[f.model])+step('发型','hair',Looks.hair[f.cut])+
  step('身高','height','<output id="cm">'+f.height+' cm</output>')+
  '<input id="stature" type="range" aria-label="身高（厘米）" min="165" max="210" step="1" value="'+f.height+'">'+
  step('体型','frame',Looks.frame[f.body]);
 const action=cb('acceptLook',hero?'保存造型':'下一步'+arrow,0,'serve');
 scenePage('fitting',7,head+spinArea+'<div class="appearance"><div class="fitTitle">球员造型<small>'+stamp(f.model+1)+' / 12</small></div>'+select+rows+action+'</div>');
 if(card!=='fitting')return;
 sceneCard.zoom=close;
 view.render(sceneCard,0);
 const bar=$('stature');
 if(bar)bar.oninput=()=>{
  fitting.height=+bar.value;
  $('cm').textContent=fitting.height+' cm';
  sceneCard.uniform[0].height=fitting.height;
  sceneCard.zoom=false;
  panel.querySelector('.fitLens').textContent='近景';
  view.render(sceneCard,0)
 }
}
function fitAction(key,n){
 if(key==='acceptLook'){
  if(hero){
   hero.look=Looks.normal(fitting);
   persist();if(fitBack==='home')goHome();else enterYard()
  }else{
   draft.look=Looks.normal(fitting);
   if(!nameTyped)draft.name=Road.defaultName(draft.look);
   createCard()
  }
  fitting=null;return
 }
 if(key==='zoomLook')return editLook(!sceneCard.zoom);
 const f=fitting;
 if(key==='sex'){
  if((f.model>=8)===!!n)return;
  fitting=Looks.preset(n?8:0,n?6:5,f.height,f.body)
 }else if(key==='frame')f.body=(f.body+n+4)%4;
 else if(key==='hair'){
  const choices=Looks.cuts(f.model);
  f.cut=choices[(choices.indexOf(f.cut)+n+choices.length)%choices.length]
 }
 else if(key==='height')f.height=cap(f.height+n,165,210);
 else if(key==='face')f.model=f.model>=8?8+(f.model-8+n+4)%4:(f.model+n+8)%8;
 editLook(!['height','frame'].includes(key))
}

function createCard(forceName=false){
 const options=Road.roots.map(([title],i)=>cb('origin',title,i,i===draft.root?'picked':'')).join('');
 scenePage('creation',7,'<div class="chapterHead">'+cb('looks',backIcon+'外形')+'</div>'+spinArea+
 '<div class="enroll"><div class="enrollTitle">新球员'+(bridge.available()?btn('t-name','使用 TapTap 昵称','nameLink'):'')+'</div>'+
 '<div class="identity"><label>球员名<input id="heroName" aria-label="球员姓名" maxlength="6" autocomplete="off" spellcheck="false" value="'+draft.name+'"></label><label>球衣号码<input id="heroNum" aria-label="球衣号码" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="'+Road.jerseyNo(draft.num)+'"></label></div>'+
 '<div class="plays">'+options+'</div><div class="bonus">'+Arts.styles[12+draft.root].name+'　·　'+Road.roots[draft.root][1]+' 各 +1</div>'+
 cb('make','开启生涯'+arrow,0,'serve')+'</div>');
 for(const key of ['heroName','heroNum']){
  const input=$(key);if(!input)continue;
  input.onfocus=()=>input.select();
  input.oninput=e=>{if(key==='heroName'){nameTyped=true;bridge.unmount();const link=panel.querySelector?.('.nameLink');if(link)link.textContent='使用 TapTap 昵称'}if(!e.isComposing)previewPrint()};
  input.oncompositionend=previewPrint;
  input.onblur=()=>{previewPrint();input.value=key==='heroName'?draft.name:Road.jerseyNo(draft.num)}
 }
 if(bridge.allowed()&&(!nameTyped||forceName))mountName(forceName);
}
function draftInputs(){
 draft.name=Road.clean($('heroName')?.value??draft.name,draft.look);
 const n=$('heroNum')?.value;
 if(n!==undefined)draft.num=/^\d{1,2}$/.test(n)?+n:1
}
function previewPrint(){
 if(state!=='story'||card!=='creation')return;
 draftInputs();
 sceneCard.uniform[0]=outfit({...draft,color:0});
 // A key stroke may arrive between two animation ticks.
 if(still)view.render(sceneCard,0)
}
function enterYard(){
 bridge.unmount();
 if(!hero)return goHome();
 clear();cancelAnimationFrame(film);
 try{view??=createView($('court'));view.resize()}catch{goHome();show('<h2>需要 WebGL 2</h2>'+btn('home','返回'));return}
 yard??=new Yard(hero,ballCue);yard.apply(hero);yard.path=-1;yard.arrival=null;
 match=yard;card='';state='yard';pending=-1;
 home.hidden=overlay.hidden=$('showcase').hidden=$('sound').hidden=true;
 hud.classList.toggle('walking',true);hud.hidden=$('neighborhood').hidden=false;
 $('roadTag').hidden=true;
 closeMenus();updateAccount();
 $('roadSave').textContent=caption();
 $('trip').innerHTML=(hero.rank===S.length?'冠军堂':'<span><small>第 '+stamp(hero.rank+1)+' 战</small>'+S[hero.rank].title+'</span>')+arrow;
 $('roadSave').textContent=rehearsal||!writeOK||saves.status()!=='ok'?caption():'';
  $('practiceText').textContent=hero.training>=3?'':hero.training+' / 3';
 $('me').hidden=true;last=performance.now();round=0;
 view.render(yard,0);film=requestAnimationFrame(walk)
}
function updateAccount(){
 const points=Road.points(hero);
 $('account').innerHTML=shirt(outfit(hero))+'<span>'+hero.name+' <small>Lv.'+Road.level(hero)+'</small></span>'+(points?'<b>+'+points+'</b>':'')
}
function closeMenus(open=''){
 $('routeList').hidden=open!=='map';$('shortcuts').hidden=open!=='more';
 $('mapKey').classList.toggle('lit',open==='map');$('moreKey').classList.toggle('lit',open==='more')
}
on('mapKey',()=>closeMenus($('routeList').hidden?'map':''));
on('moreKey',()=>closeMenus($('shortcuts').hidden?'more':''));
on('restyle',beginLook);
function travel(i){
 closeMenus();
 if(state!=='yard'||yard.action||yard.charge!==null)return;
 if(dist(yard.user,stops[i])<1.24)visit(i);
 else{yard.path=i;yard.arrival=null;sound('tick')}
}
function visit(i){
 if(i===0)chart();if(i===1)nextGame();if(i===2)master();if(i===3)friends();if(i===4)clothes()
}
function walk(t){
 if(state!=='yard')return;
 if(document.hidden){last=t;film=requestAnimationFrame(walk);return}
 const dt=cap((t-last)/1000,0,.09);last=t;
 const [x,z]=axis();round+=dt;
 const hits=yard.stats.hits;
 while(round>=1/120){yard.tick(1/120,x,z);round-=1/120}
 if(hits!==yard.stats.hits&&hero.training<3){
  hero.training++;
  if(hero.training===3){hero.xp+=100;sound('forge');updateAccount();$('practiceText').textContent='';yard.rewardTime=yard.age+2.2}
  else $('practiceText').textContent=hero.training+' / 3';
  persist()
 }
 if(yard.arrival!=null){const i=yard.arrival;yard.arrival=null;visit(i);return}
 const near=stops.findIndex(o=>dist(yard.user,o)<1.36);
 const free=$('shortcuts').hidden&&$('routeList').hidden;
 $('visit').hidden=near<0||!free||yard.path>=0;$('visit').value=near;
 if(near>=0){
  const label=stops[near].label+' · '+stops[near].action;
  if($('visit').textContent!==label)$('visit').textContent=label
 }
 const note=!writeOK||rehearsal?caption():yard.rewardTime>yard.age?'修为 +100':yard.path>=0?'前往'+stops[yard.path].label:'';
 if($('roadSave').textContent!==note)$('roadSave').textContent=note;
 showMeter(yard.power,yard.aiming);
 view.render(yard,dt);film=requestAnimationFrame(walk)
}
stops.forEach((spot,i)=>on('stop'+i,()=>travel(i)));
on('visit',()=>visit(+$('visit').value));on('trip',()=>nextGame());on('account',()=>profile());
on('exitRoad',goHome);on('atlas',chart);
function shootAround(down){
 if(state!=='yard')return;
 closeMenus();yard.path=-1;
 if(yard.owner===yard.user)yard.input('shot',down)
}
$('practiceShot').onpointerdown=e=>{e.preventDefault();$('practiceShot').setPointerCapture(e.pointerId);shootAround(true)};
$('practiceShot').onpointerup=()=>shootAround(false);
$('practiceShot').onpointercancel=()=>{if(yard)yard.charge=null};
function nextGame(){if(hero.rank===S.length)champion();else previewGame(hero.rank)}
function chart(){
 const active=S[review?lastStage:Math.min(hero.rank,lastStage)].chapter;
 const body=Road.chapters.map((ch,i)=>{
  const levels=S.filter(s=>s.chapter===i);
  const done=levels.filter(s=>hero.runs[s.index].stars).length;
  return cb('schedule','<small>'+stamp(i+1)+'</small>'+ch+'<em>'+(i>active?'未到达':done+' / '+levels.length)+'</em>',i,i===active?'picked':i>active?'closed':'')
 }).join('');
 const goals=hero.rank===S.length?'两盏灯已经亮了。回大院看看吧。':Road.objectives[active];
 const route='<div class="roadGoal">'+goals+'</div><div class="pathList">'+body+'</div>';
 sheet('map',hero.rank===S.length?7:S[hero.rank].rival,'第 '+hero.season+' 季　★ '+Road.stars(hero)+' / '+S.length*3,
  ribbon('江湖路',cb('bio','我的故事'+arrow,0,'bioLink')),route,
  foot(cb('archive','荣誉簿')+(review||hero.rank?cb('scene','故事回放',0):''),cb('next',hero.rank===S.length?'冠军堂':'继续征战',0,'gold')))
}
function schedule(ch){
 if(!review&&ch>S[Math.min(lastStage,hero.rank)].chapter)return;
 const rows=S.filter(s=>s.chapter===ch),active=rows.find(s=>s.index===hero.rank)||rows.at(-1);
 const body=rows.map(s=>cb('brief','<small>'+stamp(s.index+1)+'</small>'+s.title+'<em>'+(s.team?format(s):C[s.rival].name)+'</em>'+(s.index===hero.rank?'<b>出战　›</b>':s.index>hero.rank&&!review?'<em>未解锁</em>':star(hero.runs[s.index].stars)),s.index,s.index===hero.rank?'picked':s.index>hero.rank&&!review?'closed':'')).join('');
 sheet('schedule',active.rival,'第 '+(ch+1)+' 章　'+Road.places[ch],ribbon(Road.chapters[ch]),'<div class="roadGoal">'+Road.objectives[ch]+'</div><div class="bouts">'+body+'</div>',
 foot('<span>获胜、完成挑战、净胜 4 分各一星</span>',cb('brief','查看对手',active.index,'gold')),'map',0,active.venue)
}
function previewGame(i,details=false){
 const s=S[i];if(!s||i>hero.rank&&!review)return;
 pending=i;
 const npc=C[s.rival],mate=Road.resolveMate(hero,s),r=hero.runs[i];
 const record=review?'':r.stars?'最佳比分　'+r.best.join(' : '):r.games?'已挑战 '+r.games+' 次':'';
 const label=s.size===2?'搭档　'+(C[mate]?.name||'街坊'):'修炼'+(Road.points(hero)?'　+'+Road.points(hero):'');
 const second=s.team?cb('squad','首发阵容',0,'aux'):cb(s.size===2?'friends':'profile',label,0,'aux');
 const clock=stamp(Math.floor(s.seconds/60))+':'+stamp(s.seconds%60);
 const meta=format(s)+'　'+s.goal+' 分制　'+clock;
 const tip=s.team?(s.full?'向右进攻，向左回防。':'攻守共用一座篮筐。')+'摇杆指向队友再传球，松手自动找空位。':i===0?'摇杆推向篮筐，靠近后点投篮扣篮。':npc.tip;
 const rule=s.rule==='final'?'24 秒进攻':Road.rules[s.rule];
 const variant=['plain','open'].includes(s.rule)||review&&s.team?'':'<span>'+rule+'</span>';
 const context=i?S[i-1].after:'你送完药，院里只剩阿炳在等你。';
 const popup=details?'<div class="scouting"><strong>'+opponent(s)+'　'+format(s)+'</strong><div>'+rule+'</div><div class="rewardStar">★　'+Road.missions[s.feat][0]+'</div><div>'+tip+'</div>'+cb('scoutArt',npc.name+' · '+Arts.styles[s.rival].name+'　›',s.rival,'watchArt')+'<p class="backstory">'+(i?'上回':'开场')+'　'+context+'</p>'+(record?'<small>'+record+'</small>':'')+'</div>':'';
 const reelNav=review?'<div class="reelNav">'+cb('brief',backIcon,(i+S.length-1)%S.length,'prevClip')+
   '<span>'+stamp(i+1)+' / '+S.length+'</span>'+cb('brief',arrow,(i+1)%S.length,'nextClip')+'</div>':'';
 const labelPlace=s.rival>7?opponent(s):Road.places[s.chapter];
 const intro=reelNav+'<div class="chapterHead">'+cb('schedule',backIcon+'赛程',s.chapter)+
  cb(details?'brief':'rules',details?'收起　×':variant+meta+infoIcon,i,'moreRules')+'</div>'+
  '<div class="slate"><small>第 '+stamp(i+1)+' 战　'+labelPlace+'</small>'+
  '<strong>'+s.title+'</strong><div><b>'+npc.name+'</b>'+s.line+'</div></div>'+
  '<div class="tipoff">'+second+cb('play','开球'+arrow,i,'serve')+'</div>';
 scenePage('brief',s.rival,intro+popup,s.venue,i)
}
// Smaller lineups use the first seats. Substitutions keep the remaining bench order.
let swapSeat=0;
function selection(seat=0){
 const stage=S[pending];
 if(!stage?.team)return;
 const ids=Cup.lineup(hero,stage.size);
 swapSeat=cap(seat,0,ids.length-1);
 const shirts=Cup.shirts(hero,ids);
 const res=Cup.available.filter(i=>!ids.includes(i)&&Road.eligible(hero,i));
 const starters=ids.map((id,i)=>{
  const p=shirts[i+1];
  return cb('seat',shirt(p)+'<strong>'+p.name+'</strong><small>'+(id>=0?Arts.styles[id].name:'街坊')+'</small>',i,i===swapSeat?'picked':'')
 }).join('');
 const subs=res.map(id=>cb('swap',(hero.crew.includes(id)?'换上':'招募')+' '+C[id].name,id)).join('');
 const content='<div class="starters">'+starters+'</div><div class="bench">'+(subs||'阵容已定')+'</div>';
 sheet('squad',7,'我方　/　'+format(stage),ribbon('首发阵容','队长　'+hero.name),content,
  foot('<span>点首发球员，再点替补换人</span>',cb('play','开球'+arrow,pending,'gold serve')),'brief',pending,stage.venue);
}
function substitute(id){
 if(!Cup.available.includes(id)||!Road.eligible(hero,id))return;
 const ids=Cup.lineup(hero);
 if(swapSeat>=S[pending].size-1||ids[swapSeat]===id)return;
 const other=ids.indexOf(id);
 if(other>=0)ids[other]=ids[swapSeat];
 if(!hero.crew.includes(id))hero.crew.push(id);
 ids[swapSeat]=id;
 hero.starters=ids.filter(n=>n>=0);
 persist();selection(swapSeat)
}

const skillTab=i=>i>=7&&i<14?1:0;
function profile(tab=0){
 const a=Road.attrs.map(([name,help],i)=>{
  if(skillTab(i)!==tab)return '';
  return cb('raise','<span>'+name+'<i class="ticks" style="--level:'+hero.stats[i]*20+'%"></i></span><small>'+help+'</small><b>'+Road.stat(hero,i)+'</b><em>'+(hero.stats[i]===5?'满':'+')+'</em>',i,hero.stats[i]===5||!Road.points(hero)?'capped':'')
 }).join('');
 sheet('profile',7,'球员　'+hero.name+'　#'+Road.jerseyNo(hero.num),ribbon('修炼','Lv.'+Road.level(hero)+'　'+hero.xp%100+' / 100　·　可用 '+Road.points(hero)),
  '<div class="tabs">'+cb('profile','球技',0,!tab?'picked':'')+cb('profile','功夫',1,tab?'picked':'')+cb('master','师门',hero.school>=0?hero.school:0)+'</div><div class="skills">'+a+'</div>',
  foot(cb('archive','荣誉簿'),pending>=0?cb('brief','回到赛前',pending,'gold'):cb('yard','回大院',0,'gold')))
}
function master(selected=hero.school>=0?hero.school:0){
 detail=selected;
 const ready=Road.allowance(hero)>hero.learned.length||!!hero.history.length;
 const known=hero.learned.includes(selected),gate=[3,8,13][hero.learned.length];
 const hint=known?'已习得　·　可随时切换':ready?'可拜师习得此招':'第 '+gate+' 战获胜后可学';
 const back=pending>=0?cb('brief','回到赛前',pending):cb('yard','回大院');
 sheet('master',1,'济生堂　'+C[1].name,ribbon('拜师学艺',hero.school>=0?'当前 · '+schools[hero.school].name:'未入门'),

  '<div class="tabs">'+schools.map((s,i)=>cb('master',s.name,i,i===selected?'picked':'')).join('')+'</div>'+
  '<p class="clue">'+schools[selected].skill+'　·　'+hint+'</p><p>'+schools[selected].desc+'</p><p class="scout">真气满时，'+(fixed()?'点「格斗」随机放大招':easy()?'「突破」上划松手':prefs.classic?'点「绝技」':'右摇杆上推松手')+'或按 '+keyLabels().super+'。</p>',
  foot(back,known||ready?cb('learn',known?'装备绝技':'拜　师',selected,'gold'):cb('next','去挑战',0,'gold')))
}
function friends(i=hero.buddy<0?0:hero.buddy){
 const p=C[i],have=hero.crew.includes(i),ready=Road.eligible(hero,i);
 const slots=[0,2,3,4,5,6].map(j=>cb('friends',shirt(C[j])+'<span>'+C[j].name+'</span>',j,(j===i?'picked ':'')+(!Road.eligible(hero,j)?'await':' '))).join('');
 const blocked=pending>=0&&S[pending].rival===i;
 const note=blocked?'本场对手，不能同行':ready?'默契 '+hero.bonds[i]+' 胜　·　每两胜加快传球，最多三次':'赢下第 '+(i===0?2:1+S.findIndex(s=>s.rival===i))+' 战可招募';
 sheet('friends',i,'茶摊　'+(C[hero.buddy]?.name||'尚无搭档'),ribbon(p.name,p.title+'　'+p.height+' cm'),
  '<div class="allies">'+slots+'</div>'+cb('allyArt',Arts.styles[i].name+'　'+Arts.styles[i].steps+'　›',i,'watchArt')+'<p>'+p.effect+'</p><p>'+note+'</p>',
  foot(pending>=0?cb('brief','回到赛前',pending):cb('yard','回大院'),ready&&!blocked?cb('recruit',have?'选为搭档':'招募入队',i,'gold'):cb('next','去挑战',0,'gold')))
}
function clothes(index=hero.wear){
 const colors=['明黄','月白','青竹','赤霞'],gates=[0,4,9,16];
 const tab=colors.map((n,i)=>cb('color','<i class="dye" style="background:'+['#ffbe17','#f4ead2','#62e0b9','#f58a40'][i]+'"></i>'+n,i,(i===hero.color?'picked ':'')+(hero.rank<gates[i]&&!hero.history.length?'closed':''))).join('');
 const list=C.slice(0,7).map((p,i)=>cb('inspectGift',kitGlyph(items[p.gift].slot,p.gift),i,(index===i?'picked ':'')+(!Road.gift(hero,i)?'await':''))).join('');
 const owned=Road.gift(hero,index),it=items[C[index]?.gift];
 const desc=it?it.name+'　'+(owned?it.desc:'击败'+C[index].name+'后永久解锁。'):'战胜对手永久解锁信物，可在这里随时换选。';
 sheet('clothes',7,'裁缝铺　#'+Road.jerseyNo(hero.num),ribbon('出战行装',cb('looks','改造型　›',0,'restyle')),
  '<div class="tabs">'+tab+'</div><p class="scout">通关第 4、9、16 战解锁新配色</p>'+
  '<div class="allies gifts">'+list+'</div><p class="clue">'+desc+'</p><p>生涯开场带一件　'+(items[C[hero.wear]?.gift]?.name||'无')+'　·　徒手赛除外</p>',
  foot(cb('wear','卸下信物',-1),owned?cb('wear','装备信物',index,'gold'):cb('yard','回大院',0,'gold')));
 detail=index
}
function archive(detail=0){
 const stars=Road.stars(hero),all=3*S.length,history=hero.history.slice(-3).reverse();
 const name='<div class="careerName">'+hero.name+' <small>Lv.'+Road.level(hero)+'</small></div>';
 const title='<div class="caseTitle">'+svg('<path d="M7 3h10v5c0 4-2 7-5 7s-5-3-5-7zM7 5H3c0 4 1 6 5 6M17 5h4c0 4-1 6-5 6M12 15v5m-5 1h10"/>')+
  '<strong>荣誉簿</strong>'+cb('archive',detail?'返回战绩':'成长记录',+!detail,'flipPage')+'</div>';
 const stat=(v,k)=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>';
 const record='<div class="caseStats">'+stat(hero.wins,'生涯胜场')+stat(hero.played-hero.wins,'生涯负场')+
  stat(stars+'<em> / '+all+'</em>','本季星数')+'</div>';
 const trail='<div class="caseRoute"><div><span>第 '+hero.season+' 季</span><span>已过 '+hero.rank+' / '+S.length+' 战</span></div>'+
  '<div class="segments" aria-hidden="true">'+S.map(s=>'<i'+(hero.runs[s.index].stars?' class="lit"':'')+'></i>').join('')+'</div></div>';
 const medals=history.map(h=>'<span>第 '+h.season+' 季　★ '+h.stars+'</span>').join('');
 const log='<div class="caseStats">'+stat(hero.crew.length,'入队人数')+stat(hero.learned.length+'<em> / 3</em>','已学绝技')+
  stat(hero.training+'<em> / 3</em>','大院练投')+'</div>'+
  '<div class="caseLog">'+(medals||'<span>首季进行中</span>')+'</div>'+
  '<div class="caseRule">每战首胜得 100 修为，每颗新星再得 15。<br>每满 100 修为升一级，获得 2 点修炼点。</div>';
 const id='<div class="caseId">'+name+'<span>'+Road.badges(hero)+'</span></div>';
 const links='<div class="caseLinks">'+cb('bio','我的故事'+arrow,1)+
  (bridge.available()?btn('t-rename','使用 TapTap 昵称','restyle'):'')+'</div>';
 sheet('archive',7,'<span data-save-state>'+caption()+'</span>',title,(detail?log:id+record+trail+links),
  foot(cb('profile','修炼'),cb('map','江湖路'+arrow,0,'gold')))
}
function champion(confirm=false){
 sheet('champion',7,'天下篮球大会　第 '+hero.season+' 季',ribbon('夺冠之夜','★ '+Road.stars(hero)+' / '+S.length*3),
  '<p>灯光下，你把那颗旧球传给场边的孩子。<br>阿炳笑了。「今晚，打到几点？」</p>'+
  '<p class="clue">'+(confirm?'开始下一季会重置本季 '+S.length+' 场赛程。':'可重访各章补星，或迎战宗师赛季。')+'</p><p>保留能力、搭档、信物、绝技和历届星数。</p>',
  foot(cb(confirm?'map':'yard',confirm?'回顾赛程':'回院里开灯'),cb(confirm?'newSeason':'confirm',confirm?'确认新赛季':'宗师赛季',0,'gold')))
}
// Keep the match award, stars and story independent of the optional video.
function canOfferBonus(m,waiting=false){
 return writeOK&&(saves.status()==='ok'||waiting&&saves.status()==='pending')&&video.available()&&VictoryVideo.eligible(hero,m,performance.now()-sessionStart,Date.now())
}
function checkCredit(){
 const credit=pendingCredit;
 if(credit)session.run(()=>{
  if(pendingCredit===credit){pendingCredit=null;credit()}
 })
}
function watchBonus(button){
 const game=match,player=hero;
 const current=()=>state==='story'&&card==='seasonEnd'&&game===match&&hero===player&&button.isConnected;
 if(button.disabled||!current()||!canOfferBonus(game))return;
 const label=button.innerHTML;
 button.disabled=true;button.textContent='正在加载广告…';
 function done(result){
  if(!current())return;
  button.disabled=false;button.innerHTML=label;
  if(result==='left')return;
  if(result==='complete'){
   if(!session)return credit();
   // Native ads can close before the game receives onShow. Do not lose
   // credit on a normal resume or apply it to a different player.
   pendingCredit=credit;
   if(session.active())return checkCredit();
   return
  }
  function credit(){
   if(!current()||!VictoryVideo.credit(player,game,Date.now()))return;
   persist();seasonResult();
   flash(writeOK?'额外修为 +'+VictoryVideo.amount:'修为已加，存档失败，请勿关闭');
   return
  }
  if(result==='failed'||result==='declined')button.hidden=true;
  flash(result==='skipped'?'未看完，原有奖励已保留':result==='declined'?'已跳过，原有奖励已保留':'广告暂不可用，原有奖励已保留')
 }
 if(!video.watch(()=>current()&&!document.hidden,done))done('left')
}
function seasonResult(){
 const m=match,s=m.stage,r=m.reward,avatar=r.joined?s.join:r.won?7:s.rival;
 let extra=canOfferBonus(m,true)?btn('bonus',svg('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>')+'看完广告 · 额外 +'+VictoryVideo.amount+' 修为','bonusXP'):'';
 if(extra&&saves.status()==='pending')extra=extra.replace('<button ','<button hidden data-waiting ');
 const line=s.team?m.players.filter(p=>!p.team).map(p=>m.uniform[p.i].name.slice(0,3)+' '+m.scorers[p.i]).join('　'):'';
 const hint=r.won?s.after:s.index===0&&!m.stats.hits?
  (usingKeys?'先按 '+keyLabels().move+' 突破，靠近篮筐按 '+keyLabels().shot+'。':fixed()?'先点「变向」，靠近篮筐再点「投篮」。':'先点「突破」，靠近篮筐再点「投篮」。'):C[s.rival].tip;
 const message='<div class="closingLine">'+hint+'</div>';
 const detail=r.joined?C[s.join].name+'入队　·　'+Arts.styles[s.join].name:line||'挑战　'+Road.missions[s.feat][0]+(r.feat?'　已完成':'　未完成');
 let right=cb('brief','再战一场',s.index,'gold');
 if(r.won)right=cb('next',hero.rank===S.length?'冠军堂':({16:'三人出战',19:'全场合练',22:'交首发名单'})[hero.rank]||'下一战',0,'gold');

 if(r.first&&[2,7,12].includes(s.index)&&hero.learned.length<3)right=cb('master','拜师学艺',hero.school>=0?schools.findIndex((_,i)=>!hero.learned.includes(i)):0,'gold');
 if(r.complete)right=cb('next','捧　杯',0,'gold');
 pending=-1;
 sheet('seasonEnd',avatar,'第 '+stamp(s.index+1)+' 战　'+s.title,ribbon(r.won?'胜　利':'惜　败',star(r.rating)),
  '<div class="settledScore"><div class="bigscores">'+m.score[0]+' <i>:</i> '+m.score[1]+'</div>'+extra+'</div><p class="clue">修为 +'+(r.xp+(r.bonus||0))+'　·　Lv.'+Road.level(hero)+(r.up?'　修炼点 +'+(r.up*2):'')+'</p>'+message+
  '<p class="scout">'+detail+'<span data-save-state="short">'+savedDetail()+'</span></p>',
  foot(cb('profile','修炼'+(Road.points(hero)?'　+'+Road.points(hero):'')),right),'yard',0,s.venue)
}
function roadKey(a,n){
 if(a==='home'){fitting=null;return goHome()}
 if(a==='scoutArt'||a==='allyArt'){
  returnFromDojo=a==='allyArt'?()=>friends(n):()=>previewGame(pending,true);return dojo(n)
 }
 if(a==='arts'){if(state==='home')returnFromDojo=()=>{goHome();playbook()};return dojo(n)}
 if(a==='pace'&&sceneCard instanceof Sparring){
  sceneCard.slow=!sceneCard.slow;
  panel.querySelector('.slowArt').textContent=sceneCard.slow?'常速':'慢放';return
 }
 if(a==='dojoExit'){
  const back=returnFromDojo;returnFromDojo=null;
  return back?back():goHome()
 }
 if(a==='looks'){if(!hero)draftInputs();return beginLook()}
 if(card==='fitting'&&['acceptLook','sex','face','hair','height','frame','zoomLook'].includes(a))return fitAction(a,n);
 if(a==='origin'){draftInputs();draft.root=n;createCard()}
 if(a==='make'&&!hero){draftInputs();hero=Road.make(draft.name,draft.num,draft.root,draft.look);persist();return originScene(0,'yard')}
 if(a==='bio')return originScene(0,n?'archive':'map');
 if(a==='opening'&&card==='brief originFilm')return originScene(n);
 if(a==='yard')enterYard();
 if(a==='map')chart();
 if(a==='scene')storyPage(n);
 if(a==='lights')lights();
 if(a==='holdStory'&&card==='brief reel'){
  if(reel.time>=8.4)return storyPage(0);
  reel.paused=!reel.paused;
  panel.querySelector('.holdStory').textContent=reel.paused?'播放':'暂停'
 }
 if(a==='schedule')schedule(n);
 if(a==='next'){pending=-1;nextGame()}
 if(a==='brief')previewGame(n);
 if(a==='rules')previewGame(n,true);
 if(hero&&S[pending]?.team){
  if(a==='seat'||a==='squad')selection(n);
  if(a==='swap'&&card==='squad')substitute(n)
 }
 if(a==='play'&&S[n]&&(n<=hero.rank||review)){
  if(review&&n!==hero.rank){
   hero.rank=n;
   for(const r of hero.runs.slice(n))Object.assign(r,{games:0,stars:0,best:null})
  }
  start(-1,n)
 }
 if(a==='profile')profile(n);
 if(a==='raise'){if(Road.train(hero,n)){persist();profile(skillTab(n))}}
 if(a==='master')master(n);
 if(a==='learn'&&Road.learn(hero,n)){persist();sound('forge');pending>=0?previewGame(pending):enterYard()}
 if(a==='friends')friends(n);
 if(a==='recruit'&&Road.recruit(hero,n)){persist();sound('forge');pending>=0?previewGame(pending):enterYard()}
 if(a==='archive')archive(n);
 if(a==='inspectGift'||a==='clothes')clothes(n);
 if(a==='wear'&&(n===-1||Road.gift(hero,n))){hero.wear=n;persist();enterYard()}
 if(a==='color'&&(hero.rank>=[0,4,9,16][n]||hero.history.length)){hero.color=n;persist();clothes(detail)}
 if(a==='confirm')champion(true);
 if(a==='newSeason'&&Road.next(hero)){persist();enterYard()}
}

// Exhibitions run on temporary data, independent of the saved season.
const requested=rehearsal?Number(window.location.search.match(/[?&]stage=(\d+)(?:&|$)/)?.[1]):0;
const litPreview=rehearsal&&window.location.search.split(/[?&]/).includes('lights=1');
const review=S[requested-1]?requested:litPreview?S.length:0;
function lobbyPlayerScene(){
 const lobby=new Warmup(hero||{...draft,color:0},'lobby',7,0);
 lobby.emit=(_text,id,strength)=>sound(id,strength*.36);
 return lobby
}
async function prepareEntry(){
 const boot=window.courtBoot,art=createCourtArt();
 const model=(hero||draft).look.model;
 // Diagnostic deep links may show a different roster or court immediately.
 const deep=rehearsal&&/[?&](?:stage|opening|archive|female|rules|skills|lights|zhang|half|final)=/.test(window.location.search)||window.location.hash;
 const required=deep?art.keys:['lane',art.face(model)];
 let count=0;
 const ready=required.map(key=>art.load(key).ready.then(ok=>{
  if(ok)boot.stage(60+Math.floor(24*++count/required.length),count===required.length?'正在准备球员':'正在加载球场和球员');
  return ok
 }));
 view=createView($('court'),art);boot.stage(60,'正在加载球场和球员');
 if(!(await Promise.all(ready)).every(Boolean))throw Error('texture');
 return ()=>{
  lobbyScene=lobbyPlayerScene();lobbyScene.yaw=lobbyFacing;
  lobbyScene.warm(0);view.render(lobbyScene,0);
  home.classList.toggle('ready',true);
  requestAnimationFrame(()=>art.warm())
 }
}
function launch(){
$('game').classList.toggle('inTap',!rehearsal&&bridge.available());if(!rehearsal&&prefs.tapConsent===1&&bridge.available())bridge.use(true);
refreshHome();honor();
// Platform services are optional. Consent follows a deliberate action in the hub.
if(saves.unread())$('beginStage').textContent='读取异常 · 点此重试';
if(inClient&&rehearsal){$('beginStage').textContent='临时试玩 · 不存档';flash('临时试玩 · 不存档、不上榜')}
if(rehearsal&&window.location.search.split(/[?&]/).includes('shooting=1')){
 guide()
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('rules=1')){
 pick()
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('opening=1')){
 const look=window.location.search.split(/[?&]/).includes('female=1')?Looks.preset(8,6,180,1):Looks.preset();
 const page=Number(window.location.search.match(/[?&]scene=([123])(?:&|$)/)?.[1]||1)-1;
 hero=Road.make(null,1,0,look);originScene(page,'yard')
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('archive=1')){
 hero=Road.make();archive()
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('female=1')){
 draft.look=Looks.preset(8,6,180,1);draft.name=Road.defaultName(draft.look);beginLook()
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('skills=1')){
 const pick=Number(window.location.search.match(/[?&]fighter=(\d+)(?:&|$)/)?.[1]);
 dojo(Arts.ids.includes(pick)?pick:0)
}else if(litPreview){lights()}else if(review){
 hero=Road.make();Object.assign(hero,{rank:lastStage,played:lastStage,wins:lastStage,school:0,learned:[0],buddy:0,crew:Cup.available.slice()});
 for(const r of hero.runs.slice(0,lastStage))Object.assign(r,{games:1,stars:1,best:[21,17]});
 persist();if(window.location.search.split(/[?&]/).includes('story=1'))storyPage(review-1);else previewGame(review-1)
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('zhang=1')){
 hero=Road.make();Object.assign(hero,{rank:2,played:2,wins:2});
 for(const r of hero.runs.slice(0,2))Object.assign(r,{games:1,stars:1,best:[7,2]});
 persist();previewGame(2)
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('half=1')){
 hero=Road.make();Object.assign(hero,{rank:3,played:3,wins:3,school:0,learned:[0],buddy:0,crew:[0]});
 for(const r of hero.runs.slice(0,3))Object.assign(r,{games:1,stars:1,best:[7,2]});
 persist();previewGame(3)
}else if(rehearsal&&window.location.search.split(/[?&]/).includes('final=1')){
 hero=Road.make();Object.assign(hero,{rank:lastStage,played:lastStage,wins:lastStage,school:0,learned:[0],buddy:0,crew:Cup.available.slice()});
 for(const r of hero.runs.slice(0,lastStage))Object.assign(r,{games:1,stars:1,best:[21,17]});
 persist();previewGame(lastStage)
}
if(window.location?.hash==='#demo')demo(4);
for(const [i,clips] of sequences.entries()){
 const index=clips.findIndex(([id])=>window.location?.hash==='#'+id);
 if(index>=0)demo(i,index)
}
if(window.location?.hash==='#shot')demo(2);
if(window.location?.hash==='#player')demo(5);
startLobby(!!lobbyScene);
}
session?.bind({
 pause(){bridge.suspend();hide()},
 resume(){foreground();saves.retry();checkCredit();if(!window.courtBoot?.locked)honor()},
 online(){checkCredit();if(!window.courtBoot?.locked&&bridge.allowed())honor()}
});
if(window.courtBoot)window.courtBoot.open(prepareEntry,launch,rehearsal&&window.location.search.split(/[?&]/).includes('loading=1'));
else launch();
}
})();
