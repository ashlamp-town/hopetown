import {manhattan,getUnitAt,getAttackableTargetsFrom,tileKey} from '../engine/grid.js?v=20261218a';
import {maps} from '../data/pvpMaps.js?v=20261218a';
export const MIN=3,MAX=10,CHARGES=3;
export const gap=(p,q)=>manhattan(p.x,p.y,q.x,q.y);
export function newCarts(cfg){
  return (maps[cfg.map].carts||[]).map(p=>({...p,left:CHARGES,fired:0}));
}
export const holder=(g,c)=>getUnitAt(g.units,c.x,c.y);
export const available=(g,c)=>c.left>0&&c.fired!==g.round;
export function support(g,u,pos){
  if(u.classId!=='archer')return;
  return g.carts?.find(c=>{
    if(!available(g,c))return false;
    const occupant=holder(g,c);
    if(gap(pos,c)===0)return !occupant||occupant.id===u.id;
    return gap(pos,c)===1&&occupant?.side===u.side&&occupant.id!==u.id;
  });
}
export function inZone(c,v){
  const d=gap(c,v);
  return d>=MIN&&d<=MAX;
}
// Adjacent archers can still choose a normal short shot; preserve it at the overlap.
export function forShot(g,u,pos,v){
  if(!v||u.side===v.side||v.hp<=0)return;
  const c=support(g,u,pos);
  if(!c||!inZone(c,v))return;
  if(gap(pos,v)===2&&(u.weapon?.uses||0)>0)return;
  return c;
}
export function targets(g,u,pos){
  const normal=getAttackableTargetsFrom(u,pos.x,pos.y,g.units);
  const c=support(g,u,pos);
  if(!c)return normal;
  return [...normal,...g.units.filter(v=>v.hp>0&&v.side!==u.side&&!normal.includes(v)&&inZone(c,v))];
}
export function addThreat(g,u,range){
  if(u.classId!=='archer'||!g.carts?.length)return range;
  const map=maps[g.cfg.map];
  const sources=new Set();
  for(const p of range.reachable.values())if(p.canStop){
    const c=support(g,u,p);
    if(c)sources.add(c);
  }
  for(const c of sources)for(let y=0;y<map.rows;y++)for(let x=0;x<map.cols;x++)
    if(inZone(c,{x,y}))range.attackable.add(tileKey(x,y));
  return range;
}
// A temporary combatant snapshot uses the ordinary seeded combat formula.
// A single virtual use caps this at one strike. No XP or personal durability changes.
export function operator(u,c){
  return {...u,x:c.x,y:c.y,traitBonus:{...u.traitBonus,critBonus:-100},
    weapon:{id:'arena_cart',type:'bow',name:{zh:'中央长弩',en:'Ballista'},
      mt:9,wt:0,hit:90,crit:0,uses:1,minRange:MIN,maxRange:MAX}};
}
