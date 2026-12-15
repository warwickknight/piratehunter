// Hybrid Naval Web Audio Engine for Pirate Hunter
// Crossfaded 18th-century British & Spanish naval music, lazy-loaded sample SFX
// (bosun's whistle, ship's bell, black-powder cannons, splashes, timber crunches),
// dynamic ocean/wind ambience, and full procedural Web Audio fallbacks.

function resolveAudioUrl(relativePath) {
  const rawBase =
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanRel = String(relativePath || '').replace(/^\/+/, '');
  return `${normalizedBase}${cleanRel}`;
}

const MUSIC_PATHS = Object.freeze({
  port_british: 'audio/music/port_menu_british.ogg',
  port_spanish: 'audio/music/port_menu_spanish.ogg',
  patrol_british: 'audio/music/patrol_escort_british.ogg',
  patrol_spanish: 'audio/music/patrol_escort_spanish.ogg',
  combat: 'audio/music/naval_combat.ogg',
  boss: 'audio/music/pirate_boss.ogg',
});

const SFX_PATHS = Object.freeze({
  bosun_whistle: 'audio/sfx/bosun_whistle.wav',
  ship_bell: 'audio/sfx/ship_bell.wav',
  cannon_01: 'audio/sfx/cannon_01.wav',
  cannon_02: 'audio/sfx/cannon_02.wav',
  cannon_03: 'audio/sfx/cannon_03.wav',
  water_splash: 'audio/sfx/water_splash.wav',
  timber_crunch: 'audio/sfx/timber_crunch.wav',
});

const CANNON_KEYS = Object.freeze(['cannon_01', 'cannon_02', 'cannon_03']);

