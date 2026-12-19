// TextLess - Fill-in-the-Blank Text Game

const TextLess = {
  currentText: null,
  score: 0,
  totalRounds: 0,
  usedTextIds: [],
  isWaitingNext: false,
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-textless') {
        this.startGame();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.isWaitingNext && Router.currentScreen === 'screen-textless') {
        e.preventDefault();
        const nextBtn = document.getElementById('tl-next');
        if (nextBtn && nextBtn.style.display !== 'none') {
          nextBtn.click();
        }
      }
    });
  },
  
  startGame() {
    this.score = 0;
    this.totalRounds = 0;
    this.usedTextIds = [];
    this.isWaitingNext = false;
    this.nextRound();
  },
  
  nextRound() {
    this.isWaitingNext = false;
    let available = TEXTS_DB.filter(t => !this.usedTextIds.includes(t.id));
    
    if (available.length === 0) {
      if (this.totalRounds > 0) {
        this.endGame();
        return;
      }
      this.usedTextIds = [];
      available = TEXTS_DB;
    }
    
    this.currentText = available[Math.floor(Math.random() * available.length)];
    this.usedTextIds.push(this.currentText.id);
    this.totalRounds++;
    
    if (Router.currentScreen !== 'screen-textless') {
      Router.show('screen-textless');
    }
    this.renderRound();
  },
  
  renderRound() {
    this.isWaitingNext = false;
    document.getElementById('tl-score').textContent = `Score: ${this.score}`;
    document.getElementById('tl-round').textContent = `Round ${this.totalRounds} / ${TEXTS_DB.length}`;
    document.getElementById('tl-category').textContent = this.currentText.category;
    document.getElementById('tl-title').textContent = this.currentText.title;
    document.getElementById('tl-feedback').textContent = '';
    document.getElementById('tl-feedback').className = 'feedback';
    
    const summaryArea = document.getElementById('tl-summary-area');
    if (summaryArea) summaryArea.innerHTML = '';
    
    document.getElementById('tl-submit').style.display = 'block';
    document.getElementById('tl-skip').style.display = 'block';
    const nextBtn = document.getElementById('tl-next');
    if (nextBtn) nextBtn.style.display = 'none';

    if (typeof GodMode !== 'undefined' && this.currentText) {
      GodMode.setHint('TextLess', {
        wordList: this.currentText.words || []
      });
    }
    
    this.renderText();
    
    document.getElementById('tl-submit').onclick = () => this.checkAnswers();
    document.getElementById('tl-skip').onclick = () => this.skipRound();
  },
  
  renderText() {
    const container = document.getElementById('tl-text-container');
    const text = this.currentText;
    
    let html = text.template;
    
    text.words.forEach((word, index) => {
      const blankId = `blank-${index + 1}`;
      const inputHtml = `<span class="blank-wrapper">
        <input type="text" 
               id="${blankId}" 
               class="blank-input" 
               data-index="${index}"
               data-answer="${word.toLowerCase()}"
               placeholder="${index + 1}"
               autocomplete="off"
               spellcheck="false"
               style="width: ${Math.max(65, word.length * 13)}px">
        <span class="blank-result" id="${blankId}-result"></span>
      </span>`;
      
      // Use replaceAll with regex so every occurrence of [BLANK_N] is substituted
      const regex = new RegExp(`\\[BLANK_${index + 1}\\]`, 'g');
      html = html.replace(regex, inputHtml);
    });
    
    container.innerHTML = html;
    
    // Add hints toggle
    const hintsContainer = document.getElementById('tl-hints-container');
    hintsContainer.innerHTML = '';
    
    if (text.hints && text.hints.length > 0) {
      const hintsToggle = document.createElement('button');
      hintsToggle.className = 'btn-secondary';
      hintsToggle.textContent = '💡 Show Hints';
      
      const hintsList = document.createElement('ol');
      hintsList.className = 'hints-list';
      hintsList.style.display = 'none';
      text.hints.forEach((hint, i) => {
        const li = document.createElement('li');
        li.textContent = `[${i + 1}] ${hint}`;
        hintsList.appendChild(li);
      });
      
      hintsToggle.onclick = () => {
        const isHidden = hintsList.style.display === 'none';
        hintsList.style.display = isHidden ? 'block' : 'none';
        hintsToggle.textContent = isHidden ? '🙈 Hide Hints' : '💡 Show Hints';
      };
      
      hintsContainer.appendChild(hintsToggle);
      hintsContainer.appendChild(hintsList);
    }
    
    // Focus first input
    const firstInput = container.querySelector('.blank-input');
    if (firstInput) firstInput.focus();
    
    // Tab or Enter between inputs
    const allInputs = container.querySelectorAll('.blank-input');
    allInputs.forEach((input, i) => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          if (i < allInputs.length - 1) {
            allInputs[i + 1].focus();
          } else {
            this.checkAnswers();
          }
        }
      });
    });
  },
  
  checkAnswers() {
    const inputs = document.querySelectorAll('.blank-input');
    let roundScore = 0;
    const summaryRows = [];
    
    inputs.forEach((input, index) => {
      const rawUser = input.value.trim();
      const userAnswer = rawUser.toLowerCase();
      const correctAnswer = input.dataset.answer.toLowerCase();
      const resultEl = document.getElementById(`blank-${index + 1}-result`);
      
      const isCorrect = this.validateAnswer(userAnswer, correctAnswer);
      input.disabled = true;
      
      if (isCorrect) {
        input.classList.add('correct');
        roundScore++;
        if (resultEl) {
          resultEl.textContent = '✓';
          resultEl.className = 'blank-result correct';
        }
        summaryRows.push({
          num: index + 1,
          user: rawUser || '(blank)',
          correct: this.currentText.words[index],
          status: 'correct'
        });
      } else {
        input.classList.add('wrong');
        if (resultEl) {
          resultEl.textContent = `❌ ${this.currentText.words[index]}`;
          resultEl.className = 'blank-result wrong';
        }
        summaryRows.push({
          num: index + 1,
          user: rawUser || '(blank)',
          correct: this.currentText.words[index],
          status: 'wrong'
        });
      }
    });
    
    this.score += roundScore;
    document.getElementById('tl-score').textContent = `Score: ${this.score}`;
    
    const totalWords = this.currentText.words.length;
    const feedback = document.getElementById('tl-feedback');
    feedback.textContent = `${roundScore} / ${totalWords} correct! (+${roundScore} pts)`;
    feedback.className = `feedback ${roundScore === totalWords ? 'correct' : roundScore > 0 ? 'partial' : 'wrong'}`;
    
    // Render clean summary table
    this.renderSummaryTable(summaryRows);
    
    // Hide submit, show next
    document.getElementById('tl-submit').style.display = 'none';
    document.getElementById('tl-skip').style.display = 'none';
    
    this.isWaitingNext = true;
    const nextBtn = document.getElementById('tl-next');
    if (nextBtn) {
      const isLast = this.usedTextIds.length >= TEXTS_DB.length;
      nextBtn.style.display = 'block';
      nextBtn.textContent = isLast ? 'Finish 🏁' : 'Next Text → (or press Enter)';
      nextBtn.onclick = () => {
        nextBtn.style.display = 'none';
        this.nextRound();
      };
      nextBtn.focus();
    }
  },
  
  validateAnswer(userAnswer, correctAnswer) {
    if (!userAnswer) return false;
    const u = userAnswer.trim();
    const c = correctAnswer.trim();
    
    if (u === c) return true;
    
    // Allow plural/singular mismatch (e.g. point vs points, car vs cars)
    if (u + 's' === c || c + 's' === u) return true;
    
    // Allow at most 1 character typo only for longer words (length >= 5)
    if (c.length >= 5 && levenshteinDistance(u, c) <= 1) return true;
    
    return false;
  },
  
  renderSummaryTable(rows) {
    const summaryArea = document.getElementById('tl-summary-area');
    if (!summaryArea) return;
    
    let tableHtml = `
      <table class="textless-summary-table">
        <thead>
          <tr>
            <th style="width: 50px;">#</th>
            <th>Your Answer</th>
            <th>Correct Word</th>
            <th style="width: 80px;">Result</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    rows.forEach(r => {
      const icon = r.status === 'correct' ? '✅' : '❌';
      const userStyle = r.status === 'correct' ? 'color: var(--correct); font-weight:600;' : 'color: var(--wrong); text-decoration: line-through;';
      tableHtml += `
        <tr>
          <td><strong>${r.num}</strong></td>
          <td><span style="${userStyle}">${escapeHtml(r.user)}</span></td>
          <td><strong style="color: var(--text-primary);">${escapeHtml(r.correct)}</strong></td>
          <td>${icon}</td>
        </tr>
      `;
    });
    
    tableHtml += `</tbody></table>`;
    summaryArea.innerHTML = tableHtml;
  },
  
  skipRound() {
    const summaryRows = [];
    document.querySelectorAll('.blank-input').forEach((input, index) => {
      const correctAnswer = this.currentText.words[index];
      input.value = correctAnswer;
      input.disabled = true;
      input.classList.add('revealed');
      
      const resultEl = document.getElementById(`blank-${index + 1}-result`);
      if (resultEl) {
        resultEl.textContent = '👁️';
        resultEl.className = 'blank-result';
      }
      
      summaryRows.push({
        num: index + 1,
        user: '(skipped)',
        correct: correctAnswer,
        status: 'wrong'
      });
    });
    
    const feedback = document.getElementById('tl-feedback');
    feedback.textContent = 'Answers revealed!';
    feedback.className = 'feedback info';
    
    this.renderSummaryTable(summaryRows);
    
    document.getElementById('tl-submit').style.display = 'none';
    document.getElementById('tl-skip').style.display = 'none';
    
    this.isWaitingNext = true;
    const nextBtn = document.getElementById('tl-next');
    if (nextBtn) {
      const isLast = this.usedTextIds.length >= TEXTS_DB.length;
      nextBtn.style.display = 'block';
      nextBtn.textContent = isLast ? 'Finish 🏁' : 'Next Text → (or press Enter)';
      nextBtn.onclick = () => {
        nextBtn.style.display = 'none';
        this.nextRound();
      };
      nextBtn.focus();
    }
  },
  
  endGame() {
    this.isWaitingNext = false;
    const isNewRecord = ScoreManager.setHighScore('textless', this.score);
    
    showResultScreen({
      gameId: 'textless',
      gameName: 'TextLess',
      score: this.score,
      maxScore: TEXTS_DB.reduce((s, t) => s + t.words.length, 0),
      isNewRecord,
      onPlayAgain: () => Router.show('screen-textless')
    });
  }
};

// Levenshtein distance for fuzzy matching
function levenshteinDistance(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({length: m + 1}, (_, i) => Array.from({length: n + 1}, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i-1] === b[j-1]) dp[i][j] = dp[i-1][j-1];
      else dp[i][j] = 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    }
  }
  return dp[m][n];
}
