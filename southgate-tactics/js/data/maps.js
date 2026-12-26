/**
 * Hope Town / 希望镇 — 9 Escalating South Gate Stronghold Maps (Lv.3 -> Lv.40)
 *
 * Level progression: 3 · 5 · 10 · 15 · 20 · 25 · 30 · 35 · 40
 * Three South Gate strongholds × 3 escalating stages each = 9 maps.
 * Reward across all 9 stages: 获得功勋 / Earn Merit.
 *
 * Grid codes:
 *   . = Plain (平地)       = = Road (土路)        F = Forest (树林)
 *   S = Snow Slope (雪坡)  M = Mountain (山地)    W = Ruined Wall (断墙)
 *   B = Stone Bridge (石桥) G = Gatehouse (关隘)  ~ = River (急流)
 *   # = Cliff (峭壁)
 */

import { CODE_TO_TERRAIN } from './terrains.js?v=20261223s';

export const SOUTH_GATE_TIERS = [
  { id: 1, name: { zh: 'Ⅰ · 石门哨所 (Lv.3–10)',   en: 'I · Stonegate (Lv.3–10)' } },
  { id: 2, name: { zh: 'Ⅱ · 王国边防营 (Lv.15–25)', en: 'II · Frontier Camp (Lv.15–25)' } },
  { id: 3, name: { zh: 'Ⅲ · 摄政亲卫关隘 (Lv.30–40)', en: "III · Regent's Pass (Lv.30–40)" } }
];

