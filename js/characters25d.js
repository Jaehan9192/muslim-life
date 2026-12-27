// Muslim Life v5.1 — Studio-Grade Live2D-Style 60fps Illustrated Sprites, Companions & Painterly Home Decor
import { HERITAGES, OUTFITS, SPRITE_OUTFIT_MAP, HERITAGE_SPRITE_MAP, LOOK_PRESETS, normalizeLookPreset } from "./data.js";

const SPRITE_FILES = [
  "sprite_f_emerald",
  "sprite_f_royal",
  "sprite_f_sapphire",
  "sprite_f_nikah",
  "sprite_m_royal",
  "sprite_m_indigo",
  "sprite_m_crimson",
  "sprite_horse_white",
  "sprite_horse_chestnut",
  "sprite_cat",
  "sprite_npc_merchant",
  "sprite_npc_scholar",
  "sprite_h_f_east_asian",
  "sprite_h_m_east_asian",
  "sprite_h_f_southeast_asian",
  "sprite_h_m_southeast_asian",
  "sprite_h_f_south_asian",
  "sprite_h_m_south_asian",
  "sprite_h_f_african",
  "sprite_h_m_african",
  "sprite_h_f_persian",
  "sprite_h_m_persian",
  "sprite_h_f_european",
  "sprite_h_m_european"
];

const SPRITE_CACHE = {};
let preloadStarted = false;

export function preloadSprites() {
  if (preloadStarted) return SPRITE_CACHE;
  preloadStarted = true;
  for (const key of SPRITE_FILES) {
    const img = new Image();
    img.decoding = "async";
    img.src = `assets/sprites/${key}.png`;
    SPRITE_CACHE[key] = img;
  }
  return SPRITE_CACHE;
}

export function areSpritesReady() {
  preloadSprites();
  return SPRITE_FILES.every((k) => {
    const im = SPRITE_CACHE[k];
    return im && im.complete && im.naturalWidth > 0;
  });
}

// Start preloading immediately when module loads
if (typeof Image !== "undefined") {
  preloadSprites();
}

