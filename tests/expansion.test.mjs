import test from 'node:test';
import assert from 'node:assert/strict';
import {DRILL_FAMILIES,DRILL_COUNT,getDrillQuestion,pickDrills,drillPool} from '../public/drills.js';
import * as E from '../public/engine.js';
import {TOPICS} from '../public/curriculum.js';
import {WRITING_RULES,WRITING_LESSONS,TRAINING_THEMES,writingLinePenalty,writingCorrectionPrompt} from '../public/writing-course.js';
import {HISTORICAL_THEMES,SOURCES,NEXT_EXAM,questionSources} from '../public/research.js';
import {DEEP_PORTUGUESE} from '../public/deep-portuguese.js';

test('all 320810 generated variants are unique, identifiable, structurally valid and curricular',()=>{
 assert.equal(DRILL_COUNT,320810);assert.equal(DRILL_FAMILIES.length,48);
 const stems=new Set();
 for(const family of DRILL_FAMILIES){
  assert(TOPICS.some(t=>t.id===family.topic));
  for(let i=0;i<family.count;i++){
   const q=getDrillQuestion('drill-'+family.id+'-'+i);
   assert.equal(q.options.length,5);assert.equal(new Set(q.options).size,5);
   assert(q.answer>=0&&q.answer<5&&q.explanation.length>0&&q.origin.includes('autoral'));
   assert(!stems.has(q.stem),q.stem);stems.add(q.stem);
  }
 }
 assert.equal(stems.size,DRILL_COUNT);
});
test('generated filters, exclusions and stable IDs persist in attempts and caderno',()=>{
 const a=pickDrills({subject:'mat',level:'zero',count:100,random:()=>.42});
 assert.equal(a.length,100);assert(a.every(x=>x.subject==='mat'&&x.level==='zero'));
 const b=pickDrills({subject:'mat',level:'zero',count:100,exclude:a.map(x=>x.id),random:()=>.42});
 assert(b.every(x=>!a.some(y=>y.id===x.id)));
 const q=a[0];assert.deepEqual(E.getQuestion(q.id),q);
 const s=E.initialState();E.recordAnswer(s,q.id,(q.answer+1)%5,'treino','2026-12-27');
 const r=E.sanitizeState(s);assert.equal(r.attempts[0].qid,q.id);assert.equal(r.attempts[0].correct,false);assert.equal(E.incompleteErrors(r).length,1);
 E.recordAnswer(r,q.id,q.answer,'revisão','2026-12-28');assert.equal(E.incompleteErrors(r).length,0);
 assert.equal(drillPool({subject:'red'}).length,0);assert.equal(getDrillQuestion('drill-invalid-0'),undefined);
});
test('Portuguese extension covers every module, essay course and sources are distinct from real topics',()=>{
 assert(TOPICS.filter(t=>t.subject==='por').every(t=>DEEP_PORTUGUESE[t.id]?.length>=3));
 assert.equal(Object.values(DEEP_PORTUGUESE).flat().length,52);
 assert.equal(WRITING_LESSONS.length,10);
 assert.equal(WRITING_RULES.reduce((n,x)=>n+x[1],0),100);
 assert.equal(writingLinePenalty(19),5);assert.equal(writingLinePenalty(32),10);assert.equal(writingLinePenalty(25),0);assert.equal(writingLinePenalty(null),null);
 assert.equal(TRAINING_THEMES.length,48);assert.equal(HISTORICAL_THEMES.length,3);
 assert(SOURCES.length>=10);assert.equal(NEXT_EXAM.date,null);
 assert(questionSources({year:2027,subject:'fis',number:21},'Física','Rosa').some(x=>x.url.includes('ricardobastos')));
 assert.match(writingCorrectionPrompt({title:'Teste',theme:'Tema',text:'Texto',lines:null}),/não invente penalidade/);
 const s=E.initialState();s.writings.push({id:'x',date:'2026-12-27',prompt:'Tema',title:'Título',lineCount:25,text:'Texto',checks:[true]});
 const w=E.sanitizeState(s).writings[0];assert.equal(w.title,'Título');assert.equal(w.lineCount,25);
});
