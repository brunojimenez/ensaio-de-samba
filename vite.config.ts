/* Dos salidas:
   - vite build              -> dist/: la página para Vercel, con las muestras como archivos WAV aparte.
   - vite build --mode unico -> dist-unico/index.html: un solo archivo con todo adentro, para claude.ai o para abrir sin servidor. */
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { muestras } from './herramientas/muestras.ts';

export default defineConfig(({ mode }) => {
  const unico = mode === 'unico';
  return {
    plugins: [muestras(unico), ...(unico ? [viteSingleFile()] : [])],
    build: { outDir: unico ? 'dist-unico' : 'dist', target: 'es2022' },
    test: { environment: 'node', include: ['pruebas/**/*.test.ts'], testTimeout: 120000 },
  };
});
