{
/* ===== Referências (nomes oficiais em português do jogo) ===== */
const EL = {
  terra:{n:'Terra',c:'#b07a3e'}, chama:{n:'Chamas',c:'#ff5a36'}, mar:{n:'Mar',c:'#2f8cff'}, natureza:{n:'Natureza',c:'#3fbf4f'},
  eletrico:{n:'Elétrico',c:'#ffd400'}, gelo:{n:'Gelo',c:'#8fe3ff'}, metal:{n:'Metálico',c:'#a8b3bf'}, sombrio:{n:'Sombrio',c:'#8a5be0'},
  luz:{n:'Luz',c:'#fff3a8'}, guerra:{n:'Guerra',c:'#d0473f'}, puro:{n:'Puro',c:'#f4f4f4'}, lenda:{n:'Lendário',c:'#ffb02e'},
  primal:{n:'Primordial',c:'#ff7b2e'}, vento:{n:'Vento',c:'#9be7d8'}, tempo:{n:'Tempo',c:'#56c6ff'}, alegria:{n:'Felicidade',c:'#ff9bd2'},
  caos:{n:'Caos',c:'#7fe04c'}, sonho:{n:'Sonho',c:'#b6a2ff'}, alma:{n:'Alma',c:'#5cd6c0'}, magia:{n:'Magia',c:'#e25cff'}, beleza:{n:'Beleza',c:'#ff6fa0'}
};
const {RAR}=MOTOR;
const PERKS = [{v:0,n:'Sem vantagem'},{v:1,n:'Básica'},{v:2,n:'Avançada'}];

const D = window.DRAGOES || [];
const POR = new Map(D.map(d=>[d.k,d]));
/* Casais confirmados no jogo: os do arquivo confirmados.js + os registrados neste navegador */
const CHAVE_REG='criadouro-confirmados';
const lerRegs=()=>{ try{ return JSON.parse(localStorage.getItem(CHAVE_REG)||'[]'); }catch(e){ return []; } };
const gravaRegs=l=>{ try{ localStorage.setItem(CHAVE_REG,JSON.stringify(l)); }catch(e){} };
const parKey=(a,b)=>[a,b].sort().join('+');
function confDe(a,b){ const k=parKey(a.k,b.k);
  return lerRegs().find(c=>parKey(c.a,c.b)===k) || (window.CONFIRMADOS||[]).find(c=>parKey(c.a,c.b)===k) || null; }
const M = MOTOR.criaMotor(D, window.TABELA||{}, confDe);
const CRIAVEIS = M.CRIAVEIS;
const $ = s=>document.querySelector(s);
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sem = s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
const pct = p=>p<0.1?'<0,1':p.toFixed(1).replace('.',',');

/* ===== Estado ===== */
const CFG0 = ()=>({lv:40,emp:0,perk:0,qt:1});
let S = {pais:[null,null], cfg:[CFG0(),CFG0()], aba:'inicio', alvo:null, alvoLv:40, calculado:false};

/* ===== Imagens ===== */
function silhueta(d){
  const cs=d.el.map(e=>EL[e]?.c||'#888'), id='g'+d.k+Math.random().toString(36).slice(2,6);
  const st=cs.map((c,i)=>`<stop offset="${cs.length>1?i/(cs.length-1):0}" stop-color="${c}"/>`).join('');
  return `<svg viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${st}</linearGradient></defs><ellipse cx="60" cy="94" rx="34" ry="5" fill="#0006"/><path fill="url(#${id})" stroke="#0008" stroke-width="2" d="M30 70c-8-2-14-10-12-20 6 6 12 6 16 4-6-10-2-24 10-30-2 8 2 12 6 14 2-10 10-18 22-18-4 6-4 10 0 14 8-4 18-2 24 6-8 0-12 4-12 8 10 2 16 10 16 20-6-4-12-4-16-2 2 8-2 16-10 20l4 10h-10l-4-8c-6 2-14 2-20 0l-4 8H40l4-10c-6-2-10-6-14-6z"/></svg>`;
}
/* As fotos ficam em folhas de 16 colunas (folhas/folhaN.webp); cada dragão aponta para [folha, posição]. */
const FOLHAS = window.FOLHAS||[];
/* Fotos em SVG: o quadro é sempre quadrado e o dragão fica inteiro e centralizado, sem esticar.
   Folhas pequenas: 16 colunas de 128 px. Folhas HD (hd/hN.webp): 4x4 de 256 px, na mesma ordem.
   Na versão HD a foto pequena aparece na hora e a HD cobre por cima quando termina de carregar. */
const NSPR = D.reduce((m,d)=>d.img?Math.max(m,d.img[0]*256+d.img[1]+1):m,0);
function foto(d,hd){
  if(!d) return '';
  if(d.imgx) return `<img src="extras/${esc(d.k)}.webp" alt="" loading="lazy">`;
  if(!d.img) return silhueta(d);
  const [f,i]=d.img, lin=FOLHAS[f]||16, c=i%16, l=Math.floor(i/16), nome=esc(d.nome);
  const peq=`<image href="folhas/folha${f}.webp" x="${-c*128}" y="${-l*128}" width="2048" height="${lin*128}"/>`;
  if(!hd) return `<svg class="spr" viewBox="0 0 128 128" role="img" aria-label="${nome}">${peq}</svg>`;
  const g=f*256+i, h=g>>4, j=g&15, linH=Math.min(4,Math.ceil((NSPR-h*16)/4));
  return `<svg class="spr hd" viewBox="0 0 128 128" role="img" aria-label="${nome}">${peq}<image href="hd/h${h}.webp" x="${-(j%4)*128}" y="${-(j>>2)*128}" width="512" height="${linH*128}"/></svg>`;
}
/* Ícones oficiais dos elementos (Wiki de Dragon City), em el/<elemento>.webp */
const icEl = (e,cls='ic-el')=>EL[e]?`<img class="${cls}" src="el/${e}.webp" alt="" loading="lazy">`:'';
const tagsEl = d=>d.el.map(e=>`<span class="tag">${icEl(e)}${esc(EL[e]?.n||e)}</span>`).join('');
const rar = d=>`<span class="rar" style="background:${RAR[d.rar].c}">${RAR[d.rar].n}</span>`;
const bolinhas = d=>`<div class="els">${d.el.map(e=>`<span title="${esc(EL[e]?.n||e)}">${icEl(e)}</span>`).join('')}</div>`;

/* ===== Motor de cruzamento =====
   Regras (Wiki Dragon City, Breeding/Chart e Breeding/Facts):
   1. Só nascem dragões marcados como criáveis.
   2. Todos os elementos do filhote precisam existir em pelo menos um dos pais.
   3. Cada pai precisa contribuir com pelo menos um elemento do filhote.
   4. Dragões com elemento Lendário são curingas: contribuem qualquer elemento e ignoram nível mínimo.
   5. Almas Gêmeas só nascem do casal específico.
   6. Elementais puros de elementos opostos não cruzam.
   Chances: peso por raridade, ajustado pelo poder de cruzamento (estimativa). */
const poderPai=(d,c)=>M.poderPai(d,c);
const poderTotal = ()=>Math.min(100,Math.round(poderPai(S.pais[0],S.cfg[0])+poderPai(S.pais[1],S.cfg[1])));
const cruzar=(a,b,lv,poder)=>M.cruzar(a,b,lv,poder);

/* ===== Cartões dos pais ===== */
const opcoes=(arr,sel)=>arr.map(o=>`<option value="${o.v}"${o.v==sel?' selected':''}>${o.n}</option>`).join('');
const NIVEIS=Array.from({length:70},(_,i)=>({v:i+1,n:i+1}));
const EMP=Array.from({length:6},(_,i)=>({v:i,n:i}));
const QT=Array.from({length:3},(_,i)=>({v:i+1,n:i+1}));
const VAZIO=`<svg viewBox="0 0 120 100"><path fill="#1b2a40" d="M30 70c-8-2-14-10-12-20 6 6 12 6 16 4-6-10-2-24 10-30-2 8 2 12 6 14 2-10 10-18 22-18-4 6-4 10 0 14 8-4 18-2 24 6-8 0-12 4-12 8 10 2 16 10 16 20-6-4-12-4-16-2 2 8-2 16-10 20l4 10h-10l-4-8c-6 2-14 2-20 0l-4 8H40l4-10c-6-2-10-6-14-6z"/><text x="60" y="62" text-anchor="middle" font-size="44" font-weight="700" fill="#f4c14d">?</text></svg>`;
const ultPai=[null,null];
function desenhaPai(i){
  const d=S.pais[i], c=S.cfg[i], novo=d&&ultPai[i]!==d.k; ultPai[i]=d?d.k:null;
  $('#pai'+(i+1)).innerHTML=`
  <div class="pai-cab"><i>0${i+1}</i><b>PAI ${i+1}</b><button data-esc="${i}">${d?'Trocar':'+ Escolher'}</button></div>
  <div class="palco">${d?`<button class="foto${novo?' novo':''}" data-esc="${i}" aria-label="Trocar dragão">${foto(d,1)}</button>`:`<button class="vazio" data-esc="${i}">${VAZIO}Escolher dragão</button>`}</div>
  <div class="pai-nome">${d?esc(d.nome):(i?'Escolha o segundo pai':'Escolha o primeiro pai')}${d?`<div class="tags">${rar(d)}${tagsEl(d)}</div>`:''}</div>
  <div class="secao">PODER DE CRUZAMENTO · ${Math.round(poderPai(d,c))} pts</div>
  <div class="campos">
    <label class="campo"><span>Nível<em>Nível do pai</em></span><select id="lv${i}" data-k="lv" data-i="${i}">${opcoes(NIVEIS,c.lv)}</select></label>
    <label class="campo"><svg class="ic" viewBox="0 0 24 24"><path fill="#f4c14d" d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/></svg><span>Fortalecer<em>Nível de fortalecimento</em></span><select id="emp${i}" data-k="emp" data-i="${i}">${opcoes(EMP,c.emp)}</select></label>
    <label class="campo largo"><span class="medalha" style="width:24px;height:26px;flex:none"></span><span>Vantagem de procriação<em>Básica ou avançada</em></span><select id="perk${i}" data-k="perk" data-i="${i}">${opcoes(PERKS,c.perk)}</select></label>
    ${c.perk?`<label class="campo"><span>Quantidade<em>Vantagens equipadas</em></span><select id="qt${i}" data-k="qt" data-i="${i}">${opcoes(QT,c.qt)}</select></label>`:''}
  </div>`;
}
function atualiza(){
  desenhaPai(0); desenhaPai(1);
  const ok=S.pais[0]&&S.pais[1];
  $('#bt-calc').disabled=!ok;
  const st=$('#status-pais'); st.textContent=ok?'● Pais prontos':(S.pais[0]||S.pais[1]?'◐ Falta um pai':'○ Escolha os dois pais'); st.classList.toggle('ok',!!ok);
  const p=poderTotal(); $('#med-poder').style.width=p+'%'; conta($('#txt-poder'),p,' / 100');
  $('#niveis-poder').innerHTML=['E','L','M'].map(r=>`<li class="${p>=RAR[r].req?'on':''}"><i style="background:${RAR[r].c}"></i>${r==='M'?'Mítico e Heroico':RAR[r].n} · ${RAR[r].req}</li>`).join('');
  if(S.calculado&&ok) resultado(); else $('#bloco-res').hidden=true;
  salva();
}

/* Números que contam até o valor (respeita quem pediu menos movimento) */
const MENOS = matchMedia('(prefers-reduced-motion: reduce)').matches;
function conta(el,ate,suf=''){ const de=+(el.dataset.v||0); el.dataset.v=ate;
  if(MENOS||de===ate){ el.textContent=ate.toLocaleString('pt-BR')+suf; return; }
  const t0=performance.now(), dur=600; cancelAnimationFrame(el._raf);
  const passo=t=>{ const k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3); el.textContent=Math.round(de+(ate-de)*e).toLocaleString('pt-BR')+suf; if(k<1) el._raf=requestAnimationFrame(passo); };
  el._raf=requestAnimationFrame(passo); }
