/**
 * Hope Town / 希望镇 — Core Combat Module (lib/combat.js)
 *
 * Pure, zero-dependency ES module implementing the Hope Town combat rules:
 * - Weapon Triangle: Sword > Axe > Lance > Sword (+1 Mt, +15 Hit / -1 Mt, -15 Hit)
 *   Bows do not participate in the weapon triangle.
 * - Follow-up (Double Attack): Attack Speed difference >= 4.
 * - Hit, Crit (3x damage), Avoid, Terrain DEF/AVO, Weapon Durability, Promotion Bonus.
 *
 * Designed so the live Hope Town `lib/combat.js` can be plugged directly into the
 * Tactics mode without duplicating formulas.
 */

import {magicStats,canStrike} from './magic.js?v=light1';
export const WEAPON_TRIANGLE_MT = 1;
export const WEAPON_TRIANGLE_HIT = 15;
export const DOUBLE_ATTACK_THRESHOLD = 4;
export const CRIT_MULTIPLIER = 3;
/** 盗贼转职为刺客后，暴击伤害为五倍。 */
export const ASSASSIN_CRIT_MULTIPLIER = 5;

export function critMultiplierFor(unit) {
  const classId = unit && (unit.classId || unit.classKey);
  const promoted = !!(unit && unit.promoted);
  if (classId === 'thief' && promoted) return ASSASSIN_CRIT_MULTIPLIER;
  return CRIT_MULTIPLIER;
}

export const PROMOTION_BONUSES = {
  sword:    { maxHp: 4, str: 2, skl: 2, spd: 2, def: 2, con: 1, mov: 0, critBonus: 15 },
  archer:   { maxHp: 4, str: 2, skl: 3, spd: 2, def: 2, con: 1, mov: 1, critBonus: 10 },
  armor:    { maxHp: 5, str: 2, skl: 2, spd: 1, def: 3, con: 2, mov: 1, critBonus: 0  },
  cavalier: { maxHp: 4, str: 2, skl: 2, spd: 2, def: 2, con: 1, mov: 1, critBonus: 0  },
  thief:    { maxHp: 3, str: 1, skl: 3, spd: 3, def: 1, con: 1, mov: 0, critBonus: 15 },
  fighter:  { maxHp: 5, str: 3, skl: 2, spd: 2, def: 2, con: 2, mov: 1, critBonus: 5  }
};

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Evaluate weapon triangle advantage for attacker vs defender.
 * sword > axe > lance > sword.
 * bow (and neutral dagger unless triangleType is set) does not participate.
 *
 * @returns {{ advantage: -1|0|1, mtMod: number, hitMod: number }}
 */
export function getWeaponTriangle(attackerWeapon, defenderWeapon) {
  if (!attackerWeapon || !defenderWeapon) {
    return { advantage: 0, mtMod: 0, hitMod: 0 };
  }
  const a = attackerWeapon.triangleType || attackerWeapon.type;
  const b = defenderWeapon.triangleType || defenderWeapon.type;

  if (a === 'bow' || b === 'bow' || a === 'dagger' || b === 'dagger') {
    return { advantage: 0, mtMod: 0, hitMod: 0 };
  }

  const wins =
    (a === 'sword' && b === 'axe') ||
    (a === 'axe' && b === 'lance') ||
    (a === 'lance' && b === 'sword');

  if (wins) {
    return { advantage: 1, mtMod: WEAPON_TRIANGLE_MT, hitMod: WEAPON_TRIANGLE_HIT };
  }

  const loses =
    (b === 'sword' && a === 'axe') ||
    (b === 'axe' && a === 'lance') ||
    (b === 'lance' && a === 'sword');

  if (loses) {
    return { advantage: -1, mtMod: -WEAPON_TRIANGLE_MT, hitMod: -WEAPON_TRIANGLE_HIT };
  }

  return { advantage: 0, mtMod: 0, hitMod: 0 };
}

/**
 * Return effective stats incorporating promotion bonuses and passive traits
 * (e.g. Black-Clad Assassin's "断风步 / Wind-Sever Step").
 */
export function getEffectiveStats(unit) {
  const base = unit.stats || unit;
  // promotionBakedIn: stats came from the main-game NFT, which already includes its promotion bonus.
  const promo = unit.promoted && !unit.promotionBakedIn ? (PROMOTION_BONUSES[unit.classId] || {}) : {};
  const trait = unit.traitBonus || {};
  const magic = magicStats(unit.classId, unit.level);

  return {
    maxHp: (unit.maxHp || base.maxHp || 20) + (promo.maxHp || 0),
    mag: (base.mag ?? magic.mag) + (trait.mag || 0),
    res: (base.res ?? magic.res) + (trait.res || 0),
    str: (base.str || 0) + (promo.str || 0) + (trait.str || 0),
    skl: (base.skl || 0) + (promo.skl || 0) + (trait.skl || 0),
    spd: (base.spd || 0) + (promo.spd || 0) + (trait.spd || 0),
    lck: (base.lck || 0) + (trait.lck || 0),
    def: (base.def || 0) + (promo.def || 0) + (trait.def || 0),
    // ?? keeps an explicit con 0 (NFT units from the main game, which has no constitution).
    con: (base.con ?? 7) + (promo.con || 0),
    mov: (unit.mov || base.mov || 5) + (promo.mov || 0) + (trait.mov || 0),
    asBonus: trait.asBonus || 0,
    critBonus: (promo.critBonus || 0) + (trait.critBonus || 0)
  };
}

