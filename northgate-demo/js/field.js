/* Praise Tomorrow - Prologue + 5 Human Faction Chapters tuned for Lv.1-40 RPG & 4-Color Crystal Drops */
window.PTD = window.PTD || {};
PTD.Field = (() => {
  const spriteRoot = "../assets/units/enemies/";
  const portraitRoot = "../assets/units/portraits/";

  const specs = {};

  const ENEMY_DMG_MULT = 1.3;

  function reg(id, cfg) {
    const boss = !!cfg.boss;
    const isHeavy = !!cfg.heavy;
    specs[id] = {
      type: id,
      name: cfg.name,
      faction: cfg.faction,
      region: cfg.region,
      role: cfg.role, // 'ranged' | 'ambush' | 'melee' | 'boss'
      boss,
      humanSprite: true,
      spriteId: cfg.spriteId || id,
      portraitId: cfg.portraitId || cfg.spriteId || id,
      baseH: cfg.baseH || (boss ? 236 : isHeavy ? 200 : 186),
      color: cfg.color,
      accentDark: cfg.accentDark || "#2a1218",
      signature: cfg.signature || "",
      bossSubtitle: cfg.bossSubtitle || "",
      projStyle: cfg.projStyle || "arrow",
      hp: cfg.hp,
      spd: cfg.spd,
      dmg: Math.round(cfg.dmg * ENEMY_DMG_MULT),
      heavyDmg: Math.round(cfg.heavyDmg * ENEMY_DMG_MULT),
      startupF: cfg.startupF,
      activeF: cfg.activeF,
      recF: cfg.recF,
      exp: cfg.exp || 0,
      gold: cfg.gold || 0,
      drops: cfg.drops || { r: 0, b: 0, y: 0, g: 0 },
      waveCol: cfg.color,
      hurt: boss
        ? { x: -54, y: -210, w: 108, h: 210 }
        : { x: -34, y: isHeavy ? -168 : -156, w: 68, h: isHeavy ? 168 : 156 },
      hit: boss
        ? { x: 4, y: -172, w: 162, h: 166 }
        : { x: 4, y: -138, w: isHeavy ? 122 : 108, h: 132 }
    };
    return id;
  }

  // ==================== 0. PROLOGUE (金库火夜 · 星芒临时满配体验关 · 大后期死士机制展示) ====================
  reg("prologue-bow", {
    name: "火夜暗箭手", faction: "assassin", region: "prologue", role: "ranged",
    spriteId: "assassin-bow", color: "#b77dff", projStyle: "kunai",
    hp: 360, spd: 146, dmg: 18, heavyDmg: 25, startupF: 26, activeF: 6, recF: 18,
    exp: 0, gold: 0, drops: { r: 1, b: 1, y: 1, g: 1 }
  });
  reg("prologue-blade", {
    name: "火夜黑衣死士", faction: "assassin", region: "prologue", role: "ambush",
    spriteId: "assassin-blade", color: "#a466ff", projStyle: "kunai",
    hp: 460, spd: 222, dmg: 22, heavyDmg: 30, startupF: 22, activeF: 14, recF: 18,
    exp: 0, gold: 0, drops: { r: 1, b: 1, y: 1, g: 1 }
  });
  reg("prologue-boss", {
    name: "银面追杀队长", faction: "assassin", region: "prologue", role: "boss", boss: true,
    spriteId: "assassin-boss", portraitId: "assassin-boss", baseH: 238,
    color: "#c585ff", accentDark: "#240d3d", signature: "侧殿影袭", projStyle: "kunai",
    bossSubtitle: "PROLOGUE PURSUER // 「把王储与星芒铜坠交出来！」",
    hp: 6800, spd: 196, dmg: 28, heavyDmg: 40, startupF: 26, activeF: 14, recF: 19,
    exp: 0, gold: 0, drops: { r: 4, b: 4, y: 4, g: 4 }
  });

  // ==================== 1. 山贼 (Lv.1-8 · 北门荒野 — 主掉红/绿晶 + 少量黄蓝) ====================
  reg("bandit-bow", {
    name: "山贼弓手", faction: "bandit", region: "bandit-road", role: "ranged",
    spriteId: "bandit-bow", color: "#f08c4b", projStyle: "arrow",
    hp: 175, spd: 124, dmg: 18, heavyDmg: 25, startupF: 30, activeF: 6, recF: 20,
    exp: 34, gold: 22, drops: { r: 1, b: 0, y: 1, g: 1 }
  });
  reg("bandit-sword", {
    name: "山贼剑士", faction: "bandit", region: "bandit-road", role: "ambush",
    spriteId: "bandit-sword", color: "#e86842", projStyle: "arrow",
    hp: 225, spd: 198, dmg: 22, heavyDmg: 31, startupF: 25, activeF: 15, recF: 20,
    exp: 42, gold: 26, drops: { r: 2, b: 1, y: 1, g: 0 }
  });
  reg("bandit-axe", {
    name: "山贼斧手", faction: "bandit", region: "bandit-road", role: "melee", heavy: true,
    spriteId: "bandit-axe", color: "#d94e34", projStyle: "arrow",
    hp: 290, spd: 118, dmg: 26, heavyDmg: 36, startupF: 23, activeF: 8, recF: 19,
    exp: 50, gold: 32, drops: { r: 2, b: 0, y: 0, g: 2 }
  });
  reg("bandit-cav", {
    name: "石门匪首·铁骑", faction: "bandit", region: "bandit-road", role: "boss", boss: true, heavy: true,
    spriteId: "bandit-cav", portraitId: "bandit-cav", baseH: 238,
    color: "#f07c3e", accentDark: "#3d180e", signature: "铁骑裂地阵", projStyle: "halberd",
    bossSubtitle: "BANDIT WARLORD // 「头号通缉犯？拿下你够弟兄们吃三年！」",
    hp: 1950, spd: 162, dmg: 38, heavyDmg: 52, startupF: 30, activeF: 15, recF: 21,
    exp: 520, gold: 340, drops: { r: 8, b: 5, y: 6, g: 8 }
  });

  // ==================== 2. 赏金猎人 (Lv.8-16 · 白溪驿路 — 主掉黄/红晶 + 丰厚金币) ====================
  reg("bounty-bow", {
    name: "赏金猎人·狙手", faction: "bounty", region: "bounty-mill", role: "ranged",
    spriteId: "bounty-bow", color: "#ff9f43", projStyle: "arrow",
    hp: 460, spd: 136, dmg: 36, heavyDmg: 48, startupF: 28, activeF: 6, recF: 19,
    exp: 92, gold: 56, drops: { r: 1, b: 1, y: 2, g: 0 }
  });
  reg("bounty-thief", {
    name: "赏金猎人·潜伏者", faction: "bounty", region: "bounty-mill", role: "ambush",
    spriteId: "bounty-thief", color: "#f57c2e", projStyle: "dagger",
    hp: 580, spd: 218, dmg: 44, heavyDmg: 58, startupF: 23, activeF: 15, recF: 19,
    exp: 112, gold: 68, drops: { r: 2, b: 0, y: 2, g: 1 }
  });
  reg("bounty-raider", {
    name: "赏金猎人·追刃", faction: "bounty", region: "bounty-mill", role: "melee",
    spriteId: "bounty-thief", portraitId: "bounty-thief", baseH: 194,
    color: "#e66728", projStyle: "dagger",
    hp: 710, spd: 152, dmg: 48, heavyDmg: 64, startupF: 20, activeF: 8, recF: 17,
    exp: 128, gold: 78, drops: { r: 2, b: 1, y: 2, g: 1 }
  });
  reg("bounty-boss", {
    name: "赏金首领·黑羽罗伊", faction: "bounty", region: "bounty-mill", role: "boss", boss: true,
    spriteId: "bounty-thief", portraitId: "bounty-thief", baseH: 234,
    color: "#ff8c38", accentDark: "#3a1b0a", signature: "黑羽千刃", projStyle: "dagger",
    bossSubtitle: "BOUNTY CAPTAIN // 「十万金币的重赏，就由我黑羽罗伊笑纳了！」",
    hp: 5400, spd: 192, dmg: 68, heavyDmg: 92, startupF: 26, activeF: 14, recF: 20,
    exp: 1450, gold: 980, drops: { r: 10, b: 7, y: 12, g: 7 }
  });

  // ==================== 3. 王国军 (Lv.16-24 · 北行官道 — 主掉蓝/绿晶 + 精锐盾斧) ====================
  reg("kingdom-bow", {
    name: "王国军弩弓手", faction: "kingdom", region: "kingdom-grove", role: "ranged",
    spriteId: "kingdom-bow", color: "#ef5b67", projStyle: "bolt",
    hp: 980, spd: 132, dmg: 60, heavyDmg: 78, startupF: 28, activeF: 6, recF: 19,
    exp: 210, gold: 120, drops: { r: 1, b: 2, y: 1, g: 1 }
  });
  reg("kingdom-cav", {
    name: "王国军枪骑兵", faction: "kingdom", region: "kingdom-grove", role: "ambush", heavy: true,
    spriteId: "kingdom-cav", color: "#e63946", projStyle: "bolt",
    hp: 1260, spd: 218, dmg: 74, heavyDmg: 98, startupF: 23, activeF: 16, recF: 20,
    exp: 255, gold: 145, drops: { r: 2, b: 2, y: 1, g: 1 }
  });
  reg("kingdom-armor", {
    name: "王国军盾兵", faction: "kingdom", region: "kingdom-grove", role: "melee", heavy: true,
    spriteId: "kingdom-armor", baseH: 204, color: "#cf3442", projStyle: "bolt",
    hp: 1580, spd: 114, dmg: 76, heavyDmg: 102, startupF: 21, activeF: 8, recF: 18,
    exp: 285, gold: 160, drops: { r: 1, b: 2, y: 0, g: 3 }
  });
  reg("kingdom-axe", {
    name: "王国军战斧兵", faction: "kingdom", region: "kingdom-grove", role: "melee", heavy: true,
    spriteId: "kingdom-axe", baseH: 204, color: "#df404e", projStyle: "bolt",
    hp: 1460, spd: 126, dmg: 82, heavyDmg: 110, startupF: 21, activeF: 8, recF: 18,
    exp: 285, gold: 165, drops: { r: 2, b: 1, y: 1, g: 2 }
  });
  reg("kingdom-boss", {
    name: "巡骑队长·霍尔德", faction: "kingdom", region: "kingdom-grove", role: "boss", boss: true, heavy: true,
    spriteId: "kingdom-cav", portraitId: "kingdom-cav", baseH: 240,
    color: "#f24452", accentDark: "#3b0c14", signature: "巡骑破阵枪", projStyle: "halberd",
    bossSubtitle: "KINGDOM CAVALRY CAPTAIN // 「奉王都急令封锁官道！里奥·沃恩，束手就擒！」",
    hp: 12800, spd: 182, dmg: 112, heavyDmg: 150, startupF: 28, activeF: 15, recF: 20,
    exp: 3400, gold: 2250, drops: { r: 11, b: 15, y: 10, g: 15 }
  });

  // ==================== 4. 黑衣死士 (Lv.24-32 · 裂谷山口 — 主掉蓝/黄晶 + 断风步) ====================
  reg("assassin-bow", {
    name: "黑衣暗箭手", faction: "assassin", region: "assassin-pass", role: "ranged",
    spriteId: "assassin-bow", color: "#b078ff", projStyle: "kunai",
    hp: 1850, spd: 144, dmg: 94, heavyDmg: 124, startupF: 25, activeF: 6, recF: 18,
    exp: 410, gold: 235, drops: { r: 1, b: 2, y: 2, g: 1 }
  });
  reg("assassin-blade", {
    name: "黑衣死士", faction: "assassin", region: "assassin-pass", role: "ambush",
    spriteId: "assassin-blade", color: "#9b5cff", projStyle: "kunai",
    hp: 2280, spd: 234, dmg: 112, heavyDmg: 148, startupF: 21, activeF: 15, recF: 18,
    exp: 480, gold: 275, drops: { r: 2, b: 2, y: 3, g: 1 }
  });
  reg("assassin-silver", {
    name: "暗银面具死士", faction: "assassin", region: "assassin-pass", role: "melee",
    spriteId: "assassin-boss", portraitId: "assassin-boss", baseH: 196,
    color: "#c49bff", projStyle: "kunai",
    hp: 2750, spd: 164, dmg: 122, heavyDmg: 162, startupF: 19, activeF: 8, recF: 17,
    exp: 540, gold: 315, drops: { r: 2, b: 3, y: 3, g: 1 }
  });
  reg("assassin-boss", {
    name: "暗银面具统领·幽枭", faction: "assassin", region: "assassin-pass", role: "boss", boss: true,
    spriteId: "assassin-boss", portraitId: "assassin-boss", baseH: 238,
    color: "#b77dff", accentDark: "#240d3d", signature: "断风影杀", projStyle: "kunai",
    bossSubtitle: "SHADOW COMMANDER // 「那夜侧殿没能留下你……把星芒铜坠交出来！」",
    hp: 24800, spd: 208, dmg: 164, heavyDmg: 218, startupF: 25, activeF: 14, recF: 19,
    exp: 6800, gold: 4400, drops: { r: 15, b: 18, y: 18, g: 14 }
  });

  // ==================== 5. 摄政亲卫 (Lv.32-40 · 灰烬关隘 — 全四色高爆率) ====================
  reg("regent-bow", {
    name: "摄政暗箭卫", faction: "regent", region: "regent-gate", role: "ranged",
    spriteId: "assassin-bow", color: "#ff5c7a", projStyle: "kunai",
    hp: 3250, spd: 144, dmg: 138, heavyDmg: 178, startupF: 25, activeF: 6, recF: 18,
    exp: 720, gold: 420, drops: { r: 2, b: 2, y: 2, g: 2 }
  });
  reg("regent-cav", {
    name: "摄政亲卫枪骑", faction: "regent", region: "regent-gate", role: "ambush", heavy: true,
    spriteId: "regent-cav", baseH: 206, color: "#e62e50", projStyle: "halberd",
    hp: 4200, spd: 222, dmg: 168, heavyDmg: 222, startupF: 22, activeF: 16, recF: 19,
    exp: 860, gold: 500, drops: { r: 3, b: 2, y: 2, g: 2 }
  });
  reg("regent-armor", {
    name: "摄政亲卫重甲", faction: "regent", region: "regent-gate", role: "melee", heavy: true,
    spriteId: "regent-armor", baseH: 208, color: "#c9184a", projStyle: "halberd",
    hp: 4950, spd: 122, dmg: 176, heavyDmg: 234, startupF: 21, activeF: 9, recF: 18,
    exp: 940, gold: 560, drops: { r: 3, b: 3, y: 2, g: 3 }
  });
  reg("regent-boss", {
    name: "亲卫百夫长·卡尔文", faction: "regent", region: "regent-gate", role: "boss", boss: true, heavy: true,
    spriteId: "regent-boss", portraitId: "regent-boss", baseH: 248,
    color: "#ff4769", accentDark: "#380814", signature: "摄政铁戟裁决", projStyle: "halberd",
    bossSubtitle: "REGENT CENTURION // 「维克托公爵有令——头号逆贼，就地格杀！」",
    hp: 46000, spd: 176, dmg: 225, heavyDmg: 305, startupF: 29, activeF: 16, recF: 20,
    exp: 13500, gold: 9200, drops: { r: 24, b: 24, y: 24, g: 24 }
  });

  // ==================== PROLOGUE STAGE ====================
  const prologueStage = {
    id: "prologue",
    isPrologue: true,
    chapter: "序章",
    name: "金库火夜 · 星芒庇护",
    factionName: "王都追兵",
    recLv: "星芒临时满配",
    dropFocus: "临时体验全技能与处决",
    bg: "../assets/ui/battle-bg-ashgate.webp",
    field: true,
    worldWidth: 2200,
    moteColor: "#ffd859",
    platformStyle: "ruin",
    platforms: [
      { x: 430, y: 348, w: 220, oneWay: true },
      { x: 760, y: 258, w: 210, oneWay: true },
      { x: 1080, y: 348, w: 240, oneWay: true },
      { x: 1560, y: 342, w: 190, oneWay: true }
    ],
    roster: ["prologue-bow", "prologue-blade", "prologue-blade"],
    eliteMap: {},
    boss: specs["prologue-boss"],
    subtitle: "星芒铜坠临时解放！斩开侧殿银面死士，把追兵引离王储！"
  };

  // ==================== 5 COUNTERATTACK CHAPTERS (Hope Town -> Capital, Lv.1-40) ====================
  const stages = [
    {
      id: "bandit-road",
      chapter: "第一幕",
      name: "北门荒野 · 12 房硬核突围",
      factionName: "山贼",
      recLv: "Lv.1 - 8",
      minRecLv: 1,
      dropFocus: "12房 · 7房逃跑带奖 · 死亡全丢",
      relicReward: "rel_bandit_ledger",
      bg: "../assets/fields/pasture-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ffd56c",
      platformStyle: "timber",
      platforms: [
        { x: 390, y: 350, w: 210, oneWay: true },
        { x: 720, y: 256, w: 220, oneWay: true },
        { x: 1020, y: 350, w: 230, oneWay: true },
        { x: 1410, y: 346, w: 200, oneWay: true },
        { x: 1680, y: 246, w: 250, oneWay: true },
        { x: 2040, y: 348, w: 240, oneWay: true },
        { x: 2540, y: 344, w: 180, oneWay: true }
      ],
      roster: ["bandit-bow", "bandit-sword", "bandit-axe"],
      eliteMap: { 0: { type: "bandit-axe", name: "黑风斧头目" }, 1: { type: "bandit-sword", name: "山道断刃首领" } },
      boss: specs["bandit-cav"],
      subtitle: "纯硬核 12 房间突围！局内无箱子无篝火、禁止升级：7号【懦夫房】可逃跑带走奖励，硬闯 8~12 房掉率+45%，战死则颗粒无收！"
    },
    {
      id: "bounty-mill",
      chapter: "第二幕",
      name: "白溪驿路 · 重赏截杀",
      factionName: "赏金猎人",
      recLv: "Lv.8 - 16",
      minRecLv: 8,
      dropFocus: "主掉：黄晶 / 红晶 · 高金币",
      relicReward: "rel_bounty_wax",
      bg: "../assets/fields/mill-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ffbe6b",
      platformStyle: "mill",
      platforms: [
        { x: 360, y: 348, w: 240, oneWay: true },
        { x: 660, y: 248, w: 240, oneWay: true },
        { x: 1060, y: 344, w: 260, oneWay: true },
        { x: 1460, y: 250, w: 210, oneWay: true },
        { x: 1760, y: 348, w: 250, oneWay: true },
        { x: 2120, y: 252, w: 230, oneWay: true },
        { x: 2560, y: 344, w: 185, oneWay: true }
      ],
      roster: ["bounty-bow", "bounty-thief", "bounty-raider"],
      eliteMap: { 0: { type: "bounty-bow", name: "赏金狙手·冷箭" }, 1: { type: "bounty-thief", name: "赏金暗刃·毒牙" } },
      boss: specs["bounty-boss"],
      subtitle: "十万金币悬赏引来大批猎人团。反杀伏兵，夺取王室火漆密令！"
    },
    {
      id: "kingdom-grove",
      chapter: "第三幕",
      name: "北行官道 · 铁骑封锁",
      factionName: "王国军",
      recLv: "Lv.16 - 24",
      minRecLv: 16,
      dropFocus: "主掉：蓝晶 / 绿晶",
      relicReward: "rel_kingdom_orders",
      bg: "../assets/fields/grove-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ff9b8c",
      platformStyle: "fort",
      platforms: [
        { x: 380, y: 346, w: 230, oneWay: true },
        { x: 740, y: 346, w: 260, oneWay: true },
        { x: 1060, y: 244, w: 250, oneWay: true },
        { x: 1460, y: 346, w: 250, oneWay: true },
        { x: 1840, y: 246, w: 240, oneWay: true },
        { x: 2160, y: 346, w: 240, oneWay: true },
        { x: 2540, y: 342, w: 190, oneWay: true }
      ],
      roster: ["kingdom-bow", "kingdom-cav", "kingdom-armor", "kingdom-axe"],
      eliteMap: { 0: { type: "kingdom-armor", name: "王国军重盾百长" }, 1: { type: "kingdom-axe", name: "边防钢斧将·哈伦" } },
      boss: specs["kingdom-boss"],
      subtitle: "维克托调动王国军封锁官道。正面击溃边防钢斧将与巡骑队长！"
    },
    {
      id: "assassin-pass",
      chapter: "第四幕",
      name: "裂谷山口 · 断风追命",
      factionName: "黑衣死士",
      recLv: "Lv.24 - 32",
      minRecLv: 24,
      dropFocus: "主掉：蓝晶 / 黄晶",
      relicReward: "rel_wind_scroll",
      bg: "../assets/fields/pass-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#c59cff",
      platformStyle: "cliff",
      platforms: [
        { x: 360, y: 348, w: 210, oneWay: true },
        { x: 640, y: 246, w: 220, oneWay: true },
        { x: 960, y: 346, w: 210, oneWay: true },
        { x: 1280, y: 238, w: 240, oneWay: true },
        { x: 1620, y: 346, w: 230, oneWay: true },
        { x: 1950, y: 244, w: 240, oneWay: true },
        { x: 2260, y: 348, w: 190, oneWay: true },
        { x: 2560, y: 340, w: 180, oneWay: true }
      ],
      roster: ["assassin-bow", "assassin-blade", "assassin-silver"],
      eliteMap: { 0: { type: "assassin-blade", name: "断风步·影卫" }, 1: { type: "assassin-silver", name: "暗银面具死士" } },
      boss: specs["assassin-boss"],
      subtitle: "金库火夜那批银面死士以「断风步」截击山口——清算统领幽枭！"
    },
    {
      id: "regent-gate",
      chapter: "第五幕",
      name: "灰烬关隘 · 亲卫铁壁",
      factionName: "摄政亲卫",
      recLv: "Lv.32 - 40",
      minRecLv: 32,
      dropFocus: "全四色高爆 · 冲击满级",
      relicReward: "rel_regent_badge",
      bg: "../assets/ui/battle-bg-ashgate.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ff6b81",
      platformStyle: "ashgate",
      platforms: [
        { x: 380, y: 346, w: 240, oneWay: true },
        { x: 740, y: 244, w: 250, oneWay: true },
        { x: 1120, y: 346, w: 260, oneWay: true },
        { x: 1520, y: 244, w: 240, oneWay: true },
        { x: 1880, y: 346, w: 250, oneWay: true },
        { x: 2220, y: 248, w: 210, oneWay: true },
        { x: 2550, y: 342, w: 190, oneWay: true }
      ],
      roster: ["regent-bow", "regent-cav", "regent-armor"],
      eliteMap: { 0: { type: "regent-cav", name: "亲卫黑骑先锋" }, 1: { type: "regent-armor", name: "亲卫盾将·加文" } },
      boss: specs["regent-boss"],
      subtitle: "王都门户前的终极防线！正面击破亲卫百夫长卡尔文，剑指王都救王储！"
    }
  ];

  function startAttack(e, kind, title) {
    Object.assign(e, {
      state: "attack",
      stateFrame: 0,
      stateProgress: 0,
      moveHitDone: false,
      waveFired: false,
      secondBeatDone: false,
      blinkDone: false,
      airReleased: false,
      clonesSpawned: false,
      telegraphDrawn: false,
      comboRemain: 0,
      attackKind: kind,
      isHeavyAttack: ["lunge", "shockwave", "signature", "blink_crescent", "clone_cross", "shadow_blink", "elite_cleave", "elite_flurry"].includes(kind),
      vx: 0
    });
    if (title) PTD.VFX.spawnCallout(e.x, e.y - (e.isBoss ? 235 : 178), title, e.spec.color, 0.78);
  }

  function decide(e, dist, active) {
    const role = e.spec.role;
    const isAssassin = e.spec.faction === "assassin";
    const range = { ranged: isAssassin ? 540 : 455, ambush: isAssassin ? 420 : 310, melee: 112, boss: isAssassin ? 540 : 425 }[role];

    // --- ELITE SUPER-ARMOR MINI-SKILLS (Chapter 1-5 Non-Assassin Elites!) ---
    if (e.isElite && !isAssassin && e.aiCooldown <= 0 && (e.eliteCooldown || 0) <= 0) {
      if (role === "ranged" && dist < 500) {
        e.eliteCooldown = 4.5;
        startAttack(e, "elite_fan", "⚡ 穿云三连矢！");
        return true;
      }
      if (role === "melee" && dist < 330) {
        e.eliteCooldown = 4.6;
        const isShield = (e.spec.spriteId || "").includes("armor");
        startAttack(e, "elite_cleave", isShield ? "⚡ 震盾裂地波！" : "⚡ 裂地重劈！");
        return true;
      }
      if (role === "ambush" && dist < 360) {
        e.eliteCooldown = 4.4;
        const isCav = (e.spec.spriteId || "").includes("cav");
        startAttack(e, "elite_flurry", isCav ? "⚡ 破阵二连刺！" : "⚡ 疾风二连斩！");
        return true;
      }
    }

    // --- ENDGAME BLACK-CLAD ASSASSIN TACTICAL AI (Prologue & Chapter 4!) ---
    if (isAssassin && e.aiCooldown <= 0 && (e.isBoss || active < 5)) {
      if (e.isBoss) {
        const order = e.enraged
          ? ["blink_crescent", "clone_cross", "silver_triple", "air_barrage", "signature"]
          : ["silver_triple", "blink_crescent", "air_barrage", "signature", "blink_crescent"];
        const kind = order[(e.pattern || 0) % order.length];
        e.pattern = (e.pattern || 0) + 1;
        if (kind === "silver_triple" && dist > 235) {
          e.pattern--;
          e.state = "walk";
          e.vx = e.facing * e.moveSpd * 1.2;
          return false;
        }
        const bossTitles = {
          silver_triple: "银影三连斩！",
          blink_crescent: "瞬闪背袭 · 断空月轮！",
          air_barrage: "暗影天降苦无阵！",
          signature: e.spec.signature || "侧殿影袭！",
          clone_cross: "⚡ 银枭影域 · 双影合杀！"
        };
        startAttack(e, kind, bossTitles[kind]);
        if (kind === "silver_triple") e.comboRemain = 2;
        return true;
      }

      if (role === "ranged") {
        // Close-range emergency acrobatic backflip + Shadow Rupture Mine!
        if (dist < 185 && (e.backstepCooldown || 0) <= 0) {
          e.backstepCooldown = 4.6;
          startAttack(e, "backstep_mine", "影跃 · 紫焰爆符！");
          return true;
        }
        if (dist < range) {
          const useFan = ((e.pattern || 0) % 2 === 0);
          e.pattern = (e.pattern || 0) + 1;
          startAttack(e, useFan ? "shadow_volley" : "snipe_bolt", useFan ? "三向暗镖！" : "紫影狙杀！");
          return true;
        }
      }

      if (role === "ambush" || role === "melee") {
        // Mid-range Shadowstep Blink Behind Player!
        if (dist >= 165 && dist <= 430 && (e.blinkCooldown || 0) <= 0) {
          e.blinkCooldown = e.isElite ? 3.6 : 5.2;
          startAttack(e, "shadow_blink", "断风瞬步 · 背刺！");
          return true;
        }
        // Close-range Twin X-Cross Slash Combo!
        if (dist <= 165) {
          startAttack(e, "cross_slash", "十字断影斩！");
          return true;
        }
      }
    }

    if (e.aiCooldown <= 0 && dist < range && (e.isBoss || active < 5)) {
      if (e.isBoss) {
        const order =
          e.spec.faction === "bounty"
            ? ["lunge", "volley", "signature", "normal", "shockwave"]
            : ["lunge", "shockwave", "signature", "normal", "volley"];
        const kind = order[(e.pattern || 0) % order.length];
        e.pattern = (e.pattern || 0) + 1;
        if (kind === "normal" && dist > 158) {
          e.pattern--;
          e.state = "walk";
          e.vx = e.facing * e.moveSpd;
          return false;
        }
        const labelMap = {
          lunge: "疾突斩",
          shockwave: "裂地冲击",
          volley: e.spec.faction === "bounty" ? "飞刃齐射" : "箭雨压制",
          signature: e.spec.signature,
          normal: "连击"
        };
        startAttack(e, kind, labelMap[kind]);
        if (kind === "normal") e.comboRemain = e.enraged ? 2 : 1;
      } else {
        const ambushCall = e.spec.faction === "kingdom" || e.spec.faction === "regent" ? "枪骑冲锋！" : "突袭！";
        startAttack(e, role === "ranged" ? "bolt" : role === "ambush" ? "lunge" : "normal", role === "ambush" ? ambushCall : "");
      }
      return true;
    }
    let dir = dist > range * 0.78 ? 1 : role === "ranged" && dist < 185 ? -1 : 0;
    if (e.isBoss && dist > 136) dir = 1;
    e.state = dir ? "walk" : "idle";
    e.vx += (dir * e.facing * e.moveSpd - e.vx) * 0.15;
    return false;
  }

  function release(e, player, waves, width) {
    const kind = e.attackKind;
    const ground = PTD.Renderer.GROUND_Y;
    const originY = e.y - 96;
    const base = {
      x: e.x + e.facing * 52,
      dir: e.facing,
      speed: 385,
      vy: 0,
      dmg: e.spec.dmg,
      color: e.spec.color,
      projStyle: e.spec.projStyle || "arrow",
      life: 2.2,
      owner: e.id
    };
    if (kind === "bolt" || kind === "volley" || kind === "shadow_volley" || kind === "snipe_bolt" || kind === "elite_fan") {
      const targetY = player.y - 84;
      const distX = Math.max(120, Math.abs(player.x - base.x));
      if (kind === "bolt" || kind === "snipe_bolt") {
        // Aim gently across elevation differences so elevated archers snipe cleanly down/up!
        const spd = kind === "snipe_bolt" ? 560 : e.spec.faction === "assassin" ? 455 : 395;
        const rawVy = ((targetY - originY) / (distX / spd));
        const clampedVy = Math.max(-230, Math.min(230, rawVy));
        waves.push({
          ...base,
          shape: "bolt",
          y: originY,
          speed: spd,
          vy: clampedVy,
          dmg: kind === "snipe_bolt" ? Math.round(e.spec.dmg * 1.18) : e.spec.dmg,
          color: kind === "snipe_bolt" ? "#ff5ca8" : base.color
        });
      } else {
        const offsets = kind === "shadow_volley" || kind === "elite_fan" ? [-62, 0, 62] : [-46, 0, 48];
        offsets.forEach((dyOff, i) => {
          const spd = (kind === "shadow_volley" || kind === "elite_fan" ? 485 : e.spec.faction === "assassin" ? 445 : 390) + i * 32;
          const rawVy = ((targetY + dyOff - originY) / (distX / spd));
          const clampedVy = Math.max(-250, Math.min(250, rawVy));
          waves.push({ ...base, shape: "bolt", y: Math.min(ground - 32, originY + dyOff * 0.4), speed: spd, vy: clampedVy, dmg: kind === "elite_fan" ? Math.round(e.spec.dmg * 1.12) : e.spec.dmg });
        });
      }
    } else if (kind === "blink_crescent") {
      // Wide Razor Silver-Violet Crescent Blade Wave!
      waves.push({
        ...base,
        shape: "crescent",
        x: e.x + e.facing * 56,
        y: Math.min(ground, e.y),
        speed: e.enraged ? 640 : 540,
        dmg: Math.round(e.spec.dmg * 1.15),
        color: "#d49bff",
        height: 126,
        life: 1.55
      });
    } else if (kind === "cross_slash") {
      // Short-range razor crescent emitted on the 2nd beat of Twin Cross Slash!
      waves.push({
        ...base,
        shape: "crescent",
        x: e.x + e.facing * 44,
        y: Math.min(ground, e.y),
        speed: 450,
        dmg: Math.round(e.spec.dmg * 0.9),
        color: "#b77dff",
        height: 88,
        life: 0.42
      });
    } else if (kind === "signature") {
      if (e.spec.region === "prologue") {
        // Dual silver-violet crescents + 3 converging shadow pillars!
        waves.push({ ...base, shape: "crescent", y: ground, speed: 510, height: 108, color: "#c585ff", life: 1.35 });
        waves.push({ ...base, shape: "bolt", y: ground - 118, speed: 485, color: "#ff5ca8" });
        [-115, 0, 115].forEach((gap, i) =>
          waves.push({
            ...base,
            shape: "pillar",
            x: Math.max(48, Math.min(width - 48, player.x + gap)),
            speed: 0,
            y: ground,
            delay: 0.56 + i * 0.16,
            life: 0.26,
            height: 195
          })
        );
      } else if (e.spec.region === "bandit-road") {
        for (const dir of [-1, 1]) {
          for (const delay of [0, 0.34]) {
            waves.push({ ...base, dir, delay, speed: 495, dmg: Math.round(e.spec.dmg * 1.05) });
          }
        }
      } else if (e.spec.region === "bounty-mill") {
        [52, 118].forEach((h) => waves.push({ ...base, shape: "bolt", y: ground - h, speed: 460 }));
        [-115, 0, 115].forEach((gap, i) =>
          waves.push({
            ...base,
            shape: "pillar",
            x: Math.max(36, Math.min(width - 36, player.x + gap)),
            speed: 0,
            y: ground,
            delay: 0.56 + i * 0.16,
            life: 0.26,
            height: 175
          })
        );
      } else if (e.spec.region === "kingdom-grove") {
        waves.push({ ...base, delay: 0.08, speed: 520 });
        [-90, 0, 90].forEach((gap, i) =>
          waves.push({
            ...base,
            shape: "pillar",
            x: Math.max(36, Math.min(width - 36, player.x + gap)),
            speed: 0,
            y: ground,
            delay: 0.58 + i * 0.18,
            life: 0.26,
            height: 195
          })
        );
      } else if (e.spec.region === "assassin-pass") {
        [44, 96, 148].forEach((h, i) => waves.push({ ...base, shape: "bolt", y: ground - h, speed: 470 + i * 36 }));
        [-145, -50, 50, 145].forEach((gap, i) =>
          waves.push({
            ...base,
            shape: "pillar",
            x: Math.max(36, Math.min(width - 36, player.x + gap)),
            speed: 0,
            y: ground,
            delay: 0.52 + i * 0.14,
            life: 0.26,
            height: 225
          })
        );
      } else {
        for (const dir of [-1, 1]) waves.push({ ...base, dir, delay: 0.12, speed: 540, dmg: Math.round(e.spec.dmg * 1.05) });
        [-165, -55, 55, 165].forEach((gap, i) =>
          waves.push({
            ...base,
            shape: "pillar",
            x: Math.max(36, Math.min(width - 36, player.x + gap)),
            speed: 0,
            y: ground,
            delay: 0.56 + i * 0.16,
            life: 0.28,
            height: 245
          })
        );
      }
    }
  }

  function hazardBox(w, ground) {
    if (w.shape === "bolt") return { x: w.x - 18, y: w.y - 9, w: 36, h: 18 };
    if (w.shape === "crescent") {
      const h = w.height || 110;
      return { x: w.x - 24, y: (w.y || ground) - h, w: 48, h };
    }
    if (w.shape === "pillar") return { x: w.x - 24, y: ground - w.height, w: 48, h: w.height };
    return { x: w.x - 24, y: ground - 82, w: 48, h: 82 };
  }

  function drawHazard(ctx, w, ground) {
    if (!w.shape) return false;
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.fillStyle = w.color;
    ctx.strokeStyle = w.color;
    ctx.lineWidth = 2;

    if (w.shape === "crescent") {
      const h = w.height || 115;
      ctx.scale(w.dir, 1);
      // Dark violet ink rim for crisp contrast
      ctx.fillStyle = "#19072b";
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.quadraticCurveTo(44, -h * 0.5, 16, -h);
      ctx.quadraticCurveTo(-8, -h * 0.5, -24, 0);
      ctx.closePath();
      ctx.fill();
      // Blazing additive silver-violet crescent energy arc!
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowColor = w.color || "#c585ff";
      ctx.shadowBlur = 22;
      ctx.fillStyle = w.color || "#c585ff";
      ctx.beginPath();
      ctx.moveTo(22, -2);
      ctx.quadraticCurveTo(38, -h * 0.5, 14, -h + 4);
      ctx.quadraticCurveTo(-2, -h * 0.5, -18, -2);
      ctx.closePath();
      ctx.fill();
      // Razor white-hot leading edge
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(20, -4);
      ctx.quadraticCurveTo(34, -h * 0.5, 14, -h + 8);
      ctx.quadraticCurveTo(18, -h * 0.5, 8, -4);
      ctx.closePath();
      ctx.fill();
    } else if (w.shape === "bolt") {
      const angle = Math.atan2(w.vy || 0, Math.abs(w.speed || 380));
      ctx.scale(w.dir, 1);
      ctx.rotate(angle);
      if (w.projStyle === "dagger" || w.projStyle === "kunai") {
        // Trailing violet energy ribbon behind kunai!
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = w.color;
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.moveTo(-12, -3.5);
        ctx.lineTo(-46, 0);
        ctx.lineTo(-12, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(3, -6.5);
        ctx.lineTo(-18, 0);
        ctx.lineTo(3, 6.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-7, -1.5, 22, 3);
      } else {
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = "rgba(255, 245, 210, 0.32)";
        ctx.fillRect(-34, -1.5, 24, 3);
        ctx.fillStyle = "#e6d8c0";
        ctx.fillRect(-16, -1.5, 28, 3);
        ctx.fillStyle = w.color;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(8, -5.5);
        ctx.lineTo(11, 0);
        ctx.lineTo(8, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-22, -5);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-22, 5);
        ctx.closePath();
        ctx.fill();
      }
    } else if (w.delay > 0) {
      const pulse = 0.58 + 0.36 * Math.cos(w.delay * 24);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = w.color;
      ctx.fillRect(-24, -5, 48, 5);
      ctx.strokeStyle = "#fff4cf";
      ctx.strokeRect(-22, -13, 44, 10);
      ctx.globalAlpha = pulse * 0.45;
      ctx.fillRect(-2, -w.height * 0.65, 4, w.height * 0.65);
    } else {
      ctx.globalAlpha = Math.min(0.95, w.life * 5);
      ctx.shadowColor = w.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-10, -w.height * 0.72);
      ctx.lineTo(0, -w.height);
      ctx.lineTo(10, -w.height * 0.72);
      ctx.lineTo(22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff8df";
      ctx.fillRect(-4, -w.height * 0.84, 8, w.height * 0.84);
    }
    ctx.restore();
    return true;
  }

  function spriteUrl(spriteId) {
    return `${spriteRoot}stand-${spriteId}-r.png`;
  }

  function portraitUrl(portraitId) {
    return `${portraitRoot}${portraitId}.png`;
  }

  function cell(e) {
    const url = spriteUrl(e.spec.spriteId || e.enemyType);
    const image = PTD.Assets.getImage(url);
    if (!image || !image.complete || !image.naturalWidth) return null;
    return {
      image,
      x: 0,
      y: 0,
      w: image.naturalWidth,
      h: image.naturalHeight,
      humanSprite: true
    };
  }

  return {
    spriteRoot,
    portraitRoot,
    spriteUrl,
    portraitUrl,
    prologueStage,
    stages,
    specs,
    startAttack,
    decide,
    release,
    hazardBox,
    drawHazard,
    cell
  };
})();
