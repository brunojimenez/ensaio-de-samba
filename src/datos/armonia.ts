
/** Tono de un tramo. o: semitonos desde el tono elegido; m: menor */
export interface Tonal {
  o: number;
  m: boolean;
}
/** Acorde: [semitonos desde el tono, tipo ('M', 'm', 7…), y a veces el tono de donde viene] */
export type Acorde = [number, string | number, Tonal?];
/** Secuencia de acordes: [nombre, vueltas (cada una con sus acordes), 1 si es menor] */
export type Secuencia = [string, Acorde[][], (1 | boolean)?];

export const SEC: Secuencia[] = [['Vuelta de samba', [[[0, 'M']], [[9, 7]], [[2, 'm']], [[7, 7]]]], ['Un solo acorde', [[[0, 'M']]]], ['Vuelta con II7', [[[0, 'M']], [[9, 7]], [[2, 7]], [[7, 7]]]], ['Camino al IV', [[[0, 'M']], [[0, 7]], [[5, 'M']], [[7, 7]]]], ['Vuelta con paso', [[[0, 'M']], [[4, 'h'], [9, 7]], [[2, 'm']], [[7, 7]]]], ['Larga con IV menor', [[[0, 'M']], [[7, 7]], [[0, 'M']], [[0, 7]], [[5, 'M']], [[5, 'm']], [[0, 'M'], [9, 7]], [[2, 'm'], [7, 7]]]], ['Larga con paseo', [[[0, 'M']], [[9, 7]], [[2, 'm']], [[11, 7]], [[4, 'm']], [[0, 7]], [[5, 'M']], [[2, 7]], [[7, 7]], [[4, 7]], [[9, 'm']], [[7, 7]]]], ['Menor', [[[0, 'm']], [[7, 7]], [[0, 'm']], [[0, 7]], [[5, 'm']], [[10, 7]], [[3, 'M']], [[2, 7], [7, 7]]], 1]];

SEC.push(['Va cambiando', [0, 3, 4, 2].flatMap(x => SEC[x][1])]);

export const NOTAS = 'C C# D Eb E F F# G Ab A Bb B'.split(' ');

export const ENES = ['Do', 'Do#', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa#', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];

export const PTBR = ['Dó', 'Dó#', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá#', 'Sol', 'Lá♭', 'Lá', 'Si♭', 'Si'];

/* Dónde está cada acorde grabado del cavaquinho y qué nota aguda se le oye (MIDI, medida en todas sus tomas), y notas sueltas grabadas de cada instrumento */
export const RASGUEO: Record<string, [string, number, number][]> = {
  M: [['D', 0, 69], ['Eb', 1, 79], ['G', 5, 74]],
  7: [['B7', 9, 75], ['A7', 7, 73], ['D7', 0, 81]],
  m: [['Em', 2, 79], ['Am', 7, 76]]
};

export const CUERDA: Record<string, number[]> = {
  cavaquinho: [62, 64, 66, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86],
  banjo: [59, 62, 64, 76, 77],
  violao: [41, 45, 48, 52, 55, 59, 62],
  baixo: [34, 36, 40, 42, 45],
  vibrafone: [67, 71, 74, 81]
};

export const COMP = [2, 4, 8, 16, 24, 32];

