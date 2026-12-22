import { $s } from '../estado';
import { MUESTRAS } from './muestras';
import { CUERDA } from '../datos/armonia';
import type { Acorde } from '../datos/armonia';
import { D, I, NIV, PAN, TIPO } from '../datos/instrumentos';
import type { Detalle, ParteSonido } from '../datos/instrumentos';
import { VZ, acordeEn, bajo, cerca, dedos, delAcorde, grado, rasgueo } from '../motor/armonia';
import { audible } from '../motor/patrones';
import { mod } from '../util';

export function render(parts: ParteSonido[]): AudioBuffer {
  const sr = $s.C.sampleRate,
    T = 2 * Math.PI,
    dur = Math.min(2, Math.max(...parts.map(p => p[0] === 'n' ? p[3] : p[2])) * 6 + .02),
    n = dur * sr | 0,
    o = new Float32Array(n);
  for (const p of parts) {
    const [k, f, a, b, c] = p as [string, number, number, number, number];
    if (k === 't') {
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        ph += T * f * (1 + c * Math.exp(-t / .018)) / sr;
        o[i] += Math.sin(ph) * b * Math.exp(-t / a);
      }
    } else if (k === 'm') {
      const F = [5230, 6170, 7410, 8290, 9630, 11200].map(x => [x, Math.random() * T]);
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        let s = 0;
        for (const [x, h] of F) s += Math.sin(T * x * t + h);
        o[i] += s / 6 * b * Math.exp(-t / a);
      }
    } else if (k === 'q') {
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          u = Math.min(1, t / a);
        ph += T * (f + (c - f) * u) / sr;
        const e = Math.min(1, t / .012) * (t < a ? 1 : Math.exp(-(t - a) / .02));
        o[i] += (Math.sin(ph) + .5 * Math.sin(2 * ph) + .3 * Math.sin(3 * ph)) * e * b;
      }
    } else {
      const q = k === 'n' ? a : .7,
        w = T * Math.min(f, sr * .45) / sr,
        al = Math.sin(w) / (2 * q),
        A = 1 + al,
        cs = -2 * Math.cos(w);
      let x1 = 0,
        x2 = 0,
        y1 = 0,
        y2 = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          x = Math.random() * 2 - 1,
          y = (al * x - al * x2 - cs * y1 - (1 - al) * y2) / A;
        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        o[i] += k === 'n' ? y * c * 2 * Math.exp(-t / b) : y * b * (t < a ? Math.pow(1 - t * c % 1, 2) : 0);
      }
    }
  }
  let m = 0;
  for (const x of o) m = Math.max(m, Math.abs(x));
  for (let i = 0; i < n; i++) o[i] = o[i] / m * Math.min(1, i / 24, (n - i) / 200);
  const buf = $s.C.createBuffer(1, n, sr);
  buf.copyToChannel(o, 0);
  return buf;
}
/* Cuatro cuerdas pulsadas (Karplus-Strong), para el cavaquinho sintetizado */

/* Cuatro cuerdas pulsadas (Karplus-Strong), para el cavaquinho sintetizado */
export function cuerdas(notas: number[]): AudioBuffer {
  const sr = $s.C.sampleRate,
    n = sr * .6 | 0,
    o = new Float32Array(n);
  notas.forEach((m, x) => {
    const N = Math.round(sr / (440 * 2 ** ((m - 69) / 12))),
      r = Float32Array.from({
        length: N
      }, () => Math.random() * 2 - 1);
    for (let i = x * sr * .004 | 0, j = 0; i < n; i++, j = (j + 1) % N) {
      o[i] += r[j] * (notas.length > 1 ? .12 : .3);
      r[j] = (r[j] + r[(j + 1) % N]) * .4975;
    }
  });
  for (let i = 1; i < 900; i++) o[n - i] *= i / 900;
  const b = $s.C.createBuffer(1, n, sr);
  b.copyToChannel(o, 0);
  return b;
}

export const arch = (c: string) => c === c.toUpperCase() ? c : c + "_min";

/* Windows no distingue G de g en los archivos */
export function wav(k: string): AudioBuffer {
  const m = MUESTRAS[k],
    n = m.length,
    o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = m[i] / 32768;
  const b = $s.C.createBuffer(1, n, 44100);
  b.copyToChannel(o, 0);
  return b;
}

/* Otras tomas del mismo golpe (muestras/<nombre>.2.wav, .3…). Se alternan sin repetir la última, para que el golpe no suene calcado */
const TOMAS: Record<string, AudioBuffer> = {};
const usada: Record<string, number> = {};
export function toma(k: string, primera: AudioBuffer): AudioBuffer {
  let n = 1;
  while (MUESTRAS[`${k}.${n + 1}`]) n++;
  if (n < 2) return primera;
  let x = 1 + (Math.random() * (n - 1) | 0);
  if (x >= (usada[k] ?? n)) x++;
  usada[k] = x;
  return x === 1 ? primera : TOMAS[k + x] ??= wav(`${k}.${x}`);
}

