// Muslim Life v8.3 — Sims-style cutaway architecture, thick arched walls & refined floor surfaces
import { TILE_W, TILE_H, isoToScreen } from "./iso_world.js";
import { getFloorTexture, getWorldSpriteEntry } from "./sprites_v72.js";

// Texture and tile repeat span per surface type
const FLOORS = {
  oak_wood:      ["wood", 3],
  herringbone:   ["wood", 3],
  limestone:     ["limestone", 2],
  travertine:    ["limestone", 2],
  zellige_bath:  ["zellige", 2],
  kitchen_tile:  ["zellige", 2],
  mosque_carpet: ["carpet", 1],
  marble:        ["marble", 2],
  grass:         ["grass", 3],
  border_grass:  ["grass", 3],
  cobble:        ["cobble", 2],
  sidewalk:      ["limestone", 2],
  park_path:     ["limestone", 2],
  building_pad:  ["sandstone", 2]
};

const cache = new Map();

export function getPaintedFloorStamp(type, c, r) {
  const def = FLOORS[type];
  if (!def) return null;
  const [name, n] = def;
  const img = getFloorTexture(name);
  if (!img) return null;
  const u = ((c % n) + n) % n, v = ((r % n) + n) % n;
  const key = type + "_" + u + "_" + v;
  if (cache.has(key)) return cache.get(key);

  const scale = 2;
  const oc = document.createElement("canvas");
  oc.width = (TILE_W + 4) * scale;
  oc.height = (TILE_H + 4) * scale;
  const x = oc.getContext("2d");
  x.scale(scale, scale);
  x.translate(TILE_W / 2 + 2, 2);

  const a = -0.025, b = 1.025;
  x.save();
  x.transform(32, 16, -32, 16, 0, 0);
  x.beginPath(); x.rect(a, a, b - a, b - a); x.clip();
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  for (let du = -1; du <= 1; du++) {
    for (let dv = -1; dv <= 1; dv++) {
      if (du !== 0 && dv !== 0) continue;
      const su = (((u + du) % n) + n) % n;
      const sv = (((v + dv) % n) + n) % n;
      x.drawImage(img, su * iw / n, sv * ih / n, iw / n, ih / n, du, dv, 1.003, 1.003);
    }
  }
  if (type === "border_grass") {
    x.fillStyle = "rgba(32,58,30,0.22)"; x.fillRect(a, a, b - a, b - a);
  } else if (type === "park_path") {
    x.fillStyle = "rgba(255,250,238,0.16)"; x.fillRect(a, a, b - a, b - a);
  } else if (type === "herringbone") {
    x.fillStyle = "rgba(255,244,225,0.06)"; x.fillRect(a, a, b - a, b - a);
  } else if (type === "mosque_carpet") {
    x.fillStyle = "rgba(255,245,215,0.06)"; x.fillRect(a, a, b - a, b - a);
  }
  x.restore();
  cache.set(key, oc);
  return oc;
}

const tintCache = new Map();
function tinted(name, color, amount) {
  const img = getFloorTexture(name);
  if (!img) return null;
  const key = name + "|" + color + "|" + amount;
  if (tintCache.has(key)) return tintCache.get(key);
  const oc = document.createElement("canvas");
  oc.width = img.naturalWidth || img.width;
  oc.height = img.naturalHeight || img.height;
  const c = oc.getContext("2d");
  c.drawImage(img, 0, 0);
  if (amount > 0) {
    c.fillStyle = color;
    c.globalAlpha = amount;
    c.fillRect(0, 0, oc.width, oc.height);
  }
  tintCache.set(key, oc);
  return oc;
}

// Local wall coords: x along wall (64px per tile), y downward from top
function setWallTransform(ctx, wall, height) {
  const p = isoToScreen(wall.c, wall.r);
  const dx = wall.side === "left" ? -32 : 32;
  ctx.transform(dx / 64, 16 / 64, 0, 1, p.x, p.y - height);
}

