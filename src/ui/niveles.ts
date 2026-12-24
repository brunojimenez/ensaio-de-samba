/* El menú de arriba, el selector de ritmo con sus rayos y el color de fondo.
   Ritmo e Instrumentos muestran la misma banda que Estudio, con menos controles. */
import { cantaEncima, eligePreset, ponModo } from '../acciones';
import type { Ajustes } from '../ajustes';
import { apariencia, ponApariencia } from '../apariencia';
import type { Color } from '../apariencia';
import { toggle } from '../audio/programador';
import { ENCIMA, enlacesDe } from '../datos/encima';
import { D } from '../datos/instrumentos';
import { PRE, SENA } from '../datos/ritmos';
import { $s } from '../estado';
import { tr } from '../i18n/traducir';
import { $ } from '../util';
import { alPintar } from './vista';

/** Los botones del menú, en orden: cuánto muestran y en qué modo dejan a la banda */
export const LUGARES: { nivel: 1 | 2 | 3; modo: number }[] = [{ nivel: 1, modo: 0 }, { nivel: 2, modo: 0 }, { nivel: 3, modo: 0 }, { nivel: 3, modo: 2 }, { nivel: 3, modo: 1 }, { nivel: 3, modo: 3 }];

const hijos = (id: string) => [...$(id).children] as HTMLElement[];

/** Golpe de cada paso: s el principal, x los demás, vacío si calla */
export type Golpe = 's' | 'x' | '';
const golpes = (id: string, toque: string): Golpe[] => [...toque].slice(0, 16).map(c => {
  const n = D[id].s.findIndex(s => s[0] === c);
  return n < 0 ? '' : n ? 'x' : 's';
});

/* En un ritmo propio manda el primero de estos que suene */
const QUIEN = ['tamborim', 'tantan', 'repinique', 'agogo', 'palmas', 'pandeiro', 'aro', 'surdo'];

/** El dibujo de una banda cualquiera, según lo que suena en ella */
export function gestoDeBanda(i: Ajustes['i']): Golpe[] {
  const id = QUIEN.find(q => i[q]?.on);
  return id ? golpes(id, i[id].k < 0 ? i[id].c! : D[id].t[i[id].k][1]) : Array(16).fill('');
}

/** Los 16 golpes que dibujan un ritmo de fábrica: el toque real del instrumento que más lo distingue */
export function gestoDe(x: number): Golpe[] {
  const [n, , , toques] = PRE[x], id = SENA[n];
  return golpes(id, D[id].t[toques[id]!][1]);
}

const nombre = (x: number) => x < 0 ? $s.S.name || tr('Mi ritmo') : x < PRE.length ? tr(PRE[x][0]) : $s.mine[x - PRE.length].name;
const gesto = (x: number) => x < 0 ? gestoDeBanda($s.S.i) : x < PRE.length ? gestoDe(x) : gestoDeBanda($s.mine[x - PRE.length].i);
const cuantos = () => PRE.length + $s.mine.length;
/** El ritmo puesto, o -1 si es uno propio que se borró y sigue sonando */
const elegido = () => [...PRE.map(p => p[0]), ...$s.mine.map(m => m.name)].indexOf($s.S.name);
const vecino = (d: number) => (Math.max(elegido(), d < 0 ? 0 : -1) + d + cuantos()) % cuantos();
const cuadros = (g: Golpe[]) => g.map(c => `<i class="${c}"></i>`).join('');

function abreLista(v: boolean): void {
  const l = $('presets'), s = $('sel');
  if (v) l.style.top = s.offsetTop + s.offsetHeight + 6 + 'px';
  l.hidden = !v;
  $('nomR').setAttribute('aria-expanded', String(v));
}

/* «Para cantar encima»: títulos conocidos que calzan con el ritmo */
function abreEncima(v: boolean): void {
  const l = $('encL'), b = $('encB');
  if (v) l.style.top = b.offsetTop + b.offsetHeight + 6 + 'px';
  l.hidden = !v;
  b.setAttribute('aria-expanded', String(v));
}

function dibujaEncima(): void {
  const l = ENCIMA[$s.S.name] ?? [], t = $s.S.encima?.t, p = document.createElement('p');
  $('encB').hidden = !l.length;
  $('encB').classList.toggle('va', !!t);
  $('encT').textContent = t ?? tr('Para cantar encima');
  const c = l.find(x => x.t === t);
  $('encG').hidden = !c;
  if (c) {
    const { oir, letra } = enlacesDe(c);
    $<HTMLAnchorElement>('encO').href = oir;
    $<HTMLAnchorElement>('encV').href = letra;
  }
  p.textContent = tr('Tú cantas y la banda te acompaña solo con percusión. Toca el mismo título otra vez y vuelven los demás.');
  $('encL').replaceChildren(p, ...l.map(c => {
    const b = document.createElement('button'), n = document.createElement('span'), de = document.createElement('small');
    n.textContent = c.t;
    de.textContent = c.de + (c.nota ? '. ' + tr(c.nota) : '');
    b.append(n, de);
    b.setAttribute('aria-pressed', String(c.t === t));
    b.onclick = () => {
      abreEncima(false);
      cantaTitulo($s.S.name, c.t);
    };
    return b;
  }));
}

function abrePaleta(v: boolean): void {
  $('paleta').hidden = !v;
  $('colB').setAttribute('aria-expanded', String(v));
}

