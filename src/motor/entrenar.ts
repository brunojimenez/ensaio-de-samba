import { rnd } from './azar';
import { $m } from './memoria';
import type { Entreno, Frases } from './memoria';
import { $s } from '../estado';
import { D, FC, LLAMA, VIR } from '../datos/instrumentos';
import { ESCALAS, notasEscala } from '../datos/escalas';
import { conEscala, pat } from './patrones';
import { LLAMAN, virada } from './vuelta';
import { azar } from '../util';

export const FASES = [[0, 1], [0, 1, 2], [2]];

export const FA = ['Escucha', 'Te toca', 'Juntos'];

/* El toque elegido; si está vacío, como «Solo apariciones» de la cuíca, el primero */
export const baseE = (id: string) => {
  const k = $s.S.i[id].k,
    v = /[^.]/.test(pat(id));
  return {
    p: v ? pat(id) : D[id].t[0][1],
    n: !v ? D[id].t[0][0] : k < 0 ? 'Mi toque' : D[id].t[k][0]
  };
};

/** La escala en corcheas: una vuelta sube y la otra baja. Con turnos de una vuelta, se alternan por ronda */
export function modeloEscala(rn: number): Entreno['m'] {
  const { es, no, l } = $s.S.ent,
    sube = notasEscala(es, no).map(m => m - $s.S.tono - Math.round($s.S.gp)),
    c = azar(FC) + azar(FC);
  return Array.from({ length: l }, (_, k) => {
    const n = (l === 1 ? rn : k) % 2 ? [...sube].reverse() : sube;
    return { p: 'n.'.repeat(8), n: ESCALAS[es].nombre, c, notas: Array.from({ length: 16 }, (_, x) => x % 2 ? undefined : n[x / 2]) };
  });
}

export function modelo(): Entreno['m'] {
  const {
      id,
      q,
      l
    } = $s.S.ent,
    i = $s.S.i[id],
    d = D[id],
    base = baseE(id),
    c = azar(FC) + azar(FC),
    u = rnd();
  let a: Entreno['m'];
  if (!q) a = Array(l).fill(base);else if (q === 2 && u < .45) {
    const o = d.t.filter(t => /[^.]/.test(t[1]) && t[0] !== $m.E?.m[0].n),
      t = azar(o.length ? o : d.t),
      m = id === 'tantan' ? i.m ?? (t[3] || 0) : undefined;
    a = Array(l).fill({
      p: m ? t[1].replace(/t/g, '.') : t[1],
      n: t[0],
      m
    });
  } else {
    const f = VIR[id][1]!,
      l0 = LLAMA[id] && (LLAMA[id].length > 1 ? azar(LLAMA[id]) : LLAMA[id][0]),
      ll = q === 2 && u > .8 && LLAMAN.some(x => x[0] === id);
    let p!: string;
    if (ll) for (let n = 0; n < 40; n++) {
      p = l0 && rnd() < .3 ? l0 : azar(f).slice(0, 8) + azar(f).slice(8);
      if ([...p].filter(z => !'.-'.includes(z)).length > 5) break;
    } else {
      virada(id);
      p = $m.V!.p;
      $m.V = null;
    }
    p = [...p].map((z, x) => z === '-' ? base.p[x] : z).join('');
    a = [...Array(l - 1).fill(base), {
      p,
      n: ll ? 'Llamada' : 'Virada',
      m: id === 'tantan' ? 0 : undefined
    }];
  }
  return a.map(x => ({
    ...x,
    c
  }));
}

export function entrena(c: number): void {
  const e = $s.S.ent,
    fs = FASES[e.tu],
    escala = conEscala(),
    key = [e.id, e.q, e.tu, e.l, ...(escala ? [e.es, e.no, $s.S.tono, $s.S.gp] : [])].join();
  $m.V = null;
  $m.parada = $m.golpe = false;
  $m.corte = $m.parte = null;
  $m.tiempo = -1;
  $m.NV = {};
  $m.seccion = '';
  if ($m.fuera.size) $m.fuera = new Set();
  if (!$m.E || $m.E.key !== key || c - $m.E.c0 >= e.l * fs.length) {
    const rn = $m.E?.key === key ? $m.E.rn + 1 : 0;
    if (rn && e.b && rn % e.r === 0) {
      const b = $s.bpm0 ?? $s.S.bpm;
      $s.S.bpm = e.b === 3 ? Math.round(b + rnd() * Math.max(0, e.mx - b)) : Math.max($s.S.bpm, Math.min(e.mx, $s.S.bpm + [0, 2, 5][e.b]));
    }
    const m = escala ? modeloEscala(rn) : modelo();
    $m.E = {
      key,
      c0: c,
      rn,
      m
    };
  }
  const j = c - $m.E.c0,
    x = j / e.l | 0;
  if (!e.q && !escala) $m.E.m = $m.E.m.map(m => ({
    ...m,
    ...baseE(e.id)
  })); /* el toque se puede corregir mientras suena */
  $m.E = {
    ...$m.E,
    f: fs[x],
    sig: fs[(x + 1) % fs.length]
  };
  const m = $m.E.m[j % e.l];
  $m.F = {
    [e.id]: {
      p: m.p,
      n: m.n,
      ...(m.notas && { m: m.notas })
    },
    _c: m.c
  } as Frases;
  if (m.m !== undefined) $m.F._m = m.m;
}
/* Vueltas en que ya se sabe que habrá virada o silencio */

