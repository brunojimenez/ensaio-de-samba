/* Arma el motor para las pruebas: corre en Node, sin audio ni pantalla.
   Junta todo lo que exportan los módulos y prepara el estado como lo hace la página al cargar. */
// @ts-nocheck
import './entorno';
import { $s } from '../src/estado';
import * as util from '../src/util';
import * as instrumentos from '../src/datos/instrumentos';
import * as armoniaD from '../src/datos/armonia';
import * as ritmos from '../src/datos/ritmos';
import * as textos from '../src/i18n/textos';
import * as guardado from '../src/guardado';
import * as patrones from '../src/motor/patrones';
import * as armonia from '../src/motor/armonia';
import * as banda from '../src/motor/banda';
import * as cancion from '../src/motor/cancion';
import * as entrenar from '../src/motor/entrenar';
import * as vuelta from '../src/motor/vuelta';
import * as programador from '../src/audio/programador';
import * as controles from '../src/ui/controles';

guardado.montar_Idiomas();
vuelta.montar_Viradas();
armonia.montar_Armonia?.();
cancion.montar_Cancion?.();
programador.montar_Entrenar();

const todo = Object.assign({}, util, instrumentos, armoniaD, ritmos, textos, guardado, patrones, armonia, banda, cancion, entrenar, vuelta, programador, { LEV: controles.LEV });

export const X: any = {
  ...todo,
  $s,
  limpia() { todo.CAC.clear() },
  set: (s: any) => { $s.S = s },
  get: () => $s.S,
  run() {
    vuelta.turno();
    const ch = [];
    for (let x = 0; x < 16; x += 4) ch.push(armonia.acordeEn($s.ciclo - 1, x));
    return { V: $s.V, F: $s.F, E: $s.E, parte: $s.parte, golpe: $s.golpe, parada: $s.parada, corte: $s.corte, fuera: $s.fuera, NV: $s.NV, c: $s.ciclo - 1, bpm: $s.S.bpm, ch };
  },
  reset() {
    $s.ciclo = $s.cadena = 0; $s.V = null; $s.E = null; $s.F = {}; $s.ultimo = null; $s.parada = false;
    $s.fuera = new Set(); $s.base = new Set(); todo.CAC.clear();
  },
};
