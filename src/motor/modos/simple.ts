/* Simple: un loop plano de 4 vueltas. Mismo toque, sin viradas ni frases; los acordes son la «Vuelta de samba». */
import type { Modo } from './tipos';
import { turnoBanda } from '../vuelta';

export const simple: Modo = {
  id: 'simple',
  cancion: () => null,
  vuelta: () => turnoBanda(),
  entrena: false,
  plano: true,
  banda: true,
};
