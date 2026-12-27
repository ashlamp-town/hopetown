// Shared between practice and the authoritative server. UTC+8 has no seasonal shift.
export const practicePolicy = {weekly:{silver:3,killer:2,special:1},wear:[2,2,3,3,4]};
export const groups = ['silver','killer','special'];
export function groupOf(id) {
  if (/^silver-(sword|lance|bow|axe)$/.test(id)) return 'silver';
  if (/^killer-(sword|lance|bow|axe)$/.test(id)) return 'killer';
  if (/^slayer-(armor|armor-lance|sword|axe|lance)$/.test(id)) return 'special';
  return null;
}
export function allowance(now,previous,limits=practicePolicy.weekly){
  const day=86400000,shift=8*3600000;
  const monday=Math.floor((now+shift+3*day)/(7*day))*7-3;
  const week=new Date(monday*day).toISOString().slice(0,10);
  const start=monday*day-shift;
  const used=Object.fromEntries(groups.map(k=>[k,previous?.week===week?Math.max(0,Math.trunc(previous.used?.[k])||0):0]));
  return {week,start,reset:start+7*day,limits:{...limits},used};
}
export function available(info,key){
  return Math.max(0,info.limits[key]-info.used[key]);
}
