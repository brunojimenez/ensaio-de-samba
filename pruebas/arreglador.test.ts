/* El arreglador: cada modo se elige igual que antes de existir las estrategias, y con semilla un ensayo se repite exacto. */
import { test, expect } from 'vitest';
import { X } from './motor';
import { modoDe, MODOS } from '../src/motor/modos';
import { planVuelta } from '../src/motor/arreglador';
import { semilla, usarAzar } from '../src/motor/azar';
import { $m, nuevaMemoria } from '../src/motor/memoria';
import { CAC } from '../src/motor/armonia';

test('modoDe elige el mismo modo que las condiciones viejas de S.modo y S.niv', () => {
  for (const modo of [0, 1, 2]) for (const niv of [undefined, 0, 1, 2]) {
    const S = { modo, niv } as any, m = modoDe(S);
    const enCan = modo === 1 || !modo && niv === 1;
    expect(m.cancion(X.preset(X.PRE[0])) !== null).toBe(enCan);
    expect(m.entrena).toBe(modo === 2);
    expect(m.plano).toBe(!modo && !niv);
    expect(m.banda).toBe(!modo);
  }
  expect(Object.keys(MODOS)).toEqual(['simple', 'levada', 'avanzado', 'cancion', 'entrenar', 'temas']);
});

const ensayo = (n: number, cfg: object) => {
  usarAzar(semilla(n));
  const s = X.ajusta(X.preset(X.PRE[0]));
  Object.assign(s, cfg);
  X.set(s);
  Object.assign($m, nuevaMemoria());
  CAC.clear();
  const out: string[] = [];
  for (let i = 0; i < 64; i++) {
    const p = planVuelta();
    out.push(JSON.stringify({ F: p.F, V: p.V, parada: p.parada, fuera: [...p.fuera], NV: p.NV, parte: p.parte }));
  }
  usarAzar(null);
  return out;
};

test('con la misma semilla el ensayo se repite exacto; con otra cambia', () => {
  for (const cfg of [{ modo: 0, niv: 1 }, { modo: 0, niv: 2, vir: 4, es: 2, si: 1, dif: 3, mt: 1 }, { modo: 1, niv: 2, vir: 2 }]) {
    expect(ensayo(5, cfg)).toEqual(ensayo(5, cfg));
    expect(ensayo(5, cfg)).not.toEqual(ensayo(6, cfg));
  }
});
