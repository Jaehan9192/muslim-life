// Muslim Life v5 — Aladdin / Agrabah Edition Main Controller
import {
  ZONES, PRAYER_TIMES, HERITAGES, OUTFITS, HOME_DECOR,
  PROSPECTS, PARENTING_MILESTONES,
  CAFE_MENU, HARBOR_REFLECTIONS, CHARITY_PROJECTS, CAREER_TIERS, STUDIO_PROJECTS,
  TOWNSPEOPLE, DAILY_ERRANDS, WEEKDAYS, JUMUAH_KHUTBAHS,
  getWeekdayIndex, isJumuahDay, daysUntilJumuah, getFriendshipLevel, LOOK_PRESETS, normalizeLookPreset
} from "./data.js";
import { LANGUAGES, createTranslator } from "./i18n.js";
import { audio } from "./audio.js";
import { Engine25D, WardrobeMirrorRenderer } from "./engine25d.js";
import { CookingMiniGame, BazaarMiniGame, MadrasaMiniGame } from "./minigames.js";

const SAVE_KEY = "muslim_life_v6_boutique";

function defaultState() {
  return {
    started: false,
    lang: "ko",
    sfx: false,
    name: "자이드",
    gender: "male",
    heritage: "olive",
    outfit: "emerald_oasis",
    ownedOutfits: ["emerald_oasis", "indigo_linen"],
    ownedDecor: ["persian_carpet", "brass_lamp"],
    equippedDecor: ["persian_carpet", "brass_lamp"],
    zone: "courtyard",
    prayerIndex: 2,
    charityDone: [],
    charityTotal: 0,
    cafeServed: 0,
    harborWalks: 0, // Maghrib iconic Aladdin sunset
    age: 17,
    day: 1,
    totalDays: 1,
    friendships: {},
    greetedToday: [],
    giftedToday: [],
    activeErrands: [],
    completedErrandsCount: 0,
    jumuahStreak: 0,
    jumuahDoneDay: -1,
    jumuahPrep: { ghusl: false, kahf: false, salawat: false },
    jumuahChoice: 1,
    gold: 160,
    energy: 100,
    barakah: 15,
    stats: { deen: 14, ilm: 14, adab: 14, rizq: 14 },
    nikahStage: 1, // 1..6, 7 = married
    selectedProspectId: null,
    taarufRound: 1,
    spouse: null,
    milestonesDone: []
  };
}

function pickDailyErrands(seedDay = 1) {
  const start = ((Math.max(1, seedDay) - 1) * 3) % DAILY_ERRANDS.length;
  const picked = [];
  for (let i = 0; i < 4; i++) {
    const e = DAILY_ERRANDS[(start + i * 3) % DAILY_ERRANDS.length];
    picked.push({ id: e.id, accepted: false, completed: false });
  }
  return picked;
}

function addFriendshipXp(npcId, amount) {
  if (!state.friendships) state.friendships = {};
  const prev = state.friendships[npcId] || 0;
  state.friendships[npcId] = Math.min(100, prev + amount);
}

function hasActiveErrandForNpc(npcId) {
  if (!Array.isArray(state.activeErrands)) return false;
  return state.activeErrands.some((ae) => {
    if (ae.completed) return false;
    const def = DAILY_ERRANDS.find((d) => d.id === ae.id);
    if (!def) return false;
    return (!ae.accepted && def.giverId === npcId) || (ae.accepted && def.targetId === npcId);
  });
}

let state = loadState();
const t = createTranslator(() => state.lang);

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      const fresh = defaultState();
      fresh.activeErrands = pickDailyErrands(1);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const merged = {
      ...defaultState(),
      ...parsed,
      stats: { ...defaultState().stats, ...(parsed.stats || {}) },
      friendships: { ...(parsed.friendships || {}) },
      jumuahPrep: { ...defaultState().jumuahPrep, ...(parsed.jumuahPrep || {}) }
    };
    merged.heritage = normalizeLookPreset(merged.heritage);
    if (!Array.isArray(merged.activeErrands) || merged.activeErrands.length === 0) {
      merged.activeErrands = pickDailyErrands(merged.totalDays || 1);
    }
    return merged;
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {}
}

let engine = null;
let wardrobeRenderer = null;
let activeMiniGame = null;
let activeModal = null;

function $(id) { return document.getElementById(id); }

function applyLangDirection() {
  const langObj = LANGUAGES.find((l) => l.code === state.lang) || LANGUAGES[0];
  document.documentElement.lang = langObj.code;
  document.documentElement.dir = langObj.dir;
}

function showToast(msg) {
  const boxEl = $("toast");
  if (!boxEl) return;
  boxEl.textContent = msg;
  boxEl.classList.add("show");
  clearTimeout(showToast._tid);
  showToast._tid = setTimeout(() => boxEl.classList.remove("show"), 3000);
}

function spendEnergy(amount) {
  state.energy = Math.max(0, state.energy - amount);
  if (state.energy <= 12) {
    openRestModal();
  }
}

function advanceDay(steps = 1) {
  state.day += steps;
  state.totalDays = (state.totalDays || 1) + steps;
  state.greetedToday = [];
  state.giftedToday = [];
  state.activeErrands = pickDailyErrands(state.totalDays);
  if (isJumuahDay(state.totalDays) && state.jumuahDoneDay !== state.totalDays) {
    state.jumuahPrep = { ghusl: false, kahf: false, salawat: false };
    state.jumuahChoice = 1;
    showToast(t("jumuahBanner"));
  }
  if (state.day > 30) {
    state.day = 1;
    state.age += 1;
    state.barakah += 10;
    engine?.triggerCelebration();
    showToast(t("eidFestival") + " " + t("ageUpMsg"));
  }
  engine?._syncNpcRuntime?.(false);
}

function renderTitleScreen() {
  const screen = $("titleScreen");
  if (!screen) return;
  screen.classList.toggle("hidden", state.started);
  $("titleMain").textContent = t("appTitle");
  $("titleSub").textContent = t("appSubtitle");
  $("titleTagline").textContent = t("titleTagline");
  $("btnStartNew").textContent = t("btnStartNew");
  const contBtn = $("btnContinue");
  const hasSave = !!localStorage.getItem(SAVE_KEY) && loadState().started;
  contBtn.classList.toggle("hidden", !hasSave);
  contBtn.textContent = t("btnContinue");

  const langRow = $("titleLangRow");
  langRow.innerHTML = LANGUAGES.map((l) => `
    <button class="lang-chip ${state.lang === l.code ? "active" : ""}" data-lang="${l.code}">${l.name}</button>
  `).join("");
  langRow.querySelectorAll("[data-lang]").forEach((b) => {
    b.onclick = () => {
      state.lang = b.dataset.lang;
      applyLangDirection();
      renderAll();
    };
  });
}

