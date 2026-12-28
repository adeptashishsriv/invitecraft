/* Toran Cards' original artwork. Colours are slot names (main, dark, accent,
   leaf, ...) that a template or a user can recolour. */
import { drawBlessings } from './art-blessings.mjs';
import { drawNewYear } from './art-newyear.mjs';
import { drawSchool } from './art-school.mjs';
import { C, L, M, Pen, at, circle, cubicAt, curve, leaf, line, notchPetal, petal, poly, rect, seeded } from './pen.mjs';

export const decorations = [];
const art = (id, name, group, width, height, colors, draw, tier = 'free') => {
  const pen = new Pen();
  draw(pen);
  decorations.push({ id, name, group, tier, width, height, colors, layers: pen.layers });
};

const ROSE = { main: '#E8A0A8', dark: '#C76B7A', accent: '#F6D5D3', leaf: '#7E9A7A', stem: '#5E7A5F' };

/* Flower heads, drawn around 0,0 with radius ~100 ------------------------ */
const rose = (g, c = {}) => {
  const { main = 'main', dark = 'dark', accent = 'accent' } = c;
  g.ring(5, () => g.fill(petal(102, 112), main), 10);
  g.ring(5, () => g.fill(petal(84, 92), accent, 0.55), 46);
  g.ring(5, () => g.fill(petal(70, 78), main), 20);
  g.ring(4, () => g.fill(petal(54, 62), dark, 0.55), 50);
  g.ring(3, () => g.fill(petal(38, 48), main), 15);
  g.fill(circle(0, 0, 17), dark, 0.75);
  g.stroke(M(-6, 4) + C(-10, -10, 10, -12, 9, 1) + C(8, 12, -14, 14, -17, -2) + C(-18, -20, 14, -26, 22, -4), accent, 3);
};
const peony = (g, c = {}) => {
  const { main = 'main', dark = 'dark', accent = 'accent' } = c;
  g.ring(8, () => g.fill(notchPetal(104, 84), main, 0.9), 0);
  g.ring(8, () => g.fill(notchPetal(84, 72), accent, 0.6), 22);
  g.ring(7, () => g.fill(notchPetal(66, 58), main, 0.95), 8);
  g.ring(6, () => g.fill(notchPetal(48, 44), dark, 0.5), 30);
  g.ring(5, () => g.fill(notchPetal(32, 32), accent, 0.85), 0);
  g.fill(circle(0, 0, 9), dark);
};
const anemone = (g, c = {}) => {
  const { main = 'accent', dark = 'dark', eye = 'eye' } = c;
  g.ring(7, () => g.fill(petal(100, 88), main), 0);
  g.ring(7, () => { g.stroke(line(0, -34, 0, -80), dark, 2, 0.35); g.stroke(line(0, -34, 14, -72), dark, 1.6, 0.25); g.stroke(line(0, -34, -14, -72), dark, 1.6, 0.25); });
  g.ring(20, (i) => { g.stroke(line(0, -16, 0, i % 2 ? -32 : -38), eye, 1.8); g.fill(circle(0, i % 2 ? -33 : -40, 3), eye); });
  g.fill(circle(0, 0, 17), eye);
};
const daisy = (g, c = {}) => {
  const { main = 'main', eye = 'eye' } = c;
  g.ring(13, () => g.fill(petal(98, 34), main));
  g.fill(circle(0, 0, 26), eye);
  g.fill(circle(-5, -6, 12), '#FFFFFF', 0.25);
};
const marigold = (g, c = {}) => {
  const { main = 'main', dark = 'dark' } = c;
  g.ring(16, () => g.fill(notchPetal(100, 44), dark));
  g.ring(14, () => g.fill(notchPetal(84, 42), main), 9);
  g.ring(12, () => g.fill(notchPetal(66, 38), dark, 0.7), 0);
  g.ring(10, () => g.fill(notchPetal(50, 34), main), 12);
  g.ring(7, () => g.fill(notchPetal(32, 26), dark, 0.75), 0);
  g.fill(circle(0, 0, 11), main);
};
/** A lighter marigold for garlands, where dozens are drawn small. */
const marigoldBud = (g, c = {}) => {
  const { main = 'main', dark = 'dark' } = c;
  const ruff = (n, r1, r2, off) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = ((i + off) / n) * Math.PI; const r = i % 2 ? r2 : r1; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return curve(p, true); };
  g.fill(ruff(12, 102, 86, 0), dark); g.fill(ruff(11, 82, 68, 0.6), main); g.fill(ruff(9, 60, 47, 0.2), dark, 0.7); g.fill(ruff(7, 40, 28, 0.5), main); g.fill(circle(0, 0, 13), dark, 0.75);
};
const blossom = (g, c = {}) => {
  const { main = 'main', dark = 'dark', eye = 'eye' } = c;
  g.ring(5, () => { g.fill(notchPetal(96, 92), main); g.stroke(line(0, -20, 0, -56), dark, 3, 0.4); });
  g.ring(10, (i) => { g.stroke(line(0, -8, 0, i % 2 ? -30 : -40), dark, 2.4); g.fill(circle(0, i % 2 ? -31 : -42, 4.5), eye); });
  g.fill(circle(0, 0, 9), dark);
};

/* Greenery ---------------------------------------------------------------- */
const veined = (g, len, w, fill = 'leaf', vein = 'stem') => {
  g.fill(leaf(len, w), fill);
  g.stroke(line(0, 0, 0, -len * 0.86), vein, Math.max(1.5, len * 0.018), 0.6);
};
/** Leaves along a cubic stem. */
const branch = (g, b, { n = 9, size = 90, w = 0.42, spread = 48, shape = 'leaf', fill = 'leaf', stem = 'stem', taper = 0.45, sw = 4, tip = true } = {}) => {
  g.stroke(M(b[0], b[1]) + C(...b.slice(2)), stem, sw);
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 0.6);
    const [x, y, deg] = cubicAt(b, t);
    const s = size * (1 - taper * t);
    for (const side of [-1, 1]) {
      g.with(at(x, y, deg + 90 + side * spread), () => {
        if (shape === 'round') { g.stroke(line(0, 0, 0, -s * 0.2), stem, sw * 0.6); g.fill(circle(0, -s * 0.55, s * 0.36, s * 0.42), fill, 0.92); g.stroke(line(0, -s * 0.18, 0, -s * 0.8), stem, 1.6, 0.45); }
        else if (shape === 'berry') { g.stroke(line(0, 0, 0, -s * 0.6), stem, sw * 0.5); g.fill(circle(0, -s * 0.68, s * 0.15), fill); }
        else veined(g, s, s * w, fill, stem);
      });
    }
  }
  if (tip) { const [x, y, deg] = cubicAt(b, 1); g.with(at(x, y, deg + 90), () => (shape === 'round' ? g.fill(circle(0, -size * 0.2, size * 0.18, size * 0.22), fill) : shape === 'berry' ? g.fill(circle(0, 0, size * 0.1), fill) : veined(g, size * 0.6, size * 0.6 * w, fill, stem))); }
};
const put = (g, x, y, s, fn, deg = 0, c) => g.with(at(x, y, deg, s), () => fn(g, c));

/* Florals ----------------------------------------------------------------- */
art('rose', 'Rose', 'Flowers', 220, 220, { main: ROSE.main, dark: ROSE.dark, accent: ROSE.accent }, (g) => put(g, 110, 110, 1.05, rose));
art('peony', 'Peony', 'Flowers', 220, 220, { main: '#F0B8C0', dark: '#C9506B', accent: '#FBE3E1' }, (g) => put(g, 110, 110, 1.02, peony));
art('anemone', 'Anemone', 'Flowers', 220, 220, { accent: '#F7F2EE', dark: '#8C93A8', eye: '#1F2A44' }, (g) => put(g, 110, 110, 1.05, anemone));
art('daisy', 'Daisy', 'Flowers', 210, 210, { main: '#FFFFFF', eye: '#F2B632' }, (g) => put(g, 105, 105, 1, daisy));
art('blossom', 'Cherry blossom', 'Flowers', 210, 210, { main: '#F9C9D4', dark: '#D7688A', eye: '#F4C95D' }, (g) => put(g, 105, 108, 1, blossom));
art('marigold', 'Marigold', 'Flowers', 210, 210, { main: '#F9A620', dark: '#E2711D' }, (g) => put(g, 105, 105, 1.02, marigold));

art('eucalyptus', 'Eucalyptus branch', 'Leaves', 320, 760, { leaf: '#9DB4A3', stem: '#6C8573' }, (g) =>
  branch(g, [150, 750, 60, 520, 260, 330, 160, 60], { n: 10, size: 135, shape: 'round', spread: 62, taper: 0.5 }));
art('olive', 'Olive branch', 'Leaves', 330, 760, { leaf: '#8A9A6B', stem: '#5F6E47' }, (g) =>
  branch(g, [170, 750, 80, 520, 260, 330, 165, 90], { n: 9, size: 150, w: 0.24, spread: 38 }));
art('fern', 'Fern', 'Leaves', 420, 760, { leaf: '#4F7A5B', stem: '#2F5540' }, (g) =>
  branch(g, [210, 755, 150, 520, 270, 330, 210, 60], { n: 17, size: 185, w: 0.17, spread: 58, taper: 0.8 }));
art('berries', 'Berry sprig', 'Leaves', 300, 560, { leaf: '#C0392B', stem: '#7A5C45' }, (g) =>
  branch(g, [150, 550, 100, 380, 220, 230, 150, 60], { n: 7, size: 150, shape: 'berry', spread: 36, sw: 5, taper: 0.3 }));
art('monstera', 'Monstera leaf', 'Leaves', 600, 640, { leaf: '#1F6B4F', stem: '#8CC3A0' }, (g) => {
  // Each side is a run of lobes separated by slits that reach towards the midrib.
  const half = (s) => {
    const X = (v) => 300 + s * v;
    const lobes = [[150, 60, 262, 150, 110, 196], [262, 176, 288, 262, 96, 276], [290, 288, 282, 368, 92, 352], [276, 392, 236, 464, 88, 424], [222, 486, 160, 548, 70, 494]];
    let d = M(300, 120) + C(X(40), 70, X(90), 44, X(150), 60);
    lobes.forEach(([ax, ay, bx, by, cx, cy], i) => {
      if (i) d += C(X(cx + 60), ay - 30, X(ax - 40), ay - 14, X(ax), ay);
      d += C(X(ax + 36), ay + 26, X(bx + 12), by - 40, X(bx), by) + C(X(bx - 50), by + 10, X(cx + 60), cy + 8, X(cx), cy);
    });
    return d + C(X(100), 540, X(40), 610, 300, 632) + 'Z';
  };
  for (const s of [-1, 1]) g.fill(half(s), 'leaf');
  g.stroke(M(300, 120) + C(296, 300, 304, 450, 300, 635), 'stem', 7, 0.8);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.stroke(M(300, 235 + i * 74) + C(300 + s * 60, 210 + i * 74, 300 + s * 120, 180 + i * 72, 300 + s * (175 - i * 14), 150 + i * 80), 'stem', 4, 0.55);
});
art('palm', 'Palm leaf', 'Leaves', 760, 760, { leaf: '#2E8B6B', stem: '#1D5F49' }, (g) => {
  const b = [40, 740, 180, 480, 360, 300, 680, 120];
  for (let i = 1; i <= 17; i++) {
    const t = i / 17.5; const [x, y, deg] = cubicAt(b, t); const s = 330 * Math.sin(Math.PI * (0.22 + 0.68 * t));
    for (const side of [-1, 1]) g.with(at(x, y, deg + 90 + side * 42), () => g.fill(leaf(s, 40, 0.3), 'leaf', side > 0 ? 0.95 : 0.8));
  }
  g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 8);
});

const bouquet = (g, flower, colors) => {
  const leafy = (x, y, deg, s, o = {}) => g.with(at(x, y, deg, s), () => branch(g, [0, 0, -40, -110, 40, -230, 0, -340], { n: 6, size: 110, w: 0.36, spread: 44, ...o }));
  leafy(170, 170, 100, 1.5); leafy(170, 170, 168, 1.5); leafy(210, 210, 134, 1.15, { shape: 'round', fill: 'leaf2' });
  leafy(330, 120, 76, 0.95, { shape: 'round', fill: 'leaf2' }); leafy(120, 330, 196, 0.95, { shape: 'round', fill: 'leaf2' });
  leafy(290, 180, 118, 0.95, { shape: 'berry', fill: 'dark' }); leafy(180, 290, 152, 0.95, { shape: 'berry', fill: 'dark' });
  put(g, 130, 380, 0.95, flower[1], 20, colors); put(g, 395, 120, 1, flower[1], 60, colors);
  put(g, 280, 280, 0.72, flower[2], 0, colors); put(g, 165, 165, 1.75, flower[0], 12, colors);
  put(g, 515, 60, 0.55, flower[2], 0, colors); put(g, 62, 515, 0.55, flower[2], 30, colors);
};
const BOUQUET = { ...ROSE, leaf2: '#A9BDA4', eye: '#D9A441' };
art('rose-corner', 'Rose corner', 'Flowers', 760, 760, BOUQUET, (g) => bouquet(g, [rose, peony, blossom]));
art('peony-corner', 'Peony corner', 'Flowers', 760, 760, { ...BOUQUET, main: '#D9587A', dark: '#8E1F45', accent: '#F4B6C2', leaf: '#3F6B55', leaf2: '#7FA08A', stem: '#2D4F3F' }, (g) => bouquet(g, [peony, rose, blossom]), 'premium');
art('anemone-corner', 'Anemone corner', 'Flowers', 760, 760, { main: '#A9BCD6', dark: '#6C82A8', accent: '#F8F5F0', eye: '#1F2A44', leaf: '#5B7387', leaf2: '#A8B9C4', stem: '#46596B' }, (g) => bouquet(g, [anemone, rose, anemone]), 'premium');

