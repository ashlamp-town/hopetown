import {maps,spawn} from '../data/pvpMaps.js?v=20261223s';
import {HERO_TEMPLATES,WEAPONS,createUnitInstance} from '../data/units.js?v=20261223s';
import {TERRAINS} from '../data/terrains.js?v=20261223s';
import {computeMoveAndAttackRange,reconstructPath,manhattan,tileKey} from '../engine/grid.js?v=20261223s';
import {calcCombatForecast,resolveCombat,applyCombatResult} from '../../lib/combat.js?v=20261223s';
import {templateIdForClass} from '../nft-roster.js?v=20261223s';
import {
  applyNftToUnit,
  buildLoadout,
  isNftDowned,
  mainGameWeapon,
  makeMainGameWeaponInstance,
  nftCanUseWeapon,
  syncActiveLoadoutUses
} from '../nft-loadout.js?v=20261223s';
import {forShot,targets,newCarts,operator} from './siege.js?v=20261223s';

export const SQUAD_SIZE=10;
export const CAPACITY=10;
export const TURN_MS=45000;
export const MATCH_MS=45*60000;
export const OFFLINE_MS=120000;
export const MAX_SKIPS=6;

export const CLASS_NAMES={
  sword:{zh:'剑士',en:'Sword'},
  archer:{zh:'弓箭手',en:'Archer'},
  armor:{zh:'重甲兵',en:'Armor'},
  cavalier:{zh:'骑士',en:'Cavalier'},
  thief:{zh:'盗贼',en:'Thief'},
  fighter:{zh:'战士',en:'Fighter'}
};

export const other=s=>s==='B'?'R':'B';
export const alive=(g,s)=>g.units.filter(u=>u.side===s&&u.hp>0);
export const free=(g,s)=>alive(g,s).filter(u=>!u.acted);
export const terrain=(map,u)=>TERRAINS[map.tiles[u.y][u.x]];

export function check(ok,msg='invalid'){
  if(!ok)throw new Error(msg);
}

export function normalizeAccount(value){
  if(typeof value!=='string')return null;
  const s=value.trim().toLowerCase();
  if(!s)return null;
  if(/^0x[0-9a-f]{40}$/.test(s))return s;
  if(/^[a-z0-9][a-z0-9_.:-]{2,63}$/.test(s))return s;
  return null;
}

function normalizeTokenId(value){
  if(typeof value==='bigint')return value>0n?value.toString():null;
  if(typeof value==='number'){
    if(!Number.isFinite(value)||value<1)return null;
    return String(Math.floor(value));
  }
  if(typeof value==='string'){
    const s=value.trim();
    if(/^\d+$/.test(s)&&s!=='0')return s.replace(/^0+/,'')||null;
  }
  return null;
}

function finiteInt(value,fallback,min,max){
  const n=typeof value==='number'?value:(typeof value==='string'&&value.trim()!==''?Number(value):NaN);
  if(!Number.isFinite(n))return fallback;
  return Math.max(min,Math.min(max,Math.floor(n)));
}

