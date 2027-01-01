'use strict';
// The public board's currentUserScore.user.openid identifies this game's player.
// Never use a nickname, rank, appId, cached last user or an empty id as a key.
const CourtAccount=(()=>{
 function key(id){
  if(typeof id!=='string'||!id.trim()||id!==id.trim()||!/^[\x21-\x7e]{1,96}$/.test(id))throw Error('no current player');
  // Case-safe on the local file system, even when two ids differ only in case.
  return 'kf.user.'+Array.from(id,c=>c.charCodeAt(0).toString(16)).join('')+'.'
 }
 function lookup(tap,board){
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('identity timeout')),4000);
   const failed=()=>{clearTimeout(timer);reject(Error('identity unavailable'))};
   try{
    tap.getLeaderboardManager().loadCurrentPlayerLeaderboardScore({
     leaderboardId:board,collection:'public',periodToken:'',
     callback:{onFailure:failed,onSuccess(res){
      clearTimeout(timer);
      try{resolve(key(res?.currentUserScore?.user?.openid))}catch{failed()}
     }}
    })
   }catch{failed()}
  })
 }
 async function identify(tap){
  for(const [board] of League.boards){
   try{return await lookup(tap,board)}catch{}
  }
  throw Error('identity unavailable')
 }
 function cover(title,description='',primary='',proceed=null,alt='',other=null){
  const get=id=>document.getElementById(id),mask=get('identityCover');
  if(!mask)return;
  get('game').style.visibility=title?'hidden':'';
  mask.hidden=!title;
  get('identityTitle').textContent=title;
  get('identityDetail').textContent=description;
  for(const [id,text,fn] of [['identityRetry',primary,proceed],['identityGuest',alt,other]]){
   const button=get(id);button.hidden=!fn;button.textContent=text;button.onclick=fn
  }
 }
 const reload=()=>window.location.reload();
 function failed(guest){
  window.courtBoot?.waitForPlayer?.(true);
  cover('暂时无法确认 TapTap 账号','请检查网络和登录状态。临时试玩不会读取或保存进度，也不会上榜。','重新连接',reload,'临时试玩',()=>{
   cover('');window.courtBoot?.waitForPlayer?.(false);guest()
  })
 }
 function watch(owner){
  let epoch=0,state='active',checking=null,callbacks={},resumeTask=null;
  const active=()=>state==='active'&&!document.hidden;
  function suspend(){
   if(state==='changed')return;
   ++epoch;checking=null;resumeTask=null;state='paused';
   cover('正在核对 TapTap 账号');
   callbacks.pause?.()
  }
  function changed(){
   suspend();state='changed';
   cover('TapTap 账号已切换','原账号的存档已隔离。请重新进入游戏，读取当前账号的进度。','重新进入',reload)
  }
  function verify(){
   if(!active())return Promise.resolve(false);
   if(checking)return checking;
   const ticket=epoch;
   checking=identify(window.tap).then(now=>{
    if(ticket!==epoch||!active())return false;
    if(now!==owner){changed();return false}
    return true
   },()=>false).finally(()=>{if(ticket===epoch)checking=null});
   return checking
  }
  function resume(){
   if(state==='changed'||document.hidden||resumeTask)return;
   suspend();const ticket=epoch;
   resumeTask=identify(window.tap).then(now=>{
    if(ticket!==epoch||document.hidden)return;
    if(now!==owner)return changed();
    state='active';cover('');callbacks.resume?.()
   },()=>{
    if(ticket!==epoch)return;
    cover('暂时无法确认当前账号','原进度仍在本机。连接网络后重试，或重新进入游戏。','重试',resume,'重新进入',reload)
   }).finally(()=>{if(ticket===epoch)resumeTask=null})
  }
  function bind(fns){
   callbacks=fns;
   const listen=(target,event,fn)=>target?.addEventListener?.(event,fn);
   listen(document,'visibilitychange',()=>document.hidden?suspend():resume());
   listen(window,'pagehide',suspend);
   listen(window,'pageshow',e=>{if(e?.persisted||!active())resume()});
   listen(window,'focus',()=>{if(!active())resume()});
   listen(window,'blur',suspend);
   listen(window,'online',()=>{if(!active())resume();else callbacks.online?.()});
   try{window.tap?.onHide?.(suspend)}catch{}
   try{window.tap?.onShow?.(resume)}catch{}
   if(document.hidden)suspend()
  }
  return {owner,active,bind,verify,run(fn){const ticket=epoch;return verify().then(ok=>{
   if(ok&&ticket===epoch&&active())return fn();
   return false
  })}}
 }
 return {key,identify,watch,failed}
})();

// Only run after the player confirms ownership. The original keys and files
// survive. Never import platform settings, previous authorizations or scores.
async function importCourtCareer(session,storage,web){
 const task=async()=>{
  if(!session.active()||storage.unread()||Road.load(storage))return false;
  const old=createCourtSaves(window.tap,web,'',false,'',true);
  await old.open();
  const player=Road.load(old);
  if(!player||!await session.verify())return false;
  const current=createCourtSaves(window.tap,web,'',false,session.owner);
  await current.open();
  if(current.unread()||Road.load(current)||!await session.verify())return false;
  if(!await old.reserve(session.owner))return false;
  return session.run(async()=>{
   if(Road.load(storage))return false;
   const prefs=JSON.parse(storage.getItem('kungfu.court.v2')||'{}');
   prefs.tapConsent=0;
   storage.setItem('kungfu.court.v2',JSON.stringify(prefs));
   return await storage.saveImported(player)?player:false
  })
 };
 const locks=globalThis.navigator?.locks;
 return locks?locks.request('kf-career-import',task):task()
}
