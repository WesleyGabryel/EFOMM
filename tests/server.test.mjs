import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {initialState} from '../public/engine.js';
test('single account, access controls, persisted progress, stale revision and login after restart',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'efomm-test-'));let proc;
 async function start(){
  proc=spawn(process.execPath,['src/server.mjs'],{env:{...process.env,EFOMM_DATA_DIR:dir,PORT:'0'},stdio:['ignore','pipe','pipe']});
  const stdout=await new Promise((resolve,reject)=>{let out='';const timeout=setTimeout(()=>reject(Error('Startup timeout')),10000);proc.stdout.on('data',c=>{out+=c;if(/http:\/\/127\.0\.0\.1:\d+/.test(out)){setTimeout(()=>{clearTimeout(timeout);resolve(out)},100)}});proc.on('error',reject);proc.on('exit',code=>{clearTimeout(timeout);reject(Error('Exit '+code))})});
  const url=stdout.match(/http:\/\/127\.0\.0\.1:\d+/)[0],code=stdout.match(/código único ([a-f0-9]+)/)?.[1];return {url,code};
 }
 async function stop(){if(proc&&proc.exitCode===null&&proc.signalCode===null){proc.kill();await once(proc,'exit')}proc=null}
 t.after(async()=>{await stop();rmSync(dir,{recursive:true,force:true})});
 let {url,code}=await start();assert(code);
 const request=(path,method='GET',data,cookie,headers={})=>fetch(url+'/api/'+path,{method,headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(cookie?{cookie}:{}),...headers},body:data===undefined?undefined:JSON.stringify(data)});
 assert.equal((await request('state')).status,401);
 assert.equal((await request('setup','POST',{code:'wrong',email:'test@example.test',password:'long-test-only-password'})).status,403);
 const r=await request('setup','POST',{code,email:'test@example.test',password:'long-test-only-password'});assert.equal(r.status,200);let cookie=r.headers.get('set-cookie').split(';')[0];assert(r.headers.get('set-cookie').includes('HttpOnly'));
 assert.equal((await request('setup','POST',{code,email:'another@example.test',password:'long-test-only-password'})).status,409);
 let data=await(await request('state','GET',undefined,cookie)).json();assert.equal(data.revision,0);data.state.profile.name='Teste';
 assert.equal((await request('state','PUT',{state:data.state,revision:0},cookie,{origin:'https://other.example'})).status,403);
 assert.equal((await request('state','PUT',{state:data.state,revision:0},cookie)).status,200);
 assert.equal((await request('state','PUT',{state:data.state,revision:0},cookie)).status,409);
 assert.equal((await request('logout','POST',{},cookie)).status,200);assert.equal((await request('state','GET',undefined,cookie)).status,401);
 await stop();({url,code}=await start());assert.equal(code,undefined);
 const login=await request('login','POST',{email:'test@example.test',password:'long-test-only-password'});assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];
 data=await(await request('state','GET',undefined,cookie)).json();assert.equal(data.state.profile.name,'Teste');assert.equal(data.revision,1);
 await stop();
});
