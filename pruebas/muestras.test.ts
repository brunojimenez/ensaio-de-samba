/* Cada golpe grabado de percusión tiene su WAV incrustado y su nivel en NIV. Si falta el nivel, el volumen da NaN y la banda se corta. */
// @ts-nocheck: pruebas traídas del index.html único; usan el motor por X
import { test, expect } from 'vitest';
import { X } from './motor';
import fs from 'node:fs';

test('cada golpe grabado tiene su WAV y su nivel', () => {
const M=Object.fromEntries(fs.readdirSync('muestras').filter(f=>f.endsWith('.wav')).map(f=>[f.slice(0,-4),1])),NIV=X.NIV;
let malo=0;const falta=(...x)=>{malo++;console.log('falta',...x)};
for(const d of X.I){if(d.ac){for(const m of X.CUERDA[d.id])if(!M[d.id+'_'+m])falta('muestra',d.id,m);continue}
 for(const s of d.s)if(!s[5]){const k=d.id.replace('2','')+'_'+(s[0]===s[0].toLowerCase()?s[0]+'_min':s[0]);if(!M[k])falta('muestra',k);if(!Number.isFinite(NIV[k]))falta('nivel',k);const z=d.id+d.alt+k.slice(k.indexOf('_'));if(M[z]&&!Number.isFinite(NIV[z]))falta('nivel',z)}}
console.log('golpes sin muestra o sin nivel:',malo);
expect(malo).toBe(0);
});
