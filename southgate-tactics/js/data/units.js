/**
 * Hope Town / 希望镇 — Heroes, Live-Aligned Weapons, Lv.1–40 Stat Curve & Human Enemy Factions
 *
 * Calibrated directly to the main game's Lv.1–20 + Promoted Lv.21–40 growth curves,
 * Iron / Copper / Steel / Silver / Killer / Slayer weapons, and all 5 human enemy factions.
 */

import { PROMOTION_BONUSES } from '../../lib/combat.js?v=light1';

import {staffCatalog,lightBook} from '../../lib/magic.js?v=light1';
export const CLASS_MOVE = {
  priest: {mov:5,moveType:'infantry'},
  cavalier: { mov: 7, moveType: 'cavalry' },
  sword:    { mov: 6, moveType: 'infantry' },
  thief:    { mov: 6, moveType: 'infantry' },
  archer:   { mov: 5, moveType: 'infantry' },
  fighter:  { mov: 5, moveType: 'infantry' },
  armor:    { mov: 4, moveType: 'armor' }
};

/**
 * Main-game exact class bases & per-level growth percentages (Lv.1..40 curve).
 */
export const CLASS_CURVE = {
  priest: {base:{maxHp:16,str:0,skl:5,spd:5,lck:7,def:1,con:5},growth:{maxHp:60,str:0,skl:45,spd:40,lck:60,def:20}},
  sword:    { base: { maxHp: 18, str: 5, skl: 7, spd: 8, lck: 5, def: 3, con: 7  }, growth: { maxHp: 70, str: 40, skl: 60, spd: 60, lck: 55, def: 20 } },
  archer:   { base: { maxHp: 18, str: 5, skl: 6, spd: 5, lck: 4, def: 4, con: 6  }, growth: { maxHp: 75, str: 50, skl: 50, spd: 40, lck: 40, def: 20 } },
  armor:    { base: { maxHp: 22, str: 6, skl: 3, spd: 2, lck: 2, def: 9, con: 11 }, growth: { maxHp: 90, str: 40, skl: 30, spd: 30, lck: 35, def: 55 } },
  cavalier: { base: { maxHp: 20, str: 6, skl: 4, spd: 5, lck: 4, def: 5, con: 9  }, growth: { maxHp: 80, str: 60, skl: 35, spd: 40, lck: 35, def: 20 } },
  thief:    { base: { maxHp: 17, str: 4, skl: 6, spd: 9, lck: 6, def: 2, con: 6  }, growth: { maxHp: 75, str: 34, skl: 45, spd: 70, lck: 50, def: 25 } },
  fighter:  { base: { maxHp: 23, str: 7, skl: 4, spd: 5, lck: 4, def: 4, con: 11 }, growth: { maxHp: 88, str: 60, skl: 35, spd: 38, lck: 35, def: 25 } }
};