function fillTex(ctx, img, x, y, w, h, texW = 128, texH = 128, offsetY = 0) {
  if (!img) return;
  const pat = ctx.createPattern(img, "repeat");
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  pat.setTransform(new DOMMatrix([texW / iw, 0, 0, texH / ih, 0, offsetY]));
  ctx.fillStyle = pat;
  ctx.fillRect(x, y, w, h);
}

function getEdges(map) {
  if (map._paintedEdges) return map._paintedEdges;
  const floor = (c, r) => {
    const t = map.tiles[r] && map.tiles[r][c];
    return !!t && t !== "void";
  };
  const groups = new Map();
  const add = (side, fixed, at) => {
    const k = side + ":" + fixed;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(at);
  };
  for (let r = 0; r < map.rows; r++) {
    for (let c = 0; c < map.cols; c++) {
      if (!floor(c, r)) continue;
      if (!floor(c - 1, r)) add("left", c, r);
      if (!floor(c, r - 1)) add("right", r, c);
      if (!floor(c, r + 1)) add("frontRow", r + 1, c);
      if (!floor(c + 1, r)) add("frontCol", c + 1, r);
    }
  }
  const out = [];
  for (const [k, vals] of groups) {
    const [side, fs] = k.split(":");
    const fixed = Number(fs);
    vals.sort((a, b) => a - b);
    let st = vals[0], prev = vals[0];
    const push = () => {
      const rowAxis = side === "left" || side === "frontCol";
      out.push({ side, c: rowAxis ? fixed : st, r: rowAxis ? st : fixed, len: prev - st + 1 });
    };
    for (let i = 1; i < vals.length; i++) {
      if (vals[i] === prev + 1) { prev = vals[i]; continue; }
      push(); st = prev = vals[i];
    }
    push();
  }
  out.sort((a, b) => (a.c + a.r) - (b.c + b.r));
  map._paintedEdges = out;
  return out;
}

