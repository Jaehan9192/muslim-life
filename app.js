(() => {
  const STORAGE_KEY = "muslim_life_25d_v3";
  const D = window.ML_DATA;
  const I18N = window.ML_I18N;

  const DEFAULT_STATE = () => ({
    lang: "ko",
    scene: "courtyard",
    lighting: "maghrib",
    sfx: false,
    day: 1,
    streak: 1,
    todayGold: 0,
    todayMeals: 0,
    gold: 280,
    barakah: 150,
    energy: 85,
    profile: {
      charName: "",
      spouseName: "",
      houseName: "",
      style: "f",
    },
    outfit: "f-cream",
    ownedOutfits: ["f-cream", "m-thobe"],
    wardrobeFilter: "f",
    prayersDone: ["fajr", "dhuhr"],
    familyMeters: { prayer: 75, family: 82, meal: 68, rest: 60 },
    plots: [
      { cropId: "dates", watered: 2 },
      { cropId: "mint", watered: 1 },
      { cropId: "pomegranate", watered: 1 },
      { cropId: null, watered: 0 },
    ],
    harvest: { dates: 2, mint: 2, pomegranate: 1, saffron: 1 },
    ownedDecor: ["prayer_rug", "fanous_lantern", "pergola_cushions", "fountain_sparkles"],
    placedDecor: ["prayer_rug", "fanous_lantern", "pergola_cushions"],
    celebrationJoy: 45,
    storyCompleted: [],
    storyChoices: {},
    pets: {
      horse_noor: { name: "", xp: 20, level: 1 },
      horse_safa: { name: "", xp: 10, level: 1 },
      cat_mishmish: { name: "", xp: 30, level: 1 },
    },
    quest: {
      wordIdx: 0,
      wordSolved: false,
      learnedWords: ["salam"],
      adabDone: false,
      practiceClaimed: false,
      didFamilyOrGarden: false,
      didDecorOrCeleb: false,
    },
  });

  let state = loadState();
  let toastTimer = null;
  let audioCtx = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE();
      const parsed = JSON.parse(raw);
      const base = DEFAULT_STATE();
      return Object.assign(base, parsed, {
        profile: Object.assign(base.profile, parsed.profile || {}),
        pets: Object.assign(base.pets, parsed.pets || {}),
        quest: Object.assign(base.quest, parsed.quest || {}),
        harvest: Object.assign(base.harvest, parsed.harvest || {}),
        familyMeters: Object.assign(base.familyMeters, parsed.familyMeters || {}),
      });
    } catch {
      return DEFAULT_STATE();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function t() {
    return I18N[state.lang] || I18N.ko;
  }

  function fmt(str, vars = {}) {
    if (!str) return "";
    return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ""));
  }

  function getCharName() {
    return (state.profile.charName || "").trim() || t().profile.defaultChar;
  }
  function getSpouseName() {
    return (state.profile.spouseName || "").trim() || t().profile.defaultSpouse;
  }
  function getHouseName() {
    return (state.profile.houseName || "").trim() || t().profile.defaultHouse;
  }
  function getPetName(petId) {
    const pData = D.pets.find((x) => x.id === petId);
    const saved = state.pets[petId] && state.pets[petId].name ? state.pets[petId].name.trim() : "";
    if (saved) return saved;
    return pData ? (pData.defaultNames[state.lang] || pData.defaultNames.en) : petId;
  }

  // Optional soft chime (strictly NO music, OFF by default)
  function playChime(freq = 587.33) {
    if (!state.sfx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.07, audioCtx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.32);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch {}
  }

  function showToast(msg) {
    const box = document.getElementById("toast-box");
    box.textContent = msg;
    box.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("show"), 2700);
  }

  function addResources({ gold = 0, barakah = 0, energy = 0 }) {
    if (gold > 0) state.todayGold += gold;
    state.gold = Math.max(0, state.gold + gold);
    state.barakah = Math.max(0, state.barakah + barakah);
    state.energy = Math.max(0, Math.min(100, state.energy + energy));
    saveState();
    renderHud();
  }

  function getOutfitObj(id) {
    return D.outfits.find((o) => o.id === id) || D.outfits[0];
  }

  function applyDirection() {
    const langObj = t();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = langObj.dir || "ltr";
  }

  function renderHud() {
    const lang = t();
    const outfit = getOutfitObj(state.outfit);
    document.getElementById("hud-avatar-img").src = outfit.avatar;
    document.getElementById("val-gold").textContent = state.gold;
    document.getElementById("val-barakah").textContent = state.barakah;
    document.getElementById("val-energy").textContent = state.energy;
    document.getElementById("sfx-icon").textContent = state.sfx ? "🔔" : "🔇";

    // Season 30-day badge & player name
    const dayText = state.day >= 30
      ? lang.season.eidBadge
      : fmt(lang.season.badge, { day: state.day });
    document.getElementById("day-badge-text").textContent = dayText;
    document.getElementById("day-mini-fill").style.width = Math.min(100, (state.day / 30) * 100) + "%";
    document.getElementById("hud-player-name").textContent = getCharName();

    // Quest badge count
    let remaining = 0;
    if (!state.quest.wordSolved) remaining++;
    if (!state.quest.adabDone) remaining++;
    if (!state.quest.practiceClaimed) remaining++;
    const badge = document.getElementById("quest-badge");
    badge.textContent = remaining;
    badge.style.display = remaining > 0 ? "grid" : "none";

    // Bottom dock labels
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const path = el.getAttribute("data-i18n").split(".");
      let cur = lang;
      for (const p of path) cur = cur && cur[p];
      if (typeof cur === "string") el.textContent = cur;
    });

    // Active dock button
    document.querySelectorAll(".dock-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.scene === state.scene);
    });

    renderPrayerRibbon();
  }

  function renderPrayerRibbon() {
    const lang = t();
    const ribbon = document.getElementById("prayer-ribbon");
    ribbon.innerHTML = "";
    D.prayers.forEach((p) => {
      const done = state.prayersDone.includes(p.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "prayer-chip" + (done ? " done" : "");
      btn.innerHTML =
        '<span class="pc-ico">' + p.icon + '</span>' +
        '<span class="pc-lbl">' + lang.prayers[p.id] + (done ? " ✓" : "") + "</span>";
      btn.addEventListener("click", () => {
        state.lighting = p.lighting;
        document.getElementById("scene-stage").dataset.lighting = state.lighting;
        if (!done) {
          state.prayersDone.push(p.id);
          state.familyMeters.prayer = Math.min(100, state.familyMeters.prayer + 10);
          addResources({ gold: p.rewardGold, barakah: p.rewardBarakah, energy: 6 });
          playChime(659.25);
          showToast(lang.common.prayerToast + " (+" + p.rewardGold + "🪙, +" + p.rewardBarakah + "🌿)");
          if (p.id === "isha") {
            setTimeout(() => openDailySummaryModal(), 450);
          }
        } else {
          saveState();
          playChime(523.25);
          showToast(lang.prayers[p.id] + " · " + lang.common.prayerToast);
        }
        renderPrayerRibbon();
      });
      ribbon.appendChild(btn);
    });
  }

  function switchScene(sceneId) {
    state.scene = sceneId;
    saveState();
    const stage = document.getElementById("scene-stage");
    stage.dataset.scene = sceneId;
    stage.dataset.lighting = state.lighting;

    const bg = document.getElementById("scene-bg");
    if (sceneId === "wardrobe") {
      bg.src = getOutfitObj(state.outfit).image;
    } else {
      bg.src = D.scenes[sceneId].bg;
    }

    renderHud();
    renderSceneLayer();
  }

  function renderSceneLayer() {
    const layer = document.getElementById("scene-interactive");
    layer.innerHTML = "";
    if (state.scene === "courtyard") renderCourtyard(layer);
    else if (state.scene === "family") renderFamily(layer);
    else if (state.scene === "home") renderHomeDecorator(layer);
    else if (state.scene === "wardrobe") renderWardrobe(layer);
    else if (state.scene === "celebration") renderCelebration(layer);
  }

  function countReadyPlots() {
    return state.plots.filter((pl) => {
      if (!pl.cropId) return false;
      const c = D.crops.find((x) => x.id === pl.cropId);
      return c && pl.watered >= c.waterNeeded;
    }).length;
  }

  function renderCourtyard(layer) {
    const lang = t();
    const readyCount = countReadyPlots();
    const spots = [
      { id: "bazaar", icon: "🧺", label: lang.hotspots.bazaar, x: 18, y: 31, onClick: openBazaarModal },
      {
        id: "horses", icon: "🐎", label: lang.hotspots.horses, x: 74, y: 36,
        onClick: () => openPetsModal("horse"),
      },
      {
        id: "fountain", icon: "⛲", label: lang.hotspots.fountain, x: 35, y: 54,
        onClick: () => {
          addResources({ energy: 18, barakah: 8 });
          playChime(587.33);
          showToast(lang.common.fountainToast);
        },
      },
      {
        id: "garden", icon: "🌱", label: lang.hotspots.garden, x: 18, y: 74,
        badge: readyCount > 0 ? String(readyCount) : "",
        onClick: openGardenModal,
      },
      {
        id: "picnic", icon: "🍲", label: lang.hotspots.cooking, x: 64, y: 69,
        onClick: () => openCookingModal(),
      },
    ];

    spots.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot";
      btn.style.left = s.x + "%";
      btn.style.top = s.y + "%";
      btn.innerHTML =
        '<span class="hotspot-orb">' + s.icon +
        (s.badge ? '<span class="hotspot-sub">' + s.badge + "</span>" : "") +
        '</span><span class="hotspot-tag">' + s.label + "</span>";
      btn.addEventListener("click", s.onClick);
      layer.appendChild(btn);
    });
  }

  function renderFamily(layer) {
    const lang = t();

    // Left quick action bar (Story, Cooking, Finish Day)
    const quickBar = document.createElement("div");
    quickBar.className = "family-quick-bar";

    const storyBtn = document.createElement("button");
    storyBtn.type = "button";
    storyBtn.className = "quick-pill-btn emerald-pill";
    storyBtn.innerHTML = "<span>❤️</span><span>" + lang.hotspots.story + " (" + state.storyCompleted.length + "/5)</span>";
    storyBtn.addEventListener("click", () => openStoryModal());
    quickBar.appendChild(storyBtn);

    const cookBtn = document.createElement("button");
    cookBtn.type = "button";
    cookBtn.className = "quick-pill-btn";
    cookBtn.innerHTML = "<span>🍲</span><span>" + lang.hotspots.cooking + "</span>";
    cookBtn.addEventListener("click", () => openCookingModal());
    quickBar.appendChild(cookBtn);

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "quick-pill-btn";
    nextBtn.innerHTML = "<span>🌙</span><span>" + lang.season.openSummary + "</span>";
    nextBtn.addEventListener("click", openDailySummaryModal);
    quickBar.appendChild(nextBtn);

    layer.appendChild(quickBar);

    // Right-side 4 status/action cards
    const rail = document.createElement("div");
    rail.className = "family-status-rail";
    const cards = [
      { key: "prayer", cls: "card-prayer", ico: "🕌", lbl: lang.family.prayer, toast: lang.family.toastQuran, barakah: 18, energy: 0 },
      { key: "family", cls: "card-family", ico: "👨‍👩‍👧‍👦", lbl: lang.family.family, toast: lang.family.toastLove, barakah: 15, energy: 4 },
      { key: "meal", cls: "card-meal", ico: "🍲", lbl: lang.family.meal, openCook: true },
      { key: "rest", cls: "card-rest", ico: "🌙", lbl: lang.family.rest, openSummary: true },
    ];
    cards.forEach((c) => {
      const val = state.familyMeters[c.key] ?? 70;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "status-card " + c.cls;
      btn.innerHTML =
        '<span class="sc-ico">' + c.ico + '</span>' +
        '<span class="sc-lbl">' + c.lbl + '</span>' +
        '<span class="status-bar-track"><span class="status-bar-fill" style="width:' + val + '%"></span></span>';
      btn.addEventListener("click", () => {
        if (c.openCook) {
          openCookingModal();
          return;
        }
        if (c.openSummary) {
          state.familyMeters.rest = Math.min(100, val + 15);
          addResources({ barakah: 6, energy: 20 });
          playChime(587.33);
          openDailySummaryModal();
          return;
        }
        state.familyMeters[c.key] = Math.min(100, val + 12);
        state.quest.didFamilyOrGarden = true;
        addResources({ barakah: c.barakah, energy: c.energy });
        playChime(659.25);
        showToast(c.toast);
        renderSceneLayer();
      });
      rail.appendChild(btn);
    });
    layer.appendChild(rail);

    // Floating thought/emote bubbles
    const bubbles = [
      { ico: "❤️", x: 30, y: 31, key: "family", toast: lang.family.toastLove, barakah: 15, energy: 4 },
      { ico: "🫖", x: 46, y: 42, key: "meal", openCook: true },
      { ico: "🧱", x: 54, y: 58, key: "family", toast: lang.family.toastBlocks, barakah: 12, energy: 5 },
      { ico: "📿", x: 28, y: 74, key: "prayer", toast: lang.family.toastQuran, barakah: 18, energy: 5 },
    ];
    bubbles.forEach((b, idx) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "thought-bubble";
      el.style.left = b.x + "%";
      el.style.top = b.y + "%";
      el.style.animationDelay = (idx * 0.45) + "s";
      el.textContent = b.ico;
      el.addEventListener("click", () => {
        if (b.openCook) {
          openCookingModal();
          return;
        }
        state.familyMeters[b.key] = Math.min(100, (state.familyMeters[b.key] || 60) + 10);
        state.quest.didFamilyOrGarden = true;
        addResources({ barakah: b.barakah, energy: b.energy });
        playChime(739.99);
        showToast(b.toast);
        renderSceneLayer();
      });
      layer.appendChild(el);
    });

    // Sleeping Tabby Cat Hotspot right on the Persian rug!
    const catBtn = document.createElement("button");
    catBtn.type = "button";
    catBtn.className = "hotspot";
    catBtn.style.left = "72%";
    catBtn.style.top = "75%";
    catBtn.innerHTML =
      '<span class="hotspot-orb">🐱</span>' +
      '<span class="hotspot-tag">' + getPetName("cat_mishmish") + " · " + lang.hotspots.cat + "</span>";
    catBtn.addEventListener("click", () => openPetsModal("cat"));
    layer.appendChild(catBtn);
  }

  function calcHarmony() {
    return state.placedDecor.reduce((sum, id) => {
      const it = D.decorItems.find((x) => x.id === id);
      return sum + (it ? it.harmony : 0);
    }, 30);
  }

  function handleDecorTap(item) {
    const lang = t();
    const owned = state.ownedDecor.includes(item.id);
    const placed = state.placedDecor.includes(item.id);
    if (!owned) {
      if (state.gold < item.price) {
        showToast(lang.home.toastNeedGold);
        return;
      }
      state.gold -= item.price;
      state.ownedDecor.push(item.id);
      state.placedDecor.push(item.id);
      state.quest.didDecorOrCeleb = true;
      addResources({ barakah: 15 });
      playChime(783.99);
      showToast(lang.home.toastPlaced + " (+" + item.harmony + " ✨)");
    } else if (placed) {
      state.placedDecor = state.placedDecor.filter((x) => x !== item.id);
      saveState();
      playChime(493.88);
      showToast(lang.home.toastRemoved);
    } else {
      state.placedDecor.push(item.id);
      state.quest.didDecorOrCeleb = true;
      saveState();
      playChime(659.25);
      showToast(lang.home.toastPlaced);
    }
    renderHud();
    renderSceneLayer();
  }

  function buildDecorFxElement(item) {
    const fx = document.createElement("div");
    fx.className = "decor-fx-item fx-" + item.fx;
    fx.style.left = item.x + "%";
    fx.style.top = item.y + "%";

    if (item.fx === "fanous_glow") {
      fx.innerHTML =
        '<div class="fx-halo"></div>' +
        '<svg class="fx-svg-lantern" viewBox="0 0 40 54" fill="none">' +
          '<line x1="20" y1="0" x2="20" y2="12" stroke="#f5d27b" stroke-width="2"/>' +
          '<path d="M12 18 L20 10 L28 18 Z" fill="#d49b35" stroke="#fff3c4" stroke-width="1.2"/>' +
          '<rect x="11" y="18" width="18" height="22" rx="4" fill="#ffe184" stroke="#b97d1d" stroke-width="1.8"/>' +
          '<circle cx="20" cy="29" r="5" fill="#fffbe6"/>' +
          '<path d="M13 40 L27 40 L24 47 L16 47 Z" fill="#b97d1d"/>' +
        '</svg>';
    } else if (item.fx === "pergola_lights") {
      fx.innerHTML =
        '<svg viewBox="0 0 160 44" fill="none">' +
          '<path d="M6 10 Q80 38 154 10" stroke="#f2cf7e" stroke-width="2" fill="none" opacity="0.9"/>' +
          '<circle class="fx-bulb" cx="22" cy="17" r="4.5" fill="#fff5b8"/>' +
          '<circle class="fx-bulb" cx="44" cy="24" r="4.5" fill="#ffd970"/>' +
          '<circle class="fx-bulb" cx="68" cy="28" r="5" fill="#fff7c8"/>' +
          '<circle class="fx-bulb" cx="92" cy="28" r="5" fill="#ffd970"/>' +
          '<circle class="fx-bulb" cx="116" cy="24" r="4.5" fill="#fff5b8"/>' +
          '<circle class="fx-bulb" cx="138" cy="17" r="4.5" fill="#ffd970"/>' +
        '</svg>';
    } else if (item.fx === "fountain_ripples") {
      fx.innerHTML =
        '<div class="fx-ripple"></div>' +
        '<div class="fx-ripple r2"></div>' +
        '<span class="fx-sparkle" style="left:16%;top:22%;">✦</span>' +
        '<span class="fx-sparkle" style="left:74%;top:28%;animation-delay:0.6s;">✦</span>' +
        '<span class="fx-sparkle" style="left:48%;top:8%;animation-delay:1.1s;">✧</span>';
    } else if (item.fx === "prayer_drapes") {
      fx.innerHTML =
        '<div class="fx-halo"></div>' +
        '<span class="fx-crescent">🌙</span>';
    } else if (item.fx === "kitchen_steam") {
      fx.innerHTML =
        '<div class="fx-halo"></div>' +
        '<div class="fx-steam-wisp"></div>' +
        '<div class="fx-steam-wisp w2"></div>' +
        '<div class="fx-steam-wisp w3"></div>';
    } else if (item.fx === "swing_vines") {
      fx.innerHTML =
        '<div class="fx-halo"></div>' +
        '<span class="fx-sparkle" style="left:18%;top:20%;">🌸</span>' +
        '<span class="fx-sparkle" style="left:75%;top:65%;animation-delay:0.8s;">✨</span>';
    } else if (item.fx === "arch_crescent") {
      fx.innerHTML =
        '<div class="fx-halo"></div>' +
        '<span class="fx-sparkle" style="left:46%;top:30%;font-size:18px;">🏮</span>';
    } else if (item.fx === "garden_blooms") {
      fx.innerHTML =
        '<span class="fx-bloom-dot" style="left:12%;top:24%;">🌹</span>' +
        '<span class="fx-bloom-dot" style="left:42%;top:12%;animation-delay:0.5s;">🌺</span>' +
        '<span class="fx-bloom-dot" style="left:72%;top:30%;animation-delay:1s;">🍎</span>' +
        '<span class="fx-bloom-dot" style="left:28%;top:58%;animation-delay:1.3s;">✨</span>' +
        '<span class="fx-bloom-dot" style="left:64%;top:62%;animation-delay:0.7s;">🌹</span>';
    }
    return fx;
  }

  function renderHomeDecorator(layer) {
    const lang = t();

    // Visible layered decor FX directly over the cutaway illustration
    const fxLayer = document.createElement("div");
    fxLayer.className = "decor-fx-layer";
    D.decorItems.forEach((item) => {
      if (state.placedDecor.includes(item.id)) {
        fxLayer.appendChild(buildDecorFxElement(item));
      }
    });
    layer.appendChild(fxLayer);

    const pill = document.createElement("div");
    pill.className = "harmony-pill";
    pill.innerHTML =
      "<span>✨</span><span>" + lang.home.harmony + ": " + calcHarmony() +
      "</span><span>· " + state.placedDecor.length + "/" + D.decorItems.length + "</span>";
    layer.appendChild(pill);

    // 8 Room decor pins on cutaway illustration
    D.decorItems.forEach((item) => {
      const placed = state.placedDecor.includes(item.id);
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "decor-pin " + (placed ? "placed" : "locked");
      pin.style.left = item.x + "%";
      pin.style.top = item.y + "%";
      pin.innerHTML =
        '<span class="decor-pin-orb">' + (placed ? item.icon : "+") + '</span>' +
        '<span class="decor-pin-lbl">' + lang.home.items[item.id] + "</span>";
      pin.addEventListener("click", () => handleDecorTap(item));
      layer.appendChild(pin);
    });

    // Bottom scrollable catalog bar
    const bar = document.createElement("div");
    bar.className = "decor-catalog-bar";
    D.decorItems.forEach((item) => {
      const owned = state.ownedDecor.includes(item.id);
      const placed = state.placedDecor.includes(item.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "decor-item-card" + (owned ? " owned" : "");
      const priceLabel = owned ? (placed ? lang.home.placed : lang.home.buy) : item.price + "🪙";
      card.innerHTML =
        '<span class="di-ico">' + item.icon + '</span>' +
        '<span class="di-name">' + lang.home.items[item.id] + '</span>' +
        '<span class="di-price">' + priceLabel + "</span>";
      card.addEventListener("click", () => handleDecorTap(item));
      bar.appendChild(card);
    });
    layer.appendChild(bar);
  }

  function renderWardrobe(layer) {
    const lang = t();
    const current = getOutfitObj(state.outfit);
    const meta = lang.wardrobe.outfits[current.id];

    const fCount = D.outfits.filter((o) => o.gender === "f").length;
    const mCount = D.outfits.filter((o) => o.gender === "m").length;

    // Right translucent wardrobe drawer with gender filter tabs & collection progress
    const drawer = document.createElement("div");
    drawer.className = "wardrobe-drawer";

    const title = document.createElement("div");
    title.className = "wardrobe-drawer-title";
    title.textContent = lang.wardrobe.title;
    drawer.appendChild(title);

    const col = document.createElement("div");
    col.className = "wardrobe-count";
    col.textContent = fmt(lang.wardrobe.collection, {
      owned: state.ownedOutfits.length,
      total: D.outfits.length,
    });
    drawer.appendChild(col);

    // Gender filter tabs
    const tabs = document.createElement("div");
    tabs.className = "wardrobe-tabs";
    [
      { g: "f", label: fmt(lang.wardrobe.filterF, { n: fCount }) },
      { g: "m", label: fmt(lang.wardrobe.filterM, { n: mCount }) },
    ].forEach((tb) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "w-tab-btn" + (state.wardrobeFilter === tb.g ? " active" : "");
      b.textContent = tb.label;
      b.addEventListener("click", () => {
        state.wardrobeFilter = tb.g;
        saveState();
        renderSceneLayer();
      });
      tabs.appendChild(b);
    });
    drawer.appendChild(tabs);

    // Filtered outfit cards
    D.outfits.filter((o) => o.gender === state.wardrobeFilter).forEach((o) => {
      const om = lang.wardrobe.outfits[o.id];
      const owned = state.ownedOutfits.includes(o.id) || o.price === 0;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "outfit-card" + (o.id === state.outfit ? " selected" : "") + (!owned ? " locked" : "");
      card.innerHTML =
        '<img src="' + o.avatar + '" alt="' + om.name + '" />' +
        '<span class="oc-name">' + om.name + '</span>' +
        (owned
          ? '<span class="oc-swatch" style="background:' + o.swatch + '"></span>'
          : '<span class="oc-price-tag">🔒 ' + o.price + "🪙</span>");
      card.addEventListener("click", () => {
        if (!owned) {
          if (state.gold < o.price) {
            showToast(lang.wardrobe.needGold);
            return;
          }
          state.gold -= o.price;
          state.ownedOutfits.push(o.id);
          state.outfit = o.id;
          saveState();
          document.getElementById("scene-bg").src = o.image;
          playChime(783.99);
          showToast(lang.wardrobe.unlockedToast);
          renderHud();
          renderSceneLayer();
          return;
        }
        state.outfit = o.id;
        saveState();
        document.getElementById("scene-bg").src = o.image;
        playChime(698.46);
        showToast(lang.wardrobe.toastSwapped);
        renderHud();
        renderSceneLayer();
      });
      drawer.appendChild(card);
    });
    layer.appendChild(drawer);

    // Compact style info card at bottom-left
    const info = document.createElement("div");
    info.className = "wardrobe-info-card";
    info.innerHTML =
      '<div class="wi-title">' + meta.name + " · " + lang.wardrobe.wearing + '</div>' +
      '<div class="wi-desc">' + meta.desc + "</div>";
    layer.appendChild(info);
  }

  function renderCelebration(layer) {
    const lang = t();
    const banner = document.createElement("div");
    banner.className = "celebration-banner";
    banner.innerHTML =
      '<div class="celeb-top"><span>🏮 ' + lang.celebration.title + '</span><span>' + state.celebrationJoy + '%</span></div>' +
      '<div class="celeb-bar"><div class="celeb-bar-fill" style="width:' + state.celebrationJoy + '%"></div></div>';
    layer.appendChild(banner);

    // Link directly to 5-step Halal Nikah / Family Story
    const storyPill = document.createElement("button");
    storyPill.type = "button";
    storyPill.className = "quick-pill-btn emerald-pill";
    storyPill.style.position = "absolute";
    storyPill.style.top = "202px";
    storyPill.style.insetInlineStart = "10px";
    storyPill.innerHTML = "<span>❤️</span><span>" + lang.hotspots.story + " (" + state.storyCompleted.length + "/5)</span>";
    storyPill.addEventListener("click", () => openStoryModal());
    layer.appendChild(storyPill);

    const rail = document.createElement("div");
    rail.className = "celebration-rail";
    const actions = [
      { id: "dua", ico: "🤲", lbl: lang.celebration.actions.dua, gold: 0, barakah: 20, joy: 15 },
      { id: "gifts", ico: "🎁", lbl: lang.celebration.actions.gifts, gold: 5, barakah: 18, joy: 15 },
      { id: "sweets", ico: "🍰", lbl: lang.celebration.actions.sweets, gold: 15, barakah: 10, joy: 12 },
      { id: "photo", ico: "📸", lbl: lang.celebration.actions.photo, gold: 10, barakah: 12, joy: 18, isPhoto: true },
    ];
    actions.forEach((a) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "celeb-btn";
      btn.innerHTML = '<span class="cb-ico">' + a.ico + '</span><span>' + a.lbl + "</span>";
      btn.addEventListener("click", () => {
        state.celebrationJoy = Math.min(100, state.celebrationJoy + a.joy);
        state.quest.didDecorOrCeleb = true;
        addResources({ gold: a.gold, barakah: a.barakah });
        playChime(783.99);
        if (a.isPhoto) {
          const flash = document.getElementById("camera-flash");
          flash.classList.add("flash");
          setTimeout(() => flash.classList.remove("flash"), 260);
          openKeepsakeModal();
        } else {
          showToast(lang.celebration.toasts[a.id]);
        }
        renderSceneLayer();
      });
      rail.appendChild(btn);
    });
    layer.appendChild(rail);
  }

  // ======================== MODALS ========================

  function openModal(title, renderFn) {
    document.getElementById("modal-title").textContent = title;
    const body = document.getElementById("modal-body");
    body.innerHTML = "";
    renderFn(body);
    const backdrop = document.getElementById("modal-backdrop");
    backdrop.classList.remove("hidden");
    backdrop.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const backdrop = document.getElementById("modal-backdrop");
    backdrop.classList.add("hidden");
    backdrop.setAttribute("aria-hidden", "true");
  }

  // 1. Character & Family Profile Editor
  function openProfileModal() {
    const lang = t();
    openModal(lang.profile.title, (body) => {
      const card = document.createElement("div");
      card.className = "modal-card";
      card.innerHTML =
        '<div><label class="profile-field-label">' + lang.profile.charName + '</label>' +
        '<input id="inp-char" class="profile-input" type="text" maxlength="20" value="' + getCharName().replace(/"/g, "&quot;") + '" /></div>' +
        '<div><label class="profile-field-label">' + lang.profile.spouseName + '</label>' +
        '<input id="inp-spouse" class="profile-input" type="text" maxlength="20" value="' + getSpouseName().replace(/"/g, "&quot;") + '" /></div>' +
        '<div><label class="profile-field-label">' + lang.profile.houseName + '</label>' +
        '<input id="inp-house" class="profile-input" type="text" maxlength="26" value="' + getHouseName().replace(/"/g, "&quot;") + '" /></div>';

      const styleWrap = document.createElement("div");
      styleWrap.innerHTML = '<label class="profile-field-label">' + lang.profile.styleLabel + "</label>";
      const styleGrid = document.createElement("div");
      styleGrid.className = "grid-2";
      [
        { k: "f", label: lang.profile.styleF },
        { k: "m", label: lang.profile.styleM },
      ].forEach((opt) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "lang-btn" + (state.profile.style === opt.k ? " active" : "");
        b.textContent = opt.label;
        b.addEventListener("click", () => {
          state.profile.style = opt.k;
          state.wardrobeFilter = opt.k;
          // Auto-switch to starter outfit of chosen gender if current is other gender
          const curOutfit = getOutfitObj(state.outfit);
          if (curOutfit.gender !== opt.k) {
            state.outfit = opt.k === "f" ? "f-cream" : "m-thobe";
          }
          saveState();
          renderHud();
          openProfileModal();
        });
        styleGrid.appendChild(b);
      });
      styleWrap.appendChild(styleGrid);
      card.appendChild(styleWrap);

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn-primary";
      saveBtn.textContent = lang.profile.save;
      saveBtn.addEventListener("click", () => {
        state.profile.charName = document.getElementById("inp-char").value.trim();
        state.profile.spouseName = document.getElementById("inp-spouse").value.trim();
        state.profile.houseName = document.getElementById("inp-house").value.trim();
        saveState();
        renderHud();
        renderSceneLayer();
        playChime(783.99);
        showToast(lang.profile.savedToast);
        closeModal();
      });
      card.appendChild(saveBtn);

      const wdBtn = document.createElement("button");
      wdBtn.type = "button";
      wdBtn.className = "btn-secondary";
      wdBtn.textContent = lang.profile.openWardrobe;
      wdBtn.addEventListener("click", () => {
        closeModal();
        switchScene("wardrobe");
      });
      card.appendChild(wdBtn);

      body.appendChild(card);
    });
  }

  // 2. 30-Day Ramadan Daily Summary & Next Day Transition
  function openDailySummaryModal() {
    const lang = t();
    const isEid = state.day >= 30;
    const title = isEid ? lang.season.eidTitle : fmt(lang.season.title, { day: state.day });
    openModal(title, (body) => {
      const sub = document.createElement("div");
      sub.className = "modal-card";
      sub.innerHTML =
        '<div style="font-size:12.5px;font-weight:700;color:var(--emerald-deep);">' +
        fmt(lang.season.subtitle, { house: getHouseName() }) + "</div>" +
        '<div class="cook-progress-track" style="background:#e6d5b2;border-color:var(--gold);">' +
        '<div class="cook-progress-fill" style="width:' + Math.min(100, (state.day / 30) * 100) + '%"></div></div>';
      body.appendChild(sub);

      const stats = document.createElement("div");
      stats.className = "stat-grid";
      [
        { val: state.prayersDone.length + " / 5", lbl: lang.season.prayersStat },
        { val: String(state.todayMeals), lbl: lang.season.mealsStat },
        { val: "+" + state.todayGold + "🪙", lbl: lang.season.goldStat },
        { val: state.streak + " 🔥", lbl: lang.season.streakStat },
      ].forEach((st) => {
        const tile = document.createElement("div");
        tile.className = "stat-tile";
        tile.innerHTML = '<div class="stat-tile-val">' + st.val + '</div><div class="stat-tile-lbl">' + st.lbl + "</div>";
        stats.appendChild(tile);
      });
      body.appendChild(stats);

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "btn-primary";
      nextBtn.textContent = isEid
        ? lang.season.eidRestartBtn
        : fmt(lang.season.nextDayBtn, { next: state.day + 1 });
      nextBtn.addEventListener("click", () => {
        if (isEid) {
          state.day = 1;
          addResources({ gold: 100, barakah: 80, energy: 100 });
          showToast(lang.season.eidToast);
        } else {
          state.day += 1;
          state.streak += 1;
          state.todayGold = 0;
          state.todayMeals = 0;
          state.prayersDone = [];
          state.lighting = "fajr";
          document.getElementById("scene-stage").dataset.lighting = "fajr";
          state.energy = 100;
          // Grow all planted crops by +1 water automatically overnight
          state.plots.forEach((pl) => {
            if (pl.cropId) pl.watered += 1;
          });
          // Refresh daily quests
          state.quest.wordIdx = (state.quest.wordIdx + 1) % D.arabicWords.length;
          state.quest.wordSolved = false;
          state.quest.adabDone = false;
          state.quest.practiceClaimed = false;
          state.quest.didFamilyOrGarden = false;
          state.quest.didDecorOrCeleb = false;
          saveState();
          showToast(fmt(lang.season.nextDayToast, { day: state.day }));
        }
        playChime(783.99);
        renderHud();
        renderSceneLayer();
        closeModal();
      });
      body.appendChild(nextBtn);
    });
  }

  // 3. Interactive Iftar Cooking Mini-Game (5 Recipes, 3-Step Tactile Flow)
  function openCookingModal(activeRecipe = null, step = 0, stirProgress = 0) {
    if (activeRecipe && typeof activeRecipe.id !== "string") activeRecipe = null;
    const lang = t();
    openModal(lang.cooking.title, (body) => {
      if (!activeRecipe) {
        const intro = document.createElement("div");
        intro.style.cssText = "font-size:12px;color:#5b4c39;font-weight:700;";
        intro.textContent = lang.cooking.subtitle;
        body.appendChild(intro);

        D.recipes.forEach((r) => {
          const rm = lang.cooking.recipes[r.id];
          const cropName = lang.garden.crops[r.ingredient];
          const have = state.harvest[r.ingredient] || 0;
          const card = document.createElement("div");
          card.className = "recipe-card";
          card.innerHTML =
            '<div style="font-size:28px;">' + r.icon + '</div>' +
            '<div class="recipe-info">' +
              '<div class="recipe-name">' + rm.name + '</div>' +
              '<div class="recipe-desc">' + rm.desc + '</div>' +
              '<div class="recipe-meta">' + cropName + " (" + lang.cooking.haveIng + ": " + have + ") · +" + r.rewardGold + "🪙 +" + r.rewardBarakah + "🌿</div>" +
            "</div>";

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = have > 0 ? "btn-primary" : "btn-secondary";
          btn.style.cssText = "width:auto;padding:7px 10px;font-size:11px;white-space:nowrap;";
          btn.textContent = have > 0 ? lang.cooking.useHarvest : fmt(lang.cooking.buyAndCook, { cost: r.buyCost });
          btn.addEventListener("click", () => {
            if (have > 0) {
              state.harvest[r.ingredient] -= 1;
              saveState();
              playChime(587.33);
              openCookingModal(r, 1, 0);
            } else {
              if (state.gold < r.buyCost) {
                showToast(lang.cooking.needGold);
                return;
              }
              state.gold -= r.buyCost;
              saveState();
              renderHud();
              playChime(587.33);
              openCookingModal(r, 1, 0);
            }
          });
          card.appendChild(btn);
          body.appendChild(card);
        });
        return;
      }

      // Active 3-step tactile cooking sequence
      const rm = lang.cooking.recipes[activeRecipe.id];
      const stage = document.createElement("div");
      stage.className = "cook-stage-box";

      const pills = document.createElement("div");
      pills.className = "cook-step-pills";
      [1, 2, 3].forEach((n) => {
        const sp = document.createElement("span");
        sp.className = "cook-step-pill" + (step === n ? " active" : step > n ? " done" : "");
        sp.textContent = step > n ? "✓ " + n : String(n);
        pills.appendChild(sp);
      });
      stage.appendChild(pills);

      const orb = document.createElement("div");
      orb.className = "cook-pot-orb";
      orb.textContent = step === 1 ? "🔪" : step === 2 ? "🍲" : activeRecipe.icon;
      stage.appendChild(orb);

      const titleEl = document.createElement("div");
      titleEl.style.cssText = "font-size:15px;font-weight:900;color:var(--gold-light);";
      titleEl.textContent =
        step === 1 ? lang.cooking.step1Title :
        step === 2 ? lang.cooking.step2Title :
        step === 3 ? lang.cooking.step3Title : lang.cooking.doneTitle;
      stage.appendChild(titleEl);

      const descEl = document.createElement("div");
      descEl.style.cssText = "font-size:12px;color:var(--cream);opacity:0.92;";
      descEl.textContent =
        step === 1 ? lang.cooking.step1Desc :
        step === 2 ? lang.cooking.step2Desc :
        step === 3 ? lang.cooking.step3Desc : rm.name + " · +" + activeRecipe.rewardGold + "🪙 +" + activeRecipe.rewardBarakah + "🌿";
      stage.appendChild(descEl);

      if (step === 2) {
        const track = document.createElement("div");
        track.className = "cook-progress-track";
        const fill = document.createElement("div");
        fill.className = "cook-progress-fill";
        fill.style.width = stirProgress + "%";
        track.appendChild(fill);
        stage.appendChild(track);
      }

      const actBtn = document.createElement("button");
      actBtn.type = "button";
      actBtn.className = "btn-primary";
      actBtn.style.background = "linear-gradient(135deg,#e2ae48,#c78c24)";
      actBtn.style.color = "#1f1407";

      if (step === 1) {
        actBtn.textContent = lang.cooking.step1Btn;
        actBtn.addEventListener("click", () => {
          playChime(659.25);
          openCookingModal(activeRecipe, 2, 0);
        });
      } else if (step === 2) {
        actBtn.textContent = lang.cooking.step2Btn + " (" + stirProgress + "%)";
        actBtn.addEventListener("click", () => {
          const nextP = Math.min(100, stirProgress + 34);
          playChime(587.33 + nextP * 2);
          if (nextP >= 100) {
            openCookingModal(activeRecipe, 3, 100);
          } else {
            openCookingModal(activeRecipe, 2, nextP);
          }
        });
      } else if (step === 3) {
        actBtn.textContent = lang.cooking.step3Btn;
        actBtn.addEventListener("click", () => {
          state.todayMeals += 1;
          state.familyMeters.meal = Math.min(100, (state.familyMeters.meal || 68) + activeRecipe.mealBoost);
          state.familyMeters.family = Math.min(100, (state.familyMeters.family || 80) + 10);
          state.quest.didFamilyOrGarden = true;
          addResources({ gold: activeRecipe.rewardGold, barakah: activeRecipe.rewardBarakah, energy: 8 });
          playChime(880);
          showToast(fmt(lang.cooking.doneToast, {
            dish: rm.name,
            gold: activeRecipe.rewardGold,
            barakah: activeRecipe.rewardBarakah,
          }));
          renderSceneLayer();
          openCookingModal(activeRecipe, 4, 100);
        });
      } else {
        actBtn.textContent = lang.cooking.cookAgain;
        actBtn.addEventListener("click", () => openCookingModal(null, 0, 0));
      }
      stage.appendChild(actBtn);
      body.appendChild(stage);
    });
  }

  // 4. 5-Step Halal Nikah -> Newlywed -> Parenting Family Story
  function openStoryModal(activeChapterId = null) {
    if (typeof activeChapterId !== "string") activeChapterId = null;
    const lang = t();
    const vars = { char: getCharName(), spouse: getSpouseName(), house: getHouseName() };

    openModal(lang.story.title, (body) => {
      if (activeChapterId) {
        const ch = D.storyChapters.find((x) => x.id === activeChapterId);
        const cm = lang.story.chapters[ch.id];
        const done = state.storyCompleted.includes(ch.id);

        const card = document.createElement("div");
        card.className = "story-chapter-card" + (done ? " completed" : "");
        card.innerHTML =
          '<div style="font-size:14px;font-weight:900;color:var(--emerald-deep);">' + ch.icon + " " + cm.title + "</div>" +
          '<div class="story-text">' + fmt(cm.text, vars) + "</div>";

        if (done) {
          const out = document.createElement("div");
          out.className = "story-outcome";
          out.textContent = "✨ " + fmt(cm.outcome, vars);
          card.appendChild(out);
        } else {
          cm.choices.forEach((choiceText, idx) => {
            const cBtn = document.createElement("button");
            cBtn.type = "button";
            cBtn.className = "btn-secondary";
            cBtn.style.textAlign = "start";
            cBtn.textContent = "🌿 " + choiceText;
            cBtn.addEventListener("click", () => {
              state.storyCompleted.push(ch.id);
              state.storyChoices[ch.id] = idx;
              state.quest.didDecorOrCeleb = true;
              addResources({ gold: ch.rewardGold, barakah: ch.rewardBarakah });
              playChime(880);
              showToast(fmt(lang.story.memoryAwarded, { gold: ch.rewardGold, barakah: ch.rewardBarakah }));
              renderSceneLayer();
              openStoryModal(ch.id);
            });
            card.appendChild(cBtn);
          });
        }

        if (ch.linksToScene === "celebration") {
          const goBtn = document.createElement("button");
          goBtn.type = "button";
          goBtn.className = "btn-primary";
          goBtn.textContent = lang.story.goCelebration;
          goBtn.addEventListener("click", () => {
            closeModal();
            switchScene("celebration");
          });
          card.appendChild(goBtn);
        }

        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "btn-secondary";
        backBtn.textContent = "← " + lang.story.title;
        backBtn.addEventListener("click", () => openStoryModal(null));
        card.appendChild(backBtn);

        body.appendChild(card);
        return;
      }

      const sub = document.createElement("div");
      sub.style.cssText = "font-size:12px;color:#5b4c39;font-weight:700;";
      sub.textContent = fmt(lang.story.subtitle, vars);
      body.appendChild(sub);

      D.storyChapters.forEach((ch) => {
        const cm = lang.story.chapters[ch.id];
        const done = state.storyCompleted.includes(ch.id);
        const unlocked = done || state.barakah >= ch.reqBarakah;

        const card = document.createElement("div");
        card.className = "story-chapter-card" + (done ? " completed" : !unlocked ? " locked" : "");

        const row = document.createElement("div");
        row.className = "row-between";
        row.innerHTML =
          '<div style="font-size:13px;font-weight:800;color:var(--emerald-deep);">' + ch.icon + " " + cm.title + "</div>" +
          '<div style="font-size:11px;font-weight:800;color:' + (done ? "var(--emerald)" : "#7b6240") + ';">' +
          (done ? lang.story.completed : unlocked ? "+" + ch.rewardGold + "🪙" : "🔒 " + fmt(lang.story.lockedReq, { req: ch.reqBarakah })) +
          "</div>";
        card.appendChild(row);

        if (unlocked) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = done ? "btn-secondary" : "btn-primary";
          btn.textContent = done ? lang.story.replay : lang.story.start;
          btn.addEventListener("click", () => openStoryModal(ch.id));
          card.appendChild(btn);
        }
        body.appendChild(card);
      });
    });
  }

  // 5. Pet Naming & Bonding Modal (Courtyard Horses + Indoor Tabby Cat)
  function openPetsModal(focusType = "all") {
    const lang = t();
    openModal(lang.pets.title, (body) => {
      const sub = document.createElement("div");
      sub.style.cssText = "font-size:12px;color:#5b4c39;font-weight:700;";
      sub.textContent = lang.pets.subtitle;
      body.appendChild(sub);

      // Show focused pet(s) first, then the rest
      const sorted = [...D.pets].sort((a, b) => {
        if (focusType === "cat") return a.type === "cat" ? -1 : 1;
        if (focusType === "horse") return a.type === "horse" ? -1 : 1;
        return 0;
      });

      sorted.forEach((p) => {
        const ps = state.pets[p.id] || { name: "", xp: 0, level: 1 };
        const pName = getPetName(p.id);
        const hearts = "♥".repeat(ps.level) + "♡".repeat(Math.max(0, 5 - ps.level));

        const card = document.createElement("div");
        card.className = "pet-card";
        card.innerHTML =
          '<div class="pet-top-row">' +
            '<div class="pet-avatar-orb">' + p.icon + '</div>' +
            '<div style="flex:1;">' +
              '<div class="row-between">' +
                '<strong style="font-size:14px;color:var(--emerald-deep);">' + pName + '</strong>' +
                '<span class="pet-hearts">' + hearts + '</span>' +
              '</div>' +
              '<div style="font-size:11px;color:#6c573c;margin:2px 0 4px;">' +
                (p.type === "cat" ? lang.pets.catDesc : lang.pets.horseDesc) + " · " + fmt(lang.pets.level, { lv: ps.level }) +
              '</div>' +
              '<div class="pet-xp-track"><div class="pet-xp-fill" style="width:' + (ps.xp % 100) + '%"></div></div>' +
            '</div>' +
          '</div>';

        // Rename input row
        const renRow = document.createElement("div");
        renRow.className = "pet-rename-row";
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "profile-input";
        inp.style.padding = "6px 9px";
        inp.style.fontSize = "12px";
        inp.maxLength = 16;
        inp.value = pName;
        inp.placeholder = lang.pets.renameLabel;

        const saveNmBtn = document.createElement("button");
        saveNmBtn.type = "button";
        saveNmBtn.className = "btn-secondary";
        saveNmBtn.style.cssText = "width:auto;padding:6px 10px;font-size:11px;white-space:nowrap;";
        saveNmBtn.textContent = lang.pets.renameSave;
        saveNmBtn.addEventListener("click", () => {
          const val = inp.value.trim();
          if (!val) return;
          state.pets[p.id].name = val;
          saveState();
          playChime(698.46);
          showToast(fmt(lang.pets.renamedToast, { name: val }));
          renderSceneLayer();
          openPetsModal(focusType);
        });
        renRow.appendChild(inp);
        renRow.appendChild(saveNmBtn);
        card.appendChild(renRow);

        // 3 Bonding actions: Feed / Brush / Play
        const actRow = document.createElement("div");
        actRow.className = "pet-actions-row";
        [
          { label: lang.pets.feed, xp: 35, barakah: 12 },
          { label: lang.pets.brush, xp: 30, barakah: 10 },
          { label: lang.pets.play, xp: 40, barakah: 14 },
        ].forEach((act) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn-primary";
          b.style.cssText = "padding:7px 4px;font-size:11px;";
          b.textContent = act.label;
          b.addEventListener("click", () => {
            ps.xp += act.xp;
            let leveledUp = false;
            if (ps.xp >= 100 && ps.level < 5) {
              ps.xp -= 100;
              ps.level += 1;
              leveledUp = true;
            }
            state.pets[p.id] = ps;
            state.quest.didFamilyOrGarden = true;
            addResources({ barakah: act.barakah });
            playChime(leveledUp ? 880 : 659.25);
            showToast(leveledUp
              ? fmt(lang.pets.levelUpToast, { name: getPetName(p.id), lv: ps.level })
              : fmt(lang.pets.actionToast, { name: getPetName(p.id), barakah: act.barakah }));
            openPetsModal(focusType);
          });
          actRow.appendChild(b);
        });
        card.appendChild(actRow);
        body.appendChild(card);
      });
    });
  }

  function openKeepsakeModal() {
    const lang = t();
    openModal(lang.celebration.keepsakeTitle, (body) => {
      const box = document.createElement("div");
      box.className = "keepsake-box";
      box.innerHTML =
        '<img src="assets/scene-celebration.jpg" alt="Keepsake" />' +
        '<div class="keepsake-caption">' + getCharName() + " & " + getSpouseName() + " · " + lang.celebration.keepsakeCaption + "</div>";
      body.appendChild(box);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-primary";
      btn.textContent = lang.celebration.keepsakeBtn;
      btn.addEventListener("click", closeModal);
      body.appendChild(btn);
    });
  }

  function openGardenModal() {
    const lang = t();
    openModal(lang.garden.title, (body) => {
      const invCard = document.createElement("div");
      invCard.className = "modal-card";
      const invRow = document.createElement("div");
      invRow.className = "journal-chips";
      D.crops.forEach((c) => {
        const chip = document.createElement("span");
        chip.className = "journal-chip";
        chip.textContent = c.icon + " " + lang.garden.crops[c.id] + ": " + (state.harvest[c.id] || 0);
        invRow.appendChild(chip);
      });
      invCard.appendChild(invRow);
      body.appendChild(invCard);

      const grid = document.createElement("div");
      grid.className = "grid-2";
      state.plots.forEach((pl, idx) => {
        const card = document.createElement("div");
        card.className = "modal-card";
        if (!pl.cropId) {
          const ttl = document.createElement("div");
          ttl.style.cssText = "font-size:12px;font-weight:800;color:var(--emerald-deep);";
          ttl.textContent = lang.garden.empty;
          card.appendChild(ttl);
          D.crops.slice(0, 2).forEach((c) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-secondary";
            b.style.fontSize = "11px";
            b.textContent = c.icon + " " + lang.garden.crops[c.id] + " (" + c.seedCost + "🪙)";
            b.addEventListener("click", () => {
              if (state.gold < c.seedCost) {
                showToast(lang.home.toastNeedGold);
                return;
              }
              state.gold -= c.seedCost;
              state.plots[idx] = { cropId: c.id, watered: 0 };
              saveState();
              playChime(587.33);
              renderHud();
              renderSceneLayer();
              openGardenModal();
            });
            card.appendChild(b);
          });
        } else {
          const c = D.crops.find((x) => x.id === pl.cropId);
          const ready = pl.watered >= c.waterNeeded;
          card.innerHTML =
            '<div style="font-size:24px;text-align:center;">' + c.icon + '</div>' +
            '<div style="font-size:12px;font-weight:800;text-align:center;color:var(--emerald-deep);">' + lang.garden.crops[c.id] + '</div>' +
            '<div style="font-size:11px;text-align:center;color:#665;">' + (ready ? lang.garden.ready : lang.garden.growing + " (" + pl.watered + "/" + c.waterNeeded + ")") + "</div>";
          const act = document.createElement("button");
          act.type = "button";
          act.className = "btn-primary";
          act.style.fontSize = "11.5px";
          act.textContent = ready ? lang.garden.harvestBtn : lang.garden.waterBtn;
          act.addEventListener("click", () => {
            if (ready) {
              state.harvest[c.id] = (state.harvest[c.id] || 0) + 1;
              state.plots[idx] = { cropId: null, watered: 0 };
              state.quest.didFamilyOrGarden = true;
              addResources({ gold: 10, barakah: 10 });
              playChime(783.99);
              showToast(lang.garden.toastHarvest);
            } else {
              pl.watered += 1;
              saveState();
              playChime(659.25);
              showToast(lang.garden.toastWater);
            }
            renderSceneLayer();
            openGardenModal();
          });
          card.appendChild(act);
        }
        grid.appendChild(card);
      });
      body.appendChild(grid);
    });
  }

  function openBazaarModal() {
    const lang = t();
    openModal(lang.bazaar.title, (body) => {
      const sellCard = document.createElement("div");
      sellCard.className = "modal-card";
      sellCard.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.bazaar.sellTitle + "</div>";
      const sellGrid = document.createElement("div");
      sellGrid.className = "grid-2";
      D.crops.forEach((c) => {
        const count = state.harvest[c.id] || 0;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-secondary";
        b.disabled = count <= 0;
        b.style.fontSize = "11.5px";
        b.textContent = c.icon + " " + lang.garden.crops[c.id] + " ×" + count + " (+" + c.sellPrice + "🪙)";
        b.addEventListener("click", () => {
          state.harvest[c.id] -= 1;
          addResources({ gold: c.sellPrice, barakah: 5 });
          playChime(739.99);
          showToast(lang.bazaar.toastSold + " (+" + c.sellPrice + "🪙)");
          openBazaarModal();
        });
        sellGrid.appendChild(b);
      });
      sellCard.appendChild(sellGrid);
      body.appendChild(sellCard);

      const buyCard = document.createElement("div");
      buyCard.className = "modal-card";
      buyCard.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.bazaar.buyTitle + "</div>";
      const buyGrid = document.createElement("div");
      buyGrid.className = "grid-2";
      D.bazaarItems.forEach((it) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-primary";
        b.style.fontSize = "11.5px";
        b.textContent = it.icon + " " + lang.bazaar.items[it.id] + " (" + it.price + "🪙)";
        b.addEventListener("click", () => {
          if (state.gold < it.price) {
            showToast(lang.home.toastNeedGold);
            return;
          }
          state.gold -= it.price;
          addResources({ energy: it.energyBoost, barakah: it.barakahBoost });
          playChime(698.46);
          showToast(lang.bazaar.toastBought + " (+" + it.energyBoost + "🏮, +" + it.barakahBoost + "🌿)");
          openBazaarModal();
        });
        buyGrid.appendChild(b);
      });
      buyCard.appendChild(buyGrid);
      body.appendChild(buyCard);
    });
  }

  function openQuestsModal() {
    const lang = t();
    openModal(lang.quests.title, (body) => {
      // 1. Verified DOM Arabic Word Quiz
      const w = D.arabicWords[state.quest.wordIdx % D.arabicWords.length];
      const wordCard = document.createElement("div");
      wordCard.className = "modal-card";
      wordCard.innerHTML =
        '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.quests.wordTitle + '</div>' +
        '<div class="arabic-word-box">' +
          '<div class="arabic-script" lang="ar" dir="rtl">' + w.arabic + '</div>' +
          '<div class="arabic-translit">' + w.translit + "</div>" +
        '</div>' +
        '<div style="font-size:12px;color:#554837;">' + lang.quests.wordPrompt + "</div>";

      if (state.quest.wordSolved) {
        const doneEl = document.createElement("div");
        doneEl.style.cssText = "font-size:12px;font-weight:800;color:var(--emerald);";
        doneEl.textContent = lang.quests.wordCorrect;
        wordCard.appendChild(doneEl);
      } else {
        const choices = document.createElement("div");
        choices.className = "quiz-choices";
        lang.quests.wordChoices[w.id].forEach((choiceLbl, idx) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn-secondary";
          b.textContent = choiceLbl;
          b.addEventListener("click", () => {
            if (idx === w.correctIdx) {
              state.quest.wordSolved = true;
              if (!state.quest.learnedWords.includes(w.id)) state.quest.learnedWords.push(w.id);
              addResources({ gold: 25, barakah: 20 });
              playChime(783.99);
              showToast(lang.quests.wordCorrect);
              openQuestsModal();
            } else {
              playChime(440);
              showToast(lang.quests.wordTryAgain);
            }
          });
          choices.appendChild(b);
        });
        wordCard.appendChild(choices);
      }

      const jLabel = document.createElement("div");
      jLabel.style.cssText = "font-size:11px;font-weight:800;color:var(--emerald-deep);margin-top:4px;";
      jLabel.textContent = lang.quests.journalLabel;
      wordCard.appendChild(jLabel);
      const jChips = document.createElement("div");
      jChips.className = "journal-chips";
      state.quest.learnedWords.forEach((wid) => {
        const wd = D.arabicWords.find((x) => x.id === wid);
        if (!wd) return;
        const sp = document.createElement("span");
        sp.className = "journal-chip";
        sp.textContent = wd.arabic + " · " + wd.translit;
        jChips.appendChild(sp);
      });
      wordCard.appendChild(jChips);
      body.appendChild(wordCard);

      // 2. Adab Story
      const adabCard = document.createElement("div");
      adabCard.className = "modal-card";
      adabCard.innerHTML =
        '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.quests.adabTitle + '</div>' +
        '<div style="font-size:12px;color:#4a3d2d;line-height:1.45;">' + lang.quests.adabStory + "</div>";
      if (state.quest.adabDone) {
        const d = document.createElement("div");
        d.style.cssText = "font-size:12px;font-weight:800;color:var(--emerald);";
        d.textContent = lang.quests.adabDone;
        adabCard.appendChild(d);
      } else {
        [lang.quests.adabC1, lang.quests.adabC2].forEach((txt) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn-secondary";
          b.textContent = txt;
          b.addEventListener("click", () => {
            state.quest.adabDone = true;
            addResources({ gold: 20, barakah: 25 });
            playChime(739.99);
            showToast(lang.quests.adabDone);
            openQuestsModal();
          });
          adabCard.appendChild(b);
        });
      }
      body.appendChild(adabCard);

      // 3. Daily Practice Checklist
      const p1 = state.prayersDone.length >= 1;
      const p2 = state.quest.didFamilyOrGarden;
      const p3 = state.quest.didDecorOrCeleb;
      const pCard = document.createElement("div");
      pCard.className = "modal-card";
      pCard.innerHTML =
        '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.quests.practiceTitle + '</div>' +
        '<div style="font-size:12px;">' + (p1 ? "✅ " : "⬜ ") + lang.quests.p1 + '</div>' +
        '<div style="font-size:12px;">' + (p2 ? "✅ " : "⬜ ") + lang.quests.p2 + '</div>' +
        '<div style="font-size:12px;">' + (p3 ? "✅ " : "⬜ ") + lang.quests.p3 + "</div>";
      const claimBtn = document.createElement("button");
      claimBtn.type = "button";
      claimBtn.className = "btn-primary";
      claimBtn.disabled = state.quest.practiceClaimed || !(p1 && (p2 || p3));
      claimBtn.textContent = state.quest.practiceClaimed ? lang.quests.claimed : lang.quests.claim;
      claimBtn.addEventListener("click", () => {
        state.quest.practiceClaimed = true;
        addResources({ gold: 35, barakah: 30 });
        playChime(880);
        showToast(lang.quests.claimToast);
        openQuestsModal();
      });
      pCard.appendChild(claimBtn);
      body.appendChild(pCard);
    });
  }

  function openSettingsModal() {
    const lang = t();
    openModal(lang.settings.title, (body) => {
      // Quick Profile Editor Button
      const profBtn = document.createElement("button");
      profBtn.type = "button";
      profBtn.className = "btn-primary";
      profBtn.textContent = lang.profile.editBtn;
      profBtn.addEventListener("click", openProfileModal);
      body.appendChild(profBtn);

      // 6-Language Switcher
      const lCard = document.createElement("div");
      lCard.className = "modal-card";
      lCard.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.settings.langLabel + "</div>";
      const grid = document.createElement("div");
      grid.className = "lang-grid";
      Object.keys(I18N).forEach((code) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "lang-btn" + (state.lang === code ? " active" : "");
        b.textContent = I18N[code].label;
        b.addEventListener("click", () => {
          state.lang = code;
          saveState();
          applyDirection();
          renderHud();
          renderSceneLayer();
          openSettingsModal();
        });
        grid.appendChild(b);
      });
      lCard.appendChild(grid);
      body.appendChild(lCard);

      // Optional Sound Effects Toggle (NO music, OFF by default)
      const sCard = document.createElement("div");
      sCard.className = "modal-card";
      sCard.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:var(--emerald-deep);">' + lang.settings.sfxLabel + "</div>";
      const sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.className = state.sfx ? "btn-primary" : "btn-secondary";
      sBtn.textContent = state.sfx ? lang.settings.sfxOn : lang.settings.sfxOff;
      sBtn.addEventListener("click", () => {
        state.sfx = !state.sfx;
        saveState();
        if (state.sfx) playChime(659.25);
        renderHud();
        openSettingsModal();
      });
      sCard.appendChild(sBtn);
      body.appendChild(sCard);

      // Reset Progress
      const rBtn = document.createElement("button");
      rBtn.type = "button";
      rBtn.className = "btn-secondary";
      rBtn.textContent = lang.settings.resetBtn;
      rBtn.addEventListener("click", () => {
        const keepLang = state.lang;
        state = DEFAULT_STATE();
        state.lang = keepLang;
        saveState();
        applyDirection();
        switchScene("courtyard");
        showToast(t().settings.resetDone);
        closeModal();
      });
      body.appendChild(rBtn);
    });
  }

  function init() {
    applyDirection();

    document.querySelectorAll(".dock-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchScene(btn.dataset.scene));
    });
    document.getElementById("hud-avatar-btn").addEventListener("click", openProfileModal);
    document.getElementById("btn-profile-chip").addEventListener("click", openProfileModal);
    document.getElementById("btn-day-badge").addEventListener("click", openDailySummaryModal);
    document.getElementById("btn-quests").addEventListener("click", openQuestsModal);
    document.getElementById("btn-settings").addEventListener("click", openSettingsModal);
    document.getElementById("btn-sfx").addEventListener("click", () => {
      state.sfx = !state.sfx;
      saveState();
      if (state.sfx) playChime(659.25);
      renderHud();
    });
    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });

    switchScene(state.scene || "courtyard");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
