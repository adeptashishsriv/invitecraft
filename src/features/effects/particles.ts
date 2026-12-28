/* Petals, confetti, snow and fireworks on a canvas. Each plays for a while and then
   stops, so that the card can be read in peace and a phone is not kept busy. */
import type { MovingEffect } from './effects';

interface Particle {
  x: number; y: number; vx: number; vy: number;
  size: number; color: string;
  angle: number; spin: number;
  /** Turning over in the air. */
  flip: number; flipSpeed: number;
  sway: number;
  life: number; age: number;
  kind: 'petal' | 'marigold' | 'paper' | 'flake' | 'star' | 'rocket' | 'spark';
}

/** Pulls rockets back down, in pixels per second squared. */
const ROCKET_PULL = 900;

const between = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]!;

const ROSE = ['#d81b60', '#e8487f', '#f08aad', '#b3124b'];
const MARIGOLD = ['#f5a623', '#f7bd3e', '#ee7b11'];
const PAPER = ['#be185d', '#f5a623', '#1f8a94', '#7c4dc4', '#e8487f', '#5aa845'];
const SPARKS = ['#ffd166', '#ff7aa8', '#7fe0e6', '#c9a4ff', '#fff1c4'];

/** Seconds during which new particles appear. Those in the air then finish their fall. */
export const PLAYS_FOR: Record<MovingEffect, number> = { petals: 9, confetti: 2.5, snow: 14, fireworks: 8 };

const petalShape = (c: CanvasRenderingContext2D, s: number) => {
  c.beginPath();
  c.moveTo(0, s);
  c.bezierCurveTo(-s * 0.95, s * 0.35, -s * 0.8, -s * 0.9, 0, -s * 0.72);
  c.bezierCurveTo(s * 0.8, -s * 0.9, s * 0.95, s * 0.35, 0, s);
  c.fill();
};

