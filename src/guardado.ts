import type { Ajustes } from './ajustes';
import { $s } from './estado';
import { COMP, SEC } from './datos/armonia';
import { CANCIONES } from './datos/canciones';
import { D, CUA, I } from './datos/instrumentos';
import { NOTAS } from './datos/armonia';
import { ENSAYA, ENT, MODELO, PN, PRE, preset } from './datos/ritmos';

export const load = (k: string): any => {
  try {
    return JSON.parse(localStorage.getItem(k)!);
  } catch {
    return null;
  }
};

export const store = (k: string, v: unknown): boolean => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};

/* Los toques cambiaron: los presets de fábrica guardados se vuelven a armar y los propios quedan dentro de rango */
/* La versión 3 emparejó los volúmenes: solo cambia el que seguía en el valor antiguo */
export const VER = 18;

export const VIEJO: Record<string, number> = {
  surdo: 90,
  tantan: 85,
  repique: 72,
  pandeiro: 75,
  pandeiro2: 60,
  tamborim: 55,
  ganza: 45,
  reco: 42,
  caixa: 42,
  agogo: 38,
  cuica: 42
};

/** Volúmenes de fábrica hasta la versión 8. La 9 baja el contrabajo, que tapaba a las cuerdas, y sube cavaquinho y pandeiro */
const VIEJO8: Record<string, number> = { baixo: 84, cavaquinho: 81, violao: 80, pandeiro: 59 };

/* La versión 4 trae el tono común. Un instrumento nuevo entra sonando en los presets de fábrica y fuera en los propios */
/* s viene del navegador o de otra versión: puede faltarle cualquier campo, por eso es any. Lo que sale ya es Ajustes */
export const migra = (s: any): any => {
  /* el ritmo se llamaba así hasta el 2026-12-23 */
  if (s.name === 'Samba de roda baiano') s.name = 'Baiano';
  if (s.ver === VER) return s;
  const v = s.ver || 1;
  if (s.name === 'Samba de roda') s.name = 'Roda de samba';
  const f = PRE.find(p => p[0] === s.name);
  for (const d of I) {
    const i = s.i[d.id];
    if (!i) s.i[d.id] = {
      on: !!f && d.id in f[3],
      k: f?.[3][d.id] ?? 0,
      v: d.v,
      p: d.p ?? 0,
      c: null,
      z: d.z ?? 0
    };else if (v < 3 && i.v === VIEJO[d.id] || v < 9 && i.v === VIEJO8[d.id]) i.v = d.v;
  }
  const q = s.i.cavaquinho;
  s.tono ??= Math.max(-6, Math.min(5, Math.round(q.p) || 0));
  q.p = 0;
  if (f && v === 3 && !q.k && !q.c) q.k = f[3].cavaquinho ?? 0;
  if (f && v === 3) for (const id of ['tantan', 'pandeiro']) {
    const i = s.i[id],
      n = f[3][id];
    if (!i.c && n !== undefined && i.k === (id === 'tantan' ? s.name === 'Samba lento' ? 3 : 0 : s.name === 'Partido alto' ? 0 : -9)) i.k = n;
  }
  if (v === 1) {
    const bpm = s.bpm;
    if (f) {
      s = preset(f, s);
      s.bpm = bpm;
    }
    for (const d of I) if (s.i[d.id].k >= d.t.length) s.i[d.id].k = 0;
  }
  if (v < 6 && !s.ac) s.ac = 8;
  if (f && v > 1 && f[3].cuica === CUA && !s.i.cuica.on) Object.assign(s.i.cuica, {
    on: true,
    k: CUA
  });
  if (v < 8 && f?.[0] === 'Pagode') s.i.pandeiro.z = s.i.pandeiro2.z = 1;
  /* La versión 10 saca el banjo del Pagode: doblaba al cavaquinho. Si el usuario le cambió el toque, se queda */
  if (v < 10 && f?.[0] === 'Pagode' && !s.i.banjo.k && !s.i.banjo.c) s.i.banjo.on = false;
  /* La versión 11 deja el bajo tradicional en el Pagode */
  if (v < 11 && f?.[0] === 'Pagode' && !s.i.baixo.k && !s.i.baixo.c) s.i.baixo.k = f[3].baixo;
  /* La versión 12 deja el bajo sincopado en el Partido alto */
  if (v < 12 && f?.[0] === 'Partido alto' && s.i.baixo.k === 2 && !s.i.baixo.c) s.i.baixo.k = f[3].baixo;
  /* La versión 13 deja el surdo y el ganzá con 5 tomas por golpe. Ese surdo suena unos 3 dB más fuerte: el volumen de fábrica baja de 98 a 80 */
  if (v < 13) {
    s.i.surdo.z = s.i.ganza.z = 1;
    if (s.i.surdo.v === 98) s.i.surdo.v = D.surdo.v;
  }
  /* La versión 14 hace lo mismo con la caixa y el agogô, al mismo volumen */
  if (v < 14) s.i.caixa.z = s.i.agogo.z = 1;
  /* La versión 15 deja el cavaquinho con el acorde que sigue sonando */
  if (v < 15) s.i.cavaquinho.z = 1;
  /* La versión 16 agrega los surdos de segunda y terceira y el apito: el ciclo de arriba ya los dejó apagados */
  /* La versión 17 agrega aro, triángulo, cabasa, vibráfono y olas a la Bossa nova y la conga al Baiano. En la bossa la cabasa reemplaza al ganzá, y el apito pasa a ser grabado */
  if (v < 17) {
    s.i.apito.z = 1;
    if (f?.[0] === 'Bossa nova' && s.i.ganza.k === 1 && !s.i.ganza.c) s.i.ganza.on = false;
  }
  /* La versión 18 baja el reco-reco unos 4 dB: en los agudos tapaba al pandeiro */
  if (v < 18 && s.i.reco.v === 52) s.i.reco.v = D.reco.v;
  s.ver = VER;
  return s;
};

