import { loadSpritesV72, getNpcPortraitUrl, drawPlayerPortrait } from "./sprites_v72.js";
// Muslim Life v7 — Portrait-First Isometric Sims-Style Life Sim Controller
import { HalalAudio } from "./audio.js";
import {
  PRAYER_TIMES, WEEKDAYS, SKIN_TONES, COLOR_PALETTES,
  WARDROBE_CATALOG, defaultOutfit, defaultPresets,
  SHOP_ITEMS, TOWNSPEOPLE, DAILY_ERRANDS, KHUTBAH_THEMES, QURAN_REFLECTIONS
} from "./data_v7.js";
import { LANGUAGES, t } from "./i18n_v7.js";
import {
  createDefaultHomeObjects, buildMaps, isTileWalkable,
  findInteractionTile, findPath, isoToScreen, crossesDivider
} from "./iso_world.js";
import { IsoRenderer } from "./renderer_3d.js";
import { drawIsoCharacter } from "./iso_character.js";

const SAVE_KEY = "muslim_life_v7_save";
const audio = new HalalAudio();

// Register Service Worker quietly
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function createFreshState(lang = "ko", name = "아미나", gender = "female", tone = "olive") {
  return {
    version: 7,
    lang,
    name,
    gender,
    tone,
    outfit: defaultOutfit(gender),
    face: { shape: "oval", eyes: "almond", brows: "soft_arch", nose: "straight", beard: "none", hair: "short_neat" },
    presets: defaultPresets(gender),
    activePreset: "daily",
    day: 1,
    weekdayIdx: 4, // Wed (0=sat..6=fri)
    prayerIdx: 2,  // Asr
    gold: 180,
    wuduReady: false,
    shoesPlaced: false,
    needs: { energy: 86, hunger: 80, hygiene: 84, social: 74, fun: 78, deen: 82 },
    currentMap: "home",
    player: { col: 6.5, row: 7.2, dir: "se", pose: "idle", walkPhase: 0, poseTimer: 0 },
    homeObjects: createDefaultHomeObjects(),
    layoutVersion: 90,
    inventory: [],        // [{ id, qty }]
    unlockedShop: [],     // shop item ids unlocked (wardrobe/tasbih)
    friendships: {},      // npcId -> 0..100
    greetedToday: [],
    activeErrand: null,   // errandId
    completedErrands: [],
    jumuahPrep: { ghusl: false, kahf: false, salawat: false },
    jumuahDoneDay: -1,
    jumuahStreak: 0,
    sfxOn: false,
    needsOpen: false
  };
}

let state = createFreshState();
let maps = buildMaps(state.homeObjects);
let runtime = {
  time: 0,
  path: [],
  walkTarget: null,
  pendingAction: null,
  doorCooldown: 0,
  transition: null, // { phase: "out"|"in", alpha: 0, targetMap, targetCol, targetRow }
  particles: [],
  decorateMode: false,
  selectedDecorUid: null,
  movingDecorUid: null,
  placingShopItemId: null,
  npcs: [],
  critters: [],
  frameTimes: [],
  gentleRestShown: false,
  started: false
};

