export const ENDPOINT = 'https://www.santafe.gob.ar/ms/elnino/wp-json/elnino/v1/alertas';
export const TTL = 12 * 60 * 60 * 1000;
export const STORAGE_KEY = 'cuartelia:timbues:weather-dismissed:v1';
const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const levels = { roja: 3, rojo: 3, naranja: 2, amarilla: 1, amarillo: 1 };
export function validWeatherResponse(payload) {
  return (payload?.estado === 'ok' || payload?.estado === 'actualizando') && Array.isArray(payload.alertas);
}
export function selectAlerts(payload, now = Date.now()) {
  if (!validWeatherResponse(payload)) return [];
  const result = [];
  const seen = new Set();
  for (const item of payload.alertas) {
    if (!item || !Array.isArray(item.departamentos) || !item.departamentos.some(d => normalize(d) === 'san lorenzo')) continue;
    const level = normalize(item.nivel);
    const rank = levels[level];
    const start = Date.parse(item.desde), end = Date.parse(item.hasta);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start || end <= now || !rank || typeof item.evento !== 'string' || !item.evento.trim()) continue;
    const description = typeof item.descripcion === 'string' ? item.descripcion : '';
    const instructions = Array.isArray(item.instrucciones) ? item.instrucciones.filter(v => typeof v === 'string') : [];
    const key = JSON.stringify([normalize(item.evento),rank,start,end,description,instructions,!!item.corto_plazo]);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({key,level:rank===3?'roja':rank===2?'naranja':'amarilla',rank,start,end,event:item.evento,description,instructions,shortTerm:!!item.corto_plazo});
  }
  return result.sort((a,b)=>b.rank-a.rank||a.start-b.start);
}
export function readDismissals(storage, now = Date.now()) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY) || '{}');
    return Object.fromEntries(Object.entries(data ?? {}).filter(([,expiry])=>typeof expiry === 'number' && expiry > now && expiry <= now+TTL));
  } catch { return {}; }
}
export function pendingAlerts(alerts, dismissed, now = Date.now()) {
  return alerts.filter(a => a.end > now && !(dismissed[a.key] > now));
}
export function dismissAlerts(storage, alerts, now = Date.now()) {
  const data = readDismissals(storage,now);
  for (const a of alerts) data[a.key] = now+TTL;
  try { storage.setItem(STORAGE_KEY,JSON.stringify(data)); } catch {}
}

// Manual access ignores the automatic dismissal window, but never shows expired alerts.
export function alertsForDisplay(alerts, dismissed, manual = false, now = Date.now()) {
  return pendingAlerts(alerts, manual ? {} : dismissed, now);
}
