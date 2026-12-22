/* Música: las partes en una línea de tiempo. Se arrastran para ordenarlas; − y + cambian cuánto duran. */
import { $s } from '../estado';
import { COMP } from '../datos/armonia';
import { PD, PN, partesDelRitmo } from '../datos/ritmos';
import { tr } from '../i18n/traducir';
import { largoParte, mueveParte, partesDeFabrica } from '../acciones';
import { $ } from '../util';

/** Cuánto puede durar una parte: el breque es corto */
const largos = (t: number): number[] => t === 5 ? [2, 4] : COMP;
const partes = (): HTMLElement[] => [...$('paL').children] as HTMLElement[];

export function dibujaPartes(): void {
  const { p } = $s.S.can, k = JSON.stringify(p) + $s.LG + $s.CL;
  $('paM').hidden = String(p) === String(partesDelRitmo($s.S.name));
  if (k === $s.canD) return;
  $s.canD = k;
  const boton = (a: string, nombre: string, z: string, ok: boolean) => `<button data-a="${a}" title="${nombre}" aria-label="${nombre}"${ok ? '' : ' disabled'}>${z}</button>`;
  /* el ancho sigue los compases */
  $('paL').innerHTML = p.map(([t, n]: [number, number]) => {
    const l = largos(t), nombre = tr(PN[t]);
    return `<li style="--n:${n}"><button class="no" title="${tr(PD[t])}" aria-label="${tr('{0}: flechas para mover, Suprimir para quitar', nombre)}">${nombre}</button>${boton('quita', tr('Quitar'), '✕', p.length > 1)}<div>${boton('menos', tr('Menos compases'), '−', n > l[0])}<b aria-label="${tr('{0} compases', n)}">${n}</b>${boton('mas', tr('Más compases'), '+', n < l.at(-1)!)}</div></li>`;
  }).join('');
}

/** La lista se dibuja de nuevo con cada cambio: el foco vuelve a la misma parte */
function enfoca(x: number, sel: string): void {
  const l = partes()[Math.max(0, Math.min(x, partes().length - 1))], b = l.querySelector<HTMLButtonElement>(sel);
  (b && !b.disabled ? b : l.querySelector<HTMLElement>('.no')!).focus();
}

function cambiaLargo(x: number, d: number): void {
  const [t, n] = $s.S.can.p[x], l = largos(t), y = l.indexOf(n) + d;
  if (l[y]) largoParte(x, l[y]);
}

function quita(x: number): void {
  if ($s.S.can.p.length < 2) return;
  mueveParte(x, 0);
  enfoca(x, '.no');
}

export function montar_Partes(): void {
  const L = $('paL');
  /* el botón se esconde al usarlo: el foco pasa al de al lado */
  $('paM').onclick = () => { partesDeFabrica(); $('paR').focus(); };

  let g: { l: HTMLElement; de: number; x0: number; y0: number; va: boolean; espera: number } | null = null, soltada = false;
  const empieza = () => { if (g) { g.va = true; g.l.classList.add('lleva'); } };
  const termina = (vale: boolean) => {
    if (!g) return;
    const { l, de, va, espera } = g, a = partes().indexOf(l);
    clearTimeout(espera);
    g = null;
    l.classList.remove('lleva');
    if (!va) return;
    soltada = true;
    setTimeout(() => { soltada = false; });
    if (vale && a !== de) { mueveParte(de, a - de); enfoca(a, '.no'); }
    else if (a !== de) { $s.canD = ''; dibujaPartes(); }
  };

  L.onpointerdown = e => {
    const q = e.target as HTMLElement, l = q.closest('li');
    if (!l || e.button || g || q.closest('[data-a]')) return;
    g = { l, de: partes().indexOf(l), x0: e.clientX, y0: e.clientY, va: false, espera: 0 };
    /* con el dedo hay que mantener apretado: un gesto rápido desliza la fila */
    if (e.pointerType !== 'mouse') g.espera = window.setTimeout(empieza, 300);
  };
  addEventListener('pointermove', e => {
    if (!g) return;
    /* la lista se dibujó de nuevo mientras se arrastraba */
    if (!g.l.isConnected) { clearTimeout(g.espera); g = null; return; }
    if (!g.va) {
      if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 6) return;
      if (e.pointerType !== 'mouse') { clearTimeout(g.espera); g = null; return; }
      empieza();
    }
    const { l } = g, r = L.getBoundingClientRect();
    if (e.clientX < r.left + 24) L.scrollLeft -= 10; else if (e.clientX > r.right - 24) L.scrollLeft += 10;
    const otras = partes().filter(o => o !== l),
      sig = otras.find(o => { const c = o.getBoundingClientRect(); return e.clientX < c.left + c.width / 2; }) ?? null;
    if (l.nextElementSibling !== sig) L.insertBefore(l, sig);
  });
  addEventListener('pointerup', () => termina(true));
  addEventListener('pointercancel', () => termina(false));
  L.addEventListener('touchmove', e => { if (g?.va) e.preventDefault(); }, { passive: false });
  L.oncontextmenu = e => { if (g) e.preventDefault(); };

  L.onclick = e => {
    const b = (e.target as HTMLElement).closest('button'), l = b?.closest('li');
    if (!b || !l || soltada) return;
    const x = partes().indexOf(l), a = b.dataset.a;
    if (a === 'quita') quita(x);
    else if (a) { cambiaLargo(x, a === 'mas' ? 1 : -1); enfoca(x, `[data-a=${a}]`); }
    else partes().forEach(o => o.classList.toggle('el', o === l && !o.classList.contains('el')));
  };
  L.onkeydown = e => {
    const n = (e.target as HTMLElement).closest('.no'), d = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key];
    if (!n) return;
    const x = partes().indexOf(n.closest('li')!);
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); quita(x); }
    else if (d) { e.preventDefault(); if ($s.S.can.p[x + d]) { mueveParte(x, d); enfoca(x + d, '.no'); } }
  };
}
