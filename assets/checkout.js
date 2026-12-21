
/* Brasão Legado — checkout direto no site (sem backend próprio).
   Pix BR Code (EMV) + QR gerados no navegador; envio do pedido por
   FormSubmit para o e-mail da operação, com fallback mailto. */
(function(){
'use strict';
const PIX_CHAVE='brasao.legado@proton.me';
const OPERACAO='brasao.legado@proton.me';
const PACOTES={
 essencial:{nome:'Essencial PB',valor:'49.90',rotulo:'R$ 49,90'},
 familia:{nome:'Família Colorido',valor:'89.90',rotulo:'R$ 89,90'},
 legado:{nome:'Legado',valor:'149.90',rotulo:'R$ 149,90'},
 elite:{nome:'Elite Familiar (manual)',valor:'67.00',rotulo:'R$ 67,00'},
 'elite-pb':{nome:'Bundle Elite + Brasão PB',valor:'97.00',rotulo:'R$ 97,00'},
 'elite-cor':{nome:'Bundle Elite + Brasão Cor',valor:'137.00',rotulo:'R$ 137,00'},
 'elite-legado':{nome:'Bundle Elite + Brasão Legado',valor:'197.00',rotulo:'R$ 197,00'}
};
const campo=(id,v)=>id+String(v.length).padStart(2,'0')+v;
function crc16(str){
 let crc=0xFFFF;
 for(let i=0;i<str.length;i++){
  crc^=str.charCodeAt(i)<<8;
  for(let j=0;j<8;j++)crc=(crc&0x8000)?((crc<<1)^0x1021):(crc<<1);
  crc&=0xFFFF;
 }
 return crc.toString(16).toUpperCase().padStart(4,'0');
}
function pixPayload({valor,txid,descricao}){
 const conta=campo('00','BR.GOV.BCB.PIX')+campo('01',PIX_CHAVE)+(descricao?campo('02',descricao.slice(0,40)):'');
 let p=campo('00','01')+campo('26',conta)+campo('52','0000')+campo('53','986')
  +campo('54',valor)+campo('58','BR')+campo('59','BRASAO LEGADO')+campo('60','SOROCABA')
  +campo('62',campo('05',txid))+'6304';
 return p+crc16(p);
}
function codigoPedido(prefixo){
 const d=new Date(),ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
 const alfabeto='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';
 const buf=new Uint8Array(6);
 if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(buf);else for(let i=0;i<6;i++)buf[i]=Math.floor(Math.random()*256);
 for(const n of buf)s+=alfabeto[n%alfabeto.length];
 return {codigo:(prefixo||'BL')+'-'+ymd+'-'+s,txid:(prefixo||'BL')+ymd+s};
}

/* ---------- QR Code (byte mode, correção M, máscara 2) ---------- */
const GF_EXP=new Array(512),GF_LOG=new Array(256);
(()=>{let x=1;for(let i=0;i<255;i++){GF_EXP[i]=x;GF_LOG[x]=i;x<<=1;if(x&0x100)x^=0x11D}for(let i=255;i<512;i++)GF_EXP[i]=GF_EXP[i-255]})();
const gfMul=(a,b)=>(a&&b)?GF_EXP[GF_LOG[a]+GF_LOG[b]]:0;
function rsDivisor(deg){
 const res=new Array(deg).fill(0);res[deg-1]=1;
 for(let i=0;i<deg;i++)for(let j=0;j<deg;j++){
  res[j]=gfMul(res[j],GF_EXP[i]);
  if(j+1<deg)res[j]^=res[j+1];
 }
 return res;
}
function rsRemainder(data,div){
 const res=new Array(div.length).fill(0);
 for(const b of data){
  const factor=b^res.shift();res.push(0);
  for(let i=0;i<div.length;i++)res[i]^=gfMul(div[i],factor);
 }
 return res;
}
/* versão: [codewords de dados, ecc por bloco, [[blocos,tamanho],...], centros de alinhamento, remainder bits] */
const QR_TAB={
 1:[16,10,[[1,16]],[],0],2:[28,16,[[1,28]],[6,18],7],3:[44,26,[[1,44]],[6,22],7],
 4:[64,18,[[2,32]],[6,26],7],5:[86,24,[[2,43]],[6,30],7],6:[108,16,[[4,27]],[6,34],7],
 7:[124,18,[[4,31]],[6,22,38],0],8:[154,22,[[2,38],[2,39]],[6,24,42],0],
 9:[182,22,[[3,36],[2,37]],[6,26,46],0],10:[216,26,[[4,43],[1,44]],[6,28,50],0]
};
function qrMatriz(texto){
 const bytes=[...new TextEncoder().encode(texto)];
 let versao=0;
 for(let v=1;v<=10;v++){
  const cap=QR_TAB[v][0]*8-(4+(v<=9?8:16));
  if(bytes.length*8<=cap){versao=v;break}
 }
 if(!versao)throw new Error('Texto longo demais para o QR');
 const [totalDados,eccLen,grupos,centros,remainder]=QR_TAB[versao];
 let bits='0100'+bytes.length.toString(2).padStart(versao<=9?8:16,'0');
 for(const b of bytes)bits+=b.toString(2).padStart(8,'0');
 bits+='0'.repeat(Math.min(4,totalDados*8-bits.length));
 while(bits.length%8)bits+='0';
 const dados=[];
 for(let i=0;i<bits.length;i+=8)dados.push(parseInt(bits.slice(i,i+8),2));
 for(let i=0;dados.length<totalDados;i++)dados.push(i%2?0x11:0xEC);
 const blocos=[];let pos=0;
 const div=rsDivisor(eccLen);
 for(const [n,tam] of grupos)for(let i=0;i<n;i++){
  const bloco=dados.slice(pos,pos+tam);pos+=tam;
  blocos.push({dados:bloco,ecc:rsRemainder(bloco,div)});
 }
 const final=[];
 const maxD=Math.max(...blocos.map(b=>b.dados.length));
 for(let i=0;i<maxD;i++)for(const b of blocos)if(i<b.dados.length)final.push(b.dados[i]);
 for(let i=0;i<eccLen;i++)for(const b of blocos)final.push(b.ecc[i]);
 let fluxo=final.map(b=>b.toString(2).padStart(8,'0')).join('')+'0'.repeat(remainder);

 const tam=17+4*versao;
 const mod=Array.from({length:tam},()=>new Array(tam).fill(null));
 const set=(x,y,v)=>{if(x>=0&&x<tam&&y>=0&&y<tam)mod[y][x]=v};
 const finder=(x0,y0)=>{
  for(let dy=-1;dy<8;dy++)for(let dx=-1;dx<8;dx++){
   const x=x0+dx,y=y0+dy;
   if(x<0||x>=tam||y<0||y>=tam)continue;
   const dentro=dx>=0&&dx<7&&dy>=0&&dy<7;
   set(x,y,dentro&&(dx===0||dx===6||dy===0||dy===6||(dx>=2&&dx<=4&&dy>=2&&dy<=4))?1:0);
  }
 };
 finder(0,0);finder(tam-7,0);finder(0,tam-7);
 for(let i=8;i<tam-8;i++){set(i,6,i%2?0:1);set(6,i,i%2?0:1)}
 for(const cy of centros)for(const cx of centros){
  if((cx===6&&cy===6)||(cx===6&&cy===tam-7)||(cx===tam-7&&cy===6))continue;
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)
   set(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1?1:0);
 }
 set(8,tam-8,1); /* dark module */
 /* reserva formato */
 for(let i=0;i<9;i++){if(mod[8][i]===null)set(i,8,0);if(mod[i][8]===null)set(8,i,0)}
 for(let i=0;i<8;i++){set(tam-1-i,8,0);set(8,tam-1-i,0)}
 /* reserva versão */
 if(versao>=7)for(let i=0;i<6;i++)for(let j=0;j<3;j++){set(i,tam-11+j,0);set(tam-11+j,i,0)}
 /* dados em zigue-zague, máscara 2 (coluna % 3 == 0) */
 let idx=0;
 for(let direita=tam-1;direita>=1;direita-=2){
  if(direita===6)direita=5;
  for(let vert=0;vert<tam;vert++){
   for(let j=0;j<2;j++){
    const x=direita-j;
    const y=((direita+1)/2)%2===0?tam-1-vert:vert;
    if(mod[y][x]!==null)continue;
    let bit=idx<fluxo.length?+fluxo[idx++]:0;
    if(x%3===0)bit^=1;
    mod[y][x]=bit;
   }
  }
 }
 /* formato: EC M (00) + máscara 2 (010) */
 const fmtDados=0b00010;
 let rem=fmtDados;
 for(let i=0;i<10;i++)rem=(rem<<1)^(((rem>>9)&1)*0x537);
 const fmt=((fmtDados<<10)|(rem&0x3FF))^0x5412;
 const fmtBit=i=>(fmt>>>i)&1;
 for(let i=0;i<=5;i++)set(8,i,fmtBit(i));
 set(8,7,fmtBit(6));set(8,8,fmtBit(7));set(7,8,fmtBit(8));
 for(let i=9;i<15;i++)set(14-i,8,fmtBit(i));
 for(let i=0;i<8;i++)set(tam-1-i,8,fmtBit(i));
 for(let i=8;i<15;i++)set(8,tam-15+i,fmtBit(i));
 set(8,tam-8,1);
 if(versao>=7){
  let vrem=versao;
  for(let i=0;i<12;i++)vrem=(vrem<<1)^(((vrem>>11)&1)*0x1F25);
  const vbits=(versao<<12)|(vrem&0xFFF);
  for(let i=0;i<18;i++){
   const bit=(vbits>>>i)&1;
   set(Math.floor(i/3),tam-11+i%3,bit);
   set(tam-11+i%3,Math.floor(i/3),bit);
  }
 }
 return mod;
}
function qrSvg(texto){
 const mod=qrMatriz(texto),tam=mod.length,q=4,total=tam+2*q;
 let d='';
 for(let y=0;y<tam;y++)for(let x=0;x<tam;x++)if(mod[y][x])d+=`M${x+q} ${y+q}h1v1h-1Z`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="QR Code Pix" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}

/* ---------- envio sem backend (FormSubmit + mailto) ---------- */
function enviarFormulario(campos,retorno){
 const form=document.createElement('form');
 form.method='POST';form.action='https://formsubmit.co/'+OPERACAO;form.style.display='none';
 const todos=Object.assign({_template:'table',_captcha:'false',_next:retorno},campos);
 for(const [k,v] of Object.entries(todos)){
  const input=document.createElement('input');input.type='hidden';input.name=k;input.value=v==null?'':String(v);form.appendChild(input);
 }
 document.body.appendChild(form);form.submit();
}
function mailtoFallback(assunto,corpo){
 return 'mailto:'+OPERACAO+'?subject='+encodeURIComponent(assunto)+'&body='+encodeURIComponent(corpo);
}
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);

