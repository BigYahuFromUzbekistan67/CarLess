// CarLess - Internationalization (EN / CS) & Currency Manager

const I18n = {
  lang: 'en',
  SUPPORTED: ['en', 'cs'],

  TRANSLATIONS: {
    en: {
      // Home & Navigation
      tagline: 'How much do you really know about cars?',
      daily_banner_title: '7 Gears. 7 Styles. The Rarer the Answer, the Faster You Go.',
      daily_banner_desc: 'Type any valid answer — obvious answers cruise at 10 pts, a rare redline pick hits 100 pts.',
      daily_play_arrow: 'Drive →',
      high_scores_title: '🏆 Your High Scores',

      // Game cards
      card_badgeless_badge: 'Logo Quiz',
      card_badgeless_desc: 'Can you recognise car brands from their logo? Three modes: Standard, Pixelated, and Zoomed.',
      card_priceless_badge: 'Price Quiz',
      card_priceless_desc: "Which car costs more today? Build your streak — one wrong answer and it's over.",
      card_factless_badge: 'Facts Quiz',
      card_factless_desc: 'Find the true or false car fact from four convincing options. How well do you know your specs?',
      card_infoless_badge: 'Wordle-style',
      card_infoless_desc: 'Guess the mystery car by its specs. Each guess reveals which categories match — like Wordle for cars.',
      card_commless_badge: 'F1 Radio',
      card_commless_desc: 'Legendary F1 team radio messages. Who said it? What was the missing word? Test your F1 knowledge.',
      card_partless_badge: 'Parts Quiz',
      card_partless_desc: 'Name the car part, then explain what it does. Interior, exterior and engine components.',
      card_textless_badge: 'Fill Blanks',
      card_textless_desc: 'Complete automotive texts by filling in the missing words. History, tech, motorsport and more.',
      card_lapless_badge: 'Lap Times',
      card_lapless_desc: 'Which car set a faster lap on iconic circuits? Pick Hypercars, Street Legal, or Track monsters.',
      card_yearless_badge: 'Timeline',
      card_yearless_desc: 'Pin the exact model year on the timeline. The closer your guess, the higher your score.',

      // PriceLess
      pl_prompt: 'Which car costs <strong style="color:var(--text-primary)">more</strong> today?',
      pl_pick_left: '← This one is more expensive',
      pl_pick_right: 'This one is more expensive →',
      pl_currency_label: 'Currency:',
      pl_score: 'Score: {n}',
      pl_streak: 'Streak: {n}',
      pl_best: 'Best: {n}',
      pl_correct: '✅ Correct! {car} ({price}) is more expensive!',
      pl_wrong: '❌ Wrong! {car} ({price}) was more expensive.',
      pl_streak_msg: 'You had a streak of {n}! Keep going!',

      // BadgeLess
      bl_choose_mode: 'Choose Mode',
      bl_choose_subtitle: 'Pick how you want to test your car badge knowledge',
      bl_mode_standard: 'Standard',
      bl_mode_standard_desc: 'Full logo shown in crisp resolution. Classic brand recognition challenge.',
      bl_mode_pixelated: 'Pixelated',
      bl_mode_pixelated_desc: 'Starts heavily pixelated — every wrong guess sharpens the image step by step.',
      bl_mode_zoomed: 'Zoomed',
      bl_mode_zoomed_desc: 'Starts zoomed closely into a detail — every wrong guess zooms out a little more.',
      bl_placeholder: 'Type the car brand name...',
      bl_submit: 'Submit ✓',
      bl_give_up: 'Give Up',

      // Common / Result
      result_title: '🏆 RESULTS',
      result_best: 'Best:',
      result_new_record: '🎉 NEW HIGH SCORE!',
      result_play_again: '🔄 Play Again',
      result_home: '🏠 Home',
      msg_perfect: "Perfect score! You're a true car enthusiast! 🏆",
      msg_excellent: 'Excellent! You really know your cars! 🥇',
      msg_good: 'Good job! Room for improvement though. 🥈',
      msg_not_bad: 'Not bad, keep practicing! 🥉',
      msg_zero: 'Better luck next time! Study up! 📚',
      msg_default: 'Keep learning and try again! 🚗'
    },

    cs: {
      // Home & Navigation
      tagline: 'Jak dobře se doopravdy vyznáš v autech?',
      daily_banner_title: '7 kvaltů. 7 stylů. Čím vzácnější odpověď, tím rychleji jedeš.',
      daily_banner_desc: 'Napiš libovolnou platnou odpověď — běžné jedou za 10 bodů, vzácná trefa dá 100 bodů.',
      daily_play_arrow: 'Jet →',
      high_scores_title: '🏆 Tvoje nejlepší skóre',

      // Game cards
      card_badgeless_badge: 'Kvíz log',
      card_badgeless_desc: 'Poznáš automobilky podle loga? Tři režimy: Standard, Pixelated a Zoomed.',
      card_priceless_badge: 'Kvíz cen',
      card_priceless_desc: 'Které auto je dnes dražší? Buduj sérii — jedna chyba a hra končí.',
      card_factless_badge: 'Kvíz faktů',
      card_factless_desc: 'Najdi pravdivý nebo falešný fakt o autě ze čtyř přesvědčivých možností.',
      card_infoless_badge: 'Styl Wordle',
      card_infoless_desc: 'Uhodni tajné auto podle parametrů. Každý tip odhalí, které kategorie sedí.',
      card_commless_badge: 'F1 vysílačky',
      card_commless_desc: 'Legendární hlášky z týmových vysílaček F1. Kdo to řekl a jaké slovo chybí?',
      card_partless_badge: 'Kvíz dílů',
      card_partless_desc: 'Pojmenuj automobilový díl a vysvětli, k čemu slouží. Interiér, exteriér i motor.',
      card_textless_badge: 'Doplňovačka',
      card_textless_desc: 'Doplň chybějící slova do automobilových textů. Historie, technika i motorsport.',
      card_lapless_badge: 'Časy na kolo',
      card_lapless_desc: 'Které auto zajelo rychlejší kolo na slavných okruzích? Hypercary, silniční i okruhové.',
      card_yearless_badge: 'Časová osa',
      card_yearless_desc: 'Tref přesný rok výroby modelu na časové ose. Čím blíž jsi, tím víc bodů.',

      // PriceLess
      pl_prompt: 'Které auto stojí dnes <strong style="color:var(--text-primary)">víc</strong>?',
      pl_pick_left: '← Tohle je dražší',
      pl_pick_right: 'Tohle je dražší →',
      pl_currency_label: 'Měna:',
      pl_score: 'Skóre: {n}',
      pl_streak: 'Série: {n}',
      pl_best: 'Rekord: {n}',
      pl_correct: '✅ Správně! {car} ({price}) je dražší!',
      pl_wrong: '❌ Špatně! {car} ({price}) bylo dražší.',
      pl_streak_msg: 'Dosáhl jsi série {n}! Zkus to znovu!',

      // BadgeLess
      bl_choose_mode: 'Vyber režim',
      bl_choose_subtitle: 'Zvol, jak chceš otestovat znalost automobilových znaků',
      bl_mode_standard: 'Standard',
      bl_mode_standard_desc: 'Celé logo v plném rozlišení. Klasická výzva v poznávání značek.',
      bl_mode_pixelated: 'Pixelated',
      bl_mode_pixelated_desc: 'Začíná silně rozpixelované — každá chyba obrázek postupně zaostří.',
      bl_mode_zoomed: 'Zoomed',
      bl_mode_zoomed_desc: 'Začíná detailním přiblížením — každá chyba pohled trochu oddálí.',
      bl_placeholder: 'Napiš název automobilky...',
      bl_submit: 'Odeslat ✓',
      bl_give_up: 'Vzdát',

      // Common / Result
      result_title: '🏆 VÝSLEDKY',
      result_best: 'Rekord:',
      result_new_record: '🎉 NOVÝ REKORD!',
      result_play_again: '🔄 Hrát znovu',
      result_home: '🏠 Domů',
      msg_perfect: 'Perfektní skóre! Jsi pravý automobilový nadšenec! 🏆',
      msg_excellent: 'Skvělé! V autech se opravdu vyznáš! 🥇',
      msg_good: 'Dobrá práce! Ještě je ale co zlepšovat. 🥈',
      msg_not_bad: 'Není to špatné, trénuj dál! 🥉',
      msg_zero: 'Příště to vyjde lépe! 📚',
      msg_default: 'Uč se dál a zkus to znovu! 🚗'
    }
  },

  init() {
    try {
      const saved = localStorage.getItem('carless_lang');
      if (saved && this.SUPPORTED.includes(saved)) {
        this.lang = saved;
      }
    } catch (_) {
      this.lang = 'en';
    }
    this.createToggleButton();
    this.apply();
  },

  t(key, vars = {}) {
    const dict = this.TRANSLATIONS[this.lang] || this.TRANSLATIONS.en;
    let str = dict[key] !== undefined ? dict[key] : (this.TRANSLATIONS.en[key] || key);
    Object.keys(vars).forEach(k => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
    });
    return str;
  },

  setLang(lang) {
    if (!this.SUPPORTED.includes(lang) || lang === this.lang) return;
    this.lang = lang;
    try {
      localStorage.setItem('carless_lang', lang);
    } catch (_) {}
    this.apply();
    document.dispatchEvent(new CustomEvent('languageChange', { detail: { lang } }));
  },

  toggle() {
    const nextIdx = (this.SUPPORTED.indexOf(this.lang) + 1) % this.SUPPORTED.length;
    this.setLang(this.SUPPORTED[nextIdx]);
  },

  apply() {
    document.documentElement.lang = this.lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      const val = this.t(key);
      if (el.dataset.i18nHtml === 'true') {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.t(el.dataset.i18nPlaceholder);
    });

    const btn = document.getElementById('lang-toggle-btn');
    if (btn) {
      btn.textContent = this.lang.toUpperCase();
      btn.title = this.lang === 'en' ? 'Switch language to Čeština (CS)' : 'Přepnout jazyk do angličtiny (EN)';
    }
  },

  createToggleButton() {
    if (document.getElementById('lang-toggle-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'lang-toggle-btn';
    btn.className = 'lang-toggle-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Switch language');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    document.body.appendChild(btn);
  }
};

