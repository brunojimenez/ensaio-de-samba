/* Acciones: cada cambio deja el estado como corresponde y avisa a la pantalla una sola vez. */
import { beforeEach, expect, test } from 'vitest';
import { X } from './motor';
import { modoDe } from '../src/motor/modos';
import * as A from '../src/acciones';
import { $s } from '../src/estado';
import { $m } from '../src/motor/memoria';

let avisos = 0;
A.alCambiar(() => { avisos++; });
beforeEach(() => {
  X.set(X.ajusta(X.preset(X.PRE[0])));
  $s.solo = null; $s.bpm0 = null; $s.mine = []; avisos = 0;
});

test('el tempo queda entre 50 y 160', () => {
  A.ponBpm(20); expect($s.S.bpm).toBe(50);
  A.ponBpm(999); expect($s.S.bpm).toBe(160);
  A.ponBpm(91.4); expect($s.S.bpm).toBe(91);
  expect(avisos).toBe(3);
});

test('Simple y Levada louca fijan sus opciones; Avanzado las deja', () => {
  A.ponNivel(0); expect($s.S).toMatchObject({ niv: 0, vir: 0, es: 0, si: 0, dif: 0, mt: 0, ac: 0 });
  A.ponNivel(1); expect($s.S).toMatchObject({ niv: 1, vir: 4, es: 2, si: 1, dif: 3 });
  A.ponNivel(2); expect($s.S).toMatchObject({ niv: 2, vir: 4, es: 2, si: 1, dif: 3 });
  $m.fuera = new Set(['caixa']); A.ponEntradas(0); expect($m.fuera.size).toBe(0);
});

test('Entrenar: elegir otro instrumento cambia la práctica', () => {
  A.ponModo(2); expect($s.S.sel).toBe($s.S.ent.id);
  for (const id of X.ENSAYA) {
    A.entrenaCon(id);
    expect($s.S.ent.id).toBe(id); expect($s.S.sel).toBe(id);
    expect(X.pat(id)).toMatch(/[^.]/);
  }
});

test('un cuadro recorre los golpes, vuelve al silencio y deja Mi toque', () => {
  const n = X.D.surdo.s.length + 1, antes = X.pat('surdo');
  for (let k = 0; k < n; k++) A.giraPaso('surdo', 3);
  expect($s.S.i.surdo.k).toBe(-1);
  expect(X.pat('surdo')).toBe(antes);
});

test('Todos, Ninguno y Banda completa', () => {
  const on = () => X.I.filter(d => $s.S.i[d.id].on).map(d => d.id), ritmo = on();
  A.suenanTodos(); expect(on().length).toBe(X.I.length);
  A.suenaNinguno(); expect(on()).toEqual([]);
  A.ponCombo(0); expect(on()).toEqual(ritmo);
});

test('las combinaciones se marcan solas, siguen al cambiar de ritmo y se desmarcan al mover un instrumento', () => {
  const on = () => X.I.filter(d => $s.S.i[d.id].on).map(d => d.id).sort();
  expect(A.comboActual()).toBe(0);
  for (let c = 0; c < X.COMBOS.length; c++) {
    A.eligePreset(0); A.ponCombo(c); expect(A.comboActual()).toBe(c);
    for (let r = X.PRE.length; r--;) {
      if (!X.conCuerdas(X.PRE[r][3])) continue;
      A.eligePreset(r);
      expect(on()).toEqual([...X.COMBOS[c][1](Object.keys(X.PRE[r][3]))].sort());
      expect(A.comboActual()).toBe(c);
      for (const id of on()) expect(X.pat(id), X.PRE[r][0] + ' ' + id).toMatch(/\S/);
    }
  }
  A.ponCombo(1); A.alterna('ganza'); expect(A.comboActual()).toBe(-1);
  A.ponInstrumento('pandeiro', { on: false, k: 7 }); A.eligePreset(4);
  expect(on()).toEqual(Object.keys(X.PRE[4][3]).sort());
});

test('en Samba-enredo el cuarteto entra con toques de roda, y respeta el que eligió el usuario', () => {
  A.eligePreset(4); A.ponCombo(1);
  expect([$s.S.i.pandeiro.k, $s.S.i.tantan.k]).toEqual([2, 5]);
  A.ponCombo(0); A.ponInstrumento('pandeiro', { k: 7 }); A.ponCombo(1);
  expect($s.S.i.pandeiro.k).toBe(7);
});

test('en el cuarteto no descansa nadie, ni con entradas y salidas libres', () => {
  A.ponCombo(1); A.ponNivel(1); X.reset();
  for (let c = 0; c < 200; c++) { X.run(); expect($m.base.size).toBe(0); }
});

test('Canción: agregar entra antes del Final, mover y quitar', () => {
  A.ponPartes([[1, 8], [2, 8], [6, 4]]);
  A.agregaParte(3); expect($s.S.can.p.map(p => p[0])).toEqual([1, 2, 3, 6]);
  A.mueveParte(0, 1); expect($s.S.can.p.map(p => p[0])).toEqual([2, 1, 3, 6]);
  A.mueveParte(1, 0); expect($s.S.can.p.map(p => p[0])).toEqual([2, 3, 6]);
  A.largoParte(0, 16); expect($s.S.can.p[0]).toEqual([2, 16]);
  A.ponPartes(X.MODELO[0][1]); A.largoParte(0, 32); expect(X.MODELO[0][1][0][1]).not.toBe(32);
});

