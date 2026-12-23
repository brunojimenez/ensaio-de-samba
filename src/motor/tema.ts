/* Canción con partitura: la banda sigue sus acordes y el cavaquinho toca la melodía. */
import { $s } from '../estado';
import { $m } from './memoria';
import type { Acorde } from '../datos/armonia';
import { CANCIONES, seccion } from '../datos/canciones';
import type { Cancionero, Compas } from '../datos/canciones';
import { MAXIXE } from '../datos/instrumentos';
import { donde } from './cancion';
import { modoDe } from './modos';
import { pat } from './patrones';
import { camina } from './voces';

export const MELODIA = 'cavaquinho';

/** La canción con partitura que suena, o null si se toca libre */
export function tema(): Cancionero | null {
  return modoDe($s.S).id === 'temas' ? CANCIONES[$s.S.tema] : null;
}

/** Los dos compases de la vuelta c; null si no hay partitura o la canción ya cerró */
function compases(c: number): Compas[] | null {
  const t = tema(), w = t && donde(c);
  if (!t || !w || w.fin) return null;
  return seccion($s.S.tema, t.partes[w.k][1]).slice(w.j * 2, w.j * 2 + 2);
}

/** Acordes de la vuelta: uno si los dos compases comparten acorde */
export function acordesTema(c: number): Acorde[] | null {
  const q = compases(c), t = tema();
  if (!q || !t) return null;
  /* la partitura está en su tono; el motor piensa en Re y S.tono lo devuelve a su lugar */
  const [a, b] = q.map(({ ac }): Acorde => [(ac[0] - t.tono + 12) % 12, ac[1], { o: 0, m: t.menor }]);
  return a[0] === b[0] && a[1] === b[1] ? [a] : [a, b];
}

/** Pone la melodía sobre lo que armó la banda, y saca lo que la taparía */
export function ponMelodia(c: number): void {
  const q = compases(c), t = tema();
  if (!q || !t) return;
  const m = [...q[0].notas, ...q[1].notas].map(n => n === undefined ? undefined : n - t.tono);
  if ($m.V && [MELODIA, 'banjo'].includes($m.V.id)) $m.V = null;
  if ($m.F.banjo?.m) delete $m.F.banjo;
  if ($m.F.violao?.r === 'Punteo') delete $m.F.violao;
  if ($m.fuera.has(MELODIA) || $m.fuera.has('violao')) $m.fuera = new Set([...$m.fuera].filter(id => id !== MELODIA && id !== 'violao'));
  $m.F[MELODIA] = { p: Array.from(m, n => n === undefined ? '.' : 'n').join(''), m, r: 'Melodía', luz: 1.3 };
  $m.NV[MELODIA] = [1.1, 1.1];
  if ($s.S.i.violao.on && !$m.parada && $m.V?.id !== 'violao' && !$m.F.violao?.r) {
    const b = camina(c, m, $m.F.violao?.p ?? pat('violao'));
    if (b) $m.F.violao = b;
  }
  /* «Mi toque» manda sobre el de la canción. Refrão (2) e instrumental (3) van llenos */
  if (t.maxixe && $s.S.i.pandeiro.k >= 0) {
    const [n, p] = MAXIXE[+[2, 3].includes($m.parte?.t ?? 0)];
    $m.F.pandeiro = { p, n };
  }
}