/* ---------- página de pedido / checkout ---------- */
function initPedido(){
 const form=$('#checkout-form');if(!form)return;
 const pacoteEl=$('#c-pacote'),status=$('#c-status'),pixBox=$('#pix-box');
 let pedido=null;
 const prefill=(id,chave)=>{const v=params.get(chave);if(v&&$(id))$(id).value=v};
 prefill('#c-a','a');prefill('#c-b','b');prefill('#c-nome','nome');prefill('#c-lema','lema');
 if(params.get('pacote')&&PACOTES[params.get('pacote')])pacoteEl.value=params.get('pacote');
 if(params.get('cor')&&$('#c-cor'))$('#c-cor').value=params.get('cor');
 if(params.get('enviado')){
  status.textContent='Pedido '+params.get('enviado')+' enviado para a operação. Guarde esse código: ele identifica seu Pix e seu brasão.';
  status.className='checkout-status ok';
 }
 function resumo(){
  const p=PACOTES[pacoteEl.value];
  return {pacote:p,
   nome:$('#c-nome').value.trim(),email:$('#c-email').value.trim(),whats:$('#c-whats').value.trim(),
   a:$('#c-a').value.trim(),b:$('#c-b').value.trim(),cor:$('#c-cor').value,lema:$('#c-lema')?$('#c-lema').value.trim().slice(0,42):'',
   obs:$('#c-obs')?$('#c-obs').value.trim():''};
 }
 function validar(r){
  if(!r.nome||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)||r.whats.replace(/\D/g,'').length<10||!r.a)
   return 'Preencha nome, e-mail válido, WhatsApp com DDD e pelo menos o primeiro sobrenome.';
  return '';
 }
 function gerar(){
  const r=resumo(),erro=validar(r);
  if(erro){status.textContent=erro;status.className='checkout-status erro';return null}
  if(!pedido||pedido.pacote!==pacoteEl.value)pedido=Object.assign(codigoPedido('BL'),{pacote:pacoteEl.value});
  const payload=pixPayload({valor:r.pacote.valor,txid:pedido.txid,descricao:'Brasao '+pedido.codigo});
  pedido.payload=payload;
  $('#pix-qr').innerHTML=qrSvg(payload);
  $('#pix-copia').value=payload;
  $('#pix-codigo').textContent=pedido.codigo;
  $('#pix-valor').textContent=r.pacote.rotulo+' · '+r.pacote.nome;
  pixBox.hidden=false;
  status.textContent='Pix gerado para o pedido '+pedido.codigo+'. Pague pelo QR ou copia-e-cola e envie o pedido no botão abaixo.';
  status.className='checkout-status ok';
  pixBox.scrollIntoView({behavior:'smooth',block:'center'});
  return {r,payload};
 }
 $('#c-gerar').addEventListener('click',gerar);
 $('#pix-copiar').addEventListener('click',async()=>{
  const campoEl=$('#pix-copia');campoEl.select();
  try{await navigator.clipboard.writeText(campoEl.value);status.textContent='Pix copia-e-cola copiado.'}
  catch(e){document.execCommand('copy');status.textContent='Pix copia-e-cola selecionado para copiar.'}
  status.className='checkout-status ok';
 });
 function camposEnvio(tipo){
  const gerado=pedido&&pedido.payload?{r:resumo(),payload:pedido.payload}:gerar();
  if(!gerado)return null;
  const {r,payload}=gerado;
  const pago=$('#c-pago')&&$('#c-pago').checked;
  return {
   _subject:(tipo==='comprovante'?'[COMPROVANTE] ':'[PEDIDO] ')+pedido.codigo+' — '+r.pacote.nome+' '+r.pacote.rotulo,
   _replyto:r.email,
   tipo_envio:tipo,codigo_pedido:pedido.codigo,txid_pix:pedido.txid,
   nome:r.nome,email:r.email,whatsapp:r.whats,
   sobrenome_1:r.a,sobrenome_2:r.b||'(um sobrenome só)',cor:r.cor,lema_bordao:r.lema||'(usar sugestão do gerador)',
   pacote:r.pacote.nome,valor:r.pacote.rotulo,
   pagamento_declarado:pago?'Cliente declara já ter pago':'Aguardando pagamento',
   observacoes:r.obs||'-',pix_copia_e_cola:payload
  };
 }
 function enviar(tipo){
  const campos=camposEnvio(tipo);if(!campos)return;
  const arquivo=$('#c-comprovante');
  if(tipo==='comprovante'&&arquivo&&arquivo.files&&arquivo.files.length){
   /* com anexo: submete o próprio formulário (multipart) */
   for(const [k,v] of Object.entries(campos)){
    let input=form.querySelector('[name="'+k+'"]');
    if(!input){input=document.createElement('input');input.type='hidden';input.name=k;form.appendChild(input)}
    input.value=v;
   }
   form.querySelector('[name="_next"]').value=location.origin+location.pathname+'?enviado='+encodeURIComponent(pedido.codigo);
   status.textContent='Enviando pedido e comprovante para a operação…';
   form.submit();return;
  }
  status.textContent='Enviando para a operação…';
  enviarFormulario(campos,location.origin+location.pathname+'?enviado='+encodeURIComponent(pedido.codigo));
 }
 $('#c-enviar').addEventListener('click',()=>enviar('pedido'));
 const btnComp=$('#c-enviar-comprovante');
 if(btnComp)btnComp.addEventListener('click',()=>{
  if($('#c-pago'))$('#c-pago').checked=true;
  enviar('comprovante');
 });
 const mail=$('#c-mailto');
 if(mail)mail.addEventListener('click',e=>{
  const campos=camposEnvio('pedido');if(!campos){e.preventDefault();return}
  const corpo=Object.entries(campos).filter(([k])=>!k.startsWith('_')).map(([k,v])=>k+': '+v).join('\n');
  mail.href=mailtoFallback(campos._subject,corpo);
 });
 pacoteEl.addEventListener('change',()=>{pedido=null;pixBox.hidden=true});
 let voltaLema=0;
 const sugLema=()=>{if(window.BrasaoGerador&&$('#c-lema-sugestao')){$('#c-lema-sugestao').textContent=BrasaoGerador.sugerirLema($('#c-a').value.trim(),$('#c-b').value.trim(),voltaLema);$('#c-lema-contador').textContent=$('#c-lema').value.length+'/42'}};
 ['#c-a','#c-b'].forEach(id=>$(id).addEventListener('input',()=>{voltaLema=0;sugLema()}));
 if($('#c-lema')){$('#c-lema').addEventListener('input',sugLema);
  $('#c-lema-usar').addEventListener('click',()=>{$('#c-lema').value=$('#c-lema-sugestao').textContent;sugLema()});
  $('#c-lema-outra').addEventListener('click',()=>{voltaLema++;sugLema()});}
 sugLema();
}