test('presets: guardar, elegir y borrar; el modo no cambia con el preset', () => {
  A.ponBpm(77); A.guardaPreset('mío'); expect($s.mine.length).toBe(1);
  A.ponModo(1); A.eligePreset(1); expect($s.S).toMatchObject({ name: X.PRE[1][0], modo: 1 });
  A.eligePreset(X.PRE.length); expect($s.S).toMatchObject({ name: 'mío', bpm: 77, modo: 1 });
  A.borraPreset(); expect($s.mine).toEqual([]);
  expect(A.esDeFabrica('Pagode')).toBe(true);
});

test('la mezcla no cambia con el ritmo, y un valor dañado vuelve a Estudio', () => {
  expect($s.S.mez).toBe(0);
  A.ponAjuste('mez', 2); A.eligePreset(1); expect($s.S.mez).toBe(2);
  $s.mine = [X.ajusta({ ...X.preset(X.PRE[0]), name: 'Mío', mez: 0 })];
  A.eligePreset(X.PRE.length); expect($s.S.mez).toBe(2);
  expect(X.ajusta({ ...X.preset(X.PRE[0]), mez: 7 }).mez).toBe(0);
  expect(X.ajusta({ ...X.preset(X.PRE[0]), mez: undefined }).mez).toBe(0);
});

test('Restablecer vuelve a los ajustes del ritmo y no toca la mezcla ni los instrumentos', () => {
  A.eligePreset(1);
  Object.assign($s.S, { gp: 3, sw: 9, gv: 20, gr: 11, ag: 4, mez: 2, dis: 2 }); $s.S.i.surdo.v = 61;
  A.ajustesDeFabrica();
  expect($s.S).toMatchObject({ gp: 0, sw: X.PRE[1][2], gv: 80, gr: 5, ag: 0, mez: 2, dis: 2 });
  expect($s.S.i.surdo.v).toBe(61);
});

test('el dispositivo no cambia con el ritmo, los agudos tampoco, y un valor dañado vuelve al de fábrica', () => {
  A.ponAjuste('dis', 2); A.ponAjuste('ag', 3); A.eligePreset(1);
  expect($s.S).toMatchObject({ dis: 2, ag: 3 });
  const p = X.preset(X.PRE[0]);
  expect(X.ajusta({ ...p, dis: 9, ag: 40 })).toMatchObject({ dis: 0, ag: 0 });
  expect(X.ajusta({ ...p, dis: undefined, ag: undefined })).toMatchObject({ dis: 0, ag: 0 });
});

test('el ritmo trae sus partes, salvo que el usuario las haya cambiado', () => {
  const ritmo = (n: string) => A.eligePreset(X.PRE.findIndex(p => p[0] === n)), abre = () => $s.S.can.p[0].join();
  $s.S = X.ajusta(X.preset(X.PRE[0])); A.ponModo(1);
  ritmo('Partido alto'); expect($s.S.can.p).toEqual(X.MODELO[1][1]);
  ritmo('Batucada'); expect($s.S.can.p).toEqual(X.MODELO[2][1]);
  ritmo('Samba lento'); expect($s.S.can.p).toEqual(X.MODELO[0][1]);
  A.largoParte(0, 32); ritmo('Batucada'); expect(abre()).toBe('0,32');
  A.partesDeFabrica(); expect($s.S.can.p).toEqual(X.MODELO[2][1]);
  /* editar no ensucia la estructura de fábrica */
  A.largoParte(0, 32); expect(X.MODELO[2][1][0][1]).toBe(8);
  /* ajustes guardados de antes: al entrar a Música, las partes sin editar pasan a las del ritmo */
  A.ponModo(0); A.ponPartes(X.MODELO[0][1]); A.ponModo(1); expect($s.S.can.p).toEqual(X.MODELO[2][1]);
});

test('Música: Simple fija viradas y acordes, y lo del usuario vuelve con Avanzado o al salir', () => {
  const v = () => [$s.S.vir, $s.S.mt, $s.S.ac], mio = [1, 2, 3], simple = [2, 0, 8];
  $s.S = X.ajusta(X.preset(X.PRE[0])); A.ponNivel(2);
  Object.assign($s.S, { vir: 1, mt: 2, ac: 3, tono: -2 });
  A.ponModo(1); expect(v()).toEqual(simple); expect($s.S.tono).toBe(-2);
  A.eligePreset(1); expect(v()).toEqual(simple);
  $s.S = X.ajusta(JSON.parse(JSON.stringify($s.S))); // recargar la página
  A.ponNivelMusica(1); expect(v()).toEqual(mio);
  A.ponNivelMusica(0); expect(v()).toEqual(simple);
  /* Canciones comparte el selector, y en Simple toca una vez */
  A.ponModo(3); expect(v()).toEqual(simple); $s.S.can.rep = true; expect(modoDe($s.S).cancion($s.S)!.rep).toBe(false);
  A.ponNivelMusica(1); expect(v()).toEqual(mio); expect(modoDe($s.S).cancion($s.S)!.rep).toBe(true); A.ponNivelMusica(0);
  A.ponModo(1); expect(v()).toEqual(simple); A.ponModo(0); expect(v()).toEqual(mio); expect($s.S.guar).toBeUndefined();
  /* ajustes de antes, guardados en Música: nada cambia y quedan a la vista */
  const viejo: any = X.ajusta({ ...$s.S, modo: 1, nm: undefined, guar: undefined });
  expect([viejo.nm, viejo.vir, viejo.mt, viejo.ac]).toEqual([1, ...mio]);
});
