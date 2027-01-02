// Muslim Life v8 — Hand-Painted Storybook Isometric Atlases & Shoujo-Manga Portrait Engine
// Loads ./assets/v8/ atlases + 14 NPC shoujo bust portraits + 10 live-tinted player portraits

const ATLASES = {
  furniture: { img: null, meta: null },
  outdoor:   { img: null, meta: null },
  chars:     { img: null, meta: null },
  props:     { img: null, meta: null }
};

const FLOOR_TEX = { wood: null, grass: null, zellige: null };
export function getFloorTexture(name) { return FLOOR_TEX[name] || null; }

let ready = false;
let loadPromise = null;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function loadSpritesV72() {
  if (loadPromise) return loadPromise;
  const names = [
    ["furniture", "atlas_furniture"],
    ["outdoor",   "atlas_outdoor"],
    ["chars",     "atlas_chars_v8"],
    ["props",     "atlas_props"]
  ];
  loadPromise = Promise.all(
    names.map(async ([slot, file]) => {
      const [img, meta] = await Promise.all([
        loadImage("./assets/v8/" + file + ".png"),
        fetch("./assets/v8/" + file + ".json").then(r => r.json())
      ]);
      ATLASES[slot].img = img;
      ATLASES[slot].meta = meta;
    })
  ).then(() => Promise.all(
    ["wood","grass","zellige","limestone","kitchen","cobble","sidewalk","park","carpet","marble","sandstone","trimwood","plaster","dado","cafe_dado","trimgreen"].map(async (tn) => {
      try { FLOOR_TEX[tn] = await loadImage("./assets/v8/tex_" + tn + ".jpg"); } catch (_) {}
    })
  )).then(async () => {
    try { FLOOR_TEX.wall_details = await loadImage("./assets/v8/wall_details.png"); } catch (_) {}
  }).then(() => {
    ready = true;
    return true;
  }).catch((err) => {
    console.warn("v8 sprites load fallback:", err);
    return false;
  });
  return loadPromise;
}

export function isSpritesReady() { return ready; }

// ===== PORTRAIT HELPERS (14 NPCs + 10 Live-Tinted Player Portraits) =====
export function getNpcPortraitUrl(npcId) {
  return "./assets/v8/portraits/npc_" + npcId + ".jpg";
}

const playerPortraitCache = new Map();
const tintedPortraitCache = new Map();

function ensurePlayerPortrait(gender, toneId, onReady) {
  const g = gender === "male" ? "m" : "f";
  const t = ["fair", "ivory", "olive", "tan", "deep"].includes(toneId) ? toneId : "olive";
  const key = g + "_" + t;
  const rec = playerPortraitCache.get(key);
  if (rec) {
    if (rec.ready) return rec;
    if (onReady) rec.waiters.push(onReady);
    return null;
  }
  const entry = { ready: false, img: null, mask: null, waiters: onReady ? [onReady] : [] };
  playerPortraitCache.set(key, entry);
  Promise.all([
    loadImage("./assets/v8/portraits/player_" + key + ".png"),
    loadImage("./assets/v8/portraits/player_" + key + "_mask.png")
  ]).then(([img, mask]) => {
    entry.img = img;
    entry.mask = mask;
    entry.ready = true;
    for (const fn of entry.waiters) { try { fn(); } catch (_) {} }
    entry.waiters = [];
  }).catch(() => {});
  return null;
}

