import type { Ajustes } from '../ajustes';
import { comboActual } from '../acciones';
import { $s } from '../estado';
import { graves } from '../audio/mezcla';
import { mix } from '../audio/sonido';
import { ENES, NOTAS, PTBR, SEC } from '../datos/armonia';
import { conEscala } from '../motor/patrones';
import { D, I, VIR, mano } from '../datos/instrumentos';
import type { Instrumento } from '../datos/instrumentos';
import { PD, PN, PRE, conCuerdas } from '../datos/ritmos';
import { eligePreset, guardaAjustes, ponAjuste, ponVirada } from '../acciones';
import { tr } from '../i18n/traducir';
import { CAC, OTRO, PAR } from '../motor/armonia';
import { modoDe } from '../motor/modos';
import { ART } from './dibujos';
import { dibujaModo } from './modos';
import { P, cifras, cuenta, estado, fase, pinta, tonoDe } from './vista';
import { $, clone, mod } from '../util';
import type { Control } from '../util';

/* ---------- Interfaz ---------- */
export const sg = (x: number) => (x > 0 ? '+' : '') + String(x).replace('.', $s.LG === 'en' ? '.' : ',') + ' st';

/* Color por familia: graves, peles, cordas y brilho (metales, semillas y palmas). El tono exacto está en estilos.css */
const FAMILIA: Record<string, string> = {
  surdo: 'graves', surdo2: 'graves', surdo3: 'graves', tantan: 'graves', baixo: 'graves',
  cavaquinho: 'cordas', banjo: 'cordas', violao: 'cordas',
  ganza: 'brilho', reco: 'brilho', asalato: 'brilho', agogo: 'brilho', palmas: 'brilho', pratos: 'brilho', apito: 'brilho', carrilhao: 'brilho', triangulo: 'brilho', aro: 'brilho', cabasa: 'brilho', vibrafone: 'brilho', olas: 'brilho', semillas: 'brilho'
};

export const corto = (d: Instrumento) => tr(d.id === 'repique' ? 'Repique' : d.n);

/* Orden de la lista: se mueve la fila vecina, así la fila tomada nunca sale de la página y no se corta el arrastre */
export const filas = () => [...$('list').children] as HTMLElement[];

export const guarda = () => {
  $s.S.ord = filas().map(f => f.id.slice(2));
  guardaAjustes();
};

export function ordena() {
  const o = [...($s.S.ord || []).filter((id: string) => D[id]), ...I.map(d => d.id)].filter((id, x, a) => a.indexOf(id) === x);
  if (o.join() !== filas().map(f => f.id.slice(2)).join()) $('list').append(...o.map(id => $('r-' + id)));
}

/* Los que no suenan van a la repisa, bajo la lista. Uno silenciado a mano queda en su fila hasta cambiar de ritmo, de modo o de combinación, para volver a prenderlo sin buscarlo */
const quedan = new Set<string>();
let deQuien = '';
export const vaciaRepisa = (): void => quedan.clear();
export function dibujaRepisa(): void {
  const { name, modo } = $s.S;
  if (modoDe($s.S).entrena) return;
  if (deQuien !== name + modo) { deQuien = name + modo; quedan.clear(); }
  for (const { id } of I) {
    if ($s.S.i[id].on || $s.S.sel === id || $s.solo === id) quedan.add(id);
    $('r-' + id).hidden = !quedan.has(id);
    $('m-' + id).hidden = quedan.has(id);
    $('m-' + id).title = tr('Agregar {0}', tr(D[id].n));
  }
  $('repisa').hidden = quedan.size === I.length;
}

/* La fila visible que está justo antes o después */
const vecina = (f: Element, k: 'previousElementSibling' | 'nextElementSibling'): Element | null => {
  let v = f[k];
  while (v && (v as HTMLElement).hidden) v = v[k];
  return v;
};
const arriba = (f: Element) => vecina(f, 'previousElementSibling'), abajo = (f: Element) => vecina(f, 'nextElementSibling');

export const sube = (f: Element) => { const v = arriba(f); if (v) f.after(v); };

export const baja = (f: Element) => { const v = abajo(f); if (v) f.before(v); };

