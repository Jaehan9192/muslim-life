// Muslim Life v7.1 — Core World, Wardrobe, Shop, Varied NPCs (Elders/Adults/Kids) & Directional Lighting Data (Strict Halal)

export const PRAYER_TIMES = [
  { id: "fajr",    icon: "🌅", ambient: "rgba(30, 50, 102, 0.24)", warm: "rgba(236, 154, 118, 0.12)", lantern: 0.80, skyTop: "#1a2a50", skyBot: "#536089", shadowX: -14, shadowY: 6,  shadowAlpha: 0.18, shaftAlpha: 0.08 },
  { id: "dhuhr",   icon: "☀️", ambient: "rgba(255, 250, 236, 0.02)", warm: "rgba(255, 240, 200, 0.04)", lantern: 0.10, skyTop: "#62aed6", skyBot: "#cce6f4", shadowX: 5,   shadowY: 7,  shadowAlpha: 0.22, shaftAlpha: 0.16 },
  { id: "asr",     icon: "🌤️", ambient: "rgba(244, 184, 92, 0.07)",  warm: "rgba(248, 196, 108, 0.08)", lantern: 0.30, skyTop: "#5496c2", skyBot: "#ebd3a6", shadowX: 15,  shadowY: 8,  shadowAlpha: 0.24, shaftAlpha: 0.20 },
  { id: "maghrib", icon: "🌆", ambient: "rgba(108, 46, 84, 0.22)",   warm: "rgba(234, 126, 76, 0.15)",  lantern: 0.88, skyTop: "#38254d", skyBot: "#c76c5b", shadowX: 20,  shadowY: 7,  shadowAlpha: 0.16, shaftAlpha: 0.06 },
  { id: "isha",    icon: "🌙", ambient: "rgba(12, 22, 48, 0.40)",    warm: "rgba(26, 44, 84, 0.20)",    lantern: 1.00, skyTop: "#0c152c", skyBot: "#1c3058", shadowX: 0,   shadowY: 4,  shadowAlpha: 0.10, shaftAlpha: 0.00 }
];

export const WEEKDAYS = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];

export const SKIN_TONES = [
  { id: "fair",  skin: "#f6d8c4", shade: "#dfb59c", hair: "#2b211c", brow: "#3a2c24", blush: "rgba(226,132,126,0.28)" },
  { id: "ivory", skin: "#ecc3a1", shade: "#cf9e79", hair: "#221915", brow: "#2e221b", blush: "rgba(218,122,110,0.24)" },
  { id: "olive", skin: "#d6a47c", shade: "#b58059", hair: "#1a1412", brow: "#241b17", blush: "rgba(196,102,88,0.20)" },
  { id: "tan",   skin: "#b67e56", shade: "#925e3b", hair: "#161110", brow: "#1d1614", blush: "rgba(168,84,68,0.18)" },
  { id: "deep",  skin: "#7b4e33", shade: "#5c3621", hair: "#120e0d", brow: "#161110", blush: "rgba(130,62,50,0.16)" }
];