const $ = (id) => document.getElementById(id);
const canvas = $("worldCanvas");
const renderer = new IsoRenderer(canvas);
const T = (key) => t(state.lang, key);

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 7) return false;
    state = { ...createFreshState(parsed.lang || "ko", parsed.name || "아미나", parsed.gender || "female", parsed.tone || "olive"), ...parsed };
    if (!Array.isArray(state.homeObjects) || state.homeObjects.length < 5) {
      state.homeObjects = createDefaultHomeObjects();
    } else if (parsed.layoutVersion !== 90) {
      // Adapt existing saves to the new floor plan, keeping colors and purchased decorations.
      const old = state.homeObjects;
      const fresh = createDefaultHomeObjects();
      for (const o of fresh) {
        const prev = old.find(x => x.uid === o.uid);
        if (prev) {
          if (prev.color) o.color = prev.color;
          if (prev.accent) o.accent = prev.accent;
        }
      }
      state.homeObjects = fresh;
      const hm = buildMaps(fresh).home;
      for (const prev of old) {
        if (!prev.fromShopId) continue;
        let placed = false;
        const ow = prev.w || 1, oh = prev.h || 1;
        for (let r = hm.rows - 2; r >= 1 && !placed; r--) {
          for (let c = hm.cols - 2; c >= 1 && !placed; c--) {
            let free = true;
            for (let dc = 0; dc < ow; dc++) for (let dr = 0; dr < oh; dr++) {
              const cc = c + dc, rr = r + dr;
              if (!isTileWalkable(hm, cc, rr) || hm.objects.some(o => cc >= o.col && cc < o.col + (o.w || 1) && rr >= o.row && rr < o.row + (o.h || 1))) free = false;
              if (cc >= 4 && cc <= 7 && rr >= 6) free = false;
            }
            if (free) {
              fresh.push({ ...prev, col: c, row: r });
              placed = true;
            }
          }
        }
        if (!placed) addInventoryItem(prev.fromShopId, 1);
      }
    }
    if (parsed.layoutVersion !== 90) {
      state.layoutVersion = 90;
      const testMaps = buildMaps(state.homeObjects);
      const cm = testMaps[state.currentMap] || testMaps.home;
      if (cm.indoor) {
        const entries = { home: [6.5, 10.2], cafe: [5.5, 8.2], shop: [4.5, 8.2], mosque: [6.5, 9.2] };
        const e = entries[cm.id];
        state.player.col = e[0]; state.player.row = e[1];
      } else if (!isTileWalkable(cm, Math.floor(state.player.col), Math.floor(state.player.row))) {
        state.player.col = 3.5; state.player.row = 8.3;
      }
    }
    maps = buildMaps(state.homeObjects);
    if (!state.face || typeof state.face !== "object") {
      state.face = { shape: "oval", eyes: "almond", brows: "soft_arch", nose: "straight", beard: "none", hair: "short_neat" };
    }
    if (parsed.v72Migrated !== true) { state.needsOpen = false; state.v72Migrated = true; }
    audio.setEnabled(!!state.sfxOn);
    return true;
  } catch (_) {
    return false;
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function spawnParticles(col, row, glyph, count = 4) {
  for (let i = 0; i < count; i++) {
    runtime.particles.push({
      col, row, glyph,
      ox: (Math.random() - 0.5) * 24,
      life: 1.0 + i * 0.15
    });
  }
}

function isFriday() { return WEEKDAYS[state.weekdayIdx] === "fri"; }

function rebuildNpcsForCurrentMap() {
  const fri = isFriday();
  const list = [];
  for (const def of TOWNSPEOPLE) {
    const m = fri ? def.friMap : def.map;
    if (m !== state.currentMap) continue;
    const col = fri ? def.friCol : def.col;
    const row = fri ? def.friRow : def.row;
    list.push({
      ...def,
      col, row, homeCol: col, homeRow: row,
      dir: (fri && m === "mosque") ? "nw" : "se",
      pose: "idle", targetPose: "idle", walkPhase: 0,
      path: [],
      moveTimer: 1.5 + Math.random() * 3.5,
      wanderTimer: 2.5 + Math.random() * 5,
      bubble: "", bubbleTimer: 0
    });
  }
  runtime.npcs = list;

  // Ambient halal living critters: tabby house/park cat & gentle park doves
  if (state.currentMap === "home") {
    runtime.critters = [{ kind: "cat", col: 3.5, row: 9.2, dir: "se", moving: false, timer: 2.5, tx: 3.5, ty: 9.2 }];
  } else if (state.currentMap === "outdoor") {
    runtime.critters = [
      { kind: "cat",  col: 5.5,  row: 8.6,  dir: "se", moving: false, timer: 2.0, tx: 5.5, ty: 8.6 },
      { kind: "bird", col: 10.6, row: 15.8, seed: 0.4, dir: "se", moving: false, timer: 1.5, tx: 10.6, ty: 15.8 },
      { kind: "bird", col: 13.4, row: 14.3, seed: 2.1, dir: "sw", moving: false, timer: 2.2, tx: 13.4, ty: 14.3 },
      { kind: "cat",  col: 18.4, row: 12.2, dir: "sw", moving: false, timer: 3.0, tx: 18.4, ty: 12.2 },
      { kind: "bird", col: 8.2,  row: 16.4, seed: 1.2, dir: "se", moving: false, timer: 1.8, tx: 8.2, ty: 16.4 }
    ];
  } else {
    runtime.critters = [];
  }
}

function applyLanguage() {
  const langDef = LANGUAGES.find(l => l.code === state.lang) || LANGUAGES[0];
  document.documentElement.lang = langDef.code;
  document.documentElement.dir = langDef.dir;

  $("titleMain").textContent = T("appTitle");
  $("titleSub").textContent = T("v7Subtitle");
  $("titleTagline").textContent = T("v7Tagline");
  $("btnStartNew").textContent = T("btnStartNew");
  $("btnContinue").textContent = T("btnContinue");
  $("lblNeedsToggle").textContent = T("needsTitle");
  $("needsPanelTitle").textContent = T("needsTitle");
  $("lblDecorate").textContent = runtime.decorateMode ? T("btnDecorDone") : T("btnDecorate");
  $("walkHint").textContent = T("walkHintV7");
  $("jumuahBanner").textContent = T("jumuahBanner");

  renderTitleLangRow();
  updateHud();
}

function renderTitleLangRow() {
  const row = $("titleLangRow");
  row.innerHTML = "";
  for (const l of LANGUAGES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-chip" + (l.code === state.lang ? " active" : "");
    btn.textContent = l.name;
    btn.onclick = () => {
      state.lang = l.code;
      audio.tap();
      applyLanguage();
      saveState();
    };
    row.appendChild(btn);
  }
}

function updateHud() {
  const locIcons = { outdoor: "🌳", home: "🏡", cafe: "☕", mosque: "🕌", shop: "🛍️" };
  $("hudLocation").textContent = (locIcons[state.currentMap] || "🏡") + " " + T("loc_" + state.currentMap);
  const wdKey = "weekday_" + WEEKDAYS[state.weekdayIdx];
  $("hudDay").textContent = T(wdKey) + " · " + state.day + T("dayLabel");
  const pr = PRAYER_TIMES[state.prayerIdx] || PRAYER_TIMES[1];
  $("btnPrayer").textContent = pr.icon + " " + T("prayer_" + pr.id).split(" ")[0];
  $("valGold").textContent = String(state.gold);
  $("valNpcCount").textContent = String(TOWNSPEOPLE.length);

  // Decorate button only inside home
  const decBtn = $("btnDecorate");
  decBtn.classList.toggle("hidden", state.currentMap !== "home");
  decBtn.classList.toggle("active", runtime.decorateMode);
  $("lblDecorate").textContent = runtime.decorateMode ? T("btnDecorDone") : T("btnDecorate");

  // Friday Jumu'ah banner
  const showJumuah = isFriday() && runtime.started;
  $("jumuahBanner").classList.toggle("hidden", !showJumuah);
  $("phoneStage").classList.toggle("has-jumuah", showJumuah);

  // Needs panel
  const avg = (state.needs.energy + state.needs.hunger + state.needs.hygiene + state.needs.social + state.needs.fun + state.needs.deen) / 6;
  const moodCol = avg >= 60 ? "#35d483" : (avg >= 35 ? "#f2b84b" : "#eb6b56");
  $("moodDot").style.background = moodCol;
  $("moodDot").style.boxShadow = "0 0 8px " + moodCol;

  const wuduEl = $("wuduBadge");
  wuduEl.textContent = state.wuduReady ? T("wuduReady") : T("wuduNeeded");
  wuduEl.classList.toggle("ready", !!state.wuduReady);

  $("needsPanel").classList.toggle("hidden", !state.needsOpen || runtime.decorateMode);
  const grid = $("needsGrid");
  grid.innerHTML = "";
  const needDefs = [
    ["energy", "⚡"], ["hunger", "🍲"], ["hygiene", "💧"],
    ["social", "💬"], ["fun", "✨"], ["deen", "🕌"]
  ];
  for (const [k, ico] of needDefs) {
    const val = Math.round(state.needs[k]);
    const col = val >= 60 ? "#35d483" : (val >= 35 ? "#f2b84b" : "#eb6b56");
    const div = document.createElement("div");
    div.className = "need-item";
    div.innerHTML =
      '<div class="need-lbl"><span>' + ico + " " + T("need_" + k) + '</span><span>' + val + '</span></div>' +
      '<div class="need-bar"><div class="need-fill" style="width:' + val + '%;background:' + col + '"></div></div>';
    grid.appendChild(div);
  }
}

function adjustNeeds(deltas) {
  for (const [k, v] of Object.entries(deltas)) {
    if (state.needs[k] !== undefined) {
      state.needs[k] = clamp(state.needs[k] + v, 0, 100);
    }
  }
  updateHud();
  saveState();
}

// ===== PHYSICAL DOOR TRANSITION =====
function triggerDoorTransition(portal) {
  if (runtime.transition || runtime.doorCooldown > 0) return;
  audio.tap();
  closeActionSheet();
  if (runtime.decorateMode) toggleDecorateMode(false);
  runtime.path = [];
  runtime.walkTarget = null;
  runtime.pendingAction = null;
  runtime.transition = {
    phase: "out",
    alpha: 0,
    targetMap: portal.targetMap,
    targetCol: portal.targetCol,
    targetRow: portal.targetRow
  };
}

function completeDoorSwap(tr) {
  state.currentMap = tr.targetMap;
  state.player.col = tr.targetCol;
  state.player.row = tr.targetRow;
  state.player.pose = "idle";
  state.player.dir = tr.targetMap === "outdoor" ? "se" : "nw";
  renderer._camInit = false; // snap cleanly to entrance
  renderer.panOffsetX = 0; renderer.panOffsetY = 0; renderer.userZoom = null;
  runtime.doorCooldown = 0.6;
  rebuildNpcsForCurrentMap();
  updateHud();
  saveState();
}

// ===== OBJECT INTERACTIONS (SIMS STYLE) =====
function getActionsForObject(obj) {
  const acts = [];
  switch (obj.type) {
    case "bed":
      acts.push({ id: "sleep", label: "🌙 " + T("act_sleep") });
      acts.push({ id: "nap",   label: "🌿 " + T("act_nap") });
      break;
    case "prayer_mat":
      acts.push({ id: "pray",  label: "🕌 " + T("act_pray") });
      break;
    case "wudu_sink":
      acts.push({ id: "wudu",  label: "💧 " + T("act_wudu") });
      break;
    case "stove":
      acts.push({ id: "cook",  label: "🍲 " + T("act_cook") });
      break;
    case "fridge":
      acts.push({ id: "snack", label: "🍎 " + T("act_snack") });
      break;
    case "dining_table":
      acts.push({ id: "eat_tea", label: "🫖 " + T("act_eat_tea") });
      break;
    case "bookshelf":
    case "quran_stand":
      acts.push({ id: "study_quran", label: "📖 " + T("act_study_quran") });
      break;
    case "sofa":
    case "floor_cushion":
      acts.push({ id: "sit_relax",   label: "🛋️ " + T("act_sit_relax") });
      acts.push({ id: "call_family", label: "💬 " + T("act_call_family") });
      break;
    case "wardrobe":
      acts.push({ id: "dress_up", label: "👗 " + T("act_dress_up") });
      break;
    case "door_home":
    case "door_cafe":
    case "door_shop":
    case "door_mosque":
      acts.push({ id: "enter_door", label: "🚪 " + T("act_enter") });
      break;
    case "door_out":
      acts.push({ id: "exit_door", label: "🚶 " + T("act_exit") });
      break;
    case "bench":
      acts.push({ id: "bench_sit", label: "🌳 " + T("act_bench_sit") });
      break;
    case "fountain":
      acts.push({ id: "fountain_watch", label: "⛲ " + T("act_fountain_watch") });
      break;
    case "cafe_counter":
    case "cafe_table":
    case "pastry_case":
      acts.push({ id: "order_chai",   label: "☕ " + T("act_order_chai") });
      acts.push({ id: "order_pastry", label: "🥐 " + T("act_order_pastry") });
      break;
    case "shop_counter":
    case "shop_shelf":
    case "attar_display":
    case "market_baskets":
      acts.push({ id: "open_shop", label: "🛍️ " + T("act_open_shop") });
      break;
    case "shoe_rack":
      acts.push({ id: "place_shoes", label: "👟 " + T("act_place_shoes") });
      break;
    case "mihrab":
      acts.push({ id: "pray_mosque", label: "🕌 " + T("act_pray_congregation") });
      if (isFriday()) acts.push({ id: "jumuah_open", label: T("act_jumuah_open") });
      break;
    case "floor_lantern":
    case "iznik_vase":
    case "small_plant":
    case "decor_books":
    case "nightstand":
    case "coffee_table":
    case "bicycle":
    case "minbar":
      acts.push({ id: "admire", label: "✨ " + T("act_admire_decor") });
      break;
  }
  return acts;
}

function openActionSheet(obj) {
  const acts = getActionsForObject(obj);
  if (!acts.length) return;
  $("actionSheetTitle").textContent = T("obj_" + obj.type);
  const box = $("actionSheetBtns");
  box.innerHTML = "";
  for (const a of acts) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sheet-action-btn";
    btn.textContent = a.label;
    btn.onclick = () => {
      audio.tap();
      closeActionSheet();
      walkToAndExecute(obj, a.id);
    };
    box.appendChild(btn);
  }
  $("actionSheet").classList.remove("hidden");
}

function closeActionSheet() {
  $("actionSheet").classList.add("hidden");
}

function walkToAndExecute(obj, actionId) {
  const map = maps[state.currentMap];
  const dest = findInteractionTile(map, obj, state.player.col, state.player.row);
  const p = findPath(map, state.player.col, state.player.row, dest.col, dest.row);
  runtime.path = p;
  runtime.walkTarget = dest;
  runtime.pendingAction = { obj, actionId };
  if (p.length === 0) {
    executeObjectAction(obj, actionId);
    runtime.pendingAction = null;
  }
}

