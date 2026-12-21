// @ts-nocheck: código heredado; los tipos se agregan de a poco (ver docs/ARQUITECTURA.md)
import { $s } from '../estado';
import { DCL, DIC } from './textos';

export const tr = (s, ...a) => {
  let x = $s.LG === 'es' ? $s.CL && DCL[s] || s : DIC[s]?.[$s.LG === 'pt' ? 0 : 1] ?? s;
  a.forEach((v, k) => x = x.replace(`{${k}}`, () => v));
  return x;
};

