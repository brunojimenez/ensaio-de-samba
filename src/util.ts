import { rnd } from './motor/azar';

/** Control al que se le puede escribir un número: el navegador lo pasa a texto */
export type Control = Omit<HTMLInputElement, 'value' | 'textContent'> & { value: any; textContent: any };

/** Elemento por id. Para un control: $<HTMLInputElement>('bpm').value */
export const $ = <T extends HTMLElement = HTMLElement>(i: string) => document.getElementById(i) as T;

export const clone = <T>(o: T): T => JSON.parse(JSON.stringify(o));

/* ---------- Armonía y frases ---------- */
export const mod = (x: number): number => (x % 12 + 12) % 12;

export const azar = <T>(a: readonly T[]): T => a[rnd() * a.length | 0];

/** Segundos como 1:05 */
export const DE = (a: number): string => `${a / 60 | 0}:${String(Math.floor(a % 60)).padStart(2, '0')}`;
