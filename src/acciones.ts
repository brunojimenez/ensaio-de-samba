/* Acciones: todo lo que el usuario puede cambiar. Solo tocan el estado, no la pantalla ni el audio.
   La pantalla las llama y se vuelve a dibujar cuando avisan (ver alCambiar). Corren en Node: pruebas/acciones.test.ts */
import type { AjusteEntreno, AjusteInstrumento, Ajustes } from './ajustes';
import type { Cancion } from './motor/modos/tipos';
import { D, I, mano } from './datos/instrumentos';
import { CANCIONES } from './datos/canciones';
import { COMBOS, INVITADO, PRE, conCuerdas, preset, partesDelRitmo, sinEditar } from './datos/ritmos';
import { $s } from './estado';
import { ajusta, store } from './guardado';
import { entra } from './motor/banda';
import { $m } from './motor/memoria';
import { esBateria } from './motor/modos';
import { MELODIA } from './motor/tema';
import { conEscala, pat } from './motor/patrones';
import { clone } from './util';

let aviso = (): void => {};
/** Quién se entera de los cambios: la pantalla */
export const alCambiar = (f: () => void): void => { aviso = f; };

/** Hace un cambio y avisa. Todas las acciones pasan por aquí */
const cambia = (f: () => void): void => { f(); aviso(); };

/** Los ajustes con el tempo del usuario: en Entrenar, el tempo puede ir subiendo solo */
export const ajustesPropios = (): Ajustes => ({ ...$s.S, bpm: $s.bpm0 ?? $s.S.bpm });
export const guardaAjustes = (): boolean => store('roda1', ajustesPropios());

/* ---------- Ajustes de la banda ---------- */
export const ponAjuste = <K extends keyof Ajustes>(k: K, v: Ajustes[K]): void => cambia(() => { $s.S[k] = v; });

export const ponBpm = (x: number): void => cambia(() => {
  $s.S.bpm = Math.max(50, Math.min(160, Math.round(x)));
  if ($s.bpm0 !== null) $s.bpm0 = $s.S.bpm;
});

/** Lo que fijan Simple (0) y En vivo (1); Avanzado deja todo como está */
export const LEV: Partial<Ajustes>[] = [
  { vir: 0, es: 0, si: 0, dif: 0, mt: 0, ac: 0 },
  { vir: 4, es: 2, si: 1, dif: 3 },
];

const todosVuelven = (): void => { $m.fuera = $m.base = new Set(); };

export const ponNivel = (x: number): void => cambia(() => {
  $s.S.niv = x;
  if (x < 2) Object.assign($s.S, LEV[x]);
  todosVuelven();
});

/** Simple de Música y Canciones fija lo que esconde: viradas normales, sin cambio de tono y los acordes que van cambiando. El tono es del usuario */
const LEVM = { vir: 2, mt: 0, ac: 8 };
function entraSimple(): void {
  const { vir, mt, ac } = $s.S;
  Object.assign($s.S, LEVM, { guar: { vir, mt, ac } });
}
function saleSimple(): void {
  Object.assign($s.S, $s.S.guar);
  delete $s.S.guar;
}

export const ponNivelMusica = (x: number): void => cambia(() => {
  if (x === $s.S.nm) return;
  $s.S.nm = x;
  if (x) saleSimple(); else entraSimple();
});

/** Entradas y salidas */
export const ponEntradas = (x: number): void => cambia(() => {
  $s.S.es = x;
  todosVuelven();
});

export const ponVirada = (tiempo: number, id: string): void => ponAjuste('t4', $s.S.t4.map((v, y) => y === tiempo ? id : v));

const TEMAS = 3;

/** En Canciones el cavaquinho lleva la melodía y el violão el acompañamiento: parten prendidos */
const prendeMelodia = (): void => { for (const id of [MELODIA, 'violao']) $s.S.i[id].on = true; };

/** Tempo y tono de la partitura. Los de los otros modos quedan en S.libre y vuelven al salir */
function comoLaPartitura(): void {
  const { bpm, tono } = CANCIONES[$s.S.tema];
  Object.assign($s.S, { bpm, tono });
  prendeMelodia();
}

export const eligeTema = (id: string): void => cambia(() => {
  $s.solo = null;
  $s.S.tema = id;
  comoLaPartitura();
});