function draw(c: CanvasRenderingContext2D, p: Particle) {
  if (p.kind === 'rocket' || p.kind === 'spark') {
    c.globalAlpha = p.kind === 'rocket' ? 0.8 : Math.max(0, 1 - p.age / p.life) ** 1.4;
    c.strokeStyle = p.color;
    c.lineWidth = p.size;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(p.x, p.y);
    c.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08);
    c.stroke();
    return;
  }
  c.save();
  c.translate(p.x, p.y);
  c.fillStyle = p.color;
  c.globalAlpha = Math.min(1, p.age * 2);
  if (p.kind === 'flake') {
    c.globalAlpha *= 0.85;
    c.beginPath();
    c.arc(0, 0, p.size, 0, Math.PI * 2);
    c.fill();
  } else if (p.kind === 'star') {
    c.rotate(p.angle);
    c.strokeStyle = p.color;
    c.lineWidth = 1.4;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.moveTo(0, 0); c.lineTo(0, -p.size);
      c.moveTo(-p.size * 0.28, -p.size * 0.86); c.lineTo(0, -p.size * 0.58); c.lineTo(p.size * 0.28, -p.size * 0.86);
    }
    c.stroke();
  } else {
    c.rotate(p.angle);
    c.scale(Math.cos(p.flip) * 0.85 + 0.15, 1);
    if (p.kind === 'petal') petalShape(c, p.size);
    else if (p.kind === 'paper') c.fillRect(-p.size * 0.4, -p.size * 0.7, p.size * 0.8, p.size * 1.4);
    else {
      // A small marigold: two rings of petals and a darker middle.
      for (const [ring, tint] of [[1, p.color], [0.62, '#f9cf5a']] as const) {
        c.fillStyle = tint;
        c.beginPath();
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + ring;
          c.moveTo(0, 0);
          c.arc(Math.cos(a) * p.size * 0.62 * ring, Math.sin(a) * p.size * 0.62 * ring, p.size * 0.36 * ring, 0, Math.PI * 2);
        }
        c.fill();
      }
      c.fillStyle = '#c25e08';
      c.beginPath();
      c.arc(0, 0, p.size * 0.18, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

/** Plays an effect once. Returns a function that ends it early. */
export function playEffect(canvas: HTMLCanvasElement, effect: MovingEffect, onEnd?: () => void): () => void {
  const c = canvas.getContext('2d');
  if (!c) { onEnd?.(); return () => undefined; }
  let width = 0;
  let height = 0;
  const fit = () => {
    // Sharper than this is not visible on things that move, and costs battery.
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  fit();
  window.addEventListener('resize', fit);

  let particles: Particle[] = [];
  const add = (p: Partial<Particle> & Pick<Particle, 'kind' | 'x' | 'y' | 'color' | 'size'>) => particles.push({
    vx: 0, vy: 0, angle: between(0, 6.3), spin: between(-1.6, 1.6), flip: between(0, 6.3), flipSpeed: between(1.2, 3.2), sway: between(0, 6.3), life: Infinity, age: 0, ...p,
  });
  /** Wide screens get more, within reason. */
  const crowd = Math.min(1.8, Math.max(0.75, width / 800));

  const fall = (first = false) => {
    const place = { x: between(-20, width + 20), y: first ? between(-height * 0.2, height * 0.75) : -20 };
    if (effect === 'petals') {
      if (Math.random() < 0.16) add({ kind: 'marigold', ...place, color: pick(MARIGOLD), size: between(9, 14), vy: between(80, 125), flipSpeed: 0.6 });
      else add({ kind: 'petal', ...place, color: pick(Math.random() < 0.6 ? ROSE : MARIGOLD), size: between(7, 13), vy: between(60, 115) });
    } else if (effect === 'snow') {
      if (Math.random() < 0.14) add({ kind: 'star', ...place, color: '#ffffff', size: between(7, 12), vy: between(40, 70), spin: between(-0.6, 0.6) });
      else { const size = between(1.4, 4.6); add({ kind: 'flake', ...place, color: '#ffffff', size, vy: 25 + size * 14 }); }
    }
  };
  const cannon = (side: 0 | 1) => {
    for (let i = 0; i < 65 * crowd; i++) {
      const angle = between(0.95, 1.5);
      const speed = between(0.75, 1.75) * Math.min(950, height * 1.1);
      add({ kind: 'paper', x: side ? width + 5 : -5, y: height * 0.92, vx: Math.cos(angle) * speed * (side ? -1 : 1), vy: -Math.sin(angle) * speed, color: pick(PAPER), size: between(6, 11), spin: between(-6, 6), flipSpeed: between(5, 11) });
    }
  };
  const launch = () => {
    const rise = height * between(0.55, 0.88);
    // Mostly beside the card on wide screens, where the sky is free.
    const x = Math.random() < 0.5 ? between(0.06, 0.34) : between(0.66, 0.94);
    add({ kind: 'rocket', x: x * width, y: height, vx: between(-25, 25), vy: -Math.sqrt(2 * ROCKET_PULL * rise), color: '#ffe3a1', size: 2.4 });
  };
  const burst = (p: Particle) => {
    const colors = [pick(SPARKS), pick(SPARKS)];
    const reach = between(0.8, 1.2) * Math.min(330, Math.max(190, width * 0.3));
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * Math.PI * 2;
      const speed = reach * (i % 2 ? between(0.85, 1) : between(0.35, 0.65));
      add({ kind: 'spark', x: p.x, y: p.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, color: colors[i % 2]!, size: between(2.2, 3.4), life: between(1.3, 2.2) });
    }
  };

  let time = 0;
  let due = 0;
  let shots = 0;
  let last = 0;
  let frame = 0;
  if (effect === 'petals') for (let i = 0; i < 26 * crowd; i++) fall(true);
  if (effect === 'snow') for (let i = 0; i < 40 * crowd; i++) fall(true);

  const emit = (dt: number) => {
    if (time > PLAYS_FOR[effect]) return;
    if (effect === 'confetti') {
      if (shots === 0 || (shots === 1 && time > 1.3)) { cannon(0); cannon(1); shots++; }
    } else if (effect === 'fireworks') {
      if (time >= due) { launch(); due = time + (shots++ ? between(0.5, 0.95) : 0.15); }
    } else {
      due += dt * crowd * (effect === 'petals' ? 13 : 24);
      while (due >= 1) { fall(); due--; }
    }
  };
  const move = (p: Particle, dt: number) => {
    p.age += dt;
    p.angle += p.spin * dt;
    p.flip += p.flipSpeed * dt;
    if (p.kind === 'rocket') p.vy += ROCKET_PULL * dt;
    else if (p.kind === 'spark') { const drag = Math.exp(-1.5 * dt); p.vx *= drag; p.vy = p.vy * drag + 70 * dt; }
    else if (p.kind === 'paper') {
      p.vx *= Math.exp(-1.1 * dt);
      p.vy = Math.min(p.vy + 700 * dt, 170);
      p.x += Math.sin(p.age * 3 + p.sway) * 26 * dt;
    } else p.x += Math.sin(p.age * 1.3 + p.sway) * (p.kind === 'petal' ? 48 : 20) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  };

  const end = () => { cancelAnimationFrame(frame); window.removeEventListener('resize', fit); c.clearRect(0, 0, width, height); };
  const tick = (now: number) => {
    // A tab in the background gets no frames. It carries on where it was.
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    time += dt;
    emit(dt);
    for (const p of [...particles]) {
      move(p, dt);
      if (p.kind === 'rocket' && p.vy > -60) { burst(p); p.life = 0; }
    }
    particles = particles.filter((p) => p.age < p.life && (p.y < height + 30 || p.vy < 0));
    c.clearRect(0, 0, width, height);
    for (const p of particles) draw(c, p);
    c.globalAlpha = 1;
    if (time > PLAYS_FOR[effect] && !particles.length) { end(); onEnd?.(); } else frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return end;
}
