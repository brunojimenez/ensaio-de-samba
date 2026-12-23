/* La Batucada: tres surdos que se responden, grupos de caixas y tamborins, y diálogos entre el repinique y todos. */
import { test, expect } from 'vitest';
import { X } from './motor';
import * as A from '../src/acciones';
import { $s } from '../src/estado';

const P = X.PRE.find(p => p[0] === 'Batucada')!;
const arma = (cambios = {}) => { X.set(X.ajusta(Object.assign(X.preset(P), cambios))); X.reset(); };
const golpes = (p: string) => [...p].flatMap((z, x) => z === 'O' ? [x] : []);

test('la segunda responde a la primera, y la terceira parte siempre junto con la primera', () => {
  arma();
  expect(golpes(X.pat('surdo'))).toEqual([4, 12]);
  expect(golpes(X.pat('surdo2'))).toEqual([0, 8]);
  for (const [n, p] of X.D.surdo3.t) for (const medio of [0, 8]) expect(golpes(p).find(x => x >= medio), n).toBe(medio + 4);
});

for (const [nom, cambios] of [['En vivo', { niv: 1 }], ['Avanzado', { niv: 2, vir: 2, es: 2, si: 1, dif: 3 }]] as const) test('diálogos en ' + nom, () => {
  arma(cambios);
  let preguntas = 0, avisos = 0, seguidas = 0;
  const largos = new Set<number>(), lucen = new Set<string>();
  for (let c = 0; c < 200; c++) {
    const r = X.run(), d = X.dialogo(r.c);
    for (const id of ['surdo', 'surdo2', 'surdo3']) expect(r.fuera.has(id), id).toBe(false);
    if (d === 1) { avisos++; expect(r.F.apito.r).toBe('Avisa'); }
    if (d === 3) seguidas++; else if (seguidas) { largos.add(seguidas); seguidas = 0; }
    if (d < 2) continue;
    if (d === 2) preguntas++;
    expect(X.anuncia(r.c)).toBe('diálogo');
    expect([r.V, r.parada, r.fuera.has('repinique')]).toEqual([null, false, false]);
    /* la pregunta va entera: hay golpes en las dos mitades, y nadie más toca */
    const solos = Object.keys(r.F).filter(id => r.F[id].r === 'Se luce'), solo = solos[0] ?? 'repinique';
    expect(solos.length).toBeLessThan(2);
    if (solos.length) lucen.add(solo);
    if (d === 2) expect(solo).toBe('repinique');
    expect(r.F[solo].p).toHaveLength(16);
    for (const z of r.F[solo].p) expect(z === '.' || X.D[solo].s.some((x: any) => x[0] === z), solo + ' ' + z).toBe(true);
    expect([...r.F[solo].p.slice(8)].filter(z => z !== '.').length).toBeGreaterThan(2);
    expect(r.F.repinique.p.slice(0, 8)).toMatch(/[^.]/);
    for (const { id, s } of X.I) if (id !== solo && !(d === 2 && id === 'repinique') && $s.S.i[id].on) {
      /* en la última respuesta los surdos traen de vuelta a todos */
      const trae = id.startsWith('surdo') && d === 3 && X.dialogo(r.c + 1) !== 3;
      if (trae) expect(r.F[id].p.slice(8)).toBe(id === 'surdo3' ? '....O.O.' : '......O.');
      else expect(r.F[id].p.slice(d === 2 ? 0 : 8), id).toMatch(/^\.+$/);
      for (const z of r.F[id].p) expect(z === '.' || s.some(x => x[0] === z), id + ' ' + z).toBe(true);
    }
    if (d === 3) expect(r.F.surdo.p).toMatch(/O/);
  }
  expect(avisos).toBeGreaterThan(5);
  expect([0, 1]).toContain(avisos - preguntas);
  /* entre respuesta y respuesta todos los solistas tienen su turno */
  expect([...lucen].sort()).toEqual(Object.keys(X.SE_LUCEN).sort());
  /* todos responden varias veces antes de que vuelva la bateria, y no siempre las mismas */
  expect([...largos].sort()).toEqual([3, 4, 5]);
});

test('en el silencio, la terceira llama en el último tiempo', () => {
  arma({ niv: 1 });
  let n = 0;
  for (let c = 0; c < 90; c++) {
    const r = X.run();
    if (r.parada && !r.golpe) { n++; expect(r.F.surdo3).toMatchObject({ p: '------------O.O.', vuelve: true }); }
    else expect(r.F.surdo3?.vuelve).toBeUndefined();
  }
  expect(n).toBeGreaterThan(1);
});

test('la primera no hace viradas en la bateria, y sin repinique no hay diálogo', () => {
  arma({ niv: 2, vir: 3 });
  for (let c = 0; c < 300; c++) expect(X.run().V?.id).not.toBe('surdo');
  $s.S.i.repinique.on = false;
  for (let c = 0; c < 64; c++) expect(X.dialogo(c)).toBe(0);
});

test('los grupos vienen con el ritmo: se guardan, se reparan y no pasan a otro ritmo', () => {
  arma();
  expect([$s.S.i.caixa.q, $s.S.i.tamborim.q, $s.S.i.surdo.q]).toEqual([5, 5, undefined]);
  const s = JSON.parse(JSON.stringify($s.S));
  s.i.tamborim.q = 900;
  const o = X.ajusta(s);
  expect([o.i.caixa.q, o.i.tamborim.q]).toEqual([5, undefined]);
  expect(X.preset(X.PRE[4], $s.S).i.caixa.q).toBeUndefined();
});

test('al venir de un cuarteto, la Batucada suena completa', () => {
  $s.S = X.ajusta(X.preset(X.PRE[0]));
  A.ponCombo(1); A.eligePreset(X.PRE.indexOf(P));
  expect(X.I.filter(d => $s.S.i[d.id].on).map(d => d.id).sort()).toEqual(Object.keys(P[3]).sort());
});

test('un ajuste guardado antes recibe los instrumentos nuevos apagados', () => {
  const s = JSON.parse(JSON.stringify(X.preset(X.PRE[4])));
  s.ver = 15;
  for (const id of ['surdo2', 'surdo3', 'apito']) delete s.i[id];
  const o = X.ajusta(s);
  for (const id of ['surdo2', 'surdo3', 'apito']) expect([o.i[id].on, o.i[id].v]).toEqual([false, X.D[id].v]);
  expect(o.i.surdo2.z).toBe(1);
});

test('en Canciones acompaña la banda de roda, y al salir vuelve la bateria como estaba', () => {
  $s.S = X.ajusta(X.preset(P));
  A.ponInstrumento('surdo3', { k: 2, v: 41 });
  const antes = JSON.stringify([$s.S.name, $s.S.sw, $s.S.bpm, $s.S.i]);
  A.ponModo(3);
  expect($s.S.name).toBe('Roda de samba');
  expect([$s.S.i.surdo2.on, $s.S.i.caixa.q, $s.S.i.cavaquinho.on, $s.S.i.violao.on]).toEqual([false, undefined, true, true]);
  $s.S = X.ajusta(JSON.parse(JSON.stringify($s.S))); // recargar la página
  A.ponModo(0);
  expect(JSON.stringify([$s.S.name, $s.S.sw, $s.S.bpm, $s.S.i])).toBe(antes);
  /* con otro ritmo, la banda no cambia */
  A.eligePreset(1); A.ponModo(3);
  expect($s.S.name).toBe(X.PRE[1][0]);
  A.ponModo(0);
});