export const COLOR_PALETTES = {
  hijab: [
    { id: "ivory",   hex: "#f3ecdf" }, { id: "sage",    hex: "#6e927f" },
    { id: "emerald", hex: "#1f6b57" }, { id: "rose",    hex: "#c4848c" },
    { id: "sand",    hex: "#c7a982" }, { id: "navy",    hex: "#273f63" },
    { id: "plum",    hex: "#6d3f5e" }, { id: "charcoal",hex: "#363b42" }
  ],
  garment: [
    { id: "emerald", hex: "#1b5e4c" }, { id: "navy",    hex: "#23395b" },
    { id: "cream",   hex: "#e7decb" }, { id: "burgundy",hex: "#6d293a" },
    { id: "sage",    hex: "#587d6b" }, { id: "taupe",   hex: "#8e7b6a" },
    { id: "slate",   hex: "#465a73" }, { id: "midnight",hex: "#222933" }
  ],
  outer: [
    { id: "camel",   hex: "#b89066" }, { id: "cream",   hex: "#efe7d6" },
    { id: "olive",   hex: "#53694e" }, { id: "espresso",hex: "#4b382d" },
    { id: "dusty",   hex: "#9d7a82" }, { id: "teal",    hex: "#265c61" }
  ],
  shoes: [
    { id: "brown",   hex: "#63432d" }, { id: "black",   hex: "#26282c" },
    { id: "tan",     hex: "#a87e55" }, { id: "cream",   hex: "#dfd4c0" },
    { id: "navy",    hex: "#283952" }
  ],
  bag: [
    { id: "camel",   hex: "#a97648" }, { id: "cream",   hex: "#e5dac5" },
    { id: "olive",   hex: "#4e6450" }, { id: "burgundy",hex: "#6b2d3b" },
    { id: "black",   hex: "#2a2d33" }
  ],
  decor: [
    { id: "emerald",    hex: "#1f6f58", accent: "#d4af5f" },
    { id: "sapphire",   hex: "#28557c", accent: "#e5cfa0" },
    { id: "terracotta", hex: "#b25d42", accent: "#f0dcc0" },
    { id: "sage",       hex: "#6a8e79", accent: "#efe6d2" },
    { id: "plum",       hex: "#6d3b57", accent: "#e8c88d" },
    { id: "ivory",      hex: "#dfd3bc", accent: "#9e7c4f" }
  ]
};

export const WARDROBE_CATALOG = {
  female: {
    head: [
      { id: "classic_wrap",  unlocked: true },
      { id: "flowing_shayla",unlocked: true },
      { id: "layered_khimar",unlocked: true },
      { id: "silk_drape",    unlocked: false, shopItemId: "shop_silk_hijab" }
    ],
    main: [
      { id: "classic_abaya", unlocked: true },
      { id: "pleated_maxi",  unlocked: true },
      { id: "tunic_trousers",unlocked: true }
    ],
    outer: [
      { id: "none",          unlocked: true },
      { id: "knit_cardigan", unlocked: true },
      { id: "kimono_abaya",  unlocked: false, shopItemId: "shop_kimono_abaya" }
    ],
    shoes: [
      { id: "leather_flats", unlocked: true },
      { id: "low_loafers",   unlocked: true },
      { id: "ankle_boots",   unlocked: true }
    ],
    bag: [
      { id: "none",          unlocked: true },
      { id: "crossbody",     unlocked: true },
      { id: "woven_tote",    unlocked: true }
    ],
    acc: [
      { id: "none",          unlocked: true },
      { id: "glasses",       unlocked: true },
      { id: "gold_bracelet", unlocked: true },
      { id: "pearl_brooch",  unlocked: false, shopItemId: "shop_pearl_brooch" }
    ]
  },
  male: {
    head: [
      { id: "none",          unlocked: true },
      { id: "kufi_classic",  unlocked: true },
      { id: "royal_kufi",    unlocked: false, shopItemId: "shop_royal_kufi" }
    ],
    main: [
      { id: "classic_thobe", unlocked: true },
      { id: "kurta_trousers",unlocked: true },
      { id: "shirt_trousers",unlocked: true }
    ],
    outer: [
      { id: "none",          unlocked: true },
      { id: "tailored_vest", unlocked: true },
      { id: "open_bisht",    unlocked: false, shopItemId: "shop_eid_bisht" }
    ],
    shoes: [
      { id: "sandals",       unlocked: true },
      { id: "loafers",       unlocked: true },
      { id: "clean_sneakers",unlocked: true }
    ],
    bag: [
      { id: "none",          unlocked: true },
      { id: "satchel",       unlocked: true }
    ],
    acc: [
      { id: "none",          unlocked: true },
      { id: "glasses",       unlocked: true },
      { id: "wrist_tasbih",  unlocked: false, shopItemId: "shop_tasbih" }
    ]
  }
};

export function defaultOutfit(gender = "female") {
  if (gender === "male") {
    return {
      head: "kufi_classic", headColor: "#f3ecdf",
      main: "classic_thobe", mainColor: "#e7decb",
      outer: "tailored_vest", outerColor: "#265c61",
      shoes: "loafers", shoesColor: "#63432d",
      bag: "none", bagColor: "#a97648",
      acc: "none"
    };
  }
  return {
    head: "classic_wrap", headColor: "#f3ecdf",
    main: "classic_abaya", mainColor: "#1b5e4c",
    outer: "none", outerColor: "#b89066",
    shoes: "leather_flats", shoesColor: "#63432d",
    bag: "crossbody", bagColor: "#a97648",
    acc: "none"
  };
}

