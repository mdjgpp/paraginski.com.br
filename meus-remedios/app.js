/* Meus remédios: tudo roda neste navegador. Nada é enviado para servidor. */
(function(){
var F=window.MR_FONTES,R=window.MR_REMEDIOS,C=window.MR_COMBOS,G=window.MR_REGRAS;
var CHAVE='paraginski_meus_remedios_v1';
var LOCAL=/\b(creme|pomada|gel|shampoo|xampu|colirio|spray|topico|vaginal|ovulo|adesivo de nicotina)\b/;

function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* Índice de nomes */
var POR_ID={},NOMES=[];
R.forEach(function(r){POR_ID[r[0]]={id:r[0],nome:r[1],g:r[2]};
  [r[0],r[1].replace(/\(.*?\)/g,'')].concat(r[3]).forEach(function(a){a=norm(a);if(a)NOMES.push([a,[r[0]]])})});
Object.keys(C).forEach(function(k){NOMES.push([norm(k),C[k]])});
NOMES.sort(function(a,b){return b[0].length-a[0].length});

function reconhecer(texto){
  var t=' '+norm(texto)+' ',ids=[];
  NOMES.forEach(function(n){if(t.indexOf(' '+n[0]+' ')>-1)n[1].forEach(function(i){if(ids.indexOf(i)<0)ids.push(i)})});
  if(!ids.length){t.trim().split(' ').forEach(function(tok){if(tok.length<6)return;
    NOMES.forEach(function(n){var a=n[0];if(a.indexOf(' ')>-1||a.length<6)return;
      if(a.indexOf(tok)===0||tok.indexOf(a)===0)n[1].forEach(function(i){if(ids.indexOf(i)<0)ids.push(i)})})})}
  return {ids:ids,local:LOCAL.test(' '+norm(texto)+' ')};
}

/* Guardar só neste aparelho */
var mem=null;
function ler(){try{var v=localStorage.getItem(CHAVE);if(v)return JSON.parse(v)}catch(e){}return mem||{nome:'',alergias:'',itens:[]}}
function salvar(d){mem=d;try{localStorage.setItem(CHAVE,JSON.stringify(d))}catch(e){}}
var dados=ler();

/* Conferir combinações */
function conferir(itens){
  var usos=[];
  itens.forEach(function(it,ix){var r=reconhecer(it.n);if(r.local)return;r.ids.forEach(function(id){usos.push({ix:ix,id:id,g:POR_ID[id].g})})});
  function de(grupos){return usos.filter(function(u){return u.g.some(function(x){return grupos.indexOf(x)>-1})})}
  var achou={},out=[];
  G.forEach(function(rg){
    var env=[];
    if(rg.tipo==='par'){var A=de(rg.a),B=de(rg.b);A.forEach(function(a){B.forEach(function(b){if(a.id!==b.id){env.push(a,b)}})})}
    else if(rg.tipo==='trio'){var A1=de(rg.a),B1=de(rg.b),C1=de(rg.c);A1.forEach(function(a){B1.forEach(function(b){C1.forEach(function(c){if(a.id!==b.id&&b.id!==c.id&&a.id!==c.id)env.push(a,b,c)})})})}
    else if(rg.tipo==='conta'){var L=de(rg.a),dist={};L.forEach(function(u){dist[u.id]=1});if(Object.keys(dist).length>=rg.n)env=L}
    else if(rg.tipo==='igual'){var vis={};usos.forEach(function(u){if(vis[u.id]!==undefined&&vis[u.id]!==u.ix)env.push(u,usos.filter(function(x){return x.id===u.id})[0]);if(vis[u.id]===undefined)vis[u.id]=u.ix})}
    if(!env.length)return;
    if(rg.salvoSe&&achou[rg.salvoSe])return;
    achou[rg.id]=1;
    var ix=[];env.forEach(function(u){if(ix.indexOf(u.ix)<0)ix.push(u.ix)});ix.sort(function(a,b){return a-b});
    var dup=rg.tipo==='igual'?env.map(function(u){return POR_ID[u.id].nome}).filter(function(v,i,a){return a.indexOf(v)===i}):[];
    out.push({r:rg,itens:ix.map(function(i){return itens[i].n}),extra:dup.length?': '+dup.join(', '):''});
  });
  out.sort(function(a,b){return (a.r.nivel==='alto'?0:1)-(b.r.nivel==='alto'?0:1)});
  return out;
}

/* Tela */
var $=function(s){return document.querySelector(s)};
function fontesHTML(fs){if(!fs.length)return'';return'<p class="mr-src">Fonte: '+fs.map(function(k){return'<a href="'+esc(F[k].u)+'" rel="noopener" target="_blank">'+esc(F[k].t)+'</a>'}).join('; ')+'</p>'}

function desenhar(){
  var itens=dados.itens,lista=$('#mr-lista'),av=$('#mr-avisos');
  $('#mr-nome').value=dados.nome||'';$('#mr-alergias').value=dados.alergias||'';
  if(!itens.length){lista.innerHTML='<p class="mr-vazio">Nenhum remédio ainda. Comece pelo que você toma todo dia.</p>'}
  else lista.innerHTML=itens.map(function(it,i){var r=reconhecer(it.n),tag;
    if(r.local)tag='<span class="mr-tag">Uso local (pele, olho ou nariz): o site não confere</span>';
    else if(r.ids.length)tag='<span class="mr-tag ok">Reconhecido: '+esc(r.ids.map(function(x){return POR_ID[x].nome}).join(' + '))+'</span>';
    else tag='<span class="mr-tag no">O site não reconheceu este nome e não conferiu</span>';
    var det=[it.d,it.q,it.p?'para '+it.p:''].filter(Boolean).map(esc).join(' · ');
    return'<li><div><b>'+esc(it.n)+'</b>'+(det?'<span>'+det+'</span>':'')+tag+'</div><button type="button" class="mr-x" data-i="'+i+'" aria-label="Tirar '+esc(it.n)+' da lista">Tirar</button></li>'}).join('');
  var res=conferir(itens),nao=itens.filter(function(it){var r=reconhecer(it.n);return !r.ids.length&&!r.local}).length;
  var h='';
  if(itens.length<2){h='<p class="mr-vazio">Os avisos aparecem aqui quando a lista tiver dois remédios ou mais.</p>'}
  else if(!res.length){h='<div class="mr-ok"><b>O site não encontrou nenhuma das combinações que ele confere.</b> Isso não quer dizer que a combinação é segura: o site olha só uma lista curta de combinações perigosas comuns. O médico e o farmacêutico conferem tudo.</div>'}
  else{h='<p class="mr-urg">Sangramento que não para, falta de ar, desmaio, confusão ou dor no peito: ligue <b>192</b>.</p>'+res.map(function(x){var alto=x.r.nivel==='alto';
    return'<article class="mr-av '+(alto?'alto':'')+'"><span class="mr-nv">'+(alto?'Importante':'Atenção')+'</span><h3>'+esc(x.r.t+(x.extra||''))+'</h3><p class="mr-qm">Na sua lista: '+esc(x.itens.join(', '))+'</p><p>'+esc(x.r.o)+'</p><p class="mr-fz"><b>O que fazer:</b> não pare nem mude nenhum remédio por conta própria. Mostre este aviso para o médico que receitou ou para o farmacêutico.</p>'+fontesHTML(x.r.f)+'</article>'}).join('')}
  if(nao)h+='<p class="mr-nao">'+(nao===1?'1 remédio da lista não foi reconhecido e não foi conferido.':nao+' remédios da lista não foram reconhecidos e não foram conferidos.')+' Confira o nome na caixa do remédio ou pergunte ao farmacêutico.</p>';
  av.innerHTML=h;
  /* Folha para imprimir */
  $('#pr-nome').textContent=dados.nome||'';$('#pr-alergias').textContent=dados.alergias||'';
  $('#pr-data').textContent=new Date().toLocaleDateString('pt-BR');
  $('#pr-tab').innerHTML=itens.map(function(it){return'<tr><td>'+esc(it.n)+'</td><td>'+esc(it.d)+'</td><td>'+esc(it.q)+'</td><td>'+esc(it.p)+'</td></tr>'}).join('')||'<tr><td colspan="4">&nbsp;</td></tr>';
  $('#pr-av').innerHTML=res.length?res.map(function(x){return'<li><b>'+(x.r.nivel==='alto'?'Importante':'Atenção')+':</b> '+esc(x.r.t+(x.extra||''))+' ('+esc(x.itens.join(', '))+')</li>'}).join(''):'<li>Nenhuma das combinações que o site confere.</li>';
}

$('#mr-form').addEventListener('submit',function(e){e.preventDefault();var n=$('#mr-n').value.trim();if(!n){$('#mr-n').focus();return}
  dados.itens.push({n:n,d:$('#mr-d').value.trim(),q:$('#mr-q').value.trim(),p:$('#mr-p').value.trim()});salvar(dados);this.reset();desenhar();$('#mr-n').focus()});
$('#mr-lista').addEventListener('click',function(e){var b=e.target.closest('.mr-x');if(!b)return;dados.itens.splice(+b.getAttribute('data-i'),1);salvar(dados);desenhar()});
['nome','alergias'].forEach(function(k){$('#mr-'+k).addEventListener('input',function(){dados[k]=this.value;salvar(dados);$('#pr-'+k).textContent=this.value})});
$('#mr-print').addEventListener('click',function(){window.print()});
$('#mr-copiar').addEventListener('click',function(){var b=this,res=conferir(dados.itens);
  var t='MEUS REMÉDIOS'+(dados.nome?': '+dados.nome:'')+'\nAtualizada em '+new Date().toLocaleDateString('pt-BR')+'\nAlergias: '+(dados.alergias||'não informado')+'\n\n'+
    dados.itens.map(function(it){return'• '+[it.n,it.d,it.q,it.p?'para '+it.p:''].filter(Boolean).join(' · ')}).join('\n')+
    (res.length?'\n\nCombinações para conversar com o médico ou o farmacêutico:\n'+res.map(function(x){return'• '+x.r.t+(x.extra||'')+' ('+x.itens.join(', ')+')'}).join('\n'):'')+
    '\n\nLista feita em paraginski.com.br/meus-remedios';
  function ok(){b.textContent='Lista copiada';setTimeout(function(){b.textContent='Copiar a lista'},2500)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,function(){prompt('Copie a lista:',t)});else prompt('Copie a lista:',t)});
$('#mr-apagar').addEventListener('click',function(){if(!confirm('Apagar a lista deste aparelho?'))return;dados={nome:'',alergias:'',itens:[]};try{localStorage.removeItem(CHAVE)}catch(e){}mem=null;desenhar()});

/* Sugestões de nomes */
$('#mr-sug').innerHTML=R.map(function(r){return'<option value="'+esc(r[1])+'">'}).join('');

/* Lista completa do que o site confere */
$('#mr-todas').innerHTML=G.map(function(rg){return'<li><b>'+(rg.nivel==='alto'?'Importante':'Atenção')+':</b> '+esc(rg.t)+'. '+esc(rg.o)+fontesHTML(rg.f)+'</li>'}).join('');

desenhar();
})();
