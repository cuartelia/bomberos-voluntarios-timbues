import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validWeatherResponse,selectAlerts,alertsForDisplay,pendingAlerts,dismissAlerts,readDismissals,TTL,STORAGE_KEY} from '../src/lib/weather-alerts.mjs';
const now=Date.parse('2026-12-01T00:04:31-03:00');
const sample={departamentos:['Rosario','San Lorenzo'],nivel:'amarilla',evento:'Tormentas',desde:'2026-12-01T06:00:00-03:00',hasta:'2026-12-01T17:59:59-03:00',descripcion:'Tormentas fuertes',instrucciones:['Evitá salir.']};
const payload=(...alertas)=>({estado:'ok',alertas});
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
test('incluye alertas futuras y vigentes de San Lorenzo, excluye otras zonas y vencidas',()=>{const result=selectAlerts(payload(sample,{...sample,departamentos:['San Martín'],nivel:'naranja'},{...sample,desde:'2026-11-30T01:00:00-03:00',hasta:'2026-11-30T02:00:00-03:00'}),now);assert.equal(result.length,1);assert.equal(result[0].level,'amarilla');});
test('cierre por alerta durante 12 horas y reaparición al vencer',()=>{const s=storage();const a=selectAlerts(payload(sample),now);dismissAlerts(s,a,now);assert.equal(pendingAlerts(a,readDismissals(s,now),now).length,0);assert.equal(pendingAlerts(a,readDismissals(s,now+TTL),now+TTL).length,1);});
test('escalada o cambio de alerta no queda oculto',()=>{const s=storage();dismissAlerts(s,selectAlerts(payload(sample),now),now);const a=selectAlerts(payload({...sample,nivel:'naranja'}),now);assert.equal(pendingAlerts(a,readDismissals(s,now),now).length,1);});
test('datos inválidos y almacenamiento corrupto no interrumpen el sitio',()=>{assert.deepEqual(selectAlerts(null,now),[]);assert.deepEqual(selectAlerts(payload({...sample,hasta:'invalid'}),now),[]);const s=storage();s.setItem(STORAGE_KEY,'bad');assert.deepEqual(readDismissals(s,now),{});});
test('múltiples alertas ordenadas por gravedad y sin duplicados',()=>{assert.deepEqual(selectAlerts(payload(sample,sample,{...sample,nivel:'roja'}),now).map(a=>a.level),['roja','amarilla']);});

test('consulta manual permite volver a leer una alerta descartada sin mostrar vencidas',()=>{const s=storage();const a=selectAlerts(payload(sample),now);dismissAlerts(s,a,now);const dismissed=readDismissals(s,now);assert.equal(alertsForDisplay(a,dismissed,false,now).length,0);assert.equal(alertsForDisplay(a,dismissed,true,now).length,1);assert.equal(alertsForDisplay(a,dismissed,true,Date.parse(sample.hasta)+1).length,0);});

test('actualizando conserva alerta futura local y excluye otros departamentos y estados inválidos',()=>{const t=Date.parse('2026-12-01T11:17:00-03:00');const local={...sample,desde:'2026-12-01T18:00:00-03:00',hasta:'2026-12-01T23:59:59-03:00'};const data={estado:'actualizando',alertas:[{...local,nivel:'naranja',departamentos:['Vera']},local]};assert.equal(validWeatherResponse(data),true);assert.equal(selectAlerts(data,t).length,1);assert.equal(selectAlerts(data,t)[0].level,'amarilla');assert.deepEqual(selectAlerts({...data,estado:'error'},t),[]);assert.equal(validWeatherResponse({estado:'actualizando'}),false);});