function getSprite(key) {
  preloadSprites();
  const img = SPRITE_CACHE[key];
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

function getOutfit(id) {
  return OUTFITS.find((o) => o.id === id) || OUTFITS[0];
}

function getHeritage(id) {
  return HERITAGES.find((h) => h.id === id) || HERITAGES[0];
}

// Prayer-time atmospheric color grading so painterly sprites blend seamlessly into the scene
function getPrayerLighting(prayerId) {
  switch (prayerId) {
    case "fajr":
      return { filter: "brightness(0.93) saturate(0.96)", rim: "rgba(255, 196, 178, 0.20)", nightGlow: 0.22 };
    case "dhuhr":
      return { filter: "brightness(1.05) saturate(1.04)", rim: "rgba(255, 240, 190, 0.16)", nightGlow: 0.0 };
    case "asr":
      return { filter: "brightness(1.02) sepia(0.06) saturate(1.06)", rim: "rgba(255, 205, 128, 0.22)", nightGlow: 0.12 };
    case "maghrib":
      return { filter: "brightness(0.98) sepia(0.08) saturate(1.08)", rim: "rgba(255, 184, 96, 0.28)", nightGlow: 0.32 };
    case "isha":
      return { filter: "brightness(0.84) contrast(1.05) saturate(0.94)", rim: "rgba(255, 202, 110, 0.38)", nightGlow: 0.55 };
    default:
      return { filter: "none", rim: "rgba(255, 214, 130, 0.20)", nightGlow: 0.15 };
  }
}

function resolveCharacterSpriteKey(gender, outfitId, npcId, isElder, heritageId = "arab") {
  if (npcId === "merchant" || npcId === "barista") return "sprite_npc_merchant";
  if (npcId === "elder" || npcId === "imam" || npcId === "mentor" || isElder) return "sprite_npc_scholar";
  if (npcId === "scholar") return gender === "female" ? "sprite_f_sapphire" : "sprite_npc_scholar";
  if (npcId === "volunteer") return "sprite_f_emerald";
  if (npcId === "sailor") return "sprite_m_indigo";
  // Starter outfits showcase the chosen skin-tone / look preset (distinct face & features).
  const starterOutfits = new Set(["emerald_oasis", "indigo_linen"]);
  if (!npcId && starterOutfits.has(outfitId)) {
    const preset = LOOK_PRESETS.find((p) => p.id === normalizeLookPreset(heritageId));
    if (preset) return gender === "female" ? preset.f : preset.m;
  }
  const mapping = SPRITE_OUTFIT_MAP[outfitId] || SPRITE_OUTFIT_MAP.emerald_oasis;
  return gender === "female" ? mapping.f : mapping.m;
}

function drawGroundedShadow(ctx, rx, ry, hopFactor, isPlayer, time, s) {
  ctx.save();
  const shrink = Math.max(0.74, 1 - hopFactor * 0.18);
  const grad = ctx.createRadialGradient(0, 2 * s, 2 * s, 0, 2 * s, rx * shrink);
  grad.addColorStop(0, "rgba(14, 8, 24, 0.48)");
  grad.addColorStop(0.58, "rgba(18, 10, 30, 0.24)");
  grad.addColorStop(1, "rgba(18, 10, 30, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, rx * shrink, ry * shrink, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isPlayer) {
    const pulse = Math.sin(time * 3.1) * 2.2;
    ctx.strokeStyle = "rgba(248, 214, 120, 0.56)";
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, (rx * 0.92 + pulse) * s / Math.max(0.5, s), (ry * 0.95) * s / Math.max(0.5, s), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCharacter25D(ctx, opts) {
  const {
    x, y, scale = 1, facing = 1, walkPhase = 0, isWalking = false,
    time = 0, gender = "female", heritageId = "arab", outfitId = "emerald_oasis",
    mood = "happy", nameTag = "", badge = "", isElder = false, isPlayer = false,
    npcId = null, prayerId = "maghrib", inMirror = false,
    spriteKeyOverride = null, tintFilter = "", hasErrand = false
  } = opts;

  const s = scale;
  const o = getOutfit(outfitId);
  const mapping = SPRITE_OUTFIT_MAP[outfitId] || SPRITE_OUTFIT_MAP.emerald_oasis;
  const spriteKey = spriteKeyOverride || resolveCharacterSpriteKey(gender, outfitId, npcId, isElder, heritageId);
  const img = getSprite(spriteKey);
  const light = inMirror ? { filter: "brightness(1.04) saturate(1.05)", rim: "rgba(255, 224, 140, 0.26)", nightGlow: 0.1 } : getPrayerLighting(prayerId);

  // Live2D / Cookie-Run-Kingdom motion curves anchored at feet
  const phaseOffset = x * 0.015 + (isPlayer ? 0 : 1.7);
  const breathWave = Math.sin(time * 2.6 + phaseOffset);
  const walkSin = isWalking ? Math.sin(walkPhase) : 0;
  const walkAbs = isWalking ? Math.abs(Math.sin(walkPhase)) : 0;

  // Squash & stretch anchored at feet: subtle breathing + crisp rhythmic walk bounce
  const hop = isWalking ? walkAbs * 8.5 * s : 0;
  const footfallSquash = isWalking ? Math.cos(walkPhase * 2) * 0.022 : 0;
  const scaleY = 1 + breathWave * 0.017 + footfallSquash;
  const scaleX = 1 - breathWave * 0.011 - footfallSquash * 0.7;
  const tilt = isWalking ? walkSin * 0.055 : Math.sin(time * 1.6 + phaseOffset) * 0.012;

  // Target sprite height (~156px at scale=1.0 for strong heroic presence)
  const targetH = (inMirror ? 182 : 158) * s;

  ctx.save();
  ctx.translate(x, y);

  // 1. Multi-layer soft grounded contact shadow
  drawGroundedShadow(ctx, 32 * s, 10.5 * s, walkAbs, isPlayer && !inMirror, time, s);

  // 2. Subtle outfit jewel aura & warm lantern night glow behind character
  if (light.nightGlow > 0.12 || mapping.sparkle || inMirror) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = targetH * 0.56;
    const g = ctx.createRadialGradient(0, -targetH * 0.48, 4 * s, 0, -targetH * 0.48, glowR);
    g.addColorStop(0, mapping.aura || light.rim);
    g.addColorStop(0.55, light.rim);
    g.addColorStop(1, "rgba(255, 200, 110, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -targetH * 0.48, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Draw illustrated sprite with Live2D foot-anchored transform
  ctx.save();
  ctx.translate(0, -hop);
  ctx.rotate(tilt);
  ctx.scale(facing * scaleX, scaleY);

  if (img) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawH = targetH;
    const drawW = drawH * aspect;

    // Combine prayer-time atmospheric filter + subtle outfit filter
    const filters = [];
    if (light.filter && light.filter !== "none") filters.push(light.filter);
    if (mapping.filter && !npcId) filters.push(mapping.filter);
    if (tintFilter) filters.push(tintFilter);
    if (filters.length) ctx.filter = filters.join(" ");

    // Draw anchored cleanly at bottom-center (feet at y = +2*s)
    ctx.drawImage(img, -drawW / 2, -drawH + 4 * s, drawW, drawH);
    ctx.filter = "none";
  } else {
    // Graceful shimmer fallback while sprite finishes initial load
    const h = getHeritage(heritageId);
    ctx.fillStyle = o.primary;
    ctx.beginPath();
    ctx.ellipse(0, -targetH * 0.38, 22 * s, targetH * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = h.skin;
    ctx.beginPath();
    ctx.arc(0, -targetH * 0.80, 15 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Subtle floating golden/jewel sparkles for royal/festive outfits or joyful mood
  if (mapping.sparkle || mood === "joy" || inMirror) {
    ctx.save();
    const count = inMirror ? 6 : 3;
    for (let i = 0; i < count; i++) {
      const spPhase = time * 2.2 + i * 2.1;
      const sx = Math.sin(spPhase * 0.9 + i) * 34 * s;
      const sy = -targetH * (0.25 + ((spPhase * 0.18 + i * 0.27) % 0.68));
      const a = 0.35 + 0.55 * Math.sin(spPhase * 2.4);
      if (a > 0.2) {
        ctx.fillStyle = `rgba(255, 236, 165, ${a * 0.85})`;
        drawFourPointStar(ctx, sx, sy, (2.8 + Math.sin(spPhase) * 1.1) * s);
      }
    }
    ctx.restore();
  }

  // 5. Name Tag pill (jewel-box navy & gold)
  if (nameTag && !inMirror) {
    ctx.save();
    const fontSize = Math.max(10.5, Math.round(11.5 * s));
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    const tw = ctx.measureText(nameTag).width;
    const pw = tw + 16 * s;
    const ph = 20 * s;
    const py = -targetH - 12 * s - hop;
    ctx.fillStyle = "rgba(12, 22, 46, 0.82)";
    ctx.strokeStyle = isPlayer ? "#f6d274" : "rgba(242, 202, 107, 0.62)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-pw / 2, py - ph / 2, pw, ph, 10 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fdf4df";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(nameTag, 0, py + 0.5);
    ctx.restore();
  }

  // 6. Interactive NPC Quest Badge bobbing above head
  if ((badge || hasErrand) && !inMirror) {
    ctx.save();
    const by = -targetH - (nameTag ? 34 : 20) * s + Math.sin(time * 3.8) * 4 * s;
    const br = 14.5 * s;
    const bg = ctx.createRadialGradient(0, by - 3 * s, 2, 0, by, br);
    bg.addColorStop(0, "#243b6b");
    bg.addColorStop(1, "#0f1b38");
    ctx.fillStyle = bg;
    ctx.strokeStyle = hasErrand ? "#ffdf6b" : "#f7d478";
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.arc(0, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = `${Math.round(14 * s)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(hasErrand ? "📜" : badge, 0, by + 1);
    ctx.restore();
  }

  ctx.restore();
}

export function drawArabianHorse(ctx, opts) {
  const {
    x, y, scale = 1, facing = 1, time = 0, coat = "chestnut",
    happyTimer = 0, isTrotting = false, walkPhase = 0, prayerId = "maghrib"
  } = opts;

  const s = scale;
  const spriteKey = coat === "pearl" ? "sprite_horse_white" : "sprite_horse_chestnut";
  const img = getSprite(spriteKey);
  const light = getPrayerLighting(prayerId);

  const phaseOffset = coat === "pearl" ? 1.4 : 0;
  const breath = Math.sin(time * 2.1 + phaseOffset);
  const trotAbs = isTrotting ? Math.abs(Math.sin(walkPhase)) : 0;
  const trotSin = isTrotting ? Math.sin(walkPhase) : 0;
  const happyBounce = happyTimer > 0 ? Math.abs(Math.sin(time * 8)) * 6 * s : 0;

  const hop = (isTrotting ? trotAbs * 6.5 * s : 0) + happyBounce;
  const scaleY = 1 + breath * 0.016 + (isTrotting ? Math.cos(walkPhase * 2) * 0.018 : 0);
  const scaleX = 1 - breath * 0.010;
  const sway = isTrotting ? trotSin * 0.04 : Math.sin(time * 1.4 + phaseOffset) * 0.014;

  const targetH = 152 * s;

  ctx.save();
  ctx.translate(x, y);

  // Soft wide equine contact shadow
  drawGroundedShadow(ctx, 56 * s, 13 * s, trotAbs, false, time, s);

  // Warm lantern / moonlight rim in evening
  if (light.nightGlow > 0.2) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(0, -targetH * 0.45, 8, 0, -targetH * 0.45, targetH * 0.62);
    g.addColorStop(0, light.rim);
    g.addColorStop(1, "rgba(255, 200, 110, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -targetH * 0.45, targetH * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, -hop);
  ctx.rotate(sway);
  ctx.scale(facing * scaleX, scaleY);

  if (img) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawH = targetH;
    const drawW = drawH * aspect;
    if (light.filter && light.filter !== "none") ctx.filter = light.filter;
    ctx.drawImage(img, -drawW / 2, -drawH + 6 * s, drawW, drawH);
    ctx.filter = "none";
  }
  ctx.restore();

  // Floating golden hearts & sparkles when petted
  if (happyTimer > 0) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const prog = ((time * 1.8 + i * 0.32) % 1);
      const hx = Math.sin(time * 3 + i * 2) * 28 * s;
      const hy = -targetH * 0.72 - prog * 48 * s;
      ctx.globalAlpha = Math.sin(prog * Math.PI);
      ctx.font = `${Math.round(16 * s)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(i % 2 === 0 ? "💛" : "✨", hx, hy);
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawCourtyardCat(ctx, opts) {
  const {
    x, y, scale = 1, facing = 1, time = 0, isWalking = false,
    purrTimer = 0, prayerId = "maghrib"
  } = opts;

  const s = scale;
  const img = getSprite("sprite_cat");
  const light = getPrayerLighting(prayerId);

  const breath = Math.sin(time * 3.2);
  const walkHop = isWalking ? Math.abs(Math.sin(time * 11)) * 7 * s : 0;
  const tilt = isWalking ? Math.sin(time * 11) * 0.08 : Math.sin(time * 1.9) * 0.025;
  const scaleY = 1 + breath * 0.022;
  const scaleX = 1 - breath * 0.014;
  const targetH = 56 * s;

  ctx.save();
  ctx.translate(x, y);

  drawGroundedShadow(ctx, 20 * s, 6.5 * s, isWalking ? 0.6 : 0, false, time, s);

  ctx.save();
  ctx.translate(0, -walkHop);
  ctx.rotate(tilt);
  ctx.scale(facing * scaleX, scaleY);

  if (img) {
    const aspect = img.naturalWidth / img.naturalHeight;
    const drawH = targetH;
    const drawW = drawH * aspect;
    if (light.filter && light.filter !== "none") ctx.filter = light.filter;
    ctx.drawImage(img, -drawW / 2, -drawH + 3 * s, drawW, drawH);
    ctx.filter = "none";
  }
  ctx.restore();

  if (purrTimer > 0) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const prog = ((time * 2.1 + i * 0.35) % 1);
      const hx = Math.sin(time * 4 + i * 2) * 14 * s;
      const hy = -targetH - 8 * s - prog * 28 * s;
      ctx.globalAlpha = Math.sin(prog * Math.PI);
      ctx.font = `${Math.round(13 * s)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(i === 1 ? "✨" : "💛", hx, hy);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawFourPointStar(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fill();
}

// ============================================================================
// UPGRADED PAINTERLY HOME CUTAWAY DECOR OVERLAYS (Richly Shaded, Zero Crude Ovals)
// ============================================================================
export function drawHomeDecorItem(ctx, id, px, py, scale, time) {
  const s = scale;
  ctx.save();
  ctx.translate(px, py);

  if (id === "persian_carpet") {
    // Ornate perspective Persian crimson/navy/gold medallion rug with silk fringe
    const w = 152 * s;
    const h = 44 * s;
    // Soft floor contact shadow
    ctx.fillStyle = "rgba(15, 8, 22, 0.34)";
    ctx.beginPath();
    ctx.moveTo(-w * 0.56, h * 0.54);
    ctx.lineTo(w * 0.56, h * 0.54);
    ctx.lineTo(w * 0.44, -h * 0.46);
    ctx.lineTo(-w * 0.44, -h * 0.46);
    ctx.closePath();
    ctx.fill();

    // Silk tassels/fringe left & right
    ctx.strokeStyle = "#f2dfb3";
    ctx.lineWidth = 1.3 * s;
    for (let i = -4; i <= 4; i++) {
      const fy = (i / 4.5) * (h * 0.44);
      const t = (fy + h * 0.45) / h;
      const edgeX = w * (0.43 + t * 0.11);
      ctx.beginPath();
      ctx.moveTo(-edgeX, fy);
      ctx.lineTo(-edgeX - 8 * s, fy + 1 * s);
      ctx.moveTo(edgeX, fy);
      ctx.lineTo(edgeX + 8 * s, fy + 1 * s);
      ctx.stroke();
    }

    // Main trapezoid carpet body with rich crimson-ruby gradient
    const rugGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    rugGrad.addColorStop(0, "#7d1c2e");
    rugGrad.addColorStop(0.5, "#a3263d");
    rugGrad.addColorStop(1, "#661423");
    ctx.fillStyle = rugGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.54, h * 0.48);
    ctx.lineTo(w * 0.54, h * 0.48);
    ctx.lineTo(w * 0.42, -h * 0.48);
    ctx.lineTo(-w * 0.42, -h * 0.48);
    ctx.closePath();
    ctx.fill();

    // Outer navy & gold double border
    ctx.strokeStyle = "#16294f";
    ctx.lineWidth = 4.5 * s;
    ctx.stroke();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();

    // Inner gold filigree frame
    ctx.strokeStyle = "rgba(247, 214, 128, 0.85)";
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, h * 0.32);
    ctx.lineTo(w * 0.42, h * 0.32);
    ctx.lineTo(w * 0.33, -h * 0.32);
    ctx.lineTo(-w * 0.33, -h * 0.32);
    ctx.closePath();
    ctx.stroke();

    // Central Persian lotus diamond medallion
    const medGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 34 * s);
    medGrad.addColorStop(0, "#24a89d");
    medGrad.addColorStop(0.65, "#153d64");
    medGrad.addColorStop(1, "#f2ca6b");
    ctx.fillStyle = medGrad;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.28);
    ctx.lineTo(w * 0.18, 0);
    ctx.lineTo(0, h * 0.28);
    ctx.lineTo(-w * 0.18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f9df94";
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();

    // Center gold rosette
    ctx.fillStyle = "#fae194";
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();

  } else if (id === "brass_lamp") {
    // Pierced Moroccan brass floor fanous lantern with warm radial bloom
    const flick = 0.92 + Math.sin(time * 5.8) * 0.08;
    // Floor shadow
    ctx.fillStyle = "rgba(18, 10, 24, 0.36)";
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm candlelight bloom
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glow = ctx.createRadialGradient(0, -28 * s, 3 * s, 0, -28 * s, 52 * s * flick);
    glow.addColorStop(0, "rgba(255, 242, 178, 0.72)");
    glow.addColorStop(0.45, "rgba(255, 184, 76, 0.32)");
    glow.addColorStop(1, "rgba(255, 150, 48, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -28 * s, 52 * s * flick, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Carved brass pedestal base
    const brass = ctx.createLinearGradient(-12 * s, 0, 12 * s, 0);
    brass.addColorStop(0, "#8f631e");
    brass.addColorStop(0.45, "#f7d478");
    brass.addColorStop(1, "#7d5318");
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.moveTo(-11 * s, 0);
    ctx.lineTo(11 * s, 0);
    ctx.lineTo(7 * s, -8 * s);
    ctx.lineTo(-7 * s, -8 * s);
    ctx.closePath();
    ctx.fill();

    // Glowing stained-amber glass body
    const glass = ctx.createRadialGradient(0, -24 * s, 2, 0, -24 * s, 18 * s);
    glass.addColorStop(0, "#fff8d2");
    glass.addColorStop(0.55, "#ffbd4a");
    glass.addColorStop(1, "#b85c14");
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(-9 * s, -8 * s);
    ctx.lineTo(-12 * s, -34 * s);
    ctx.lineTo(12 * s, -34 * s);
    ctx.lineTo(9 * s, -8 * s);
    ctx.closePath();
    ctx.fill();

    // Brass lattice ribs & dome cap
    ctx.strokeStyle = "#8a5c18";
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -8 * s);
    ctx.lineTo(0, -34 * s);
    ctx.stroke();

    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.moveTo(-14 * s, -34 * s);
    ctx.quadraticCurveTo(0, -52 * s, 14 * s, -34 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -47 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();

  } else if (id === "velvet_cushions") {
    // Plush velvet majlis cushions with gold piping & tassels
    ctx.fillStyle = "rgba(15, 8, 22, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 44 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawCushion = (cx, cy, cw, ch, c1, c2, rot = 0) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      const g = ctx.createRadialGradient(-cw * 0.2, -ch * 0.25, 2, 0, 0, cw * 0.8);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 9 * s);
      ctx.fill();
      ctx.strokeStyle = "#f2ca6b";
      ctx.lineWidth = 1.5 * s;
      ctx.stroke();
      // Embroidered gold diamond center
      ctx.fillStyle = "rgba(250, 224, 146, 0.75)";
      ctx.beginPath();
      ctx.moveTo(0, -ch * 0.22);
      ctx.lineTo(cw * 0.14, 0);
      ctx.lineTo(0, ch * 0.22);
      ctx.lineTo(-cw * 0.14, 0);
      ctx.closePath();
      ctx.fill();
      // Corner gold tassels
      ctx.fillStyle = "#f7d478";
      ctx.beginPath();
      ctx.arc(-cw / 2, ch / 2, 2.6 * s, 0, Math.PI * 2);
      ctx.arc(cw / 2, ch / 2, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // Base floor mattress cushion
    drawCushion(0, -4 * s, 72 * s, 18 * s, "#235c9c", "#122e54", 0);
    // Back emerald bolster
    drawCushion(-16 * s, -17 * s, 32 * s, 22 * s, "#198c76", "#0d4a3f", -0.14);
    // Front ruby velvet pillow
    drawCushion(14 * s, -16 * s, 30 * s, 21 * s, "#c7344d", "#751728", 0.12);

  } else if (id === "mint_tea_tray") {
    // Hammered brass tray, curved silver-gold Moroccan teapot, jewel tea glasses & steam
    ctx.fillStyle = "rgba(18, 10, 24, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 4 * s, 34 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    const trayG = ctx.createLinearGradient(-32 * s, 0, 32 * s, 0);
    trayG.addColorStop(0, "#9e6e22");
    trayG.addColorStop(0.5, "#fae090");
    trayG.addColorStop(1, "#8c5f1b");
    ctx.fillStyle = trayG;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32 * s, 10.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff1c2";
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();

    // Tall curved-spout teapot
    const potG = ctx.createRadialGradient(-9 * s, -16 * s, 2, -6 * s, -14 * s, 14 * s);
    potG.addColorStop(0, "#fff6d6");
    potG.addColorStop(0.5, "#e6b852");
    potG.addColorStop(1, "#8a5c18");
    ctx.fillStyle = potG;
    ctx.beginPath();
    ctx.ellipse(-6 * s, -12 * s, 9 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Lid finial
    ctx.beginPath();
    ctx.moveTo(-12 * s, -20 * s);
    ctx.quadraticCurveTo(-6 * s, -30 * s, 0, -20 * s);
    ctx.fill();
    // Graceful S-curve spout & handle
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(2 * s, -10 * s);
    ctx.quadraticCurveTo(10 * s, -13 * s, 9 * s, -22 * s);
    ctx.moveTo(-14 * s, -16 * s);
    ctx.quadraticCurveTo(-22 * s, -12 * s, -14 * s, -7 * s);
    ctx.stroke();

    // Two Moroccan mint tea glasses
    const drawGlass = (gx, gy, tint) => {
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.roundRect(gx - 3.5 * s, gy - 10 * s, 7 * s, 10 * s, 2 * s);
      ctx.fill();
      ctx.strokeStyle = "#f7d478";
      ctx.lineWidth = 1 * s;
      ctx.stroke();
    };
    drawGlass(13 * s, -1 * s, "rgba(210, 145, 42, 0.85)");
    drawGlass(22 * s, 1 * s, "rgba(42, 168, 152, 0.82)");

    // Rising aromatic steam wisps
    ctx.strokeStyle = "rgba(255, 250, 236, 0.55)";
    ctx.lineWidth = 1.6 * s;
    for (let i = 0; i < 3; i++) {
      const sp = (time * 0.9 + i * 0.35) % 1;
      ctx.globalAlpha = Math.sin(sp * Math.PI) * 0.7;
      ctx.beginPath();
      ctx.moveTo((8 + i * 4) * s, -20 * s - sp * 18 * s);
      ctx.quadraticCurveTo((12 + i * 4 + Math.sin(time * 3 + i) * 4) * s, -27 * s - sp * 18 * s, (7 + i * 4) * s, -34 * s - sp * 18 * s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

  } else if (id === "rose_vases") {
    // Turquoise ceramic amphora with lush damask roses & emerald foliage
    ctx.fillStyle = "rgba(18, 10, 24, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 15 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Amphora body
    const vaseG = ctx.createRadialGradient(-4 * s, -16 * s, 2, 0, -14 * s, 16 * s);
    vaseG.addColorStop(0, "#5de0d8");
    vaseG.addColorStop(0.55, "#178087");
    vaseG.addColorStop(1, "#0b3d45");
    ctx.fillStyle = vaseG;
    ctx.beginPath();
    ctx.moveTo(-7 * s, 0);
    ctx.quadraticCurveTo(-15 * s, -16 * s, -6 * s, -28 * s);
    ctx.lineTo(6 * s, -28 * s);
    ctx.quadraticCurveTo(15 * s, -16 * s, 7 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(-8 * s, -25 * s);
    ctx.lineTo(8 * s, -25 * s);
    ctx.moveTo(-10 * s, -12 * s);
    ctx.lineTo(10 * s, -12 * s);
    ctx.stroke();

    // Emerald leaves
    ctx.fillStyle = "#1d7a4c";
    for (const [lx, ly, ang] of [[-12, -34, -0.6], [12, -33, 0.6], [-4, -44, -0.2], [6, -43, 0.3]]) {
      ctx.save();
      ctx.translate(lx * s, ly * s);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 * s, 3.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Layered damask roses
    const roses = [
      [-8, -36, "#d9365f", "#ff8da8"],
      [8, -35, "#c42b52", "#ff7c9c"],
      [0, -44, "#e64972", "#ffb0c4"],
      [-2, -32, "#b52247", "#f57695"]
    ];
    for (const [rx, ry, c1, c2] of roses) {
      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.arc(rx * s, ry * s, 6.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.arc((rx - 1.5) * s, (ry - 1.5) * s, 3 * s, 0, Math.PI * 2);
      ctx.fill();
    }

  } else if (id === "iftar_banquet") {
    // Low carved walnut & brass Iftar banquet table with glowing candlesticks & feast platters
    ctx.fillStyle = "rgba(15, 8, 22, 0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 58 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carved table legs
    ctx.fillStyle = "#522d18";
    ctx.fillRect(-42 * s, -8 * s, 7 * s, 14 * s);
    ctx.fillRect(35 * s, -8 * s, 7 * s, 14 * s);

    // Table top with gold trim & crimson silk runner
    const tblG = ctx.createLinearGradient(0, -24 * s, 0, 0);
    tblG.addColorStop(0, "#8c522b");
    tblG.addColorStop(1, "#4d2712");
    ctx.fillStyle = tblG;
    ctx.beginPath();
    ctx.roundRect(-52 * s, -22 * s, 104 * s, 18 * s, 6 * s);
    ctx.fill();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();

    // Embroidered runner
    ctx.fillStyle = "#9c2239";
    ctx.fillRect(-16 * s, -22 * s, 32 * s, 21 * s);
    ctx.strokeStyle = "#f7d478";
    ctx.lineWidth = 1 * s;
    ctx.strokeRect(-16 * s, -22 * s, 32 * s, 21 * s);

    // Golden feast platters (spiced rice, dates, bowls)
    ctx.fillStyle = "#f5cf72";
    ctx.beginPath();
    ctx.ellipse(0, -20 * s, 18 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a848";
    ctx.beginPath();
    ctx.ellipse(0, -22 * s, 13 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Side date & turquoise bowls
    ctx.fillStyle = "#19858a";
    ctx.beginPath();
    ctx.ellipse(-26 * s, -18 * s, 9 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(26 * s, -18 * s, 9 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Two warm flickering brass candlesticks
    for (const cx of [-38 * s, 38 * s]) {
      ctx.fillStyle = "#e8bc58";
      ctx.fillRect(cx - 2 * s, -34 * s, 4 * s, 14 * s);
      ctx.fillStyle = "#fff4cf";
      ctx.fillRect(cx - 1.5 * s, -42 * s, 3 * s, 8 * s);
      const fl = 0.9 + Math.sin(time * 7 + cx) * 0.1;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createRadialGradient(cx, -45 * s, 1, cx, -45 * s, 18 * s * fl);
      cg.addColorStop(0, "rgba(255, 245, 190, 0.9)");
      cg.addColorStop(1, "rgba(255, 170, 60, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, -45 * s, 18 * s * fl, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

  } else if (id === "mashrabiya_screen") {
    // Intricate carved cedarwood & brass geometric lattice arch screen
    const w = 54 * s;
    const h = 92 * s;
    // Warm amber backlight glow
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const bg = ctx.createRadialGradient(0, -h * 0.45, 6, 0, -h * 0.45, h * 0.55);
    bg.addColorStop(0, "rgba(255, 198, 96, 0.28)");
    bg.addColorStop(1, "rgba(255, 170, 60, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, -h * 0.45, h * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const wood = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    wood.addColorStop(0, "#4a2815");
    wood.addColorStop(0.5, "#7d4926");
    wood.addColorStop(1, "#3d2010");
    ctx.fillStyle = wood;
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(-w / 2, -h * 0.72);
    ctx.quadraticCurveTo(0, -h * 1.08, w / 2, -h * 0.72);
    ctx.lineTo(w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    // Geometric lattice diamonds
    ctx.strokeStyle = "rgba(247, 214, 128, 0.72)";
    ctx.lineWidth = 1.2 * s;
    for (let r = 0; r < 5; r++) {
      for (let c = -1; c <= 1; c++) {
        const lx = c * 13 * s;
        const ly = -16 * s - r * 14 * s;
        ctx.beginPath();
        ctx.moveTo(lx, ly - 5 * s);
        ctx.lineTo(lx + 5 * s, ly);
        ctx.lineTo(lx, ly + 5 * s);
        ctx.lineTo(lx - 5 * s, ly);
        ctx.closePath();
        ctx.stroke();
      }
    }

  } else if (id === "astrolabe_shelf") {
    // Carved wooden shelf with gleaming brass astrolabe & golden manuscripts
    ctx.fillStyle = "#5c321a";
    ctx.beginPath();
    ctx.roundRect(-34 * s, -4 * s, 68 * s, 8 * s, 3 * s);
    ctx.fill();
    ctx.strokeStyle = "#e8bc58";
    ctx.lineWidth = 1.2 * s;
    ctx.stroke();

    // Gleaming brass astrolabe
    ctx.strokeStyle = "#f7d478";
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.arc(-10 * s, -22 * s, 13 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.2 * s;
    ctx.beginPath();
    ctx.arc(-10 * s, -22 * s, 8 * s, 0, Math.PI * 2);
    ctx.moveTo(-22 * s, -22 * s);
    ctx.lineTo(2 * s, -22 * s);
    ctx.moveTo(-10 * s, -34 * s);
    ctx.lineTo(-10 * s, -10 * s);
    ctx.stroke();
    // Stand
    ctx.fillStyle = "#c99532";
    ctx.fillRect(-14 * s, -9 * s, 8 * s, 5 * s);

    // Stacked manuscripts
    const books = [
      [10, -10, 18, 6, "#166b5a"],
      [12, -16, 16, 6, "#8c2238"],
      [11, -22, 15, 5, "#1f4785"]
    ];
    for (const [bx, by, bw, bh, col] of books) {
      ctx.fillStyle = col;
      ctx.fillRect(bx * s, by * s, bw * s, bh * s);
      ctx.strokeStyle = "#f2ca6b";
      ctx.lineWidth = 0.9 * s;
      ctx.strokeRect(bx * s, by * s, bw * s, bh * s);
    }

  } else if (id === "indoor_fountain") {
    // Octagonal turquoise zellige mosaic basin with tiered brass spout & shimmering water
    ctx.fillStyle = "rgba(14, 8, 22, 0.36)";
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 44 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer turquoise tile basin
    const basinG = ctx.createLinearGradient(-40 * s, 0, 40 * s, 0);
    basinG.addColorStop(0, "#0e4f59");
    basinG.addColorStop(0.5, "#23a8ad");
    basinG.addColorStop(1, "#0b3f47");
    ctx.fillStyle = basinG;
    ctx.beginPath();
    ctx.ellipse(0, 0, 40 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    // Shimmering water pool
    const waterG = ctx.createRadialGradient(0, -2 * s, 2, 0, -2 * s, 32 * s);
    waterG.addColorStop(0, "#a8fff8");
    waterG.addColorStop(0.6, "#2bc4c9");
    waterG.addColorStop(1, "#116675");
    ctx.fillStyle = waterG;
    ctx.beginPath();
    ctx.ellipse(0, -2 * s, 32 * s, 9.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated ripples
    const rp = (time * 0.9) % 1;
    ctx.strokeStyle = `rgba(235, 255, 255, ${(1 - rp) * 0.7})`;
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.ellipse(0, -2 * s, (8 + rp * 20) * s, (2.5 + rp * 6) * s, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Tiered brass spout
    ctx.fillStyle = "#e8bc58";
    ctx.fillRect(-4 * s, -28 * s, 8 * s, 26 * s);
    ctx.beginPath();
    ctx.ellipse(0, -22 * s, 14 * s, 4.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    // Arching water jets
    ctx.strokeStyle = "rgba(220, 255, 252, 0.78)";
    ctx.lineWidth = 1.5 * s;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -30 * s);
      ctx.quadraticCurveTo(dir * 16 * s, -34 * s, dir * 20 * s, -4 * s);
      ctx.stroke();
    }

  } else if (id === "crescent_tapestry") {
    // Rich indigo & crimson woven wall hanging with gold fringe & crescent motif
    const w = 48 * s;
    const h = 68 * s;
    ctx.fillStyle = "#e8bc58";
    ctx.fillRect(-w * 0.62, -h * 0.54, w * 1.24, 4 * s);

    const tapG = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    tapG.addColorStop(0, "#1c2d63");
    tapG.addColorStop(0.65, "#2b1c4f");
    tapG.addColorStop(1, "#7a1d32");
    ctx.fillStyle = tapG;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h * 0.5);
    ctx.lineTo(w / 2, -h * 0.5);
    ctx.lineTo(w / 2, h * 0.34);
    ctx.lineTo(0, h * 0.52);
    ctx.lineTo(-w / 2, h * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 2 * s;
    ctx.stroke();

    // Embroidered golden crescent moon
    ctx.fillStyle = "#fae090";
    ctx.beginPath();
    ctx.arc(0, -4 * s, 12 * s, 0.35 * Math.PI, 1.85 * Math.PI, false);
    ctx.arc(5 * s, -6 * s, 9.5 * s, 1.78 * Math.PI, 0.42 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    drawFourPointStar(ctx, 7 * s, -12 * s, 4 * s);

  } else if (id === "lantern_garland") {
    // Scalloped golden garland cord with 7 glowing jewel-colored Moroccan lanterns
    const span = 210 * s;
    ctx.strokeStyle = "#e8bc58";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-span, -8 * s);
    ctx.quadraticCurveTo(0, 26 * s, span, -8 * s);
    ctx.stroke();

    const cols = ["#ffbe42", "#2be0d2", "#ff6b8b", "#ffd966", "#8c7aff", "#2be0d2", "#ffbe42"];
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const gx = -span + t * span * 2;
      const gy = -8 * s + 4 * t * (1 - t) * 34 * s;
      const sway = Math.sin(time * 2.4 + i) * 3 * s;

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const lg = ctx.createRadialGradient(gx + sway, gy + 12 * s, 2, gx + sway, gy + 12 * s, 24 * s);
      lg.addColorStop(0, "rgba(255, 236, 165, 0.72)");
      lg.addColorStop(1, "rgba(255, 175, 65, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(gx + sway, gy + 12 * s, 24 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(gx + sway, gy + 2 * s);
      ctx.lineTo(gx + sway + 6 * s, gy + 10 * s);
      ctx.lineTo(gx + sway, gy + 20 * s);
      ctx.lineTo(gx + sway - 6 * s, gy + 10 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f7d478";
      ctx.lineWidth = 1.1 * s;
      ctx.stroke();
    }

  } else if (id === "prayer_nook") {
    // Ornate emerald & gold mihrab-arched silk prayer rug (sajjadah) + brass lantern
    const w = 68 * s;
    const h = 34 * s;
    ctx.fillStyle = "rgba(14, 8, 22, 0.30)";
    ctx.beginPath();
    ctx.moveTo(-w * 0.54, h * 0.54);
    ctx.lineTo(w * 0.54, h * 0.54);
    ctx.lineTo(w * 0.42, -h * 0.46);
    ctx.lineTo(-w * 0.42, -h * 0.46);
    ctx.closePath();
    ctx.fill();

    const rugG = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    rugG.addColorStop(0, "#147561");
    rugG.addColorStop(1, "#0b4237");
    ctx.fillStyle = rugG;
    ctx.beginPath();
    ctx.moveTo(-w * 0.52, h * 0.48);
    ctx.lineTo(w * 0.52, h * 0.48);
    ctx.lineTo(w * 0.40, -h * 0.48);
    ctx.lineTo(-w * 0.40, -h * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f2ca6b";
    ctx.lineWidth = 1.8 * s;
    ctx.stroke();

    // Inner mihrab arch motif
    ctx.strokeStyle = "rgba(250, 224, 146, 0.85)";
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(-w * 0.24, h * 0.30);
    ctx.lineTo(-w * 0.20, -h * 0.14);
    ctx.quadraticCurveTo(0, -h * 0.38, w * 0.20, -h * 0.14);
    ctx.lineTo(w * 0.24, h * 0.30);
    ctx.stroke();
  }

  ctx.restore();
}
