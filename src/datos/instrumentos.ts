import { $s } from '../estado';
import { VIRADAS_BRID } from './toque';
import type { Corte } from '../motor/memoria';

/** Parte de un sonido sintetizado: [tipo, y sus números]; ver «Golpes» abajo */
export type ParteSonido = [string, number, number, number, number?];
/** Detalle de un golpe que no se sintetiza solo */
export interface Detalle {
  /** Rasgueo grabado (cavaquinho): f fuerte, s suave, k ahogado; y su volumen */
  r?: [string, number];
  /** Nota del acorde (cavaquinho): 0 fundamental … 4 octava */
  g?: number;
  /** Filtros, en Hz */
  hp?: number;
  lp?: number;
  /** Duración en segundos */
  dur?: number;
  /** Bajo: semitonos desde la fundamental */
  b?: number;
  /** 1: suena el acorde con los dedos */
  c?: number;
  /** 1: palhetada hacia arriba */
  up?: number;
  /** Golpe derivado: reusa el sonido de otra letra, st semitonos más arriba; doble: en dos fusas */
  de?: string;
  st?: number;
  /** Semitonos con la segunda grabación, si son otros */
  st2?: number;
  doble?: number;
  /** Sonido que sube: segundos hasta su punto más fuerte, que cae en el comienzo de la vuelta siguiente */
  crece?: number;
}
/** Golpe: [letra, nombre, volumen, sonido, 1 si corta la resonancia anterior, detalle] */
export type Golpe = [string, string, number, ParteSonido[]?, number?, Detalle?];
/** Toque: [nombre, 16 pasos, probabilidad de frasear, mano del tantan] */
export type Toque = [string, string, number?, number?];
export interface Instrumento {
  id: string;
  n: string;
  /** Volumen de fábrica */
  v: number;
  /** Sufijo de la segunda grabación */
  alt?: string;
  /** 1: parte con la segunda grabación */
  z?: number;
  /** Nombres de las dos grabaciones */
  son?: string[];
  /** 1: toca acordes */
  ac?: number;
  s: Golpe[];
  t: Toque[];
  p?: number;
  k?: number;
}

/* ---------- Golpes: [letra, nombre, volumen, sonido, corta la resonancia anterior]
   t: tono [t,Hz,caída s,nivel,barrido]; n: ruido [n,Hz,Q,caída,nivel]; m: platinelas; r: raspado; q: cuíca ---------- */
export const J = (d: number, a: number): ParteSonido[] => [['m', 0, d, a], ['n', 8500, .8, d * .7, a * .8]];

/* Grave suelto: el cuero vibra libre. Abafado: el dedo medio de la mano que sostiene toca el cuero, y suena más corto y más agudo (en estas grabaciones, 232 Hz contra 136) */
export const PS: Golpe[] = [['G', 'Grave suelto', 1, [['t', 92, .2, 1, .6], ['t', 185, .08, .3, .3], ...J(.05, .12)], 1], ['s', 'Tapa', .85, [['n', 1700, .8, .03, 1.2], ['t', 330, .04, .6, .2], ...J(.07, .3)], 1], ['g', 'Grave abafado', .85, [['t', 105, .05, 1, .5], ...J(.04, .12)], 1], ['j', 'Platinela', .42, J(.055, .6)], ['J', 'Platinela acentuada', .68,, 1, {
  de: 'j'
}]];

/* Toques contrastados con BRID (solos grabados, Zenodo 14051323), Guimarães (UNIRIO, ej. 28 a 38), Costa (UNIRIO, fig. 9 y 10) y Leppaus (ANPPOM 2019, fig. 5 y 7). Detalle en TOQUES.md */
export const PT: Toque[] = [['Partido alto', 'GG.sG.s.G.s.Gj.G'], ['Samba corrido', 'gjjjGjjjgjjjGjjj'], ['Roda de samba', 'gjjjGjjGgjjjGjjG'], ['Partido alto 2', '.s..G.G.G.s..G.G'], ['Bira Presidente', '.s.sG.G.g.s.sG.G'], ['Bira Presidente 2', '.s.sG.GGG.s.sG.G'], ['Partido alto de introducción', 'gg.sG.s.g.s.Gjjj'], ['Abafado y suelto', 'gjjgGjjGgjjgGjjG'], ['Partido alto abafado y suelto', 'gG.sG.s.g.s.gG.G'], ['Maxixe', 'gjjJGjJjgjjJGjJj'], ['Maxixe lleno', 'gjjJGGGjgjjJGjGG']];

/** Pandeiro de las canciones cercanas al maxixe: con pocos graves, y lleno en el refrão */
export const MAXIXE: Toque[] = PT.filter(t => t[0].startsWith('Maxixe'));

/** Levadas de pandeiro medidas de dos videos de Aprendendo Percussão. El 1 queda en silencio o con platinela, como en «Bira Presidente 2», que es la misma levada que toca el músico. Van al final: los ajustes guardados usan la posición */
export const LEVADAS: Toque[] = [
  ['Partido alto lleno', 'js.sGjGGGjsjsGjG'],
  ['Partido alto abierto', '.s.sG..GG..s.G.G'],
  ['Pagode continuo', 'jsGGjsGGjsGGjsGG'],
  ['Pagode con variación', 'jsGGjGjsjsGGjGjG']
];
PT.push(...LEVADAS);

/** Pandeiro del samba de roda bahiano (Graeff, Música e Cultura 9, p. 79, padrões 2, 3 y 4). Van al final, por la misma razón */
export const RODA: Toque[] = [
  ['Samba de roda de Paulinho', 'gjjsGjjJgsjsGjjJ'],
  ['Samba de roda con tres acentos', 'GjjsGjjJGsjsGjsj'],
  ['Samba de roda, galope', 'GjjJGjjJGsjsGjjJ']
];
PT.push(...RODA);

/** Pandeiro de la bossa nova: solo platinela y grave con el dedo puesto, junto al pulgar del violão. Propio */
export const BOSSA: Toque[] = [['Bossa nova', 'gjjjgjjjgjjjgjjj']];
PT.push(...BOSSA);

