'use strict';
// Never put a version or a WebView origin in these native keys. A/B slots
// are complete snapshots. Only replace the other slot after a verified read.
function createCourtSaves(tap,web,prefix='',preview=false,owner='',legacyRead=false){
 // Keep the standalone browser trial fallback separate from the TapTap owner.
 const physical=owner+prefix;
 const career='kungfu.changle.career.3',prefs='kungfu.court.v2';
 let webSafe=false;
 const mirror='kungfu.hoops.save.mirror';
 const key=i=>owner+'kungfu.hoops.save.'+i;
 const cache=new Map(),targets=[];
 let rev=0,ready=false,problem=false,unread=false,last='',pending=null,writing=false,draining=null,notify=()=>{};
 const decode=s=>{try{return typeof s==='string'?JSON.parse(s):s}catch{return null}};
 const object=o=>o&&typeof o==='object'&&!Array.isArray(o);
 const validHero=h=>object(h)&&Road.valid(h);
 const webRead=k=>{try{return web().getItem(physical+k)??(!owner&&prefix?web().getItem(k):null)}catch{return null}};
 function webWrite(k,v){
  try{const w=web();w.setItem(physical+k,v);return w.getItem(physical+k)===v}catch{return false}
 }
 function value(k){return cache.has(k)?cache.get(k):webRead(k)}
 function nativeValue(v){
  const o=decode(v);
  if(!object(o)||o.v!==1||!Number.isSafeInteger(o.rev)||o.rev<1||
     (o.hero!==null&&!validHero(o.hero))||(o.prefs!==null&&!object(o.prefs)))return null;
  return o
 }
 // Order by irreversible progress first. A fresh or stale window cannot
 // displace an advanced season, even if it happens to write a newer revision.
 function compare(a,b){
  for(const k of ['season','rank','played','xp']){
   const d=(a.hero?.[k]||0)-(b.hero?.[k]||0);if(d)return d
  }
  return a.rev-b.rev
 }
 const absent=e=>/1300002|ENOENT|no such file|not found|not exist|no data|不存在|未找到|没有数据/i.test([e?.errno,e?.errCode,e?.errMsg,e?.message,e].join(' '));
 function call(obj,method,fields){
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('storage timeout')),2200);
   const success=r=>{clearTimeout(timer);resolve(r)},fail=e=>{clearTimeout(timer);reject(e)};
   try{const result=obj[method]({...fields,success,fail});result?.then?.(success,fail)}catch(e){fail(e)}
  })
 }
 function add(host,read,write,args,params){
  if(!host)return;
  const sync=typeof host[read+'Sync']==='function'&&typeof host[write+'Sync']==='function';
  const asyncPair=typeof host[read]==='function'&&typeof host[write]==='function';
  if(!sync&&!asyncPair)return;
  // Some hosts expose sync shims that throw, or acknowledge writes without
  // persisting. Read both slots again before using their callback API.
  const t={sync,asyncPair,slot:-1,snapshot:null,blocked:false,ok:0};
  t.get=i=>t.sync?host[read+'Sync'](...args(i)):call(host,read,params(i)).then(r=>r?.data);
  t.put=(i,s)=>t.sync?host[write+'Sync'](...args(i,s)):call(host,write,params(i,s));
  targets.push(t)
 }
 if(!preview&&!prefix&&tap){
  try{add(tap,'getStorage','setStorage',(i,s)=>s===undefined?[key(i)]:[key(i),s],
   (i,s)=>s===undefined?{key:key(i)}:{key:key(i),data:s})}catch{}
  try{
   const fs=tap.getFileSystemManager?.(),root=tap.env?.USER_DATA_PATH||'tapfile://usr';
   const path=i=>root+'/'+key(i)+'.json';
   add(fs,'readFile','writeFile',(i,s)=>s===undefined?[path(i),'utf8']:[path(i),s,'utf8'],
    (i,s)=>s===undefined?{filePath:path(i),encoding:'utf8'}:{filePath:path(i),data:s,encoding:'utf8'})
  }catch{}
 }
 function readSlot(t,i,raw){
  if(raw==null||raw==='')return;
  const o=nativeValue(raw);
  if(!o){t.corrupt=true;return}
  rev=Math.max(rev,o.rev);
  if(!t.snapshot||compare(o,t.snapshot)>0){t.snapshot=o;t.slot=i}
 }
 function failed(t,e){if(!absent(e))t.blocked=true}
 function verify(t,i,o,s,raw){
  if((typeof raw==='string'?raw:JSON.stringify(raw))!==s)return;
  t.slot=i;t.ok=o.rev;t.snapshot=o
 }
 function stale(t,raw,o){
  const other=nativeValue(raw);
  if(!other)return false;
  if(compare(other,o)>0||other.rev>=o.rev&&other.rev!==t.snapshot?.rev){t.blocked=true;return true}
  return false
 }
 function syncWrite(t,o,s){
  const i=t.slot===0?1:0;
  try{
   let prior;
   try{prior=t.get(i)}catch(e){if(!absent(e))throw e}
   if(stale(t,prior,o))return;
   t.put(i,s);verify(t,i,o,s,t.get(i))
  }catch{}
  if(t.ok!==o.rev&&t.asyncPair){t.sync=false;t.recheck=true}
 }
 function status(){
  if(problem||unread)return 'error';
  if(!targets.length)return tap&&!prefix?'web':'ok';
  if(!rev||targets.some(t=>t.ok===rev))return 'ok';
  return writing||pending?'pending':webSafe?'web':'error'
 }
 async function drain(){
  writing=true;
  while(pending){
   const {o,s}=pending;pending=null;
   await Promise.all(targets.filter(t=>!t.sync&&!t.blocked).map(async t=>{
    if(t.recheck){
     t.recheck=false;
     await readBoth(t);
     if(t.blocked||t.snapshot&&compare(t.snapshot,o)>0){t.blocked=true;return}
     if(t.snapshot?.rev===o.rev&&JSON.stringify(t.snapshot)===s){t.ok=o.rev;return}
    }
    const i=t.slot===0?1:0;
    try{
     let prior;
     try{prior=await t.get(i)}catch(e){if(!absent(e))throw e}
     if(stale(t,prior,o))return;
     await t.put(i,s);verify(t,i,o,s,await t.get(i))
    }catch{}
   }))
  }
  writing=false;notify(status())
 }
 function commit(force=false){
  if(!ready||!targets.length||preview||unread)return;
  const hero=decode(cache.get(career))||null,settings=decode(cache.get(prefs))||null;
  if(!hero&&!settings||hero&&!validHero(hero))return;
  const data=JSON.stringify([hero,settings]);
  if(data===last&&!force)return;
  last=data;
  const o={v:1,rev:++rev,hero,prefs:settings},s=JSON.stringify(o);
  // Keep the revision with both records. The web fallback can be newer
  // even when the player has not played another match (outfit, consent).
  webSafe=webWrite(mirror,s);
  for(const t of targets)if(!t.blocked&&t.sync)syncWrite(t,o,s);
  if(targets.some(t=>!t.sync&&!t.blocked)){pending={o,s};if(!writing)draining=drain()}
 }
 function init(){
  const local=Road.load({getItem:webRead});
  const raw=legacyRead?null:decode(webRead(prefs))||decode(webRead('kungfu.court.v1'));
  const states=targets.map(t=>t.snapshot).filter(Boolean);
  const replica=nativeValue(webRead(mirror));
  if(replica){states.push(replica);rev=Math.max(rev,replica.rev)}
  const chosen=[{hero:local,rev:0},...states].sort((a,b)=>compare(b,a))[0];
  if(legacyRead){
   // The old record is evidence, never a migration target. Do not repair,
   // mirror or even inspect its old platform opt-in when reading a career.
   if(chosen.hero)cache.set(career,JSON.stringify(chosen.hero));
   ready=true;return
  }
  const settingsSource=states.filter(o=>o.prefs).sort((a,b)=>b.rev-a.rev)[0];
  // Never revive an opt-in from a previous, unrelated web profile.
  let options=chosen.rev&&!chosen.prefs&&chosen.rev>settingsSource?.rev?null:settingsSource?.prefs;
  // A revocation in either same-revision copy wins. The standalone settings
  // key still records revocations if there was no room for a complete mirror.
  if(options?.tapConsent===1&&(raw?.tapConsent===0&&replica?.prefs?.tapConsent!==0||
     states.some(o=>o.rev===settingsSource.rev&&o.prefs?.tapConsent===0)))options={...options,tapConsent:0};
  if(!options&&object(raw)&&raw.tapConsent===1&&chosen.rev)raw.tapConsent=0;
  if(chosen.hero){
   const text=JSON.stringify(chosen.hero);
   cache.set(career,text);
   if(chosen.rev&&text!==webRead(career)){
    if(local)webWrite(career+'.bak',JSON.stringify(local));
    webWrite(career,text)
   }
  }
  if(options||object(raw)){
   const settings=JSON.stringify(options||raw);cache.set(prefs,settings);
   if(settings!==webRead(prefs))webWrite(prefs,settings)
  }
  // A failed read is not a new player. Never overwrite an unreadable slot.
  for(const t of targets)if(t.corrupt&&!t.snapshot)t.blocked=true;
  if(!chosen.hero&&(targets.every(t=>t.blocked)||targets.some(t=>t.corrupt)))unread=true;
  ready=true;
  const restored=JSON.stringify({v:1,rev,hero:chosen.hero,prefs:options||null});
  if(rev&&targets.every(t=>!t.corrupt&&!t.blocked&&JSON.stringify(t.snapshot)===restored)){
   webSafe=webRead(mirror)===restored||webWrite(mirror,restored);
   for(const t of targets)t.ok=t.snapshot.rev;
   last=JSON.stringify([chosen.hero,options||null])
  }else commit()
 }
 function readBoth(t){
  return Promise.all([0,1].map(async i=>{
   try{readSlot(t,i,await t.get(i))}catch(e){failed(t,e)}
  }))
 }
 function open(){
  if(preview||!targets.length&&!legacyRead){ready=true;return}
  const waits=[];
  for(const t of targets){
   if(t.sync)for(let i=0;i<2;i++){
    try{readSlot(t,i,t.get(i))}catch(e){failed(t,e)}
   }
   if(t.sync&&t.blocked&&t.asyncPair){t.sync=false;t.blocked=false}
   if(!t.sync)waits.push(readBoth(t));
   else if(!t.snapshot&&t.asyncPair){
    // A no-op bridge may return an empty string even when data exists.
    // If both APIs report absence, prefer the synchronous first write.
    t.sync=false;
    waits.push(readBoth(t).then(()=>{if(!t.snapshot&&!t.blocked)t.sync=true}))
   }
  }
  if(waits.length)return Promise.all(waits).then(init);
  init()
 }
 function setItem(k,v){
  if(legacyRead)throw Error('read-only legacy storage');
  if(preview||!ready)return;
  if(k===career+'.bak'){webWrite(k,v);return}
  if(k===career){
   if(unread)throw Error('read failed');
   const hero=decode(v);
   if(!validHero(hero))throw Error('invalid career');
   const saved=decode(webRead(career));
   if(validHero(saved)&&compare({hero:saved,rev:0},{hero,rev:0})>0){
    problem=true;throw Error('newer season in another window')
   }
  }
  const written=webWrite(k,v);
  problem=false;
  cache.set(k,v);
  if(targets.length)commit(!written&&['web','error'].includes(status()));
  if(!written&&status()!=='pending'&&!(targets.length&&(status()==='ok'||webSafe&&!unread))){
   problem=true;throw Error('save unverified')
  }
  problem=false
 }
 // During a normal match pending writes are retried in the background.
 // Import must not report success on an in-memory copy alone.
 async function saveImported(player){
  if(!owner||!ready||preview||legacyRead||unread||Road.load({getItem:value}))return false;
  const text=JSON.stringify(player);
  const saved=Road.save(player,{getItem:value,setItem});
  if(writing)await draining;
  if(saved&&(webRead(career)===text||webSafe||targets.some(t=>t.ok===rev&&t.snapshot?.hero)))return true;
  // Leave the original and its owner marker in place for a same-account retry.
  cache.delete(career);last='';problem=true;
  return false
 }
 // Only the explicit import path can claim the old, unscoped career.
 // Record the reservation beside every readable source before copying the
 // career. A failed operation can be resumed only by the same owner.
 async function reserve(forOwner){
  if(!legacyRead||!ready||!forOwner||!cache.has(career))return false;
  const token='claim',marker=key(token);
  const records=[];
  const hasWebCareer=!!(Road.load({getItem:webRead})||nativeValue(webRead(mirror))?.hero);
  if(hasWebCareer||webRead(marker))records.push({
   read:()=>webRead(marker),write:()=>{if(!webWrite(marker,forOwner))throw Error('claim failed')}
  });
  for(const t of targets){
   if(t.blocked)throw Error('unavailable storage');
   const read=async()=>{try{return await t.get(token)}catch(e){if(!absent(e))throw e}};
   if(t.snapshot?.hero||await read())records.push({read,write:()=>t.put(token,forOwner)})
  }
  if(!records.length)return false;
  for(const r of records){const who=await r.read();if(who&&who!==forOwner)return false}
  for(const r of records){
   const who=await r.read();
   if(who&&who!==forOwner)return false;
   if(!who)await r.write()
  }
  for(const r of records)if(await r.read()!==forOwner)return false;
  return true
 }
 return {open,reserve,saveImported,unread:()=>unread,getItem:k=>preview?null:value(k),setItem,status,
  onStatus(fn){notify=fn},retry(){
   if(!legacyRead&&!preview&&ready&&targets.length&&!writing&&!unread&&status()!=='ok'){
    const before=rev;commit(true);
    if(rev!==before&&!writing)notify(status())
   }
  }}
}
