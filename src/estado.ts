/* Estado mutable compartido del motor y la interfaz.
   Antes eran variables sueltas dentro de un bloque de index.html; ahora todas viven aquí y cada módulo las nombra como $s.<campo>. */
import type { Ajustes } from './ajustes';
import type { Acorde } from './datos/armonia';
import type { Entreno, Frases, Parte, Virada } from './motor/memoria';

/** Un paso agendado: lo que la pantalla muestra en el momento t. Es una foto: el motor puede ir más adelante */
export interface Paso {
  tipo: 'paso';
  /** Hora del audio, en segundos */
  t: number;
  /** Paso 0–15 */
  x: number;
  /** Vuelta */
  c: number;
  /** Instrumentos que golpean en este paso */
  golpean: string[];
  V: Virada | null;
  F: Frases;
  fuera: Set<string>;
  parada: boolean;
  tiempo: number;
  acorde: Acorde;
  seccion: string;
  parte: Parte | null;
  E: Entreno | null;
  bpm: number;
}
/** Cuenta de entrada: k de 1 a 4 */
export interface Cuenta {
  tipo: 'cuenta';
  t: number;
  k: number;
}
export type Evento = Paso | Cuenta;

export interface Estado {
  C: AudioContext;
  CL: boolean;
  G: Record<string, GainNode>;
  LG: string;
  /** Lo ya agendado en el audio, que la pantalla muestra cuando le llega la hora */
  Q: Evento[];
  S: Ajustes;
  W: Record<string, AudioBuffer>;
  acaba: number;
  acorde: Acorde | null;
  aviso: unknown[];
  baja0: any;
  bpm0: number | null;
  calla: Set<string>;
  calm: MediaQueryList;
  canD: string;
  col: number;
  dst: MediaStreamAudioDestinationNode | undefined;
  dura: string;
  /** Entrada de la sala común (mezcla Estudio) */
  eco: GainNode;
  fijos: (() => void)[];
  frases: Frases;
  graves: BiquadFilterNode;
  agudos: BiquadFilterNode;
  hot: any;
  last: any;
  master: GainNode;
  mine: Ajustes[];
  mp3: Blob | null;
  mudos: boolean;
  next: number;
  playing: boolean;
  rec: MediaRecorder | null;
  recI: ReturnType<typeof setTimeout> | undefined;
  /** Lo que va a los parlantes y a la grabación */
  salida: GainNode;
  solo: string | null;
  step: number;
  tapT: ReturnType<typeof setTimeout> | undefined;
  taps: number[];
  timer: ReturnType<typeof setTimeout> | undefined;
  ultC: number;
  vira: Virada | null;
  vuelta: number;
}
export const $s = {} as Estado;
