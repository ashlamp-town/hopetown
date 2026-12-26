// South Gate PvE only. Do not mutate either catalog or the ranked arena rules.
import { createUnitInstance, WEAPONS } from './data/units.js?v=light1';
import {
  applyNftToUnit, equipLoadoutEntry, makeMainGameWeaponInstance
} from './nft-loadout.js?v=light1';
import { PROMOTION_BONUSES, critMultiplierFor } from '../lib/combat.js?v=light1';
import { rng as seedRng, mixSeed as seedMix } from '../lib/seed-rng.js?v=light1';

// Use town stats and durability for shared gear, with the tactics critical rate.
// Keep enemy-only weapons (e.g. daggers) and their traits intact.
function southWeapon(weapon, id = weapon?.id, uses = weapon?.uses) {
  if (!weapon) return null;
  const shared = makeMainGameWeaponInstance(id, uses);
  if (!shared) return weapon;
  shared.crit = WEAPONS[shared.id]?.crit ?? shared.crit;
  return shared;
}

/**
 * Enemy weapons are never random. The stage 3 boss m3_boss always uses its template
 * weaponId (copper_lance), in formal campaigns and in local play alike.
 * Kept as a no-op so callers and the server replay stay in sync.
 * Keep in sync with ashlamp-server src/southgate-pve.js.
 */
export function seededEnemyWeaponId(seed, spec, template) {
  return null;
}

export function seededEnemySpec(spec, template, seed) {
  const weaponId = seededEnemyWeaponId(seed, spec, template);
  return weaponId ? { ...spec, weaponId } : spec;
}

export function createSouthEnemy(spec, template, fallbackLevel) {
  const unit = createUnitInstance(spec.id, template, {
    ...spec, faction: 'enemy', level: spec.level ?? fallbackLevel
  });
  // Explicit ids can also be town-only equipment.
  unit.weapon = southWeapon(unit.weapon, spec.weaponId || unit.weapon.id, null);
  return unit;
}

export function createSouthHero(id, template, config, nft, chosenKey) {
  const unit = createUnitInstance(id, template, { ...config, faction: 'player' });
  // Stats from town already contain promotion growth. Grant only the passive,
  // separately from those stats, and never infer a promotion from level alone.
  const innateCrit = unit.traitBonus?.critBonus ?? 0;
  applyNftToUnit(unit, nft, chosenKey);
  unit.weapon = southWeapon(unit.weapon);
  if (unit.promoted && unit.classId === 'sword') {
    unit.traitBonus = { ...unit.traitBonus, critBonus: innateCrit + PROMOTION_BONUSES.sword.critBonus };
  }
  // The combat resolver already awards promoted thieves x5, including counters.
  return unit;
}

export function equipSouthWeapon(unit, key) {
  if (!equipLoadoutEntry(unit, key)) return false;
  unit.weapon = southWeapon(unit.weapon);
  return true;
}

export function promotionName(classId, promoted, lang) {
  if (!promoted) return '';
  if (classId === 'sword') return lang === 'zh' ? '剑圣' : 'Swordmaster';
  if (classId === 'thief') return lang === 'zh' ? '刺客' : 'Assassin';
  return '';
}

export function promotionLabel(classId, promoted, lang) {
  const name = promotionName(classId, promoted, lang);
  if (!name) return '';
  const zh = lang === 'zh';
  return name + (classId === 'sword'
    ? (zh ? ' · 暴击率 +' : ' · Crit +') + PROMOTION_BONUSES.sword.critBonus + '%'
    : (zh ? ' · 暴击伤害 ×' : ' · Crit damage ×') + critMultiplierFor({classId, promoted}));
}

export function forecastCrit(unit, side) {
  return side.canAttack ? side.crit + '% · ×' + critMultiplierFor(unit) : '--';
}

