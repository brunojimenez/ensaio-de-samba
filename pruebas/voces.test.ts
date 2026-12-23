/* Reparto de la armonía entre las cuerdas (src/motor/voces.ts) */
import { afterEach, expect, test } from 'vitest';
import { X } from './motor';
import type { Acorde } from '../src/datos/armonia';
import { CANCIONES } from '../src/datos/canciones';
import { cedePaso, notasDedos, posicion } from '../src/motor/voces';
import { usarAzar, semilla } from '../src/motor/azar';

afterEach(() => { usarAzar(null); });
const pone = (o: object = {}) => { const S = X.preset(X.PRE[0]); Object.assign(S, o); X.set(X.ajusta(S)); usarAzar(semilla(7)); X.reset(); };
/* La posición que usaba antes: siempre desde la misma nota */
const fija = ([r, t]: Acorde) => X.TIPO[t].slice(1).map(x => 50 + mod(r + x)).sort((a, b) => a - b);
const mod = (n: number) => (n % 12 + 12) % 12;

test('el violão se mueve menos que con la posición fija, queda en su zona y toca las notas del acorde', () => {
  pone();
  let nuevo = 0, viejo = 0;
  for (const [, vueltas] of X.SEC) {
    const l = vueltas.flat() as Acorde[];
    let a: number[] | null = null, b: number[] | null = null;
    for (const ac of [...l, ...l]) {
      const c = notasDedos(ac), m = posicion(c, a), v = fija(ac);
      expect(m.map(n => mod(n - 62)).sort()).toEqual([...c].sort());
      expect(m[0]).toBeGreaterThanOrEqual(50);
      expect(m[2]).toBeLessThanOrEqual(66);
      if (a && b) { nuevo += m.reduce((s, n, k) => s + Math.abs(n - a![k]), 0); viejo += v.reduce((s, n, k) => s + Math.abs(n - b![k]), 0); }
      a = m; b = v;
    }
  }
  expect(nuevo).toBeLessThan(viejo);
});

test('la novena entra solo si es del tono y no choca con la melodía', () => {
  pone({ ac: 0 });
  const k = { o: 0, m: false };
  expect(notasDedos([0, 'M', k])).toContain(2);
  expect(notasDedos([4, 'm', k])).not.toContain(6); // fa# menor: su novena no es del tono
  expect(notasDedos([0, 'M', k], [65])).not.toContain(2); // melodía a un semitono
  expect(notasDedos([0, 'M', k], [66])).toContain(2);
});

test('el violão cede el paso donde rasguea el cavaquinho, y nunca en el tiempo', () => {
  pone({ i: { ...X.preset(X.PRE[0]).i } });
  X.get().i.cavaquinho.on = true; X.get().i.cavaquinho.k = 0;
  expect(cedePaso(1)).toBe(true);
  expect(cedePaso(2)).toBe(false);
  for (const x of [0, 4, 8, 12]) expect(cedePaso(x)).toBe(false);
});

test('en Canciones el violão camina solo mientras la melodía descansa, y llega por grado conjunto', () => {
  const cuenta: Record<string, number> = {};
  for (const [id, t] of Object.entries(CANCIONES)) {
    pone({ modo: 3, tema: id, tono: t.tono }); X.get().i.violao.on = true;
    let n = 0;
    for (let q = 0; q < 200; q++) {
      const r = X.run(), v = r.F.violao;
      if (r.golpe) break;
      if (v?.r !== 'Baixaria' || v.m?.[12] === undefined || v.m.slice(0, 12).some(z => z !== undefined)) continue;
      n++;
      expect(r.F.cavaquinho.p.slice(12, 15)).toBe('...');
      const fin = X.bajo(X.acordeEn(r.c + 1, 0));
      expect(Math.abs(v.m[14]! - fin)).toBeLessThanOrEqual(2);
      for (const x of [12, 13, 14]) expect(v.m[x]!).toBeGreaterThanOrEqual(38);
    }
    cuenta[id] = n;
  }
  expect(Object.values(cuenta).some(n => n > 0)).toBe(true);
});