export const WEAPONS = {
  ...staffCatalog,light_book:lightBook,
  // Iron Tier (Lv.1–10)
  iron_sword:   { id: 'iron_sword',   name: { zh: '铁剑', en: 'Iron Sword' },     type: 'sword',  mt: 5,  hit: 90, crit: 5,  wt: 5,  minRange: 1, maxRange: 1, maxUses: 40 },
  sun_blade:    { id: 'sun_blade',    name: { zh: '太阳纹铁剑', en: 'Sun Blade' }, type: 'sword',  mt: 6,  hit: 92, crit: 8,  wt: 5,  minRange: 1, maxRange: 1, maxUses: 40 },
  iron_lance:   { id: 'iron_lance',   name: { zh: '铁枪', en: 'Iron Lance' },     type: 'lance',  mt: 7,  hit: 82, crit: 0,  wt: 8,  minRange: 1, maxRange: 1, maxUses: 40 },
  iron_axe:     { id: 'iron_axe',     name: { zh: '铁斧', en: 'Iron Axe' },       type: 'axe',    mt: 7,  hit: 75, crit: 5,  wt: 8,  minRange: 1, maxRange: 1, maxUses: 36 },
  iron_bow:     { id: 'iron_bow',     name: { zh: '铁弓', en: 'Iron Bow' },       type: 'bow',    mt: 6,  hit: 85, crit: 5,  wt: 5,  minRange: 2, maxRange: 2, maxUses: 36 },
  twin_daggers: { id: 'twin_daggers', name: { zh: '铁双匕', en: 'Iron Daggers' }, type: 'dagger', mt: 5,  hit: 95, crit: 12, wt: 3,  minRange: 1, maxRange: 1, maxUses: 42 },

  // Copper Tier (Lv.8–15)
  copper_sword: { id: 'copper_sword', name: { zh: '铜剑', en: 'Copper Sword' },   type: 'sword',  mt: 7,  hit: 86, crit: 5,  wt: 6,  minRange: 1, maxRange: 1, maxUses: 38 },
  copper_lance: { id: 'copper_lance', name: { zh: '铜枪', en: 'Copper Lance' },   type: 'lance',  mt: 9,  hit: 78, crit: 0,  wt: 9,  minRange: 1, maxRange: 1, maxUses: 38 },
  copper_axe:   { id: 'copper_axe',   name: { zh: '铜斧', en: 'Copper Axe' },     type: 'axe',    mt: 9,  hit: 74, crit: 5,  wt: 9,  minRange: 1, maxRange: 1, maxUses: 34 },
  copper_bow:   { id: 'copper_bow',   name: { zh: '铜弓', en: 'Copper Bow' },     type: 'bow',    mt: 8,  hit: 83, crit: 8,  wt: 6,  minRange: 2, maxRange: 2, maxUses: 34 },
  copper_dagger:{ id: 'copper_dagger',name: { zh: '铜双匕', en: 'Copper Daggers' }, type: 'dagger', mt: 6, hit: 94, crit: 14, wt: 3, minRange: 1, maxRange: 1, maxUses: 38 },
  bounty_dagger:{ id: 'bounty_dagger',name: { zh: '淬刃短匕', en: 'Hunter Dagger' }, type: 'dagger', mt: 7, hit: 92, crit: 15, wt: 4, minRange: 1, maxRange: 1, maxUses: 36 },

  // Steel Tier (Lv.15–25)
  steel_sword:  { id: 'steel_sword',  name: { zh: '钢剑', en: 'Steel Sword' },    type: 'sword',  mt: 8,  hit: 82, crit: 5,  wt: 8,  minRange: 1, maxRange: 1, maxUses: 32 },
  steel_lance:  { id: 'steel_lance',  name: { zh: '钢枪', en: 'Steel Lance' },    type: 'lance',  mt: 10, hit: 76, crit: 0,  wt: 10, minRange: 1, maxRange: 1, maxUses: 32 },
  steel_axe:    { id: 'steel_axe',    name: { zh: '钢斧', en: 'Steel Axe' },      type: 'axe',    mt: 11, hit: 72, crit: 5,  wt: 11, minRange: 1, maxRange: 1, maxUses: 30 },
  steel_bow:    { id: 'steel_bow',    name: { zh: '钢弓', en: 'Steel Bow' },      type: 'bow',    mt: 9,  hit: 80, crit: 8,  wt: 8,  minRange: 2, maxRange: 2, maxUses: 30 },
  steel_dagger: { id: 'steel_dagger', name: { zh: '精钢双匕', en: 'Steel Daggers' }, type: 'dagger', mt: 8, hit: 92, crit: 18, wt: 4, minRange: 1, maxRange: 1, maxUses: 34 },

  // Silver Tier (Lv.25–40)
  silver_sword: { id: 'silver_sword', name: { zh: '银剑', en: 'Silver Sword' },   type: 'sword',  mt: 12, hit: 82, crit: 8,  wt: 7,  minRange: 1, maxRange: 1, maxUses: 26 },
  silver_lance: { id: 'silver_lance', name: { zh: '银枪', en: 'Silver Lance' },   type: 'lance',  mt: 13, hit: 76, crit: 5,  wt: 9,  minRange: 1, maxRange: 1, maxUses: 26 },
  silver_axe:   { id: 'silver_axe',   name: { zh: '银斧', en: 'Silver Axe' },     type: 'axe',    mt: 14, hit: 72, crit: 5,  wt: 11, minRange: 1, maxRange: 1, maxUses: 24 },
  silver_bow:   { id: 'silver_bow',   name: { zh: '银弓', en: 'Silver Bow' },     type: 'bow',    mt: 13, hit: 78, crit: 10, wt: 6,  minRange: 2, maxRange: 2, maxUses: 24 },
  shadow_blade: { id: 'shadow_blade', name: { zh: '暗锋银刀', en: 'Silver Edge' }, type: 'sword',  mt: 11, hit: 90, crit: 15, wt: 5,  minRange: 1, maxRange: 1, maxUses: 28 },
  silver_dagger:{ id: 'silver_dagger',name: { zh: '银纹双匕', en: 'Silver Daggers' }, type: 'dagger', mt: 11, hit: 94, crit: 20, wt: 4, minRange: 1, maxRange: 1, maxUses: 28 },

  // Killer Tier (Endgame Lv.30–40 — 30% Crit!)
  killer_sword: { id: 'killer_sword', name: { zh: '必杀剑', en: 'Killer Sword' }, type: 'sword',  mt: 9,  hit: 80, crit: 30, wt: 7,  minRange: 1, maxRange: 1, maxUses: 22 },
  killer_lance: { id: 'killer_lance', name: { zh: '必杀枪', en: 'Killer Lance' }, type: 'lance',  mt: 10, hit: 74, crit: 30, wt: 9,  minRange: 1, maxRange: 1, maxUses: 22 },
  killer_axe:   { id: 'killer_axe',   name: { zh: '必杀斧', en: 'Killer Axe' },   type: 'axe',    mt: 11, hit: 70, crit: 30, wt: 11, minRange: 1, maxRange: 1, maxUses: 22 },
  killer_bow:   { id: 'killer_bow',   name: { zh: '必杀弓', en: 'Killer Bow' },   type: 'bow',    mt: 9,  hit: 78, crit: 30, wt: 7,  minRange: 2, maxRange: 2, maxUses: 22 },
  killer_dagger:{ id: 'killer_dagger',name: { zh: '必杀双匕', en: 'Killer Daggers' }, type: 'dagger', mt: 8, hit: 90, crit: 30, wt: 4, minRange: 1, maxRange: 1, maxUses: 24 },

  // Slayer / Special-Effect Tier (2x Weapon Might vs target class!)
  slayer_armor:       { id: 'slayer_armor',       name: { zh: '破甲剑', en: 'Armorslayer' },  type: 'sword', mt: 8,  hit: 82, crit: 0, wt: 10, minRange: 1, maxRange: 1, maxUses: 20, effectiveVs: ['armor'] },
  slayer_armor_lance: { id: 'slayer_armor_lance', name: { zh: '破甲枪', en: 'Heavy Spear' },  type: 'lance', mt: 9,  hit: 74, crit: 0, wt: 12, minRange: 1, maxRange: 1, maxUses: 20, effectiveVs: ['armor'] },
  slayer_lance:       { id: 'slayer_lance',       name: { zh: '破枪剑', en: 'Horseslayer' },  type: 'sword', mt: 9,  hit: 82, crit: 0, wt: 10, minRange: 1, maxRange: 1, maxUses: 20, effectiveVs: ['cavalier'] },
  slayer_sword:       { id: 'slayer_sword',       name: { zh: '破剑斧', en: 'Swordreaver' },  type: 'axe',   mt: 11, hit: 80, crit: 5, wt: 13, minRange: 1, maxRange: 1, maxUses: 20, effectiveVs: ['sword'] },
  slayer_axe:         { id: 'slayer_axe',         name: { zh: '破斧枪', en: 'Axereaver' },    type: 'lance', mt: 10, hit: 80, crit: 0, wt: 11, minRange: 1, maxRange: 1, maxUses: 20, effectiveVs: ['fighter'] }
};

