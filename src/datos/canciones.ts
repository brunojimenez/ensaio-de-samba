/* Canciones con partitura. Solo obras de dominio público; de dónde sale cada una: docs/PARTITURAS.md.

   Cómo se escribe un compás de 2/4: 'acorde | notas'.
   Nota: nombre y octava (Ab4, B4, Db5; el do central es C4), y ':n' si dura más de una semicorchea. r: silencio.
   Cada compás suma 8 semicorcheas, y cada sección tiene un número par de compases (la app piensa en vueltas de 2).
   Se escribe en el tono original; tono dice cuál es, en semitonos desde Re, y el usuario lo puede cambiar. */
import type { Acorde } from './armonia';

export interface Cancionero {
  nombre: string;
  /** TRADICIONAL si nadie sabe quién la hizo; el año es entonces el del libro que la recogió */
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

export const TRADICIONAL = 'Tradicional';
/** Mário de Andrade, Ensaio sobre a Música Brasileira, 1928: melodías recogidas del pueblo, sin acompañamiento */
const ENSAIO = { autor: TRADICIONAL, anio: 1928, fuente: 'Mário de Andrade, Ensaio sobre a Música Brasileira', url: 'https://digital.bbm.usp.br/handle/bbm/7652', menor: false };

const JURA_A = [
  'Eb | D5:4 C5:2 r:2', 'Eb | r:8', 'Bb7 | D5:4 C5:2 r:2', 'Bb7 | r:8',
  'Bb7 | D5:4 C5:2 r:2', 'Bb7 | r:2 D4:2 F4:2 D4:2', 'Eb | C4 r:7', 'Eb | r:8',
];
const JURA_CASA2 = [
  'Eb7 | Eb5:2 Eb5:2 F5 G5:2 r', 'Eb7 | F5 F5 Eb5:2 Db5 Eb5:2 r', 'Ab | Db5:2 C5:2 B4 C5:3', 'Ab | Eb5 r:7',
  'Eb | r Bb4:2 D5 C5:2 r:2', 'Bb7 | Ab4:2 Bb4:2 Ab4 F4:3', 'Eb | Eb4 r:7',
];
const JURA_B = ['Bb7 | Ab5:6 r:2', 'Bb7 | r Bb4 Bb4:2 Ab5:2 Bb4:2', 'Eb | G5:6 r:2', 'C7 | r D5:3 F5 C5:3', 'Fm | Eb5 Eb5 Ab4:2 D5:2 Ab4:2'];

const MATUTO = [
  'G | G4:2 A4 B4 C5 C5 B4 A4', 'C7 | G4:2 Bb4:2 Bb4:2 A4:2', 'C | G4:2 A4 G4 F4 E4 D4 C4', 'G | G4:4 r E4 E4 F4',
  'G | G4 G4 A4 B4 C5 D5 B4 A4', 'C7 | G4 G4 Bb4:2 Bb4:2 Bb4 A4', 'C | G4 G4 A4 G4 F4 E4 D4 C4',
];
const CADEIA = ['Eb | Eb4 Eb4 Eb4 Eb4 Eb4:2 F4:2', 'Eb | G4:2 G4 G4 G4:2 G4:2', 'Bb7 | F4:2 F4 F4 F4:2 G4:2'];
const GOSTO = [
  'D | D5:3 F#4 F#4 F#4:2 G4', 'D | A4:3 A4 A4 A4:2 B4', 'A7 | A4:3 G4 F#4 F#4:2 E4', 'D | D4:3 A4 D5:2 D5:2',
  'A7 | C#5 C#5:2 B4 A4 A4:2 G4', 'D | F#4:3 F#4 F#4 F#4:2 G4', 'A7 | A4:3 G4 F#4:2 E4:2',
];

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
  amar: {
    nombre: 'Amar a uma só mulher',
    autor: 'Sinhô',
    anio: 1927,
    fuente: 'Musica Brasilis, CC BY-SA',
    url: 'https://musicabrasilis.org.br/pt-br/partituras/sinho-amar-a-uma-so-mulher/',
    bpm: 84,
    tono: -2,
    menor: false,
    partes: [[0, 'intro'], [1, 'estrofa1'], [1, 'estrofa2'], [2, 'refrao'], [2, 'refrao'], [3, 'vuelta']],
    /* los tresillos quedan en semicorcheas: la grilla no tiene tresillos */
    secciones: {
      intro: [
        'G7 | F5:8', 'G7 | r:4 B5:2 r:2', 'C | E5:8', 'C | r:4 A5:2 r:2',
        'G7 | D5:8', 'G7 | r:2 G4:2 A4 G4:2 r', 'C | E5 B4:2 D5 C5 F#4:2 B4', 'G7 | A4 E4:2 G4 F4 D4:2 G3',
        'G7 | F5:8', 'G7 | r:4 B4:2 r:2', 'C | E5:8', 'C | r:4 A4:4',
        'G7 | D4:4 E4:2 F4:2', 'G7 | G4:2 r:2 D4:2 E4:2', 'G7 | C4 G4:2 F#4 F4 E4:2 D4', 'C | C4:2 r:2 G4:4',
      ],
      estrofa1: [
        'C | C5:4 r:2 B4:2', 'C | A4 B4 G4:2 E4:2 C4:2', 'C | B4:6 A4:2', 'C | G4 G4 E4:2 C4:2 G3:2',
        'C | G4:6 C5:2', 'D7 | F#4:4 F#4:2 C5:2', 'G7 | F4 B3 C4 C#4 D4 Db4:2 C4', 'G7 | B3:2 r:6',
        'G7 | F4:2 F4:2 F4 G4:3', 'G7 | C5:3 B4 A4 B4:3', 'G7 | A4:8', 'G7 | F4:8',
        'G7 | F4:2 F4:2 F4 G4:3', 'G7 | C5:3 B4 A4 B4:3', 'C | A4:8', 'C | E4:2 r:2 G4:4',
      ],
      estrofa2: [
        'C | C5:4 r:2 B4:2', 'C | A4 B4 G4:2 E4:2 C4:2', 'C | B4:6 A4:2', 'C | G4 G4 E4:2 C4:2 G3:2',
        'C | G4:6 C5:2', 'D7 | F#4:4 F#4:2 C5:2', 'G7 | F4 B3 C4 C#4 D4 Db4:2 C4', 'G7 | B3:2 r:6',
        'G7 | F4:2 F4:2 F4 G4:3', 'G7 | C5:3 B4 A4 B4:3', 'G7 | A4:8', 'G7 | F4:8',
        'G7 | F4:2 F4:2 F4 G4:3', 'G7 | C5:3 B4 A4 B4:3', 'C | A4:8', 'C | E4:6 r:2',
      ],
      refrao: [
        'C | E5 E5:2 E5:2 E5:2 D5', 'A7 | C#5:3 A4 A4 A4:3', 'D7 | A4:8', 'D7 | D5:8',
        'G7 | D5 D5:2 D5:2 D5:2 C5', 'G7 | G4:4 G4 G4:3', 'C | G4:8', 'C | C5:8',
        'Dm | A4:2 A4:2 F4 A4:3', 'F | D5:3 C5 A4 F#4:3', 'C | G4:2 r:2 E4:2 G4:2', 'C | D5 C5:2 G4:2 E4:3',
        'G7 | D4 D4 F4:2 B4 A4:2 r', 'G7 | E4:2 G4:2 F4 D4:3', 'C | r E5 F5 F#5 G5 E6 B5 D6', 'C | C6 E5 A5 G5 E5 C5 A4 G4',
      ],
      vuelta: [
        'G7 | F5:8', 'G7 | r:4 B5:2 r:2', 'C | E5:8', 'C | r:4 A5:2 r:2',
        'G7 | D5:8', 'G7 | r:2 G4:2 A4 G4:2 r', 'C | E5 B4:2 D5 C5 F#4:2 B4', 'G7 | A4 E4:2 G4 F4 D4:2 G3',
        'G7 | F5:8', 'G7 | r:4 B4:2 r:2', 'C | E5:8', 'C | r:4 A4:4',
        'G7 | D4:4 E4:2 F4:2', 'G7 | G4:2 r:2 D4:2 E4:2', 'G7 | C4 G4:2 F#4 F4 E4:2 D4', 'C | C4:2 r:6',
      ],
    },
  },
  cansei: {
    nombre: 'Cansei',
    autor: 'Sinhô',
    anio: 1929,
    fuente: 'Musica Brasilis, CC BY-SA',
    url: 'https://musicabrasilis.org.br/pt-br/partituras/sinho-cansei/',
    bpm: 84,
    tono: -4,
    menor: false,
    partes: [[0, 'intro'], [1, 'estrofa1'], [1, 'estrofa2'], [2, 'refrao'], [2, 'refrao'], [1, 'estrofa1'], [1, 'estrofa2']],
    /* los tresillos quedan en semicorcheas: la grilla no tiene tresillos */
    secciones: {
      intro: [
        'F7 | Eb4 F4 A4 C5 Eb5 F5 A5 D6', 'Bb | C6 D6 Bb5:2 r F5 F5 F5', 'F7 | G5 G5:2 G5:2 A5:2 A5', 'Bb | F5 E5:2 F5:3 r:2',
        'F7 | Eb4 F4 A4 C5 Eb5 F5 A5 D6', 'Bb | C6 D6 Bb5:2 r F5 F5 F5', 'F7 | G5 G5:2 G5:2 A5:2 A5', 'Bb | Bb5:6 F4:2',
      ],
      estrofa1: [
        'Gm | G4:8', 'Gm | r:6 A4:2', 'Bb | C5:8', 'Bb | r:6 D5:2',
        'G7 | Eb5:4 D5:4', 'G7 | B4:4 Ab4:4', 'Cm | G4:8', 'Cm | r:4 Eb5:4',
        'D7 | D5:2 D4:2 F#4 A4:2 C5', 'D7 | r:2 C5:6', 'Gm | C5 Bb4:2 D5:3 G4:2', 'Gm | Bb4:6 D5:2',
        'C7 | D5:2 C5:2 Bb4:2 G4:2', 'C7 | E4:2 C4:4 A4:2', 'F7 | G4:2 F4:2 A4:2 C5:2', 'F7 | Eb5 r:5 F4:2',
      ],
      estrofa2: [
        'Gm | G4:8', 'Gm | r:6 A4:2', 'Bb | C5:8', 'Bb | r:6 D5:2',
        'G7 | Eb5:4 D5:4', 'G7 | G5:4 D5:4', 'Cm | C5:8', 'Cm | r:6 D5:2',
        'Cm | D5 C5:2 C5 C5 Bb4:3', 'Cm7b5 | Gb4:3 Gb4 Gb4 A4:3', 'Bb | G4 F4:2 Bb4 Bb4:2 D5:2', 'G7 | F5 r:2 D5 D5 F5 Eb5 B4',
        'C7 | D5 C5 G4 Bb4 A4 G4:3', 'F7 | Bb4 A4 r A4 G4 A4 D5 C5', 'Bb | Bb4:8', 'Bb | r:4 Bb5:2 r:2',
      ],
      refrao: [
        'Bb7 | Ab4:2 D5:2 Ab4 D5:3', 'Bb7 | Ab4 Ab4:2 r:5', 'Eb | G4:2 C5:2 G4 C5:3', 'Eb | G4:2 r:6',
        'Bb7 | Bb4 Ab4:2 E4:2 F4:3', 'Bb7 | G4 Ab4:2 Eb5:2 D5:3', 'F7 | C5:2 r:2 A4:4', 'Eb | Bb4:2 r:6',
        'Eb7 | Eb5 Eb5:2 F5:2 G5:3', 'Eb7 | F5 Eb5:2 D5:2 Db5:3', 'Ab | C5:4 F5:4', 'Ab | C5:4 r:4',
        'Bb7 | Bb4 Bb4:2 Ab5:2 F5:3', 'Bb7 | D5 Bb4:2 Ab4:2 F4:3', 'Eb | Eb4:2 r:6', 'Eb | r:4 Eb6:2 r:2',
      ],
    },
  },
  roupa: {
    nombre: 'Com que roupa?',
    autor: 'Noel Rosa',
    anio: 1930,
    fuente: 'Musica Brasilis, CC BY-SA',
    url: 'https://musicabrasilis.org.br/pt-br/partituras/noel-rosa-com-que-roupa/',
    bpm: 88,
    tono: 3,
    menor: false,
    partes: [[0, 'intro'], [1, 'estrofa'], [2, 'refrao'], [3, 'intro'], [1, 'estrofa'], [2, 'refrao'], [3, 'final']],
    /* los tresillos quedan en semicorcheas: la grilla no tiene tresillos */
    secciones: {
      intro: [
        'Gm | A4:4 G4:4', 'Bbm | r A4 G4 F4 A4 G4 F4:2', 'F | C5:8', 'F | r:4 D5 C5 D5 A4',
        'Gm | A4:2 G4:2 D5 C5:3', 'C7 | E4:4 A4 G4:3', 'F | C5:8', 'F | r:8',
        'Gm | A4:4 G4:4', 'Bbm | r A4 G4 F4 A4 G4 F4:2', 'F | C5:8', 'F | r:4 D5 C5 D5 A4',
        'C7 | A4:2 G4:2 D4 F4:3', 'C7 | E4:4 C5:2 A4:2', 'F | F4:8', 'F | r:6 C5:2',
      ],
      final: [
        'Gm | A4:4 G4:4', 'Bbm | r A4 G4 F4 A4 G4 F4:2', 'F | C5:8', 'F | r:4 D5 C5 D5 A4',
        'Gm | A4:2 G4:2 D5 C5:3', 'C7 | E4:4 A4 G4:3', 'F | C5:8', 'F | r:8',
        'Gm | A4:4 G4:4', 'Bbm | r A4 G4 F4 A4 G4 F4:2', 'F | C5:8', 'F | r:4 D5 C5 D5 A4',
        'C7 | A4:2 G4:2 D4 F4:3', 'C7 | E4:4 C5:2 A4:2', 'F | F4:8', 'F | r:8',
      ],
      estrofa: [
        'F | A4:3 G4 F4 G4:3', 'F | A4:3 G4 A4 Bb4:3', 'F | C5:8', 'F | r:2 C4:2 F4:2 A4:2',
        'F | A4:6 Bb4:2', 'F | C5:2 D5:2 C5:2 A4:2', 'C7 | G4:8', 'C7 | r:8',
        'C7 | Bb4 Bb4:3 A4:2 G4:2', 'C7 | Bb4 Bb4:3 A4 G4:3', 'C7 | Bb4:8', 'C7 | r:8',
        'C7 | E5:2 E5:2 D5:2 C5:2', 'C7 | E5 D5:3 C5:2 E5:2', 'F | A4:2 E5:2 D5:2 C5:2', 'C7 | Bb4:2 G4:2 E4 C4:3',
        'F | F4:2 E4:2 F4 G4:3', 'F | A4:2 G4:2 A4:2 Bb4:2', 'F | C5:8', 'F | r:4 A4 Bb4:3',
        'D7 | C5:2 A4:2 A4 Bb4:3', 'D7 | C5:2 A4:2 D5:4', 'Gm | Bb4:8', 'C7 | r:4 C5:4',
      ],
      refrao: [
        'C7 | E5:2 D5:2 C5:2 B4:2', 'C7 | Bb4:2 A4:2 G4 G#4:3', 'F | A4:4 r:4', 'F | r:4 A4 A4:3',
        'Gm | Bb4:4 r:4', 'G7 | r:4 B4:4', 'F | C5:4 A4:2 G#4 G4', 'D7 | F#4:4 C5:4',
        'G7 | B4:2 B4:2 D5:2 Db5:2', 'C7 | C5:2 Bb4:2 G4 A4:3', 'F | F4:8', 'F | r:8',
      ],
    },
  },
  sambalele: {
    ...ENSAIO,
    nombre: 'Sambalelê',
    bpm: 100,
    tono: 0,
    partes: [[0, 'intro'], [1, 'estrofa'], [2, 'refrao'], [1, 'estrofa'], [2, 'refrao'], [1, 'estrofa'], [2, 'refrao']],
    /* los tresillos quedan como semicorchea, corchea y semicorchea, que es lo más cercano */
    secciones: {
      intro: ['D | r:8', 'A7 | r:8'],
      estrofa: [
        'D | D4 D4:2 F#4 A4 F#4:2 D4', 'A7 | E4:4 G4:4', 'A7 | C#4 C#4:2 E4 G4 E4:2 C#4', 'D | D4:4 F#4:4',
        'D | D4 D4:2 F#4 A4 F#4:2 D4', 'A7 | E4:4 G4:4', 'A7 | C#4 C#4:2 E4 G4 E4:2 C#4', 'D | D4:4 D4:4',
      ],
      refrao: [
        'D | D4:2 D4:2 F#4:2 F#4:2', 'A7 | E4 G4:2 E4 G4:2 E4:2', 'A7 | C#4 C#4:2 C#4 E4 E4:2 E4', 'D | D4 F#4:2 D4 F#4:2 F#4:2',
        'D | D4:2 D4:2 F#4:2 F#4:2', 'A7 | E4 G4:2 E4 G4:2 E4:2', 'A7 | C#4 C#4:2 C#4 E4 E4:2 E4', 'D | D4:2 F#4 E4 D4:2 D4:2',
      ],
    },
  },
  matuto: {
    ...ENSAIO,
    nombre: 'Samba do Matuto',
    bpm: 72,
    tono: 5,
    partes: [[0, 'intro'], [2, 'refrao'], [2, 'refrao'], [2, 'refrao'], [2, 'final']],
    secciones: {
      intro: ['G | r:8', 'G | r:5 E4 E4 F4'],
      refrao: [...MATUTO, 'G | G4:4 r E4 E4 F4'],
      final: [...MATUTO, 'G | G4:4 r:4'],
    },
  },
  cadeia: {
    ...ENSAIO,
    nombre: 'Quando eu for pra cadeia',
    bpm: 116,
    tono: 1,
    partes: [[0, 'intro'], [2, 'refrao'], [1, 'estrofa'], [2, 'refrao'], [1, 'estrofa'], [2, 'refrao']],
    secciones: {
      intro: ['Eb | r:8', 'Bb7 | r:6 Bb3:2'],
      refrao: [...CADEIA, 'Eb | Eb4:6 Bb3:2', ...CADEIA, 'Eb | Eb4:8'],
      estrofa: [
        'Ab | Ab4:6 G4:2', 'Bb7 | G4:2 F4:2 r:2 F4:2', 'Eb | G4:6 F4:2', 'Cm | F4:2 Eb4:2 r:2 Eb4:2',
        'Bb7 | F4:6 Eb4:2', 'Eb7 | Eb4:2 Db4:2 r:2 Db4:2', 'Eb7 | Eb4:4 Db4:4', 'Ab | C4:6 Bb3:2',
      ],
    },
  },
  gosto: {
    ...ENSAIO,
    nombre: 'Gosto da negra',
    bpm: 100,
    tono: 0,
    partes: [[0, 'intro'], [1, 'estrofa'], [1, 'estrofa'], [1, 'estrofa'], [1, 'final']],
    secciones: {
      intro: ['D | r:8', 'A7 | r:3 A4 A4 A4:2 A4'],
      estrofa: [...GOSTO, 'D | D4:3 A4 A4 A4:2 A4'],
      final: [...GOSTO, 'D | D4:3 r:5'],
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
  const m = /^([A-G][b#]?)(7|m7b5|m)? \| (.+)$/.exec(t);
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
  return { ac: [(altura(m[1]) + 10) % 12, m[2] === '7' ? 7 : m[2] === 'm7b5' ? 'h' : m[2] ?? 'M'], notas };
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
