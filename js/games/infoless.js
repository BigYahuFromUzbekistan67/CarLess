// InfoLess - Car Guessing by Categories

const InfoLess = {
  targetCar: null,
  guesses: [],
  hintsUsed: 0,
  guessCount: 0,
  isRevealing: false,
  
  // Category config: key, label, comparison type
  CATEGORIES: [
    { key: 'make',          label: 'Brand',             type: 'exact' },
    { key: 'model',         label: 'Model',             type: 'exact' },
    { key: 'type',          label: 'Body Type',         type: 'exact' },
    { key: 'powerSystem',   label: 'Power System',      type: 'exact' },
    { key: 'engineType',    label: 'Engine Type',       type: 'exact_combustion' },
    { key: 'cylinders',     label: 'Cylinders',         type: 'numeric_combustion' },
    { key: 'displacement',  label: 'Displacement (L)',  type: 'numeric_combustion' },
    { key: 'fuel',          label: 'Fuel Type',         type: 'exact_combustion' },
    { key: 'aspiration',    label: 'Aspiration',        type: 'exact_combustion' },
    { key: 'drivetrain',    label: 'Drivetrain',        type: 'exact' },
    { key: 'year',          label: 'Year',              type: 'numeric' },
    { key: 'doors',         label: 'Doors',             type: 'numeric' },
    { key: 'origin',        label: 'Origin',            type: 'exact' }
  ],
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-infoless') {
        this.startGame();
      }
    });
  },
  
  startGame() {
    this.targetCar = getRandomCar();
    this.guesses = [];
    this.hintsUsed = 0;
    this.guessCount = 0;
    this.isRevealing = false;
    this.renderGame();
  },
  
  renderGame() {
    document.getElementById('il-guess-count').textContent = `Guesses: ${this.guessCount}`;
    document.getElementById('il-hints-count').textContent = `Hints used: ${this.hintsUsed}`;
    document.getElementById('il-feedback').textContent = '';
    document.getElementById('il-feedback').className = 'feedback';
    document.getElementById('il-hint-display').style.display = 'none';
    document.getElementById('il-answer-reveal').style.display = 'none';
    
    // Setup autocomplete input
    const input = document.getElementById('il-car-input');
    input.value = '';
    input.disabled = false;
    document.getElementById('il-submit').disabled = false;
    
    createAutocomplete(input, searchCars, (val) => {
      input.value = val;
      this.submitGuess();
    });
    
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
    if (this.isRevealing) return;
    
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
    const revealInterval = setInterval(() => {
      if (currentIdx >= cells.length) {
        clearInterval(revealInterval);
        this.isRevealing = false;
        input.disabled = false;
        document.getElementById('il-submit').disabled = false;
        
        if (isWin) {
          setTimeout(() => this.winGame(), 600);
        } else {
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
    
    let guessVal, targetVal, displayValue, status, arrow;
    
    switch(cat.key) {
      case 'make':
        guessVal = guessedCar.make;
        targetVal = targetCar.make;
        displayValue = guessVal;
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'model':
        guessVal = guessedCar.model;
        targetVal = targetCar.model;
        displayValue = guessVal;
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'type':
        guessVal = guessedCar.type;
        targetVal = targetCar.type;
        displayValue = guessVal;
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'powerSystem':
        guessVal = guessedCar.powerSystem;
        targetVal = targetCar.powerSystem;
        displayValue = guessVal;
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'engineType':
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: 'N/A', status: 'wrong', arrow: '' }; }
        guessVal = guessedCar.engine.type;
        targetVal = targetCar.engine?.type;
        displayValue = guessVal || '—';
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'cylinders':
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: 'N/A', status: 'wrong', arrow: '' }; }
        guessVal = guessedCar.engine.cylinders;
        targetVal = targetCar.engine?.cylinders;
        displayValue = guessVal !== undefined ? String(guessVal) : '—';
        if (guessVal === targetVal) { status = 'correct'; arrow = ''; }
        else if (guessVal < targetVal) { status = 'wrong'; arrow = '↑'; }
        else { status = 'wrong'; arrow = '↓'; }
        break;
        
      case 'displacement':
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: 'N/A', status: 'wrong', arrow: '' }; }
        guessVal = guessedCar.engine.displacement;
        targetVal = targetCar.engine?.displacement;
        displayValue = guessVal !== undefined ? `${guessVal}L` : '—';
        if (guessVal === targetVal) { status = 'correct'; arrow = ''; }
        else if (guessVal < targetVal) { status = 'wrong'; arrow = '↑'; }
        else { status = 'wrong'; arrow = '↓'; }
        break;
        
      case 'fuel':
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: 'N/A', status: 'wrong', arrow: '' }; }
        guessVal = guessedCar.engine.fuel;
        targetVal = targetCar.engine?.fuel;
        displayValue = guessVal || '—';
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'aspiration':
        if (!hasTargetEngine) { return { displayValue: 'N/A', status: 'na', arrow: '' }; }
        if (!hasGuessEngine) { return { displayValue: 'N/A', status: 'wrong', arrow: '' }; }
        guessVal = guessedCar.engine.aspiration;
        targetVal = targetCar.engine?.aspiration;
        displayValue = guessVal || '—';
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'drivetrain':
        guessVal = guessedCar.drivetrain;
        targetVal = targetCar.drivetrain;
        displayValue = guessVal;
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      case 'year':
        guessVal = guessedCar.year;
        targetVal = targetCar.year;
        displayValue = String(guessVal);
        if (guessVal === targetVal) { status = 'correct'; arrow = ''; }
        else if (guessVal < targetVal) { status = 'wrong'; arrow = '↑'; }
        else { status = 'wrong'; arrow = '↓'; }
        break;
        
      case 'doors':
        guessVal = guessedCar.doors;
        targetVal = targetCar.doors;
        displayValue = String(guessVal);
        if (guessVal === targetVal) { status = 'correct'; arrow = ''; }
        else if (guessVal < targetVal) { status = 'wrong'; arrow = '↑'; }
        else { status = 'wrong'; arrow = '↓'; }
        break;
        
      case 'origin':
        guessVal = guessedCar.origin;
        targetVal = targetCar.origin;
        displayValue = guessVal;
        status = guessVal === targetVal ? 'correct' : 'wrong';
        break;
        
      default:
        return { displayValue: '?', status: 'wrong', arrow: '' };
    }
    
    return { displayValue, status, arrow: arrow || '' };
  },
  
  useHint() {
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
    
    const hintText = hintsPool[(this.hintsUsed) % hintsPool.length];
    this.hintsUsed++;
    document.getElementById('il-hints-count').textContent = `Hints used: ${this.hintsUsed}`;
    
    const hintEl = document.getElementById('il-hint-display');
    hintEl.textContent = `💡 Hint: ${hintText}`;
    hintEl.style.display = 'block';
    hintEl.className = 'hint-item animate-in';
    
    setTimeout(() => { hintEl.style.display = 'none'; }, 6000);
  },
  
  giveUp() {
    this.revealAnswer();
    
    setTimeout(() => {
      showResultScreen({
        gameId: 'infoless',
        gameName: 'InfoLess',
        score: 0,
        maxScore: this.guessCount,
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