export function normalizeWeaponId(rawId) {
  if (!rawId || typeof rawId !== 'string') return null;
  const key = rawId.trim().toLowerCase().replace(/-/g, '_');
  return WEAPONS[key] ? key : null;
}

export function defaultWeaponForClassAndLevel(classId, level) {
  const tier = level >= 35 ? 'killer_or_silver' : level >= 25 ? 'silver' : level >= 15 ? 'steel' : level >= 10 ? 'copper' : 'iron';
  if (classId === 'sword') {
    if (tier === 'killer_or_silver') return 'silver_sword';
    if (tier === 'silver') return 'silver_sword';
    if (tier === 'steel') return 'steel_sword';
    if (tier === 'copper') return 'copper_sword';
    return 'sun_blade';
  }
  if (classId === 'archer') {
    if (tier === 'killer_or_silver' || tier === 'silver') return 'silver_bow';
    if (tier === 'steel') return 'steel_bow';
    if (tier === 'copper') return 'copper_bow';
    return 'iron_bow';
  }
  if (classId === 'armor' || classId === 'cavalier') {
    if (tier === 'killer_or_silver' || tier === 'silver') return 'silver_lance';
    if (tier === 'steel') return 'steel_lance';
    if (tier === 'copper') return 'copper_lance';
    return 'iron_lance';
  }
  if (classId === 'thief') {
    if (tier === 'killer_or_silver' || tier === 'silver') return 'silver_dagger';
    if (tier === 'steel') return 'steel_dagger';
    if (tier === 'copper') return 'bounty_dagger';
    return 'twin_daggers';
  }
  // fighter
  if (tier === 'killer_or_silver' || tier === 'silver') return 'silver_axe';
  if (tier === 'steel') return 'steel_axe';
  if (tier === 'copper') return 'copper_axe';
  return 'iron_axe';
}

export const HERO_ORDER = ['leo', 'sylvie', 'marta', 'theodore', 'nicole', 'barton'];

export const CLASS_WEAPON_POOL = {
  sword:    ['sun_blade', 'iron_sword', 'copper_sword', 'steel_sword', 'silver_sword', 'shadow_blade', 'killer_sword', 'slayer_armor', 'slayer_lance'],
  archer:   ['iron_bow', 'copper_bow', 'steel_bow', 'silver_bow', 'killer_bow'],
  armor:    ['iron_lance', 'copper_lance', 'steel_lance', 'silver_lance', 'killer_lance', 'slayer_armor_lance', 'slayer_axe'],
  cavalier: ['iron_lance', 'copper_lance', 'steel_lance', 'silver_lance', 'killer_lance', 'slayer_armor_lance', 'slayer_axe'],
  thief:    ['twin_daggers', 'bounty_dagger', 'steel_dagger', 'silver_dagger', 'killer_dagger'],
  fighter:  ['iron_axe', 'copper_axe', 'steel_axe', 'silver_axe', 'killer_axe', 'slayer_sword']
};

export function getWeaponsForClass(classId) {
  const ids = CLASS_WEAPON_POOL[classId] || ['iron_sword'];
  return ids.map(id => WEAPONS[id]).filter(Boolean);
}

export function presetWeaponForClass(classId, preset, level) {
  if (preset === 'killer') {
    if (classId === 'sword') return 'killer_sword';
    if (classId === 'archer') return 'killer_bow';
    if (classId === 'armor' || classId === 'cavalier') return 'killer_lance';
    if (classId === 'thief') return 'killer_dagger';
    return 'killer_axe';
  }
  if (preset === 'slayer') {
    if (classId === 'sword') return 'slayer_armor';
    if (classId === 'armor') return 'slayer_armor_lance';
    if (classId === 'cavalier') return 'slayer_axe';
    if (classId === 'fighter') return 'slayer_sword';
    return defaultWeaponForClassAndLevel(classId, Math.max(level, 25));
  }
  return defaultWeaponForClassAndLevel(classId, level);
}

export function cloneWeapon(weaponId) {
  const key = normalizeWeaponId(weaponId) || 'iron_sword';
  const base = WEAPONS[key] || WEAPONS.iron_sword;
  return { ...base, uses: base.maxUses };
}