// Draw crisp Sims-style flat cream top cap along a thick cutaway wall
function drawWallTopCap(ctx, side, c, r, lenTiles, height, thickTiles = 0.22) {
  let p0, p1, p2, p3;
  if (side === "left") {
    p0 = isoToScreen(c - thickTiles, r);
    p1 = isoToScreen(c, r);
    p2 = isoToScreen(c, r + lenTiles);
    p3 = isoToScreen(c - thickTiles, r + lenTiles);
  } else {
    p0 = isoToScreen(c, r - thickTiles);
    p1 = isoToScreen(c + lenTiles, r - thickTiles);
    p2 = isoToScreen(c + lenTiles, r);
    p3 = isoToScreen(c, r);
  }
  ctx.save();
  ctx.fillStyle = "#faf6ee";
  ctx.strokeStyle = "rgba(175, 162, 142, 0.72)";
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y - height);
  ctx.lineTo(p1.x, p1.y - height);
  ctx.lineTo(p2.x, p2.y - height);
  ctx.lineTo(p3.x, p3.y - height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWallEndCap(ctx, side, c, r, height, thickTiles = 0.22) {
  let a, b;
  if (side === "left") {
    a = isoToScreen(c - thickTiles, r);
    b = isoToScreen(c, r);
  } else {
    a = isoToScreen(c, r - thickTiles);
    b = isoToScreen(c, r);
  }
  ctx.save();
  ctx.fillStyle = side === "left" ? "#dfd5c4" : "#ece3d3";
  ctx.strokeStyle = "rgba(160, 146, 126, 0.45)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y - height);
  ctx.lineTo(b.x, b.y - height);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(a.x, a.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function wallBaseTrim(ctx, map, len, h) {
  // Subtle architectural baseboard & floor ambient occlusion (clean Sims plaster look)
  const ao = ctx.createLinearGradient(0, h - 18, 0, h);
  ao.addColorStop(0, "rgba(65,46,28,0)");
  ao.addColorStop(1, "rgba(65,46,28,0.22)");
  ctx.fillStyle = ao;
  ctx.fillRect(0, h - 18, len, 18);

  if (map.id === "mosque") {
    const dado = getFloorTexture("dado");
    if (dado) {
      ctx.save();
      ctx.globalAlpha = 0.72;
      fillTex(ctx, dado, 0, h - 18, len, 15, 52, 52, h - 18);
      ctx.restore();
    }
    ctx.fillStyle = "#356e5c";
    ctx.fillRect(0, h - 19.5, len, 2.2);
  }
  // Crisp cream-wood baseboard
  ctx.fillStyle = "#dfd4c2";
  ctx.fillRect(0, h - 4.5, len, 4.5);
  ctx.fillStyle = "rgba(120, 102, 82, 0.35)";
  ctx.fillRect(0, h - 5, len, 0.9);
}

function blockedNearWall(map, wall, t) {
  const c = wall.side === "left" ? wall.c : wall.c + Math.floor(t);
  const r = wall.side === "left" ? wall.r + Math.floor(t) : wall.r;
  const tall = new Set([
    "bed", "wardrobe", "bookshelf", "shop_shelf", "cafe_counter", "shop_counter",
    "fridge", "tea_shelf", "mihrab", "minbar", "tasbih_rack", "hijab_stand",
    "wudu_sink", "stove", "window_bench", "pastry_case"
  ]);
  return map.objects.some(o => {
    if (o.type === "curtain") return false;
    const inside = c >= o.col && c < o.col + (o.w || 1) && r >= o.row && r < o.row + (o.h || 1);
    return inside && (tall.has(o.type) || o.wallLift);
  });
}

export function paintedWallsReady() {
  return ["plaster", "limestone", "wood", "zellige", "wall_details"].every(n => !!getFloorTexture(n));
}

export function drawPaintedInteriorWalls(ctx, map, prayer) {
  const H = map.id === "mosque" ? 96 : 86;
  const edges = getEdges(map);
  const plaster = tinted("plaster", map.wallColor || "#f5efe3", 0.18);
  const detail = getFloorTexture("wall_details");
  const beams = [];

  // 1. Cut-down front outer cutaway walls (Sims style: clean low sill + dark architectural cutaway base)
  for (const e of edges) {
    if (e.side !== "frontRow" && e.side !== "frontCol") continue;
    const side = e.side === "frontRow" ? "right" : "left";
    const len = e.len * 64;
    ctx.save();
    setWallTransform(ctx, { side, c: e.c, r: e.r }, 4);
    // Low architectural foundation skirt
    ctx.fillStyle = e.side === "frontCol" ? "#bfb3a0" : "#d4c9b6";
    ctx.fillRect(0, 4, len + 0.6, 13);
    // Crisp low Sims cutaway cream rim
    ctx.fillStyle = "#f4ede0";
    ctx.fillRect(0, 0, len + 0.6, 4.5);
    ctx.fillStyle = "rgba(155, 140, 118, 0.55)";
    ctx.fillRect(0, 4.2, len + 0.6, 1.0);
    ctx.restore();
  }

  // 2. Floor ambient occlusion along back walls
  for (const e of edges) {
    if (e.side !== "left" && e.side !== "right") continue;
    const p = isoToScreen(e.c, e.r);
    ctx.save();
    if (e.side === "left") ctx.transform(-32, 16, 32, 16, p.x, p.y);
    else ctx.transform(32, 16, -32, 16, p.x, p.y);
    const g = ctx.createLinearGradient(0, 0, 0, 0.6);
    g.addColorStop(0, "rgba(58,42,26,0.26)");
    g.addColorStop(0.5, "rgba(58,42,26,0.09)");
    g.addColorStop(1, "rgba(58,42,26,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, e.len, 0.6);
    ctx.restore();
  }

  // 3. Full-height thick back walls with mashrabiya curtained windows & warm brass sconces
  for (const e of edges) {
    if (e.side !== "left" && e.side !== "right") continue;
    const len = e.len * 64;
    ctx.save();
    setWallTransform(ctx, e, H);
    fillTex(ctx, plaster, -0.4, 0, len + 0.8, H, 150, 150);
    // Warm sunlit contrast between left & right walls
    ctx.fillStyle = e.side === "left" ? "rgba(135,112,86,0.10)" : "rgba(255,248,230,0.10)";
    ctx.fillRect(-0.4, 0, len + 0.8, H);
    wallBaseTrim(ctx, map, len, H);

    // Place refined mashrabiya curtained windows on clear stretches
    if (e.len >= 2) {
      const candidates = [];
      for (let center = 1; center <= e.len - 1; center += 0.5) {
        let clear = true;
        for (const off of [-0.45, 0, 0.45]) if (blockedNearWall(map, e, center + off)) clear = false;
        if (clear) candidates.push(center);
      }
      const spacing = map.id === "mosque" ? 2.5 : 3.0;
      let chosen = [];
      for (const c of candidates) {
        if (!chosen.length || c - chosen[chosen.length - 1] >= spacing) chosen.push(c);
      }
      for (let idx = 0; idx < chosen.length; idx++) {
        const center = chosen[idx];
        const useRect = e.side === "left" && idx % 2 === 1 && map.id !== "mosque";
        const sx = useRect ? 128 : 0;
        const w = map.id === "mosque" ? 64 : 66;
        const h = map.id === "mosque" ? 74 : 72;
        ctx.drawImage(detail, sx, 0, 128, 220, center * 64 - w / 2, 6, w, h);
        beams.push({ e, center });
      }
    }

    // Subtle vertical corner shading
    const cg = ctx.createLinearGradient(0, 0, 10, 0);
    cg.addColorStop(0, "rgba(85,66,46,0.14)");
    cg.addColorStop(1, "rgba(85,66,46,0)");
    ctx.fillStyle = cg; ctx.fillRect(0, 0, 10, H);
    ctx.restore();

    // Thick Sims cream top wall cap + outer end cap
    drawWallTopCap(ctx, e.side, e.c, e.r, e.len, H, 0.24);
  }

  // 4. Crisp sunlit floor patches streaming through the mashrabiya windows
  const night = prayer.lantern > 0.6;
  if (!night) {
    ctx.save();
    ctx.beginPath();
    for (let r = 0; r < map.rows; r++) for (let c = 0; c < map.cols; c++) {
      const t = map.tiles[r][c];
      if (!t || t === "void") continue;
      const p0 = isoToScreen(c, r), p1 = isoToScreen(c + 1, r), p2 = isoToScreen(c + 1, r + 1), p3 = isoToScreen(c, r + 1);
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.closePath();
    }
    ctx.clip();
    for (const b of beams) {
      const e = b.e;
      const p = isoToScreen(e.c, e.r);
      ctx.save();
      if (e.side === "left") ctx.transform(-32, 16, 32, 16, p.x, p.y);
      else ctx.transform(32, 16, -32, 16, p.x, p.y);
      const g = ctx.createLinearGradient(0, 0, 0, 2.8);
      g.addColorStop(0, "rgba(255,248,218,0.28)");
      g.addColorStop(0.6, "rgba(255,242,196,0.14)");
      g.addColorStop(1, "rgba(255,242,196,0)");
      ctx.fillStyle = g;
      const t = b.center;
      ctx.beginPath();
      ctx.moveTo(t - 0.42, 0); ctx.lineTo(t + 0.42, 0);
      ctx.lineTo(t + 0.95, 2.8); ctx.lineTo(t - 0.05, 2.8);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

// Draw a 1-tile segment of a full-height thick interior cutaway wall (solid or arched doorway!)
export function drawPaintedDivider(ctx, map, d) {
  const plaster = tinted("plaster", map.wallColor || "#f5efe3", 0.16);
  const H = d.low ? 32 : (map.id === "mosque" ? 90 : 80);
  const wall = d.type === "col" ? { side: "left", c: d.at, r: d.from } : { side: "right", c: d.from, r: d.at };
  const len = 64;
  const thick = 0.22;

  // Draw the inner/shadowed thickness of an arch opening first
  if (d.isArch) {
    ctx.save();
    setWallTransform(ctx, wall, H);
    // Arch spandrel (top solid header with pointed Moroccan/Islamic arch cut out below)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-0.5, 0);
    ctx.lineTo(len + 0.5, 0);
    ctx.lineTo(len + 0.5, H);
    ctx.lineTo(len - 8, H);
    ctx.lineTo(len - 8, H * 0.42);
    ctx.quadraticCurveTo(len - 8, H * 0.18, len * 0.5, H * 0.11);
    ctx.quadraticCurveTo(8, H * 0.18, 8, H * 0.42);
    ctx.lineTo(8, H);
    ctx.lineTo(-0.5, H);
    ctx.closePath();
    ctx.clip();
    fillTex(ctx, plaster, -0.5, 0, len + 1, H, 150, 150);
    ctx.fillStyle = wall.side === "left" ? "rgba(130,108,82,0.12)" : "rgba(255,248,232,0.08)";
    ctx.fillRect(-0.5, 0, len + 1, H);
    ctx.restore();

    // Crisp recessed arch trim showing wall depth
    ctx.strokeStyle = "rgba(155, 138, 115, 0.72)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(8, H);
    ctx.lineTo(8, H * 0.42);
    ctx.quadraticCurveTo(8, H * 0.18, len * 0.5, H * 0.11);
    ctx.quadraticCurveTo(len - 8, H * 0.18, len - 8, H * 0.42);
    ctx.lineTo(len - 8, H);
    ctx.stroke();

    // Soft inner arch shadow for 3D depth
    ctx.strokeStyle = "rgba(98, 78, 56, 0.25)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(10, H * 0.44);
    ctx.quadraticCurveTo(10, H * 0.21, len * 0.5, H * 0.14);
    ctx.quadraticCurveTo(len - 10, H * 0.21, len - 10, H * 0.44);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    setWallTransform(ctx, wall, H);
    fillTex(ctx, plaster, -0.5, 0, len + 1, H, 150, 150);
    ctx.fillStyle = wall.side === "left" ? "rgba(130,108,82,0.12)" : "rgba(255,248,232,0.08)";
    ctx.fillRect(-0.5, 0, len + 1, H);
    wallBaseTrim(ctx, map, len + 0.5, H);

    // Optional warm brass wall sconce on designated solid segments
    if (d.sconce) {
      const gx = len * 0.5, gy = H * 0.38;
      const glow = ctx.createRadialGradient(gx, gy, 1, gx, gy, 18);
      glow.addColorStop(0, "rgba(255,222,135,0.55)");
      glow.addColorStop(1, "rgba(255,210,110,0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(gx, gy, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#9b7436";
      ctx.fillRect(gx - 3.5, gy - 6, 7, 11);
      ctx.fillStyle = "#fff1c2";
      ctx.fillRect(gx - 2, gy - 4, 4, 7);
    }
    ctx.restore();
  }

  // Thick crisp Sims flat cream top cap continuous across solid & arched segments
  drawWallTopCap(ctx, wall.side, wall.c, wall.r, 1, H, thick);
  if (!d.noEndPost) {
    drawWallEndCap(ctx, wall.side, wall.side === "left" ? wall.c : wall.c + 1, wall.side === "left" ? wall.r + 1 : wall.r, H, thick);
  }
}

// Mount small wall decorations directly onto the nearest back wall
export function drawPaintedWallObject(ctx, obj, map) {
  if (!obj.wallLift || !map || !map.indoor || !paintedWallsReady()) return false;
  const key = obj.type;
  const entry = getWorldSpriteEntry(key);
  if (!entry) return false;
  const floor = (c, r) => { const t = map.tiles[r] && map.tiles[r][c]; return !!t && t !== "void"; };
  const onRight = !floor(obj.col, obj.row - 1);
  const onLeft = !floor(obj.col - 1, obj.row);
  const wall = onRight || !onLeft ? { side: "right", c: obj.col, r: obj.row } : { side: "left", c: obj.col, r: obj.row };
  const m = entry.m;
  const w = Math.min(44, Math.max(22, m.dw * (obj.sprScale || 1)));
  const h = w * m.dh / m.dw;
  const centerH = obj.type === "wall_clock" ? 60 : 44;
  ctx.save();
  setWallTransform(ctx, wall, 0);
  ctx.drawImage(entry.img, m.x, m.y, m.w, m.h, 32 - w / 2, -centerH - h / 2, w, h);
  ctx.restore();
  return true;
}
