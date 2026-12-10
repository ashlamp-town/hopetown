/**
 * Hope Town / 希望镇 — Official New-Model Roster, Weapons, Companions & Human Enemy Factions
 *
 * Uses 100% official Hope Town new models (希望镇-新版建模):
 * - All 6 hero transparent portraits (mug-{sword,archer,armor,cavalier,thief,fighter}.webp)
 * - All 6 2-frame pixel map sprites (assets/map/units/{class}-0/1.webp)
 * - All 6 full 9-frame left & right battle animations (stand-{class}-{l|r}*.webp)
 * - Zero old watercolor models, zero monsters/goblins.
 */

import { PROMOTION_BONUSES } from '../../lib/combat.js?v=20261210c';

export const CLASS_MOVE = {
  cavalier: { mov: 7, moveType: 'cavalry' },
  sword:    { mov: 6, moveType: 'infantry' },
  thief:    { mov: 6, moveType: 'infantry' },
  archer:   { mov: 5, moveType: 'infantry' },
  fighter:  { mov: 5, moveType: 'infantry' },
  armor:    { mov: 4, moveType: 'armor' }
};

export const WEAPONS = {
  iron_sword: {
    id: 'iron_sword',
    name: { zh: '铁剑', en: 'Iron Sword' },
    type: 'sword',
    mt: 6, hit: 90, crit: 5, wt: 5, minRange: 1, maxRange: 1, maxUses: 35
  },
  sun_blade: {
    id: 'sun_blade',
    name: { zh: '太阳纹铁剑', en: 'Sun-Crest Blade' },
    type: 'sword',
    mt: 7, hit: 92, crit: 10, wt: 5, minRange: 1, maxRange: 1, maxUses: 35
  },
  steel_sword: {
    id: 'steel_sword',
    name: { zh: '钢剑', en: 'Steel Sword' },
    type: 'sword',
    mt: 8, hit: 80, crit: 5, wt: 8, minRange: 1, maxRange: 1, maxUses: 30
  },
  shadow_blade: {
    id: 'shadow_blade',
    name: { zh: '暗锋短刀', en: 'Shadow Edge' },
    type: 'sword',
    mt: 6, hit: 92, crit: 12, wt: 4, minRange: 1, maxRange: 1, maxUses: 30
  },
  whitewood_bow: {
    id: 'whitewood_bow',
    name: { zh: '白木长弓', en: 'Whitewood Longbow' },
    type: 'bow',
    mt: 7, hit: 88, crit: 10, wt: 5, minRange: 2, maxRange: 2, maxUses: 30
  },
  iron_bow: {
    id: 'iron_bow',
    name: { zh: '猎铁弓', en: 'Iron Bow' },
    type: 'bow',
    mt: 6, hit: 85, crit: 5, wt: 5, minRange: 2, maxRange: 2, maxUses: 30
  },
  iron_lance: {
    id: 'iron_lance',
    name: { zh: '铁枪', en: 'Iron Lance' },
    type: 'lance',
    mt: 7, hit: 82, crit: 0, wt: 7, minRange: 1, maxRange: 1, maxUses: 35
  },
  cross_lance: {
    id: 'cross_lance',
    name: { zh: '十字盾铁枪', en: 'Cross-Guard Lance' },
    type: 'lance',
    mt: 8, hit: 84, crit: 5, wt: 8, minRange: 1, maxRange: 1, maxUses: 35
  },
  rider_lance: {
    id: 'rider_lance',
    name: { zh: '巡骑铁枪', en: "Rider's Lance" },
    type: 'lance',
    mt: 8, hit: 84, crit: 5, wt: 7, minRange: 1, maxRange: 1, maxUses: 35
  },
  steel_lance: {
    id: 'steel_lance',
    name: { zh: '精钢重枪', en: 'Steel Lance' },
    type: 'lance',
    mt: 10, hit: 76, crit: 5, wt: 10, minRange: 1, maxRange: 1, maxUses: 28
  },
  twin_daggers: {
    id: 'twin_daggers',
    name: { zh: '双匕首', en: 'Twin Daggers' },
    type: 'dagger',
    mt: 6, hit: 95, crit: 15, wt: 3, minRange: 1, maxRange: 1, maxUses: 40
  },
  bounty_dagger: {
    id: 'bounty_dagger',
    name: { zh: '淬刃短匕', en: 'Hunter Dagger' },
    type: 'dagger',
    mt: 5, hit: 90, crit: 10, wt: 3, minRange: 1, maxRange: 1, maxUses: 35
  },
  iron_axe: {
    id: 'iron_axe',
    name: { zh: '铁斧', en: 'Iron Axe' },
    type: 'axe',
    mt: 8, hit: 76, crit: 5, wt: 9, minRange: 1, maxRange: 1, maxUses: 32
  },
  felling_axe: {
    id: 'felling_axe',
    name: { zh: '重型伐木斧', en: 'Heavy Felling Axe' },
    type: 'axe',
    mt: 10, hit: 78, crit: 10, wt: 10, minRange: 1, maxRange: 1, maxUses: 30
  },
  steel_axe: {
    id: 'steel_axe',
    name: { zh: '钢斧', en: 'Steel Axe' },
    type: 'axe',
    mt: 11, hit: 70, crit: 5, wt: 12, minRange: 1, maxRange: 1, maxUses: 25
  }
};

