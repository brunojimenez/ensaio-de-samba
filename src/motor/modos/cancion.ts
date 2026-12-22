/* Canción: la banda sigue las partes que armó el usuario (S.can) y, si no se repite, cierra con un golpe. */
import type { Cancion, Modo } from './tipos';
import { $m } from '../memoria';
import { ponMelodia } from '../tema';
import { turnoBanda } from '../vuelta';

export const cancion: Modo = {
  id: 'cancion',
  cancion: S => S.can as Cancion,
  vuelta: () => {
    turnoBanda();
    ponMelodia($m.ciclo - 1);
  },
  entrena: false,
  plano: false,
  banda: false,
};
