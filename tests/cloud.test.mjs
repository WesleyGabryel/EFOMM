import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,cpSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import worker from '../cloud/worker.js';
import * as E from '../public/engine.js';
import {QUESTIONS} from '../public/questions.js';
import {STAGES,stageFor,examReflection} from '../public/journey.js';

function dbFixture(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../cloud/0000_progress.sql',import.meta.url),'utf8'));
 db.exec(readFileSync(new URL('../cloud/0001_daily.sql',import.meta.url),'utf8'));
 const bind=(sql,args)=>({sql,args,all:async()=>({results:db.prepare(sql).all(...args)}),first:async()=>db.prepare(sql).get(...args)});
 return {db,env:{DB:{prepare:sql=>({bind:(...args)=>bind(sql,args)}),batch:async statements=>{db.exec('BEGIN');try{for(const s of statements)db.prepare(s.sql).run(...s.args);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}},ASSETS:{fetch:()=>new Response('static')}}};
}
async function call(env,path,{method='GET',owner='owner-1',body,origin='https://efomm.example'}={}){
 const headers={};if(owner)headers['oai-authenticated-user-id']=owner;if(method!=='GET'){headers['Origin']=origin;headers['Content-Type']='application/json'}
 return worker.fetch(new Request('https://efomm.example'+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}),env)
}
test('private cloud database stores across devices, checks owner and revision, chunks and retries',async()=>{
 const {db,env}=dbFixture();
 try{
  assert.equal((await call(env,'/api/state',{owner:null})).status,401);
  assert.equal((await call(env,'/api/state',{method:'PUT',origin:'https://evil.example',body:{}})).status,403);
  assert.equal((await call(env,'/index.html')).status,200);
  assert.equal((await (await call(env,'/api/state')).json()).exists,false);
  const state=E.initialState(),q=QUESTIONS[0];state.profile.name='Wesley';E.recordAnswer(state,q.id,q.answer);
  state.workspace.writing.text='Uma nova redação';
  // > one chunk: include enough valid notes and unicode.
  for(const t of E.roadmap(state))void t;
  for(const key of Array.from({length:40},(_,i)=>'note-'+i))state.notes[key]='⚓'.repeat(7000);
  const r=await call(env,'/api/state',{method:'PUT',body:{state,revision:0,writeId:'first-save-001'}});assert.equal(r.status,200);assert.equal((await r.json()).revision,1);
  assert((db.prepare('SELECT COUNT(*) n FROM progress_chunks').get().n)>1);
  const saved=await (await call(env,'/api/state')).json();assert.deepEqual(saved.state,state);
  assert.equal((await (await call(env,'/api/state',{owner:'other-owner'})).json()).exists,false);
  assert.equal((await call(env,'/api/state',{method:'PUT',body:{state,revision:0,writeId:'first-save-001'}})).status,200);
  assert.equal((await call(env,'/api/state',{method:'PUT',body:{state,revision:0,writeId:'different-save'}})).status,409);
  state.profile.target='Novo objetivo';
  const next=await call(env,'/api/state',{method:'PUT',body:{state,revision:1,writeId:'second-save-002'}});assert.equal(next.status,200);
  assert.equal((await (await call(env,'/api/state')).json()).state.profile.target,'Novo objetivo');
  assert.equal(db.prepare('SELECT COUNT(DISTINCT revision) n FROM progress_chunks').get().n,1);
 }finally{db.close()}
});
test('hosted transport migrates legacy without resetting XP; second browser sees state; stale draft is not overwritten',async()=>{
 const {db,env}=dbFixture(),dir=mkdtempSync(join(tmpdir(),'efomm-cloud-')),prior={fetch:globalThis.fetch,localStorage:globalThis.localStorage};
 try{
  cpSync('public',dir,{recursive:true});copyFileSync('cloud/transport.js',join(dir,'cloud.mjs'));
  const deviceA=new Map(),deviceB=new Map(),storage=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
  globalThis.fetch=async(path,opts={})=>call(env,path,{method:opts.method||'GET',body:opts.body?JSON.parse(opts.body):undefined});
  globalThis.localStorage=storage(deviceA);
  const old=E.initialState();old.profile.name='Importado';const q=QUESTIONS[0];E.recordAnswer(old,q.id,q.answer);
  deviceA.set('evon-efomm-preview-v2',JSON.stringify({state:old,revision:8}));
  const a=await import(pathToFileURL(join(dir,'cloud.mjs')).href+'?a');
  const migrated=await a.api('state');assert.equal(migrated.state.profile.name,'Importado');assert.equal(migrated.revision,1);assert.equal(E.experience(migrated.state).xp,E.experience(old).xp);
  globalThis.localStorage=storage(deviceB);const b=await import(pathToFileURL(join(dir,'cloud.mjs')).href+'?b');
  const fromB=await b.api('state');assert.equal(fromB.state.profile.name,'Importado');
  fromB.state.profile.target='Celular';const idB=b.stageCloudSnapshot(fromB.state,fromB.revision);await b.api('state','PUT',{state:fromB.state,revision:fromB.revision,writeId:idB});
  globalThis.localStorage=storage(deviceA);migrated.state.profile.target='Edição local antiga';const idA=a.stageCloudSnapshot(migrated.state,migrated.revision);
  await assert.rejects(a.api('state','PUT',{state:migrated.state,revision:migrated.revision,writeId:idA}),e=>e.status===409);
  const refreshed=await a.api('state');assert.equal(refreshed.state.profile.target,'Celular');assert(a.recoveryCopies().some(x=>x.state.profile.target==='Edição local antiga'));
 }finally{Object.assign(globalThis,prior);rmSync(dir,{recursive:true,force:true});db.close()}
});
test('session, writing draft, character stage and proof XP survive sanitize',()=>{
 const s=E.initialState(),q=QUESTIONS[0];s.workspace.route='question';s.workspace.writing={prompt:2,title:'Título',text:'Rascunho',lines:'25',checks:[true]};
 s.workspace.session={qids:[q.id],index:0,mode:'simulado',answers:{[q.id]:0},checked:{},started:Date.now(),complete:false};
 E.saveMock(s,[{qid:q.id,choice:q.answer}],5);
 const saved=E.sanitizeState(s);
 assert.equal(saved.workspace.writing.text,'Rascunho');assert.equal(saved.workspace.session.qids[0],q.id);assert.equal(E.experience(saved).examXP,15);assert.equal(STAGES.length,6);assert.equal(stageFor(1),0);assert.equal(stageFor(80),5);assert.notEqual(examReflection(1,20),examReflection(19,20));
});

test('daily feed preserves progress and accepts idempotent owner-private service updates',async()=>{
 const {db,env}=dbFixture();
 try{
  const entry={day:'2026-12-27',subject:'mat',level:'zero',title:'Grupos iguais',lesson:'Conte os grupos.',question:'Quanto é 3 vezes 4?',solution:'4+4+4=12.'};
  const write=await call(env,'/api/daily-lesson',{method:'POST',owner:null,body:entry});assert.equal(write.status,200);assert.equal((await write.json()).item.title,entry.title);
  assert.equal((await call(env,'/api/daily-lesson',{method:'POST',owner:null,body:{...entry,title:'Outra'}})).status,200);
  const feed=await (await call(env,'/api/daily-lesson',{owner:null})).json();assert.equal(feed.items.length,1);assert.deepEqual(feed.items[0],entry);
  assert.equal((await call(env,'/api/daily-lesson',{method:'POST',origin:'https://evil.example',body:entry})).status,403);
  assert.equal((await call(env,'/api/daily-lesson',{method:'POST',owner:null,body:{...entry,day:'not-date'}})).status,400);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM progress_heads').get().n,0);
 }finally{db.close()}
});
