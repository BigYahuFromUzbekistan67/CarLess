// CarLess - Shared Utilities

// ============================================================
// SCORE MANAGEMENT
// ============================================================
const ScoreManager = {
  _readScores() {
    try {
      return JSON.parse(localStorage.getItem('carless_highscores') || '{}') || {};
    } catch (_) {
      return {};
    }
  },

  getHighScore(gameId) {
    const scores = this._readScores();
    return scores[gameId] || 0;
  },
  
  setHighScore(gameId, score) {
    const scores = this._readScores();
    if (score > (scores[gameId] || 0)) {
      scores[gameId] = score;
      try {
        localStorage.setItem('carless_highscores', JSON.stringify(scores));
      } catch (_) {
        // Ignore storage write errors (e.g. private mode / quota exceeded)
      }
      return true; // new record
    }
    return false;
  },
  
  getAllHighScores() {
    return this._readScores();
  }
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// ============================================================
// LOCAL IMAGE LOADER (all images pre-downloaded from Wikipedia)
// ============================================================
const WikimediaAPI = {
  cache: {},

  verifyImageLoad(url) {
    if (!url) return Promise.resolve(null);
    if (this.cache[url] !== undefined) return Promise.resolve(this.cache[url]);

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          this.cache[url] = url;
          resolve(url);
        } else {
          this.cache[url] = null;
          resolve(null);
        }
      };
      img.onerror = () => {
        this.cache[url] = null;
        resolve(null);
      };
      img.src = url;
    });
  },

  async getCarImage(car) {
    if (!car || !car.id) return null;
    const localPath = car.localImage || `images/cars/car_${car.id}.jpg`;
    return this.verifyImageLoad(localPath);
  },

  async getLogoUrl(logo, useFullEmblem = false) {
    if (!logo || !logo.id) return null;
    if (useFullEmblem && logo.fullImage) {
      const fullOk = await this.verifyImageLoad(logo.fullImage);
      if (fullOk) return fullOk;
    }
    const localPath = logo.localImage || `images/logos/logo_${logo.id}.png`;
    return this.verifyImageLoad(localPath);
  },

  async getPartImage(part) {
    if (!part || !part.id) return null;
    const localPath = part.localImage || `images/parts/part_${part.id}.jpg`;
    return this.verifyImageLoad(localPath);
  }
};

// ============================================================
// TIMER GROUP UTILITY
// ============================================================
function createTimerGroup() {
  let timers = [];
  return {
    set(fn, ms) {
      const id = setTimeout(() => {
        timers = timers.filter(t => t !== id);
        fn();
      }, ms);
      timers.push(id);
      return id;
    },
    clearAll() {
      timers.forEach(id => clearTimeout(id));
      timers = [];
    }
  };
}

