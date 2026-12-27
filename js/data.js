// Muslim Life v6 — Istanbul & Marrakech Boutique Villa 10-Zone World Data (Strict Halal)

export const PRAYER_TIMES = [
  { id: "fajr", icon: "🌅", skyTint: "rgba(38, 64, 118, 0.24)", warmTint: "rgba(218, 146, 122, 0.14)", sunbeams: 0.15, stars: 0.35, moon: 0.4, lanternGlow: 0.52 },
  { id: "dhuhr", icon: "☀️", skyTint: "rgba(255, 248, 232, 0.04)", warmTint: "rgba(255, 236, 198, 0.05)", sunbeams: 0.85, stars: 0, moon: 0, lanternGlow: 0.14 },
  { id: "asr", icon: "🌤️", skyTint: "rgba(235, 178, 96, 0.08)", warmTint: "rgba(244, 192, 112, 0.10)", sunbeams: 0.72, stars: 0, moon: 0, lanternGlow: 0.30 },
  { id: "maghrib", icon: "🌆", skyTint: "rgba(116, 52, 92, 0.24)", warmTint: "rgba(226, 122, 84, 0.18)", sunbeams: 0.12, stars: 0.38, moon: 0.65, lanternGlow: 0.78 },
  { id: "isha", icon: "🌙", skyTint: "rgba(12, 24, 52, 0.46)", warmTint: "rgba(24, 44, 84, 0.28)", sunbeams: 0, stars: 0.92, moon: 0.95, lanternGlow: 1.0 }
];

