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

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-yearless') {
        this.startGame();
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
        this.setYear(this.clampYear(parseInt(yearInput.value, 10) || 1995));
      });
    }

    // Fine-tune stepper buttons (-5, -1, +1, +5)
    document.querySelectorAll('.yl-step-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.answered) return;
        const delta = parseInt(btn.dataset.step, 10) || 0;
        const current = parseInt(document.getElementById('yl-slider').value, 10) || 1995;
        this.setYear(this.clampYear(current + delta));
      });
    });

    // Decade quick-jump pills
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
      nextBtn.addEventListener('click', () => this.nextRound());
    }

    // Keyboard controls: Enter to submit / advance, Arrow keys to adjust year
    document.addEventListener('keydown', (e) => {
      const screen = document.getElementById('screen-yearless');
      if (!screen || !screen.classList.contains('active')) return;

      if (e.key === 'Enter') {
        e.preventDefault();
        if (!this.answered) {
          this.submitGuess();
        } else {
          this.nextRound();
        }
      } else if (!this.answered && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        // Don't hijack cursor if user is typing inside the number box
        if (document.activeElement && document.activeElement.id === 'yl-year-input') return;
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const current = parseInt(document.getElementById('yl-slider').value, 10) || 1995;
        this.setYear(this.clampYear(current + (e.key === 'ArrowRight' ? step : -step)));
      }
    });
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
      slider.style.background = `linear-gradient(90deg, #14b8a6 0%, #14b8a6 ${pct}%, #1e293b ${pct}%, #1e293b 100%)`;
    }
    if (yearInput && syncInput) {
      yearInput.value = clamped;
    }

    // Highlight active decade pill
    const decade = Math.floor(clamped / 10) * 10;
    document.querySelectorAll('.yl-decade-btn').forEach(btn => {
      btn.classList.toggle('active', parseInt(btn.dataset.decade, 10) === decade);
    });
  },

  startGame() {
    const eligible = CARS_DB.filter(c => c.year >= this.MIN_YEAR && c.year <= this.MAX_YEAR);
    this.cars = shuffle(eligible).slice(0, this.TOTAL_ROUNDS);
    this.round = 0;
    this.score = 0;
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

    this.currentCar = this.cars[this.round];
    this.round += 1;
    this.answered = false;

    document.getElementById('yl-round').textContent = `Round ${this.round}/${this.TOTAL_ROUNDS}`;
    document.getElementById('yl-score').textContent = `Score: ${this.score}`;
    document.getElementById('yl-car-name').textContent = `${this.currentCar.make} ${this.currentCar.model}`;

    const metaEl = document.getElementById('yl-car-meta');
    if (metaEl) {
      metaEl.textContent = `${this.currentCar.origin || ''} • ${this.currentCar.type || 'Car'}`;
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
    if (url) {
      imgContainer.innerHTML = `<img src="${url}" alt="${this.currentCar.make} ${this.currentCar.model}" class="car-thumb" style="max-height:260px;object-fit:cover;border-radius:12px;">`;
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
    this.answered = true;

    const slider = document.getElementById('yl-slider');
    const yearInput = document.getElementById('yl-year-input');
    const guess = this.clampYear(parseInt(yearInput ? yearInput.value : slider.value, 10) || parseInt(slider.value, 10));
    this.setYear(guess);

    slider.disabled = true;
    if (yearInput) yearInput.disabled = true;
    document.querySelectorAll('.yl-step-btn, .yl-decade-btn').forEach(b => b.disabled = true);
    document.getElementById('yl-submit').style.display = 'none';

    const actual = this.currentCar.year;
    const diff = Math.abs(guess - actual);
    const pts = this.calcPoints(diff);
    this.score += pts;

    document.getElementById('yl-score').textContent = `Score: ${this.score}`;

    const guessPct = this.yearToPct(guess);
    const actualPct = this.yearToPct(actual);
    const minPct = Math.min(guessPct, actualPct);
    const widthPct = Math.abs(actualPct - guessPct);

    document.getElementById('yl-pins').innerHTML = `
      <div class="timeline-diff-bar" style="left:${minPct}%;width:${widthPct}%;"></div>
      <div class="timeline-pin guess-pin" style="left:${guessPct}%;"><span>You: ${guess}</span></div>
      <div class="timeline-pin actual-pin" style="left:${actualPct}%;"><span>Actual: ${actual}</span></div>
    `;

    const fb = document.getElementById('yl-feedback');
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
    nextBtn.textContent = this.round >= this.TOTAL_ROUNDS ? 'See Results → (Enter)' : 'Next Car → (Enter)';
    nextBtn.style.display = 'block';
  }
};
