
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

/* Charges heráldicas redesenhadas em linguagem de gravura: silhueta adulta,
   contorno firme e hachura interna. Referências de repertório e licenças em
   FONTES-CHARGES.md (Wikimedia Commons / domínio público e CC). */
function estrela8(cx,cy,r,ri){let p='';for(let i=0;i<16;i++){const a=Math.PI*i/8-Math.PI/2,rad=i%2?ri:r;p+=(i?'L':'M')+(cx+rad*Math.cos(a)).toFixed(1)+' '+(cy+rad*Math.sin(a)).toFixed(1)}return p+'Z'}
const _linha=(d,c,w=2.2,o=.72)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const _penas=(cx,cy,dir,f,g,d)=>{let s='';for(let i=0;i<5;i++){const y=cy+i*9,x=cx+dir*(i*3);
 s+=`<path d="M${x} ${y} C${x+dir*18} ${y-7} ${x+dir*31} ${y-5} ${x+dir*42} ${y+3} C${x+dir*27} ${y+8} ${x+dir*12} ${y+8} ${x} ${y}Z" fill="${i%2?g:f}" stroke="${d}" stroke-width="2"/>`;
 s+=_linha(`M${x+dir*4} ${y+1} C${x+dir*18} ${y-2} ${x+dir*30} ${y} ${x+dir*39} ${y+3}`,d,1.5,.55)}return s};
