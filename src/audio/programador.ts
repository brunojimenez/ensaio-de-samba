// @ts-nocheck: código heredado; los tipos se agregan de a poco (ver docs/ARQUITECTURA.md)
import { $s } from '../estado';
import { clic, hit, init, mix } from './sonido';
import { BRILLO, D, I } from '../datos/instrumentos';
import { tr } from '../i18n/traducir';
import { acordeEn } from '../motor/armonia';
import { MARCA, nivel } from '../motor/banda';
import { CAN } from '../motor/cancion';
import { audible, cuerpo, pat, pulso } from '../motor/patrones';
import { turno } from '../motor/vuelta';
import { draw } from '../ui/panel';
import { columna, enParte, enTiempo, estado, frame, marca, pinta } from '../ui/vista';
import { $ } from '../util';

export const OFF = [0, .1, -.28, -.26];

/* desfase de cada semicorchea al 100 %, como el samba-enredo medido en BRID; el samba a 80 queda cerca del 35 % y el partido alto del 55 % */
export function tick() {
  const hz = document.hidden ? 1.6 : .12;
  if ($s.acaba) {
    if ($s.C.currentTime > $s.acaba) toggle();
    return;
  }
  if ($s.next < $s.C.currentTime - .2) $s.next = $s.C.currentTime + .05;
  while ($s.next < $s.C.currentTime + hz && !$s.acaba) {
    if (!$s.step) turno();
    const d = 15 / $s.S.bpm,
      ac = acordeEn($s.ciclo - 1, $s.step),
      t = Math.max($s.C.currentTime, $s.next + OFF[$s.step % 4] * d * $s.S.sw / 100),
      hits = [];
    const calladoYo = $s.S.modo === 2 && $s.E?.f === 1;
    for (const {
      id
    } of I) {
      if ($s.fuera.has(id)) continue;
      const vv = $s.V?.id === id ? $s.V : $s.F[id],
        en = $s.parada && $s.V && $s.step === 14 && MARCA.includes(id),
        tu = $s.parada && $s.corte.t.includes($s.step);
      if ($s.parada && ($s.V?.id !== id && !en && !tu || BRILLO.includes(id)) && !($s.golpe && $s.F[id])) continue;
      const v = vv && vv.p[$s.step] !== '-',
        c = en ? 'O' : v ? vv.p[$s.step] : $s.parada && ($s.golpe || $s.corte.t.length > 1) ? D[id].s[0][0] : pat(id)[$s.step];
      if (c !== '.' && calladoYo && id === $s.S.ent.id) {
        hits.push(id);
        continue;
      }
      if (c !== '.') {
        hit(id, c, Math.max($s.C.currentTime, t + (Math.random() - .5) * .005), $s.G[id], ($s.V?.id === id && v ? 1.2 : 1) * nivel(id, $s.ciclo - 1, $s.step), ac, vv?.m?.[$s.step]);
        if (audible(id)) hits.push(id);
      }
    }
    if (cuerpo($s.F)[$s.step] === 't' && !$s.parada && $s.V?.id !== 'tantan' && !$s.fuera.has('tantan') && !(calladoYo && $s.S.ent.id === 'tantan')) {
      hit('tantan', 't', Math.max($s.C.currentTime, t + (Math.random() - .5) * .006), $s.G.tantan, 1.4 * nivel('tantan', $s.ciclo - 1, $s.step));
      if (audible('tantan') && !hits.includes('tantan')) hits.push('tantan');
    }
    $s.Q.push([t, $s.step, hits, $s.V, $s.fuera, $s.tiempo, $s.parada, ac, $s.F, $s.ciclo - 1, $s.seccion, $s.parte, $s.S.modo === 2 ? $s.E : null, $s.S.bpm]);
    if (pulso() && $s.step % 4 === 0) clic(t, $s.step ? .45 : .8);
    if ($s.golpe && !$s.step && !CAN().rep) $s.acaba = t + 2.6;
    $s.next += d;
    $s.step = ($s.step + 1) % 16;
  }
}

export function toggle() {
  init();
  $s.C.resume();
  $s.playing = !$s.playing;
  $('play').textContent = tr($s.playing ? 'Parar' : 'Tocar');
  clearInterval($s.timer);
  $s.Q = [];
  $s.acaba = 0;
  $s.E = $s.parte = null;
  $s.golpe = false;
  if ($s.playing) {
    mix();
    if ($s.S.modo === 2) {
      $s.bpm0 = $s.S.bpm;
      $('fase').style.scrollMarginTop = document.querySelector('.top').offsetHeight + 8 + 'px';
      $('fase').scrollIntoView({
        behavior: $s.calm.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    }
    $s.step = 0;
    $s.ciclo = $s.cadena = 0;
    $s.V = null;
    $s.F = {};
    $s.parada = false;
    $s.fuera = $s.base = new Set();
    $s.destaca = null;
    $s.brillo = 0;
    $s.espera = 2;
    $s.pausa = {
      pratos: 0,
      carrilhao: 2
    };
    $s.next = $s.C.currentTime + .1;
    if ($s.S.cu) {
      const id = $s.S.i.tantan?.on ? 'tantan' : 'surdo';
      for (let k = 1; k < 5; k++) {
        clic($s.next, k === 1 ? 1 : .7);
        if ($s.S.cu === 2 && k === 4) hit(id, 'O', $s.next + 30 / $s.S.bpm, $s.master, 1.1);
        $s.Q.push([$s.next, -1, k]);
        $s.next += 60 / $s.S.bpm;
      }
      if ($s.S.cu === 2) hit(id, id === 'tantan' ? 'p' : 'a', $s.next, $s.master, 1.15);
    }
    tick();
    $s.timer = setInterval(tick, 25);
    requestAnimationFrame(frame);
  } else {
    $s.master.gain.cancelScheduledValues($s.C.currentTime);
    $s.master.gain.setTargetAtTime(0, $s.C.currentTime, .02);
    columna(-1);
    $s.acorde = null;
    $s.frases = {};
    marca(null, new Set());
    for (const d of I) if (d.ac || ['pandeiro', 'cuica', ...BRILLO].includes(d.id)) {
      pinta(d.id);
      estado(d.id);
    }
    if ($s.bpm0 !== null) {
      $s.S.bpm = $s.bpm0;
      $s.bpm0 = null;
    }
    $s.ultC = 0;
    enTiempo(-1);
    enParte(-1);
    if ($s.rec) setTimeout(() => $s.rec?.stop(), 150);
    draw();
  }
}

export function montar_Entrenar() {
  /* ---------- Entrenar: solo toques, viradas y llamadas que la banda ya usa ---------- */
  $s.E = null;
  $s.bpm0 = null;
  $s.tiempo = -1;
  $s.parada = false;
  $s.FIJO = '';
  /* La cuíca se luce: de vez en cuando, por una o dos vueltas, frasea más libre y más fuerte */
  $s.brillo = 0;
  $s.espera = 2;
  /* Platillos y carrilhão: solo a veces, para dar brillo. El platillo marca el comienzo de una sección (8 compases) o la vuelta de un silencio.
     El carrilhão se adelanta media vuelta a la sección que viene, o la abre. Después cada uno descansa varias vueltas */
  $s.pausa = {
    pratos: 0,
    carrilhao: 2
  };
  /* Quien llama: casi siempre un repique; también el pandeiro, el tantan o el tamborim. Las cuerdas llaman solo si no hay percusión que pueda */
  $s.ultimaLlamada = '';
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

