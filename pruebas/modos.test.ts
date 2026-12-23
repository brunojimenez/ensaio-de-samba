/* Canción: las partes caen donde corresponde, siempre hay virada antes de cambiar y cierra con un golpe. Entrenar: tu turno repite lo que se escuchó. */
import { test, expect } from 'vitest';
import { X } from './motor';

test('Canción y Entrenar respetan sus reglas', () => {
let mal=0,n=0;const no=(...x:unknown[])=>{if(mal++<12)console.log('MAL',...x)};
for(const P of X.PRE)for(const [nom,p] of X.MODELO)for(const rep of [false,true])for(const mt of [0,1,2,3])for(let q=0;q<6;q++){
 const s=X.preset(P);Object.assign(s,{modo:1,can:{p,rep},vir:q%5,ac:(q+mt)%9,mt});X.set(s);X.reset();const T=X.largo();
 for(let i=0;i<=(rep?2*T+1:T);i++){const R=X.run(),w=R.parte!;n++;
  if(i<T&&w.fin||i===T&&!w.fin)no(nom,i,'fin');
  if(w.fin){if(!R.golpe||R.V)no('golpe');continue}
  if(w.t===5&&(!R.parada||!R.V))no('breque sin llamada',P[0]);if(w.t!==5&&R.parada)no('silencio de más');
  if(w.j===w.n!-1&&w.s!==5&&X.faltan(R.c)!==1&&!X.dialogo(R.c)&&!R.V)no('cambio sin virada',P[0],nom,i);
  if(w.t===4&&X.I.some(d=>d.ac&&s.i[d.id].on&&!R.fuera.has(d.id)))no('cuerdas en batucada');
  const on=X.I.filter(d=>s.i[d.id].on&&!R.fuera.has(d.id)&&!X.BRILLO.includes(d.id));if(on.length<2)no('banda vacía',nom,i);
  for(const id in R.NV)if(id!=='r'&&!R.NV[id].every(Number.isFinite))no('nivel',id)}}
/* tono: acordes válidos, dominante antes de cada cambio y vuelta al tono */
for(let ac=0;ac<X.SEC.length;ac++)for(const mt of [0,1,2,3]){const s=X.preset(X.PRE[0]);Object.assign(s,{mt,ac});X.set(s);X.limpia();let cambios=0;
 for(let c=0;c<64;c++){const v=X.vueltaDe(c),x=X.tonal(c),y=X.tonal(c+1);for(const [r,t] of v)if(!Number.isInteger(r)||r<0||r>11||!X.TIPO[t])no('acorde',ac,mt,c,v);
  if(x.o!==y.o||x.m!==y.m){cambios++;if(v[1][0]!==X.mod(y.o+7)||v[1][1]!=='7')no('dominante')}
  for(const e of v)if(X.escala(e,60,72).length<6)no('escala')}
 if(!!mt!==!!cambios)no('cambios de tono',mt,cambios)}
/* entrenar */
let vistos:Record<string,Set<string>>={};
for(const id of X.ENSAYA.filter(id=>id!=='cavaquinho'))for(const q of [0,1,2])for(const tu of [0,1,2])for(const l of [1,2,4])for(const b of [0,1,2,3]){
 const s=X.preset(X.PRE[1]);Object.assign(s,{modo:2});s.ent={id,q,tu,l,a:3,b,r:2,mx:112,es:0,no:4};X.set(X.ajusta(s));X.reset();const fs2=X.FASES[tu],R=l*fs2.length;let m=[],bs=new Set<number>;
 for(let i=0;i<R*8;i++){const o=X.run(),f=o.F[id],j=i%R;n++;bs.add(o.bpm);
  if(!f||f.p.length!==16||[...f.p].some(z=>z!=='.'&&!X.D[id].s.some(k=>k[0]===z))||!/[^.]/.test(f.p))no('toque',id,q,f);
  if(o.V||o.parada||o.fuera.size)no('banda no limpia');if(o.E!.f!==fs2[j/l|0])no('fase');
  if(j<l)m[j]=JSON.stringify([f,o.F._c,o.F._m]);else if(m[j%l]!==JSON.stringify([f,o.F._c,o.F._m]))no('tu turno no repite',id,q);
  (vistos[id]??=new Set).add(f.p)}
 if(o_bpm(bs,b))no('tempo',b,[...bs])}
function o_bpm(s:Set<number>,b:number){const v=[...s];return b?v.length<2||Math.max(...v)>112||Math.min(...v)<X.preset(X.PRE[1]).bpm:v.length>1}
console.log('vueltas',n,'malas',mal,'patrones por instrumento',Object.fromEntries(Object.entries(vistos).map(([k,v])=>[k,v.size])));
expect(mal).toBe(0);
});