const CurrencyManager = {
  current: 'USD',
  CURRENCIES: {
    USD: { code: 'USD', symbol: '$', rate: 1, position: 'prefix' },
    EUR: { code: 'EUR', symbol: '€', rate: 0.92, position: 'suffix' },
    CZK: { code: 'CZK', symbol: 'Kč', rate: 23.2, position: 'suffix' },
    GBP: { code: 'GBP', symbol: '£', rate: 0.79, position: 'prefix' }
  },

  init() {
    try {
      const saved = localStorage.getItem('carless_currency');
      if (saved && this.CURRENCIES[saved]) {
        this.current = saved;
      }
    } catch (_) {
      this.current = 'USD';
    }
  },

  setCurrency(code) {
    if (!this.CURRENCIES[code] || code === this.current) return;
    this.current = code;
    try {
      localStorage.setItem('carless_currency', code);
    } catch (_) {}
    document.dispatchEvent(new CustomEvent('currencyChange', { detail: { currency: code } }));
  },

  convert(usdAmount) {
    const cfg = this.CURRENCIES[this.current] || this.CURRENCIES.USD;
    return Math.round(usdAmount * cfg.rate);
  },

  format(usdAmount) {
    const cfg = this.CURRENCIES[this.current] || this.CURRENCIES.USD;
    const converted = this.convert(usdAmount);
    const locale = this.current === 'CZK' ? 'cs-CZ' : (this.current === 'EUR' ? 'de-DE' : 'en-US');
    const formatted = converted.toLocaleString(locale);
    return cfg.position === 'prefix' ? `${cfg.symbol}${formatted}` : `${formatted} ${cfg.symbol}`;
  }
};
