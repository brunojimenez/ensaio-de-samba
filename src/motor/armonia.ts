import { rnd } from './azar';
import { modoDe } from './modos';
import { $m } from './memoria';
import type { EnCurso, Frase } from './memoria';
import { $s } from '../estado';
import { RASGUEO, SEC } from '../datos/armonia';
import type { Acorde, Tonal } from '../datos/armonia';
import { D, TIPO } from '../datos/instrumentos';
import { CAN, DURA_FINAL, cerrando, donde, enCan } from './cancion';
import { ESCALAS } from '../datos/escalas';
import { conEscala } from './patrones';
import { acordesTema, tema } from './tema';
import { azar, mod } from '../util';

export const vueltaDe = (c: number): Acorde[] => {
  if ((enCan() || cerrando(c)) && donde(c).fin) {
    const {
      o,
      m
    } = tonal(c);
    return [[o, m ? 'm' : 'M']];
  }
  if ($m.final !== null && c === $m.final - 1) {
    /* la vuelta que cierra: de la casa a la tensión, y el golpe resuelve */
    const x = tonal(c);
    return [[x.o, x.m ? 'm' : 'M', x], [mod(x.o + 7), '7', x]];
  }
  const at = acordesTema(c);
  if (at) return at;
  if (conEscala()) {
    const { es, no } = $s.S.ent, r = mod(no - 2 - $s.S.tono - Math.round($s.S.gp)), [a, b] = ESCALAS[es].base;
    return [[r, a], [mod(r + 7), b]];
  }
  if (!$s.S.mt || modoDe($s.S).entrena) {
    const q = SEC[$s.S.ac]?.[1] || SEC[0][1];
    return q[(c % q.length + q.length) % q.length];
  }
  if (CAC.has(c)) return CAC.get(c)!;
  const x = tonal(c),
    y = tonal(c + 1),
    me = !!SEC[$s.S.ac][2],
    q = SEC[x.m === me ? $s.S.ac : x.m ? 7 : 0][1],
    j = enCan() ? (donde(c) as EnCurso).j : (c >> 4) * 8 + c % 8;
  let v: Acorde[] = q[j % q.length].map(([r, t]) => [mod(r + x.o), t, x]);
  if (y.o !== x.o || y.m !== x.m) v = [v[0], [mod(y.o + 7), '7', y]];
  CAC.set(c, v);
  return v;
};

/* Cambio de tono. o: semitonos desde el tono elegido; m: menor. Cambia cada 8 vueltas (16 compases) y vuelve. La media vuelta anterior toca la dominante del tono que viene.
   En Canción, el tono menor es el de la estrofa, y «sube un tono» llega en la segunda mitad. Las reglas son propias */
export const CAC = new Map<number, Acorde[]>();

export const OTRO: [number, boolean?][] = [null as unknown as [number], [5, true], [9, true], [2]];

export function tonal(c: number): Tonal {
  /* al cerrar, el tono ya no cambia */
  if ($m.final !== null) c = Math.min(c, Math.max(0, $m.final - DURA_FINAL - 1));
  const x = tema();
  if (x) return { o: 0, m: x.menor };
  const me = !!SEC[$s.S.ac][2],
    t = $s.S.mt;
  let si = false;
  if (t && enCan()) {
    let w = donde(c);
    for (; w.fin;) w = donde(--c);
    si = t === 3 ? w.k >= CAN().p.length / 2 : w.t === 1;
  } else if (t && modoDe($s.S).banda) si = (c >> 3) % 2 === 1;
  return !si ? {
    o: 0,
    m: me
  } : t === 2 && me ? {
    o: 3,
    m: false
  } : {
    o: OTRO[t][0],
    m: OTRO[t][1] ?? me
  };
}
/* La última semicorchea antes de cada cambio ya toca el acorde que viene */

