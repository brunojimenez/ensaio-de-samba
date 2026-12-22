/* Entrenar con cavaquinho: la escala, su base y dónde se pisa. */
import { test, expect } from 'vitest';
import { X } from './motor';
import * as A from '../src/acciones';
import { CUERDAS, ESCALAS, nombresEscala, notasEscala, posicion } from '../src/datos/escalas';

const TODAS = ESCALAS.flatMap((_, es) => Array.from({ length: 12 }, (_, no) => [es, no]));

test('Mi menor armónica: notas, nombres y posición', () => {
  expect(notasEscala(0, 4)).toEqual([64, 66, 67, 69, 71, 72, 75, 76]);
  expect(nombresEscala(0, 4)).toEqual(['E', 'F#', 'G', 'A', 'B', 'C', 'D#', 'E']);
  expect(posicion(notasEscala(0, 4))).toEqual({ de: 2, a: 5, n: [[0, 2], [0, 4], [0, 5], [1, 2], [1, 4], [1, 5], [2, 4], [2, 5]] });
});

test('toda escala cabe en una mano y cada cuerda y traste da su nota', () => {
  for (const [es, no] of TODAS) {
    const m = notasEscala(es, no), p = posicion(m), letras = nombresEscala(es, no).map(n => n[0]);
    expect(m[0] % 12).toBe(no);
    expect(p.a - p.de).toBeLessThanOrEqual(4);
    expect(p.a).toBeLessThanOrEqual(15);
    p.n.forEach(([c, t], x) => expect(CUERDAS[c] + t).toBe(m[x]));
    expect(new Set(letras.slice(0, 7)).size).toBe(7);
  }
});

test('la app toca la escala, el turno la repite y el violão pone la base, en cualquier tono de la banda', () => {
  for (const [es, no] of TODAS) for (const l of [1, 2, 4]) for (const tono of [-6, 0, 5]) {
    const S = X.preset(X.PRE[0]);
    Object.assign(S, { modo: 2, tono, ent: { ...S.ent, id: 'cavaquinho', es, no, l, q: 2, a: 0 } });
    X.set(X.ajusta(S)); X.reset();
    const sube = notasEscala(es, no), v = Array.from({ length: l * 4 }, () => X.run());
    expect(X.audible('violao')).toBe(true); expect(X.audible('surdo')).toBe(false);
    v.forEach((r, k) => {
      const f = r.F.cavaquinho, n = f.m!.filter(x => x !== undefined).map(x => x! + tono);
      expect(n).toEqual((l === 1 ? k >> 1 : k % l) % 2 ? [...sube].reverse() : sube);
      expect([...f.p].map(c => c === 'n')).toEqual(Array.from(f.m!, x => x !== undefined));
      expect(r.E!.f).toBe((k / l | 0) % 2);
      expect((r.ch[0][0] + tono + 14) % 12).toBe(no); expect((r.ch[2][0] + tono + 14) % 12).toBe((no + 7) % 12);
      expect([r.ch[0][1], r.ch[2][1]]).toEqual(ESCALAS[es].base);
    });
  }
});

test('los otros instrumentos siguen como antes, y un ajuste malo se repara', () => {
  const S = X.preset(X.PRE[0]);
  Object.assign(S, { modo: 2, ent: { id: 'cavaquinho', es: 9, no: -3 } });
  expect(X.ajusta(S).ent).toMatchObject({ id: 'cavaquinho', es: 0, no: 4 });
  S.ent.id = 'pandeiro'; X.set(S); X.reset();
  expect(X.run().F.pandeiro.m).toBeUndefined(); expect(X.audible('violao')).toBe(false);
  for (const e of ESCALAS) expect(X.DIC[e.nombre]).toBeTruthy();
});

test('pinchar un cuadro de la escala no cambia el toque de la banda', () => {
  X.set(X.ajusta(X.preset(X.PRE[0]))); A.ponModo(2); A.entrenaCon('cavaquinho');
  const antes = JSON.stringify(X.get().i.cavaquinho);
  A.giraPaso('cavaquinho', 0);
  expect(JSON.stringify(X.get().i.cavaquinho)).toBe(antes);
});
