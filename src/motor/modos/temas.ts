/* Canciones: la banda acompaña una canción con partitura (S.tema) y el cavaquinho toca la melodía. */
import type { Modo } from './tipos';
import { partesDe } from '../../datos/canciones';
import { $m } from '../memoria';
import { ponMelodia } from '../tema';
import { turnoBanda } from '../vuelta';

export const temas: Modo = {
  id: 'temas',
  /* en Simple el botón de repetir no se ve: la canción toca una vez */
  cancion: S => ({ p: partesDe(S.tema), rep: !!S.nm && S.can.rep }),
  vuelta: () => {
    turnoBanda();
    ponMelodia($m.ciclo - 1);
  },
  entrena: false,
  plano: false,
  banda: false,
};
