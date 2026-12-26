/* Artwork for Indian wedding cards and winter greetings. Everything here is
   original, and drawn with the same small kit as the rest of the library. */
import { at, C, circle, cubicAt, curve, L, leaf, line, M, petal, rect, seeded } from './pen.mjs';

/** Mirror a list of points about x = 0 and close the shape. */
const both = (pts) => curve([...pts, ...pts.toReversed().filter(([x]) => x !== 0).map(([x, y]) => [-x, y])], true);

/** Points and headings along a smooth line through pts. */
const along = (pts, steps = 12) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const bez = [b[0], b[1], b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]];
    for (let j = i ? 1 : 0; j <= steps; j++) out.push([...cubicAt(bez, j / steps), i + j / steps]);
  }
  return out;
};
/** A tapering limb: pts are [x, y, width]. Returns the outline, open at the start. */
const limb = (pts, open = false) => {
  const line2 = along(pts, 4);
  const width = (t) => { const i = Math.min(pts.length - 2, Math.floor(t)); return pts[i][2] + (pts[i + 1][2] - pts[i][2]) * (t - i); };
  const side = (s) => line2.map(([x, y, deg, t]) => { const a = ((deg + 90) * Math.PI) / 180; const w = (width(t) / 2) * s; return [x + Math.cos(a) * w, y + Math.sin(a) * w]; });
  const [x, y, deg] = line2.at(-1);
  const a = (deg * Math.PI) / 180;
  const w = pts.at(-1)[2] / 2;
  const [x0, y0, deg0] = line2[0];
  const b = (deg0 * Math.PI) / 180;
  const w0 = pts[0][2] / 2;
  const outline = [...side(1), [x + Math.cos(a) * w, y + Math.sin(a) * w], ...side(-1).toReversed(), ...(open ? [] : [[x0 - Math.cos(b) * w0, y0 - Math.sin(b) * w0]])];
  return curve(outline, !open);
};
export function drawBlessings({ art, put }) {
  /* Ganesha ------------------------------------------------------------------- */
  /** Head with ears, crown and trunk, centred on 0,0 between the eyes. `trunk` is [x, y, width]. */
  const ganeshaHead = (g, trunk, { sw = 5, plain = false } = {}) => {
    const shape = (d, c, w = sw) => { g.fill(d, c); g.stroke(d, 'line', w); };
    for (const s of [-1, 1]) g.with(at(0, 0, 0, s, 1), () => {
      shape(curve([[84, -92], [150, -150], [238, -152], [292, -92], [296, 4], [262, 82], [214, 140], [172, 122], [146, 70], [96, 46]], true), 'main');
      g.stroke(curve([[120, -72], [168, -116], [232, -116], [264, -66], [264, 6], [236, 66], [208, 100], [184, 78], [168, 34], [128, 14]]), 'line', sw * 0.7);
      // Lotus bud painted on the ear, and an earring.
      g.with(at(210, -18, 18, 0.62), () => { for (const d of [-44, 44, -22, 22, 0]) g.with(at(0, 40, d), () => shape(leaf(104, 44, 0.5), 'accent', sw * 0.8)); });
      shape(circle(206, 158, 15), 'accent', sw * 0.7); shape(M(206, 172) + C(186, 200, 190, 216, 206, 222) + C(222, 216, 226, 200, 206, 172) + 'Z', 'accent', sw * 0.7);
    });
    // Crown: a band, three tiers and a finial.
    const tier = (y0, y1, w0, w1, bulge) => M(-w0, y0) + C(-w0 - bulge, y0 - (y0 - y1) * 0.45, -w1 - bulge, y1 + (y0 - y1) * 0.25, -w1, y1) + L(w1, y1) + C(w1 + bulge, y1 + (y0 - y1) * 0.25, w0 + bulge, y0 - (y0 - y1) * 0.45, w0, y0) + 'Z';
    shape(tier(-140, -220, 108, 84, 16), 'accent'); shape(tier(-226, -292, 76, 52, 14), 'accent'); shape(tier(-298, -348, 46, 22, 12), 'accent');
    for (const [y, w] of [[-223, 90], [-295, 58]]) shape(rect(-w, y - 9, w * 2, 18, 9), 'main', sw * 0.8);
    shape(M(0, -420) + C(-10, -396, -24, -384, -24, -366) + C(-24, -346, 24, -346, 24, -366) + C(24, -384, 10, -396, 0, -420) + 'Z', 'main', sw * 0.8);
    for (const [y, h, w, xs] of [[-146, 60, 34, [-66, 0, 66]], [-232, 48, 28, [-36, 0, 36]], [-302, 36, 22, [0]]]) for (const x of xs) g.with(at(x, y, x * 0.12), () => { shape(leaf(h, w, 0.42), 'main', sw * 0.7); g.fill(circle(0, -h * 0.4, w * 0.16), 'gem'); });
    // Face.
    shape(both([[0, -140], [72, -132], [116, -84], [122, -14], [98, 48], [66, 86], [0, 96]]), 'main');
    shape(M(-126, -122) + C(-70, -164, 70, -164, 126, -122) + L(118, -92) + C(66, -132, -66, -132, -118, -92) + 'Z', 'accent');
    for (let i = -3; i <= 3; i++) g.fill(circle(i * 32, -138 + i * i * 2.6, 7), i % 2 ? 'line' : 'gem');
    // Tusks: one whole, one broken.
    shape(M(64, 60) + C(84, 92, 108, 104, 142, 94) + C(130, 124, 82, 134, 46, 98) + 'Z', 'light', sw * 0.8);
    shape(M(-64, 60) + C(-78, 82, -88, 92, -98, 98) + L(-88, 118) + C(-72, 120, -58, 110, -46, 98) + 'Z', 'light', sw * 0.8);
    // Trunk, with its folds.
    g.fill(limb(trunk), 'main'); g.stroke(limb([[trunk[0][0] - 1, trunk[0][1] + 44, trunk[0][2]], ...trunk.slice(1)], true), 'line', sw);
    const path = along(trunk, 4);
    if (!plain) path.forEach(([x, y, deg, t], i) => {
      if (i < 5 || i % 2 || i > path.length - 4) return;
      const k = Math.min(trunk.length - 2, Math.floor(t)); const w = trunk[k][2] + (trunk[k + 1][2] - trunk[k][2]) * (t - k);
      g.with(at(x, y, deg + 90), () => g.stroke(M(-w * 0.34, 0) + C(-w * 0.16, -w * 0.12, w * 0.16, -w * 0.12, w * 0.34, 0), 'line', sw * 0.6));
    });
    // Eyes, brows and the tilak.
    for (const s of [-1, 1]) g.with(at(s * 66, -8, 0, s, 1), () => {
      g.fill(M(-28, 6) + C(-14, -16, 14, -18, 34, -6) + C(20, 12, -10, 18, -28, 6) + 'Z', 'light'); g.fill(circle(4, -2, 10), 'line');
      g.stroke(M(-30, 6) + C(-14, -18, 14, -20, 38, -8), 'line', sw); g.stroke(M(-28, 7) + C(-10, 18, 18, 14, 34, -5), 'line', sw * 0.55);
      g.stroke(M(-30, -30) + C(-10, -48, 20, -48, 40, -30), 'line', sw * 0.9);
    });
    g.stroke(M(-20, -92) + C(-20, -40, 20, -40, 20, -92), 'gem', sw * 1.5); g.with(at(0, -56), () => g.fill(leaf(40, 15, 0.4), 'gem')); g.fill(circle(0, -36, 7), 'gem');
  };

  const SACRED = { main: '#E3B04B', line: '#6B1220', accent: '#F6D98F', light: '#FFF8E7', gem: '#B3202E', cloth: '#C8372D' };
  art('ganesha', 'Seated Ganesha', 'Indian', 1000, 1180, SACRED, (g) => {
    const sw = 5;
    const shape = (d, c, w = sw) => { g.fill(d, c); g.stroke(d, 'line', w); };
    g.with(at(500, 440), () => {
      // Lotus seat.
      for (const [y, n, len, w, c] of [[590, 9, 112, 92, 'accent'], [612, 8, 104, 92, 'cloth']]) for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / ((n - 1) / 2); g.with(at(t * 330, y - Math.abs(t) ** 2 * 26, 180 - t * 38), () => { shape(leaf(len, w, 0.5), c); g.stroke(leaf(len * 0.62, w * 0.5, 0.5), 'line', sw * 0.6); }); }
      shape(M(-362, 566) + C(-300, 520, 300, 520, 362, 566) + C(300, 616, -300, 616, -362, 566) + 'Z', 'accent');
      // Raised arms, and what they hold.
      for (const s of [-1, 1]) g.with(at(0, 0, 0, s, 1), () => {
        shape(limb([[96, 190, 60], [220, 236, 62], [330, 208, 54], [372, 110, 40]], true) , 'main');
        for (const [x, y, d, w] of [[262, 238, -14, 64], [366, 126, 22, 46]]) g.with(at(x, y, d), () => shape(rect(-10, -w / 2, 20, w, 8), 'accent', sw * 0.8));
      });
      g.with(at(-384, 60, -8), () => { // Axe
        shape(rect(-8, -170, 16, 250, 8), 'accent', sw * 0.8); shape(M(6, -150) + C(30, -146, 50, -164, 74, -182) + C(92, -136, 92, -92, 74, -46) + C(50, -64, 30, -84, 6, -80) + 'Z', 'light', sw * 0.8);
        g.with(at(0, -166), () => shape(leaf(44, 24, 0.4), 'accent', sw * 0.8)); shape(rect(-26, 8, 54, 58, 24), 'main'); for (const y of [27, 46]) g.stroke(line(-16, y, 20, y), 'line', sw * 0.6);
      });
      g.with(at(386, 62, 6), () => { // Lotus
        g.stroke(M(0, 70) + C(-8, 20, 6, -20, 0, -60), 'line', sw * 1.8); for (const d of [-62, 62, -34, 34, 0]) g.with(at(0, -52, d), () => shape(leaf(112, 50, 0.5), 'cloth', sw * 0.8));
        shape(rect(-28, 6, 54, 58, 24), 'main'); for (const y of [25, 44]) g.stroke(line(-20, y, 16, y), 'line', sw * 0.6);
      });
      // Body and crossed legs.
      shape(both([[0, 110], [96, 120], [140, 180], [150, 260], [186, 350], [170, 450], [90, 520], [0, 530]]), 'main');
      g.stroke(M(-8, 420) + C(-6, 428, 6, 428, 8, 420), 'line', sw);
      shape(M(-184, 420) + C(-90, 474, 90, 474, 184, 420) + C(196, 470, 160, 520, 0, 530) + C(-160, 520, -196, 470, -184, 420) + 'Z', 'cloth');
      for (const s of [-1, 1]) g.with(at(0, 0, 0, s, 1), () => {
        shape(curve([[60, 470], [180, 414], [292, 430], [346, 496], [300, 558], [160, 572], [30, 560]], true), 'cloth');
        for (const k of [0, 1, 2]) g.stroke(M(150 + k * 50, 432 + k * 4) + C(190 + k * 44, 460, 200 + k * 44, 510, 176 + k * 46, 552), 'line', sw * 0.6);
        shape(curve([[56, 538], [120, 524], [176, 536], [170, 566], [90, 576], [44, 566]], true), 'main'); g.with(at(160, 550), () => shape(rect(-8, -28, 16, 48, 8), 'accent', sw * 0.7));
      });
      shape(M(-34, 452) + C(-20, 460, 20, 460, 34, 452) + L(48, 560) + C(20, 582, -20, 582, -48, 560) + 'Z', 'accent'); for (const x of [-16, 0, 16]) g.stroke(line(x, 464, x * 1.4, 566), 'line', sw * 0.5);
      // Sacred thread and necklaces.
      g.stroke(M(-104, 134) + C(-60, 280, 60, 380, 172, 400), 'line', sw * 0.9); g.stroke(M(-94, 132) + C(-48, 268, 66, 362, 178, 384), 'line', sw * 0.5);
      g.stroke(M(-118, 152) + C(-100, 270, 100, 270, 118, 152), 'accent', 16); g.stroke(M(-126, 152) + C(-106, 282, 106, 282, 126, 152), 'line', sw * 0.7);
      // Near arms: one blesses, one holds the modak bowl.
      shape(curve([[-112, 178], [-96, 208], [-112, 244], [-168, 312], [-206, 376], [-236, 402], [-270, 396], [-286, 362], [-281, 290], [-233, 290], [-230, 316], [-206, 268], [-160, 206], [-136, 180]], true), 'main');
      g.with(at(-256, 262), () => { for (const [x, d, l] of [[-24, -8, 58], [-8, -2, 70], [9, 3, 66], [25, 9, 54]]) g.with(at(x, -18, d), () => shape(rect(-10, -l, 20, l + 12, 10), 'main', sw * 0.8)); g.with(at(34, 14, 48), () => shape(rect(-10, -46, 20, 56, 10), 'main', sw * 0.8)); shape(rect(-37, -28, 74, 68, 26), 'main', sw * 0.8); g.ring(8, () => g.fill(circle(0, -16, 3.4), 'gem')); g.fill(circle(0, 0, 7), 'gem'); });
      g.with(at(-262, 326, 4), () => shape(rect(-32, -8, 64, 16, 8), 'accent', sw * 0.7)); g.with(at(-176, 250, 42), () => shape(rect(-9, -38, 18, 76, 8), 'accent', sw * 0.8));
      shape(limb([[134, 206, 64], [218, 292, 66], [240, 350, 56], [214, 388, 46], [170, 392, 40]]), 'main'); g.with(at(176, 250, -42), () => shape(rect(-9, -38, 18, 76, 8), 'accent', sw * 0.8));
      for (const [x, y] of [[96, 316], [136, 312], [176, 316], [116, 290], [156, 290], [136, 266]]) g.with(at(x, y), () => shape(M(0, -28) + C(-6, -14, -26, -6, -24, 12) + C(-20, 24, 20, 24, 24, 12) + C(26, -6, 6, -14, 0, -28) + 'Z', 'light', sw * 0.7));
      shape(M(62, 322) + L(210, 322) + C(204, 372, 176, 390, 136, 390) + C(96, 390, 68, 372, 62, 322) + 'Z', 'accent'); g.stroke(line(70, 342, 202, 342), 'line', sw * 0.6);
      shape(curve([[118, 392], [150, 370], [196, 366], [204, 388], [172, 408], [126, 410]], true), 'main', sw * 0.8);
      ganeshaHead(g, [[0, 6, 108], [-6, 90, 100], [-14, 170, 82], [0, 246, 66], [46, 286, 52], [92, 268, 42], [100, 232, 34]], { sw });
    });
  });

  // A few sweeping strokes that suggest the face, trunk and ear.
  art('ganesha-strokes', 'Ganesha in strokes', 'Indian', 760, 960, { main: '#B8862F', gem: '#B3202E' }, (g) => {
    const brush = (pts) => g.fill(limb(pts), 'main');
    brush([[372, 300, 6], [300, 330, 26], [262, 420, 34], [292, 520, 40], [330, 620, 42], [318, 730, 38], [236, 800, 32], [140, 780, 24], [110, 700, 16], [160, 648, 10], [206, 676, 4]]); // Brow and trunk
    brush([[400, 300, 6], [500, 250, 24], [610, 280, 34], [668, 390, 36], [650, 510, 32], [580, 600, 24], [510, 610, 14], [484, 560, 5]]); // Ear
    brush([[490, 380, 4], [560, 368, 14], [592, 430, 16], [566, 500, 12], [528, 520, 3]]);
    brush([[470, 660, 4], [560, 690, 20], [590, 780, 28], [530, 880, 26], [410, 926, 18], [250, 916, 4]]); // Body
    brush([[372, 560, 20], [392, 620, 18], [440, 664, 12], [500, 672, 2]]); // Tusk
    brush([[330, 426, 3], [366, 404, 11], [420, 420, 10], [448, 440, 2]]); g.fill(circle(388, 434, 9), 'main');
    brush([[290, 262, 4], [360, 226, 20], [450, 216, 18], [520, 232, 3]]);
    brush([[330, 206, 3], [348, 130, 16], [392, 66, 8], [410, 20, 2]]); brush([[486, 200, 3], [478, 130, 16], [440, 72, 8], [424, 48, 2]]); g.fill(circle(410, 160, 14), 'gem');
    for (const [y, w] of [[320, 34], [342, 26], [362, 16]]) g.stroke(M(352 - w * 0.3, y) + C(352, y - 6, 380, y - 6, 380 + w * 0.6, y), 'gem', 7);
  });

  /* Frames and ornament --------------------------------------------------------- */
  const bloom = (g, x, y, s, c = 'main', c2 = 'accent') => g.with(at(x, y, 0, s), () => { g.ring(8, () => g.fill(petal(56, 34), c)); g.ring(8, () => g.fill(petal(34, 18), c2), 22.5); g.fill(circle(0, 0, 9), c); });
  /** A leafy scroll that curls away from 0,0, about 200 across. */
  const scroll = (g, x, y, deg, sx, sy = sx, c = 'main', w = 7) => g.with(at(x, y, deg, sx, sy), () => {
    const b = [0, 0, 60, -110, 210, -120, 210, -20]; const b2 = [210, -20, 210, 50, 110, 50, 112, -10];
    g.stroke(M(0, 0) + C(...b.slice(2)) + C(...b2.slice(2)) + C(114, -44, 158, -40, 154, -12), c, w); g.fill(circle(150, -10, 11), c);
    for (const [t, s, l] of [[0.24, -1, 62], [0.24, 1, 44], [0.46, -1, 70], [0.66, -1, 62], [0.84, -1, 48]]) { const [px, py, d] = cubicAt(b, t); g.with(at(px, py, d + 90 + s * 48), () => g.fill(leaf(l, l * 0.5, 0.4), c)); }
    g.with(at(132, 22, 210), () => g.fill(leaf(44, 24, 0.4), c));
  });

  art('medallion', 'Damask medallion', 'Frames', 1040, 1300, { main: '#E3B04B', accent: '#F6D98F', fill: '#5B0F22' }, (g) => g.with(at(520, 650), () => {
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.with(at(0, 0, 0, sx, sy), () => {
      scroll(g, 24, -506, 8, 0.82); scroll(g, 236, -430, 52, 0.8); scroll(g, 366, -236, 80, 0.62);
      for (const [a, l] of [[13, 60], [39, 50], [64, 50]]) { const q = (a * Math.PI) / 180; g.with(at(Math.sin(q) * 372, -Math.cos(q) * 498, a * 1.1), () => { g.fill(leaf(l, l * 0.62, 0.42), 'accent'); }); }
    });
    for (const s of [1, -1]) { g.with(at(0, 0, 0, 1, s), () => { for (const d of [-46, 46, -24, 24, 0]) g.with(at(0, -494, d), () => g.fill(leaf(d ? 68 : 82, 36, 0.5), d % 4 ? 'accent' : 'main')); }); g.with(at(0, 0, 0, s, 1), () => { for (const d of [-40, 40, 0]) g.with(at(364, 0, 90 + d), () => g.fill(leaf(d ? 54 : 74, 34, 0.5), 'accent')); }); }
    g.fill(circle(0, 0, 364, 490), 'main'); g.fill(circle(0, 0, 350, 476), 'fill');
    for (let i = 0; i < 76; i++) { const a = (i / 76) * 2 * Math.PI; g.fill(circle(Math.cos(a) * 334, Math.sin(a) * 460, i % 4 ? 5 : 9), 'accent'); }
    g.stroke(circle(0, 0, 316, 442), 'main', 4); g.stroke(circle(0, 0, 304, 430), 'main', 2);
  }));

  art('scroll-band', 'Scroll band', 'Frames', 240, 1500, { main: '#E3B04B', accent: '#F6D98F', fill: '#5B0F22' }, (g) => {
    g.fill(rect(0, 0, 240, 1500), 'fill');
    for (const s of [1, -1]) g.with(at(120, 0, 0, s, 1), () => { g.fill(rect(108, 0, 6, 1500), 'main'); g.fill(rect(96, 0, 3, 1500), 'main'); });
    for (let k = 0; k < 5; k++) g.with(at(120, 150 + k * 300), () => {
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.with(at(0, 0, 0, sx, sy), () => scroll(g, 4, -138, 66, 0.44, 0.52, 'main', 8));
      bloom(g, 0, 0, 0.8); for (const y of [-150, 150]) g.with(at(0, y, 45), () => g.fill(rect(-11, -11, 22, 22), 'accent'));
      for (const s of [1, -1]) g.with(at(0, 0, 0, 1, s), () => g.with(at(0, -50), () => g.fill(leaf(56, 26, 0.45), 'accent')));
    });
  });

  // Lace-like wheel. Place it half off the card for corner and edge mandalas.
  art('mandala-lace', 'Lace mandala', 'Indian', 1000, 1000, { main: '#E3B04B', accent: '#F6D98F' }, (g) => g.with(at(500, 500), () => {
    g.ring(48, () => g.fill(circle(0, -488, 6), 'main'));
    g.ring(24, () => { g.stroke(M(-60, -396) + C(-62, -450, -22, -474, 0, -482) + C(22, -474, 62, -450, 60, -396), 'main', 5); g.with(at(0, -398), () => { g.fill(leaf(60, 34, 0.45), 'main'); }); });
    for (const [r, w] of [[392, 6], [380, 3], [300, 6], [204, 6], [194, 3], [84, 5]]) g.stroke(circle(0, 0, r), 'main', w);
    g.ring(24, () => { g.with(at(0, -308), () => { g.stroke(leaf(68, 58, 0.45), 'accent', 5); g.fill(leaf(36, 20, 0.45), 'main'); }); });
    g.ring(24, () => g.fill(circle(0, -362, 7), 'accent'), 7.5);
    g.ring(16, () => { g.stroke(M(-56, -210) + C(-52, -270, -20, -282, 0, -296) + C(20, -282, 52, -270, 56, -210), 'main', 5); g.with(at(0, -212), () => g.fill(leaf(64, 44, 0.45), 'main')); g.fill(circle(0, -286, 5), 'accent'); });
    g.ring(12, () => { g.with(at(0, -90), () => { g.stroke(leaf(98, 74, 0.5), 'accent', 5); g.fill(leaf(66, 38, 0.5), 'main'); }); });
    g.ring(12, () => g.fill(circle(0, -172, 7), 'main'), 15);
    g.ring(8, () => g.fill(petal(72, 40), 'main')); g.ring(8, () => g.fill(petal(44, 22), 'accent'), 22.5); g.fill(circle(0, 0, 12), 'main');
  }));

  // A many-lobed palace arch. Text sits on the panel.
  const lobed = (w, top, spring, bottom, lobes, dip) => {
    // Points where the lobes meet run from the spring line to the peak.
    let d = M(-w, bottom) + L(-w, spring); const pt = (i) => { const t = i / lobes; return [-w * Math.cos((t * Math.PI) / 2), spring - (spring - top) * Math.sin((t * Math.PI) / 2) ** 0.92]; };
    const cusp = (a, b, s) => { const mx = b[0] - a[0]; const my = b[1] - a[1]; const n = [my * dip * s, -mx * dip * s]; return C(a[0] + mx * 0.12 + n[0], a[1] + my * 0.12 + n[1], a[0] + mx * 0.88 + n[0], a[1] + my * 0.88 + n[1], b[0], b[1]); };
    const P = Array.from({ length: lobes + 1 }, (_, i) => pt(i));
    for (let i = 0; i < lobes; i++) d += cusp(P[i], P[i + 1], 1);
    const R = P.map(([x, y]) => [-x, y]).toReversed();
    for (let i = 0; i < lobes; i++) d += cusp(R[i], R[i + 1], 1);
    return `${d}${L(w, bottom)}Z`;
  };
  art('lobed-arch', 'Lobed palace arch', 'Frames', 1300, 1920, { main: '#8E1B2E', gold: '#E3B04B', edge: '#F6D98F' }, (g) => g.with(at(650, 0), () => {
    g.fill(lobed(590, 92, 660, 1912, 5, 0.42), 'gold'); g.fill(lobed(574, 110, 664, 1896, 5, 0.42), 'main');
    g.stroke(lobed(544, 146, 668, 1866, 5, 0.42), 'edge', 4);
  }));

  art('temple-bells', 'Temple bells', 'Indian', 360, 900, { main: '#D9A23B', dark: '#8F6420', accent: '#F6D98F', cloth: '#C8372D' }, (g) => {
    for (const [x, y, s] of [[90, 420, 0.8], [270, 330, 0.8], [180, 640, 1.1]]) {
      g.stroke(line(x, 0, x, y - 90 * s), 'dark', 5); for (let k = 40; k < y - 130 * s; k += 62) g.fill(circle(x, k, 11), k % 124 === 40 ? 'cloth' : 'accent');
      put(g, x, y, s, () => {
        g.stroke(circle(0, -92, 16), 'dark', 7); g.fill(circle(0, 96, 19), 'dark');
        g.fill(M(-24, -76) + C(-60, -66, -52, 10, -84, 74) + L(84, 74) + C(52, 10, 60, -66, 24, -76) + 'Z', 'main'); g.fill(M(-14, -62) + C(-36, -40, -28, 20, -48, 60) + L(-26, 60) + C(-16, 20, -18, -40, -14, -62) + 'Z', 'accent');
        g.fill(rect(-94, 70, 188, 20, 10), 'dark'); g.stroke(M(-57, 20) + C(-30, 30, 30, 30, 57, 20), 'dark', 5); g.stroke(M(-47, -24) + C(-24, -16, 24, -16, 47, -24), 'dark', 5);
      });
    }
  });

  /* Winter ---------------------------------------------------------------------- */
  const spray = (g, b, r, { len = 110, n = 60, snow = 0.26 } = {}) => {
    g.stroke(M(b[0], b[1]) + C(...b.slice(2)), 'stem', 9);
    for (let i = 0; i <= n; i++) { const t = i / n; const [x, y, d] = cubicAt(b, t); for (const s of [-1, 1]) g.with(at(x, y, d + 90 + s * (30 + r() * 34)), () => g.fill(leaf((len + r() * len * 0.4) * (1 - t * 0.55), 10, 0.4), r() < snow ? 'snow' : r() > 0.5 ? 'leaf' : 'leaf2')); }
  };
  const cone = (g) => {
    for (let row = 0; row < 8; row++) { const w = [38, 58, 70, 74, 70, 60, 44, 24][row]; const k = Math.max(2, Math.round(w / 15)); for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * ((w * 2) / k); g.with(at(x, -70 + row * 25, 180 - x * 0.45), () => { g.fill(leaf(46, 40, 0.5), row % 2 ? 'cone' : 'cone2'); g.fill(leaf(22, 16, 0.6), 'snow', 0.55); }); } }
  };
  const berries = (g) => { for (const [x, y] of [[-26, 8], [24, 10], [0, -26], [44, -24]]) g.fill(circle(x, y, 22), 'berry').fill(circle(x - 7, y - 7, 6), '#FFFFFF', 0.65); };
  const bauble = (g, c = 'main', c2 = 'accent') => {
    g.fill(circle(0, 0, 100), c); g.fill(M(-78, -62) + C(-140, 20, -60, 110, 20, 98) + C(-60, 80, -92, 10, -78, -62) + 'Z', 'dark', 0.45);
    g.with(at(0, 0, -12), () => { g.fill(M(-98, -16) + C(-50, 10, 50, 10, 98, -16) + C(100, -4, 99, 10, 97, 22) + C(50, 48, -50, 48, -97, 22) + C(-99, 10, -100, -4, -98, -16) + 'Z', c2); for (let i = -3; i <= 3; i++) g.with(at(i * 27, 16 - i * i * 2.3, 0), () => { g.ring(4, () => g.fill(leaf(15, 10, 0.5), 'dark')); }); for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) g.with(at(i * 26, (s < 0 ? -12 : 44) - i * i * 2.4, s < 0 ? 0 : 180), () => g.fill(leaf(34, 18, 0.45), c2)); });
    g.fill(circle(34, -48, 20, 12), '#FFFFFF', 0.55); g.fill(rect(-19, -122, 38, 28, 6), 'dark'); g.stroke(circle(0, -134, 13), 'dark', 6);
  };
  const WINTER = { leaf: '#2A5F4C', leaf2: '#4C8069', stem: '#3E2C23', snow: '#EAF3F8', main: '#D9A23B', accent: '#F9E3A6', dark: '#8F6420', berry: '#C2263E', cone: '#7A5138', cone2: '#5D3B28', ribbon: '#8E1B2E', ribbon2: '#6B1220' };
  art('winter-bough', 'Snowy pine bough', 'Winter', 1000, 1000, WINTER, (g) => {
    const r = seeded(19);
    for (const b of [[-40, 60, 240, 40, 560, 130, 960, 40], [60, -40, 40, 240, 130, 560, 40, 960], [-20, 180, 260, 200, 520, 280, 760, 250], [180, -20, 200, 260, 280, 520, 250, 760], [0, 0, 180, 180, 360, 330, 520, 520]]) spray(g, b, r);
    for (const [x, y, d, s] of [[470, 160, -58, 0.95], [150, 500, 22, 0.95], [330, 330, -40, 1.05]]) put(g, x, y, s, cone, d);
    for (const [x, y, s] of [[640, 170, 1], [190, 670, 1], [300, 120, 0.9], [110, 320, 0.9], [470, 420, 0.8]]) put(g, x, y, s, berries);
    put(g, 214, 206, 1.05, () => {
      for (const s of [-1, 1]) g.with(at(0, 0, 0, s, 1), () => { g.fill(M(0, 0) + C(50, 60, 60, 180, 130, 260) + L(84, 262) + L(66, 300) + C(20, 200, 0, 120, 0, 0) + 'Z', 'ribbon2'); g.fill(M(0, 0) + C(60, -110, 200, -120, 196, -10) + C(194, 80, 60, 60, 0, 0) + 'Z', 'ribbon'); g.fill(M(20, -4) + C(70, -62, 150, -66, 148, -8) + C(146, 36, 70, 30, 20, -4) + 'Z', 'ribbon2'); });
      g.fill(rect(-32, -34, 64, 68, 22), 'ribbon'); g.stroke(M(-10, -22) + C(-2, -6, -2, 6, -10, 22), 'ribbon2', 5);
    }, -42);
  });
  art('gold-bauble', 'Gold bauble', 'Winter', 260, 640, { main: '#D9A23B', accent: '#F9E3A6', dark: '#8F6420' }, (g) => { g.stroke(line(130, 0, 130, 384), 'main', 4); put(g, 130, 520, 1.12, (q) => bauble(q)); });
  art('candle-lantern', 'Candle lantern', 'Winter', 460, 760, { main: '#3B2A22', accent: '#C99A45', light: '#FFE3A1', flame: '#FF9F2E', snow: '#F5FAFD' }, (g) => {
    g.stroke(circle(230, 92, 48), 'accent', 10);
    g.fill(M(230, 126) + C(262, 150, 330, 190, 356, 240) + L(104, 240) + C(130, 190, 198, 150, 230, 126) + 'Z', 'main'); g.fill(M(230, 122) + C(262, 146, 326, 180, 352, 226) + C(300, 208, 280, 232, 240, 212) + C(200, 234, 160, 206, 108, 228) + C(134, 180, 198, 146, 230, 122) + 'Z', 'snow');
    g.fill(rect(88, 238, 284, 24, 8), 'accent'); g.fill(rect(104, 262, 252, 370), 'light'); g.fill(circle(230, 430, 104, 132), '#FFF6DC', 0.8);
    g.fill(rect(182, 470, 96, 162, 10), 'snow'); g.fill(circle(230, 472, 48, 12), 'light'); g.stroke(line(230, 470, 230, 440), 'main', 5);
    g.fill(M(230, 344) + C(206, 388, 202, 408, 206, 426) + C(212, 456, 248, 456, 254, 426) + C(258, 408, 254, 388, 230, 344) + 'Z', 'flame'); g.fill(M(230, 384) + C(218, 410, 216, 422, 220, 432) + C(224, 446, 236, 446, 240, 432) + C(244, 422, 242, 410, 230, 384) + 'Z', '#FFF6DC');
    for (const x of [96, 348]) g.fill(rect(x, 256, 16, 382), 'main'); g.stroke(line(104, 330, 356, 330), 'main', 7);
    g.fill(rect(80, 628, 300, 30, 8), 'accent'); g.fill(rect(64, 656, 332, 40, 10), 'main'); g.fill(M(52, 662) + C(80, 636, 130, 660, 170, 644) + C(170, 670, 90, 678, 52, 662) + 'Z', 'snow');
  });
  return { scroll, bloom };
}
