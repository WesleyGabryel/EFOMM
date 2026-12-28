import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,buildPlan,recordAnswer,markLesson} from '../public/engine.js';
import {QUESTIONS} from '../public/questions.js';

test('templates render dashboard and all navigation screens with persisted state',async()=>{
 const state=initialState();state.settings.onboarded=true;state.plan=buildPlan(state);
 markLesson(state,QUESTIONS[0].topic);
 recordAnswer(state,QUESTIONS[0].id,(QUESTIONS[0].answer+1)%5);
 const handlers={};
 const root={innerHTML:'',addEventListener:(name,handler)=>handlers[name]=handler};
 const toast={hidden:true,textContent:'',className:''};
 const status={textContent:'',className:''};
 const saved={document:globalThis.document,window:globalThis.window,fetch:globalThis.fetch,setInterval:globalThis.setInterval,setTimeout:globalThis.setTimeout};
 try{
  globalThis.document={getElementById:id=>({app:root,toast,'save-status':status}[id]||null)};
  globalThis.window={addEventListener(){},scrollTo(){}};
  globalThis.setInterval=()=>0;
  globalThis.setTimeout=()=>0;
  globalThis.fetch=async path=>({ok:true,json:async()=>path==='/api/status'?{authenticated:true,email:'test@example.test'}:{state,revision:0}});
  await import('../public/app.js');
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(root.innerHTML,/Salve, Wesley/);
  const click=async (action,id,extra={})=>{toast.textContent='';await handlers.click({target:{closest:()=>({dataset:{action,id,...extra}})}});assert.equal(toast.className==='toast error'&&toast.textContent.length>0,false,toast.textContent)};
  for(const [id,title] of [['journey','Evolução e níveis'],['flashcards','Flashcards'],['plan','Meu plano de estudos'],['diagnostic','Raio-X do edital'],['lessons','Trilha de aulas'],['tutor','Tutor ChatGPT'],['videos','Vídeos · TikTok e YouTube'],['daily','Novidades diárias'],['practice','Questões'],['exams','Simulados e provas'],['archive','Provas anteriores da EFOMM'],['research','Acervo pesquisado'],['errors','Caderno de erros'],['reviews','Meu plano de estudos'],['writing','Redação'],['progress','Desempenho'],['library','Biblioteca gratuita'],['settings','Configurações']]){
   await click('nav',id);
   assert.match(root.innerHTML,new RegExp(title,'i'),id);
   assert.ok(root.innerHTML.includes('<main'),id);
  }
  await click('nav','videos');assert.match(root.innerHTML,/Abrir TikTok/);assert.match(root.innerHTML,/Abrir YouTube/);await handlers.change({target:{id:'media-subject',value:'mat',dataset:{}}});assert.match(root.innerHTML,/Zero absoluto/);
  await click('nav','practice');assert.match(root.innerHTML,/320\.810/);assert.match(root.innerHTML,/Variações geradas/);await click('nav','writing');assert.match(root.innerHTML,/Curso do zero à redação completa/);assert.match(root.innerHTML,/Título e tipologia textual/);await click('lesson','por-03');assert.match(root.innerHTML,/Português passo a passo/);await click('nav','flashcards');await click('flash-reveal');assert.match(root.innerHTML,/Lembrei/);
  await click('lesson','por-z01');assert.match(root.innerHTML,/BrwttEGsm5g/);assert.ok(root.innerHTML.indexOf('Videoaula')<root.innerHTML.indexOf('<efomm-pdf-library'));assert.doesNotMatch(root.innerHTML,/data-id="reviews"/);
  await click('lesson',QUESTIONS[0].topic);assert.match(root.innerHTML,/Entenda a teoria/);
  await click('topic-practice',QUESTIONS[0].topic);assert.match(root.innerHTML,/Sessão de questões/);assert.match(root.innerHTML,/Quero uma pista/);assert.match(root.innerHTML,/Me ensine passo a passo/);
  const notebookInfo=()=>JSON.parse(decodeURIComponent(root.innerHTML.match(/<efomm-notebook data-info="([^"]+)"/)[1]));
  assert.equal(notebookInfo().canCorrect,false);assert.ok(!Object.hasOwn(notebookInfo(),'correct'));
  await click('choose',undefined,{index:'0'});assert.match(root.innerHTML,/Confirmar resposta/);
  await click('check-answer');assert.equal(notebookInfo().canCorrect,true);assert.ok(notebookInfo().correct);await new Promise(resolve=>setImmediate(resolve));
 }finally{Object.assign(globalThis,saved)}
});

