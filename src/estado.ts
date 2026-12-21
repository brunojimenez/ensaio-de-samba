/* Estado mutable compartido del motor y la interfaz.
   Antes eran variables sueltas dentro de un bloque de index.html; ahora todas viven aquí y cada módulo las nombra como $s.<campo>. */
export interface Estado {
  B: any;
  C: any;
  CL: any;
  G: any;
  LG: any;
  Q: any;
  S: any;
  W: any;
  acaba: any;
  acorde: any;
  aviso: any;
  baja0: any;
  bpm0: any;
  calla: any;
  calm: any;
  canD: any;
  col: any;
  dst: any;
  dura: any;
  fijos: any;
  frases: any;
  graves: any;
  hot: any;
  last: any;
  lim: any;
  master: any;
  mine: any;
  mp3: any;
  mudos: any;
  next: any;
  playing: any;
  rec: any;
  recI: any;
  solo: any;
  step: any;
  tapT: any;
  taps: any;
  timer: any;
  ultC: any;
  vira: any;
  vuelta: any;
}
export const $s = {} as Estado;
