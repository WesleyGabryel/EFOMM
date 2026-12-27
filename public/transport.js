import {initialState} from './engine.js';

// GitHub Pages: preserva a cópia existente no Brave e sincroniza com Firestore após login.
const pagesMode=typeof location!=='undefined' && location.hostname.endsWith('.github.io');
const key='efomm-pages-study-v1';
const config={
 apiKey:'AIzaSyBAH2SYIbMwCdiXAf-orWtJw3baD1rk6AE',
 authDomain:'efomm-a0510.firebaseapp.com',
 projectId:'efomm-a0510',
 storageBucket:'efomm-a0510.firebasestorage.app',
 messagingSenderId:'496105408078',
 appId:'1:496105408078:web:d331cfde1c03c8a412251f'
};
let revision=0, auth=null, db=null, firebase=null, user=null, cloudReady=false, syncing=false;
const localRead=()=>{try{const s=JSON.parse(localStorage.getItem(key)||'null');return s?.schema===1?s:initialState()}catch{return initialState()}};
const localWrite=s=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{throw Error('Falha ao salvar cópia local. Verifique o espaço do Brave.')}};
const hasProgress=s=>!!(s?.settings?.onboarded||s?.assessment?.answers&&Object.keys(s.assessment.answers).length||s?.diagnostic?.answers&&Object.keys(s.diagnostic.answers).length);
function notice(message){let n=document.getElementById('firebase-sync-note');if(!n){n=document.createElement('div');n.id='firebase-sync-note';n.style.cssText='position:fixed;bottom:12px;right:12px;z-index:99999;background:#172536;color:white;padding:12px;border-radius:12px;max-width:330px;font:14px system-ui;box-shadow:0 4px 18px #0005';document.body.append(n)}n.textContent=message}
async function initFirebase(){
 if(firebase)return;
 const base='https://www.gstatic.com/firebasejs/11.10.0/';
 const [app,authentication,firestore]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const instance=app.initializeApp(config);
 auth=authentication.getAuth(instance);db=firestore.getFirestore(instance);
 firebase={authentication,firestore};
 await new Promise(resolve=>{const unsub=authentication.onAuthStateChanged(auth,u=>{user=u;unsub();resolve()},()=>resolve())});
}
const docRef=()=>firebase.firestore.doc(db,'users',user.uid);
async function cloudRead(){const snap=await firebase.firestore.getDoc(docRef());return snap.exists()?snap.data().state:null}
async function cloudWrite(state){await firebase.firestore.setDoc(docRef(),{state,updatedAt:firebase.firestore.serverTimestamp()})}
async function enableCloud(){
 if(syncing)return;syncing=true;
 try{
  await initFirebase();
  if(!user){const provider=new firebase.authentication.GoogleAuthProvider();await firebase.authentication.signInWithPopup(auth,provider);user=auth.currentUser}
  if(!user)throw Error('Login Google não concluído.');
  const local=localRead(),remote=await cloudRead();
  if(remote&&hasProgress(remote)&&hasProgress(local)&&JSON.stringify(remote)!==JSON.stringify(local)){
   const useLocal=confirm('Há progresso neste Brave e na nuvem. OK = enviar a cópia deste Brave para a nuvem. Cancelar = manter a cópia da nuvem (o progresso local será preservado neste navegador até você decidir).');
   if(useLocal){await cloudWrite(local);cloudReady=true;notice('Seu progresso do Brave foi enviado ao Google.');}
   else {cloudReady=false;notice('Cópias diferentes preservadas. Nenhuma foi substituída.');return}
  }else if(remote&&hasProgress(remote)){localWrite(remote);cloudReady=true;notice('Progresso recuperado do Google.')}
  else {await cloudWrite(local);cloudReady=true;notice('Progresso deste Brave salvo no Google.')}
  location.reload();
 }catch(e){notice('Google: '+(e?.message||'Falha na conexão')+'. Sua cópia local continua salva.')}
 finally{syncing=false}
}
function installLogin(){
 if(document.getElementById('efomm-google-login'))return;
 const button=document.createElement('button');button.id='efomm-google-login';button.type='button';
 button.textContent='☁ Conectar Google e salvar progresso';
 button.style.cssText='position:fixed;left:12px;bottom:12px;z-index:99998;background:#155d86;color:#fff;border:1px solid #9cc8e3;border-radius:12px;padding:12px;font:600 13px system-ui;cursor:pointer;max-width:230px;box-shadow:0 3px 12px #0004';
 button.onclick=enableCloud;document.body.append(button);
}
async function localApi(path,method='GET',data){
 if(path==='status'){
  installLogin();
  try{await initFirebase();if(user){const remote=await cloudRead(),local=localRead();if(remote&&hasProgress(remote)&&!hasProgress(local)){localWrite(remote);cloudReady=true}else if(remote&&JSON.stringify(remote)===JSON.stringify(local)){cloudReady=true}else if(!remote&&!hasProgress(local)){cloudReady=true}}}catch{}
  const b=document.getElementById('efomm-google-login');
  if(b)b.textContent=cloudReady?'☁ Google conectado · sincronizando':user?'☁ Resolver sincronização Google':'☁ Conectar Google e salvar progresso';
  return {authenticated:true,setup:false,preview:!cloudReady,cloud:cloudReady};
 }
 if(path==='state'&&method==='GET')return {state:localRead(),revision};
 if(path==='state'&&method==='PUT'){
  localWrite(data.state);revision++;
  if(cloudReady&&user){try{await cloudWrite(data.state)}catch(e){notice('Salvo no Brave, mas a nuvem falhou: '+e.message);throw Error('Falha na sincronização Google. Cópia preservada no Brave.')}}
  return {revision};
 }
 if(path==='logout'){if(auth)await firebase.authentication.signOut(auth);cloudReady=false;return {}}
 throw Error('Esta função precisa do servidor privado e não está disponível no GitHub Pages.');
}
export async function api(path,method='GET',data){
 if(pagesMode)return localApi(path,method,data);
 const res=await fetch('/api/'+path,{method,headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data),credentials:'same-origin'});
 let r;try{r=await res.json()}catch{throw Error('Servidor indisponível.')}
 if(!res.ok){const e=Error(r.error||'Erro de conexão.');e.status=res.status;throw e}return r;
}
