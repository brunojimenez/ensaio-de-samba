import { rnd } from './azar';
import { modoDe } from './modos';
import { $m } from './memoria';
import type { Frase, Frases } from './memoria';
import { $s } from '../estado';
import { BAJO, BRILLO, CORTES, D, DOBRADAS, FC, I, LLAMA, MEDIDA, PT, TRESILLO, VIR } from '../datos/instrumentos';
import { MANO_BANJO, MEZCLA, PAR, VZ, frase, punteo, varia } from './armonia';
import { LLENA, MARCA, entra, ronda } from './banda';
import { arreglo, donde, enCan } from './cancion';
import { audible, pat } from './patrones';
import { azar } from '../util';

/* Vueltas en que ya se sabe que habrá virada o silencio */
export function anuncia(c: number): '' | 'virada' | 'silencio' {
  if (modoDe($s.S).entrena) return '';
  if (enCan()) {
    const w = donde(c),
      n = FRASE[$s.S.vir === 4 ? 2 : $s.S.vir];
    return w.fin ? '' : w.t === 5 ? 'silencio' : w.j === w.n - 1 && w.s !== 5 || n && w.j % n === n - 1 ? 'virada' : '';
  }
  const n = $s.S.vir;
  if (!n) return '';
  if (n === 4) {
    const l = $s.S.tl || 1,
      id = $s.S.t4[(c / l | 0) % 4];
    return c % l !== l - 1 || !id || D[id] && !audible(id) ? '' : id === '!' ? 'silencio' : 'virada';
  }
  return c % FRASE[n] === FRASE[n] - 1 || $s.S.dif > 1 && c % 4 === 3 ? 'virada' : '';
}

export function relevo(c: number): void {
  const on = I.map(d => d.id).filter(id => $s.S.i[id].on && !BRILLO.includes(id));
  if (!$s.S.es || $s.solo || on.length < 3) {
    if ($m.base.size) $m.base = new Set();
    return;
  }
  if (!c || c % 4) return;
  const fija = $s.S.es === 1,
    sale = on.filter(id => !fija || !MARCA.includes(id)),
    f = new Set([...$m.base].filter(id => sale.includes(id))),
    u = rnd();
  if (f.size && u < .35) f.clear(); /* vuelve toda la banda */else if (!f.size && u < .2) {
    const q = [azar(on.filter(x => MARCA.includes(x))), azar(on.filter(x => LLENA.includes(x)))];
    sale.forEach(id => q.includes(id) || f.add(id));
  } /* quiebre: quedan dos */else {
    const vuelve = azar([...f]),
      q = sale.filter(id => !f.has(id));
    if (vuelve) f.delete(vuelve);
    for (let n = 1 + +(rnd() < .4); n-- && q.length && f.size < on.length / 2;) f.add(q.splice(rnd() * q.length | 0, 1)[0]);
  }
  for (const g of [LLENA]) {
    const q = on.filter(id => g.includes(id));
    if (q.length && q.every(id => f.has(id))) f.delete(azar(q));
  }
  while (on.length - f.size < 2 && f.size) f.delete(azar([...f]));
  $m.base = f;
}

export const FRASE = [0, 8, 4, 2];

export const RESP = [0, .25, .4, .55];

