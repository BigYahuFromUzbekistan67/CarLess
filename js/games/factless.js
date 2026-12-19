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
  setupBound: false,
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-factless-setup') {
        this.setupScreen();
      }
    });

    // Enter key listener for advancing to next question
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.isWaitingForNext && Router.currentScreen === 'screen-factless') {
        e.preventDefault();
        this.advance();
      }
    });
  },
  
  setupScreen() {
    if (!this.setupBound) {
      this.setupBound = true;
      // Rounds selector
      document.querySelectorAll('#screen-factless-setup .rounds-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#screen-factless-setup .rounds-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.rounds = btn.dataset.rounds === 'inf' ? Infinity : parseInt(btn.dataset.rounds, 10);
        });
      });
      
      // Mode selector
      document.querySelectorAll('#screen-factless-setup .mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#screen-factless-setup .mode-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.mode = btn.dataset.mode;
        });
      });
      
      // Start button
      document.getElementById('factless-start').onclick = () => this.startGame();
    }

    // Sync active highlights cleanly to current selection
    const roundsKey = this.rounds === Infinity ? 'inf' : String(this.rounds);
    document.querySelectorAll('#screen-factless-setup .rounds-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.rounds === roundsKey);
    });
    document.querySelectorAll('#screen-factless-setup .mode-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === this.mode);
    });
  },
  
  startGame() {
    this.currentRound = 0;
    this.score = 0;
    this.usedFactIds = [];
    this.isWaitingForNext = false;
    this.nextRound();
  },
  
  nextRound() {
    this.isWaitingForNext = false;
    this.currentRound++;
    
    // Check if game should end
    if (this.rounds !== Infinity && this.currentRound > this.rounds) {
      this.endGame();
      return;
    }
    
    // Pick a random fact not used yet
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
    // Header
    const roundsText = this.rounds === Infinity ? '∞' : this.rounds;
    document.getElementById('fl-round').textContent = `Round ${this.currentRound} / ${roundsText}`;
    document.getElementById('fl-score').textContent = `Score: ${this.score}`;
    document.getElementById('fl-mode-label').textContent = this.mode === 'find_truth' 
      ? '🔍 Find the TRUE fact' 
      : '🕵️ Find the FALSE fact';
    
    // Car name
    document.getElementById('fl-car-name').textContent = this.currentFact.carName;
    
    // Hide next button
    const nextBtn = document.getElementById('fl-next');
    if (nextBtn) nextBtn.style.display = 'none';
    
    // Load car image
    const car = CARS_DB.find(c => c.id === this.currentFact.carId);
    const imgContainer = document.getElementById('fl-car-image');
    showLoading(imgContainer, 'Loading...');
    
    if (car) {
      const imgUrl = await WikimediaAPI.getCarImage(car, 400);
      imgContainer.innerHTML = '';
      if (imgUrl) {
        const img = document.createElement('img');
        img.src = imgUrl;
        img.className = 'car-image-large';
        img.alt = `${car.make} ${car.model}`;
        imgContainer.appendChild(img);
      } else {
        imgContainer.innerHTML = `<div class="no-image large"><span>🚗</span><p>${this.currentFact.carName}</p></div>`;
      }
    } else {
      imgContainer.innerHTML = `<div class="no-image large"><span>🚗</span><p>${this.currentFact.carName}</p></div>`;
    }
    
    // Render answer options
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
    
    // Clear feedback
    document.getElementById('fl-feedback').textContent = '';
    document.getElementById('fl-feedback').className = 'feedback';

    if (typeof GodMode !== 'undefined' && this.currentQuestion) {
      GodMode.setHint('FactLess', {
        label: this.mode === 'find_truth' ? 'TRUE Fact' : 'FALSE Fact',
        correctText: this.currentQuestion.correct,
        containerId: 'fl-options'
      });
    }
  },
  
  checkAnswer(selected, btn) {
    if (this.isWaitingForNext) return;
    
    // Disable all option buttons in FactLess
    document.querySelectorAll('#fl-options .option-btn').forEach(b => b.disabled = true);
    
    const isCorrect = selected === this.currentQuestion.correct;
    const feedback = document.getElementById('fl-feedback');
    
    if (isCorrect) {
      btn.classList.add('correct');
      feedback.textContent = '✅ Correct!';
      feedback.className = 'feedback correct';
      this.score++;
      document.getElementById('fl-score').textContent = `Score: ${this.score}`;
    } else {
      btn.classList.add('wrong');
      feedback.textContent = `❌ Wrong! The correct answer was: "${this.currentQuestion.correct}"`;
      feedback.className = 'feedback wrong';
      
      // Highlight correct answer
      document.querySelectorAll('#fl-options .option-btn').forEach(b => {
        if (b.textContent === this.currentQuestion.correct) {
          b.classList.add('correct');
        }
      });
    }
    
    // Show next button and enable Enter key
    this.isWaitingForNext = true;
    const nextBtn = document.getElementById('fl-next');
    if (nextBtn) {
      const isLastRound = this.rounds !== Infinity && this.currentRound >= this.rounds;
      nextBtn.textContent = isLastRound ? 'See Results 🏆' : 'Next Question → (or press Enter)';
      nextBtn.style.display = 'block';
      nextBtn.onclick = () => this.advance();
      nextBtn.focus();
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
    const maxScore = this.rounds === Infinity ? this.currentRound - 1 : this.rounds;
    const isNewRecord = ScoreManager.setHighScore('factless', this.score);
    
    showResultScreen({
      gameId: 'factless',
      gameName: 'FactLess',
      score: this.score,
      maxScore: maxScore,
      isNewRecord,
      onPlayAgain: () => Router.show('screen-factless-setup')
    });
  }
};