export const I: Instrumento[] = [{
  id: 'surdo',
  n: 'Surdo',
  v: 80,
  alt: '2',
  z: 1,
  s: [['O', 'Abierto', 1, [['t', 58, .42, 1, .7], ['t', 98, .16, .3, .3], ['n', 300, .7, .02, .3]], 1], ['m', 'Apagado', .6, [['t', 66, .07, 1, .6], ['n', 350, .7, .02, .4]], 1], ['a', 'Mano o aro', .4, [['n', 1800, .9, .02, 1]]], ['S', 'Abierto de segunda', .9,, 1, {
    de: 'O',
    st: 4
  }]],
  t: [['Marcación', 'm...O...m...O...'], ['Con mano', 'm.a.O...m.a.O...'], ['Partido alto', 'ma..O.a.m.a.O...'], ['Primera y segunda', 'S...O...S...O...'], ['Solo el dos', '....O.......O...'], ['Samba de roda', 'm..OO..Om..OO..O']]
}, /* Los otros dos surdos de la escola de samba. Usan las grabaciones del surdo, más agudas: el orden de alturas tiene fuente; los semitonos son propios.
   Toques de la terceira: Amorim 2014, citado por Moraes (UFU, 2020, fig. 23) */
{
  id: 'surdo2',
  n: 'Surdo de segunda',
  v: 74,
  alt: '2',
  z: 1,
  s: [['O', 'Abierto', .9,, 1, {
    de: 'O',
    st: 4
  }], ['m', 'Apagado', .6,, 1, {
    de: 'm',
    st: 4
  }]],
  t: [['Respuesta', 'O.......O.......'], ['Respuesta y apagado', 'O...m...O...m...']]
}, {
  id: 'surdo3',
  n: 'Surdo de terceira',
  v: 72,
  alt: '2',
  z: 1,
  s: [['O', 'Abierto', .85,, 1, {
    de: 'O',
    st: 8
  }], ['m', 'Apagado', .6,, 1, {
    de: 'm',
    st: 8
  }]],
  t: [['Salgueiro', '....O..O....O..O'], ['Portela', '....O.O.....O..O'], ['Unidos da Tijuca', '....O..O....OO.O'], ['Beija-Flor', '....O.O.....OO.O']]
}, {
  id: 'tantan',
  n: 'Tantan',
  v: 86,
  alt: '2',
  s: [['O', 'Abierto', 1, [['t', 84, .26, 1, .6], ['t', 152, .1, .35, .3], ['n', 500, .7, .015, .35]], 1], ['m', 'Apagado', .65, [['t', 96, .06, 1, .5], ['n', 600, .7, .015, .4]], 1], ['p', 'Tapa', .75, [['n', 1500, .9, .03, 1.1], ['t', 300, .04, .7, .2]], 1], ['t', 'Cuerpo', .4, [['n', 1300, 2, .018, 1], ['t', 620, .02, .6, .1]]]],
  t: [['Roda de samba', 'mttmOttmmttmOttm'], ['Con remate', 'mttmOttmmttmOOOO'], ['Clave en el cuerpo', 'mt.mO.t.m.tmO..m'], ['Simple', 'm...O...m...O...'], ['Pum pa', 'p...O...p...O...', 0, 2], ['Pum pa doble', 'p.O.O.p.p.O.O.p.', 0, 2], ['Pum pa doble con swing', 'p..OO..pp..OO..p', 0, 4], ['Timbal del samba de roda', 'mttOmttOmttOmttO'], ['Timbal, variación', '.O.OmO.O.p.p..p.']]
}, {
  id: 'repique',
  n: 'Repique de mão',
  v: 79,
  s: [['O', 'Abierto', .9, [['t', 255, .13, 1, .35], ['t', 430, .06, .4, .2], ['n', 1500, .7, .012, .4]], 1], ['M', 'Abierto medio', .9,, 1], ['s', 'Tapa', .85, [['n', 2300, .9, .03, 1.2], ['t', 520, .04, .6, .2]], 1], ['t', 'Aro', .45, [['n', 3400, 2.5, .014, 1.2], ['t', 1150, .02, .5, .05]]], ['d', 'Dedos suaves', .5,, 1, {
    de: 'O',
    st: 1
  }], ['r', 'Rulo de dedos', .6,, 1, {
    de: 'O',
    doble: 1
  }]],
  t: [['Roda de samba', '.rOtO.O.sttssOts'], ['Lleno', 'trtssOOts.tssOts'], ['Variación', '.rOtstOstrOOO.O.'], ['Con los dedos', '.rOdO.OdstdOdrOd'], ['Grabación de samba', 'OtO.OO.O.O.tO.O.']]
}, /* El repique metálico de la escuela de samba, tocado aquí con la mano. Los toques siguen las grabaciones del repique 2 de BRID en samba-enredo, samba y partido alto */
{
  id: 'repinique',
  n: 'Repique de escola',
  v: 72,
  s: [['O', 'Abierto', .9, [['t', 255, .13, 1, .35], ['t', 430, .06, .4, .2], ['n', 1500, .7, .012, .4]], 1], ['s', 'Tapa', .85, [['n', 2300, .9, .03, 1.2], ['t', 520, .04, .6, .2]], 1], ['t', 'Aro', .45, [['n', 3400, 2.5, .014, 1.2], ['t', 1150, .02, .5, .05]]], ['d', 'Dedos suaves', .5,, 1, {
    de: 'O',
    st: 1
  }], ['r', 'Rulo de dedos', .6,, 1, {
    de: 'O',
    doble: 1
  }]],
  t: [['Samba-enredo', 'sttOsttOsttOsttO'], ['Samba', 'ttOOttOOttOOttOO'], ['Samba con tapas', 'tsOstsOOtsOstsOO']]
}, /* Batidas de Manoela Rego (UNIRIO, fig. 7 a 12). ac: toca acordes; s[5] da filtro y duración de cada palhetada */
{
  id: 'cavaquinho',
  n: 'Cavaquinho',
  v: 94,
  alt: '2',
  z: 1,
  son: ['Acorde corto', 'Acorde largo'],
  ac: 1,
  s: [['A', 'Abajo fuerte', .95,, 1, {
    r: ['f', .84]
  }], ['I', 'Arriba fuerte', .85,, 1, {
    r: ['s', .8]
  }], ['u', 'Abajo corto', .75,, 1, {
    r: ['f', .72],
    dur: .13
  }], ['i', 'Arriba suave', .42,, 1, {
    r: ['s', .46]
  }], ['k', 'Ahogado', .5,, 1, {
    r: ['k', .34],
    dur: .085
  }], ['1', 'Nota fundamental', .9,, 1, {
    g: 0
  }], ['3', 'Nota tercera', .9,, 1, {
    g: 1
  }], ['5', 'Nota quinta', .9,, 1, {
    g: 2
  }], ['7', 'Nota séptima o sexta', .9,, 1, {
    g: 3
  }], ['8', 'Nota octava', .9,, 1, {
    g: 4
  }]],
  t: [['Samba 1', 'iAkAiuAkAkuAkAiA'], ['Samba 2', 'iAkuAkAiAkuAkAiA'], ['Samba 3', 'iAkuAkAkAiAkuAkA'], ['Partido alto 1', '.A..u.u.u.A..u.u'], ['Partido alto 2', '.AkAu.AkukAkuAiu'], ['Samba-enredo', 'AkkIkIAkAkAkAkkI'], ['Samba 1 con frases', 'iAkAiuAkAkuAkAiA', .4], ['Base y respuesta', 'iAkAiuAk.5.8.753'], ['Melodía en la clave', '.5.8.35.8.5.3..5'], ['Melodía seguida', '5.35835.358.5.35'], ['Improvisa', 'iAkAiuAkAkuAkAiA', 1]]
}, /* El banjo de samba comparte afinación y batidas con el cavaquinho. up: palhetada hacia arriba. Los toques son una adaptación propia de los del cavaquinho */
{
  id: 'banjo',
  n: 'Banjo',
  v: 66,
  ac: 1,
  s: [['A', 'Abajo fuerte', .95,, 1, {}], ['I', 'Arriba fuerte', .85,, 1, {
    up: 1
  }], ['u', 'Abajo corto', .75,, 1, {
    dur: .08
  }], ['i', 'Arriba suave', .42,, 1, {
    up: 1
  }], ['k', 'Ahogado', .5,, 1, {
    dur: .02
  }]],
  t: [['Samba 1', 'iAkuAkAiAkuAkAiA'], ['Samba 2', 'iAkAiuAkAkuAkAiA'], ['Partido alto', '.AkAu.AkukAkuAiu'], ['Pagode con frases', 'iAkuAkAiAkuAkAiA', .4], ['Improvisa', 'iAkuAkAiAkuAkAiA', 1], ['Con aire', 'iA.uA.A.A.uA.AiA'], ['Cortado', 'ukAuk.A.ukAukAiA'], ['Partido alto 2', '.A.A..A.ukAk.A.u']]
}, /* Levadas citadas por Corrêa y Mantovani (Orfeu, UDESC, 2025): fig. 1 y 2 de Becker, fig. 3 de Pereira, fig. 10 de Marcel Powell. El pulgar marca como el surdo y los dedos hacen de tamborim */
/* Contrabajo acústico punteado con los dedos: refuerza el tiempo del surdo con la fundamental y la quinta. Los cuatro primeros toques son propios; de dónde salen los otros: TOQUES.md, «Contrabajo» */
{
  id: 'baixo',
  n: 'Contrabajo',
  v: 60,
  ac: 1,
  s: [['B', 'Fundamental larga', 1,, 1, {
    b: 0
  }], ['b', 'Fundamental corta', .85,, 1, {
    b: 0,
    dur: .13
  }], ['Q', 'Quinta larga', .95,, 1, {
    b: -5
  }], ['q', 'Quinta corta', .8,, 1, {
    b: -5,
    dur: .13
  }]],
  t: [['Samba', 'b..bB..qq..qB..b'], ['Junto al surdo', 'b...B...q...B...'], ['Fundamental y quinta', 'b..bQ..qb..bB..q'], ['Suelto', 'b.....bBq..b..Bb'], ['Samba tradicional', 'b...Q...b...Q...'], ['Estilo Luizão Maia', 'b...B..qbb..B..b'], ['Partido alto sincopado', '....b.q.b..Q.b..'], ['Partido alto con el pandeiro', '.b..B.q.b.b..B.q'], ['Bossa nova', 'B..qQ..bB..qQ..b']]
}, {
  id: 'violao',
  n: 'Violão',
  v: 72,
  ac: 1,
  s: [['B', 'Bajo y acorde', 1,, 1, {
    b: 0,
    c: 1
  }], ['b', 'Bajo', .95,, 1, {
    b: 0
  }], ['q', 'Bajo en la quinta', .9,, 1, {
    b: 7
  }], ['Q', 'Quinta y acorde', .95,, 1, {
    b: 7,
    c: 1
  }], ['C', 'Acorde fuerte', 1,, 1, {
    c: 1
  }], ['c', 'Acorde', .75,, 1, {
    c: 1
  }], ['g', 'Apagado', .45,, 1, {
    c: 1,
    dur: .03
  }], ['l', 'Acorde sostenido', .75,, 1, {
    c: 1
  }]],
  t: [['Samba', 'bc.cqcc.B.ccqc.c'], ['Samba con baixarias', 'bc.cqcc.B.ccqc.c', .35], ['Samba 2', 'bc.cqcc.B.c.Q..c'], ['Partido alto', '.c..c.c.c.C..c.c'], ['Estilo Baden Powell', 'cgcgcgbcgcgcgcgc'], ['Pura baixaria', 'bc.cqcc.B.ccqc.c', 1], /* fuentes en TOQUES.md, «Bossa nova» */ ['Bossa nova', 'B.l.ql.lb.l.ql..'], ['Bossa nova, un compás', 'B.l.ql..B.l.ql..']]
}, {
  id: 'pandeiro',
  n: 'Pandeiro 1',
  v: 66,
  alt: 'n',
  son: ['Grabado', 'Nylon'],
  s: PS,
  t: PT
}, {
  id: 'pandeiro2',
  n: 'Pandeiro 2',
  v: 56,
  alt: 'n',
  son: ['Grabado', 'Nylon'],
  s: PS,
  t: PT,
  p: 3,
  k: 1
}, {
  id: 'tamborim',
  n: 'Tamborim',
  v: 74,
  s: [['X', 'Fuerte', .9, [['t', 640, .045, 1, .25], ['t', 1090, .03, .5, .1], ['n', 3200, .8, .018, .8]]], ['x', 'Suave', .4, [['t', 660, .03, 1, .2], ['n', 3000, .8, .014, .5]]]],
  t: [['Teleco-teco', '.X.X.xX.X.X.X..X'], ['Teleco-teco con dedo', 'xXxXxXXxXxXxXxXX'], ['Carreteiro', 'XxxXXxxXXxxXXxxX'], ['Teleco-teco desde el uno', 'X.X.XX.X.X.X.XX.'], ['Clave de bossa nova', 'x..x..x...x..x..']]
}, {
  id: 'ganza',
  n: 'Ganzá',
  v: 44,
  alt: '2',
  z: 1,
  s: [['X', 'Acento', .8, [['n', 6500, .7, .045, 1]]], ['x', 'Suave', .38, [['n', 7200, .7, .03, 1]]]],
  t: [['Samba', 'XxxXXxxXXxxXXxxX'], ['Parejo', 'XxXxXxXxXxXxXxXx']]
}, /* Grabado: dos resortes de metal. Grabado 2: madera. Cada raspado corta al anterior, como la misma mano que va y vuelve */
{
  id: 'reco',
  n: 'Reco-reco',
  v: 52,
  alt: '2',
  son: ['Resortes', 'Madera'],
  s: [['L', 'Raspado largo', .8, [['r', 4200, .15, 1, 75]], 1], ['s', 'Raspado corto', .5, [['r', 4800, .05, 1, 95]], 1]],
  t: [['Samba', 'Ls.sLs.sLs.sLs.s'], ['Con la clave', '.L.L.sL.L.L.L..L'], ['Simple', 'L.s.L.s.L.s.L.s.'], ['Samba (grabación)', 'LsLssLsLsLsLssLs'], ['Partido alto (grabación)', 's.sLs.sLs.sLs.sL']]
}, {
  id: 'caixa',
  n: 'Caixa',
  v: 61,
  alt: '2',
  z: 1,
  s: [['X', 'Acento', .9, [['t', 205, .07, .7, .3], ['n', 3300, .5, .085, 1]]], ['x', 'Suave', .33, [['t', 210, .04, .4, .2], ['n', 3800, .5, .05, 1]]]],
  t: [['Samba-enredo', 'XxxXXxxXXxxXXxxX'], ['Partido alto', 'X..Xx.X.X.X.X..X'], ['Samba', 'XxxXxxXxXxXxXxxX'], ['Mangueira', 'XxxXxxXxXxxxxxXx'], ['Império Serrano', 'XxxXXxxXXxxXxXxX']]
}, /* Dos pares, uno por mano. Mayúscula: las bolitas chocan; minúscula: suena el grano. La mano izquierda va un poco más grave. No hay fuente de asalato en samba: los toques son propios */
{
  id: 'asalato',
  n: 'Asalato',
  v: 74,
  s: [['X', 'Choque, derecha', .85, [['t', 1900, .02, 1, .05], ['t', 3100, .012, .5, 0], ['n', 7500, .8, .03, .6]]], ['Y', 'Choque, izquierda', .8,,, {
    de: 'X',
    st: -3
  }], ['x', 'Grano, derecha', .5, [['n', 9000, .7, .035, 1]]], ['y', 'Grano, izquierda', .45,,, {
    de: 'x',
    st: -2
  }]],
  t: [['Samba corrido', 'xyxyXyxyxyxyXyxy'], ['Con el tamborim', 'xYxYxYXyXyXyXyxY'], ['Contratiempo', 'xyXyxyXyxyXyxyXy'], ['Tres contra cuatro', 'XyxYXyYyXYxyXyxY'], ['Solo grano', 'xyxyxyxyxyxyxyxy']]
}, {
  id: 'agogo',
  n: 'Agogô',
  v: 39,
  alt: '2',
  z: 1,
  s: [['A', 'Agudo', .8, [['t', 1180, .13, 1, 0], ['t', 1905, .08, .5, 0], ['t', 3120, .05, .3, 0]]], ['B', 'Grave', .85, [['t', 790, .16, 1, 0], ['t', 1275, .1, .5, 0], ['t', 2100, .06, .3, 0]]], ['1', 'Campana 1, la más grave', .85,,, {
    de: 'B'
  }], ['2', 'Campana 2', .85,,, {
    de: 'B',
    st: 4,
    st2: 2
  }], ['3', 'Campana 3', .8,,, {
    de: 'A'
  }], ['4', 'Campana 4, la más aguda', .75,,, {
    de: 'A',
    st: 5
  }]],
  t: [['Samba-enredo', 'B..AA.B.B.A.A..B'], ['Roda de samba', 'BB.AA.B.B.A.A..B'], ['Variación', 'B..AA..BB..AABBB'], ['4 campanas', '3..2..1.32.34.1.'], ['4 campanas, variación', '1.23.2.4.32.1.2.'], ['Samba de roda', 'A.AA.A.A.A.A..AA']]
}, {
  id: 'cuica',
  n: 'Cuíca',
  v: 31,
  s: [['A', 'Agudo', .8, [['q', 470, .13, 1, 640]]], ['M', 'Medio', .7,,, {
    de: 'B',
    st: 5
  }], ['B', 'Grave', .8, [['q', 300, .17, 1, 250]]]],
  t: [['Roda de samba', 'BMMMB.A..B.BBMMM'], ['Variación', '.AAAM.M.M..M.M.M'], ['Solo apariciones', '................']]
}, {
  id: 'palmas',
  n: 'Palmas',
  v: 50,
  s: [['P', 'Grupo', .9, [['n', 1500, .7, .05, 1], ['n', 2600, .8, .03, .6]]], ['p', 'Una persona', .6, [['n', 1700, .9, .025, 1]]]],
  t: [['Samba de roda (3-3-2)', 'P..P..P.P..P..P.'], ['En los tiempos', 'P...P...P...P...'], ['Con remate', 'P..P..P.P..P.PP.'], ['Teleco-teco', '.P.P.PP.P.P.P..P'], ['Samba de roda, línea larga', 'P.P.P.P..P.P..P.']]
}, /* Adornos: no llevan toque. brilla() decide cuándo entran. Las entradas son propias */
{
  id: 'pratos',
  n: 'Platillos',
  v: 58,
  s: [['P', 'Golpe con baqueta', .9, [['n', 6500, .4, .5, 1]]], ['p', 'Toque suave', .6, [['n', 7500, .5, .2, 1]]], ['S', 'Sube hasta el 1', .6,, 1, {
    de: 'S',
    crece: 1.9
  }]],
  t: [['Solo a veces', '................'], ['Cada vuelta', 'P...............'], ['Sube en cada vuelta', '........S.......']]
}, {
  id: 'carrilhao',
  n: 'Carrilhão',
  v: 56,
  s: [['C', 'Barrido largo', .8, [['t', 5200, .5, .4, 0], ['t', 6700, .6, .4, 0], ['t', 8300, .5, .3, 0]]], ['c', 'Barrido corto', .7, [['t', 6100, .3, .4, 0], ['t', 7900, .3, .3, 0]]]],
  t: [['Solo a veces', '................'], ['Cada vuelta', 'C...............']]
}];

