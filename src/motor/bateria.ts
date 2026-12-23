/* Lo que cambia en la Batucada de una sección a otra. Se suma sobre lo que ya armó la vuelta, y las tres maneras se turnan.
   Conversación: el repique de escola pregunta y le responden; la terceira cambia.
   Olas: tamborins, agogô y caixas entran y salen, y la fuerza sube y baja.
   Aire: el tamborim y la caixa dejan huecos.
   Los toques salen de la lista de cada instrumento; las figuras del repique, las respuestas y el orden son propios. */
import { $s } from '../estado';
import { D, VIR } from '../datos/instrumentos';
import { azar } from '../util';
import { MARCA } from './banda';
import { $m } from './memoria';
import { esBateria } from './modos';
import { audible } from './patrones';

export const TURNOS = ['conversa', 'olas', 'aire'] as const;
let turno = 0;

/** Toque que trae el ritmo: si el usuario eligió otro, se respeta el suyo */
const FABRICA: Record<string, number> = { surdo3: 0, caixa: 4, repinique: 0, tamborim: 2 };

/** El repique sostiene el ritmo sin repetirse. Propias */
export const LEVA = ['sttOsttOstOOsttO', 'sttOsttO.tOO.tOO', 'sttOsO.OsttOstOO', 'sttO.tOOsttOsO.O'];

/** Lo que contestan caixas y tamborins en el segundo compás. Propias */
export const CONTESTAN = ['X..X.X..', 'X.X..X..', '..X.X.X.', 'X..XX.X.'];

function pon(id: string, p: string, r?: string, luz?: number): void {
  if ($s.S.i[id].k === FABRICA[id] && audible(id) && !$m.fuera.has(id) && !$m.F[id] && $m.V?.id !== id) $m.F[id] = { p, ...(r && { r }), ...(luz && { luz }) };
}

function conversa(j: number): void {
  const llama = j % 4 === 3 && !$m.V && $s.S.i.repinique.k === FABRICA.repinique && audible('repinique') && !$m.fuera.has('repinique');
  if (llama) {
    /* el repique pregunta un compás y le contestan en el otro; los surdos y el ganzá no paran */
    const q = VIR.repinique[1]!.map(p => p.slice(0, 8)).filter(p => p !== $m.usada.pregunta && [...p].filter(z => z !== '.').length >= 5),
      f = azar(CONTESTAN);
    pon('repinique', ($m.usada.pregunta = azar(q)) + 's..O...O', 'Pregunta', 1.35);
    pon('caixa', 'x.x.x.x.' + f, 'Responde', 1.2);
    pon('tamborim', '........' + f, 'Responde', 1.2);
  } else if (j % 4) pon('repinique', azar(LEVA));
  pon('surdo3', llama ? '....O.O.O.OO.O.O' : D.surdo3.t[j % 4][1]);
}

function olas(c: number, j: number, n: number, t: number): void {
  /* [desde, hasta, quiénes descansan] de cada par de vueltas */
  const [a, b, ...calla]: [number, number, ...string[]] = t === 4 || n < 8
    ? ([[.55, .6, 'tamborim', 'agogo'], [.65, .8, 'tamborim'], [.8, 1.1], [1.1, 1.1]] as [number, number, ...string[]][])[Math.min(3, n < 8 ? 2 + (j >> 1) : j >> 1)]
    : ([[1.2, 1.2], [1.2, 1.2], [.5, .55, 'caixa', 'agogo'], [.6, 1.2]] as [number, number, ...string[]][])[(j >> 1) % 4];
  const sube = (x: number) => a + (b - a) * x, m = j % 2 / 2, va = sube(m), vb = sube(m + .5);
  for (const id of Object.keys($m.NV)) if (id !== 'r') {
    const [lo, hi] = MARCA.includes(id) ? [Math.sqrt(va), Math.sqrt(vb)] : [va, vb];
    /* nivel() reparte la subida en dos vueltas, según si c es par: aquí se pide la parte que toca a esta */
    $m.NV[id] = c % 2 ? [2 * lo - hi, hi] : [lo, 2 * hi - lo];
  }
  $m.NV.r = true;
  const f = calla.filter(id => audible(id) && $m.V?.id !== id);
  if (f.length && !$s.solo) {
    $m.fuera = new Set([...$m.fuera, ...f]);
    for (const id of f) delete $m.F[id];
  }
}

/** La manera que toca en esta sección */
export const manera = () => TURNOS[turno % 3];

/** Le quita lo chato a la bateria. No toca los diálogos, los silencios ni el cierre */
export function bateria(c: number): void {
  if (!esBateria($s.S) || $m.parada) return;
  const w = $m.parte && !$m.parte.fin ? $m.parte : null,
    x = c % 16, j = w ? w.j : x % 12, n = w ? w.n : x < 12 ? 12 : 4, t = w ? w.t : x < 12 ? 4 : 2;
  if (!c) turno = 0; else if (!j) turno++;
  const va = manera();
  if (va === 'conversa') conversa(j);
  else if (va === 'olas') { if (t !== 6) olas(c, j, n, t); }
  else {
    pon('tamborim', D.tamborim.t[0][1]);
    pon('caixa', D.caixa.t[3][1]);
  }
}