function hexToRgb(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return [240, 236, 228];
  const h = hex.slice(1);
  const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function buildTintedPlayerPortrait(entry, gender, toneId, outfit) {
  const headHex = (outfit && outfit.headColor) || "#f3ecdf";
  const mainHex = (outfit && outfit.mainColor) || (gender === "male" ? "#e7decb" : "#1b5e4c");
  const acc = (outfit && outfit.acc) || "none";
  const headStyle = (outfit && outfit.head) || "classic_wrap";
  const ck = gender + "|" + toneId + "|" + headHex + "|" + mainHex + "|" + acc + "|" + headStyle;
  if (tintedPortraitCache.has(ck)) return tintedPortraitCache.get(ck);

  const w = entry.img.naturalWidth || 360;
  const h = entry.img.naturalHeight || 480;
  const oc = document.createElement("canvas");
  oc.width = w; oc.height = h;
  const c = oc.getContext("2d");
  c.drawImage(entry.img, 0, 0, w, h);

  const mc = document.createElement("canvas");
  mc.width = w; mc.height = h;
  const mctx = mc.getContext("2d");
  mctx.drawImage(entry.mask, 0, 0, w, h);

  const imgData = c.getImageData(0, 0, w, h);
  const maskData = mctx.getImageData(0, 0, w, h);
  const px = imgData.data;
  const mx = maskData.data;

  const [hr, hg, hb] = hexToRgb(headHex);
  const [mr, mg, mb] = hexToRgb(mainHex);

  // Multiply-blend preserving hand-painted watercolor folds & delicate lineart!
  // Lift very dark target colors slightly so lineart & folds stay luminous and readable.
  const hLift = (v) => 0.16 + 0.84 * (v / 255);
  const mLift = (v) => 0.18 + 0.82 * (v / 255);
  const hrf = hLift(hr), hgf = hLift(hg), hbf = hLift(hb);
  const mrf = mLift(mr), mgf = mLift(mg), mbf = mLift(mb);

  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 10) continue;
    const hw = mx[i] / 255;       // R = hijab / kufi
    const mw = mx[i + 1] / 255;   // G = main abaya / thobe
    if (hw > 0.02 || mw > 0.02) {
      const r0 = px[i], g0 = px[i + 1], b0 = px[i + 2];
      // Normalize base luminance slightly so light-grey abaya tints to rich jewel tones
      const rM = Math.min(255, r0 * 1.12);
      const gM = Math.min(255, g0 * 1.12);
      const bM = Math.min(255, b0 * 1.12);
      let r = r0, g = g0, b = b0;
      if (hw > 0.02) {
        r = r * (1 - hw) + (r0 * hrf) * hw;
        g = g * (1 - hw) + (g0 * hgf) * hw;
        b = b * (1 - hw) + (b0 * hbf) * hw;
      }
      if (mw > 0.02) {
        r = r * (1 - mw) + (rM * mrf) * mw;
        g = g * (1 - mw) + (gM * mgf) * mw;
        b = b * (1 - mw) + (bM * mbf) * mw;
      }
      px[i] = r; px[i + 1] = g; px[i + 2] = b;
    }
  }
  c.putImageData(imgData, 0, 0);

  // Delicate optional accessory overlays on the portrait
  if (acc === "glasses") {
    const gy = gender === "male" ? h * 0.215 : h * 0.195;
    const gx = w * 0.50;
    c.save();
    c.strokeStyle = "rgba(186, 146, 72, 0.88)";
    c.lineWidth = 2.2;
    c.beginPath(); c.ellipse(gx - 22, gy, 15, 11, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(gx + 22, gy, 15, 11, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(gx - 7, gy - 1); c.lineTo(gx + 7, gy - 1); c.stroke();
    c.restore();
  } else if (acc === "pearl_brooch" && gender === "female") {
    const bx = w * 0.50, by = h * 0.365;
    c.save();
    c.fillStyle = "#d9b462";
    c.beginPath(); c.arc(bx, by, 7.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fbf7ee";
    c.beginPath(); c.arc(bx, by, 5, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  if (tintedPortraitCache.size > 24) tintedPortraitCache.clear();
  tintedPortraitCache.set(ck, oc);
  return oc;
}

export function drawPlayerPortrait(ctx, opts) {
  const { gender = "female", toneId = "olive", outfit = {}, x = 0, y = 0, w = 240, h = 260, faceZoom = false, onLoad = null } = opts;
  const entry = ensurePlayerPortrait(gender, toneId, onLoad);
  if (!entry) return false;
  const oc = buildTintedPlayerPortrait(entry, gender, toneId, outfit);
  ctx.save();
  if (faceZoom) {
    // Smooth bust/face close-up showcasing the shoujo-manga eyes & face
    const sx = oc.width * 0.14;
    const sy = 0;
    const sw = oc.width * 0.72;
    const sh = oc.height * 0.58;
    const aspect = sw / sh;
    let dw = w * 0.94, dh = dw / aspect;
    if (dh > h * 0.98) { dh = h * 0.98; dw = dh * aspect; }
    ctx.drawImage(oc, sx, sy, sw, sh, x + (w - dw) * 0.5, y + (h - dh) * 0.5 + 4, dw, dh);
  } else {
    const aspect = oc.width / oc.height;
    let dh = h * 0.97, dw = dh * aspect;
    if (dw > w * 0.96) { dw = w * 0.96; dh = dw / aspect; }
    ctx.drawImage(oc, 0, 0, oc.width, oc.height, x + (w - dw) * 0.5, y + h - dh, dw, dh);
  }
  ctx.restore();
  return true;
}

// ===== WORLD SPRITE LOOKUP + OPTIONAL SOFT RECOLOR CACHE =====
const tintedWorldCache = new Map();

export function getWorldSpriteEntry(key) {
  if (!ready) return null;
  if (ATLASES.furniture.meta && ATLASES.furniture.meta[key]) {
    return { img: ATLASES.furniture.img, m: ATLASES.furniture.meta[key] };
  }
  if (ATLASES.outdoor.meta && ATLASES.outdoor.meta[key]) {
    return { img: ATLASES.outdoor.img, m: ATLASES.outdoor.meta[key] };
  }
  if (ATLASES.props.meta && ATLASES.props.meta[key]) {
    return { img: ATLASES.props.img, m: ATLASES.props.meta[key] };
  }
  return null;
}

function getTintedWorldCanvas(entry, key, tintHex) {
  const ck = key + "|" + tintHex;
  if (tintedWorldCache.has(ck)) return tintedWorldCache.get(ck);
  const { img, m } = entry;
  const oc = document.createElement("canvas");
  oc.width = m.w; oc.height = m.h;
  const c = oc.getContext("2d");
  c.drawImage(img, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h);
  c.globalCompositeOperation = "color";
  c.fillStyle = tintHex;
  c.globalAlpha = 0.42;
  c.fillRect(0, 0, m.w, m.h);
  c.globalCompositeOperation = "destination-in";
  c.globalAlpha = 1.0;
  c.drawImage(img, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h);
  if (tintedWorldCache.size > 60) tintedWorldCache.clear();
  tintedWorldCache.set(ck, oc);
  return oc;
}

export function drawWorldSprite(ctx, key, cx, cy, opts = null) {
  const entry = getWorldSpriteEntry(key);
  if (!entry) return false;
  const { img, m } = entry;
  const scale = (opts && opts.scale) || 1.0;
  const dx = cx - m.ax * scale;
  const dy = cy - m.ay * scale;
  const dw = m.dw * scale;
  const dh = m.dh * scale;

  if (opts && opts.tintHex && opts.defaultHex && opts.tintHex.toLowerCase() !== opts.defaultHex.toLowerCase()) {
    const tc = getTintedWorldCanvas(entry, key, opts.tintHex);
    ctx.drawImage(tc, 0, 0, m.w, m.h, dx, dy, dw, dh);
  } else {
    ctx.drawImage(img, m.x, m.y, m.w, m.h, dx, dy, dw, dh);
  }
  return true;
}

// ===== IN-WORLD ~7-HEADS-TALL SHOUJO CHARACTER COMPOSITOR =====
const charCompositeCache = new Map();

function pickCharBase(gender, toneId, outfit, beard) {
  if (gender === "male") {
    if (toneId === "deep" || toneId === "tan" || (beard && outfit && outfit.main === "kurta_trousers")) return "m_1";
    if (outfit && outfit.head && outfit.head !== "none") return "m_2";
    return "m_0";
  }
  if (toneId === "deep" || toneId === "tan") return "f_2";
  if (outfit && (outfit.head === "layered_khimar" || outfit.main === "pleated_maxi")) return "f_1";
  return "f_0";
}

export function getCompositeCharacter(opts) {
  if (!ready || !ATLASES.chars.meta) return null;
  const { gender = "female", toneId = "olive", beard = false, outfit = {}, dir = "se", frame = 0 } = opts;
  const baseId = pickCharBase(gender, toneId, outfit, beard);
  const d = (dir === "sw" || dir === "se" || dir === "ne" || dir === "nw") ? dir : "se";
  const fr = (frame === 1 || frame === 2) ? frame : 0;
  const sprKey = baseId + "_" + d + "_" + fr;
  const m = ATLASES.chars.meta[sprKey];
  if (!m) return null;

  const mainCol = (outfit && outfit.mainColor) || "";
  const headCol = (outfit && outfit.headColor) || "";
  const ck = sprKey + "|" + mainCol + "|" + headCol;
  if (charCompositeCache.has(ck)) return charCompositeCache.get(ck);

  const oc = document.createElement("canvas");
  oc.width = m.w; oc.height = m.h;
  const c = oc.getContext("2d");
  c.drawImage(ATLASES.chars.img, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h);

  // Subtle garment glaze on lower 70% so player/NPC outfit color choices read clearly in-world while face stays 100% crisp!
  if (mainCol && mainCol.startsWith("#")) {
    const bodyY = Math.round(m.h * 0.25);
    c.save();
    c.beginPath();
    c.rect(0, bodyY, m.w, m.h - bodyY);
    c.clip();
    c.globalCompositeOperation = "color";
    c.fillStyle = mainCol;
    c.globalAlpha = 0.36;
    c.fillRect(0, bodyY, m.w, m.h - bodyY);
    c.globalCompositeOperation = "destination-in";
    c.globalAlpha = 1.0;
    c.drawImage(ATLASES.chars.img, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h);
    c.restore();
  }

  const res = { canvas: oc, w: m.w, h: m.h, dw: m.dw, dh: m.dh, ax: m.ax, ay: m.ay };
  if (charCompositeCache.size > 160) charCompositeCache.clear();
  charCompositeCache.set(ck, res);
  return res;
}
