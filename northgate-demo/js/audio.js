/* Hope Town Real BGM (bgm-battle.mp3 / bgm-title.mp3) + Real v6 WAV/OGG SFX + Crisp WebAudio Layer */
window.PTD = window.PTD || {};

(function (PTD) {
  let actx = null;
  let noiseBuf = null;
  let muted = false;
  let bgmVol = 0.48;
  let sfxVol = 0.72;

  const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

  // HTMLAudio BGM channels
  const bgmTitle = new Audio("../assets/audio/bgm-title.mp3?v=20270101music2");
  bgmTitle.loop = true;
  bgmTitle.preload = "none";
  bgmTitle.volume = 0.42;

  const bgmBattle = new Audio("../assets/audio/bgm-battle.mp3?v=20270101music2");
  bgmBattle.loop = true;
  bgmBattle.preload = "none";
  bgmBattle.volume = bgmVol;

  const bgmTown = new Audio("../assets/audio/bgm-town.mp3?v=20270101music2");
  bgmTown.loop = true;
  bgmTown.preload = "none";
  bgmTown.volume = bgmVol * 0.85;

  let activeBgm = null;

  // Lightweight Audio pool for crisp overlapping WAV/OGG combat SFX
  const sfxPool = new Map();
  function playFileSfx(url, vol) {
    if (muted || !url) return;
    try {
      let list = sfxPool.get(url);
      if (!list) {
        list = [];
        sfxPool.set(url, list);
      }
      let ch = list.find((a) => a.paused || a.ended);
      if (!ch && list.length < 6) {
        ch = new Audio(url);
        list.push(ch);
      }
      if (!ch) {
        ch = list[0];
        ch.currentTime = 0;
      }
      ch.volume = Math.max(0, Math.min(1, (vol || 0.7) * sfxVol));
      ch.currentTime = 0;
      ch.play().catch(() => {});
    } catch (_) {}
  }

  function ensureWebAudio() {
    if (muted) return null;
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      const len = actx.sampleRate;
      noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (actx.state === "suspended") actx.resume().catch(() => {});
    return actx;
  }

  function playBgm(which) {
    const target = which === "battle" ? bgmBattle : which === "town" ? bgmTown : bgmTitle;
    [bgmTitle, bgmBattle, bgmTown].forEach((a) => {
      if (a !== target && !a.paused) {
        a.pause();
        a.currentTime = 0;
      }
    });
    activeBgm = target;
    target.volume = muted ? 0 : which === "battle" ? bgmVol : bgmVol * 0.85;
    if (!muted) {
      target.play().catch(() => {});
    }
  }

  function setMuted(val) {
    muted = !!val;
    if (muted) {
      bgmTitle.volume = 0;
      bgmBattle.volume = 0;
      bgmTown.volume = 0;
    } else {
      bgmTitle.volume = bgmVol * 0.85;
      bgmTown.volume = bgmVol * 0.85;
      bgmBattle.volume = bgmVol;
      if (activeBgm && activeBgm.paused) activeBgm.play().catch(() => {});
    }
  }

  function isMuted() {
    return muted;
  }

  function playSwing(heroId) {
    const map = {
      sword: "../southgate-tactics/assets/audio/sfx/sfx-swing-sword.ogg",
      thief: "../southgate-tactics/assets/audio/sfx/sfx-swing-dagger.ogg",
      fighter: "../southgate-tactics/assets/audio/sfx/sfx-swing-axe.ogg"
    };
    playFileSfx(map[heroId] || map.sword, 0.55);
  }

  // Real Hope Town hit WAV/OGG layered with ASTLIBRA crunchy impact & crit chime
  function playHit(heroId, isCrit, comboCount) {
    if (muted) return;
    if (isCrit) {
      playFileSfx(`../assets/v6/sfx/${heroId}-hit.wav`, 0.72);
    } else {
      const map = {
        sword: "../southgate-tactics/assets/audio/sfx/sfx-hit-sword.ogg",
        thief: "../southgate-tactics/assets/audio/sfx/sfx-hit-dagger.ogg",
        fighter: "../southgate-tactics/assets/audio/sfx/sfx-hit-axe.ogg"
      };
      playFileSfx(map[heroId] || map.sword, 0.62);
    }

    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const vol = sfxVol * (isCrit ? 0.42 : 0.28);

    // Punchy sub-thump
    const sub = ac.createOscillator();
    const sg = ac.createGain();
    sub.type = "triangle";
    sub.frequency.setValueAtTime(isCrit ? 210 : 165, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + (isCrit ? 0.14 : 0.08));
    sg.gain.setValueAtTime(vol, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + (isCrit ? 0.15 : 0.09));
    sub.connect(sg).connect(ac.destination);
    sub.start(now);
    sub.stop(now + 0.17);

    // Golden CRIT shimmer
    if (isCrit) {
      const lift = 1 + Math.min(12, comboCount || 0) * 0.015;
      [1320 * lift, 1980 * lift].forEach((f, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(vol * (0.35 / (idx + 1)), now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(g).connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      });
    }
  }

  function playSkillCast(heroId) {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-crit-glint.ogg", 0.78);
    playFileSfx(`../assets/v6/sfx/${heroId}-attack.wav`, 0.85);
    playFileSfx(`../assets/v6/sfx/${heroId}-burst.wav`, 0.62);
  }

  function playBossWarning() {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-crit-glint.ogg", 0.85);
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const sub = ac.createOscillator();
    const g = ac.createGain();
    sub.type = "sawtooth";
    sub.frequency.setValueAtTime(92, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.55);
    g.gain.setValueAtTime(sfxVol * 0.36, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    sub.connect(g).connect(ac.destination);
    sub.start(now);
    sub.stop(now + 0.65);
  }

  function playKill(isBoss) {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-ko-fall.ogg", isBoss ? 0.95 : 0.62);
    if (isBoss) playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-crit-hit.ogg", 0.9);
  }

  function playLevelUp() {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-levelup.ogg", 0.85);
  }

  function playShield(isJustGuard) {
    if (isJustGuard) {
      playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-crit-glint.ogg", 0.85);
    } else {
      playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-no-damage.ogg", 0.7);
    }
  }

  function playOrbPickup(seq) {
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const f = PENTATONIC[(seq || 0) % PENTATONIC.length];
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(sfxVol * 0.16, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  function playEnemyAttack(attackKind, spriteId, isHeavy) {
    if (attackKind === "bolt" || attackKind === "volley") {
      playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-bow-shoot.ogg", 0.58);
    } else if (spriteId && (spriteId.includes("cav") || spriteId.includes("boss") || spriteId.includes("armor"))) {
      playFileSfx(isHeavy ? "../southgate-tactics/assets/audio/sfx/sfx-lance-spin.ogg" : "../southgate-tactics/assets/audio/sfx/sfx-swing-lance.ogg", 0.62);
    } else if (spriteId && spriteId.includes("axe")) {
      playFileSfx(isHeavy ? "../southgate-tactics/assets/audio/sfx/sfx-axe-spin.ogg" : "../southgate-tactics/assets/audio/sfx/sfx-swing-axe.ogg", 0.62);
    } else if (spriteId && (spriteId.includes("thief") || spriteId.includes("assassin"))) {
      playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-swing-dagger.ogg", 0.58);
    } else {
      playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-swing-sword.ogg", 0.55);
    }
  }

  function playJump(isDouble) {
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    const base = isDouble ? 360 : 230;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.85, now + 0.085);
    g.gain.setValueAtTime(sfxVol * 0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  // Endgame Assassin SFX: Shadowstep Blink Whoosh + Metallic Glint
  function playShadowBlink(isAppear) {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-swing-dagger.ogg", isAppear ? 0.56 : 0.44);
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(isAppear ? 1180 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(isAppear ? 320 : 140, now + 0.16);
    g.gain.setValueAtTime(sfxVol * 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    osc.connect(g).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.19);
    if (isAppear) {
      const chime = ac.createOscillator();
      const cg = ac.createGain();
      chime.type = "sine";
      chime.frequency.setValueAtTime(1760, now);
      chime.frequency.exponentialRampToValueAtTime(2480, now + 0.12);
      cg.gain.setValueAtTime(sfxVol * 0.14, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      chime.connect(cg).connect(ac.destination);
      chime.start(now);
      chime.stop(now + 0.15);
    }
  }

  function playKunaiFan() {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-bow-shoot.ogg", 0.52);
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [0, 0.045, 0.09].forEach((off, idx) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920 + idx * 180, now + off);
      osc.frequency.exponentialRampToValueAtTime(340, now + off + 0.08);
      g.gain.setValueAtTime(sfxVol * 0.12, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.09);
      osc.connect(g).connect(ac.destination);
      osc.start(now + off);
      osc.stop(now + off + 0.1);
    });
  }

  function playMineDetonate() {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-crit-hit.ogg", 0.62);
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const sub = ac.createOscillator();
    const sg = ac.createGain();
    sub.type = "sawtooth";
    sub.frequency.setValueAtTime(190, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.24);
    sg.gain.setValueAtTime(sfxVol * 0.34, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    sub.connect(sg).connect(ac.destination);
    sub.start(now);
    sub.stop(now + 0.28);
  }

  function playCloneSummon() {
    playFileSfx("../southgate-tactics/assets/audio/sfx/sfx-crit-glint.ogg", 0.72);
    const ac = ensureWebAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [440, 659.25, 987.77].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.34);
      g.gain.setValueAtTime(sfxVol * 0.15, now + i * 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      osc.connect(g).connect(ac.destination);
      osc.start(now + i * 0.04);
      osc.stop(now + 0.4);
    });
  }

  PTD.Audio = {
    unlock: ensureWebAudio,
    playBgm,
    setMuted,
    isMuted,
    playSwing,
    playHit,
    playSkillCast,
    playBossWarning,
    playKill,
    playLevelUp,
    playShield,
    playOrbPickup,
    playEnemyAttack,
    playJump,
    playShadowBlink,
    playKunaiFan,
    playMineDetonate,
    playCloneSummon
  };
})(window.PTD);
