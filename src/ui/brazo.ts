/* Brazo del cavaquinho: dónde se pisa cada nota de la escala. La cuerda aguda va arriba, como en una tablatura. */
import { CUERDAS, nombresEscala, notasEscala, posicion } from '../datos/escalas';
import { $s } from '../estado';
import { tr } from '../i18n/traducir';
import { conEscala } from '../motor/patrones';
import { $ } from '../util';

const CUERDA_N = ['D', 'G', 'B', 'D'];

export function dibujaBrazo(): void {
  const el = $('bra');
  el.hidden = !conEscala();
  if (el.hidden) return;
  const { es, no } = $s.S.ent, k = [es, no, $s.LG, $s.CL].join();
  if (el.dataset.k === k) return;
  el.dataset.k = k;
  const m = notasEscala(es, no), nombres = nombresEscala(es, no), { de, a, n } = posicion(m),
    trastes = Array.from({ length: a - de + 1 }, (_, x) => de + x);
  el.innerHTML = `<caption>${tr('Los números son los trastes; el 0 es la cuerda al aire. La cuerda de arriba es la aguda.')}</caption>`
    + `<tr><th scope="col">${tr('Cuerda')}</th>${trastes.map(t => `<th scope="col">${t}</th>`).join('')}</tr>`
    + CUERDAS.map((_, c) => `<tr><th scope="row">${CUERDA_N[c]}</th>${trastes.map(t => {
      const x = n.findIndex(q => q[0] === c && q[1] === t);
      return `<td${t ? '' : ' class="aire"'}>${x < 0 ? '' : `<b data-n="${m[x]}"${x % 7 ? '' : ' class="raiz"'}>${nombres[x]}</b>`}</td>`;
    }).join('')}</tr>`).reverse().join('');
}

/** Marca la nota que suena. m viene en Re, como las frases del motor; sin nota, sigue la anterior */
export function notaBrazo(m?: number): void {
  if (m === undefined) return;
  const real = m + $s.S.tono + Math.round($s.S.gp);
  for (const b of $('bra').querySelectorAll<HTMLElement>('b')) b.classList.toggle('ya', +b.dataset.n! === real);
}

export const apagaBrazo = (): void => { for (const b of $('bra').querySelectorAll('.ya')) b.classList.remove('ya'); };
