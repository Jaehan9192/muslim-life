// Muslim Life v5 — Aladdin / Agrabah Edition Game Data

export const PRAYER_TIMES = [
  {
    id: "fajr",
    icon: "🌅",
    skyTint: "rgba(92, 68, 138, 0.28)",
    warmTint: "rgba(255, 178, 152, 0.16)",
    lanternGlow: 0.72,
    stars: 0.45,
    moon: 0.5,
    sunbeams: 0.12,
    brightness: 0.92
  },
  {
    id: "dhuhr",
    icon: "☀️",
    skyTint: "rgba(255, 240, 195, 0.06)",
    warmTint: "rgba(255, 224, 150, 0.10)",
    lanternGlow: 0.35,
    stars: 0.0,
    moon: 0.0,
    sunbeams: 0.45,
    brightness: 1.05
  },
  {
    id: "asr",
    icon: "🌤️",
    skyTint: "rgba(255, 184, 92, 0.14)",
    warmTint: "rgba(242, 162, 74, 0.14)",
    lanternGlow: 0.58,
    stars: 0.0,
    moon: 0.0,
    sunbeams: 0.35,
    brightness: 1.0
  },
  {
    id: "maghrib",
    icon: "🌆",
    skyTint: "rgba(116, 48, 132, 0.30)",
    warmTint: "rgba(255, 146, 68, 0.22)",
    lanternGlow: 0.95,
    stars: 0.35,
    moon: 0.65,
    sunbeams: 0.15,
    brightness: 0.94
  },
  {
    id: "isha",
    icon: "🌙",
    skyTint: "rgba(14, 24, 68, 0.50)",
    warmTint: "rgba(56, 36, 108, 0.20)",
    lanternGlow: 1.25,
    stars: 0.95,
    moon: 1.0,
    sunbeams: 0.0,
    brightness: 0.78
  }
];

export const ZONES = {
  courtyard: {
    id: "courtyard",
    icon: "🕌",
    bg: "assets/zone_courtyard.jpg",
    walkBounds: { minX: 0.09, maxX: 0.91, minY: 0.66, maxY: 0.92 },
    spawn: { x: 0.32, y: 0.84 },
    lanterns: [
      { x: 0.074, y: 0.39, r: 0.10 },
      { x: 0.948, y: 0.39, r: 0.10 }
    ],
    waterZones: [
      { x: 0.56, y: 0.71, rx: 0.14, ry: 0.045 }
    ],
    particles: "fireflies",
    npcs: [
      { id: "elder", x: 0.24, y: 0.74, gender: "male", heritage: "arab", outfit: "scholar_cloak", action: "elder_blessing", badge: "✨" }
    ],
    hasCat: true
  },
  home: {
    id: "home",
    icon: "🏡",
    bg: "assets/zone_home.jpg",
    walkBounds: { minX: 0.16, maxX: 0.86, minY: 0.68, maxY: 0.92 },
    spawn: { x: 0.48, y: 0.84 },
    lanterns: [
      { x: 0.138, y: 0.25, r: 0.11 },
      { x: 0.742, y: 0.23, r: 0.10 }
    ],
    waterZones: [],
    particles: "steam_home",
    npcs: [],
    hasCat: true
  },
  bazaar: {
    id: "bazaar",
    icon: "🏺",
    bg: "assets/zone_bazaar.jpg",
    walkBounds: { minX: 0.28, maxX: 0.73, minY: 0.65, maxY: 0.92 },
    spawn: { x: 0.48, y: 0.85 },
    lanterns: [
      { x: 0.05, y: 0.36, r: 0.09 },
      { x: 0.118, y: 0.39, r: 0.085 },
      { x: 0.758, y: 0.45, r: 0.085 },
      { x: 0.928, y: 0.34, r: 0.105 }
    ],
    waterZones: [],
    particles: "spice_motes",
    npcs: [
      { id: "merchant", x: 0.66, y: 0.75, gender: "male", heritage: "persian", outfit: "crimson_bazaar", action: "open_bazaar", badge: "🪙" }
    ]
  },
  madrasa: {
    id: "madrasa",
    icon: "📚",
    bg: "assets/zone_madrasa.jpg",
    walkBounds: { minX: 0.15, maxX: 0.88, minY: 0.71, maxY: 0.93 },
    spawn: { x: 0.46, y: 0.84 },
    lanterns: [
      { x: 0.178, y: 0.24, r: 0.095 },
      { x: 0.395, y: 0.31, r: 0.08 },
      { x: 0.532, y: 0.40, r: 0.075 },
      { x: 0.623, y: 0.37, r: 0.08 },
      { x: 0.848, y: 0.22, r: 0.10 }
    ],
    waterZones: [],
    particles: "golden_dust",
    npcs: [
      { id: "scholar", x: 0.30, y: 0.76, gender: "female", heritage: "turkish", outfit: "sapphire_silk", action: "open_madrasa", badge: "📖" }
    ]
  },
  garden: {
    id: "garden",
    icon: "🌹",
    bg: "assets/zone_garden.jpg",
    walkBounds: { minX: 0.28, maxX: 0.85, minY: 0.63, maxY: 0.92 },
    spawn: { x: 0.46, y: 0.84 },
    lanterns: [
      { x: 0.53, y: 0.37, r: 0.065 },
      { x: 0.60, y: 0.34, r: 0.07 },
      { x: 0.695, y: 0.29, r: 0.08 },
      { x: 0.725, y: 0.29, r: 0.08 },
      { x: 0.865, y: 0.21, r: 0.095 },
      { x: 0.938, y: 0.22, r: 0.095 }
    ],
    waterZones: [
      { x: 0.23, y: 0.64, rx: 0.09, ry: 0.06 }
    ],
    particles: "rose_petals",
    npcs: [],
    hasHorses: true
  },
  mosque: {
    id: "mosque",
    icon: "🌙",
    bg: "assets/zone_mosque.jpg",
    walkBounds: { minX: 0.12, maxX: 0.88, minY: 0.73, maxY: 0.93 },
    spawn: { x: 0.45, y: 0.85 },
    lanterns: [
      { x: 0.165, y: 0.41, r: 0.10 },
      { x: 0.085, y: 0.52, r: 0.075 },
      { x: 0.46, y: 0.60, r: 0.07 },
      { x: 0.545, y: 0.60, r: 0.07 },
      { x: 0.925, y: 0.50, r: 0.10 }
    ],
    waterZones: [],
    particles: "jasmine_petals",
    npcs: [
      { id: "imam", x: 0.65, y: 0.78, gender: "male", heritage: "arab", outfit: "ivory_nikah", action: "open_nikah", badge: "💍" }
    ]
  }
};