function executeObjectAction(obj, actionId) {
  const pc = state.player.col, pr = state.player.row;
  switch (actionId) {
    case "enter_door":
    case "exit_door":
      if (obj.portal) triggerDoorTransition(obj.portal);
      break;
    case "sleep":
      state.player.pose = "sleep"; state.player.poseTimer = 2.6;
      spawnParticles(pc, pr, "💤", 4);
      audio.sparkle();
      adjustNeeds({ energy: 45, hunger: -6, fun: 8 });
      advancePrayerTime(true);
      showToast(T("toast_slept"));
      break;
    case "nap":
      state.player.pose = "sleep"; state.player.poseTimer = 1.8;
      spawnParticles(pc, pr, "🌿", 3);
      audio.sparkle();
      adjustNeeds({ energy: 22, fun: 5 });
      showToast(T("toast_napped"));
      break;
    case "wudu":
      state.player.pose = "wudu"; state.player.poseTimer = 1.8;
      state.wuduReady = true;
      spawnParticles(pc, pr, "💧", 5);
      audio.water();
      adjustNeeds({ hygiene: 28, deen: 8, energy: 4 });
      showToast(T("toast_wudu"));
      break;
    case "pray":
    case "pray_mosque":
      if (!state.wuduReady) {
        openWuduReminderModal(obj, actionId);
        return;
      }
      performSalah(actionId === "pray_mosque");
      break;
    case "cook":
      state.player.pose = "cook"; state.player.poseTimer = 2.0;
      spawnParticles(pc, pr, "🍲", 4);
      audio.sparkle();
      adjustNeeds({ hunger: 36, fun: 10, energy: -6 });
      showToast(T("toast_cooked"));
      break;
    case "snack":
      state.player.pose = "idle"; state.player.poseTimer = 1.0;
      spawnParticles(pc, pr, "🍎", 3);
      audio.tap();
      adjustNeeds({ hunger: 20, energy: 5 });
      showToast(T("toast_snack"));
      break;
    case "eat_tea":
      state.player.pose = "sit"; state.player.poseTimer = 1.8;
      spawnParticles(pc, pr, "🫖", 3);
      audio.sparkle();
      adjustNeeds({ hunger: 22, energy: 10, fun: 8 });
      showToast(T("toast_tea"));
      break;
    case "study_quran":
      state.player.pose = "read"; state.player.poseTimer = 2.2;
      spawnParticles(pc, pr, "📖", 3);
      audio.sparkle();
      adjustNeeds({ deen: 16, fun: 10, energy: -3 });
      openQuranModal();
      break;
    case "sit_relax":
    case "bench_sit":
    case "fountain_watch":
      state.player.pose = "sit"; state.player.poseTimer = 2.2;
      spawnParticles(pc, pr, "🌿", 3);
      audio.tap();
      adjustNeeds({ energy: 16, fun: 14 });
      showToast(T("toast_relaxed"));
      break;
    case "call_family":
      state.player.pose = "sit"; state.player.poseTimer = 1.8;
      spawnParticles(pc, pr, "💬", 4);
      audio.sparkle();
      adjustNeeds({ social: 24, fun: 12, deen: 4 });
      showToast(T("toast_family"));
      break;
    case "dress_up":
      openDressingRoom();
      break;
    case "order_chai":
      if (state.gold < 12) { showToast(T("toast_no_gold")); return; }
      state.gold -= 12;
      state.player.pose = "sit"; state.player.poseTimer = 1.8;
      spawnParticles(pc, pr, "☕", 4);
      audio.coin();
      adjustNeeds({ hunger: 18, energy: 14, social: 12, fun: 10 });
      showToast(T("toast_chai"));
      break;
    case "order_pastry":
      if (state.gold < 20) { showToast(T("toast_no_gold")); return; }
      state.gold -= 20;
      state.player.pose = "sit"; state.player.poseTimer = 1.8;
      spawnParticles(pc, pr, "🥐", 4);
      audio.coin();
      adjustNeeds({ hunger: 30, energy: 10, fun: 16, social: 10 });
      showToast(T("toast_pastry"));
      break;
    case "open_shop":
      openShopModal("goods");
      break;
    case "place_shoes":
      state.shoesPlaced = true;
      spawnParticles(pc, pr, "✨", 3);
      audio.tap();
      adjustNeeds({ deen: 6, hygiene: 6 });
      showToast(T("toast_shoes"));
      break;
    case "jumuah_open":
      openJumuahModal();
      break;
    case "admire":
      spawnParticles(pc, pr, "✨", 3);
      audio.sparkle();
      adjustNeeds({ fun: 10, deen: 4 });
      showToast(T("toast_used_item"));
      break;
  }
}

function performSalah(inMosque) {
  state.player.pose = "pray_sujood";
  state.player.poseTimer = 2.6;
  spawnParticles(state.player.col, state.player.row, "✨", 5);
  audio.celebrate();
  adjustNeeds({ deen: inMosque ? 28 : 20, fun: 12, social: inMosque ? 12 : 0, energy: -4 });
  showToast(T("toast_prayed"));
}

function openWuduReminderModal(obj, actionId) {
  openModal("💧 " + T("wuduNeeded"), (body) => {
    const p = document.createElement("p");
    p.className = "card-sub";
    p.textContent = T("wuduReminder");
    body.appendChild(p);
    const b1 = document.createElement("button");
    b1.className = "btn-gold";
    b1.textContent = "💧 " + T("goWuduBtn");
    b1.onclick = () => {
      closeModal();
      const sink = maps[state.currentMap].objects.find(o => o.type === "wudu_sink");
      if (sink) walkToAndExecute(sink, "wudu");
    };
    const b2 = document.createElement("button");
    b2.className = "btn-outline";
    b2.textContent = "🕌 " + T("prayAnywayBtn");
    b2.onclick = () => {
      closeModal();
      performSalah(actionId === "pray_mosque");
    };
    body.appendChild(b1);
    body.appendChild(b2);
  });
}

function openQuranModal() {
  const q = QURAN_REFLECTIONS[state.day % QURAN_REFLECTIONS.length];
  openModal("📖 " + T("act_study_quran"), (body) => {
    const card = document.createElement("div");
    card.className = "card-row";
    card.innerHTML = '<div class="card-info"><div class="card-title">' + q.ref + '</div><div class="card-sub">' + T(q.id + "_text") + '</div></div>';
    body.appendChild(card);
  });
}

function advancePrayerTime(quiet = false) {
  state.prayerIdx = (state.prayerIdx + 1) % PRAYER_TIMES.length;
  if (state.prayerIdx === 0) {
    state.day += 1;
    state.weekdayIdx = (state.weekdayIdx + 1) % 7;
    state.greetedToday = [];
    state.wuduReady = false;
    state.jumuahPrep = { ghusl: false, kahf: false, salawat: false };
    rebuildNpcsForCurrentMap();
  }
  updateHud();
  saveState();
  if (!quiet) {
    const pr = PRAYER_TIMES[state.prayerIdx];
    showToast(pr.icon + " " + T("prayer_" + pr.id));
  }
}

// ===== FULL-SCREEN PORTRAIT DRESSING ROOM =====
const DRESS_DIRS = ["se", "sw", "nw", "ne"];
let dressState = { dirIdx: 0, tab: "head" };

function openDressingRoom() {
  closeActionSheet();
  dressState.tab = "head";
  dressState.dirIdx = 0;
  $("dressTitle").textContent = T("dressTitle");
  $("btnDressDone").textContent = T("dressDone");
  $("btnRotLeft").textContent = T("dressRotateLeft");
  $("btnRotRight").textContent = T("dressRotateRight");
  $("dressingOverlay").classList.remove("hidden");
  renderDressingUI();
}

