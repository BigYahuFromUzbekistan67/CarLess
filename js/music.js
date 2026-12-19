// CarLess - Light Drum & Bass background music (Web Audio API, zero external files)
// Four synthesized tracks, each with its own tempo, key, drum kit, bass, pads and song
// structure (intro -> build -> drop -> breakdown -> drop -> outro). Tracks are shuffled.

(function () {
  // ------------------------------------------------------------------ shared layer sets
  const FULL = ['pad', 'pluck', 'bass', 'hat', 'kick', 'snare'];
  const FULL_LEAD = FULL.concat('lead');

  // ------------------------------------------------------------------ TRACKS
  // chords:   bass = MIDI root, notes = pad voicing (MIDI)
  // bass:     patterns[variant][bar % 4] = [[step, lengthInSteps, semitoneOffset, velocity], ...]
  // drums:    one set per variant (sections choose which); each is indexed by bar % 4
  // pluck:    patterns[bar % 4] = [[step, chordNoteIndex], ...]
  // lead:     patterns[bar % 4] = [[step, chordNoteIndex, lengthInSteps], ...]
  // structure: sections in order; v = variant (drum + bass set)
  const TRACKS = [
    // =============================================================== 1. MIDNIGHT DRIVE
    {
      name: 'Midnight Drive',
      bpm: 174,
      barsPerChord: 1,
      chords: [
        { bass: 33, notes: [57, 60, 64, 67, 71] },  // Am9
        { bass: 29, notes: [53, 57, 60, 64, 67] },  // Fmaj7
        { bass: 36, notes: [52, 55, 59, 62, 64] },  // Cmaj9
        { bass: 31, notes: [55, 59, 62, 64, 69] },  // G6/9
        { bass: 33, notes: [57, 60, 64, 67, 71] },  // Am9
        { bass: 29, notes: [53, 57, 60, 64, 67] },  // Fmaj7
        { bass: 38, notes: [50, 53, 57, 60, 64] },  // Dm9
        { bass: 40, notes: [52, 57, 59, 62, 64] }   // E7sus4
      ],
      kit: { kickHz: 160, kickEnd: 48, kickDecay: 0.22, kickGain: 0.5, snareHz: 2100, snareTone: 220, snareGain: 0.26, snareDecay: 0.15, hatHz: 7500, hatGain: 0.07 },
      drums: [
        { kick: [[0, 10], [0, 2, 10], [0, 10], [0, 2, 10]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[[7, 0.22]], [[15, 0.3]], [[7, 0.22]], [[15, 0.3]]],
          hat: 'eighth', open: [[], [14], [], [14]] },
        { kick: [[0, 10], [0, 7, 10], [0, 10], [0, 2, 10, 13]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[[7, 0.2], [14, 0.2]], [[15, 0.3]], [[7, 0.2], [11, 0.15]], [[14, 0.25], [15, 0.3]]],
          hat: 'sixteenth', open: [[], [14], [], [6, 14]] }
      ],
      bass: {
        type: 'sub', gain: 0.3,
        patterns: [
          [[[0, 6.5, 0, 1], [10, 4, 0, 1]],
           [[0, 6.5, 0, 1], [7, 1.8, 12, 0.7], [10, 4, 0, 1]],
           [[0, 6.5, 0, 1], [10, 4, 0, 1], [14, 1.8, 7, 0.7]],
           [[0, 6.5, 0, 1], [7, 1.8, 12, 0.7], [10, 4, 0, 1]]],
          [[[0, 3, 0, 1], [3, 1.5, 0, 0.6], [6, 2, 7, 0.7], [10, 4, 0, 1], [14, 2, 12, 0.6]],
           [[0, 6, 0, 1], [6, 1.5, 12, 0.6], [10, 3, 0, 1], [13, 2, 7, 0.7]],
           [[0, 3, 0, 1], [3, 1.5, 0, 0.6], [10, 4, 0, 1], [14, 2, 7, 0.7]],
           [[0, 6, 0, 1], [8, 2, 12, 0.6], [10, 4, 0, 1], [14, 1.5, 5, 0.6]]]
        ]
      },
      pad: { type: 'soft', gain: 0.05, lo: 900, hi: 1800, attack: 0.4 },
      pluck: {
        type: 'tri', gain: 0.07, skip: 0.15,
        patterns: [
          [[0, 4], [3, 2], [6, 3], [10, 1], [13, 2]],
          [[2, 3], [5, 4], [8, 2], [11, 3], [14, 1]],
          [[0, 3], [3, 4], [7, 2], [10, 3], [12, 1]],
          [[1, 2], [4, 3], [8, 4], [11, 2], [14, 3]]
        ]
      },
      lead: {
        wave: 'triangle', gain: 0.05,
        patterns: [
          [[0, 4, 6], [8, 3, 4]],
          [[0, 2, 3], [4, 3, 3], [10, 4, 5]],
          [[0, 3, 5], [8, 4, 3], [12, 2, 3]],
          [[0, 4, 2], [3, 3, 2], [6, 2, 4], [12, 3, 4]]
        ]
      },
      delay: { steps: 3, fb: 0.38, wet: 0.55 },
      structure: [
        { bars: 8,  layers: ['pad', 'pluck'], v: 0 },
        { bars: 8,  layers: ['pad', 'pluck', 'bass', 'hat'], v: 0, riser: true },
        { bars: 16, layers: FULL, v: 0, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'lead'], v: 0, riser: true },
        { bars: 16, layers: FULL_LEAD, v: 1, fill: true, crash: true },
        { bars: 16, layers: FULL, v: 0, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'bass', 'hat'], v: 0 }
      ]
    },

    // =============================================================== 2. NEON RAIN (jungle roller)
    {
      name: 'Neon Rain',
      bpm: 172,
      barsPerChord: 1,
      chords: [
        { bass: 38, notes: [50, 53, 57, 60, 64] },  // Dm9
        { bass: 34, notes: [53, 58, 62, 65, 69] },  // Bbmaj7
        { bass: 31, notes: [55, 58, 62, 65, 69] },  // Gm9
        { bass: 33, notes: [57, 62, 64, 67, 71] },  // A7sus4
        { bass: 38, notes: [50, 53, 57, 60, 64] },  // Dm9
        { bass: 34, notes: [53, 58, 62, 65, 69] },  // Bbmaj7
        { bass: 36, notes: [52, 55, 59, 64, 67] },  // Cmaj7
        { bass: 33, notes: [52, 55, 61, 64, 67] }   // A7
      ],
      kit: { kickHz: 170, kickEnd: 52, kickDecay: 0.18, kickGain: 0.45, snareHz: 2600, snareTone: 240, snareGain: 0.3, snareDecay: 0.13, hatHz: 8500, hatGain: 0.065 },
      drums: [
        { kick: [[0, 2, 10], [0, 2, 10], [0, 2, 10], [0, 2, 8, 10]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[[7, 0.25], [9, 0.2], [15, 0.2]], [[7, 0.25], [14, 0.2]], [[7, 0.25], [9, 0.2], [15, 0.25]], [[6, 0.2], [9, 0.25], [14, 0.25], [15, 0.2]]],
          hat: 'shaker', open: [[], [], [], [14]] },
        { kick: [[0, 10], [0, 2, 10], [0, 5, 10], [0, 2, 10, 13]], snare: [[4, 12], [4, 12], [4, 12], [4, 10, 12]],
          ghost: [[[7, 0.3], [9, 0.25], [14, 0.2]], [[3, 0.2], [7, 0.25], [15, 0.25]], [[7, 0.3], [9, 0.25], [15, 0.2]], [[3, 0.2], [6, 0.2], [14, 0.3], [15, 0.25]]],
          hat: 'sixteenth', open: [[], [14], [], [6, 14]] }
      ],
      bass: {
        type: 'sub', gain: 0.28,
        patterns: [
          [[[0, 2, 0, 1], [2, 2, 0, 0.7], [6, 2, 0, 0.9], [10, 2, 0, 1], [12, 2, 7, 0.7], [14, 2, 5, 0.7]],
           [[0, 3, 0, 1], [3, 2, 0, 0.7], [8, 2, 0, 0.9], [10, 3, 0, 1], [14, 2, 7, 0.7]],
           [[0, 2, 0, 1], [2, 2, 0, 0.7], [6, 2, 12, 0.7], [10, 2, 0, 1], [13, 3, 5, 0.7]],
           [[0, 3, 0, 1], [4, 2, 0, 0.8], [7, 2, 7, 0.7], [10, 3, 0, 1], [14, 2, 12, 0.6]]],
          [[[0, 2, 0, 1], [2, 1.5, 12, 0.6], [4, 2, 0, 0.8], [6, 2, 7, 0.7], [10, 2, 0, 1], [12, 2, 5, 0.7], [14, 2, 7, 0.7]],
           [[0, 2, 0, 1], [3, 2, 0, 0.7], [6, 1.5, 12, 0.6], [8, 2, 0, 0.9], [10, 2, 0, 1], [13, 3, 7, 0.7]],
           [[0, 3, 0, 1], [3, 1.5, 0, 0.7], [6, 2, 7, 0.7], [9, 1.5, 5, 0.7], [10, 3, 0, 1], [14, 2, 12, 0.6]],
           [[0, 2, 0, 1], [2, 2, 0, 0.7], [4, 2, 12, 0.6], [8, 2, 0, 0.9], [10, 2, 7, 0.9], [12, 2, 5, 0.8], [14, 2, 0, 0.8]]]
        ]
      },
      pad: { type: 'saw', gain: 0.032, lo: 700, hi: 1500, attack: 0.6 },
      pluck: {
        type: 'keys', gain: 0.075, skip: 0.1,
        patterns: [
          [[2, 1], [3, 2], [6, 3], [10, 1], [11, 4]],
          [[0, 2], [3, 3], [7, 4], [10, 2], [14, 1]],
          [[2, 3], [5, 1], [6, 2], [10, 4], [13, 3]],
          [[0, 1], [4, 3], [7, 2], [11, 4], [12, 3], [15, 1]]
        ]
      },
      lead: {
        wave: 'sine', gain: 0.06,
        patterns: [
          [[0, 3, 4], [6, 4, 2], [10, 3, 6]],
          [[2, 4, 3], [8, 2, 4], [12, 3, 4]],
          [[0, 4, 6], [10, 2, 3], [13, 3, 3]],
          [[0, 3, 3], [4, 4, 3], [8, 3, 2], [12, 2, 4]]
        ]
      },
      delay: { steps: 3, fb: 0.46, wet: 0.6 },
      structure: [
        { bars: 8,  layers: ['pad', 'pluck', 'hat'], v: 0 },
        { bars: 16, layers: FULL, v: 0, fill: true, crash: true },
        { bars: 16, layers: FULL_LEAD, v: 1, fill: true },
        { bars: 8,  layers: ['pad', 'pluck', 'lead'], v: 0, riser: true },
        { bars: 16, layers: FULL_LEAD, v: 1, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'bass', 'hat'], v: 0 }
      ]
    },

    // =============================================================== 3. SUNRISE ROLLER (bright, uplifting)
    {
      name: 'Sunrise Roller',
      bpm: 176,
      barsPerChord: 1,
      chords: [
        { bass: 31, notes: [55, 59, 62, 66, 69] },  // Gmaj9
        { bass: 40, notes: [52, 55, 59, 62, 66] },  // Em9
        { bass: 36, notes: [48, 52, 55, 59, 62] },  // Cmaj9
        { bass: 38, notes: [50, 54, 57, 64, 66] },  // Dadd9
        { bass: 35, notes: [54, 57, 61, 62, 66] },  // Bm9
        { bass: 36, notes: [48, 52, 55, 59, 62] },  // Cmaj9
        { bass: 33, notes: [57, 60, 64, 67, 71] },  // Am9
        { bass: 38, notes: [55, 60, 64, 67, 69] }   // D11
      ],
      kit: { kickHz: 150, kickEnd: 50, kickDecay: 0.2, kickGain: 0.5, snareHz: 2300, snareTone: 210, snareGain: 0.24, snareDecay: 0.15, hatHz: 8000, hatGain: 0.065 },
      drums: [
        { kick: [[0, 10], [0, 10], [0, 6, 10], [0, 10]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[], [[15, 0.25]], [], [[14, 0.2], [15, 0.25]]],
          hat: 'offbeat', open: [[], [], [], [14]] },
        { kick: [[0, 10], [0, 2, 10], [0, 10], [0, 2, 10, 13]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[[7, 0.2]], [[15, 0.3]], [[7, 0.2], [11, 0.15]], [[14, 0.2], [15, 0.3]]],
          hat: 'sixteenth', open: [[], [14], [], [14]] }
      ],
      bass: {
        type: 'sub', gain: 0.29,
        patterns: [
          [[[0, 4, 0, 1], [6, 2, 0, 0.8], [8, 3, 7, 0.8], [12, 3, 0, 0.9]],
           [[0, 4, 0, 1], [6, 2, 12, 0.7], [10, 4, 0, 1], [14, 2, 7, 0.7]],
           [[0, 4, 0, 1], [6, 2, 0, 0.8], [8, 3, 7, 0.8], [12, 4, 12, 0.7]],
           [[0, 6, 0, 1], [10, 3, 0, 1], [13, 3, 7, 0.8]]],
          [[[0, 3, 0, 1], [3, 1.5, 12, 0.6], [6, 2, 0, 0.8], [8, 2, 7, 0.8], [10, 4, 0, 1], [14, 2, 12, 0.6]],
           [[0, 3, 0, 1], [4, 2, 7, 0.8], [6, 2, 12, 0.7], [10, 3, 0, 1], [13, 3, 7, 0.8]],
           [[0, 3, 0, 1], [3, 1.5, 12, 0.6], [6, 2, 0, 0.8], [10, 4, 0, 1], [14, 2, 7, 0.7]],
           [[0, 2, 0, 1], [2, 2, 12, 0.7], [4, 2, 7, 0.8], [8, 2, 0, 0.9], [10, 4, 0, 1], [14, 2, 5, 0.7]]]
        ]
      },
      pad: { type: 'glass', gain: 0.05, lo: 1400, hi: 2600, attack: 0.3 },
      pluck: {
        type: 'saw', gain: 0.042, skip: 0.1,
        patterns: [
          [[0, 1], [2, 2], [4, 3], [6, 4], [8, 3], [10, 2], [12, 1], [14, 2]],
          [[0, 2], [2, 3], [4, 4], [6, 3], [8, 2], [10, 1], [12, 2], [14, 3]],
          [[0, 3], [3, 4], [6, 3], [8, 2], [11, 1], [14, 2]],
          [[0, 1], [2, 3], [4, 2], [6, 4], [8, 3], [10, 4], [12, 2], [15, 3]]
        ]
      },
      lead: {
        wave: 'triangle', gain: 0.055,
        patterns: [
          [[0, 4, 3], [4, 3, 2], [6, 4, 2], [8, 2, 6]],
          [[0, 3, 3], [4, 4, 3], [8, 3, 3], [12, 4, 4]],
          [[0, 4, 2], [2, 3, 2], [4, 2, 4], [10, 3, 3], [13, 4, 3]],
          [[0, 2, 6], [8, 4, 4], [12, 3, 4]]
        ]
      },
      delay: { steps: 2, fb: 0.3, wet: 0.5 },
      structure: [
        { bars: 8,  layers: ['pad', 'pluck'], v: 0 },
        { bars: 16, layers: FULL, v: 0, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'lead'], v: 0, riser: true },
        { bars: 16, layers: FULL_LEAD, v: 1, fill: true, crash: true },
        { bars: 16, layers: FULL, v: 0, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'hat', 'bass'], v: 0 }
      ]
    },

    // =============================================================== 4. DEEP SPACE (dark, sparse, reese)
    {
      name: 'Deep Space',
      bpm: 170,
      barsPerChord: 2,
      chords: [
        { bass: 36, notes: [51, 55, 58, 62, 67] },  // Cm9
        { bass: 32, notes: [51, 56, 60, 63, 67] },  // Abmaj7
        { bass: 29, notes: [53, 56, 60, 63, 67] },  // Fm9
        { bass: 31, notes: [55, 58, 62, 65, 67] },  // Gm7
        { bass: 36, notes: [51, 55, 58, 62, 67] },  // Cm9
        { bass: 32, notes: [51, 56, 60, 63, 67] },  // Abmaj7
        { bass: 39, notes: [51, 55, 58, 62, 67] },  // Ebmaj7
        { bass: 31, notes: [59, 62, 65, 68, 71] }   // G7b9
      ],
      kit: { kickHz: 140, kickEnd: 42, kickDecay: 0.3, kickGain: 0.55, snareHz: 1700, snareTone: 180, snareGain: 0.24, snareDecay: 0.2, hatHz: 6500, hatGain: 0.06 },
      drums: [
        { kick: [[0, 10], [0, 10], [0, 11], [0, 10]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[], [[15, 0.2]], [], [[14, 0.2]]],
          hat: 'sparse', open: [[], [], [], []] },
        { kick: [[0, 10], [0, 6, 10], [0, 10], [0, 6, 10, 14]], snare: [[4, 12], [4, 12], [4, 12], [4, 12]],
          ghost: [[[7, 0.2]], [[15, 0.25]], [[7, 0.2], [11, 0.15]], [[14, 0.25], [15, 0.2]]],
          hat: 'shaker', open: [[], [14], [], [14]] }
      ],
      bass: {
        type: 'reese', gain: 0.22,
        patterns: [
          [[[0, 10, 0, 1], [10, 6, 0, 1]],
           [[0, 16, 0, 1]],
           [[0, 10, 0, 1], [10, 3, 7, 0.8], [13, 3, 5, 0.8]],
           [[0, 16, 0, 1]]],
          [[[0, 6, 0, 1], [6, 4, 0, 0.8], [10, 6, 0, 1]],
           [[0, 10, 0, 1], [10, 3, 0, 0.9], [13, 3, 12, 0.7]],
           [[0, 6, 0, 1], [6, 4, 7, 0.8], [10, 6, 0, 1]],
           [[0, 8, 0, 1], [8, 2, 0, 0.8], [10, 6, 5, 1]]]
        ]
      },
      pad: { type: 'saw', gain: 0.03, lo: 450, hi: 1100, attack: 1.2 },
      pluck: {
        type: 'bell', gain: 0.06, skip: 0.1,
        patterns: [
          [[0, 4], [6, 3], [11, 4]],
          [[3, 3], [8, 4], [14, 2]],
          [[0, 3], [7, 4], [12, 2]],
          [[4, 4], [10, 3], [13, 4]]
        ]
      },
      lead: {
        wave: 'sine', gain: 0.055,
        patterns: [
          [[0, 3, 12]],
          [[4, 4, 10]],
          [[0, 2, 8], [8, 3, 8]],
          [[2, 4, 12]]
        ]
      },
      delay: { steps: 6, fb: 0.5, wet: 0.65 },
      structure: [
        { bars: 16, layers: ['pad', 'pluck'], v: 0 },
        { bars: 16, layers: FULL, v: 0, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'lead', 'bass'], v: 0, riser: true },
        { bars: 16, layers: FULL_LEAD, v: 1, fill: true, crash: true },
        { bars: 8,  layers: ['pad', 'pluck', 'bass', 'hat'], v: 1 }
      ]
    }
  ];

  // ------------------------------------------------------------------ ENGINE
  const MusicFX = {
    VOLUME: 0.5,          // overall music loudness (kept low so UI sound effects stay on top)
    LOOKAHEAD: 0.14,      // seconds scheduled ahead
    TICK_MS: 25,

    tracks: TRACKS,
    track: null,
    barMap: [],
    totalSteps: 0,
    bag: [],
    lastIdx: -1,

    ctx: null,
    enabled: true,        // user preference (persisted)
    playing: false,
    started: false,       // true once a user gesture has allowed audio
    timer: null,
    stopTimer: null,
    nextTime: 0,
    stepCount: 0,
    noiseBuffer: null,
    master: null,
    bus: null,
    delayIn: null,
    delay: null,
    fb: null,
    wet: null,
    btn: null,

    get stepDur() { return 60 / (this.track ? this.track.bpm : 174) / 4; },
    mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); },

    // ---------------------------------------------------------------- setup
    init() {
      try {
        this.enabled = localStorage.getItem('carless_music_muted') !== 'true';
      } catch (_) {
        this.enabled = true;
      }

      this.createButton();

      // Browsers block audio until a user gesture: start music on the first interaction.
      const unlock = () => {
        document.removeEventListener('pointerdown', unlock, true);
        document.removeEventListener('keydown', unlock, true);
        this.started = true;
        if (this.enabled) this.start();
      };
      document.addEventListener('pointerdown', unlock, true);
      document.addEventListener('keydown', unlock, true);

      // Save CPU/battery: pause while the tab is hidden.
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.playing) return;
        if (document.hidden) this.ctx.suspend().catch(() => {});
        else this.ctx.resume().catch(() => {});
      });
    },

    createButton() {
      if (document.getElementById('music-toggle-btn')) return;
      const btn = document.createElement('button');
      btn.id = 'music-toggle-btn';
      btn.className = 'sound-toggle-btn music-toggle-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Toggle background music');
      btn.textContent = '🎵';
      this.btn = btn;
      this.updateButton();

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.enabled = !this.enabled;
        try { localStorage.setItem('carless_music_muted', String(!this.enabled)); } catch (_) {}
        if (this.enabled) { this.started = true; this.start(); }
        else this.stop();
        this.updateButton();
      });

      document.body.appendChild(btn);
    },

    updateButton() {
      if (!this.btn) return;
      if (this.enabled) {
        const now = this.playing && this.track ? ' – now playing: ' + this.track.name : '';
        this.btn.title = 'Music ON (click to mute)' + now;
      } else {
        this.btn.title = 'Music OFF (click to enable)';
      }
      this.btn.classList.toggle('muted', !this.enabled);
    },

    buildGraph() {
      const ctx = this.ctx;

      this.master = ctx.createGain();
      this.master.gain.value = 0.0001;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 3;
      comp.attack.value = 0.01;
      comp.release.value = 0.2;

      this.bus = ctx.createGain();
      this.bus.connect(comp);
      comp.connect(this.master);
      this.master.connect(ctx.destination);

      // Feedback delay for plucks / leads (time, feedback and level are set per track)
      this.delay = ctx.createDelay(2.0);
      this.fb = ctx.createGain();
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 2200;
      this.wet = ctx.createGain();

      this.delayIn = ctx.createGain();
      this.delayIn.connect(this.delay);
      this.delay.connect(damp);
      damp.connect(this.fb);
      this.fb.connect(this.delay);
      damp.connect(this.wet);
      this.wet.connect(this.bus);

      // Shared noise buffer for snares / hats / risers
      const len = ctx.sampleRate;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    },

    // ---------------------------------------------------------------- track selection
    pickNext() {
      if (!this.bag.length) {
        const refill = () => {
          this.bag = this.tracks.map((_, i) => i);
          for (let i = this.bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
          }
        };
        refill();
        // never repeat the same track back-to-back across a reshuffle
        let guard = 0;
        while (this.bag.length > 1 && this.bag[this.bag.length - 1] === this.lastIdx && guard++ < 10) refill();
      }
      this.lastIdx = this.bag.pop();
      return this.tracks[this.lastIdx];
    },

    loadTrack(tr) {
      this.track = tr;
      this.stepCount = 0;

      // Flatten the song structure into a per-bar lookup
      this.barMap = [];
      tr.structure.forEach((sec) => {
        if (!sec.set) sec.set = new Set(sec.layers);
        for (let i = 0; i < sec.bars; i++) this.barMap.push({ sec, barsLeft: sec.bars - i, first: i === 0 });
      });
      this.totalSteps = this.barMap.length * 16;

      // Per-track delay setup
      if (this.delay) {
        const now = this.ctx.currentTime;
        this.delay.delayTime.setTargetAtTime(this.stepDur * tr.delay.steps, now, 0.05);
        this.fb.gain.setTargetAtTime(tr.delay.fb, now, 0.05);
        this.wet.gain.setTargetAtTime(tr.delay.wet, now, 0.05);
      }
      this.updateButton();
    },

    // ---------------------------------------------------------------- transport
    start() {
      if (!this.enabled || !this.started) return;

      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.buildGraph();
      }

      clearTimeout(this.stopTimer);
      this.stopTimer = null;
      this.ctx.resume().catch(() => {});

      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(this.VOLUME, now + 2.0);

      if (this.playing) return;
      this.playing = true;
      this.loadTrack(this.pickNext());
      this.nextTime = now + 0.1;
      this.timer = setInterval(() => this.tick(), this.TICK_MS);
    },

    stop() {
      if (!this.ctx || !this.playing) return;
      this.playing = false;
      clearInterval(this.timer);
      this.timer = null;

      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now);
      this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

      this.stopTimer = setTimeout(() => {
        if (!this.playing && this.ctx) this.ctx.suspend().catch(() => {});
      }, 700);
    },

    tick() {
      if (!this.ctx) return;
      // If the tab was suspended for a long time, don't burst-schedule old steps.
      if (this.nextTime < this.ctx.currentTime - 0.5) this.nextTime = this.ctx.currentTime + 0.05;

      while (this.nextTime < this.ctx.currentTime + this.LOOKAHEAD) {
        if (this.stepCount >= this.totalSteps) this.loadTrack(this.pickNext()); // song over -> next random one
        this.scheduleStep(this.stepCount, this.nextTime);
        this.nextTime += this.stepDur;
        this.stepCount++;
      }
    },

    // ---------------------------------------------------------------- sequencer
    scheduleStep(n, t) {
      const tr = this.track;
      const s = n % 16;
      const bar = (n - s) / 16;
      const info = this.barMap[bar];
      const sec = info.sec;
      const L = sec.set;
      const v = sec.v || 0;
      const b4 = bar % 4;
      const chord = tr.chords[Math.floor(bar / tr.barsPerChord) % tr.chords.length];
      const d = tr.drums[v];
      const dur = this.stepDur;

      // ----- Section / harmony events
      if (s === 0) {
        if (L.has('pad') && bar % tr.barsPerChord === 0) this.playPad(chord.notes, t, tr);
        if (info.first && sec.crash) this.playCrash(t);
        if (sec.riser && info.barsLeft === 2) this.playRiser(t, dur * 32);
      }

      if (L.has('bass')) {
        tr.bass.patterns[v][b4].forEach((p) => {
          if (p[0] === s) this.playBass(chord.bass + p[2], t, p[1] * dur, p[3], tr.bass);
        });
      }

      if (L.has('pluck')) {
        tr.pluck.patterns[b4].forEach((p) => {
          if (p[0] !== s || Math.random() < tr.pluck.skip) return;
          let midi = chord.notes[p[1] % chord.notes.length];
          while (midi < 62) midi += 12;
          this.playPluck(midi, t, 0.6 + Math.random() * 0.4, tr.pluck);
        });
      }

      if (L.has('lead')) {
        tr.lead.patterns[b4].forEach((p) => {
          if (p[0] !== s) return;
          let midi = chord.notes[p[1] % chord.notes.length];
          while (midi < 64) midi += 12;
          this.playLead(midi, t, p[2] * dur, tr.lead);
        });
      }

      // ----- Drums
      const fill = info.barsLeft === 1 && sec.fill && L.has('snare');

      if (L.has('kick') && d.kick[b4].includes(s)) {
        this.playKick(t, (s === 0 || s === 10) ? 1 : 0.55, tr.kit);
      }

      if (L.has('snare')) {
        if (fill && s >= 12) {
          this.playSnare(t, 0.45 + (s - 12) * 0.17, tr.kit); // snare roll into the next section
        } else {
          if (s === 4 || s === 12) this.playSnare(t, 1, tr.kit);
          if (!fill) d.ghost[b4].forEach((g) => { if (g[0] === s) this.playSnare(t, g[1], tr.kit); });
        }
      }

      if (L.has('hat')) {
        this.scheduleHat(d.hat, s, t, tr.kit);
        if (L.has('kick') && d.open[b4].includes(s)) this.playHat(t, 0.45, true, tr.kit);
      }
    },

    scheduleHat(style, s, t, kit) {
      switch (style) {
        case 'eighth':
          if (s % 2 === 0) this.playHat(t, s % 4 === 2 ? 0.55 : 0.35, false, kit);
          else if (s % 4 === 3) this.playHat(t, 0.16, false, kit);
          break;
        case 'sixteenth':
          this.playHat(t, s % 4 === 2 ? 0.55 : (s % 2 === 0 ? 0.32 : 0.18), false, kit);
          break;
        case 'offbeat':
          if (s % 4 === 2) this.playHat(t, 0.5, true, kit);
          else if (s % 4 === 0) this.playHat(t, 0.28, false, kit);
          else if (s % 2 === 1) this.playHat(t, 0.13, false, kit);
          break;
        case 'shaker': {
          const vel = [0.34, 0.14, 0.26, 0.18, 0.38, 0.14, 0.26, 0.2][s % 8];
          this.playHat(t, vel, false, kit, true);
          break;
        }
        case 'sparse':
          if (s % 4 === 2) this.playHat(t, 0.4, false, kit);
          else if (s === 15) this.playHat(t, 0.15, false, kit);
          break;
      }
    },

    // ---------------------------------------------------------------- drum voices
    playKick(t, vel, kit) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kit.kickHz, t);
      osc.frequency.exponentialRampToValueAtTime(kit.kickEnd, t + 0.1);
      g.gain.setValueAtTime(kit.kickGain * vel, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + kit.kickDecay);
      osc.connect(g);
      g.connect(this.bus);
      osc.start(t);
      osc.stop(t + kit.kickDecay + 0.02);
    },

    playSnare(t, vel, kit) {
      const ctx = this.ctx;

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = kit.snareHz;
      bp.Q.value = 0.8;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(kit.snareGain * vel, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + kit.snareDecay);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.bus);
      noise.start(t);
      noise.stop(t + kit.snareDecay + 0.02);

      const tone = ctx.createOscillator();
      const tg = ctx.createGain();
      tone.type = 'triangle';
      tone.frequency.setValueAtTime(kit.snareTone, t);
      tone.frequency.exponentialRampToValueAtTime(kit.snareTone * 0.68, t + 0.07);
      tg.gain.setValueAtTime(kit.snareGain * 0.6 * vel, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      tone.connect(tg);
      tg.connect(this.bus);
      tone.start(t);
      tone.stop(t + 0.1);
    },

    playHat(t, vel, open, kit, shaker) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = shaker ? kit.hatHz * 0.65 : kit.hatHz;
      const g = ctx.createGain();
      const len = open ? 0.18 : (shaker ? 0.06 : 0.04);
      g.gain.setValueAtTime(kit.hatGain * vel, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.bus);
      src.start(t);
      src.stop(t + len + 0.02);
    },

    playCrash(t) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.bus);
      src.start(t);
      src.stop(t + 1.15);
    },

    // Rising filtered noise sweep into the next drop
    playRiser(t, dur) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(500, t);
      bp.frequency.exponentialRampToValueAtTime(7000, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + dur * 0.95);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.bus);
      src.start(t);
      src.stop(t + dur + 0.1);
    },

    // ---------------------------------------------------------------- melodic voices
    playBass(midi, t, dur, vel, cfg) {
      const ctx = this.ctx;
      const f = this.mtof(midi);
      const g = ctx.createGain();
      const peak = cfg.gain * vel;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.012);
      g.gain.setValueAtTime(peak, t + Math.max(0.02, dur - 0.06));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      g.connect(this.bus);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.connect(g);

      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.value = f;
      sub.connect(lp);
      const oscs = [sub];

      if (cfg.type === 'reese') {
        // two detuned saws an octave up, slowly breathing filter = dark "reese" growl
        lp.frequency.setValueAtTime(260, t);
        lp.frequency.linearRampToValueAtTime(720, t + dur * 0.5);
        lp.frequency.linearRampToValueAtTime(320, t + dur);
        lp.Q.value = 2;
        [-11, 11].forEach((cents) => {
          const saw = ctx.createOscillator();
          const sg = ctx.createGain();
          saw.type = 'sawtooth';
          saw.frequency.value = f * 2;
          saw.detune.value = cents;
          sg.gain.value = 0.32;
          saw.connect(sg);
          sg.connect(lp);
          oscs.push(saw);
        });
      } else {
        lp.frequency.value = 420;
        const harm = ctx.createOscillator();   // triangle octave: audible on laptop speakers
        const hg = ctx.createGain();
        harm.type = 'triangle';
        harm.frequency.value = f * 2;
        hg.gain.value = 0.28;
        harm.connect(hg);
        hg.connect(lp);
        oscs.push(harm);
      }

      oscs.forEach((o) => { o.start(t); o.stop(t + dur + 0.02); });
    },

    playPad(notes, t, tr) {
      const ctx = this.ctx;
      const cfg = tr.pad;
      const dur = this.stepDur * 16 * tr.barsPerChord;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cfg.lo, t);
      lp.frequency.linearRampToValueAtTime(cfg.hi, t + dur * 0.5);
      lp.frequency.linearRampToValueAtTime(cfg.lo * 1.1, t + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(cfg.gain, t + cfg.attack);
      g.gain.setValueAtTime(cfg.gain, t + dur - 0.1);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.5);

      lp.connect(g);
      g.connect(this.bus);

      let voices;
      if (cfg.type === 'saw') voices = [['sawtooth', -8, 0.3], ['sawtooth', 8, 0.3]];
      else if (cfg.type === 'glass') voices = [['triangle', 0, 0.45], ['sine', 7, 0.7], ['sine', 1200, 0.12]];
      else voices = [['triangle', 0, 0.45], ['sine', 7, 0.7]];

      notes.forEach((m) => {
        voices.forEach(([type, cents, level]) => {
          const osc = ctx.createOscillator();
          const vg = ctx.createGain();
          osc.type = type;
          osc.frequency.value = this.mtof(m);
          osc.detune.value = cents;
          vg.gain.value = level;
          osc.connect(vg);
          vg.connect(lp);
          osc.start(t);
          osc.stop(t + dur + 0.55);
        });
      });
    },

    playPluck(midi, t, vel, cfg) {
      const ctx = this.ctx;
      const f = this.mtof(midi);
      const out = ctx.createGain();
      out.gain.value = cfg.gain * vel;
      out.connect(this.bus);
      out.connect(this.delayIn);

      let tail = out;
      let voices;
      switch (cfg.type) {
        case 'keys':
          voices = [[1, 1, 0.55, 'sine'], [2, 0.3, 0.25, 'sine'], [4, 0.08, 0.1, 'sine']];
          break;
        case 'bell':
          voices = [[1, 1, 0.9, 'sine'], [2.76, 0.35, 0.35, 'sine'], [5.4, 0.12, 0.15, 'sine']];
          break;
        case 'saw': {
          voices = [[1, 1, 0.3, 'sawtooth']];
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(4200, t);
          lp.frequency.exponentialRampToValueAtTime(800, t + 0.25);
          lp.connect(out);
          tail = lp;
          break;
        }
        default: { // 'tri'
          voices = [[1, 1, 0.32, 'triangle']];
          const lp = ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(3200, t);
          lp.frequency.exponentialRampToValueAtTime(700, t + 0.28);
          lp.connect(out);
          tail = lp;
        }
      }

      voices.forEach(([ratio, level, decay, wave]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = wave;
        osc.frequency.value = f * ratio;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(level, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
        osc.connect(g);
        g.connect(tail);
        osc.start(t);
        osc.stop(t + decay + 0.03);
      });
    },

    playLead(midi, t, dur, cfg) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = cfg.wave;
      osc.frequency.value = this.mtof(midi);
      lfo.frequency.value = 5.5;
      lfoGain.gain.value = 7;                     // gentle vibrato (cents)
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);

      lp.type = 'lowpass';
      lp.frequency.value = 2600;

      const end = t + Math.max(dur, 0.1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(cfg.gain, t + 0.04);
      g.gain.setValueAtTime(cfg.gain, end - 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, end + 0.15);

      osc.connect(lp);
      lp.connect(g);
      g.connect(this.bus);
      g.connect(this.delayIn);

      osc.start(t);
      lfo.start(t);
      osc.stop(end + 0.2);
      lfo.stop(end + 0.2);
    }
  };

  window.MusicFX = MusicFX;
})();
