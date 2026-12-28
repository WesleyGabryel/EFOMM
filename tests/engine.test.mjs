import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS,SUBJECTS,CONFIDENCE,RESOURCES} from '../public/curriculum.js';
import {QUESTIONS,mockQuestions,pickQuestions} from '../public/questions.js';
import * as E from '../public/engine.js';
test('curriculum, all objective modules have valid original exercises and resource references',()=>{
 assert.equal(TOPICS.length,82);
 assert.equal(new Set(TOPICS.map(t=>t.id)).size,TOPICS.length);
 assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,QUESTIONS.length);
 for(const t of TOPICS){assert(t.resources.every(x=>RESOURCES[x]));if(t.subject!=='red')assert(QUESTIONS.filter(q=>q.topic===t.id).length>=2,t.id)}
 for(const q of QUESTIONS){assert(q.options.length===5&&new Set(q.options).size===5);assert(q.answer>=0&&q.answer<5);assert(q.explanation&&E.getTopic(q.topic));assert(q.origin.includes('autoral'))}
 assert.equal(mockQuestions().length,80);for(const sub of SUBJECTS.filter(s=>s.objective))assert.equal(mockQuestions().filter(q=>q.subject===sub.id).length,20);
});
test('weekly routine totals exactly, no blocks in unavailable turns, plan fits every period',()=>{
 const s=E.initialState(),date='2027-01-04';assert.equal(E.weeklyMinutes(s.routine),1560);
 const plan=E.buildPlan(s,date);assert.equal(plan.blocks.reduce((n,b)=>n+b.minutes,0),1560);
 for(const b of plan.blocks){assert(b.minutes>0&&b.minutes<=90);assert(s.routine[E.periodGroup(b.date)][b.period]>0)}
 assert.equal(new Set(plan.blocks.map(b=>b.id)).size,plan.blocks.length);
 assert.deepEqual(new Set(plan.blocks.map(b=>E.getTopic(b.topic).subject)),new Set(SUBJECTS.map(s=>s.id)));
 const empty=E.initialState();for(const g of E.GROUPS)for(const p of E.PERIODS)empty.routine[g.id][p.id]=0;assert.equal(E.buildPlan(empty,date).blocks.length,0)
});
test('starting at zero projects progression beyond the first day; real progress updates later topics',()=>{
 const s=E.initialState();const p=E.buildPlan(s,'2027-01-04');assert(p.blocks.filter(b=>b.date===p.start).every(b=>E.getTopic(b.topic).order===1));assert(p.blocks.some(b=>E.getTopic(b.topic).order>1));for(const id of ['mat-z01','fis-z01','por-z01','eng-z01','red-z01'])assert.equal(p.blocks.filter(b=>b.topic===id).length,1);
 const t=TOPICS.find(t=>t.id==='mat-z01');E.markLesson(s,t.id,'2027-01-04');for(const q of QUESTIONS.filter(q=>q.topic===t.id).slice(0,3))E.recordAnswer(s,q.id,q.answer,'treino','2027-01-04');
 assert.equal(E.readiness(s,t),'consolidado');const p2=E.buildPlan(s,'2027-01-05');assert(p2.blocks.some(b=>b.topic==='mat-z02'));s.plan=p2;assert(E.dailyPlan(s,'2027-01-05','2027-01-05').some(b=>b.kind==='revisão'));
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
test('XP starts at level 1; repeating a question on the same day cannot farm points',()=>{
 const s=E.initialState(),q=QUESTIONS[0],d='2027-01-04';assert.equal(E.experience(s).level,1);assert.equal(E.experience(s).xp,0);
 E.recordAnswer(s,q.id,q.answer,'treino',d);const before=E.experience(s).xp;
 for(let i=0;i<20;i++)E.recordAnswer(s,q.id,q.answer,'treino',d);
 assert.equal(E.experience(s).xp,before);
 E.completeSession(s,{topic:q.topic,minutes:480,date:d,blockId:'a'});const x=E.experience(s);assert.equal(x.time,72);
 E.completeSession(s,{topic:q.topic,minutes:120,date:d,blockId:'b'});assert.equal(E.experience(s).time,72);
 E.markLesson(s,QUESTIONS.find(x=>x.topic!==q.topic).topic,d);assert(E.experience(s).level>1);
 const x2=E.experience(E.sanitizeState(s));assert.deepEqual(x2,E.experience(s));assert(x2.remaining>0);
});
test('flashcards have independent review intervals and persist without affecting question score',()=>{
 const s=E.initialState(),id=TOPICS[0].id,d='2027-01-01';assert.equal(E.rateFlashcard(s,id,true,d).due,'2027-01-02');
 assert.equal(E.rateFlashcard(s,id,true,'2027-01-02').due,'2027-01-05');
 assert.equal(E.rateFlashcard(s,id,false,'2027-01-05').due,'2027-01-06');
 assert.deepEqual(E.sanitizeState(s).flashcards,s.flashcards);assert.equal(s.attempts.length,0);
});
test('additional exercises retain old IDs, are distinct and all correct options have valid indices',()=>{
 assert(QUESTIONS.length>=750);assert.equal(new Set(QUESTIONS.map(q=>q.stem)).size,QUESTIONS.length);
 for(const s of SUBJECTS.filter(x=>x.objective))assert(QUESTIONS.filter(q=>q.subject===s.id).length>=40);
 assert.equal(QUESTIONS[0].id,'mat-01-q01');
});

test('zero absoluto vem antes do conteúdo do edital e treina todas as tabuadas',()=>{const s=E.initialState();const first=E.buildPlan(s).blocks;assert(first.filter(b=>b.date===E.today()).every(b=>E.getTopic(b.topic).level==='zero'));assert.equal(QUESTIONS.filter(q=>q.topic==='mat-z04').length,121);assert.equal(QUESTIONS.filter(q=>q.topic==='mat-z05').length,100);assert(TOPICS.find(t=>t.id==='mat-01').prereq.includes('mat-z08'));});


test('one daily review, easy mastery retires it and the plan keeps its true study history',()=>{
 const s=E.initialState(),d='2027-01-04';s.plan=E.buildPlan(s,d);
 for(const id of ['mat-z01','fis-z01','por-z01','eng-z01','red-z01'])s.reviews[id]={due:d,index:0};
 const schedule=E.reviewAgenda(s,d);assert.deepEqual(schedule.map(x=>x.date),[d,'2027-01-05','2027-01-06','2027-01-07','2027-01-08']);
 const b=s.plan.blocks[0];E.completeSession(s,{topic:b.topic,minutes:b.minutes,kind:b.kind,blockId:b.id,date:d});
 const before=JSON.stringify(s.routine);s.plan.version=2;assert(E.refreshAdaptivePlan(s,d));assert(s.plan.blocks.some(x=>x.id===b.id));assert.equal(JSON.stringify(s.routine),before);
 const r=E.reviewAgenda(s,d)[0];assert(E.finishPlannedReview(s,r,true,10,d));assert(!s.reviews[r.topic]);assert.equal(E.reviewAgenda(s,d).filter(x=>x.date===d).length,0);assert.equal(E.dailyPlan(s,d,d).filter(x=>x.scheduledReview).length,1);
 assert.equal(E.sanitizeState(s).plan.version,E.PLAN_VERSION);
});
