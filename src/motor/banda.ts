import { $m } from './memoria';
import { $s } from '../estado';
import { BRILLO, D, I } from '../datos/instrumentos';
import { tr } from '../i18n/traducir';
import { esBateria } from './modos';
import { azar } from '../util';

/* Entradas y salidas: cada 4 vueltas (8 compases) alguien descansa o vuelve. es=1: surdo y tantan nunca salen; es=2: puede salir cualquiera. Siempre suenan al menos dos */
export const MARCA = ['surdo', 'tantan', 'surdo2', 'surdo3'];

export const LLENA = ['pandeiro', 'pandeiro2', 'ganza', 'repique', 'repinique', 'caixa', 'reco', 'tamborim'];

export const entra = (id: string) => {
  $m.base = new Set($m.base);
  $m.base.delete(id);
  $m.fuera = new Set($m.fuera);
  $m.fuera.delete(id);
};

/* Rondas: 8 tiempos, o sea 2 vueltas. dif=1: cada ronda cambia de volumen y destaca a otro; dif=2: 4 vueltas de estrofa y 4 de refrão; dif=3: las dos.
   En la estrofa el pandeiro lleva semicorcheas corridas y en el refrão el partido alto, como en los discos que transcribe Osmianski */
export const RON: [string, number, number][] = [['Suave', .5, .5], ['Va creciendo', .5, 1], ['Fuerte', 1.1, 1.1], ['Media', .78, .78]];

export const ADORNO = ['palmas', 'pandeiro2', 'tamborim', 'agogo', 'caixa', 'cuica', 'reco', 'asalato'];

export const esEstrofa = (c: number) => $s.S.dif > 1 && !$s.solo && c % 8 < 4;

export function ronda(c: number) {
  const n = $s.S.dif || 0,
    on = I.map(d => d.id).filter(id => $s.S.i[id].on && !BRILLO.includes(id)),
    t = [];
  $m.NV = {};
  let q = [...$m.base];
  if (esEstrofa(c) && !esBateria($s.S)) {
    const a = on.filter(id => ADORNO.includes(id));
    for (const id of a) if (!q.includes(id) && on.length - q.length > 3) q.push(id);
  }
  q = q.filter((x, k) => q.indexOf(x) === k);
  if (q.length !== $m.fuera.size || q.some(id => !$m.fuera.has(id))) $m.fuera = new Set(q);
  if (n > 1 && !$s.solo) t.push(tr(c % 8 < 4 ? 'Estrofa' : 'Refrão'));
  if (n & 1 && !$s.solo) {
    const [nom, a, b] = RON[(c >> 1) % 4],
      u = on.filter(id => !MARCA.includes(id) && !$m.fuera.has(id));
    if (c % 2 === 0 || !$m.destaca || !u.includes($m.destaca)) {
      const z = u.filter(id => id !== $m.destaca);
      $m.destaca = azar(z.length ? z : u) || null;
    }
    for (const id of on) $m.NV[id] = [a, b].map(v => (MARCA.includes(id) ? Math.sqrt(v) : v) * (id === $m.destaca ? 1.45 : 1));
    $m.NV.r = nom === 'Va creciendo';
    t.push(tr(nom));
    if ($m.destaca) t.push(tr('destaca {0}', tr(D[$m.destaca].n)));
  }
  $m.seccion = t.join(' · ');
}

export const nivel = (id: string, c: number, x: number): number => {
  const v = $m.NV[id],
    l = $m.F[id]?.luz || 1;
  return l * (v ? $m.NV.r ? v[0] + (v[1] - v[0]) * (c % 2 * 16 + x) / 32 : v[0] : 1);
};

