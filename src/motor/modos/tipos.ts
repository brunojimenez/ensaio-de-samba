/* Contrato de los modos. Cada modo dice cómo se arma una vuelta y qué estructura sigue.
   El motor pregunta al modo, en vez de revisar S.modo y S.niv en cada función. */
import type { Ajustes } from '../../ajustes';

/** Partes de una canción: [tipo, compases]. Tipos: 0 intro, 1 estrofa, 2 refrão, 3 instrumental, 4 batucada, 5 breque, 6 final. */
export interface Cancion {
  p: [number, number][];
  /** true: al terminar vuelve a empezar */
  rep: boolean;
  /** Canción con partitura (clave de CANCIONES) */
  tema?: string;
}

export type IdModo = 'simple' | 'levada' | 'avanzado' | 'cancion' | 'entrenar';

export interface Modo {
  id: IdModo;
  /** Estructura que sigue la banda, o null si toca libre */
  cancion(S: Ajustes): Cancion | null;
  /** Arma la vuelta que sigue (escribe en la memoria del motor) */
  vuelta(): void;
  /** Banda de fondo para practicar: sin viradas, sin cambio de tono, suena tu instrumento y el acompañamiento */
  entrena: boolean;
  /** Un loop plano: los mismos 4 acordes y el toque de siempre */
  plano: boolean;
  /** Banda libre (Simple, Levada louca, Avanzado): con «Mudanza entre rodadas», estrofa y refrão se alternan cada 8 vueltas */
  banda: boolean;
}
