import { $m } from '../motor/memoria';
import { $s } from '../estado';
import { ponGeneral } from './mezcla';
import { acompana, golpeCancion } from './acompana';
import { callaTodo, clic, hit, init, mix } from './sonido';
import { corre, pulsa } from './toque';
import { crece, fuerza } from '../datos/toque';
import { BRILLO, D, I } from '../datos/instrumentos';
import { CAC, acordeEn } from '../motor/armonia';
import { nivel } from '../motor/banda';
import { CAN, pideFinal } from '../motor/cancion';
import { audible, cuerpo, pat, pulso } from '../motor/patrones';
import { sueltaMano } from '../motor/voces';
import { eligeCierre, pum } from '../motor/vuelta';
import { planVuelta, reiniciaMotor } from '../motor/arreglador';
import { esBateria, modoDe } from '../motor/modos';

/** «Con llamada»: el repique abre solo, «tracataca ta tracata», y el tantan responde PUM en el cuadro 14 y cae en el 1.
    La frase es del usuario. [cuadro, golpe, fuerza]; el cuadro 4 es el comienzo */
const ABRE: [number, string, number][] = [
  [4, 'O', 1.2], [5, 't', 1], [6, 's', 1], [7, 't', 1], [8, 'O', 1.35], [11, 'O', 1.2], [12, 's', 1.1], [13, 'O', 1.35],
];

/** «Con llamada» alterna dos partidas: repique y tantan en pareja, o la cuenta con el tantan solo.
    Sin repique queda la segunda. Al entrenar también, porque la cuenta da el tempo con más claridad */
let pareja = false;
const abre = () => {
  if ($s.S.cu !== 2 || modoDe($s.S).entrena || !audible('repique') || !$s.S.i.repique.v) return false;
  return pareja = !pareja;
};

/** Entradas del repinique para llamar a la bateria: la 1 y la 2 de Odilon y Gonçalves (2000), citadas por Moraes (UFU, 2020, fig. 19).
    La 4, en seisillos, se sacó: al usuario no le cerró. Duran una vuelta. Después el repinique sigue solo un tiempo y la bateria cae en el 2, como en la partitura */
const ENTRADAS: [number, string, number][][] = [
  [...[0, 1, 3, 4, 6, 7].map((x): [number, string, number] => [x, 'O', 1.2]), [8, 'O', 1.3], [10, 'O', 1.3], [13, 'r', 1.1], [15, 'O', 1.3]],
  /* el mismo ritmo, con adornos: un golpe suave justo antes de tres de las notas */
  [...[0, 3, 4].map((x): [number, string, number] => [x - .22, 'd', .8]), ...[0, 1, 3, 4, 6, 7].map((x): [number, string, number] => [x, 'O', x % 3 === 1 ? 1.3 : .95]), [8, 'O', 1.3], [10, 'O', 1.3], [13, 'r', 1.1], [15, 'O', 1.3]],
];
let entrada = -1, espera = false;
const llamaBateria = () => $s.S.cu === 2 && esBateria($s.S) && !modoDe($s.S).entrena && audible('repinique') && !!$s.S.i.repinique.v;

/** La pantalla pone aquí qué hacer cuando la banda arranca o para (ui/tocar.ts) */
export const oyentes = { arranca: () => {}, para: () => {} };

export const OFF = [0, .1, -.28, -.26];

/* desfase de cada semicorchea al 100 %, como el samba-enredo medido en BRID; el samba a 80 queda cerca del 35 % y el partido alto del 55 % */
/** Con qué golpe cierra su llamada cada uno. Los demás cierran con el grave del pandeiro */
const CIERRE: Record<string, string> = { repique: 's', tantan: 'p' };

/* Cuánta música queda agendada por adelantado, en segundos: aguanta una traba de ese largo. Más adelanto demora los cambios de toque y de tempo,
   así que un computador parte con poco. Si el equipo se traba, sube solo y se queda arriba hasta recargar la página */
const MAXIMO = 2, ESCONDIDA = 3;
let adelanto = matchMedia('(pointer:coarse)').matches ? .8 : .35, visto = false;

/** Cuánto adelanto conviene, si de lo agendado se alcanzó a gastar esto */
export const conviene = (hoy: number, gastado: number): number => gastado > .15 ? Math.max(hoy, Math.min(MAXIMO, gastado * 3)) : hoy;

