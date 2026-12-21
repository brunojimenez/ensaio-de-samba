// @ts-nocheck: código heredado; los tipos se agregan de a poco (ver docs/ARQUITECTURA.md)
import { $m } from '../motor/memoria';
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
      ac = acordeEn($m.ciclo - 1, $s.step),
      t = Math.max($s.C.currentTime, $s.next + OFF[$s.step % 4] * d * $s.S.sw / 100),
      hits = [];
    const calladoYo = $s.S.modo === 2 && $m.E?.f === 1;
    for (const {
      id
    } of I) {
      if ($m.fuera.has(id)) continue;
      const vv = $m.V?.id === id ? $m.V : $m.F[id],
        en = $m.parada && $m.V && $s.step === 14 && MARCA.includes(id),
        tu = $m.parada && $m.corte.t.includes($s.step);
      if ($m.parada && ($m.V?.id !== id && !en && !tu || BRILLO.includes(id)) && !($m.golpe && $m.F[id])) continue;
      const v = vv && vv.p[$s.step] !== '-',
        c = en ? 'O' : v ? vv.p[$s.step] : $m.parada && ($m.golpe || $m.corte.t.length > 1) ? D[id].s[0][0] : pat(id)[$s.step];
      if (c !== '.' && calladoYo && id === $s.S.ent.id) {
        hits.push(id);
        continue;
      }
      if (c !== '.') {
        hit(id, c, Math.max($s.C.currentTime, t + (Math.random() - .5) * .005), $s.G[id], ($m.V?.id === id && v ? 1.2 : 1) * nivel(id, $m.ciclo - 1, $s.step), ac, vv?.m?.[$s.step]);
        if (audible(id)) hits.push(id);
      }
    }
    if (cuerpo($m.F)[$s.step] === 't' && !$m.parada && $m.V?.id !== 'tantan' && !$m.fuera.has('tantan') && !(calladoYo && $s.S.ent.id === 'tantan')) {
      hit('tantan', 't', Math.max($s.C.currentTime, t + (Math.random() - .5) * .006), $s.G.tantan, 1.4 * nivel('tantan', $m.ciclo - 1, $s.step));
      if (audible('tantan') && !hits.includes('tantan')) hits.push('tantan');
    }
    $s.Q.push([t, $s.step, hits, $m.V, $m.fuera, $m.tiempo, $m.parada, ac, $m.F, $m.ciclo - 1, $m.seccion, $m.parte, $s.S.modo === 2 ? $m.E : null, $s.S.bpm]);
    if (pulso() && $s.step % 4 === 0) clic(t, $s.step ? .45 : .8);
    if ($m.golpe && !$s.step && !CAN().rep) $s.acaba = t + 2.6;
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
  $m.E = $m.parte = null;
  $m.golpe = false;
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
    $m.ciclo = $m.cadena = 0;
    $m.V = null;
    $m.F = {};
    $m.parada = false;
    $m.fuera = $m.base = new Set();
    $m.destaca = null;
    $m.brillo = 0;
    $m.espera = 2;
    $m.pausa = {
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
    carrilhao: 2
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

