/* Cada golpe grabado de percusión tiene su WAV incrustado y su nivel en NIV. Si falta el nivel, el volumen da NaN y la banda se corta. */
const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const M=JSON.parse(h.match(/\/\*MUESTRAS\*\/([\s\S]*?)\/\*FIN\*\//)[1]),NIV=JSON.parse(h.match(/^const NIV=(\{.*?\})/m)[1]);
const a=h.lastIndexOf('const J=(d,a)'),b=h.indexOf('/* ---------- Audio',a);
const X=new Function('localStorage','clone',h.slice(a,b)+';return {I,CUERDA}')({getItem:()=>null,setItem(){}},x=>JSON.parse(JSON.stringify(x)));
let malo=0;const falta=(...x)=>{malo++;console.log('falta',...x)};
for(const d of X.I){if(d.ac){for(const m of X.CUERDA[d.id])if(!M[d.id+'_'+m])falta('muestra',d.id,m);continue}
 for(const s of d.s)if(!s[5]){const k=d.id.replace('2','')+'_'+(s[0]===s[0].toLowerCase()?s[0]+'_min':s[0]);if(!M[k])falta('muestra',k);if(!Number.isFinite(NIV[k]))falta('nivel',k);const z=d.id+d.alt+k.slice(k.indexOf('_'));if(M[z]&&!Number.isFinite(NIV[z]))falta('nivel',z)}}
console.log('golpes sin muestra o sin nivel:',malo);process.exit(malo?1:0);
