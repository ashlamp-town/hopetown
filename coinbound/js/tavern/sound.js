// Build a small bank of mono strikes once. During a shot only playback rate,
// stereo position and gain vary, even if many contacts arrive in one frame.
function instruments(ctx) {
  const rate = Math.min(ctx.sampleRate, 44100);
  const tau = Math.PI * 2;
  const bank = {};
  let seed = 95381;

  function sample(key, seconds, modes, noise = []) {
    const buffer = ctx.createBuffer(1, Math.ceil(rate * seconds), rate);
    const pcm = buffer.getChannelData(0);
    // Each resonant mode has its own pitch, level, decay and optional pitch bend.
    for (const [hz, level, length, end = hz, attack = .001] of modes) {
      const count = Math.min(pcm.length, Math.ceil(length * rate));
      const decay = Math.exp(-5 / count);
      const bend = Math.exp(-9 / count);
      let phase = 0, pitch = hz, amp = level;
      for (let i = 0; i < count; i++) {
        pcm[i] += Math.sin(phase) * amp * Math.min(1, i / (attack * rate), (count - i) / 32);
        phase += tau * pitch / rate;
        pitch = end + (pitch - end) * bend;
        amp *= decay;
      }
    }
    // A band of filtered noise makes the mallet contact or the passing air.
    // This local sequence never consumes a value from the game RNG.
    for (const [level, duration, rise, lo, hi, delay = 0] of noise) {
      const start = Math.floor(rate * delay);
      const n = Math.min(pcm.length - start, Math.ceil(rate * duration));
      const up = rate * rise;
      let low = 0, high = 0;
      for (let i = 0; i < n; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const white = seed / 2147483648 - 1;
        low += lo * (white - low);
        high += hi * (white - high);
        const env = i < up ? i / up : ((n - i) / (n - up)) ** 3;
        pcm[i + start] += level * env * (high - low);
      }
    }
    let peak = .01;
    for (let i = 0; i < pcm.length; i++) peak = Math.max(peak, Math.abs(pcm[i]));
    for (let i = 0; i < pcm.length; i++) pcm[i] /= peak;
    bank[key] = buffer;
  }

  sample('wood', .15, [
    [279, 1, .108, 208], [503, .59, .072], [818, .41, .048], [1507, .26, .025]
  ], [[1.5, .045, .0006, .08, .84]]);
  sample('thump', .31, [
    [223, 1, .24, 62], [118, .44, .30, 48], [463, .37, .08, 115]
  ], [[1.5, .16, .003, .006, .18], [.9, .032, .001, .12, .93]]);
  sample('steel', .42, [
    [819, .94, .29, 782], [1312, .62, .42], [1939, .32, .22],
    [2484, .48, .16], [3576, .28, .095], [4762, .17, .065]
  ], [[1.8, .067, .001, .21, .95]]);
  sample('coin', .27, [
    [1320, .82, .27], [1330, .32, .245], [2164, .55, .18],
    [2987, .29, .105], [4525, .21, .058]
  ], [[.94, .021, .0006, .26, .95]]);
  sample('spring', .24, [
    [320, 1, .239, 590], [693, .38, .157, 1180], [1927, .23, .076]
  ], [[.66, .032, .001, .2, .89]]);
  sample('air', .29, [
    [815, .068, .26, 145, .062]
  ], [[1.6, .25, .078, .015, .19], [.59, .17, .035, .15, .79, .035]]);
  sample('crack', .37, [
    [362, .72, .096, 120], [1189, .37, .108, 352]
  ], [[1.6, .24, .001, .035, .64], [.93, .078, .001, .17, .91, .04],
      [1.1, .265, .004, .016, .31, .084]]);
  sample('pluck', .48, [
    [440, 1, .48], [441.8, .35, .47], [880, .46, .26],
    [1320, .17, .21], [1765, .1, .13]
  ], [[.72, .042, .001, .1, .7]]);
  sample('brass', .83, [
    [433, 1, .82, 440, .048], [437, .42, .83, 442, .055],
    [870, .55, .64, 880, .04], [1310, .28, .52, 1320, .038],
    [1751, .12, .36, 1760, .034]
  ]);
  return bank;
}

const intervals = {
  launch: .08, wall: .065, bumper: .069, hit: .05, kill: .062, coin: .064,
  dash: .095, hurt: .125, combo: .35, shop: .14, win: .65, loss: .65, select: .055
};
const scale = [0, 2, 4, 7, 9, 12, 14, 16];
const clamp = value => Math.max(-1, Math.min(1, value));
const ratio = steps => 2 ** (steps / 12);

