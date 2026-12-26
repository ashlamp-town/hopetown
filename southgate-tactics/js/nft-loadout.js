/**
 * Hope Town / 希望镇 — South Gate tactics: per-NFT data, small backpack & main-game weapons.
 *
 * Each staked character NFT arrives from the main game with its own level, promoted flag,
 * stats (promotion bonus already included), current HP, equipped weapon (+ remaining uses)
 * and its small backpack (used weapons bound to that character).
 *
 * Weapon swaps made here stay inside the tactics session and never change the main game.
 * Durability (remaining uses) lost in tactics battles is reported back on exit
 * (durability-ledger.js) so the same weapon on the same NFT can be repaired in the main town.
 */

import { staffCatalog,lightBook } from '../lib/magic.js?v=light1';
import { PROMOTION_BONUSES } from '../lib/combat.js?v=light1';
import { CLASS_CURVE } from './data/units.js?v=light1';


/** Constitution used by tactics enemies of this class: class base, plus promotion bonus if promoted. */
function classConstitution(classId, promoted) {
  const base = CLASS_CURVE[classId]?.base?.con;
  const baseCon = typeof base === 'number' ? base : 7;
  const promoCon = promoted ? (PROMOTION_BONUSES[classId]?.con || 0) : 0;
  return baseCon + promoCon;
}

/** 名册显示顺序：剑士、弓箭手、重甲兵、骑士、盗贼、战士 (lib/data.js PARTY_ORDER) */
export const NFT_CLASS_ORDER = ['sword', 'archer', 'armor', 'cavalier', 'thief', 'fighter'];

/** lib/data.js CLASSES[].weaponType */
export const CLASS_WEAPON_TYPE = {
  priest: 'staff',
  sword: 'sword',
  thief: 'sword',
  cavalier: 'lance',
  armor: 'lance',
  archer: 'bow',
  fighter: 'axe'
};

/**
 * Main-game weapon catalog (lib/data.js WEAPONS), keyed by the tactics underscore id.
 * maxUses follows lib/data.js weaponMaxUses: explicit uses, else wood 40, copper 25,
 * silver 20, steel 30, else 35. Bows are range 2–2 in tactics, everything else 1–1.
 * effectiveMult 3 = main-game slayer rule (tactics-native weapons keep ×2).
 */
function w(id, zh, en, type, mt, hit, wt, maxUses, extra = {}) {
  const bow = type === 'bow';
  return {
    id,
    mainId: id.replace(/_/g, '-'),
    name: { zh, en },
    type,
    mt,
    hit,
    crit: extra.crit || 0,
    wt,
    minRange: bow ? 2 : 1,
    maxRange: bow ? 2 : 1,
    maxUses,
    promotedOnly: !!extra.promotedOnly,
    effectiveVs: extra.effectiveVs ? extra.effectiveVs.slice() : undefined,
    effectiveMult: extra.effectiveVs ? 3 : undefined,
    fromMainGame: true
  };
}

export const MAIN_GAME_WEAPONS = {
  ...staffCatalog,light_book:lightBook,
  iron_sword: w('iron_sword', '铁剑', 'Iron Sword', 'sword', 5, 90, 5, 35),
  steel_sword: w('steel_sword', '钢剑', 'Steel Sword', 'sword', 8, 80, 8, 30),
  slim_sword: w('slim_sword', '细剑', 'Slim Sword', 'sword', 3, 100, 2, 35),
  iron_lance: w('iron_lance', '铁枪', 'Iron Lance', 'lance', 7, 80, 8, 35),
  steel_lance: w('steel_lance', '钢枪', 'Steel Lance', 'lance', 10, 75, 10, 30),
  long_lance: w('long_lance', '长枪', 'Long Lance', 'lance', 8, 75, 9, 35),
  iron_axe: w('iron_axe', '铁斧', 'Iron Axe', 'axe', 6, 75, 7, 35),
  steel_axe: w('steel_axe', '钢斧', 'Steel Axe', 'axe', 9, 70, 10, 30),
  iron_bow: w('iron_bow', '铁弓', 'Iron Bow', 'bow', 6, 85, 5, 35),
  steel_bow: w('steel_bow', '钢弓', 'Steel Bow', 'bow', 9, 80, 8, 30),
  copper_sword: w('copper_sword', '铜剑', 'Copper Sword', 'sword', 7, 85, 6, 25),
  copper_lance: w('copper_lance', '铜枪', 'Copper Lance', 'lance', 9, 78, 9, 25),
  copper_axe: w('copper_axe', '铜斧', 'Copper Axe', 'axe', 8, 72, 8, 25),
  copper_bow: w('copper_bow', '铜弓', 'Copper Bow', 'bow', 8, 82, 6, 25),
  silver_sword: w('silver_sword', '银剑', 'Silver Sword', 'sword', 13, 80, 8, 20),
  silver_lance: w('silver_lance', '银枪', 'Silver Lance', 'lance', 14, 75, 10, 20),
  silver_axe: w('silver_axe', '银斧', 'Silver Axe', 'axe', 15, 70, 12, 20),
  silver_bow: w('silver_bow', '银弓', 'Silver Bow', 'bow', 13, 75, 6, 20),
  killer_sword: w('killer_sword', '必杀剑', 'Killer Sword', 'sword', 9, 75, 7, 20, { crit: 30, promotedOnly: true }),
  killer_lance: w('killer_lance', '必杀枪', 'Killer Lance', 'lance', 10, 70, 9, 20, { crit: 30, promotedOnly: true }),
  killer_axe: w('killer_axe', '必杀斧', 'Killer Axe', 'axe', 11, 65, 11, 20, { crit: 30, promotedOnly: true }),
  killer_bow: w('killer_bow', '必杀弓', 'Killer Bow', 'bow', 9, 75, 7, 20, { crit: 30, promotedOnly: true }),
  slayer_armor: w('slayer_armor', '破甲剑', 'Armor-Cleaver Sword', 'sword', 8, 80, 11, 18, { effectiveVs: ['armor'] }),
  slayer_sword: w('slayer_sword', '破剑斧', 'Sword-Cleaver Axe', 'axe', 11, 80, 15, 18, { crit: 5, effectiveVs: ['sword'] }),
  slayer_axe: w('slayer_axe', '破斧枪', 'Axe-Cleaver Lance', 'lance', 10, 80, 13, 18, { effectiveVs: ['fighter'] }),
  slayer_lance: w('slayer_lance', '破枪剑', 'Lance-Cleaver Sword', 'sword', 9, 80, 11, 18, { effectiveVs: ['cavalier'] }),
  slayer_armor_lance: w('slayer_armor_lance', '破甲枪', 'Armor-Cleaver Lance', 'lance', 9, 70, 14, 16, { effectiveVs: ['armor'] })
};

