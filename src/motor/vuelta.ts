import { rnd } from './azar';
import { esBateria, esSuave, modoDe } from './modos';
import { $m } from './memoria';
import type { Frase, Frases } from './memoria';
import { $s } from '../estado';
import { BAJO, BRILLO, CORTES, D, DOBRADAS, FC, I, LLAMA, MEDIDA, PT, TRESILLO, VIR } from '../datos/instrumentos';
import { MANO_BANJO, MEZCLA, PAR, VZ, frase, punteo, varia } from './armonia';
import { bateria } from './bateria';
import { LLENA, MARCA, entra, ronda } from './banda';
import { arreglo, cerrando, donde, enCan } from './cancion';
import { audible, pat } from './patrones';
import { azar } from '../util';

/** Cuántas vueltas faltan para el golpe final, si toca prepararlo: 2 llama, 1 cierran todos, 0 nada.
    Las canciones con partitura traen su propio final, y un breque ya prepara el suyo */
export function faltan(c: number): 0 | 1 | 2 {
  if ($m.final !== null) return c === $m.final - 1 ? 1 : c === $m.final - 2 ? 2 : 0;
  if (!AVISAN.length || !enCan() || $s.solo || modoDe($s.S).id === 'temas') return 0;
  const breque = (x: number) => donde(x).t === 5;
  if (donde(c).fin || breque(c)) return 0;
  if (donde(c + 1).fin) return 1;
  return donde(c + 2).fin && !breque(c + 1) ? 2 : 0;
}

/** Cuántas veces responden todos antes de que vuelva la bateria. Depende de la vuelta en que parte la sección, así cambia de una a otra */
const veces = (ini: number, n: number): number => n < 8 ? 1 : n < 12 ? 2 : [4, 3, 5][ini % 3];

/** Diálogo de la bateria: 1 el apito avisa, 2 el repinique pregunta solo, 3 todos responden (una o más vueltas), 0 nada.
    Con partes, cierra cada «Batucada»; tocando libre, vuelve cada 16 vueltas */
export function dialogo(c: number): 0 | 1 | 2 | 3 {
  if (!esBateria($s.S) || modoDe($s.S).entrena || modoDe($s.S).plano || $s.solo || !audible('repinique') || faltan(c)) return 0;
  const [x, r] = quedan(c);
  return x < 1 ? 0 : x <= r ? 3 : x === r + 1 ? 2 : x === r + 2 ? 1 : 0;
}

/** [vueltas que faltan para que termine el diálogo, contando esta; veces que responden] */
function quedan(c: number): [number, number] {
  if (enCan() || cerrando(c)) {
    const w = donde(c);
    return w.fin || w.t !== 4 || w.n < 4 ? [0, 0] : [w.n - w.j, veces(c - w.j, w.n)];
  }
  return [12 - c % 16, veces(c >> 4, 12)];
}

