/* Arranque: corre el montaje de cada sección en el mismo orden que tenía el script original */
import { montar_Idiomas } from './guardado';
import { montar_Audio, preparaColas } from './audio/sonido';
import { montar_Viradas } from './motor/vuelta';
import { montar_Armonia } from './motor/armonia';
import { montar_Cancion } from './motor/cancion';
import { montar_Entrenar } from './audio/programador';
import { montar_Interfaz } from './ui/panel';
import { montar_Fichas } from './ui/fichas';
import { montar_Niveles } from './ui/niveles';
import { montar_Modos } from './ui/modos';
import { montar_Grabar } from './ui/grabar';
import { montar_Tocar } from './ui/tocar';
import { montar_Cambio } from './ui/controles';

export function arrancar(): void {
  montar_Idiomas();
  montar_Audio();
  montar_Viradas();
  montar_Armonia();
  montar_Cancion();
  montar_Entrenar();
  montar_Tocar();
  montar_Interfaz();
  montar_Niveles();
  montar_Fichas();
  montar_Modos();
  montar_Grabar();
  montar_Cambio();
  preparaColas();
}