function renderDressingPreview() {
  const dc = $("dressCanvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = 240, cssH = 260;
  if (dc.width !== cssW * dpr || dc.height !== cssH * dpr) {
    dc.width = cssW * dpr;
    dc.height = cssH * dpr;
  }
  const dctx = dc.getContext("2d");
  dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dctx.clearRect(0, 0, cssW, cssH);

  // Subtle emerald-gold spotlight pedestal under 3D character
  const ped = dctx.createRadialGradient(cssW * 0.5, cssH - 28, 6, cssW * 0.5, cssH - 28, 68);
  ped.addColorStop(0, "rgba(217, 180, 98, 0.36)");
  ped.addColorStop(0.65, "rgba(31, 111, 88, 0.22)");
  ped.addColorStop(1, "rgba(31, 111, 88, 0)");
  dctx.fillStyle = ped;
  dctx.beginPath();
  dctx.ellipse(cssW * 0.5, cssH - 28, 68, 22, 0, 0, Math.PI * 2);
  dctx.fill();

  const dir = DRESS_DIRS[dressState.dirIdx];
  const faceZoom = dressState.tab === "face";
  const showPortrait = (dressState.dirIdx === 0) || faceZoom;
  let drewPortrait = false;
  if (showPortrait) {
    // Warm golden-hour storybook glow behind shoujo portrait
    const glow = dctx.createRadialGradient(cssW * 0.5, cssH * 0.42, 12, cssW * 0.5, cssH * 0.48, 125);
    glow.addColorStop(0, "rgba(255, 240, 200, 0.28)");
    glow.addColorStop(0.7, "rgba(217, 180, 98, 0.10)");
    glow.addColorStop(1, "rgba(31, 111, 88, 0)");
    dctx.fillStyle = glow;
    dctx.fillRect(0, 0, cssW, cssH);
    drewPortrait = drawPlayerPortrait(dctx, {
      gender: state.gender,
      toneId: state.tone,
      outfit: state.outfit,
      x: 0, y: 0, w: cssW, h: cssH - 8,
      faceZoom,
      onLoad: () => { if (!$("dressingOverlay").classList.contains("hidden")) renderDressingPreview(); }
    });
  }
  if (!drewPortrait) {
    drawIsoCharacter(dctx, {
      x: cssW * 0.5,
      y: cssH - 22,
      scale: 2.35,
      gender: state.gender,
      toneId: state.tone,
      outfit: state.outfit,
      face: state.face || null,
      dir,
      pose: "idle",
      walkPhase: 0,
      showPlumbob: false,
      shadowAlpha: 0.26,
      time: runtime.time
    });
  }
  const lbl = $("dressDirLbl");
  if (lbl) lbl.textContent = showPortrait ? (faceZoom ? "FACE" : "PORTRAIT") : dir.toUpperCase();
}

function renderDressingUI() {
  renderDressingPreview();

  // 3 Preset Slots (Daily, Mosque/Jumu'ah, Eid) + Save button
  const prRow = $("dressPresets");
  prRow.innerHTML = "";
  for (const pk of ["daily", "mosque", "eid"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "preset-chip" + (state.activePreset === pk ? " active" : "");
    b.textContent = T("preset_" + pk);
    b.onclick = () => {
      audio.tap();
      state.activePreset = pk;
      if (state.presets[pk]) state.outfit = { ...state.presets[pk] };
      renderDressingUI();
      saveState();
      showToast(T("toast_preset_loaded"));
    };
    prRow.appendChild(b);
  }
  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "preset-chip";
  saveBtn.textContent = "💾 " + T("presetSave");
  saveBtn.onclick = () => {
    audio.sparkle();
    state.presets[state.activePreset] = { ...state.outfit };
    saveState();
    showToast(T("toast_preset_saved"));
  };
  prRow.appendChild(saveBtn);

  // Category Tabs
  const tabs = ["look", "face", "head", "main", "outer", "shoes", "bag", "acc"];
  const tabRow = $("dressTabs");
  tabRow.innerHTML = "";
  for (const tb of tabs) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dress-tab" + (dressState.tab === tb ? " active" : "");
    b.textContent = T("slot_" + tb);
    b.onclick = () => {
      audio.tap();
      dressState.tab = tb;
      renderDressingUI();
    };
    tabRow.appendChild(b);
  }

  // Items Grid & Color Swatches
  const itemsEl = $("dressItems");
  const colorsEl = $("dressColors");
  itemsEl.innerHTML = "";
  colorsEl.innerHTML = "";

  if (dressState.tab === "look") {
    // Gender + 5 Skin Tone Presets
    for (const g of ["female", "male"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dress-item-btn" + (state.gender === g ? " active" : "");
      b.textContent = g === "female" ? "👩 " + T("genderFemale") : "👨 " + T("genderMale");
      b.onclick = () => {
        if (state.gender === g) return;
        audio.tap();
        state.gender = g;
        state.outfit = defaultOutfit(g);
        state.presets = defaultPresets(g);
        renderDressingUI();
        saveState();
      };
      itemsEl.appendChild(b);
    }
    for (const sk of SKIN_TONES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dress-item-btn" + (state.tone === sk.id ? " active" : "");
      b.innerHTML = '<span><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:' + sk.skin + ';margin-inline-end:6px;vertical-align:middle"></i>' + T("look_" + sk.id) + '</span>';
      b.onclick = () => {
        audio.tap();
        state.tone = sk.id;
        renderDressingUI();
        saveState();
      };
      itemsEl.appendChild(b);
    }
    return;
  }

  if (dressState.tab === "face") {
    const face = state.face || (state.face = { shape: "oval", eyes: "almond", brows: "soft_arch", nose: "straight", beard: "none", hair: "short_neat" });
    const groups = [
      ["shape", ["oval", "round", "long", "square", "heart"]],
      ["eyes", ["almond", "big_round", "wide_bright", "gentle_narrow", "mature"]],
      ["brows", ["soft_arch", "thick_bold", "straight", "high_arch", "grey_bushy"]],
      ["nose", ["straight", "button", "prominent", "wide"]]
    ];
    if (state.gender === "male") {
      groups.push(["beard", ["none", "stubble", "trimmed", "full", "grey_full", "sunnah", "goatee"]]);
      groups.push(["hair", ["short_neat", "wavy_part", "curly_crop", "silver_neat"]]);
    }
    for (const [gk, opts] of groups) {
      const h = document.createElement("div");
      h.className = "face-group-title";
      h.textContent = T("face_" + gk);
      itemsEl.appendChild(h);
      const row = document.createElement("div");
      row.className = "face-chip-row";
      for (const op of opts) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "face-chip" + (face[gk] === op ? " active" : "");
        b.textContent = T("face_" + gk + "_" + op);
        b.onclick = () => {
          audio.tap();
          face[gk] = op;
          renderDressingUI();
          saveState();
        };
        row.appendChild(b);
      }
      itemsEl.appendChild(row);
    }
    return;
  }

  const slot = dressState.tab;
  const catalog = WARDROBE_CATALOG[state.gender][slot] || [];
  for (const item of catalog) {
    const unlocked = item.unlocked || (item.shopItemId && state.unlockedShop.includes(item.shopItemId));
    const b = document.createElement("button");
    b.type = "button";
    b.className = "dress-item-btn" + (state.outfit[slot] === item.id ? " active" : "") + (!unlocked ? " locked" : "");
    b.innerHTML = '<span>' + T("w_" + item.id) + '</span>' + (!unlocked ? '<span class="dress-item-sub">' + T("lockedShopHint") + '</span>' : '');
    b.onclick = () => {
      if (!unlocked) { showToast(T("lockedShopHint")); return; }
      audio.tap();
      state.outfit[slot] = item.id;
      renderDressingUI();
      saveState();
    };
    itemsEl.appendChild(b);
  }

  // Color palette for current slot
  const palMap = { head: "hijab", main: "garment", outer: "outer", shoes: "shoes", bag: "bag" };
  const palKey = palMap[slot];
  if (palKey && COLOR_PALETTES[palKey]) {
    const colorField = slot + "Color";
    for (const sw of COLOR_PALETTES[palKey]) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "swatch-dot" + (state.outfit[colorField] === sw.hex ? " active" : "");
      dot.style.background = sw.hex;
      dot.onclick = () => {
        audio.tap();
        state.outfit[colorField] = sw.hex;
        renderDressingUI();
        saveState();
      };
      colorsEl.appendChild(dot);
    }
  }
}

// ===== HOME DECORATING MODE =====
function toggleDecorateMode(force) {
  runtime.decorateMode = (typeof force === "boolean") ? force : !runtime.decorateMode;
  runtime.selectedDecorUid = null;
  runtime.movingDecorUid = null;
  runtime.placingShopItemId = null;
  closeActionSheet();
  $("decorBar").classList.toggle("hidden", !runtime.decorateMode);
  $("thumbDock").classList.toggle("hidden", runtime.decorateMode);
  updateHud();
  if (runtime.decorateMode) renderDecorBar();
}

function renderDecorBar() {
  const info = $("decorInfo");
  const acts = $("decorActions");
  const swEl = $("decorSwatches");
  acts.innerHTML = "";
  swEl.innerHTML = "";
  swEl.classList.add("hidden");

  if (runtime.movingDecorUid || runtime.placingShopItemId) {
    info.textContent = "📍 " + T("decorTapFloor");
    const cancel = document.createElement("button");
    cancel.className = "decor-btn";
    cancel.textContent = "✕";
    cancel.onclick = () => { runtime.movingDecorUid = null; runtime.placingShopItemId = null; renderDecorBar(); };
    acts.appendChild(cancel);
    return;
  }

  const sel = state.homeObjects.find(o => o.uid === runtime.selectedDecorUid);
  if (sel) {
    info.textContent = "🏡 " + T("obj_" + sel.type);
    if (sel.movable !== false) {
      const bMove = document.createElement("button");
      bMove.className = "decor-btn primary";
      bMove.textContent = "↔️ " + T("decorMove");
      bMove.onclick = () => { runtime.movingDecorUid = sel.uid; renderDecorBar(); };
      acts.appendChild(bMove);

      const bRot = document.createElement("button");
      bRot.className = "decor-btn";
      bRot.textContent = "🔄 " + T("decorRotate");
      bRot.onclick = () => {
        const tmp = sel.w; sel.w = sel.h; sel.h = tmp;
        audio.tap(); saveState();
      };
      acts.appendChild(bRot);
    }
    if (sel.recolorable) {
      swEl.classList.remove("hidden");
      for (const sw of COLOR_PALETTES.decor) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "swatch-dot" + (sel.color === sw.hex ? " active" : "");
        dot.style.background = sw.hex;
        dot.onclick = () => {
          sel.color = sw.hex; sel.accent = sw.accent;
          audio.tap(); saveState(); renderDecorBar();
        };
        swEl.appendChild(dot);
      }
    }
    if (sel.fromShopId) {
      const bStore = document.createElement("button");
      bStore.className = "decor-btn";
      bStore.textContent = "🎒 " + T("decorStore");
      bStore.onclick = () => {
        state.homeObjects = state.homeObjects.filter(o => o.uid !== sel.uid);
        maps.home.objects = state.homeObjects;
        addInventoryItem(sel.fromShopId, 1);
        runtime.selectedDecorUid = null;
        saveState(); renderDecorBar();
      };
      acts.appendChild(bStore);
    }
  } else {
    info.textContent = T("decorHint");
  }

  // Place bought decor items from bag
  const placeables = state.inventory.filter(inv => {
    const def = SHOP_ITEMS.find(s => s.id === inv.id);
    return def && def.placeable && inv.qty > 0;
  });
  for (const inv of placeables) {
    const def = SHOP_ITEMS.find(s => s.id === inv.id);
    const b = document.createElement("button");
    b.className = "decor-btn primary";
    b.textContent = def.icon + " " + T("decorPlaceFromBag") + " (" + inv.qty + ")";
    b.onclick = () => {
      runtime.placingShopItemId = inv.id;
      runtime.selectedDecorUid = null;
      renderDecorBar();
    };
    acts.appendChild(b);
  }
}