export const HERITAGES = [
  { id: "arab", skin: "#d9a27c", skinShadow: "#b87e58", hair: "#1f1815", brow: "#231a16", blush: "rgba(218,118,108,0.28)" },
  { id: "south_asian", skin: "#b87d56", skinShadow: "#965e3b", hair: "#151212", brow: "#191515", blush: "rgba(196,95,85,0.26)" },
  { id: "southeast_asian", skin: "#cc966e", skinShadow: "#aa744e", hair: "#191514", brow: "#1d1816", blush: "rgba(215,112,102,0.26)" },
  { id: "east_asian", skin: "#f0c9ad", skinShadow: "#d4a688", hair: "#1a1718", brow: "#252020", blush: "rgba(232,135,128,0.28)" },
  { id: "african", skin: "#7a4b32", skinShadow: "#5b3522", hair: "#131010", brow: "#161212", blush: "rgba(166,76,68,0.24)" },
  { id: "turkish", skin: "#e5b999", skinShadow: "#c49474", hair: "#2b2019", brow: "#2e221b", blush: "rgba(226,125,115,0.28)" },
  { id: "persian", skin: "#dfb08c", skinShadow: "#bd8c68", hair: "#1b1615", brow: "#201918", blush: "rgba(222,120,112,0.27)" },
  { id: "central_asian", skin: "#e6be9c", skinShadow: "#c49a77", hair: "#211a17", brow: "#271e1a", blush: "rgba(226,125,118,0.27)" },
  { id: "european", skin: "#f3cdb4", skinShadow: "#d4a98d", hair: "#5a3f28", brow: "#4b3522", blush: "rgba(235,136,130,0.30)" }
];

