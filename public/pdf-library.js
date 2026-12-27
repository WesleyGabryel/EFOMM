import {PDF_CATALOG,PDF_SEALED} from './pdf-catalog.js';

export const PDF_LEVELS=['Zero absoluto','Fundamentos','Intermediário','EFOMM · provas e revisão','Aprofundamento militar','Repertório complementar'];
const SUBJECTS={mat:'Matemática',fis:'Física',por:'Português',eng:'Inglês',exmf:'Simulados · Matemática e Física',expe:'Simulados · Português e Inglês',exam:'Provas e simulados',hist:'História (extra)',geo:'Geografia (extra)'};
const priority=['mat','fis','por','eng','exmf','expe','exam','hist','geo'];
const STORAGE='efomm-pdf-access-v1';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const bytes=x=>Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const display=x=>x.name.replace(/^Cópia de /i,'').replace(/\.pdf$/i,'').replace(/\(\d+\)\s*$/,'').replace(/[_+]/g,' ').trim();
const order=(a,b)=>a.level-b.level||priority.indexOf(a.subject)-priority.indexOf(b.subject)||display(a).localeCompare(display(b),'pt-BR',{numeric:true});
export function selectPDFs({topic='',mode='full',subject='all',level='all',search=''}={}){
 const terms=normalize(search).trim().split(/\s+/).filter(Boolean);
 return PDF_CATALOG.filter(p=>(!topic||p.topics.includes(topic))&&
  (mode!=='exams'||['exam','exmf','expe'].includes(p.subject)||p.type.includes('Prova'))&&
  (subject==='all'||p.subject===subject)&&(level==='all'||p.level===Number(level))&&
  terms.every(t=>normalize([p.name,SUBJECTS[p.subject],PDF_LEVELS[p.level],p.type,p.note].join(' ')).includes(t))).sort(order);
}
export async function decryptPDFLinks(code){
 if(!/^[A-Za-z0-9_-]{43}$/.test(code))throw Error('Código de ativação inválido.');
 const key=await crypto.subtle.importKey('raw',bytes(code),{name:'AES-GCM'},false,['decrypt']);
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(PDF_SEALED.iv),additionalData:new TextEncoder().encode('EFOMM-private-pdfs-v1')},key,bytes(PDF_SEALED.cipher));
 const data=JSON.parse(new TextDecoder().decode(clear));
 if(Object.keys(data).length!==PDF_CATALOG.length||!PDF_CATALOG.every(p=>/^libfile_[\w-]+$/.test(data[p.id])))throw Error('Acervo incompatível.');
 return data;
}
let links={},status='',pending=false;
function announce(){if(typeof document!=='undefined')document.dispatchEvent(new Event('efomm-pdf-access'))}
function getStoredCode(){try{return localStorage.getItem(STORAGE)||''}catch{return ''}}
async function activate(code,remember=true){
 if(!code)return;
 pending=true;status='Ativando referências privadas…';announce();
 try{
  const data=await decryptPDFLinks(code);links=data;status='Acervo ativo neste navegador.';
  if(remember){try{localStorage.setItem(STORAGE,code)}catch{status='Acervo ativo nesta sessão. Seu navegador bloqueou o armazenamento.'}}
 }catch{status='Não foi possível ativar. Abra novamente o link privado ou confira o código.'}
 finally{pending=false;announce()}
}
function disconnect(){links={};status='Acervo desvinculado neste navegador.';try{localStorage.removeItem(STORAGE)}catch{}announce()}
function handleHash(){
 const p=new URLSearchParams(location.hash.slice(1));
 const code=p.get('acervo');
 if(code){try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}void activate(code)}
 else if(getStoredCode()&&!Object.keys(links).length)void activate(getStoredCode(),false);
}
const linkFor=id=>links[id]?'https://chatgpt.com/library?file_id='+encodeURIComponent(links[id])+'&account_id=personal':'';
const sizeLabel=b=>b>=1048576?(b/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MB':Math.max(1,Math.round(b/1024))+' KB';
const styles=`
efomm-pdf-library{display:block;min-width:0}
efomm-pdf-library .pdf-shell{overflow:hidden}
efomm-pdf-library .pdf-banner{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px}
efomm-pdf-library .pdf-banner h2{margin:0 0 6px}
efomm-pdf-library .pdf-banner p{margin:0;max-width:68ch}
efomm-pdf-library .pdf-filters{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr);gap:10px;margin:14px 0}
efomm-pdf-library .pdf-filters label{min-width:0}
efomm-pdf-library .pdf-filters input,efomm-pdf-library .pdf-filters select{width:100%;min-width:0}
efomm-pdf-library .pdf-list{display:grid;gap:9px}
efomm-pdf-library .pdf-item{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:10px;align-items:start;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
efomm-pdf-library .pdf-doc{display:flex;align-items:center;justify-content:center;width:42px;height:48px;border-radius:10px;background:#eff4ff;color:#1d52a5;font-weight:800;font-size:11px;letter-spacing:.04em}
efomm-pdf-library .pdf-item h3{font-size:1rem;line-height:1.35;margin:3px 0;overflow-wrap:anywhere}
efomm-pdf-library .pdf-item small{display:block;overflow-wrap:anywhere}
efomm-pdf-library .pdf-item p{margin:5px 0;line-height:1.4}
efomm-pdf-library .pdf-meta{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:2px}
efomm-pdf-library .pdf-help{margin:10px 0}
efomm-pdf-library .pdf-help input{max-width:100%;width:350px}
efomm-pdf-library .pdf-count{margin:8px 0 12px}
efomm-pdf-library .pdf-pages{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:12px}
efomm-pdf-library .pdf-locked{white-space:normal}
@media(max-width:650px){efomm-pdf-library .pdf-filters{grid-template-columns:1fr}efomm-pdf-library .pdf-item{grid-template-columns:32px minmax(0,1fr)}efomm-pdf-library .pdf-doc{width:32px;height:40px;font-size:10px}efomm-pdf-library .pdf-item>.pdf-cta{grid-column:2;justify-self:start}}
`;
function installStyles(){if(document.getElementById('efomm-pdf-styles'))return;const s=document.createElement('style');s.id='efomm-pdf-styles';s.textContent=styles;document.head.append(s)}
function option(v,l){return '<option value="'+esc(v)+'">'+esc(l)+'</option>'}
function card(p){
 const url=linkFor(p.id);
 return '<article class="pdf-item"><span class="pdf-doc" aria-hidden="true">PDF</span><div><div class="pdf-meta"><span class="pill">'+esc(PDF_LEVELS[p.level])+'</span><span class="pill">'+esc(p.type)+'</span></div><h3>'+esc(display(p))+'</h3><small class="muted">'+esc(SUBJECTS[p.subject])+' · '+esc(sizeLabel(p.bytes))+'</small>'+(p.note?'<p class="muted">'+esc(p.note)+'</p>':'')+(p.related.length?'<small class="muted">Versão relacionada preservada no acervo.</small>':'')+'<small class="muted">'+esc(p.name)+'</small></div><div class="pdf-cta"><button class="btn small ghost" data-pad="'+esc(p.id)+'" data-desc="'+esc(p.name)+'">✎ Rascunho</button>'+(url?'<a class="btn small primary" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">Abrir PDF ↗</a>':'<span class="pill pdf-locked">Aguardando ativação</span>')+'</div></article>';
}
if(typeof HTMLElement!=='undefined'&&typeof customElements!=='undefined'){
 class PDFLibrary extends HTMLElement{
  constructor(){super();this.subject='all';this.level='all';this.search='';this.page=0;this.expanded=false;this.refresh=()=>this.renderAccess()}
  connectedCallback(){
   installStyles();this.topic=this.getAttribute('topic')||'';this.mode=this.getAttribute('mode')||'full';
   const total=selectPDFs({topic:this.topic,mode:this.mode}).length; if(!total){this.hidden=true;return}
   const compact=!!this.topic;
   this.innerHTML='<section class="card pdf-shell '+(compact?'':'section')+'"><div class="pdf-banner"><div><h2>'+ (compact?'PDFs recomendados nesta aula':this.mode==='exams'?'Provas e simulados do seu acervo':'Meu acervo de PDFs')+'</h2><p class="muted">'+(compact?'Use a teoria correspondente, depois resolva as questões.':this.mode==='exams'?'Materiais de prova para depois dos fundamentos. Gabaritos ficam separados.': '102 arquivos, do zero ao aprofundamento. As versões relacionadas foram preservadas.')+'</p></div><span class="pill good">'+total+' PDFs</span></div><div class="pdf-access"></div>'+
   (compact?'':'<div class="pdf-filters"><label><span class="label">Buscar material</span><input type="search" class="pdf-search" placeholder="Ex.: cinemática, aritmética, 2018"></label><label><span class="label">Matéria</span><select class="pdf-sub">'+option('all','Todas')+priority.filter(s=>selectPDFs({mode:this.mode,subject:s}).length).map(s=>option(s,SUBJECTS[s])).join('')+'</select></label><label><span class="label">Nível</span><select class="pdf-level">'+option('all','Todos')+PDF_LEVELS.map((l,i)=>option(i,l)).join('')+'</select></label></div>')+'<p class="muted pdf-count" role="status"></p><div class="pdf-list"></div><div class="pdf-pages"></div></section>';
   this.querySelector('.pdf-search')?.addEventListener('input',e=>{this.search=e.target.value;this.page=0;this.renderList()});
   this.querySelector('.pdf-sub')?.addEventListener('change',e=>{this.subject=e.target.value;this.page=0;this.renderList()});
   this.querySelector('.pdf-level')?.addEventListener('change',e=>{this.level=e.target.value;this.page=0;this.renderList()});
   document.addEventListener('efomm-pdf-access',this.refresh);this.renderAccess();
  }
  disconnectedCallback(){document.removeEventListener('efomm-pdf-access',this.refresh)}
  renderAccess(){
   const node=this.querySelector('.pdf-access');if(!node)return;
   const active=Object.keys(links).length===PDF_CATALOG.length;
   if(active){node.innerHTML='<div class="callout"><strong>✓ Acervo privado ativado.</strong> Os originais abrem na sua Biblioteca do ChatGPT. Entre na mesma conta para ler. '+(this.topic?'':'<button type="button" class="btn small ghost pdf-disconnect">Desvincular neste navegador</button>')+'</div>';node.querySelector('.pdf-disconnect')?.addEventListener('click',()=>{disconnect()})}
   else {node.innerHTML='<div class="callout"><strong>Ative seus PDFs.</strong> Abra o link privado de ativação que recebeu no ChatGPT. Os arquivos não estão publicados no GitHub.'+(this.topic?'':'<details class="pdf-help"><summary>Já tenho o código de ativação</summary><div class="row space"><input class="pdf-key" type="password" autocomplete="off" placeholder="Código privado" aria-label="Código privado de ativação"><button type="button" class="btn small primary pdf-activate" '+(pending?'disabled':'')+'>Ativar</button></div></details>')+(status?'<p class="muted" role="status">'+esc(status)+'</p>':'')+'</div>';node.querySelector('.pdf-activate')?.addEventListener('click',()=>{void activate(node.querySelector('.pdf-key').value.trim())})}
   this.renderList();
  }
  renderList(){
   const all=selectPDFs({topic:this.topic,mode:this.mode,subject:this.subject,level:this.level,search:this.search});
   const max=this.topic?(this.expanded?all.length:4):12,last=Math.max(0,Math.ceil(all.length/Math.max(1,max))-1);
   this.page=Math.min(this.page,last);const from=this.page*Math.max(1,max),part=all.slice(from,from+max);
   this.querySelector('.pdf-list').innerHTML=part.length?part.map(card).join(''):'<div class="empty">Nenhum PDF neste filtro.</div>';
   this.querySelector('.pdf-count').textContent=all.length?(from+1)+'–'+(from+part.length)+' de '+all.length+' materiais':'0 materiais';
   const nav=this.querySelector('.pdf-pages');
   if(this.topic){nav.innerHTML=all.length>4?'<button type="button" class="btn small ghost pdf-more">'+(this.expanded?'Mostrar menos':'Ver todos os '+all.length+' PDFs desta aula')+'</button>':'';nav.querySelector('.pdf-more')?.addEventListener('click',()=>{this.expanded=!this.expanded;this.renderList()})}
   else{nav.innerHTML=last?'<button type="button" class="btn small ghost pdf-prev" '+(this.page===0?'disabled':'')+'>Anterior</button><small>Página '+(this.page+1)+' de '+(last+1)+'</small><button type="button" class="btn small ghost pdf-next" '+(this.page===last?'disabled':'')+'>Próxima</button>':'';nav.querySelector('.pdf-prev')?.addEventListener('click',()=>{this.page--;this.renderList()});nav.querySelector('.pdf-next')?.addEventListener('click',()=>{this.page++;this.renderList()})}
  }
 }
 if(!customElements.get('efomm-pdf-library'))customElements.define('efomm-pdf-library',PDFLibrary);
 handleHash();window.addEventListener('hashchange',handleHash);
}

