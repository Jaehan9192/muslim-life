// Muslim Life v7.1 — Sims-Grade Procedural Isometric 2.5D Renderer
// Offscreen-cached tactile tile textures, directional prayer-time shadows, sunbeam shafts,
// rich lived-in props, auto-fit portrait zoom, tabby cats & park doves. Strict Halal.

import { TILE_W, TILE_H, isoToScreen } from "./iso_world.js";
import { drawIsoCharacter, drawIsoCat, drawIsoBird } from "./iso_character.js";
import { PRAYER_TIMES } from "./data_v7.js";
import { drawWorldSprite, isSpritesReady, getFloorTexture, getWorldSpriteEntry } from "./sprites_v72.js";
import { getPaintedFloorStamp, paintedWallsReady, drawPaintedInteriorWalls, drawPaintedWallObject, drawPaintedDivider } from "./painted_surfaces_v82.js";

function shade(col, amt) {
  if (!col) return "rgb(90,105,95)";
  if (col.startsWith("rgba")) return col;
  let r, g, b;
  if (col.startsWith("rgb(")) {
    const m = col.match(/\d+/g);
    r = Number(m[0]); g = Number(m[1]); b = Number(m[2]);
  } else {
    const n = parseInt(col.replace("#", ""), 16);
    r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255;
  }
  r = Math.min(255, Math.max(0, r + amt));
  g = Math.min(255, Math.max(0, g + amt));
  b = Math.min(255, Math.max(0, b + amt));
  return "rgb(" + r + "," + g + "," + b + ")";
}

// ===== OFFSCREEN PRE-RENDERED TACTILE TILE TEXTURE CACHE (2x Crisp @ 60fps) =====
const tileCache = new Map();

function getTileStamp(type, variant) {
  const texReady = (type === "grass" || type === "border_grass") ? !!getFloorTexture("grass")
    : (type === "oak_wood" || type === "herringbone") ? !!getFloorTexture("wood")
    : (type === "zellige_bath") ? !!getFloorTexture("zellige") : false;
  const key = type + "_" + variant + (texReady ? "_p" : "");
  if (tileCache.has(key)) return tileCache.get(key);

  const scale = 2;
  const cw = (TILE_W + 4) * scale;
  const ch = (TILE_H + 4) * scale;
  const oc = document.createElement("canvas");
  oc.width = cw;
  oc.height = ch;
  const c = oc.getContext("2d");
  c.scale(scale, scale);
  c.translate(TILE_W * 0.5 + 2, 2);

  const hw = TILE_W * 0.5, hh = TILE_H * 0.5;
  const alt = variant === 1;

  const traceDiamond = () => {
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(hw, hh); c.lineTo(0, TILE_H); c.lineTo(-hw, hh);
    c.closePath();
  };

  traceDiamond();
  c.save();
  c.clip();

  if (type === "grass" || type === "border_grass") {
    const gTex = getFloorTexture("grass");
    if (gTex) {
      const sx = alt ? 96 : 16, sy = alt ? 64 : 16;
      c.drawImage(gTex, sx, sy, 140, 100, -hw, 0, TILE_W, TILE_H);
      c.fillStyle = type === "border_grass" ? "rgba(38, 66, 36, 0.30)" : (alt ? "rgba(255, 238, 175, 0.08)" : "rgba(42, 72, 34, 0.05)");
      c.fillRect(-hw, 0, TILE_W, TILE_H);
    } else {
    const base = type === "border_grass" ? (alt ? "#4e754a" : "#476c43") : (alt ? "#6d9d5d" : "#649354");
    const grad = c.createLinearGradient(-hw, 0, hw, TILE_H);
    grad.addColorStop(0, shade(base, 8));
    grad.addColorStop(1, shade(base, -8));
    c.fillStyle = grad;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // Dappled meadow blades & clover specks
    c.strokeStyle = "rgba(235, 250, 210, 0.22)";
    c.lineWidth = 0.9;
    const pts = alt ? [[-12, 14], [6, 10], [14, 19], [-4, 23]] : [[-8, 12], [10, 15], [-15, 19], [2, 22]];
    for (const [gx, gy] of pts) {
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - 2, gy - 4); c.moveTo(gx, gy); c.lineTo(gx + 2, gy - 3.5); c.stroke();
    }
    if (alt && type === "grass") {
      c.fillStyle = "rgba(250, 242, 185, 0.45)";
      c.beginPath(); c.arc(9, 18, 1.3, 0, Math.PI * 2); c.arc(-11, 16, 1.1, 0, Math.PI * 2); c.fill();
    }
    }
  } else if (type === "cobble") {
    c.fillStyle = "#8a7f70"; // mortar base
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    const stones = [
      [-14, 13, 11, 5.2, "#c2b6a4"], [0, 8, 12, 5.2, "#b8ab98"], [14, 14, 11, 5.0, "#c5b9a6"],
      [-8, 20, 12, 5.2, "#b4a794"], [8, 21, 11, 5.0, "#bfb3a0"], [0, 15, 12, 5.2, "#c8bca9"]
    ];
    for (const [sx, sy, sw, sh, sc] of stones) {
      c.fillStyle = alt ? shade(sc, -5) : sc;
      c.beginPath(); c.roundRect(sx - sw * 0.5, sy - sh * 0.5, sw, sh, 2.5); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 0.6; c.stroke();
    }
  } else if (type === "sidewalk" || type === "park_path") {
    const base = type === "park_path" ? (alt ? "#e9ddc7" : "#e1d4bc") : (alt ? "#e5d8c2" : "#ddd0b8");
    const grad = c.createLinearGradient(0, 0, 0, TILE_H);
    grad.addColorStop(0, shade(base, 6)); grad.addColorStop(1, shade(base, -6));
    c.fillStyle = grad;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // Subtle sandstone mineral speckles & bevel
    c.fillStyle = "rgba(125, 102, 74, 0.14)";
    for (const [px, py] of [[-10,14],[8,11],[4,22],[-6,20],[15,16]]) {
      c.fillRect(px, py, 1.5, 1);
    }
  } else if (type === "oak_wood" || type === "herringbone") {
    const wTex = getFloorTexture("wood");
    if (wTex) {
      const sx = alt ? 88 : 12, sy = alt ? 72 : 12;
      c.drawImage(wTex, sx, sy, 148, 110, -hw, 0, TILE_W, TILE_H);
      c.fillStyle = type === "herringbone" ? "rgba(120, 68, 28, 0.10)" : (alt ? "rgba(255, 232, 182, 0.08)" : "rgba(0,0,0,0.03)");
      c.fillRect(-hw, 0, TILE_W, TILE_H);
    } else {
    const base = type === "oak_wood" ? (alt ? "#cfa06c" : "#c69661") : (alt ? "#c4915b" : "#b98650");
    c.fillStyle = base;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // 4 wood planks with grain streaks & seams
    for (let i = -3; i <= 3; i++) {
      c.strokeStyle = "rgba(88, 52, 22, 0.22)";
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(-hw + i * 10, 0); c.lineTo(hw + i * 10, TILE_H);
      c.stroke();
      c.strokeStyle = "rgba(255, 232, 198, 0.16)";
      c.beginPath();
      c.moveTo(-hw + i * 10 + 1.5, 0); c.lineTo(hw + i * 10 + 1.5, TILE_H);
      c.stroke();
    }
    // Cross plank seam
    c.strokeStyle = "rgba(80, 46, 18, 0.24)";
    c.beginPath(); c.moveTo(-8, 8); c.lineTo(12, 18); c.stroke();
    }
  } else if (type === "zellige_bath") {
    const zTex = getFloorTexture("zellige");
    if (zTex) {
      const sx = alt ? 64 : 10, sy = alt ? 64 : 10;
      c.drawImage(zTex, sx, sy, 160, 120, -hw, 0, TILE_W, TILE_H);
    } else {
    c.fillStyle = alt ? "#edf5f2" : "#8ac8bc";
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // Moroccan/Iznik geometric ceramic star & diamond tilework
    c.fillStyle = alt ? "#2a8478" : "#f4f8f6";
    c.beginPath();
    c.moveTo(0, hh - 6.5); c.lineTo(12, hh); c.lineTo(0, hh + 6.5); c.lineTo(-12, hh);
    c.closePath(); c.fill();
    c.fillStyle = alt ? "#e5c271" : "#1f6b5e";
    c.beginPath();
    c.moveTo(0, hh - 2.6); c.lineTo(5, hh); c.lineTo(0, hh + 2.6); c.lineTo(-5, hh);
    c.closePath(); c.fill();
    }
  } else if (type === "kitchen_tile") {
    const base = alt ? "#f0dfc8" : "#c77454";
    const grad = c.createLinearGradient(-hw, 0, hw, TILE_H);
    grad.addColorStop(0, shade(base, 10)); grad.addColorStop(1, shade(base, -10));
    c.fillStyle = grad;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // Inner glaze highlight bevel
    c.strokeStyle = "rgba(255,255,255,0.22)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(0, 3); c.lineTo(hw - 6, hh); c.lineTo(0, TILE_H - 3); c.lineTo(-hw + 6, hh);
    c.closePath(); c.stroke();
  } else if (type === "marble") {
    const grad = c.createLinearGradient(-hw, 0, hw, TILE_H);
    grad.addColorStop(0, alt ? "#f7faf8" : "#edf3f0");
    grad.addColorStop(1, alt ? "#e4ece8" : "#dce6e1");
    c.fillStyle = grad;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // Delicate translucent jade-grey marble veining
    c.strokeStyle = "rgba(110, 145, 138, 0.22)";
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-18, 13); c.quadraticCurveTo(-4, 10, 6, 17); c.quadraticCurveTo(14, 21, 22, 15);
    c.stroke();
    c.strokeStyle = "rgba(255, 255, 255, 0.55)";
    c.beginPath(); c.moveTo(-12, 19); c.quadraticCurveTo(0, 15, 14, 22); c.stroke();
  } else if (type === "mosque_carpet") {
    const grad = c.createLinearGradient(0, 0, 0, TILE_H);
    grad.addColorStop(0, alt ? "#1d735b" : "#196751");
    grad.addColorStop(1, alt ? "#155a47" : "#12503f");
    c.fillStyle = grad;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    // Subtle plush carpet weave dots
    c.fillStyle = "rgba(255,255,255,0.05)";
    for (let x = -20; x <= 20; x += 6) c.fillRect(x, 12 + ((x * 3) % 7), 1.5, 1.5);
    // Golden saff prayer-row line + geometric arch motif (ZERO Arabic text)
    c.strokeStyle = "rgba(226, 194, 114, 0.52)";
    c.lineWidth = 1.25;
    c.beginPath();
    c.moveTo(-hw * 0.86, hh * 1.14); c.lineTo(hw * 0.14, hh * 0.14);
    c.stroke();
    c.strokeStyle = "rgba(226, 194, 114, 0.26)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-4, 18); c.lineTo(4, 14); c.lineTo(10, 17);
    c.stroke();
  } else {
    // travertine / building_pad
    const base = type === "building_pad" ? "#cbbda6" : (alt ? "#f1e8d6" : "#e8dec9");
    c.fillStyle = base;
    c.fillRect(-hw, 0, TILE_W, TILE_H);
    c.strokeStyle = "rgba(180, 152, 108, 0.18)";
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(0, 5); c.lineTo(hw - 10, hh); c.lineTo(0, TILE_H - 5); c.lineTo(-hw + 10, hh);
    c.closePath(); c.stroke();
  }

  c.restore();

  // Crisp subtle tile seam
  traceDiamond();
  c.strokeStyle = type === "mosque_carpet" ? "rgba(226,194,114,0.14)" : (type === "grass" || type === "border_grass" ? "rgba(40,68,35,0.06)" : "rgba(55,42,28,0.12)");
  c.lineWidth = 0.65;
  c.stroke();

  tileCache.set(key, oc);
  return oc;
}

