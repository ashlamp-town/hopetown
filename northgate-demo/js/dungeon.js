/* Praise Tomorrow - Chapter 1 Pure 12-Room Hardcore Extraction Gauntlet (No Chests / No Campfire / No Easter Eggs / Room 7 Coward Exit) */
window.PTD = window.PTD || {};

PTD.Dungeon = (() => {
  const GROUND_Y = 446;

  // ==================== PROLOGUE: 3-MAP FIRE-NIGHT ESCAPE GAUNTLET (金库火夜 · 三幕爽快连战) ====================
  const PROLOGUE_ROOMS = [
    {
      id: "prologue-r1", num: 1, shortName: "1·金库火廊",
      title: "序章 1 / 3 · 金库火廊（星芒初解放）",
      subtitle: "王储星芒铜坠临时解放全技能！横扫黑衣死士先锋，冲向王城暗道！",
      worldWidth: 2150, lootMult: 1.0,
      bgOpt: "../assets/fields/prologue-r1-vault.webp", bgFallback: "../assets/fields/prologue-r1-vault.webp", moteColor: "#ffd859",
      leftRoom: null, rightRoom: "prologue-r2",
      props: [
        { id: "pr1p1", propId: "gothic-balcony", x: 430, y: 316, w: 312, h: 110, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 34, platInsetX: 12 },
        { id: "pr1p2", propId: "gothic-balcony", x: 920, y: 222, w: 312, h: 110, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 34, platInsetX: 12 },
        { id: "pr1p3", propId: "gothic-balcony", x: 1410, y: 316, w: 312, h: 110, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 34, platInsetX: 12 },
        { id: "pr1f1", propId: "fg-foliage", x: 160, y: 456, w: 430, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "pr1f2", propId: "fg-foliage", x: 1240, y: 456, w: 430, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "prologue-blade", x: 520, y: GROUND_Y },
        { type: "prologue-bow", x: 585, y: 350 },
        { type: "prologue-blade", x: 760, y: GROUND_Y },
        { type: "prologue-bow", x: 1075, y: 256 },
        { type: "prologue-blade", x: 1060, y: GROUND_Y, isElite: true, customName: "火夜影刃卫" },
        { type: "prologue-blade", x: 1320, y: GROUND_Y },
        { type: "prologue-bow", x: 1565, y: 350 },
        { type: "prologue-blade", x: 1640, y: GROUND_Y, isElite: true, customName: "金库断风卫" },
        { type: "prologue-blade", x: 1810, y: GROUND_Y }
      ]
    },
    {
      id: "prologue-r2", num: 2, shortName: "2·王城暗道",
      title: "序章 2 / 3 · 王城暗道（双波断风截杀）",
      subtitle: "⚠️ 死士主力设伏！尽情施展天降圣剑雨 [I]、升龙破 [O] 与完美弹反处决杀穿伏兵！",
      worldWidth: 2050, lootMult: 1.0,
      bgOpt: "../assets/fields/prologue-r2-corridor.webp", bgFallback: "../assets/fields/prologue-r2-corridor.webp", moteColor: "#c59cff",
      leftRoom: "prologue-r1", rightRoom: "prologue-r3",
      ambushWaves: [
        [
          { type: "prologue-blade", x: 460, y: GROUND_Y },
          { type: "prologue-bow", x: 520, y: 354 },
          { type: "prologue-blade", x: 960, y: GROUND_Y },
          { type: "prologue-blade", x: 1320, y: GROUND_Y },
          { type: "prologue-bow", x: 1460, y: 354 }
        ],
        [
          { type: "prologue-blade", x: 420, y: GROUND_Y },
          { type: "prologue-blade", x: 720, y: GROUND_Y, isElite: true, customName: "断风影刃队长" },
          { type: "prologue-bow", x: 1010, y: 256 },
          { type: "prologue-blade", x: 1180, y: GROUND_Y },
          { type: "prologue-bow", x: 1480, y: 354, isElite: true, customName: "暗夜狙杀手" },
          { type: "prologue-blade", x: 1620, y: GROUND_Y }
        ]
      ],
      props: [
        { id: "pr2p1", propId: "fort-rampart", x: 360, y: 350, w: 324, h: 99, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "pr2p2", propId: "gothic-balcony", x: 855, y: 222, w: 312, h: 110, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 34, platInsetX: 12 },
        { id: "pr2p3", propId: "fort-rampart", x: 1320, y: 350, w: 324, h: 99, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "pr2f1", propId: "fg-foliage", x: 140, y: 456, w: 430, h: 96, layer: "front", flipX: true, hasPlatform: false },
        { id: "pr2f2", propId: "fg-foliage", x: 1200, y: 456, w: 430, h: 96, layer: "front", flipX: false, hasPlatform: false }
      ],
      surfaces: [],
      spawns: []
    },
    {
      id: "prologue-r3", num: 3, shortName: "3·侧殿决战",
      title: "序章 3 / 3 · 侧殿血庭（银面追杀队长）",
      subtitle: "血量翻倍的终极追杀 Boss 镇守侧殿出口！迎战「银枭影域 · 双影合杀」，杀向希望镇！",
      worldWidth: 1680, lootMult: 1.0,
      isBossRoom: true,
      bgOpt: "../assets/fields/prologue-r3-courtyard.webp", bgFallback: "../assets/fields/prologue-r3-courtyard.webp", moteColor: "#ff6b9a",
      leftRoom: "prologue-r2", rightRoom: null,
      props: [
        { id: "pr3p1", propId: "gothic-balcony", x: 210, y: 316, w: 312, h: 110, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 34, platInsetX: 12 },
        { id: "pr3p2", propId: "gothic-balcony", x: 1120, y: 316, w: 312, h: 110, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 34, platInsetX: 12 },
        { id: "pr3f1", propId: "fg-foliage", x: 120, y: 456, w: 420, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "pr3f2", propId: "fg-foliage", x: 1080, y: 456, w: 420, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "prologue-bow", x: 365, y: 350 },
        { type: "prologue-blade", x: 640, y: GROUND_Y },
        { type: "prologue-blade", x: 960, y: GROUND_Y },
        { type: "prologue-bow", x: 1275, y: 350 }
      ],
      bossType: "prologue-boss",
      bossX: 1240
    }
  ];

  // 12 Tightly-Paced Combat Rooms (Rooms 1-6 Standard -> Room 7 Coward Extraction -> Rooms 8-11 High-Risk +45% Loot -> Room 12 Boss!)
  const CH1_ROOMS = [
    {
      id: "ch1-r1", num: 1, shortName: "1·北门荒道",
      title: "房间 1 / 12 · 北门荒道",
      subtitle: "纯硬核 12 房突围！局内无法升级、无补给点——清敌前进，保住血量与药水。",
      worldWidth: 1850, lootMult: 1.0,
      bgOpt: "../assets/fields/pasture-map.webp", bgFallback: "../assets/fields/pasture-map.webp", moteColor: "#ffd86b",
      leftRoom: null, rightRoom: "ch1-r2",
      props: [
        { id: "r1p1", propId: "timber-tower", x: 640, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r1p2", propId: "stone-cliff", x: 1180, y: 334, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r1f1", propId: "fg-foliage", x: 180, y: 456, w: 430, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r1f2", propId: "fg-foliage", x: 1020, y: 456, w: 430, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-sword", x: 560, y: GROUND_Y },
        { type: "bandit-bow", x: 780, y: 350 },
        { type: "bandit-axe", x: 920, y: GROUND_Y },
        { type: "bandit-sword", x: 1160, y: GROUND_Y },
        { type: "bandit-bow", x: 1310, y: 348 },
        { type: "bandit-axe", x: 1460, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r2", num: 2, shortName: "2·断木哨岗",
      title: "房间 2 / 12 · 断木哨岗",
      subtitle: "双座木质哨台交叉火力！高处箭矢如雨，银面死士步步紧逼。",
      worldWidth: 2100, lootMult: 1.0,
      bgOpt: "../assets/fields/pasture-map.webp", bgFallback: "../assets/fields/pasture-map.webp", moteColor: "#ffd56c",
      leftRoom: "ch1-r1", rightRoom: "ch1-r3",
      props: [
        { id: "r2p1", propId: "timber-tower", x: 460, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r2p2", propId: "stone-cliff", x: 920, y: 244, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r2p3", propId: "timber-tower", x: 1360, y: 346, w: 286, h: 104, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r2f1", propId: "fg-foliage", x: 260, y: 456, w: 440, h: 96, layer: "front", flipX: true, hasPlatform: false },
        { id: "r2f2", propId: "fg-foliage", x: 1260, y: 456, w: 440, h: 96, layer: "front", flipX: false, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-axe", x: 540, y: GROUND_Y },
        { type: "bandit-bow", x: 600, y: 350 },
        { type: "bandit-sword", x: 840, y: GROUND_Y },
        { type: "bandit-bow", x: 1055, y: 258 },
        { type: "bandit-axe", x: 1240, y: GROUND_Y },
        { type: "bandit-bow", x: 1500, y: 350 },
        { type: "bandit-sword", x: 1640, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r3", num: 3, shortName: "3·乱石陡坡",
      title: "房间 3 / 12 · 乱石陡坡",
      subtitle: "高低落差崖路！从高台跃下发动 S+J 高空流星破清场。",
      worldWidth: 2200, lootMult: 1.05,
      bgOpt: "../assets/fields/pasture-map.webp", bgFallback: "../assets/fields/pasture-map.webp", moteColor: "#ffd56c",
      leftRoom: "ch1-r2", rightRoom: "ch1-r4",
      props: [
        { id: "r3p1", propId: "stone-cliff", x: 400, y: 336, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r3p2", propId: "stone-cliff", x: 820, y: 238, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r3p3", propId: "stone-cliff", x: 1320, y: 336, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r3f1", propId: "fg-foliage", x: 220, y: 456, w: 440, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r3f2", propId: "fg-foliage", x: 1380, y: 456, w: 440, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-sword", x: 510, y: GROUND_Y },
        { type: "bandit-bow", x: 540, y: 350 },
        { type: "bandit-axe", x: 840, y: GROUND_Y },
        { type: "bandit-bow", x: 960, y: 252 },
        { type: "bandit-sword", x: 1120, y: GROUND_Y },
        { type: "bandit-axe", x: 1390, y: GROUND_Y },
        { type: "bandit-bow", x: 1460, y: 350 },
        { type: "bandit-sword", x: 1720, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r4", num: 4, shortName: "4·林间隘口",
      title: "房间 4 / 12 · 林间隘口",
      subtitle: "精英「山道断刃首领」扼守隘口，当心高速突刺！",
      worldWidth: 2150, lootMult: 1.1,
      bgOpt: "../assets/fields/grove-map.webp", bgFallback: "../assets/fields/grove-map.webp", moteColor: "#c4e68a",
      leftRoom: "ch1-r3", rightRoom: "ch1-r5",
      props: [
        { id: "r4p1", propId: "timber-tower", x: 480, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r4p2", propId: "timber-tower", x: 1220, y: 346, w: 286, h: 104, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r4f1", propId: "fg-foliage", x: 180, y: 456, w: 450, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r4f2", propId: "fg-foliage", x: 1180, y: 456, w: 450, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-axe", x: 560, y: GROUND_Y },
        { type: "bandit-bow", x: 620, y: 350 },
        { type: "bandit-sword", x: 880, y: GROUND_Y },
        { type: "bandit-axe", x: 1100, y: GROUND_Y },
        { type: "bandit-bow", x: 1360, y: 350 },
        { type: "bandit-sword", x: 1480, y: GROUND_Y, isElite: true, customName: "山道断刃首领" },
        { type: "bandit-axe", x: 1680, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r5", num: 5, shortName: "5·匪寨前营",
      title: "房间 5 / 12 · 匪寨前营",
      subtitle: "⚠️ 锁门双波伏击！清空全部两波山贼才能突围。",
      worldWidth: 1800, lootMult: 1.15,
      bgOpt: "../assets/fields/mill-map.webp", bgFallback: "../assets/fields/mill-map.webp", moteColor: "#ffae5c",
      leftRoom: "ch1-r4", rightRoom: "ch1-r6",
      ambushWaves: [
        [
          { type: "bandit-sword", x: 520, y: GROUND_Y },
          { type: "bandit-bow", x: 460, y: 350 },
          { type: "bandit-axe", x: 1180, y: GROUND_Y },
          { type: "bandit-bow", x: 1290, y: 350 }
        ],
        [
          { type: "bandit-axe", x: 440, y: GROUND_Y },
          { type: "bandit-sword", x: 660, y: GROUND_Y },
          { type: "bandit-bow", x: 890, y: 262 },
          { type: "bandit-sword", x: 1140, y: GROUND_Y },
          { type: "bandit-axe", x: 1340, y: GROUND_Y }
        ]
      ],
      props: [
        { id: "r5p1", propId: "timber-tower", x: 320, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r5p2", propId: "stone-cliff", x: 755, y: 248, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r5p3", propId: "timber-tower", x: 1150, y: 346, w: 286, h: 104, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r5f1", propId: "fg-foliage", x: 160, y: 456, w: 420, h: 96, layer: "front", flipX: true, hasPlatform: false },
        { id: "r5f2", propId: "fg-foliage", x: 1100, y: 456, w: 420, h: 96, layer: "front", flipX: false, hasPlatform: false }
      ],
      surfaces: [],
      spawns: []
    },
    {
      id: "ch1-r6", num: 6, shortName: "6·黑风断桥",
      title: "房间 6 / 12 · 黑风断桥（前半程决战）",
      subtitle: "前半程最终考验！击破精英「黑风斧头目」，前方 7 号房便是【懦夫撤离房】！",
      worldWidth: 2150, lootMult: 1.2,
      bgOpt: "../assets/fields/mill-map.webp", bgFallback: "../assets/fields/mill-map.webp", moteColor: "#ff9b54",
      leftRoom: "ch1-r5", rightRoom: "ch1-r7",
      props: [
        { id: "r6p1", propId: "timber-tower", x: 420, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r6p2", propId: "stone-cliff", x: 880, y: 242, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r6p3", propId: "timber-tower", x: 1380, y: 346, w: 286, h: 104, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r6f1", propId: "fg-foliage", x: 240, y: 456, w: 430, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r6f2", propId: "fg-foliage", x: 1280, y: 456, w: 440, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-sword", x: 520, y: GROUND_Y },
        { type: "bandit-bow", x: 560, y: 350 },
        { type: "bandit-axe", x: 860, y: GROUND_Y },
        { type: "bandit-bow", x: 1020, y: 256 },
        { type: "bandit-sword", x: 1220, y: GROUND_Y },
        { type: "bandit-axe", x: 1480, y: GROUND_Y, isElite: true, customName: "黑风斧头目" },
        { type: "bandit-bow", x: 1520, y: 350 },
        { type: "bandit-sword", x: 1710, y: GROUND_Y }
      ]
    },

    // ==================== ROOM 7: 懦夫房 (THE HIGH-STAKES COWARD EXTRACTION ROOM!) ====================
    {
      id: "ch1-r7", num: 7, shortName: "7·懦夫房",
      title: "房间 7 / 12 · 懦夫房（生死撤离抉择点）",
      subtitle: "此处可止损撤离，带走已得战利品；继续深入奖更丰，战死则颗粒无收。",
      worldWidth: 1420, lootMult: 1.0,
      isCowardRoom: true,
      bgOpt: "../assets/fields/grove-map.webp", bgFallback: "../assets/fields/grove-map.webp", moteColor: "#78e6ff",
      leftRoom: "ch1-r6", rightRoom: "ch1-r8",
      props: [
        { id: "r7f1", propId: "fg-foliage", x: 120, y: 456, w: 420, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r7f2", propId: "fg-foliage", x: 860, y: 456, w: 420, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [],
      cowardGateX: 710
    },

    // ==================== DEEP ZONE: ROOMS 8 - 12 (+45% HIGH-RISK LOOT, DEATH LOSES EVERYTHING!) ====================
    {
      id: "ch1-r8", num: 8, shortName: "8·暗谷险道",
      title: "房间 8 / 12 · 暗谷险道【深水区 · 掉率 +45%】",
      subtitle: "已越过懦夫房、铁门封锁无退路！击杀掉落 +45%，必须斩杀 12 房 Boss 才能带奖回城！",
      worldWidth: 2200, lootMult: 1.45,
      bgOpt: "../assets/fields/pass-map.webp", bgFallback: "../assets/fields/pass-map.webp", moteColor: "#ff926b",
      leftRoom: null, rightRoom: "ch1-r9",
      props: [
        { id: "r8p1", propId: "stone-cliff", x: 420, y: 336, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r8p2", propId: "stone-cliff", x: 940, y: 240, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r8p3", propId: "timber-tower", x: 1440, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r8f1", propId: "fg-foliage", x: 240, y: 456, w: 440, h: 96, layer: "front", flipX: true, hasPlatform: false },
        { id: "r8f2", propId: "fg-foliage", x: 1360, y: 456, w: 440, h: 96, layer: "front", flipX: false, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-axe", x: 520, y: GROUND_Y },
        { type: "bandit-bow", x: 560, y: 350 },
        { type: "bandit-sword", x: 860, y: GROUND_Y },
        { type: "bandit-bow", x: 1080, y: 254 },
        { type: "bandit-axe", x: 1180, y: GROUND_Y },
        { type: "bandit-sword", x: 1420, y: GROUND_Y },
        { type: "bandit-bow", x: 1580, y: 350 },
        { type: "bandit-axe", x: 1740, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r9", num: 9, shortName: "9·悬崖箭阵",
      title: "房间 9 / 12 · 悬崖箭阵【掉率 +45%】",
      subtitle: "三层崖壁密集弓阵！迅速抢占高台切后排，别在平地挨射！",
      worldWidth: 2350, lootMult: 1.45,
      bgOpt: "../assets/fields/pass-map.webp", bgFallback: "../assets/fields/pass-map.webp", moteColor: "#ff926b",
      leftRoom: "ch1-r8", rightRoom: "ch1-r10",
      props: [
        { id: "r9p1", propId: "stone-cliff", x: 360, y: 336, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r9p2", propId: "stone-cliff", x: 760, y: 236, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r9p3", propId: "stone-cliff", x: 1220, y: 336, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r9p4", propId: "stone-cliff", x: 1620, y: 238, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r9f1", propId: "fg-foliage", x: 200, y: 456, w: 450, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r9f2", propId: "fg-foliage", x: 1460, y: 456, w: 450, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-bow", x: 495, y: 350 },
        { type: "bandit-sword", x: 640, y: GROUND_Y },
        { type: "bandit-bow", x: 895, y: 250 },
        { type: "bandit-axe", x: 960, y: GROUND_Y },
        { type: "bandit-sword", x: 1180, y: GROUND_Y },
        { type: "bandit-bow", x: 1355, y: 350 },
        { type: "bandit-axe", x: 1520, y: GROUND_Y },
        { type: "bandit-bow", x: 1755, y: 252 },
        { type: "bandit-sword", x: 1880, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r10", num: 10, shortName: "10·内寨铁壁",
      title: "房间 10 / 12 · 内寨铁壁【锁门两波 · 掉率 +50%】",
      subtitle: "⚠️ 匪寨内城死斗！迎战重斧狂潮与高台狙击！",
      worldWidth: 1900, lootMult: 1.5,
      bgOpt: "../assets/fields/mill-map.webp", bgFallback: "../assets/fields/mill-map.webp", moteColor: "#ff7a45",
      leftRoom: "ch1-r9", rightRoom: "ch1-r11",
      ambushWaves: [
        [
          { type: "bandit-axe", x: 480, y: GROUND_Y },
          { type: "bandit-sword", x: 680, y: GROUND_Y },
          { type: "bandit-bow", x: 460, y: 350 },
          { type: "bandit-axe", x: 1220, y: GROUND_Y },
          { type: "bandit-bow", x: 1380, y: 350 }
        ],
        [
          { type: "bandit-axe", x: 460, y: GROUND_Y, isElite: true, customName: "铁脊重斧卫" },
          { type: "bandit-sword", x: 740, y: GROUND_Y },
          { type: "bandit-bow", x: 940, y: 262 },
          { type: "bandit-sword", x: 1160, y: GROUND_Y },
          { type: "bandit-axe", x: 1380, y: GROUND_Y }
        ]
      ],
      props: [
        { id: "r10p1", propId: "timber-tower", x: 320, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r10p2", propId: "stone-cliff", x: 800, y: 248, w: 276, h: 97, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r10p3", propId: "timber-tower", x: 1240, y: 346, w: 286, h: 104, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r10f1", propId: "fg-foliage", x: 160, y: 456, w: 430, h: 96, layer: "front", flipX: true, hasPlatform: false },
        { id: "r10f2", propId: "fg-foliage", x: 1160, y: 456, w: 430, h: 96, layer: "front", flipX: false, hasPlatform: false }
      ],
      surfaces: [],
      spawns: []
    },
    {
      id: "ch1-r11", num: 11, shortName: "11·血染石阶",
      title: "房间 11 / 12 · 血染石阶（Boss 前最后防线）",
      subtitle: "双精英护卫镇守石门外阶！杀穿这里就能直面「石门匪首·铁骑」！",
      worldWidth: 2300, lootMult: 1.55,
      bgOpt: "../assets/fields/pass-map.webp", bgFallback: "../assets/fields/pass-map.webp", moteColor: "#ff6644",
      leftRoom: "ch1-r10", rightRoom: "ch1-r12",
      props: [
        { id: "r11p1", propId: "timber-tower", x: 400, y: 346, w: 286, h: 104, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r11p2", propId: "stone-cliff", x: 960, y: 244, w: 276, h: 97, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 14, platInsetX: 14 },
        { id: "r11p3", propId: "timber-tower", x: 1520, y: 346, w: 286, h: 104, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 4, platInsetX: 10 },
        { id: "r11f1", propId: "fg-foliage", x: 220, y: 456, w: 440, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r11f2", propId: "fg-foliage", x: 1440, y: 456, w: 440, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [
        { type: "bandit-sword", x: 520, y: GROUND_Y },
        { type: "bandit-bow", x: 545, y: 350 },
        { type: "bandit-axe", x: 860, y: GROUND_Y, isElite: true, customName: "石门断斧将" },
        { type: "bandit-bow", x: 1100, y: 258 },
        { type: "bandit-sword", x: 1260, y: GROUND_Y },
        { type: "bandit-axe", x: 1480, y: GROUND_Y },
        { type: "bandit-bow", x: 1660, y: 350 },
        { type: "bandit-sword", x: 1820, y: GROUND_Y, isElite: true, customName: "血刃斩风首" },
        { type: "bandit-axe", x: 1960, y: GROUND_Y }
      ]
    },
    {
      id: "ch1-r12", num: 12, shortName: "12·铁骑Boss",
      title: "房间 12 / 12 · 石门大营（最终 Boss 决战）",
      subtitle: "斩杀「石门匪首·铁骑」即可带走全 12 房巨额战利品凯旋！战死则颗粒无收！",
      worldWidth: 1540, lootMult: 1.65,
      isBossRoom: true,
      bgOpt: "../assets/fields/pass-map.webp", bgFallback: "../assets/fields/pass-map.webp", moteColor: "#ff5538",
      leftRoom: "ch1-r11", rightRoom: null,
      props: [
        { id: "r12p1", propId: "stone-cliff", x: 200, y: 336, w: 230, h: 86, layer: "mid", flipX: false, hasPlatform: true, platTopOffset: 13, platInsetX: 12 },
        { id: "r12p2", propId: "stone-cliff", x: 1080, y: 336, w: 230, h: 86, layer: "mid", flipX: true, hasPlatform: true, platTopOffset: 13, platInsetX: 12 },
        { id: "r12f1", propId: "fg-foliage", x: 120, y: 456, w: 420, h: 96, layer: "front", flipX: false, hasPlatform: false },
        { id: "r12f2", propId: "fg-foliage", x: 980, y: 456, w: 420, h: 96, layer: "front", flipX: true, hasPlatform: false }
      ],
      surfaces: [],
      spawns: [],
      bossType: "bandit-cav",
      bossX: 1140
    }
  ];

  const DUNGEONS = {
    prologue: PROLOGUE_ROOMS,
    "bandit-road": CH1_ROOMS
  };

  // Live Multi-Room Expedition State (Zero chests, zero campfires, zero keys, zero easter eggs!)
  const run = {
    active: false,
    stageId: null,
    roomIdx: 0,
    clearedRooms: new Set(),
    ambushTriggered: false,
    ambushWave: 0,
    fadeAlpha: 0,
    fadeTarget: null,
    waitingForRoomBg: false
  };

  function getRooms() {
    return DUNGEONS[run.stageId] || CH1_ROOMS;
  }

  function hasDungeon(stageId) {
    return !!DUNGEONS[stageId];
  }

  function startExpedition(stageId) {
    run.active = true;
    run.stageId = stageId;
    run.roomIdx = 0;
    run.clearedRooms = new Set();
    run.ambushTriggered = false;
    run.ambushWave = 0;
    run.fadeAlpha = 0;
    run.fadeTarget = null;
    run.waitingForRoomBg = false;
    return getRooms()[0];
  }

  function stopExpedition() {
    run.active = false;
    run.fadeTarget = null;
    run.fadeAlpha = 0;
    run.waitingForRoomBg = false;
  }

  function getRoom() {
    const list = getRooms();
    return list[run.roomIdx] || list[0];
  }

  function getRoomById(id) {
    const list = getRooms();
    const idx = list.findIndex((r) => r.id === id);
    return idx >= 0 ? { idx, room: list[idx] } : null;
  }

  function getRoomBg(room) {
    if (room.bgOpt && room.bgOpt !== room.bgFallback) {
      const opt = PTD.Assets.getOptionalImage(room.bgOpt);
      if (opt) return room.bgOpt;
    }
    return room.bgFallback;
  }

  function getRoomMapObject(room) {
    return {
      stageId: room.id,
      props: room.props || [],
      surfaces: room.surfaces || [],
      spawns: null
    };
  }

  function getRoomSegments(room) {
    return PTD.Maps.getWalkableSegments(room.id, getRoomMapObject(room));
  }

  function canUsePortals(room, enemiesCount) {
    if (room.isBossRoom) return enemiesCount === 0;
    if (room.ambushWaves && run.ambushTriggered && !run.clearedRooms.has(room.id)) return false;
    return enemiesCount === 0 || room.isCowardRoom;
  }

  function findNearbyInteractable(room, playerX, playerY, enemiesCount) {
    // Room 7: Coward Extraction Portal!
    if (room.isCowardRoom && Math.abs(playerX - room.cowardGateX) < 88 && Math.abs(playerY - GROUND_Y) < 90) {
      return {
        kind: "coward_exit",
        x: room.cowardGateX,
        y: GROUND_Y,
        label: "懦夫逃跑 · 携带当前战利品撤回希望镇"
      };
    }

    // Room Portals (Left / Right)
    if (canUsePortals(room, enemiesCount)) {
      if (room.rightRoom && playerX >= room.worldWidth - 155) {
        const dest = getRoomById(room.rightRoom);
        return { kind: "portal", side: "right", targetIdx: dest.idx, x: room.worldWidth - 92, y: GROUND_Y, label: `前往 ${dest.room.shortName} →` };
      }
      if (room.leftRoom && playerX <= 155) {
        const dest = getRoomById(room.leftRoom);
        return { kind: "portal", side: "left", targetIdx: dest.idx, x: 92, y: GROUND_Y, label: `← 返回 ${dest.room.shortName}` };
      }
    }
    return null;
  }

  // Render Room 7 Coward Extraction Gate + Exit Portals + [F] Prompt (Zero chests/campfires/easter eggs!)
  function renderRoomObjects(ctx, room, timeSec, player, enemiesCount) {
    if (!room) return;
    ctx.save();

    // 1. Room 7 Dramatic Coward Extraction Beacon
    if (room.isCowardRoom) {
      const gx = room.cowardGateX;
      const pulse = 0.78 + 0.22 * Math.sin(timeSec * 4.5);

      // Luminous cyan-gold extraction rift column
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const grad = ctx.createRadialGradient(gx, GROUND_Y - 88, 12, gx, GROUND_Y - 88, 130 * pulse);
      grad.addColorStop(0, "rgba(120, 230, 255, 0.72)");
      grad.addColorStop(0.5, "rgba(245, 200, 66, 0.25)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(gx - 140, GROUND_Y - 220, 280, 224);

      ctx.strokeStyle = "rgba(120, 230, 255, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(gx, GROUND_Y - 4, 58 * pulse, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Stone extraction plinth + crisp diegetic sign
      ctx.fillStyle = "#202430";
      ctx.fillRect(gx - 48, GROUND_Y - 12, 96, 14);
      ctx.fillStyle = "#485266";
      ctx.fillRect(gx - 44, GROUND_Y - 10, 88, 4);

      ctx.font = '900 16px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#0e0c16";
      ctx.strokeText("🏃 懦夫退路 · 撤离传送阵", gx, GROUND_Y - 154);
      ctx.fillStyle = "#78e6ff";
      ctx.fillText("🏃 懦夫退路 · 撤离传送阵", gx, GROUND_Y - 154);

      ctx.font = '700 12px "Microsoft YaHei", sans-serif';
      ctx.strokeText("逃跑可带走全部已获奖励 ｜ 向右硬闯 8~12 房战死全丢", gx, GROUND_Y - 132);
      ctx.fillStyle = "#ffe382";
      ctx.fillText("逃跑可带走全部已获奖励 ｜ 向右硬闯 8~12 房战死全丢", gx, GROUND_Y - 132);
    }

    // 2. Glowing Left / Right Room Portals (with unmistakable seal barrier when enemies remain!)
    const unlocked = canUsePortals(room, enemiesCount);
    const drawPortal = (px, dirLabel) => {
      const pulse = 0.75 + 0.25 * Math.sin(timeSec * 5.2);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(px, GROUND_Y - 76, 8, px, GROUND_Y - 76, 88 * pulse);
      g.addColorStop(0, unlocked ? "rgba(255, 224, 120, 0.78)" : "rgba(255, 64, 80, 0.45)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(px - 84, GROUND_Y - 168, 168, 168);

      // Visible crimson rune seal wall when locked so player never hits an unexplained invisible wall!
      if (!unlocked) {
        const wallX = px > room.worldWidth * 0.5 ? room.worldWidth - 36 : 36;
        const barGrad = ctx.createLinearGradient(wallX - 18, 0, wallX + 18, 0);
        barGrad.addColorStop(0, "rgba(255, 58, 76, 0)");
        barGrad.addColorStop(0.5, `rgba(255, 72, 88, ${0.42 * pulse})`);
        barGrad.addColorStop(1, "rgba(255, 58, 76, 0)");
        ctx.fillStyle = barGrad;
        ctx.fillRect(wallX - 18, 60, 36, GROUND_Y - 56);
        ctx.strokeStyle = `rgba(255, 130, 140, ${0.75 * pulse})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(wallX, 72);
        ctx.lineTo(wallX, GROUND_Y + 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.font = '900 13px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#120d16";
      const txt = unlocked ? dirLabel : `🔒 剩余 ${enemiesCount} 敌 · 清敌解封`;
      ctx.strokeText(txt, px, GROUND_Y - 154);
      ctx.fillStyle = unlocked ? "#ffe382" : "#ff858f";
      ctx.fillText(txt, px, GROUND_Y - 154);
      ctx.restore();
    };
    if (room.rightRoom) {
      const d = getRoomById(room.rightRoom);
      drawPortal(room.worldWidth - 88, `前往 ${d.room.shortName} →`);
    }
    if (room.leftRoom) {
      const d = getRoomById(room.leftRoom);
      drawPortal(88, `← 返回 ${d.room.shortName}`);
    } else if (room.num === 8) {
      // Visual sealed barrier on Room 8 left boundary (point of no return past Coward Room!)
      const pulse = 0.72 + 0.28 * Math.sin(timeSec * 4.5);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(255, 88, 98, ${0.72 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(32, 72);
      ctx.lineTo(32, GROUND_Y + 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.font = '800 12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "left";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#120d16";
      ctx.strokeText("🔒 退路已封 · 斩杀12房Boss凯旋", 42, GROUND_Y - 148);
      ctx.fillStyle = "#ff858f";
      ctx.fillText("🔒 退路已封 · 斩杀12房Boss凯旋", 42, GROUND_Y - 148);
      ctx.restore();
    }

    // 3. Floating [F] Interact Prompt
    const near = findNearbyInteractable(room, player.x, player.y, enemiesCount);
    if (near) {
      const bob = Math.sin(timeSec * 6.5) * 4;
      const py = (near.y || GROUND_Y) - (near.kind === "coward_exit" ? 190 : 182) + bob;
      const text = `[F] ${near.label}`;
      ctx.save();
      ctx.font = '800 13px "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(text).width + 24;
      ctx.fillStyle = "rgba(12, 14, 24, 0.94)";
      ctx.strokeStyle = near.kind === "coward_exit" ? "#78e6ff" : "#f5c842";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(near.x - tw / 2, py - 14, tw, 26, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = near.kind === "coward_exit" ? "#b8f3ff" : "#fff4bd";
      ctx.textAlign = "center";
      ctx.fillText(text, near.x, py + 4);
      ctx.restore();
    }

    ctx.restore();
  }

  // Compact Multi-Room Breadcrumb Bar (supports both Prologue 3-Map Escape & Chapter 1 12-Room Gauntlet!)
  function renderDungeonHud(ctx) {
    if (!run.active) return;

    const list = getRooms();
    const isPrologue = run.stageId === "prologue";
    const y = 44;
    const totalW = isPrologue ? 336 : 456;
    const startX = (960 - totalW) / 2;
    const step = totalW / list.length;

    ctx.save();
    ctx.fillStyle = "rgba(12, 11, 20, 0.84)";
    ctx.strokeStyle = isPrologue ? "rgba(183, 125, 255, 0.72)" : "rgba(110, 97, 73, 0.72)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(startX - 8, y - 10, totalW + 16, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 10px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center";
    list.forEach((r, i) => {
      const cx = startX + step * (i + 0.5);
      const isCur = i === run.roomIdx;
      const isClr = run.clearedRooms.has(r.id);
      if (isCur) {
        ctx.fillStyle = isPrologue
          ? "rgba(197, 133, 255, 0.34)"
          : r.isCowardRoom
          ? "rgba(120, 230, 255, 0.28)"
          : "rgba(245, 200, 66, 0.3)";
        ctx.fillRect(startX + step * i + 2, y - 8, step - 4, 18);
      }
      const lbl = isPrologue ? r.shortName : r.isCowardRoom ? "7逃" : r.isBossRoom ? "12王" : String(r.num);
      ctx.fillStyle = isCur
        ? "#fff8d6"
        : r.isCowardRoom
        ? "#78e6ff"
        : r.isBossRoom
        ? "#ff6b78"
        : isClr
        ? "#52e088"
        : "#8b8475";
      ctx.fillText(lbl, cx, y + 4);
    });

    const curR = getRoom();
    const hintTxt = isPrologue
      ? `序章 图 ${curR.num}/3 · 星芒铜坠临时解放 · 击溃黑衣死士杀往希望镇！`
      : curR.isCowardRoom
      ? "房7·懦夫房：可止损撤离带走奖励 ｜ 向右进入高危深水区（掉率+45%，死亡全丢）"
      : curR.num >= 8
      ? `深水区 房 ${curR.num}/12 · 掉率 +${Math.round((curR.lootMult - 1) * 100)}% · ⚠️ 死亡失去全部暂存奖励！`
      : `第 1 关 房 ${curR.num}/12 · 7号房可逃跑带奖 · 局内禁止升级 · 死亡全丢`;
    ctx.font = '700 10px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = isPrologue ? "#e0b8ff" : curR.isCowardRoom ? "#78e6ff" : curR.num >= 8 ? "#ff926b" : "#d2c9b4";
    ctx.fillText(hintTxt, 480, y + 23);

    if (run.fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(6, 5, 11, ${Math.min(1, run.fadeAlpha)})`;
      ctx.fillRect(0, 0, 960, 540);
    }
    ctx.restore();
  }

  return {
    PROLOGUE_ROOMS,
    CH1_ROOMS,
    state: run,
    hasDungeon,
    startExpedition,
    stopExpedition,
    getRoom,
    getRoomById,
    getRoomBg,
    getRoomMapObject,
    getRoomSegments,
    canUsePortals,
    findNearbyInteractable,
    renderRoomObjects,
    renderDungeonHud
  };
})();
