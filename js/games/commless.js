// CommLess - F1 Team Radio Quiz Game

const CommLess = {
  currentRound: null,
  score: 0,
  totalRounds: 0,
  usedIds: [],
  currentTemplate: null, // 1 or 2
  isPlaying: false,
  isWaitingNext: false,
  isNewRecord: false,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-commless') {
        if (!this.isPlaying) this.startGame();
      } else {
        this.isPlaying = false;
        this.isWaitingNext = false;
      }
    });

    document.addEventListener('gameEnd', () => {
      this.isPlaying = false;
      this.isWaitingNext = false;
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-commless' && this.currentRound) {
        this.updateHud();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (Router.currentScreen !== 'screen-commless' || e.repeat) return;

      if (e.key === 'Enter' && this.isWaitingNext) {
        const nextBtn = document.getElementById('cl-next');
        if (e.target === nextBtn) return; // let native button click trigger advance() once
        e.preventDefault();
        this.advance();
      } else if (!this.isWaitingNext && ['1', '2', '3', '4'].includes(e.key)) {
        const btns = document.querySelectorAll('#cl-options .option-btn');
        const idx = parseInt(e.key, 10) - 1;
        if (btns[idx] && !btns[idx].disabled) {
          e.preventDefault();
          btns[idx].click();
        }
      }
    });
  },

  updateHud() {
    const scoreEl = document.getElementById('cl-score');
    const roundEl = document.getElementById('cl-round');
    if (scoreEl) scoreEl.textContent = this.t('hud_score', { n: this.score }, `Score: ${this.score}`);
    if (roundEl) roundEl.textContent = this.t('hud_round_of', { n: this.totalRounds, total: RADIO_DB.length }, `Round ${this.totalRounds} / ${RADIO_DB.length}`);
  },

  startGame() {
    this.isPlaying = true;
    this.isWaitingNext = false;
    this.isNewRecord = false;
    this.score = 0;
    this.totalRounds = 0;
    this.usedIds = [];
    this.nextRound();
  },

  nextRound() {
    this.isWaitingNext = false;
    const skipBtn = document.getElementById('cl-next');
    if (skipBtn) skipBtn.style.display = 'none';

    let available = RADIO_DB.filter(r => !this.usedIds.includes(r.id));

    if (available.length === 0) {
      if (this.totalRounds > 0) {
        this.endGame();
        return;
      }
      this.usedIds = [];
      available = RADIO_DB;
    }

    this.currentRound = available[Math.floor(Math.random() * available.length)];
    this.usedIds.push(this.currentRound.id);
    this.totalRounds++;

    const hasTemplate2 = this.currentRound.partialQuote && this.currentRound.missingPart;
    this.currentTemplate = hasTemplate2 && Math.random() > 0.5 ? 2 : 1;

    if (Router.currentScreen !== 'screen-commless') {
      Router.show('screen-commless');
    }
    this.renderRound();
  },

  renderRound() {
    this.updateHud();
    document.getElementById('cl-feedback').textContent = '';
    document.getElementById('cl-feedback').className = 'feedback';

    const finishBtn = document.getElementById('cl-finish');
    if (finishBtn) {
      finishBtn.style.display = this.totalRounds > 1 ? 'inline-flex' : 'none';
      finishBtn.onclick = () => this.endGame();
    }

    const radio = this.currentRound;

    if (this.currentTemplate === 1) {
      document.getElementById('cl-template-label').textContent = this.t('cl_who_said', {}, '🎙️ Who said this on team radio?');
      document.getElementById('cl-quote').textContent = `"${radio.fullQuote}"`;
      document.getElementById('cl-context').textContent = `${radio.team} — ${radio.year}`;

      const correct = radio.correctDriver;
      const wrongOptions = radio.wrongDrivers || getWrongDriverOptions(correct, 3);
      const options = shuffle([correct, ...wrongOptions.slice(0, 3)]);

      this.renderOptions(options, correct, (selected) => this.checkAnswerT1(selected, correct));
    } else {
      document.getElementById('cl-template-label').textContent = `🎙️ ${radio.driver} (${radio.team}, ${radio.year}) said...`;

      const displayQuote = `"${radio.partialQuote.replace(/___/g, '[ ??? ]')}"`;
      document.getElementById('cl-quote').textContent = displayQuote;
      document.getElementById('cl-context').textContent = this.t('cl_missing_prompt', {}, 'What was the missing part?');

      const correct = radio.missingPart;
      const wrongParts = radio.wrongParts || [];
      const options = shuffle([correct, ...wrongParts.slice(0, 3)]);

      this.renderOptions(options, correct, (selected) => this.checkAnswerT2(selected, correct));
    }
  },

  renderOptions(options, correct, onAnswer) {
    const container = document.getElementById('cl-options');
    container.innerHTML = '';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn radio-option';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (!btn.disabled) {
          container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
          onAnswer(opt, btn);
        }
      });
      container.appendChild(btn);
    });

    if (typeof GodMode !== 'undefined') {
      GodMode.setHint('CommLess', {
        correctText: correct,
        containerId: 'cl-options'
      });
    }
  },

  checkAnswerT1(selected, correct) {
    this.processAnswer(selected === correct, selected, correct);
  },

  checkAnswerT2(selected, correct) {
    this.processAnswer(selected === correct, selected, correct);
  },

  processAnswer(isCorrect, selected, correct) {
    const feedback = document.getElementById('cl-feedback');

    document.querySelectorAll('#cl-options .option-btn').forEach(btn => {
      if (btn.textContent === correct) btn.classList.add('correct');
      else if (btn.textContent === selected && !isCorrect) btn.classList.add('wrong');
    });

    if (isCorrect) {
      this.score++;
      feedback.textContent = `✅ ${this.t('common_correct_short', {}, 'Correct!')} ${this.currentTemplate === 1 ? correct + ' said this.' : '"' + correct + '" was the missing word.'}`;
      feedback.className = 'feedback correct';
    } else {
      feedback.textContent = this.t('common_wrong_answer', { answer: correct }, `❌ Wrong! The answer was: "${correct}"`);
      feedback.className = 'feedback wrong';
    }

    this.updateHud();
    if (ScoreManager.setHighScore('commless', this.score)) {
      this.isNewRecord = true;
    }

    const finishBtn = document.getElementById('cl-finish');
    if (finishBtn) finishBtn.style.display = 'inline-flex';

    this.isWaitingNext = true;
    const skipBtn = document.getElementById('cl-next');
    const isLast = this.usedIds.length >= RADIO_DB.length;
    skipBtn.textContent = isLast
      ? this.t('common_finish', {}, 'Finish 🏁')
      : this.t('common_next', {}, 'Next →');
    skipBtn.style.display = 'block';
    skipBtn.onclick = () => this.advance();
    requestAnimationFrame(() => skipBtn.focus());
  },

  advance() {
    if (!this.isWaitingNext) return;
    this.isWaitingNext = false;
    const skipBtn = document.getElementById('cl-next');
    if (skipBtn) skipBtn.style.display = 'none';

    const isLast = this.usedIds.length >= RADIO_DB.length;
    if (isLast) {
      this.endGame();
    } else {
      this.nextRound();
    }
  },

  endGame() {
    const answeredCount = this.isWaitingNext ? this.totalRounds : Math.max(this.score, this.totalRounds - 1);
    this.isPlaying = false;
    this.isWaitingNext = false;
    if (ScoreManager.setHighScore('commless', this.score)) {
      this.isNewRecord = true;
    }

    showResultScreen({
      gameId: 'commless',
      gameName: 'CommLess',
      score: this.score,
      maxScore: Math.max(1, answeredCount),
      isNewRecord: this.isNewRecord,
      onPlayAgain: () => Router.show('screen-commless')
    });
  }
};