export function cloneWeapon(weaponId) {
  const base = WEAPONS[weaponId] || WEAPONS.iron_sword;
  return { ...base, uses: base.maxUses };
}

export const HERO_TEMPLATES = {
  leo: {
    templateId: 'leo',
    isHero: true,
    name: { zh: '里奥·沃恩', en: 'Leo Vaughn' },
    classId: 'sword',
    accent: '#f09438',
    portrait: 'assets/units/heroes/mug-sword.webp',
    battleSpriteClass: 'sword',
    mapSprites: ['assets/map/units/sword-0.webp', 'assets/map/units/sword-1.webp'],
    level: 3,
    maxHp: 24,
    stats: { str: 8, skl: 11, spd: 12, lck: 7, def: 6, con: 7 },
    growths: { maxHp: 80, str: 55, skl: 65, spd: 65, lck: 45, def: 35 },
    weaponId: 'sun_blade',
    carriedItem: {
      zh: '焦边金黄太阳旗腰布、星芒铜坠。知道王储还活着。',
      en: 'Singed golden sun-banner sash & starburst bronze pendant. Knows the crown prince lives.'
    },
    goal: {
      zh: '引开追兵，护住藏起来的王储。铜坠要和妮可的黄铜钥匙合在一起，才能打开王城暗阁里的总账密匣。',
      en: 'Draw pursuers away to protect the hidden prince. His pendant pairs with Nicole’s key to unlock the vault ledger.'
    },
    appearanceNote: { zh: '橙发 · 太阳旗腰布 · 剑士', en: 'Orange hair · Sun sash · Swordsman' }
  },
  sylvie: {
    templateId: 'sylvie',
    isHero: true,
    name: { zh: '希尔薇·卡伦', en: 'Sylvie Cullen' },
    classId: 'archer',
    accent: '#d8e4f2',
    portrait: 'assets/units/heroes/mug-archer.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['assets/map/units/archer-0.webp', 'assets/map/units/archer-1.webp'],
    level: 3,
    maxHp: 21,
    stats: { str: 8, skl: 12, spd: 10, lck: 8, def: 5, con: 6 },
    growths: { maxHp: 70, str: 50, skl: 70, spd: 60, lck: 50, def: 30 },
    weaponId: 'whitewood_bow',
    carriedItem: {
      zh: '白木长弓、箭筒夹层里的半页染血北疆拨款清单。',
      en: 'Whitewood longbow & half a bloodstained northern treasury ledger hidden in her quiver.'
    },
    goal: {
      zh: '把兰德尔拿命换来的半页账带出去。另一半总账在暗阁。',
      en: 'Carry out the half-ledger Randall died to secure. The other half lies in the capital vault.'
    },
    appearanceNote: { zh: '银白发 · 白木长弓 · 弓箭手', en: 'Silver-white hair · Whitewood bow · Archer' }
  },
  marta: {
    templateId: 'marta',
    isHero: true,
    name: { zh: '玛尔塔·格雷', en: 'Marta Grey' },
    classId: 'armor',
    accent: '#d44b79',
    portrait: 'assets/units/heroes/mug-armor.webp',
    battleSpriteClass: 'armor',
    mapSprites: ['assets/map/units/armor-0.webp', 'assets/map/units/armor-1.webp'],
    level: 3,
    maxHp: 28,
    stats: { str: 9, skl: 7, spd: 6, lck: 5, def: 12, con: 11 },
    growths: { maxHp: 90, str: 55, skl: 45, spd: 30, lck: 35, def: 70 },
    weaponId: 'cross_lance',
    carriedItem: {
      zh: '左胸被凿穿的象牙白板甲、满痕蓝白十字盾。知道真金箱被亲卫说要藏进城西旧仓。',
      en: 'Pierced ivory plate armor & scarred blue-white cross shield. Overheard the guards moving the real gold.'
    },
    goal: {
      zh: '护住平民。破甲入镇后补铆铁片。',
      en: 'Shield fleeing civilians and rivet iron patches over her pierced breastplate upon reaching town.'
    },
    appearanceNote: { zh: '粉/洋红发 · 象牙板甲与蓝白十字盾 · 重甲', en: 'Magenta hair · Ivory plate & cross shield · Armor' }
  },
  theodore: {
    templateId: 'theodore',
    isHero: true,
    name: { zh: '西奥多·维兰', en: 'Theodore Velan' },
    classId: 'cavalier',
    accent: '#9b6be0',
    portrait: 'assets/units/heroes/mug-cavalier.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['assets/map/units/cavalier-0.webp', 'assets/map/units/cavalier-1.webp'],
    level: 3,
    maxHp: 25,
    stats: { str: 9, skl: 9, spd: 10, lck: 6, def: 8, con: 9 },
    growths: { maxHp: 85, str: 55, skl: 55, spd: 55, lck: 45, def: 45 },
    weaponId: 'rider_lance',
    carriedItem: {
      zh: '爱马「夜燕」的断皮马缰。记得假箱底的「双蛇暗印」，那是维克托私库的烙印。',
      en: 'Broken leather reins of Nightswallow. Remembers the Twin-Serpent mark of Duke Victor’s vault.'
    },
    goal: {
      zh: '查清自己被当成运火油内鬼的事。',
      en: 'Clear his name after being framed as the mole who smuggled lamp oil.'
    },
    appearanceNote: { zh: '紫外套 · 枪骑兵', en: 'Purple coat · Lance Cavalier' }
  },
  nicole: {
    templateId: 'nicole',
    isHero: true,
    name: { zh: '妮可·帕克', en: 'Nicole Park' },
    classId: 'thief',
    accent: '#c84b4b',
    portrait: 'assets/units/heroes/mug-thief.webp',
    battleSpriteClass: 'thief',
    mapSprites: ['assets/map/units/thief-0.webp', 'assets/map/units/thief-1.webp'],
    level: 3,
    maxHp: 21,
    stats: { str: 7, skl: 12, spd: 14, lck: 10, def: 5, con: 6 },
    growths: { maxHp: 65, str: 45, skl: 70, spd: 75, lck: 60, def: 25 },
    weaponId: 'twin_daggers',
    carriedItem: {
      zh: '柄端刻着半边星轮暗纹的黄铜钥匙。',
      en: 'A brass key etched with half a star-wheel sigil along its bow.'
    },
    goal: {
      zh: '查清谁花钱买她进秘库当替死鬼。钥匙是合璧秘钥的一半。',
      en: 'Find out who hired her to take the fall in the vault. The key is half of the twin cipher.'
    },
    appearanceNote: { zh: '紫发 · 红夹克 · 双匕首 · 盗贼', en: 'Purple hair · Red jacket · Twin Daggers · Thief' }
  },
  barton: {
    templateId: 'barton',
    isHero: true,
    name: { zh: '巴顿·铁松', en: 'Barton Ironpine' },
    classId: 'fighter',
    accent: '#76a05b',
    portrait: 'assets/units/heroes/mug-fighter.webp',
    battleSpriteClass: 'fighter',
    mapSprites: ['assets/map/units/fighter-0.webp', 'assets/map/units/fighter-1.webp'],
    level: 3,
    maxHp: 30,
    stats: { str: 11, skl: 8, spd: 8, lck: 6, def: 7, con: 11 },
    growths: { maxHp: 95, str: 65, skl: 45, spd: 45, lck: 40, def: 45 },
    weaponId: 'felling_axe',
    carriedItem: {
      zh: '大腿刀口外的两块裤腿方形补丁、重型伐木斧。认得暗卫的「断风步」。',
      en: 'Square-patched trousers over a thigh scar & heavy felling axe. Recognizes the Wind-Sever Step.'
    },
    goal: {
      zh: '小徒弟小石头在死牢，秋后问斩。要赶在秋决前回去。',
      en: 'Return before the autumn execution to save his young apprentice Little Stone from death row.'
    },
    appearanceNote: { zh: '灰发络腮胡 · 绿背心 · 补丁裤 · 重斧', en: 'Grey beard · Green vest · Patched pants · Axe' }
  }
};