// Draw an isometric 3D box with subtle top highlight rim & directional drop shadow
function drawIsoBox(ctx, col, row, w, h, zH, topCol, leftCol, rightCol, strokeCol = "rgba(25,20,15,0.18)") {
  const pN = isoToScreen(col, row);
  const pE = isoToScreen(col + w, row);
  const pS = isoToScreen(col + w, row + h);
  const pW = isoToScreen(col, row + h);

  // Left (SW-facing) face with vertical gradient
  const lGrad = ctx.createLinearGradient(pW.x, pW.y - zH, pS.x, pS.y);
  lGrad.addColorStop(0, shade(leftCol, 6));
  lGrad.addColorStop(1, shade(leftCol, -10));
  ctx.fillStyle = lGrad;
  ctx.beginPath();
  ctx.moveTo(pW.x, pW.y); ctx.lineTo(pS.x, pS.y); ctx.lineTo(pS.x, pS.y - zH); ctx.lineTo(pW.x, pW.y - zH);
  ctx.closePath(); ctx.fill();
  if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.75; ctx.stroke(); }

  // Right (SE-facing) face
  const rGrad = ctx.createLinearGradient(pS.x, pS.y - zH, pE.x, pE.y);
  rGrad.addColorStop(0, shade(rightCol, 8));
  rGrad.addColorStop(1, shade(rightCol, -8));
  ctx.fillStyle = rGrad;
  ctx.beginPath();
  ctx.moveTo(pS.x, pS.y); ctx.lineTo(pE.x, pE.y); ctx.lineTo(pE.x, pE.y - zH); ctx.lineTo(pS.x, pS.y - zH);
  ctx.closePath(); ctx.fill();
  if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.75; ctx.stroke(); }

  // Top face
  const tGrad = ctx.createLinearGradient(pN.x, pN.y - zH, pS.x, pS.y - zH);
  tGrad.addColorStop(0, shade(topCol, 10));
  tGrad.addColorStop(1, shade(topCol, -6));
  ctx.fillStyle = tGrad;
  ctx.beginPath();
  ctx.moveTo(pN.x, pN.y - zH); ctx.lineTo(pE.x, pE.y - zH); ctx.lineTo(pS.x, pS.y - zH); ctx.lineTo(pW.x, pW.y - zH);
  ctx.closePath(); ctx.fill();
  if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 0.75; ctx.stroke(); }

  // Subtle top rim highlight along front edges
  ctx.strokeStyle = "rgba(255, 250, 238, 0.28)";
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(pW.x, pW.y - zH); ctx.lineTo(pS.x, pS.y - zH); ctx.lineTo(pE.x, pE.y - zH);
  ctx.stroke();
}

function drawCastShadow(ctx, col, row, w, h, prayer, heightScale = 1) {
  const pS = isoToScreen(col + w * 0.5, row + h * 0.5);
  ctx.save();
  ctx.fillStyle = "rgba(12, 22, 18, " + (prayer.shadowAlpha * 0.85) + ")";
  ctx.beginPath();
  ctx.ellipse(
    pS.x + prayer.shadowX * 0.45 * heightScale,
    pS.y + prayer.shadowY * 0.35 * heightScale,
    (w + h) * 10 + Math.abs(prayer.shadowX) * 0.25,
    (w + h) * 5.2,
    0, 0, Math.PI * 2
  );
  ctx.fill();
  ctx.restore();
}

// Sims-style cutaway interior walls with zellige band, framed geometric art, curtained windows & sunbeam shafts!
function drawInteriorWalls(ctx, map, prayer) {
  if (paintedWallsReady()) { drawPaintedInteriorWalls(ctx, map, prayer); return; }
  drawInteriorWallsLegacy(ctx, map, prayer);
}

