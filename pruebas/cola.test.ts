import fs from 'node:fs';
import { test, expect } from 'vitest';
import { NYLON, alarga } from '../src/audio/cola';
import { COLAS, COLAS_PUNTEO, COLAS_VIOLAO } from '../src/datos/colas';
import { pcmDeWav } from '../herramientas/muestras';

const lee = (k: string) => { const b = pcmDeWav(fs.readFileSync(`muestras/${k.startsWith('violao') ? '' : 'cavaquinho_'}${k}.wav`), k); return Float32Array.from({ length: b.length / 2 }, (_, i) => b.readInt16LE(i * 2) / 32768); };
const rms = (o: Float32Array, a: number, n: number) => Math.sqrt(o.subarray(a, a + n).reduce((s, v) => s + v * v, 0) / n);

test('cada rasgueo grabado tiene su cola: ataque intacto, unión pareja, y se apaga sin saltos', () => {
  const tomas = fs.readdirSync('muestras').filter(f => /^cavaquinho_[A-G]\w*_[fs](\.\d)?\.wav$/.test(f)).map(f => f.slice(11, -4));
  expect(Object.keys(COLAS).sort()).toEqual(tomas.sort());
  for (const k of tomas) {
    const x = lee(k), o = alarga(x, COLAS[k]), a = COLAS[k][0];
    expect(o.length).toBeGreaterThan(44100);
    expect(o.subarray(0, a)).toEqual(x.subarray(0, a));
    const union = 20 * Math.log10(rms(o, a, 1300) / rms(x, a, 1300));
    expect(Math.abs(union), k).toBeLessThan(1.5);
    expect(rms(o, 26000, 2000), k).toBeLessThan(rms(o, a, 2000));
    expect(rms(o, 26000, 2000), k).toBeGreaterThan(rms(o, a, 2000) * .03);
    expect(Math.abs(o[o.length - 1])).toBeLessThan(1e-4);
    expect(o.every(v => Math.abs(v) <= 1.05), k).toBe(true);
  }
});

test('las notas graves del violão siguen sonando después del corte', () => {
  for (const k of Object.keys(COLAS_VIOLAO)) {
    const x = lee(k), o = alarga(x, COLAS_VIOLAO[k], NYLON), a = COLAS_VIOLAO[k][0], s = 44100;
    expect(o.subarray(0, a)).toEqual(x.subarray(0, a));
    expect(Math.abs(20 * Math.log10(rms(o, a, 1300) / rms(x, a, 1300))), k).toBeLessThan(1.5);
    const cae = 20 * Math.log10(rms(o, 1.2 * s, 4000) / rms(o, a, 4000));
    expect(cae, k).toBeLessThan(0);
    expect(cae, k).toBeGreaterThan(-12);
    expect(Math.abs(o[o.length - 1])).toBeLessThan(1e-4);
  }
});

test('cada nota suelta del cavaquinho sigue sonando después de la grabación', () => {
  const tomas = fs.readdirSync('muestras').filter(f => /^cavaquinho_\d+(\.\d)?\.wav$/.test(f)).map(f => f.slice(11, -4));
  expect(Object.keys(COLAS_PUNTEO).sort()).toEqual(tomas.sort());
  for (const k of tomas) {
    const x = lee(k), o = alarga(x, COLAS_PUNTEO[k]), a = COLAS_PUNTEO[k][0];
    expect(o.length).toBeGreaterThan(x.length * 1.5);
    expect(o.subarray(0, a)).toEqual(x.subarray(0, a));
    expect(Math.abs(20 * Math.log10(rms(o, a, 1300) / rms(x, a, 1300))), k).toBeLessThan(1.5);
    expect(rms(o, 30000, 2000), k).toBeLessThan(rms(o, a, 2000));
    expect(Math.abs(o[o.length - 1])).toBeLessThan(1e-4);
    expect(o.every(v => Math.abs(v) <= 1.05), k).toBe(true);
  }
});
