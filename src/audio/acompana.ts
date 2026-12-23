/* Cuerdas de Canciones: el cavaquinho lleva la melodía con acentos, un segundo cavaquinho rasguea los acordes, y el violão toca cuerda por cuerda.
   Los números son propios, elegidos de oído por el usuario en una comparación A/B. */
import { $s } from '../estado';
import { $m } from '../motor/memoria';
import type { Acorde } from '../datos/armonia';
import { D } from '../datos/instrumentos';
import { VZ, bajo, dedos } from '../motor/armonia';
import { audible, pat } from '../motor/patrones';
import { MELODIA } from '../motor/tema';
import { modoDe } from '../motor/modos';
import { calla2, hit, nota, rasguea } from './sonido';
import { corre, pulsa } from './toque';

const enCanciones = (): boolean => modoDe($s.S).id === 'temas';

/** Un golpe más suave es también más oscuro */
function tono(hz: number, sale: AudioNode, v = 1): AudioNode {
  const f = $s.C.createBiquadFilter(), g = $s.C.createGain();
  f.type = 'lowpass';
  f.Q.value = .3;
  f.frequency.value = hz;
  g.gain.value = v;
  f.connect(g).connect(sale);
  return f;
}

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

function violao(ch: string, t: number, fz: number, ac: Acorde, x: number, mel?: number): void {
  /* deja lugar al segundo cavaquinho */
  const v = audible(MELODIA) ? .75 : 1;
  if (ch === 'n') return hit('violao', 'n', t, tono(3800 * fz, $s.G.violao, v), fz, ac, mel);
  const s = D.violao.s.find(q => q[0] === ch);
  if (!s) return;
  const { b, c, dur } = s[5]!,
    f = s[2] * fz * (x % 4 === 0 ? .92 : x % 2 ? 1 : .86),
    sale = tono(Math.min(6500, 2600 + 2600 * f), $s.G.violao, v),
    B = bajo(ac);
  if (b !== undefined) nota('violao', B + (b && (ac[1] === 'h' ? 6 : 7) - (B > 45 ? 12 : 0)), t, f * 1.02, sale, 0, 'b');
  if (!c) return;
  calla2('violao', 'd', t);
  const n = dedos(ac, VZ.lo),
    paso = .007 + Math.random() * .008,
    /* la mano no sostiene el acorde entero en cada golpe: los débiles cortan antes */
    du = dur || (x % 2 && ch === 'c' ? .16 + Math.random() * .08 : undefined);
  if (x % 4 === 3 && b === undefined) n.reverse();
  $s.last.violaod = n.map((m, k) => nota('violao', m + (Math.random() - .5) * .07, t + (b !== undefined ? .006 : 0) + k * paso + Math.random() * .003,
    .5 * f * (1 - .09 * k) * (.8 + Math.random() * .4), sale, du, null));
}

/** Toca el golpe a la manera de Canciones. Devuelve false si le toca al camino común */
export function golpeCancion(id: string, ch: string, t: number, fz: number, ac: Acorde, x: number, m?: (number | undefined)[]): boolean {
  if (!enCanciones()) return false;
  if (id === 'violao') violao(ch, t, fz, ac, x, m?.[x]);
  else if (id === MELODIA && ch === 'n' && m?.[x] !== undefined) melodia(t, fz, m, x);
  else return false;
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
