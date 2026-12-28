import test from 'node:test';
import assert from 'node:assert/strict';
import {VIDEO_STEPS,WRITING_MODULES,renderWritingVideoCourse,markVideoStep,writingVideoSummary} from '../public/writing-video.js';
test('writing video course progresses from beginner to EFOMM and preserves checked steps',()=>{
 const saved=globalThis.localStorage,memory={};
 globalThis.localStorage={getItem:k=>memory[k],setItem:(k,v)=>memory[k]=v};
 try {
  assert.equal(VIDEO_STEPS.length,24);
  assert.equal(WRITING_MODULES.length,4);
  assert.equal(new Set(VIDEO_STEPS.map(s=>s.id)).size,24);
  assert.equal(new Set(VIDEO_STEPS.map(s=>s.video)).size,12);
  assert.equal((renderWritingVideoCourse().match(/https:\/\/www.youtube.com\/watch\?v=[\w-]{11}/g)||[]).length,24);
  assert.ok(markVideoStep('start',true));
  assert.equal(writingVideoSummary(),'1 de 24 etapas praticadas');
  assert.ok(renderWritingVideoCourse().includes('data-writing-video="start" checked'));
  assert.ok(markVideoStep('start',false));
  assert.equal(writingVideoSummary(),'0 de 24 etapas praticadas');
  assert.equal(markVideoStep('invalid',true),false);
 } finally {globalThis.localStorage=saved;}
});