function drawInteriorWallsLegacy(ctx, map, prayer) {
  const cols = map.cols, rows = map.rows;
  const WALL_H = 62;
  const wallBase = map.wallColor || "#f3ebdd";
  const trim = map.trimColor || "#7e5633";

  const nwCorner = isoToScreen(1, 1);
  const swCorner = isoToScreen(1, rows);
  const neCorner = isoToScreen(cols, 1);
  const seCorner = isoToScreen(cols, rows);

  // NW Back-left wall (plaster gradient)
  const wL = ctx.createLinearGradient(nwCorner.x, nwCorner.y - WALL_H, swCorner.x, swCorner.y);
  wL.addColorStop(0, shade(wallBase, -6));
  wL.addColorStop(1, shade(wallBase, -18));
  ctx.fillStyle = wL;
  ctx.beginPath();
  ctx.moveTo(nwCorner.x, nwCorner.y); ctx.lineTo(swCorner.x, swCorner.y);
  ctx.lineTo(swCorner.x, swCorner.y - WALL_H); ctx.lineTo(nwCorner.x, nwCorner.y - WALL_H);
  ctx.closePath(); ctx.fill();

  // NE Back-right wall
  const wR = ctx.createLinearGradient(nwCorner.x, nwCorner.y - WALL_H, neCorner.x, neCorner.y);
  wR.addColorStop(0, shade(wallBase, 4));
  wR.addColorStop(1, shade(wallBase, -8));
  ctx.fillStyle = wR;
  ctx.beginPath();
  ctx.moveTo(nwCorner.x, nwCorner.y); ctx.lineTo(neCorner.x, neCorner.y);
  ctx.lineTo(neCorner.x, neCorner.y - WALL_H); ctx.lineTo(nwCorner.x, nwCorner.y - WALL_H);
  ctx.closePath(); ctx.fill();

  // Soft AO shadow right along floor-wall seam
  ctx.strokeStyle = "rgba(25, 20, 15, 0.22)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(swCorner.x, swCorner.y - 1); ctx.lineTo(nwCorner.x, nwCorner.y - 1); ctx.lineTo(neCorner.x, neCorner.y - 1);
  ctx.stroke();

  // Decorative Iznik/Zellige ceramic dado tile band along back walls (ZERO text!)
  const bandCol = map.id === "mosque" ? "rgba(28, 126, 108, 0.28)" : (map.id === "cafe" ? "rgba(178, 93, 66, 0.24)" : "rgba(42, 118, 104, 0.20)");
  ctx.strokeStyle = bandCol;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(swCorner.x, swCorner.y - 16); ctx.lineTo(nwCorner.x, nwCorner.y - 16); ctx.lineTo(neCorner.x, neCorner.y - 16);
  ctx.stroke();

  // Crown & baseboard wooden/stone trim
  ctx.strokeStyle = trim; ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(swCorner.x, swCorner.y - WALL_H); ctx.lineTo(nwCorner.x, nwCorner.y - WALL_H); ctx.lineTo(neCorner.x, neCorner.y - WALL_H);
  ctx.stroke();
  ctx.strokeStyle = shade(trim, 16); ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(swCorner.x, swCorner.y - 2); ctx.lineTo(nwCorner.x, nwCorner.y - 2); ctx.lineTo(neCorner.x, neCorner.y - 2);
  ctx.stroke();

  // Framed geometric Islamic star wall art on NW wall (ZERO faces, ZERO Arabic text)
  const artRows = rows >= 10 ? [3.2, 7.6] : [4.5];
  for (const ar of artRows) {
    const ap = isoToScreen(1, ar);
    ctx.save();
    ctx.translate(ap.x, ap.y - 35);
    ctx.fillStyle = "#5c3f24";
    ctx.beginPath();
    ctx.moveTo(-11, 2); ctx.lineTo(11, -9); ctx.lineTo(11, -26); ctx.lineTo(-11, -15);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1f6f58";
    ctx.beginPath();
    ctx.moveTo(-8.5, 0); ctx.lineTo(8.5, -8.5); ctx.lineTo(8.5, -22.5); ctx.lineTo(-8.5, -14);
    ctx.closePath(); ctx.fill();
    // Pure geometric diamond star
    ctx.strokeStyle = "#e0ba66"; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -17); ctx.lineTo(5, -11); ctx.lineTo(0, -6); ctx.lineTo(-5, -11); ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Arched curtained windows along NE wall + diagonal sunbeam shafts!
  const winCols = cols >= 10 ? [3, 6.5, 9] : [2.5, 6];
  for (const wc of winCols) {
    const wp = isoToScreen(wc, 1);
    ctx.save();
    ctx.translate(wp.x, wp.y - 33);
    const wg = ctx.createLinearGradient(0, -15, 0, 12);
    wg.addColorStop(0, prayer.skyTop); wg.addColorStop(1, prayer.skyBot);
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-11, 9); ctx.lineTo(-11, -6);
    ctx.quadraticCurveTo(0, -20, 11, -1); ctx.lineTo(11, 14);
    ctx.closePath(); ctx.fill();
    // Glass diagonal sheen reflection
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(-1, -10); ctx.lineTo(5, 8); ctx.lineTo(-1, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 2.2; ctx.stroke();
    // Lattice mullions
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 11); ctx.moveTo(-11, 1); ctx.lineTo(11, 6); ctx.stroke();
    ctx.restore();

    // Warm golden-hour sunbeam shaft + soft floating storybook light motes!
    if (prayer.shaftAlpha > 0.02) {
      ctx.save();
      const sGrad = ctx.createLinearGradient(wp.x, wp.y - 24, wp.x - 48, wp.y + 58);
      sGrad.addColorStop(0, "rgba(255, 232, 168, " + Math.min(0.32, prayer.shaftAlpha * 1.45) + ")");
      sGrad.addColorStop(0.55, "rgba(255, 224, 150, " + (prayer.shaftAlpha * 0.55) + ")");
      sGrad.addColorStop(1, "rgba(255, 232, 175, 0)");
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.moveTo(wp.x - 10, wp.y - 24); ctx.lineTo(wp.x + 10, wp.y - 19);
      ctx.lineTo(wp.x - 24, wp.y + 54); ctx.lineTo(wp.x - 56, wp.y + 42);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  // Low Sims cutaway front plinths (SE and SW edges)
  const PLINTH = 9;
  ctx.fillStyle = shade(trim, -6);
  ctx.beginPath();
  ctx.moveTo(swCorner.x, swCorner.y); ctx.lineTo(seCorner.x, seCorner.y);
  ctx.lineTo(seCorner.x, seCorner.y + PLINTH); ctx.lineTo(swCorner.x, swCorner.y + PLINTH);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(trim, -22);
  ctx.beginPath();
  ctx.moveTo(seCorner.x, seCorner.y); ctx.lineTo(neCorner.x, neCorner.y);
  ctx.lineTo(neCorner.x, neCorner.y + PLINTH); ctx.lineTo(seCorner.x, seCorner.y + PLINTH);
  ctx.closePath(); ctx.fill();

  // Interior room cutaway dividers (mid-height, Sims style)
  if (map.dividers) {
    for (const d of map.dividers) {
      if (d.type === "col") {
        const p1 = isoToScreen(d.at, d.from);
        const p2 = isoToScreen(d.at, d.to);
        const dh = 26;
        ctx.fillStyle = shade(wallBase, -16);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p2.x, p2.y - dh); ctx.lineTo(p1.x, p1.y - dh);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = trim; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y - dh); ctx.lineTo(p2.x, p2.y - dh); ctx.stroke();
      }
    }
  }
}

