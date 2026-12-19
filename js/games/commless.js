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
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-commless' && !this.isPlaying) {
        this.startGame();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.isPlaying = false;
      this.isWaitingNext = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.isWaitingNext && Router.currentScreen === 'screen-commless') {
        e.preventDefault();
        const nextBtn = document.getElementById('cl-next');
        if (nextBtn && nextBtn.style.display !== 'none') {
          nextBtn.click();
        }
      }
    });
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
    
    // Randomly pick template 1 or 2 (if template 2 data available)
    const hasTemplate2 = this.currentRound.partialQuote && this.currentRound.missingPart;
    this.currentTemplate = hasTemplate2 && Math.random() > 0.5 ? 2 : 1;
    
    if (Router.currentScreen !== 'screen-commless') {
      Router.show('screen-commless');
    }
    this.renderRound();
  },
  
  renderRound() {
    document.getElementById('cl-score').textContent = `Score: ${this.score}`;
    document.getElementById('cl-round').textContent = `Round ${this.totalRounds}`;
    document.getElementById('cl-feedback').textContent = '';
    document.getElementById('cl-feedback').className = 'feedback';
    
    const radio = this.currentRound;
    
    if (this.currentTemplate === 1) {
      // Template 1: Full quote, guess the driver
      document.getElementById('cl-template-label').textContent = '🎙️ Who said this on team radio?';
      document.getElementById('cl-quote').textContent = `"${radio.fullQuote}"`;
      document.getElementById('cl-context').textContent = `${radio.team} — ${radio.year}`;
      
      // Build options: correct driver + 3 wrong
      const correct = radio.correctDriver;
      const wrongOptions = radio.wrongDrivers || getWrongDriverOptions(correct, 3);
      const options = shuffle([correct, ...wrongOptions.slice(0, 3)]);
      
      this.renderOptions(options, correct, (selected) => this.checkAnswerT1(selected, correct));
      
    } else {
      // Template 2: Incomplete quote, guess the missing part
      document.getElementById('cl-template-label').textContent = `🎙️ ${radio.driver} (${radio.team}, ${radio.year}) said...`;
      
      // Format quote with blank
      const displayQuote = `"${radio.partialQuote.replace('___', '[ ??? ]')}"`;
      document.getElementById('cl-quote').textContent = displayQuote;
      document.getElementById('cl-context').textContent = 'What was the missing part?';
      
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
          // Disable all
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
    const isCorrect = selected === correct;
    this.processAnswer(isCorrect, selected, correct);
  },
  
  checkAnswerT2(selected, correct) {
    const isCorrect = selected === correct;
    this.processAnswer(isCorrect, selected, correct);
  },
  
  processAnswer(isCorrect, selected, correct) {
    const feedback = document.getElementById('cl-feedback');
    
    // Highlight options in CommLess only
    document.querySelectorAll('#cl-options .option-btn').forEach(btn => {
      if (btn.textContent === correct) btn.classList.add('correct');
      else if (btn.textContent === selected && !isCorrect) btn.classList.add('wrong');
    });
    
    if (isCorrect) {
      this.score++;
      feedback.textContent = `✅ Correct! ${this.currentTemplate === 1 ? correct + ' said this.' : '"' + correct + '" was the missing word.'}`;
      feedback.className = 'feedback correct';
    } else {
      feedback.textContent = `❌ Wrong! The answer was: "${correct}"`;
      feedback.className = 'feedback wrong';
    }
    
    document.getElementById('cl-score').textContent = `Score: ${this.score}`;
    if (ScoreManager.setHighScore('commless', this.score)) {
      this.isNewRecord = true;
    }
    
    // Next round or end
    this.isWaitingNext = true;
    const skipBtn = document.getElementById('cl-next');
    const isLast = this.usedIds.length >= RADIO_DB.length;
    skipBtn.textContent = isLast ? 'Finish 🏁' : 'Next → (or press Enter)';
    skipBtn.style.display = 'block';
    skipBtn.onclick = () => {
      skipBtn.style.display = 'none';
      this.isWaitingNext = false;
      if (isLast) {
        this.endGame();
      } else {
        this.nextRound();
      }
    };
    skipBtn.focus();
  },
  
  endGame() {
    this.isPlaying = false;
    this.isWaitingNext = false;
    if (ScoreManager.setHighScore('commless', this.score)) {
      this.isNewRecord = true;
    }
    
    showResultScreen({
      gameId: 'commless',
      gameName: 'CommLess',
      score: this.score,
      maxScore: this.totalRounds,
      isNewRecord: this.isNewRecord,
      onPlayAgain: () => Router.show('screen-commless')
    });
  }
};