/* La última semicorchea antes de cada cambio ya toca el acorde que viene */
export const acordeEn = (c: number, x: number): Acorde => {
  if (x > 14) return vueltaDe(c + 1)[0];
  const q = vueltaDe(c);
  return q[1] && x > 6 ? q[1] : q[0];
};

export const bajo = ([r]: Acorde) => 38 + r;

/* fundamental, de Re2 a Do#3 */
/* VZ: cómo se arma el acorde en esta vuelta. lo: nota más grave de los dedos del violão; alto: por dónde anda la voz aguda del cavaquinho */
export const VZ = {
  lo: 50,
  alto: 0,
  banjo: 0
};

/** Traste donde va la mano del banjo, cada dos vueltas. Es un recorrido fijo: no gasta azar del motor */
export const MANO_BANJO = [0, 0, 5, 3, 0, 7, 4, 2];

/** El acorde en las cuatro cuerdas del banjo (Re, Sol, Si, Re), desde ese traste: la forma menos estirada que trae la fundamental y la tercera */
export function forma([r, t]: Acorde, traste: number): number[] {
  const ch = TIPO[t].map(x => mod(r + x));
  let todas: number[][] = [[]];
  for (const c of [62, 67, 71, 74]) todas = todas.flatMap(f => [0, 1, 2, 3, 4, 5].map(x => c + traste + x).filter(n => ch.includes(mod(n - 62))).map(n => [...f, n]));
  const estira = (f: number[]) => { const x = f.map((n, k) => n - [62, 67, 71, 74][k]); return (Math.max(...x) - Math.min(...x)) * 100 + x.reduce((a, b) => a + b); };
  return todas.filter(f => [ch[0], ch[1]].every(g => f.some(n => mod(n - 62) === g))).sort((a, b) => estira(a) - estira(b))[0];
}

export const dedos = ([r, t]: Acorde, lo = 50) => TIPO[t].slice(1).map(x => lo + mod(r + x - lo + 50)).sort((a, b) => a - b).filter((m, x, a) => m !== a[x - 1]);

export const grado = ([r, t]: Acorde, g: number) => 62 + r + (g < 4 ? TIPO[t][g] : 12);

/** Qué acorde grabado usar y cuántos semitonos moverlo. Sin alto, el que menos se mueve; con alto, la posición con la nota aguda más cercana a esa, hasta 5 semitonos */
export const rasgueo = ([r, t]: Acorde, alto = VZ.alto): [string, number] => {
  if (t === 'h') {
    r += 3;
    t = 'm';
  }
  const q = $s.S.tono + $s.S.gp;
  const l = RASGUEO[t].map(([a, b, n]): [string, number, number] => {
    let s = mod(r - b + q);
    if (s > 6) s -= 12;
    return [a, s, n + s - q];
  }).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]));
  const costo = ([, s, n]: [string, number, number]) => Math.abs(n - alto) + Math.abs(s) * .4,
    [a, s] = alto ? l.filter((x, k) => !k || Math.abs(x[1]) <= 5).sort((x, y) => costo(x) - costo(y))[0] : l[0];
  return [a, s];
};

/* Notas de la escala entre a y b; las notas del acorde reemplazan a sus vecinas */
export function escala([r, t, k]: Acorde, a: number, b: number): number[] {
  const e = new Set((k ? k.m : SEC[$s.S.ac]?.[2]) ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]);
  if (k) {
    const z = [...e];
    e.clear();
    for (const n of z) e.add(mod(n + k.o));
  }
  const ch = TIPO[t].slice(0, t === 'M' ? 3 : 4).map(x => mod(r + x));
  for (const n of ch) if (!e.has(n)) {
    for (const v of [mod(n - 1), mod(n + 1)]) if (e.has(v) && !ch.includes(v)) {
      e.delete(v);
      break;
    }
    e.add(n);
  }
  return Array.from({
    length: b - a + 1
  }, (_, x) => a + x).filter(m => e.has(mod(m - 62)));
}

export const cerca = (a: number[], m: number) => a.reduce((p, q) => Math.abs(q - m) < Math.abs(p - m) ? q : p);

