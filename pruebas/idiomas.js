/* Todo texto visible tiene portugués e inglés, y conserva los mismos huecos {0}. */
const fs=require('fs');const h=fs.readFileSync(__dirname+'/../index.html','utf8');
const IGUAL=new Set('Ensaio de samba|Levada louca|Português (Brasil)|Español (España)|Español (Chile)|English|brunojimenez.cl|GitHub|brunojimenez|Roda de samba|Tantan|Surdo|Pandeiro 1|Pandeiro 2|Cavaquinho|Banjo|Tamborim|Reco-reco|Asalato|Agogô|Cuíca|Pagode|Partido alto|Partido alto 1|Partido alto 2|Samba-enredo|Samba|Samba 1|Samba 2|Samba 3|Samba de roda (3-3-2)|Bira Presidente|Bira Presidente 2|Teleco-teco|Carreteiro|Vol|Refrão|Intro|Final|Swing|Total|BPM|Normal|Breque|Solo|Pum pa|Batucada|No|Nylon|+2 BPM|+5 BPM|?|Instrumental|Español|Português|English'.split('|'));
const a=h.lastIndexOf('const J=(d,a)'),b=h.indexOf('/* ---------- Audio',a);
const X=new Function('localStorage','clone',h.slice(a,b)+';return {I,SEC,PRE,CUERPO,PN,PD,DIC,DICH,RON}'.replace(',RON',''))({getItem:()=>null,setItem(){}},x=>JSON.parse(JSON.stringify(x)));
const t=new Set;for(const d of X.I){t.add(d.n);d.son?.forEach(x=>t.add(x));d.s.forEach(s=>t.add(s[1]));d.t.forEach(s=>t.add(s[0]))}
[...X.SEC,...X.PRE,...X.CUERPO].forEach(x=>t.add(x[0]));[...X.PN,...X.PD].forEach(x=>t.add(x));
for(const m of h.matchAll(/\b(?:tr|p|di|graT|g)\('((?:[^'\\]|\\.)+)'/g))t.add(m[1]);
const js=h.slice(a);for(const k of ['AY','EY']){const i=js.indexOf(`const ${k}=`);for(const m of js.slice(i,js.indexOf('\nfor(',i)).matchAll(/'([^']{9,})'/g))t.add(m[1])}
const html=h.slice(h.indexOf('</head>'),h.indexOf('<script>')).replace(/<div id="cred">[\s\S]*?<\/details>/,'');
for(const m of html.matchAll(/>([^<>]+)</g))if(m[1].trim())t.add(m[1].trim());for(const m of html.matchAll(/(?:aria-label|title|placeholder)="([^"]+)"/g))t.add(m[1]);
for(const x of ['Escucha','Te toca','Juntos','Mi toque','Virada','Llamada','¡Llamada!','¡Virada!','¡Brilla!','En espera','Silencio','Descansa','Baixaria','Frase','Punteo','Se luce','Suave','Va creciendo','Fuerte','Media','Estrofa','Refrão','Grabado','Grabado 2','virada','silencio','Suena','Fuera'])t.add(x);
let mal=0;for(const s of t){if(IGUAL.has(s)||/^[\d−+.\s]+$/.test(s))continue;const d=X.DIC[s];if(!d||!d[0]||!d[1]){mal++;console.log('falta',JSON.stringify(s));continue}
 const q=z=>(z.match(/\{\d\}/g)||[]).sort().join();if(q(d[0])!==q(s)||q(d[1])!==q(s)){mal++;console.log('huecos',s)}}
if(X.DICH.length!==3||X.DICH.some(x=>x.length!==2))mal++;
console.log('textos',t.size,'sin traducir',mal);process.exit(mal?1:0);
