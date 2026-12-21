import { rnd } from './motor/azar';

export const $ = (i: string) => document.getElementById(i) as HTMLElement;

export const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o));

/* ---------- Armonía y frases ---------- */
export const mod = (x: number): number => (x % 12 + 12) % 12;

export const azar = <T>(a: readonly T[]): T => a[rnd() * a.length | 0];

