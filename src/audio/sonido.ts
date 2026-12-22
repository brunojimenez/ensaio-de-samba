import { $s } from '../estado';
import { MUESTRAS } from './muestras';
import { CUERDA, RASGUEO } from '../datos/armonia';
import type { Acorde } from '../datos/armonia';
import { D, I, NIV, PAN } from '../datos/instrumentos';
import type { Detalle } from '../datos/instrumentos';
import { VZ, acordeEn, bajo, dedos, forma, grado, rasgueo } from '../motor/armonia';
import { audible } from '../motor/patrones';
import { mod } from '../util';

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

/* Un poco de aire de pieza para un instrumento grabado muy de cerca */
function sala(g: GainNode): void {
  const n = $s.C.sampleRate * .35 | 0, b = $s.C.createBuffer(1, n, $s.C.sampleRate), o = b.getChannelData(0), c = $s.C.createConvolver(), f = $s.C.createBiquadFilter(), m = $s.C.createGain();
  let e = 0;
  for (let i = $s.C.sampleRate * .008 | 0; i < n; i++) e += (o[i] = (Math.random() * 2 - 1) * Math.exp(-i / (.07 * $s.C.sampleRate))) ** 2;
  for (let i = 0; i < n; i++) o[i] /= Math.sqrt(e);
  c.normalize = false;
  c.buffer = b;
  f.type = 'lowpass';
  f.frequency.value = 3500;
  m.gain.value = .3;
  g.connect(c).connect(f).connect(m).connect($s.master);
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
      }
      if (d.id === 'cavaquinho') {
        for (const [a] of Object.values(RASGUEO).flat()) for (const r of 'fsk') { const k = `${d.id}_${a}_${r}`; $s.W[k] = wav(k); }
        sala(g);
      }
    } else for (const s of d.s) if (!s[5]) {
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
  b.buffer = $s.W[id + s];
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
      dur = .42
    } = s[5]!;
    /* Hacia abajo suenan las cuatro cuerdas; hacia arriba, las dos o tres agudas. Cada golpe sale con otra fuerza */
    const n = up ? forma(ac, VZ.banjo).slice(Math.random() < .35 ? 2 : 1).reverse() : forma(ac, VZ.banjo),
      am = s[2] * .5 * fz * (.8 + Math.random() * .35),
      paso = ch === 'A' ? .007 : .004;
    $s.last[id]?.gain?.setTargetAtTime(0, t, .008);
    calla2(id, 'd', t);
    $s.last[id + 'd'] = n.map((m, x) => nota(id, m, t + x * paso, am, out, dur, null));
    return;
  }
  if (D[id].ac) {
    const { r, dur, g: gr } = s[5]!;
    if (gr !== undefined) {
      nota(id, grado(ac, gr), t, s[2] * fz, out);
      return;
    }
    /* Rasgueos de un músico, con varias tomas de cada uno, sin notas agregadas. Al subir el tono también sube la caja del instrumento: el filtro lo compensa */
    const [a, st] = rasgueo(ac),
      k = `${id}_${a}_${r![0]}`,
      b = $s.C.createBufferSource(),
      g = $s.C.createGain(),
      f = $s.C.createBiquadFilter();
    f.type = 'highshelf';
    f.frequency.value = 1800;
    f.gain.value = -st;
    b.buffer = toma(k, $s.W[k]);
    b.playbackRate.value = 2 ** (st / 12);
    g.gain.value = r![1] * fz * (.92 + Math.random() * .16);
    if (dur) g.gain.setTargetAtTime(0, t + dur, .01);
    $s.last[id]?.gain.setTargetAtTime(0, t, .006);
    $s.last[id] = g;
    b.connect(f).connect(g).connect(out);
    b.start(t);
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
    b.buffer = toma(k, $s.W[id + de + z]);
    b.playbackRate.value = 2 ** (($s.S.i[id].p + $s.S.gp + st + (Math.random() - .5) * .25) / 12);
    g.gain.value = fz * am * s[2] * NIV[k] * (.92 + Math.random() * .16);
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
  $s.W = {};
  $s.last = {};
  $s.playing = false;
  $s.step = 0;
  $s.next = 0;
  $s.timer = undefined;
  $s.Q = [];
}

