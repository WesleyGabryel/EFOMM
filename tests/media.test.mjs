import test from 'node:test';
import assert from 'node:assert/strict';
import {VIDEO_LIBRARY,VIDEO_SUBJECTS,searchTopics,searchPhrase,videoLinks,videosFor,motivationTopics,dailyText} from '../public/media.js';
import {TOPICS} from '../public/curriculum.js';
test('video search includes every lesson topic, all levels, motivation and valid platform links',()=>{
 assert.equal(VIDEO_SUBJECTS.length,7);
 assert.equal(VIDEO_SUBJECTS.flatMap(s=>searchTopics(s.id)).length,TOPICS.length);
 for(const topic of TOPICS){
  const phrase=searchPhrase({subject:topic.subject,topic:topic.id,level:topic.level,kind:'resolution'});
  assert(phrase.includes(topic.title));assert(phrase.includes('EFOMM'));
  for(const url of Object.values(videoLinks(phrase)))assert.equal(new URL(url).protocol,'https:');
 }
 assert.match(searchPhrase({subject:'mot'}),/motivação/);
 assert.ok(VIDEO_LIBRARY.length>=20);
 assert.ok(VIDEO_LIBRARY.every(v=>new URL(v.url).hostname==='www.youtube.com'));
 assert.equal(new Set(VIDEO_LIBRARY.map(v=>v.url)).size,VIDEO_LIBRARY.length);
 for(const sub of VIDEO_SUBJECTS)assert(videosFor(sub.id,'all').length>0);
});

test('normalize legacy escaped line breaks in daily explanations',()=>assert.equal(dailyText('1. Somar\\n2. Conferir'),'1. Somar\n2. Conferir'));

test('motivation themes open genuine TikTok searches without routine content',()=>{for(const sub of ['mot','mot-concurso']){assert.equal(motivationTopics(sub).length,6);for(const [label,q] of motivationTopics(sub)){assert(label);assert(!/rotina/i.test(q));const url=new URL(videoLinks(q).tiktok);assert.equal(url.hostname,'www.tiktok.com');assert.equal(url.searchParams.get('q'),q);}assert(videosFor(sub,'zero').length>=4);}});
