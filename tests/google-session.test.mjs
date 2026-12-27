import test from 'node:test';
import assert from 'node:assert/strict';
import {LEGACY_KEY,makeGoogleSession,stateHash} from '../public/google-session.js';

const st=(xp=0)=>({schema:1,xp,settings:{onboarded:xp>0},notes:{a:'nota'}});
const memory=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))}};
function setup(storage=memory(),remote=st(0)){
 let value=remote,writes=0,fail=false;
 const session=makeGoogleSession({storage,initialState:()=>st(),readRemote:async()=>{if(fail)throw Error('permission-denied');return structuredClone(value)},writeRemote:async(uid,state,expected)=>{if(fail)throw Error('permission-denied');assert.equal(await stateHash(value),expected);value=structuredClone(state);writes++}});
 return {storage,session,remote:()=>value,writes:()=>writes,setRemote:x=>{value=x},fail:x=>{fail=x}};
}
test('Firestore failure preserves local studies; a later retry syncs without requiring a new sign-in',async()=>{
 const x=setup(memory(),null);x.storage.setItem(LEGACY_KEY,JSON.stringify(st(42)));x.session.attach('A');x.fail(true);
 assert.equal(await x.session.sync(),false);assert.equal(x.session.state().xp,42);assert.match(x.session.reason(),/permission-denied/);
 const id=x.session.stage(st(43));await assert.rejects(x.session.save(st(43),id));
 assert.equal(x.session.state().xp,43);assert.equal(x.writes(),0);
 x.fail(false);assert.equal(await x.session.sync(),true);assert.equal(x.remote().xp,43);
});
test('first sign-in restores an existing cloud copy and object key order never causes a conflict',async()=>{
 const x=setup(memory(),st(50));x.session.attach('A');assert.equal(await x.session.sync(),true);assert.equal(x.session.state().xp,50);
 x.setRemote({notes:{a:'nota'},settings:{onboarded:true},xp:50,schema:1});assert.equal(await x.session.sync(),true);assert.equal(x.writes(),0);
});
test('different legacy and cloud copies require an explicit choice, with a recovery copy',async()=>{
 const x=setup(memory(),st(67));x.storage.setItem(LEGACY_KEY,JSON.stringify(st(12)));x.session.attach('A');assert.equal(await x.session.sync(),false);assert.equal(x.remote().xp,67);assert.equal(x.session.state().xp,12);assert.equal(x.writes(),0);
 assert.equal(await x.session.sync('local'),true);assert.equal(x.remote().xp,12);assert.equal(x.session.recoveryCopies()[0].state.xp,67);
});
test('recovering remote progress backs up the local copy',async()=>{
 const x=setup(memory(),st(67));x.storage.setItem(LEGACY_KEY,JSON.stringify(st(12)));x.session.attach('A');assert.equal(await x.session.sync(),false);
 assert.equal(await x.session.sync('remote'),true);assert.equal(x.session.state().xp,67);assert.equal(x.session.recoveryCopies()[0].state.xp,12);
 assert.equal(JSON.parse(x.storage.getItem(LEGACY_KEY)).xp,12);
});
test('a stale update cannot overwrite newer cloud progress; latest local edit survives queued saves',async()=>{
 const x=setup(memory(),st(10));x.session.attach('A');assert.equal(await x.session.sync(),true);
 const first=x.session.stage(st(11)),second=x.session.stage(st(12));
 await x.session.save(st(11),first);assert.equal(x.session.state().xp,12);assert.equal(x.remote().xp,11);
 await x.session.save(st(12),second);assert.equal(x.remote().xp,12);
 x.setRemote(st(99));const id=x.session.stage(st(13));await assert.rejects(x.session.save(st(13),id));assert.equal(x.remote().xp,99);assert.equal(x.session.state().xp,13);
});
test('a second Google account does not inherit the first account or original browser progress',async()=>{
 const x=setup(memory(),null);x.storage.setItem(LEGACY_KEY,JSON.stringify(st(8)));x.session.attach('A');await x.session.sync();x.session.attach(null);x.setRemote(null);x.session.attach('B');await x.session.sync();assert.equal(x.session.state().xp,0);
 x.session.attach('A');assert.equal(x.session.state().xp,8);
});
test('a pending local snapshot uploads after reload only when the cloud baseline is unchanged',async()=>{
 const x=setup(memory(),st(30));x.session.attach('A');await x.session.sync();x.session.stage(st(31));
 const y=setup(x.storage,st(30));y.session.attach('A');assert.equal(await y.session.sync(),true);assert.equal(y.remote().xp,31);
});
