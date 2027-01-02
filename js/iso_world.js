// Muslim Life v8.3 — Sims-Style Multi-Room Cutaway Floor Plans, Arched Doorways & Clean Neighborhood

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
    // Bedroom (top-left: cols 1..5, rows 1..5, warm walnut floor)
    {"uid": "home_bed",       "type": "bed",           "col": 1,  "row": 2,  "w": 3, "h": 2, "dir": "sw", "color": "#1f6f58", "accent": "#d4af5f", "movable": true, "recolorable": true},
    {"uid": "home_night",     "type": "nightstand",    "col": 1,  "row": 1,  "w": 1, "h": 1, "dir": "sw", "movable": true},
    {"uid": "home_night2",    "type": "nightstand",    "col": 1,  "row": 4,  "w": 1, "h": 1, "dir": "sw", "movable": true},
    {"uid": "home_bedrug",    "type": "kilim_rug",     "col": 2,  "row": 2,  "w": 3, "h": 3, "dir": "se", "color": "#6a8e79", "accent": "#efe6d2", "walkable": true, "movable": true, "recolorable": true},
    {"uid": "home_wardrobe",  "type": "wardrobe",      "col": 4,  "row": 1,  "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_plant1",    "type": "small_plant",   "col": 2,  "row": 1,  "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_vase_bed",  "type": "iznik_vase",    "col": 5,  "row": 1,  "w": 1, "h": 1, "dir": "se", "movable": true},

    // Kitchen + Dining (top-right: cols 6..11, rows 1..6, emerald-cream zellige floor)
    {"uid": "home_fridge",    "type": "fridge",        "col": 6,  "row": 1,  "w": 1, "h": 1, "dir": "se", "movable": false},
    {"uid": "home_stove",     "type": "stove",         "col": 7,  "row": 1,  "w": 2, "h": 1, "dir": "se", "movable": false},
    {"uid": "home_ksink",     "type": "kitchen_sink",  "col": 9,  "row": 1,  "w": 2, "h": 1, "dir": "se", "movable": false},
    {"uid": "home_plant3",    "type": "small_plant",   "col": 11, "row": 1,  "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_plant5",    "type": "small_plant",   "col": 11, "row": 5,  "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_table",     "type": "dining_table",  "col": 7,  "row": 3,  "w": 2, "h": 2, "dir": "se", "movable": true},
    {"uid": "home_pendant",   "type": "pendant_lamp",  "col": 7,  "row": 3,  "w": 2, "h": 2, "walkable": true, "hanging": true},

    // Spacious Living Room (middle-left: cols 1..6, rows 6..13, warm walnut floor + 4x4 Persian rug!)
    {"uid": "home_books",     "type": "bookshelf",     "col": 1,  "row": 7,  "w": 1, "h": 2, "dir": "sw", "movable": true},
    {"uid": "home_rug",       "type": "kilim_rug",     "col": 2,  "row": 7,  "w": 4, "h": 4, "dir": "se", "color": "#6a8e79", "accent": "#f0dcc0", "walkable": true, "movable": true, "recolorable": true},
    {"uid": "home_sofa",      "type": "sofa",          "col": 4,  "row": 8,  "w": 1, "h": 3, "dir": "ne", "color": "#1f6f58", "accent": "#e5cfa0", "movable": true, "recolorable": true},
    {"uid": "home_coffee",    "type": "coffee_table",  "col": 2,  "row": 8,  "w": 1, "h": 2, "dir": "sw", "movable": true},
    {"uid": "home_cushion",   "type": "floor_cushion", "col": 3,  "row": 7,  "w": 1, "h": 1, "dir": "se", "color": "#1f6f58", "accent": "#e8c88d", "movable": true, "recolorable": true},
    {"uid": "home_cushion2",  "type": "floor_cushion", "col": 3,  "row": 11, "w": 1, "h": 1, "dir": "se", "color": "#1f6f58", "accent": "#e8c88d", "movable": true, "recolorable": true},
    {"uid": "home_plant2",    "type": "small_plant",   "col": 1,  "row": 12, "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_plant6",    "type": "small_plant",   "col": 5,  "row": 6,  "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_lantern2",  "type": "floor_lantern", "col": 5,  "row": 12, "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_vase_liv",  "type": "iznik_vase",    "col": 1,  "row": 6,  "w": 1, "h": 1, "dir": "se", "movable": true},

    // Cozy Prayer Nook + Wudu Alcove (bottom-right: cols 9..11, rows 7..11, emerald-cream zellige floor)
    {"uid": "home_wudu",      "type": "wudu_sink",     "col": 11, "row": 7,  "w": 1, "h": 1, "dir": "se", "movable": false},
    {"uid": "home_mat",       "type": "prayer_mat",    "col": 9,  "row": 8,  "w": 1, "h": 2, "dir": "nw", "color": "#1f6f58", "accent": "#d4af5f", "walkable": true, "movable": true, "recolorable": true},
    {"uid": "home_lantern",   "type": "floor_lantern", "col": 9,  "row": 10, "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_plant4",    "type": "small_plant",   "col": 11, "row": 10, "w": 1, "h": 1, "dir": "se", "movable": true},
    {"uid": "home_vase",      "type": "iznik_vase",    "col": 10, "row": 7,  "w": 1, "h": 1, "dir": "se", "color": "#28557c", "movable": true, "recolorable": true},

    // Central Cream Limestone Hallway (cols 7..8, rows 7..14)
    {"uid": "h73_slip",       "type": "slippers",      "col": 8,  "row": 13, "w": 1, "h": 1, "walkable": true},
    {"uid": "home_exit",      "type": "door_out",      "col": 7,  "row": 14, "w": 1, "h": 1, "dir": "se", "walkable": true, "portal": {"targetMap": "outdoor", "targetCol": 3.5, "targetRow": 8.3}}
  ];
}

