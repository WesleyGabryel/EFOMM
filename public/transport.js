import {initialState} from './engine.js';

// GitHub Pages não executa Node.js. Modo local independente, sem login ou nuvem.
// O progresso é armazenado exclusivamente neste navegador; não é o banco antigo.
const pagesMode=typeof location!=='undefined' && location.hostname.endsWith('.github.io');
const key='efomm-pages-study-v1';
let revision=0;
function localApi(path,method='GET',data){
  if(path==='status')return {authenticated:true,setup:false,preview:true,cloud:false};
  if(path==='state'&&method==='GET'){
    let state;
    try{state=JSON.parse(localStorage.getItem(key)||'null')}catch{state=null}
    return {state:state?.schema===1?state:initialState(),revision};
  }
  if(path==='state'&&method==='PUT'){
    try{localStorage.setItem(key,JSON.stringify(data.state))}
    catch{throw Error('Não foi possível salvar neste navegador. Libere espaço e exporte uma cópia.')}
    return {revision:++revision};
  }
  if(path==='logout')return {};
  throw Error('Esta função precisa do servidor privado e não está disponível no GitHub Pages.');
}
export async function api(path,method='GET',data){
  if(pagesMode)return localApi(path,method,data);
  const res=await fetch('/api/'+path,{method,headers:data===undefined?{}:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data),credentials:'same-origin'});
  let r;try{r=await res.json()}catch{throw Error('Servidor indisponível.')}
  if(!res.ok){const e=Error(r.error||'Erro de conexão.');e.status=res.status;throw e}return r;
}
