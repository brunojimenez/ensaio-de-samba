import { test, expect } from 'vitest';
import { X } from './motor';

test('los estados guardados de versiones viejas se reparan', () => {
let n=0,mal=0;const K=['niv','mt','modo','cu','can','ent','ac','tono','vir','es','si','dif','tl','t4','gp','gv','sw','real','ord','sel','ver','bpm'];
for(const P of X.PRE)for(const ver of [undefined,2,3,4,5,7,8,9,10])for(let q=0;q<300;q++){const s=JSON.parse(JSON.stringify(X.preset(P)));s.ver=ver;for(const k of K)if(k!=='ver'&&Math.random()<.4)delete s[k];if(Math.random()<.2)s.ac=99;if(Math.random()<.2)s.can={p:[[9,3],'x',null]};if(Math.random()<.2)s.ent={id:'nada',l:7,mx:'a'};for(const d of X.I){if(Math.random()<.2)delete s.i[d.id];else if(Math.random()<.2)s.i[d.id].k=[9,-1,77][q%3]}
 n++;try{const o=X.ajusta(s);if(!X.SEC[o.ac]||!Number.isFinite(o.tono)||!Number.isFinite(o.bpm)||!o.can.p.length||!X.I.some(d=>d.id===o.ent.id)||![0,1,2,3].includes(o.modo)||!Number.isFinite(o.ent.mx)||X.I.some(d=>{const i=o.i[d.id];return !i||i.k>=d.t.length||(i.k<0&&!i.c)||!Number.isFinite(i.v)}))mal++}catch(e){mal++;if(mal<4)console.log(ver,(e as Error).message)}}
console.log('estados antiguos',n,'malos',mal);
expect(mal).toBe(0);
});

test('la mezcla nueva llega a lo guardado, sin tocar lo que el usuario movió', () => {
  const viejo = JSON.parse(JSON.stringify(X.preset(X.PRE[0])));
  viejo.ver = 8;
  Object.assign(viejo.i.baixo, { v: 84 });
  Object.assign(viejo.i.violao, { v: 80 });
  Object.assign(viejo.i.pandeiro, { v: 59 });
  viejo.i.cavaquinho.v = 40;
  const { i, ver } = X.ajusta(viejo);
  expect([ver, i.baixo.v, i.violao.v, i.pandeiro.v, i.cavaquinho.v]).toEqual([10, 60, 72, 66, 40]);
  /* ya migrado, un volumen igual al antiguo es elección del usuario */
  i.baixo.v = 84;
  expect(X.ajusta(JSON.parse(JSON.stringify({ ...viejo, i, ver }))).i.baixo.v).toBe(84);
});

test('el Pagode guardado pierde el banjo, salvo que el usuario le haya cambiado el toque', () => {
  const guardado = (x: number, k: number) => {
    const s = JSON.parse(JSON.stringify(X.preset(X.PRE[x])));
    s.ver = 9;
    Object.assign(s.i.banjo, { on: true, k });
    return X.ajusta(s).i.banjo.on;
  };
  expect(X.preset(X.PRE[0]).i.banjo.on).toBe(false);
  expect([guardado(0, 0), guardado(0, 3), guardado(1, 2)]).toEqual([false, true, true]);
});
