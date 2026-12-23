/* La mezcla: lo que pasa entre los instrumentos y los parlantes. El usuario elige una de tres (S.mez).
   Solo existe la cadena de la mezcla elegida; al cambiar, la nueva entra mientras la otra se apaga. */
import { $s } from '../estado';

/* 1 es Con golpe: como Estudio, sin abrir el estéreo ni sala */
const ESTUDIO = 0, ORIGINAL = 2;

/** Refuerzo de graves que muestra el control en cada mezcla. Con golpe y Estudio parten 5 dB más abajo */
export const graves = (): number => $s.S.gr - ($s.S.mez === ORIGINAL ? 0 : 5);

/* Volumen de salida: compensa lo que cada compresión sube, sin pasar el tope */
const NIVEL = [.84, .89, 1];

/* Sala común del Estudio: cuánto entra de cada instrumento. Los graves quedan fuera para que no se embarren, y el cavaquinho ya trae algo de sala */
const SECOS = ['surdo', 'surdo2', 'surdo3', 'tantan', 'baixo'];
const envio = (id: string): number => id === 'cavaquinho' ? .12 : id === 'cavaquinho2' ? .2 : .3;

const ganancia = (v = 1): GainNode => {
  const n = $s.C.createGain();
  n.gain.value = v;
  return n;
};
const filtro = (type: BiquadFilterType, hz: number, db = 0): BiquadFilterNode => {
  const n = $s.C.createBiquadFilter();
  n.type = type;
  n.frequency.value = hz;
  n.gain.value = db;
  return n;
};
const compresor = (o: DynamicsCompressorOptions): DynamicsCompressorNode => new DynamicsCompressorNode($s.C, o);

/** Abre el estéreo: aumenta la diferencia entre los lados y deja igual lo que está al centro */
function abre(entrada: AudioNode, a: number): AudioNode {
  const d = $s.C.createChannelSplitter(2), j = $s.C.createChannelMerger(2), m = ganancia();
  m.channelCount = 2;
  m.channelCountMode = 'explicit';
  entrada.connect(m).connect(d);
  for (const o of [0, 1]) for (const i of [0, 1]) {
    const g = ganancia(i === o ? (1 + a) / 2 : (1 - a) / 2);
    d.connect(g, i);
    g.connect(j, 0, o);
  }
  return j;
}

/* Medio segundo de ruido que se apaga, distinto en cada lado */
let ruido: AudioBuffer | undefined;
function sala(): ConvolverNode {
  const f = $s.C.sampleRate, n = f * .5 | 0, c = $s.C.createConvolver();
  if (!ruido) {
    ruido = $s.C.createBuffer(2, n, f);
    for (const q of [0, 1]) {
      const o = ruido.getChannelData(q);
      let e = 0;
      for (let i = f * (q ? .013 : .01) | 0; i < n; i++) e += (o[i] = (Math.random() * 2 - 1) * Math.exp(-i / (.09 * f))) ** 2;
      for (let i = 0; i < n; i++) o[i] /= Math.sqrt(e);
    }
  }
  c.normalize = false;
  c.buffer = ruido;
  return c;
}

let puesta: { n: number; sale: GainNode; limpia: () => void } | undefined;

