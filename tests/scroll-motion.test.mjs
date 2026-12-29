import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../public/scroll-motion.js',import.meta.url),'utf8');

test('scroll moves cards reversibly without intercepting wheel or changing study state',()=>{
  const listeners=new Map(),properties=new Map(),classes=new Set();
  let reduced=false,change,scheduled,top=1050;
  const card={
    style:{setProperty:(k,v)=>properties.set(k,v),removeProperty:k=>properties.delete(k),getPropertyValue:k=>properties.get(k)||''},
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},
    matches:s=>s.startsWith('.card,.stat'),closest:()=>null,offsetHeight:150,
    getBoundingClientRect:()=>({top:top-context.scrollY+(parseFloat(properties.get('--ef-y'))||0)})
  };
  const content={children:[card],querySelector:()=>null,querySelectorAll:()=>[]};
  const barProps=new Map();
  const topbar={style:{setProperty:(k,v)=>barProps.set(k,v),removeProperty:k=>barProps.delete(k)}};
  const app={querySelector:s=>s.includes('.content')?content:topbar};
  const context={
    document:{querySelector:()=>app,documentElement:{scrollHeight:2400}},
    innerHeight:900,innerWidth:1200,scrollY:0,
    matchMedia:()=>({get matches(){return reduced},addEventListener:(_,cb)=>{change=cb}}),
    addEventListener:(event,cb)=>listeners.set(event,cb),
    requestAnimationFrame:cb=>{scheduled=cb;return 1},
    MutationObserver:class{observe(){}}
  };
  const flush=()=>{const cb=scheduled;scheduled=null;cb()};
  vm.runInNewContext(source,context);
  flush();
  assert.equal(properties.size,0);
  assert.equal(listeners.has('wheel'),false);
  assert.equal(classes.has('efomm-scroll-piece'),true);
  const scroll=y=>{context.scrollY=y;listeners.get('scroll')();flush()};
  scroll(200);
  const entering=Number.parseFloat(properties.get('--ef-y'));
  assert.ok(entering>45);
  scroll(600);
  assert.equal(Number.parseFloat(properties.get('--ef-y')),0);
  assert.equal(Number.parseFloat(barProps.get('--ef-reading')),.4);
  scroll(200);
  assert.equal(Number.parseFloat(properties.get('--ef-y')),entering);
  reduced=true;change();flush();
  assert.equal(classes.has('efomm-scroll-piece'),false);
  assert.equal(properties.size,0);
});
