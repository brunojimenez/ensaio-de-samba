/* Los dibujos de cada ritmo salen de su toque real, y lo guardado de la apariencia siempre queda usable. */
import { test, expect } from 'vitest';
import { X } from './motor';
import { reparaApariencia, COLORES } from '../src/apariencia';
import { LUGARES, gestoDe, gestoDeBanda } from '../src/ui/niveles';
import fs from 'node:fs';

test('cada ritmo tiene su dibujo de 16 golpes, distinto de los demás', () => {
  const l = X.PRE.map((p, x) => {
    expect(p[3], p[0]).toHaveProperty(X.SENA[p[0]]);
    const g = gestoDe(x);
    expect(g).toHaveLength(16);
    expect(g.filter(Boolean).length, p[0]).toBeGreaterThan(2);
    return g.join('.');
  });
  expect(new Set(l).size).toBe(l.length);
});

test('un ritmo propio se dibuja con lo que suena en él, y uno mudo no se cae', () => {
  const m = X.preset(X.PRE[0]);
  for (const d of X.I) m.i[d.id].on = d.id === 'surdo';
  m.i.surdo.k = -1;
  m.i.surdo.c = X.D.surdo.s[0][0] + '.'.repeat(15);
  expect(gestoDeBanda(m.i)).toEqual(['s', ...Array(15).fill('')]);
  m.i.surdo.on = false;
  expect(gestoDeBanda(m.i).filter(Boolean)).toEqual([]);
});

test('la apariencia guardada a medias vuelve a lo de fábrica', () => {
  const f = { nivel: 1, vista: 'completa', color: 'verde' };
  for (const a of [null, undefined, 3, {}, { nivel: 9, vista: 'fichas', color: 'toString' }]) expect(reparaApariencia(a)).toEqual(f);
  const b = { nivel: 3, vista: 'rueda', color: 'uva' };
  expect(reparaApariencia(b)).toEqual(b);
});

test('el menú, los colores y la página calzan', () => {
  const h = fs.readFileSync('index.html', 'utf8'), c = fs.readFileSync('src/estilos.css', 'utf8');
  expect(h.match(/<nav id="lugares".*?<\/nav>/s)![0].match(/<button/g)).toHaveLength(LUGARES.length);
  for (const [k, v] of Object.entries(COLORES)) {
    expect(h).toContain(`data-color="${k}"`);
    expect(c).toMatch(new RegExp(`\\[data-color=${k}\\]\\{--bg:${v}`));
  }
  const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  expect(ids.filter((x, k) => ids.indexOf(x) !== k)).toEqual([]);
});
