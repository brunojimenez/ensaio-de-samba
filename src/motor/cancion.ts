// @ts-nocheck: código heredado; los tipos se agregan de a poco (ver docs/ARQUITECTURA.md)
import { $m } from './memoria';
import { $s } from '../estado';
import { BRILLO, D, I } from '../datos/instrumentos';
import { ADORNO, MARCA } from './banda';

/* Levada louca: en Banda suena como una canción sin fin (estrofa, refrão, instrumental, batucada y breque) */
export const LOCA = {
  p: [[1, 8], [2, 8], [1, 8], [2, 8], [3, 8], [2, 8], [4, 8], [5, 2], [2, 8]],
  rep: true
};

export const enCan = () => $s.S.modo === 1 || !$s.S.modo && $s.S.niv === 1;

export const CAN = () => $s.S.modo === 1 ? $s.S.can : LOCA;

export const largo = () => CAN().p.reduce((a, x) => a + x[1] / 2, 0);

/* Dónde va la vuelta c: k parte, j vuelta dentro de la parte, n vueltas de la parte, t tipo, s tipo que sigue. fin: el golpe que cierra */
export function donde(c) {
  const {
      p,
      rep
    } = CAN(),
    T = largo(),
    cierra = !rep || p.at(-1)[0] === 6;
  let x = rep ? c % (T + cierra) : c;
  if (x >= T) return {
    fin: true
  };
  for (let k = 0; k < p.length; k++) {
    const n = p[k][1] / 2;
    if (x < n) return {
      k,
      j: x,
      n,
      t: p[k][0],
      s: p[k + 1]?.[0]
    };
    x -= n;
  }
}

export const ENTRAN = ['cavaquinho', 'pandeiro', 'violao', 'tantan', 'surdo', 'banjo', 'repique', 'caixa', 'ganza', 'baixo'];

export function arreglo(w) {
  const on = I.map(d => d.id).filter(id => $s.S.i[id].on && !BRILLO.includes(id)),
    f = [],
    t = w.fin ? 6 : w.t;
  $m.NV = {};
  $m.seccion = '';
  if (!w.fin && !$s.solo) {
    if (t === 0) {
      const o = [...ENTRAN.filter(id => on.includes(id)), ...on.filter(id => !ENTRAN.includes(id))];
      f.push(...o.slice(Math.max(Math.min(2, o.length), Math.ceil(o.length * (w.j + 1) / w.n))));
    }
    if (t === 1) for (const id of on) if (ADORNO.includes(id) && on.length - f.length > 3) f.push(id);
    if (t === 4 && on.some(id => !D[id].ac)) f.push(...on.filter(id => D[id].ac));
  }
  for (const id of on) {
    const v = [.8, .62, 1.08, D[id].ac ? 1.3 : .72, 1.05, 1, 1.1][t];
    $m.NV[id] = Array(2).fill(MARCA.includes(id) ? Math.sqrt(v) : v);
  }
  if (f.length !== $m.fuera.size || f.some(id => !$m.fuera.has(id))) $m.fuera = new Set(f);
}
/* ---------- Entrenar: solo toques, viradas y llamadas que la banda ya usa ---------- */

export function montar_Cancion() {
  /* ---------- Canción ---------- */
  $m.parte = null;
  $m.golpe = false;
  $s.acaba = 0;
}

