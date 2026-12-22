/* Dos salidas:
   - vite build              -> dist/: la página para Vercel, con las muestras como archivos WAV aparte.
   - vite build --mode unico -> dist-unico/index.html: un solo archivo con todo adentro, para claude.ai o para abrir sin servidor. */
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { muestras } from './herramientas/muestras.ts';

/* claude.ai pone su propio ícono: la página única va sin los enlaces a los archivos de public/ */
const sinIconos: Plugin = {
  name: 'sin-iconos',
  transformIndexHtml: { order: 'pre', handler: html => html.replace(/<!-- iconos -->[\s\S]*?<!-- \/iconos -->\s*/, '') },
};

export default defineConfig(({ mode }) => {
  const unico = mode === 'unico';
  return {
    plugins: [muestras(unico), ...(unico ? [sinIconos, viteSingleFile()] : [])],
    publicDir: unico ? false : 'public',
    build: { outDir: unico ? 'dist-unico' : 'dist', target: 'es2022' },
    test: { environment: 'node', include: ['pruebas/**/*.test.ts'], testTimeout: 120000 },
  };
});
