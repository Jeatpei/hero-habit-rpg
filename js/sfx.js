// 100% 離線 Web Audio API RPG 戰鬥、升級與扭蛋音效引擎

class RpgSound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  tone(ctx, type, f1, f2, start, dur, gainPeak = 0.3) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, start);
    if (f2 !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  play(kind) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (kind === 'hit') {
      this.tone(ctx, 'sawtooth', 420, 120, t, 0.14, 0.28);
      this.tone(ctx, 'triangle', 680, 920, t + 0.06, 0.12, 0.25);
    } else if (kind === 'levelup') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this.tone(ctx, 'triangle', f, null, t + i * 0.09, 0.28, 0.32);
      });
    } else if (kind === 'bossdown') {
      [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
        this.tone(ctx, 'triangle', f, null, t + i * 0.08, 0.32, 0.3);
      });
    } else if (kind === 'gacha') {
      [440, 554, 659, 880].forEach((f, i) => {
        this.tone(ctx, 'sine', f, f * 1.05, t + i * 0.09, 0.16, 0.28);
      });
    } else if (kind === 'ssr') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        this.tone(ctx, 'triangle', f, null, t + i * 0.08, 0.42, 0.34);
      });
    } else if (kind === 'coin') {
      this.tone(ctx, 'sine', 987.77, null, t, 0.09, 0.28);
      this.tone(ctx, 'sine', 1318.5, null, t + 0.07, 0.25, 0.32);
    } else if (kind === 'undo') {
      this.tone(ctx, 'sine', 360, 220, t, 0.12, 0.2);
    }
  }
}

export const rpgSfx = new RpgSound();

// 輕量紙花特效
export function burstConfetti(count = 75) {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#1E7A56', '#E8A317', '#D94632', '#26679E', '#E07022', '#FFFDF8'];
  const ps = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2;
    const sp = 4 + Math.random() * 8;
    return {
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.32,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 6,
      s: 6 + Math.random() * 6,
      c: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * 360,
      vr: (Math.random() - 0.5) * 14,
      al: 1
    };
  });
  let f = 0;
  function step() {
    f++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of ps) {
      p.vy += 0.25;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      if (f > 48) p.al -= 0.022;
      if (p.al > 0 && p.y < canvas.height + 20) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.al);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.r * Math.PI) / 180);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.65);
        ctx.restore();
      }
    }
    if (alive && f < 130) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}
