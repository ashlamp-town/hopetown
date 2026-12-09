/**
 * Hope Town / 希望镇 — South Gate Strongholds (EXACTLY 3 Challenge Maps)
 *
 * - 南门据点一 · 石门哨所 (原地下城一): 山贼占据，骑士型匪首随机铁器，胜利掉铜武器
 * - 南门据点二 · 王国边防营 (原地下城二): 王国军驻守，钢斧战士型营将，胜利掉银武器（有机会掉转职书）
 * - 南门据点三 · 摄政亲卫关隘 (原地下城三): 摄政亲卫把守，仅已转职同伴可挑战，胜利随机必杀或特效兵器
 *
 * Grid codes:
 *   . = Plain (平地)       = = Road (土路)        F = Forest (树林)
 *   S = Snow Slope (雪坡)  M = Mountain (山地)    W = Ruined Wall (断墙)
 *   B = Stone Bridge (石桥) G = Gatehouse (关隘)  ~ = River (急流)
 *   # = Cliff (峭壁)
 */

import { CODE_TO_TERRAIN } from './terrains.js';

export const SOUTH_GATE_MAPS = [
  {
    id: 'south_stonegate',
    category: 'south',
    order: 1,
    legacyName: { zh: '原：地下城一', en: 'Former: Dungeon I' },
    name: { zh: '石门哨所', en: 'Stonegate Outpost' },
    shortName: { zh: '石门哨所', en: 'Stonegate Outpost' },
    factionBadge: { zh: '山贼占据', en: 'Bandits' },
    locationDesc: {
      zh: '南门外被山贼占据的石门哨所。由持随机铁器的骑士型匪首坐镇石关，击破守关匪首即可讨伐成功。',
      en: 'A stonegate outpost outside the South Gate held by an iron-armed bandit knight and brigands.'
    },
    objectiveText: {
      zh: '击破「石门匪首·铁骑」',
      en: 'Defeat the Stonegate Iron Rider'
    },
    defeatText: {
      zh: '我方全员撤退，或超过 14 回合',
      en: 'All allies retreat, or Turn exceeds 14'
    },
    rewardText: {
      zh: '胜利掉落：铜武器',
      en: 'Clear Reward: Bronze Weapons'
    },
    requirementText: {
      zh: '全体同伴均可讨伐',
      en: 'Open to all companions'
    },
    victoryType: 'defeat_boss',
    requiresPromoted: false,
    maxTurns: 14,
    battleBg: 'assets/ui/battle-bg-stonegate.webp',
    leadChoices: ['leo', 'sylvie', 'marta', 'theodore', 'nicole', 'barton'],
    defaultLead: 'leo',
    openingLine: {
      zh: '「南门外的石门哨所已被山贼盘踞。先清掉外围匪徒，再直取守关的铁骑匪首！」',
      en: '"Bandits have seized Stonegate Outpost beyond the South Gate. Break their screen and take down their iron rider!"'
    },
    // 16 cols x 11 rows
    grid: [
      '####MM==G===MM##',
      '###M.W======W.M#',
      '##.F..======..F#',
      '#.FF.W==..==W.F#',
      '#..F..======..##',
      '#.W...==FF==.W.#',
      '#..F..======..F#',
      '##.FF.W====W.F##',
      '##....======..##',
      '###...======.###',
      '###...======.###'
    ],
    playerSlots: [
      { x: 7,  y: 9  },
      { x: 8,  y: 9  },
      { x: 9,  y: 9  },
      { x: 10, y: 9  },
      { x: 7,  y: 10 },
      { x: 9,  y: 10 }
    ],
    enemies: [
      { id: 's1_boss', template: 'bandit_knight_boss', x: 8,  y: 0, aiMode: 'guard' },
      { id: 's1_swd1', template: 'bandit_sword',       x: 6,  y: 2, aiMode: 'guard' },
      { id: 's1_axe1', template: 'bandit_axe',         x: 10, y: 2, aiMode: 'guard' },
      { id: 's1_bow1', template: 'bandit_bow',         x: 5,  y: 4, aiMode: 'aggressive' },
      { id: 's1_bow2', template: 'bandit_bow',         x: 11, y: 4, aiMode: 'aggressive' },
      { id: 's1_axe2', template: 'bandit_axe',         x: 7,  y: 5, aiMode: 'aggressive' },
      { id: 's1_swd2', template: 'bandit_sword',       x: 9,  y: 5, aiMode: 'aggressive' },
      { id: 's1_axe3', template: 'bandit_axe',         x: 10, y: 6, aiMode: 'aggressive' }
    ]
  },

  {
    id: 'south_frontier',
    category: 'south',
    order: 2,
    legacyName: { zh: '原：地下城二', en: 'Former: Dungeon II' },
    name: { zh: '王国边防营', en: 'Royal Frontier Camp' },
    shortName: { zh: '王国边防营', en: 'Royal Frontier Camp' },
    factionBadge: { zh: '王国军驻守', en: 'Kingdom Army' },
    locationDesc: {
      zh: '南门官道旁的王国军边防营垒。由手持钢斧的强悍战士型营将领军，配盾兵与巡骑固守营门。',
      en: 'A fortified royal frontier camp commanded by a steel-axe veteran backed by shieldguards and riders.'
    },
    objectiveText: {
      zh: '击破「边防钢斧将·哈伦」',
      en: 'Defeat Frontier Axe Captain Haren'
    },
    defeatText: {
      zh: '我方全员撤退，或超过 14 回合',
      en: 'All allies retreat, or Turn exceeds 14'
    },
    rewardText: {
      zh: '胜利掉落：银武器 · 有机会掉落转职书',
      en: 'Clear Reward: Silver Weapons · Promotion Seal chance'
    },
    requirementText: {
      zh: '全体同伴均可讨伐',
      en: 'Open to all companions'
    },
    victoryType: 'defeat_boss',
    requiresPromoted: false,
    maxTurns: 14,
    battleBg: 'assets/ui/battle-bg-ashgate.webp',
    leadChoices: ['leo', 'sylvie', 'marta', 'theodore', 'nicole', 'barton'],
    defaultLead: 'marta',
    openingLine: {
      zh: '「前面是王国军边防营，营将握着沉重的钢斧！用剑克斧、借矮墙和树林周旋！」',
      en: '"Royal frontier camp ahead! Their captain wields a heavy steel axe — play swords against axes and use the walls for cover!"'
    },
    // 17 cols x 11 rows
    grid: [
      '###MM===G===MM###',
      '##M.WW=====WW.M##',
      '#.FF..=====..FF.#',
      '#.F.W.==.==.W.F.#',
      '#...W.=====.W...#',
      '##.FF.=====.FF.##',
      '#.F...W===W...F.#',
      '#..W..=====..W..#',
      '##....=====....##',
      '###...=====...###',
      '###...=====...###'
    ],
    playerSlots: [
      { x: 6,  y: 9  },
      { x: 8,  y: 9  },
      { x: 10, y: 9  },
      { x: 7,  y: 10 },
      { x: 8,  y: 10 },
      { x: 9,  y: 10 }
    ],
    enemies: [
      { id: 's2_boss', template: 'kingdom_axe_boss', x: 8,  y: 0, aiMode: 'guard' },
      { id: 's2_arm1', template: 'kingdom_armor',    x: 7,  y: 2, aiMode: 'guard' },
      { id: 's2_arm2', template: 'kingdom_armor',    x: 9,  y: 2, aiMode: 'guard' },
      { id: 's2_bow1', template: 'kingdom_bow',      x: 11, y: 3, aiMode: 'guard' },
      { id: 's2_bow2', template: 'kingdom_bow',      x: 5,  y: 3, aiMode: 'guard' },
      { id: 's2_cav1', template: 'kingdom_cavalier', x: 5,  y: 5, aiMode: 'aggressive' },
      { id: 's2_cav2', template: 'kingdom_cavalier', x: 11, y: 5, aiMode: 'aggressive' },
      { id: 's2_arm3', template: 'kingdom_armor',    x: 8,  y: 6, aiMode: 'aggressive' }
    ]
  },

  {
    id: 'south_regent',
    category: 'south',
    order: 3,
    legacyName: { zh: '原：地下城三', en: 'Former: Dungeon III' },
    name: { zh: '摄政亲卫关隘', en: "Regent's Guard Pass" },
    shortName: { zh: '摄政亲卫关隘', en: "Regent's Guard Pass" },
    factionBadge: { zh: '摄政亲卫把守', en: "Regent's Guard" },
    locationDesc: {
      zh: '维克托公爵亲卫扼守的南门石桥险关，仅对已转职同伴开放（本场出战同伴自动启用转职加成）。',
      en: "Duke Victor's elite guard pass beyond the stone bridge. Restricted to promoted companions (promotion bonuses active)."
    },
    objectiveText: {
      zh: '击破「亲卫百夫长·卡尔文」',
      en: 'Defeat Guard Centurion Calvin'
    },
    defeatText: {
      zh: '我方全员撤退，或超过 15 回合',
      en: 'All allies retreat, or Turn exceeds 15'
    },
    rewardText: {
      zh: '胜利随机获得：必杀或特效兵器',
      en: 'Clear Reward: Random Killer or Special-Effect Weapon'
    },
    requirementText: {
      zh: '仅已转职同伴可挑战（已启用转职加成）',
      en: 'Promoted companions only (Promotion Bonus Active)'
    },
    victoryType: 'defeat_boss',
    requiresPromoted: true,
    maxTurns: 15,
    battleBg: 'assets/ui/battle-bg-bridge.webp',
    leadChoices: ['leo', 'sylvie', 'marta', 'theodore', 'nicole', 'barton'],
    defaultLead: 'barton',
    openingLine: {
      zh: '「石桥对面就是维克托公爵的摄政亲卫关隘！唯有转职精锐方能破关，稳扎稳打推进！」',
      en: '"Duke Victor’s Regent Guard holds the stone pass ahead. Only promoted veterans can breach this line — advance carefully!"'
    },
    // 18 cols x 12 rows
    grid: [
      '####MM==G===MM####',
      '###MFF======FFM###',
      '##.FF.W====W.FF.##',
      '##.F..======..F.##',
      '~~~~~~BBBBBB~~~~~~',
      '~~~~~~BBBBBB~~~~~~',
      '##.F..======..F.##',
      '##.FF.W====W.FF.##',
      '###S..======..S###',
      '###...======...###',
      '####..======..####',
      '####..======..####'
    ],
    playerSlots: [
      { x: 7,  y: 9  },
      { x: 8,  y: 9  },
      { x: 9,  y: 9  },
      { x: 10, y: 9  },
      { x: 8,  y: 10 },
      { x: 9,  y: 10 }
    ],
    enemies: [
      { id: 's3_boss', template: 'regent_boss',     x: 8,  y: 0, aiMode: 'guard' },
      { id: 's3_ra1',  template: 'regent_armor',    x: 8,  y: 4, aiMode: 'guard' },
      { id: 's3_ra2',  template: 'regent_armor',    x: 9,  y: 4, aiMode: 'guard' },
      { id: 's3_rc1',  template: 'regent_cavalier', x: 6,  y: 2, aiMode: 'aggressive' },
      { id: 's3_rc2',  template: 'regent_cavalier', x: 11, y: 2, aiMode: 'aggressive' },
      { id: 's3_as1',  template: 'assassin_blade',  x: 6,  y: 6, aiMode: 'aggressive' },
      { id: 's3_as2',  template: 'assassin_blade',  x: 11, y: 6, aiMode: 'aggressive' },
      { id: 's3_bw1',  template: 'assassin_bow',    x: 10, y: 1, aiMode: 'guard' }
    ]
  }
];

export function parseMapGrid(mapDef) {
  const rows = mapDef.grid.length;
  const cols = mapDef.grid[0].length;
  const tiles = [];
  for (let y = 0; y < rows; y++) {
    const rowStr = mapDef.grid[y];
    const row = [];
    for (let x = 0; x < cols; x++) {
      const ch = rowStr[x] || '.';
      row.push(CODE_TO_TERRAIN[ch] || 'plain');
    }
    tiles.push(row);
  }
  return { rows, cols, tiles };
}