/* ===== Resultado ===== */
function resultado(){
  const [a,b]=S.pais, lv=Math.min(S.cfg[0].lv,S.cfg[1].lv), r=cruzar(a,b,lv,poderTotal()), res=r.lista;
  $('#bloco-res').hidden=false;

  $('#tit-res').textContent=`${a.nome} + ${b.nome}: ${res.length} filhote${res.length===1?'':'s'} possíve${res.length===1?'l':'is'}`;
  const txtConf=r.conf?`<span class="selo">✔ Confirmado no jogo</span> ${r.conf.filhos.length} filhotes vistos no jogo (marcados com ✔ Jogo) somados aos do site. ${esc(r.conf.fonte||'')}. Configuração registrada: ${esc(r.conf.cfg||'—')}${r.conf.potRef?` (potência ${r.conf.potRef.toFixed(3).replace('.',',')} no jogo)`:''}.<br>`:'';
  $('#fonte-res').innerHTML=txtConf+(r.fonte==='reserva'?'<b>Nenhum híbrido possível</b> com esses elementos. Pela wiki, o jogo devolve o elemental do primeiro elemento do pai: com o pai 1 à esquerda, sai o elemental dele.':r.fonte==='tabela'?'<b>Lista exata da wiki</b> para dois dragões de um elemento só (tabela de cruzamentos). As porcentagens são estimadas.':(res.length?'Resultado pelas regras de elementos da wiki. As porcentagens são estimadas.':'<b>Sem dados na wiki para este casal.</b> Dragões de um elemento só como Caos, Alma, Felicidade, Sonho, Magia e Beleza não nascem de cruzamento, e a wiki não informa o que sai quando são usados como pais.'));
  const porR={}; res.forEach(x=>porR[x.d.rar]=(porR[x.d.rar]||0)+x.p);
  $('#barra-poss').innerHTML=res.map(x=>`<div title="${esc(x.d.nome)} — ${pct(x.p)}%" style="width:${x.p}%;background:${RAR[x.d.rar].c}">${x.p>=7?Math.round(x.p)+'%':''}</div>`).join('');
  $('#legenda').innerHTML=Object.entries(porR).sort((x,y)=>RAR[x[0]].o-RAR[y[0]].o).map(([k,p])=>`<span><i style="background:${RAR[k].c}"></i>${RAR[k].n} <b>${pct(p)}%</b></span>`).join('');
  const f=sem($('#filtro-res').value||''), l=res.filter(x=>sem(x.d.nome).includes(f));
  $('#grade-res').innerHTML=l.length?l.map(x=>`<div class="res${x.jogo?' jogo':''}"><div class="mini">${foto(x.d)}</div><div><span class="pct">${pct(x.p)}%</span>${x.jogo?'<span class="selo mini-selo">✔ Jogo</span>':''}<b>${esc(x.d.nome)}</b><div class="meta">${rar(x.d)}${tagsEl(x.d)}</div><span class="tempo">⏱ ${esc(x.d.tempo||'—')}${x.d.alma?' · Almas Gêmeas':''}${x.d.nivel?` · pais nível ${x.d.nivel}+`:''}</span></div><span class="fio" style="width:${Math.max(3,x.p)}%;background:${RAR[x.d.rar].c}"></span></div>`).join(''):'<p class="vazio-res">Nenhum filhote encontrado.</p>';
  $('#trancados').innerHTML=r.trancados.length?`<h3>🔒 Ainda bloqueados (${r.trancados.length})</h3><p class="nota">Esses dragões podem nascer deste casal, mas pedem pais de nível maior ou mais poder de cruzamento.</p><div class="grade-res">${r.trancados.filter(x=>sem(x.d.nome).includes(f)).map(x=>`<div class="res tranc"><div class="mini">${foto(x.d)}</div><div>${x.jogo?'<span class="selo mini-selo">✔ Jogo</span>':''}<b>${esc(x.d.nome)}</b><div class="meta">${rar(x.d)}${tagsEl(x.d)}</div><span class="tempo">${x.tipo==='nivel'?`Pais precisam de nível ${x.req}+`:x.tipo==='conf'?(x.req?`Requer potência ${x.req.toFixed(3).replace('.',',')} no jogo`:'Bloqueado no jogo com essa configuração'):`Precisa de ${x.req} pts de poder`}</span></div></div>`).join('')}</div>`:'';
}

/* ===== Seletor (modal) com busca, filtros e paginação ===== */
let alvoModal=null, fEl=new Set(), fRar=new Set(), soCria=false, limite=120;
function chips(box,onChange){
  box.innerHTML=Object.keys(EL).map(k=>`<button class="chip${fEl.has(k)?' on':''}" data-el="${k}">${icEl(k,'ic-el ic-chip')}${EL[k].n}</button>`).join('')
   +'<span class="sep"></span>'+Object.entries(RAR).map(([k,r])=>`<button class="chip${fRar.has(k)?' on':''}" data-rar="${k}"><i style="background:${r.c};border-radius:3px"></i>${r.n}</button>`).join('')
   +`<span class="sep"></span><button class="chip${soCria?' on':''}" data-cria="1">Só criáveis</button>`+((fEl.size||fRar.size||soCria)?'<button class="chip limpa" data-limpa="1">Limpar filtros</button>':'');
  box.onclick=e=>{const b=e.target.closest('.chip'); if(!b) return;
    if(b.dataset.limpa){fEl.clear();fRar.clear();soCria=false;}
    else if(b.dataset.cria) soCria=!soCria;
    else { const s=b.dataset.el?fEl:fRar,k=b.dataset.el||b.dataset.rar; s.has(k)?s.delete(k):s.add(k); }
    limite=120; chips(box,onChange); onChange(); };
}
function filtrados(q){
  q=sem(q||'');
  return D.filter(d=>(!q||sem(d.nome).includes(q)||sem(d.en).includes(q))&&[...fEl].every(e=>d.el.includes(e))&&(!fRar.size||fRar.has(d.rar))&&(!soCria||d.cria))
    .sort((a,b)=>RAR[a.rar].o-RAR[b.rar].o||a.nome.localeCompare(b.nome,'pt'));
}
/* Coleção: dragões que o jogador marcou como seus (só neste navegador) */
const CHAVE_COL='criadouro-colecao';
let TENHO=new Set(); try{ TENHO=new Set(JSON.parse(localStorage.getItem(CHAVE_COL)||'[]')); }catch(e){}
const gravaCol=()=>{ try{ localStorage.setItem(CHAVE_COL,JSON.stringify([...TENHO])); }catch(e){} };
const seloTenho=d=>TENHO.has(d.k)?'<span class="tenho-selo" title="Você tem">✔</span>':'';
const cardD=(d,btn)=>`<${btn?'button':'div'} class="card-d${TENHO.has(d.k)?' tenho':''}"${btn?` data-k="${esc(d.k)}"`:''}>${seloTenho(d)}<div class="mini">${foto(d)}</div><b>${esc(d.nome)}</b>${bolinhas(d)}${rar(d)}${d.cria?'':'<small class="nc">não criável</small>'}</${btn?'button':'div'}>`;
function grade(box,lista,btn){
  box.innerHTML=(lista.length?lista.slice(0,limite).map(d=>cardD(d,btn)).join(''):'<p class="vazio-res">Nenhum dragão encontrado.</p>')
    +(lista.length>limite?`<button class="bt-sec mais" data-mais="1">Mostrar mais (${lista.length-limite} restantes)</button>`:'');
}
function gradeModal(){ const n=fEl.size+fRar.size+(soCria?1:0); $('#bt-filtros-modal').textContent=n?`Filtros (${n})`:'Filtros'; const l=filtrados($('#modal-busca').value); $('#cont-modal').textContent=l.length+' dragões'; grade($('#grade-modal'),l,true); }
function abreModal(alvo){
  alvoModal=alvo; limite=120; $('#modal').hidden=false; $('#modal-busca').value=''; document.body.classList.add('modal-aberto');
  $('#filtros-modal').classList.remove('abre'); $('#bt-filtros-modal').setAttribute('aria-expanded','false');
  $('#modal-tit').textContent=alvo==='alvo'?'Qual dragão você quer obter?':`Escolher pai ${alvo+1}`;
  if(alvo==='alvo') soCria=true;
  chips($('#filtros-modal'),gradeModal); gradeModal(); if(innerWidth>700) setTimeout(()=>$('#modal-busca').focus(),30);
}
const fechaModal=()=>{ $('#modal').hidden=true; document.body.classList.remove('modal-aberto'); };
$('#bt-filtros-modal').onclick=e=>{ const f=$('#filtros-modal'), ab=f.classList.toggle('abre'); e.currentTarget.setAttribute('aria-expanded',ab); };
$('#modal-busca').addEventListener('input',()=>{limite=120;gradeModal();});
$('#modal-fechar').onclick=fechaModal;
$('#modal').addEventListener('click',e=>{
  if(e.target.id==='modal') return fechaModal();
  if(e.target.closest('[data-mais]')){ limite+=240; return gradeModal(); }
  const b=e.target.closest('.card-d[data-k]'); if(!b) return; const d=POR.get(b.dataset.k);
  if(alvoModal==='alvo'){ S.alvo=d.k; desenhaAlvo(); salva(); } else { S.pais[alvoModal]=d; atualiza(); }
  fechaModal();
});
addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('#modal').hidden) fechaModal(); });

