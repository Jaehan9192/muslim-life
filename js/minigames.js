// Muslim Life v5 — 3 Interactive Halal Mini-Games (Cooking, Bazaar Trade, Madrasa Wisdom & Dhikr)
import { RECIPES, BAZAAR_GOODS, BAZAAR_CAREERS } from "./data.js";
import { QUIZ_QUESTIONS } from "./i18n.js";
import { audio } from "./audio.js";

// 1. Iftar & Feast 3-Step Cooking Mini-Game
export class CookingMiniGame {
  constructor(container, t, onComplete) {
    this.container = container;
    this.t = t;
    this.onComplete = onComplete;
    this.selectedRecipe = RECIPES[0];
    this.active = false;
    this.step = 0;
    this.score = 0;
    this.cursor = 0;
    this.dir = 1;
    this.raf = null;
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.active = false;
  }

  renderMenu() {
    this.destroy();
    const t = this.t;
    const recipeNames = {
      harira: "Harira & Dates",
      biryani: "Royal Biryani",
      kabsa: "Lamb Kabsa",
      baklava: "Pistachio Baklava",
      mint_tea: "Mint Tea & Samosa",
      maqluba: "Eid Maqluba"
    };
    this.container.innerHTML = `
      <p class="modal-sub">${t("cookSub")}</p>
      <div class="recipe-grid">
        ${RECIPES.map((r) => `
          <button class="jewel-card recipe-btn ${this.selectedRecipe.id === r.id ? "active" : ""}" data-recipe="${r.id}">
            <div class="card-icon">${r.icon}</div>
            <div class="card-title">${recipeNames[r.id]}</div>
            <div class="card-meta">🪙 +${r.rewardGold} · ⚡ +${r.energyRestore} · ✨ +${r.barakah}</div>
          </button>
        `).join("")}
      </div>
      <button class="btn-gold full-w" id="cookStartBtn">${t("cookStart")}</button>
    `;
    this.container.querySelectorAll("[data-recipe]").forEach((btn) => {
      btn.onclick = () => {
        audio.tap();
        this.selectedRecipe = RECIPES.find((r) => r.id === btn.dataset.recipe) || RECIPES[0];
        this.renderMenu();
      };
    });
    const startBtn = this.container.querySelector("#cookStartBtn");
    if (startBtn) startBtn.onclick = () => this.startGame();
  }

