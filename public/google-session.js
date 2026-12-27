// Google authentication and Firestore sync are independent. This module is SDK-agnostic for testing.
export const LEGACY_KEY='efomm-pages-study-v1';
const valid=s=>s&&s.schema===1&&typeof s==='object';
const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
export async function stateHash(state){
 if(state===null)return null;
 const bytes=new TextEncoder().encode(JSON.stringify(sorted(state)));
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
export function makeGoogleSession({storage,initialState,readRemote,writeRemote,now=()=>new Date().toISOString()}){
 let uid=null,record=null,ready=false,reason='',revision=0,serial=0,localOK=true;
 const scope=()=>LEGACY_KEY+':account:'+uid;
 const ownerKey=LEGACY_KEY+':legacy-owner';
 const parse=k=>{try{return JSON.parse(storage.getItem(k)||'null')}catch{return null}};
 const persist=()=>{
  if(!uid||!record)return;
  try{storage.setItem(scope(),JSON.stringify(record));localOK=true}catch{localOK=false}
 };
 const archive=(state,why)=>{
  const k=scope()+':recovery',copies=parse(k)||[];
  if(!Array.isArray(copies))throw Error('Não foi possível conservar a cópia anterior.');
  storage.setItem(k,JSON.stringify([...copies,{state,reason:why,date:now()}]));
 };
 function attach(next){
  if(next===uid)return;
  uid=next;record=null;ready=false;reason='';revision=0;serial=0;localOK=true;
  if(!uid)return;
  const own=parse(scope());
  if(valid(own?.state)){record=own;return}
  const legacy=parse(LEGACY_KEY);
  let owner=null,canClaim=false;
  try{owner=storage.getItem(ownerKey);canClaim=!owner||owner===uid}catch{localOK=false}
  if(valid(legacy)&&canClaim){
   record={state:legacy,base:null,existing:true};
   try{storage.setItem(ownerKey,uid)}catch{localOK=false}
   persist();
  }
 }
 const error=e=>{ready=false;reason=e?.message||'Não foi possível acessar o Firestore.';return false};
 function ensure(){if(!record)record={state:initialState(),base:null,existing:false};return record}
 function state(){return structuredClone(ensure().state)}
 async function sync(choice){
  if(!uid)throw Error('A conta Google ainda não está conectada.');
  const current=uid;
  ready=false;reason='';
  try{
   const remote=await readRemote(current);
   if(uid!==current)throw Error('Conta alterada durante a sincronização.');
   if(remote!==null&&!valid(remote))throw Error('A cópia da nuvem tem formato desconhecido; não foi substituída.');
   const existing=record?.existing,local=ensure(),snapshot=structuredClone(local.state),stamp=serial,rh=await stateHash(remote),lh=await stateHash(snapshot);
   if(uid!==current)throw Error('Conta alterada durante a sincronização.');
   if(rh===lh){local.base=rh}
   else if(remote===null){
    await writeRemote(current,snapshot,null);local.base=lh;
   }else if(choice==='local'||(!choice&&existing&&local.base===rh)){
    if(choice==='local')archive(remote,'Cópia da nuvem antes de enviar este navegador');
    await writeRemote(current,snapshot,rh);local.base=lh;
   }else if(choice==='remote'||!existing||local.base===lh){
    if(stamp!==serial)throw Error('Novas alterações locais foram preservadas. Tente sincronizar novamente.');
    if(existing&&choice==='remote')archive(snapshot,'Cópia local antes de recuperar a nuvem');
    local.state=structuredClone(remote);local.base=rh;
   }else{
    reason='Há cópias diferentes neste dispositivo e na nuvem. Ambas foram preservadas. Abra Configurações para escolher uma delas.';
    persist();return false;
   }
   if(uid!==current)throw Error('Conta alterada durante a sincronização.');
   local.existing=true;persist();
   if(stamp!==serial){reason='Novas alterações locais foram preservadas. Tente sincronizar novamente.';return false}
   ready=true;reason='';return true;
  }catch(e){return error(e)}
 }
 function stage(snapshot){
  if(!uid)return;
  const r=ensure();r.state=structuredClone(snapshot);r.existing=true;serial++;persist();return serial;
 }
 async function save(snapshot,writeId){
  if(!uid)throw Error('Entre com sua conta Google.');
  const current=uid;
  if(writeId===undefined||writeId===null)stage(snapshot);
  // Each queued save has its own snapshot. Never replace a newer staged local snapshot.
  if(!ready)throw Error(reason||'Sincronização pendente. Sua cópia permanece neste navegador.');
  const base=ensure().base;
  try{
   const hash=await stateHash(snapshot);
   if(uid!==current)throw Error('Conta alterada durante o salvamento.');
   if(hash!==base)await writeRemote(current,snapshot,base);
   if(uid!==current)throw Error('Conta alterada durante o salvamento.');
   ensure().base=hash;persist();revision++;return {revision};
  }catch(e){error(e);throw Error('Sincronização pendente: '+reason)}
 }
 return {attach,sync,stage,save,state,revision:()=>revision,ready:()=>ready,reason:()=>reason,localOK:()=>localOK,recoveryCopies:()=>uid?(parse(scope()+':recovery')||[]):[]};
}
