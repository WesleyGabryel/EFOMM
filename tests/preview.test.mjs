import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,cpSync,copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
test('owner-private preview uses only demonstration browser storage, persists edits and resets without calling real API',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'efomm-preview-test-')),storage=new Map();
 try{
  cpSync('public',dir,{recursive:true});copyFileSync('preview/transport.js',join(dir,'transport.mjs'));
  // Node treats adjacent .js files as ES modules through their module syntax.
  globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
  const {api}=await import(pathToFileURL(join(dir,'transport.mjs')));
  assert.deepEqual(await api('status'),{authenticated:true,setup:false,preview:true,email:null});
  const d=await api('state');assert.equal(d.state.settings.onboarded,false);assert(d.state.plan.blocks.length>0);
  d.state.profile.target='Demonstração';const result=await api('state','PUT',d);assert.equal(result.revision,1);
  assert.equal((await api('state')).state.profile.target,'Demonstração');
  await assert.rejects(api('state','PUT',d),/outra aba/);
  await assert.rejects(api('password','POST',{password:'ignored'}),/Linux/);
  await api('reset-preview','POST',{});assert.equal((await api('state')).revision,0);
  assert.notEqual((await api('state')).state.profile.target,'Demonstração');
 }finally{delete globalThis.localStorage;rmSync(dir,{recursive:true,force:true})}
});