export function init() {
  if ($s.C) return;
  $s.C = new (window.AudioContext || window.webkitAudioContext!)();
  const cmp = $s.C.createDynamicsCompressor();
  cmp.threshold.value = -14;
  cmp.ratio.value = 4;
  $s.graves = $s.C.createBiquadFilter();
  $s.graves.type = 'lowshelf';
  $s.graves.frequency.value = 130;
  $s.lim = $s.C.createDynamicsCompressor();
  $s.lim.threshold.value = -6;
  $s.lim.knee.value = 2;
  $s.lim.ratio.value = 20;
  $s.lim.attack.value = .002;
  $s.lim.release.value = .12;
  $s.master = $s.C.createGain();
  $s.master.connect(cmp).connect($s.graves).connect($s.lim).connect($s.C.destination);
  I.forEach((d, n) => {
    const g = $s.C.createGain();
    $s.G[d.id] = g;
    g.gain.value = 0;
    if ($s.C.createStereoPanner && n > 1) {
      const p = $s.C.createStereoPanner();
      p.pan.value = PAN[d.id] || 0;
      g.connect(p).connect($s.master);
    } else g.connect($s.master);
    if (d.ac) {
      for (const m of CUERDA[d.id]) {
        $s.W[d.id + m] = wav(d.id + '_' + m);
        $s.B[d.id + m] = cuerdas([m]);
      }
      if (d.id === 'cavaquinho') for (const a of ['D', 'B7', 'Em', 'A7']) $s.W[d.id + a] = wav(d.id + '_' + a);
    } else for (const s of d.s) if (!s[5]) {
      $s.B[d.id + s[0]] = render(s[3]!);
      $s.W[d.id + s[0]] = wav(d.id.replace('2', '') + '_' + arch(s[0]));
      const x = d.id.replace('2', '') + d.alt + '_' + arch(s[0]);
      if (MUESTRAS[x]) $s.W[d.id + s[0] + 2] = wav(x);
    }
  });
  mix();
}

export function mix() {
  if (!$s.C) return;
  $s.graves.gain.setTargetAtTime($s.S.gr, $s.C.currentTime, .02);
  $s.master.gain.setTargetAtTime($s.playing ? ($s.S.gv / 100) ** 2 : 0, $s.C.currentTime, .01);
  for (const d of I) $s.G[d.id].gain.setTargetAtTime(audible(d.id) ? ($s.S.i[d.id].v / 100) ** 1.6 : 0, $s.C.currentTime, .008);
}
/* Una nota suelta: usa la grabada más cercana. voz separa el bajo de los dedos para que uno no corte al otro */

/* Una nota suelta: usa la grabada más cercana. voz separa el bajo de los dedos para que uno no corte al otro */
export function nota(id: string, m: number, t: number, am: number, out: AudioNode, dur?: number, voz: string | null = ''): GainNode {
  const q = m + $s.S.tono + $s.S.gp,
    s = CUERDA[id].reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a),
    b = $s.C.createBufferSource(),
    g = $s.C.createGain();
  b.buffer = ($s.S.real ? $s.W : $s.B)[id + s];
  b.playbackRate.value = 2 ** ((q - s) / 12);
  g.gain.value = am * (.94 + Math.random() * .12);
  if (dur) g.gain.setTargetAtTime(0, t + dur, .012);
  if (voz !== null) {
    $s.last[id + voz]?.gain.setTargetAtTime(0, t, .008);
    $s.last[id + voz] = g;
  }
  b.connect(g).connect(out);
  b.start(t);
  return g;
}

export function calla2(id: string, voz: string, t: number): void {
  ($s.last[id + voz] || []).forEach?.((g: GainNode) => g.gain.setTargetAtTime(0, t, .008));
}