/* ===== Aba Cruzar ===== */
$('.pais').addEventListener('click',e=>{ const b=e.target.closest('[data-esc]'); if(b) abreModal(+b.dataset.esc); });
$('.pais').addEventListener('change',e=>{ const s=e.target; if(!s.dataset.k) return; S.cfg[+s.dataset.i][s.dataset.k]=+s.value; atualiza(); });
$('#bt-calc').onclick=()=>{
  S.calculado=true; atualiza(); const box=$('#bloco-res'); box.scrollIntoView({behavior:'smooth',block:'start'});
  if(MENOS) return;
  const ovo=document.querySelector('.marca svg').outerHTML.replace(/id="h/g,'id="c').replace(/url\(#h/g,'url(#c');
  const ch=document.createElement('div'); ch.className='chocando'; ch.innerHTML=ovo+'<span>Chocando os ovos…</span>';
  const filhos=[...box.children]; filhos.forEach(x=>x.style.display='none'); box.prepend(ch);
  setTimeout(()=>{ ch.remove(); filhos.forEach(x=>x.style.display=''); resultado(); },900);
};
$('#bt-trocar').onclick=()=>{ S.pais.reverse(); S.cfg.reverse(); atualiza(); };
$('#bt-limpar').onclick=()=>{ S.pais=[null,null]; S.cfg=[CFG0(),CFG0()]; S.calculado=false; atualiza(); };
$('#filtro-res').addEventListener('input',()=>S.calculado&&resultado());


/* ===== Registrar o que o jogo mostra ===== */
let reg=null; // {filhos:[], bloq:Set}
function abreRegistro(){
  const [a,b]=S.pais; if(!a||!b) return;
  const c=confDe(a,b);
  reg={filhos:c?[...c.filhos]:[], bloq:new Set(c?.bloq||[])};
  $('#reg').hidden=false; $('#reg-busca').value=''; desenhaReg(); $('#reg').scrollIntoView({behavior:'smooth',block:'start'});
}
function desenhaReg(){
  const [a,b]=S.pais;
  $('#reg-tit').textContent=`${a.nome} + ${b.nome}`;
  $('#reg-sel').innerHTML=reg.filhos.length?reg.filhos.map(k=>{const d=POR.get(k); return `<div class="reg-it${reg.bloq.has(k)?' bl':''}"><span class="mini">${foto(d)}</span><b>${esc(d.nome)}</b><label><input type="checkbox" data-bl="${esc(k)}"${reg.bloq.has(k)?' checked':''}> Indisponível</label><button data-rm="${esc(k)}" aria-label="Remover">✕</button></div>`;}).join(''):'<p class="nota">Nenhum filhote marcado ainda. Busque abaixo e toque para adicionar.</p>';
  const q=sem($('#reg-busca').value||'');
  const l=q.length<2?[]:D.filter(d=>!reg.filhos.includes(d.k)&&(sem(d.nome).includes(q)||sem(d.en).includes(q))).slice(0,24);
  $('#reg-res').innerHTML=l.map(d=>`<button class="card-d" data-add="${esc(d.k)}"><div class="mini">${foto(d)}</div><b>${esc(d.nome)}</b>${rar(d)}</button>`).join('')||(q.length>=2?'<p class="nota">Nada encontrado.</p>':'');
}
$('#reg-busca').addEventListener('input',desenhaReg);
$('#reg').addEventListener('click',e=>{
  const ad=e.target.closest('[data-add]'), rm=e.target.closest('[data-rm]');
  if(ad){ reg.filhos.push(ad.dataset.add); desenhaReg(); }
  if(rm){ reg.filhos=reg.filhos.filter(k=>k!==rm.dataset.rm); reg.bloq.delete(rm.dataset.rm); desenhaReg(); }
});
$('#reg').addEventListener('change',e=>{ const k=e.target.dataset.bl; if(!k) return; e.target.checked?reg.bloq.add(k):reg.bloq.delete(k); desenhaReg(); });
$('#reg-cancela').onclick=()=>{ $('#reg').hidden=true; };
$('#reg-salva').onclick=()=>{
  const [a,b]=S.pais; if(!reg.filhos.length){ $('#reg-msg').textContent='Marque pelo menos um filhote.'; return; }
  const c=S.cfg; const l=lerRegs().filter(x=>parKey(x.a,x.b)!==parKey(a.k,b.k));
  l.push({a:a.k,b:b.k,filhos:reg.filhos,bloq:[...reg.bloq],cfg:`pai 1: nível ${c[0].lv}, fortalecer ${c[0].emp}, ${PERKS[c[0].perk].n}; pai 2: nível ${c[1].lv}, fortalecer ${c[1].emp}, ${PERKS[c[1].perk].n}`,poderRef:poderTotal(),fonte:`Registrado neste navegador em ${new Date().toLocaleDateString('pt-BR')}`});
  gravaRegs(l); $('#reg').hidden=true; S.calculado=true; atualiza(); desenhaMeus();
};
const REPO='https://github.com/VictorRocha-3103/calculadora-dragon-city';
const regTexto=l=>JSON.stringify(l.map(c=>({...c,nomes:[POR.get(c.a)?.en,POR.get(c.b)?.en,'=>',...c.filhos.map(k=>POR.get(k)?.en)]})));
function linkEnvio(l){
  const nome=k=>POR.get(k)?.nome||k;
  const titulo=l.length===1?`Registro: ${nome(l[0].a)} + ${nome(l[0].b)}`:`Registros de cruzamento (${l.length} casais)`;
  const linhas=l.map(c=>`### ${nome(c.a)} + ${nome(c.b)}\n- Pais: ${c.cfg}\n- Filhotes: ${c.filhos.map(k=>nome(k)+((c.bloq||[]).includes(k)?' (indisponível)':'')).join(', ')}`).join('\n\n');
  let corpo=`Registros feitos na tela “Possíveis resultados” do jogo.\n\n${linhas}\n\n<details><summary>Dados para o site</summary>\n\n\`\`\`json\n${regTexto(l)}\n\`\`\`\n</details>\n\nSe puder, anexe aqui o print da tela do jogo.`;
  if(corpo.length>6000) corpo=corpo.slice(0,6000)+'\n…(texto cortado: use “Copiar registros” e cole o resto aqui)';
  return `${REPO}/issues/new?title=${encodeURIComponent(titulo)}&body=${encodeURIComponent(corpo)}`;
}
function desenhaMeus(){
  const l=lerRegs(), box=$('#meus');
  box.innerHTML=`<h3>Meus registros (${l.length})</h3><p class="nota">Casais que você registrou a partir da tela “Possíveis resultados” do jogo. Ficam salvos só neste navegador. Toque em “Enviar para o site” para eles entrarem no site para todos: abre um pedido já preenchido no GitHub do projeto (precisa de uma conta gratuita). Sem conta, use “Copiar registros” e mande o texto para o dono do site.</p>`
   +l.map((c,i)=>{const a=POR.get(c.a),b=POR.get(c.b); return `<div class="meu"><span>${esc(a?.nome||c.a)} + ${esc(b?.nome||c.b)} → ${c.filhos.length} filhotes${c.bloq.length?` (${c.bloq.length} indisponíveis)`:''}</span><button data-del="${i}">Apagar</button></div>`;}).join('')
   +`<div class="meus-acoes">${l.length?`<a class="bt-calc bt-envia" href="${linkEnvio(l)}" target="_blank" rel="noopener">↗ Enviar para o site</a>`:''}<button class="bt-sec" id="copia-regs"${l.length?'':' disabled'}>Copiar registros</button><span id="copia-msg" class="nota"></span></div>`;
}
$('#meus').addEventListener('click',async e=>{
  const del=e.target.closest('[data-del]');
  if(del){ const l=lerRegs(); l.splice(+del.dataset.del,1); gravaRegs(l); desenhaMeus(); if(S.calculado) atualiza(); return; }
  if(e.target.id==='copia-regs'){
    const txt=regTexto(lerRegs());
    try{ await navigator.clipboard.writeText(txt); $('#copia-msg').textContent='Copiado.'; }
    catch(err){ $('#copia-msg').textContent='Não deu para copiar automaticamente: selecione o texto abaixo.'; $('#meus').insertAdjacentHTML('beforeend',`<textarea class="busca" rows="4" readonly>${esc(txt)}</textarea>`); }
  }
});
$('#bt-registrar').onclick=abreRegistro;
desenhaMeus();

/* ===== Aba Como obter ===== */
$('#alvo-nivel').innerHTML=opcoes(NIVEIS,S.alvoLv);
function desenhaAlvo(){
  const t=POR.get(S.alvo), box=$('#alvo-res');
  if(t&&t.onde){ $('#alvo-esc').innerHTML=`${foto(t,1)}<span>${esc(t.nome)}</span>`; box.innerHTML=`<p class="vazio-res">${esc(t.nome)} só nasce ${t.onde==='santuario'?'no Santuário de Procriação':'no Mundo Antigo'}, não no cruzamento normal.</p>`; return; }
  $('#alvo-esc').innerHTML=t?`${foto(t,1)}<span>${esc(t.nome)}</span>`:`${VAZIO}<span>Escolher dragão</span>`;
  if(!t){ box.innerHTML='<p class="vazio-res">Escolha um dragão para ver os melhores casais.</p>'; return; }
  const cab=`<div class="alvo-info"><h3>${esc(t.nome)}</h3><div class="meta">${rar(t)}${tagsEl(t)}</div><p class="nota">${esc(t.en)}${t.tempo?' · cruzamento: '+esc(t.tempo):''}</p></div>`;
  if(!t.cria){ box.innerHTML=cab+`<p class="vazio-res">${esc(t.nome)} não nasce de cruzamento. Ele vem de eventos, loja, Árvore da Vida (orbes) ou recompensas.</p>`; return; }
  if(t.alma){ box.innerHTML=cab+`<p class="nota">Dragão de Almas Gêmeas: nasce somente deste casal.</p>`+t.alma.map(([x,y])=>par(POR.get(x),POR.get(y),null)).join(''); return; }
  const pw=0, lv=S.alvoLv;
  // Pais candidatos: dragões cujos elementos estão todos dentro dos elementos do alvo (são os que dão maior chance)
  const cand=D.filter(d=>d.el.every(e=>t.el.includes(e)));
  const pares=[];
  for(let i=0;i<cand.length;i++) for(let j=i;j<cand.length;j++){
    const res=cruzar(cand[i],cand[j],lv,pw), r=res.lista.find(x=>x.d.k===t.k), tr=res.trancados.find(x=>x.d.k===t.k);
    if(r) pares.push({a:cand[i],b:cand[j],p:r.p,conf:!!r.jogo});
    else if(tr) pares.push({a:cand[i],b:cand[j],p:0,tr,conf:!!tr.jogo});
  }
  pares.sort((x,y)=>(y.conf?1:0)-(x.conf?1:0)||y.p-x.p||(x.a.cria+x.b.cria<y.a.cria+y.b.cria?-1:1));
  const top=pares.slice(0,40);
  const req=RAR[t.rar].req;
  box.innerHTML=cab+(req?`<p class="aviso">Por ser ${RAR[t.rar].n}, este dragão só aparece com ${req}+ pts de poder de cruzamento. Use pais fortes, fortalecidos ou com vantagens.</p>`:'')
   +(top.length?`<p class="nota">${pares.length} casais com elementos dentro de ${t.el.map(e=>EL[e].n).join(' / ')} podem gerar ${esc(t.nome)}. Mostrando ${top.length}, da maior para a menor chance (nível ${lv}, sem bônus de poder).</p>`+top.map(x=>par(x.a,x.b,x.p,x)).join('')
   :`<p class="vazio-res">Nenhum casal simples encontrado. Tente um pai com elemento Lendário (curinga) junto de um dragão com um dos elementos: ${t.el.map(e=>EL[e].n).join(', ')}.</p>`);
}
function par(a,b,p,x){
  if(!a||!b) return '';
  return `<div class="par"><div class="lado"><div class="mini">${foto(a)}</div><div><b>${esc(a.nome)}</b><div class="meta">${rar(a)}</div></div></div><span class="mais">+</span><div class="lado"><div class="mini">${foto(b)}</div><div><b>${esc(b.nome)}</b><div class="meta">${rar(b)}</div></div></div><div class="pct">${x&&x.conf?'<span class="selo">✔ Jogo</span><br>':''}${x&&x.tr?`<small>${x.tr.tipo==='conf'&&x.tr.req?'Requer potência '+x.tr.req.toFixed(3).replace('.',','):x.tr.tipo==='nivel'?'Pais nível '+x.tr.req+'+':'Precisa de '+x.tr.req+' pts'}</small>`:p==null?'Casal exclusivo':pct(p)+'%'}<br><button data-a="${esc(a.k)}" data-b="${esc(b.k)}">Usar casal</button></div></div>`;
}
$('#alvo-esc').onclick=()=>abreModal('alvo');
$('#alvo-nivel').onchange=e=>{S.alvoLv=+e.target.value; desenhaAlvo(); salva();};
$('#alvo-res').addEventListener('click',e=>{ const b=e.target.closest('button[data-a]'); if(!b) return;
  S.pais=[POR.get(b.dataset.a),POR.get(b.dataset.b)]; S.cfg.forEach(c=>c.lv=S.alvoLv); S.calculado=true; mudaAba('cruzar'); atualiza(); });

/* ===== Aba Todos ===== */
function gradeLista(){ const l=filtrados($('#busca-lista').value); $('#cont-lista').textContent=`${l.length} de ${D.length} dragões`; grade($('#grade-lista'),l,false); }
$('#busca-lista').addEventListener('input',()=>{limite=120;gradeLista();});
$('#grade-lista').addEventListener('click',e=>{ if(e.target.closest('[data-mais]')){ limite+=240; gradeLista(); } });


/* ===== Aba Rotas: lista por imagem + rota em etapas a partir dos elementais ===== */
const ROTAS = window.ROTAS||{};
let rSel=null, rLim=20, rRar=new Set();
function rotaInfo(d){ const r=ROTAS[d.k]; return r?{prof:r[0],p:r[3]}:null; }
function listaRotas(){
  const q=sem($('#busca-rota').value||'');
  return D.filter(d=>(!q||sem(d.nome).includes(q)||sem(d.en).includes(q))&&(!rRar.size||rRar.has(d.rar)))
    .sort((a,b)=>(ROTAS[b.k]?1:0)-(ROTAS[a.k]?1:0)||a.nome.localeCompare(b.nome,'pt'));
}
function desenhaListaRotas(){
  const l=listaRotas();
  $('#r-itens').innerHTML=l.slice(0,rLim).map(d=>{ const r=rotaInfo(d);
    const sub=r?(r.prof===0?'Elemental inicial':`${r.prof} etapa${r.prof>1?"s":""} · ${RAR[d.rar].n}`):(d.onde?(d.onde==='santuario'?'Só no Santuário':'Só no Mundo Antigo'):d.cria?'Precisa de pai especial':'Não nasce de cruzamento');
    const pc=r&&r.prof?`<span class="r-pct">${pct(r.p)}%</span>`:'';
    return `<button class="r-item${rSel===d.k?' on':''}" data-k="${esc(d.k)}"><span class="mini">${foto(d)}</span><span class="r-txt"><b>${esc(d.nome)}${TENHO.has(d.k)?' <span class="tem">✔</span>':''}</b><small>${sub}</small></span>${pc}<span class="r-seta">›</span></button>`; }).join('')||'<p class="vazio-res">Nada encontrado.</p>';
  $('#r-mais').hidden=l.length<=rLim;
  $('#r-cont').textContent=`${Math.min(rLim,l.length)} / ${l.length} dragões mostrados`;
}
function receitas(k,acc=new Map()){
  const r=ROTAS[k]; if(!r||!r[0]||acc.has(k)) return acc;
  receitas(r[1],acc); receitas(r[2],acc); acc.set(k,{a:r[1],b:r[2],p:r[3],prof:r[0]}); return acc;
}
function paiTxt(k){ const r=ROTAS[k]; const d=POR.get(k);
  if(!r) return d&&d.cria?'Pai gerado':'Obtido fora do cruzamento'; return r[0]===0?'Pai inicial':'Pai gerado'; }
function desenhaRota(){
  const box=$('#r-painel'), t=POR.get(rSel);
  if(!t){ box.innerHTML='<div class="r-vazio">Escolha um dragão na lista para ver a rota de cruzamento.</div>'; return; }
  const cab=(extra)=>`<div class="r-cab"><span class="mini">${foto(t,1)}</span><div><small>ROTA PARA</small><h2>${esc(t.nome)}</h2><div class="meta">${rar(t)}${tagsEl(t)}</div></div>${extra||''}</div>`;
  const r=ROTAS[t.k];
  if(!r){ box.innerHTML=cab()+`<p class="vazio-res">${esc(t.nome)} ${t.onde?(t.onde==='santuario'?'só nasce no Santuário de Procriação':'só nasce no Mundo Antigo'):t.cria?'é criável, mas precisa de um pai que não nasce de cruzamento (por exemplo de Felicidade, Caos ou Lendário). Use a aba “Como obter um dragão” para ver casais diretos':'não nasce de cruzamento: vem de eventos, loja, orbes ou recompensas'}.</p>`; return; }
  if(r[0]===0){ box.innerHTML=cab()+`<p class="vazio-res">${esc(t.nome)} é um elemental básico. Compre na loja ou cruze dois dragões ${esc(EL[t.el[0]].n)}.</p>`; return; }
  const rec=receitas(t.k), etapas=new Map();
  for(const [k,x] of rec){ if(!etapas.has(x.prof)) etapas.set(x.prof,[]); etapas.get(x.prof).push([k,x]); }
  const iniciais=new Set(); for(const [,x] of rec) for(const p of [x.a,x.b]) if(!ROTAS[p]||ROTAS[p][0]===0) iniciais.add(p);
  const chips=`<div class="r-num"><span><b>${etapas.size}</b>ETAPAS</span><span><b>${rec.size}</b>RECEITAS</span><span><b>${iniciais.size}</b>PAIS INICIAIS</span></div>`;
  const final=rec.get(t.k), A=POR.get(final.a), B=POR.get(final.b);
  const linha=(k,x,ultima)=>{ const a=POR.get(x.a), b=POR.get(x.b), c=POR.get(k), req=RAR[c.rar].req;
    return `<div class="r-rec${ultima?' sel':''}">${ultima?'<span class="r-sel">✓ ESCOLHIDA</span>':''}
      <div class="r-d"><span class="mini">${foto(a)}</span><b>${esc(a.nome)}</b><small${TENHO.has(a.k)?' class="tem"':''}>${TENHO.has(a.k)?'✔ Você tem':paiTxt(a.k)}</small></div><span class="r-op">+</span>
      <div class="r-d"><span class="mini">${foto(b)}</span><b>${esc(b.nome)}</b><small${TENHO.has(b.k)?' class="tem"':''}>${TENHO.has(b.k)?'✔ Você tem':paiTxt(b.k)}</small></div><span class="r-op">→</span>
      <div class="r-d"><span class="mini">${foto(c)}</span><b>${esc(c.nome)}</b><small class="${TENHO.has(c.k)?'tem':'ouro'}">${TENHO.has(c.k)?'✔ Você já tem':'Resultado da etapa'}</small></div>
      <div class="r-p"><b>${c.alma?'Casal exclusivo':pct(x.p)+'%'}</b><small>Nível mínimo ${c.nivel||4}${req&&!c.alma?` · poder ${req}+`:''}</small></div></div>`; };
  box.innerHTML=cab(chips)+[...etapas.keys()].sort((x,y)=>x-y).map((e,i)=>`<div class="r-etapa"><div class="r-et-cab"><span class="num">${i+1}</span><div><b>Etapa ${i+1}</b><small>${i?'Usa pelo menos um dragão gerado em etapa anterior.':'Cruze a partir dos pais iniciais.'}</small></div><span class="r-qt">${etapas.get(e).length} RECEITA${etapas.get(e).length>1?'S':''}</span></div>${etapas.get(e).map(([k,x])=>linha(k,x,k===t.k)).join('')}</div>`).join('')
   +`<div class="r-final"><div><small>RECEITA ESCOLHIDA</small><h3>${esc(A.nome)} + ${esc(B.nome)}</h3><p class="nota">${t.alma?'Almas Gêmeas: só este casal gera o dragão.':`<b class="ouro">${pct(final.p)}%</b> de chance estimada com os dois pais no nível 40, sem vantagens.`}</p></div><button class="bt-calc r-usar" data-a="${esc(A.k)}" data-b="${esc(B.k)}">→ Usar este casal na calculadora</button></div>`;
}
$('#busca-rota').addEventListener('input',()=>{rLim=20;desenhaListaRotas();});
$('#r-mais').onclick=()=>{rLim+=40;desenhaListaRotas();};
$('#filtros-rota').innerHTML=Object.entries(RAR).map(([k,r])=>`<button class="chip" data-rar="${k}"><i style="background:${r.c};border-radius:3px"></i>${r.n}</button>`).join('');
$('#filtros-rota').onclick=e=>{const b=e.target.closest('.chip'); if(!b) return; const k=b.dataset.rar; rRar.has(k)?rRar.delete(k):rRar.add(k); b.classList.toggle('on'); rLim=20; desenhaListaRotas();};
$('#r-itens').addEventListener('click',e=>{const b=e.target.closest('.r-item'); if(!b) return; rSel=b.dataset.k; S.rota=rSel; desenhaListaRotas(); desenhaRota(); salva();
  if(innerWidth<900) $('#r-painel').scrollIntoView({behavior:'smooth'});});
$('#r-painel').addEventListener('click',e=>{const b=e.target.closest('.r-usar'); if(!b) return;
  S.pais=[POR.get(b.dataset.a),POR.get(b.dataset.b)]; S.calculado=true; mudaAba('cruzar'); atualiza(); $('#bloco-res').scrollIntoView({behavior:'smooth'});});

/* ===== Aba Populares ===== */
const POP = window.POPULARES||{buscados:[],feitos:[]};
function desenhaPopulares(){
  $('#pop-buscados').innerHTML=POP.buscados.map(([k],i)=>{ const d=POR.get(k), r=ROTAS[k]; if(!d) return '';
    const a=r&&POR.get(r[1]), b=r&&POR.get(r[2]);
    return `<button class="pop-card" data-k="${esc(k)}"><span class="pop-pos">${i+1}</span><span class="mini">${foto(d)}</span><b>${esc(d.nome)}</b><span class="meta">${rar(d)}</span>${a&&b?`<small>${esc(a.nome)} + ${esc(b.nome)}</small>`:''}</button>`; }).join('');
  $('#pop-feitos').innerHTML=POP.feitos.map(([ka,kb,kf,n],i)=>{ const a=POR.get(ka), b=POR.get(kb), f=POR.get(kf); if(!a||!b||!f) return '';
    return `<div class="pop-par"><span class="pop-pos">${i+1}</span>
      <span class="r-d"><span class="mini">${foto(a)}</span><b>${esc(a.nome)}</b></span><span class="r-op">+</span>
      <span class="r-d"><span class="mini">${foto(b)}</span><b>${esc(b.nome)}</b></span><span class="r-op">→</span>
      <span class="r-d"><span class="mini">${foto(f)}</span><b>${esc(f.nome)}</b><small class="ouro">${RAR[f.rar].n}</small></span>
      <span class="pop-acao"><small>Usado em ${n} rotas</small><button class="bt-sec" data-a="${esc(ka)}" data-b="${esc(kb)}">Usar casal</button></span></div>`; }).join('');
}
$('#pop-buscados').addEventListener('click',e=>{ const b=e.target.closest('.pop-card'); if(!b) return; S.rota=rSel=b.dataset.k; mudaAba('rotas'); });
$('#pop-feitos').addEventListener('click',e=>{ const b=e.target.closest('button[data-a]'); if(!b) return;
  S.pais=[POR.get(b.dataset.a),POR.get(b.dataset.b)]; S.calculado=true; mudaAba('cruzar'); atualiza(); $('#bloco-res').scrollIntoView({behavior:'smooth'}); });

/* ===== Aba Minha coleção ===== */
let colLim=120, colSo=false, podeLim=30, podeCache={sig:'',lista:[]}, podeJob=0;
function desenhaResumoCol(){
  const tem=D.filter(d=>TENHO.has(d.k)).length;
  $('#col-total').innerHTML=`<b>${tem}</b><span>de ${D.length} dragões</span>`;
  $('#col-rar').innerHTML=Object.entries(RAR).map(([k,r])=>{ const todos=D.filter(d=>d.rar===k), n=todos.filter(d=>TENHO.has(d.k)).length; if(!todos.length) return '';
    return `<div class="col-barra"><div class="col-b-cab"><span><i style="background:${r.c}"></i>${r.n}</span><b>${n} / ${todos.length}</b></div><div class="col-b"><span style="width:${(n/todos.length*100).toFixed(1)}%;background:${r.c}"></span></div><small>${n===todos.length?'Completo!':`Faltam ${todos.length-n}`}</small></div>`; }).join('');
}
function gradeCol(){
  const l=filtrados($('#busca-col').value).filter(d=>!colSo||TENHO.has(d.k));
  $('#cont-col').textContent=`${l.length} dragões`;
  $('#grade-col').innerHTML=(l.length?l.slice(0,colLim).map(d=>`<button class="card-d col-card${TENHO.has(d.k)?' tenho':''}" data-k="${esc(d.k)}" aria-pressed="${TENHO.has(d.k)}">${seloTenho(d)}<div class="mini">${foto(d)}</div><b>${esc(d.nome)}</b>${bolinhas(d)}${rar(d)}</button>`).join(''):'<p class="vazio-res">Nenhum dragão encontrado.</p>')
    +(l.length>colLim?`<button class="bt-sec mais" data-mais="1">Mostrar mais (${l.length-colLim} restantes)</button>`:'');
}
/* Testa todos os casais da coleção (em pedaços, para não travar a tela) e guarda o melhor casal de cada dragão novo */
function desenhaPode(){
  const meus=D.filter(d=>TENHO.has(d.k)), sig=[...TENHO].sort().join(','), box=$('#col-pode');
  if(!meus.length){ podeJob++; box.innerHTML='<p class="vazio-res">Marque abaixo os dragões que você tem para ver o que dá para cruzar.</p>'; $('#col-pode-mais').hidden=true; return; }
  if(podeCache.sig===sig){ mostraPode(); return; }
  const job=++podeJob, melhor=new Map(), cfg=CFG0(); let i=0;
  box.innerHTML='<p class="vazio-res">Calculando os cruzamentos da sua coleção…</p>'; $('#col-pode-mais').hidden=true;
  const passo=()=>{ if(job!==podeJob) return; const fim=performance.now()+30;
    for(;i<meus.length&&performance.now()<fim;i++) for(let j=i;j<meus.length;j++){
      const a=meus[i], b=meus[j], pw=Math.min(100,poderPai(a,cfg)+poderPai(b,cfg));
      for(const x of cruzar(a,b,40,pw).lista){ if(TENHO.has(x.d.k)) continue; const m=melhor.get(x.d.k); if(!m||x.p>m.p) melhor.set(x.d.k,{d:x.d,a,b,p:x.p,jogo:x.jogo}); } }
    if(i<meus.length){ box.innerHTML=`<p class="vazio-res">Calculando… ${Math.round(i/meus.length*100)}%</p>`; setTimeout(passo,0); return; }
    podeCache={sig,lista:[...melhor.values()].sort((x,y)=>RAR[y.d.rar].o-RAR[x.d.rar].o||y.p-x.p)}; podeLim=30; mostraPode(); };
  passo();
}
function mostraPode(){
  const l=podeCache.lista, box=$('#col-pode');
  box.innerHTML=l.length?`<p class="nota">${l.length} dragões novos ao seu alcance. Os mais raros aparecem primeiro.</p>`+l.slice(0,podeLim).map(x=>`<div class="pop-par col-par">
      <span class="r-d"><span class="mini">${foto(x.a)}</span><b>${esc(x.a.nome)}</b></span><span class="r-op">+</span>
      <span class="r-d"><span class="mini">${foto(x.b)}</span><b>${esc(x.b.nome)}</b></span><span class="r-op">→</span>
      <span class="r-d"><span class="mini">${foto(x.d)}</span><b>${esc(x.d.nome)}</b><small class="ouro">${RAR[x.d.rar].n}${x.jogo?' · ✔ Jogo':''}</small></span>
      <span class="pop-acao"><small>${pct(x.p)}% de chance</small><button class="bt-sec" data-a="${esc(x.a.k)}" data-b="${esc(x.b.k)}">Usar casal</button></span></div>`).join('')
    :'<p class="vazio-res">Nenhum dragão novo sai dos casais da sua coleção. Marque mais dragões ou veja as rotas.</p>';
  $('#col-pode-mais').hidden=l.length<=podeLim;
}
function desenhaColecao(){ chips($('#filtros-col'),()=>{colLim=120;gradeCol();}); desenhaResumoCol(); gradeCol(); desenhaPode(); }
function mudouCol(){ gravaCol(); desenhaResumoCol(); gradeCol(); clearTimeout(mudouCol.t); mudouCol.t=setTimeout(desenhaPode,600); }
$('#busca-col').addEventListener('input',()=>{colLim=120;gradeCol();});
$('#grade-col').addEventListener('click',e=>{
  if(e.target.closest('[data-mais]')){ colLim+=240; gradeCol(); return; }
  const b=e.target.closest('.col-card'); if(!b) return; const k=b.dataset.k; TENHO.has(k)?TENHO.delete(k):TENHO.add(k); mudouCol(); });
$('#col-basicos').onclick=()=>{ Object.values(M.ELEMENTAL).forEach(d=>TENHO.add(d.k)); mudouCol(); };
$('#col-so').onclick=e=>{ colSo=!colSo; e.target.classList.toggle('on',colSo); e.target.textContent=colSo?'Mostrar todos':'Mostrar só os que tenho'; colLim=120; gradeCol(); };
/* Confirmação em dois toques (janelas de confirmação podem ser bloqueadas quando o site está incorporado) */
$('#col-limpa').onclick=e=>{ const b=e.target; if(!TENHO.size) return;
  if(!b.dataset.ok){ b.dataset.ok=1; b.textContent='Toque de novo para desmarcar tudo'; setTimeout(()=>{ delete b.dataset.ok; b.textContent='Desmarcar todos'; },4000); return; }
  delete b.dataset.ok; b.textContent='Desmarcar todos'; TENHO.clear(); mudouCol(); };
$('#col-pode-mais').onclick=()=>{ podeLim+=30; mostraPode(); };
$('#col-pode').addEventListener('click',e=>{ const b=e.target.closest('button[data-a]'); if(!b) return;
  S.pais=[POR.get(b.dataset.a),POR.get(b.dataset.b)]; S.calculado=true; mudaAba('cruzar'); atualiza(); $('#bloco-res').scrollIntoView({behavior:'smooth'}); });

/* ===== Aba Início ===== */
const ATALHOS=[
  ['cruzar','Cruzar pais','Escolha dois dragões e veja a barra de possibilidades com cada filhote.'],
  ['alvo','Como obter um dragão','Diga qual dragão você quer e veja os casais com mais chance.'],
  ['rotas','Rotas por dragão','O caminho em etapas desde os elementais até o dragão escolhido.'],
  ['populares','Populares','Os dragões mais buscados e os cruzamentos mais feitos.'],
  ['colecao','Minha coleção','Marque o que você tem e descubra o que dá para cruzar agora.'],
  ['habilidades','Habilidades','Ataques, especiais e contra quais elementos cada dragão é forte.'],
  ['lista','Todos os dragões','A enciclopédia com fotos, elementos e raridades.']];
const icAba=a=>document.querySelector(`.aba[data-aba="${a}"] svg`)?.outerHTML||'';
const nConf=()=>new Set([...(window.CONFIRMADOS||[]),...lerRegs()].map(c=>parKey(c.a,c.b))).size;
function desenhaInicio(){
  const pop=(POP.buscados||[]).map(([k])=>POR.get(k)).filter(Boolean);
  $('#hero-arte').innerHTML=`<div class="hero-ovo">${document.querySelector('.marca svg').outerHTML.replace(/id="h/g,'id="i').replace(/url\(#h/g,'url(#i')}</div>`
    +pop.slice(0,6).map((d,i)=>`<span class="hero-d hd${i}">${foto(d,1)}</span>`).join('');
  $('#ini-num').innerHTML=[[D.length,'dragões na base'],[CRIAVEIS.length,'nascem de cruzamento'],[Object.keys(ROTAS).length,'rotas prontas'],[nConf(),'casais confirmados no jogo']]
    .map(([n,t])=>`<div><b data-ate="${n}">0</b><span>${t}</span></div>`).join('');
  document.querySelectorAll('#ini-num b').forEach(b=>conta(b,+b.dataset.ate));
  const cont=[];
  if(S.pais[0]&&S.pais[1]) cont.push(`<button class="ini-c" data-ir="cruzar"><span class="ini-c-fotos"><span class="mini">${foto(S.pais[0])}</span><span class="mini">${foto(S.pais[1])}</span></span><span><small>Continuar cruzamento</small><b>${esc(S.pais[0].nome)} + ${esc(S.pais[1].nome)}</b></span><span class="r-seta">›</span></button>`);
  const rt=POR.get(S.rota); if(rt) cont.push(`<button class="ini-c" data-rota="${esc(rt.k)}"><span class="ini-c-fotos"><span class="mini">${foto(rt)}</span></span><span><small>Última rota vista</small><b>${esc(rt.nome)}</b></span><span class="r-seta">›</span></button>`);
  if(TENHO.size) cont.push(`<button class="ini-c" data-ir="colecao"><span class="ini-c-ic">${icAba('colecao')}</span><span><small>Sua coleção</small><b>${TENHO.size} dragão${TENHO.size>1?'es':''} marcado${TENHO.size>1?'s':''}</b></span><span class="r-seta">›</span></button>`);
  $('#ini-cont').innerHTML=cont.length?`<h2 class="ini-tit">Continuar de onde parou</h2><div class="ini-cont-l">${cont.join('')}</div>`:'';
  $('#ini-cards').innerHTML=ATALHOS.map(([a,t,d])=>`<button class="ini-card" data-ir="${a}"><span class="ini-ic">${icAba(a)}</span><b>${t}</b><p>${d}</p><span class="ini-ir">Abrir →</span></button>`).join('');
  $('#ini-alta').innerHTML=pop.slice(0,8).map((d,i)=>{ const r=ROTAS[d.k], a=r&&POR.get(r[1]), b=r&&POR.get(r[2]);
    return `<button class="pop-card" data-rota="${esc(d.k)}"><span class="pop-pos">${i+1}</span><span class="mini">${foto(d)}</span><b>${esc(d.nome)}</b><span class="meta">${rar(d)}</span>${a&&b?`<small>${esc(a.nome)} + ${esc(b.nome)}</small>`:''}</button>`; }).join('');
}
/* Busca da tela inicial: leva para a rota (ou para "Como obter" quando não há rota) */
let sugL=[];
function abreDragao(k){ const d=POR.get(k); if(!d) return;
  if(ROTAS[k]&&ROTAS[k][0]){ S.rota=rSel=k; mudaAba('rotas'); scrollTo({top:0}); }
  else { S.alvo=k; mudaAba('alvo'); scrollTo({top:0}); } }
function desenhaSug(){
  const q=sem($('#busca-inicio').value.trim()), box=$('#sug-inicio');
  if(q.length<2){ box.hidden=true; return; }
  sugL=D.filter(d=>sem(d.nome).includes(q)||sem(d.en).includes(q))
    .sort((a,b)=>(sem(a.nome).replace(/^dragao (d[aeo]s? )?/,'').startsWith(q)?0:1)-(sem(b.nome).replace(/^dragao (d[aeo]s? )?/,'').startsWith(q)?0:1)||(ROTAS[b.k]?1:0)-(ROTAS[a.k]?1:0)||a.nome.localeCompare(b.nome,'pt')).slice(0,7);
  box.innerHTML=sugL.length?sugL.map((d,i)=>`<button class="sug-it${i?'':' on'}" data-k="${esc(d.k)}"><span class="mini">${foto(d)}</span><span><b>${esc(d.nome)}</b><small>${esc(d.en)}</small></span>${rar(d)}<small class="sug-dest">${ROTAS[d.k]&&ROTAS[d.k][0]?'Ver rota':d.cria?'Ver casais':'Como obter'}</small></button>`).join(''):'<p class="vazio-res">Nenhum dragão com esse nome.</p>';
  box.hidden=false;
}
$('#busca-inicio').addEventListener('input',desenhaSug);
$('#busca-inicio').addEventListener('keydown',e=>{
  const its=[...document.querySelectorAll('#sug-inicio .sug-it')]; if(!its.length) return; let i=its.findIndex(x=>x.classList.contains('on'));
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); its[i]?.classList.remove('on'); i=(i+(e.key==='ArrowDown'?1:-1)+its.length)%its.length; its[i].classList.add('on'); }
  if(e.key==='Enter'){ e.preventDefault(); abreDragao(its[Math.max(0,i)].dataset.k); }
  if(e.key==='Escape') $('#sug-inicio').hidden=true; });