function sanitizeNft(raw){
  check(raw&&typeof raw==='object','nft');
  const tokenId=normalizeTokenId(raw.tokenId??raw.chainTokenId??raw.nftId);
  check(!!tokenId,'nft_id');
  const classKey=raw.classKey||raw.classId;
  check(!!templateIdForClass(classKey),'nft_class');
  check(!isNftDowned(raw),'nft_downed');

  const level=finiteInt(raw.level,1,1,99);
  const promoted=!!raw.promoted;
  const maxHp=finiteInt(raw.maxHp,20,1,999);
  const hp=raw.hp==null?maxHp:finiteInt(raw.hp,maxHp,1,maxHp);
  const str=finiteInt(raw.str,0,0,99);
  const skill=finiteInt(raw.skill??raw.skl,0,0,99);
  const spd=finiteInt(raw.spd,0,0,99);
  const luck=finiteInt(raw.luck??raw.lck,0,0,99);
  const def=finiteInt(raw.def,0,0,99);

  const eqBase=raw.weaponId?mainGameWeapon(raw.weaponId):null;
  const weaponId=eqBase?eqBase.id:null;
  const weaponUses=eqBase?finiteInt(raw.weaponUses,eqBase.maxUses,0,eqBase.maxUses):null;

  const pack=[];
  if(Array.isArray(raw.pack)){
    for(let i=0;i<raw.pack.length&&pack.length<20;i++){
      const row=raw.pack[i];
      if(!row||typeof row!=='object')continue;
      const base=mainGameWeapon(row.id);
      if(!base)continue;
      const item={
        id:base.id,
        uses:finiteInt(row.uses,base.maxUses,0,base.maxUses),
        packIndex:finiteInt(row.packIndex,i,0,99)
      };
      if(row.rowId!=null&&row.rowId!=='')item.rowId=row.rowId;
      pack.push(item);
    }
  }

  return {
    tokenId,
    classKey,
    staked:true,
    level,
    promoted,
    maxHp,
    hp,
    str,
    skill,
    spd,
    luck,
    def,
    mag: raw.mag == null ? undefined : finiteInt(raw.mag,0,0,99),
    res: raw.res == null ? undefined : finiteInt(raw.res,0,0,99),
    weaponId,
    weaponUses,
    equippedRowId:raw.equippedRowId!=null&&raw.equippedRowId!==''?raw.equippedRowId:null,
    pack
  };
}

/**
 * Validate a Ranked 10v10 real-NFT lineup:
 * - Exactly 10 distinct staked character NFTs (duplicate classes allowed by unique tokenId)
 * - No downed NFTs (hp <= 0 rejected)
 * - Unique formation slots 0..9
 * - Optional starting weaponKey must exist and be usable in that NFT's own loadout
 */
export function validateTeam(team){
  check(Array.isArray(team)&&team.length===SQUAD_SIZE,'squad_size');
  const tokenIds=new Set(),slots=new Set();
  return team.map(entry=>{
    check(entry&&typeof entry==='object','invalid');
    const slot=entry.slot;
    check(Number.isInteger(slot)&&slot>=0&&slot<CAPACITY&&!slots.has(slot),'slot');
    const nft=sanitizeNft(entry.nft||entry);
    check(!tokenIds.has(nft.tokenId),'duplicate_nft');
    tokenIds.add(nft.tokenId);
    slots.add(slot);

    const entries=buildLoadout(nft).map(e=>({
      ...e,
      usable:e.source==='equipped'||nftCanUseWeapon(nft.classKey,nft.promoted,e.id)
    }));
    let weaponKey=entry.weaponKey??null;
    if(weaponKey!=null&&weaponKey!==''){
      check(entries.some(e=>e.key===weaponKey&&e.usable),'weapon');
    }else{
      const eq=entries.find(e=>e.source==='equipped');
      weaponKey=eq?eq.key:null;
    }
    return {slot,weaponKey,nft};
  });
}

