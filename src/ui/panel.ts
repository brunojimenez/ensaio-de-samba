import type { Ajustes } from '../ajustes';
import { $s } from '../estado';
import { mix } from '../audio/sonido';
import { ENES, NOTAS, PTBR, SEC } from '../datos/armonia';
import { D, I, VIR, mano } from '../datos/instrumentos';
import type { Instrumento } from '../datos/instrumentos';
import { PD, PN, PRE, preset } from '../datos/ritmos';
import { store } from '../guardado';
import { tr } from '../i18n/traducir';
import { CAC, OTRO, PAR } from '../motor/armonia';
import { ART } from './dibujos';
import { dibujaModo } from './modos';
import { P, cifras, cuenta, estado, fase, pinta, tonoDe } from './vista';
import { $, clone, mod } from '../util';
import type { Control } from '../util';

/* ---------- Interfaz ---------- */
export const sg = (x: number) => (x > 0 ? '+' : '') + String(x).replace('.', $s.LG === 'en' ? '.' : ',') + ' st';

export const COLOR: Record<string, string> = {
  surdo: '#ff6a4d',
  tantan: '#ff9a1f',
  repique: '#ffd23f',
  repinique: '#c9d6de',
  cavaquinho: '#ff6fab',
  banjo: '#e6d37b',
  palmas: '#ffc2a1',
  violao: '#f0b27a',
  baixo: '#8fb0ff',
  pandeiro: '#2fd6c3',
  pandeiro2: '#62bbff',
  tamborim: '#c79aff',
  ganza: '#a5e05a',
  reco: '#ffa184',
  caixa: '#8ae3ff',
  agogo: '#ffb3d1',
  asalato: '#e8a13a',
  cuica: '#ffdf8a',
  pratos: '#ffe08a',
  carrilhao: '#bfe6f5'
};

export const corto = (d: Instrumento) => tr(d.id === 'repique' ? 'Repique' : d.n);

/* Orden de la lista: se mueve la fila vecina, así la fila tomada nunca sale de la página y no se corta el arrastre */
export const filas = () => [...$('list').children] as HTMLElement[];

export const guarda = () => {
  $s.S.ord = filas().map(f => f.id.slice(2));
  store('roda1', {
    ...$s.S,
    bpm: $s.bpm0 ?? $s.S.bpm
  });
};

export function ordena() {
  const o = [...($s.S.ord || []).filter((id: string) => D[id]), ...I.map(d => d.id)].filter((id, x, a) => a.indexOf(id) === x);
  if (o.join() !== filas().map(f => f.id.slice(2)).join()) $('list').append(...o.map(id => $('r-' + id)));
}

export const sube = (f: Element) => f.previousElementSibling && f.after(f.previousElementSibling);

export const baja = (f: Element) => f.nextElementSibling && f.before(f.nextElementSibling);

/* Explicación de cada opción: al pasar el mouse por el botón, o todas juntas en el botón ? */
export const AY: Record<string, [string, string[]]> = {
  niv: ['Cómo suena', /* en el orden de los botones: Levada louca, Simple, Avanzado */ ['Suena como una canción que no termina: estrofa, refrão, instrumental, batucada y breque, con muchas viradas.', 'Un loop parejo de 4 acordes, uno por número: siempre el mismo toque, sin viradas, frases, adornos ni silencios.', 'Tú ajustas cada opción.']],
  vir: ['Viradas', ['Nadie hace viradas.', 'De vez en cuando alguien hace una virada.', 'Cada 8 compases alguien hace una virada, y a veces otro responde.', 'Casi siempre hay alguien haciendo una virada.', 'Tú eliges quién hace la virada en cada uno de los cuatro tiempos, que se repiten en orden.']],
  es: ['Entradas y salidas', ['Todos tocan siempre.', 'El surdo y el tantan no salen nunca; los demás descansan por turnos.', 'Cualquiera puede descansar, también el surdo y el tantan.']],
  si: ['Silencios', ['La banda no para.', 'A veces la banda corta y alguien llama la vuelta: casi siempre el repique, a veces el pandeiro, el tantan o el tamborim.', 'A veces todos callan casi dos compases y una llamada corta avisa la vuelta.']],
  dif: ['Cambio entre rondas', ['Todas las rondas suenan igual.', 'Cada 8 tiempos cambia el volumen y se destaca otro instrumento.', '8 compases de estrofa, con menos instrumentos, y 8 de refrão con todos.', 'Estrofa suave que crece, y refrão fuerte con todos.']]
};

export const EY: [string, string[]][] = [['eQ', ['Siempre el mismo toque, el que elijas en la lista.', 'Una virada distinta en cada ronda.', 'Toques, viradas y llamadas al azar, los mismos que usa la banda.']], ['eT', ['La página toca y después calla para que repitas lo mismo con tu instrumento.', 'Escuchas, repites, y después tocan los dos a la vez.', 'La página y tú tocan todo el tiempo.']]];