export const SOUTH_GATE_MAPS = [
  // ==================== STAGE 1 — Lv.3 (石门外道) ====================
  {
    id: 'sg_01',
    tier: 1,
    order: 1,
    recLevel: 3,
    name: { zh: '第 1 关 · 石门外道', en: 'Stage 1 · Stonegate Trail' },
    shortName: { zh: '1·石门外道', en: '1·Stonegate Trail' },
    factionBadge: { zh: '山贼', en: 'Bandits' },
    tags: [{ zh: '铁器游哨', en: 'Iron Patrol' }],
    locationDesc: {
      zh: '石门哨所外围林道。几名山贼游哨守在土路两侧，适合借树林掩护与武器三角先声夺人。',
      en: 'Outer trail before Stonegate Outpost. Bandit scouts hold the road — use forests and the weapon triangle.'
    },
    objectiveText: { zh: '击破「山贼哨长·雷克」', en: 'Defeat Bandit Lookout Reck' },
    defeatText: { zh: '我方全员撤退，或超过 12 回合', en: 'All allies retreat, or Turn exceeds 12' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 12,
    battleBg: '../assets/ui/battle-bg-outskirts.webp',
    openingLine: {
      zh: '「前面只是哨所外围的游哨，借路旁树林站稳脚跟，用武器克制逐个击破！」',
      en: '"Bandit scouts ahead on the outer road. Hold the treeline and break them with weapon advantage!"'
    },
    // 21 x 14
    grid: [
      '######MM..=...MM#####',
      '###MFF..==G==..FM####',
      '##F....==...==..FF.##',
      '#..F.===..FF.===...M#',
      '#.F..=..F.MMF..=..FF#',
      '#...==.F.M##M..==...#',
      '##..=...M###M.F.==.F#',
      '#F..==...M#M..F..=.F#',
      '#..F.==...M...====..#',
      '#FF...===....==..FF.#',
      '##..FF..======..F..##',
      '###....F..=...F...###',
      '####M....===....M####',
      '######F..===..FM#####'
    ],
    playerSlots: [
      { x: 10, y: 12 }, { x: 9, y: 12 }, { x: 11, y: 12 }, { x: 10, y: 13 }, { x: 9, y: 13 }, { x: 11, y: 13 }
    ],
    enemies: [
      { id: 'm1_boss', template: 'bandit_scout_boss', level: 4, weaponId: 'iron_axe',   x: 10, y: 1, aiMode: 'guard' },
      { id: 'm1_swd1', template: 'bandit_sword',      level: 3, weaponId: 'iron_sword', x: 5, y: 2, aiMode: 'aggressive' },
      { id: 'm1_axe1', template: 'bandit_axe',        level: 3, weaponId: 'iron_axe',   x: 15, y: 2, aiMode: 'aggressive' },
      { id: 'm1_bow1', template: 'bandit_bow',        level: 3, weaponId: 'iron_bow',   x: 9, y: 2, aiMode: 'guard' },
      { id: 'm1_axe2', template: 'bandit_axe',        level: 2, weaponId: 'iron_axe',   x: 5, y: 6, aiMode: 'aggressive' },
      { id: 'm1_swd2', template: 'bandit_sword',      level: 2, weaponId: 'iron_sword', x: 16, y: 6, aiMode: 'aggressive' }
    ]
  },

  // ==================== STAGE 2 — Lv.5 (山口乱林) ====================
  {
    id: 'sg_02',
    tier: 1,
    order: 2,
    recLevel: 5,
    name: { zh: '第 2 关 · 山口乱林', en: 'Stage 2 · Pine Pass Ambush' },
    shortName: { zh: '2·山口乱林', en: '2·Pine Pass' },
    factionBadge: { zh: '山贼', en: 'Bandits' },
    tags: [{ zh: '雪坡窄道', en: 'Snow Choke' }, { zh: '双侧包夹', en: 'Flankers' }],
    locationDesc: {
      zh: '通往石门前的雪坡密林。山贼头目巴克在林道设伏，两侧弓手居高狙击，推进切忌脱节。',
      en: 'Snowy timberland before Stonegate. Bandit Boss Buck ambushes from both flanks with archer support.'
    },
    objectiveText: { zh: '击破「林道匪首·巴克」', en: 'Defeat Bandit Boss Buck' },
    defeatText: { zh: '我方全员撤退，或超过 14 回合', en: 'All allies retreat, or Turn exceeds 14' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 14,
    battleBg: '../assets/ui/battle-bg-bridge.webp',
    openingLine: {
      zh: '「雪坡会拖慢骑兵和步兵脚步，林子里还藏着弓手！注意看敌军威胁范围再推进。」',
      en: '"Snow slopes slow our advance and archers hide in the pines. Check the danger zone before pushing!"'
    },
    // 22 x 15
    grid: [
      '####MSS...M###M...M###',
      '##FF..S.F.M##MF.G=.F##',
      '#...FF===..MM.===..S##',
      '#F.====.==...==..FF..#',
      '#..=..FF.=====.F..SS.#',
      '#SF=..FM..FF..FMS..FF#',
      '#..==..M#M...M##M....#',
      '#F..==..M..F..M..S.F.#',
      '##.F.==..FFF..====..F#',
      '##....===...===.S.F..#',
      '#..FF...=====..SF..F.#',
      '#.S....F.=.F..MM..SF##',
      '##..F...==..SSM..F.###',
      '###....===....F.M#####',
      '####F..===.FF.M#######'
    ],
    playerSlots: [
      { x: 8, y: 13 }, { x: 7, y: 13 }, { x: 9, y: 13 }, { x: 8, y: 14 }, { x: 7, y: 14 }, { x: 9, y: 14 }
    ],
    enemies: [
      { id: 'm2_boss', template: 'bandit_boss',  level: 6, weaponId: 'copper_axe', x: 16, y: 1, aiMode: 'guard' },
      { id: 'm2_bow1', template: 'bandit_bow',   level: 5, weaponId: 'iron_bow',   x: 6, y: 5, aiMode: 'guard' },
      { id: 'm2_bow2', template: 'bandit_bow',   level: 5, weaponId: 'iron_bow',   x: 14, y: 4, aiMode: 'guard' },
      { id: 'm2_axe1', template: 'bandit_axe',   level: 5, weaponId: 'copper_axe', x: 3, y: 7, aiMode: 'aggressive' },
      { id: 'm2_swd1', template: 'bandit_sword', level: 5, weaponId: 'iron_sword', x: 18, y: 9, aiMode: 'aggressive' },
      { id: 'm2_axe2', template: 'bandit_axe',   level: 5, weaponId: 'iron_axe',   x: 10, y: 4, aiMode: 'aggressive' },
      { id: 'm2_swd2', template: 'bandit_sword', level: 4, weaponId: 'iron_sword', x: 17, y: 6, aiMode: 'aggressive' }
    ]
  },

  // ==================== STAGE 3 — Lv.10 (石门主关) ====================
  {
    id: 'sg_03',
    tier: 1,
    order: 3,
    recLevel: 10,
    name: { zh: '第 3 关 · 石门主关', en: 'Stage 3 · Stonegate Main Gate' },
    shortName: { zh: '3·石门主关', en: '3·Stonegate' },
    factionBadge: { zh: '山贼占据', en: 'Bandits' },
    tags: [{ zh: '关隘回血', en: 'Gate Heal' }, { zh: '铜铁混编', en: 'Copper Arms' }],
    locationDesc: {
      zh: '石门哨所主关。铁骑匪首坐镇可每回合回血的石门关隘，断墙与林地交错，需集中火力一口气拔关。',
      en: 'Main keep of Stonegate Outpost. The bandit iron rider holds the healing gatehouse behind ruined walls.'
    },
    objectiveText: { zh: '击破「石门匪首·铁骑」', en: 'Defeat the Stonegate Iron Rider' },
    defeatText: { zh: '我方全员撤退，或超过 14 回合', en: 'All allies retreat, or Turn exceeds 14' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 14,
    battleBg: '../assets/ui/battle-bg-stonegate.webp',
    openingLine: {
      zh: '「前面就是石门主关！关隘上的匪首每回合都会休整回血，清开外围后集火一口气拿下！」',
      en: '"Stonegate’s main gate ahead! The rider heals on the gatehouse every turn — clear the vanguard and burst him down!"'
    },
    // 22 x 16
    grid: [
      '######M...==...M######',
      '####M...==G===...M####',
      '##F...W.=....=..W..F##',
      '#F.WWWW.=.WW.=.WWWW.F#',
      '#..W..===.WW.===..W..#',
      '#.F..==..F..F..==..F.#',
      '#..===..M####M..===..#',
      '#F.=..FM######MF..=.F#',
      '#..==...M####M...==..#',
      '##..===..M##M..===..##',
      '#..FF.===....===.FF..#',
      '#..F....======....F..#',
      '##...FF...==...FF...##',
      '###M....F.==.F....M###',
      '#####F...===....F#####',
      '######M..===..M#######'
    ],
    playerSlots: [
      { x: 10, y: 14 }, { x: 9, y: 14 }, { x: 11, y: 14 }, { x: 10, y: 15 }, { x: 9, y: 15 }, { x: 11, y: 15 }
    ],
    enemies: [
      { id: 'm3_boss', template: 'bandit_knight_boss', level: 11, x: 10, y: 1, aiMode: 'guard' },
      { id: 'm3_swd1', template: 'bandit_sword', level: 10, weaponId: 'copper_sword', x: 8, y: 3, aiMode: 'guard' },
      { id: 'm3_axe1', template: 'bandit_axe',   level: 10, weaponId: 'copper_axe',   x: 13, y: 3, aiMode: 'guard' },
      { id: 'm3_bow1', template: 'bandit_bow',   level: 10, weaponId: 'copper_bow',   x: 6, y: 4, aiMode: 'aggressive' },
      { id: 'm3_bow2', template: 'bandit_bow',   level: 10, weaponId: 'copper_bow',   x: 15, y: 4, aiMode: 'aggressive' },
      { id: 'm3_axe2', template: 'bandit_axe',   level: 9,  weaponId: 'copper_axe',   x: 4, y: 8, aiMode: 'aggressive' },
      { id: 'm3_swd2', template: 'bandit_sword', level: 9,  weaponId: 'copper_sword', x: 18, y: 8, aiMode: 'aggressive' },
      { id: 'm3_axe3', template: 'bandit_axe',   level: 9,  weaponId: 'iron_axe',     x: 6, y: 7, aiMode: 'aggressive' }
    ]
  },

  // ==================== STAGE 4 — Lv.15 (官道哨卡) ====================
  {
    id: 'sg_04',
    tier: 2,
    order: 4,
    recLevel: 15,
    name: { zh: '第 4 关 · 官道哨卡', en: "Stage 4 · King's Road Checkpoint" },
    shortName: { zh: '4·官道哨卡', en: '4·Road Checkpoint' },
    factionBadge: { zh: '王国军', en: 'Kingdom Army' },
    tags: [{ zh: '重甲盾墙', en: 'Shield Wall' }, { zh: '两翼巡骑', en: 'Flanking Riders' }],
    locationDesc: {
      zh: '边防营前的官道石桥哨卡。王国军重甲盾兵死守桥面，弩手隔岸点射，巡骑队长率骑兵两翼冲锋。',
      en: 'A fortified river checkpoint before the camp. Royal shieldguards lock the bridge while riders charge the flanks.'
    },
    objectiveText: { zh: '击破「巡骑队长·霍尔德」', en: 'Defeat Patrol Captain Hold' },
    defeatText: { zh: '我方全员撤退，或超过 14 回合', en: 'All allies retreat, or Turn exceeds 14' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 14,
    battleBg: '../assets/ui/battle-bg-bridge.webp',
    openingLine: {
      zh: '「王国军盾墙封住了桥头，后排还有弩弓手！先诱出两翼枪骑，用斧手撕开重甲防线！」',
      en: '"Royal shieldguards hold the bridge with marksmen behind! Bait their flanking riders and crack the armor with axes!"'
    },
    // 24 x 16
    grid: [
      '#####M....F..M#M....M###',
      '##FF...===G==.M..FF...##',
      '#....===..W.=====....F.#',
      '#F.===..WWWW.W..==..F..#',
      '#..=..F....=..F..====..#',
      '#..=..W...==...WW...=..#',
      '~~~B~~~~~~BB~~~~~~~~B~~~',
      '~~~B~~~~~~BB~~~~~~~~B~~~',
      '#.==..F...==..FF....=..#',
      '#..==..F..==..M...===.F#',
      '#F..===...==..M.===..F.#',
      '##....===========..F...#',
      '##.F...F..==..FF.F....##',
      '###..F....==....F...F###',
      '####M....===....FM######',
      '#####M...===..FM########'
    ],
    playerSlots: [
      { x: 10, y: 14 }, { x: 9, y: 14 }, { x: 11, y: 14 }, { x: 10, y: 15 }, { x: 9, y: 15 }, { x: 11, y: 15 }
    ],
    enemies: [
      { id: 'm4_boss', template: 'kingdom_boss',     level: 16, weaponId: 'steel_lance',  x: 10, y: 1, aiMode: 'guard' },
      { id: 'm4_arm1', template: 'kingdom_armor',    level: 15, weaponId: 'copper_lance', x: 10, y: 6, aiMode: 'guard' },
      { id: 'm4_arm2', template: 'kingdom_armor',    level: 15, weaponId: 'copper_lance', x: 11, y: 6, aiMode: 'guard' },
      { id: 'm4_bow1', template: 'kingdom_bow',      level: 15, weaponId: 'copper_bow',   x: 9, y: 5, aiMode: 'guard' },
      { id: 'm4_bow2', template: 'kingdom_bow',      level: 15, weaponId: 'copper_bow',   x: 12, y: 5, aiMode: 'guard' },
      { id: 'm4_cav1', template: 'kingdom_cavalier', level: 15, weaponId: 'copper_lance', x: 3, y: 5, aiMode: 'aggressive' },
      { id: 'm4_cav2', template: 'kingdom_cavalier', level: 15, weaponId: 'copper_lance', x: 20, y: 5, aiMode: 'aggressive' },
      { id: 'm4_axe1', template: 'kingdom_axe',      level: 14, weaponId: 'copper_axe',   x: 7, y: 3, aiMode: 'aggressive' },
      { id: 'm4_cav3', template: 'kingdom_cavalier', level: 15, weaponId: 'steel_lance',  x: 17, y: 4, aiMode: 'aggressive' }
    ]
  },

  // ==================== STAGE 5 — Lv.20 (营外断墙 — 转职分水岭) ====================
  {
    id: 'sg_05',
    tier: 2,
    order: 5,
    recLevel: 20,
    name: { zh: '第 5 关 · 营外断墙', en: 'Stage 5 · Ruined Outskirts' },
    shortName: { zh: '5·营外断墙', en: '5·Ruined Wall' },
    factionBadge: { zh: '王国军 + 赏金', en: 'Kingdom & Bounty' },
    tags: [{ zh: '20级分水岭', en: 'Lv.20 Exam' }, { zh: '破甲克制', en: 'Slayer Arms' }],
    locationDesc: {
      zh: '边防营外的断墙废墟。王国军雇佣南境赏金猎人设伏，敌军首次配备钢武器与破甲/破剑克制武器。',
      en: 'Ruined walls outside the camp. Royal guards hire bounty stalkers — watch out for Steel and Slayer weapons!'
    },
    objectiveText: { zh: '击破「赏金首领·黑羽罗伊」', en: 'Defeat Bounty Chief Roy' },
    defeatText: { zh: '我方全员撤退，或超过 14 回合', en: 'All allies retreat, or Turn exceeds 14' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 14,
    battleBg: '../assets/ui/battle-bg-ashgate.webp',
    openingLine: {
      zh: '「注意敌军装备栏！重甲兵带了破甲枪，赏金猎人速度极快，千万别让脆弱的同伴暴露在两侧断墙口！」',
      en: '"Check enemy weapons! Watch out for Heavy Spears against armor and fast Bounty Stalkers from the ruins!"'
    },
    // 25 x 17
    grid: [
      '##########M....F.M...M###',
      '######M.F....=======G..##',
      '###FF...F.====.WW...==..#',
      '#...WW..===.W..W..F..=..#',
      '#F..W..==...W.F..WW..=.F#',
      '#..W..==.WWWW..WWWW.==..#',
      '#..F.==...W.....F...=..F#',
      '##...=..F..M##M...===.F.#',
      '##FW.=..W.M####M.==..W..#',
      '#..W.==.W..M##M..=.F.W.F#',
      '#..WW.==..F.W..===.WWW..#',
      '#.F....==...W.==......F.#',
      '#...F...=======..F..F..##',
      '#F....===...F...MM...F.##',
      '##...==...F..M.M##M..####',
      '###.===.F...M#######M####',
      '###.===...M##############'
    ],
    playerSlots: [
      { x: 5, y: 15 }, { x: 4, y: 15 }, { x: 6, y: 15 }, { x: 5, y: 16 }, { x: 4, y: 16 }, { x: 6, y: 16 }
    ],
    enemies: [
      { id: 'm5_boss', template: 'bounty_boss',      level: 21, weaponId: 'silver_dagger',      x: 20, y: 1, aiMode: 'guard' },
      { id: 'm5_arm1', template: 'kingdom_armor',    level: 20, weaponId: 'slayer_armor_lance', x: 12, y: 3, aiMode: 'guard' },
      { id: 'm5_arm2', template: 'kingdom_armor',    level: 20, weaponId: 'steel_lance',        x: 20, y: 6, aiMode: 'guard' },
      { id: 'm5_bow1', template: 'bounty_bow',       level: 20, weaponId: 'steel_bow',          x: 13, y: 2, aiMode: 'guard' },
      { id: 'm5_bow2', template: 'bounty_bow',       level: 20, weaponId: 'steel_bow',          x: 19, y: 5, aiMode: 'guard' },
      { id: 'm5_thf1', template: 'bounty_thief',     level: 20, weaponId: 'steel_dagger',       x: 3, y: 8, aiMode: 'aggressive' },
      { id: 'm5_thf2', template: 'bounty_thief',     level: 20, weaponId: 'steel_dagger',       x: 15, y: 11, aiMode: 'aggressive' },
      { id: 'm5_axe1', template: 'kingdom_axe',      level: 20, weaponId: 'slayer_sword',       x: 9, y: 6, aiMode: 'aggressive' },
      { id: 'm5_thf3', template: 'bounty_thief',     level: 19, weaponId: 'steel_dagger',       x: 22, y: 9, aiMode: 'aggressive' },
      { id: 'm5_bow3', template: 'bounty_bow',       level: 19, weaponId: 'steel_bow',          x: 16, y: 4, aiMode: 'aggressive' }
    ]
  },

  // ==================== STAGE 6 — Lv.25 (边防主营 + 第4回合增援) ====================
  {
    id: 'sg_06',
    tier: 2,
    order: 6,
    recLevel: 25,
    name: { zh: '第 6 关 · 边防主营', en: 'Stage 6 · Royal Frontier Camp' },
    shortName: { zh: '6·边防主营', en: '6·Frontier Camp' },
    factionBadge: { zh: '王国军驻守', en: 'Kingdom Army' },
    tags: [{ zh: '回合增援', en: 'Reinforcements' }, { zh: '破甲克制', en: 'Slayer Arms' }],
    locationDesc: {
      zh: '王国军边防主营。边防钢斧将哈伦坐镇主营关隘，营侧第 4 回合将驰来巡骑增援，切勿久拖！',
      en: 'Main frontier camp led by Axe Captain Haren. Flanking royal riders reinforce on Turn 4 — keep pushing!'
    },
    objectiveText: { zh: '击破「边防钢斧将·哈伦」', en: 'Defeat Frontier Axe Captain Haren' },
    defeatText: { zh: '我方全员撤退，或超过 14 回合', en: 'All allies retreat, or Turn exceeds 14' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 14,
    battleBg: '../assets/ui/battle-bg-ashgate.webp',
    openingLine: {
      zh: '「边防主营防线极厚，营侧还会有骑兵增援！先压制前排盾兵与弓手，抓紧机会强攻哈伦！」',
      en: '"Heavy camp garrison ahead, and cavalry reinforcements will flank us! Break the front line and press Haren!"'
    },
    // 25 x 17
    grid: [
      '#####M...F..=..F...M#####',
      '##F.....====G====.....F##',
      '#.WWWW..=..WWW..=..WWWW.#',
      '#..W..===...W...===..W..#',
      '#F.W..=..FF...FF..=..W.F#',
      '#.....=....M#M....=.....#',
      '#.WW..==..M###M..==..WW.#',
      '#..W.F.===.M#M.===.F.W..#',
      '#..W...W.=======.W...W..#',
      '#..W..==..W.=.W..==..W..#',
      '====.==..FW.=.WF..==.====',
      '#..===.F....=....F.===..#',
      '#F...===.FF.=.FF.===...F#',
      '##.F...===========...F.##',
      '###..F....F.=.F....F..###',
      '####M......===......M####',
      '######F....===....F######'
    ],
    playerSlots: [
      { x: 12, y: 15 }, { x: 11, y: 15 }, { x: 13, y: 15 }, { x: 12, y: 16 }, { x: 11, y: 16 }, { x: 13, y: 16 }
    ],
    enemies: [
      { id: 'm6_boss', template: 'kingdom_axe_boss', level: 26, weaponId: 'silver_axe',         x: 12, y: 1, aiMode: 'guard' },
      { id: 'm6_arm1', template: 'kingdom_armor',    level: 25, weaponId: 'silver_lance',       x: 6, y: 4, aiMode: 'guard' },
      { id: 'm6_arm2', template: 'kingdom_armor',    level: 25, weaponId: 'slayer_axe',         x: 18, y: 4, aiMode: 'guard' },
      { id: 'm6_bow1', template: 'kingdom_bow',      level: 25, weaponId: 'steel_bow',          x: 7, y: 3, aiMode: 'guard' },
      { id: 'm6_bow2', template: 'kingdom_bow',      level: 25, weaponId: 'steel_bow',          x: 17, y: 3, aiMode: 'guard' },
      { id: 'm6_cav1', template: 'kingdom_cavalier', level: 25, weaponId: 'silver_lance',       x: 2, y: 9, aiMode: 'aggressive' },
      { id: 'm6_cav2', template: 'kingdom_cavalier', level: 25, weaponId: 'slayer_armor_lance', x: 22, y: 9, aiMode: 'aggressive' },
      { id: 'm6_axe1', template: 'kingdom_axe',      level: 25, weaponId: 'steel_axe',          x: 9, y: 8, aiMode: 'aggressive' },
      { id: 'm6_arm3', template: 'kingdom_armor',    level: 24, weaponId: 'steel_lance',        x: 15, y: 8, aiMode: 'aggressive' },
      { id: 'm6_axe2', template: 'kingdom_axe',      level: 24, weaponId: 'slayer_sword',       x: 13, y: 4, aiMode: 'aggressive' },
      { id: 'm6_heal1', template: 'field_priest', level: 25, weaponId: 'wood_staff', x: 12, y: 4, aiMode: 'support' }
    ],
    reinforcements: [
      {
        turn: 4,
        message: { zh: '警报：王国军巡骑援军从东西两翼杀出！', en: 'Alert: Royal Outrider reinforcements arrive on both flanks!' },
        units: [
          { id: 'm6_rf1', template: 'kingdom_cavalier', level: 25, weaponId: 'silver_lance', x: 0, y: 10, aiMode: 'aggressive' },
          { id: 'm6_rf2', template: 'kingdom_cavalier', level: 25, weaponId: 'silver_lance', x: 24, y: 10, aiMode: 'aggressive' }
        ]
      }
    ]
  },

  // ==================== STAGE 7 — Lv.30 (石桥防线 + 破甲克制 + 增援) ====================
  {
    id: 'sg_07',
    tier: 3,
    order: 7,
    recLevel: 30,
    name: { zh: '第 7 关 · 石桥防线', en: 'Stage 7 · Stone Bridge Line' },
    shortName: { zh: '7·石桥防线', en: '7·Stone Bridge' },
    factionBadge: { zh: '摄政亲卫', en: "Regent's Guard" },
    tags: [{ zh: '窄桥强攻', en: 'Bridge Choke' }, { zh: '破甲/破骑', en: 'Slayer Threat' }, { zh: '增援', en: 'Reinforcements' }],
    locationDesc: {
      zh: '摄政亲卫关隘外围石桥。亲卫重甲携银枪与破甲/破骑兵器封死双桥咽喉，硬冲极易折损。',
      en: "Outer stone bridge of Regent's Pass. Guard armors lock the bridge with Silver & Slayer weapons."
    },
    objectiveText: { zh: '击破「亲卫盾将·加文」', en: 'Defeat Guard Warden Gavin' },
    defeatText: { zh: '我方全员撤退，或超过 15 回合', en: 'All allies retreat, or Turn exceeds 15' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 15,
    battleBg: '../assets/ui/battle-bg-bridge.webp',
    openingLine: {
      zh: '「亲卫在石桥上备了破甲枪和破枪剑，单靠重甲或骑兵顶桥会被反克！善用弓手和斧手交替推进！」',
      en: '"Regent Guards carry Heavy Spears and Horseslayers on the bridge! Rotate archers and axemen carefully!"'
    },
    // 27 x 18
    grid: [
      '###M.F....=..=..=....F.M###',
      '##M....======G=======....M#',
      '#F...===..W.....W..===..FF#',
      '#...==..WWW..F..WWW..==...#',
      '#F..=..F...M###M...F..=.FF#',
      '#...==..F...M#M...F..==...#',
      '#F...==..WW..M..WW..==..F.#',
      '~~~~~BB~~~~~~~~~~~~~BB~~~~~',
      '~~~~~BB~~~~~~~~~~~~~BB~~~~~',
      '~~~~~BB~~~~~~~~~~~~~BB~~~~~',
      '#F...==...M#####M...==...F#',
      '#..===.F...M###M...F.===..#',
      '#..=.FF.==..M#M..==.FF.=..#',
      '#..========..M..========..#',
      '#F....F.===========.F....F#',
      '##..FF.....F.=.F.....FF..##',
      '####...F....===....F...####',
      '#####M...F..===..F...M#####'
    ],
    playerSlots: [
      { x: 13, y: 16 }, { x: 12, y: 16 }, { x: 14, y: 16 }, { x: 13, y: 17 }, { x: 12, y: 17 }, { x: 14, y: 17 }
    ],
    enemies: [
      { id: 'm7_boss', template: 'regent_shield_boss', level: 31, weaponId: 'silver_lance',       x: 13, y: 1, aiMode: 'guard' },
      { id: 'm7_ra1',  template: 'regent_armor',       level: 30, weaponId: 'slayer_armor_lance', x: 5, y: 7, aiMode: 'guard' },
      { id: 'm7_ra2',  template: 'regent_armor',       level: 30, weaponId: 'silver_lance',       x: 6, y: 7, aiMode: 'guard' },
      { id: 'm7_ra3',  template: 'regent_armor',       level: 30, weaponId: 'slayer_axe',         x: 20, y: 7, aiMode: 'guard' },
      { id: 'm7_ra4',  template: 'regent_armor',       level: 30, weaponId: 'silver_lance',       x: 21, y: 7, aiMode: 'guard' },
      { id: 'm7_rc1',  template: 'regent_cavalier',    level: 30, weaponId: 'silver_lance',       x: 3, y: 11, aiMode: 'aggressive' },
      { id: 'm7_rc2',  template: 'regent_cavalier',    level: 30, weaponId: 'silver_lance',       x: 23, y: 11, aiMode: 'aggressive' },
      { id: 'm7_bw1',  template: 'assassin_bow',       level: 30, weaponId: 'silver_bow',         x: 6, y: 6, aiMode: 'guard' },
      { id: 'm7_bw2',  template: 'assassin_bow',       level: 30, weaponId: 'silver_bow',         x: 20, y: 6, aiMode: 'guard' },
      { id: 'm7_as1',  template: 'assassin_blade',     level: 30, weaponId: 'slayer_lance',       x: 4, y: 4, aiMode: 'aggressive' },
      { id: 'm7_as2',  template: 'assassin_blade',     level: 30, weaponId: 'slayer_armor',       x: 22, y: 4, aiMode: 'aggressive' },
      { id: 'm7_heal1', template: 'field_priest', level: 30, weaponId: 'wood_staff', x: 5, y: 5, aiMode: 'support' },
      { id: 'm7_heal2', template: 'field_priest', level: 30, weaponId: 'wood_staff', x: 21, y: 5, aiMode: 'support' }
    ],
    reinforcements: [
      {
        turn: 4,
        message: { zh: '警报：摄政亲卫枪骑援军自北关驰援！', en: "Alert: Regent's Guard riders reinforce from the northern gate!" },
        units: [
          { id: 'm7_rf1', template: 'regent_cavalier', level: 30, weaponId: 'silver_lance', x: 10, y: 0, aiMode: 'aggressive' },
          { id: 'm7_rf2', template: 'regent_cavalier', level: 30, weaponId: 'silver_lance', x: 16, y: 0, aiMode: 'aggressive' }
        ]
      }
    ]
  },

  // ==================== STAGE 8 — Lv.35 (暗影回廊 — 全员断风步 + 必杀武器) ====================
  {
    id: 'sg_08',
    tier: 3,
    order: 8,
    recLevel: 35,
    name: { zh: '第 8 关 · 暗影回廊', en: 'Stage 8 · Shadow Corridor' },
    shortName: { zh: '8·暗影回廊', en: '8·Shadow Corridor' },
    factionBadge: { zh: '黑衣死士', en: 'Black-Clad' },
    tags: [{ zh: '全员断风步', en: 'Wind-Sever Step' }, { zh: '必杀 30% 威胁', en: 'Killer Crit!' }, { zh: '双波增援', en: '2 Waves' }],
    locationDesc: {
      zh: '关隘内侧的雪夜密林。黑衣死士全员施展「断风步」且部分持有必杀剑/必杀弓，随时可能暴击追击秒人。',
      en: 'Snowy night forest inside the pass. Every Black-Clad uses Wind-Sever Step — beware 30% Crit Killer weapons!'
    },
    objectiveText: { zh: '击破「暗银面具死士·影刃」', en: 'Defeat Silver-Mask Shadowblade' },
    defeatText: { zh: '我方全员撤退，或超过 15 回合', en: 'All allies retreat, or Turn exceeds 15' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_boss',
    maxTurns: 15,
    battleBg: '../assets/ui/battle-bg-outskirts.webp',
    openingLine: {
      zh: '「满林子都是黑衣死士！他们全都会『断风步』，还握着必杀兵器——打开红区看死射程，先秒持必杀武器的人！」',
      en: '"Assassins everywhere — Wind-Sever Step and Killer weapons! Toggle Danger Zone and focus down Killer users first!"'
    },
    // 28 x 18
    grid: [
      '###M....M####M.......M######',
      '##F..G===..M.F.S..F...M#####',
      '#..===.W==...===..WW...FF.##',
      '#F.=..WW.=====.==.W..F....F#',
      '#..==...F...F...===..SS..F.#',
      '#F..==.FM#M...FF..====...F.#',
      '#.F..=.M###M...F..M..==...F#',
      '#...==..M#M..SS..M#M..==.F.#',
      '#F.==.F..M..F...M###M..=..F#',
      '#..=...FF..WW.==.M#M...=.F.#',
      '#.F===..SS.W.===..M...==...#',
      '#....==..FF.==.==.F..==..F.#',
      '#F..F.=======.F.======.F...#',
      '#..SS...W..F..SS...=....F..#',
      '##..F..WW....M.FF..===....F#',
      '###...F..F..M#M...F..==.F.##',
      '#####M.....M####M...===..###',
      '#########M########M.===.####'
    ],
    playerSlots: [
      { x: 21, y: 16 }, { x: 20, y: 16 }, { x: 22, y: 16 }, { x: 21, y: 17 }, { x: 20, y: 17 }, { x: 22, y: 17 }
    ],
    enemies: [
      { id: 'm8_boss', template: 'assassin_boss',  level: 36, weaponId: 'killer_sword', x: 5, y: 1, aiMode: 'guard' },
      { id: 'm8_bw1',  template: 'assassin_bow',   level: 35, weaponId: 'killer_bow',   x: 6, y: 2, aiMode: 'guard' },
      { id: 'm8_bw2',  template: 'assassin_bow',   level: 35, weaponId: 'killer_bow',   x: 13, y: 3, aiMode: 'guard' },
      { id: 'm8_as1',  template: 'assassin_blade', level: 35, weaponId: 'shadow_blade', x: 2, y: 8, aiMode: 'aggressive' },
      { id: 'm8_as2',  template: 'assassin_blade', level: 35, weaponId: 'shadow_blade', x: 8, y: 10, aiMode: 'aggressive' },
      { id: 'm8_as3',  template: 'assassin_blade', level: 35, weaponId: 'killer_sword', x: 15, y: 8, aiMode: 'aggressive' },
      { id: 'm8_as4',  template: 'assassin_blade', level: 35, weaponId: 'slayer_armor', x: 24, y: 9, aiMode: 'aggressive' },
      { id: 'm8_as5',  template: 'assassin_blade', level: 35, weaponId: 'slayer_lance', x: 20, y: 4, aiMode: 'aggressive' },
      { id: 'm8_bw3',  template: 'assassin_bow',   level: 34, weaponId: 'silver_bow',   x: 9, y: 4, aiMode: 'aggressive' },
      { id: 'm8_bw4',  template: 'assassin_bow',   level: 34, weaponId: 'silver_bow',   x: 17, y: 5, aiMode: 'aggressive' },
      { id: 'm8_as6',  template: 'assassin_blade', level: 35, weaponId: 'shadow_blade', x: 12, y: 11, aiMode: 'aggressive' },
      { id: 'm8_heal1', template: 'field_bishop', level: 35, weaponId: 'far_staff', x: 7, y: 2, aiMode: 'support' }
    ],
    reinforcements: [
      {
        turn: 3,
        message: { zh: '暗影骤起：黑衣死士从林间两侧切入！', en: 'Shadows stir: Black-Clad assassins emerge from the forest flanks!' },
        units: [
          { id: 'm8_rf1', template: 'assassin_blade', level: 35, weaponId: 'shadow_blade', x: 1, y: 12, aiMode: 'aggressive' },
          { id: 'm8_rf2', template: 'assassin_blade', level: 35, weaponId: 'shadow_blade', x: 26, y: 12, aiMode: 'aggressive' }
        ]
      },
      {
        turn: 6,
        message: { zh: '警报：黑衣暗箭手增援抵达北口！', en: 'Alert: Black-Clad marksmen reinforce from the north!' },
        units: [
          { id: 'm8_rf3', template: 'assassin_bow', level: 35, weaponId: 'silver_bow', x: 5, y: 0, aiMode: 'aggressive' },
          { id: 'm8_rf4', template: 'assassin_bow', level: 35, weaponId: 'silver_bow', x: 17, y: 0, aiMode: 'aggressive' }
        ]
      }
    ]
  },

  // ==================== STAGE 9 — Lv.40 (亲卫终关 — 满级 40 级双指挥官要塞终战) ====================
  {
    id: 'sg_09',
    tier: 3,
    order: 9,
    recLevel: 40,
    name: { zh: '第 9 关 · 亲卫终关', en: "Stage 9 · Regent's Inner Citadel" },
    shortName: { zh: '9·亲卫终关', en: '9·Inner Citadel' },
    factionBadge: { zh: '亲卫 + 死士', en: 'Regent & Black-Clad' },
    tags: [{ zh: 'Lv.40 终局', en: 'Lv.40 Finale' }, { zh: '双指挥官', en: 'Dual Bosses' }, { zh: '必杀/特效/双波增援', en: 'Full Pressure' }],
    locationDesc: {
      zh: '南门最深处的摄政亲卫主关。亲卫百夫长卡尔文与暗银面具统领幽枭联手死守双关隘，满级 40 级终局试炼。',
      en: "Innermost citadel of Regent's Pass. Centurion Calvin and Commander Owl hold twin gatehouses — ultimate Lv.40 test."
    },
    objectiveText: { zh: '击破双指挥官「卡尔文」与「幽枭」', en: 'Defeat BOTH Commanders: Calvin & Owl' },
    defeatText: { zh: '我方全员撤退，或超过 18 回合', en: 'All allies retreat, or Turn exceeds 18' },
    rewardText: { zh: '获得功勋', en: 'Earn Merit' },
    victoryType: 'defeat_all_bosses',
    maxTurns: 18,
    battleBg: '../assets/ui/battle-bg-stonegate.webp',
    openingLine: {
      zh: '「这就是南门最深处的摄政亲卫终关！百夫长卡尔文与暗银统领幽枭同在关内——全员协同，一步都错不得！」',
      en: '"The inner citadel! Centurion Calvin and Commander Owl both command the garrison — coordinate every single unit!"'
    },
    // 30 x 20
    grid: [
      '#####M..=..M######M..=..M#####',
      '###F....G====M##M====G....F###',
      '##...WW.=.W.======.W.=.WW...##',
      '#..F.W.==.W...==...W.==.W.F..#',
      '#....===.WW.F.==.F.WW.===....#',
      '#.WW.=.....M..==..M.....=.WW.#',
      '#....==.F.M#M.==.M#M.F.==....#',
      '#..F..==.M###M==M###M.==..F..#',
      '#F.....=..M#M.==.M#M..=.....F#',
      '~~~~~~BB~~~~~~BB~~~~~~BB~~~~~~',
      '~~~~~~BB~~~~~~BB~~~~~~BB~~~~~~',
      '#F....==..WW..==..WW..==....F#',
      '#...===.F..W..==..W..F.===...#',
      '#F.==..F..M..====..M..F..==.F#',
      '#..=...F.M#M.=..=.M#M.F...=..#',
      '#..====...M.==..==.M...====..#',
      '#.F...=======.FF.=======...F.#',
      '#F..FF....F.======.F....FF..F#',
      '##...F..F....===.....F..F...##',
      '####M......F.===.F......M#####'
    ],
    playerSlots: [
      { x: 14, y: 18 }, { x: 13, y: 18 }, { x: 15, y: 18 }, { x: 14, y: 19 }, { x: 13, y: 19 }, { x: 15, y: 19 }
    ],
    enemies: [
      // Dual Lv.40 Commanders on twin healing gatehouses!
      { id: 'm9_boss1', template: 'regent_boss',          level: 40, weaponId: 'killer_lance',       x: 8, y: 1, aiMode: 'guard' },
      { id: 'm9_boss2', template: 'assassin_finale_boss', level: 40, weaponId: 'killer_sword',       x: 21, y: 1, aiMode: 'guard' },
      // Inner fortress guard
      { id: 'm9_bw1',   template: 'assassin_bow',         level: 39, weaponId: 'killer_bow',         x: 9, y: 4, aiMode: 'guard' },
      { id: 'm9_bw2',   template: 'assassin_bow',         level: 39, weaponId: 'killer_bow',         x: 20, y: 4, aiMode: 'guard' },
      { id: 'm9_rc1',   template: 'regent_cavalier',      level: 39, weaponId: 'silver_lance',       x: 3, y: 13, aiMode: 'aggressive' },
      { id: 'm9_rc2',   template: 'regent_cavalier',      level: 39, weaponId: 'silver_lance',       x: 26, y: 13, aiMode: 'aggressive' },
      // Bridge blockade with Slayer coverage
      { id: 'm9_ra1',   template: 'regent_armor',         level: 39, weaponId: 'slayer_armor_lance', x: 7, y: 9, aiMode: 'guard' },
      { id: 'm9_ra2',   template: 'regent_armor',         level: 39, weaponId: 'silver_lance',       x: 14, y: 9, aiMode: 'guard' },
      { id: 'm9_ra3',   template: 'regent_armor',         level: 38, weaponId: 'slayer_axe',         x: 22, y: 9, aiMode: 'guard' },
      // Outer vanguard & Wind-Sever flankers
      { id: 'm9_as1',   template: 'assassin_blade',       level: 39, weaponId: 'slayer_lance',       x: 10, y: 11, aiMode: 'aggressive' },
      { id: 'm9_as2',   template: 'assassin_blade',       level: 39, weaponId: 'slayer_armor',       x: 19, y: 11, aiMode: 'aggressive' },
      { id: 'm9_as3',   template: 'assassin_blade',       level: 38, weaponId: 'shadow_blade',       x: 15, y: 6, aiMode: 'aggressive' },
      { id: 'm9_heal1', template: 'field_bishop', level: 40, weaponId: 'silver_staff', x: 8, y: 3, aiMode: 'support' },
      { id: 'm9_heal2', template: 'field_bishop', level: 40, weaponId: 'silver_staff', x: 21, y: 3, aiMode: 'support' }
    ],
    reinforcements: [
      {
        turn: 4,
        message: { zh: '警报：黑衣死士增援从南侧密林夹击！', en: 'Alert: Black-Clad reinforcements flank from the southern woods!' },
        units: [
          { id: 'm9_rf1', template: 'assassin_blade', level: 39, weaponId: 'shadow_blade', x: 2, y: 17, aiMode: 'aggressive' },
          { id: 'm9_rf2', template: 'assassin_blade', level: 39, weaponId: 'shadow_blade', x: 27, y: 17, aiMode: 'aggressive' }
        ]
      },
      {
        turn: 7,
        message: { zh: '警报：摄政亲卫精锐增援涌出内关！', en: "Alert: Elite Regent's Guard reinforcements surge from the inner gate!" },
        units: [
          { id: 'm9_rf3', template: 'regent_cavalier', level: 40, weaponId: 'silver_lance', x: 8, y: 0, aiMode: 'aggressive' },
          { id: 'm9_rf4', template: 'regent_cavalier', level: 40, weaponId: 'silver_lance', x: 21, y: 0, aiMode: 'aggressive' }
        ]
      }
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
  return { rows, cols, tiles, campaign: mapDef.order, winter: mapDef.order === 2 || mapDef.tier === 3 };
}