// Draw every furniture, architectural building, and lived-in prop with high craft & consistent scale
let activeRenderMap = null;
function drawIsoObject(ctx, obj, time, prayer, selected, labelText) {
  if (obj.wallLift && activeRenderMap && drawPaintedWallObject(ctx, obj, activeRenderMap)) return;
  const c = obj.col, r = obj.row, w = obj.w || 1, h = obj.h || 1;
  const center = isoToScreen(c + w * 0.5, r + h * 0.5);
  const baseCol = obj.color || "#1f6f58";
  const accent = obj.accent || "#d4af5f";
  const lanternGlow = prayer.lantern;

  ctx.save();

  if (selected) {
    const pN = isoToScreen(c, r), pE = isoToScreen(c + w, r), pS = isoToScreen(c + w, r + h), pW = isoToScreen(c, r + h);
    ctx.fillStyle = "rgba(240, 198, 92, 0.30)";
    ctx.strokeStyle = "#f0c65c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(pN.x, pN.y); ctx.lineTo(pE.x, pE.y); ctx.lineTo(pS.x, pS.y); ctx.lineTo(pW.x, pW.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }


  // ===== v7.2: 3D-RENDERED ISOMETRIC SPRITES (Blender Cycles PBR Atlases) =====
  if (isSpritesReady() && !obj.type.startsWith("door_")) {
    const dir = obj.dir || "se";
    const isAltDir = (dir === "sw" || dir === "nw");
    let spriteKey = obj.type;
    let defaultHex = null;
    if (obj.type === "bed") { spriteKey = (w > h || isAltDir) ? "bed_sw" : "bed_se"; defaultHex = "#1f6f58"; }
    else if (obj.type === "nightstand") { spriteKey = isAltDir ? "nightstand_sw" : "nightstand_se"; }
    else if (obj.type === "wardrobe") { spriteKey = isAltDir ? "wardrobe_sw" : "wardrobe_se"; }
    else if (obj.type === "bookshelf") { spriteKey = isAltDir ? "bookshelf_sw" : "bookshelf_se"; }
    else if (obj.type === "sofa") { spriteKey = (h > w || isAltDir) ? "sofa_sw" : "sofa_se"; defaultHex = "#28557c"; }
    else if (obj.type === "shop_shelf") { spriteKey = (w > h || isAltDir) ? "shop_shelf_sw" : "shop_shelf_se"; }
    else if (obj.type === "prayer_mat") { spriteKey = (w > h) ? "prayer_mat_se" : "prayer_mat_nw"; defaultHex = "#1f6f58"; }
    else if (obj.type === "kilim_rug") { spriteKey = (w >= 2) ? "kilim_rug_big" : "kilim_rug_sm"; defaultHex = (w >= 2) ? "#b25d42" : "#6a8e79"; }
    else if (obj.type === "bench") { spriteKey = (dir === "nw") ? "bench_nw" : "bench_se"; }
    else if (obj.type === "floor_cushion") { defaultHex = "#6d3b57"; }
    else if (obj.type === "iznik_vase") { defaultHex = "#28557c"; }

    const lift = obj.hanging ? 96 : (obj.wallLift || 0);
    let drawScale = obj.sprScale || 1;
    let dxObj = 0, dyObj = 0;
    const ent = getWorldSpriteEntry(spriteKey);
    const flat = obj.type === "kilim_rug" || obj.type === "prayer_mat";
    if (ent && !obj.type.startsWith("bldg_") && !obj.hanging && activeRenderMap) {
      const m = ent.m;
      const footW = (w + h) * TILE_W * 0.5;
      // Keep painted cutouts inside their logical tile footprints.
      if (flat) {
        drawScale = Math.min(1.35, (footW * 0.86) / m.dw);
      } else if (activeRenderMap.indoor) {
        const maxW = obj.type === "shop_shelf" ? footW - 14 : footW + 12;
        if (m.dw * drawScale > maxW) drawScale = maxW / m.dw;
      }
      if (activeRenderMap.indoor || flat) {
        dxObj = m.ax * drawScale - m.dw * drawScale * 0.5;
        if (flat) {
          dyObj = m.ay * drawScale - m.dh * drawScale * 0.5;
        } else {
          // Bottom of the sprite meets the front corner of its footprint.
          const front = (w + h) * TILE_H * 0.25;
          dyObj = m.ay * drawScale - m.dh * drawScale + front - 2;
        }
      }
    }
    // Mirror single-orientation furniture placed against the left-hand wall.
    const flip = !!obj.flip;
    if (flip) {
      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.scale(-1, 1);
      ctx.translate(-center.x, -center.y);
    }
    const drawn = drawWorldSprite(ctx, spriteKey, center.x + dxObj, center.y + dyObj - lift, {
      tintHex: obj.recolorable ? obj.color : null,
      defaultHex,
      scale: drawScale
    });
    if (flip) ctx.restore();
    if (drawn) {
      // Warm evening/night lantern glow halo
      if ((obj.type === "floor_lantern" || obj.type === "street_lamp") && lanternGlow > 0.22) {
        const gy = obj.type === "street_lamp" ? center.y - 84 : center.y - 26;
        const grad = ctx.createRadialGradient(center.x, gy, 3, center.x, gy, obj.type === "street_lamp" ? 44 : 34);
        grad.addColorStop(0, "rgba(255, 224, 138, " + (lanternGlow * 0.42).toFixed(2) + ")");
        grad.addColorStop(1, "rgba(255, 210, 110, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(center.x, gy, obj.type === "street_lamp" ? 44 : 34, 0, Math.PI * 2); ctx.fill();
      }
      // Outdoor building floating nameplate pill
      if (labelText && obj.type.startsWith("bldg_")) {
        const signY = obj.type === "bldg_mosque" ? center.y - 178 : center.y - 148;
        ctx.font = "700 11px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        const tw = ctx.measureText(labelText).width + 18;
        ctx.fillStyle = "rgba(13, 35, 30, 0.86)";
        ctx.strokeStyle = "rgba(217, 180, 98, 0.72)";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(center.x - tw * 0.5, signY - 12, tw, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f7e3b0";
        ctx.fillText(labelText, center.x, signY + 3);
      }
      ctx.restore();
      return;
    }
  }

  switch (obj.type) {
    // ===== OUTDOOR ARCHITECTURAL BUILDINGS =====
    case "bldg_home":
    case "bldg_cafe":
    case "bldg_shop":
    case "bldg_mosque": {
      const bH = obj.type === "bldg_mosque" ? 88 : 76;
      const palettes = {
        bldg_home:   { top: "#c7744f", left: "#e8dac3", right: "#f3e8d4", roof: "#b25a3a" },
        bldg_cafe:   { top: "#9a5d3d", left: "#e7d3b7", right: "#f3e3cb", roof: "#84482c" },
        bldg_shop:   { top: "#276654", left: "#dfece5", right: "#eef6f1", roof: "#1b5444" },
        bldg_mosque: { top: "#e5ece8", left: "#e3eae6", right: "#f5f9f6", roof: "#277b6c" }
      };
      const pal = palettes[obj.type];
      drawCastShadow(ctx, c, r, w, h, prayer, 1.4);
      drawIsoBox(ctx, c, r, w, h, bH, pal.top, pal.left, pal.right, "rgba(40,30,20,0.25)");

      // Subtle horizontal masonry/plaster courses on facade
      ctx.strokeStyle = "rgba(85, 65, 45, 0.10)";
      ctx.lineWidth = 0.8;
      for (let ly = 16; ly < bH - 8; ly += 14) {
        const l1 = isoToScreen(c, r + h), l2 = isoToScreen(c + w, r + h);
        ctx.beginPath(); ctx.moveTo(l1.x, l1.y - ly); ctx.lineTo(l2.x, l2.y - ly); ctx.stroke();
      }

      // Roof parapet + scalloped roof tiles
      drawIsoBox(ctx, c + 0.12, r + 0.12, w - 0.24, h - 0.24, bH + 5, pal.roof, shade(pal.roof, -16), shade(pal.roof, -6), null);
      if (obj.type !== "bldg_mosque") {
        ctx.strokeStyle = "rgba(255,235,205,0.22)";
        ctx.lineWidth = 1;
        for (let t = 0.6; t < w - 0.4; t += 0.7) {
          const r1 = isoToScreen(c + t, r + 0.2), r2 = isoToScreen(c + t, r + h - 0.2);
          ctx.beginPath(); ctx.moveTo(r1.x, r1.y - bH - 5); ctx.lineTo(r2.x, r2.y - bH - 5); ctx.stroke();
        }
      }

      // Mosque ribbed turquoise dome + architectural crescent finial (ZERO Kaaba, ZERO text)
      if (obj.type === "bldg_mosque") {
        const dc = isoToScreen(c + w * 0.5, r + h * 0.5);
        const dg = ctx.createRadialGradient(dc.x - 10, dc.y - bH - 22, 4, dc.x, dc.y - bH - 8, 36);
        dg.addColorStop(0, "#59baa6"); dg.addColorStop(0.65, "#237868"); dg.addColorStop(1, "#165045");
        ctx.fillStyle = dg;
        ctx.beginPath(); ctx.arc(dc.x, dc.y - bH - 4, 29, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
        // Dome vertical ribs
        ctx.strokeStyle = "rgba(255,255,255,0.20)"; ctx.lineWidth = 0.9;
        for (const rx of [-14, -6, 6, 14]) {
          ctx.beginPath(); ctx.moveTo(dc.x, dc.y - bH - 33); ctx.quadraticCurveTo(dc.x + rx, dc.y - bH - 18, dc.x + rx * 1.4, dc.y - bH - 4); ctx.stroke();
        }
        ctx.strokeStyle = "#e0ba66"; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.moveTo(dc.x, dc.y - bH - 33); ctx.lineTo(dc.x, dc.y - bH - 45); ctx.stroke();
        ctx.beginPath(); ctx.arc(dc.x, dc.y - bH - 49, 4.6, 0.3, Math.PI * 1.7); ctx.stroke();
      }

      // Striped Awnings with scalloped fringe on Café & Shop
      if (obj.type === "bldg_cafe" || obj.type === "bldg_shop") {
        const stripeA = obj.type === "bldg_cafe" ? "#b8563a" : "#1f6f58";
        const stripeB = "#f6edd9";
        for (let i = 0; i < 6; i++) {
          const a1 = isoToScreen(c + 0.35 + i * 0.72, r + h);
          const a2 = isoToScreen(c + 0.35 + (i + 1) * 0.72, r + h);
          ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
          ctx.beginPath();
          ctx.moveTo(a1.x, a1.y - 36); ctx.lineTo(a2.x, a2.y - 36);
          ctx.lineTo(a2.x + 13, a2.y - 21); ctx.lineTo(a1.x + 13, a1.y - 21);
          ctx.closePath(); ctx.fill();
        }
      }

      // Carved arched front doorway + warm brass sconce
      const doorP = isoToScreen(c + w * 0.5, r + h);
      ctx.fillStyle = obj.type === "bldg_mosque" ? "#195a4c" : "#5c3b22";
      ctx.beginPath();
      ctx.moveTo(doorP.x - 14, doorP.y - 2); ctx.lineTo(doorP.x - 14, doorP.y - 28);
      ctx.quadraticCurveTo(doorP.x, doorP.y - 40, doorP.x + 14, doorP.y - 22); ctx.lineTo(doorP.x + 14, doorP.y + 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e0ba66"; ctx.lineWidth = 1.8; ctx.stroke();

      // Arched windows with glass reflection & flower window box
      for (const wo of [-1.45, 1.45]) {
        const wp = isoToScreen(c + w * 0.5 + wo, r + h);
        ctx.fillStyle = lanternGlow > 0.45 ? "#ffd98c" : "#77a8bf";
        ctx.beginPath(); ctx.roundRect(wp.x - 7.5, wp.y - 54, 15, 17, [7.5, 7.5, 1.5, 1.5]); ctx.fill();
        // Glass reflection diagonal
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.beginPath(); ctx.moveTo(wp.x - 5, wp.y - 51); ctx.lineTo(wp.x, wp.y - 52); ctx.lineTo(wp.x + 4, wp.y - 39); ctx.lineTo(wp.x - 1, wp.y - 39); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#69482c"; ctx.lineWidth = 1.4; ctx.stroke();
        // Tiny flower window box on Home
        if (obj.type === "bldg_home") {
          ctx.fillStyle = "#8a5c36"; ctx.fillRect(wp.x - 8, wp.y - 37, 16, 4);
          ctx.fillStyle = "#5b8e55"; ctx.beginPath(); ctx.arc(wp.x - 4, wp.y - 38, 2.5, 0, Math.PI * 2); ctx.arc(wp.x + 3, wp.y - 38, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e88894"; ctx.beginPath(); ctx.arc(wp.x, wp.y - 39, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Floating architectural sign pill
      if (labelText) {
        const lp = isoToScreen(c + w * 0.5, r + h);
        ctx.font = "700 11px system-ui, -apple-system, sans-serif";
        const tw = ctx.measureText(labelText).width + 18;
        ctx.fillStyle = "rgba(14, 32, 28, 0.88)";
        ctx.beginPath(); ctx.roundRect(lp.x - tw * 0.5, lp.y - bH - 22, tw, 21, 10); ctx.fill();
        ctx.strokeStyle = "rgba(224, 186, 102, 0.78)"; ctx.lineWidth = 1.1; ctx.stroke();
        ctx.fillStyle = "#faf2df"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(labelText, lp.x, lp.y - bH - 11.5);
      }
      break;
    }

    // ===== PHYSICAL DOOR THRESHOLDS =====
    case "door_home": case "door_cafe": case "door_shop": case "door_mosque": case "door_out": {
      const pN = isoToScreen(c + 0.12, r + 0.12), pE = isoToScreen(c + w - 0.12, r + 0.12);
      const pS = isoToScreen(c + w - 0.12, r + h - 0.12), pW = isoToScreen(c + 0.12, r + h - 0.12);
      const pulse = 0.28 + Math.sin(time * 3.0) * 0.12;
      ctx.fillStyle = obj.type === "door_out" ? "rgba(224, 186, 102, " + pulse + ")" : "rgba(46, 178, 128, " + pulse + ")";
      ctx.beginPath(); ctx.moveTo(pN.x, pN.y); ctx.lineTo(pE.x, pE.y); ctx.lineTo(pS.x, pS.y); ctx.lineTo(pW.x, pW.y); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = obj.type === "door_out" ? "#e0ba66" : "#2eb280"; ctx.lineWidth = 1.5; ctx.stroke();
      const bob = Math.sin(time * 3.5) * 2.5;
      ctx.fillStyle = "#fff8e7"; ctx.beginPath(); ctx.arc(center.x, center.y - 8 + bob, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = obj.type === "door_out" ? "#9c6c25" : "#16694c";
      ctx.font = "bold 9px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(obj.type === "door_out" ? "↓" : "↑", center.x, center.y - 8 + bob);
      break;
    }

    // ===== BED (With carved headboard, puffy pillows & quilted blanket folds) =====
    case "bed": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.5);
      drawIsoBox(ctx, c + 0.08, r + 0.08, w - 0.16, h - 0.16, 12, "#e8dcc8", "#8b5e38", "#734b2a");
      drawIsoBox(ctx, c + 0.08, r + 0.08, w - 0.16, 0.25, 30, "#9d6c42", "#7a502c", "#664022");
      drawIsoBox(ctx, c + 0.12, r + 0.85, w - 0.24, h - 0.98, 16, baseCol, shade(baseCol, -18), shade(baseCol, -10));
      // Quilt stitching lines
      const q1 = isoToScreen(c + 0.3, r + 1.5), q2 = isoToScreen(c + w - 0.3, r + 1.5);
      ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(q1.x, q1.y - 16); ctx.lineTo(q2.x, q2.y - 16); ctx.stroke();
      drawIsoBox(ctx, c + 0.12, r + 0.82, w - 0.24, 0.28, 17, accent, shade(accent, -16), shade(accent, -8), null);
      for (const px of [0.65, 1.35]) {
        const pp = isoToScreen(c + px, r + 0.55);
        ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.beginPath(); ctx.ellipse(pp.x, pp.y - 12.5, 10.5, 6, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fcf7ee"; ctx.beginPath(); ctx.ellipse(pp.x, pp.y - 14.5, 10, 5.8, -0.3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    // ===== NIGHTSTAND & WARM BEDSIDE LAMP =====
    case "nightstand": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.4);
      drawIsoBox(ctx, c + 0.18, r + 0.18, 0.64, 0.64, 18, "#a87648", "#805530", "#6c4625");
      // Warm bedside lamp
      ctx.fillStyle = "#c99f44"; ctx.fillRect(center.x - 1.5, center.y - 26, 3, 8);
      ctx.fillStyle = "#f9e8c0";
      ctx.beginPath(); ctx.moveTo(center.x - 7, center.y - 25); ctx.lineTo(center.x + 7, center.y - 25); ctx.lineTo(center.x + 4.5, center.y - 34); ctx.lineTo(center.x - 4.5, center.y - 34); ctx.closePath(); ctx.fill();
      const rg = ctx.createRadialGradient(center.x, center.y - 29, 2, center.x, center.y - 29, 32 * (0.4 + lanternGlow * 0.7));
      rg.addColorStop(0, "rgba(255, 224, 145, " + (0.25 + lanternGlow * 0.35) + ")");
      rg.addColorStop(1, "rgba(255, 200, 100, 0)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(center.x, center.y - 29, 32, 0, Math.PI * 2); ctx.fill();
      break;
    }

    // ===== COFFEE TABLE WITH BRASS TEA TRAY =====
    case "coffee_table": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.35);
      drawIsoBox(ctx, c + 0.15, r + 0.15, 0.7, 0.7, 11, "#9c6c42", "#754e2c", "#623f22");
      ctx.fillStyle = "#d9b462";
      ctx.beginPath(); ctx.ellipse(center.x, center.y - 12, 9, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f4e6c8";
      ctx.beginPath(); ctx.arc(center.x - 3, center.y - 15, 2.5, 0, Math.PI * 2); ctx.arc(center.x + 3.5, center.y - 14, 2, 0, Math.PI * 2); ctx.fill();
      break;
    }

    // ===== PRAYER MAT & KILIM RUG (Woven geometric border + tassels, ZERO text) =====
    case "prayer_mat":
    case "kilim_rug": {
      const pad = obj.type === "prayer_mat" ? 0.10 : 0.05;
      const pN = isoToScreen(c + pad, r + pad), pE = isoToScreen(c + w - pad, r + pad);
      const pS = isoToScreen(c + w - pad, r + h - pad), pW = isoToScreen(c + pad, r + h - pad);
      ctx.fillStyle = baseCol;
      ctx.beginPath(); ctx.moveTo(pN.x, pN.y); ctx.lineTo(pE.x, pE.y); ctx.lineTo(pS.x, pS.y); ctx.lineTo(pW.x, pW.y); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 2.2; ctx.stroke();
      const iN = isoToScreen(c + pad + 0.16, r + pad + 0.16), iE = isoToScreen(c + w - pad - 0.16, r + pad + 0.16);
      const iS = isoToScreen(c + w - pad - 0.16, r + h - pad - 0.16), iW = isoToScreen(c + pad + 0.16, r + h - pad - 0.16);
      ctx.strokeStyle = "rgba(248, 228, 174, 0.72)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(iN.x, iN.y); ctx.lineTo(iE.x, iE.y); ctx.lineTo(iS.x, iS.y); ctx.lineTo(iW.x, iW.y); ctx.closePath(); ctx.stroke();
      if (obj.type === "kilim_rug") {
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(center.x, center.y - 8); ctx.lineTo(center.x + 16, center.y); ctx.lineTo(center.x, center.y + 8); ctx.lineTo(center.x - 16, center.y); ctx.closePath(); ctx.fill();
      }
      break;
    }

    // ===== WUDU SINK =====
    case "wudu_sink": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.5);
      drawIsoBox(ctx, c + 0.12, r + 0.12, 0.76, 0.76, 22, "#f4f7f5", "#c4dad3", "#adc9c0");
      ctx.fillStyle = "#76c4d2";
      ctx.beginPath(); ctx.ellipse(center.x, center.y - 22, 10.5, 5.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d4a644"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(center.x - 4, center.y - 24); ctx.quadraticCurveTo(center.x - 4, center.y - 33, center.x + 2.5, center.y - 28); ctx.stroke();
      ctx.fillStyle = "#cde6f0"; ctx.strokeStyle = "#c4983e"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(center.x - 9.5, center.y - 53, 19, 19, [9.5, 9.5, 2, 2]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath(); ctx.moveTo(center.x - 5, center.y - 50); ctx.lineTo(center.x, center.y - 51); ctx.lineTo(center.x + 4, center.y - 36); ctx.lineTo(center.x - 1, center.y - 36); ctx.closePath(); ctx.fill();
      break;
    }

    // ===== WARDROBE & MIRROR =====
    case "wardrobe": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.85);
      drawIsoBox(ctx, c + 0.1, r + 0.1, 0.8, 0.8, 54, "#9d6e44", "#7e5430", "#684224");
      const mp = isoToScreen(c + 0.75, r + 0.55);
      ctx.fillStyle = "#d7edf5"; ctx.strokeStyle = "#e0ba66"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(mp.x - 6, mp.y - 6); ctx.lineTo(mp.x + 8, mp.y - 13); ctx.lineTo(mp.x + 8, mp.y - 47); ctx.lineTo(mp.x - 6, mp.y - 40); ctx.closePath();
      ctx.fill(); ctx.stroke();
      break;
    }

    // ===== SOFA (Puffy cushions & armrests) =====
    case "sofa": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.6);
      drawIsoBox(ctx, c + 0.08, r + 0.15, w - 0.16, h - 0.2, 14, baseCol, shade(baseCol, -18), shade(baseCol, -8));
      drawIsoBox(ctx, c + 0.08, r + 0.12, w - 0.16, 0.28, 29, shade(baseCol, 10), shade(baseCol, -14), shade(baseCol, -4));
      for (const kx of [0.5, w - 0.5]) {
        const kp = isoToScreen(c + kx, r + 0.55);
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.ellipse(kp.x, kp.y - 18, 6.2, 5.2, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.14)"; ctx.lineWidth = 0.8; ctx.stroke();
      }
      break;
    }

    // ===== STOVE, FRIDGE, DINING TABLE, BOOKSHELF =====
    case "stove": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.55);
      drawIsoBox(ctx, c + 0.08, r + 0.12, w - 0.16, 0.78, 26, "#eee6da", "#9c724b", "#825d3a");
      const b1 = isoToScreen(c + 0.6, r + 0.5), b2 = isoToScreen(c + 1.35, r + 0.5);
      ctx.fillStyle = "#333";
      ctx.beginPath(); ctx.ellipse(b1.x, b1.y - 26, 7, 3.8, 0, 0, Math.PI * 2); ctx.ellipse(b2.x, b2.y - 26, 7, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#cc733a"; ctx.beginPath(); ctx.ellipse(b1.x, b1.y - 31, 6.8, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      // Subtle animated cooking steam wisps
      ctx.strokeStyle = "rgba(255,255,255,0.42)"; ctx.lineWidth = 1.2;
      const sy = (time * 12) % 10;
      ctx.beginPath(); ctx.moveTo(b1.x - 2, b1.y - 36 - sy * 0.5); ctx.quadraticCurveTo(b1.x + 2, b1.y - 42 - sy * 0.5, b1.x - 1, b1.y - 47 - sy * 0.5); ctx.stroke();
      break;
    }

    case "fridge": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.8);
      drawIsoBox(ctx, c + 0.12, r + 0.12, 0.76, 0.76, 48, "#e8f4ef", "#c2dbd1", "#d8ebe3");
      const fp = isoToScreen(c + 0.5, r + 0.88);
      ctx.strokeStyle = "rgba(40,60,55,0.30)"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(fp.x - 10, fp.y - 32); ctx.lineTo(fp.x + 12, fp.y - 22); ctx.stroke();
      break;
    }

    case "dining_table": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.55);
      drawIsoBox(ctx, c + 0.2, r + 0.2, w - 0.4, h - 0.4, 22, "#ab7849", "#7d5430", "#6c4727");
      ctx.fillStyle = "#e0ba66"; ctx.beginPath(); ctx.arc(center.x - 6, center.y - 27, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f9f1e2"; ctx.beginPath(); ctx.ellipse(center.x + 8, center.y - 23, 7.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#6e3e24"; ctx.beginPath(); ctx.arc(center.x + 8, center.y - 24, 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case "bookshelf": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.8);
      drawIsoBox(ctx, c + 0.12, r + 0.12, 0.76, 0.72, 48, "#8e5e35", "#6e4625", "#5c391c");
      const bookCols = ["#1f6f58", "#9c3b46", "#2a567a", "#c99a3e", "#5b7d65", "#7a4468"];
      for (let shelf = 0; shelf < 3; shelf++) {
        for (let b = 0; b < 5; b++) {
          const bp = isoToScreen(c + 0.24 + b * 0.12, r + 0.85);
          ctx.fillStyle = bookCols[(shelf * 3 + b) % bookCols.length];
          ctx.fillRect(bp.x - 2, bp.y - 15 - shelf * 11, 3.8, 8.8);
        }
      }
      break;
    }

    // ===== SMALL POTTED PLANT (REALISTICALLY SMALL ~22px) =====
    case "small_plant": {
      ctx.fillStyle = "rgba(0,0,0,0.20)";
      ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#b86443";
      ctx.beginPath(); ctx.moveTo(center.x - 6, center.y - 10); ctx.lineTo(center.x + 6, center.y - 10); ctx.lineTo(center.x + 4.5, center.y); ctx.lineTo(center.x - 4.5, center.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c97452"; ctx.fillRect(center.x - 6.8, center.y - 11.5, 13.6, 2.5);
      // Leafy layered olive bush
      for (const [lx, ly, lr, lc] of [[-4,-15,5,"#426e44"],[4,-15,4.8,"#4b7a4c"],[0,-19,5.5,"#5d915c"],[-2,-21,3.5,"#78ad72"]]) {
        ctx.fillStyle = lc; ctx.beginPath(); ctx.arc(center.x + lx, center.y + ly, lr, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    // ===== VINTAGE BICYCLE & MARKET BASKETS (Outdoor lived-in charm!) =====
    case "bicycle": {
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#333"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(center.x - 9, center.y - 6, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(center.x + 9, center.y - 6, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#3a8f7c"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(center.x - 9, center.y - 6); ctx.lineTo(center.x, center.y - 14); ctx.lineTo(center.x + 9, center.y - 6); ctx.lineTo(center.x - 1, center.y - 6); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = "#8a5c36"; ctx.fillRect(center.x + 7, center.y - 19, 6, 5); // front wicker basket
      break;
    }

    case "market_baskets": {
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
      const bkts = [[-7, -5, "#e88b3a"], [6, -4, "#6e3e24"], [0, -10, "#91b04a"]];
      for (const [bx, by, fc] of bkts) {
        ctx.fillStyle = "#b88952";
        ctx.beginPath(); ctx.ellipse(center.x + bx, center.y + by, 6.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = fc;
        ctx.beginPath(); ctx.arc(center.x + bx - 2, center.y + by - 2.5, 2.2, 0, Math.PI * 2); ctx.arc(center.x + bx + 2, center.y + by - 2.2, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    // ===== PASTRY CASE & ATTAR DISPLAY =====
    case "pastry_case": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.5);
      drawIsoBox(ctx, c + 0.1, r + 0.12, 0.8, 0.76, 18, "#e6d8c0", "#7c4e2e", "#694024");
      drawIsoBox(ctx, c + 0.12, r + 0.14, 0.76, 0.72, 32, "rgba(215, 240, 248, 0.45)", "rgba(195, 230, 242, 0.35)", "rgba(225, 245, 252, 0.45)", "rgba(255,255,255,0.45)");
      // Golden baklava & croissants inside
      ctx.fillStyle = "#d99b43";
      ctx.fillRect(center.x - 8, center.y - 23, 6, 4); ctx.fillRect(center.x + 1, center.y - 22, 6, 4);
      break;
    }

    case "attar_display": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.45);
      drawIsoBox(ctx, c + 0.12, r + 0.12, 0.76, 0.76, 18, "#f0ebd9", "#1d6350", "#164f3f");
      for (const [ax, ac] of [[-6,"#e0ba66"], [-1,"#2d8c78"], [4,"#c4848c"], [8,"#28557c"]]) {
        ctx.fillStyle = ac; ctx.fillRect(center.x + ax, center.y - 26, 3.2, 6.5);
        ctx.fillStyle = "#fff"; ctx.fillRect(center.x + ax + 0.6, center.y - 28, 2, 2);
      }
      break;
    }

    case "minbar": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 0.75);
      drawIsoBox(ctx, c + 0.15, r + 0.15, 0.7, 0.7, 14, "#a67546", "#805530", "#6c4524");
      drawIsoBox(ctx, c + 0.15, r + 0.15, 0.7, 0.45, 26, "#a67546", "#805530", "#6c4524");
      drawIsoBox(ctx, c + 0.15, r + 0.15, 0.7, 0.25, 42, "#9a6b3e", "#764c28", "#623d1e");
      break;
    }

    case "iznik_vase": {
      ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = baseCol; ctx.beginPath(); ctx.ellipse(center.x, center.y - 9, 6.8, 9.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f2efe8"; ctx.fillRect(center.x - 3, center.y - 20, 6, 4);
      ctx.strokeStyle = "#f2efe8"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(center.x, center.y - 9, 4, 0, Math.PI * 2); ctx.stroke();
      break;
    }

    case "floor_cushion": {
      ctx.fillStyle = "rgba(0,0,0,0.20)"; ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 13.5, 6.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = baseCol; ctx.beginPath(); ctx.ellipse(center.x, center.y - 4.5, 13.5, 7.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(center.x, center.y - 5, 2.2, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case "decor_books": {
      drawIsoBox(ctx, c + 0.25, r + 0.25, 0.5, 0.5, 9, "#1f6f58", "#154f3e", "#195d4a");
      drawIsoBox(ctx, c + 0.28, r + 0.28, 0.44, 0.44, 14, "#9c3b46", "#7a2c35", "#8a323c");
      break;
    }

    case "floor_lantern":
    case "street_lamp": {
      const hTall = obj.type === "street_lamp" ? 64 : 36;
      ctx.fillStyle = "rgba(0,0,0,0.20)"; ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = obj.type === "street_lamp" ? "#2c3b38" : "#ba8e38";
      ctx.lineWidth = obj.type === "street_lamp" ? 3.2 : 2.3;
      ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.lineTo(center.x, center.y - hTall); ctx.stroke();
      ctx.fillStyle = "#ffe096"; ctx.strokeStyle = "#ba8e38"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(center.x - 5.5, center.y - hTall - 10, 11, 13, 3); ctx.fill(); ctx.stroke();
      const glowR = (obj.type === "street_lamp" ? 62 : 48) * (0.45 + lanternGlow * 0.9);
      const rg = ctx.createRadialGradient(center.x, center.y - hTall - 4, 2, center.x, center.y - hTall - 4, glowR);
      rg.addColorStop(0, "rgba(255, 224, 142, " + (0.30 + lanternGlow * 0.45) + ")");
      rg.addColorStop(1, "rgba(255, 200, 100, 0)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(center.x, center.y - hTall - 4, glowR, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case "bench": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.45);
      drawIsoBox(ctx, c + 0.12, r + 0.25, w - 0.24, 0.52, 12, "#a37244", "#6b4728", "#7d5432");
      drawIsoBox(ctx, c + 0.12, r + 0.22, w - 0.24, 0.14, 22, "#b07d4e", "#6b4728", "#7d5432");
      break;
    }

    case "fountain": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.5);
      drawIsoBox(ctx, c + 0.08, r + 0.08, w - 0.16, h - 0.16, 14, "#eff4f1", "#cbd6d1", "#dce5e1");
      const pN = isoToScreen(c + 0.22, r + 0.22), pE = isoToScreen(c + w - 0.22, r + 0.22);
      const pS = isoToScreen(c + w - 0.22, r + h - 0.22), pW = isoToScreen(c + 0.22, r + h - 0.22);
      ctx.fillStyle = "#4eb2c2";
      ctx.beginPath(); ctx.moveTo(pN.x, pN.y - 13); ctx.lineTo(pE.x, pE.y - 13); ctx.lineTo(pS.x, pS.y - 13); ctx.lineTo(pW.x, pW.y - 13); ctx.closePath(); ctx.fill();
      const rip = 6 + ((time * 10) % 14);
      ctx.strokeStyle = "rgba(255,255,255," + Math.max(0, 0.75 - rip / 24) + ")"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(center.x, center.y - 13, rip, rip * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#e8eeeb"; ctx.beginPath(); ctx.roundRect(center.x - 5, center.y - 31, 10, 19, 3); ctx.fill();
      ctx.strokeStyle = "rgba(225, 250, 255, 0.88)"; ctx.lineWidth = 1.6;
      const jet = Math.sin(time * 6) * 2;
      ctx.beginPath();
      ctx.moveTo(center.x, center.y - 31); ctx.quadraticCurveTo(center.x - 9, center.y - 42 + jet, center.x - 14, center.y - 16);
      ctx.moveTo(center.x, center.y - 31); ctx.quadraticCurveTo(center.x + 9, center.y - 42 - jet, center.x + 14, center.y - 16);
      ctx.stroke();
      break;
    }

    case "olive_tree": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 1.3);
      ctx.fillStyle = "#6e4e35";
      ctx.beginPath(); ctx.moveTo(center.x - 5, center.y + 1); ctx.lineTo(center.x - 3, center.y - 44); ctx.lineTo(center.x + 3, center.y - 44); ctx.lineTo(center.x + 5, center.y + 1); ctx.closePath(); ctx.fill();
      const sway = Math.sin(time * 1.4 + c) * 1.5;
      const clusters = [
        [-15, -52, 17, "#3e643e"], [15, -50, 16, "#436b42"], [0, -64, 21, "#558350"],
        [-9, -68, 14, "#679960"], [10, -62, 13, "#62925b"], [-3, -76, 11, "#7db073"]
      ];
      for (const [cx, cy, cr, cc] of clusters) {
        ctx.fillStyle = cc; ctx.beginPath(); ctx.arc(center.x + cx + sway, center.y + cy, cr, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    case "palm_tree": {
      drawCastShadow(ctx, c, r, 1, 1, prayer, 1.25);
      ctx.strokeStyle = "#8a623f"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(center.x, center.y); ctx.quadraticCurveTo(center.x + 6, center.y - 38, center.x + 2, center.y - 76); ctx.stroke();
      const sway = Math.sin(time * 1.6 + r) * 2;
      for (const [ang, col] of [[-2.5,"#3f6f3e"],[-1.6,"#4d824b"],[-0.6,"#5c9658"],[0.3,"#4d824b"],[1.2,"#3f6f3e"],[2.1,"#5c9658"]]) {
        ctx.strokeStyle = col; ctx.lineWidth = 4.4;
        const fx = center.x + 2 + Math.cos(ang) * 29 + sway;
        const fy = center.y - 76 + Math.sin(ang) * 14 + 10;
        ctx.beginPath(); ctx.moveTo(center.x + 2, center.y - 76); ctx.quadraticCurveTo(center.x + 2 + Math.cos(ang) * 15, center.y - 86, fx, fy); ctx.stroke();
      }
      break;
    }

    case "flowerbed": {
      ctx.fillStyle = "#537d4a"; ctx.beginPath(); ctx.ellipse(center.x, center.y - 2, 17, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      for (const [fx, fy, fc] of [[-10,-5,"#eb8694"],[-4,-7,"#f6d06b"],[3,-4,"#faf3e3"],[9,-6,"#eb8694"],[0,-8,"#c78dd8"]]) {
        ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(center.x + fx, center.y + fy, 2.7, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    case "cafe_counter": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.55);
      drawIsoBox(ctx, c + 0.08, r + 0.1, w - 0.16, 0.8, 28, "#f2e5d0", "#7c4e2e", "#694024");
      const sp = isoToScreen(c + 1.0, r + 0.5);
      ctx.fillStyle = "#e0b455"; ctx.beginPath(); ctx.ellipse(sp.x, sp.y - 36, 7.2, 10.5, 0, 0, Math.PI * 2); ctx.fill();
      const dp = isoToScreen(c + 2.6, r + 0.5);
      ctx.fillStyle = "rgba(220, 242, 248, 0.65)"; ctx.beginPath(); ctx.arc(dp.x, dp.y - 30, 9.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c98b42"; ctx.fillRect(dp.x - 6, dp.y - 32, 12, 3);
      break;
    }

    case "cafe_table": {
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5c3d24"; ctx.fillRect(center.x - 2, center.y - 18, 4, 18);
      ctx.fillStyle = "#ede0c8"; ctx.strokeStyle = "#8a5c36"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(center.x, center.y - 19, 14, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#c47d3b"; ctx.fillRect(center.x - 2, center.y - 25, 4, 5.5);
      break;
    }

    case "shop_counter": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.55);
      drawIsoBox(ctx, c + 0.08, r + 0.1, w - 0.16, 0.8, 28, "#f0ebd9", "#1d6350", "#164f3f");
      const ap = isoToScreen(c + 1.0, r + 0.5);
      ctx.fillStyle = "#e0ba66"; ctx.fillRect(ap.x - 6, ap.y - 35, 4, 7);
      ctx.fillStyle = "#2d8c78"; ctx.fillRect(ap.x + 1, ap.y - 34, 4, 6);
      break;
    }

    case "shop_shelf": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.75);
      drawIsoBox(ctx, c + 0.1, r + 0.08, w - 0.2, h - 0.16, 46, "#96663d", "#744c2b", "#603d20");
      const cols = ["#1f6f58", "#c4848c", "#28557c", "#e0ba66", "#6d3b57", "#587d6b"];
      for (let i = 0; i < 6; i++) {
        const bp = isoToScreen(c + 0.5, r + 0.25 + i * 0.28);
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath(); ctx.roundRect(bp.x - 6, bp.y - 18 - (i % 3) * 10, 12, 6, 3); ctx.fill();
      }
      break;
    }

    case "mihrab": {
      drawIsoBox(ctx, c + 0.1, r + 0.05, w - 0.2, 0.6, 64, "#eef3ef", "#dce4df", "#e6ede8");
      const mp = isoToScreen(c + w * 0.5, r + 0.65);
      ctx.fillStyle = "#196654";
      ctx.beginPath();
      ctx.moveTo(mp.x - 17, mp.y - 4); ctx.lineTo(mp.x - 17, mp.y - 36);
      ctx.quadraticCurveTo(mp.x, mp.y - 56, mp.x + 17, mp.y - 36); ctx.lineTo(mp.x + 17, mp.y - 4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e0ba66"; ctx.lineWidth = 2.4; ctx.stroke();
      break;
    }

    case "quran_stand": {
      ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(center.x, center.y + 1, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#855732"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(center.x - 7, center.y); ctx.lineTo(center.x + 7, center.y - 16); ctx.moveTo(center.x + 7, center.y); ctx.lineTo(center.x - 7, center.y - 16); ctx.stroke();
      ctx.fillStyle = "#faf3e3"; ctx.strokeStyle = "#d4af5f"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(center.x - 9, center.y - 17); ctx.lineTo(center.x, center.y - 13); ctx.lineTo(center.x + 9, center.y - 17);
      ctx.lineTo(center.x + 7, center.y - 23); ctx.lineTo(center.x, center.y - 19); ctx.lineTo(center.x - 7, center.y - 23);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }

    case "shoe_rack": {
      drawCastShadow(ctx, c, r, w, h, prayer, 0.45);
      drawIsoBox(ctx, c + 0.1, r + 0.15, w - 0.2, 0.65, 22, "#9a6c42", "#78502d", "#664223");
      for (let i = 0; i < 4; i++) {
        const sp = isoToScreen(c + 0.35 + i * 0.38, r + 0.78);
        ctx.fillStyle = i % 2 === 0 ? "#4a3322" : "#283952";
        ctx.beginPath(); ctx.ellipse(sp.x, sp.y - 10, 4.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
  }

  ctx.restore();
}

export class IsoRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.camX = 0;
    this.camY = 0;
    this.zoom = 0.92;
    this.userZoom = null;
    this.panOffsetX = 0;
    this.panOffsetY = 0;
  }

  getMapBounds(map) {
    if (map._viewBounds) return map._viewBounds;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let r = 0; r < map.rows; r++) for (let c = 0; c < map.cols; c++) {
      const t = map.tiles[r][c];
      if (!t || t === "void") continue;
      for (const [dc, dr] of [[0,0],[1,0],[0,1],[1,1]]) {
        const p = isoToScreen(c + dc, r + dr);
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
    }
    map._viewBounds = { minX: minX - 24, maxX: maxX + 24, minY: minY - (map.indoor ? 102 : 160), maxY: maxY + 26 };
    return map._viewBounds;
  }

  resize(width, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  autoFitZoom(map) {
    if (this.userZoom !== null) {
      this.zoom = Math.min(1.65, Math.max(0.42, this.userZoom));
      return;
    }
    if (map.indoor) {
      // Fit the entire Sims cutaway house cleanly into the 390x844 portrait viewport!
      const b = this.getMapBounds(map);
      const spanW = Math.max(1, b.maxX - b.minX);
      const spanH = Math.max(1, b.maxY - b.minY);
      const fitW = (this.width + 26) / spanW;
      const fitH = (this.height - 210) / spanH;
      this.zoom = Math.min(0.88, Math.max(0.48, Math.min(fitW, fitH)));
    } else {
      this.zoom = Math.min(1.02, Math.max(0.82, this.width / 410));
    }
  }

  worldToViewport(col, row) {
    const p = isoToScreen(col, row);
    return {
      x: (p.x - this.camX) * this.zoom + this.width * 0.5,
      y: (p.y - this.camY) * this.zoom + this.height * 0.5
    };
  }

  viewportToIso(vx, vy) {
    const wx = (vx - this.width * 0.5) / this.zoom + this.camX;
    const wy = (vy - this.height * 0.5) / this.zoom + this.camY;
    const hw = TILE_W * 0.5, hh = TILE_H * 0.5;
    return {
      col: (wx / hw + wy / hh) * 0.5,
      row: (wy / hh - wx / hw) * 0.5
    };
  }

  render(state, map, npcs, critters, tFn) {
    const ctx = this.ctx;
    const prayer = PRAYER_TIMES[state.prayerIdx] || PRAYER_TIMES[1];
    const time = state.time || 0;

    this.autoFitZoom(map);

    // Camera target: shows whole house nicely at default zoom, smoothly follows player & supports drag-pan
    const playerP = isoToScreen(state.player.col, state.player.row);
    const b = this.getMapBounds(map);
    const centerX = (b.minX + b.maxX) * 0.5;
    const centerY = (b.minY + b.maxY) * 0.5;
    let targetP;
    let camOffY = map.indoor ? 0 : -24;
    if (map.indoor) {
      const halfW = this.width / this.zoom * 0.5;
      const halfH = this.height / this.zoom * 0.5;
      const fitsW = (b.maxX - b.minX) <= halfW * 2.08;
      const fitsH = (b.maxY - b.minY) <= halfH * 1.85;
      let baseX = fitsW ? centerX : Math.max(b.minX + halfW - 30, Math.min(b.maxX - halfW + 30, playerP.x));
      let baseY = fitsH ? centerY : Math.max(b.minY + halfH - 50, Math.min(b.maxY - halfH + 50, playerP.y - 24));
      targetP = { x: baseX + this.panOffsetX, y: baseY + this.panOffsetY };
    } else {
      targetP = { x: playerP.x + this.panOffsetX, y: playerP.y + this.panOffsetY };
    }

    if (!this._camInit) {
      this.camX = targetP.x;
      this.camY = targetP.y + camOffY;
      this._camInit = true;
    } else {
      this.camX += (targetP.x - this.camX) * 0.14;
      this.camY += (targetP.y + camOffY - this.camY) * 0.14;
    }

    activeRenderMap = map;
    if (this._qaCam) { this.camX = this._qaCam.x; this.camY = this._qaCam.y; }

    // 1. Background sky / studio gradient
    const bg = ctx.createLinearGradient(0, 0, 0, this.height);
    if (map.indoor) {
      bg.addColorStop(0, "#34423c");
      bg.addColorStop(1, "#222d28");
    } else {
      bg.addColorStop(0, prayer.skyTop);
      bg.addColorStop(1, prayer.skyBot);
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.5);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.camX, -this.camY);

    // 2. Pre-rendered tactile floor tiles (blitted from offscreen cache!)
    for (let r = 0; r < map.rows; r++) {
      for (let c = 0; c < map.cols; c++) {
        const type = map.tiles[r][c];
        if (type === "void") continue;
        const p = isoToScreen(c, r);
        const vx = (p.x - this.camX) * this.zoom + this.width * 0.5;
        const vy = (p.y - this.camY) * this.zoom + this.height * 0.5;
        if (vx < -100 || vx > this.width + 100 || vy < -100 || vy > this.height + 100) continue;
        const stamp = getPaintedFloorStamp(type, c, r) || getTileStamp(type, (c + r) & 1);
        ctx.drawImage(stamp, p.x - TILE_W * 0.5 - 2, p.y - 2, TILE_W + 4, TILE_H + 4);
      }
    }

    // 3. Sims Cutaway Interior Walls + Sunbeam Shafts
    if (map.indoor) drawInteriorWalls(ctx, map, prayer);

    // 4. Decorate Mode Grid Overlay
    if (state.decorateMode && map.id === "home") {
      for (let r = 1; r < map.rows; r++) {
        for (let c = 1; c < map.cols; c++) {
          const p = isoToScreen(c, r);
          const hw = TILE_W * 0.5, hh = TILE_H * 0.5;
          ctx.strokeStyle = "rgba(240, 198, 92, 0.30)";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + hw, p.y + hh); ctx.lineTo(p.x, p.y + TILE_H); ctx.lineTo(p.x - hw, p.y + hh);
          ctx.closePath(); ctx.stroke();
        }
      }
    }

    // 5. Flat walkable objects (rugs, prayer mats, door thresholds)
    for (const obj of map.objects) {
      if (obj.walkable) drawIsoObject(ctx, obj, time, prayer, state.selectedDecorUid === obj.uid, null);
    }

    // 6. Path target ripple marker
    if (state.walkTarget) {
      const tp = isoToScreen(state.walkTarget.col, state.walkTarget.row);
      const rad = 8 + Math.sin(time * 6) * 2.5;
      ctx.strokeStyle = "rgba(245, 212, 118, 0.88)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(tp.x, tp.y, rad, rad * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 7. Depth-sorted drawables (3D Objects + Critters + NPCs + Player)
    const drawables = [];
    for (const obj of map.objects) {
      if (obj.walkable) continue;
      drawables.push({ kind: "obj", depth: obj.hanging ? 999 : (obj.col + (obj.w || 1)) + (obj.row + (obj.h || 1)) - 0.15, obj });
    }
    if (map.indoor && map.dividers && paintedWallsReady()) {
      for (const d of map.dividers) {
        for (let t = d.from; t < d.to; t++) {
          const isArch = Array.isArray(d.arches) && d.arches.includes(t);
          const sconce = Array.isArray(d.sconces) && d.sconces.includes(t);
          const seg = { ...d, from: t, to: t + 1, isArch, sconce, noStartPost: t !== d.from, noEndPost: t !== d.to - 1 };
          const depth = d.at + t + 0.92;
          drawables.push({ kind: "divider", depth, seg });
        }
      }
    }
    for (const cr of critters) {
      drawables.push({ kind: "critter", depth: cr.col + cr.row + 0.05, cr });
    }
    for (const npc of npcs) {
      drawables.push({ kind: "npc", depth: npc.col + npc.row + 0.10, npc });
    }
    drawables.push({ kind: "player", depth: state.player.col + state.player.row + 0.12 });
    drawables.sort((a, b) => a.depth - b.depth);

    const avgNeed = (state.needs.energy + state.needs.hunger + state.needs.hygiene + state.needs.social + state.needs.fun + state.needs.deen) / 6;
    const moodColor = avgNeed >= 60 ? "#35d483" : (avgNeed >= 35 ? "#f2b84b" : "#eb6b56");

    for (const item of drawables) {
      if (item.kind === "divider") {
        drawPaintedDivider(ctx, map, item.seg);
      } else if (item.kind === "obj") {
        const lbl = item.obj.labelKey ? tFn(item.obj.labelKey) : null;
        drawIsoObject(ctx, item.obj, time, prayer, state.selectedDecorUid === item.obj.uid, lbl);
      } else if (item.kind === "critter") {
        const p = isoToScreen(item.cr.col, item.cr.row);
        if (item.cr.kind === "cat") drawIsoCat(ctx, p.x, p.y, item.cr.dir, time, item.cr.moving);
        else drawIsoBird(ctx, p.x, p.y, time, item.cr.seed);
      } else if (item.kind === "npc") {
        const p = isoToScreen(item.npc.col, item.npc.row);
        drawIsoCharacter(ctx, {
          x: p.x, y: p.y, scale: 1.0,
          gender: item.npc.gender, age: item.npc.age, beard: item.npc.beard,
          toneId: item.npc.tone, outfit: item.npc.outfit, face: item.npc.face || null,
          dir: item.npc.dir || "se", pose: item.npc.pose || "idle",
          walkPhase: item.npc.walkPhase || 0, showPlumbob: false,
          shadowX: prayer.shadowX, shadowY: prayer.shadowY, shadowAlpha: prayer.shadowAlpha,
          time
        });
        const npcName = tFn("npc_name_" + item.npc.id);
        ctx.font = "600 10px system-ui, sans-serif"; ctx.textAlign = "center";
        const nw = ctx.measureText(npcName).width + 10;
        ctx.fillStyle = "rgba(15, 28, 25, 0.74)";
        ctx.beginPath(); ctx.roundRect(p.x - nw * 0.5, p.y + 4, nw, 15, 7); ctx.fill();
        ctx.fillStyle = "#f5ecd8"; ctx.fillText(npcName, p.x, p.y + 14);

        if (item.npc.bubble && item.npc.bubbleTimer > 0) {
          ctx.font = "500 10.5px system-ui, sans-serif";
          const bw = Math.min(165, ctx.measureText(item.npc.bubble).width + 16);
          ctx.fillStyle = "rgba(255, 252, 244, 0.96)";
          ctx.strokeStyle = "rgba(31, 111, 88, 0.45)"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.roundRect(p.x - bw * 0.5, p.y - 88, bw, 20, 9); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#17302a"; ctx.fillText(item.npc.bubble.slice(0, 26), p.x, p.y - 75);
        }
      } else {
        const p = isoToScreen(state.player.col, state.player.row);
        drawIsoCharacter(ctx, {
          x: p.x, y: p.y, scale: 1.02,
          gender: state.gender, toneId: state.tone, outfit: state.outfit, face: state.face || null,
          dir: state.player.dir, pose: state.player.pose, walkPhase: state.player.walkPhase,
          showPlumbob: true, moodColor,
          shadowX: prayer.shadowX, shadowY: prayer.shadowY, shadowAlpha: prayer.shadowAlpha,
          time
        });
      }
    }

    // Gentle warm daylight wash over indoor floors remains subtle at night.
    // 8. Action Particles
    for (const pt of state.particles) {
      const pp = isoToScreen(pt.col, pt.row);
      ctx.save(); ctx.globalAlpha = Math.max(0, pt.life);
      ctx.font = "13px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(pt.glyph, pp.x + pt.ox, pp.y - 38 - (1 - pt.life) * 28);
      ctx.restore();
    }

    ctx.restore();

    // 9. Prayer-time atmospheric tint + subtle cinematic vignette
    if (prayer.ambient) { ctx.fillStyle = prayer.ambient; ctx.fillRect(0, 0, this.width, this.height); }
    if (prayer.warm) { ctx.fillStyle = prayer.warm; ctx.fillRect(0, 0, this.width, this.height); }
    if (map.indoor && prayer.lantern < 0.6) {
      const day = ctx.createLinearGradient(0, 0, this.width * 0.35, this.height);
      day.addColorStop(0, "rgba(255,250,236,0.06)");
      day.addColorStop(0.55, "rgba(255,248,230,0.03)");
      day.addColorStop(1, "rgba(255,244,215,0.02)");
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = day;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
    const vig = ctx.createRadialGradient(this.width * 0.5, this.height * 0.5, this.width * 0.35, this.width * 0.5, this.height * 0.5, this.height * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, map.indoor ? "rgba(6, 16, 14, 0.16)" : "rgba(6, 16, 14, 0.30)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    // 10. Door Transition Fade
    if (state.transition && state.transition.alpha > 0.01) {
      ctx.fillStyle = "rgba(10, 22, 20, " + state.transition.alpha + ")";
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }
}