export const ponModo = (x: number): void => cambia(() => {
  if (x !== $s.S.modo) dejaDeCantar();
  $s.solo = null;
  $s.frases = {};
  if ($s.S.guar) saleSimple();
  if (x === TEMAS && $s.S.modo !== TEMAS) {
    const { bpm, tono, name, sw, i } = $s.S;
    $s.S.libre = { bpm, tono };
    /* en Canciones no se elige ritmo, y la bateria no acompaña una melodía: entra la banda de roda, y al salir vuelve la bateria */
    if (esBateria($s.S)) {
      Object.assign($s.S.libre, { name, sw, i });
      const roda = preset(PRE.find(p => p[0] === 'Roda de samba')!, $s.S);
      Object.assign($s.S, { name: roda.name, sw: roda.sw, i: roda.i });
      todosVuelven();
    }
    comoLaPartitura();
  } else if (x !== TEMAS && $s.S.modo === TEMAS && $s.S.libre) {
    Object.assign($s.S, $s.S.libre);
    delete $s.S.libre;
    /* la banda guardada puede venir de una versión anterior */
    $s.S = ajusta({ ...$s.S, modo: 0 }); // en 0, para que no lea a medio camino el nivel de Música y Canciones
  }
  $s.S.modo = x;
  if (x === 1) siguenAlRitmo();
  if ((x === 1 || x === TEMAS) && !$s.S.nm) entraSimple();
  $s.S.sel = x === 2 ? $s.S.ent.id : null;
});

/* ---------- Instrumentos ---------- */
export const ponInstrumento = (id: string, x: Partial<AjusteInstrumento>): void => cambia(() => { Object.assign($s.S.i[id], x); });

export const alterna = (id: string): void => cambia(() => {
  $s.S.i[id].on = !$s.S.i[id].on;
  if ($m.fuera.has(id)) entra(id);
});

/** Abre o cierra los ajustes de un instrumento */
export const abreInstrumento = (id: string): void => ponAjuste('sel', $s.S.sel === id ? null : id);

export const alternaSolo = (): void => cambia(() => { $s.solo = $s.solo === $s.S.sel ? null : $s.S.sel; });

/** Deja sonando a los que cumplen. Todos no quita el solo; los otros dos sí */
const suenan = (f: (id: string) => boolean): void => I.forEach(d => { $s.S.i[d.id].on = f(d.id); });
export const suenanTodos = (): void => cambia(() => suenan(() => true));
export const suenaNinguno = (): void => cambia(() => { suenan(() => false); $s.solo = null; });

const delRitmo = () => PRE.find(x => x[0] === $s.S.name)?.[3];

/** Qué combinación suena ahora (índice en COMBOS), o -1 si es una mezcla propia. Se deduce de los instrumentos prendidos: no se guarda */
export function comboActual(): number {
  const r = delRitmo();
  if (!r) return -1;
  const on = I.map(d => d.id).filter(id => $s.S.i[id].on);
  return COMBOS.findIndex(([, f]) => { const q = f(Object.keys(r)); return q.length === on.length && q.every(id => on.includes(id)); });
}

function arma(x: number): void {
  const r = delRitmo();
  if (!r) return;
  const q = COMBOS[x][1](Object.keys(r));
  for (const id of q) {
    const i = $s.S.i[id];
    /* solo si sigue en el toque de partida: lo que eligió el usuario se respeta */
    if (!i.on && !(id in r) && !i.c && i.k === (D[id].k ?? 0)) i.k = INVITADO[id] ?? i.k;
  }
  suenan(id => q.includes(id));
  $s.solo = null;
  todosVuelven();
}
export const ponCombo = (x: number): void => cambia(() => { delete $s.S.encima; arma(x); });

/* ---------- Para cantar encima ---------- */
/** Vuelven los instrumentos que sonaban antes de elegir una canción */
function dejaDeCantar(): void {
  const e = $s.S.encima;
  if (!e) return;
  delete $s.S.encima;
  suenan(id => e.on.includes(id));
  todosVuelven();
}

/** Deja la banda solo con percusión: los acordes de la app chocarían con la melodía que canta el usuario. El mismo título otra vez, y vuelve todo */
export const cantaEncima = (t: string): void => cambia(() => {
  const e = $s.S.encima;
  if (e?.t === t) { dejaDeCantar(); return; }
  if (e) { e.t = t; return; }
  const on = I.map(d => d.id).filter(id => $s.S.i[id].on);
  $s.S.encima = { t, on };
  suenan(id => on.includes(id) && !D[id].ac);
  $s.solo = null;
  todosVuelven();
});

/** Afinación, swing, volumen, graves y agudos como vienen con el ritmo elegido. La mezcla y el dispositivo no cambian */
export const ajustesDeFabrica = (): void => cambia(() => {
  const { name, sw } = $s.S, f = PRE.find(x => x[0] === name);
  Object.assign($s.S, { gp: 0, gv: 80, gr: 5, ag: 0, sw: f ? f[2] : $s.mine.find(m => m.name === name)?.sw ?? sw });
});

/** Un cuadro de la fila: pasa al golpe que sigue, y el toque queda como «Mi toque» */
export const giraPaso = (id: string, x: number): void => cambia(() => {
  if (conEscala() && id === 'cavaquinho') return; // la escala no se edita, y el toque de la banda queda intacto
  const i = $s.S.i[id],
    o = '.' + D[id].s.map(s => s[0]).join(''),
    a = [...pat(id)];
  a[x] = o[(o.indexOf(a[x]) + 1) % o.length];
  if (id === 'tantan') i.m = mano(id);
  i.c = a.join('');
  i.k = -1;
});

