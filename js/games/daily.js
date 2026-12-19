// CarLess - Daily Drive
// 7 daily questions of 7 different categories, 25s countdown per gear, NO answer list while typing.
// Constant-duration smooth rev animation: higher points = faster needle velocity & progressively more aggressive tachometer design.
// Hitting a 100-pt Redline answer permanently turns the tachometer GOLD for the rest of the run!
// Full list of all valid answers across all 7 gears is revealed after completing Gear 7.

const DailyChallenge = {
  QUESTIONS_PER_DAY: 7,
  MAX_SCORE: 700,
  MAX_RPM: 9000,
  MAX_SPEED: 350, // 700 pts -> 350 km/h
  ARC_LEN: 360.24,
  ROUND_TIME_MS: 25000,
  REV_DURATION_MS: 1150, // Fixed duration for every rev (10 pts & 100 pts take the exact same time!)

  questions: [],
  currentIndex: 0,
  score: 0,
  currentSpeed: 0,
  currentRpm: 1000,
  gearResults: [],
  roundHistory: [],
  goldUnlocked: false,
  answered: false,
  current: null,
  entries: [],
  dashboardBuilt: false,

  // Active animation handles
  timerRaf: null,
  timerDeadline: 0,
  revRaf: null,
  ptsRaf: null,
  blipTimeout: null,
  goldTimeout: null,
  focusTimeout: null,
  countdownInterval: null,
  godRunOffset: 0,
  isGodRun: false,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  getTodayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  },

  createSeededRng(dateStr) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < dateStr.length; i++) {
      h ^= dateStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h |= 0;
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },

  seededShuffle(arr, rng) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },

  normalize(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '');
  },

  // Optimal String Alignment (Damerau-Levenshtein) distance so swapped letters like "porshce" count as 1 typo
  editDistance(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return 99;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
        }
      }
    }
    return dp[m][n];
  },

  getSavedState() {
    try { return JSON.parse(localStorage.getItem('carless_daily_state') || '{}'); }
    catch (_) { return {}; }
  },

  isGodModeOn() {
    return typeof GodMode !== 'undefined' && GodMode.active === true;
  },

  hasPlayedToday() {
    const state = this.getSavedState();
    return state.lastDate === this.getTodayKey();
  },

  getTimeUntilTomorrowStr() {
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diffSec = Math.max(0, Math.floor((nextMidnight - now) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  },

  startMidnightCountdown() {
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    const update = () => {
      const el = document.getElementById('dc-next-countdown');
      if (!this.hasPlayedToday()) {
        this.stopMidnightCountdown();
        this.updateHomeBanner();
        this.updateRecapReplayControls();
        return;
      }
      if (el) el.textContent = this.t('daily_next_in', { time: this.getTimeUntilTomorrowStr() }, `Next Daily Drive in ${this.getTimeUntilTomorrowStr()}`);
    };
    update();
    this.countdownInterval = setInterval(update, 1000);
  },

  stopMidnightCountdown() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  },

  saveResult(score, total) {
    const today = this.getTodayKey();
    const state = this.getSavedState();
    let streak = state.streak || 0;
    if (state.lastDate !== today) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      streak = state.lastDate === yKey ? streak + 1 : 1;
    }
    const serializedRecap = this.roundHistory.map(item => ({
      gear: item.gear,
      questionId: item.question.id,
      hitDisplay: item.hit ? item.hit.display : null,
      points: item.points,
      timedOut: item.timedOut
    }));
    localStorage.setItem('carless_daily_state', JSON.stringify({
      lastDate: today,
      lastScore: score,
      lastTotal: total,
      streak,
      goldUnlocked: this.goldUnlocked,
      todayRecap: serializedRecap
    }));
    this.updateHomeBanner();
  },

  updateHomeBanner() {
    const badgeEl = document.getElementById('daily-status-badge');
    const dateEl = document.getElementById('daily-date-label');
    const arrowEl = document.querySelector('.daily-play-arrow');
    const today = this.getTodayKey();
    const state = this.getSavedState();
    if (dateEl) dateEl.textContent = today;
    if (!badgeEl) return;

    if (this.isGodModeOn()) {
      badgeEl.textContent = this.t('daily_badge_god', {}, '⚡ God Mode • Unlimited New Days');
      badgeEl.classList.add('completed');
      if (arrowEl) arrowEl.textContent = this.t('daily_arrow_god', {}, 'Drive ∞ →');
    } else if (state.lastDate === today) {
      const topSpeed = Math.round((state.lastScore || 0) / 2);
      badgeEl.textContent = this.t(
        'daily_badge_done',
        { score: state.lastScore || 0, total: state.lastTotal || this.MAX_SCORE, speed: topSpeed, streak: state.streak || 1 },
        `✅ Done Today: ${state.lastScore}/${state.lastTotal} pts (${topSpeed} km/h) • 🔥 ${state.streak}d streak`
      );
      badgeEl.classList.add('completed');
      if (arrowEl) arrowEl.textContent = this.t('daily_arrow_recap', {}, 'View Recap →');
    } else {
      badgeEl.textContent = state.streak > 0
        ? this.t('daily_badge_streak', { streak: state.streak }, `🔥 ${state.streak}d streak • Drive Today`)
        : this.t('daily_badge_ready', {}, '7 Gears • Drive Today');
      badgeEl.classList.remove('completed');
      if (arrowEl) arrowEl.textContent = this.t('daily_play_arrow', {}, 'Drive →');
    }
  },

  init() {
    this.initDashboardTicks();
    this.updateHomeBanner();

    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-daily') {
        this.startDaily();
      } else {
        this.stopAllTimers();
        if (e.detail.screen === 'screen-home') this.updateHomeBanner();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.stopAllTimers();
    });

    const input = document.getElementById('dc-input');
    if (input) {
      // NO autocomplete dropdown! Free recall only.
      // Subtle interactive throttle-blip while typing
      input.addEventListener('input', () => {
        if (this.answered) return;
        this.clearSuggestionNote();
        const len = input.value.trim().length;
        const blipRpm = Math.min(1850, 1000 + len * 65);
        this.renderRpmFrame(blipRpm);
        clearTimeout(this.blipTimeout);
        this.blipTimeout = setTimeout(() => {
          if (!this.answered) this.animateGauges(1000, this.currentSpeed, 320);
        }, 420);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.repeat) {
          e.preventDefault();
          e.stopPropagation();
          this.submit();
        }
      });
    }

    document.getElementById('dc-submit')?.addEventListener('click', () => this.submit());
    document.getElementById('dc-next')?.addEventListener('click', () => this.nextQuestion());
    document.getElementById('dc-play-again')?.addEventListener('click', () => {
      if (this.isGodModeOn() || !this.hasPlayedToday()) {
        this.startDaily();
      }
    });
    document.getElementById('dc-home')?.addEventListener('click', () => {
      Router.goHome();
      this.updateHomeBanner();
    });

    // Live-react when God Mode is toggled ON or OFF
    document.addEventListener('godModeChange', () => {
      this.updateHomeBanner();
      const screen = document.getElementById('screen-daily');
      const recapVisible = document.getElementById('dc-recap')?.style.display !== 'none';
      if (screen && screen.classList.contains('active') && recapVisible) {
        this.updateRecapReplayControls();
      }
    });

    document.addEventListener('languageChange', () => {
      this.updateHomeBanner();
    });

    // Enter advances to the next gear once current gear is resolved (without double-firing on focused Next button)
    document.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const screen = document.getElementById('screen-daily');
      const recapVisible = document.getElementById('dc-recap')?.style.display !== 'none';
      if (e.key === 'Enter' && screen && screen.classList.contains('active') && this.answered && !recapVisible) {
        if (e.target && e.target.id === 'dc-next') return; // let native button click trigger nextQuestion() once
        e.preventDefault();
        this.nextQuestion();
      }
    });
  },

  stopAllTimers() {
    if (this.timerRaf) { cancelAnimationFrame(this.timerRaf); this.timerRaf = null; }
    if (this.revRaf) { cancelAnimationFrame(this.revRaf); this.revRaf = null; }
    if (this.ptsRaf) { cancelAnimationFrame(this.ptsRaf); this.ptsRaf = null; }
    if (this.blipTimeout) { clearTimeout(this.blipTimeout); this.blipTimeout = null; }
    if (this.goldTimeout) { clearTimeout(this.goldTimeout); this.goldTimeout = null; }
    if (this.focusTimeout) { clearTimeout(this.focusTimeout); this.focusTimeout = null; }
    this.stopMidnightCountdown();
  },

  // ============================================================
  // 25-SECOND COUNTDOWN TIMER
  // ============================================================
  startTimer() {
    if (this.timerRaf) cancelAnimationFrame(this.timerRaf);
    this.timerDeadline = performance.now() + this.ROUND_TIME_MS;
    this.lastAlarmSecond = null;

    const pill = document.getElementById('dc-timer-pill');
    const textEl = document.getElementById('dc-timer-text');
    const fillEl = document.getElementById('dc-timer-fill');

    const tick = (now) => {
      if (this.answered) return;
      const remaining = Math.max(0, this.timerDeadline - now);
      const frac = remaining / this.ROUND_TIME_MS;
      const secs = (remaining / 1000).toFixed(1);

      if (textEl) textEl.textContent = `${secs}s`;
      if (fillEl) fillEl.style.width = `${(frac * 100).toFixed(2)}%`;

      const isDanger = remaining <= 5000;
      const isWarn = !isDanger && remaining <= 10000;
      if (pill) {
        pill.classList.toggle('warning', isWarn);
        pill.classList.toggle('danger', isDanger);
      }
      if (fillEl) {
        fillEl.classList.toggle('warning', isWarn);
        fillEl.classList.toggle('danger', isDanger);
      }

      // Tick alarm once per second during the final 5 seconds (5, 4, 3, 2, 1)
      if (remaining > 0 && remaining <= 5000) {
        const wholeSec = Math.ceil(remaining / 1000);
        if (wholeSec !== this.lastAlarmSecond) {
          this.lastAlarmSecond = wholeSec;
          if (typeof SoundFX !== 'undefined') SoundFX.playTimerTick(wholeSec);
        }
      }

      if (remaining <= 0) {
        this.timerRaf = null;
        if (typeof SoundFX !== 'undefined') SoundFX.playTimeUp();
        this.resolve(null, true);
        return;
      }
      this.timerRaf = requestAnimationFrame(tick);
    };

    this.timerRaf = requestAnimationFrame(tick);
  },

  stopTimer() {
    if (this.timerRaf) {
      cancelAnimationFrame(this.timerRaf);
      this.timerRaf = null;
    }
  },

  // ============================================================
  // DASHBOARD GAUGES, PROGRESSIVE AGGRESSIVE RPM & PERMANENT GOLD
  // ============================================================
  initDashboardTicks() {
    if (this.dashboardBuilt) return;
    this.dashboardBuilt = true;

    const svgNS = 'http://www.w3.org/2000/svg';
    const drawTicks = (groupId, labels, redFromIndex) => {
      const g = document.getElementById(groupId);
      if (!g) return;
      g.innerHTML = '';
      const total = labels.length - 1;
      labels.forEach((lbl, idx) => {
        const frac = idx / total;
        const deg = -120 + frac * 240;
        const rad = ((deg - 90) * Math.PI) / 180;
        const isRed = redFromIndex !== null && idx >= redFromIndex;

        const x1 = 110 + Math.cos(rad) * 76;
        const y1 = 110 + Math.sin(rad) * 76;
        const x2 = 110 + Math.cos(rad) * 86;
        const y2 = 110 + Math.sin(rad) * 86;

        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', x1.toFixed(1));
        line.setAttribute('y1', y1.toFixed(1));
        line.setAttribute('x2', x2.toFixed(1));
        line.setAttribute('y2', y2.toFixed(1));
        line.setAttribute('stroke', isRed ? '#f43f5e' : '#cbd5e1');
        line.setAttribute('stroke-width', '2.2');
        line.setAttribute('stroke-linecap', 'round');
        g.appendChild(line);

        const tx = 110 + Math.cos(rad) * 63;
        const ty = 110 + Math.sin(rad) * 63;
        const text = document.createElementNS(svgNS, 'text');
        text.setAttribute('x', tx.toFixed(1));
        text.setAttribute('y', (ty + 3.5).toFixed(1));
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('class', isRed ? 'gauge-tick-text redline' : 'gauge-tick-text');
        text.textContent = lbl;
        g.appendChild(text);

        if (idx < total) {
          for (let sub = 1; sub <= 4; sub++) {
            const mFrac = (idx + sub * 0.2) / total;
            const mDeg = -120 + mFrac * 240;
            const mRad = ((mDeg - 90) * Math.PI) / 180;
            const isHalf = sub === 2 || sub === 3;
            const innerR = sub === 2 ? 79 : 82;
            const mLine = document.createElementNS(svgNS, 'line');
            mLine.setAttribute('x1', (110 + Math.cos(mRad) * innerR).toFixed(1));
            mLine.setAttribute('y1', (110 + Math.sin(mRad) * innerR).toFixed(1));
            mLine.setAttribute('x2', (110 + Math.cos(mRad) * 86).toFixed(1));
            mLine.setAttribute('y2', (110 + Math.sin(mRad) * 86).toFixed(1));
            mLine.setAttribute('stroke', isRed ? 'rgba(244,63,94,0.68)' : (isHalf ? 'rgba(148,163,184,0.48)' : 'rgba(148,163,184,0.26)'));
            mLine.setAttribute('stroke-width', sub === 2 ? '1.3' : '0.9');
            mLine.setAttribute('stroke-linecap', 'round');
            g.appendChild(mLine);
          }
        }
      });
    };

    drawTicks('dd-rpm-ticks', ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], 7);
    drawTicks('dd-speed-ticks', ['0', '50', '100', '150', '200', '250', '300', '350'], null);
  },

  applyGoldAppearance(enabled) {
    const unit = document.getElementById('gauge-rpm-unit');
    const bg = document.getElementById('dd-rpm-bg');
    const arc = document.getElementById('dd-rpm-arc');
    const redzone = document.getElementById('dd-rpm-redzone');
    const needlePoly = document.getElementById('dd-rpm-needle-poly');
    const hub = document.getElementById('dd-rpm-hub');
    const crown = document.getElementById('dd-gold-badge');
    const caption = document.getElementById('dd-rpm-caption');

    if (unit) unit.classList.toggle('rpm-gold-unlocked', enabled);
    if (crown) crown.style.display = enabled ? 'inline-flex' : 'none';
    if (caption) caption.textContent = enabled ? '👑 Gold Tachometer' : 'Answer Power';

    if (enabled) {
      if (bg) { bg.setAttribute('fill', 'url(#rpmGoldBgGrad)'); bg.setAttribute('stroke', 'url(#goldBezelGrad)'); bg.setAttribute('stroke-width', '4.5'); }
      if (arc) arc.setAttribute('stroke', 'url(#goldArcGrad)');
      if (redzone) redzone.setAttribute('stroke', 'rgba(250, 204, 21, 0.48)');
      if (needlePoly) needlePoly.setAttribute('fill', '#fde047');
      if (hub) hub.setAttribute('stroke', '#facc15');
    } else {
      if (bg) { bg.setAttribute('fill', 'url(#rpmBgGrad)'); bg.setAttribute('stroke', '#334155'); bg.setAttribute('stroke-width', '3.5'); }
      if (arc) arc.setAttribute('stroke', 'url(#rpmArcGrad)');
      if (redzone) redzone.setAttribute('stroke', 'rgba(244,63,94,0.42)');
      if (needlePoly) needlePoly.setAttribute('fill', '#f43f5e');
      if (hub) hub.setAttribute('stroke', '#f43f5e');
    }
  },

  // Progressively morph tachometer aggressiveness live as RPM climbs!
  applyRpmStage(liveRpm) {
    const unit = document.getElementById('gauge-rpm-unit');
    const bg = document.getElementById('dd-rpm-bg');
    const needlePoly = document.getElementById('dd-rpm-needle-poly');
    const hub = document.getElementById('dd-rpm-hub');
    if (!unit) return;

    let stage = 'rpm-stage-idle';
    let strokeColor = '#334155';
    let needleColor = '#94a3b8';

    if (liveRpm >= 8400) {
      stage = 'rpm-stage-redline';
      strokeColor = '#f43f5e';
      needleColor = '#ff2a55';
    } else if (liveRpm >= 6800) {
      stage = 'rpm-stage-track';
      strokeColor = '#f97316';
      needleColor = '#fb923c';
    } else if (liveRpm >= 4900) {
      stage = 'rpm-stage-sport';
      strokeColor = '#a855f7';
      needleColor = '#c084fc';
    } else if (liveRpm >= 3000) {
      stage = 'rpm-stage-street';
      strokeColor = '#06b6d4';
      needleColor = '#38bdf8';
    } else if (liveRpm >= 1800) {
      stage = 'rpm-stage-cruise';
      strokeColor = '#64748b';
      needleColor = '#cbd5e1';
    }

    unit.classList.remove(
      'rpm-stage-idle', 'rpm-stage-cruise', 'rpm-stage-street',
      'rpm-stage-sport', 'rpm-stage-track', 'rpm-stage-redline'
    );
    unit.classList.add(stage);

    // If permanent GOLD edition is unlocked, keep metallic gold colors while still applying high-RPM intensity/shake!
    if (!this.goldUnlocked) {
      if (bg) bg.setAttribute('stroke', strokeColor);
      if (needlePoly) needlePoly.setAttribute('fill', needleColor);
      if (hub) hub.setAttribute('stroke', needleColor);
    }
  },

  renderRpmFrame(rpm) {
    const clamped = Math.max(0, Math.min(this.MAX_RPM, rpm));
    const frac = clamped / this.MAX_RPM;
    const deg = -120 + frac * 240;
    const offset = this.ARC_LEN * (1 - frac);

    const needle = document.getElementById('dd-rpm-needle');
    const arc = document.getElementById('dd-rpm-arc');
    const valEl = document.getElementById('dd-rpm-val');

    if (needle) needle.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    if (arc) arc.style.strokeDashoffset = offset.toFixed(2);
    if (valEl) valEl.textContent = Math.round(clamped).toLocaleString('en-US').replace(/,/g, ' ');

    this.currentRpm = clamped;
    this.applyRpmStage(clamped);
  },

  renderSpeedFrame(speed) {
    const clamped = Math.max(0, Math.min(this.MAX_SPEED, speed));
    const frac = clamped / this.MAX_SPEED;
    const deg = -120 + frac * 240;
    const offset = this.ARC_LEN * (1 - frac);

    const needle = document.getElementById('dd-speed-needle');
    const arc = document.getElementById('dd-speed-arc');
    const valEl = document.getElementById('dd-speed-val');
    const dashEl = document.getElementById('drive-dashboard');

    if (needle) needle.style.transform = `rotate(${deg.toFixed(2)}deg)`;
    if (arc) arc.style.strokeDashoffset = offset.toFixed(2);
    if (valEl) valEl.textContent = String(Math.round(clamped));

    this.currentSpeed = clamped;

    if (dashEl) {
      if (clamped <= 0.5) {
        dashEl.classList.remove('road-moving');
        dashEl.style.setProperty('--road-dur', '0s');
      } else {
        const dur = Math.max(0.15, 1.35 - (clamped / this.MAX_SPEED) * 1.18);
        dashEl.style.setProperty('--road-dur', `${dur.toFixed(2)}s`);
        dashEl.classList.add('road-moving');
      }
    }
  },

  // Single synchronized rAF loop with CONSTANT DURATION so +10 pts and +100 pts finish at the exact same moment,
  // making higher points sweep dramatically faster and escalate the tachometer visuals live!
  animateGauges(targetRpm, targetSpeed, duration = this.REV_DURATION_MS, onDone = null) {
    if (this.revRaf) cancelAnimationFrame(this.revRaf);
    const startRpm = this.currentRpm;
    const startSpeed = this.currentSpeed;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth punchy ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);

      const liveRpm = startRpm + (targetRpm - startRpm) * eased;
      const liveSpeed = startSpeed + (targetSpeed - startSpeed) * eased;

      this.renderRpmFrame(liveRpm);
      this.renderSpeedFrame(liveSpeed);

      if (t < 1) {
        this.revRaf = requestAnimationFrame(step);
      } else {
        this.renderRpmFrame(targetRpm);
        this.renderSpeedFrame(targetSpeed);
        this.revRaf = null;
        if (onDone) onDone();
      }
    };

    this.revRaf = requestAnimationFrame(step);
  },

  setRpmChip(text, color) {
    const chipEl = document.getElementById('dd-rpm-pts');
    if (chipEl) {
      chipEl.textContent = text;
      chipEl.style.fill = this.goldUnlocked ? '#fde047' : (color || '#94a3b8');
    }
  },

  setGear(gearNum, animateShift = true) {
    const numEl = document.getElementById('dd-gear-num');
    const boxEl = document.getElementById('dd-gear-box');
    const subEl = document.getElementById('dd-gear-sub');

    if (numEl) numEl.textContent = String(gearNum);
    if (subEl) subEl.textContent = `OF ${this.QUESTIONS_PER_DAY}`;

    if (boxEl && animateShift) {
      boxEl.classList.remove('gear-shift-flash');
      void boxEl.offsetWidth;
      boxEl.classList.add('gear-shift-flash');
    }

    this.renderShiftLights(gearNum - 1);
  },

  renderShiftLights(activeIndex) {
    const leds = document.querySelectorAll('#dd-shift-lights .shift-led');
    leds.forEach((led, idx) => {
      led.className = 'shift-led';
      led.style.background = '';
      led.style.boxShadow = '';
      const pts = this.gearResults[idx];
      if (pts !== undefined) {
        const color = pts === 0 ? '#475569' : (pts === 100 ? '#facc15' : (RARE_TIERS[pts] ? RARE_TIERS[pts].color : '#22c55e'));
        led.classList.add('done');
        led.style.background = color;
        led.style.boxShadow = pts > 0 ? `0 0 8px ${color}` : 'none';
      } else if (idx === activeIndex) {
        led.classList.add('active');
      }
    });
  },

  // Generic/brand words that must NEVER trigger single-word auto-completion (prevents giving away hints!)
  NON_COMPLETABLE_TOKENS: new Set([
    'ferrari', 'lamborghini', 'porsche', 'mercedes', 'benz', 'mercedesbenz', 'bmw', 'audi',
    'volkswagen', 'vw', 'toyota', 'honda', 'nissan', 'ford', 'chevrolet', 'chevy', 'dodge',
    'fiat', 'mazda', 'subaru', 'mitsubishi', 'aston', 'martin', 'mclaren', 'bugatti', 'pagani',
    'jaguar', 'alfa', 'romeo', 'lancia', 'peugeot', 'renault', 'citroen', 'volvo', 'saab',
    'skoda', 'opel', 'suzuki', 'hyundai', 'kia', 'tesla', 'cadillac', 'pontiac', 'plymouth',
    'buick', 'chrysler', 'jeep', 'land', 'rover', 'rolls', 'royce', 'bentley', 'maserati',
    'lotus', 'mini', 'lexus', 'acura', 'infiniti', 'koenigsegg', 'rimac', 'rivian', 'lucid',
    'polestar', 'byd', 'dacia', 'seat', 'cupra', 'isdera', 'amc', 'oldsmobile', 'mercury',
    'maybach', 'smart', 'hummer', 'gmc', 'ram', 'scion', 'datsun', 'isuzu', 'daihatsu',
    'tvr', 'mg', 'vauxhall', 'triumph', 'austin', 'morris', 'alpine', 'simca', 'talbot',
    'matra', 'lada', 'tatra', 'praga', 'uaz', 'fso', 'general', 'motors', 'auto', 'union',
    'car', 'cars', 'brake', 'brakes', 'engine', 'valve', 'valves', 'gear', 'gears', 'shaft',
    'sensor', 'spring', 'springs', 'belt', 'chain', 'pipe', 'tube', 'oil', 'air', 'fuel',
    'wheel', 'rod', 'bar', 'arm', 'pin', 'ring', 'seal', 'bearing', 'pump', 'filter', 'clutch',
    'pedal', 'fluid', 'line', 'hose', 'cover', 'plate', 'disc', 'rotor', 'drum', 'shoe',
    'cylinder', 'head', 'block', 'manifold', 'body', 'exhaust', 'intake', 'turbo', 'super',
    'sport', 'racing', 'team', 'grand', 'prix', 'circuit', 'park', 'ring', 'track', 'speedway',
    'model', 'type', 'series', 'class', 'edition', 'concept', 'hybrid', 'electric', 'ev',
    'gt', 'gti', 'gtr', 'rs', 'st', 'ss', 'v8', 'v10', 'v12', 'w12', '4x4', 'awd', 'rwd', 'fwd'
  ]),

  // ============================================================
  // GAME LOGIC
  // ============================================================
  buildEntries(q) {
    const entries = [];
    Object.keys(q.answers).forEach(points => {
      q.answers[points].forEach(raw => {
        const aliases = raw.split('|').map(a => a.trim());
        const display = aliases[0];
        const normDisplay = this.normalize(display);
        // Extract individual word/code tokens from display & aliases for conservative unique model matching
        const tokenSet = new Set();
        aliases.forEach(al => {
          al.split(/[\s\-\/]+/).forEach(tok => {
            const nt = this.normalize(tok);
            if (nt.length >= 3) tokenSet.add(nt);
          });
        });
        entries.push({
          display,
          normDisplay,
          aliases,
          norm: aliases.map(a => this.normalize(a)),
          tokens: [...tokenSet],
          points: parseInt(points, 10)
        });
      });
    });
    return entries;
  },

  clearSuggestionNote() {
    const note = document.getElementById('dc-suggest-note');
    if (note) {
      note.textContent = '';
      note.classList.remove('visible');
    }
    document.getElementById('dc-input-row')?.classList.remove('corrected');
  },

  // Direct exact match to canonical display OR any exact alias (or simple singular/plural) -> submits immediately
  findDirectMatch(rawInput) {
    const n = this.normalize(rawInput);
    if (!n) return null;
    return this.entries.find(en =>
      en.norm.some(a => a === n || a === n + 's' || a + 's' === n)
    ) || null;
  },

  // Conservative completion / light-typo repair -> rewrites input to canonical display & asks "Did you mean this?"
  // Strictly avoids acting like a hint:
  //   1. Exact shorthand/model alias (e.g. "812" -> "Ferrari 812", "Hamilton" -> "Lewis Hamilton")
  //   2. Unique distinctive non-brand model token matching EXACTLY ONE answer (never ambiguous, never brand names)
  //   3. Strict light typo (1 typo on 5-7 chars, max 2 typos on >=8 chars, error ratio <= 22%, unambiguous)
  findCompletionOrCorrection(rawInput) {
    const n = this.normalize(rawInput);
    if (!n) return null;

    // 1. Exact alias match (shorthand / model-only / surname)
    const aliasMatches = this.entries.filter(en => en.norm.includes(n));
    if (aliasMatches.length === 1) {
      return aliasMatches[0];
    }

    // 2. Conservative unique token match (e.g. user types "valkyrie", "812", "aventador" without brand)
    if (n.length >= 3 && !this.NON_COMPLETABLE_TOKENS.has(n)) {
      const hasDigit = /\d/.test(n);
      // Require >=5 chars for pure alphabetic tokens, or >=3 chars for alphanumeric model codes like "812", "f50", "mr2"
      if (hasDigit || n.length >= 5) {
        const tokenHits = this.entries.filter(en => en.tokens.includes(n));
        if (tokenHits.length === 1) {
          return tokenHits[0];
        }
      }
    }

    // 3. Strict light-typo correction (minimum 5 chars, "spíš ne než jo", never ambiguous!)
    if (n.length < 5) return null;

    let bestEntry = null;
    let bestDist = Infinity;
    let tie = false;

    for (const en of this.entries) {
      let entryMin = Infinity;
      for (const a of en.norm) {
        if (a.length < 5) continue;
        const maxLen = Math.max(n.length, a.length);
        const maxDist = maxLen >= 8 ? 2 : 1;
        if (Math.abs(n.length - a.length) > maxDist) continue;

        const d = this.editDistance(n, a);
        if (d > 0 && d <= maxDist && (d / maxLen) <= 0.22) {
          if (d < entryMin) entryMin = d;
        }
      }
      if (entryMin < bestDist) {
        bestDist = entryMin;
        bestEntry = en;
        tie = false;
      } else if (entryMin === bestDist && entryMin < Infinity) {
        tie = true;
      }
    }

    // If two answers are equally close, refuse to guess!
    return (!tie && bestEntry) ? bestEntry : null;
  },

  getDayIndex(dateObj = new Date()) {
    return Math.floor(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate()) / 86400000);
  },

  // Deterministic rolling daily selection from a fixed epoch (2026-01-01).
  // Guarantees ZERO overlap between consecutive days (a question can repeat at earliest every other day).
  // dayOffset = 0 is today's official Daily Drive; God Mode increments dayOffset to simulate fresh days!
  getQuestionsForDayOffset(dayOffset = 0) {
    const EPOCH_DAY = Math.floor(Date.UTC(2026, 0, 1) / 86400000);
    const targetDay = this.getDayIndex(new Date()) + dayOffset;
    const startDay = Math.min(EPOCH_DAY, targetDay);

    let prevIds = new Set();
    let picked = [];

    for (let d = startDay; d <= targetDay; d++) {
      const available = RARE_QUESTIONS.filter(q => !prevIds.has(q.id));
      const rng = this.createSeededRng(`carless-daily-drive-${d}`);
      picked = this.seededShuffle(available, rng).slice(0, this.QUESTIONS_PER_DAY);
      prevIds = new Set(picked.map(q => q.id));
    }

    return picked;
  },

  startDaily() {
    this.stopAllTimers();

    // Normal mode: allow only ONE Daily Drive per calendar day!
    if (!this.isGodModeOn() && this.hasPlayedToday()) {
      this.showLockedTodayRecap();
      return;
    }

    this.isGodRun = this.isGodModeOn();
    if (this.isGodRun) {
      // Every God Mode run advances to a fresh simulated day with 7 brand-new questions!
      this.godRunOffset += 1;
      this.questions = this.getQuestionsForDayOffset(this.godRunOffset);
    } else {
      this.questions = this.getQuestionsForDayOffset(0);
    }

    this.currentIndex = 0;
    this.score = 0;
    this.gearResults = [];
    this.roundHistory = [];
    this.goldUnlocked = false;

    this.applyGoldAppearance(false);
    this.renderRpmFrame(1000);
    this.renderSpeedFrame(0);
    document.getElementById('dd-odo-score').textContent = `0 / ${this.MAX_SCORE}`;

    // Show cockpit, hide recap
    document.getElementById('dc-cockpit').style.display = 'block';
    document.getElementById('dc-recap').style.display = 'none';

    this.renderQuestion();
  },

  showLockedTodayRecap() {
    const state = this.getSavedState();
    this.isGodRun = false;
    this.score = state.lastScore || 0;
    this.goldUnlocked = !!state.goldUnlocked;

    // Reconstruct today's 7-gear breakdown from saved state (or fallback to today's official questions)
    const todayQuestions = this.getQuestionsForDayOffset(0);
    const savedList = Array.isArray(state.todayRecap) ? state.todayRecap : [];

    this.roundHistory = todayQuestions.map((q, idx) => {
      const entries = this.buildEntries(q);
      const saved = savedList.find(s => s.questionId === q.id) || savedList[idx] || null;
      const hit = saved && saved.hitDisplay ? (entries.find(e => e.display === saved.hitDisplay) || null) : null;
      const pts = saved ? (saved.points || 0) : 0;
      this.gearResults[idx] = pts;
      return {
        gear: idx + 1,
        question: q,
        entries,
        hit,
        points: pts,
        timedOut: saved ? !!saved.timedOut : !hit
      };
    });

    const topSpeed = Math.round((this.score / this.MAX_SCORE) * this.MAX_SPEED);
    this.applyGoldAppearance(this.goldUnlocked);
    this.renderRpmFrame(this.goldUnlocked ? 9000 : 1000);
    this.renderSpeedFrame(topSpeed);
    this.setGear(this.QUESTIONS_PER_DAY, false);
    this.setRpmChip(this.goldUnlocked ? '👑 GOLD LOCKED' : 'DONE TODAY', this.goldUnlocked ? '#fde047' : '#94a3b8');
    document.getElementById('dd-odo-score').textContent = `${this.score} / ${this.MAX_SCORE}`;
    document.getElementById('dc-progress').textContent = `Completed (${this.QUESTIONS_PER_DAY}/${this.QUESTIONS_PER_DAY})`;
    document.getElementById('dc-score').textContent = `Score: ${this.score} / ${this.MAX_SCORE}`;
    document.getElementById('dc-date').textContent = this.getTodayKey();

    this.renderRecapView(false);
  },

  updateRecapReplayControls() {
    const playAgainBtn = document.getElementById('dc-play-again');
    const lockNotice = document.getElementById('dc-lock-notice');

    if (this.isGodModeOn()) {
      this.stopMidnightCountdown();
      if (lockNotice) lockNotice.style.display = 'none';
      if (playAgainBtn) {
        playAgainBtn.style.display = 'inline-block';
        playAgainBtn.textContent = '⚡ Drive New Day (God Mode)';
      }
    } else if (this.hasPlayedToday()) {
      if (playAgainBtn) playAgainBtn.style.display = 'none';
      if (lockNotice) lockNotice.style.display = 'flex';
      this.startMidnightCountdown();
    } else {
      // Edge case: played in God Mode first, then disabled God Mode before doing today's real daily run
      this.stopMidnightCountdown();
      if (lockNotice) lockNotice.style.display = 'none';
      if (playAgainBtn) {
        playAgainBtn.style.display = 'inline-block';
        playAgainBtn.textContent = '🏁 Play Today\'s Official Daily Drive';
      }
    }
  },

  renderQuestion() {
    if (this.currentIndex >= this.questions.length) {
      this.finish();
      return;
    }
    this.answered = false;
    this.current = this.questions[this.currentIndex];
    this.entries = this.buildEntries(this.current);

    const gearNum = this.currentIndex + 1;
    document.getElementById('dc-progress').textContent = `Gear ${gearNum}/${this.questions.length}`;
    document.getElementById('dc-score').textContent = `Score: ${this.score} / ${this.MAX_SCORE}`;
    document.getElementById('dc-date').textContent = this.isGodRun
      ? `⚡ God Day +${this.godRunOffset}`
      : this.getTodayKey();
    document.getElementById('dc-badge').textContent = this.current.type;
    document.getElementById('dc-prompt').textContent = this.current.prompt;

    // Shift gear & drop tachometer smoothly back to idle (keeps gold if unlocked!)
    this.setGear(gearNum, true);
    this.setRpmChip(this.goldUnlocked ? '👑 GOLD IDLE' : 'IDLE', '#94a3b8');
    this.animateGauges(1000, this.currentSpeed, 520);

    // God Mode: display the single rarest (100-pt Redline) answer
    if (typeof GodMode !== 'undefined') {
      const rarest = this.entries.find(e => e.points === 100);
      GodMode.setHint('Daily Drive', {
        label: '👑 Rarest Answer (100 pts)',
        answer: rarest ? rarest.display : '—'
      });
    }

    const input = document.getElementById('dc-input');
    input.value = '';
    input.disabled = false;
    document.getElementById('dc-submit').disabled = false;
    document.getElementById('dc-input-row').style.display = 'flex';

    const errToast = document.getElementById('dc-error-toast');
    errToast.textContent = '';
    errToast.classList.remove('visible', 'correction');
    this.clearSuggestionNote();

    document.getElementById('dc-round-result').style.display = 'none';
    document.getElementById('dc-next').style.display = 'none';

    // Reset timer visual classes & start 25s countdown
    document.getElementById('dc-timer-pill')?.classList.remove('warning', 'danger');
    document.getElementById('dc-timer-fill')?.classList.remove('warning', 'danger');
    this.startTimer();

    if (this.focusTimeout) clearTimeout(this.focusTimeout);
    this.focusTimeout = setTimeout(() => {
      this.focusTimeout = null;
      if (Router.currentScreen === 'screen-daily' && !this.answered) input.focus();
    }, 50);
  },

  submit() {
    if (this.answered) return;
    const input = document.getElementById('dc-input');
    const raw = input.value.trim();
    if (!raw) return;

    // 1. Canonical full name (or already-confirmed completion) -> accept immediately!
    const directHit = this.findDirectMatch(raw);
    if (directHit) {
      this.clearSuggestionNote();
      this.resolve(directHit, false);
      return;
    }

    // 2. Conservative completion (e.g. "812" -> "Ferrari 812") or strict light typo repair
    // Rewrites input to canonical name and shows small "Did you mean this?" ABOVE input; Enter confirms!
    const completed = this.findCompletionOrCorrection(raw);
    const toast = document.getElementById('dc-error-toast');
    const note = document.getElementById('dc-suggest-note');
    const shell = document.getElementById('dc-input-row');

    if (completed) {
      toast.textContent = '';
      toast.classList.remove('visible', 'correction');
      input.value = completed.display;
      shell?.classList.add('corrected');
      if (note) {
        note.textContent = 'Did you mean this? Press Enter to confirm.';
        note.classList.remove('visible');
        void note.offsetWidth;
        note.classList.add('visible');
      }
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      return;
    }

    this.clearSuggestionNote();
    toast.textContent = `❌ "${raw}" isn't accepted for this prompt — keep thinking, clock is ticking!`;
    toast.classList.remove('visible', 'correction');
    void toast.offsetWidth;
    toast.classList.add('visible');
    input.select();
  },

  resolve(hit, timedOut = false) {
    if (this.answered) return;
    this.answered = true;
    this.stopTimer();
    clearTimeout(this.blipTimeout);

    const input = document.getElementById('dc-input');
    input.disabled = true;
    document.getElementById('dc-submit').disabled = true;
    document.getElementById('dc-input-row').style.display = 'none';

    const errToast = document.getElementById('dc-error-toast');
    errToast.textContent = '';
    errToast.classList.remove('visible', 'correction');
    this.clearSuggestionNote();

    const pts = hit ? hit.points : 0;
    this.gearResults[this.currentIndex] = pts;
    this.roundHistory.push({
      gear: this.currentIndex + 1,
      question: this.current,
      entries: this.entries,
      hit,
      points: pts,
      timedOut
    });

    const rrCard = document.getElementById('dc-round-result');
    const rrTier = document.getElementById('rr-tier-pill');
    const rrAnswer = document.getElementById('rr-answer-text');
    const rrPts = document.getElementById('rr-points-val');

    let targetRpm = 650;
    let chipText = 'TIME OUT • +0';
    let chipColor = '#f43f5e';
    let justUnlockedGold = false;

    if (hit) {
      this.score += pts;
      const tier = RARE_TIERS[pts];
      targetRpm = tier.rpm;
      chipText = `+${pts} PTS • ${tier.name.toUpperCase()}`;
      chipColor = tier.color;

      if (pts === 100 && !this.goldUnlocked) {
        this.goldUnlocked = true;
        justUnlockedGold = true;
      }

      rrTier.textContent = pts === 100
        ? (justUnlockedGold ? '👑 REDLINE — GOLD UNLOCKED!' : '👑 REDLINE — GOLD')
        : tier.name.toUpperCase();
      rrTier.style.color = pts === 100 ? '#fde047' : tier.color;
      rrTier.style.borderColor = pts === 100 ? '#facc15' : tier.color;
      rrAnswer.textContent = hit.display;
      rrPts.style.color = pts === 100 ? '#fde047' : tier.color;
      rrCard.className = `round-result-card${pts === 100 ? ' rr-gold' : ''}`;
      if (typeof TurboMascot !== 'undefined') TurboMascot.onCorrect();
    } else {
      rrTier.textContent = timedOut ? '⏱️ TIME EXPIRED' : 'STALLED';
      rrTier.style.color = '#f43f5e';
      rrTier.style.borderColor = '#f43f5e';
      rrAnswer.textContent = 'No answer submitted in 25 seconds';
      rrPts.style.color = '#f43f5e';
      rrCard.className = 'round-result-card rr-miss';
      if (typeof TurboMascot !== 'undefined') TurboMascot.onWrong();
    }

    // Show ONLY current round points card (full answer list comes after Gear 7!)
    rrCard.style.display = 'flex';
    rrPts.textContent = '+0';

    // Animate points counter in sync with the constant-duration gauge rev!
    const targetSpeed = (this.score / this.MAX_SCORE) * this.MAX_SPEED;
    const ptsStart = performance.now();
    if (this.ptsRaf) cancelAnimationFrame(this.ptsRaf);
    const animPts = (now) => {
      const t = Math.min(1, (now - ptsStart) / this.REV_DURATION_MS);
      const eased = 1 - Math.pow(1 - t, 3);
      rrPts.textContent = `+${Math.round(pts * eased)}`;
      if (t < 1) {
        this.ptsRaf = requestAnimationFrame(animPts);
      } else {
        this.ptsRaf = null;
        rrPts.textContent = `+${pts}`;
      }
    };
    this.ptsRaf = requestAnimationFrame(animPts);

    // Constant-duration synchronized RPM + Speedometer rev!
    this.setRpmChip(chipText, chipColor);
    this.animateGauges(targetRpm, targetSpeed, this.REV_DURATION_MS, () => {
      if (justUnlockedGold) {
        this.applyGoldAppearance(true);
        this.setRpmChip('👑 +100 • GOLD!', '#fde047');
      }
    });

    // If gold was already unlocked earlier, keep gold styling active; if unlocked right now, trigger golden flare mid-rev
    if (justUnlockedGold) {
      if (this.goldTimeout) clearTimeout(this.goldTimeout);
      this.goldTimeout = setTimeout(() => {
        this.goldTimeout = null;
        this.applyGoldAppearance(true);
        if (typeof SoundFX !== 'undefined') SoundFX.playGoldUnlock();
      }, Math.round(this.REV_DURATION_MS * 0.65));
    }

    document.getElementById('dd-odo-score').textContent = `${this.score} / ${this.MAX_SCORE}`;
    document.getElementById('dc-score').textContent = `Score: ${this.score} / ${this.MAX_SCORE}`;
    this.renderShiftLights(this.currentIndex);

    const nextBtn = document.getElementById('dc-next');
    nextBtn.textContent = this.currentIndex + 1 >= this.questions.length
      ? this.t('daily_finish_btn', {}, '🏁 Cross Finish Line & See All Answers →')
      : this.t('daily_shift_btn', { n: this.currentIndex + 2 }, `Shift to Gear ${this.currentIndex + 2} →`);
    nextBtn.style.display = 'block';
    requestAnimationFrame(() => nextBtn.focus());
  },

  nextQuestion() {
    if (!this.answered) return;
    this.answered = false;
    if (this.goldTimeout) { clearTimeout(this.goldTimeout); this.goldTimeout = null; }
    if (this.ptsRaf) { cancelAnimationFrame(this.ptsRaf); this.ptsRaf = null; }
    if (typeof SoundFX !== 'undefined') SoundFX.playGearShift();
    this.currentIndex += 1;
    this.renderQuestion();
  },

  getRank(score) {
    if (score >= 550) return 'Redline Legend 🏁';
    if (score >= 400) return 'Track Ace 🏎️';
    if (score >= 250) return 'Sport Driver 🔥';
    if (score >= 120) return 'Street Cruiser 🛣️';
    return 'Sunday Driver 🚗';
  },

  finish() {
    this.stopTimer();
    if (typeof GodMode !== 'undefined') GodMode.clearHint();

    let isNewRecord = false;
    if (!this.isGodRun) {
      this.saveResult(this.score, this.MAX_SCORE);
      isNewRecord = ScoreManager.setHighScore('daily', this.score);
    }

    this.renderRecapView(isNewRecord);
  },

  renderRecapView(isNewRecord = false) {
    const topSpeed = Math.round((this.score / this.MAX_SCORE) * this.MAX_SPEED);

    // Hide active cockpit and reveal full 7-gear answer recap!
    document.getElementById('dc-cockpit').style.display = 'none';
    const recap = document.getElementById('dc-recap');
    recap.style.display = 'block';

    document.getElementById('recap-score').textContent = `${this.score} / ${this.MAX_SCORE}`;
    document.getElementById('recap-speed').textContent = `${topSpeed} km/h`;
    document.getElementById('recap-rank').textContent = this.getRank(this.score);
    document.getElementById('recap-record-pill').style.display = isNewRecord ? 'inline-block' : 'none';
    document.getElementById('recap-gold-pill').style.display = this.goldUnlocked ? 'inline-block' : 'none';

    this.updateRecapReplayControls();

    const tiers = [10, 30, 60, 85, 100];
    const listEl = document.getElementById('dc-recap-list');
    listEl.innerHTML = this.roundHistory.map((item, idx) => {
      const tierInfo = item.hit ? RARE_TIERS[item.points] : null;
      const statusHtml = item.hit
        ? `<span class="recap-gear-pts" style="color:${item.points === 100 ? '#fde047' : tierInfo.color}">${item.hit.display} (+${item.points} pts · ${tierInfo.name})</span>`
        : `<span class="recap-gear-pts miss">⏱️ Time Out (+0 pts)</span>`;

      const tiersHtml = tiers.map(p => {
        const list = item.entries.filter(e => e.points === p);
        if (!list.length) return '';
        const t = RARE_TIERS[p];
        const labelColor = p === 100 ? '#fde047' : t.color;
        return `<div class="dive-tier-row">
          <span class="dive-tier-label" style="color:${labelColor};border-color:${labelColor}">${p === 100 ? '👑 ' : ''}${t.name} • ${p}</span>
          ${list.map(e => `<span class="dive-chip${item.hit && item.hit === e ? ' picked' : ''}" data-norm="${e.norm.join(' ')}" data-display="${e.display.replace(/"/g, '&quot;')}">${e.display}</span>`).join('')}
        </div>`;
      }).join('');

      return `
        <div class="recap-gear-card${item.points === 100 ? ' recap-gear-gold' : ''}" data-gear-idx="${idx}">
          <button type="button" class="recap-gear-toggle" aria-expanded="false">
            <div class="recap-gear-head">
              <div class="recap-gear-title">
                <span class="recap-gear-num">GEAR ${item.gear}</span>
                <span class="recap-gear-type">${item.question.type}</span>
              </div>
              <div class="recap-gear-right">
                ${statusHtml}
                <span class="recap-chevron">▾</span>
              </div>
            </div>
            <p class="recap-gear-prompt">${item.question.prompt}</p>
          </button>

          <div class="recap-gear-body">
            <div class="recap-search-box">
              <input type="text" class="recap-search-input" placeholder="🔍 Check if an answer is valid for Gear ${item.gear}..." autocomplete="off" spellcheck="false">
              <div class="recap-search-status"></div>
            </div>
            <div class="recap-tiers">${tiersHtml}</div>
          </div>
        </div>
      `;
    }).join('');

    // Accordion behavior: at most 1 gear expanded at a time
    const cards = listEl.querySelectorAll('.recap-gear-card');
    cards.forEach((card, idx) => {
      const toggleBtn = card.querySelector('.recap-gear-toggle');
      const searchInput = card.querySelector('.recap-search-input');
      const statusEl = card.querySelector('.recap-search-status');
      const chips = card.querySelectorAll('.dive-chip');
      const item = this.roundHistory[idx];

      toggleBtn.addEventListener('click', () => {
        const willOpen = !card.classList.contains('open');
        cards.forEach(c => {
          c.classList.remove('open');
          c.querySelector('.recap-gear-toggle')?.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          card.classList.add('open');
          toggleBtn.setAttribute('aria-expanded', 'true');
        }
      });

      // Live validity search bar for this gear's answer pool
      searchInput.addEventListener('input', () => {
        const raw = searchInput.value.trim();
        const q = this.normalize(raw);

        if (!q) {
          statusEl.textContent = '';
          statusEl.className = 'recap-search-status';
          chips.forEach(ch => ch.classList.remove('search-match', 'search-dim'));
          return;
        }

        const exactMatch = item.entries.find(e => e.norm.includes(q));
        const partialMatches = item.entries.filter(e => e.norm.some(a => a.includes(q)));

        chips.forEach(ch => {
          const norms = (ch.dataset.norm || '').split(' ');
          const isHit = norms.some(a => a.includes(q));
          ch.classList.toggle('search-match', isHit);
          ch.classList.toggle('search-dim', !isHit);
        });

        if (exactMatch) {
          const t = RARE_TIERS[exactMatch.points];
          statusEl.innerHTML = `✅ Valid answer: <strong>${exactMatch.display}</strong> — <span style="color:${exactMatch.points === 100 ? '#fde047' : t.color}">${t.name} (+${exactMatch.points} pts)</span>`;
          statusEl.className = 'recap-search-status valid';
        } else if (partialMatches.length > 0) {
          statusEl.textContent = `🔎 ${partialMatches.length} matching valid ${partialMatches.length === 1 ? 'answer' : 'answers'} highlighted below`;
          statusEl.className = 'recap-search-status partial';
        } else {
          statusEl.textContent = `❌ "${raw}" is not in the valid answers list for this gear.`;
          statusEl.className = 'recap-search-status invalid';
        }
      });
    });
  }
};
