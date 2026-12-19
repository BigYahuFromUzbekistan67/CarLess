// CarLess - Turbo the Snail Mascot
// Home background mascot + in-game mode-aware companion with click shake, particle burst,
// streak-reactive turbine spin, stall reactions, mode accessories, and speech quips.

const TurboMascot = {
  streak: 0,
  pokeCount: 0,
  currentMode: 'home',
  currentScreen: 'screen-home',
  homeSpeechTimer: null,
  compSpeechTimer: null,
  stallTimer: null,
  boostTimer: null,
  shakeTimers: { home: null, companion: null },
  _initialized: false,

  SCREEN_TO_MODE: {
    'screen-home': 'home',
    'screen-badgeless-setup': 'badgeless',
    'screen-badgeless': 'badgeless',
    'screen-priceless': 'priceless',
    'screen-factless-setup': 'factless',
    'screen-factless': 'factless',
    'screen-infoless': 'infoless',
    'screen-commless': 'commless',
    'screen-partless': 'partless',
    'screen-textless': 'textless',
    'screen-lapless-setup': 'lapless',
    'screen-lapless': 'lapless',
    'screen-yearless': 'yearless',
    'screen-daily': 'daily',
    'screen-result': 'result'
  },

  MODE_QUIPS: {
    home: [
      'Turbo spooling…',
      'No car? No problem. Still boosted.',
      'Click my shell for instant boost!',
      'Zero to 60 in… eventually.',
      'Running 18 PSI on pure trivia.'
    ],
    badgeless: 'Monocle on. Let\'s inspect those badges.',
    priceless: 'Big money, big boost. Pick wisely!',
    factless: 'Separating pure torque from pure fiction.',
    infoless: 'Case file open. Track down that spec sheet.',
    commless: 'Copy, we are checking… Radio check!',
    partless: 'Grab the 10mm socket. What part is this?',
    textless: 'Fill in the blanks before the boost drops.',
    lapless: 'Stopwatch ready. Who\'s quickest on track?',
    yearless: 'Goggles on — time-traveling through car history.',
    daily: '7 gears, 7 styles. Hunt for the rare redline!',
    result: 'Checkered flag! Ready for another run?'
  },

  POKE_QUIPS: [
    'STU-TU-TU! Boost engaged!',
    'Whoa! 22 PSI on a snail!',
    'Full spool!! Hold onto your lug nuts!',
    'Wastegate fluttering — I\'m wide awake!',
    'Easy on the throttle, I\'m CarLess!',
    'Anti-lag popping! *BANG* *POP*',
    'Careful, you\'ll hit overboost!',
    'VTEC— wait no, TURBO just kicked in!'
  ],

  CORRECT_QUIPS: [
    'Clean shift! Boost rising!',
    'Spooling faster!',
    'Right in the powerband!',
    'Peak torque! Keep it pinned!',
    'Pure redline knowledge!'
  ],

  STALL_QUIPS: [
    'Stalled! Check engine…',
    'Oof — turbo lag hit hard.',
    'Boost leak detected! Spooling back up…',
    'Missed a shift! Shake it off.'
  ],

  buildSVG(idPrefix) {
    return `
      <svg class="turbo-svg" viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <!-- Warm honey-apricot snail body -->
          <linearGradient id="${idPrefix}-bodyGrad" x1="28" y1="82" x2="164" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fcd34d"/>
            <stop offset="55%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#ea580c"/>
          </linearGradient>
          <!-- Soft creamy-ivory belly -->
          <linearGradient id="${idPrefix}-bellyGrad" x1="30" y1="122" x2="158" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.75"/>
            <stop offset="50%" stop-color="#fffbeb" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#fde68a" stop-opacity="0.8"/>
          </linearGradient>
          <!-- Brushed metallic silver-steel turbo housing -->
          <linearGradient id="${idPrefix}-shellGrad" x1="42" y1="28" x2="118" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f1f5f9"/>
            <stop offset="48%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
          <!-- Racing red exhaust outlet -->
          <linearGradient id="${idPrefix}-nozzleGrad" x1="20" y1="58" x2="48" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#f87171"/>
            <stop offset="55%" stop-color="#ef4444"/>
            <stop offset="100%" stop-color="#b91c1c"/>
          </linearGradient>
          <!-- CarLess signature cyan turbo core glow -->
          <radialGradient id="${idPrefix}-coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#67e8f9" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="#06b6d4" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Soft cyan ground underglow -->
        <ellipse class="turbo-underglow" cx="94" cy="128" rx="64" ry="8" fill="url(#${idPrefix}-coreGlow)" opacity="0.55"/>

        <!-- Exhaust smoke puffs (visible during stall) -->
        <g class="turbo-stall-smoke">
          <circle cx="26" cy="64" r="6.5" fill="#94a3b8" opacity="0.55"/>
          <circle cx="17" cy="52" r="8.5" fill="#64748b" opacity="0.45"/>
          <circle cx="12" cy="38" r="10.5" fill="#475569" opacity="0.3"/>
        </g>

        <!-- Mode Accessory: Pencil (TextLess - tucked behind shell) -->
        <g class="turbo-acc turbo-acc-textless">
          <g transform="translate(102, 26) rotate(28)">
            <rect x="0" y="0" width="38" height="7.5" rx="2.5" fill="#f59e0b" stroke="#0f172a" stroke-width="1.4"/>
            <rect x="0" y="0" width="8" height="7.5" rx="2" fill="#fb7185" stroke="#0f172a" stroke-width="1.4"/>
            <rect x="7" y="0" width="4" height="7.5" fill="#e2e8f0"/>
            <polygon points="38,0 48,3.75 38,7.5" fill="#fde68a" stroke="#0f172a" stroke-width="1.4"/>
            <polygon points="44.5,2.4 48,3.75 44.5,5.1" fill="#0f172a"/>
          </g>
        </g>

        <!-- Plump Chibi Snail Body -->
        <g class="turbo-body-group">
          <!-- Squishy warm honey-apricot body -->
          <path d="M26 118 C34 114, 42 104, 58 101 L114 98 C124 96, 128 80, 142 80 C158 80, 166 93, 165 107 C164 120, 152 125, 134 125 L42 125 C31 125, 22 122, 26 118 Z"
                fill="url(#${idPrefix}-bodyGrad)" stroke="#fef3c7" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Soft creamy belly trim -->
          <path d="M36 123 L138 123 C149 123, 158 119, 161 112"
                stroke="url(#${idPrefix}-bellyGrad)" stroke-width="4.5" stroke-linecap="round"/>
          <!-- Clean racing red & white side stripes -->
          <path d="M104 111 L122 109" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
          <path d="M108 116 L121 114.5" stroke="#fffbeb" stroke-width="2" stroke-linecap="round" opacity="0.85"/>

          <!-- Cute rosy coral blush cheeks -->
          <ellipse cx="131" cy="109" rx="6" ry="3.3" fill="#fb7185" opacity="0.72"/>
          <ellipse cx="157" cy="108" rx="6" ry="3.3" fill="#fb7185" opacity="0.72"/>

          <!-- Short cute stubby eyestalks -->
          <path d="M135 84 C133 74, 130 68, 129 63" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M135 84 C133 74, 130 68, 129 63" stroke="#fef3c7" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
          <path d="M150 84 C153 74, 156 68, 157 62" stroke="#f59e0b" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M150 84 C153 74, 156 68, 157 62" stroke="#fef3c7" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>

          <!-- Left (back) Big Sparkly Kawaii Eye -->
          <g class="turbo-eye-left">
            <circle cx="128" cy="56" r="12.5" fill="#ffffff" stroke="#78350f" stroke-width="2.2"/>
            <g class="turbo-eye-normal">
              <circle cx="129.8" cy="56" r="7.8" fill="#0f172a"/>
              <circle cx="132" cy="52.6" r="3.4" fill="#ffffff"/>
              <circle cx="126.8" cy="59.2" r="1.6" fill="#38bdf8"/>
            </g>
            <path class="turbo-eye-happy" d="M122 57 Q128 49 134 57" stroke="#78350f" stroke-width="2.8" stroke-linecap="round"/>
            <path class="turbo-eye-dizzy" d="M123 51 L133 61 M133 51 L123 61" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>
          </g>

          <!-- Right (front) Big Sparkly Kawaii Eye -->
          <g class="turbo-eye-right">
            <circle cx="158" cy="55" r="13.5" fill="#ffffff" stroke="#78350f" stroke-width="2.2"/>
            <g class="turbo-eye-normal">
              <circle cx="159.8" cy="55" r="8.6" fill="#0f172a"/>
              <circle cx="162.2" cy="51.4" r="3.8" fill="#ffffff"/>
              <circle cx="156.5" cy="58.6" r="1.8" fill="#38bdf8"/>
            </g>
            <path class="turbo-eye-happy" d="M151 56 Q158 47 165 56" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
            <path class="turbo-eye-dizzy" d="M152 49 L164 61 M164 49 L152 61" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round"/>
          </g>

          <!-- Cute Mouth States (:3 smile / happy D grin / wobbly stall) -->
          <path class="turbo-mouth-normal" d="M139 107 Q143 111.5 146 107.5 Q149 111.5 153 107" stroke="#78350f" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
          <path class="turbo-mouth-boost" d="M138 106 Q146 116 154 106 Z" fill="#ef4444" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/>
          <path class="turbo-mouth-stall" d="M139 110 Q143 106.5 146.5 110 T154 110" stroke="#991b1b" stroke-width="2.3" stroke-linecap="round"/>
        </g>

        <!-- BRUSHED STEEL & RACING RED TURBOCHARGER SHELL -->
        <g class="turbo-shell-group">
          <!-- Racing red exhaust outlet nozzle -->
          <rect x="26" y="61" width="24" height="19" rx="5" fill="url(#${idPrefix}-nozzleGrad)" stroke="#fee2e2" stroke-width="2"/>
          <rect x="21" y="57" width="8" height="27" rx="3.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.8"/>

          <!-- Brushed metallic silver compressor housing -->
          <circle cx="80" cy="72" r="41" fill="url(#${idPrefix}-shellGrad)" stroke="#334155" stroke-width="2.6"/>

          <!-- Dark steel housing bolts -->
          <g fill="#334155">
            <circle cx="80" cy="37" r="2.2"/>
            <circle cx="105" cy="47" r="2.2"/>
            <circle cx="115" cy="72" r="2.2"/>
            <circle cx="105" cy="97" r="2.2"/>
            <circle cx="80" cy="107" r="2.2"/>
            <circle cx="55" cy="97" r="2.2"/>
            <circle cx="45" cy="72" r="2.2"/>
            <circle cx="55" cy="47" r="2.2"/>
          </g>

          <!-- Inner Compressor Bore with Racing Red Rim & Cyan Glow -->
          <circle cx="80" cy="72" r="27" fill="#0f172a" stroke="#ef4444" stroke-width="2.4"/>
          <circle class="turbo-core-glow" cx="80" cy="72" r="26" fill="url(#${idPrefix}-coreGlow)"/>

          <!-- Electric Cyan Spinning Turbine Impeller Blades -->
          <g class="turbo-shell-blades">
            <path d="M80 48 C86 55, 87 62, 83 68" stroke="#22d3ee" stroke-width="2.7" stroke-linecap="round"/>
            <path d="M104 72 C97 78, 90 79, 84 75" stroke="#22d3ee" stroke-width="2.7" stroke-linecap="round"/>
            <path d="M80 96 C74 89, 73 82, 77 76" stroke="#22d3ee" stroke-width="2.7" stroke-linecap="round"/>
            <path d="M56 72 C63 66, 70 65, 76 69" stroke="#22d3ee" stroke-width="2.7" stroke-linecap="round"/>

            <path d="M97 55 C96 63, 92 68, 85 70" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M97 89 C89 88, 84 84, 82 77" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M63 89 C64 81, 68 76, 75 74" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M63 55 C71 56, 76 60, 78 67" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>

            <!-- Red & Silver Center Shaft Cap -->
            <circle cx="80" cy="72" r="7" fill="#ef4444" stroke="#f8fafc" stroke-width="2"/>
            <circle cx="80" cy="72" r="2.6" fill="#ffffff"/>
          </g>
        </g>

        <!-- =======================================================
             MODE-SPECIFIC ACCESSORIES (CHIBI-ALIGNED)
             ======================================================= -->

        <!-- 1. BadgeLess: Gold Inspector Monocle + Chain -->
        <g class="turbo-acc turbo-acc-badgeless">
          <circle cx="158" cy="55" r="16" fill="rgba(250, 204, 21, 0.14)" stroke="#fbbf24" stroke-width="2.5"/>
          <path d="M170 64 Q175 80 162 94" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="2.5 2.5" fill="none"/>
        </g>

        <!-- 2. PartLess: Cute Mechanic's Wrench -->
        <g class="turbo-acc turbo-acc-partless">
          <g transform="translate(112, 92) rotate(-22)">
            <rect x="0" y="5" width="28" height="7" rx="3" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.5"/>
            <path d="M27 2 C33 2, 36 5, 36 8.5 C36 12, 33 15, 27 15 L29 11 L29 6 Z" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.5"/>
            <path d="M2 2 C-3 2, -6 5, -6 8.5 C-6 12, -3 15, 2 15 L0 11 L0 6 Z" fill="#f1f5f9" stroke="#0f172a" stroke-width="1.5"/>
          </g>
        </g>

        <!-- 3. LapLess: Mini Racing Stopwatch -->
        <g class="turbo-acc turbo-acc-lapless">
          <g transform="translate(106, 86)">
            <rect x="9" y="0" width="7" height="4.5" rx="1.5" fill="#ef4444" stroke="#0f172a" stroke-width="1.2"/>
            <circle cx="12.5" cy="16" r="11.5" fill="#0f172a" stroke="#ef4444" stroke-width="2.3"/>
            <circle cx="12.5" cy="16" r="8.5" fill="#1e293b"/>
            <line x1="12.5" y1="16" x2="12.5" y2="9.5" stroke="#f8fafc" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="12.5" y1="16" x2="17.5" y2="17.5" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="12.5" cy="16" r="1.5" fill="#fbbf24"/>
          </g>
        </g>

        <!-- 4. CommLess: F1 Race-Engineer Headset + Mic -->
        <g class="turbo-acc turbo-acc-commless">
          <path d="M119 46 Q143 24 166 45" stroke="#06b6d4" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <rect x="112" y="47" width="7.5" height="15" rx="3.8" fill="#1e293b" stroke="#67e8f9" stroke-width="2"/>
          <rect x="166" y="46" width="7.5" height="15" rx="3.8" fill="#1e293b" stroke="#67e8f9" stroke-width="2"/>
          <path d="M170 61 Q174 88 156 105" stroke="#cbd5e1" stroke-width="2" fill="none" stroke-linecap="round"/>
          <ellipse cx="154" cy="106" rx="4" ry="2.6" fill="#0f172a" stroke="#67e8f9" stroke-width="1.5"/>
        </g>

        <!-- 5. PriceLess: Cute VIP Shades -->
        <g class="turbo-acc turbo-acc-priceless">
          <rect x="116" y="46" width="23" height="15" rx="5" fill="#0f172a" stroke="#22c55e" stroke-width="2.3"/>
          <rect x="146" y="45" width="24" height="16" rx="5" fill="#0f172a" stroke="#22c55e" stroke-width="2.3"/>
          <line x1="139" y1="53" x2="146" y2="53" stroke="#22c55e" stroke-width="2.4"/>
          <line x1="121" y1="50" x2="127" y2="56" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>
          <line x1="151" y1="49" x2="157" y2="55" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>
        </g>

        <!-- 6. FactLess: Tiny Scholar Cap -->
        <g class="turbo-acc turbo-acc-factless">
          <polygon points="143,22 168,31 143,40 118,31" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
          <path d="M166 32 L170 44" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
          <circle cx="170" cy="45" r="2.6" fill="#fbbf24"/>
        </g>

        <!-- 7. InfoLess: Mini Detective Magnifier -->
        <g class="turbo-acc turbo-acc-infoless">
          <g transform="translate(109, 82) rotate(-18)">
            <circle cx="11" cy="11" r="9.5" fill="rgba(139, 92, 246, 0.25)" stroke="#a78bfa" stroke-width="2.5"/>
            <line x1="18" y1="18" x2="27" y2="27" stroke="#a78bfa" stroke-width="3.6" stroke-linecap="round"/>
          </g>
        </g>

        <!-- 8. YearLess: Cute Vintage Goggles -->
        <g class="turbo-acc turbo-acc-yearless">
          <line x1="140" y1="55" x2="146" y2="55" stroke="#14b8a6" stroke-width="2.5"/>
          <circle cx="128" cy="56" r="14" fill="rgba(20, 184, 166, 0.16)" stroke="#14b8a6" stroke-width="2.5"/>
          <circle cx="158" cy="55" r="15" fill="rgba(20, 184, 166, 0.16)" stroke="#14b8a6" stroke-width="2.5"/>
        </g>

        <!-- 9. Daily Drive: Cute Mini Gold Crown -->
        <g class="turbo-acc turbo-acc-daily">
          <path d="M62 32 L68 18 L75 26 L80 14 L85 26 L92 18 L98 32 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/>
        </g>
      </svg>
    `;
  },

  init() {
    if (this._initialized) return;
    this._initialized = true;

    this.mountHomeMascot();
    this.mountCompanionMascot();
    this.bindEvents();
    this.observeGameFeedback();
    this.setMode('home');
  },

  mountHomeMascot() {
    const homeScreen = document.getElementById('screen-home');
    if (!homeScreen || document.getElementById('turbo-mascot-home')) return;

    const wrap = document.createElement('div');
    wrap.id = 'turbo-mascot-home';
    wrap.className = 'turbo-mascot-home';
    wrap.dataset.mode = 'home';
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('tabindex', '0');
    wrap.setAttribute('aria-label', 'Turbo the Snail — click for boost!');
    wrap.title = 'Click Turbo for boost!';
    wrap.innerHTML = `
      <div class="turbo-speech" id="turbo-home-speech">Turbo spooling…</div>
      <div class="turbo-tilt">
        <div class="turbo-figure">${this.buildSVG('th')}</div>
      </div>
    `;

    // Place inside screen-home so it lives in the background layer of the home page
    homeScreen.prepend(wrap);

    requestAnimationFrame(() => this.placeHomeMascotRandomly());

    const trigger = (e) => {
      e.stopPropagation();
      this.poke(wrap, 'home');
    };
    wrap.addEventListener('click', trigger);
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger(e);
      }
    });
  },

  mountCompanionMascot() {
    if (document.getElementById('turbo-mascot-companion')) return;

    const wrap = document.createElement('div');
    wrap.id = 'turbo-mascot-companion';
    wrap.className = 'turbo-mascot-companion';
    wrap.dataset.mode = 'home';
    wrap.setAttribute('role', 'button');
    wrap.setAttribute('tabindex', '0');
    wrap.setAttribute('aria-label', 'Turbo the Snail companion — click for boost!');
    wrap.title = 'Click Turbo for boost!';
    wrap.innerHTML = `
      <div class="turbo-speech turbo-speech-compact" id="turbo-comp-speech"></div>
      <div class="turbo-streak-pill" id="turbo-streak-pill" aria-hidden="true"></div>
      <div class="turbo-figure">${this.buildSVG('tc')}</div>
    `;

    document.body.appendChild(wrap);

    const trigger = (e) => {
      e.stopPropagation();
      this.poke(wrap, 'companion');
    };
    wrap.addEventListener('click', trigger);
    wrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger(e);
      }
    });
  },

  bindEvents() {
    // Sync mode & visibility on screen changes
    document.addEventListener('screenChange', (e) => {
      const screenId = (e.detail && e.detail.screen) || 'screen-home';
      this.currentScreen = screenId;
      const mode = this.SCREEN_TO_MODE[screenId] || 'home';
      this.streak = 0;
      this.updateStreakVisuals();
      this.setMode(mode);

      if (screenId === 'screen-home') {
        requestAnimationFrame(() => this.placeHomeMascotRandomly());
      }

      const comp = document.getElementById('turbo-mascot-companion');
      if (comp) {
        const showCompanion = screenId !== 'screen-home';
        comp.classList.toggle('visible', showCompanion);
        if (showCompanion) {
          const line = this.MODE_QUIPS[mode];
          if (typeof line === 'string') this.say(line, 'companion', 3400);
        }
      }
    });

    // Hovering home game cards previews Turbo's accessory & mode quip in the background!
    document.querySelectorAll('#screen-home [data-game]').forEach((card) => {
      const gameKey = (card.dataset.game || '').replace('-setup', '');
      card.addEventListener('mouseenter', () => {
        if (this.currentScreen !== 'screen-home') return;
        const homeEl = document.getElementById('turbo-mascot-home');
        if (homeEl && gameKey) {
          homeEl.dataset.mode = gameKey;
          const line = this.MODE_QUIPS[gameKey];
          if (typeof line === 'string') this.say(line, 'home', 2600);
        }
      });
      card.addEventListener('mouseleave', () => {
        if (this.currentScreen !== 'screen-home') return;
        const homeEl = document.getElementById('turbo-mascot-home');
        if (homeEl) homeEl.dataset.mode = 'home';
      });
    });

    // Reposition cleanly if the viewport resizes while on home
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (this.currentScreen !== 'screen-home') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => this.placeHomeMascotRandomly(), 180);
    });

    // Periodic idle quip on home screen
    setInterval(() => {
      if (this.currentScreen !== 'screen-home') return;
      const homeEl = document.getElementById('turbo-mascot-home');
      if (!homeEl || homeEl.classList.contains('turbo-shaking')) return;
      const lines = this.MODE_QUIPS.home;
      const pick = lines[Math.floor(Math.random() * lines.length)];
      this.say(pick, 'home', 4200);
    }, 11000);
  },

  // Automatically observe all .feedback elements across every minigame for correct / wrong reactions
  observeGameFeedback() {
    const feedbacks = document.querySelectorAll('.feedback');
    if (!feedbacks.length) return;

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type !== 'attributes' || m.attributeName !== 'class') continue;
        const el = m.target;
        const cls = el.className || '';
        if (cls.includes('correct')) {
          this.onCorrect();
        } else if (cls.includes('wrong')) {
          this.onWrong();
        }
      }
    });

    feedbacks.forEach((el) => {
      observer.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  },

  placeHomeMascotRandomly() {
    const homeScreen = document.getElementById('screen-home');
    const wrap = document.getElementById('turbo-mascot-home');
    if (!homeScreen || !wrap || !homeScreen.classList.contains('active')) return;

    const homeRect = homeScreen.getBoundingClientRect();
    const pageW = Math.max(homeRect.width, window.innerWidth);
    const pageH = Math.max(homeScreen.scrollHeight, homeRect.height, window.innerHeight);
    const w = wrap.offsetWidth || 104;
    const h = wrap.offsetHeight || 82;
    if (pageW < w + 24 || pageH < h + 24) return;

    // Gather all UI obstacles in screen-home-local coordinates
    const obstacleSelectors = [
      '#screen-home .home-logo',
      '#screen-home .home-tagline',
      '#screen-home .daily-banner',
      '#screen-home .game-card',
      '#screen-home .high-scores-section',
      '#turbo-god-hitbox',
      '.rollin-trigger',
      '.sound-toggle-btn',
      '.music-toggle-btn',
      '.lang-picker-wrap',
      '.theme-toggle-btn'
    ];

    const pad = 16;
    const obstacles = [];
    document.querySelectorAll(obstacleSelectors.join(',')).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      obstacles.push({
        left: r.left - homeRect.left - pad,
        top: r.top - homeRect.top - pad,
        right: r.right - homeRect.left + pad,
        bottom: r.bottom - homeRect.top + pad
      });
    });

    const overlapArea = (x, y) => {
      const x2 = x + w;
      const y2 = y + h;
      let total = 0;
      for (const o of obstacles) {
        const ox = Math.max(0, Math.min(x2, o.right) - Math.max(x, o.left));
        if (ox === 0) continue;
        const oy = Math.max(0, Math.min(y2, o.bottom) - Math.max(y, o.top));
        total += ox * oy;
      }
      return total;
    };

    const margin = 16;
    const step = 36;
    const freeSpots = [];
    const upperFreeSpots = [];
    let bestFallback = { x: Math.max(margin, pageW - w - 24), y: 66, overlap: Infinity };

    for (let y = margin; y <= pageH - h - margin; y += step) {
      for (let x = margin; x <= pageW - w - margin; x += step) {
        // Add gentle jitter so spawn isn't locked to a rigid grid
        const jx = Math.min(pageW - w - margin, Math.max(margin, x + (Math.random() - 0.5) * 22));
        const jy = Math.min(pageH - h - margin, Math.max(margin, y + (Math.random() - 0.5) * 22));
        const area = overlapArea(jx, jy);

        if (area === 0) {
          const pt = { x: jx, y: jy };
          freeSpots.push(pt);
          if (jy < window.innerHeight * 0.9) {
            upperFreeSpots.push(pt);
          }
        } else if (area < bestFallback.overlap) {
          bestFallback = { x: jx, y: jy, overlap: area };
        }
      }
    }

    let chosen;
    if (freeSpots.length > 0) {
      // Favor visible upper area 70% of the time, while still allowing spawns anywhere on the page
      const pool = (upperFreeSpots.length > 0 && Math.random() < 0.7) ? upperFreeSpots : freeSpots;
      chosen = pool[Math.floor(Math.random() * pool.length)];
    } else {
      chosen = bestFallback;
    }

    // Random tilt angle (-34deg to +34deg) and random left/right facing direction
    const angle = (Math.random() * 68 - 34).toFixed(1);
    const flip = Math.random() < 0.5 ? -1 : 1;

    wrap.style.left = `${Math.round(chosen.x)}px`;
    wrap.style.top = `${Math.round(chosen.y)}px`;
    wrap.style.setProperty('--turbo-angle', `${angle}deg`);
    wrap.style.setProperty('--turbo-flip', String(flip));

    // Keep speech bubble inside viewport bounds
    wrap.classList.toggle('speech-below', chosen.y < 92);
    wrap.classList.toggle('speech-left', chosen.x < 140);
  },

  setMode(mode) {
    this.currentMode = mode;
    const homeEl = document.getElementById('turbo-mascot-home');
    const compEl = document.getElementById('turbo-mascot-companion');
    if (homeEl) homeEl.dataset.mode = mode;
    if (compEl) compEl.dataset.mode = mode;
  },

  updateStreakVisuals() {
    // Turbine spins faster as streak grows (5.2s idle -> down to 0.35s at streak 8+)
    const spinDur = Math.max(0.35, 5.2 / (1 + this.streak * 0.95));
    const glowIntensity = Math.min(1, 0.35 + this.streak * 0.14);

    ['turbo-mascot-home', 'turbo-mascot-companion'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.setProperty('--turbo-spin-dur', `${spinDur.toFixed(2)}s`);
      el.style.setProperty('--turbo-glow', glowIntensity.toFixed(2));
      el.classList.toggle('turbo-hot-streak', this.streak >= 3);
    });

    const pill = document.getElementById('turbo-streak-pill');
    if (pill) {
      if (this.streak >= 2) {
        pill.textContent = `🔥 ${this.streak}x BOOST`;
        pill.classList.add('show');
      } else {
        pill.classList.remove('show');
      }
    }
  },

  onCorrect() {
    this.streak += 1;
    this.updateStreakVisuals();

    const comp = document.getElementById('turbo-mascot-companion');
    if (!comp) return;
    comp.classList.remove('turbo-stalled', 'turbo-boosted');
    void comp.offsetWidth;
    comp.classList.add('turbo-boosted');

    clearTimeout(this.boostTimer);
    this.boostTimer = setTimeout(() => comp.classList.remove('turbo-boosted'), 1100);

    const quip = this.streak >= 3
      ? `${this.streak}x streak! Full boost!`
      : this.CORRECT_QUIPS[Math.floor(Math.random() * this.CORRECT_QUIPS.length)];
    this.say(quip, 'companion', 2400);

    // Subtle celebratory cyan sparks from companion
    const rect = comp.getBoundingClientRect();
    if (rect.width > 0) {
      this.spawnParticles(rect.left + rect.width * 0.45, rect.top + rect.height * 0.5, 10, 'boost');
    }
  },

  onWrong() {
    this.streak = 0;
    this.updateStreakVisuals();

    const comp = document.getElementById('turbo-mascot-companion');
    if (!comp) return;
    comp.classList.remove('turbo-boosted', 'turbo-stalled');
    void comp.offsetWidth;
    comp.classList.add('turbo-stalled');

    clearTimeout(this.stallTimer);
    this.stallTimer = setTimeout(() => comp.classList.remove('turbo-stalled'), 1500);

    const quip = this.STALL_QUIPS[Math.floor(Math.random() * this.STALL_QUIPS.length)];
    this.say(quip, 'companion', 2600);
  },

  poke(el, which) {
    this.pokeCount += 1;

    // Trigger vigorous rev-shake + over-spool glow
    el.classList.remove('turbo-shaking');
    void el.offsetWidth;
    el.classList.add('turbo-shaking');

    clearTimeout(this.shakeTimers[which]);
    this.shakeTimers[which] = setTimeout(() => {
      el.classList.remove('turbo-shaking');
    }, 950);

    // Play synthesized turbo chirp / BOV flutter
    if (typeof SoundFX !== 'undefined' && typeof SoundFX.playTurboPoke === 'function') {
      SoundFX.playTurboPoke();
    }

    // Spawn cool radial particle burst + shockwave ring + exhaust backfire!
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.44;
    const cy = rect.top + rect.height * 0.52;
    this.spawnParticles(cx, cy, which === 'home' ? 28 : 18, 'poke');

    // Speech bubble reaction
    const line = this.POKE_QUIPS[(this.pokeCount - 1) % this.POKE_QUIPS.length];
    this.say(line, which, 2800);
  },

  spawnParticles(x, y, count = 24, style = 'poke') {
    const layer = document.createElement('div');
    layer.className = 'turbo-particle-layer';
    layer.style.left = `${x}px`;
    layer.style.top = `${y}px`;
    document.body.appendChild(layer);

    // 1. Expanding neon shockwave ring
    if (style === 'poke') {
      const ring = document.createElement('div');
      ring.className = 'turbo-shockwave';
      layer.appendChild(ring);
    }

    // 2. Radial boost sparks, exhaust pops & speed streaks
    const palette = style === 'poke'
      ? ['#22d3ee', '#ef4444', '#f59e0b', '#fcd34d', '#f8fafc', '#38bdf8']
      : ['#22d3ee', '#fcd34d', '#f8fafc', '#10b981'];

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      const isStreak = i % 4 === 0;
      const isPop = style === 'poke' && i % 5 === 0;
      p.className = 'turbo-particle' + (isStreak ? ' is-streak' : '') + (isPop ? ' is-pop' : '');

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = (style === 'poke' ? 58 : 38) + Math.random() * (style === 'poke' ? 92 : 48);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - (style === 'poke' ? 12 : 8);
      const size = isPop ? (7 + Math.random() * 5) : (4 + Math.random() * 5);
      const dur = 520 + Math.random() * 380;
      const color = isPop ? '#f59e0b' : palette[i % palette.length];
      const deg = (angle * 180) / Math.PI;

      p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      p.style.setProperty('--p-size', `${size.toFixed(1)}px`);
      p.style.setProperty('--p-color', color);
      p.style.setProperty('--p-dur', `${dur.toFixed(0)}ms`);
      p.style.setProperty('--p-rot', `${deg.toFixed(1)}deg`);

      layer.appendChild(p);
    }

    setTimeout(() => layer.remove(), 1050);
  },

  say(text, which = 'home', duration = 3000) {
    const id = which === 'home' ? 'turbo-home-speech' : 'turbo-comp-speech';
    const bubble = document.getElementById(id);
    if (!bubble) return;

    bubble.textContent = text;
    bubble.classList.add('show');

    const timerKey = which === 'home' ? 'homeSpeechTimer' : 'compSpeechTimer';
    clearTimeout(this[timerKey]);
    this[timerKey] = setTimeout(() => {
      bubble.classList.remove('show');
    }, duration);
  }
};
