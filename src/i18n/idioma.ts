// @ts-nocheck: código heredado; los tipos se agregan de a poco (ver docs/ARQUITECTURA.md)
import { $s } from '../estado';
import { botonRec, graT } from '../audio/grabar';
import { I } from '../datos/instrumentos';
import { DICH } from './textos';
import { tr } from './traducir';
import { draw } from '../ui/panel';
import { P } from '../ui/vista';
import { $ } from '../util';

export const di = (...a) => {
  $s.aviso = a;
  $('msg').textContent = tr(...a);
};

export function capta() {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while (n = w.nextNode()) {
    const s = n.data.trim();
    if (s && !n.parentElement.closest('script,style,#cred,#idi,#cu,.pasos,#ley')) {
      const x = n,
        o = n.data;
      $s.fijos.push(() => x.data = o.replace(s, () => tr(s)));
    }
  }
  for (const k of ['aria-label', 'title', 'placeholder']) for (const e of document.querySelectorAll(`body [${k}]`)) {
    const s = e.getAttribute(k);
    $s.fijos.push(() => e.setAttribute(k, tr(s)));
  }
  const c = [...$('cred').children],
    o = c.map(p => p.innerHTML);
  $s.fijos.push(() => c.forEach((p, x) => p.innerHTML = $s.LG === 'es' ? o[x] : DICH[x][$s.LG === 'pt' ? 0 : 1]));
}

export function idioma(l) {
  $s.CL = l === 'cl';
  $s.LG = $s.CL ? 'es' : l;
  document.documentElement.lang = $s.CL ? 'es-CL' : {
    es: 'es',
    pt: 'pt-BR',
    en: 'en'
  }[l];
  for (const b of $('idi').children) b.setAttribute('aria-pressed', b.dataset.l === l);
  for (const f of $s.fijos) f();
  for (const {
    id,
    n
  } of I) {
    const N = tr(n);
    $('r-' + id).querySelector('.asa').setAttribute('aria-label', tr('Mover {0}: arrastra o usa las flechas arriba y abajo', N));
    $('d-' + id).setAttribute('aria-label', tr('{0} suena', N));
    $('v-' + id).setAttribute('aria-label', tr('Volumen de {0}', N));
    for (const b of P[id]) delete b.dataset.c;
  }
  [...$('t4').querySelectorAll('.t select')].forEach((s, x) => s.setAttribute('aria-label', tr('Virada del tiempo {0}', x + 1)));
  di(...$s.aviso);
  if (!$s.rec) botonRec(null);
  if ($s.mp3) graT('Grabación lista: {0}', $s.dura);
  draw();
}

