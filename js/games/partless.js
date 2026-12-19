// PartLess - Car Parts Identification Game

const PartLess = {
  currentPart: null,
  score: 0,
  maxScore: 0,
  totalRounds: 0,
  usedPartIds: [],
  phase: 1, // 1 = name, 2 = function
  isPlaying: false,
  isWaitingNext: false,
  isNewRecord: false,
  phase2Timer: null,
  runId: 0,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-partless') {
        if (!this.isPlaying) this.startGame();
      } else {
        this.clearTimers();
        this.isPlaying = false;
        this.isWaitingNext = false;
      }
    });

    document.addEventListener('gameEnd', () => {
      this.clearTimers();
      this.isPlaying = false;
      this.isWaitingNext = false;
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-partless' && this.currentPart) {
        this.updateHud();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (Router.currentScreen !== 'screen-partless' || e.repeat) return;

      if (e.key === 'Enter' && this.isWaitingNext) {
        const nextBtn = document.getElementById('prt-next');
        if (e.target === nextBtn) return; // let native button click trigger advance() once
        e.preventDefault();
        this.advance();
      } else if (!this.isWaitingNext && !this.phase2Timer && ['1', '2', '3', '4'].includes(e.key)) {
        const btns = document.querySelectorAll('#prt-options .option-btn');
        const idx = parseInt(e.key, 10) - 1;
        if (btns[idx] && !btns[idx].disabled) {
          e.preventDefault();
          btns[idx].click();
        }
      }
    });
  },

  updateHud() {
    const scoreEl = document.getElementById('prt-score');
    const roundEl = document.getElementById('prt-round');
    if (scoreEl) scoreEl.textContent = this.t('hud_score_of', { n: this.score, total: this.maxScore }, `Score: ${this.score}/${this.maxScore}`);
    if (roundEl) roundEl.textContent = this.t('hud_round_of', { n: this.totalRounds, total: PARTS_DB.length }, `Round ${this.totalRounds} / ${PARTS_DB.length}`);
  },

  clearTimers() {
    this.runId++;
    if (this.phase2Timer) {
      clearTimeout(this.phase2Timer);
      this.phase2Timer = null;
    }
  },

  startGame() {
    this.clearTimers();
    this.isPlaying = true;
    this.isWaitingNext = false;
    this.isNewRecord = false;
    this.score = 0;
    this.maxScore = 0;
    this.totalRounds = 0;
    this.usedPartIds = [];
    this.nextRound();
  },

  nextRound() {
    this.isWaitingNext = false;
    const nextBtn = document.getElementById('prt-next');
    if (nextBtn) nextBtn.style.display = 'none';

    let available = PARTS_DB.filter(p => !this.usedPartIds.includes(p.id));

    if (available.length === 0) {
      if (this.totalRounds > 0) {
        this.endGame();
        return;
      }
      this.usedPartIds = [];
      available = PARTS_DB;
    }

    this.currentPart = available[Math.floor(Math.random() * available.length)];
    this.usedPartIds.push(this.currentPart.id);
    this.totalRounds++;
    this.phase = 1;
    this.maxScore += 2; // 2 points per round (name + function)

    if (Router.currentScreen !== 'screen-partless') {
      Router.show('screen-partless');
    }
    this.renderPhase1();
  },

  async renderPhase1() {
    const run = ++this.runId;
    this.updateHud();
    document.getElementById('prt-phase').textContent = this.t('prt_phase1', {}, 'Phase 1: What is this part?');
    document.getElementById('prt-feedback').textContent = '';
    document.getElementById('prt-feedback').className = 'feedback';

    const nextBtn = document.getElementById('prt-next');
    if (nextBtn) nextBtn.style.display = 'none';

    const finishBtn = document.getElementById('prt-finish');
    if (finishBtn) {
      finishBtn.style.display = this.totalRounds > 1 ? 'inline-flex' : 'none';
      finishBtn.onclick = () => this.endGame();
    }

    document.getElementById('prt-location').textContent = `📍 ${this.t('prt_location', {}, 'Location')}: ${this.currentPart.location}`;

    // Render options immediately
    const correct = this.currentPart.name;
    const wrongNames = shuffle(this.currentPart.wrongNames).slice(0, 3);
    const options = shuffle([correct, ...wrongNames]);

    this.renderOptions(options, correct, (isCorrect) => {
      // Increment score immediately on Phase 1 instead of waiting 1.4s
      if (isCorrect) {
        this.score++;
        this.updateHud();
        if (ScoreManager.setHighScore('partless', this.score)) {
          this.isNewRecord = true;
        }
      }

      this.clearTimers();
      this.phase2Timer = setTimeout(() => {
        this.phase2Timer = null;
        if (!this.isPlaying || Router.currentScreen !== 'screen-partless') return;
        this.renderPhase2();
      }, 1400);
    });

    // Load image with stale-async guard
    const imgContainer = document.getElementById('prt-image');
    showLoading(imgContainer, 'Loading part image...');
    const imgUrl = await WikimediaAPI.getPartImage(this.currentPart, 400);
    if (run !== this.runId) return;
    imgContainer.innerHTML = '';

    if (imgUrl) {
      const img = document.createElement('img');
      img.src = imgUrl;
      img.className = 'part-image';
      img.alt = 'Mystery car part';
      imgContainer.appendChild(img);
    } else {
      imgContainer.innerHTML = `<div class="no-image large"><span>⚙️</span><p>Car Part</p></div>`;
    }
  },

  renderPhase2() {
    this.phase = 2;
    this.updateHud();

    document.getElementById('prt-phase').textContent = this.t('prt_phase2', { name: this.currentPart.name }, `Phase 2: What does the ${this.currentPart.name} do?`);
    document.getElementById('prt-feedback').textContent = '';
    document.getElementById('prt-feedback').className = 'feedback';

    const correct = this.currentPart.function;
    const wrongFunctions = shuffle(this.currentPart.wrongFunctions).slice(0, 3);
    const options = shuffle([correct, ...wrongFunctions]);

    this.renderOptions(options, correct, (isCorrect) => {
      if (isCorrect) {
        this.score++;
        if (ScoreManager.setHighScore('partless', this.score)) {
          this.isNewRecord = true;
        }
      }
      this.updateHud();

      const finishBtn = document.getElementById('prt-finish');
      if (finishBtn) finishBtn.style.display = 'inline-flex';

      this.isWaitingNext = true;
      const nextBtn = document.getElementById('prt-next');
      if (nextBtn) {
        const isLast = this.usedPartIds.length >= PARTS_DB.length;
        nextBtn.textContent = isLast
          ? this.t('common_see_results', {}, 'See Results 🏆')
          : this.t('prt_next', {}, 'Next Part →');
        nextBtn.style.display = 'block';
        nextBtn.onclick = () => this.advance();
        requestAnimationFrame(() => nextBtn.focus());
      }
    });
  },

  advance() {
    if (!this.isWaitingNext) return;
    this.isWaitingNext = false;
    const nextBtn = document.getElementById('prt-next');
    if (nextBtn) nextBtn.style.display = 'none';

    const isLast = this.usedPartIds.length >= PARTS_DB.length;
    if (isLast) {
      this.endGame();
    } else {
      this.nextRound();
    }
  },

  renderOptions(options, correct, onComplete) {
    const container = document.getElementById('prt-options');
    container.innerHTML = '';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

        const isCorrect = opt === correct;
        const feedback = document.getElementById('prt-feedback');

        if (isCorrect) {
          btn.classList.add('correct');
          feedback.textContent = this.t('common_correct', {}, '✅ Correct!');
          feedback.className = 'feedback correct';
        } else {
          btn.classList.add('wrong');
          feedback.textContent = this.t('common_wrong_answer', { answer: correct }, `❌ Wrong! The correct answer was: "${correct}"`);
          feedback.className = 'feedback wrong';

          container.querySelectorAll('.option-btn').forEach(b => {
            if (b.textContent === correct) b.classList.add('correct');
          });
        }

        onComplete(isCorrect);
      });
      container.appendChild(btn);
    });

    if (typeof GodMode !== 'undefined') {
      GodMode.setHint('PartLess', {
        correctText: correct,
        containerId: 'prt-options'
      });
    }
  },

  endGame() {
    this.clearTimers();
    const completedMax = this.isWaitingNext ? this.maxScore : Math.max(this.score, this.maxScore - (this.phase === 1 ? 2 : 1));
    this.isPlaying = false;
    this.isWaitingNext = false;
    if (ScoreManager.setHighScore('partless', this.score)) {
      this.isNewRecord = true;
    }

    showResultScreen({
      gameId: 'partless',
      gameName: 'PartLess',
      score: this.score,
      maxScore: Math.max(2, completedMax),
      isNewRecord: this.isNewRecord,
      onPlayAgain: () => Router.show('screen-partless')
    });
  }
};