/**
 * Deterministic expected stats for a class at effective level 1..40.
 * - Levels 1..20: base + (lv-1) * growth%
 * - Levels 21..40: includes PROMOTION_BONUSES (applied on promotion at 20+) + remaining levels!
 * - `powerScale` lets enemies stay slightly softer than equal-level players while bosses stand taller.
 */
export function computeClassStatsAtLevel(classId, level, { includePromoAt20 = true, powerScale = 1.0 } = {}) {
  const lv = Math.max(1, Math.min(40, Math.round(level || 1)));
  const curve = CLASS_CURVE[classId] || CLASS_CURVE.sword;
  const gSteps = lv - 1;
  const promo = (includePromoAt20 && lv >= 21) ? (PROMOTION_BONUSES[classId] || {}) : {};

  const scaleVal = (baseVal, growthPct, promoAdd) => {
    const raw = baseVal + (gSteps * growthPct) / 100 + (promoAdd || 0);
    return Math.max(1, Math.round(raw * powerScale));
  };

  return {
    level: lv,
    promoted: includePromoAt20 && lv >= 21,
    maxHp: scaleVal(curve.base.maxHp, curve.growth.maxHp, promo.maxHp),
    stats: {
      str: scaleVal(curve.base.str, curve.growth.str, promo.str),
      skl: scaleVal(curve.base.skl, curve.growth.skl, promo.skl),
      spd: scaleVal(curve.base.spd, curve.growth.spd, promo.spd),
      lck: scaleVal(curve.base.lck, curve.growth.lck, 0),
      def: scaleVal(curve.base.def, curve.growth.def, promo.def),
      con: curve.base.con + (promo.con || 0)
    }
  };
}

const cleric = {
  classId:'priest', name:{zh:'牧师',en:'Priest'},weaponId:'wood_staff',
  portrait:'../assets/units/mug-priest.webp',battleSpriteClass:'priest',
  battleSpriteSrc:'../assets/units/stand-priest-r.webp',
  mapSprites:['../assets/map/units/priest-0.webp','../assets/map/units/priest-1.webp']
};
export const HERO_TEMPLATES = {
  chaplain: {...cleric,templateId:'chaplain',isHero:true,accent:'#64c89d'},
  leo: {
    templateId: 'leo',
    isHero: true,
    name: { zh: '里奥·沃恩', en: 'Leo Vaughn' },
    classId: 'sword',
    accent: '#f09438',
    portrait: '../assets/units/mug-sword.webp',
    battleSpriteClass: 'sword',
    mapSprites: ['../assets/map/units/sword-0.webp', '../assets/map/units/sword-1.webp'],
    level: 3,
    weaponId: 'sun_blade',
    carriedItem: {
      zh: '焦边金黄太阳旗腰布、星芒铜坠。知道王储还活着。',
      en: 'Singed golden sun-banner sash & starburst bronze pendant. Knows the crown prince lives.'
    },
    goal: {
      zh: '引开追兵，护住藏起来的王储。铜坠要和妮可的黄铜钥匙合在一起，才能打开王城暗阁里的总账密匣。',
      en: 'Draw pursuers away to protect the hidden prince. His pendant pairs with Nicole’s key to unlock the vault ledger.'
    }
  },
  sylvie: {
    templateId: 'sylvie',
    isHero: true,
    name: { zh: '希尔薇·卡伦', en: 'Sylvie Cullen' },
    classId: 'archer',
    accent: '#d8e4f2',
    portrait: '../assets/units/mug-archer.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['../assets/map/units/archer-0.webp', '../assets/map/units/archer-1.webp'],
    level: 3,
    weaponId: 'iron_bow',
    carriedItem: {
      zh: '白木长弓、箭筒夹层里的半页染血北疆拨款清单。',
      en: 'Whitewood longbow & half a bloodstained northern treasury ledger hidden in her quiver.'
    },
    goal: {
      zh: '把兰德尔拿命换来的半页账带出去。另一半总账在暗阁。',
      en: 'Carry out the half-ledger Randall died to secure. The other half lies in the capital vault.'
    }
  },
  marta: {
    templateId: 'marta',
    isHero: true,
    name: { zh: '玛尔塔·格雷', en: 'Marta Grey' },
    classId: 'armor',
    accent: '#d44b79',
    portrait: '../assets/units/mug-armor.webp',
    battleSpriteClass: 'armor',
    mapSprites: ['../assets/map/units/armor-0.webp', '../assets/map/units/armor-1.webp'],
    level: 3,
    weaponId: 'iron_lance',
    carriedItem: {
      zh: '左胸被凿穿的象牙白板甲、满痕蓝白十字盾。知道真金箱被亲卫说要藏进城西旧仓。',
      en: 'Pierced ivory plate armor & scarred blue-white cross shield. Overheard the guards moving the real gold.'
    },
    goal: {
      zh: '护住平民。破甲入镇后补铆铁片。',
      en: 'Shield fleeing civilians and rivet iron patches over her pierced breastplate upon reaching town.'
    }
  },
  theodore: {
    templateId: 'theodore',
    isHero: true,
    name: { zh: '西奥多·维兰', en: 'Theodore Velan' },
    classId: 'cavalier',
    accent: '#9b6be0',
    portrait: '../assets/units/mug-cavalier.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['../assets/map/units/cavalier-0.webp', '../assets/map/units/cavalier-1.webp'],
    level: 3,
    weaponId: 'iron_lance',
    carriedItem: {
      zh: '爱马「夜燕」的断皮马缰。记得假箱底的「双蛇暗印」，那是维克托私库的烙印。',
      en: 'Broken leather reins of Nightswallow. Remembers the Twin-Serpent mark of Duke Victor’s vault.'
    },
    goal: {
      zh: '查清自己被当成运火油内鬼的事。',
      en: 'Clear his name after being framed as the mole who smuggled lamp oil.'
    }
  },
  nicole: {
    templateId: 'nicole',
    isHero: true,
    name: { zh: '妮可·帕克', en: 'Nicole Park' },
    classId: 'thief',
    accent: '#c84b4b',
    portrait: '../assets/units/mug-thief.webp',
    battleSpriteClass: 'thief',
    mapSprites: ['../assets/map/units/thief-0.webp', '../assets/map/units/thief-1.webp'],
    level: 3,
    weaponId: 'twin_daggers',
    carriedItem: {
      zh: '柄端刻着半边星轮暗纹的黄铜钥匙。',
      en: 'A brass key etched with half a star-wheel sigil along its bow.'
    },
    goal: {
      zh: '查清谁花钱买她进秘库当替死鬼。钥匙是合璧秘钥的一半。',
      en: 'Find out who hired her to take the fall in the vault. The key is half of the twin cipher.'
    }
  },
  barton: {
    templateId: 'barton',
    isHero: true,
    name: { zh: '巴顿·铁松', en: 'Barton Ironpine' },
    classId: 'fighter',
    accent: '#76a05b',
    portrait: '../assets/units/mug-fighter.webp',
    battleSpriteClass: 'fighter',
    mapSprites: ['../assets/map/units/fighter-0.webp', '../assets/map/units/fighter-1.webp'],
    level: 3,
    weaponId: 'iron_axe',
    carriedItem: {
      zh: '大腿刀口外的两块裤腿方形补丁、重型伐木斧。认得暗卫的「断风步」。',
      en: 'Square-patched trousers over a thigh scar & heavy felling axe. Recognizes the Wind-Sever Step.'
    },
    goal: {
      zh: '小徒弟小石头在死牢，秋后问斩。要赶在秋决前回去。',
      en: 'Return before the autumn execution to save his young apprentice Little Stone from death row.'
    }
  }
};