export function ayuda() {
  const g = (n: string, l: [string | null, string, boolean?][]) => `<div><b>${tr(n)}</b><ul>${l.map(([a, b, y]) => `<li${y ? ' class="ya"' : ''}><strong>${a}:</strong> ${tr(b)}</li>`).join('')}</ul></div>`,
    op = (k: string, l: string[], s: number) => l.map((t, x): [string | null, string, boolean] => [$(k).children[x].textContent, t, +(($(k).children[x] as HTMLElement).dataset.v ?? x) === s]),
    p = (s: string) => `<p>${tr(s)}</p>`;
  $('ayuda').innerHTML = $s.S.modo === 1 ? p('Antes de cada cambio de parte alguien hace una virada.') + p('El tono cambia cada 16 compases y vuelve. En Canción, el tono menor va en la estrofa.') + g('Partes', PN.map((n, x) => [tr(n), PD[x]])) : $s.S.modo === 2 ? g('Qué practicar', op('eQ', EY[0][1], $s.S.ent.q)) + g('Turnos', op('eT', EY[1][1], $s.S.ent.tu)) + p('Con Sorpresa, el tempo salta a un valor al azar entre el tuyo y el máximo.') + p('Al parar, vuelve el tempo con el que partiste.') : p('Para contar: cada número de arriba son 8 cuadros. Cuenta 1, 2, 3, 4 y vuelve al 1. Los números rosados avisan una virada o un silencio.') + Object.entries(AY).map(([k, [n, l]]) => g(n, op(k, l, ($s.S as any)[k] || 0))).join('') + `<b>${tr('Cambio de tono')}</b>` + p('El tono cambia cada 16 compases y vuelve. En Canción, el tono menor va en la estrofa.');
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
    b.textContent = x < names.length ? tr(n) : n;
    b.setAttribute('aria-pressed', $s.S.name === n);
    b.onclick = () => {
      {
        const {
          mt,
          modo,
          cu,
          ent,
          real,
          vir,
          es,
          si,
          dif,
          t4,
          tl,
          ac,
          tono,
          gr,
          ord,
          sel
        } = $s.S;
        $s.S = x < names.length ? preset(PRE[x], $s.S) : clone($s.mine[x - names.length]);
        Object.assign($s.S, {
          mt,
          modo,
          cu,
          ent,
          real
        });
        if ($s.bpm0 !== null) $s.bpm0 = $s.S.bpm;
        if (x < names.length) Object.assign($s.S, {
          vir,
          es,
          si,
          dif,
          t4,
          tl,
          ac,
          tono,
          gr
        });
        $s.S.ord = $s.S.ord || ord;
        $s.S.sel = sel;
      }
      $s.solo = null;
      draw();
    };
    return b;
  }));
  $('del').hidden = !$s.mine.some((m: Ajustes) => m.name === $s.S.name);
  ordena();
  dibujaModo();
  for (const {
    id
  } of I) {
    const b = $('d-' + id),
      on = $s.S.i[id].on;
    b.setAttribute('aria-pressed', on);
    b.textContent = tr(on ? 'Suena' : 'Fuera');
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
  $s.S.es = +$s.S.es || 0;
  $s.S.si = +$s.S.si || 0;
  $s.S.dif = +$s.S.dif || 0;
  if (!$s.playing) {
    cuenta(0, -1);
    fase();
  }
  for (const k of ['es', 'si', 'dif'] as const) ([...$(k).children] as HTMLElement[]).forEach((b, x) => b.setAttribute('aria-pressed', $s.S[k] === x));
  if (!$('ayuda').hidden) ayuda();
  $s.S.t4 ??= ['repique', 'tantan', '', 'pandeiro'];
  $s.S.tl ??= 1;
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
  aj.hidden = !d;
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
    $('real').setAttribute('aria-pressed', $s.S.real && !(d.alt && i.z));
    $('real2').hidden = !d.alt;
    $('real').textContent = tr(d.son?.[0] || 'Grabado');
    $('real2').textContent = tr(d.son?.[1] || 'Grabado 2');
    $('real2').setAttribute('aria-pressed', $s.S.real && !!i.z);
    $('sint').setAttribute('aria-pressed', !$s.S.real);
    if ($('strokes').dataset.d !== d.id + $s.LG + $s.CL) {
      $('strokes').dataset.d = d.id + $s.LG + $s.CL;
      $('strokes').innerHTML = d.s.map(s => `<button data-c="${s[0]}"><b>${s[0]}</b> ${tr(s[1])}</button>`).join('');
    }
  }
  $<Control>('gr').value = $s.S.gr;
  $('grO').textContent = '+' + $s.S.gr + ' dB';
  $<Control>('gp').value = $s.S.gp;
  $('gpO').textContent = sg($s.S.gp);
  $<Control>('sw').value = $s.S.sw;
  $<Control>('swO').textContent = $s.S.sw + ' %';
  $<Control>('gv').value = $s.S.gv;
  $<Control>('gvO').textContent = $s.S.gv + ' %';
  [...$('vir').querySelectorAll('button')].forEach((b, x) => b.setAttribute('aria-pressed', ($s.S.modo === 1 && $s.S.vir === 4 ? 2 : $s.S.vir || 0) === x));
  $<Control>('bpm').value = $s.S.bpm;
  $<Control>('bpmO').textContent = $s.S.bpm;
  $('def').hidden = !PRE.some(x => x[0] === $s.S.name);
  $('cuenta4').setAttribute('aria-pressed', !!$s.S.cu);
  $('cuenta4').textContent = tr(['Sin cuenta', 'Con cuenta', 'Con llamada'][$s.S.cu]);
  $('play').textContent = tr($s.playing ? 'Parar' : 'Tocar');
  mix();
  store('roda1', {
    ...$s.S,
    bpm: $s.bpm0 ?? $s.S.bpm
  });
}
/* ---------- Modos ---------- */

