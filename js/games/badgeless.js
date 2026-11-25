// BadgeLess - Logo Guessing Game

const BadgeLess = {
  currentLogo: null,
  currentDifficulty: null,
  wrongGuesses: 0,
  score: 0,
  totalRounds: 0,
  maxHintsShown: 0,
  originalImgElement: null,
  usedLogoIds: [],
  isTransitioning: false,
  
  PIXEL_LEVELS: [32, 16, 8, 4, 2], // pixelation decreases with wrong guesses
  HINTS_AFTER_GUESSES: 3,
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-badgeless-setup') {
        this.setupScreen();
      }
    });
  },
  
  setupScreen() {
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.onclick = () => {
        const tier = parseInt(btn.dataset.tier);
        this.startGame(tier);
      };
    });
  },
  
  startGame(tier) {
    this.currentDifficulty = tier;
    this.score = 0;
    this.totalRounds = 0;
    this.usedLogoIds = [];
    this.isTransitioning = false;
    this.nextRound();
  },
  
  nextRound() {
    this.wrongGuesses = 0;
    this.maxHintsShown = 0;
    this.isTransitioning = false;
    
    const logos = getLogosByTier(this.currentDifficulty);
    let available = logos.filter(l => !this.usedLogoIds.includes(l.id));
    if (available.length === 0) {
      // Keep last one excluded to avoid immediate repeat
      const lastId = this.currentLogo ? this.currentLogo.id : null;
      this.usedLogoIds = [];
      available = logos.filter(l => l.id !== lastId);
      if (available.length === 0) available = logos;
    }
    
    this.currentLogo = available[Math.floor(Math.random() * available.length)];
    this.usedLogoIds.push(this.currentLogo.id);
    this.totalRounds++;
    
    if (Router.currentScreen !== 'screen-badgeless') {
      Router.show('screen-badgeless');
    }
    this.renderRound();
  },
  
  async renderRound() {
    this.isTransitioning = false;
    
    // Reset UI
    const feedback = document.getElementById('bl-feedback');
    feedback.textContent = '';
    feedback.className = 'feedback';
    document.getElementById('bl-hints').innerHTML = '';
    
    const input = document.getElementById('bl-answer-input');
    input.value = '';
    input.disabled = false;
    document.getElementById('bl-submit').disabled = false;
    document.getElementById('bl-skip').disabled = false;
    
    document.getElementById('bl-wrong-count').textContent = `Wrong guesses: ${this.wrongGuesses}`;
    document.getElementById('bl-score').textContent = `Score: ${this.score}`;
    document.getElementById('bl-round').textContent = `Round ${this.totalRounds}`;
    
    // Load and display logo
    const imgContainer = document.getElementById('bl-image-container');
    showLoading(imgContainer, 'Loading logo...');
    
    const imageUrl = await WikimediaAPI.getLogoUrl(this.currentLogo, 300);
    imgContainer.innerHTML = '';
    
    if (imageUrl) {
      const img = document.createElement('img');
      img.src = imageUrl;
      img.id = 'bl-logo-img';
      img.className = 'logo-image';
      img.crossOrigin = 'anonymous';
      imgContainer.appendChild(img);
      this.originalImgElement = img;
      
      img.onload = () => {
        this.applyDifficultyEffect(img);
        this.applyTextMask();
      };
    } else {
      imgContainer.innerHTML = `<div class="no-image"><span>🏎️</span><p>${this.currentLogo.make}</p></div>`;
    }
    
    // Setup autocomplete
    createAutocomplete(input, searchMakes, (val) => {
      input.value = val;
    });
    
    // Submit button
    document.getElementById('bl-submit').onclick = () => this.checkAnswer();
    input.onkeydown = (e) => { 
      if (e.key === 'Enter') {
        e.preventDefault();
        this.checkAnswer(); 
      }
    };
    
    // Skip button
    document.getElementById('bl-skip').onclick = () => this.skipRound();
    input.focus();
  },
  
  applyTextMask() {
    // Remove existing mask if any
    const existingMask = document.getElementById('bl-censor-mask');
    if (existingMask) existingMask.remove();
    
    // Only apply mask if current logo has textMask definition and tier is 1 or 2
    if (!this.currentLogo.textMask || this.currentDifficulty === 3) return;
    
    const container = document.getElementById('bl-image-container');
    const mask = document.createElement('div');
    mask.id = 'bl-censor-mask';
    mask.className = 'logo-censor-mask';
    
    const tm = this.currentLogo.textMask;
    if (tm.top) mask.style.top = tm.top;
    if (tm.bottom) mask.style.bottom = tm.bottom;
    if (tm.left) mask.style.left = tm.left;
    if (tm.right) mask.style.right = tm.right;
    if (tm.width) mask.style.width = tm.width;
    if (tm.height) mask.style.height = tm.height;
    
    container.appendChild(mask);
  },
  
  removeTextMask() {
    const mask = document.getElementById('bl-censor-mask');
    if (mask) {
      mask.classList.add('hidden');
      setTimeout(() => mask.remove(), 300);
    }
  },
  
  applyDifficultyEffect(img) {
    const container = document.getElementById('bl-image-container');
    
    if (this.currentDifficulty === 1) {
      // Full visibility
      img.style.filter = 'none';
      img.style.imageRendering = 'auto';
    } else if (this.currentDifficulty === 2) {
      // Pixelated, improving with wrong guesses
      const pixelLevel = this.PIXEL_LEVELS[Math.min(this.wrongGuesses, this.PIXEL_LEVELS.length - 1)];
      
      if (pixelLevel > 2) {
        const canvas = document.createElement('canvas');
        canvas.id = 'bl-logo-img';
        canvas.className = 'logo-image';
        const ctx = canvas.getContext('2d');
        canvas.width = 300;
        canvas.height = 200;
        
        const sw = Math.max(1, Math.floor(canvas.width / pixelLevel));
        const sh = Math.max(1, Math.floor(canvas.height / pixelLevel));
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0, sw, sh);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(canvas, 0, 0, sw, sh, 0, 0, canvas.width, canvas.height);
        
        img.replaceWith(canvas);
      } else {
        img.style.filter = 'none';
        img.style.imageRendering = 'auto';
      }
    } else if (this.currentDifficulty === 3) {
      // Color bar only
      img.style.display = 'none';
      
      setTimeout(() => {
        try {
          const colors = extractColors(img);
          const colorBar = document.createElement('div');
          colorBar.id = 'bl-color-bar';
          colorBar.style.height = '80px';
          colorBar.style.borderRadius = '8px';
          colorBar.style.overflow = 'hidden';
          renderColorBar(colors, colorBar);
          container.appendChild(colorBar);
        } catch(e) {
          container.innerHTML += `<p class="color-bar-fallback">Color analysis unavailable for this logo</p>`;
        }
      }, 100);
    }
  },
  
  checkAnswer() {
    if (this.isTransitioning) return;
    
    const input = document.getElementById('bl-answer-input');
    const answer = input.value.trim().toLowerCase();
    const correct = this.currentLogo.make.toLowerCase();
    const feedback = document.getElementById('bl-feedback');
    
    if (!answer) return;
    
    if (answer === correct || (correct.includes(answer) && answer.length >= 4)) {
      this.isTransitioning = true;
      input.disabled = true;
      document.getElementById('bl-submit').disabled = true;
      
      feedback.textContent = `✅ Correct! It's ${this.currentLogo.make}!`;
      feedback.className = 'feedback correct';
      this.score++;
      document.getElementById('bl-score').textContent = `Score: ${this.score}`;
      
      this.removeTextMask();
      
      // Show full logo if difficulty > 1
      if (this.currentDifficulty > 1) {
        this.revealLogo();
      }
      
      ScoreManager.setHighScore('badgeless', this.score);
      
      setTimeout(() => {
        this.nextRound();
      }, 1400);
    } else {
      this.wrongGuesses++;
      feedback.textContent = `❌ Wrong! Try again...`;
      feedback.className = 'feedback wrong';
      document.getElementById('bl-wrong-count').textContent = `Wrong guesses: ${this.wrongGuesses}`;
      input.value = '';
      
      // Update image for difficulty 2
      if (this.currentDifficulty === 2) {
        this.reloadPixelated();
      }
      
      // Show hints after HINTS_AFTER_GUESSES wrong answers
      if (this.wrongGuesses >= this.HINTS_AFTER_GUESSES) {
        this.showNextHint();
      }
    }
  },
  
  async reloadPixelated() {
    const imageUrl = await WikimediaAPI.getLogoUrl(this.currentLogo, 300);
    if (!imageUrl) return;
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      this.originalImgElement = img;
      this.applyDifficultyEffect(img);
      this.applyTextMask();
    };
  },
  
  revealLogo() {
    const container = document.getElementById('bl-image-container');
    this.removeTextMask();
    WikimediaAPI.getLogoUrl(this.currentLogo, 300).then(url => {
      if (url) {
        const img = document.createElement('img');
        img.src = url;
        img.className = 'logo-image';
        container.innerHTML = '';
        container.appendChild(img);
      }
    });
  },
  
  showNextHint() {
    const hintIndex = this.wrongGuesses - this.HINTS_AFTER_GUESSES;
    const hints = this.currentLogo.hints || [];
    
    if (hintIndex < hints.length && hintIndex >= this.maxHintsShown) {
      this.maxHintsShown = hintIndex + 1;
      const hintsContainer = document.getElementById('bl-hints');
      const hintEl = document.createElement('div');
      hintEl.className = 'hint-item animate-in';
      hintEl.innerHTML = `💡 <strong>Hint ${this.maxHintsShown}:</strong> ${hints[hintIndex]}`;
      hintsContainer.appendChild(hintEl);
    }
  },
  
  skipRound() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    
    const input = document.getElementById('bl-answer-input');
    input.disabled = true;
    document.getElementById('bl-submit').disabled = true;
    document.getElementById('bl-skip').disabled = true;
    
    const feedback = document.getElementById('bl-feedback');
    feedback.textContent = `The answer was: ${this.currentLogo.make}`;
    feedback.className = 'feedback info';
    this.revealLogo();
    
    setTimeout(() => {
      showResultScreen({
        gameId: 'badgeless',
        gameName: 'BadgeLess',
        score: this.score,
        maxScore: this.totalRounds,
        isNewRecord: ScoreManager.setHighScore('badgeless', this.score),
        onPlayAgain: () => Router.show('screen-badgeless-setup')
      });
    }, 2000);
  }
};