export function defaultPresets(gender = "female") {
  if (gender === "male") {
    return {
      daily:  { ...defaultOutfit("male"), main: "shirt_trousers", mainColor: "#465a73", outer: "none", head: "none" },
      mosque: { ...defaultOutfit("male"), main: "classic_thobe",  mainColor: "#e7decb", outer: "tailored_vest", outerColor: "#53694e", head: "kufi_classic", headColor: "#f3ecdf" },
      eid:    { ...defaultOutfit("male"), main: "kurta_trousers", mainColor: "#1b5e4c", outer: "tailored_vest", outerColor: "#b89066", head: "kufi_classic", headColor: "#f3ecdf" }
    };
  }
  return {
    daily:  { ...defaultOutfit("female"), head: "classic_wrap",   headColor: "#c7a982", main: "tunic_trousers", mainColor: "#587d6b", outer: "knit_cardigan", outerColor: "#efe7d6" },
    mosque: { ...defaultOutfit("female"), head: "layered_khimar", headColor: "#f3ecdf", main: "classic_abaya",  mainColor: "#1b5e4c", outer: "none" },
    eid:    { ...defaultOutfit("female"), head: "flowing_shayla", headColor: "#c4848c", main: "pleated_maxi",   mainColor: "#6d293a", outer: "knit_cardigan", outerColor: "#efe7d6" }
  };
}

export const SHOP_ITEMS = [
  { id: "shop_dates",       category: "goods",   icon: "🌴", price: 18, consumable: true,  effects: { hunger: 26, energy: 8, deen: 4 } },
  { id: "shop_miswak",      category: "goods",   icon: "🌿", price: 15, consumable: true,  effects: { hygiene: 22, deen: 6 } },
  { id: "shop_attar",       category: "goods",   icon: "🧴", price: 32, consumable: true,  effects: { hygiene: 18, social: 14, fun: 8 } },
  { id: "shop_books",       category: "goods",   icon: "📚", price: 40, placeable: "decor_books", effects: { deen: 10, fun: 10 } },
  { id: "shop_tasbih",      category: "goods",   icon: "📿", price: 28, unlockWardrobe: { gender: "male", slot: "acc", id: "wrist_tasbih" }, consumable: false, usable: true, effects: { deen: 14, fun: 8 } },
  { id: "shop_prayer_mat",  category: "decor",   icon: "🕌", price: 55, placeable: "prayer_mat", color: "#28557c" },
  { id: "shop_brass_lamp",  category: "decor",   icon: "🏮", price: 45, placeable: "floor_lantern", color: "#d4af5f" },
  { id: "shop_iznik_vase",  category: "decor",   icon: "🏺", price: 38, placeable: "iznik_vase", color: "#28557c" },
  { id: "shop_olive_plant", category: "decor",   icon: "🪴", price: 35, placeable: "small_plant", color: "#587d6b" },
  { id: "shop_floor_cushion",category:"decor",   icon: "🛋️", price: 42, placeable: "floor_cushion", color: "#b25d42" },
  { id: "shop_silk_hijab",  category: "wardrobe",icon: "🧣", price: 50, unlockWardrobe: { gender: "female", slot: "head", id: "silk_drape" } },
  { id: "shop_kimono_abaya",category: "wardrobe",icon: "👘", price: 75, unlockWardrobe: { gender: "female", slot: "outer", id: "kimono_abaya" } },
  { id: "shop_pearl_brooch",category: "wardrobe",icon: "✨", price: 40, unlockWardrobe: { gender: "female", slot: "acc", id: "pearl_brooch" } },
  { id: "shop_royal_kufi",  category: "wardrobe",icon: "🧢", price: 45, unlockWardrobe: { gender: "male", slot: "head", id: "royal_kufi" } },
  { id: "shop_eid_bisht",   category: "wardrobe",icon: "🧥", price: 80, unlockWardrobe: { gender: "male", slot: "outer", id: "open_bisht" } }
];

