// CarLess - Automotive Parts Background Layer
// Renders low-opacity technical SVG car parts behind the home screen and every minigame.

(function () {
  const PARTS_SVG = {
    turbo: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M62 18c24 0 42 18 42 42s-18 42-42 42c-18 0-33-11-39-27H10V53h16c4-20 18-35 36-35z"/>
        <circle cx="62" cy="60" r="24"/>
        <g class="turbo-wheel-blades">
          <circle cx="62" cy="60" r="7"/>
          <path d="M62 36c5 6 7 12 4 18M86 60c-6 5-12 7-18 4M62 84c-5-6-7-12-4-18M38 60c6-5 12-7 18-4"/>
          <path d="M79 43c-1 8-4 13-11 15M79 77c-8-1-13-4-15-11M45 77c1-8 4-13 11-15M45 43c8 1 13 4 15 11"/>
        </g>
        <rect x="6" y="48" width="6" height="32" rx="2"/>
      </svg>`,

    piston: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="30" y="12" width="60" height="36" rx="4"/>
        <line x1="30" y1="22" x2="90" y2="22"/>
        <line x1="30" y1="29" x2="90" y2="29"/>
        <circle cx="60" cy="39" r="5"/>
        <path d="M53 48l-4 36h22l-4-36"/>
        <circle cx="60" cy="94" r="15"/>
        <circle cx="60" cy="94" r="8"/>
        <line x1="42" y1="94" x2="45" y2="94"/>
        <line x1="75" y1="94" x2="78" y2="94"/>
      </svg>`,

    brake: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="60" r="44"/>
        <circle cx="60" cy="60" r="20"/>
        <circle cx="60" cy="60" r="8"/>
        <circle cx="60" cy="48" r="2"/><circle cx="71" cy="56" r="2"/><circle cx="67" cy="69" r="2"/><circle cx="53" cy="69" r="2"/><circle cx="49" cy="56" r="2"/>
        <path d="M28 42l8 4M24 60h9M28 78l8-4M42 92l4-8M60 96v-9M78 92l-4-8M60 24v9M42 28l4 8"/>
        <path d="M84 22c14 10 22 24 22 38s-8 28-22 38l-10-12c9-7 14-16 14-26s-5-19-14-26l10-12z"/>
      </svg>`,

    steering: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="60" r="46"/>
        <circle cx="60" cy="60" r="37"/>
        <circle cx="60" cy="60" r="12"/>
        <circle cx="60" cy="60" r="4"/>
        <path d="M23 55h25M72 55h25M23 65h25M72 65h25"/>
        <path d="M54 72l-4 24M66 72l4 24"/>
      </svg>`,

    gear: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M52 12h16l3 11a37 37 0 0 1 11 5l10-6 11 11-6 10a37 37 0 0 1 5 11l11 3v16l-11 3a37 37 0 0 1-5 11l6 10-11 11-10-6a37 37 0 0 1-11 5l-3 11H52l-3-11a37 37 0 0 1-11-5l-10 6-11-11 6-10a37 37 0 0 1-5-11l-11-3V52l11-3a37 37 0 0 1 5-11l-6-10 11-11 10 6a37 37 0 0 1 11-5l3-11z"/>
        <circle cx="60" cy="60" r="22"/>
        <circle cx="60" cy="60" r="10"/>
      </svg>`,

    sparkplug: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="55" y="8" width="10" height="10" rx="2"/>
        <path d="M50 18h20v28H50z"/>
        <line x1="48" y1="25" x2="72" y2="25"/>
        <line x1="48" y1="32" x2="72" y2="32"/>
        <line x1="48" y1="39" x2="72" y2="39"/>
        <rect x="42" y="46" width="36" height="14" rx="2"/>
        <line x1="52" y1="46" x2="52" y2="60"/>
        <line x1="68" y1="46" x2="68" y2="60"/>
        <rect x="47" y="60" width="26" height="28"/>
        <line x1="47" y1="67" x2="73" y2="67"/>
        <line x1="47" y1="74" x2="73" y2="74"/>
        <line x1="47" y1="81" x2="73" y2="81"/>
        <path d="M55 88v12h10V88"/>
        <path d="M49 88v18h14"/>
      </svg>`,

    wheel: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="60" r="46"/>
        <circle cx="60" cy="60" r="38"/>
        <circle cx="60" cy="60" r="11"/>
        <path d="M56 22l4 27 4-27"/>
        <path d="M96 48l-25 12 27 4"/>
        <path d="M82 91l-18-21 10 26"/>
        <path d="M38 91l18-21-10 26"/>
        <path d="M24 48l25 12-27 4"/>
      </svg>`,

    coilover: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="14" r="6"/>
        <line x1="42" y1="24" x2="78" y2="24"/>
        <rect x="54" y="24" width="12" height="72"/>
        <path d="M40 32l40 8-40 10 40 8-40 10 40 8-40 10"/>
        <line x1="42" y1="90" x2="78" y2="90"/>
        <circle cx="60" cy="106" r="6"/>
      </svg>`,

    gauge: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="60" r="46"/>
        <path d="M26 78a38 38 0 1 1 68 0"/>
        <line x1="60" y1="22" x2="60" y2="30"/>
        <line x1="33" y1="33" x2="39" y2="39"/>
        <line x1="87" y1="33" x2="81" y2="39"/>
        <line x1="22" y1="60" x2="30" y2="60"/>
        <line x1="98" y1="60" x2="90" y2="60"/>
        <line x1="60" y1="60" x2="84" y2="42"/>
        <circle cx="60" cy="60" r="6"/>
        <rect x="44" y="80" width="32" height="10" rx="2"/>
      </svg>`,

    shifter: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="60" r="44"/>
        <circle cx="60" cy="60" r="36"/>
        <line x1="40" y1="40" x2="40" y2="80"/>
        <line x1="60" y1="40" x2="60" y2="80"/>
        <line x1="80" y1="40" x2="80" y2="80"/>
        <line x1="40" y1="60" x2="80" y2="60"/>
        <circle cx="40" cy="36" r="2.5"/>
        <circle cx="60" cy="36" r="2.5"/>
        <circle cx="80" cy="36" r="2.5"/>
        <circle cx="40" cy="84" r="2.5"/>
        <circle cx="60" cy="84" r="2.5"/>
        <circle cx="80" cy="84" r="2.5"/>
      </svg>`
  };

  // Curated layout across the viewport so parts frame content nicely on both home and minigames
  const PLACEMENTS = [
    { part: 'turbo',     top: '74px', left: '28px', size: 150, rot: -16, opacity: 0.09,  dur: 26, isGodTrigger: true },
    { part: 'gear',      top: '10%', left: '84%',  size: 135, rot: 22,  opacity: 0.08,  dur: 30 },
    { part: 'piston',    top: '28%', left: '14%',  size: 115, rot: 18,  opacity: 0.065, dur: 24 },
    { part: 'brake',     top: '22%', left: '68%',  size: 145, rot: -12, opacity: 0.07,  dur: 28 },
    { part: 'sparkplug', top: '44%', left: '2%',   size: 110, rot: 32,  opacity: 0.075, dur: 22 },
    { part: 'steering',  top: '48%', left: '87%',  size: 155, rot: -20, opacity: 0.085, dur: 29 },
    { part: 'coilover',  top: '14%', left: '42%',  size: 110, rot: 25,  opacity: 0.055, dur: 27 },
    { part: 'wheel',     top: '68%', left: '8%',   size: 160, rot: 14,  opacity: 0.08,  dur: 32 },
    { part: 'gauge',     top: '74%', left: '78%',  size: 140, rot: -10, opacity: 0.075, dur: 25 },
    { part: 'shifter',   top: '60%', left: '46%',  size: 120, rot: -14, opacity: 0.05,  dur: 31 },
    { part: 'gear',      top: '86%', left: '28%',  size: 125, rot: -28, opacity: 0.07,  dur: 26 },
    { part: 'turbo',     top: '82%', left: '58%',  size: 130, rot: 15,  opacity: 0.065, dur: 28 },
    { part: 'piston',    top: '36%', left: '92%',  size: 105, rot: -24, opacity: 0.065, dur: 23 },
    { part: 'brake',     top: '88%', left: '90%',  size: 120, rot: 18,  opacity: 0.07,  dur: 27 }
  ];

  // Subtle theme color per screen so every minigame feels distinct yet cohesive
  const SCREEN_THEMES = {
    'screen-home':            '#22d3ee',
    'screen-badgeless-setup': '#06b6d4',
    'screen-badgeless':       '#06b6d4',
    'screen-priceless':       '#22c55e',
    'screen-factless-setup':  '#f59e0b',
    'screen-factless':        '#f59e0b',
    'screen-infoless':        '#8b5cf6',
    'screen-commless':        '#06b6d4',
    'screen-partless':        '#f97316',
    'screen-textless':        '#ec4899',
    'screen-lapless-setup':   '#ef4444',
    'screen-lapless':         '#ef4444',
    'screen-yearless':        '#14b8a6',
    'screen-daily':           '#f59e0b',
    'screen-result':          '#22d3ee'
  };

  function initCarPartsBackground() {
    if (document.getElementById('car-parts-bg')) return;

    const container = document.createElement('div');
    container.id = 'car-parts-bg';
    container.className = 'car-parts-bg';
    container.setAttribute('aria-hidden', 'true');

    PLACEMENTS.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'car-part-item';
      if (item.isGodTrigger) {
        el.id = 'bg-turbo-main';
        el.classList.add('bg-turbo-main');
      }
      el.style.top = item.top;
      el.style.left = item.left;
      el.style.width = `${item.size}px`;
      el.style.height = `${item.size}px`;
      el.style.setProperty('--part-rot', `${item.rot}deg`);
      el.style.setProperty('--part-opacity', item.opacity);
      el.style.setProperty('--part-dur', `${item.dur}s`);
      el.style.setProperty('--part-delay', `${-(idx * 2.3)}s`);
      el.innerHTML = PARTS_SVG[item.part] || '';
      container.appendChild(el);
    });

    document.body.prepend(container);

    document.addEventListener('screenChange', (e) => {
      const screenId = e.detail && e.detail.screen;
      const color = SCREEN_THEMES[screenId] || '#22d3ee';
      container.style.setProperty('--bg-part-color', color);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCarPartsBackground);
  } else {
    initCarPartsBackground();
  }
})();
