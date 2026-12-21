/* Lo mínimo del navegador que el motor toca al cargar. Se importa antes que cualquier módulo de src/. */
const mem = new Map<string, string>();
const g = globalThis as any;
g.localStorage ??= { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => mem.set(k, v) };
g.matchMedia ??= () => ({ matches: false, addEventListener() {} });
g.document ??= { addEventListener() {}, getElementById: () => null };
