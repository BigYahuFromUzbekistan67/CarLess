// LapLess - Lap Time Comparison Game
// Smooth PriceLess-style card glide & lap-time count-up animations + circuit rotation

const LapLess = {
  category: 'all',
  leftCar: null,
  rightCar: null,
  currentTrack: '',
  usedIds: [],
  roundsOnTrack: 0,
  score: 0,
  streak: 0,
  isBusy: false,
  isNewRecord: false,
  timers: [],
  lapRaf: null,
  runId: 0,

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.querySelectorAll('#screen-lapless-setup .difficulty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.category = btn.dataset.category || 'all';
        Router.show('screen-lapless');
      });
    });

    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-lapless') {
        this.startGame();
      } else {
        this.cancelPending();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.cancelPending();
    });

    document.addEventListener('languageChange', () => {
      if (Router.currentScreen === 'screen-lapless') {
        this.updateHud();
      }
    });

    // Keyboard shortcuts: Left/Up = left car, Right/Down = right car
    window.addEventListener('keydown', (e) => {
      if (Router.currentScreen !== 'screen-lapless' || this.isBusy || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.pickCar('left');
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.pickCar('right');
      }
    });
  },

  updateHud() {
    const scoreEl = document.getElementById('ll-score');
    const streakEl = document.getElementById('ll-streak');
    const bestEl = document.getElementById('ll-highscore');
    if (scoreEl) scoreEl.textContent = this.t('pl_score', { n: this.score }, `Score: ${this.score}`);
    if (streakEl) streakEl.textContent = this.t('pl_streak', { n: this.streak }, `Streak: ${this.streak}`);
    if (bestEl) bestEl.textContent = this.t('pl_best', { n: ScoreManager.getHighScore('lapless') }, `Best: ${ScoreManager.getHighScore('lapless')}`);
  },

  cancelPending() {
    this.runId++;
    this.timers.forEach(id => clearTimeout(id));
    this.timers = [];
    if (this.lapRaf) {
      cancelAnimationFrame(this.lapRaf);
      this.lapRaf = null;
    }
    const leftCard = document.getElementById('ll-card-left');
    const rightCard = document.getElementById('ll-card-right');
    if (leftCard) {
      leftCard.style.transition = '';
      leftCard.style.transform = '';
      leftCard.style.opacity = '';
    }
    if (rightCard) {
      rightCard.style.transition = '';
      rightCard.style.transform = '';
      rightCard.style.opacity = '';
    }
  },

  scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter(t => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
    return id;
  },

  getPool() {
    if (this.category === 'all') return LAPS_DB;
    return LAPS_DB.filter(item => item.category === this.category);
  },

  async preloadDecodedImage(entry) {
    if (!entry || !entry.localImage) return null;
    const url = await WikimediaAPI.verifyImageLoad(entry.localImage);
    if (!url) return null;
    const img = new Image();
    img.className = 'car-thumb';
    img.alt = `${entry.make} ${entry.model}`;
    img.src = url;
    try { await img.decode(); } catch (_) {}
    return img;
  },

  formatSeconds(sec) {
    const mins = Math.floor(sec / 60);
    const rem = (sec % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${rem}`;
  },

  startGame() {
    this.cancelPending();
    this.usedIds = [];
    this.roundsOnTrack = 0;
    this.score = 0;
    this.streak = 0;
    this.isBusy = false;
    this.isNewRecord = false;
    this.setupInitialMatchup();
  },

  getValidTracks(excludeTrack = null) {
    const pool = this.getPool();
    const byTrack = {};
    pool.forEach(item => {
      if (!byTrack[item.track]) byTrack[item.track] = [];
      byTrack[item.track].push(item);
    });
    const allValid = Object.keys(byTrack).filter(t => byTrack[t].length >= 2);
    const filtered = excludeTrack ? allValid.filter(t => t !== excludeTrack) : allValid;
    return { byTrack, tracks: filtered.length > 0 ? filtered : allValid };
  },

  pickPairOnTrack(track, byTrack) {
    const list = shuffle(byTrack[track]);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (list[i].timeSec !== list[j].timeSec) {
          return { track, left: list[i], right: list[j] };
        }
      }
    }
    return { track, left: list[0], right: list[1] };
  },

  pickInitialPair(excludeTrack = null) {
    const { byTrack, tracks } = this.getValidTracks(excludeTrack);
    if (tracks.length === 0) return null;
    const track = tracks[Math.floor(Math.random() * tracks.length)];
    return this.pickPairOnTrack(track, byTrack);
  },

  // Pick next challenger on the SAME track, or signal a circuit switch when track pool is exhausted (or after 4 rounds)
  pickNextChallenger() {
    const unusedOnTrack = this.getPool().filter(c =>
      c.track === this.currentTrack &&
      !this.usedIds.includes(c.id) &&
      c.timeSec !== this.rightCar.timeSec
    );

    const { tracks: otherTracks } = this.getValidTracks(this.currentTrack);
    const hasOtherTrack = otherTracks.some(t => t !== this.currentTrack);

    // Rotate circuits smoothly after 4 rounds on one track OR once all cars on current track have been played
    if (hasOtherTrack && (unusedOnTrack.length === 0 || this.roundsOnTrack >= 4)) {
      const nextPair = this.pickInitialPair(this.currentTrack);
      if (nextPair) return { switchTrack: true, pair: nextPair };
    }

    if (unusedOnTrack.length > 0) {
      return { switchTrack: false, car: unusedOnTrack[Math.floor(Math.random() * unusedOnTrack.length)] };
    }

    const fallback = this.getPool().filter(c =>
      c.track === this.currentTrack &&
      c.id !== this.rightCar.id &&
      c.timeSec !== this.rightCar.timeSec
    );
    if (fallback.length > 0) {
      this.usedIds = [this.rightCar.id];
      return { switchTrack: false, car: fallback[Math.floor(Math.random() * fallback.length)] };
    }
    return null;
  },

  renderTrackInfo() {
    const badgeEl = document.getElementById('ll-track-badge');
    const metaEl = document.getElementById('ll-track-meta');
    const imgEl = document.getElementById('ll-track-img');
    const info = (typeof TRACKS_INFO !== 'undefined' && TRACKS_INFO[this.currentTrack]) || null;

    if (badgeEl) badgeEl.textContent = `🏁 ${this.currentTrack}`;
    if (metaEl) {
      metaEl.textContent = info ? `${info.length} • ${info.turns} • ${info.country}` : '';
    }
    if (imgEl && info && info.localImage) {
      imgEl.onerror = () => { imgEl.style.display = 'none'; };
      imgEl.src = info.localImage;
      imgEl.alt = this.currentTrack;
      imgEl.style.display = 'block';
    } else if (imgEl) {
      imgEl.style.display = 'none';
    }
  },

  async setupInitialMatchup() {
    const run = this.runId;
    const pair = this.pickInitialPair();
    if (!pair) return;

    this.currentTrack = pair.track;
    this.roundsOnTrack = 1;
    this.leftCar = pair.left;
    this.rightCar = pair.right;
    this.usedIds = [pair.left.id, pair.right.id];

    const [leftImg, rightImg] = await Promise.all([
      this.preloadDecodedImage(this.leftCar),
      this.preloadDecodedImage(this.rightCar)
    ]);

    if (run !== this.runId) return;
    this.renderTrackInfo();
    this.renderGameSync(leftImg, rightImg);
  },

  renderGameSync(leftImgEl, rightImgEl) {
    this.updateHud();

    this.renderCardSync('left', this.leftCar, true, leftImgEl);
    this.renderCardSync('right', this.rightCar, false, rightImgEl);

    const btnLeft = document.getElementById('ll-pick-left');
    const btnRight = document.getElementById('ll-pick-right');
    btnLeft.disabled = false;
    btnRight.disabled = false;
    btnLeft.onclick = () => this.pickCar('left');
    btnRight.onclick = () => this.pickCar('right');

    const fb = document.getElementById('ll-feedback');
    fb.textContent = '';
    fb.className = 'feedback';
    this.isBusy = false;

    if (typeof GodMode !== 'undefined' && this.leftCar && this.rightCar) {
      const leftWins = this.leftCar.timeSec <= this.rightCar.timeSec;
      const winner = leftWins ? this.leftCar : this.rightCar;
      GodMode.setHint('LapLess', {
        label: 'Faster Lap',
        answer: `${winner.make} ${winner.model} (${winner.timeStr})`,
        detail: `Left: ${this.leftCar.timeStr} · Right: ${this.rightCar.timeStr}`,
        highlightSelector: leftWins ? '#ll-pick-left' : '#ll-pick-right'
      });
    }
  },

  renderCardSync(side, entry, showTime, imgEl) {
    const card = document.getElementById(`ll-card-${side}`);
    const imgContainer = card.querySelector('.car-img-container');
    const nameEl = card.querySelector('.car-name');
    const yearEl = card.querySelector('.car-year');
    const timeEl = card.querySelector('.car-price');

    nameEl.textContent = `${entry.make} ${entry.model}`;
    yearEl.textContent = `${entry.year} • ${entry.category.toUpperCase()}`;

    if (showTime) {
      timeEl.textContent = `⏱️ ${entry.timeStr}`;
      timeEl.style.display = 'block';
    } else {
      timeEl.textContent = '';
      timeEl.style.display = 'none';
    }

    imgContainer.innerHTML = '';
    if (imgEl) {
      imgContainer.appendChild(imgEl);
    } else {
      imgContainer.innerHTML = `<div class="no-image"><span>🏎️</span></div>`;
    }
  },

  animateLapTime(side, targetSec, finalStr, duration = 900) {
    const run = this.runId;
    return new Promise((resolve) => {
      const card = document.getElementById(`ll-card-${side}`);
      const timeEl = card.querySelector('.car-price');
      timeEl.style.display = 'block';

      const startTime = performance.now();
      const step = (now) => {
        if (run !== this.runId) {
          this.lapRaf = null;
          resolve();
          return;
        }
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = targetSec * eased;
        timeEl.textContent = `⏱️ ${this.formatSeconds(current)}`;

        if (t < 1) {
          this.lapRaf = requestAnimationFrame(step);
        } else {
          this.lapRaf = null;
          timeEl.textContent = `⏱️ ${finalStr}`;
          resolve();
        }
      };
      this.lapRaf = requestAnimationFrame(step);
    });
  },

  async pickCar(side) {
    if (this.isBusy) return;
    this.isBusy = true;
    const run = this.runId;

    const picked = side === 'left' ? this.leftCar : this.rightCar;
    const other = side === 'left' ? this.rightCar : this.leftCar;
    const isCorrect = picked.timeSec <= other.timeSec;
    const fb = document.getElementById('ll-feedback');

    document.getElementById('ll-pick-left').disabled = true;
    document.getElementById('ll-pick-right').disabled = true;

    const nextPlan = isCorrect ? this.pickNextChallenger() : null;
    const preloadPromise = !nextPlan
      ? Promise.resolve(null)
      : nextPlan.switchTrack
        ? Promise.all([
            this.preloadDecodedImage(nextPlan.pair.left),
            this.preloadDecodedImage(nextPlan.pair.right)
          ])
        : this.preloadDecodedImage(nextPlan.car);

    await this.animateLapTime('right', this.rightCar.timeSec, this.rightCar.timeStr, 900);
    if (run !== this.runId) return;

    if (isCorrect) {
      this.score += 1;
      this.streak += 1;
      const isTie = picked.timeSec === other.timeSec;
      fb.textContent = isTie
        ? `✅ Tie! Both cars lapped ${picked.timeStr}!`
        : this.t(
            'll_faster',
            { winner: `${picked.make} ${picked.model}`, time: picked.timeStr, loser: `${other.make} ${other.model}`, otherTime: other.timeStr },
            `✅ Faster! ${picked.make} ${picked.model} (${picked.timeStr}) beats ${other.make} ${other.model} (${other.timeStr})!`
          );
      fb.className = 'feedback correct';

      ScoreManager.setHighScore(`lapless_${this.category}`, this.score);
      if (ScoreManager.setHighScore('lapless', this.score)) {
        this.isNewRecord = true;
      }
      this.updateHud();

      if (!nextPlan) {
        this.scheduleTimer(() => {
          showResultScreen({
            gameId: 'lapless',
            gameName: 'LapLess',
            score: this.score,
            maxScore: 0,
            isNewRecord: this.isNewRecord,
            message: `Incredible streak of ${this.streak} on ${this.currentTrack}!`,
            onPlayAgain: () => Router.show('screen-lapless-setup')
          });
        }, 1200);
        return;
      }

      const preloaded = await preloadPromise;
      if (run !== this.runId) return;

      if (nextPlan.switchTrack) {
        // Smooth fade switch to a new circuit!
        const [newLeftImg, newRightImg] = preloaded;
        this.scheduleTimer(() => {
          const leftCard = document.getElementById('ll-card-left');
          const rightCard = document.getElementById('ll-card-right');
          leftCard.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
          rightCard.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
          leftCard.style.opacity = '0';
          rightCard.style.opacity = '0';
          leftCard.style.transform = 'scale(0.96)';
          rightCard.style.transform = 'scale(0.96)';

          this.scheduleTimer(() => {
            this.currentTrack = nextPlan.pair.track;
            this.roundsOnTrack = 1;
            this.leftCar = nextPlan.pair.left;
            this.rightCar = nextPlan.pair.right;
            this.usedIds = [nextPlan.pair.left.id, nextPlan.pair.right.id];

            this.renderTrackInfo();
            this.renderGameSync(newLeftImg, newRightImg);

            void leftCard.offsetWidth;
            leftCard.style.opacity = '1';
            rightCard.style.opacity = '1';
            leftCard.style.transform = 'scale(1)';
            rightCard.style.transform = 'scale(1)';

            this.scheduleTimer(() => {
              leftCard.style.transition = '';
              rightCard.style.transition = '';
              leftCard.style.transform = '';
              rightCard.style.transform = '';
            }, 380);
          }, 360);
        }, 1000);
        return;
      }

      const upcomingCar = nextPlan.car;
      const upcomingImg = preloaded;

      this.scheduleTimer(() => {
        const leftCard = document.getElementById('ll-card-left');
        const rightCard = document.getElementById('ll-card-right');
        const existingRightImg = rightCard.querySelector('.car-img-container img');

        const leftRect = leftCard.getBoundingClientRect();
        const rightRect = rightCard.getBoundingClientRect();
        const isVertical = Math.abs(rightRect.left - leftRect.left) < 12 && rightRect.top > leftRect.top;
        const deltaX = isVertical ? 0 : Math.round(rightRect.left - leftRect.left);
        const deltaY = isVertical ? Math.round(rightRect.top - leftRect.top) : 0;

        leftCard.style.transition = 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.45s ease';
        leftCard.style.transform = isVertical ? 'translate3d(0, -60px, 0)' : 'translate3d(-90px, 0, 0)';
        leftCard.style.opacity = '0';

        this.scheduleTimer(() => {
          this.leftCar = this.rightCar;
          this.rightCar = upcomingCar;
          this.usedIds.push(upcomingCar.id);
          this.roundsOnTrack += 1;

          leftCard.style.transition = 'none';
          rightCard.style.transition = 'none';
          leftCard.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
          leftCard.style.opacity = '1';
          rightCard.style.transform = isVertical ? 'translate3d(0, 80px, 0)' : 'translate3d(120px, 0, 0)';
          rightCard.style.opacity = '0';

          this.renderGameSync(existingRightImg, upcomingImg);

          void leftCard.offsetWidth;

          leftCard.style.transition = 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)';
          rightCard.style.transition = 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s ease';
          leftCard.style.transform = 'translate3d(0, 0, 0)';
          rightCard.style.transform = 'translate3d(0, 0, 0)';
          rightCard.style.opacity = '1';

          this.scheduleTimer(() => {
            leftCard.style.transition = '';
            rightCard.style.transition = '';
          }, 720);
        }, 560);
      }, 1000);
    } else {
      fb.textContent = this.t(
        'll_slower',
        { winner: `${other.make} ${other.model}`, time: other.timeStr, loser: `${picked.make} ${picked.model}`, otherTime: picked.timeStr },
        `❌ Slower! ${other.make} ${other.model} (${other.timeStr}) was faster than ${picked.make} ${picked.model} (${picked.timeStr}).`
      );
      fb.className = 'feedback wrong';

      ScoreManager.setHighScore(`lapless_${this.category}`, this.score);
      if (ScoreManager.setHighScore('lapless', this.score)) {
        this.isNewRecord = true;
      }
      this.scheduleTimer(() => {
        showResultScreen({
          gameId: 'lapless',
          gameName: 'LapLess',
          score: this.score,
          maxScore: 0,
          isNewRecord: this.isNewRecord,
          message: `Streak: ${this.streak} on ${this.currentTrack} • Category: ${this.category.toUpperCase()}`,
          onPlayAgain: () => Router.show('screen-lapless-setup')
        });
      }, 2000);
    }
  }
};
