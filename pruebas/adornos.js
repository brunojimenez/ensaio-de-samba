/* Los platillos y el carrilhão entran solo a veces, nunca en un silencio y nunca cuentan como banda. La cuíca aparece sola. */
const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=h.lastIndexOf('const J=(d,a)'),b=h.indexOf('/* ---------- Audio',a),c=h.indexOf('/* ---------- Viradas:',b),d=h.indexOf('const OFF=',c);
const X=new Function('localStorage','clone',h.slice(a,b)+h.slice(c,d)+';return {PRE,CUA,preset,ajusta,set:s=>{S=s},run(){turno();return {F,fuera,parada,c:ciclo-1}}}')({getItem:()=>null,setItem(){}},x=>JSON.parse(JSON.stringify(x)));
let malo=0;const N=4000;
for(const P of X.PRE){const s=X.preset(P);Object.assign(s,{si:1,es:2,dif:1,vir:2});X.set(s);const n={pratos:0,carrilhao:0,cuica:0};
 for(let i=0;i<N;i++){const R=X.run();for(const id in n)if(R.F[id]){n[id]++;if(R.parada||R.fuera.has(id)||R.F[id].p.length!==16)malo++}}
 console.log(P[0].padEnd(15),Object.entries(n).map(([k,v])=>v?`${k} cada ${(N/v).toFixed(1)} vueltas`:`${k} no`).join(' · '))}
/* quien venía de la versión anterior con un ritmo de fábrica recibe los adornos */
const v=X.preset(X.PRE[0]);v.ver=5;for(const id of['pratos','carrilhao','baixo','repinique'])delete v.i[id];v.i.cuica.on=false;const m=X.ajusta(v);
if(!(m.i.pratos.on&&m.i.carrilhao.on&&m.i.baixo.on&&m.i.cuica.on&&m.i.cuica.k===X.CUA&&!m.i.repinique.on))malo++;
console.log('malos',malo);process.exit(malo?1:0);
