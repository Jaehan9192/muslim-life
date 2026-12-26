window.ML_DATA = {
  scenes: {
    courtyard: { bg: "assets/scene-courtyard.jpg" },
    family: { bg: "assets/scene-family-room.jpg" },
    home: { bg: "assets/scene-home-cutaway.jpg" },
    wardrobe: { bg: "assets/wardrobe-f-cream.jpg" },
    celebration: { bg: "assets/scene-celebration.jpg" },
  },

  prayers: [
    { id: "fajr", icon: "🌅", lighting: "fajr", rewardGold: 15, rewardBarakah: 20 },
    { id: "dhuhr", icon: "☀️", lighting: "dhuhr", rewardGold: 15, rewardBarakah: 20 },
    { id: "asr", icon: "🌤️", lighting: "asr", rewardGold: 15, rewardBarakah: 20 },
    { id: "maghrib", icon: "🌇", lighting: "maghrib", rewardGold: 20, rewardBarakah: 25 },
    { id: "isha", icon: "🌙", lighting: "isha", rewardGold: 20, rewardBarakah: 25 },
  ],

  crops: [
    { id: "dates", icon: "🌴", seedCost: 15, sellPrice: 35, waterNeeded: 2 },
    { id: "mint", icon: "🌿", seedCost: 10, sellPrice: 25, waterNeeded: 1 },
    { id: "pomegranate", icon: "🍎", seedCost: 20, sellPrice: 48, waterNeeded: 2 },
    { id: "saffron", icon: "🌼", seedCost: 25, sellPrice: 60, waterNeeded: 3 },
  ],

  bazaarItems: [
    { id: "mint_tea", icon: "🫖", price: 20, energyBoost: 15, barakahBoost: 8 },
    { id: "medjool_dates", icon: "🍯", price: 25, energyBoost: 20, barakahBoost: 10 },
    { id: "rose_water", icon: "🌸", price: 30, energyBoost: 10, barakahBoost: 18 },
    { id: "spice_box", icon: "🧺", price: 35, energyBoost: 25, barakahBoost: 15 },
  ],

  recipes: [
    { id: "shorba", icon: "🥣", ingredient: "mint", buyCost: 15, rewardGold: 35, rewardBarakah: 22, mealBoost: 22 },
    { id: "dates_almond", icon: "🌴", ingredient: "dates", buyCost: 15, rewardGold: 30, rewardBarakah: 18, mealBoost: 18 },
    { id: "biryani", icon: "🍛", ingredient: "saffron", buyCost: 25, rewardGold: 55, rewardBarakah: 30, mealBoost: 30 },
    { id: "kunafa", icon: "🥮", ingredient: "pomegranate", buyCost: 20, rewardGold: 48, rewardBarakah: 25, mealBoost: 25 },
    { id: "mint_tea", icon: "🫖", ingredient: "mint", buyCost: 12, rewardGold: 28, rewardBarakah: 16, mealBoost: 16 },
  ],

  storyChapters: [
    { id: "taaruf", step: 1, icon: "🤝", reqBarakah: 0, rewardGold: 30, rewardBarakah: 35 },
    { id: "proposal", step: 2, icon: "💍", reqBarakah: 140, rewardGold: 35, rewardBarakah: 40 },
    { id: "nikah", step: 3, icon: "🏮", reqBarakah: 180, rewardGold: 50, rewardBarakah: 50, linksToScene: "celebration" },
    { id: "newlywed", step: 4, icon: "🏡", reqBarakah: 220, rewardGold: 45, rewardBarakah: 45 },
    { id: "parenting", step: 5, icon: "👶", reqBarakah: 260, rewardGold: 60, rewardBarakah: 60 },
  ],

  outfits: [
    {
      id: "f-cream",
      gender: "f",
      price: 0,
      image: "assets/wardrobe-f-cream.jpg",
      avatar: "assets/avatar-wardrobe-f-cream.jpg",
      swatch: "#e5d3b3",
    },
    {
      id: "f-emerald",
      gender: "f",
      price: 80,
      image: "assets/wardrobe-f-emerald.jpg",
      avatar: "assets/avatar-wardrobe-f-emerald.jpg",
      swatch: "#17604c",
    },
    {
      id: "f-burgundy",
      gender: "f",
      price: 90,
      image: "assets/wardrobe-f-burgundy.jpg",
      avatar: "assets/avatar-wardrobe-f-burgundy.jpg",
      swatch: "#7a2634",
    },
    {
      id: "f-sapphire",
      gender: "f",
      price: 110,
      image: "assets/wardrobe-f-sapphire.jpg",
      avatar: "assets/avatar-wardrobe-f-sapphire.jpg",
      swatch: "#243b6b",
    },
    {
      id: "f-sage",
      gender: "f",
      price: 100,
      image: "assets/wardrobe-f-sage.jpg",
      avatar: "assets/avatar-wardrobe-f-sage.jpg",
      swatch: "#9bb396",
    },
    {
      id: "m-thobe",
      gender: "m",
      price: 0,
      image: "assets/wardrobe-m-thobe.jpg",
      avatar: "assets/avatar-wardrobe-m-thobe.jpg",
      swatch: "#f2ead8",
    },
    {
      id: "m-emerald",
      gender: "m",
      price: 110,
      image: "assets/wardrobe-m-emerald.jpg",
      avatar: "assets/avatar-wardrobe-m-emerald.jpg",
      swatch: "#15583c",
    },
    {
      id: "m-navy",
      gender: "m",
      price: 95,
      image: "assets/wardrobe-m-navy.jpg",
      avatar: "assets/avatar-wardrobe-m-navy.jpg",
      swatch: "#1e3252",
    },
  ],

  decorItems: [
    { id: "prayer_rug", icon: "🕌", price: 60, harmony: 20, x: 25, y: 37, fx: "prayer_drapes" },
    { id: "fanous_lantern", icon: "🏮", price: 75, harmony: 25, x: 49, y: 56, fx: "fanous_glow" },
    { id: "pergola_cushions", icon: "✨", price: 90, harmony: 30, x: 52, y: 15, fx: "pergola_lights" },
    { id: "copper_tea", icon: "🫖", price: 65, harmony: 20, x: 71, y: 36, fx: "kitchen_steam" },
    { id: "fountain_sparkles", icon: "⛲", price: 85, harmony: 28, x: 34, y: 61, fx: "fountain_ripples" },
    { id: "swing_cushions", icon: "🛋️", price: 80, harmony: 25, x: 81, y: 57, fx: "swing_vines" },
    { id: "archway_lantern", icon: "🌙", price: 70, harmony: 22, x: 17, y: 66, fx: "arch_crescent" },
    { id: "herb_garden", icon: "🌹", price: 100, harmony: 35, x: 75, y: 80, fx: "garden_blooms" },
  ],

  pets: [
    { id: "horse_noor", type: "horse", icon: "🐎", location: "courtyard", defaultNames: { ko: "누르", en: "Noor", id: "Noor", bn: "নূর", ur: "نور", ar: "نور" } },
    { id: "horse_safa", type: "horse", icon: "🐴", location: "courtyard", defaultNames: { ko: "사파", en: "Safa", id: "Safa", bn: "সাফা", ur: "صفا", ar: "صفا" } },
    { id: "cat_mishmish", type: "cat", icon: "🐱", location: "family", defaultNames: { ko: "미슈미슈", en: "Mishmish", id: "Mishmish", bn: "মিশমিশ", ur: "مشمش", ar: "مشمش" } },
  ],

  arabicWords: [
    { id: "salam", arabic: "سلام", translit: "Salām", correctIdx: 0 },
    { id: "shukr", arabic: "شكر", translit: "Shukr", correctIdx: 1 },
    { id: "sabr", arabic: "صبر", translit: "Ṣabr", correctIdx: 2 },
    { id: "barakah", arabic: "بركة", translit: "Barakah", correctIdx: 0 },
    { id: "rahmah", arabic: "رحمة", translit: "Raḥmah", correctIdx: 1 },
  ],
};
