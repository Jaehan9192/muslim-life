// Muslim Life v7.1 — Rich Lived-In Isometric Maps, Cutaway Rooms, Physical Doors & A* Pathfinding

export const TILE_W = 64;
export const TILE_H = 32;

export function isoToScreen(col, row) {
  return {
    x: (col - row) * (TILE_W * 0.5),
    y: (col + row) * (TILE_H * 0.5)
  };
}

export function screenToIso(x, y) {
  const hw = TILE_W * 0.5;
  const hh = TILE_H * 0.5;
  return {
    col: (x / hw + y / hh) * 0.5,
    row: (y / hh - x / hw) * 0.5
  };
}

export function createDefaultHomeObjects() {
  return [
    { uid: "home_bed",      type: "bed",          col: 1, row: 1, w: 2, h: 3, dir: "se", color: "#1f6f58", accent: "#d4af5f", movable: true, recolorable: true },
    { uid: "home_night",    type: "nightstand",   col: 3, row: 1, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_bedrug",   type: "kilim_rug",    col: 3, row: 2, w: 1, h: 2, dir: "se", color: "#6a8e79", accent: "#efe6d2", walkable: true, movable: true, recolorable: true },
    { uid: "home_wardrobe", type: "wardrobe",     col: 4, row: 1, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_plant1",   type: "small_plant",  col: 1, row: 4, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_wudu",     type: "wudu_sink",    col: 6, row: 1, w: 1, h: 1, dir: "se", movable: false },
    { uid: "home_vase",     type: "iznik_vase",   col: 5, row: 1, w: 1, h: 1, dir: "se", color: "#28557c", movable: true, recolorable: true },
    { uid: "home_books",    type: "bookshelf",    col: 8, row: 1, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_lantern",  type: "floor_lantern",col: 10,row: 1, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_mat",      type: "prayer_mat",   col: 9, row: 2, w: 1, h: 2, dir: "nw", color: "#1f6f58", accent: "#d4af5f", walkable: true, movable: true, recolorable: true },
    { uid: "home_rug",      type: "kilim_rug",    col: 2, row: 7, w: 3, h: 2, dir: "se", color: "#b25d42", accent: "#f0dcc0", walkable: true, movable: true, recolorable: true },
    { uid: "home_sofa",     type: "sofa",         col: 1, row: 6, w: 2, h: 1, dir: "se", color: "#28557c", accent: "#e5cfa0", movable: true, recolorable: true },
    { uid: "home_coffee",   type: "coffee_table", col: 2, row: 8, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_cushion",  type: "floor_cushion",col: 4, row: 9, w: 1, h: 1, dir: "se", color: "#6d3b57", accent: "#e8c88d", movable: true, recolorable: true },
    { uid: "home_plant2",   type: "small_plant",  col: 1, row: 9, w: 1, h: 1, dir: "se", movable: true },
    { uid: "home_stove",    type: "stove",        col: 8, row: 6, w: 2, h: 1, dir: "se", movable: false },
    { uid: "home_fridge",   type: "fridge",       col: 10,row: 6, w: 1, h: 1, dir: "se", movable: false },
    { uid: "home_table",    type: "dining_table", col: 7, row: 8, w: 2, h: 2, dir: "se", movable: true },
    { uid: "home_exit",     type: "door_out",     col: 5, row: 10,w: 1, h: 1, dir: "se", walkable: true, portal: { targetMap: "outdoor", targetCol: 3.5, targetRow: 8.3 } }
  ];
}

export function buildMaps(homeObjects) {
  const outdoorTiles = [];
  for (let r = 0; r < 20; r++) {
    const row = [];
    for (let c = 0; c < 24; c++) {
      if (r === 0 || c === 0 || c === 23 || r === 19) row.push("border_grass");
      else if (r <= 6 && ((c >= 1 && c <= 5) || (c >= 7 && c <= 11) || (c >= 13 && c <= 17) || (c >= 19 && c <= 22))) row.push("building_pad");
      else if (r === 7 && c >= 19 && c <= 22) row.push("marble");
      else if (r === 7 || r === 8) row.push("sidewalk");
      else if (r === 9 || r === 10) row.push("cobble");
      else if (r === 11) row.push("sidewalk");
      else {
        const isMainPath = (c === 11 || c === 12) || (r === 15 && c >= 4 && c <= 19) || ((c === 5 || c === 18) && r >= 12 && r <= 16);
        const isPlaza = (c >= 10 && c <= 13 && r >= 14 && r <= 16);
        row.push(isPlaza || isMainPath ? "park_path" : "grass");
      }
    }
    outdoorTiles.push(row);
  }

  const outdoorObjects = [
    { uid: "ext_home",   type: "bldg_home",   col: 1,  row: 1, w: 5, h: 6, solid: true, labelKey: "loc_home", doorUid: "door_home" },
    { uid: "ext_cafe",   type: "bldg_cafe",   col: 7,  row: 1, w: 5, h: 6, solid: true, labelKey: "loc_cafe", doorUid: "door_cafe" },
    { uid: "ext_shop",   type: "bldg_shop",   col: 13, row: 1, w: 5, h: 6, solid: true, labelKey: "loc_shop", doorUid: "door_shop" },
    { uid: "ext_mosque", type: "bldg_mosque", col: 19, row: 1, w: 4, h: 6, solid: true, labelKey: "loc_mosque", doorUid: "door_mosque" },
    { uid: "door_home",   type: "door_home",   col: 3,  row: 7, w: 1, h: 1, walkable: true, portal: { targetMap: "home",   targetCol: 5.5, targetRow: 9.2 } },
    { uid: "door_cafe",   type: "door_cafe",   col: 9,  row: 7, w: 1, h: 1, walkable: true, portal: { targetMap: "cafe",   targetCol: 4.5, targetRow: 7.2 } },
    { uid: "door_shop",   type: "door_shop",   col: 15, row: 7, w: 1, h: 1, walkable: true, portal: { targetMap: "shop",   targetCol: 4.5, targetRow: 7.2 } },
    { uid: "door_mosque", type: "door_mosque", col: 20, row: 7, w: 2, h: 1, walkable: true, portal: { targetMap: "mosque", targetCol: 5.5, targetRow: 9.2 } },
    // Street lived-in props (exact realistic scale!)
    { uid: "st_plant1",  type: "small_plant",   col: 2,  row: 7, w: 1, h: 1 },
    { uid: "st_plant2",  type: "small_plant",   col: 4,  row: 7, w: 1, h: 1 },
    { uid: "st_bike",    type: "bicycle",       col: 6,  row: 7, w: 1, h: 1 },
    { uid: "st_lamp1",   type: "street_lamp",   col: 6,  row: 8, w: 1, h: 1 },
    { uid: "st_lamp2",   type: "street_lamp",   col: 12, row: 8, w: 1, h: 1 },
    { uid: "st_lamp3",   type: "street_lamp",   col: 18, row: 8, w: 1, h: 1 },
    { uid: "st_cafe_t1", type: "cafe_table",    col: 7,  row: 7, w: 1, h: 1 },
    { uid: "st_cafe_t2", type: "cafe_table",    col: 11, row: 7, w: 1, h: 1 },
    { uid: "st_baskets", type: "market_baskets",col: 13, row: 7, w: 1, h: 1 },
    { uid: "st_baskets2",type: "market_baskets",col: 17, row: 7, w: 1, h: 1 },
    // Park centerpiece & benches & trees & flowers
    { uid: "pk_fountain",type: "fountain",      col: 11, row: 14, w: 2, h: 2 },
    { uid: "pk_bench1",  type: "bench",         col: 7,  row: 14, w: 2, h: 1, dir: "se" },
    { uid: "pk_bench2",  type: "bench",         col: 15, row: 14, w: 2, h: 1, dir: "se" },
    { uid: "pk_bench3",  type: "bench",         col: 11, row: 17, w: 2, h: 1, dir: "nw" },
    { uid: "pk_tree1",   type: "olive_tree",    col: 3,  row: 13, w: 1, h: 1 },
    { uid: "pk_tree2",   type: "palm_tree",     col: 2,  row: 17, w: 1, h: 1 },
    { uid: "pk_tree3",   type: "olive_tree",    col: 7,  row: 17, w: 1, h: 1 },
    { uid: "pk_tree4",   type: "palm_tree",     col: 19, row: 13, w: 1, h: 1 },
    { uid: "pk_tree5",   type: "olive_tree",    col: 20, row: 17, w: 1, h: 1 },
    { uid: "pk_tree6",   type: "palm_tree",     col: 22, row: 7,  w: 1, h: 1 },
    { uid: "pk_tree7",   type: "olive_tree",    col: 16, row: 17, w: 1, h: 1 },
    { uid: "pk_flw1",    type: "flowerbed",     col: 9,  row: 13, w: 1, h: 1 },
    { uid: "pk_flw2",    type: "flowerbed",     col: 14, row: 13, w: 1, h: 1 },
    { uid: "pk_flw3",    type: "flowerbed",     col: 9,  row: 17, w: 1, h: 1 },
    { uid: "pk_flw4",    type: "flowerbed",     col: 14, row: 17, w: 1, h: 1 },
    { uid: "pk_flw5",    type: "flowerbed",     col: 4,  row: 12, w: 1, h: 1 },
    { uid: "pk_lamp1",   type: "street_lamp",   col: 9,  row: 16, w: 1, h: 1 },
    { uid: "pk_lamp2",   type: "street_lamp",   col: 14, row: 16, w: 1, h: 1 }
  ];

  const homeTiles = [];
  for (let r = 0; r < 11; r++) {
    const row = [];
    for (let c = 0; c < 11; c++) {
      if (r === 0 || c === 0) row.push("void");
      else if (r <= 4 && c <= 4) row.push("oak_wood");
      else if (r <= 4 && c <= 7) row.push("zellige_bath");
      else if (r <= 4 && c >= 8) row.push("travertine");
      else if (r >= 5 && c <= 5) row.push("herringbone");
      else row.push("kitchen_tile");
    }
    homeTiles.push(row);
  }

  const cafeTiles = [];
  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      if (r === 0 || c === 0) row.push("void");
      else if (r <= 3) row.push("kitchen_tile");
      else row.push("oak_wood");
    }
    cafeTiles.push(row);
  }
  const cafeObjects = [
    { uid: "cf_counter", type: "cafe_counter", col: 2, row: 1, w: 4, h: 1 },
    { uid: "cf_pastry",  type: "pastry_case",  col: 6, row: 1, w: 1, h: 1 },
    { uid: "cf_plant1",  type: "small_plant",  col: 1, row: 1, w: 1, h: 1 },
    { uid: "cf_plant2",  type: "small_plant",  col: 1, row: 7, w: 1, h: 1 },
    { uid: "cf_lamp1",   type: "floor_lantern",col: 8, row: 1, w: 1, h: 1 },
    { uid: "cf_t1",      type: "cafe_table",   col: 2, row: 4, w: 1, h: 1 },
    { uid: "cf_t2",      type: "cafe_table",   col: 6, row: 4, w: 1, h: 1 },
    { uid: "cf_t3",      type: "cafe_table",   col: 2, row: 6, w: 1, h: 1 },
    { uid: "cf_t4",      type: "cafe_table",   col: 6, row: 6, w: 1, h: 1 },
    { uid: "cf_cush",    type: "floor_cushion",col: 8, row: 5, w: 1, h: 1, color: "#b25d42", accent: "#f0dcc0" },
    { uid: "cf_rug",     type: "kilim_rug",    col: 3, row: 5, w: 2, h: 2, walkable: true, color: "#b25d42", accent: "#f0dcc0" },
    { uid: "cf_exit",    type: "door_out",     col: 4, row: 8, w: 1, h: 1, walkable: true, portal: { targetMap: "outdoor", targetCol: 9.5, targetRow: 8.3 } }
  ];

  const shopTiles = [];
  for (let r = 0; r < 9; r++) {
    const row = [];
    for (let c = 0; c < 9; c++) {
      if (r === 0 || c === 0) row.push("void");
      else if (c === 1 || c === 8 || r === 1 || r === 8) row.push("zellige_bath");
      else row.push("travertine");
    }
    shopTiles.push(row);
  }
  const shopObjects = [
    { uid: "sh_counter", type: "shop_counter", col: 3, row: 1, w: 3, h: 1 },
    { uid: "sh_shelf1",  type: "shop_shelf",   col: 1, row: 2, w: 1, h: 2 },
    { uid: "sh_shelf2",  type: "shop_shelf",   col: 7, row: 2, w: 1, h: 2 },
    { uid: "sh_shelf3",  type: "shop_shelf",   col: 1, row: 5, w: 1, h: 2 },
    { uid: "sh_shelf4",  type: "shop_shelf",   col: 7, row: 5, w: 1, h: 2 },
    { uid: "sh_attar",   type: "attar_display",col: 4, row: 4, w: 1, h: 1 },
    { uid: "sh_rug",     type: "kilim_rug",    col: 3, row: 4, w: 3, h: 2, walkable: true, color: "#1f6f58", accent: "#d4af5f" },
    { uid: "sh_lamp",    type: "floor_lantern",col: 8, row: 1, w: 1, h: 1 },
    { uid: "sh_plant",   type: "small_plant",  col: 2, row: 1, w: 1, h: 1 },
    { uid: "sh_exit",    type: "door_out",     col: 4, row: 8, w: 1, h: 1, walkable: true, portal: { targetMap: "outdoor", targetCol: 15.5, targetRow: 8.3 } }
  ];

  const mosqueTiles = [];
  for (let r = 0; r < 11; r++) {
    const row = [];
    for (let c = 0; c < 11; c++) {
      if (r === 0 || c === 0) row.push("void");
      else if (r <= 6) row.push("mosque_carpet");
      else row.push("marble");
    }
    mosqueTiles.push(row);
  }
  const mosqueObjects = [
    { uid: "mq_mihrab",  type: "mihrab",       col: 5, row: 1, w: 2, h: 1 },
    { uid: "mq_minbar",  type: "minbar",       col: 7, row: 1, w: 1, h: 1 },
    { uid: "mq_quran",   type: "quran_stand",  col: 2, row: 2, w: 1, h: 1 },
    { uid: "mq_lamp1",   type: "floor_lantern",col: 1, row: 1, w: 1, h: 1 },
    { uid: "mq_lamp2",   type: "floor_lantern",col: 9, row: 1, w: 1, h: 1 },
    { uid: "mq_wudu1",   type: "wudu_sink",    col: 1, row: 8, w: 1, h: 1 },
    { uid: "mq_wudu2",   type: "wudu_sink",    col: 2, row: 8, w: 1, h: 1 },
    { uid: "mq_shoes",   type: "shoe_rack",    col: 8, row: 8, w: 2, h: 1 },
    { uid: "mq_plant1",  type: "small_plant",  col: 10,row: 7, w: 1, h: 1 },
    { uid: "mq_plant2",  type: "small_plant",  col: 1, row: 7, w: 1, h: 1 },
    { uid: "mq_exit",    type: "door_out",     col: 5, row: 10,w: 1, h: 1, walkable: true, portal: { targetMap: "outdoor", targetCol: 21.0, targetRow: 8.4 } }
  ];

  return {
    outdoor: { id: "outdoor", cols: 24, rows: 20, tiles: outdoorTiles, objects: outdoorObjects, indoor: false, wallColor: null },
    home:    { id: "home",    cols: 11, rows: 11, tiles: homeTiles,    objects: homeObjects,    indoor: true,  wallColor: "#f3ebdd", trimColor: "#7e5633", dividers: [{ type: "col", at: 5, from: 1, to: 4 }, { type: "col", at: 8, from: 1, to: 4 }] },
    cafe:    { id: "cafe",    cols: 9,  rows: 9,  tiles: cafeTiles,    objects: cafeObjects,    indoor: true,  wallColor: "#f0e2cc", trimColor: "#73462c", dividers: [] },
    shop:    { id: "shop",    cols: 9,  rows: 9,  tiles: shopTiles,    objects: shopObjects,    indoor: true,  wallColor: "#edf3ec", trimColor: "#1d5d4b", dividers: [] },
    mosque:  { id: "mosque",  cols: 11, rows: 11, tiles: mosqueTiles,  objects: mosqueObjects,  indoor: true,  wallColor: "#f3f6f4", trimColor: "#1a6854", dividers: [] }
  };
}

