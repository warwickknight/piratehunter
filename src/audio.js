// Upgraded Procedural Web Audio SFX Engine for Pirate Hunter
// Multi-layered black-powder cannons, splintering timber impacts, water plunks,
// ramming crunches, and dynamic ocean ambience — zero external audio files.

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.muted = false;
    this.oceanGain = null;
    this.windGain = null;
    this.noiseBuffer = null;
    this.brownBuffer = null;
    this.satCurve = null;
    this._lastHitAt = 0;
    this._lastSplashAt = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Master dynamics compressor so multi-cannon broadsides punch hard without clipping
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.18;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;

      this.compressor.connect(this.master);
      this.master.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer(2.5, false);
      this.brownBuffer = this._createNoiseBuffer(3.0, true);
      this.satCurve = this._createSaturationCurve(2.8);
      this._startOceanAmbience();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.08);
    }
    return this.muted;
  }

  setSquallLevel(intensity) {
    if (!this.ctx || !this.windGain || !this.oceanGain) return;
    const t = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, intensity));
    this.oceanGain.gain.setTargetAtTime(0.055 + clamped * 0.045, t, 0.25);
    this.windGain.gain.setTargetAtTime(0.008 + clamped * 0.032, t, 0.25);
  }

  _createNoiseBuffer(seconds, brown = false) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.045 * white) / 1.045;
        data[i] = Math.max(-1, Math.min(1, last * 3.4));
      } else {
        data[i] = white;
      }
    }
    return buf;
  }

  _createSaturationCurve(drive) {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * drive);
    }
    return curve;
  }

  _startOceanAmbience() {
    // Soft rolling surf (brown noise through LFO-modulated lowpass)
    const surf = this.ctx.createBufferSource();
    surf.buffer = this.brownBuffer;
    surf.loop = true;

    const surfFilter = this.ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 360;
    surfFilter.Q.value = 0.6;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.13;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(surfFilter.frequency);
    lfo.start();

    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.value = 0.055;
    surf.connect(surfFilter);
    surfFilter.connect(this.oceanGain);
    this.oceanGain.connect(this.compressor);
    surf.start();

    // Subtle sea breeze through rigging
    const wind = this.ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;
    wind.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 620;
    windFilter.Q.value = 2.2;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.008;
    wind.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.compressor);
    wind.start();
  }

  playCannon(heavy = false, isChainShot = false) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    // 1. Sub-bass chest punch (pitch-dropping sine/triangle)
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime((heavy ? 105 : 132) * jitter, now);
    sub.frequency.exponentialRampToValueAtTime(heavy ? 24 : 32, now + (heavy ? 0.34 : 0.24));
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(heavy ? 0.48 : 0.34, now + 0.008);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.42 : 0.30));
    sub.connect(subGain);
    subGain.connect(this.compressor);
    sub.start(now);
    sub.stop(now + 0.45);

    // 2. Sharp black-powder muzzle crack (saturated sweeping bandpass noise)
    const crack = this.ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const crackFilter = this.ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.frequency.setValueAtTime((heavy ? 1150 : 1450) * jitter, now);
    crackFilter.frequency.exponentialRampToValueAtTime(280, now + 0.16);
    crackFilter.Q.value = 0.7;

    const shaper = this.ctx.createWaveShaper();
    shaper.curve = this.satCurve;

    const crackGain = this.ctx.createGain();
    crackGain.gain.setValueAtTime(heavy ? 0.34 : 0.25, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    crack.connect(crackFilter);
    crackFilter.connect(shaper);
    shaper.connect(crackGain);
    crackGain.connect(this.compressor);
    crack.start(now, Math.random() * 0.8, 0.25);

    // 3. Rolling open-sea thunder tail (low-passed brown noise)
    const tail = this.ctx.createBufferSource();
    tail.buffer = this.brownBuffer;
    const tailFilter = this.ctx.createBiquadFilter();
    tailFilter.type = 'lowpass';
    tailFilter.frequency.setValueAtTime(heavy ? 420 : 340, now + 0.02);
    tailFilter.frequency.exponentialRampToValueAtTime(85, now + (heavy ? 0.92 : 0.65));

    const tailGain = this.ctx.createGain();
    tailGain.gain.setValueAtTime(0.001, now);
    tailGain.gain.linearRampToValueAtTime(heavy ? 0.36 : 0.24, now + 0.035);
    tailGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.95 : 0.68));

    tail.connect(tailFilter);
    tailFilter.connect(tailGain);
    tailGain.connect(this.compressor);
    tail.start(now, Math.random() * 1.2, heavy ? 0.98 : 0.72);

    // 4. Optional metallic iron chain rattle for Chain Shot
    if (isChainShot) {
      [2150, 2980, 3640].forEach((freq, i) => {
        const clink = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        clink.type = 'triangle';
        clink.frequency.setValueAtTime(freq * jitter, now + i * 0.03);
        clink.frequency.exponentialRampToValueAtTime(freq * 0.75, now + i * 0.03 + 0.14);
        cg.gain.setValueAtTime(0.075, now + i * 0.03);
        cg.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.16);
        clink.connect(cg);
        cg.connect(this.compressor);
        clink.start(now + i * 0.03);
        clink.stop(now + i * 0.03 + 0.18);
      });
    }
  }

  playHit(isRaking = false) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Prevent audio pile-up if 5 balls hit on the exact same millisecond
    if (now - this._lastHitAt < 0.035) return;
    this._lastHitAt = now;

    const jitter = 0.88 + Math.random() * 0.24;

    // 1. Heavy oak hull thump
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime((isRaking ? 210 : 175) * jitter, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    thudGain.gain.setValueAtTime(isRaking ? 0.34 : 0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    thud.connect(thudGain);
    thudGain.connect(this.compressor);
    thud.start(now);
    thud.stop(now + 0.2);

    // 2. Cascading splintering wood cracks (2 cracks normal, 4 for Raking Crit!)
    const cracks = isRaking ? 4 : 2;
    for (let i = 0; i < cracks; i++) {
      const t0 = now + i * (0.028 + Math.random() * 0.022);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime((1400 + i * 420) * jitter, t0);
      bp.Q.value = 2.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(isRaking ? 0.28 : 0.20, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.compressor);
      src.start(t0, Math.random() * 1.4, 0.11);
    }

    // 3. Crisp brass-ring accent on a Raking Fire Crit ("Crossing the T")!
    if (isRaking) {
      const ding = this.ctx.createOscillator();
      const dg = this.ctx.createGain();
      ding.type = 'triangle';
      ding.frequency.setValueAtTime(880, now);
      ding.frequency.exponentialRampToValueAtTime(1174.66, now + 0.08);
      dg.gain.setValueAtTime(0.14, now);
      dg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      ding.connect(dg);
      dg.connect(this.compressor);
      ding.start(now);
      ding.stop(now + 0.26);
    }
  }

  playRam() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Deep timber crunch + groan
    const groan = this.ctx.createOscillator();
    const gFilter = this.ctx.createBiquadFilter();
    const gGain = this.ctx.createGain();
    groan.type = 'sawtooth';
    groan.frequency.setValueAtTime(98, now);
    groan.frequency.exponentialRampToValueAtTime(42, now + 0.38);
    gFilter.type = 'lowpass';
    gFilter.frequency.value = 380;
    gGain.gain.setValueAtTime(0.32, now);
    gGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    groan.connect(gFilter);
    gFilter.connect(gGain);
    gGain.connect(this.compressor);
    groan.start(now);
    groan.stop(now + 0.44);

    // Heavy splinter burst + splash
    this.playHit(true);
    this.playSplash();
  }

  playSplash() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this._lastSplashAt < 0.04) return;
    this._lastSplashAt = now;

    // Low water "plunk"
    const plunk = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    plunk.type = 'sine';
    plunk.frequency.setValueAtTime(240 + Math.random() * 60, now);
    plunk.frequency.exponentialRampToValueAtTime(95, now + 0.09);
    pg.gain.setValueAtTime(0.09, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    plunk.connect(pg);
    pg.connect(this.compressor);
    plunk.start(now);
    plunk.stop(now + 0.12);

    // Spray hiss sweeping up then settling
    const spray = this.ctx.createBufferSource();
    spray.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(750, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + 0.08);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.34);
    bp.Q.value = 0.9;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.11, now + 0.025);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    spray.connect(bp);
    bp.connect(sg);
    sg.connect(this.compressor);
    spray.start(now, Math.random() * 1.2, 0.38);
  }

  playSink() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Deep magazine boom + collapsing hull rumble
    const boom = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(95, now);
    boom.frequency.exponentialRampToValueAtTime(22, now + 0.85);
    boomGain.gain.setValueAtTime(0.42, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
    boom.connect(boomGain);
    boomGain.connect(this.compressor);
    boom.start(now);
    boom.stop(now + 0.95);

    const rumble = this.ctx.createBufferSource();
    rumble.buffer = this.brownBuffer;
    const rf = this.ctx.createBiquadFilter();
    rf.type = 'lowpass';
    rf.frequency.setValueAtTime(480, now);
    rf.frequency.exponentialRampToValueAtTime(90, now + 1.1);
    const rg = this.ctx.createGain();
    rg.gain.setValueAtTime(0.32, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    rumble.connect(rf);
    rf.connect(rg);
    rg.connect(this.compressor);
    rumble.start(now, Math.random(), 1.2);

    this.playHit(true);
  }

  playCoins() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51, 1567.98, 1975.53].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.14, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.24);
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.26);
    });
  }

  playFanfare() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.18, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.42);
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.44);
    });
  }
}

export const sfx = new SoundEngine();
