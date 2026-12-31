'use strict';
// Only a tap on the optional settlement button can request an ad. Never load a
// video in the lobby, during a match, or just because a player finished a game.
const VictoryVideo=(()=>{
 const amount=50, limit=3, gap=300000;
 const day=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
 function eligible(hero,game,age,now){
  if(!hero||!game?.finished||game.practice!==-1||!(game.stage?.index>=1)||
     !game.reward?.first||!game.reward.won||game.reward.bonus||age<60000)return false;
  const last=hero.videoBonus;
  return !last||((day(now)!==last.day||last.count<limit)&&now-last.time>=gap)
 }
 function credit(hero,game,now){
  const reward=game.reward,last=hero.videoBonus;
  if(reward.bonus)return false;
  const before=Road.level(hero);
  reward.bonus=amount;
  hero.xp+=amount;
  reward.up+=Road.level(hero)-before;
  hero.videoBonus={time:now,day:day(now),count:last?.day===day(now)?last.count+1:1};
  return true
 }
 function create(host,mute){
  let ad,active,ready=false,invalid=false;
  function end(req,outcome){
   if(req!==active||!req)return;
   active=null;clearTimeout(req.timer);
   if(req.showing)mute(false);
   req.done(outcome)
  }
  function cancel(){
   if(active?.showing)invalid=true;
   if(active)end(active,'left')
  }
  function display(req){
   if(active!==req||req.showing||!req.loading)return;
   if(!req.current())return end(req,'left');
   clearTimeout(req.timer);req.showing=true;ready=false;
   // If the host never reports a close, leave progression usable. Retire this
   // singleton so a delayed close can never grant credit for a later game.
   const retire=()=>{if(active===req){invalid=true;end(req,'failed')}};
   req.timer=setTimeout(retire,8000);
   mute(true);
   try{
    Promise.resolve(ad.show()).then(()=>{
     if(active!==req)return;
     clearTimeout(req.timer);req.timer=setTimeout(retire,180000)
    },()=>end(req,'failed'))
   }
   catch{end(req,'failed')}
  }
  function loaded(){
   ready=true;
   if(active?.loading&&!active.showing)display(active)
  }
  function load(req){
   if(active!==req||req.loading)return;
   if(!req.current())return end(req,'left');
   try{
    if(!ad){
     ad=host().createRewardedVideoAd({orientation:'landscape'});
     ad.onClose(res=>{
      if(!active?.showing)return;
      end(active,res?.isEnded===true?'complete':'skipped')
     });
     ad.onError(()=>{ready=false;if(active?.loading)end(active,'failed')});
     ad.onLoad(loaded);
     req.loading=true;
     // Creation starts the first load. Subsequent attempts reuse the instance.
     if(ready)display(req)
    }else{
     req.loading=true;
     if(ready)return display(req);
     const loading=ad.load();
     if(loading?.then)loading.then(()=>{
      if(active===req&&!req.showing)display(req)
     },()=>{if(!req.showing)end(req,'failed')})
    }
   }catch{end(req,'failed')}
  }
  function available(){return !invalid&&typeof host()?.createRewardedVideoAd==='function'}
  function watch(current,done){
   if(active||!current()||!available())return false;
   const req=active={current,done,loading:false,showing:false};
   req.timer=setTimeout(()=>end(req,'failed'),8000);
   try{
    const tap=host();
    if(tap.requirePrivacyAuthorize)tap.requirePrivacyAuthorize({success:()=>load(req),fail:()=>{if(!req.loading)end(req,'declined')}});
    else load(req)
   }catch{end(req,'failed')}
   return true
  }
  return {watch,available,cancel,loading:()=>!!active?.loading&&!active.showing}
 }
 return {amount,eligible,credit,create}
})();
