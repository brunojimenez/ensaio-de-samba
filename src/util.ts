// @ts-nocheck: código heredado; los tipos se agregan de a poco (ver docs/ARQUITECTURA.md)

export const $ = i => document.getElementById(i);

export const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- Armonía y frases ---------- */
export const mod = x => (x % 12 + 12) % 12;

export const azar = a => a[Math.random() * a.length | 0];

