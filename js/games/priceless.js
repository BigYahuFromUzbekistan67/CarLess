// PriceLess - Car Price Comparison Game (Zero-lag preloaded transitions)

const PriceLess = {
  leftCar: null,
  rightCar: null,
  usedCarIds: [],
  score: 0,
  streak: 0,
  isBusy: false,
  isNewRecord: false,
  timerGroup: createTimerGroup(),
  priceRaf: null,
  runId: 0,

  formatPrice(usd) {
    if (typeof CurrencyManager !== 'undefined') return CurrencyManager.format(usd);
    return `$${Number(usd).toLocaleString()}`;
  },

  t(key, vars, fallback) {
    if (typeof I18n !== 'undefined') return I18n.t(key, vars);
    return fallback;
  },

  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-priceless') {
        this.startGame();
      } else {
        this.cancelPending();
      }
    });

    document.addEventListener('gameEnd', () => {
      this.cancelPending();
    });

    document.querySelectorAll('#pl-currency-switcher .currency-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (typeof CurrencyManager !== 'undefined') {
          CurrencyManager.setCurrency(btn.dataset.currency);
        }
      });
    });

    document.addEventListener('currencyChange', () => {
      this.syncCurrencyButtons();
      this.refreshDisplayedPrices();
    });

    document.addEventListener('languageChange', () => {
      this.updateHud();
    });

    // Keyboard shortcuts: Left/Up = left card, Right/Down = right card
    window.addEventListener('keydown', (e) => {
      if (Router.currentScreen !== 'screen-priceless' || this.isBusy || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.pickCar('left');
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.pickCar('right');
      }
    });

    this.syncCurrencyButtons();
  },

  syncCurrencyButtons() {
    const active = typeof CurrencyManager !== 'undefined' ? CurrencyManager.current : 'USD';
    document.querySelectorAll('#pl-currency-switcher .currency-btn').forEach(btn => {
      const isMatch = btn.dataset.currency === active;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });
  },

  refreshDisplayedPrices() {
    if (this.leftCar) {
      const leftPriceEl = document.querySelector('#pl-card-left .car-price');
      if (leftPriceEl && leftPriceEl.style.display !== 'none') {
        leftPriceEl.textContent = this.formatPrice(this.leftCar.price);
      }
    }
    if (this.rightCar && !this.priceRaf) {
      const rightPriceEl = document.querySelector('#pl-card-right .car-price');
      if (rightPriceEl && rightPriceEl.style.display !== 'none') {
        rightPriceEl.textContent = this.formatPrice(this.rightCar.price);
      }
    }
    this.updateGodModeHint();
  },

  updateHud() {
    const scoreEl = document.getElementById('pl-score');
    const streakEl = document.getElementById('pl-streak');
    const bestEl = document.getElementById('pl-highscore');
    if (scoreEl) scoreEl.textContent = this.t('pl_score', { n: this.score }, `Score: ${this.score}`);
    if (streakEl) streakEl.textContent = this.t('pl_streak', { n: this.streak }, `Streak: ${this.streak}`);
    if (bestEl) bestEl.textContent = this.t('pl_best', { n: ScoreManager.getHighScore('priceless') }, `Best: ${ScoreManager.getHighScore('priceless')}`);
  },

  updateGodModeHint() {
    if (typeof GodMode !== 'undefined' && this.leftCar && this.rightCar) {
      const leftWins = this.leftCar.price >= this.rightCar.price;
      const winner = leftWins ? this.leftCar : this.rightCar;
      GodMode.setHint('PriceLess', {
        label: 'More Expensive',
        answer: `${winner.make} ${winner.model} (${this.formatPrice(winner.price)})`,
        detail: `Left: ${this.formatPrice(this.leftCar.price)} · Right: ${this.formatPrice(this.rightCar.price)}`,
        highlightSelector: leftWins ? '#pl-pick-left' : '#pl-pick-right'
      });
    }
  },

  cancelPending() {
    this.runId++;
    this.timerGroup.clearAll();
    if (this.priceRaf) {
      cancelAnimationFrame(this.priceRaf);
      this.priceRaf = null;
    }
    const leftCard = document.getElementById('pl-card-left');
    const rightCard = document.getElementById('pl-card-right');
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
    return this.timerGroup.set(fn, ms);
  },

  startGame() {
    this.cancelPending();
    this.usedCarIds = [];
    this.score = 0;
    this.streak = 0;
    this.isBusy = false;
    this.isNewRecord = false;
    this.setupInitialCars();
  },

  async preloadDecodedImage(car) {
    const url = await WikimediaAPI.getCarImage(car);
    if (!url) return null;
    const img = new Image();
    img.className = 'car-thumb';
    img.alt = `${car.make} ${car.model}`;
    img.src = url;
    try {
      await img.decode();
    } catch (_) {
      // fallback if decode rejects
    }
    return img;
  },

  async setupInitialCars() {
    const run = this.runId;
    const car1 = getRandomCar();
    const diffPool = CARS_DB.filter(c => c.id !== car1.id && c.price !== car1.price);
    const car2 = diffPool.length > 0
      ? diffPool[Math.floor(Math.random() * diffPool.length)]
      : getRandomCars(2)[1];
    this.leftCar = car1;
    this.rightCar = car2;
    this.usedCarIds = [car1.id, car2.id];

    const [leftImg, rightImg] = await Promise.all([
      this.preloadDecodedImage(this.leftCar),
      this.preloadDecodedImage(this.rightCar)
    ]);

    if (run !== this.runId) return;
    this.renderGameSync(leftImg, rightImg);
  },

  renderGameSync(leftImgEl, rightImgEl) {
    this.syncCurrencyButtons();
    this.updateHud();

    this.renderCarCardSync('left', this.leftCar, true, leftImgEl);
    this.renderCarCardSync('right', this.rightCar, false, rightImgEl);

    const btnLeft = document.getElementById('pl-pick-left');
    const btnRight = document.getElementById('pl-pick-right');
    btnLeft.disabled = false;
    btnRight.disabled = false;
    btnLeft.onclick = () => this.pickCar('left');
    btnRight.onclick = () => this.pickCar('right');

    const fb = document.getElementById('pl-feedback');
    fb.textContent = '';
    fb.className = 'feedback';
    this.isBusy = false;

    this.updateGodModeHint();
  },

  renderCarCardSync(side, car, showPrice, imgEl) {
    const card = document.getElementById(`pl-card-${side}`);
    const imgContainer = card.querySelector('.car-img-container');
    const nameEl = card.querySelector('.car-name');
    const priceEl = card.querySelector('.car-price');
    const yearEl = card.querySelector('.car-year');

    nameEl.textContent = `${car.make} ${car.model}`;
    yearEl.textContent = `${car.year}`;

    if (showPrice && car.price) {
      priceEl.textContent = this.formatPrice(car.price);
      priceEl.style.display = 'block';
    } else {
      priceEl.textContent = '';
      priceEl.style.display = 'none';
    }

    imgContainer.innerHTML = '';
    if (imgEl) {
      imgContainer.appendChild(imgEl);
    } else {
      imgContainer.innerHTML = `<div class="no-image"><span>🚗</span></div>`;
    }
  },

  pickNextCar() {
    let available = CARS_DB.filter(c => !this.usedCarIds.includes(c.id) && c.price !== this.rightCar.price);
    if (available.length === 0) {
      this.usedCarIds = [this.rightCar.id];
      available = CARS_DB.filter(c => c.id !== this.rightCar.id && c.price !== this.rightCar.price);
    }
    if (available.length === 0) {
      available = CARS_DB.filter(c => c.id !== this.rightCar.id);
    }
    if (available.length === 0) return null;
    return available[Math.floor(Math.random() * available.length)];
  },

  async pickCar(side) {
    if (this.isBusy) return;
    this.isBusy = true;
    const run = this.runId;

    const pickedCar = side === 'left' ? this.leftCar : this.rightCar;
    const otherCar = side === 'left' ? this.rightCar : this.leftCar;
    const feedback = document.getElementById('pl-feedback');

    document.getElementById('pl-pick-left').disabled = true;
    document.getElementById('pl-pick-right').disabled = true;

    const isCorrect = pickedCar.price >= otherCar.price;

    // Pre-pick and decode the next car's image IN PARALLEL with the price count-up so transitions are 60fps smooth!
    const upcomingCar = isCorrect ? this.pickNextCar() : null;
    const upcomingImgPromise = upcomingCar ? this.preloadDecodedImage(upcomingCar) : Promise.resolve(null);

    this.revealPrice('left', this.leftCar);
    await this.animatePrice('right', this.rightCar.price, 950);
    if (run !== this.runId) return;

    if (isCorrect) {
      this.score++;
      this.streak++;
      const isTie = pickedCar.price === otherCar.price;
      feedback.textContent = isTie
        ? this.t('pl_tie', { price: this.formatPrice(pickedCar.price) }, `✅ Tie! Both cars cost ${this.formatPrice(pickedCar.price)}!`)
        : this.t(
            'pl_correct',
            { car: `${pickedCar.make} ${pickedCar.model}`, price: this.formatPrice(pickedCar.price) },
            `✅ Correct! ${pickedCar.make} ${pickedCar.model} (${this.formatPrice(pickedCar.price)}) is more expensive!`
          );
      feedback.className = 'feedback correct';

      if (ScoreManager.setHighScore('priceless', this.score)) {
        this.isNewRecord = true;
      }
      this.updateHud();

      if (!upcomingCar) {
        this.scheduleTimer(() => {
          showResultScreen({
            gameId: 'priceless',
            gameName: 'PriceLess',
            score: this.score,
            maxScore: 0,
            isNewRecord: this.isNewRecord,
            onPlayAgain: () => Router.show('screen-priceless')
          });
        }, 1200);
        return;
      }

      // Ensure next image is decoded before starting transition
      const upcomingImg = await upcomingImgPromise;
      if (run !== this.runId) return;

      this.scheduleTimer(() => {
        const leftCard = document.getElementById('pl-card-left');
        const rightCard = document.getElementById('pl-card-right');

        // Grab existing decoded <img> from right card to move cleanly to left without re-decoding
        const existingRightImg = rightCard.querySelector('.car-img-container img');

        // Measure distance from right/bottom card to left/top card (supports both desktop horizontal and mobile vertical stacking!)
        const leftRect = leftCard.getBoundingClientRect();
        const rightRect = rightCard.getBoundingClientRect();
        const isVertical = Math.abs(rightRect.left - leftRect.left) < 12 && rightRect.top > leftRect.top;
        const deltaX = isVertical ? 0 : Math.round(rightRect.left - leftRect.left);
        const deltaY = isVertical ? Math.round(rightRect.top - leftRect.top) : 0;

        // Phase 1: Smoothly slide old left/top card out
        leftCard.style.transition = 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.45s ease';
        leftCard.style.transform = isVertical ? 'translate3d(0, -60px, 0)' : 'translate3d(-90px, 0, 0)';
        leftCard.style.opacity = '0';

        this.scheduleTimer(() => {
          this.leftCar = this.rightCar;
          this.rightCar = upcomingCar;
          this.usedCarIds.push(upcomingCar.id);

          // Snap BOTH cards to their exact starting positions BEFORE paint (transition: none -> zero jump/flicker!)
          leftCard.style.transition = 'none';
          rightCard.style.transition = 'none';
          leftCard.style.transform = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
          leftCard.style.opacity = '1';
          rightCard.style.transform = isVertical ? 'translate3d(0, 80px, 0)' : 'translate3d(120px, 0, 0)';
          rightCard.style.opacity = '0';

          // Swap content while cards are positioned seamlessly
          this.renderGameSync(existingRightImg, upcomingImg);

          // Force single synchronous layout flush so browser commits starting positions
          void leftCard.offsetWidth;

          // Phase 2: Smoothly glide left card from right slot into left slot, and new right card in from right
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
      }, 1100);

    } else {
      feedback.textContent = this.t(
        'pl_wrong',
        { car: `${otherCar.make} ${otherCar.model}`, price: this.formatPrice(otherCar.price) },
        `❌ Wrong! ${otherCar.make} ${otherCar.model} (${this.formatPrice(otherCar.price)}) was more expensive.`
      );
      feedback.className = 'feedback wrong';

      if (ScoreManager.setHighScore('priceless', this.score)) {
        this.isNewRecord = true;
      }

      this.scheduleTimer(() => {
        showResultScreen({
          gameId: 'priceless',
          gameName: 'PriceLess',
          score: this.score,
          maxScore: 0,
          isNewRecord: this.isNewRecord,
          message: this.t('pl_streak_msg', { n: this.streak }, `You had a streak of ${this.streak}! Keep going!`),
          onPlayAgain: () => Router.show('screen-priceless')
        });
      }, 2200);
    }
  },

  revealPrice(side, car) {
    const card = document.getElementById(`pl-card-${side}`);
    const priceEl = card.querySelector('.car-price');
    priceEl.textContent = this.formatPrice(car.price);
    priceEl.style.display = 'block';
  },

  animatePrice(side, targetPrice, duration = 950) {
    const run = this.runId;
    return new Promise((resolve) => {
      const card = document.getElementById(`pl-card-${side}`);
      const priceEl = card.querySelector('.car-price');
      priceEl.style.display = 'block';

      const startTime = performance.now();
      const step = (now) => {
        if (run !== this.runId) {
          this.priceRaf = null;
          resolve();
          return;
        }
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(targetPrice * eased);
        priceEl.textContent = this.formatPrice(current);

        if (t < 1) {
          this.priceRaf = requestAnimationFrame(step);
        } else {
          this.priceRaf = null;
          priceEl.textContent = this.formatPrice(targetPrice);
          resolve();
        }
      };
      this.priceRaf = requestAnimationFrame(step);
    });
  }
};