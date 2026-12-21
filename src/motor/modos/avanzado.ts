/* Avanzado: la banda toca libre y cada opción (viradas, entradas, paradas, rondas, tono) se ajusta a mano. */
import type { Modo } from './tipos';
import { turnoBanda } from '../vuelta';

export const avanzado: Modo = {
  id: 'avanzado',
  cancion: () => null,
  vuelta: () => turnoBanda(),
  entrena: false,
  plano: false,
  banda: true,
};
