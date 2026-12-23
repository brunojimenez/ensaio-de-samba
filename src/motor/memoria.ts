/* Memoria del motor: lo que el arreglador recuerda de una vuelta a la otra.
   Solo el motor la escribe. El programador de tiempos y la pantalla la leen como PlanVuelta (ver arreglador.ts). */
import type { Suelto } from '../datos/instrumentos';

/** Lo que toca un instrumento en una vuelta, si no es su toque de siempre. p: 16 pasos, una letra por golpe, '.' silencio. */
export interface Frase {
  p: string;
  /** Rótulo que ve el usuario: «Frase», «Baixaria», «¡Brilla!», «Se luce»… */
  r?: string;
  /** Notas MIDI por paso, para las cuerdas */
  m?: (number | undefined)[];
  /** Nombre del toque, si es uno de la lista */
  n?: string;
  /** Multiplica el volumen (la cuíca cuando se luce) */
  luz?: number;
  /** Llamada que crece hacia la entrada de la banda */
  sube?: boolean;
  /** Golpes entre pasos (tresillos) */
  x?: Suelto[];
  /** La llamada termina en un golpe fuerte (grave en el pandeiro, tapa en el repique y el tantan) en el 1 de la vuelta siguiente */
  tum?: boolean;
  /** Suena aunque la banda calle, salvo donde tiene «-» */
  vuelve?: boolean;
}

/** Frases de la vuelta por instrumento, más el cuerpo del tantan (_c) y su mano (_m). */
export type Frases = Record<string, Frase> & { _c?: string; _m?: number };

/** Virada o llamada: un instrumento que sale de su toque. '-' en p: sigue su toque en ese paso. */
export interface Virada extends Frase {
  id: string;
}

/** Corte de una parada: pasos donde todos golpean (t) y desde dónde vuelve a sonar la llamada (s). */
export interface Corte {
  t: number[];
  s: number;
}

/** Dónde va la vuelta dentro de la canción. */
export interface EnCurso {
  fin?: false;
  /** Parte, vuelta dentro de ella, vueltas que dura */
  k: number;
  j: number;
  n: number;
  /** Tipo de esta parte y de la que sigue */
  t: number;
  s?: number;
}
/** El golpe que cierra la canción. No tiene parte ni vuelta. */
export interface Cierre {
  fin: true;
  k?: undefined;
  j?: undefined;
  n?: undefined;
  t?: undefined;
  s?: undefined;
}
export type Parte = EnCurso | Cierre;

/** Niveles por instrumento: [inicio, fin] de la vuelta; r: sube de a poco. */
export type Niveles = Record<string, number[]> & { r?: boolean };

/** Estado de Entrenar: modelo que se repite, fase actual (Escucha, Te toca, Juntos) y la que sigue. */
export interface Entreno {
  key: string;
  c0: number;
  rn: number;
  m: { p: string; n?: string; c?: string; m?: number; notas?: (number | undefined)[] }[];
  f?: number;
  sig?: number;
}

/** Lo que el programador necesita para tocar una vuelta. */
export interface PlanVuelta {
  /** Vueltas planeadas; la que suena es ciclo - 1 */
  ciclo: number;
  F: Frases;
  V: Virada | null;
  /** Instrumentos que descansan esta vuelta */
  fuera: Set<string>;
  parada: boolean;
  /** Vuelta del golpe final que pidió «Cerrar» en Banda, o null */
  final: number | null;
  /** Golpe final de la canción */
  golpe: boolean;
  corte: Corte | null;
  NV: Niveles;
  parte: Parte | null;
  /** Número 0–3 de la tira en «Viradas en 4 tiempos», o -1 */
  tiempo: number;
  /** Texto de la sección (Estrofa · Fuerte · destaca…) */
  seccion: string;
  E: Entreno | null;
}

/** Todo lo que el motor recuerda: el plan más su memoria interna. */
export interface Memoria extends PlanVuelta {
  cadena: number;
  ultimo: string | null;
  usada: Record<string, string>;
  base: Set<string>;
  destaca: string | null;
  FIJO: string;
  brillo: number;
  espera: number;
  pausa: Record<string, number>;
  /** Último adorno que subió hasta el 1 */
  subio: string;
  ultimaLlamada: string;
  /** Figura del cierre que viene o del último, para no repetirla */
  ultimoCierre: string;
}

export const nuevaMemoria = (): Memoria => ({
  ciclo: 0, cadena: 0, F: {}, V: null, fuera: new Set(), parada: false, golpe: false, final: null, corte: null, NV: {}, parte: null,
  tiempo: -1, seccion: '', E: null, ultimo: null, usada: {}, base: new Set(), destaca: null, FIJO: '', brillo: 0, espera: 2,
  pausa: { pratos: 0, carrilhao: 2, triangulo: 1, vibrafone: 1, olas: 0, semillas: 0, sube: 0 }, ultimaLlamada: '', subio: '', ultimoCierre: '',
});

export const $m: Memoria = nuevaMemoria();
