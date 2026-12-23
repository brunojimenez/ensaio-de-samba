/* Bossa nova: suave, con el violão al frente */
import { afterAll, expect, test } from 'vitest';
import { X } from './motor';
import * as A from '../src/acciones';
import { $s } from '../src/estado';
import { semilla, usarAzar } from '../src/motor/azar';
import { reiniciaMotor } from '../src/motor/arreglador';
import { batida, notasVibra } from '../src/motor/voces';

const N = X.PRE.findIndex(p => p[0] === 'Bossa nova');
afterAll(() => usarAzar(null));

test('el pulgar marca los tiempos y los dedos caen donde dicen las fuentes', () => {
  const [, dos] = X.D.violao.t.find(t => t[0] === 'Bossa nova')!, [, uno] = X.D.violao.t.find(t => t[0] === 'Bossa nova, un compás')!;
  for (const p of [uno, dos]) for (const x of [0, 4, 8, 12]) expect('BbQq').toContain(p[x]);
  const dedos = (p: string) => [...p].flatMap((z, x) => 'BQlc'.includes(z) ? [x] : []);
  expect(dedos(uno)).toEqual([0, 2, 5, 8, 10, 13]);
  expect(dedos(dos)).toEqual([0, 2, 5, 7, 10, 13]);
});

test('En vivo no corta la calma, y al cambiar de ritmo vuelve el volumen normal', () => {
  $s.S = X.ajusta(X.preset(X.PRE[0]));
  A.eligePreset(N); A.ponNivel(1);
  expect($s.S.i.pandeiro.f).toBe(.75);
  usarAzar(semilla(5)); X.reset();
  for (let k = 0; k < 96; k++) { const r = X.run(); expect(r.parada).toBe(false); expect([4, 5]).not.toContain(r.parte?.t); }
  expect(X.ajusta(JSON.parse(JSON.stringify($s.S))).i.pandeiro.f).toBe(.75);
  A.eligePreset(0);
  expect($s.S.i.pandeiro.f).toBeUndefined();
});

test('en Canciones el segundo cavaquinho calla y deja la armonía al violão', () => {
  $s.S = X.ajusta(X.preset(X.PRE[N]));
  expect(batida()).toMatch(/^\.{16}$/);
});

test('el aro marca la clave y el triángulo adorna a veces, sin sonar seguido', () => {
  $s.S = X.ajusta(X.preset(X.PRE[N])); A.ponNivel(1);
  usarAzar(semilla(9)); reiniciaMotor();
  let n = 0, seguidas = 0, antes = false;
  for (let k = 0; k < 96; k++) {
    const suena = !!X.run().F.triangulo;
    n += +suena; seguidas += +(suena && antes); antes = suena;
  }
  expect(X.pat('aro')).toBe('X..x..X...x..x..');
  expect(n).toBeGreaterThan(8); expect(n).toBeLessThan(48); expect(seguidas).toBe(0);
});

test('la primera ola abre la música, el platillo solo sube antes de una parte y el vibráfono responde sin parar solo en el instrumental', () => {
  $s.S = X.ajusta(X.preset(X.PRE[N])); A.ponNivel(1);
  usarAzar(semilla(4)); reiniciaMotor();
  const n = { solo: [0, 0], resto: [0, 0] };
  for (let k = 0; k < 192; k++) {
    const r = X.run(), v = r.parte!.t === 3 ? n.solo : n.resto;
    if (!k) expect(r.F.olas.p[0]).toBe('O');
    if (r.F.pratos) { expect(r.F.pratos.p).toBe('........S.......'); expect(r.parte!.j).toBe(r.parte!.n! - 1); }
    v[0]++; v[1] += +!!r.F.vibrafone;
  }
  expect(n.solo[1] / n.solo[0]).toBeGreaterThan(.7);
  expect(n.resto[1] / n.resto[0]).toBeLessThan(.4);
});

test('el vibráfono toca notas del acorde y se queda en su registro', () => {
  for (const t in X.TIPO) for (let r = 0; r < 12; r++) for (let g = 0; g < 5; g++) for (const m of notasVibra(g, [r, t] as any)) {
    expect(X.TIPO[t].map((x: number) => (r + x) % 12)).toContain((m - 62 + 120) % 12);
    expect(m).toBeGreaterThanOrEqual(64); expect(m).toBeLessThanOrEqual(88);
  }
});