export const COMPANION_TEMPLATES = {
  ally_guard: {
    templateId: 'ally_guard',
    name: { zh: '义勇盾兵·埃文', en: 'Militia Guard Evan' },
    classId: 'armor',
    accent: '#4a86e8',
    portrait: 'assets/units/portraits/ally-armor.webp',
    battleSpriteClass: 'armor',
    mapSprites: ['assets/map/units/armor-0.webp', 'assets/map/units/armor-1.webp'],
    factionTint: 'ally',
    level: 2,
    maxHp: 25,
    stats: { str: 8, skl: 6, spd: 5, lck: 5, def: 10, con: 10 },
    weaponId: 'iron_lance'
  },
  ally_scout: {
    templateId: 'ally_scout',
    name: { zh: '北行猎手·苔丝', en: 'Trail Archer Tess' },
    classId: 'archer',
    accent: '#5ca9e6',
    portrait: 'assets/units/portraits/ally-archer.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['assets/map/units/archer-0.webp', 'assets/map/units/archer-1.webp'],
    factionTint: 'ally',
    level: 2,
    maxHp: 20,
    stats: { str: 7, skl: 10, spd: 9, lck: 6, def: 4, con: 6 },
    weaponId: 'iron_bow'
  },
  ally_woodsman: {
    templateId: 'ally_woodsman',
    name: { zh: '山道斧手·加雷', en: 'Hill Woodsman Gare' },
    classId: 'fighter',
    accent: '#52b788',
    portrait: 'assets/units/portraits/ally-fighter.webp',
    battleSpriteClass: 'fighter',
    mapSprites: ['assets/map/units/fighter-0.webp', 'assets/map/units/fighter-1.webp'],
    factionTint: 'ally',
    level: 2,
    maxHp: 26,
    stats: { str: 9, skl: 7, spd: 7, lck: 5, def: 6, con: 10 },
    weaponId: 'iron_axe'
  },
  ally_blade: {
    templateId: 'ally_blade',
    name: { zh: '同行剑客·罗兰', en: 'Road Blade Roland' },
    classId: 'sword',
    accent: '#4ea8de',
    portrait: 'assets/units/portraits/ally-sword.webp',
    battleSpriteClass: 'sword',
    mapSprites: ['assets/map/units/sword-0.webp', 'assets/map/units/sword-1.webp'],
    factionTint: 'ally',
    level: 2,
    maxHp: 22,
    stats: { str: 7, skl: 9, spd: 10, lck: 6, def: 5, con: 7 },
    weaponId: 'iron_sword'
  },
  ally_outrider: {
    templateId: 'ally_outrider',
    name: { zh: '脱逃斥候·凯尔', en: 'Outrider Kyle' },
    classId: 'cavalier',
    accent: '#6c8ef5',
    portrait: 'assets/units/portraits/ally-cavalier.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['assets/map/units/cavalier-0.webp', 'assets/map/units/cavalier-1.webp'],
    factionTint: 'ally',
    level: 2,
    maxHp: 23,
    stats: { str: 8, skl: 8, spd: 9, lck: 5, def: 7, con: 9 },
    weaponId: 'iron_lance'
  }
};

