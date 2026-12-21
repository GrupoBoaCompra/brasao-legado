
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
addEventListener('scroll',()=>{const h=document.documentElement;$('#progress').style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%'},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
$$('.card,.price-card,.step,.stat,.compare-wrap,.cta-band,details.faq-item').forEach(el=>{el.classList.add('reveal');io.observe(el)});
// busca + filtros da galeria
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let filter='todos';
function applyFilter(){
  const q=norm($('#busca')?.value||''); let visible=0;
  $$('.gallery-card').forEach(card=>{
    const okType=filter==='todos'||card.dataset.type===filter;
    const okQ=!q||norm(card.dataset.search).includes(q);
    const show=okType&&okQ; card.classList.toggle('hidden-card',!show); if(show)visible++;
  });
  const c=$('#count'); if(c)c.textContent=visible?visible+' brasão(ões) na galeria — clica pra ver cor e PB':'';
  $('#empty')?.classList.toggle('show',visible===0 && $$('.gallery-card').length>0);
}
$('#busca')?.addEventListener('input',applyFilter);
$$('.chip').forEach(ch=>ch.addEventListener('click',()=>{$$('.chip').forEach(x=>x.classList.remove('active'));ch.classList.add('active');filter=ch.dataset.filter;applyFilter()}));
applyFilter();
// FAQ: fecha os outros (acordeão)
$$('details.faq-item').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('details.faq-item').forEach(o=>{if(o!==d)o.open=false})}));
// comparador PB x cor
$$('.compare input[type=range]').forEach(r=>{const box=r.closest('.compare');const set=()=>box.style.setProperty('--pos',r.value+'%');r.addEventListener('input',set);set()});
// modal de preview
const dlg=$('#preview');
$$('[data-preview]').forEach(btn=>btn.addEventListener('click',async()=>{
  const d=btn.dataset; $('#m-title').textContent=d.title; $('#m-desc').textContent=d.desc;
  $('#m-link').href=d.link; const img=$('#m-img'); img.src=d.cor; img.alt='Brasão '+d.title;
  $$('.toggle button').forEach(b=>{b.classList.toggle('active',b.dataset.mode==='cor');b.onclick=()=>{$$('.toggle button').forEach(x=>x.classList.remove('active'));b.classList.add('active');img.src=b.dataset.mode==='cor'?d.cor:d.pb}});
  dlg.showModal();
}));
$('#m-close')?.addEventListener('click',()=>dlg.close());
// barra fixa não cobre formulário/gerador
(()=>{const barra=$('.sticky-cta');if(!barra||!('IntersectionObserver'in window))return;
 const alvos=$$('form,#montar,.checkout-grid,#p-palco');if(!alvos.length)return;
 const vis=new Set();const obs=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));barra.classList.toggle('oculta',vis.size>0)},{threshold:.12});
 alvos.forEach(el=>obs.observe(el));})();
dlg?.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
