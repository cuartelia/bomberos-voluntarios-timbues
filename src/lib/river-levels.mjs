export const RIVER_ENDPOINT='https://www.santafe.gob.ar/ms/elnino/wp-json/elnino/v1/rios-datos';
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const targets=[['san lorenzo','rio parana'],['pueblo andino','rio carcarana']];
const number=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
export function selectRivers(payload,now=Date.now()){
 if(payload?.estado!=='ok'||!Array.isArray(payload.estaciones))return [];
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
 return targets.flatMap(([name,river])=>{
 const station=payload.estaciones.find(s=>s&&norm(s.n)===name&&norm(s.r)===river);
 if(!station)return [];
 const height=number(station.h),alert=number(station.a),evac=number(station.e),low=number(station.b);
 const date=typeof station.fh==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(station.fh)?station.fh:'';
 const age=Date.parse(today+'T00:00:00Z')-Date.parse(date+'T00:00:00Z');
 const stale=!Number.isFinite(age)||age<0||age>86400000*2;
 const rank=height===null||stale?0:evac!==null&&height>=evac?3:alert!==null&&height>=alert?2:low!==null&&height<=low?1:0;
 const history=(Array.isArray(station.s)?station.s:[]).filter(p=>Array.isArray(p)&&typeof p[0]==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p[0])&&Number.isFinite(Date.parse(p[0]))&&p[0]<=today&&number(p[1])!==null).sort((a,b)=>a[0].localeCompare(b[0])).slice(-30);
 return [{name:station.n,river:station.r,height,alert,evac,low,date,hour:typeof station.hm==='string'?station.hm:'',stale,rank,history,key:JSON.stringify(['river',name,rank,rank===3?evac:rank===2?alert:low])}];
 });
}
export function pendingRivers(rivers,dismissed,now=Date.now()){return rivers.filter(r=>r.rank>0&&!(dismissed[r.key]>now));}