export const OUTFITS = [
  { id: "emerald_oasis", price: 0, primary: "#106b58", secondary: "#0b463b", trim: "#f2ca6b", accent: "#23b5a4", head: "#0d5748", cape: true, tier: "starter" },
  { id: "royal_agrabah", price: 120, primary: "#1a4d7c", secondary: "#113152", trim: "#f7d47a", accent: "#39c6c6", head: "#153d64", cape: true, tier: "royal" },
  { id: "sapphire_silk", price: 95, primary: "#224a94", secondary: "#162f63", trim: "#ebd086", accent: "#6bc2f2", head: "#1c3c7a", cape: false, tier: "silk" },
  { id: "crimson_bazaar", price: 85, primary: "#9c2838", secondary: "#6b1824", trim: "#f3c764", accent: "#e88a3c", head: "#7d1d2b", cape: false, tier: "bazaar" },
  { id: "ivory_nikah", price: 180, primary: "#f5efe2", secondary: "#dfd3bc", trim: "#e7bf5b", accent: "#b8e3d9", head: "#efe6d4", cape: true, tier: "festive" },
  { id: "sultanate_velvet", price: 165, primary: "#55235e", secondary: "#371540", trim: "#f6d479", accent: "#d9789d", head: "#451b4d", cape: true, tier: "royal" },
  { id: "indigo_linen", price: 0, primary: "#2e4866", secondary: "#1f324a", trim: "#dec17d", accent: "#78a6c8", head: "#253b54", cape: false, tier: "starter" },
  { id: "saffron_desert", price: 75, primary: "#c77d24", secondary: "#915614", trim: "#fae093", accent: "#289990", head: "#a6641a", cape: false, tier: "oasis" },
  { id: "rosewater_eid", price: 145, primary: "#b85673", secondary: "#873851", trim: "#f8dc8c", accent: "#f2b8c6", head: "#9e4460", cape: true, tier: "festive" },
  { id: "scholar_cloak", price: 110, primary: "#1b594b", secondary: "#113b31", trim: "#e5c26b", accent: "#8fd4c1", head: "#15473c", cape: true, tier: "madrasa" },
  { id: "turquoise_majlis", price: 130, primary: "#157f85", secondary: "#0d575c", trim: "#f7d57e", accent: "#6be5e0", head: "#116a70", cape: false, tier: "oasis" },
  { id: "midnight_starlight", price: 210, primary: "#1b244d", secondary: "#101633", trim: "#f9dc84", accent: "#9e85f2", head: "#151c3d", cape: true, tier: "royal" }
];

export const HOME_DECOR = [
  { id: "persian_carpet", price: 65, icon: "🧶", bonus: { adab: 2, barakah: 4 }, pos: { x: 0.49, y: 0.83 }, layer: "floor" },
  { id: "brass_lamp", price: 50, icon: "🏮", bonus: { deen: 2, barakah: 3 }, pos: { x: 0.34, y: 0.72 }, layer: "mid" },
  { id: "velvet_cushions", price: 55, icon: "🛋️", bonus: { adab: 3, barakah: 2 }, pos: { x: 0.25, y: 0.76 }, layer: "mid" },
  { id: "mint_tea_tray", price: 45, icon: "🫖", bonus: { adab: 2, rizq: 2 }, pos: { x: 0.40, y: 0.80 }, layer: "mid" },
  { id: "mashrabiya_screen", price: 95, icon: "🏛️", bonus: { adab: 4, barakah: 5 }, pos: { x: 0.67, y: 0.69 }, layer: "back" },
  { id: "rose_vases", price: 40, icon: "🌹", bonus: { adab: 2, barakah: 3 }, pos: { x: 0.59, y: 0.74 }, layer: "mid" },
  { id: "iftar_banquet", price: 120, icon: "🍽️", bonus: { barakah: 8, adab: 4 }, pos: { x: 0.55, y: 0.86 }, layer: "front" },
  { id: "astrolabe_shelf", price: 85, icon: "🔭", bonus: { ilm: 5, barakah: 3 }, pos: { x: 0.31, y: 0.66 }, layer: "back" },
  { id: "indoor_fountain", price: 160, icon: "⛲", bonus: { barakah: 10, deen: 4 }, pos: { x: 0.49, y: 0.75 }, layer: "mid" },
  { id: "crescent_tapestry", price: 90, icon: "🌙", bonus: { deen: 4, barakah: 5 }, pos: { x: 0.22, y: 0.53 }, layer: "back" },
  { id: "lantern_garland", price: 75, icon: "✨", bonus: { barakah: 6, adab: 2 }, pos: { x: 0.50, y: 0.16 }, layer: "top" },
  { id: "prayer_nook", price: 80, icon: "🕌", bonus: { deen: 6, barakah: 6 }, pos: { x: 0.76, y: 0.82 }, layer: "floor" }
];

export const RECIPES = [
  { id: "harira", icon: "🥣", rewardGold: 28, energyRestore: 22, barakah: 4, difficulty: 1 },
  { id: "biryani", icon: "🍛", rewardGold: 36, energyRestore: 26, barakah: 5, difficulty: 2 },
  { id: "kabsa", icon: "🍖", rewardGold: 42, energyRestore: 28, barakah: 6, difficulty: 2 },
  { id: "baklava", icon: "🍯", rewardGold: 34, energyRestore: 20, barakah: 5, difficulty: 1 },
  { id: "mint_tea", icon: "🫖", rewardGold: 24, energyRestore: 24, barakah: 4, difficulty: 1 },
  { id: "maqluba", icon: "🥘", rewardGold: 52, energyRestore: 32, barakah: 8, difficulty: 3 }
];

