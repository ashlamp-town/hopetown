import {maps,spawn,nextMap} from '../data/pvpMaps.js?v=20261217a';
import {HERO_ORDER as heroes,ENEMY_TEMPLATES as E,HERO_TEMPLATES as original,CLASS_WEAPON_POOL as basePool,WEAPONS,createUnitInstance} from '../data/units.js?v=20261217a';
import {TERRAINS} from '../data/terrains.js?v=20261217a';
import {computeMoveAndAttackRange,reconstructPath,manhattan,tileKey} from '../engine/grid.js?v=20261217a';
import {calcCombatForecast,resolveCombat,applyCombatResult} from '../../lib/combat.js?v=20261217a';

import {forShot,targets,newCarts,operator} from './siege.js?v=20261217a';
const pool={...basePool,thief:['twin_daggers','copper_dagger',...basePool.thief.slice(1)]};
const levies=['kingdom_bow','kingdom_cavalier','kingdom_armor','kingdom_axe'];
export const templates={...original,...Object.fromEntries(levies.map(k=>[k,{...E[k],templateId:k,name:({kingdom_bow:{zh:'王国弩手',en:'Marksman'},kingdom_cavalier:{zh:'王国巡骑',en:'Outrider'},kingdom_armor:{zh:'王国盾卫',en:'Guard'},kingdom_axe:{zh:'王国斧手',en:'Axeman'}})[k]}]))};
export const roster=()=>[...heroes,...levies];
export const squadSizes=[7,8,9,10];
// Keep the original eight starting slots in small matches and saved drafts.
export const capacity=size=>size>=9?10:8;
export const other=s=>s==='B'?'R':'B';
export const alive=(g,s)=>g.units.filter(u=>u.side===s && u.hp>0);
export const free=(g,s)=>alive(g,s).filter(u=>!u.acted);
export const terrain=(map,u)=>TERRAINS[map.tiles[u.y][u.x]];
export const weapons=h=>pool[templates[h].classId];
export const defaults={map:3,level:20,size:8};
export function check(ok,msg='invalid'){if(!ok)throw new Error(msg)}
export function config({map,level,size}){
  check(Number.isInteger(map)&&!!maps[map]&&[20,40].includes(level)&&squadSizes.includes(size));
  return {map,level,size};
}
export function draft(size,defense=false){
  const picks=roster(size);
  return picks.slice(0,size).map((hero,slot)=>({hero,slot,
    weapon:defense?['slayer_lance','killer_bow','slayer_axe','silver_lance','killer_dagger','slayer_sword','silver_bow','slayer_armor_lance','silver_lance','killer_axe'][slot]:
    weapons(hero).find(w=>w.startsWith('silver_'))}));
}
export function validate(team,cfg){
  check(Array.isArray(team)&&team.length===cfg.size);
  const ids=new Set(),slots=new Set();
  return team.map(({hero,weapon,slot})=>{
    check(roster(cfg.size).includes(hero)&&!ids.has(hero)&&weapons(hero).includes(weapon));
    check(Number.isInteger(slot)&&slot>=0&&slot<capacity(cfg.size)&&!slots.has(slot));
    ids.add(hero);slots.add(slot);
    return {hero,weapon,slot};
  });
}
export function share(cfg,team){
  const c=config(cfg);
  return 'HT1-'+btoa(JSON.stringify([c,validate(team,c)])).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export function decode(text){
  check(text.startsWith('HT1-') && text.length<1800);
  const [opts,team]=JSON.parse(atob(text.slice(4).replaceAll('-','+').replaceAll('_','/')));
  const cfg=config(opts);
  return {cfg,team:validate(team,cfg)};
}
export function squad(side,team,cfg){
  return validate(team,cfg).map(({hero,weapon,slot})=>{
    // Avoid campaign scaling for enemies. Both sides use exactly the hero curve.
    const u=createUnitInstance(side+hero,templates[hero],{
      ...spawn(side,slot,maps[cfg.map]),faction:'player',level:cfg.level,weaponId:weapon
    });
    u.side=side;u.items=[];
    u.stock=Object.fromEntries(pool[u.classId].map(k=>[k,WEAPONS[k].maxUses]));
    if(side==='R'){u.faction='enemy';u.factionTint='kingdom';u.factionColor='#ff5367'}
    return u;
  });
}
export function rng(seed){
  let n=seed>>>0;
  return ()=>{
    let a=n=(n+0x6D2B79F5)>>>0;
    a=Math.imul(a^(a>>>15),a|1);
    a^=a+Math.imul(a^(a>>>7),a|61);
    return ((a^(a>>>14))>>>0)/4294967296;
  };
}
export function game(cfg,teams,now,first='B'){
  config(cfg);
  return {cfg,carts:newCarts(cfg),units:['B','R'].flatMap(s=>squad(s,teams[s],cfg)),round:1,first,turn:first,
    lastDamageRound:null,deadline:now+45000,log:[],winner:null,reason:null};
}
export function finish(g,winner,reason){
  g.winner=winner;g.reason=reason;g.deadline=0;
}
function rotate(g,now){
  const side=g.turn,opp=other(side);
  if(!alive(g,side).length||!alive(g,opp).length)
    return finish(g,alive(g,side).length?side:opp,'rout');
  // No one can finish the game if both teams have exhausted every attack.
  const bows=g.carts.some(c=>c.left>0);
  if(!g.units.some(u=>u.hp>0&&(Object.values(u.stock).some(n=>n>0)||(bows&&u.classId==='archer'))))
    return finish(g,'D','spent');
  if(free(g,opp).length)g.turn=opp;
  else if(!free(g,side).length){
    if(g.lastDamageRound!==null&&g.round-g.lastDamageRound>=5)
      return finish(g,'D','stalemate');
    g.round++;g.turn=g.first=other(g.first);
    for(const u of g.units)u.acted=false;
  }
  g.deadline=now+45000;
}
export function preview(g,u,pos,v){
  const c=forShot(g,u,pos,v);
  return c?forecast(maps[g.cfg.map],operator(u,c),c,v):forecast(maps[g.cfg.map],u,pos,v);
}
export function forecast(map,u,pos,v){
  return calcCombatForecast(u,v,terrain(map,pos),terrain(map,v),manhattan(pos.x,pos.y,v.x,v.y));
}
export function resolve(map,u,v,seed){
  return resolveCombat(u,v,terrain(map,u),terrain(map,v),manhattan(u.x,u.y,v.x,v.y),{rng:rng(seed)});
}
// Stock is per unit. Never rely on object aliasing after saving a room as JSON.
export function loadout(u){
  return pool[u.classId].map(k=>({...WEAPONS[k],uses:u.stock[k]}));
}
export function equip(u,k){
  check(pool[u.classId].includes(k)&&u.stock[k]>0);
  return {...u,weapon:{...WEAPONS[k],uses:u.stock[k]}};
}
// Validate against an independent snapshot before committing the whole activation.
export function step(g,side,{id,x,y,target,weaponId,item},now,seed,timeout=false){
  check(!g.winner&&side===g.turn,'turn');
  const original=free(g,side).find(u=>u.id===id);
  check(original&&item===undefined);
  const u=weaponId===undefined?original:equip(original,weaponId);
  check(u&&Number.isInteger(x)&&Number.isInteger(y));
  const map=maps[g.cfg.map];
  const {reachable}=computeMoveAndAttackRange(u,map,g.units);
  check(reachable.get(tileKey(x,y))?.canStop);
  const ev={round:g.round,side,id,x,y,path:reconstructPath(reachable,x,y),timeout};
  if(u.weapon.id!==original.weapon.id)ev.equip=u.weapon.id;
  if(target){
    const v=targets(g,u,{x,y}).find(t=>t.id===target);
    check(v);
    const c=forShot(g,u,{x,y},v);
    const result=resolve(map,c?operator(u,c):{...u,x,y},v,seed);
    Object.assign(ev,{target,seed,tx:v.x,ty:v.y,hp:[u.hp,v.hp],gear:[u.weapon.id,v.weapon.id],uses:[u.weapon.uses,v.weapon.uses],
      events:result.events, effective:result.forecast.attacker.effectiveBonus,
      counterEffective:result.forecast.defender.effectiveBonus,triangle:result.forecast.attacker.triangle.advantage});
    if(result.events.some(e=>e.actualDamage>0))g.lastDamageRound=g.round;
    if(c){
      c.left--;c.fired=g.round;
      ev.cart={...c};
      v.hp=result.finalState.defenderHp;
    }else{
      applyCombatResult(u,v,result);
      v.stock[v.weapon.id]=v.weapon.uses;
    }
  }
  const claim=g.carts?.find(c=>c.x===x&&c.y===y);
  if(claim&&(u.x!==x||u.y!==y))ev.claim=claim.key;
  u.stock[u.weapon.id]=u.weapon.uses;
  Object.assign(original,{x,y,acted:true,weapon:u.weapon});
  g.log.push(ev);rotate(g,now);
}
export function replay(g,ev){
  const before=(id,x,y,i)=>{
    const u=g.units.find(u=>u.id===id);
    return {...u,x,y,hp:ev.hp[i],acted:false,weapon:{...WEAPONS[ev.gear[i]],uses:ev.uses[i]}};
  };
  const unit=before(ev.id,ev.x,ev.y,0);
  const attacker=ev.cart?operator(unit,ev.cart):unit,defender=before(ev.target,ev.tx,ev.ty,1);
  const result=resolve(maps[g.cfg.map],attacker,defender,ev.seed);
  check(JSON.stringify(result.events)===JSON.stringify(ev.events),'desync');
  return {attacker,defender,result,seed:ev.seed,bgUrl:maps[g.cfg.map].bg};
}
export function newRoom(cfg){
  return {cfg:config(cfg),match:1,version:0,seated:false,teams:{},again:{},game:null};
}
export function view(r,side){
  const {cfg,version,seated,match,again,game:g}=r;
  return {cfg,version,seated,match,again,game:g,ready:{B:!!r.teams.B,R:!!r.teams.R},
    own:g?null:r.teams[side]||null};
}
export const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
export function tick(r,now){
  const g=r.game;
  if(!g||g.winner||now<g.deadline)return false;
  step(g,g.turn,free(g,g.turn)[0],now,0,true);r.version++;return true;
}
export function command(r,s,c,now=Date.now(),secret=randomSeed){
  tick(r,now);
  check(c.match===r.match,'stale');
  const g=r.game;
  if(c.type==='ready'){
    check(!g&&!r.teams[s]);
    r.teams[s]=validate(c.team,r.cfg);
    if(r.teams.B&&r.teams.R)r.game=game(r.cfg,r.teams,now,r.match%2?'B':'R');
  }else if(c.type==='move'){
    check(g&&c.version===r.version,'stale');
    step(g,s,c,now,c.target?secret():0);
  }else if(c.type==='resign'){
    check(g&&!g.winner);
    finish(g,other(s),'resign');
  }else if(c.type==='again'){
    check(g?.winner);
    r.again[s]=true;
    if(r.again.B&&r.again.R){
      r.cfg={...r.cfg,map:nextMap(r.cfg.map)};
      r.match++;r.teams={};r.again={};r.game=null}
  }else check(false);
  r.version++;
}
