/* Entrenar: escucha, te toca, juntos. La vuelta la arma motor/entrenar.ts. */
import type { Modo } from './tipos';
import { $m } from '../memoria';
import { entrena } from '../entrenar';

export const entrenar: Modo = {
  id: 'entrenar',
  cancion: () => null,
  vuelta: () => entrena($m.ciclo++),
  entrena: true,
  plano: false,
  banda: false,
};
