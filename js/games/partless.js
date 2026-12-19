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
  phase2Timer: null,
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-partless' && !this.isPlaying) {
        this.startGame();
      } else if (e.detail.screen !== 'screen-partless') {
        this.clearTimers();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.clearTimers();
      this.isPlaying = false;
      this.isWaitingNext = false;
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.isWaitingNext && Router.currentScreen === 'screen-partless') {
        e.preventDefault();
        const nextBtn = document.getElementById('prt-next');
        if (nextBtn && nextBtn.style.display !== 'none') {
          nextBtn.click();
        }
      }
    });
  },
  
  clearTimers() {
    if (this.phase2Timer) {
      clearTimeout(this.phase2Timer);
      this.phase2Timer = null;
    }
  },

  startGame() {
    this.clearTimers();
    this.isPlaying = true;
    this.isWaitingNext = false;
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
    document.getElementById('prt-score').textContent = `Score: ${this.score}/${this.maxScore}`;
    document.getElementById('prt-round').textContent = `Round ${this.totalRounds}`;
    document.getElementById('prt-phase').textContent = 'Phase 1: What is this part?';
    document.getElementById('prt-feedback').textContent = '';
    document.getElementById('prt-feedback').className = 'feedback';
    
    const nextBtn = document.getElementById('prt-next');
    if (nextBtn) nextBtn.style.display = 'none';
    
    // Load image
    const imgContainer = document.getElementById('prt-image');
    showLoading(imgContainer, 'Loading part image...');
    const imgUrl = await WikimediaAPI.getPartImage(this.currentPart, 400);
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
    
    // Part location hint
    document.getElementById('prt-location').textContent = `📍 Location: ${this.currentPart.location}`;
    
    // Build options
    const correct = this.currentPart.name;
    const wrongNames = shuffle(this.currentPart.wrongNames).slice(0, 3);
    const options = shuffle([correct, ...wrongNames]);
    
    this.renderOptions(options, correct, (isCorrect) => {
      // Advance to phase 2 whether correct or wrong, so user is never stuck
      this.clearTimers();
      this.phase2Timer = setTimeout(() => {
        this.phase2Timer = null;
        if (!this.isPlaying || Router.currentScreen !== 'screen-partless') return;
        this.renderPhase2(isCorrect);
      }, 1400);
    });
  },
  
  renderPhase2(phase1Correct) {
    if (phase1Correct) this.score++;
    document.getElementById('prt-score').textContent = `Score: ${this.score}/${this.maxScore}`;
    
    document.getElementById('prt-phase').textContent = `Phase 2: What does the ${this.currentPart.name} do?`;
    document.getElementById('prt-feedback').textContent = '';
    document.getElementById('prt-feedback').className = 'feedback';
    
    // Build function options
    const correct = this.currentPart.function;
    const wrongFunctions = shuffle(this.currentPart.wrongFunctions).slice(0, 3);
    const options = shuffle([correct, ...wrongFunctions]);
    
    this.renderOptions(options, correct, (isCorrect) => {
      if (isCorrect) this.score++;
      document.getElementById('prt-score').textContent = `Score: ${this.score}/${this.maxScore}`;
      
      this.isWaitingNext = true;
      const nextBtn = document.getElementById('prt-next');
      if (nextBtn) {
        const isLast = this.usedPartIds.length >= PARTS_DB.length;
        nextBtn.textContent = isLast ? 'See Results 🏆' : 'Next Part → (or press Enter)';
        nextBtn.style.display = 'block';
        nextBtn.onclick = () => {
          nextBtn.style.display = 'none';
          this.isWaitingNext = false;
          if (isLast) {
            this.endGame();
          } else {
            this.nextRound();
          }
        };
        nextBtn.focus();
      }
    });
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
          feedback.textContent = '✅ Correct!';
          feedback.className = 'feedback correct';
        } else {
          btn.classList.add('wrong');
          feedback.textContent = `❌ Wrong! The correct answer was: "${correct}"`;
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
    this.isPlaying = false;
    this.isWaitingNext = false;
    const isNewRecord = ScoreManager.setHighScore('partless', this.score);
    
    showResultScreen({
      gameId: 'partless',
      gameName: 'PartLess',
      score: this.score,
      maxScore: this.maxScore,
      isNewRecord,
      onPlayAgain: () => Router.show('screen-partless')
    });
  }
};
