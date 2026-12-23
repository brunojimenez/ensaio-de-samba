/* Conecta cada control de la página con su acción (src/acciones.ts) */
import { LEV, abreInstrumento, ajustesDeFabrica, ajustesPropios, alCambiar, alterna, alternaSolo, borraPreset, esDeFabrica, giraPaso, guardaPreset, ponAjuste, ponBpm, ponCombo, ponEntradas, ponInstrumento, ponNivel, ponSonido, restaura, suenaNinguno, suenanTodos } from '../acciones';
import { toggle } from '../audio/programador';
import { prueba } from '../audio/sonido';
import { SEC } from '../datos/armonia';
import { CUERPO, I } from '../datos/instrumentos';
import { $s } from '../estado';
import { store } from '../guardado';
import { capta, di, idioma } from '../i18n/idioma';
import { tr } from '../i18n/traducir';
import { $ } from '../util';
import { draw, explica, vaciaRepisa } from './panel';
import { enfoca } from './fichas';
import { P } from './vista';

const botones = (id: string) => [...$(id).children] as HTMLElement[];
const boton = (e: Event) => (e.target as HTMLElement).closest('button');
const valor = (e: Event) => +(e.target as HTMLInputElement).value;
const opciones = (l: [string, ...unknown[]][]) => l.map((q, x) => `<option value="${x}">${q[0]}</option>`).join('');

/** Un toque hace f una vez; apretado, la repite rápido */
function mantiene(b: HTMLElement, f: () => void): void {
  let t = 0, largo = false;
  const suelta = () => clearInterval(t);
  b.onpointerdown = () => {
    suelta();
    largo = false;
    t = window.setTimeout(() => {
      largo = true;
      t = window.setInterval(f, 60);
    }, 400);
  };
  b.onpointerup = b.onpointerleave = b.onpointercancel = suelta;
  b.oncontextmenu = e => e.preventDefault();
  b.onclick = () => {
    if (!largo) f();
    largo = false;
  };
}

