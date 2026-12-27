import {QUESTIONS} from './questions.js';
import {SUBJECTS,TOPICS} from './curriculum.js';
// Select distinct, fixed questions. Use a separate score; do not farm XP or assert mastery from one answer.
const specs=[
 ['mat-z01',2],['mat-z02',3],['mat-z03',2],['mat-z04',40],['mat-z05',23],['mat-z06',3],['mat-z07',4],['mat-z08',2],['mat-01',0],
 ['fis-z01',0],['fis-z01',2],['fis-z02',1],['fis-01',0],['fis-03',0],
 ['por-z01',0],['por-z01',1],['por-z02',0],['por-z02',1],['por-01',0],['por-03',0],
 ['eng-z01',0],['eng-z01',1],['eng-z02',0],['eng-z02',1],['eng-01',0],['eng-03',0]
];
export const DIAGNOSTIC_ITEMS=Object.freeze(specs.map(([topic,i])=>QUESTIONS.filter(q=>q.topic===topic)[i]).filter(Boolean));
const byId=new Map(DIAGNOSTIC_ITEMS.map(q=>[q.id,q]));
export const blankAssessment=()=>({phase:'setup',answers:{},writing:'',date:''});
export function sanitizeAssessment(input){
 const x=blankAssessment();if(!input||typeof input!=='object')return x;
 if(['setup','test','writing','result'].includes(input.phase))x.phase=input.phase;
 for(const [id,a] of Object.entries(input.answers||{})){if(byId.has(id)&&Number.isInteger(a)&&a>=-1&&a<byId.get(id).options.length)x.answers[id]=a;}
 if(Object.keys(x.answers).length<DIAGNOSTIC_ITEMS.length&&['writing','result'].includes(x.phase))x.phase='test';
 x.writing=typeof input.writing==='string'?input.writing.slice(0,2000):'';
 x.date=typeof input.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(input.date)?input.date:'';
 return x;
}
export function assessmentResults(answers={}){
 return SUBJECTS.filter(s=>s.objective).map(s=>{const qs=DIAGNOSTIC_ITEMS.filter(q=>q.subject===s.id),right=qs.filter(q=>answers[q.id]===q.answer).length,unknown=qs.filter(q=>answers[q.id]===-1).length,wrong=qs.filter(q=>Number.isInteger(answers[q.id])&&answers[q.id]>=0&&answers[q.id]!==q.answer).length;
 return {id:s.id,name:s.name,total:qs.length,right,wrong,unknown,percent:Math.round(right*100/qs.length),gaps:[...new Set(qs.filter(q=>answers[q.id]!==q.answer).map(q=>TOPICS.find(t=>t.id===q.topic)?.title).filter(Boolean))]};});
}
export function diagnosticMap(s){
 const out={...s.diagnostic};
 if(s.learning.startingLevel==='zero')for(const t of TOPICS)out[t.id]='never';
 for(const q of DIAGNOSTIC_ITEMS){if(s.learning.startingLevel!=='zero'){const a=s.baseline.answers[q.id];if(a===q.answer&&out[q.topic]!=='never')out[q.topic]='unsure';else if(a!==q.answer)out[q.topic]='never';}}
 return out;
}