art('floral-swag', 'Floral swag', 'Flowers', 1200, 470, BOUQUET, (g) => {
  for (const s of [-1, 1]) {
    const m = (x, y, deg, k, o) => g.with(at(600 + s * x, y, s * deg, k), () => branch(g, [0, 0, -30, -110, 30, -230, 0, -350], { n: 7, size: 105, w: 0.34, spread: 42, ...o }));
    m(150, 230, 100, 1.2); m(150, 220, 78, 1.05, { shape: 'round', fill: 'leaf2' }); m(110, 270, 122, 0.95, { shape: 'berry', fill: 'dark' }); m(60, 200, 40, 0.5, {}); m(80, 270, 146, 0.5, {});
    put(g, 600 + s * 300, 250, 0.62, blossom, 20); put(g, 600 + s * 175, 235, 0.98, peony, 30 * s);
  }
  put(g, 600, 230, 1.45, rose);
});
art('leaf-wreath', 'Leaf wreath', 'Leaves', 1000, 1000, { leaf: '#8FA88F', leaf2: '#C2D0B8', stem: '#667F68', accent: '#D8B26E' }, (g) => {
  g.stroke(circle(500, 500, 400), 'stem', 3, 0.7);
  for (let i = 0; i < 44; i++) g.with(at(500, 500, (i * 360) / 44), () => {
    g.with(at(0, -400, 62), () => veined(g, 118, 44, i % 3 ? 'leaf' : 'leaf2'));
    g.with(at(0, -400, 116), () => veined(g, 104, 40, i % 2 ? 'leaf2' : 'leaf'));
    if (i % 4 === 0) g.fill(circle(0, -462, 9), 'accent').fill(circle(14, -340, 7), 'accent');
  });
});
art('blossom-branch', 'Blossom branch', 'Flowers', 1000, 620, { main: '#F9C9D4', dark: '#D7688A', eye: '#F4C95D', stem: '#6B4A3F', leaf: '#9CB58A' }, (g) => {
  const b = [-20, 60, 300, 40, 520, 330, 980, 420];
  g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 15);
  g.stroke(M(250, 90) + C(330, 60, 420, 80, 560, 40), 'stem', 9); g.stroke(M(400, 170) + C(420, 290, 480, 380, 460, 540), 'stem', 9); g.stroke(M(640, 315) + C(700, 270, 760, 260, 850, 200), 'stem', 8);
  for (const [x, y, d] of [[320, 60, 30], [540, 340, 200], [700, 330, 210], [430, 420, 120], [760, 250, 60], [150, 80, 200], [900, 400, 40]]) g.with(at(x, y, d), () => veined(g, 82, 30));
  for (const [x, y, s, d] of [[120, 52, 0.72, 0], [250, 110, 0.9, 20], [395, 175, 0.75, 50], [420, 60, 0.6, 10], [560, 40, 0.75, 40], [540, 258, 0.95, 15], [470, 390, 0.62, 5], [460, 535, 0.72, 44], [690, 330, 0.7, 0], [850, 198, 0.75, 30], [820, 385, 0.62, 12], [965, 420, 0.5, 9]]) put(g, x, y, s, blossom, d);
  for (const [x, y] of [[330, 20], [620, 85], [390, 500], [760, 180], [905, 340]]) g.fill(circle(x, y, 13), 'main').stroke(line(x, y, x - 14, y + 26), 'stem', 4);
});
art('meadow', 'Wildflower meadow', 'Flowers', 1500, 640, { main: '#E4572E', dark: '#A83A1D', accent: '#F7C548', eye: '#3B2A20', leaf: '#5C8D59', leaf2: '#8DB580', stem: '#3F6B45', blue: '#5B7DB1', white: '#FFFFFF' }, (g) => {
  const r = seeded(7);
  for (let i = 0; i < 90; i++) { const x = r() * 1540 - 20; const h = 150 + r() * 260; const b = (r() - 0.5) * 120; g.fill(M(x - 7, 660) + C(x - 4, 660 - h * 0.5, x + b * 0.3, 660 - h * 0.8, x + b, 660 - h) + C(x + b * 0.4 + 6, 660 - h * 0.7, x + 8, 660 - h * 0.4, x + 8, 660) + 'Z', i % 3 ? 'leaf' : 'leaf2', 0.85); }
  const stems = [];
  for (let i = 0; i < 26; i++) { const x = 30 + i * 57 + (r() - 0.5) * 30; const y = 60 + r() * 330; stems.push([x, y, i]); g.stroke(M(x + (r() - 0.5) * 50, 660) + C(x + 14, 560, x - 12, y + 140, x, y), 'stem', 5); if (i % 2) g.with(at(x + 2, y + 170, i % 4 ? 55 : -55), () => veined(g, 95, 24)); }
  for (const [x, y, i] of stems) {
    const k = i % 5;
    if (k === 0) g.with(at(x, y, 0, 0.62), () => { g.ring(5, () => g.fill(petal(100, 118), 'main')); g.ring(5, () => g.fill(petal(62, 70), 'dark', 0.4), 36); g.fill(circle(0, 0, 20), 'eye'); g.ring(12, () => g.fill(circle(0, -29, 4), 'eye')); });
    else if (k === 1) put(g, x, y, 0.42, daisy, 0, { main: 'white', eye: 'accent' });
    else if (k === 2) g.with(at(x, y, 0, 0.5), () => { g.ring(11, () => g.fill(notchPetal(96, 40), 'blue')); g.ring(8, () => g.fill(notchPetal(54, 28), 'blue', 0.6), 20); g.fill(circle(0, 0, 16), 'eye', 0.6); });
    else if (k === 3) for (let j = 0; j < 9; j++) g.fill(circle(x + (j % 2 ? 11 : -11) * (1 - j / 12), y + 80 - j * 13, 12 - j * 0.8), 'accent');
    else put(g, x, y, 0.4, daisy, 0, { main: 'accent', eye: 'dark' });
  }
});
art('tropical-corner', 'Tropical corner', 'Leaves', 860, 860, { leaf: '#1F7A5C', leaf2: '#56B08A', stem: '#0F4F3A', main: '#FF6F61', dark: '#C63D4F', accent: '#FFD166' }, (g) => {
  const frond = (deg, s, fill) => g.with(at(20, 20, deg, s), () => { for (let i = 1; i <= 15; i++) { const y = -i * 48; const len = 300 * Math.sin(Math.PI * (0.18 + (0.74 * i) / 15)); for (const q of [-1, 1]) g.with(at(0, y, q * 46), () => g.fill(leaf(len, 40, 0.3), fill, 0.95)); } g.stroke(line(0, 0, 0, -770), 'stem', 8); });
  frond(98, 1, 'leaf2'); frond(172, 1, 'leaf2'); frond(135, 1.02, 'leaf'); 
  const paddle = (deg, s) => g.with(at(0, 0, deg, s), () => { g.fill(leaf(640, 210), 'leaf'); g.stroke(line(0, 0, 0, -600), 'leaf2', 7); for (let i = 1; i < 10; i++) for (const q of [-1, 1]) g.stroke(M(0, -i * 58) + C(q * 50, -i * 58 - 30, q * 90, -i * 58 - 60, q * 110, -i * 58 - 95), 'leaf2', 3, 0.6); });
  paddle(116, 0.85); paddle(154, 0.85);
  const hib = (x, y, s, d) => g.with(at(x, y, d, s), () => { g.ring(5, () => { g.fill(notchPetal(150, 140), 'main'); g.stroke(line(0, -20, 0, -110), 'dark', 5, 0.35); g.fill(petal(62, 44), 'dark', 0.7); }); g.stroke(M(0, 0) + C(30, -40, 60, -70, 100, -110), 'accent', 9); for (let i = 0; i < 6; i++) g.fill(circle(66 + i * 7, -76 - i * 8 + (i % 2 ? 9 : -9), 7), 'accent'); });
  hib(190, 190, 1.05, 0); hib(400, 120, 0.7, 40); hib(120, 410, 0.7, 80);
}, 'premium');
art('laurel', 'Laurel', 'Leaves', 900, 420, { leaf: '#C9A45C', stem: '#A8853F' }, (g) => {
  for (const s of [-1, 1]) { const b = [450, 400, 450 + s * 200, 400, 450 + s * 390, 260, 450 + s * 400, 30]; branch(g, b, { n: 12, size: 88, w: 0.34, spread: 34, taper: 0.35 }); }
});

/* Indian celebrations ------------------------------------------------------ */
art('mandala', 'Mandala', 'Indian', 1000, 1000, { main: '#C2387A', dark: '#7B1E57', accent: '#F2A93B', light: '#FBE3C2' }, (g) => g.with(at(500, 500), () => {
  g.ring(32, () => g.fill(circle(0, -480, 9), 'accent'));
  g.ring(16, () => { g.fill(leaf(150, 120, 0.6), 'none'); });
  g.layers = g.layers.filter((l) => l.fill !== 'none');
  g.ring(16, () => g.with(at(0, -300), () => { g.fill(leaf(160, 92, 0.42), 'main'); g.fill(leaf(120, 58, 0.42), 'light'); g.fill(leaf(84, 32, 0.42), 'accent'); }));
  g.ring(16, () => g.with(at(0, -330), () => g.fill(leaf(86, 38, 0.42), 'dark')), 11.25);
  g.ring(16, () => g.fill(circle(0, -430, 8), 'dark'), 11.25);
  g.fill(circle(0, 0, 318), 'dark'); g.stroke(circle(0, 0, 304), 'accent', 5);
  g.ring(40, () => g.fill(circle(0, -286, 7), 'light'));
  g.fill(circle(0, 0, 268), 'main');
  g.ring(12, () => g.with(at(0, -150), () => { g.fill(leaf(112, 100, 0.5), 'light'); g.fill(leaf(84, 66, 0.5), 'accent'); g.fill(leaf(52, 34, 0.5), 'dark'); }));
  g.ring(12, () => g.fill(circle(0, -246, 8), 'light'), 15);
  g.fill(circle(0, 0, 160), 'dark'); g.stroke(circle(0, 0, 148), 'accent', 4);
  g.ring(8, () => { g.fill(petal(138, 80), 'accent'); g.fill(petal(108, 54), 'main'); g.fill(petal(70, 28), 'light'); });
  g.fill(circle(0, 0, 34), 'dark'); g.ring(8, () => g.fill(circle(0, -22, 5), 'light')); g.fill(circle(0, 0, 11), 'accent');
}));
art('mandala-line', 'Line mandala', 'Indian', 1000, 1000, { main: '#C9A45C' }, (g) => g.with(at(500, 500), () => {
  const s = (d, w = 3.5) => g.stroke(d, 'main', w);
  s(circle(0, 0, 40)); s(circle(0, 0, 60)); s(circle(0, 0, 190)); s(circle(0, 0, 204), 2); s(circle(0, 0, 340)); s(circle(0, 0, 354), 2);
  g.ring(12, () => s(petal(180, 82))); g.ring(12, () => s(leaf(130, 34))); 
  g.ring(24, () => { s(move2(leaf(120, 58, 0.5), 0, -212)); s(move2(leaf(76, 28, 0.5), 0, -222), 2); });
  g.ring(24, () => s(circle(0, -322, 9), 2.5), 7.5);
  g.ring(16, () => { s(move2(leaf(134, 128, 0.5), 0, -356)); s(move2(leaf(96, 80, 0.5), 0, -362), 2.5); s(move2(leaf(56, 32, 0.5), 0, -370), 2.5); });
  g.ring(16, () => s(move2(leaf(60, 34, 0.5), 0, -418), 2.5), 11.25);
  g.ring(8, () => s(leaf(56, 30, 0.5), 2.5));
}));
function move2(d, x, y) { const p = new Pen(); p.with(at(x, y), () => p.fill(d, 'x')); return p.layers[0].d; }

