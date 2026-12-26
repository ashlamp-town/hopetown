import {getEffectiveStats} from '../../lib/combat.js?v=light1';
import {computeMoveAndAttackRange, getLivingUnits, manhattan, reconstructPath, tileKey} from './grid.js?v=light1';

export function recovery(caster, target, from = caster) {
  const staff=caster.weapon;
  if(caster.classId!=='priest'||staff?.type!=='staff'||!(staff.uses>0)||caster.acted||
     !target||target.id===caster.id||target.faction!==caster.faction||
     [caster,target].some(u=>u.hp<=0||u.retreated||u.escaped)||target.hp>=target.maxHp)return 0;
  const range=manhattan(from.x,from.y,target.x,target.y);
  if(range<staff.minRange||range>staff.maxRange)return 0;
  return Math.min(target.maxHp-target.hp,getEffectiveStats(caster).mag+staff.mt);
}

export function heal(caster,target){
  const amount=recovery(caster,target);
  if(amount>0){
    caster.weapon.uses--;
    target.hp+=amount;
    caster.acted=true;
  }
  return amount;
}

// Evaluate movement and healing together. Reachable danger matters more than
// topping off a few HP. With an empty staff withdraw from the front line.
export function supportOrder(priest,map,units){
  const {reachable}=computeMoveAndAttackRange(priest,map,units);
  const living=getLivingUnits(units);
  const guards=living.filter(u=>u.faction===priest.faction&&u.classId!=='priest');
  const threats=living.filter(u=>u.faction!==priest.faction)
    .map(u=>computeMoveAndAttackRange(u,map,units).attackable);
  const hasStaff=priest.weapon?.uses>0;
  let best=-Infinity, order=null;
  for(const node of reachable.values()){
    if(!node.canStop)continue;
    const k=tileKey(node.x,node.y);
    const danger=threats.filter(a=>a.has(k)).length;
    const nearest=Math.min(10,...guards.map(g=>manhattan(node.x,node.y,g.x,g.y)));
    const safety=-85*danger-(node.cost||0)*1.5-(hasStaff?Math.abs(nearest-2)*6:node.y*2);
    if(safety>best){best=safety;order={type:'move',dest:node};}
    for(const u of guards){
      const amount=recovery(priest,u,node);
      if(!amount)continue;
      const score=safety+55+amount*3+(1-u.hp/u.maxHp)*80+(u.isBoss?35:0);
      if(score>best){best=score;order={type:'heal',dest:node,target:u};}
    }
  }
  order.path=reconstructPath(reachable,order.dest.x,order.dest.y);
  return order;
}

export function deployedIds(units){
  return [...new Set(units.filter(u=>u.faction==='player'&&u.nftTokenId!=null).map(u=>String(u.nftTokenId)))];
}