export const ENEMY_TEMPLATES = {
  // 山贼 (Bandits)
  bandit_axe: {
    name: { zh: '山贼斧手', en: 'Bandit Axeman' },
    factionKey: 'factionBandit',
    factionColor: '#c94a38',
    classId: 'fighter',
    portrait: 'assets/units/portraits/bandit-axe.webp',
    battleSpriteClass: 'fighter',
    mapSprites: ['assets/map/units/fighter-0.webp', 'assets/map/units/fighter-1.webp'],
    factionTint: 'bandit',
    level: 2, maxHp: 21,
    stats: { str: 7, skl: 5, spd: 6, lck: 3, def: 4, con: 9 },
    weaponId: 'iron_axe'
  },
  bandit_sword: {
    name: { zh: '山贼剑士', en: 'Bandit Bladesman' },
    factionKey: 'factionBandit',
    factionColor: '#c94a38',
    classId: 'sword',
    portrait: 'assets/units/portraits/bandit-sword.webp',
    battleSpriteClass: 'sword',
    mapSprites: ['assets/map/units/sword-0.webp', 'assets/map/units/sword-1.webp'],
    factionTint: 'bandit',
    level: 2, maxHp: 19,
    stats: { str: 6, skl: 7, spd: 8, lck: 4, def: 4, con: 7 },
    weaponId: 'iron_sword'
  },
  bandit_bow: {
    name: { zh: '山贼弓手', en: 'Bandit Archer' },
    factionKey: 'factionBandit',
    factionColor: '#c94a38',
    classId: 'archer',
    portrait: 'assets/units/portraits/bandit-bow.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['assets/map/units/archer-0.webp', 'assets/map/units/archer-1.webp'],
    factionTint: 'bandit',
    level: 2, maxHp: 18,
    stats: { str: 6, skl: 7, spd: 7, lck: 3, def: 3, con: 6 },
    weaponId: 'iron_bow'
  },
  bandit_boss: {
    name: { zh: '山贼头目·巴克', en: 'Bandit Boss Buck' },
    factionKey: 'factionBandit',
    factionColor: '#d93829',
    classId: 'fighter',
    isBoss: true,
    portrait: 'assets/units/portraits/bandit-axe.webp',
    battleSpriteClass: 'fighter',
    mapSprites: ['assets/map/units/fighter-0.webp', 'assets/map/units/fighter-1.webp'],
    factionTint: 'bandit_boss',
    level: 5, maxHp: 28,
    stats: { str: 9, skl: 7, spd: 7, lck: 5, def: 7, con: 11 },
    weaponId: 'steel_axe'
  },
  // 南门据点一（石门哨所）：山贼骑士型，随机铁器
  bandit_knight_boss: {
    name: { zh: '石门匪首·铁骑', en: 'Stonegate Iron Rider' },
    factionKey: 'factionBandit',
    factionColor: '#d93829',
    classId: 'cavalier',
    isBoss: true,
    portrait: 'assets/units/portraits/kingdom-cav.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['assets/map/units/cavalier-0.webp', 'assets/map/units/cavalier-1.webp'],
    factionTint: 'bandit_boss',
    level: 5, maxHp: 28,
    stats: { str: 9, skl: 8, spd: 8, lck: 5, def: 8, con: 9 },
    weaponId: 'iron_lance',
    randomIronWeapons: ['iron_lance', 'iron_sword']
  },
  // 南门据点二（王国边防营）：更强的战士型，钢斧
  kingdom_axe_boss: {
    name: { zh: '边防钢斧将·哈伦', en: 'Frontier Axe Captain Haren' },
    factionKey: 'factionKingdom',
    factionColor: '#cf2b3b',
    classId: 'fighter',
    isBoss: true,
    portrait: 'assets/units/portraits/bandit-axe.webp',
    battleSpriteClass: 'fighter',
    mapSprites: ['assets/map/units/fighter-0.webp', 'assets/map/units/fighter-1.webp'],
    factionTint: 'kingdom',
    level: 6, maxHp: 34,
    stats: { str: 11, skl: 8, spd: 8, lck: 6, def: 9, con: 12 },
    weaponId: 'steel_axe'
  },

  // 王国军 (Kingdom Army)
  kingdom_cavalier: {
    name: { zh: '王国军枪骑兵', en: 'Royal Outrider' },
    factionKey: 'factionKingdom',
    factionColor: '#b93b47',
    classId: 'cavalier',
    portrait: 'assets/units/portraits/kingdom-cav.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['assets/map/units/cavalier-0.webp', 'assets/map/units/cavalier-1.webp'],
    factionTint: 'kingdom',
    level: 3, maxHp: 22,
    stats: { str: 7, skl: 7, spd: 8, lck: 4, def: 6, con: 9 },
    weaponId: 'iron_lance'
  },
  kingdom_armor: {
    name: { zh: '王国军盾兵', en: 'Royal Shieldguard' },
    factionKey: 'factionKingdom',
    factionColor: '#b93b47',
    classId: 'armor',
    portrait: 'assets/units/portraits/kingdom-armor.webp',
    battleSpriteClass: 'armor',
    mapSprites: ['assets/map/units/armor-0.webp', 'assets/map/units/armor-1.webp'],
    factionTint: 'kingdom',
    level: 3, maxHp: 25,
    stats: { str: 7, skl: 6, spd: 4, lck: 3, def: 10, con: 10 },
    weaponId: 'iron_lance'
  },
  kingdom_bow: {
    name: { zh: '王国军弩弓手', en: 'Royal Marksman' },
    factionKey: 'factionKingdom',
    factionColor: '#b93b47',
    classId: 'archer',
    portrait: 'assets/units/portraits/kingdom-bow.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['assets/map/units/archer-0.webp', 'assets/map/units/archer-1.webp'],
    factionTint: 'kingdom',
    level: 3, maxHp: 19,
    stats: { str: 7, skl: 8, spd: 7, lck: 4, def: 4, con: 6 },
    weaponId: 'iron_bow'
  },
  kingdom_boss: {
    name: { zh: '巡骑队长·霍尔德', en: 'Patrol Captain Hold' },
    factionKey: 'factionKingdom',
    factionColor: '#cf2b3b',
    classId: 'cavalier',
    isBoss: true,
    portrait: 'assets/units/portraits/kingdom-cav.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['assets/map/units/cavalier-0.webp', 'assets/map/units/cavalier-1.webp'],
    factionTint: 'kingdom',
    level: 5, maxHp: 30,
    stats: { str: 9, skl: 9, spd: 9, lck: 6, def: 9, con: 10 },
    weaponId: 'steel_lance'
  },

  // 赏金猎人 (Bounty Hunters)
  bounty_thief: {
    name: { zh: '赏金猎人·潜伏者', en: 'Bounty Stalker' },
    factionKey: 'factionBounty',
    factionColor: '#c45e29',
    classId: 'thief',
    portrait: 'assets/units/portraits/bounty-thief.webp',
    battleSpriteClass: 'thief',
    mapSprites: ['assets/map/units/thief-0.webp', 'assets/map/units/thief-1.webp'],
    factionTint: 'bounty',
    level: 3, maxHp: 19,
    stats: { str: 6, skl: 9, spd: 11, lck: 6, def: 4, con: 6 },
    weaponId: 'bounty_dagger'
  },
  bounty_bow: {
    name: { zh: '赏金猎人·狙手', en: 'Bounty Deadeye' },
    factionKey: 'factionBounty',
    factionColor: '#c45e29',
    classId: 'archer',
    portrait: 'assets/units/portraits/bounty-bow.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['assets/map/units/archer-0.webp', 'assets/map/units/archer-1.webp'],
    factionTint: 'bounty',
    level: 3, maxHp: 19,
    stats: { str: 7, skl: 9, spd: 8, lck: 5, def: 4, con: 6 },
    weaponId: 'iron_bow'
  },
  bounty_boss: {
    name: { zh: '赏金首领·黑羽罗伊', en: 'Bounty Chief Roy' },
    factionKey: 'factionBounty',
    factionColor: '#d4491d',
    classId: 'thief',
    isBoss: true,
    portrait: 'assets/units/portraits/bounty-thief.webp',
    battleSpriteClass: 'thief',
    mapSprites: ['assets/map/units/thief-0.webp', 'assets/map/units/thief-1.webp'],
    factionTint: 'bounty',
    level: 5, maxHp: 26,
    stats: { str: 8, skl: 11, spd: 12, lck: 8, def: 6, con: 7 },
    weaponId: 'twin_daggers'
  },

  // 黑衣死士 (Black-Clad Assassins — 「断风步」: +1 MOV, +3 AS)
  assassin_blade: {
    name: { zh: '黑衣死士', en: 'Black-Clad Assassin' },
    factionKey: 'factionAssassin',
    factionColor: '#7a3ec9',
    classId: 'sword',
    traitId: 'wind_step',
    traitBonus: { mov: 1, asBonus: 3 },
    portrait: 'assets/units/portraits/assassin-blade.webp',
    battleSpriteClass: 'sword',
    mapSprites: ['assets/map/units/sword-0.webp', 'assets/map/units/sword-1.webp'],
    factionTint: 'assassin',
    level: 4, maxHp: 20,
    stats: { str: 7, skl: 10, spd: 11, lck: 5, def: 4, con: 7 },
    weaponId: 'shadow_blade'
  },
  assassin_bow: {
    name: { zh: '黑衣暗箭手', en: 'Black-Clad Marksman' },
    factionKey: 'factionAssassin',
    factionColor: '#7a3ec9',
    classId: 'archer',
    traitId: 'wind_step',
    traitBonus: { mov: 1, asBonus: 2 },
    portrait: 'assets/units/portraits/assassin-bow.webp',
    battleSpriteClass: 'archer',
    mapSprites: ['assets/map/units/archer-0.webp', 'assets/map/units/archer-1.webp'],
    factionTint: 'assassin',
    level: 4, maxHp: 19,
    stats: { str: 7, skl: 10, spd: 9, lck: 5, def: 4, con: 6 },
    weaponId: 'iron_bow'
  },
  assassin_boss: {
    name: { zh: '暗银面具死士', en: 'Silver-Mask Assassin' },
    factionKey: 'factionAssassin',
    factionColor: '#9146ff',
    classId: 'sword',
    isBoss: true,
    traitId: 'wind_step',
    traitBonus: { mov: 1, asBonus: 3, critBonus: 8 },
    portrait: 'assets/units/portraits/assassin-blade.webp',
    battleSpriteClass: 'sword',
    mapSprites: ['assets/map/units/sword-0.webp', 'assets/map/units/sword-1.webp'],
    factionTint: 'assassin',
    level: 6, maxHp: 27,
    stats: { str: 9, skl: 12, spd: 13, lck: 6, def: 6, con: 7 },
    weaponId: 'shadow_blade'
  },

  // 摄政亲卫 (Regent's Guard)
  regent_armor: {
    name: { zh: '摄政亲卫重甲', en: "Regent's Guard Armor" },
    factionKey: 'factionRegent',
    factionColor: '#a8223a',
    classId: 'armor',
    portrait: 'assets/units/portraits/regent-armor.webp',
    battleSpriteClass: 'armor',
    mapSprites: ['assets/map/units/armor-0.webp', 'assets/map/units/armor-1.webp'],
    factionTint: 'regent',
    level: 4, maxHp: 27,
    stats: { str: 8, skl: 7, spd: 5, lck: 4, def: 11, con: 11 },
    weaponId: 'iron_lance'
  },
  regent_cavalier: {
    name: { zh: '摄政亲卫枪骑', en: "Regent's Guard Rider" },
    factionKey: 'factionRegent',
    factionColor: '#a8223a',
    classId: 'cavalier',
    portrait: 'assets/units/portraits/regent-cav.webp',
    battleSpriteClass: 'cavalier',
    mapSprites: ['assets/map/units/cavalier-0.webp', 'assets/map/units/cavalier-1.webp'],
    factionTint: 'regent',
    level: 4, maxHp: 24,
    stats: { str: 8, skl: 8, spd: 9, lck: 5, def: 7, con: 9 },
    weaponId: 'rider_lance'
  },
  regent_boss: {
    name: { zh: '亲卫百夫长·卡尔文', en: 'Guard Centurion Calvin' },
    factionKey: 'factionRegent',
    factionColor: '#c9184a',
    classId: 'armor',
    isBoss: true,
    portrait: 'assets/units/portraits/regent-armor.webp',
    battleSpriteClass: 'armor',
    mapSprites: ['assets/map/units/armor-0.webp', 'assets/map/units/armor-1.webp'],
    factionTint: 'regent',
    level: 6, maxHp: 34,
    stats: { str: 10, skl: 9, spd: 6, lck: 6, def: 13, con: 12 },
    weaponId: 'steel_lance'
  }
};