// ===== SHOP & INVENTORY =====
function addInventoryItem(id, qty = 1) {
  const ex = state.inventory.find(i => i.id === id);
  if (ex) ex.qty += qty;
  else state.inventory.push({ id, qty });
}

function openShopModal(tab = "goods") {
  openModal(T("shopTitle"), (body) => {
    const sub = document.createElement("div");
    sub.className = "card-sub";
    sub.textContent = T("shopSub");
    body.appendChild(sub);

    const tabRow = document.createElement("div");
    tabRow.className = "chip-row";
    for (const [k, lbl] of [["goods", "shopTabGoods"], ["decor", "shopTabDecor"], ["wardrobe", "shopTabWardrobe"]]) {
      const b = document.createElement("button");
      b.className = "choice-chip" + (tab === k ? " active" : "");
      b.textContent = T(lbl);
      b.onclick = () => openShopModal(k);
      tabRow.appendChild(b);
    }
    body.appendChild(tabRow);

    for (const item of SHOP_ITEMS.filter(i => i.category === tab)) {
      const ownedWardrobe = item.unlockWardrobe && state.unlockedShop.includes(item.id);
      const row = document.createElement("div");
      row.className = "card-row";
      row.innerHTML = '<div class="card-info"><div class="card-title">' + item.icon + " " + T("item_" + item.id) + '</div><div class="card-sub">🪙 ' + item.price + '</div></div>';
      const btn = document.createElement("button");
      btn.className = ownedWardrobe ? "decor-btn" : "btn-gold btn-sm";
      btn.textContent = ownedWardrobe ? T("shopOwned") : T("shopBuy");
      btn.disabled = !!ownedWardrobe;
      btn.onclick = () => {
        if (state.gold < item.price) { showToast(T("toast_no_gold")); return; }
        state.gold -= item.price;
        audio.coin();
        if (item.unlockWardrobe && !state.unlockedShop.includes(item.id)) {
          state.unlockedShop.push(item.id);
        }
        if (item.consumable || item.placeable || item.usable) {
          addInventoryItem(item.id, 1);
        }
        updateHud(); saveState();
        showToast(T("toast_bought"));
        openShopModal(tab);
      };
      row.appendChild(btn);
      body.appendChild(row);
    }
  });
}

function openBagModal() {
  openModal(T("bagTitle"), (body) => {
    const items = state.inventory.filter(i => i.qty > 0);
    if (!items.length) {
      const p = document.createElement("p");
      p.className = "card-sub";
      p.textContent = T("bagEmpty");
      body.appendChild(p);
      return;
    }
    for (const inv of items) {
      const def = SHOP_ITEMS.find(s => s.id === inv.id);
      if (!def) continue;
      const row = document.createElement("div");
      row.className = "card-row";
      row.innerHTML = '<div class="card-info"><div class="card-title">' + def.icon + " " + T("item_" + def.id) + ' ×' + inv.qty + '</div></div>';
      const btn = document.createElement("button");
      btn.className = "btn-gold btn-sm";
      if (def.placeable) {
        btn.textContent = state.currentMap === "home" ? T("decorPlaceFromBag") : T("bagPlaceHome");
        btn.onclick = () => {
          closeModal();
          if (state.currentMap === "home") {
            toggleDecorateMode(true);
            runtime.placingShopItemId = def.id;
            renderDecorBar();
          } else {
            showToast(T("bagPlaceHome"));
          }
        };
      } else {
        btn.textContent = T("bagUse");
        btn.onclick = () => {
          if (def.consumable) inv.qty -= 1;
          if (def.effects) adjustNeeds(def.effects);
          audio.sparkle();
          spawnParticles(state.player.col, state.player.row, def.icon, 4);
          showToast(T("toast_used_item"));
          saveState();
          openBagModal();
        };
      }
      row.appendChild(btn);
      body.appendChild(row);
    }
  });
}

// ===== TOWNSPEOPLE, FRIENDSHIP & DAILY ERRANDS =====
function openResidentsModal() {
  openModal("👥 " + T("btnResidents") + " (" + TOWNSPEOPLE.length + ")", (body) => {
    const fri = isFriday();
    for (const npc of TOWNSPEOPLE) {
      const pts = state.friendships[npc.id] || 0;
      const lvl = Math.min(5, 1 + Math.floor(pts / 20));
      const loc = fri ? npc.friMap : npc.map;
      const row = document.createElement("div");
      row.className = "card-row";
      row.innerHTML =
        '<img class="npc-avatar-sm" src="' + getNpcPortraitUrl(npc.id) + '" alt="' + T("npc_name_" + npc.id) + '" />' +
        '<div class="card-info"><div class="card-title">' + T("npc_name_" + npc.id) + ' · Lv.' + lvl + '</div>' +
        '<div class="card-sub">' + T("npc_role_" + npc.id) + ' · 📍 ' + T("loc_" + loc) + '</div></div>';
      body.appendChild(row);
    }
  });
}

function openNpcModal(npc) {
  const pts = state.friendships[npc.id] || 0;
  const lvl = Math.min(5, 1 + Math.floor(pts / 20));
  const greeted = state.greetedToday.includes(npc.id);
  openModal(T("npc_name_" + npc.id) + " · Lv." + lvl, (body) => {
    const hero = document.createElement("div");
    hero.className = "npc-portrait-wrap";
    hero.innerHTML =
      '<img class="npc-portrait-hero" src="' + getNpcPortraitUrl(npc.id) + '" alt="' + T("npc_name_" + npc.id) + '" />' +
      '<div class="npc-portrait-meta">' +
        '<div class="npc-portrait-role">' + T("npc_role_" + npc.id) + '</div>' +
        '<div class="npc-portrait-quote">“' + T("npc_greet_" + npc.id) + '”</div>' +
      '</div>';
    body.appendChild(hero);

    const bGreet = document.createElement("button");
    bGreet.className = greeted ? "btn-outline" : "btn-gold";
    bGreet.textContent = greeted ? T("btnGreetDone") : T("btnGreetSalam");
    bGreet.disabled = greeted;
    bGreet.onclick = () => {
      state.greetedToday.push(npc.id);
      state.friendships[npc.id] = (state.friendships[npc.id] || 0) + 12;
      audio.sparkle();
      adjustNeeds({ social: 18, fun: 8, deen: 4 });
      showToast(T("greetToast"));
      openNpcModal(npc);
    };
    body.appendChild(bGreet);

    // Daily Errand Check
    const activeErr = state.activeErrand ? DAILY_ERRANDS.find(e => e.id === state.activeErrand) : null;
    if (activeErr && activeErr.to === npc.id) {
      const bDel = document.createElement("button");
      bDel.className = "btn-gold";
      bDel.textContent = "📜 " + T("errandDeliverBtn") + " (+" + activeErr.rewardGold + "🪙)";
      bDel.onclick = () => {
        state.gold += activeErr.rewardGold;
        state.completedErrands.push(activeErr.id);
        state.activeErrand = null;
        state.friendships[npc.id] = (state.friendships[npc.id] || 0) + 18;
        audio.celebrate();
        adjustNeeds({ social: activeErr.rewardSocial, fun: 12, deen: 6 });
        showToast(T("errandCompletedToast"));
        closeModal();
      };
      body.appendChild(bDel);
    } else if (!activeErr) {
      const offered = DAILY_ERRANDS.find(e => e.from === npc.id && !state.completedErrands.includes(e.id));
      if (offered) {
        const bAcc = document.createElement("button");
        bAcc.className = "btn-outline";
        bAcc.textContent = "📜 " + T(offered.id + "_title") + " — " + T("errandAcceptBtn");
        bAcc.onclick = () => {
          state.activeErrand = offered.id;
          audio.tap(); saveState();
          showToast(T("errandAcceptedToast"));
          closeModal();
        };
        body.appendChild(bAcc);
      }
    }
  });
}

// ===== FRIDAY JUMU'AH MODAL =====
function openJumuahModal() {
  const theme = KHUTBAH_THEMES[state.day % KHUTBAH_THEMES.length];
  const doneToday = state.jumuahDoneDay === state.day;
  openModal(T("jumuahTitle"), (body) => {
    const info = document.createElement("div");
    info.className = "card-sub";
    info.textContent = T("jumuahSub") + " (" + T("jumuahStreakLabel") + ": " + state.jumuahStreak + T("jumuahWeeksUnit") + ")";
    body.appendChild(info);

    // Step 1: 3-Step Sunnah Checklist
    for (const pk of ["ghusl", "kahf", "salawat"]) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "choice-chip" + (state.jumuahPrep[pk] ? " active" : "");
      row.style.textAlign = "start";
      row.textContent = (state.jumuahPrep[pk] ? "✓ " : "○ ") + T("jumuahPrep_" + pk);
      row.onclick = () => {
        state.jumuahPrep[pk] = true;
        if (pk === "ghusl") state.wuduReady = true;
        audio.tap(); saveState();
        openJumuahModal();
      };
      body.appendChild(row);
    }

    // Step 2: Khutbah Reflection
    const kh = document.createElement("div");
    kh.className = "card-row";
    kh.innerHTML = '<div class="card-info"><div class="card-title">🎙️ ' + T("khutbah_" + theme + "_title") + '</div><div class="card-sub">' + T("khutbah_" + theme + "_body") + '</div></div>';
    body.appendChild(kh);

    // Complete Jumu'ah Button
    const btn = document.createElement("button");
    btn.className = "btn-gold";
    btn.disabled = doneToday;
    btn.textContent = doneToday ? T("jumuahDoneBanner") : T("jumuahCompleteBtn");
    btn.onclick = () => {
      if (!state.jumuahPrep.ghusl || !state.jumuahPrep.kahf || !state.jumuahPrep.salawat) {
        showToast(T("jumuahNeedPrepToast"));
        return;
      }
      state.jumuahDoneDay = state.day;
      state.jumuahStreak += 1;
      state.wuduReady = true;
      audio.celebrate();
      adjustNeeds({ deen: 35, social: 25, fun: 20 });
      showToast(T("jumuahRewardToast"));
      closeModal();
    };
    body.appendChild(btn);
  });
}