/* El apito del mestre: avisa el diálogo entre el repinique y la bateria. El sonido original es sintetizado (herramientas/apito.py); el segundo es un silbato grabado, de VCSL */
I.push({
  id: 'apito',
  n: 'Apito',
  v: 68,
  alt: '2',
  z: 1,
  son: ['Sintetizado', 'Grabado'],
  s: [['L', 'Largo', .8,, 1], ['c', 'Corto', .7,, 1]],
  t: [['Solo avisa', '................'], ['Marca el tempo', 'c...c...c...c...']]
});

/* Aro de caixa y triángulo: grabados, de VCSL. La clave es la que Wikipedia describe para la bossa; los demás toques son propios */
I.push({
  id: 'aro',
  n: 'Aro de caixa',
  v: 50,
  s: [['X', 'Fuerte', .85,], ['x', 'Suave', .45,,, {
    de: 'X'
  }]],
  t: [['Clave de bossa nova', 'X..x..X...x..x..'], ['Clave al revés', '..x..x..X..x..X.'], ['Con el teleco-teco', '.x.x..X.x.x.x..X']]
}, {
  id: 'triangulo',
  n: 'Triángulo',
  v: 54,
  s: [['A', 'Abierto', .7,, 1], ['c', 'Apagado', .5,, 1]],
  t: [['Solo a veces', '................'], ['Cada vuelta', 'A...............'], ['Contratiempo', 'c.A.c.A.c.A.c.A.'], ['Corrido', 'ccAcccAcccAcccAc']]
});