/** Grabado (0) o segunda grabación (1) */
export const ponSonido = (z: number): void => ponInstrumento($s.S.sel!, { z });

/* ---------- Canción ---------- */
export const ponPartes = (p: Cancion['p']): void => cambia(() => { $s.S.can.p = clone(p); });
/** Vuelve a las partes que trae el ritmo */
export const partesDeFabrica = (): void => ponPartes(partesDelRitmo($s.S.name));

/** El ritmo trae sus partes, salvo que el usuario ya las haya cambiado */
function siguenAlRitmo(): void {
  if (esDeFabrica($s.S.name) && sinEditar($s.S.can.p)) $s.S.can.p = partesDelRitmo($s.S.name);
}

export const alternaRepite = (): void => cambia(() => { $s.S.can.rep = !$s.S.can.rep; });
export const largoParte = (x: number, compases: number): void => cambia(() => { $s.S.can.p[x][1] = compases; });

/** Agrega una parte; si la canción ya tiene Final, entra antes */
export function agregaParte(t: number): void {
  const p = $s.S.can.p;
  if (p.length > 39) return;
  cambia(() => {
    const z: [number, number] = [t, [8, 16, 16, 8, 8, 2, 4][t]];
    if (p.at(-1)![0] === 6 && t !== 6) p.splice(-1, 0, z);else p.push(z);
  });
}

/** a: -1 la adelanta, 1 la atrasa, 0 la quita */
export const mueveParte = (x: number, a: number): void => cambia(() => {
  const p = $s.S.can.p,
    [z] = p.splice(x, 1);
  if (a) p.splice(x + a, 0, z);
});

/* ---------- Entrenar ---------- */
export const ponEntreno = (x: Partial<AjusteEntreno>): void => cambia(() => { $s.S.ent = { ...$s.S.ent, ...x }; });

export function entrenaCon(id: string): void {
  $s.S.sel = id;
  if (!/[^.]/.test(pat(id))) $s.S.i[id].k = 0;
  $s.frases = {};
  ponEntreno({ id });
}

/* ---------- Presets ---------- */
/** x: primero los de fábrica, después los propios. Modo, cuenta, tono y Entrenar no cambian con el preset */
export const eligePreset = (x: number): void => cambia(() => {
  dejaDeCantar();
  const { mt, modo, nm, guar, cu, ent, tema, libre, mez, dis, bpm, vir, es, si, dif, t4, tl, ac, tono, gr, ag, ord, sel } = $s.S,
    fabrica = x < PRE.length,
    combo = comboActual();
  $s.S = fabrica ? preset(PRE[x], $s.S) : clone($s.mine[x - PRE.length]);
  Object.assign($s.S, { mt, modo, nm, cu, ent, tema, libre, mez, dis });
  delete $s.S.guar;
  delete $s.S.encima;
  if ($s.bpm0 !== null) $s.bpm0 = $s.S.bpm;
  if (fabrica) Object.assign($s.S, { vir, es, si, dif, t4, tl, ac, tono, gr, ag });
  /* un ritmo propio trae sus viradas y acordes: Simple los guarda y pone los suyos */
  if (guar) { if (fabrica) $s.S.guar = guar; else entraSimple(); }
  $s.S.ord = $s.S.ord || ord;
  $s.S.sel = sel;
  $s.solo = null;
  /* quien eligió una combinación la conserva, con los toques del ritmo nuevo */
  if (fabrica && combo > 0 && modo !== TEMAS && conCuerdas(PRE[x][3])) arma(combo);
  if (modo !== TEMAS) siguenAlRitmo();
  /* el ritmo cambia la banda, no la canción */
  if (modo === TEMAS) {
    Object.assign($s.S, { bpm, tono });
    prendeMelodia();
  }
});

export const esDeFabrica = (n: string): boolean => PRE.some(p => p[0] === n);

/** Devuelve false si el navegador no deja guardar */
export function guardaPreset(n: string): boolean {
  $s.S.name = n;
  delete $s.S.encima;
  $s.mine = [...$s.mine.filter(m => m.name !== n), clone(ajustesPropios())];
  const ok = store('roda1p', $s.mine);
  aviso();
  return ok;
}

export const borraPreset = (): void => cambia(() => {
  $s.mine = $s.mine.filter(m => m.name !== $s.S.name);
  store('roda1p', $s.mine);
  $s.S.name = '';
});

/** Vuelve a un estado que guardó claude.ai al recargar la página */
export const restaura = (S: unknown, mine: unknown[]): void => cambia(() => {
  $s.S = ajusta(S);
  $s.mine = mine.map(ajusta);
});
