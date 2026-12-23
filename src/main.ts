/* Entrada: estilos, muestras y arranque de la app */
import './estilos.css';
import { cargar } from './audio/muestras';
import { arrancar } from './app';
import { ponApariencia } from './apariencia';

/* antes de las muestras, que tardan: así la página no parte con otro color ni en otro lugar */
ponApariencia();

cargar().then(arrancar, e => {
  console.error(e);
  const p = document.getElementById('cuI');
  document.body.classList.add('falla');
  if (p) p.textContent = 'No se pudieron cargar los sonidos. Recarga la página.';
});
