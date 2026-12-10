/* World-Space Scrolling VFX Engine: Slashes, Beams, Sky Swords, World Blood Decals, Orbs & Radar */
window.PTD = window.PTD || {};

(function (PTD) {
  const LW = 960;
  const LH = 540;

  const st = {
    decals: [],
    sparks: [],
    slashes: [],
    beams: [],
    rings: [],
    skySwords: [],
    dust: [],
    blood: [],
    damageNums: [],
    orbs: [],
    afterimages: [],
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
    st.beams.length = 0;
    st.rings.length = 0;
    st.skySwords.length = 0;
    st.dust.length = 0;
    st.blood.length = 0;
    st.damageNums.length = 0;
    st.orbs.length = 0;
    st.afterimages.length = 0;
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
    }

    st.slashes.push({ x, y, facing, radius, startA, endA, color, thick, life: dur, maxLife: dur });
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

  function spawnKillExplosion(x, y, orbCount, isBoss, accentCol) {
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

    const n = Math.min(orbCount || 4, Math.max(1, 110 - st.orbs.length));
    for (let i = 0; i < n; i++) {
      const isSt = i % 2 === 0;
      st.orbs.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 32,
        vx: (Math.random() - 0.5) * 280,
        vy: -190 - Math.random() * 230,
        kind: isSt ? "st" : "hp",
        color: isSt ? "#64d8ff" : "#ffd966",
        age: 0,
        delay: 0.22 + Math.random() * 0.26,
        size: isBoss ? 6 : 4.4
      });
    }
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
        doubleJumpSpin: player.doubleJumpSpin || 0,
        landSquashTimer: 0
      },
      color: heroDef.accent,
      life: 0.16,
      maxLife: 0.16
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

  function update(dt, player, onSkySwordImpact, onOrbCollected) {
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
          if (onOrbCollected) onOrbCollected(o.kind);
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
  }

  function renderWorldEffects(ctx) {
    // Dust
    ctx.save();
    for (const d of st.dust) {
      ctx.fillStyle = `rgba(210, 202, 184, ${(d.life / d.maxLife) * 0.42})`;
      const s = Math.round(d.size);
      ctx.fillRect(Math.round(d.x - s / 2), Math.round(d.y - s / 2), s, Math.round(s * 0.72));
    }
    ctx.restore();

    // Slashes
    for (const s of st.slashes) {
      const alpha = Math.pow(s.life / s.maxLife, 0.7);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(s.facing, 0.8);
      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.thick * (0.45 + 0.55 * alpha);
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, s.startA, s.endA, s.endA < s.startA);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2.5, s.thick * 0.28 * alpha);
      ctx.beginPath();
      ctx.arc(0, 0, s.radius + s.thick * 0.14, s.startA, s.endA, s.endA < s.startA);
      ctx.stroke();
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

    // Magnetized Orbs
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const o of st.orbs) {
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(Math.round(o.x - 1.5), Math.round(o.y - 1.5), 3, 3);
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

    // Elongated ASTLIBRA Bridge Mini-Radar (top-center when in 5600px Goblin stage)
    if (radarInfo && radarInfo.worldWidth > 1800) {
      const rw = 260;
      const rh = 18;
      const rx = (LW - rw) / 2;
      const ry = 18;
      ctx.save();
      ctx.fillStyle = "rgba(12, 11, 20, 0.82)";
      ctx.strokeStyle = "rgba(110, 97, 73, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);

      // Visible camera viewport window highlight
      const vx = rx + (radarInfo.camX / radarInfo.worldWidth) * rw;
      const vw = (LW / radarInfo.worldWidth) * rw;
      ctx.fillStyle = "rgba(245, 200, 66, 0.14)";
      ctx.fillRect(vx, ry + 1, vw, rh - 2);

      // Red dots for every living goblin distributed across the 5600px bridge
      ctx.fillStyle = "#ef4444";
      for (const ex of radarInfo.enemyXs) {
        const dx = rx + Math.max(2, Math.min(rw - 4, (ex / radarInfo.worldWidth) * rw));
        ctx.fillRect(Math.round(dx), ry + 6, 3, 6);
      }

      // Bright gold marker for hero position
      const px = rx + Math.max(2, Math.min(rw - 4, (radarInfo.playerX / radarInfo.worldWidth) * rw));
      ctx.fillStyle = "#fff4bd";
      ctx.fillRect(Math.round(px - 2), ry + 3, 5, 12);

      // Direction hint if player cleared local area and stragglers exist
      if (radarInfo.dirHint) {
        ctx.font = '700 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffd859";
        ctx.fillText(radarInfo.dirHint, LW / 2, ry + rh + 14);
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
    for (const w of list) {
      if(PTD.Field.drawHazard(ctx,w,PTD.Renderer.GROUND_Y) || w.delay>0)continue;
      ctx.save();
      ctx.translate(Math.round(w.x), Math.round(PTD.Renderer.GROUND_Y));
      ctx.scale(w.dir, 1);
      ctx.globalCompositeOperation = "lighter";
      ctx.shadowColor = w.color || "#ff4d38";
      ctx.shadowBlur = 18;

      // Blazing crescent ground wave
      const h = 84 + Math.sin(timeSec * 36) * 8;
      ctx.fillStyle = w.color || "#ff4d38";
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.quadraticCurveTo(18, -h * 0.72, -16, -h);
      ctx.quadraticCurveTo(4, -h * 0.45, -24, 0);
      ctx.closePath();
      ctx.fill();

      // White-hot inner edge
      ctx.fillStyle = "#fff4bd";
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.quadraticCurveTo(14, -h * 0.62, -6, -h * 0.84);
      ctx.quadraticCurveTo(4, -h * 0.42, -6, 0);
      ctx.closePath();
      ctx.fill();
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
    update,
    renderDecals,
    renderAfterimages,
    renderWorldEffects,
    renderShockwaves,
    renderScreenOverlays
  };
})(window.PTD);