test('el final se anuncia: llama el repique y después cierran todos juntos', () => {
  const toca = (p: number[][], rep = false, extra = {}) => {
    const s = X.preset(X.PRE[0]);
    Object.assign(s, { modo: 1, can: { p, rep }, ...extra });
    s.i.repique.on = true;
    X.set(s);
    X.reset();
    return Array.from({ length: X.largo() + 1 }, () => X.run());
  };
  const cierra = (r: { r?: string } | undefined) => r?.r === 'Juntos';
  let antes = '';
  for (let q = 0; q < 50; q++) {
    const [, , llama, juntos, golpe] = toca([[2, 8]]);
    expect([llama.V?.id, llama.V?.p]).toEqual(['repique', X.LLAMA.repique[0]]);
    expect(juntos.V).toBe(null);
    const figura = juntos.F.pandeiro.p;
    expect(X.JUNTOS.map(([j]) => j)).toContain(figura.slice(8).replace(/[^.]/g, 'X'));
    /* no repite la figura anterior */
    expect(figura).not.toBe(antes);
    antes = figura;
    expect(golpe.golpe).toBe(true);
  }
  /* repetida y sin parte final, la canción no termina: no hay nada que anunciar */
  expect(toca([[2, 8]], true).some(r => cierra(r.F.surdo))).toBe(false);
  /* el breque ya prepara el golpe a su manera */
  expect(toca([[2, 8], [5, 2]]).some(r => cierra(r.F.surdo))).toBe(false);
  /* las canciones con partitura traen su propio final */
  expect(toca([[2, 8]], false, { modo: 3 }).some(r => cierra(r.F.surdo))).toBe(false);
});

test('«Cerrar» en Banda: dos vueltas de final, a cualquier altura, y el golpe cae en vuelta par', () => {
  for (const P of X.PRE) for (const niv of [0, 1, 2]) for (const [vir, mt, si] of [[0, 0, 0], [2, 1, 1], [4, 3, 2]]) for (let pide = 0; pide < 40; pide++) {
    const s = X.preset(P);
    Object.assign(s, { modo: 0, niv, vir, mt, si, es: 2 });
    s.i.repique.on = s.i.surdo.on = true;
    X.set(s);
    X.reset();
    X.$m.final = null;
    for (let i = 0; i < pide; i++) X.run();
    X.pideFinal();
    const frase = X.eligeCierre();
    X.limpia();
    const fin = X.$m.final!;
    expect(fin % 2).toBe(0);
    expect([2, 3]).toContain(fin - pide);
    while (X.$m.ciclo < fin - 2) expect(X.run().golpe).toBe(false);
    const llama = X.run(), juntos = X.run(), golpe = X.run();
    expect([llama.V?.id, llama.V?.p, llama.parada]).toEqual(['repique', X.LLAMA.repique[0], false]);
    expect([juntos.V, juntos.parada, juntos.F.surdo.r]).toEqual([null, false, 'Juntos']);
    /* suena la figura que mostró el botón */
    expect(juntos.F.repique.p.slice(8).replace(/[^.]/g, 'X')).toBe(X.JUNTOS.find(j => j[1] === frase)![0]);
    expect([golpe.golpe, golpe.V]).toEqual([true, null]);
    /* tensión y casa, en el mismo tono */
    expect(juntos.ch[2][1]).toBe('7');
    expect(juntos.ch[2][0]).toBe(X.mod(golpe.ch[0][0] + 7));
  }
  X.$m.final = null;
});