export function isTileWalkable(map, c, r, ignoreUid = null) {
  if (c < 1 || r < 1 || c >= map.cols - (map.indoor ? 0 : 1) || r >= map.rows - (map.indoor ? 0 : 1)) return false;
  const tile = map.tiles[r]?.[c];
  if (!tile || tile === "void" || tile === "border_grass" || tile === "building_pad") return false;
  for (const o of map.objects) {
    if (o.uid === ignoreUid) continue;
    if (o.walkable) continue;
    const w = o.w || 1, h = o.h || 1;
    if (c >= o.col && c < o.col + w && r >= o.row && r < o.row + h) return false;
  }
  return true;
}

export function findInteractionTile(map, obj, fromCol, fromRow) {
  const w = obj.w || 1, h = obj.h || 1;
  if (obj.walkable) return { col: obj.col + w * 0.5, row: obj.row + h * 0.5 };
  const candidates = [];
  for (let c = obj.col - 1; c <= obj.col + w; c++) {
    for (let r = obj.row - 1; r <= obj.row + h; r++) {
      if (c >= obj.col && c < obj.col + w && r >= obj.row && r < obj.row + h) continue;
      if (isTileWalkable(map, c, r)) {
        candidates.push({ col: c + 0.5, row: r + 0.5, d: Math.hypot(c + 0.5 - fromCol, r + 0.5 - fromRow) });
      }
    }
  }
  candidates.sort((a, b) => a.d - b.d);
  return candidates[0] || { col: fromCol, row: fromRow };
}

