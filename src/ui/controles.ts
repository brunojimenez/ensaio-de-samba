import type { Ajustes } from '../ajustes';
import { $m } from '../motor/memoria';
import { $s } from '../estado';
import { toggle } from '../audio/programador';
import { hit, init } from '../audio/sonido';
import { SEC } from '../datos/armonia';
import { CUERPO, D, I, mano } from '../datos/instrumentos';
import { PRE } from '../datos/ritmos';
import { ajusta, store } from '../guardado';
import { capta, di, idioma } from '../i18n/idioma';
import { tr } from '../i18n/traducir';
import { acordeEn } from '../motor/armonia';
import { entra } from '../motor/banda';
import { pat } from '../motor/patrones';
import { draw } from './panel';
import { P } from './vista';
import { $, clone } from '../util';

export const bpm = (x: number) => {
  $s.S.bpm = Math.max(50, Math.min(160, Math.round(x)));
  if ($s.bpm0 !== null) $s.bpm0 = $s.S.bpm;
  draw();
};

export const LEV = [{
  vir: 0,
  es: 0,
  si: 0,
  dif: 0,
  mt: 0,
  ac: 0
}, {
  vir: 4,
  es: 2,
  si: 1,
  dif: 3
}];

export function montar_Cambio() {
  /* ---------- Cambio de idioma: guarda el texto en español de cada nodo fijo y lo vuelve a escribir ---------- */
  $s.fijos = [];
  $s.aviso = ['Los presets guardados quedan solo en este navegador.'];
  $('idi').onclick = e => {
    const l = (e.target as HTMLElement).closest('button')?.dataset.l;
    if (l) {
      store('rodaIdioma', l);
      idioma(l);
    }
  };
  for (const {
    id
  } of I) P[id].forEach((b, x) => b.onclick = () => {
    const i = $s.S.i[id],
      o = '.' + D[id].s.map(s => s[0]).join(''),
      a = [...pat(id)];
    a[x] = o[(o.indexOf(a[x]) + 1) % o.length];
    if (id === 'tantan') i.m = mano(id);
    i.c = a.join('');
    i.k = -1;
    draw();
  });
  $('strokes').onclick = e => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    init();
    $s.C.resume();
    const g = $s.C.createGain();
    g.gain.value = .7;
    g.connect($s.C.destination);
    hit($s.S.sel!, b.dataset.c!, $s.C.currentTime + .02, g, 1, acordeEn(0, 0));
  };
  for (const {
    id
  } of I) {
    $('d-' + id).onclick = () => {
      $s.S.i[id].on = !$s.S.i[id].on;
      if ($m.fuera.has(id)) entra(id);
      draw();
    };
    $('e-' + id).onclick = () => {
      $s.S.sel = $s.S.sel === id ? null : id;
      draw();
    };
  }
  $('ac').innerHTML = SEC.map((q, x) => `<option value="${x}">${q[0]}</option>`).join('');
  $('ac').onchange = e => {
    $s.S.ac = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('mt').onchange = e => {
    $s.S.mt = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('tono').onchange = e => {
    $s.S.tono = +(e.target as HTMLInputElement).value;
    draw();
  };
  for (const {
    id
  } of I) $('v-' + id).oninput = e => {
    $s.S.i[id].v = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('va').onchange = e => {
    $s.S.i[$s.S.sel!].va = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('m').innerHTML = CUERPO.map((q, x) => `<option value="${x}">${q[0]}</option>`).join('');
  $('m').onchange = e => {
    $s.S.i.tantan.m = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('k').onchange = e => {
    $s.S.i[$s.S.sel!].k = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('solo').onclick = () => {
    $s.solo = $s.solo === $s.S.sel ? null : $s.S.sel;
    draw();
  };
  for (const k of ['es', 'si', 'dif'] as const) ([...$(k).children] as HTMLElement[]).forEach((b, x) => b.onclick = () => {
    $s.S[k] = x;
    if (k === 'es') $m.fuera = $m.base = new Set();
    draw();
  });
  $('bpm').oninput = e => bpm(+(e.target as HTMLInputElement).value);
  $('dn').onclick = () => bpm($s.S.bpm - 1);
  $('up').onclick = () => bpm($s.S.bpm + 1);
  $('dn10').onclick = () => bpm($s.S.bpm - 10);
  $('up10').onclick = () => bpm($s.S.bpm + 10);
  $s.taps = [];
  $s.tapT = undefined;
  $('tap').onclick = () => {
    const n = performance.now();
    if (n - $s.taps.at(-1)! > 1500) $s.taps = [];
    $s.taps = [...$s.taps, n].slice(-5);
    if ($s.taps.length > 2) bpm(60000 * ($s.taps.length - 1) / (n - $s.taps[0]));
    $('tap').textContent = $s.taps.length > 2 ? tr('Listo: {0} BPM', $s.S.bpm) : tr('Sigue pulsando…');
    clearTimeout($s.tapT);
    $s.tapT = setTimeout(() => $('tap').textContent = tr('Pulsa al ritmo'), 1800);
  };
  for (const [k, f] of [['gp', 0], ['sw', 0], ['gv', 0], ['gr', 0], ['p', 1]] as [string, number][]) $(k).oninput = e => {
    (f ? $s.S.i[$s.S.sel!] : $s.S as any)[k] = +(e.target as HTMLInputElement).value;
    draw();
  };
  $('def').onclick = () => {
    const p = PRE.find(x => x[0] === $s.S.name);
    if (!p) return;
    I.forEach(d => $s.S.i[d.id].on = d.id in p[3]);
    $s.solo = null;
    draw();
  };
  $('all').onclick = () => {
    I.forEach(d => $s.S.i[d.id].on = true);
    draw();
  };
  $('none').onclick = () => {
    I.forEach(d => $s.S.i[d.id].on = false);
    $s.solo = null;
    draw();
  };
  $('save').onclick = () => {
    const n = $<HTMLInputElement>('nm').value.trim();
    if (!n || PRE.some(p => p[0] === n)) {
      di(n ? 'Ese nombre es de un preset de fábrica. Elige otro.' : 'Escribe un nombre para el preset.');
      return;
    }
    $s.S.name = n;
    $s.mine = [...$s.mine.filter((m: Ajustes) => m.name !== n), clone({
      ...$s.S,
      bpm: $s.bpm0 ?? $s.S.bpm
    })];
    di(store('roda1p', $s.mine) ? 'Guardado: {0}. Queda solo en este navegador.' : 'Este navegador no permite guardar. El preset dura hasta cerrar la página.', n);
    $<HTMLInputElement>('nm').value = '';
    draw();
  };
  $('del').onclick = () => {
    const n = $s.S.name;
    $s.mine = $s.mine.filter((m: Ajustes) => m.name !== n);
    store('roda1p', $s.mine);
    $s.S.name = '';
    di('Borrado: {0}.', n);
    draw();
  };
  $('real').onclick = () => {
    $s.S.real = true;
    $s.S.i[$s.S.sel!].z = 0;
    draw();
  };
  $('real2').onclick = () => {
    $s.S.real = true;
    $s.S.i[$s.S.sel!].z = 1;
    draw();
  };
  $('sint').onclick = () => {
    $s.S.real = false;
    draw();
  };
  [...$('vir').querySelectorAll('button')].forEach((b, x) => b.onclick = () => {
    $s.S.vir = x;
    draw();
  });
  $('play').onclick = toggle;
  addEventListener('keydown', e => {
    if (e.code === 'Space' && !/INPUT|SELECT|BUTTON/.test((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      toggle();
    }
  });
  if ($s.S.niv < 2) Object.assign($s.S, LEV[$s.S.niv]);
  /* cada botón dice su nivel en data-v: el orden en pantalla es Levada louca, Simple, Avanzado */
  ([...$('niv').children] as HTMLElement[]).forEach(b => b.onclick = () => {
    const x = +b.dataset.v!;
    $s.S.niv = x;
    if (x < 2) Object.assign($s.S, LEV[x]);
    $m.fuera = $m.base = new Set();
    draw();
  });
  capta();
  idioma($s.LG);
  $s.hot = window.claude?.hot;
  $s.hot?.snapshot(() => ({
    S: {
      ...$s.S,
      bpm: $s.bpm0 ?? $s.S.bpm
    },
    mine: $s.mine,
    nm: $<HTMLInputElement>('nm').value
  }));
  $s.hot?.ready?.((d: any) => {
    if (d?.S) {
      $s.S = ajusta(d.S);
      $s.S.real ??= true;
      $s.mine = d.mine.map(ajusta);
      $<HTMLInputElement>('nm').value = d.nm || '';
      draw();
    }
  });
}