// ===== SETTINGS & CHARACTER SETUP =====
function openSettingsModal() {
  openModal(T("settingsTitle"), (body) => {
    // Language switcher
    const langRow = document.createElement("div");
    langRow.className = "chip-row";
    for (const l of LANGUAGES) {
      const b = document.createElement("button");
      b.className = "choice-chip" + (l.code === state.lang ? " active" : "");
      b.textContent = l.name;
      b.onclick = () => {
        state.lang = l.code;
        audio.tap(); applyLanguage(); saveState();
        openSettingsModal();
      };
      langRow.appendChild(b);
    }
    body.appendChild(langRow);

    // SFX Toggle (OFF by default, zero music)
    const sfxBtn = document.createElement("button");
    sfxBtn.className = "choice-chip" + (state.sfxOn ? " active" : "");
    sfxBtn.textContent = "🔔 " + T("sfxLabel") + ": " + (state.sfxOn ? T("sfxOn") : T("sfxOff"));
    sfxBtn.onclick = () => {
      state.sfxOn = !state.sfxOn;
      audio.setEnabled(state.sfxOn);
      if (state.sfxOn) audio.tap();
      saveState(); openSettingsModal();
    };
    body.appendChild(sfxBtn);

    // Next Prayer & Friday Jumu'ah quick time controls
    const bPr = document.createElement("button");
    bPr.className = "btn-outline";
    bPr.textContent = "🌤️ " + T("nextPrayerBtn");
    bPr.onclick = () => { advancePrayerTime(false); closeModal(); };
    body.appendChild(bPr);

    const bFri = document.createElement("button");
    bFri.className = "btn-outline";
    bFri.textContent = "✨ " + T("jumpFridayBtn");
    bFri.onclick = () => {
      state.weekdayIdx = 6; // Friday
      state.prayerIdx = 1;  // Dhuhr
      rebuildNpcsForCurrentMap();
      updateHud(); saveState();
      showToast(T("jumuahBanner"));
      closeModal();
    };
    body.appendChild(bFri);

    const bReset = document.createElement("button");
    bReset.className = "decor-btn";
    bReset.textContent = "🔄 " + T("resetSaveBtn");
    bReset.onclick = () => {
      localStorage.removeItem(SAVE_KEY);
      state = createFreshState(state.lang);
      maps = buildMaps(state.homeObjects);
      rebuildNpcsForCurrentMap();
      renderer._camInit = false;
      updateHud(); closeModal();
      $("titleScreen").classList.remove("hidden");
    };
    body.appendChild(bReset);
  });
}

function openSetupModal() {
  let tmpGender = state.gender;
  let tmpTone = state.tone;
  openModal(T("setupTitle"), (body) => {
    const inp = document.createElement("input");
    inp.className = "input-field";
    inp.value = state.name;
    inp.placeholder = T("setupNamePlaceholder");
    body.appendChild(inp);

    const gRow = document.createElement("div");
    gRow.className = "chip-row";
    for (const g of ["female", "male"]) {
      const b = document.createElement("button");
      b.className = "choice-chip" + (tmpGender === g ? " active" : "");
      b.textContent = g === "female" ? "👩 " + T("genderFemale") : "👨 " + T("genderMale");
      b.onclick = () => {
        tmpGender = g;
        gRow.querySelectorAll(".choice-chip").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
      };
      gRow.appendChild(b);
    }
    body.appendChild(gRow);

    const tRow = document.createElement("div");
    tRow.className = "chip-row";
    for (const sk of SKIN_TONES) {
      const b = document.createElement("button");
      b.className = "choice-chip" + (tmpTone === sk.id ? " active" : "");
      b.innerHTML = '<i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:' + sk.skin + ';margin-inline-end:6px;vertical-align:middle"></i>' + T("look_" + sk.id);
      b.onclick = () => {
        tmpTone = sk.id;
        tRow.querySelectorAll(".choice-chip").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
      };
      tRow.appendChild(b);
    }
    body.appendChild(tRow);

    const startBtn = document.createElement("button");
    startBtn.className = "btn-gold";
    startBtn.textContent = "🏡 " + T("setupBegin");
    startBtn.onclick = () => {
      state = createFreshState(state.lang, inp.value.trim() || "아미나", tmpGender, tmpTone);
      maps = buildMaps(state.homeObjects);
      rebuildNpcsForCurrentMap();
      renderer._camInit = false;
      runtime.started = true;
      saveState();
      closeModal();
      $("titleScreen").classList.add("hidden");
      updateHud();
    };
    body.appendChild(startBtn);
  });
}

function openModal(title, buildFn) {
  $("modalTitle").textContent = title;
  const body = $("modalBody");
  body.innerHTML = "";
  buildFn(body);
  $("gameModal").classList.remove("hidden");
}

function closeModal() {
  $("gameModal").classList.add("hidden");
}

// ===== 360° ANALOG THUMB JOYSTICK =====
const joy = { active: false, vx: 0, vy: 0, id: null };
function setupJoystick() {
  const zone = $("joystickZone");
  const base = $("joystickBase");
  const knob = $("joystickKnob");
  const maxR = 30;

  function updateJoy(clientX, clientY) {
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx, dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) { dx = (dx / dist) * maxR; dy = (dy / dist) * maxR; }
    knob.style.transform = "translate(" + dx + "px," + dy + "px)";
    joy.vx = dist > 5 ? dx / maxR : 0;
    joy.vy = dist > 5 ? dy / maxR : 0;
    if (joy.vx !== 0 || joy.vy !== 0) {
      runtime.path = [];
      runtime.walkTarget = null;
      runtime.pendingAction = null;
      closeActionSheet();
    }
  }

  function resetJoy() {
    joy.active = false; joy.vx = 0; joy.vy = 0; joy.id = null;
    knob.style.transform = "translate(0px,0px)";
  }

  zone.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    joy.active = true; joy.id = e.pointerId;
    zone.setPointerCapture(e.pointerId);
    updateJoy(e.clientX, e.clientY);
  });
  zone.addEventListener("pointermove", (e) => {
    if (joy.active && e.pointerId === joy.id) updateJoy(e.clientX, e.clientY);
  });
  zone.addEventListener("pointerup", resetJoy);
  zone.addEventListener("pointercancel", resetJoy);
}

