// PriceLess - Car Price Comparison Game (Zero-lag preloaded transitions)

const PriceLess = {
  leftCar: null,
  rightCar: null,
  usedCarIds: [],
  score: 0,
  streak: 0,
  isBusy: false,
  isNewRecord: false,
  timers: [],
  priceRaf: null,
  runId: 0,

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
  },

  cancelPending() {
    this.runId++;
    this.timers.forEach(id => clearTimeout(id));
    this.timers = [];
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
    const id = setTimeout(() => {
      this.timers = this.timers.filter(t => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
    return id;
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
    const [car1, car2] = getRandomCars(2);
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
    document.getElementById('pl-score').textContent = `Score: ${this.score}`;
    document.getElementById('pl-streak').textContent = `Streak: ${this.streak}`;
    document.getElementById('pl-highscore').textContent = `Best: ${ScoreManager.getHighScore('priceless')}`;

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

    if (typeof GodMode !== 'undefined' && this.leftCar && this.rightCar) {
      const leftWins = this.leftCar.price >= this.rightCar.price;
      const winner = leftWins ? this.leftCar : this.rightCar;
      GodMode.setHint('PriceLess', {
        label: 'More Expensive',
        answer: `${winner.make} ${winner.model} ($${winner.price.toLocaleString()})`,
        detail: `Left: $${this.leftCar.price.toLocaleString()} · Right: $${this.rightCar.price.toLocaleString()}`,
        highlightSelector: leftWins ? '#pl-pick-left' : '#pl-pick-right'
      });
    }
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
      priceEl.textContent = `$${car.price.toLocaleString()}`;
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
    let available = CARS_DB.filter(c => !this.usedCarIds.includes(c.id));
    if (available.length === 0) {
      this.usedCarIds = [this.rightCar.id];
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
      feedback.textContent = `✅ Correct! ${pickedCar.make} ${pickedCar.model} ($${pickedCar.price.toLocaleString()}) is more expensive!`;
      feedback.className = 'feedback correct';

      if (ScoreManager.setHighScore('priceless', this.score)) {
        this.isNewRecord = true;
      }
      document.getElementById('pl-score').textContent = `Score: ${this.score}`;
      document.getElementById('pl-streak').textContent = `Streak: ${this.streak}`;
      document.getElementById('pl-highscore').textContent = `Best: ${ScoreManager.getHighScore('priceless')}`;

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

        // Measure exact horizontal distance from right card to left card so the slide is 100% physically continuous!
        const leftRect = leftCard.getBoundingClientRect();
        const rightRect = rightCard.getBoundingClientRect();
        const deltaX = Math.round(rightRect.left - leftRect.left);

        // Phase 1: Smoothly slide old left card out to the left
        leftCard.style.transition = 'transform 0.55s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.45s ease';
        leftCard.style.transform = 'translate3d(-90px, 0, 0)';
        leftCard.style.opacity = '0';

        this.scheduleTimer(() => {
          this.leftCar = this.rightCar;
          this.rightCar = upcomingCar;
          this.usedCarIds.push(upcomingCar.id);

          // Snap BOTH cards to their exact starting positions BEFORE paint (transition: none -> zero jump/flicker!)
          leftCard.style.transition = 'none';
          rightCard.style.transition = 'none';
          leftCard.style.transform = `translate3d(${deltaX}px, 0, 0)`;
          leftCard.style.opacity = '1';
          rightCard.style.transform = 'translate3d(120px, 0, 0)';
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
      feedback.textContent = `❌ Wrong! ${otherCar.make} ${otherCar.model} ($${otherCar.price.toLocaleString()}) was more expensive.`;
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
          message: `You had a streak of ${this.streak}! Keep going!`,
          onPlayAgain: () => Router.show('screen-priceless')
        });
      }, 2200);
    }
  },

  revealPrice(side, car) {
    const card = document.getElementById(`pl-card-${side}`);
    const priceEl = card.querySelector('.car-price');
    priceEl.textContent = `$${car.price.toLocaleString()}`;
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
        priceEl.textContent = `$${current.toLocaleString()}`;

        if (t < 1) {
          this.priceRaf = requestAnimationFrame(step);
        } else {
          this.priceRaf = null;
          priceEl.textContent = `$${targetPrice.toLocaleString()}`;
          resolve();
        }
      };
      this.priceRaf = requestAnimationFrame(step);
    });
  }
};
