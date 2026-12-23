/* Cómo se ve la app: cuánto muestra (nivel), con qué vista de instrumentos y de qué color.
   Es del navegador, no del ritmo: por eso no va en Ajustes ni en los presets. */
import { load, store } from './guardado';

export const VISTAS = ['fichas', 'puntos', 'rueda', 'completa'] as const;
export type Vista = typeof VISTAS[number];

/** Fondo de cada color: el mismo valor de --bg en estilos.css, para la barra del navegador del teléfono */
export const COLORES = { verde: '#0c1613', grafito: '#131315', azul: '#0c1322', uva: '#190f20', cafe: '#1a120d' };
export type Color = keyof typeof COLORES;

export interface Apariencia {
  /** 1 Ritmo, 2 Instrumentos, 3 Estudio, Entrenar, Música y Canciones */
  nivel: 1 | 2 | 3;
  /** Vista de los instrumentos en el nivel 3. En el 2 siempre son fichas */
  vista: Vista;
  color: Color;
}

const CLAVE = 'rodaVista';

/** Lo guardado puede venir de otra versión o a medias: lo que no sirve vuelve a lo de fábrica */
export const reparaApariencia = (a: any): Apariencia => ({
  nivel: [1, 2, 3].includes(a?.nivel) ? a.nivel : 1,
  vista: VISTAS.includes(a?.vista) ? a.vista : 'fichas',
  color: Object.hasOwn(COLORES, a?.color ?? '') ? a.color : 'verde',
});

export const apariencia = reparaApariencia(load(CLAVE));

export function ponApariencia(a: Partial<Apariencia> = {}): void {
  Object.assign(apariencia, a);
  store(CLAVE, apariencia);
  document.body.dataset.nivel = String(apariencia.nivel);
  document.body.dataset.color = apariencia.color;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', COLORES[apariencia.color]);
}
