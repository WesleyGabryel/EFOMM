import test from 'node:test';
import assert from 'node:assert/strict';
import {PAST_EXAMS,EXAM_LEVELS} from '../public/past-exams.js';
test('gabaritos transcritos têm 20 respostas válidas por matéria',()=>{
 for(const exam of PAST_EXAMS){for(const [subject,key] of Object.entries(exam.subjects)){
 assert.equal(key.length,20,`EFOMM ${exam.year} ${subject}: quantidade inválida`);
 assert.match(key,/^[A-EX]{20}$/);
 }}
});
test('progressão começa do zero e tem quatro etapas',()=>{assert.equal(EXAM_LEVELS.length,4);assert.equal(EXAM_LEVELS[0].label,'Zero absoluto')});
