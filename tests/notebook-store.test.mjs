import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeNotebook,emptySheet} from '../public/notebook-store.js';
import {notebookMarkup,correctionPrompt} from '../public/notebook-pad.js';
const ink=(x=10)=>({pages:[[{points:[[x,20],[x+5,25]],color:'#173f70',width:3}]],feedback:'Minha tentativa'});
function fixture(){
 const local=new Map();const storage={get:async k=>structuredClone(local.get(k)),put:async(k,v)=>{local.set(k,structuredClone(v))}};
 let cloud=null,blocked=false;const remote={read:async()=>{if(blocked)throw Error('permission-denied');return structuredClone(cloud)},write:async(v,expected)=>{if(blocked)throw Error('permission-denied');if((cloud?.version??null)!==expected)throw Error('Conflito');cloud=structuredClone(v)}};
 return {local,storage,remote,block:v=>blocked=v,get cloud(){return cloud},set cloud(v){cloud=v}}
}
test('each question persists its handwriting and feedback locally before any cloud access',async()=>{
 const f=fixture(),one=makeNotebook({key:'u:q-1',storage:f.storage,remote:f.remote}),two=makeNotebook({key:'u:q-2',storage:f.storage,remote:null});
 await one.load();await two.load();await one.stage(ink());assert.deepEqual(two.snapshot().sheet,emptySheet());
 f.block(true);await one.sync();assert.equal(one.snapshot().remoteStatus,'pending');assert.deepEqual(f.local.get('u:q-1').sheet,ink());
 const reopened=makeNotebook({key:'u:q-1',storage:f.storage,remote:f.remote});await reopened.load();assert.deepEqual(reopened.snapshot().sheet,ink());
 f.block(false);await reopened.sync();assert.equal(reopened.snapshot().remoteStatus,'synced');assert.deepEqual(f.cloud.sheet,ink());
});
test('a remote notebook restores to a second device and conflicts do not overwrite handwritten work',async()=>{
 const f=fixture(),local=makeNotebook({key:'u:q',storage:f.storage,remote:f.remote});
 await local.load();await local.stage(ink(10));await local.sync();
 const second=fixture();second.cloud=f.cloud;const other=makeNotebook({key:'u:q',storage:second.storage,remote:second.remote});await other.load();await other.sync();assert.deepEqual(other.snapshot().sheet,ink(10));
 await local.stage(ink(20));f.cloud={version:'other-device',sheet:ink(40)};await local.sync();
 assert.equal(local.snapshot().remoteStatus,'conflict');assert.deepEqual(f.cloud.sheet,ink(40));assert.deepEqual(local.snapshot().sheet,ink(20));
 await local.sync('remote');assert.deepEqual(local.snapshot().sheet,ink(40));assert.deepEqual((await local.recovery()).sheet,ink(20));
});
test('manual local selection keeps a backup of the previous cloud sheet',async()=>{
 const f=fixture(),n=makeNotebook({key:'u:q',storage:f.storage,remote:f.remote});
 await n.load();await n.stage(ink());f.cloud={version:'existing',sheet:ink(99)};await n.sync();assert.equal(n.snapshot().remoteStatus,'conflict');
 await n.sync('local');assert.deepEqual(f.cloud.sheet,ink());assert.deepEqual((await n.recovery()).sheet,ink(99));
});
test('separate account keys and legacy import do not replace existing saved sheets',async()=>{
 const f=fixture(),a=makeNotebook({key:'A:q',storage:f.storage,legacy:()=>ink(11)});await a.load();await a.stage(ink(22));
 const b=makeNotebook({key:'B:q',storage:f.storage});await b.load();assert.deepEqual(b.snapshot().sheet,emptySheet());
 const reopen=makeNotebook({key:'A:q',storage:f.storage,legacy:()=>ink(11)});await reopen.load();assert.deepEqual(reopen.snapshot().sheet,ink(22));
});
test('notebook markup is attached to a question and a correction prompt requests real handwriting analysis',()=>{
 const info={key:'q-test',question:'Quanto é 2 + 2?',options:['A) 4','B) 5'],canCorrect:false};
 const tag=notebookMarkup(info);assert.match(tag,/<efomm-notebook/);assert.deepEqual(JSON.parse(decodeURIComponent(tag.match(/data-info="([^"]+)"/)[1])),info);
 const prompt=correctionPrompt({...info,correct:'4',chosen:'5',explanation:'Some 2 e 2.'});
 assert.match(prompt,/linha por linha/);assert.match(prompt,/primeiro erro/);assert.match(prompt,/5/);
});