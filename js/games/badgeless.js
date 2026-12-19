// BadgeLess - Logo Guessing Game (3 Modes: Standard, Pixelated, Zoomed)

const BadgeLess = {
  currentLogo: null,
  currentMode: 'standard', // 'standard' | 'pixelated' | 'zoomed'
  wrongGuesses: 0,
  score: 0,
  totalRounds: 0,
  maxHintsShown: 0,
  originalImgElement: null,
  usedLogoIds: [],
  triedMakes: [],
  isTransitioning: false,
  isNewRecord: false,
  autocompleteBound: false,
  timerGroup: createTimerGroup(),
  runId: 0,
  zoomOrigin: '0% 0%',

  // Grid resolution (blocks along longer side) for Pixelated mode:
  // Starts very heavily pixelated (6x6) and gradually reveals with each wrong guess
  PIXEL_GRIDS: [6, 9, 14, 22, 36, 60, 0],
  // Zoom scale for Zoomed mode: starts zoomed in closely and gradually zooms out on each wrong guess
  ZOOM_LEVELS: [2.8, 2.35, 1.95, 1.6, 1.25, 1.0],
  HINTS_AFTER_GUESSES: 3,

  BRAND_ALIASES: {
    mercedes: 'mercedesbenz',
    merc: 'mercedesbenz',
    vw: 'volkswagen',
    chevy: 'chevrolet',
    alfa: 'alfaromeo',
    rolls: 'rollsroyce',
    aston: 'astonmartin',
    landrover: 'landrover',
    lambo: 'lamborghini',
    beemer: 'bmw',
    bimmer: 'bmw'
  },

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  compactMake(s) {
    return normalizeText(s).replace(/[^a-z0-9]/g, '');
  },

  resolveKnownMake(raw) {
    const c = this.compactMake(raw);
    if (!c) return null;
    const aliased = this.BRAND_ALIASES[c] || c;
    return LOGOS_DB.find(l => this.compactMake(l.make) === aliased) || null;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-badgeless-setup') {
        this.clearTimers();
        this.setupScreen();
      } else if (e.detail.screen === 'screen-badgeless') {
        // Guard against returning to screen-badgeless via Browser Back after a session ended
        if (!this.currentLogo || this.isTransitioning) {
          Router.show('screen-badgeless-setup');
        }
      } else {
        this.clearTimers();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.clearTimers();
      this.currentLogo = null;
      this.isTransitioning = false;
    });

    document.addEventListener('languageChange', () => {
      this.updateHud();
    });
  },

  updateHud() {
    const roundEl = document.getElementById('bl-round');
    const scoreEl = document.getElementById('bl-score');
    const wrongEl = document.getElementById('bl-wrong-count');
    if (roundEl) roundEl.textContent = this.t('hud_round', { n: this.totalRounds }, `Round ${this.totalRounds}`);
    if (scoreEl) scoreEl.textContent = this.t('hud_score', { n: this.score }, `Score: ${this.score}`);
    if (wrongEl) wrongEl.textContent = this.t('bl_wrong', { n: this.wrongGuesses }, `Wrong: ${this.wrongGuesses}`);
  },

  clearTimers() {
    this.runId++;
    this.timerGroup.clearAll();
  },

  scheduleTimer(fn, ms) {
    return this.timerGroup.set(fn, ms);
  },

  setupScreen() {
    document.querySelectorAll('#screen-badgeless-setup .difficulty-btn').forEach(btn => {
      btn.onclick = () => {
        const mode = btn.dataset.mode || 'standard';
        this.startGame(mode);
      };
    });
  },

  startGame(mode) {
    this.clearTimers();
    this.currentMode = mode;
    this.score = 0;
    this.totalRounds = 0;
    this.usedLogoIds = [];
    this.isTransitioning = false;
    this.isNewRecord = false;
    this.nextRound();
  },

  nextRound() {
    this.wrongGuesses = 0;
    this.maxHintsShown = 0;
    this.triedMakes = [];
    this.isTransitioning = false;

    const logos = LOGOS_DB;
    let available = logos.filter(l => !this.usedLogoIds.includes(l.id));
    if (available.length === 0) {
      const lastId = this.currentLogo ? this.currentLogo.id : null;
      this.usedLogoIds = [];
      available = logos.filter(l => l.id !== lastId);
      if (available.length === 0) available = logos;
    }

    this.currentLogo = available[Math.floor(Math.random() * available.length)];
    this.usedLogoIds.push(this.currentLogo.id);
    this.totalRounds++;

    // Pick random crop origin for Zoomed mode (includes center and off-center detail crops)
    const origins = ['50% 50%', '50% 50%', '25% 25%', '75% 25%', '25% 75%', '75% 75%', '50% 20%', '50% 80%'];
    this.zoomOrigin = origins[Math.floor(Math.random() * origins.length)];

    if (Router.currentScreen !== 'screen-badgeless') {
      Router.show('screen-badgeless');
    }
    this.renderRound();
  },

  async renderRound() {
    const run = this.runId;
    this.isTransitioning = false;
    if (typeof GodMode !== 'undefined' && this.currentLogo) {
      GodMode.setHint('BadgeLess', { answer: this.currentLogo.make });
    }

    const feedback = document.getElementById('bl-feedback');
    feedback.textContent = '';
    feedback.className = 'feedback';
    document.getElementById('bl-hints').innerHTML = '';

    const input = document.getElementById('bl-answer-input');
    input.value = '';
    input.disabled = false;
    document.getElementById('bl-submit').disabled = false;
    document.getElementById('bl-skip').disabled = false;

    const finishBtn = document.getElementById('bl-finish');
    if (finishBtn) {
      finishBtn.style.display = this.score > 0 ? 'inline-flex' : 'none';
      finishBtn.disabled = false;
      finishBtn.onclick = () => this.finishSession();
    }

    this.updateHud();

    const imgContainer = document.getElementById('bl-image-container');
    showLoading(imgContainer, 'Loading logo...');

    const useFullEmblem = this.currentMode === 'pixelated' || this.currentMode === 'zoomed';
    const imageUrl = await WikimediaAPI.getLogoUrl(this.currentLogo, useFullEmblem);
    if (run !== this.runId) return;

    if (imageUrl) {
      const img = document.createElement('img');
      img.id = 'bl-logo-img';
      img.className = 'logo-image';
      img.alt = 'Mystery car brand logo';
      this.originalImgElement = img;

      // Bind onload BEFORE src and keep img off-DOM until processed so there is zero unpixelated/unzoomed flash!
      img.onload = () => {
        if (run !== this.runId) return;
        this.renderLogoForMode(img);
      };
      img.src = imageUrl;
      if (img.complete && img.naturalWidth > 0) {
        this.renderLogoForMode(img);
      }
    } else {
      // Auto-skip if image fails to load
      this.totalRounds = Math.max(0, this.totalRounds - 1);
      this.nextRound();
      return;
    }

    // Filter out already-guessed wrong brands for the rest of this round (bind autocomplete once)
    if (!this.autocompleteBound) {
      this.autocompleteBound = true;
      createAutocomplete(input, (query) => {
        return searchMakes(query).filter(m => !this.triedMakes.includes(this.compactMake(m)));
      }, (val) => {
        input.value = val;
      });
    }
    const existingDd = input.parentElement?.querySelector('.autocomplete-dropdown');
    if (existingDd) {
      existingDd.innerHTML = '';
      existingDd.style.display = 'none';
    }

    document.getElementById('bl-submit').onclick = () => this.checkAnswer();
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.repeat) {
        e.preventDefault();
        this.checkAnswer();
      }
    };

    document.getElementById('bl-skip').onclick = () => this.skipRound();
    input.focus();
  },

  renderLogoForMode(img) {
    const container = document.getElementById('bl-image-container');

    if (this.currentMode === 'standard') {
      img.style.filter = 'none';
      img.style.transform = 'none';
      img.style.imageRendering = 'auto';
      container.innerHTML = '';
      container.appendChild(img);
      return;
    }

    if (this.currentMode === 'pixelated') {
      const gridSize = this.PIXEL_GRIDS[Math.min(this.wrongGuesses, this.PIXEL_GRIDS.length - 1)];
      if (gridSize === 0) {
        // Fully revealed!
        container.innerHTML = '';
        img.style.imageRendering = 'auto';
        img.className = 'logo-image';
        container.appendChild(img);
        return;
      }

      const natW = img.naturalWidth || 300;
      const natH = img.naturalHeight || 200;
      const aspect = natW / natH;

      // Keep crisp aspect ratio in display canvas
      const dispH = 200;
      const dispW = Math.min(280, Math.round(dispH * aspect));

      const smallW = Math.max(2, Math.round(aspect >= 1 ? gridSize : gridSize * aspect));
      const smallH = Math.max(2, Math.round(aspect >= 1 ? gridSize / aspect : gridSize));

      const offscreen = document.createElement('canvas');
      offscreen.width = smallW;
      offscreen.height = smallH;
      const offCtx = offscreen.getContext('2d');
      offCtx.imageSmoothingEnabled = true;
      offCtx.drawImage(img, 0, 0, smallW, smallH);

      const canvas = document.createElement('canvas');
      canvas.id = 'bl-logo-img';
      canvas.className = 'logo-image';
      canvas.width = dispW;
      canvas.height = dispH;
      canvas.style.imageRendering = 'pixelated';

      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(offscreen, 0, 0, smallW, smallH, 0, 0, dispW, dispH);

      container.innerHTML = '';
      container.appendChild(canvas);
      return;
    }

    if (this.currentMode === 'zoomed') {
      const zoomScale = this.ZOOM_LEVELS[Math.min(this.wrongGuesses, this.ZOOM_LEVELS.length - 1)];
      let frame = document.getElementById('bl-zoom-frame');
      img.style.transformOrigin = this.zoomOrigin;
      img.style.transform = `scale(${zoomScale})`;
      if (!frame) {
        container.innerHTML = '';
        frame = document.createElement('div');
        frame.className = 'logo-zoom-frame';
        frame.id = 'bl-zoom-frame';
        frame.appendChild(img);
        container.appendChild(frame);
      }
    }
  },

  checkAnswer() {
    if (this.isTransitioning || !this.currentLogo) return;

    const input = document.getElementById('bl-answer-input');
    const rawAnswer = input.value.trim();
    const feedback = document.getElementById('bl-feedback');

    if (!rawAnswer) return;

    const matchedBrand = this.resolveKnownMake(rawAnswer);
    const cCor = this.compactMake(this.currentLogo.make);
    const cAns = matchedBrand ? this.compactMake(matchedBrand.make) : this.compactMake(rawAnswer);

    // Block unrecognized gibberish so players cannot farm free reveals/hints by submitting "zzz"
    if (!matchedBrand) {
      feedback.textContent = this.t('bl_not_found', {}, '⚠️ Brand not recognized! Pick a brand from the autocomplete suggestions.');
      feedback.className = 'feedback info';
      return;
    }

    if (cAns === cCor) {
      this.isTransitioning = true;
      input.disabled = true;
      document.getElementById('bl-submit').disabled = true;
      document.getElementById('bl-skip').disabled = true;
      const finishBtn = document.getElementById('bl-finish');
      if (finishBtn) finishBtn.disabled = true;

      feedback.textContent = this.t('bl_correct', { make: this.currentLogo.make }, `✅ Correct! It's ${this.currentLogo.make}!`);
      feedback.className = 'feedback correct';
      this.score++;
      this.updateHud();

      if (this.currentMode !== 'standard') {
        this.revealLogo();
      }

      ScoreManager.setHighScore(`badgeless_${this.currentMode}`, this.score);
      if (ScoreManager.setHighScore('badgeless', this.score)) {
        this.isNewRecord = true;
      }

      this.scheduleTimer(() => {
        this.nextRound();
      }, 1400);
    } else {
      // Block duplicate wrong guesses so the same brand cannot be re-submitted for free reveals/hints
      if (this.triedMakes.includes(cAns)) {
        feedback.textContent = this.t('bl_already_tried', { make: matchedBrand.make }, `ℹ️ You already guessed ${matchedBrand.make}! Try a different brand.`);
        feedback.className = 'feedback info';
        input.value = '';
        return;
      }

      this.triedMakes.push(cAns);
      this.wrongGuesses++;
      feedback.textContent = this.t('bl_wrong_msg', {}, '❌ Wrong! Try again...');
      feedback.className = 'feedback wrong';
      this.updateHud();
      input.value = '';
      const dd = document.querySelector('#screen-badgeless .autocomplete-dropdown');
      if (dd) dd.style.display = 'none';

      if ((this.currentMode === 'pixelated' || this.currentMode === 'zoomed') && this.originalImgElement) {
        this.renderLogoForMode(this.originalImgElement);
      }

      if (this.wrongGuesses >= this.HINTS_AFTER_GUESSES) {
        this.showNextHint();
      }
    }
  },

  revealLogo() {
    if (this.currentMode === 'zoomed') {
      const img = document.getElementById('bl-logo-img');
      if (img) {
        img.style.transform = 'scale(1)';
        return;
      }
    }
    const container = document.getElementById('bl-image-container');
    if (this.originalImgElement) {
      container.innerHTML = '';
      this.originalImgElement.style.transform = 'none';
      this.originalImgElement.style.imageRendering = 'auto';
      this.originalImgElement.className = 'logo-image';
      container.appendChild(this.originalImgElement);
    }
  },

  showNextHint() {
    const hintIndex = this.wrongGuesses - this.HINTS_AFTER_GUESSES;
    const hints = this.currentLogo.hints || [];

    if (hintIndex < hints.length && hintIndex >= this.maxHintsShown) {
      this.maxHintsShown = hintIndex + 1;
      const hintsContainer = document.getElementById('bl-hints');
      const hintEl = document.createElement('div');
      hintEl.className = 'hint-item animate-in';
      hintEl.innerHTML = `💡 <strong>Hint ${this.maxHintsShown}:</strong> ${escapeHtml(hints[hintIndex])}`;
      hintsContainer.appendChild(hintEl);
    }
  },

  finishSession() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    this.clearTimers();
    const completedRounds = Math.max(this.score, this.totalRounds - 1);
    ScoreManager.setHighScore(`badgeless_${this.currentMode}`, this.score);
    if (ScoreManager.setHighScore('badgeless', this.score)) {
      this.isNewRecord = true;
    }
    showResultScreen({
      gameId: 'badgeless',
      gameName: `BadgeLess (${this.currentMode})`,
      score: this.score,
      maxScore: completedRounds,
      isNewRecord: this.isNewRecord,
      onPlayAgain: () => Router.show('screen-badgeless-setup')
    });
  },

  skipRound() {
    if (this.isTransitioning || !this.currentLogo) return;
    this.isTransitioning = true;

    const input = document.getElementById('bl-answer-input');
    input.disabled = true;
    document.getElementById('bl-submit').disabled = true;
    document.getElementById('bl-skip').disabled = true;
    const finishBtn = document.getElementById('bl-finish');
    if (finishBtn) finishBtn.disabled = true;

    const feedback = document.getElementById('bl-feedback');
    feedback.textContent = this.t('bl_answer_was', { make: this.currentLogo.make }, `The answer was: ${this.currentLogo.make}`);
    feedback.className = 'feedback info';
    this.revealLogo();

    this.scheduleTimer(() => {
      ScoreManager.setHighScore(`badgeless_${this.currentMode}`, this.score);
      if (ScoreManager.setHighScore('badgeless', this.score)) {
        this.isNewRecord = true;
      }
      showResultScreen({
        gameId: 'badgeless',
        gameName: `BadgeLess (${this.currentMode})`,
        score: this.score,
        maxScore: this.totalRounds,
        isNewRecord: this.isNewRecord,
        onPlayAgain: () => Router.show('screen-badgeless-setup')
      });
    }, 2000);
  }
};