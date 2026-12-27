/* Artwork for school events, games and winter posters. All original. */
import { at, C, circle, curve, L, leaf, line, M, petal, poly, rect, seeded } from './pen.mjs';

export function drawSchool({ art, put }) {
  /** Clip-free diagonal stripes on a bar that runs from x to x + w. */
  const bar = (g, x, y, w, h, n) => {
    g.fill(rect(x, y, w, h, 8), 'main'); const step = w / n;
    for (let i = 0; i < n; i++) { const a = x + i * step + step * 0.42; g.fill(poly(a, y + 6, a + step * 0.46, y + 6, a + step * 0.46 - h * 0.45, y + h - 6, a - h * 0.45, y + h - 6), 'light'); }
  };
  art('clapperboard', 'Clapperboard', 'Party', 1200, 1180, { main: '#2E2B2D', dark: '#1C1A1C', light: '#F3F1EC', accent: '#8C6A3F' }, (g) => {
    g.with(at(40, 330, -9), () => bar(g, 0, -150, 1130, 130, 6));
    g.fill(rect(30, 200, 1140, 960, 16), 'dark'); g.fill(rect(42, 330, 1116, 818, 10), 'main'); bar(g, 30, 200, 1140, 122, 6);
    g.fill(poly(30, 150, 170, 178, 250, 322, 30, 322), 'accent'); for (const [x, y] of [[74, 200], [74, 284], [178, 284]]) { g.fill(circle(x, y, 13), 'light'); g.stroke(line(x - 7, y - 5, x + 7, y + 5), 'dark', 4); }
  });

  art('santa-hat', 'Santa hat', 'Winter', 900, 780, { main: '#C8202F', dark: '#8E1424', light: '#FFFFFF', shade: '#D9E1EA' }, (g) => {
    g.fill(M(120, 470) + C(150, 230, 330, 60, 520, 50) + C(700, 50, 800, 230, 800, 540) + L(700, 600) + L(150, 560) + 'Z', 'main');
    g.fill(M(590, 300) + C(560, 220, 500, 180, 430, 170) + C(520, 220, 600, 330, 640, 590) + L(700, 600) + C(690, 480, 650, 400, 590, 300) + 'Z', 'dark', 0.7);
    g.fill(M(180, 440) + C(230, 290, 330, 170, 440, 110) + C(330, 210, 270, 330, 260, 450) + 'Z', '#FFFFFF', 0.14);
    const fluff = (c, dy, k) => { for (let i = 0; i < 13; i++) { const t = i / 12; g.fill(circle(100 + t * 620, 520 + Math.sin(t * 3.1) * 46 + dy + (i % 2) * 14, (62 + (i % 3) * 8) * k), c); } };
    fluff('shade', 26, 1); fluff('light', 0, 0.98);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; g.fill(circle(775 + Math.cos(a) * 44, 612 + Math.sin(a) * 44, 44), i < 5 ? 'shade' : 'light'); } g.fill(circle(768, 602, 64), 'light');
  });

  art('candy-cane', 'Candy cane', 'Winter', 520, 1200, { main: '#D3202E', light: '#FFF8F2', shade: '#E6CFC8' }, (g) => {
    // Sample the centre line, then lay slanted stripes across it.
    const p = []; for (let i = 0; i <= 30; i++) { const a = Math.PI - 0.5 + (i / 30) * (Math.PI + 0.5); p.push([260 + Math.cos(a) * 160, 250 + Math.sin(a) * 160]); } for (let i = 1; i <= 46; i++) p.push([420, 250 + i * 18.6]);
    g.stroke(curve(p), 'shade', 126); g.stroke(curve(p), 'light', 112);
    const edge = (i, s) => { const j = Math.max(1, Math.min(p.length - 2, i)); const dx = p[j + 1][0] - p[j - 1][0]; const dy = p[j + 1][1] - p[j - 1][1]; const n = Math.hypot(dx, dy); return [p[j][0] - (dy / n) * 56 * s, p[j][1] + (dx / n) * 56 * s]; };
    for (let i = 2; i < p.length - 7; i += 6) { g.fill(poly(...edge(i, 1), ...edge(i + 3, 1), ...edge(i + 5, -1), ...edge(i + 2, -1)), 'main'); }
    g.stroke(curve(p.map((_, i) => { const [x, y] = edge(i, 0.55); return [x, y]; })), '#FFFFFF', 9, 0.45);
  });

  art('postmark', 'Festive postmark', 'Winter', 760, 440, { main: '#A8643F' }, (g) => {
    for (let k = 0; k < 5; k++) { const y = 130 + k * 42; g.stroke(M(20, y) + C(80, y - 34, 110, y + 34, 170, y) + C(230, y - 34, 260, y + 34, 320, y), 'main', 8); }
    g.with(at(530, 220), () => { g.stroke(circle(0, 0, 200), 'main', 9); g.stroke(circle(0, 0, 184), 'main', 4); g.stroke(circle(0, 0, 122), 'main', 5); g.ring(20, (i) => { if (i % 5) g.with(at(0, -153), () => g.fill(leaf(26, 16, 0.5), 'main')); else g.fill(circle(0, -153, 9), 'main'); });
      g.stroke(rect(-62, -20, 124, 86, 6), 'main', 9); g.stroke(rect(-74, -46, 148, 28, 6), 'main', 9); g.stroke(line(0, -44, 0, 64), 'main', 12); for (const s of [-1, 1]) g.stroke(M(0, -48) + C(s * 14, -92, s * 66, -92, s * 52, -62) + C(s * 40, -46, s * 20, -46, 0, -48), 'main', 8); });
  });

  // Perforated stamp edge; the paper is recolourable.
  art('stamp-frame', 'Postage stamp', 'Frames', 1200, 1560, { main: '#EFEAD8' }, (g) => {
    const [w, h, r] = [1200, 1560, 34]; const nx = 10; const ny = 13; const sx = w / nx; const sy = h / ny; const k = r * 1.33; let d = M(0, 0);
    for (let i = 0; i < nx; i++) { const x = (i + 0.5) * sx; d += L(x - r, 0) + C(x - r, k, x + r, k, x + r, 0); } d += L(w, 0);
    for (let i = 0; i < ny; i++) { const y = (i + 0.5) * sy; d += L(w, y - r) + C(w - k, y - r, w - k, y + r, w, y + r); } d += L(w, h);
    for (let i = 0; i < nx; i++) { const x = w - (i + 0.5) * sx; d += L(x + r, h) + C(x + r, h - k, x - r, h - k, x - r, h); } d += L(0, h);
    for (let i = 0; i < ny; i++) { const y = h - (i + 0.5) * sy; d += L(0, y + r) + C(k, y + r, k, y - r, 0, y - r); } g.fill(`${d}Z`, 'main');
  });

  const bead = (g, c) => { g.fill(circle(0, 0, 100), c); g.fill(M(-92, 38) + C(-60, 92, 60, 92, 92, 38) + C(70, 122, -70, 122, -92, 38) + 'Z', '#000000', 0.16); g.fill(circle(10, 62, 28, 18), 'hole'); g.fill(circle(-38, -44, 26, 17), '#FFFFFF', 0.5); g.fill(circle(-66, -12, 9), '#FFFFFF', 0.45); };
  art('beads', 'Wooden beads', 'Party', 1200, 1300, { main: '#F0A91F', accent: '#2FA296', third: '#E2572B', hole: '#5B3A22' }, (g) => {
    const c = ['main', 'accent', 'third'];
    [[900, 110, 0.95, 0], [660, 250, 1.1, 1], [980, 300, 1.15, 2], [830, 510, 1.15, 0], [1080, 600, 0.98, 1], [160, 660, 1.1, 0], [390, 800, 1.2, 2], [130, 950, 1.1, 1], [930, 820, 1.1, 2], [720, 980, 1.25, 1], [460, 1130, 1.12, 0]].forEach(([x, y, s, i], k) => put(g, x, y, s, () => bead(g, c[i]), (k * 47) % 60 - 30));
  });
  art('letter-bead', 'Letter bead', 'Party', 240, 240, { main: '#FFFDF7', shade: '#D8D2C6' }, (g) => { g.fill(circle(120, 124, 112), 'shade'); g.fill(circle(120, 116, 110), 'main'); g.stroke(circle(120, 116, 88), 'shade', 5); g.fill(circle(76, 60, 20, 11), '#FFFFFF'); });

  art('puffy-flower', 'Puffy flower', 'Flowers', 420, 420, { main: '#F59BB0', dark: '#DE6F8B', accent: '#F6C64E' }, (g) => g.with(at(210, 210), () => {
    g.ring(6, () => g.fill(circle(0, -118, 82), 'dark')); g.ring(6, () => g.fill(circle(-3, -122, 76), 'main')); g.fill(circle(0, 0, 106), 'main'); g.ring(6, () => g.stroke(line(0, -62, 0, -96), 'dark', 7), 30);
    g.fill(circle(0, 4, 52), 'dark'); g.fill(circle(0, 0, 48), 'accent'); g.fill(circle(-15, -16, 12, 8), '#FFFFFF', 0.6);
    for (const [x, y] of [[-40, -156], [80, -112], [-140, -50]]) g.fill(circle(x, y, 20, 11), '#FFFFFF', 0.5);
  }));

  art('lined-paper', 'Lined paper and clip', 'Frames', 1300, 1640, { main: '#FBF6E6', line: '#7FA9DC', shade: '#D7CDB0', clip: '#6D737C', clip2: '#3F444B' }, (g) => {
    const r = seeded(12); const pts = []; for (let i = 0; i <= 14; i++) pts.push([40 + i * 87, 96 + r() * 9]); for (let i = 1; i <= 17; i++) pts.push([1258 + r() * 10, 100 + i * 88]); for (let i = 1; i <= 14; i++) pts.push([1262 - i * 87, 1596 + r() * 10]); for (let i = 1; i < 17; i++) pts.push([38 + r() * 9, 1598 - i * 88]);
    g.with(at(8, 14), () => g.fill(curve(pts, true), 'shade')); g.fill(curve(pts, true), 'main');
    for (let y = 290; y < 1560; y += 96) g.stroke(M(54, y) + C(400, y - 6 + r() * 12, 900, y - 6 + r() * 12, 1246, y), 'line', 5, 0.75);
    g.stroke(M(560, 70) + C(560, -10, 740, -10, 740, 70), 'clip2', 16); g.fill(M(500, 58) + L(800, 58) + L(846, 172) + L(454, 172) + 'Z', 'clip'); g.fill(rect(440, 160, 420, 30, 10), 'clip2'); g.fill(poly(518, 72, 700, 72, 690, 92, 510, 92), '#FFFFFF', 0.35);
  });

  art('pancakes', 'Pancake stack', 'Party', 1300, 960, { main: '#D98A3A', light: '#F6D596', dark: '#A9601F', syrup: '#A84F12', shine: '#E89A3C', butter: '#FFE071', plate: '#FFFFFF' }, (g) => {
    g.fill(circle(650, 850, 620, 96), '#000000', 0.08); g.fill(circle(650, 820, 620, 104), 'plate'); g.stroke(circle(650, 812, 520, 74), 'light', 6);
    for (const [x, y, w] of [[660, 740, 440], [630, 620, 452], [668, 500, 440], [644, 380, 448]]) {
      g.fill(M(x - w, y) + C(x - w - 26, y + 40, x - w + 10, y + 104, x - w * 0.6, y + 120) + C(x - w * 0.2, y + 140, x + w * 0.2, y + 140, x + w * 0.6, y + 120) + C(x + w - 10, y + 104, x + w + 26, y + 40, x + w, y) + 'Z', 'light');
      g.stroke(M(x - w + 6, y + 62) + C(x - w * 0.5, y + 118, x + w * 0.5, y + 118, x + w - 6, y + 62), 'main', 12, 0.55);
      g.fill(circle(x, y, w, 96), 'dark'); g.fill(circle(x, y - 8, w - 14, 86), 'main');
    }
    // Syrup pool with drips over the edge.
    g.fill(M(300, 360) + C(320, 290, 960, 280, 1010, 356) + C(1050, 390, 1040, 420, 1030, 470) + C(1026, 560, 1030, 640, 1010, 690) + C(990, 730, 950, 716, 950, 670) + C(956, 590, 950, 520, 930, 470) + C(880, 474, 830, 480, 790, 480) + C(780, 560, 790, 700, 770, 770) + C(752, 812, 704, 806, 700, 760) + C(700, 660, 700, 560, 690, 486) + C(620, 488, 560, 484, 500, 476) + C(490, 520, 494, 570, 480, 606) + C(462, 640, 424, 630, 420, 596) + C(422, 540, 420, 500, 404, 460) + C(340, 440, 290, 410, 300, 360) + 'Z', 'syrup');
    g.fill(M(360, 352) + C(420, 312, 860, 308, 940, 350) + C(860, 336, 460, 340, 380, 378) + 'Z', 'shine'); for (const [x, y0, y1] of [[980, 470, 660], [736, 510, 740], [446, 500, 590]]) g.stroke(M(x, y0) + C(x + 4, y0 + 40, x + 2, y1 - 30, x - 2, y1), 'shine', 11, 0.85);
    g.with(at(650, 318, -7), () => { g.fill(poly(-120, -34, 20, -74, 126, -30, -8, 18), 'butter'); g.fill(poly(-120, -34, -8, 18, -8, 66, -120, 12), '#F2BE45'); g.fill(poly(-8, 18, 126, -30, 126, 14, -8, 66), '#FFD157'); g.fill(poly(-70, -36, 14, -60, 48, -46, -36, -20), '#FFFFFF', 0.5); });
  });

  const ticket = (g) => {
    g.fill(M(-300, -150) + L(300, -150) + L(300, -36) + C(254, -36, 254, 36, 300, 36) + L(300, 150) + L(-300, 150) + L(-300, 36) + C(-254, 36, -254, -36, -300, -36) + 'Z', 'dark'); g.fill(M(-292, -142) + L(292, -142) + L(292, -42) + C(240, -36, 240, 36, 292, 42) + L(292, 142) + L(-292, 142) + L(-292, 42) + C(-240, 36, -240, -36, -292, -42) + 'Z', 'main');
    g.stroke(rect(-226, -112, 370, 224, 6), 'accent', 6); for (let y = -124; y <= 124; y += 31) g.fill(circle(184, y, 6), 'dark');
    g.with(at(-41, 6), () => { g.fill(poly(...Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; const q = i % 2 ? 36 : 82; return [Math.sin(a) * q, -Math.cos(a) * q]; }).flat()), 'accent'); });
    for (const x of [-170, 88]) for (const y of [-60, 0, 60]) g.fill(rect(x - 14, y - 5, 28, 10, 5), 'accent');
  };
  art('tickets', 'Two tickets', 'Party', 820, 640, { main: '#7A5AA0', dark: '#3E2660', accent: '#F3E9C8' }, (g) => { put(g, 370, 230, 1, () => ticket(g), -14); put(g, 460, 410, 1, () => ticket(g), 5); });

  art('curved-arrow', 'Curved arrow', 'Shapes', 260, 460, { main: '#1F2937' }, (g) => { g.stroke(M(60, 30) + C(210, 90, 220, 260, 130, 400), 'main', 26); g.stroke(line(70, 312, 124, 412, 222, 352), 'main', 26); });
  art('scan-corners', 'Scan corners', 'Frames', 600, 600, { main: '#1F2937' }, (g) => { for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.with(at(300, 300, 0, sx, sy), () => g.stroke(M(-280, -150) + L(-280, -250) + C(-280, -272, -272, -280, -250, -280) + L(-150, -280), 'main', 20)); });
  // Built from faint solid rings, because see-through gradients do not survive in every PDF reader.
  art('soft-light', 'Soft light', 'Lights', 600, 600, { main: '#FFFFFF' }, (g) => { for (let i = 0; i < 30; i++) g.fill(circle(300, 300, 298 - i * 9.6), 'main', 0.05); });
  art('sparkle', 'Sparkle', 'Party', 400, 400, { main: '#FFFFFF' }, (g) => g.with(at(200, 200), () => { g.ring(4, () => g.fill(M(-22, -22) + C(-8, -70, -4, -130, 0, -196) + C(4, -130, 8, -70, 22, -22) + L(0, 0) + 'Z', 'main')); g.ring(4, () => g.fill(poly(-10, -10, 0, -92, 10, -10, 0, 0), 'main', 0.75), 45); g.fill(circle(0, 0, 26), 'main'); }));
  art('glitter-dust', 'Glitter dust', 'Party', 1500, 900, { main: '#FFFFFF', accent: '#FFB8F4' }, (g) => { const r = seeded(77); for (let i = 0; i < 210; i++) { const x = r() * 1500; const y = r() ** 2 * 900; g.fill(circle(x, y, 2 + r() * 5), r() > 0.6 ? 'accent' : 'main', 0.4 + Math.round(r() * 5) / 10); } for (let i = 0; i < 9; i++) g.with(at(r() * 1500, r() * 520, 0, 0.12 + r() * 0.2), () => g.ring(4, () => g.fill(petal(150, 14), 'main'))); });
}