export const ENEMY_TEMPLATES = {
  field_priest:{...cleric, name:{zh:'随军牧师',en:'Field Priest'},factionKey:'factionKingdom',factionColor:'#cb3549'},
  field_bishop:{...cleric, name:{zh:'亲卫主教',en:'Guard Bishop'},factionKey:'factionRegent',factionColor:'#962848'},
  // ===== 山贼 (Bandits — Maps 1–3) =====
  bandit_axe: {
    name: { zh: '山贼斧手', en: 'Bandit Axeman' },
    factionKey: 'factionBandit', factionColor: '#c94a38', classId: 'fighter',
    portrait: '../assets/units/portraits/bandit-axe.png',
    battleSpriteClass: 'fighter',
    battleSpriteSrc: '../assets/units/enemies/stand-bandit-axe-r.png',
    mapSprites: ['../assets/map/enemies/bandit-axe-0.png', '../assets/map/enemies/bandit-axe-1.png'],
    factionTint: null, weaponId: 'iron_axe'
  },
  bandit_sword: {
    name: { zh: '山贼剑士', en: 'Bandit Bladesman' },
    factionKey: 'factionBandit', factionColor: '#c94a38', classId: 'sword',
    portrait: '../assets/units/portraits/bandit-sword.png',
    battleSpriteClass: 'sword',
    battleSpriteSrc: '../assets/units/enemies/stand-bandit-sword-r.png',
    mapSprites: ['../assets/map/enemies/bandit-sword-0.png', '../assets/map/enemies/bandit-sword-1.png'],
    factionTint: null, weaponId: 'iron_sword'
  },
  bandit_bow: {
    name: { zh: '山贼弓手', en: 'Bandit Archer' },
    factionKey: 'factionBandit', factionColor: '#c94a38', classId: 'archer',
    portrait: '../assets/units/portraits/bandit-bow.png',
    battleSpriteClass: 'archer',
    battleSpriteSrc: '../assets/units/enemies/stand-bandit-bow-r.png',
    mapSprites: ['../assets/map/enemies/bandit-bow-0.png', '../assets/map/enemies/bandit-bow-1.png'],
    factionTint: null, weaponId: 'iron_bow'
  },
  bandit_scout_boss: {
    name: { zh: '山贼哨长·雷克', en: 'Bandit Lookout Reck' },
    factionKey: 'factionBandit', factionColor: '#d93829', classId: 'fighter', isBoss: true,
    portrait: '../assets/units/portraits/bandit-axe.png',
    battleSpriteClass: 'fighter',
    battleSpriteSrc: '../assets/units/enemies/stand-bandit-axe-r.png',
    mapSprites: ['../assets/map/enemies/bandit-axe-0.png', '../assets/map/enemies/bandit-axe-1.png'],
    factionTint: null, weaponId: 'iron_axe'
  },
  bandit_boss: {
    name: { zh: '林道匪首·巴克', en: 'Bandit Boss Buck' },
    factionKey: 'factionBandit', factionColor: '#d93829', classId: 'fighter', isBoss: true,
    portrait: '../assets/units/portraits/bandit-axe.png',
    battleSpriteClass: 'fighter',
    battleSpriteSrc: '../assets/units/enemies/stand-bandit-axe-r.png',
    mapSprites: ['../assets/map/enemies/bandit-axe-0.png', '../assets/map/enemies/bandit-axe-1.png'],
    factionTint: null, weaponId: 'copper_axe'
  },
  bandit_knight_boss: {
    name: { zh: '石门匪首·铁骑', en: 'Stonegate Iron Rider' },
    factionKey: 'factionBandit', factionColor: '#d93829', classId: 'cavalier', isBoss: true,
    portrait: '../assets/units/portraits/bandit-cav.png',
    battleSpriteClass: 'cavalier',
    battleSpriteSrc: '../assets/units/enemies/stand-bandit-cav-r.png',
    mapSprites: ['../assets/map/enemies/bandit-cav-0.png', '../assets/map/enemies/bandit-cav-1.png'],
    factionTint: null, weaponId: 'copper_lance',
    randomIronWeapons: ['copper_lance', 'iron_lance', 'copper_sword']
  },

  // ===== 王国军 (Kingdom Army — Maps 4–6) =====
  kingdom_cavalier: {
    name: { zh: '王国军枪骑兵', en: 'Royal Outrider' },
    factionKey: 'factionKingdom', factionColor: '#b93b47', classId: 'cavalier',
    portrait: '../assets/units/portraits/kingdom-cav.png',
    battleSpriteClass: 'cavalier',
    battleSpriteSrc: '../assets/units/enemies/stand-kingdom-cav-r.png',
    mapSprites: ['../assets/map/enemies/kingdom-cav-0.png', '../assets/map/enemies/kingdom-cav-1.png'],
    factionTint: null, weaponId: 'steel_lance'
  },
  kingdom_armor: {
    name: { zh: '王国军盾兵', en: 'Royal Shieldguard' },
    factionKey: 'factionKingdom', factionColor: '#b93b47', classId: 'armor',
    portrait: '../assets/units/portraits/kingdom-armor.png',
    battleSpriteClass: 'armor',
    battleSpriteSrc: '../assets/units/enemies/stand-kingdom-armor-r.png',
    mapSprites: ['../assets/map/enemies/kingdom-armor-0.png', '../assets/map/enemies/kingdom-armor-1.png'],
    factionTint: null, weaponId: 'steel_lance'
  },
  kingdom_axe: {
    name: { zh: '王国军战斧兵', en: 'Royal Axeguard' },
    factionKey: 'factionKingdom', factionColor: '#b93b47', classId: 'fighter',
    portrait: '../assets/units/portraits/kingdom-axe.png',
    battleSpriteClass: 'fighter',
    battleSpriteSrc: '../assets/units/enemies/stand-kingdom-axe-r.png',
    mapSprites: ['../assets/map/enemies/kingdom-axe-0.png', '../assets/map/enemies/kingdom-axe-1.png'],
    factionTint: null, weaponId: 'steel_axe'
  },
  kingdom_bow: {
    name: { zh: '王国军弩弓手', en: 'Royal Marksman' },
    factionKey: 'factionKingdom', factionColor: '#b93b47', classId: 'archer',
    portrait: '../assets/units/portraits/kingdom-bow.png',
    battleSpriteClass: 'archer',
    battleSpriteSrc: '../assets/units/enemies/stand-kingdom-bow-r.png',
    mapSprites: ['../assets/map/enemies/kingdom-bow-0.png', '../assets/map/enemies/kingdom-bow-1.png'],
    factionTint: null, weaponId: 'steel_bow'
  },
  kingdom_boss: {
    name: { zh: '巡骑队长·霍尔德', en: 'Patrol Captain Hold' },
    factionKey: 'factionKingdom', factionColor: '#cf2b3b', classId: 'cavalier', isBoss: true,
    portrait: '../assets/units/portraits/kingdom-cav.png',
    battleSpriteClass: 'cavalier',
    battleSpriteSrc: '../assets/units/enemies/stand-kingdom-cav-r.png',
    mapSprites: ['../assets/map/enemies/kingdom-cav-0.png', '../assets/map/enemies/kingdom-cav-1.png'],
    factionTint: null, weaponId: 'steel_lance'
  },
  kingdom_axe_boss: {
    name: { zh: '边防钢斧将·哈伦', en: 'Frontier Axe Captain Haren' },
    factionKey: 'factionKingdom', factionColor: '#cf2b3b', classId: 'fighter', isBoss: true,
    portrait: '../assets/units/portraits/kingdom-axe.png',
    battleSpriteClass: 'fighter',
    battleSpriteSrc: '../assets/units/enemies/stand-kingdom-axe-r.png',
    mapSprites: ['../assets/map/enemies/kingdom-axe-0.png', '../assets/map/enemies/kingdom-axe-1.png'],
    factionTint: null, weaponId: 'silver_axe'
  },

  // ===== 赏金猎人 (Bounty Hunters — Map 5) =====
  bounty_thief: {
    name: { zh: '赏金猎人·潜伏者', en: 'Bounty Stalker' },
    factionKey: 'factionBounty', factionColor: '#c45e29', classId: 'thief',
    portrait: '../assets/units/portraits/bounty-thief.png',
    battleSpriteClass: 'thief',
    battleSpriteSrc: '../assets/units/enemies/stand-bounty-thief-r.png',
    mapSprites: ['../assets/map/enemies/bounty-thief-0.png', '../assets/map/enemies/bounty-thief-1.png'],
    factionTint: null, weaponId: 'steel_dagger'
  },
  bounty_bow: {
    name: { zh: '赏金猎人·狙手', en: 'Bounty Deadeye' },
    factionKey: 'factionBounty', factionColor: '#c45e29', classId: 'archer',
    portrait: '../assets/units/portraits/bounty-bow.png',
    battleSpriteClass: 'archer',
    battleSpriteSrc: '../assets/units/enemies/stand-bounty-bow-r.png',
    mapSprites: ['../assets/map/enemies/bounty-bow-0.png', '../assets/map/enemies/bounty-bow-1.png'],
    factionTint: null, weaponId: 'steel_bow'
  },
  bounty_boss: {
    name: { zh: '赏金首领·黑羽罗伊', en: 'Bounty Chief Roy' },
    factionKey: 'factionBounty', factionColor: '#d4491d', classId: 'thief', isBoss: true,
    portrait: '../assets/units/portraits/bounty-thief.png',
    battleSpriteClass: 'thief',
    battleSpriteSrc: '../assets/units/enemies/stand-bounty-thief-r.png',
    mapSprites: ['../assets/map/enemies/bounty-thief-0.png', '../assets/map/enemies/bounty-thief-1.png'],
    factionTint: null, weaponId: 'silver_dagger'
  },

  // ===== 黑衣死士 (Black-Clad Assassins — Maps 8–9, 「断风步」) =====
  assassin_blade: {
    name: { zh: '黑衣死士', en: 'Black-Clad Assassin' },
    factionKey: 'factionAssassin', factionColor: '#7a3ec9', classId: 'sword',
    traitId: 'wind_step', traitBonus: { mov: 1, asBonus: 3 },
    portrait: '../assets/units/portraits/assassin-blade.png',
    battleSpriteClass: 'sword',
    battleSpriteSrc: '../assets/units/enemies/stand-assassin-blade-r.png',
    mapSprites: ['../assets/map/enemies/assassin-blade-0.png', '../assets/map/enemies/assassin-blade-1.png'],
    factionTint: null, weaponId: 'shadow_blade'
  },
  assassin_bow: {
    name: { zh: '黑衣暗箭手', en: 'Black-Clad Marksman' },
    factionKey: 'factionAssassin', factionColor: '#7a3ec9', classId: 'archer',
    traitId: 'wind_step', traitBonus: { mov: 1, asBonus: 2 },
    portrait: '../assets/units/portraits/assassin-bow.png',
    battleSpriteClass: 'archer',
    battleSpriteSrc: '../assets/units/enemies/stand-assassin-bow-r.png',
    mapSprites: ['../assets/map/enemies/assassin-bow-0.png', '../assets/map/enemies/assassin-bow-1.png'],
    factionTint: null, weaponId: 'silver_bow'
  },
  assassin_boss: {
    name: { zh: '暗银面具死士·影刃', en: 'Silver-Mask Shadowblade' },
    factionKey: 'factionAssassin', factionColor: '#9146ff', classId: 'sword', isBoss: true,
    traitId: 'wind_step', traitBonus: { mov: 1, asBonus: 3, critBonus: 6 },
    portrait: '../assets/units/portraits/assassin-boss.png',
    battleSpriteClass: 'sword',
    battleSpriteSrc: '../assets/units/enemies/stand-assassin-boss-r.png',
    mapSprites: ['../assets/map/enemies/assassin-boss-0.png', '../assets/map/enemies/assassin-boss-1.png'],
    factionTint: null, weaponId: 'killer_sword'
  },
  assassin_finale_boss: {
    name: { zh: '暗银面具统领·幽枭', en: 'Silver-Mask Commander Owl' },
    factionKey: 'factionAssassin', factionColor: '#9146ff', classId: 'sword', isBoss: true,
    traitId: 'wind_step', traitBonus: { mov: 1, asBonus: 3, critBonus: 8 },
    portrait: '../assets/units/portraits/assassin-boss.png',
    battleSpriteClass: 'sword',
    battleSpriteSrc: '../assets/units/enemies/stand-assassin-boss-r.png',
    mapSprites: ['../assets/map/enemies/assassin-boss-0.png', '../assets/map/enemies/assassin-boss-1.png'],
    factionTint: null, weaponId: 'killer_sword'
  },

  // ===== 摄政亲卫 (Regent's Guard — Maps 7 & 9) =====
  regent_armor: {
    name: { zh: '摄政亲卫重甲', en: "Regent's Guard Armor" },
    factionKey: 'factionRegent', factionColor: '#a8223a', classId: 'armor',
    portrait: '../assets/units/portraits/regent-armor.png',
    battleSpriteClass: 'armor',
    battleSpriteSrc: '../assets/units/enemies/stand-regent-armor-r.png',
    mapSprites: ['../assets/map/enemies/regent-armor-0.png', '../assets/map/enemies/regent-armor-1.png'],
    factionTint: null, weaponId: 'silver_lance'
  },
  regent_cavalier: {
    name: { zh: '摄政亲卫枪骑', en: "Regent's Guard Rider" },
    factionKey: 'factionRegent', factionColor: '#a8223a', classId: 'cavalier',
    portrait: '../assets/units/portraits/regent-cav.png',
    battleSpriteClass: 'cavalier',
    battleSpriteSrc: '../assets/units/enemies/stand-regent-cav-r.png',
    mapSprites: ['../assets/map/enemies/regent-cav-0.png', '../assets/map/enemies/regent-cav-1.png'],
    factionTint: null, weaponId: 'silver_lance'
  },
  regent_shield_boss: {
    name: { zh: '亲卫盾将·加文', en: 'Guard Warden Gavin' },
    factionKey: 'factionRegent', factionColor: '#c9184a', classId: 'armor', isBoss: true,
    portrait: '../assets/units/portraits/regent-armor.png',
    battleSpriteClass: 'armor',
    battleSpriteSrc: '../assets/units/enemies/stand-regent-armor-r.png',
    mapSprites: ['../assets/map/enemies/regent-armor-0.png', '../assets/map/enemies/regent-armor-1.png'],
    factionTint: null, weaponId: 'silver_lance'
  },
  regent_boss: {
    name: { zh: '亲卫百夫长·卡尔文', en: 'Guard Centurion Calvin' },
    factionKey: 'factionRegent', factionColor: '#c9184a', classId: 'armor', isBoss: true,
    portrait: '../assets/units/portraits/regent-boss.png',
    battleSpriteClass: 'armor',
    battleSpriteSrc: '../assets/units/enemies/stand-regent-boss-r.png',
    mapSprites: ['../assets/map/enemies/regent-boss-0.png', '../assets/map/enemies/regent-boss-1.png'],
    factionTint: null, weaponId: 'killer_lance'
  }
};