export function tick() {
  const oculta = document.hidden;
  /* al volver a la página o al partir todavía no hay con qué comparar */
  if (visto && !oculta) adelanto = conviene(adelanto, adelanto - ($s.next - $s.C.currentTime));
  visto = !oculta;
  const hz = oculta ? ESCONDIDA : adelanto;
  if ($s.acaba) {
    if ($s.C.currentTime > $s.acaba) toggle();
    return;
  }
  /* si la traba fue más larga, la banda retoma donde iba. Antes tocaba de golpe todo lo atrasado. Con Bluetooth el reloj puede avanzar a saltos: retoma con aire */
  if ($s.next < $s.C.currentTime + .06) $s.next = $s.C.currentTime + .25;
  while ($s.next < $s.C.currentTime + hz && !$s.acaba) {
    const tum = !$s.step && $m.V?.tum ? $m.V.id : null;
    if (!$s.step) planVuelta();
    const d = 15 / $s.S.bpm,
      ac = acordeEn($m.ciclo - 1, $s.step),
      t = Math.max($s.C.currentTime, $s.next + OFF[$s.step % 4] * d * $s.S.sw / 100),
      hits = [];
    /* el PUM cae en la «y» del 4 */
    const empuja = $s.step === 14 ? pum() : [];
    const calladoYo = modoDe($s.S).entrena && $m.E?.f === 1;
    for (const {
      id
    } of I) {
      if ($m.fuera.has(id)) continue;
      if (espera && $m.ciclo === 1 && $s.step < 4 && id !== 'repinique') continue;
      const vv = $m.V?.id === id ? $m.V : $m.F[id],
        en = empuja.find(x => x[0] === id)?.[1],
        tu = $m.parada && $m.corte!.t.includes($s.step);
      if ($m.parada && ($m.V?.id !== id && !en && !tu || BRILLO.includes(id)) && !($m.golpe && $m.F[id]) && !($m.F[id]?.vuelve && $m.F[id].p[$s.step] !== '-')) continue;
      const v = vv && vv.p[$s.step] !== '-',
        c = tum === id && !$m.parada ? CIERRE[id] || 'G' : en ? en : v ? vv.p[$s.step] : $m.parada && ($m.golpe || $m.corte!.t.length > 1) ? D[id].s[0][0] : pat(id)[$s.step];
      if (c !== '.' && calladoYo && id === $s.S.ent.id) {
        hits.push(id);
        continue;
      }
      if (c !== '.') {
        const cae = Math.max($s.C.currentTime, t + corre(id)),
          fz = ($m.V?.id === id && v ? 1.2 * fuerza(id, vv.p, $s.step) * ($m.V.sube || $m.V.x ? crece($s.step) : 1) : tum === id ? CIERRE[id] ? 1.5 : 2 : 1) * pulsa(id, $s.step) * nivel(id, $m.ciclo - 1, $s.step);
        if (!golpeCancion(id, c, cae, fz, $s.step, vv?.m)) hit(id, c, cae, $s.G[id], fz, ac, vv?.m?.[$s.step], $s.step);
        if (audible(id)) hits.push(id);
      }
      for (const [x, l, f] of $m.V?.id === id && $m.V.x || []) if ((x | 0) === $s.step) {
        hit(id, l, Math.max($s.C.currentTime, $s.next + (x - $s.step) * d + corre(id)), $s.G[id], f * nivel(id, $m.ciclo - 1, $s.step), ac, 0, $s.step);
        if (audible(id) && !hits.includes(id)) hits.push(id);
      }
    }
    if (cuerpo($m.F)[$s.step] === 't' && !$m.parada && $m.V?.id !== 'tantan' && !$m.fuera.has('tantan') && !(calladoYo && $s.S.ent.id === 'tantan')) {
      hit('tantan', 't', Math.max($s.C.currentTime, t + corre('tantan_t')), $s.G.tantan, 1.4 * pulsa('tantan', $s.step) * nivel('tantan', $m.ciclo - 1, $s.step));
      if (audible('tantan') && !hits.includes('tantan')) hits.push('tantan');
    }
    acompana(t, $s.step, ac);
    $s.Q.push({
      tipo: 'paso', t, x: $s.step, c: $m.ciclo - 1, golpean: hits, V: $m.V, F: $m.F, fuera: $m.fuera, parada: $m.parada, tiempo: $m.tiempo,
      acorde: ac, seccion: $m.seccion, parte: $m.parte, E: modoDe($s.S).entrena ? $m.E : null, bpm: $s.S.bpm
    });
    if (pulso() && $s.step % 4 === 0) clic(t, $s.step ? .45 : .8);
    if ($m.golpe && !$s.step && ($m.final !== null || !CAN().rep)) $s.acaba = t + ($m.F.olas ? 5 : 2.6);
    $s.next += d;
    $s.step = ($s.step + 1) % 16;
  }
}

/** «Cerrar»: la banda termina la frase, llama, cierra y para sola. Solo en Banda: los otros modos tienen su propio final.
    Devuelve la frase del cierre que viene, o null si no corresponde */
export function cierraBanda(): string | null {
  if (!$s.playing || $m.final !== null || !modoDe($s.S).banda) return null;
  pideFinal();
  /* los acordes que venían ya no valen */
  CAC.clear();
  return eligeCierre();
}