/**
 * Attack Speed = Spd - max(0, Weapon Weight - Con) + trait AS bonus
 */
export function calcAttackSpeed(unit, weapon) {
  const stats = getEffectiveStats(unit);
  const wt = weapon ? (weapon.wt || 0) : 0;
  const burden = Math.max(0, wt - stats.con);
  return Math.max(0, stats.spd - burden + stats.asBonus);
}

/**
 * Whether a unit's equipped weapon can strike at the given Manhattan tile distance.
 */
export function canAttackAtDistance(unit, distance) {
  const w = unit && unit.weapon;
  if (!canStrike(unit,w)) return false;
  if (typeof w.uses === 'number' && w.uses <= 0) return false;
  const minR = w.minRange ?? 1;
  const maxR = w.maxRange ?? 1;
  return distance >= minR && distance <= maxR;
}

/**
 * Compute single-direction offensive numbers (damage, hit, crit, triangle).
 */
function calcSideMetrics(actor, target, actorTerrain, targetTerrain, distance) {
  const canAct = canAttackAtDistance(actor, distance);
  const aStats = getEffectiveStats(actor);
  const tStats = getEffectiveStats(target);
  const aWeapon = actor.weapon;
  const tWeapon = target.weapon;
  const aAS = calcAttackSpeed(actor, aWeapon);
  const tAS = calcAttackSpeed(target, tWeapon);
  const tri = getWeaponTriangle(aWeapon, tWeapon);

  if (!canAct || !aWeapon) {
    return {
      canAttack: false,
      weapon: aWeapon,
      dmg: 0,
      hit: 0,
      crit: 0,
      as: aAS,
      double: false,
      hitsCount: 0,
      triangle: tri,
      effectiveBonus: false
    };
  }

  // Optional weapon effectiveness vs class (e.g. armor-slayer / horseslayer)
  const effectiveBonus = Array.isArray(aWeapon.effectiveVs) && aWeapon.effectiveVs.includes(target.classId);
  // Tactics-native weapons double Mt when effective; weapons from the main-game catalog triple it (main-game rule).
  const effectiveMult = aWeapon.effectiveMult || 2;
  const weaponMt = aWeapon.mt * (effectiveBonus ? effectiveMult : 1);

  const magical = aWeapon.damageType === 'magic';
  const atkPower = magical ? aStats.mag + weaponMt : aStats.str + weaponMt + tri.mtMod;
  const defMitigation = magical ? tStats.res + (targetTerrain?.res || 0) : tStats.def + (targetTerrain?.def || 0);
  const dmg = Math.max(0, atkPower - defMitigation);

  const rawHit = aWeapon.hit + aStats.skl * 2 + Math.floor(aStats.lck * 0.5) + tri.hitMod;
  const avoid = tAS * 2 + tStats.lck + (targetTerrain?.avo || 0);
  const hit = clamp(rawHit - avoid, 0, 100);

  const rawCrit = (aWeapon.crit || 0) + Math.floor(aStats.skl / 2) + aStats.critBonus;
  const crit = clamp(rawCrit - tStats.lck, 0, 100);

  const canDouble = (aAS - tAS) >= DOUBLE_ATTACK_THRESHOLD && (aWeapon.uses == null || aWeapon.uses >= 2);

  return {
    canAttack: true,
    weapon: aWeapon,
    dmg,
    hit,
    crit,
    as: aAS,
    double: canDouble,
    hitsCount: canDouble ? 2 : 1,
    triangle: tri,
    effectiveBonus
  };
}

/**
 * Pre-combat forecast shown before confirming an attack.
 */
export function calcCombatForecast(attacker, defender, attackerTerrain = {}, defenderTerrain = {}, distance = 1) {
  const atk = calcSideMetrics(attacker, defender, attackerTerrain, defenderTerrain, distance);
  const def = calcSideMetrics(defender, attacker, defenderTerrain, attackerTerrain, distance);

  // Estimate expected HP if all planned hits land without crits
  let simAtkHp = attacker.hp;
  let simDefHp = defender.hp;

  if (atk.canAttack) {
    simDefHp = Math.max(0, simDefHp - atk.dmg);
  }
  if (simDefHp > 0 && def.canAttack) {
    simAtkHp = Math.max(0, simAtkHp - def.dmg);
  }
  if (simAtkHp > 0 && simDefHp > 0 && atk.canAttack && atk.double) {
    simDefHp = Math.max(0, simDefHp - atk.dmg);
  } else if (simAtkHp > 0 && simDefHp > 0 && def.canAttack && def.double) {
    simAtkHp = Math.max(0, simAtkHp - def.dmg);
  }

  return {
    distance,
    attacker: {
      unitId: attacker.id,
      hp: attacker.hp,
      maxHp: attacker.maxHp,
      projectedHp: simAtkHp,
      ...atk
    },
    defender: {
      unitId: defender.id,
      hp: defender.hp,
      maxHp: defender.maxHp,
      projectedHp: simDefHp,
      canCounter: def.canAttack,
      ...def
    }
  };
}

