import {initialState} from './engine.js';
import {makeGoogleSession,stateHash} from './google-session.js?v=1';

// GitHub Pages keeps the Google sign-in separate from Firestore access.
const pagesMode=typeof location!=='undefined'&&location.hostname.endsWith('.github.io');
const config={
 apiKey:'AIzaSyBAH2SYIbMvCdixAf-orWtJw3baD1rk6AE',
 authDomain:'efomm-a0510.firebaseapp.com',
 projectId:'efomm-a0510',
 storageBucket:'efomm-a0510.firebasestorage.app',
 messagingSenderId:'496105408078',
 appId:'1:496105408078:web:d331cfde1c03c8a412251f'
};
let auth=null,db=null,firebase=null,user=null,initFlight=null,loginFlight=null,syncFlight=null;
const deadline=(promise,ms,message)=>{let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(message)),ms)})]).finally(()=>clearTimeout(timer))};
const docRef=uid=>firebase.firestore.doc(db,'users',uid);
const storedState=snap=>snap.exists()?snap.data().state:null;
const cloudRead=uid=>deadline(firebase.firestore.getDocFromServer(docRef(uid)).then(storedState),8000,'Firestore não respondeu. O estudo pode continuar neste navegador.');
// A transaction checks for edits made on another device before replacing a document.
const cloudWrite=(uid,state,expected)=>deadline(firebase.firestore.runTransaction(db,async tx=>{
 if(auth.currentUser?.uid!==uid)throw Error('Conta Google alterada.');
 const ref=docRef(uid),snap=await tx.get(ref),remote=storedState(snap);
 if(await stateHash(remote)!==expected)throw Error('A cópia na nuvem mudou. Tente sincronizar e escolha a versão se necessário.');
 tx.set(ref,{state,updatedAt:firebase.firestore.serverTimestamp()},{merge:true});
},{maxAttempts:1}),10000,'Firestore demorou para responder. A cópia local foi preservada.');
const google=makeGoogleSession({storage:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},initialState,readRemote:cloudRead,writeRemote:cloudWrite});
async function initFirebase(){
 if(initFlight)return initFlight;
 initFlight=(async()=>{
  const base='https://www.gstatic.com/firebasejs/11.10.0/';
  const [app,authentication,firestore]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
  const instance=app.getApps().length?app.getApp():app.initializeApp(config);
  auth=authentication.getAuth(instance);db=firestore.getFirestore(instance);firebase={authentication,firestore};
  await auth.authStateReady();
  // The SDK normally persists sessions locally; explicitly request that behavior.
  try{await authentication.setPersistence(auth,authentication.browserLocalPersistence)}catch{}
  user=auth.currentUser;
  google.attach(user?.uid||null);
 })().catch(e=>{initFlight=null;throw e});
 return initFlight;
}
export async function enableCloud({selectAccount=false}={}){
 if(loginFlight)return loginFlight;
 loginFlight=(async()=>{
  await initFirebase();
  user=auth.currentUser;
  if(!user||selectAccount){
   const provider=new firebase.authentication.GoogleAuthProvider();
   if(selectAccount)provider.setCustomParameters({prompt:'select_account'});
   const result=await firebase.authentication.signInWithPopup(auth,provider);
   user=result.user||auth.currentUser;
  }
  if(!user)throw Error('Login Google não concluído.');
  google.attach(user.uid);
  return true;
 })().finally(()=>{loginFlight=null});
 return loginFlight;
}
async function synchronize(choice){
 if(!user)return false;
 if(syncFlight)return syncFlight;
 syncFlight=google.sync(choice).finally(()=>{syncFlight=null});
 return syncFlight;
}
export async function retryGoogleSync(choice){return synchronize(choice)}
export function stageCloudSnapshot(snapshot){return pagesMode&&user?google.stage(snapshot):undefined}
export function localBackupAvailable(){return !pagesMode||google.localOK()}
export function recoveryCopies(){return pagesMode?google.recoveryCopies():[]}
export function googleSyncMessage(){return pagesMode?google.reason():''}
function authSnapshot(){return {authenticated:!!user,setup:false,preview:false,cloud:!!user,google:!!user,googleUser:!!user,email:user?.email||'',synced:!!user&&google.ready(),syncMessage:google.reason()}}
export async function googleAuthStatus(){
 try{
  await initFirebase();
  user=auth.currentUser;google.attach(user?.uid||null);
  return authSnapshot();
 }catch(e){return {authenticated:false,setup:false,preview:false,cloud:false,googleUser:false,authError:e?.message||'Não foi possível inicializar o Google.'}}
}
async function localApi(path,method='GET',data){
 if(path==='status'){
  const status=await googleAuthStatus();
  if(status.authenticated){await synchronize();return authSnapshot()}
  return status;
 }
 if(path==='state'&&method==='GET'){
  if(!user)throw Error('Entre com sua conta Google.');
  return {state:google.state(),revision:google.revision(),offline:!google.ready()};
 }
 if(path==='state'&&method==='PUT')return google.save(data.state,data.writeId);
 if(path==='logout'){
  if(auth)await firebase.authentication.signOut(auth);
  user=null;google.attach(null);return {};
 }
 throw Error('Esta função precisa do servidor privado e não está disponível no GitHub Pages.');
}
export async function api(path,method='GET',data){
 if(pagesMode)return localApi(path,method,data);
 const res=await fetch('/api/'+path,{method,headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data),credentials:'same-origin'});
 let r;try{r=await res.json()}catch{throw Error('Servidor indisponível.')}
 if(!res.ok){const e=Error(r.error||'Erro de conexão.');e.status=res.status;throw e}return r;
}

// Handwritten sheets have independent per-question documents to avoid the main progress document limit.
export function notebookIdentity(){return pagesMode&&user?.uid?{scope:user.uid,cloud:true}:{scope:'local',cloud:false}}
function notebookRef(scope,key){
 if(!pagesMode||!user||user.uid!==scope||auth?.currentUser?.uid!==scope)throw Error('Conta Google alterada. Reabra a questão.');
 return firebase.firestore.doc(db,'users',scope,'notebooks',encodeURIComponent(key));
}
export async function readNotebook(scope,key){
 const ref=notebookRef(scope,key);
 const snap=await deadline(firebase.firestore.getDocFromServer(ref),8000,'Firebase não respondeu. Folha disponível no navegador.');
 if(!snap.exists())return null;
 const {version,content}=snap.data();return {version,sheet:JSON.parse(content)};
}
export async function writeNotebook(scope,key,value,expected){
 const content=JSON.stringify(value.sheet);
 if(new TextEncoder().encode(content).length>750000)throw Error('Folha grande demais para o Firebase. Sua cópia local foi mantida; exporte se necessário.');
 const ref=notebookRef(scope,key);
 return deadline(firebase.firestore.runTransaction(db,async tx=>{
  if(auth.currentUser?.uid!==scope)throw Error('Conta Google alterada.');
  const snap=await tx.get(ref),version=snap.exists()?snap.data().version:null;
  if(version!==expected)throw Error('A folha na nuvem mudou. Tente sincronizar novamente.');
  tx.set(ref,{version:value.version,content,updatedAt:firebase.firestore.serverTimestamp()});
 },{maxAttempts:1}),10000,'Firebase demorou para salvar. A folha continua neste navegador.');
}
