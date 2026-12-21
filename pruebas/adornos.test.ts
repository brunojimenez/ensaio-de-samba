/* Los platillos y el carrilhão entran solo a veces, nunca en un silencio y nunca cuentan como banda. La cuíca aparece sola. */
// @ts-nocheck: pruebas traídas del index.html único; usan el motor por X
import { test, expect } from 'vitest';
import { X } from './motor';

test('platillos, carrilhão y cuíca entran solo a veces y nunca en un silencio', () => {
let malo=0;const N=4000;
for(const P of X.PRE){const s=X.preset(P);Object.assign(s,{si:1,es:2,dif:1,vir:2});X.set(s);const n={pratos:0,carrilhao:0,cuica:0};
 for(let i=0;i<N;i++){const R=X.run();for(const id in n)if(R.F[id]){n[id]++;if(R.parada||R.fuera.has(id)||R.F[id].p.length!==16)malo++}}
 console.log(P[0].padEnd(15),Object.entries(n).map(([k,v])=>v?`${k} cada ${(N/v).toFixed(1)} vueltas`:`${k} no`).join(' · '))}
/* quien venía de la versión anterior con un ritmo de fábrica recibe los adornos */
const v=X.preset(X.PRE[0]);v.ver=5;for(const id of['pratos','carrilhao','baixo','repinique'])delete v.i[id];v.i.cuica.on=false;const m=X.ajusta(v);
if(!(m.i.pratos.on&&m.i.carrilhao.on&&m.i.baixo.on&&m.i.cuica.on&&m.i.cuica.k===X.CUA&&!m.i.repinique.on))malo++;
console.log('malos',malo);
expect(malo).toBe(0);
});
