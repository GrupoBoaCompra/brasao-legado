
/* Brasão Legado — checkout direto no site.
   Pix BR Code (EMV) + QR (qrcode-generator, MIT) no navegador;
   pedido gravado na planilha da operação (Apps Script), fallback mailto. */
(function(){
'use strict';
const PIX_CHAVE='brasao.legado@proton.me';
const OPERACAO='brasao.legado@proton.me';
const SHEETS_ENDPOINT='https://script.google.com/macros/s/AKfycbwbvIABg6265NL6MD_kOlerRkUJu_2BadEYbyLCnd7ga7lp55qyKpfKLYEScsHJCl4h/exec';
const PACOTES={
 essencial:{cartao:'https://checkout2.c6pay.com.br/payment-v2/01MACFYXZVPW8ZTKKJSGKQ0NQW',nome:'Essencial PB',valor:'49.90',rotulo:'R$ 49,90'},
 familia:{cartao:'https://checkout2.c6pay.com.br/payment-v2/01MACFZPG7JDGJEMG87SS9SPKP',nome:'Família Colorido',valor:'89.90',rotulo:'R$ 89,90'},
 legado:{cartao:'https://checkout2.c6pay.com.br/payment-v2/01MACG00FCNQCWNX4GNX58NGQ1',nome:'Legado',valor:'149.90',rotulo:'R$ 149,90'},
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

/* ---------- QR Code: qrcode-generator (Kazuhiko Arase, MIT), local ---------- */
function qrSvg(texto){
 if(typeof qrcode!=='function')throw new Error('Biblioteca QR não carregou');
 const qr=qrcode(0,'M'); /* tipo automático, correção M */
 qr.addData(texto,'Byte');qr.make();
 /* célula 10px, quiet zone 40px = 4 módulos; SVG escalável, payload exato do copia-e-cola */
 return qr.createSvgTag({cellSize:10,margin:40,scalable:true});
}

/* ---------- envio para a planilha de pedidos (Apps Script) ---------- */
async function enviarPlanilha(campos){
 const payload=Object.assign({origem:'site-brasao-legado',enviado_em:new Date().toISOString()},campos);
 const resp=await fetch(SHEETS_ENDPOINT,{method:'POST',redirect:'follow',
  headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
 if(!resp.ok)throw new Error('HTTP '+resp.status);
 const txt=await resp.text();
 try{const j=JSON.parse(txt);if(j&&j.ok===false)throw new Error(j.erro||'planilha recusou')}catch(e){if(e.message&&e.message!=='planilha recusou'&&!/Unexpected|JSON/.test(e.message))throw e}
 return true;
}
function mailtoFallback(assunto,corpo){
 return 'mailto:'+OPERACAO+'?subject='+encodeURIComponent(assunto)+'&body='+encodeURIComponent(corpo);
}
const METALIZADO={valor:29.90,rotulo:'R$ 29,90'};
const fmtBR=v=>'R$ '+v.toFixed(2).replace('.',',');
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
 function metalizadoEstado(){
  const incluso=['legado','elite-legado'].includes(pacoteEl.value);
  const disponivel=!incluso&&pacoteEl.value!=='elite';
  const marcado=disponivel&&!!($('#c-metalizado')&&$('#c-metalizado').checked);
  return {incluso,disponivel,marcado,valor:marcado?METALIZADO.valor:0};
 }
 function resumo(){
  const base=PACOTES[pacoteEl.value],met=metalizadoEstado();
  const total=parseFloat(base.valor)+met.valor;
  const p=Object.assign({},base,{valor:total.toFixed(2),rotulo:fmtBR(total),
   nome:base.nome+(met.marcado?' + metalizado ouro':met.incluso?' (metalizado incluso)':''),
   cartao:met.marcado?null:base.cartao,metalizado:met,valor_base:base.valor});
  return {pacote:p,metalizado:met,
   nome:$('#c-nome').value.trim(),email:$('#c-email').value.trim(),whats:$('#c-whats').value.trim(),cep:(()=>{const d=($('#c-cep')||{value:''}).value.replace(/\D/g,'');return d.length===8?d.slice(0,5)+'-'+d.slice(5):($('#c-cep')||{value:''}).value.trim()})(),cep_entrega:(()=>{const d=($('#c-cep')||{value:''}).value.replace(/\D/g,'');return d.length===8?d.slice(0,5)+'-'+d.slice(5):''})(),entregavel_fisico:pacoteEl.value==='familia'?'poster A3 impresso incluso, frete a parte':pacoteEl.value==='legado'||pacoteEl.value==='elite-legado'?'quadro A3 com moldura incluso, frete a parte':pacoteEl.value==='elite-cor'?'poster A3 impresso incluso, frete a parte':'digital',
   a:$('#c-a').value.trim(),b:$('#c-b').value.trim(),cor:$('#c-cor').value,lema:$('#c-lema')?$('#c-lema').value.trim().slice(0,42):'',
   };
 }
 const cepPedidoEl=$('#c-cep');
 if(cepPedidoEl)cepPedidoEl.addEventListener('input',()=>{const d=cepPedidoEl.value.replace(/\D/g,'').slice(0,8);cepPedidoEl.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d;cepPedidoEl.removeAttribute('aria-invalid')});
 function validar(r){
  const fisico=['familia','legado','elite-cor','elite-legado'].includes(pacoteEl.value);
  if((fisico||r.cep)&&r.cep.replace(/\D/g,'').length!==8){if(cepPedidoEl){cepPedidoEl.setAttribute('aria-invalid','true');cepPedidoEl.focus()}return 'Informe um CEP válido com 8 números para calcular o frete do físico.'}
  if(r.a.length>30||r.b.length>30)return 'Sobrenome com mais de 30 caracteres: abrevie para caber no pedido — nada foi cortado automaticamente.';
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
  status.textContent='Pix gerado para o pedido '+pedido.codigo+'. Pague pelo QR ou copia-e-cola e envie o pedido no botão abaixo. Envio imediato após a confirmação do pagamento.';
  status.className='checkout-status ok';
  pixBox.scrollIntoView({behavior:'smooth',block:'center'});
  return {r,payload};
 }
 $('#c-gerar').addEventListener('click',gerar);
 const btnCartao=$('#c-cartao');
 function atualizarCartao(){const p=resumo().pacote;if(btnCartao){btnCartao.hidden=!p.cartao;if(p.cartao){btnCartao.href=p.cartao;btnCartao.textContent='Pagar no cartão — '+p.rotulo}}}
 if(btnCartao)btnCartao.addEventListener('click',e=>{const g=gerar();if(!g){e.preventDefault();return}const campos=camposEnvio('pedido');if(campos){campos.forma_pagamento='cartao_c6';enviarPlanilha(campos).catch(()=>{})}status.textContent='Abrindo pagamento no cartão do pedido '+pedido.codigo+'. Depois de pagar, volte e clique em Enviar comprovante.';status.className='checkout-status ok'});
 atualizarCartao();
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
   adicional_metalizado:r.metalizado.incluso?'incluso no Legado':r.metalizado.marcado?'sim (+ R$ 29,90)':'nao',valor_adicional_metalizado:r.metalizado.valor.toFixed(2),valor_pacote_base:r.pacote.valor_base,
   tipo:'pedido',produto:r.pacote.nome,quantidade:'1',status:pago?'aguardando confirmacao do pagamento':'aguardando pagamento',mensagem:'Brasao '+r.a+(r.b?' + '+r.b:'')+' · '+r.cor,pacote:r.pacote.nome,valor:r.pacote.valor,valor_rotulo:r.pacote.rotulo,valor_numerico:r.pacote.valor,ja_paguei:pago?'sim':'nao',
   pagamento_declarado:pago?'Cliente declara já ter pago':'Aguardando pagamento',
pix_copia_e_cola:payload
  };
 }
 async function enviar(tipo){
  const campos=camposEnvio(tipo);if(!campos)return;
  const arquivo=$('#c-comprovante');
  if(arquivo&&arquivo.files&&arquivo.files.length)campos.comprovante_arquivo=arquivo.files[0].name+' (enviar pelo botão de e-mail alternativo)';
  status.textContent='Gravando pedido na planilha da operação…';status.className='checkout-status';
  try{
   await enviarPlanilha(campos);
   status.textContent='Pedido '+pedido.codigo+' gravado na operação ('+(campos.ja_paguei==='sim'?'aguardando confirmação do pagamento':'aguardando pagamento')+'). Guarde esse código: ele identifica seu Pix e seu brasão. Envio imediato após a confirmação do pagamento.'+(campos.comprovante_arquivo?' Para anexar o comprovante, use o botão de e-mail alternativo.':'');
   status.className='checkout-status ok';
  }catch(e){
   status.textContent='Não consegui gravar na planilha agora. Use o botão “Alternativa: enviar por e-mail” — ele já vai preenchido com o pedido '+pedido.codigo+'.';
   status.className='checkout-status erro';
  }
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
 function sincronizarMetalizado(){
  const met=metalizadoEstado(),cb=$('#c-metalizado'),nota=$('#c-metalizado-nota');
  if(cb){cb.disabled=!met.disponivel;if(met.incluso)cb.checked=true;if(!met.disponivel&&!met.incluso)cb.checked=false}
  if(nota)nota.textContent=met.incluso?'(inclusa neste pacote)':met.disponivel?'(inclusa no Legado)':'(sem brasão neste pacote)';
  pedido=null;pixBox.hidden=true;atualizarCartao();
 }
 pacoteEl.addEventListener('change',sincronizarMetalizado);
 if($('#c-metalizado'))$('#c-metalizado').addEventListener('change',()=>{
  if($('#c-metalizado').checked&&$('#c-cor'))$('#c-cor').value='Metalizado ouro';
  pedido=null;pixBox.hidden=true;atualizarCartao();
 });
 if($('#c-cor'))$('#c-cor').addEventListener('change',()=>{
  const met=metalizadoEstado();
  if($('#c-cor').value==='Metalizado ouro'&&met.disponivel&&$('#c-metalizado'))$('#c-metalizado').checked=true;
  pedido=null;pixBox.hidden=true;atualizarCartao();
 });
 if(params.get('metalizado')==='1'&&$('#c-metalizado'))$('#c-metalizado').checked=true;
 sincronizarMetalizado();
 let voltaLema=0;
 const sugLema=()=>{if(window.BrasaoGerador&&$('#c-lema-sugestao')){$('#c-lema-sugestao').textContent=BrasaoGerador.sugerirLema($('#c-a').value.trim(),$('#c-b').value.trim(),voltaLema);$('#c-lema-contador').textContent=$('#c-lema').value.length+'/42'}};
 ['#c-a','#c-b'].forEach(id=>$(id).addEventListener('input',()=>{voltaLema=0;sugLema()}));
 if($('#c-lema')){$('#c-lema').addEventListener('input',sugLema);
  $('#c-lema-usar').addEventListener('click',()=>{$('#c-lema').value=$('#c-lema-sugestao').textContent;sugLema()});
  $('#c-lema-outra').addEventListener('click',()=>{voltaLema++;sugLema()});}
 sugLema();
}

/* ---------- pedido de peça (pecas.html) ---------- */
function initCotacaoPeca(){
 const btn=$('#p-pedir');if(!btn||!$('#p-nome'))return;
 const cepEl=$('#p-cep');
 if(cepEl)cepEl.addEventListener('input',()=>{const d=cepEl.value.replace(/\D/g,'').slice(0,8);cepEl.value=d.length>5?d.slice(0,5)+'-'+d.slice(5):d;cepEl.removeAttribute('aria-invalid')});
 let cotacao=null;
 btn.addEventListener('click',async()=>{
  const nome=$('#p-nome').value.trim(),email=$('#p-email').value.trim(),whats=$('#p-whats').value.trim();
  const a=$('#p-a').value.trim(),b=$('#p-b').value.trim();
  const aviso=$('#p-aviso');
  if(a.length>30||b.length>30){aviso.textContent='Sobrenome com mais de 30 caracteres: abrevie para caber no pedido — nada foi cortado automaticamente.';return}
  if(!nome||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||whats.replace(/\D/g,'').length<10||!a){
   aviso.textContent='Para pedir direto pelo site, preencha nome, e-mail válido, WhatsApp com DDD e pelo menos o primeiro sobrenome.';
   return;
  }
  const cepDigitos=cepEl?cepEl.value.replace(/\D/g,''):'';
  if(cepDigitos.length!==8){aviso.textContent='Informe um CEP válido com 8 números para calcular o frete.';if(cepEl){cepEl.setAttribute('aria-invalid','true');cepEl.focus()}return}
  const cep=cepDigitos.slice(0,5)+'-'+cepDigitos.slice(5);if(cepEl)cepEl.value=cep;
  if(!$('#p-tam').value){aviso.textContent='Escolha o tamanho/opção do fornecedor.';$('#p-tam').focus();return}
  if(!cotacao)cotacao=codigoPedido('COT');
  const pecaEl=document.querySelector('#p-pecas [aria-pressed="true"]');const peca=(pecaEl?.textContent||'Peça').split(' · ')[0];const precoPeca=parseFloat(pecaEl?.dataset.preco||'0');const qtd=Math.max(1,parseInt($('#p-qtd').value,10)||1);
  const cor=document.querySelector('#p-cores [aria-pressed="true"]')?.textContent||'';
  const campos={
   _subject:'[PEDIDO DE PEÇA] '+cotacao.codigo+' — '+peca,
   _replyto:email,tipo:'pedido_peca',tipo_envio:'pedido_peca',status:'aguardando frete/prazo',produto:peca,valor:(precoPeca*qtd).toFixed(2),mensagem:'Peca '+peca+' x'+qtd+' · brasao '+a+(b?' + '+b:'')+' · '+cor,codigo_cotacao:cotacao.codigo,
   nome,email,whatsapp:whats,sobrenome_1:a,sobrenome_2:b||'(um sobrenome só)',cor,lema_bordao:($('#p-lema')?$('#p-lema').value.trim().slice(0,42):'')||'(usar sugestão do gerador)',
   peca,preco_peca:precoPeca.toFixed(2),preco_peca_rotulo:'R$ '+precoPeca.toFixed(2).replace('.',','),subtotal_pecas:(precoPeca*qtd).toFixed(2),arte:'à parte (R$ 49,90 PB / R$ 89,90 cor / R$ 149,90 Legado)',frete:'à parte, confirmar pelo CEP antes do Pix',
   quantidade:String(qtd),
   tamanho_medida:$('#p-tam').value,
   opcao_fornecedor:$('#p-tam').value,
   cep,cep_entrega:cep,
   fluxo:'Pedido no site; Pix integral da arte + peça (preço fechado) + frete confirmado; arte final direto ao fornecedor/gráfica; fornecedor produz e envia direto ao cliente.'
  };
  aviso.textContent='Enviando o pedido '+cotacao.codigo+' para a planilha de pedidos da operação (Google Sheets)…';
  btn.disabled=true;const rotuloBtn=btn.textContent;btn.textContent='Enviando pedido…';
  try{await enviarPlanilha(campos);
   aviso.textContent='Pedido '+cotacao.codigo+' recebido e gravado na planilha da operação: '+peca+' · '+campos.opcao_fornecedor+' · CEP '+cep+' · '+campos.preco_peca_rotulo+' (arte e frete à parte). Nada foi cobrado agora; a operação confirma frete e prazo no seu e-mail/WhatsApp antes do Pix.';
   btn.textContent='Pedido enviado ✓';
  }catch(e){
   aviso.innerHTML='Não consegui gravar na planilha agora. <a href="'+mailtoFallback(campos._subject,Object.entries(campos).filter(([k])=>!k.startsWith('_')).map(([k,v])=>k+': '+v).join('\n'))+'">Enviar por e-mail</a> já preenchido.';
   btn.disabled=false;btn.textContent=rotuloBtn;
  }
 });
 if(params.get('cotacao')){
  const aviso=$('#p-aviso');
  if(aviso)aviso.textContent='Pedido de peça '+params.get('cotacao')+' enviado para a operação. A resposta chega no seu e-mail/WhatsApp com frete e prazo.';
 }
}

document.addEventListener('DOMContentLoaded',()=>{initPedido();initCotacaoPeca()});
window.BrasaoCheckout={PACOTES,METALIZADO,pixPayload,crc16,qrSvg,codigoPedido,SHEETS_ENDPOINT};
})();
