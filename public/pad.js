export function openPad(key,title){
 const d=document.createElement('dialog')
 d.style.cssText='width:min(96vw,950px);max-width:98vw;max-height:96dvh;padding:14px;background:var(--panel);color:var(--text);border:1px solid var(--line);border-radius:18px;overscroll-behavior:contain'
 d.innerHTML=`<div class="between"><strong>Caderno de cálculo</strong><button class="btn ghost" id="closePad">Fechar</button></div>
 <p style="max-height:17dvh;overflow:auto;white-space:pre-wrap"></p>
 <div class="row" style="flex-wrap:wrap;margin:10px 0">
 <button class="btn primary" id="ink">Caneta</button><button class="btn ghost" id="rub">Borracha</button>
 <input type="color" aria-label="Cor da tinta" value="#134579" style="width:46px;height:40px">
 <select aria-label="Traço" style="width:auto"><option value="3">Fino</option><option value="6">Médio</option><option value="10">Grosso</option></select>
 <button class="btn ghost" id="back">Desfazer</button><button class="btn ghost" id="forward">Refazer</button>
 <button class="btn ghost" id="wipe">Limpar</button><button class="btn ghost" id="exportPad">Salvar PNG</button></div>
 <div style="overflow:auto;max-height:55dvh;padding:0 5%;background:#bed2da"><canvas aria-label="Escreva com caneta, dedo ou mouse" width="1200" height="1600" style="display:block;touch-action:none;user-select:none;width:100%;height:auto;background:white radial-gradient(#bed2da 1px,transparent 1px) 0 0/18px 18px"></canvas></div>
 <small role="status">Rascunho local · role pelas margens</small>`
 const $=s=>d.querySelector(s),c=$('canvas'),g=c.getContext('2d'),id='efomm.pad.1.'+key
 $('p').textContent=title
 let strokes=[],future=[],rub=false,active=null
 try{strokes=JSON.parse(localStorage.getItem(id)||'[]')}catch{}
 function save(){
  try{localStorage.setItem(id,JSON.stringify(strokes));$('small').textContent='Salvo neste navegador · role pelas margens'}
  catch{$('small').textContent='Sem espaço para salvar. Baixe o PNG antes de fechar.'}
 }
 function draw({points,color,width}){
  g.globalCompositeOperation=color?'source-over':'destination-out'
  g.lineWidth=width;g.strokeStyle=color||'black';g.lineJoin=g.lineCap='round'
  g.beginPath();g.moveTo(...points[0]);for(let p of points)g.lineTo(...p);g.stroke()
 }
 function paint(){g.clearRect(0,0,c.width,c.height);strokes.forEach(draw)}
 function pos(e){let r=c.getBoundingClientRect();return [Math.round((e.clientX-r.left)*c.width/r.width),Math.round((e.clientY-r.top)*c.height/r.height)]}
 c.onpointerdown=e=>{
  if(active!==null||e.button!==0)return
  c.setPointerCapture(e.pointerId);active=e.pointerId;future=[]
  strokes.push({points:[pos(e)],color:rub?null:$('input').value,width:rub?48:+$('select').value})
  c.onpointermove(e)
 }
 c.onpointermove=e=>{
  if(active!==e.pointerId)return
  let s=strokes.at(-1);s.points.push(pos(e));draw({...s,points:s.points.slice(-2)})
 }
 c.onpointercancel=c.onlostpointercapture=c.onpointerup=e=>{if(active===e.pointerId){active=null;save()}}
 $('#ink').onclick=$('#rub').onclick=e=>{
  rub=e.target.id==='rub';$('#ink').className='btn '+(rub?'ghost':'primary');$('#rub').className='btn '+(rub?'primary':'ghost')
 }
 $('#back').onclick=()=>{if(strokes.length)future.push(strokes.pop());paint();save()}
 $('#forward').onclick=()=>{if(future.length)strokes.push(future.pop());paint();save()}
 $('#wipe').onclick=()=>{if(confirm('Limpar este rascunho?')){strokes=[];future=[];paint();save()}}
 $('#exportPad').onclick=()=>{
  let out=document.createElement('canvas');out.width=c.width;out.height=c.height
  let ctx=out.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(c,0,0)
  let a=document.createElement('a');a.href=out.toDataURL();a.download='calculo-'+key+'.png';a.click()
 }
 $('#closePad').onclick=()=>d.close();d.onclose=()=>d.remove()
 document.body.append(d);paint();d.showModal()
}
if(typeof document!=='undefined')document.addEventListener?.('click',e=>{
 const b=e.target.closest?.('[data-pad]')
 if(b)openPad(b.dataset.pad,b.dataset.desc)
})
