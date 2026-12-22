/* Alarga un rasgueo grabado: conserva el ataque del músico y sigue el acorde con sus propios parciales, que se apagan más rápido mientras más agudos */
const SR = 44100, CRUCE = Math.round(SR * .03), LARGO = Math.round(SR * 1.15), FIN = Math.round(SR * .25);
/* Cuántos dB por segundo pierde cada frecuencia. Medido en los acordes que más duran en la grabación original y redondeado */
const HZ = [250, 1000, 2300, 4500, 9000], DB = [18, 24, 34, 46, 62];
export function apaga(f: number): number {
  if (f <= HZ[0]) return DB[0];
  for (let i = 1; i < HZ.length; i++) if (f <= HZ[i]) return DB[i - 1] + (DB[i] - DB[i - 1]) * Math.log(f / HZ[i - 1]) / Math.log(HZ[i] / HZ[i - 1]);
  return DB[DB.length - 1];
}

export function alarga(x: Float32Array, p: number[]): Float32Array<ArrayBuffer> {
  const a = p[0], n = LARGO - a, y = new Float32Array(n), o = new Float32Array(LARGO);
  for (let k = 1; k < p.length; k += 3) {
    const w = 2 * Math.PI * p[k] / SR, d = 10 ** (-apaga(p[k]) / 20 / SR), c = Math.cos(w) * d, s = Math.sin(w) * d;
    let re = p[k + 1], im = p[k + 2];
    for (let i = 0; i < n; i++) {
      y[i] += re;
      const r = re * c - im * s;
      im = re * s + im * c;
      re = r;
    }
  }
  /* la cola entra al mismo volumen que traía la grabación */
  let ex = 0, ey = 0;
  for (let i = 0; i < CRUCE; i++) { ex += x[a + i] ** 2; ey += y[i] ** 2; }
  const g = ey ? Math.sqrt(ex / ey) : 0;
  o.set(x.subarray(0, a));
  for (let i = 0; i < n; i++) {
    const m = Math.min(1, i / CRUCE), q = Math.min(1, (n - 1 - i) / FIN);
    o[a + i] = (m < 1 ? x[a + i] * (1 - m) : 0) + y[i] * g * m * Math.sin(q * Math.PI / 2) ** 2;
  }
  return o;
}
