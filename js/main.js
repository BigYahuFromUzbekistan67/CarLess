// CarLess - Main Application Entry Point

const ThemeManager = {
  KEY: 'carless_theme',
  theme: 'dark',

  init() {
    try {
      const saved = localStorage.getItem(this.KEY);
      this.theme = saved === 'light' ? 'light' : 'dark';
    } catch (_) {
      this.theme = 'dark';
    }
    this.apply(this.theme);
    this.createToggleButton();
  },

  apply(theme) {
    this.theme = theme === 'light' ? 'light' : 'dark';
    if (this.theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) this.updateBtn(btn);
  },

  toggle() {
    const next = this.theme === 'light' ? 'dark' : 'light';
    this.apply(next);
    try { localStorage.setItem(this.KEY, next); } catch (_) {}
    if (typeof SoundFX !== 'undefined') SoundFX.playClick();
  },

  createToggleButton() {
    if (document.getElementById('theme-toggle-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'theme-toggle-btn';
    btn.className = 'sound-toggle-btn theme-toggle-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Toggle light or dark theme');
    this.updateBtn(btn);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    document.body.appendChild(btn);
  },

  updateBtn(btn) {
    const isLight = this.theme === 'light';
    btn.textContent = isLight ? '🌙' : '☀️';
    btn.title = isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode';
    btn.setAttribute('aria-pressed', String(isLight));
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  if (typeof CurrencyManager !== 'undefined') CurrencyManager.init();
  if (typeof I18n !== 'undefined') I18n.init();
  Router.init();

  // Initialize all games
  BadgeLess.init();
  PriceLess.init();
  FactLess.init();
  InfoLess.init();
  CommLess.init();
  PartLess.init();
  TextLess.init();
  LapLess.init();
  YearLess.init();
  DailyChallenge.init();
  if (typeof SoundFX !== 'undefined') SoundFX.init();
  if (typeof MusicFX !== 'undefined') MusicFX.init();
  if (typeof GodMode !== 'undefined') GodMode.init();
  if (typeof TurboMascot !== 'undefined') TurboMascot.init();
  
  // Show home screen
  Router.show('screen-home');
  updateHomeHighScores();
  
  // Setup game card click & keyboard handlers
  document.querySelectorAll('[data-game]').forEach(card => {
    const launch = () => {
      const game = card.dataset.game;
      Router.show(`screen-${game}`);
    };
    card.addEventListener('click', launch);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launch();
      }
    });
  });
  
  // Roll-in sidebar menu (clean toggle on click, auto-open on hover, auto-close on nav/outside/Escape)
  const rollinWrapper = document.getElementById('rollin-menu-wrapper');
  const rollinTrigger = document.getElementById('rollin-trigger');
  let suppressHoverUntilLeave = false;
  let openedByHoverAt = 0;

  const closeSidebar = () => {
    if (!rollinWrapper) return;
    rollinWrapper.classList.remove('open');
    if (rollinTrigger) rollinTrigger.setAttribute('aria-expanded', 'false');
  };

  if (rollinTrigger && rollinWrapper) {
    rollinTrigger.setAttribute('aria-expanded', 'false');

    rollinWrapper.addEventListener('mouseenter', () => {
      if (suppressHoverUntilLeave) return;
      if (!rollinWrapper.classList.contains('open')) {
        openedByHoverAt = Date.now();
        rollinWrapper.classList.add('open');
        rollinTrigger.setAttribute('aria-expanded', 'true');
      }
    });

    rollinWrapper.addEventListener('mouseleave', () => {
      suppressHoverUntilLeave = false;
      closeSidebar();
    });

    rollinTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      // If mouseenter just opened the drawer right before this click, keep it open rather than immediately closing
      if (rollinWrapper.classList.contains('open') && Date.now() - openedByHoverAt < 300) {
        openedByHoverAt = 0;
        return;
      }
      const willOpen = !rollinWrapper.classList.contains('open');
      if (willOpen) {
        suppressHoverUntilLeave = false;
        rollinWrapper.classList.add('open');
        rollinTrigger.setAttribute('aria-expanded', 'true');
      } else {
        suppressHoverUntilLeave = true;
        closeSidebar();
      }
    });

    document.addEventListener('click', (e) => {
      if (!rollinWrapper.contains(e.target)) {
        closeSidebar();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && rollinWrapper.classList.contains('open')) {
        suppressHoverUntilLeave = true;
        closeSidebar();
        rollinTrigger.focus();
      }
    });
  }

  // Handle clicks inside roll-in menu (CarLess logo -> home, minigame -> direct launch)
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => {
      const target = el.dataset.nav;
      suppressHoverUntilLeave = true;
      closeSidebar();
      if (target === 'home') {
        Router.goHome();
        updateHomeHighScores();
      } else {
        document.dispatchEvent(new CustomEvent('gameEnd', {}));
        Router.show(`screen-${target}`);
      }
    });
  });

  // Legacy home button fallback (e.g. Result screen Home button)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-goto-home]');
    if (!btn) return;
    Router.goHome();
    updateHomeHighScores();
  });
  
  // Also update scores when returning home
  document.addEventListener('screenChange', (e) => {
    if (e.detail.screen === 'screen-home') {
      updateHomeHighScores();
    }
  });
});

function updateHomeHighScores() {
  const games = ['daily', 'badgeless', 'priceless', 'factless', 'infoless', 'commless', 'partless', 'textless', 'lapless', 'yearless'];
  games.forEach(g => {
    const score = ScoreManager.getHighScore(g);
    const val = score > 0 ? (g === 'daily' ? `${score}/700` : score) : '—';
    const el = document.getElementById(`hs-${g}`);
    if (el) el.textContent = val;
    const cardEl = document.querySelector(`[data-card-hs="${g}"]`);
    if (cardEl) cardEl.textContent = val;
  });
}