art('paisley', 'Paisley', 'Indian', 420, 600, { main: '#0F766E', dark: '#134E4A', accent: '#F2A93B', light: '#FDF1DC' }, (g) => {
  const drop = (k) => M(200, 580) + C(200 - 210 * k, 580, 200 - 200 * k - 0, 250 + (1 - k) * 180, 200 + 30 * k, 200 + (1 - k) * 190) + C(200 + 130 * k, 170 + (1 - k) * 200, 200 + 160 * k, 60 + (1 - k) * 300, 200 + 40 * k, 20 + (1 - k) * 330) + C(200 + 260 * k, 60 + (1 - k) * 320, 200 + 220 * k, 580, 200, 580) + 'Z';
  g.fill(drop(1), 'dark'); g.fill(drop(0.86), 'accent'); g.fill(drop(0.76), 'main');
  g.with(at(212, 430), () => { g.ring(10, () => g.fill(petal(92, 44), 'light')); g.ring(10, () => g.fill(petal(62, 28), 'accent')); g.fill(circle(0, 0, 22), 'dark'); g.fill(circle(0, 0, 10), 'light'); });
  for (const [x, y, s] of [[262, 296, 13], [286, 254, 11], [300, 214, 9], [303, 178, 7]]) g.fill(circle(x, y, s), 'light');
});
art('toran', 'Marigold toran', 'Indian', 1500, 560, { main: '#F9A620', dark: '#E2711D', leaf: '#2F7D4F', stem: '#1D5636', accent: '#FFF3D6' }, (g) => {
  const flower = (x, y, s, alt) => put(g, x, y, s, marigoldBud, x, alt ? { main: 'dark', dark: 'main' } : {});
  for (let i = 0; i <= 10; i++) { const x = i * 150; g.with(at(x, 40, 180), () => veined(g, 175, 52)); g.with(at(x + 75, 40, 180), () => veined(g, 130, 42)); }
  const lens = [7, 5, 3, 2, 1, 1, 1, 2, 3, 5, 7];
  lens.forEach((n, i) => { const x = i * 150; g.stroke(line(x, 30, x, 90 + n * 58), 'stem', 4); for (let j = 0; j < n; j++) flower(x, 105 + j * 58, 0.34, j % 2); g.with(at(x, 90 + n * 58, 180), () => g.fill(leaf(46, 30), 'accent')); });
  for (let i = 0; i < 31; i++) flower(i * 50, 34 + (i % 2) * 6, 0.4, i % 2);
});
art('marigold-string', 'Marigold strings', 'Indian', 420, 1500, { main: '#F9A620', dark: '#E2711D', stem: '#1D5636', accent: '#FFF3D6' }, (g) => {
  [1460, 1180, 860, 520].forEach((len, i) => { const x = 50 + i * 106; g.stroke(line(x, 0, x, len - 30), 'stem', 4); let j = 0; for (let y = 24; y < len - 50; y += 64, j++) { if (j % 5 === 4) g.fill(circle(x, y, 13), 'accent').fill(circle(x, y + 28, 9), 'accent'); else put(g, x, y, 0.38, marigoldBud, y, j % 2 ? { main: 'dark', dark: 'main' } : {}); } g.with(at(x, len - 40, 180), () => g.fill(leaf(40, 30), 'accent')); });
});
art('jasmine', 'Jasmine garland', 'Indian', 1500, 330, { main: '#FFFFFF', accent: '#F6D77A', leaf: '#7FA86B', stem: '#53764A' }, (g) => {
  for (let k = 0; k < 3; k++) { const b = [k * 500, 20, k * 500 + 120, 300, k * 500 + 380, 300, k * 500 + 500, 20];
    g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 4);
    for (let i = 0; i <= 22; i++) { const [x, y, deg] = cubicAt(b, i / 22); if (i % 4 === 2) g.with(at(x, y, deg + 160), () => veined(g, 52, 20)); g.with(at(x, y, i * 47, 0.24), () => { g.ring(5, () => g.fill(leaf(104, 60, 0.6), 'main')); g.fill(circle(0, 0, 16), 'accent'); }); } }
});
art('diya', 'Diya lamp', 'Indian', 420, 420, { main: '#B4532A', dark: '#7A3015', accent: '#F9A620', light: '#FFE9A8' }, (g) => {
  g.fill(circle(210, 140, 128), 'light', 0.28); g.fill(circle(210, 145, 86), 'light', 0.4);
  g.with(at(210, 232), () => { g.fill(leaf(190, 92, 0.4), 'accent'); g.fill(leaf(120, 52, 0.4), 'light'); });
  g.fill(M(20, 226) + C(120, 262, 300, 262, 400, 226) + C(392, 330, 310, 388, 210, 388) + C(110, 388, 28, 330, 20, 226) + 'Z', 'main');
  g.fill(M(20, 226) + C(120, 262, 300, 262, 400, 226) + C(300, 206, 120, 206, 20, 226) + 'Z', 'dark');
  g.stroke(M(52, 288) + C(140, 322, 280, 322, 368, 288), 'accent', 7);
  for (let i = 0; i < 7; i++) g.fill(circle(108 + i * 34, 340 - Math.abs(3 - i) * 5, 7), 'light');
  g.fill(rect(150, 382, 120, 18, 9), 'dark');
});
art('kalash', 'Kalash', 'Indian', 460, 620, { main: '#C98A2B', dark: '#8A5312', accent: '#C2263E', leaf: '#2F7D4F', stem: '#1D5636', nut: '#6E4427' }, (g) => {
  for (const d of [-68, -44, -20, 20, 44, 68]) g.with(at(230, 232, d), () => veined(g, 178, 62));
  g.fill(M(230, 20) + C(310, 70, 322, 180, 230, 226) + C(138, 180, 150, 70, 230, 20) + 'Z', 'nut');
  for (const x of [-34, 0, 34]) g.stroke(M(230, 34) + C(230 + x * 1.6, 90, 230 + x * 1.7, 160, 230 + x, 214), '#FFFFFF', 3, 0.22);
  g.fill(rect(120, 218, 220, 30, 15), 'dark'); g.fill(M(150, 246) + L(310, 246) + L(296, 300) + L(164, 300) + 'Z', 'main');
  g.fill(M(164, 298) + C(40, 320, 20, 440, 80, 520) + C(110, 566, 150, 580, 160, 584) + L(300, 584) + C(310, 580, 350, 566, 380, 520) + C(440, 440, 420, 320, 296, 298) + 'Z', 'main');
  g.fill(M(52, 398) + C(160, 432, 300, 432, 408, 398) + L(410, 446) + C(300, 482, 160, 482, 50, 446) + 'Z', 'accent');
  for (let i = 0; i < 9; i++) g.fill(circle(86 + i * 36, 432 + (16 - (i - 4) ** 2) * 0.9, 7), '#FFFFFF', 0.85);
  g.fill(rect(140, 580, 180, 24, 12), 'dark');
});
art('lotus', 'Lotus', 'Indian', 640, 400, { main: '#E77FA3', dark: '#B83B6B', accent: '#FBD9E2', leaf: '#4C8C6B' }, (g) => {
  g.fill(circle(320, 356, 270, 32), 'leaf', 0.85);
  for (const [d, l, w, f] of [[-78, 270, 104, 'dark'], [78, 270, 104, 'dark'], [-56, 300, 122, 'main'], [56, 300, 122, 'main'], [-32, 320, 128, 'accent'], [32, 320, 128, 'accent'], [-17, 322, 112, 'main'], [17, 322, 112, 'main'], [0, 332, 130, 'accent']]) g.with(at(320, 362, d), () => { g.fill(leaf(l, w, 0.5), f); g.stroke(M(0, -30) + L(0, -l * 0.8), 'dark', 2.5, 0.3); });
});
art('henna-hand', 'Henna hand', 'Indian', 460, 720, { main: '#F0C9A0', dark: '#8A3B1C' }, (g) => {
  const F = [[92, 330, -17, 250], [160, 280, -6, 296], [232, 270, 1, 306], [302, 290, 8, 270]];
  for (const [x, y, d, l] of F) g.with(at(x, y, d), () => g.fill(rect(-33, -l + 30, 66, l + 40, 33), 'main'));
  g.with(at(330, 480, 42), () => g.fill(rect(-36, -200, 72, 270, 36), 'main'));
  g.fill(M(58, 320) + C(50, 470, 70, 560, 118, 610) + L(118, 730) + L(300, 730) + L(300, 610) + C(350, 560, 350, 420, 336, 300) + 'Z', 'main');
  const s = (d, w = 4) => g.stroke(d, 'dark', w);
  for (const [x, y, d, l] of F) g.with(at(x, y, d), () => { g.fill(M(-33, -l + 88) + C(-33, -l + 20, 33, -l + 20, 33, -l + 88) + C(12, -l + 74, -12, -l + 74, -33, -l + 88) + 'Z', 'dark'); s(line(-31, -l + 104, 31, -l + 104)); s(line(-31, -l + 114, 31, -l + 114)); g.with(at(0, -l + 168), () => g.fill(leaf(42, 26), 'dark')); for (const q of [-13, 0, 13]) g.fill(circle(q, -l + 186, 4), 'dark'); s(line(-31, -l + 202, 31, -l + 202)); });
  g.with(at(330, 480, 42), () => { g.fill(M(-36, -146) + C(-36, -214, 36, -214, 36, -146) + C(12, -160, -12, -160, -36, -146) + 'Z', 'dark'); s(line(-34, -130, 34, -130)); });
  g.with(at(202, 440), () => { g.ring(12, () => { s(petal(92, 42), 4); g.fill(circle(0, -104, 5), 'dark'); }); g.ring(8, () => g.fill(petal(48, 24), 'dark')); g.fill(circle(0, 0, 9), 'main'); });
  for (const y of [606, 618, 690]) s(line(118, y, 300, y)); for (let i = 0; i < 6; i++) g.with(at(134 + i * 30, 682), () => g.fill(leaf(52, 28), 'dark'));
});
art('dhol', 'Dhol drum', 'Indian', 560, 400, { main: '#C2263E', dark: '#7A1226', accent: '#F2A93B', light: '#FFF1D9' }, (g) => {
  g.stroke(M(90, 120) + C(170, -20, 390, -20, 470, 120), 'accent', 13);
  g.fill(M(90, 90) + C(200, 50, 360, 50, 470, 90) + L(470, 310) + C(360, 350, 200, 350, 90, 310) + 'Z', 'main');
  for (let i = 0; i < 6; i++) { const x = 96 + i * 62; g.stroke(line(x, 100, x + 31, 304, x + 62, 100), 'light', 6); }
  g.fill(rect(236, 62, 88, 276, 6), 'dark', 0.85); g.with(at(280, 200), () => { g.ring(8, () => g.fill(petal(38, 20), 'accent')); g.fill(circle(0, 0, 9), 'light'); });
  for (const x of [90, 470]) { g.fill(circle(x, 200, 44, 122), 'accent'); g.fill(circle(x + (x < 200 ? -6 : 6), 200, 34, 104), 'light'); g.fill(circle(x + (x < 200 ? -8 : 8), 200, 14, 44), 'dark'); }
});
art('peacock-feather', 'Peacock feather', 'Indian', 300, 820, { main: '#0E7C7B', dark: '#123C69', accent: '#D4A72C', leaf: '#3BA55D', light: '#7FD1C7' }, (g) => {
  g.stroke(M(150, 180) + C(160, 420, 130, 600, 170, 815), 'accent', 6);
  for (let i = 0; i < 24; i++) { const y = 300 + i * 20; for (const s of [-1, 1]) g.stroke(M(152, y) + C(152 + s * 40, y - 30, 152 + s * 78, y - 70, 152 + s * (112 - i * 2.4), y - 120), i % 2 ? 'leaf' : 'main', 4, 0.85); }
  g.with(at(150, 300), () => { g.fill(leaf(296, 172, 0.52), 'leaf'); g.fill(leaf(250, 138, 0.52), 'accent'); g.fill(leaf(214, 110, 0.52), 'main'); g.fill(leaf(168, 80, 0.5), 'light'); });
  g.fill(M(150, 158) + C(120, 170, 108, 212, 128, 238) + C(140, 252, 160, 252, 172, 238) + C(192, 212, 180, 170, 150, 158) + 'Z', 'dark');
});
art('elephant', 'Festive elephant', 'Indian', 760, 600, { main: '#8E9AAF', dark: '#5F6B80', accent: '#C2263E', gold: '#F2A93B', light: '#FFFFFF' }, (g) => {
  g.fill(M(560, 250) + C(610, 270, 628, 360, 610, 420) + C(606, 436, 594, 436, 594, 420) + C(600, 350, 590, 310, 548, 300) + 'Z', 'dark');
  for (const x of [262, 470]) g.fill(M(x, 360) + L(x + 86, 360) + L(x + 80, 566) + C(x + 78, 580, x + 8, 580, x + 6, 566) + 'Z', 'dark');
  g.fill(M(180, 210) + C(270, 90, 500, 90, 566, 230) + C(610, 330, 590, 470, 584, 566) + C(582, 580, 498, 580, 496, 566) + L(488, 446) + C(420, 470, 350, 470, 300, 446) + L(292, 566) + C(290, 580, 206, 580, 204, 566) + C(200, 470, 160, 400, 160, 300) + 'Z', 'main');
  g.fill(M(250, 190) + C(236, 90, 120, 70, 76, 150) + C(46, 210, 44, 300, 40, 380) + C(36, 440, 8, 450, 14, 480) + C(24, 514, 84, 500, 96, 430) + C(104, 380, 110, 330, 130, 300) + C(190, 320, 246, 280, 250, 190) + 'Z', 'main');
  g.fill(M(196, 130) + C(270, 100, 320, 160, 306, 240) + C(296, 300, 240, 320, 214, 280) + C(190, 240, 180, 180, 196, 130) + 'Z', 'dark');
  g.fill(M(124, 316) + C(108, 348, 74, 368, 60, 350) + C(84, 344, 96, 322, 104, 300) + 'Z', 'light');
  g.fill(circle(134, 188, 9), '#23293A');
  g.fill(M(300, 130) + C(380, 100, 470, 116, 516, 160) + L(536, 356) + C(470, 392, 370, 392, 312, 356) + 'Z', 'accent');
  g.stroke(M(312, 340) + C(370, 374, 470, 374, 534, 340), 'gold', 10); g.stroke(M(303, 152) + C(380, 124, 460, 134, 518, 180), 'gold', 8);
  g.with(at(420, 246), () => { g.ring(8, () => g.fill(petal(62, 34), 'gold')); g.ring(8, () => g.fill(petal(34, 18), 'light')); g.fill(circle(0, 0, 9), 'accent'); });
  for (let i = 0; i < 8; i++) g.fill(circle(322 + i * 29, 376 + (12 - (i - 3.5) ** 2) * 1.4, 8), 'gold');
  g.fill(M(82, 140) + C(110, 70, 200, 70, 236, 128) + C(200, 112, 130, 120, 100, 200) + 'Z', 'accent'); g.fill(circle(100, 196, 10), 'gold'); g.fill(circle(160, 100, 13), 'gold');
  for (const x of [206, 498]) { g.fill(rect(x, 520, 86, 14, 7), 'gold'); }
});
art('haldi-bowl', 'Haldi bowl', 'Indian', 520, 400, { main: '#C98A2B', dark: '#8A5312', accent: '#F7C325', light: '#FDE58A', leaf: '#4C8C4A', stem: '#2F6431' }, (g) => {
  for (const d of [-74, -56, 56, 74]) g.with(at(260, 220, d), () => veined(g, 250, 74));
  g.fill(M(90, 190) + C(120, 90, 200, 120, 232, 80) + C(262, 40, 330, 70, 340, 110) + C(400, 100, 430, 150, 430, 190) + 'Z', 'accent');
  g.fill(M(150, 180) + C(170, 130, 220, 140, 244, 112) + C(262, 90, 300, 100, 304, 130) + C(290, 160, 200, 180, 150, 180) + 'Z', 'light', 0.7);
  g.fill(M(50, 186) + C(180, 216, 340, 216, 470, 186) + C(466, 300, 370, 366, 260, 366) + C(150, 366, 54, 300, 50, 186) + 'Z', 'main');
  g.stroke(M(66, 236) + C(180, 270, 340, 270, 454, 236), 'dark', 6); for (let i = 0; i < 9; i++) g.fill(circle(116 + i * 36, 294 - Math.abs(4 - i) * 5, 9), 'dark'); g.fill(rect(190, 360, 140, 20, 10), 'dark');
});
art('cradle', 'Decorated cradle', 'Indian', 640, 640, { main: '#E9B44C', dark: '#9B6A1F', accent: '#E77FA3', light: '#FFF6E5', leaf: '#4C8C6B' }, (g) => {
  g.stroke(M(70, 620) + C(90, 420, 110, 200, 130, 60), 'dark', 16); g.stroke(M(570, 620) + C(550, 420, 530, 200, 510, 60), 'dark', 16); g.stroke(line(100, 60, 540, 60), 'dark', 18);
  for (const x of [100, 540]) g.fill(circle(x, 60, 20), 'main');
  g.stroke(line(210, 60, 180, 340), 'main', 6); g.stroke(line(430, 60, 460, 340), 'main', 6);
  g.fill(M(140, 330) + C(220, 300, 420, 300, 500, 330) + C(500, 450, 430, 500, 320, 500) + C(210, 500, 140, 450, 140, 330) + 'Z', 'main');
  g.fill(M(160, 334) + C(170, 270, 260, 262, 320, 262) + C(390, 262, 470, 272, 480, 334) + C(420, 312, 220, 312, 160, 334) + 'Z', 'light');
  g.fill(M(150, 372) + C(230, 402, 410, 402, 490, 372) + L(484, 414) + C(400, 442, 240, 442, 156, 414) + 'Z', 'accent');
  for (let i = 0; i < 9; i++) g.with(at(130 + i * 47.5, 64 + (16 - (i - 4) ** 2) * 2.6, i * 20, 0.24), () => { g.ring(6, () => g.fill(petal(100, 80), 'accent')); g.fill(circle(0, 0, 26), 'light'); });
  for (let i = 0; i < 8; i++) g.with(at(152 + i * 48, 74 + (12 - (i - 3.5) ** 2) * 2.6, 180), () => g.fill(leaf(34, 18), 'leaf'));
});
art('lantern', 'Hanging lantern', 'Lights', 300, 720, { main: '#D4A72C', dark: '#8C6A12', light: '#FFE9A8' }, (g) => {
  g.stroke(line(150, 0, 150, 190), 'main', 5); g.stroke(circle(150, 204, 20), 'main', 6);
  g.fill(M(150, 222) + C(170, 280, 236, 280, 246, 336) + L(54, 336) + C(64, 280, 130, 280, 150, 222) + 'Z', 'main');
  g.fill(rect(40, 334, 220, 22, 6), 'dark'); g.fill(poly(58, 356, 242, 356, 262, 470, 220, 590, 80, 590, 38, 470), 'main');
  for (const [x, w] of [[74, 42], [126, 48], [184, 42]]) g.fill(M(x, 566) + L(x - (x < 100 ? 12 : 0), 470) + C(x, 400, x + w / 2, 400, x + w / 2, 376) + C(x + w / 2, 400, x + w, 400, x + w + (x > 170 ? 12 : 0), 470) + L(x + w, 566) + 'Z', 'light');
  g.fill(circle(150, 500, 60), '#FFFFFF', 0.35); g.fill(rect(70, 588, 160, 20, 6), 'dark'); g.fill(M(90, 608) + L(210, 608) + L(166, 650) + L(134, 650) + 'Z', 'main'); g.stroke(line(150, 650, 150, 712), 'main', 4); g.fill(circle(150, 676, 9), 'main');
});
art('crescent', 'Crescent moon', 'Lights', 500, 500, { main: '#D4A72C', accent: '#F5E1A4' }, (g) => {
  g.fill(M(330, 40) + C(200, -10, 30, 90, 30, 250) + C(30, 410, 200, 510, 340, 456) + C(220, 440, 140, 350, 140, 245) + C(140, 140, 220, 60, 330, 40) + 'Z', 'main');
  g.with(at(350, 230), () => g.ring(5, () => g.fill(poly(0, -86, 22, -20, 0, 0, -22, -20), 'accent')));
}, 'free');