export function toggle() {
  init();
  $s.C.resume();
  $s.playing = !$s.playing;
  clearInterval($s.timer);
  $s.Q = [];
  $s.acaba = 0;
  $m.E = $m.parte = null;
  $m.golpe = false;
  $m.final = null;
  if ($s.playing) {
    mix();
    if (modoDe($s.S).entrena) $s.bpm0 = $s.S.bpm;
    $s.step = 0;
    reiniciaMotor();
    sueltaMano();
    $s.next = $s.C.currentTime + .1;
    visto = false;
    espera = llamaBateria();
    if (espera) {
      const d = 15 / $s.S.bpm, ini = $s.next;
      entrada = (entrada + 1) % ENTRADAS.length;
      for (const [x, l, f] of ENTRADAS[entrada]) hit('repinique', l, ini + (x + (Number.isInteger(x) ? OFF[x % 4] * $s.S.sw / 100 : 0)) * d, $s.G.repinique, f);
      for (let k = 1; k < 5; k++) $s.Q.push({ tipo: 'cuenta', t: ini + (k - 1) * 4 * d, k });
      $s.next = ini + 16 * d;
    } else if (abre()) {
      const d = 15 / $s.S.bpm,
        ini = $s.next - 4 * d,
        en = (x: number) => ini + (x + (Number.isInteger(x) ? OFF[x % 4] * $s.S.sw / 100 : 0)) * d,
        id = $s.S.i.tantan?.on ? 'tantan' : 'surdo';
      for (const [x, l, f] of ABRE) hit('repique', l, Math.max($s.C.currentTime, en(x)), $s.G.repique, f);
      for (let k = 2; k < 5; k++) $s.Q.push({ tipo: 'cuenta', t: ini + (k - 1) * 4 * d, k });
      $s.next = ini + 16 * d;
      hit(id, 'O', ini + 14 * d, $s.master, 1.1);
      hit(id, id === 'tantan' ? 'p' : 'a', $s.next, $s.master, 1.15);
    } else if ($s.S.cu) {
      const id = $s.S.i.tantan?.on ? 'tantan' : 'surdo';
      for (let k = 1; k < 5; k++) {
        clic($s.next, k === 1 ? 1 : .7);
        if ($s.S.cu === 2 && k === 4) hit(id, 'O', $s.next + 30 / $s.S.bpm, $s.master, 1.1);
        $s.Q.push({ tipo: 'cuenta', t: $s.next, k });
        $s.next += 60 / $s.S.bpm;
      }
      if ($s.S.cu === 2) hit(id, id === 'tantan' ? 'p' : 'a', $s.next, $s.master, 1.15);
    }
    tick();
    $s.timer = setInterval(tick, 25);
    oyentes.arranca();
  } else {
    ponGeneral(0, .02);
    callaTodo();
    $s.acorde = null;
    $s.frases = {};
    if ($s.bpm0 !== null) {
      $s.S.bpm = $s.bpm0;
      $s.bpm0 = null;
    }
    $s.ultC = 0;
    if ($s.rec) setTimeout(() => $s.rec?.stop(), 150);
    oyentes.para();
  }
}

export function montar_Entrenar() {
  /* ---------- Entrenar: solo toques, viradas y llamadas que la banda ya usa ---------- */
  $m.E = null;
  $s.bpm0 = null;
  $m.tiempo = -1;
  $m.parada = false;
  $m.FIJO = '';
  /* La cuíca se luce: de vez en cuando, por una o dos vueltas, frasea más libre y más fuerte */
  $m.brillo = 0;
  $m.espera = 2;
  /* Platillos y carrilhão: solo a veces, para dar brillo. El platillo marca el comienzo de una sección (8 compases) o la vuelta de un silencio.
     El carrilhão se adelanta media vuelta a la sección que viene, o la abre. Después cada uno descansa varias vueltas */
  $m.pausa = {
    pratos: 0,
    carrilhao: 2,
    triangulo: 1,
    vibrafone: 1,
    olas: 0,
    semillas: 0,
    sube: 0
  };
  /* Quien llama: casi siempre un repique; también el pandeiro, el tantan o el tamborim. Las cuerdas llaman solo si no hay percusión que pueda */
  $m.ultimaLlamada = '';
  $s.vira = null;
  $s.calla = new Set();
  $s.col = -1;
  $s.mudos = false;
  $s.acorde = null;
  $s.frases = {};
  $s.vuelta = -1;
  /* Los acordes de la secuencia o, si el tono cambia, los del tramo que suena */
  $s.ultC = 0;
  $s.calm = matchMedia('(prefers-reduced-motion:reduce)');
  document.addEventListener('visibilitychange', () => $s.playing && tick());
  /* ---------- Interfaz ---------- */
}

