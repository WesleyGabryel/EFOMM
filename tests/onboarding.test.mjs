import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,cpSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {DIAGNOSTIC_ITEMS,assessmentResults,diagnosticMap} from '../public/assessment.js';
import * as E from '../public/engine.js';
import {EXAM_ITEMS,PAST_EXAMS} from '../public/past-exams.js';
test('four real exam booklets, all 320 items mapped to the correct color and saved separately',()=>{
 assert.equal(EXAM_ITEMS.length,320);
 assert.equal(new Set(EXAM_ITEMS.map(q=>q.id)).size,320);
 assert.equal(PAST_EXAMS[0].color,'Azul');
 for(const e of PAST_EXAMS)for(const s of ['eng','por','mat','fis']){
  const qs=EXAM_ITEMS.filter(x=>x.year===e.year&&x.subject===s);assert.equal(qs.length,20);
  assert.equal(qs.map(q=>q.answer).join(''),e.colors[e.color][s]);
  for(const q of qs){assert(E.getTopic(q.topic));assert(q.page>0);assert(q.comment);assert(['easy','medium','hard'].includes(q.level))}
 }
 const s=E.initialState();const q=EXAM_ITEMS[0];s.officialAttempts[q.id]={choice:'A',date:'2026-12-27'};s.officialAttempts.fake={choice:'B',date:'2026-12-27'};
 assert.deepEqual(E.sanitizeState(s).officialAttempts,{[q.id]:{choice:'A',date:'2026-12-27'}});
});
test('baseline results, 15-minute focus preference, grouped topics and recovery',()=>{
 const s=E.initialState();s.learning.focusMinutes=15;
 for(const q of DIAGNOSTIC_ITEMS)s.baseline.answers[q.id]=-1;
 assert.equal(assessmentResults(s.baseline.answers).reduce((n,x)=>n+x.unknown,0),26);
 s.diagnostic=diagnosticMap(s);assert(Object.values(s.diagnostic).every(x=>x==='never'));
 const p=E.buildPlan(s,'2027-01-04');assert(p.blocks.every(x=>x.minutes<=90));assert.equal(s.learning.focusMinutes,15);assert.equal(E.sanitizeState(s).learning.focusMinutes,15);assert.equal(p.blocks.reduce((n,x)=>n+x.minutes,0),1560);
 s.plan=p;let b=p.blocks[0];E.completeSession(s,{topic:b.topic,minutes:b.minutes,blockId:b.id,date:b.date,kind:b.kind});
 const next=E.buildPlan(s,'2027-01-04',true);assert(next.blocks.some(x=>x.id===b.id));assert.equal(new Set(next.blocks.map(x=>x.id)).size,next.blocks.length);
});
test('owner preview starts at welcome, then routine, 26 unanswered questions, writing, result and plan',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'efomm-flow-')),storage=new Map(),handlers={};
 const root={innerHTML:'',addEventListener:(name,handler)=>handlers[name]=handler},toast={hidden:true,textContent:'',className:''};
 const saved={document:globalThis.document,window:globalThis.window,location:globalThis.location,localStorage:globalThis.localStorage,FormData:globalThis.FormData,setInterval:globalThis.setInterval,setTimeout:globalThis.setTimeout};
 try{
  cpSync('public',dir,{recursive:true,filter:path=>!path.endsWith('materials')});copyFileSync('preview/transport.js',join(dir,'transport.js'));
  globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  globalThis.document={getElementById:id=>({app:root,toast}[id]||null)};globalThis.window={addEventListener(){},scrollTo(){}};
  globalThis.location={hostname:'test.chatgpt.site'};globalThis.setInterval=()=>0;globalThis.setTimeout=()=>0;
  globalThis.FormData=class {constructor(form){this.values=form.values}get(k){return this.values[k]??null}getAll(k){return this.values[k]||[]}};
  await import(pathToFileURL(join(dir,'app.js')));await new Promise(resolve=>setImmediate(resolve));
  assert.match(root.innerHTML,/Entrar e iniciar diagnóstico/);assert.doesNotMatch(root.innerHTML,/Meu plano de estudos/);
  const submit=async(id,values)=>{await handlers.submit({preventDefault(){},target:{id,values}});assert.notEqual(toast.className,'toast error',toast.textContent)};
  const click=async(action,id,extra={})=>{await handlers.click({target:{closest:()=>({dataset:{action,id,...extra}})}});assert.notEqual(toast.className,'toast error',toast.textContent)};
  await submit('welcome-form',{name:'Wesley'});assert.match(root.innerHTML,/Quanto tempo você pode estudar/);
  const input={name:'Wesley',startingLevel:'zero',pace:'slow',explanation:'steps',retention:'practice',focusMinutes:'15',mathConfidence:'none',writingConfidence:'none',obstacles:[]};
  for(const g of E.GROUPS)for(const p of E.PERIODS)input[g.id+'.'+p.id]=p.id==='morning'?'60':'0';
  await submit('onboard-setup',input);assert.match(root.innerHTML,/1\/26/);assert.doesNotMatch(root.innerHTML,/Correta:/);
  for(let i=0;i<26;i++)await click('diag-answer',null,{index:'-1'});
  assert.match(root.innerHTML,/Seu primeiro parágrafo/);await submit('baseline-writing',{writing:''});assert.match(root.innerHTML,/Seu raio-X inicial/);assert.match(root.innerHTML,/0\/26/);
  await click('diag-start-plan');assert.match(root.innerHTML,/Salve, Wesley/);
  await click('nav','archive');assert.match(root.innerHTML,/320 questões/);await click('exam-answer','A');await click('exam-confirm');assert.match(root.innerHTML,/Roteiro de resolução/);
  const record=JSON.parse([...storage.values()][0]);assert(record.state.settings.onboarded);assert.equal(Object.keys(record.state.baseline.answers).length,26);assert.equal(Object.keys(record.state.officialAttempts).length,1);
 } finally {Object.assign(globalThis,saved);rmSync(dir,{recursive:true,force:true})}
});