export function createUnitInstance(id, template, config) {
  const moveSpec = CLASS_MOVE[template.classId] || { mov: 5, moveType: 'infantry' };
  const faction = config.faction || 'enemy';
  const promoted = !!config.promoted;
  const promoHp = promoted ? (PROMOTION_BONUSES[template.classId]?.maxHp || 0) : 0;
  const baseMaxHp = (config.maxHp ?? template.maxHp) + promoHp;

  let chosenWeaponId = config.weaponId || template.weaponId;
  if (!config.weaponId && Array.isArray(template.randomIronWeapons) && template.randomIronWeapons.length > 0) {
    chosenWeaponId = template.randomIronWeapons[Math.floor(Math.random() * template.randomIronWeapons.length)];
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
    isBoss: !!(config.isBoss ?? template.isBoss),
    relicHolder: !!config.relicHolder,
    promoted,
    traitId: template.traitId || null,
    traitBonus: template.traitBonus ? { ...template.traitBonus } : null,
    aiMode: config.aiMode || (template.isBoss ? 'guard' : 'aggressive'),
    accent: template.accent || '#3a86ff',
    portrait: template.portrait,
    battleSpriteClass: template.battleSpriteClass || template.classId,
    mapSprites: template.mapSprites || [`assets/map/units/${template.classId}-0.webp`, `assets/map/units/${template.classId}-1.webp`],
    factionTint: template.factionTint || null,
    carriedItem: template.carriedItem || null,
    goal: template.goal || null,
    level: config.level ?? template.level ?? 1,
    hp: baseMaxHp,
    maxHp: baseMaxHp,
    mov: moveSpec.mov + (template.traitBonus?.mov || 0),
    moveType: moveSpec.moveType,
    stats: { ...template.stats },
    weapon: cloneWeapon(chosenWeaponId),
    items,
    x: config.x,
    y: config.y,
    acted: false,
    retreated: false,
    escaped: false
  };
}
