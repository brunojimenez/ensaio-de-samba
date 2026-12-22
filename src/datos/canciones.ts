/* Canciones con partitura. Solo obras de dominio público; de dónde sale cada una: docs/PARTITURAS.md.

   Cómo se escribe un compás de 2/4: 'acorde | notas'.
   Nota: nombre y octava (Ab4, B4, Db5; el do central es C4), y ':n' si dura más de una semicorchea. r: silencio.
   Cada compás suma 8 semicorcheas, y cada sección tiene un número par de compases (la app piensa en vueltas de 2).
   Se escribe en el tono original; tono dice cuál es, en semitonos desde Re, y el usuario lo puede cambiar. */
import type { Acorde } from './armonia';

export interface Cancionero {
  nombre: string;
  autor: string;
  anio: number;
  /** Partitura de la que se copió, para el crédito */
  fuente: string;
  url: string;
  bpm: number;
  tono: number;
  menor: boolean;
  /** [tipo de parte (ver PN), sección] */
  partes: [number, string][];
  secciones: Record<string, string[]>;
}

const JURA_A = [
  'Eb | D5:4 C5:2 r:2', 'Eb | r:8', 'Bb7 | D5:4 C5:2 r:2', 'Bb7 | r:8',
  'Bb7 | D5:4 C5:2 r:2', 'Bb7 | r:2 D4:2 F4:2 D4:2', 'Eb | C4 r:7', 'Eb | r:8',
];
const JURA_CASA2 = [
  'Eb7 | Eb5:2 Eb5:2 F5 G5:2 r', 'Eb7 | F5 F5 Eb5:2 Db5 Eb5:2 r', 'Ab | Db5:2 C5:2 B4 C5:3', 'Ab | Eb5 r:7',
  'Eb | r Bb4:2 D5 C5:2 r:2', 'Bb7 | Ab4:2 Bb4:2 Ab4 F4:3', 'Eb | Eb4 r:7',
];
const JURA_B = ['Bb7 | Ab5:6 r:2', 'Bb7 | r Bb4 Bb4:2 Ab5:2 Bb4:2', 'Eb | G5:6 r:2', 'C7 | r D5:3 F5 C5:3', 'Fm | Eb5 Eb5 Ab4:2 D5:2 Ab4:2'];

export const CANCIONES: Record<string, Cancionero> = {
  jura: {
    nombre: 'Jura',
    autor: 'Sinhô',
    anio: 1928,
    fuente: 'Musica Brasilis, CC BY-SA',
    url: 'https://musicabrasilis.org.br/pt-br/partituras/sinho-jura/',
    bpm: 84,
    tono: 1,
    menor: false,
    partes: [[0, 'intro'], [2, 'refrao1'], [2, 'refrao2'], [1, 'estrofa'], [2, 'refrao1'], [2, 'final']],
    secciones: {
      intro: [
        'Bb7 | C5:3 Ab4 r Bb4 G5 Bb4', 'Eb | F5:3 Eb5 r G4 D5 A4', 'Bb7 | C5:3 Ab4 r Bb4 G5 D5', 'Eb | F5 Eb5 C5 Bb4 G4 Eb4 C4 Bb3',
        'Bb7 | C5:3 Ab4 r Bb4 G5 Bb4', 'Eb | F5:3 Eb5 r G4 D5 A4', 'Bb7 | C5 r:7', 'Eb | r:8',
      ],
      refrao1: [
        ...JURA_A,
        'Eb | D5:4 C5:2 r:2', 'Eb | r:2 Bb4:2 C5:2 Db5:2', 'Bb | D5:4 F5:4', 'Bb | F5 r G5:2 A5:2 G5:2',
        /* el tresillo F5 G5 F5 queda en dos semicorcheas: la grilla no tiene tresillos */
        'F7 | D5:4 C5:2 r:2', 'F7 | r:2 C5:2 D5:2 Eb5:2', 'Bb7 | F5 Ab5:2 r F5 G5 D5:2', 'Bb7 | Bb4:2 Ab4:2 F4 D4:2 r',
      ],
      refrao2: [...JURA_A, ...JURA_CASA2, 'Eb | r:2 Bb4:2 Ab5:2 Bb4:2'],
      estrofa: [
        ...JURA_B, 'Bb7 | C5:4 F4:2 F4:2', 'Eb | Bb4:8', 'Eb | Bb4 r Bb4:2 Ab5:2 Bb4:2',
        ...JURA_B, 'Bb7 | C5:4 D4:4', 'Eb | Eb4 r:7', 'Eb | r:8',
      ],
      final: [...JURA_A, ...JURA_CASA2, 'Eb | r:8'],
    },
  },
};

export interface Compas {
  /** Fundamental en semitonos desde Re, y tipo */
  ac: Acorde;
  /** Nota MIDI en cada semicorchea donde empieza una nota */
  notas: (number | undefined)[];
}

const LETRA: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const altura = (n: string) => LETRA[n[0]] + (n[1] === 'b' ? -1 : n[1] === '#' ? 1 : 0);

export function leeCompas(t: string): Compas {
  const m = /^([A-G][b#]?)(7|m)? \| (.+)$/.exec(t);
  if (!m) throw new Error('compás mal escrito: ' + t);
  const notas: Compas['notas'] = Array(8).fill(undefined);
  let x = 0;
  for (const z of m[3].split(' ')) {
    const q = /^(?:r|([A-G][b#]?)(\d))(?::(\d))?$/.exec(z);
    if (!q) throw new Error('nota mal escrita: ' + z + ' en ' + t);
    if (q[1]) notas[x] = 12 * (+q[2] + 1) + altura(q[1]);
    x += +(q[3] ?? 1);
  }
  if (x !== 8) throw new Error(`el compás suma ${x} semicorcheas y no 8: ${t}`);
  return { ac: [(altura(m[1]) + 10) % 12, m[2] === '7' ? 7 : m[2] ?? 'M'], notas };
}

const LEIDAS = new Map<string, Compas[]>();
/** Compases de una sección, ya leídos */
export function seccion(id: string, s: string): Compas[] {
  const k = id + '/' + s;
  if (!LEIDAS.has(k)) LEIDAS.set(k, CANCIONES[id].secciones[s].map(leeCompas));
  return LEIDAS.get(k)!;
}

/** Partes en el formato de Canción: [tipo, compases] */
export const partesDe = (id: string): [number, number][] =>
  CANCIONES[id].partes.map(([t, s]) => [t, CANCIONES[id].secciones[s].length]);

export type Orden = 'nombre' | 'autor' | 'anio';

const llano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Canciones que tienen todas las palabras buscadas (nombre, autor o año; sin importar tildes), en orden */
export function buscaCanciones(texto: string, orden: Orden): string[] {
  const palabras = llano(texto).split(/\s+/).filter(Boolean);
  return Object.keys(CANCIONES)
    .filter(id => {
      const c = CANCIONES[id], t = llano(`${c.nombre} ${c.autor} ${c.anio}`);
      return palabras.every(p => t.includes(p));
    })
    .sort((x, y) => {
      const a = CANCIONES[x], b = CANCIONES[y];
      return (orden === 'anio' ? a.anio - b.anio : a[orden].localeCompare(b[orden], 'pt')) || a.nombre.localeCompare(b.nombre, 'pt');
    });
}
