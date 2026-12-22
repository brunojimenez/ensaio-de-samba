/* El banjo no se repite: cambia de posición y de toque, y siempre da el acorde. */
import { test, expect } from 'vitest';
import { X } from './motor';
import * as A from '../src/acciones';
import { $s } from '../src/estado';
import { usarAzar, semilla } from '../src/motor/azar';

test('cada forma cabe en la mano y tiene fundamental y tercera', () => {
  for (const t in X.TIPO) for (let r = 0; r < 12; r++) for (const f of X.MANO_BANJO) {
    const m = X.forma([r, t], f), ch = X.TIPO[t].map(x => (r + x) % 12), pc = m.map(n => (n - 62) % 12);
    expect(m.length).toBe(4);
    for (const n of pc) expect(ch).toContain(n);
    expect(pc).toContain(ch[0]); expect(pc).toContain(ch[1]);
    const tr = m.map((n, x) => n - [62, 67, 71, 74][x]).filter(x => x > 0);
    expect(Math.max(...tr) - Math.min(...tr), `${r}${t} traste ${f}: ${m}`).toBeLessThanOrEqual(5);
  }
});

test('elegir un ritmo no apaga la variación de las cuerdas ni pierde la elegida', () => {
  $s.S = X.ajusta(X.preset(X.PRE[0])); A.ponInstrumento('violao', { va: 2 });
  A.eligePreset(1);
  expect(['banjo', 'cavaquinho', 'violao'].map(id => $s.S.i[id].va)).toEqual([1, 1, 2]);
});

test('en 32 vueltas el banjo cambia de posición y casi no repite', () => {
  for (const [P, minimo] of [[0, 16], [1, 16]]) {
    const S = X.preset(X.PRE[P]); S.i.banjo.on = true; S.niv = 2;
    X.set(X.ajusta(S)); usarAzar(semilla(3)); X.reset();
    const p = new Set<string>(), z = new Set<number>();
    for (let k = 0; k < 32; k++) { const F = X.run().F.banjo; p.add(F?.p ?? X.pat('banjo')); z.add(X.VZ.banjo); }
    usarAzar(null);
    expect(z.size).toBeGreaterThan(4); expect(p.size).toBeGreaterThan(minimo);
  }
  X.get().i.banjo.va = 0; X.run(); expect(X.VZ.banjo).toBe(0);
});