export function montar_Interfaz() {
  {
    const A = ['#ff5fa2', '#ffd23f', '#2fd6c3', '#ff9a1f', '#62bbff'],
      F = [(a: string, b: string) => `<circle cx="40" cy="40" r="28" fill="${a}"/><circle cx="40" cy="40" r="12" fill="${b}"/>`, (a: string, b: string) => `<path d="M0 80A80 80 0 0 1 80 0V80Z" fill="${a}"/><path d="M40 80A40 40 0 0 1 80 40V80Z" fill="${b}"/>`, (a: string, b: string) => `<path d="M0 26Q20 6 40 26T80 26V54Q60 34 40 54T0 54Z" fill="${a}"/><path d="M0 66Q20 46 40 66T80 66V80H0Z" fill="${b}"/>`, (a: string, b: string) => `<path d="M40 4L76 40L40 76L4 40Z" fill="${a}"/><path d="M40 24L56 40L40 56L24 40Z" fill="${b}"/>`];
    const T = (x: number) => `<svg viewBox="0 0 80 80"><rect width="80" height="80" fill="${['#8f1d5c', '#5b1a66', '#c22f3f', '#0f6f7a'][(x * 3 + (x >> 2)) % 4]}"/>${F[(x + (x >> 2)) % 4](A[x % 5], A[(x + 2) % 5])}</svg>`;
    $('cu').innerHTML = Array.from({
      length: 4
    }, (_, k) => `<span><b>${k + 1}</b>${[1, 2, 3, 4, 5, 6, 7].map(z => T(k * 8 + z)).join('')}</span>`).join('');
  }
  $('list').innerHTML = I.map(d => `<div class="fila" id="r-${d.id}" style="--c:${COLOR[d.id]}"><div class="ins"><button class="asa">⠿</button><button class="nom" id="e-${d.id}" aria-expanded="false"><svg viewBox="0 0 120 100" aria-hidden="true">${ART[d.id]}</svg><span><b>${d.n}</b><small id="t-${d.id}"></small></span></button><button class="on" id="d-${d.id}"></button><label class="vol"><span>Vol</span><input id="v-${d.id}" type="range" min="0" max="100"><output id="vO-${d.id}"></output></label></div><div class="pasos">${Array.from({
    length: 16
  }, (_, x) => `<button${x % 4 ? '' : ' class="b"'}></button>`).join('')}</div></div>`).join('');
  $('t4').innerHTML = '<div role="group" aria-labelledby="l-t4"><b id="l-t4">Quién hace cada virada</b><div class="vuelta">' + [1, 2, 3, 4].map(n => `<label class="t"><i>${n}</i><select><option value="">Base</option><option value="*">Al azar</option><option value="!">Silencio</option>${I.filter(d => VIR[d.id]).map(d => `<option value="${d.id}">${corto(d)}</option>`).join('')}</select></label>`).join('') + '</div></div><div><b id="l-tl">Compases por tiempo</b><div class="seg" id="tl" role="group" aria-labelledby="l-tl"><button>2</button><button>4</button><button>8</button></div></div>';
  [...$('t4').querySelectorAll<HTMLSelectElement>('.t select')].forEach((s, x) => s.onchange = () => {
    $s.S.t4 = $s.S.t4.map((v: string, y: number) => y === x ? s.value : v);
    draw();
  });
  ([...$('tl').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => {
    $s.S.tl = 2 ** x;
    draw();
  });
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
      while (f.previousElementSibling && y < m(f.previousElementSibling)) sube(f);
      while (f.nextElementSibling && y > m(f.nextElementSibling)) baja(f);
      if (y < 190) scrollBy(0, -14);else if (y > innerHeight - 50) scrollBy(0, 14);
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