/* Explicación de cada opción: al pasar el mouse por el botón, o todas juntas en el botón ? */
export const AY: Record<string, [string, string[]]> = {
  niv: ['Cómo suena', /* en el orden de los botones: En vivo, Simple, Avanzado */ ['Como una banda que improvisa: cada instrumento entra, sale y hace viradas, por estrofa, refrão, instrumental, batucada y silencio. Lo que oyes ahora no se repite igual.', 'Un loop parejo de 4 acordes, uno por número: siempre el mismo toque, sin viradas, frases, adornos ni silencios.', 'Tú ajustas cada opción.']],
  vir: ['Viradas', ['Nadie hace viradas.', 'De vez en cuando alguien hace una virada.', 'Cada 8 compases alguien hace una virada, y a veces otro responde.', 'Casi siempre hay alguien haciendo una virada.', 'Tú eliges quién hace la virada en cada uno de los cuatro tiempos, que se repiten en orden.']],
  es: ['Entradas y salidas', ['Todos tocan siempre.', 'El surdo y el tantan no salen nunca; los demás descansan por turnos.', 'Cualquiera puede descansar, también el surdo y el tantan.']],
  si: ['Silencios', ['La banda no para.', 'A veces la banda corta y alguien llama la vuelta: casi siempre el repique, a veces el pandeiro, el tantan o el tamborim.', 'A veces todos callan casi dos compases y una llamada corta avisa la vuelta.']],
  dif: ['Cambio entre rondas', ['Todas las rondas suenan igual.', 'Cada 8 tiempos cambia el volumen y se destaca otro instrumento.', '8 compases de estrofa, con menos instrumentos, y 8 de refrão con todos.', 'Estrofa suave que crece, y refrão fuerte con todos.']]
};

/* Lo bueno y lo malo de cada forma de escuchar, en el orden de los botones */
const DIS = ['Lo bueno: se oye todo, también el fondo del surdo, y cada instrumento en su lugar. Lo malo: te tapan tu propio instrumento.',
  'Lo bueno: te oyes a ti junto con la banda. Lo malo: los parlantes de un notebook casi no dan graves, y la app los refuerza. Si usas parlantes grandes, elige Audífonos.',
  'Lo bueno: siempre lo tienes a mano. Lo malo: su parlante no da graves ni separa los lados. La app hace que el surdo se note igual y suaviza lo chillón.'];
/* Lo mismo para cada mezcla */
const MEZ = ['Lo bueno: la más natural, abierta a los lados y con un poco de eco de sala. Lo malo: los golpes resaltan menos que en Con golpe.',
  'Lo bueno: los golpes salen nítidos y al frente, sin eco. Lo malo: suena más seca, y los agudos pueden cansar.',
  'Lo bueno: pareja y con mucho grave, para que el surdo empuje. Lo malo: aplasta los golpes fuertes y suena menos natural.'];
const TEXTOS = { dis: DIS, mez: MEZ }, mirado: { dis: number | null; mez: number | null } = { dis: null, mez: null };
/** Muestra el texto del botón bajo el cursor o, si no hay, el del elegido */
export function explica(k: 'dis' | 'mez', x: number | null = mirado[k]): void {
  mirado[k] = x;
  $(k + 'I').textContent = tr(TEXTOS[k][x ?? $s.S[k]]);
}

export const EY: [string, string[]][] = [['eQ', ['Siempre el mismo toque, el que elijas en la lista.', 'Una virada distinta en cada ronda.', 'Toques, viradas y llamadas al azar, los mismos que usa la banda.']], ['eT', ['La página toca y después calla para que repitas lo mismo con tu instrumento.', 'Escuchas, repites, y después tocan los dos a la vez.', 'La página y tú tocan todo el tiempo.']]];

