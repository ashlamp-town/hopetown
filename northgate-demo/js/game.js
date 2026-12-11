/* Praise Tomorrow (赞美明天) - Full RPG Action Loop: Prologue Temp-Skills -> Hope Town Hub -> Lv.1-40 Counterattack! */
window.PTD = window.PTD || {};

PTD.Game = (function (PTD) {
  const LW = 960;
  const LH = 540;
  const FIXED_DT = 1 / 60;
  const GRAVITY = 1500;
  const WORLD_PAD = 28;
  // Flip to false whenever ready to open Hope Town Hub + Chapter 1 (12-room) & Chapters 2-5!
  const PROLOGUE_ONLY_RELEASE = true;

  // Move multipliers scale smoothly with Leo's real RPG ATK (Level + Weapon + Growth Board + Relics)
  const PLAYER_MOVES = {
    slash1: { startupF: 4, activeF: 6, recoveryF: 8, mult: 1.0, knockX: 1.0, launchY: 0.28, box: { x: 8, y: -136, w: 142, h: 108 } },
    slash2: { startupF: 4, activeF: 6, recoveryF: 9, mult: 1.22, knockX: 1.1, launchY: 0.48, box: { x: 6, y: -150, w: 152, h: 120 } },
    slash3: { startupF: 5, activeF: 7, recoveryF: 11, mult: 1.78, knockX: 1.5, launchY: 1.05, box: { x: 10, y: -162, w: 172, h: 136 } },
    upSlash: { startupF: 4, activeF: 7, recoveryF: 10, mult: 1.28, knockX: 0.45, launchY: 1.25, box: { x: 4, y: -185, w: 138, h: 160 } },
    airSlash: { startupF: 3, activeF: 6, recoveryF: 7, mult: 1.08, knockX: 0.85, launchY: 0.6, box: { x: 6, y: -146, w: 152, h: 120 } },
    plunge: { startupF: 4, activeF: 14, recoveryF: 10, mult: 2.15, knockX: 1.6, launchY: 0.9, box: { x: -42, y: -112, w: 156, h: 126 } },
    skillSlash: { startupF: 5, activeF: 28, recoveryF: 10, mult: 1.18, knockX: 0.45, launchY: 0.38, box: { x: -24, y: -176, w: 286, h: 176 } },
    skillVortex: { startupF: 4, activeF: 24, recoveryF: 10, mult: 1.12, knockX: 0.35, launchY: 1.35, box: { x: -98, y: -196, w: 196, h: 196 } }
  };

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
  const assetLoadOverlay = document.getElementById("assetLoadOverlay");
  const assetLoadFill = document.getElementById("assetLoadFill");
  const assetLoadPct = document.getElementById("assetLoadPct");
  const assetLoadHint = document.getElementById("assetLoadHint");
  let assetsReady = false;
  let pendingStartAdventure = false;
  let roomBgWaitUrl = null;
  const townOverlay = document.getElementById("townOverlay");
  const hudLayer = document.getElementById("hudLayer");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const cowardOverlay = document.getElementById("cowardOverlay");
  const resultOverlay = document.getElementById("resultOverlay");
  const stageBanner = document.getElementById("stageBanner");
  const bossHud = document.getElementById("bossHud");

  const heroDef = PTD.Assets.HEROES.sword;

  let mode = "title"; // 'title' | 'town' | 'dialogue' | 'playing' | 'paused' | 'coward_prompt' | 'result'
  let isPrologueRun = false;
  let stageIdx = 0;
  let activeStageDef = PTD.Field.stages[0];
  let activeMapData = null;
  let activeSegments = [];
  let worldWidth = 3200;
  let camX = 0;
  let camY = 0;
  let stageClearTimer = 0;
  let stageClearHandled = false;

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
  let runKills = 0;
  let runLoot = { exp: 0, gold: 0, r: 0, b: 0, y: 0, g: 0 };
  let nextEnemyId = 1;

  const keys = {};
  const enemies = [];
  const shockwaves = [];
  let bossSpawned = false;

  let combatStats = PTD.RPG.getComputedStats(false);

  const player = {
    x: 180,
    y: PTD.Renderer.GROUND_Y,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    jumpsLeft: 2,
    hp: 200,
    maxHp: 200,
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
    riposteReadyTimer: 0,
    riposteTargetId: null,
    riposteCtx: null,
    invulnTimer: 0,
    hitFlashTimer: 0,
    afterimageTick: 0,
    walkDustTick: 0,
    runHoldTimer: 0,
    isRunning: false,
    runPhase: 0,
    walkPhase: 0,
    lastMoveTapDir: 0,
    lastMoveTapAt: 0,
    doubleJumpSpin: 0,
    landSquashTimer: 0,
    // ASTLIBRA Silky Feel & Vertical Platform Physics!
    coyoteTimer: 0,
    dropThroughTimer: 0,
    jumpBufferTimer: 0,
    atkBufferTimer: 0,
    dashBufferTimer: 0,
    currentPlatform: null,
    plungeStartY: PTD.Renderer.GROUND_Y
  };

  // Unified Surface & True Diagonal Slope Landing Solver (zero invisible walls or mid-air snags!)
  function resolvePlatformLanding(actor, prevY, segments, canDropThrough) {
    const groundY = PTD.Renderer.GROUND_Y;

    // 1. Stay glued smoothly while walking along current visible platform or slope!
    if (actor.onGround && actor.currentPlatform) {
      const seg = actor.currentPlatform;
      if (canDropThrough || actor.x + 8 < seg.x1 || actor.x - 8 > seg.x2) {
        actor.onGround = false;
        actor.currentPlatform = null;
        return { walkedOff: true };
      }
      const slopeY = PTD.Maps.sampleSegmentY(seg, actor.x);
      actor.y = slopeY;
      actor.vy = 0;
      return { landed: false, onPlatform: true };
    }

    // 2. Catch descending airborne actors landing on any flat prop ledge or diagonal slope!
    if (!actor.onGround && actor.vy >= 0 && !canDropThrough && segments && segments.length) {
      for (const seg of segments) {
        if (actor.x + 8 >= seg.x1 && actor.x - 8 <= seg.x2) {
          const sy = PTD.Maps.sampleSegmentY(seg, actor.x);
          if (prevY <= sy + 12 && actor.y >= sy - 2) {
            actor.y = sy;
            const hitSpeed = actor.vy;
            actor.vy = 0;
            actor.currentPlatform = seg;
            return { landed: true, hitSpeed, onPlatform: true };
          }
        }
      }
    }

    // 3. Ground floor always catches!
    if (actor.y >= groundY) {
      actor.y = groundY;
      const hitSpeed = actor.vy;
      actor.currentPlatform = null;
      return { landed: !actor.onGround, hitSpeed, onPlatform: false };
    }
    return { landed: false };
  }

  function findNearbySegment(xPos, segments, maxDist) {
    if (!segments || !segments.length) return null;
    let best = null;
    let bestD = maxDist || 200;
    for (const seg of segments) {
      const cx = (seg.x1 + seg.x2) * 0.5;
      const d = Math.abs(cx - xPos);
      if (d < bestD) {
        bestD = d;
        best = seg;
      }
    }
    return best;
  }

  function clearKeys() {
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    player.shieldHeld = false;
  }

  function refreshCombatStats(healFull) {
    combatStats = PTD.RPG.getComputedStats(isPrologueRun);
    const oldMaxHp = player.maxHp;
    player.maxHp = combatStats.maxHp;
    player.maxSt = combatStats.maxSt;
    if (healFull) {
      player.hp = player.maxHp;
      player.st = player.maxSt;
    } else if (player.maxHp > oldMaxHp) {
      player.hp = Math.min(player.maxHp, player.hp + (player.maxHp - oldMaxHp));
    }
  }

  function spawnEnemy(type, xPos, isElite, customName, segmentOpt, customYOpt) {
    const sp = ENEMY_SPECS[type];
    let clampedX = Math.max(WORLD_PAD + 20, Math.min(worldWidth - WORLD_PAD - 20, xPos));
    let spawnY = customYOpt !== undefined ? customYOpt : PTD.Renderer.GROUND_Y;
    let startSeg = null;
    if (segmentOpt && !sp.boss) {
      clampedX = Math.max(segmentOpt.x1 + 26, Math.min(segmentOpt.x2 - 26, clampedX));
      spawnY = PTD.Maps.sampleSegmentY(segmentOpt, clampedX);
      startSeg = segmentOpt;
    } else if (customYOpt !== undefined && customYOpt < PTD.Renderer.GROUND_Y - 12 && !sp.boss) {
      // Snap custom-placed elevated spawns cleanly to segment beneath them if present
      for (const seg of activeSegments) {
        if (clampedX >= seg.x1 - 12 && clampedX <= seg.x2 + 12) {
          const sy = PTD.Maps.sampleSegmentY(seg, clampedX);
          if (Math.abs(sy - customYOpt) < 28) {
            spawnY = sy;
            startSeg = seg;
            break;
          }
        }
      }
    }
    const elite = !!isElite && !sp.boss;
    const finalHp = elite ? Math.round(sp.hp * 1.75) : sp.hp;
    const e = {
      id: nextEnemyId++,
      enemyType: type,
      name: customName || (elite ? `精英·${sp.name}` : sp.name),
      x: clampedX,
      homeX: clampedX,
      y: spawnY,
      vx: 0,
      vy: 0,
      facing: -1,
      onGround: true,
      currentPlatform: startSeg,
      dropThroughTimer: 0,
      jumpCooldown: 0,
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
      attackKind: "normal",
      comboRemain: 0,
      isHeavyAttack: false,
      moveHitDone: false,
      waveFired: false,
      riposteMarked: false,
      parryStaggerTimer: 0,
      aiCooldown: sp.boss ? 1.05 : 0.45 + Math.random() * 0.65,
      stunTimer: 0,
      hitFlashTimer: 0,
      backstepCooldown: 0,
      blinkCooldown: 0,
      evadeCooldown: 0,
      eliteCooldown: elite ? 1.8 : 0,
      afterimageTick: 0,
      animAlpha: 1,
      animRot: 0,
      animSx: 1,
      animSy: 1,
      animBobY: 0,
      hoverLockY: null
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

  function setupStageArena(stDef, isPrologue) {
    isPrologueRun = !!isPrologue;
    activeStageDef = stDef;
    activeMapData = PTD.Maps.getMap(stDef.id);
    activeSegments = PTD.Maps.getWalkableSegments(stDef.id);
    PTD.Maps.preloadPropImages();
    worldWidth = stDef.worldWidth || 3200;
    stageClearTimer = 0;
    stageClearHandled = false;
    enemies.length = 0;
    shockwaves.length = 0;
    bossSpawned = false;
    runKills = 0;
    maxCombo = 0;
    comboCount = 0;
    comboTimer = 0;
    runElapsedSec = 0;
    runLoot = { exp: 0, gold: 0, r: 0, b: 0, y: 0, g: 0 };

    const preloadUrls = [stDef.bg, PTD.Field.portraitUrl(stDef.boss.portraitId)];
    [...stDef.roster, stDef.boss.type].forEach((id) => {
      const sp = ENEMY_SPECS[id];
      if (sp) preloadUrls.push(PTD.Field.spriteUrl(sp.spriteId));
    });
    preloadUrls.forEach(PTD.Assets.getImage);
    PTD.VFX.clearAll();
    clearKeys();

    refreshCombatStats(true);

    player.x = 180;
    player.y = PTD.Renderer.GROUND_Y;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.onGround = true;
    player.jumpsLeft = 2;
    player.state = "idle";
    player.currentMove = null;
    player.isRunning = false;
    player.runHoldTimer = 0;
    player.runPhase = 0;
    player.walkPhase = 0;
    player.coyoteTimer = 0;
    player.dropThroughTimer = 0;
    player.jumpBufferTimer = 0;
    player.atkBufferTimer = 0;
    player.dashBufferTimer = 0;
    player.currentPlatform = null;
    player.guaranteedCrit = false;
    player.invulnTimer = 0;
    player.riposteReadyTimer = 0;
    player.riposteTargetId = null;
    player.riposteCtx = null;
    camX = 0;
    camY = 0;

    // If founder placed custom spawns in map-editor.html, spawn those exact units!
    if (activeMapData && Array.isArray(activeMapData.spawns) && activeMapData.spawns.length > 0) {
      activeMapData.spawns.forEach((spItem) => {
        if (ENEMY_SPECS[spItem.type]) {
          spawnEnemy(spItem.type, spItem.x, !!spItem.isElite, spItem.customName || null, null, spItem.y);
        }
      });
    } else if (isPrologue) {
      const pSquads = [
        { cx: 520, slots: [1, 0, 1] },
        { cx: 920, slots: [1, 1, 0, 1] },
        { cx: 1290, slots: [1, 0, 1] }
      ];
      pSquads.forEach((sq) => {
        sq.slots.forEach((roleIdx, i) => {
          const offset = (i - (sq.slots.length - 1) / 2) * 60;
          const unitType = stDef.roster[roleIdx];
          const sp = ENEMY_SPECS[unitType];
          const seg = sp && sp.role === "ranged" ? findNearbySegment(sq.cx + offset, activeSegments, 230) : null;
          spawnEnemy(unitType, sq.cx + offset, false, null, seg);
        });
      });
    } else {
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
            const elSp = ENEMY_SPECS[el.type];
            const elSeg = elSp && elSp.role === "ranged" ? findNearbySegment(sq.cx + offset, activeSegments, 240) : null;
            spawnEnemy(el.type, sq.cx + offset, true, el.name, elSeg);
          } else {
            let unitType = stDef.roster[roleIdx];
            if (roleIdx === 2 && stDef.roster.length > 3 && (sqIdx + i) % 2 === 1) {
              unitType = stDef.roster[3];
            }
            const sp = ENEMY_SPECS[unitType];
            let seg = null;
            if (sp && sp.role === "ranged") {
              seg = findNearbySegment(sq.cx + offset, activeSegments, 260);
            } else if (sp && sp.role === "ambush" && (sqIdx + i) % 2 === 1) {
              seg = findNearbySegment(sq.cx + offset, activeSegments, 210);
            }
            spawnEnemy(unitType, sq.cx + offset, isElite, null, seg);
          }
        });
      });
    }

    titleOverlay.classList.add("hidden");
    townOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    hudLayer.classList.remove("hidden");

    updateHudDom();
  }

  function playDialogueThen(lines, onDone) {
    if (!lines || !lines.length) {
      onDone();
      return;
    }
    mode = "dialogue";
    clearKeys();
    PTD.Town.playDialogue(lines, () => {
      onDone();
    });
  }

  function loadDungeonRoom(roomIdx, enterSide) {
    const dRun = PTD.Dungeon.state;
    dRun.roomIdx = roomIdx;
    const room = PTD.Dungeon.getRoom();
    const bgUrl = PTD.Dungeon.getRoomBg(room);
    const baseStage = isPrologueRun ? PTD.Field.prologueStage : PTD.Field.stages[stageIdx];

    activeStageDef = Object.assign({}, baseStage, {
      bg: bgUrl,
      worldWidth: room.worldWidth,
      moteColor: room.moteColor || "#ffd56c",
      name: room.shortName,
      subtitle: room.subtitle
    });
    activeMapData = PTD.Dungeon.getRoomMapObject(room);
    activeSegments = PTD.Dungeon.getRoomSegments(room);
    PTD.Maps.preloadPropImages();
    PTD.Assets.getImage(bgUrl);
    if (!PTD.Assets.isImageReady(bgUrl)) {
      roomBgWaitUrl = bgUrl;
      PTD.Dungeon.state.waitingForRoomBg = true;
      PTD.Dungeon.state.fadeAlpha = Math.max(PTD.Dungeon.state.fadeAlpha || 0, 1);
    } else {
      if (roomBgWaitUrl === bgUrl) roomBgWaitUrl = null;
      PTD.Dungeon.state.waitingForRoomBg = false;
    }

    worldWidth = room.worldWidth;
    enemies.length = 0;
    shockwaves.length = 0;
    bossSpawned = false;
    stageClearTimer = 0;
    stageClearHandled = false;
    PTD.VFX.clearAll();
    clearKeys();

    player.x = enterSide === "right" ? worldWidth - 155 : 155;
    player.y = PTD.Renderer.GROUND_Y;
    player.vx = 0;
    player.vy = 0;
    player.facing = enterSide === "right" ? -1 : 1;
    player.onGround = true;
    player.currentPlatform = null;
    player.jumpsLeft = 2;
    player.state = "idle";
    player.currentMove = null;
    player.riposteReadyTimer = 0;
    player.riposteTargetId = null;
    player.riposteCtx = null;
    camX = Math.max(0, Math.min(worldWidth - LW, player.x - LW * 0.42));
    camY = 0;

    if (room.isCowardRoom) {
      dRun.clearedRooms.add(room.id);
    } else if (!dRun.clearedRooms.has(room.id)) {
      if (room.ambushWaves) {
        dRun.ambushTriggered = false;
        dRun.ambushWave = 0;
      } else if (room.spawns && room.spawns.length) {
        room.spawns.forEach((spItem) => {
          spawnEnemy(spItem.type, spItem.x, !!spItem.isElite, spItem.customName || null, null, spItem.y);
        });
      }
    }

    titleOverlay.classList.add("hidden");
    townOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    cowardOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    hudLayer.classList.remove("hidden");
    updateHudDom();
    const totalRooms = isPrologueRun ? PTD.Dungeon.PROLOGUE_ROOMS.length : PTD.Dungeon.CH1_ROOMS.length;
    showStageBanner(
      isPrologueRun ? `序章 · 图 ${room.num}/${totalRooms}` : `第一幕 · 房 ${room.num}/${totalRooms}`,
      room.title,
      room.subtitle
    );
  }

  function triggerDungeonPortal(targetIdx, fromSide) {
    const dRun = PTD.Dungeon.state;
    if (dRun.fadeTarget) return;
    dRun.fadeTarget = { roomIdx: targetIdx, enterSide: fromSide === "right" ? "left" : "right" };
  }

  // Bank unbanked runLoot into permanent Hope Town save (ONLY called on Room 7 Coward Escape or Boss Victory!)
  function bankRunLoot() {
    if (isPrologueRun) return { startLv: 1, endLv: 1, levelsGained: 0, bankedExp: 0, bankedGold: 0 };
    const s = PTD.RPG.getSave();
    const startLv = s.level;
    const expRes = runLoot.exp > 0 ? PTD.RPG.addExp(runLoot.exp) : { levelsGained: 0, newLevel: startLv, gained: 0 };
    const bankedGold = runLoot.gold > 0 ? PTD.RPG.addGold(runLoot.gold) : 0;
    ["r", "b", "y", "g"].forEach((k) => {
      if (runLoot[k] > 0) PTD.RPG.addCrystal(k, runLoot[k]);
    });
    s.totalKills = (s.totalKills || 0) + runKills;
    PTD.RPG.persist();
    return {
      startLv,
      endLv: s.level,
      levelsGained: expRes.levelsGained || 0,
      bankedExp: expRes.gained || 0,
      bankedGold
    };
  }

  function openCowardPrompt() {
    mode = "coward_prompt";
    clearKeys();
    document.getElementById("cowardLootSummary").innerHTML =
      `当前暂存战利品：<b>+${runLoot.exp} EXP</b> · <b>🪙 ${runLoot.gold} G</b> · ` +
      `<span style="color:#ff6b78">红${runLoot.r}</span> <span style="color:#66c2ff">蓝${runLoot.b}</span> ` +
      `<span style="color:#ffd859">黄${runLoot.y}</span> <span style="color:#4ee68a">绿${runLoot.g}</span>`;
    cowardOverlay.classList.remove("hidden");
  }

  function confirmCowardEscape() {
    cowardOverlay.classList.add("hidden");
    // Sweep any orbs still in flight before banking!
    if (PTD.VFX.state.orbs.length > 0) {
      for (const o of PTD.VFX.state.orbs) onOrbCollected(o.kind, o.amount || 1);
      PTD.VFX.state.orbs.length = 0;
    }
    const banked = bankRunLoot();
    PTD.Audio.playLevelUp();
    PTD.Dungeon.stopExpedition();
    openResult("escaped", banked);
  }

  function pressInteract() {
    if (mode !== "playing" || !PTD.Dungeon.state.active) return;
    const room = PTD.Dungeon.getRoom();
    const near = PTD.Dungeon.findNearbyInteractable(room, player.x, player.y, enemies.length);
    if (!near) return;

    if (near.kind === "portal") {
      triggerDungeonPortal(near.targetIdx, near.side);
      return;
    }
    if (near.kind === "coward_exit") {
      openCowardPrompt();
      return;
    }
  }

  function setAssetLoadProgress(settled, total) {
    const pct = total ? Math.min(100, Math.round((settled / total) * 100)) : 0;
    if (assetLoadFill) assetLoadFill.style.width = pct + "%";
    if (assetLoadPct) assetLoadPct.textContent = pct + "%";
    if (assetLoadHint) {
      assetLoadHint.textContent = pct >= 100
        ? "资源就绪，即将进入…"
        : "正在加载序章地图、角色与战斗资源…";
    }
  }

  function showAssetLoadOverlay(show) {
    if (!assetLoadOverlay) return;
    if (show) assetLoadOverlay.classList.remove("hidden");
    else assetLoadOverlay.classList.add("hidden");
  }

  function notifyParentReady() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "ashlamp-northgate-ready" }, "*");
      }
    } catch (e) {}
  }

  function notifyParentLoading() {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "ashlamp-northgate-loading" }, "*");
      }
    } catch (e) {}
  }

  // Tell the parent the demo is still alive while large images download,
  // so a slow connection is not mistaken for a stuck iframe and reloaded.
  notifyParentLoading();
  const parentLoadingBeat = setInterval(() => {
    if (assetsReady) {
      clearInterval(parentLoadingBeat);
      return;
    }
    notifyParentLoading();
  }, 4000);

  function beginAdventureNow() {
    PTD.Audio.unlock();
    PTD.Dungeon.stopExpedition();
    PTD.RPG.resetSave(false);
    launchPrologue();
  }

  // Entry 1: Fresh Adventure starting with Starburst Pendant Prologue!
  function startNewAdventure() {
    if (!assetsReady || !PTD.Assets.isPrologueReady()) {
      pendingStartAdventure = true;
      showAssetLoadOverlay(true);
      if (titleOverlay) titleOverlay.classList.add("hidden");
      ensurePrologueAssets().then(() => {
        if (pendingStartAdventure) {
          pendingStartAdventure = false;
          beginAdventureNow();
        }
      });
      return;
    }
    beginAdventureNow();
  }

  function launchPrologue() {
    if (!assetsReady || !PTD.Assets.isPrologueReady()) {
      pendingStartAdventure = true;
      showAssetLoadOverlay(true);
      ensurePrologueAssets().then(() => {
        if (pendingStartAdventure) {
          pendingStartAdventure = false;
          launchPrologue();
        }
      });
      return;
    }
    PTD.Audio.unlock();
    PTD.Dungeon.stopExpedition();
    PTD.Audio.playBgm("battle");
    isPrologueRun = true;
    runKills = 0;
    maxCombo = 0;
    comboCount = 0;
    comboTimer = 0;
    runElapsedSec = 0;
    runLoot = { exp: 0, gold: 0, r: 0, b: 0, y: 0, g: 0 };
    refreshCombatStats(true);
    PTD.Dungeon.startExpedition("prologue");
    showAssetLoadOverlay(false);
    loadDungeonRoom(0, "left");
    playDialogueThen(PTD.RPG.STORIES.prologue_intro, () => {
      mode = "playing";
      showStageBanner("序章 · 图 1/3", "金库火廊 · 星芒初解放", "王储星芒铜坠临时解放全技能！杀穿三幕追兵！");
    });
  }

  function ensurePrologueAssets() {
    return PTD.Assets.preloadPrologueCritical(setAssetLoadProgress).then((ok) => {
      assetsReady = !!ok && PTD.Assets.isPrologueReady();
      if (assetsReady) {
        setAssetLoadProgress(1, 1);
        notifyParentReady();
        // Deferred campaign / unused maps so they never starve prologue downloads.
        try { PTD.Assets.preloadRest(); } catch (e) {}
      }
      return assetsReady;
    });
  }

  // Entry 2: Enter Hope Town Hub (Continue Save or Skip Prologue)
  function openHopeTown(defaultTab) {
    PTD.Audio.unlock();
    PTD.Dungeon.stopExpedition();
    PTD.Audio.playBgm("town");
    clearKeys();
    mode = "town";
    titleOverlay.classList.add("hidden");
    hudLayer.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    cowardOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    townOverlay.classList.remove("hidden");
    PTD.Town.open(defaultTab || "campaign");
  }

  // Launch a Main Counterattack Stage from Hope Town!
  function startCampaignStage(idx) {
    stageIdx = Math.max(0, Math.min(PTD.Field.stages.length - 1, idx));
    const stDef = PTD.Field.stages[stageIdx];
    PTD.Audio.unlock();
    PTD.Audio.playBgm("battle");

    // Chapter 1 launches the Pure 12-Room Extraction Gauntlet (Room 7 Coward Exit, Death Loses All)!
    if (PTD.Dungeon.hasDungeon(stDef.id)) {
      isPrologueRun = false;
      runKills = 0;
      maxCombo = 0;
      comboCount = 0;
      comboTimer = 0;
      runElapsedSec = 0;
      runLoot = { exp: 0, gold: 0, r: 0, b: 0, y: 0, g: 0 };
      refreshCombatStats(true);
      PTD.Dungeon.startExpedition(stDef.id);
      loadDungeonRoom(0, "left");

      const introLines = PTD.RPG.STORIES.stage_intro[stDef.id];
      const s = PTD.RPG.getSave();
      if (!s.clearedStages.includes(stDef.id) && introLines) {
        playDialogueThen(introLines, () => { mode = "playing"; });
      } else {
        mode = "playing";
      }
      return;
    }

    PTD.Dungeon.stopExpedition();
    setupStageArena(stDef, false);

    const introLines = PTD.RPG.STORIES.stage_intro[stDef.id];
    const s = PTD.RPG.getSave();
    const isFirstTime = !s.clearedStages.includes(stDef.id);
    if (isFirstTime && introLines) {
      playDialogueThen(introLines, () => {
        mode = "playing";
        showStageBanner(stDef.chapter, stDef.name, stDef.subtitle);
      });
    } else {
      mode = "playing";
      showStageBanner(stDef.chapter, stDef.name, stDef.subtitle);
    }
  }

  function refreshTitleButtons() {
    const btnCont = document.getElementById("btnContinueGame");
    const btnSkip = document.getElementById("btnSkipToTown");
    const btnStart = document.getElementById("btnStartPrologue");
    const btnPauseTown = document.getElementById("btnBackTownPause");

    if (PROLOGUE_ONLY_RELEASE) {
      if (btnCont) btnCont.classList.add("hidden");
      if (btnSkip) btnSkip.classList.add("hidden");
      if (btnStart) btnStart.textContent = "⚔️ 开始序章试玩 · 金库火夜（三幕连战）";
      if (btnPauseTown) btnPauseTown.textContent = "🔄 重新挑战序章";
      return;
    }

    const has = PTD.RPG.hasSave();
    if (btnCont) {
      if (has) {
        const s = PTD.RPG.getSave();
        btnCont.classList.remove("hidden");
        btnCont.textContent = s.prologueDone
          ? `▶ 继续冒险 · Lv.${s.level}（希望镇 · ${s.gold}G）`
          : `▶ 继续旅途（从序章继续）`;
      } else {
        btnCont.classList.add("hidden");
      }
    }
  }

  function returnToTitle() {
    mode = "title";
    clearKeys();
    hudLayer.classList.add("hidden");
    townOverlay.classList.add("hidden");
    pauseOverlay.classList.add("hidden");
    cowardOverlay.classList.add("hidden");
    resultOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
    refreshTitleButtons();
    PTD.Audio.playBgm("title");
  }

  // outcome: 'prologue_clear' | 'victory' | 'escaped' | 'defeat'
  function openResult(outcome, bankedInfo) {
    mode = "result";
    clearKeys();
    const mins = Math.floor(runElapsedSec / 60);
    const secs = Math.floor(runElapsedSec % 60);
    const timeStr = `${mins}:${String(secs).padStart(2, "0")}`;
    const s = PTD.RPG.getSave();
    const lvChange =
      bankedInfo && bankedInfo.levelsGained > 0
        ? `（✨ 回城结算升级：Lv.${bankedInfo.startLv} → Lv.${bankedInfo.endLv}！）`
        : `（当前 Lv.${s.level}）`;

    if (outcome === "prologue_clear") {
      const rank = maxCombo >= 40 ? "SSS" : maxCombo >= 24 ? "SS" : maxCombo >= 12 ? "S" : "A";
      document.getElementById("resKicker").textContent = "PROLOGUE CLEAR // 序章试玩通关";
      document.getElementById("resTitle").textContent = "🔥 金库火夜突围成功！";
      document.getElementById("resSub").textContent =
        "恭喜击破「银面追杀队长」并杀向希望镇！感谢体验《赞美明天 · 希望镇》序章抢先版——正篇希望镇大本营、12 房搜打撤与 160 阶星芒成长盘正在持续打磨更新中，敬请期待！";
      document.getElementById("resRank").textContent = rank;
    } else if (outcome === "victory") {
      document.getElementById("resKicker").textContent = PTD.Dungeon.hasDungeon(activeStageDef.id)
        ? `${activeStageDef.chapter} · 12 房全破凯旋`
        : `${activeStageDef.chapter} · 关隘全破凯旋`;
      document.getElementById("resTitle").textContent = "斩将凯旋 · 奖励全额入袋！";
      document.getElementById("resSub").textContent =
        `成功击破关底主将！已安全带回 ${bankedInfo.bankedExp} EXP、${bankedInfo.bankedGold} 金币与四色结晶（红+${runLoot.r} 蓝+${runLoot.b} 黄+${runLoot.y} 绿+${runLoot.g}）${lvChange}`;
      document.getElementById("resRank").textContent = `Lv.${s.level}`;
    } else if (outcome === "escaped") {
      document.getElementById("resKicker").textContent = "ROOM 7 // 懦夫房成功撤离";
      document.getElementById("resTitle").textContent = "🏃 逃跑撤离 · 奖励全部带走！";
      document.getElementById("resSub").textContent =
        `你在 7 号懦夫房果断止损撤退！1~6 房攒下的 ${bankedInfo.bankedExp} EXP、${bankedInfo.bankedGold} 金币与四色结晶（红+${runLoot.r} 蓝+${runLoot.b} 黄+${runLoot.y} 绿+${runLoot.g}）已全部安全入袋${lvChange}`;
      document.getElementById("resRank").textContent = `Lv.${s.level}`;
    } else {
      // DEATH LOSES ALL UNBANKED LOOT!
      document.getElementById("resKicker").textContent = "DEFEATED // 死亡不给任何奖励";
      document.getElementById("resTitle").textContent = "💀 战死荒野 · 本局战利品全丢！";
      document.getElementById("resSub").textContent =
        `本局暂存的 ${runLoot.exp} EXP、${runLoot.gold} 金币与四色结晶（红${runLoot.r} 蓝${runLoot.b} 黄${runLoot.y} 绿${runLoot.g}）已全部遗失！下次记得在希望镇备足药水，或在 7 号懦夫房见好就收！`;
      document.getElementById("resRank").textContent = "全损";
    }

    document.getElementById("resKills").textContent = `${runKills} 敌`;
    document.getElementById("resCombo").textContent = `${maxCombo} HITS`;
    document.getElementById("resTime").textContent = timeStr;

    document.getElementById("btnRetryStage").style.display = "inline-flex";
    document.getElementById("btnRetryStage").textContent = outcome === "prologue_clear" ? "🔥 再打一把序章（刷高连击）" : "🔥 重战本幕";
    const embedded = !!(window.__NG_IS_EMBEDDED);
    const resultTownBtn = document.getElementById("btnResultToTown");
    if (embedded) {
      resultTownBtn.style.display = "inline-flex";
      resultTownBtn.textContent = "返回希望镇";
    } else {
      resultTownBtn.style.display = isPrologueRun || PROLOGUE_ONLY_RELEASE ? "none" : "inline-flex";
    }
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

  function useHpPotion() {
    if (mode !== "playing") return;
    if (player.hp >= player.maxHp) {
      PTD.VFX.spawnCallout(player.x, player.y - 165, "生命值已满", "#9ee4ff", 0.85);
      return;
    }
    const res = PTD.RPG.consumeHpPotion(isPrologueRun);
    if (!res.ok) {
      PTD.VFX.spawnCallout(player.x, player.y - 165, res.msg, "#ff9b70", 0.88);
      return;
    }
    player.hp = Math.min(player.maxHp, player.hp + res.heal);
    PTD.VFX.spawnRing(player.x, player.y - 84, 96, "#3ee67a", 4.5, true);
    PTD.VFX.spawnCallout(player.x, player.y - 172, `+${res.heal} HP (${res.item.name})`, "#52e088", 1.08);
    PTD.Audio.playOrbPickup(5);
    updateHudDom();
  }

  function useStPotion() {
    if (mode !== "playing") return;
    if (player.st >= player.maxSt) {
      PTD.VFX.spawnCallout(player.x, player.y - 165, "技力已满", "#9ee4ff", 0.85);
      return;
    }
    const res = PTD.RPG.consumeStPotion(isPrologueRun);
    if (!res.ok) {
      PTD.VFX.spawnCallout(player.x, player.y - 165, res.msg, "#ff9b70", 0.88);
      return;
    }
    player.st = Math.min(player.maxSt, player.st + res.stRestore);
    PTD.VFX.spawnRing(player.x, player.y - 84, 96, "#58b8ff", 4.5, true);
    PTD.VFX.spawnCallout(player.x, player.y - 172, `+${res.stRestore} ST`, "#78e6ff", 1.08);
    PTD.Audio.playOrbPickup(7);
    updateHudDom();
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

  function onJustGuardSuccess(attackerOrNull, clashX, clashY) {
    player.st = Math.min(player.maxSt, player.st + 40);
    player.guaranteedCrit = true;
    player.riposteReadyTimer = 2.1;

    const target = attackerOrNull || findRiposteTarget();
    player.riposteTargetId = target ? target.id : null;

    if (target && (target.isBoss || target.isElite)) {
      target.state = "staggered";
      target.comboRemain = 0;
      target.hoverLockY = null;
      target.animAlpha = 1;
      target.parryStaggerTimer = target.isBoss ? 2.1 : 1.85;
      target.hitFlashTimer = 0.22;
      target.vx = -target.facing * 240;
      PTD.VFX.spawnCallout(
        target.x,
        target.y - (target.isBoss ? 235 : 195),
        target.isBoss ? "弹反破防! 陷入僵直!" : "精英破霸体!",
        "#78e6ff",
        1.32
      );
    } else if (attackerOrNull && !attackerOrNull.isBoss && !attackerOrNull.isElite) {
      attackerOrNull.hoverLockY = null;
      attackerOrNull.animAlpha = 1;
      attackerOrNull.state = "hurt";
      attackerOrNull.stunTimer = 1.65;
      attackerOrNull.vx = -attackerOrNull.facing * 240;
      for (const other of enemies) {
        if (!other.isBoss && other.id !== attackerOrNull.id && Math.abs(other.x - clashX) < 130) {
          other.stunTimer = Math.max(other.stunTimer, 0.75);
          other.vx = (other.x >= player.x ? 1 : -1) * 160;
        }
      }
    }

    hitstopTimer = Math.max(hitstopTimer, 0.21);
    slowMoTimer = Math.max(slowMoTimer, 0.24);
    PTD.VFX.state.flashAlpha = 0.72;
    PTD.VFX.state.flashColor = "#fff6cf";
    triggerShake(6);
    triggerZoom(0.075);
    PTD.VFX.spawnRing(clashX, clashY, 152, "#ffe382", 6, true);
    PTD.VFX.spawnRing(clashX, clashY, 102, "#78e6ff", 4, false);
    PTD.VFX.spawnHitBurst(clashX, clashY, -player.facing, true, false, heroDef);
    PTD.VFX.spawnCallout(player.x, player.y - 172, "完美格挡!", "#ffe382", 1.24);
    PTD.Audio.playShield(true);
  }

  function startRiposteExecution() {
    const target = findRiposteTarget();
    if (!target) return false;

    if (target.isBoss || target.isElite) {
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
    slowMoTimer = 0;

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

  function applyRiposteStrike(centerX, radiusX, atkScale, isFinisher, hitDir) {
    const rawBurst = Math.round(combatStats.atk * atkScale * combatStats.riposteMult);
    let hitAny = false;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (Math.abs(e.x - centerX) <= radiusX) {
        hitAny = true;
        const res = applyDamageToEnemy(
          e,
          rawBurst,
          isFinisher ? 2.2 : 0.4,
          isFinisher ? 1.35 : 0.25,
          hitDir,
          true,
          e.x,
          e.y - (e.isBoss ? 118 : 84),
          false,
          true
        );
        if (res.killed) enemies.splice(i, 1);
      }
    }
    return hitAny;
  }

  function startMove(moveKey) {
    const mv = PLAYER_MOVES[moveKey];
    if (!mv) return;
    // Silky ASTLIBRA mid-combo turnaround: if holding left/right on new slash, immediately flip!
    if (keys["KeyA"] || keys["ArrowLeft"]) player.facing = -1;
    else if (keys["KeyD"] || keys["ArrowRight"]) player.facing = 1;

    const wasRunning = player.state === "run" || player.isRunning;
    player.state = "attack";
    player.currentMove = moveKey;
    player.stateFrame = 0;
    player.stateProgress = 0;
    player.comboQueued = false;
    player.atkBufferTimer = 0;
    player.hitTargets = new Set();

    if (moveKey === "slash1") player.vx = player.facing * (wasRunning ? 345 : 175);
    else if (moveKey === "slash2") player.vx = player.facing * 205;
    else if (moveKey === "slash3") player.vx = player.facing * 275;
    else if (moveKey === "upSlash") player.vx = player.facing * 100;
    else if (moveKey === "plunge") {
      player.plungeStartY = player.y;
      player.vy = Math.max(player.vy, 980);
      player.vx = player.facing * 110;
    }
  }

  function pressAttack() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;

    if (player.riposteReadyTimer > 0) {
      if (startRiposteExecution()) return;
    }

    if (!player.onGround) {
      if (keys["KeyS"] || keys["ArrowDown"]) {
        if (player.currentMove !== "plunge") startMove("plunge");
        return;
      }
      if (player.state !== "attack" || player.stateProgress > 0.44) startMove("airSlash");
      else player.atkBufferTimer = 0.13;
      return;
    }
    if ((keys["KeyW"] || keys["ArrowUp"]) && (player.state === "idle" || player.state === "walk" || player.state === "run" || player.state === "shield" || player.state === "dash")) {
      startMove("upSlash");
      return;
    }
    if (player.state === "idle" || player.state === "walk" || player.state === "run" || player.state === "shield") {
      startMove("slash1");
    } else if (player.state === "dash") {
      // Smooth dash-attack cancel right into slash1!
      if (player.stateFrame >= 4) startMove("slash1");
      else player.atkBufferTimer = 0.13;
    } else if (player.state === "attack") {
      if (player.currentMove === "slash1") {
        if (player.stateProgress > 0.46) startMove("slash2");
        else player.comboQueued = true;
      } else if (player.currentMove === "slash2") {
        if (player.stateProgress > 0.46) startMove("slash3");
        else player.comboQueued = true;
      } else if (player.currentMove === "slash3") {
        if (player.stateProgress > 0.56) startMove("slash1");
        else player.atkBufferTimer = 0.14;
      } else {
        player.atkBufferTimer = 0.13;
      }
    }
  }

  function pressJump() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;

    // S + Space on an elevated platform -> silky one-way drop-through!
    if ((keys["KeyS"] || keys["ArrowDown"]) && player.onGround && player.currentPlatform) {
      player.onGround = false;
      player.currentPlatform = null;
      player.dropThroughTimer = 0.22;
      player.coyoteTimer = 0;
      player.vy = 135;
      player.y += 6;
      player.state = "idle";
      player.currentMove = null;
      PTD.VFX.spawnDust(player.x, player.y, 0, 0.5);
      return;
    }

    const canGroundJump = player.onGround || player.coyoteTimer > 0;
    if (canGroundJump || player.jumpsLeft > 0) {
      const isDouble = !canGroundJump;
      player.onGround = false;
      player.currentPlatform = null;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.vy = isDouble ? -555 : -615;
      player.jumpsLeft = isDouble ? Math.max(0, player.jumpsLeft - 1) : 1;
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
    } else {
      player.jumpBufferTimer = 0.13;
    }
  }

  function pressDash() {
    if (mode !== "playing" || player.state === "skill" || player.state === "riposte") return;
    if (player.state === "dash" && player.stateFrame < 8) {
      player.dashBufferTimer = 0.12;
      return;
    }
    const dir = keys["KeyA"] || keys["ArrowLeft"] ? -1 : keys["KeyD"] || keys["ArrowRight"] ? 1 : player.facing;
    player.facing = dir;
    player.state = "dash";
    player.currentMove = null;
    player.stateFrame = 0;
    player.dashBufferTimer = 0;
    player.vx = dir * 700;
    player.vy = player.onGround ? 0 : -35;
    player.invulnTimer = 0.32;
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
    player.justGuardTimer = combatStats.justGuardWindow || 0.23;
  }

  function pressShieldUp() {
    player.shieldHeld = false;
    if (player.state === "shield") player.state = "idle";
  }

  function castSkill(skillKey) {
    if (mode !== "playing" || player.state === "riposte") return;
    const sk = heroDef.skills[skillKey];
    if (!sk) return;

    if (!combatStats.skillsUnlocked[skillKey]) {
      const unlockLv = skillKey === "skillSlash" ? 3 : skillKey === "skillVortex" ? 7 : 12;
      PTD.VFX.spawnCallout(player.x, player.y - 165, `需在希望镇星芒盘解锁 (Lv.${unlockLv})`, "#ff9b70", 0.88);
      return;
    }

    if (player.st < sk.cost) {
      PTD.VFX.spawnCallout(player.x, player.y - 165, `ST 不足（需 ${sk.cost}）`, "#ff9b70", 0.88);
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
      title: isPrologueRun ? `星芒借力 · ${sk.name}` : sk.name,
      subtitle: isPrologueRun ? "STARBURST PENDANT // 序章临时解放剑技" : sk.sub,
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

  function applyDamageToPlayer(rawDmg, knockDir, isHeavy) {
    const mitigated = Math.max(2, Math.round(rawDmg * (100 / (100 + combatStats.def))));
    player.hp = Math.max(0, player.hp - mitigated);
    player.invulnTimer = 0.6;
    player.hitFlashTimer = 0.16;
    player.vx = knockDir * 240;
    triggerShake(isHeavy ? 6.2 : 4.2);
    PTD.VFX.spawnDamageNumber(player.x, player.y - 134, mitigated, isHeavy, true);
    PTD.Audio.playHit("sword", isHeavy, 0);
    if (player.hp <= 0) {
      if (isPrologueRun) {
        // Never trap a player in Prologue — Starburst Pendant surges to keep them alive!
        player.hp = Math.round(player.maxHp * 0.45);
        player.invulnTimer = 1.4;
        PTD.VFX.spawnRing(player.x, player.y - 84, 155, "#ffd859", 5, true);
        PTD.VFX.spawnCallout(player.x, player.y - 180, "星芒铜坠护主！生命重燃！", "#ffd859", 1.25);
        return false;
      }
      openResult("defeat");
      return true;
    }
    return false;
  }

  function applyDamageToEnemy(e, baseDmg, knockXMult, launchYMult, dir, isSkill, hx, hy, silentSfx, forceRawCrit) {
    const isCrit = forceRawCrit || player.guaranteedCrit || Math.random() * 100 < combatStats.critChance;
    if (!forceRawCrit && player.guaranteedCrit) player.guaranteedCrit = false;

    const dmg = forceRawCrit
      ? Math.round(baseDmg * (0.96 + Math.random() * 0.08))
      : Math.max(1, Math.round(baseDmg * (isCrit ? combatStats.critMult : 1.0) * (0.93 + Math.random() * 0.16)));

    e.hp -= dmg;
    e.hitFlashTimer = 0.12;
    e.aggroed = true;

    if (!e.isBoss) {
      for (const other of enemies) {
        if (!other.aggroed && Math.abs(other.x - e.x) < 260) {
          other.aggroed = true;
          other.alertTimer = 0.45;
        }
      }
    }

    const enrageRatio = e.spec.faction === "assassin" ? 0.55 : 0.5;
    if (e.isBoss && !e.enraged && e.hp > 0 && e.hp <= e.maxHp * enrageRatio) {
      e.enraged = true;
      PTD.Audio.playBossWarning();
      PTD.VFX.spawnRing(e.x, e.y - 110, 190, e.spec.faction === "assassin" ? "#c585ff" : "#ff3b47", 6, true);
      PTD.VFX.spawnCallout(
        e.x,
        e.y - 230,
        e.spec.faction === "assassin" ? `⚡ ${e.name} · 银枭影域解放！` : `🔥 ${e.name} · 狂暴二阶段！`,
        e.spec.faction === "assassin" ? "#d49bff" : "#ff525c",
        1.45
      );
      triggerShake(5.5);
    }

    // Endgame Assassin Grounded Shadow-Evade Counter (fair 6s cooldown, never interrupts juggles/skills/riposte!)
    const triggerShadowEvade =
      !e.isBoss &&
      !e.isElite &&
      e.spec.faction === "assassin" &&
      e.spec.role !== "ranged" &&
      !isSkill &&
      !forceRawCrit &&
      e.hp > 0 &&
      e.hp < e.maxHp * 0.85 &&
      e.onGround &&
      e.stunTimer <= 0 &&
      (e.evadeCooldown || 0) <= 0;

    if (triggerShadowEvade) {
      e.evadeCooldown = 6.0;
      e.hoverLockY = null;
      e.animAlpha = 1;
      PTD.VFX.spawnShadowSmoke(e.x, e.y, e.spec.color, 12);
      PTD.VFX.spawnEnemyAfterimage(e, "#c585ff", 0.25);
      const stepDir = e.x >= player.x ? -1 : 1;
      const targetX = Math.max(WORLD_PAD + 44, Math.min(worldWidth - WORLD_PAD - 44, player.x + stepDir * 155));
      e.x = targetX;
      e.facing = player.x >= e.x ? 1 : -1;
      e.vx = 0;
      e.state = "idle";
      e.aiCooldown = 0.28;
      PTD.VFX.spawnShadowSmoke(e.x, e.y, "#c585ff", 10);
      PTD.VFX.spawnCallout(e.x, e.y - 165, "影遁闪身！", "#d49bff", 0.92);
      PTD.Audio.playShadowBlink(false);
    } else if (!e.isBoss && !e.isElite) {
      // Only regular mobs suffer hitstun & knockback; Bosses & Elites have FULL SUPER-ARMOR (霸体)!
      e.hoverLockY = null;
      e.animAlpha = 1;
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
      runKills += 1;
      const roomMult = PTD.Dungeon.state.active ? (PTD.Dungeon.getRoom().lootMult || 1.0) : 1.0;
      const mult = (e.isElite ? 1.85 : 1.0) * roomMult;
      const drops = e.spec.drops || { r: 1, b: 0, y: 0, g: 1 };
      const dropSpec = {
        r: Math.round((drops.r || 0) * mult),
        b: Math.round((drops.b || 0) * mult),
        y: Math.round((drops.y || 0) * mult),
        g: Math.round((drops.g || 0) * mult),
        gold: isPrologueRun ? 0 : Math.round((e.spec.gold || 0) * mult)
      };

      // STRICT EXTRACTION RULE: Accumulate EXP strictly into unbanked runLoot (NO mid-run level-up, NO free heal!)
      if (!isPrologueRun && e.spec.exp > 0) {
        runLoot.exp += Math.max(1, Math.round(e.spec.exp * mult));
      }

      PTD.VFX.spawnKillExplosion(e.x, e.y - 84, dropSpec, e.isBoss, heroDef.accent);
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
    const moveRawDmg = Math.round(combatStats.atk * mv.mult * (isSkill ? combatStats.skillMult : 1.0));
    let hitCount = 0;
    let anyCrit = false;
    let anyKill = false;

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.animAlpha !== undefined && e.animAlpha <= 0.12) continue;
      if (Math.abs(e.x - player.x) > 420) continue;
      if (!isSkill && player.hitTargets.has(e.id)) continue;
      if (boxesOverlap(pHit, toWorldBox(e, e.spec.hurt))) {
        if (!isSkill) player.hitTargets.add(e.id);
        hitCount++;
        const dir = e.x >= player.x ? 1 : -1;
        const res = applyDamageToEnemy(
          e,
          moveRawDmg,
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
    // Tall column hits enemies on elevated watchtowers & cliffs as well as the ground!
    const box = { x: sx - 78, y: sy - 350, w: 156, h: 360 };
    const skyDmg = Math.round(combatStats.atk * 1.68 * combatStats.skillMult);
    let hits = 0;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.animAlpha !== undefined && e.animAlpha <= 0.12) continue;
      if (Math.abs(e.x - sx) > 150) continue;
      if (boxesOverlap(box, toWorldBox(e, e.spec.hurt))) {
        hits++;
        const dir = e.x >= sx ? 1 : -1;
        const res = applyDamageToEnemy(e, skyDmg, 0.85, 0.9, dir, true, sx, e.y - 78, hits > 1, false);
        if (res.killed) enemies.splice(i, 1);
      }
    }
  }

  // Magnetized 4-Color Crystals & Gold pickup -> strictly UNBANKED runLoot until Room 7 Escape or Boss Clear!
  function onOrbCollected(kind, amount) {
    if (isPrologueRun) return;
    if (kind === "gold") {
      runLoot.gold += amount || 1;
    } else if (kind === "r" || kind === "b" || kind === "y" || kind === "g") {
      runLoot[kind] += amount || 1;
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

    const liveTarget = enemies.find((e) => e.id === rc.targetId);
    if (liveTarget) {
      rc.anchorX = liveTarget.x;
      rc.anchorY = liveTarget.y;
    }

    if (!rc.beat1Done && f >= 4) {
      rc.beat1Done = true;
      PTD.VFX.spawnRing(player.x + rc.dir * 16, player.y - 76, 72, "#fff4bd", 3.5, true);
    }

    if (f >= 14 && f <= 26) {
      const k = Math.min(1, (f - 14) / 10);
      const eased = 1 - Math.pow(1 - k, 3);
      player.x = rc.startX + (rc.passX - rc.startX) * eased;
      player.y += (rc.anchorY - player.y) * Math.min(1, effDt * 22);
      player.facing = rc.dir;
      player.afterimageTick += effDt;
      if (player.afterimageTick >= 0.024) {
        player.afterimageTick = 0;
        PTD.VFX.spawnAfterimage(player, heroDef);
      }

      if (!rc.beat2aDone && f >= 16) {
        rc.beat2aDone = true;
        const yLine = rc.anchorY - 96;
        PTD.VFX.spawnBeam(rc.startX - rc.dir * 60, yLine, rc.passX + rc.dir * 90, yLine - 14, "#ffd859", 18);
        PTD.VFX.spawnBeam(rc.anchorX - 140, yLine - 90, rc.anchorX + 140, yLine + 90, "#ff4757", 12);
        PTD.Audio.playSwing("sword");
        applyRiposteStrike((rc.startX + rc.passX) * 0.5, Math.abs(rc.passX - rc.startX) * 0.6 + 80, 3.8, false, rc.dir);
        triggerShake(4.5);
        hitstopTimer = 0.055;
      }
      if (!rc.beat2bDone && f >= 22) {
        rc.beat2bDone = true;
        const yLine = rc.anchorY - 102;
        PTD.VFX.spawnBeam(rc.anchorX + 140, yLine - 85, rc.anchorX - 140, yLine + 85, "#ffe382", 14);
        applyRiposteStrike(rc.anchorX, 165, 4.4, false, rc.dir);
        triggerShake(4.5);
      }
    }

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
        applyRiposteStrike(rc.anchorX, 185, 5.6, false, -rc.dir);
        hitstopTimer = 0.075;
        triggerShake(5.5);
      }
    }

    if (f >= 42) {
      player.vx *= 0.8;
      if (!rc.beat4Done && f >= 47) {
        rc.beat4Done = true;
        const bx = rc.anchorX;
        const by = rc.anchorY - 96;
        PTD.VFX.spawnBeam(bx - 210, by - 135, bx + 210, by + 135, "#ff3b47", 20);
        PTD.VFX.spawnBeam(bx + 210, by - 135, bx - 210, by + 135, "#ffd859", 20);
        PTD.VFX.spawnRing(bx, by, 235, "#ffd859", 7, true);
        PTD.VFX.spawnRing(bx, by, 165, "#ff4757", 5.5, false);
        PTD.VFX.triggerImpactFrames(3);
        applyRiposteStrike(bx, 220, 12.2, true, -rc.dir);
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

    player.st = Math.min(player.maxSt, player.st + (combatStats.stRegen || 2.6) * effDt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - effDt);
    if (player.hitFlashTimer > 0) player.hitFlashTimer = Math.max(0, player.hitFlashTimer - effDt);
    if (player.justGuardTimer > 0) player.justGuardTimer = Math.max(0, player.justGuardTimer - effDt);
    if (player.doubleJumpSpin > 0) player.doubleJumpSpin = Math.max(0, player.doubleJumpSpin - effDt);
    if (player.landSquashTimer > 0) player.landSquashTimer = Math.max(0, player.landSquashTimer - effDt);
    if (player.coyoteTimer > 0) player.coyoteTimer = Math.max(0, player.coyoteTimer - effDt);
    if (player.dropThroughTimer > 0) player.dropThroughTimer = Math.max(0, player.dropThroughTimer - effDt);
    if (player.jumpBufferTimer > 0) player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
    if (player.atkBufferTimer > 0) player.atkBufferTimer = Math.max(0, player.atkBufferTimer - dt);
    if (player.dashBufferTimer > 0) player.dashBufferTimer = Math.max(0, player.dashBufferTimer - dt);
    if (player.riposteReadyTimer > 0) {
      player.riposteReadyTimer = Math.max(0, player.riposteReadyTimer - dt);
      if (player.riposteReadyTimer <= 0) player.riposteTargetId = null;
    }

    const markedTarget = player.riposteReadyTimer > 0 ? findRiposteTarget() : null;
    for (const e of enemies) e.riposteMarked = markedTarget && e.id === markedTarget.id;

    // --- PLAYER STATE MACHINE (ASTLIBRA-Level Silky Locomotion & Input Buffering!) ---
    if (player.state === "riposte") {
      stepRiposteExecution(effDt);
    } else if (player.state === "idle" || player.state === "walk" || player.state === "run") {
      if (player.dashBufferTimer > 0) {
        pressDash();
      } else if (player.atkBufferTimer > 0 || keys["KeyJ"]) {
        pressAttack();
      } else {
        let mv = 0;
        if (keys["KeyA"] || keys["ArrowLeft"]) mv -= 1;
        if (keys["KeyD"] || keys["ArrowRight"]) mv += 1;
        if (mv !== 0) {
          if (mv !== player.facing) {
            if (player.onGround && Math.abs(player.vx) > 360) {
              PTD.VFX.spawnDust(player.x, player.y, player.facing, 0.75);
            }
            player.runHoldTimer = 0;
            player.isRunning = false;
          }
          player.facing = mv;
          player.runHoldTimer += effDt;
          if (player.runHoldTimer >= 0.16) player.isRunning = true;

          // Smooth ASTLIBRA sprint ramp (395 -> 590 over 0.16s, zero harsh speed snap!)
          const ramp = Math.min(1, player.runHoldTimer / 0.16);
          const targetSpd = player.isRunning ? 590 : 380 + ramp * 120;
          if (player.onGround) {
            player.vx += (mv * targetSpd - player.vx) * Math.min(1, effDt * 22);
            player.state = player.isRunning ? "run" : "walk";
            player.walkDustTick += effDt;
            const dustInterval = player.isRunning ? 0.095 : 0.24;
            if (player.walkDustTick >= dustInterval) {
              player.walkDustTick = 0;
              PTD.VFX.spawnDust(player.x - mv * 16, player.y, -mv, player.isRunning ? 0.65 : 0.28);
            }
            if (player.isRunning) {
              player.afterimageTick += effDt;
              if (player.afterimageTick >= 0.105) {
                player.afterimageTick = 0;
                PTD.VFX.spawnAfterimage(player, heroDef);
              }
            }
          } else {
            player.vx += (mv * targetSpd - player.vx) * Math.min(1, effDt * 11);
          }
        } else {
          player.runHoldTimer = 0;
          player.isRunning = false;
          const damp = player.onGround ? Math.pow(0.0005, effDt) : Math.pow(0.18, effDt);
          player.vx *= damp;
          if (Math.abs(player.vx) < 12) player.vx = 0;
          if (player.onGround) player.state = Math.abs(player.vx) > 45 ? "walk" : "idle";
        }
      }
    } else if (player.state === "shield") {
      player.vx *= 0.78;
      if (!player.shieldHeld) player.state = "idle";
    } else if (player.state === "dash") {
      player.stateFrame += effDt * 60;
      player.afterimageTick += effDt;
      if (player.afterimageTick >= 0.028) {
        player.afterimageTick = 0;
        PTD.VFX.spawnAfterimage(player, heroDef);
      }
      player.vx *= 0.91;
      if (player.atkBufferTimer > 0 && player.stateFrame >= 5) {
        pressAttack();
      } else if (player.stateFrame >= 11) {
        player.state = "idle";
        player.vx *= 0.55;
      }
    } else if (player.state === "hurt") {
      player.stateFrame += effDt * 60;
      player.vx *= 0.85;
      if (player.stateFrame >= 12) player.state = "idle";
    } else if (player.state === "attack") {
      const mv = PLAYER_MOVES[player.currentMove];
      const prevF = player.stateFrame;
      player.stateFrame += effDt * 60 * heroDef.atkSpeed;
      const total = mv.startupF + mv.activeF + mv.recoveryF;
      player.stateProgress = Math.min(1, player.stateFrame / total);

      if (!player.onGround && player.currentMove === "airSlash") {
        let airMv = 0;
        if (keys["KeyA"] || keys["ArrowLeft"]) airMv -= 1;
        if (keys["KeyD"] || keys["ArrowRight"]) airMv += 1;
        if (airMv !== 0) {
          const airSpd = player.isRunning ? 520 : 380;
          player.vx += (airMv * airSpd - player.vx) * Math.min(1, effDt * 9);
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

      // Snappy ASTLIBRA combo early-cancel flow right after active frames!
      const inRecovery = player.stateFrame >= mv.startupF + mv.activeF + 1;
      if (player.currentMove === "plunge" && player.onGround) {
        const dropHeight = Math.max(0, player.y - (player.plungeStartY || player.y));
        const isHighPlunge = dropHeight >= 110;
        PTD.VFX.spawnRing(player.x, player.y - 8, isHighPlunge ? 168 : 112, isHighPlunge ? "#ffd859" : heroDef.skillCol, isHighPlunge ? 6 : 5, true);
        PTD.VFX.spawnDust(player.x, player.y, 0, isHighPlunge ? 2.0 : 1.5);
        if (isHighPlunge) {
          // High-altitude plunge shockwave hits nearby enemies for bonus elevation payoff!
          const bonusDmg = Math.round(combatStats.atk * 1.45);
          for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            if (Math.abs(en.x - player.x) <= 155 && Math.abs(en.y - player.y) <= 90) {
              const dir = en.x >= player.x ? 1 : -1;
              const res = applyDamageToEnemy(en, bonusDmg, 1.5, 1.0, dir, false, en.x, en.y - 68, i > 0, false);
              if (res.killed) enemies.splice(i, 1);
            }
          }
          PTD.VFX.spawnCallout(player.x, player.y - 165, "高空流星破!", "#ffd859", 1.18);
          triggerShake(4.8);
        } else {
          triggerShake(3.0);
        }
        player.state = "idle";
        player.currentMove = null;
      } else if (inRecovery && (player.comboQueued || keys["KeyJ"]) && player.currentMove === "slash1") {
        startMove("slash2");
      } else if (inRecovery && (player.comboQueued || keys["KeyJ"]) && player.currentMove === "slash2") {
        startMove("slash3");
      } else if (player.stateFrame >= total) {
        if ((player.atkBufferTimer > 0 || keys["KeyJ"]) && player.currentMove === "slash3") startMove("slash1");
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

    const stageSegs = activeSegments;
    if (!player.onGround) player.vy += GRAVITY * effDt;
    if (player.state !== "riposte" || player.stateFrame > 26) {
      const oldX = player.x;
      player.x = Math.max(WORLD_PAD, Math.min(worldWidth - WORLD_PAD, player.x + player.vx * effDt));
      const movedX = Math.abs(player.x - oldX);
      if (player.state === "run" && player.onGround) player.runPhase = (player.runPhase + movedX / 34) % 6;
      else if (player.state === "walk" && player.onGround) player.walkPhase = (player.walkPhase + movedX / 18) % 16;
    }

    const prevPlayerY = player.y;
    if (player.state !== "riposte" || player.stateFrame > 26) {
      player.y += player.vy * effDt;
    }
    const landRes = resolvePlatformLanding(player, prevPlayerY, stageSegs, player.dropThroughTimer > 0);
    if (landRes.walkedOff) {
      player.coyoteTimer = 0.11;
    } else if (landRes.landed) {
      player.onGround = true;
      player.vy = 0;
      player.jumpsLeft = 2;
      player.doubleJumpSpin = 0;
      player.landSquashTimer = 0.11;
      PTD.VFX.spawnDust(player.x, player.y, 0, 0.65);
      if (player.state === "attack" && player.currentMove === "airSlash") {
        player.state = "idle";
        player.currentMove = null;
      }
      // Consume buffered jump seamlessly on landing!
      if (player.jumpBufferTimer > 0) {
        pressJump();
      }
    }

    // Silky horizontal + vertical camera tracking!
    const targetCamX = Math.max(0, Math.min(worldWidth - LW, player.x - LW * 0.42 + player.facing * 72));
    camX += (targetCamX - camX) * Math.min(1, effDt * 8.5);
    const targetCamY = Math.max(-76, Math.min(0, (player.y - 365) * 0.48));
    camY += (targetCamY - camY) * Math.min(1, effDt * 6.5);

    // --- PROJECTILES / SHOCKWAVES UPDATE (supports elevated angled arrows/kunai!) ---
    const pHurtWorld = toWorldBox(player, { x: -24, y: -136, w: 48, h: 136 });
    const pShieldWorld = toWorldBox(player, { x: -16, y: -144, w: 84, h: 140 });
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const w = shockwaves[i];
      if (w.delay > 0) {
        w.delay = Math.max(0, w.delay - effDt);
        continue;
      }
      w.life -= effDt;
      w.x += w.dir * w.speed * effDt;
      if (w.vy) w.y += w.vy * effDt;
      if (w.shape === "bolt" && w.y >= PTD.Renderer.GROUND_Y - 2) {
        if (w.vy > 180) {
          PTD.VFX.spawnRing(w.x, PTD.Renderer.GROUND_Y - 6, 46, w.color || "#d49bff", 3, true);
          PTD.VFX.spawnDust(w.x, PTD.Renderer.GROUND_Y, 0, 0.55);
        }
        shockwaves.splice(i, 1);
        continue;
      }
      if (w.life <= 0 || w.x < 0 || w.x > worldWidth) {
        shockwaves.splice(i, 1);
        continue;
      }
      const wBox = PTD.Field.hazardBox(w, PTD.Renderer.GROUND_Y);
      if (player.state === "shield" && boxesOverlap(wBox, pShieldWorld)) {
        const isJust = player.justGuardTimer > 0;
        const clashY = w.shape === "bolt" ? w.y : PTD.Renderer.GROUND_Y - 56;
        if (isJust) {
          const bossOwner = enemies.find((en) => en.id === w.owner) || null;
          onJustGuardSuccess(bossOwner, w.x, clashY);
        } else {
          player.st = Math.min(player.maxSt, player.st + 8);
          player.vx = w.dir * 160;
          PTD.VFX.spawnRing(w.x, clashY, 58, "#8ce0ff", 3, false);
          PTD.VFX.spawnCallout(player.x, player.y - 155, "光盾格挡", "#9ee4ff", 0.9);
          PTD.Audio.playShield(false);
        }
        shockwaves.splice(i, 1);
        continue;
      }
      if (player.invulnTimer <= 0 && boxesOverlap(wBox, pHurtWorld)) {
        shockwaves.splice(i, 1);
        if (applyDamageToPlayer(w.dmg, w.dir, false)) return;
      }
    }

    // --- DUNGEON ROOM TRANSITION FADE ---
    if (PTD.Dungeon.state.active) {
      const dRun = PTD.Dungeon.state;
      if (dRun.fadeTarget) {
        dRun.fadeAlpha = Math.min(1, dRun.fadeAlpha + dt * 4.4);
        if (dRun.fadeAlpha >= 0.99) {
          const t = dRun.fadeTarget;
          dRun.fadeTarget = null;
          loadDungeonRoom(t.roomIdx, t.enterSide);
          dRun.fadeAlpha = 1;
          // Hold the black cover until this room's background is decoded.
          roomBgWaitUrl = activeStageDef && activeStageDef.bg ? activeStageDef.bg : null;
          if (roomBgWaitUrl && !PTD.Assets.isImageReady(roomBgWaitUrl)) {
            dRun.waitingForRoomBg = true;
            PTD.Assets.getImage(roomBgWaitUrl);
          } else {
            dRun.waitingForRoomBg = false;
            roomBgWaitUrl = null;
          }
        }
        return;
      } else if (dRun.waitingForRoomBg) {
        dRun.fadeAlpha = 1;
        if (roomBgWaitUrl && PTD.Assets.isImageReady(roomBgWaitUrl)) {
          dRun.waitingForRoomBg = false;
          roomBgWaitUrl = null;
        } else if (roomBgWaitUrl) {
          PTD.Assets.getImage(roomBgWaitUrl);
        } else {
          dRun.waitingForRoomBg = false;
        }
        return;
      } else if (dRun.fadeAlpha > 0) {
        dRun.fadeAlpha = Math.max(0, dRun.fadeAlpha - dt * 3.8);
      }
    }

    // --- BOSS ENCOUNTER TRIGGER + PRE-BOSS STORY FACE-OFF ---
    const curDungeonRoom = PTD.Dungeon.state.active ? PTD.Dungeon.getRoom() : null;
    const bossTriggerReady = curDungeonRoom
      ? curDungeonRoom.isBossRoom && player.x >= 420
      : player.x >= worldWidth - 820;

    if (!bossSpawned && bossTriggerReady) {
      const boss = activeStageDef.boss;
      const bx = curDungeonRoom && curDungeonRoom.bossX ? curDungeonRoom.bossX : worldWidth - 235;
      spawnEnemy(boss.type, bx);
      bossSpawned = true;
      PTD.Audio.playBossWarning();
      const faceoff = PTD.RPG.STORIES.boss_faceoff[boss.type];
      const launchBossCutin = () => {
        mode = "playing";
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
      };
      if (faceoff) {
        playDialogueThen(faceoff, launchBossCutin);
        return;
      } else {
        launchBossCutin();
      }
    }

    // --- DUNGEON AMBUSH ARENA & ROOM CLEAR CHECK ---
    if (curDungeonRoom) {
      const dRun = PTD.Dungeon.state;
      if (curDungeonRoom.ambushWaves && !dRun.clearedRooms.has(curDungeonRoom.id)) {
        if (!dRun.ambushTriggered && player.x >= 680) {
          dRun.ambushTriggered = true;
          dRun.ambushWave = 1;
          PTD.Audio.playBossWarning();
          PTD.VFX.spawnCallout(player.x, player.y - 200, `⚠️ 锁门伏击！（第 1 / ${curDungeonRoom.ambushWaves.length} 波）`, "#ff7a45", 1.28);
          curDungeonRoom.ambushWaves[0].forEach((sp) => spawnEnemy(sp.type, sp.x, !!sp.isElite, sp.customName || null, null, sp.y));
        } else if (dRun.ambushTriggered && enemies.length === 0) {
          if (dRun.ambushWave < curDungeonRoom.ambushWaves.length) {
            const nextW = curDungeonRoom.ambushWaves[dRun.ambushWave];
            dRun.ambushWave += 1;
            PTD.Audio.playBossWarning();
            PTD.VFX.spawnCallout(
              player.x,
              player.y - 205,
              `⚠️ ${isPrologueRun ? "银面死士增援" : "山贼增援"}！（第 ${dRun.ambushWave} / ${curDungeonRoom.ambushWaves.length} 波）`,
              isPrologueRun ? "#d49bff" : "#ff9b54",
              1.28
            );
            nextW.forEach((sp) => spawnEnemy(sp.type, sp.x, !!sp.isElite, sp.customName || null, null, sp.y));
          } else {
            dRun.clearedRooms.add(curDungeonRoom.id);
            PTD.Audio.playOrbPickup(8);
            PTD.VFX.spawnCallout(player.x, player.y - 195, "✓ 伏击清空！前方通道已解封 →", "#52e088", 1.22);
          }
        }
      } else if (!curDungeonRoom.isBossRoom && !curDungeonRoom.isCowardRoom && !dRun.clearedRooms.has(curDungeonRoom.id) && enemies.length === 0) {
        dRun.clearedRooms.add(curDungeonRoom.id);
        PTD.Audio.playOrbPickup(8);
        PTD.VFX.spawnCallout(player.x, player.y - 185, "✓ 区域清空！前方金色通道已开启 →", "#52e088", 1.15);
      }

      if (PTD.Dungeon.canUsePortals(curDungeonRoom, enemies.length)) {
        const pushingRight = keys["KeyD"] || keys["ArrowRight"] || player.vx > 80 || (player.state === "dash" && player.facing > 0);
        const pushingLeft = keys["KeyA"] || keys["ArrowLeft"] || player.vx < -80 || (player.state === "dash" && player.facing < 0);
        if (curDungeonRoom.rightRoom && player.x >= worldWidth - 94 && pushingRight) {
          const dest = PTD.Dungeon.getRoomById(curDungeonRoom.rightRoom);
          triggerDungeonPortal(dest.idx, "right");
        } else if (curDungeonRoom.leftRoom && player.x <= 94 && pushingLeft) {
          const dest = PTD.Dungeon.getRoomById(curDungeonRoom.leftRoom);
          triggerDungeonPortal(dest.idx, "left");
        }
      }
    }

    // --- ENEMIES UPDATE ---
    let activeAttackers = 0;
    for (const en of enemies) {
      if (en.state === "attack") activeAttackers++;
    }

    const runEnemyMeleeHit = (e, hitMult, forceHeavy) => {
      const sp = e.spec;
      const eHit = toWorldBox(e, sp.hit);
      if (player.state === "shield" && boxesOverlap(eHit, pShieldWorld)) {
        e.moveHitDone = true;
        const isJust = player.justGuardTimer > 0;
        if (isJust) {
          onJustGuardSuccess(e, player.x + player.facing * 28, player.y - 84);
        } else {
          const heavy = forceHeavy || e.isHeavyAttack;
          const rawChip = heavy ? Math.round(sp.dmg * 0.18) : 0;
          const chip = rawChip > 0 ? Math.max(1, Math.round(rawChip * (100 / (100 + combatStats.def)))) : 0;
          if (chip > 0) player.hp = Math.max(1, player.hp - chip);
          player.st = Math.min(player.maxSt, player.st + 8);
          player.vx = -player.facing * (e.isBoss ? 185 : 135);
          hitstopTimer = Math.max(hitstopTimer, 0.04);
          triggerShake(3.0);
          PTD.VFX.spawnRing(player.x + player.facing * 24, player.y - 82, 58, "#8ce0ff", 3, false);
          PTD.VFX.spawnCallout(player.x, player.y - 155, chip > 0 ? `光盾硬防 (-${chip})` : "光盾格挡", "#9ee4ff", 0.92);
          PTD.Audio.playShield(false);
        }
        return false;
      } else if (player.invulnTimer <= 0 && boxesOverlap(eHit, pHurtWorld)) {
        e.moveHitDone = true;
        const heavy = forceHeavy || e.isHeavyAttack || e.attackKind === "lunge";
        const baseHitDmg = Math.round((heavy ? sp.heavyDmg : sp.dmg) * (hitMult || 1));
        const rawDmg = e.isElite ? Math.round(baseHitDmg * 1.2) : baseHitDmg;
        return applyDamageToPlayer(rawDmg, e.facing, heavy);
      }
      return false;
    };

    for (const e of enemies) {
      if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - effDt);
      if (e.alertTimer > 0) e.alertTimer = Math.max(0, e.alertTimer - effDt);
      if (e.backstepCooldown > 0) e.backstepCooldown = Math.max(0, e.backstepCooldown - effDt);
      if (e.blinkCooldown > 0) e.blinkCooldown = Math.max(0, e.blinkCooldown - effDt);
      if (e.evadeCooldown > 0) e.evadeCooldown = Math.max(0, e.evadeCooldown - effDt);
      if (e.eliteCooldown > 0) e.eliteCooldown = Math.max(0, e.eliteCooldown - effDt);

      const dx = player.x - e.x;
      const dist = Math.abs(dx);

      if (!e.aggroed && dist < 560) {
        e.aggroed = true;
        e.alertTimer = 0.55;
      }

      if ((e.isBoss || e.isElite) && e.parryStaggerTimer > 0) {
        e.parryStaggerTimer = Math.max(0, e.parryStaggerTimer - effDt);
        e.hoverLockY = null;
        e.animAlpha = 1;
        e.vx *= 0.85;
        e.state = "staggered";
        if (e.parryStaggerTimer <= 0) {
          e.state = "idle";
          e.aiCooldown = 0.45;
        }
      } else if (!e.isBoss && !e.isElite && e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - effDt);
        e.hoverLockY = null;
        e.animAlpha = 1;
        e.vx *= e.onGround ? 0.84 : 0.95;
      } else if (e.state === "attack") {
        const sp = e.spec;
        const ak = e.attackKind;
        const tempo = e.enraged ? 1.22 : 1.0;
        const prevF = e.stateFrame;
        e.stateFrame += effDt * 60 * tempo;

        // ==================== ELITE SUPER-ARMOR MINI-SKILLS ====================
        if (ak === "elite_cleave") {
          // Heavy Axe / Heavy Shield Elite: Overhead Wind-up -> Fiery Ground Slam + Rolling Shockwave!
          const startupF = 30;
          const activeF = 10;
          const total = 58;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          e.isHeavyAttack = true;
          e.vx *= 0.84;
          if (!e.telegraphDrawn && e.stateFrame >= 4) {
            e.telegraphDrawn = true;
            PTD.VFX.spawnRing(e.x + e.facing * 26, e.y - 110, 74, "#ff6b3d", 4, true);
            PTD.VFX.spawnTelegraphLine(e.x, e.y - 18, e.x + e.facing * 360, e.y - 18, "#ff6b3d", 0.46, 3.6);
          }
          if (prevF < startupF && e.stateFrame >= startupF) {
            e.vx = e.facing * 260;
            PTD.Audio.playEnemyAttack("shockwave", sp.spriteId, true);
            PTD.VFX.spawnSlash(e.x + e.facing * 36, e.y - 96, e.facing, "enemy", heroDef, "#ff5c38");
            PTD.VFX.spawnRing(e.x + e.facing * 52, PTD.Renderer.GROUND_Y - 12, 132, "#ff6b3d", 5.5, true);
            PTD.VFX.spawnDust(e.x + e.facing * 40, PTD.Renderer.GROUND_Y, e.facing, 1.5);
            triggerShake(4.2);
            shockwaves.push({
              owner: e.id,
              x: e.x + e.facing * 58,
              dir: e.facing,
              speed: 500,
              dmg: Math.round(sp.heavyDmg * 0.95),
              color: sp.waveCol || "#ff5c38",
              life: 1.2
            });
          }
          if (!e.moveHitDone && e.stateFrame >= startupF && e.stateFrame <= startupF + activeF) {
            if (runEnemyMeleeHit(e, 1.1, true)) return;
          }
          if (e.stateFrame >= total) {
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = 0.62 + Math.random() * 0.35;
          }
        } else if (ak === "elite_flurry") {
          // Agile Blade / Cavalry Elite: Rapid 2-Beat Advancing Dash Combo with Crimson "危" Finisher!
          const beat1F = 20;
          const beat2F = 38;
          const total = 62;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          e.isHeavyAttack = e.stateFrame >= beat1F + 8;

          if (e.stateFrame >= beat1F && e.stateFrame < beat1F + 9) {
            e.vx = e.facing * 480;
            e.afterimageTick += effDt;
            if (e.afterimageTick >= 0.032) {
              e.afterimageTick = 0;
              PTD.VFX.spawnEnemyAfterimage(e, "#ffb84d", 0.2);
            }
          } else if (e.stateFrame >= beat2F && e.stateFrame < beat2F + 12) {
            e.vx = e.facing * 680;
            e.afterimageTick += effDt;
            if (e.afterimageTick >= 0.028) {
              e.afterimageTick = 0;
              PTD.VFX.spawnEnemyAfterimage(e, "#ff4d5a", 0.22);
            }
          } else {
            e.vx *= 0.85;
          }

          if (prevF < beat1F && e.stateFrame >= beat1F) {
            PTD.Audio.playEnemyAttack("normal", sp.spriteId, false);
            PTD.VFX.spawnSlash(e.x + e.facing * 32, e.y - 92, e.facing, "enemy", heroDef, "#ff9e42");
          }
          if (!e.moveHitDone && e.stateFrame >= beat1F && e.stateFrame <= beat1F + 8) {
            if (runEnemyMeleeHit(e, 0.85, false)) return;
          }
          if (prevF < beat2F && e.stateFrame >= beat2F) {
            e.moveHitDone = false;
            e.facing = dx >= 0 ? 1 : -1;
            PTD.Audio.playEnemyAttack("lunge", sp.spriteId, true);
            PTD.VFX.spawnSlash(e.x + e.facing * 38, e.y - 96, e.facing, "enemy", heroDef, "#ff4757");
            PTD.VFX.spawnBeam(e.x, e.y - 96, e.x + e.facing * 175, e.y - 96, "#ff6b4a", 13);
            PTD.VFX.spawnDust(e.x, e.y, -e.facing, 1.2);
          }
          if (!e.moveHitDone && e.stateFrame >= beat2F && e.stateFrame <= beat2F + 11) {
            if (runEnemyMeleeHit(e, 1.08, true)) return;
          }
          if (e.stateFrame >= total) {
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = 0.6 + Math.random() * 0.35;
          }
        } else if (ak === "elite_fan") {
          // Ranged Sniper Elite: Triple Laser Sightline -> High-Speed 3-Way Volley + Evasive Hop!
          const startupF = 28;
          const total = 50;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          e.vx *= 0.84;
          if (!e.telegraphDrawn && e.stateFrame >= 3) {
            e.telegraphDrawn = true;
            const ox = e.x + e.facing * 36;
            const oy = e.y - 96;
            [-64, 0, 64].forEach((off) => PTD.VFX.spawnTelegraphLine(ox, oy, player.x + e.facing * 50, player.y - 84 + off, "#ff9f43", 0.44, 2.6));
          }
          if (prevF < startupF && e.stateFrame >= startupF) {
            PTD.Field.release(e, player, shockwaves, worldWidth);
            PTD.Audio.playKunaiFan();
            PTD.VFX.spawnRing(e.x + e.facing * 42, e.y - 98, 56, "#ffb84d", 3.5, true);
            if (!e.currentPlatform) e.vx = -e.facing * 240;
          }
          if (e.stateFrame >= total) {
            e.state = "idle";
            e.attackKind = "normal";
            e.aiCooldown = 0.72 + Math.random() * 0.35;
          }
        } else if (ak === "backstep_mine") {
          const total = 44;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          if (prevF < 2 && e.stateFrame >= 2) {
            // Drop pulsing Shadow Rupture Mine at old spot + acrobatic backward flip!
            PTD.VFX.spawnShadowMine(e.x, e.y, Math.round(sp.dmg * 1.25), e.id, "#c878ff", 0.95);
            PTD.VFX.spawnShadowSmoke(e.x, e.y, "#c878ff", 12);
            PTD.Audio.playShadowBlink(false);
            e.vx = -e.facing * 430;
            e.vy = -385;
            e.onGround = false;
            e.currentPlatform = null;
          }
          e.afterimageTick += effDt;
          if (e.stateFrame < 32 && e.afterimageTick >= 0.045) {
            e.afterimageTick = 0;
            PTD.VFX.spawnEnemyAfterimage(e, "#b77dff", 0.22);
          }
          if (e.onGround && e.stateFrame > 12) e.vx *= 0.8;
          if (e.stateFrame >= total) {
            e.state = "idle";
            e.attackKind = "normal";
            e.aiCooldown = 0.55;
          }
        } else if (ak === "shadow_volley" || ak === "snipe_bolt") {
          const total = sp.startupF + sp.activeF + sp.recF;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          e.vx *= 0.84;
          // Draw crisp converging glowing violet laser sightlines during wind-up!
          if (!e.telegraphDrawn && e.stateFrame >= 3) {
            e.telegraphDrawn = true;
            const ox = e.x + e.facing * 36;
            const oy = e.y - 96;
            const tx = player.x;
            const ty = player.y - 84;
            if (ak === "shadow_volley") {
              [-66, 0, 66].forEach((off) => PTD.VFX.spawnTelegraphLine(ox, oy, tx + e.facing * 40, ty + off, "#c88aff", 0.42, 2.4));
            } else {
              PTD.VFX.spawnTelegraphLine(ox, oy, tx + e.facing * 80, ty, "#ff5ca8", 0.42, 3.2);
            }
          }
          if (prevF < sp.startupF && e.stateFrame >= sp.startupF) {
            PTD.Field.release(e, player, shockwaves, worldWidth);
            if (ak === "shadow_volley") PTD.Audio.playKunaiFan();
            else PTD.Audio.playEnemyAttack("bolt", sp.spriteId, true);
            PTD.VFX.spawnRing(e.x + e.facing * 42, e.y - 98, 52, ak === "snipe_bolt" ? "#ff5ca8" : "#c88aff", 3.5, true);
          }
          if (e.stateFrame >= total) {
            e.state = "idle";
            e.attackKind = "normal";
            e.aiCooldown = 0.65 + Math.random() * 0.4;
          }
        } else if (ak === "shadow_blink" || ak === "blink_crescent") {
          const isBossMove = ak === "blink_crescent";
          const total = isBossMove ? 74 : 66;
          const vanishF = 14;
          const appearF = 24;
          const strikeF = isBossMove ? 50 : 45;
          e.stateProgress = Math.min(1, e.stateFrame / total);

          if (e.stateFrame < vanishF) {
            e.vx *= 0.82;
            e.animAlpha = Math.max(0.05, 1 - e.stateFrame / vanishF);
          } else if (prevF < vanishF && e.stateFrame >= vanishF) {
            e.animAlpha = 0;
            e.vx = 0;
            PTD.VFX.spawnShadowSmoke(e.x, e.y, sp.color, 16);
            PTD.VFX.spawnEnemyAfterimage(e, sp.color, 0.24);
            PTD.Audio.playShadowBlink(false);
          } else if (e.stateFrame < appearF) {
            e.animAlpha = 0;
            e.vx = 0;
          } else if (!e.blinkDone && e.stateFrame >= appearF) {
            // Re-materialize behind Leo with lock-on glint & readable reaction window!
            e.blinkDone = true;
            e.animAlpha = 1;
            const behindDir = -player.facing;
            let destX = player.x + behindDir * (isBossMove ? 165 : 138);
            if (destX < WORLD_PAD + 56 || destX > worldWidth - WORLD_PAD - 56) {
              destX = player.x - behindDir * (isBossMove ? 165 : 138);
            }
            e.x = Math.max(WORLD_PAD + 44, Math.min(worldWidth - WORLD_PAD - 44, destX));
            e.y = player.currentPlatform ? player.y : PTD.Renderer.GROUND_Y;
            e.currentPlatform = player.currentPlatform || null;
            e.onGround = true;
            e.vy = 0;
            e.facing = player.x >= e.x ? 1 : -1;
            PTD.VFX.spawnShadowSmoke(e.x, e.y, "#d49bff", 16);
            PTD.VFX.spawnRing(e.x, e.y - 90, 88, "#d49bff", 4.5, true);
            PTD.VFX.spawnTelegraphLine(e.x, e.y - 88, player.x + e.facing * 80, player.y - 88, "#ff4d79", 0.38, 3.6);
            PTD.Audio.playShadowBlink(true);
          } else if (e.stateFrame >= strikeF && e.stateFrame < strikeF + 12) {
            e.vx = e.facing * (isBossMove ? 520 : 620);
            e.afterimageTick += effDt;
            if (e.afterimageTick >= 0.03) {
              e.afterimageTick = 0;
              PTD.VFX.spawnEnemyAfterimage(e, "#c585ff", 0.2);
            }
            if (prevF < strikeF) {
              PTD.Audio.playEnemyAttack("lunge", sp.spriteId, true);
              PTD.VFX.spawnSlash(e.x + e.facing * 36, e.y - 94, e.facing, "assassin_cross", heroDef, "#d49bff");
              PTD.VFX.spawnBeam(e.x - 20, e.y - 135, e.x + e.facing * 175, e.y - 45, "#c585ff", 12);
              if (isBossMove) {
                PTD.Field.release(e, player, shockwaves, worldWidth);
                triggerShake(3.6);
              }
            }
            if (!e.moveHitDone) {
              if (runEnemyMeleeHit(e, 1.05, true)) return;
            }
          } else {
            e.vx *= 0.85;
          }

          if (e.stateFrame >= total) {
            e.animAlpha = 1;
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = isBossMove ? (e.enraged ? 0.42 : 0.62) : 0.72;
          }
        } else if (ak === "cross_slash") {
          // 2-Beat Twin Cross Slash + Short Crescent Blade Wave!
          const total = 56;
          const beat1F = 18;
          const beat2F = 35;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          if (prevF < beat1F && e.stateFrame >= beat1F) {
            e.vx = e.facing * 420;
            PTD.Audio.playEnemyAttack("normal", sp.spriteId, false);
            PTD.VFX.spawnSlash(e.x + e.facing * 30, e.y - 92, e.facing, "assassin_up", heroDef, "#c585ff");
            PTD.VFX.spawnEnemyAfterimage(e, "#b77dff", 0.18);
          }
          if (!e.moveHitDone && e.stateFrame >= beat1F && e.stateFrame <= beat1F + 8) {
            if (runEnemyMeleeHit(e, 0.82, false)) return;
          }
          if (prevF < beat2F && e.stateFrame >= beat2F) {
            e.moveHitDone = false;
            e.facing = dx >= 0 ? 1 : -1;
            e.vx = e.facing * 480;
            PTD.Audio.playEnemyAttack("lunge", sp.spriteId, true);
            PTD.VFX.spawnSlash(e.x + e.facing * 32, e.y - 96, e.facing, "assassin_down", heroDef, "#ff5ca8");
            PTD.VFX.spawnBeam(e.x + e.facing * 12, e.y - 140, e.x + e.facing * 136, e.y - 44, "#c585ff", 10);
            PTD.VFX.spawnBeam(e.x + e.facing * 12, e.y - 44, e.x + e.facing * 136, e.y - 140, "#ff5ca8", 10);
            PTD.Field.release(e, player, shockwaves, worldWidth);
          }
          if (!e.moveHitDone && e.stateFrame >= beat2F && e.stateFrame <= beat2F + 9) {
            if (runEnemyMeleeHit(e, 1.0, true)) return;
          }
          e.vx *= 0.88;
          if (e.stateFrame >= total) {
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = 0.65 + Math.random() * 0.4;
          }
        } else if (ak === "silver_triple") {
          // Boss Rapid 3-Hit Advancing Silver-Violet Combo ending in Parryable Crimson "危" Lunge!
          const isFinal = e.comboRemain === 0;
          const startupF = isFinal ? 24 : 16;
          const activeF = isFinal ? 13 : 9;
          const total = startupF + activeF + (isFinal ? 20 : 10);
          e.stateProgress = Math.min(1, e.stateFrame / total);
          e.isHeavyAttack = isFinal;

          if (e.stateFrame >= startupF && e.stateFrame < startupF + activeF) {
            e.vx = e.facing * (isFinal ? 680 : 410);
            e.afterimageTick += effDt;
            if (e.afterimageTick >= 0.032) {
              e.afterimageTick = 0;
              PTD.VFX.spawnEnemyAfterimage(e, isFinal ? "#ff5ca8" : "#c585ff", 0.2);
            }
          } else {
            e.vx *= 0.84;
          }

          if (prevF < startupF && e.stateFrame >= startupF) {
            PTD.Audio.playEnemyAttack(isFinal ? "lunge" : "normal", sp.spriteId, isFinal);
            const st = e.comboRemain === 2 ? "assassin_up" : e.comboRemain === 1 ? "assassin_down" : "assassin_cross";
            PTD.VFX.spawnSlash(e.x + e.facing * 36, e.y - 98, e.facing, st, heroDef, isFinal ? "#ff4d79" : "#c585ff");
            if (isFinal) {
              PTD.VFX.spawnBeam(e.x, e.y - 98, e.x + e.facing * 185, e.y - 98, "#ff4d79", 14);
              PTD.VFX.spawnDust(e.x, e.y, -e.facing, 1.2);
            }
          }
          if (!e.moveHitDone && e.stateFrame >= startupF && e.stateFrame <= startupF + activeF) {
            if (runEnemyMeleeHit(e, isFinal ? 1.12 : 0.85, isFinal)) return;
          }
          if (e.stateFrame >= total) {
            if (e.comboRemain > 0 && dist < 340) {
              e.comboRemain -= 1;
              e.facing = dx >= 0 ? 1 : -1;
              e.stateFrame = 0;
              e.stateProgress = 0;
              e.moveHitDone = false;
              e.isHeavyAttack = e.comboRemain === 0;
            } else {
              e.state = "idle";
              e.attackKind = "normal";
              e.isHeavyAttack = false;
              e.aiCooldown = (e.enraged ? 0.36 : 0.54) + Math.random() * 0.3;
            }
          }
        } else if (ak === "air_barrage") {
          // Boss High-Altitude 7-Kunai Halo Rain + Meteor Shadow-Dive Slam!
          const total = 88;
          const hoverY = PTD.Renderer.GROUND_Y - 178;
          e.stateProgress = Math.min(1, e.stateFrame / total);

          if (e.stateFrame < 16) {
            const k = e.stateFrame / 16;
            e.y = PTD.Renderer.GROUND_Y - 178 * (1 - Math.pow(1 - k, 3));
            e.onGround = false;
            e.currentPlatform = null;
            e.vy = 0;
            e.vx = 0;
            e.hoverLockY = e.y;
            if (prevF < 2) {
              PTD.VFX.spawnShadowSmoke(e.x, PTD.Renderer.GROUND_Y, "#c585ff", 14);
              PTD.Audio.playShadowBlink(false);
            }
          } else if (e.stateFrame < 56) {
            e.hoverLockY = hoverY;
            e.y = hoverY;
            e.vy = 0;
            e.vx = 0;
            e.facing = dx >= 0 ? 1 : -1;
            if (!e.telegraphDrawn && e.stateFrame >= 17) {
              e.telegraphDrawn = true;
              PTD.Audio.playCloneSummon();
              const lanes = [-210, -105, 0, 105, 210];
              e._barrageTargets = lanes.map((off) => Math.max(WORLD_PAD + 48, Math.min(worldWidth - WORLD_PAD - 48, player.x + off)));
              e._barrageTargets.forEach((tx) => {
                PTD.VFX.spawnTelegraphLine(e.x, hoverY - 72, tx, PTD.Renderer.GROUND_Y, "#d49bff", 0.55, 2.8);
              });
            }
            if (!e.airReleased && e.stateFrame >= 42) {
              e.airReleased = true;
              PTD.Audio.playKunaiFan();
              PTD.VFX.spawnRing(e.x, hoverY - 72, 118, "#d49bff", 5, true);
              (e._barrageTargets || [player.x]).forEach((tx) => {
                const startX = e.x;
                const startY = hoverY - 68;
                const ddx = tx - startX;
                const ddy = PTD.Renderer.GROUND_Y - startY;
                const len = Math.max(1, Math.hypot(ddx, ddy));
                const spd = 640;
                shockwaves.push({
                  owner: e.id,
                  shape: "bolt",
                  projStyle: "kunai",
                  x: startX,
                  y: startY,
                  dir: ddx >= 0 ? 1 : -1,
                  speed: Math.abs(ddx / len) * spd,
                  vy: (ddy / len) * spd,
                  dmg: Math.round(sp.dmg * 0.92),
                  color: "#d49bff",
                  life: 1.4
                });
              });
            }
          } else {
            // Meteor Shadow-Dive Slam back to earth!
            e.hoverLockY = null;
            if (prevF < 56) {
              e.vy = 1040;
              e.vx = e.facing * 230;
              PTD.Audio.playShadowBlink(true);
            }
            e.afterimageTick += effDt;
            if (!e.onGround && e.afterimageTick >= 0.028) {
              e.afterimageTick = 0;
              PTD.VFX.spawnEnemyAfterimage(e, "#c585ff", 0.2);
            }
            if (e.onGround && !e.waveFired) {
              e.waveFired = true;
              e.vx = 0;
              triggerShake(5.0);
              PTD.Audio.playMineDetonate();
              PTD.VFX.spawnRing(e.x, PTD.Renderer.GROUND_Y - 10, 165, "#c585ff", 6, true);
              PTD.VFX.spawnShadowSmoke(e.x, PTD.Renderer.GROUND_Y, "#c585ff", 16);
              [-1, 1].forEach((sDir) => {
                shockwaves.push({
                  owner: e.id,
                  shape: "crescent",
                  x: e.x + sDir * 44,
                  y: PTD.Renderer.GROUND_Y,
                  dir: sDir,
                  speed: 480,
                  dmg: Math.round(sp.dmg * 0.95),
                  color: "#c585ff",
                  height: 92,
                  life: 0.95
                });
              });
            }
          }

          if (e.stateFrame >= total) {
            e.hoverLockY = null;
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = (e.enraged ? 0.45 : 0.65);
          }
        } else if (ak === "clone_cross") {
          // Boss Phase 2 Ultimate: 2 Flanking Spectral Shadow Clones Cross-Slice -> Real Boss Parryable Crimson Finisher!
          const total = 98;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          e.isHeavyAttack = true;

          if (e.stateFrame < 56) {
            e.animAlpha = 0.24;
            e.vx *= 0.8;
            if (!e.clonesSpawned && e.stateFrame >= 10) {
              e.clonesSpawned = true;
              PTD.VFX.state.vignetteAlpha = 0.56;
              PTD.VFX.spawnShadowSmoke(e.x, e.y, "#c585ff", 18);
              PTD.Audio.playCloneSummon();
              const leftX = Math.max(WORLD_PAD + 44, player.x - 245);
              const rightX = Math.min(worldWidth - WORLD_PAD - 44, player.x + 245);
              PTD.VFX.spawnShadowClone({
                x: leftX,
                y: PTD.Renderer.GROUND_Y,
                targetX: Math.min(worldWidth - WORLD_PAD - 36, player.x + 240),
                facing: 1,
                dmg: Math.round(sp.dmg * 1.05),
                owner: e.id,
                spriteId: sp.spriteId,
                baseH: sp.baseH,
                color: "#c585ff",
                chargeDur: 0.68
              });
              PTD.VFX.spawnShadowClone({
                x: rightX,
                y: PTD.Renderer.GROUND_Y,
                targetX: Math.max(WORLD_PAD + 36, player.x - 240),
                facing: -1,
                dmg: Math.round(sp.dmg * 1.05),
                owner: e.id,
                spriteId: sp.spriteId,
                baseH: sp.baseH,
                color: "#ff5ca8",
                chargeDur: 0.68
              });
            }
          } else if (!e.blinkDone && e.stateFrame >= 56) {
            // Real Silver-Mask Commander drops behind Leo for the parryable crimson "危" execution!
            e.blinkDone = true;
            e.animAlpha = 1;
            const behindDir = -player.facing;
            let destX = player.x + behindDir * 155;
            if (destX < WORLD_PAD + 56 || destX > worldWidth - WORLD_PAD - 56) destX = player.x - behindDir * 155;
            e.x = Math.max(WORLD_PAD + 44, Math.min(worldWidth - WORLD_PAD - 44, destX));
            e.y = PTD.Renderer.GROUND_Y;
            e.currentPlatform = null;
            e.onGround = true;
            e.facing = player.x >= e.x ? 1 : -1;
            PTD.VFX.spawnShadowSmoke(e.x, e.y, "#ff4d79", 18);
            PTD.VFX.spawnRing(e.x, e.y - 96, 110, "#ff4d79", 5, true);
            PTD.VFX.spawnTelegraphLine(e.x, e.y - 90, player.x + e.facing * 90, player.y - 90, "#ff3b5c", 0.34, 4.2);
            PTD.Audio.playShadowBlink(true);
          } else if (e.stateFrame >= 74 && e.stateFrame < 86) {
            e.vx = e.facing * 720;
            e.afterimageTick += effDt;
            if (e.afterimageTick >= 0.028) {
              e.afterimageTick = 0;
              PTD.VFX.spawnEnemyAfterimage(e, "#ff4d79", 0.22);
            }
            if (prevF < 74) {
              PTD.Audio.playEnemyAttack("lunge", sp.spriteId, true);
              PTD.VFX.spawnSlash(e.x + e.facing * 36, e.y - 96, e.facing, "assassin_cross", heroDef, "#ff4d79");
              PTD.VFX.spawnBeam(e.x - 40, e.y - 145, e.x + e.facing * 200, e.y - 45, "#ff4d79", 15);
              PTD.VFX.spawnBeam(e.x - 40, e.y - 45, e.x + e.facing * 200, e.y - 145, "#c585ff", 15);
            }
            if (!e.moveHitDone) {
              if (runEnemyMeleeHit(e, 1.15, true)) return;
            }
          } else {
            e.vx *= 0.84;
          }

          if (e.stateFrame >= total) {
            e.animAlpha = 1;
            e.state = "idle";
            e.attackKind = "normal";
            e.isHeavyAttack = false;
            e.aiCooldown = 0.65;
          }
        } else {
          // ==================== STANDARD FACTION ATTACKS ====================
          const total = sp.startupF + sp.activeF + sp.recF;
          e.stateProgress = Math.min(1, e.stateFrame / total);
          if (ak === "lunge" && e.stateFrame >= sp.startupF && e.stateFrame < sp.startupF + sp.activeF) {
            e.vx = e.facing * (e.isBoss ? 690 : 780);
          } else {
            e.vx *= 0.88;
          }

          if (prevF < sp.startupF && e.stateFrame >= sp.startupF) {
            PTD.Field.release(e, player, shockwaves, worldWidth);
            PTD.Audio.playEnemyAttack(ak, sp.spriteId, e.isHeavyAttack);
            if (ak === "bolt" || ak === "volley") {
              PTD.VFX.spawnRing(e.x + e.facing * 42, e.y - 98, 44, sp.color || "#ffe382", 3, true);
            } else {
              PTD.VFX.spawnSlash(e.x + e.facing * 28, e.y - 96, e.facing, "enemy", heroDef, sp.color);
            }
            if (ak === "lunge") {
              e.vx = e.facing * (e.isBoss ? 440 : 345);
              PTD.VFX.spawnDust(e.x, e.y, -e.facing, 1.1);
            }
            if (ak === "shockwave" && !e.waveFired) {
              e.waveFired = true;
              shockwaves.push({
                owner: e.id,
                x: e.x + e.facing * 52,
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

          if (!["bolt", "volley", "signature", "shockwave"].includes(ak) && !e.moveHitDone && e.stateFrame >= sp.startupF && e.stateFrame <= sp.startupF + sp.activeF) {
            if (runEnemyMeleeHit(e, 1.0, false)) return;
          }

          if (e.stateFrame >= total) {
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
        if (e.jumpCooldown > 0) e.jumpCooldown = Math.max(0, e.jumpCooldown - effDt);
        if (e.dropThroughTimer > 0) e.dropThroughTimer = Math.max(0, e.dropThroughTimer - effDt);

        const dyElev = player.y - e.y;
        // Agile ambushers & Bosses can leap up onto platforms or drop down to chase Leo across elevation!
        if (e.onGround && e.jumpCooldown <= 0 && (e.spec.role === "ambush" || e.isBoss)) {
          if (dyElev < -72 && dist < 290) {
            e.vy = -610;
            e.onGround = false;
            e.currentPlatform = null;
            e.jumpCooldown = 1.6;
            e.vx = e.facing * Math.min(240, e.moveSpd * 1.15);
            PTD.VFX.spawnDust(e.x, e.y, -e.facing, 0.7);
          } else if (dyElev > 72 && e.currentPlatform && dist < 340) {
            e.onGround = false;
            e.currentPlatform = null;
            e.dropThroughTimer = 0.25;
            e.jumpCooldown = 1.4;
            e.vy = 90;
            e.y += 5;
          }
        }

        // Prevent perched ranged snipers from walking off their tower during combat
        if (e.spec.role === "ranged" && e.currentPlatform) {
          if (PTD.Field.decide(e, dist, activeAttackers)) activeAttackers++;
          const seg = e.currentPlatform;
          if (e.x < seg.x1 + 24 && e.vx < 0) e.vx = 0;
          if (e.x > seg.x2 - 24 && e.vx > 0) e.vx = 0;
        } else if (Math.abs(dyElev) > 95 && e.spec.role === "melee") {
          e.state = dist > 70 ? "walk" : "idle";
          e.vx += ((dist > 70 ? e.facing * e.moveSpd : 0) - e.vx) * 0.14;
        } else {
          if (PTD.Field.decide(e, dist, activeAttackers)) activeAttackers++;
        }
      }

      if (e.hoverLockY !== null && e.hoverLockY !== undefined) {
        e.y = e.hoverLockY;
        e.vy = 0;
        e.onGround = false;
      } else {
        if (!e.onGround) {
          e.vy += GRAVITY * (e.stunTimer > 0 ? 0.72 : 1.0) * effDt;
        }

        const prevEY = e.y;
        e.x = Math.max(WORLD_PAD + 14, Math.min(worldWidth - WORLD_PAD - 14, e.x + e.vx * effDt));
        e.y += e.vy * effDt;
        const eLand = resolvePlatformLanding(e, prevEY, stageSegs, e.dropThroughTimer > 0);
        if (eLand.landed) {
          if (!eLand.onPlatform && eLand.hitSpeed > 240 && e.stunTimer > 0) {
            e.vy = -eLand.hitSpeed * 0.32;
            e.onGround = false;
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
    }

    // --- STAGE CLEAR HANDLING (Collect remaining orbs first, then Story -> Town!) ---
    if (bossSpawned && enemies.length === 0 && !stageClearHandled) {
      stageClearTimer += dt;
      if (stageClearTimer > 1.55) {
        stageClearHandled = true;
        // Auto-sweep any remaining in-flight Boss crystals & gold so zero loot is ever lost!
        if (!isPrologueRun && PTD.VFX.state.orbs.length > 0) {
          for (const o of PTD.VFX.state.orbs) {
            onOrbCollected(o.kind, o.amount || 1);
          }
          PTD.VFX.state.orbs.length = 0;
        }
        if (isPrologueRun) {
          PTD.RPG.markPrologueComplete();
          PTD.Dungeon.stopExpedition();
          playDialogueThen(PTD.RPG.STORIES.prologue_end, () => {
            if (PROLOGUE_ONLY_RELEASE) openResult("prologue_clear");
            else openHopeTown("campaign");
          });
        } else {
          const banked = bankRunLoot();
          PTD.RPG.markStageCleared(stageIdx, activeStageDef);
          PTD.Dungeon.stopExpedition();
          const clearLines = PTD.RPG.STORIES.stage_clear[activeStageDef.id];
          playDialogueThen(clearLines, () => {
            openResult("victory", banked);
          });
        }
        return;
      }
    }

    const onMineExplode = (m) => {
      PTD.Audio.playMineDetonate();
      triggerShake(4.2);
      const distX = Math.abs(player.x - m.x);
      const distY = Math.abs(player.y - m.y);
      if (distX <= m.radius + 14 && distY <= 130) {
        if (player.state === "shield") {
          if (player.justGuardTimer > 0) {
            const owner = enemies.find((en) => en.id === m.owner) || null;
            onJustGuardSuccess(owner, m.x, player.y - 84);
          } else {
            player.st = Math.min(player.maxSt, player.st + 10);
            PTD.VFX.spawnRing(player.x, player.y - 84, 62, "#8ce0ff", 3, false);
            PTD.VFX.spawnCallout(player.x, player.y - 155, "光盾格挡爆符", "#9ee4ff", 0.9);
            PTD.Audio.playShield(false);
          }
        } else if (player.invulnTimer <= 0) {
          applyDamageToPlayer(m.dmg, player.x >= m.x ? 1 : -1, true);
        }
      }
    };

    const onCloneStrike = (cl) => {
      const cBox = { x: cl.x - 42, y: cl.y - 146, w: 84, h: 146 };
      if (player.state === "shield" && boxesOverlap(cBox, pShieldWorld)) {
        if (player.justGuardTimer > 0) {
          const bossOwner = enemies.find((en) => en.id === cl.owner) || null;
          onJustGuardSuccess(bossOwner, cl.x, player.y - 84);
        } else {
          player.st = Math.min(player.maxSt, player.st + 10);
          player.vx = cl.facing * 160;
          PTD.VFX.spawnRing(cl.x, player.y - 84, 62, "#8ce0ff", 3, false);
          PTD.VFX.spawnCallout(player.x, player.y - 155, "格挡影分身", "#9ee4ff", 0.9);
          PTD.Audio.playShield(false);
        }
        return true;
      }
      if (player.invulnTimer <= 0 && boxesOverlap(cBox, pHurtWorld)) {
        applyDamageToPlayer(cl.dmg, cl.facing, true);
        return true;
      }
      return false;
    };

    PTD.VFX.update(effDt, player, onSkySwordImpact, onOrbCollected, onMineExplode, onCloneStrike);
  }

  function updateHudDom() {
    const s = PTD.RPG.getSave();
    const lvLabel = isPrologueRun ? "星芒庇护 · 序章" : `Lv.${s.level} / ${PTD.RPG.MAX_LEVEL}`;
    document.getElementById("hudHeroName").textContent = "里奥 · 沃恩";
    document.getElementById("hudHeroLv").textContent = lvLabel;

    document.getElementById("hudHpFill").style.width = `${Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100))}%`;
    document.getElementById("hudHpText").textContent = `${Math.round(player.hp)} / ${player.maxHp}`;
    document.getElementById("hudStFill").style.width = `${Math.max(0, Math.min(100, (player.st / player.maxSt) * 100))}%`;
    document.getElementById("hudStText").textContent = `${Math.round(player.st)} / ${player.maxSt}`;

    const expNeed = PTD.RPG.expToNext(s.level);
    const expPct = isPrologueRun ? 100 : s.level >= PTD.RPG.MAX_LEVEL ? 100 : (s.exp / Math.max(1, expNeed)) * 100;
    document.getElementById("hudExpFill").style.width = `${expPct}%`;

    // Hide unbanked loot strip & potion slots cleanly during Prologue showcase!
    const lootStrip = document.querySelector(".hud-loot-strip");
    if (lootStrip) lootStrip.style.display = isPrologueRun ? "none" : "";
    const potQ = document.getElementById("potBtnQ");
    const potE = document.getElementById("potBtnE");
    const skSep = document.querySelector(".sk-sep");
    if (potQ) potQ.style.display = isPrologueRun ? "none" : "";
    if (potE) potE.style.display = isPrologueRun ? "none" : "";
    if (skSep) skSep.style.display = isPrologueRun ? "none" : "";

    // Live UNBANKED Run Loot counters in HUD (only banked on Room 7 Escape or Boss Clear!)
    document.getElementById("hudGold").textContent = isPrologueRun ? "—" : `暂存 ${runLoot.gold}G`;
    document.getElementById("hudCrR").textContent = isPrologueRun ? "—" : runLoot.r;
    document.getElementById("hudCrB").textContent = isPrologueRun ? "—" : runLoot.b;
    document.getElementById("hudCrY").textContent = isPrologueRun ? "—" : runLoot.y;
    document.getElementById("hudCrG").textContent = isPrologueRun ? "—" : runLoot.g;

    document.getElementById("hudStageName").textContent = `${activeStageDef.chapter} · ${activeStageDef.name} · 敌 ${enemies.length}`;

    // Skill buttons (locked indicator if not yet unlocked on Hope Town Growth Board!)
    const setSkillBtn = (id, key, label, reqLv) => {
      const el = document.getElementById(id);
      const unlocked = combatStats.skillsUnlocked[key];
      const cost = heroDef.skills[key].cost;
      el.classList.toggle("locked", !unlocked);
      el.classList.toggle("ready", unlocked && player.st >= cost);
      el.querySelector("span").textContent = unlocked ? label : `🔒 Lv.${reqLv}`;
    };
    setSkillBtn("skBtnU", "skillSlash", "一线金乱舞", 3);
    setSkillBtn("skBtnI", "skillRain", "天降圣剑雨", 12);
    setSkillBtn("skBtnO", "skillVortex", "赤渊升龙破", 7);

    // Q / E Potion quick slots
    const hpCnt = isPrologueRun ? 0 : PTD.RPG.getHpPotionCount();
    const stCnt = isPrologueRun ? 0 : PTD.RPG.getStPotionCount();
    potQ.classList.toggle("ready", hpCnt > 0);
    potE.classList.toggle("ready", stCnt > 0);
    document.getElementById("potCountQ").textContent = isPrologueRun ? "序章" : `×${hpCnt}`;
    document.getElementById("potCountE").textContent = isPrologueRun ? "序章" : `×${stCnt}`;

    const boss = enemies.find((e) => e.isBoss);
    if (boss) {
      bossHud.classList.remove("hidden");
      const mugEl = document.getElementById("bossMug");
      const targetSrc = PTD.Field.portraitUrl(boss.spec.portraitId);
      if (mugEl.getAttribute("src") !== targetSrc) mugEl.setAttribute("src", targetSrc);
      document.getElementById("bossName").textContent =
        boss.parryStaggerTimer > 0
          ? `${boss.name} · ⚡ 僵直破绽!`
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
    if (worldWidth <= 1200) return null;
    let dirHint =
      enemies.length === 0 && !bossSpawned
        ? PTD.Dungeon.state.active
          ? "✓ 区域已清空 → 穿过右侧金色传送门前进"
          : "向右推进，迎战关隘主将 →"
        : "";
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
      playerY: player.y,
      segments: activeSegments,
      enemies: enemies.map((e) => ({ x: e.x, y: e.y })),
      dirHint
    };
  }

  function render() {
    ctx.save();
    ctx.scale(dpr, dpr);

    // Dynamic cold-start bg hot-swap: if an async optional room bg finishes decoding, upgrade immediately!
    if (PTD.Dungeon.state.active && activeStageDef) {
      const latestBg = PTD.Dungeon.getRoomBg(PTD.Dungeon.getRoom());
      if (latestBg && activeStageDef.bg !== latestBg) activeStageDef.bg = latestBg;
    }
    const stDef = activeStageDef || PTD.Field.stages[0];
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
    const segs = activeSegments;

    if (PTD.VFX.state.impactFrames > 0) {
      ctx.fillStyle = "#08060e";
      ctx.fillRect(0, 0, LW, LH);
      ctx.save();
      ctx.translate(-camX, -camY);
      for (const e of enemies) {
        if (e.x >= visMin && e.x <= visMax) PTD.Renderer.renderEnemy(ctx, e, timeSec, "#ffffff", segs);
      }
      PTD.Renderer.renderHero(ctx, player, heroDef, timeSec, 1, "#ffd859", segs);
      PTD.VFX.renderWorldEffects(ctx);
      ctx.restore();
    } else {
      PTD.Renderer.renderBackground(ctx, stDef, timeSec, camX, camY);

      ctx.save();
      ctx.translate(-camX, -camY);
      PTD.Renderer.renderMapProps(ctx, activeMapData, camX, ["back", "mid"]);
      if (PTD.Dungeon.state.active) {
        PTD.Dungeon.renderRoomObjects(ctx, PTD.Dungeon.getRoom(), timeSec, player, enemies.length);
      }
      PTD.Renderer.renderWorldProps(ctx, stDef, timeSec, camX, worldWidth);
      PTD.VFX.renderDecals(ctx, camX);
      PTD.VFX.renderAfterimages(ctx, heroDef, timeSec);
      for (const e of enemies) {
        if (e.x >= visMin && e.x <= visMax) PTD.Renderer.renderEnemy(ctx, e, timeSec, undefined, segs);
      }
      PTD.Renderer.renderHero(ctx, player, heroDef, timeSec, undefined, undefined, segs);
      PTD.VFX.renderShockwaves(ctx, shockwaves, timeSec);
      PTD.VFX.renderWorldEffects(ctx);
      ctx.restore();

      // 2.5D Foreground Parallax Layer glides IN FRONT of hero & combat for authentic depth!
      PTD.Renderer.renderForeground(ctx, activeMapData, camX, camY);
    }

    ctx.restore();

    PTD.VFX.renderScreenOverlays(ctx, comboCount, comboTimer, comboBounce, timeSec, mode === "playing" ? getRadarInfo() : null);
    if (PTD.Dungeon.state.active && mode === "playing") {
      PTD.Dungeon.renderDungeonHud(ctx);
    }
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

    if (mode === "dialogue") {
      if (e.code === "Space" || e.code === "Enter" || e.code === "KeyJ") {
        e.preventDefault();
        PTD.Town.advanceDialogue();
      } else if (e.code === "Escape") {
        PTD.Town.skipDialogue();
      }
      return;
    }

    if (e.code === "Escape") {
      if (mode === "coward_prompt") {
        cowardOverlay.classList.add("hidden");
        mode = "playing";
        return;
      }
      if (mode === "playing") {
        mode = "paused";
        clearKeys();
        pauseOverlay.classList.remove("hidden");
      } else if (mode === "paused") {
        mode = "playing";
        pauseOverlay.classList.add("hidden");
      }
      return;
    }

    if (mode !== "playing") return;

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
    else if (e.code === "KeyQ") useHpPotion();
    else if (e.code === "KeyE") useStPotion();
    else if (e.code === "KeyF") pressInteract();
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
    if (e.code === "KeyK") pressShieldUp();
    // Variable Jump Height: releasing Space early creates crisp short hops onto low ledges!
    if (e.code === "Space" && mode === "playing" && !player.onGround && player.vy < -220) {
      player.vy *= 0.56;
    }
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

  // Title Buttons
  document.getElementById("btnContinueGame").addEventListener("click", () => {
    const s = PTD.RPG.getSave();
    if (s.prologueDone) openHopeTown("campaign");
    else launchPrologue();
  });
  document.getElementById("btnStartPrologue").addEventListener("click", startNewAdventure);
  document.getElementById("btnSkipToTown").addEventListener("click", () => {
    if (!PTD.RPG.hasSave()) PTD.RPG.resetSave(true);
    else PTD.RPG.markPrologueComplete();
    openHopeTown("campaign");
  });

  // Pause & Result Buttons
  document.getElementById("btnResume").addEventListener("click", () => {
    mode = "playing";
    pauseOverlay.classList.add("hidden");
  });
  document.getElementById("btnPauseOpen").addEventListener("click", () => {
    if (mode === "playing") {
      mode = "paused";
      clearKeys();
      pauseOverlay.classList.remove("hidden");
    }
  });
  document.getElementById("btnCowardConfirm").addEventListener("click", confirmCowardEscape);
  document.getElementById("btnCowardStay").addEventListener("click", () => {
    cowardOverlay.classList.add("hidden");
    mode = "playing";
  });

  document.getElementById("btnBackTownPause").addEventListener("click", () => {
    if (PROLOGUE_ONLY_RELEASE) {
      pauseOverlay.classList.add("hidden");
      launchPrologue();
      return;
    }
    if (isPrologueRun) PTD.RPG.markPrologueComplete();
    openHopeTown("campaign");
  });
  document.getElementById("btnBackTitle1").addEventListener("click", returnToTitle);
  document.getElementById("btnBackTitle2").addEventListener("click", returnToTitle);
  document.getElementById("btnResultToTown").addEventListener("click", () => {
    if (window.__NG_IS_EMBEDDED && typeof window.__NG_RETURN_TOWN === "function") {
      try { if (PTD.Audio) PTD.Audio.setMuted(true); } catch (e) {}
      if (window.__NG_RETURN_TOWN()) return;
    }
    openHopeTown("shop");
  });
  document.getElementById("btnRetryStage").addEventListener("click", () => {
    resultOverlay.classList.add("hidden");
    if (isPrologueRun) launchPrologue();
    else startCampaignStage(stageIdx);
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
  document.getElementById("potBtnQ").addEventListener("click", useHpPotion);
  document.getElementById("potBtnE").addEventListener("click", useStPotion);

  // Hide title/battle until prologue-critical assets are decoded.
  showAssetLoadOverlay(true);
  if (titleOverlay) titleOverlay.classList.add("hidden");
  if (hudLayer) hudLayer.classList.add("hidden");
  setAssetLoadProgress(0, 1);
  refreshTitleButtons();
  ensurePrologueAssets().then((ok) => {
    if (!ok) return;
    showAssetLoadOverlay(false);
    if (pendingStartAdventure) {
      pendingStartAdventure = false;
      beginAdventureNow();
    } else if (mode === "title" || mode === undefined || mode === "boot") {
      returnToTitle();
    }
  });
  requestAnimationFrame(loop);

  return {
    startCampaignStage,
    launchPrologue,
    openHopeTown,
    returnToTitle
  };
})(window.PTD);