export function montar_Cambio() {
  alCambiar(draw);
  /* Idioma: capta() guarda el texto en español de cada nodo fijo, e idioma() lo vuelve a escribir */
  $s.fijos = [];
  $s.aviso = ['Los presets guardados quedan solo en este navegador.'];
  $('idi').onclick = e => {
    const l = boton(e)?.dataset.l;
    if (l) {
      store('rodaIdioma', l);
      idioma(l);
    }
  };

  /* Lista de instrumentos */
  for (const { id } of I) {
    P[id].forEach((b, x) => b.onclick = () => giraPaso(id, x));
    $('d-' + id).onclick = () => alterna(id);
    $('e-' + id).onclick = () => abreInstrumento(id);
    /* el botón se esconde al usarlo: el foco pasa a la fila nueva */
    $('m-' + id).onclick = () => { alterna(id); enfoca(id); };
    $('v-' + id).oninput = e => ponInstrumento(id, { v: valor(e) });
  }
  ([...$('combos').children] as HTMLElement[]).forEach((b, x) => b.onclick = () => { vaciaRepisa(); ponCombo(x); });
  $('all').onclick = suenanTodos;
  $('none').onclick = () => { vaciaRepisa(); suenaNinguno(); };

  /* Ajustes del instrumento abierto */
  $('strokes').onclick = e => {
    const b = boton(e);
    if (b) prueba($s.S.sel!, b.dataset.c!);
  };
  $('va').onchange = e => ponInstrumento($s.S.sel!, { va: valor(e) });
  $('k').onchange = e => ponInstrumento($s.S.sel!, { k: valor(e) });
  $('p').oninput = e => ponInstrumento($s.S.sel!, { p: valor(e) });
  $('m').innerHTML = opciones(CUERPO as [string, string][]);
  $('m').onchange = e => ponInstrumento('tantan', { m: valor(e) });
  $('solo').onclick = alternaSolo;
  $('real').onclick = () => ponSonido(0);
  $('real2').onclick = () => ponSonido(1);

  /* Ajustes de la banda */
  $('ac').innerHTML = opciones(SEC);
  for (const k of ['ac', 'mt', 'tono'] as const) $(k).onchange = e => ponAjuste(k, valor(e));
  for (const k of ['gp', 'sw', 'gv', 'gr', 'ag'] as const) $(k).oninput = e => ponAjuste(k, valor(e));
  for (const b of $('banda').querySelectorAll<HTMLElement>('[data-k]')) {
    const k = b.dataset.k as 'gp' | 'sw' | 'gv' | 'gr' | 'ag', r = $<HTMLInputElement>(k);
    mantiene(b, () => ponAjuste(k, Math.max(+r.min, Math.min(+r.max, $s.S[k] + +b.dataset.d!))));
  }
  $('fab').onclick = ajustesDeFabrica;
  for (const k of ['si', 'dif', 'mez', 'dis'] as const) botones(k).forEach((b, x) => b.onclick = () => ponAjuste(k, x));
  for (const k of ['dis', 'mez'] as const) botones(k).forEach((b, x) => {
    b.onpointerenter = b.onfocus = () => explica(k, x);
    b.onpointerleave = b.onblur = () => explica(k, null);
  });
  botones('es').forEach((b, x) => b.onclick = () => ponEntradas(x));
  [...$('vir').querySelectorAll('button')].forEach((b, x) => b.onclick = () => ponAjuste('vir', x));
  if ($s.S.niv < 2) Object.assign($s.S, LEV[$s.S.niv]);
  /* cada botón dice su nivel en data-v: el orden en pantalla es En vivo, Simple, Avanzado */
  botones('niv').forEach(b => b.onclick = () => ponNivel(+b.dataset.v!));

  /* Tempo */
  $('bpm').oninput = e => ponBpm(valor(e));
  /* un toque mueve 1 BPM; apretado, avanza rápido */
  for (const [id, n] of [['dn', -1], ['up', 1]] as [string, number][]) mantiene($(id), () => ponBpm($s.S.bpm + n));
  $s.taps = [];
  $s.tapT = undefined;
  $('tap').onclick = () => {
    const n = performance.now();
    if (n - $s.taps.at(-1)! > 1500) $s.taps = [];
    $s.taps = [...$s.taps, n].slice(-5);
    if ($s.taps.length > 2) ponBpm(60000 * ($s.taps.length - 1) / (n - $s.taps[0]));
    $('tap').textContent = tr($s.taps.length > 2 ? 'Listo' : 'Sigue…');
    clearTimeout($s.tapT);
    $s.tapT = setTimeout(() => $('tap').textContent = tr('Pulsa'), 1800);
  };

  /* Presets propios */
  const nombre = $<HTMLInputElement>('nmP');
  $('save').onclick = () => {
    const n = nombre.value.trim();
    if (!n || esDeFabrica(n)) {
      di(n ? 'Ese nombre es de un preset de fábrica. Elige otro.' : 'Escribe un nombre para el preset.');
      return;
    }
    di(guardaPreset(n) ? 'Guardado: {0}. Queda solo en este navegador.' : 'Este navegador no permite guardar. El preset dura hasta cerrar la página.', n);
    nombre.value = '';
  };
  $('del').onclick = () => {
    const n = $s.S.name;
    borraPreset();
    di('Borrado: {0}.', n);
  };

  /* Tocar */
  $('play').onclick = toggle;
  addEventListener('keydown', e => {
    if (e.code === 'Space' && !/INPUT|SELECT|BUTTON/.test((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      toggle();
    }
  });

  capta();
  idioma($s.LG);

  /* claude.ai: conserva el ensayo cuando la página se actualiza */
  $s.hot = window.claude?.hot;
  $s.hot?.snapshot(() => ({ S: ajustesPropios(), mine: $s.mine, nm: nombre.value }));
  $s.hot?.ready?.((d: any) => {
    if (!d?.S) return;
    nombre.value = d.nm || '';
    restaura(d.S, d.mine);
  });
}