$('#sug-inicio').addEventListener('click',e=>{ const b=e.target.closest('.sug-it'); if(b) abreDragao(b.dataset.k); });
document.addEventListener('click',e=>{ if(!e.target.closest('.hero-busca')) $('#sug-inicio').hidden=true; });
$('#aba-inicio').addEventListener('click',e=>{
  const ir=e.target.closest('[data-ir]'), rt=e.target.closest('[data-rota]');
  if(ir){ mudaAba(ir.dataset.ir); scrollTo({top:0}); } else if(rt) abreDragao(rt.dataset.rota); });

/* ===== Aba Habilidades (dados em habilidades.js, carregados só quando a aba abre) ===== */
const NOME_EL=e=>e==='fisico'?'Físico':(EL[e]?.n||'—');
const icAt=e=>e==='fisico'?`<img class="ic-el" src="el/fisico.webp" alt="" loading="lazy">`:icEl(e);
const fmtHoras=h=>h==null?'':h>=24&&h%24===0?`${h/24} dia${h>24?'s':''}`:h<1?`${Math.round(h*60)} min`:`${String(h).replace('.',',')} h`;
const fmtN=n=>n==null?'—':n.toLocaleString('pt-BR');
const EF_ROT=[['crit','Dano crítico (2x) em','bom'],['fraco','Dano fraco (½) em','mau'],['nulo','Não causa dano em','mau'],['sofre','Recebe dano crítico de','mau'],['resiste','Resiste a','bom'],['imune','Imune a','bom']];
let HB=null, HEF=[], hEf=null, hSel=null, hLim=30, hFil=new Set(), hRar=new Set(), hOrd='forca', MAXP=3000;
const todosAt=h=>[...h.a,...(h.ax||[]).flatMap(x=>x.a)];
const efeito=a=>a[6]!=null?HEF[a[6]]:null;
const ehHab=a=>a[3]===2||a[6]!=null;              // habilidade especial: ataque com efeito em batalha
const forca=k=>{ const h=HB[k]; return h?Math.max(0,...todosAt(h).map(a=>a[2]||0)):0; };
const nEsp=k=>{ const h=HB[k]; return h?h.a.filter(a=>a[3]).length:0; };
const nHab=k=>{ const h=HB[k]; return h?todosAt(h).filter(ehHab).length:0; };
const ehTreino=a=>a[4]==null&&a[5]!=null;
const selo=a=>ehHab(a)?' <span class="esp hab-s" title="Habilidade especial: tem efeito em batalha">✦ Habilidade</span>':a[3]?' <span class="esp" title="Ataque especial">★ Especial</span>':'';
const cdTxt=c=>!c?'':c==='0'?' · sem recarga':` · recarga de ${c} turno${c==='1'?'':'s'}`;
function obtencao(d){
  if(d.cria) return {ok:1,txt:'Obtido por cruzamento',det:ROTAS[d.k]&&ROTAS[d.k][0]?'Tem rota de cruzamento a partir dos elementais.':'Nasce de cruzamento, mas precisa de um pai especial.'};
  return {ok:0,txt:'Não é obtido por cruzamento',det:d.onde==='santuario'?'Vem do Santuário.':d.onde?'Vem do Mundo Antigo.':'Vem de eventos, loja, baú ou recompensas.'};
}
function carregaHab(pronto){
  const fim=()=>{ HB=window.HABILIDADES||{}; HEF=window.HAB_EFEITOS||[]; MAXP=Math.max(...Object.keys(HB).map(forca)); pronto(); };
  if(window.HABILIDADES) return fim();
  $('#hab-itens').innerHTML='<p class="vazio-res">Carregando habilidades…</p>';
  const sc=document.createElement('script'); sc.src='habilidades.js';
  sc.onload=fim;
  sc.onerror=()=>{ $('#hab-itens').innerHTML='<p class="vazio-res">Não deu para carregar as habilidades. Recarregue a página.</p>'; };
  document.head.appendChild(sc);
}
function desenhaHabTopo(){
  const ks=Object.keys(HB).filter(k=>POR.get(k)), skins=ks.filter(k=>HB[k].sk);
  $('#hab-num').innerHTML=[[ks.length,'dragões com ataques'],[ks.filter(k=>nHab(k)).length,'têm habilidade especial'],[ks.filter(k=>nEsp(k)).length,'têm ataque especial'],[MAXP,'é o ataque mais forte']]
    .map(([n,t])=>`<div><b data-ate="${n}">0</b><span>${t}</span></div>`).join('');
  document.querySelectorAll('#hab-num b').forEach(b=>conta(b,+b.dataset.ate));
  // catálogo de habilidades com efeito: agrupa pelo efeito e conta quantos dragões usam
  const g=new Map();   // agrupa as habilidades pelo efeito (ex.: Rock Throw e Meteor Fall fazem o mesmo)
  for(const k of ks) for(const a of todosAt(HB[k])) if(a[6]!=null){ const ch=HEF[a[6]][0];
    const x=g.get(ch)||{desc:ch,cd:new Set(),nomes:new Map(),ds:new Set(),els:new Set()};
    x.nomes.set(a[0],(x.nomes.get(a[0])||0)+1); x.ds.add(k); x.els.add(a[1]); if(HEF[a[6]][1]) x.cd.add(HEF[a[6]][1]); g.set(ch,x); }
  const lista=[...g.values()].sort((a,b)=>b.ds.size-a.ds.size);
  $('#hab-efeitos').innerHTML=lista.map(x=>{ const nomes=[...x.nomes].sort((a,b)=>b[1]-a[1]).map(n=>n[0]), els=[...x.els].slice(0,6), cd=x.cd.size===1?[...x.cd][0]:'';
    return `<button class="hab-ef-card${hEf===x.desc?' on':''}" data-ef="${esc(x.desc)}" data-nome="${esc(nomes.slice(0,2).join(' · '))}"><span class="hab-ef-els">${els.map(icAt).join('')}</span><b>${esc(nomes.slice(0,3).join(' · '))}${nomes.length>3?` <em>+${nomes.length-3}</em>`:''}</b><p>${esc(x.desc)}</p><small>${x.ds.size} dragã${x.ds.size>1?'os':'o'}${cdTxt(cd)}</small></button>`; }).join('');
  $('#acc-skins-n').textContent=`${skins.length} dragões têm skin que muda a aparência. Toque para abrir.`;
  $('#hab-skins').innerHTML=skins.sort((a,b)=>forca(b)-forca(a)).map(k=>{ const d=POR.get(k);
    return `<button class="pop-card hab-sk" data-k="${esc(k)}"><span class="mini">${foto(d)}</span><b>${esc(d.nome)}</b><span class="meta">${rar(d)}</span><small>✨ ${HB[k].sk.map(esc).join(' · ')}</small></button>`; }).join('');
  const top=[]; for(const k of ks){ const d=POR.get(k); for(const a of todosAt(HB[k])) if(a[2]) top.push({d,a}); }
  top.sort((x,y)=>y.a[2]-x.a[2]);
  const vistos=new Set(), l=[]; for(const x of top){ const ch=x.a[0]+'|'+x.d.k; if(vistos.has(ch)) continue; vistos.add(ch); l.push(x); if(l.length>=15) break; }
  $('#hab-top').innerHTML=l.map((x,i)=>`<button class="hab-top-it" data-k="${esc(x.d.k)}"><span class="pop-pos">${i+1}</span><span class="mini">${foto(x.d)}</span><span class="hab-top-t"><b>${esc(x.a[0])}${selo(x.a)}</b><small>${esc(x.d.nome)}</small></span><span class="hab-el">${icAt(x.a[1])}${NOME_EL(x.a[1])}</span><span class="hab-pw"><b>${fmtN(x.a[2])}</b><small>de poder</small></span></button>`).join('');
}
function listaHab(){
  const q=sem($('#busca-hab').value||'');
  const porNome=d=>q&&(sem(d.nome).includes(q)||sem(d.en).includes(q))?0:1;
  const l=Object.keys(HB).map(k=>POR.get(k)).filter(d=>d&&(!hRar.size||hRar.has(d.rar))
    &&(!hEf||todosAt(HB[d.k]).some(a=>a[6]!=null&&HEF[a[6]][0]===hEf))&&(!hFil.has('esp')||nEsp(d.k))&&(!hFil.has('hab')||nHab(d.k))&&(!hFil.has('sk')||HB[d.k].sk)&&(!hFil.has('cr')||d.cria)&&(!hFil.has('nc')||!d.cria)
    &&(!q||!porNome(d)||todosAt(HB[d.k]).some(a=>sem(a[0]||'').includes(q))));
  const ord=hOrd==='nome'?(a,b)=>a.nome.localeCompare(b.nome,'pt'):hOrd==='esp'?(a,b)=>nHab(b.k)-nHab(a.k)||nEsp(b.k)-nEsp(a.k)||forca(b.k)-forca(a.k)
    :hOrd==='rar'?(a,b)=>RAR[b.rar].o-RAR[a.rar].o||forca(b.k)-forca(a.k):(a,b)=>forca(b.k)-forca(a.k)||a.nome.localeCompare(b.nome,'pt');
  return l.sort((a,b)=>porNome(a)-porNome(b)||ord(a,b));
}
function desenhaListaHab(){
  const l=listaHab();
  $('#hab-itens').innerHTML=l.slice(0,hLim).map(d=>{ const h=HB[d.k], hb=nHab(d.k), e=nEsp(d.k);
    return `<button class="r-item${hSel===d.k?' on':''}" data-k="${esc(d.k)}"><span class="mini">${foto(d)}</span><span class="r-txt"><b>${esc(d.nome)}${h.sk?' <span class="esp">✨</span>':''}</b><small>${rar(d)} ${fmtN(forca(d.k))}${hb?` · ✦ ${hb}`:e?` · ★ ${e}`:''}${d.cria?'':' · <span class="nc">não cruza</span>'}</small></span><span class="r-seta">›</span></button>`; }).join('')||'<p class="vazio-res">Nada encontrado.</p>';
  $('#hab-mais').hidden=l.length<=hLim;
  $('#hab-cont').textContent=`${Math.min(hLim,l.length)} / ${l.length} dragões mostrados`;
}
function linhaAt(a){
  const [n,e,p,s,lv,t]=a, w=p?Math.max(4,p/MAXP*100):0, ef=efeito(a), tr=ehTreino(a);
  const onde=lv!=null?`libera no nível ${lv}${t!=null?` · também no treino (${fmtHoras(t)})`:''}`:t!=null?`treino de ${fmtHoras(t)}`:'';
  return `<div class="hab-at${ehHab(a)?' hab-at-h':s?' esp-at':''}"><span class="hab-el-ic">${icAt(e)}</span><div class="hab-at-t"><b>${esc(n||'—')}${selo(a)}</b><small>${NOME_EL(e)}${onde?' · '+onde:''}</small>`
    +(ef?`<p class="hab-desc">✦ ${esc(ef[0])}${ef[1]?`<span>${ef[1]==='0'?' Sem recarga.':` Recarga: ${esc(ef[1])} turno${ef[1]==='1'?'':'s'}.`}</span>`:''}</p>`:ehHab(a)?'<p class="hab-desc">✦ Habilidade com efeito em batalha; a wiki ainda não detalha qual.</p>':'')
    +`<span class="hab-barra"><i style="width:${w.toFixed(1)}%;background:${e==='fisico'?'#c9b79c':(EL[e]?.c||'#8a9bb4')}"></i></span></div><span class="hab-pw"><b>${fmtN(p)}</b><small>poder</small></span></div>`;
}
function blocoEf(ef,tit){
  if(!ef) return '';
  return `<div class="hab-ef"><h3>${tit}</h3><div class="hab-ef-g">${EF_ROT.filter(([k])=>ef[k]&&ef[k].length).map(([k,t,cl])=>`<div class="hab-ef-l ${cl}"><small>${t}</small><span>${ef[k].map(e=>`<span class="tag">${icAt(e)}${esc(NOME_EL(e))}</span>`).join('')}</span></div>`).join('')}</div></div>`;
}
function blocoCria(d){
  const o=obtencao(d), rota=ROTAS[d.k]&&ROTAS[d.k][0];
  return `<div class="hab-cria ${o.ok?'sim':'nao'}"><span class="hab-cria-ic">${o.ok?'🥚':'🚫'}</span><div><small>COMO CONSEGUIR</small><b>${o.txt}</b><p>${o.det}</p></div>`
    +(o.ok?`<div class="hab-cria-bts"><button class="bt-calc r-usar" data-alvo="${esc(d.k)}">🥚 Ver possíveis cruzamentos</button>${rota?`<button class="bt-sec" data-rota="${esc(d.k)}">Ver rota completa</button>`:''}</div>`:'')+'</div>';
}
function desenhaHab(){
  const box=$('#hab-painel'), d=POR.get(hSel), h=d&&HB[d.k];
  if(!h){ box.innerHTML='<div class="r-vazio">Escolha um dragão na lista para ver as habilidades especiais, os ataques e contra quais elementos ele é forte.</div>'; return; }
  const nivel=h.a.filter(a=>!ehTreino(a)), treino=h.a.filter(ehTreino), habs=todosAt(h).filter(ehHab);
  const vistas=new Set(), habsU=habs.filter(a=>!vistas.has(a[0])&&vistas.add(a[0]));
  const melhor=todosAt(h).reduce((m,a)=>(a[2]||0)>(m?.[2]||0)?a:m,null), o=obtencao(d);
  box.innerHTML=`<div class="r-cab"><span class="mini">${foto(d,1)}</span><div><small>HABILIDADES DE</small><h2>${esc(d.nome)}</h2><div class="meta">${rar(d)}${tagsEl(d)}</div><span class="hab-ob ${o.ok?'sim':'nao'}">${o.ok?'🥚 Obtido por cruzamento':'🚫 Não é obtido por cruzamento'}</span></div>
      <div class="r-num"><span><b>${h.a.length}</b>ATAQUES</span><span><b>${habsU.length}</b>HABILIDADES</span><span><b>${fmtN(forca(d.k))}</b>MAIS FORTE</span></div></div>`
    +(habsU.length?`<div class="hab-lista-h"><h3>✦ Habilidades especiais</h3>${habsU.map(a=>{ const ef=efeito(a); return `<div class="hab-h"><span class="hab-el-ic">${icAt(a[1])}</span><div><b>${esc(a[0])}</b><small>${NOME_EL(a[1])} · ${fmtN(a[2])} de poder${ef?cdTxt(ef[1]):''}</small><p>${esc(ef?ef[0]:'Tem efeito em batalha; a wiki ainda não detalha qual.')}</p></div></div>`; }).join('')}</div>`:'')
    +(h.sk?`<div class="hab-skill"><span class="hab-skill-ic">✨</span><div><b>Skin de habilidade: ${h.sk.map(esc).join(', ')}</b><p>Ao equipar ${h.sk.length>1?'uma dessas skins':'essa skin'}, o dragão muda de aparência${h.ax?' e troca os ataques pelos de “Com skin de habilidade”, mais abaixo':''}.</p></div></div>`:'')
    +(melhor?`<div class="hab-melhor"><small>ATAQUE MAIS FORTE</small><div>${icAt(melhor[1])}<b>${esc(melhor[0])}</b>${selo(melhor)}<span class="hab-pw"><b>${fmtN(melhor[2])}</b><small>poder</small></span></div></div>`:'')
    +(nivel.length?`<div class="r-etapa"><div class="r-et-cab"><span class="num">1</span><div><b>Ao subir de nível</b><small>Liberados automaticamente conforme o dragão evolui.</small></div></div>${nivel.map(linhaAt).join('')}</div>`:'')
    +(treino.length?`<div class="r-etapa"><div class="r-et-cab"><span class="num">2</span><div><b>No Centro de Treino</b><small>Ataques novos aprendidos treinando; o tempo é o de cada treino.</small></div></div>${treino.map(linhaAt).join('')}</div>`:'')
    +(h.ax||[]).map(x=>`<div class="r-etapa"><div class="r-et-cab"><span class="num">✨</span><div><b>Com skin de habilidade</b><small>Ataques do dragão com a skin equipada.</small></div></div>${x.a.map(linhaAt).join('')}</div>`).join('')
    +blocoEf(h.ef,'Contra quais elementos')+blocoEf(h.eft,'Depois de aprender os ataques do Centro de Treino')
    +blocoCria(d);
}
function abreHab(k){ hSel=k; S.hab=k; desenhaListaHab(); desenhaHab(); salva(); if(innerWidth<900) $('#hab-painel').scrollIntoView({behavior:'smooth'}); }
function desenhaAbaHab(){
  carregaHab(()=>{ if(!hSel) hSel=S.hab||null; if(!HB[hSel]) hSel=null; desenhaHabTopo(); desenhaListaHab(); desenhaHab(); });
}
$('#filtros-hab').innerHTML=[['hab','✦ Com habilidade especial'],['esp','★ Com ataque especial'],['sk','✨ Com skin de habilidade'],['cr','🥚 Obtido por cruzamento'],['nc','🚫 Não cruza']].map(([k,t])=>`<button class="chip" data-f="${k}">${t}</button>`).join('');
$('#filtros-hab-rar').innerHTML=Object.entries(RAR).map(([k,r])=>`<button class="chip" data-rar="${k}"><i style="background:${r.c};border-radius:3px"></i>${r.n}</button>`).join('');
$('#filtros-hab').onclick=e=>{ const b=e.target.closest('.chip'); if(!b||!HB) return; const k=b.dataset.f; hFil.has(k)?hFil.delete(k):hFil.add(k);
  if(k==='cr'||k==='nc'){ const o=k==='cr'?'nc':'cr'; hFil.delete(o); $(`#filtros-hab .chip[data-f=${o}]`).classList.remove('on'); }
  b.classList.toggle('on',hFil.has(k)); hLim=30; desenhaListaHab(); };
