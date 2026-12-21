/* Fuente de azar del motor. Por defecto es Math.random; las pruebas y quien quiera repetir un ensayo
   ponen una con semilla (semilla(n)). El audio (la pequeña imprecisión humana de cada golpe) no pasa por aquí. */
let fuente: (() => number) | null = null;

export const rnd = (): number => (fuente ?? Math.random)();

/** Cambia la fuente de azar del motor; null vuelve a Math.random. */
export function usarAzar(f: (() => number) | null): void {
  fuente = f;
}

/** Generador con semilla (mulberry32): misma semilla, mismas vueltas. */
export function semilla(n: number): () => number {
  let a = n | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
