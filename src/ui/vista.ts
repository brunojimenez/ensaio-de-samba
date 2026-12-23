import type { Acorde } from '../datos/armonia';
import { $s } from '../estado';
import { oido } from '../audio/sonido';
import type { Evento } from '../estado';
import type { Entreno, Parte, Virada } from '../motor/memoria';
import { ENES, NOTAS, PTBR, SEC } from '../datos/armonia';
import { D, I, SUF } from '../datos/instrumentos';
import { PN } from '../datos/ritmos';
import { tr } from '../i18n/traducir';
import { tonal, vueltaDe } from '../motor/armonia';
import { cerrando, donde, enCan } from '../motor/cancion';
import { tema } from '../motor/tema';
import { modoDe } from '../motor/modos';
import { FA } from '../motor/entrenar';
import { audible, conEscala, cuerpo, pat } from '../motor/patrones';
import { ESCALAS, nombresEscala } from '../datos/escalas';
import { notaBrazo } from './brazo';
import { anuncia } from '../motor/vuelta';
import { $, mod } from '../util';
import type { Control } from '../util';

export const suena = (n: number) => mod(Math.round($s.S.tono + $s.S.gp) + n);

export const cifra = ([r, t]: Acorde) => NOTAS[suena(2 + r)] + SUF[t];

/** En una escala cada nota usa la letra de su grado, igual que en el dibujo del brazo */
const nombreNota = (m: number): string => {
  const n = suena(m), { es, no } = $s.S.ent;
  const k = conEscala() ? ESCALAS[es].s.findIndex(x => mod(no + x) === n) : -1;
  return k < 0 ? NOTAS[n] : nombresEscala(es, no)[k];
};

export const P: Record<string, HTMLElement[]> = {};

/** La vista simple (fichas.ts) y los rayos (niveles.ts) se enteran por aquí de qué cambió y de cada paso */
export const alPintar: { cambia: () => void; paso: ((x: number) => void)[] } = { cambia: () => {}, paso: [] };

/* cuadros de cada instrumento */
export const otra = () => $s.vira?.id === 'tantan' ? '' : cuerpo($s.frases);

export function pinta(id: string): void {
  if (id === 'tantan') {
    const o = otra();
    P[id].forEach((b, x) => b.classList.toggle('dos', o[x] === 't'));
  }
  const w = $s.vira?.id === id ? $s.vira : $s.frases[id],
    p = w ? [...w.p].map((c, x) => c === '-' ? pat(id)[x] : c) : pat(id),
    d = D[id];
  let otro = false;
  P[id].forEach((b, x) => {
    const c = p[x],
      k = c === 'n' ? nombreNota(w!.m![x]!) : c;
    if (b.dataset.c === k) return;
    b.dataset.c = k;
    otro = true;
    const n = c === 'n' ? 0 : d.s.findIndex(s => s[0] === c);
    b.textContent = n < 0 ? '' : k;
    b.classList.toggle('x', n > 0);
    b.classList.toggle('s0', n === 0);
    b.setAttribute('aria-label', tr('{0}, paso {1}: {2}', tr(d.n), x + 1, c === 'n' ? tr('nota {0}', k) : tr(n < 0 ? 'silencio' : d.s[n][1])));
  });
  if (otro) alPintar.cambia();
}

export function estado(id: string): void {
  const i = $s.S.i[id],
    tren = modoDe($s.S).entrena,
    on = tren ? audible(id) : i.on,
    sl = tren ? null : $s.solo,
    v = $s.vira?.id === id,
    r = $('r-' + id),
    mu = $s.mudos && !v && on,
    q = mu || on && !sl && $s.calla.has(id),
    f = $s.frases[id];
  const fuera = !on && sl !== id,
    espera = !!sl && sl !== id && on;
  let t = fuera ? 'Mudo' : v ? $s.mudos ? '¡Llamada!' : '¡Virada!' : sl === id ? 'Solo' : sl && on ? 'En espera' : mu ? 'Silencio' : q ? 'Descansa' : i.k < 0 ? 'Mi toque' : D[id].t[i.k][0];
  if (on && !q && !v) t = f?.r || f?.n || t;
  /* el acorde va primero: si el nombre del toque no cabe, se corta el toque */
  $('t-' + id).textContent = (D[id].ac && $s.acorde && on && !q && !espera ? cifra($s.acorde) + ' · ' : '') + tr(t);
  $('e-' + id).title = tr(i.k < 0 ? 'Mi toque' : D[id].t[i.k][0]);
  r.classList.toggle('vira', v);
  r.classList.toggle('calla', q || espera);
  r.classList.toggle('solo', sl === id);
  r.classList.toggle('off', fuera);
  alPintar.cambia();
}

