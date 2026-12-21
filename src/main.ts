/* Entrada: estilos, muestras y arranque de la app */
import './estilos.css';
import { cargar } from './audio/muestras';
import { arrancar } from './app';

cargar().then(arrancar, e => {
  console.error(e);
  const p = document.getElementById('cuI');
  if (p) p.textContent = 'No se pudieron cargar los sonidos. Recarga la página.';
});
