/* En vivo: en Banda suena como una canción sin fin (estrofa, refrão, instrumental, batucada y silencio) */
import type { Ajustes } from '../../ajustes';
import type { Cancion, Modo } from './tipos';
import { turnoBanda } from '../vuelta';

export const LOCA: Cancion = {
  p: [[1, 8], [2, 8], [1, 8], [2, 8], [3, 8], [2, 8], [4, 8], [5, 2], [2, 8]],
  rep: true,
};

/** El desfile de la bateria: sin estrofa suave, porque ahí descansan caixas y tamborins. El orden es propio */
export const DESFILE: Cancion = {
  p: [[4, 24], [2, 16], [4, 24], [5, 2], [2, 8]],
  rep: true,
};

/** Toca una bateria de escola: el ritmo trae grupos de músicos */
export const esBateria = (S: Ajustes): boolean => Object.values(S.i).some(i => (i.q ?? 1) > 1);

/** Ritmo suave, como la bossa nova: sin batucada ni silencio, que cortarían la calma. Propio */
export const CALMA: Cancion = {
  p: [[1, 16], [2, 8], [1, 8], [3, 8], [2, 8]],
  rep: true,
};
export const esSuave = (S: Ajustes): boolean => Object.values(S.i).some(i => i.f);

export const levada: Modo = {
  id: 'levada',
  cancion: S => esBateria(S) ? DESFILE : esSuave(S) ? CALMA : LOCA,
  vuelta: () => turnoBanda(),
  entrena: false,
  plano: false,
  banda: true,
};
