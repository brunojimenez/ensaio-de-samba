import { $s } from '../estado';
import { graves, mandaASala, ponGeneral, ponMezcla, ponSalida } from './mezcla';
import { CAVACO, NYLON, alargaDeAPoco } from './cola';
import type { Cuerda } from './cola';
import { MUESTRAS } from './muestras';
import { COLAS, COLAS_PUNTEO, COLAS_VIOLAO } from '../datos/colas';
import { CUERDA, RASGUEO } from '../datos/armonia';
import type { Acorde } from '../datos/armonia';
import { D, I, NIV, PAN } from '../datos/instrumentos';
import type { Detalle } from '../datos/instrumentos';
import { VZ, acordeEn, bajo, forma, grado, rasgueo } from '../motor/armonia';
import { audible } from '../motor/patrones';
import { modoDe } from '../motor/modos';
import { cedePaso, enBossa, manoViolao, notasVibra } from '../motor/voces';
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
  NOMBRE.set(b, k);
  return b;
}
const NOMBRE = new WeakMap<AudioBuffer, string>();
/* La misma grabación, con la cuerda que sigue sonando. Se calcula de fondo y de a poco: hacerlo al llegar el golpe trababa la música en el teléfono */
const LARGOS: Record<string, AudioBuffer> = {};
const HECHAS: Record<string, Float32Array<ArrayBuffer>> = {};
function conCola(b: AudioBuffer): AudioBuffer {
  const k = NOMBRE.get(b)!, o = HECHAS[k];
  if (o) {
    LARGOS[k] = $s.C.createBuffer(1, o.length, 44100);
    LARGOS[k].copyToChannel(o, 0);
    delete HECHAS[k];
  }
  /* si la cola todavía no está lista, suena la grabación sola */
  return LARGOS[k] ?? b;
}

