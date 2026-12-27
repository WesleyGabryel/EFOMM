import test from 'node:test';
import assert from 'node:assert/strict';
import {aiPrompt,examTutorPrompt,initialState} from '../public/engine.js';
import {EXAM_ITEMS,PAST_EXAMS} from '../public/past-exams.js';
import {QUESTIONS} from '../public/questions.js';

test('Tutor teaches the exact practice question from zero, without disclosing private data',()=>{
 const s=initialState(),q=QUESTIONS[0];s.profile.name='private name';s.notes[q.topic]='private note';
 const p=aiPrompt(s,q.topic,q,'Por que multiplicou?','teach',0);
 assert(p.includes(q.stem));for(const x of q.options)assert(p.includes(x));
 assert.match(p,/zero absoluto/);assert.match(p,/cada operação/);assert.match(p,/linha por linha/);
 assert.match(p,/Por que multiplicou/);assert.match(p,/Gabarito cadastrado/);
 assert.doesNotMatch(p,/private name|private note/);
 const hint=aiPrompt(s,q.topic,q,'','hint',0);
 assert.match(hint,/apenas uma pista/);assert.doesNotMatch(hint,/Gabarito cadastrado/);
 assert.match(aiPrompt(s,q.topic,null,'Não sei tabuada'),/miniaula/);
});
test('Official tutor identifies exact booklet, does not invent missing elements, and respects hidden answer',()=>{
 const s=initialState(),q=EXAM_ITEMS[0],e=PAST_EXAMS.find(x=>x.year===q.year);
 const hint=examTutorPrompt(s,q,e,'sample OCR','please help','hint',{choice:'A'});
 assert.match(hint,/caderno Azul/);assert.match(hint,/OCR/);assert.match(hint,/captura da página/);assert.doesNotMatch(hint,/Gabarito fornecido/);
 const full=examTutorPrompt(s,q,e,'','please help','teach',{choice:'A'});
 assert.match(full,/Gabarito fornecido/);assert.match(full,/linha por linha/);
 const annulled=EXAM_ITEMS.find(x=>x.answer==='X');assert(annulled);assert.match(examTutorPrompt(s,annulled,PAST_EXAMS.find(e=>e.year===annulled.year),'','','teach',{choice:'A'}),/anulada/);
});
