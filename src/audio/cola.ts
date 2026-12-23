/* Alarga una grabación de cuerda que se corta antes de apagarse: conserva el ataque del músico y la sigue con sus propios parciales, que se apagan más rápido mientras más agudos */
const SR = 44100, CRUCE = Math.round(SR * .03), FIN = Math.round(SR * .25);
/* Cuerda: cuánto dura en segundos, y cuántos dB por segundo pierde cada frecuencia. Medido en las grabaciones y redondeado */
export interface Cuerda { dura: number; hz: number[]; db: number[] }
export const CAVACO: Cuerda = { dura: 1.15, hz: [250, 1000, 2300, 4500, 9000], db: [18, 24, 34, 46, 62] };
export const NYLON: Cuerda = { dura: 2.2, hz: [80, 250, 1000, 3000, 9000], db: [7, 12, 18, 35, 60] };
function apaga(f: number, { hz: HZ, db: DB }: Cuerda): number {
  if (f <= HZ[0]) return DB[0];
  for (let i = 1; i < HZ.length; i++) if (f <= HZ[i]) return DB[i - 1] + (DB[i] - DB[i - 1]) * Math.log(f / HZ[i - 1]) / Math.log(HZ[i] / HZ[i - 1]);
  return DB[DB.length - 1];
}

/** Hace la cola de a un parcial por paso, para poder repartir el trabajo y no trabar la música en un teléfono */
export function* alargaDeAPoco(x: Float32Array, p: number[], q = CAVACO): Generator<void, Float32Array<ArrayBuffer>> {
  const LARGO = Math.round(SR * q.dura), a = p[0], n = LARGO - a, y = new Float32Array(n), o = new Float32Array(LARGO);
  for (let k = 1; k < p.length; k += 3) {
    const w = 2 * Math.PI * p[k] / SR, d = 10 ** (-apaga(p[k], q) / 20 / SR), c = Math.cos(w) * d, s = Math.sin(w) * d;
    let re = p[k + 1], im = p[k + 2];
    for (let i = 0; i < n; i++) {
      y[i] += re;
      const r = re * c - im * s;
      im = re * s + im * c;
      re = r;
    }
    yield;
  }
  /* la cola entra al mismo volumen que traía la grabación */
  let ex = 0, ey = 0;
  for (let i = 0; i < CRUCE; i++) { ex += x[a + i] ** 2; ey += y[i] ** 2; }
  const g = ey ? Math.sqrt(ex / ey) : 0;
  o.set(x.subarray(0, a));
  for (let i = 0; i < n; i++) {
    const m = Math.min(1, i / CRUCE), s = Math.min(1, (n - 1 - i) / FIN);
    o[a + i] = (m < 1 ? x[a + i] * (1 - m) : 0) + y[i] * g * m * Math.sin(s * Math.PI / 2) ** 2;
  }
  return o;
}

export function alarga(x: Float32Array, p: number[], q = CAVACO): Float32Array<ArrayBuffer> {
  const g = alargaDeAPoco(x, p, q);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
