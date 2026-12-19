// CarLess - Main Application Entry Point

document.addEventListener('DOMContentLoaded', () => {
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
  
  // Roll-in sidebar menu (hover on desktop, tap toggle on touch)
  const rollinWrapper = document.getElementById('rollin-menu-wrapper');
  const rollinTrigger = document.getElementById('rollin-trigger');
  if (rollinTrigger && rollinWrapper) {
    rollinTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      rollinWrapper.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!rollinWrapper.contains(e.target)) {
        rollinWrapper.classList.remove('open');
      }
    });
  }

  // Handle clicks inside roll-in menu (CarLess logo -> home, minigame -> direct launch)
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => {
      const target = el.dataset.nav;
      if (rollinWrapper) rollinWrapper.classList.remove('open');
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
  const games = ['badgeless', 'priceless', 'factless', 'infoless', 'commless', 'partless', 'textless', 'lapless', 'yearless'];
  games.forEach(g => {
    const el = document.getElementById(`hs-${g}`);
    if (el) {
      const score = ScoreManager.getHighScore(g);
      el.textContent = score > 0 ? score : '—';
    }
  });
}