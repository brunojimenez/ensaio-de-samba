import { $s } from '../estado';
import { lamejs } from './lame';
import { toggle } from './programador';
import { init } from './sonido';
import { tr } from '../i18n/traducir';
import { DE } from '../ui/modos';
import { $ } from '../util';

export const graT = (s: string, ...a: unknown[]) => {
  $('grab').hidden = !s;
  $('grabT').textContent = s ? tr(s, ...a) : '';
};

export const listo = (v: boolean) => {
  $('baja').hidden = $('bota').hidden = !v;
};

export function botonRec(s: number | null) {
  const b = $('rec');
  b.classList.toggle('va', s != null);
  b.setAttribute('aria-label', tr(s != null ? 'Dejar de grabar' : 'Grabar'));
  $('recT').textContent = s != null ? DE(s) : tr('Grabar');
}

export async function aMp3(b: Blob) {
  $<HTMLButtonElement>('rec').disabled = true;
  listo(false);
  graT('Preparando el MP3… {0} %', 0);
  try {
    const a = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await b.arrayBuffer()),
      k = new (lamejs as any).Mp3Encoder(2, 44100, 192),
      o: BlobPart[] = [],
      N = 1152 * 16,
      L = a.getChannelData(0),
      R = a.getChannelData(a.numberOfChannels > 1 ? 1 : 0),
      q = (x: Float32Array) => {
        const y = new Int16Array(x.length);
        for (let i = 0; i < x.length; i++) y[i] = Math.max(-1, Math.min(1, x[i])) * 32767;
        return y;
      };
    for (let i = 0, t = performance.now(); i < L.length; i += N) {
      const m = k.encodeBuffer(q(L.subarray(i, i + N)), q(R.subarray(i, i + N)));
      if (m.length) o.push(m);
      if (performance.now() - t > 12) {
        graT('Preparando el MP3… {0} %', Math.round(100 * i / L.length));
        await new Promise(r => setTimeout(r));
        t = performance.now();
      }
    }
    o.push(k.flush());
    $s.mp3 = new Blob(o, {
      type: 'audio/mpeg'
    });
    $s.dura = DE(a.duration);
    graT('Grabación lista: {0}', $s.dura);
    listo(true);
  } catch (e) {
    console.error(e);
    graT('No se pudo preparar la grabación.');
  }
  $<HTMLButtonElement>('rec').disabled = false;
}

export function montar_Grabar() {
  /* ---------- Grabar: MediaRecorder guarda lo que sale por los parlantes y lamejs lo pasa a MP3 ---------- */
  $s.rec = null;
  $s.dst = undefined;
  $s.mp3 = null;
  $s.recI = undefined;
  $s.baja0 = null;
  Promise.resolve(window.claude?.use?.('downloads')).then(d => $s.baja0 = d || null, () => {});
  if (!window.MediaRecorder) $('rec').hidden = true;
  $('rec').onclick = () => {
    if ($s.rec) {
      $s.rec.stop();
      return;
    }
    init();
    $s.C.resume();
    if (!$s.dst) {
      $s.dst = $s.C.createMediaStreamDestination();
      $s.lim.connect($s.dst);
    }
    const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)),
      z: Blob[] = [],
      t0 = performance.now();
    try {
      $s.rec = new MediaRecorder($s.dst.stream, {
        ...(tipo && {
          mimeType: tipo
        }),
        audioBitsPerSecond: 192000
      });
    } catch {
      $s.rec = null;
      graT('No se pudo preparar la grabación.');
      listo(false);
      return;
    }
    $s.mp3 = null;
    graT('');
    $s.rec.ondataavailable = (e: BlobEvent) => e.data.size && z.push(e.data);
    $s.rec.onstop = () => {
      clearInterval($s.recI);
      $s.rec = null;
      botonRec(null);
      aMp3(new Blob(z, {
        type: tipo
      }));
    };
    $s.rec.start(1000);
    botonRec(0);
    $s.recI = setInterval(() => botonRec((performance.now() - t0) / 1000), 500);
    if (!$s.playing) toggle();
  };
  $s.dura = '';
  $('baja').onclick = async () => {
    if (!$s.mp3) return;
    const d = new Date(),
      f = (x: number) => String(x).padStart(2, '0'),
      filename = `ensaio-de-samba-${d.getFullYear()}-${f(d.getMonth() + 1)}-${f(d.getDate())}-${f(d.getHours())}${f(d.getMinutes())}.mp3`,
      no = 'Aquí no se puede guardar. Abre la página en claude.ai desde un computador.';
    if ($s.baja0) try {
      await $s.baja0.save({
        filename,
        data: $s.mp3
      });
      graT('Guardado.');
    } catch (e) {
      graT(['declined', 'rate_limited'].includes((e as { code: string } | undefined)?.code!) ? 'No se guardó. Puedes intentarlo otra vez.' : no);
    } else if (!window.claude) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL($s.mp3);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 9000);
      graT('Guardado.');
    } else graT(no);
  };
  $('bota').onclick = () => {
    $s.mp3 = null;
    graT('');
  };
  /* ---------- Cambio de idioma: guarda el texto en español de cada nodo fijo y lo vuelve a escribir ---------- */
}