export const ZONES = {
  courtyard: {
    id: "courtyard",
    icon: "🏡",
    district: "villa",
    bg: "./assets/zone_courtyard.jpg",
    walkBounds: { minX: 0.12, maxX: 0.88, minY: 0.67, maxY: 0.92 },
    spawn: { x: 0.34, y: 0.84 },
    scaleRange: [0.80, 1.06],
    lanterns: [{ x: 0.17, y: 0.30, r: 0.09 }, { x: 0.83, y: 0.30, r: 0.09 }, { x: 0.50, y: 0.26, r: 0.08 }],
    waterZones: [{ x: 0.50, y: 0.62, rx: 0.12, ry: 0.04 }],
    particles: "golden_motes",
    hasCat: true,
    npcs: [
      { id: "elder", x: 0.22, y: 0.76, gender: "male", heritage: "turkish", outfit: "scholar_cloak", action: "elder_blessing", badge: "✨" }
    ]
  },
  home: {
    id: "home",
    icon: "🛋️",
    district: "villa",
    bg: "./assets/zone_home.jpg",
    walkBounds: { minX: 0.16, maxX: 0.84, minY: 0.70, maxY: 0.91 },
    spawn: { x: 0.46, y: 0.84 },
    scaleRange: [0.84, 1.06],
    lanterns: [{ x: 0.35, y: 0.24, r: 0.08 }, { x: 0.76, y: 0.28, r: 0.08 }],
    waterZones: [],
    particles: "steam_home",
    hasDecor: true,
    hasCat: true,
    npcs: []
  },
  cafe: {
    id: "cafe",
    icon: "☕",
    district: "coast",
    bg: "./assets/zone_cafe.jpg",
    walkBounds: { minX: 0.14, maxX: 0.86, minY: 0.69, maxY: 0.92 },
    spawn: { x: 0.34, y: 0.84 },
    scaleRange: [0.80, 1.05],
    lanterns: [{ x: 0.24, y: 0.26, r: 0.09 }, { x: 0.48, y: 0.28, r: 0.08 }],
    waterZones: [{ x: 0.82, y: 0.56, rx: 0.13, ry: 0.035 }],
    particles: "sea_breeze",
    npcs: [
      { id: "barista", x: 0.64, y: 0.77, gender: "male", heritage: "turkish", outfit: "crimson_bazaar", action: "open_cafe", badge: "☕" }
    ]
  },
  bazaar: {
    id: "bazaar",
    icon: "🏺",
    district: "market",
    bg: "./assets/zone_bazaar.jpg",
    walkBounds: { minX: 0.12, maxX: 0.88, minY: 0.69, maxY: 0.92 },
    spawn: { x: 0.34, y: 0.84 },
    scaleRange: [0.78, 1.05],
    lanterns: [{ x: 0.22, y: 0.32, r: 0.08 }, { x: 0.50, y: 0.30, r: 0.08 }, { x: 0.78, y: 0.32, r: 0.08 }],
    waterZones: [],
    particles: "golden_motes",
    npcs: [
      { id: "merchant", x: 0.68, y: 0.77, gender: "male", heritage: "arab", outfit: "crimson_bazaar", action: "open_bazaar", badge: "🪙" }
    ]
  },
  madrasa: {
    id: "madrasa",
    icon: "📚",
    district: "culture",
    bg: "./assets/zone_madrasa.jpg",
    walkBounds: { minX: 0.15, maxX: 0.85, minY: 0.68, maxY: 0.91 },
    spawn: { x: 0.54, y: 0.83 },
    scaleRange: [0.82, 1.05],
    lanterns: [{ x: 0.28, y: 0.25, r: 0.09 }, { x: 0.72, y: 0.25, r: 0.09 }],
    waterZones: [],
    particles: "light_beams",
    npcs: [
      { id: "scholar", x: 0.28, y: 0.76, gender: "male", heritage: "turkish", outfit: "scholar_cloak", action: "open_madrasa", badge: "📖" }
    ]
  },
  garden: {
    id: "garden",
    icon: "🐎",
    district: "estate",
    bg: "./assets/zone_garden.jpg",
    walkBounds: { minX: 0.12, maxX: 0.88, minY: 0.68, maxY: 0.92 },
    spawn: { x: 0.28, y: 0.84 },
    scaleRange: [0.78, 1.04],
    lanterns: [{ x: 0.18, y: 0.34, r: 0.08 }, { x: 0.44, y: 0.34, r: 0.08 }],
    waterZones: [],
    particles: "rose_petals",
    hasHorses: true,
    npcs: []
  },
  harbor: {
    id: "harbor",
    icon: "⛵",
    district: "coast",
    bg: "./assets/zone_harbor.jpg",
    walkBounds: { minX: 0.12, maxX: 0.70, minY: 0.68, maxY: 0.92 },
    spawn: { x: 0.36, y: 0.84 },
    scaleRange: [0.78, 1.05],
    lanterns: [{ x: 0.20, y: 0.34, r: 0.09 }, { x: 0.52, y: 0.46, r: 0.08 }],
    waterZones: [{ x: 0.78, y: 0.68, rx: 0.16, ry: 0.05 }],
    particles: "sea_breeze",
    npcs: [
      { id: "sailor", x: 0.24, y: 0.76, gender: "male", heritage: "turkish", outfit: "indigo_linen", action: "open_harbor", badge: "⛵" }
    ]
  },
  charity: {
    id: "charity",
    icon: "🤝",
    district: "community",
    bg: "./assets/zone_charity.jpg",
    walkBounds: { minX: 0.14, maxX: 0.86, minY: 0.68, maxY: 0.92 },
    spawn: { x: 0.34, y: 0.84 },
    scaleRange: [0.80, 1.05],
    lanterns: [{ x: 0.26, y: 0.30, r: 0.08 }, { x: 0.76, y: 0.28, r: 0.09 }],
    waterZones: [{ x: 0.50, y: 0.66, rx: 0.08, ry: 0.028 }],
    particles: "golden_motes",
    npcs: [
      { id: "volunteer", x: 0.68, y: 0.76, gender: "female", heritage: "arab", outfit: "emerald_oasis", action: "open_charity", badge: "🤝" }
    ]
  },
  studio: {
    id: "studio",
    icon: "🏛️",
    district: "career",
    bg: "./assets/zone_studio.jpg",
    walkBounds: { minX: 0.14, maxX: 0.86, minY: 0.69, maxY: 0.91 },
    spawn: { x: 0.34, y: 0.84 },
    scaleRange: [0.82, 1.05],
    lanterns: [{ x: 0.30, y: 0.22, r: 0.08 }, { x: 0.76, y: 0.24, r: 0.09 }],
    waterZones: [],
    particles: "light_beams",
    npcs: [
      { id: "mentor", x: 0.70, y: 0.76, gender: "male", heritage: "turkish", outfit: "scholar_cloak", action: "open_studio", badge: "💼" }
    ]
  },
  mosque: {
    id: "mosque",
    icon: "🕌",
    district: "sanctuary",
    bg: "./assets/zone_mosque.jpg",
    walkBounds: { minX: 0.14, maxX: 0.86, minY: 0.68, maxY: 0.92 },
    spawn: { x: 0.34, y: 0.84 },
    scaleRange: [0.78, 1.05],
    lanterns: [{ x: 0.30, y: 0.32, r: 0.09 }, { x: 0.70, y: 0.32, r: 0.09 }],
    waterZones: [{ x: 0.50, y: 0.68, rx: 0.12, ry: 0.035 }],
    particles: "jasmine_petals",
    npcs: [
      { id: "imam", x: 0.78, y: 0.81, gender: "male", heritage: "arab", outfit: "scholar_cloak", action: "open_nikah", badge: "💍" }
    ]
  }
};

