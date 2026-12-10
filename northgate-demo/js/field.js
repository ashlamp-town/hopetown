/* Praise Tomorrow - 5 Human Enemy Factions & Northern Road Chapters (Lore-Aligned) */
window.PTD = window.PTD || {};
PTD.Field = (() => {
  const spriteRoot = "assets/units/enemies/";
  const portraitRoot = "assets/units/portraits/";

  const specs = {};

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
      bossQuote: cfg.bossQuote || "",
      projStyle: cfg.projStyle || "arrow", // 'arrow' | 'dagger' | 'bolt' | 'kunai' | 'halberd'
      hp: cfg.hp,
      spd: cfg.spd,
      dmg: cfg.dmg,
      heavyDmg: cfg.heavyDmg,
      startupF: cfg.startupF,
      activeF: cfg.activeF,
      recF: cfg.recF,
      orbs: boss ? 24 : isHeavy ? 4 : 3,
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

  // ==================== 1. 山贼 (BANDITS - 4套) ====================
  reg("bandit-bow", {
    name: "山贼弓手", faction: "bandit", region: "bandit-road", role: "ranged",
    spriteId: "bandit-bow", color: "#f08c4b", projStyle: "arrow",
    hp: 680, spd: 128, dmg: 18, heavyDmg: 25, startupF: 30, activeF: 6, recF: 20
  });
  reg("bandit-sword", {
    name: "山贼剑士", faction: "bandit", region: "bandit-road", role: "ambush",
    spriteId: "bandit-sword", color: "#e86842", projStyle: "arrow",
    hp: 860, spd: 208, dmg: 23, heavyDmg: 33, startupF: 24, activeF: 15, recF: 20
  });
  reg("bandit-axe", {
    name: "山贼斧手", faction: "bandit", region: "bandit-road", role: "melee", heavy: true,
    spriteId: "bandit-axe", color: "#d94e34", projStyle: "arrow",
    hp: 1140, spd: 120, dmg: 28, heavyDmg: 38, startupF: 22, activeF: 8, recF: 18
  });
  reg("bandit-cav", {
    name: "石门匪首·铁骑", faction: "bandit", region: "bandit-road", role: "boss", boss: true, heavy: true,
    spriteId: "bandit-cav", portraitId: "bandit-cav", baseH: 238,
    color: "#f07c3e", accentDark: "#3d180e", signature: "铁骑裂地阵", projStyle: "halberd",
    bossSubtitle: "BANDIT WARLORD // 「头号通缉犯？拿下你够弟兄们吃三年！」",
    hp: 6800, spd: 168, dmg: 38, heavyDmg: 52, startupF: 30, activeF: 15, recF: 21
  });

  // ==================== 2. 赏金猎人 (BOUNTY HUNTERS - 2套 + 首领) ====================
  reg("bounty-bow", {
    name: "赏金猎人·狙手", faction: "bounty", region: "bounty-mill", role: "ranged",
    spriteId: "bounty-bow", color: "#ff9f43", projStyle: "arrow",
    hp: 790, spd: 136, dmg: 21, heavyDmg: 29, startupF: 28, activeF: 6, recF: 19
  });
  reg("bounty-thief", {
    name: "赏金猎人·潜伏者", faction: "bounty", region: "bounty-mill", role: "ambush",
    spriteId: "bounty-thief", color: "#f57c2e", projStyle: "dagger",
    hp: 980, spd: 224, dmg: 26, heavyDmg: 36, startupF: 22, activeF: 15, recF: 19
  });
  reg("bounty-raider", {
    name: "赏金猎人·追刃", faction: "bounty", region: "bounty-mill", role: "melee",
    spriteId: "bounty-thief", portraitId: "bounty-thief", baseH: 194,
    color: "#e66728", projStyle: "dagger",
    hp: 1220, spd: 152, dmg: 29, heavyDmg: 40, startupF: 19, activeF: 8, recF: 17
  });
  reg("bounty-boss", {
    name: "赏金首领·黑羽罗伊", faction: "bounty", region: "bounty-mill", role: "boss", boss: true,
    spriteId: "bounty-thief", portraitId: "bounty-thief", baseH: 234,
    color: "#ff8c38", accentDark: "#3a1b0a", signature: "黑羽千刃", projStyle: "dagger",
    bossSubtitle: "BOUNTY CAPTAIN // 「十万金币的重赏，就由我黑羽罗伊笑纳了！」",
    hp: 7800, spd: 196, dmg: 40, heavyDmg: 55, startupF: 26, activeF: 14, recF: 20
  });

  // ==================== 3. 王国军 (KINGDOM ARMY - 4套) ====================
  reg("kingdom-bow", {
    name: "王国军弩弓手", faction: "kingdom", region: "kingdom-grove", role: "ranged",
    spriteId: "kingdom-bow", color: "#ef5b67", projStyle: "bolt",
    hp: 920, spd: 132, dmg: 24, heavyDmg: 33, startupF: 28, activeF: 6, recF: 19
  });
  reg("kingdom-cav", {
    name: "王国军枪骑兵", faction: "kingdom", region: "kingdom-grove", role: "ambush", heavy: true,
    spriteId: "kingdom-cav", color: "#e63946", projStyle: "bolt",
    hp: 1160, spd: 220, dmg: 29, heavyDmg: 42, startupF: 23, activeF: 16, recF: 20
  });
  reg("kingdom-armor", {
    name: "王国军盾兵", faction: "kingdom", region: "kingdom-grove", role: "melee", heavy: true,
    spriteId: "kingdom-armor", baseH: 204, color: "#cf3442", projStyle: "bolt",
    hp: 1500, spd: 114, dmg: 31, heavyDmg: 44, startupF: 21, activeF: 8, recF: 18
  });
  reg("kingdom-axe", {
    name: "王国军战斧兵", faction: "kingdom", region: "kingdom-grove", role: "melee", heavy: true,
    spriteId: "kingdom-axe", baseH: 204, color: "#df404e", projStyle: "bolt",
    hp: 1400, spd: 126, dmg: 34, heavyDmg: 46, startupF: 21, activeF: 8, recF: 18
  });
  reg("kingdom-boss", {
    name: "巡骑队长·霍尔德", faction: "kingdom", region: "kingdom-grove", role: "boss", boss: true, heavy: true,
    spriteId: "kingdom-cav", portraitId: "kingdom-cav", baseH: 240,
    color: "#f24452", accentDark: "#3b0c14", signature: "巡骑破阵枪", projStyle: "halberd",
    bossSubtitle: "KINGDOM CAVALRY CAPTAIN // 「奉王都急令封锁北道！里奥·沃恩，束手就擒！」",
    hp: 8900, spd: 184, dmg: 44, heavyDmg: 60, startupF: 28, activeF: 15, recF: 20
  });

  // ==================== 4. 黑衣死士 (BLACK-CLAD ASSASSINS - 3套) ====================
  reg("assassin-bow", {
    name: "黑衣暗箭手", faction: "assassin", region: "assassin-pass", role: "ranged",
    spriteId: "assassin-bow", color: "#b078ff", projStyle: "kunai",
    hp: 1040, spd: 144, dmg: 26, heavyDmg: 35, startupF: 25, activeF: 6, recF: 18
  });
  reg("assassin-blade", {
    name: "黑衣死士", faction: "assassin", region: "assassin-pass", role: "ambush",
    spriteId: "assassin-blade", color: "#9b5cff", projStyle: "kunai",
    hp: 1280, spd: 236, dmg: 32, heavyDmg: 45, startupF: 21, activeF: 15, recF: 18
  });
  reg("assassin-silver", {
    name: "暗银面具死士", faction: "assassin", region: "assassin-pass", role: "melee",
    spriteId: "assassin-boss", portraitId: "assassin-boss", baseH: 196,
    color: "#c49bff", projStyle: "kunai",
    hp: 1560, spd: 164, dmg: 35, heavyDmg: 48, startupF: 19, activeF: 8, recF: 17
  });
  reg("assassin-boss", {
    name: "暗银面具统领·幽枭", faction: "assassin", region: "assassin-pass", role: "boss", boss: true,
    spriteId: "assassin-boss", portraitId: "assassin-boss", baseH: 238,
    color: "#b77dff", accentDark: "#240d3d", signature: "断风影杀", projStyle: "kunai",
    bossSubtitle: "SHADOW COMMANDER // 「那夜侧殿没能留下你……把星芒铜坠交出来！」",
    hp: 10200, spd: 212, dmg: 47, heavyDmg: 64, startupF: 25, activeF: 14, recF: 19
  });

  // ==================== 5. 摄政亲卫 (REGENT'S ROYAL GUARD - 3套) ====================
  reg("regent-bow", {
    name: "摄政暗箭卫", faction: "regent", region: "regent-gate", role: "ranged",
    spriteId: "assassin-bow", color: "#ff5c7a", projStyle: "kunai",
    hp: 1160, spd: 144, dmg: 29, heavyDmg: 38, startupF: 25, activeF: 6, recF: 18
  });
  reg("regent-cav", {
    name: "摄政亲卫枪骑", faction: "regent", region: "regent-gate", role: "ambush", heavy: true,
    spriteId: "regent-cav", baseH: 206, color: "#e62e50", projStyle: "halberd",
    hp: 1520, spd: 224, dmg: 36, heavyDmg: 50, startupF: 22, activeF: 16, recF: 19
  });
  reg("regent-armor", {
    name: "摄政亲卫重甲", faction: "regent", region: "regent-gate", role: "melee", heavy: true,
    spriteId: "regent-armor", baseH: 208, color: "#c9184a", projStyle: "halberd",
    hp: 1780, spd: 122, dmg: 38, heavyDmg: 52, startupF: 21, activeF: 9, recF: 18
  });
  reg("regent-boss", {
    name: "亲卫百夫长·卡尔文", faction: "regent", region: "regent-gate", role: "boss", boss: true, heavy: true,
    spriteId: "regent-boss", portraitId: "regent-boss", baseH: 248,
    color: "#ff4769", accentDark: "#380814", signature: "摄政铁戟裁决", projStyle: "halberd",
    bossSubtitle: "REGENT CENTURION // 「维克托公爵有令——头号逆贼，就地格杀！」",
    hp: 11800, spd: 176, dmg: 52, heavyDmg: 72, startupF: 29, activeF: 16, recF: 20
  });

  // ==================== 5 LORE-ALIGNED CHAPTERS ====================
  const stages = [
    {
      id: "bandit-road",
      chapter: "第一幕",
      name: "北门山道 · 山贼截道",
      pillLabel: "1. 山贼 · 北门山道",
      factionName: "山贼",
      bg: "assets/fields/pasture-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ffd56c",
      roster: ["bandit-bow", "bandit-sword", "bandit-axe"],
      eliteMap: { 0: { type: "bandit-axe", name: "黑风斧头目" }, 1: { type: "bandit-sword", name: "山道断刃首领" } },
      boss: specs["bandit-cav"],
      subtitle: "腰缠焦边太阳旗引兵北上，先斩开堵住北门山口的山贼。"
    },
    {
      id: "bounty-mill",
      chapter: "第二幕",
      name: "白溪驿路 · 赏金截杀",
      pillLabel: "2. 赏金猎人 · 白溪驿路",
      factionName: "赏金猎人",
      bg: "assets/fields/mill-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ffbe6b",
      roster: ["bounty-bow", "bounty-thief", "bounty-raider"],
      eliteMap: { 0: { type: "bounty-bow", name: "赏金狙手·冷箭" }, 1: { type: "bounty-thief", name: "赏金暗刃·毒牙" } },
      boss: specs["bounty-boss"],
      subtitle: "通缉令贴满北道。嗅着十万金币重赏而来的赏金猎人正步步紧逼。"
    },
    {
      id: "kingdom-grove",
      chapter: "第三幕",
      name: "北行官道 · 王国军封锁",
      pillLabel: "3. 王国军 · 北行官道",
      factionName: "王国军",
      bg: "assets/fields/grove-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ff9b8c",
      roster: ["kingdom-bow", "kingdom-cav", "kingdom-armor", "kingdom-axe"],
      eliteMap: { 0: { type: "kingdom-armor", name: "王国军重盾百长" }, 1: { type: "kingdom-axe", name: "边防钢斧将·哈伦" } },
      boss: specs["kingdom-boss"],
      subtitle: "维克托调动官道巡骑设卡封锁，突破边防钢斧将与巡骑队长的围剿！"
    },
    {
      id: "assassin-pass",
      chapter: "第四幕",
      name: "裂谷山口 · 黑衣死士",
      pillLabel: "4. 黑衣死士 · 裂谷山口",
      factionName: "黑衣死士",
      bg: "assets/fields/pass-map.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#c59cff",
      roster: ["assassin-bow", "assassin-blade", "assassin-silver"],
      eliteMap: { 0: { type: "assassin-blade", name: "断风步·影卫" }, 1: { type: "assassin-silver", name: "暗银面具死士" } },
      boss: specs["assassin-boss"],
      subtitle: "金库火夜那批银面死士以「断风步」追至山口——决战统领幽枭！"
    },
    {
      id: "regent-gate",
      chapter: "终幕",
      name: "灰烬关隘 · 摄政亲卫",
      pillLabel: "5. 摄政亲卫 · 灰烬关隘",
      factionName: "摄政亲卫",
      bg: "assets/ui/battle-bg-ashgate.webp",
      field: true,
      worldWidth: 3200,
      moteColor: "#ff6b81",
      roster: ["regent-bow", "regent-cav", "regent-armor"],
      eliteMap: { 0: { type: "regent-cav", name: "亲卫黑骑先锋" }, 1: { type: "regent-armor", name: "亲卫盾将·加文" } },
      boss: specs["regent-boss"],
      subtitle: "越过这最后一道关隘便是希望镇。正面击溃摄政亲卫百夫长卡尔文！"
    }
  ];

  function startAttack(e, kind, title) {
    Object.assign(e, {
      state: "attack",
      stateFrame: 0,
      stateProgress: 0,
      moveHitDone: false,
      waveFired: false,
      comboRemain: 0,
      attackKind: kind,
      isHeavyAttack: ["lunge", "shockwave", "signature"].includes(kind),
      vx: 0
    });
    if (title) PTD.VFX.spawnCallout(e.x, e.y - (e.isBoss ? 235 : 178), title, e.spec.color, 0.72);
  }

  function decide(e, dist, active) {
    const role = e.spec.role;
    const range = { ranged: 455, ambush: 310, melee: 112, boss: 425 }[role];
    if (e.aiCooldown <= 0 && dist < range && (e.isBoss || active < 5)) {
      if (e.isBoss) {
        const order =
          e.spec.faction === "assassin" || e.spec.faction === "bounty"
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
          lunge: e.spec.faction === "assassin" ? "断风突刺" : "疾突斩",
          shockwave: "裂地冲击",
          volley: e.spec.faction === "bounty" ? "飞刃齐射" : e.spec.faction === "assassin" ? "暗镖扇射" : "箭雨压制",
          signature: e.spec.signature,
          normal: "连击"
        };
        startAttack(e, kind, labelMap[kind]);
        if (kind === "normal") e.comboRemain = e.enraged ? 2 : 1;
      } else {
        const ambushCall = e.spec.faction === "assassin" ? "断风步！" : e.spec.faction === "kingdom" || e.spec.faction === "regent" ? "枪骑冲锋！" : "突袭！";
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
    const base = {
      x: e.x + e.facing * 52,
      dir: e.facing,
      speed: 385,
      dmg: e.spec.dmg,
      color: e.spec.color,
      projStyle: e.spec.projStyle || "arrow",
      life: 2.2,
      owner: e.id
    };
    if (kind === "bolt" || kind === "volley") {
      const heights = kind === "volley" ? [46, 98, 152] : [96];
      heights.forEach((h, i) =>
        waves.push({
          ...base,
          shape: "bolt",
          y: ground - h,
          speed: (e.spec.faction === "assassin" ? 440 : 385) + i * 42
        })
      );
    } else if (kind === "signature") {
      if (e.spec.region === "bandit-road") {
        // 石门匪首·铁骑: Dual-direction twin shockwaves!
        for (const dir of [-1, 1]) {
          for (const delay of [0, 0.34]) {
            waves.push({ ...base, dir, delay, speed: 495, dmg: Math.round(e.spec.dmg * 1.05) });
          }
        }
      } else if (e.spec.region === "bounty-mill") {
        // 黑羽罗伊: Twin-dagger volley + 3 ambush blade columns!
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
        // 巡骑队长·霍尔德: Advancing lance wave + 3 heavy spearfall pillars!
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
        // 暗银面具统领·幽枭: Blazing violet kunai fan + 4 Wind-Sever shadow pillars!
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
        // 亲卫百夫长·卡尔文: 4 colossal crimson-gold judgment pillars + twin shockwaves!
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
    if (w.shape === "bolt") return { x: w.x - 18, y: w.y - 8, w: 36, h: 16 };
    if (w.shape === "pillar") return { x: w.x - 22, y: ground - w.height, w: 44, h: w.height };
    return { x: w.x - 24, y: ground - 82, w: 48, h: 82 };
  }

  function drawHazard(ctx, w, ground) {
    if (!w.shape) return false;
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.fillStyle = w.color;
    ctx.strokeStyle = w.color;
    ctx.lineWidth = 2;

    if (w.shape === "bolt") {
      ctx.scale(w.dir, 1);
      if (w.projStyle === "dagger" || w.projStyle === "kunai") {
        // Spinning gleaming throwing dagger / shadow kunai
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(2, -5.5);
        ctx.lineTo(-16, 0);
        ctx.lineTo(2, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-6, -1.2, 20, 2.4);
      } else {
        // Sharp feathered arrow / steel crossbow bolt with bright glint trail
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
        // Fletching feathers
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-22, -5);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-22, 5);
        ctx.closePath();
        ctx.fill();
      }
    } else if (w.delay > 0) {
      // Crisp ground danger telegraph circle before pillar eruption!
      const pulse = 0.58 + 0.36 * Math.cos(w.delay * 24);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = w.color;
      ctx.fillRect(-24, -5, 48, 5);
      ctx.strokeStyle = "#fff4cf";
      ctx.strokeRect(-22, -13, 44, 10);
      // Rising warning needle
      ctx.globalAlpha = pulse * 0.45;
      ctx.fillRect(-2, -w.height * 0.65, 4, w.height * 0.65);
    } else {
      // Blazing blade/energy judgment pillar eruption!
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
