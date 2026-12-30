'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const timers=new Map();
const env=vm.createContext({Date,Promise,setTimeout(fn,ms){timers.set(fn,ms);return fn},clearTimeout(fn){timers.delete(fn)}});
for(const f of ['match','arena','career','rewarded'])vm.runInContext(fs.readFileSync('dist/'+f+'.js','utf8'),env);
const {VictoryVideo:V,Road}=vm.runInContext('({VictoryVideo,Road})',env);
const t=new Date(2026,11,30,12).getTime(),game=(index=1)=>({
 stage:Road.stages[index],finished:true,practice:-1,reward:{won:true,first:true,up:0}
});
const hero=Road.make('阿龙',1),m=game(),db=new Map(),store={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
hero.xp=155;
for(const g of [null,game(0),{...m,practice:1},{...m,stage:null},{...m,finished:false},{...m,reward:{first:true,won:false}},{...m,reward:{first:false,won:true}}])
 assert(!V.eligible(hero,g,60000,t));
assert(!V.eligible(hero,m,59999,t));assert(V.eligible(hero,m,60000,t));
assert(V.credit(hero,m,t));assert(!V.credit(hero,m,t));assert.equal(hero.xp,205);
assert.equal(m.reward.up,1);assert.equal(Road.points(hero),4);
assert(!V.eligible(hero,m,60000,t+300000));
assert(Road.save(hero,store));const resumed=Road.load(store);
assert.deepEqual(resumed,hero);
assert(!V.eligible(resumed,game(2),60000,t+299999));
for(let j=1;j<3;j++){
 const next=game(j+1),now=t+300000*j;
 assert(V.eligible(resumed,next,60000,now));assert(V.credit(resumed,next,now))
}
assert(!V.eligible(resumed,game(4),60000,t+900000));
assert(V.eligible(resumed,game(4),60000,t+86400000));
V.credit(resumed,game(4),t+86400000);assert.equal(resumed.videoBonus.count,1);
assert.equal(Road.stars(resumed),0);assert.equal(resumed.wins,0);
const unavailable=V.create(()=>null,()=>assert.fail());
assert(!unavailable.available());assert(!unavailable.watch(()=>true,()=>assert.fail()));
function fixture(show=()=>Promise.resolve()){
 const s={created:0,shown:0,still:true,audio:[],out:[]},host={
  requirePrivacyAuthorize(p){s.auth=p},
  createRewardedVideoAd(opts){
   s.created++;assert.equal(opts.orientation,'landscape');
   return {onLoad(f){s.ready=f},onClose(f){s.close=f},onError(f){s.error=f},
    show(){s.shown++;return show()},load(){return Promise.resolve()}}
  }
 };
 s.api=V.create(()=>host,mute=>s.audio.push(mute));
 s.watch=()=>s.api.watch(()=>s.still,code=>s.out.push(code));
 s.start=()=>{assert(s.watch());assert(!s.watch());s.auth.success();s.auth.success()};
 s.timeout=ms=>{assert.equal(timers.size,1);const [[fn,delay]]=timers;assert.equal(ms,delay);fn()};
 return s
}
async function test(){
 let s=fixture();
 assert(s.watch());s.auth.fail();s.auth.success();
 assert.equal(s.created,0);assert.deepEqual(s.out,['declined']);
 s=fixture();s.watch();s.api.cancel();s.auth.success();assert.equal(s.created,0);
 s=fixture();s.start();assert(s.api.loading());s.api.cancel();s.ready();
 assert.equal(s.shown,0);assert.deepEqual(s.out,['left']);
 s=fixture();s.start();s.still=false;s.ready();assert.equal(s.shown,0);
 s=fixture();s.start();s.error({errCode:'2004'});s.ready();assert.equal(s.shown,0);
 assert.deepEqual(s.out,['failed']);
 s=fixture();s.start();s.timeout(8000);s.ready();assert.equal(s.shown,0);
 s=fixture(()=>new Promise(()=>{}));s.start();s.ready();s.timeout(8000);s.close({isEnded:true});
 assert(!s.api.available());assert.deepEqual(s.out,['failed']);assert.deepEqual(s.audio,[true,false]);
 s=fixture();s.start();s.ready();await Promise.resolve();s.timeout(180000);
 assert(!s.api.available());s.close({isEnded:true});assert.deepEqual(s.out,['failed']);
 for(const fn of [()=>Promise.reject(Error('offline')),()=>{throw Error('offline')}]){
  s=fixture(fn);s.start();s.ready();await Promise.resolve();assert.deepEqual(s.out,['failed']);
  assert.deepEqual(s.audio,[true,false])
 }
 s=fixture();
 for(const res of [undefined,{}, {isEnded:false},{isEnded:'true'},{isEnded:true}]){
  s.start();s.close({isEnded:true});s.ready();await Promise.resolve();
  assert(!s.watch());s.close(res);s.close({isEnded:true});
  assert.equal(timers.size,0)
 }
 assert.equal(s.created,1);assert.equal(s.shown,5);
 assert.deepEqual(s.out,['skipped','skipped','skipped','skipped','complete']);
 console.log('Reward video OK: eligibility, saved cap, cooldown, privacy, stale callbacks, cancellation, load/show/close failure, audio, single credit')
}
test().catch(e=>{console.error(e);process.exitCode=1});