/* Cabasa, conga, vibráfono y olas: grabados, de VCSL. Wikipedia nombra la cabasa en semicorcheas en la bossa; los acentos y los demás toques son propios */
I.push({
  id: 'cabasa',
  n: 'Cabasa',
  v: 46,
  s: [['X', 'Roce fuerte', .7,], ['x', 'Roce suave', .4,]],
  t: [['Semicorcheas', 'XxxxXxxxXxxxXxxx'], ['Con la clave', 'XxxXxxXxxxXxxXxx'], ['Solo corcheas', 'X.x.X.x.X.x.X.x.']]
}, {
  id: 'conga',
  n: 'Conga',
  v: 56,
  s: [['A', 'Abierto', .8,, 1], ['a', 'Apagado', .5,, 1], ['G', 'Grave', .85,, 1]],
  t: [['Con las palmas', 'G..A.aAaG..A.aA.'], ['Marca y responde', 'G...a.a.G.A.A.a.'], ['Corrido', 'GaaAaaAaGaaAaaAa']]
}, /* Los golpes son notas del acorde: hit() elige la altura más cercana a la anterior */
{
  id: 'vibrafone',
  n: 'Vibráfono',
  v: 50,
  ac: 1,
  s: [['f', 'Fundamental', .8,, 0, { g: 0 }], ['t', 'Tercera', .8,, 0, { g: 1 }], ['q', 'Quinta', .8,, 0, { g: 2 }], ['s', 'Séptima u octava', .8,, 0, { g: 3 }], ['D', 'Dos notas', .72,, 0, { g: 4 }]],
  t: [['Solo a veces', '................'], ['Responde en cada vuelta', '..........q.s.t.'], ['Acordes largos', 'D.......D.......']]
}, {
  id: 'olas',
  n: 'Olas',
  v: 50,
  s: [['O', 'Ola', .7,, 1], ['o', 'Ola suave', .4,, 1, { de: 'O' }]],
  t: [['Solo a veces', '................'], ['Cada vuelta', 'O...............']]
}, /* Cientos de semillas que caen al azar, cada vez más, más fuertes y más agudas. Ocho sonajeros, sintetizados con las medidas de uno real cada uno (herramientas/semillas.py) */
{
  id: 'semillas',
  n: 'Semillas',
  v: 54,
  s: [['C', 'Chacchas', .7,, 1, { de: 'C', crece: 3.2 }], ['K', 'Kenari', .7,, 1, { de: 'K', crece: 3.2 }], ['B', 'Bauh Karet', .7,, 1, { de: 'B', crece: 3.2 }], ['I', 'Ideh', .7,, 1, { de: 'I', crece: 3.2 }], ['W', 'Kluwak', .7,, 1, { de: 'W', crece: 3.2 }], ['J', 'Juju', .7,, 1, { de: 'J', crece: 3.2 }], ['U', 'Uyot', .7,, 1, { de: 'U', crece: 3.2 }], ['T', 'Togo', .7,, 1, { de: 'T', crece: 3.2 }]],
  t: [['Solo a veces', '................'], ['Chacchas en cada vuelta', 'C...............'], ['Kenari en cada vuelta', 'K...............']]
});

