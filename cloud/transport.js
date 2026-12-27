// Hosted, owner-private application. Durable state on the Site; local cache only for recovery.
import {initialState,sanitizeState} from './engine.js';
const legacyKey='evon-efomm-preview-v2', cacheKey='efomm-cloud-cache-v1', recoveryKey='efomm-cloud-recovery-v1', markerKey='efomm-cloud-legacy-checked-v1';
function storageRead(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
function storageWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
function remove(key){try{localStorage.removeItem(key)}catch{}}
let memoryCache=null,backupAvailable=true;
function cache(){return memoryCache||storageRead(cacheKey)}
function cacheWrite(record){memoryCache=record;backupAvailable=storageWrite(cacheKey,record);return backupAvailable}
export function localBackupAvailable(){return backupAvailable}
function valid(record){try{if(!record?.state)return null;return {...record,state:sanitizeState(record.state)}}catch{return null}}
function uuid(){return crypto.randomUUID()}
async function remote(path,method='GET',data){
 const res=await fetch('/api/'+path,{method,headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data),credentials:'same-origin',cache:'no-store'});
 let reply;try{reply=await res.json()}catch{throw Error('Servidor da nuvem indisponível.')}
 if(!res.ok){const e=Error(reply.error||'Não foi possível salvar.');e.status=res.status;throw e}return reply;
}
function storeRecovery(record,reason){if(!record?.state)return false;const previous=storageRead(recoveryKey)||[];return storageWrite(recoveryKey,[...previous.slice(-2),{state:record.state,reason,date:new Date().toISOString()}])}
export function recoveryCopies(){return storageRead(recoveryKey)||[]}
export function stageCloudSnapshot(state,revision){
 const id=uuid(),old=cache();cacheWrite({state,revision,dirty:true,writeId:id,lastSent:old?.lastSent||null});return id;
}
function persistRemote(record){
 cacheWrite({state:record.state,revision:record.revision,dirty:false,writeId:record.writeId,lastSent:null});
}
async function submit(state,revision,id){
 const old=cache();
 if(old?.dirty)cacheWrite({...old,lastSent:id});
 try{
 const result=await remote('state','PUT',{state,revision,writeId:id});
 const now=cache();
 if(now?.dirty&&now.writeId!==id)cacheWrite({...now,revision:result.revision,lastSent:null});
 else persistRemote({state,revision:result.revision,writeId:id});
 return result;
 }catch(e){if(e.status===409){const latest=valid(cache());if(latest)storeRecovery(latest,'Conflito entre dispositivos');}throw e}
}
export async function api(path,method='GET',payload){
 if(path==='status'&&method==='GET'){
  try{return await remote(path)}catch(e){if(e.status===401||e.status===403||!valid(cache()))throw e;return {authenticated:true,setup:false,preview:true,cloud:true,offline:true,email:null}}
 }
 if(path==='state'&&method==='GET'){
  const local=valid(cache()),legacy=valid(storageRead(legacyKey));
  let server;try{server=await remote(path)}catch(e){if(e.status===401||e.status===403)throw e;if(local)return {...local,offline:true};if(legacy)return {state:legacy.state,revision:0,offline:true};throw e}
  if(server.exists){
   if(local?.dirty){
    if(server.writeId===local.writeId){persistRemote(server);return server}
    if(server.revision===local.revision||server.writeId===local.lastSent){
     try{const saved=await submit(local.state,server.revision,local.writeId);return {...saved,state:local.state,exists:true}}catch(e){if(e.status!==409)return {...local,offline:true};server=await remote(path)}
    }
    if(!storeRecovery(local,'Progresso local e remoto divergentes'))return {...local,offline:true};
   }
   if(legacy&&!storageRead(markerKey)){
    if(JSON.stringify(legacy.state)!==JSON.stringify(server.state)){
      if(!storeRecovery(legacy,'Cópia da versão antiga'))return {state:legacy.state,revision:0,offline:true};
    }
    storageWrite(markerKey,true);
   }
   server.state=sanitizeState(server.state);persistRemote(server);return server;
  }
  const candidate=local?.dirty?local:legacy;
  if(candidate?.state){
   try{const id=candidate.writeId||stageCloudSnapshot(candidate.state,0);const saved=await submit(candidate.state,0,id);storageWrite(markerKey,true);return {...saved,state:candidate.state,exists:true}}catch(e){if(e.status===409)return api('state');return {state:candidate.state,revision:0,offline:true}}
  }
  return {state:initialState(),revision:0,exists:false};
 }
 if(path==='state'&&method==='PUT'){const id=payload.writeId||stageCloudSnapshot(payload.state,payload.revision);return submit(sanitizeState(payload.state),payload.revision,id)}
 throw Error('Esta função não está disponível na versão privada da nuvem.');
}