function renderHUD() {
  $("hudName").textContent = state.name;
  $("hudAge").textContent = `${state.age}${t("ageLabel")}`;
  const dayStr = state.day === 30 ? `🌙 ${t("eidFestival")}` : `🌙 ${t("ramadanLabel")} ${state.day}${t("dayLabel")}`;
  $("hudDay").textContent = dayStr;

  const wdIdx = getWeekdayIndex(state.totalDays || 1);
  const wd = WEEKDAYS[wdIdx];
  const wdEl = $("hudWeekday");
  if (wdEl) {
    wdEl.textContent = t("weekday_" + wd.id);
    wdEl.classList.toggle("jumuah-pill", wd.isJumuah);
  }
  const jBanner = $("jumuahBanner");
  if (jBanner) {
    jBanner.textContent = t("jumuahBanner");
    jBanner.classList.toggle("hidden", !wd.isJumuah);
  }

  const prayer = PRAYER_TIMES[state.prayerIndex] || PRAYER_TIMES[3];
  $("btnPrayerToggle").textContent = `${prayer.icon} ${t("prayer_" + prayer.id)}`;

  $("valDeen").textContent = state.stats.deen;
  $("valIlm").textContent = state.stats.ilm;
  $("valAdab").textContent = state.stats.adab;
  $("valRizq").textContent = state.stats.rizq;
  $("valBarakah").textContent = state.barakah;
  $("valGold").textContent = state.gold;
  $("valEnergy").textContent = state.energy;

  $("lblDeen").textContent = t("statDeen");
  $("lblIlm").textContent = t("statIlm");
  $("lblAdab").textContent = t("statAdab");
  $("lblRizq").textContent = t("statRizq");
  $("walkHint").textContent = t("tapToWalkHint");
  if ($("lblWorldMap")) $("lblWorldMap").textContent = t("btnWorldMap");
  if ($("lblResidents")) $("lblResidents").textContent = t("btnResidents");
  if ($("valResidentsCount")) $("valResidentsCount").textContent = String(TOWNSPEOPLE.length);

  // Zone Action Bar
  const actionsEl = $("zoneActions");
  const z = state.zone;
  const actions = [];
  if (z === "courtyard") {
    actions.push({ id: "wardrobe", icon: "👘", label: t("actionWardrobe") });
    actions.push({ id: "petCat", icon: "🐈", label: t("actionPetCat") });
    actions.push({ id: "ageUp", icon: "✨", label: t("actionAgeUp") });
  } else if (z === "home") {
    actions.push({ id: "decor", icon: "🛋️", label: t("actionDecor") });
    actions.push({ id: "cook", icon: "🥘", label: t("actionCook") });
    actions.push({ id: "rest", icon: "🫖", label: t("actionRest") });
    actions.push({ id: "wardrobe", icon: "👘", label: t("actionWardrobe") });
  } else if (z === "bazaar") {
    actions.push({ id: "bazaar", icon: "🏺", label: t("actionBazaar") });
    actions.push({ id: "wardrobe", icon: "👘", label: t("actionWardrobe") });
  } else if (z === "madrasa") {
    actions.push({ id: "madrasa", icon: "📖", label: t("actionMadrasa") });
  } else if (z === "garden") {
    actions.push({ id: "petHorse", icon: "🐎", label: t("actionPetHorse") });
    actions.push({ id: "ageUp", icon: "✨", label: t("actionAgeUp") });
  } else if (z === "cafe") {
    actions.push({ id: "cafe", icon: "☕", label: t("actionCafe") });
    actions.push({ id: "wardrobe", icon: "👘", label: t("actionWardrobe") });
  } else if (z === "harbor") {
    actions.push({ id: "harbor", icon: "⛵", label: t("actionHarbor") });
    actions.push({ id: "ageUp", icon: "✨", label: t("actionAgeUp") });
  } else if (z === "charity") {
    actions.push({ id: "charity", icon: "🤝", label: t("actionCharity") });
  } else if (z === "studio") {
    actions.push({ id: "studio", icon: "🏛️", label: t("actionStudio") });
    actions.push({ id: "wardrobe", icon: "👘", label: t("actionWardrobe") });
  } else if (z === "mosque") {
    actions.push({ id: "jumuah", icon: "🕌", label: t("actionJumuah"), highlight: isJumuahDay(state.totalDays || 1) });
    actions.push({ id: "nikah", icon: "💍", label: t("actionNikah") });
    actions.push({ id: "madrasa", icon: "📿", label: t("actionMadrasa") });
  }

  actionsEl.innerHTML = actions.map((a) => `
    <button class="action-pill ${a.highlight ? "jumuah-action" : ""}" data-action="${a.id}">
      <span>${a.icon}</span>
      <span>${a.label}</span>
    </button>
  `).join("");

  actionsEl.querySelectorAll("[data-action]").forEach((btn) => {
    btn.onclick = () => triggerAction(btn.dataset.action);
  });

  // Bottom 6-zone navigation dock
  const navEl = $("zoneNav");
  navEl.innerHTML = Object.values(ZONES).map((zone) => `
    <button class="nav-btn ${state.zone === zone.id ? "active" : ""}" data-zone="${zone.id}">
      <span class="nav-icon">${zone.icon}</span>
      <span class="nav-label">${t("zone_" + zone.id)}</span>
    </button>
  `).join("");
  navEl.querySelectorAll("[data-zone]").forEach((btn) => {
    btn.onclick = () => {
      audio.tap();
      state.zone = btn.dataset.zone;
      engine?.setZone(state.zone);
      saveState();
      renderHUD();
    };
  });
}

function triggerAction(actionId) {
  audio.tap();
  switch (actionId) {
    case "wardrobe": openWardrobeModal(); break;
    case "decor": openDecorModal(); break;
    case "cook": openCookModal(); break;
    case "bazaar": openBazaarModal(); break;
    case "madrasa": openMadrasaModal(); break;
    case "jumuah": openJumuahModal(); break;
    case "residents": openResidentsModal(); break;
    case "nikah": openNikahModal(); break;
    case "cafe": openCafeModal(); break;
    case "harbor": openHarborModal(); break;
    case "charity": openCharityModal(); break;
    case "studio": openStudioModal(); break;
    case "worldMap": openWorldMapModal(); break;
    case "rest": openRestModal(); break;
    case "petHorse":
      engine?.petHorse();
      state.stats.adab += 2;
      state.barakah += 3;
      audio.sparkle();
      showToast(t("horsePetMsg"));
      saveState();
      renderHUD();
      break;
    case "petCat":
      engine?.petCat();
      state.energy = Math.min(100, state.energy + 8);
      state.barakah += 2;
      audio.sparkle();
      showToast(t("catPetMsg"));
      saveState();
      renderHUD();
      break;
    case "ageUp":
      state.age += 1;
      state.day = Math.min(30, state.day + 5);
      state.totalDays = (state.totalDays || 1) + 5;
      state.activeErrands = pickDailyErrands(state.totalDays);
      state.stats.deen += 3;
      state.stats.ilm += 3;
      state.stats.adab += 3;
      state.stats.rizq += 3;
      state.barakah += 6;
      state.gold += 35;
      audio.celebrate();
      engine?.triggerCelebration();
      showToast(t("ageUpMsg"));
      saveState();
      renderHUD();
      break;
  }
}

// Generic Modal Host
function openModal(title, bodyHtml, extraClass = "") {
  closeModal();
  const modal = $("gameModal");
  const card = $("modalCard");
  card.className = "modal-card " + extraClass;
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = bodyHtml;
  modal.classList.remove("hidden");
  activeModal = title;
}

function closeModal() {
  if (activeMiniGame && activeMiniGame.destroy) activeMiniGame.destroy();
  activeMiniGame = null;
  if (wardrobeRenderer) { wardrobeRenderer.stop(); wardrobeRenderer = null; }
  $("gameModal")?.classList.add("hidden");
  activeModal = null;
}

// Character Setup Modal
function openSetupModal() {
  const temp = {
    name: state.name || (state.lang === "ko" ? "자이드" : "Zaid"),
    gender: state.gender || "male",
    heritage: normalizeLookPreset(state.heritage || "olive"),
    outfit: "emerald_oasis"
  };

  const renderSetup = () => {
    openModal(t("setupTitle"), `
      <div class="setup-layout">
        <div class="setup-preview-wrap">
          <canvas id="setupCanvas" width="380" height="240"></canvas>
        </div>
        <div class="setup-form">
          <label class="field-label">${t("setupName")}</label>
          <input id="setupNameInput" class="jewel-input" type="text" value="${temp.name}" placeholder="${t("setupNamePlaceholder")}" maxlength="18" />

          <label class="field-label">${t("setupGender")}</label>
          <div class="pill-row">
            <button class="tab-pill ${temp.gender === "male" ? "active" : ""}" data-g="male">👳 ${t("genderMale")}</button>
            <button class="tab-pill ${temp.gender === "female" ? "active" : ""}" data-g="female">🧕 ${t("genderFemale")}</button>
          </div>

          <label class="field-label">${t("setupLook")}</label>
          <div class="look-preset-row" role="group" aria-label="${t("setupLook")}">
            ${LOOK_PRESETS.map((p, idx) => `
              <button class="look-preset-btn ${normalizeLookPreset(temp.heritage) === p.id ? "active" : ""}" data-look="${p.id}" type="button" aria-label="${t("look_" + p.id)}" title="${t("look_" + p.id)}">
                <span class="look-swatch" style="background:${p.skin}"></span>
                <span class="look-name">${t("look_" + p.id)}</span>
              </button>
            `).join("")}
          </div>

          <label class="field-label">${t("setupOutfit")}</label>
          <div class="pill-row">
            ${["emerald_oasis", "indigo_linen"].map((oid) => `
              <button class="tab-pill ${temp.outfit === oid ? "active" : ""}" data-o="${oid}">${t("outfit_" + oid)}</button>
            `).join("")}
          </div>

          <button class="btn-gold full-w" id="setupBeginBtn">✨ ${t("setupBegin")}</button>
        </div>
      </div>
    `, "modal-wide");

    const sc = $("setupCanvas");
    if (sc) {
      wardrobeRenderer = new WardrobeMirrorRenderer(sc);
      wardrobeRenderer.setPreview(temp);
      wardrobeRenderer.start();
    }

    $("setupNameInput").oninput = (e) => { temp.name = e.target.value; };
    document.querySelectorAll("[data-g]").forEach((b) => {
      b.onclick = () => { temp.gender = b.dataset.g; audio.tap(); renderSetup(); };
    });
    document.querySelectorAll("[data-look]").forEach((b) => {
      b.onclick = () => { temp.heritage = b.dataset.look; audio.tap(); renderSetup(); };
    });
    document.querySelectorAll("[data-o]").forEach((b) => {
      b.onclick = () => { temp.outfit = b.dataset.o; audio.tap(); renderSetup(); };
    });
    $("setupBeginBtn").onclick = () => {
      const fresh = defaultState();
      fresh.lang = state.lang;
      fresh.sfx = state.sfx;
      fresh.started = true;
      fresh.name = (temp.name || "Zaid").trim();
      fresh.gender = temp.gender;
      fresh.heritage = temp.heritage;
      fresh.outfit = temp.outfit;
      fresh.activeErrands = pickDailyErrands(1);
      state = fresh;
      saveState();
      closeModal();
      engine?.setZone("courtyard");
      engine?.setPrayerIndex(state.prayerIndex);
      engine?.triggerCelebration();
      audio.celebrate();
      renderAll();
    };
  };

  renderSetup();
}

