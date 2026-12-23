/* Canciones con partitura: se leen bien, y la banda toca justo esas notas y esos acordes. */
import { test, expect } from 'vitest';
import { X } from './motor';
import { CANCIONES, buscaCanciones, seccion } from '../src/datos/canciones';
import * as A from '../src/acciones';
import { acento } from '../src/audio/acompana';
import { batida } from '../src/motor/voces';
import { $s } from '../src/estado';
import { usarAzar, semilla } from '../src/motor/azar';

for (const [id, c] of Object.entries(CANCIONES)) test(`${id}: la melodía y los acordes salen de la partitura`, () => {
  const S = X.preset(X.PRE[0]);
  Object.assign(S, { modo: 3, tono: c.tono, vir: 3, tema: id });
  for (const i of Object.values<any>(S.i)) i.on = true;
  X.set(X.ajusta(S));
  expect(X.get().tema).toBe(id);
  usarAzar(semilla(7));
  X.reset();
  for (const [, s] of c.partes) {
    const q = seccion(id, s);
    expect(q.length % 2).toBe(0);
    for (let j = 0; j < q.length; j += 2) {
      const r = X.run(), notas = [...q[j].notas, ...q[j + 1].notas];
      expect(r.V?.id).not.toBe('cavaquinho');
      expect(r.fuera.has('cavaquinho')).toBe(false);
      expect(notas.map((_, x) => r.F.cavaquinho.m![x] === undefined ? undefined : r.F.cavaquinho.m![x] + c.tono)).toEqual(notas);
      expect([...r.F.cavaquinho.p].map(z => z === 'n')).toEqual(notas.map(n => n !== undefined));
      expect([(r.ch[0][0] + c.tono + 12) % 12, r.ch[0][1]]).toEqual(q[j].ac);
      expect([(r.ch[2][0] + c.tono + 12) % 12, r.ch[2][1]]).toEqual(q[j + 1].ac);
    }
  }
  expect(X.run().golpe).toBe(true);
  usarAzar(null);
});

test('el pandeiro toca maxixe donde corresponde, y «Mi toque» manda', () => {
  const toques = (id: string, k: number) => {
    const S = X.preset(X.PRE[0]);
    Object.assign(S, { modo: 3, tema: id });
    if (k < 0) Object.assign(S.i.pandeiro, { k, c: 'G...G...G...G...' });
    X.set(X.ajusta(S)); usarAzar(semilla(7)); X.reset();
    const q = CANCIONES[id].partes.flatMap(([t, s]) => seccion(id, s).filter((_, j) => j % 2).map(() => [t, X.run().F.pandeiro?.n]));
    usarAzar(null);
    return q;
  };
  for (const id of ['amar', 'cansei', 'quem', 'louro', 'jaca'])
    for (const [t, n] of toques(id, 2)) expect(n).toBe(t === 2 || t === 3 ? 'Maxixe lleno' : 'Maxixe');
  for (const [, n] of [...toques('roupa', 2), ...toques('chula', 2), ...toques('jura', 2), ...toques('amar', -1)]) expect(String(n)).not.toContain('Maxixe');
});

test('el buscador no mira tildes ni mayúsculas, y ordena', () => {
  const todas = { ...CANCIONES };
  for (const id in CANCIONES) if (id !== 'jura') delete CANCIONES[id];
  const extra = { ...CANCIONES.jura, nombre: 'Água', autor: 'Zé', anio: 1910 };
  CANCIONES.prueba = extra;
  try {
    expect(buscaCanciones('', 'nombre')).toEqual(['prueba', 'jura']);
    expect(buscaCanciones('', 'autor')).toEqual(['jura', 'prueba']);
    expect(buscaCanciones('', 'anio')).toEqual(['prueba', 'jura']);
    expect(buscaCanciones('SINHO jur', 'nombre')).toEqual(['jura']);
    expect(buscaCanciones('agua', 'nombre')).toEqual(['prueba']);
    expect(buscaCanciones('1928', 'nombre')).toEqual(['jura']);
    expect(buscaCanciones('nada', 'nombre')).toEqual([]);
  } finally {
    for (const id in CANCIONES) delete CANCIONES[id];
    Object.assign(CANCIONES, todas);
  }
});

test('Canciones no toca las partes de Música, y al salir vuelven tempo y tono', () => {
  $s.S = X.ajusta(X.preset(X.PRE[0]));
  A.ponBpm(101); A.ponAjuste('tono', -2);
  A.largoParte(0, 32); // partes propias: ni el ritmo ni Canciones las cambian
  const partes = JSON.stringify($s.S.can.p);
  A.ponModo(3); expect($s.S).toMatchObject({ bpm: 84, tono: 1, tema: 'jura' });
  A.eligePreset(1); expect($s.S).toMatchObject({ bpm: 84, tono: 1, modo: 3 }); expect($s.S.i.cavaquinho.on).toBe(true);
  $s.S = X.ajusta(JSON.parse(JSON.stringify($s.S))); // recargar la página
  A.ponModo(1); expect($s.S).toMatchObject({ bpm: 101, tono: -2 }); expect($s.S.libre).toBeUndefined();
  expect(JSON.stringify($s.S.can.p)).toBe(partes);
});

test('en la melodía pesan más las notas largas y las que suben que las cortas de paso', () => {
  const _ = undefined, m = [60, 62, 64, 69, _, _, _, _, 67, _, 65, 64, _, _, _, _];
  expect(acento(m, 3)).toBeGreaterThan(acento(m, 8));
  expect(acento(m, 8)).toBeGreaterThan(acento(m, 1));
  expect(acento(m, 0)).toBeGreaterThan(acento(m, 1));
});

test('el segundo cavaquinho rasguea el toque elegido, y Samba 1 si ese toque trae notas o improvisa', () => {
  const S = X.ajusta(X.preset(X.PRE[0])), t = X.D.cavaquinho.t;
  X.set(S);
  for (let k = 0; k < t.length; k++) {
    S.i.cavaquinho.k = k;
    expect(batida(), t[k][0]).toBe(k < 6 ? t[k][1] : t[0][1]);
  }
  Object.assign(S.i.cavaquinho, { k: -1, c: 'A...A...A...A...' });
  expect(batida()).toBe('A...A...A...A...');
});
