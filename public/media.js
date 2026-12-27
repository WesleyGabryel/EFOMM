import {RESOURCES,SUBJECTS,TOPICS} from './curriculum.js';
import {SOURCES} from './research.js';

export const VIDEO_SUBJECTS=[...SUBJECTS.map(({id,name})=>({id,name})),{id:'mot',name:'Motivação e rotina'}];
export const VIDEO_LEVELS=[{id:'all',name:'Todos os níveis'},{id:'zero',name:'Zero absoluto'},{id:'base',name:'Fundamentos'},{id:'intermediário',name:'Intermediário'},{id:'avançado',name:'Avançado'}];
const resource=(subject,level,id)=>({subject,level,name:RESOURCES[id].name,url:RESOURCES[id].url});
const external=(subject,level,name,id)=>({subject,level,name,url:'https://www.youtube.com/watch?v='+id});
export const VIDEO_LIBRARY=[
 resource('mat','zero','ferrettoAdd'),resource('mat','zero','ferrettoOps'),resource('mat','zero','ferrettoFrac1'),resource('mat','base','ferrettoFrac2'),
 resource('fis','zero','boaro'),resource('por','zero','portuguese'),resource('por','base','leticiaTexto'),resource('eng','zero','paulaToBe'),
 resource('red','base','gramatizei'),resource('mat','avançado','calcvideo'),resource('mot','zero','militar'),
 ...SOURCES.filter(x=>x.url.startsWith('https://www.youtube.com/watch?v=')).map(x=>({subject:x.subject||'mot',level:'avançado',name:x.name,url:x.url})),
 external('red','zero','Gramatizei — exemplo de redação EFOMM e estrutura completa','UFa-QtdpUes'),
 external('red','intermediário','Gramatizei — revisão EFOMM de redação','NrRjr-1buN0'),
 external('red','base','Tropa do Arcanjo — redação para concursos militares','Kthud8pHsTE'),
 external('mot','zero','Haiane — como organizou sua rotina de estudos para a EFOMM','hkjguF9QHJ4'),
 external('mot','base','Progressão — relato de aprovação de Emerson Moura','00RxXwHgOtA'),
 external('mot','base','Bivakast — como é ser aluno da EFOMM','JJfpmkaMD-4')
];
export function searchTopics(subject,level='all'){
 return TOPICS.filter(t=>t.subject===subject&&(level==='all'||t.level===level));
}
export function searchPhrase({subject='mat',level='all',topic='all',kind='lesson'}={}){
 const s=VIDEO_SUBJECTS.find(x=>x.id===subject);
 const t=TOPICS.find(x=>x.id===topic&&x.subject===subject);
 if(subject==='mot')return 'EFOMM '+(kind==='resolution'?'relato aprovado rotina de estudos':'motivação disciplina rotina estudante marinha mercante');
 const difficulty={zero:'do zero para iniciantes',base:'fundamentos passo a passo',intermediário:'exercícios comentados nível intermediário',avançado:'questões avançadas resolução'}[level]||'do básico ao avançado';
 return [s?.name||'EFOMM',t?.title||'',kind==='resolution'?'questões comentadas EFOMM':'videoaula EFOMM',difficulty].filter(Boolean).join(' ');
}
export function videoLinks(query){const q=encodeURIComponent(query);return {tiktok:'https://www.tiktok.com/search/video?q='+q,youtube:'https://www.youtube.com/results?search_query='+q,google:'https://www.google.com/search?q='+q+'&tbm=vid'}}
export function videosFor(subject,level){return VIDEO_LIBRARY.filter(v=>v.subject===subject&&(level==='all'||v.level===level))}

export const dailyText=value=>String(value??"").replaceAll("\\n","\n");
