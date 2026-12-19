// InfoLess - Car Guessing by Categories

const InfoLess = {
  targetCar: null,
  guesses: [],
  hintsUsed: 0,
  guessCount: 0,
  isRevealing: false,
  isGameOver: false,
  revealInterval: null,
  winTimer: null,
  giveUpTimer: null,
  hintTimer: null,
  
  // Compact 9-column category config that fits on screen without horizontal scrolling
  CATEGORIES: [
    { key: 'car',          label: 'Car' },
    { key: 'type',         label: 'Body' },
    { key: 'origin',       label: 'Origin' },
    { key: 'year',         label: 'Year' },
    { key: 'drivetrain',   label: 'Drive' },
    { key: 'power',        label: 'Power' },
    { key: 'engine',       label: 'Engine' },
    { key: 'displacement', label: 'Size' },
    { key: 'aspiration',   label: 'Induction' }
  ],
  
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
  },

  clearTimers() {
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
    if (this.hintTimer) {
      clearTimeout(this.hintTimer);
      this.hintTimer = null;
    }
  },
  
  startGame() {
    this.clearTimers();
    this.targetCar = getRandomCar();
    this.guesses = [];
    this.hintsUsed = 0;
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
    document.getElementById('il-guess-count').textContent = `Guesses: ${this.guessCount}`;
    document.getElementById('il-hints-count').textContent = `Hints used: ${this.hintsUsed}`;
    document.getElementById('il-feedback').textContent = '';
    document.getElementById('il-feedback').className = 'feedback';
    document.getElementById('il-hint-display').style.display = 'none';
    document.getElementById('il-answer-reveal').style.display = 'none';
    
    // Setup autocomplete input (bind once; dynamically excludes already-guessed cars in the current round)
    const input = document.getElementById('il-car-input');
    input.value = '';
    input.disabled = false;
    document.getElementById('il-submit').disabled = false;
    const hintBtn = document.getElementById('il-hint-btn');
    if (hintBtn) {
      hintBtn.disabled = false;
      hintBtn.textContent = '💡 Hint (−15 pts)';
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
      if (e.key === 'Enter') {
        e.preventDefault();
        this.submitGuess(); 
      } 
    };
    
    document.getElementById('il-hint-btn').onclick = () => this.useHint();
    document.getElementById('il-give-up').onclick = () => this.giveUp();
    
    // Render category headers
    this.renderCategoryHeaders();
    
    // Clear guess grid
    document.getElementById('il-guesses-grid').innerHTML = '';
  },
  
  searchAvailableCars(query) {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    const guessedIds = new Set(this.guesses.map(g => g.id));
    return CARS_DB
      .filter(c => !guessedIds.has(c.id))
      .map(c => `${c.make} ${c.model}`)
      .filter(name => name.toLowerCase().includes(q))
      .sort()
      .slice(0, 8);
  },

  renderCategoryHeaders() {
    const headerRow = document.getElementById('il-category-headers');
    headerRow.innerHTML = '';
    this.CATEGORIES.forEach(cat => {
      const cell = document.createElement('div');
      cell.className = 'grid-header';
      cell.textContent = cat.label;
      headerRow.appendChild(cell);
    });
  },
  
  submitGuess() {
    if (this.isRevealing || this.isGameOver) return;
    
    const input = document.getElementById('il-car-input');
    const query = input.value.trim();
    if (!query) return;
    
    // Find matching car
    const guessedCar = CARS_DB.find(c => 
      `${c.make} ${c.model}`.toLowerCase() === query.toLowerCase() ||
      c.model.toLowerCase() === query.toLowerCase()
    );
    
    if (!guessedCar) {
      document.getElementById('il-feedback').textContent = '⚠️ Car not found! Pick from the autocomplete suggestions.';
      document.getElementById('il-feedback').className = 'feedback wrong';
      return;
    }
    
    if (this.guesses.find(g => g.id === guessedCar.id)) {
      document.getElementById('il-feedback').textContent = 'ℹ️ You already guessed this car!';
      document.getElementById('il-feedback').className = 'feedback info';
      return;
    }
    
    document.getElementById('il-feedback').textContent = '';
    this.guessCount++;
    this.guesses.push(guessedCar);
    document.getElementById('il-guess-count').textContent = `Guesses: ${this.guessCount}`;
    
    input.value = '';
    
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
    
    // Create empty cells first
    const cells = [];
    this.CATEGORIES.forEach(cat => {
      const cell = document.createElement('div');
      cell.className = 'guess-cell';
      cell.style.opacity = '0';
      row.appendChild(cell);
      cells.push({ cell, cat });
    });
    
    // Insert new row at the very top of guesses
    grid.insertBefore(row, grid.firstChild);
    
    // Sequentially reveal each cell from left to right (130ms per cell)
    let currentIdx = 0;
    if (this.revealInterval) clearInterval(this.revealInterval);
    this.revealInterval = setInterval(() => {
      if (currentIdx >= cells.length) {
        clearInterval(this.revealInterval);
        this.revealInterval = null;
        this.isRevealing = false;
        
        if (isWin) {
          this.isGameOver = true;
          const hintBtn = document.getElementById('il-hint-btn');
          const giveUpBtn = document.getElementById('il-give-up');
          if (hintBtn) hintBtn.disabled = true;
          if (giveUpBtn) giveUpBtn.disabled = true;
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
      
      const { cell, cat } = cells[currentIdx];
      const result = this.evaluateCategory(cat, car, this.targetCar);
      
      cell.classList.add(result.status);
      cell.classList.add('animate-pop');
      cell.style.opacity = '1';
      cell.innerHTML = `<span class="cell-value">${result.displayValue}</span>
        ${result.arrow ? `<span class="cell-arrow">${result.arrow}</span>` : ''}`;
      
      currentIdx++;
    }, 130);
  },
  
  evaluateCategory(cat, guessedCar, targetCar) {
    const hasTargetEngine = targetCar.engine !== null;
    const hasGuessEngine = guessedCar.engine !== null;

    let displayValue = '—', status = 'wrong', arrow = '';

    switch(cat.key) {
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
    
    // Build subtle clues without giving away make/model name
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
        hintBtn.textContent = '💡 All Hints Used';
      }
      return;
    }
    
    const hintText = hintsPool[this.hintsUsed];
    this.hintsUsed++;
    document.getElementById('il-hints-count').textContent = `Hints used: ${this.hintsUsed}`;

    if (this.hintsUsed >= hintsPool.length) {
      const hintBtn = document.getElementById('il-hint-btn');
      if (hintBtn) {
        hintBtn.disabled = true;
        hintBtn.textContent = '💡 All Hints Used';
      }
    }
    
    const hintEl = document.getElementById('il-hint-display');
    hintEl.textContent = `💡 Hint ${this.hintsUsed}/${hintsPool.length}: ${hintText}`;
    hintEl.style.display = 'block';
    hintEl.className = 'hint-item animate-in';
    
    if (this.hintTimer) clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => {
      this.hintTimer = null;
      hintEl.style.display = 'none';
    }, 6000);
  },
  
  giveUp() {
    if (this.isGameOver || !this.targetCar) return;
    this.isGameOver = true;
    this.isRevealing = true;
    if (this.revealInterval) {
      clearInterval(this.revealInterval);
      this.revealInterval = null;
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
    const revealEl = document.getElementById('il-answer-reveal');
    revealEl.style.display = 'block';
    
    const car = this.targetCar;
    const imgUrl = await WikimediaAPI.getCarImage(car, 300);
    
    revealEl.innerHTML = `
      <div class="answer-reveal">
        <h3>The mystery car was:</h3>
        ${imgUrl ? `<img src="${imgUrl}" alt="${car.make} ${car.model}" class="car-thumb" style="max-height:180px;margin:10px auto;">` : ''}
        <h2>${car.make} ${car.model} (${car.year})</h2>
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
