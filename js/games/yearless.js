// YearLess - Guess the Model Year on an Interactive Smart Timeline

const YearLess = {
  MIN_YEAR: 1950,
  MAX_YEAR: 2026,
  TOTAL_ROUNDS: 5,
  cars: [],
  round: 0,
  score: 0,
  currentCar: null,
  answered: false,
  runId: 0,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-yearless') {
        this.startGame();
      } else {
        this.runId++;
      }
    });

    document.addEventListener('gameEnd', () => {
      this.runId++;
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-yearless') {
        this.updateHud();
      }
    });

    const slider = document.getElementById('yl-slider');
    const yearInput = document.getElementById('yl-year-input');

    if (slider) {
      slider.addEventListener('input', () => {
        this.setYear(parseInt(slider.value, 10));
      });
    }

    if (yearInput) {
      yearInput.addEventListener('input', () => {
        const val = parseInt(yearInput.value, 10);
        if (!isNaN(val) && val >= this.MIN_YEAR && val <= this.MAX_YEAR) {
          this.setYear(val, false);
        }
      });
      yearInput.addEventListener('blur', () => {
        const raw = yearInput.value.trim();
        const val = parseInt(raw, 10);
        if (!isNaN(val) && val >= this.MIN_YEAR && val <= this.MAX_YEAR) {
          this.setYear(val);
        } else {
          // Restore slider value instead of silently jumping to 1950 on incomplete input
          this.setYear(parseInt(slider.value, 10) || 2000);
        }
      });
    }

    document.querySelectorAll('.yl-step-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.answered) return;
        const delta = parseInt(btn.dataset.step, 10) || 0;
        const current = parseInt(document.getElementById('yl-slider').value, 10) || 2000;
        this.setYear(this.clampYear(current + delta));
      });
    });

    document.querySelectorAll('.yl-decade-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.answered) return;
        const targetYear = parseInt(btn.dataset.year, 10);
        this.setYear(this.clampYear(targetYear));
      });
    });

    const submitBtn = document.getElementById('yl-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => this.submitGuess());
    }

    const nextBtn = document.getElementById('yl-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.advance());
    }

    // Keyboard controls: Enter to submit / advance (without double-firing on focused buttons), Arrow keys to adjust year
    document.addEventListener('keydown', (e) => {
      const screen = document.getElementById('screen-yearless');
      if (!screen || !screen.classList.contains('active') || e.repeat) return;

      if (e.key === 'Enter') {
        if (e.target && (e.target.id === 'yl-submit' || e.target.id === 'yl-next')) {
          return; // let native button click handle it once
        }
        e.preventDefault();
        if (!this.answered) {
          this.submitGuess();
        } else {
          this.advance();
        }
      } else if (!this.answered && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        if (document.activeElement && document.activeElement.id === 'yl-year-input') return;
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const current = parseInt(document.getElementById('yl-slider').value, 10) || 2000;
        this.setYear(this.clampYear(current + (e.key === 'ArrowRight' ? step : -step)));
      }
    });
  },

  updateHud() {
    const roundEl = document.getElementById('yl-round');
    const scoreEl = document.getElementById('yl-score');
    if (roundEl) roundEl.textContent = this.t('hud_round_of', { n: this.round, total: this.TOTAL_ROUNDS }, `Round ${this.round}/${this.TOTAL_ROUNDS}`);
    if (scoreEl) scoreEl.textContent = this.t('hud_score', { n: this.score }, `Score: ${this.score}`);
  },

  clampYear(y) {
    return Math.min(this.MAX_YEAR, Math.max(this.MIN_YEAR, y));
  },

  setYear(year, syncInput = true) {
    const clamped = this.clampYear(year);
    const slider = document.getElementById('yl-slider');
    const yearInput = document.getElementById('yl-year-input');
    if (slider) {
      slider.value = clamped;
      const pct = this.yearToPct(clamped);
      // Use CSS variable for track background so Light Theme looks crisp too
      slider.style.background = `linear-gradient(90deg, #14b8a6 0%, #14b8a6 ${pct}%, var(--yl-track-bg, #1e293b) ${pct}%, var(--yl-track-bg, #1e293b) 100%)`;
    }
    if (yearInput && syncInput) {
      yearInput.value = clamped;
    }

    const decade = Math.floor(clamped / 10) * 10;
    document.querySelectorAll('.yl-decade-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.decade, 10) === decade);
    });
  },

  startGame() {
    this.runId++;
    const eligible = CARS_DB.filter(c => c.year >= this.MIN_YEAR && c.year <= this.MAX_YEAR);
    this.cars = shuffle(eligible).slice(0, this.TOTAL_ROUNDS);
    this.round = 0;
    this.score = 0;
    this.answered = false;
    this.nextRound();
  },

  advance() {
    if (!this.answered) return;
    this.answered = false;
    this.nextRound();
  },

  async nextRound() {
    if (this.round >= this.TOTAL_ROUNDS || this.round >= this.cars.length) {
      const isNewRecord = ScoreManager.setHighScore('yearless', this.score);
      showResultScreen({
        gameId: 'yearless',
        gameName: 'YearLess',
        score: this.score,
        maxScore: this.TOTAL_ROUNDS * 100,
        isNewRecord,
        onPlayAgain: () => Router.show('screen-yearless')
      });
      return;
    }

    const run = ++this.runId;
    this.currentCar = this.cars[this.round];
    this.round += 1;
    this.answered = false;

    this.updateHud();
    document.getElementById('yl-car-name').textContent = `${this.currentCar.make} ${this.currentCar.model}`;

    const metaEl = document.getElementById('yl-car-meta');
    if (metaEl) {
      const parts = [this.currentCar.origin, this.currentCar.type || 'Car'].filter(Boolean);
      metaEl.textContent = parts.join(' • ');
    }

    const slider = document.getElementById('yl-slider');
    const yearInput = document.getElementById('yl-year-input');
    slider.disabled = false;
    if (yearInput) yearInput.disabled = false;
    document.querySelectorAll('.yl-step-btn, .yl-decade-btn').forEach(b => b.disabled = false);

    this.setYear(2000);

    document.getElementById('yl-pins').innerHTML = '';
    const fb = document.getElementById('yl-feedback');
    fb.textContent = '';
    fb.className = 'feedback';

    document.getElementById('yl-submit').style.display = 'block';
    document.getElementById('yl-submit').disabled = false;
    document.getElementById('yl-next').style.display = 'none';

    if (typeof GodMode !== 'undefined' && this.currentCar) {
      GodMode.setHint('YearLess', {
        label: 'Exact Model Year',
        answer: `${this.currentCar.year}`,
        detail: `${this.currentCar.make} ${this.currentCar.model}`
      });
    }

    const imgContainer = document.getElementById('yl-car-image');
    showLoading(imgContainer, 'Loading car...');
    const url = await WikimediaAPI.getCarImage(this.currentCar);
    if (run !== this.runId) return; // stale-async guard prevents showing previous car's photo!

    if (url) {
      imgContainer.innerHTML = `<img src="${url}" alt="${escapeHtml(this.currentCar.make)} ${escapeHtml(this.currentCar.model)}" class="car-thumb" style="max-height:210px;object-fit:cover;border-radius:12px;">`;
    } else {
      imgContainer.innerHTML = `<div class="no-image"><span>🚗</span></div>`;
    }
  },

  calcPoints(diff) {
    if (diff === 0) return 100;
    if (diff === 1) return 85;
    if (diff === 2) return 70;
    if (diff <= 5) return 50;
    if (diff <= 10) return 25;
    if (diff <= 15) return 10;
    return 0;
  },

  yearToPct(year) {
    return ((year - this.MIN_YEAR) / (this.MAX_YEAR - this.MIN_YEAR)) * 100;
  },

  submitGuess() {
    if (this.answered || !this.currentCar) return;

    const slider = document.getElementById('yl-slider');
    const yearInput = document.getElementById('yl-year-input');
    const fb = document.getElementById('yl-feedback');

    // Validate typed year instead of silently clamping incomplete input like "19" to 1950!
    if (yearInput) {
      const rawVal = yearInput.value.trim();
      const parsed = parseInt(rawVal, 10);
      if (!/^\d{4}$/.test(rawVal) || isNaN(parsed) || parsed < this.MIN_YEAR || parsed > this.MAX_YEAR) {
        fb.textContent = this.t('yl_invalid_year', { min: this.MIN_YEAR, max: this.MAX_YEAR }, `⚠️ Please enter a 4-digit year between ${this.MIN_YEAR} and ${this.MAX_YEAR}.`);
        fb.className = 'feedback info';
        yearInput.focus();
        yearInput.select();
        return;
      }
    }

    this.answered = true;
    const guess = this.clampYear(parseInt(yearInput ? yearInput.value : slider.value, 10));
    this.setYear(guess);

    slider.disabled = true;
    if (yearInput) yearInput.disabled = true;
    document.querySelectorAll('.yl-step-btn, .yl-decade-btn').forEach(b => b.disabled = true);
    document.getElementById('yl-submit').style.display = 'none';

    const actual = this.currentCar.year;
    const diff = Math.abs(guess - actual);
    const pts = this.calcPoints(diff);
    this.score += pts;

    this.updateHud();

    const guessPct = this.yearToPct(guess);
    const actualPct = this.yearToPct(actual);
    const minPct = Math.min(guessPct, actualPct);
    const widthPct = Math.abs(actualPct - guessPct);

    document.getElementById('yl-pins').innerHTML = `
      <div class="timeline-diff-bar" style="left:${minPct}%;width:${widthPct}%;"></div>
      <div class="timeline-pin guess-pin" style="left:${guessPct}%;"><span>You: ${guess}</span></div>
      <div class="timeline-pin actual-pin" style="left:${actualPct}%;"><span>Actual: ${actual}</span></div>
    `;

    if (diff === 0) {
      fb.textContent = `🎯 Spot on! ${actual} (+${pts} pts)`;
      fb.className = 'feedback correct';
    } else if (diff <= 5) {
      fb.textContent = `👏 Close! Actual year: ${actual} (off by ${diff} ${diff === 1 ? 'year' : 'years'}, +${pts} pts)`;
      fb.className = 'feedback correct';
    } else {
      fb.textContent = `📅 Actual year: ${actual} (off by ${diff} years, +${pts} pts)`;
      fb.className = 'feedback wrong';
    }

    const nextBtn = document.getElementById('yl-next');
    nextBtn.textContent = this.round >= this.TOTAL_ROUNDS
      ? this.t('common_see_results', {}, 'See Results 🏆')
      : this.t('yl_next', {}, 'Next Car →');
    nextBtn.style.display = 'block';
    requestAnimationFrame(() => nextBtn.focus());
  }
};
