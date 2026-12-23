/* Bossa nova: suave, con el violão al frente */
import { afterAll, expect, test } from 'vitest';
import { X } from './motor';
import * as A from '../src/acciones';
import { $s } from '../src/estado';
import { semilla, usarAzar } from '../src/motor/azar';
import { batida } from '../src/motor/voces';

const N = X.PRE.findIndex(p => p[0] === 'Bossa nova');
afterAll(() => usarAzar(null));

test('el pulgar marca los tiempos y los dedos caen donde dicen las fuentes', () => {
  const [, dos] = X.D.violao.t.find(t => t[0] === 'Bossa nova')!, [, uno] = X.D.violao.t.find(t => t[0] === 'Bossa nova, un compás')!;
  for (const p of [uno, dos]) for (const x of [0, 4, 8, 12]) expect('BbQq').toContain(p[x]);
  const dedos = (p: string) => [...p].flatMap((z, x) => 'BQlc'.includes(z) ? [x] : []);
  expect(dedos(uno)).toEqual([0, 2, 5, 8, 10, 13]);
  expect(dedos(dos)).toEqual([0, 2, 5, 7, 10, 13]);
});

test('En vivo no corta la calma, y al cambiar de ritmo vuelve el volumen normal', () => {
  $s.S = X.ajusta(X.preset(X.PRE[0]));
  A.eligePreset(N); A.ponNivel(1);
  expect($s.S.i.pandeiro.f).toBe(.75);
  usarAzar(semilla(5)); X.reset();
  for (let k = 0; k < 96; k++) { const r = X.run(); expect(r.parada).toBe(false); expect([4, 5]).not.toContain(r.parte?.t); }
  expect(X.ajusta(JSON.parse(JSON.stringify($s.S))).i.pandeiro.f).toBe(.75);
  A.eligePreset(0);
  expect($s.S.i.pandeiro.f).toBeUndefined();
});

test('en Canciones el segundo cavaquinho calla y deja la armonía al violão', () => {
  $s.S = X.ajusta(X.preset(X.PRE[N]));
  expect(batida()).toMatch(/^\.{16}$/);
});

test('el aro marca la clave y el triángulo adorna a veces, sin sonar seguido', () => {
  $s.S = X.ajusta(X.preset(X.PRE[N])); A.ponNivel(1);
  usarAzar(semilla(9)); X.reset();
  X.$m.pausa = { pratos: 0, carrilhao: 2, triangulo: 1 }; /* como al partir la música: X.reset no lo borra */
  let n = 0, seguidas = 0, antes = false;
  for (let k = 0; k < 96; k++) {
    const suena = !!X.run().F.triangulo;
    n += +suena; seguidas += +(suena && antes); antes = suena;
  }
  expect(X.pat('aro')).toBe('X..x..X...x..x..');
  expect(n).toBeGreaterThan(8); expect(n).toBeLessThan(48); expect(seguidas).toBe(0);
});