export const BRILLO = ['pratos', 'carrilhao', 'triangulo', 'vibrafone', 'olas', 'semillas'];

/* Volumen de cada grabación para que se perciba como su par sintetizado */
export const NIV: Record<string, number> = {
  "pandeiron_G": 0.85,
  "pandeiron_g_min": 0.97,
  "pandeiron_j_min": 1.78,
  "pandeiron_s_min": 1.94,
  "palmas_P": 1.7,
  "palmas_p_min": 1.7,
  "pratos_P": 1.8,
  "pratos_p_min": 1.8,
  "carrilhao_C": 1.8,
  "carrilhao_c_min": 1.8,
  "asalato_X": 1.3,
  "asalato_x_min": 1.3,
  "agogo_A": 2.2,
  "agogo2_A": 1.79,
  "agogo2_B": 1.85,
  "agogo_B": 1.76,
  "caixa_X": 1.67,
  "caixa2_X": 1.61,
  "caixa2_x_min": 1.46,
  "caixa_x_min": 1.49,
  "cuica_A": 1.65,
  "cuica_B": 1.05,
  "ganza_X": 1.57,
  "ganza2_X": 1.35,
  "ganza2_x_min": 1.27,
  "ganza_x_min": 1.21,
  "pandeiro_G": 0.85,
  "pandeiro_g_min": 0.97,
  "pandeiro_j_min": 1.53,
  "pandeiro_s_min": 1.47,
  "reco_L": 1.3,
  "reco_s_min": 1.2,
  "reco2_L": 1.5,
  "reco2_s_min": 1.2,
  "repinique_O": 1.47,
  "repinique_s_min": 0.83,
  "repinique_t_min": 1.16,
  "repique_O": 1.19,
  "repique_M": 0.84,
  "repique_s_min": 0.77,
  "repique_t_min": 1.7,
  "aro_X": 1,
  "pratos_S": 1.2,
  "cabasa_X": 1,
  "cabasa_x_min": 1,
  "conga_A": 1,
  "conga_a_min": 1,
  "conga_G": 1,
  "olas_O": .75,
  "semillas_C": 1.3,
  "semillas_K": 1.3,
  "semillas_B": 1.3,
  "semillas_I": 1.3,
  "semillas_W": 1.3,
  "semillas_J": 1.3,
  "semillas_U": 1.3,
  "semillas_T": 1.3,
  "apito2_L": 1,
  "apito2_c_min": 1,
  "triangulo_A": 2.2,
  "triangulo_c_min": 1.8,
  "apito_L": 1,
  "apito_c_min": 1,
  "surdo_O": 0.76,
  "surdo_a_min": 1,
  "surdo2_O": 0.91,
  "surdo2_m_min": 1.7,
  "surdo_m_min": 1.04,
  "tamborim_X": 1.66,
  "tamborim_x_min": 1.35,
  "tantan_O": 1.14,
  "tantan_m_min": 1.39,
  "tantan_p_min": 1.84,
  "tantan2_p_min": 1.4,
  "tantan_t_min": 1.92,
  "tantan2_O": 0.88,
  "tantan2_m_min": 0.84,
  "tantan2_t_min": 1.23
};

