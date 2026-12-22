/* El motor migrado hace exactamente lo mismo que el index.html de antes de la migración.
   Con el azar fijado por una semilla, cada configuración da las mismas 96 vueltas que dio el motor viejo (oro-huellas.json). */
import { test, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { X } from './motor';
import { huellas } from './huellas';
import oro from './oro-huellas.json';
import { LLAMA, MAXIXE, PT, TRESILLO, VIR } from '../src/datos/instrumentos';
import { MEZCLA, PAR } from '../src/motor/armonia';
import { PRE } from '../src/datos/ritmos';
import { VIRADAS_BRID } from '../src/datos/toque';

/* Las viradas agregadas después de migrar cambian el sorteo: aquí se sacan, para comparar solo el motor */
for (const [id, l] of Object.entries(VIRADAS_BRID)) VIR[id][1]!.splice(-l.length);
/* Lo mismo con las llamadas del pandeiro */
delete LLAMA.pandeiro;
delete LLAMA.pandeiro2;
TRESILLO.length = 0;
/* Y con los toques de maxixe: Entrenar sortea entre todos los del pandeiro */
PT.splice(-MAXIXE.length);
/* Y el banjo, que ahora mezcla más toques */
PAR.banjo = [[0, 1, 3]];
delete MEZCLA.banjo;
/* El Pagode de entonces traía banjo */
PRE[0][3].banjo = 0;

test('las huellas del motor son iguales a las de antes de migrar', () => {
  const H = huellas(X);
  const mias = Object.fromEntries(Object.entries(H).map(([k, v]) => [k, createHash('sha256').update(v.join('\n')).digest('hex').slice(0, 24)]));
  expect(Object.keys(mias).length).toBe(40);
  expect(mias).toEqual(oro);
});
