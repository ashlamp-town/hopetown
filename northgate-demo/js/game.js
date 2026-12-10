/* Praise Tomorrow (赞美明天) - Swordman Focused High-Intensity ASTLIBRA Demo + 4-Beat Riposte Execution */
window.PTD = window.PTD || {};

(function (PTD) {
  const LW = 960;
  const LH = 540;
  const FIXED_DT = 1 / 60;
  const GRAVITY = 1500;
  const WORLD_PAD = 64;

  const PLAYER_MOVES = {
    slash1: { startupF: 4, activeF: 6, recoveryF: 8, dmg: 32, knockX: 1.0, launchY: 0.28, box: { x: 8, y: -136, w: 142, h: 108 } },
    slash2: { startupF: 4, activeF: 6, recoveryF: 9, dmg: 38, knockX: 1.1, launchY: 0.48, box: { x: 6, y: -150, w: 152, h: 120 } },
    slash3: { startupF: 5, activeF: 7, recoveryF: 11, dmg: 56, knockX: 1.5, launchY: 1.05, box: { x: 10, y: -162, w: 172, h: 136 } },
    upSlash: { startupF: 4, activeF: 7, recoveryF: 10, dmg: 40, knockX: 0.45, launchY: 1.25, box: { x: 4, y: -185, w: 138, h: 160 } },
    airSlash: { startupF: 3, activeF: 6, recoveryF: 7, dmg: 34, knockX: 0.85, launchY: 0.6, box: { x: 6, y: -146, w: 152, h: 120 } },
    plunge: { startupF: 4, activeF: 14, recoveryF: 10, dmg: 70, knockX: 1.6, launchY: 0.9, box: { x: -42, y: -112, w: 156, h: 126 } },
    skillSlash: { startupF: 5, activeF: 28, recoveryF: 10, dmg: 38, knockX: 0.45, launchY: 0.38, box: { x: -24, y: -176, w: 286, h: 176 } },
    skillVortex: { startupF: 4, activeF: 24, recoveryF: 10, dmg: 36, knockX: 0.35, launchY: 1.35, box: { x: -98, y: -196, w: 196, h: 196 } }
  };

  // High-Intensity Specs:
  // - Goblin: 920 HP (10x), faster speed, faster windup, higher damage + crimson Lunge Cleave!
  // - Solo Bosses: 10x HP, 100% Super Armor, higher speed & damage, multi-hit combos, ground shockwaves & <50% Enrage!
  const ENEMY_SPECS = PTD.Field.specs;

  function toWorldBox(actor, rel) {
    if (!rel) return null;
    if (actor.facing >= 0) return { x: actor.x + rel.x, y: actor.y + rel.y, w: rel.w, h: rel.h };
    return { x: actor.x - rel.x - rel.w, y: actor.y + rel.y, w: rel.w, h: rel.h };
  }

  function boxesOverlap(a, b) {
    return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(LW * dpr);
  canvas.height = Math.round(LH * dpr);

  const titleOverlay = document.getElementById("titleOverlay");
  const hudLayer = document.getElementById("hudLayer");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const resultOverlay = document.getElementById("resultOverlay");
  const stageBanner = document.getElementById("stageBanner");
  const bossHud = document.getElementById("bossHud");

  const heroDef = PTD.Assets.HEROES.sword;
  let selectedStartStage = 0;

  let mode = "title";
  let stageIdx = 0;
  let worldWidth = 5600;
  let camX = 0;
  let stageClearTimer = 0;

  let timeSec = 0;
  let runElapsedSec = 0;
  let hitstopTimer = 0;
  let slowMoTimer = 0;
  let shakeTimer = 0;
  let shakeMag = 0;
  let zoomCurrent = 1;

  let comboCount = 0;
  let comboTimer = 0;
  let comboBounce = 0;
  let maxCombo = 0;
  let totalKills = 0;
  let nextEnemyId = 1;

  const keys = {};
  const enemies = [];
  const shockwaves = [];
  let bossSpawned=false;

  const player = {
    x: 180,
    y: PTD.Renderer.GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    jumpsLeft: 2,
    hp: heroDef.maxHp,
    maxHp: heroDef.maxHp,
    st: 100,
    maxSt: 100,
    state: "idle",
    stateFrame: 0,
    stateProgress: 0,
    currentMove: null,
    comboQueued: false,
    hitTargets: new Set(),
    skillTick: 0,
    shieldHeld: false,
    justGuardTimer: 0,
    guaranteedCrit: false,
    // Dedicated Just-Guard Riposte Execution state!
    riposteReadyTimer: 0,
    riposteTargetId: null,
    riposteCtx: null,
    invulnTimer: 0,
    hitFlashTimer: 0,
    afterimageTick: 0,
    walkDustTick: 0,
    runHoldTimer: 0,
    isRunning: false,
    lastMoveTapDir: 0,
    lastMoveTapAt: 0,
    doubleJumpSpin: 0,
    landSquashTimer: 0
  };

  function spawnEnemy(type, xPos, isElite, customName) {
    const sp = ENEMY_SPECS[type];
    const clampedX = Math.max(WORLD_PAD + 20, Math.min(worldWidth - WORLD_PAD - 20, xPos));
    const elite = !!isElite && !sp.boss;
    const finalHp = elite ? Math.round(sp.hp * 1.75) : sp.hp;
    const e = {
      id: nextEnemyId++,
      enemyType: type,
      name: customName || (elite ? `精英·${sp.name}` : sp.name),
      x: clampedX,
      homeX: clampedX,
      y: PTD.Renderer.GROUND_Y,
      vx: 0,
      vy: 0,
      facing: -1,
      onGround: true,
      isBoss: sp.boss,
      isElite: elite,
      hp: finalHp,
      maxHp: finalHp,
      moveSpd: sp.boss ? sp.spd : sp.spd * (elite ? 1.08 : 0.88 + Math.random() * 0.28),
      aggroed: sp.boss,
      enraged: false,
      alertTimer: 0,
      patrolDir: Math.random() < 0.5 ? -1 : 1,
      patrolTimer: 1.0 + Math.random() * 2.0,
      spec: sp,
      state: "idle",
      stateFrame: 0,
      stateProgress: 0,
      attackKind: "normal", // 'normal' | 'lunge' | 'shockwave'
      comboRemain: 0,
      isHeavyAttack: false,
      moveHitDone: false,
      waveFired: false,
      riposteMarked: false,
      parryStaggerTimer: 0,
      aiCooldown: sp.boss ? 1.05 : 0.45 + Math.random() * 0.65,
      stunTimer: 0,
      hitFlashTimer: 0
    };
    enemies.push(e);
    return e;
  }

  function showStageBanner(chapter, title, subtitle) {
    document.getElementById("sbChapter").textContent = chapter;
    document.getElementById("sbTitle").textContent = title;
    document.getElementById("sbSub").textContent = subtitle;
    stageBanner.classList.add("show");
    clearTimeout(showStageBanner._t);
    showStageBanner._t = setTimeout(() => stageBanner.classList.remove("show"), 2600);
  }

  function startStage(idx) {
    stageIdx = idx;
    const stDef = PTD.Assets.STAGES[stageIdx];
    worldWidth = stDef.worldWidth || 1360;
    stageClearTimer = 0;
    enemies.length = 0;
    shockwaves.length = 0;
    bossSpawned = false;
    player.runPhase = 0;
    const preloadUrls = [stDef.bg, PTD.Field.portraitUrl(stDef.boss.portraitId)];
    [...stDef.roster, stDef.boss.type].forEach((id) => {
      const sp = ENEMY_SPECS[id];
      if (sp) preloadUrls.push(PTD.Field.spriteUrl(sp.spriteId));
    });
    preloadUrls.forEach(PTD.Assets.getImage);
    PTD.VFX.clearDecals();

    player.x = 180;
    player.y = PTD.Renderer.GROUND_Y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.jumpsLeft = 2;
    player.hp = player.maxHp;
    player.st = player.maxSt;
    player.state = "idle";
    player.currentMove = null;
    player.isRunning = false;
    player.runHoldTimer = 0;
    player.riposteReadyTimer = 0;
    player.riposteTargetId = null;
    player.riposteCtx = null;
    camX = 0;

    showStageBanner(stDef.chapter, stDef.name, stDef.subtitle);

    // 6 rich ASTLIBRA-style human faction squads across the 3200px stage (32 enemies + 2 Named Elites before Boss!)
    const squads = [
      { cx: 470, slots: [2, 1, 0, 2], eliteSlot: -1 },
      { cx: 860, slots: [1, 2, 0, 1, 0], eliteSlot: -1 },
      { cx: 1260, slots: [2, 1, 2, 0, 1, 0], eliteSlot: 0 },
      { cx: 1650, slots: [1, 0, 2, 1, 0], eliteSlot: -1 },
      { cx: 2010, slots: [2, 2, 1, 0, 1], eliteSlot: -1 },
      { cx: 2350, slots: [2, 1, 2, 0, 1, 0, 2], eliteSlot: 1 }
    ];
    let eliteIdx = 0;
    squads.forEach((sq, sqIdx) => {
      sq.slots.forEach((roleIdx, i) => {
        const offset = (i - (sq.slots.length - 1) / 2) * 58 + (Math.random() - 0.5) * 24;
        const isElite = i === sq.eliteSlot;
        if (isElite && stDef.eliteMap && stDef.eliteMap[eliteIdx]) {
          const el = stDef.eliteMap[eliteIdx++];
          spawnEnemy(el.type, sq.cx + offset, true, el.name);
        } else {
          let unitType = stDef.roster[roleIdx];
          if (roleIdx === 2 && stDef.roster.length > 3 && (sqIdx + i) % 2 === 1) {
            unitType = stDef.roster[3];
          }
          spawnEnemy(unitType, sq.cx + offset, isElite);
        }
      });
    });
    updateHudDom();
  }

  function startNewGame() {
    PTD.Audio.unlock();
    PTD.Audio.playBgm("battle");

    player.maxHp = heroDef.maxHp;
    player.hp = heroDef.maxHp;
    player.st = 100;
    player.state = "idle";
    player.currentMove = null;
    player.guaranteedCrit = false;
    player.invulnTimer = 0;
    player.riposteReadyTimer = 0;
    player.riposteTargetId = null;

    comboCount = 0;
    comboTimer = 0;
    maxCombo = 0;
    totalKills = 0;
    runElapsedSec = 0;
    PTD.VFX.clearAll();

    document.getElementById("hudHeroMug").src = `assets/units/mug-sword.webp`;
    document.getElementById("hudHeroName").textContent = `${heroDef.name} · ${heroDef.title}`;
    document.getElementById("skNameU").textContent = "一线金乱舞";
    document.getElementById("skNameI").textContent = "天降圣剑雨";
    document.getElementById("skNameO").textContent = "赤渊升龙破";

    titleOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    hudLayer.classList.remove("hidden");

    mode = "playing";
    startStage(selectedStartStage);
  }

  function returnToTitle() {
    mode = "title";
    hudLayer.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
    PTD.Audio.playBgm("title");
  }

  function openResult(isVictory) {
    mode = isVictory ? "victory" : "defeat";
    const mins = Math.floor(runElapsedSec / 60);
    const secs = Math.floor(runElapsedSec % 60);
    const timeStr = `${mins}:${String(secs).padStart(2, "0")}`;
    const rank = maxCombo >= 45 ? "S" : maxCombo >= 24 ? "A" : "B";

    document.getElementById("resKicker").textContent = isVictory ? "PRAISE TOMORROW // 远灯已至 · 希望镇黎明" : "THE LAMP FLICKERS // 北路暂阻";
    document.getElementById("resTitle").textContent = isVictory ? "赞美明天 · 突围成功！" : "倒在了北行之路…";
    document.getElementById("resSub").textContent = isVictory
      ? "你以「一线金」斩破摄政亲卫的封锁，越过灰烬关隘。远方山谷里，希望镇琥珀色的灯光正为你亮起——明天属于你们。"
      : "看准红光「危」与主将必杀前摇，按 K 完美格挡震僵后立刻按 J 发动四段高伤处决「断命 · 一线金」！";
    document.getElementById("resRank").textContent = isVictory ? rank : "—";
    document.getElementById("resKills").textContent = `${totalKills} 敌`;
    document.getElementById("resCombo").textContent = `${maxCombo} HITS`;
    document.getElementById("resTime").textContent = timeStr;
    document.getElementById("btnRetryStage").style.display = isVictory ? "none" : "inline-flex";

    resultOverlay.classList.remove("hidden");
  }

  function triggerShake(mag) {
    shakeMag = Math.max(shakeMag, mag);
    shakeTimer = 0.13;
  }

  function triggerZoom(delta) {
    zoomCurrent = Math.max(zoomCurrent, 1 + delta);
  }

  function addCombo(n) {
    comboCount += n;
    comboTimer = 2.6;
    comboBounce = 1.0;
    if (comboCount > maxCombo) maxCombo = comboCount;
  }

  function findRiposteTarget() {
    if (player.riposteTargetId) {
      const exact = enemies.find((e) => e.id === player.riposteTargetId);
      if (exact) return exact;
    }
    let best = null;
    let bestDist = 540;
    for (const e of enemies) {
      const d = Math.abs(e.x - player.x);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  // Triggered on Just Guard (K / Right Click right before impact)!
  function onJustGuardSuccess(attackerOrNull, clashX, clashY) {
    player.st = Math.min(player.maxSt, player.st + 40);
    player.guaranteedCrit = true;
    player.riposteReadyTimer = 2.1;

    const target = attackerOrNull || findRiposteTarget();
    player.riposteTargetId = target ? target.id : null;

    if (target && target.isBoss) {
      // Perfect Guard shatters Boss momentum -> Boss falls into clear stagger state ready for Execution!
      target.state = "staggered";
      target.comboRemain = 0;
      target.parryStaggerTimer = 2.1;
      target.hitFlashTimer = 0.22;
      target.vx = -target.facing * 240;
      PTD.VFX.spawnCallout(target.x, target.y - 235, "弹反破防! 陷入僵直!", "#78e6ff", 1.36);
    } else if (attackerOrNull && !attackerOrNull.isBoss) {
      attackerOrNull.state = "hurt";
      attackerOrNull.stunTimer = 1.65;
      attackerOrNull.vx = -attackerOrNull.facing * 240;
      // Parry shockwave also staggers adjacent goblins briefly
      for (const other of enemies) {
        if (!other.isBoss && other.id !== attackerOrNull.id && Math.abs(other.x - clashX) < 130) {
          other.stunTimer = Math.max(other.stunTimer, 0.75);
          other.vx = (other.x >= player.x ? 1 : -1) * 160;
        }
      }
    }

    // Crisp Sekiro / Iruruu-style blade-clash freeze frame (210ms) + high-contrast parry flash + dual rings!
    hitstopTimer = Math.max(hitstopTimer, 0.21);
    slowMoTimer = Math.max(slowMoTimer, 0.24);
    PTD.VFX.state.flashAlpha = 0.72;
    PTD.VFX.state.flashColor = "#fff6cf";
    triggerShake(6);
    triggerZoom(0.075);
    PTD.VFX.spawnRing(clashX, clashY, 152, "#ffe382", 6, true);
    PTD.VFX.spawnRing(clashX, clashY, 102, "#78e6ff", 4, false);
    PTD.VFX.spawnHitBurst(clashX, clashY, -player.facing, true, false, heroDef);
    PTD.VFX.spawnCallout(player.x, player.y - 172, "完美格挡! 按 J 处决!", "#ffe382", 1.24);
    PTD.Audio.playShield(true);
  }

  // Dedicated 4-Beat High-Damage Execution Action ("断命 · 一线金")!
  function startRiposteExecution() {
    const target = findRiposteTarget();
    if (!target) return false;

    // Keep Boss cleanly staggered throughout all 4 execution beats!
    if (target.isBoss) {
      target.state = "staggered";
      target.parryStaggerTimer = Math.max(target.parryStaggerTimer, 1.3);
      target.vx = 0;
    }

    const dir = target.x >= player.x ? 1 : -1;
    player.facing = dir;
    player.state = "riposte";
    player.currentMove = "riposte";
    player.stateFrame = 0;
    player.stateProgress = 0;
    player.riposteReadyTimer = 0;
    player.riposteTargetId = null;
    player.guaranteedCrit = false;
    player.invulnTimer = 1.2;
    player.vx = 0;
    player.vy = 0;
    slowMoTimer = 0; // Crisp full speed into anime execution!

    player.riposteCtx = {
      targetId: target.id,
      anchorX: target.x,
      anchorY: target.y,
      dir,
      startX: player.x,
      passX: Math.max(WORLD_PAD + 30, Math.min(worldWidth - WORLD_PAD - 30, target.x + dir * 175)),
      beat1Done: false,
      beat2aDone: false,
      beat2bDone: false,
      beat3Done: false,
      beat4Done: false
    };

    PTD.Audio.playSkillCast("sword");
    PTD.VFX.spawnCutin({
      portraitId: "sword",
      title: "断命 · 一线金",
      subtitle: "JUDGMENT EXECUTION // 完美格挡专属四段处决",
      accent: "#ffd859",
      accentDark: "#3d1216",
      cutFocusY: 0.17,
      fromRight: false,
      duration: 0.52
    });
    PTD.VFX.spawnRing(player.x, player.y - 84, 96, "#ffe382", 4, true);
    triggerZoom(0.095);
    return true;
  }

  function applyRiposteStrike(centerX, radiusX, fixedCritDmg, isFinisher, hitDir) {
    let hitAny = false;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.abs(e.x - centerX) <= radiusX) {
        hitAny = true;
        const res = applyDamageToEnemy(
          e,
          fixedCritDmg,
          isFinisher ? 2.2 : 0.4,
          isFinisher ? 1.35 : 0.25,
          hitDir,
          true,
          e.x,
          e.y - (e.isBoss ? 118 : 84),
          false,
          true // forceCrit + raw high damage!
        );
        if (res.killed) enemies.splice(i, 1);
      }
    }
    return hitAny;
  }

  function startMove(moveKey) {
    const mv = PLAYER_MOVES[moveKey];
    if (!mv) return;
    const wasRunning = player.state === "run" || player.isRunning;
    player.state = "attack";
    player.currentMove = moveKey;
    player.stateFrame = 0;
    player.stateProgress = 0;
    player.comboQueued = false;
    player.hitTargets = new Set();

    if (moveKey === "slash1") player.vx = player.facing * (wasRunning ? 330 : 165);
    else if (moveKey === "slash2") player.vx = player.facing * 195;
    else if (moveKey === "slash3") player.vx = player.facing * 265;
    else if (moveKey === "upSlash") player.vx = player.facing * 95;
    else if (moveKey === "airSlash") {
      // Pure free-fall jump attack: NEVER hover or alter vertical vy!
      // Preserve natural jump horizontal velocity.
    } else if (moveKey === "plunge") {
      player.vy = Math.max(player.vy, 960);
      player.vx = player.facing * 105;
    }
  }

  function pressAttack() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;

    // Priority #1: If Just-Guard Riposte window is open -> launch 4-Beat Execution!
    if (player.riposteReadyTimer > 0) {
      if (startRiposteExecution()) return;
    }

    if (!player.onGround) {
      if (keys["KeyS"] || keys["ArrowDown"]) {
        startMove("plunge");
        return;
      }
      if (player.state !== "attack" || player.stateProgress > 0.5) startMove("airSlash");
      return;
    }
    if ((keys["KeyW"] || keys["ArrowUp"]) && (player.state === "idle" || player.state === "walk" || player.state === "run" || player.state === "shield")) {
      startMove("upSlash");
      return;
    }
    if (player.state === "idle" || player.state === "walk" || player.state === "run" || player.state === "shield") {
      startMove("slash1");
    } else if (player.state === "attack") {
      if (player.currentMove === "slash1" && player.stateProgress > 0.32) {
        if (player.stateProgress > 0.54) startMove("slash2");
        else player.comboQueued = true;
      } else if (player.currentMove === "slash2" && player.stateProgress > 0.32) {
        if (player.stateProgress > 0.54) startMove("slash3");
        else player.comboQueued = true;
      } else if (player.currentMove === "slash3" && player.stateProgress > 0.64) {
        startMove("slash1");
      }
    }
  }

  function pressJump() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;
    if (player.jumpsLeft > 0) {
      const isDouble = !player.onGround;
      player.onGround = false;
      player.vy = isDouble ? -540 : -595;
      player.jumpsLeft -= 1;
      player.state = "idle";
      player.currentMove = null;
      if (isDouble) {
        player.doubleJumpSpin = 0.28;
        PTD.VFX.spawnRing(player.x, player.y - 10, 52, "#b8e6ff", 2.5, false);
        PTD.VFX.spawnAfterimage(player, heroDef);
      } else {
        PTD.VFX.spawnDust(player.x, player.y, -player.facing, 0.85);
      }
      PTD.Audio.playJump(isDouble);
    }
  }

  function pressDash() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;
    const dir = keys["KeyA"] || keys["ArrowLeft"] ? -1 : keys["KeyD"] || keys["ArrowRight"] ? 1 : player.facing;
    player.facing = dir;
    player.state = "dash";
    player.currentMove = null;
    player.stateFrame = 0;
    player.vx = dir * 680;
    player.vy = player.onGround ? 0 : -40;
    player.invulnTimer = 0.3;
    PTD.VFX.spawnDust(player.x, player.y, -dir, 1.0);
    PTD.Audio.playSwing("sword");
  }

  function pressShieldDown() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;
    player.shieldHeld = true;
    player.isRunning = false;
    player.runHoldTimer = 0;
    player.state = "shield";
    player.currentMove = null;
    player.justGuardTimer = 0.23; // Crisp 230ms Just-Guard window!
  }

  function pressShieldUp() {
    player.shieldHeld = false;
    if (player.state === "shield") player.state = "idle";
  }

  function castSkill(skillKey) {
    if (mode !== "playing" || player.state === "riposte") return;
    const sk = heroDef.skills[skillKey];
    if (!sk) return;
    if (player.st < sk.cost) {
      PTD.VFX.spawnCallout(player.x, player.y - 165, `ST 不足（需 ${sk.cost}）`, "#ff9b70", 0.92);
      return;
    }

    player.st = Math.max(0, player.st - sk.cost);
    player.state = "skill";
    player.currentMove = skillKey;
    player.stateFrame = 0;
    player.stateProgress = 0;
    player.skillTick = 0;
    player.invulnTimer = 0.85;

    PTD.Audio.playSkillCast("sword");
    PTD.VFX.spawnCutin({
      portraitId: "sword",
      title: sk.name,
      subtitle: sk.sub,
      accent: heroDef.accent,
      accentDark: heroDef.accentDark,
      cutFocusY: heroDef.cutFocusY,
      fromRight: false,
      duration: 0.56
    });
    triggerShake(3.2);
    triggerZoom(0.04);

    if (skillKey === "skillSlash") {
      player.vx = player.facing * 480;
    } else if (skillKey === "skillRain") {
      player.vy = -260;
      player.onGround = false;
      for (let i = 0; i < 11; i++) {
        const tx = camX + 90 + (i / 10) * (LW - 180) + (Math.random() - 0.5) * 40;
        PTD.VFX.spawnSkySword(tx, i * 0.052, heroDef.critCol);
      }
    } else if (skillKey === "skillVortex") {
      player.vy = -520;
      player.onGround = false;
    }
  }

  function applyDamageToEnemy(e, baseDmg, knockXMult, launchYMult, dir, isSkill, hx, hy, silentSfx, forceRawCrit) {
    const isCrit = forceRawCrit || player.guaranteedCrit || Math.random() * 100 < heroDef.critChance;
    if (!forceRawCrit && player.guaranteedCrit) player.guaranteedCrit = false;

    const dmg = forceRawCrit
      ? Math.round(baseDmg * (0.96 + Math.random() * 0.08))
      : Math.max(1, Math.round(baseDmg * heroDef.dmgMult * (isCrit ? 1.78 : 1.0) * (0.92 + Math.random() * 0.18)));

    e.hp -= dmg;
    e.hitFlashTimer = 0.12;
    e.aggroed = true;

    // Wake nearby packmates on hit!
    if (!e.isBoss) {
      for (const other of enemies) {
        if (!other.aggroed && Math.abs(other.x - e.x) < 260) {
          other.aggroed = true;
          other.alertTimer = 0.45;
        }
      }
    }

    // Boss Phase 2 Enrage at <= 50% HP!
    if (e.isBoss && !e.enraged && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
      e.enraged = true;
      PTD.Audio.playBossWarning();
      PTD.VFX.spawnRing(e.x, e.y - 110, 190, "#ff3b47", 6, true);
      PTD.VFX.spawnCallout(e.x, e.y - 230, `🔥 ${e.name} · 狂暴二阶段！`, "#ff525c", 1.45);
      triggerShake(5.5);
    }

    // Boss is 100% immune to stagger / knockback / launch!
    if (!e.isBoss) {
      e.stunTimer = Math.max(e.stunTimer, isSkill ? 0.36 : 0.28);
      if (e.state === "attack") {
        e.state = "hurt";
        e.stateFrame = 0;
      }
      e.vx = dir * 235 * knockXMult;
      if (launchYMult > 0.35 || !e.onGround) {
        e.vy = Math.min(-150, -475 * launchYMult * (e.onGround ? 1.0 : 0.72));
        e.onGround = false;
      }
    }

    if (!isSkill && !forceRawCrit) {
      player.st = Math.min(player.maxSt, player.st + (isCrit ? 10 : 6.5));
    }

    addCombo(1);
    PTD.VFX.spawnHitBurst(hx, hy, dir, isCrit, isSkill, heroDef);
    PTD.VFX.spawnDamageNumber(e.x, e.y - (e.isBoss ? 175 : 124), dmg, isCrit, false, forceRawCrit ? "#ff525c" : heroDef.critCol);
    if (!silentSfx) PTD.Audio.playHit("sword", isCrit, comboCount);

    if (e.hp <= 0) {
      totalKills += 1;
      PTD.VFX.spawnKillExplosion(e.x, e.y - 84, e.spec.orbs, e.isBoss, heroDef.accent);
      if (!silentSfx || e.isBoss) PTD.Audio.playKill(e.isBoss);
      if (e.isBoss) {
        PTD.VFX.triggerImpactFrames(3);
        slowMoTimer = 0.75;
        triggerShake(12);
        triggerZoom(0.1);
        PTD.VFX.spawnCallout(e.x, e.y - 180, `${e.name} 击破!!`, "#ffd859", 1.55);
      }
      return { isCrit, killed: true };
    }
    return { isCrit, killed: false };
  }

  function executePlayerHitCheck(mv, isSkill) {
    const pHit = toWorldBox(player, mv.box);
    let hitCount = 0;
    let anyCrit = false;
    let anyKill = false;

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.abs(e.x - player.x) > 420) continue;
      if (!isSkill && player.hitTargets.has(e.id)) continue;
      if (boxesOverlap(pHit, toWorldBox(e, e.spec.hurt))) {
        if (!isSkill) player.hitTargets.add(e.id);
        hitCount++;
        const dir = e.x >= player.x ? 1 : -1;
        const res = applyDamageToEnemy(
          e,
          mv.dmg,
          mv.knockX,
          mv.launchY,
          dir,
          isSkill,
          (player.x + e.x) * 0.5 + dir * 16,
          e.y - 84,
          hitCount > 1,
          false
        );
        if (res.isCrit) anyCrit = true;
        if (res.killed) {
          enemies.splice(i, 1);
          anyKill = true;
        }
      }
    }

    if (hitCount > 0) {
      let hs = isSkill ? 0.036 : anyCrit ? 0.064 : 0.036;
      if (hitCount > 1) hs += Math.min(3, hitCount - 1) * 0.011;
      if (anyKill) hs = Math.max(hs, 0.06);
      hitstopTimer = Math.max(hitstopTimer, hs);
      triggerShake(isSkill ? 1.6 : anyCrit ? 2.4 : 1.1);
    }
  }

  function onSkySwordImpact(sx, sy) {
    triggerShake(1.8);
    const box = { x: sx - 76, y: sy - 220, w: 152, h: 230 };
    let hits = 0;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.abs(e.x - sx) > 150) continue;
      if (boxesOverlap(box, toWorldBox(e, e.spec.hurt))) {
        hits++;
        const dir = e.x >= sx ? 1 : -1;
        const res = applyDamageToEnemy(e, 54, 0.85, 0.9, dir, true, sx, e.y - 78, hits > 1, false);
        if (res.killed) enemies.splice(i, 1);
      }
    }
  }

  function onOrbCollected(kind) {
    if (kind === "st") {
      player.st = Math.min(player.maxSt, player.st + 6);
    } else {
      player.hp = Math.min(player.maxHp, player.hp + 2);
    }
  }

  function stepRiposteExecution(effDt) {
    const rc = player.riposteCtx;
    if (!rc) {
      player.state = "idle";
      return;
    }

    const totalFrames = 58;
    const prevF = player.stateFrame;
    player.stateFrame += effDt * 60;
    const f = player.stateFrame;
    player.stateProgress = Math.min(1, f / totalFrames);

    // Keep tracking target anchor if still alive
    const liveTarget = enemies.find((e) => e.id === rc.targetId);
    if (liveTarget) {
      rc.anchorX = liveTarget.x;
      rc.anchorY = liveTarget.y;
    }

    // Beat 1 (0..13): Low Iaido coil + hilt star flare
    if (!rc.beat1Done && f >= 4) {
      rc.beat1Done = true;
      PTD.VFX.spawnRing(player.x + rc.dir * 16, player.y - 76, 72, "#fff4bd", 3.5, true);
    }

    // Beat 2 (14..26): Hyper-Speed Golden Horizon Dash CLEAN THROUGH the enemy!
    if (f >= 14 && f <= 26) {
      const k = Math.min(1, (f - 14) / 10);
      const eased = 1 - Math.pow(1 - k, 3);
      player.x = rc.startX + (rc.passX - rc.startX) * eased;
      player.facing = rc.dir;
      player.afterimageTick += effDt;
      if (player.afterimageTick >= 0.024) {
        player.afterimageTick = 0;
        PTD.VFX.spawnAfterimage(player, heroDef);
      }

      if (!rc.beat2aDone && f >= 16) {
        rc.beat2aDone = true;
        // Dazzling full-corridor Golden Horizon Beam ("一线金")!
        const yLine = rc.anchorY - 96;
        PTD.VFX.spawnBeam(rc.startX - rc.dir * 60, yLine, rc.passX + rc.dir * 90, yLine - 14, "#ffd859", 18);
        PTD.VFX.spawnBeam(rc.anchorX - 140, yLine - 90, rc.anchorX + 140, yLine + 90, "#ff4757", 12);
        PTD.Audio.playSwing("sword");
        applyRiposteStrike((rc.startX + rc.passX) * 0.5, Math.abs(rc.passX - rc.startX) * 0.6 + 80, 230, false, rc.dir);
        triggerShake(4.5);
        hitstopTimer = 0.055;
      }
      if (!rc.beat2bDone && f >= 22) {
        rc.beat2bDone = true;
        const yLine = rc.anchorY - 102;
        PTD.VFX.spawnBeam(rc.anchorX + 140, yLine - 85, rc.anchorX - 140, yLine + 85, "#ffe382", 14);
        applyRiposteStrike(rc.anchorX, 165, 260, false, rc.dir);
        triggerShake(4.5);
      }
    }

    // Beat 3 (27..41): Whip around, airborne Crimson Crescent Spin-Cleave!
    if (f >= 27 && f <= 41) {
      player.facing = -rc.dir;
      if (prevF < 27) {
        player.vy = -345;
        player.onGround = false;
        player.vx = -rc.dir * 210;
      }
      player.afterimageTick += effDt;
      if (player.afterimageTick >= 0.03) {
        player.afterimageTick = 0;
        PTD.VFX.spawnAfterimage(player, heroDef);
      }
      if (!rc.beat3Done && f >= 33) {
        rc.beat3Done = true;
        PTD.VFX.spawnSlash(rc.anchorX, rc.anchorY - 98, -rc.dir, "plunge", heroDef);
        PTD.VFX.spawnSlash(rc.anchorX, rc.anchorY - 98, rc.dir, "finisher", heroDef);
        PTD.VFX.spawnRing(rc.anchorX, rc.anchorY - 96, 155, "#ff4757", 5.5, true);
        applyRiposteStrike(rc.anchorX, 185, 330, false, -rc.dir);
        hitstopTimer = 0.075;
        triggerShake(5.5);
      }
    }

    // Beat 4 (42..58): Cool Sheathe Landing + Massive Delayed Crimson-Gold Detonation!!
    if (f >= 42) {
      player.vx *= 0.8;
      if (!rc.beat4Done && f >= 47) {
        rc.beat4Done = true;
        const bx = rc.anchorX;
        const by = rc.anchorY - 96;
        // Giant X-Cross Crimson-Gold Detonation + 3-frame Noir/Gold Anime Freeze!
        PTD.VFX.spawnBeam(bx - 210, by - 135, bx + 210, by + 135, "#ff3b47", 20);
        PTD.VFX.spawnBeam(bx + 210, by - 135, bx - 210, by + 135, "#ffd859", 20);
        PTD.VFX.spawnRing(bx, by, 235, "#ffd859", 7, true);
        PTD.VFX.spawnRing(bx, by, 165, "#ff4757", 5.5, false);
        PTD.VFX.triggerImpactFrames(3);
        applyRiposteStrike(bx, 220, 740, true, -rc.dir);
        PTD.Audio.playKill(true);
        PTD.VFX.spawnCallout(bx, by - 92, "断命 · 一线金!!", "#ffd859", 1.55);
        hitstopTimer = 0.145;
        triggerShake(10);
        triggerZoom(0.11);
      }
    }

    if (f >= totalFrames) {
      player.state = "idle";
      player.currentMove = null;
      player.riposteCtx = null;
      player.vx = 0;
    }
  }

  function stepSimulation(dt) {
    if (hitstopTimer > 0) {
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);
      if (PTD.VFX.state.flashAlpha > 0) PTD.VFX.state.flashAlpha = Math.max(0, PTD.VFX.state.flashAlpha - dt * 3.2);
      return;
    }

    let effDt = dt;
    if (slowMoTimer > 0) {
      slowMoTimer = Math.max(0, slowMoTimer - dt);
      effDt = dt * 0.28;
    }

    timeSec += effDt;
    runElapsedSec += dt;
    zoomCurrent += (1 - zoomCurrent) * Math.min(1, effDt * 11);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - effDt);
    if (comboTimer > 0) {
      comboTimer = Math.max(0, comboTimer - effDt);
      if (comboTimer <= 0) comboCount = 0;
    }
    if (comboBounce > 0) comboBounce = Math.max(0, comboBounce - effDt * 6);

    // Lower passive ST regen so active combos & Just-Guard matter!
    player.st = Math.min(player.maxSt, player.st + 2.5 * effDt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - effDt);
    if (player.hitFlashTimer > 0) player.hitFlashTimer = Math.max(0, player.hitFlashTimer - effDt);
    if (player.justGuardTimer > 0) player.justGuardTimer = Math.max(0, player.justGuardTimer - effDt);
    if (player.doubleJumpSpin > 0) player.doubleJumpSpin = Math.max(0, player.doubleJumpSpin - effDt);
    if (player.landSquashTimer > 0) player.landSquashTimer = Math.max(0, player.landSquashTimer - effDt);
    if (player.riposteReadyTimer > 0) {
      player.riposteReadyTimer = Math.max(0, player.riposteReadyTimer - dt); // Real time countdown!
      if (player.riposteReadyTimer <= 0) player.riposteTargetId = null;
    }

    // Mark riposte target visually on screen!
    const markedTarget = player.riposteReadyTimer > 0 ? findRiposteTarget() : null;
    for (const e of enemies) e.riposteMarked = markedTarget && e.id === markedTarget.id;

    // --- PLAYER STATE MACHINE ---
    if (player.state === "riposte") {
      stepRiposteExecution(effDt);
    } else if (player.state === "idle" || player.state === "walk" || player.state === "run") {
      let mv = 0;
      if (keys["KeyA"] || keys["ArrowLeft"]) mv -= 1;
      if (keys["KeyD"] || keys["ArrowRight"]) mv += 1;
      if (mv !== 0) {
        if (mv !== player.facing) {
          player.runHoldTimer = 0;
          player.isRunning = false;
        }
        player.facing = mv;
        player.runHoldTimer += effDt;
        if (player.runHoldTimer >= 0.24) player.isRunning = true;

        const targetSpd = player.isRunning ? 560 : 330;
        if (player.onGround) {
          player.vx = mv * targetSpd;
          player.state = player.isRunning ? "run" : "walk";
          player.walkDustTick += effDt;
          const dustInterval = player.isRunning ? 0.095 : 0.22;
          if (player.walkDustTick >= dustInterval) {
            player.walkDustTick = 0;
            PTD.VFX.spawnDust(player.x - mv * 16, player.y, -mv, player.isRunning ? 0.65 : 0.3);
          }
          if (player.isRunning) {
            player.afterimageTick += effDt;
            if (player.afterimageTick >= 0.11) {
              player.afterimageTick = 0;
              PTD.VFX.spawnAfterimage(player, heroDef);
            }
          }
        } else {
          // Smooth responsive mid-air steering preserving jump/sprint speed!
          player.vx += (mv * targetSpd - player.vx) * Math.min(1, effDt * 8);
        }
      } else {
        player.runHoldTimer = 0;
        player.isRunning = false;
        player.vx *= player.onGround ? 0.72 : 0.94;
        if (player.onGround) player.state = "idle";
      }
    } else if (player.state === "shield") {
      player.vx *= 0.78;
      if (!player.shieldHeld) player.state = "idle";
    } else if (player.state === "dash") {
      player.stateFrame += effDt * 60;
      player.afterimageTick += effDt;
      if (player.afterimageTick >= 0.03) {
        player.afterimageTick = 0;
        PTD.VFX.spawnAfterimage(player, heroDef);
      }
      player.vx *= 0.91;
      if (player.stateFrame >= 12) {
        player.state = "idle";
        player.vx = 0;
      }
    } else if (player.state === "hurt") {
      player.stateFrame += effDt * 60;
      player.vx *= 0.85;
      if (player.stateFrame >= 13) player.state = "idle";
    } else if (player.state === "attack") {
      const mv = PLAYER_MOVES[player.currentMove];
      const prevF = player.stateFrame;
      player.stateFrame += effDt * 60 * heroDef.atkSpeed;
      const total = mv.startupF + mv.activeF + mv.recoveryF;
      player.stateProgress = Math.min(1, player.stateFrame / total);

      if (!player.onGround && player.currentMove === "airSlash") {
        // Maintain free-fall jump momentum & allow smooth mid-air steering while attacking!
        let airMv = 0;
        if (keys["KeyA"] || keys["ArrowLeft"]) airMv -= 1;
        if (keys["KeyD"] || keys["ArrowRight"]) airMv += 1;
        if (airMv !== 0) {
          const airSpd = player.isRunning ? 500 : 350;
          player.vx += (airMv * airSpd - player.vx) * Math.min(1, effDt * 6);
        } else {
          player.vx *= 0.96;
        }
      } else {
        player.vx *= 0.86;
      }

      if (prevF < mv.startupF && player.stateFrame >= mv.startupF) {
        const style =
          player.currentMove === "slash2"
            ? "rising"
            : player.currentMove === "upSlash"
            ? "up"
            : player.currentMove === "slash3"
            ? "finisher"
            : player.currentMove === "plunge"
            ? "plunge"
            : "normal";
        PTD.VFX.spawnSlash(player.x + player.facing * 28, player.y - 88, player.facing, style, heroDef);
        PTD.Audio.playSwing("sword");
      }

      if (player.stateFrame >= mv.startupF && player.stateFrame <= mv.startupF + mv.activeF) {
        executePlayerHitCheck(mv, false);
      }

      if (player.currentMove === "plunge" && player.onGround) {
        PTD.VFX.spawnRing(player.x, PTD.Renderer.GROUND_Y - 8, 108, heroDef.skillCol, 5, true);
        PTD.VFX.spawnDust(player.x, PTD.Renderer.GROUND_Y, 0, 1.5);
        triggerShake(3.2);
        player.state = "idle";
        player.currentMove = null;
      } else if (player.stateFrame >= total) {
        if (player.comboQueued && player.currentMove === "slash1") startMove("slash2");
        else if (player.comboQueued && player.currentMove === "slash2") startMove("slash3");
        else {
          player.state = "idle";
          player.currentMove = null;
        }
      }
    } else if (player.state === "skill") {
      player.stateFrame += effDt * 60;
      player.afterimageTick += effDt;
      if (player.afterimageTick >= 0.03) {
        player.afterimageTick = 0;
        PTD.VFX.spawnAfterimage(player, heroDef);
      }

      if (player.currentMove === "skillSlash") {
        const mv = PLAYER_MOVES.skillSlash;
        const total = mv.startupF + mv.activeF + mv.recoveryF;
        player.stateProgress = Math.min(1, player.stateFrame / total);
        player.vx *= 0.88;
        if (player.stateFrame >= mv.startupF && player.stateFrame <= mv.startupF + mv.activeF) {
          player.skillTick++;
          if (player.skillTick % 4 === 1) {
            const bx = player.x + player.facing * (35 + Math.random() * 165);
            const by = player.y - 88 + (Math.random() - 0.5) * 80;
            const ang = (Math.random() - 0.5) * 2.1;
            const col = player.skillTick % 8 === 1 ? heroDef.critCol : heroDef.skillCol;
            PTD.VFX.spawnBeam(bx - Math.cos(ang) * 130, by - Math.sin(ang) * 130, bx + Math.cos(ang) * 130, by + Math.sin(ang) * 130, col, 11);
            executePlayerHitCheck(mv, true);
            if (player.skillTick === 25) PTD.VFX.triggerImpactFrames(2);
          }
        }
        if (player.stateFrame >= total) {
          player.state = "idle";
          player.currentMove = null;
        }
      } else if (player.currentMove === "skillVortex") {
        const mv = PLAYER_MOVES.skillVortex;
        const total = mv.startupF + mv.activeF + mv.recoveryF;
        player.stateProgress = Math.min(1, player.stateFrame / total);
        player.vx *= 0.85;
        if (player.stateFrame >= mv.startupF && player.stateFrame <= mv.startupF + mv.activeF) {
          player.skillTick++;
          if (player.skillTick % 5 === 1) {
            PTD.VFX.spawnSlash(player.x, player.y - 86, player.facing, "vortex", heroDef);
            PTD.VFX.spawnRing(player.x, player.y - 74, 120, heroDef.skillCol, 4.5, false);
            executePlayerHitCheck(mv, true);
          }
        }
        if (player.stateFrame >= total) {
          player.state = "idle";
          player.currentMove = null;
        }
      } else if (player.currentMove === "skillRain") {
        player.stateProgress = Math.min(1, player.stateFrame / 26);
        player.vx *= 0.88;
        if (player.stateFrame >= 26) {
          player.state = "idle";
          player.currentMove = null;
        }
      }
    }

    if (!player.onGround) player.vy += GRAVITY * effDt;
    if (player.state !== "riposte" || player.stateFrame > 26) {
      const oldX=player.x;
      player.x = Math.max(WORLD_PAD, Math.min(worldWidth - WORLD_PAD, player.x + player.vx * effDt));
      if(player.state==='run'&&player.onGround)player.runPhase=(player.runPhase+Math.abs(player.x-oldX)/35)%6;
    }
    player.y += player.vy * effDt;
    if (player.y >= PTD.Renderer.GROUND_Y) {
      player.y = PTD.Renderer.GROUND_Y;
      player.vy = 0;
      if (!player.onGround) {
        player.onGround = true;
        player.jumpsLeft = 2;
        player.doubleJumpSpin = 0;
        player.landSquashTimer = 0.12;
        PTD.VFX.spawnDust(player.x, player.y, 0, 0.65);
        // Cleanly land-cancel airSlash on touchdown so combos flow immediately!
        if (player.state === "attack" && player.currentMove === "airSlash") {
          player.state = "idle";
          player.currentMove = null;
        }
      }
    }

    const targetCamX = Math.max(0, Math.min(worldWidth - LW, player.x - LW * 0.42 + player.facing * 65));
    camX += (targetCamX - camX) * Math.min(1, effDt * 7.5);

    // --- BOSS GROUND SHOCKWAVES UPDATE ---
    const pHurtWorld = toWorldBox(player, { x: -24, y: -136, w: 48, h: 136 });
    const pShieldWorld = toWorldBox(player, { x: -16, y: -144, w: 84, h: 140 });
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const w = shockwaves[i];
      if(w.delay>0){w.delay=Math.max(0,w.delay-effDt);continue}
      w.life -= effDt;
      w.x += w.dir * w.speed * effDt;
      if (w.life <= 0 || w.x < 0 || w.x > worldWidth) {
        shockwaves.splice(i, 1);
        continue;
      }
      const wBox = PTD.Field.hazardBox(w,PTD.Renderer.GROUND_Y);
      if (player.state === "shield" && boxesOverlap(wBox, pShieldWorld)) {
        const isJust = player.justGuardTimer > 0;
        if (isJust) {
          const bossOwner = enemies.find((en) => en.id===w.owner) || null;
          onJustGuardSuccess(bossOwner, w.x, PTD.Renderer.GROUND_Y - 56);
        } else {
          player.st = Math.min(player.maxSt, player.st + 8);
          player.vx = w.dir * 160;
          PTD.VFX.spawnRing(w.x, PTD.Renderer.GROUND_Y - 56, 58, "#8ce0ff", 3, false);
          PTD.VFX.spawnCallout(player.x, player.y - 155, "光盾格挡", "#9ee4ff", 0.9);
          PTD.Audio.playShield(false);
        }
        shockwaves.splice(i, 1);
        continue;
      }
      if (player.invulnTimer <= 0 && boxesOverlap(wBox, pHurtWorld)) {
        player.hp = Math.max(0, player.hp - w.dmg);
        player.invulnTimer = 0.65;
        player.hitFlashTimer = 0.16;
        player.vx = w.dir * 260;
        triggerShake(5.5);
        PTD.VFX.spawnDamageNumber(player.x, player.y - 134, w.dmg, false, true);
        PTD.Audio.playHit("sword", false, 0);
        shockwaves.splice(i, 1);
        if (player.hp <= 0) {
          openResult(false);
          return;
        }
      }
    }

    if (!bossSpawned && player.x >= worldWidth - 820) {
      const boss = PTD.Assets.STAGES[stageIdx].boss;
      spawnEnemy(boss.type, worldWidth - 235);
      bossSpawned = true;
      PTD.Audio.playBossWarning();
      PTD.VFX.spawnCallout(player.x, player.y - 220, `${boss.name} 挡住去路！`, boss.color, 1.3);
      PTD.VFX.spawnCutin({
        portraitPath: PTD.Field.portraitUrl(boss.portraitId),
        isSquarePortrait: true,
        fromRight: true,
        title: boss.name,
        subtitle: boss.bossSubtitle || `BOSS WARNING // 迎战 ${boss.name}`,
        accent: boss.color,
        accentDark: boss.accentDark || "#350d16",
        cutFocusY: 0.36,
        duration: 1.15
      });
    }
    // --- ENEMIES UPDATE (High Intensity!) ---
    let activeAttackers = 0;
    for (const en of enemies) {
      if (en.state === "attack") activeAttackers++;
    }

    for (const e of enemies) {
      if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - effDt);
      if (e.alertTimer > 0) e.alertTimer = Math.max(0, e.alertTimer - effDt);

      const dx = player.x - e.x;
      const dist = Math.abs(dx);

      if (!e.aggroed && dist < 560) {
        e.aggroed = true;
        e.alertTimer = 0.55;
      }

      if (e.isBoss && e.parryStaggerTimer > 0) {
        // Boss staggered open after Perfect Guard — ready to receive 断命一线金 execution!
        e.parryStaggerTimer = Math.max(0, e.parryStaggerTimer - effDt);
        e.vx *= 0.85;
        e.state = "staggered";
        if (e.parryStaggerTimer <= 0) {
          e.state = "idle";
          e.aiCooldown = 0.45;
        }
      } else if (!e.isBoss && e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - effDt);
        e.vx *= e.onGround ? 0.84 : 0.95;
      } else if (e.state === "attack") {
        const sp = e.spec;
        const tempo = e.enraged ? 1.24 : 1.0;
        const total = sp.startupF + sp.activeF + sp.recF;
        const prevF = e.stateFrame;
        e.stateFrame += effDt * 60 * tempo;
        e.stateProgress = Math.min(1, e.stateFrame / total);
        if(e.attackKind==='lunge' && e.stateFrame>=sp.startupF && e.stateFrame<sp.startupF+sp.activeF)e.vx=e.facing*(e.isBoss?690:780);
        else e.vx*=.88;

        // Strike onset!
        if (prevF < sp.startupF && e.stateFrame >= sp.startupF) {
          PTD.Field.release(e, player, shockwaves, worldWidth);
          if (e.attackKind === "bolt" || e.attackKind === "volley") {
            PTD.VFX.spawnRing(e.x + e.facing * 42, e.y - 98, 44, sp.color || "#ffe382", 3, true);
          } else {
            PTD.VFX.spawnSlash(e.x + e.facing * 28, e.y - 96, e.facing, "enemy", heroDef, sp.color);
          }
          if (e.attackKind === "lunge") {
            e.vx = e.facing * (e.isBoss ? 440 : 345);
            PTD.VFX.spawnDust(e.x, e.y, -e.facing, 1.1);
          }
          if (e.attackKind === "shockwave" && !e.waveFired) {
            e.waveFired = true;
            shockwaves.push({
              owner:e.id, x: e.x + e.facing * 52,
              dir: e.facing,
              speed: e.enraged ? 620 : 530,
              dmg: Math.round(sp.dmg * 0.92),
              color: sp.waveCol || "#ff4d38",
              life: 1.5
            });
            PTD.VFX.spawnRing(e.x + e.facing * 44, PTD.Renderer.GROUND_Y - 12, 115, sp.waveCol || "#ff4d38", 5, true);
            triggerShake(3.5);
          }
        }

        if (!['bolt','volley','signature','shockwave'].includes(e.attackKind) && !e.moveHitDone && e.stateFrame >= sp.startupF && e.stateFrame <= sp.startupF + sp.activeF) {
          const eHit = toWorldBox(e, sp.hit);
          if (player.state === "shield" && boxesOverlap(eHit, pShieldWorld)) {
            e.moveHitDone = true;
            const isJust = player.justGuardTimer > 0;
            if (isJust) {
              onJustGuardSuccess(e, player.x + player.facing * 28, player.y - 84);
            } else {
              // Heavy danger strikes chip slightly through passive block to reward real Just Guard!
              const chip = e.isHeavyAttack ? Math.round(sp.dmg * 0.18) : 0;
              if (chip > 0) player.hp = Math.max(1, player.hp - chip);
              player.st = Math.min(player.maxSt, player.st + 8);
              player.vx = -player.facing * (e.isBoss ? 185 : 135);
              hitstopTimer = Math.max(hitstopTimer, 0.04);
              triggerShake(3.0);
              PTD.VFX.spawnRing(player.x + player.facing * 24, player.y - 82, 58, "#8ce0ff", 3, false);
              PTD.VFX.spawnCallout(player.x, player.y - 155, chip > 0 ? `光盾硬防 (-${chip})` : "光盾格挡", "#9ee4ff", 0.92);
              PTD.Audio.playShield(false);
            }
          } else if (player.invulnTimer <= 0 && boxesOverlap(eHit, pHurtWorld)) {
            e.moveHitDone = true;
            const baseHitDmg = e.isHeavyAttack || e.attackKind === "lunge" ? sp.heavyDmg : sp.dmg;
            const dmg = e.isElite ? Math.round(baseHitDmg * 1.2) : baseHitDmg;
            player.hp = Math.max(0, player.hp - dmg);
            player.invulnTimer = 0.6;
            player.hitFlashTimer = 0.16;
            player.vx = e.facing * (e.isBoss ? 290 : 220);
            triggerShake(e.isBoss ? 6.5 : 4.5);
            PTD.VFX.spawnDamageNumber(player.x, player.y - 134, dmg, e.isHeavyAttack, true);
            PTD.Audio.playHit("sword", e.isHeavyAttack, 0);
            if (player.hp <= 0) {
              openResult(false);
              return;
            }
          }
        }

        if (e.stateFrame >= total) {
          // Boss multi-hit combo follow-up!
          if (e.isBoss && e.comboRemain > 0 && dist < 300) {
            e.comboRemain -= 1;
            e.facing = dx >= 0 ? 1 : -1;
            e.stateFrame = 0;
            e.stateProgress = 0;
            e.moveHitDone = false;
            e.waveFired = false;
            e.attackKind = e.comboRemain === 0 ? "lunge" : "normal";
            e.isHeavyAttack = e.comboRemain === 0;
            e.vx = e.facing * 180;
          } else {
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = e.isBoss
              ? (e.enraged ? 0.34 : 0.48) + Math.random() * 0.34
              : 0.52 + Math.random() * 0.48;
          }
        }
      } else if (!e.aggroed) {
        e.patrolTimer -= effDt;
        if (e.patrolTimer <= 0) {
          e.patrolTimer = 1.1 + Math.random() * 1.8;
          if (Math.abs(e.x - e.homeX) > 65) e.patrolDir = e.x > e.homeX ? -1 : 1;
          else e.patrolDir = Math.random() < 0.3 ? 0 : Math.random() < 0.5 ? -1 : 1;
        }
        if (e.patrolDir !== 0) {
          e.state = "walk";
          e.facing = e.patrolDir;
          e.vx = e.patrolDir * 56;
        } else {
          e.state = "idle";
          e.vx *= 0.8;
        }
      } else {
        e.facing = dx >= 0 ? 1 : -1;
        e.aiCooldown -= effDt;

        if(PTD.Field.decide(e,dist,activeAttackers))activeAttackers++;
      }

      if (!e.onGround) {
        e.vy += GRAVITY * (e.stunTimer > 0 ? 0.72 : 1.0) * effDt;
      }

      e.x = Math.max(WORLD_PAD, Math.min(worldWidth - WORLD_PAD, e.x + e.vx * effDt));
      e.y += e.vy * effDt;
      if (e.y >= PTD.Renderer.GROUND_Y) {
        e.y = PTD.Renderer.GROUND_Y;
        if (!e.onGround && e.vy > 240 && e.stunTimer > 0) {
          e.vy = -e.vy * 0.32;
          PTD.VFX.spawnDust(e.x, e.y, 0, 0.7);
        } else {
          e.vy = 0;
          e.onGround = true;
        }
      }
      if (e.y < 84) {
        e.y = 84;
        e.vy = Math.max(0, e.vy);
      }
    }

    if (bossSpawned && enemies.length === 0) {
      stageClearTimer += dt;
      if (stageClearTimer > 1.35) {
        if (stageIdx + 1 < PTD.Assets.STAGES.length) startStage(stageIdx + 1);
        else openResult(true);
      }
    }

    PTD.VFX.update(effDt, player, onSkySwordImpact, onOrbCollected);
  }

  function updateHudDom() {
    document.getElementById("hudHpFill").style.width = `${(player.hp / player.maxHp) * 100}%`;
    document.getElementById("hudHpText").textContent = `${Math.round(player.hp)} / ${player.maxHp}`;
    document.getElementById("hudStFill").style.width = `${(player.st / player.maxSt) * 100}%`;
    document.getElementById("hudStText").textContent = `${Math.round(player.st)} / ${player.maxSt}`;

    const stDef = PTD.Assets.STAGES[stageIdx];
    const remainLabel = ` · 敌人 ${enemies.length}`;
    document.getElementById("hudStageName").textContent = `${stDef.chapter} · ${stDef.name}${remainLabel}`;

    document.getElementById("skBtnU").classList.toggle("ready", player.st >= heroDef.skills.skillSlash.cost);
    document.getElementById("skBtnI").classList.toggle("ready", player.st >= heroDef.skills.skillRain.cost);
    document.getElementById("skBtnO").classList.toggle("ready", player.st >= heroDef.skills.skillVortex.cost);

    const boss = enemies.find((e) => e.isBoss);
    if (boss) {
      bossHud.classList.remove("hidden");
      const mugEl = document.getElementById("bossMug");
      const targetSrc = PTD.Field.portraitUrl(boss.spec.portraitId);
      if (mugEl.getAttribute("src") !== targetSrc) mugEl.setAttribute("src", targetSrc);
      document.getElementById("bossName").textContent =
        boss.parryStaggerTimer > 0
          ? `${boss.name} · ⚡ 僵直破绽! 按 J 处决!`
          : boss.enraged
          ? `${boss.name} · 🔥狂暴霸体`
          : `${boss.name} · 霸体`;
      document.getElementById("bossHpFill").style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
      document.getElementById("bossHpText").textContent = `${Math.max(0, Math.round(boss.hp))} / ${boss.maxHp}`;
    } else {
      bossHud.classList.add("hidden");
    }
  }

  function getRadarInfo() {
    if (worldWidth <= 1800) return null;
    let dirHint = enemies.length === 0 && !bossSpawned ? "向右推进，迎战关隘主将 →" : "";
    if (enemies.length > 0) {
      let anyVisible = false;
      let nearestX = enemies[0].x;
      let bestDist = Infinity;
      for (const e of enemies) {
        if (e.x >= camX - 40 && e.x <= camX + LW + 40) anyVisible = true;
        const d = Math.abs(e.x - player.x);
        if (d < bestDist) {
          bestDist = d;
          nearestX = e.x;
        }
      }
      if (!anyVisible) {
        dirHint = nearestX > player.x ? `向右推进 → 前方尚有 ${enemies.length} 名敌人` : `← 向左回清 后方尚有 ${enemies.length} 名敌人`;
      }
    }
    return {
      worldWidth,
      camX,
      playerX: player.x,
      enemyXs: enemies.map((e) => e.x),
      dirHint
    };
  }

  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);

    const stDef = PTD.Assets.STAGES[stageIdx] || PTD.Assets.STAGES[0];
    let sx = 0;
    let sy = 0;
    if (shakeTimer > 0) {
      const dec = shakeTimer / 0.13;
      sx = (Math.random() - 0.5) * shakeMag * 2 * dec;
      sy = (Math.random() - 0.5) * shakeMag * 1.6 * dec;
    }

    ctx.save();
    if (zoomCurrent !== 1 || sx !== 0 || sy !== 0) {
      ctx.translate(LW / 2 + sx, LH / 2 + sy);
      ctx.scale(zoomCurrent, zoomCurrent);
      ctx.translate(-LW / 2, -LH / 2);
    }

    const visMin = camX - 160;
    const visMax = camX + LW + 160;

    if (PTD.VFX.state.impactFrames > 0) {
      ctx.fillStyle = "#08060e";
      ctx.fillRect(0, 0, LW, LH);
      ctx.save();
      ctx.translate(-Math.round(camX), 0);
      for (const e of enemies) {
        if (e.x >= visMin && e.x <= visMax) PTD.Renderer.renderEnemy(ctx, e, timeSec, "#ffffff");
      }
      PTD.Renderer.renderHero(ctx, player, heroDef, timeSec, 1, "#ffd859");
      PTD.VFX.renderWorldEffects(ctx);
      ctx.restore();
    } else {
      PTD.Renderer.renderBackground(ctx, stDef, timeSec, camX);

      ctx.save();
      ctx.translate(-Math.round(camX), 0);
      PTD.Renderer.renderWorldProps(ctx, stDef, timeSec, camX, worldWidth);
      PTD.VFX.renderDecals(ctx, camX);
      PTD.VFX.renderAfterimages(ctx, heroDef, timeSec);
      for (const e of enemies) {
        if (e.x >= visMin && e.x <= visMax) PTD.Renderer.renderEnemy(ctx, e, timeSec);
      }
      PTD.Renderer.renderHero(ctx, player, heroDef, timeSec);
      PTD.VFX.renderShockwaves(ctx, shockwaves, timeSec);
      PTD.VFX.renderWorldEffects(ctx);
      ctx.restore();
    }

    ctx.restore();

    PTD.VFX.renderScreenOverlays(ctx, comboCount, comboTimer, comboBounce, timeSec, mode === "playing" ? getRadarInfo() : null);
    ctx.restore();
  }

  let lastTs = 0;
  let accum = 0;
  let hudTick = 0;

  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (mode === "playing") {
      accum += rawDt;
      let g = 0;
      while (accum >= FIXED_DT && g < 4) {
        stepSimulation(FIXED_DT);
        accum -= FIXED_DT;
        g++;
      }
      hudTick += rawDt;
      if (hudTick >= 0.05) {
        hudTick = 0;
        updateHudDom();
      }
    } else {
      timeSec += rawDt;
    }

    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (e.repeat) return;

    if (e.code === "Escape") {
      if (mode === "playing") {
        mode = "paused";
        pauseOverlay.classList.remove("hidden");
      } else if (mode === "paused") {
        mode = "playing";
        pauseOverlay.classList.add("hidden");
      }
      return;
    }

    if (mode !== "playing") return;
    // Double-tap A/D or Left/Right for instant Sprint burst!
    if (e.code === "KeyA" || e.code === "ArrowLeft" || e.code === "KeyD" || e.code === "ArrowRight") {
      const tapDir = e.code === "KeyA" || e.code === "ArrowLeft" ? -1 : 1;
      const now = performance.now();
      if (player.lastMoveTapDir === tapDir && now - player.lastMoveTapAt < 260) {
        player.isRunning = true;
        player.runHoldTimer = 0.3;
        if (player.onGround) {
          PTD.VFX.spawnDust(player.x, player.y, -tapDir, 0.9);
          PTD.VFX.spawnAfterimage(player, heroDef);
        }
      }
      player.lastMoveTapDir = tapDir;
      player.lastMoveTapAt = now;
    }

    if (e.code === "KeyJ") pressAttack();
    else if (e.code === "Space") {
      e.preventDefault();
      pressJump();
    } else if (e.code === "KeyK") pressShieldDown();
    else if (e.code === "KeyL" || e.code === "ShiftLeft" || e.code === "ShiftRight") pressDash();
    else if (e.code === "KeyU" || e.code === "Digit1") castSkill("skillSlash");
    else if (e.code === "KeyI" || e.code === "Digit2") castSkill("skillRain");
    else if (e.code === "KeyO" || e.code === "Digit3") castSkill("skillVortex");
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
    if (e.code === "KeyK") pressShieldUp();
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("mousedown", (e) => {
    if (mode !== "playing") return;
    if (e.button === 0) pressAttack();
    else if (e.button === 2) pressShieldDown();
  });
  window.addEventListener("mouseup", (e) => {
    if (e.button === 2) pressShieldUp();
  });

  document.querySelectorAll(".chapter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".chapter-pill").forEach((p) => p.classList.remove("selected"));
      pill.classList.add("selected");
      selectedStartStage = parseInt(pill.dataset.stage, 10) || 0;
    });
  });

  document.getElementById("btnStartGame").addEventListener("click", startNewGame);
  document.getElementById("btnResume").addEventListener("click", () => {
    mode = "playing";
    pauseOverlay.classList.add("hidden");
  });
  document.getElementById("btnPauseOpen").addEventListener("click", () => {
    if (mode === "playing") {
      mode = "paused";
      pauseOverlay.classList.remove("hidden");
    }
  });
  document.getElementById("btnBackTitle1").addEventListener("click", returnToTitle);
  document.getElementById("btnBackTitle2").addEventListener("click", returnToTitle);
  document.getElementById("btnPlayAgain").addEventListener("click", startNewGame);
  document.getElementById("btnRetryStage").addEventListener("click", () => {
    resultOverlay.classList.add("hidden");
    player.hp = player.maxHp;
    player.st = player.maxSt;
    mode = "playing";
    startStage(stageIdx);
  });

  const btnMute = document.getElementById("btnMuteToggle");
  btnMute.addEventListener("click", () => {
    const next = !PTD.Audio.isMuted();
    PTD.Audio.setMuted(next);
    btnMute.textContent = next ? "🔇 静音" : "🔊 音乐开";
  });

  document.getElementById("skBtnU").addEventListener("click", () => castSkill("skillSlash"));
  document.getElementById("skBtnI").addEventListener("click", () => castSkill("skillRain"));
  document.getElementById("skBtnO").addEventListener("click", () => castSkill("skillVortex"));

  PTD.Assets.preloadAll();
  requestAnimationFrame(loop);
})(window.PTD);
