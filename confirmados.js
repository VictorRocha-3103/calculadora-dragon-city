/* Casais CONFIRMADOS NO JOGO (tela "Possíveis resultados").
   a, b: dragões pais (chave). filhos: todos os resultados mostrados.
   req: potência exigida pelo jogo para liberar o filhote (escala do jogo; pais Comuns nível 40 sem bônus = 0,900).
   cfg / potRef: configuração em que o print foi tirado. poderRef: o mesmo, na escala de pontos deste site.
   Para acrescentar: registre no site e use "Copiar registros", ou envie o print. */
(function(){
const F='Print enviado pelo usuário em 20/12/2026';
const base={cfg:'os dois pais no nível 40, fortalecer 0, sem vantagem', potRef:0.9, poderRef:24, fonte:F};
const par=(k,filhos,req)=>({...base,a:k,b:k,filhos,req,bloq:Object.keys(req)});
window.CONFIRMADOS = [
  par('1921',['1921','1376','1663','1958','2537'],{'1958':1.2,'2537':1.51}), // Chamas + Chamas
  par('1011',['1011','1397','2189'],{'1397':1.2,'2189':1.51}),               // Terra + Terra
  par('1000',['1000','1269','1879','2112'],{'1879':1.2,'2112':1.51}),        // Natureza + Natureza
  par('1026',['1026','1297','1626','1576'],{'1626':1.2,'1576':1.51}),          // Gelo + Gelo
  par('1033',['1033','1320','1669','2276'],{'1669':1.2,'2276':1.51}),        // Mar + Mar
  par('1039',['1039','1330','2415','1927'],{'2415':1.2,'1927':1.51}),        // Metálico + Metálico
  par('1031',['1031','1141','1666','1943'],{'1666':1.2,'1943':1.51})         // Elétrico + Elétrico
];
// Filhotes vistos no jogo contam como criáveis, mesmo que a wiki diga o contrário
const pos=new Map((window.DRAGOES||[]).map(d=>[d.k,d]));
for(const c of window.CONFIRMADOS) for(const k of c.filhos){ const d=pos.get(k); if(d&&!d.cria){ d.cria=1; d.confJogo=1; } }
})();
