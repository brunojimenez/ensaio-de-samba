/* Cada golpe grabado de percusión tiene su WAV incrustado y su nivel en NIV. Si falta el nivel, el volumen da NaN y la banda se corta. */
import { test, expect } from 'vitest';
import { X } from './motor';
import fs from 'node:fs';
import { RASGUEO } from '../src/datos/armonia';

test('cada golpe grabado tiene su WAV y su nivel', () => {
const M=Object.fromEntries(fs.readdirSync('muestras').filter(f=>f.endsWith('.wav')).map(f=>[f.slice(0,-4),1])),NIV=X.NIV;
let malo=0;const falta=(...x:unknown[])=>{malo++;console.log('falta',...x)};
for(const d of X.I){if(d.ac){for(const m of X.CUERDA[d.id])if(!M[d.id+'_'+m])falta('muestra',d.id,m);if(d.id==='cavaquinho')for(const [a] of Object.values(RASGUEO).flat())for(const r of 'fsk')if(!M[`${d.id}_${a}_${r}`])falta('rasgueo',a,r);continue}
 for(const s of d.s)if(!s[5]){const k=d.id.replace(/[23]$/,'')+'_'+(s[0]===s[0].toLowerCase()?s[0]+'_min':s[0]);if(!M[k])falta('muestra',k);if(!Number.isFinite(NIV[k]))falta('nivel',k);const z=d.id+d.alt+k.slice(k.indexOf('_'));if(M[z]&&!Number.isFinite(NIV[z]))falta('nivel',z)}}
console.log('golpes sin muestra o sin nivel:',malo);
expect(malo).toBe(0);
});

/* El cargador salta los golpes con detalle, salvo los que se declaran dueños de su archivo con `de`. Sin eso quedan mudos */
test('cada sonido que sube carga su propio archivo', () => {
  const suben = X.I.flatMap(d => d.s.filter(s => s[5]?.crece).map(s => [d.id, s] as const));
  expect(suben.length).toBe(9);
  for (const [id, s] of suben) {
    expect(s[5]!.de).toBe(s[0]);
    expect(fs.existsSync(`muestras/${id}_${s[0]}.wav`)).toBe(true);
    expect(X.NIV[`${id}_${s[0]}`]).toBeGreaterThan(0);
  }
});
