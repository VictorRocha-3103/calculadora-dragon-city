/* Motor de cruzamento. Usado pela página e pelo script que gera as rotas (Node).
   Regras (Wiki de Dragon City: Breeding/Chart, Breeding/Facts e páginas de cada dragão):
   1. Pais de UM elemento só (elementais Terra, Chamas, Mar, Natureza, Elétrico, Gelo, Metálico,
      Sombrio, Luz, Guerra, Puro): o resultado é exatamente a lista da tabela da wiki (window.TABELA).
   2. Demais casais: só nascem dragões criáveis; todo elemento do filhote existe em algum pai;
      cada pai contribui com pelo menos um elemento do filhote.
   3. Elemento Lendário é curinga: contribui qualquer elemento e ignora nível mínimo.
   4. Almas Gêmeas: só do casal exato.
   5. Dragões do Santuário de Procriação e do Mundo Antigo não aparecem no cruzamento normal.
   Chances: peso por raridade ajustado pelo poder de cruzamento (estimativa; o jogo não divulga). */
(function(raiz){
const RAR = {
  C:{n:'Comum',c:'#9fb3c8',o:0,w:40,k:-0.4,req:0},  R:{n:'Raro',c:'#f4c14d',o:1,w:26,k:-0.1,req:0},
  V:{n:'Muito Raro',c:'#ff8a3d',o:2,w:16,k:0.4,req:0}, E:{n:'Épico',c:'#b88cff',o:3,w:9,k:0.9,req:25},
  L:{n:'Lendário',c:'#ff5fa2',o:4,w:5,k:1.4,req:45},  M:{n:'Mítico',c:'#5ce1ff',o:5,w:2.5,k:1.8,req:75},
  H:{n:'Heroico',c:'#ff4d4d',o:6,w:1.5,k:2,req:75}
};
const PTS_RAR = {C:2,R:4,V:6,E:10,L:16,M:22,H:28};
const CLASSICOS = new Set(['terra','chama','mar','natureza','eletrico','gelo','metal','sombrio','luz','guerra','puro']);

function criaMotor(D, TABELA, CONF){
  CONF = CONF || (()=>null);
  const POR = new Map(D.map(d=>[d.k,d]));
  const CRIAVEIS = D.filter(d=>d.cria && !d.onde);
  const ALMAS = D.filter(d=>d.cria && d.alma);
  const elemental = d=>d.el.length===1 && CLASSICOS.has(d.el[0]);
  const chaveTab = (a,b)=>[a.el[0],b.el[0]].sort().join('|');
  /* elemental de cada elemento: o da tabela (X|X) ou o dragão criável de um elemento só */
  const ELEMENTAL={};
  for(const d of D){ if(d.el.length!==1||!d.cria||d.onde) continue; const e=d.el[0], t=TABELA[e+'|'+e];
    if(t&&t.length){ if(t.some(([k])=>k===d.k)) ELEMENTAL[e]=d; } else if(!ELEMENTAL[e]||RAR[d.rar].o<RAR[ELEMENTAL[e].rar].o) ELEMENTAL[e]=d; }
  delete ELEMENTAL.lenda;

  function poderPai(d,c){ if(!d) return 0; return PTS_RAR[d.rar] + c.lv/4 + c.emp*5 + (c.perk?(c.perk===1?6:12)*Math.max(1,c.qt):0); }

  /* Devolve {lista:[{d,p,jogo?}], trancados:[{d,req,tipo}], fonte:'tabela'|'regras'|'reserva', conf} */
  function cruzar(a,b,lv,poder,ignorarPoder){
    const ca=a.el.includes('lenda'), cb=b.el.includes('lenda');
    const sa=new Set(a.el), sb=new Set(b.el);
    let cands=[], fonte='regras';
    const conf=CONF(a,b);
    const tabela = elemental(a)&&elemental(b) ? TABELA[chaveTab(a,b)] : null;
    if(tabela){ cands=tabela.map(([k,n])=>({d:POR.get(k),n})).filter(x=>x.d); if(cands.length) fonte='tabela'; }
    if(!cands.length){
      for(const d of CRIAVEIS){
        if(d.alma) continue;
        // o curinga Lendário só fornece elementos clássicos (elementais, híbridos e híbridos raros)
        const deA=e=>sa.has(e)||(ca&&CLASSICOS.has(e)), deB=e=>sb.has(e)||(cb&&CLASSICOS.has(e));
        if(!d.el.every(e=>deA(e)||deB(e)||(e==='lenda'&&(ca||cb)))) continue;
        if(!d.el.some(deA)||!d.el.some(deB)) continue;
        if((ca&&cb)&&d.el.length===1&&d.el[0]==='lenda'&&d.k!==a.k&&d.k!==b.k) continue;
        // filho que só sai graças ao curinga: apenas elementais e híbridos clássicos (Comum, Raro, Muito Raro)
        if((ca||cb)&&!d.el.every(e=>sa.has(e)||sb.has(e))&&(d.el.length>2||!'CRV'.includes(d.rar))) continue;
        cands.push({d,n:(ca||cb)?0:(d.nivel||0)});
      }
    }
    // Sem filhote possível: o jogo gera o elemental do primeiro elemento do pai (Wiki: Breeding/System, processo 1)
    if(!cands.length){
      for(const p of [a,b]){ const e=p.el[0]; const el=ELEMENTAL[e]; if(el) cands.push({d:el,n:0}); }
      if(cands.length) fonte='reserva';
    }
    for(const d of ALMAS) if(d.alma.some(([x,y])=>(x===a.k&&y===b.k)||(x===b.k&&y===a.k))) cands.push({d,n:0,alma:1});
    // Casal confirmado no jogo: SOMA os filhotes vistos no jogo aos do site (não apaga nenhum)
    const confK=new Set(conf?conf.filhos:[]), bloqK=new Set(conf?(conf.bloq||[]):[]);
    if(conf) for(const k of conf.filhos){ const d=POR.get(k); if(d&&!cands.some(c=>c.d.k===k)) cands.push({d,n:0}); }
    const lista=[], trancados=[], vistos=new Set();
    for(const {d,n,alma} of cands){
      if(vistos.has(d.k)) continue; vistos.add(d.k);
      const cj=confK.has(d.k);
      if(cj){ const r=RAR[d.rar]; let w=r.w*Math.max(0.05,1+poder/100*r.k); if(a.k===b.k&&d.k===a.k) w*=2;
        if(bloqK.has(d.k)&&!ignorarPoder&&poder<=(conf.poderRef||0)) trancados.push({d,req:(conf.req||{})[d.k]||0,tipo:'conf',jogo:1});
        else lista.push({d,w,jogo:1});
        continue; }
      if(n && lv<n){ trancados.push({d,req:n,tipo:'nivel'}); continue; }
      const r=RAR[d.rar];
      let w=r.w*Math.max(0.05,1+poder/100*r.k);
      if(a.k===b.k&&d.k===a.k) w*=2;
      if(alma) w=Math.max(w,RAR.V.w);
      if(!ignorarPoder && poder<r.req && !alma) trancados.push({d,req:r.req,tipo:'poder'}); else lista.push({d,w});
    }
    const tot=lista.reduce((s,x)=>s+x.w,0);
    lista.forEach(x=>x.p=x.w/tot*100);
    lista.sort((x,y)=>y.p-x.p);
    trancados.sort((x,y)=>x.req-y.req||x.d.nome.localeCompare(y.d.nome));
    return {lista,trancados,fonte,conf};
  }
  return {POR,CRIAVEIS,cruzar,poderPai,elemental,ELEMENTAL};
}
const api={RAR,PTS_RAR,CLASSICOS,criaMotor};
if(typeof module!=='undefined') module.exports=api; else raiz.MOTOR=api;
})(this);
