// Muslim Life v5 — Gentle Halal WebAudio SFX (OFF by default, ZERO music, ZERO instruments)
export class HalalAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.enabled && !this.ctx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.enabled && this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _tone(freq, dur, type = "sine", vol = 0.045, slideTo = null) {
    if (!this.enabled) return;
    if (!this.ctx && typeof window !== "undefined") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  tap() { this._tone(520, 0.06, "sine", 0.03, 620); }
  step() { this._tone(180, 0.045, "triangle", 0.02, 130); }
  water() { this._tone(680, 0.09, "sine", 0.03, 980); }
  coin() { this._tone(880, 0.07, "sine", 0.035, 1180); }
  sparkle() {
    this._tone(740, 0.09, "sine", 0.03, 980);
    setTimeout(() => this._tone(980, 0.12, "sine", 0.03, 1320), 65);
  }
  celebrate() {
    [660, 825, 990, 1320].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.14, "sine", 0.035), i * 80);
    });
  }
  softWarn() { this._tone(320, 0.12, "sine", 0.03, 260); }
}

export const audio = new HalalAudio();