/* Silencios: cada 16 compases, a veces, todos tocan el primer golpe y callan una vuelta. si=1: el repique (o el tamborim) llama la vuelta; si=2: callan casi toda la vuelta y la llamada es corta */
export function turnoBanda() {
  const callo = $m.parada;
  $m.parada = $m.golpe = false;
  $m.corte = null;
  eligeVirada();
  const c = $m.ciclo - 1,
    w = $m.parte;
  VZ.banjo = modoDe($s.S).plano || !$s.S.i.banjo.va ? 0 : MANO_BANJO[(c >> 1) % MANO_BANJO.length];
  if (w?.fin) {
    $m.golpe = $m.parada = true;
    $m.V = null;
    $m.corte = {
      t: [0],
      s: 16
    };
    $m.F = $s.S.i.pratos.on ? {
      pratos: {
        p: 'P...............',
        r: '¡Brilla!'
      }
    } : {};
    return;
  }
  if (w) $m.parada = w.t === 5;else if ($s.S.si && !$s.solo && c % 8 === 7 && rnd() < .6) $m.parada = true;
  if ($m.parada) llamada(c);
  if (modoDe($s.S).plano) {
    VZ.alto = 0;
    $m.F = {
      _c: $m.FIJO || ($m.FIJO = azar(FC) + azar(FC))
    } as Frases;
    return;
  }
  $m.F = {};
  const q = I.filter(d => d.ac && $m.V?.id !== d.id && !$m.parada && audible(d.id) && !$m.fuera.has(d.id) && $s.S.i[d.id].k >= 0 && rnd() < (w?.t === 3 && !['violao', 'baixo'].includes(d.id) ? 1 : d.t[$s.S.i[d.id].k][2] || 0)),
    hay = () => $m.V?.m || (Object.values($m.F) as Frase[]).some(f => f.r);
  if (w?.t === 3) q.sort(() => rnd() - .5);
  for (const d of q) if (!Object.keys($m.F).length || d.t[$s.S.i[d.id].k][2] === 1) $m.F[d.id] = {
    ...frase(d.id, c),
    r: d.id === 'violao' ? 'Baixaria' : 'Frase'
  };
  {
    const n = rnd();
    VZ.lo = !$s.S.i.violao.va ? 50 : azar([50, 50, 52, 55, 57]);
    const a = VZ.alto || 74 + n * 4;
    VZ.alto = !$s.S.i.cavaquinho.va || n < .25 ? 0 : Math.max(68, Math.min(82, a + (rnd() - .5) * 8));
  }
  for (const d of azar([0, 1]) ? I : [...I].reverse()) {
    if (!PAR[d.id] || $m.F[d.id] || $m.V?.id === d.id || $m.parada || !audible(d.id) || $m.fuera.has(d.id)) continue;
    const {
      k,
      va
    } = $s.S.i[d.id];
    if (!(va && k >= 0)) continue;
    const p = rnd() < [0, MEZCLA[d.id]?.[0] ?? .65, .95][va] ? varia(d.id, va === 2 ? 4 : 2) : pat(d.id),
      f = !hay() && rnd() < [0, .28, .5][va] && punteo(d.id, c, p);
    if (f) $m.F[d.id] = f;else if (p !== pat(d.id)) $m.F[d.id] = {
      p
    };
  }
  luce();
  brilla(c, callo);
  $m.F._c = azar(FC) + azar(FC);
  if (!$m.parada && $s.S.i.baixo.k === BAJO.k && anuncia(c) === 'virada') {
    const [n, p] = D.baixo.t[BAJO.v];
    $m.F.baixo = { p, n };
  }
  const lado = w ? [0, 1, 2][w.t] : $s.S.dif > 1 ? c % 8 < 4 ? 1 : 2 : 0;
  if (lado && !$s.solo && !$m.parada && $s.S.i.pandeiro.on) {
    const k = $s.S.i.pandeiro.k,
      x = lado === 1 ? 1 : [1, 2, 7].includes(k) ? 4 : -1;
    if (x > 0 && x !== k) $m.F.pandeiro = {
      p: PT[x][1],
      n: PT[x][0]
    };
  }
}
/* La cuíca se luce: de vez en cuando, por una o dos vueltas, frasea más libre y más fuerte */

export function luce() {
  const i = $s.S.i.cuica;
  if (!audible('cuica') || $m.fuera.has('cuica') || $m.parada || $m.V?.id === 'cuica') {
    $m.brillo = 0;
    return;
  }
  if (!$m.brillo) {
    if ($m.parte?.t !== 3 && ($m.espera-- > 0 || rnd() > .35)) return;
    $m.brillo = 1 + +(rnd() < .5);
    $m.espera = 3 + (rnd() * 4 | 0);
  }
  $m.brillo--;
  const f = VIR.cuica[1]!,
    a = azar(f),
    b = azar(f);
  $m.F.cuica = {
    p: (a.slice(0, 8) + b.slice(8)).replace(/-/g, '.'),
    r: 'Se luce',
    luz: 2.3
  };
}
/* Platillos y carrilhão: solo a veces, para dar brillo. El platillo marca el comienzo de una sección (8 compases) o la vuelta de un silencio.
   El carrilhão se adelanta media vuelta a la sección que viene, o la abre. Después cada uno descansa varias vueltas */