/* Viradas transcritas de los solos de viradas de BRID, más una variación de Guimarães para tamborim, cuíca y agogô. '-' seguiría el toque base. El peso dice qué tan seguido le toca a cada uno */
/** Viradas por instrumento: [peso al sortear quién la hace, viradas de 16 pasos] */
export const VIR: Record<string, [number, string[]?]> = {
  surdo: [2, ['m.O.O..O.aaam..O', 'O.a.mOOO.O..m..O', 'O.a.Oa..Oa..O.a.', 'O.a.mOOa.O..O.O.', 'm.a.mOaO.a.aO.O.', 'm.a.Oa..ma..O.O.', '.a.a.aO.a.a.O.O.', '..aaaaO...a.O.a.', 'O.a.aaO.O.a.a.O.', 'Oaa...O.O.maO.O.', 'O...a.O.O.m...O.']],
  tantan: [3, ['p.O.O.p.pOO.O.OO', 'p..OOp.Op.OOpOO.', 'O.pO.pO.O.pO.pOO', 'mtmmO...mt.O..O.', 'm.tOO....tOOO.O.', 'Ot.mO...mm.OO.t.', 'mt.O.O..mt.OOtt.', 'mttOO.t.O..O..O.', 'OO......mt.OO.t.', 'm..OO...mt.OO...', 'OtmO..OttOOtmtOt', '.O..t.OmOOtOOmOO', 'tOO.tOOmOOtOOmOO', 'tOOOtOmttOO.OtOt', 'O.OttOO.OttOO...', 'tOOttOttOOO.OtOO']],
  /* Las cinco primeras son propias. Siguen la idea de Ubirany: tocar liviano con los dedos y uno que otro tapa */
  repique: [4, ['.dOdOrOrOdOrO.s.', 'rdrdO.rdrdO.rOO.', 'd.rOd.rOdrOrO.s.', '..rO..rOrOrOO.O.', 'OdOdOdOrOrOrOOO.', 'sO.OO.OtOtssOO.O', 'st.OO.OtOOOOOOtO', 'sO.OO.OtOOtstO.s', 'tOtsO.OtOOssOOtO', 'sO.sO.O.O.sOsO.s', '.O.tO.O.O.sttO.O', 'tO.tO.O.O.tttO.O', '.ttOO.O.tOtttOts', 'sO.OO.OtOtsssO.O', 'st.sO.O.OOtttOts', 'sO.OO.O.O.sOtOtO', '..t.stOOsOstsOtO', '..s.ts.tstsOsOsO', '.OsOsOtttsO.tOss', 'tOOs.sOtsOOOtOOO']],
  repinique: [4, ['sO.OO.OtOtssOO.O', 'st.OO.OtOOOOOOtO', 'sO.OO.OtOOtstO.s', 'tOtsO.OtOOssOOtO', 'sO.sO.O.O.sOsO.s', '.O.tO.O.O.sttO.O', 'tO.tO.O.O.tttO.O', '.ttOO.O.tOtttOts', 'sO.OO.OtOtsssO.O', 'st.sO.O.OOtttOts', 'sO.OO.O.O.sOtOtO', '..t.stOOsOstsOtO', '..s.ts.tstsOsOsO', '.OsOsOtttsO.tOss', 'tOOs.sOtsOOOtOOO']],
  /* Las seis primeras: Bira Presidente en «Vai lá, Vai lá», transcripción de Adam Osmianski */
  pandeiro: [3, ['.s.G.s.G.s.G.s.G', 'GG.sG.s..Gjjs..G', '.s.sG.s..Gjjs..G', '.s..G.GGG.s..G.G', 'G.s.G.G.G.s..G.G', '.s.sG.G.g.s.GG.G', 'Gj.sG.s.sG.GGG.G', 'GjjjGjjjGj.sGGjG', 'G..sG.s.jGjjG..G', 'Gj.sG.G.jGjjG..G', 'Gj.sGj..Gj.sGG.G', 'G..sG.s.sG.GGG.G', 'Gj.sG.s.GjjsGjjs', 's.s.GjjjGjjsGjGG', 'GjjsGGjGGsjsGj.G', 'GjjsGG.sGGGGGjsj', 'GGGGGGjGGjjssjs.', 'GjjsGjsjjGGjjGGj', 'G.G.sjsG.G.sjsGj', 'GGG.sjsG.G.sssG.', 'G.sG.GG.Gjssjsgj', 'GjsG.GG..GGsjsGs']],
  tamborim: [2, ['.X.X.XX.X.X.XXXX', 'X.X.xXX.xX.XxX.x', 'X.xX.xX.xXX.xX.x', 'X.xX.xX.xX.XxxX.', 'X.X.X.X..xXX.x..', '.xX..xX..xX.xX.x']],
  cuica: [1.5, ['.AAAM.M.M..M.M.M', 'AAMB.B.B.ABBBBBB', 'ABBABBABBABBABBA', 'A.AAAAAMB.BBB.MB', 'MMAB.B.BMA.BBBBB', '..AA..AA..AA...A', 'BMMABBB.A.AAMAAM']],
  caixa: [2, ['xXxX.xX..X..X.X.', 'xXxX.xXx.xxX.xX.', '.xxX.xX..XxX.xxX', 'x.X.XxxX.xx.x.X.', 'xxXx.xxX.xx.x.X.', 'XxXx.xXx.Xx.xXx.']],
  /* Propias, con las células de las cuatro escolas. La primeira no hace viradas en la bateria: sostiene a todos */
  surdo3: [2, ['....O.O.O.OO.O.O', '....OO.O.O.OO.O.', '..O.O..O..O.OO.O', '....O.OO.OO.O.O.']],
  reco: [1, ['LsLsssLsLsLL.sLs', 'sLssLssLLsLssLss', 'sLLLsLLLssLsLsss', 'ssLssLsLssLssLss', '.ss..ss..ss..s.s']],
  cavaquinho: [2.5],
  banjo: [1.5],
  violao: [2.5],
  asalato: [1.5, ['XYxyXYxyXYXYX.X.', 'XyxYxyXyxYxyXYXY', 'xYXyxYXyxYXyX.X.', 'X.X.XYX.X.X.XYXY', 'XyYyXyYyXYXYX.Y.', 'x.x.X.X.xyxyXYXY']],
  agogo: [1.5, ['B..AA..BB..AABBB', '.AABBB.BBBB.AABB', 'BB.A.A.ABBB.AA.B', 'B.AA.BB.ABB.ABB.', 'ABB.ABB.ABB.AA.B', 'BB.A.AA.BBB.ABA.', '.BBBBAB..B.BBA.A']]
};