export const delAcorde = ([r, t]: Acorde, a: number, b: number) => Array.from({
  length: b - a + 1
}, (_, x) => a + x).filter(m => TIPO[t].slice(0, t === 'M' ? 3 : 4).includes(mod(m - 62 - r)));

/* Baixaria: parte en el bajo del acorde, sube o baja por él, y llega por escala o por semitonos al bajo que sigue. Tipos de Braga: diatónica, cromática, arpegiada y mixta */
export const RB = [[0, 2, 4, 6, 8, 10, 12, 14], [0, 3, 4, 6, 8, 10, 12, 14], [0, 4, 6, 7, 8, 10, 12, 13, 14], [0, 2, 3, 4, 6, 8, 10, 11, 12, 14], [0, 1, 2, 3, 4, 6, 8, 10, 12, 14], [0, 6, 8, 9, 10, 11, 12, 13, 14]];

export function baixaria(c: number): Frase {
  const pasos = azar(RB),
    n = pasos.length,
    sig = acordeEn(c + 1, 0),
    fin = bajo(sig),
    k = Math.min(n - 2, 2 + (rnd() * 4 | 0)),
    ini = bajo(acordeEn(c, 0)),
    dir = rnd() < .5 ? -1 : 1,
    cro = rnd() < .4,
    m: number[] = [];
  let cola: number[] = [],
    x = fin;
  for (let q = 0; q < k; q++) {
    const e = acordeEn(c, pasos[n - 1 - q]);
    x = cro && q < 3 ? x + dir : dir < 0 ? escala(e, 18, x - 1).at(-1)! : escala(e, x + 1, 82)[0];
    cola.unshift(x);
  }
  if (cola.some(z => z < 36 || z > 62)) cola = cola.map(z => z < 36 ? z + 12 : z > 62 ? z - 12 : z);
  let y = ini;
  for (let q = 0; q < n - k; q++) {
    const a = delAcorde(acordeEn(c, pasos[q]), 36, 60);
    if (q) {
      const o = a.filter(z => cola[0] >= y ? z > y : z < y);
      y = o.length ? cola[0] >= y ? o[0] : o.at(-1)! : cerca(a.filter(z => z !== y), y);
    }
    m.push(y);
  }
  return arma(pasos, [...m, ...cola]);
}
/* Frase de cavaquinho: un motivo de un compás y su respuesta, por la escala, con notas del acorde en los tiempos fuertes */

/* Frase de cavaquinho: un motivo de un compás y su respuesta, por la escala, con notas del acorde en los tiempos fuertes */
export const RC = [[1, 3, 5, 6], [0, 2, 3, 5, 6], [2, 3, 4, 6], [0, 1, 2, 3, 4, 6], [0, 3, 6], [1, 2, 3, 5, 7], [0, 2, 4, 5, 6, 7], [3, 4, 6, 7]];

export function contracanto(c: number, lo = 62, hi = 86) {
  const a = azar(RC),
    b = rnd() < .55 ? a : azar(RC),
    pasos = [...a, ...b.map(x => x + 8)].filter(x => x < 15),
    sube: number[] = [];
  let y = cerca(delAcorde(acordeEn(c, pasos[0]), lo + 4, hi - 4), lo + 6 + rnd() * (hi - lo - 12)),
    d = rnd() < .5 ? -1 : 1;
  const m: number[] = [];
  pasos.forEach((x, q) => {
    const e = acordeEn(c, x),
      l = escala(e, lo, hi),
      ac = delAcorde(e, lo, hi);
    if (q) {
      let s;
      if (q >= a.length && a === b) s = sube[q - a.length];else {
        if (rnd() < .28) d = -d;
        s = d * (rnd() < .25 ? 2 : 1);
      }
      sube[q] = s;
      let z = l.indexOf(cerca(l, y)) + s;
      if (z < 0 || z >= l.length) {
        d = -d;
        z = l.indexOf(cerca(l, y)) - s;
      }
      y = l[Math.max(0, Math.min(l.length - 1, z))];
    } else sube[0] = 0;
    if (x % 4 === 0 || q === pasos.length - 1) y = cerca(ac, y);
    m.push(y);
  });
  pasos.push(15);
  m.push(cerca(delAcorde(acordeEn(c, 15), lo, hi), y)); /* resuelve adelantada en el acorde que viene */
  return arma(pasos, m);
}

