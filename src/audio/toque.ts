/* Toque humano: el desvío en el tiempo y la fuerza de cada golpe, con las medidas de datos/toque.ts */
import { ACENTO, VARIA } from '../datos/toque';

const desvio: Record<string, number> = {};

/** Número al azar con distribución normal, recortado a ±2,2 */
const normal = (): number => {
  const z = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  return Math.max(-2.2, Math.min(2.2, z));
};

/** Segundos que se adelanta o atrasa este golpe. Va por oleadas: cada golpe parte del desvío del anterior. */
export const corre = (id: string): number => {
  const { ms, sigue } = VARIA;
  desvio[id] = (desvio[id] ?? 0) * sigue + normal() * Math.sqrt(1 - sigue * sigue);
  return Math.max(-2.2, Math.min(2.2, desvio[id])) * ms / 1000;
};

/** Volumen de este golpe según su semicorchea, más la variación natural */
export const pulsa = (id: string, x: number): number => 10 ** (((ACENTO[id]?.[x % 4] ?? 0) + normal() * VARIA.db) / 20);