/* Vueltas en que ya se sabe que habrá virada o silencio */
export function anuncia(c: number): '' | 'virada' | 'silencio' | 'diálogo' {
  if (modoDe($s.S).entrena) return '';
  if (dialogo(c) > 1) return 'diálogo';
  if (enCan() || cerrando(c)) {
    const w = donde(c),
      n = FRASE[$s.S.vir === 4 ? 2 : $s.S.vir];
    return w.fin ? '' : w.t === 5 ? 'silencio' : w.j === w.n - 1 && w.s !== 5 || faltan(c) === 2 || n && w.j % n === n - 1 ? 'virada' : '';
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
  if (!$s.S.es || $s.solo || on.length < 5) /* en un grupo de cuatro o menos no descansa nadie */ {
    if ($m.base.size) $m.base = new Set();
    return;
  }
  if (!c || c % 4) return;
  const fija = $s.S.es === 1,
    /* en la bateria los tres surdos son uno solo: si falta uno, se corta la conversación */
    sale = on.filter(id => !(fija || esBateria($s.S)) || !MARCA.includes(id)),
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
    w = $m.parte,
    di = dialogo(c);
  if (di) {
    $m.V = null;
    $m.cadena = 0;
  }
  VZ.banjo = modoDe($s.S).plano || !$s.S.i.banjo.va ? 0 : MANO_BANJO[(c >> 1) % MANO_BANJO.length];
  if (w?.fin) {
    $m.golpe = $m.parada = true;
    $m.V = null;
    $m.corte = {
      t: [0],
      s: 16
    };
    $m.F = $s.S.i.pratos.on && !esSuave($s.S) ? {
      pratos: {
        p: 'P...............',
        r: '¡Brilla!'
      }
    } : {};
    /* una ola se lleva el final */
    if (audible('olas')) $m.F.olas = { p: 'O...............', r: '¡Brilla!' };
    return;
  }
  if (faltan(c) || di) $m.parada = false;else if (w) $m.parada = w.t === 5;else if ($s.S.si && !$s.solo && c % 8 === 7 && rnd() < .6) $m.parada = true;
  if ($m.parada) llamada(c);
  if (modoDe($s.S).plano) {
    VZ.alto = 0;
    $m.F = {
      _c: $m.FIJO || ($m.FIJO = azar(FC) + azar(FC))
    } as Frases;
    if (w) cierre(c);
    return;
  }
  $m.F = {};
  const q = I.filter(d => d.ac && !BRILLO.includes(d.id) && $m.V?.id !== d.id && !$m.parada && audible(d.id) && !$m.fuera.has(d.id) && $s.S.i[d.id].k >= 0 && rnd() < (w?.t === 3 && !['violao', 'baixo'].includes(d.id) ? 1 : d.t[$s.S.i[d.id].k][2] || 0)),
    hay = () => $m.V?.m || (Object.values($m.F) as Frase[]).some(f => f.r);
  if (w?.t === 3) q.sort(() => rnd() - .5);
  for (const d of q) if (!Object.keys($m.F).length || d.t[$s.S.i[d.id].k][2] === 1) $m.F[d.id] = {
    ...frase(d.id, c),
    r: d.id === 'violao' ? 'Baixaria' : 'Frase'
  };
  {
    const n = rnd();
    /* sorteo sin uso desde que la mano del violão la elige voces.ts: se mantiene para no correr el azar de lo que sigue */
    if ($s.S.i.violao.va) rnd();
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
  if (w) cierre(c);
  if (di) conversa(di, c);
  if (!di && faltan(c) !== 1) bateria(c);
  /* el surdo trae de vuelta a la bateria: un tiempo antes de que entren todos */
  if ($m.parada && esBateria($s.S) && audible('surdo3') && $m.V?.id !== 'surdo3') $m.F.surdo3 = { p: '-'.repeat(12) + TRAE, r: 'Llamada', luz: 1.3, vuelve: true };
}

/** Lo que responde la bateria. Las figuras son propias, distintas de las del cierre */
export const RESPONDEN = ['X..X.X..', 'X.X..X..', '..X.X.X.', 'X..XX.X.'];

/* El repinique pregunta solo y todos responden (Reif de Paula, UNIRIO). La pregunta es una virada medida en BRID, entera: ocupa la vuelta.
   Después se contestan compás a compás, varias veces: todos repiten la misma figura, cada vez más fuerte, y la última es otra.
   Entre una respuesta y otra se luce un instrumento distinto. Tras la última, el repinique llama para que vuelva la bateria */
/** Quiénes se lucen en el diálogo, por turno, y cuánto suben para quedar al frente. Propio */
export const SE_LUCEN: Record<string, number> = { caixa: 1.4, tamborim: 1.35, agogo: 2, cuica: 2.3, surdo3: 1.3 };

/** El que sigue en el turno, entre los que suenan */
function solista(): string {
  const ids = Object.keys(SE_LUCEN), i = ids.indexOf($m.usada.solista);
  for (let k = 1; k <= ids.length; k++) {
    const id = ids[(i + k) % ids.length];
    if (audible(id) && $s.S.i[id].v > 0) return $m.usada.solista = id;
  }
  return 'repinique';
}

function conversa(di: 1 | 2 | 3, c: number): void {
  if (di === 1) {
    if (audible('apito')) $m.F.apito = { p: '........c.c.L...', r: 'Avisa' };
    return;
  }
  const nada = '.'.repeat(8), llena = (p: string, n: number) => [...p].filter(z => z !== '.').length >= n,
    q = VIR.repinique[1]!.filter(p => p !== $m.usada.repinique && (di === 2 ? llena(p.slice(0, 8), 4) && llena(p.slice(8), 4) : llena(p.slice(8), 5))),
    v = $m.usada.repinique = azar(q),
    [x, veces] = quedan(c),
    j = di === 3 && x < veces && x > 1 ? $m.usada.responde : azar(RESPONDEN.filter(z => z !== $m.usada.responde)),
    luz = 1 + .3 * (veces - x) / Math.max(1, veces - 1);
  if (di === 3) $m.usada.responde = j;
  const solo = di === 3 && x > 1 ? solista() : 'repinique';
  entra('repinique');
  entra(solo);
  $m.F = { _m: 1 } as Frases;
  for (const { id, s } of I) if (audible(id)) {
    const calla = di === 2 || BRILLO.includes(id) || id === 'cuica' || id === 'apito',
      r = calla ? nada : (GRAVES.includes(id) ? j.replace(/XX/g, 'X.') : j).replace(/X/g, s[0][0]);
    $m.F[id] = id === 'repinique' ? { p: di === 2 ? v : r + v.slice(8), r: di === 2 ? 'Pregunta' : 'Responde', luz: 1.35 } : { p: r + nada, ...(!calla && { r: 'Responde', luz: veces > 1 ? luz : 1 }) };
  }
  if (solo !== 'repinique') {
    const mitades = VIR[solo][1]!.flatMap(p => [p.slice(0, 8), p.slice(8)]).map(p => p.replace(/-/g, '.')).filter(p => llena(p, solo === 'surdo3' ? 4 : 5) && p !== $m.usada['solo ' + solo]),
      f = $m.usada['solo ' + solo] = azar(mitades), responde = $m.F[solo]!.p.slice(0, 8);
    $m.F[solo] = { p: responde + f, r: 'Se luce', luz: SE_LUCEN[solo] };
    $m.F.repinique!.p = r8($m.F.repinique!.p);
  }
  /* vuelve la bateria: el mismo PUM de los surdos que al salir de un silencio */
  if (di === 3 && x === 1) for (const id of ['surdo', 'surdo2']) if (audible(id)) $m.F[id]!.p = $m.F[id]!.p.slice(0, 14) + 'O.';
  if (di === 3 && x === 1 && audible('surdo3')) $m.F.surdo3 = { p: $m.F.surdo3!.p.slice(0, 12) + TRAE, r: 'Llamada', luz: 1.3 };
}
/** El último tiempo antes de volver, en la terceira. Propio */
export const TRAE = 'O.O.';

/** Solo el primer compás */
const r8 = (p: string) => p.slice(0, 8) + '.'.repeat(8);

/** Quién avisa el final, en orden. Siempre con la misma llamada, para que el oído la reconozca */
export const AVISAN = ['repique', 'repinique', 'pandeiro', 'tamborim', 'pandeiro2'];

/** Lo que marcan todos en el último compás; el golpe final cae en el 1 que sigue. Las figuras son propias.
    La primera la eligió el usuario de oído; las demás son variaciones */
export const JUNTOS: [figura: string, frase: string][] = [
  ['X..X..X.', 'pa pa pa ¡pum!'],
  ['X..X....', 'pa pa… ¡pum!'],
  ['X...XXX.', 'pa tacatá ¡pum!'],
  ['X.XX.XX.', 'pa papá papá ¡pum!'],
  ['XXX...X.', 'tacatá pa ¡pum!'],
];

/** Sortea la figura del cierre, sin repetir la anterior, y devuelve su frase */
export function eligeCierre(): string {
  const otras = JUNTOS.filter(([j]) => j !== $m.ultimoCierre),
    [j, frase] = azar(otras.length ? otras : JUNTOS);
  $m.ultimoCierre = j;
  return frase;
}

/** Los graves largos no alcanzan a hacer semicorcheas seguidas: marcan la primera y la tercera */
const GRAVES = ['surdo', 'surdo2', 'surdo3', 'baixo'];

/* El final se anuncia: una vuelta antes alguien llama, y en el último compás todos marcan lo mismo */
function cierre(c: number): void {
  const f = faltan(c);
  if (f === 2) {
    const id = AVISAN.find(audible);
    if (!id) return;
    if ($m.fuera.has(id)) entra(id);
    $m.V = { id, p: LLAMA[id][0], sube: true };
    $m.ultimo = id;
  }
  if (f === 1) {
    $m.V = null;
    /* con «Cerrar» la figura ya se eligió: el botón la muestra */
    if ($m.final === null) eligeCierre();
    const j = $m.ultimoCierre,
      grave = j.replace(/XX/g, 'X.');
    $m.F = { _m: 1 } as Frases;
    for (const { id, s } of I) if (audible(id)) $m.F[id] = {
      p: '-'.repeat(8) + (BRILLO.includes(id) || id === 'cuica' || id === 'apito' ? '.'.repeat(8) : (GRAVES.includes(id) ? grave : j).replace(/X/g, s[0][0])),
      r: 'Juntos'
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

/** Adornos que suben hasta el 1 en un ritmo suave, y cuánto pesa cada uno en el sorteo. La ola casi no vuelve: se robaba el protagonismo */
export const SUBEN: [string, number][] = [['semillas', 4], ['pratos', 3], ['olas', 1]];

/* Las chacchas y las kenari salen más: son las que eligió el usuario */

/** Frases del triángulo en el refrão. Propias */
export const TRIANGULO = ['A...c.c.A...c.c.', 'c.A...c.c.A...c.', 'A.....c.A.c...c.'];

/** Respuestas del vibráfono, en los huecos de la batida de bossa. Propias */
export const VIBRA = ['..........q.s.t.', '........t...q...', '...........s..t.', 'D...............', '......s.....q.t.', '..........t.D...'];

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
  /* en un ritmo suave los adornos largos suben hasta el comienzo de la parte que viene, uno por vez y sin repetir el anterior.
     La ola abre la música, y antes del final deja libre el paso a la ola que cierra */
  if (esSuave($s.S)) {
    if (cae('olas', c === 0 ? 1 : 0)) {
      toca('olas', 'O...............');
      $m.pausa.sube = c + 4;
    } else if (ante && c >= $m.pausa.sube && !(faltan(c) === 1 && audible('olas'))) {
      const q = SUBEN.filter(([id]) => id !== $m.subio && (id === 'semillas' ? $s.S.i[id].k >= 0 : $s.S.i[id].k === 0) && audible(id) && !$m.fuera.has(id) && !$m.parada);
      if (q.length && rnd() < ($s.solo ? 1 : .75)) {
        const id = azar(q.flatMap(([id, n]) => Array<string>(n).fill(id)));
        toca(id, id === 'semillas' ? azar([...['CCCKKKBIWJUT', 'C', 'K'][$s.S.i.semillas.k]]) + '...............' : `........${id === 'olas' ? 'o' : 'S'}.......`);
        $m.subio = q.length > 1 ? id : '';
      }
    }
  } else if (cae('pratos', callo ? .85 : ini ? .5 : .04)) {
    toca('pratos', azar(['P...............', 'P...............', 'P...............', 'p.......p.......']));
    $m.pausa.pratos = c + 3 + (rnd() * 4 | 0);
  }
  /* el triángulo es protagonista en el refrão: sostiene una frase toda la parte. En lo demás, adorna */
  if ($m.parte?.t === 2 && $s.S.i.triangulo.k === 0 && audible('triangulo') && !$m.fuera.has('triangulo') && !$m.parada) {
    toca('triangulo', TRIANGULO[(c >> 3) % TRIANGULO.length]);
    $m.pausa.triangulo = c + 2;
  } else if (cae('triangulo', callo ? .7 : ini ? .75 : ante ? .3 : .12)) {
    toca('triangulo', ini || callo ? azar(['A...............', 'A.....c.A.......']) : azar(['........A.......', '............A...']));
    $m.pausa.triangulo = c + 2 + (rnd() * 2 | 0);
  }
  /* el vibráfono responde donde el violão deja espacio, y en la parte instrumental conversa todo el rato */
  const solista = $m.parte?.t === 3;
  if (cae('vibrafone', solista ? .9 : ini ? .3 : .45)) {
    toca('vibrafone', azar(VIBRA));
    $m.F.vibrafone!.r = 'Responde';
    $m.pausa.vibrafone = c + (solista ? 1 : 2 + (rnd() * 2 | 0));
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

/** Quién da el PUM si no hay surdo ni tantan, en orden, y con qué golpe */
const PUM: [string, string][] = [['baixo', 'b'], ['violao', 'b'], ['pandeiro', 'G'], ['pandeiro2', 'G']];

/** El PUM que trae a la banda de vuelta de un silencio: [instrumento, golpe]. Lo dan el surdo y el tantan;
    si no hay ninguno, el primer grave que no esté llamando. Si solo queda el pandeiro que llama, lo da él mismo */
export function pum(): [string, string][] {
  const V = $m.V;
  if (!$m.parada || !V) return [];
  const suena = (id: string) => $s.S.i[id].on && $s.S.i[id].v > 0 && !$m.fuera.has(id),
    marca = MARCA.filter(suena);
  /* quien llama con una frase medida o en tresillo la toca entera */
  if (marca.length) return marca.filter(id => V.id !== id || !V.x).map(id => [id, 'O']);
  const graves = PUM.filter(([id]) => suena(id)),
    otro = graves.find(([id]) => id !== V.id) ?? graves.find(([id]) => !D[id].ac && !V.x);
  return otro ? [otro] : [];
}

export function eligeVirada() {
  const n = enCan() && $s.S.vir === 4 ? 2 : $s.S.vir,
    sigue = $m.V && $m.cadena < 3 && rnd() < RESP[n],
    c = $m.ciclo++;
  $m.parte = enCan() || cerrando(c) ? donde(c) : null;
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
  let q = I.filter(d => VIR[d.id] && audible(d.id) && !$m.fuera.has(d.id) && !(d.id === 'surdo' && esBateria($s.S)));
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

