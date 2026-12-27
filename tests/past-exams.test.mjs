import test from 'node:test';
import assert from 'node:assert/strict';
import {PAST_EXAMS,EXAM_LEVELS,EXAM_ITEMS} from '../public/past-exams.js';
import {LEVELS,TOPICS} from '../public/curriculum.js';
test('gabaritos transcritos têm 20 respostas válidas por matéria',()=>{
 for(const exam of PAST_EXAMS){for(const [subject,key] of Object.entries(exam.subjects)){
 assert.equal(key.length,20,`EFOMM ${exam.year} ${subject}: quantidade inválida`);
 assert.match(key,/^[A-EX]{20}$/);
 }}
});
test('trilha pedagógica começa no zero; provas reais têm três níveis de dificuldade próprios',()=>{
 assert.deepEqual(Object.keys(LEVELS),['zero','base','intermediário','avançado']);
 assert.match(LEVELS.zero,/Zero absoluto/);
 assert(TOPICS.some(t=>t.level==='zero'));
 assert.deepEqual(EXAM_LEVELS.map(x=>x.id),['easy','medium','hard']);
 assert(EXAM_ITEMS.every(q=>EXAM_LEVELS.some(l=>l.id===q.level)));
});
