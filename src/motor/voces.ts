/* Cómo se reparten la armonía las cuerdas: qué notas toma el violão, cuándo cede el paso y cómo lleva al acorde siguiente.
   Reglas propias. El usuario las comparó de oído y las aprobó (2026-12-23). */
import { $s } from '../estado';
import { $m } from './memoria';
import type { Frase } from './memoria';
import type { Acorde } from '../datos/armonia';
import { SEC } from '../datos/armonia';
import { D, TIPO } from '../datos/instrumentos';
import { mod } from '../util';
import { acordeEn, bajo, escala } from './armonia';
import { audible, pat } from './patrones';
import { modoDe } from './modos';

/** Zona de los dedos del violão (MIDI) y su centro. El bajo queda abajo; el cavaquinho, arriba */
const DESDE = 50, HASTA = 66, CENTRO = 58;

/** Clases de altura del tono en que está el acorde, desde Re */
const delTono = ([, , k]: Acorde): number[] =>
  ((k ? k.m : SEC[$s.S.ac]?.[2]) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).map(n => mod(n + (k?.o ?? 0)));

/** Notas de los dedos, sin la fundamental, que la da el bajo. La novena reemplaza a la quinta si es del tono y no choca. melodia: notas que suenan encima */
export function notasDedos(ac: Acorde, melodia: number[] = []): number[] {
  const [r, t] = ac, [, tercera, quinta, cuarta] = TIPO[t], nueve = mod(r + 2);
  const choca = melodia.some(n => [1, 11].includes(mod(n - 62 - nueve)));
  const arriba = t !== 'h' && delTono(ac).includes(nueve) && !choca ? 14 : quinta;
  return [tercera, arriba, cuarta].map(x => mod(r + x));
}

/** La posición de la mano más cercana a la anterior. Sin anterior, la más centrada */
export function posicion(clases: number[], antes: number[] | null): number[] {
  const op = clases.map(c => Array.from({ length: HASTA - DESDE + 1 }, (_, k) => DESDE + k).filter(n => mod(n - 62) === c));
  let mejor: number[] = [], menos = Infinity;
  for (const a of op[0]) for (const b of op[1]) for (const c of op[2]) {
    const m = [a, b, c].sort((x, y) => x - y);
    /* una mano no estira más, y dos notas pegadas abajo suenan turbias */
    if (m[2] - m[0] > 14 || m[1] - m[0] < 2 && m[0] < 55) continue;
    const mueve = antes ? m.reduce((s, n, k) => s + Math.abs(n - antes[k]), 0) : 0,
      costo = mueve + Math.abs((m[0] + m[1] + m[2]) / 3 - CENTRO) * (antes ? .35 : 1);
    if (costo < menos) { menos = costo; mejor = m; }
  }
  return mejor;
}

let mano: number[] | null = null, puesto = '';
/** Dedos del violão para este acorde. Mientras el acorde no cambia, la mano no se mueve */
export function manoViolao(ac: Acorde, x: number): number[] {
  const m = modoDe($s.S).id === 'temas' ? ($m.F.cavaquinho?.m ?? []).slice(x > 6 ? 8 : 0, x > 6 ? 16 : 8).filter(n => n !== undefined) : [],
    n = notasDedos(ac, m), k = `${ac[0]} ${n}`;
  if (k !== puesto || !mano) {
    mano = posicion(n, mano);
    puesto = k;
  }
  return [...mano];
}
/** La banda parte de nuevo: la mano también */
export function sueltaMano(): void {
  mano = null;
  puesto = '';
}

/** Notas del vibráfono para un golpe: el grado pedido, en la altura más cercana a la que sonó antes. Grado 4: tercera y séptima juntas */
let vibra = 74;
export function notasVibra(g: number, ac: Acorde): number[] {
  const l = TIPO[ac[1]], cerca = (n: number, de: number) => { const m = mod(n - de + 6) - 6 + de; return m > 86 ? m - 12 : m < 66 ? m + 12 : m; };
  const de = (k: number) => ac[0] + 62 + (l[k] ?? 12);
  if (g === 4) { const a = cerca(de(1), 71), b = cerca(de(3), a + 6); vibra = b; return [a, b]; }
  return [vibra = cerca(de(g), Math.round((vibra * 2 + 76) / 3))];
}

/** El violão toca bossa nova: lleva solo la armonía, y el segundo cavaquinho calla para no taparla */
export const enBossa = (): boolean => $s.S.i.violao.on && !!D.violao.t[$s.S.i.violao.k]?.[0].startsWith('Bossa');

/** Batida del segundo cavaquinho en Canciones: la que eligió el usuario si es de puros rasgueos; si no, Samba 1 */
export function batida(): string {
  if (enBossa()) return '................';
  const p = pat('cavaquinho'), k = $s.S.i.cavaquinho.k;
  return p && !/[1-8]/.test(p) && !(k >= 0 && D.cavaquinho.t[k][2]) ? p : D.cavaquinho.t[0][1];
}

/** Si el cavaquinho rasguea fuerte en el cuadro x */
export function cedePaso(x: number): boolean {
  if (!audible('cavaquinho') || $m.fuera.has('cavaquinho')) return false;
  const p = modoDe($s.S).id === 'temas' ? batida() : $m.F.cavaquinho?.p ?? pat('cavaquinho');
  return 'AI'.includes(p[x]) && x % 4 !== 0;
}

/** Tres notas por la escala que llegan al bajo del acorde que viene, en el último tiempo de la vuelta. null si la melodía está ocupada, el acorde no cambia o no queda espacio */
export function camina(c: number, m: (number | undefined)[], p: string): Frase | null {
  if (m.slice(12, 15).some(n => n !== undefined)) return null;
  const ac = acordeEn(c, 12), viene = acordeEn(c + 1, 0), fin = bajo(viene);
  if (ac[0] === viene[0]) return null;
  /* llega desde el lado donde está el bajo de ahora, sin bajar de la sexta cuerda */
  const baja = bajo(ac) > fin || fin < 44,
    n = baja ? escala(ac, fin + 1, fin + 9).slice(0, 3).reverse() : escala(ac, fin - 9, fin - 1).slice(-3);
  if (n.length < 3) return null;
  const notas: (number | undefined)[] = [];
  n.forEach((z, k) => { notas[12 + k] = z; });
  return { p: p.slice(0, 12) + 'nnn' + p.slice(15), m: notas, r: 'Baixaria' };
}
