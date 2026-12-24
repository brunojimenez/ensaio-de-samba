/* Pantalla de Canciones: la lista con buscador y orden, y las partes de la canción elegida. */
import { alternaRepite, eligeTema } from '../acciones';
import { toggle } from '../audio/programador';
import { CANCIONES, TRADICIONAL, buscaCanciones, partesDe } from '../datos/canciones';
import type { Orden } from '../datos/canciones';
import { ENCIMA, buscaEncima } from '../datos/encima';
import { PD, PN } from '../datos/ritmos';
import { $s } from '../estado';
import { tr } from '../i18n/traducir';
import { modoDe } from '../motor/modos';
import { $, DE } from '../util';
import type { Control } from '../util';
import { cantaTitulo } from './niveles';
import { nombreTono } from './vista';

const dura = (id: string, bpm: number) => DE(partesDe(id).reduce((a, x) => a + x[1] / 2, 0) * 240 / bpm);

function dibujaLista(): void {
  const ids = buscaCanciones($<HTMLInputElement>('teB').value, $<Control>('teO').value as Orden);
  $('teL').innerHTML = ids.map(id => {
    const c = CANCIONES[id];
    return `<li><button data-t="${id}" aria-pressed="${id === $s.S.tema}"><b>${c.nombre}</b><span>${tr(c.autor)}, ${c.anio}</span><span>${nombreTono(2 + c.tono)} · ${dura(id, c.bpm)}</span></button></li>`;
  }).join('');
  $('teN').hidden = ids.length > 0;
}

/* los títulos conocidos: sin melodía, para que cante el usuario */
function dibujaParaCantar(): void {
  const r = $<Control>('tcR'), puesto = String(r.value);
  r.innerHTML = `<option value="">${tr('Todos los ritmos')}</option>` + Object.keys(ENCIMA).map(n => `<option value="${n}">${tr(n)}</option>`).join('');
  r.value = puesto;
  const l = buscaEncima($<HTMLInputElement>('tcB').value, puesto);
  $('tcL').innerHTML = l.map(c => `<li><button data-t="${c.t}" data-r="${c.ritmo}"><b>${c.t}</b><span>${c.de}${c.nota ? '. ' + tr(c.nota) : ''}</span><span>${tr(c.ritmo)}</span></button></li>`).join('');
  $('tcN').hidden = l.length > 0;
}

function abreLista(cantar: boolean): void {
  $('teA').hidden = cantar;
  $('teC').hidden = !cantar;
  [...$('teM').children].forEach((b, x) => b.setAttribute('aria-pressed', String(!!x === cantar)));
}

export function dibujaCanciones(): void {
  if (modoDe($s.S).id !== 'temas') return;
  const id = $s.S.tema, c = CANCIONES[id];
  dibujaLista();
  if ($('tcL').dataset.lg !== $s.LG) { $('tcL').dataset.lg = $s.LG; dibujaParaCantar(); }
  $('teI').innerHTML = `${c.autor === TRADICIONAL ? tr('Música tradicional, sin autor conocido. Se publicó en {0}. La melodía la toca el cavaquinho.', c.anio) : tr('Música de {0}, {1}. La melodía la toca el cavaquinho.', c.autor, c.anio)} ${tr('Partitura:')} <a href="${c.url}">${c.fuente}</a>`;
  $('teR').setAttribute('aria-pressed', $s.S.can.rep as unknown as string);
  $('teD').textContent = tr('Dura {0}', dura(id, $s.S.bpm));
  const k = id + $s.LG + $s.CL;
  if ($('teP').dataset.c === k) return;
  $('teP').dataset.c = k;
  $('teP').innerHTML = partesDe(id).map(([t, n]) => `<li title="${tr(PD[t])}"><b>${tr(PN[t])}</b><span>${tr('{0} compases', n)}</span></li>`).join('');
}

export function montar_Canciones(): void {
  $('teB').oninput = $('teO').onchange = dibujaLista;
  $('teR').onclick = alternaRepite;
  ([...$('teM').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => abreLista(!!x));
  $('tcB').oninput = $('tcR').onchange = dibujaParaCantar;
  $('tcL').onclick = e => {
    const { t, r } = (e.target as HTMLElement).closest('button')?.dataset ?? {};
    if (t && r) cantaTitulo(r, t);
  };
  $('teL').onclick = e => {
    const id = (e.target as HTMLElement).closest('button')?.dataset.t;
    if (!id) return;
    if ($s.playing) toggle();
    eligeTema(id);
    /* la lista se dibujó de nuevo: el foco sigue en la canción */
    $('teL').querySelector<HTMLElement>(`[data-t="${id}"]`)?.focus();
  };
}
