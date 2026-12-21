/* Qué modo corresponde a los ajustes. S.modo: 0 Banda, 1 Canción, 2 Entrenar. En Banda, S.niv: 0 Simple, 1 Levada louca, 2 Avanzado. */
import type { Ajustes } from '../../ajustes';
import type { Modo } from './tipos';
import { simple } from './simple';
import { levada } from './levada';
import { avanzado } from './avanzado';
import { cancion } from './cancion';
import { entrenar } from './entrenar';

export type { Modo, Cancion, IdModo } from './tipos';
export { LOCA } from './levada';
export const MODOS = { simple, levada, avanzado, cancion, entrenar };

export function modoDe(S: Pick<Ajustes, 'modo' | 'niv'>): Modo {
  if (S.modo === 2) return entrenar;
  if (S.modo === 1) return cancion;
  if (!S.niv) return simple;
  return S.niv === 1 ? levada : avanzado;
}