// ============================================================
// AUTOCOMPLETE COMPONENT
// ============================================================
function createAutocomplete(inputEl, suggestions, onSelect) {
  const wrapper = inputEl.parentElement;
  let dropdown = wrapper.querySelector('.autocomplete-dropdown');
  if (!dropdown) {
    dropdown = document.createElement('div');
    dropdown.className = 'autocomplete-dropdown';
    dropdown.setAttribute('role', 'listbox');
    wrapper.appendChild(dropdown);
  }

  inputEl.setAttribute('aria-autocomplete', 'list');
  inputEl.setAttribute('aria-expanded', 'false');

  let activeIndex = -1;

  const closeDropdown = () => {
    dropdown.style.display = 'none';
    activeIndex = -1;
    inputEl.setAttribute('aria-expanded', 'false');
  };

  const updateActiveItem = () => {
    const items = dropdown.querySelectorAll('.autocomplete-item');
    items.forEach((item, idx) => {
      const isActive = idx === activeIndex;
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-selected', String(isActive));
      if (isActive) {
        item.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  const selectItem = (val) => {
    inputEl.value = val;
    closeDropdown();
    onSelect(val);
  };

  inputEl.addEventListener('input', () => {
    const query = inputEl.value.trim();
    activeIndex = -1;
    if (query.length < 2) {
      dropdown.innerHTML = '';
      closeDropdown();
      return;
    }

    const matches = suggestions(query);
    if (matches.length === 0) {
      closeDropdown();
      return;
    }

    dropdown.innerHTML = matches.map(m =>
      `<div class="autocomplete-item" role="option" aria-selected="false" data-value="${escapeHtml(m)}">${highlightMatch(m, query)}</div>`
    ).join('');
    dropdown.style.display = 'block';
    inputEl.setAttribute('aria-expanded', 'true');

    dropdown.querySelectorAll('.autocomplete-item').forEach(item => {
      item.addEventListener('click', () => {
        selectItem(item.dataset.value);
      });
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      closeDropdown();
    }
  });

  inputEl.addEventListener('keydown', (e) => {
    const isOpen = dropdown.style.display !== 'none';
    const items = dropdown.querySelectorAll('.autocomplete-item');

    if (e.key === 'Escape') {
      closeDropdown();
      return;
    }

    if (!isOpen || items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateActiveItem();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
      updateActiveItem();
    } else if (e.key === 'Enter') {
      const targetItem = activeIndex >= 0 ? items[activeIndex] : items[0];
      if (targetItem) {
        e.preventDefault();
        e.stopImmediatePropagation();
        selectItem(targetItem.dataset.value);
      }
    }
  });

  return dropdown;
}

function highlightMatch(text, query) {
  const safeText = escapeHtml(text);
  const safeQuery = escapeHtml(query);
  const regex = new RegExp(`(${safeQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return safeText.replace(regex, '<strong>$1</strong>');
}

// ============================================================
// ROUTER / SCREEN MANAGER (with browser Back button support)
// ============================================================
const Router = {
  currentScreen: null,
  screenHistory: [],
  _initialized: false,

  init() {
    if (this._initialized) return;
    this._initialized = true;
    window.addEventListener('popstate', (e) => {
      const targetScreen = (e.state && e.state.screen) || 'screen-home';
      if (targetScreen !== this.currentScreen) {
        document.dispatchEvent(new CustomEvent('gameEnd', {}));
        this.show(targetScreen, {}, { skipHistory: true });
      }
    });
  },

  show(screenId, data = {}, options = {}) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
    });

    const screen = document.getElementById(screenId);
    if (screen) {
      screen.classList.add('active');
      this.screenHistory.push(screenId);
      this.currentScreen = screenId;

      if (!options.skipHistory && window.history && window.history.pushState) {
        const hash = screenId === 'screen-home' ? '#home' : `#${screenId.replace(/^screen-/, '')}`;
        if (!window.history.state) {
          window.history.replaceState({ screen: screenId }, '', hash);
        } else if (window.history.state.screen !== screenId) {
          window.history.pushState({ screen: screenId }, '', hash);
        }
      }
    }

    // Trigger screen init event
    document.dispatchEvent(new CustomEvent('screenChange', {
      detail: { screen: screenId, data }
    }));
  },

  goHome() {
    // Clean up any ongoing games
    document.dispatchEvent(new CustomEvent('gameEnd', {}));
    this.show('screen-home');
  }
};

// ============================================================
// RESULT SCREEN
// ============================================================
function showResultScreen(options) {
  const { gameId, gameName, score, maxScore, isNewRecord, message, onPlayAgain, onHome } = options;
  
  const resultScreen = document.getElementById('screen-result');
  const hasMax = typeof maxScore === 'number' && maxScore > 0;
  const pct = hasMax ? Math.round((score / maxScore) * 100) : null;
  
  document.getElementById('result-game-name').textContent = gameName;
  document.getElementById('result-score').textContent = hasMax 
    ? `${score} / ${maxScore}` 
    : score;
  document.getElementById('result-highscore').textContent = ScoreManager.getHighScore(gameId);
  document.getElementById('result-message').textContent = message || getResultMessage(pct, score);
  document.getElementById('result-new-record').style.display = isNewRecord ? 'block' : 'none';
  
  document.getElementById('result-play-again').onclick = onPlayAgain || (() => Router.goHome());
  document.getElementById('result-home').onclick = onHome || (() => Router.goHome());
  
  Router.show('screen-result');
}

function getResultMessage(pct, score) {
  const t = (key, fallback) => (typeof I18n !== 'undefined' ? I18n.t(key) : fallback);
  if (score === 0) return t('msg_zero', "Better luck next time! Study up! 📚");
  if (pct === null) {
    if (score >= 15) return t('msg_perfect', "Perfect score! You're a true car enthusiast! 🏆");
    if (score >= 8) return t('msg_excellent', "Excellent! You really know your cars! 🥇");
    if (score >= 4) return t('msg_good', "Good job! Room for improvement though. 🥈");
    return t('msg_not_bad', "Not bad, keep practicing! 🥉");
  }
  if (pct === 100) return t('msg_perfect', "Perfect score! You're a true car enthusiast! 🏆");
  if (pct >= 80) return t('msg_excellent', "Excellent! You really know your cars! 🥇");
  if (pct >= 60) return t('msg_good', "Good job! Room for improvement though. 🥈");
  if (pct >= 40) return t('msg_not_bad', "Not bad, keep practicing! 🥉");
  return t('msg_default', "Keep learning and try again! 🚗");
}

// ============================================================
// SHUFFLE UTILITY
// ============================================================
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(arr, n = 1, exclude = []) {
  const pool = arr.filter(x => !exclude.includes(x));
  return shuffle(pool).slice(0, n);
}

// ============================================================
// LOADING SPINNER
// ============================================================
function showLoading(el, text = 'Loading...') {
  el.innerHTML = `<div class="loading-spinner"><div class="spinner"></div><p>${text}</p></div>`;
}

function hideLoading(el) {
  const spinner = el.querySelector('.loading-spinner');
  if (spinner) spinner.remove();
}