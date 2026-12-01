// Independent source cache; dismissal state is stored separately.
export const WEATHER_CACHE_TTL=30*60*1000;
export const RIVER_CACHE_TTL=12*60*60*1000;
export const RETRY_TTL=5*60*1000;
const prefix='cuartelia:timbues:source:v1:';
const inflight=new Map();
function read(storage,key){try{return JSON.parse(storage.getItem(key)||'null');}catch{return null;}}
function write(storage,key,value){try{storage.setItem(key,JSON.stringify(value));}catch{}}
export async function cachedSource({storage,id,ttl,request,validate,project=x=>x,clock=Date.now}){
 const key=prefix+id;
 const now=clock();
 const entry=read(storage,key);
 if(entry&&Number.isFinite(entry.fetchedAt)&&entry.fetchedAt<=now&&now-entry.fetchedAt<ttl&&validate(entry.data))return entry.data;
 const retry=read(storage,key+':retry');
 if(Number.isFinite(retry)&&retry<=now&&now-retry<RETRY_TTL)throw new Error('Source retry cooldown');
 if(inflight.has(key))return inflight.get(key);
 const task=(async()=>{
  try{
   const data=await request();
   if(!validate(data))throw new Error('Invalid source response');
   const filtered=project(data);
   if(!validate(filtered))throw new Error('Invalid projected response');
   write(storage,key,{fetchedAt:clock(),data:filtered});
   write(storage,key+':retry',null);
   return filtered;
  }catch(error){write(storage,key+':retry',clock());throw error;}
 })();
 inflight.set(key,task);
 try{return await task;}finally{inflight.delete(key);}
}
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
export function compactWeather(data){
 return {estado:'ok',actualizado:data.actualizado,alertas:data.alertas.filter(a=>Array.isArray(a?.departamentos)&&a.departamentos.some(d=>norm(d)==='san lorenzo')).map(a=>({departamentos:['San Lorenzo'],nivel:a.nivel,evento:a.evento,desde:a.desde,hasta:a.hasta,descripcion:a.descripcion,instrucciones:a.instrucciones,corto_plazo:a.corto_plazo}))};
}
export function compactRivers(data){
 return {estado:'ok',estaciones:data.estaciones.filter(s=>s&&((norm(s.n)==='san lorenzo'&&norm(s.r)==='rio parana')||(norm(s.n)==='pueblo andino'&&norm(s.r)==='rio carcarana'))).map(s=>({n:s.n,r:s.r,h:s.h,a:s.a,e:s.e,b:s.b,fh:s.fh,hm:s.hm}))};
}
