/* El motor migrado hace exactamente lo mismo que el index.html de antes de la migración.
   Con el azar fijado por una semilla, cada configuración da las mismas 96 vueltas que dio el motor viejo (oro-huellas.json). */
import { test, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { X } from './motor';
import { huellas } from './huellas';
import oro from './oro-huellas.json';
import { BOSSA, D, DOBRADAS, LEVADAS, LLAMA, MAXIXE, MEDIDA, PT, RODA, TRESILLO, VIR } from '../src/datos/instrumentos';
import { MEZCLA, PAR } from '../src/motor/armonia';
import { AVISAN } from '../src/motor/vuelta';
import { PARTES_DE, PRE } from '../src/datos/ritmos';
import { VIRADAS_BRID } from '../src/datos/toque';

/* Las viradas agregadas después de migrar cambian el sorteo: aquí se sacan, para comparar solo el motor */
for (const [id, l] of Object.entries(VIRADAS_BRID)) VIR[id][1]!.splice(-l.length);
/* Lo mismo con las llamadas del pandeiro */
delete LLAMA.pandeiro;
delete LLAMA.pandeiro2;
TRESILLO.length = 0;
/* El repique ganó un abierto medio y llamadas medidas: aquí vuelve a tener un solo abierto */
delete MEDIDA.repique;
/* El tantan ganó cortes medidos: dos entraron también como viradas */
VIR.tantan[1]!.splice(-2);
delete MEDIDA.tantan;
const uno = (p: string) => p.replace(/M/g, 'O');
for (const t of D.repique.t) t[1] = uno(t[1]);
VIR.repique[1] = VIR.repique[1]!.map(uno);
LLAMA.repique = LLAMA.repique.map(uno);
/* Y con los toques de maxixe: Entrenar sortea entre todos los del pandeiro */
PT.splice(-BOSSA.length);
PT.splice(-RODA.length);
PT.splice(-LEVADAS.length);
PT.splice(-MAXIXE.length);
/* El surdo y el repique ganaron viradas con golpes entre pasos */
for (const id of Object.keys(DOBRADAS)) delete DOBRADAS[id];
/* Y el banjo, que ahora mezcla más toques */
PAR.banjo = [[0, 1, 3]];
delete MEZCLA.banjo;
/* Los ritmos agregados después no estaban */
PRE.splice(PRE.findIndex(p => p[0] === 'Baiano'), 1);
PRE.splice(PRE.findIndex(p => p[0] === 'Bossa nova'), 1);
PRE.splice(PRE.findIndex(p => p[0] === 'Batucada'), 1);
/* El Samba lento de entonces no traía triángulo */
delete PRE.find(p => p[0] === 'Samba lento')![3].triangulo;
/* El Pagode de entonces traía banjo y otro bajo */
PRE[0][3].banjo = 0;
PRE[0][3].baixo = 0;
/* El Partido alto de entonces traía otro bajo */
PRE[1][3].baixo = 2;

/* Todos los ritmos partían con la estructura de Pagode */
for (const n of Object.keys(PARTES_DE)) delete PARTES_DE[n];

/* Las canciones cerraban con una virada al azar, sin aviso ni cierre en conjunto */
AVISAN.length = 0;

test('las huellas del motor son iguales a las de antes de migrar', () => {
  const H = huellas(X);
  const mias = Object.fromEntries(Object.entries(H).map(([k, v]) => [k, createHash('sha256').update(v.join('\n')).digest('hex').slice(0, 24)]));
  expect(Object.keys(mias).length).toBe(40);
  expect(mias).toEqual(oro);
});
