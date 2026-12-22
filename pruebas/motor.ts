/* Arma el motor para las pruebas: corre en Node, sin audio ni pantalla.
   Junta todo lo que exportan los módulos y prepara el estado como lo hace la página al cargar. */
import type { Ajustes } from '../src/ajustes';
import { $m } from '../src/motor/memoria';
import './entorno';
import { $s } from '../src/estado';
import { planVuelta } from '../src/motor/arreglador';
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
import * as acciones from '../src/acciones';

guardado.montar_Idiomas();
vuelta.montar_Viradas();
armonia.montar_Armonia();
cancion.montar_Cancion();
programador.montar_Entrenar();

const todo = { ...util, ...instrumentos, ...armoniaD, ...ritmos, ...textos, ...guardado, ...patrones, ...armonia, ...banda, ...cancion, ...entrenar, ...vuelta, ...programador, LEV: acciones.LEV };

export const X = {
  ...todo,
  $m,
  $s,
  limpia() { todo.CAC.clear(); },
  set: (s: Ajustes) => { $s.S = s },
  get: () => $s.S,
  run() {
    planVuelta();
    const ch = [];
    for (let x = 0; x < 16; x += 4) ch.push(armonia.acordeEn($m.ciclo - 1, x));
    return { V: $m.V, F: $m.F, E: $m.E, parte: $m.parte, golpe: $m.golpe, parada: $m.parada, corte: $m.corte, fuera: $m.fuera, NV: $m.NV, c: $m.ciclo - 1, bpm: $s.S.bpm, ch };
  },
  reset() {
    $m.ciclo = $m.cadena = 0; $m.V = null; $m.E = null; $m.F = {}; $m.ultimo = null; $m.parada = false;
    $m.fuera = new Set(); $m.base = new Set(); todo.CAC.clear();
  },
};
