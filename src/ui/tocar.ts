/* Qué hace la pantalla cuando la banda arranca y cuando para. El programador avisa; no conoce la pantalla */
import { oyentes } from '../audio/programador';
import { BRILLO, I } from '../datos/instrumentos';
import { $s } from '../estado';
import { tr } from '../i18n/traducir';
import { modoDe } from '../motor/modos';
import { $ } from '../util';
import { apagaBrazo } from './brazo';
import { draw } from './panel';
import { columna, enParte, enTiempo, estado, frame, marca, pinta } from './vista';

export function montar_Tocar(): void {
  oyentes.arranca = () => {
    $('play').textContent = tr('Parar');
    if (modoDe($s.S).entrena) {
      $('fase').style.scrollMarginTop = document.querySelector<HTMLElement>('.top')!.offsetHeight + 8 + 'px';
      $('fase').scrollIntoView({ behavior: $s.calm.matches ? 'auto' : 'smooth', block: 'start' });
    }
    requestAnimationFrame(frame);
  };
  oyentes.para = () => {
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
