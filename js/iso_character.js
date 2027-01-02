// Muslim Life v7.2 — 3D-Rendered Stylized Modest Characters + Critters (Strict Halal)
import { SKIN_TONES } from "./data_v7.js";
import { getCompositeCharacter, drawWorldSprite, isSpritesReady } from "./sprites_v72.js";

export function drawIsoCharacter(ctx, opts) {
  const {
    x, y,
    scale = 1.0,
    gender = "female",
    age = "adult",
    beard = false,
    toneId = "olive",
    outfit = {},
    face = null,
    dir = "se",
    pose = "idle",
    walkPhase = 0,
    showPlumbob = false,
    moodColor = "#35d483",
    shadowX = 6,
    shadowY = 5,
    shadowAlpha = 0.22,
    time = 0
  } = opts;

  const ageScale = (age === "child" || age === "kid") ? 0.78 : (age === "elder" ? 0.96 : 1.0);
  const s = scale * ageScale;

  const isWalking = pose === "walk";
  const sinW = isWalking ? Math.sin(walkPhase) : 0;
  const frame = !isWalking ? 0 : (sinW > 0.28 ? 1 : (sinW < -0.28 ? 2 : 0));
  const bob = isWalking ? Math.abs(sinW) * 2.2 : Math.sin(time * 2.2) * 0.6;
  const sway = isWalking ? sinW * 0.025 : Math.sin(time * 1.3 + x * 0.01) * 0.012;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  // Soft directional contact shadow
  ctx.fillStyle = "rgba(10, 22, 18, " + (shadowAlpha + 0.08).toFixed(2) + ")";
  ctx.beginPath();
  ctx.ellipse(shadowX * 0.16 * s, 2 * s, 13.5 * s, 6.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const comp = getCompositeCharacter({
    gender, toneId, beard, outfit, dir, pose, frame, face, age, hiRes: s >= 2.0
  });

  if (comp) {
    if (pose === "sleep") {
      // Cozy horizontal resting pose on bed
      ctx.save();
      ctx.translate(0, -10 * s);
      ctx.rotate(-0.48);
      ctx.drawImage(comp.canvas, 0, 0, comp.w, comp.h, -comp.ax * s * 0.92, -comp.ay * s * 0.92, comp.dw * s * 0.92, comp.dh * s * 0.92);
      ctx.restore();
    } else {
      const sitDrop = pose === "sit" ? 5 * s : (pose === "pray_sujood" ? 3 * s : 0);
      ctx.drawImage(
        comp.canvas,
        0, 0, comp.w, comp.h,
        -comp.ax * s,
        -comp.ay * s - bob * s + sitDrop,
        comp.dw * s,
        comp.dh * s
      );
    }
  } else {
    // Lightweight instant fallback while 3D atlas loads (first ~150ms)
    const tone = SKIN_TONES.find(t => t.id === toneId) || SKIN_TONES[2];
    ctx.fillStyle = outfit.mainColor || "#1b5e4c";
    ctx.beginPath(); ctx.roundRect(-10 * s, -48 * s, 20 * s, 44 * s, 8 * s); ctx.fill();
    ctx.fillStyle = tone.skin;
    ctx.beginPath(); ctx.arc(0, -56 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
  }

  // Sims-inspired gently floating emerald/mood plumbob above player
  if (showPlumbob) {
    const py = -104 * s + Math.sin(time * 3.4) * 3.0;
    ctx.save();
    ctx.shadowColor = moodColor;
    ctx.shadowBlur = 10;
    ctx.fillStyle = moodColor;
    ctx.beginPath();
    ctx.moveTo(0, py - 10);
    ctx.lineTo(6.5, py);
    ctx.lineTo(0, py + 10);
    ctx.lineTo(-6.5, py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.beginPath();
    ctx.moveTo(0, py - 10);
    ctx.lineTo(6.5, py);
    ctx.lineTo(0, py - 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawIsoCat(ctx, x, y, dir, time, moving) {
  const bob = moving ? Math.abs(Math.sin(time * 7)) * 1.8 : Math.sin(time * 2.4) * 0.4;
  const key = (dir === "sw" || dir === "nw") ? "cat_sw" : "cat_se";
  if (isSpritesReady() && drawWorldSprite(ctx, key, x, y - bob, { scale: 0.95 })) return;
  ctx.fillStyle = "#d98b43";
  ctx.beginPath(); ctx.ellipse(x, y - 6, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawIsoBird(ctx, x, y, time, seed = 0) {
  const hop = Math.abs(Math.sin(time * 3.8 + seed)) * 2.2;
  if (isSpritesReady() && drawWorldSprite(ctx, "bird", x, y - hop, { scale: 0.9 })) return;
  ctx.fillStyle = "#e8e4dc";
  ctx.beginPath(); ctx.ellipse(x, y - 5 - hop, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
}
