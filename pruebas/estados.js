const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
for(const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
const a=h.lastIndexOf('const J=(d,a)'),b=h.indexOf('/* ---------- Audio',a);
const X=new Function('localStorage','clone',h.slice(a,b)+';return {PRE,I,SEC,preset,ajusta}')({getItem:()=>null,setItem(){}},o=>JSON.parse(JSON.stringify(o)));
let n=0,mal=0;const K=['niv','mt','modo','cu','can','ent','ac','tono','vir','es','si','dif','tl','t4','gp','gv','sw','real','ord','sel','ver','bpm'];
for(const P of X.PRE)for(const ver of [undefined,2,3,4,5,7,8])for(let q=0;q<300;q++){const s=JSON.parse(JSON.stringify(X.preset(P)));s.ver=ver;for(const k of K)if(k!=='ver'&&Math.random()<.4)delete s[k];if(Math.random()<.2)s.ac=99;if(Math.random()<.2)s.can={p:[[9,3],'x',null]};if(Math.random()<.2)s.ent={id:'nada',l:7,mx:'a'};for(const d of X.I){if(Math.random()<.2)delete s.i[d.id];else if(Math.random()<.2)s.i[d.id].k=[9,-1,77][q%3]}
 n++;try{const o=X.ajusta(s);if(!X.SEC[o.ac]||!Number.isFinite(o.tono)||!Number.isFinite(o.bpm)||!o.can.p.length||!X.I.some(d=>d.id===o.ent.id)||![0,1,2].includes(o.modo)||!Number.isFinite(o.ent.mx)||X.I.some(d=>{const i=o.i[d.id];return !i||i.k>=d.t.length||(i.k<0&&!i.c)||!Number.isFinite(i.v)}))mal++}catch(e){mal++;if(mal<4)console.log(ver,e.message)}}
console.log('estados antiguos',n,'malos',mal);
