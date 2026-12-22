/* Huellas del motor con azar de semilla fija: mismo resultado antes y después de migrar */
function mulberry(a:number){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
import type { X as Motor } from './motor';

export function huellas(X: typeof Motor): Record<string, string[]>{
 const out:Record<string,string[]>={};const orig=Math.random;
 const cfgs:({p:number;modo:number;niv:number}&Record<string,any>)[]=[];
 for(let p=0;p<X.PRE.length;p++){
  for(const niv of [0,1,2])cfgs.push({p,modo:0,niv,vir:niv===2?2:undefined});
  cfgs.push({p,modo:0,niv:2,vir:4,es:2,si:1,dif:3,mt:1});
  cfgs.push({p,modo:0,niv:2,vir:3,es:1,si:2,dif:1,mt:2,ac:5});
  cfgs.push({p,modo:1,niv:2,vir:2,mt:1});
  cfgs.push({p,modo:2,niv:2,ent:{id:'pandeiro',q:2,tu:1,l:2,a:3,b:1,r:2,mx:112}});
  cfgs.push({p,modo:2,niv:2,ent:{id:'tantan',q:1,tu:0,l:1,a:0,b:3,r:1,mx:120}});
 }
 cfgs.forEach((cf,n)=>{
  Math.random=mulberry(1000+n);
  const s:any=X.preset(X.PRE[cf.p]);for(const k in cf)if(k!=='p'&&cf[k]!==undefined)s[k]=cf[k];
  if(cf.ent)s.ent=cf.ent;
  if(cf.niv<2&&cf.modo===0)Object.assign(s,[{vir:0,es:0,si:0,dif:0,mt:0,ac:0},{vir:4,es:2,si:1,dif:3}][cf.niv]);
  X.set(X.ajusta(s));X.reset();
  const t=[];for(let i=0;i<96;i++){const r=X.run();t.push(JSON.stringify(r,(k,v)=>v instanceof Set?[...v]:v))}
  out[n+':'+JSON.stringify(cf)]=t});
 Math.random=orig;return out};