/** Calcula las colas en tramos de pocos milisegundos. Primero el violão, que es quien más dura; las tomas extra entran cuando llegan */
export function preparaColas(): void {
  const falta: [string, number[], Cuerda][] = [
    ...Object.entries(COLAS_VIOLAO).map(([k, p]): [string, number[], Cuerda] => [k, p, NYLON]),
    ...Object.entries({ ...COLAS, ...COLAS_PUNTEO }).sort(([a], [b]) => +/\.\d$/.test(a) - +/\.\d$/.test(b)).map(([k, p]): [string, number[], Cuerda] => ['cavaquinho_' + k, p, CAVACO]),
  ];
  let g: ReturnType<typeof alargaDeAPoco> | undefined, k = '', intentos = 0;
  const tramo = () => {
    const t = performance.now();
    while (performance.now() - t < 5) {
      if (!g) {
        const i = falta.findIndex(([n]) => MUESTRAS[n]);
        if (i < 0) {
          if (falta.length && intentos++ < 60) setTimeout(tramo, 1000);
          return;
        }
        const [[n, p, q]] = falta.splice(i, 1);
        k = n;
        g = alargaDeAPoco(Float32Array.from(MUESTRAS[n], v => v / 32768), p, q);
      }
      const r = g.next();
      if (r.done) {
        HECHAS[k] = r.value;
        g = undefined;
      }
    }
    setTimeout(tramo, 10);
  };
  setTimeout(tramo);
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

/** De qué instrumento son las grabaciones: surdo2 y surdo3 usan las del surdo */
const origen = (id: string): string => id.replace(/[23]$/, '');

/* Un grupo de músicos con el mismo toque. Cada uno tiene su lugar, su atraso y su afinación, y todos pasan por el volumen del instrumento.
   Números propios */
interface Musico { sale: AudioNode; atraso: number; st: number }
const GRUPOS: Record<string, Musico[]> = {};
function grupo(id: string, n: number): Musico[] {
  const g = GRUPOS[id] ??= [{ sale: $s.G[id], atraso: 0, st: 0 }];
  while (g.length < n) {
    const k = g.length, p = $s.C.createStereoPanner();
    p.pan.value = (k % 2 ? -1 : 1) * Math.min(.9, .3 + .2 * k);
    p.connect($s.G[id]);
    g.push({ sale: p, atraso: .003 + Math.random() * .011, st: (Math.random() - .5) * .9 });
  }
  return g.slice(0, n);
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
  /* playback: el navegador guarda más música por adelantado, y un teléfono lento no la corta */
  $s.C = new (window.AudioContext || window.webkitAudioContext!)({ latencyHint: 'playback' });
  /* al conectar o soltar un parlante Bluetooth el teléfono puede pausar el audio: la banda sigue sola */
  $s.C.onstatechange = () => { if ($s.playing && $s.C.state !== 'running') $s.C.resume().catch(() => {}); };
  $s.salida = $s.C.createGain();
  $s.master = $s.C.createGain();
  $s.eco = $s.C.createGain();
  $s.eco.gain.value = 0;
  I.forEach(d => {
    const g = $s.C.createGain();
    $s.G[d.id] = g;
    g.gain.value = 0;
    if ($s.C.createStereoPanner && d.id in PAN) {
      const p = $s.C.createStereoPanner();
      p.pan.value = PAN[d.id] || 0;
      g.connect(p).connect($s.master);
    } else g.connect($s.master);
    mandaASala(d.id);
    if (d.ac) {
      for (const m of CUERDA[d.id]) {
        $s.W[d.id + m] = wav(d.id + '_' + m);
      }
      if (d.id === 'cavaquinho') {
        for (const [a] of Object.values(RASGUEO).flat()) for (const r of 'fsk') { const k = `${d.id}_${a}_${r}`; $s.W[k] = wav(k); }
        sala(g);
      }
    } else for (const s of d.s) if (!s[5] || s[5].de === s[0]) {
      $s.W[d.id + s[0]] = wav(origen(d.id) + '_' + arch(s[0]));
      const x = origen(d.id) + d.alt + '_' + arch(s[0]);
      if (MUESTRAS[x]) $s.W[d.id + s[0] + 2] = wav(x);
    }
  });
  /* El cavaquinho que acompaña en Canciones: al otro lado de la melodía */
  const dos = $s.G.cavaquinho2 = $s.C.createGain(), lado = $s.C.createStereoPanner();
  dos.gain.value = 0;
  lado.pan.value = -.3;
  dos.connect(lado).connect($s.master);
  mandaASala('cavaquinho2');
  mix();
}

/** La hora de lo que se oye ahora. Un parlante Bluetooth suena después, y la pantalla lo espera */
export const oido = (): number => $s.C.currentTime - Math.min(.8, $s.C.outputLatency || 0);

export function mix() {
  if (!$s.C) return;
  ponMezcla();
  ponSalida();
  $s.graves.gain.setTargetAtTime(graves(), $s.C.currentTime, .02);
  $s.agudos.gain.setTargetAtTime($s.S.ag, $s.C.currentTime, .02);
  ponGeneral($s.playing ? ($s.S.gv / 100) ** 2 : 0, .01);
  const vol = (id: string) => audible(id) ? ($s.S.i[id].v / 100) ** 1.6 * ($s.S.i[id].f ?? 1) : 0;
  for (const d of I) $s.G[d.id].gain.setTargetAtTime(vol(d.id), $s.C.currentTime, .008);
  /* en Canciones deja lugar al segundo cavaquinho */
  if (modoDe($s.S).id === 'temas' && audible('cavaquinho') && !enBossa()) $s.G.violao.gain.setTargetAtTime(vol('violao') * .75, $s.C.currentTime, .008);
  $s.G.cavaquinho2.gain.setTargetAtTime(vol('cavaquinho'), $s.C.currentTime, .008);
}

/* Las grabaciones que suenan o que ya están agendadas, y cuándo termina cada una */
const VIVAS = new Set<AudioScheduledSourceNode>();
const FUENTE = new WeakMap<GainNode, { b: AudioBufferSourceNode; fin: number }>();
function arranca(b: AudioBufferSourceNode, g: GainNode, t: number, desde = 0): void {
  b.start(t, desde);
  VIVAS.add(b);
  b.onended = () => VIVAS.delete(b);
  FUENTE.set(g, { b, fin: Infinity });
}

/** Apaga una nota y suelta su grabación. Bajar solo el volumen la dejaba gastando procesador en silencio hasta el final */
export function apaga(g: GainNode | undefined, t: number, suave: number): void {
  if (!g?.gain) return;
  g.gain.setTargetAtTime(0, t, suave);
  const f = FUENTE.get(g), fin = t + suave * 10;
  if (f && fin < f.fin) f.b.stop(f.fin = fin);
}

/** Al parar: lo que quedó agendado no debe aparecer si la banda parte de nuevo enseguida */
export function callaTodo(): void {
  for (const b of VIVAS) b.stop($s.C.currentTime + .09);
  VIVAS.clear();
}

/** Segundos en que se apaga la nota anterior al llegar la siguiente. En el cavaquinho se cruzan un poco, para que el punteo no suene a teclado */
const SUELTA: Record<string, number> = { cavaquinho: .03 };

/* Una nota suelta: usa la grabada más cercana. voz separa el bajo de los dedos para que uno no corte al otro.
   larga: la cuerda sigue sonando después de la grabación. En el cavaquinho solo lo pide la melodía de Canciones */
export function nota(id: string, m: number, t: number, am: number, out: AudioNode, dur?: number, voz: string | null = '', larga = id !== 'cavaquinho'): GainNode {
  const q = m + $s.S.tono + $s.S.gp,
    s = CUERDA[id].reduce((a, b) => Math.abs(b - q) < Math.abs(a - q) ? b : a),
    b = $s.C.createBufferSource(),
    g = $s.C.createGain(),
    a = toma(id + '_' + s, $s.W[id + s]);
  b.buffer = larga ? conCola(a) : a;
  b.playbackRate.value = 2 ** ((q - s) / 12);
  g.gain.value = am * (.94 + Math.random() * .12);
  if (voz !== null) {
    apaga($s.last[id + voz], t, SUELTA[id] ?? .008);
    $s.last[id + voz] = g;
  }
  b.connect(g).connect(out);
  arranca(b, g, t);
  if (dur) apaga(g, t + dur, .012);
  return g;
}

export function calla2(id: string, voz: string, t: number): void {
  ($s.last[id + voz] || []).forEach?.((g: GainNode) => apaga(g, t, .008));
}

/** Rasgueo o nota del acorde de una cuerda grabada. voz: qué golpe anterior corta, para que dos músicos no se corten entre sí */
export function rasguea(id: string, ch: string, t: number, out: AudioNode, fz: number, ac: Acorde, voz = id, alto = VZ.alto): void {
  const s = D[id].s.find(x => x[0] === ch);
  if (!s) return;
  const { r, dur, g: gr } = s[5]!;
  if (gr !== undefined) {
    nota(id, grado(ac, gr), t, s[2] * fz, out);
    return;
  }
  /* Rasgueos de un músico, con varias tomas de cada uno, sin notas agregadas. Al subir el tono también sube la caja del instrumento: el filtro lo compensa */
  const [a, st] = rasgueo(ac, alto),
    /* «Acorde largo»: el acorde sigue sonando hasta que la mano lo apaga o llega el golpe siguiente */
    largo = !!$s.S.i[id].z,
    k = `${id}_${a}_${r![0]}`,
    b = $s.C.createBufferSource(),
    g = $s.C.createGain(),
    f = $s.C.createBiquadFilter();
  f.type = 'highshelf';
  f.frequency.value = 1800;
  f.gain.value = -st;
  b.buffer = largo ? conCola(toma(k, $s.W[k])) : toma(k, $s.W[k]);
  b.playbackRate.value = 2 ** (st / 12);
  g.gain.value = r![1] * fz * (.92 + Math.random() * .16);
  apaga($s.last[voz], t, largo ? .012 : .006);
  $s.last[voz] = g;
  b.connect(f).connect(g).connect(out);
  if (largo && r![0] === 's') {
    /* Hacia arriba la palheta toca sobre todo las cuerdas agudas */
    const h = $s.C.createBiquadFilter();
    h.type = 'lowshelf';
    h.frequency.value = 600;
    h.gain.value = -5;
    f.disconnect();
    f.connect(h).connect(g);
  }
  arranca(b, g, t);
  if (dur) apaga(g, t + dur, largo ? .02 : .01);
}

/** Un golpe más suave es también más oscuro */
export function tono(hz: number, sale: AudioNode): AudioNode {
  const f = $s.C.createBiquadFilter();
  f.type = 'lowpass';
  f.Q.value = .3;
  f.frequency.value = hz;
  f.connect(sale);
  return f;
}

/** Violão cuerda por cuerda: entran una tras otra y cada una con otra fuerza. x: cuadro de la vuelta. Números propios, elegidos de oído */
function violao(s: (typeof D)[string]['s'][number], t: number, out: AudioNode, fz: number, ac: Acorde, x: number): void {
  const { b, c, dur } = s[5]!,
    f = s[2] * fz * (x % 4 === 0 ? .92 : x % 2 ? 1 : .86),
    sale = tono(Math.min(6500, 2600 + 2600 * f), out),
    B = bajo(ac);
  if (b !== undefined) nota('violao', B + (b && (ac[1] === 'h' ? 6 : 7) - (B > 45 ? 12 : 0)), t, f * 1.02, sale, 0, 'b');
  if (!c) return;
  calla2('violao', 'd', t);
  const cede = cedePaso(x),
    n = manoViolao(ac, x),
    paso = .007 + Math.random() * .008,
    /* la mano no sostiene el acorde entero en cada golpe: los débiles cortan antes */
    du = dur || (cede ? .09 : 0) || (x % 2 && s[0] === 'c' ? .16 + Math.random() * .08 : undefined);
  if (x % 4 === 3 && b === undefined) n.reverse();
  $s.last.violaod = n.map((m, k) => nota('violao', m + (Math.random() - .5) * .07, t + (b !== undefined ? .006 : 0) + k * paso + Math.random() * .003,
    (cede ? .6 : 1) * .5 * f * (1 - .09 * k) * (.8 + Math.random() * .4), sale, du, null));
}

export function hit(id: string, ch: string, t: number, out: AudioNode = $s.G[id], fz = 1, ac: Acorde = [0, 'M'], mel = 0, x = 0): void {
  if (ch === 'n') {
    apaga($s.last[id], t, SUELTA[id] ?? .008);
    if (id === 'violao' || id === 'banjo') calla2(id, 'd', t);
    nota(id, mel, t, id === 'violao' ? 1.05 * fz : .9 * fz, id === 'violao' ? tono(3800 * fz, out) : out, 0, id === 'violao' ? 'b' : '');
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
    violao(s, t, out, fz, ac, x);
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
    apaga($s.last[id], t, .008);
    calla2(id, 'd', t);
    $s.last[id + 'd'] = n.map((m, x) => nota(id, m, t + x * paso, am, out, dur, null));
    return;
  }
  if (id === 'vibrafone') {
    /* la barra sigue sonando: la frase anterior se apaga de a poco cuando llega la nueva */
    const n = notasVibra(s[5]!.g!, ac);
    ($s.last.vibra ?? []).splice(0, Math.max(0, ($s.last.vibra?.length ?? 0) + n.length - 4)).forEach((g: GainNode) => apaga(g, t, .15));
    ($s.last.vibra ??= []).push(...n.map((m, k) => nota(id, m, t + k * .012, s[2] * fz, out, undefined, null)));
    return;
  }
  if (D[id].ac) {
    rasguea(id, ch, t, out, fz, ac);
    return;
  }
  const {
      de = ch,
      st = 0,
      st2 = st,
      doble
    } = s[5] || {} as Detalle,
    z = $s.S.i[id].z && $s.W[id + de + 2] ? 2 : '',
    k = origen(id) + (z && D[id].alt) + '_' + arch(de); /* golpe derivado: reusa otro sonido, transpuesto o en dos fusas */
  const n = $s.S.i[id].q ?? 1;
  if (n > 1 && out === $s.G[id]) {
    /* sumados suenan más fuerte que uno, pero no n veces */
    for (const m of grupo(id, n)) {
      const b = $s.C.createBufferSource(), g = $s.C.createGain();
      b.buffer = toma(k, $s.W[id + de + z]);
      b.playbackRate.value = 2 ** (($s.S.i[id].p + $s.S.gp + (z ? st2 : st) + m.st + (Math.random() - .5) * .25) / 12);
      g.gain.value = fz * s[2] * NIV[k] * (.8 + Math.random() * .4) * 1.15 / Math.sqrt(n);
      b.connect(g).connect(m.sale);
      arranca(b, g, t + m.atraso + Math.random() * .003);
    }
    return;
  }
  for (const [dt, am] of doble ? [[0, .8], [7.5 / $s.S.bpm, 1]] : [[0, 1]]) {
    const b = $s.C.createBufferSource(),
      g = $s.C.createGain();
    b.buffer = toma(k, $s.W[id + de + z]);
    b.playbackRate.value = 2 ** (($s.S.i[id].p + $s.S.gp + (z ? st2 : st) + (Math.random() - .5) * .25) / 12);
    g.gain.value = fz * am * s[2] * NIV[k] * (.92 + Math.random() * .16);
    b.connect(g).connect(out);
    if (s[4]) {
      /* un sonido que sube parte en silencio: deja terminar la cola del anterior */
      apaga($s.last[id], t + dt + (s[5]?.crece ? .5 : 0), .012);
      $s.last[id] = g;
    }
    const { crece } = s[5] ?? {};
    if (crece) {
      /* parte más tarde, o ya empezado, para que el punto más fuerte caiga justo en el 1 */
      const espera = (id === 'semillas' ? 16 : 8) * 15 / $s.S.bpm - crece, a = Math.max(t, t + espera), v = g.gain.value;
      g.gain.setValueAtTime(0, a);
      g.gain.linearRampToValueAtTime(v, a + .3);
      arranca(b, g, a, Math.max(0, -espera));
    } else arranca(b, g, t + dt);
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
    VIVAS.add(o);
    o.onended = () => VIVAS.delete(o);
  }
}
/* ---------- Viradas: al cierre de cada frase un instrumento hace una virada y a veces otro le responde; el resto mantiene la base ---------- */

export function montar_Audio() {
  /* ---------- Audio ---------- */
  $s.C = undefined!;
  $s.master = undefined!;
  $s.graves = undefined!;
  $s.salida = undefined!;
  $s.eco = undefined!;
  $s.G = {};
  $s.W = {};
  $s.last = {};
  $s.playing = false;
  $s.step = 0;
  $s.next = 0;
  $s.timer = undefined;
  $s.Q = [];
}

