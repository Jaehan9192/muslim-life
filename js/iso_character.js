// Muslim Life v7.1 — High-Detail Layered Modest Character Renderer + Tabby Cat & Park Dove
// Cloth shading, hijab drape folds, embroidery trims, elder beards, kid scale, fluid walk & idle breathing.

import { SKIN_TONES } from "./data_v7.js";

function shadeHex(hex, percent) {
  const num = parseInt((hex || "#446655").replace("#", ""), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + Math.round(2.55 * percent)));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + Math.round(2.55 * percent)));
  const b = Math.min(255, Math.max(0, (num & 0xff) + Math.round(2.55 * percent)));
  return "rgb(" + r + "," + g + "," + b + ")";
}

export function drawIsoCharacter(ctx, opts) {
  const {
    x = 0, y = 0, scale = 1,
    gender = "female",
    age = "adult",       // "kid" | "adult" | "elder"
    beard = null,        // null | "dark" | "silver"
    toneId = "olive",
    outfit = {},
    dir = "se",
    pose = "idle",
    walkPhase = 0,
    showPlumbob = false,
    moodColor = "#2ecc71",
    shadowX = 6, shadowY = 6, shadowAlpha = 0.22,
    time = 0
  } = opts;

  const tone = SKIN_TONES.find(t => t.id === toneId) || SKIN_TONES[2];
  const ageScale = age === "kid" ? 0.78 : 1.0;
  const isBack = (dir === "nw" || dir === "ne");
  const flipX = (dir === "sw" || dir === "nw") ? -1 : 1;

  const breathe = Math.sin(time * 2.6) * 0.55;
  const bob = pose === "walk" ? Math.abs(Math.sin(walkPhase)) * 2.6 : breathe;
  const sway = pose === "walk" ? Math.sin(walkPhase) * 0.035 : 0;
  const legSwing = pose === "walk" ? Math.sin(walkPhase) * 5.8 : 0;
  const armSwing = pose === "walk" ? Math.sin(walkPhase + Math.PI) * 4.6 : Math.sin(time * 1.8) * 0.4;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * ageScale, scale * ageScale);

  // Directional soft shadow + tight AO contact shadow
  ctx.fillStyle = "rgba(12, 22, 18, " + (shadowAlpha * 0.65) + ")";
  ctx.beginPath();
  ctx.ellipse(shadowX * 0.55, shadowY * 0.25, 13, 5.5, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(10, 18, 16, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 0.5, pose === "sleep" ? 18 : 10.5, pose === "sleep" ? 7.5 : 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (pose === "sleep") {
    ctx.save();
    ctx.translate(0, -10);
    ctx.rotate(-0.35);
    ctx.fillStyle = outfit.mainColor || "#1b5e4c";
    ctx.beginPath();
    ctx.roundRect(-16, -6, 26, 12, 6);
    ctx.fill();
    ctx.fillStyle = tone.skin;
    ctx.beginPath();
    ctx.arc(-18, -2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    if (gender === "female") {
      ctx.fillStyle = outfit.headColor || "#f3ecdf";
      ctx.beginPath();
      ctx.arc(-19, -2, 8.6, 0.4, Math.PI * 2 - 0.4);
      ctx.fill();
    }
    ctx.strokeStyle = "#2a201b";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(-16, -2, 1.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (pose === "pray_sujood") {
    ctx.save();
    ctx.scale(flipX, 1);
    const mCol = outfit.mainColor || "#1b5e4c";
    const g = ctx.createLinearGradient(-12, -18, 12, -2);
    g.addColorStop(0, shadeHex(mCol, 10));
    g.addColorStop(1, shadeHex(mCol, -16));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-2, -10, 12.5, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gender === "female" ? (outfit.headColor || "#f3ecdf") : tone.skin;
    ctx.beginPath();
    ctx.arc(9.5, -6, 6.6, 0, Math.PI * 2);
    ctx.fill();
    if (gender === "male" && outfit.head && outfit.head !== "none") {
      ctx.fillStyle = outfit.headColor || "#f3ecdf";
      ctx.beginPath();
      ctx.arc(8.5, -8, 5.2, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  const sitOffset = pose === "sit" ? 6.5 : 0;
  ctx.save();
  ctx.translate(0, -bob + sitOffset);
  ctx.rotate(sway);
  ctx.scale(flipX, 1);

  const mainCol = outfit.mainColor || (gender === "female" ? "#1b5e4c" : "#e7decb");
  const mainDark = shadeHex(mainCol, -18);
  const mainLight = shadeHex(mainCol, 14);
  const outerCol = outfit.outerColor || "#b89066";
  const shoesCol = outfit.shoesColor || "#63432d";
  const headCol = outfit.headColor || "#f3ecdf";

  // 1. SHOES (shaded with sole & toe highlight)
  const leftFootX = -3.8 + legSwing * 0.65;
  const rightFootX = 3.8 - legSwing * 0.65;
  const footY = pose === "sit" ? -4 : -2.2;
  for (const fx of [leftFootX, rightFootX]) {
    ctx.fillStyle = shadeHex(shoesCol, -18);
    ctx.beginPath(); ctx.ellipse(fx, footY + 0.8, 4.3, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shoesCol;
    ctx.beginPath(); ctx.ellipse(fx, footY, 4.1, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.ellipse(fx + 1.1, footY - 0.7, 1.8, 0.8, 0, 0, Math.PI * 2); ctx.fill();
  }

  // 2. MAIN MODEST GARMENT (Rich cloth shading, folds & embroidery trims)
  const hemFlutter = pose === "walk" ? Math.sin(walkPhase) * 1.4 : 0;
  if (gender === "female") {
    const style = outfit.main || "classic_abaya";
    if (style === "tunic_trousers") {
      ctx.fillStyle = shadeHex(mainCol, -26);
      ctx.beginPath();
      ctx.roundRect(-7.6, -24, 6.8, 22, 2.5);
      ctx.roundRect(0.8, -24, 6.8, 22, 2.5);
      ctx.fill();
      const grad = ctx.createLinearGradient(-10, -44, 10, -15);
      grad.addColorStop(0, mainLight); grad.addColorStop(0.5, mainCol); grad.addColorStop(1, mainDark);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-8.4, -42.5); ctx.lineTo(8.4, -42.5);
      ctx.lineTo(11.4 + hemFlutter, -14.5); ctx.quadraticCurveTo(0, -12.5, -11.4 + hemFlutter, -14.5);
      ctx.closePath();
      ctx.fill();
      // Subtle tunic fold & gold hem piping
      ctx.strokeStyle = "rgba(226, 194, 126, 0.55)";
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(-10.8 + hemFlutter, -16); ctx.quadraticCurveTo(0, -14.2, 10.8 + hemFlutter, -16); ctx.stroke();
    } else {
      const grad = ctx.createLinearGradient(-12, -44, 12, -4);
      grad.addColorStop(0, mainLight); grad.addColorStop(0.45, mainCol); grad.addColorStop(1, mainDark);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-8.0, -43); ctx.lineTo(8.0, -43);
      ctx.lineTo(12.6 + hemFlutter, -3.5);
      ctx.quadraticCurveTo(0, -1.2, -12.6 + hemFlutter, -3.5);
      ctx.closePath();
      ctx.fill();

      // Soft vertical cloth drape folds
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 0.9;
      for (const fx of [-4.5, 0.5, 5.2]) {
        ctx.beginPath(); ctx.moveTo(fx * 0.65, -35); ctx.lineTo(fx * 1.15 + hemFlutter * 0.6, -4); ctx.stroke();
      }
      if (style === "pleated_maxi") {
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 0.8;
        for (let px = -7.5; px <= 7.5; px += 3) {
          ctx.beginPath(); ctx.moveTo(px * 0.68, -36); ctx.lineTo(px * 1.12 + hemFlutter * 0.5, -4); ctx.stroke();
        }
      } else {
        // Double embroidered hem trim
        ctx.strokeStyle = "rgba(226, 194, 126, 0.62)";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-11.8 + hemFlutter, -6); ctx.quadraticCurveTo(0, -4.0, 11.8 + hemFlutter, -6); ctx.stroke();
        ctx.strokeStyle = "rgba(226, 194, 126, 0.30)";
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(-11.4 + hemFlutter, -8.5); ctx.quadraticCurveTo(0, -6.5, 11.4 + hemFlutter, -8.5); ctx.stroke();
      }
    }
  } else {
    const style = outfit.main || "classic_thobe";
    if (style === "shirt_trousers" || style === "kurta_trousers") {
      ctx.fillStyle = "#2f3844";
      ctx.beginPath();
      ctx.roundRect(-7.2, -23, 6.4, 20.5, 2);
      ctx.roundRect(0.8, -23, 6.4, 20.5, 2);
      ctx.fill();
      const topBottom = style === "kurta_trousers" ? -13.5 : -22;
      const grad = ctx.createLinearGradient(-9, -44, 9, topBottom);
      grad.addColorStop(0, mainLight); grad.addColorStop(0.55, mainCol); grad.addColorStop(1, mainDark);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(-8.8, -43, 17.6, 43 + topBottom, 4); ctx.fill();
      if (!isBack && style === "kurta_trousers") {
        ctx.strokeStyle = "rgba(224,192,122,0.55)";
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, -31); ctx.stroke();
      }
    } else {
      const grad = ctx.createLinearGradient(-10, -44, 10, -4);
      grad.addColorStop(0, mainLight); grad.addColorStop(0.5, mainCol); grad.addColorStop(1, mainDark);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-8.4, -43); ctx.lineTo(8.4, -43);
      ctx.lineTo(10.5 + hemFlutter, -4.2); ctx.quadraticCurveTo(0, -2.5, -10.5 + hemFlutter, -4.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.10)";
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-3.2, -30); ctx.lineTo(-4.2, -5); ctx.moveTo(3.6, -30); ctx.lineTo(4.6, -5); ctx.stroke();
      if (!isBack) {
        ctx.strokeStyle = "rgba(180,150,95,0.55)";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, -42.5); ctx.lineTo(0, -32); ctx.stroke();
      }
    }
  }

  // 3. OUTER LAYER (Vest / Cardigan / Open Kimono Abaya / Eid Bisht)
  if (outfit.outer && outfit.outer !== "none") {
    const oGrad = ctx.createLinearGradient(-10, -42, 10, -6);
    oGrad.addColorStop(0, shadeHex(outerCol, 12));
    oGrad.addColorStop(1, shadeHex(outerCol, -16));
    ctx.fillStyle = oGrad;
    if (outfit.outer === "tailored_vest") {
      if (isBack) {
        ctx.beginPath(); ctx.roundRect(-8.8, -42.5, 17.6, 18.5, 2.5); ctx.fill();
      } else {
        ctx.beginPath(); ctx.roundRect(-8.8, -42.5, 7.2, 18.5, 2); ctx.roundRect(1.6, -42.5, 7.2, 18.5, 2); ctx.fill();
        ctx.fillStyle = "#d9b462";
        ctx.beginPath(); ctx.arc(-2.8, -33, 0.9, 0, Math.PI * 2); ctx.arc(-2.8, -28, 0.9, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      const len = outfit.outer === "knit_cardigan" ? -11.5 : -4.8;
      if (isBack) {
        ctx.beginPath();
        ctx.moveTo(-9.3, -42.5); ctx.lineTo(9.3, -42.5);
        ctx.lineTo(12.2 + hemFlutter, len); ctx.lineTo(-12.2 + hemFlutter, len);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(-9.3, -42.5); ctx.lineTo(-2.3, -42.5); ctx.lineTo(-3.4, len); ctx.lineTo(-11.8 + hemFlutter, len);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(2.3, -42.5); ctx.lineTo(9.3, -42.5); ctx.lineTo(11.8 + hemFlutter, len); ctx.lineTo(3.4, len);
        ctx.closePath(); ctx.fill();
        if (outfit.outer === "open_bisht" || outfit.outer === "kimono_abaya") {
          ctx.strokeStyle = "#e0ba66";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(-2.4, -42); ctx.lineTo(-3.4, len);
          ctx.moveTo(2.4, -42); ctx.lineTo(3.4, len);
          ctx.stroke();
        }
      }
    }
  }

  // 4. ARMS & HANDS (Full modest sleeves with cuff trim)
  const sleeveCol = (outfit.outer && outfit.outer !== "none" && outfit.outer !== "tailored_vest") ? outerCol : mainCol;
  const drawArm = (side, ang) => {
    ctx.save();
    ctx.translate(side * 8.2, -40);
    ctx.rotate(ang);
    ctx.fillStyle = shadeHex(sleeveCol, side < 0 ? -8 : 6);
    ctx.beginPath(); ctx.roundRect(-2.6, 0, 5.2, 16, 2.6); ctx.fill();
    // Cuff trim
    ctx.fillStyle = "rgba(226, 194, 126, 0.45)";
    ctx.fillRect(-2.5, 13.8, 5.0, 1.4);
    ctx.fillStyle = tone.skin;
    ctx.beginPath(); ctx.arc(0, 16.6, 2.4, 0, Math.PI * 2); ctx.fill();
    if (side > 0) {
      if (outfit.acc === "gold_bracelet") {
        ctx.strokeStyle = "#e6c36c"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-2.3, 14.5); ctx.lineTo(2.3, 14.5); ctx.stroke();
      } else if (outfit.acc === "wrist_tasbih") {
        ctx.fillStyle = "#8c5c32";
        for (let b = -2; b <= 2; b += 1.3) { ctx.beginPath(); ctx.arc(b, 14.6, 0.95, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
  };
  const lAng = pose === "pray_qiyam" ? -0.55 : ((pose === "wudu" || pose === "cook" || pose === "read") ? -0.75 : armSwing * 0.055);
  const rAng = pose === "pray_qiyam" ? 0.55 : ((pose === "wudu" || pose === "cook" || pose === "read") ? 0.75 : -armSwing * 0.055);
  drawArm(-1, lAng);
  drawArm(1, rAng);

  // 5. BAG LAYER
  if (outfit.bag && outfit.bag !== "none") {
    const bagCol = outfit.bagColor || "#a97648";
    ctx.strokeStyle = shadeHex(bagCol, -22); ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-6, -42); ctx.lineTo(8, -23); ctx.stroke();
    ctx.fillStyle = bagCol;
    ctx.beginPath();
    if (outfit.bag === "woven_tote") ctx.roundRect(6.5, -24, 7.8, 8.8, 2);
    else ctx.roundRect(6.8, -24, 6.8, 6.4, 2.4);
    ctx.fill();
    ctx.strokeStyle = shadeHex(bagCol, -20); ctx.lineWidth = 0.7; ctx.stroke();
    ctx.fillStyle = "#e0ba66";
    ctx.beginPath(); ctx.arc(10.2, -21, 1.1, 0, Math.PI * 2); ctx.fill();
  }

  // 6. HEAD, NECK, HIJAB/KUFI & EXPRESSIVE FACE
  ctx.fillStyle = tone.shade;
  ctx.fillRect(-2.7, -46, 5.4, 4.5);

  // Soft head gradient for 3D volume
  const headGrad = ctx.createRadialGradient(-2, -55, 2, 0, -52.5, 10);
  headGrad.addColorStop(0, shadeHex(tone.skin, 6));
  headGrad.addColorStop(1, tone.skin);
  ctx.fillStyle = headGrad;
  ctx.beginPath(); ctx.arc(0, -52.5, 9.2, 0, Math.PI * 2); ctx.fill();

  if (gender === "female") {
    const hStyle = outfit.head || "classic_wrap";
    const hGrad = ctx.createLinearGradient(-11, -63, 11, -34);
    hGrad.addColorStop(0, shadeHex(headCol, 14));
    hGrad.addColorStop(0.5, headCol);
    hGrad.addColorStop(1, shadeHex(headCol, -18));
    ctx.fillStyle = hGrad;

    if (isBack) {
      ctx.beginPath(); ctx.arc(0, -52.5, 10.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-10.4, -52); ctx.lineTo(10.4, -52);
      const drapeLen = hStyle === "layered_khimar" ? -23 : (hStyle === "flowing_shayla" ? -30 : -36);
      const wDrape = hStyle === "layered_khimar" ? 13.5 : 9.8;
      ctx.lineTo(wDrape, drapeLen);
      ctx.quadraticCurveTo(0, drapeLen + 4.5, -wDrape, drapeLen);
      ctx.closePath(); ctx.fill();
      // Back drape fold lines
      ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(-3.5, -48); ctx.lineTo(-5, drapeLen + 2); ctx.moveTo(3.5, -48); ctx.lineTo(5, drapeLen + 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, -53, 10.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      if (hStyle === "layered_khimar") {
        ctx.moveTo(-10.6, -50); ctx.quadraticCurveTo(-13.8, -36, -11.8, -25);
        ctx.quadraticCurveTo(0, -20, 11.8, -25); ctx.quadraticCurveTo(13.8, -36, 10.6, -50);
      } else if (hStyle === "flowing_shayla") {
        ctx.moveTo(-10.5, -50); ctx.lineTo(-11.2, -33);
        ctx.quadraticCurveTo(-2, -30, 9.8, -36.5); ctx.lineTo(10.5, -50);
      } else if (hStyle === "silk_drape") {
        ctx.moveTo(-10.6, -50); ctx.quadraticCurveTo(-12.2, -38, -8.2, -31);
        ctx.quadraticCurveTo(1, -28, 10.8, -34.5); ctx.lineTo(10.6, -50);
      } else {
        ctx.moveTo(-10.4, -50); ctx.quadraticCurveTo(-10.2, -36.5, 0, -34.5); ctx.quadraticCurveTo(10.2, -36.5, 10.4, -50);
      }
      ctx.closePath(); ctx.fill();

      // Inner face cleanly framed with soft shadow under top hijab edge
      ctx.fillStyle = headGrad;
      ctx.beginPath(); ctx.ellipse(0.8, -51.8, 7.1, 7.7, 0, 0, Math.PI * 2); ctx.fill();

      // Hijab drape fold highlights & chin fold
      ctx.strokeStyle = hStyle === "silk_drape" ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.14)";
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(0.5, -51.8, 8.2, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7.5, -45); ctx.quadraticCurveTo(0, -40, 7.5, -44); ctx.stroke();

      if (outfit.acc === "pearl_brooch") {
        ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = "#d9b462"; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(-5.2, -41.5, 2.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
  } else {
    ctx.fillStyle = beard === "silver" ? "#d5d8dc" : tone.hair;
    if (isBack) {
      ctx.beginPath(); ctx.arc(0, -53, 9.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, -54.5, 9.4, Math.PI * 0.94, Math.PI * 2.08); ctx.fill();
    }
    if (outfit.head && outfit.head !== "none") {
      const kGrad = ctx.createLinearGradient(-8, -64, 8, -56);
      kGrad.addColorStop(0, shadeHex(headCol, 12)); kGrad.addColorStop(1, shadeHex(headCol, -12));
      ctx.fillStyle = kGrad;
      ctx.beginPath(); ctx.roundRect(-8.3, -63.8, 16.6, 7.4, [5.5, 5.5, 1.5, 1.5]); ctx.fill();
      if (outfit.head === "royal_kufi") {
        ctx.strokeStyle = "#e0ba66"; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(-7.6, -58.2); ctx.lineTo(7.6, -58.2); ctx.stroke();
      }
    }
  }

  // Expressive warm face + optional elder/adult beard
  if (!isBack) {
    if (beard && gender === "male") {
      ctx.fillStyle = beard === "silver" ? "#dde0e4" : tone.hair;
      ctx.beginPath();
      ctx.arc(0.8, -48.5, 6.8, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.quadraticCurveTo(0.8, -43.5, -5.2, -47.5);
      ctx.fill();
    }

    ctx.fillStyle = tone.blush;
    ctx.beginPath();
    ctx.ellipse(-2.8, -50.2, 1.8, 1.1, 0, 0, Math.PI * 2);
    ctx.ellipse(4.4, -50.2, 1.8, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft expressive eyes
    ctx.fillStyle = "#201814";
    ctx.beginPath();
    ctx.ellipse(-1.8, -52.5, 1.3, 1.6, 0, 0, Math.PI * 2);
    ctx.ellipse(3.6, -52.5, 1.3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-1.4, -53.1, 0.52, 0, Math.PI * 2);
    ctx.arc(4.0, -53.1, 0.52, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = beard === "silver" ? "#b8bdc2" : tone.brow;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(-3.2, -55.1); ctx.quadraticCurveTo(-1.8, -55.7, -0.4, -55.1);
    ctx.moveTo(2.2, -55.1); ctx.quadraticCurveTo(3.6, -55.7, 5.0, -55.1);
    ctx.stroke();

    ctx.strokeStyle = "#8a4b3f";
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.arc(0.9, -49.6, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    if (outfit.acc === "glasses") {
      ctx.strokeStyle = "#4b3b2e"; ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.arc(-1.8, -52.4, 2.45, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(3.6, -52.4, 2.45, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.65, -52.4); ctx.lineTo(1.15, -52.4); ctx.stroke();
    }
  }

  ctx.restore();

  // Floating soft green diamond mood indicator
  if (showPlumbob) {
    const floatY = -75 + Math.sin(time * 3.2) * 2.5;
    ctx.save();
    ctx.translate(0, floatY);
    ctx.fillStyle = moodColor;
    ctx.beginPath();
    ctx.moveTo(0, -8.5); ctx.lineTo(5.4, 0); ctx.lineTo(0, 8.5); ctx.lineTo(-5.4, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath(); ctx.moveTo(0, -8.5); ctx.lineTo(5.4, 0); ctx.lineTo(0, -1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(0, -8.5); ctx.lineTo(5.4, 0); ctx.lineTo(0, 8.5); ctx.lineTo(-5.4, 0); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// Friendly tabby cat (small realistic scale ~16px wide!)
export function drawIsoCat(ctx, x, y, dir, time, moving) {
  ctx.save();
  ctx.translate(x, y);
  const flip = (dir === "sw" || dir === "nw") ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.beginPath(); ctx.ellipse(0, 1, 8, 3.8, 0, 0, Math.PI * 2); ctx.fill();
  const hop = moving ? Math.abs(Math.sin(time * 10)) * 2 : 0;
  ctx.translate(0, -hop);
  // Tail
  ctx.strokeStyle = "#c98544"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, -5); ctx.quadraticCurveTo(-11, -11 + Math.sin(time * 4) * 2, -8, -14); ctx.stroke();
  // Body
  ctx.fillStyle = "#d99652";
  ctx.beginPath(); ctx.ellipse(0, -5.5, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  // Tabby stripes
  ctx.strokeStyle = "#9c5e27"; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(-2, -9.5); ctx.lineTo(-2, -6); ctx.moveTo(1.5, -9.5); ctx.lineTo(1.5, -6); ctx.stroke();
  // Head & pointed ears
  ctx.fillStyle = "#e0a15e";
  ctx.beginPath(); ctx.arc(6, -9.5, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(3.5, -12.5); ctx.lineTo(4.2, -16); ctx.lineTo(6.5, -13);
  ctx.moveTo(6.5, -13); ctx.lineTo(8.5, -15.8); ctx.lineTo(9.2, -12);
  ctx.fill();
  ctx.fillStyle = "#221a14";
  ctx.beginPath(); ctx.arc(7.6, -9.8, 0.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Gentle white park dove hopping near the fountain
export function drawIsoBird(ctx, x, y, time, seed) {
  ctx.save();
  ctx.translate(x, y);
  const hop = Math.abs(Math.sin(time * 4.5 + seed)) * 3;
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.beginPath(); ctx.ellipse(0, 1, 4.5, 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.translate(0, -hop);
  ctx.fillStyle = "#f4f6f5";
  ctx.beginPath(); ctx.ellipse(0, -4, 5, 3, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -6.5, 2.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d99b38";
  ctx.beginPath(); ctx.moveTo(6, -6.5); ctx.lineTo(8, -5.8); ctx.lineTo(6, -5.2); ctx.fill();
  ctx.restore();
}