export function findPath(map, startCol, startRow, goalCol, goalRow) {
  const sc = Math.floor(startCol), sr = Math.floor(startRow);
  let gc = Math.floor(goalCol), gr = Math.floor(goalRow);

  if (!isTileWalkable(map, gc, gr)) {
    let best = null, bestD = 999;
    for (let dc = -2; dc <= 2; dc++) {
      for (let dr = -2; dr <= 2; dr++) {
        const nc = gc + dc, nr = gr + dr;
        if (isTileWalkable(map, nc, nr)) {
          const d = Math.hypot(dc, dr);
          if (d < bestD) { bestD = d; best = { c: nc, r: nr }; }
        }
      }
    }
    if (!best) return [];
    gc = best.c; gr = best.r;
  }

  if (sc === gc && sr === gr) return [{ col: gc + 0.5, row: gr + 0.5 }];

  const key = (c, r) => c + "," + r;
  const open = [{ c: sc, r: sr, g: 0, f: Math.hypot(gc - sc, gr - sr) }];
  const gScore = new Map([[key(sc, sr), 0]]);
  const cameFrom = new Map();
  const closed = new Set();
  const dirs = [
    [1,0,1],[-1,0,1],[0,1,1],[0,-1,1],
    [1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]
  ];

  let iter = 0;
  while (open.length > 0 && iter++ < 600) {
    open.sort((a, b) => a.f - b.f);
    const cur = open.shift();
    const ck = key(cur.c, cur.r);
    if (cur.c === gc && cur.r === gr) {
      const path = [];
      let k = ck;
      while (k && k !== key(sc, sr)) {
        const [pc, pr] = k.split(",").map(Number);
        path.push({ col: pc + 0.5, row: pr + 0.5 });
        k = cameFrom.get(k);
      }
      path.reverse();
      return path;
    }
    closed.add(ck);
    for (const [dc, dr, cost] of dirs) {
      const nc = cur.c + dc, nr = cur.r + dr;
      const nk = key(nc, nr);
      if (closed.has(nk) || !isTileWalkable(map, nc, nr)) continue;
      if (dc !== 0 && dr !== 0 && (!isTileWalkable(map, cur.c + dc, cur.r) || !isTileWalkable(map, cur.c, cur.r + dr))) continue;
      const ng = cur.g + cost;
      if (ng < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, ng);
        cameFrom.set(nk, ck);
        open.push({ c: nc, r: nr, g: ng, f: ng + Math.hypot(gc - nc, gr - nr) });
      }
    }
  }
  return [];
}
