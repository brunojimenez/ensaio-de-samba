/* Vistas simples de los instrumentos: fichas, puntos y rueda. Cada botón calla o hace sonar al suyo.
   La lista completa sigue siendo la fuente: de sus filas salen el toque (cuadros) y el estado (off, calla, vira). */
import { alterna } from '../acciones';
import { apariencia, ponApariencia } from '../apariencia';
import type { Vista } from '../apariencia';
import { D } from '../datos/instrumentos';
import { $s } from '../estado';
import { tr } from '../i18n/traducir';
import { modoDe } from '../motor/modos';
import { $ } from '../util';
import { ART } from './dibujos';
import { FAMILIA, filas } from './panel';
import { P, alPintar } from './vista';

const FAM = [['graves', 'Graves'], ['peles', 'Pieles'], ['cordas', 'Cuerdas'], ['brilho', 'Brillos']];
const fam = (id: string) => FAMILIA[id] || 'peles';
const PASOS = Array.from({ length: 16 }, (_, x) => x);
const ESTADOS = ['off', 'calla', 'vira'];

const vista = (): Vista | 'fichas' => modoDe($s.S).entrena ? 'completa' : apariencia.nivel === 2 ? 'fichas' : apariencia.vista;
const visibles = () => filas().filter(f => !f.hidden).map(f => f.id.slice(2));
const golpe = (id: string, x: number) => { const c = P[id][x].classList; return c.contains('s0') ? 2 : c.contains('x') ? 1 : 0; };
const callado = (id: string) => { const c = $('r-' + id).classList; return c.contains('off') || c.contains('calla'); };

const dibujo = (id: string, clase = 'lin') => `<svg class="${clase}" viewBox="0 0 48 48" aria-hidden="true">${ART[id]}</svg>`;
const boton = (id: string, mas = '', d = dibujo(id)) => `<button data-id="${id}" style="--c:var(--${fam(id)})">${d}<b>${tr(D[id].n)}</b>${mas}</button>`;

const punto = (r: number, g: number) => `${(r * Math.cos(g * Math.PI / 180)).toFixed(1)} ${(r * Math.sin(g * Math.PI / 180)).toFixed(1)}`;
const arco = (r: number, x: number) => `M${punto(r, x * 22.5 - 99.65)}A${r} ${r} 0 0 1 ${punto(r, x * 22.5 - 80.35)}`;

function arma(v: Vista | 'fichas', l: string[]): string {
  if (v === 'fichas') return `<div class="vB">${l.map(id => boton(id, '', `<span class="disco">${dibujo(id)}${dibujo(id, 'lin luz')}</span>`)).join('')}</div>`;
  if (v === 'puntos') return `<div class="vA"><div class="n4" aria-hidden="true">${PASOS.map(x => `<i>${x % 4 ? '' : x / 4 + 1}</i>`).join('')}</div>${l.map(id => boton(id, `<span class="pt">${'<i></i>'.repeat(16)}</span><span class="rara">${tr('Suena solo a veces')}</span>`)).join('')}</div>`;
  const hay = FAM.filter(([f]) => l.some(id => fam(id) === f));
  return `<div class="vC"><svg viewBox="-226 -226 452 452" role="img" aria-label="${tr('Rueda de 16 cuadros')}">${hay.map(([f], k) => `<g data-f="${f}" style="--c:var(--${f})">${PASOS.map(x => `<path d="${arco(182 - k * 33, x)}"/>`).join('')}</g>`).join('')}${[1, 2, 3, 4].map((n, k) => `<text x="${[0, 212, 0, -212][k]}" y="${[-212, 0, 212, 0][k]}">${n}</text>`).join('')}<text class="ahora"></text></svg><div class="ch">${hay.map(([f, t]) => `<div><h3 style="--c:var(--${f})">${tr(t)}</h3><div class="g">${l.filter(id => fam(id) === f).map(id => boton(id)).join('')}</div></div>`).join('')}</div></div>`;
}

let firma = '', col = -1, pedido = false;
const botones = new Map<string, HTMLElement>();

