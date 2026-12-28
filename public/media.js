import {RESOURCES,SUBJECTS,TOPICS} from './curriculum.js';
import {SOURCES} from './research.js';

export const VIDEO_SUBJECTS=[...SUBJECTS.map(({id,name})=>({id,name})),{id:'mot',name:'Motivação EFOMM'},{id:'mot-concurso',name:'Motivação para concursos públicos'}];
export const VIDEO_LEVELS=[{id:'all',name:'Todos os níveis'},{id:'zero',name:'Zero absoluto'},{id:'base',name:'Fundamentos'},{id:'intermediário',name:'Intermediário'},{id:'avançado',name:'Avançado'}];
const resource=(subject,level,id)=>({subject,level,name:RESOURCES[id].name,url:RESOURCES[id].url});
const external=(subject,level,name,id)=>({subject,level,name,url:'https://www.youtube.com/watch?v='+id});
const rawVideos=[
 resource('mat','zero','ferrettoAdd'),resource('mat','zero','ferrettoOps'),resource('mat','zero','ferrettoFrac1'),resource('mat','base','ferrettoFrac2'),
 resource('fis','zero','boaro'),resource('por','zero','portuguese'),resource('por','base','leticiaTexto'),resource('eng','zero','paulaToBe'),
 resource('red','base','gramatizei'),resource('mat','avançado','calcvideo'),
 ...SOURCES.filter(x=>x.subject&&x.url.startsWith('https://www.youtube.com/watch?v=')).map(x=>({subject:x.subject,level:'avançado',name:x.name,url:x.url})),
 external('red','zero','Gramatizei — exemplo de redação EFOMM e estrutura completa','UFa-QtdpUes'),
 external('red','intermediário','Mari Safra — Redação EFOMM: estrutura e repertório','oD7xPV5yci0'),
 external('red','base','Celina Gil — Coesão para AFA e Escola Naval','G13W6wn1_Sw'),
 external('red','zero','William da Cruz — Redação para concursos, passo a passo','6JWHxiyjeh4'),
 external('mot','base','Jornal Canal 16 — Depoimentos e motivação para a prova da EFOMM','DB54xddSN8k'),
 external('mot','base','Marinha do Brasil — CIAGA: cerimônia de declaração de praticantes','XhDVom6POmM'),
 external('mot','base','Jornal Canal 16 — Formatura EFOMM no CIABA','CLKXL6Red4s'),
 external('mot','base','Progressão — Relato de aprovação de Emerson Moura','00RxXwHgOtA'),
 external('mot-concurso','base','Evandro Guedes — Motivação para concurso (AlfaCon)','X9s-CLpuHdI'),
 external('mot-concurso','base','Evandro Guedes — Motivação (Fábrica de Valores)','lCe1DrV8ytQ'),
 external('mot-concurso','base','AlfaCon — Como manter a motivação','1_aW0fl18dw'),
 external('mot-concurso','base','Fábrica de Motivação — Motivação para aprovação em concurso','YCYOrvwuZDM'),
 external('mot-concurso','base','Prof. Núbia Oliveira — Motivação nos estudos para concurso','G1R5hn6TpGU')
];
export const VIDEO_LIBRARY=[...new Map(rawVideos.map(v=>[v.url,v])).values()];
export const isMotivation=subject=>subject==='mot'||subject==='mot-concurso';
const MOTIVATION_TOPICS={
 mot:[
 ['Sonho de ser oficial de Náutica','EFOMM oficial de náutica sonho motivação'],
 ['Formatura CIAGA','EFOMM CIAGA formatura conquista aprovação'],
 ['Formatura CIABA','EFOMM CIABA formatura conquista'],
 ['Do zero à aprovação','EFOMM aprovado superação do zero'],
 ['Seu lugar no mar','marinha mercante oficial de náutica motivação sonho'],
 ['Não desista','concurso EFOMM não desista motivacional']
 ],
 'mot-concurso':[
 ['Evandro Guedes','Evandro Guedes motivação concurso público'],
 ['AlfaCon','AlfaCon motivação concurseiro'],
 ['Sonho da aprovação na PRF','PRF aprovação motivação concurso'],
 ['Quem trabalha também consegue','concurseiro trabalhando e estudando superação'],
 ['Reprovação não é o fim','concurso público reprovado depois aprovado'],
 ['Persistência nos estudos','motivação estudos concurso foco persistência']
 ]
};
export function motivationTopics(subject){return MOTIVATION_TOPICS[subject]||[]}
export function searchTopics(subject,level='all'){
 return TOPICS.filter(t=>t.subject===subject&&(level==='all'||t.level===level));
}
export function searchPhrase({subject='mat',level='all',topic='all',kind='lesson'}={}){
 const s=VIDEO_SUBJECTS.find(x=>x.id===subject);
 const t=TOPICS.find(x=>x.id===topic&&x.subject===subject);
 if(subject==='mot')return 'motivação EFOMM marinha mercante sonho aprovação superação não desista';
 if(subject==='mot-concurso')return 'motivação concurso público concurseiro aprovação superação não desista PRF';
 const difficulty={zero:'do zero para iniciantes',base:'fundamentos passo a passo',intermediário:'exercícios comentados nível intermediário',avançado:'questões avançadas resolução'}[level]||'do básico ao avançado';
 return [s?.name||'EFOMM',t?.title||'',kind==='resolution'?'questões comentadas EFOMM':'videoaula EFOMM',difficulty].filter(Boolean).join(' ');
}
export function videoLinks(query){const q=encodeURIComponent(query);return {tiktok:'https://www.tiktok.com/search/video?q='+q,youtube:'https://www.youtube.com/results?search_query='+q,google:'https://www.google.com/search?q='+q+'&tbm=vid'}}
export function videosFor(subject,level){return VIDEO_LIBRARY.filter(v=>v.subject===subject&&(isMotivation(subject)||level==='all'||v.level===level))}

export const dailyText=value=>String(value??"").replaceAll("\\n","\n");
