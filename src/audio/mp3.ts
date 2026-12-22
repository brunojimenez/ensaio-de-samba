/* Pasa una grabación del navegador a MP3 con lamejs, sin congelar la página */
import { lamejs } from './lame';

const enteros = (x: Float32Array): Int16Array => {
  const y = new Int16Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = Math.max(-1, Math.min(1, x[i])) * 32767;
  return y;
};

/** avance recibe el porcentaje, de 0 a 100 */
export async function aMp3(b: Blob, avance: (p: number) => void): Promise<{ mp3: Blob; segundos: number }> {
  const a = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await b.arrayBuffer()),
    k = new (lamejs as any).Mp3Encoder(2, 44100, 192),
    o: BlobPart[] = [],
    N = 1152 * 16,
    L = a.getChannelData(0),
    R = a.getChannelData(a.numberOfChannels > 1 ? 1 : 0);
  for (let i = 0, t = performance.now(); i < L.length; i += N) {
    const m = k.encodeBuffer(enteros(L.subarray(i, i + N)), enteros(R.subarray(i, i + N)));
    if (m.length) o.push(m);
    if (performance.now() - t > 12) {
      avance(Math.round(100 * i / L.length));
      await new Promise(r => setTimeout(r));
      t = performance.now();
    }
  }
  o.push(k.flush());
  return { mp3: new Blob(o, { type: 'audio/mpeg' }), segundos: a.duration };
}