export const CAFE_MENU = [
  { id: "turkish_coffee", icon: "☕", gold: 24, adab: 2, energy: 14, barakah: 2 },
  { id: "mint_tea", icon: "🫖", gold: 20, adab: 2, energy: 18, barakah: 3 },
  { id: "baklava", icon: "🍯", gold: 32, adab: 3, energy: 12, barakah: 2 },
  { id: "rose_latte", icon: "🌹", gold: 28, adab: 3, energy: 16, barakah: 3 }
];

export const HARBOR_REFLECTIONS = [
  { id: "sea_gratitude", icon: "🌊", energy: 22, adab: 3, deen: 2, barakah: 4 },
  { id: "sunset_sail", icon: "⛵", energy: 18, adab: 4, deen: 1, barakah: 4 },
  { id: "olive_breeze", icon: "🌿", energy: 26, adab: 2, deen: 2, barakah: 3 },
  { id: "spouse_stroll", icon: "🤍", energy: 24, adab: 5, deen: 3, barakah: 8, requiresSpouse: true }
];

export const CHARITY_PROJECTS = [
  { id: "iftar_box", icon: "📦", cost: 35, barakah: 10, deen: 4, adab: 3 },
  { id: "olive_dates", icon: "🫒", cost: 50, barakah: 14, deen: 5, adab: 4 },
  { id: "student_books", icon: "📚", cost: 75, barakah: 20, deen: 6, ilm: 4, adab: 4 },
  { id: "water_fountain", icon: "⛲", cost: 130, barakah: 36, deen: 10, adab: 8 }
];

export const CAREER_TIERS = [
  { id: "apprentice", icon: "✏️", minRizq: 0, payBonus: 0 },
  { id: "junior_designer", icon: "📐", minRizq: 22, payBonus: 18 },
  { id: "boutique_manager", icon: "🏡", minRizq: 36, payBonus: 36 },
  { id: "brand_founder", icon: "✨", minRizq: 52, payBonus: 58 },
  { id: "oasis_visionary", icon: "🌍", minRizq: 72, payBonus: 85 }
];

