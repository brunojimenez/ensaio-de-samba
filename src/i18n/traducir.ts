import { $s } from '../estado';
import { DCL, DIC } from './textos';

export const tr = (s: string, ...a: unknown[]): string => {
  let x: string = $s.LG === 'es' ? $s.CL && DCL[s] || s : DIC[s]?.[$s.LG === 'pt' ? 0 : 1] ?? s;
  a.forEach((v, k) => x = x.replace(`{${k}}`, () => v as string));
  return x;
};

