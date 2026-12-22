import type { AjusteEntreno } from '../ajustes';
import { $s } from '../estado';
import { toggle } from '../audio/programador';
import { COMP, NOTAS } from '../datos/armonia';
import { ESCALAS } from '../datos/escalas';
import { D, I } from '../datos/instrumentos';
import { ENSAYA, PD, PN, partesDelRitmo } from '../datos/ritmos';
import { tr } from '../i18n/traducir';
import { largo } from '../motor/cancion';
import { audible, conEscala, pat } from '../motor/patrones';
import { modoDe } from '../motor/modos';
import { agregaParte, alternaRepite, entrenaCon, largoParte, mueveParte, ponAjuste, ponEntreno, ponInstrumento, ponModo, partesDeFabrica } from '../acciones';
import { $, DE } from '../util';
import type { Control } from '../util';
import { dibujaBrazo } from './brazo';
import { nombreTono } from './vista';
import { dibujaCanciones, montar_Canciones } from './canciones';

/* ---------- Modos ---------- */
export const opt = (v: string | number, t: string) => `<option value="${v}">${t}</option>`;

export function dibujaModo() {
  const entrena = modoDe($s.S).entrena;
  document.querySelector('main')!.dataset.m = $s.S.modo as unknown as string;
  document.querySelector('main')!.dataset.n = $s.S.niv as unknown as string;
  ([...$('niv').children] as HTMLElement[]).forEach(b => b.setAttribute('aria-pressed', $s.S.niv === +b.dataset.v!));
  ([...$('modo').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.modo === [0, 2, 1, 3][x]));
  for (const {
    id
  } of I) {
    const r = $('r-' + id);
    r.hidden = entrena && !audible(id);
    r.classList.toggle('mia', entrena && id === $s.S.ent.id);
  }
  const {
      p,
      rep
    } = $s.S.can,
    k = JSON.stringify(p) + $s.LG + $s.CL;
  $('paR').setAttribute('aria-pressed', rep);
  $('paM').hidden = String(p) === String(partesDelRitmo($s.S.name));
  $('paD').textContent = tr('Dura {0}', DE(largo() * 240 / $s.S.bpm));
  if (k !== $s.canD) {
    $s.canD = k;
    /* línea de tiempo: el ancho y las marcas siguen los compases (una marca cada dos) */
    const mueve = (a: number, t: string, z: string, ok: boolean) => `<button data-a="${a}" title="${t}" aria-label="${t}"${ok ? '' : ' disabled'}>${z}</button>`;
    $('paL').innerHTML = p.map(([t, n]: [number, number], x: number) => `<li title="${tr(PD[t])}" style="--n:${n}"><div><b>${tr(PN[t])}</b>${mueve(0, tr('Quitar'), '✕', p.length > 1)}</div><div><select aria-label="${tr('Compases de la parte {0}', x + 1)}">${(t === 5 ? [2, 4] : COMP).map(c => opt(c, String(c))).join('')}</select>${mueve(-1, tr('Mover antes'), '◀', x > 0)}${mueve(1, tr('Mover después'), '▶', x < p.length - 1)}</div><i></i></li>`).join('');
    ([...$('paL').children] as HTMLElement[]).forEach((l, x) => {
      const s = l.querySelector('select')!;
      s.value = p[x][1] as unknown as string;
      s.onchange = () => largoParte(x, +s.value);
    });
  }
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

  /* el botón se esconde al usarlo: el foco pasa al de al lado */
  $('paM').onclick = () => { partesDeFabrica(); $('paR').focus(); };
  $('paA').innerHTML = PN.map((n, x) => `<button title="${PD[x]}">${n}</button>`).join('');
  ([...$('paA').children] as HTMLElement[]).forEach((b, t) => b.onclick = () => agregaParte(t));
  $('paR').onclick = alternaRepite;
  $('paL').onclick = e => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const x = ([...$('paL').children] as HTMLElement[]).indexOf(b.closest('li')!),
      a = +b.dataset.a!;
    mueveParte(x, a);
    /* la lista se dibujó de nuevo: el foco sigue a la parte que se movió */
    const l = $('paL').children[Math.min($s.S.can.p.length - 1, x + a)],
      q = l.querySelector<HTMLButtonElement>(`[data-a="${a}"]`)!;
    (q.disabled ? l.querySelector('select')! : q).focus();
  };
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