export const STUDIO_PROJECTS = [
  { id: "riad_sketch", icon: "📐", energyCost: 14, baseGold: 42, rizq: 3, ilm: 2, barakah: 2 },
  { id: "modest_lookbook", icon: "🧵", energyCost: 18, baseGold: 56, rizq: 4, adab: 2, barakah: 3 },
  { id: "halal_brand_pitch", icon: "💼", energyCost: 22, baseGold: 72, rizq: 5, ilm: 3, barakah: 4 }
];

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
  { id: "emerald_oasis", price: 0, primary: "#6e8462", secondary: "#4f6246", trim: "#e7d2a4", accent: "#f4ede0", head: "#efe7d6", cape: false, tier: "starter" },
  { id: "royal_agrabah", price: 120, primary: "#b86445", secondary: "#8d4930", trim: "#e8ca8a", accent: "#f2e5d3", head: "#e5cfb6", cape: false, tier: "boutique" },
  { id: "sapphire_silk", price: 95, primary: "#1e3a5f", secondary: "#142742", trim: "#d7c39c", accent: "#dbe2ea", head: "#c8cfd8", cape: false, tier: "istanbul" },
  { id: "crimson_bazaar", price: 85, primary: "#556846", secondary: "#3b4930", trim: "#e2cba0", accent: "#f1ece1", head: "#47573a", cape: false, tier: "smart" },
  { id: "ivory_nikah", price: 180, primary: "#f6f1e7", secondary: "#e3d9c6", trim: "#e3c57b", accent: "#d4e8e0", head: "#f2ece0", cape: true, tier: "festive" },
  { id: "sultanate_velvet", price: 165, primary: "#224d4a", secondary: "#163432", trim: "#e3c57d", accent: "#88c2b9", head: "#1c403e", cape: false, tier: "boutique" },
  { id: "indigo_linen", price: 0, primary: "#1d3557", secondary: "#13243d", trim: "#dec690", accent: "#f1ebe0", head: "#182d4a", cape: false, tier: "starter" },
  { id: "saffron_desert", price: 75, primary: "#c8a986", secondary: "#a48462", trim: "#f3e3c2", accent: "#2d5f5d", head: "#b59573", cape: false, tier: "resort" },
  { id: "rosewater_eid", price: 145, primary: "#b97378", secondary: "#915358", trim: "#f2d89f", accent: "#f5e3e6", head: "#a76267", cape: false, tier: "festive" },
  { id: "scholar_cloak", price: 110, primary: "#1d4b46", secondary: "#133330", trim: "#dec17d", accent: "#9bc9bf", head: "#183e3a", cape: false, tier: "library" },
  { id: "turquoise_majlis", price: 130, primary: "#1b7a7e", secondary: "#125457", trim: "#edd28e", accent: "#96dedd", head: "#166568", cape: false, tier: "coast" },
  { id: "midnight_crescent", price: 195, primary: "#1b2840", secondary: "#111a2c", trim: "#e7c97e", accent: "#6eb2be", head: "#162236", cape: false, tier: "evening" }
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


// ===== v6.1 Bustling City Edition: 32 Living Townspeople, 12 Daily Errands, 7-Day Calendar & Friday Jumu'ah =====

export const WEEKDAYS = [
  { id: "sat", isJumuah: false },
  { id: "sun", isJumuah: false },
  { id: "mon", isJumuah: false },
  { id: "tue", isJumuah: false },
  { id: "wed", isJumuah: false },
  { id: "thu", isJumuah: false },
  { id: "fri", isJumuah: true }
];

// Day 1 starts on Wednesday (index 4) so players naturally experience Friday Jumu'ah on Day 3!
export function getWeekdayIndex(totalDays = 1) {
  return ((Math.max(1, totalDays) - 1) + 4) % 7;
}

export function isJumuahDay(totalDays = 1) {
  return WEEKDAYS[getWeekdayIndex(totalDays)].isJumuah;
}

export function daysUntilJumuah(totalDays = 1) {
  const idx = getWeekdayIndex(totalDays);
  return idx === 6 ? 0 : 6 - idx;
}

export function getFriendshipLevel(xp = 0) {
  if (xp >= 80) return 5;
  if (xp >= 60) return 4;
  if (xp >= 40) return 3;
  if (xp >= 20) return 2;
  return 1;
}

