// TextLess - Fill-in-the-Blank Text Game

const TextLess = {
  currentText: null,
  score: 0,
  answeredWordsTotal: 0,
  totalRounds: 0,
  usedTextIds: [],
  isWaitingNext: false,
  isNewRecord: false,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-textless') {
        this.startGame();
      } else {
        this.isWaitingNext = false;
      }
    });

    document.addEventListener('gameEnd', () => {
      this.isWaitingNext = false;
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-textless' && this.currentText) {
        this.updateHud();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (Router.currentScreen !== 'screen-textless' || e.repeat) return;
      if (e.key === 'Enter' && this.isWaitingNext) {
        const nextBtn = document.getElementById('tl-next');
        if (e.target === nextBtn) return; // let native button click trigger advance() once
        if (e.target && e.target.classList && e.target.classList.contains('blank-input')) return;
        e.preventDefault();
        this.advance();
      }
    });
  },

  updateHud() {
    const scoreEl = document.getElementById('tl-score');
    const roundEl = document.getElementById('tl-round');
    if (scoreEl) scoreEl.textContent = this.t('hud_score', { n: this.score }, `Score: ${this.score}`);
    if (roundEl) roundEl.textContent = this.t('hud_round_of', { n: this.totalRounds, total: TEXTS_DB.length }, `Round ${this.totalRounds} / ${TEXTS_DB.length}`);
  },

  startGame() {
    this.score = 0;
    this.answeredWordsTotal = 0;
    this.totalRounds = 0;
    this.usedTextIds = [];
    this.isWaitingNext = false;
    this.isNewRecord = false;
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
    this.updateHud();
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

    const finishBtn = document.getElementById('tl-finish');
    if (finishBtn) {
      finishBtn.style.display = this.totalRounds > 1 ? 'inline-flex' : 'none';
      finishBtn.onclick = () => this.endGame();
    }

    if (typeof GodMode !== 'undefined' && this.currentText) {
      GodMode.setHint('TextLess', {
        wordList: this.currentText.words || []
      });
    }

    this.renderText();

    document.getElementById('tl-submit').onclick = () => this.checkAnswers();
    document.getElementById('tl-skip').onclick = () => this.skipRound();
  },

  getBucketWidth(wordLen) {
    // Use 3 broad width buckets so input width doesn't telegraph the exact character count
    if (wordLen <= 5) return 105;
    if (wordLen <= 9) return 138;
    return 172;
  },

  renderText() {
    const container = document.getElementById('tl-text-container');
    const text = this.currentText;

    let html = escapeHtml(text.template);

    text.words.forEach((word, index) => {
      const blankId = `blank-${index + 1}`;
      const widthPx = this.getBucketWidth(word.length);
      const inputHtml = `<span class="blank-wrapper">
        <input type="text" 
               id="${blankId}" 
               class="blank-input" 
               data-index="${index}"
               data-answer="${escapeHtml(word.toLowerCase())}"
               placeholder="${index + 1}"
               aria-label="Blank ${index + 1}"
               autocomplete="off"
               spellcheck="false"
               style="width: ${widthPx}px">
        <span class="blank-result" id="${blankId}-result"></span>
      </span>`;

      const regex = new RegExp(`\\[BLANK_${index + 1}\\]`, 'g');
      html = html.replace(regex, inputHtml);
    });

    container.innerHTML = html;

    // Add hints toggle (no redundant [N] inside <ol><li>)
    const hintsContainer = document.getElementById('tl-hints-container');
    hintsContainer.innerHTML = '';

    if (text.hints && text.hints.length > 0) {
      const hintsToggle = document.createElement('button');
      hintsToggle.className = 'btn-secondary';
      hintsToggle.type = 'button';
      hintsToggle.textContent = this.t('tl_show_hints', {}, '💡 Show Hints');

      const hintsList = document.createElement('ol');
      hintsList.className = 'hints-list';
      hintsList.style.display = 'none';
      text.hints.forEach((hint) => {
        const li = document.createElement('li');
        li.textContent = hint;
        hintsList.appendChild(li);
      });

      hintsToggle.onclick = () => {
        const isHidden = hintsList.style.display === 'none';
        hintsList.style.display = isHidden ? 'block' : 'none';
        hintsToggle.textContent = isHidden
          ? this.t('tl_hide_hints', {}, '🙈 Hide Hints')
          : this.t('tl_show_hints', {}, '💡 Show Hints');
      };

      hintsContainer.appendChild(hintsToggle);
      hintsContainer.appendChild(hintsList);
    }

    const firstInput = container.querySelector('.blank-input');
    if (firstInput) firstInput.focus();

    const allInputs = container.querySelectorAll('.blank-input');
    allInputs.forEach((input, i) => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.repeat) {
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
    if (this.isWaitingNext) return;
    const inputs = [...document.querySelectorAll('#tl-text-container .blank-input')];

    // Prevent accidental empty submission (scoring 0/10 on misclick)
    const hasAnyInput = inputs.some(inp => inp.value.trim().length > 0);
    if (!hasAnyInput) {
      const feedback = document.getElementById('tl-feedback');
      feedback.textContent = this.t('tl_empty_warn', {}, 'ℹ️ Fill in at least one blank first, or click Reveal Answers.');
      feedback.className = 'feedback info';
      if (inputs[0]) inputs[0].focus();
      return;
    }

    let roundScore = 0;
    const summaryRows = [];

    inputs.forEach((input) => {
      const wordIdx = parseInt(input.dataset.index, 10);
      const rawUser = input.value.trim();
      const userAnswer = rawUser.toLowerCase();
      const correctWord = this.currentText.words[wordIdx];
      const correctAnswer = (correctWord || input.dataset.answer || '').toLowerCase();
      const resultEl = document.getElementById(`blank-${wordIdx + 1}-result`);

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
          num: wordIdx + 1,
          user: rawUser || '(blank)',
          correct: correctWord,
          status: 'correct'
        });
      } else {
        input.classList.add('wrong');
        if (resultEl) {
          resultEl.textContent = `❌ ${correctWord}`;
          resultEl.className = 'blank-result wrong';
        }
        summaryRows.push({
          num: wordIdx + 1,
          user: rawUser || '(blank)',
          correct: correctWord,
          status: 'wrong'
        });
      }
    });

    // Keep summary rows sorted by blank number 1..N
    summaryRows.sort((a, b) => a.num - b.num);

    this.score += roundScore;
    this.answeredWordsTotal += this.currentText.words.length;
    this.updateHud();

    if (ScoreManager.setHighScore('textless', this.score)) {
      this.isNewRecord = true;
    }

    const totalWords = this.currentText.words.length;
    const feedback = document.getElementById('tl-feedback');
    feedback.textContent = `${roundScore} / ${totalWords} ${this.t('tl_correct_suffix', {}, 'correct!')} (+${roundScore} pts)`;
    feedback.className = `feedback ${roundScore === totalWords ? 'correct' : roundScore > 0 ? 'partial' : 'wrong'}`;

    this.renderSummaryTable(summaryRows);

    document.getElementById('tl-submit').style.display = 'none';
    document.getElementById('tl-skip').style.display = 'none';
    const finishBtn = document.getElementById('tl-finish');
    if (finishBtn) finishBtn.style.display = 'inline-flex';

    const nextBtn = document.getElementById('tl-next');
    if (nextBtn) {
      const isLast = this.usedTextIds.length >= TEXTS_DB.length;
      nextBtn.style.display = 'block';
      nextBtn.textContent = isLast
        ? this.t('common_finish', {}, 'Finish 🏁')
        : this.t('tl_next', {}, 'Next Text →');
      nextBtn.onclick = () => this.advance();
      // Defer setting isWaitingNext + focus to next frame so Enter on the last blank never immediately skips feedback!
      requestAnimationFrame(() => {
        this.isWaitingNext = true;
        nextBtn.focus();
      });
    } else {
      this.isWaitingNext = true;
    }
  },

  advance() {
    if (!this.isWaitingNext) return;
    this.isWaitingNext = false;
    const nextBtn = document.getElementById('tl-next');
    if (nextBtn) nextBtn.style.display = 'none';
    this.nextRound();
  },

  validateAnswer(userAnswer, correctAnswer) {
    if (!userAnswer) return false;
    const norm = (s) => normalizeText(s).trim();
    const compact = (s) => norm(s).replace(/[\s\-_]+/g, '');
    const u = norm(userAnswer);
    const c = norm(correctAnswer);
    const cu = compact(userAnswer);
    const cc = compact(correctAnswer);

    if (u === c || cu === cc) return true;

    // Allow plural/singular mismatch (e.g. point vs points, car vs cars)
    if (cu + 's' === cc || cc + 's' === cu) return true;

    // Allow at most 1 character typo only for longer words (length >= 5)
    if (cc.length >= 5 && levenshteinDistance(cu, cc) <= 1) return true;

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
            <th>${escapeHtml(this.t('tl_col_your', {}, 'Your Answer'))}</th>
            <th>${escapeHtml(this.t('tl_col_correct', {}, 'Correct Word'))}</th>
            <th style="width: 80px;">${escapeHtml(this.t('tl_col_result', {}, 'Result'))}</th>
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
    if (this.isWaitingNext) return;
    const summaryRows = [];
    document.querySelectorAll('#tl-text-container .blank-input').forEach((input) => {
      const wordIdx = parseInt(input.dataset.index, 10);
      const correctAnswer = this.currentText.words[wordIdx];
      input.value = correctAnswer;
      input.disabled = true;
      input.classList.add('revealed');

      const resultEl = document.getElementById(`blank-${wordIdx + 1}-result`);
      if (resultEl) {
        resultEl.textContent = '👁️';
        resultEl.className = 'blank-result';
      }

      summaryRows.push({
        num: wordIdx + 1,
        user: '(skipped)',
        correct: correctAnswer,
        status: 'wrong'
      });
    });

    summaryRows.sort((a, b) => a.num - b.num);
    this.answeredWordsTotal += this.currentText.words.length;

    const feedback = document.getElementById('tl-feedback');
    feedback.textContent = this.t('tl_revealed', {}, 'Answers revealed!');
    feedback.className = 'feedback info';

    this.renderSummaryTable(summaryRows);

    document.getElementById('tl-submit').style.display = 'none';
    document.getElementById('tl-skip').style.display = 'none';
    const finishBtn = document.getElementById('tl-finish');
    if (finishBtn) finishBtn.style.display = 'inline-flex';

    const nextBtn = document.getElementById('tl-next');
    if (nextBtn) {
      const isLast = this.usedTextIds.length >= TEXTS_DB.length;
      nextBtn.style.display = 'block';
      nextBtn.textContent = isLast
        ? this.t('common_finish', {}, 'Finish 🏁')
        : this.t('tl_next', {}, 'Next Text →');
      nextBtn.onclick = () => this.advance();
      requestAnimationFrame(() => {
        this.isWaitingNext = true;
        nextBtn.focus();
      });
    } else {
      this.isWaitingNext = true;
    }
  },

  endGame() {
    this.isWaitingNext = false;
    if (ScoreManager.setHighScore('textless', this.score)) {
      this.isNewRecord = true;
    }
    const maxScore = this.answeredWordsTotal > 0
      ? this.answeredWordsTotal
      : TEXTS_DB.reduce((s, t) => s + t.words.length, 0);

    showResultScreen({
      gameId: 'textless',
      gameName: 'TextLess',
      score: this.score,
      maxScore,
      isNewRecord: this.isNewRecord,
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
