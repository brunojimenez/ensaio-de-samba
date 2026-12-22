import type { AjusteEntreno } from '../ajustes';
import { $s } from '../estado';
import { toggle } from '../audio/programador';
import { NOTAS } from '../datos/armonia';
import { ESCALAS } from '../datos/escalas';
import { D, I } from '../datos/instrumentos';
import { ENSAYA, PD, PN } from '../datos/ritmos';
import { tr } from '../i18n/traducir';
import { largo } from '../motor/cancion';
import { audible, conEscala, pat } from '../motor/patrones';
import { modoDe } from '../motor/modos';
import { agregaParte, alternaRepite, entrenaCon, ponAjuste, ponEntreno, ponInstrumento, ponModo, ponNivelMusica } from '../acciones';
import { $, DE } from '../util';
import type { Control } from '../util';
import { dibujaBrazo } from './brazo';
import { nombreTono } from './vista';
import { dibujaPartes, montar_Partes } from './partes';
import { dibujaCanciones, montar_Canciones } from './canciones';

/* ---------- Modos ---------- */
export const opt = (v: string | number, t: string) => `<option value="${v}">${t}</option>`;

export function dibujaModo() {
  const entrena = modoDe($s.S).entrena;
  document.querySelector('main')!.dataset.m = $s.S.modo as unknown as string;
  document.querySelector('main')!.dataset.n = $s.S.niv as unknown as string;
  document.querySelector('main')!.dataset.nm = String($s.S.nm);
  ([...$('niv').children] as HTMLElement[]).forEach(b => b.setAttribute('aria-pressed', $s.S.niv === +b.dataset.v!));
  ([...$('modo').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.modo === [0, 2, 1, 3][x]));
  for (const {
    id
  } of I) {
    const r = $('r-' + id);
    r.hidden = entrena && !audible(id);
    r.classList.toggle('mia', entrena && id === $s.S.ent.id);
  }
  const { rep } = $s.S.can;
  $('paR').setAttribute('aria-pressed', rep);
  $('paD').textContent = tr('Dura {0}', DE(largo() * 240 / $s.S.bpm));
  dibujaPartes();
  ([...$('nm').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', String($s.S.nm === x)));
  dibujaCanciones();
  const e = $s.S.ent,
    d = D[e.id],
    i = $s.S.i[e.id];
  $('eI').innerHTML = ENSAYA.map(id => opt(id, tr(D[id].n.replace(' 1', '')))).join('');
  $<Control>('eI').value = e.id;
  $('eK').innerHTML = d.t.map((t, x) => /[^.]/.test(t[1]) ? opt(x, tr(t[0])) : '').join('') + (i.c ? opt(-1, tr('Mi toque')) : '');
  $<Control>('eK').value = /[^.]/.test(pat(e.id)) ? i.k : 0;
  const escala = conEscala();
  $('eKL').hidden = escala || e.q === 2;
  $('eSL').hidden = $('eNL').hidden = !escala;
  $('eQ').parentElement!.hidden = escala;
  $('eS').innerHTML = ESCALAS.map((x, k) => opt(k, tr(x.nombre))).join('');
  $<Control>('eS').value = e.es;
  $('eN').innerHTML = NOTAS.map((n, x) => opt(x, $s.LG === 'en' ? n : `${nombreTono(x)} (${n})`)).join('');
  $<Control>('eN').value = e.no;
  dibujaBrazo();
  for (const [q, v] of [['eQ', e.q], ['eT', e.tu], ['eL', [1, 2, 4].indexOf(e.l)], ['eA', e.a], ['eB', e.b]] as [string, number][]) ([...$(q).children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', x === v));
  ([...$('eL').children] as HTMLElement[]).forEach((b, x) => b.textContent = tr('{0} compases', 2 ** (x + 1)));
  $('eM').hidden = !e.b;
  $('eR').innerHTML = [2, 4, 8].map(n => opt(n, tr('{0} rondas', n))).join('');
  $<Control>('eR').value = e.r;
  $('eX').innerHTML = Array.from({
    length: 21
  }, (_, x) => opt(60 + x * 5, 60 + x * 5 + ' BPM')).join('');
  $<Control>('eX').value = e.mx;
  $('ley').innerHTML = escala ? tr('El violão toca la base. Si te cuesta, baja el tempo.') : d.s.map(s => `<b>${s[0]}</b> ${tr(s[1])}`).join(' &nbsp; ');
}

export function montar_Modos() {
  $s.canD = '';
  $('modo').onclick = e => {
    const x = ([...$('modo').children] as HTMLElement[]).indexOf((e.target as HTMLElement).closest('button')!);
    if (x < 0) return;
    if ($s.playing) toggle();
    ponModo([0, 2, 1, 3][x]);
  };
  /* Música */

  $('paA').innerHTML = PN.map((n, x) => `<button title="${PD[x]}">${n}</button>`).join('');
  ([...$('paA').children] as HTMLElement[]).forEach((b, t) => b.onclick = () => agregaParte(t));
  $('paR').onclick = alternaRepite;
  montar_Partes();
  ([...$('nm').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => ponNivelMusica(x));
  montar_Canciones();
  /* Entrenar */

  const numero = (id: string, f: (v: number) => void) => $(id).onchange = e => f(+(e.target as HTMLInputElement).value);
  $('eI').onchange = e => entrenaCon((e.target as HTMLInputElement).value);
  numero('eK', k => ponInstrumento($s.S.ent.id, { k }));
  for (const [q, k, f] of [['eQ', 'q'], ['eT', 'tu'], ['eL', 'l', x => 2 ** x], ['eA', 'a'], ['eB', 'b']] as [string, keyof AjusteEntreno, ((x: number) => number)?][]) ([...$(q).children] as HTMLElement[]).forEach((b, x) => b.onclick = () => ponEntreno({ [k]: f ? f(x) : x }));
  numero('eS', es => ponEntreno({ es }));
  numero('eN', no => ponEntreno({ no }));
  numero('eR', r => ponEntreno({ r }));
  numero('eX', mx => ponEntreno({ mx }));
  ([...$('cuenta4').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => ponAjuste('cu', x));
}
