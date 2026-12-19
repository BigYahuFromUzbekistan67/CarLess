// InfoLess - Car Guessing by Categories

const InfoLess = {
  targetCar: null,
  guesses: [],
  hintsUsed: 0,
  revealedHints: [],
  guessCount: 0,
  isRevealing: false,
  isGameOver: false,
  revealInterval: null,
  winTimer: null,
  giveUpTimer: null,
  runId: 0,

  // Compact 9-column category config that fits on screen without horizontal scrolling
  CATEGORIES: [
    { key: 'car',          i18n: 'il_col_car',       label: 'Car' },
    { key: 'type',         i18n: 'il_col_body',      label: 'Body' },
    { key: 'origin',       i18n: 'il_col_origin',    label: 'Origin' },
    { key: 'year',         i18n: 'il_col_year',      label: 'Year' },
    { key: 'drivetrain',   i18n: 'il_col_drive',     label: 'Drive' },
    { key: 'power',        i18n: 'il_col_fuel',      label: 'Fuel' },
    { key: 'engine',       i18n: 'il_col_engine',    label: 'Engine' },
    { key: 'displacement', i18n: 'il_col_size',      label: 'Size' },
    { key: 'aspiration',   i18n: 'il_col_induction', label: 'Induction' }
  ],

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-infoless') {
        this.startGame();
      } else {
        this.clearTimers();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.clearTimers();
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-infoless') {
        this.updateHud();
        this.renderCategoryHeaders();
      }
    });
  },

  clearTimers() {
    this.runId++;
    if (this.revealInterval) {
      clearInterval(this.revealInterval);
      this.revealInterval = null;
    }
    if (this.winTimer) {
      clearTimeout(this.winTimer);
      this.winTimer = null;
    }
    if (this.giveUpTimer) {
      clearTimeout(this.giveUpTimer);
      this.giveUpTimer = null;
    }
  },

  updateHud() {
    const guessesEl = document.getElementById('il-guess-count');
    const hintsEl = document.getElementById('il-hints-count');
    if (guessesEl) guessesEl.textContent = this.t('il_guesses_count', { n: this.guessCount }, `Guesses: ${this.guessCount}`);
    if (hintsEl) hintsEl.textContent = this.t('il_hints_count', { n: this.hintsUsed }, `Hints: ${this.hintsUsed}`);
    const hintBtn = document.getElementById('il-hint-btn');
    if (hintBtn && !hintBtn.disabled) {
      hintBtn.textContent = this.t('il_hint', {}, '💡 Hint (−15 pts)');
    }
  },

  startGame() {
    this.clearTimers();
    this.targetCar = getRandomCar();
    this.guesses = [];
    this.hintsUsed = 0;
    this.revealedHints = [];
    this.guessCount = 0;
    this.isRevealing = false;
    this.isGameOver = false;
    this.renderGame();
    if (typeof GodMode !== 'undefined' && this.targetCar) {
      GodMode.setHint('InfoLess', {
        label: 'Mystery Car',
        answer: `${this.targetCar.make} ${this.targetCar.model} (${this.targetCar.year})`
      });
    }
  },

  renderGame() {
    this.updateHud();
    document.getElementById('il-feedback').textContent = '';
    document.getElementById('il-feedback').className = 'feedback';

    const hintDisplay = document.getElementById('il-hint-display');
    hintDisplay.innerHTML = '';
    hintDisplay.style.display = 'none';

    document.getElementById('il-answer-reveal').style.display = 'none';

    const input = document.getElementById('il-car-input');
    input.value = '';
    input.disabled = false;
    document.getElementById('il-submit').disabled = false;
    const hintBtn = document.getElementById('il-hint-btn');
    if (hintBtn) {
      hintBtn.disabled = false;
      hintBtn.textContent = this.t('il_hint', {}, '💡 Hint (−15 pts)');
    }
    const giveUpBtn = document.getElementById('il-give-up');
    if (giveUpBtn) giveUpBtn.disabled = false;

    if (!this.autocompleteBound) {
      this.autocompleteBound = true;
      createAutocomplete(input, (query) => this.searchAvailableCars(query), (val) => {
        input.value = val;
        this.submitGuess();
      });
    }
    const existingDropdown = input.parentElement?.querySelector('.autocomplete-dropdown');
    if (existingDropdown) {
      existingDropdown.innerHTML = '';
      existingDropdown.style.display = 'none';
    }

    document.getElementById('il-submit').onclick = () => this.submitGuess();
    input.onkeydown = (e) => {
      if (e.key === 'Enter' && !e.repeat) {
        e.preventDefault();
        this.submitGuess();
      }
    };

    document.getElementById('il-hint-btn').onclick = () => this.useHint();
    document.getElementById('il-give-up').onclick = () => this.giveUp();

    this.renderCategoryHeaders();
    document.getElementById('il-guesses-grid').innerHTML = '';
  },

  searchAvailableCars(query) {
    if (!query || query.length < 2) return [];
    const q = normalizeText(query);
    const guessedIds = new Set(this.guesses.map(g => g.id));
    return CARS_DB
      .filter(c => !guessedIds.has(c.id))
      .map(c => `${c.make} ${c.model}`)
      .filter(name => normalizeText(name).includes(q))
      .sort()
      .slice(0, 8);
  },

  renderCategoryHeaders() {
    const headerRow = document.getElementById('il-category-headers');
    headerRow.innerHTML = '';
    this.CATEGORIES.forEach(cat => {
      const cell = document.createElement('div');
      cell.className = 'grid-header';
      cell.textContent = this.t(cat.i18n, {}, cat.label);
      headerRow.appendChild(cell);
    });
  },

  submitGuess() {
    if (this.isRevealing || this.isGameOver) return;

    const input = document.getElementById('il-car-input');
    const query = input.value.trim();
    if (!query) return;

    const nQuery = normalizeText(query);
    const guessedCar = CARS_DB.find(c =>
      normalizeText(`${c.make} ${c.model}`) === nQuery ||
      normalizeText(c.model) === nQuery
    );

    if (!guessedCar) {
      // Use 'info' (not 'wrong') so a typo doesn't stall Turbo Mascot
      document.getElementById('il-feedback').textContent = this.t('il_not_found', {}, '⚠️ Car not found! Pick from the autocomplete suggestions.');
      document.getElementById('il-feedback').className = 'feedback info';
      return;
    }

    if (this.guesses.find(g => g.id === guessedCar.id)) {
      document.getElementById('il-feedback').textContent = this.t('il_already_guessed', {}, 'ℹ️ You already guessed this car!');
      document.getElementById('il-feedback').className = 'feedback info';
      return;
    }

    document.getElementById('il-feedback').textContent = '';
    document.getElementById('il-feedback').className = 'feedback';
    this.guessCount++;
    this.guesses.push(guessedCar);
    this.updateHud();

    input.value = '';
    const dd = input.parentElement?.querySelector('.autocomplete-dropdown');
    if (dd) dd.style.display = 'none';

    const isWin = guessedCar.id === this.targetCar.id;
    this.revealGuessRow(guessedCar, isWin);
  },

  revealGuessRow(car, isWin) {
    this.isRevealing = true;
    const input = document.getElementById('il-car-input');
    input.disabled = true;
    document.getElementById('il-submit').disabled = true;

    const grid = document.getElementById('il-guesses-grid');
    const row = document.createElement('div');
    row.className = 'guess-row';

    const cells = [];
    this.CATEGORIES.forEach(cat => {
      const cell = document.createElement('div');
      cell.className = 'guess-cell';
      cell.style.opacity = '0';
      row.appendChild(cell);
      cells.push({ cell, cat });
    });

    grid.insertBefore(row, grid.firstChild);

    let currentIdx = 0;
    const revealCell = (idx) => {
      const { cell, cat } = cells[idx];
      const result = this.evaluateCategory(cat, car, this.targetCar);
      cell.classList.add(result.status, 'animate-pop');
      cell.style.opacity = '1';
      cell.innerHTML = `<span class="cell-value">${escapeHtml(result.displayValue)}</span>
        ${result.arrow ? `<span class="cell-arrow">${result.arrow}</span>` : ''}`;
    };

    this._flushReveal = () => {
      while (currentIdx < cells.length) {
        revealCell(currentIdx);
        currentIdx++;
      }
    };

    if (this.revealInterval) clearInterval(this.revealInterval);
    this.revealInterval = setInterval(() => {
      if (currentIdx >= cells.length) {
        clearInterval(this.revealInterval);
        this.revealInterval = null;
        this._flushReveal = null;
        this.isRevealing = false;

        if (isWin) {
          this.isGameOver = true;
          const hintBtn = document.getElementById('il-hint-btn');
          const giveUpBtn = document.getElementById('il-give-up');
          if (hintBtn) hintBtn.disabled = true;
          if (giveUpBtn) giveUpBtn.disabled = true;

          // Trigger positive feedback & Turbo Mascot boost
          const fb = document.getElementById('il-feedback');
          fb.textContent = `🏁 ${this.targetCar.make} ${this.targetCar.model}!`;
          fb.className = 'feedback correct';

          this.winTimer = setTimeout(() => {
            this.winTimer = null;
            this.winGame();
          }, 600);
        } else if (!this.isGameOver) {
          input.disabled = false;
          document.getElementById('il-submit').disabled = false;
          input.focus();
        }
        return;
      }

      revealCell(currentIdx);
      currentIdx++;
    }, 130);
  },

  evaluateCategory(cat, guessedCar, targetCar) {
    const hasTargetEngine = targetCar.engine !== null;
    const hasGuessEngine = guessedCar.engine !== null;

    let displayValue = '—', status = 'wrong', arrow = '';

    switch (cat.key) {
      case 'car': {
        displayValue = `${guessedCar.make} ${guessedCar.model}`;
        if (guessedCar.id === targetCar.id) status = 'correct';
        else if (guessedCar.make === targetCar.make) status = 'partial';
        else status = 'wrong';
        break;
      }

      case 'type':
        displayValue = guessedCar.type;
        status = guessedCar.type === targetCar.type ? 'correct' : 'wrong';
        break;

      case 'origin':
        displayValue = guessedCar.origin;
        status = guessedCar.origin === targetCar.origin ? 'correct' : 'wrong';
        break;

      case 'year':
        displayValue = String(guessedCar.year);
        if (guessedCar.year === targetCar.year) status = 'correct';
        else {
          status = 'wrong';
          arrow = guessedCar.year < targetCar.year ? '↑' : '↓';
        }
        break;

      case 'drivetrain':
        displayValue = guessedCar.drivetrain;
        status = guessedCar.drivetrain === targetCar.drivetrain ? 'correct' : 'wrong';
        break;

      case 'power': {
        const formatPower = (c) => {
          if (c.powerSystem === 'Electric') return 'Electric';
          if (c.powerSystem === 'Hybrid') return 'Hybrid';
          return c.engine?.fuel === 'Diesel' ? 'Diesel' : 'Petrol';
        };
        const gPow = formatPower(guessedCar);
        const tPow = formatPower(targetCar);
        displayValue = gPow;
        if (gPow === tPow) status = 'correct';
        else if (guessedCar.powerSystem === targetCar.powerSystem) status = 'partial';
        else status = 'wrong';
        break;
      }

      case 'engine': {
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: 'Electric', status: 'wrong', arrow: '' }; }
        const shortType = (t) => t === 'Inline' ? 'I' : t === 'Flat' ? 'F' : t === 'Rotary' ? 'R' : t;
        const gEng = `${shortType(guessedCar.engine.type)}${guessedCar.engine.cylinders}`;
        const gCyl = guessedCar.engine.cylinders;
        const tCyl = targetCar.engine.cylinders;
        displayValue = gEng;
        if (guessedCar.engine.type === targetCar.engine.type && gCyl === tCyl) {
          status = 'correct';
        } else if (guessedCar.engine.type === targetCar.engine.type || gCyl === tCyl) {
          status = 'partial';
          if (gCyl !== tCyl) arrow = gCyl < tCyl ? '↑' : '↓';
        } else {
          status = 'wrong';
          arrow = gCyl < tCyl ? '↑' : '↓';
        }
        break;
      }

      case 'displacement':
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: '—', status: 'wrong', arrow: '' }; }
        displayValue = `${guessedCar.engine.displacement}L`;
        if (guessedCar.engine.displacement === targetCar.engine.displacement) status = 'correct';
        else {
          status = 'wrong';
          arrow = guessedCar.engine.displacement < targetCar.engine.displacement ? '↑' : '↓';
        }
        break;

      case 'aspiration': {
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: '—', status: 'wrong', arrow: '' }; }
        const shortAsp = (a) => a === 'Naturally Aspirated' ? 'NA' : a;
        displayValue = shortAsp(guessedCar.engine.aspiration);
        status = guessedCar.engine.aspiration === targetCar.engine.aspiration ? 'correct' : 'wrong';
        break;
      }

      default:
        return { displayValue: '?', status: 'wrong', arrow: '' };
    }

    return { displayValue, status, arrow };
  },

  useHint() {
    if (this.isGameOver || !this.targetCar) return;
    const t = this.targetCar;
    const hintsPool = [];

    if (t.horsepower) {
      hintsPool.push(`🔥 Power output: It develops approximately ${Math.round(t.horsepower / 20) * 20} horsepower.`);
    }
    if (t.topSpeed) {
      hintsPool.push(`⚡ Top speed: It can reach roughly ${Math.round(t.topSpeed / 10) * 10} km/h.`);
    }
    const decade = Math.floor(t.year / 10) * 10;
    hintsPool.push(`📅 Era: This machine was manufactured during the ${decade}s.`);

    if (t.price) {
      if (t.price > 1000000) hintsPool.push(`💎 Market value: This is a multi-million-dollar collector piece.`);
      else if (t.price > 250000) hintsPool.push(`💰 Market value: In today's market, it is valued well above $250,000.`);
      else hintsPool.push(`🏷️ Market value: It is priced under $250,000 in today's market.`);
    }

    if (t.doors) {
      hintsPool.push(`🚪 Configuration: It features a ${t.doors}-door ${t.bodyStyle} layout.`);
    }

    if (t.engine) {
      hintsPool.push(`⚙️ Engine note: Powered by an engine with ${t.engine.cylinders} cylinders and ${t.engine.aspiration.toLowerCase()} induction.`);
    } else {
      hintsPool.push(`🔋 Powertrain: Powered by an advanced all-electric drive.`);
    }

    if (this.hintsUsed >= hintsPool.length) {
      const hintBtn = document.getElementById('il-hint-btn');
      if (hintBtn) {
        hintBtn.disabled = true;
        hintBtn.textContent = this.t('il_all_hints_used', {}, '💡 All Hints Used');
      }
      return;
    }

    const hintText = hintsPool[this.hintsUsed];
    this.hintsUsed++;
    this.revealedHints.push(hintText);
    this.updateHud();

    if (this.hintsUsed >= hintsPool.length) {
      const hintBtn = document.getElementById('il-hint-btn');
      if (hintBtn) {
        hintBtn.disabled = true;
        hintBtn.textContent = this.t('il_all_hints_used', {}, '💡 All Hints Used');
      }
    }

    // Persist ALL unlocked hints so the player can always re-read hints they paid points for!
    const hintEl = document.getElementById('il-hint-display');
    hintEl.style.display = 'flex';
    hintEl.className = 'il-hints-stack';
    const item = document.createElement('div');
    item.className = 'hint-item animate-in';
    item.textContent = `💡 Hint ${this.hintsUsed}/${hintsPool.length}: ${hintText}`;
    hintEl.appendChild(item);
  },

  giveUp() {
    if (this.isGameOver || !this.targetCar) return;
    this.isGameOver = true;
    this.isRevealing = true;
    if (this.revealInterval) {
      clearInterval(this.revealInterval);
      this.revealInterval = null;
    }
    if (typeof this._flushReveal === 'function') {
      this._flushReveal();
      this._flushReveal = null;
    }
    if (this.winTimer) {
      clearTimeout(this.winTimer);
      this.winTimer = null;
    }

    document.getElementById('il-car-input').disabled = true;
    document.getElementById('il-submit').disabled = true;
    const hintBtn = document.getElementById('il-hint-btn');
    const giveUpBtn = document.getElementById('il-give-up');
    if (hintBtn) hintBtn.disabled = true;
    if (giveUpBtn) giveUpBtn.disabled = true;

    this.revealAnswer();

    this.giveUpTimer = setTimeout(() => {
      this.giveUpTimer = null;
      showResultScreen({
        gameId: 'infoless',
        gameName: 'InfoLess',
        score: 0,
        maxScore: 100,
        isNewRecord: false,
        message: `The mystery car was ${this.targetCar.make} ${this.targetCar.model} (${this.targetCar.year}).`,
        onPlayAgain: () => Router.show('screen-infoless')
      });
    }, 2800);
  },

  async revealAnswer() {
    const run = this.runId;
    const revealEl = document.getElementById('il-answer-reveal');
    revealEl.style.display = 'block';

    const car = this.targetCar;
    const imgUrl = await WikimediaAPI.getCarImage(car, 300);
    if (run !== this.runId) return;

    revealEl.innerHTML = `
      <div class="answer-reveal">
        <h3>The mystery car was:</h3>
        ${imgUrl ? `<img src="${imgUrl}" alt="${escapeHtml(car.make)} ${escapeHtml(car.model)}" class="car-thumb" style="max-height:180px;margin:10px auto;">` : ''}
        <h2>${escapeHtml(car.make)} ${escapeHtml(car.model)} (${car.year})</h2>
      </div>
    `;
  },

  async winGame() {
    const rawScore = Math.max(10, 100 - (this.guessCount - 1) * 10 - this.hintsUsed * 15);
    const isNewRecord = ScoreManager.setHighScore('infoless', rawScore);

    showResultScreen({
      gameId: 'infoless',
      gameName: 'InfoLess',
      score: rawScore,
      maxScore: 100,
      isNewRecord,
      message: `Brilliant! You guessed ${this.targetCar.make} ${this.targetCar.model} in ${this.guessCount} guess${this.guessCount > 1 ? 'es' : ''} with ${this.hintsUsed} hint${this.hintsUsed !== 1 ? 's' : ''}! 🏁`,
      onPlayAgain: () => Router.show('screen-infoless')
    });
  }
};
