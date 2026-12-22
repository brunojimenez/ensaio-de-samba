import type { AjusteEntreno } from '../ajustes';
import { $s } from '../estado';
import { toggle } from '../audio/programador';
import { COMP } from '../datos/armonia';
import { CANCIONES, partesDe } from '../datos/canciones';
import { D, I } from '../datos/instrumentos';
import { ENSAYA, MODELO, PD, PN } from '../datos/ritmos';
import { tr } from '../i18n/traducir';
import { largo } from '../motor/cancion';
import { MELODIA } from '../motor/tema';
import { audible, pat } from '../motor/patrones';
import { draw } from './panel';
import { $, clone } from '../util';
import type { Control } from '../util';

/* ---------- Modos ---------- */
export const DE = (a: number) => `${a / 60 | 0}:${String(Math.floor(a % 60)).padStart(2, '0')}`;

export const opt = (v: string | number, t: string) => `<option value="${v}">${t}</option>`;

export function dibujaModo() {
  document.querySelector('main')!.dataset.m = $s.S.modo as unknown as string;
  document.querySelector('main')!.dataset.n = $s.S.niv as unknown as string;
  ([...$('niv').children] as HTMLElement[]).forEach(b => b.setAttribute('aria-pressed', $s.S.niv === +b.dataset.v!));
  ([...$('modo').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.modo === [0, 2, 1][x]));
  for (const {
    id
  } of I) {
    const r = $('r-' + id);
    r.hidden = $s.S.modo === 2 && !audible(id);
    r.classList.toggle('mia', $s.S.modo === 2 && id === $s.S.ent.id);
  }
  const {
      p,
      rep
    } = $s.S.can,
    k = JSON.stringify(p) + $s.LG + $s.CL;
  const t = $s.S.can.tema,
    cc = t ? CANCIONES[t] : null;
  $('can').classList.toggle('tema', !!cc);
  ([...$('paS').children] as HTMLElement[]).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  $('paI').hidden = !cc;
  if (cc) $('paI').innerHTML = `${tr('Música de {0}, {1}. La melodía la toca el cavaquinho.', cc.autor, cc.anio)} ${tr('Partitura:')} <a href="${cc.url}">${cc.fuente}</a>`;
  $('paR').setAttribute('aria-pressed', rep);
  $('paD').textContent = tr('Dura {0}', DE(largo() * 240 / $s.S.bpm));
  if (k !== $s.canD) {
    $s.canD = k;
    $('paL').innerHTML = p.map(([t, n]: [number, number], x: number) => `<li title="${tr(PD[t])}"><b>${tr(PN[t])}</b><select aria-label="${tr('Compases de la parte {0}', x + 1)}">${(t === 5 ? [2, 4] : COMP).map(c => opt(c, tr('{0} compases', c))).join('')}</select><div><button data-a="-1" aria-label="${tr('Mover antes')}"${x ? '' : ' disabled'}>◀</button><button data-a="1" aria-label="${tr('Mover después')}"${x < p.length - 1 ? '' : ' disabled'}>▶</button><button data-a="0" aria-label="${tr('Quitar')}"${p.length > 1 ? '' : ' disabled'}>✕</button></div></li>`).join('');
    ([...$('paL').children] as HTMLElement[]).forEach((l, x) => {
      const s = l.querySelector('select')!;
      s.value = p[x][1] as unknown as string;
      s.onchange = () => {
        $s.S.can.p[x][1] = +s.value;
        draw();
      };
    });
  }
  const e = $s.S.ent,
    d = D[e.id],
    i = $s.S.i[e.id];
  $('eI').innerHTML = ENSAYA.map(id => opt(id, tr(D[id].n.replace(' 1', '')))).join('');
  $<Control>('eI').value = e.id;
  $('eK').innerHTML = d.t.map((t, x) => /[^.]/.test(t[1]) ? opt(x, tr(t[0])) : '').join('') + (i.c ? opt(-1, tr('Mi toque')) : '');
  $<Control>('eK').value = /[^.]/.test(pat(e.id)) ? i.k : 0;
  $('eKL').hidden = e.q === 2;
  for (const [q, v] of [['eQ', e.q], ['eT', e.tu], ['eL', [1, 2, 4].indexOf(e.l)], ['eA', e.a], ['eB', e.b]] as [string, number][]) ([...$(q).children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', x === v));
  ([...$('eL').children] as HTMLElement[]).forEach((b, x) => b.textContent = tr('{0} compases', 2 ** (x + 1)));
  $('eM').hidden = !e.b;
  $('eR').innerHTML = [2, 4, 8].map(n => opt(n, tr('{0} rondas', n))).join('');
  $<Control>('eR').value = e.r;
  $('eX').innerHTML = Array.from({
    length: 21
  }, (_, x) => opt(60 + x * 5, 60 + x * 5 + ' BPM')).join('');
  $<Control>('eX').value = e.mx;
  $('ley').innerHTML = d.s.map(s => `<b>${s[0]}</b> ${tr(s[1])}`).join(' &nbsp; ');
}

/* Canción */
export const cambia = (f: () => void) => {
  f();
  draw();
};

/* Entrenar */
export const en = (k: keyof AjusteEntreno, v: string | number) => {
  $s.S.ent = {
    ...$s.S.ent,
    [k]: v
  };
  draw();
};

export function montar_Modos() {
  $s.canD = '';
  $('modo').onclick = e => {
    const x = ([...$('modo').children] as HTMLElement[]).indexOf((e.target as HTMLElement).closest('button')!);
    if (x < 0) return;
    if ($s.playing) toggle();
    $s.solo = null;
    $s.frases = {};
    $s.S.modo = [0, 2, 1][x];
    $s.S.sel = $s.S.modo === 2 ? $s.S.ent.id : null;
    draw();
  };
  /* Canción */

  $('paM').innerHTML = MODELO.map(m => `<button>${m[0]}</button>`).join('');
  ([...$('paM').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => cambia(() => {
    $s.S.can = { p: clone(MODELO[x][1]), rep: $s.S.can.rep };
  }));
  $('paS').innerHTML = Object.entries(CANCIONES).map(([id, c]) => `<button data-t="${id}">${c.nombre}</button>`).join('');
  ([...$('paS').children] as HTMLElement[]).forEach(b => b.onclick = () => cambia(() => {
    const id = b.dataset.t!,
      c = CANCIONES[id];
    if ($s.playing) toggle();
    $s.S.can = { p: partesDe(id), rep: $s.S.can.rep, tema: id };
    $s.S.tono = c.tono;
    $s.S.bpm = c.bpm;
    $s.solo = null;
    for (const x of [MELODIA, 'violao']) $s.S.i[x].on = true;
  }));
  $('paA').innerHTML = PN.map((n, x) => `<button title="${PD[x]}">${n}</button>`).join('');
  ([...$('paA').children] as HTMLElement[]).forEach((b, t) => b.onclick = () => {
    if ($s.S.can.p.length > 39) return;
    cambia(() => {
      const p = $s.S.can.p,
        z: [number, number] = [t, [8, 16, 16, 8, 8, 2, 4][t]];
      p.at(-1)![0] === 6 && t !== 6 ? p.splice(-1, 0, z) : p.push(z);
    });
  });
  $('paR').onclick = () => cambia(() => $s.S.can.rep = !$s.S.can.rep);
  $('paL').onclick = e => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    const x = ([...$('paL').children] as HTMLElement[]).indexOf(b.closest('li')!),
      a = +b.dataset.a!,
      p = $s.S.can.p,
      [z] = p.splice(x, 1);
    if (a) p.splice(x + a, 0, z);
    draw();
    const l = $('paL').children[Math.min(p.length - 1, x + a)],
      q = l.querySelector<HTMLButtonElement>(`[data-a="${a}"]`)!;
    (q.disabled ? l.querySelector('select')! : q).focus();
  };
  /* Entrenar */

  $('eI').onchange = e => {
    const id = (e.target as HTMLInputElement).value,
      i = $s.S.i[id];
    $s.S.sel = id;
    if (!/[^.]/.test(pat(id))) i.k = 0;
    $s.frases = {};
    en('id', id);
  };
  $('eK').onchange = e => {
    $s.S.i[$s.S.ent.id].k = +(e.target as HTMLInputElement).value;
    draw();
  };
  for (const [q, k, f] of [['eQ', 'q'], ['eT', 'tu'], ['eL', 'l', x => 2 ** x], ['eA', 'a'], ['eB', 'b']] as [string, keyof AjusteEntreno, ((x: number) => number)?][]) ([...$(q).children] as HTMLElement[]).forEach((b, x) => b.onclick = () => en(k, f ? f(x) : x));
  $('eR').onchange = e => en('r', +(e.target as HTMLInputElement).value);
  $('eX').onchange = e => en('mx', +(e.target as HTMLInputElement).value);
  $('cuenta4').onclick = () => {
    $s.S.cu = ($s.S.cu + 1) % 3;
    draw();
  };
  /* ---------- Grabar: MediaRecorder guarda lo que sale por los parlantes y lamejs lo pasa a MP3 ---------- */
}