/* Party -------------------------------------------------------------------- */
const balloon = (g, x, y, s, fill, tilt = 0) => g.with(at(x, y, tilt, s), () => {
  g.fill(M(0, 120) + C(-60, 100, -100, 30, -100, -30) + C(-100, -95, -55, -130, 0, -130) + C(55, -130, 100, -95, 100, -30) + C(100, 30, 60, 100, 0, 120) + 'Z', fill);
  g.fill(M(-62, -40) + C(-62, -78, -44, -98, -22, -104) + C(-34, -86, -44, -60, -42, -30) + C(-44, -18, -60, -20, -62, -40) + 'Z', '#FFFFFF', 0.4);
  g.fill(poly(0, 114, 15, 138, -15, 138), fill);
});
art('balloon', 'Balloon', 'Party', 220, 560, { main: '#EF476F', stem: '#8A8FA3' }, (g) => { g.stroke(M(110, 280) + C(150, 370, 70, 450, 110, 556), 'stem', 3); balloon(g, 110, 140, 1.02, 'main'); });
art('balloons', 'Balloon bunch', 'Party', 800, 1080, { main: '#EF476F', dark: '#118AB2', accent: '#FFD166', light: '#F8B4C4', leaf: '#06D6A0', stem: '#8A8FA3' }, (g) => {
  const B = [[230, 330, 1.15, 'light', -12], [560, 300, 1.15, 'accent', 12], [400, 180, 1.2, 'dark', 0], [150, 560, 1.05, 'accent', -16], [640, 540, 1.1, 'main', 16], [300, 520, 1.2, 'main', -6], [490, 520, 1.12, 'leaf', 6], [395, 690, 1, 'light', 0]];
  for (const [x, y, s] of B) g.stroke(M(x, y + 130 * s) + C(x, y + 260, 400, 860, 400, 940), 'stem', 3);
  g.stroke(M(400, 930) + C(380, 990, 420, 1030, 395, 1076), 'stem', 3);
  for (const b of B) balloon(g, ...b);
  g.fill(M(400, 935) + C(350, 895, 330, 965, 400, 945) + C(470, 965, 450, 895, 400, 935) + 'Z', 'dark');
});
art('bunting', 'Bunting', 'Party', 1500, 330, { main: '#EF476F', dark: '#118AB2', accent: '#FFD166', leaf: '#06D6A0', stem: '#5B6178' }, (g) => {
  const cs = ['main', 'accent', 'dark', 'leaf'];
  for (let k = 0; k < 2; k++) { const b = [k * 750 - 10, 30, k * 750 + 200, 200, k * 750 + 550, 200, k * 750 + 760, 30]; for (let i = 0; i < 8; i++) { const [x1, y1] = cubicAt(b, (i + 0.12) / 8); const [x2, y2] = cubicAt(b, (i + 0.88) / 8); const [mx, my, d] = cubicAt(b, (i + 0.5) / 8); const a = ((d + 90) * Math.PI) / 180; g.fill(poly(x1, y1, x2, y2, mx + Math.cos(a) * 118, my + Math.sin(a) * 118), cs[(i + k * 8) % 4]); if (i % 2) g.fill(circle(mx + Math.cos(a) * 36, my + Math.sin(a) * 36, 13), '#FFFFFF', 0.75); } g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 6); }
});
art('confetti', 'Confetti', 'Party', 1500, 900, { main: '#EF476F', dark: '#118AB2', accent: '#FFD166', leaf: '#06D6A0' }, (g) => {
  const r = seeded(21); const cs = ['main', 'accent', 'dark', 'leaf'];
  for (let i = 0; i < 150; i++) { const y = r() ** 1.7 * 880 + 10; const x = r() * 1500; const c = cs[i % 4]; const k = i % 5; g.with(at(x, y, r() * 360, 0.7 + r() * 0.7), () => { if (k < 2) g.fill(rect(-16, -6, 32, 12, 3), c); else if (k === 2) g.fill(circle(0, 0, 9), c); else if (k === 3) g.stroke(M(-26, 0) + C(-16, -18, -8, 18, 0, 0) + C(8, -18, 16, 18, 26, 0), c, 6); else g.fill(poly(0, -14, 13, 10, -13, 10), c); }); }
});
art('birthday-cake', 'Birthday cake', 'Party', 640, 720, { main: '#F8B4C4', dark: '#C94F7C', accent: '#FFD166', light: '#FFF7F0', leaf: '#7BDFF2' }, (g) => {
  const cream = (x, w, y, c) => { let d = M(x, y) + L(x + w, y); const n = Math.round(w / 48); const s = w / n; for (let i = n; i > 0; i--) { const X = x + i * s; const dip = i % 3 === 0 ? 62 : i % 2 ? 34 : 46; d += C(X, y + dip, X - s, y + dip, X - s, y + 14); } g.fill(d + 'Z', c); };
  g.fill(circle(320, 690, 300, 24), 'dark', 0.25);
  g.fill(rect(60, 440, 520, 240, 22), 'main'); cream(60, 520, 440, 'light');
  g.fill(rect(60, 612, 520, 22), 'dark', 0.8);
  g.fill(rect(140, 250, 360, 200, 20), 'accent'); cream(140, 360, 250, 'light');
  for (let i = 0; i < 6; i++) g.fill(circle(175 + i * 58, 385, 11), 'dark');
  for (let i = 0; i < 9; i++) g.fill(circle(92 + i * 57, 560, 12), i % 2 ? 'accent' : 'leaf');
  [200, 260, 320, 380, 440].forEach((x, i) => { g.fill(rect(x - 10, 140, 20, 116, 5), i % 2 ? 'leaf' : 'dark'); g.stroke(line(x - 10, 180, x + 10, 165, x - 10, 215, x + 10, 200), 'light', 4); g.with(at(x, 136), () => { g.fill(leaf(66, 34, 0.4), 'accent'); g.fill(leaf(36, 16, 0.4), 'light'); }); });
});
art('gift', 'Gift box', 'Party', 420, 460, { main: '#7B5EA7', dark: '#553B80', accent: '#FFD166' }, (g) => {
  g.fill(rect(40, 200, 340, 240, 14), 'main'); g.fill(rect(20, 140, 380, 80, 12), 'dark'); g.fill(rect(180, 140, 60, 300), 'accent');
  for (const s of [-1, 1]) { g.fill(M(210, 142) + C(210 + s * 40, 20, 210 + s * 180, 0, 210 + s * 160, 80) + C(210 + s * 150, 130, 210 + s * 60, 146, 210, 142) + 'Z', 'accent'); g.fill(M(210 + s * 24, 126) + C(210 + s * 50, 66, 210 + s * 130, 40, 210 + s * 126, 80) + C(210 + s * 116, 110, 210 + s * 60, 126, 210 + s * 24, 126) + 'Z', 'dark', 0.5); }
  g.fill(circle(210, 134, 26), 'accent');
});
art('sunburst', 'Sunburst rays', 'Party', 1500, 1500, { main: '#FFD166' }, (g) => g.with(at(750, 750), () => g.ring(24, () => g.fill(poly(0, 0, -72, -1100, 72, -1100), 'main'))));
art('disco-ball', 'Disco ball', 'Party', 560, 820, { main: '#C9CFE8', dark: '#7D86B8', accent: '#F5F7FF', stem: '#9AA3CC' }, (g) => {
  g.stroke(line(280, 0, 280, 290), 'stem', 5); g.fill(rect(256, 262, 48, 34, 6), 'dark'); g.fill(circle(280, 540, 250), 'main');
  const r = seeded(5); const n = 9;
  for (let i = -n; i < n; i++) { const a1 = (i / n) * 90; const a2 = ((i + 1) / n) * 90; const R = (a) => 246 * Math.cos((a * Math.PI) / 180); const Y = (a) => 540 + 246 * Math.sin((a * Math.PI) / 180); for (let j = 0; j < 12; j++) { const X = (u, a) => 280 + R(a) * Math.sin(((u / 12) * 180 - 90) * (Math.PI / 180)); const q = r(); g.fill(poly(X(j + 0.07, a1 + 0.6), Y(a1 + 0.6), X(j + 0.93, a1 + 0.6), Y(a1 + 0.6), X(j + 0.93, a2 - 0.6), Y(a2 - 0.6), X(j + 0.07, a2 - 0.6), Y(a2 - 0.6)), q < 0.35 ? 'dark' : q < 0.6 ? 'accent' : 'stem', q < 0.35 ? 0.75 : 0.95); } }
  for (const [x, y, s] of [[90, 330, 1], [500, 420, 0.7], [440, 780, 0.8]]) g.with(at(x, y, 0, s), () => g.ring(4, () => g.fill(poly(0, -62, 8, -8, 0, 0, -8, -8), 'accent')));
});
art('champagne', 'Champagne toast', 'Party', 640, 760, { main: '#F3D68A', dark: '#C9A45C', accent: '#FFFFFF' }, (g) => {
  const glass = (x, d) => g.with(at(x, 420, d), () => { g.fill(M(-62, -270) + C(-72, -90, -50, 40, 0, 56) + C(50, 40, 72, -90, 62, -270) + 'Z', 'accent', 0.35); g.fill(M(-66, -180) + C(-66, -60, -46, 34, 0, 48) + C(46, 34, 66, -60, 66, -180) + 'Z', 'main', 0.95); g.stroke(M(-62, -270) + C(-72, -90, -50, 40, 0, 56) + C(50, 40, 72, -90, 62, -270), 'dark', 6); g.stroke(circle(0, -270, 62, 12), 'dark', 5); g.stroke(line(0, 56, 0, 262), 'dark', 8); g.stroke(M(-62, 268) + C(-30, 254, 30, 254, 62, 268), 'dark', 8); for (const [a, b, s] of [[-20, -30, 7], [14, -80, 6], [-8, -120, 8], [24, -10, 5], [-30, -100, 5], [6, 10, 6], [30, -140, 6]]) g.fill(circle(a, b, s), 'accent', 0.9); });
  glass(215, 14); glass(425, -14);
  for (const [x, y, s] of [[320, 80, 1.1], [250, 40, 0.6], [400, 34, 0.7], [320, 170, 0.5]]) g.with(at(x, y, 0, s), () => g.ring(4, () => g.fill(poly(0, -48, 8, -8, 0, 0, -8, -8), 'dark')));
});
art('fireworks', 'Fireworks', 'Party', 900, 700, { main: '#FFD166', dark: '#EF476F', accent: '#7BDFF2' }, (g) => {
  const burst = (x, y, R, c, n) => g.with(at(x, y), () => { g.ring(n, (i) => { const k = i % 2 ? 0.72 : 1; g.fill(poly(0, -R * 0.28, 4, -R * k * 0.85, 0, -R * k, -4, -R * k * 0.85), c); g.fill(circle(0, -R * k - 14, 6), c); }); });
  burst(300, 260, 220, 'main', 24); burst(660, 200, 150, 'dark', 18); burst(620, 500, 170, 'accent', 20);
});
art('stars', 'Starry sky', 'Lights', 1500, 900, { main: '#FFFFFF', accent: '#FFE08A' }, (g) => {
  const r = seeded(11);
  for (let i = 0; i < 120; i++) { const x = r() * 1500; const y = r() * 900; if (i % 7 === 0) g.with(at(x, y, 0, 0.35 + r() * 0.5), () => g.ring(4, () => g.fill(poly(0, -46, 7, -7, 0, 0, -7, -7), 'accent'))); else g.fill(circle(x, y, 1.6 + r() * 3.6), 'main', 0.5 + Math.round(r() * 5) / 10); }
});
art('string-lights', 'String lights', 'Lights', 1500, 330, { main: '#FFD98A', dark: '#4B4453', accent: '#FFF6DC' }, (g) => {
  for (let k = 0; k < 2; k++) { const b = [k * 750 - 10, 10, k * 750 + 200, 190, k * 750 + 550, 190, k * 750 + 760, 10]; g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'dark', 5); for (let i = 1; i < 9; i++) { const [x, y] = cubicAt(b, i / 9); g.fill(circle(x, y + 52, 48), 'main', 0.22); g.fill(rect(x - 9, y - 2, 18, 24, 4), 'dark'); g.fill(M(x - 9, y + 20) + C(x - 34, y + 44, x - 24, y + 84, x, y + 84) + C(x + 24, y + 84, x + 34, y + 44, x + 9, y + 20) + 'Z', 'main'); g.fill(circle(x - 6, y + 50, 7), 'accent', 0.9); } }
});

