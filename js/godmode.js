// CarLess - Hidden God Mode Easter Egg
// Trigger: Click the turbine wheel of the top-left background turbocharger on the Home Screen.
// Shows correct answers / word lists / rarest Daily Drive answer while still allowing the player to click any (even wrong) choice.

const GodMode = {
  active: false,
  currentGame: null,
  currentPayload: null,
  bannerTimer: null,
  spoolTimer: null,

  TURBINE_ICON_SVG: `
    <svg class="god-banner-turbine" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
      <circle cx="50" cy="50" r="42" stroke-opacity="0.4"/>
      <g class="god-banner-blades">
        <circle cx="50" cy="50" r="10"/>
        <path d="M50 12c9 10 12 20 7 28M88 50c-10 9-20 12-28 7M50 88c-9-10-12-20-7-28M12 50c10-9 20-12 28-7"/>
        <path d="M77 23c-2 13-7 21-18 24M77 77c-13-2-21-7-24-18M23 77c2-13 7-21 18-24M23 23c13 2 21 7 24 18"/>
      </g>
    </svg>
  `,

  init() {
    this.ensureUI();

    const hitbox = document.getElementById('turbo-god-hitbox');
    if (hitbox) {
      hitbox.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggle();
      });
    }

    document.addEventListener('screenChange', (e) => {
      const screen = e.detail && e.detail.screen;
      // Clear game-specific hint on non-game screens
      if (
        screen === 'screen-home' ||
        screen === 'screen-result' ||
        screen === 'screen-badgeless-setup' ||
        screen === 'screen-factless-setup' ||
        screen === 'screen-lapless-setup'
      ) {
        this.clearHint();
      }
    });
  },

  ensureUI() {
    if (!document.getElementById('godmode-banner')) {
      const banner = document.createElement('div');
      banner.id = 'godmode-banner';
      banner.className = 'godmode-banner';
      banner.innerHTML = `
        ${this.TURBINE_ICON_SVG}
        <div class="god-banner-text">
          <div class="god-banner-title" id="god-banner-title">GOD MODE ACTIVATED</div>
          <div class="god-banner-sub" id="god-banner-sub">Turbo spooled — all answers revealed</div>
        </div>
      `;
      document.body.appendChild(banner);
    }

    if (!document.getElementById('godmode-hud')) {
      const hud = document.createElement('div');
      hud.id = 'godmode-hud';
      hud.className = 'godmode-hud';
      hud.innerHTML = `
        <div class="god-hud-head">
          <span class="god-hud-tag">⚡ GOD MODE</span>
          <button type="button" class="god-hud-off" id="god-hud-off" title="Disable God Mode">✕</button>
        </div>
        <div class="god-hud-body" id="god-hud-body">Active — enter any minigame</div>
      `;
      document.body.appendChild(hud);

      hud.querySelector('#god-hud-off').addEventListener('click', () => {
        if (this.active) this.toggle();
      });
    }
  },

  toggle() {
    this.active = !this.active;
    document.body.classList.toggle('godmode-on', this.active);

    // Play turbocharger spool-up + blow-off valve flutter when activating God Mode!
    if (typeof SoundFX !== 'undefined') {
      if (this.active) SoundFX.playTurboSpool();
      else SoundFX.playTurboSpoolDown();
    }

    // Trigger spinning turbine animation on the top-left background turbo!
    const bgTurbo = document.getElementById('bg-turbo-main');
    if (bgTurbo) {
      bgTurbo.classList.remove('turbo-spooling');
      void bgTurbo.offsetWidth;
      if (this.active) {
        bgTurbo.classList.add('turbo-spooling', 'turbo-god-active');
        clearTimeout(this.spoolTimer);
        this.spoolTimer = setTimeout(() => {
          bgTurbo.classList.remove('turbo-spooling');
        }, 2600);
      } else {
        bgTurbo.classList.remove('turbo-god-active');
      }
    }

    // Show cinematic activation / deactivation banner with spinning turbine
    const banner = document.getElementById('godmode-banner');
    const titleEl = document.getElementById('god-banner-title');
    const subEl = document.getElementById('god-banner-sub');
    if (banner && titleEl && subEl) {
      banner.classList.toggle('deactivated', !this.active);
      titleEl.textContent = this.active ? '⚡ GOD MODE ACTIVATED' : 'GOD MODE DEACTIVATED';
      subEl.textContent = this.active
        ? 'Turbine spooled — answers & rarest picks visible'
        : 'Back to normal mode';
      banner.classList.remove('show');
      void banner.offsetWidth;
      banner.classList.add('show');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => banner.classList.remove('show'), 2800);
    }

    this.renderHud();
    this.applyDomMarkers();
    document.dispatchEvent(new CustomEvent('godModeChange', { detail: { active: this.active } }));
  },

  setHint(gameName, payload) {
    this.currentGame = gameName;
    this.currentPayload = payload;
    this.renderHud();
    this.applyDomMarkers();
  },

  clearHint() {
    this.currentGame = null;
    this.currentPayload = null;
    this.clearDomMarkers();
    this.renderHud();
  },

  clearDomMarkers() {
    document.querySelectorAll('.god-answer-mark').forEach(el => el.classList.remove('god-answer-mark'));
  },

  applyDomMarkers() {
    this.clearDomMarkers();
    if (!this.active || !this.currentPayload) return;

    const p = this.currentPayload;

    // Multiple-choice option button highlighting (still 100% clickable, including wrong choices!)
    if (p.containerId && p.correctText) {
      const container = document.getElementById(p.containerId);
      if (container) {
        container.querySelectorAll('.option-btn').forEach(btn => {
          if (btn.textContent.trim() === p.correctText.trim()) {
            btn.classList.add('god-answer-mark');
          }
        });
      }
    }

    // Head-to-head card/button highlighting (PriceLess & LapLess)
    if (p.highlightSelector) {
      const target = document.querySelector(p.highlightSelector);
      if (target) target.classList.add('god-answer-mark');
    }
  },

  renderHud() {
    const hud = document.getElementById('godmode-hud');
    const body = document.getElementById('god-hud-body');
    if (!hud || !body) return;

    hud.classList.toggle('visible', this.active);
    if (!this.active) return;

    if (!this.currentPayload) {
      body.innerHTML = `<div class="god-hud-idle">Active — enter any minigame to see answers</div>`;
      return;
    }

    const p = this.currentPayload;

    // TextLess: clean numbered list of all missing words
    if (Array.isArray(p.wordList)) {
      const items = p.wordList
        .map((w, i) => `<span class="god-word-pill"><strong>${i + 1}.</strong> ${escapeHtml(w)}</span>`)
        .join('');
      body.innerHTML = `
        <div class="god-hud-label">${escapeHtml(this.currentGame)} — Correct Words</div>
        <div class="god-word-list">${items}</div>
      `;
      return;
    }

    // Head-to-head comparison (PriceLess / LapLess)
    if (p.detail) {
      body.innerHTML = `
        <div class="god-hud-label">${escapeHtml(this.currentGame)} — ${escapeHtml(p.label || 'Correct Pick')}</div>
        <div class="god-hud-answer">${escapeHtml(p.answer)}</div>
        <div class="god-hud-detail">${escapeHtml(p.detail)}</div>
      `;
      return;
    }

    // Standard single answer / rarest Daily Drive answer / multiple-choice text
    const displayAns = p.answer || p.correctText || '—';
    body.innerHTML = `
      <div class="god-hud-label">${escapeHtml(this.currentGame)} — ${escapeHtml(p.label || 'Correct Answer')}</div>
      <div class="god-hud-answer">${escapeHtml(displayAns)}</div>
    `;
  }
};
