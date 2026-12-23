/* Qué hace la pantalla cuando la banda arranca y cuando para. El programador avisa; no conoce la pantalla */
import { cierraBanda, oyentes } from '../audio/programador';
import { BRILLO, I } from '../datos/instrumentos';
import { $s } from '../estado';
import { tr } from '../i18n/traducir';
import { modoDe } from '../motor/modos';
import { $ } from '../util';
import { apagaBrazo } from './brazo';
import { draw } from './panel';
import { columna, enParte, enTiempo, estado, frame, marca, pinta } from './vista';

/** Lo que tapa la barra fija al bajar. En un teléfono acostado no queda fija */
const altoFijo = () => {
  const c = $('esc');
  return getComputedStyle(c).position === 'sticky' ? c.offsetHeight : 0;
};

/** El botón ofrece «Cerrar» o, ya pedido, muestra la frase del cierre para tocarla con la banda */
function ponCierra(frase: string | null): void {
  $<HTMLButtonElement>('cierra').disabled = !!frase;
  $('cierraT').textContent = tr(frase || 'Cerrar');
}

export function montar_Tocar(): void {
  $('cierra').onclick = () => { const frase = cierraBanda(); if (frase) ponCierra(frase); };
  oyentes.arranca = () => {
    $('playT').textContent = tr('Parar');
    document.body.classList.add('suena');
    $('ini').classList.toggle('va', modoDe($s.S).banda);
    ponCierra(null);
    if (modoDe($s.S).entrena) {
      $('fase').style.scrollMarginTop = altoFijo() + 8 + 'px';
      $('fase').scrollIntoView({ behavior: $s.calm.matches ? 'auto' : 'smooth', block: 'start' });
    }
    requestAnimationFrame(frame);
  };
  oyentes.para = () => {
    document.body.classList.remove('suena');
    $('ini').classList.remove('va');
    columna(-1);
    apagaBrazo();
    marca(null, new Set());
    for (const d of I) if (d.ac || ['pandeiro', 'cuica', ...BRILLO].includes(d.id)) {
      pinta(d.id);
      estado(d.id);
    }
    enTiempo(-1);
    enParte(-1);
    draw();
  };
}