export function buildMaps(homeObjects) {
  // 1. Clean, orderly Mediterranean neighborhood & manicured park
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

  // Deliberate, symmetrical, decluttered street & park landscaping
  const outdoorObjects = [
    { uid: "ext_home",    type: "bldg_home",   col: 1,  row: 1,  w: 5, h: 6, solid: true, labelKey: "loc_home",   doorUid: "door_home" },
    { uid: "ext_cafe",    type: "bldg_cafe",   col: 7,  row: 1,  w: 5, h: 6, solid: true, labelKey: "loc_cafe",   doorUid: "door_cafe" },
    { uid: "ext_shop",    type: "bldg_shop",   col: 13, row: 1,  w: 5, h: 6, solid: true, labelKey: "loc_shop",   doorUid: "door_shop" },
    { uid: "ext_mosque",  type: "bldg_mosque", col: 19, row: 1,  w: 4, h: 6, solid: true, labelKey: "loc_mosque", doorUid: "door_mosque" },
    { uid: "door_home",   type: "door_home",   col: 3,  row: 7,  w: 1, h: 1, walkable: true, portal: { targetMap: "home",   targetCol: 7.5, targetRow: 12.2 } },
    { uid: "door_cafe",   type: "door_cafe",   col: 9,  row: 7,  w: 1, h: 1, walkable: true, portal: { targetMap: "cafe",   targetCol: 5.5, targetRow: 8.2 } },
    { uid: "door_shop",   type: "door_shop",   col: 15, row: 7,  w: 1, h: 1, walkable: true, portal: { targetMap: "shop",   targetCol: 4.5, targetRow: 8.2 } },
    { uid: "door_mosque", type: "door_mosque", col: 20, row: 7,  w: 2, h: 1, walkable: true, portal: { targetMap: "mosque", targetCol: 6.5, targetRow: 9.2 } },

    // Sidewalk: tidy planters, 2 café terrace tables, evenly spaced street lamps
    { uid: "o73_planter1", type: "planter_box", col: 2,  row: 7, w: 1, h: 1 },
    { uid: "o73_planter2", type: "planter_box", col: 4,  row: 7, w: 1, h: 1 },
    { uid: "st_lamp1",     type: "street_lamp", col: 6,  row: 7, w: 1, h: 1 },
    { uid: "st_cafe_t1",   type: "cafe_table",  col: 7,  row: 7, w: 1, h: 1 },
    { uid: "st_cafe_t2",   type: "cafe_table",  col: 11, row: 7, w: 1, h: 1 },
    { uid: "st_cafe_ch1",  type: "cafe_chair",  col: 8,  row: 7, w: 1, h: 1 },
    { uid: "st_cafe_ch2",  type: "cafe_chair",  col: 10, row: 7, w: 1, h: 1 },
    { uid: "st_tree_av1",  type: "olive_tree",  col: 5,  row: 11, w: 1, h: 1 },
    { uid: "st_tree_av2",  type: "olive_tree",  col: 18, row: 11, w: 1, h: 1 },
    { uid: "st_bench_av1", type: "bench",       col: 8,  row: 11, w: 2, h: 1, dir: "nw" },
    { uid: "st_bench_av2", type: "bench",       col: 14, row: 11, w: 2, h: 1, dir: "nw" },
    { uid: "st_planter_av1", type: "planter_box", col: 12, row: 7, w: 1, h: 1 },
    { uid: "st_lamp_av2",  type: "street_lamp", col: 12, row: 11, w: 1, h: 1 },
    { uid: "st_lamp2",     type: "street_lamp", col: 12, row: 7, w: 1, h: 1 },
    { uid: "o73_planter3", type: "planter_box", col: 14, row: 7, w: 1, h: 1 },
    { uid: "o73_planter4", type: "planter_box", col: 16, row: 7, w: 1, h: 1 },
    { uid: "st_lamp3",     type: "street_lamp", col: 18, row: 7, w: 1, h: 1 },
    { uid: "st_plant1",    type: "small_plant", col: 19, row: 7, w: 1, h: 1 },
    { uid: "st_plant2",    type: "small_plant", col: 22, row: 7, w: 1, h: 1 },

    // Park Plaza: central octagonal fountain, 3 symmetrical benches, 2 plaza lamps
    { uid: "pk_fountain",  type: "fountain",    col: 11, row: 14, w: 2, h: 2 },
    { uid: "pk_bench1",    type: "bench",       col: 7,  row: 14, w: 2, h: 1, dir: "se" },
    { uid: "pk_bench2",    type: "bench",       col: 15, row: 14, w: 2, h: 1, dir: "se" },
    { uid: "pk_bench3",    type: "bench",       col: 11, row: 17, w: 2, h: 1, dir: "nw" },
    { uid: "pk_lamp1",     type: "street_lamp", col: 9,  row: 13, w: 1, h: 1 },
    { uid: "pk_lamp2",     type: "street_lamp", col: 14, row: 13, w: 1, h: 1 },

    // Deliberate, symmetrical manicured trees framing the park perimeter (no clutter!)
    { uid: "pk_tree1",     type: "olive_tree",  col: 2,  row: 12, w: 1, h: 1 },
    { uid: "pk_tree2",     type: "olive_tree",  col: 2,  row: 17, w: 1, h: 1 },
    { uid: "pk_tree3",     type: "olive_tree",  col: 8,  row: 18, w: 1, h: 1 },
    { uid: "pk_tree4",     type: "palm_tree",   col: 21, row: 12, w: 1, h: 1 },
    { uid: "pk_tree5",     type: "palm_tree",   col: 21, row: 17, w: 1, h: 1 },
    { uid: "pk_tree6",     type: "olive_tree",  col: 15, row: 18, w: 1, h: 1 },
    { uid: "o73_hedge1",   type: "planter_box", col: 4,  row: 18, w: 1, h: 1 },
    { uid: "o73_hedge2",   type: "planter_box", col: 19, row: 18, w: 1, h: 1 }
  ];

  // 2. Sims-Style Multi-Room Cutaway Interiors
  function makeFloor(cols, rows, fn) {
    const tiles = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) row.push(fn(c, r) || "void");
      tiles.push(row);
    }
    return tiles;
  }
  const inR = (c, r, c0, c1, r0, r1) => c >= c0 && c <= c1 && r >= r0 && r <= r1;

  // HOME (12x15): Tall 9:19.5 Portrait Townhouse — every room fits mobile screen edge-to-edge!
  const homeTiles = makeFloor(12, 15, (c, r) => {
    if (inR(c, r, 1, 5, 1, 5))   return "oak_wood";     // Bedroom (5x5)
    if (inR(c, r, 6, 11, 1, 6))  return "zellige_bath"; // Kitchen + Dining (6x6)
    if (inR(c, r, 1, 6, 6, 13))  return "oak_wood";     // Spacious Living Room (6x8)
    if (inR(c, r, 7, 8, 7, 14))  return "limestone";    // Central Hallway (2x8)
    if (inR(c, r, 9, 11, 7, 11)) return "zellige_bath"; // Cozy Prayer Nook + Wudu (3x5)
    return null;
  });

  // CAFE (13x10): Counter Wing + Sunlit Dining Salon + Cozy Lounge Alcove
  const cafeTiles = makeFloor(13, 10, (c, r) => {
    if (inR(c, r, 1, 12, 1, 3))  return "zellige_bath"; // Counter & Tea Wing
    if (inR(c, r, 1, 9, 4, 9))   return "oak_wood";     // Dining Salon
    if (inR(c, r, 10, 12, 4, 8)) return "limestone";    // Cozy Lounge Alcove
    return null;
  });

  // SHOP (12x10): L-Shaped Display Gallery + Entrance/Textile Alcove
  const shopTiles = makeFloor(12, 10, (c, r) => {
    if (inR(c, r, 1, 11, 1, 6)) return (c === 1 || r === 1) ? "zellige_bath" : "limestone";
    if (inR(c, r, 1, 7, 7, 9))  return "oak_wood";
    return null;
  });

  // MOSQUE (15x11): Wide Prayer Hall + Separate Zellige Wudu Annex + Marble Entrance Vestibule
  const mosqueTiles = makeFloor(15, 11, (c, r) => {
    if (inR(c, r, 1, 11, 1, 7))  return "mosque_carpet";
    if (inR(c, r, 12, 14, 1, 6)) return "zellige_bath";
    if (inR(c, r, 3, 9, 8, 10))  return "marble";
    return null;
  });

  const cafeObjects = [
    {"uid": "cf_plant1",  "type": "small_plant",   "col": 1,  "row": 1, "w": 1, "h": 1},
    {"uid": "cf_counter", "type": "cafe_counter",  "col": 2,  "row": 1, "w": 4, "h": 1},
    {"uid": "cf_pastry",  "type": "pastry_case",   "col": 6,  "row": 1, "w": 1, "h": 1},
    {"uid": "c73_shelf",  "type": "tea_shelf",     "col": 8,  "row": 1, "w": 2, "h": 1},
    {"uid": "cf_lamp1",   "type": "floor_lantern", "col": 12, "row": 1, "w": 1, "h": 1},
    {"uid": "c73_menu",   "type": "menu_board",    "col": 1,  "row": 4, "w": 1, "h": 1},
    {"uid": "cf_plant2",  "type": "small_plant",   "col": 1,  "row": 9, "w": 1, "h": 1},
    {"uid": "c73_p1",     "type": "pendant_lamp",  "col": 3,  "row": 5, "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "c73_p2",     "type": "pendant_lamp",  "col": 7,  "row": 5, "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "cf_exit",    "type": "door_out",      "col": 5,  "row": 9, "w": 1, "h": 1, "walkable": true, "portal": {"targetMap": "outdoor", "targetCol": 9.5, "targetRow": 8.3}},
    // 4 neat café tables in 2 orderly rows
    {"uid": "cf_t1",   "type": "cafe_table",   "col": 3, "row": 5, "w": 1, "h": 1},
    {"uid": "c73_ch1", "type": "cafe_chair",   "col": 2, "row": 5, "w": 1, "h": 1, "flip": true},
    {"uid": "c73_ch2", "type": "cafe_chair_b", "col": 4, "row": 5, "w": 1, "h": 1},
    {"uid": "cf_t2",   "type": "cafe_table",   "col": 7, "row": 5, "w": 1, "h": 1},
    {"uid": "c73_ch3", "type": "cafe_chair",   "col": 6, "row": 5, "w": 1, "h": 1, "flip": true},
    {"uid": "c73_ch4", "type": "cafe_chair_b", "col": 8, "row": 5, "w": 1, "h": 1},
    {"uid": "cf_t3",   "type": "cafe_table",   "col": 3, "row": 8, "w": 1, "h": 1},
    {"uid": "c73_ch5", "type": "cafe_chair",   "col": 2, "row": 8, "w": 1, "h": 1, "flip": true},
    {"uid": "c73_ch6", "type": "cafe_chair_b", "col": 4, "row": 8, "w": 1, "h": 1},
    {"uid": "cf_t4",   "type": "cafe_table",   "col": 7, "row": 8, "w": 1, "h": 1},
    {"uid": "c73_ch7", "type": "cafe_chair",   "col": 6, "row": 8, "w": 1, "h": 1, "flip": true},
    {"uid": "c73_ch8", "type": "cafe_chair_b", "col": 8, "row": 8, "w": 1, "h": 1},
    // Lounge alcove + warm M3 storybook café decor (rugs, lanterns, reading nook, ceramics)
    {"uid": "c73_bench", "type": "window_bench",  "col": 11, "row": 4, "w": 2, "h": 1},
    {"uid": "cf_rug",    "type": "kilim_rug",     "col": 10, "row": 6, "w": 2, "h": 2, "walkable": true, "color": "#6a8e79", "accent": "#f0dcc0"},
    {"uid": "cf_rug2",   "type": "kilim_rug",     "col": 2,  "row": 4, "w": 3, "h": 2, "walkable": true, "color": "#8a5a44", "accent": "#f3e2c3"},
    {"uid": "cf_rug3",   "type": "kilim_rug",     "col": 6,  "row": 4, "w": 3, "h": 2, "walkable": true, "color": "#1f6f58", "accent": "#e8d6b5"},
    {"uid": "cf_book",   "type": "bookshelf",     "col": 11, "row": 1, "w": 1, "h": 1},
    {"uid": "cf_vase1",  "type": "iznik_vase",    "col": 10, "row": 1, "w": 1, "h": 1},
    {"uid": "cf_cush1",  "type": "floor_cushion", "col": 10, "row": 6, "w": 1, "h": 1},
    {"uid": "cf_cush2",  "type": "floor_cushion", "col": 11, "row": 7, "w": 1, "h": 1},
    {"uid": "cf_lamp2",  "type": "floor_lantern", "col": 1,  "row": 7, "w": 1, "h": 1},
    {"uid": "cf_lamp3",  "type": "floor_lantern", "col": 12, "row": 8, "w": 1, "h": 1},
    {"uid": "cf_p3",     "type": "pendant_lamp",  "col": 5,  "row": 3, "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "cf_plant3", "type": "small_plant",   "col": 12, "row": 9, "w": 1, "h": 1},
    {"uid": "cf_plant4", "type": "small_plant",   "col": 9,  "row": 4, "w": 1, "h": 1},
    {"uid": "cf_vase2",  "type": "iznik_vase",    "col": 1,  "row": 5, "w": 1, "h": 1},
    {"uid": "cf_lamp4",  "type": "floor_lantern", "col": 9,  "row": 9, "w": 1, "h": 1}
  ];

  const shopObjects = [
    {"uid": "sh_plant",   "type": "small_plant",   "col": 1,  "row": 1, "w": 1, "h": 1},
    {"uid": "sh_counter", "type": "shop_counter",  "col": 3,  "row": 1, "w": 3, "h": 1},
    {"uid": "s73_stand1", "type": "hijab_stand",   "col": 6,  "row": 1, "w": 1, "h": 1},
    {"uid": "sh_shelf1",  "type": "shop_shelf",    "col": 1,  "row": 2, "w": 1, "h": 2, "dir": "se"},
    {"uid": "sh_shelf3",  "type": "shop_shelf",    "col": 1,  "row": 4, "w": 1, "h": 2, "dir": "se"},
    {"uid": "sh_shelf2",  "type": "shop_shelf",    "col": 7,  "row": 1, "w": 2, "h": 1, "dir": "sw"},
    {"uid": "sh_shelf4",  "type": "shop_shelf",    "col": 9,  "row": 1, "w": 2, "h": 1, "dir": "sw"},
    {"uid": "sh_lamp",    "type": "floor_lantern", "col": 11, "row": 1, "w": 1, "h": 1},
    {"uid": "sh_rug",     "type": "kilim_rug",     "col": 4,  "row": 4, "w": 3, "h": 2, "walkable": true, "color": "#1f6f58", "accent": "#d4af5f"},
    {"uid": "sh_attar",   "type": "attar_display", "col": 5,  "row": 4, "w": 1, "h": 1},
    {"uid": "s73_tasbih", "type": "tasbih_rack",   "col": 11, "row": 4, "w": 1, "h": 1},
    {"uid": "s73_stand2", "type": "hijab_stand",   "col": 10, "row": 5, "w": 1, "h": 1},
    {"uid": "s73_rolls",  "type": "mat_rolls",     "col": 1,  "row": 8, "w": 1, "h": 2},
    {"uid": "s73_basket", "type": "basket_cloth",  "col": 2,  "row": 8, "w": 1, "h": 1},
    {"uid": "sh_rug2",    "type": "kilim_rug",     "col": 7,  "row": 5, "w": 3, "h": 2, "walkable": true, "color": "#8b4a3a", "accent": "#f1dfc0"},
    {"uid": "sh_vase1",   "type": "iznik_vase",    "col": 2,  "row": 1, "w": 1, "h": 1},
    {"uid": "sh_vase2",   "type": "iznik_vase",    "col": 11, "row": 8, "w": 1, "h": 1},
    {"uid": "sh_lamp2",   "type": "floor_lantern", "col": 1,  "row": 6, "w": 1, "h": 1},
    {"uid": "sh_lamp3",   "type": "floor_lantern", "col": 11, "row": 7, "w": 1, "h": 1},
    {"uid": "sh_p1",      "type": "pendant_lamp",  "col": 4,  "row": 3, "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "sh_p2",      "type": "pendant_lamp",  "col": 8,  "row": 4, "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "sh_plant2",  "type": "small_plant",   "col": 10, "row": 9, "w": 1, "h": 1},
    {"uid": "sh_cush1",   "type": "floor_cushion", "col": 8,  "row": 6, "w": 1, "h": 1},
    {"uid": "sh_shelf5",  "type": "shop_shelf",    "col": 10, "row": 2, "w": 1, "h": 2, "dir": "ne"},
    {"uid": "sh_plant3",  "type": "small_plant",   "col": 7,  "row": 9, "w": 1, "h": 1},
    {"uid": "sh_plant4",  "type": "small_plant",   "col": 6,  "row": 6, "w": 1, "h": 1},
    {"uid": "sh_vase3",   "type": "iznik_vase",    "col": 3,  "row": 6, "w": 1, "h": 1},
    {"uid": "sh_rug3",    "type": "kilim_rug",     "col": 3,  "row": 7, "w": 3, "h": 2, "walkable": true, "color": "#6a8e79", "accent": "#f0dcc0"},
    {"uid": "sh_cush2",   "type": "floor_cushion", "col": 6,  "row": 8, "w": 1, "h": 1},
    {"uid": "sh_lamp4",   "type": "floor_lantern", "col": 1,  "row": 7, "w": 1, "h": 1},
    {"uid": "sh_plant5",  "type": "small_plant",   "col": 6,  "row": 9, "w": 1, "h": 1},
    {"uid": "sh_vase4",   "type": "iznik_vase",    "col": 2,  "row": 9, "w": 1, "h": 1},
    {"uid": "sh_exit",    "type": "door_out",      "col": 4,  "row": 9, "w": 1, "h": 1, "walkable": true, "portal": {"targetMap": "outdoor", "targetCol": 15.5, "targetRow": 8.3}}
  ];

  const mosqueObjects = [
    {"uid": "mq_lamp1",  "type": "floor_lantern", "col": 1,  "row": 1,  "w": 1, "h": 1},
    {"uid": "mq_mihrab", "type": "mihrab",        "col": 5,  "row": 1,  "w": 2, "h": 1},
    {"uid": "mq_minbar", "type": "minbar",        "col": 7,  "row": 1,  "w": 1, "h": 1},
    {"uid": "mq_lamp2",  "type": "floor_lantern", "col": 11, "row": 1,  "w": 1, "h": 1},
    {"uid": "mq_quran",  "type": "quran_stand",   "col": 1,  "row": 4,  "w": 1, "h": 1},
    {"uid": "m73_quran2","type": "quran_stand",   "col": 11, "row": 6,  "w": 1, "h": 1},
    {"uid": "m73_chand", "type": "chandelier",    "col": 6,  "row": 4,  "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "m73_clock", "type": "wall_clock",    "col": 3,  "row": 1,  "w": 1, "h": 1, "walkable": true, "wallLift": 56, "sprScale": 1.5},
    {"uid": "mq_wudu1",  "type": "wudu_sink",     "col": 12, "row": 1,  "w": 1, "h": 1},
    {"uid": "mq_wudu2",  "type": "wudu_sink",     "col": 13, "row": 1,  "w": 1, "h": 1},
    {"uid": "m73_towel", "type": "towel_rail",    "col": 14, "row": 1,  "w": 1, "h": 1, "walkable": true, "wallLift": 38, "sprScale": 2.4},
    {"uid": "m73_shoes2","type": "shoe_rack",     "col": 3,  "row": 9,  "w": 2, "h": 1},
    {"uid": "mq_shoes",  "type": "shoe_rack",     "col": 8,  "row": 9,  "w": 2, "h": 1},
    {"uid": "mq_plant1", "type": "small_plant",   "col": 9,  "row": 10, "w": 1, "h": 1},
    {"uid": "mq_plant2", "type": "small_plant",   "col": 3,  "row": 10, "w": 1, "h": 1},
    {"uid": "mq_lamp3",  "type": "floor_lantern", "col": 4,  "row": 1,  "w": 1, "h": 1},
    {"uid": "mq_lamp4",  "type": "floor_lantern", "col": 8,  "row": 1,  "w": 1, "h": 1},
    {"uid": "mq_p1",     "type": "pendant_lamp",  "col": 3,  "row": 4,  "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "mq_p2",     "type": "pendant_lamp",  "col": 9,  "row": 4,  "w": 1, "h": 1, "walkable": true, "hanging": true},
    {"uid": "mq_lib1",   "type": "bookshelf",     "col": 1,  "row": 2,  "w": 1, "h": 1},
    {"uid": "mq_lib2",   "type": "bookshelf",     "col": 11, "row": 2,  "w": 1, "h": 1},
    {"uid": "mq_vase1",  "type": "iznik_vase",    "col": 14, "row": 5,  "w": 1, "h": 1},
    {"uid": "mq_exit",   "type": "door_out",      "col": 6,  "row": 10, "w": 1, "h": 1, "walkable": true, "portal": {"targetMap": "outdoor", "targetCol": 21.0, "targetRow": 8.4}}
  ];

  return {
    outdoor: { id: "outdoor", cols: 24, rows: 20, tiles: outdoorTiles, objects: outdoorObjects, indoor: false, wallColor: null },
    home: {
      id: "home", cols: 12, rows: 15, tiles: homeTiles, objects: homeObjects, indoor: true,
      wallColor: "#f5efe3", trimColor: "#c9bba6",
      dividers: [
        // Bedroom <-> Living Room (archway at col 4)
        { type: "row", at: 6, from: 1, to: 7, arches: [4], sconces: [2] },
        // Bedroom <-> Kitchen (archway at row 4)
        { type: "col", at: 6, from: 1, to: 6, arches: [4], sconces: [2] },
        // Living Room <-> Central Hallway (wide double archway at rows 8..9!)
        { type: "col", at: 7, from: 7, to: 14, arches: [8, 9], sconces: [7, 11] },
        // Kitchen <-> Prayer Nook (archway at col 10)
        { type: "row", at: 7, from: 9, to: 12, arches: [10], sconces: [11] },
        // Central Hallway <-> Prayer Nook (archway at row 8)
        { type: "col", at: 9, from: 7, to: 12, arches: [8], sconces: [10] }
      ]
    },
    cafe: {
      id: "cafe", cols: 13, rows: 10, tiles: cafeTiles, objects: cafeObjects, indoor: true,
      wallColor: "#f6f0e4", trimColor: "#c9bba6",
      dividers: [
        // Counter Wing <-> Dining Salon (wide arched pass-through cols 4..7)
        { type: "row", at: 4, from: 1, to: 4, arches: [3], sconces: [2] },
        { type: "row", at: 4, from: 8, to: 10, arches: [8], sconces: [9] },
        // Dining Salon <-> Lounge Alcove (arched doorway at rows 5..6)
        { type: "col", at: 10, from: 4, to: 9, arches: [5, 6] }
      ]
    },
    shop: {
      id: "shop", cols: 12, rows: 10, tiles: shopTiles, objects: shopObjects, indoor: true,
      wallColor: "#f5f2e8", trimColor: "#397e69",
      dividers: [
        // Display Gallery <-> Entrance/Textile Alcove (wide arched doorway cols 4..5)
        { type: "row", at: 7, from: 1, to: 8, arches: [4, 5], sconces: [2, 6] }
      ]
    },
    mosque: {
      id: "mosque", cols: 15, rows: 11, tiles: mosqueTiles, objects: mosqueObjects, indoor: true,
      wallColor: "#f7f3e8", trimColor: "#347e68",
      dividers: [
        // Prayer Hall <-> Separate Zellige Wudu Annex (arched doorway at row 4)
        { type: "col", at: 12, from: 1, to: 7, arches: [4], sconces: [2] },
        // Prayer Hall <-> Marble Entrance Vestibule (wide arched colonnade at cols 5..7)
        { type: "row", at: 8, from: 3, to: 10, arches: [5, 6, 7] }
      ]
    }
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

// Full-height cutaway walls block movement except through arched doorway tiles
export function crossesDivider(map, c1, r1, c2, r2) {
  if (!map.dividers || !map.dividers.length) return false;
  if (c1 === c2 && r1 === r2) return false;
  if (c1 !== c2 && r1 !== r2) {
    return crossesDivider(map, c1, r1, c2, r1) || crossesDivider(map, c2, r1, c2, r2) ||
           crossesDivider(map, c1, r1, c1, r2) || crossesDivider(map, c1, r2, c2, r2);
  }
  for (const d of map.dividers) {
    if (d.type === "col" && c1 !== c2) {
      const boundary = Math.max(c1, c2);
      if (boundary === d.at && r1 >= d.from && r1 < d.to) {
        if (d.arches && d.arches.includes(r1)) continue;
        return true;
      }
    }
    if (d.type === "row" && r1 !== r2) {
      const boundary = Math.max(r1, r2);
      if (boundary === d.at && c1 >= d.from && c1 < d.to) {
        if (d.arches && d.arches.includes(c1)) continue;
        return true;
      }
    }
  }
  return false;
}

export function findInteractionTile(map, obj, fromCol, fromRow) {
  const w = obj.w || 1, h = obj.h || 1;
  if (obj.walkable) return { col: obj.col + w * 0.5, row: obj.row + h * 0.5 };
  const candidates = [];
  for (let c = obj.col - 1; c <= obj.col + w; c++) {
    for (let r = obj.row - 1; r <= obj.row + h; r++) {
      if (c >= obj.col && c < obj.col + w && r >= obj.row && r < obj.row + h) continue;
      const nearestC = Math.max(obj.col, Math.min(c, obj.col + w - 1));
      const nearestR = Math.max(obj.row, Math.min(r, obj.row + h - 1));
      if (isTileWalkable(map, c, r) && !crossesDivider(map, nearestC, nearestR, c, r)) {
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
  while (open.length > 0 && iter++ < 2000) {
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
      if (crossesDivider(map, cur.c, cur.r, nc, nr)) continue;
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