/* Kids --------------------------------------------------------------------- */
art('cloud', 'Cloud', 'Kids', 460, 250, { main: '#FFFFFF' }, (g) => g.fill(M(90, 240) + C(10, 240, -4, 150, 70, 132) + C(66, 60, 160, 30, 200, 80) + C(236, -14, 380, 10, 372, 116) + C(462, 112, 480, 240, 380, 240) + 'Z', 'main'));
art('rainbow', 'Rainbow', 'Kids', 700, 400, { main: '#F28482', dark: '#F6BD60', accent: '#84A59D', light: '#F5CAC3' }, (g) => {
  ['main', 'dark', 'accent', 'light'].forEach((c, i) => { const R = 300 - i * 52; g.stroke(M(350 - R, 380) + C(350 - R, 380 - R * 1.33, 350 + R, 380 - R * 1.33, 350 + R, 380), c, 40); });
});
art('rocket', 'Rocket', 'Kids', 420, 760, { main: '#F4F6FF', dark: '#EF476F', accent: '#FFD166', light: '#7BDFF2' }, (g) => {
  g.with(at(210, 560, 180), () => { g.fill(leaf(190, 130, 0.4), 'dark'); g.fill(leaf(140, 86, 0.4), 'accent'); g.fill(leaf(84, 44, 0.4), '#FFFFFF'); });
  for (const s of [-1, 1]) g.fill(M(210 + s * 90, 340) + C(210 + s * 190, 420, 210 + s * 190, 520, 210 + s * 176, 580) + C(210 + s * 140, 540, 210 + s * 110, 530, 210 + s * 70, 540) + 'Z', 'dark');
  g.fill(M(210, 20) + C(330, 130, 350, 380, 290, 560) + L(130, 560) + C(70, 380, 90, 130, 210, 20) + 'Z', 'main');
  g.fill(M(210, 20) + C(262, 68, 296, 128, 312, 196) + C(250, 176, 170, 176, 108, 196) + C(124, 128, 158, 68, 210, 20) + 'Z', 'dark');
  g.fill(circle(210, 300, 66), 'accent'); g.fill(circle(210, 300, 48), 'light'); g.fill(circle(194, 284, 14), '#FFFFFF', 0.8); g.fill(circle(210, 430, 22), 'accent'); g.fill(rect(120, 540, 180, 30, 10), 'accent');
});
art('planet', 'Ringed planet', 'Kids', 620, 420, { main: '#F78C6B', dark: '#D65A4A', accent: '#FFD166' }, (g) => g.with(at(310, 210, -18), () => {
  g.fill(circle(0, 0, 150), 'main'); g.fill(M(-146, -34) + C(-60, -10, 60, -10, 146, -34) + C(150, -10, 151, 6, 149, 24) + C(60, 48, -60, 48, -149, 24) + 'Z', 'dark', 0.6); g.fill(circle(-50, -90, 22), 'dark', 0.4); g.fill(circle(50, 92, 16), 'dark', 0.4);
  g.stroke(M(-140, -20) + C(-300, 20, -300, 74, 0, 74) + C(300, 74, 300, 20, 140, -20), 'accent', 20);
}));
art('moon', 'Sleepy moon', 'Kids', 520, 520, { main: '#FCE8B2', dark: '#E0B95B', accent: '#F4A6A6' }, (g) => {
  g.fill(M(330, 20) + C(160, 10, 30, 130, 30, 270) + C(30, 420, 160, 510, 300, 500) + C(380, 494, 440, 450, 470, 400) + C(360, 420, 250, 350, 240, 240) + C(232, 150, 270, 70, 330, 20) + 'Z', 'main');
  g.fill(circle(110, 180, 20), 'dark', 0.35); g.fill(circle(260, 440, 26), 'dark', 0.35); g.fill(circle(86, 350, 14), 'dark', 0.35);
  g.stroke(M(140, 270) + C(150, 290, 176, 290, 186, 270), 'dark', 7); g.stroke(M(196, 330) + C(190, 352, 214, 362, 230, 350), 'dark', 7); g.fill(circle(140, 326, 22), 'accent', 0.6);
});
art('teddy', 'Teddy bear', 'Kids', 520, 640, { main: '#C8976B', dark: '#9A6A43', accent: '#F3D9BE', ribbon: '#7FB7D6' }, (g) => {
  for (const s of [-1, 1]) { g.fill(circle(260 + s * 130, 96, 66), 'main'); g.fill(circle(260 + s * 130, 100, 36), 'accent'); g.fill(circle(260 + s * 130, 560, 84, 72), 'main'); g.fill(circle(260 + s * 138, 572, 46, 42), 'accent'); }
  g.fill(circle(260, 460, 168, 166), 'main'); g.fill(circle(260, 480, 108, 116), 'accent');
  for (const s of [-1, 1]) g.with(at(260 + s * 150, 390, s * -34), () => g.fill(circle(0, 40, 48, 88), 'dark', 0.9));
  g.fill(circle(260, 190, 176, 160), 'main'); g.fill(circle(260, 244, 82, 64), 'accent');
  for (const s of [-1, 1]) { g.fill(circle(260 + s * 72, 176, 17), '#3A2A20'); g.fill(circle(260 + s * 72 - 5, 170, 5), '#FFFFFF'); g.fill(circle(260 + s * 118, 230, 24), '#F2A7A0', 0.6); }
  g.fill(circle(260, 218, 27, 20), '#3A2A20'); g.stroke(M(260, 236) + L(260, 258) + C(250, 280, 222, 276, 218, 260), '#3A2A20', 6); g.stroke(M(260, 258) + C(270, 280, 298, 276, 302, 260), '#3A2A20', 6);
  g.fill(M(260, 356) + C(180, 300, 130, 340, 150, 390) + C(160, 420, 230, 390, 260, 362) + C(290, 390, 360, 420, 370, 390) + C(390, 340, 340, 300, 260, 356) + 'Z', 'ribbon'); g.fill(circle(260, 360, 24), 'ribbon'); g.stroke(circle(260, 360, 24), '#FFFFFF', 4, 0.5);
});
art('dinosaur', 'Friendly dinosaur', 'Kids', 900, 640, { main: '#6BBF8A', dark: '#3E8E63', accent: '#F9DC7A' }, (g) => {
  const spikes = [[312, 128, -40], [352, 200, -52], [398, 262, -40], [470, 292, -16], [546, 296, 2], [620, 318, 18], [688, 366, 34], [748, 430, 44]];
  for (const [x, y, d] of spikes) g.with(at(x, y + 16, d), () => g.fill(leaf(78, 72, 0.5), 'accent'));
  for (const x of [372, 590]) g.fill(rect(x, 440, 82, 180, 34), 'dark');
  g.fill(M(120, 90) + C(170, 20, 310, 30, 330, 140) + C(350, 250, 400, 300, 520, 300) + C(680, 300, 760, 420, 890, 560) + C(780, 560, 720, 520, 690, 510) + L(690, 590) + C(690, 630, 606, 630, 606, 590) + L(606, 520) + L(430, 520) + L(430, 590) + C(430, 630, 346, 630, 346, 590) + L(340, 500) + C(260, 440, 250, 320, 236, 236) + C(170, 250, 80, 240, 70, 190) + C(62, 140, 96, 120, 120, 90) + 'Z', 'main');
  g.fill(M(262, 330) + C(280, 420, 330, 500, 430, 508) + L(600, 508) + C(520, 480, 380, 470, 262, 330) + 'Z', 'accent', 0.75);
  g.fill(circle(200, 108, 17), '#23352B'); g.fill(circle(194, 101, 6), '#FFFFFF'); g.fill(circle(98, 146, 6), 'dark'); g.stroke(M(92, 196) + C(130, 216, 176, 212, 206, 186), 'dark', 7); g.fill(circle(236, 160, 22), '#F29E8E', 0.65);
  for (const [x, y, s] of [[480, 360, 24], [560, 390, 32], [650, 420, 20], [430, 420, 16], [300, 190, 14]]) g.fill(circle(x, y, s), 'dark', 0.4);
});
art('hot-air-balloon', 'Hot-air balloon', 'Kids', 520, 760, { main: '#F28482', dark: '#C95B66', accent: '#FFF4E4', basket: '#A9744F' }, (g) => {
  g.fill(M(260, 560) + C(150, 480, 20, 380, 20, 250) + C(20, 100, 130, 10, 260, 10) + C(390, 10, 500, 100, 500, 250) + C(500, 380, 370, 480, 260, 560) + 'Z', 'main');
  for (const s of [-1, 1]) g.fill(M(260, 10) + C(260 + s * 130, 40, 260 + s * 190, 140, 260 + s * 180, 260) + C(260 + s * 170, 380, 260 + s * 80, 480, 260 + s * 20, 545) + C(260 + s * 80, 440, 260 + s * 110, 340, 260 + s * 104, 250) + C(260 + s * 100, 130, 260 + s * 60, 50, 260, 10) + 'Z', 'accent');
  g.fill(M(260, 10) + C(310, 60, 312, 440, 268, 555) + L(252, 555) + C(208, 440, 210, 60, 260, 10) + 'Z', 'dark', 0.7);
  g.stroke(line(212, 540, 222, 650), 'basket', 5); g.stroke(line(308, 540, 298, 650), 'basket', 5); g.fill(poly(204, 530, 316, 530, 300, 566, 220, 566), 'dark');
  g.fill(rect(206, 640, 108, 96, 18), 'basket'); g.fill(rect(198, 636, 124, 20, 10), 'dark'); g.stroke(line(210, 684, 310, 684), 'accent', 4, 0.6); g.stroke(line(214, 708, 306, 708), 'accent', 4, 0.6);
});