/**
 * True-Hit 2-RN roll (classic tactics feel where high hit rates feel reliable
 * and low hit rates reliably miss).
 */
function rollHit2RN(hitRate, rng) {
  if (hitRate >= 100) return true;
  if (hitRate <= 0) return false;
  const r1 = rng() * 100;
  const r2 = rng() * 100;
  return ((r1 + r2) / 2) < hitRate;
}

function rollCrit1RN(critRate, rng) {
  if (critRate <= 0) return false;
  if (critRate >= 100) return true;
  return (rng() * 100) < critRate;
}

/**
 * Resolve a full combat exchange and return an ordered sequence of strike events
 * suitable for both GBA cut-in battle choreography and instant map combat.
 *
 * NOTE: Does NOT mutate unit HP directly unless `applyState: true` is passed,
 * so the renderer can animate HP ticking down step-by-step and commit cleanly.
 */
export function resolveCombat(attacker, defender, attackerTerrain = {}, defenderTerrain = {}, distance = 1, options = {}) {
  const rng = options.rng || Math.random;
  const forecast = calcCombatForecast(attacker, defender, attackerTerrain, defenderTerrain, distance);

  let atkHp = attacker.hp;
  let defHp = defender.hp;
  let atkUses = attacker.weapon?.uses ?? 99;
  let defUses = defender.weapon?.uses ?? 99;

  const events = [];

  function executeStrike(side, isFollowUp) {
    const isAtk = side === 'attacker';
    const actor = isAtk ? attacker : defender;
    const target = isAtk ? defender : attacker;
    const metrics = isAtk ? forecast.attacker : forecast.defender;
    const usesLeft = isAtk ? atkUses : defUses;

    if (!metrics.canAttack || usesLeft <= 0) return;

    const didHit = rollHit2RN(metrics.hit, rng);
    const didCrit = didHit && rollCrit1RN(metrics.crit, rng);
    const rawDamage = didHit ? metrics.dmg * (didCrit ? critMultiplierFor(actor) : 1) : 0;

    const targetHpBefore = isAtk ? defHp : atkHp;
    const actualDamage = Math.min(targetHpBefore, rawDamage);
    const targetHpAfter = Math.max(0, targetHpBefore - rawDamage);

    // Classic durability rule: consume 1 use on hit (or always for bows)
    const consumeUse = didHit || actor.weapon?.type === 'bow';
    let weaponBroke = false;
    if (consumeUse && typeof actor.weapon?.uses === 'number') {
      if (isAtk) {
        atkUses = Math.max(0, atkUses - 1);
        weaponBroke = atkUses === 0;
      } else {
        defUses = Math.max(0, defUses - 1);
        weaponBroke = defUses === 0;
      }
    }

    if (isAtk) {
      defHp = targetHpAfter;
    } else {
      atkHp = targetHpAfter;
    }

    events.push({
      side,
      actorId: actor.id,
      targetId: target.id,
      isFollowUp,
      hit: didHit,
      crit: didCrit,
      noDamage: didHit && rawDamage === 0,
      damage: rawDamage,
      actualDamage,
      targetHpBefore,
      targetHpAfter,
      weaponType: actor.weapon?.type || 'sword',
      weaponName: actor.weapon?.name || '',
      weaponUsesAfter: isAtk ? atkUses : defUses,
      weaponBroke,
      targetDefeated: targetHpAfter <= 0
    });
  }

  // 1. Attacker's opening strike
  executeStrike('attacker', false);

  // 2. Defender's counter-attack (if alive and in range)
  if (defHp > 0 && forecast.defender.canCounter) {
    executeStrike('defender', false);
  }

  // 3. Follow-up (追击) for whoever has AS advantage >= 4
  if (atkHp > 0 && defHp > 0) {
    if (forecast.attacker.double) {
      executeStrike('attacker', true);
    } else if (forecast.defender.canCounter && forecast.defender.double) {
      executeStrike('defender', true);
    }
  }

  const result = {
    forecast,
    events,
    finalState: {
      attackerHp: atkHp,
      defenderHp: defHp,
      attackerUses: atkUses,
      defenderUses: defUses,
      attackerDefeated: atkHp <= 0,
      defenderDefeated: defHp <= 0
    }
  };

  if (options.applyState) {
    applyCombatResult(attacker, defender, result);
  }

  return result;
}

/**
 * Commit resolved combat HP and weapon durability to unit instances.
 */
export function applyCombatResult(attacker, defender, result) {
  attacker.hp = result.finalState.attackerHp;
  defender.hp = result.finalState.defenderHp;
  if (attacker.weapon && typeof attacker.weapon.uses === 'number') {
    attacker.weapon.uses = result.finalState.attackerUses;
  }
  if (defender.weapon && typeof defender.weapon.uses === 'number') {
    defender.weapon.uses = result.finalState.defenderUses;
  }
}
