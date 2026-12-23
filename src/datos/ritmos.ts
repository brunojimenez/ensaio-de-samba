import type { Ajustes } from '../ajustes';
import { CUA, D, I, NAILON, VIR } from './instrumentos';

/* la cuíca calla y aparece sola de vez en cuando */
/** Ritmo de fábrica: [nombre, BPM, swing, toque de cada instrumento que suena, cuántos músicos tocan los que van en grupo, cuánto cambia el volumen de cada uno] */
export type Ritmo = [string, number, number, Record<string, number>, Record<string, number>?, Record<string, number>?];

export const PRE: Ritmo[] = [['Pagode', 90, 35, {
  surdo: 0,
  tantan: 5,
  repique: 0,
  pandeiro: 2,
  tamborim: 0,
  ganza: 0,
  cavaquinho: 6,
  violao: 1,
  cuica: CUA,
  baixo: 4,
  pratos: 0,
  carrilhao: 0
}], ['Partido alto', 90, 55, {
  surdo: 2,
  tantan: 5,
  repique: 0,
  pandeiro: 4,
  pandeiro2: 1,
  reco: 1,
  cavaquinho: 3,
  banjo: 2,
  palmas: 0,
  violao: 3,
  cuica: CUA,
  baixo: 6,
  pratos: 0
}], ['Roda de samba', 96, 40, {
  surdo: 1,
  tantan: 6,
  repique: 0,
  pandeiro: 2,
  tamborim: 1,
  cavaquinho: 1,
  violao: 0,
  ganza: 0,
  reco: 0,
  agogo: 1,
  cuica: 0,
  asalato: 0,
  palmas: 0
}], ['Baiano', 100, 45, {
  surdo: 5,
  tantan: 7,
  pandeiro: 15,
  pandeiro2: 17,
  palmas: 0,
  agogo: 5,
  conga: 0,
  violao: 0,
  cavaquinho: 1
}], ['Samba-enredo', 120, 95, {
  surdo: 3,
  caixa: 0,
  pratos: 0,
  repinique: 0,
  cavaquinho: 5,
  tamborim: 2,
  ganza: 0,
  agogo: 3,
  cuica: 0
}], /* La bateria de la escola, sin cuerdas. El tempo lo eligió el usuario; el número de músicos es propio */
['Batucada', 120, 95, {
  surdo: 4,
  surdo2: 0,
  surdo3: 0,
  caixa: 4,
  repinique: 0,
  tamborim: 2,
  ganza: 0,
  agogo: 3,
  cuica: CUA,
  apito: 0,
  pratos: 0
}, {
  caixa: 5,
  tamborim: 5
}], ['Samba lento', 70, 35, {
  surdo: 0,
  tantan: 4,
  repique: 0,
  cavaquinho: 7,
  violao: 1,
  pandeiro: 1,
  ganza: 1,
  baixo: 0,
  pratos: 0,
  carrilhao: 0,
  triangulo: 0
}], /* El violão al frente y todo lo demás suave: la mezcla es idea del usuario. Tempo y volúmenes propios; sin swing, con fuente */
['Bossa nova', 66, 0, {
  violao: 6,
  pandeiro: 18,
  cabasa: 0,
  aro: 0,
  triangulo: 0,
  vibrafone: 0,
  olas: 0,
  semillas: 0,
  pratos: 0,
  baixo: 8
}, undefined, {
  violao: 1.7,
  pandeiro: .75,
  cabasa: .8,
  baixo: .65
}]];

/** El instrumento cuyo toque distingue mejor a cada ritmo: con él se dibujan los rayos y la gráfica de 16 golpes */
export const SENA: Record<string, string> = { Pagode: 'tantan', 'Partido alto': 'palmas', 'Roda de samba': 'tamborim', Baiano: 'agogo', 'Samba-enredo': 'tamborim', Batucada: 'repinique', 'Samba lento': 'tantan', 'Bossa nova': 'aro' };

/* Combinaciones para tocar con menos gente: qué instrumentos suenan, según los que trae el ritmo. La primera es la de fábrica */
export const COMBOS: [string, (delRitmo: string[]) => string[]][] = [
  ['Banda completa', r => r],
  ['Cuarteto', () => ['pandeiro', 'tantan', 'repique', 'cavaquinho']],
  ['Regional', () => ['pandeiro', 'cavaquinho', 'violao']],
  ['Percusión', r => r.filter(id => !D[id].ac)],
];

/** La Batucada va sin cuerdas: no hay con qué armar un cuarteto, así que no usa las combinaciones */
export const conCuerdas = (delRitmo: Record<string, number>): boolean => Object.keys(delRitmo).some(id => D[id].ac);