for (const [id, l] of Object.entries(VIRADAS_BRID)) VIR[id][1]!.push(...l.map(v => v[0]));

VIR.pandeiro2 = VIR.pandeiro;
/* Armonía. Todo está escrito en Re, como la grabación del cavaquinho, y S.tono lo transpone. Acorde: [semitonos desde Re, tipo]; M mayor, 7, m menor, h semidisminuido. Una vuelta con dos acordes cambia a la mitad.
   Secuencias: Croset (UNIRIO, fig. 22 a 24) y método Índio para cavaquinho, citado por Oliveira (UNIRIO) */

/* Armonía. Todo está escrito en Re, como la grabación del cavaquinho, y S.tono lo transpone. Acorde: [semitonos desde Re, tipo]; M mayor, 7, m menor, h semidisminuido. Una vuelta con dos acordes cambia a la mitad.
   Secuencias: Croset (UNIRIO, fig. 22 a 24) y método Índio para cavaquinho, citado por Oliveira (UNIRIO) */
export const TIPO: Record<string, number[]> = {
  M: [0, 4, 7, 9],
  7: [0, 4, 7, 10],
  m: [0, 3, 7, 10],
  h: [0, 3, 6, 10]
};

export const SUF: Record<string, string> = {
  M: '',
  7: '7',
  m: 'm',
  h: 'm7(b5)'
};

/* Vuelta de un silencio: la llamada del repique según Guimarães (UNIRIO, ej. 29, p. 61), y mitades de viradas reales combinadas al azar. t: pasos donde pega toda la banda; s: desde dónde toca el que llama */
export const LLAMA: Record<string, string[]> = {
  repique: ['.rOtstOstrOOO.O.'],
  tamborim: ['.X.X.XX.X.X.XXXX'],
  repinique: ['.rOtstOstrOOO.O.'],
  /* Varias: con la banda callada, el pandeiro usa solo estas. Son propias, con giros de las viradas de BRID:
     graves y tapas en la segunda mitad, sin platinelas en el último tiempo */
  pandeiro: ['G..sG.s.G.sGGGsG', 'Gj.sG.G.GGsGG.GG', '.s.sG.GGs.sGG.GG', 'GjjsGjjsGGsGGsGG', 'G.G.sjsGG.GGsGsG', 's.sG..s.GsGGsGGG']
};
LLAMA.pandeiro2 = LLAMA.pandeiro;

/** El repique alterna grave y medio cuando toca abiertos seguidos. El reparto es propio; sigue lo medido en MEDIDA */
export const alterna = (p: string): string => p.replace(/OO+/g, r => [...r].map((c, i) => i % 2 ? 'M' : c).join(''));
for (const t of I.find(d => d.id === 'repique')!.t) t[1] = alterna(t[1]);
VIR.repique[1] = VIR.repique[1]!.map(alterna);
LLAMA.repique = LLAMA.repique.map(alterna);

/** Golpe entre pasos: [posición en pasos, letra, fuerza] */
export type Suelto = [number, string, number];

/* «Tacutu tacutu tum» en tresillo: dos grupos de tres, y el tum cae en el 1 con toda la banda. Propias, elegidas de oído por el usuario.
   La primera va lenta (un grupo por tiempo); la segunda, apretada en el último tiempo */
export const TRESILLO: { p: string; x: Suelto[] }[] = [
  { p: '..sG..s.........', x: [1.75, 1.3, 1.5, 1.75, 1.3, 1.5].map((f, i) => [8 + 4 / 3 * i, 'GsG'[i % 3], f]) },
  { p: '..sG..s.G.sG....', x: [1.7, 1.2, 1.2, 1.9, 1.35, 1.35].map((f, i) => [12 + 2 / 3 * i, 'GsG'[i % 3], f]) }
];

