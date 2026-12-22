/* Canciones con partitura: se leen bien, y la banda toca justo esas notas y esos acordes. */
import { test, expect } from 'vitest';
import { X } from './motor';
import { CANCIONES, partesDe, seccion } from '../src/datos/canciones';
import { usarAzar, semilla } from '../src/motor/azar';

for (const [id, c] of Object.entries(CANCIONES)) test(`${id}: la melodía y los acordes salen de la partitura`, () => {
  const S = X.preset(X.PRE[0]);
  Object.assign(S, { modo: 1, tono: c.tono, vir: 3, can: { p: partesDe(id), rep: false, tema: id } });
  for (const i of Object.values<any>(S.i)) i.on = true;
  X.set(X.ajusta(S));
  expect(X.get().can.tema).toBe(id);
  usarAzar(semilla(7));
  X.reset();
  for (const [, s] of c.partes) {
    const q = seccion(id, s);
    expect(q.length % 2).toBe(0);
    for (let j = 0; j < q.length; j += 2) {
      const r = X.run(), notas = [...q[j].notas, ...q[j + 1].notas];
      expect(r.V?.id).not.toBe('cavaquinho');
      expect(r.fuera.has('cavaquinho')).toBe(false);
      expect(notas.map((_, x) => r.F.cavaquinho.m[x] === undefined ? undefined : r.F.cavaquinho.m[x] + c.tono)).toEqual(notas);
      expect([...r.F.cavaquinho.p].map(z => z === 'n')).toEqual(notas.map(n => n !== undefined));
      expect([(r.ch[0][0] + c.tono) % 12, r.ch[0][1]]).toEqual(q[j].ac);
      expect([(r.ch[2][0] + c.tono) % 12, r.ch[2][1]]).toEqual(q[j + 1].ac);
    }
  }
  expect(X.run().golpe).toBe(true);
  usarAzar(null);
});
