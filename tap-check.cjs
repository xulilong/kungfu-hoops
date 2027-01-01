'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {League}=vm.runInNewContext(fs.readFileSync('dist/tap.js','utf8')+';({League})',{Set,Map,Date});
const empty={win:0,seen:[]},game={practice:-1,size:2,hard:true,finished:true,score:[21,14],stats:{combos:1}};
const top={runs:Array.from({length:26},()=>({stars:3})),history:[],rank:26,wins:26,crew:[0,2,3,4,5],learned:[1]};
const trial={...game,practice:0};
for(const size of [3,5])assert.equal(League.tally({...empty,duoBest:2},null,{...game,size}).values[1],2);
assert.equal(League.tally(empty,null,trial).won.length,0);
assert.equal(League.tally(empty,null,{...game,finished:false}).won.length,0);
for(const m of [{...game,hard:false},{...game,size:1},{...game,stage:{}},{...game,score:[3,21]}])assert.equal(League.tally(empty,null,m).values[1],0);
const data=League.tally({win:1,seen:[1,2,3,4,5,6,7,8,9,10]},top,game);
assert.equal(data.won.length,9);assert.equal(data.values.join(','),'78,7');
assert.equal(League.tally({duoBest:14}, {...top,history:[{stars:72}],runs:[{stars:0}]},game).values.join(','),'72,14');
const cache=[],alerts=[],reads=[],accepted=[];let userListener,buttonClick,buttonGone=false,openId,opened=0;
const host={
 getLeaderboardManager:()=>({submitScores(o){cache.push(o)},openLeaderboard(o){openId=o.leaderboardId;o.callback.onSuccess()}}),
 createAchievementManager:()=>({registerListener(o){userListener=o},unlockAchievement({achievementId:id}){accepted.push(id);if(id!=='KF_FIRST')userListener.onAchievementSuccess(0,{achievementId:id})},showAchievements(){opened++}}),
 getSetting({success}){success({authSetting:{'scope.userInfo':true}})},
 getUserInfo(o){assert.equal(o.withCredentials,false);o.success({userInfo:{nickName:'月白'}})},
 createUserInfoButton(o){assert.equal(o.withCredentials,false);return{onTap(callback){buttonClick=callback},destroy(){buttonGone=true}}}
};
const api=League.connect(()=>host,x=>alerts.push(x));
const silent=League.connect(()=>host,()=>{},true);silent.use(true);silent.sync(data);api.sync(data);assert.equal(cache.length,0);
api.enable(ok=>assert(ok));api.sync(data);api.sync(data);
assert.equal(cache.length,1);assert.equal(accepted.length,9);
assert.equal(cache[0].scores.map(x=>x.leaderboardId).join(','),'ocd4sp34e55bd2q6zb,rr642m8h3bw78h3146');
cache[0].callback.onFailure();userListener.onAchievementFailure('KF_FIRST',1,'offline');api.sync(data);assert.equal(cache.length,2);assert.equal(accepted.length,10);
userListener.onAchievementSuccess(0,{achievementId:'KF_FIRST'});
const better={...data,values:[78,12]};api.sync(better);cache[1].callback.onSuccess({});
assert.equal(cache[2].scores.length,1);assert.equal(cache[2].scores[0].score,12);
cache[2].callback.onSuccess({});api.sync(better);assert.equal(cache.length,3);assert.equal(accepted.length,10);
api.open(1);assert.equal(openId,League.boards[1][0]);api.show();assert.equal(opened,1);
const target={isConnected:true,getBoundingClientRect:()=>({width:132,height:32,left:300,top:50})};
api.nick(target,n=>reads.push(n));assert.equal(reads[0],'月白');
host.getSetting=o=>o.success({authSetting:{}});api.nick(target,n=>reads.push(n));api.unmount();buttonClick({userInfo:{nickName:'迟到'}});assert(buttonGone);assert.equal(reads.length,1);
api.nick(target,n=>reads.push(n));buttonClick({userInfo:{nickName:'萤火'}});assert.equal(reads[1],'萤火');
api.use(false);api.sync(data);assert.equal(cache.length,3);
host.requirePrivacyAuthorize=({fail})=>fail();api.enable(ok=>assert(!ok));assert(!api.allowed());
const source=fs.readFileSync('功夫篮球-v3.7.9.html','utf8');assert(source.includes("createRewardedVideoAd"));assert(!/createBannerAd|createInterstitialAd|showAd\(/.test(source));
assert(!/openapi\.taptap|serverSecret|clientSecret/i.test(source));
console.log('2 boards + 9 badges, old season, trial/preview/defeat, consent, native nicknames, duplicate callbacks, retry, higher score in flight, no forced ad formats: passed');
let release;
host.requirePrivacyAuthorize=o=>{release=o.success};
api.enable(()=>assert.fail('cancelled authorisation must not connect'));
api.use(false);release();assert(!api.allowed());
const store=new Map([['a','old']]);
const part=source.slice(source.indexOf('const inClient='),source.indexOf('let session=null,saves;'));
const fork=vm.runInNewContext(fs.readFileSync('dist/saves.js','utf8')+'\n'+part+';const saves=createCourtSaves(null,()=>localStorage,trialPrefix,rehearsal);saves.open();saves',{$:()=>null,window:{location:{search:'',pathname:'/kungfu-hoops/court360.html'}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
assert.equal(fork.getItem('a'),'old');fork.setItem('a','trial');assert.equal(fork.getItem('a'),'trial');assert.equal(store.get('a'),'old');
console.log('Cancelled consent and separate trial save slots passed');

const partial={getUserInfo(){}},selective=League.connect(()=>partial,()=>{});
assert(selective.available());assert(!selective.hasBadges()&&!selective.hasBoards());
partial.getLeaderboardManager=host.getLeaderboardManager;
assert(selective.hasBoards()&&!selective.hasBadges());
partial.createAchievementManager=host.createAchievementManager;
assert(selective.hasBoards()&&selective.hasBadges());