export const BAZAAR_CAREERS = [
  { id: "apprentice", minRizq: 0, payMult: 1.0, badge: "🌱" },
  { id: "artisan", minRizq: 25, payMult: 1.25, badge: "🏺" },
  { id: "merchant", minRizq: 55, payMult: 1.55, badge: "⚖️" },
  { id: "architect", minRizq: 90, payMult: 1.95, badge: "🏛️" }
];

export const BAZAAR_GOODS = [
  { id: "saffron", icon: "🌼", color: "#e8a027" },
  { id: "silk", icon: "🧣", color: "#1c9ea8" },
  { id: "lantern", icon: "🏮", color: "#f2c652" },
  { id: "dates", icon: "🌴", color: "#a85a2a" },
  { id: "rosewater", icon: "🌹", color: "#d65a7a" }
];

export const PROSPECTS = [
  { id: "amina", gender: "female", heritage: "arab", outfit: "emerald_oasis", vocation: "madrasa_teacher", mahr: 120 },
  { id: "zainab", gender: "female", heritage: "turkish", outfit: "rosewater_eid", vocation: "calligrapher", mahr: 140 },
  { id: "hana", gender: "female", heritage: "southeast_asian", outfit: "turquoise_majlis", vocation: "herbalist", mahr: 110 },
  { id: "tariq", gender: "male", heritage: "persian", outfit: "royal_agrabah", vocation: "architect", mahr: 130 },
  { id: "yusuf", gender: "male", heritage: "south_asian", outfit: "scholar_cloak", vocation: "physician", mahr: 125 },
  { id: "bilal", gender: "male", heritage: "african", outfit: "saffron_desert", vocation: "spice_merchant", mahr: 115 }
];

export const PARENTING_MILESTONES = [
  { id: "naming", icon: "🌙", cost: 40, barakah: 12, deen: 4 },
  { id: "bismillah", icon: "📖", cost: 50, barakah: 15, ilm: 6 },
  { id: "eid_feast", icon: "🏮", cost: 70, barakah: 20, adab: 6 }
];

export const SPRITE_OUTFIT_MAP = {
  "emerald_oasis": {
    "f": "sprite_f_emerald",
    "m": "sprite_m_royal",
    "aura": "rgba(35, 181, 164, 0.28)"
  },
  "royal_agrabah": {
    "f": "sprite_f_royal",
    "m": "sprite_m_royal",
    "aura": "rgba(247, 212, 122, 0.36)",
    "sparkle": true
  },
  "sapphire_silk": {
    "f": "sprite_f_sapphire",
    "m": "sprite_m_indigo",
    "aura": "rgba(107, 194, 242, 0.28)"
  },
  "crimson_bazaar": {
    "f": "sprite_f_emerald",
    "m": "sprite_m_crimson",
    "aura": "rgba(232, 90, 80, 0.30)",
    "filter": "sepia(0.10) saturate(1.12)"
  },
  "ivory_nikah": {
    "f": "sprite_f_nikah",
    "m": "sprite_m_royal",
    "aura": "rgba(255, 244, 210, 0.44)",
    "sparkle": true,
    "filter": "brightness(1.04)"
  },
  "sultanate_velvet": {
    "f": "sprite_f_sapphire",
    "m": "sprite_m_crimson",
    "aura": "rgba(217, 120, 180, 0.34)",
    "sparkle": true,
    "filter": "contrast(1.05) saturate(1.10)"
  },
  "indigo_linen": {
    "f": "sprite_f_sapphire",
    "m": "sprite_m_indigo",
    "aura": "rgba(120, 166, 200, 0.24)"
  },
  "saffron_desert": {
    "f": "sprite_f_royal",
    "m": "sprite_m_crimson",
    "aura": "rgba(245, 184, 72, 0.34)",
    "filter": "sepia(0.14) saturate(1.16) brightness(1.02)"
  },
  "rosewater_eid": {
    "f": "sprite_f_nikah",
    "m": "sprite_m_crimson",
    "aura": "rgba(242, 152, 182, 0.38)",
    "sparkle": true
  },
  "scholar_cloak": {
    "f": "sprite_f_emerald",
    "m": "sprite_npc_scholar",
    "aura": "rgba(143, 212, 193, 0.28)"
  },
  "turquoise_majlis": {
    "f": "sprite_f_royal",
    "m": "sprite_m_indigo",
    "aura": "rgba(107, 229, 224, 0.34)"
  },
  "midnight_starlight": {
    "f": "sprite_f_sapphire",
    "m": "sprite_m_royal",
    "aura": "rgba(158, 133, 242, 0.42)",
    "sparkle": true,
    "filter": "brightness(0.95) contrast(1.06) saturate(1.12)"
  }
};
