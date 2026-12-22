/* El PUM que trae a la banda de vuelta de un silencio: siempre lo da un grave. Reglas en docs/MUSICA.md */
import { test, expect } from 'vitest';
import { X } from './motor';

/** Quién da el PUM con esos instrumentos prendidos y ese que llama */
function pum(on: string[], llama: string, x?: [number, string, number][], fuera: string[] = []): string {
  const s = X.preset(X.PRE[0]);
  for (const id in s.i) s.i[id].on = on.includes(id);
  X.set(s);
  X.reset();
  X.$m.parada = true;
  X.$m.fuera = new Set(fuera);
  X.$m.V = { id: llama, p: '-'.repeat(16), x };
  return X.pum().map(p => p.join(':')).join(' ');
}

test('el surdo y el tantan dan el PUM, y basta con uno', () => {
  expect(pum(['surdo', 'tantan', 'violao', 'baixo', 'repique'], 'repique')).toBe('surdo:O tantan:O');
  expect(pum(['tantan', 'pandeiro', 'repique', 'cavaquinho'], 'repique')).toBe('tantan:O');
  expect(pum(['surdo', 'tantan', 'repique'], 'repique', undefined, ['surdo'])).toBe('tantan:O');
  expect(pum(['surdo', 'tantan'], 'tantan', []), 'la frase medida del tantan va entera').toBe('surdo:O');
});

test('sin surdo ni tantan lo da otro grave, sin cortar al que llama', () => {
  expect(pum(['pandeiro', 'cavaquinho', 'violao'], 'pandeiro'), 'Regional').toBe('violao:b');
  expect(pum(['pandeiro', 'violao', 'baixo'], 'pandeiro')).toBe('baixo:b');
  expect(pum(['pandeiro', 'repique'], 'repique')).toBe('pandeiro:G');
  expect(pum(['pandeiro', 'cavaquinho'], 'pandeiro')).toBe('pandeiro:G');
  expect(pum(['pandeiro', 'cavaquinho'], 'pandeiro', [[8, 'G', 1]])).toBe('');
  expect(pum(['cavaquinho', 'violao'], 'violao')).toBe('');
  expect(pum(['cavaquinho', 'tamborim'], 'tamborim')).toBe('');
});

test('sin silencio, o en el golpe final, no hay PUM', () => {
  pum(['surdo', 'violao'], 'violao');
  X.$m.parada = false;
  expect(X.pum()).toEqual([]);
  X.$m.parada = true;
  X.$m.V = null;
  expect(X.pum()).toEqual([]);
});
