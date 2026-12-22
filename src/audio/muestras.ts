/* Golpes grabados: audio PCM mono, 16 bits, 44100 Hz, por nombre (instrumento_golpe).
   cargar() los deja en MUESTRAS antes de arrancar la app. */
import { INCRUSTADAS, NOMBRES } from 'virtual:muestras';

export const MUESTRAS: Record<string, Int16Array> = {};

function desdeBase64(b64: string): Int16Array {
  const r = atob(b64), o = new Int16Array(r.length >> 1);
  for (let i = 0; i < o.length; i++) o[i] = r.charCodeAt(2 * i) | r.charCodeAt(2 * i + 1) << 8;
  return o;
}

/** Busca el bloque "data" de un WAV y lo devuelve como muestras de 16 bits. */
export function pcmDeWav(buf: ArrayBuffer): Int16Array {
  const v = new DataView(buf), tag = (i: number) => String.fromCharCode(v.getUint8(i), v.getUint8(i + 1), v.getUint8(i + 2), v.getUint8(i + 3));
  let i = 12;
  while (i + 8 <= buf.byteLength) {
    const n = v.getUint32(i + 4, true);
    if (tag(i) === 'data') return new Int16Array(buf.slice(i + 8, i + 8 + n));
    i += 8 + n + (n & 1);
  }
  throw new Error('WAV sin bloque data');
}

export async function cargar(base = import.meta.env.BASE_URL + 'muestras/'): Promise<void> {
  if (INCRUSTADAS) {
    for (const [k, b64] of Object.entries(INCRUSTADAS as Record<string, string>)) MUESTRAS[k] = desdeBase64(b64);
    return;
  }
  const baja = (l: string[]) => Promise.all(l.map(async k => {
    const r = await fetch(base + k + '.wav');
    if (!r.ok) throw new Error(`No se pudo bajar la muestra ${k}: ${r.status}`);
    MUESTRAS[k] = pcmDeWav(await r.arrayBuffer());
  }));
  /* Las tomas extra (nombre.2, .3…) llegan después: la app parte sin esperarlas */
  const extra = (k: string) => /\.\d$/.test(k);
  await baja(NOMBRES.filter(k => !extra(k)));
  baja(NOMBRES.filter(extra)).catch(e => console.warn('Faltan tomas extra', e));
}
