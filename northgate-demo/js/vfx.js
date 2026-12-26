/* World-Space Scrolling VFX Engine: Slashes, Beams, Sky Swords, World Blood Decals, Orbs & Radar */
window.PTD = window.PTD || {};

(function (PTD) {
  const LW = 960;
  const LH = 540;

  const st = {
    decals: [],
    sparks: [],
    slashes: [],
    burstSprites: [],
    beams: [],
    rings: [],
    skySwords: [],
    dust: [],
    blood: [],
    damageNums: [],
    orbs: [],
    afterimages: [],
    enemyAfterimages: [],
    telegraphs: [],
    shadowSmoke: [],
    mines: [],
    shadowClones: [],
    callouts: [],
    cutin: null,
    flashAlpha: 0,
    flashColor: "#fff8d6",
    vignetteAlpha: 0,
    impactFrames: 0,
    orbSeq: 0
  };

  function clearAll() {
    st.decals.length = 0;
    st.sparks.length = 0;
    st.slashes.length = 0;
    st.burstSprites.length = 0;
    st.beams.length = 0;
    st.rings.length = 0;
    st.skySwords.length = 0;
    st.dust.length = 0;
    st.blood.length = 0;
    st.damageNums.length = 0;
    st.orbs.length = 0;
    st.afterimages.length = 0;
    st.enemyAfterimages.length = 0;
    st.telegraphs.length = 0;
    st.shadowSmoke.length = 0;
    st.mines.length = 0;
    st.shadowClones.length = 0;
    st.callouts.length = 0;
    st.cutin = null;
    st.flashAlpha = 0;
    st.vignetteAlpha = 0;
    st.impactFrames = 0;
  }

  function clearDecals() {
    st.decals.length = 0;
  }

  function triggerImpactFrames(frames) {
    st.impactFrames = Math.max(st.impactFrames, frames || 2);
  }

  function spawnSlash(x, y, facing, style, heroDef, customColor) {
    let color = customColor || (heroDef ? heroDef.slashCol : "#e8f3ff");
    let radius = 92;
    let startA = -1.35;
    let endA = 0.95;
    let dur = 0.17;
    let thick = 22;

    if (style === "rising") {
      startA = 1.15;
      endA = -1.35;
      radius = 96;
    } else if (style === "up") {
      color = heroDef.critCol;
      startA = 1.35;
      endA = -1.75;
      radius = 104;
      thick = 26;
      dur = 0.22;
    } else if (style === "finisher") {
      color = heroDef.critCol;
      startA = -1.85;
      endA = 1.15;
      radius = 122;
      thick = 30;
      dur = 0.24;
    } else if (style === "plunge") {
      color = heroDef.skillCol;
      startA = -2.2;
      endA = 1.35;
      radius = 114;
      thick = 32;
      dur = 0.26;
    } else if (style === "vortex") {
      color = heroDef.skillCol;
      startA = 0;
      endA = Math.PI * 1.9;
      radius = 104;
      thick = 26;
      dur = 0.22;
    } else if (style === "enemy") {
      color = customColor || "#ff7847";
      radius = 94;
      thick = 22;
      dur = 0.2;
    } else if (style === "assassin_up") {
      color = customColor || "#c285ff";
      startA = 1.45;
      endA = -1.55;
      radius = 108;
      thick = 26;
      dur = 0.22;
    } else if (style === "assassin_down") {
      color = customColor || "#ff4d79";
      startA = -1.85;
      endA = 1.25;
      radius = 120;
      thick = 30;
      dur = 0.24;
    } else if (style === "assassin_cross") {
      color = customColor || "#b77dff";
      startA = -1.65;
      endA = 1.45;
      radius = 132;
      thick = 32;
      dur = 0.26;
    }

    st.slashes.push({ x, y, facing, style, radius, startA, endA, color, thick, life: dur, maxLife: dur });
  }

  function spawnBeam(x1, y1, x2, y2, color, width) {
    st.beams.push({ x1, y1, x2, y2, color, width: width || 10, life: 0.24, maxLife: 0.24 });
  }

  function spawnHitBurst(x, y, dir, isCrit, isSkill, heroDef) {
    const count = st.sparks.length > 220 ? 3 : isSkill ? 18 : isCrit ? 15 : 9;
    const spdBase = isCrit ? 520 : 390;
    for (let i = 0; i < count; i++) {
      if (st.sparks.length >= 280) break;
      const ang = (dir >= 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 2.2;
      const spd = spdBase * (0.35 + Math.random() * 0.9);
      st.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80 - Math.random() * 110,
        size: isCrit ? 4 + Math.random() * 2.5 : 3 + Math.random() * 2,
        color: isSkill
          ? i % 2 === 0
            ? heroDef.skillCol
            : heroDef.critCol
          : isCrit
          ? heroDef.critCol
          : i % 2 === 0
          ? "#ffffff"
          : "#ff9a42",
        life: 0.22 + Math.random() * 0.28,
        maxLife: 0.5
      });
    }

    if (isCrit || isSkill) {
      st.burstSprites.push({
        x,
        y,
        size: isSkill ? 148 : 118,
        rot: Math.random() * Math.PI * 2,
        life: isSkill ? 0.24 : 0.2,
        maxLife: isSkill ? 0.24 : 0.2
      });
      st.rings.push({
        x,
        y,
        r: 8,
        maxR: isSkill ? 105 : 74,
        thick: isSkill ? 5 : 3.5,
        color: isSkill ? heroDef.skillCol : heroDef.critCol,
        life: 0.22,
        maxLife: 0.22,
        cross: true
      });
    } else {
      st.burstSprites.push({
        x,
        y,
        size: 74,
        rot: Math.random() * Math.PI * 2,
        life: 0.14,
        maxLife: 0.14
      });
    }

    const bCount = st.blood.length > 90 ? 2 : isCrit ? 12 : 7;
    for (let i = 0; i < bCount; i++) {
      if (st.blood.length >= 130) break;
      const ang = (dir >= 0 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.5;
      const spd = 190 + Math.random() * 240;
      st.blood.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        size: 2.5 + Math.random() * 3,
        color: i % 3 === 0 ? "#ff4c5b" : "#9c1623",
        life: 0.42 + Math.random() * 0.4
      });
    }

    if (isCrit) {
      st.flashAlpha = Math.max(st.flashAlpha, 0.3);
      st.flashColor = "#fff4c9";
    }
  }

  const ORB_META = {
    r: { color: "#ff4d5a", shape: "crystal" },
    b: { color: "#4da6ff", shape: "crystal" },
    y: { color: "#ffd84d", shape: "crystal" },
    g: { color: "#3ee67a", shape: "crystal" },
    gold: { color: "#ffe680", shape: "coin" }
  };

  function spawnKillExplosion(x, y, dropSpec, isBoss, accentCol) {
    const shards = isBoss ? 68 : 24;
    for (let i = 0; i < shards; i++) {
      if (st.sparks.length >= 300) break;
      const ang = Math.random() * Math.PI * 2;
      const spd = 150 + Math.random() * (isBoss ? 580 : 350);
      st.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        size: isBoss ? 6 : 4,
        color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? accentCol || "#ffd859" : "#ff525c",
        life: 0.35 + Math.random() * (isBoss ? 0.65 : 0.4),
        maxLife: 1.0
      });
    }
    st.rings.push({
      x,
      y,
      r: 12,
      maxR: isBoss ? 220 : 98,
      thick: isBoss ? 7 : 4,
      color: isBoss ? "#ffd859" : "#ffffff",
      life: isBoss ? 0.42 : 0.28,
      maxLife: isBoss ? 0.42 : 0.28,
      cross: true
    });

    // Spawn 4-color crystal orbs (r/b/y/g) + gleaming gold coins! (Zero HP orbs per RPG design)
    const spec = dropSpec || { r: 1, b: 0, y: 0, g: 1, gold: 10 };
    const pushDrop = (kind, totalAmount, maxOrbs) => {
      if (!totalAmount || totalAmount <= 0) return;
      const meta = ORB_META[kind] || ORB_META.gold;
      const count = Math.min(maxOrbs, totalAmount, Math.max(1, 130 - st.orbs.length));
      if (count <= 0) return;
      const perOrb = Math.floor(totalAmount / count);
      let rem = totalAmount - perOrb * count;
      for (let i = 0; i < count; i++) {
        const amt = perOrb + (rem > 0 ? 1 : 0);
        if (rem > 0) rem--;
        st.orbs.push({
          x: x + (Math.random() - 0.5) * 38,
          y: y + (Math.random() - 0.5) * 34,
          vx: (Math.random() - 0.5) * (isBoss ? 420 : 290),
          vy: -185 - Math.random() * (isBoss ? 290 : 225),
          kind,
          amount: amt,
          shape: meta.shape,
          color: meta.color,
          age: 0,
          delay: 0.22 + Math.random() * 0.28,
          size: isBoss ? 6.4 : kind === "gold" ? 5.0 : 5.4
        });
      }
    };

    pushDrop("r", spec.r || 0, isBoss ? 6 : 3);
    pushDrop("b", spec.b || 0, isBoss ? 6 : 3);
    pushDrop("y", spec.y || 0, isBoss ? 6 : 3);
    pushDrop("g", spec.g || 0, isBoss ? 6 : 3);
    pushDrop("gold", spec.gold || 0, isBoss ? 10 : 3);
  }

  function spawnSkySword(targetX, delay, color) {
    st.skySwords.push({
      x: targetX - 180,
      y: -70,
      targetX,
      targetY: PTD.Renderer.GROUND_Y,
      delay,
      impacted: false,
      life: 0.65,
      color: color || "#ffd859"
    });
  }

  function spawnDamageNumber(x, y, amount, isCrit, isPlayerHurt, critCol) {
    if (st.damageNums.length >= 85) st.damageNums.shift();
    st.damageNums.push({
      x: x + (Math.random() - 0.5) * 34,
      y: y - 10 + (Math.random() - 0.5) * 18,
      vx: (Math.random() - 0.5) * 95,
      vy: isCrit ? -265 : -195,
      text: isCrit ? `${amount}!` : String(amount),
      sub: isCrit ? "CRIT" : "",
      color: isPlayerHurt ? "#ff5c6c" : isCrit ? critCol || "#ffd859" : "#fffaf0",
      scale: isCrit ? 1.52 : 1.08,
      life: isCrit ? 0.88 : 0.66,
      maxLife: isCrit ? 0.88 : 0.66
    });
  }

  function spawnRing(x, y, maxR, color, thick, cross) {
    st.rings.push({ x, y, r: 8, maxR, thick: thick || 3.5, color: color || "#ffe382", life: 0.22, maxLife: 0.22, cross: !!cross });
  }

  function spawnDust(x, y, dir, mult) {
    const count = Math.round(7 * (mult || 1));
    for (let i = 0; i < count; i++) {
      if (st.dust.length >= 90) break;
      st.dust.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y - Math.random() * 8,
        vx: dir * (35 + Math.random() * 95) + (Math.random() - 0.5) * 30,
        vy: -16 - Math.random() * 44,
        size: 5 + Math.random() * 8,
        life: 0.24 + Math.random() * 0.22,
        maxLife: 0.46
      });
    }
  }

  function spawnCallout(x, y, text, color, scale) {
    st.callouts.push({ x, y, vy: -58, text, color: color || "#ffe382", scale: scale || 1, life: 0.82, maxLife: 0.82 });
  }

  function spawnCutin(opts) {
    st.cutin = {
      portraitId: opts.portraitId || null,
      portraitPath: opts.portraitPath || null,
      isSquarePortrait: !!opts.isSquarePortrait,
      title: opts.title,
      subtitle: opts.subtitle,
      accent: opts.accent || "#f5c842",
      accentDark: opts.accentDark || "#3b2608",
      cutFocusY: opts.cutFocusY || 0.18,
      fromRight: !!opts.fromRight,
      life: opts.duration || 0.58,
      maxLife: opts.duration || 0.58
    };
    st.vignetteAlpha = 0.62;
  }

  function spawnAfterimage(player, heroDef) {
    st.afterimages.push({
      snapshot: {
        x: player.x,
        y: player.y,
        facing: player.facing,
        onGround: player.onGround,
        vy: player.vy,
        state: player.state,
        currentMove: player.currentMove,
        stateProgress: player.stateProgress,
        stateFrame: player.stateFrame,
        hitFlashTimer: 0,
        runPhase: player.runPhase || 0,
        walkPhase: player.walkPhase || 0,
        doubleJumpSpin: player.doubleJumpSpin || 0,
        landSquashTimer: 0
      },
      color: heroDef.accent,
      life: 0.16,
      maxLife: 0.16
    });
  }

  function spawnEnemyAfterimage(e, color, dur) {
    if (st.enemyAfterimages.length >= 36) st.enemyAfterimages.shift();
    st.enemyAfterimages.push({
      x: e.x,
      y: e.y,
      facing: e.facing,
      spec: e.spec,
      isBoss: !!e.isBoss,
      isElite: !!e.isElite,
      rot: e.animRot || 0,
      sx: e.animSx || 1,
      sy: e.animSy || 1,
      bobY: e.animBobY || 0,
      color: color || (e.spec && e.spec.color) || "#b77dff",
      life: dur || 0.22,
      maxLife: dur || 0.22
    });
  }

  function spawnTelegraphLine(x1, y1, x2, y2, color, dur, width) {
    st.telegraphs.push({
      x1,
      y1,
      x2,
      y2,
      color: color || "#c88aff",
      width: width || 3,
      life: dur || 0.45,
      maxLife: dur || 0.45
    });
  }

  function spawnShadowSmoke(x, y, color, count) {
    const n = count || 14;
    for (let i = 0; i < n; i++) {
      if (st.shadowSmoke.length >= 120) st.shadowSmoke.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 195;
      st.shadowSmoke.push({
        x: x + (Math.random() - 0.5) * 36,
        y: y - 40 - Math.random() * 95,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        size: 10 + Math.random() * 18,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        isFeather: i % 3 === 0,
        color: i % 2 === 0 ? color || "#b77dff" : "#1d102c",
        life: 0.26 + Math.random() * 0.28,
        maxLife: 0.54
      });
    }
  }

  function spawnShadowMine(x, y, dmg, ownerId, color, delay) {
    st.mines.push({
      x,
      y,
      dmg: dmg || 24,
      owner: ownerId || 0,
      color: color || "#c878ff",
      radius: 92,
      life: delay || 0.92,
      maxLife: delay || 0.92
    });
  }

  function spawnShadowClone(opts) {
    st.shadowClones.push({
      x: opts.x,
      y: opts.y,
      startX: opts.x,
      targetX: opts.targetX,
      facing: opts.facing || 1,
      dmg: opts.dmg || 28,
      owner: opts.owner || 0,
      spriteId: opts.spriteId || "assassin-boss",
      baseH: opts.baseH || 236,
      color: opts.color || "#c585ff",
      phase: "charge", // 'charge' -> 'dash' -> 'fade'
      timer: opts.chargeDur || 0.72,
      maxCharge: opts.chargeDur || 0.72,
      hitDone: false,
      afterTick: 0
    });
  }

  function addWorldDecal(x, size, color) {
    if (st.decals.length >= 160) st.decals.shift();
    st.decals.push({
      x: Math.round(x),
      y: Math.round(PTD.Renderer.GROUND_Y + (Math.random() - 0.5) * 14),
      w: Math.round(size * 2.2),
      h: Math.max(2, Math.round(size * 0.72)),
      color
    });
  }

  function update(dt, player, onSkySwordImpact, onOrbCollected, onMineExplode, onCloneStrike) {
    const floorY = PTD.Renderer.GROUND_Y;
    if (st.impactFrames > 0) st.impactFrames--;

    for (let i = st.sparks.length - 1; i >= 0; i--) {
      const p = st.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        st.sparks.splice(i, 1);
        continue;
      }
      p.vy += 880 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y >= floorY) {
        p.y = floorY;
        p.vy = -Math.abs(p.vy) * 0.4;
        p.vx *= 0.68;
      }
    }

    for (let i = st.slashes.length - 1; i >= 0; i--) {
      st.slashes[i].life -= dt;
      if (st.slashes[i].life <= 0) st.slashes.splice(i, 1);
    }
    for (let i = st.burstSprites.length - 1; i >= 0; i--) {
      st.burstSprites[i].life -= dt;
      if (st.burstSprites[i].life <= 0) st.burstSprites.splice(i, 1);
    }
    for (let i = st.beams.length - 1; i >= 0; i--) {
      st.beams[i].life -= dt;
      if (st.beams[i].life <= 0) st.beams.splice(i, 1);
    }

    for (let i = st.rings.length - 1; i >= 0; i--) {
      const r = st.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        st.rings.splice(i, 1);
        continue;
      }
      const p = 1 - r.life / r.maxLife;
      r.r = 8 + (r.maxR - 8) * (1 - Math.pow(1 - p, 3));
    }

    for (let i = st.skySwords.length - 1; i >= 0; i--) {
      const sw = st.skySwords[i];
      if (sw.delay > 0) {
        sw.delay -= dt;
        continue;
      }
      if (!sw.impacted) {
        const dx = sw.targetX - sw.x;
        const dy = sw.targetY - sw.y;
        const dist = Math.hypot(dx, dy);
        const step = 2050 * dt;
        if (dist <= step) {
          sw.x = sw.targetX;
          sw.y = sw.targetY;
          sw.impacted = true;
          spawnRing(sw.targetX, sw.targetY - 12, 86, sw.color, 4.5, true);
          spawnDust(sw.targetX, sw.targetY, 0, 1.0);
          if (onSkySwordImpact) onSkySwordImpact(sw.targetX, sw.targetY);
        } else {
          sw.x += (dx / dist) * step;
          sw.y += (dy / dist) * step;
        }
      } else {
        sw.life -= dt;
        if (sw.life <= 0) st.skySwords.splice(i, 1);
      }
    }

    for (let i = st.dust.length - 1; i >= 0; i--) {
      const d = st.dust[i];
      d.life -= dt;
      if (d.life <= 0) {
        st.dust.splice(i, 1);
        continue;
      }
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vx *= 0.92;
      d.size += 12 * dt;
    }

    for (let i = st.blood.length - 1; i >= 0; i--) {
      const b = st.blood[i];
      b.life -= dt;
      if (b.life <= 0) {
        st.blood.splice(i, 1);
        continue;
      }
      b.vy += 1050 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y >= floorY) {
        addWorldDecal(b.x, b.size, b.color);
        st.blood.splice(i, 1);
      }
    }

    for (let i = st.damageNums.length - 1; i >= 0; i--) {
      const dn = st.damageNums[i];
      dn.life -= dt;
      if (dn.life <= 0) {
        st.damageNums.splice(i, 1);
        continue;
      }
      dn.vy += 680 * dt;
      dn.x += dn.vx * dt;
      dn.y += dn.vy * dt;
    }

    const px = player.x;
    const py = player.y - 84;
    for (let i = st.orbs.length - 1; i >= 0; i--) {
      const o = st.orbs[i];
      o.age += dt;
      if (o.age < o.delay) {
        o.vy += 760 * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        if (o.y >= floorY - 6) {
          o.y = floorY - 6;
          o.vy = -Math.abs(o.vy) * 0.48;
          o.vx *= 0.72;
        }
      } else {
        const dx = px - o.x;
        const dy = py - o.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 28) {
          st.orbSeq = (st.orbSeq + 1) % 9;
          PTD.Audio.playOrbPickup(st.orbSeq);
          if (onOrbCollected) onOrbCollected(o.kind, o.amount || 1);
          st.sparks.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 130,
            vy: -90 - Math.random() * 80,
            size: 3.5,
            color: o.color,
            life: 0.16,
            maxLife: 0.16
          });
          st.orbs.splice(i, 1);
          continue;
        }
        const pull = 840 + (o.age - o.delay) * 1450;
        o.vx += ((dx / dist) * pull - o.vx) * Math.min(1, dt * 11);
        o.vy += ((dy / dist) * pull - o.vy) * Math.min(1, dt * 11);
        o.x += o.vx * dt;
        o.y += o.vy * dt;
      }
    }

    for (let i = st.callouts.length - 1; i >= 0; i--) {
      const c = st.callouts[i];
      c.life -= dt;
      c.y += c.vy * dt;
      c.vy *= 0.9;
      if (c.life <= 0) st.callouts.splice(i, 1);
    }
    for (let i = st.afterimages.length - 1; i >= 0; i--) {
      st.afterimages[i].life -= dt;
      if (st.afterimages[i].life <= 0) st.afterimages.splice(i, 1);
    }
    for (let i = st.enemyAfterimages.length - 1; i >= 0; i--) {
      st.enemyAfterimages[i].life -= dt;
      if (st.enemyAfterimages[i].life <= 0) st.enemyAfterimages.splice(i, 1);
    }
    for (let i = st.telegraphs.length - 1; i >= 0; i--) {
      st.telegraphs[i].life -= dt;
      if (st.telegraphs[i].life <= 0) st.telegraphs.splice(i, 1);
    }
    for (let i = st.shadowSmoke.length - 1; i >= 0; i--) {
      const sm = st.shadowSmoke[i];
      sm.life -= dt;
      if (sm.life <= 0) {
        st.shadowSmoke.splice(i, 1);
        continue;
      }
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.vx *= 0.91;
      sm.vy *= 0.91;
      sm.rot += sm.vrot * dt;
      sm.size += (sm.isFeather ? 0 : 18) * dt;
    }
    for (let i = st.mines.length - 1; i >= 0; i--) {
      const m = st.mines[i];
      m.life -= dt;
      if (m.life <= 0) {
        st.mines.splice(i, 1);
        spawnRing(m.x, m.y - 24, m.radius * 1.25, m.color, 6, true);
        spawnRing(m.x, m.y - 24, m.radius * 0.72, "#ffffff", 3.5, false);
        spawnBeam(m.x, m.y, m.x, m.y - 220, m.color, 26);
        spawnShadowSmoke(m.x, m.y, m.color, 16);
        if (onMineExplode) onMineExplode(m);
      }
    }
    for (let i = st.shadowClones.length - 1; i >= 0; i--) {
      const cl = st.shadowClones[i];
      if (cl.phase === "charge") {
        cl.timer -= dt;
        if (cl.timer <= 0) {
          cl.phase = "dash";
          cl.timer = 0.24;
          spawnBeam(cl.x, cl.y - 88, cl.targetX, cl.y - 88, cl.color, 16);
          spawnShadowSmoke(cl.x, cl.y, cl.color, 10);
          PTD.Audio.playShadowBlink(true);
        }
      } else if (cl.phase === "dash") {
        cl.timer -= dt;
        const speed = 1750;
        const step = cl.facing * speed * dt;
        cl.x += step;
        cl.afterTick += dt;
        if (cl.afterTick >= 0.024) {
          cl.afterTick = 0;
          spawnEnemyAfterimage(
            {
              x: cl.x,
              y: cl.y,
              facing: cl.facing,
              spec: { spriteId: cl.spriteId, baseH: cl.baseH, humanSprite: true, color: cl.color },
              isBoss: true,
              animRot: 0.32,
              animSx: 1.18,
              animSy: 0.9
            },
            cl.color,
            0.18
          );
        }
        if (!cl.hitDone && onCloneStrike) {
          if (onCloneStrike(cl)) cl.hitDone = true;
        }
        const passed = cl.facing > 0 ? cl.x >= cl.targetX : cl.x <= cl.targetX;
        if (passed || cl.timer <= 0) {
          cl.phase = "fade";
          cl.timer = 0.18;
          spawnShadowSmoke(cl.x, cl.y, cl.color, 8);
        }
      } else {
        cl.timer -= dt;
        if (cl.timer <= 0) st.shadowClones.splice(i, 1);
      }
    }

    if (st.flashAlpha > 0) st.flashAlpha = Math.max(0, st.flashAlpha - dt * 3.8);
    if (st.vignetteAlpha > 0) st.vignetteAlpha = Math.max(0, st.vignetteAlpha - dt * 1.4);
    if (st.cutin) {
      st.cutin.life -= dt;
      if (st.cutin.life <= 0) st.cutin = null;
    }
  }

  function renderDecals(ctx, camX) {
    ctx.save();
    ctx.globalAlpha = 0.62;
    const minX = camX - 40;
    const maxX = camX + LW + 40;
    for (const d of st.decals) {
      if (d.x < minX || d.x > maxX) continue;
      ctx.fillStyle = d.color;
      ctx.fillRect(d.x, d.y, d.w, d.h);
    }
    ctx.restore();
  }

  function renderAfterimages(ctx, heroDef, timeSec) {
    for (const a of st.afterimages) {
      const alpha = (a.life / a.maxLife) * 0.45;
      PTD.Renderer.renderHero(ctx, a.snapshot, heroDef, timeSec, alpha, a.color);
    }
    if (PTD.Renderer.renderEnemyGhost) {
      for (const ea of st.enemyAfterimages) {
        const alpha = (ea.life / ea.maxLife) * 0.56;
        PTD.Renderer.renderEnemyGhost(ctx, ea, alpha);
      }
    }
  }

  function renderWorldEffects(ctx) {
    // Shadow Smoke & Silver Feathers (Endgame Assassin Vanish / Blink)
    if (st.shadowSmoke.length > 0) {
      ctx.save();
      for (const sm of st.shadowSmoke) {
        const alpha = Math.pow(sm.life / sm.maxLife, 0.75);
        ctx.save();
        ctx.translate(sm.x, sm.y);
        ctx.rotate(sm.rot);
        ctx.globalAlpha = sm.isFeather ? alpha * 0.92 : alpha * 0.52;
        if (sm.isFeather) {
          ctx.fillStyle = sm.color === "#1d102c" ? "#e8d6ff" : sm.color;
          ctx.shadowColor = "#c88aff";
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(sm.size * 0.7, 0);
          ctx.quadraticCurveTo(0, -sm.size * 0.24, -sm.size * 0.7, 0);
          ctx.quadraticCurveTo(0, sm.size * 0.24, sm.size * 0.7, 0);
          ctx.fill();
        } else {
          ctx.fillStyle = sm.color;
          ctx.beginPath();
          ctx.arc(0, 0, sm.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Crisp Glowing Laser Sightlines & Clone Kill-Lanes (Telegraphs)
    if (st.telegraphs.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const tg of st.telegraphs) {
        const prog = 1 - tg.life / tg.maxLife;
        const pulse = 0.55 + 0.45 * Math.sin(prog * 28);
        ctx.strokeStyle = tg.color;
        ctx.shadowColor = tg.color;
        ctx.shadowBlur = 12;
        ctx.globalAlpha = (0.35 + 0.55 * prog) * pulse;
        ctx.lineWidth = tg.width * (1.35 - prog * 0.45);
        ctx.setLineDash([12, 7]);
        ctx.beginPath();
        ctx.moveTo(tg.x1, tg.y1);
        ctx.lineTo(tg.x2, tg.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.75 * pulse;
        ctx.beginPath();
        ctx.arc(tg.x2, tg.y2, 4 + prog * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Delayed Shadow Rupture Mines (Purple Rune Countdown Circles on Floor)
    if (st.mines.length > 0) {
      ctx.save();
      for (const m of st.mines) {
        const frac = Math.max(0, m.life / m.maxLife);
        const urg = 1 - frac;
        const pulse = 0.72 + 0.28 * Math.sin(urg * 34);
        ctx.save();
        ctx.translate(m.x, m.y);
        // Danger zone floor ellipse
        ctx.fillStyle = `rgba(180, 72, 255, ${0.14 + urg * 0.24})`;
        ctx.beginPath();
        ctx.ellipse(0, -2, m.radius, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        // Outer warning ring + shrinking countdown inner ring
        ctx.strokeStyle = urg > 0.72 ? "#ff4d79" : m.color;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = m.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.ellipse(0, -2, m.radius, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -2, Math.max(6, m.radius * frac), Math.max(2, 18 * frac), 0, 0, Math.PI * 2);
        ctx.stroke();
        // Floating glowing rune crystal core
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = urg > 0.72 ? "#ff5c8a" : "#d8a8ff";
        const cy = -18 - Math.sin(urg * 14) * 5;
        ctx.beginPath();
        ctx.moveTo(0, cy - 11 * pulse);
        ctx.lineTo(8 * pulse, cy);
        ctx.lineTo(0, cy + 11 * pulse);
        ctx.lineTo(-8 * pulse, cy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // Boss Spectral Shadow Clones (Phase 2 Silver-Mask Dual Cross Execution!)
    if (st.shadowClones.length > 0 && PTD.Renderer.renderEnemyGhost) {
      for (const cl of st.shadowClones) {
        if (cl.phase === "charge") {
          const prog = 1 - cl.timer / cl.maxCharge;
          // Draw blazing horizontal kill-lane telegraph
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = prog > 0.72 ? "#ff4769" : cl.color;
          ctx.shadowColor = cl.color;
          ctx.shadowBlur = 14;
          ctx.lineWidth = 3 + prog * 4;
          ctx.globalAlpha = 0.45 + prog * 0.45;
          ctx.beginPath();
          ctx.moveTo(cl.x, cl.y - 88);
          ctx.lineTo(cl.targetX, cl.y - 88);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();

          // Render crouching spectral clone ghost
          PTD.Renderer.renderEnemyGhost(
            ctx,
            {
              x: cl.x,
              y: cl.y,
              facing: cl.facing,
              spec: { spriteId: cl.spriteId, baseH: cl.baseH, humanSprite: true, color: cl.color },
              isBoss: true,
              rot: -0.22 * prog,
              sx: 1 - 0.08 * prog,
              sy: 1 + 0.06 * prog,
              bobY: 8 * prog,
              color: prog > 0.72 ? "#ff6699" : cl.color
            },
            0.55 + prog * 0.3
          );
        } else {
          const alpha = cl.phase === "dash" ? 0.85 : Math.max(0, cl.timer / 0.18) * 0.6;
          PTD.Renderer.renderEnemyGhost(
            ctx,
            {
              x: cl.x,
              y: cl.y,
              facing: cl.facing,
              spec: { spriteId: cl.spriteId, baseH: cl.baseH, humanSprite: true, color: cl.color },
              isBoss: true,
              rot: 0.34,
              sx: 1.24,
              sy: 0.88,
              bobY: 0,
              color: "#e6b8ff"
            },
            alpha
          );
        }
      }
    }

    // Dust
    ctx.save();
    for (const d of st.dust) {
      ctx.fillStyle = `rgba(210, 202, 184, ${(d.life / d.maxLife) * 0.42})`;
      const s = Math.round(d.size);
      ctx.fillRect(Math.round(d.x - s / 2), Math.round(d.y - s / 2), s, Math.round(s * 0.72));
    }
    ctx.restore();

    // Painterly Tapered Crescent Anime Slashes (auto-uses external PNG texture if dropped into ../assets/vfx/!)
    const drawTaperedCrescent = (rad, a0, a1, maxW, fillCol, outerInk) => {
      const steps = 16;
      const outerPts = [];
      const innerPts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const ang = a0 + (a1 - a0) * t;
        // Razor-sharp pointed tail tapering to sweeping thick anime leading blade edge!
        const w = maxW * Math.pow(Math.sin(t * Math.PI), 0.72) * (0.45 + 0.65 * t);
        const rOut = rad + w * 0.52;
        const rIn = Math.max(8, rad - w * 0.48);
        outerPts.push([Math.cos(ang) * rOut, Math.sin(ang) * rOut]);
        innerPts.push([Math.cos(ang) * rIn, Math.sin(ang) * rIn]);
      }
      ctx.beginPath();
      ctx.moveTo(outerPts[0][0], outerPts[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(outerPts[i][0], outerPts[i][1]);
      for (let i = steps; i >= 0; i--) ctx.lineTo(innerPts[i][0], innerPts[i][1]);
      ctx.closePath();
      if (outerInk) {
        ctx.strokeStyle = outerInk;
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }
      ctx.fillStyle = fillCol;
      ctx.fill();
    };

    for (const s of st.slashes) {
      const prog = 1 - s.life / s.maxLife;
      const alpha = Math.pow(s.life / s.maxLife, 0.65);
      const isAssassinSlash = s.style && s.style.startsWith("assassin_");
      const isEnemy = s.style === "enemy" || isAssassinSlash;
      const optTex = isAssassinSlash ? null : PTD.Assets.getOptionalImage(isEnemy ? "../assets/vfx/slash-enemy.png" : "../assets/vfx/slash-gold.png");

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.facing, 0.82);
      ctx.globalAlpha = alpha;

      if (optTex) {
        const sz = s.radius * 2.55 * (0.86 + prog * 0.24);
        ctx.rotate((s.startA + s.endA) * 0.5);
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(optTex, -sz / 2, -sz / 2, sz, sz);
      } else {
        const sweepStart = s.startA + (s.endA - s.startA) * Math.max(0, prog - 0.15) * 0.6;
        const sweepEnd = s.startA + (s.endA - s.startA) * Math.min(1, 0.35 + prog * 1.15);
        const thick = s.thick * (0.52 + 0.65 * alpha);

        // 1. Dark anime ink silhouette rim for crisp painterly contrast against bright daylight maps!
        drawTaperedCrescent(s.radius, sweepStart, sweepEnd, thick * 1.12, s.color, isEnemy ? "#26080d" : "#261a08");

        // 2. Additive glowing aura + jagged inner brush streak!
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 18;
        drawTaperedCrescent(s.radius + 3, sweepStart, sweepEnd, thick * 0.86, s.color, null);
        // Razor white-hot leading core edge
        drawTaperedCrescent(s.radius + thick * 0.2, sweepStart + (sweepEnd - sweepStart) * 0.18, sweepEnd, thick * 0.34, "#ffffff", null);
        // Secondary kinetic wind trail arc
        ctx.globalAlpha = alpha * 0.55;
        drawTaperedCrescent(s.radius - thick * 0.55, sweepStart, sweepEnd - (sweepEnd - sweepStart) * 0.12, thick * 0.24, "#fff6d6", null);
      }
      ctx.restore();
    }

    // Hand-Painted Radial Anime Sword-Clash Hit Burst Sprite (../assets/vfx/hit-burst.png)!
    const burstImg = PTD.Assets.getImage("../assets/vfx/hit-burst.png");
    if (burstImg && burstImg.complete && burstImg.naturalWidth > 0 && st.burstSprites.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.imageSmoothingEnabled = true;
      for (const bs of st.burstSprites) {
        const prog = 1 - bs.life / bs.maxLife;
        const scale = 0.58 + Math.pow(prog, 0.5) * 0.72;
        const sz = bs.size * scale;
        ctx.save();
        ctx.globalAlpha = Math.pow(bs.life / bs.maxLife, 0.75);
        ctx.translate(bs.x, bs.y);
        ctx.rotate(bs.rot + prog * 0.35);
        ctx.drawImage(burstImg, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }
      ctx.restore();
    }

    // Beams
    for (const b of st.beams) {
      const alpha = b.life / b.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = b.width * alpha;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, b.width * 0.35 * alpha);
      ctx.stroke();
      ctx.restore();
    }

    // Sky Swords
    for (const sw of st.skySwords) {
      if (sw.delay > 0) continue;
      const alpha = sw.impacted ? Math.min(1, sw.life / 0.35) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sw.x, sw.y);
      ctx.rotate(0.32);
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = sw.color;
      ctx.fillRect(-5, -112, 10, 106);
      ctx.fillStyle = "#fffdf2";
      ctx.fillRect(-2, -108, 4, 100);
      ctx.fillStyle = "#f5b83d";
      ctx.fillRect(-16, -116, 32, 6);
      ctx.fillRect(-3, -130, 6, 14);
      if (sw.impacted && sw.life > 0.35) {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(255, 224, 120, ${(sw.life - 0.35) * 1.4})`;
        ctx.fillRect(-20, -340, 40, 340);
      }
      ctx.restore();
    }

    // Blood
    ctx.save();
    for (const b of st.blood) {
      ctx.fillStyle = b.color;
      const sz = Math.round(b.size);
      ctx.fillRect(Math.round(b.x), Math.round(b.y), sz, sz);
    }
    ctx.restore();

    // Rings
    for (const r of st.rings) {
      const alpha = r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(1, r.thick * alpha);
      ctx.shadowColor = r.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
      if (r.cross && alpha > 0.3) {
        const fl = r.maxR * 0.78 * alpha;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(r.x - fl, r.y - 2, fl * 2, 4);
        ctx.fillRect(r.x - 2, r.y - fl * 0.7, 4, fl * 1.4);
      }
      ctx.restore();
    }

    // Magnetized 4-Color Experience Crystals (Diamond Facets) & Gold Coins!
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const o of st.orbs) {
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = o.color;
      if (o.shape === "crystal") {
        const s = o.size;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y - s * 1.25);
        ctx.lineTo(o.x + s * 0.9, o.y);
        ctx.lineTo(o.x, o.y + s * 1.25);
        ctx.lineTo(o.x - s * 0.9, o.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(o.x, o.y - s * 0.55);
        ctx.lineTo(o.x + s * 0.36, o.y);
        ctx.lineTo(o.x, o.y + s * 0.55);
        ctx.lineTo(o.x - s * 0.36, o.y);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(Math.round(o.x - 1.5), Math.round(o.y - 2), 3, 4);
      }
    }
    ctx.restore();

    // Sparks
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of st.sparks) {
      const alpha = Math.min(1, p.life / 0.2);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      const sz = Math.max(2, Math.round(p.size));
      ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1.5, sz * 0.55);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02);
      ctx.stroke();
    }
    ctx.restore();

    // Damage Numbers
    for (const dn of st.damageNums) {
      const alpha = Math.min(1, (dn.life / dn.maxLife) * 1.6);
      const pop = dn.life > dn.maxLife - 0.08 ? 1.28 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = "center";
      const fs = Math.round(22 * dn.scale * pop);
      ctx.font = `900 ${fs}px Impact, "Arial Black", "Microsoft YaHei", sans-serif`;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = "#120f1a";
      ctx.strokeText(dn.text, Math.round(dn.x), Math.round(dn.y));
      ctx.fillStyle = dn.color;
      ctx.fillText(dn.text, Math.round(dn.x), Math.round(dn.y));
      if (dn.sub) {
        ctx.font = `900 ${Math.round(11 * dn.scale)}px "Microsoft YaHei", sans-serif`;
        ctx.lineWidth = 3;
        ctx.strokeText(dn.sub, Math.round(dn.x), Math.round(dn.y - fs * 0.86));
        ctx.fillStyle = "#fff4bd";
        ctx.fillText(dn.sub, Math.round(dn.x), Math.round(dn.y - fs * 0.86));
      }
      ctx.restore();
    }

    // World-space Callouts (盾反/破防/击破)
    for (const co of st.callouts) {
      const alpha = Math.min(1, (co.life / co.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(21 * co.scale)}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#120f1a";
      ctx.strokeText(co.text, co.x, co.y);
      ctx.fillStyle = co.color;
      ctx.fillText(co.text, co.x, co.y);
      ctx.restore();
    }
  }

  // Screen-space Overlays: Vignette, Flash, Cut-In, Combo Counter & Elongated Stage Radar
  function renderScreenOverlays(ctx, comboCount, comboTimer, comboBounce, timeSec, radarInfo) {
    if (st.vignetteAlpha > 0.01) {
      ctx.save();
      const grad = ctx.createRadialGradient(LW / 2, LH / 2, 160, LW / 2, LH / 2, 540);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, `rgba(10, 6, 16, ${st.vignetteAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, LW, LH);
      ctx.restore();
    }

    if (st.flashAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = st.flashColor;
      ctx.globalAlpha = st.flashAlpha * 0.36;
      ctx.fillRect(0, 0, LW, LH);
      ctx.restore();
    }

    if (st.cutin) {
      PTD.Renderer.renderPortraitCutIn(ctx, st.cutin, timeSec);
    }

    // Elongated ASTLIBRA Multi-Level Mini-Radar (shows platforms + elevated enemy heights!)
    if (radarInfo && radarInfo.worldWidth > 1200) {
      const rw = 264;
      const rh = 22;
      const rx = (LW - rw) / 2;
      const ry = 16;
      ctx.save();
      ctx.fillStyle = "rgba(12, 11, 20, 0.84)";
      ctx.strokeStyle = "rgba(110, 97, 73, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);

      const vx = rx + (radarInfo.camX / radarInfo.worldWidth) * rw;
      const vw = (LW / radarInfo.worldWidth) * rw;
      ctx.fillStyle = "rgba(245, 200, 66, 0.14)";
      ctx.fillRect(vx, ry + 1, vw, rh - 2);

      // Platform & diagonal slope ledges on radar
      if (radarInfo.segments && radarInfo.segments.length) {
        ctx.strokeStyle = "rgba(224, 192, 128, 0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const seg of radarInfo.segments) {
          const sx1 = rx + (seg.x1 / radarInfo.worldWidth) * rw;
          const sx2 = rx + (seg.x2 / radarInfo.worldWidth) * rw;
          const sy1 = ry + 3 + Math.max(0, Math.min(1, (seg.y1 - 210) / 240)) * (rh - 6);
          const sy2 = ry + 3 + Math.max(0, Math.min(1, (seg.y2 - 210) / 240)) * (rh - 6);
          ctx.moveTo(sx1, sy1);
          ctx.lineTo(sx2, sy2);
        }
        ctx.stroke();
      }

      // Red dots for living enemies (positioned by X and elevation Y!)
      ctx.fillStyle = "#ef4444";
      for (const ep of radarInfo.enemies) {
        const dx = rx + Math.max(2, Math.min(rw - 4, (ep.x / radarInfo.worldWidth) * rw));
        const dy = ry + 2 + Math.max(0, Math.min(1, (ep.y - 210) / 240)) * (rh - 8);
        ctx.fillRect(Math.round(dx), Math.round(dy), 3, 5);
      }

      // Bright gold marker for hero position (X + elevation Y!)
      const px = rx + Math.max(2, Math.min(rw - 4, (radarInfo.playerX / radarInfo.worldWidth) * rw));
      const py = ry + 2 + Math.max(0, Math.min(1, ((radarInfo.playerY || 446) - 210) / 240)) * (rh - 9);
      ctx.fillStyle = "#fff4bd";
      ctx.fillRect(Math.round(px - 2), Math.round(py), 5, 7);

      if (radarInfo.dirHint) {
        ctx.font = '800 12px "Microsoft YaHei", sans-serif';
        ctx.textAlign = "center";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "#120d18";
        const hintY = PTD.Dungeon && PTD.Dungeon.state.active ? 86 : ry + rh + 16;
        ctx.strokeText(radarInfo.dirHint, LW / 2, hintY);
        ctx.fillStyle = "#ffd859";
        ctx.fillText(radarInfo.dirHint, LW / 2, hintY);
      }
      ctx.restore();
    }

    // Live Spring-Bounce Combo Counter
    if (comboCount >= 2 && comboTimer > 0) {
      const rank =
        comboCount >= 45
          ? { name: "赞美明天!!", col: "#ff5c6c" }
          : comboCount >= 28
          ? { name: "灰灯无双!", col: "#ffd859" }
          : comboCount >= 14
          ? { name: "一线极意", col: "#ff9b42" }
          : comboCount >= 6
          ? { name: "连斩爽快", col: "#78e6ff" }
          : { name: "连击中", col: "#f5efdc" };

      ctx.save();
      const sc = 1 + comboBounce * 0.28;
      ctx.translate(LW - 34, 140);
      ctx.scale(sc, sc);
      ctx.textAlign = "right";
      ctx.font = '900 46px Impact, "Arial Black", sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#120f1a";
      ctx.strokeText(`${comboCount}`, 0, 0);
      ctx.fillStyle = rank.col;
      ctx.fillText(`${comboCount}`, 0, 0);

      ctx.font = '800 13px "Microsoft YaHei", sans-serif';
      ctx.lineWidth = 3;
      ctx.strokeText(`HITS · ${rank.name}`, 0, 20);
      ctx.fillStyle = "#fff8dc";
      ctx.fillText(`HITS · ${rank.name}`, 0, 20);

      const barW = 116;
      const frac = Math.min(1, comboTimer / 2.6);
      ctx.fillStyle = "rgba(18, 18, 24, 0.72)";
      ctx.fillRect(-barW, 26, barW, 5);
      ctx.fillStyle = rank.col;
      ctx.fillRect(-barW * frac, 26, barW * frac, 5);
      ctx.restore();
    }
  }

  function renderShockwaves(ctx, list, timeSec) {
    if (!list || list.length === 0) return;
    const optWave = PTD.Assets.getOptionalImage("../assets/vfx/shockwave.png");
    for (const w of list) {
      if (PTD.Field.drawHazard(ctx, w, PTD.Renderer.GROUND_Y) || w.delay > 0) continue;
      ctx.save();
      ctx.translate(w.x, PTD.Renderer.GROUND_Y);
      ctx.scale(w.dir, 1);

      if (optWave) {
        ctx.globalCompositeOperation = "lighter";
        const wh = 128;
        const ww = wh * (optWave.naturalWidth / optWave.naturalHeight);
        ctx.drawImage(optWave, -ww * 0.55, -wh + 8, ww, wh);
      } else {
        const h = 92 + Math.sin(timeSec * 38) * 10;
        // Dark ink base silhouette for painterly punch
        ctx.fillStyle = "#240a0e";
        ctx.beginPath();
        ctx.moveTo(34, 2);
        ctx.quadraticCurveTo(22, -h * 0.78, -22, -h * 1.04);
        ctx.quadraticCurveTo(2, -h * 0.48, -32, 2);
        ctx.closePath();
        ctx.fill();

        // Blazing layered crimson-gold flame crest
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = w.color || "#ff4d38";
        ctx.shadowBlur = 20;
        ctx.fillStyle = w.color || "#ff4d38";
        ctx.beginPath();
        ctx.moveTo(30, 0);
        ctx.quadraticCurveTo(20, -h * 0.75, -18, -h);
        ctx.quadraticCurveTo(6, -h * 0.48, -26, 0);
        ctx.closePath();
        ctx.fill();

        // Trailing secondary jagged ember plume
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(-16, -h * 0.52, -46, -h * 0.64);
        ctx.quadraticCurveTo(-24, -h * 0.25, -42, 0);
        ctx.closePath();
        ctx.fill();

        // White-hot leading blade edge + ground debris chips
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff6cf";
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.quadraticCurveTo(16, -h * 0.66, -8, -h * 0.88);
        ctx.quadraticCurveTo(6, -h * 0.44, -6, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  PTD.VFX = {
    state: st,
    clearAll,
    clearDecals,
    triggerImpactFrames,
    spawnSlash,
    spawnBeam,
    spawnHitBurst,
    spawnKillExplosion,
    spawnSkySword,
    spawnDamageNumber,
    spawnRing,
    spawnDust,
    spawnCallout,
    spawnCutin,
    spawnAfterimage,
    spawnEnemyAfterimage,
    spawnTelegraphLine,
    spawnShadowSmoke,
    spawnShadowMine,
    spawnShadowClone,
    update,
    renderDecals,
    renderAfterimages,
    renderWorldEffects,
    renderShockwaves,
    renderScreenOverlays
  };
})(window.PTD);
