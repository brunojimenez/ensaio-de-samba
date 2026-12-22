/* El rasgueo del cavaquinho cambia de posición y no repite siempre la misma línea aguda. */
import { test, expect } from 'vitest';
import { X } from './motor';
import { usarAzar, semilla } from '../src/motor/azar';

const linea = (niv: number, va: number, sd = 5, vueltas = 64) => {
  const S = X.preset(X.PRE[0]);
  Object.assign(S, { niv, ...X.LEV[niv], ac: 0 });
  X.set(X.ajusta(S));
  X.get().i.cavaquinho.va = va;
  usarAzar(semilla(sd)); X.reset(); X.VZ.alto = 0;
  const l = Array.from({ length: vueltas }, (_, c) => { X.run(); return X.rasgueo(X.acordeEn(c, 0)); });
  usarAzar(null);
  return Array.from({ length: vueltas / 4 }, (_, k) => JSON.stringify(l.slice(k * 4, k * 4 + 4)));
};

test('con variación, la vuelta de cuatro acordes rara vez suena igual a la anterior ni sube siempre', () => {
  const aguda = ([k, s]: [string, number]) => Object.values(X.RASGUEO).flat().find(x => x[0] === k)![2] + s;
  let igual = 0, sube = 0, total = 0;
  for (let sd = 1; sd <= 20; sd++) linea(1, 1, sd).forEach((x, k, l) => {
    const [a, b, c] = (JSON.parse(x) as [string, number][]).map(aguda);
    total++; igual += +(k > 0 && x === l[k - 1]); sube += +(a < b && b < c);
  });
  expect(igual / total).toBeLessThan(.25);
  expect(sube / total).toBeLessThan(.4);
});

test('sin variación, o en Simple, la posición queda fija', () => {
  expect(new Set(linea(1, 0)).size).toBe(1);
  expect(new Set(linea(0, 1)).size).toBe(1);
});

test('ninguna posición mueve la grabación más de 5 semitonos, salvo que no haya otra', () => {
  for (let tono = -6; tono < 6; tono++) for (const t of ['M', '7', 'm', 'h']) for (let r = 0; r < 12; r++) for (const alto of [0, 68, 72, 76, 82]) {
    X.set({ ...X.preset(X.PRE[0]), tono, gp: 0 });
    X.VZ.alto = 0; const menor = Math.abs(X.rasgueo([r, t])[1]);
    X.VZ.alto = alto; expect(Math.abs(X.rasgueo([r, t])[1])).toBeLessThanOrEqual(Math.max(5, menor));
  }
  X.VZ.alto = 0;
});