export function ayuda() {
  const g = (n: string, l: [string | null, string, boolean?][]) => `<div><b>${tr(n)}</b><ul>${l.map(([a, b, y]) => `<li${y ? ' class="ya"' : ''}><strong>${a}:</strong> ${tr(b)}</li>`).join('')}</ul></div>`,
    op = (k: string, l: string[], s: number) => l.map((t, x): [string | null, string, boolean] => [$(k).children[x].textContent, t, +(($(k).children[x] as HTMLElement).dataset.v ?? x) === s]),
    p = (s: string) => `<p>${tr(s)}</p>`;
  $('ayuda').innerHTML = modoDe($s.S).id === 'temas' ? p('La banda sigue los acordes y las partes de la partitura.') + p('Puedes cambiar el tempo y los instrumentos. En Avanzado ves las partes, y cambias el tono y las viradas.') + p('Al salir de Canciones vuelven tu tempo y tu tono.') : modoDe($s.S).id === 'cancion' ? p('Simple deja las viradas normales y los acordes de siempre. Avanzado muestra las viradas, el tono y los acordes, y recuerda lo que elegiste.') + p('Antes de cada cambio de parte alguien hace una virada.') + p('El tono cambia cada 16 compases y vuelve. En Música, el tono menor va en la estrofa.') + g('Partes', PN.map((n, x) => [tr(n), PD[x]])) : modoDe($s.S).entrena ? (conEscala() ? p('La escala sube en una vuelta y baja en la otra, en corcheas. El violão toca los dos acordes de la base.') : g('Qué practicar', op('eQ', EY[0][1], $s.S.ent.q))) + g('Turnos', op('eT', EY[1][1], $s.S.ent.tu)) + p('Con Sorpresa, el tempo salta a un valor al azar entre el tuyo y el máximo.') + p('Al parar, vuelve el tempo con el que partiste.') : p('Para contar: cada número de arriba son 8 cuadros. Cuenta 1, 2, 3, 4 y vuelve al 1. Los números con borde rosado avisan una virada o un silencio.') + Object.entries(AY).map(([k, [n, l]]) => g(n, op(k, l, ($s.S as any)[k] || 0))).join('') + `<b>${tr('Cambio de tono')}</b>` + p('El tono cambia cada 16 compases y vuelve. En Música, el tono menor va en la estrofa.');
}

export const abre = (v: boolean) => {
  $('ayuda').hidden = !v;
  $('duda').setAttribute('aria-expanded', v);
  if (v) ayuda();
};

