/* Estado mutable compartido del motor y la interfaz.
   Antes eran variables sueltas dentro de un bloque de index.html; ahora todas viven aquí y cada módulo las nombra como $s.<campo>. */
import type { Ajustes } from './ajustes';
import type { Acorde } from './datos/armonia';
import type { Frases, Virada } from './motor/memoria';

export interface Estado {
  B: Record<string, AudioBuffer>;
  C: AudioContext;
  CL: boolean;
  G: Record<string, GainNode>;
  LG: string;
  Q: any;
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
  fijos: (() => void)[];
  frases: Frases;
  graves: BiquadFilterNode;
  hot: any;
  last: any;
  lim: DynamicsCompressorNode;
  master: GainNode;
  mine: Ajustes[];
  mp3: Blob | null;
  mudos: boolean;
  next: number;
  playing: boolean;
  rec: MediaRecorder | null;
  recI: ReturnType<typeof setTimeout> | undefined;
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
