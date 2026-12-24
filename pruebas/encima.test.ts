/* «Para cantar encima»: deja la percusión y devuelve la banda tal como estaba. */
import { beforeEach, expect, test } from 'vitest';
import { X } from './motor';
import * as A from '../src/acciones';
import { ENCIMA, buscaEncima, enlacesDe } from '../src/datos/encima';
import { $s } from '../src/estado';

const on = () => X.I.map(d => d.id).filter(id => $s.S.i[id].on);
beforeEach(() => { X.set(X.ajusta(X.preset(X.PRE[1]))); $s.solo = null; $s.bpm0 = null; $s.mine = []; });

test('cada ritmo de fábrica tiene títulos, con crédito y con su aclaración traducida', () => {
  expect(Object.keys(ENCIMA)).toEqual(X.PRE.map(p => p[0]));
  const titulos = Object.values(ENCIMA).flat().map(c => c.t);
  expect(new Set(titulos).size).toBe(titulos.length);
  for (const l of Object.values(ENCIMA)) expect(l).toHaveLength(10);
  for (const c of Object.values(ENCIMA).flat()) {
    expect(c.t && c.de).toBeTruthy();
    if (c.nota) expect(X.DIC[c.nota]).toHaveLength(2);
  }
});

test('al cantar suena solo la percusión, y al dejar de cantar vuelve la banda que había', () => {
  A.alterna('banjo'); A.ponBpm(77);
  const antes = on();
  A.cantaEncima('Madalena do Jucu');
  expect(on()).toEqual(antes.filter(id => !X.D[id].ac));
  expect($s.S.bpm).toBe(77);
  A.cantaEncima('Batuque na cozinha');
  A.cantaEncima('Batuque na cozinha');
  expect(on()).toEqual(antes);
  expect($s.S.encima).toBeUndefined();
});

test('cambiar de ritmo o de modo también devuelve las cuerdas', () => {
  A.cantaEncima('Madalena do Jucu');
  A.eligePreset(2);
  expect([on().includes('violao'), $s.S.encima]).toEqual([true, undefined]);
  A.cantaEncima('Trem das onze');
  A.ponModo(1);
  expect([on().includes('violao'), $s.S.encima]).toEqual([true, undefined]);
});

test('lo elegido se recuerda al recargar; un título que ya no existe se olvida', () => {
  A.cantaEncima('Madalena do Jucu');
  const s = JSON.parse(JSON.stringify($s.S));
  expect(X.ajusta(s).encima?.t).toBe('Madalena do Jucu');
  s.encima.t = 'Otra';
  expect(X.ajusta(s).encima).toBeUndefined();
});

test('cada título lleva a buscar el original y la letra, con los signos bien escritos', () => {
  const { oir, letra } = enlacesDe(ENCIMA.Baiano.find(c => c.t.startsWith('O que é'))!);
  expect(new URL(oir).searchParams.get('search_query')).toBe('O que é que a baiana tem? Dorival Caymmi samba');
  expect(new URL(letra).searchParams.get('q')).toBe('O que é que a baiana tem? Dorival Caymmi');
});

test('en Canciones se buscan todos los títulos por nombre, autor o ritmo, sin tildes', () => {
  expect(buscaEncima('')).toHaveLength(80);
  expect(buscaEncima('bossa nova')).toHaveLength(10);
  expect(buscaEncima('coracao monarco')).toMatchObject([{ t: 'Coração em desalinho', ritmo: 'Pagode' }]);
  expect(buscaEncima('', 'Batucada')).toHaveLength(10);
  expect(buscaEncima('xyz')).toEqual([]);
});
