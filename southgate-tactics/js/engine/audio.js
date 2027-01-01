/**
 * Hope Town / 希望镇 — Audio Manager
 * Combines real Hope Town OGG BGM/SFX with crisp GBA-style Web Audio UI micro-sounds.
 */

const SFX_FILES = {
  stepInfantry: 'assets/audio/sfx/sfx-step-infantry.ogg',
  stepArmor:    'assets/audio/sfx/sfx-step-armor.ogg',
  stepHorse:    'assets/audio/sfx/sfx-step-horse.ogg',
  swingSword:   'assets/audio/sfx/sfx-swing-sword.ogg',
  swingLance:   'assets/audio/sfx/sfx-swing-lance.ogg',
  swingAxe:     'assets/audio/sfx/sfx-swing-axe.ogg',
  swingDagger:  'assets/audio/sfx/sfx-swing-dagger.ogg',
  bowDraw:      'assets/audio/sfx/sfx-bow-draw.ogg',
  bowShoot:     'assets/audio/sfx/sfx-bow-shoot.ogg',
  hitSword:     'assets/audio/sfx/sfx-hit-sword.ogg',
  hitLance:     'assets/audio/sfx/sfx-hit-lance.ogg',
  hitAxe:       'assets/audio/sfx/sfx-hit-axe.ogg',
  hitDagger:    'assets/audio/sfx/sfx-hit-dagger.ogg',
  hitArrow:     'assets/audio/sfx/sfx-hit-arrow.ogg',
  hitHeavy:     'assets/audio/sfx/sfx-hit-heavy.ogg',
  noDamage:     'assets/audio/sfx/sfx-no-damage.ogg',
  miss:         'assets/audio/sfx/sfx-miss.ogg',
  critGlint:    'assets/audio/sfx/sfx-crit-glint.ogg',
  critHit:      'assets/audio/sfx/sfx-crit-hit.ogg',
  hpTick:       'assets/audio/sfx/sfx-hp-tick.ogg',
  koFall:       'assets/audio/sfx/sfx-ko-fall.ogg',
  levelUp:      'assets/audio/sfx/sfx-levelup.ogg'
};

const BGM_FILES = {
  town:   'assets/audio/bgm-town.ogg?v=20270101music2',
  battle: 'assets/audio/bgm-battle.ogg?v=20270101music2',
  title:  'assets/audio/bgm-title.ogg'
};

class SoundManager {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.bgm = null;
    this.currentBgmKey = null;
    this.sfxPool = new Map();
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx && !this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio context restrictions
    }
    if (this.bgm && !this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = !!muted;
    if (this.bgm) {
      this.bgm.muted = this.muted;
      if (!this.muted && this.bgm.paused && this.currentBgmKey) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playBgm(key) {
    if (!BGM_FILES[key] || this.currentBgmKey === key) return;
    this.currentBgmKey = key;
    if (this.bgm) {
      try {
        this.bgm.pause();
        this.bgm.currentTime = 0;
      } catch {}
    }
    const audio = new Audio(BGM_FILES[key]);
    audio.loop = true;
    audio.volume = 0.28;
    audio.muted = this.muted;
    this.bgm = audio;
    if (!this.muted) {
      audio.play().catch(() => {});
    }
  }

  playSfx(key, volume = 0.52) {
    if (this.muted) return;
    const url = SFX_FILES[key];
    if (!url) return;
    try {
      const a = new Audio(url);
      a.volume = volume;
      a.play().catch(() => {});
    } catch {}
  }

  playStepForMoveType(moveType) {
    if (moveType === 'cavalry') this.playSfx('stepHorse', 0.42);
    else if (moveType === 'armor') this.playSfx('stepArmor', 0.45);
    else this.playSfx('stepInfantry', 0.36);
  }

  playSwingForWeapon(weaponType) {
    switch (weaponType) {
      case 'lance':  this.playSfx('swingLance', 0.5); break;
      case 'axe':    this.playSfx('swingAxe', 0.54); break;
      case 'dagger': this.playSfx('swingDagger', 0.5); break;
      case 'bow':    this.playSfx('bowShoot', 0.52); break;
      default:       this.playSfx('swingSword', 0.5); break;
    }
  }

  playHitForWeapon(weaponType, isCrit = false, isNoDmg = false) {
    if (isNoDmg) {
      this.playSfx('noDamage', 0.55);
      return;
    }
    if (isCrit) {
      this.playSfx('critHit', 0.65);
      return;
    }
    switch (weaponType) {
      case 'lance':  this.playSfx('hitLance', 0.55); break;
      case 'axe':    this.playSfx('hitAxe', 0.58); break;
      case 'dagger': this.playSfx('hitDagger', 0.52); break;
      case 'bow':    this.playSfx('hitArrow', 0.54); break;
      default:       this.playSfx('hitSword', 0.54); break;
    }
  }

  // Synthesized crisp GBA-style UI blips
  _tone(freq, dur, type = 'triangle', gainPeak = 0.08, endFreq = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {}
  }

  uiCursor() {
    this._tone(680, 0.045, 'triangle', 0.055, 520);
  }

  uiSelect() {
    this._tone(587.33, 0.06, 'triangle', 0.075, null, 0);
    this._tone(880, 0.09, 'triangle', 0.075, null, 0.045);
  }

  uiCancel() {
    this._tone(520, 0.06, 'triangle', 0.065, 340, 0);
  }

  uiHeal() {
    this._tone(523.25, 0.08, 'sine', 0.07, null, 0);
    this._tone(659.25, 0.08, 'sine', 0.07, null, 0.07);
    this._tone(783.99, 0.14, 'sine', 0.08, null, 0.14);
    this._tone(1046.5, 0.22, 'sine', 0.07, null, 0.22);
  }

  uiPhase(isPlayer) {
    if (isPlayer) {
      this._tone(392.0, 0.12, 'triangle', 0.08, null, 0);
      this._tone(523.25, 0.12, 'triangle', 0.08, null, 0.09);
      this._tone(659.25, 0.22, 'triangle', 0.09, null, 0.18);
    } else {
      this._tone(311.13, 0.14, 'sawtooth', 0.055, null, 0);
      this._tone(277.18, 0.14, 'sawtooth', 0.055, null, 0.11);
      this._tone(233.08, 0.26, 'sawtooth', 0.06, null, 0.22);
    }
  }
}

export const sound = new SoundManager();