export class TavernAudio {
  constructor() {
    this.muted = false;
    this.last = new Map();
    this.voices = new Set();
    this.variant = 0;
  }

  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const ctx = new Audio({ latencyHint: 'interactive' });
        const bus = ctx.createDynamicsCompressor();
        bus.threshold.value = -11;
        bus.knee.value = 8;
        bus.ratio.value = 7;
        bus.attack.value = .003;
        bus.release.value = .095;
        const master = ctx.createGain();
        master.gain.value = this.muted ? 0 : .75;
        bus.connect(master).connect(ctx.destination);
        this.bank = instruments(ctx);
        this.ctx = ctx;
        this.bus = bus;
        this.master = master;
        this.last.clear();
        this.voices.clear();
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch {
      // A browser that blocks audio should still be able to play the game.
    }
  }

  setMuted(value) {
    this.muted = Boolean(value);
    if (!this.ctx || this.ctx.state === 'closed') return;
    const now = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : .75, now, .003);
    if (this.muted) {
      for (const v of this.voices) v.stop(now + .014);
      this.voices.clear();
      this.last.clear();
    }
  }

  play(name, combo = 0, pan = 0) {
    const ctx = this.ctx;
    if (!ctx || this.muted || ctx.state === 'closed' || !Object.hasOwn(intervals, name)) return;
    const t = ctx.currentTime;
    if (t - (this.last.get(name) ?? -1) < intervals[name]) return;
    const big = name === 'win' || name === 'loss' || name === 'combo' || name === 'hurt';
    if (!big && this.voices.size >= 26) return;
    this.last.set(name, t);
    const chain = Math.max(0, Math.floor(Number(combo) || 0));
    const note = scale[Math.min(chain, scale.length - 1)];
    const side = clamp(Number(pan) || 0) * .78;
    const pitch = [.97, 1.024, .99, 1.05, 1][this.variant++ % 5];
    const strike = (id, rate, volume, delay = 0, pos = side) => {
      if (this.voices.size >= 44) return;
      const v = ctx.createBufferSource(), gain = ctx.createGain();
      v.buffer = this.bank[id];
      v.playbackRate.value = rate;
      gain.gain.value = volume;
      v.connect(gain);
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = clamp(pos);
        gain.connect(p).connect(this.bus);
      } else gain.connect(this.bus);
      this.voices.add(v);
      v.onended = () => this.voices.delete(v);
      v.start(t + delay);
    };
    const melody = (notes, spacing, strength) => notes.forEach((key, i) => {
      strike('pluck', ratio(key), strength, i * spacing, (i % 2 ? 1 : -1) * .26);
    });
    switch (name) {
      case 'launch':
        strike('wood', 1.2, .42);
        strike('air', 1.23, .42);
        strike('coin', .83, .15, .026);
        break;
      case 'wall':
        strike('wood', pitch, .37);
        break;
      case 'bumper':
        strike('spring', ratio(note / 2), .26);
        strike('wood', .82, .37);
        break;
      case 'hit':
        strike('thump', pitch * 1.14, .55);
        strike('steel', pitch * ratio(note / 4), .32);
        break;
      case 'kill':
        strike('thump', .88, .55);
        strike('crack', pitch, .48);
        strike('steel', pitch * .7, .29, .018);
        strike('pluck', ratio(note), .21, .068);
        break;
      case 'coin':
        strike('coin', ratio(note / 2), .19);
        strike('wood', 1.8, .15, .015);
        strike('coin', ratio(note / 2) * 1.014, .077, .064);
        break;
      case 'dash':
        strike('air', .93, .54, 0, -side);
        strike('air', 1.92, .24, .056);
        strike('steel', 1.36, .18, .089);
        break;
      case 'hurt':
        strike('crack', .68, .55);
        strike('thump', .76, .65);
        strike('brass', ratio(-17), .23, .04);
        break;
      case 'combo':
        strike('thump', .92, .59);
        strike('air', 1.38, .32);
        melody([-7, -3, 0, 5, 9], .052, .28);
        strike('brass', ratio(-7), .3, .11, -.2);
        strike('brass', 1, .23, .14, .2);
        strike('coin', 1.34, .16, .225);
        break;
      case 'shop':
        strike('wood', 1.22, .27);
        melody([-7, 0, 5], .071, .21);
        strike('coin', 1, .14, .09, -.3);
        strike('coin', 1.26, .12, .176, .3);
        break;
      case 'win':
        strike('thump', .85, .5);
        melody([-7, -3, 0, 5, 0, 5, 9, 12], .094, .3);
        for (const [i, key] of [-7, -3, 0, 5].entries()) {
          strike('brass', ratio(key), .26, i * .19, i % 2 ? .32 : -.32);
        }
        strike('coin', 1.32, .14, .68);
        break;
      case 'loss':
        strike('thump', .88, .55);
        melody([-7, -10, -14, -19], .168, .32);
        strike('brass', ratio(-10), .23, .01);
        strike('brass', ratio(-19), .32, .5);
        break;
      case 'select':
        strike('wood', 1.81, .19);
        strike('pluck', 1.5, .081, .01);
        break;
    }
  }
}