/** Rehace la vista si cambiaron los instrumentos; si no, solo pone al día estados y golpes, y el foco no se pierde */
export function dibujaFichas(): void {
  pedido = false;
  const v = vista(), caja = $('fichas'), simple = v !== 'completa';
  document.body.classList.toggle('simple', simple);
  caja.hidden = !simple;
  for (const b of $('vista').children as HTMLCollectionOf<HTMLElement>) b.setAttribute('aria-pressed', String(b.dataset.vista === v));
  if (!simple) return;
  const l = visibles(), q = [v, $s.LG, $s.CL, ...l].join();
  if (q !== firma) {
    firma = q;
    const foco = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('#fichas [data-id]')?.dataset.id;
    caja.innerHTML = arma(v, l);
    botones.clear();
    for (const b of caja.querySelectorAll<HTMLElement>('[data-id]')) botones.set(b.dataset.id!, b);
    if (foco) botones.get(foco)?.focus({ preventScroll: true });
  }
  for (const [id, b] of botones) {
    const r = $('r-' + id).classList, off = r.contains('off');
    for (const e of ESTADOS) b.classList.toggle(e, r.contains(e));
    b.setAttribute('aria-pressed', String(!off));
    b.setAttribute('aria-label', tr('{0} suena', tr(D[id].n)));
    b.title = tr(off ? 'Hacer sonar' : 'Silenciar');
    if (v !== 'puntos') continue;
    const g = PASOS.map(x => golpe(id, x));
    b.classList.toggle('sola', !g.some(Boolean));
    [...b.querySelector('.pt')!.children].forEach((i, x) => { i.classList.toggle('s', g[x] === 2); i.classList.toggle('x', g[x] === 1); });
  }
  if (v === 'rueda') for (const g of caja.querySelectorAll<SVGElement>('[data-f]')) {
    const de = l.filter(id => fam(id) === g.dataset.f && !callado(id));
    [...g.children].forEach((p, x) => p.setAttribute('data-h', String(Math.max(0, ...de.map(id => golpe(id, x))))));
  }
  marcaPaso(col);
}

/** Varios cambios en el mismo cuadro de pantalla se dibujan una sola vez */
function pide(): void {
  if (pedido) return;
  pedido = true;
  requestAnimationFrame(dibujaFichas);
}

const caen = (x: number): Element[] => {
  const v = vista();
  return v === 'puntos' ? [...botones.values()].map(b => b.querySelector('.pt')!.children[x])
    : v === 'rueda' ? [...$('fichas').querySelectorAll('[data-f]')].map(g => g.children[x]) : [];
};
let marcados: Element[] = [];
function marcaPaso(x: number): void {
  for (const e of marcados) e.classList.remove('n');
  marcados = x < 0 || $('fichas').hidden ? [] : caen(x);
  for (const e of marcados) e.classList.add('n');
  const t = $('fichas').querySelector('.ahora');
  if (t) t.textContent = x < 0 ? '' : String((x >> 2) + 1);
}

/** El disco se enciende con su color en cada golpe. Solo cambian opacidad y tamaño: los mueve la tarjeta gráfica y no le quitan tiempo al audio */
function enciende(id: string, fuerte: boolean): void {
  const disco = botones.get(id)?.querySelector('.disco');
  if (!disco) return;
  const t = { duration: fuerte ? 320 : 180, easing: 'ease-out' };
  disco.lastElementChild!.animate([{ opacity: fuerte ? 1 : .45 }, { opacity: 0 }], t);
  if (!$s.calm.matches) disco.animate([{ transform: `scale(${fuerte ? 1.07 : 1.02})` }, { transform: 'none' }], t);
}

function paso(x: number): void {
  col = x;
  if (apariencia.nivel === 1 || $('fichas').hidden) return;
  marcaPaso(x);
  if (x >= 0 && vista() === 'fichas') for (const id of botones.keys()) {
    const g = golpe(id, x);
    if (g && !callado(id)) enciende(id, g === 2);
  }
}

/** Lleva el foco al instrumento recién agregado, en la vista que esté puesta */
export const enfoca = (id: string): void => (document.body.classList.contains('simple') ? botones.get(id) : $('d-' + id))?.focus({ preventScroll: true });

export function montar_Fichas(): void {
  alPintar.cambia = pide;
  alPintar.paso.push(paso);
  $('vista').onclick = e => {
    const v = (e.target as HTMLElement).closest('button')?.dataset.vista;
    if (!v) return;
    ponApariencia({ vista: v as Vista });
    dibujaFichas();
  };
  $('fichas').onclick = e => {
    const id = (e.target as HTMLElement).closest('button')?.dataset.id;
    if (id) alterna(id);
  };
}
