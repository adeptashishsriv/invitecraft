/* Artwork for New Year cards for every age. All original. */
import { at, C, circle, curve, L, line, M, poly, rect } from './pen.mjs';

export function drawNewYear({ art }) {
  const star = (g, x, y, r, c, o) => { let d = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 - 1.5708; const k = i % 2 ? r * 0.45 : r; d.push(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.fill(poly(...d), c, o); };

  art('party-hat', 'Party hat', 'Party', 420, 560, { main: '#EF476F', dark: '#B92A52', accent: '#FFD166', light: '#FFFFFF' }, (g) => {
    g.fill(M(210, 80) + L(380, 480) + C(320, 530, 100, 530, 40, 480) + 'Z', 'main');
    g.fill(M(210, 80) + L(380, 480) + C(360, 498, 330, 508, 300, 513) + 'Z', 'dark', 0.45);
    for (const [y, w] of [[210, 55], [320, 102], [430, 149]]) g.stroke(M(210 - w, y) + C(210 - w * 0.4, y + 34, 210 + w * 0.4, y + 34, 210 + w, y), 'accent', 22);
    for (const [x, y] of [[210, 285], [170, 395], [250, 395], [120, 480], [210, 495], [300, 480]]) g.fill(circle(x, y, 14), 'light');
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; g.fill(circle(210 + Math.cos(a) * 38, 70 + Math.sin(a) * 38, 26), 'accent'); } g.fill(circle(210, 70, 38), 'accent'); g.fill(circle(196, 54, 16), '#FFFFFF', 0.45);
  });

  art('party-horn', 'Party blower', 'Party', 760, 420, { main: '#118AB2', dark: '#0B6485', accent: '#FFD166', light: '#EF476F' }, (g) => {
    g.fill(poly(20, 330, 60, 380, 250, 270, 190, 190), 'light'); g.fill(poly(190, 190, 250, 270, 290, 246, 230, 160), 'accent');
    const p = [[258, 204], [360, 150], [470, 120], [590, 130], [670, 200], [670, 290], [590, 340], [510, 305], [505, 235], [565, 205], [610, 245], [580, 280]];
    g.stroke(curve(p), 'dark', 72); g.stroke(curve(p), 'main', 58);
    for (const [x, y, d] of [[330, 164, -28], [420, 130, -14], [520, 120, 4], [620, 150, 40], [680, 246, 92], [628, 325, 150]]) g.with(at(x, y, d), () => g.fill(rect(-9, -29, 18, 58), 'accent'));
  });

  art('owl', 'Night owl', 'Kids', 640, 760, { main: '#7B5EA7', dark: '#553B80', accent: '#FFD166', light: '#F1E6FF', beak: '#F28B3C' }, (g) => {
    g.fill(M(110, 60) + C(150, 130, 230, 120, 320, 120) + C(410, 120, 490, 130, 530, 60) + C(590, 200, 610, 340, 590, 480) + C(570, 640, 450, 720, 320, 720) + C(190, 720, 70, 640, 50, 480) + C(30, 340, 50, 200, 110, 60) + 'Z', 'main');
    g.fill(circle(320, 530, 170, 170), 'light');
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r % 2); i++) { const x = 230 + i * 60 + (r % 2) * 30; const y = 460 + r * 52; g.stroke(M(x - 20, y) + C(x - 14, y + 24, x + 14, y + 24, x + 20, y), 'main', 8); }
    for (const s of [-1, 1]) {
      g.fill(M(320 + s * 262, 330) + C(320 + s * 330, 440, 320 + s * 300, 600, 320 + s * 190, 660) + C(320 + s * 170, 540, 320 + s * 180, 420, 320 + s * 262, 330) + 'Z', 'dark');
      g.fill(circle(320 + s * 112, 270, 118), 'light'); g.fill(circle(320 + s * 112, 270, 84), 'accent'); g.fill(circle(320 + s * 104, 270, 50), '#2A2038'); g.fill(circle(320 + s * 104 - 16, 250, 16), '#FFFFFF');
      for (const k of [-34, 0, 34]) g.fill(circle(320 + s * 90 + k, 722, 18, 26), 'beak');
    }
    g.fill(poly(290, 300, 350, 300, 320, 364), 'beak');
  });

  art('game-pad', 'Game controller', 'Party', 940, 640, { main: '#2B2F77', dark: '#1A1D52', accent: '#FF4FA3', light: '#31E3D8', third: '#FFD84D', fourth: '#7CFF6B' }, (g) => {
    const body = M(250, 90) + C(400, 120, 540, 120, 690, 90) + C(820, 80, 870, 190, 900, 360) + C(930, 530, 890, 610, 810, 600) + C(730, 590, 690, 470, 620, 450) + L(320, 450) + C(250, 470, 210, 590, 130, 600) + C(50, 610, 10, 530, 40, 360) + C(70, 190, 120, 80, 250, 90) + 'Z';
    g.with(at(0, 16), () => g.fill(body, 'dark')); g.fill(body, 'main'); g.stroke(body, 'light', 9);
    g.fill(rect(176, 236, 150, 48, 10), 'light'); g.fill(rect(227, 185, 48, 150, 10), 'light');
    for (const [x, y, c] of [[690, 180, 'third'], [690, 330, 'fourth'], [615, 255, 'light'], [765, 255, 'accent']]) { g.fill(circle(x, y, 38), c); g.fill(circle(x - 10, y - 12, 10), '#FFFFFF', 0.6); }
    for (const x of [370, 570]) { g.fill(circle(x, 370, 60), 'dark'); g.fill(circle(x, 362, 42), 'accent'); }
    g.fill(rect(405, 210, 46, 20, 10), 'third'); g.fill(rect(489, 210, 46, 20, 10), 'third');
  });

  art('popcorn', 'Bucket of popcorn', 'Party', 640, 780, { main: '#E63946', light: '#FFFFFF', accent: '#FFE8A3', dark: '#F2C14E' }, (g) => {
    const puff = (x, y, s) => g.with(at(x, y, x * 3, s), () => { for (const [a, b] of [[-26, -12], [26, -10], [0, 26], [0, -28]]) g.fill(circle(a, b, 34), 'accent'); g.fill(circle(4, 4, 18), 'dark', 0.6); });
    for (const [x, y, s] of [[320, 80, 1], [230, 120, 1.05], [410, 122, 1.05], [150, 190, 1.05], [320, 160, 1.2], [490, 190, 1.05], [235, 220, 1.2], [405, 220, 1.2], [110, 260, 0.9], [530, 260, 0.9], [320, 260, 1.1]]) puff(x, y, s);
    for (let i = 0; i < 7; i++) { const [a, b] = [70 + (i * 500) / 7, 70 + ((i + 1) * 500) / 7]; const k = (x) => 320 + (x - 320) * 0.72; g.fill(poly(a, 290, b, 290, k(b), 750, k(a), 750), i % 2 ? 'light' : 'main'); }
    g.fill(rect(56, 272, 528, 40, 20), 'light'); g.stroke(rect(56, 272, 528, 40, 20), 'main', 6);
  });

  art('vinyl', 'Vinyl record', 'Party', 900, 900, { main: '#1E1B22', dark: '#3A3541', accent: '#F28B3C', light: '#FFF1D6' }, (g) => {
    g.fill(circle(450, 450, 440), 'main'); for (const r of [410, 380, 350, 320, 290, 260, 230, 200]) g.stroke(circle(450, 450, r), 'dark', 5);
    for (const d of [35, 215]) g.with(at(450, 450, d), () => g.fill(M(-70, -170) + L(-170, -405) + C(-60, -448, 60, -448, 170, -405) + L(70, -170) + C(25, -190, -25, -190, -70, -170) + 'Z', '#FFFFFF', 0.09));
    g.fill(circle(450, 450, 160), 'accent'); g.stroke(circle(450, 450, 128), 'light', 6); g.fill(circle(450, 450, 22), 'light');
  });

  art('teacup', 'Cup of tea', 'Home', 840, 640, { main: '#F7F1E6', dark: '#C9B79A', accent: '#C76B7A', leaf: '#7E9A7A', tea: '#A85B2A', gold: '#C9A45C' }, (g) => {
    for (const [x, k] of [[290, 1], [390, -1], [490, 1]]) g.stroke(M(x, 190) + C(x - 40 * k, 140, x + 40 * k, 90, x, 30), 'dark', 12, 0.55);
    g.fill(circle(390, 560, 370, 58), 'dark'); g.fill(circle(390, 546, 370, 54), 'main'); g.stroke(circle(390, 546, 352, 47), 'gold', 6);
    g.stroke(M(600, 290) + C(780, 250, 790, 450, 560, 450), 'gold', 44); g.stroke(M(600, 290) + C(780, 250, 790, 450, 560, 450), 'main', 30);
    g.fill(M(130, 240) + C(130, 430, 230, 540, 390, 540) + C(550, 540, 650, 430, 650, 240) + 'Z', 'main'); g.fill(M(520, 520) + C(610, 460, 650, 360, 650, 240) + L(590, 260) + C(590, 380, 560, 470, 520, 520) + 'Z', 'dark', 0.35);
    g.fill(circle(390, 240, 260, 46), 'gold'); g.fill(circle(390, 242, 246, 38), 'main'); g.fill(circle(390, 250, 222, 28), 'tea');
    for (const [x, y, s] of [[390, 400, 1], [250, 370, 0.65], [525, 370, 0.65]]) g.with(at(x, y, 0, s), () => { for (const d of [-60, 60]) g.with(at(0, 10, d), () => g.fill(M(0, -30) + C(-24, -60, -20, -90, 0, -110) + C(20, -90, 24, -60, 0, -30) + 'Z', 'leaf')); g.ring(5, () => g.fill(circle(0, -27, 24), 'accent')); g.fill(circle(0, 0, 15), 'gold'); });
  });

  art('gramophone', 'Gramophone', 'Party', 820, 960, { main: '#C9973F', dark: '#8F6420', accent: '#F3DC9B', wood: '#6B3E26', wood2: '#4A2918' }, (g) => {
    g.stroke(M(510, 640) + C(640, 600, 640, 480, 520, 430), 'dark', 40); g.stroke(M(510, 640) + C(640, 600, 640, 480, 520, 430), 'main', 26);
    g.fill(M(560, 440) + C(500, 470, 430, 440, 300, 470) + L(60, 330) + C(20, 180, 170, 20, 340, 40) + C(400, 180, 500, 300, 560, 400) + 'Z', 'main');
    g.with(at(200, 190, -46), () => { for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; g.fill(circle(Math.cos(a) * 172, Math.sin(a) * 96, 46), 'dark'); g.fill(circle(Math.cos(a) * 166, Math.sin(a) * 92, 42), 'main'); } });
    g.with(at(200, 190, -46), () => { g.fill(circle(0, 0, 178, 98), 'accent'); g.fill(circle(20, 6, 110, 56), 'main'); g.fill(circle(44, 12, 54, 27), 'dark'); });
    g.fill(circle(440, 690, 290, 44), 'wood2'); g.fill(circle(440, 678, 272, 34), '#1E1B22'); g.fill(circle(440, 676, 80, 11), 'main');
    g.fill(rect(130, 720, 620, 170, 12), 'wood'); g.fill(rect(100, 696, 680, 40, 14), 'wood2'); g.fill(rect(90, 880, 700, 50, 14), 'wood2'); g.stroke(rect(190, 762, 500, 90, 10), 'main', 7); star(g, 440, 807, 26, 'main');
  });

  art('mocktail', 'Sparkling drink', 'Party', 520, 860, { main: '#FF7A59', dark: '#C9456B', accent: '#FFD166', light: '#FFFFFF', leaf: '#3BA57A' }, (g) => {
    g.with(at(330, 190, 18), () => g.fill(rect(-9, -170, 18, 430, 9), 'accent'));
    g.fill(M(70, 200) + C(80, 420, 150, 500, 260, 510) + C(370, 500, 440, 420, 450, 200) + 'Z', 'light', 0.35);
    g.fill(M(78, 270) + C(96, 420, 160, 492, 260, 498) + C(360, 492, 424, 420, 442, 270) + 'Z', 'main'); g.fill(M(100, 370) + C(130, 450, 190, 494, 260, 498) + C(330, 494, 390, 450, 420, 370) + C(320, 400, 200, 400, 100, 370) + 'Z', 'dark', 0.75);
    for (const [x, y, r] of [[170, 330, 13], [230, 410, 10], [300, 340, 15], [350, 420, 9], [260, 300, 8]]) g.fill(circle(x, y, r), 'light', 0.65);
    g.stroke(M(70, 200) + C(80, 420, 150, 500, 260, 510) + C(370, 500, 440, 420, 450, 200), 'light', 9); g.stroke(line(260, 510, 260, 790), 'light', 14); g.fill(circle(260, 806, 130, 22), 'light');
    g.fill(circle(92, 190, 82), 'accent'); g.fill(circle(92, 190, 66), 'light'); g.with(at(92, 190), () => g.ring(8, () => g.fill(poly(0, -8, -18, -56, 18, -56), 'accent')));
    for (const [d, s] of [[-30, 1], [14, 0.9]]) g.with(at(410, 200, d, s), () => g.fill(M(0, 0) + C(-44, -40, -40, -110, 0, -140) + C(40, -110, 44, -40, 0, 0) + 'Z', 'leaf'));
  });
}
