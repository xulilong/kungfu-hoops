'use strict';
// Public identifiers in the TapTap mini-game console (app 1238821). No server credentials.
const League=(()=>{
 const boards=[
  ['ocd4sp34e55bd2q6zb','生涯摘星榜','取单季最高星数，满星 78 星','星'],
  ['rr642m8h3bw78h3146','高手净胜榜','2V2 高手快速赛，取单场最大净胜分','分']
 ];
 const badges=[
  ['KF_FIRST','初战告捷','赢下一场生涯赛或正式快速赛'],
  ['KF_CHAIN','拳起三连','打出三连击并完成一场正式比赛'],
  ['KF_MASTER','拜师入门','在济生堂学会第一门绝技'],
  ['KF_STARS','三星战书','在生涯中单场获得三星'],
  ['KF_CREW','五虎聚首','招募五名不同的队友'],
  ['KF_GEAR','满箱奇珍','收集十种不同的图鉴物品'],
  ['KF_DUO','双侠破阵','赢一场 2V2 高手快速赛'],
  ['KF_LIGHTS','长乐灯火','夺冠，点亮长乐里球场'],
  ['KF_PERFECT','满星宗师','单季 26 战集齐 78 星']
 ];
 function tally(p,h,match){
  const current=h?.runs.map(r=>r.stars)||[],best=Math.max(0,current.reduce((a,b)=>a+b,0),...(h?.history.map(s=>s.stars)||[]));
  const ranked=match?.finished&&!match.stage&&match.practice===-1;
  let margin=Number.isInteger(p.duoBest)&&p.duoBest>0&&p.duoBest<=30?p.duoBest:0;
  if(ranked&&match.size===2&&match.hard){
   const v=match.score[0]-match.score[1];if(Number.isInteger(v)&&v>margin&&v<=30)margin=v
  }
  const combo=p.triple===true||!!(match?.finished&&match.practice===-1&&match.stats.combos>0);
  const stars=Number.isInteger(best)&&best<=78?best:0;
  const done=[p.win>0||h?.wins>0,combo,!!h?.learned.length,current.includes(3)||stars>52,
   new Set(h?.crew).size>=5,new Set(p.seen).size>=10,margin>0,h?.rank===26||!!h?.history.length,stars===78];
  const won=badges.filter(([id],i)=>done[i]||Array.isArray(p.earned)&&p.earned.includes(id)).map(([id])=>id);
  return {values:[stars,margin],won,combo}
 }
 function connect(host,feedback,preview=false,session=null){
  let enabled=false,nonce=0,inProgress=0,request=0,latest=null,rank,medal,nativeButton,profileTicket=0;
  const sent=new Map(),unlocked=new Set(),pending=new Map();
  const api=()=>!preview&&host(), available=()=>!!api()&&(!!api().getLeaderboardManager||!!api().getUserInfo||!!api().createAchievementManager);
  const allowed=()=>enabled&&available();
  const hasBoards=()=>typeof api()?.getLeaderboardManager==='function';
  const hasBadges=()=>typeof api()?.createAchievementManager==='function';
  const boardManager=()=>session?api().getLeaderboardManager():(rank??=api().getLeaderboardManager());
  function medalManager(){
   if(!medal){
    const a=api().createAchievementManager({toastEnable:false});
    a.registerListener({onAchievementSuccess(code,info){
     if(a!==medal)return;
     const id=info?.achievementId;if(pending.delete(id))unlocked.add(id)
    },onAchievementFailure(id){if(a===medal)pending.delete(id)}});
    medal=a
   }
   return medal
  }
  function sync(data){
   latest=data;if(!allowed())return;
   // Keep the check next to the actual writes, including callbacks that
   // schedule retries. Nothing is sent while identity is unknown.
   if(session){
    if(!data.won.some(id=>!unlocked.has(id))&&!boards.some(([id],i)=>data.values[i]>(sent.get(id)||0)))return;
    const token=nonce;
    return session.run(()=>{if(token===nonce&&allowed())submit(latest)})
   }
   submit(data)
  }
  function submit(data){
   const now=Date.now();
   if(hasBadges())for(const id of data.won){
    if(unlocked.has(id)||now-pending.get(id)<30000)continue;
    try{pending.set(id,now);medalManager().unlockAchievement({achievementId:id})}catch{pending.delete(id)}
   }
   if(!hasBoards()||inProgress&&now-inProgress<30000)return;
   const scores=boards.map(([leaderboardId],i)=>({leaderboardId,score:data.values[i]}))
    .filter(o=>o.score>(sent.get(o.leaderboardId)||0));
   if(!scores.length)return;
   const ticket=++request;inProgress=now;
   const done=(ok,res)=>{
    if(ticket!==request||!inProgress)return;
    inProgress=0;
    if(!ok)return;
    for(const {leaderboardId,score} of scores){
     if(Array.isArray(res?.results)&&!res.results.some(v=>v.leaderboardId===leaderboardId))continue;
     sent.set(leaderboardId,score)
    }
    if(allowed()&&latest.values.some((x,i)=>x>data.values[i]))sync(latest)
   };
   try{boardManager().submitScores({scores,callback:{onSuccess:res=>done(true,res),onFailure:()=>done(false)}})}
   catch{done(false)}
  }
  function open(i){
   const fail=()=>feedback('TapTap 榜单暂不可用，已保留本机成绩');
   if(!allowed()||!boards[i]||!api().getLeaderboardManager)return fail();
   try{boardManager().openLeaderboard({leaderboardId:boards[i][0],collection:'public',callback:{onSuccess(){},onFailure:fail}})}
   catch{fail()}
  }
  function show(){
   if(allowed()&&api().createAchievementManager)try{medalManager().showAchievements();return}catch{}
   feedback('TapTap 成就暂不可用，解锁记录已保留')
  }
  function unmount(){
   profileTicket++;
   try{nativeButton?.hide?.();nativeButton?.destroy?.()}catch{}
   nativeButton=null
  }
  function suspend(){
   ++nonce;++request;inProgress=0;pending.clear();
   unmount();rank=medal=null
  }
  function use(value){
   nonce++;enabled=!!value&&!preview;
   if(!enabled){suspend();sent.clear();unlocked.clear();latest=null}
  }
  // getUserInfo without credentials never requests the encrypted login payload.
  // Mount the native permission surface only in a user-facing nickname control.
  function nick(anchor,apply,manual=false){
   unmount();if(!allowed())return;
   const a=api(),ticket=profileTicket,valid=()=>allowed()&&profileTicket===ticket;
   const refused=()=>{if(valid()&&manual)feedback('未获取昵称，可继续使用本机球员名')};
   const useName=res=>{
    if(!valid())return;
    const name=res?.userInfo?.nickName;
    if(!name||!/[\u3400-\u9FFFa-zA-Z0-9]/u.test(name)){refused();return}
    unmount();apply(name)
   };
   const read=()=>{if(valid())try{a.getUserInfo({lang:'zh_CN',withCredentials:false,success:useName,fail:refused})}catch{refused()}};
   const mount=()=>{
    if(!valid()||!anchor?.isConnected)return;
    if(!a.createUserInfoButton){if(manual)read();return}
    const b=anchor.getBoundingClientRect();
    if(!b.width||b.width<b.height){if(manual)read();return}
    const r=Math.round;
    try{
     const button=a.createUserInfoButton({type:'text',text:'使用 TapTap 昵称',withCredentials:false,lang:'zh_CN',
      style:{left:r(b.left),top:r(b.top),width:r(b.width),height:r(b.height),lineHeight:r(b.height),fontSize:Math.max(11,r(b.height*.44)),textAlign:'center',backgroundColor:'#143d38',color:'#ffe6a7',borderRadius:3}});
     nativeButton=button;
     button.onTap(res=>{if(!valid())return;if(res?.userInfo)useName(res);else feedback('未授权昵称，仍可手动取名')});
     button.show?.()
    }catch{if(manual)read()}
   };
   try{
    if(!a.getSetting)return mount();
    a.getSetting({success:r=>{if(!valid())return;
     const access=r.authSetting?.['scope.userInfo'];
     if(access===true)read();
     else if(access===false&&manual&&a.openSetting)a.openSetting({success:r=>r.authSetting?.['scope.userInfo']?read():refused(),fail:refused});
     else if(access!==false)mount()
    },fail:mount})
   }catch{mount()}
  }
  function enable(done){
   const token=++nonce;const active=()=>nonce===token;
   const fail=()=>{if(active()){nonce++;feedback('未开启平台服务，仍可在本机游玩');done(false)}};
   const finish=()=>{if(!active())return;use(true);done(true)};
   const start=()=>{
    if(!active())return;
    if(!session)return finish();
    session.run(()=>{finish();return true}).then(ok=>{if(!ok)fail()})
   };
   if(!available())return fail();
   try{if(api().requirePrivacyAuthorize)api().requirePrivacyAuthorize({success:start,fail});else start()}catch{fail()}
  }
  return {enable,use,suspend,allowed,available,hasBoards,hasBadges,open,show,nick,unmount,sync}
 }
 return {boards,badges,tally,connect}
})();
