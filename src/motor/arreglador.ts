/* Arreglador: la única entrada del motor. Cada vuelta, el modo arma lo que suena y el programador lo toca.
   El plan es una vista de solo lectura de la memoria del motor: si la pantalla cambia algo a media vuelta
   (prender un instrumento, cambiar «Entradas y salidas»), el programador lo ve al tiro. */
import { $m, type PlanVuelta } from './memoria';
import { modoDe } from './modos';
import { VZ } from './armonia';
import { $s } from '../estado';

/** Arma la vuelta que sigue según el modo actual y devuelve el plan. */
export function planVuelta(): Readonly<PlanVuelta> {
  modoDe($s.S).vuelta();
  return $m;
}

/** Deja el motor como al apretar Tocar. */
export function reiniciaMotor(): void {
  $m.ciclo = $m.cadena = 0;
  $m.V = null;
  $m.F = {};
  VZ.alto = 0;
  $m.parada = false;
  $m.final = null;
  $m.fuera = $m.base = new Set();
  $m.destaca = null;
  $m.brillo = 0;
  $m.espera = 2;
  $m.pausa = { pratos: 0, carrilhao: 2, triangulo: 1, vibrafone: 1, olas: 0, semillas: 0, sube: 0 };
}