/* Home and occasions -------------------------------------------------------- */
art('house', 'Cosy house', 'Home', 860, 760, { main: '#F4E3D0', dark: '#B5533C', accent: '#2F5D62', light: '#FFE8A3', leaf: '#6A994E', stem: '#47703A' }, (g) => {
  g.fill(rect(560, 90, 74, 170), 'dark'); g.fill(rect(548, 76, 98, 26, 4), 'accent');
  g.fill(poly(140, 340, 430, 110, 720, 340, 720, 720, 140, 720), 'main'); g.fill(poly(430, 40, 800, 332, 764, 376, 430, 116, 96, 376, 60, 332), 'dark');
  g.fill(M(356, 720) + L(356, 540) + C(356, 440, 504, 440, 504, 540) + L(504, 720) + 'Z', 'accent'); g.fill(circle(484, 610, 9), 'light'); g.fill(M(384, 536) + C(388, 480, 472, 480, 476, 536) + 'Z', 'light');
  for (const x of [190, 560]) { g.fill(rect(x, 450, 112, 130, 8), 'light'); g.stroke(rect(x, 450, 112, 130, 8), 'accent', 9); g.stroke(line(x + 56, 450, x + 56, 580), 'accent', 6); g.stroke(line(x, 514, x + 112, 514), 'accent', 6); g.fill(rect(x - 12, 584, 136, 24, 5), 'dark'); for (let i = 0; i < 6; i++) g.fill(circle(x + 4 + i * 21, 578, 14), i % 2 ? 'leaf' : 'stem'); }
  g.fill(circle(430, 290, 50), 'light'); g.stroke(circle(430, 290, 50), 'accent', 9); g.stroke(line(430, 240, 430, 340), 'accent', 6); g.stroke(line(380, 290, 480, 290), 'accent', 6);
  for (const [x, s] of [[70, 1], [790, 1.1]]) { g.stroke(line(x, 720, x, 560), 'stem', 12); g.fill(circle(x, 560, 66 * s, 92 * s), 'leaf'); g.fill(circle(x - 14, 530, 30 * s, 44 * s), 'stem', 0.35); }
  g.fill(rect(330, 716, 200, 20, 4), 'dark'); g.stroke(line(0, 738, 860, 738), 'stem', 8);
});
art('key', 'Vintage key', 'Home', 260, 640, { main: '#C9A45C', dark: '#9B7633' }, (g) => {
  g.stroke(circle(130, 120, 74), 'main', 26); g.with(at(130, 120), () => g.ring(4, () => g.fill(circle(0, -112, 20), 'main'))); g.with(at(130, 120), () => g.ring(4, () => g.stroke(petal(54, 34), 'main', 7), 45));
  g.fill(rect(108, 206, 44, 32, 8), 'dark'); g.fill(rect(116, 230, 28, 370, 12), 'main'); g.fill(rect(108, 270, 44, 16, 6), 'dark'); g.fill(rect(140, 500, 72, 26, 5), 'main'); g.fill(rect(140, 548, 94, 30, 5), 'main'); g.fill(rect(186, 520, 26, 24, 4), 'main');
});
art('potted-plant', 'Potted plant', 'Home', 420, 700, { main: '#C96F4A', dark: '#9C4F30', leaf: '#4C8C6B', stem: '#2F6B4E' }, (g) => {
  for (const [d, l] of [[-62, 280], [62, 280], [-38, 360], [38, 360], [-14, 420], [16, 400]]) g.with(at(210, 470, d), () => veined(g, l, 100));
  g.fill(poly(100, 480, 320, 480, 290, 690, 130, 690), 'main'); g.fill(rect(82, 450, 256, 52, 8), 'dark');
});
art('rings', 'Wedding rings', 'Love', 640, 460, { main: '#D4AF6A', dark: '#A8853F', accent: '#DDF1F7' }, (g) => {
  g.stroke(circle(230, 280, 150), 'dark', 30); g.stroke(circle(230, 276, 150), 'main', 22); g.stroke(circle(410, 280, 150), 'dark', 30); g.stroke(circle(410, 276, 150), 'main', 22);
  g.stroke(cap(230, 276, 150, -62, 10), 'main', 22);
  g.fill(poly(180, 42, 280, 42, 312, 80, 230, 146, 148, 80), 'accent'); g.stroke(poly(180, 42, 280, 42, 312, 80, 230, 146, 148, 80), 'dark', 5); g.stroke(line(148, 80, 312, 80), 'dark', 4); g.stroke(line(180, 42, 204, 80, 230, 146, 256, 80, 280, 42), 'dark', 4); g.stroke(line(204, 80, 230, 42, 256, 80), 'dark', 4);
});
function cap(x, y, r, a1, a2) { const p = []; for (let i = 0; i <= 8; i++) { const a = ((a1 + ((a2 - a1) * i) / 8) * Math.PI) / 180; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return curve(p); }
art('heart-line', 'Two hearts', 'Love', 900, 300, { main: '#C94F7C' }, (g) => {
  g.stroke(M(10, 210) + C(160, 290, 300, 260, 372, 190) + C(420, 140, 400, 60, 340, 70) + C(290, 80, 290, 150, 380, 220) + C(470, 120, 480, 60, 424, 56) + C(380, 56, 370, 110, 384, 160), 'main', 8);
  g.stroke(M(384, 160) + C(400, 230, 470, 260, 540, 200) + C(590, 150, 570, 90, 526, 98) + C(480, 108, 486, 170, 560, 226) + C(636, 160, 640, 96, 600, 92) + C(560, 92, 556, 140, 580, 180) + C(630, 260, 780, 270, 890, 190), 'main', 8);
});
art('hearts', 'Floating hearts', 'Love', 900, 700, { main: '#E05A7A', dark: '#B83255', accent: '#F8B4C4' }, (g) => {
  const r = seeded(3); const cs = ['main', 'accent', 'dark'];
  for (let i = 0; i < 26; i++) { const s = 0.4 + r() * 1.1; g.with(at(50 + r() * 800, 60 + r() * 580, (r() - 0.5) * 50, s), () => g.fill(M(0, 34) + C(-34, 10, -40, -8, -40, -18) + C(-40, -36, -12, -40, 0, -18) + C(12, -40, 40, -36, 40, -18) + C(40, -8, 34, 10, 0, 34) + 'Z', cs[i % 3], 0.9)); }
});
art('arch-frame', 'Floral arch', 'Love', 1100, 1500, { ...BOUQUET, frame: '#C9A45C' }, (g) => {
  g.stroke(M(90, 1500) + L(90, 560) + C(90, 300, 300, 90, 550, 90) + C(800, 90, 1010, 300, 1010, 560) + L(1010, 1500), 'frame', 9);
  g.stroke(M(122, 1500) + L(122, 560) + C(122, 318, 318, 122, 550, 122) + C(782, 122, 978, 318, 978, 560) + L(978, 1500), 'frame', 3);
  const sp = (x, y, d, s, o = {}) => g.with(at(x, y, d, s), () => branch(g, [0, 0, -30, -110, 30, -230, 0, -350], { n: 7, size: 105, w: 0.34, spread: 42, ...o }));
  sp(250, 240, 60, 0.9); sp(250, 240, 215, 1.05); sp(230, 260, 195, 0.8, { shape: 'round', fill: 'leaf2' }); sp(300, 200, 80, 0.8, { shape: 'round', fill: 'leaf2' }); sp(240, 230, -40, 0.45);
  sp(930, 1260, 10, 0.9); sp(930, 1270, 200, 0.75); sp(940, 1250, -14, 0.8, { shape: 'round', fill: 'leaf2' }); sp(930, 1260, -80, 0.45);
  put(g, 175, 390, 0.7, blossom, 20); put(g, 395, 165, 0.75, peony, 10); put(g, 250, 250, 1.35, rose); put(g, 150, 520, 0.5, blossom, 0);
  put(g, 960, 1110, 0.65, blossom, 20); put(g, 985, 1390, 0.75, peony, 0); put(g, 930, 1260, 1.2, rose, 20);
}, 'premium');
art('geo-frame', 'Geometric frame', 'Frames', 1000, 1100, { main: '#C9A45C' }, (g) => {
  const a = [500, 20, 960, 300, 960, 800, 500, 1080, 40, 800, 40, 300];
  g.stroke(poly(...a), 'main', 9); g.stroke(poly(500, 70, 900, 270, 960, 800, 460, 1050, 90, 830, 40, 300), 'main', 4); g.stroke(poly(540, 50, 960, 300, 910, 830, 500, 1080, 40, 800, 100, 270), 'main', 4);
});
art('deco-fan', 'Art deco fan', 'Frames', 1000, 520, { main: '#D4AF6A' }, (g) => {
  for (let k = 0; k < 4; k++) { const R = 480 - k * 105; g.stroke(M(500 - R, 505) + C(500 - R, 505 - R * 1.33, 500 + R, 505 - R * 1.33, 500 + R, 505), 'main', k ? 4 : 8); }
  for (let i = 0; i <= 24; i++) { const a = Math.PI * (i / 24); const c = -Math.cos(a); const s = -Math.sin(a); g.stroke(line(500 + c * 165, 505 + s * 165, 500 + c * (i % 2 ? 375 : 480), 505 + s * (i % 2 ? 375 : 480)), 'main', i % 2 ? 3 : 5); }
  g.fill(M(424, 505) + C(424, 404, 576, 404, 576, 505) + 'Z', 'main');
});
art('divider', 'Ornate divider', 'Frames', 900, 120, { main: '#C9A45C' }, (g) => {
  for (const s of [-1, 1]) { g.stroke(line(450 + s * 440, 60, 450 + s * 190, 60), 'main', 3); g.stroke(M(450 + s * 190, 60) + C(450 + s * 150, 10, 450 + s * 96, 20, 450 + s * 104, 54) + C(450 + s * 110, 78, 450 + s * 140, 70, 450 + s * 134, 52), 'main', 4); g.stroke(M(450 + s * 190, 60) + C(450 + s * 150, 110, 450 + s * 80, 100, 450 + s * 46, 60), 'main', 4); g.fill(circle(450 + s * 212, 60, 6), 'main'); g.fill(circle(450 + s * 440, 60, 5), 'main'); }
  g.with(at(450, 60), () => g.ring(4, () => g.fill(leaf(40, 24, 0.5), 'main')));
});
art('flourish', 'Corner flourish', 'Frames', 520, 520, { main: '#C9A45C' }, (g) => {
  const s = (d, w = 5) => g.stroke(d, 'main', w);
  s(M(20, 500) + C(20, 200, 200, 20, 500, 20), 6); s(M(20, 330) + C(120, 330, 200, 250, 170, 190) + C(150, 150, 100, 170, 116, 206) + C(126, 228, 150, 220, 148, 204)); s(M(330, 20) + C(330, 120, 250, 200, 190, 170) + C(150, 150, 170, 100, 206, 116) + C(228, 126, 220, 150, 204, 148));
  s(M(20, 500) + C(70, 470, 80, 410, 50, 390)); s(M(500, 20) + C(470, 70, 410, 80, 390, 50));
  g.with(at(150, 150, 135), () => { g.fill(leaf(120, 44, 0.5), 'main'); }); for (const [x, y, d] of [[64, 330, 60], [330, 64, 30], [96, 262, 80], [262, 96, 10]]) g.with(at(x, y, d), () => g.fill(leaf(58, 22), 'main')); g.fill(circle(36, 36, 11), 'main'); g.fill(circle(70, 70, 7), 'main');
});
art('graduation-cap', 'Graduation cap', 'Occasions', 680, 520, { main: '#1F2A44', dark: '#0F172A', accent: '#D4AF6A' }, (g) => {
  g.fill(M(170, 230) + L(510, 230) + L(510, 380) + C(440, 450, 240, 450, 170, 380) + 'Z', 'dark'); g.fill(poly(340, 40, 670, 190, 340, 340, 10, 190), 'main'); g.stroke(poly(340, 40, 670, 190, 340, 340, 10, 190), 'accent', 5);
  g.stroke(M(340, 188) + C(440, 210, 540, 230, 580, 260) + L(580, 390), 'accent', 8); g.fill(circle(340, 188, 15, 10), 'accent'); g.fill(circle(580, 392, 15), 'accent'); g.fill(poly(568, 400, 592, 400, 606, 500, 554, 500), 'accent');
});
art('skyline', 'City skyline', 'Occasions', 1500, 620, { main: '#22405F', dark: '#142A42', accent: '#F4C95D' }, (g) => {
  const r = seeded(9); let x = -10; while (x < 1500) { const w = 90 + r() * 80; const h = 250 + r() * 330; g.fill(rect(x, 620 - h, w, h + 5), 'main', 0.55); x += w + 6; }
  x = -20; let i = 0; while (x < 1500) { const w = 110 + r() * 90; const h = 150 + r() * 290; g.fill(rect(x, 620 - h, w, h + 5), 'dark'); if (i % 3 === 1) g.fill(poly(x + w / 2 - 6, 620 - h, x + w / 2, 560 - h, x + w / 2 + 6, 620 - h), 'dark'); for (let a = x + 18; a < x + w - 24; a += 30) for (let b = 640 - h; b < 590; b += 40) if (r() < 0.45) g.fill(rect(a, b, 13, 19), 'accent', 0.85); x += w + 10; i++; }
});
art('sailboat', 'Sunset sail', 'Occasions', 1500, 900, { sun: '#F6A65B', main: '#2A6F8E', dark: '#184A63', accent: '#FFFFFF', light: '#6FB1C6' }, (g) => {
  g.fill(circle(750, 420, 300), 'sun'); g.fill(circle(750, 420, 370), 'sun', 0.25);
  const wave = (y, a, c, ph) => { const pts = []; for (let i = 0; i <= 20; i++) pts.push([i * 80 - 40, y + Math.sin(i * 0.9 + ph) * a]); g.fill(curve(pts) + L(1600, 960) + L(-60, 960) + 'Z', c); };
  wave(560, 14, 'light', 0);
  g.stroke(line(760, 610, 760, 180), 'dark', 10); g.fill(M(778, 190) + C(900, 320, 930, 460, 930, 560) + L(778, 560) + 'Z', 'accent'); g.fill(M(742, 240) + C(660, 340, 610, 460, 600, 560) + L(742, 560) + 'Z', 'accent', 0.88); g.fill(M(570, 590) + L(960, 590) + C(930, 660, 880, 690, 830, 690) + L(690, 690) + C(640, 690, 590, 650, 570, 590) + 'Z', 'dark');
  wave(676, 16, 'main', 2); wave(770, 14, 'dark', 4);
  for (const [x, y, s] of [[380, 200, 1], [470, 150, 0.7], [1130, 180, 0.9]]) g.with(at(x, y, 0, s), () => g.stroke(M(-50, 0) + C(-36, -26, -14, -24, 0, 0) + C(14, -24, 36, -26, 50, 0), 'dark', 7));
});
art('pine-garland', 'Pine garland', 'Occasions', 1500, 420, { leaf: '#2F6B4E', leaf2: '#5C9A74', stem: '#5B4030', main: '#C2263E', accent: '#E9C46A' }, (g) => {
  const r = seeded(31);
  for (let k = 0; k < 2; k++) { const b = [k * 750 - 20, 30, k * 750 + 200, 230, k * 750 + 550, 230, k * 750 + 770, 30]; for (let i = 0; i <= 74; i++) { const [x, y, d] = cubicAt(b, i / 74); for (const s of [-1, 1]) for (let q = 0; q < 2; q++) g.with(at(x, y, d + 90 + s * (28 + r() * 58)), () => g.fill(leaf(80 + r() * 46, 11, 0.4), q ? 'leaf' : 'leaf2')); } g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 7); for (let i = 1; i < 6; i++) { const [x, y] = cubicAt(b, i / 6); const c = i % 2 ? 'main' : 'accent'; g.stroke(line(x, y, x, y + 70), 'accent', 3); g.fill(rect(x - 9, y + 62, 18, 14, 3), 'stem'); g.fill(circle(x, y + 114, 40), c); g.fill(circle(x - 13, y + 100, 11), '#FFFFFF', 0.45); } for (let i = 0; i < 9; i++) { const [x, y] = cubicAt(b, (i + 0.5) / 9); g.fill(circle(x - 10, y + 4, 10), 'main').fill(circle(x + 10, y - 2, 10), 'main').fill(circle(x + 2, y + 16, 10), 'main'); } }
});
/* Winter ------------------------------------------------------------------ */
const star5 = (R, k = 0.45) => poly(...Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; const q = i % 2 ? R * k : R; return [Math.sin(a) * q, -Math.cos(a) * q]; }).flat());
const flake = (g, c = 'main', sw = 7) => g.ring(6, () => {
  g.stroke(line(0, 0, 0, -100), c, sw);
  for (const [y, s] of [[-44, 24], [-70, 20]]) g.stroke(line(-s, y - s * 0.8, 0, y, s, y - s * 0.8), c, sw);
});
/** A spiky holly leaf growing from 0,0 up to 0,-len. */
const holly = (g, len, w, fill = 'leaf', vein = 'stem') => {
  const tips = [[0.7, 0.2], [1, 0.46], [0.74, 0.72]];
  const side = (s, pts) => pts.map(([x, y], i) => { const [px, py] = i ? pts[i - 1] : [0, s > 0 ? 0 : 1]; return C(s * w * (px * 0.35 + 0.12), -len * (py * 0.55 + y * 0.45), s * w * (x * 0.4 + 0.1), -len * (py * 0.3 + y * 0.7), s * w * x, -len * y); }).join('');
  g.fill(M(0, 0) + side(1, [...tips, [0, 1]]) + side(-1, [...tips.toReversed(), [0, 0]]) + 'Z', fill);
  g.stroke(line(0, -len * 0.04, 0, -len * 0.9), vein, Math.max(2, len * 0.022), 0.7);
};
const berryTrio = (g, s = 1) => { for (const [x, y] of [[-20, 6], [20, 4], [0, -24]]) g.fill(circle(x * s, y * s, 24 * s), 'main').fill(circle((x - 7) * s, (y - 8) * s, 6 * s), '#FFFFFF', 0.6); };
const pine = (g, h, c = 'leaf', snow = 'light') => {
  g.fill(rect(-h * 0.035, -h * 0.12, h * 0.07, h * 0.13), 'stem');
  for (const [y, w, t] of [[0.08, 0.27, 0.42], [0.32, 0.21, 0.36], [0.54, 0.15, 0.46]]) {
    g.fill(poly(0, -h * (y + t), h * w, -h * y, -h * w, -h * y), c);
    g.fill(poly(0, -h * (y + t), h * w * 0.42, -h * (y + t * 0.58), h * w * 0.14, -h * (y + t * 0.66), -h * w * 0.06, -h * (y + t * 0.54), -h * w * 0.4, -h * (y + t * 0.6)), snow);
  }
};

