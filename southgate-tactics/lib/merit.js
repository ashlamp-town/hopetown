// Keep whole sixths until display. Formal play stores balances on the authority server.
const awards = [6,9,12,15,18,24,30,39,48];
export function victorySixths(stage,count){
  if(!Number.isInteger(count)||count<1||count>6||!Number.isInteger(stage))return 0;
  return (awards[stage-1]||0)*count;
}
export const offers = new Map([
  ['light-book',54],['wood-staff',6],['silver-staff',36],['far-staff',54],['parts',3],
  ...['sword','lance','bow','axe'].flatMap(type=>[['copper-'+type,12],['silver-'+type,36],['killer-'+type,54]]),
  ['slayer-armor',42],['slayer-armor-lance',42],['slayer-sword',48],['slayer-axe',48],['slayer-lance',48]
]);
export function partsFor(id){
  if(id==='light-book'||id==='far-staff'||/^(killer|slayer)-/.test(id))return 2;
  return /^(silver|copper)-/.test(id)?1:0;
}
