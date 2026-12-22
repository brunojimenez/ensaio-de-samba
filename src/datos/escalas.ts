/* Escalas para practicar en el cavaquinho: notas, acordes de base y dónde se pisan. */
import { NOTAS } from './armonia';

export interface Escala {
  nombre: string;
  /** Semitonos desde la nota de partida, con la octava */
  s: number[];
  /** Acordes de base: el de reposo y el que lleva a él (quinto grado) */
  base: ['M' | 'm', '7' | 'm'];
}

export const ESCALAS: Escala[] = [
  { nombre: 'Menor armónica', s: [0, 2, 3, 5, 7, 8, 11, 12], base: ['m', '7'] },
  { nombre: 'Menor natural', s: [0, 2, 3, 5, 7, 8, 10, 12], base: ['m', 'm'] },
  { nombre: 'Escala mayor', s: [0, 2, 4, 5, 7, 9, 11, 12], base: ['M', '7'] },
];

/** Cavaquinho al aire, de grave a aguda: Re, Sol, Si, Re */
export const CUERDAS = [62, 67, 71, 74];

/** Notas MIDI de la escala. t: nota de partida, 0 es Do. Parte en la más grave que tiene el cavaquinho. */
export const notasEscala = (e: number, t: number): number[] => ESCALAS[e].s.map(x => CUERDAS[0] + (t + 10) % 12 + x);

/** Cada grado usa su propia letra: Mi menor armónica lleva D#, no Eb */
export function nombresEscala(e: number, t: number): string[] {
  const LETRAS = 'CDEFGAB', NAT = [0, 2, 4, 5, 7, 9, 11], raiz = LETRAS.indexOf(NOTAS[t][0]);
  return ESCALAS[e].s.map((x, k) => {
    const l = (raiz + k) % 7, d = ((t + x - NAT[l]) % 12 + 18) % 12 - 6;
    return LETRAS[l] + (d < 0 ? 'b' : '#').repeat(Math.abs(d));
  });
}

export interface Posicion {
  /** Primer y último traste del dibujo */
  de: number;
  a: number;
  /** [cuerda (0 es la grave), traste] de cada nota */
  n: [number, number][];
}

/** La posición con menos estiramiento donde caben todas las notas sin mover la mano; si hay varias, la más cerca de la cejuela. Cada cuerda se termina antes de pasar a la siguiente */
export function posicion(notas: number[]): Posicion {
  for (let ancho = 3; ; ancho++) for (let de = 0; de < 13; de++) {
    const n = notas.map((m): [number, number] | undefined => {
      for (let c = 0; c < CUERDAS.length; c++) if (m - CUERDAS[c] >= de && m - CUERDAS[c] <= de + ancho) return [c, m - CUERDAS[c]];
    });
    if (n.every(x => x)) return { de, a: de + ancho, n: n as [number, number][] };
  }
}