$('#filtros-hab-rar').onclick=e=>{ const b=e.target.closest('.chip'); if(!b||!HB) return; const k=b.dataset.rar; hRar.has(k)?hRar.delete(k):hRar.add(k); b.classList.toggle('on'); hLim=30; desenhaListaHab(); };
$('#ordem-hab').onchange=e=>{ hOrd=e.target.value; hLim=30; if(HB) desenhaListaHab(); };
$('#busca-hab').addEventListener('input',()=>{ hLim=30; if(HB) desenhaListaHab(); });
$('#hab-mais').onclick=()=>{ hLim+=40; desenhaListaHab(); };
$('#hab-itens').addEventListener('click',e=>{ const b=e.target.closest('.r-item'); if(b) abreHab(b.dataset.k); });
function poeFiltroEf(desc,nome){
  hEf=desc; hLim=30; const box=$('#hab-f-ef');
  box.hidden=!desc; box.innerHTML=desc?`<span>✦ ${esc(nome)}</span><button aria-label="Tirar filtro">✕</button>`:'';
  document.querySelectorAll('#hab-efeitos .hab-ef-card').forEach(c=>c.classList.toggle('on',c.dataset.ef===desc));
  desenhaListaHab();
}
$('#hab-efeitos').addEventListener('click',e=>{ const b=e.target.closest('[data-ef]'); if(!b) return;
  poeFiltroEf(b.dataset.ef,b.dataset.nome); $('#acc-efeitos').open=false; $('#busca-hab').value='';
  const l=listaHab(); if(l[0]) abreHab(l[0].k); desenhaListaHab(); $('#hab-itens').closest('.rotas').scrollIntoView({behavior:'smooth',block:'start'}); });