export const TOWNSPEOPLE = [
  // Riad Courtyard (4 NPCs)
  { id: "ibrahim", zone: "courtyard", x: 0.19, y: 0.76, wander: false, gender: "male", heritage: "turkish", outfit: "scholar_cloak", spriteKey: "sprite_npc_scholar", tintFilter: "", action: "elder_blessing", badge: "✨", isElder: true },
  { id: "fatimah", zone: "courtyard", x: 0.78, y: 0.77, wander: true, gender: "female", heritage: "arab", outfit: "ivory_nikah", spriteKey: "sprite_f_nikah", tintFilter: "sepia(0.08) brightness(0.98)", badge: "🫖", isElder: true },
  { id: "layla", zone: "courtyard", x: 0.56, y: 0.80, wander: true, gender: "female", heritage: "east_asian", outfit: "emerald_oasis", spriteKey: "sprite_h_f_east_asian", tintFilter: "hue-rotate(12deg) saturate(1.06)", badge: "🎨" },
  { id: "omar", zone: "courtyard", x: 0.42, y: 0.73, wander: true, gender: "male", heritage: "southeast_asian", outfit: "indigo_linen", spriteKey: "sprite_h_m_southeast_asian", tintFilter: "hue-rotate(-10deg) saturate(1.04)", badge: "🌿", fridayCongregant: true },

  // Bosphorus Terrace Cafe (4 NPCs)
  { id: "kerem", zone: "cafe", x: 0.66, y: 0.76, wander: false, gender: "male", heritage: "turkish", outfit: "crimson_bazaar", spriteKey: "sprite_npc_merchant", tintFilter: "", action: "open_cafe", badge: "☕" },
  { id: "bilal", zone: "cafe", x: 0.23, y: 0.78, wander: true, gender: "male", heritage: "african", outfit: "saffron_desert", spriteKey: "sprite_h_m_african", tintFilter: "sepia(0.10) saturate(1.08)", badge: "🫘", isProspect: true, fridayCongregant: true },
  { id: "maryam", zone: "cafe", x: 0.48, y: 0.81, wander: true, gender: "female", heritage: "persian", outfit: "royal_agrabah", spriteKey: "sprite_h_f_persian", tintFilter: "hue-rotate(8deg) saturate(1.05)", badge: "📸" },
  { id: "nadia", zone: "cafe", x: 0.80, y: 0.79, wander: false, gender: "female", heritage: "arab", outfit: "sapphire_silk", spriteKey: "sprite_f_sapphire", tintFilter: "brightness(1.03) saturate(1.05)", badge: "🥐" },

  // Artisan Souk (4 NPCs)
  { id: "hassan", zone: "bazaar", x: 0.68, y: 0.76, wander: false, gender: "male", heritage: "arab", outfit: "crimson_bazaar", spriteKey: "sprite_npc_merchant", tintFilter: "hue-rotate(-8deg) contrast(1.03)", action: "open_bazaar", badge: "🏺" },
  { id: "zainab", zone: "bazaar", x: 0.22, y: 0.77, wander: true, gender: "female", heritage: "turkish", outfit: "rosewater_eid", spriteKey: "sprite_f_nikah", tintFilter: "hue-rotate(-10deg) saturate(1.08)", badge: "✒️", isProspect: true },
  { id: "safiyya", zone: "bazaar", x: 0.46, y: 0.82, wander: true, gender: "female", heritage: "southeast_asian", outfit: "emerald_oasis", spriteKey: "sprite_h_f_southeast_asian", tintFilter: "hue-rotate(-14deg) brightness(1.02)", badge: "🧵" },
  { id: "rashid", zone: "bazaar", x: 0.82, y: 0.80, wander: true, gender: "male", heritage: "persian", outfit: "royal_agrabah", spriteKey: "sprite_h_m_persian", tintFilter: "sepia(0.06) contrast(1.03)", badge: "🧶", fridayCongregant: true },

  // House of Wisdom Library (4 NPCs)
  { id: "salma", zone: "madrasa", x: 0.26, y: 0.76, wander: false, gender: "female", heritage: "turkish", outfit: "sapphire_silk", spriteKey: "sprite_f_sapphire", tintFilter: "", action: "open_madrasa", badge: "📖" },
  { id: "amina", zone: "madrasa", x: 0.74, y: 0.78, wander: true, gender: "female", heritage: "south_asian", outfit: "emerald_oasis", spriteKey: "sprite_h_f_south_asian", tintFilter: "brightness(1.03)", badge: "📚", isProspect: true },
  { id: "hamza", zone: "madrasa", x: 0.44, y: 0.74, wander: true, gender: "male", heritage: "south_asian", outfit: "indigo_linen", spriteKey: "sprite_h_m_south_asian", tintFilter: "hue-rotate(10deg) saturate(1.06)", badge: "🩺", fridayCongregant: true },
  { id: "idris", zone: "madrasa", x: 0.62, y: 0.83, wander: false, gender: "male", heritage: "central_asian", outfit: "scholar_cloak", spriteKey: "sprite_npc_scholar", tintFilter: "sepia(0.08) contrast(1.04)", badge: "🏛️" },

  // Olive Grove & Equestrian Club (3 NPCs + 2 Arabian Horses)
  { id: "farooq", zone: "garden", x: 0.22, y: 0.77, wander: true, gender: "male", heritage: "arab", outfit: "crimson_bazaar", spriteKey: "sprite_m_crimson", tintFilter: "", badge: "🐎" },
  { id: "hana", zone: "garden", x: 0.56, y: 0.75, wander: true, gender: "female", heritage: "southeast_asian", outfit: "turquoise_majlis", spriteKey: "sprite_h_f_southeast_asian", tintFilter: "hue-rotate(-14deg) saturate(1.08)", badge: "🌿", isProspect: true },
  { id: "sami", zone: "garden", x: 0.78, y: 0.80, wander: true, gender: "male", heritage: "european", outfit: "royal_agrabah", spriteKey: "sprite_h_m_european", tintFilter: "hue-rotate(12deg) brightness(1.02)", badge: "🫒" },

  // Seaside Promenade & Harbor (3 NPCs)
  { id: "murat", zone: "harbor", x: 0.20, y: 0.76, wander: false, gender: "male", heritage: "turkish", outfit: "indigo_linen", spriteKey: "sprite_m_indigo", tintFilter: "", action: "open_harbor", badge: "⛵" },
  { id: "yasmin", zone: "harbor", x: 0.48, y: 0.75, wander: true, gender: "female", heritage: "european", outfit: "royal_agrabah", spriteKey: "sprite_h_f_european", tintFilter: "hue-rotate(16deg) brightness(1.03)", badge: "🖌️" },
  { id: "kareem", zone: "harbor", x: 0.62, y: 0.83, wander: true, gender: "male", heritage: "arab", outfit: "saffron_desert", spriteKey: "sprite_npc_merchant", tintFilter: "hue-rotate(14deg) saturate(1.04)", badge: "🐟", fridayCongregant: true },

  // Sadaqah Community Center (3 NPCs)
  { id: "aisha", zone: "charity", x: 0.68, y: 0.76, wander: false, gender: "female", heritage: "african", outfit: "emerald_oasis", spriteKey: "sprite_h_f_african", tintFilter: "", action: "open_charity", badge: "🤝" },
  { id: "yusuf", zone: "charity", x: 0.24, y: 0.77, wander: true, gender: "male", heritage: "south_asian", outfit: "scholar_cloak", spriteKey: "sprite_h_m_south_asian", tintFilter: "hue-rotate(-10deg) brightness(1.03)", badge: "🩺", isProspect: true },
  { id: "zayd_vol", zone: "charity", x: 0.48, y: 0.82, wander: true, gender: "male", heritage: "east_asian", outfit: "crimson_bazaar", spriteKey: "sprite_h_m_east_asian", tintFilter: "hue-rotate(12deg) saturate(1.05)", badge: "📦", fridayCongregant: true },

  // Career & Business Studio (3 NPCs)
  { id: "selim", zone: "studio", x: 0.72, y: 0.76, wander: false, gender: "male", heritage: "turkish", outfit: "scholar_cloak", spriteKey: "sprite_npc_scholar", tintFilter: "contrast(1.05)", action: "open_studio", badge: "🏛️" },
  { id: "tariq", zone: "studio", x: 0.24, y: 0.78, wander: true, gender: "male", heritage: "persian", outfit: "royal_agrabah", spriteKey: "sprite_h_m_persian", tintFilter: "", badge: "📐", isProspect: true },
  { id: "noor", zone: "studio", x: 0.50, y: 0.81, wander: true, gender: "female", heritage: "arab", outfit: "sapphire_silk", spriteKey: "sprite_f_sapphire", tintFilter: "hue-rotate(-12deg) saturate(1.06)", badge: "💼" },

  // Grand Marble Mosque (4 Regular NPCs + 6 Friday Congregants on Fridays = 10!)
  { id: "abdullah", zone: "mosque", x: 0.76, y: 0.78, wander: false, gender: "male", heritage: "arab", outfit: "scholar_cloak", spriteKey: "sprite_npc_scholar", tintFilter: "", action: "open_jumuah", badge: "🕌", isElder: true },
  { id: "bilal_efendi", zone: "mosque", x: 0.22, y: 0.76, wander: false, gender: "male", heritage: "turkish", outfit: "indigo_linen", spriteKey: "sprite_m_indigo", tintFilter: "brightness(1.03)", action: "open_nikah", badge: "💍" },
  { id: "mustafa", zone: "mosque", x: 0.44, y: 0.75, wander: true, gender: "male", heritage: "turkish", outfit: "scholar_cloak", spriteKey: "sprite_npc_scholar", tintFilter: "sepia(0.10) brightness(0.98)", badge: "📿", isElder: true },
  { id: "khadijah", zone: "mosque", x: 0.60, y: 0.82, wander: true, gender: "female", heritage: "arab", outfit: "ivory_nikah", spriteKey: "sprite_f_nikah", tintFilter: "", badge: "🤍" }
];

