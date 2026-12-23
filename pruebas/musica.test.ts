import { test, expect } from 'vitest';
import { X } from './motor';
import { notasDedos, posicion } from '../src/motor/voces';
import type { Frase } from '../src/motor/memoria';

test('los toques, frases y acordes son válidos', () => {
let mal=0;const N=['D','Eb','E','F','F#','G','Ab','A','Bb','B','C','C#'];
for(const d of X.I)for(const t of d.t)if(t[1].length!==16||[...t[1]].some(z=>z!=='.'&&!d.s.some(s=>s[0]===z))){mal++;console.log('toque malo',d.id,t)}
let roto=0,quien:Record<string,number>={},llam=new Set<string>,vir:Record<string,Set<string>>={},fr=0,fuer=0,tot=0,reg:Record<string,number[]>={cavaquinho:[99,0],banjo:[99,0],violao:[99,0]},fin=0,finOk=0,rep=0,ej:string[]=[];
for(const P of X.PRE)for(let ac=0;ac<X.SEC.length;ac++)for(const vir4 of[0,2,4])for(const si of[0,1,2]){const s=X.preset(P);Object.assign(s,{niv:[2,1,0][(ac+si)%3],mt:(ac+si)%4,vir:vir4,es:2,si,ac,dif:ac%4,t4:['violao','cavaquinho','!','repique']});X.set(s);X.reset();
 for(let i=0;i<250;i++){const R=X.run();
  if(R.V&&!X.D[R.V.id].ac){(vir[R.V.id]??=new Set).add(R.V.p);if([...R.V.p].some(z=>!'.-'.includes(z)&&!X.D[R.V!.id].s.some(q=>q[0]===z)))roto++}
  if(R.parada){if(!R.V||!X.D[R.V.id].ac&&[...R.V.p.slice(8)].filter(z=>z!=='.').length+(R.V.x?.length||0)<3)roto++;if(R.V){quien[R.V.id]=(quien[R.V.id]||0)+1;llam.add(R.V.id+R.V.p)}if(!R.corte)roto++}
  for(const [id,f] of [...(Object.entries(R.F) as [string,Frase][]).filter(e=>e[0]!=='_c'&&!['pandeiro','cuica'].includes(e[0])&&e[1].m),...(R.V?.m?[[R.V.id,R.V]] as [string,Frase][]:[])]){fr++;if(R.fuera.has(id))roto++;if(f.p.length!==16)roto++;let ant:number|null=null,ult=NaN;
   [...f.p].forEach((z,x)=>{if(z!=='n')return;const m=f.m![x]!;if(!Number.isFinite(m)){roto++;return}(reg[id]??=[99,0])[0]=Math.min(reg[id][0],m);reg[id][1]=Math.max(reg[id][1],m);tot++;const e=X.escala(X.acordeEn(R.c,x),m,m);if(!e.length)fuer++;if(m===ant)rep++;ant=m;ult=m});
   const sig=X.acordeEn(R.c+1,0);if(id==='violao'&&f.r==='Baixaria'){fin++;const z=Math.abs(ult-X.bajo(sig));if([1,2,11,10,13,14].includes(z))finOk++}
   if(ej.length<6&&Math.random()<.01)ej.push(id+' '+JSON.stringify(X.acordeEn(R.c,0))+' '+[...f.p].map((z,x)=>z==='n'?N[X.mod(f.m![x]!-62)]:z).join(' ')+' -> '+N[X.mod(sig[0])])}}}
console.log({mal,roto,frases:fr,notas:tot,'% fuera de escala':(100*fuer/tot).toFixed(1),'% repetidas':(100*rep/tot).toFixed(1),registro:reg,'% baixaria llega por paso':(100*finOk/fin).toFixed(1),quien,'llamadas distintas':llam.size,viradas:Object.fromEntries(Object.entries(vir).map(([k,v])=>[k,v.size]))});ej.forEach(e=>console.log(e));
let mx=0,bad=0;for(let t=-6;t<6;t++)for(const q of X.SEC)for(const v of q[1])for(const k of v){X.set({...X.preset(X.PRE[0]),tono:t,gp:0});mx=Math.max(mx,Math.abs(X.rasgueo(k)[1]));const dd=posicion(notasDedos(k),null);if(dd.length<3||dd.some(m=>m<50||m>66))bad++}
console.log('máx transposición rasgueo',mx,'acordes malos',bad);
const v3:any=X.preset(X.PRE[0]);v3.ver=3;delete v3.i.violao;delete v3.tono;v3.i.cavaquinho.p=5;v3.i.cavaquinho.k=0;const m=X.ajusta(JSON.parse(JSON.stringify(v3)));console.log('migra',m.ver,m.tono,m.i.violao.on,m.i.cavaquinho.k);v3.name='mío';const o=X.ajusta(JSON.parse(JSON.stringify(v3)));console.log('propio violão',o.i.violao.on,'cavaquinho',o.i.cavaquinho.k);delete v3.ver;console.log('v1',X.ajusta(v3).ver);
expect(mal).toBe(0);
expect(roto).toBe(0);
expect(bad).toBe(0);
});
