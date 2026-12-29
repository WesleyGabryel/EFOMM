/* Rumo à EFOMM — motion scrub reversível, sem dependências e sem interceptar a roda. */
(() => {
  'use strict';
  const app=document.querySelector('#app');
  if(!app)return;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
  let content=null,topbar=null,hero=null,targets=[],frame=0,dirty=true,enabled=!preference.matches;
  let scrollActive=false;
  function reset(){
    for(const el of targets){
      el.classList.remove('efomm-scroll-piece');
      for(const name of ['--ef-x','--ef-y','--ef-scale','--ef-opacity'])el.style.removeProperty(name);
    }
    if(hero)for(const name of ['--ef-hero-offset','--ef-hero-zoom','--ef-hero-side'])hero.style.removeProperty(name);
    if(topbar)topbar.style.removeProperty('--ef-reading');
    targets=[];content=null;hero=null;topbar=null;
  }
  function collect(){
    reset();
    if(!enabled)return;
    content=app.querySelector('.layout .content');
    topbar=app.querySelector('.layout .topbar');
    hero=content?.querySelector(':scope > .hero')||null;
    if(!content)return;
    const pieces=new Set();
    const add=el=>{
      if(!el||el.matches('.hero,.preview-notice,.callout,.tabs,.table-wrap,dialog,form')||el.closest('dialog'))return;
      if(el.matches('.card,.stat,.page-heading,.character-card,.topic-card,.source-card,.subject-row,.level-card'))pieces.add(el);
    };
    for(const child of content.children){
      add(child);
      if(child.matches('.grid,.section:not(.card),.stack')){
        for(const item of child.children)add(item);
      }
    }
    // Cards de cada dia da semana: animar os blocos, não os controles da tabela.
    for(const el of content.querySelectorAll('.card > .grid.grid-2 > .card')) {
      const parent=[...pieces].find(x=>x.contains(el));
      if(parent&&parent.offsetHeight>innerHeight*.85)pieces.delete(parent);
      if(![...pieces].some(x=>x.contains(el)))add(el);
    }
    targets=[...pieces];
    targets.forEach(el=>el.classList.add('efomm-scroll-piece'));
  }
  function draw(){
    frame=0;
    if(dirty){dirty=false;collect();}
    if(!enabled||!content)return;
    const h=innerHeight,y=scrollY;
    if(topbar)topbar.style.setProperty('--ef-reading',String(clamp(y/Math.max(1,document.documentElement.scrollHeight-h))));
    if(!scrollActive)return;
    if(hero){
      const r=hero.getBoundingClientRect();
      const p=clamp((y)/(hero.offsetHeight+h*.35));
      hero.style.setProperty('--ef-hero-offset',`${p*80}px`);
      hero.style.setProperty('--ef-hero-zoom',String(1+p*.12));
      hero.style.setProperty('--ef-hero-side',`${-p*14}px`);
    }
    // Read first; then write. offsetTop of transformed elements stays stable.
    const updates=[];
    for(let i=0;i<targets.length;i++){
      const el=targets[i];
      const rect=el.getBoundingClientRect();
      const previousY=parseFloat(el.style.getPropertyValue('--ef-y'))||0;
      const naturalTop=rect.top-(el.matches(':focus-within')?0:previousY);
      const t=ease((h-naturalTop)/(Math.min(h*.38,300)));
      const remaining=1-t;
      const shift=(innerWidth<760?14:30)*(i%2===0?-1:1);
      // Long study panels stay fully readable; large movement belongs to compact cards.
      const big=el.offsetHeight>h*.9;
      const x=big?0:remaining*shift;
      const offset=remaining*(big?25:76);
      const scale=1-remaining*(big?.015:.055);
      const opacity=.42+t*.58;
      updates.push([el,x,offset,scale,opacity]);
    }
    for(const [el,x,offset,s,o] of updates){
      el.style.setProperty('--ef-x',`${x.toFixed(2)}px`);
      el.style.setProperty('--ef-y',`${offset.toFixed(2)}px`);
      el.style.setProperty('--ef-scale',s.toFixed(4));
      el.style.setProperty('--ef-opacity',o.toFixed(3));
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
  function onScroll(){scrollActive=true;schedule()}
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{dirty=true;schedule()},{passive:true});
  // O app re-renderiza a interface inteira ao mudar de rota. Não alteramos app.js,
  // as sessões, os horários, o plano, o Firebase ou o armazenamento.
  new MutationObserver(()=>{dirty=true;scrollActive=scrollY>0;schedule()}).observe(app,{childList:true});
  preference.addEventListener('change',()=>{enabled=!preference.matches;dirty=true;scrollActive=scrollY>0;schedule()});
  schedule();
})();