/* ---------- cotação de peça (pecas.html) ---------- */
function initCotacaoPeca(){
 const btn=$('#p-pedir');if(!btn||!$('#p-nome'))return;
 let cotacao=null;
 btn.addEventListener('click',()=>{
  const nome=$('#p-nome').value.trim(),email=$('#p-email').value.trim(),whats=$('#p-whats').value.trim();
  const a=$('#p-a').value.trim(),b=$('#p-b').value.trim();
  const aviso=$('#p-aviso');
  if(!nome||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||whats.replace(/\D/g,'').length<10||!a){
   aviso.textContent='Para cotar direto pelo site, preencha nome, e-mail válido, WhatsApp com DDD e pelo menos o primeiro sobrenome.';
   return;
  }
  if(!cotacao)cotacao=codigoPedido('COT');
  const peca=document.querySelector('#p-pecas [aria-pressed="true"]')?.textContent||'Peça';
  const cor=document.querySelector('#p-cores [aria-pressed="true"]')?.textContent||'';
  const campos={
   _subject:'[COTAÇÃO DE PEÇA] '+cotacao.codigo+' — '+peca,
   _replyto:email,tipo_envio:'cotacao_peca',codigo_cotacao:cotacao.codigo,
   nome,email,whatsapp:whats,sobrenome_1:a,sobrenome_2:b||'(um sobrenome só)',cor,lema_bordao:($('#p-lema')?$('#p-lema').value.trim().slice(0,42):'')||'(usar sugestão do gerador)',
   peca,preco:'a consultar (cotar peça + frete e confirmar prazo na cotação)',
   quantidade:$('#p-qtd').value.trim()||'1',
   tamanho_medida:$('#p-tam').value.trim()||'-',
   cidade_uf_entrega:$('#p-cidade').value.trim()||'-',
   fluxo:'Cotação no site; Pix integral da arte + peça cotada; arte final direto ao fornecedor/gráfica; fornecedor produz e envia direto ao cliente.'
  };
  aviso.textContent='Enviando cotação '+cotacao.codigo+' para a operação…';
  enviarFormulario(campos,location.origin+location.pathname+'?cotacao='+encodeURIComponent(cotacao.codigo));
 });
 if(params.get('cotacao')){
  const aviso=$('#p-aviso');
  if(aviso)aviso.textContent='Cotação '+params.get('cotacao')+' enviada para a operação. A resposta chega no seu e-mail/WhatsApp com valor e prazo.';
 }
}

document.addEventListener('DOMContentLoaded',()=>{initPedido();initCotacaoPeca()});
window.BrasaoCheckout={PACOTES,pixPayload,crc16,qrSvg,qrMatriz,codigoPedido};
})();