export const ajusta = (s: any): Ajustes => {
  s = migra(s);
  const n = (k: string, a: number, b: number, d: number) => {
    const v = Number(s[k]);
    s[k] = s[k] != null && v >= a && v <= b ? v : d;
  };
  for (const q of [['ac', 0, SEC.length - 1, 8], ['tono', -6, 5, 0], ['vir', 0, 4, 0], ['es', 0, 2, 0], ['si', 0, 2, 0], ['dif', 0, 3, 0], ['bpm', 50, 160, 92], ['sw', 0, 100, 35], ['gp', -12, 12, 0], ['gv', 0, 100, 80], ['gr', 0, 12, 5], ['ag', -6, 6, 0]] as [string, number, number, number][]) n(...q);
  s.ac = Math.round(s.ac);
  delete s.real; /* el sonido sintetizado ya no existe */
  /* «Para cantar encima» salió de la app: quien tenía un título elegido recupera los instrumentos que ese título apagó */
  if (Array.isArray(s.encima?.on)) for (const id of s.encima.on) if (s.i?.[id]) s.i[id].on = true;
  delete s.encima;
  if (![1, 2, 4].includes(s.tl)) s.tl = 1;
  if (!Array.isArray(s.t4) || s.t4.length !== 4) s.t4 = ['repique', 'tantan', '', 'pandeiro'];
  s.modo = [0, 1, 2, 3].includes(s.modo) ? s.modo : 0;
  s.tema = Object.hasOwn(CANCIONES, s.tema) ? s.tema : 'jura';
  if (s.modo !== 3 || !(s.libre?.bpm >= 50 && s.libre.bpm <= 160 && s.libre.tono >= -6 && s.libre.tono <= 5)) delete s.libre;
  s.niv = [0, 1, 2].includes(s.niv) ? s.niv : 2;
  /* Simple de Música y Canciones siempre guarda lo que fijó; sin eso, los ajustes a mano quedan a la vista */
  {
    const q = s.guar, conNivel = s.modo === 1 || s.modo === 3, sirve = q && [0, 1, 2, 3, 4].includes(q.vir) && [0, 1, 2, 3].includes(q.mt) && SEC[q.ac];
    s.nm = s.nm === 1 || (conNivel && !sirve) ? 1 : 0;
    if (!conNivel || s.nm || !sirve) delete s.guar;
  }
  s.cu = s.cu === true ? 1 : [0, 1, 2].includes(s.cu) ? s.cu : 0;
  s.mez = [0, 1, 2].includes(s.mez) ? s.mez : 0;
  s.dis = [0, 1, 2].includes(s.dis) ? s.dis : 0;
  s.mt = [0, 1, 2, 3].includes(s.mt) ? s.mt : 0;
  {
    const p = (Array.isArray(s.can?.p) ? s.can.p : []).filter((x: any) => Array.isArray(x) && PN[x[0]] && COMP.includes(x[1])).slice(0, 40);
    s.can = {
      p: p.length ? p.map((x: any) => [...x]) : MODELO[0][1].map(x => [...x]),
      rep: !!s.can?.rep
    };
  }
  {
    const e: any = {
        ...ENT,
        ...s.ent
      },
      v = (k: keyof typeof ENT, a: readonly unknown[]) => {
        if (!a.includes(e[k])) e[k] = ENT[k];
      };
    v('id', ENSAYA);
    v('q', [0, 1, 2]);
    v('tu', [0, 1, 2]);
    v('l', [1, 2, 4]);
    v('a', [0, 1, 2, 3]);
    v('b', [0, 1, 2, 3]);
    v('r', [2, 4, 8]);
    v('es', [0, 1, 2]);
    v('no', NOTAS.map((_, x) => x));
    if (!(e.mx >= 60 && e.mx <= 160)) e.mx = ENT.mx;
    s.ent = e;
  }
  for (const d of I) {
    const i = s.i[d.id] ??= {
      on: false,
      k: 0,
      v: d.v,
      p: 0,
      c: null,
      z: 0
    };
    i.v ??= d.v;
    if (d.ac && ![0, 1, 2].includes(i.va)) i.va = 1;
    i.p ??= 0;
    if (i.q !== undefined && !(Number.isInteger(i.q) && i.q > 1 && i.q <= 8)) delete i.q;
    if (i.f !== undefined && !(i.f > 0 && i.f <= 2)) delete i.f;
    if (!(i.k < d.t.length) || i.k < 0 && i.c?.length !== 16) i.k = 0;
  }
  return s;
};

export function montar_Idiomas() {
  $s.LG = 'pt';
  $s.CL = false;
  try {
    const l = JSON.parse(localStorage.getItem('rodaIdioma')!) || 'pt';
    $s.LG = ['es', 'pt', 'en', 'cl'].includes(l) ? l : 'pt';
  } catch {}
  $s.S = preset(PRE[0]);
  $s.S = load('roda1') || $s.S;
  $s.mine = load('roda1p') || [];
  $s.solo = null;
  $s.S = ajusta($s.S);
  $s.S.sel = null;
  $s.mine = $s.mine.map((m: Ajustes) => PRE.some(p => p[0] === m.name) ? {
    ...m,
    name: m.name + ' (mío)'
  } : m).map(ajusta);
}

