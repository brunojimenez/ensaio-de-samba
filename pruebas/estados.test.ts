import { test, expect } from 'vitest';
import { X } from './motor';

test('los estados guardados de versiones viejas se reparan', () => {
let n=0,mal=0;const K=['niv','mt','modo','cu','can','ent','ac','tono','vir','es','si','dif','tl','t4','gp','gv','sw','real','ord','sel','ver','bpm'];
for(const P of X.PRE)for(const ver of [undefined,2,3,4,5,7,8,9,10,11,12,13,14,15,16])for(let q=0;q<300;q++){const s=JSON.parse(JSON.stringify(X.preset(P)));s.ver=ver;for(const k of K)if(k!=='ver'&&Math.random()<.4)delete s[k];if(Math.random()<.2)s.ac=99;if(Math.random()<.2)s.can={p:[[9,3],'x',null]};if(Math.random()<.2)s.ent={id:'nada',l:7,mx:'a'};for(const d of X.I){if(Math.random()<.2)delete s.i[d.id];else if(Math.random()<.2)s.i[d.id].k=[9,-1,77][q%3]}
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
  expect([ver, i.baixo.v, i.violao.v, i.pandeiro.v, i.cavaquinho.v]).toEqual([18, 60, 72, 66, 40]);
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

test('el Pagode guardado recibe el bajo tradicional, salvo que el usuario haya elegido otro', () => {
  const guardado = (x: number, k: number) => {
    const s = JSON.parse(JSON.stringify(X.preset(X.PRE[x])));
    s.ver = 10;
    s.i.baixo.k = k;
    return X.ajusta(s).i.baixo.k;
  };
  const lento = X.PRE.findIndex(p => p[0] === 'Samba lento');
  expect([guardado(0, 0), guardado(0, 2), guardado(lento, 0)]).toEqual([4, 2, 0]);
});

test('el bajo del Pagode pasa al toque de virada solo en las vueltas de virada', () => {
  const vueltas = (niv: number, k: number) => {
    const s = JSON.parse(JSON.stringify(X.preset(X.PRE[0])));
    Object.assign(s, { niv, vir: niv ? 2 : 0 });
    s.i.baixo.k = k;
    X.set(X.ajusta(s));
    X.reset();
    return Array.from({ length: 64 }, (_, c) => {
      const r = X.run();
      return { bajo: r.F.baixo?.p, toca: !r.parada && X.anuncia(c) === 'virada' };
    });
  };
  const v = vueltas(2, X.BAJO.k);
  expect(v.some(x => x.toca)).toBe(true);
  expect(v.some(x => !x.toca)).toBe(true);
  for (const x of v) expect(x.bajo).toBe(x.toca ? X.D.baixo.t[X.BAJO.v][1] : undefined);
  /* sin viradas, o con otro toque elegido, el bajo no cambia */
  expect(vueltas(0, X.BAJO.k).some(x => x.bajo)).toBe(false);
  expect(vueltas(2, 0).some(x => x.bajo)).toBe(false);
});

test('el Partido alto guardado recibe el bajo sincopado, salvo que el usuario haya elegido otro', () => {
  const guardado = (x: number, k: number, ver: number) => {
    const s = JSON.parse(JSON.stringify(X.preset(X.PRE[x])));
    s.ver = ver;
    s.i.baixo.k = k;
    return X.ajusta(s).i.baixo.k;
  };
  expect([guardado(1, 2, 11), guardado(1, 0, 11), guardado(0, 2, 11), guardado(1, 2, 12)]).toEqual([6, 0, 2, 2]);
});

test('el surdo y el ganzá guardados pasan a las tomas nuevas una sola vez', () => {
  const s = JSON.parse(JSON.stringify(X.preset(X.PRE[0])));
  s.ver = 12;
  Object.assign(s.i.surdo, { z: 0, v: 98 });
  s.i.ganza.z = 0;
  const o = X.ajusta(s);
  expect([o.i.surdo.z, o.i.surdo.v, o.i.ganza.z]).toEqual([1, 80, 1]);
  const m = JSON.parse(JSON.stringify(X.preset(X.PRE[0])));
  m.ver = 12; m.i.surdo.v = 61;
  expect(X.ajusta(m).i.surdo.v).toBe(61);
  /* ya migrado, volver a «Grabado» es elección del usuario */
  o.i.surdo.z = 0;
  expect(X.ajusta(JSON.parse(JSON.stringify(o))).i.surdo.z).toBe(0);
});

test('la caixa y el agogô guardados pasan a las tomas nuevas, y el surdo elegido en la versión 13 se respeta', () => {
  const s = JSON.parse(JSON.stringify(X.preset(X.PRE[4])));
  s.ver = 13;
  s.i.caixa.z = s.i.agogo.z = s.i.surdo.z = 0;
  const { i } = X.ajusta(s);
  expect([i.caixa.z, i.agogo.z, i.surdo.z]).toEqual([1, 1, 0]);
});

test('el cavaquinho guardado pasa al acorde largo una sola vez', () => {
  const s = JSON.parse(JSON.stringify(X.preset(X.PRE[0])));
  s.ver = 14;
  s.i.cavaquinho.z = 0;
  const o = X.ajusta(s);
  expect(o.i.cavaquinho.z).toBe(1);
  o.i.cavaquinho.z = 0;
  expect(X.ajusta(JSON.parse(JSON.stringify(o))).i.cavaquinho.z).toBe(0);
});

test('un ajuste guardado con el nombre anterior del Baiano sigue en su ritmo', () => {
  const S = X.preset(X.PRE.find(p => p[0] === 'Baiano')!);
  expect(X.ajusta({ ...S, name: 'Samba de roda baiano' }).name).toBe('Baiano');
});

test('el reco-reco guardado baja a 39, salvo que el usuario lo haya movido', () => {
  const con = (v: number) => {
    const s = JSON.parse(JSON.stringify(X.preset(X.PRE[1])));
    s.ver = 17;
    s.i.reco.v = v;
    return X.ajusta(s).i.reco.v;
  };
  expect([con(52), con(60)]).toEqual([39, 60]);
});

test('quien tenía un título de «Para cantar encima» recupera los instrumentos que ese título apagó', () => {
  const s = X.preset(X.PRE[0]) as any;
  s.i.cavaquinho.on = false;
  s.encima = { t: 'Un título', on: ['cavaquinho', 'no-existe'] };
  const l = X.ajusta(s) as any;
  expect(l.i.cavaquinho.on).toBe(true);
  expect(l.encima).toBeUndefined();
});
