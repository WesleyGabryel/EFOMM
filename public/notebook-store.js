// One notebook per question. Local writes are never blocked by Firestore.
export const emptySheet=()=>({pages:[[]],feedback:''});
const valid=s=>s&&Array.isArray(s.pages)&&s.pages.length>0&&s.pages.every(Array.isArray)&&typeof s.feedback==='string';
const fresh=()=>({version:null,base:null,sheet:emptySheet()});
export function makeNotebook({key,storage,remote=null,legacy=null,uuid=()=>crypto.randomUUID()}){
 let record=fresh(),localOK=true,remoteStatus=remote?'pending':'local',message='',flight=null,loadFlight=null,localQueue=Promise.resolve();
 const listeners=new Set(),notify=()=>{for(const fn of listeners)fn()};
 const persist=()=>{
  const copy=structuredClone(record);
  localQueue=localQueue.then(async()=>{try{await storage.put(key,copy);localOK=true}catch{localOK=false}notify()});
  return localQueue;
 };
 function snapshot(){return {sheet:structuredClone(record.sheet),localOK,remoteStatus,message}}
 async function load(){
  if(loadFlight)return loadFlight;
  loadFlight=(async()=>{
   try{
    const prior=await storage.get(key);
    if(prior&&valid(prior.sheet))record=prior;
    else if(legacy){const sheet=await legacy();if(valid(sheet)){record={version:uuid(),base:null,sheet};await persist()}}
   }catch{localOK=false}
   notify();return snapshot();
  })();
  return loadFlight;
 }
 function stage(sheet){
  if(!valid(sheet))throw Error('Folhas inválidas.');
  record={...record,sheet:structuredClone(sheet),version:uuid()};
  remoteStatus=remote?'pending':'local';message='';notify();
  return persist();
 }
 async function sync(choice){
  if(!remote)return;
  if(flight)return flight.then(()=>{if(choice||(remoteStatus==='pending'&&!message&&record.version!==record.base))return sync(choice)});
  flight=(async()=>{
   await load();remoteStatus='syncing';notify();
   try{
    const other=await remote.read(),rv=other?.version??null;
    if(other&&(!valid(other.sheet)||!rv))throw Error('O formato da folha na nuvem não é reconhecido.');
    const current=structuredClone(record);
    if(rv===current.version){record.base=rv;await persist()}
    else if(choice==='remote'||(!choice&&current.version===current.base&&other)){
     if(choice==='remote'&&current.version){await storage.put(key+':recovery:'+uuid(),current);await storage.put(key+':recovery:last',current)}
     if(record.version!==current.version)throw Error('Você editou a folha. Sincronize novamente.');
     record=other?{version:rv,base:rv,sheet:structuredClone(other.sheet)}:fresh();await persist();
    }else if(choice==='local'||rv===current.base){
     if(choice==='local'&&other){const backup={...other,base:rv};await storage.put(key+':recovery:'+uuid(),backup);await storage.put(key+':recovery:last',backup)}
     if(current.version){await remote.write({version:current.version,sheet:current.sheet},rv);record.base=current.version;await persist()}
    }else{remoteStatus='conflict';message='Há folhas diferentes neste dispositivo e no Firebase. Nenhuma foi sobrescrita.';notify();return}
    remoteStatus=record.version===record.base?'synced':'pending';message='';
   }catch(e){remoteStatus='pending';message=e?.message||'Não foi possível acessar o Firebase.'}
   finally{notify()}
  })().finally(()=>{flight=null});
  return flight;
 }
 return {load,stage,sync,snapshot,recovery:()=>storage.get(key+':recovery:last'),subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}};
}
let database;
function openDB(){
 if(!database)database=new Promise((resolve,reject)=>{
  const r=indexedDB.open('efomm-manuscritos-v1',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('folhas');
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Banco local bloqueado.'));
 }).catch(e=>{database=null;throw e});
 return database;
}
const fallbackKey=k=>'efomm.notebook.fallback.'+k;
export const notebookStorage={
 async get(key){
  let fallback;try{fallback=JSON.parse(localStorage.getItem(fallbackKey(key))||'null')}catch{}
  if(fallback)return fallback;
  try{const db=await openDB();return await new Promise((resolve,reject)=>{const r=db.transaction('folhas').objectStore('folhas').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
  catch(e){try{localStorage.getItem(fallbackKey(key));return undefined}catch{throw e}}
 },
 async put(key,value){
  try{
   const db=await openDB();await new Promise((resolve,reject)=>{const tx=db.transaction('folhas','readwrite');tx.objectStore('folhas').put(value,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
   try{localStorage.removeItem(fallbackKey(key))}catch{}
  }catch{localStorage.setItem(fallbackKey(key),JSON.stringify(value))}
 }
};
export function migrateLegacy(key,scope){
 try{
  const ownerKey='efomm.pad.legacy-owner',owner=localStorage.getItem(ownerKey);
  if(owner&&owner!==scope)return null;
  const prior=JSON.parse(localStorage.getItem('efomm.pad.1.'+key)||'null');
  if(!Array.isArray(prior)||!prior.length)return null;
  localStorage.setItem(ownerKey,scope);
  return {pages:[prior],feedback:''};
 }catch{return null}
}