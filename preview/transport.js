// Used ONLY for the owner-private hosted preview. It never accesses the Linux API.
import {initialState,sanitizeState,buildPlan} from './engine.js';
const key='efomm-preview-v1';
function fresh(){
 const state=initialState();state.settings.onboarded=true;state.plan=buildPlan(state);
 return {state,revision:0};
}
function read(){
 const raw=localStorage.getItem(key);
 if(!raw){const record=fresh();localStorage.setItem(key,JSON.stringify(record));return record}
 try{const saved=JSON.parse(raw);return {state:sanitizeState(saved.state),revision:Number.isInteger(saved.revision)?saved.revision:0}}catch{throw Error('A prévia contém dados inválidos. Limpe apenas os dados deste site no navegador para recomeçar.')}
}
export async function api(path,method='GET',data){
 if(path==='status'&&method==='GET')return {authenticated:true,setup:false,preview:true,email:null};
 if(path==='state'&&method==='GET')return read();
 if(path==='state'&&method==='PUT'){
  const current=read();if(data.revision!==current.revision){const e=Error('A prévia foi alterada em outra aba. Recarregue antes de continuar.');e.status=409;throw e}
  const record={state:sanitizeState(data.state),revision:current.revision+1};
  try{localStorage.setItem(key,JSON.stringify(record))}catch{throw Error('Não foi possível salvar a demonstração neste navegador. Exporte uma cópia nas configurações.')}
  return {revision:record.revision,ok:true};
 }
 if(path==='reset-preview'&&method==='POST'){localStorage.removeItem(key);return {ok:true}}
 // No real account credentials are collected, including through any direct API call.
 throw Error('Esta função está disponível no aplicativo principal do Linux, não na prévia.');
}