// 14 Varied Townspeople (elders with silver beards, adults, and 2 cheerful neighborhood kids) with A* autonomous schedules!
export const TOWNSPEOPLE = [
  { id: "ibrahim", face: { shape: "long", eyes: "mature", brows: "grey_bushy", nose: "prominent", mouth: "gentle_elder", hair: "silver_neat", beard: "grey_full" },  age: "elder", beard: "silver", gender: "male",   tone: "olive", map: "outdoor", col: 10.5, row: 13.5, friMap: "mosque", friCol: 4.5, friRow: 3.5, spots: [[7.5,14.8,"sit"],[11.5,13.5,"idle"],[15.5,14.8,"sit"],[9.5,11.2,"idle"]], outfit: { head: "kufi_classic", headColor: "#f3ecdf", main: "classic_thobe", mainColor: "#e7decb", outer: "tailored_vest", outerColor: "#4b382d", shoes: "loafers", shoesColor: "#63432d", bag: "none", acc: "glasses" } },
  { id: "fatimah", face: { shape: "oval", eyes: "mature", brows: "grey_bushy", nose: "straight", mouth: "gentle_elder" },  age: "elder", gender: "female", tone: "ivory", map: "outdoor", col: 13.5, row: 15.2, friMap: "mosque", friCol: 8.5, friRow: 4.5, spots: [[15.5,14.8,"sit"],[13.5,15.5,"idle"],[11.5,17.8,"sit"],[12.5,11.5,"idle"]], outfit: { head: "layered_khimar", headColor: "#f3ecdf", main: "classic_abaya", mainColor: "#587d6b", outer: "knit_cardigan", outerColor: "#efe7d6", shoes: "leather_flats", shoesColor: "#63432d", bag: "woven_tote", bagColor: "#a97648", acc: "glasses" } },
  { id: "layla", face: { shape: "heart", eyes: "big_round", brows: "high_arch", nose: "button", mouth: "full_warm" },    age: "adult", gender: "female", tone: "fair",  map: "outdoor", col: 10.2, row: 17.5, friMap: "outdoor", friCol: 10.5, friRow: 17.0, spots: [[7.5,14.8,"sit"],[10.2,16.5,"idle"],[14.2,15.2,"idle"],[8.5,10.2,"idle"]], outfit: { head: "flowing_shayla", headColor: "#c4848c", main: "pleated_maxi", mainColor: "#23395b", outer: "knit_cardigan", outerColor: "#efe7d6", shoes: "low_loafers", shoesColor: "#a87e55", bag: "crossbody", bagColor: "#a97648", acc: "glasses" } },
  { id: "omar", face: { shape: "square", eyes: "wide_bright", brows: "thick_bold", nose: "straight", mouth: "smile_soft", hair: "short_neat", beard: "stubble" },     age: "adult", beard: "dark",   gender: "male",   tone: "tan",   map: "outdoor", col: 16.5, row: 16.2, friMap: "mosque", friCol: 6.5, friRow: 3.5, spots: [[16.5,16.2,"idle"],[18.5,12.5,"idle"],[11.5,17.8,"sit"],[14.5,10.2,"idle"]], outfit: { head: "none", headColor: "#f3ecdf", main: "shirt_trousers", mainColor: "#53694e", outer: "none", shoes: "clean_sneakers", shoesColor: "#26282c", bag: "none", acc: "none" } },
  { id: "tariq_kid", face: { shape: "kid", eyes: "big_round", brows: "soft_arch", nose: "button", mouth: "kid_cheer", hair: "curly_crop", beard: "none" },age: "kid",   gender: "male",   tone: "olive", map: "outdoor", col: 10.5, row: 13.5, friMap: "mosque", friCol: 5.5, friRow: 5.5, spots: [[10.5,13.5,"idle"],[13.5,13.5,"idle"],[11.5,16.5,"idle"],[8.5,15.5,"idle"]], outfit: { head: "kufi_classic", headColor: "#6e927f", main: "kurta_trousers", mainColor: "#e7decb", outer: "none", shoes: "clean_sneakers", shoesColor: "#283952", bag: "none", acc: "none" } },
  { id: "hana_kid", face: { shape: "kid", eyes: "big_round", brows: "soft_arch", nose: "button", mouth: "kid_cheer" }, age: "kid",   gender: "female", tone: "tan",   map: "outdoor", col: 14.5, row: 16.0, friMap: "outdoor", friCol: 14.0, friRow: 15.5, spots: [[14.5,16.0,"idle"],[12.5,16.8,"idle"],[9.5,15.5,"idle"],[15.5,12.5,"idle"]], outfit: { head: "classic_wrap", headColor: "#c4848c", main: "pleated_maxi", mainColor: "#6e927f", outer: "none", shoes: "leather_flats", shoesColor: "#a87e55", bag: "none", acc: "none" } },
  { id: "kerem", face: { shape: "oval", eyes: "almond", brows: "straight", nose: "button", mouth: "smile_soft", hair: "wavy_part", beard: "trimmed" },    age: "adult", beard: "dark",   gender: "male",   tone: "fair",  map: "cafe",    col: 3.5, row: 2.5,  friMap: "cafe",   friCol: 3.5, friRow: 2.5,  spots: [[3.5,2.5,"idle"],[4.5,2.5,"idle"],[2.5,2.5,"idle"]], outfit: { head: "none", headColor: "#f3ecdf", main: "shirt_trousers", mainColor: "#e7decb", outer: "tailored_vest", outerColor: "#4b382d", shoes: "loafers", shoesColor: "#26282c", bag: "none", acc: "none" } },
  { id: "nadia", face: { shape: "round", eyes: "almond", brows: "soft_arch", nose: "button", mouth: "smile_rose" },    age: "adult", gender: "female", tone: "olive", map: "cafe",    col: 5.5, row: 6.5,  friMap: "cafe",   friCol: 5.5, friRow: 6.5,  spots: [[5.5,6.5,"idle"],[5.5,3.5,"idle"],[5.5,8.5,"idle"],[10.5,6.5,"idle"]], outfit: { head: "classic_wrap", headColor: "#c7a982", main: "tunic_trousers", mainColor: "#6d293a", outer: "none", shoes: "leather_flats", shoesColor: "#63432d", bag: "crossbody", bagColor: "#a97648", acc: "none" } },
  { id: "bilal", face: { shape: "round", eyes: "almond", brows: "thick_bold", nose: "wide", mouth: "smile_soft", hair: "curly_crop", beard: "sunnah" },    age: "adult", beard: "dark",   gender: "male",   tone: "deep",  map: "shop",    col: 4.5, row: 2.5,  friMap: "mosque", friCol: 4.5, friRow: 3.5, spots: [[4.5,2.5,"idle"],[3.5,2.5,"idle"],[5.5,2.5,"idle"]], outfit: { head: "kufi_classic", headColor: "#c7a982", main: "kurta_trousers", mainColor: "#1b5e4c", outer: "tailored_vest", outerColor: "#b89066", shoes: "sandals", shoesColor: "#63432d", bag: "none", acc: "none" } },
  { id: "safiyya", face: { shape: "long", eyes: "gentle_narrow", brows: "straight", nose: "prominent", mouth: "smile_soft" },  age: "adult", gender: "female", tone: "tan",   map: "shop",    col: 8.5, row: 4.5,  friMap: "shop",   friCol: 8.5, friRow: 4.5,  spots: [[8.5,4.5,"idle"],[8.5,3.5,"idle"],[6.5,3.5,"idle"],[3.5,7.5,"idle"]], outfit: { head: "flowing_shayla", headColor: "#6e927f", main: "classic_abaya", mainColor: "#8e7b6a", outer: "knit_cardigan", outerColor: "#efe7d6", shoes: "low_loafers", shoesColor: "#63432d", bag: "crossbody", bagColor: "#e5dac5", acc: "none" } },
  { id: "imam", face: { shape: "square", eyes: "mature", brows: "grey_bushy", nose: "prominent", mouth: "gentle_elder", hair: "silver_neat", beard: "full" },     age: "elder", beard: "silver", gender: "male",   tone: "olive", map: "mosque",  col: 5.5, row: 2.5,  friMap: "mosque", friCol: 5.5, friRow: 2.5,  spots: [[5.5,2.5,"idle"],[4.5,2.5,"idle"],[6.5,2.5,"idle"]], outfit: { head: "royal_kufi", headColor: "#f3ecdf", main: "classic_thobe", mainColor: "#f3ecdf", outer: "tailored_vest", outerColor: "#1b5e4c", shoes: "sandals", shoesColor: "#63432d", bag: "none", acc: "glasses" } },
  { id: "khadijah", face: { shape: "heart", eyes: "mature", brows: "grey_bushy", nose: "wide", mouth: "gentle_elder" }, age: "elder", gender: "female", tone: "deep",  map: "mosque",  col: 8.5, row: 4.5,  friMap: "mosque", friCol: 8.5, friRow: 4.5,  spots: [[8.5,4.5,"idle"],[7.5,5.5,"idle"],[12.5,4.5,"idle"]], outfit: { head: "layered_khimar", headColor: "#273f63", main: "classic_abaya", mainColor: "#23395b", outer: "none", shoes: "leather_flats", shoesColor: "#26282c", bag: "none", acc: "none" } },
  { id: "yusuf", face: { shape: "long", eyes: "gentle_narrow", brows: "straight", nose: "straight", mouth: "smile_soft", hair: "short_neat", beard: "goatee" },    age: "adult", beard: "dark",   gender: "male",   tone: "ivory", map: "outdoor", col: 19.5, row: 11.2, friMap: "mosque", friCol: 4.5, friRow: 5.5, spots: [[19.5,11.2,"idle"],[15.5,10.2,"idle"],[11.5,10.2,"idle"],[7.5,11.2,"idle"]], outfit: { head: "kufi_classic", headColor: "#363b42", main: "kurta_trousers", mainColor: "#465a73", outer: "none", shoes: "loafers", shoesColor: "#26282c", bag: "satchel", bagColor: "#a97648", acc: "glasses" } },
  { id: "maryam", face: { shape: "oval", eyes: "wide_bright", brows: "high_arch", nose: "straight", mouth: "full_warm" },   age: "adult", gender: "female", tone: "ivory", map: "outdoor", col: 7.2,  row: 11.2, friMap: "mosque", friCol: 8.5, friRow: 5.5, spots: [[7.2,11.2,"idle"],[5.2,10.2,"idle"],[11.5,11.2,"idle"],[16.5,11.2,"idle"]], outfit: { head: "classic_wrap", headColor: "#6d3f5e", main: "pleated_maxi", mainColor: "#e7decb", outer: "knit_cardigan", outerColor: "#9d7a82", shoes: "leather_flats", shoesColor: "#a87e55", bag: "crossbody", bagColor: "#6b2d3b", acc: "none" } }
];

export const DAILY_ERRANDS = [
  { id: "err_chai",   from: "kerem",   to: "ibrahim",  rewardGold: 28, rewardSocial: 15 },
  { id: "err_dates",  from: "bilal",   to: "fatimah",  rewardGold: 30, rewardSocial: 15 },
  { id: "err_book",   from: "imam",    to: "layla",    rewardGold: 32, rewardSocial: 18 },
  { id: "err_pastry", from: "nadia",   to: "khadijah", rewardGold: 28, rewardSocial: 16 },
  { id: "err_fabric", from: "safiyya", to: "maryam",   rewardGold: 30, rewardSocial: 15 },
  { id: "err_herb",   from: "omar",    to: "kerem",    rewardGold: 26, rewardSocial: 14 }
];

export const KHUTBAH_THEMES = ["shukr", "neighbors", "honest_rizq", "family_ties", "tawakkul", "service"];

export const QURAN_REFLECTIONS = [
  { id: "q1", ref: "Surah Al-Inshirah (94:5-6)" },
  { id: "q2", ref: "Surah Al-Baqarah (2:286)" },
  { id: "q3", ref: "Surah Ar-Ra'd (13:28)" },
  { id: "q4", ref: "Surah Al-Kahf (18:10)" }
];
