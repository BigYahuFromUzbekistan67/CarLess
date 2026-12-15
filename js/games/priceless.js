// PriceLess - Car Price Comparison Game

const PriceLess = {
  leftCar: null,
  rightCar: null,
  usedCarIds: [],
  score: 0,
  streak: 0,
  
  init() {
    document.addEventListener('screenChange', (e) => {
      if (e.detail.screen === 'screen-priceless') {
        this.startGame();
      }
    });
  },
  
  startGame() {
    this.usedCarIds = [];
    this.score = 0;
    this.streak = 0;
    this.setupInitialCars();
  },
  
  async setupInitialCars() {
    const [car1, car2] = getRandomCars(2);
    this.leftCar = car1;
    this.rightCar = car2;
    this.usedCarIds = [car1.id, car2.id];
    
    await this.renderGame();
  },
  
  async renderGame() {
    document.getElementById('pl-score').textContent = `Score: ${this.score}`;
    document.getElementById('pl-streak').textContent = `Streak: ${this.streak}`;
    document.getElementById('pl-highscore').textContent = `Best: ${ScoreManager.getHighScore('priceless')}`;
    
    // Render left car
    await this.renderCarCard('left', this.leftCar, true); // price visible after correct guess
    // Render right car  
    await this.renderCarCard('right', this.rightCar, false); // price hidden
    
    // Setup buttons
    const btnLeft = document.getElementById('pl-pick-left');
    const btnRight = document.getElementById('pl-pick-right');
    btnLeft.disabled = false;
    btnRight.disabled = false;
    btnLeft.onclick = () => this.pickCar('left');
    btnRight.onclick = () => this.pickCar('right');
    
    document.getElementById('pl-feedback').textContent = '';
    document.getElementById('pl-feedback').className = 'feedback';
  },
  
  async renderCarCard(side, car, showPrice) {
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
      priceEl.style.display = 'none';
    }
    
    // Load image
    showLoading(imgContainer, 'Loading...');
    const imgUrl = await WikimediaAPI.getCarImage(car, 350);
    imgContainer.innerHTML = '';
    
    if (imgUrl) {
      const img = document.createElement('img');
      img.src = imgUrl;
      img.className = 'car-thumb';
      img.alt = `${car.make} ${car.model}`;
      imgContainer.appendChild(img);
    } else {
      imgContainer.innerHTML = `<div class="no-image"><span>🚗</span></div>`;
    }
  },
  
  async pickCar(side) {
    const pickedCar = side === 'left' ? this.leftCar : this.rightCar;
    const otherCar = side === 'left' ? this.rightCar : this.leftCar;
    const feedback = document.getElementById('pl-feedback');
    
    // Disable buttons during feedback
    document.getElementById('pl-pick-left').disabled = true;
    document.getElementById('pl-pick-right').disabled = true;
    
    const isCorrect = pickedCar.price >= otherCar.price;
    
    // Left car price is already shown on round 2+, ensure it's visible; animate right car price counting up!
    await this.revealPrice('left', this.leftCar);
    await this.animatePrice('right', this.rightCar.price, 950);
    
    if (isCorrect) {
      this.score++;
      this.streak++;
      feedback.textContent = `✅ Correct! ${pickedCar.make} ${pickedCar.model} ($${pickedCar.price.toLocaleString()}) is more expensive!`;
      feedback.className = 'feedback correct';
      
      ScoreManager.setHighScore('priceless', this.score);
      document.getElementById('pl-score').textContent = `Score: ${this.score}`;
      document.getElementById('pl-streak').textContent = `Streak: ${this.streak}`;
      document.getElementById('pl-highscore').textContent = `Best: ${ScoreManager.getHighScore('priceless')}`;
      
      setTimeout(async () => {
        const leftCard = document.getElementById('pl-card-left');
        const rightCard = document.getElementById('pl-card-right');

        // Animate old left car sliding out
        if (leftCard) leftCard.classList.add('anim-out-left');

        setTimeout(async () => {
          // Right car moves to Left (now with price visible, completing its 2nd round)
          // Old left car leaves (it has been on screen for 2 rounds)
          this.leftCar = this.rightCar;

          // Get new right car (round 1 for this car, without price)
          let available = CARS_DB.filter(c => !this.usedCarIds.includes(c.id));
          if (available.length === 0) {
            this.usedCarIds = [this.leftCar.id];
            available = CARS_DB.filter(c => c.id !== this.leftCar.id);
          }

          const newCar = available[Math.floor(Math.random() * available.length)];
          if (!newCar) {
            showResultScreen({
              gameId: 'priceless',
              gameName: 'PriceLess',
              score: this.score,
              maxScore: 0,
              isNewRecord: ScoreManager.setHighScore('priceless', this.score),
              onPlayAgain: () => Router.show('screen-priceless')
            });
            return;
          }

          this.rightCar = newCar;
          this.usedCarIds.push(newCar.id);

          if (leftCard) leftCard.classList.remove('anim-out-left', 'anim-move-left');
          if (rightCard) rightCard.classList.remove('anim-in-right');

          await this.renderGame();
          await this.revealPrice('left', this.leftCar);

          // Trigger slide-in animations for the new positions
          if (leftCard) {
            void leftCard.offsetWidth;
            leftCard.classList.add('anim-move-left');
          }
          if (rightCard) {
            void rightCard.offsetWidth;
            rightCard.classList.add('anim-in-right');
          }

          setTimeout(() => {
            if (leftCard) leftCard.classList.remove('anim-move-left');
            if (rightCard) rightCard.classList.remove('anim-in-right');
          }, 900);
        }, 720);
      }, 1500);
      
    } else {
      // Wrong answer
      feedback.textContent = `❌ Wrong! ${otherCar.make} ${otherCar.model} ($${otherCar.price.toLocaleString()}) was more expensive. Score reset!`;
      feedback.className = 'feedback wrong';
      
      const isNewRecord = ScoreManager.setHighScore('priceless', this.score);
      
      setTimeout(() => {
        showResultScreen({
          gameId: 'priceless',
          gameName: 'PriceLess',
          score: this.score,
          maxScore: 0,
          isNewRecord,
          message: `You had a streak of ${this.streak}! Keep going!`,
          onPlayAgain: () => Router.show('screen-priceless')
        });
      }, 2500);
    }
  },
  
  async revealPrice(side, car) {
    const card = document.getElementById(`pl-card-${side}`);
    const priceEl = card.querySelector('.car-price');
    priceEl.textContent = `$${car.price.toLocaleString()}`;
    priceEl.style.display = 'block';
  },

  animatePrice(side, targetPrice, duration = 950) {
    return new Promise((resolve) => {
      const card = document.getElementById(`pl-card-${side}`);
      const priceEl = card.querySelector('.car-price');
      priceEl.style.display = 'block';

      const startTime = performance.now();
      const step = (now) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Smooth easeOutCubic so it slows down dramatically near the final price
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(targetPrice * eased);
        priceEl.textContent = `$${current.toLocaleString()}`;

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          priceEl.textContent = `$${targetPrice.toLocaleString()}`;
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  }
};
