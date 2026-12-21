/* Canción: las partes caen donde corresponde, siempre hay virada antes de cambiar y cierra con un golpe. Entrenar: tu turno repite lo que se escuchó. */
const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=h.lastIndexOf('const J=(d,a)'),b=h.indexOf('/* ---------- Audio',a),c=h.indexOf('/* ---------- Viradas:',b),d=h.indexOf('const OFF=',c);
const X=new Function('localStorage','clone',h.slice(a,b)+h.slice(c,d)+`;return {PRE,I,D,MODELO,ENSAYA,FASES,BRILLO,TIPO,SEC,preset,ajusta,donde,largo,anuncia,audible,vueltaDe,acordeEn,tonal,escala,mod,limpia(){CAC.clear()},set:s=>{S=s},get:()=>S,run(){turno();return {V,F,E,parte,golpe,parada,fuera,NV,c:ciclo-1,bpm:S.bpm}},reset(){ciclo=cadena=0;V=null;E=null;F={};fuera=new Set;CAC.clear()}}`)({getItem:()=>null,setItem(){}},x=>JSON.parse(JSON.stringify(x)));
let mal=0,n=0;const no=(...x)=>{if(mal++<12)console.log('MAL',...x)};
for(const P of X.PRE)for(const [nom,p] of X.MODELO)for(const rep of [false,true])for(const mt of [0,1,2,3])for(let q=0;q<6;q++){
 const s=X.preset(P);Object.assign(s,{modo:1,can:{p,rep},vir:q%5,ac:(q+mt)%9,mt});X.set(s);X.reset();const T=X.largo();
 for(let i=0;i<=(rep?2*T+1:T);i++){const R=X.run(),w=R.parte;n++;
  if(i<T&&w.fin||i===T&&!w.fin)no(nom,i,'fin');
  if(w.fin){if(!R.golpe||R.V)no('golpe');continue}
  if(w.t===5&&(!R.parada||!R.V))no('breque sin llamada',P[0]);if(w.t!==5&&R.parada)no('silencio de más');
  if(w.j===w.n-1&&w.s!==5&&!R.V)no('cambio sin virada',P[0],nom,i);
  if(w.t===4&&X.I.some(d=>d.ac&&s.i[d.id].on&&!R.fuera.has(d.id)))no('cuerdas en batucada');
  const on=X.I.filter(d=>s.i[d.id].on&&!R.fuera.has(d.id)&&!X.BRILLO.includes(d.id));if(on.length<2)no('banda vacía',nom,i);
  for(const id in R.NV)if(!R.NV[id].every(Number.isFinite))no('nivel',id)}}
/* tono: acordes válidos, dominante antes de cada cambio y vuelta al tono */
for(let ac=0;ac<X.SEC.length;ac++)for(const mt of [0,1,2,3]){const s=X.preset(X.PRE[0]);Object.assign(s,{mt,ac});X.set(s);X.limpia();let cambios=0;
 for(let c=0;c<64;c++){const v=X.vueltaDe(c),x=X.tonal(c),y=X.tonal(c+1);for(const [r,t] of v)if(!Number.isInteger(r)||r<0||r>11||!X.TIPO[t])no('acorde',ac,mt,c,v);
  if(x.o!==y.o||x.m!==y.m){cambios++;if(v[1][0]!==X.mod(y.o+7)||v[1][1]!=='7')no('dominante')}
  for(const e of v)if(X.escala(e,60,72).length<6)no('escala')}
 if(!!mt!==!!cambios)no('cambios de tono',mt,cambios)}
/* entrenar */
let vistos={};
for(const id of X.ENSAYA)for(const q of [0,1,2])for(const tu of [0,1,2])for(const l of [1,2,4])for(const b of [0,1,2,3]){
 const s=X.preset(X.PRE[1]);Object.assign(s,{modo:2});s.ent={id,q,tu,l,a:3,b,r:2,mx:112};X.set(X.ajusta(s));X.reset();const fs2=X.FASES[tu],R=l*fs2.length;let m=[],bs=new Set;
 for(let i=0;i<R*8;i++){const o=X.run(),f=o.F[id],j=i%R;n++;bs.add(o.bpm);
  if(!f||f.p.length!==16||[...f.p].some(z=>z!=='.'&&!X.D[id].s.some(k=>k[0]===z))||!/[^.]/.test(f.p))no('toque',id,q,f);
  if(o.V||o.parada||o.fuera.size)no('banda no limpia');if(o.E.f!==fs2[j/l|0])no('fase');
  if(j<l)m[j]=JSON.stringify([f,o.F._c,o.F._m]);else if(m[j%l]!==JSON.stringify([f,o.F._c,o.F._m]))no('tu turno no repite',id,q);
  (vistos[id]??=new Set).add(f.p)}
 if(o_bpm(bs,b))no('tempo',b,[...bs])}
function o_bpm(s,b){const v=[...s];return b?v.length<2||Math.max(...v)>112||Math.min(...v)<X.preset(X.PRE[1]).bpm:v.length>1}
console.log('vueltas',n,'malas',mal,'patrones por instrumento',Object.fromEntries(Object.entries(vistos).map(([k,v])=>[k,v.size])));process.exit(mal?1:0);