const SIMBOLOS={
 arvore:{nome:'árvore com raízes',svg:(f,g,d)=>`
  <path d="M48 3 L57 12 L70 6 L74 18 L88 17 L84 29 L96 36 L87 45 L93 57 L79 58 L78 70 L65 64 L58 74 L50 64 L42 74 L34 65 L22 70 L21 58 L7 57 L13 45 L4 36 L16 29 L12 17 L26 18 L30 6 L41 12Z" fill="${g}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  ${_linha('M50 14 C43 25 35 32 23 37 M50 14 C57 25 65 32 77 37 M50 20 V54 M34 23 C38 35 43 45 48 54 M66 23 C62 35 57 45 52 54 M25 49 C34 52 42 56 48 62 M75 49 C66 52 58 56 52 62 M31 33 q6-5 12-2 M57 31 q6-3 12 2',d,2,.62)}
  <path d="M43 99 L46 68 C39 61 31 56 22 54 L37 48 C42 54 46 58 49 60 L50 46 L51 60 C54 58 58 54 63 48 L78 54 C69 56 61 61 54 68 L57 99 C53 96 47 96 43 99Z" fill="${f}" stroke="${d}" stroke-width="2.8" stroke-linejoin="round"/>
  ${_linha('M50 97 V70 M47 83 C39 89 31 93 20 96 M53 83 C61 89 69 93 80 96 M48 91 C43 95 37 98 30 100 M52 91 C57 95 63 98 70 100',d,2.2,.85)}`},
 torre:{nome:'torre',svg:(f,g,d,l)=>`
  <path d="M50 1 V17 M50 2 L69 7 L50 13Z" fill="${g}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M12 98 V48 L7 48 V34 h9 v7 h8 v-7 h10 v14 h-5 v50Z M88 98 V48 h5 V34 h-9 v7 h-8 v-7 H66 v14 h5 v50Z" fill="${f}" stroke="${d}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M29 98 V29 h-6 V15 h11 v8 h9 v-8 h14 v8 h9 v-8 h11 v14 h-6 v69Z" fill="${f}" stroke="${d}" stroke-width="3.2" stroke-linejoin="round"/>
  ${_linha('M29 42 H71 M29 56 H71 M29 70 H71 M12 62 H29 M71 62 H88 M12 78 H29 M71 78 H88 M40 42 V56 M60 42 V56 M50 56 V70 M38 70 V84 M62 70 V84',d,1.8,.58)}
  <path d="M43 39 a7 9 0 0 1 14 0 v10 h-14Z M16 55 a4 6 0 0 1 8 0 v8 h-8Z M76 55 a4 6 0 0 1 8 0 v8 h-8Z" fill="${d}"/>
  <path d="M40 98 V79 a10 12 0 0 1 20 0 V98Z" fill="${d}"/><path d="M45 98 V78 M50 98 V74 M55 98 V78 M41 84 H59 M41 91 H59" stroke="${g}" stroke-width="2"/>
  <path d="M5 98 H95" stroke="${g}" stroke-width="5" stroke-linecap="round"/>`},
 ancora:{nome:'âncora',svg:(f,g,d)=>`
  <circle cx="50" cy="13" r="10" fill="none" stroke="${f}" stroke-width="7"/><circle cx="50" cy="13" r="10" fill="none" stroke="${d}" stroke-width="1.6" stroke-dasharray="4 5"/>
  <path d="M45 22 h10 l3 62 h-16Z" fill="${f}" stroke="${d}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M20 34 h60 l-5 10 H25Z" fill="${g}" stroke="${d}" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="20" cy="39" r="6" fill="${f}" stroke="${d}" stroke-width="2.4"/><circle cx="80" cy="39" r="6" fill="${f}" stroke="${d}" stroke-width="2.4"/>
  <path d="M45 78 C34 76 22 68 15 54 L4 61 L13 76 L20 66 C25 84 36 94 50 95 C64 94 75 84 80 66 L87 76 L96 61 L85 54 C78 68 66 76 55 78Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  ${_linha('M50 28 V82 M31 39 H69 M24 67 C31 80 40 86 50 87 C60 86 69 80 76 67',d,2,.65)}
  <path d="M36 25 C45 33 55 33 64 25 M34 31 C44 39 56 39 66 31" fill="none" stroke="${g}" stroke-width="3.4" stroke-linecap="round"/>`},
 lis:{nome:'flor-de-lis',svg:(f,g,d)=>`
  <path d="M50 1 C57 13 61 25 58 38 C63 30 71 27 78 31 C72 37 70 45 73 54 C82 49 91 52 95 61 C84 61 76 67 72 76 L61 66 C64 76 62 84 56 90 H44 C38 84 36 76 39 66 L28 76 C24 67 16 61 5 61 C9 52 18 49 27 54 C30 45 28 37 22 31 C29 27 37 30 42 38 C39 25 43 13 50 1Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  ${_linha('M50 14 V62 M43 34 C39 45 39 55 43 65 M57 34 C61 45 61 55 57 65 M28 55 C34 61 40 64 46 65 M72 55 C66 61 60 64 54 65',d,2.1,.68)}
  <path d="M31 68 C42 63 58 63 69 68 L65 79 C55 75 45 75 35 79Z" fill="${g}" stroke="${d}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M43 79 h14 l-4 12 h-6Z M35 94 h30 l-7 6 H42Z" fill="${f}" stroke="${d}" stroke-width="2.6" stroke-linejoin="round"/>`},
 estrela:{nome:'estrela de oito pontas',svg:(f,g,d)=>`
  <path d="M50 1 L60 31 L86 14 L69 40 L99 50 L69 60 L86 86 L60 69 L50 99 L40 69 L14 86 L31 60 L1 50 L31 40 L14 14 L40 31Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M50 1 L60 31 L50 50 L40 31Z M99 50 L69 60 L50 50 L69 40Z M50 99 L40 69 L50 50 L60 69Z M1 50 L31 40 L50 50 L31 60Z" fill="${g}" opacity=".88"/>
  ${_linha('M50 8 V92 M8 50 H92 M22 22 L78 78 M78 22 L22 78',d,1.7,.5)}
  <circle cx="50" cy="50" r="11" fill="${f}" stroke="${d}" stroke-width="2.8"/><circle cx="50" cy="50" r="4.5" fill="${d}"/>`},
 leao:{nome:'leão rampante',svg:(f,g,d)=>`
  <path d="M83 5 C91 13 90 24 82 30 C88 25 94 27 97 34 C89 36 84 42 84 50 C78 44 71 43 65 47 C73 39 78 29 78 18 C75 25 69 29 62 29 C69 22 76 13 83 5Z" fill="${g}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M31 8 L38 17 L47 9 L49 20 L59 14 L57 26 L68 24 L61 34 L72 38 L61 44 C67 52 68 61 64 70 L78 76 L88 92 L76 96 L64 84 L58 96 L45 98 L50 82 C42 78 36 71 34 62 L17 70 L7 61 L24 51 C17 47 13 40 14 32 L4 28 L15 20 L10 10 L22 15Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M34 58 L18 48 L8 52 L12 42 L3 39 L14 31 L20 39 C24 33 31 30 38 32 L34 42 L45 38 L40 49 L51 49 L42 57 L52 62 L41 66Z" fill="${g}" stroke="${d}" stroke-width="2.5" stroke-linejoin="round"/>
  ${_linha('M43 27 C50 34 54 43 55 53 M38 39 C45 45 49 52 50 60 M58 55 C52 63 51 72 54 81 M62 47 C57 55 55 64 57 74 M45 70 C51 74 58 75 65 73 M24 17 L18 25 M34 14 L29 23',d,2,.72)}
  <path d="M14 24 L3 20 L12 16 L7 8 L19 12 C24 8 31 8 36 12 L29 18 L38 21 L29 27 L36 34 L25 32 L27 42 L18 34Z" fill="${f}" stroke="${d}" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="22" cy="21" r="2.2" fill="${d}"/><path d="M10 27 C14 29 18 29 22 27" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M8 61 l-5 6 M14 66 l-3 7 M76 95 l-8 4 M58 96 l-7 4" stroke="${g}" stroke-width="3.4" stroke-linecap="round"/>`},
 aguia:{nome:'águia de asas abertas',svg:(f,g,d,l)=>`
  <path d="M44 42 C30 24 16 12 2 6 C8 18 10 29 8 40 C15 35 22 36 28 41 C21 43 16 48 13 55 C24 54 35 50 44 44Z M56 42 C70 24 84 12 98 6 C92 18 90 29 92 40 C85 35 78 36 72 41 C79 43 84 48 87 55 C76 54 65 50 56 44Z" fill="${g}" stroke="${d}" stroke-width="2.8" stroke-linejoin="round"/>
  ${_linha('M40 38 C29 25 18 16 7 11 M42 44 C32 34 22 27 11 23 M60 38 C71 25 82 16 93 11 M58 44 C68 34 78 27 89 23',d,2,.66)}
  <path d="M40 36 C45 29 55 29 60 36 L65 72 L57 67 L55 83 L50 73 L45 83 L43 67 L35 72Z" fill="${g}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  ${_linha('M42 45 q8 6 16 0 M41 56 q9 6 18 0 M43 66 q7 5 14 0 M50 38 V71',d,2,.68)}
  <path d="M42 22 C42 13 49 7 57 9 L70 15 L58 19 C59 26 54 31 48 30 C44 29 42 26 42 22Z" fill="${l}" stroke="${d}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M57 14 L73 20 L57 23 C61 20 61 17 57 14Z" fill="${g}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="52" cy="16" r="2.4" fill="${d}"/>
  <path d="M36 79 C30 85 23 88 15 87 L23 94 L15 98 L28 99 L25 101 L39 95Z M64 79 C70 85 77 88 85 87 L77 94 L85 98 L72 99 L75 101 L61 95Z" fill="${g}" stroke="${d}" stroke-width="2.4" stroke-linejoin="round"/>`},
 chave:{nome:'chave',svg:(f,g,d)=>`
  <path d="M34 5 C45 5 53 13 53 24 C53 31 49 37 43 40 L88 85 L78 95 L70 87 L61 96 L52 87 L60 78 L38 56 C35 60 30 63 24 62 C13 61 5 52 6 41 C7 32 14 26 22 25 C18 16 24 5 34 5Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M34 16 C40 16 44 20 43 26 C42 31 37 34 32 32 C27 30 25 24 28 20 C29 17 31 16 34 16Z M24 36 C29 36 33 40 32 45 C31 50 26 53 21 51 C16 49 14 43 17 39 C19 37 21 36 24 36Z" fill="${g}" stroke="${d}" stroke-width="2.3"/>
  ${_linha('M43 43 L82 82 M70 70 L84 65 M78 78 L91 73',d,2.4,.72)}
  <path d="M48 48 l9 9 M55 41 l9 9" stroke="${g}" stroke-width="5" stroke-linecap="round"/>`},
 ponte:{nome:'ponte sobre o rio',svg:(f,g,d)=>`
  <path d="M8 42 C32 30 68 30 92 42 L92 58 C68 47 32 47 8 58Z" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M14 39 V24 h10 v11 M76 39 V24 h10 v11 M42 34 V18 h16 v16" fill="${f}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 24 h16 M74 24 h16 M40 18 h20" stroke="${g}" stroke-width="6"/>
  ${_linha('M18 45 C38 37 62 37 82 45 M24 52 C40 45 60 45 76 52 M50 24 v8 M19 30 v7 M81 30 v7',d,2,.68)}
  <path d="M12 58 h14 v24 H12Z M43 54 h14 v28 H43Z M74 58 h14 v24 H74Z" fill="${f}" stroke="${d}" stroke-width="2.8"/>
  <path d="M26 82 a8.5 15 0 0 1 17 0 M57 82 a8.5 15 0 0 1 17 0" fill="none" stroke="${g}" stroke-width="4"/>
  ${_linha('M4 88 q11-8 23 0 t23 0 t23 0 t23 0 M12 97 q11-8 23 0 t23 0 t23 0',f,4.4,1)}`},
 sol:{nome:'sol heráldico',svg:(f,g,d)=>{let r='';for(let i=0;i<16;i++){const a=Math.PI*i/8,a1=a-.1,a2=a+.1,long=i%2===0,R=long?49:39;
   r+=long?`<path d="M${(50+27*Math.cos(a1)).toFixed(1)} ${(50+27*Math.sin(a1)).toFixed(1)} L${(50+R*Math.cos(a)).toFixed(1)} ${(50+R*Math.sin(a)).toFixed(1)} L${(50+27*Math.cos(a2)).toFixed(1)} ${(50+27*Math.sin(a2)).toFixed(1)}Z" fill="${g}" stroke="${d}" stroke-width="2" stroke-linejoin="round"/>`
   :`<path d="M${(50+27*Math.cos(a)).toFixed(1)} ${(50+27*Math.sin(a)).toFixed(1)} C${(50+36*Math.cos(a-.22)).toFixed(1)} ${(50+36*Math.sin(a-.22)).toFixed(1)} ${(50+34*Math.cos(a+.2)).toFixed(1)} ${(50+34*Math.sin(a+.2)).toFixed(1)} ${(50+R*Math.cos(a)).toFixed(1)} ${(50+R*Math.sin(a)).toFixed(1)} C${(50+34*Math.cos(a+.34)).toFixed(1)} ${(50+34*Math.sin(a+.34)).toFixed(1)} ${(50+31*Math.cos(a+.12)).toFixed(1)} ${(50+31*Math.sin(a+.12)).toFixed(1)} ${(50+27*Math.cos(a+.12)).toFixed(1)} ${(50+27*Math.sin(a+.12)).toFixed(1)}Z" fill="${f}" stroke="${d}" stroke-width="2"/>`}
  return r+`<circle cx="50" cy="50" r="29" fill="${f}" stroke="${d}" stroke-width="3.2"/><circle cx="50" cy="50" r="21" fill="none" stroke="${g}" stroke-width="3"/><circle cx="50" cy="50" r="12" fill="${g}" stroke="${d}" stroke-width="2.4"/>
  ${_linha('M50 29 V71 M29 50 H71 M35 35 L65 65 M65 35 L35 65',d,1.6,.48)}`}},
 pomba:{nome:'pomba com ramo',svg:(f,g,d,l)=>`
  <path d="M63 12 C74 8 85 13 89 23 L99 20 L91 30 C94 43 88 56 76 63 C63 71 46 71 34 63 L13 78 L20 61 L4 65 L22 50 C20 35 31 22 47 18 C52 13 57 13 63 12Z" fill="${l}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M43 49 C34 31 39 12 55 2 C59 20 55 38 46 51Z M51 47 C49 29 58 13 73 7 C72 26 64 41 54 50Z" fill="${f}" stroke="${d}" stroke-width="2.7" stroke-linejoin="round"/>
  ${_linha('M47 42 C46 29 49 17 55 8 M55 43 C57 31 62 20 70 13 M36 58 C47 64 61 63 73 56 M30 55 C42 59 55 58 68 52',d,2,.68)}
  <circle cx="79" cy="25" r="2.6" fill="${d}"/>
  <path d="M91 31 C96 39 98 48 96 57 M94 43 l7-4 M95 52 l7-2" fill="none" stroke="${g}" stroke-width="3.4" stroke-linecap="round"/>
  <g fill="${g}" stroke="${d}" stroke-width="1.8"><path d="M96 39 q9-7 12-1 q-7 6-12 1Z"/><path d="M97 52 q10-4 12 3 q-8 4-12-3Z"/></g>
  <path d="M34 66 L16 88 L31 84 L25 98 L45 78 L48 94 L56 72Z" fill="${f}" stroke="${d}" stroke-width="2.6" stroke-linejoin="round"/>`},
 bigorna:{nome:'bigorna e forja',svg:(f,g,d)=>`
  <path d="M34 3 C27 13 28 22 35 28 C42 22 42 13 34 3Z M52 9 C47 17 48 24 53 28 C58 24 58 17 52 9Z" fill="${g}" stroke="${d}" stroke-width="2.3" stroke-linejoin="round"/>
  <path d="M0 52 C14 44 26 39 38 37 H76 L98 42 L78 52 H64 C62 60 63 68 67 76 H37 C41 68 42 60 40 52 H28 C18 54 8 54 0 52Z" fill="${f}" stroke="${d}" stroke-width="3.4" stroke-linejoin="round"/>
  ${_linha('M12 44 H88 M42 55 H64 M47 62 V74 M59 62 V74 M34 38 L72 38',d,2.1,.7)}
  <circle cx="82" cy="45" r="3" fill="${d}"/>
  <path d="M32 76 h42 l5 10 H27Z M20 88 h66 l6 10 H14Z" fill="${g}" stroke="${d}" stroke-width="2.8" stroke-linejoin="round"/>
  <g fill="${g}"><circle cx="16" cy="24" r="2.6"/><circle cx="72" cy="22" r="2.6"/><circle cx="86" cy="12" r="2.1"/></g>`},
 roda:{nome:'roda',svg:(f,g,d)=>{let s='';for(let i=0;i<8;i++){const a=Math.PI*i/4;
   s+=`<path d="M50 50 L${(50+35*Math.cos(a-.09)).toFixed(1)} ${(50+35*Math.sin(a-.09)).toFixed(1)} L${(50+39*Math.cos(a)).toFixed(1)} ${(50+39*Math.sin(a)).toFixed(1)} L${(50+35*Math.cos(a+.09)).toFixed(1)} ${(50+35*Math.sin(a+.09)).toFixed(1)}Z" fill="${f}" stroke="${d}" stroke-width="2"/>`;
   s+=`<circle cx="${(50+43*Math.cos(a+Math.PI/8)).toFixed(1)}" cy="${(50+43*Math.sin(a+Math.PI/8)).toFixed(1)}" r="3" fill="${g}" stroke="${d}" stroke-width="1.6"/>`}
  return `<circle cx="50" cy="50" r="46" fill="none" stroke="${f}" stroke-width="9"/><circle cx="50" cy="50" r="46" fill="none" stroke="${d}" stroke-width="1.7" stroke-dasharray="5 6"/>${s}
  <circle cx="50" cy="50" r="15" fill="${g}" stroke="${d}" stroke-width="3"/><circle cx="50" cy="50" r="6" fill="${d}"/>`}},
 casa:{nome:'casa e telhado',svg:(f,g,d,l)=>`
  <path d="M69 24 V7 h12 v25Z" fill="${g}" stroke="${d}" stroke-width="2.7"/>
  <path d="M50 5 L96 43 H84 V92 H16 V43 H4Z" fill="${f}" stroke="${d}" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M50 5 L96 43 H4Z" fill="${g}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  ${_linha('M24 34 L76 34 M34 25 L66 25 M16 58 H84 M16 74 H84 M30 43 V58 M70 43 V58 M27 74 V92 M73 74 V92',d,1.9,.62)}
  <path d="M42 92 V68 a8 10 0 0 1 16 0 V92Z" fill="${d}"/><circle cx="54" cy="80" r="2" fill="${g}"/>
  <g fill="${l}" stroke="${d}" stroke-width="2.4"><rect x="24" y="52" width="13" height="15"/><rect x="63" y="52" width="13" height="15"/><path d="M45 30 a5 6 0 0 1 10 0 v7 h-10Z"/></g>
  ${_linha('M30.5 52 V67 M24 59.5 H37 M69.5 52 V67 M63 59.5 H76',d,1.8,.8)}
  <path d="M8 97 H92" stroke="${g}" stroke-width="5" stroke-linecap="round"/>`},
 farol:{nome:'farol e ondas',svg:(f,g,d,l)=>`
  <path d="M43 24 L4 8 L12 34Z M57 24 L96 8 L88 34Z" fill="${g}" opacity=".78"/>
  <path d="M50 2 L66 18 H34Z" fill="${d}"/><rect x="39" y="18" width="22" height="17" fill="${g}" stroke="${d}" stroke-width="2.8"/>
  ${_linha('M46 18 V35 M54 18 V35 M39 26 H61',d,2,.75)}
  <path d="M34 39 h32 l-3 8 H37Z" fill="${d}"/>
  <path d="M39 47 L34 88 H66 L61 47Z" fill="${l}" stroke="${d}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M38 58 L62 58 L63 69 L37 69Z M36 79 L64 79 L65 88 H35Z" fill="${f}"/>
  ${_linha('M43 47 L40 88 M57 47 L60 88',d,1.8,.55)}
  <path d="M14 94 L31 84 H69 L86 94 L76 99 H24Z" fill="${d}"/>
  ${_linha('M2 91 q12-8 24 0 t24 0 t24 0 t24 0',f,4.4,1)}`},
 ramo:{nome:'ramo de oliveira',svg:(f,g,d)=>{let s='';for(let i=0;i<7;i++){const y=88-i*12;
   s+=`<path d="M50 ${y} C34 ${y-2} 20 ${y-10} 12 ${y-24} C27 ${y-22} 42 ${y-14} 50 ${y}Z" fill="${i%2?g:f}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>`;
   s+=`<path d="M50 ${y} C66 ${y-2} 80 ${y-10} 88 ${y-24} C73 ${y-22} 58 ${y-14} 50 ${y}Z" fill="${i%2?f:g}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>`;
   s+=_linha(`M47 ${y-2} C36 ${y-8} 25 ${y-15} 16 ${y-21} M53 ${y-2} C64 ${y-8} 75 ${y-15} 84 ${y-21}`,d,1.5,.58)}
  return s+`<path d="M50 100 C47 72 53 38 50 4" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
  <g fill="${g}" stroke="${d}" stroke-width="2"><ellipse cx="38" cy="72" rx="6" ry="8" transform="rotate(-18 38 72)"/><ellipse cx="62" cy="58" rx="6" ry="8" transform="rotate(18 62 58)"/><ellipse cx="40" cy="42" rx="6" ry="8" transform="rotate(-18 40 42)"/><ellipse cx="60" cy="27" rx="5" ry="7" transform="rotate(18 60 27)"/></g>
  <path d="M38 94 C44 89 56 89 62 94 L56 100 H44Z" fill="${g}" stroke="${d}" stroke-width="2.2"/>`}}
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
const ESCALA={torre:1.28,chave:1.18,farol:1.18,casa:1.12,lis:1.12,ancora:1.08,leao:1.22,aguia:1.3,pomba:1.12,ramo:1.1};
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

