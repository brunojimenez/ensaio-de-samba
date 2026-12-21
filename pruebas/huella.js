/* Huella de cada vuelta: en Simple todo debe repetirse cada 4 vueltas (un acorde por número de la tira) */
const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const a=h.lastIndexOf('const J=(d,a)'),b=h.indexOf('/* ---------- Audio',a),c=h.indexOf('/* ---------- Viradas:',b),d=h.indexOf('const OFF=',c);
const X=new Function('localStorage','clone',h.slice(a,b)+h.slice(c,d)+';return {PRE,preset,ajusta,acordeEn,pat,LEV:typeof LEV!=="undefined"?LEV:null,set:s=>{S=s},run(){turno();return {V,F,fuera,parada,NV,c:ciclo-1}},reset(){ciclo=cadena=0;V=null;F={};ultimo=null;parada=false;fuera=new Set}}')({getItem:()=>null,setItem(){}},o=>JSON.parse(JSON.stringify(o)));
const SIMPLE={vir:0,es:0,si:0,dif:0,mt:0,ac:0,niv:0};let mal=0;
for(const P of X.PRE){const s=X.ajusta(X.preset(P));Object.assign(s,SIMPLE);X.set(s);X.reset();
 const hs=[];for(let i=0;i<32;i++){const r=X.run();hs.push(JSON.stringify({F:r.F,V:r.V?.id,p:r.parada,f:[...r.fuera],nv:r.NV,ch:[0,8].map(x=>X.acordeEn(r.c,x)),pats:Object.keys(s.i).map(id=>X.pat(id))}))}
 const n=new Set(hs).size,ciclo=hs.every((x,i)=>i<4||x===hs[i-4]);if(n!==4||!ciclo){mal++;console.log('Simple no es loop',P[0],n)}}
console.log('huella Simple: ritmos',X.PRE.length,'malos',mal);