const MUSIC_GAINS = Object.freeze({
  port: 0.34,
  patrol: 0.36,
  combat: 0.42,
  boss: 0.45,
  gameover: 0,
});

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.pauseGain = null;
    this.compressor = null;
    this.musicBus = null;
    this.musicDuckGain = null;
    this.muted = false;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this._paused = false;
    this._tabHidden = false;
    this._suspendTimer = null;

    this.oceanGain = null;
    this.windGain = null;
    this.noiseBuffer = null;
    this.brownBuffer = null;
    this.satCurve = null;

    // Asset cache (lazy-loaded on demand; never preloaded at page load)
    this._bufferCache = new Map();
    this._loadingPromises = new Map();
    this._failedAssets = new Set();

    // Music crossfade state
    this._desiredMusic = null;
    this._activeMusic = null;
    this._pendingTrackKey = null;
    this._musicRequestId = 0;
    this._fadingOutMusic = new Set();

    // SFX throttling & overlap counters
    this._lastCannonAt = 0;
    this._lastCannonIdx = -1;
    this._activeCannonVoices = 0;
    this._lastHitAt = 0;
    this._activeHitVoices = 0;
    this._lastSplashAt = 0;
    this._activeSplashVoices = 0;
    this._lastWhistleAt = 0;
    this._lastBellAt = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx =
        typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch {
        this.ctx = null;
        return;
      }

      // Master dynamics compressor so multi-cannon broadsides punch hard without clipping
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.18;

      // Dedicated pause/visibility fade stage so mute & pause states never overwrite each other
      this.pauseGain = this.ctx.createGain();
      this.pauseGain.gain.value = this._paused || this._tabHidden ? 0.0001 : 1.0;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;

      // Music bus bypasses the SFX compressor to avoid cannon pumping, with explicit ducking
      this.musicDuckGain = this.ctx.createGain();
      this.musicDuckGain.gain.value = 1.0;

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;

      this.compressor.connect(this.pauseGain);
      this.musicDuckGain.connect(this.musicBus);
      this.musicBus.connect(this.pauseGain);
      this.pauseGain.connect(this.master);
      this.master.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer(2.5, false);
      this.brownBuffer = this._createNoiseBuffer(3.0, true);
      this.satCurve = this._createSaturationCurve(2.8);
      this._startOceanAmbience();
    }

    if (this.ctx && !this._paused && !this._tabHidden) {
      if (this.ctx.state === 'suspended') {
        try {
          const p = this.ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {
          // ignore resume errors
        }
      }
      if (this._desiredMusic) {
        this._applyDesiredMusic();
      }
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.08);
    }
    return this.muted;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(this.musicEnabled ? 1.0 : 0.0, this.ctx.currentTime, 0.12);
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    if (this.oceanGain && this.ctx) {
      this.oceanGain.gain.setTargetAtTime(this.sfxEnabled ? 0.055 : 0.0, this.ctx.currentTime, 0.12);
    }
    if (this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(this.sfxEnabled ? 0.008 : 0.0, this.ctx.currentTime, 0.12);
    }
  }

  setPaused(paused) {
    const next = Boolean(paused);
    if (this._paused === next) return;
    this._paused = next;
    this._syncPlaybackSuspension(false);
  }

  setHidden(hidden) {
    const next = Boolean(hidden);
    if (this._tabHidden === next) return;
    this._tabHidden = next;
    this._syncPlaybackSuspension(true);
  }

  _syncPlaybackSuspension(fast = false) {
    if (this._suspendTimer) {
      clearTimeout(this._suspendTimer);
      this._suspendTimer = null;
    }

    const shouldSuspend = this._paused || this._tabHidden;
    if (!this.ctx || !this.pauseGain) return;

    const now = this.ctx.currentTime;
    const g = this.pauseGain.gain;

    if (shouldSuspend) {
      const fadeSec = fast ? 0.06 : 0.16;
      try {
        g.cancelScheduledValues(now);
        g.setValueAtTime(Math.max(0.0001, g.value), now);
        g.linearRampToValueAtTime(0.0001, now + fadeSec);
      } catch {
        // ignore ramp errors
      }
      this._suspendTimer = setTimeout(() => {
        this._suspendTimer = null;
        if ((this._paused || this._tabHidden) && this.ctx && this.ctx.state === 'running') {
          try {
            const p = this.ctx.suspend();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch {
            // ignore suspend errors
          }
        }
      }, Math.ceil((fadeSec + 0.06) * 1000));
    } else {
      if (this.ctx.state === 'suspended') {
        try {
          const p = this.ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {
          // ignore resume errors
        }
      }
      try {
        g.cancelScheduledValues(now);
        g.setValueAtTime(Math.max(0.0001, g.value), now);
        g.linearRampToValueAtTime(1.0, now + 0.18);
      } catch {
        // ignore ramp errors
      }
      if (this._desiredMusic) {
        this._applyDesiredMusic();
      }
    }
  }

  setSquallLevel(intensity) {
    if (!this.ctx || !this.windGain || !this.oceanGain) return;
    const t = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, intensity));
    this.oceanGain.gain.setTargetAtTime(0.055 + clamped * 0.045, t, 0.25);
    this.windGain.gain.setTargetAtTime(0.008 + clamped * 0.032, t, 0.25);
  }

  // ==========================================================================
  // LAZY ASSET LOADER & CACHE
  // ==========================================================================
  _decodeAudioDataSafe(arrayBuffer) {
    if (!this.ctx || typeof this.ctx.decodeAudioData !== 'function') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      try {
        const result = this.ctx.decodeAudioData(
          arrayBuffer,
          (decoded) => resolve(decoded || null),
          () => resolve(null)
        );
        if (result && typeof result.then === 'function') {
          result.then((decoded) => resolve(decoded || null)).catch(() => resolve(null));
        }
      } catch {
        resolve(null);
      }
    });
  }

  _loadAsset(key, relativePath) {
    if (!key || !relativePath || !this.ctx) return Promise.resolve(null);
    if (this._bufferCache.has(key)) return Promise.resolve(this._bufferCache.get(key));
    if (this._failedAssets.has(key)) return Promise.resolve(null);
    if (this._loadingPromises.has(key)) return this._loadingPromises.get(key);
    if (typeof fetch !== 'function') {
      this._failedAssets.add(key);
      return Promise.resolve(null);
    }

    const url = resolveAudioUrl(relativePath);
    const promise = (async () => {
      try {
        const res = await fetch(url);
        if (!res || !res.ok) {
          this._failedAssets.add(key);
          return null;
        }
        const contentType = res.headers && res.headers.get ? res.headers.get('content-type') : '';
        if (contentType && contentType.toLowerCase().includes('text/html')) {
          this._failedAssets.add(key);
          return null;
        }
        const arrayBuf = await res.arrayBuffer();
        if (!arrayBuf || arrayBuf.byteLength === 0) {
          this._failedAssets.add(key);
          return null;
        }
        const decoded = await this._decodeAudioDataSafe(arrayBuf);
        if (!decoded) {
          this._failedAssets.add(key);
          return null;
        }
        this._bufferCache.set(key, decoded);
        return decoded;
      } catch {
        this._failedAssets.add(key);
        return null;
      } finally {
        this._loadingPromises.delete(key);
      }
    })();

    this._loadingPromises.set(key, promise);
    return promise;
  }

  // ==========================================================================
  // CROSSFADED NAVAL MUSIC MANAGER
  // ==========================================================================
  _resolveMusicTrackKey(musicState, faction) {
    const isSpanish = faction === 'spanish';
    switch (musicState) {
      case 'port':
        return isSpanish ? 'port_spanish' : 'port_british';
      case 'patrol':
        return isSpanish ? 'patrol_spanish' : 'patrol_british';
      case 'combat':
        return 'combat';
      case 'boss':
        return 'boss';
      case 'gameover':
      case 'none':
      default:
        return null;
    }
  }

  setMusicState(musicState, faction = 'british') {
    const safeFaction = faction === 'spanish' ? 'spanish' : 'british';
    const trackKey = this._resolveMusicTrackKey(musicState, safeFaction);
    const targetGain = MUSIC_GAINS[musicState] ?? 0.35;

    if (
      this._desiredMusic &&
      this._desiredMusic.state === musicState &&
      this._desiredMusic.trackKey === trackKey
    ) {
      return;
    }

    const prevState = this._desiredMusic ? this._desiredMusic.state : null;
    this._desiredMusic = {
      state: musicState,
      faction: safeFaction,
      trackKey,
      targetGain,
    };

    if (!this.ctx) return;
    this._applyDesiredMusic(prevState);
  }

  _getCrossfadeSeconds(prevState, nextState) {
    if (nextState === 'gameover') return 1.4;
    if (nextState === 'boss' || nextState === 'combat') return 0.85;
    if ((prevState === 'boss' || prevState === 'combat') && nextState === 'patrol') return 1.6;
    return 1.15;
  }

  _applyDesiredMusic(prevState = null) {
    if (!this.ctx || !this._desiredMusic || !this.musicDuckGain) return;

    const { state: nextState, trackKey, targetGain } = this._desiredMusic;
    const fadeSec = this._getCrossfadeSeconds(prevState, nextState);

    if (!trackKey || targetGain <= 0) {
      this._musicRequestId += 1;
      this._pendingTrackKey = null;
      if (this._activeMusic) {
        this._fadeOutMusicVoice(this._activeMusic, fadeSec);
        this._activeMusic = null;
      }
      return;
    }

    if (this._activeMusic && this._activeMusic.trackKey === trackKey) {
      this._pendingTrackKey = null;
      if (Math.abs(this._activeMusic.targetGain - targetGain) > 0.005) {
        const now = this.ctx.currentTime;
        const g = this._activeMusic.gainNode.gain;
        try {
          g.cancelScheduledValues(now);
          g.setValueAtTime(Math.max(0.0001, g.value), now);
          g.linearRampToValueAtTime(targetGain, now + 0.45);
        } catch {
          // ignore ramp errors
        }
        this._activeMusic.targetGain = targetGain;
      }
      return;
    }

    if (this._failedAssets.has(trackKey)) {
      this._musicRequestId += 1;
      this._pendingTrackKey = null;
      if (this._activeMusic) {
        this._fadeOutMusicVoice(this._activeMusic, fadeSec);
        this._activeMusic = null;
      }
      return;
    }

    const cached = this._bufferCache.get(trackKey);
    if (cached) {
      this._musicRequestId += 1;
      this._pendingTrackKey = null;
      this._startMusicVoice(trackKey, cached, targetGain, fadeSec);
      return;
    }

    if (this._pendingTrackKey === trackKey) return;

    const reqId = ++this._musicRequestId;
    this._pendingTrackKey = trackKey;
    const relPath = MUSIC_PATHS[trackKey];

    this._loadAsset(trackKey, relPath).then((buffer) => {
      if (reqId !== this._musicRequestId || !this.ctx) return;
      this._pendingTrackKey = null;
      if (!buffer) {
        if (this._activeMusic) {
          this._fadeOutMusicVoice(this._activeMusic, fadeSec);
          this._activeMusic = null;
        }
        return;
      }
      this._startMusicVoice(trackKey, buffer, targetGain, fadeSec);
    });
  }

  _startMusicVoice(trackKey, buffer, targetGain, fadeSec) {
    if (!this.ctx || !this.musicDuckGain || !buffer) return;

    if (this._activeMusic) {
      this._fadeOutMusicVoice(this._activeMusic, fadeSec);
      this._activeMusic = null;
    }

    try {
      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const gainNode = this.ctx.createGain();
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(targetGain, now + Math.max(0.05, fadeSec));

      source.connect(gainNode);
      gainNode.connect(this.musicDuckGain);
      source.start(now);

      this._activeMusic = {
        trackKey,
        source,
        gainNode,
        targetGain,
        stopTimer: null,
      };
    } catch {
      this._activeMusic = null;
    }
  }

  _fadeOutMusicVoice(voice, fadeSec) {
    if (!voice || !this.ctx) return;
    if (voice.stopTimer) {
      clearTimeout(voice.stopTimer);
      voice.stopTimer = null;
    }

    const dur = Math.max(0.05, fadeSec);
    try {
      const now = this.ctx.currentTime;
      const g = voice.gainNode.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.linearRampToValueAtTime(0.0001, now + dur);
    } catch {
      // ignore scheduling errors
    }

    this._fadingOutMusic.add(voice);
    voice.stopTimer = setTimeout(() => {
      voice.stopTimer = null;
      this._fadingOutMusic.delete(voice);
      try {
        voice.source.stop();
      } catch {
        // already stopped
      }
      try {
        voice.source.disconnect();
        voice.gainNode.disconnect();
      } catch {
        // ignore disconnect errors
      }
    }, Math.ceil((dur + 0.08) * 1000));
  }

  duckMusic(duckLevel = 0.52, holdSec = 0.85, releaseSec = 0.75) {
    if (!this.ctx || !this.musicDuckGain) return;
    const clamped = Math.max(0.15, Math.min(1.0, duckLevel));
    const now = this.ctx.currentTime;
    const g = this.musicDuckGain.gain;
    try {
      g.cancelScheduledValues(now);
      const cur = Math.max(0.05, Math.min(1.0, g.value));
      g.setValueAtTime(cur, now);
      g.linearRampToValueAtTime(clamped, now + 0.06);
      g.setValueAtTime(clamped, now + 0.06 + holdSec);
      g.linearRampToValueAtTime(1.0, now + 0.06 + holdSec + releaseSec);
    } catch {
      // ignore ramp errors
    }
  }

  // ==========================================================================
  // PROCEDURAL NOISE & AMBIENCE
  // ==========================================================================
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

  // ==========================================================================
  // SAMPLE SFX PLAYBACK HELPERS
  // ==========================================================================
  _canPlaySfx() {
    return Boolean(!this.muted && this.sfxEnabled && this.ctx && !this._paused && !this._tabHidden);
  }

  _playSampleBuffer(buffer, { gain = 0.5, playbackRate = 1.0, onEnded = null } = {}) {
    if (!this._canPlaySfx() || !buffer) {
      if (onEnded) onEnded();
      return false;
    }
    try {
      const now = this.ctx.currentTime;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(playbackRate, now);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, now);

      source.connect(g);
      g.connect(this.compressor);

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        try {
          source.disconnect();
          g.disconnect();
        } catch {
          // ignore
        }
        if (onEnded) onEnded();
      };

      source.onended = cleanup;
      source.start(now);
      return true;
    } catch {
      if (onEnded) onEnded();
      return false;
    }
  }

  _playLazyOrFallback(key, relPath, playSampleFn, playFallbackFn, { waitMs = 0 } = {}) {
    const cached = this._bufferCache.get(key);
    if (cached) {
      playSampleFn(cached);
      return;
    }
    if (this._failedAssets.has(key)) {
      playFallbackFn();
      return;
    }
    if (waitMs <= 0) {
      this._loadAsset(key, relPath);
      playFallbackFn();
      return;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      if (this._canPlaySfx()) playFallbackFn();
    }, waitMs);

    this._loadAsset(key, relPath).then((buf) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!this._canPlaySfx()) return;
      if (buf) {
        playSampleFn(buf);
      } else {
        playFallbackFn();
      }
    });
  }

  // ==========================================================================
  // NAVAL SFX (SAMPLE-BACKED WITH PROCEDURAL FALLBACKS & LAYERING)
  // ==========================================================================
  playBosunWhistle() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this._lastWhistleAt < 0.35) return;
    this._lastWhistleAt = now;

    this.duckMusic(0.74, 0.55, 0.45);
    this._playLazyOrFallback(
      'bosun_whistle',
      SFX_PATHS.bosun_whistle,
      (buf) => {
        this._playSampleBuffer(buf, {
          gain: 0.44,
          playbackRate: 0.98 + Math.random() * 0.04,
        });
      },
      () => this._playProceduralBosunWhistle(),
      { waitMs: 150 }
    );
  }

  _playProceduralBosunWhistle() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;

    // Crisp 18th-century boatswain's pipe call: low trill sweeping up to steady high pipe
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2120, now);
    osc.frequency.exponentialRampToValueAtTime(2940, now + 0.14);
    osc.frequency.setValueAtTime(2940, now + 0.36);
    osc.frequency.exponentialRampToValueAtTime(2650, now + 0.48);

    lfo.type = 'sine';
    lfo.frequency.value = 34;
    lfoGain.gain.setValueAtTime(55, now);
    lfoGain.gain.linearRampToValueAtTime(14, now + 0.22);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
    gain.gain.setValueAtTime(0.13, now + 0.38);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.52);
    lfo.stop(now + 0.52);

    // Subtle airy breath chiff
    const breath = this.ctx.createBufferSource();
    breath.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3100;
    bp.Q.value = 4.5;
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.001, now);
    bg.gain.linearRampToValueAtTime(0.035, now + 0.04);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    breath.connect(bp);
    bp.connect(bg);
    bg.connect(this.compressor);
    breath.start(now, Math.random() * 0.8, 0.48);
  }

  playShipBell() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this._lastBellAt < 0.45) return;
    this._lastBellAt = now;

    this.duckMusic(0.5, 0.95, 0.8);
    this._playLazyOrFallback(
      'ship_bell',
      SFX_PATHS.ship_bell,
      (buf) => {
        this._playSampleBuffer(buf, {
          gain: 0.52,
          playbackRate: 0.99 + Math.random() * 0.02,
        });
      },
      () => this._playProceduralShipBell(),
      { waitMs: 150 }
    );
  }

  _playProceduralShipBell() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    // Double-strike brass ship's bell with metallic overtones
    const strikes = [0, 0.28];
    const partials = [
      { freq: 880, amp: 0.16, dur: 1.15 },
      { freq: 1320, amp: 0.09, dur: 0.85 },
      { freq: 1765, amp: 0.075, dur: 0.65 },
      { freq: 2480, amp: 0.045, dur: 0.42 },
    ];
    strikes.forEach((offset) => {
      const t0 = now + offset;
      partials.forEach((pt) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pt.freq, t0);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(pt.amp, t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, t0 + pt.dur);
        osc.connect(g);
        g.connect(this.compressor);
        osc.start(t0);
        osc.stop(t0 + pt.dur + 0.02);
      });
    });
  }

  playCannon(heavy = false, isChainShot = false) {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    // Prevent pile-up during double broadsides (Grape/Chain Shot) or crowded fleet volleys
    if (now - this._lastCannonAt < 0.065) return;
    if (this._activeCannonVoices >= 4) return;
    this._lastCannonAt = now;

    // Pick a random cannon sample (01-03), avoiding immediate repeats
    let idx = Math.floor(Math.random() * CANNON_KEYS.length);
    if (idx === this._lastCannonIdx) {
      idx = (idx + 1 + Math.floor(Math.random() * (CANNON_KEYS.length - 1))) % CANNON_KEYS.length;
    }
    this._lastCannonIdx = idx;
    const chosenKey = CANNON_KEYS[idx];

    let sampleBuf = this._bufferCache.get(chosenKey) || null;
    if (!sampleBuf) {
      if (!this._failedAssets.has(chosenKey)) {
        this._loadAsset(chosenKey, SFX_PATHS[chosenKey]);
      }
      // If another cannon variant is already cached, use it while the chosen one loads
      for (let i = 0; i < CANNON_KEYS.length; i++) {
        const alt = this._bufferCache.get(CANNON_KEYS[i]);
        if (alt) {
          sampleBuf = alt;
          break;
        }
      }
    }

    if (sampleBuf) {
      const overlapMul =
        this._activeCannonVoices === 0 ? 1.0 : this._activeCannonVoices === 1 ? 0.84 : 0.68;
      const rate = (heavy ? 0.9 : 0.96) + Math.random() * 0.12;
      const sampleGain = (heavy ? 0.62 : 0.46) * overlapMul;

      this._activeCannonVoices += 1;
      this._playSampleBuffer(sampleBuf, {
        gain: sampleGain,
        playbackRate: rate,
        onEnded: () => {
          this._activeCannonVoices = Math.max(0, this._activeCannonVoices - 1);
        },
      });

      // Layer reduced procedural punch + chain rattle underneath the cannon sample
      this._playProceduralCannon(heavy, isChainShot, 0.3 * overlapMul);
    } else {
      this._playProceduralCannon(heavy, isChainShot, 1.0);
    }
  }

  _playProceduralCannon(heavy = false, isChainShot = false, scale = 1.0) {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const jitter = 0.92 + Math.random() * 0.16;

    // 1. Sub-bass chest punch (pitch-dropping sine)
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime((heavy ? 105 : 132) * jitter, now);
    sub.frequency.exponentialRampToValueAtTime(heavy ? 24 : 32, now + (heavy ? 0.34 : 0.24));
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime((heavy ? 0.48 : 0.34) * scale, now + 0.008);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.42 : 0.3));
    sub.connect(subGain);
    subGain.connect(this.compressor);
    sub.start(now);
    sub.stop(now + 0.45);

    // 2. Sharp black-powder muzzle crack (saturated sweeping bandpass noise)
    if (scale >= 0.45) {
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
      crackGain.gain.setValueAtTime((heavy ? 0.34 : 0.25) * scale, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      crack.connect(crackFilter);
      crackFilter.connect(shaper);
      shaper.connect(crackGain);
      crackGain.connect(this.compressor);
      crack.start(now, Math.random() * 0.8, 0.25);
    }

    // 3. Rolling open-sea thunder tail (low-passed brown noise)
    const tail = this.ctx.createBufferSource();
    tail.buffer = this.brownBuffer;
    const tailFilter = this.ctx.createBiquadFilter();
    tailFilter.type = 'lowpass';
    tailFilter.frequency.setValueAtTime(heavy ? 420 : 340, now + 0.02);
    tailFilter.frequency.exponentialRampToValueAtTime(85, now + (heavy ? 0.92 : 0.65));

    const tailGain = this.ctx.createGain();
    tailGain.gain.setValueAtTime(0.001, now);
    tailGain.gain.linearRampToValueAtTime((heavy ? 0.36 : 0.24) * scale, now + 0.035);
    tailGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.95 : 0.68));

    tail.connect(tailFilter);
    tailFilter.connect(tailGain);
    tailGain.connect(this.compressor);
    tail.start(now, Math.random() * 1.2, heavy ? 0.98 : 0.72);

    // 4. Optional metallic iron chain rattle for Chain Shot (keep full clarity even when layered)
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
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    // Prevent audio pile-up when multiple broadside balls impact together
    if (now - this._lastHitAt < 0.07) return;
    this._lastHitAt = now;

    const sampleBuf = this._bufferCache.get('timber_crunch') || null;
    if (sampleBuf) {
      if (this._activeHitVoices < 3) {
        const overlapMul = this._activeHitVoices === 0 ? 1.0 : 0.78;
        const rate = (isRaking ? 0.88 : 0.93) + Math.random() * 0.16;
        const sampleGain = (isRaking ? 0.56 : 0.42) * overlapMul;
        this._activeHitVoices += 1;
        this._playSampleBuffer(sampleBuf, {
          gain: sampleGain,
          playbackRate: rate,
          onEnded: () => {
            this._activeHitVoices = Math.max(0, this._activeHitVoices - 1);
          },
        });
      }
      if (isRaking) {
        this._playProceduralHit(true, 0.55);
      }
      return;
    }

    if (!this._failedAssets.has('timber_crunch')) {
      this._loadAsset('timber_crunch', SFX_PATHS.timber_crunch);
    }
    this._playProceduralHit(isRaking, 1.0);
  }

  _playProceduralHit(isRaking = false, scale = 1.0) {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    const jitter = 0.88 + Math.random() * 0.24;

    // 1. Heavy oak hull thump
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime((isRaking ? 210 : 175) * jitter, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    thudGain.gain.setValueAtTime((isRaking ? 0.34 : 0.24) * scale, now);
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
      g.gain.setValueAtTime((isRaking ? 0.28 : 0.2) * scale, t0);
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
    if (!this._canPlaySfx()) return;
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
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;
    if (now - this._lastSplashAt < 0.075) return;
    this._lastSplashAt = now;

    const sampleBuf = this._bufferCache.get('water_splash') || null;
    if (sampleBuf) {
      if (this._activeSplashVoices < 3) {
        const overlapMul = this._activeSplashVoices === 0 ? 1.0 : 0.76;
        this._activeSplashVoices += 1;
        this._playSampleBuffer(sampleBuf, {
          gain: 0.36 * overlapMul,
          playbackRate: 0.9 + Math.random() * 0.22,
          onEnded: () => {
            this._activeSplashVoices = Math.max(0, this._activeSplashVoices - 1);
          },
        });
      }
      return;
    }

    if (!this._failedAssets.has('water_splash')) {
      this._loadAsset('water_splash', SFX_PATHS.water_splash);
    }
    this._playProceduralSplash();
  }

  _playProceduralSplash() {
    if (!this._canPlaySfx()) return;
    const now = this.ctx.currentTime;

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
    if (!this._canPlaySfx()) return;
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
    if (!this._canPlaySfx()) return;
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
    if (!this._canPlaySfx()) return;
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
