/* Cuerdas de Canciones: el cavaquinho lleva la melodía con acentos, y un segundo cavaquinho rasguea los acordes.
   Los números son propios, elegidos de oído por el usuario en una comparación A/B. */
import { $s } from '../estado';
import { $m } from '../motor/memoria';
import type { Acorde } from '../datos/armonia';
import { D } from '../datos/instrumentos';
import { pat } from '../motor/patrones';
import { MELODIA } from '../motor/tema';
import { modoDe } from '../motor/modos';
import { nota, rasguea, tono } from './sonido';
import { corre, pulsa } from './toque';

const enCanciones = (): boolean => modoDe($s.S).id === 'temas';

/** Cuánto pesa la nota del cuadro x: más las largas y las que suben de un salto, menos las cortas de paso */
export function acento(m: (number | undefined)[], x: number): number {
  let l = 1, a = x - 1;
  while (x + l < 16 && m[x + l] === undefined) l++;
  while (a >= 0 && m[a] === undefined) a--;
  const sube = a >= 0 && m[x]! > m[a]! + 2;
  return (l >= 3 ? 1.1 : l === 2 ? .98 : .8) * (sube ? 1.08 : 1) * (x % 4 === 0 && l < 2 ? 1.08 : 1);
}

function melodia(t: number, fz: number, m: (number | undefined)[], x: number): void {
  const w = fz * acento(m, x) * (.93 + Math.random() * .14);
  nota(MELODIA, m[x]!, t, .9 * w, tono(Math.min(12000, 3500 + 6500 * Math.min(1.2, w)), $s.G[MELODIA]), 0, '', true);
}

/** La nota de la melodía, a la manera de Canciones. Devuelve false si el golpe va por el camino común */
export function golpeCancion(id: string, ch: string, t: number, fz: number, x: number, m?: (number | undefined)[]): boolean {
  if (!enCanciones() || id !== MELODIA || ch !== 'n' || m?.[x] === undefined) return false;
  melodia(t, fz, m, x);
  return true;
}

/** Batida del segundo cavaquinho: la que eligió el usuario si es de puros rasgueos; si no, Samba 1 */
export function batida(): string {
  const p = pat(MELODIA), k = $s.S.i[MELODIA].k;
  return p && !/[1-8]/.test(p) && !(k >= 0 && D[MELODIA].t[k][2]) ? p : D[MELODIA].t[0][1];
}

/** El segundo cavaquinho, que rasguea los acordes bajo la melodía. Calla en los silencios y cierra con el golpe final */
export function acompana(t: number, x: number, ac: Acorde): void {
  if (!enCanciones()) return;
  if ($m.parada && !$m.golpe) {
    $s.last.cavaquinho2?.gain.setTargetAtTime(0, t, .02);
    return;
  }
  const ch = $m.parada ? x ? '.' : 'A' : batida()[x];
  if (ch === '.') return;
  const lleno = [2, 3].includes($m.parte?.t ?? 0);
  /* alto 0: el acorde queda en su posición grave y tapa menos la melodía */
  rasguea(MELODIA, ch, Math.max($s.C.currentTime, t + corre('cavaquinho2')), $s.G.cavaquinho2, lleno ? .62 : .5 * pulsa(MELODIA, x), ac, 'cavaquinho2', 0);
}