// ===== CANVAS PINCH-TO-ZOOM, DRAG-TO-PAN, WHEEL ZOOM & TAP-TO-WALK =====
function setupCanvasTap() {
  const ptrs = new Map();
  let downX = 0, downY = 0, lastX = 0, lastY = 0;
  let movedDist = 0, pinchDist0 = 0, pinchZoom0 = 1, pinchAng0 = 0, pinchYaw0 = 0, wasPinch = false;

  const clampPan = () => {
    const map = maps[state.currentMap];
    if (!map) return;
    const b = renderer.getMapBounds(map);
    const maxX = Math.max(180, (b.maxX - b.minX) * 0.55);
    const maxY = Math.max(180, (b.maxY - b.minY) * 0.55);
    renderer.panOffsetX = Math.max(-maxX, Math.min(maxX, renderer.panOffsetX));
    renderer.panOffsetY = Math.max(-maxY, Math.min(maxY, renderer.panOffsetY));
  };

  canvas.addEventListener("wheel", (e) => {
    if (!runtime.started) return;
    e.preventDefault();
    const cur = renderer.userZoom !== null ? renderer.userZoom : renderer.zoom;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    renderer.userZoom = Math.min(1.65, Math.max(0.42, cur * factor));
  }, { passive: false });

  canvas.addEventListener("pointerdown", (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) {
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      movedDist = 0;
      wasPinch = false;
    } else if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinchDist0 = Math.max(10, Math.hypot(b.x - a.x, b.y - a.y));
      pinchZoom0 = renderer.userZoom !== null ? renderer.userZoom : renderer.zoom;
      pinchAng0 = Math.atan2(b.y - a.y, b.x - a.x);
      pinchYaw0 = renderer.targetYaw;
      wasPinch = true;
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!ptrs.has(e.pointerId) || !runtime.started) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const dist = Math.max(10, Math.hypot(b.x - a.x, b.y - a.y));
      renderer.userZoom = Math.min(1.85, Math.max(0.50, pinchZoom0 * (dist / pinchDist0)));
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      renderer.targetYaw = pinchYaw0 - (ang - pinchAng0);
      wasPinch = true;
    } else if (ptrs.size === 1 && !wasPinch) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      if (movedDist > 10) {
        renderer.panOffsetX -= dx / renderer.zoom;
        renderer.panOffsetY -= dy / renderer.zoom;
        clampPan();
      }
    }
  });

  const endPtr = (e) => { ptrs.delete(e.pointerId); };
  canvas.addEventListener("pointercancel", endPtr);
  canvas.addEventListener("pointerup", (e) => {
    ptrs.delete(e.pointerId);
    if (!runtime.started || runtime.transition) return;
    if (wasPinch || movedDist > 14 || Math.hypot(e.clientX - downX, e.clientY - downY) > 14) return;
    const rect = canvas.getBoundingClientRect();
    const vx = e.clientX - rect.left;
    const vy = e.clientY - rect.top;
    const iso = renderer.viewportToIso(vx, vy);
    const tc = Math.floor(iso.col), tr = Math.floor(iso.row);
    const map = maps[state.currentMap];

    // Decorate mode tap handling
    if (runtime.decorateMode && state.currentMap === "home") {
      if (runtime.movingDecorUid) {
        const obj = state.homeObjects.find(o => o.uid === runtime.movingDecorUid);
        if (obj && isTileWalkable(map, tc, tr, obj.uid)) {
          obj.col = tc; obj.row = tr;
          runtime.movingDecorUid = null;
          audio.tap(); saveState(); renderDecorBar();
        } else {
          showToast(T("decorInvalidTile"));
        }
        return;
      }
      if (runtime.placingShopItemId) {
        const def = SHOP_ITEMS.find(s => s.id === runtime.placingShopItemId);
        const inv = state.inventory.find(i => i.id === runtime.placingShopItemId);
        if (def && inv && inv.qty > 0 && isTileWalkable(map, tc, tr)) {
          const newObj = {
            uid: "dec_" + Date.now(),
            type: def.placeable,
            col: tc, row: tr,
            w: 1, h: def.placeable === "prayer_mat" ? 2 : 1,
            dir: "se",
            color: def.color || "#1f6f58",
            accent: "#d4af5f",
            walkable: def.placeable === "prayer_mat",
            movable: true, recolorable: true,
            fromShopId: def.id
          };
          state.homeObjects.push(newObj);
          maps.home.objects = state.homeObjects;
          inv.qty -= 1;
          runtime.placingShopItemId = null;
          runtime.selectedDecorUid = newObj.uid;
          audio.sparkle(); saveState(); renderDecorBar();
          showToast(T("toast_placed_item"));
        } else {
          showToast(T("decorInvalidTile"));
        }
        return;
      }
      // Select furniture
      const hitObj = map.objects.find(o => tc >= o.col && tc < o.col + (o.w || 1) && tr >= o.row && tr < o.row + (o.h || 1) && !o.portal);
      runtime.selectedDecorUid = hitObj ? hitObj.uid : null;
      audio.tap();
      renderDecorBar();
      return;
    }

    // 1. Check NPC tap
    for (const npc of runtime.npcs) {
      if (Math.hypot(npc.col - iso.col, npc.row - iso.row) < 0.95) {
        audio.tap();
        openNpcModal(npc);
        return;
      }
    }

    // 2. Check Object / Building / Door tap
    const hit = map.objects.find(o => tc >= o.col && tc < o.col + (o.w || 1) && tr >= o.row && tr < o.row + (o.h || 1) && (o.doorUid || getActionsForObject(o).length > 0));
    if (hit) {
      audio.tap();
      if (hit.doorUid) {
        // Tapped a building exterior -> walk directly to its physical door!
        const door = map.objects.find(o => o.uid === hit.doorUid);
        if (door) { openActionSheet(door); return; }
      }
      openActionSheet(hit);
      return;
    }

    // 3. Tap floor -> A* walk!
    closeActionSheet();
    const path = findPath(map, state.player.col, state.player.row, iso.col, iso.row);
    if (path.length > 0) {
      audio.tap();
      runtime.path = path;
      runtime.walkTarget = path[path.length - 1];
      runtime.pendingAction = null;
    }
  });
}

// ===== MAIN SIMULATION LOOP =====
let lastTs = 0;
function tick(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  runtime.time += dt;
  if (runtime.started && runtime.time > 6) { $("walkHint").style.opacity = "0"; }

  if (runtime.doorCooldown > 0) runtime.doorCooldown -= dt;

  // Handle door iris/fade transition
  if (runtime.transition) {
    const tr = runtime.transition;
    if (tr.phase === "out") {
      tr.alpha = Math.min(1, tr.alpha + dt * 4.2);
      if (tr.alpha >= 1) {
        completeDoorSwap(tr);
        tr.phase = "in";
      }
    } else {
      tr.alpha = Math.max(0, tr.alpha - dt * 4.2);
      if (tr.alpha <= 0) runtime.transition = null;
    }
  } else if (runtime.started) {
    const map = maps[state.currentMap];
    const pl = state.player;
    const speed = 3.2; // tiles/sec

    // Gentle needs decay (very slow, cozy pace)
    state.needs.energy = clamp(state.needs.energy - dt * 0.06, 0, 100);
    state.needs.hunger = clamp(state.needs.hunger - dt * 0.05, 0, 100);
    if (state.needs.energy < 12 && !runtime.gentleRestShown) {
      runtime.gentleRestShown = true;
      openModal(T("gentleRestTitle"), (body) => {
        const p = document.createElement("p");
        p.className = "card-sub";
        p.textContent = T("gentleRestMsg");
        body.appendChild(p);
      });
    } else if (state.needs.energy > 30) {
      runtime.gentleRestShown = false;
    }

    // Joystick movement (screen -> iso axes)
    if (joy.vx !== 0 || joy.vy !== 0) {
      const dCol = (joy.vx + joy.vy) * speed * dt;
      const dRow = (joy.vy - joy.vx) * speed * dt;
      const nextC = pl.col + dCol;
      const nextR = pl.row + dRow;
      if (isTileWalkable(map, Math.floor(nextC), Math.floor(pl.row)) && !crossesDivider(map, Math.floor(pl.col), Math.floor(pl.row), Math.floor(nextC), Math.floor(pl.row))) pl.col = nextC;
      if (isTileWalkable(map, Math.floor(pl.col), Math.floor(nextR)) && !crossesDivider(map, Math.floor(pl.col), Math.floor(pl.row), Math.floor(pl.col), Math.floor(nextR))) pl.row = nextR;
      pl.pose = "walk";
      pl.walkPhase += dt * 11;
      renderer.panOffsetX *= Math.max(0, 1 - dt * 3.5);
      renderer.panOffsetY *= Math.max(0, 1 - dt * 3.5);
      pl.dir = dCol >= 0 ? (dRow >= 0 ? "se" : "ne") : (dRow >= 0 ? "sw" : "nw");
    } else if (runtime.path.length > 0) {
      const nxt = runtime.path[0];
      const dx = nxt.col - pl.col, dy = nxt.row - pl.row;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.1) {
        pl.col = nxt.col; pl.row = nxt.row;
        runtime.path.shift();
        if (runtime.path.length === 0) {
          runtime.walkTarget = null;
          pl.pose = "idle";
          if (runtime.pendingAction) {
            const pa = runtime.pendingAction;
            runtime.pendingAction = null;
            executeObjectAction(pa.obj, pa.actionId);
          }
        }
      } else {
        const step = Math.min(dist, speed * dt);
        pl.col += (dx / dist) * step;
        pl.row += (dy / dist) * step;
        pl.pose = "walk";
        pl.walkPhase += dt * 11;
      renderer.panOffsetX *= Math.max(0, 1 - dt * 3.5);
      renderer.panOffsetY *= Math.max(0, 1 - dt * 3.5);
        pl.dir = dx >= 0 ? (dy >= 0 ? "se" : "ne") : (dy >= 0 ? "sw" : "nw");
      }
    } else {
      if (pl.poseTimer > 0) {
        pl.poseTimer -= dt;
        if (pl.poseTimer <= 0) pl.pose = "idle";
      } else {
        pl.pose = "idle";
      }
    }

    // Physical Door Proximity Auto-Enter (when walking right onto a door tile!)
    if (runtime.doorCooldown <= 0 && !runtime.decorateMode) {
      for (const obj of map.objects) {
        if (!obj.portal) continue;
        if (pl.col >= obj.col && pl.col <= obj.col + (obj.w || 1) && pl.row >= obj.row && pl.row <= obj.row + (obj.h || 1)) {
          triggerDoorTransition(obj.portal);
          break;
        }
      }
    }

    // Update nearby Quick Interact pill
    const quickBtn = $("btnQuickInteract");
    let nearObj = null;
    for (const obj of map.objects) {
      if (obj.doorUid) continue;
      const d = Math.hypot(obj.col + (obj.w || 1) * 0.5 - pl.col, obj.row + (obj.h || 1) * 0.5 - pl.row);
      if (d < 1.8 && getActionsForObject(obj).length > 0) { nearObj = obj; break; }
    }
    if (nearObj && !runtime.decorateMode) {
      quickBtn.classList.remove("hidden");
      $("quickLabel").textContent = T("obj_" + nearObj.type);
      quickBtn.onclick = () => openActionSheet(nearObj);
    } else {
      quickBtn.classList.add("hidden");
    }

    // Real NPC A* Autonomy + Ambient Speech Bubbles
    const npcSpeed = 1.45;
    for (const npc of runtime.npcs) {
      if (npc.bubbleTimer > 0) npc.bubbleTimer -= dt;
      npc.wanderTimer -= dt;
      if (npc.wanderTimer <= 0) {
        npc.wanderTimer = 5 + Math.random() * 6;
        const friKeys = ["ambient_fri_1", "ambient_fri_2", "ambient_fri_3"];
        const normKeys = ["ambient_1", "ambient_2", "ambient_3", "ambient_4"];
        const pool = isFriday() ? friKeys : normKeys;
        npc.bubble = T(pool[Math.floor(Math.random() * pool.length)]);
        npc.bubbleTimer = 3.2;
      }
      // Autonomous A* pathing (skip during Friday Mosque congregation so rows stay neat)
      if (!(isFriday() && state.currentMap === "mosque") && npc.spots && npc.spots.length > 1) {
        if (npc.path && npc.path.length > 0) {
          const nxt = npc.path[0];
          const dx = nxt.col - npc.col, dy = nxt.row - npc.row;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.12) {
            npc.col = nxt.col; npc.row = nxt.row;
            npc.path.shift();
            if (npc.path.length === 0) {
              npc.pose = npc.targetPose || "idle";
              npc.moveTimer = 3.5 + Math.random() * 4.5;
            }
          } else {
            const st = Math.min(dist, npcSpeed * dt);
            npc.col += (dx / dist) * st;
            npc.row += (dy / dist) * st;
            npc.pose = "walk";
            npc.walkPhase += dt * 8.5;
            npc.dir = dx >= 0 ? (dy >= 0 ? "se" : "ne") : (dy >= 0 ? "sw" : "nw");
          }
        } else {
          npc.moveTimer -= dt;
          if (npc.moveTimer <= 0) {
            const sp = npc.spots[Math.floor(Math.random() * npc.spots.length)];
            const p = findPath(map, npc.col, npc.row, sp[0], sp[1]);
            if (p.length > 0) {
              npc.path = p;
              npc.targetPose = sp[2] || "idle";
            } else {
              npc.moveTimer = 3.0;
            }
          }
        }
      }
    }

    // Ambient living critters (tabby cat & park doves)
    for (const cr of runtime.critters) {
      const dx = cr.tx - cr.col, dy = cr.ty - cr.row;
      const d = Math.hypot(dx, dy);
      if (d > 0.08) {
        const sp = cr.kind === "cat" ? 1.1 : 0.7;
        cr.col += (dx / d) * Math.min(d, sp * dt);
        cr.row += (dy / d) * Math.min(d, sp * dt);
        cr.moving = true;
        cr.dir = dx >= 0 ? (dy >= 0 ? "se" : "ne") : (dy >= 0 ? "sw" : "nw");
      } else {
        cr.moving = false;
        cr.timer -= dt;
        if (cr.timer <= 0) {
          cr.timer = 2.5 + Math.random() * 4;
          const nc = cr.col + (Math.random() - 0.5) * 3.2;
          const nr = cr.row + (Math.random() - 0.5) * 3.2;
          if (isTileWalkable(map, Math.floor(nc), Math.floor(nr))) { cr.tx = nc; cr.ty = nr; }
        }
      }
    }

    // Particles
    for (let i = runtime.particles.length - 1; i >= 0; i--) {
      runtime.particles[i].life -= dt * 0.9;
      if (runtime.particles[i].life <= 0) runtime.particles.splice(i, 1);
    }
  }

  // Render Isometric World
  const renderState = {
    ...state,
    time: runtime.time,
    walkTarget: runtime.walkTarget,
    particles: runtime.particles,
    decorateMode: runtime.decorateMode,
    selectedDecorUid: runtime.selectedDecorUid,
    transition: runtime.transition
  };
  const t0 = performance.now();
  renderer.render(renderState, maps[state.currentMap], runtime.npcs, runtime.critters, T);
  const ft = performance.now() - t0;
  runtime.frameTimes.push(ft); if (runtime.frameTimes.length > 60) runtime.frameTimes.shift();

  requestAnimationFrame(tick);
}