/** Accepts main-game ids (iron-sword) and tactics ids (iron_sword). */
const WOOD_TO_IRON = {
  wood_sword: 'iron_sword',
  wood_lance: 'iron_lance',
  wood_axe: 'iron_axe',
  wood_bow: 'iron_bow'
};

export function toTacticsWeaponId(id) {
  if (typeof id !== 'string') return null;
  const s = id.trim().toLowerCase().replace(/-/g, '_');
  if (!s) return null;
  return WOOD_TO_IRON[s] || s;
}

export function mainGameWeapon(id) {
  const key = toTacticsWeaponId(id);
  return key && MAIN_GAME_WEAPONS[key] ? MAIN_GAME_WEAPONS[key] : null;
}

function finiteNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

function clampUses(uses, maxUses) {
  const n = finiteNumber(uses);
  if (n == null) return maxUses;
  return Math.max(0, Math.min(maxUses, Math.floor(n)));
}

/** Build a tactics weapon instance carrying main-game numbers and this NFT's remaining uses. */
export function makeMainGameWeaponInstance(id, uses) {
  const base = mainGameWeapon(id);
  if (!base) return null;
  const inst = { ...base, name: { ...base.name } };
  if (Array.isArray(base.effectiveVs)) inst.effectiveVs = base.effectiveVs.slice();
  inst.uses = clampUses(uses, base.maxUses);
  return inst;
}

/** Same rule as canUseWeapon in lib/game.js: class weapon type, killer weapons only if promoted. */
export function nftCanUseWeapon(classKey, promoted, weaponId) {
  const base = mainGameWeapon(weaponId);
  const type = CLASS_WEAPON_TYPE[classKey];
  if(base?.type==="light")return classKey==="priest" && !!promoted;
  if (!base || !type || base.type !== type) return false;
  if (base.promotedOnly && !promoted) return false;
  return true;
}

/**
 * Loadout entries for one NFT: its equipped weapon first, then its small backpack.
 * Keys are stable within the tactics session ('equipped', 'pack-0', ...).
 */
export function buildLoadout(nft) {
  const entries = [];
  if (!nft) return entries;
  const eq = mainGameWeapon(nft.weaponId);
  if (eq) {
    const equippedEntry = {
      key: 'equipped',
      id: eq.id,
      uses: clampUses(nft.weaponUses, eq.maxUses),
      maxUses: eq.maxUses,
      source: 'equipped'
    };
    if (nft.equippedRowId != null && nft.equippedRowId !== '') equippedEntry.rowId = nft.equippedRowId;
    entries.push(equippedEntry);
  }
  const pack = Array.isArray(nft.pack) ? nft.pack : [];
  pack.forEach((row, i) => {
    const base = row && mainGameWeapon(row.id);
    if (!base) return;
    const packEntry = {
      key: `pack-${i}`,
      id: base.id,
      uses: clampUses(row.uses, base.maxUses),
      maxUses: base.maxUses,
      source: 'pack',
      packIndex: Number.isInteger(row.packIndex) && row.packIndex >= 0 ? row.packIndex : i
    };
    if (row.rowId != null && row.rowId !== '') packEntry.rowId = row.rowId;
    entries.push(packEntry);
  });
  return entries;
}