// Royal Mirror Wardrobe Modal
function openWardrobeModal() {
  let previewOutfit = state.outfit;
  const render = () => {
    openModal(t("wardrobeTitle"), `
      <p class="modal-sub">${t("wardrobeSub")}</p>
      <div class="wardrobe-layout">
        <div class="wardrobe-mirror-wrap">
          <canvas id="wardrobeCanvas" width="420" height="270"></canvas>
          <div class="mirror-caption">✨ ${t("outfit_" + previewOutfit)}</div>
        </div>
        <div class="wardrobe-grid">
          ${OUTFITS.map((o) => {
            const owned = state.ownedOutfits.includes(o.id);
            const eq = state.outfit === o.id;
            return `
              <button class="jewel-card outfit-card ${eq ? "active" : ""}" data-oid="${o.id}">
                <div class="swatch-pair">
                  <span style="background:${o.primary}"></span>
                  <span style="background:${o.trim}"></span>
                  <span style="background:${o.accent}"></span>
                </div>
                <div class="card-title">${t("outfit_" + o.id)}</div>
                <div class="card-meta">${eq ? "✅ " + t("equipped") : owned ? t("equip") : "🪙 " + o.price}</div>
              </button>
            `;
          }).join("")}
        </div>
      </div>
    `, "modal-wide");

    const wc = $("wardrobeCanvas");
    if (wc) {
      wardrobeRenderer = new WardrobeMirrorRenderer(wc);
      wardrobeRenderer.setPreview({
        gender: state.gender,
        heritage: state.heritage,
        outfit: previewOutfit
      });
      wardrobeRenderer.start();
    }

    document.querySelectorAll("[data-oid]").forEach((btn) => {
      btn.onclick = () => {
        const oid = btn.dataset.oid;
        const item = OUTFITS.find((x) => x.id === oid);
        if (!item) return;
        previewOutfit = oid;
        if (state.ownedOutfits.includes(oid)) {
          state.outfit = oid;
          audio.sparkle();
          saveState();
          renderHUD();
          render();
        } else if (state.gold >= item.price) {
          state.gold -= item.price;
          state.ownedOutfits.push(oid);
          state.outfit = oid;
          state.barakah += 3;
          audio.celebrate();
          saveState();
          renderHUD();
          render();
        } else {
          audio.softWarn();
          showToast(t("notEnoughGold"));
          wardrobeRenderer?.setPreview({ outfit: oid });
        }
      };
    });
  };
  render();
}

// Riad Home Decorator Modal
function openDecorModal() {
  const render = () => {
    openModal(t("decorTitle"), `
      <p class="modal-sub">${t("decorSub")}</p>
      <div class="decor-grid">
        ${HOME_DECOR.map((d) => {
          const owned = state.ownedDecor.includes(d.id);
          const placed = state.equippedDecor.includes(d.id);
          const bonusStr = Object.entries(d.bonus).map(([k, v]) => `+${v} ${k}`).join(" · ");
          return `
            <div class="jewel-card decor-card ${placed ? "active" : ""}">
              <div class="card-icon">${d.icon}</div>
              <div class="card-title">${t("decor_" + d.id)}</div>
              <div class="card-meta">${bonusStr}</div>
              <button class="btn-small ${placed ? "btn-outline" : "btn-gold"}" data-did="${d.id}">
                ${placed ? t("remove") : owned ? t("place") : "🪙 " + d.price}
              </button>
            </div>
          `;
        }).join("")}
      </div>
    `, "modal-wide");

    document.querySelectorAll("[data-did]").forEach((btn) => {
      btn.onclick = () => {
        const did = btn.dataset.did;
        const item = HOME_DECOR.find((x) => x.id === did);
        if (!item) return;
        if (state.equippedDecor.includes(did)) {
          state.equippedDecor = state.equippedDecor.filter((x) => x !== did);
          audio.tap();
        } else if (state.ownedDecor.includes(did)) {
          state.equippedDecor.push(did);
          audio.sparkle();
        } else if (state.gold >= item.price) {
          state.gold -= item.price;
          state.ownedDecor.push(did);
          state.equippedDecor.push(did);
          if (item.bonus.deen) state.stats.deen += item.bonus.deen;
          if (item.bonus.ilm) state.stats.ilm += item.bonus.ilm;
          if (item.bonus.adab) state.stats.adab += item.bonus.adab;
          if (item.bonus.rizq) state.stats.rizq += item.bonus.rizq;
          if (item.bonus.barakah) state.barakah += item.bonus.barakah;
          audio.celebrate();
        } else {
          audio.softWarn();
          showToast(t("notEnoughGold"));
          return;
        }
        saveState();
        renderHUD();
        render();
      };
    });
  };
  render();
}

// 3 Mini-Game Modals
function openCookModal() {
  openModal(t("cookTitle"), '<div id="cookMount"></div>');
  activeMiniGame = new CookingMiniGame($("cookMount"), t, (res) => {
    state.gold += res.gold;
    state.energy = Math.min(100, state.energy + res.energy);
    state.barakah += res.barakah;
    state.stats.adab += res.adab;
    advanceDay(1);
    saveState();
    renderHUD();
  });
  activeMiniGame.renderMenu();
}

function openBazaarModal() {
  openModal(t("bazaarTitle"), '<div id="bazaarMount"></div>');
  activeMiniGame = new BazaarMiniGame($("bazaarMount"), t, () => state.stats.rizq, (res) => {
    state.gold += res.gold;
    state.stats.rizq += res.rizq;
    state.barakah += res.barakah;
    spendEnergy(14);
    advanceDay(1);
    saveState();
    renderHUD();
  });
  activeMiniGame.renderMenu();
}

function openMadrasaModal() {
  openModal(t("madrasaTitle"), '<div id="madrasaMount"></div>');
  activeMiniGame = new MadrasaMiniGame($("madrasaMount"), t, () => state.lang, (res) => {
    if (res.ilm) state.stats.ilm += res.ilm;
    if (res.deen) state.stats.deen += res.deen;
    if (res.barakah) state.barakah += res.barakah;
    if (res.gold) state.gold += res.gold;
    spendEnergy(6);
    saveState();
    renderHUD();
  });
  activeMiniGame.render();
}

// Gentle Rest Modal (ZERO Game Over)
function openRestModal() {
  openModal(t("restTitle"), `
    <div class="rest-box">
      <div class="result-icon">🫖🌙</div>
      <p class="modal-sub">${t("restDesc")}</p>
      <button class="btn-gold full-w" id="doRestBtn">${t("restBtn")}</button>
    </div>
  `);
  $("doRestBtn").onclick = () => {
    state.energy = 100;
    state.barakah += 2;
    advanceDay(1);
    audio.sparkle();
    saveState();
    renderHUD();
    closeModal();
  };
}