export function draw() {
  const names = PRE.map(p => p[0]);
  $('presets').replaceChildren(...[...names, ...$s.mine.map((m: Ajustes) => m.name)].map((n, x) => {
    const b = document.createElement('button');
    const bpm = document.createElement('small');
    b.textContent = x < names.length ? tr(n) : n;
    bpm.textContent = (x < names.length ? PRE[x][1] : $s.mine[x - names.length].bpm) + ' BPM';
    b.append(bpm);
    b.setAttribute('aria-pressed', $s.S.name === n);
    b.onclick = () => eligePreset(x);
    return b;
  }));
  $('del').hidden = !$s.mine.some((m: Ajustes) => m.name === $s.S.name);
  ordena();
  dibujaModo();
  dibujaRepisa();
  for (const {
    id
  } of I) {
    const b = $('d-' + id),
      on = $s.S.i[id].on;
    b.setAttribute('aria-pressed', on);
    b.title = tr(on ? 'Silenciar' : 'Hacer sonar');
    $<Control>('v-' + id).value = $s.S.i[id].v;
    $<Control>('vO-' + id).textContent = $s.S.i[id].v;
    $('e-' + id).setAttribute('aria-expanded', $s.S.sel === id);
    $('r-' + id).classList.toggle('abre', $s.S.sel === id);
    pinta(id);
    estado(id);
  }
  $<Control>('ac').value = $s.S.ac;
  $('tono').innerHTML = Array.from({
    length: 12
  }, (_, x) => {
    const n = mod(x + 2 - 6);
    return `<option value="${x - 6}">${$s.LG === 'en' ? NOTAS[n] + (SEC[$s.S.ac][2] ? 'm' : '') : `${($s.LG === 'pt' ? PTBR : ENES)[n]} (${NOTAS[n]}${SEC[$s.S.ac][2] ? 'm' : ''})`}</option>`;
  }).join('');
  $<Control>('tono').value = $s.S.tono;
  CAC.clear();
  $('mt').innerHTML = [tr('Fijo'), ...[1, 2, 3].map(t => {
    const me = !!SEC[$s.S.ac][2],
      [o, m] = t === 2 && me ? [3, false] : [OTRO[t][0], OTRO[t][1] ?? me];
    return tr('{0} y {1}', tonoDe(0, me), tonoDe(o, m));
  })].map((t, x) => `<option value="${x}">${t}</option>`).join('');
  $<Control>('mt').value = $s.S.mt;
  cifras($s.ultC);
  if (!$s.playing) {
    cuenta(0, -1);
    fase();
  }
  for (const k of ['es', 'si', 'dif'] as const) ([...$(k).children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S[k] === x));
  if (!$('ayuda').hidden) ayuda();
  $('t4').hidden = $s.S.vir !== 4;
  [...$('t4').querySelectorAll<HTMLSelectElement>('.t select')].forEach((s, x) => {
    [...s.options].forEach(o => {
      if (D[o.value]) o.textContent = corto(D[o.value]) + ($s.S.i[o.value].on ? '' : tr(' (fuera)'));
    });
    s.value = $s.S.t4[x];
  });
  ([...$('tl').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.tl === 2 ** x));
  const d = D[$s.S.sel!],
    aj = $('aj');
  aj.hidden = !d || conEscala() && d.id === 'cavaquinho'; /* la escala no usa el toque */
  if (d) {
    const i = $s.S.i[$s.S.sel!],
      f = $('r-' + $s.S.sel);
    if (aj.parentNode !== f) f.append(aj);
    $('k').innerHTML = d.t.map((t, x) => `<option value="${x}">${tr(t[0])}</option>`).join('') + (i.c ? `<option value="-1">${tr('Mi toque')}</option>` : '');
    $<Control>('k').value = i.k;
    $('solo').setAttribute('aria-pressed', $s.solo === $s.S.sel);
    $<Control>('p').value = i.p;
    $('pO').textContent = sg(i.p);
    $('pL').hidden = !!d.ac;
    $('mL').hidden = $s.S.sel !== 'tantan';
    $('vL').hidden = !PAR[d.id];
    $<Control>('va').value = i.va ?? 0;
    $<Control>('m').value = mano('tantan') as unknown as string;
    $('real').setAttribute('aria-pressed', !i.z);
    $('sonL').hidden = !d.alt;
    $('real').textContent = tr(d.son?.[0] || 'Grabado');
    $('real2').textContent = tr(d.son?.[1] || 'Grabado 2');
    $('real2').setAttribute('aria-pressed', !!i.z);
    if ($('strokes').dataset.d !== d.id + $s.LG + $s.CL) {
      $('strokes').dataset.d = d.id + $s.LG + $s.CL;
      $('strokes').innerHTML = d.s.map(s => `<button data-c="${s[0]}"><b>${s[0]}</b> ${tr(s[1])}</button>`).join('');
    }
  }
  $<Control>('gr').value = $s.S.gr;
  $('grO').textContent = (graves() > 0 ? '+' : '') + graves() + ' dB';
  ([...$('mez').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.mez === x));
  $<Control>('ag').value = $s.S.ag;
  $('agO').textContent = ($s.S.ag > 0 ? '+' : '') + $s.S.ag + ' dB';
  ([...$('dis').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.dis === x));
  explica('dis');
  explica('mez');
  $<Control>('gp').value = $s.S.gp;
  $('gpO').textContent = sg($s.S.gp);
  $<Control>('sw').value = $s.S.sw;
  $<Control>('swO').textContent = $s.S.sw + ' %';
  $<Control>('gv').value = $s.S.gv;
  $<Control>('gvO').textContent = $s.S.gv + ' %';
  [...$('vir').querySelectorAll('button')].forEach((b, x) => b.setAttribute('aria-pressed', (['cancion', 'temas'].includes(modoDe($s.S).id) && $s.S.vir === 4 ? 2 : $s.S.vir || 0) === x));
  $<Control>('bpm').value = $s.S.bpm;
  $<Control>('bpmO').textContent = $s.S.bpm;
  $('combos').hidden = !PRE.some(x => x[0] === $s.S.name && conCuerdas(x[3]));
  const combo = comboActual();
  ([...$('combos').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', combo === x));
  ([...$('cuenta4').children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S.cu === x));
  $('playT').textContent = tr($s.playing ? 'Parar' : 'Tocar');
  mix();
  guardaAjustes();
}
/* ---------- Modos ---------- */

export function montar_Interfaz() {
  /* olas de calçadão: el número y 7 cuadros por cada tiempo */
  const ola = '<svg viewBox="0 0 20 20"><path d="M-.2 6C3.500 1.500 6.500 1.500 10 6S16.500 10.500 20.200 6V13C16.500 17.500 13.500 17.500 10 13S3.500 8.500-.2 13z"/></svg>';
  $('cu').innerHTML = [1, 2, 3, 4].map(n => `<span><b>${n}</b>${ola.repeat(7)}</span>`).join('');
  $('list').innerHTML = I.map(d => `<div class="fila" id="r-${d.id}" style="--c:var(--${FAMILIA[d.id] || 'peles'})"><div class="ins"><button class="asa">⠿</button><button class="nom" id="e-${d.id}" aria-expanded="false"><svg viewBox="0 0 120 100" aria-hidden="true">${ART[d.id]}</svg><b>${d.n}</b><small id="t-${d.id}"></small></button><button class="on" id="d-${d.id}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path class="si" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="no" d="M16 9.500l5 5M21 9.500l-5 5"/></svg></button><label class="vol"><input id="v-${d.id}" type="range" min="0" max="100"><output id="vO-${d.id}"></output></label></div><div class="pasos">${Array.from({
    length: 16
  }, (_, x) => `<button${x % 4 ? '' : ' class="b"'}></button>`).join('')}</div></div>`).join('');
  /* por familia: tambores graves, demás tambores, cuerdas y brillos */
  const FAM = ['graves', 'peles', 'cordas', 'brilho'], fam = (d: Instrumento) => FAMILIA[d.id] || 'peles';
  $('repisaL').innerHTML = FAM.flatMap(q => I.filter(d => fam(d) === q)).map(d => `<button id="m-${d.id}" style="--c:var(--${fam(d)})"><svg viewBox="0 0 120 100" aria-hidden="true">${ART[d.id]}</svg><b>${d.n}</b></button>`).join('');
  $('t4').innerHTML = '<div role="group" aria-labelledby="l-t4"><b id="l-t4">Quién hace cada virada</b><div class="vuelta">' + [1, 2, 3, 4].map(n => `<label class="t"><i>${n}</i><select><option value="">Base</option><option value="*">Al azar</option><option value="!">Silencio</option>${I.filter(d => VIR[d.id]).map(d => `<option value="${d.id}">${corto(d)}</option>`).join('')}</select></label>`).join('') + '</div></div><div><b id="l-tl">Compases por tiempo</b><div class="seg" id="tl" role="group" aria-labelledby="l-tl"><button>2</button><button>4</button><button>8</button></div></div>';
  [...$('t4').querySelectorAll<HTMLSelectElement>('.t select')].forEach((s, x) => s.onchange = () => ponVirada(x, s.value));
  ([...$('tl').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => ponAjuste('tl', 2 ** x));
  for (const {
    id
  } of I) P[id] = [...$('r-' + id).querySelector('.pasos')!.children] as HTMLElement[];
  /* Orden de la lista: se mueve la fila vecina, así la fila tomada nunca sale de la página y no se corta el arrastre */

  for (const a of document.querySelectorAll<HTMLElement>('.asa')) {
    const f = a.closest('.fila')!;
    a.onkeydown = e => {
      if (e.key === 'ArrowUp') sube(f);else if (e.key === 'ArrowDown') baja(f);else return;
      e.preventDefault();
      guarda();
    };
    a.onpointerdown = e => {
      e.preventDefault();
      a.focus();
      a.setPointerCapture(e.pointerId);
      f.classList.add('mueve');
    };
    a.onpointermove = e => {
      if (!f.classList.contains('mueve')) return;
      const y = e.clientY,
        m = (g: Element) => {
          const q = g.getBoundingClientRect();
          return q.top + q.height / 2;
        };
      for (let v; (v = arriba(f)) && y < m(v);) sube(f);
      for (let v; (v = abajo(f)) && y > m(v);) baja(f);
      if (y < document.querySelector('.top')!.getBoundingClientRect().bottom + 20) scrollBy(0, -14);else if (y > innerHeight - 50) scrollBy(0, 14);
    };
    a.onpointerup = a.onpointercancel = () => {
      f.classList.remove('mueve');
      guarda();
    };
  }
  /* Explicación de cada opción: al pasar el mouse por el botón, o todas juntas en el botón ? */

  for (const k in AY) ([...$(k).children] as HTMLElement[]).forEach((b, x) => b.title = AY[k][1][x]);
  for (const [k, l] of EY) ([...$(k).children] as HTMLElement[]).forEach((b, x) => b.title = l[x]);
  $('duda').onclick = () => abre($('ayuda').hidden);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('ayuda').hidden) {
      abre(false);
      $('duda').focus();
    }
  });
  addEventListener('pointerdown', e => {
    if (!$('ayuda').hidden && !(e.target as HTMLElement).closest('#ayuda,#duda,.seg')) abre(false);
  });
}

