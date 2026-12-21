
/* Brasão Legado — gerador heráldico determinístico (sobrenomes + cor) */
(function(){
'use strict';
const PALETAS=[
 {nome:'Bordô',p:'#5e1a22',s:'#142447',ouro:'#c9a45c',claro:'#f1e7d0',escuro:'#241016'},
 {nome:'Verde inglês',p:'#14382a',s:'#5e1a22',ouro:'#c9a45c',claro:'#f1e7d0',escuro:'#0c2118'},
 {nome:'Azul marinho',p:'#142447',s:'#5e1a22',ouro:'#c9a45c',claro:'#f1e7d0',escuro:'#0b1428'},
 {nome:'Ébano',p:'#1d1915',s:'#4a2027',ouro:'#c9a45c',claro:'#efe6d2',escuro:'#100d0a'},
 {nome:'Preto e branco',p:'#161616',s:'#f4f1e8',ouro:'#3a3a3a',claro:'#f4f1e8',escuro:'#000000',pb:true}
];
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z ]/g,'').trim();
function hash(s){let h=2166136261;for(const c of norm(s)||'familia'){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---- símbolos desenhados (caixa 0..100), f=cor principal g=ouro d=detalhe l=claro ---- */
function estrela8(cx,cy,r,ri){let p='';for(let i=0;i<16;i++){const a=Math.PI*i/8-Math.PI/2,rad=i%2?ri:r;p+=(i?'L':'M')+(cx+rad*Math.cos(a)).toFixed(1)+' '+(cy+rad*Math.sin(a)).toFixed(1)}return p+'Z'}
const SIMBOLOS={
 arvore:{nome:'árvore com raízes',svg:(f,g,d)=>`
  <path d="M50 88 C48 72 47 60 44 48 M50 88 C52 72 54 62 58 50 M50 88 L50 58" stroke="${g}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M50 88 C42 92 34 94 26 96 M50 88 C46 94 42 97 36 99 M50 88 C54 94 58 97 64 99 M50 88 C58 92 66 94 74 96" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <g fill="${g}" stroke="${d}" stroke-width="2.4">
   <circle cx="50" cy="28" r="21"/><circle cx="29" cy="40" r="15"/><circle cx="71" cy="40" r="15"/><circle cx="38" cy="15" r="13"/><circle cx="62" cy="14" r="13"/><circle cx="50" cy="44" r="15"/></g>
  <g fill="${f}"><circle cx="38" cy="28" r="3.4"/><circle cx="55" cy="20" r="3.4"/><circle cx="66" cy="38" r="3.4"/><circle cx="46" cy="40" r="3.4"/><circle cx="28" cy="44" r="3"/></g>
  <path d="M34 30 q6-7 13-5 M54 12 q7 1 10 7" stroke="${g}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`},
 torre:{nome:'torre',svg:(f,g,d,l)=>`
  <path d="M50 4 L50 20 M50 5 L68 10 L50 16" stroke="${d}" stroke-width="3" fill="${g}"/>
  <path d="M28 96 L32 34 L68 34 L72 96 Z" fill="${f}" stroke="${d}" stroke-width="3"/>
  <path d="M26 34 v-12 h11 v8 h9 v-8 h10 v8 h9 v-8 h11 v12 Z" fill="${f}" stroke="${d}" stroke-width="3"/>
  <path d="M34 52 h32 M33 70 h34" stroke="${g}" stroke-width="2.4"/>
  <path d="M43 96 V78 a7 8 0 0 1 14 0 V96 Z" fill="${d}"/><rect x="45" y="42" width="10" height="14" rx="5" fill="${l}" stroke="${d}" stroke-width="2.4"/>
  <circle cx="50" cy="64" r="3" fill="${g}"/>`},
 ancora:{nome:'âncora',svg:(f,g,d)=>`
  <circle cx="50" cy="14" r="8" fill="none" stroke="${f}" stroke-width="6"/>
  <path d="M50 22 V86 M28 36 H72" stroke="${f}" stroke-width="7" stroke-linecap="round"/>
  <path d="M18 58 C20 80 34 92 50 92 C66 92 80 80 82 58" fill="none" stroke="${f}" stroke-width="7" stroke-linecap="round"/>
  <path d="M18 58 L8 66 L22 72 Z M82 58 L92 66 L78 72 Z" fill="${g}" stroke="${d}" stroke-width="2"/>
  <path d="M34 28 C44 36 58 34 68 26" stroke="${g}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <circle cx="28" cy="36" r="4" fill="${g}"/><circle cx="72" cy="36" r="4" fill="${g}"/>`},
 lis:{nome:'flor-de-lis',svg:(f,g,d)=>`
  <path d="M50 4 C60 20 62 34 50 48 C38 34 40 20 50 4Z" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <path d="M22 30 C36 34 44 44 44 58 C30 56 20 46 22 30Z M78 30 C64 34 56 44 56 58 C70 56 80 46 78 30Z" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <path d="M30 62 C40 56 60 56 70 62 L66 72 C56 67 44 67 34 72Z" fill="${g}" stroke="${d}" stroke-width="2.4"/>
  <path d="M44 72 h12 l-3 16 h-6Z M38 92 h24 l-5 6 H43Z" fill="${f}" stroke="${d}" stroke-width="2.4"/>
  <path d="M50 16 V40" stroke="${g}" stroke-width="3" stroke-linecap="round"/>`},
 estrela:{nome:'estrela de oito pontas',svg:(f,g,d)=>`
  <path d="${estrela8(50,50,46,17)}" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <path d="${estrela8(50,50,30,11)}" fill="${g}"/>
  <circle cx="50" cy="50" r="9" fill="${f}" stroke="${d}" stroke-width="2.4"/><circle cx="50" cy="50" r="3.4" fill="${g}"/>`},
 leao:{nome:'leão',svg:(f,g,d,l)=>{let mane='';for(let i=0;i<24;i++){const a=Math.PI*i/12,r=i%2?34:46;mane+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)}
  return `<path d="${mane}Z" fill="${g}" stroke="${d}" stroke-width="2.6"/>
  <circle cx="50" cy="52" r="27" fill="${g}" stroke="${d}" stroke-width="2.6"/><ellipse cx="50" cy="64" rx="14" ry="10" fill="${l}"/>
  <path d="M31 34 a7 7 0 1 1 8-8 M69 34 a7 7 0 1 0-8-8" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <circle cx="41" cy="48" r="3.2" fill="${d}"/><circle cx="59" cy="48" r="3.2" fill="${d}"/>
  <path d="M44 60 h12 l-6 7Z" fill="${d}"/><path d="M50 67 v6 M50 73 q-7 6-13 1 M50 73 q7 6 13 1" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M28 56 h14 M30 64 l12-3 M72 56 H58 M70 64 l-12-3" stroke="${d}" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`}},
 aguia:{nome:'águia',svg:(f,g,d,l)=>`
  <path d="M46 52 C30 34 14 22 2 20 C8 34 10 44 8 56 C16 50 24 52 30 58 C24 62 20 68 18 76 C30 72 40 64 46 56Z" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <path d="M54 52 C70 34 86 22 98 20 C92 34 90 44 92 56 C84 50 76 52 70 58 C76 62 80 68 82 76 C70 72 60 64 54 56Z" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <path d="M14 30 C24 40 34 48 44 54 M86 30 C76 40 66 48 56 54" stroke="${g}" stroke-width="2.6" fill="none"/>
  <path d="M50 38 C59 48 61 64 56 80 L50 94 L44 80 C39 64 41 48 50 38Z" fill="${g}" stroke="${d}" stroke-width="2.6"/>
  <path d="M44 56 q6 5 12 0 M44 66 q6 5 12 0" stroke="${d}" stroke-width="2.4" fill="none"/>
  <circle cx="50" cy="30" r="11" fill="${l}" stroke="${d}" stroke-width="2.6"/>
  <path d="M59 27 L73 33 L59 39 C63 35 63 31 59 27Z" fill="${g}" stroke="${d}" stroke-width="2.2"/><circle cx="53" cy="28" r="2.6" fill="${d}"/>
  <path d="M38 92 l-7 8 M50 94 v8 M62 92 l7 8" stroke="${g}" stroke-width="4.4" stroke-linecap="round"/>`},
 chave:{nome:'chave',svg:(f,g,d)=>`
  <circle cx="34" cy="30" r="19" fill="none" stroke="${f}" stroke-width="8"/>
  <circle cx="34" cy="30" r="7" fill="${g}"/>
  <path d="M46 42 L84 84" stroke="${f}" stroke-width="9" stroke-linecap="round"/>
  <path d="M68 68 l14-4 M76 76 l13-3" stroke="${f}" stroke-width="8" stroke-linecap="round"/>
  <path d="M52 48 l8 8" stroke="${g}" stroke-width="4" stroke-linecap="round"/>`},
 ponte:{nome:'ponte sobre o rio',svg:(f,g,d,l)=>`
  <circle cx="50" cy="24" r="13" fill="${g}" stroke="${d}" stroke-width="2.6"/>
  <g stroke="${g}" stroke-width="3.4" stroke-linecap="round"><path d="M50 4v6M28 10l4 5M72 10l-4 5M22 24h7M71 24h7"/></g>
  <path d="M6 58 C30 44 70 44 94 58 L94 68 C70 56 30 56 6 68Z" fill="${f}" stroke="${d}" stroke-width="2.8"/>
  <path d="M18 54 V40 M36 49 V36 M50 47 V34 M64 49 V36 M82 54 V40 M14 42 C36 32 64 32 86 42" stroke="${f}" stroke-width="4" fill="none"/>
  <path d="M28 68 a22 16 0 0 1 44 0" fill="none" stroke="${d}" stroke-width="4"/>
  <path d="M6 84 q11-8 22 0 t22 0 t22 0 t22 0 M16 95 q11-8 22 0 t22 0 t22 0" stroke="${f}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`},
 sol:{nome:'sol nascente',svg:(f,g,d)=>{let rays='';for(let i=0;i<12;i++){const a=Math.PI*i/6,a1=a-.13,a2=a+.13;
  rays+=`<path d="M${(50+30*Math.cos(a1)).toFixed(1)} ${(48+30*Math.sin(a1)).toFixed(1)} L${(50+47*Math.cos(a)).toFixed(1)} ${(48+47*Math.sin(a)).toFixed(1)} L${(50+30*Math.cos(a2)).toFixed(1)} ${(48+30*Math.sin(a2)).toFixed(1)}Z" fill="${g}" stroke="${d}" stroke-width="1.8"/>`}
  return rays+`<circle cx="50" cy="48" r="27" fill="${f}" stroke="${d}" stroke-width="2.8"/>
  <circle cx="41" cy="44" r="3" fill="${g}"/><circle cx="59" cy="44" r="3" fill="${g}"/>
  <path d="M40 56 q10 8 20 0" stroke="${g}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M14 92 q12-8 24 0 t24 0 t24 0" stroke="${f}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`}},
 pomba:{nome:'pomba e chama',svg:(f,g,d,l)=>`
  <path d="M18 70 C14 58 20 46 34 42 C44 30 60 26 72 32 L88 26 L78 38 C84 52 76 68 58 74 C42 79 24 80 18 70Z" fill="${l}" stroke="${d}" stroke-width="2.8"/>
  <path d="M40 52 C36 32 46 14 64 6 C62 26 54 42 44 54Z" fill="${f}" stroke="${d}" stroke-width="2.6"/>
  <path d="M44 44 C50 32 56 22 62 14" stroke="${g}" stroke-width="2.6" fill="none"/>
  <circle cx="72" cy="36" r="2.6" fill="${d}"/>
  <path d="M20 68 L4 82 L18 82 L10 94 L30 82" fill="${f}" stroke="${d}" stroke-width="2.4"/>
  <path d="M52 98 C44 90 46 82 52 74 C58 82 60 90 52 98Z" fill="${g}" stroke="${d}" stroke-width="2.2"/>`},
 bigorna:{nome:'bigorna e forja',svg:(f,g,d)=>`
  <path d="M50 4 C42 15 44 23 50 29 C56 23 58 15 50 4Z M33 12 C28 19 30 25 34 28 C38 24 38 18 33 12Z M67 12 C72 19 70 25 66 28 C62 24 62 18 67 12Z" fill="${g}" stroke="${d}" stroke-width="2"/>
  <path d="M6 42 L38 36 H62 L94 42 L66 54 H58 L62 72 H38 L42 54 H34Z" fill="${f}" stroke="${d}" stroke-width="2.8"/>
  <rect x="34" y="72" width="32" height="9" fill="${g}" stroke="${d}" stroke-width="2.2"/>
  <rect x="24" y="83" width="52" height="10" fill="${f}" stroke="${d}" stroke-width="2.4"/>`},
 roda:{nome:'roda',svg:(f,g,d)=>{let sp='';for(let i=0;i<8;i++){const a=Math.PI*i/4;sp+=`<path d="M50 50 L${(50+36*Math.cos(a)).toFixed(1)} ${(50+36*Math.sin(a)).toFixed(1)}" stroke="${f}" stroke-width="6"/>`}
  return `<circle cx="50" cy="50" r="42" fill="none" stroke="${f}" stroke-width="8"/>${sp}
  <circle cx="50" cy="50" r="13" fill="${g}" stroke="${d}" stroke-width="2.8"/><circle cx="50" cy="50" r="4.6" fill="${d}"/>`}},
 casa:{nome:'casa e telhado',svg:(f,g,d,l)=>`
  <path d="M50 8 L92 42 H78 V90 H22 V42 H8Z" fill="${f}" stroke="${d}" stroke-width="3"/>
  <path d="M50 8 L92 42 H8Z" fill="${g}" stroke="${d}" stroke-width="3"/>
  <rect x="68" y="16" width="10" height="18" fill="${d}"/>
  <path d="M42 90 V64 a8 9 0 0 1 16 0 V90Z" fill="${d}"/>
  <rect x="28" y="54" width="12" height="12" fill="${l}" stroke="${d}" stroke-width="2.4"/><rect x="60" y="54" width="12" height="12" fill="${l}" stroke="${d}" stroke-width="2.4"/>
  <path d="M14 96 h72" stroke="${g}" stroke-width="5" stroke-linecap="round"/>`},
 farol:{nome:'farol e ondas',svg:(f,g,d,l)=>`
  <path d="M50 6 L86 20 L58 30 M50 6 L14 20 L42 30" fill="${g}" opacity=".85"/>
  <rect x="40" y="18" width="20" height="14" fill="${g}" stroke="${d}" stroke-width="2.6"/><path d="M36 18 L50 6 L64 18Z" fill="${d}"/>
  <path d="M40 32 L36 84 H64 L60 32Z" fill="${l}" stroke="${d}" stroke-width="2.8"/>
  <path d="M39 46 L61 46 L62 58 L38 58Z M37 70 L63 70 L64 82 L36 82Z" fill="${f}"/>
  <path d="M6 90 q11-8 22 0 t22 0 t22 0 t22 0" stroke="${f}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`},
 ramo:{nome:'ramo de oliveira',svg:(f,g,d)=>{let lv='';for(let i=0;i<6;i++){const y=82-i*13,x=50+((i%2)?10:-10);
  lv+=`<path d="M50 ${y+8} C${x} ${y} ${x+((i%2)?16:-16)} ${y-8} ${x+((i%2)?20:-20)} ${y-20} C${x+((i%2)?4:-4)} ${y-12} 50 ${y-2} 50 ${y+8}Z" fill="${f}" stroke="${d}" stroke-width="2.2"/>`}
  return `<path d="M50 98 C46 70 54 40 50 8" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round"/>${lv}
  <g fill="${g}" stroke="${d}" stroke-width="1.8"><circle cx="38" cy="66" r="5"/><circle cx="62" cy="52" r="5"/><circle cx="40" cy="38" r="5"/></g>`}}
};
const ORDEM=Object.keys(SIMBOLOS);
const CONHECIDOS={silva:'arvore',santos:'pomba',oliveira:'ramo',souza:'ponte',sousa:'ponte',costa:'farol',pereira:'arvore',almeida:'chave',ferreira:'bigorna',rodrigues:'roda',gomes:'casa',miranda:'torre',rocha:'torre',carvalho:'arvore',ribeiro:'ponte',alves:'lis',monteiro:'leao',mendes:'estrela',freitas:'aguia',barbosa:'sol',pinto:'pomba',cavalcanti:'leao',cardoso:'estrela',teixeira:'casa',moreira:'ramo',correia:'chave',nascimento:'sol',araujo:'torre',fernandes:'aguia',martins:'estrela',lopes:'leao',vieira:'ancora',barros:'ponte',campos:'sol',farias:'lis',sales:'chave',macedo:'arvore',batista:'pomba',fonseca:'farol',moura:'torre',cunha:'casa',pires:'estrela',nogueira:'arvore',moraes:'ponte',morais:'ponte',amaral:'sol',queiroz:'leao',machado:'bigorna',braga:'torre',rezende:'ramo',tavares:'lis',vasconcelos:'aguia',siqueira:'casa',xavier:'chave',peixoto:'ancora',brito:'torre',castro:'torre',dantas:'estrela',figueiredo:'arvore',galvao:'aguia',leite:'casa',marques:'lis',medeiros:'casa',melo:'sol',mello:'sol',neves:'estrela',pacheco:'chave',queiros:'leao',ramos:'ramo',reis:'lis',rosa:'lis',sampaio:'ponte',santana:'pomba',santiago:'estrela',saraiva:'sol',serra:'torre',severo:'leao',simoes:'pomba',soares:'sol',teles:'estrela',torres:'torre',valente:'leao',vargas:'aguia',vasques:'chave',veloso:'aguia',venancio:'pomba',veras:'estrela',viana:'ponte',viegas:'chave',vilaca:'casa',vilela:'casa',wagner:'bigorna',ximenes:'lis',zamboni:'ramo',zanetti:'ramo'};
function simboloDe(nome,evitar){
  const n=norm(nome).split(' ').pop()||'';
  let k=CONHECIDOS[n]||ORDEM[hash(n)%ORDEM.length];
  if(k===evitar)k=ORDEM[(ORDEM.indexOf(k)+4)%ORDEM.length];
  return k;
}
const LEMAS=['RAIZ • HONRA • FUTURO','FÉ • CASA • LEGADO','HONRA • TRABALHO • LEGADO','CASA • RAIZ • FUTURO','FÉ • TRABALHO • FAMÍLIA','LEGADO • HONRA • CASA','RAIZ • FÉ • FUTURO','TRABALHO • CASA • LEGADO'];

function louros(pal,lado){
  let s='';const dir=lado; // -1 esquerda, 1 direita
  for(let i=0;i<9;i++){const t=i/8,a=(215-t*125)*Math.PI/180;
    const x=320+dir*(205-38*Math.sin(t*Math.PI)),y=600-t*330;
    const rot=dir*(-38+t*70);
    s+=`<path d="M0 0 C16 -8 30 -24 34 -46 C16 -42 4 -26 0 0Z" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot.toFixed(0)}) scale(${dir} 1)" fill="${pal.pb?'#2b2b2b':pal.ouro}" stroke="${pal.escuro}" stroke-width="2"/>`;
    s+=`<circle cx="${(x-dir*10).toFixed(0)}" cy="${(y+16).toFixed(0)}" r="5" fill="${pal.pb?'#555':pal.p}" stroke="${pal.escuro}" stroke-width="1.6"/>`;
  }
  return s;
}
function lambrequim(pal,dir){
  const c1=pal.p,c2=pal.pb?'#e8e2d2':pal.ouro;
  return `<g transform="translate(320 0) scale(${dir} 1)">
   <path d="M-38 128 C-120 96 -196 118 -226 182 C-196 188 -176 206 -172 232 C-206 226 -232 248 -238 286 C-204 282 -182 300 -176 330 C-140 300 -128 252 -140 206 C-104 232 -66 224 -44 196 C-58 168 -52 144 -38 128Z" fill="${c1}" stroke="${pal.escuro}" stroke-width="3"/>
   <path d="M-52 150 C-112 128 -168 142 -196 186 C-168 196 -154 216 -152 240 C-178 236 -200 252 -208 278 C-182 272 -164 288 -158 312 C-132 282 -124 240 -134 204 C-104 224 -74 218 -56 196 C-66 176 -64 160 -52 150Z" fill="${c2}" opacity=".45"/>
   <path d="M-70 168 C-112 154 -148 166 -168 196 M-84 214 C-112 228 -132 254 -136 286" stroke="${pal.escuro}" stroke-width="2.4" fill="none" opacity=".55"/>
  </g>`;
}
function elmo(pal){
  const metal=pal.pb?'#cfcfcf':'#c9a45c',sombra=pal.pb?'#8a8a8a':'#8a6d2f';
  return `<g stroke="${pal.escuro}" stroke-width="3">
   <path d="M320 62 C282 62 262 92 264 128 L268 168 L372 168 L376 128 C378 92 358 62 320 62Z" fill="${metal}"/>
   <path d="M320 62 C300 62 286 78 282 104 L282 168 L320 168Z" fill="${sombra}" opacity=".55" stroke="none"/>
   <path d="M276 118 h88 M278 132 h84" stroke="${pal.escuro}" stroke-width="5"/>
   <g fill="${pal.escuro}" stroke="none">${[292,308,324,340].map(x=>`<circle cx="${x}" cy="146" r="3.4"/><circle cx="${x}" cy="158" r="3.4"/>`).join('')}</g>
   <path d="M262 168 h116 l10 22 h-136Z" fill="${metal}"/>
   <path d="M320 62 v-14" stroke="${pal.escuro}" stroke-width="6"/>
  </g>`;
}
function pluma(pal,seed){
  const r=rng(seed);let s='';
  for(let i=-3;i<=3;i++){const x=320+i*17,h=58-Math.abs(i)*7+Math.floor(r()*8);
    s+=`<path d="M${x} 66 C${x-12} ${56-h*.55} ${x-6} ${56-h} ${x+i*4} ${50-h} C${x+10} ${56-h*.6} ${x+10} ${56-h*.3} ${x} 66Z" fill="${i%2?pal.p:(pal.pb?'#444':pal.ouro)}" stroke="${pal.escuro}" stroke-width="2.2"/>`;}
  return s;
}
const ESCALA={torre:1.35,chave:1.25,farol:1.2,casa:1.15,lis:1.15,ancora:1.1};
function carga(k,x,y,esc_,f,g,d,l){esc_*=(ESCALA[k]||1);
  return `<g transform="translate(${x-50*esc_} ${y-50*esc_}) scale(${esc_})">${SIMBOLOS[k].svg(f,g,d,l)}</g>`;
}
function gerar(a,b,corIdx){
  const pal=PALETAS[corIdx]||PALETAS[0];
  const A=(a||'').trim()||'Silva',B=(b||'').trim()||A;
  const kA=simboloDe(A),kB=simboloDe(B,kA);
  const seed=hash(A+' '+B),r=rng(seed);
  const lema=LEMAS[seed%LEMAS.length];
  const ini=((A[0]||'')+(B!==A?(B[0]||''):'')).toUpperCase();
  const ouro=pal.ouro,claro=pal.claro;
  // quartéis: 1/4 primária (símbolo A em claro/ouro), 2/3 clara (símbolo B na primária)
  const ouroCarga=pal.pb?'#9a9a9a':ouro;
  const fA=claro,gA=ouroCarga,dA=pal.escuro,lA=claro;
  const fB=pal.pb?'#161616':claro,gB=pal.pb?'#777':ouroCarga,dB=pal.escuro,lB=pal.pb?'#161616':claro;
  let speck='';for(let i=0;i<260;i++){speck+=`<circle cx="${(90+r()*460).toFixed(0)}" cy="${(30+r()*690).toFixed(0)}" r="${(r()*1.7+.4).toFixed(1)}" fill="${pal.pb?'#000':'#000'}" opacity="${(r()*.16).toFixed(2)}"/>`}
  let hatch='';for(let x=-420;x<460;x+=13)hatch+=`<path d="M${x} 640 L${x+430} 180" stroke="#000" stroke-width="1.1" opacity=".13"/>`;
  const estrelinhas=(cx,cy,c)=>[[-52,-58],[52,-58]].map(([dx,dy])=>`<path d="${estrela8(cx+dx,cy+dy,13,5)}" fill="${c}"/>`).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 760" role="img" aria-label="Brasão gerado para ${esc(A)} e ${esc(B)}">
  <defs>
   <clipPath id="escudo-clip"><path d="M150 196 H490 V400 C490 512 424 584 320 624 C216 584 150 512 150 400Z"/></clipPath>
   <linearGradient id="brilho" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".20"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient>
   <pattern id="pontos" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.2" fill="#000" opacity=".14"/><circle cx="19" cy="19" r="2.2" fill="#fff" opacity=".10"/></pattern>
  </defs>
  ${lambrequim(pal,-1)}${lambrequim(pal,1)}
  ${pluma(pal,seed)}${elmo(pal)}
  <g clip-path="url(#escudo-clip)">
   <rect x="150" y="196" width="170" height="214" fill="${pal.p}"/>
   <rect x="320" y="196" width="170" height="214" fill="${pal.pb?'#f4f1e8':pal.s}"/>
   <rect x="150" y="410" width="170" height="230" fill="${pal.pb?'#f4f1e8':pal.s}"/>
   <rect x="320" y="410" width="170" height="230" fill="${pal.p}"/>
   <rect x="150" y="196" width="340" height="444" fill="url(#pontos)"/>
   ${pal.pb?hatch:''}
   ${estrelinhas(235,303,ouro)}${estrelinhas(405,517,ouro)}
   ${carga(kA,235,305,1.5,fA,gA,dA,lA)}
   ${carga(kB,405,305,1.5,fB,gB,dB,lB)}
   ${carga(kB,245,500,1.15,fB,gB,dB,lB)}
   ${carga(kA,395,500,1.15,fA,gA,dA,lA)}
   <path d="M320 196 V640 M150 410 H490" stroke="${ouro}" stroke-width="5"/>
   <rect x="150" y="196" width="340" height="444" fill="url(#brilho)"/>
  </g>
  <path d="M150 196 H490 V400 C490 512 424 584 320 624 C216 584 150 512 150 400Z" fill="none" stroke="${ouro}" stroke-width="9"/>
  <path d="M164 210 H476 V398 C476 500 418 566 320 604 C222 566 164 500 164 398Z" fill="none" stroke="${pal.escuro}" stroke-width="2.4" opacity=".65"/>
  ${louros(pal,-1)}${louros(pal,1)}
  <g>
   <path d="M320 356 L366 372 V416 C366 446 348 464 320 476 C292 464 274 446 274 416 V372Z" fill="${pal.pb?'#f4f1e8':pal.p}" stroke="${ouro}" stroke-width="5"/>
   <text x="320" y="432" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="42" font-weight="700" letter-spacing="2" fill="${pal.pb?'#161616':claro}">${esc(ini)}</text>
  </g>
  <g>
   <path d="M118 648 C190 622 450 622 522 648 L522 700 C450 676 190 676 118 700Z" fill="${pal.pb?'#161616':pal.p}" stroke="${ouro}" stroke-width="4"/>
   <path d="M118 648 L82 632 L96 674 L82 716 L118 700 M522 648 L558 632 L544 674 L558 716 L522 700" fill="${pal.pb?'#333':pal.s}" stroke="${ouro}" stroke-width="3.4"/>
   <text x="320" y="678" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="21" font-weight="700" letter-spacing="2" fill="${pal.pb?'#f4f1e8':claro}">${lema}</text>
  </g>
  ${speck}
 </svg>`;
  return {svg,simboloA:SIMBOLOS[kA].nome,simboloB:SIMBOLOS[kB].nome,lema,cor:pal.nome,pb:!!pal.pb};
}
function baixar(a,b,corIdx){
  const {svg}=gerar(a,b,corIdx);
  const img=new Image();
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  img.onload=()=>{
    const c=document.createElement('canvas');c.width=1280;c.height=1520;
    const x=c.getContext('2d');x.fillStyle='#0d1a14';x.fillRect(0,0,c.width,c.height);
    x.drawImage(img,40,20,1200,1425);URL.revokeObjectURL(url);
    const nome='brasao-'+norm(a||'familia').replace(/ /g,'-')+(b&&norm(b)!==norm(a)?'-'+norm(b).replace(/ /g,'-'):'')+'.png';
    const l=document.createElement('a');l.download=nome;l.href=c.toDataURL('image/png');l.click();
  };
  img.src=url;
}
window.BrasaoGerador={PALETAS,gerar,baixar,simboloDe,norm};
})();