art('christmas-tree', 'Christmas tree', 'Winter', 760, 1040, { leaf: '#2F7D5B', dark: '#1B5540', main: '#C2263E', accent: '#F2C14E', light: '#FFF6DC', stem: '#6B4A33' }, (g) => {
  g.fill(rect(335, 880, 90, 130, 8), 'stem');
  const tiers = [[520, 900, 340], [350, 690, 270], [210, 480, 196], [110, 300, 124]];
  const tier = ([yt, yb, hw], dy = 0, k = 1) => {
    const w = hw * k; const step = (2 * w) / 6;
    let d = M(380, yt + dy) + C(380 + w * 0.2, yt + (yb - yt) * 0.55 + dy, 380 + w * 0.6, yb - 50 + dy, 380 + w, yb + dy);
    for (let i = 0; i < 6; i++) { const x = 380 + w - i * step; d += C(x - step * 0.2, yb + 34 + dy, x - step * 0.8, yb + 34 + dy, x - step, yb + dy); }
    return d + C(380 - w * 0.6, yb - 50 + dy, 380 - w * 0.2, yt + (yb - yt) * 0.55 + dy, 380, yt + dy) + 'Z';
  };
  tiers.forEach((t, i) => {
    g.fill(tier(t), 'leaf');
    if (tiers[i + 1]) g.fill(tier(tiers[i + 1], 30, 0.96), 'dark', 0.55);
  });
  tiers.forEach(([yt, yb, hw], i) => {
    const y = yb - (yb - yt) * 0.24; const w = hw * 0.63;
    const b = [380 - w, y - 26, 380 - w * 0.4, y + 48, 380 + w * 0.4, y + 48, 380 + w, y - 26];
    g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'accent', 7);
    const n = 6 - i;
    for (let k = 0; k < n; k++) { const [x, by] = cubicAt(b, (k + 0.5) / n); g.fill(circle(x, by + 22, 19), (k + i) % 2 ? 'accent' : 'main'); g.fill(circle(x - 6, by + 15, 5), '#FFFFFF', 0.6); }
    for (let k = 0; k <= 6; k++) g.fill(circle(380 + hw - (k * hw) / 3, yb + 2, 9), 'light');
  });
  g.with(at(380, 96), () => g.fill(circle(0, 0, 92), 'accent', 0.22).fill(star5(78), 'accent').fill(star5(40), 'light', 0.6));
});
art('snowman', 'Snowman', 'Winter', 700, 860, { main: '#D6334A', dark: '#26364D', accent: '#F28B3C', light: '#FFFFFF', shade: '#CFE2F0', stem: '#6B4A33' }, (g) => {
  g.fill(M(10, 850) + C(120, 770, 580, 770, 690, 850) + 'Z', 'shade');
  for (const s of [-1, 1]) g.stroke(M(350 + s * 130, 480) + C(350 + s * 200, 450, 350 + s * 250, 400, 350 + s * 300, 350), 'stem', 14).stroke(line(350 + s * 262, 392, 350 + s * 318, 404), 'stem', 10).stroke(line(350 + s * 268, 386, 350 + s * 264, 326), 'stem', 10);
  const ball = (y, R) => { g.fill(circle(350, y, R), 'shade'); g.fill(circle(350 - R * 0.07, y - R * 0.06, R * 0.93), 'light'); };
  ball(670, 176); ball(460, 138); ball(268, 108);
  g.fill(M(250, 356) + C(300, 396, 400, 396, 450, 356) + L(462, 398) + C(400, 442, 300, 442, 238, 398) + 'Z', 'main');
  g.fill(poly(408, 398, 466, 388, 492, 560, 428, 568), 'main'); for (let i = 0; i < 4; i++) g.stroke(line(436 + i * 16, 564, 438 + i * 16, 590), 'main', 8); g.stroke(line(424, 500, 482, 490), 'light', 10).stroke(line(428, 528, 486, 518), 'light', 10);
  g.fill(circle(312, 246, 12), 'dark').fill(circle(386, 246, 12), 'dark').fill(poly(346, 262, 350, 294, 254, 292), 'accent');
  for (const [x, y] of [[304, 316], [326, 328], [350, 332], [374, 328], [396, 316]]) g.fill(circle(x, y, 6.5), 'dark');
  g.fill(circle(292, 292, 16), 'main', 0.25).fill(circle(410, 292, 16), 'main', 0.25);
  for (const y of [478, 620, 690]) g.fill(circle(344, y, 14), 'dark');
  g.with(at(350, 186, 6), () => { g.fill(rect(-84, -150, 168, 150, 12), 'dark'); g.fill(rect(-84, -52, 168, 34), 'main'); g.fill(rect(-134, -14, 268, 30, 15), 'dark'); g.with(at(52, -34, 24), () => holly(g, 60, 22, '#4C9A6E', 'dark')); g.fill(circle(50, -34, 11), 'accent'); });
});
art('holly-corner', 'Holly corner', 'Winter', 760, 760, { leaf: '#2A6B4A', leaf2: '#6FA583', stem: '#1B4731', main: '#C2263E' }, (g) => {
  const r = seeded(47);
  for (const b of [[-20, 90, 260, 60, 480, 110, 700, 50], [90, -20, 60, 260, 110, 480, 50, 700], [0, 0, 160, 150, 290, 250, 400, 400]]) {
    for (let i = 0; i <= 46; i++) { const t = i / 46; const [x, y, d] = cubicAt(b, t); for (const s of [-1, 1]) g.with(at(x, y, d + 90 + s * (22 + r() * 40)), () => g.fill(leaf((95 + r() * 45) * (1 - t * 0.45), 11, 0.4), r() > 0.45 ? 'leaf' : 'leaf2')); }
    g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 6);
  }
  for (const [x, y, d, l] of [[150, 150, 100, 230], [150, 150, 172, 230], [140, 140, 136, 270], [390, 100, 70, 170], [390, 100, 128, 170], [100, 390, 142, 170], [100, 390, 200, 170], [70, 70, 60, 170], [70, 70, 210, 170]]) g.with(at(x, y, d), () => holly(g, l, l * 0.27));
  put(g, 150, 150, 1.25, (q) => berryTrio(q)); put(g, 392, 100, 0.95, (q) => berryTrio(q)); put(g, 100, 392, 0.95, (q) => berryTrio(q));
  for (const [x, y] of [[560, 86], [600, 64], [84, 560], [62, 604], [300, 300], [332, 322]]) g.fill(circle(x, y, 14), 'main').fill(circle(x - 4, y - 5, 4), '#FFFFFF', 0.6);
});
art('snowflake', 'Snowflake', 'Winter', 240, 240, { main: '#BFD9EA' }, (g) => put(g, 120, 120, 1.08, flake));
art('snowfall', 'Snowfall', 'Winter', 1500, 900, { main: '#FFFFFF', accent: '#DCEBF5' }, (g) => {
  const r = seeded(63);
  for (let i = 0; i < 130; i++) { const x = r() * 1500; const y = r() * 900; if (i % 8 === 0) g.with(at(x, y, r() * 60, 0.24 + r() * 0.24), () => flake(g, 'accent', 9)); else g.fill(circle(x, y, 3 + r() * 7), 'main', 0.5 + Math.round(r() * 4) / 10); }
});
art('snowy-village', 'Snowy village', 'Winter', 1500, 860, { main: '#7C4A4A', dark: '#33415F', accent: '#FFD27A', light: '#F7FBFF', shade: '#C4D6E8', leaf: '#2D5A58', stem: '#3B2C35' }, (g) => {
  const hill = (c, pts, o) => g.fill(curve(pts) + L(1560, 900) + L(-60, 900) + 'Z', c, o);
  const home = (x, y, s, wall, w = 200, h = 130) => put(g, x, y, s, () => {
    g.fill(rect(w * 0.2, -h - 118, 32, 80), 'stem').fill(rect(w * 0.2 - 6, -h - 128, 44, 18, 8), 'light');
    g.fill(rect(-w / 2, -h, w, h + 14), wall); g.fill(poly(-w / 2, -h, 0, -h - 94, w / 2, -h), wall);
    g.fill(M(-w / 2 - 28, -h + 14) + L(0, -h - 122) + L(w / 2 + 28, -h + 14) + C(w / 2 + 20, -h + 34, w / 2, -h + 26, w / 2 - 6, -h + 6) + L(0, -h - 82) + L(-w / 2 + 6, -h + 6) + C(-w / 2, -h + 26, -w / 2 - 20, -h + 34, -w / 2 - 28, -h + 14) + 'Z', 'light');
    g.fill(rect(-20, -74, 40, 88, 6), 'stem'); g.fill(circle(0, -h - 24, 15), 'accent');
    for (const q of [-w * 0.32, w * 0.32]) { g.fill(rect(q - 24, -h + 34, 48, 52, 4), 'accent'); g.stroke(line(q, -h + 34, q, -h + 86), 'stem', 4).stroke(line(q - 24, -h + 60, q + 24, -h + 60), 'stem', 4); }
  });
  hill('shade', [[-60, 330], [220, 190], [520, 320], [840, 170], [1180, 310], [1560, 210]], 0.55);
  for (const [x, y, h] of [[60, 330, 170], [150, 310, 210], [560, 340, 180], [640, 330, 150], [1130, 330, 200], [1230, 320, 160], [1440, 300, 210]]) put(g, x, y, 1, () => pine(g, h));
  hill('shade', [[-60, 400], [260, 330], [640, 420], [1000, 330], [1300, 400], [1560, 340]]);
  put(g, 800, 470, 1, () => { g.fill(rect(-46, -250, 92, 260), 'dark'); g.fill(poly(-62, -244, 0, -420, 62, -244), 'light'); g.stroke(line(0, -420, 0, -474), 'accent', 7).stroke(line(-17, -452, 17, -452), 'accent', 7); g.fill(circle(0, -196, 21), 'accent'); g.fill(M(-18, -60) + L(-18, -118) + C(-18, -146, 18, -146, 18, -118) + L(18, -60) + 'Z', 'accent'); });
  home(930, 490, 0.95, 'dark', 230, 110); home(380, 500, 1.05, 'main'); home(1270, 510, 1.1, 'main', 220);
  hill('light', [[-60, 540], [300, 480], [700, 540], [1100, 480], [1560, 550]]);
  home(150, 650, 1.25, 'dark'); home(620, 640, 1.15, 'main', 230); home(1060, 650, 1.2, 'dark', 220);
  for (const [x, y, h] of [[330, 660, 230], [410, 670, 170], [830, 670, 250], [1290, 670, 280], [1410, 680, 220]]) put(g, x, y, 1, () => pine(g, h));
  hill('shade', [[-60, 690], [360, 650], [800, 700], [1200, 650], [1560, 700]]); hill('light', [[-60, 730], [420, 690], [900, 740], [1560, 690]]);
});
art('midnight-clock', 'Midnight clock', 'Winter', 900, 900, { main: '#D4AF6A', dark: '#8C6A2C', accent: '#F6E3AC', face: '#101C3D' }, (g) => g.with(at(450, 450), () => {
  g.fill(circle(0, 0, 436), 'main').fill(circle(0, 0, 412), 'dark').fill(circle(0, 0, 398), 'main').fill(circle(0, 0, 374), 'face');
  g.stroke(circle(0, 0, 350), 'main', 4).stroke(circle(0, 0, 214), 'main', 3);
  g.ring(60, (i) => { if (i % 5) g.fill(circle(0, -332, 4), 'accent'); });
  g.ring(12, (i) => (i % 3 ? g.fill(poly(-7, -326, 7, -326, 4, -258, -4, -258), 'main') : g.fill(poly(0, -340, 20, -286, 0, -226, -20, -286), 'accent')));
  g.ring(12, () => g.stroke(leaf(190, 46, 0.55), 'main', 2.5, 0.55));
  g.with(at(0, 0, -30), () => g.fill(poly(-9, 50, -5, -210, -15, -236, 0, -318, 15, -236, 5, -210, 9, 50), 'accent'));
  g.with(at(0, 0, -2.5), () => g.fill(M(-11, 44) + L(-7, -120) + C(-36, -150, -20, -180, 0, -226) + C(20, -180, 36, -150, 7, -120) + L(11, 44) + 'Z', 'accent'));
  g.fill(circle(0, 0, 24), 'main').fill(circle(0, 0, 11), 'face');
}));

art('waves', 'Flowing waves', 'Backdrops', 1500, 700, { main: '#22577A', dark: '#38A3A5', accent: '#57CC99' }, (g) => {
  [['main', 120, 90, 0], ['dark', 300, 80, 1.6], ['accent', 470, 70, 3.1]].forEach(([c, y, a, ph]) => { const p = []; for (let i = 0; i <= 10; i++) p.push([i * 170 - 80, y + Math.sin(i * 0.72 + ph) * a]); g.fill(curve(p) + L(1660, 760) + L(-120, 760) + 'Z', c); });
});
art('hills', 'Rolling hills', 'Backdrops', 1500, 620, { main: '#A3B18A', dark: '#588157', accent: '#3A5A40', light: '#DAD7CD' }, (g) => {
  const hill = (c, pts) => g.fill(curve(pts) + L(1560, 660) + L(-60, 660) + 'Z', c);
  hill('light', [[-60, 240], [200, 90], [460, 230], [760, 60], [1060, 210], [1300, 100], [1560, 220]]); hill('main', [[-60, 330], [250, 230], [600, 350], [950, 230], [1280, 330], [1560, 260]]); hill('dark', [[-60, 430], [300, 400], [700, 480], [1100, 380], [1560, 460]]); hill('accent', [[-60, 560], [400, 510], [900, 580], [1560, 520]]);
  for (const [x, y, s] of [[180, 420, 1], [250, 430, 0.75], [1180, 400, 1], [1260, 410, 0.8], [1110, 408, 0.7]]) g.with(at(x, y, 0, s), () => { g.stroke(line(0, 0, 0, -40), 'accent', 8); g.fill(leaf(150, 72, 0.35).replace(/^/, ''), 'accent'); });
});
art('blobs', 'Soft shapes', 'Backdrops', 1500, 2100, { main: '#F8D9D6', dark: '#E7B9A7', accent: '#D7E0D2' }, (g) => {
  g.fill(curve([[-80, -80], [560, -80], [640, 160], [420, 360], [180, 340], [60, 560], [-80, 600]], true), 'main'); g.fill(curve([[1580, 1300], [1330, 1360], [1280, 1580], [1060, 1700], [900, 1960], [940, 2180], [1580, 2180]], true), 'dark', 0.75); g.fill(curve([[1580, -60], [1200, -60], [1180, 120], [1320, 260], [1580, 300]], true), 'accent'); g.fill(curve([[-80, 1720], [160, 1760], [300, 1940], [280, 2180], [-80, 2180]], true), 'accent');
});