export function brilla(c: number, callo: boolean): void {
  const cae = (id: string, x: number) => $s.S.i[id].k === 0 && audible(id) && !$m.fuera.has(id) && !$m.parada && c >= $m.pausa[id] && rnd() < ($s.solo === id ? 1 : x),
    toca = (id: string, p: string) => {
      $m.F[id] = {
        p,
        r: '¡Brilla!'
      };
    },
    ini = c > 0 && ($m.parte ? !$m.parte.j : c % 4 === 0),
    ante = $m.parte ? $m.parte.j === $m.parte.n! - 1 : c % 4 === 3;
  if (cae('carrilhao', ante ? .4 : ini ? .2 : 0)) {
    toca('carrilhao', ante ? azar(['........C.......', '........C.......', '............c...']) : azar(['C...............', 'c...............']));
    $m.pausa.carrilhao = c + 6 + (rnd() * 5 | 0);
  }
  if (cae('pratos', callo ? .85 : ini ? .5 : .04)) {
    toca('pratos', azar(['P...............', 'P...............', 'P...............', 'p.......p.......']));
    $m.pausa.pratos = c + 3 + (rnd() * 4 | 0);
  }
}
/* Quien llama: casi siempre un repique; también el pandeiro, el tantan o el tamborim. Las cuerdas llaman solo si no hay percusión que pueda */

export const LLAMAN: [string, number][] = [['repique', 7], ['repinique', 7], ['pandeiro', 3], ['tantan', 3], ['tamborim', 2], ['caixa', 1], ['pandeiro2', 1]];

export function llamada(c: number): void {
  $m.V = null;
  $m.corte = CORTES[0];
  const puede = ([id]: [string, number]) => $s.S.i[id].on && $s.S.i[id].v > 0;
  let q = LLAMAN.filter(puede);
  if (!q.length) q = ([['violao', 1], ['cavaquinho', 1], ['banjo', 1]] as [string, number][]).filter(puede);
  if (!q.length) return;
  let x = rnd() * q.reduce((a, b) => a + b[1], 0);
  const id = (q.find(b => (x -= b[1]) < 0) || q[0])[0];
  if ($m.fuera.has(id)) entra(id);
  const corta = $s.S.si === 2 && !$m.parte;
  if (!corta) $m.corte = azar(CORTES);
  let v!: Frase; /* si=2: la llamada es corta y llega en el último tiempo */
  if (D[id].ac) {
    v = frase(id, c);
    $m.corte = CORTES[0];
    v.p = '-' + v.p.slice(1);
  } else if (!corta && MEDIDA[id] && rnd() < .6) {
    /* llamada medida: corte simple, para que la banda no la pise, y sin repetir la anterior */
    $m.corte = CORTES[0];
    const z = azar(MEDIDA[id].filter(z => z.p.replace(/^\./, '-') !== $m.ultimaLlamada));
    v = { p: z.p.replace(/^\./, '-'), x: z.x, tum: true };
  } else if (TRESILLO.length && LLAMA[id]?.length > 1 && rnd() < .35) {
    /* tresillo: solo con el corte simple, para que la banda no lo pise. La llamada corta usa el que cabe en el último tiempo */
    $m.corte = CORTES[0];
    const q = corta ? TRESILLO.filter(z => z.x[0][0] >= 11) : TRESILLO,
      z = azar(q);
    v = { p: '-' + (corta ? z.p.replace(/./g, (l, k: number) => k < 11 ? '.' : l) : z.p).slice(1), x: z.x, tum: true };
  } else for (let n = 0; n < 40; n++) {
    const f = VIR[id][1]!,
      propias = LLAMA[id]?.length > 1,
      l = LLAMA[id]?.[0],
      p = propias ? azar(LLAMA[id]) : l && rnd() < .2 ? l : azar(f).slice(0, 8) + (l && rnd() < .3 ? l : azar(f)).slice(8),
      b = pat(id);
    v = {
      p: [...p].map((z, k) => $m.corte!.t.includes(k) ? '-' : k < (corta ? 11 : $m.corte!.s) ? '.' : z === '-' ? b[k] : z).join('')
    };
    const g = [...v.p.slice(8)].filter(z => z !== '.').length;
    if (g >= (corta ? 3 : 4) && v.p !== $m.ultimaLlamada) break;
  }
  if (LLAMA[id]?.length > 1) v.sube = true;
  $m.ultimaLlamada = v.p;
  $m.V = {
    id,
    ...v
  };
  $m.ultimo = id;
  $m.cadena = 3;
}