export function arma(pasos: number[], m: number[]): Frase {
  const p = Array(16).fill('.'),
    n: number[] = [];
  pasos.forEach((x, q) => {
    p[x] = 'n';
    n[x] = m[q];
  });
  return {
    p: p.join(''),
    m: n
  };
}
/* Punteo suelto: unas pocas notas en un hueco; antes y después sigue la base */

/* Punteo suelto: unas pocas notas en un hueco; antes y después sigue la base */
export function punteo(id: string, c: number, p: string): Frase | null {
  for (let q = 0; q < 8; q++) {
    const f = id === 'violao' ? contracanto(c, 55, 71) : contracanto(c, 66, 86),
      a = azar([0, 2, 4, 8, 8, 10]),
      b = a + azar([4, 5, 6, 8]),
      x = [...f.p].map((z, k) => z === 'n' && k >= a && k < b ? k : -1).filter(k => k >= 0);
    if (x.length < 2) continue;
    const u = x.at(-1)!,
      m: (number | undefined)[] = [];
    for (const k of x) m[k] = f.m![k];
    m[u] = cerca(delAcorde(acordeEn(c, u), 55, 86), m[u]!);
    return {
      p: [...p].map((z, k) => k >= a && k <= u ? x.includes(k) ? 'n' : '.' : z).join(''),
      m,
      r: 'Punteo'
    };
  }
  return null;
}
/* La misma levada nunca sale dos veces igual: mezcla mitades de toques parientes y cambia unos golpes livianos. No toca «Mi toque» */

/* La misma levada nunca sale dos veces igual: mezcla mitades de toques parientes y cambia unos golpes livianos. No toca «Mi toque» */
export const PAR: Record<string, number[][]> = {
  cavaquinho: [[0, 1, 2, 6, 10], [3, 4]],
  banjo: [[0, 1, 3, 5, 6], [2, 7]],
  violao: [[0, 1, 2, 5]]
};

/** Quien se mueve más que los otros: [probabilidad de variar la vuelta con «Un poco», de mezclar dos toques] */
export const MEZCLA: Record<string, [number, number]> = { banjo: [.95, .9] };

export function varia(id: string, n: number): string {
  const k = $s.S.i[id].k,
    t = D[id].t,
    g = PAR[id].find(g => g.includes(k));
  let p: string | string[] = t[k][1];
  if (g && rnd() < (MEZCLA[id]?.[1] ?? .6)) {
    const o = t[azar(g)][1];
    p = rnd() < .5 ? p.slice(0, 8) + o.slice(8) : o.slice(0, 8) + p.slice(8);
  }
  p = [...p];
  for (let q = 0; q < n; q++) {
    const x = rnd() * 16 | 0,
      z = p[x];
    if (!x) continue;
    if ('13578'.includes(z)) p[x] = azar([...'13578']);else if (id === 'violao') p[x] = ({
      c: azar(['g', '.', 'C']),
      g: 'c',
      '.': azar(['g', 'c']),
      Q: 'q'
    } as Record<string, string>)[z] || z;else p[x] = ({
      k: azar(['.', 'i', 'u']),
      i: azar(['k', 'I']),
      u: 'A',
      I: 'i'
    } as Record<string, string>)[z] || z;
  }
  return p.join('');
}

export const frase = (id: string, c: number): Frase => id === 'violao' ? baixaria(c) : contracanto(c);

export function montar_Armonia() {
  $m.base = new Set();
  $m.NV = {};
  $m.seccion = '';
  $m.destaca = null;
}