export function marca(v: Virada | null, f: Set<string> = $s.calla, m = false) {
  if (m !== $s.mudos) {
    $s.mudos = m;
    $s.vira = v;
    $s.calla = f;
    for (const {
      id
    } of I) {
      pinta(id);
      estado(id);
    }
    return;
  }
  if (v !== $s.vira) {
    const a = $s.vira;
    $s.vira = v;
    for (const y of [a, v]) if (y) {
      pinta(y.id);
      estado(y.id);
    }
  }
  if (f !== $s.calla) {
    const a = $s.calla;
    $s.calla = f;
    for (const id of new Set([...a, ...f])) estado(id);
  }
}
/* Guía para contar: 4 números de 8 cuadros (2 vueltas). Cada tiempo son 4 cuadros; el grave del surdo cae en los pares */

/* Guía para contar: 4 números de 8 cuadros (2 vueltas). Cada tiempo son 4 cuadros; el grave del surdo cae en los pares */
export function cuenta(c: number, x: number, sec = '', w: Parte | null = null, e: Entreno | null = null): void {
  const r = w && !w.fin ? w.j : c,
    n = x < 0 ? -1 : r % 2 * 4 + (x >> 2),
    a = c - r % 2,
    l = [...$('cu').children] as HTMLElement[],
    /* la parte termina en el 2 (el breque): el 3 y el 4 no van a sonar */
    corta = x >= 0 && !!w && !w.fin && r % 2 === 0 && r === w.n - 1,
    /* el final avisa con color, número a número, y el golpe enciende la tira entera en su rosado de siempre.
       hasta: cuántos números de esta tira faltan para el golpe; 0 si no viene */
    golpe = !!w?.fin,
    hasta = x < 0 || golpe || !(enCan() || cerrando(a)) ? 0 : donde(a + 1).fin ? 2 : donde(a + 2).fin ? 4 : 0,
    an = [anuncia(a), corta ? '' : anuncia(a + 1)];
  const g = n < 0 ? -1 : n >> 1,
    q = (n & 1) * 4 + x % 4;
  l.forEach((p, k) => {
    const w = an[k >> 1],
      y = k === g;
    p.classList.toggle('ya', y);
    p.classList.toggle('vi', !!w);
    p.classList.toggle('nada', corta && k > 1);
    p.dataset.q = String(Math.max(0, hasta - k));
    ([...p.children] as HTMLElement[]).forEach((b, z) => {
      b.classList.toggle('on', y && z === q);
      b.classList.toggle('ido', golpe || k < g || y && z <= q);
    });
  });
  $('cu').classList.toggle('va', x >= 0);
  ([...$('rg').children] as HTMLElement[]).forEach((b, k) => {
    const t = k % 4 ? ' eya'[k % 4] : String((k >> 2) + 1);
    if (b.textContent !== t) b.textContent = t;
    b.classList.toggle('now', k === x);
  });
  const [y, z] = an.map(s => s && tr(s)),
    av = !y && !z ? '' : y === z ? tr('{0} del 1 al 4', y) : [y && tr('{0} en el 1 y el 2', y), z && tr('{0} en el 3 y el 4', z)].filter(Boolean).join(', ');
  const tx = x < 0 ? tr('Cada número son 8 cuadros. Cuenta 1, 2, 3, 4 y vuelve al 1.') : (e ? [tr(FA[e.f!]), tr('Ronda {0}', e.rn + 1), tr('Después: {0}', tr(FA[e.sig!]))] : w ? [tr(w.fin ? 'Final' : PN[w.t]), !w.fin && tr('compás {0} de {1}', w.j * 2 + (x >> 3) + 1, w.n * 2), !w.fin && av] : [tr('Ronda {0} de 4', a / 2 % 4 + 1), sec, av]).filter(Boolean).join(' · ');
  if ($('cuI').textContent !== tx) $('cuI').textContent = tx;
}
/* Cuenta de entrada: 1, 2, 3, 4 */

/* Cuenta de entrada: 1, 2, 3, 4 */
export function entrada(k: number): void {
  ([...$('cu').children] as HTMLElement[]).forEach((p, x) => {
    p.classList.toggle('ya', x === k - 1);
    ([...p.children] as HTMLElement[]).forEach(b => b.classList.toggle('ido', x < k));
  });
  $('cu').classList.add('va');
  $('cuI').textContent = tr('Entrada: {0}', k);
  if (modoDe($s.S).entrena) {
    $('faT').textContent = k as unknown as string;
    $('fase').dataset.f = '';
  }
}

/** Marca la parte k, la que suena */
export function enParte(k: number): void {
  ([...$(modoDe($s.S).id === 'temas' ? 'teP' : 'paL').children] as HTMLElement[]).forEach((b, x) => {
    const nueva = x === k && !b.classList.contains('ya'), l = b.parentElement!;
    b.classList.toggle('ya', x === k);
    /* la parte que suena queda a la vista, sin mover la página */
    if (nueva && l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - l.offsetLeft - 20, behavior: $s.calm.matches ? 'auto' : 'smooth' });
  });
}

