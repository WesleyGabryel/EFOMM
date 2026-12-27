import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import * as E from '../public/engine.js';

// Run the real app entry flow with in-memory DOM and Google transport doubles.
// No Google credentials, Firestore writes or browser dependencies are required.
const raw=await readFile(new URL('../public/app.js',import.meta.url),'utf8');
const symbols={};
for(const match of raw.matchAll(/^import\s+(.+?)\s+from\s+'(\.\/[^']+)';/gm)){
 const [,spec,relative]=match;
 if(relative.startsWith('./transport.js'))continue;
 const module=await import(new URL('../public/'+relative.slice(2),import.meta.url));
 if(spec.startsWith('* as '))symbols[spec.slice(5)]=module;
 else for(const name of spec.slice(1,-1).split(',').map(s=>s.trim()))symbols[name]=module[name];
}
const script=raw.replace(/^import\s+.*;\s*$/gm,'').replace(/\bboot\(\);\s*$/,'globalThis.entryReady=boot();');
function element(){
 return {listeners:{},disabled:false,hidden:false,textContent:'',addEventListener(name,callback){this.listeners[name]=callback}};
}
async function harness(account,study=E.initialState()){
 const app=element(),toast=element();
 let nodes={},html='',calls={auth:0,status:0,read:0,login:[],logout:0};
 Object.defineProperty(app,'innerHTML',{get(){return html},set(value){html=value;nodes=Object.fromEntries([...value.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],element()]));}});
 const document={getElementById:id=>id==='app'?app:id==='toast'?toast:nodes[id]||null,querySelector:()=>null};
 const snapshot=()=>({authenticated:!!account,google:!!account,googleUser:!!account,cloud:!!account,email:account||'',synced:false});
 const transport={
  googleAuthStatus:async()=>{calls.auth++;return snapshot()},
  enableCloud:async({selectAccount})=>{calls.login.push(selectAccount);if(!account||selectAccount)account='outra@example.com';return true},
  api:async(path)=>{if(path==='status'){calls.status++;return snapshot()}if(path==='state'){calls.read++;return {state:structuredClone(study),revision:0,offline:true}}if(path==='logout'){calls.logout++;account=null;return {}}throw new Error(path)},
  googleSyncMessage:()=>'Firestore de teste indisponível.',
  localBackupAvailable:()=>true
 };
 const context=vm.createContext({...symbols,transport,document,location:{hostname:'wesleygabryel.github.io'},window:{addEventListener(){},scrollTo(){}},matchMedia:()=>({matches:true}),structuredClone,setTimeout,clearTimeout,setInterval:()=>0,console});
 vm.runInContext(script,context,{filename:'app.js'});
 await context.entryReady;
 return {get html(){return html},calls,click:id=>nodes[id].listeners.click(),action:name=>app.listeners.click({target:{closest:()=>({dataset:{action:name}})}})};
}
test('a saved Google session still opens the welcome page; access is explicit',async()=>{
 const h=await harness('aluno@example.com');
 assert.match(h.html,/Acessar plataforma/);
 assert.match(h.html,/aluno@example\.com/);
 assert.match(h.html,/Trocar conta Google/);
 assert.doesNotMatch(h.html,/Vamos conhecer seu ponto de partida/);
 assert.equal(h.calls.status,0);assert.equal(h.calls.read,0);
 await h.click('ocean-google-btn');
 assert.match(h.html,/Vamos conhecer seu ponto de partida/);
 assert.match(h.html,/Conta Google conectada/);
 assert.match(h.html,/Tentar sincronizar/);
 assert.equal(h.calls.read,1);
 assert.deepEqual(h.calls.login,[false]);
 await h.action('google-home');
 assert.match(h.html,/Acessar plataforma/);
 assert.doesNotMatch(h.html,/Vamos conhecer seu ponto de partida/);
 assert.equal(h.calls.logout,0);assert.equal(h.calls.read,1);
});
test('switching Google accounts and logging out are possible before the diagnostic is complete',async()=>{
 const h=await harness('aluno@example.com');
 await h.click('ocean-switch-btn');
 assert.match(h.html,/outra@example\.com/);
 assert.deepEqual(h.calls.login,[true]);
 await h.action('logout');
 assert.match(h.html,/Continuar com Google/);
 assert.doesNotMatch(h.html,/Vamos conhecer seu ponto de partida/);
 assert.equal(h.calls.logout,1);
 await h.click('ocean-google-btn');
 assert.match(h.html,/Conta Google conectada/);
 assert.match(h.html,/outra@example\.com/);
});
test('an incomplete diagnostic is resumed only after explicit access',async()=>{
 const study=E.initialState();study.baseline.phase='writing';study.baseline.writing='Meu texto salvo';
 const h=await harness('aluno@example.com',study);
 assert.doesNotMatch(h.html,/Meu texto salvo/);
 await h.click('ocean-google-btn');
 assert.match(h.html,/Meu texto salvo/);
 await h.action('google-home');
 await h.click('ocean-google-btn');
 assert.match(h.html,/Meu texto salvo/);
});