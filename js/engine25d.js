// Muslim Life v5 — 60fps Animated 2.5D Hybrid World Engine & Wardrobe Mirror Renderer
import { ZONES, PRAYER_TIMES, HOME_DECOR, TOWNSPEOPLE, isJumuahDay } from "./data.js";
import {
  drawCharacter25D,
  drawArabianHorse,
  drawCourtyardCat,
  drawHomeDecorItem,
  preloadSprites
} from "./characters25d.js";

export class Engine25D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.callbacks = callbacks;

    this.images = {};
    this.zoneId = "courtyard";
    this.prevZoneId = null;
    this.zoneFade = 1;
    this.prayerIndex = 2; // Start at sunlit Istanbul/Marrakech golden afternoon (Asr)!
    this.moveInput = { up: false, down: false, left: false, right: false };
    this.joyVec = { x: 0, y: 0 };
    this.autoWalk = false;
    this.camX = 0;
    this.camY = 0;
    this.worldWidth = 1280;
    this.worldHeight = 720;
    this._stepCooldown = 0;
    this.nearbyTarget = null;

    this.time = 0;
    this.lastTs = 0;
    this.rafId = null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Subtle pointer parallax
    this.pointerX = 0;
    this.pointerY = 0;
    this.parallaxX = 0;
    this.parallaxY = 0;

    // Player physical state in normalized scene coordinates
    this.player = {
      x: 0.34,
      y: 0.84,
      targetX: 0.34,
      targetY: 0.84,
      facing: 1,
      walkPhase: 0,
      isWalking: false,
      mood: "happy",
      moodTimer: 0
    };

    // Courtyard cat follower
    this.cat = {
      x: 0.25,
      y: 0.87,
      facing: 1,
      isWalking: false,
      purrTimer: 0
    };

    // Married spouse companion
    this.spousePos = {
      x: 0.44,
      y: 0.82,
      facing: -1,
      walkPhase: 0,
      isWalking: false
    };

    // Horses in Rose Garden & Stables (with gentle autonomous trotting!)
    this.horses = [
      { id: "chestnut", coat: "chestnut", x: 0.72, y: 0.73, homeX: 0.72, facing: -1, happyTimer: 0, trotPhase: 0, isTrotting: false, trotDir: -1, trotCooldown: 2.5 },
      { id: "pearl", coat: "pearl", x: 0.56, y: 0.69, homeX: 0.56, facing: 1, happyTimer: 0, trotPhase: 1.5, isTrotting: false, trotDir: 1, trotCooldown: 4.0 }
    ];

    // Interactive FX
    this.ripples = [];
    this.dustPuffs = [];
    this.particles = [];
    this.confetti = [];
    this.speechBubble = null; // { text, x, y, timer }
    this.ambientBubbles = []; // [{ npcId, text, timer }]
    this.ambientTimer = 1.2;
    this.npcRuntime = new Map();
    this._lastNpcKey = "";
    this.stars = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.42,
      size: 1 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2
    }));

    this.stateRef = () => ({
      name: "Zaid",
      gender: "male",
      heritage: "arab",
      outfit: "emerald_oasis",
      equippedDecor: [],
      spouse: null
    });

    preloadSprites();
    this._preloadImages();
    this._bindEvents();
    this._resize();
    this._seedParticles();
  }

  setStateProvider(fn) {
    this.stateRef = fn;
  }

  _preloadImages() {
    for (const [key, z] of Object.entries(ZONES)) {
      const img = new Image();
      img.src = z.bg;
      this.images[key] = img;
    }
    const ws = new Image();
    ws.src = "./assets/wardrobe_studio.jpg";
    this.images.wardrobe_studio = ws;
  }

  _bindEvents() {
    this._onResize = () => this._resize();
    window.addEventListener("resize", this._onResize);

    this.canvas.addEventListener("pointermove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      this._handleTap(sx, sy);
    });

    const keyMap = {
      ArrowUp: "up", KeyW: "up",
      ArrowDown: "down", KeyS: "down",
      ArrowLeft: "left", KeyA: "left",
      ArrowRight: "right", KeyD: "right"
    };
    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const modalOpen = !document.getElementById("gameModal")?.classList.contains("hidden");
      if (modalOpen) return;
      const dir = keyMap[e.code];
      if (dir) {
        e.preventDefault();
        this.moveInput[dir] = true;
      } else if ((e.code === "Space" || e.code === "Enter") && this.nearbyTarget) {
        e.preventDefault();
        this.interactNearby();
      }
    });
    window.addEventListener("keyup", (e) => {
      const dir = keyMap[e.code];
      if (dir) this.moveInput[dir] = false;
    });
    window.addEventListener("blur", () => {
      this.clearMoveInput();
    });
  }

  setMoveDir(dir, active) {
    if (dir in this.moveInput) this.moveInput[dir] = !!active;
  }

  clearMoveInput() {
    this.moveInput.up = false;
    this.moveInput.down = false;
    this.moveInput.left = false;
    this.moveInput.right = false;
  }

  setJoystickVector(vx, vy) {
    const mag = Math.hypot(vx, vy);
    if (mag > 1) {
      this.joyVec.x = vx / mag;
      this.joyVec.y = vy / mag;
    } else {
      this.joyVec.x = vx;
      this.joyVec.y = vy;
    }
    if (mag > 0.08) this.autoWalk = false;
  }

  _getWorldSize() {
    const imgRatio = 16 / 9;
    const viewRatio = this.width / this.height;
    let dw, dh;
    if (viewRatio >= 1.15) {
      // Landscape desktop/tablet: 1.85x panoramic horizontal width, preserving 16:9 aspect ratio (zero stretching!)
      dw = this.width * 1.85;
      dh = dw / imgRatio;
      if (dh < this.height * 1.08) {
        dh = this.height * 1.08;
        dw = dh * imgRatio;
      }
    } else {
      // Mobile portrait: fill height cleanly so 16:9 art naturally spans ~2.2x-4x viewport width!
      dh = this.height * 1.08;
      dw = Math.max(dh * imgRatio, this.width * 1.85);
      dh = dw / imgRatio;
    }
    return { dw, dh };
  }

  _getTargetCamera(dw, dh) {
    const maxCamX = Math.max(0, dw - this.width);
    const maxCamY = Math.max(0, dh - this.height);
    const rawX = this.player.x * dw - this.width * 0.5;
    const rawY = this.player.y * dh - this.height * 0.78;
    return {
      x: Math.max(0, Math.min(maxCamX, rawX)),
      y: Math.max(0, Math.min(maxCamY, rawY))
    };
  }

  interactNearby() {
    const t = this.nearbyTarget;
    if (!t) return false;
    if (t.kind === "npc" && this.callbacks.onNpcTap) { this.callbacks.onNpcTap(t.npc); return true; }
    if (t.kind === "horse" && this.callbacks.onHorseTap) { t.horse.happyTimer = 2.5; this.callbacks.onHorseTap(t.horse); return true; }
    if (t.kind === "cat" && this.callbacks.onCatTap) { this.cat.purrTimer = 2.5; this.callbacks.onCatTap(); return true; }
    if (t.kind === "spouse" && this.callbacks.onSpouseTap) { this.callbacks.onSpouseTap(); return true; }
    return false;
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width || window.innerWidth);
    const h = Math.max(320, rect.height || window.innerHeight);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
  }

  getDrawRect() {
    const { dw, dh } = this._getWorldSize();
    this.worldWidth = dw;
    this.worldHeight = dh;
    const maxCamX = Math.max(0, dw - this.width);
    const maxCamY = Math.max(0, dh - this.height);
    const cx = Math.max(0, Math.min(maxCamX, this.camX));
    const cy = Math.max(0, Math.min(maxCamY, this.camY));
    return { dx: -cx, dy: -cy, dw, dh };
  }

  normToScreen(nx, ny, rect = this.getDrawRect()) {
    return {
      x: rect.dx + nx * rect.dw,
      y: rect.dy + ny * rect.dh
    };
  }

  screenToNorm(sx, sy, rect = this.getDrawRect()) {
    return {
      x: (sx - rect.dx) / rect.dw,
      y: (sy - rect.dy) / rect.dh
    };
  }

  setZone(zoneId) {
    if (!ZONES[zoneId]) return;
    if (zoneId !== this.zoneId) {
      this.prevZoneId = this.zoneId;
      this.zoneId = zoneId;
      this.zoneFade = 0;
    }
    const z = ZONES[zoneId];
    this.player.x = z.spawn.x;
    this.player.y = z.spawn.y;
    this.player.targetX = z.spawn.x;
    this.player.targetY = z.spawn.y;
    this.player.isWalking = false;
    this.autoWalk = false;
    const { dw, dh } = this._getWorldSize();
    const targetCam = this._getTargetCamera(dw, dh);
    this.camX = targetCam.x;
    this.camY = targetCam.y;

    this.cat.x = Math.max(z.walkBounds.minX, z.spawn.x - 0.08);
    this.cat.y = Math.min(z.walkBounds.maxY, z.spawn.y + 0.03);
    this.spousePos.x = Math.min(z.walkBounds.maxX, z.spawn.x + 0.11);
    this.spousePos.y = Math.max(z.walkBounds.minY, z.spawn.y - 0.02);
    this.speechBubble = null;
    this.ambientBubbles = [];
    this.ambientTimer = 0.8;
    this._syncNpcRuntime(true);
    this._seedParticles();
  }

  getActiveNpcs() {
    const z = ZONES[this.zoneId];
    if (!z) return [];
    const base = [...(z.npcs || [])];
    const st = this.stateRef ? this.stateRef() : {};
    if (this.zoneId === "mosque" && isJumuahDay(st.totalDays || 1)) {
      const fridaySpots = [
        { x: 0.16, y: 0.83 }, { x: 0.30, y: 0.86 }, { x: 0.42, y: 0.84 },
        { x: 0.56, y: 0.74 }, { x: 0.70, y: 0.85 }, { x: 0.83, y: 0.82 }
      ];
      const extras = TOWNSPEOPLE.filter((n) => n.fridayCongregant && n.zone !== "mosque");
      extras.forEach((n, idx) => {
        const spot = fridaySpots[idx % fridaySpots.length];
        base.push({ ...n, x: spot.x, y: spot.y, wander: true, isFridayGuest: true });
      });
    }
    return base;
  }

  _syncNpcRuntime(force = false) {
    const st = this.stateRef ? this.stateRef() : {};
    const fri = isJumuahDay(st.totalDays || 1);
    const key = `${this.zoneId}:${fri ? "fri" : "reg"}`;
    if (!force && this._lastNpcKey === key) return;
    this._lastNpcKey = key;
    const active = this.getActiveNpcs();
    const nextMap = new Map();
    active.forEach((npc, idx) => {
      const existing = this.npcRuntime.get(npc.id);
      if (existing && !force) {
        nextMap.set(npc.id, existing);
      } else {
        nextMap.set(npc.id, {
          x: npc.x,
          y: npc.y,
          homeX: npc.x,
          homeY: npc.y,
          targetX: npc.x,
          targetY: npc.y,
          facing: npc.x > 0.5 ? -1 : 1,
          isWalking: false,
          walkPhase: idx * 1.1,
          pauseTimer: 0.9 + (idx % 4) * 1.1,
          speed: 0.032 + (idx % 3) * 0.006
        });
      }
    });
    this.npcRuntime = nextMap;
  }

  setPrayerIndex(idx) {
    this.prayerIndex = ((idx % PRAYER_TIMES.length) + PRAYER_TIMES.length) % PRAYER_TIMES.length;
  }

  showSpeech(text, normX, normY) {
    this.speechBubble = { text, x: normX, y: normY, timer: 4.2 };
  }

  triggerCelebration() {
    const colors = ["#f7d478", "#23c4b8", "#e86382", "#ffffff", "#f0a03a", "#9f84f2"];
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x: Math.random() * this.width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 80,
        vy: 60 + Math.random() * 120,
        size: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length],
        life: 4 + Math.random() * 2
      });
    }
    this.player.mood = "joy";
    this.player.moodTimer = 4;
  }

  petHorse() {
    this.horses.forEach((h) => { h.happyTimer = 2.4; });
    this.player.mood = "joy";
    this.player.moodTimer = 2.4;
  }

  petCat() {
    this.cat.purrTimer = 2.4;
    this.player.mood = "joy";
    this.player.moodTimer = 2.0;
  }

  _handleTap(sx, sy) {
    const rect = this.getDrawRect();
    const norm = this.screenToNorm(sx, sy, rect);
    const z = ZONES[this.zoneId];

    // Check NPC hit using live strolling coordinates
    const activeNpcs = this.getActiveNpcs();
    for (const npc of activeNpcs) {
      const rt = this.npcRuntime.get(npc.id) || npc;
      const p = this.normToScreen(rt.x, rt.y, rect);
      if (Math.hypot(sx - p.x, sy - (p.y - 60)) < 54) {
        if (this.callbacks.onNpcTap) this.callbacks.onNpcTap({ ...npc, x: rt.x, y: rt.y });
        return;
      }
    }

    // Check Horse hit in garden
    if (z.hasHorses) {
      for (const h of this.horses) {
        const p = this.normToScreen(h.x, h.y, rect);
        if (Math.hypot(sx - p.x, sy - (p.y - 45)) < 68) {
          h.happyTimer = 2.5;
          if (this.callbacks.onHorseTap) this.callbacks.onHorseTap(h);
          return;
        }
      }
    }

    // Check Cat hit in courtyard/home
    if (z.hasCat) {
      const cp = this.normToScreen(this.cat.x, this.cat.y, rect);
      if (Math.hypot(sx - cp.x, sy - (cp.y - 16)) < 40) {
        this.cat.purrTimer = 2.5;
        if (this.callbacks.onCatTap) this.callbacks.onCatTap();
        return;
      }
    }

    // Check Spouse hit when married in home/courtyard/harbor
    const st = this.stateRef();
    if (st.spouse && (this.zoneId === "home" || this.zoneId === "courtyard" || this.zoneId === "harbor")) {
      const sp = this.normToScreen(this.spousePos.x, this.spousePos.y, rect);
      if (Math.hypot(sx - sp.x, sy - (sp.y - 55)) < 50) {
        if (this.callbacks.onSpouseTap) this.callbacks.onSpouseTap();
        return;
      }
    }
    // Smooth optional tap-to-walk on walkable ground (converted through panoramic camera!)
    const b = z.walkBounds;
    const tx = Math.max(b.minX, Math.min(b.maxX, norm.x));
    const ty = Math.max(b.minY, Math.min(b.maxY, norm.y));
    this.player.targetX = tx;
    this.player.targetY = ty;
    this.autoWalk = true;
    this.ripples.push({ nx: tx, ny: ty, r: 4, alpha: 0.85 });
  }

  _seedParticles() {
    this.particles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.015,
      vy: -0.005 - Math.random() * 0.015,
      size: 2.2 + Math.random() * 3.8,
      phase: Math.random() * Math.PI * 2
    }));
  }

  start() {
    if (this.rafId) return;
    this.lastTs = performance.now();
    const tick = (ts) => {
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  update(dt) {
    this.time += dt;
    if (this.zoneFade < 1) this.zoneFade = Math.min(1, this.zoneFade + dt * 3.2);

    // Smooth parallax
    this.parallaxX += (this.pointerX - this.parallaxX) * Math.min(1, dt * 4);
    this.parallaxY += (this.pointerY - this.parallaxY) * Math.min(1, dt * 4);

    // Player movement via 4-way Arrow D-Pad & Keyboard Arrows/WASD
    const zCur = ZONES[this.zoneId];
    const b = zCur.walkBounds;
    let kx = (this.moveInput.right ? 1 : 0) - (this.moveInput.left ? 1 : 0);
    let ky = (this.moveInput.down ? 1 : 0) - (this.moveInput.up ? 1 : 0);
    let mx = kx !== 0 || ky !== 0 ? kx : this.joyVec.x;
    let my = kx !== 0 || ky !== 0 ? ky : this.joyVec.y;
    const inputMag = Math.hypot(mx, my);

    if (inputMag > 0.08) {
      this.autoWalk = false;
      const speedScale = Math.min(1, inputMag);
      const nxDir = mx / inputMag;
      const nyDir = my / inputMag;
      const prevX = this.player.x;
      const prevY = this.player.y;
      this.player.x = Math.max(b.minX, Math.min(b.maxX, this.player.x + nxDir * 0.24 * speedScale * dt));
      this.player.y = Math.max(b.minY, Math.min(b.maxY, this.player.y + nyDir * 0.16 * speedScale * dt));
      this.player.targetX = this.player.x;
      this.player.targetY = this.player.y;
      if (Math.abs(nxDir) > 0.08) this.player.facing = nxDir > 0 ? 1 : -1;
      const moved = Math.hypot(this.player.x - prevX, this.player.y - prevY) > 0.0001;
      this.player.isWalking = moved;
      if (moved) {
        this.player.walkPhase += dt * (9.5 + speedScale * 3.5);
        this._stepCooldown -= dt;
        if (this._stepCooldown <= 0) {
          this._stepCooldown = 0.34;
          if (this.callbacks.onWalk) this.callbacks.onWalk(this.player.x, this.player.y);
        }
        if (Math.random() < dt * 12) {
          const rect = this.getDrawRect();
          const pp = this.normToScreen(this.player.x, this.player.y, rect);
          this.dustPuffs.push({ x: pp.x, y: pp.y + 2, r: 4, alpha: 0.42 });
        }
      }
    } else if (this.autoWalk) {
      const dx = this.player.targetX - this.player.x;
      const dy = this.player.targetY - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.008) {
        const step = Math.min(dist, 0.23 * dt);
        this.player.x += (dx / dist) * step;
        this.player.y += (dy / dist) * step;
        if (Math.abs(dx) > 0.004) this.player.facing = dx > 0 ? 1 : -1;
        this.player.isWalking = true;
        this.player.walkPhase += dt * 11.5;
        this._stepCooldown -= dt;
        if (this._stepCooldown <= 0) {
          this._stepCooldown = 0.36;
          if (this.callbacks.onWalk) this.callbacks.onWalk(this.player.x, this.player.y);
        }
      } else {
        this.player.x = this.player.targetX;
        this.player.y = this.player.targetY;
        this.autoWalk = false;
        this.player.isWalking = false;
        this._stepCooldown = 0;
      }
    } else {
      this.player.isWalking = false;
      this._stepCooldown = 0;
    }

    // Smooth panoramic lerp camera following the player across the wide world
    const { dw, dh } = this._getWorldSize();
    const targetCam = this._getTargetCamera(dw, dh);
    const camLerp = 1 - Math.exp(-6.5 * dt);
    this.camX += (targetCam.x - this.camX) * camLerp;
    this.camY += (targetCam.y - this.camY) * camLerp;

    this._syncNpcRuntime(false);
    const activeNpcs = this.getActiveNpcs();
    const stForNpc = this.stateRef ? this.stateRef() : {};
    const wb = zCur.walkBounds;

    // Autonomous gentle strolling for living townspeople
    for (const npc of activeNpcs) {
      const rt = this.npcRuntime.get(npc.id);
      if (!rt) continue;
      if (npc.wander) {
        const dx = rt.targetX - rt.x;
        const dy = rt.targetY - rt.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.008) {
          const step = Math.min(dist, rt.speed * dt);
          rt.x += (dx / dist) * step;
          rt.y += (dy / dist) * step;
          if (Math.abs(dx) > 0.003) rt.facing = dx >= 0 ? 1 : -1;
          rt.isWalking = true;
          rt.walkPhase += dt * 7.2;
        } else {
          rt.isWalking = false;
          rt.pauseTimer -= dt;
          if (rt.pauseTimer <= 0) {
            const minX = Math.max(wb.minX, rt.homeX - 0.15);
            const maxX = Math.min(wb.maxX, rt.homeX + 0.15);
            const minY = Math.max(wb.minY, rt.homeY - 0.055);
            const maxY = Math.min(wb.maxY, rt.homeY + 0.055);
            rt.targetX = minX + Math.random() * Math.max(0.02, maxX - minX);
            rt.targetY = minY + Math.random() * Math.max(0.02, maxY - minY);
            rt.pauseTimer = 2.6 + Math.random() * 3.8;
          }
        }
      } else {
        rt.isWalking = false;
        const pdx = this.player.x - rt.x;
        if (Math.abs(pdx) < 0.25 && Math.abs(pdx) > 0.02) {
          rt.facing = pdx >= 0 ? 1 : -1;
        }
      }
    }

    // Periodic warm ambient floating greetings
    if (activeNpcs.length > 0 && this.callbacks.getAmbientGreeting) {
      this.ambientTimer -= dt;
      if (this.ambientTimer <= 0) {
        const pick = activeNpcs[Math.floor(Math.random() * activeNpcs.length)];
        const isFri = isJumuahDay(stForNpc.totalDays || 1);
        const text = this.callbacks.getAmbientGreeting(pick, isFri);
        if (text) {
          this.ambientBubbles = this.ambientBubbles.filter((b) => b.npcId !== pick.id);
          this.ambientBubbles.push({ npcId: pick.id, text, timer: 3.6 });
          if (this.ambientBubbles.length > 2) this.ambientBubbles.shift();
        }
        this.ambientTimer = 3.2 + Math.random() * 2.4;
      }
    }
    for (let i = this.ambientBubbles.length - 1; i >= 0; i--) {
      this.ambientBubbles[i].timer -= dt;
      if (this.ambientBubbles[i].timer <= 0) this.ambientBubbles.splice(i, 1);
    }

    let nearest = null;
    let bestD = 0.16;
    for (const npc of activeNpcs) {
      const rt = this.npcRuntime.get(npc.id) || npc;
      const d = Math.hypot(this.player.x - rt.x, (this.player.y - rt.y) * 1.6);
      if (d < bestD) { bestD = d; nearest = { kind: "npc", npc: { ...npc, x: rt.x, y: rt.y }, badge: npc.badge }; }
    }
    if (zCur.hasHorses) {
      for (const h of this.horses) {
        const d = Math.hypot(this.player.x - h.x, (this.player.y - h.y) * 1.6);
        if (d < 0.18 && d < bestD) { bestD = d; nearest = { kind: "horse", horse: h, badge: "🐎" }; }
      }
    }
    const stNow = this.stateRef();
    if (stNow.spouse && (this.zoneId === "home" || this.zoneId === "courtyard" || this.zoneId === "harbor")) {
      const d = Math.hypot(this.player.x - this.spousePos.x, (this.player.y - this.spousePos.y) * 1.6);
      if (d < bestD) { bestD = d; nearest = { kind: "spouse", badge: "🤍" }; }
    }
    if (zCur.hasCat && !nearest) {
      const d = Math.hypot(this.player.x - this.cat.x, (this.player.y - this.cat.y) * 1.6);
      if (d < 0.13) { nearest = { kind: "cat", badge: "🐈" }; }
    }
    const prevKey = this.nearbyTarget ? (this.nearbyTarget.kind + (this.nearbyTarget.npc?.id || "")) : "";
    const nextKey = nearest ? (nearest.kind + (nearest.npc?.id || "")) : "";
    this.nearbyTarget = nearest;
    if (prevKey !== nextKey && this.callbacks.onNearbyChange) {
      this.callbacks.onNearbyChange(nearest);
    }

    if (this.player.moodTimer > 0) {
      this.player.moodTimer -= dt;
      if (this.player.moodTimer <= 0) this.player.mood = "happy";
    }

    // Courtyard cat gently follows player
    const z = ZONES[this.zoneId];
    if (z.hasCat) {
      const targetCatX = this.player.x - this.player.facing * 0.085;
      const targetCatY = Math.min(z.walkBounds.maxY, this.player.y + 0.02);
      const cdx = targetCatX - this.cat.x;
      const cdy = targetCatY - this.cat.y;
      const cdist = Math.hypot(cdx, cdy);
      if (cdist > 0.04) {
        const cstep = Math.min(cdist, 0.16 * dt);
        this.cat.x += (cdx / cdist) * cstep;
        this.cat.y += (cdy / cdist) * cstep;
        this.cat.facing = cdx >= 0 ? 1 : -1;
        this.cat.isWalking = true;
      } else {
        this.cat.isWalking = false;
      }
      if (this.cat.purrTimer > 0) this.cat.purrTimer -= dt;
    }

    // Married spouse gently stays near player in home & courtyard
    const st = this.stateRef();
    if (st.spouse && (this.zoneId === "home" || this.zoneId === "courtyard" || this.zoneId === "harbor")) {
      const tsx = Math.max(z.walkBounds.minX, Math.min(z.walkBounds.maxX, this.player.x + 0.11));
      const tsy = Math.max(z.walkBounds.minY, Math.min(z.walkBounds.maxY, this.player.y - 0.01));
      const sdx = tsx - this.spousePos.x;
      const sdy = tsy - this.spousePos.y;
      const sdist = Math.hypot(sdx, sdy);
      if (sdist > 0.06) {
        const sstep = Math.min(sdist, 0.16 * dt);
        this.spousePos.x += (sdx / sdist) * sstep;
        this.spousePos.y += (sdy / sdist) * sstep;
        this.spousePos.facing = sdx >= 0 ? 1 : -1;
        this.spousePos.walkPhase += dt * 9.5;
        this.spousePos.isWalking = true;
      } else {
        this.spousePos.isWalking = false;
        this.spousePos.facing = this.player.x >= this.spousePos.x ? 1 : -1;
      }
    }

    // Horses gentle autonomous trotting & timers in Rose Garden
    this.horses.forEach((h) => {
      if (h.happyTimer > 0) h.happyTimer -= dt;
      if (z.hasHorses) {
        h.trotCooldown -= dt;
        if (h.trotCooldown <= 0) {
          h.isTrotting = !h.isTrotting;
          h.trotCooldown = h.isTrotting ? 1.8 + Math.random() * 1.4 : 2.8 + Math.random() * 2.5;
          if (h.isTrotting) {
            const offset = h.x - h.homeX;
            h.trotDir = offset > 0.04 ? -1 : offset < -0.04 ? 1 : (Math.random() < 0.5 ? -1 : 1);
            h.facing = h.trotDir;
          }
        }
        if (h.isTrotting) {
          h.x = Math.max(0.36, Math.min(0.82, h.x + h.trotDir * 0.032 * dt));
          h.trotPhase += dt * 7.5;
        }
      }
    });

    // Update ripples & dust puffs
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].r += dt * 78;
      this.ripples[i].alpha -= dt * 1.9;
      if (this.ripples[i].alpha <= 0) this.ripples.splice(i, 1);
    }
    for (let i = this.dustPuffs.length - 1; i >= 0; i--) {
      this.dustPuffs[i].r += dt * 18;
      this.dustPuffs[i].y -= dt * 10;
      this.dustPuffs[i].alpha -= dt * 1.1;
      if (this.dustPuffs[i].alpha <= 0) this.dustPuffs.splice(i, 1);
    }

    // Update ambient particles
    const pType = z.particles;
    for (const p of this.particles) {
      if (pType === "rose_petals" || pType === "jasmine_petals") {
        p.x += (0.018 + Math.sin(this.time + p.phase) * 0.01) * dt;
        p.y += (0.025 + Math.cos(this.time * 0.8 + p.phase) * 0.008) * dt;
        if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
        if (p.x > 1.05) p.x = -0.05;
      } else if (pType === "steam_home") {
        p.y -= 0.03 * dt;
        p.x += Math.sin(this.time * 2 + p.phase) * 0.005 * dt;
        if (p.y < 0.3) { p.y = 0.72; p.x = 0.75 + (Math.random() - 0.5) * 0.14; }
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -0.05) { p.y = 1.02; p.x = Math.random(); }
        if (p.x < -0.05) p.x = 1.02;
        if (p.x > 1.05) p.x = -0.02;
      }
    }

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vrot * dt;
      c.life -= dt;
      if (c.life <= 0 || c.y > this.height + 40) this.confetti.splice(i, 1);
    }

    if (this.speechBubble) {
      this.speechBubble.timer -= dt;
      if (this.speechBubble.timer <= 0) this.speechBubble = null;
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.width, this.height);

    const rect = this.getDrawRect();
    const z = ZONES[this.zoneId];
    const prayer = PRAYER_TIMES[this.prayerIndex] || PRAYER_TIMES[3];

    // 1. Backdrop with smooth zone crossfade
    const prevImg = this.prevZoneId ? this.images[this.prevZoneId] : null;
    const curImg = this.images[this.zoneId];

    if (this.zoneFade < 1 && prevImg && prevImg.complete && prevImg.naturalWidth > 0) {
      ctx.drawImage(prevImg, rect.dx, rect.dy, rect.dw, rect.dh);
      ctx.save();
      ctx.globalAlpha = this.zoneFade;
      if (curImg && curImg.complete && curImg.naturalWidth > 0) {
        ctx.drawImage(curImg, rect.dx, rect.dy, rect.dw, rect.dh);
      }
      ctx.restore();
    } else if (curImg && curImg.complete && curImg.naturalWidth > 0) {
      ctx.drawImage(curImg, rect.dx, rect.dy, rect.dw, rect.dh);
    } else {
      ctx.fillStyle = "#192340";
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Dynamic 5-Prayer-Time Atmospheric Grading
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
    skyGrad.addColorStop(0, prayer.skyTint);
    skyGrad.addColorStop(0.58, prayer.warmTint);
    skyGrad.addColorStop(1, "rgba(0,0,0,0.08)");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Radiant Sunbeams (Dhuhr/Asr)
    if (prayer.sunbeams > 0 && this.zoneId !== "home") {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const bx = this.width * (0.2 + i * 0.28) + Math.sin(this.time * 0.4 + i) * 18;
        const beam = ctx.createLinearGradient(bx, 0, bx + 160, this.height * 0.8);
        beam.addColorStop(0, `rgba(255, 232, 165, ${0.18 * prayer.sunbeams})`);
        beam.addColorStop(1, "rgba(255, 232, 165, 0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 90, 0);
        ctx.lineTo(bx + 260, this.height * 0.85);
        ctx.lineTo(bx + 120, this.height * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Starlight & Crescent Moon (Fajr/Maghrib/Isha, outdoor zones)
    if (prayer.stars > 0 && this.zoneId !== "home") {
      ctx.save();
      for (const st of this.stars) {
        const tw = 0.45 + 0.55 * Math.sin(this.time * 2.5 + st.phase);
        ctx.fillStyle = `rgba(255, 248, 224, ${prayer.stars * tw * 0.85})`;
        ctx.beginPath();
        ctx.arc(st.x * this.width, st.y * this.height, st.size, 0, Math.PI * 2);
        ctx.fill();
      }
      if (prayer.moon > 0) {
        const mx = this.width * 0.48;
        const my = this.height * 0.14;
        ctx.save();
        ctx.globalAlpha = prayer.moon * 0.92;
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 38);
        mg.addColorStop(0, "rgba(255, 244, 198, 0.48)");
        mg.addColorStop(1, "rgba(255, 244, 198, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff7d6";
        ctx.beginPath();
        ctx.arc(mx, my, 15, 0.35 * Math.PI, 1.85 * Math.PI, false);
        ctx.arc(mx + 6.5, my - 2.5, 12.2, 1.78 * Math.PI, 0.42 * Math.PI, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. Shimmering Water Ripples & Sparkles
    if (z.waterZones && z.waterZones.length) {
      ctx.save();
      for (const wz of z.waterZones) {
        const p = this.normToScreen(wz.x, wz.y, rect);
        const rx = wz.rx * rect.dw;
        const ry = wz.ry * rect.dh;
        for (let k = 0; k < 3; k++) {
          const prog = ((this.time * 0.55 + k / 3) % 1);
          ctx.strokeStyle = `rgba(210, 255, 252, ${(1 - prog) * 0.55})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, rx * (0.25 + prog * 0.7), ry * (0.25 + prog * 0.7), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Water sparkles
        for (let k = 0; k < 8; k++) {
          const spA = Math.sin(this.time * 4 + k * 1.9);
          if (spA > 0.3) {
            const sx = p.x + Math.cos(k * 2.1) * rx * 0.65;
            const sy = p.y + Math.sin(k * 1.7) * ry * 0.55;
            ctx.fillStyle = `rgba(255, 255, 240, ${spA * 0.85})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    // 4. Flickering Brass Fanous Lantern Halos
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < z.lanterns.length; i++) {
      const l = z.lanterns[i];
      const p = this.normToScreen(l.x, l.y, rect);
      const flicker = 0.92 + Math.sin(this.time * 5.2 + i * 2.3) * 0.08;
      const rad = l.r * rect.dw * flicker * (0.8 + prayer.lanternGlow * 0.35);
      const lg = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, rad);
      lg.addColorStop(0, `rgba(255, 232, 148, ${Math.min(0.85, 0.55 * prayer.lanternGlow)})`);
      lg.addColorStop(0.45, `rgba(255, 178, 72, ${Math.min(0.48, 0.28 * prayer.lanternGlow)})`);
      lg.addColorStop(1, "rgba(255, 150, 50, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 5. Home Floor & Back Decor (rendered behind walking characters)
    const st = this.stateRef();
    const baseScale = Math.max(0.68, Math.min(1.22, this.height / 760));
    if (this.zoneId === "home" && st.equippedDecor) {
      for (const item of HOME_DECOR) {
        if (!st.equippedDecor.includes(item.id)) continue;
        if (item.layer === "floor" || item.layer === "back" || item.layer === "top") {
          const dp = this.normToScreen(item.pos.x, item.pos.y, rect);
          drawHomeDecorItem(ctx, item.id, dp.x, dp.y, baseScale, this.time);
        }
      }
    }

    // 6. Tap-to-walk ripples & footstep dust
    for (const r of this.ripples) {
      ctx.strokeStyle = `rgba(250, 218, 128, ${r.alpha})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const d of this.dustPuffs) {
      ctx.fillStyle = `rgba(245, 224, 185, ${d.alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Y-Depth Sorted Draw List (Characters, NPCs, Horses, Cat, Mid/Front Home Decor)
    const drawables = [];

    // Mid/front home decor
    if (this.zoneId === "home" && st.equippedDecor) {
      for (const item of HOME_DECOR) {
        if (!st.equippedDecor.includes(item.id)) continue;
        if (item.layer === "mid" || item.layer === "front") {
          const dp = this.normToScreen(item.pos.x, item.pos.y, rect);
          drawables.push({
            y: dp.y,
            draw: () => drawHomeDecorItem(ctx, item.id, dp.x, dp.y, baseScale, this.time)
          });
        }
      }
    }

    // Living Townspeople NPCs (including Friday Jumu'ah Mosque Congregants!)
    const activeNpcs = this.getActiveNpcs();
    for (const npc of activeNpcs) {
      const rt = this.npcRuntime.get(npc.id) || { x: npc.x, y: npc.y, facing: npc.x > 0.5 ? -1 : 1, isWalking: false, walkPhase: 0 };
      const p = this.normToScreen(rt.x, rt.y, rect);
      const depthScale = baseScale * (0.74 + (rt.y - 0.62) * 0.82);
      const displayName = this.callbacks.getNpcName ? this.callbacks.getNpcName(npc) : "";
      const hasErrand = this.callbacks.hasNpcErrand ? this.callbacks.hasNpcErrand(npc) : false;
      drawables.push({
        y: p.y,
        draw: () => drawCharacter25D(ctx, {
          x: p.x, y: p.y, scale: depthScale, facing: rt.facing,
          walkPhase: rt.walkPhase, isWalking: rt.isWalking,
          time: this.time, gender: npc.gender, heritageId: npc.heritage,
          outfitId: npc.outfit, badge: npc.badge, nameTag: displayName,
          isElder: !!npc.isElder,
          npcId: npc.id, prayerId: prayer.id,
          spriteKeyOverride: npc.spriteKey || null,
          tintFilter: npc.tintFilter || "",
          hasErrand
        })
      });
    }

    // Arabian Horses in Rose Garden & Stables
    if (z.hasHorses) {
      for (const horse of this.horses) {
        const p = this.normToScreen(horse.x, horse.y, rect);
        const depthScale = baseScale * (0.75 + (horse.y - 0.6) * 0.9);
        drawables.push({
          y: p.y,
          draw: () => drawArabianHorse(ctx, {
            x: p.x, y: p.y, scale: depthScale, facing: horse.facing,
            time: this.time, coat: horse.coat, happyTimer: horse.happyTimer,
            isTrotting: horse.isTrotting, walkPhase: horse.trotPhase, prayerId: prayer.id
          })
        });
      }
    }

    // Courtyard Cat
    if (z.hasCat) {
      const cp = this.normToScreen(this.cat.x, this.cat.y, rect);
      const cScale = baseScale * (0.82 + (this.cat.y - 0.65) * 0.7);
      drawables.push({
        y: cp.y,
        draw: () => drawCourtyardCat(ctx, {
          x: cp.x, y: cp.y, scale: cScale, facing: this.cat.facing,
          time: this.time, isWalking: this.cat.isWalking, purrTimer: this.cat.purrTimer
        })
      });
    }

    // Married Spouse Companion in Home & Courtyard
    if (st.spouse && (this.zoneId === "home" || this.zoneId === "courtyard" || this.zoneId === "harbor")) {
      const sp = this.normToScreen(this.spousePos.x, this.spousePos.y, rect);
      const sScale = baseScale * (0.82 + (this.spousePos.y - 0.64) * 0.85);
      drawables.push({
        y: sp.y,
        draw: () => drawCharacter25D(ctx, {
          x: sp.x, y: sp.y, scale: sScale, facing: this.spousePos.facing,
          walkPhase: this.spousePos.walkPhase, isWalking: this.spousePos.isWalking,
          time: this.time, gender: st.spouse.gender, heritageId: st.spouse.heritage,
          outfitId: st.spouse.outfit, nameTag: "💛 " + st.spouse.displayName,
          prayerId: prayer.id
        })
      });
    }

    // Player Character
    const pp = this.normToScreen(this.player.x, this.player.y, rect);
    const pScale = baseScale * (0.84 + (this.player.y - 0.64) * 0.88);
    drawables.push({
      y: pp.y,
      draw: () => drawCharacter25D(ctx, {
        x: pp.x, y: pp.y, scale: pScale, facing: this.player.facing,
        walkPhase: this.player.walkPhase, isWalking: this.player.isWalking,
        time: this.time, gender: st.gender, heritageId: st.heritage,
        outfitId: st.outfit, mood: this.player.mood,
        nameTag: st.name, isPlayer: true,
        prayerId: prayer.id
      })
    });

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // 8. Ambient Particles (Petals / Fireflies / Steam)
    this._renderParticles(ctx, z.particles);

    // 9. Ambient Townspeople Speech Bubbles & Direct Speech Bubble
    if (!this.speechBubble && this.ambientBubbles.length > 0) {
      for (const ab of this.ambientBubbles) {
        const rt = this.npcRuntime.get(ab.npcId);
        if (!rt) continue;
        const bp = this.normToScreen(rt.x, rt.y, rect);
        this._drawSpeechBubble(ctx, ab.text, Math.max(125, Math.min(this.width - 125, bp.x)), Math.max(96, bp.y - 155 * baseScale), true);
      }
    }
    if (this.speechBubble) {
      const bp = this.normToScreen(this.speechBubble.x, this.speechBubble.y, rect);
      this._drawSpeechBubble(ctx, this.speechBubble.text, Math.max(130, Math.min(this.width - 130, bp.x)), Math.max(96, bp.y - 155 * baseScale), false);
    }

    // 10. Celebration Confetti
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 3, c.size, c.size * 0.65);
      ctx.restore();
    }

    ctx.restore();
  }

  _renderParticles(ctx, type) {
    ctx.save();
    for (const p of this.particles) {
      // Subtle 1.15x foreground parallax drift for atmospheric particles
      const sx = ((p.x * this.width - this.camX * 0.15) % this.width + this.width) % this.width;
      const sy = ((p.y * this.height - this.camY * 0.12) % this.height + this.height) % this.height;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 3 + p.phase);
      if (type === "rose_petals") {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.time + p.phase);
        ctx.fillStyle = "rgba(232, 92, 128, 0.78)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (type === "jasmine_petals") {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.time + p.phase);
        ctx.fillStyle = "rgba(255, 252, 240, 0.85)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.2, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (type === "steam_home") {
        ctx.fillStyle = `rgba(255, 248, 236, ${0.18 * pulse})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size * 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Golden fireflies / spice motes
        ctx.fillStyle = `rgba(255, 224, 130, ${0.35 + pulse * 0.55})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawSpeechBubble(ctx, text, x, y, isAmbient = false) {
    ctx.save();
    ctx.font = "600 13px system-ui, -apple-system, sans-serif";
    const maxW = Math.min(280, this.width - 40);
    const padX = 14;
    const textW = Math.min(maxW, ctx.measureText(text).width + padX * 2);
    const boxH = 40;
    ctx.fillStyle = isAmbient ? "rgba(14, 34, 36, 0.86)" : "rgba(15, 27, 51, 0.94)";
    ctx.strokeStyle = isAmbient ? "rgba(242, 202, 107, 0.78)" : "#f2ca6b";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x - textW / 2, y - boxH / 2, textW, boxH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fdf4df";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const clipped = text.length > 42 ? text.slice(0, 41) + "…" : text;
    ctx.fillText(clipped, x, y);
    ctx.restore();
  }
}

// Live Animated Royal Mirror Wardrobe Preview Canvas
export class WardrobeMirrorRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.bg = new Image();
    this.bg.src = "assets/wardrobe_studio.jpg";
    this.time = 0;
    this.rafId = null;
    this.previewState = {
      gender: "female",
      heritage: "arab",
      outfit: "emerald_oasis",
      name: ""
    };
  }

  setPreview(st) {
    this.previewState = { ...this.previewState, ...st };
  }

  start() {
    if (this.rafId) return;
    let last = performance.now();
    const loop = (ts) => {
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      this.time += dt;
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (this.bg.complete && this.bg.naturalWidth > 0) {
      const ir = 16 / 9;
      const vr = w / h;
      let dw, dh;
      if (vr > ir) { dw = w; dh = dw / ir; } else { dh = h; dw = dh * ir; }
      ctx.drawImage(this.bg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = "#162642";
      ctx.fillRect(0, 0, w, h);
    }

    // Golden shimmer behind character
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.54, 8, w * 0.5, h * 0.54, h * 0.42);
    glow.addColorStop(0, "rgba(255, 224, 130, 0.34)");
    glow.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    drawCharacter25D(ctx, {
      x: w * 0.5,
      y: h * 0.91,
      scale: h / 225,
      facing: 1,
      walkPhase: this.time * 3.5,
      isWalking: false,
      time: this.time,
      gender: this.previewState.gender,
      heritageId: this.previewState.heritage,
      outfitId: this.previewState.outfit,
      mood: "joy",
      isPlayer: true,
      inMirror: true
    });
  }
}