// Sync ZONES[id].npcs directly from TOWNSPEOPLE so every zone displays its living residents
for (const zid of Object.keys(ZONES)) {
  ZONES[zid].npcs = TOWNSPEOPLE.filter((n) => n.zone === zid);
}

// 12 Rotating City-Wide Daily Errands
export const DAILY_ERRANDS = [
  { id: "mint_tea_delivery", icon: "🫖", giverId: "kerem", targetId: "ibrahim", targetZone: "courtyard", rewardGold: 38, rewardAdab: 3, rewardBarakah: 5, rewardXp: 16 },
  { id: "olive_figs", icon: "🫒", giverId: "sami", targetId: "fatimah", targetZone: "courtyard", rewardGold: 36, rewardAdab: 3, rewardBarakah: 5, rewardXp: 16 },
  { id: "library_manuscript", icon: "📚", giverId: "salma", targetId: "selim", targetZone: "studio", rewardGold: 42, rewardAdab: 2, rewardBarakah: 6, rewardXp: 18 },
  { id: "sadaqah_parcel", icon: "📦", giverId: "aisha", targetId: "mustafa", targetZone: "mosque", rewardGold: 40, rewardAdab: 4, rewardBarakah: 8, rewardXp: 18 },
  { id: "ceramic_cups", icon: "🏺", giverId: "hassan", targetId: "kerem", targetZone: "cafe", rewardGold: 44, rewardAdab: 3, rewardBarakah: 5, rewardXp: 16 },
  { id: "calligraphy_scroll", icon: "✒️", giverId: "zainab", targetId: "abdullah", targetZone: "mosque", rewardGold: 48, rewardAdab: 4, rewardBarakah: 8, rewardXp: 18 },
  { id: "herb_bouquet", icon: "🌿", giverId: "hana", targetId: "nadia", targetZone: "cafe", rewardGold: 36, rewardAdab: 3, rewardBarakah: 5, rewardXp: 16 },
  { id: "seaside_sketch", icon: "🖌️", giverId: "yasmin", targetId: "layla", targetZone: "courtyard", rewardGold: 38, rewardAdab: 3, rewardBarakah: 5, rewardXp: 16 },
  { id: "medical_kit", icon: "🩺", giverId: "yusuf", targetId: "murat", targetZone: "harbor", rewardGold: 45, rewardAdab: 4, rewardBarakah: 7, rewardXp: 18 },
  { id: "linen_swatch", icon: "🧵", giverId: "safiyya", targetId: "noor", targetZone: "studio", rewardGold: 42, rewardAdab: 3, rewardBarakah: 5, rewardXp: 16 },
  { id: "blueprint_draft", icon: "📐", giverId: "tariq", targetId: "hassan", targetZone: "bazaar", rewardGold: 46, rewardAdab: 3, rewardBarakah: 6, rewardXp: 18 },
  { id: "eid_dates", icon: "🌴", giverId: "bilal", targetId: "khadijah", targetZone: "mosque", rewardGold: 40, rewardAdab: 4, rewardBarakah: 7, rewardXp: 18 }
];