/** Toque con que entra un instrumento que el ritmo no trae. Elección propia: los toques de roda, que calzan con cualquiera */
export const INVITADO: Record<string, number> = { pandeiro: 2, tantan: 5 };

/* Canción: partes [tipo, compases]. Los modelos y el arreglo de cada parte son propios */
export const PN = ['Intro', 'Estrofa', 'Refrão', 'Instrumental', 'Batucada', 'Silencio', 'Final'];

export const PD = ['Los instrumentos entran de a poco.', 'Más suave y con menos adornos, para que se escuche la voz.', 'Toda la banda, fuerte.', 'Las cuerdas llevan la melodía y la cuíca se luce.', 'Solo la percusión.', 'La banda corta y alguien llama la vuelta.', 'Todos cierran juntos y la canción termina.'];

/** Estructuras típicas: [nombre, partes [tipo, compases]] */
export const MODELO: [string, [number, number][]][] = [['Pagode', [[0, 8], [1, 16], [2, 16], [3, 8], [1, 16], [2, 16], [6, 4]]], ['Partido alto', [[0, 4], [2, 8], [1, 8], [2, 8], [1, 8], [5, 2], [2, 8], [6, 4]]], ['Samba-enredo', [[4, 8], [1, 16], [2, 16], [1, 16], [5, 2], [2, 16], [6, 4]]]];

/** Estructura de cada ritmo, por su lugar en MODELO. Los que no están (y los ritmos propios) usan la de Pagode. Elección propia */
export const PARTES_DE: Record<string, number> = { 'Partido alto': 1, 'Baiano': 1, 'Samba-enredo': 2, 'Batucada': 2 };
export const partesDelRitmo = (nombre: string): [number, number][] => MODELO[PARTES_DE[nombre] ?? 0][1].map(([t, n]) => [t, n]);

/** Las partes siguen tal como vienen con un ritmo: nadie las editó */
export const sinEditar = (p: [number, number][]): boolean => MODELO.some(m => String(m[1]) === String(p));

/* Entrenar: id instrumento; q qué (toque, viradas, de todo); tu turnos; l vueltas por turno; a acompaña; b cambio de tempo; r cada cuántas rondas; mx tope */
export const ENT = {
  id: 'pandeiro',
  q: 0,
  tu: 0,
  l: 2,
  a: 1,
  b: 0,
  r: 4,
  mx: 120,
  es: 0,
  no: 4
};

export const preset = ([name, bpm, sw, on, grupo, suave]: Ritmo, old?: any): Ajustes => ({
  ver: 17,
  mt: old?.mt ?? 0,
  modo: old?.modo ?? 0,
  cu: old?.cu ?? 0,
  can: old?.can ?? {
    p: partesDelRitmo(name),
    rep: false
  },
  tema: old?.tema ?? 'jura',
  ent: old?.ent ?? {
    ...ENT
  },
  dif: old?.dif ?? 0,
  niv: old?.niv ?? 1,
  nm: old?.nm ?? 0,
  ac: old?.ac ?? 8,
  gr: old?.gr ?? 5,
  mez: old?.mez ?? 0,
  ag: old?.ag ?? 0,
  dis: old?.dis ?? 0,
  tono: old?.tono ?? 0,
  name,
  bpm,
  sw,
  vir: old?.vir ?? 0,
  t4: old?.t4 ?? ['repique', 'tantan', '', 'pandeiro'],
  tl: old?.tl ?? 1,
  gp: old?.gp ?? 0,
  gv: old?.gv ?? 80,
  es: old?.es ?? 0,
  si: old?.si ?? 0,
  ord: old?.ord ?? null,
  sel: old?.sel ?? null,
  i: Object.fromEntries(I.map(d => [d.id, {
    on: d.id in on,
    k: on[d.id] ?? d.k ?? 0,
    v: old?.i[d.id]?.v ?? d.v,
    p: old?.i[d.id]?.p ?? d.p ?? 0,
    ...(grupo?.[d.id] && { q: grupo[d.id] }),
    ...(suave?.[d.id] && { f: suave[d.id] }),
    c: old?.i[d.id]?.c ?? null,
    ...(d.ac && { va: old?.i[d.id]?.va ?? 1 }),
    z: NAILON(d.id) ? +(name === 'Pagode') : old?.i[d.id]?.z ?? d.z ?? 0
  }]))
});

/* Un estado guardado puede venir de cualquier versión: todo dato que falte o no exista se repone */
export const ENSAYA = ['pandeiro', 'tantan', 'repique', ...I.map(d => d.id).filter(id => VIR[id] && !D[id].ac && id !== 'pandeiro2')].filter((x, k, a) => a.indexOf(x) === k).concat('cavaquinho');

