/* Plugin de Vite para las muestras de muestras/*.wav (mono, 16 bits, 44100 Hz).
   Da el módulo virtual "virtual:muestras":
   - normal: la lista de nombres; la página descarga cada WAV desde /muestras/ y los WAV se copian a dist/muestras/.
   - único: el audio de cada WAV va adentro, en base64, como estaba antes en index.html. */
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const ID = 'virtual:muestras', RID = '\0' + ID;
const DIR = path.resolve(import.meta.dirname, '../muestras');

/** Devuelve el bloque de datos PCM de un WAV y revisa el formato. */
export function pcmDeWav(buf: Buffer, nombre: string): Buffer {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') throw new Error(`${nombre}: no es WAV`);
  let i = 12, fmt: Buffer | null = null;
  while (i + 8 <= buf.length) {
    const id = buf.toString('ascii', i, i + 4), n = buf.readUInt32LE(i + 4), cuerpo = buf.subarray(i + 8, i + 8 + n);
    if (id === 'fmt ') fmt = cuerpo;
    if (id === 'data') {
      if (!fmt || fmt.readUInt16LE(2) !== 1 || fmt.readUInt32LE(4) !== 44100 || fmt.readUInt16LE(14) !== 16) throw new Error(`${nombre}: tiene que ser mono, 16 bits y 44100 Hz`);
      return cuerpo;
    }
    i += 8 + n + (n & 1);
  }
  throw new Error(`${nombre}: sin bloque data`);
}

const archivos = () => fs.readdirSync(DIR).filter(f => f.endsWith('.wav')).sort();

export function muestras(unico: boolean): Plugin {
  return {
    name: 'muestras',
    resolveId: id => (id === ID ? RID : null),
    load(id) {
      if (id !== RID) return null;
      /* La página única va sin las tomas extra (nombre.2.wav…), que pesan varios MB. Las del surdo, el ganzá, la caixa y el agogô sí van: son las que más se repiten */
      const fs_ = archivos().filter(f => !unico || !/\.\d\.wav$/.test(f) || /^(surdo2|ganza2|caixa2|agogo2)_/.test(f));
      for (const f of fs_) this.addWatchFile(path.join(DIR, f));
      if (unico) {
        const datos = Object.fromEntries(fs_.map(f => [f.slice(0, -4), pcmDeWav(fs.readFileSync(path.join(DIR, f)), f).toString('base64')]));
        return `export const INCRUSTADAS = ${JSON.stringify(datos)};\nexport const NOMBRES = Object.keys(INCRUSTADAS);`;
      }
      return `export const INCRUSTADAS = null;\nexport const NOMBRES = ${JSON.stringify(fs_.map(f => f.slice(0, -4)))};`;
    },
    configureServer(server) {
      /* Si llegan o se van sonidos con el servidor andando (al cambiar de rama, por ejemplo), la lista guardada queda vieja y Tocar falla */
      let espera: ReturnType<typeof setTimeout>;
      const relee = (f: string) => {
        if (path.dirname(path.resolve(f)) !== DIR || !f.endsWith('.wav')) return;
        clearTimeout(espera);
        espera = setTimeout(() => {
          const m = server.moduleGraph.getModuleById(RID);
          if (m) server.moduleGraph.invalidateModule(m);
          server.ws.send({ type: 'full-reload' });
        }, 300);
      };
      server.watcher.on('add', relee).on('unlink', relee);
      server.middlewares.use('/muestras', (req, res, next) => {
        const f = path.join(DIR, path.basename(decodeURIComponent((req.url || '').split('?')[0])));
        if (!f.endsWith('.wav') || !fs.existsSync(f)) return next();
        res.setHeader('Content-Type', 'audio/wav');
        fs.createReadStream(f).pipe(res);
      });
    },
    generateBundle() {
      if (unico) return;
      for (const f of archivos()) this.emitFile({ type: 'asset', fileName: 'muestras/' + f, source: fs.readFileSync(path.join(DIR, f)) });
    },
  };
}