$('#hab-f-ef').addEventListener('click',e=>{ if(e.target.closest('button')) poeFiltroEf(null); });
$('#hab-skins').addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(b){ abreHab(b.dataset.k); $('#hab-painel').scrollIntoView({behavior:'smooth',block:'start'}); } });
$('#hab-top').addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(b){ abreHab(b.dataset.k); $('#hab-painel').scrollIntoView({behavior:'smooth',block:'start'}); } });
$('#hab-painel').addEventListener('click',e=>{ const r=e.target.closest('[data-rota]'), a=e.target.closest('[data-alvo]');
  if(r){ S.rota=rSel=r.dataset.rota; mudaAba('rotas'); scrollTo({top:0}); }
  if(a){ S.alvo=a.dataset.alvo; mudaAba('alvo'); scrollTo({top:0}); } });

/* ===== Abas (com #hash) ===== */
function mudaAba(a){
  if(!['inicio','cruzar','populares','alvo','rotas','habilidades','colecao','lista'].includes(a)) a='inicio';
  S.aba=a; document.querySelectorAll('.aba').forEach(b=>b.classList.toggle('ativa',b.dataset.aba===a));
  if(innerWidth<=700) document.querySelector('.aba.ativa')?.scrollIntoView({inline:'center',block:'nearest'});
  document.querySelectorAll('.painel-aba').forEach(p=>p.hidden=p.id!=='aba-'+a);
  if(a==='lista'){ limite=120; soCria=false; chips($('#filtros-lista'),gradeLista); gradeLista(); }
  if(a==='alvo') desenhaAlvo();
  if(a==='inicio') desenhaInicio();
  if(a==='populares') desenhaPopulares();
  if(a==='habilidades') desenhaAbaHab();
  if(a==='colecao'){ colLim=120; desenhaColecao(); }
  if(a==='rotas'){ rSel=S.rota||rSel; desenhaListaRotas(); desenhaRota(); }
  if(location.hash!=='#'+a) history.replaceState(null,'','#'+a);
  salva();
}
document.querySelectorAll('.aba').forEach(b=>b.onclick=()=>mudaAba(b.dataset.aba));
addEventListener('hashchange',()=>mudaAba(location.hash.slice(1)));