// 6-Stage Authentic Halal Nikah & Family Modal
function openNikahModal() {
  const render = () => {
    const stages = [t("stage1"), t("stage2"), t("stage3"), t("stage4"), t("stage5"), t("stage6")];
    const ready = state.age >= 19 && state.stats.deen >= 18 && state.stats.adab >= 18 && state.stats.rizq >= 18;
    const prospect = PROSPECTS.find((p) => p.id === state.selectedProspectId);

    let body = "";
    if (state.spouse) {
      // Married & Parenting Milestones
      body = `
        <div class="nikah-cert">
          <div class="cert-crown">🌙 ✨ 💍 ✨ 🌙</div>
          <h3>${t("marriedBanner")}</h3>
          <p>${state.name} &amp; <strong>${state.spouse.displayName}</strong> (${t("vocation_" + state.spouse.vocation)})</p>
        </div>
        <h4 class="section-heading">${t("parentingTitle")}</h4>
        <div class="milestone-list">
          ${PARENTING_MILESTONES.map((m) => {
            const done = state.milestonesDone.includes(m.id);
            return `
              <div class="jewel-card milestone-row ${done ? "active" : ""}">
                <div>
                  <span class="ms-icon">${m.icon}</span>
                  <strong>${t("ms_" + m.id)}</strong>
                  <div class="card-meta">✨ +${m.barakah} ${t("statBarakah")}</div>
                </div>
                <button class="btn-small ${done ? "btn-outline" : "btn-gold"}" data-ms="${m.id}" ${done ? "disabled" : ""}>
                  ${done ? "✅ " + t("milestoneDone") : "🪙 " + m.cost + " · " + t("milestoneDo")}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else {
      body = `
        <p class="modal-sub">${t("nikahSub")}</p>
        <div class="stage-strip">
          ${stages.map((s, idx) => `
            <span class="stage-chip ${state.nikahStage === idx + 1 ? "active" : state.nikahStage > idx + 1 ? "done" : ""}">${s}</span>
          `).join("")}
        </div>
      `;

      if (state.nikahStage === 1) {
        body += `
          <div class="jewel-panel">
            <div class="req-grid">
              <div class="req-item ${state.age >= 19 ? "ok" : ""}">🎂 ${state.age} / 19+</div>
              <div class="req-item ${state.stats.deen >= 18 ? "ok" : ""}">🌙 ${t("statDeen")}: ${state.stats.deen}/18</div>
              <div class="req-item ${state.stats.adab >= 18 ? "ok" : ""}">🤝 ${t("statAdab")}: ${state.stats.adab}/18</div>
              <div class="req-item ${state.stats.rizq >= 18 ? "ok" : ""}">⚖️ ${t("statRizq")}: ${state.stats.rizq}/18</div>
            </div>
            <p class="modal-sub">${ready ? t("nikahReadyMsg") : t("nikahNotReady")}</p>
            ${ready
              ? `<button class="btn-gold full-w" id="nikahNext1">${t("stage2")} →</button>`
              : `<button class="btn-outline full-w" id="nikahGrowBtn">✨ ${t("actionAgeUp")}</button>`
            }
          </div>
        `;
      } else if (state.nikahStage === 2) {
        const list = PROSPECTS.filter((p) => p.gender !== state.gender);
        body += `
          <p class="modal-sub">${t("nikahChooseProspect")}</p>
          <div class="prospect-grid">
            ${list.map((p) => `
              <div class="jewel-card prospect-card">
                <div class="card-icon">${p.gender === "female" ? "🧕" : "👳"}</div>
                <div class="card-title">${t("prospect_" + p.id)}</div>
                <div class="card-meta">${t("heritage_" + p.heritage)} · ${t("vocation_" + p.vocation)}</div>
                <div class="card-meta">Mahr: 🪙 ${p.mahr}</div>
                <button class="btn-small btn-gold" data-pick="${p.id}">${t("nikahSelectBtn")}</button>
              </div>
            `).join("")}
          </div>
        `;
      } else if (state.nikahStage === 3 && prospect) {
        const r = state.taarufRound;
        body += `
          <div class="jewel-panel">
            <h4>${t("taarufTitle")} — ${t("prospect_" + prospect.id)} (${t("taarufRound")} ${r}/3)</h4>
            <p class="quiz-q">${t("taarufQ" + r)}</p>
            <div class="quiz-opts">
              <button class="jewel-card quiz-opt" data-ta="A">${t("taarufQ" + r + "A")}</button>
              <button class="jewel-card quiz-opt" data-ta="B">${t("taarufQ" + r + "B")}</button>
            </div>
          </div>
        `;
      } else if (state.nikahStage === 4 && prospect) {
        body += `
          <div class="jewel-panel center">
            <div class="result-icon">🤲🌙</div>
            <h4>${t("istikharaTitle")}</h4>
            <p class="modal-sub">${t("istikharaDesc")}</p>
            <button class="btn-gold full-w" id="istikharaBtn">${t("istikharaBtn")}</button>
          </div>
        `;
      } else if (state.nikahStage === 5 && prospect) {
        body += `
          <div class="jewel-panel center">
            <div class="result-icon">📜✨</div>
            <h4>${t("waliTitle")}</h4>
            <p class="modal-sub">${t("waliDesc")} (Mahr: 🪙 ${prospect.mahr})</p>
            <button class="btn-gold full-w" id="waliBtn">${t("waliBtn")}</button>
          </div>
        `;
      } else if (state.nikahStage === 6 && prospect) {
        body += `
          <div class="jewel-panel center">
            <div class="result-icon">🕌💍🌹</div>
            <h4>${t("nikahCertificate")}</h4>
            <p class="modal-sub">${state.name} &amp; <strong>${t("prospect_" + prospect.id)}</strong></p>
            <button class="btn-gold full-w" id="celebrateNikahBtn">${t("celebrateBtn")}</button>
          </div>
        `;
      }
    }

    openModal(t("nikahTitle"), body, "modal-wide");

    $("nikahNext1")?.addEventListener("click", () => {
      state.nikahStage = 2; audio.sparkle(); saveState(); render();
    });
    $("nikahGrowBtn")?.addEventListener("click", () => {
      triggerAction("ageUp");
      render();
    });
    document.querySelectorAll("[data-pick]").forEach((b) => {
      b.onclick = () => {
        state.selectedProspectId = b.dataset.pick;
        state.taarufRound = 1;
        state.nikahStage = 3;
        audio.sparkle();
        saveState();
        render();
      };
    });
    document.querySelectorAll("[data-ta]").forEach((b) => {
      b.onclick = () => {
        state.stats.adab += 2;
        audio.sparkle();
        if (state.taarufRound < 3) {
          state.taarufRound += 1;
        } else {
          state.nikahStage = 4;
        }
        saveState();
        renderHUD();
        render();
      };
    });
    $("istikharaBtn")?.addEventListener("click", () => {
      state.stats.deen += 4;
      state.barakah += 5;
      state.nikahStage = 5;
      audio.sparkle();
      saveState();
      renderHUD();
      render();
    });
    $("waliBtn")?.addEventListener("click", () => {
      if (prospect && state.gold >= prospect.mahr) {
        state.gold -= prospect.mahr;
      } else {
        state.gold = Math.max(0, state.gold - 40);
      }
      state.nikahStage = 6;
      audio.sparkle();
      saveState();
      renderHUD();
      render();
    });
    $("celebrateNikahBtn")?.addEventListener("click", () => {
      if (!prospect) return;
      state.spouse = {
        ...prospect,
        displayName: t("prospect_" + prospect.id)
      };
      state.nikahStage = 7;
      state.barakah += 25;
      state.stats.deen += 5;
      state.stats.adab += 5;
      audio.celebrate();
      engine?.triggerCelebration();
      saveState();
      renderHUD();
      render();
    });
    document.querySelectorAll("[data-ms]").forEach((b) => {
      b.onclick = () => {
        const ms = PARENTING_MILESTONES.find((m) => m.id === b.dataset.ms);
        if (!ms || state.milestonesDone.includes(ms.id)) return;
        if (state.gold < ms.cost) {
          audio.softWarn();
          showToast(t("notEnoughGold"));
          return;
        }
        state.gold -= ms.cost;
        state.barakah += ms.barakah;
        if (ms.deen) state.stats.deen += ms.deen;
        if (ms.ilm) state.stats.ilm += ms.ilm;
        if (ms.adab) state.stats.adab += ms.adab;
        state.milestonesDone.push(ms.id);
        audio.celebrate();
        engine?.triggerCelebration();
        saveState();
        renderHUD();
        render();
      };
    });
  };
  render();
}


// Interactive 10-Zone Coastal City World Map Modal
function openWorldMapModal() {
  const prayer = PRAYER_TIMES[state.prayerIndex] || PRAYER_TIMES[2];
  openModal(t("worldMapTitle"), `
    <p class="modal-sub">${t("worldMapSub")} · ${prayer.icon} ${t("prayer_" + prayer.id)}</p>
    <div class="world-map-grid">
      ${Object.values(ZONES).map((z) => {
        const isHere = state.zone === z.id;
        return `
          <button class="map-zone-card ${isHere ? "active" : ""}" data-mapzone="${z.id}" type="button">
            <div class="map-zone-top">
              <span class="map-zone-title">${z.icon} ${t("zone_" + z.id)}</span>
              <span class="map-zone-badge">${isHere ? "✅ " + t("currentZoneBadge") : t("travelNow")}</span>
            </div>
            <div class="map-zone-desc">${t("zdesc_" + z.id)}</div>
          </button>
        `;
      }).join("")}
    </div>
  `, "modal-wide");

  document.querySelectorAll("[data-mapzone]").forEach((btn) => {
    btn.onclick = () => {
      audio.tap();
      state.zone = btn.dataset.mapzone;
      engine?.setZone(state.zone);
      saveState();
      closeModal();
      renderHUD();
    };
  });
}

// Bosphorus Terrace Cafe Modal
function openCafeModal() {
  openModal(t("cafeTitle"), `
    <p class="modal-sub">${t("cafeSub")}</p>
    <div class="activity-grid">
      ${CAFE_MENU.map((item) => `
        <div class="jewel-card">
          <div class="card-icon">${item.icon}</div>
          <div class="card-title">${t("cafe_" + item.id)}</div>
          <div class="card-meta">🪙 +${item.gold} · +${item.adab} ${t("statAdab")} · ⚡ +${item.energy} · ✨ +${item.barakah}</div>
          <button class="btn-small btn-gold" data-cafe="${item.id}" type="button">${t("cafeServeBtn")}</button>
        </div>
      `).join("")}
    </div>
  `, "modal-wide");

  document.querySelectorAll("[data-cafe]").forEach((btn) => {
    btn.onclick = () => {
      const item = CAFE_MENU.find((x) => x.id === btn.dataset.cafe);
      if (!item) return;
      state.gold += item.gold;
      state.stats.adab += item.adab;
      state.energy = Math.min(100, state.energy + item.energy);
      state.barakah += item.barakah;
      state.cafeServed = (state.cafeServed || 0) + 1;
      audio.sparkle();
      saveState();
      renderHUD();
      showToast(t("cafeServedMsg"));
      closeModal();
    };
  });
}

// Seaside Promenade & Harbor Reflection Modal
function openHarborModal() {
  openModal(t("harborTitle"), `
    <p class="modal-sub">${t("harborSub")}</p>
    <div class="activity-grid">
      ${HARBOR_REFLECTIONS.map((r) => {
        const locked = r.requiresSpouse && !state.spouse;
        return `
          <div class="jewel-card ${locked ? "" : "active"}">
            <div class="card-icon">${r.icon}</div>
            <div class="card-title">${t("harbor_" + r.id)}</div>
            <div class="card-meta">⚡ +${r.energy} · +${r.adab} ${t("statAdab")} · +${r.deen} ${t("statDeen")} · ✨ +${r.barakah}</div>
            <button class="btn-small ${locked ? "btn-outline" : "btn-gold"}" data-harbor="${r.id}" type="button">${t("harborWalkBtn")}</button>
          </div>
        `;
      }).join("")}
    </div>
  `, "modal-wide");

  document.querySelectorAll("[data-harbor]").forEach((btn) => {
    btn.onclick = () => {
      const r = HARBOR_REFLECTIONS.find((x) => x.id === btn.dataset.harbor);
      if (!r) return;
      if (r.requiresSpouse && !state.spouse) {
        audio.softWarn();
        showToast(t("harborNeedSpouse"));
        return;
      }
      state.energy = Math.min(100, state.energy + r.energy);
      state.stats.adab += r.adab;
      state.stats.deen += r.deen;
      state.barakah += r.barakah;
      state.harborWalks = (state.harborWalks || 0) + 1;
      audio.sparkle();
      engine?.triggerCelebration();
      saveState();
      renderHUD();
      showToast(t("harborWalkedMsg"));
      closeModal();
    };
  });
}

// Sadaqah Community Center Modal
function openCharityModal() {
  const render = () => {
    const count = state.charityTotal || 0;
    const rankIcon = count >= 8 ? "🌟" : count >= 4 ? "🌿" : "🤝";
    openModal(t("charityTitle"), `
      <p class="modal-sub">${t("charitySub")}</p>
      <div class="career-banner">
        <div>
          <div class="career-rank-title">${rankIcon} ${t("charityTotalLbl")}: ${count}</div>
          <div class="career-rank-sub">✨ Barakah ${state.barakah} · 🪙 ${state.gold}</div>
        </div>
      </div>
      <div class="activity-grid">
        ${CHARITY_PROJECTS.map((p) => `
          <div class="jewel-card">
            <div class="card-icon">${p.icon}</div>
            <div class="card-title">${t("charity_" + p.id)}</div>
            <div class="card-meta">✨ +${p.barakah} · +${p.deen} ${t("statDeen")} · +${p.adab} ${t("statAdab")}</div>
            <button class="btn-small btn-gold" data-charity="${p.id}" type="button">🪙 ${p.cost} · ${t("charityDonateBtn")}</button>
          </div>
        `).join("")}
      </div>
    `, "modal-wide");

    document.querySelectorAll("[data-charity]").forEach((btn) => {
      btn.onclick = () => {
        const p = CHARITY_PROJECTS.find((x) => x.id === btn.dataset.charity);
        if (!p) return;
        if (state.gold < p.cost) {
          audio.softWarn();
          showToast(t("notEnoughGold"));
          return;
        }
        state.gold -= p.cost;
        state.barakah += p.barakah;
        state.stats.deen += p.deen;
        state.stats.adab += p.adab;
        if (p.ilm) state.stats.ilm += p.ilm;
        state.charityTotal = (state.charityTotal || 0) + 1;
        audio.celebrate();
        engine?.triggerCelebration();
        saveState();
        renderHUD();
        showToast(t("charityDoneMsg"));
        render();
      };
    });
  };
  render();
}

// Career & Business Studio Modal (5-Tier Halal Career Progression)
function getCurrentCareerTier() {
  let cur = CAREER_TIERS[0];
  for (const tier of CAREER_TIERS) {
    if (state.stats.rizq >= tier.minRizq) cur = tier;
  }
  return cur;
}

function openStudioModal() {
  const render = () => {
    const tier = getCurrentCareerTier();
    const idx = CAREER_TIERS.findIndex((x) => x.id === tier.id);
    const nextTier = CAREER_TIERS[idx + 1] || null;
    openModal(t("studioTitle"), `
      <p class="modal-sub">${t("studioSub")}</p>
      <div class="career-banner">
        <div>
          <div class="career-rank-title">${tier.icon} ${t("career_" + tier.id)}</div>
          <div class="career-rank-sub">${nextTier ? `${t("studioNextLbl")}: ${t("statRizq")} ${state.stats.rizq}/${nextTier.minRizq}` : t("studioMaxRank")}</div>
        </div>
        <div class="hud-pill">🪙 +${tier.payBonus} Bonus</div>
      </div>
      <div class="activity-grid">
        ${STUDIO_PROJECTS.map((pr) => {
          const payout = pr.baseGold + tier.payBonus;
          return `
            <div class="jewel-card">
              <div class="card-icon">${pr.icon}</div>
              <div class="card-title">${t("proj_" + pr.id)}</div>
              <div class="card-meta">🪙 +${payout} · +${pr.rizq} ${t("statRizq")} · ⚡ -${pr.energyCost}</div>
              <button class="btn-small btn-gold" data-proj="${pr.id}" type="button">${t("studioRunBtn")}</button>
            </div>
          `;
        }).join("")}
      </div>
    `, "modal-wide");

    document.querySelectorAll("[data-proj]").forEach((btn) => {
      btn.onclick = () => {
        const pr = STUDIO_PROJECTS.find((x) => x.id === btn.dataset.proj);
        if (!pr) return;
        if (state.energy < pr.energyCost) {
          audio.softWarn();
          showToast(t("studioNeedEnergy"));
          return;
        }
        const payout = pr.baseGold + tier.payBonus;
        state.energy = Math.max(0, state.energy - pr.energyCost);
        state.gold += payout;
        state.stats.rizq += pr.rizq;
        if (pr.ilm) state.stats.ilm += pr.ilm;
        if (pr.adab) state.stats.adab += pr.adab;
        state.barakah += pr.barakah;
        audio.celebrate();
        engine?.triggerCelebration();
        saveState();
        renderHUD();
        showToast(t("studioDoneMsg"));
        render();
      };
    });
  };
  render();
}


// ===== v6.1 NPC Conversation Card (Friendship Lv 1-5 + Daily Errands) =====
function openNpcModal(npc) {
  if (!npc) return;
  const render = () => {
    const xp = (state.friendships && state.friendships[npc.id]) || 0;
    const lv = getFriendshipLevel(xp);
    const stars = "★".repeat(lv) + "☆".repeat(5 - lv);
    const greeted = (state.greetedToday || []).includes(npc.id);
    const gifted = (state.giftedToday || []).includes(npc.id);
    const isFri = isJumuahDay(state.totalDays || 1);

    // Find any active daily errand involving this NPC
    const errandEntry = (state.activeErrands || []).find((ae) => {
      if (ae.completed) return false;
      const def = DAILY_ERRANDS.find((d) => d.id === ae.id);
      if (!def) return false;
      return def.giverId === npc.id || (ae.accepted && def.targetId === npc.id);
    });
    const errandDef = errandEntry ? DAILY_ERRANDS.find((d) => d.id === errandEntry.id) : null;

    let errandHtml = "";
    if (errandEntry && errandDef) {
      if (!errandEntry.accepted && errandDef.giverId === npc.id) {
        errandHtml = `
          <div class="errand-box">
            <h4>${t("errandSectionTitle")} · ${errandDef.icon} ${t("errand_" + errandDef.id + "_title")}</h4>
            <p>${t("errand_" + errandDef.id + "_desc")}</p>
            <div class="errand-reward-chips">
              <span>🪙 +${errandDef.rewardGold}</span>
              <span>✨ +${errandDef.rewardBarakah}</span>
              <span>💛 +${errandDef.rewardAdab} ${t("statAdab")}</span>
              <span>★ +${errandDef.rewardXp} XP</span>
            </div>
            <button class="btn-gold full-w" id="btnAcceptErrand" type="button">${t("errandAcceptBtn")}</button>
          </div>
        `;
      } else if (errandEntry.accepted && errandDef.targetId === npc.id) {
        errandHtml = `
          <div class="errand-box">
            <h4>${t("errandSectionTitle")} · ${errandDef.icon} ${t("errand_" + errandDef.id + "_title")}</h4>
            <p>${t("errand_" + errandDef.id + "_desc")}</p>
            <div class="errand-reward-chips">
              <span>🪙 +${errandDef.rewardGold}</span>
              <span>✨ +${errandDef.rewardBarakah}</span>
              <span>💛 +${errandDef.rewardAdab} ${t("statAdab")}</span>
              <span>★ +${errandDef.rewardXp} XP</span>
            </div>
            <button class="btn-gold full-w" id="btnDeliverErrand" type="button">${t("errandDeliverBtn")}</button>
          </div>
        `;
      } else if (errandEntry.accepted && errandDef.giverId === npc.id) {
        errandHtml = `
          <div class="errand-box">
            <h4>${errandDef.icon} ${t("errand_" + errandDef.id + "_title")}</h4>
            <p>${t("errandInProgressHint")} <strong>${t("npc_name_" + errandDef.targetId)}</strong> (${t("zone_" + errandDef.targetZone)})</p>
            <button class="btn-outline full-w" id="btnGoErrandTarget" type="button">🚶 ${t("errandGoTargetBtn")}</button>
          </div>
        `;
      }
    }

    const serviceMap = {
      open_cafe: { label: t("actionCafe"), fn: () => openCafeModal() },
      open_bazaar: { label: t("actionBazaar"), fn: () => openBazaarModal() },
      open_madrasa: { label: t("actionMadrasa"), fn: () => openMadrasaModal() },
      open_harbor: { label: t("actionHarbor"), fn: () => openHarborModal() },
      open_charity: { label: t("actionCharity"), fn: () => openCharityModal() },
      open_studio: { label: t("actionStudio"), fn: () => openStudioModal() },
      open_nikah: { label: t("actionNikah"), fn: () => openNikahModal() },
      open_jumuah: { label: t("actionJumuah"), fn: () => openJumuahModal() }
    };
    const svc = npc.action ? serviceMap[npc.action] : null;
    const greetingText = isFri ? `${t("ambient_fri_1")} ${t("npc_greet_" + npc.id)}` : t("npc_greet_" + npc.id);

    openModal(`${npc.badge || "✨"} ${t("npc_name_" + npc.id)}`, `
      <div class="npc-card-header">
        <div class="npc-avatar-badge">${npc.badge || "✨"}</div>
        <div class="npc-meta">
          <h3>${t("npc_name_" + npc.id)}</h3>
          <div class="npc-role-line">${t("npc_role_" + npc.id)} · ${t("zone_" + npc.zone)}</div>
          <div class="friendship-row">
            <span>${t("friendshipLabel")} Lv.${lv} ${stars}</span>
            <div class="friendship-bar"><div class="friendship-fill" style="width:${Math.min(100, xp)}%"></div></div>
          </div>
        </div>
      </div>
      <div class="npc-speech-box">“${greetingText}”</div>
      ${npc.isProspect ? `<p class="npc-respect-note">🤍 ${t("prospectRespectNote")}</p>` : ""}
      ${errandHtml}
      <div class="npc-action-grid">
        <button class="btn-gold" id="btnNpcGreet" type="button" ${greeted ? "disabled" : ""}>${greeted ? t("btnGreetDone") : t("btnGreetSalam")}</button>
        <button class="btn-outline" id="btnNpcGift" type="button" ${gifted ? "disabled" : ""}>${gifted ? t("btnShareTeaDone") : t("btnShareTea")}</button>
      </div>
      ${svc ? `<button class="btn-outline full-w" id="btnNpcService" type="button">${npc.badge} ${svc.label} — ${t("btnOpenService")}</button>` : ""}
    `);

    const greetBtn = $("btnNpcGreet");
    if (greetBtn && !greeted) {
      greetBtn.onclick = () => {
        audio.sparkle();
        state.greetedToday = [...(state.greetedToday || []), npc.id];
        addFriendshipXp(npc.id, 10);
        state.stats.adab += 1;
        state.barakah += 1;
        saveState();
        renderHUD();
        showToast(t("greetToast"));
        render();
      };
    }

    const giftBtn = $("btnNpcGift");
    if (giftBtn && !gifted) {
      giftBtn.onclick = () => {
        if (state.gold < 15) {
          audio.softWarn();
          showToast(t("notEnoughGold"));
          return;
        }
        audio.celebrate();
        state.gold -= 15;
        state.giftedToday = [...(state.giftedToday || []), npc.id];
        addFriendshipXp(npc.id, 15);
        state.stats.adab += 1;
        state.barakah += 2;
        saveState();
        renderHUD();
        showToast(t("giftToast"));
        render();
      };
    }

    if ($("btnAcceptErrand") && errandEntry) {
      $("btnAcceptErrand").onclick = () => {
        audio.sparkle();
        errandEntry.accepted = true;
        saveState();
        showToast(t("errandAcceptedToast"));
        render();
      };
    }

    if ($("btnDeliverErrand") && errandEntry && errandDef) {
      $("btnDeliverErrand").onclick = () => {
        audio.celebrate();
        errandEntry.completed = true;
        state.completedErrandsCount = (state.completedErrandsCount || 0) + 1;
        state.gold += errandDef.rewardGold;
        state.stats.adab += errandDef.rewardAdab;
        state.barakah += errandDef.rewardBarakah;
        addFriendshipXp(errandDef.giverId, errandDef.rewardXp);
        addFriendshipXp(errandDef.targetId, errandDef.rewardXp);
        engine?.triggerCelebration();
        saveState();
        renderHUD();
        showToast(t("errandCompletedToast"));
        render();
      };
    }

    if ($("btnGoErrandTarget") && errandDef) {
      $("btnGoErrandTarget").onclick = () => {
        audio.tap();
        state.zone = errandDef.targetZone;
        engine?.setZone(state.zone);
        saveState();
        closeModal();
        renderHUD();
      };
    }

    if ($("btnNpcService") && svc) {
      $("btnNpcService").onclick = () => {
        audio.tap();
        svc.fn();
      };
    }
  };
  render();
}

// ===== v6.1 Residents Directory Modal (All 32 Living Townspeople) =====
function openResidentsModal() {
  let activeFilter = "all";
  const publicZones = ["courtyard", "cafe", "bazaar", "madrasa", "garden", "harbor", "charity", "studio", "mosque"];

  const render = () => {
    const friendsCount = TOWNSPEOPLE.filter((n) => ((state.friendships && state.friendships[n.id]) || 0) > 0).length;
    const activeErrandCount = (state.activeErrands || []).filter((e) => !e.completed).length;
    const list = activeFilter === "all" ? TOWNSPEOPLE : TOWNSPEOPLE.filter((n) => n.zone === activeFilter);

    openModal(t("residentsTitle"), `
      <p class="modal-sub">${t("residentsSub")}</p>
      <div class="residents-summary">
        <span class="res-stat-pill">👥 <strong>${TOWNSPEOPLE.length}</strong></span>
        <span class="res-stat-pill">💛 ${t("residentsStatsFriends")}: <strong>${friendsCount} / ${TOWNSPEOPLE.length}</strong></span>
        <span class="res-stat-pill">📜 ${t("residentsStatsErrands")}: <strong>${activeErrandCount}</strong></span>
      </div>
      <div class="res-filter-row">
        <button class="tab-pill ${activeFilter === "all" ? "active" : ""}" data-rfilter="all" type="button">${t("residentsFilterAll")}</button>
        ${publicZones.map((zid) => `
          <button class="tab-pill ${activeFilter === zid ? "active" : ""}" data-rfilter="${zid}" type="button">${ZONES[zid].icon} ${t("zone_" + zid)}</button>
        `).join("")}
      </div>
      <div class="residents-grid">
        ${list.map((n) => {
          const xp = (state.friendships && state.friendships[n.id]) || 0;
          const lv = getFriendshipLevel(xp);
          const stars = "★".repeat(lv) + "☆".repeat(5 - lv);
          const hasErr = hasActiveErrandForNpc(n.id);
          return `
            <div class="resident-card ${hasErr ? "has-errand" : ""}" data-resident-id="${n.id}">
              <div class="resident-top">
                <div class="resident-ico">${n.badge}</div>
                <div>
                  <div class="resident-name">${t("npc_name_" + n.id)}</div>
                  <div class="resident-role">${t("npc_role_" + n.id)}</div>
                </div>
              </div>
              <div class="resident-tags">
                <span class="res-tag">${ZONES[n.zone].icon} ${t("zone_" + n.zone)}</span>
                ${hasErr ? `<span class="res-tag errand">${t("residentsErrandTag")}</span>` : ""}
                ${n.isProspect ? `<span class="res-tag prospect">${t("residentsProspectTag")}</span>` : ""}
              </div>
              <div class="resident-bottom">
                <span class="res-stars" title="Lv.${lv}">Lv.${lv} ${stars}</span>
                <button class="btn-small btn-gold" data-visit-zone="${n.zone}" data-visit-npc="${n.id}" type="button">🚶 ${t("residentsGoBtn")}</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `, "modal-wide");

    document.querySelectorAll("[data-rfilter]").forEach((btn) => {
      btn.onclick = () => {
        audio.tap();
        activeFilter = btn.dataset.rfilter;
        render();
      };
    });

    document.querySelectorAll("[data-visit-zone]").forEach((btn) => {
      btn.onclick = () => {
        audio.tap();
        const zid = btn.dataset.visitZone;
        state.zone = zid;
        engine?.setZone(zid);
        saveState();
        closeModal();
        renderHUD();
      };
    });
  };
  render();
}

// ===== v6.1 Authentic Weekly Friday Jumu'ah Modal =====
function openJumuahModal() {
  const render = () => {
    const totalDays = state.totalDays || 1;
    const isFri = isJumuahDay(totalDays);
    const daysLeft = daysUntilJumuah(totalDays);
    const doneThisFriday = state.jumuahDoneDay === totalDays;
    const prep = state.jumuahPrep || { ghusl: false, kahf: false, salawat: false };
    const allPrepped = prep.ghusl && prep.kahf && prep.salawat;
    const weekIdx = Math.floor((totalDays - 1) / 7) % JUMUAH_KHUTBAHS.length;
    const khutbah = JUMUAH_KHUTBAHS[weekIdx];

    if (!isFri) {
      openModal(t("jumuahTitle"), `
        <p class="modal-sub">${t("jumuahSub")}</p>
        <div class="jumuah-header-strip">
          <div>
            <strong>${t("jumuahCountdownTitle")}</strong>
            <div style="font-size:22px;color:#fae096;font-weight:800;margin-top:4px;">🕌 ${daysLeft}${t("jumuahCountdownDays")}</div>
          </div>
          <span class="jumuah-streak-badge">🔥 ${t("jumuahStreakLabel")}: ${state.jumuahStreak || 0} ${t("jumuahWeeksUnit")}</span>
        </div>
        <p class="modal-sub">${t("jumuahCountdownHint")}</p>
      `);
      return;
    }

    openModal(t("jumuahTitle"), `
      <p class="modal-sub">${t("jumuahSub")}</p>
      <div class="jumuah-header-strip">
        <div>
          <strong style="color:#fae096;">${t("jumuahBanner")}</strong>
          <div style="font-size:12.5px;color:#d6ebe6;margin-top:3px;">👥 ${t("jumuahCongregantsNote")}</div>
        </div>
        <span class="jumuah-streak-badge">🔥 ${t("jumuahStreakLabel")}: ${state.jumuahStreak || 0} ${t("jumuahWeeksUnit")}</span>
      </div>

      <h3 style="margin:0 0 8px;font-size:14.5px;color:#fae096;">${t("jumuahPrepTitle")}</h3>
      <div class="jumuah-step-list">
        ${["ghusl", "kahf", "salawat"].map((stepId) => {
          const checked = !!prep[stepId];
          return `
            <button class="jumuah-prep-btn ${checked ? "done" : ""}" data-jprep="${stepId}" type="button" ${doneThisFriday ? "disabled" : ""}>
              <span>${t("jumuahPrep_" + stepId)}</span>
              <span>${checked ? "✅" : "⬜"}</span>
            </button>
          `;
        }).join("")}
      </div>

      <h3 style="margin:0 0 8px;font-size:14.5px;color:#fae096;">${t("jumuahKhutbahTitle")}</h3>
      <div class="khutbah-card">
        <h4>${khutbah.icon} ${t("khutbah_" + khutbah.id + "_title")}</h4>
        <p>${t("khutbah_" + khutbah.id + "_body")}</p>
        <div style="font-size:12px;color:#b8d7d0;margin-bottom:8px;">${t("jumuahReflectPrompt")}</div>
        <div class="khutbah-choices">
          <button class="khutbah-choice-btn ${state.jumuahChoice === 1 ? "selected" : ""}" data-jchoice="1" type="button" ${doneThisFriday ? "disabled" : ""}>✦ ${t("khutbah_" + khutbah.id + "_c1")}</button>
          <button class="khutbah-choice-btn ${state.jumuahChoice === 2 ? "selected" : ""}" data-jchoice="2" type="button" ${doneThisFriday ? "disabled" : ""}>✦ ${t("khutbah_" + khutbah.id + "_c2")}</button>
        </div>
      </div>

      ${doneThisFriday
        ? `<div class="jumuah-done-banner">${t("jumuahDoneBanner")}</div>`
        : `<button class="btn-gold full-w" id="btnCompleteJumuah" type="button">${t("jumuahCompleteBtn")}</button>`
      }
    `, "modal-wide");

    document.querySelectorAll("[data-jprep]").forEach((btn) => {
      btn.onclick = () => {
        const key = btn.dataset.jprep;
        if (state.jumuahPrep[key]) return;
        audio.sparkle();
        state.jumuahPrep[key] = true;
        state.barakah += 2;
        saveState();
        renderHUD();
        showToast(t("jumuahPrepDoneMsg"));
        render();
      };
    });

    document.querySelectorAll("[data-jchoice]").forEach((btn) => {
      btn.onclick = () => {
        audio.tap();
        state.jumuahChoice = Number(btn.dataset.jchoice);
        saveState();
        render();
      };
    });

    if ($("btnCompleteJumuah")) {
      $("btnCompleteJumuah").onclick = () => {
        if (!allPrepped) {
          audio.softWarn();
          showToast(t("jumuahNeedPrepToast"));
          return;
        }
        audio.celebrate();
        state.jumuahDoneDay = totalDays;
        state.jumuahStreak = (state.jumuahStreak || 0) + 1;
        state.stats.deen += 6;
        state.stats.adab += 5;
        state.barakah += 15;
        // Boost friendship with all 4 Mosque regulars + 6 Friday congregants
        TOWNSPEOPLE.filter((n) => n.zone === "mosque" || n.fridayCongregant).forEach((n) => {
          addFriendshipXp(n.id, 8);
        });
        engine?.triggerCelebration();
        saveState();
        renderHUD();
        showToast(t("jumuahRewardToast"));
        render();
      };
    }
  };
  render();
}

// Settings & Language Modal
function openSettingsModal() {
  openModal(t("settingsTitle"), `
    <label class="field-label">${t("btnLanguage")}</label>
    <div class="lang-grid">
      ${LANGUAGES.map((l) => `
        <button class="tab-pill ${state.lang === l.code ? "active" : ""}" data-slang="${l.code}">${l.name}</button>
      `).join("")}
    </div>
    <label class="sfx-toggle">
      <input type="checkbox" id="sfxCheck" ${state.sfx ? "checked" : ""} />
      <span>${t("sfxLabel")}</span>
    </label>
    <button class="btn-outline full-w" id="resetBtn">↻ ${t("resetSave")}</button>
  `);

  document.querySelectorAll("[data-slang]").forEach((b) => {
    b.onclick = () => {
      state.lang = b.dataset.slang;
      applyLangDirection();
      saveState();
      renderAll();
      openSettingsModal();
    };
  });
  $("sfxCheck").onchange = (e) => {
    state.sfx = e.target.checked;
    audio.setEnabled(state.sfx);
    saveState();
  };
  $("resetBtn").onclick = () => {
    localStorage.removeItem(SAVE_KEY);
    state = defaultState();
    applyLangDirection();
    closeModal();
    renderAll();
  };
}

function renderAll() {
  applyLangDirection();
  renderTitleScreen();
  renderHUD();
}

function init() {
  audio.setEnabled(state.sfx);
  applyLangDirection();

  engine = new Engine25D($("worldCanvas"), {
    onWalk: () => audio.step(),
    onNpcTap: (npc) => {
      audio.tap();
      engine.showSpeech(t("npc_greet_" + npc.id), npc.x, npc.y);
      openNpcModal(npc);
    },
    getNpcName: (npc) => t("npc_name_" + npc.id),
    hasNpcErrand: (npc) => hasActiveErrandForNpc(npc.id),
    getAmbientGreeting: (npc, isFri) => {
      const pool = isFri
        ? ["ambient_fri_1", "ambient_fri_2", "ambient_fri_3", "ambient_fri_4"]
        : ["ambient_1", "ambient_2", "ambient_3", "ambient_4", "ambient_5"];
      const key = pool[Math.floor(Math.random() * pool.length)];
      return t(key);
    },
    onHorseTap: () => triggerAction("petHorse"),
    onCatTap: () => triggerAction("petCat"),
    onSpouseTap: () => {
      audio.sparkle();
      engine.showSpeech(t("npc_spouse"), engine.spousePos.x, engine.spousePos.y);
      state.barakah += 2;
      saveState();
      renderHUD();
    },
    onNearbyChange: (target) => {
      const btn = $("btnInteract");
      if (!btn) return;
      if (target) {
        $("interactIcon").textContent = target.badge || "✨";
        $("interactLabel").textContent = target.kind === "npc" && target.npc ? t("npc_name_" + target.npc.id) : t("btnInteract");
        btn.classList.remove("hidden");
      } else {
        btn.classList.add("hidden");
      }
    }
  });
  window.__mlEngine = engine;

  engine.setStateProvider(() => state);
  engine.setZone(state.zone);
  engine.setPrayerIndex(state.prayerIndex);
  engine.start();

  // Wire global buttons
  $("btnStartNew").onclick = () => { audio.tap(); openSetupModal(); };
  $("btnContinue").onclick = () => {
    audio.tap();
    state.started = true;
    saveState();
    renderAll();
  };
  $("btnPrayerToggle").onclick = () => {
    audio.tap();
    state.prayerIndex = (state.prayerIndex + 1) % PRAYER_TIMES.length;
    engine.setPrayerIndex(state.prayerIndex);
    saveState();
    renderHUD();
    showToast(t("prayerSwitched"));
  };
  $("btnSettings").onclick = () => { audio.tap(); openSettingsModal(); };
  if ($("btnWorldMap")) $("btnWorldMap").onclick = () => { audio.tap(); openWorldMapModal(); };
  if ($("btnResidents")) $("btnResidents").onclick = () => { audio.tap(); openResidentsModal(); };
  const goJumuah = () => {
    audio.tap();
    state.zone = "mosque";
    engine?.setZone("mosque");
    saveState();
    renderHUD();
    openJumuahModal();
  };
  if ($("hudWeekday")) $("hudWeekday").onclick = goJumuah;
  if ($("jumuahBanner")) $("jumuahBanner").onclick = goJumuah;
  if ($("btnInteract")) $("btnInteract").onclick = () => { engine?.interactNearby(); };

  // Wire 360° Smooth Analog Thumb Joystick (Pointer/Touch with setPointerCapture)
  const joyZone = $("joystick-zone");
  const joyKnob = $("joystick-knob");
  if (joyZone && joyKnob) {
    let joyPointerId = null;
    const maxR = 36;
    const updateJoy = (clientX, clientY) => {
      const r = joyZone.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      engine?.setJoystickVector(dx / maxR, dy / maxR);
    };
    const resetJoy = () => {
      joyPointerId = null;
      joyZone.classList.remove("active");
      joyKnob.style.transform = "translate3d(0, 0, 0)";
      engine?.setJoystickVector(0, 0);
    };
    joyZone.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      joyPointerId = e.pointerId;
      joyZone.setPointerCapture?.(e.pointerId);
      joyZone.classList.add("active");
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointermove", (e) => {
      if (joyPointerId !== e.pointerId) return;
      e.preventDefault();
      updateJoy(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointerup", (e) => {
      if (joyPointerId !== e.pointerId) return;
      e.preventDefault();
      resetJoy();
    });
    joyZone.addEventListener("pointercancel", () => resetJoy());
  }
  $("modalClose").onclick = () => { audio.tap(); closeModal(); };
  $("gameModal").onclick = (e) => {
    if (e.target === $("gameModal")) closeModal();
  };

  renderAll();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", init); else init();
window.__ML_DEBUG__ = {
  getState: () => state,
  getEngine: () => engine,
  openSetup: () => openSetupModal(),
  openWardrobe: () => openWardrobeModal(),
  openDecor: () => openDecorModal(),
  openCook: () => openCookModal(),
  openBazaar: () => openBazaarModal(),
  openMadrasa: () => openMadrasaModal(),
  openNikah: () => openNikahModal(),
  openResidents: () => openResidentsModal(),
  openJumuah: () => openJumuahModal(),
  openNpc: (id) => {
    const npc = TOWNSPEOPLE.find((n) => n.id === id);
    if (npc) openNpcModal(npc);
  },
  advanceDay: (n = 1) => { advanceDay(n); saveState(); renderHUD(); },
  setZone: (zid) => { state.zone = zid; engine?.setZone(zid); saveState(); renderHUD(); },
  setLang: (lang) => { state.lang = lang; applyLangDirection(); saveState(); renderAll(); },
  closeModal
};
