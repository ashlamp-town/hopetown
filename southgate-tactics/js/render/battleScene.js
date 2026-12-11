/**
 * Hope Town / 希望镇 — Official New-Model GBA Side-View Battle Cut-In Renderer
 *
 * Uses 100% official Hope Town new-model 9-frame battle animations for ALL 6 classes:
 * - Left side (Enemy facing RIGHT): stand-{class}-r*.webp
 * - Right side (Player facing LEFT): stand-{class}-l*.webp
 * - Official Hope Town battle-bg-*.webp pixel backdrops & OGG combat SFX
 */

import { pickText, t } from '../i18n.js?v=20261211c';
import { sound } from '../engine/audio.js?v=20261211c';

const spriteCache = new Map();
function getImg(src) {
  if (!src) return null;
  let img = spriteCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    spriteCache.set(src, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

function getPoseSrc(unit, faceRight, pose) {
  if (unit.battleSpriteSrc) {
    return unit.battleSpriteSrc;
  }
  const cls = unit.battleSpriteClass || unit.classId || 'sword';
  const dir = faceRight ? 'r' : 'l';
  if (!pose || pose === 'idle') {
    return `assets/units/heroes/stand-${cls}-${dir}.webp`;
  }
  return `assets/units/heroes/stand-${cls}-${dir}-${pose}.webp`;
}

function preloadUnitPoses(unit, faceRight) {
  if (unit.battleSpriteSrc) {
    getImg(unit.battleSpriteSrc);
    return;
  }
  ['idle', 'prep', 'dash', 'atk', 'dodge', 'crit', 'crit1', 'crit2', 'crit3'].forEach(p => {
    getImg(getPoseSrc(unit, faceRight, p));
  });
}

function getBattleTintFilter(unit) {
  switch (unit.factionTint) {
    case 'ally':        return 'hue-rotate(190deg) saturate(1.12) brightness(0.98)';
    case 'bandit':      return 'hue-rotate(-36deg) saturate(1.32) brightness(0.90)';
    case 'bandit_boss': return 'hue-rotate(-46deg) saturate(1.48) contrast(1.08) brightness(0.86)';
    case 'kingdom':     return 'hue-rotate(-24deg) saturate(1.26) contrast(1.05)';
    case 'regent':      return 'hue-rotate(-42deg) saturate(1.40) brightness(0.82) contrast(1.12)';
    case 'bounty':      return 'hue-rotate(-14deg) saturate(0.92) brightness(0.84) contrast(1.10)';
    case 'assassin':    return 'grayscale(48%) hue-rotate(225deg) brightness(0.62) contrast(1.25)';
    default:            return 'none';
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export class BattleScenePlayer {
  constructor(overlayEl, canvasEl) {
    this.overlay = overlayEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.W = 720;
    this.H = 400;
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    this.fastForward = false;
    this.running = false;
    this.rafId = null;

    this.overlay.addEventListener('click', () => {
      if (this.running) this.fastForward = true;
    });
  }

  async play({ attacker, defender, result, bgUrl }) {
    this.running = true;
    this.fastForward = false;

    const playerIsAttacker = attacker.faction === 'player';
    const rightUnit = playerIsAttacker ? attacker : defender; // Player on right, facing LEFT (-l)
    const leftUnit = playerIsAttacker ? defender : attacker;  // Enemy on left, facing RIGHT (-r)

    preloadUnitPoses(rightUnit, false);
    preloadUnitPoses(leftUnit, true);
    getImg(bgUrl);

    const fAtk = result.forecast.attacker;
    const fDef = result.forecast.defender;
    const rightStats = playerIsAttacker ? fAtk : fDef;
    const leftStats = playerIsAttacker ? fDef : fAtk;

    const state = {
      bgUrl,
      left: {
        unit: leftUnit,
        x: 205,
        homeX: 205,
        y: 256,
        pose: 'idle',
        hp: leftUnit.hp,
        maxHp: leftUnit.maxHp,
        hitFlash: 0,
        alpha: 1,
        stats: leftStats
      },
      right: {
        unit: rightUnit,
        x: 515,
        homeX: 515,
        y: 256,
        pose: 'idle',
        hp: rightUnit.hp,
        maxHp: rightUnit.maxHp,
        hitFlash: 0,
        alpha: 1,
        stats: rightStats
      },
      shake: 0,
      critFlash: 0,
      speedLines: 0,
      banner: null,
      popups: [],
      sparks: [],
      slashArc: null,
      projectile: null,
      ghosts: []
    };

    this.overlay.classList.remove('hidden');
    this._updateDomHud(state);

    let lastTime = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      this._tickEffects(state, dt);
      this._renderFrame(state, now);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);

    const wait = (ms) => sleep(this.fastForward ? Math.min(ms, 45) : ms);

    await wait(320);

    for (const ev of result.events) {
      const actorSideKey = (ev.side === 'attacker')
        ? (playerIsAttacker ? 'right' : 'left')
        : (playerIsAttacker ? 'left' : 'right');
      const targetSideKey = actorSideKey === 'right' ? 'left' : 'right';

      const actor = state[actorSideKey];
      const target = state[targetSideKey];
      const isRanged = ev.weaponType === 'bow';
      const dir = actorSideKey === 'right' ? -1 : 1;

      if (ev.isFollowUp) {
        state.banner = { text: t('followUpText'), color: '#7ee0ff', age: 0 };
        await wait(240);
      }

      if (ev.crit) {
        sound.playSfx('critGlint', 0.65);
        state.banner = { text: t('critText'), color: '#ffd84d', age: 0 };
        state.critFlash = 1.0;
        state.speedLines = 0.85;
        actor.pose = 'crit1';
        await wait(130);
        actor.pose = 'crit2';
        await wait(130);
        actor.pose = 'crit3';
        await wait(140);
      } else {
        actor.pose = 'prep';
        if (isRanged) sound.playSfx('bowDraw', 0.5);
        await wait(190);
      }

      if (isRanged) {
        actor.pose = ev.crit ? 'crit' : 'atk';
        sound.playSwingForWeapon('bow');
        state.projectile = {
          sx: actor.x + dir * 32,
          sy: actor.y - 72,
          tx: target.x,
          ty: target.y - 68,
          progress: 0
        };
        const arrowSteps = this.fastForward ? 3 : 10;
        for (let s = 1; s <= arrowSteps; s++) {
          state.projectile.progress = s / arrowSteps;
          await sleep(18);
        }
        state.projectile = null;
      } else {
        actor.pose = 'dash';
        sound.playStepForMoveType(actor.unit.moveType);
        const strikeX = target.homeX - dir * 88;
        const dashSteps = this.fastForward ? 3 : 8;
        for (let s = 1; s <= dashSteps; s++) {
          const p = s / dashSteps;
          if (s % 2 === 0) {
            state.ghosts.push({
              unit: actor.unit,
              x: actor.x,
              y: actor.y,
              pose: 'dash',
              faceRight: actorSideKey === 'left',
              alpha: 0.42
            });
          }
          actor.x = actor.homeX + (strikeX - actor.homeX) * p;
          await sleep(22);
        }
        actor.pose = ev.crit ? 'crit' : 'atk';
        sound.playSwingForWeapon(ev.weaponType);
      }

      if (!ev.hit) {
        sound.playSfx('miss', 0.58);
        target.pose = 'dodge';
        state.ghosts.push({
          unit: target.unit,
          x: target.x,
          y: target.y,
          pose: 'idle',
          faceRight: targetSideKey === 'left',
          alpha: 0.45
        });
        target.x = target.homeX + dir * 34;
        state.popups.push({ x: target.homeX, y: target.y - 122, text: t('missText'), color: '#a5d8ff', age: 0 });
        await wait(290);
        target.x = target.homeX;
        target.pose = 'idle';
      } else {
        sound.playHitForWeapon(ev.weaponType, ev.crit, ev.noDamage);
        state.slashArc = { x: target.x, y: target.y - 66, dir, crit: ev.crit, age: 0 };
        state.shake = ev.crit ? 15 : (ev.noDamage ? 4 : 8);
        if (ev.crit) state.critFlash = 0.85;
        target.hitFlash = 1.0;

        const sparkCount = ev.crit ? 26 : (ev.noDamage ? 8 : 14);
        const sparkColor = ev.crit ? '#ffd84d' : (ev.noDamage ? '#cbd5e1' : '#fff0b3');
        for (let i = 0; i < sparkCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 90 + Math.random() * (ev.crit ? 260 : 160);
          state.sparks.push({
            x: target.x,
            y: target.y - 68,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 40,
            color: i % 3 === 0 ? '#ff6b6b' : sparkColor,
            life: 0.38 + Math.random() * 0.2,
            size: ev.crit ? 5 : 3.5
          });
        }

        const popText = ev.noDamage ? t('noDmgText') : `-${ev.damage}`;
        const popColor = ev.crit ? '#ffe047' : (ev.noDamage ? '#cbd5e1' : '#ffffff');
        state.popups.push({ x: target.x, y: target.y - 126, text: popText, color: popColor, age: 0 });

        await wait(ev.crit ? 150 : 85);

        const startHp = target.hp;
        const endHp = ev.targetHpAfter;
        const diff = startHp - endHp;
        if (diff > 0) {
          const stepDelay = this.fastForward ? 12 : Math.max(24, Math.min(55, Math.floor(320 / diff)));
          for (let h = startHp - 1; h >= endHp; h--) {
            target.hp = h;
            this._updateDomHud(state);
            if ((startHp - h) % 2 === 1) sound.playSfx('hpTick', 0.25);
            await sleep(stepDelay);
          }
        }
        await wait(160);
      }

      if (!isRanged) {
        actor.pose = 'idle';
        const backSteps = this.fastForward ? 2 : 7;
        const fromX = actor.x;
        for (let s = 1; s <= backSteps; s++) {
          actor.x = fromX + (actor.homeX - fromX) * (s / backSteps);
          await sleep(22);
        }
      } else {
        actor.pose = 'idle';
      }

      if (ev.targetDefeated) {
        sound.playSfx('koFall', 0.6);
        const koSteps = this.fastForward ? 4 : 12;
        for (let s = 1; s <= koSteps; s++) {
          target.alpha = Math.max(0, 1 - s / koSteps);
          await sleep(34);
        }
        await wait(240);
        break;
      }

      await wait(180);
    }

    await wait(240);

    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.overlay.classList.add('hidden');
  }

  _updateDomHud(state) {
    const setSide = (prefix, side) => {
      const nameEl = document.getElementById(`bs-${prefix}-name`);
      const wepEl = document.getElementById(`bs-${prefix}-weapon`);
      const statsEl = document.getElementById(`bs-${prefix}-stats`);
      const hpNumEl = document.getElementById(`bs-${prefix}-hp-num`);
      const hpBarEl = document.getElementById(`bs-${prefix}-hp-bar`);

      if (nameEl) nameEl.textContent = pickText(side.unit.name);
      if (wepEl) {
        const tri = side.stats.triangle?.advantage || 0;
        const triHtml = tri > 0
          ? '<span class="tri-up">▲</span>'
          : tri < 0
            ? '<span class="tri-down">▼</span>'
            : '';
        wepEl.innerHTML = `${pickText(side.unit.weapon?.name)} ${triHtml}`;
      }
      if (statsEl) {
        if (!side.stats.canAttack) {
          statsEl.innerHTML = `<span>${t('hitLabel')} --</span><span>${t('dmgLabel')} --</span><span>${t('critLabel')} --</span>`;
        } else {
          statsEl.innerHTML = `
            <span>${t('hitLabel')} <b>${side.stats.hit}</b></span>
            <span>${t('dmgLabel')} <b>${side.stats.dmg}</b></span>
            <span>${t('critLabel')} <b>${side.stats.crit}</b></span>
          `;
        }
      }
      if (hpNumEl) hpNumEl.textContent = `${side.hp} / ${side.maxHp}`;
      if (hpBarEl) {
        const pct = Math.max(0, Math.min(100, (side.hp / side.maxHp) * 100));
        hpBarEl.style.width = `${pct}%`;
      }
    };

    setSide('left', state.left);
    setSide('right', state.right);
  }

  _tickEffects(state, dt) {
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 55);
    if (state.critFlash > 0) state.critFlash = Math.max(0, state.critFlash - dt * 2.4);
    if (state.speedLines > 0) state.speedLines = Math.max(0, state.speedLines - dt * 1.9);
    if (state.left.hitFlash > 0) state.left.hitFlash = Math.max(0, state.left.hitFlash - dt * 5.2);
    if (state.right.hitFlash > 0) state.right.hitFlash = Math.max(0, state.right.hitFlash - dt * 5.2);

    if (state.slashArc) {
      state.slashArc.age += dt;
      if (state.slashArc.age > 0.24) state.slashArc = null;
    }
    if (state.banner) {
      state.banner.age += dt;
      if (state.banner.age > 0.72) state.banner = null;
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      state.popups[i].age += dt;
      if (state.popups[i].age > 0.85) state.popups.splice(i, 1);
    }
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const sp = state.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 420 * dt;
      sp.life -= dt;
      if (sp.life <= 0) state.sparks.splice(i, 1);
    }
    for (let i = state.ghosts.length - 1; i >= 0; i--) {
      state.ghosts[i].alpha -= dt * 2.6;
      if (state.ghosts[i].alpha <= 0) state.ghosts.splice(i, 1);
    }
  }

  _renderFrame(state, now) {
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.5 : 0;
    ctx.translate(sx, sy);

    const bgImg = getImg(state.bgUrl);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, this.W, this.H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, this.H);
      g.addColorStop(0, '#1e2236');
      g.addColorStop(0.68, '#3f3444');
      g.addColorStop(1, '#22242d');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.W, this.H);
    }

    const vig = ctx.createLinearGradient(0, 0, 0, this.H);
    vig.addColorStop(0, 'rgba(10, 12, 20, 0.34)');
    vig.addColorStop(0.6, 'rgba(10, 12, 20, 0.04)');
    vig.addColorStop(1, 'rgba(8, 10, 18, 0.65)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.W, this.H);

    const drawPad = (x, y, tint) => {
      ctx.fillStyle = 'rgba(12, 14, 22, 0.45)';
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 82, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = tint;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 76, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    };
    drawPad(state.left.homeX, state.left.y, 'rgba(235, 84, 84, 0.48)');
    drawPad(state.right.homeX, state.right.y, 'rgba(72, 160, 255, 0.48)');

    if (state.speedLines > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(12, 14, 28, ${state.speedLines * 0.55})`;
      ctx.fillRect(0, 0, this.W, this.H);
      ctx.strokeStyle = `rgba(255, 226, 120, ${state.speedLines * 0.65})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const y = ((i * 27 + now * 0.6) % this.H);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.W, y - 24);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const g of state.ghosts) {
      this._drawFighterSprite(ctx, g.unit, g.x, g.y, g.pose, g.faceRight, g.alpha, 0, true);
    }

    const drawOrder = state.left.pose === 'atk' || state.left.pose === 'crit'
      ? [state.right, state.left]
      : [state.left, state.right];

    for (const fighter of drawOrder) {
      const faceRight = fighter === state.left;
      const idleBreath = fighter.pose === 'idle' ? Math.sin(now / 280 + (faceRight ? 0 : 2)) * 2 : 0;
      this._drawFighterSprite(
        ctx,
        fighter.unit,
        fighter.x,
        fighter.y + idleBreath,
        fighter.pose,
        faceRight,
        fighter.alpha,
        fighter.hitFlash,
        false
      );
    }

    if (state.projectile) {
      const pr = state.projectile;
      const ax = pr.sx + (pr.tx - pr.sx) * pr.progress;
      const ay = pr.sy + (pr.ty - pr.sy) * pr.progress - Math.sin(pr.progress * Math.PI) * 18;
      const ang = Math.atan2(pr.ty - pr.sy, pr.tx - pr.sx);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(ang);
      ctx.strokeStyle = '#fff5d1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(8, -5);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (state.slashArc) {
      const sa = state.slashArc;
      const p = sa.age / 0.24;
      ctx.save();
      ctx.translate(sa.x, sa.y);
      ctx.scale(sa.dir, 1);
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = sa.crit ? '#ffd84d' : '#f0f7ff';
      ctx.lineWidth = sa.crit ? 12 * (1 - p * 0.5) : 7 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(-10, 0, sa.crit ? 74 : 52, -1.2, 1.0);
      ctx.stroke();
      if (sa.crit) {
        ctx.strokeStyle = '#ff595e';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + p * 66, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const sp of state.sparks) {
      ctx.fillStyle = sp.color;
      ctx.fillRect(sp.x - sp.size / 2, sp.y - sp.size / 2, sp.size, sp.size);
    }

    if (state.critFlash > 0) {
      ctx.fillStyle = `rgba(255, 248, 210, ${state.critFlash * 0.45})`;
      ctx.fillRect(0, 0, this.W, this.H);
    }

    if (state.banner) {
      const b = state.banner;
      const alpha = b.age < 0.5 ? 1 : Math.max(0, 1 - (b.age - 0.5) / 0.22);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(12, 15, 28, 0.78)';
      ctx.fillRect(0, 36, this.W, 40);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 36); ctx.lineTo(this.W, 36);
      ctx.moveTo(0, 76); ctx.lineTo(this.W, 76);
      ctx.stroke();
      ctx.font = '900 22px "Noto Sans SC", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = b.color;
      ctx.fillText(b.text, this.W / 2, 64);
      ctx.restore();
    }

    for (const pop of state.popups) {
      const p = pop.age / 0.85;
      const alpha = p < 0.65 ? 1 : Math.max(0, 1 - (p - 0.65) / 0.35);
      const scale = p < 0.14 ? 0.7 + (p / 0.14) * 0.55 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pop.x, pop.y - p * 34);
      ctx.scale(scale, scale);
      ctx.font = '900 32px "Noto Sans SC", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#141724';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawFighterSprite(ctx, unit, x, y, pose, faceRight, alpha, hitFlash, isGhost) {
    const img = getImg(getPoseSrc(unit, faceRight, pose)) || getImg(getPoseSrc(unit, faceRight, 'idle'));
    if (!img) return;

    const targetH = unit.battleSpriteSrc ? 196 : 190;
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const drawW = targetH * aspect;
    const drawH = targetH;

    // Kinetic pose transform for dedicated single-frame enemy full-body art
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;
    let offX = 0;
    let offY = 0;
    const dir = faceRight ? 1 : -1;
    if (unit.battleSpriteSrc) {
      if (pose === 'prep') {
        tilt = -0.09 * dir; scaleX = 0.96; scaleY = 1.03; offX = -10 * dir;
      } else if (pose === 'dash') {
        tilt = 0.14 * dir; scaleX = 1.06; scaleY = 0.96; offY = -4;
      } else if (pose === 'atk') {
        tilt = 0.18 * dir; scaleX = 1.12; scaleY = 0.95; offX = 16 * dir;
      } else if (pose === 'dodge') {
        tilt = -0.15 * dir; scaleX = 0.95; offX = -8 * dir;
      } else if (pose === 'crit1') {
        tilt = -0.12 * dir; scaleX = 0.95; scaleY = 1.05; offY = -6;
      } else if (pose === 'crit2') {
        tilt = -0.18 * dir; scaleX = 1.04; scaleY = 1.08; offY = -12;
      } else if (pose === 'crit3') {
        tilt = 0.08 * dir; scaleX = 1.10; scaleY = 1.04; offY = -8;
      } else if (pose === 'crit') {
        tilt = 0.24 * dir; scaleX = 1.18; scaleY = 0.94; offX = 24 * dir;
      }
    }

    ctx.save();
    ctx.imageSmoothingEnabled = Boolean(unit.battleSpriteSrc);
    ctx.globalAlpha = Math.max(0, alpha);

    const baseFilter = getBattleTintFilter(unit);
    if (isGhost) {
      ctx.filter = 'brightness(1.6) saturate(0.3)';
    } else if (hitFlash > 0.2) {
      ctx.filter = `brightness(${1 + hitFlash * 1.8}) saturate(${1 - hitFlash * 0.5})`;
    } else if (unit.battleSpriteSrc && (pose === 'crit1' || pose === 'crit2' || pose === 'crit3' || pose === 'crit')) {
      ctx.filter = 'brightness(1.25) contrast(1.12) drop-shadow(0 0 8px rgba(255, 210, 80, 0.85))';
    } else if (baseFilter !== 'none') {
      ctx.filter = baseFilter;
    }

    const footX = Math.round(x + offX);
    const footY = Math.round(y + 14 + offY);
    ctx.translate(footX, footY);
    if (tilt !== 0) ctx.rotate(tilt);
    if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY);
    ctx.drawImage(img, Math.round(-drawW / 2), Math.round(-drawH), Math.round(drawW), Math.round(drawH));
    ctx.restore();
  }
}