/** Llamadas medidas de músicos del canal Aprendendo Percussão. Las tres primeras del repique: «3 viradas simples para o repique de mão!», a 90 BPM.
    Duran una vuelta y cierran con una tapa en el 1, junto con la banda */
export const MEDIDA: Record<string, { p: string; x: Suelto[] }[]> = {
  repique: [
    { p: '..MdOMdMOsOOO.M.', x: [[3.43, 'M', .85], [10.43, 'O', 1.1], [11.29, 'O', 1.05]] },
    { p: '.OOO.OdMOO.OO.O.', x: [[1.5, 'M', .95], [3.79, 'O', 1.2], [9.41, 'O', 1.2], [9.75, 'O', 1.2]] },
    { p: '..OOOMdMsMOOO.O.', x: [[2.53, 'M', 1.2], [3.43, 'O', 1.1]] },
    /* «Virada de repique de mão!», del mismo canal: parte con una tapa en el 1 */
    { p: 'sOsOsOOOsOsOM.O.', x: [[1.33, 'O', 1], [3.33, 'O', 1], [5.33, 'O', 1], [5.67, 'O', 1.05], [9.33, 'O', 1.05], [9.67, 'O', 1.1]] }
  ],
  /* «3 cortes para o Tantan/Rebolo!», a 77 BPM. El músico toca dos veces cada uno. En el segundo, los graves van con aire de tresillo */
  tantan: [
    { p: 'p.tpOOOOOOOOOOOO', x: [] },
    { p: 'p.tpO...O...O...', x: [[5.18, 'O', 1.1], [5.87, 'O', 0.95], [6.67, 'O', 1.2], [9.18, 'O', 1.1], [9.87, 'O', 0.95], [10.67, 'O', 1.2], [13.18, 'O', 1.1], [13.87, 'O', 0.95], [14.67, 'O', 1.2]] },
    { p: 'p.tpOOOpOOOpOOOO', x: [] }
  ]
};
/* Los cortes que caben en la grilla también sirven de virada con la banda tocando */
VIR.tantan[1]!.push(...MEDIDA.tantan.filter(z => !z.x.length).map(z => z.p));

/** Viradas con golpes entre pasos, para tocar con la banda. Surdo: «2 viradas utilizando as dobradas no Surdo!», de Aprendendo Percussão.
    Parten con una dobrada y terminan en tresillos; en la primera la mano marca uno de cada tres */
export const DOBRADAS: Record<string, { p: string; x: Suelto[] }[]> = {
  surdo: ['a', 'O'].map(m => ({
    p: 'OOOOaOOaO.O.O.O.',
    x: [[1.33, 'O', .8], [1.67, 'O', .9], ...[8.67, 9.33, 10.67, 11.33, 12.67, 13.33].map((k, i): Suelto => [k, i % 2 ? 'O' : m, i % 2 || m === 'O' ? 1.15 : 1])]
  })),
  /* «3 viradas para o Repique de mão!», del mismo canal: cortas, en la segunda mitad de la vuelta. En la primera sigue su toque */
  repique: [
    { p: '--------O.s.s.O.', x: [[10.55, 'O', .9], [10.88, 'O', 1], [11.21, 'O', 1.1]] },
    { p: '--------O.M.M.O.', x: [[10.4, 'O', .9], [10.8, 'O', 1.1]] },
    { p: '--------s.s.sMO.', x: [[8.8, 'O', .9], [9.15, 'O', 1], [9.5, 'O', 1.1], [10.8, 'O', 1], [11.15, 'O', 1.1], [11.5, 'O', 1.2]] }
  ]
};

export const CORTES: Corte[] = [{
  t: [0],
  s: 1
}, {
  t: [0],
  s: 1
}, {
  t: [0],
  s: 8
}, {
  t: [0, 3, 6],
  s: 7
}, {
  t: [0, 6, 8],
  s: 9
}, {
  t: [0, 10, 12],
  s: 1
}];

export const D = Object.fromEntries(I.map(d => [d.id, d]));

export const CUA = I.find(d => d.id === 'cuica')!.t.length - 1;

/* El pagode se toca con pandeiro de nylon: ese ritmo parte con ese sonido */
export const NAILON = (id: string) => id === 'pandeiro' || id === 'pandeiro2';

/* La otra mano del tantan toca en el cuerpo (Guimarães, UNIRIO, p. 29). Se suma al toque del cuero y no depende de él */
export const CUERPO = [['La del toque', ''], ['No toca', '................'], ['Contratiempo sencillo', '..t...t...t...t.'], ['Contratiempo doble', '..tt..tt..tt..tt'], ['Como tamborim', '.t.t.tt.t.t.t..t'], ['Como tamborim lleno', 't.t.tt.t.t.t.tt.'], ['Improvisa', ''], /* Medidas de «3 levadas diferentes pra você usar na lata do Tantan de marcação!», de Aprendendo Percussão. Van al final: Improvisa es la 6 */ ['Tres y tres', '...t..t....t..t.'], ['Tres y tres con doble', '...t..t...tt..t.']];

/** Virada del contrabajo: con el toque k, en las vueltas de virada pasa al toque v, que se mueve más */
export const BAJO = { k: 4, v: 5 };

export const FC = ['..t...t.', '..tt..tt', '.t.t.tt.', 't.t.t..t', 't..t..t.', '.tt..tt.', 't.tt.t.t', '.t.t.t.t'];

export const mano = (id: string): number => {
  if (id !== 'tantan') return 0;
  const i = $s.S.i[id];
  return i.m ?? (i.k < 0 ? 0 : D[id].t[i.k][3] || 0);
};

export const PAN: Record<string, number> = {
  repique: -.35,
  repinique: .4,
  cavaquinho: .25,
  banjo: -.4,
  palmas: .2,
  violao: -.2,
  baixo: 0,
  pandeiro: .3,
  pandeiro2: -.25,
  tamborim: .45,
  ganza: .5,
  reco: -.5,
  caixa: .15,
  agogo: -.6,
  asalato: -.45,
  cuica: .6,
  pratos: -.3,
  carrilhao: .35,
  surdo2: -.25,
  surdo3: .25,
  apito: -.1,
  aro: .2,
  triangulo: .5,
  cabasa: .5,
  conga: -.35,
  vibrafone: .4,
  olas: 0,
  semillas: -.4
};