/**
 * Instantiate a live battle unit with full Lv.1–40 stat calibration.
 * - If `config.savedStats` is provided (from main game save), uses exact saved stats directly!
 * - Otherwise computes stats cleanly from CLASS_CURVE at `config.level`.
 */
export function createUnitInstance(id, template, config) {
  const moveSpec = CLASS_MOVE[template.classId] || { mov: 5, moveType: 'infantry' };
  const faction = config.faction || 'enemy';
  const isBoss = !!(config.isBoss ?? template.isBoss);
  const level = Math.max(1, Math.min(40, Math.round(config.level ?? template.level ?? 3)));

  let maxHp;
  let stats;
  let promoted = !!config.promoted;

  if (config.savedStats) {
    maxHp = config.savedStats.maxHp;
    const baseCon = CLASS_CURVE[template.classId]?.base.con ?? 7;
    const promoCon = promoted ? (PROMOTION_BONUSES[template.classId]?.con || 0) : 0;
    stats = {
      str: config.savedStats.str,
      skl: config.savedStats.skl,
      spd: config.savedStats.spd,
      lck: config.savedStats.lck ?? 5,
      def: config.savedStats.def,
      con: baseCon + promoCon
    };
    // Saved stats already include promotion bonuses in main game, so avoid double-adding in getEffectiveStats
    promoted = false;
  } else {
    // Enemies are tuned at ~0.88–0.92 of equal-level player curve (Bosses at ~1.06 + extra HP)
    // so tactical positioning beats equal-level maps while careless rushes get punished!
    const powerScale = faction === 'player'
      ? 1.0
      : (isBoss ? 1.05 : 0.90);
    const derived = computeClassStatsAtLevel(template.classId, level, {
      includePromoAt20: true,
      powerScale
    });
    maxHp = derived.maxHp + (isBoss ? Math.round(4 + level * 0.25) : 0);
    stats = derived.stats;
    // Promotion bonuses are already baked into `derived` at Lv.21+, so keep `promoted` as display flag only
    promoted = false;
  }

  let chosenWeaponId = config.weaponId || template.weaponId;
  if (!config.weaponId && Array.isArray(template.randomIronWeapons) && template.randomIronWeapons.length > 0) {
    chosenWeaponId = template.randomIronWeapons[Math.floor(Math.random() * template.randomIronWeapons.length)];
  }
  if (!chosenWeaponId) {
    chosenWeaponId = defaultWeaponForClassAndLevel(template.classId, level);
  }

  const items = faction === 'player'
    ? [
        { id: 'salve', uses: 2, maxUses: 2 },
        { id: 'oil', uses: 1, maxUses: 1 }
      ]
    : [];

  return {
    id,
    templateId: template.templateId || id,
    name: config.customName || template.name,
    faction,
    factionKey: faction === 'player' ? 'factionPlayer' : (template.factionKey || 'factionBandit'),
    factionColor: faction === 'player' ? '#3a86ff' : (template.factionColor || '#d64545'),
    classId: template.classId,
    isHero: !!template.isHero,
    isLead: !!config.isLead,
    isBoss,
    promoted,
    displayPromoted: !!(config.promoted || level >= 21),
    traitId: template.traitId || null,
    traitBonus: template.traitBonus ? { ...template.traitBonus } : null,
    aiMode: config.aiMode || (isBoss ? 'guard' : 'aggressive'),
    accent: template.accent || '#3a86ff',
    portrait: template.portrait,
    battleSpriteClass: template.battleSpriteClass || template.classId,
    battleSpriteSrc: template.battleSpriteSrc || null,
    mapSprites: template.mapSprites || [`../assets/map/units/${template.classId}-0.webp`, `../assets/map/units/${template.classId}-1.webp`],
    factionTint: template.factionTint || null,
    carriedItem: template.carriedItem || null,
    goal: template.goal || null,
    level,
    hp: maxHp,
    maxHp,
    mov: moveSpec.mov,
    moveType: moveSpec.moveType,
    stats,
    weapon: cloneWeapon(chosenWeaponId),
    items,
    x: config.x,
    y: config.y,
    acted: false,
    retreated: false,
    escaped: false
  };
}

