/* Viradas medidas en BRID, tomas extra y variación del toque */
import { expect, test } from 'vitest';
import './entorno';
import fs from 'node:fs';
import { CORTES, D, DOBRADAS, LEVADAS, LLAMA, MEDIDA, PT, TRESILLO, VIR } from '../src/datos/instrumentos';
import { VARIA, VIRADAS_BRID, fuerza } from '../src/datos/toque';
import { corre, pulsa } from '../src/audio/toque';

test('cada virada nueva tiene 16 pasos, letras del instrumento y una fuerza por golpe', () => {
  for (const [id, l] of Object.entries(VIRADAS_BRID)) {
    const letras = new Set(D[id].s.map(s => s[0]));
    expect(new Set(VIR[id][1]).size, id + ' repite una virada').toBe(VIR[id][1]!.length);
    for (const [p, f] of l) {
      expect(p.length).toBe(16);
      expect(f.length).toBe(16);
      for (let x = 0; x < 16; x++) {
        expect(p[x] === '.').toBe(f[x] === '.');
        if (p[x] !== '.') expect(letras.has(p[x]), `${id} ${p}`).toBe(true);
        expect(fuerza(id, p, x)).toBeGreaterThanOrEqual(.6 - (p[x] === '.' ? 0 : 1e-9));
        expect(fuerza(id, p, x)).toBeLessThanOrEqual(1.4 + 1e-9);
      }
    }
  }
  expect(fuerza('surdo', 'm...O...m...O...', 4)).toBe(1);
});

test('las tomas extra parten en 2, van seguidas y tienen su toma base', () => {
  const T = fs.readdirSync('muestras').filter(f => f.endsWith('.wav')).map(f => f.slice(0, -4)), S = new Set(T);
  const extra = T.filter(k => /\.\d$/.test(k));
  expect(extra.length).toBeGreaterThan(80);
  for (const k of extra) {
    const [b, n] = k.split('.');
    expect(S.has(b), k).toBe(true);
    if (+n > 2) expect(S.has(`${b}.${+n - 1}`), k).toBe(true);
  }
});

test('el desvío es el elegido, tiene tope y va por oleadas', () => {
  const v = Array.from({ length: 20000 }, () => corre('x') * 1000), m = v.reduce((a, b) => a + b) / v.length;
  const s2 = v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length;
  let c = 0;
  for (let i = 1; i < v.length; i++) c += (v[i] - m) * (v[i - 1] - m);
  expect(Math.max(...v.map(Math.abs))).toBeLessThan(VARIA.ms * 2.3);
  expect(Math.sqrt(s2)).toBeGreaterThan(VARIA.ms * .75);
  expect(c / v.length / s2).toBeGreaterThan(.55);
  for (let i = 0; i < 500; i++) { const g = pulsa('tamborim', i); expect(g).toBeGreaterThan(.6); expect(g).toBeLessThan(1.5); }
});

test('las llamadas del pandeiro cierran con graves en cualquier corte', () => {
  const letras = new Set(D.pandeiro.s.map(s => s[0]));
  expect(new Set(LLAMA.pandeiro).size).toBe(6);
  for (const p of LLAMA.pandeiro) {
    expect(p).toHaveLength(16);
    for (const c of p) expect(c === '.' || letras.has(c), p).toBe(true);
    expect([...p.slice(8)].filter(c => c === 'G').length, p).toBeGreaterThanOrEqual(4);
    expect(p[15], p).toBe('G');
    expect(p.slice(12), p).not.toContain('j');
    for (const s of [11, ...CORTES.map(c => c.s)]) expect([...p.slice(s)].filter(c => c !== '.').length, p).toBeGreaterThanOrEqual(4);
  }
});

test('los tresillos no pisan pasos escritos y terminan antes del 1', () => {
  const letras = new Set(D.pandeiro.s.map(s => s[0]));
  expect(TRESILLO.some(z => z.x[0][0] >= 11), 'falta uno para la llamada corta').toBe(true);
  for (const { p, x } of TRESILLO) {
    expect(p).toHaveLength(16);
    expect(x).toHaveLength(6);
    for (const [k, l] of x) { expect(letras.has(l)).toBe(true); expect(k).toBeLessThan(16); expect(p[k | 0]).toBe('.'); }
  }
});

test('las llamadas medidas caben en la vuelta y usan los golpes de su instrumento', () => {
  expect(MEDIDA.repique.length).toBe(4);
  expect(MEDIDA.tantan.length).toBe(3);
  for (const [id, l] of Object.entries(MEDIDA)) {
    const letras = new Set(D[id].s.map(s => s[0]));
    expect(new Set(l.map(z => z.p)).size, id).toBe(l.length);
    for (const { p, x } of l) {
      expect(p).toHaveLength(16);
      expect(p).toContain('O');
      /* dos golpes casi juntos suenan a error: el más apretado de los músicos deja 0,29 pasos */
      const g = [...[...p].flatMap((c, k) => c === '.' ? [] : [k]), ...x.map(z => z[0])].sort((a, b) => a - b);
      for (let i = 1; i < g.length; i++) expect(g[i] - g[i - 1], p).toBeGreaterThan(.28);
      for (const c of p) expect(c === '.' || letras.has(c), p).toBe(true);
      for (const [k, c] of x) { expect(letras.has(c)).toBe(true); expect(k).toBeGreaterThan(1); expect(k).toBeLessThan(16); expect(k % 1).toBeGreaterThan(0); }
    }
  }
});

test('la fuerza medida se mantiene al alternar grave y medio', () => {
  for (const [p] of VIRADAS_BRID.repique) for (let x = 0; x < 16; x++) expect(fuerza('repique', p.replace(/OO/g, 'OM'), x)).toBe(fuerza('repique', p, x));
});

test('las levadas medidas son toques nuevos del pandeiro', () => {
  const letras = new Set(D.pandeiro.s.map(s => s[0]));
  for (const [n, p] of LEVADAS) {
    expect(p, n).toHaveLength(16);
    expect(PT.filter(t => t[1] === p), n).toHaveLength(1);
    for (const c of p) expect(c === '.' || letras.has(c), n).toBe(true);
  }
});

test('las viradas con golpes entre pasos no enciman golpes', () => {
  for (const [id, l] of Object.entries(DOBRADAS)) {
    const letras = new Set(D[id].s.map(s => s[0]));
    for (const { p, x } of l) {
      expect(p, id).toHaveLength(16);
      for (const c of p) expect('.-'.includes(c) || letras.has(c), id).toBe(true);
      const g = [...[...p].flatMap((c, k) => '.-'.includes(c) ? [] : [k]), ...x.map(z => z[0])].sort((a, b) => a - b);
      for (let i = 1; i < g.length; i++) expect(g[i] - g[i - 1], p).toBeGreaterThan(.28);
      for (const [k, c] of x) { expect(letras.has(c)).toBe(true); expect(k).toBeLessThan(16); expect(p[k | 0]).not.toBe('-'); }
    }
  }
});
