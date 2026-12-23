/* Las tres maneras de la Batucada se turnan: cambian de verdad, sin romper los diálogos ni la conversación de los surdos. */
import { expect, test } from 'vitest';
import { X } from './motor';
import { manera, TURNOS } from '../src/motor/bateria';
import { nivel } from '../src/motor/banda';

const P = X.PRE.find(p => p[0] === 'Batucada')!;
const corre = (n: number) => {
  X.set(X.ajusta(Object.assign(X.preset(P), { niv: 1 }))); X.reset();
  return Array.from({ length: n }, () => {
    const r = X.run(), toca = (id: string) => r.fuera.has(id) ? '' : r.F[id]?.p ?? X.pat(id);
    return { m: manera(), v: r.V?.id, c: r.c, di: X.dialogo(r.c), parada: r.parada, p: Object.fromEntries(['caixa', 'repinique', 'tamborim', 'surdo', 'surdo2', 'surdo3', 'agogo'].map(id => [id, toca(id)])), n: [0, 15].map(x => nivel('caixa', r.c, x)), ns: nivel('surdo', r.c, 0) };
  });
};
const l = corre(290).filter(v => !v.di && !v.parada);
const de = (m: string) => l.filter(v => v.m === m);
const distintos = (k: typeof l, id: string) => new Set(k.map(v => v.p[id])).size;

test('pasan las tres, en orden', () => {
  const m = l.map(v => v.m).filter((x, y, a) => x !== a[y - 1]);
  expect(m.length).toBeGreaterThan(6);
  m.forEach((x, y) => expect(x).toBe(TURNOS[y % 3]));
});

test('toques válidos, surdos siempre y fuerza dentro de rango', () => {
  const S = Object.fromEntries(X.I.map(d => [d.id, d.s.map((s: any) => s[0]).join('') + '.-']));
  for (const x of l) {
    for (const id in x.p) for (const z of x.p[id]) expect(S[id].includes(z), id + z).toBe(true);
    for (const id in x.p) if (x.p[id]) expect(x.p[id].length, id).toBe(16);
    /* los tres surdos nunca descansan */
    for (const id of ['surdo', 'surdo2', 'surdo3']) expect(x.p[id]).toMatch(/O/);
    for (const n of [...x.n, x.ns]) { expect(n).toBeGreaterThan(.45); expect(n).toBeLessThan(1.5); }
  }
});

test('conversación: el repique y la terceira varían', () => {
  expect(distintos(de('conversa'), 'repinique')).toBeGreaterThan(5);
  expect(distintos(de('conversa'), 'surdo3')).toBeGreaterThan(3);
});

test('olas: la fuerza sube y baja, y entran y salen instrumentos', () => {
  const k = de('olas'), n = k.map(x => x.n[0]);
  expect(Math.max(...n) / Math.min(...n)).toBeGreaterThan(1.8);
  expect(k.some(x => !x.p.tamborim) && k.some(x => !x.p.caixa)).toBe(true);
});

test('aire: el tamborim deja huecos', () => {
  const k = de('aire').filter(x => x.p.tamborim && x.v !== 'tamborim');
  expect(k.length).toBeGreaterThan(5);
  for (const x of k) expect(x.p.tamborim).toMatch(/\./);
});
