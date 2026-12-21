/* Canción: la banda sigue las partes que armó el usuario (S.can) y, si no se repite, cierra con un golpe. */
import type { Cancion, Modo } from './tipos';
import { turnoBanda } from '../vuelta';

export const cancion: Modo = {
  id: 'cancion',
  cancion: S => S.can as Cancion,
  vuelta: () => turnoBanda(),
  entrena: false,
  plano: false,
  banda: false,
};
