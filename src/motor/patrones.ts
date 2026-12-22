import { modoDe } from './modos';
import type { Frases } from './memoria';
import { $s } from '../estado';
import { BRILLO, CUERPO, D, mano } from '../datos/instrumentos';

export const cuerpo = (f: Frases): string => {
  const m = f._m ?? mano('tantan');
  return m === 6 ? f._c || '' : CUERPO[m][1];
};

export const pat = (id: string): string => {
  const p = $s.S.i[id].k < 0 ? $s.S.i[id].c! : D[id].t[$s.S.i[id].k][1];
  return mano(id) ? p.replace(/t/g, '.') : p;
};

/** Entrenar con cavaquinho: practica escalas, y el violão toca la base */
export const conEscala = () => modoDe($s.S).entrena && $s.S.ent.id === 'cavaquinho';

/* Entrenar: suenan tu instrumento y quien acompaña. El segundo pandeiro calla si practicas pandeiro */
export const acomp = (id: string): boolean => {
  const {
    a,
    id: mio
  } = $s.S.ent;
  if (id === 'violao' && conEscala()) return true;
  return a === 1 ? id === 'surdo' : a === 2 ? id === 'tantan' : a === 3 ? $s.S.i[id].on && !BRILLO.includes(id) && !(mio === 'pandeiro' && id === 'pandeiro2') : false;
};

export const pulso = () => modoDe($s.S).entrena && ($s.S.ent.a === 0 || $s.S.ent.a < 3 && $s.S.ent.id === ['', 'surdo', 'tantan'][$s.S.ent.a]);

export const audible = (id: string): boolean => modoDe($s.S).entrena ? id === $s.S.ent.id || acomp(id) : $s.solo ? $s.solo === id : $s.S.i[id].on;