/* Business ------------------------------------------------------------------ */
const BIZ = { main: '#14264B', accent: '#C9973F', light: '#FFFFFF' };
const icon = (id, name, draw, w = 200, h = 200) => art(id, name, 'Business', w, h, BIZ, draw);
icon('biz-calendar', 'Calendar', (g) => {
  g.fill(rect(16, 30, 168, 156, 20), 'main').fill(rect(28, 78, 144, 96, 8), 'light');
  for (const x of [58, 142]) g.fill(rect(x - 8, 12, 16, 40, 8), 'accent');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g.fill(rect(42 + c * 31, 90 + r * 27, 20, 16, 3), r === 1 && c === 2 ? 'main' : 'accent');
});
icon('biz-clock', 'Clock', (g) => { g.fill(circle(100, 100, 88), 'main').fill(circle(100, 100, 70), 'light'); g.stroke(line(100, 52, 100, 102) + line(100, 102, 134, 122), 'accent', 13).fill(circle(100, 102, 9), 'main'); });
icon('biz-pin', 'Map pin', (g) => { g.fill(M(100, 194) + C(70, 144, 32, 116, 32, 76) + C(32, 34, 64, 8, 100, 8) + C(136, 8, 168, 34, 168, 76) + C(168, 116, 130, 144, 100, 194) + 'Z', 'main').fill(circle(100, 76, 30), 'light').fill(circle(100, 76, 15), 'accent'); });
icon('biz-video', 'Video call', (g) => { g.fill(circle(100, 100, 92), 'main').fill(rect(42, 68, 80, 64, 14), 'light').fill(poly(130, 92, 160, 72, 160, 128, 130, 108), 'accent'); });
icon('biz-shield', 'Shield', (g) => { g.fill(M(100, 10) + C(128, 30, 154, 38, 176, 38) + C(178, 112, 156, 162, 100, 192) + C(44, 162, 22, 112, 24, 38) + C(46, 38, 72, 30, 100, 10) + 'Z', 'main').stroke(line(62, 102, 90, 130, 140, 74), 'accent', 17); });
icon('biz-report', 'Report', (g) => { g.fill(rect(34, 12, 116, 168, 12), 'main').fill(rect(46, 24, 92, 144, 6), 'light'); for (const [y, w] of [[46, 66], [68, 50], [90, 66]]) g.fill(rect(58, y, w, 9, 4), 'main'); g.fill(rect(98, 104, 78, 86, 10), 'accent').fill(rect(108, 114, 58, 18, 3), 'light'); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) g.fill(rect(108 + c * 22, 142 + r * 20, 14, 12, 2), 'light'); });
icon('biz-people', 'People', (g) => { for (const [x, y, s, c] of [[52, 78, 0.8, 'accent'], [148, 78, 0.8, 'accent'], [100, 70, 1.1, 'main']]) g.with(at(x, y, 0, s), () => g.fill(circle(0, -22, 26), c).fill(M(-46, 72) + C(-46, 24, -28, 12, 0, 12) + C(28, 12, 46, 24, 46, 72) + 'Z', c)); });
icon('biz-chip', 'Computer chip', (g) => { for (const p of [58, 86, 114, 142]) g.fill(rect(p - 5, 14, 10, 172), 'accent').fill(rect(14, p - 5, 172, 10), 'accent'); g.fill(rect(36, 36, 128, 128, 16), 'main').fill(rect(66, 66, 68, 68, 8), 'light').fill(rect(82, 82, 36, 36, 4), 'accent'); });
icon('biz-growth', 'Growth chart', (g) => { [70, 110, 160, 215].forEach((h, i) => g.fill(rect(30 + i * 92, 350 - h, 66, h, 6), 'main')); g.stroke(M(20, 240) + C(150, 220, 270, 150, 340, 62), 'accent', 18).fill(poly(378, 18, 366, 112, 296, 54), 'accent'); }, 400, 360);
art('medical-cross', 'Medical cross', 'Business', 200, 200, { main: '#0F8B8D', light: '#FFFFFF' }, (g) => { g.fill(circle(100, 100, 94), 'main').fill(rect(82, 44, 36, 112, 6), 'light').fill(rect(44, 82, 112, 36, 6), 'light'); });
art('heartbeat', 'Heartbeat', 'Business', 1500, 300, { main: '#0F8B8D' }, (g) => g.stroke(line(0, 170, 420, 170, 465, 130, 510, 170, 590, 170, 625, 210, 690, 20, 760, 285, 810, 170, 890, 170, 945, 110, 1000, 170, 1500, 170), 'main', 10));
art('stethoscope', 'Stethoscope', 'Business', 600, 760, { main: '#134E5E', dark: '#0B3541', accent: '#C4D4DA', light: '#FFFFFF' }, (g) => {
  g.stroke(M(110, 60) + C(40, 210, 80, 400, 210, 410) + C(340, 400, 380, 210, 310, 60), 'main', 26); g.stroke(M(210, 410) + C(210, 640, 260, 710, 370, 700) + C(490, 690, 470, 540, 470, 450), 'main', 26);
  for (const [x, d] of [[118, 24], [302, -24]]) { g.stroke(line(x, 66, x + d * 1.7, 34), 'accent', 18); g.fill(circle(x + d * 2, 28, 19), 'dark'); }
  g.fill(circle(210, 412, 25), 'accent').fill(circle(470, 390, 78), 'dark').fill(circle(470, 390, 58), 'accent').fill(circle(470, 390, 38), 'light');
});
art('gear', 'Gear', 'Business', 400, 400, { main: '#F2B632', light: '#FFFFFF' }, (g) => g.with(at(200, 200), () => {
  const pts = []; for (let i = 0; i < 12; i++) for (const [a, r] of [[-9, 150], [-6, 192], [6, 192], [9, 150]]) { const t = ((i * 30 + a) * Math.PI) / 180; pts.push(Math.sin(t) * r, -Math.cos(t) * r); }
  g.fill(poly(...pts), 'main').fill(circle(0, 0, 84), 'light').fill(circle(0, 0, 50), 'main');
}));
art('hard-hat', 'Hard hat', 'Business', 640, 420, { main: '#F9B61A', dark: '#D88F0B', accent: '#FFD769' }, (g) => {
  g.fill(M(90, 320) + C(80, 150, 190, 56, 320, 56) + C(450, 56, 560, 150, 550, 320) + 'Z', 'main'); g.fill(M(140, 290) + C(140, 190, 180, 130, 236, 100) + L(236, 290) + 'Z', 'accent', 0.7);
  g.fill(rect(268, 26, 104, 250, 30), 'dark').fill(rect(286, 26, 68, 250, 24), 'main'); g.fill(M(20, 340) + C(20, 306, 60, 300, 90, 300) + L(550, 300) + C(580, 300, 620, 306, 620, 340) + C(620, 380, 480, 384, 320, 384) + C(160, 384, 20, 380, 20, 340) + 'Z', 'dark'); g.fill(rect(60, 304, 520, 26, 13), 'accent');
});
art('wind-turbine', 'Wind turbine', 'Business', 600, 1000, { main: '#FFFFFF', dark: '#BFD3DA' }, (g) => {
  g.fill(poly(288, 300, 312, 300, 326, 1000, 274, 1000), 'main').fill(poly(300, 300, 312, 300, 326, 1000, 300, 1000), 'dark', 0.7);
  g.with(at(300, 300, 14), () => g.ring(3, () => { g.fill(M(-9, 0) + C(-34, -60, -22, -170, 0, -285) + C(12, -170, 14, -60, 9, 0) + 'Z', 'main'); g.fill(M(0, 0) + C(4, -90, 4, -190, 0, -285) + C(12, -170, 14, -60, 9, 0) + 'Z', 'dark', 0.7); }));
  g.fill(circle(300, 300, 24), 'dark').fill(circle(300, 300, 13), 'main');
});
art('solar-panel', 'Solar panel', 'Business', 700, 460, { main: '#1D4E89', dark: '#12305A', accent: '#8EC5F0' }, (g) => {
  g.fill(rect(334, 340, 32, 100), 'dark').fill(rect(240, 428, 220, 22, 10), 'dark'); g.fill(poly(120, 40, 580, 40, 690, 350, 10, 350), 'dark').fill(poly(132, 54, 568, 54, 668, 336, 32, 336), 'main');
  for (let i = 1; i < 5; i++) g.stroke(line(132 + 87.2 * i, 54, 32 + 127.2 * i, 336), 'accent', 5); for (const [y, a] of [[134, 104], [226, 71]]) g.stroke(line(a, y, 700 - a, y), 'accent', 5);
});
art('bolt', 'Power bolt', 'Business', 260, 400, { main: '#FFC933' }, (g) => g.fill(poly(160, 6, 20, 226, 118, 226, 88, 394, 240, 158, 138, 158), 'main'));
art('trend-line', 'Trend arrow', 'Business', 900, 600, { main: '#F7C948' }, (g) => g.stroke(line(20, 540, 250, 330, 420, 450, 750, 130), 'main', 44).fill(poly(860, 20, 826, 236, 650, 56), 'main'));
art('slant-bars', 'Slanted bars', 'Business', 900, 330, { main: '#0F8B8D', dark: '#0B4F5C', accent: '#7FD1C7' }, (g) => {
  g.fill(poly(0, 0, 210, 0, 146, 110, 0, 110), 'dark').fill(poly(236, 0, 900, 0, 884, 28, 220, 28), 'accent').fill(poly(206, 52, 640, 52, 606, 110, 172, 110), 'main').fill(poly(0, 136, 440, 136, 328, 330, 0, 330), 'main').fill(poly(470, 136, 850, 136, 738, 330, 358, 330), 'dark');
});
art('swoosh-corner', 'Ribbon corner', 'Business', 900, 700, { main: '#14264B', dark: '#0C1833', accent: '#D4A24A' }, (g) => {
  g.fill(M(900, 0) + L(560, 0) + C(560, 250, 330, 430, 40, 560) + C(420, 500, 740, 480, 900, 240) + 'Z', 'accent'); g.fill(M(900, 0) + L(600, 0) + C(610, 250, 420, 400, 170, 500) + C(520, 430, 760, 380, 900, 180) + 'Z', 'main'); g.fill(M(900, 0) + L(700, 0) + C(720, 170, 640, 290, 480, 390) + C(700, 320, 820, 240, 900, 110) + 'Z', 'dark');
});
art('dot-grid', 'Dot grid', 'Business', 400, 260, { main: '#14264B' }, (g) => { for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) g.fill(circle(25 + c * 70, 25 + r * 70, 12), 'main'); });
art('open-book', 'Open book', 'Business', 640, 260, { main: '#D9B36C' }, (g) => { for (let i = 0; i < 9; i++) { const y = 30 + i * 14; g.stroke(M(10, y) + C(120, y - 20, 230, y + 10, 320, y + 74) + C(410, y + 10, 520, y - 20, 630, y), 'main', 5); } });
art('home-growth', 'Home and savings', 'Business', 900, 620, { main: '#14264B', accent: '#C9973F', light: '#FFFFFF' }, (g) => {
  g.fill(rect(60, 510, 420, 90), 'main').fill(rect(150, 420, 330, 80), 'main').fill(rect(260, 340, 220, 70), 'main').fill(rect(350, 268, 130, 62), 'accent');
  g.fill(poly(120, 330, 210, 330, 196, 410, 134, 410), 'accent').stroke(line(165, 330, 165, 230), 'main', 7); for (const [d, y] of [[0, 260], [-48, 300], [48, 300]]) g.with(at(165, y, d), () => g.fill(leaf(110, 52), 'main'));
  g.fill(rect(760, 210, 44, 110), 'main').fill(rect(540, 370, 290, 230), 'light').stroke(rect(540, 370, 290, 230), 'main', 9); g.fill(poly(490, 392, 685, 200, 880, 392, 850, 422, 685, 262, 520, 422), 'main');
  g.with(at(685, 492, 0, 1.7), () => g.fill(M(0, 34) + C(-34, 10, -40, -8, -40, -18) + C(-40, -36, -12, -40, 0, -18) + C(12, -40, 40, -36, 40, -18) + C(40, -8, 34, 10, 0, 34) + 'Z', 'accent'));
  g.stroke(line(20, 604, 890, 604), 'main', 8).stroke(M(300, 190) + C(380, 160, 420, 130, 460, 90) + L(510, 126) + C(580, 100, 640, 60, 690, 14), 'main', 7).stroke(line(640, 14, 692, 12, 684, 62), 'main', 7);
});
art('circuit', 'Circuit lines', 'Business', 900, 900, { main: '#5EEAD4', accent: '#A78BFA' }, (g) => {
  const r = seeded(17); for (let i = 0; i < 12; i++) { const y = 40 + i * 74; const x = 180 + r() * 330; const d = (i % 2 ? 1 : -1) * (50 + r() * 60); const end = Math.min(870, x + Math.abs(d) + 90 + r() * 260); const c = i % 3 ? 'main' : 'accent'; g.stroke(line(0, y, x, y, x + Math.abs(d), y + d, end, y + d), c, 6).stroke(circle(end + 14, y + d, 14), c, 6); }
});

const { scroll, bloom } = drawBlessings({ art, put });
drawSchool({ art, put });
drawNewYear({ art });

/* Background patterns --------------------------------------------------------- */
const pat = (id, name, width, height, draw) => { const g = new Pen(); draw(g); return { id, name, width, height, layers: g.layers }; };
export const patterns = [
  pat('dots', 'Polka dots', 120, 120, (g) => g.fill(circle(30, 30, 11), 'main').fill(circle(90, 90, 11), 'main')),
  pat('confetti-dots', 'Sprinkles', 220, 220, (g) => { const r = seeded(4); for (let i = 0; i < 9; i++) g.with(at(25 + r() * 170, 25 + r() * 170, r() * 180), () => g.fill(rect(-14, -4, 28, 8, 4), 'main')); }),
  pat('stripes', 'Stripes', 120, 120, (g) => g.fill(rect(0, 0, 60, 120), 'main')),
  pat('grid', 'Fine grid', 100, 100, (g) => g.stroke(line(0, 50, 100, 50), 'main', 2).stroke(line(50, 0, 50, 100), 'main', 2)),
  pat('gingham', 'Gingham', 120, 120, (g) => g.fill(rect(0, 0, 60, 120), 'main', 0.5).fill(rect(0, 0, 120, 60), 'main', 0.5)),
  pat('scales', 'Scallops', 160, 80, (g) => { for (const [x, y] of [[0, 80], [80, 80], [160, 80], [40, 40], [120, 40]]) for (const R of [78, 52, 26]) g.stroke(M(x - R / 2 - 1, y) + C(x - R / 2, y - R * 0.66, x + R / 2, y - R * 0.66, x + R / 2 + 1, y), 'main', 2.4); }),
  pat('deco-fans', 'Deco fans', 200, 200, (g) => { for (const [x, y] of [[0, 200], [200, 200], [100, 100], [0, 100 - 100], [200, 0]]) for (let i = 1; i <= 4; i++) { const R = i * 25; g.stroke(M(x - R, y) + C(x - R, y - R * 1.33, x + R, y - R * 1.33, x + R, y), 'main', 3); } }),
  pat('jaali', 'Jaali lattice', 200, 200, (g) => { for (const [x, y] of [[100, 100], [0, 0], [200, 0], [0, 200], [200, 200]]) g.with(at(x, y), () => { g.ring(8, () => g.stroke(leaf(70, 34, 0.5), 'main', 3)); g.fill(circle(0, 0, 7), 'main'); }); g.stroke(poly(100, 0, 200, 100, 100, 200, 0, 100), 'main', 3); }),
  pat('buti', 'Flower buti', 240, 240, (g) => { for (const [x, y] of [[60, 70], [180, 190]]) g.with(at(x, y), () => { g.ring(5, () => g.fill(petal(26, 20), 'main')); g.stroke(M(0, 6) + C(4, 30, 0, 44, -4, 56), 'main', 3); g.with(at(0, 40, 60), () => g.fill(leaf(26, 14), 'main')); g.with(at(0, 46, -60), () => g.fill(leaf(26, 14), 'main')); }); }),
  pat('wood', 'Wood grain', 600, 300, (g) => {
    for (const [y, w, o] of [[20, 5, 0.6], [62, 9, 0.35], [104, 4, 0.7], [150, 12, 0.25], [196, 5, 0.55], [240, 8, 0.35], [280, 4, 0.65]]) g.stroke(M(0, y) + C(110, y + 6, 190, y - 6, 300, y) + C(410, y + 6, 490, y - 6, 600, y), 'main', w, o);
  }),
  pat('cork', 'Cork board', 300, 300, (g) => { const r = seeded(8); for (let i = 0; i < 90; i++) g.with(at(12 + r() * 276, 12 + r() * 276, r() * 180), () => g.fill(circle(0, 0, 3 + r() * 6, 2 + r() * 3), 'main', 0.3 + Math.round(r() * 5) / 10)); }),
  pat('damask', 'Damask', 480, 640, (g) => {
    for (const [x, y] of [[240, 320], [0, 0], [480, 0], [0, 640], [480, 640]]) g.with(at(x, y), () => {
      for (const s of [1, -1]) g.with(at(0, 0, 0, s, 1), () => { scroll(g, 0, 190, -28, 0.85, 0.85, 'main', 8); scroll(g, 14, 40, -8, 0.7, 0.7, 'main', 8); });
      for (const d of [-64, 64, -32, 32, 0]) g.with(at(0, -30, d), () => g.fill(leaf(d ? 92 : 118, 44, 0.5), 'main'));
      g.fill(leaf(60, 34, 0.45), 'main'); bloom(g, 0, 60, 0.5, 'main', 'main'); g.with(at(0, 128, 180), () => g.fill(leaf(72, 40, 0.45), 'main'));
    });
  }),
  pat('stars-tile', 'Tiny stars', 200, 200, (g) => { for (const [x, y, s] of [[40, 50, 1], [140, 150, 0.8], [150, 40, 0.5], [60, 150, 0.6]]) g.with(at(x, y, 0, s), () => g.ring(4, () => g.fill(poly(0, -22, 4, -4, 0, 0, -4, -4), 'main'))); }),
  pat('hearts-tile', 'Little hearts', 180, 180, (g) => { for (const [x, y, d] of [[45, 50, -12], [135, 140, 12]]) g.with(at(x, y, d, 0.55), () => g.fill(M(0, 34) + C(-34, 10, -40, -8, -40, -18) + C(-40, -36, -12, -40, 0, -18) + C(12, -40, 40, -36, 40, -18) + C(40, -8, 34, 10, 0, 34) + 'Z', 'main')); }),
  pat('chevron', 'Chevron', 160, 100, (g) => g.stroke(line(-4, 77.5, 80, 25, 164, 77.5), 'main', 14)),
];
