// LapLess - Lap Time Comparison Game
// Smooth PriceLess-style card glide & lap-time count-up animations + local car & track photos

const LapLess = {
  category: 'all',
  leftCar: null,
  rightCar: null,
  currentTrack: '',
  usedIds: [],
  score: 0,
  streak: 0,
  isBusy: false,
  isNewRecord: false,
  timers: [],
  lapRaf: null,
  runId: 0,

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
    this.score = 0;
    this.streak = 0;
    this.isBusy = false;
    this.isNewRecord = false;
    this.setupInitialMatchup();
  },

  pickInitialPair() {
    const pool = this.getPool();
    const byTrack = {};
    pool.forEach(item => {
      if (!byTrack[item.track]) byTrack[item.track] = [];
      byTrack[item.track].push(item);
    });
    const validTracks = Object.keys(byTrack).filter(t => byTrack[t].length >= 2);
    if (validTracks.length === 0) return null;

    const track = validTracks[Math.floor(Math.random() * validTracks.length)];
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

  // Pick next challenger on the SAME track (so rightCar smoothly slides into left slot like PriceLess!)
  pickNextOnCurrentTrack() {
    const pool = this.getPool().filter(c =>
      c.track === this.currentTrack &&
      !this.usedIds.includes(c.id) &&
      c.timeSec !== this.rightCar.timeSec
    );
    if (pool.length > 0) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    // Reset used list for current track (keep current rightCar)
    const fallback = this.getPool().filter(c =>
      c.track === this.currentTrack &&
      c.id !== this.rightCar.id &&
      c.timeSec !== this.rightCar.timeSec
    );
    if (fallback.length > 0) {
      this.usedIds = [this.rightCar.id];
      return fallback[Math.floor(Math.random() * fallback.length)];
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
    document.getElementById('ll-score').textContent = `Score: ${this.score}`;
    document.getElementById('ll-streak').textContent = `Streak: ${this.streak}`;
    document.getElementById('ll-highscore').textContent = `Best: ${ScoreManager.getHighScore('lapless')}`;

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

    // Preload next car image in parallel with lap-time count-up animation (exact same 60fps technique as PriceLess)
    const upcomingCar = isCorrect ? this.pickNextOnCurrentTrack() : null;
    const upcomingImgPromise = upcomingCar ? this.preloadDecodedImage(upcomingCar) : Promise.resolve(null);

    await this.animateLapTime('right', this.rightCar.timeSec, this.rightCar.timeStr, 900);
    if (run !== this.runId) return;

    if (isCorrect) {
      this.score += 1;
      this.streak += 1;
      fb.textContent = `✅ Faster! ${picked.make} ${picked.model} (${picked.timeStr}) beats ${other.make} ${other.model} (${other.timeStr})!`;
      fb.className = 'feedback correct';

      if (ScoreManager.setHighScore('lapless', this.score)) {
        this.isNewRecord = true;
      }
      document.getElementById('ll-score').textContent = `Score: ${this.score}`;
      document.getElementById('ll-streak').textContent = `Streak: ${this.streak}`;
      document.getElementById('ll-highscore').textContent = `Best: ${ScoreManager.getHighScore('lapless')}`;

      if (!upcomingCar) {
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

      const upcomingImg = await upcomingImgPromise;
      if (run !== this.runId) return;

      this.scheduleTimer(() => {
        const leftCard = document.getElementById('ll-card-left');
        const rightCard = document.getElementById('ll-card-right');
        const existingRightImg = rightCard.querySelector('.car-img-container img');

        const leftRect = leftCard.getBoundingClientRect();
        const rightRect = rightCard.getBoundingClientRect();
        const deltaX = Math.round(rightRect.left - leftRect.left);

        // Phase 1: Slide old left card out to the left
        leftCard.style.transition = 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.45s ease';
        leftCard.style.transform = 'translate3d(-90px, 0, 0)';
        leftCard.style.opacity = '0';

        this.scheduleTimer(() => {
          this.leftCar = this.rightCar;
          this.rightCar = upcomingCar;
          this.usedIds.push(upcomingCar.id);

          // Snap both cards before paint
          leftCard.style.transition = 'none';
          rightCard.style.transition = 'none';
          leftCard.style.transform = `translate3d(${deltaX}px, 0, 0)`;
          leftCard.style.opacity = '1';
          rightCard.style.transform = 'translate3d(120px, 0, 0)';
          rightCard.style.opacity = '0';

          this.renderGameSync(existingRightImg, upcomingImg);

          void leftCard.offsetWidth;

          // Phase 2: Glide right card into left slot and new challenger in from right
          leftCard.style.transition = 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)';
          rightCard.style.transition = 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s ease';
          leftCard.style.transform = 'translate3d(0, 0, 0)';
          rightCard.style.transform = 'translate3d(0, 0, 0)';
          rightCard.style.opacity = '1';

          this.scheduleTimer(() => {
            leftCard.style.transition = '';
            rightCard.style.transition = '';
          }, 820);
        }, 560);
      }, 1050);
    } else {
      fb.textContent = `❌ Slower! ${other.make} ${other.model} (${other.timeStr}) was faster than ${picked.make} ${picked.model} (${picked.timeStr}).`;
      fb.className = 'feedback wrong';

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