// ===== WIRE UP EVENTS & BOOT =====
function handleResize() {
  const stage = $("phoneStage");
  renderer.resize(stage.clientWidth, stage.clientHeight);
}

window.addEventListener("resize", handleResize);
handleResize();

setupJoystick();
setupCanvasTap();

$("btnNeedsToggle").onclick = () => { audio.tap(); state.needsOpen = !state.needsOpen; updateHud(); saveState(); };
$("btnDecorate").onclick = () => { audio.tap(); toggleDecorateMode(); };
$("btnBag").onclick = () => { audio.tap(); openBagModal(); };
$("btnResidents").onclick = () => { audio.tap(); openResidentsModal(); };
$("btnSettings").onclick = () => { audio.tap(); openSettingsModal(); };
$("btnPrayer").onclick = () => { audio.tap(); advancePrayerTime(false); };
$("jumuahBanner").onclick = () => { audio.tap(); openJumuahModal(); };
$("actionSheetClose").onclick = () => { audio.tap(); closeActionSheet(); };
$("modalClose").onclick = () => { audio.tap(); closeModal(); };
if ($("btnRotate")) $("btnRotate").onclick = () => { audio.tap(); renderer.rotateBy(Math.PI * 0.5); };
$("btnZoom").onclick = () => {
  audio.tap();
  renderer.panOffsetX = 0; renderer.panOffsetY = 0; renderer.userZoom = renderer.userZoom === null ? 1.42 : (renderer.userZoom > 1.2 ? 0.74 : null);
};

// Dressing room buttons
$("btnDressDone").onclick = () => { audio.sparkle(); $("dressingOverlay").classList.add("hidden"); saveState(); };
$("btnRotLeft").onclick = () => { audio.tap(); dressState.dirIdx = (dressState.dirIdx + 3) % 4; renderDressingPreview(); };
$("btnRotRight").onclick = () => { audio.tap(); dressState.dirIdx = (dressState.dirIdx + 1) % 4; renderDressingPreview(); };

// Title buttons
loadSpritesV72().then(() => { if (!$("dressingOverlay").classList.contains("hidden")) renderDressingPreview(); });
const hasSave = loadState();
if (hasSave) $("btnContinue").classList.remove("hidden");
$("btnStartNew").onclick = () => { audio.tap(); openSetupModal(); };
$("btnContinue").onclick = () => {
  audio.tap();
  runtime.started = true;
  rebuildNpcsForCurrentMap();
  renderer._camInit = false;
  $("titleScreen").classList.add("hidden");
  updateHud();
};

applyLanguage();
rebuildNpcsForCurrentMap();
requestAnimationFrame(tick);

// Clean QA inspection hook
window.__ML7 = {
  getState: () => ({ ...state, npcsOnMap: runtime.npcs.length, npcPositions: runtime.npcs.map(n => ({ id: n.id, c: +n.col.toFixed(2), r: +n.row.toFixed(2), pose: n.pose })), decorateMode: runtime.decorateMode, zoom: +renderer.zoom.toFixed(2) }),
  getPerf: () => { const a = runtime.frameTimes; const avg = a.length ? a.reduce((x,y)=>x+y,0)/a.length : 0; return { frames: a.length, avgRenderMs: +avg.toFixed(2), maxRenderMs: +(Math.max(0,...a)).toFixed(2) }; },
  worldToViewport: (c, r) => renderer.worldToViewport(c, r),
  startQuick: () => {
    runtime.started = true;
    rebuildNpcsForCurrentMap();
    renderer._camInit = false;
    $("titleScreen").classList.add("hidden");
    updateHud();
  },
  setFriday: () => {
    state.weekdayIdx = 6; state.prayerIdx = 1;
    rebuildNpcsForCurrentMap(); updateHud();
  },
  setLang: (code) => { state.lang = code; applyLanguage(); },
  openDressing: () => openDressingRoom(),
  panBy: (dx, dy) => { renderer.panOffsetX += dx; renderer.panOffsetY += dy; },
  setView: (zoom, col, row, yaw) => {
    renderer.userZoom = zoom;
    if (yaw !== undefined) { renderer.yaw = yaw; renderer.targetYaw = yaw; }
    if (col !== undefined) {
      renderer._qaCam = { col, row };
      renderer.lookTarget.set(col, 0.55, row);
    } else { renderer._qaCam = null; }
  },
  rotate90: () => { renderer.rotateBy(Math.PI * 0.5); },
  setGender: (g) => { state.gender = g; },
  openNpcById: (id) => { const n = TOWNSPEOPLE.find(x => x.id === id); if (n) openNpcModal(n); },
  openShop: () => openShopModal("goods"),
  openJumuah: () => openJumuahModal(),
  toggleDecorate: (on) => toggleDecorateMode(on),
  walkToObj: (uid, actionId) => {
    const o = maps[state.currentMap].objects.find(x => x.uid === uid);
    if (o) walkToAndExecute(o, actionId);
  },
  goMap: (mapId, col, row) => {
    runtime.doorCooldown = 0; runtime.transition = null;
    state.currentMap = mapId;
    if (col !== undefined) state.player.col = col;
    if (row !== undefined) state.player.row = row;
    rebuildNpcsForCurrentMap(); renderer._camInit = false; updateHud();
  },
  enterPortal: (uid) => {
    const o = maps[state.currentMap].objects.find(x => x.uid === uid);
    if (o && o.portal) triggerDoorTransition(o.portal);
  }
};
