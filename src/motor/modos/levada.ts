/* Levada louca: en Banda suena como una canción sin fin (estrofa, refrão, instrumental, batucada y silencio) */
import type { Cancion, Modo } from './tipos';
import { turnoBanda } from '../vuelta';

export const LOCA: Cancion = {
  p: [[1, 8], [2, 8], [1, 8], [2, 8], [3, 8], [2, 8], [4, 8], [5, 2], [2, 8]],
  rep: true,
};

export const levada: Modo = {
  id: 'levada',
  cancion: () => LOCA,
  vuelta: () => turnoBanda(),
  entrena: false,
  plano: false,
  banda: true,
};
