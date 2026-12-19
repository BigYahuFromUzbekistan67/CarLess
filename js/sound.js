// CarLess - Synthesized Automotive & UI Sound Engine (Web Audio API, zero external files)

const SoundFX = {
  ctx: null,
  muted: false,
  noiseBuffer: null,

  init() {
    try {
      this.muted = localStorage.getItem('carless_sound_muted') === 'true';
    } catch (_) {
      this.muted = false;
    }

    this.createMuteButton();
    this.bindGlobalUiSounds();
  },

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  getNoiseBuffer(ctx) {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  },

  createMuteButton() {
    if (document.getElementById('sound-toggle-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'sound-toggle-btn';
    btn.className = 'sound-toggle-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Toggle sound effects');
    this.updateMuteBtn(btn);

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.muted = !this.muted;
      try { localStorage.setItem('carless_sound_muted', String(this.muted)); } catch (_) {}
      this.updateMuteBtn(btn);
      if (!this.muted) this.playClick();
    });

    document.body.appendChild(btn);
  },

  updateMuteBtn(btn) {
    if (!btn) return;
    btn.textContent = this.muted ? '🔇' : '🔊';
    btn.title = this.muted ? 'Sound OFF (click to enable)' : 'Sound ON (click to mute)';
    btn.classList.toggle('muted', this.muted);
  },

  // Subtle global click/navigation sounds across the entire UI
  bindGlobalUiSounds() {
    document.addEventListener('click', (e) => {
      if (this.muted) return;
      const target = e.target;
      if (!target || !target.closest) return;

      // Skip mute button, hidden turbo hitbox, and Turbo mascot (each has its own dedicated sound!)
      if (
        target.closest('#sound-toggle-btn') ||
        target.closest('#turbo-god-hitbox') ||
        target.closest('#turbo-mascot-home') ||
        target.closest('#turbo-mascot-companion')
      ) return;

      // Back / Home navigation
      if (
        target.closest('[data-nav="home"]') ||
        target.closest('[data-goto-home]') ||
        target.closest('#result-home') ||
        target.closest('#dc-home')
      ) {
        this.playBack();
        return;
      }

      // Choosing a minigame card, Daily Drive banner, mode selector, or sidebar game link
      if (
        target.closest('.game-card') ||
        target.closest('.daily-banner') ||
        target.closest('.difficulty-btn') ||
        target.closest('.rollin-item')
      ) {
        this.playLaunch();
        return;
      }

      // General buttons / interactive controls (options, steppers, accordion headers, roll-in menu button, etc.)
      if (target.closest('button') || target.closest('.autocomplete-item')) {
        this.playClick();
      }
    }, true);
  },

  // 1. Miniature crisp mechanical cockpit click
  playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  },

  // 2. Selecting a minigame / mode (snappy upward dual-tone)
  playLaunch() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [520, 780].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, start + 0.075);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.065, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.095);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.1);
    });
  },

  // 3. Returning to Home / Back (subtle downward tone)
  playBack() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(490, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.095);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.105);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  },

  // 4. Turbocharger spool-up + blow-off valve flutter ("whiiine... stututu!") for God Mode ON
  playTurboSpool() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // A) High-pitched compressor turbine whine (520 Hz -> 4300 Hz)
    const whine = ctx.createOscillator();
    const whineHarm = ctx.createOscillator();
    const whineGain = ctx.createGain();
    const whineFilter = ctx.createBiquadFilter();

    whine.type = 'sine';
    whineHarm.type = 'triangle';
    whine.frequency.setValueAtTime(520, now);
    whine.frequency.exponentialRampToValueAtTime(4300, now + 1.15);
    whine.frequency.exponentialRampToValueAtTime(1600, now + 1.55);

    whineHarm.frequency.setValueAtTime(1040, now);
    whineHarm.frequency.exponentialRampToValueAtTime(6400, now + 1.15);
    whineHarm.frequency.exponentialRampToValueAtTime(2400, now + 1.55);

    whineFilter.type = 'bandpass';
    whineFilter.frequency.setValueAtTime(1200, now);
    whineFilter.frequency.exponentialRampToValueAtTime(4500, now + 1.15);
    whineFilter.Q.value = 2.2;

    whineGain.gain.setValueAtTime(0.001, now);
    whineGain.gain.linearRampToValueAtTime(0.11, now + 0.45);
    whineGain.gain.linearRampToValueAtTime(0.14, now + 1.12);
    whineGain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

    whine.connect(whineFilter);
    whineHarm.connect(whineFilter);
    whineFilter.connect(whineGain);
    whineGain.connect(ctx.destination);

    whine.start(now);
    whineHarm.start(now);
    whine.stop(now + 1.58);
    whineHarm.stop(now + 1.58);

    // B) Air rush noise building up under boost
    const rush = ctx.createBufferSource();
    rush.buffer = this.getNoiseBuffer(ctx);
    const rushFilter = ctx.createBiquadFilter();
    rushFilter.type = 'bandpass';
    rushFilter.frequency.setValueAtTime(800, now);
    rushFilter.frequency.exponentialRampToValueAtTime(3600, now + 1.15);
    rushFilter.Q.value = 1.8;

    const rushGain = ctx.createGain();
    rushGain.gain.setValueAtTime(0.001, now);
    rushGain.gain.linearRampToValueAtTime(0.09, now + 1.05);
    rushGain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    rush.connect(rushFilter);
    rushFilter.connect(rushGain);
    rushGain.connect(ctx.destination);
    rush.start(now);
    rush.stop(now + 1.28);

    // C) Blow-off valve / compressor surge flutter ("stu-tu-tu-tu!") at peak boost
    const flutterTimes = [1.16, 1.27, 1.38, 1.50];
    flutterTimes.forEach((offset, idx) => {
      const t = now + offset;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2900 - idx * 380, t);
      bp.Q.value = 3.5;

      const g = ctx.createGain();
      const peak = 0.14 * Math.pow(0.74, idx);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.11);
    });
  },

  // 5. Turbo spool-down when turning God Mode OFF
  playTurboSpoolDown() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2100, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.42);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  },

  // 6. Daily Drive 5-second warning alarm tick (escalates in pitch from 5 down to 1)
  playTimerTick(secondsLeft) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const urgency = Math.max(0, 5 - secondsLeft); // 0..4
    const baseFreq = 780 + urgency * 95;

    // Crisp double-beep cockpit alarm pulse
    [0, 0.085].forEach((offset, i) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(i === 0 ? baseFreq : baseFreq * 1.25, t);

      const vol = (0.075 + urgency * 0.012) * (i === 0 ? 1 : 0.72);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.068);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.075);
    });
  },

  // 7. Time expired buzzer at 0.0s
  playTimeUp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.34);

    filter.type = 'lowpass';
    filter.frequency.value = 650;

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  },

  // 8. Sequential gearbox shift click
  playGearShift() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const thump = ctx.createOscillator();
    const tg = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(190, now);
    thump.frequency.exponentialRampToValueAtTime(75, now + 0.055);
    tg.gain.setValueAtTime(0.09, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    thump.connect(tg);
    tg.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.065);
  },

  // 9. Gold Redline unlock chime (100 pts)
  playGoldUnlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66, 1567.98]; // D5, A5, D6, G6 shimmer
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  },

  // 10. Short playful turbo chirp + mini BOV flutter when clicking Turbo the Snail
  playTurboPoke() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Quick compressor spool chirp
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(3400, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.36);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.37);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);

    // Snappy "stu-tu-tu" BOV flutter
    [0.24, 0.32, 0.40].forEach((offset, idx) => {
      const t = now + offset;
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2800 - idx * 420, t);
      bp.Q.value = 3.2;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.1 * Math.pow(0.75, idx), t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.08);
    });
  }
};