export function eligeVirada() {
  const n = enCan() && $s.S.vir === 4 ? 2 : $s.S.vir,
    sigue = $m.V && $m.cadena < 3 && rnd() < RESP[n],
    c = $m.ciclo++;
  $m.parte = enCan() ? donde(c) : null;
  if ($m.parte) arreglo($m.parte);else {
    relevo(c);
    ronda(c);
  }
  $m.tiempo = -1;
  if (n === 4) {
    /* cuatro tiempos: cada uno dura S.tl vueltas y su virada cae en la última; '' descansa, '*' al azar */
    const l = $s.S.tl || 1,
      id = ($m.tiempo = (c / l | 0) % 4, $s.S.t4[$m.tiempo]);
    $m.V = null;
    if (c % l !== l - 1 || !id) return;
    if (id === '!') {
      $m.parada = !$s.solo;
      return;
    }
    if (id !== '*') {
      if (!audible(id)) return;
      if ($m.fuera.has(id)) entra(id);
      return virada(id);
    }
    return sortea($s.S.t4);
  }
  if ($m.parte?.fin || !(sigue || anuncia(c))) {
    $m.V = null;
    $m.cadena = 0;
    return;
  }
  sortea();
  $m.cadena = sigue ? $m.cadena + 1 : 1;
}

export function sortea(evita: (string | null)[] = []) {
  /* al azar, sin repetir al anterior ni a los que ya tienen tiempo fijo, si hay de dónde elegir */
  let q = I.filter(d => VIR[d.id] && audible(d.id) && !$m.fuera.has(d.id));
  for (const no of [evita, [$m.ultimo]]) {
    const z = q.filter(d => !no.includes(d.id));
    if (z.length) q = z;
  }
  if (!q.length) {
    $m.V = null;
    return;
  }
  let x = rnd() * q.reduce((a, d) => a + VIR[d.id][0], 0);
  const id = (q.find(d => (x -= VIR[d.id][0]) < 0) || q[0]).id;
  virada(id);
}

export function virada(id: string): void {
  $m.ultimo = id;
  if (D[id].ac) {
    $m.V = {
      id,
      ...frase(id, $m.ciclo - 1)
    };
    return;
  }
  if (DOBRADAS[id] && rnd() < .3) {
    $m.V = { id, ...azar(DOBRADAS[id]) };
    return;
  }
  let f = VIR[id][1]!;
  if (f.length > 1) f = f.filter(p => p !== $m.usada[id]);
  let p = $m.usada[id] = azar(f);
  if (f.length > 2 && rnd() < .35) p = p.slice(0, 8) + azar(f).slice(8); /* a veces mezcla dos viradas por la mitad */
  if (id === 'agogo' && /[1-4]/.test(pat(id))) p = [...p].map(z => z === 'A' ? azar(['3', '4']) : z === 'B' ? azar(['1', '2']) : z).join('');
  $m.V = {
    id,
    p
  };
}

export function montar_Viradas() {
  /* ---------- Viradas: al cierre de cada frase un instrumento hace una virada y a veces otro le responde; el resto mantiene la base ---------- */
  $m.ciclo = 0;
  $m.cadena = 0;
  $m.V = null;
  $m.ultimo = null;
  $m.usada = {};
  $m.fuera = new Set();
  $m.F = {};
  $m.corte = null;
}

