import {makeNotebook,notebookStorage,migrateLegacy} from './notebook-store.js?v=1';
import * as transport from './transport.js?v=13';
const WIDTH=1200,HEIGHT=1600,MAX_PAGES=12;
const sessions=new Map();
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const encoded=info=>encodeURIComponent(JSON.stringify(info));
export function notebookMarkup(info){return '<efomm-notebook data-info="'+encoded(info)+'"></efomm-notebook>'}
export function notebookButton(info){return '<button type="button" class="btn small ghost" data-notebook-open="'+encoded(info)+'">Ver e corrigir meu cálculo</button>'}
export function correctionPrompt(info){
 return ['Sou iniciante absoluto e estou estudando para a EFOMM. Analise a imagem da minha resolução manuscrita, linha por linha.','Questão: '+info.question,info.options?.length?'Alternativas: '+info.options.join(' | '):'',info.chosen?'Minha resposta: '+info.chosen:'',info.correct?'Resposta de referência: '+info.correct:'',info.explanation?'Explicação de referência: '+info.explanation:'',info.needsPDF?'O enunciado completo está no PDF: vou anexar também a página da prova; não invente dados nem figuras ausentes.':'','Transcreva o que conseguir ler, indique meus acertos, localize o primeiro erro e explique qual operação ou fórmula deveria usar. Mostre a resolução correta passo a passo, com unidades quando necessário. Se a letra estiver ilegível, pergunte em vez de adivinhar. Termine com uma questão parecida para eu tentar.'].filter(Boolean).join('\n\n')
}
function currentSession(info){
 const id=transport.notebookIdentity?.()||{scope:'local',cloud:false};
 const key=id.scope+':'+info.key;
 if(!sessions.has(key)){
  if(sessions.size>=60)sessions.delete(sessions.keys().next().value);
  const remote=id.cloud?{read:()=>transport.readNotebook(id.scope,info.key),write:(v,base)=>transport.writeNotebook(id.scope,info.key,v,base)}:null;
  sessions.set(key,makeNotebook({key,storage:notebookStorage,remote,legacy:()=>migrateLegacy(info.key,id.scope)}));
 }
 return sessions.get(key);
}
function drawStroke(g,s){
 if(!s?.points?.length)return;
 g.globalCompositeOperation=s.color?'source-over':'destination-out';
 g.strokeStyle=s.color||'#000';g.fillStyle=s.color||'#000';g.lineWidth=s.width;g.lineCap=g.lineJoin='round';
 if(s.points.length===1){g.beginPath();g.arc(s.points[0][0],s.points[0][1],s.width/2,0,Math.PI*2);g.fill();return}
 g.beginPath();g.moveTo(...s.points[0]);for(const p of s.points.slice(1))g.lineTo(...p);g.stroke()
}
function drawPage(canvas,strokes){
 const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);
 for(const s of strokes)drawStroke(g,s);
 g.globalCompositeOperation='source-over';
}
function downloadPage(info,canvas,page){
 const out=document.createElement('canvas');out.width=WIDTH;out.height=HEIGHT;
 const ctx=out.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,WIDTH,HEIGHT);ctx.drawImage(canvas,0,0);
 const a=document.createElement('a');a.href=out.toDataURL('image/png');a.download='efomm-'+info.key.replace(/[^a-z0-9_-]/gi,'-')+'-folha-'+(page+1)+'.png';a.click()
}
class NotebookElement extends (globalThis.HTMLElement||class {}){
 connectedCallback(){
  if(this._active)return;this._active=true;
  let info;try{info=JSON.parse(decodeURIComponent(this.dataset.info))}catch{return}
  const session=currentSession(info);
  this.innerHTML=`<section class="notebook"><div class="notebook-heading"><div><h3>Meu caderno de resolução</h3><p class="muted tiny">Escreva as contas, fórmulas ou esquemas com caneta digital, mouse ou dedo.</p></div><span class="notebook-status" role="status">Carregando folha…</span></div>
   <div class="notebook-tools">
    <button type="button" class="btn small primary" data-nb="pen" aria-pressed="true">✎ Caneta</button><button type="button" class="btn small ghost" data-nb="erase" aria-pressed="false">Borracha</button>
    <label class="nb-inline">Cor <input type="color" value="#173f70" aria-label="Cor da caneta"></label><label class="nb-inline">Traço <select aria-label="Espessura"><option value="3">Fino</option><option value="6" selected>Médio</option><option value="10">Grosso</option></select></label>
    <button type="button" class="btn small ghost" data-nb="undo">Desfazer</button><button type="button" class="btn small ghost" data-nb="redo">Refazer</button><button type="button" class="btn small ghost" data-nb="clear">Limpar folha</button>
    <label class="check nb-inline"><input type="checkbox" data-nb="pen-only"> Ignorar toque da mão</label>
   </div><div class="notebook-pages"><button type="button" class="btn small ghost" data-nb="prev">←</button><strong data-nb="page">Folha 1</strong><button type="button" class="btn small ghost" data-nb="next">→</button><button type="button" class="btn small ghost" data-nb="add-page">+ Folha</button><button type="button" class="btn small ghost" data-nb="expand">Tela maior</button></div>
   <div class="notebook-paper"><canvas aria-label="Papel digital para escrever os cálculos" width="${WIDTH}" height="${HEIGHT}"></canvas></div>
   <div class="notebook-actions"><button type="button" class="btn small primary" data-nb="save">Salvar e sincronizar</button><button type="button" class="btn small ghost" data-nb="export">Baixar esta folha PNG</button></div>
   <p class="tiny muted" data-nb="message">Cada questão tem seu próprio rascunho. Role pelas margens no celular.</p><div class="notebook-actions" data-nb="conflict" hidden><button type="button" class="btn small ghost" data-nb="keep-local">Manter esta folha</button><button type="button" class="btn small ghost" data-nb="use-cloud">Recuperar folha da nuvem</button></div><button type="button" class="btn small ghost" data-nb="recovery" hidden>Baixar última cópia de recuperação</button>
   ${info.canCorrect?`<section class="notebook-correction"><h3>Corrigir minha resolução</h3><p class="muted">Baixe a folha e abra o ChatGPT com o pedido de correção pronto. Anexe a imagem (e as outras folhas, se houver). A análise da letra acontece no ChatGPT, não automaticamente aqui.${info.needsPDF?' Anexe também a página da prova com o enunciado completo.':''}</p><button type="button" class="btn primary small" data-nb="correct">Preparar correção no ChatGPT</button><label class="space"><span class="label">Guardar a correção e os erros que aprendi</span><textarea data-nb="feedback" rows="5" maxlength="12000" placeholder="Cole a correção recebida ou escreva o que deveria ter feito…"></textarea></label><button type="button" class="btn small ghost" data-nb="save-feedback">Salvar correção</button></section>`:''}
  </section>`;
  const $=s=>this.querySelector(s),b=name=>$(`[data-nb="${name}"]`),canvas=$('canvas'),g=canvas.getContext('2d'),status=$('.notebook-status');
  let sheet=null,page=0,redo=[],eraser=false,active=null,stroke=null,saveTimer,controllerAlive=true;
  const syncSoon=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(()=>session.sync().then(refresh),900)};
  const setStatus=()=>{
   const s=session.snapshot();status.textContent=!s.localOK?'Falha ao salvar no navegador':s.remoteStatus==='synced'?'✓ Sincronizado no Firebase':s.remoteStatus==='local'?'✓ Salvo neste navegador':s.remoteStatus==='syncing'?'Salvando na nuvem…':s.remoteStatus==='conflict'?'Conflito · cópias preservadas':'✓ Local · nuvem pendente';
   b('message').textContent=s.message||(!s.localOK?'Baixe o PNG para proteger a folha antes de fechar.':'Cada questão tem seu próprio rascunho. Role pelas margens no celular.');
   b('conflict').hidden=s.remoteStatus!=='conflict';
  };
  function paint(){if(!sheet)return;drawPage(canvas,sheet.pages[page]);b('page').textContent='Folha '+(page+1)+' de '+sheet.pages.length;b('prev').disabled=page===0;b('next').disabled=page===sheet.pages.length-1;b('add-page').disabled=sheet.pages.length>=MAX_PAGES}
  function refresh(){if(!controllerAlive||active!==null)return;session.recovery().then(r=>{if(controllerAlive)b('recovery').hidden=!r}).catch(()=>{});sheet=session.snapshot().sheet;page=Math.min(page,sheet.pages.length-1);if(b('feedback')&&document.activeElement!==b('feedback'))b('feedback').value=sheet.feedback;paint();setStatus()}
  function persist(){if(!sheet)return;status.textContent='Salvando folha…';session.stage(sheet).then(setStatus);syncSoon()}
  function finish(){if(active===null)return;active=null;stroke=null;persist()}
  function pos(e){const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(WIDTH,Math.round((e.clientX-r.left)*WIDTH/r.width))),Math.max(0,Math.min(HEIGHT,Math.round((e.clientY-r.top)*HEIGHT/r.height)))]}
  canvas.onpointerdown=e=>{
   if(!sheet||active!==null||(e.button!==0&&e.pointerType!=='touch')||(b('pen-only').checked&&e.pointerType==='touch'))return;
   e.preventDefault();canvas.setPointerCapture?.(e.pointerId);active=e.pointerId;redo=[];
   const base=Number($('select').value),pressure=e.pointerType==='pen'&&e.pressure>0?Math.max(.6,e.pressure*1.6):1;
   stroke={points:[pos(e)],color:eraser?null:$('input[type=color]').value,width:eraser?48:Math.round(base*pressure)};sheet.pages[page].push(stroke);drawStroke(g,stroke);
   session.stage(sheet); // Mark the sheet dirty before a remote read can replace it.
  };
  canvas.onpointermove=e=>{
   if(active!==e.pointerId||!stroke)return;e.preventDefault();
   const samples=e.getCoalescedEvents?.()||[];const events=samples.length?samples:[e];
   for(const sample of events){const p=pos(sample),last=stroke.points.at(-1);if(p[0]===last[0]&&p[1]===last[1])continue;stroke.points.push(p);drawStroke(g,{...stroke,points:[last,p]})}
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(active===e.pointerId)finish()};
  b('pen').onclick=b('erase').onclick=e=>{eraser=e.currentTarget.dataset.nb==='erase';for(const name of ['pen','erase']){const selected=name===(eraser?'erase':'pen');b(name).className='btn small '+(selected?'primary':'ghost');b(name).setAttribute('aria-pressed',String(selected))}};
  b('undo').onclick=()=>{if(!sheet)return;finish();if(sheet.pages[page].length)redo.push(sheet.pages[page].pop());paint();persist()};
  b('redo').onclick=()=>{if(!sheet||!redo.length)return;finish();sheet.pages[page].push(redo.pop());paint();persist()};
  b('clear').onclick=()=>{if(sheet&&confirm('Limpar somente esta folha?')){finish();sheet.pages[page]=[];redo=[];paint();persist()}};
  b('prev').onclick=()=>{finish();if(page>0){page--;redo=[];paint()}};
  b('next').onclick=()=>{finish();if(sheet&&page<sheet.pages.length-1){page++;redo=[];paint()}};
  b('add-page').onclick=()=>{if(!sheet||sheet.pages.length>=MAX_PAGES)return;finish();sheet.pages.push([]);page=sheet.pages.length-1;redo=[];paint();persist()};
  b('expand').onclick=()=>{this.classList.toggle('notebook-expanded');b('expand').textContent=this.classList.contains('notebook-expanded')?'Tamanho normal':'Tela maior'};
  b('save').onclick=async()=>{finish();clearTimeout(saveTimer);await session.sync();refresh()};
  b('export').onclick=()=>{if(sheet){finish();downloadPage(info,canvas,page)}};
  for(const [name,choice] of [['keep-local','local'],['use-cloud','remote']])b(name).onclick=async()=>{if(!confirm('Usar a versão '+(choice==='local'?'deste dispositivo':'da nuvem')+'? A outra será guardada como recuperação neste navegador.'))return;finish();await session.sync(choice);refresh()};
  b('recovery').onclick=async()=>{const copy=await session.recovery();if(!copy)return;const blob=new Blob([JSON.stringify(copy.sheet)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='efomm-recuperacao-'+info.key+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  if(info.canCorrect){
   const feedback=b('feedback');feedback.oninput=()=>{if(!sheet)return;sheet.feedback=feedback.value;persist()};
   b('save-feedback').onclick=()=>{if(sheet){sheet.feedback=feedback.value;persist()}};
   b('correct').onclick=()=>{
    if(!sheet)return;finish();if(!sheet.pages[page].length){alert('Escreva sua resolução nesta folha antes de pedir a correção.');return}
    downloadPage(info,canvas,page);
    const prompt=correctionPrompt(info);const d=document.createElement('dialog');d.className='card notebook-dialog';d.innerHTML='<h3>Envie a imagem para o ChatGPT</h3><p>A imagem da folha foi preparada para baixar. Anexe-a à conversa com o texto abaixo; para outras folhas, use Baixar PNG. Nenhuma imagem é enviada automaticamente.</p><textarea rows="10" aria-label="Pedido de correção"></textarea><div class="row space"><button type="button" class="btn primary" data-copy>Copiar pedido e abrir ChatGPT</button><button type="button" class="btn ghost" data-close>Fechar</button></div><p class="tiny muted" role="status"></p>';
    const text=d.querySelector('textarea');text.value=prompt;d.querySelector('[data-copy]').onclick=()=>{const task=navigator.clipboard?.writeText(text.value);window.open('https://chatgpt.com/','_blank','noopener,noreferrer');if(task)task.then(()=>d.querySelector('[role=status]').textContent='Pedido copiado. Cole-o no ChatGPT e anexe o PNG.').catch(()=>{text.focus();text.select()});else{text.focus();text.select()}};d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal()
   };
  }
  const unsubscribe=session.subscribe(()=>{if(controllerAlive)setStatus()});
  session.load().then(()=>{if(!controllerAlive)return;refresh();session.sync().then(refresh)});
  this._dispose=()=>{finish();controllerAlive=false;unsubscribe();clearTimeout(saveTimer);session.sync()};
 }
 disconnectedCallback(){this._dispose?.();this._active=false}
}
if(typeof customElements!=='undefined'&&!customElements.get('efomm-notebook'))customElements.define('efomm-notebook',NotebookElement);
if(typeof document!=='undefined')document.addEventListener?.('click',e=>{
 const button=e.target.closest?.('[data-notebook-open]');if(!button)return;
 let info;try{info=JSON.parse(decodeURIComponent(button.dataset.notebookOpen))}catch{return}
 const d=document.createElement('dialog');d.className='card notebook-dialog';d.innerHTML='<div class="between"><h2>Minha resolução</h2><button type="button" class="btn ghost" data-close>Fechar</button></div><p>'+safe(info.question)+'</p>'+notebookMarkup(info);
 d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal()
});