/** Equipped weapon of the NFT, or null (unequipped) — never a template weapon. */
export function nftEquippedEntry(nft) {
  const loadout = buildLoadout(nft);
  return loadout.find(e => e.source === 'equipped') || null;
}

export function nftPackEntries(nft) {
  return buildLoadout(nft).filter(e => e.source === 'pack');
}

export function isNftDowned(nft) {
  const hp = finiteNumber(nft && nft.hp);
  return hp != null && hp <= 0;
}

/** Deploy rules: downed NFTs never; promoted-only maps need the NFT's own promoted flag. */
export function nftDeployBlock(nft, mapDef) {
  if (!nft) return 'missing';
  if (isNftDowned(nft)) return 'downed';
  if (nft.hungry === true) return 'hungry';
  if (mapDef && mapDef.requiresPromoted && !nft.promoted) return 'unpromoted';
  return null;
}

/** Group roster into the six class columns (all columns present, even empty). */
export function groupRosterByClass(roster) {
  const cols = ((roster||[]).some(n=>n.classKey==="priest") ? [...NFT_CLASS_ORDER,"priest"] : NFT_CLASS_ORDER).map(classKey => ({ classKey, nfts: [] }));
  (roster || []).forEach(nft => {
    const col = cols.find(c => c.classKey === nft.classKey);
    if (col) col.nfts.push(nft);
  });
  return cols;
}

/**
 * Apply the NFT's own data to a tactics player unit created from the class portrait template.
 * Stats/level/HP/weapon come from the NFT; template only supplies art, move type and lore-free bits.
 */
export function applyNftToUnit(unit, nft, chosenKey) {
  if (!unit || !nft) return unit;
  const num = (v, fallback) => {
    const n = finiteNumber(v);
    return n == null ? fallback : n;
  };
  unit.nftTokenId = nft.tokenId;
  unit.nftSourced = true;
  unit.promoted = !!nft.promoted;
  // Main-game promotion bonuses are already inside the stored stats: never add tactics ones.
  unit.promotionBakedIn = true;

  const level = num(nft.level, null);
  if (level != null) unit.level = Math.max(1, Math.floor(level));

  const maxHp = Math.max(1, Math.floor(num(nft.maxHp, unit.maxHp)));
  unit.maxHp = maxHp;
  const hp = num(nft.hp, null);
  unit.hp = hp != null && hp > 0 ? Math.min(maxHp, Math.floor(hp)) : maxHp;

  unit.stats = {
    str: num(nft.str, unit.stats?.str || 0),
    skl: num(nft.skill, unit.stats?.skl || 0),
    spd: num(nft.spd, unit.stats?.spd || 0),
    lck: num(nft.luck, unit.stats?.lck || 0),
    mag: num(nft.mag, undefined), res: num(nft.res, undefined),
    def: num(nft.def, unit.stats?.def || 0),
    // Same constitution as enemies of this class (CLASS_CURVE base + promotion con).
    con: classConstitution(nft.classKey || nft.classId || unit.classId, !!nft.promoted)
  };

  unit.nftLoadout = buildLoadout(nft);
  unit.nftLoadout.forEach(e => {
    // What the NFT already has equipped in the main game stays usable; pack weapons follow canUseWeapon.
    e.usable = e.source === 'equipped' || nftCanUseWeapon(nft.classKey, !!nft.promoted, e.id);
  });
  const equipped = unit.nftLoadout.find(e => e.source === 'equipped');
  let active = null;
  if (chosenKey) active = unit.nftLoadout.find(e => e.key === chosenKey && e.usable) || null;
  if (!active) active = equipped || null;
  unit.nftActiveKey = active ? active.key : null;
  unit.weapon = active ? makeMainGameWeaponInstance(active.id, active.uses) : null;
  return unit;
}

/** Keep the battle weapon's durability in sync with its loadout entry. */
export function syncActiveLoadoutUses(unit) {
  if (!unit || !unit.nftSourced || !Array.isArray(unit.nftLoadout) || !unit.weapon) return;
  const entry = unit.nftLoadout.find(e => e.key === unit.nftActiveKey);
  if (entry && typeof unit.weapon.uses === 'number') entry.uses = unit.weapon.uses;
}

/**
 * Equip a loadout entry (equipped weapon or a small-backpack weapon) for this tactics battle.
 * Does not remove anything from the small backpack and does not touch the main game.
 */
export function equipLoadoutEntry(unit, key) {
  if (!unit || !unit.nftSourced || !Array.isArray(unit.nftLoadout)) return false;
  const entry = unit.nftLoadout.find(e => e.key === key);
  if (!entry || !entry.usable) return false;
  syncActiveLoadoutUses(unit);
  unit.nftActiveKey = entry.key;
  unit.weapon = makeMainGameWeaponInstance(entry.id, entry.uses);
  return true;
}