$('#nota-base').innerHTML=`Elementais iniciais das rotas: ${Object.values(M.ELEMENTAL).map(d=>d.nome).join(', ')}. Base: <b>${D.length}</b> dragões, <b>${CRIAVEIS.length}</b> criáveis. Elementos, raridade e “criável” vêm da Wiki de Dragon City; nomes em português do arquivo oficial de traduções do jogo. As regras de elementos seguem a wiki. As porcentagens e os limites de poder são estimativas: o jogo calcula as chances no servidor e não as divulga.`;

/* ===== Guardar estado ===== */
const snap=()=>({...S,pais:S.pais.map(d=>d&&d.k)});
function salva(){ try{ localStorage.setItem('criadouro2',JSON.stringify(snap())); }catch(e){} }
function inicia(data){
  let s=data&&data.cfg?data:null;
  if(!s){ try{ s=JSON.parse(localStorage.getItem('criadouro2')||'null'); }catch(e){} }
  if(s){ S={...S,...s,pais:(s.pais||[null,null]).map(k=>POR.get(k)||null)}; $('#alvo-nivel').value=S.alvoLv; }
  atualiza(); mudaAba(location.hash.slice(1)||'inicio');
}
window.claude?.hot?.snapshot?.(snap);
window.claude?.hot?.ready ? window.claude.hot.ready(inicia) : inicia(window.claude?.hot?.data);
/* ===== App instalável (PWA) ===== */
(function(){
  let pedido=null; const bt=$('#bt-instalar'), dica=$('#dica-ios');
  const instalado=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  let topo=true; try{ topo=window.top===window; }catch(e){ topo=false; }
  if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost') && topo) navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(instalado||!topo) return;
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); pedido=e; bt.hidden=false; });
  addEventListener('appinstalled',()=>{ bt.hidden=true; pedido=null; });
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios) bt.hidden=false;
  bt.onclick=async()=>{ if(pedido){ pedido.prompt(); await pedido.userChoice; pedido=null; bt.hidden=true; } else dica.hidden=!dica.hidden; };
})();
}