// 6 Rotating Authentic Friday Jumu'ah Khutbah Themes
export const JUMUAH_KHUTBAHS = [
  { id: "shukr", icon: "🌅" },
  { id: "neighbors", icon: "🤝" },
  { id: "honest_rizq", icon: "⚖️" },
  { id: "family_ties", icon: "🏡" },
  { id: "tawakkul", icon: "🌿" },
  { id: "service", icon: "✨" }
];


// Distinct Regional Heritage Sprites (Facial Features + Regional Modest Attire for all 9 Heritages)
export const HERITAGE_SPRITE_MAP = {
  arab: { f: "sprite_f_emerald", m: "sprite_m_royal" },
  turkish: { f: "sprite_f_sapphire", m: "sprite_m_indigo" },
  east_asian: { f: "sprite_h_f_east_asian", m: "sprite_h_m_east_asian" },
  southeast_asian: { f: "sprite_h_f_southeast_asian", m: "sprite_h_m_southeast_asian" },
  south_asian: { f: "sprite_h_f_south_asian", m: "sprite_h_m_south_asian" },
  african: { f: "sprite_h_f_african", m: "sprite_h_m_african" },
  persian: { f: "sprite_h_f_persian", m: "sprite_h_m_persian" },
  central_asian: { f: "sprite_h_f_persian", m: "sprite_h_m_persian" },
  european: { f: "sprite_h_f_european", m: "sprite_h_m_european" }
};

// v6.1 simplified Character Creation: 5 skin-tone / look presets (no country names, no flags)
export const LOOK_PRESETS = [
  { id: "fair", skin: "#f3cdb4", f: "sprite_h_f_european", m: "sprite_h_m_european" },
  { id: "ivory", skin: "#f0c9ad", f: "sprite_h_f_east_asian", m: "sprite_h_m_east_asian" },
  { id: "olive", skin: "#dfb08c", f: "sprite_h_f_persian", m: "sprite_h_m_persian" },
  { id: "tan", skin: "#cc966e", f: "sprite_h_f_southeast_asian", m: "sprite_h_m_southeast_asian" },
  { id: "deep", skin: "#7a4b32", f: "sprite_h_f_african", m: "sprite_h_m_african" }
];

const LEGACY_LOOK_MAP = {
  european: "fair",
  east_asian: "ivory",
  persian: "olive", central_asian: "olive", turkish: "olive", arab: "olive",
  south_asian: "tan", southeast_asian: "tan",
  african: "deep"
};

export function normalizeLookPreset(id) {
  if (LOOK_PRESETS.some((p) => p.id === id)) return id;
  return LEGACY_LOOK_MAP[id] || "olive";
}