  startGame() {
    this.active = true;
    this.step = 1;
    this.score = 0;
    this.cursor = 0.1;
    this.dir = 1;
    this._renderActive();
    let last = performance.now();
    const loop = (ts) => {
      if (!this.active) return;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      const speed = 0.85 + this.selectedRecipe.difficulty * 0.24 + this.step * 0.12;
      this.cursor += this.dir * speed * dt;
      if (this.cursor >= 1) { this.cursor = 1; this.dir = -1; }
      if (this.cursor <= 0) { this.cursor = 0; this.dir = 1; }
      const needle = this.container.querySelector("#cookNeedle");
      if (needle) needle.style.left = `${(this.cursor * 100).toFixed(1)}%`;
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  _renderActive() {
    const t = this.t;
    const stepLabels = ["", t("cookStep1"), t("cookStep2"), t("cookStep3")];
    this.container.innerHTML = `
      <div class="cook-stage">
        <div class="cook-pot">${this.selectedRecipe.icon}</div>
        <div class="cook-step-label">${stepLabels[this.step]}</div>
        <div class="timing-bar">
          <div class="timing-gold-zone"></div>
          <div class="timing-needle" id="cookNeedle" style="left:10%"></div>
        </div>
        <button class="btn-gold full-w" id="cookTapBtn">${t("cookTapNow")}</button>
        <div class="cook-stars">${"⭐".repeat(this.score)}${"☆".repeat(3 - this.score)}</div>
      </div>
    `;
    this.container.querySelector("#cookTapBtn").onclick = () => this._handleTap();
  }

  _handleTap() {
    if (!this.active) return;
    const inGold = this.cursor >= 0.36 && this.cursor <= 0.64;
    if (inGold) {
      this.score += 1;
      audio.sparkle();
    } else {
      audio.tap();
    }
    if (this.step < 3) {
      this.step += 1;
      this._renderActive();
    } else {
      this.destroy();
      const mult = 0.7 + this.score * 0.25;
      const gold = Math.round(this.selectedRecipe.rewardGold * mult);
      const energy = this.selectedRecipe.energyRestore;
      const barakah = this.selectedRecipe.barakah + this.score;
      audio.celebrate();
      this.container.innerHTML = `
        <div class="minigame-result">
          <div class="result-icon">${this.selectedRecipe.icon}</div>
          <h3>${this.score >= 2 ? this.t("cookGreat") : this.t("cookGood")}</h3>
          <p>${this.t("cookSuccess")}</p>
          <div class="result-badges">
            <span>🪙 +${gold}</span>
            <span>⚡ +${energy}</span>
            <span>✨ +${barakah}</span>
          </div>
          <button class="btn-gold" id="cookAgainBtn">${this.t("cookStart")}</button>
        </div>
      `;
      this.container.querySelector("#cookAgainBtn").onclick = () => this.renderMenu();
      this.onComplete({ gold, energy, barakah, adab: 2 });
    }
  }
}

// 2. Golden Bazaar Career & Trade Mini-Game
export class BazaarMiniGame {
  constructor(container, t, getRizq, onComplete) {
    this.container = container;
    this.t = t;
    this.getRizq = getRizq;
    this.onComplete = onComplete;
    this.timer = null;
    this.timeLeft = 30;
    this.ordersFilled = 0;
    this.combo = 0;
    this.currentGood = BAZAAR_GOODS[0];
  }

  destroy() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  getCareer() {
    const rizq = this.getRizq();
    let c = BAZAAR_CAREERS[0];
    for (const tier of BAZAAR_CAREERS) {
      if (rizq >= tier.minRizq) c = tier;
    }
    return c;
  }

  renderMenu() {
    this.destroy();
    const t = this.t;
    const career = this.getCareer();
    this.container.innerHTML = `
      <p class="modal-sub">${t("bazaarSub")}</p>
      <div class="career-banner">
        <span>${career.badge} ${t("careerLabel")}: <strong>${t("career_" + career.id)}</strong></span>
        <span class="gold-pill">×${career.payMult.toFixed(2)} 🪙</span>
      </div>
      <div class="career-ladder">
        ${BAZAAR_CAREERS.map((c) => `
          <div class="ladder-step ${c.id === career.id ? "active" : ""}">
            <span>${c.badge}</span>
            <span>${t("career_" + c.id)}</span>
          </div>
        `).join("")}
      </div>
      <button class="btn-gold full-w" id="bazaarStartBtn">${t("bazaarStart")}</button>
    `;
    this.container.querySelector("#bazaarStartBtn").onclick = () => this.startShift();
  }

  startShift() {
    this.destroy();
    this.timeLeft = 24;
    this.ordersFilled = 0;
    this.combo = 0;
    this._nextOrder();
    this._renderActive();
    this.timer = setInterval(() => {
      this.timeLeft -= 1;
      const el = this.container.querySelector("#bzTime");
      if (el) el.textContent = this.timeLeft + "s";
      if (this.timeLeft <= 0) this._finish();
    }, 1000);
  }

  _nextOrder() {
    this.currentGood = BAZAAR_GOODS[Math.floor(Math.random() * BAZAAR_GOODS.length)];
  }

  _renderActive() {
    const t = this.t;
    this.container.innerHTML = `
      <div class="bazaar-hud">
        <span>⏳ <strong id="bzTime">${this.timeLeft}s</strong></span>
        <span>🏺 <strong>${this.ordersFilled}</strong></span>
        <span>🔥 ${t("bazaarCombo")}: <strong>${this.combo}</strong></span>
      </div>
      <div class="bazaar-customer-box">
        <div class="customer-label">${t("bazaarOrder")}</div>
        <div class="customer-want">${this.currentGood.icon} ${t("good_" + this.currentGood.id)}</div>
      </div>
      <div class="goods-grid">
        ${BAZAAR_GOODS.map((g) => `
          <button class="jewel-card good-btn" data-good="${g.id}">
            <div class="card-icon">${g.icon}</div>
            <div class="card-title">${t("good_" + g.id)}</div>
          </button>
        `).join("")}
      </div>
    `;
    this.container.querySelectorAll("[data-good]").forEach((btn) => {
      btn.onclick = () => {
        if (btn.dataset.good === this.currentGood.id) {
          this.ordersFilled += 1;
          this.combo += 1;
          audio.coin();
          this._nextOrder();
          this._renderActive();
        } else {
          this.combo = 0;
          audio.softWarn();
          this._renderActive();
        }
      };
    });
  }

  _finish() {
    this.destroy();
    const career = this.getCareer();
    const gold = Math.round((14 + this.ordersFilled * 7) * career.payMult);
    const rizq = 3 + Math.min(8, Math.floor(this.ordersFilled / 2));
    const barakah = 3 + Math.floor(this.ordersFilled / 3);
    audio.celebrate();
    this.container.innerHTML = `
      <div class="minigame-result">
        <div class="result-icon">🏺</div>
        <h3>${this.t("bazaarDone")}</h3>
        <div class="result-badges">
          <span>🪙 +${gold}</span>
          <span>⚖️ +${rizq} ${this.t("statRizq")}</span>
          <span>✨ +${barakah}</span>
        </div>
        <button class="btn-gold" id="bzAgainBtn">${this.t("bazaarStart")}</button>
      </div>
    `;
    this.container.querySelector("#bzAgainBtn").onclick = () => this.renderMenu();
    this.onComplete({ gold, rizq, barakah });
  }
}

// 3. Madrasa Wisdom Quiz & 33-Bead Tasbih Dhikr
export class MadrasaMiniGame {
  constructor(container, t, getLang, onReward) {
    this.container = container;
    this.t = t;
    this.getLang = getLang;
    this.onReward = onReward;
    this.tab = "quiz";
    this.qIndex = Math.floor(Math.random() * QUIZ_QUESTIONS.length);
    this.answered = false;
    this.dhikrCount = 0;
    this.dhikrPhrases = ["SubhanAllah", "Alhamdulillah", "Allahu Akbar"];
    this.dhikrIdx = 0;
  }

  render() {
    const t = this.t;
    this.container.innerHTML = `
      <div class="sub-tabs">
        <button class="tab-pill ${this.tab === "quiz" ? "active" : ""}" data-tab="quiz">📖 ${t("madrasaTabQuiz")}</button>
        <button class="tab-pill ${this.tab === "dhikr" ? "active" : ""}" data-tab="dhikr">📿 ${t("madrasaTabDhikr")}</button>
      </div>
      <div id="madrasaInner"></div>
    `;
    this.container.querySelectorAll("[data-tab]").forEach((b) => {
      b.onclick = () => {
        audio.tap();
        this.tab = b.dataset.tab;
        this.render();
      };
    });
    const inner = this.container.querySelector("#madrasaInner");
    if (this.tab === "quiz") this._renderQuiz(inner);
    else this._renderDhikr(inner);
  }

  _renderQuiz(el) {
    const lang = this.getLang() || "ko";
    const qObj = QUIZ_QUESTIONS[this.qIndex % QUIZ_QUESTIONS.length];
    const q = qObj[lang] || qObj.en;
    el.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-q">${q.q}</div>
        <div class="quiz-opts">
          ${q.opts.map((opt, idx) => `
            <button class="jewel-card quiz-opt" data-idx="${idx}">${opt}</button>
          `).join("")}
        </div>
        <div class="quiz-feedback" id="quizFb"></div>
      </div>
    `;
    el.querySelectorAll("[data-idx]").forEach((btn) => {
      btn.onclick = () => {
        if (this.answered) return;
        this.answered = true;
        const picked = Number(btn.dataset.idx);
        const fb = el.querySelector("#quizFb");
        if (picked === q.a) {
          btn.classList.add("correct");
          audio.sparkle();
          fb.innerHTML = `<p class="fb-good">${this.t("quizCorrect")}</p><button class="btn-gold" id="nextQBtn">${this.t("quizNext")}</button>`;
          this.onReward({ ilm: 4, barakah: 4, gold: 12 });
        } else {
          btn.classList.add("gentle");
          el.querySelector(`[data-idx="${q.a}"]`).classList.add("correct");
          audio.tap();
          fb.innerHTML = `<p class="fb-gentle">${this.t("quizGentle")}</p><button class="btn-gold" id="nextQBtn">${this.t("quizNext")}</button>`;
          this.onReward({ ilm: 1, barakah: 1, gold: 4 });
        }
        el.querySelector("#nextQBtn").onclick = () => {
          this.answered = false;
          this.qIndex = (this.qIndex + 1) % QUIZ_QUESTIONS.length;
          this.render();
        };
      };
    });
  }

  _renderDhikr(el) {
    const phrase = this.dhikrPhrases[this.dhikrIdx];
    el.innerHTML = `
      <div class="dhikr-box">
        <p class="modal-sub">${this.t("dhikrPrompt")}</p>
        <div class="dhikr-phrase">${phrase}</div>
        <button class="tasbih-bead" id="tasbihBtn">
          <span class="bead-count">${this.dhikrCount}</span>
          <span class="bead-max">/ 33</span>
        </button>
        <div class="dhikr-actions">
          <button class="btn-outline" id="dhikrPhraseBtn">↻ ${phrase}</button>
          <button class="btn-outline" id="dhikrResetBtn">${this.t("dhikrReset")}</button>
        </div>
        <div class="dhikr-msg" id="dhikrMsg"></div>
      </div>
    `;
    el.querySelector("#tasbihBtn").onclick = () => {
      this.dhikrCount += 1;
      audio.water();
      if (this.dhikrCount >= 33) {
        this.dhikrCount = 0;
        this.dhikrIdx = (this.dhikrIdx + 1) % this.dhikrPhrases.length;
        audio.celebrate();
        this.onReward({ deen: 5, barakah: 6, gold: 10 });
        this.render();
        const m = this.container.querySelector("#dhikrMsg");
        if (m) m.textContent = this.t("dhikrComplete");
      } else {
        this.render();
      }
    };
    el.querySelector("#dhikrPhraseBtn").onclick = () => {
      this.dhikrIdx = (this.dhikrIdx + 1) % this.dhikrPhrases.length;
      this.render();
    };
    el.querySelector("#dhikrResetBtn").onclick = () => {
      this.dhikrCount = 0;
      this.render();
    };
  }
}