export function hit(id: string, ch: string, t: number, out: AudioNode = $s.G[id], fz = 1, ac: Acorde = [0, 'M'], mel = 0): void {
  if (ch === 'n') {
    $s.last[id]?.gain?.setTargetAtTime(0, t, .008);
    if (id === 'violao' || id === 'banjo') calla2(id, 'd', t);
    nota(id, mel, t, id === 'violao' ? 1.05 * fz : .9 * fz, out, 0, id === 'violao' ? 'b' : '');
    return;
  }
  const s = D[id].s.find(x => x[0] === ch);
  if (!s) return;
  if (id === 'baixo') {
    const m = 26 + ac[0] + (ac[0] < 5 ? 12 : 0),
      {
        b,
        dur
      } = s[5] as { b: number; dur?: number };
    nota(id, m + (b && ac[1] === 'h' ? -6 : b) + (b && m < 36 ? 12 : 0), t, s[2] * 1.8 * fz, out, dur);
    return;
  }
  if (id === 'violao') {
    const {
      b,
      c,
      dur
    } = s[5]!;
    if (b !== undefined) nota(id, bajo(ac) + (b && (ac[1] === 'h' ? 6 : 7) - (bajo(ac) > 45 ? 12 : 0)), t, s[2] * fz, out, 0, 'b');
    if (c) {
      calla2(id, 'd', t);
      $s.last[id + 'd'] = dedos(ac, VZ.lo).map((m, x) => nota(id, m, t + x * .004, s[2] * .5 * fz, out, dur, null));
    }
    return;
  }
  if (id === 'banjo') {
    const {
      up,
      dur = .3
    } = s[5]!;
    let n = TIPO[ac[1]].map(x => 62 + mod(ac[0] + x)).sort((a, b) => a - b);
    if (up) n = n.slice(1).reverse();
    $s.last[id]?.gain?.setTargetAtTime(0, t, .008);
    calla2(id, 'd', t);
    $s.last[id + 'd'] = n.map((m, x) => nota(id, m, t + x * .005, s[2] * .5 * fz, out, dur, null));
    return;
  }
  if (D[id].ac) {
    const {
      hp,
      lp,
      dur,
      g: gr
    } = s[5]!;
    if (gr !== undefined) {
      nota(id, grado(ac, gr), t, s[2] * fz, out);
      return;
    }
    const g = $s.C.createGain(),
      f = $s.C.createBiquadFilter(),
      pon = (buf: AudioBuffer, st: number, am: number) => {
        const b = $s.C.createBufferSource();
        b.buffer = buf;
        b.playbackRate.value = 2 ** (st / 12);
        g.gain.value = am * (.94 + Math.random() * .12);
        b.connect(f);
        b.start(t);
      };
    f.type = lp ? 'lowpass' : 'highpass';
    f.frequency.value = lp || hp || 60;
    if ($s.S.real) {
      const [a, st] = rasgueo(ac);
      pon($s.W[id + a], st, s[2] * fz);
    } else for (const m of [0, 1, 2, 4].map(x => grado(ac, x))) {
      const q = m + $s.S.tono + $s.S.gp,
        n = CUERDA[id].reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a);
      pon($s.B[id + n], q - n, s[2] * fz * .5);
    }
    if (dur) g.gain.setTargetAtTime(0, t + dur, .012);
    $s.last[id]?.gain.setTargetAtTime(0, t, .006);
    $s.last[id] = g;
    f.connect(g).connect(out);
    if (VZ.alto && out === $s.G[id] && (ch === 'A' || ch === 'I')) nota(id, cerca(delAcorde(ac, 65, 84), VZ.alto), t + .006, .42 * fz, out, 0, 't');else $s.last[id + 't']?.gain.setTargetAtTime(0, t, .01);
    return;
  }
  const {
      de = ch,
      st = 0,
      doble
    } = s[5] || {} as Detalle,
    z = $s.S.i[id].z && $s.W[id + de + 2] ? 2 : '',
    k = id.replace('2', '') + (z && D[id].alt) + '_' + arch(de); /* golpe derivado: reusa otro sonido, transpuesto o en dos fusas */
  for (const [dt, am] of doble ? [[0, .8], [7.5 / $s.S.bpm, 1]] : [[0, 1]]) {
    const b = $s.C.createBufferSource(),
      g = $s.C.createGain();
    b.buffer = $s.S.real ? toma(k, $s.W[id + de + z]) : $s.B[id + de];
    b.playbackRate.value = 2 ** (($s.S.i[id].p + $s.S.gp + st + (Math.random() - .5) * .25) / 12);
    g.gain.value = fz * am * s[2] * ($s.S.real ? NIV[k] : 1) * (.92 + Math.random() * .16);
    b.connect(g).connect(out);
    if (s[4]) {
      $s.last[id]?.gain.setTargetAtTime(0, t + dt, .012);
      $s.last[id] = g;
    }
    b.start(t + dt);
  }
}
/** Un golpe suelto, para escucharlo desde los ajustes aunque la banda esté parada */
export function prueba(id: string, ch: string): void {
  init();
  $s.C.resume();
  const g = $s.C.createGain();
  g.gain.value = .7;
  g.connect($s.C.destination);
  hit(id, ch, $s.C.currentTime + .02, g, 1, acordeEn(0, 0));
}

/* Golpe corto para la cuenta de entrada y el pulso */
export function clic(t: number, am = 1) {
  for (const [f, a] of [[1750, .5], [2600, .25]]) {
    const o = $s.C.createOscillator(),
      g = $s.C.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(a * am, t);
    g.gain.exponentialRampToValueAtTime(.001, t + .05);
    o.connect(g).connect($s.master);
    o.start(t);
    o.stop(t + .06);
  }
}
/* ---------- Viradas: al cierre de cada frase un instrumento hace una virada y a veces otro le responde; el resto mantiene la base ---------- */

export function montar_Audio() {
  /* ---------- Audio ---------- */
  $s.C = undefined!;
  $s.master = undefined!;
  $s.graves = undefined!;
  $s.lim = undefined!;
  $s.G = {};
  $s.B = {};
  $s.W = {};
  $s.last = {};
  $s.playing = false;
  $s.step = 0;
  $s.next = 0;
  $s.timer = undefined;
  $s.Q = [];
}