/** Deja puesta la mezcla que dice S.mez */
export function ponMezcla(): void {
  const n = $s.S.mez, t = $s.C.currentTime;
  if (puesta?.n === n) return;
  const sale = ganancia(puesta ? 0 : NIVEL[n]), bajos = filtro('lowshelf', 130, graves()), altos = filtro('highshelf', 5000, $s.S.ag);
  let cmp: AudioNode, limpia = () => { $s.master.disconnect(cmp); };
  if (n === ORIGINAL) {
    cmp = compresor({ threshold: -14, ratio: 4 });
    cmp.connect(bajos).connect(altos).connect(compresor({ threshold: -6, knee: 2, ratio: 20, attack: .002, release: .12 })).connect(sale);
    $s.master.connect(cmp);
  } else {
    cmp = compresor({ threshold: -10, knee: 12, ratio: 1.6, attack: .03, release: .2 });
    cmp.connect(bajos).connect(altos).connect(filtro('highshelf', 7000, 4)).connect(compresor({ threshold: -2, knee: 1, ratio: 20, attack: .002, release: .1 })).connect(sale);
    if (n === ESTUDIO) {
      const boca = ganancia(), eco = filtro('highpass', 250);
      $s.master.connect(boca);
      abre(boca, 2.2).connect(cmp);
      $s.eco.connect(eco).connect(filtro('lowpass', 6500)).connect(sala()).connect(cmp);
      limpia = () => { $s.master.disconnect(boca); $s.eco.disconnect(eco); };
    } else $s.master.connect(cmp);
  }
  sale.connect($s.salida);
  if (puesta) {
    const v = puesta;
    sale.gain.setTargetAtTime(NIVEL[n], t, .015);
    v.sale.gain.setTargetAtTime(0, t, .015);
    setTimeout(() => { v.limpia(); v.sale.disconnect(); }, 150);
  }
  $s.graves = bajos;
  $s.agudos = altos;
  puesta = { n, sale, limpia };
}

/* Un parlante chico no puede mover los graves. Pero si oyes los armónicos de una nota grave, el oído la completa:
   esto fabrica armónicos de lo que está bajo hz y los deja en una zona que el parlante sí alcanza */
function insinua(entrada: AudioNode, hz: number, cuanto: number, sale: AudioNode): void {
  const c = $s.C.createWaveShaper(), n = 1025, o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1) * 2 - 1;
    o[i] = Math.tanh(4 * x) * .7 + x * x * .6;
  }
  c.curve = o;
  c.oversample = '2x';
  entrada.connect(filtro('lowpass', hz)).connect(c).connect(filtro('highpass', hz * 1.3)).connect(filtro('lowpass', 900)).connect(ganancia(cuanto)).connect(sale);
}

let oye: { n: number; limpia: () => void } | undefined;

/** Adapta la salida a dónde se escucha (S.dis). Va después de $s.salida, así la grabación en MP3 no lleva esta corrección.
    Audífonos es la referencia: suena sin cambios */
export function ponSalida(): void {
  const n = $s.S.dis;
  if (oye?.n === n) return;
  const boca = ganancia(), sale = ganancia(oye ? 0 : 1), t = $s.C.currentTime;
  if (n === 0) boca.connect(sale);
  else {
    const tel = n === 2, suma = ganancia(tel ? .8 : .82), tope = compresor({ threshold: -3, knee: 1, ratio: 20, attack: .002, release: .1 });
    /* bajo este corte el parlante no suena: solo gasta fuerza y distorsiona */
    const corte = tel ? 150 : 75;
    boca.connect(filtro('highpass', corte)).connect(filtro('highpass', corte)).connect(filtro('peaking', tel ? 3200 : 200, tel ? -2.5 : 2.5)).connect(suma);
    insinua(boca, tel ? 150 : 110, tel ? .5 : .25, suma);
    /* en el teléfono los dos lados salen casi del mismo punto */
    (tel ? abre(suma, .4) : suma).connect(tope).connect(sale);
  }
  $s.salida.connect(boca);
  sale.connect($s.C.destination);
  if (oye) {
    sale.gain.setTargetAtTime(1, t, .015);
    oye.limpia();
  }
  oye = { n, limpia: () => {
    sale.gain.setTargetAtTime(0, $s.C.currentTime, .015);
    setTimeout(() => { $s.salida.disconnect(boca); sale.disconnect(); }, 150);
  } };
}

/** Manda un instrumento a la sala del Estudio */
export function mandaASala(id: string): void {
  if (!SECOS.includes(id)) $s.G[id].connect(ganancia(envio(id))).connect($s.eco);
}

/** Volumen de la banda completa, con su sala */
export function ponGeneral(v: number, suave: number): void {
  for (const g of [$s.master.gain, $s.eco.gain]) {
    if (!v) g.cancelScheduledValues($s.C.currentTime);
    g.setTargetAtTime(v, $s.C.currentTime, suave);
  }
}
