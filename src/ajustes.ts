/* Ajustes que elige el usuario (S): se guardan en localStorage y los repara guardado.ajusta() al cargar. */
import type { Cancion } from './motor/modos/tipos';

/** Ajustes de un instrumento */
export interface AjusteInstrumento {
  on: boolean;
  /** Toque elegido (índice en D[id].t) o -1 si es uno propio (c) */
  k: number;
  /** Volumen 0–100 */
  v: number;
  p: number;
  /** Toque propio: 16 pasos */
  c: string | null;
  /** Grabación alternativa (pandeiro de nylon…) */
  z: number;
  /** Cuántos músicos lo tocan juntos; lo trae el ritmo. Sin dato, uno */
  q?: number;
  /** Por cuánto se multiplica su volumen, hasta 2; lo traen los ritmos suaves. Sin dato, 1 */
  f?: number;
  /** Variación de las cuerdas: 0 fija, 1 un poco, 2 mucho */
  va?: number;
  /** Mano del tantan (índice en CUERPO) */
  m?: number;
}

/** Entrenar: id instrumento; q qué (toque, viradas, de todo); tu turnos; l vueltas por turno; a acompaña; b cambio de tempo; r cada cuántas rondas; mx tope */
export interface AjusteEntreno {
  id: string;
  q: number;
  tu: number;
  l: number;
  a: number;
  b: number;
  r: number;
  mx: number;
  /** Escala del cavaquinho (índice en ESCALAS) y nota de partida (0 es Do) */
  es: number;
  no: number;
}

export interface Ajustes {
  ver: number;
  name: string;
  bpm: number;
  sw: number;
  /** 0 Banda, 1 Música, 2 Entrenar, 3 Canciones */
  modo: number;
  /** En Banda: 0 Simple, 1 En vivo, 2 Avanzado */
  niv: number;
  /** En Música y Canciones: 0 Simple, 1 Avanzado */
  nm: number;
  /** Lo que tenía el usuario antes de que Simple de Música o Canciones lo fijara. Vuelve con Avanzado o al salir */
  guar?: { vir: number; mt: number; ac: number };
  /** Cuenta: 0 sin cuenta, 1 con cuenta, 2 con llamada */
  cu: number;
  can: Cancion;
  /** Canción con partitura elegida (clave de CANCIONES) */
  tema: string;
  /** Tempo y tono de los otros modos, mientras se está en Canciones. Si se venía de la bateria, también su banda */
  libre?: { bpm: number; tono: number; name?: string; sw?: number; i?: Record<string, AjusteInstrumento> };
  /** «Para cantar encima»: el título elegido y los instrumentos que sonaban antes, para devolverlos */
  encima?: { t: string; on: string[] };
  ent: AjusteEntreno;
  /** Viradas: 0 no … 4 en 4 tiempos */
  vir: number;
  /** Entradas y salidas: 0 no, 1 con base fija, 2 libres */
  es: number;
  /** Silencios: 0 no, 1 con llamada, 2 total */
  si: number;
  /** Mudanza entre rodadas: 0 no, 1 volumen, 2 estrofa y refrão, 3 los dos */
  dif: number;
  /** Cambio de tono */
  mt: number;
  /** Secuencia de acordes (índice en SEC) */
  ac: number;
  tono: number;
  gr: number;
  /** Mezcla: 0 estudio, 1 con golpe, 2 original */
  mez: number;
  /** Agudos, en dB */
  ag: number;
  /** Dónde escucha: 0 audífonos, 1 parlantes del PC, 2 teléfono */
  dis: number;
  gp: number;
  gv: number;
  t4: string[];
  tl: number;
  ord: string[] | null;
  sel: string | null;
  i: Record<string, AjusteInstrumento>;
}
