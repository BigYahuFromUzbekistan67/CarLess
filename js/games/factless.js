// FactLess - Car Facts Quiz Game

const FactLess = {
  mode: 'find_truth', // 'find_truth' or 'find_lie'
  rounds: 5,
  currentRound: 0,
  score: 0,
  usedFactIds: [],
  currentFact: null,
  currentQuestion: null,
  isWaitingForNext: false,
  isNewRecord: false,
  setupBound: false,
  runId: 0,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-factless-setup') {
        this.runId++;
        this.setupScreen();
      } else if (e.detail.screen === 'screen-factless') {
        if (!this.currentFact) {
          Router.show('screen-factless-setup');
        }
      } else {
        this.runId++;
      }
    });

    document.addEventListener('gameEnd', () => {
      this.runId++;
      this.isWaitingForNext = false;
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-factless' && this.currentFact) {
        this.updateHud();
      }
    });

    // Keyboard shortcuts: Enter advances when waiting (without double-firing on focused Next button), 1-4 picks options
    window.addEventListener('keydown', (e) => {
      if (Router.currentScreen !== 'screen-factless' || e.repeat) return;

      if (e.key === 'Enter' && this.isWaitingForNext) {
        const nextBtn = document.getElementById('fl-next');
        if (e.target === nextBtn) return; // let native button click handle it once
        e.preventDefault();
        this.advance();
      } else if (!this.isWaitingForNext && ['1', '2', '3', '4'].includes(e.key)) {
        const btns = document.querySelectorAll('#fl-options .option-btn');
        const idx = parseInt(e.key, 10) - 1;
        if (btns[idx] && !btns[idx].disabled) {
          e.preventDefault();
          btns[idx].click();
        }
      }
    });
  },

  setupScreen() {
    if (!this.setupBound) {
      this.setupBound = true;
      document.querySelectorAll('#screen-factless-setup .rounds-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#screen-factless-setup .rounds-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.rounds = btn.dataset.rounds === 'inf' ? Infinity : parseInt(btn.dataset.rounds, 10);
        });
      });

      document.querySelectorAll('#screen-factless-setup .mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#screen-factless-setup .mode-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.mode = btn.dataset.mode;
        });
      });

      document.getElementById('factless-start').onclick = () => this.startGame();
    }

    const roundsKey = this.rounds === Infinity ? 'inf' : String(this.rounds);
    document.querySelectorAll('#screen-factless-setup .rounds-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.rounds === roundsKey);
    });
    document.querySelectorAll('#screen-factless-setup .mode-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === this.mode);
    });
  },

  updateHud() {
    const roundsText = this.rounds === Infinity ? '∞' : this.rounds;
    const roundEl = document.getElementById('fl-round');
    const scoreEl = document.getElementById('fl-score');
    const modeEl = document.getElementById('fl-mode-label');
    const inlineEl = document.getElementById('fl-mode-label-inline');

    if (roundEl) roundEl.textContent = this.t('hud_round_of', { n: this.currentRound, total: roundsText }, `Round ${this.currentRound} / ${roundsText}`);
    if (scoreEl) scoreEl.textContent = this.t('hud_score', { n: this.score }, `Score: ${this.score}`);

    const modeTitle = this.mode === 'find_truth'
      ? `🔍 ${this.t('fl_mode_truth', {}, 'Find the TRUE fact')}`
      : `🕵️ ${this.t('fl_mode_lie', {}, 'Find the FALSE fact')}`;
    const modeDesc = this.mode === 'find_truth'
      ? this.t('fl_mode_truth_desc', {}, '1 truth hidden among 3 convincing lies')
      : this.t('fl_mode_lie_desc', {}, 'Spot the single lie among 3 real facts');

    if (modeEl) modeEl.textContent = modeTitle;
    if (inlineEl) inlineEl.textContent = `${modeTitle} — ${modeDesc}`;
  },

  startGame() {
    this.runId++;
    this.currentRound = 0;
    this.score = 0;
    this.usedFactIds = [];
    this.isWaitingForNext = false;
    this.isNewRecord = false;
    this.nextRound();
  },

  nextRound() {
    this.isWaitingForNext = false;
    this.currentRound++;

    if (this.rounds !== Infinity && this.currentRound > this.rounds) {
      this.endGame();
      return;
    }

    let available = FACTS_DB.filter(f => !this.usedFactIds.includes(f.id));
    if (available.length === 0) {
      if (this.rounds === Infinity) {
        this.usedFactIds = [];
        available = FACTS_DB;
      } else {
        this.endGame();
        return;
      }
    }

    this.currentFact = available[Math.floor(Math.random() * available.length)];
    this.usedFactIds.push(this.currentFact.id);
    this.currentQuestion = buildFactQuestion(this.currentFact, this.mode);

    if (Router.currentScreen !== 'screen-factless') {
      Router.show('screen-factless');
    }
    this.renderRound();
  },

  async renderRound() {
    const run = ++this.runId;
    this.updateHud();

    document.getElementById('fl-car-name').textContent = this.currentFact.carName;

    const nextBtn = document.getElementById('fl-next');
    if (nextBtn) nextBtn.style.display = 'none';

    const endBtn = document.getElementById('fl-end-session');
    if (endBtn) {
      endBtn.style.display = this.rounds === Infinity ? 'inline-flex' : 'none';
      endBtn.onclick = () => this.endGame();
    }

    // Render options immediately so there is never an empty blank screen while the photo loads
    const optionsContainer = document.getElementById('fl-options');
    optionsContainer.innerHTML = '';

    this.currentQuestion.options.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = option;
      btn.dataset.index = index;
      btn.addEventListener('click', () => this.checkAnswer(option, btn));
      optionsContainer.appendChild(btn);
    });

    document.getElementById('fl-feedback').textContent = '';
    document.getElementById('fl-feedback').className = 'feedback';

    if (typeof GodMode !== 'undefined' && this.currentQuestion) {
      GodMode.setHint('FactLess', {
        label: this.mode === 'find_truth' ? 'TRUE Fact' : 'FALSE Fact',
        correctText: this.currentQuestion.correct,
        containerId: 'fl-options'
      });
    }

    // Load car image with stale-async guard
    const car = CARS_DB.find(c => c.id === this.currentFact.carId);
    const imgContainer = document.getElementById('fl-car-image');
    showLoading(imgContainer, 'Loading...');

    if (car) {
      const imgUrl = await WikimediaAPI.getCarImage(car, 400);
      if (run !== this.runId) return;
      imgContainer.innerHTML = '';
      if (imgUrl) {
        const img = document.createElement('img');
        img.src = imgUrl;
        img.className = 'car-image-large';
        img.alt = `${car.make} ${car.model}`;
        imgContainer.appendChild(img);
      } else {
        imgContainer.innerHTML = `<div class="no-image large"><span>🚗</span><p>${escapeHtml(this.currentFact.carName)}</p></div>`;
      }
    } else {
      imgContainer.innerHTML = `<div class="no-image large"><span>🚗</span><p>${escapeHtml(this.currentFact.carName)}</p></div>`;
    }
  },

  checkAnswer(selected, btn) {
    if (this.isWaitingForNext) return;

    document.querySelectorAll('#fl-options .option-btn').forEach(b => b.disabled = true);

    const isCorrect = selected === this.currentQuestion.correct;
    const feedback = document.getElementById('fl-feedback');

    if (isCorrect) {
      btn.classList.add('correct');
      feedback.textContent = this.t('common_correct', {}, '✅ Correct!');
      feedback.className = 'feedback correct';
      this.score++;
      this.updateHud();
      if (ScoreManager.setHighScore('factless', this.score)) {
        this.isNewRecord = true;
      }
    } else {
      btn.classList.add('wrong');
      feedback.textContent = this.t('common_wrong_answer', { answer: this.currentQuestion.correct }, `❌ Wrong! The correct answer was: "${this.currentQuestion.correct}"`);
      feedback.className = 'feedback wrong';

      document.querySelectorAll('#fl-options .option-btn').forEach(b => {
        if (b.textContent === this.currentQuestion.correct) {
          b.classList.add('correct');
        }
      });
    }

    this.isWaitingForNext = true;
    const nextBtn = document.getElementById('fl-next');
    if (nextBtn) {
      const isLastRound = this.rounds !== Infinity && this.currentRound >= this.rounds;
      nextBtn.textContent = isLastRound
        ? this.t('common_see_results', {}, 'See Results 🏆')
        : this.t('fl_next', {}, 'Next Question →');
      nextBtn.style.display = 'block';
      nextBtn.onclick = () => this.advance();
      requestAnimationFrame(() => nextBtn.focus());
    }
  },

  advance() {
    if (!this.isWaitingForNext) return;
    this.isWaitingForNext = false;

    const nextBtn = document.getElementById('fl-next');
    if (nextBtn) nextBtn.style.display = 'none';

    if (this.rounds === Infinity || this.currentRound < this.rounds) {
      this.nextRound();
    } else {
      this.endGame();
    }
  },

  endGame() {
    const wasWaiting = this.isWaitingForNext;
    this.isWaitingForNext = false;
    const answeredCount = this.rounds === Infinity
      ? Math.max(this.score, wasWaiting ? this.currentRound : Math.max(0, this.currentRound - 1))
      : this.rounds;
    if (ScoreManager.setHighScore('factless', this.score)) {
      this.isNewRecord = true;
    }

    showResultScreen({
      gameId: 'factless',
      gameName: 'FactLess',
      score: this.score,
      maxScore: answeredCount,
      isNewRecord: this.isNewRecord,
      onPlayAgain: () => Router.show('screen-factless-setup')
    });
  }
};