let firma = '';
/** Se llama en cada cambio de la banda: solo rehace los ritmos si cambió algo de ellos */
export function dibujaNiveles(): void {
  /* un ensayo guardado en Canciones, por ejemplo, manda sobre el nivel guardado */
  if ($s.S.modo && apariencia.nivel < 3) ponApariencia({ nivel: 3 });
  const { nivel } = apariencia, { modo } = $s.S;
  $('ani').style.setProperty('--compas', (240 / $s.S.bpm).toFixed(2) + 's');
  hijos('lugares').forEach((b, x) => b.setAttribute('aria-pressed', String(LUGARES[x].nivel === nivel && LUGARES[x].modo === modo)));
  const y = elegido(), n = cuantos();
  const g = gesto(y), q = [y, nombre(y), $s.LG, $s.S.encima?.t, g.join('.'), ...$s.mine.map(m => m.name + m.bpm + gestoDeBanda(m.i).join('.'))].join('|');
  if (q === firma) return;
  firma = q;
  $('nomT').textContent = nombre(y);
  dibujaEncima();
  $('veA').textContent = nombre(vecino(-1));
  $('veS').textContent = nombre(vecino(1));
  $('hue').innerHTML = cuadros(g);
  $('rayos').innerHTML = g.map((c, x) => `<line class="${c}" x1="132" x2="${132.01 + (c === 's' ? 44 : c ? 22 : 0)}" transform="rotate(${x * 22.5 - 90})" style="--x:${x}"/>`).join('');
  $('presets').replaceChildren(...Array.from({ length: n }, (_, x) => {
    const b = document.createElement('button'), t = document.createElement('span'), bpm = document.createElement('small'), h = document.createElement('span');
    t.textContent = nombre(x);
    bpm.textContent = (x < PRE.length ? PRE[x][1] : $s.mine[x - PRE.length].bpm) + ' BPM';
    h.className = 'huella';
    h.innerHTML = cuadros(gesto(x));
    b.append(t, bpm, h);
    b.setAttribute('aria-pressed', String(x === y));
    b.onclick = () => { eligePreset(x); abreLista(false); $('nomR').focus(); };
    return b;
  }));
  paso($s.col);
}

let marcados: Element[] = [];
function paso(x: number): void {
  for (const e of marcados) e.classList.remove('n');
  marcados = x < 0 ? [] : [$('rayos').children[x], $('hue').children[x]];
  for (const e of marcados) e.classList.add('n');
}

function ponLugar(x: number): void {
  const { nivel, modo } = LUGARES[x];
  ponApariencia({ nivel });
  abreLista(false);
  abreEncima(false);
  if (modo !== $s.S.modo) {
    if ($s.playing) toggle();
    ponModo(modo);
  } else {
    dibujaNiveles();
    alPintar.cambia();
  }
  scrollTo(0, 0);
}

/** Para lo que suena y deja el título listo en Ritmo. No parte sola: antes conviene oír el original. El título que ya estaba se suelta */
export function cantaTitulo(ritmo: string, t: string): void {
  if ($s.playing) toggle();
  const suelta = apariencia.nivel === 1 && $s.S.encima?.t === t;
  ponLugar(0);
  if ($s.S.name !== ritmo) eligePreset(PRE.findIndex(p => p[0] === ritmo));
  if (suelta || $s.S.encima?.t !== t) cantaEncima(t);
  $('encB').focus();
}

export function montar_Niveles(): void {
  alPintar.paso.push(paso);
  hijos('lugares').forEach((b, x) => b.onclick = () => ponLugar(x));
  $('encB').onclick = () => abreEncima($('encL').hidden);
  /* el original y la banda a la vez no se entienden */
  $('encO').onclick = () => { if ($s.playing) toggle(); };
  $('nomR').onclick = () => abreLista($('presets').hidden);
  $('flA').onclick = $('veA').onclick = () => eligePreset(vecino(-1));
  $('flS').onclick = $('veS').onclick = () => eligePreset(vecino(1));
  /* deslizar con el dedo sobre el nombre o los rayos también cambia el ritmo */
  for (const id of ['sel', 'ani']) {
    let x0 = NaN, y0 = 0;
    $(id).addEventListener('pointerdown', e => { x0 = e.pointerType === 'touch' ? e.clientX : NaN; y0 = e.clientY; });
    $(id).addEventListener('pointerup', e => {
      const d = e.clientX - x0;
      x0 = NaN;
      if (Math.abs(d) > 60 && Math.abs(e.clientY - y0) < 50 && $s.S.modo !== 3) eligePreset(vecino(d < 0 ? 1 : -1));
    });
  }
  /* color de fondo */
  const colores = hijos('paleta'), marca = () => colores.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === apariencia.color)));
  marca();
  $('colB').onclick = () => abrePaleta($('paleta').hidden);
  colores.forEach(b => b.onclick = () => { ponApariencia({ color: b.dataset.color as Color }); marca(); abrePaleta(false); $('colB').focus(); });
  addEventListener('pointerdown', e => {
    const t = e.target as HTMLElement;
    if (!t.closest('#presets,#nomR')) abreLista(false);
    if (!t.closest('#encL,#encB')) abreEncima(false);
    if (!t.closest('#color')) abrePaleta(false);
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!$('presets').hidden) { abreLista(false); $('nomR').focus(); }
    if (!$('encL').hidden) { abreEncima(false); $('encB').focus(); }
    if (!$('paleta').hidden) { abrePaleta(false); $('colB').focus(); }
  });
}