export function squad(side,team,mapId){
  check(Number.isInteger(mapId)&&!!maps[mapId],'map');
  const map=maps[mapId];
  return validateTeam(team).map(({slot,weaponKey,nft})=>{
    const tplId=templateIdForClass(nft.classKey);
    const tpl=HERO_TEMPLATES[tplId];
    const u=createUnitInstance(`${side}_${nft.tokenId}`,tpl,{
      ...spawn(side,slot,map),
      faction:'player',
      level:nft.level
    });
    applyNftToUnit(u,nft,weaponKey);
    const cn=CLASS_NAMES[u.classId]||{zh:u.classId,en:u.classId};
    u.name={zh:`${cn.zh} #${nft.tokenId}`,en:`${cn.en} #${nft.tokenId}`};
    u.side=side;
    u.slot=slot;
    u.items=[];
    if(side==='R'){
      u.faction='enemy';
      u.factionTint='kingdom';
      u.factionColor='#ff5367';
    }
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

export function createRankedGame({mapId,accounts,teams,now=Date.now(),first='B'}){
  check(Number.isInteger(mapId)&&!!maps[mapId],'map');
  const acctB=normalizeAccount(accounts?.B);
  const acctR=normalizeAccount(accounts?.R);
  check(!!acctB&&!!acctR&&acctB!==acctR,'account');
  check(first==='B'||first==='R','invalid');
  const cfg={map:mapId,size:SQUAD_SIZE};
  return {
    cfg,
    accounts:{B:acctB,R:acctR},
    carts:newCarts(cfg),
    units:[...squad('B',teams.B,mapId),...squad('R',teams.R,mapId)],
    round:1,
    first,
    turn:first,
    lastDamageRound:null,
    expiresAt:now+MATCH_MS,
    skips:{B:0,R:0},
    deadline:now+TURN_MS,
    log:[],
    winner:null,
    reason:null
  };
}

export function finish(g,winner,reason){
  g.winner=winner;
  g.reason=reason;
  g.deadline=0;
}

function unitHasAttack(u,hasBallistaShots){
  if(u.hp<=0)return false;
  if(Array.isArray(u.nftLoadout)&&u.nftLoadout.some(e=>e.usable&&e.uses>0))return true;
  if(u.weapon&&(u.weapon.uses==null||u.weapon.uses>0))return true;
  if(hasBallistaShots&&u.classId==='archer')return true;
  return false;
}

function rotate(g,now){
  const side=g.turn,opp=other(side);
  if(!alive(g,side).length||!alive(g,opp).length)
    return finish(g,alive(g,side).length?side:opp,'rout');
  const bows=g.carts.some(c=>c.left>0);
  if(!g.units.some(u=>unitHasAttack(u,bows)))
    return finish(g,'LOSS','spent');
  if(free(g,opp).length)g.turn=opp;
  else if(!free(g,side).length){
    if(g.round>=30)return finish(g,'LOSS','limit');
    g.round++;
    g.turn=g.first=other(g.first);
    for(const u of g.units)u.acted=false;
  }
  g.deadline=Math.min(now+TURN_MS,g.expiresAt);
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

/** Real NFT loadout entries (equipped + small backpack) with current remaining uses. */
export function loadout(u){
  const list=Array.isArray(u.nftLoadout)?u.nftLoadout:[];
  return list.map(entry=>{
    const uses=(u.nftActiveKey===entry.key&&u.weapon&&typeof u.weapon.uses==='number')?u.weapon.uses:entry.uses;
    const inst=makeMainGameWeaponInstance(entry.id,uses);
    if(!inst)return null;
    return {...inst,key:entry.key,source:entry.source,usable:!!entry.usable};
  }).filter(Boolean);
}

/** Purely return a copy of unit with the specified loadout slot key equipped. */
export function equip(u,weaponKey){
  check(Array.isArray(u.nftLoadout),'weapon');
  const cloned=u.nftLoadout.map(e=>({...e}));
  if(u.weapon&&u.nftActiveKey){
    const cur=cloned.find(e=>e.key===u.nftActiveKey);
    if(cur&&typeof u.weapon.uses==='number')cur.uses=u.weapon.uses;
  }
  const entry=cloned.find(e=>e.key===weaponKey);
  check(entry&&entry.usable&&entry.uses>0,'weapon');
  return {
    ...u,
    nftLoadout:cloned,
    nftActiveKey:entry.key,
    weapon:makeMainGameWeaponInstance(entry.id,entry.uses)
  };
}

/** Validate and commit one unit activation (move, optional bag weapon swap, optional attack). */
export function step(g,side,{id,x,y,target,weaponKey,item},now,seed,timeout=false){
  check(!g.winner&&side===g.turn,'turn');
  const original=free(g,side).find(u=>u.id===id);
  check(original&&item===undefined,'invalid');
  const swapping=weaponKey!==undefined&&weaponKey!==null&&weaponKey!==original.nftActiveKey;
  const u=swapping?equip(original,weaponKey):{
    ...original,
    weapon:original.weapon?{...original.weapon}:null,
    nftLoadout:(original.nftLoadout||[]).map(e=>({...e}))
  };
  check(u&&Number.isInteger(x)&&Number.isInteger(y),'invalid');
  const map=maps[g.cfg.map];
  const {reachable}=computeMoveAndAttackRange(u,map,g.units);
  check(reachable.get(tileKey(x,y))?.canStop,'invalid');
  const ev={round:g.round,side,id,x,y,path:reconstructPath(reachable,x,y),timeout};
  if(swapping&&u.weapon){
    ev.equip=u.weapon.id;
    ev.equipKey=u.nftActiveKey;
  }
  if(target){
    const v=targets(g,u,{x,y}).find(t=>t.id===target);
    check(v,'invalid');
    const c=forShot(g,u,{x,y},v);
    const result=resolve(map,c?operator(u,c):{...u,x,y},v,seed);
    Object.assign(ev,{
      target,
      seed,
      tx:v.x,
      ty:v.y,
      hp:[u.hp,v.hp],
      gear:[u.weapon?u.weapon.id:null,v.weapon?v.weapon.id:null],
      uses:[u.weapon?u.weapon.uses:0,v.weapon?v.weapon.uses:0],
      events:result.events,
      effective:result.forecast.attacker.effectiveBonus,
      counterEffective:result.forecast.defender.effectiveBonus,
      triangle:result.forecast.attacker.triangle.advantage
    });
    if(result.events.some(e=>e.actualDamage>0))g.lastDamageRound=g.round;
    if(c){
      c.left--;
      c.fired=g.round;
      ev.cart={...c};
      v.hp=result.finalState.defenderHp;
    }else{
      applyCombatResult(u,v,result);
      syncActiveLoadoutUses(u);
      syncActiveLoadoutUses(v);
    }
  }
  const claim=g.carts?.find(c=>c.x===x&&c.y===y);
  if(claim&&(original.x!==x||original.y!==y))ev.claim=claim.key;
  syncActiveLoadoutUses(u);
  Object.assign(original,{
    x,
    y,
    hp:u.hp,
    acted:true,
    weapon:u.weapon,
    nftActiveKey:u.nftActiveKey,
    nftLoadout:u.nftLoadout
  });
  g.log.push(ev);
  g.skips[side]=timeout?g.skips[side]+1:0;
  if(g.skips[side]>=MAX_SKIPS)return finish(g,other(side),'timeouts');
  rotate(g,now);
}

export function replay(g,ev){
  const before=(id,x,y,i)=>{
    const u=g.units.find(u=>u.id===id);
    const wId=ev.gear[i];
    const weapon=wId
      ?(makeMainGameWeaponInstance(wId,ev.uses[i])||(WEAPONS[wId]?{...WEAPONS[wId],uses:ev.uses[i]}:null))
      :null;
    return {...u,x,y,hp:ev.hp[i],acted:false,weapon};
  };
  const unit=before(ev.id,ev.x,ev.y,0);
  const attacker=ev.cart?operator(unit,ev.cart):unit;
  const defender=before(ev.target,ev.tx,ev.ty,1);
  const result=resolve(maps[g.cfg.map],attacker,defender,ev.seed);
  check(JSON.stringify(result.events)===JSON.stringify(ev.events),'desync');
  return {attacker,defender,result,seed:ev.seed,bgUrl:maps[g.cfg.map].bg};
}

export const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];

export function tickMatch(record,now=Date.now()){
  const g=record?.game;
  if(!g||g.winner)return false;
  const contact=record.contact;
  const blue=contact?contact.B+OFFLINE_MS:Infinity;
  const red=contact?contact.R+OFFLINE_MS:Infinity;
  if(now>=g.expiresAt || now>=Math.min(blue,red)){
    if(g.expiresAt<=Math.min(blue,red))finish(g,'LOSS','clock');
    else finish(g,now>=Math.max(blue,red)?'LOSS':blue<red?'R':'B','disconnect');
    record.version++;
    return true;
  }
  if(now<g.deadline)return false;
  const firstReady=free(g,g.turn)[0];
  if(!firstReady)return false;
  step(g,g.turn,{id:firstReady.id,x:firstReady.x,y:firstReady.y},now,0,true);
  record.version++;
  return true;
}

export function viewMatch(record,side){
  return {
    matchId:record.matchId,
    cfg:record.cfg,
    accounts:record.accounts,
    version:record.version,
    side,
    game:record.game
  };
}
