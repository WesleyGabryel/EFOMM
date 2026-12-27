import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS,SUBJECTS,CONFIDENCE,RESOURCES} from '../public/curriculum.js';
import {QUESTIONS,mockQuestions,pickQuestions} from '../public/questions.js';
import * as E from '../public/engine.js';
test('curriculum, all objective modules have valid original exercises and resource references',()=>{
 assert.equal(TOPICS.length,67);
 assert.equal(new Set(TOPICS.map(t=>t.id)).size,TOPICS.length);
 assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,QUESTIONS.length);
 for(const t of TOPICS){assert(t.resources.every(x=>RESOURCES[x]));if(t.subject!=='red')assert(QUESTIONS.filter(q=>q.topic===t.id).length>=2,t.id)}
 for(const q of QUESTIONS){assert(q.options.length===5&&new Set(q.options).size===5);assert(q.answer>=0&&q.answer<5);assert(q.explanation&&E.getTopic(q.topic));assert(q.origin.includes('autoral'))}
 assert.equal(mockQuestions().length,80);for(const sub of SUBJECTS.filter(s=>s.objective))assert.equal(mockQuestions().filter(q=>q.subject===sub.id).length,20);
});
test('weekly routine totals exactly, no blocks in unavailable turns, plan fits every period',()=>{
 const s=E.initialState(),date='2027-01-04';assert.equal(E.weeklyMinutes(s.routine),1560);
 const plan=E.buildPlan(s,date);assert.equal(plan.blocks.reduce((n,b)=>n+b.minutes,0),1560);
 for(const b of plan.blocks){assert(b.minutes>0&&b.minutes<=50);assert(s.routine[E.periodGroup(b.date)][b.period]>0)}
 assert.equal(new Set(plan.blocks.map(b=>b.id)).size,plan.blocks.length);
 assert.deepEqual(new Set(plan.blocks.map(b=>E.getTopic(b.topic).subject)),new Set(SUBJECTS.map(s=>s.id)));
 const empty=E.initialState();for(const g of E.GROUPS)for(const p of E.PERIODS)empty.routine[g.id][p.id]=0;assert.equal(E.buildPlan(empty,date).blocks.length,0)
});
test('starting at zero only assigns unlocked foundational first subjects; real progress unlocks later topics',()=>{
 const s=E.initialState();const p=E.buildPlan(s,'2027-01-04');assert(p.blocks.every(b=>E.getTopic(b.topic).order===1));
 const t=TOPICS.find(t=>t.id==='mat-01');E.markLesson(s,t.id,'2027-01-04');for(const q of QUESTIONS.filter(q=>q.topic===t.id).slice(0,3))E.recordAnswer(s,q.id,q.answer,'treino','2027-01-04');
 assert.equal(E.readiness(s,t),'consolidado');const p2=E.buildPlan(s,'2027-01-05');assert(p2.blocks.some(b=>b.topic==='mat-02'));assert(p2.blocks.some(b=>b.kind==='revisão'));
});
test('errors only resolved by correct review, review intervals and reports',()=>{
 const s=E.initialState(),q=QUESTIONS[0],date='2027-01-04';E.markLesson(s,q.topic,date);assert.equal(s.reviews[q.topic].due,'2027-01-05');
 assert.equal(E.recordAnswer(s,q.id,(q.answer+1)%5,'treino',date),false);assert.equal(E.incompleteErrors(s).length,1);
 E.recordAnswer(s,q.id,q.answer,'treino',date);assert.equal(E.incompleteErrors(s).length,1);
 E.recordAnswer(s,q.id,q.answer,'revisão',date);assert.equal(E.incompleteErrors(s).length,0);
 assert.equal(E.reviewTopic(s,q.topic,true,date).due,'2027-01-07');assert.equal(E.reviewTopic(s,q.topic,false,date).due,'2027-01-05');
 assert(E.completeSession(s,{topic:q.topic,minutes:30,kind:'teoria',blockId:'a',date}));assert(!E.completeSession(s,{topic:q.topic,minutes:30,kind:'teoria',blockId:'a',date}));
 const report=E.monthlyReport(s,'2027-01');assert.equal(report.total,3);assert.equal(report.correct,2);assert.equal(report.minutes,30);assert.equal(report.active,1)
});
test('mock includes omitted questions, counts evidence only for answers',()=>{
 const s=E.initialState(),qs=mockQuestions(5,'test'),score=E.saveMock(s,qs.map((q,i)=>({qid:q.id,choice:i%2?q.answer:undefined})),25,'2027-01-04');
 assert.equal(Object.values(score.scores).reduce((a,x)=>a+x.total,0),20);
 assert.equal(Object.values(score.scores).reduce((a,x)=>a+x.right,0),10);
 assert.equal(s.attempts.length,10)
});
test('sanitize validates IDs and recalculates correctness; user data not included in tutor prompt',()=>{
 const s=E.initialState(),q=QUESTIONS[0];s.attempts=[{qid:q.id,choice:(q.answer+1)%5,correct:true,date:'2027-01-04'}];s.notes[q.topic]='private note';s.profile.name='private owner';
 const safe=E.sanitizeState(s);assert.equal(safe.attempts[0].correct,false);assert(!E.aiPrompt(s,q.topic,q).includes('private owner'));assert(!E.aiPrompt(s,q.topic,q).includes('private note'));assert.throws(()=>E.sanitizeState({schema:0}));
});