export function fase(e?: Entreno | null): void {
  const f = $('fase');
  f.dataset.f = (e ? e.f : '') as string;
  const t = e ? tr(FA[e.f!]) : tr(D[$s.S.ent.id].n.replace(' 1', ''));
  if ($('faT').textContent !== t) $('faT').textContent = t;
  const i = e ? tr('Ronda {0}', e.rn + 1) + ' · ' + tr('Después: {0}', tr(FA[e.sig!])) : tr('Toma tu instrumento y aprieta Tocar. Primero escuchas, después repites lo mismo.');
  if ($('faI').textContent !== i) $('faI').textContent = i;
}
/* Los acordes de la secuencia o, si el tono cambia, los del tramo que suena */

export const nombreTono = (n: number): string => ($s.LG === 'pt' ? PTBR : $s.LG === 'en' ? NOTAS : ENES)[mod(n)];

export const tonoDe = (o: number, m?: boolean) => m ? tr('{0} menor', nombreTono(2 + $s.S.tono + o)) : nombreTono(2 + $s.S.tono + o);

export function cifras(c: number, x = -1) {
  let a = 0,
    n = SEC[$s.S.ac][1].length;
  const cambia = !!$s.S.mt || !!tema();
  if (cambia) {
    if (enCan()) {
      const w = donde(c);
      if (w.fin) return;
      a = c - w.j;
      n = w.n;
    } else {
      a = c - c % 8;
      n = 8;
    }
  }
  const t = cambia ? tonal(a) : null,
    v = Array.from({
      length: n
    }, (_, k) => vueltaDe(a + k).map(cifra).join(' ')),
    k = v.join('|') + (t ? tonoDe(t.o, t.m) : ''),
    el = $('cifras');
  if (el.dataset.c !== k) {
    el.dataset.c = k;
    el.innerHTML = (t ? `<b>${tonoDe(t.o, t.m)}</b>` : '') + v.map(z => `<span>${z}</span>`).join('');
  }
  const y = x < 0 ? -1 : cambia ? x - a : x % n;
  [...el.querySelectorAll('span')].forEach((b, k) => {
    const s = k === y;
    if (s && !b.classList.contains('ya') && el.scrollWidth > el.clientWidth) el.scrollLeft = b.offsetLeft - el.offsetLeft - 60;
    b.classList.toggle('ya', s);
  });
}

export function enTiempo(n: number): void {
  [...$('t4').querySelectorAll('.t')].forEach((l, x) => l.classList.toggle('ya', x === n));
}

export function columna(x: number): void {
  for (const id in P) {
    P[id][$s.col]?.classList.remove('now');
    P[id][x]?.classList.add('now');
  }
  $s.col = x;
  for (const f of alPintar.paso) f(x);
}

/* Cada cuadro de pantalla: saca de la cola lo que ya sonó y muestra lo último */
export function frame(): void {
  if (!$s.playing) return;
  let e: Evento | undefined;
  const t = oido();
  while ($s.Q.length && $s.Q[0].t <= t) {
    e = $s.Q.shift()!;
    if (e.tipo === 'cuenta') continue;
    if (!$s.calm.matches && !document.body.classList.contains('simple')) for (const id of e.golpean) $('e-' + id).firstElementChild!.animate([{
      transform: 'scale(1.09)'
    }, {
      transform: 'none'
    }], {
      duration: 130
    });
  }
  if (e?.tipo === 'cuenta') entrada(e.k);else if (e) {
    marca(e.V, e.fuera, e.parada);
    enTiempo(e.tiempo);
    cuenta(e.c, e.x, e.seccion, e.parte, e.E);
    if (e.parte) enParte(e.parte.fin ? -1 : e.parte.k);
    if (modoDe($s.S).entrena) fase(e.E);
    if (conEscala()) notaBrazo(e.F.cavaquinho?.m?.[e.x]);
    if ($s.bpm0 !== null && +$('bpmO').textContent! !== e.bpm) $<Control>('bpmO').textContent = $<Control>('bpm').value = e.bpm;
    const nf = e.F !== $s.frases;
    if (nf || e.acorde !== $s.acorde) {
      const a = $s.frases;
      $s.frases = e.F;
      $s.acorde = e.acorde;
      if (a._c !== $s.frases._c || a._m !== $s.frases._m) pinta('tantan');
      for (const d of I) if (d.ac || a[d.id] || $s.frases[d.id]) {
        if (a[d.id] || $s.frases[d.id]) pinta(d.id);
        estado(d.id);
      }
      $s.ultC = e.c;
      cifras($s.ultC, e.c + +(e.x > 14));
    }
    /* al final: los que se encienden leen el toque de esta vuelta */
    columna(e.x);
  }
  requestAnimationFrame(frame);
}
