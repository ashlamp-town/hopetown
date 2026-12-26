/* Praise Tomorrow - Core RPG Engine: Lv.1-40 Curve, Hope Town Shop, 4-Tab Backpack, ASTLIBRA 4-Color Growth Board & Story Scripts */
window.PTD = window.PTD || {};

PTD.RPG = (() => {
  const SAVE_KEY = "ptd_leo_rpg_v1";
  const MAX_LEVEL = 40;

  // Smooth Lv.1 -> Lv.40 EXP Curve
  function expToNext(lv) {
    if (lv >= MAX_LEVEL) return 0;
    return Math.round(90 + lv * 42 + lv * lv * 7.5);
  }

  const RARITY_META = {
    common: { name: "普通", color: "#d6d1c4" },
    uncommon: { name: "精良", color: "#52e088" },
    rare: { name: "稀有", color: "#58b8ff" },
    epic: { name: "史诗", color: "#c27dff" },
    legendary: { name: "传说", color: "#ffd859" }
  };

  // ==================== HOPE TOWN SHOP & ITEM CATALOG (Chain-Ready Schema) ====================
  const ITEMS = {
    // --- WEAPONS (10 Tiers: Lv.1 -> Lv.36) ---
    w_rusty: {
      id: "w_rusty", name: "生锈短剑", slot: "weapon", category: "equip", rarity: "common", reqLevel: 1,
      price: 40, sellPrice: 15, chainReady: true, stats: { atk: 10 },
      desc: "逃抵希望镇时唯一剩在身边的旧剑，刃口已卷。"
    },
    w_watch_iron: {
      id: "w_watch_iron", name: "守夜铁剑", slot: "weapon", category: "equip", rarity: "common", reqLevel: 1,
      price: 180, sellPrice: 70, chainReady: true, stats: { atk: 22, crit: 2 },
      desc: "希望镇铁匠铺常备长剑，重心趁手，适合初出北门。"
    },
    w_north_steel: {
      id: "w_north_steel", name: "北门精钢剑", slot: "weapon", category: "equip", rarity: "uncommon", reqLevel: 5,
      price: 520, sellPrice: 210, chainReady: true, stats: { atk: 40, crit: 4 },
      desc: "反复锻打的北境精钢，斩开山贼铁斧毫不费力。"
    },
    w_wind_hunter: {
      id: "w_wind_hunter", name: "猎手破风刃", slot: "weapon", category: "equip", rarity: "uncommon", reqLevel: 9,
      price: 1150, sellPrice: 460, chainReady: true, stats: { atk: 62, crit: 7 },
      desc: "仿赏金猎人窄刃打造的轻快战剑，暴击手感极佳。"
    },
    w_frontier_officer: {
      id: "w_frontier_officer", name: "边防军官剑", slot: "weapon", category: "equip", rarity: "rare", reqLevel: 14,
      price: 2300, sellPrice: 920, chainReady: true, stats: { atk: 92, def: 6, crit: 8 },
      desc: "王国边防精锐制式骑士剑，兼顾破甲与格挡稳度。"
    },
    w_amber_tempered: {
      id: "w_amber_tempered", name: "琥珀淬火长剑", slot: "weapon", category: "equip", rarity: "rare", reqLevel: 19,
      price: 4100, sellPrice: 1650, chainReady: true, stats: { atk: 128, crit: 10, hp: 60 },
      desc: "以极北琥珀灯油淬火，挥刃间隐现一线金色余烬。"
    },
    w_silver_sever: {
      id: "w_silver_sever", name: "暗银断风刃", slot: "weapon", category: "equip", rarity: "epic", reqLevel: 24,
      price: 6800, sellPrice: 2700, chainReady: true, stats: { atk: 168, crit: 14 },
      desc: "融合暗银死士锻造工艺的狭长太刀，出剑如风断云开。"
    },
    w_regent_breaker: {
      id: "w_regent_breaker", name: "亲卫破甲重剑", slot: "weapon", category: "equip", rarity: "epic", reqLevel: 29,
      price: 10500, sellPrice: 4200, chainReady: true, stats: { atk: 215, def: 12, crit: 15 },
      desc: "专为斩裂摄政亲卫重盾锻造，每一击皆有千钧之势。"
    },
    w_sunlight_oath: {
      id: "w_sunlight_oath", name: "旭日誓约之剑", slot: "weapon", category: "equip", rarity: "legendary", reqLevel: 34,
      price: 16500, sellPrice: 6600, chainReady: true, stats: { atk: 272, crit: 18, hp: 140 },
      desc: "剑格铭刻王室太阳纹章，斩向王都的希望之刃。"
    },
    w_praise_tomorrow: {
      id: "w_praise_tomorrow", name: "赞美明天 · 黎明之刃", slot: "weapon", category: "equip", rarity: "legendary", reqLevel: 38,
      price: 26000, sellPrice: 10400, chainReady: true, stats: { atk: 345, def: 18, crit: 24, hp: 220 },
      desc: "希望镇与星芒共铸的终极圣剑，一线金辉照彻长夜。"
    },

    // --- ARMORS (8 Tiers: Lv.1 -> Lv.36) ---
    a_worn_coat: {
      id: "a_worn_coat", name: "破旧旅衣", slot: "armor", category: "equip", rarity: "common", reqLevel: 1,
      price: 30, sellPrice: 12, chainReady: true, stats: { def: 4, hp: 20 },
      desc: "沾满烟灰与雪泥的旧外套，勉强遮风挡寒。"
    },
    a_leather_vest: {
      id: "a_leather_vest", name: "粗革护胸", slot: "armor", category: "equip", rarity: "common", reqLevel: 2,
      price: 210, sellPrice: 85, chainReady: true, stats: { def: 12, hp: 55 },
      desc: "希望镇猎户鞣制的厚牛皮甲，轻便耐砍。"
    },
    a_hunter_cloak: {
      id: "a_hunter_cloak", name: "白溪猎手风衣", slot: "armor", category: "equip", rarity: "uncommon", reqLevel: 7,
      price: 780, sellPrice: 310, chainReady: true, stats: { def: 24, hp: 115, crit: 3 },
      desc: "内衬软钢片的长风衣，防箭又不妨碍闪避奔跑。"
    },
    a_kingdom_mail: {
      id: "a_kingdom_mail", name: "王国锁子战甲", slot: "armor", category: "equip", rarity: "rare", reqLevel: 13,
      price: 1950, sellPrice: 780, chainReady: true, stats: { def: 42, hp: 210 },
      desc: "官道守军制式锁子甲，正面抗击战斧依旧稳健。"
    },
    a_frontier_plate: {
      id: "a_frontier_plate", name: "边防重钢胸甲", slot: "armor", category: "equip", rarity: "rare", reqLevel: 19,
      price: 3800, sellPrice: 1520, chainReady: true, stats: { def: 64, hp: 330 },
      desc: "厚重却关节灵活的边防精甲，足以直面骑枪冲锋。"
    },
    a_shadow_mantle: {
      id: "a_shadow_mantle", name: "暗银织影战袍", slot: "armor", category: "equip", rarity: "epic", reqLevel: 25,
      price: 6900, sellPrice: 2760, chainReady: true, stats: { def: 86, hp: 460, crit: 6 },
      desc: "暗银丝线编织的轻甲披风，大幅卸去「断风步」斩力。"
    },
    a_regent_gilded: {
      id: "a_regent_gilded", name: "亲卫黑铁鎏金甲", slot: "armor", category: "equip", rarity: "epic", reqLevel: 31,
      price: 11800, sellPrice: 4720, chainReady: true, stats: { def: 116, hp: 640, atk: 20 },
      desc: "以摄政亲卫同级黑铁铸就，防御与气势兼具。"
    },
    a_dawn_aegis: {
      id: "a_dawn_aegis", name: "希望镇 · 黎明守夜铠", slot: "armor", category: "equip", rarity: "legendary", reqLevel: 36,
      price: 21000, sellPrice: 8400, chainReady: true, stats: { def: 154, hp: 900, atk: 35, crit: 8 },
      desc: "为重返王都而打造的传说战铠，立于千军之前巍然不动。"
    },

    // --- ACCESSORIES (7 Tiers: Lv.1 -> Lv.35) ---
    acc_copper_ring: {
      id: "acc_copper_ring", name: "粗铜护指环", slot: "accessory", category: "equip", rarity: "common", reqLevel: 1,
      price: 160, sellPrice: 65, chainReady: true, stats: { atk: 6, hp: 35 },
      desc: "铁匠随手打的护指环，握剑更稳。"
    },
    acc_wolf_fang: {
      id: "acc_wolf_fang", name: "北境狼牙挂坠", slot: "accessory", category: "equip", rarity: "uncommon", reqLevel: 6,
      price: 680, sellPrice: 270, chainReady: true, stats: { atk: 14, crit: 6 },
      desc: "北方山民祈福之物，激发战斗直觉与暴击。"
    },
    acc_amber_lamp: {
      id: "acc_amber_lamp", name: "琥珀微光吊坠", slot: "accessory", category: "equip", rarity: "rare", reqLevel: 12,
      price: 1750, sellPrice: 700, chainReady: true, stats: { hp: 140, def: 14, stMax: 20 },
      desc: "封存着一滴希望镇琥珀灯油，令技力充盈不绝。"
    },
    acc_bounty_seal: {
      id: "acc_bounty_seal", name: "黑羽悬赏印戒", slot: "accessory", category: "equip", rarity: "rare", reqLevel: 18,
      price: 3400, sellPrice: 1360, chainReady: true, stats: { atk: 28, crit: 10, goldBonus: 0.15 },
      desc: "赏金行会暗印戒指，精准切中要害并提升 15% 金币收益。"
    },
    acc_owl_signet: {
      id: "acc_owl_signet", name: "断风银枭指环", slot: "accessory", category: "equip", rarity: "epic", reqLevel: 25,
      price: 6400, sellPrice: 2560, chainReady: true, stats: { atk: 44, crit: 13, stMax: 30 },
      desc: "暗银死士高位信物，挥刃节奏与技力恢复全面提升。"
    },
    acc_regent_crest: {
      id: "acc_regent_crest", name: "摄政赤金勋章", slot: "accessory", category: "equip", rarity: "epic", reqLevel: 31,
      price: 10800, sellPrice: 4320, chainReady: true, stats: { atk: 62, def: 24, hp: 280 },
      desc: "战场上夺来的亲卫勋章，攻守全能。"
    },
    acc_star_resonance: {
      id: "acc_star_resonance", name: "星芒共鸣圣链", slot: "accessory", category: "equip", rarity: "legendary", reqLevel: 36,
      price: 19500, sellPrice: 7800, chainReady: true, stats: { atk: 88, def: 32, hp: 420, crit: 16, stMax: 45 },
      desc: "与王储星芒铜坠产生强烈共鸣的古银锁链，全属性大幅跃升。"
    },

    // --- CONSUMABLES (Hope Town Apothecary - ONLY way to heal in combat!) ---
    pot_hp_small: {
      id: "pot_hp_small", name: "希望镇草药瓶", slot: "potHp", category: "consumable", rarity: "common", reqLevel: 1,
      price: 55, sellPrice: 20, healPct: 0.45, healFlat: 45,
      desc: "战斗中按 [Q] 饮用：立即回复 45% + 45 点生命值。"
    },
    pot_hp_large: {
      id: "pot_hp_large", name: "琥珀秘酿红药", slot: "potHp", category: "consumable", rarity: "rare", reqLevel: 10,
      price: 185, sellPrice: 70, healPct: 0.85, healFlat: 120,
      desc: "战斗中按 [Q] 优先饮用：立即回复 85% + 120 点生命值。"
    },
    pot_st: {
      id: "pot_st", name: "灯油技力瓶", slot: "potSt", category: "consumable", rarity: "uncommon", reqLevel: 1,
      price: 75, sellPrice: 28, stRestore: 75,
      desc: "战斗中按 [E] 饮用：立即回复 75 点 ST 技力，连放凭依技！"
    },

    // --- STORY RELICS (Soulbound Narrative Collectibles with Passive Perks) ---
    rel_pendant: {
      id: "rel_pendant", name: "星芒小铜坠", category: "relic", rarity: "legendary",
      desc: "王储托付给里奥的贴身信物。序章庇护后暂时沉寂，每击破一位强敌都在重新苏醒。（被动：全经验获取 +10%）"
    },
    rel_sun_sash: {
      id: "rel_sun_sash", name: "焦边太阳旗", category: "relic", rarity: "epic",
      desc: "金库火夜侧殿扯下的半截王室金旗，紧紧缠在里奥腰间止血。（被动：基础暴击伤害 +10%）"
    },
    rel_bandit_ledger: {
      id: "rel_bandit_ledger", name: "山贼截粮账本", category: "relic", rarity: "uncommon",
      desc: "从石门匪首·铁骑营帐搜出的账册，记录了流向北境山道的黑市粮车。（被动：金币掉落 +8%）"
    },
    rel_bounty_wax: {
      id: "rel_bounty_wax", name: "王室火漆悬赏令", category: "relic", rarity: "rare",
      desc: "黑羽罗伊随身携带的十万金币密令，火漆印章直指摄政大臣维克托。（被动：攻击力 +12）"
    },
    rel_kingdom_orders: {
      id: "rel_kingdom_orders", name: "巡骑封道密函", category: "relic", rarity: "rare",
      desc: "霍尔德的官道调防令，揭露「越冬三贡」被秘密截留运往王都私仓。（被动：防御力 +12）"
    },
    rel_wind_scroll: {
      id: "rel_wind_scroll", name: "「断风步」残卷", category: "relic", rarity: "epic",
      desc: "击败银面统领幽枭后缴获的死士身法秘录，令里奥的剑步更加凌厉。（被动：暴击率 +6%）"
    },
    rel_regent_badge: {
      id: "rel_regent_badge", name: "亲卫百夫长金徽", category: "relic", rarity: "legendary",
      desc: "卡尔文的摄政亲卫徽记。跨越灰烬关隘后，直通王都救出王储的道路已彻底敞开！（被动：全属性 +8%）"
    }
  };

  // ==================== ASTLIBRA-STYLE 4x40 DILUTED 4-COLOR GROWTH BOARD (160 Nodes · Lv.1 -> Lv.40) ====================
  // Each of the 4 branches stretches cleanly across 40 tiers (1 node per level!) with diluted micro-gains + Keystones.
  const GROWTH_BRANCHES = [
    { id: "blade", name: "绯红 · 剑刃", sub: "40阶 · 攻击与处决爆发", color: "#ff5c6c" },
    { id: "body", name: "翠绿 · 体魄", sub: "40阶 · 生命上限与强韧", color: "#43e084" },
    { id: "guard", name: "苍蓝 · 守御", sub: "40阶 · 防御光盾与技力", color: "#58b8ff" },
    { id: "arts", name: "琥珀 · 星芒绝技", sub: "40阶 · 重拾技能与暴击", color: "#ffd859" }
  ];

  const GROWTH_NODES = (() => {
    const out = [];

    function makeCost(tier, c1, c2, c3, c4, isKey) {
      const m = isKey ? 1.45 : 1.0;
      const p1 = Math.max(2, Math.round((1.6 + tier * 0.42 + tier * tier * 0.004) * m));
      const p2 = tier >= 5 ? Math.max(1, Math.round((0.8 + (tier - 4) * 0.25 + tier * tier * 0.002) * m)) : 0;
      const p3 = tier >= 13 ? Math.max(1, Math.round((0.8 + (tier - 12) * 0.24 + tier * tier * 0.0018) * m)) : 0;
      const p4 = tier >= 21 ? Math.max(1, Math.round((0.8 + (tier - 20) * 0.24 + tier * tier * 0.0018) * m)) : 0;
      const gold = Math.round((18 + tier * 10 + tier * tier * 1.15) * m);
      const cost = { r: 0, b: 0, y: 0, g: 0, gold };
      cost[c1] = p1;
      cost[c2] = p2;
      cost[c3] = p3;
      cost[c4] = p4;
      return cost;
    }

    function fmtEffectDesc(ef, unlockSkill) {
      const parts = [];
      if (unlockSkill === "skillSlash") parts.push("解锁 [U] 一线金·残影乱舞");
      if (unlockSkill === "skillVortex") parts.push("解锁 [O] 赤渊旋风·升龙破");
      if (unlockSkill === "skillRain") parts.push("解锁 [I] 希望镇灯·天降圣剑雨");
      if (ef.atk) parts.push(`攻击 +${ef.atk}`);
      if (ef.def) parts.push(`防御 +${ef.def}`);
      if (ef.hp) parts.push(`生命 +${ef.hp}`);
      if (ef.stMax) parts.push(`技力上限 +${ef.stMax}`);
      if (ef.crit) parts.push(`暴击 +${ef.crit}%`);
      if (ef.critDmg) parts.push(`暴伤 +${Math.round(ef.critDmg * 100)}%`);
      if (ef.riposteBonus) parts.push(`处决 +${Math.round(ef.riposteBonus * 100)}%`);
      if (ef.skillBonus) parts.push(`凭依技 +${Math.round(ef.skillBonus * 100)}%`);
      if (ef.potBonus) parts.push(`药水回复 +${Math.round(ef.potBonus * 100)}%`);
      if (ef.justGuardMs) parts.push(`弹反窗 +${ef.justGuardMs}ms`);
      if (ef.stRegen) parts.push(`技力回速 +${ef.stRegen.toFixed(1)}/s`);
      if (ef.goldBonus) parts.push(`金币收益 +${Math.round(ef.goldBonus * 100)}%`);
      return parts.join("，");
    }

    // --- 1. 绯红·剑刃 (BLADE: b1..b40, primary r -> y -> b -> g) ---
    const bladeKeys = {
      5:  { name: "★ 锋芒连斩", effect: { atk: 8, crit: 2 } },
      11: { name: "★ 断命处决 · 初悟", effect: { atk: 10, riposteBonus: 0.15 } },
      18: { name: "★ 破甲重斩", effect: { atk: 12, critDmg: 0.1 } },
      25: { name: "★ 断命处决 · 进阶", effect: { atk: 14, riposteBonus: 0.2 } },
      32: { name: "★ 一线金 · 剑圣觉醒", effect: { atk: 16, riposteBonus: 0.25 } },
      40: { name: "★ 赞美明天 · 斩夜极意", effect: { atk: 24, crit: 4, critDmg: 0.16 } }
    };
    const bladeTitles = ["铁刃砥砺", "疾风剑势", "破阵锋芒", "暗银断影", "旭日剑意"];
    for (let t = 1; t <= 40; t++) {
      const k = bladeKeys[t];
      const ef = k
        ? k.effect
        : Object.assign(
            { atk: Math.round(3 + t * 0.16) },
            t % 6 === 0 ? { crit: 1 } : {},
            t % 4 === 2 ? { critDmg: 0.02 } : {}
          );
      out.push({
        id: `b${t}`,
        tier: t,
        branch: "blade",
        isMilestone: !!k,
        name: k ? k.name : `${bladeTitles[Math.min(4, Math.floor((t - 1) / 8))]} · 第${t}阶`,
        reqLevel: t,
        prereq: t === 1 ? null : `b${t - 1}`,
        cost: makeCost(t, "r", "y", "b", "g", !!k),
        effect: ef,
        desc: fmtEffectDesc(ef)
      });
    }

    // --- 2. 翠绿·体魄 (BODY: v1..v40, primary g -> r -> b -> y) ---
    const bodyKeys = {
      6:  { name: "★ 铁骨生机", effect: { hp: 38, def: 4 } },
      12: { name: "★ 药理精通 I", effect: { hp: 48, potBonus: 0.15 } },
      20: { name: "★ 焦旗意志", effect: { hp: 62, atk: 10, def: 6 } },
      28: { name: "★ 药理精通 II", effect: { hp: 75, potBonus: 0.2 } },
      34: { name: "★ 百战之躯", effect: { hp: 88, def: 10 } },
      40: { name: "★ 不灭灯火 · 圣体", effect: { hp: 120, def: 14, potBonus: 0.25 } }
    };
    const bodyTitles = ["北境强体", "荒野韧骨", "血火行军", "孤城坚志", "不灭圣躯"];
    for (let t = 1; t <= 40; t++) {
      const k = bodyKeys[t];
      const ef = k
        ? k.effect
        : Object.assign(
            { hp: Math.round(14 + t * 0.72) },
            t % 3 === 0 ? { def: t >= 24 ? 3 : 2 } : {},
            t % 7 === 0 ? { atk: 3 } : {}
          );
      out.push({
        id: `v${t}`,
        tier: t,
        branch: "body",
        isMilestone: !!k,
        name: k ? k.name : `${bodyTitles[Math.min(4, Math.floor((t - 1) / 8))]} · 第${t}阶`,
        reqLevel: t,
        prereq: t === 1 ? null : `v${t - 1}`,
        cost: makeCost(t, "g", "r", "b", "y", !!k),
        effect: ef,
        desc: fmtEffectDesc(ef)
      });
    }

    // --- 3. 苍蓝·守御 (GUARD: g1..g40, primary b -> y -> g -> r) ---
    const guardKeys = {
      7:  { name: "★ 弹反直觉 I", effect: { def: 6, justGuardMs: 30 } },
      14: { name: "★ 守夜壁垒", effect: { def: 8, hp: 45, stMax: 8 } },
      22: { name: "★ 断风御劲 I", effect: { def: 10, stRegen: 1.0 } },
      29: { name: "★ 弹反直觉 II", effect: { def: 12, justGuardMs: 30 } },
      35: { name: "★ 不动铁壁", effect: { def: 14, hp: 80, stRegen: 1.0 } },
      40: { name: "★ 王城庇护 · 绝对防御", effect: { def: 18, hp: 110, stMax: 12, justGuardMs: 30 } }
    };
    const guardTitles = ["魔导光盾", "守夜铁卫", "官道御阵", "银雾卸力", "王城坚壁"];
    for (let t = 1; t <= 40; t++) {
      const k = guardKeys[t];
      const ef = k
        ? k.effect
        : Object.assign(
            { def: Math.round(2 + t * 0.13) },
            t % 2 === 0 ? { hp: Math.round(14 + t * 0.55) } : {},
            t % 4 === 1 ? { stMax: 4 } : {}
          );
      out.push({
        id: `g${t}`,
        tier: t,
        branch: "guard",
        isMilestone: !!k,
        name: k ? k.name : `${guardTitles[Math.min(4, Math.floor((t - 1) / 8))]} · 第${t}阶`,
        reqLevel: t,
        prereq: t === 1 ? null : `g${t - 1}`,
        cost: makeCost(t, "b", "y", "g", "r", !!k),
        effect: ef,
        desc: fmtEffectDesc(ef)
      });
    }

    // --- 4. 琥珀·星芒绝技 (ARTS: s1..s40, primary y -> r -> b -> g) ---
    const artsKeys = {
      3:  { name: "重拾技能：一线金乱舞 [U]", unlockSkill: "skillSlash", effect: { crit: 2 } },
      7:  { name: "重拾技能：赤渊升龙破 [O]", unlockSkill: "skillVortex", effect: { atk: 6, crit: 2 } },
      12: { name: "重拾技能：天降圣剑雨 [I]", unlockSkill: "skillRain", effect: { atk: 8, stMax: 8 } },
      20: { name: "★ 星芒共鸣 · 技能升阶", effect: { skillBonus: 0.22, crit: 3 } },
      30: { name: "★ 极夜掠影 · 财宝直觉", effect: { crit: 3, critDmg: 0.12, goldBonus: 0.18 } },
      40: { name: "★ 星芒真解 · 终极觉醒", effect: { atk: 22, skillBonus: 0.3, riposteBonus: 0.28, crit: 5 } }
    };
    const artsTitles = ["星芒初醒", "灯火共鸣", "残影秘律", "苍穹剑辉", "黎明星解"];
    for (let t = 1; t <= 40; t++) {
      const k = artsKeys[t];
      const ef = k
        ? k.effect
        : Object.assign(
            t % 2 === 1 ? { atk: Math.round(2 + t * 0.12) } : { skillBonus: 0.02 },
            t % 3 === 1 ? { crit: 1 } : {},
            t % 5 === 0 ? { critDmg: 0.02 } : {},
            t % 8 === 4 ? { goldBonus: 0.02 } : {},
            t % 10 === 6 ? { riposteBonus: 0.03 } : {},
            t % 12 === 9 ? { stMax: 4 } : {}
          );
      out.push({
        id: `s${t}`,
        tier: t,
        branch: "arts",
        isMilestone: !!k,
        unlockSkill: k && k.unlockSkill ? k.unlockSkill : undefined,
        name: k ? k.name : `${artsTitles[Math.min(4, Math.floor((t - 1) / 8))]} · 第${t}阶`,
        reqLevel: t,
        prereq: t === 1 ? null : `s${t - 1}`,
        cost: makeCost(t, "y", "r", "b", "g", !!k),
        effect: ef,
        desc: fmtEffectDesc(ef, k && k.unlockSkill)
      });
    }

    return out;
  })();

  // ==================== STORY SCRIPTS (Prologue + 5 Counterattack Chapters) ====================
  const STORIES = {
    prologue_intro: [
      { speaker: "旁白 · 金灯大典前夜", portrait: null, accent: "#ffd859", text: "亥时二刻，王室金库燃起冲天大火。摄政大臣维克托自导自演焚毁账册，并将六名无辜者打上通缉重犯的烙印。" },
      { speaker: "重伤的王储", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "里奥……拿着这枚「星芒小铜坠」！它里面封存着王室最后的守护剑意，能暂时赐予你破局之力！" },
      { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#f5c842", text: "殿下，您先躲进山间修道院。我扯下这面焦边太阳旗缠腰引兵北上——有铜坠在手，这群银面死士拦不住我！" },
      { speaker: "星芒共鸣", portrait: null, accent: "#78e6ff", text: "星芒铜坠临时解放！凭依技与断命一线金现已满配激活——杀出一条血路！" }
    ],
    prologue_end: [
      { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#f5c842", text: "哈……终于把追兵引到极北山谷了……远处那片琥珀色的灯光，就是希望镇吗……" },
      { speaker: "旁白 · 星芒熄灭", portrait: null, accent: "#ff7a6b", text: "胸口的星芒铜坠发出最后一声轻鸣，化作黯淡的青铜。连日血战与失血让里奥倒在了希望镇北门外……" },
      { speaker: "希望镇 · 三日后", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "伤势勉强稳住了，但铜坠里的临时神技已经耗尽，我只能从头练起。——先在希望镇置办装备、积累四色结晶变强，总有一天，我要从这里一路杀回王都救出王储！" }
    ],
    stage_intro: {
      "bandit-road": [
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#f08c4b", text: "北门外这伙山贼封住了商道，还敢打希望镇的主意。正好拿你们当磨刀石——打回王都的第一步，从这里开始！" }
      ],
      "bounty-mill": [
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ff9f43", text: "维克托居然开出十万金币悬赏我的人头……白溪驿路已经蹲满了赏金猎人，看看到底是谁猎杀谁！" }
      ],
      "kingdom-grove": [
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ef5b67", text: "王国军封锁了整条北行官道，还强征百姓的越冬三贡。既然绕不过去，那就用剑正面撕开你们的防线！" }
      ],
      "assassin-pass": [
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#b078ff", text: "裂谷山口弥漫着熟悉的气息……是金库火夜那群会「断风步」的银面死士。这一次，我不会再逃了！" }
      ],
      "regent-gate": [
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ff4769", text: "跨过灰烬关隘，南下便是王都。维克托的摄政亲卫就在前方——为了希望镇的灯火，也为了还在等我的王储，拔剑吧！" }
      ]
    },
    boss_faceoff: {
      "prologue-boss": [
        { speaker: "银面追杀队长", portrait: "../assets/units/portraits/assassin-boss.png", right: true, accent: "#b77dff", text: "奉摄政大臣密令！把王储的下落和星芒铜坠交出来，留你全尸！" },
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "想要铜坠？先接住王室最后的星芒剑光再说！" }
      ],
      "bandit-cav": [
        { speaker: "石门匪首·铁骑", portrait: "../assets/units/portraits/bandit-cav.png", right: true, accent: "#f07c3e", text: "哟，这不是通缉榜头号大肥羊里奥·沃恩吗？拿下你的脑袋，够老子快活三年！" },
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "我的脑袋很贵——就怕你这杆铁枪接不住！" }
      ],
      "bounty-boss": [
        { speaker: "赏金首领·黑羽罗伊", portrait: "../assets/units/portraits/bounty-thief.png", right: true, accent: "#ff8c38", text: "十万金币的重赏，可不是为了让你活着走出白溪驿路的。亮剑吧，里奥！" },
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "拿维克托脏钱办事的走狗，把你身上的悬赏密令留下！" }
      ],
      "kingdom-boss": [
        { speaker: "巡骑队长·霍尔德", portrait: "../assets/units/portraits/kingdom-cav.png", right: true, accent: "#f24452", text: "里奥·沃恩！竟敢反攻官道、击溃哈伦的斧阵！奉王都急令，今日绝不放你南下一步！" },
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "你们护的不是王国，是窃国贼维克托！让开去路！" }
      ],
      "assassin-boss": [
        { speaker: "暗银面具统领·幽枭", portrait: "../assets/units/portraits/assassin-boss.png", right: true, accent: "#b77dff", text: "那夜侧殿让你侥幸逃生……没想到你不仅没死，竟还敢一路杀回来！把星芒铜坠交出来！" },
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "幽枭，这笔账从金库火夜欠到现在——今天就在山口彻底清算！" }
      ],
      "regent-boss": [
        { speaker: "亲卫百夫长·卡尔文", portrait: "../assets/units/portraits/regent-boss.png", right: true, accent: "#ff4769", text: "维克托公爵有令：头号逆贼里奥·沃恩，就地格杀！有我摄政亲卫镇守灰烬关隘，你休想踏进王都半步！" },
        { speaker: "里奥 · 沃恩", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "从希望镇一路斩到这里，星芒铜坠已经再次滚烫——卡尔文，你的铁戟挡不住明天！" }
      ]
    },
    stage_clear: {
      "bandit-road": [
        { speaker: "战后收获 · 北门打通", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "击破石门匪首·铁骑，缴获「山贼截粮账本」！北门商道重开，可以返回希望镇置办更强装备、点亮星芒成长盘了！" }
      ],
      "bounty-mill": [
        { speaker: "战后收获 · 锁定黑手", portrait: "../assets/units/portraits/leo.png", accent: "#ff9f43", text: "斩落黑羽罗伊，夺得「王室火漆悬赏令」！果然是维克托在背后悬赏灭口——前方就是王国军把守的北行官道！" }
      ],
      "kingdom-grove": [
        { speaker: "战后收获 · 突破官道", portrait: "../assets/units/portraits/leo.png", accent: "#ef5b67", text: "霍尔德败退，缴获「巡骑封道密函」！越冬三贡的秘密已经握在手中，距离王都更近一步！" }
      ],
      "assassin-pass": [
        { speaker: "战后收获 · 破除断风", portrait: "../assets/units/portraits/leo.png", accent: "#b77dff", text: "银面统领幽枭伏诛！习得「断风步残卷」精要，前方只剩最后一道摄政亲卫镇守的灰烬关隘！" }
      ],
      "regent-gate": [
        { speaker: "凯旋 · 剑指王都", portrait: "../assets/units/portraits/leo.png", accent: "#ffd859", text: "亲卫百夫长·卡尔文倒下，灰烬关隘的大门轰然洞开！南方的王都已近在眼前——殿下，我带着希望镇的灯火回来救您了！（您可继续在希望镇冲刺 Lv.40 与传说金装！）" }
      ]
    }
  };

  // ==================== PERSISTENT SAVE STATE ====================
  function createFreshSave() {
    return {
      version: 1,
      prologueDone: false,
      level: 1,
      exp: 0,
      gold: 160,
      crystals: { r: 0, b: 0, y: 0, g: 0 },
      equipped: {
        weapon: "w_rusty",
        armor: "a_worn_coat",
        accessory: null
      },
      // Owned non-equipped equipment item IDs (allows duplicates/selling)
      bagEquips: [],
      consumables: {
        pot_hp_small: 3,
        pot_hp_large: 0,
        pot_st: 1
      },
      relics: ["rel_pendant", "rel_sun_sash"],
      unlockedNodes: [],
      clearedStages: [], // stage IDs cleared
      unlockedStageCount: 1, // 1..5 unlocked in Hope Town campaign map
      totalKills: 0
    };
  }

  let saveData = null;

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) {
          saveData = Object.assign(createFreshSave(), parsed);
          saveData.crystals = Object.assign({ r: 0, b: 0, y: 0, g: 0 }, parsed.crystals || {});
          saveData.equipped = Object.assign({ weapon: "w_rusty", armor: "a_worn_coat", accessory: null }, parsed.equipped || {});
          saveData.consumables = Object.assign({ pot_hp_small: 0, pot_hp_large: 0, pot_st: 0 }, parsed.consumables || {});
          return saveData;
        }
      }
    } catch (e) {}
    return null;
  }

  function hasSave() {
    return !!loadSave();
  }

  function getSave() {
    if (!saveData) saveData = loadSave() || createFreshSave();
    return saveData;
  }

  function persist() {
    if (!saveData) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }

  function resetSave(skipPrologue) {
    saveData = createFreshSave();
    if (skipPrologue) saveData.prologueDone = true;
    persist();
    return saveData;
  }

  // Compute live combat stats (handles both Prologue God-Mode & Normal Lv.1-40 RPG Mode!)
  function getComputedStats(isPrologueMode) {
    if (isPrologueMode) {
      return {
        level: 40,
        isPrologue: true,
        maxHp: 460,
        maxSt: 130,
        atk: 148,
        def: 46,
        critChance: 42,
        critMult: 1.85,
        riposteMult: 1.35,
        skillMult: 1.25,
        justGuardWindow: 0.26,
        stRegen: 4.5,
        potBonus: 0,
        goldBonus: 0,
        expBonus: 0,
        skillsUnlocked: { skillSlash: true, skillRain: true, skillVortex: true }
      };
    }

    const s = getSave();
    const lv = Math.max(1, Math.min(MAX_LEVEL, s.level || 1));

    let maxHp = 180 + (lv - 1) * 18;
    let maxSt = 100;
    let atk = Math.round(18 + (lv - 1) * 3.5);
    let def = Math.round(4 + (lv - 1) * 1.4);
    let critChance = 12;
    let critMult = 1.75;
    let riposteMult = 1.0;
    let skillMult = 1.0;
    let justGuardMs = 230;
    let stRegen = 2.6;
    let potBonus = 0;
    let goldBonus = 0;
    let expBonus = 0;
    const skillsUnlocked = { skillSlash: false, skillRain: false, skillVortex: false };

    // 1. Equipped gear bonuses
    ["weapon", "armor", "accessory"].forEach((slot) => {
      const id = s.equipped[slot];
      const it = id && ITEMS[id];
      if (!it || !it.stats) return;
      if (it.stats.atk) atk += it.stats.atk;
      if (it.stats.def) def += it.stats.def;
      if (it.stats.hp) maxHp += it.stats.hp;
      if (it.stats.stMax) maxSt += it.stats.stMax;
      if (it.stats.crit) critChance += it.stats.crit;
      if (it.stats.goldBonus) goldBonus += it.stats.goldBonus;
    });

    // 2. ASTLIBRA 4-Color Growth Board nodes
    for (const nodeId of s.unlockedNodes) {
      const n = GROWTH_NODES.find((x) => x.id === nodeId);
      if (!n) continue;
      if (n.unlockSkill) skillsUnlocked[n.unlockSkill] = true;
      const ef = n.effect || {};
      if (ef.atk) atk += ef.atk;
      if (ef.def) def += ef.def;
      if (ef.hp) maxHp += ef.hp;
      if (ef.stMax) maxSt += ef.stMax;
      if (ef.crit) critChance += ef.crit;
      if (ef.critDmg) critMult += ef.critDmg;
      if (ef.riposteBonus) riposteMult += ef.riposteBonus;
      if (ef.skillBonus) skillMult += ef.skillBonus;
      if (ef.justGuardMs) justGuardMs += ef.justGuardMs;
      if (ef.stRegen) stRegen += ef.stRegen;
      if (ef.potBonus) potBonus += ef.potBonus;
      if (ef.goldBonus) goldBonus += ef.goldBonus;
    }

    // 3. Story Relic passive perks
    if (s.relics.includes("rel_pendant")) expBonus += 0.1;
    if (s.relics.includes("rel_sun_sash")) critMult += 0.1;
    if (s.relics.includes("rel_bandit_ledger")) goldBonus += 0.08;
    if (s.relics.includes("rel_bounty_wax")) atk += 12;
    if (s.relics.includes("rel_kingdom_orders")) def += 12;
    if (s.relics.includes("rel_wind_scroll")) critChance += 6;
    if (s.relics.includes("rel_regent_badge")) {
      atk = Math.round(atk * 1.08);
      def = Math.round(def * 1.08);
      maxHp = Math.round(maxHp * 1.08);
    }

    return {
      level: lv,
      isPrologue: false,
      maxHp: Math.round(maxHp),
      maxSt: Math.round(maxSt),
      atk: Math.round(atk),
      def: Math.round(def),
      critChance: Math.min(80, Math.round(critChance)),
      critMult,
      riposteMult,
      skillMult,
      justGuardWindow: justGuardMs / 1000,
      stRegen,
      potBonus,
      goldBonus,
      expBonus,
      skillsUnlocked
    };
  }

  function addExp(amount) {
    const s = getSave();
    if (s.level >= MAX_LEVEL) return { leveledUp: false, levelsGained: 0, newLevel: s.level };
    const stats = getComputedStats(false);
    const gained = Math.max(1, Math.round(amount * (1 + stats.expBonus)));
    s.exp += gained;
    let levelsGained = 0;
    while (s.level < MAX_LEVEL) {
      const need = expToNext(s.level);
      if (s.exp >= need) {
        s.exp -= need;
        s.level += 1;
        levelsGained += 1;
      } else break;
    }
    if (s.level >= MAX_LEVEL) s.exp = 0;
    persist();
    return { leveledUp: levelsGained > 0, levelsGained, newLevel: s.level, gained };
  }

  function addGold(amount) {
    const s = getSave();
    const stats = getComputedStats(false);
    const gained = Math.max(1, Math.round(amount * (1 + stats.goldBonus)));
    s.gold += gained;
    persist();
    return gained;
  }

  function addCrystal(colorKey, amount) {
    const s = getSave();
    if (!s.crystals[colorKey] && s.crystals[colorKey] !== 0) return;
    s.crystals[colorKey] += amount || 1;
    persist();
  }

  function buyItem(itemId) {
    const s = getSave();
    const it = ITEMS[itemId];
    if (!it) return { ok: false, msg: "物品不存在" };
    if (s.gold < it.price) return { ok: false, msg: `金币不足（需要 ${it.price} G）` };

    s.gold -= it.price;
    if (it.category === "consumable") {
      s.consumables[itemId] = (s.consumables[itemId] || 0) + 1;
      persist();
      return { ok: true, msg: `已购入 ${it.name}（背包共 ${s.consumables[itemId]} 瓶）` };
    }

    // Equipment: auto-equip if player meets reqLevel & slot is empty or strictly stronger; otherwise put in bag!
    const curId = s.equipped[it.slot];
    if (s.level >= it.reqLevel && (!curId || ITEMS[curId].price < it.price)) {
      if (curId) s.bagEquips.push(curId);
      s.equipped[it.slot] = itemId;
      persist();
      return { ok: true, msg: `已购入并直接装备「${it.name}」！` };
    } else {
      s.bagEquips.push(itemId);
      persist();
      return { ok: true, msg: `已购入「${it.name}」并放入背包！` };
    }
  }

  function equipFromBag(bagIndex) {
    const s = getSave();
    const itemId = s.bagEquips[bagIndex];
    const it = itemId && ITEMS[itemId];
    if (!it || it.category !== "equip") return { ok: false, msg: "无法穿戴该物品" };
    if (s.level < it.reqLevel) return { ok: false, msg: `需要达到 Lv.${it.reqLevel} 才能穿戴！` };
    const prev = s.equipped[it.slot];
    s.bagEquips.splice(bagIndex, 1);
    if (prev) s.bagEquips.push(prev);
    s.equipped[it.slot] = itemId;
    persist();
    return { ok: true, msg: `已装备「${it.name}」` };
  }

  function sellFromBag(bagIndex) {
    const s = getSave();
    const itemId = s.bagEquips[bagIndex];
    const it = itemId && ITEMS[itemId];
    if (!it) return { ok: false, msg: "物品不存在" };
    s.bagEquips.splice(bagIndex, 1);
    s.gold += it.sellPrice || Math.round(it.price * 0.4);
    persist();
    return { ok: true, msg: `已出售「${it.name}」，获得 ${it.sellPrice} G` };
  }

  function canUnlockNode(nodeId) {
    const s = getSave();
    const n = GROWTH_NODES.find((x) => x.id === nodeId);
    if (!n) return { ok: false, reason: "节点不存在" };
    if (s.unlockedNodes.includes(nodeId)) return { ok: false, reason: "已点亮" };
    if (n.prereq && !s.unlockedNodes.includes(n.prereq)) {
      const pre = GROWTH_NODES.find((x) => x.id === n.prereq);
      return { ok: false, reason: `需先点亮「${pre ? pre.name : n.prereq}」` };
    }
    if (s.level < n.reqLevel) return { ok: false, reason: `需达到 Lv.${n.reqLevel}` };
    const c = n.cost;
    if (s.gold < c.gold) return { ok: false, reason: `金币不足（需 ${c.gold} G）` };
    if (s.crystals.r < c.r) return { ok: false, reason: `红晶不足（需 ${c.r}）` };
    if (s.crystals.b < c.b) return { ok: false, reason: `蓝晶不足（需 ${c.b}）` };
    if (s.crystals.y < c.y) return { ok: false, reason: `黄晶不足（需 ${c.y}）` };
    if (s.crystals.g < c.g) return { ok: false, reason: `绿晶不足（需 ${c.g}）` };
    return { ok: true, reason: "可点亮" };
  }

  function unlockNode(nodeId) {
    const chk = canUnlockNode(nodeId);
    if (!chk.ok) return { ok: false, msg: chk.reason };
    const s = getSave();
    const n = GROWTH_NODES.find((x) => x.id === nodeId);
    const c = n.cost;
    s.gold -= c.gold;
    s.crystals.r -= c.r;
    s.crystals.b -= c.b;
    s.crystals.y -= c.y;
    s.crystals.g -= c.g;
    s.unlockedNodes.push(nodeId);
    persist();
    return { ok: true, msg: `✨ 已点亮「${n.name}」！${n.desc}` };
  }

  function consumeHpPotion(isPrologueMode) {
    if (isPrologueMode) return { ok: false, msg: "序章星芒庇护中无需药水" };
    const s = getSave();
    const stats = getComputedStats(false);
    let pick = null;
    if ((s.consumables.pot_hp_large || 0) > 0) pick = "pot_hp_large";
    else if ((s.consumables.pot_hp_small || 0) > 0) pick = "pot_hp_small";
    if (!pick) return { ok: false, msg: "背包已无生命药水（回希望镇商店补给）" };
    s.consumables[pick] -= 1;
    persist();
    const it = ITEMS[pick];
    const heal = Math.round((stats.maxHp * it.healPct + it.healFlat) * (1 + stats.potBonus));
    return { ok: true, item: it, heal };
  }

  function consumeStPotion(isPrologueMode) {
    if (isPrologueMode) return { ok: false, msg: "序章星芒庇护中技力充盈" };
    const s = getSave();
    if ((s.consumables.pot_st || 0) <= 0) return { ok: false, msg: "背包已无技力药水（回希望镇商店补给）" };
    s.consumables.pot_st -= 1;
    persist();
    return { ok: true, item: ITEMS.pot_st, stRestore: ITEMS.pot_st.stRestore };
  }

  function markPrologueComplete() {
    const s = getSave();
    s.prologueDone = true;
    persist();
  }

  function markStageCleared(stageIdx, stageDef) {
    const s = getSave();
    if (!s.clearedStages.includes(stageDef.id)) {
      s.clearedStages.push(stageDef.id);
    }
    if (stageDef.relicReward && !s.relics.includes(stageDef.relicReward)) {
      s.relics.push(stageDef.relicReward);
    }
    s.unlockedStageCount = Math.max(s.unlockedStageCount, Math.min(5, stageIdx + 2));
    persist();
  }

  function getHpPotionCount() {
    const s = getSave();
    return (s.consumables.pot_hp_small || 0) + (s.consumables.pot_hp_large || 0);
  }

  function getStPotionCount() {
    const s = getSave();
    return s.consumables.pot_st || 0;
  }

  return {
    MAX_LEVEL,
    RARITY_META,
    ITEMS,
    GROWTH_BRANCHES,
    GROWTH_NODES,
    STORIES,
    expToNext,
    hasSave,
    getSave,
    persist,
    resetSave,
    getComputedStats,
    addExp,
    addGold,
    addCrystal,
    buyItem,
    equipFromBag,
    sellFromBag,
    canUnlockNode,
    unlockNode,
    consumeHpPotion,
    consumeStPotion,
    markPrologueComplete,
    markStageCleared,
    getHpPotionCount,
    getStPotionCount
  };
})();
