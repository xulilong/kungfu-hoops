const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let rng=1024;Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
function clearLane(){for(const p of active.players)if(p.team)p.stun=2.5}
const html=fs.readFileSync('功夫篮球-v3.7.9.html','utf8');
for(const page of ['index.html','court360.html'])assert.equal(fs.readFileSync(page,'utf8')===html,true,page+' is stale');
let els={},handlers={},next=null,now=0;
function elem(){
 return {setAttribute(k,v){this[k]=v},style:{setProperty(){}},classList:{toggle(k,v){this[k]=v}},lastElementChild:{style:{}},firstElementChild:{style:{}},addEventListener(){},setPointerCapture(){},getBoundingClientRect(){return {width:100,height:100,x:60,y:290}},append(){},querySelectorAll(selector){
  if(selector==='.steps b')return [elem(),elem(),elem()];
  this.buttons=[...this.innerHTML.matchAll(/data-do="(.*?)" class="(.*?)" value="(.*?)"/g)].map(b=>({dataset:{do:b[1]},value:b[3],isConnected:true}));return this.buttons
 }}
}
for(let m of html.matchAll(/ id="([a-zA-Z0-9]+)"/g))els[m[1]]=elem();
global.document={createElement:elem,getElementById:n=>els[n],addEventListener(){}};
global.window={addEventListener:(k,f)=>handlers[k]=f};global.innerWidth=800;global.innerHeight=400;
global.performance={now:()=>now};global.requestAnimationFrame=fn=>next=fn;global.cancelAnimationFrame=()=>next=null;
// Only this synchronous gameplay fixture injects the late ad / UI mock.
// account-check.cjs runs the native package with no script substitutions.
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
 const js=m[1].replace('function platform(){return session?.active()?window.tap:null}','function platform(){return window.tap}');
 vm.runInThisContext(js.replace('function axis(){','globalThis.readAxis=axis;function axis(){'))
}
let active;
global.createView=()=>({resize(){},render(m){active=m},portrait(){},toggle(){}});
function step(n){for(let i=0;i<n;i++){now+=1000/60;if(next)next(now)}}
function press(id){els[id].onpointerdown({pointerId:1,preventDefault(){}})}
function lift(id){els[id].onpointerup({pointerId:1})}
function btn(key,val){els.panel.buttons.find(b=>b.dataset.do===key&&(val==null||+b.value===val)).onclick()}
assert.equal((html.match(/data:image\/webp;base64,/g)||[]).length,10);
assert(els.beginStage.textContent.includes('第 01 战')&&!els.beginStage.textContent.includes('undefined'));
assert(els.quickInfo.textContent.includes('2V2'));
els.wardrobe.onclick();assert.equal(active.walkOn,'fitting');btn('c-home');assert(!els.home.hidden);
els.book.onclick();
const tiles=new Set();
for(let tab=0;tab<6;tab++){
 btn('tab',tab);
 const all=els.panel.buttons.filter(b=>b.dataset.do==='select');
 for(let j=0;j<all.length;j++){
  btn('select',j);
  const tile=els.panel.innerHTML.split('class="desc"')[1].match(/<span class="relic[^>]+>/);
  assert(tile);tiles.add(tile[0])
 }
}
assert.equal(tiles.size,31);btn('tab',1);
assert(els.panel.innerHTML.includes('生涯战胜铁牛可解锁同款信物'));
assert(els.panel.innerHTML.includes('还没捡到'));btn('home');
els.guide.onclick();btn('device',0);
for(const [index,hint] of [[1,'点一下「变向」'],[3,'点「传球」'],[4,'不必松开摇杆'],[7,'组队防守时'],[8,'点「格斗」出拳'],[9,'向右划'],[10,'随机使出一招'],[14,'松手起跳']]){
 btn('lesson',Math.floor(index/4)*4);btn('lesson',index);
 assert(els.panel.innerHTML.includes(hint)&&!els.panel.innerHTML.includes('右摇杆'))
}
btn('lesson',0);
assert(els.panel.innerHTML.includes('按住「投篮」')&&!els.panel.innerHTML.includes('K 键'));
btn('device',1);assert(els.panel.innerHTML.includes('按住S 键'));
btn('lessonDemo',2);step(5);assert.equal(active.demo,3);els.exitDemo.onclick();
assert(els.panel.innerHTML.includes('怎么投得准'));
for(const group of [0,4,8,12]){
 btn('lesson',group);
 for(let i=0;i<4;i++){btn('lesson',group+i);assert.equal((els.panel.innerHTML.match(/<li>/g)||[]).length,3)}
}
btn('lesson',8);btn('lesson',11);btn('book');assert(els.panel.innerHTML.includes('只记录捡过的道具'));
btn('tab',5);assert(els.panel.innerHTML.includes('三连击命中后'));
btn('tab',4);assert(els.panel.innerHTML.includes('奇物'));
btn('home');
function checkRoles(team=active.team){
 const ids=['fight','shot','move','pass','guard','super'].filter(k=>!els[k].hidden);
 const expected=team?['格斗','盖帽','抢断','换人']:['格斗','投篮','变向','传球'];
 assert.deepEqual(ids.map(k=>els[k].firstElementChild.textContent),expected.slice(0,active.size===1?3:4))
}
for(const size of [3,5]){
 els.pick.onclick();step(6);
 assert.equal(active.walkOn,'quickPick');assert(els.panel.innerHTML.includes('5V5'));
 btn('size',size);btn('hard',1);
 for(const school of [0,2,1]){btn('school',school);step(12);assert.equal(active.school,school)}
 btn('start');step(4);
 assert.equal(active.players.length,2*size);assert(!active.stage);checkRoles(0);
 active.reset(1);step(4);checkRoles(1);const defender=active.user;press('pass');lift('pass');assert.notEqual(active.user,defender);
 active.reset(0);step(4);checkRoles(0);
 assert.equal(active.full,size===5);assert.equal(active.school,1);
 assert(!els.roadTag.hidden);assert.equal(active.hard,true);
 clearLane();active.user.z=6.74;active.score[0]=19;active.energy=100;active.hand();
 const savedRandom=Math.random;Math.random=()=>0;
 press('fight');lift('fight');Math.random=savedRandom;
 assert(active.action?.ult);assert.equal(active.stats.specials,1);step(255);
 assert(active.finished);assert(els.panel.innerHTML.includes('再来一场'));btn('start');
 assert.equal(active.size,size);assert.equal(active.score[0],0);
 els.pause.onclick();btn('home');assert(els.quickInfo.textContent.includes(size+'V'+size))
}
els.pick.onclick();btn('hard',0);btn('size',2);btn('school',0);btn('save');
console.log('Quick selector, 6/10 players, saved preference, HUD, win and rematch passed');
els.pick.onclick();btn('size',1);btn('school',1);btn('start');
assert.equal(active.size,1);assert.equal(active.school,1);checkRoles(0);active.reset(1);step(4);checkRoles(1);
active.grace=0;active.user.x=active.owner.x;active.user.z=active.owner.z-.95;
press('move');lift('move');assert.equal(active.stats.steals,1);active.reset(0);step(4);checkRoles(0);
// Verify physical-key dispatch separately from touch. Capture the gameplay
// boundary so this test does not depend on the current ball possession.
function down(code){document.onkeydown({code,preventDefault(){}})}
function up(code){document.onkeyup({code})}
function verifyKeyboard(legacy){
 const calls=[],m=active,real=m.input;
 m.input=(k,on,x,z)=>calls.push([k,on,x,z]);
 const pairs=legacy?{KeyJ:'move',KeyK:'shot',KeyF:'fight',KeyL:'pass',Space:'shot',KeyG:'guard',KeyC:'super'}:
  {KeyA:'fight',KeyS:'shot',KeyD:'move',KeyW:'pass',ShiftLeft:'guard',ShiftRight:'guard',Space:'super'};
 for(const [code,cmd] of Object.entries(pairs)){
  calls.length=0;down(code);document.onkeydown({code,repeat:true,preventDefault(){}});up(code);
  assert.deepEqual(calls,[[cmd,true,0,0],[cmd,false,0,0]],code)
 }
 if(!legacy){
  calls.length=0;down('ArrowRight');down('KeyD');up('KeyD');up('ArrowRight');
  assert.deepEqual(calls,[['move',true,1,0],['move',false,1,0]]);
  calls.length=0;down('ShiftLeft');down('ShiftRight');up('ShiftLeft');up('ShiftRight');
  assert.deepEqual(calls,[['guard',true,0,0],['guard',false,0,0]]);
  document.onkeydown({code:'KeyS',ctrlKey:true});assert.equal(calls.length,2)
 }else{
  calls.length=0;down('KeyW');down('KeyK');up('KeyK');up('KeyW');assert.equal(calls[0][3],-1)
 }
 m.input=real
}
verifyKeyboard(false);els.pause.onclick();btn('options');btn('keyboard');btn('pause');btn('resume');
assert.equal(els.shot.lastElementChild.textContent,'K');verifyKeyboard(true);
els.pause.onclick();btn('options');btn('keyboard');btn('pause');btn('resume');
assert.equal(els.shot.lastElementChild.textContent,'S');
console.log('Arrow movement, ASDW, Shift, Space, input separation, repeat, classic and live swap passed');

clearLane();press('shot');step(36);assert.ok(active.power>.58&&active.power<.82);lift('shot');step(100);assert.equal(active.score[0],3);
handlers.blur();let s=active.time;step(100);assert.equal(s,active.time);btn('guide');btn('pause');btn('options');btn('zoom');btn('resume');step(180);assert.ok(active.time<s);
els.pause.onclick();btn('home');els.pick.onclick();btn('size',2);btn('school',0);btn('save');els.start.onclick();
press('pass');lift('pass');step(34);assert.equal(active.user.i,2);
let pos=active.user.x;els.stick.onpointerdown({pointerId:11,clientX:70,clientY:340});press('move');lift('move');step(14);assert(active.user.x<pos-.5&&active.user.footwork);
step(16);assert(active.user.x<pos-1.5);els.stick.onlostpointercapture();
innerWidth=400;innerHeight=800;pos=active.user.z;els.stick.onpointerdown({pointerId:11,clientX:154,clientY:340});step(25);assert(active.user.z<pos-.55);els.stick.onlostpointercapture();
document.onkeydown({code:'Escape'});btn('home');els.start.onclick();clearLane();document.onkeydown({code:'KeyS',preventDefault(){}});step(35);document.onkeyup({code:'KeyS'});step(115);assert.equal(active.score[0],3);
step(24000);assert.ok(active.finished);btn('start');assert.equal(active.time,180);
// Check the previous independent layout with its buttons actually visible.
els.pause.onclick();btn('options');btn('keys');btn('keys');btn('keys');btn('pause');btn('resume');assert(!els.guard.hidden);
console.log('UI simulation passed: configuration, shot, blur, resume, pass, simultaneous dash and joystick, portrait axes, keyboard, finish and replay')
els.pause.onclick();btn('home');
const storage={};
global.localStorage={setItem:(k,v)=>storage[k]=JSON.parse(v)};
els.book.onclick();btn('tab',6);btn('select',4);btn('trial',4);
assert(active.combo(active.user,4));assert.equal(active.practice,4);
let saved=JSON.stringify(storage);
active.take(active.user,'pole');step(5);assert.equal(JSON.stringify(storage),saved);
els.loadout.onclick();btn('book');btn('tab',5);btn('select',1);btn('pause');btn('resume');step(15);
assert(!els.loadout.hidden);press('guard');step(10);assert(active.user.guard>0);lift('guard');assert.equal(active.user.guard,0);
clearLane();press('fight');step(54);assert(active.user.punch.heavy);lift('fight');
active.finished=true;step(2);assert.equal(JSON.stringify(storage),saved);
btn('start');assert.equal(active.practice,-1);assert(!active.teams[0].gear.some(Boolean));
active.take(active.user,'pole');step(3);
assert(Object.values(storage).some(s=>s.seen.includes('pole')));
assert(els.loadout.innerHTML.includes('如意神棍'));
els.pause.onclick();btn('home');els.book.onclick();
assert(els.panel.innerHTML.includes('如意神棍</span><small>捡到过'));
assert(!els.panel.innerHTML.includes('信物已解锁'));
console.log('UI simulation passed: book navigation, trial isolation, gear status, guard, heavy attack and collection');
btn('home');els.start.onclick();
assert(!active.teams[0].gear.some(Boolean),'codex history must not grant permanent gear');
active.take(active.user,'pole');step(10);assert(!els.loadout.hidden);
active.score=[22,20];active.finished=true;step(2);
assert(els.panel.innerHTML.includes('boxScore'));
assert(els.hud.hidden&&!els.overlay.hidden&&els.panel.innerHTML.includes('胜利')&&!els.panel.innerHTML.includes('拾取'));
btn('stats');assert(els.panel.innerHTML.includes('拾取'));btn('result');assert(els.panel.innerHTML.includes('再来一场'));btn('start');assert(!els.hud.hidden&&els.overlay.hidden);
console.log('Result 22–20, hidden equipment, report and replay passed');
active.take(active.user,'fist');active.take(active.user,'fire');active.take(active.user,'blink');
step(4);els.pause.onclick();assert(!els.panel.innerHTML.includes('大力拳套'));btn('bag');assert(els.panel.innerHTML.includes('大力拳套'));assert(!els.panel.innerHTML.includes('等待拾取'));assert(els.panel.innerHTML.includes('瞬影鞋'));btn('gear',3);assert(els.panel.innerHTML.includes('冲破封盖'));btn('resume');assert(!els.hud.hidden);
console.log('Loadout matches with one empty slot, equipment details, resume passed')
function finger(id,x,y){return {pointerId:id,clientX:x,clientY:y,preventDefault(){}}}
function gesture(dx,dy){
 const a=finger(73,200,640),b=finger(73,200-dy,640+dx);
 els.fight.onpointerdown(a);els.fight.onpointermove(b);return b
}
els.pause.onclick();btn('options');btn('keys');btn('keys');btn('keys');assert(els.panel.innerHTML.includes('出招摇杆'));
let picks=0;els.courtSong.click=()=>picks++;
const hasTrack=fs.existsSync('dist/fastbreak.mp3');
assert.equal((html.match(/data:audio\/mpeg;base64,/g)||[]).length,Number(hasTrack));
assert.equal(picks,0);assert(els.panel.innerHTML.includes('比赛音效<span>开启'));
btn('music');
if(hasTrack){
 assert.equal(picks,0);assert(els.panel.innerHTML.includes('背景音乐<span>关闭'));
 btn('music');btn('song');assert.equal(picks,1)
}else{
 assert.equal(picks,1);assert.equal(els.music.title,'选择本地音乐');
 assert.equal(els.music['aria-pressed'],'false');assert(!els.panel.innerHTML.includes('换一首'));
 els.courtSong.onchange({target:{files:[]}});assert.equal(els.music.title,'选择本地音乐')
}
btn('audio');assert(els.panel.innerHTML.includes('比赛音效<span>关闭'));btn('audio');btn('pause');btn('home');els.start.onclick();
els.pad.onpointerdown(finger(91,100,90));assert.deepEqual(readAxis().map(x=>x+0),[0,0]);
els.pad.onpointermove(finger(91,100,132));assert.equal(readAxis()[0],1);
let hold=gesture(0,40);assert(active.user.guard);els.fight.onpointerup(hold);assert(!active.user.guard);
assert.equal(readAxis()[0],1);els.pad.onpointercancel(finger(91,100,132));assert.equal(readAxis()[0],0);
els.fight.onpointerup(gesture(-41,0));step(35);assert.equal(active.user.i,2);
active.energy=100;active.user.z=3;active.user.x=0;active.hand();
els.fight.onpointerup(gesture(0,-46));assert(active.action?.ult);
console.log('Floating joystick, simultaneous guard, swipe pass, swipe special OK')
els.pause.onclick();let frozen=JSON.stringify(active);assert(els.panel.innerHTML.includes('比赛暂停'));assert(html.includes('<title>功夫篮球</title>')&&!html.includes('少年出江湖')&&!/v3\.6\.\d/i.test(html));btn('inspect');btn('pause');step(3);assert.equal(JSON.stringify(active),frozen);btn('home');
els.start.onclick();clearLane();assert.equal(els.pass.hidden,false);press('pass');lift('pass');step(32);
assert.equal(active.user.i,2);assert.equal(active.owner,active.user);active.reset(1);press('pass');lift('pass');assert.equal(active.user.i,2);
console.log('Pause scoreboard, player inspection, resume, explicit pass and defensive switch OK')
els.pause.onclick();btn('home');
els.start.onclick();clearLane();
assert(!html.includes('id="flair"'));
down('KeyQ');up('KeyQ');assert(!active.user.punch&&!active.user.footwork);
down('ArrowRight');down('KeyD');up('KeyD');step(6);down('KeyD');up('KeyD');up('ArrowRight');
assert.equal(active.user.footwork.kind,'wrap');
step(49);down('ShiftLeft');down('KeyA');up('KeyA');up('ShiftLeft');
assert.equal(active.user.punch.tech,'lion');
els.pause.onclick();btn('home');els.start.onclick();clearLane();
els.fight.onpointerup(gesture(46,0));assert.equal(active.user.punch.tech,'lion');
els.pause.onclick();btn('home');
// Turned phone: sectors use the player's screen, not world or browser axes.
els.start.onclick();clearLane();
const centre=finger(73,200,640),right=finger(73,200,685),block=finger(73,155,640);
gesture(45,0);
assert.match(els.fightHint.textContent,/狮子吼/);assert(!active.user.punch);
els.fight.onpointermove(finger(73,175,664));assert.equal(els.fight['data-dir'],'right');
els.fight.onpointermove(centre);assert.match(els.fightHint.textContent,/取消/);
els.fight.onpointerup(centre);assert(els.fightHint.hidden);assert(!active.user.punch);
active.energy=10;els.fight.onpointerup(gesture(0,-35));assert(!active.action&&!active.user.punch);
assert.equal(active.user.windup,null);
gesture(-43,0);els.fight.onlostpointercapture(centre);els.fight.onpointerup(centre);
assert.equal(active.user,active.owner);assert(!active.fly&&!active.user.punch);
gesture(0,41);step(17);assert(active.user.guard>.22);
els.fight.onpointermove(centre);assert(!active.user.guard);
els.fight.onpointermove(block);assert(active.user.guard>.22);
els.fight.onpointercancel(block);assert(!active.user.guard&&els.fightHint.hidden);
gesture(42,0);els.pause.onclick();assert(els.fightHint.hidden);btn('resume');
els.fight.onpointerup(right);assert(!active.user.punch);
els.fight.onpointerdown(centre);els.fight.onpointerup(right);assert.equal(active.user.punch.tech,'lion');
els.pause.onclick();btn('home');
els.start.onclick();clearLane();
els.fight.onpointerup(gesture(5,5));assert(active.user.punch&&!active.user.punch.heavy);
step(5);gesture(41,0);els.fight.onpointerup(centre);
assert(!active.user.queued,'cancelled drag queued a combo');
els.pause.onclick();btn('home');
els.pick.onclick();btn('size',1);btn('start');clearLane();step(4);
assert.equal(els.fightLeft.textContent,'突破');assert(els.pass.hidden);
els.fight.onpointerup(gesture(-45,0));assert(active.user.dash>0);
els.pause.onclick();btn('home');
els.pick.onclick();btn('size',5);btn('start');clearLane();
innerWidth=844;innerHeight=390;handlers.resize();
els.fight.onpointerdown(centre);els.fight.onpointermove(finger(73,246,640));
assert.equal(els.fight['data-dir'],'right');
els.fight.onpointermove(finger(73,200,680));assert(active.user.guard);
innerWidth=400;innerHeight=800;handlers.resize();
assert(!active.user.guard&&els.fightHint.hidden);
els.pause.onclick();btn('home');
els.pick.onclick();btn('size',2);btn('start');clearLane();
els.pause.onclick();btn('options');btn('keys');assert(els.panel.innerHTML.includes('独立按键'));btn('pause');btn('resume');
gesture(42,0);assert.equal(active.user.punch.tech,'lion');els.fight.onpointerup(right);
els.pause.onclick();btn('options');btn('keys');assert(els.panel.innerHTML.includes('攻防四键'));btn('pause');btn('home');
innerWidth=844;innerHeight=390;handlers.resize();
els.start.onclick();clearLane();checkRoles(0);
const fixedReset=(team=0)=>{active.reset(team);clearLane();active.energy=60;step(4);checkRoles(team)};
const setNear=()=>{const p=active.user,q=active.players[1];q.x=p.x;q.z=p.z-.95;q.stun=3;q.inv=0};
setNear();press('fight');lift('fight');assert(active.user.punch&&!active.user.dash);checkRoles(0);
fixedReset();setNear();press('fight');step(94);lift('fight');assert.equal(active.stats.combos,1);
fixedReset();active.energy=100;step(4);assert(!els.burstCue.hidden);
els.fight.onpointerdown(finger(25,600,190));els.fight.onpointermove(finger(25,600,230));
assert(active.user.guard);step(4);checkRoles(0);els.fight.onpointerup(finger(25,600,230));
assert(!active.user.guard&&!active.user.punch&&active.energy===100);
press('fight');lift('fight');assert.equal(active.energy,0);checkRoles(0);
fixedReset();press('move');lift('move');assert(active.user.footwork);step(5);checkRoles(0);
fixedReset();press('pass');lift('pass');assert.equal(active.fly.type,'pass');step(4);checkRoles(0);
fixedReset(1);press('pass');lift('pass');assert.equal(active.user.i,2);
fixedReset(1);active.grace=0;active.user.x=active.owner.x;active.user.z=active.owner.z-.94;
down('ArrowRight');press('move');lift('move');up('ArrowRight');assert.equal(active.owner,active.user);
step(3);checkRoles(0);
fixedReset(1);press('shot');lift('shot');assert(active.user.jump);
fixedReset(1);down('KeyW');up('KeyW');assert.equal(active.user.i,2);
fixedReset();down('KeyW');up('KeyW');assert.equal(active.fly.type,'pass');
fixedReset(1);active.grace=0;active.user.x=active.owner.x;active.user.z=active.owner.z-.94;
down('KeyD');up('KeyD');assert.equal(active.owner,active.user);
fixedReset();Object.assign(active.user,{x:0,z:1.36});active.hand();press('shot');assert(active.action.layup);assert.equal(active.charge,null);lift('shot');assert(active.action.layup);
fixedReset();Object.assign(active.user,{x:0,z:1.36});active.hand();press('shot');step(18);checkRoles(0);assert(els.meter.hidden);assert(active.action.dunk);lift('shot');assert(active.action.dunk);
fixedReset();Object.assign(active.user,{x:2.26,z:4.08});active.hand();press('shot');step(5);
assert(els.meter.hidden&&active.action?.touch==='float');lift('shot');
fixedReset();Object.assign(active.user,{x:0,z:3.28});active.hand();down('KeyS');step(4);
assert(els.meter.hidden&&active.action?.inside);up('KeyS');
fixedReset();active.fly={type:'shot'};active.owner=null;press('move');assert(active.user.box);lift('move');assert(active.user.jump);
fixedReset();innerWidth=390;innerHeight=844;handlers.resize();const blockDown=gesture(0,36);assert(active.user.guard);els.fight.onpointercancel(blockDown);
assert(!active.user.guard);innerWidth=844;innerHeight=390;handlers.resize();
els.pause.onclick();btn('options');btn('keys');assert(els.panel.innerHTML.includes('双键'));btn('pause');btn('home');
console.log('Solo three and team four roles, transition, guard, combo, burst, auto drive and shot pressure passed');
// The optional two-button mode remains available. Real taps are modelled
// as down + up, including gestures that have no intermediate move event.
const twoKeys=()=>assert.deepEqual(['move','shot','pass','fight','guard','super'].filter(k=>!els[k].hidden),['move','shot']);
const easyDown=()=>els.move.onpointerdown(finger(51,600,290));
const easyMove=(x,y)=>els.move.onpointermove(finger(51,600+x,290+y));
const easyUp=(x=0,y=0)=>els.move.onpointerup(finger(51,600+x,290+y));
const resetEasy=()=>{els.pause.onclick();btn('home');els.start.onclick();clearLane();twoKeys()};
els.start.onclick();clearLane();twoKeys();
easyDown();easyMove(-41,0);step(3);
assert.match(els.easyPreview.textContent,/传球/);assert(!active.fly&&!active.user.dash);
easyMove(0,0);easyUp();assert(!active.fly&&!active.user.dash&&!active.user.punch);
easyDown();easyUp(-39,0);assert.equal(active.fly.type,'pass');step(38);
assert.equal(active.user.i,2);
resetEasy();easyDown();easyUp(4,4);assert(active.user.dash);step(6);
easyDown();easyUp();assert.equal(active.user.footwork.kind,'hesi');
resetEasy();easyDown();easyMove(0,39);assert(active.user.guard);
els.move.onpointercancel(finger(51,600,329));assert(!active.user.guard&&!active.user.dash);
easyDown();easyMove(0,40);els.pause.onclick();assert(!active.user.guard);btn('resume');
easyUp();assert(!active.user.dash&&!active.user.punch);
easyDown();easyMove(0,-40);easyUp(0,-40);assert(!active.action&&!active.user.dash);
active.user.z=3;active.user.x=0;active.energy=100;active.hand();
easyDown();easyUp(0,-40);assert(active.action.ult);
resetEasy();easyDown();easyUp(40,0);assert.equal(active.user.punch.tech,'lion');
resetEasy();easyDown();easyMove(40,0);step(29);easyUp(40,0);assert(active.user.punch.heavy&&!active.user.punch.tech);
resetEasy();active.reset(1);
easyDown();easyUp(-40,0);assert.equal(active.user.i,2);
resetEasy();active.reset(1);
active.grace=0;active.user.x=active.owner.x;active.user.z=active.owner.z+.95;
els.stick.onpointerdown(finger(61,145,340));assert(readAxis()[0]>.8);
easyDown();easyUp();assert.equal(active.user,active.owner);assert.equal(active.stats.steals,1);
els.stick.onpointerup(finger(61,145,340));
resetEasy();active.fly={type:'shot'};active.owner=null;
easyDown();assert(active.user.box);easyUp();assert(!active.user.box&&active.user.jump>0);
resetEasy();active.fly={type:'shot'};active.owner=null;
easyDown();els.move.onlostpointercapture(finger(51,600,290));assert(!active.user.box&&!active.user.jump);
resetEasy();const near=()=>{const p=active.user,q=active.players[1];q.x=p.x;q.z=p.z-.95;q.stun=3;q.inv=0};
near();easyDown();step(89);easyUp();assert.equal(active.stats.combos,1);assert.equal(active.stats.hitsLanded,3);
resetEasy();near();easyDown();step(21);easyUp();step(40);assert.equal(active.stats.hitsLanded,1);assert(!active.user.dash);
resetEasy();easyDown();step(60);easyUp();assert.equal(active.stats.hitsLanded,0);assert(!active.user.punch&&!active.user.dash);
resetEasy();near();easyDown();step(17);assert(active.user.punch);
active.players[1].x+=4;step(62);easyUp();assert.equal(active.stats.hitsLanded,0);assert(!active.user.punch);
resetEasy();easyDown();easyMove(-40,0);handlers.blur();btn('resume');easyUp(-40,0);assert(!active.fly&&!active.user.dash);
resetEasy();innerWidth=390;innerHeight=844;handlers.resize();
easyDown();easyUp(0,-40);assert.equal(active.fly.type,'pass');
innerWidth=844;innerHeight=390;handlers.resize();
resetEasy();easyDown();easyMove(-40,0);active.reset(1);easyUp(-40,0);assert.equal(active.user.i,0);
resetEasy();easyDown();easyMove(0,40);els.pause.onclick();btn('options');assert(els.panel.innerHTML.includes('双键'));
btn('keys');assert(els.panel.innerHTML.includes('出招摇杆'));btn('pause');btn('home');
console.log('Two-button: tap, double tap, combo, release, miss, steal on the move, pass, switch, boxing out, guard, techniques, ultimate and cancellation passed');
innerWidth=400;innerHeight=800;handlers.resize();
console.log('Combat stick: preview, hysteresis, cancel, stale pointer, block, solo drive, full court rotation, classic fallback OK');
saved=JSON.stringify(storage);els.demo.onclick();
for(const [idx,key] of ['bounce','combo','jumper','fingerRoll','slam'].entries()){
 els[key].onclick();let seen=new Set();
 for(let count=0;count<227;count++){
  step(1);const p=active.user;seen.add(p.finish?.type);seen.add(p.punch?.chain);seen.add(p.side<0?'right':'left');
  assert.equal(active.demo,idx+1);
  if(!idx)seen.add(p.handle);
 }
 for(const part of [['right','left','snap','split','step'],[1,2,3],['jump'],['layup'],['dunk']][idx])assert.ok(seen.has(part),key+' '+part+' '+Array.from(seen).join(','))
}
for(const [group,clips] of [['bounce',['dribble','cross','turn','split','stepback','wrap','stride','hesi','sham']],['jumper',['pullup','jumper','fade']],['fingerRoll',['layup','jelly','float','hook','bank']],['slam',['reverse','line','poster','dunk']],['passDemo',['pass','behind']],['boards',['board']],['combo',['combo','dragon','lion','frog','redirect']]]){
 els[group].onclick();
 for(const [index,clip] of clips.entries()){
  if(index)els.moveNext.onclick();
  const tags=new Set();
  assert(!/[{}]/.test(els.moveHow.textContent));
  for(let n=0;n<155;n++){
   step(1);const a=active.action;
   assert.equal(active.clip,clip);assert(els.moveName.textContent);
   assert(els.playerKit.innerHTML.includes('>'+active.uniform[0].no+'</text>'));
   if(active.user.punch)tags.add(active.user.punch.tech||'combo');
   if(active.fly?.behind)tags.add('behind');
   if(active.user.box)tags.add('board');
   if(a)tags.add(a.touch||a.style||(a.jelly?'jelly':a.pullup?'pullup':a.layup?'layup':a.dunk?'dunk':'jumper'));
   if(active.user.footwork)tags.add(active.user.footwork.kind);
   if(active.fly?.type==='pass'){assert.equal(active.skills[3],6);tags.add('pass')}
  }
  for(const t of clip==='fade'?['stepback','jumper']:clip==='dribble'?[]:[clip])assert(tags.has(t),clip+' '+[...tags].join(','))
 }
 if(clips.length>1){els.moveNext.onclick();step(2);assert.equal(active.clip,clips[0]);els.movePrev.onclick();step(2);assert.equal(active.clip,clips.at(-1))}
}
els.rate.onclick();step(60);els.exitDemo.onclick();
assert(!els.home.hidden&&els.showcase.hidden);assert.equal(JSON.stringify(storage),saved);
console.log('Live demonstrations: crossover, jab/hook/kick, jumper, layup, dunk, isolated saves OK')
els.demo.onclick();els.face.onclick();step(1);assert.equal(active.demo,6);assert.equal(active.user.i,0);
for(const id of [1,2,3,0]){els.nextPlayer.onclick();step(2);assert.equal(active.user.i,id)}
els.prevPlayer.onclick();step(2);assert.equal(active.user.i,3);els.focusPlayer.onclick();assert(active.fullBody);
els.gallery.onpointerdown({...finger(19,112,210),target:els.gallery});
els.gallery.onpointermove(finger(19,112,489));step(4);assert(active.user.angle>1);
els.gallery.onpointerup(finger(19,112,489));els.slam.onclick();step(2);assert.equal(active.demo,5);
els.exitDemo.onclick();assert.equal(JSON.stringify(storage),saved);els.start.onclick();step(1);assert(!active.demo&&active.user.i===0);
console.log('Four-player gallery, rotation, zoom, motion switch, return to match OK')

// Campaign navigation and saves. Force match results only in this UI harness;
// season-probe.cjs separately plays complete games with normal physics.
els.pause.onclick();btn('home');
localStorage.getItem=k=>storage[k]?JSON.stringify(storage[k]):null;
function route(key,n){btn('c-'+key,n)}
function readRoad(){return Road.load(localStorage)}
const beforeQuick=storage['kungfu.court.v2'].played;
els.journey.onclick();step(4);assert.equal(active.walkOn,'fitting');assert(!readRoad());
assert.equal(active.uniform[0].cut,5);assert.equal(els.lobbyName.textContent,'阿龙');assert.equal(active.uniform[0].no,'1');
for(const cut of [8,9,6,7,0,1,2,3,4,5]){route('hair',1);assert.equal(active.uniform[0].cut,cut)}
route('sex',1);assert.equal(active.uniform[0].name,'阿琳');
route('sex',0);assert.equal(active.uniform[0].name,'阿龙');assert.equal(active.uniform[0].cut,5);
route('sex',1);route('home');assert(els.overlay.hidden&&!els.home.hidden&&!els.home.inert&&!readRoad());
els.journey.onclick();step(3);assert.equal(active.walkOn,'fitting');
route('sex',1);route('face',1);route('hair',1);route('height',-1);route('frame',1);
assert.deepEqual(active.uniform[0],{name:'阿琳',no:'1',color:0xffbe17,...Looks.wear(Looks.preset(9,7,185,2))});
assert(!readRoad());route('acceptLook');step(3);
assert.equal(active.walkOn,'creation');assert(els.panel.innerHTML.includes('value="阿琳"'));assert(els.panel.innerHTML.includes('value="1"'));assert(!readRoad());assert(!html.includes("rivals.jpg"));
els.heroName={value:'梁七'};els.heroNum={value:'19'};
route('origin',2);step(5);
assert.equal(active.uniform[0].name,'梁七');assert.equal(active.uniform[0].no,'19');
assert(!readRoad());route('make');step(5);
const startSave=readRoad();
assert.equal(startSave.root,2);assert(els.panel.innerHTML.includes('我叫梁七'));
route('opening',1);assert(els.panel.innerHTML.includes('摸到了篮筐'));
route('opening',2);assert(els.panel.innerHTML.includes('两盏灯'));
assert(els.panel.innerHTML.includes('第一战'));
route('opening',1);route('brief',0);step(4);
assert.equal(active.intro,1);assert(els.panel.innerHTML.includes('开球'));
route('schedule',0);route('map');route('yard');step(4);assert(active.yard);
assert.deepEqual(readRoad(),startSave);
els.atlas.onclick();route('bio',0);route('map');route('archive',0);
assert(els.panel.innerHTML.includes('生涯胜场'));assert(!els.panel.innerHTML.includes('修为'));
route('archive',1);assert(els.panel.innerHTML.includes('每战首胜'));
route('archive',0);route('bio',1);route('archive');route('yard');step(3);
assert.deepEqual(readRoad(),startSave);
assert.deepEqual(readRoad().look,Looks.preset(9,7,185,2));
els.moreKey.onclick();assert.equal(els.shortcuts.hidden,false);els.restyle.onclick();route('height',1);route('yard');
assert.equal(readRoad().look.height,185);
els.restyle.onclick();route('height',1);route('acceptLook');assert.equal(readRoad().look.height,186);
assert.equal(els.routeList.hidden,true);els.mapKey.onclick();assert.equal(els.routeList.hidden,false);
for(let i of [0,2,3,4]){
 els['stop'+i].onclick();step(280);assert(els.panel.innerHTML.includes('class="chapter '));
 route('yard');step(2)
}
const beforeWait=readRoad();
els.trip.onclick();step(10);assert(active.duel);
const warm=active,bY=warm.ball.y;step(130);assert.notEqual(warm.ball.y,bY);
assert.equal(warm.clock,14);assert.deepEqual(readRoad(),beforeWait);
route('rules',0);assert(els.panel.innerHTML.includes('扣篮得分'));assert.equal(active,warm);
route('brief',0);assert(!els.panel.innerHTML.includes('扣篮得分'));assert.equal(active,warm);
route('play',0);step(5);assert(!els.firstPlay.hidden);
document.onkeydown({code:'KeyS',preventDefault(){}});step(7);
assert(els.firstPlay.textContent.includes('绿区'));assert.equal(els.actions['data-hint'],'shot');
active.charge=.62;step(1);assert(els.firstPlay.textContent.includes('松开 S'));assert(els.meter.classList.inZone);
active.charge=.89;step(1);assert(els.firstPlay.textContent.includes('回到绿区'));assert(!els.meter.classList.inZone);
active.charge=1.25;step(1);assert(els.meter.classList.inZone);
document.onkeyup({code:'KeyS'});step(3);assert(els.firstPlay.hidden);assert.equal(els.actions['data-hint'],'');
els.pause.onclick();route('yard');
assert.equal(readRoad().played,0);
els.trip.onclick();route('play',0);active.score=[0,6];active.finished=true;step(2);
assert.equal(readRoad().rank,0);assert.equal(readRoad().xp,25);
assert(!els.panel.innerHTML.includes(Road.stages[0].after));route('yard');
// Run a real season in the DOM harness, with only TapTap's native video mocked.
now+=61000;
let vLoad,vClose,views=0,vCreates=0;
window.tap={createRewardedVideoAd(opts){
 assert.equal(opts.orientation,'landscape');vCreates++;
 return {onLoad(f){vLoad=f},onClose(f){vClose=f},onError(){},show(){views++},load(){}}
}};
const offered=()=>els.panel.buttons.some(b=>b.dataset.do==='bonus');
for(let j=0;j<Road.stages.length;j++){
 els.trip.onclick();step(3);assert.equal(active.intro,j+1);
 if(j===16||j===19||j===20||j===22){
  const stage=Road.stages[j];
  assert(els.panel.innerHTML.includes((stage.full?'全场 ':'半场 ')+stage.size+'V'+stage.size));
  route('squad');step(2);assert.equal(active.players.length,stage.size);
  route('brief',j);step(2);assert.equal(active.intro,j+1)
 }
 if(j===Road.stages.length-1){
  assert(els.panel.innerHTML.includes('5V5'));
  route('squad');
  for(const [seat,id] of [[0,5]]){
   route('seat',seat);route('swap',id)
  }
  assert.deepEqual(readRoad().starters,[5,2,3,4]);
 }
 route('play',j);step(3);assert.equal(active.stage.index,j);
 if(j===Road.stages.length-1){
  assert.equal(active.players.length,10);
  assert.deepEqual(active.five,[5,2,3,4]);
  const origin=active.user.z;
  document.onkeydown({code:'ArrowRight',preventDefault(){}});step(15);
  document.onkeyup({code:'ArrowRight',preventDefault(){}});
  assert(active.user.z<origin);
  press('pass');lift('pass');assert(active.fly?.type==='pass');
  const q=active.fly.target;step(36);assert.equal(active.user,q);
  els.pause.onclick();btn('resume');step(1);assert(active.full)
 }
 if(j===3){assert.equal(active.partner,0);assert(!active.apprentice)}
 active.score=[active.goal,0];active.finished=true;step(3);
 const saved=readRoad();assert.equal(saved.rank,j+1);
 assert(els.panel.innerHTML.includes(Road.stages[j].after));
 if(j===1){
  assert(offered());assert.equal(vCreates,0);
  btn('bonus');btn('bonus');assert.equal(views,0);vLoad();vClose({isEnded:false});
  assert.deepEqual(readRoad(),saved);assert.equal(views,1);
  btn('bonus');vLoad();vClose({isEnded:true});vClose({isEnded:true});
  const paid=readRoad();
  assert.equal(vCreates,1);assert.equal(views,2);assert(!offered());
  assert.equal(paid.xp,saved.xp+50);assert.equal(paid.videoBonus.count,1);
  assert.equal(Road.stars(paid),Road.stars(saved));assert.equal(paid.wins,saved.wins);
 }else assert(!offered());
 if(Road.stages[j].join!=null)assert(saved.crew.includes(Road.stages[j].join));
 Road.settle(saved,active);assert.equal(saved.played,j+2);
 if(j===0){
  route('profile');route('raise',1);assert.equal(readRoad().stats[1],1);
  assert(els.panel.innerHTML.includes('抗干扰'));route('raise',14);assert.equal(readRoad().stats[14],1);
  assert(els.panel.innerHTML.includes('抗干扰'));route('yard');
  els.stop4.onclick();step(280);route('inspectGift',0);route('wear',0);assert.equal(readRoad().wear,0);
 }else if(j===1){route('yard');step(2);els.stop3.onclick();step(280);route('recruit',0)}
 else if([2,7,12].includes(j)){route('master');route('learn')}
 else route('yard');
 step(2)
}
assert.equal(readRoad().learned.length,3);assert.equal(readRoad().wins,Road.stages.length);
assert(active.lit);
const beforeReel=readRoad(),captionNode=elem(),toggle=elem();
els.panel.querySelector=key=>key==='.holdStory'?toggle:key.includes('data-save-state')||key.includes('data-waiting')?null:captionNode;
els.atlas.onclick();route('scene',0);step(3);assert.equal(active.intro,1);
route('holdStory');step(570);assert.equal(active.intro,1);
route('holdStory');step(530);assert.equal(active.intro,2);
for(let n=2;n<Road.stages.length;n++){
 route('scene',n);step(5);assert.equal(active.intro,n+1);assert(els.panel.innerHTML.includes(Road.stages[n].after))
}
step(540);assert.equal(active.intro,26);assert.equal(toggle.textContent,'重播');
route('lights');step(3);assert(active.lit);assert.deepEqual(readRoad(),beforeReel);
els.trip.onclick();route('confirm');route('newSeason');
assert.equal(readRoad().season,2);assert.equal(readRoad().rank,0);assert.equal(readRoad().history.length,1);
assert.equal(readRoad().stats[1],1);assert.equal(readRoad().wear,0);
els.exitRoad.onclick();
const beforeDojo=readRoad();
els.guide.onclick();route('arts');step(4);
for(const id of Arts.ids){
 assert.equal(active.style,id);assert(els.panel.innerHTML.includes(Arts.styles[id].name));
 route('pace');step(8);assert(active.slow);route('pace');assert(!active.slow);
 step(28);route('arts',Arts.ids[(Arts.ids.indexOf(id)+1)%Arts.ids.length])
}
route('dojoExit');assert.deepEqual(beforeDojo,readRoad());
els.start.onclick();step(3);
assert(!active.stage&&!active.yard&&active.time>175);
assert.equal(storage['kungfu.court.v2'].played,beforeQuick);
console.log('Courtyard, 26 season screens, promotion, restoration, NG+ and quick match isolation passed')

// Simulate the game in the mini-game host with an already completed season.
els.pause.onclick();btn('home');
let nickCount=0,syncCount=0;
window.tap={
 getSetting({success}){success({authSetting:{'scope.userInfo':true}})},
 getUserInfo({success}){nickCount++;success({userInfo:{nickName:'🏀风起长乐里&<>！'}})},
 getLeaderboardManager(){return {submitScores({scores,callback}){syncCount++;assert(scores.some(v=>v.score===beforeDojo.history[0].stars));callback.onSuccess({})}}}
};
els.league.onclick();assert(els.panel.innerHTML.includes('连接 TapTap'));assert.equal(syncCount,0);
btn('t-terms');btn('t-skip');assert.equal(syncCount,0);
btn('t-terms');btn('t-on');assert.equal(syncCount,1);assert.equal(nickCount,0);
btn('t-badges');btn('t-badges',8);assert(els.panel.innerHTML.includes('满星宗师'));btn('t-back');
els.journey.onclick();els.account.onclick();route('archive');btn('t-rename');
assert.equal(nickCount,1);assert(els.panel.innerHTML.includes('风起长乐里'));
btn('t-back');assert.deepEqual(readRoad(),beforeDojo);
btn('t-rename');btn('t-apply');step(2);assert.deepEqual(readRoad(),{...beforeDojo,name:'风起长乐里'});
assert(els.account.innerHTML.includes('风起长乐里'));
els.exitRoad.onclick();els.league.onclick();btn('t-terms');btn('t-off');assert.equal(storage['kungfu.court.v2'].tapConsent,0);
assert.equal(syncCount,1);console.log('TapTap hub, opt-in/out, archived progress, nickname confirmation and cancellation passed');
