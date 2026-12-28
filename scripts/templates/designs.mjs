/* Toran Cards' original templates. Coordinates are card pixels at 300 per inch
   (1500 x 2100 = 5 x 7 in). Every element stays editable in the app. */
import { decorations } from './art.mjs';

const size = Object.fromEntries(decorations.map((d) => [d.id, d]));
let W = 1500;
let H = 2100;
let n = 0;
const id = (p) => `${p}-${++n}`;

const grad = (angle, ...stops) => ({
  type: 'linear', angle, stops: stops.map((color, i) => ({ offset: i / (stops.length - 1), color })),
});
const glow = (...stops) => ({ ...grad(0, ...stops), type: 'radial' });
const GOLD = grad(18, '#B8893B', '#F3DC9B', '#C99A45', '#F6E3AC', '#B8893B');
const GOLD_DEEP = grad(12, '#8F6420', '#C99A45', '#A87A2C', '#D4AC5A', '#8F6420');
const SILVER = grad(18, '#9AA3B5', '#F2F5FA', '#B4BCCB', '#FFFFFF', '#9AA3B5');

/** Text, centred on the card unless told otherwise. */
const T = (text, y, fontSize, fontFamily, fill, o = {}) => {
  const width = o.width ?? W - 300;
  const x = o.x ?? (o.cx === undefined ? (W - width) / 2 : o.cx - width / 2);
  const { cx: _cx, ...rest } = o;
  return { ...rest, id: id('text'), type: 'text', text, x, y, width, fontFamily, fontSize, fill };
};
/** Small spaced capitals. */
const caps = (text, y, fontSize, font, fill, o = {}) =>
  T(text, y, fontSize, font, fill, { uppercase: true, letterSpacing: 160, ...o });
/** Artwork placed by its centre, sized by width. */
const D = (asset, cx, cy, width, o = {}) => {
  const art = size[asset];
  if (!art) throw new Error(`No artwork called ${asset}`);
  const height = Math.round((width * art.height) / art.width);
  return { id: id(asset), type: 'decoration', asset, x: Math.round(cx - width / 2), y: Math.round(cy - height / 2), width, height, ...o };
};
/** Artwork pinned to a card corner: tl, tr, bl, br. */
const corner = (asset, where, width, bleed = 30, o = {}) => {
  const height = (width * size[asset].height) / size[asset].width;
  const right = where[1] === 'r';
  const bottom = where[0] === 'b';
  return D(asset, right ? W - width / 2 + bleed : width / 2 - bleed, bottom ? H - height / 2 + bleed : height / 2 - bleed, width, { flipX: right, flipY: bottom, ...o });
};
const B = (style, inset, color, thickness = 5, o = {}) => ({
  id: id('border'), type: 'border', style, x: inset, y: inset, width: W - 2 * inset, height: H - 2 * inset, color, thickness, ...o,
});
const S = (shape, x, y, width, height, fill, o = {}) => ({ id: id('shape'), type: 'shape', shape, x, y, width, height, fill, ...o });
const rule = (y, width, color, strokeWidth = 4, cx = W / 2) => S('line', cx - width / 2, y - 10, width, 20, color, { stroke: color, strokeWidth });
const Photo = (x, y, width, height, mask, o = {}) => ({ id: id('photo'), type: 'image', src: '', x, y, width, height, mask, ...o });

/* Event details ---------------------------------------------------------------- */
const F = {
  eventName: ['Event name', 'text'], personName: ["Person's name", 'text'], hostName: ['Host name', 'text'],
  eventDate: ['Date', 'date'], eventTime: ['Time', 'time'], venue: ['Venue', 'text'], address: ['Address', 'textarea'],
  rsvp: ['RSVP details', 'text'], message: ['Personal message', 'textarea'], age: ['Age', 'text'],
  brideName: ["Bride's name", 'text'], groomName: ["Groom's name", 'text'], partnerOne: ['First name', 'text'],
  partnerTwo: ['Second name', 'text'], years: ['Years together', 'text'], babyName: ["Baby's name", 'text'],
  parents: ["Parents' names", 'text'], program: ['Programme', 'textarea'], dressCode: ['Dress code', 'text'],
  company: ['Company name', 'text'], speaker: ['Speaker', 'text'], degree: ['Degree or school', 'text'], family: ['Family name', 'text'], year: ['Year', 'text'],
  tagline: ['Tagline', 'text'], audience: ['Who it is for', 'text'], topics: ['Topics', 'textarea'], timeZones: ['Times', 'textarea'], role: ['Role', 'text'], note: ['Note', 'text'],
  brideParents: ["Bride's parents", 'text'], groomParents: ["Groom's parents", 'text'], muhurat: ['Muhurat', 'text'], dateWords: ['Date in words', 'text'],
  eventOne: ['Function 1', 'text'], eventTwo: ['Function 2', 'text'], eventThree: ['Function 3', 'text'], eventFour: ['Function 4', 'text'],
  whenOne: ['Function 1, when and where', 'text'], whenTwo: ['Function 2, when and where', 'text'], whenThree: ['Function 3, when and where', 'text'], whenFour: ['Function 4, when and where', 'text'],
  price: ['Price', 'text'], callToAction: ['Call to action', 'text'],
  meetingId: ['Meeting ID', 'text'], passcode: ['Passcode', 'text'],
  speakerOne: ['Speaker 1', 'text'], speakerTwo: ['Speaker 2', 'text'], speakerThree: ['Speaker 3', 'text'], speakerFour: ['Speaker 4', 'text'],
  topicOne: ['Topic 1', 'text'], topicTwo: ['Topic 2', 'text'], topicThree: ['Topic 3', 'text'], topicFour: ['Topic 4', 'text'],
  detailOne: ['Detail 1', 'text'], detailTwo: ['Detail 2', 'text'], detailThree: ['Detail 3', 'text'], detailFour: ['Detail 4', 'text'],
  sessionOne: ['Session 1', 'text'], sessionTwo: ['Session 2', 'text'], sessionThree: ['Session 3', 'text'], sessionFour: ['Session 4', 'text'],
  timeOne: ['Session time 1', 'text'], timeTwo: ['Session time 2', 'text'], timeThree: ['Session time 3', 'text'], timeFour: ['Session time 4', 'text'],
};
const fields = (values) => Object.entries(values).map(([key, value]) => ({ key, label: F[key][0], type: F[key][1], value }));

export const templates = [];
let rank = 100;
const template = (idName, name, category, subcategory, type, o, build) => {
  [W, H] = o.size ?? [1500, 2100];
  n = 0;
  const { background, elements, otherPage } = build();
  templates.push({
    id: idName, name, category, alsoIn: o.alsoIn ?? [], subcategory, type, width: W, height: H,
    orientation: W === H ? 'square' : W > H ? 'landscape' : 'portrait', description: o.description, tags: o.tags,
    featured: o.featured ?? false, rank: rank--, added: o.added ?? '2026-12-01', fields: fields(o.fields), background, elements,
    ...(otherPage ? { otherPage } : {}),
  });
};

const VENUE = { venue: 'The Garden Pavilion', address: '14 Orchard Lane, Vancouver' };

/* Birthday ------------------------------------------------------------------------ */
template('birthday-001', 'Confetti Cake', 'birthday', 'kids', 'free', {
  featured: true, tags: ['cake', 'confetti', 'kids', 'pink', 'fun'],
  description: 'A two-tier cake, bunting and a shower of confetti for a cheerful birthday.',
  fields: { eventName: 'Birthday Party', personName: 'Mia', age: '7', eventDate: '2027-03-13', eventTime: '15:00', ...VENUE, rsvp: 'Asha, 604 555 0142' },
}, () => ({
  background: { fill: grad(90, '#FFF1F3', '#FFE1E8') },
  elements: [
    D('confetti', 750, 600, 1500), D('bunting', 750, 160, 1520), S('ellipse', 190, 350, 1120, 560, { type: 'radial', angle: 0, stops: [{ offset: 0, color: '#FFF1F3' }, { offset: 0.6, color: '#FFF1F3' }, { offset: 1, color: '#FFE9EE' }] }, { opacity: 0.94 }),
    T("You're invited to", 400, 62, 'Fredoka', '#5B3A5E'),
    T("{{personName}}'s", 478, 250, 'Fredoka', '#E23E6D', { bold: true, maxLines: 1, lineHeight: 1 }),
    T('{{age}}th {{eventName}}', 768, 100, 'Fredoka', '#118AB2', { bold: true, maxLines: 1 }),
    S('rounded', 300, 930, 900, 128, '#FFFFFF', { radius: 64 }),
    T('{{eventDate}}', 962, 52, 'Fredoka', '#5B3A5E', { bold: true, width: 860, maxLines: 1 }),
    T('{{eventTime}} at {{venue}}\n{{address}}', 1100, 54, 'Fredoka', '#5B3A5E', { lineHeight: 1.3 }),
    T('RSVP {{rsvp}}', 1272, 46, 'Fredoka', '#E23E6D', { bold: true }),
    D('birthday-cake', 750, 1730, 660), D('gift', 250, 1880, 290, { angle: -6 }), D('gift', 1255, 1880, 270, { angle: 7, colors: { main: '#118AB2', dark: '#0B6485', accent: '#FFFFFF' } }),
  ],
}));

template('birthday-002', 'Cosmic Blast-Off', 'birthday', 'kids', 'free', {
  featured: true, tags: ['space', 'rocket', 'stars', 'planet', 'blue', 'kids'],
  description: 'A rocket heading for the stars, made for little astronauts.',
  fields: { eventName: 'Blast off to the party', personName: 'Arjun', age: '6', eventDate: '2027-04-17', eventTime: '11:00', venue: 'Mission Control', address: '220 Observatory Road, Burnaby', rsvp: '604 555 0119' },
}, () => ({
  background: { fill: grad(80, '#141B4D', '#2B2A7A', '#5B3A9E') },
  elements: [
    D('stars', 750, 520, 1700, { opacity: 0.5 }), D('stars', 950, 1500, 1500, { flipX: true, opacity: 0.22 }),
    D('planet', 1240, 330, 480), S('ellipse', 120, 1700, 1500, 1500, '#E9E4FF', { opacity: 0.16 }), S('ellipse', -380, 1850, 1500, 1500, '#F4F1FF'),
    S('ellipse', 130, 1930, 130, 60, '#D6CFF2'), S('ellipse', 480, 1990, 190, 74, '#D6CFF2'), S('ellipse', 700, 1880, 80, 34, '#D6CFF2'),
    D('rocket', 1170, 1340, 470, { angle: 16 }),
    T('{{eventName}}', 260, 60, 'Righteous', '#7BDFF2', { x: 130, width: 800, align: 'left', maxLines: 1 }),
    T('{{personName}}\nis turning', 350, 150, 'Righteous', '#FFFFFF', { x: 130, width: 1000, align: 'left', lineHeight: 1.02, maxLines: 2 }),
    T('{{age}}', 640, 620, 'Righteous', grad(90, '#FFD166', '#FF7A59'), { x: 120, width: 720, align: 'left', lineHeight: 0.9, maxLines: 1 }),
    T('{{eventDate}}\n{{eventTime}}', 1330, 58, 'Jost', '#FFD166', { x: 130, width: 760, align: 'left', bold: true, lineHeight: 1.25 }),
    T('{{venue}}\n{{address}}', 1490, 50, 'Jost', '#FFFFFF', { x: 130, width: 740, align: 'left', lineHeight: 1.25 }),
    T('Radio in by calling {{rsvp}}', 1688, 44, 'Jost', '#7BDFF2', { x: 130, width: 780, align: 'left', maxLines: 1 }),
  ],
}));

template('birthday-003', 'Dino Roar', 'birthday', 'kids', 'free', {
  tags: ['dinosaur', 'green', 'kids', 'jungle', 'fun'],
  description: 'A friendly dinosaur out for a stroll in the hills.',
  fields: { eventName: 'Dino-mite Birthday', personName: 'Leo', age: '5', eventDate: '2027-05-22', eventTime: '14:30', venue: 'Riverside Park', address: 'Picnic Shelter 3, Richmond', rsvp: 'Nina, 604 555 0177' },
}, () => ({
  background: { fill: grad(90, '#FFF7DF', '#E4F3DC') },
  elements: [
    S('ellipse', 1140, 50, 270, 270, '#FFD166'), D('cloud', 270, 200, 380), D('cloud', 1320, 400, 230, { opacity: 0.85 }),
    D('hills', 750, 1830, 1560, { colors: { light: '#D3E8C2', main: '#A6D19A', dark: '#74B67E', accent: '#4C9466' } }),
    D('fern', 110, 1760, 300, { angle: -16 }), D('fern', 1420, 1700, 280, { angle: 18 }), D('dinosaur', 760, 1590, 1040),
    T('Stomp, chomp and roar!', 330, 60, 'Baloo 2', '#3E8E63', { bold: true }),
    T('{{personName}} is {{age}}', 400, 250, 'Baloo 2', '#245C46', { bold: true, lineHeight: 0.9, maxLines: 1 }),
    S('ribbon', 250, 700, 1000, 132, '#F28B50'), T('{{eventName}}', 726, 66, 'Baloo 2', '#FFFFFF', { bold: true, width: 780, maxLines: 1 }),
    T('{{eventDate}}\nfrom {{eventTime}}', 880, 60, 'Baloo 2', '#245C46', { bold: true, lineHeight: 1.1 }),
    T('{{venue}}\n{{address}}', 1040, 52, 'Baloo 2', '#245C46', { lineHeight: 1.1 }),
    T('RSVP {{rsvp}}', 1186, 46, 'Baloo 2', '#C2562A', { bold: true }),
  ],
}));

template('birthday-004', 'Golden Jubilee', 'birthday', 'milestone', 'premium', {
  featured: true, alsoIn: ['anniversary'], tags: ['black', 'gold', 'art deco', 'milestone', 'elegant'],
  description: 'Black and gold art deco with a number that takes centre stage.',
  fields: { eventName: 'Black Tie Birthday', personName: 'Robert Hayes', age: '50', eventDate: '2027-06-05', eventTime: '19:30', venue: 'The Grand Ballroom', address: '900 Georgia Street, Vancouver', rsvp: 'party@example.com', dressCode: 'Black tie' },
}, () => ({
  background: { fill: '#14130F', pattern: { id: 'deco-fans', color: '#C9A45C', scale: 0.75, opacity: 0.09 } },
  elements: [
    B('deco', 80, '#D4AF6A', 6), D('deco-fan', 750, 330, 640), D('deco-fan', 750, 1868, 340, { flipY: true }),
    caps('You are invited to celebrate', 540, 44, 'Josefin Sans', '#EBD9AE', { letterSpacing: 200 }),
    T('{{age}}', 610, 560, 'Limelight', GOLD, { lineHeight: 0.9, maxLines: 1 }),
    caps('years of', 1186, 44, 'Josefin Sans', '#EBD9AE', { letterSpacing: 300 }),
    T('{{personName}}', 1246, 120, 'Limelight', GOLD, { maxLines: 1, width: 1140 }),
    rule(1412, 360, '#D4AF6A', 4),
    caps('{{eventDate}}\n{{eventTime}}', 1440, 46, 'Josefin Sans', '#FFFFFF', { letterSpacing: 110, lineHeight: 1.4 }),
    T('{{venue}}\n{{address}}', 1586, 46, 'Josefin Sans', '#EBD9AE', { lineHeight: 1.3 }),
  ],
}));

template('birthday-005', 'Disco Fever', 'birthday', 'party', 'premium', {
  alsoIn: ['party'], tags: ['disco', 'retro', 'purple', 'music', 'adult'],
  description: 'Seventies stripes and a mirror ball for a night of dancing.',
  fields: { eventName: 'Disco Night', personName: 'Tanya', age: '30', eventDate: '2027-02-20', eventTime: '20:00', venue: 'Studio Seventy', address: '77 Granville Street, Vancouver', rsvp: '604 555 0130', dressCode: 'Flares and sparkle' },
}, () => ({
  background: { fill: '#3C1361' },
  elements: [
    D('sunburst', 750, 620, 2300, { colors: { main: '#6B2A94' }, opacity: 0.55 }),
    ...['#FF5D8F', '#FF8C42', '#FFD166'].map((c, i) => S('ellipse', -260 + i * 70, 1500 + i * 70, 2020 - i * 140, 2020 - i * 140, c)), S('ellipse', -50, 1710, 1600, 1600, '#3C1361'),
    D('disco-ball', 750, 330, 500),
    T('{{personName}} turns {{age}}', 715, 84, 'Righteous', '#FFD166', { maxLines: 1 }),
    T('{{eventName}}', 805, 260, 'Righteous', grad(90, '#FFFFFF', '#FFB3CF'), { lineHeight: 0.92, maxLines: 2, width: 1300 }),
    caps('{{eventDate}}', 1402, 50, 'Jost', '#FFFFFF', { bold: true, letterSpacing: 90, maxLines: 1 }),
    T('Doors {{eventTime}}  ·  {{dressCode}}', 1890, 50, 'Jost', '#FFD166', { bold: true, maxLines: 1, width: 1000 }),
    T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1960, 40, 'Jost', '#FFFFFF', { lineHeight: 1.15, width: 1000 }),
  ],
}));

template('birthday-006', 'First Balloon Ride', 'birthday', 'first birthday', 'free', {
  size: [2100, 1500], featured: true, tags: ['photo', 'first birthday', 'balloon', 'blue', 'landscape', 'clouds'],
  description: 'A landscape card with a round photo floating among balloons and clouds.',
  fields: { eventName: 'First Birthday', personName: 'Baby Ella', eventDate: '2027-07-10', eventTime: '12:00', ...VENUE, hostName: 'Priya and Sam', rsvp: '604 555 0188' },
}, () => ({
  background: { fill: grad(90, '#BFE3F0', '#E9F6F5', '#FFF4E4') },
  elements: [
    D('cloud', 330, 1330, 640), D('cloud', 40, 1440, 640), D('cloud', 1780, 1400, 760), D('cloud', 1240, 1470, 620), D('cloud', 1930, 110, 260, { opacity: 0.8 }), D('cloud', 980, 130, 220, { opacity: 0.7 }),
    Photo(170, 300, 720, 720, 'circle', { borderColor: '#FFFFFF', borderWidth: 22 }), D('hot-air-balloon', 860, 1020, 330, { angle: 6 }), D('balloons', 190, 960, 380, { angle: -8 }),
    T('Our little one is turning ONE', 250, 54, 'Fredoka', '#2F6F8F', { x: 1020, width: 960 }),
    T('{{personName}}', 330, 180, 'Dancing Script', '#C95B66', { x: 1010, width: 980, bold: true, maxLines: 1 }),
    T('{{eventName}}', 580, 84, 'Fredoka', '#2F6F8F', { x: 1020, width: 960, bold: true, maxLines: 1 }),
    S('wave', 1340, 706, 320, 26, '#F28482', { stroke: '#F28482', strokeWidth: 8 }),
    T('{{eventDate}}\nat {{eventTime}}', 770, 54, 'Fredoka', '#33566B', { x: 1020, width: 960, bold: true, lineHeight: 1.25 }),
    T('{{venue}}\n{{address}}', 926, 48, 'Fredoka', '#33566B', { x: 1020, width: 960, lineHeight: 1.25 }),
    T('With love, {{hostName}}\nRSVP {{rsvp}}', 1074, 44, 'Fredoka', '#C95B66', { x: 1020, width: 960, lineHeight: 1.3 }),
  ],
}));

/* Wedding ------------------------------------------------------------------------- */
const COUPLE = { brideName: 'Priya', groomName: 'Rahul' };
template('wedding-001', 'Elegant Floral Wedding', 'wedding', 'floral', 'free', {
  featured: true, tags: ['roses', 'blush', 'romantic', 'script', 'classic'],
  description: 'Blush roses in opposite corners with flowing script names.',
  fields: { ...COUPLE, hostName: 'Together with their families', eventDate: '2027-09-18', eventTime: '16:00', venue: 'Rosewood Manor', address: '32 Bridal Path, Victoria', rsvp: 'Kindly reply by 1 August' },
}, () => ({
  background: { fill: '#FFFBF8' },
  elements: [
    B('double', 85, '#D9B08C', 4), corner('rose-corner', 'tl', 760, 60), corner('rose-corner', 'br', 760, 60),
    caps('{{hostName}}', 640, 40, 'Cormorant Garamond', '#7A5A55', { bold: true, letterSpacing: 180, maxLines: 1 }),
    T('{{brideName}}', 720, 220, 'Great Vibes', '#A5485B', { lineHeight: 1, maxLines: 1 }),
    T('and', 955, 76, 'Cormorant Garamond', '#7A5A55', { italic: true }),
    T('{{groomName}}', 1040, 220, 'Great Vibes', '#A5485B', { lineHeight: 1, maxLines: 1 }),
    T('invite you to share in the joy of their wedding day', 1312, 52, 'Cormorant Garamond', '#5E4643', { italic: true, width: 1000 }),
    caps('{{eventDate}}', 1412, 50, 'Cormorant Garamond', '#A5485B', { bold: true, letterSpacing: 90, width: 1100, maxLines: 1 }),
    T('at {{eventTime}}\n{{venue}}\n{{address}}', 1492, 50, 'Cormorant Garamond', '#5E4643', { x: 180, width: 800, lineHeight: 1.22 }),
    T('{{rsvp}}', 1710, 44, 'Cormorant Garamond', '#A5485B', { italic: true, x: 180, width: 800 }),
  ],
}));

template('wedding-002', 'Eucalyptus Whisper', 'wedding', 'minimal', 'free', {
  tags: ['greenery', 'minimal', 'modern', 'white', 'botanical'],
  description: 'Quiet white space and trailing eucalyptus for a modern garden wedding.',
  fields: { ...COUPLE, brideName: 'Hannah', groomName: 'Oliver', eventDate: '2027-08-14', eventTime: '15:30', venue: 'The Glasshouse', address: '5 Fern Hill Road, Salt Spring Island', rsvp: 'hannahandoliver@example.com' },
}, () => ({
  background: { fill: '#FCFDFB' },
  elements: [
    ...[[90, 190, 330, 176], [330, 110, 300, 186], [560, 40, 270, 170], [780, 20, 250, 190], [1010, 60, 280, 176], [1230, 130, 310, 188], [1430, 230, 330, 172]].map(([x, y, w, a], i) => D(i % 2 ? 'olive' : 'eucalyptus', x, y, w, { angle: a, colors: i % 2 ? { leaf: '#7D9A80', stem: '#5E7A62' } : {}, opacity: 0.95 })),
    caps('The wedding of', 720, 42, 'Jost', '#6C8573', { letterSpacing: 320 }),
    caps('{{brideName}}', 810, 190, 'Cormorant Garamond', '#2F4037', { letterSpacing: 60, lineHeight: 1, maxLines: 1, width: 1340 }),
    T('&', 1010, 130, 'Cormorant Garamond', '#8FA895', { italic: true, lineHeight: 1 }),
    caps('{{groomName}}', 1140, 190, 'Cormorant Garamond', '#2F4037', { letterSpacing: 60, lineHeight: 1, maxLines: 1, width: 1340 }),
    rule(1420, 160, '#8FA895', 3),
    caps('{{eventDate}}', 1470, 46, 'Jost', '#2F4037', { letterSpacing: 140, maxLines: 1 }),
    T('{{eventTime}}\n{{venue}}\n{{address}}', 1560, 46, 'Jost', '#56695D', { lineHeight: 1.4 }),
    T('RSVP  {{rsvp}}', 1830, 42, 'Jost', '#6C8573'),
  ],
}));

template('wedding-003', 'Emerald Deco', 'wedding', 'art deco', 'premium', {
  featured: true, tags: ['emerald', 'gold', 'art deco', 'glamour', 'formal'],
  description: 'Gold linework over deep emerald, straight from the jazz age.',
  fields: { ...COUPLE, brideName: 'Sofia', groomName: 'James', eventDate: '2027-10-09', eventTime: '17:00', venue: 'The Palais Hotel', address: '1 Regent Square, Vancouver', rsvp: 'Reply by 10 September', dressCode: 'Black tie' },
}, () => ({
  background: { fill: glow('#0F5B4B', '#073B32') , pattern: { id: 'scales', color: '#D4AF6A', scale: 1, opacity: 0.1 } },
  elements: [
    S('rect', 170, 170, 1160, 1760, '#073B32', { opacity: 0.86 }), B('deco', 75, '#D4AF6A', 6), D('deco-fan', 750, 385, 760),
    caps('Request the pleasure of your company', 660, 38, 'Josefin Sans', '#E9D8AF', { letterSpacing: 150, width: 1100, maxLines: 1 }),
    caps('{{brideName}}', 750, 210, 'Poiret One', GOLD, { letterSpacing: 40, lineHeight: 1, maxLines: 1, width: 1120 }),
    D('divider', 750, 1026, 620, { colors: { main: '#D4AF6A' } }),
    caps('{{groomName}}', 1080, 210, 'Poiret One', GOLD, { letterSpacing: 40, lineHeight: 1, maxLines: 1, width: 1120 }),
    caps('{{eventDate}}\n{{eventTime}}', 1370, 48, 'Josefin Sans', '#FFFFFF', { letterSpacing: 110, lineHeight: 1.45 }),
    T('{{venue}}\n{{address}}', 1530, 48, 'Josefin Sans', '#E9D8AF', { lineHeight: 1.35 }),
    T('{{rsvp}}  ·  {{dressCode}}', 1712, 42, 'Josefin Sans', '#D4AF6A', { width: 1060, maxLines: 1 }),
  ],
}));

template('wedding-004', 'Royal Rajwada', 'wedding', 'indian', 'premium', {
  featured: true, alsoIn: ['reception'], tags: ['indian', 'maroon', 'gold', 'elephant', 'marigold', 'royal', 'hindi'],
  description: 'Festive elephants beneath a palace arch and a marigold toran.',
  fields: { ...COUPLE, brideName: 'Ananya', groomName: 'Vikram', hostName: 'Mr and Mrs Sharma', eventDate: '2027-11-27', eventTime: '18:30', venue: 'Rajwada Palace', address: 'Lake Road, Udaipur', rsvp: 'Sharma family, 98765 00000' },
}, () => ({
  background: { fill: '#7A1430', pattern: { id: 'jaali', color: '#E9B44C', scale: 0.8, opacity: 0.14 } },
  elements: [
    S('jharokha', 105, 180, 1290, 1850, '#FFF6E3'), B('palace', 135, '#B8862F', 5, { y: 222, height: 1776 }), D('toran', 750, 262, 1560),
    T('॥ श्री गणेशाय नमः ॥', 640, 54, 'Tiro Devanagari Hindi', '#A3222F'),
    T('{{hostName}}\nrequest the honour of your presence at the wedding of', 730, 48, 'Tiro Devanagari Hindi', '#5D2A2A', { width: 960, lineHeight: 1.25 }),
    T('{{brideName}}', 930, 190, 'Yatra One', '#A3222F', { lineHeight: 0.95, maxLines: 1, width: 1040 }),
    D('divider', 750, 1165, 560, { colors: { main: '#B8862F' } }),
    T('{{groomName}}', 1200, 190, 'Yatra One', '#A3222F', { lineHeight: 0.95, maxLines: 1, width: 1040 }),
    T('{{eventDate}}\n{{eventTime}} onwards', 1428, 52, 'Tiro Devanagari Hindi', '#5D2A2A', { lineHeight: 1.2 }),
    T('{{venue}}, {{address}}', 1566, 46, 'Tiro Devanagari Hindi', '#5D2A2A', { width: 1080, maxLines: 2 }),
    D('elephant', 370, 1810, 470), D('elephant', 1130, 1810, 470, { flipX: true }), D('lotus', 750, 1880, 250),
  ],
}));

template('wedding-005', 'Midnight Anemone', 'wedding', 'floral', 'premium', {
  tags: ['navy', 'anemone', 'moody', 'elegant', 'winter'],
  description: 'White anemones and dusty blue leaves glowing on midnight navy.',
  fields: { ...COUPLE, brideName: 'Claire', groomName: 'Daniel', eventDate: '2027-12-04', eventTime: '18:00', venue: 'Harbour House', address: '88 Waterfront Road, Vancouver', rsvp: 'Please reply by 1 November' },
}, () => ({
  background: { fill: grad(70, '#101B33', '#1D2D50') },
  elements: [
    corner('anemone-corner', 'tr', 860, 60), corner('anemone-corner', 'bl', 860, 60), B('line', 70, '#C9A45C', 4),
    T('Save an evening for', 700, 56, 'Playfair Display', '#C9D6EA', { italic: true }),
    T('{{brideName}} & {{groomName}}', 790, 230, 'Pinyon Script', '#FFFFFF', { lineHeight: 0.98, maxLines: 2, width: 1220 }),
    caps('{{eventDate}}', 1340, 48, 'Playfair Display', '#E8CF97', { letterSpacing: 90, x: 560, width: 820, align: 'right', maxLines: 2, lineHeight: 1.3 }),
    T('{{eventTime}}\n{{venue}}\n{{address}}', 1450, 48, 'Playfair Display', '#C9D6EA', { x: 640, width: 740, align: 'right', lineHeight: 1.35 }),
    T('{{rsvp}}', 1680, 42, 'Playfair Display', '#E8CF97', { x: 760, width: 620, align: 'right', italic: true }),
  ],
}));

template('wedding-006', 'Arched Portrait', 'wedding', 'photo', 'premium', {
  alsoIn: ['engagement'], tags: ['photo', 'arch', 'sage', 'modern', 'save the date'],
  description: 'Your favourite photo in a tall arch, framed by olive branches.',
  fields: { ...COUPLE, brideName: 'Meera', groomName: 'Kabir', eventDate: '2027-05-29', eventTime: '16:30', venue: 'Olive Grove Estate', address: '210 Vineyard Way, Kelowna', rsvp: 'meerakabir@example.com' },
}, () => ({
  background: { fill: '#E9EDE4' },
  elements: [
    S('arch', 310, 130, 880, 1130, '#FFFFFF'), Photo(345, 165, 810, 1060, 'arch'),
    D('olive', 300, 950, 330, { angle: -24, colors: { leaf: '#6F8463', stem: '#4E6147' } }), D('eucalyptus', 180, 1050, 280, { angle: -48 }), D('olive', 1215, 950, 330, { angle: 24, flipX: true, colors: { leaf: '#6F8463', stem: '#4E6147' } }), D('eucalyptus', 1330, 1050, 280, { angle: 48, flipX: true }),
    T('{{brideName}} & {{groomName}}', 1310, 170, 'DM Serif Display', '#36452F', { lineHeight: 1, maxLines: 1, width: 1320 }),
    caps('are getting married', 1520, 42, 'Jost', '#6F8463', { letterSpacing: 280 }),
    rule(1626, 1000, '#A9B8A0', 3),
    T('{{eventDate:weekday}}\n{{eventTime}}', 1662, 44, 'Jost', '#36452F', { x: 200, width: 330, lineHeight: 1.4 }),
    T('{{eventDate:day}}', 1634, 150, 'DM Serif Display', '#36452F', { x: 560, width: 380, lineHeight: 1 }),
    T('{{eventDate:month}}\n{{eventDate:year}}', 1662, 44, 'Jost', '#36452F', { x: 970, width: 330, lineHeight: 1.4 }),
    rule(1836, 1000, '#A9B8A0', 3),
    T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1870, 42, 'Jost', '#55684C', { lineHeight: 1.35, width: 1300 }),
  ],
}));

/* Engagement ------------------------------------------------------------------------ */
const PAIR = { partnerOne: 'Aisha', partnerTwo: 'Noah' };
template('engagement-001', 'She Said Yes', 'engagement', 'romantic', 'free', {
  featured: true, tags: ['rings', 'blush', 'hearts', 'script', 'pink'],
  description: 'Two rings, a heart drawn in one line and a soft blush glow.',
  fields: { ...PAIR, eventName: 'Engagement Party', eventDate: '2027-02-13', eventTime: '18:00', ...VENUE, rsvp: '604 555 0155' },
}, () => ({
  background: { fill: glow('#FFF7F6', '#F9D9DC') },
  elements: [
    D('hearts', 750, 260, 1500, { opacity: 0.35 }), D('hearts', 750, 1880, 1500, { opacity: 0.16, flipX: true }), S('ellipse', 230, 330, 1040, 1040, '#FFFFFF', { opacity: 0.75 }),
    D('rings', 750, 560, 460),
    T('She said yes!', 770, 190, 'Dancing Script', '#B83255', { bold: true, lineHeight: 1, maxLines: 1 }),
    caps('{{partnerOne}} & {{partnerTwo}}', 1010, 66, 'Jost', '#5A2B3A', { bold: true, letterSpacing: 140, maxLines: 1, width: 900 }),
    D('heart-line', 750, 1210, 620, { colors: { main: '#D9718C' } }),
    T('Join us for their {{eventName}}', 1420, 60, 'Jost', '#5A2B3A', { maxLines: 1 }),
    T('{{eventDate}} at {{eventTime}}', 1510, 54, 'Jost', '#B83255', { bold: true, maxLines: 1, width: 1300 }),
    T('{{venue}}\n{{address}}', 1595, 50, 'Jost', '#5A2B3A', { lineHeight: 1.3 }), T('RSVP {{rsvp}}', 1760, 46, 'Jost', '#B83255'),
  ],
}));

template('engagement-002', 'Peony Geometry', 'engagement', 'geometric', 'premium', {
  tags: ['geometric', 'peony', 'teal', 'gold', 'modern'],
  description: 'A fine gold hexagon wrapped in deep pink peonies on teal.',
  fields: { ...PAIR, partnerOne: 'Leela', partnerTwo: 'Marcus', eventName: 'Engagement Celebration', eventDate: '2027-04-24', eventTime: '19:00', venue: 'The Conservatory', address: '41 Alma Street, Vancouver', rsvp: 'leelamarcus@example.com' },
}, () => ({
  background: { fill: grad(100, '#0E4A50', '#0B3338') },
  elements: [
    D('geo-frame', 750, 960, 1260, { colors: { main: '#D9B66F' } }), corner('peony-corner', 'tl', 680, 40), corner('peony-corner', 'br', 720, 40),
    caps('{{eventName}}', 620, 40, 'Jost', '#F4D9C6', { letterSpacing: 220, width: 900, maxLines: 1 }),
    T('{{partnerOne}}', 710, 220, 'Pinyon Script', '#FFFFFF', { lineHeight: 1, maxLines: 1, width: 1000 }), T('&', 930, 100, 'Playfair Display', '#D9B66F', { italic: true }), T('{{partnerTwo}}', 1030, 220, 'Pinyon Script', '#FFFFFF', { lineHeight: 1, maxLines: 1, width: 1000 }),
    T('{{eventDate}}\n{{eventTime}}', 1300, 48, 'Jost', '#F4D9C6', { lineHeight: 1.35, width: 860 }),
    T('{{venue}}\n{{address}}', 1690, 48, 'Jost', '#FFFFFF', { x: 130, width: 700, align: 'left', lineHeight: 1.3 }), T('RSVP\n{{rsvp}}', 1836, 42, 'Jost', '#D9B66F', { x: 130, width: 700, align: 'left', lineHeight: 1.3 }),
  ],
}));

template('engagement-003', 'Champagne & Lights', 'engagement', 'evening', 'free', {
  alsoIn: ['anniversary', 'party'], tags: ['champagne', 'lights', 'navy', 'evening', 'toast'],
  description: 'String lights overhead and two glasses mid-toast.',
  fields: { ...PAIR, partnerOne: 'Emma', partnerTwo: 'Ravi', eventName: 'Raise a glass', eventDate: '2027-06-19', eventTime: '19:30', venue: 'Rooftop at The Quay', address: '12 Marina Walk, Vancouver', rsvp: '604 555 0164' },
}, () => ({
  background: { fill: grad(90, '#1A2238', '#2F3557', '#5C4B6E') },
  elements: [
    D('stars', 750, 420, 1500, { opacity: 0.6 }), D('string-lights', 750, 150, 1540, { colors: { dark: '#0F1424' } }), D('string-lights', 750, 330, 1900, { colors: { dark: '#0F1424' } , opacity: 0.7 }),
    D('champagne', 750, 800, 560), T('{{eventName}}', 1200, 190, 'Playfair Display', '#FFE9BF', { italic: true, lineHeight: 1, maxLines: 1, width: 1300 }),
    T('to {{partnerOne}} & {{partnerTwo}}, newly engaged', 1430, 58, 'Playfair Display', '#FFFFFF', { width: 1240, maxLines: 1 }), D('divider', 750, 1562, 520, { colors: { main: '#E8C67E' } }),
    caps('{{eventDate}}', 1622, 44, 'Jost', '#FFE9BF', { letterSpacing: 130, maxLines: 1 }), T('{{eventTime}}\n{{venue}}, {{address}}\nRSVP {{rsvp}}', 1700, 46, 'Jost', '#E6E3F0', { lineHeight: 1.4, width: 1300 }),
  ],
}));

template('engagement-004', 'Big Ampersand', 'engagement', 'modern', 'free', {
  size: [1500, 1500], tags: ['bold', 'typography', 'square', 'coral', 'modern'],
  description: 'A square, type-led card built around one oversized ampersand.',
  fields: { ...PAIR, partnerOne: 'Zoe', partnerTwo: 'Aman', eventName: 'We are engaged', eventDate: '2027-03-27', eventTime: '17:00', venue: 'Foundry Hall', address: '300 Railway Street', rsvp: 'zoeandaman@example.com' },
}, () => ({
  background: { fill: '#FF6B57' },
  elements: [
    S('rect', 0, 0, 750, 1500, '#FFC9BE'), S('ellipse', 290, 290, 920, 920, '#1E2A5A'), T('&', 306, 780, 'Abril Fatface', '#FFFFFF', { width: 900, lineHeight: 0.95 }),
    T('{{partnerOne}}', 84, 190, 'Abril Fatface', '#1E2A5A', { x: 90, width: 700, align: 'left', lineHeight: 1, maxLines: 1 }), T('{{partnerTwo}}', 1206, 190, 'Abril Fatface', '#FFFFFF', { x: 710, width: 700, align: 'right', lineHeight: 1, maxLines: 1 }),
    T('{{eventName}}', 120, 52, 'Jost', '#FFFFFF', { x: 860, width: 550, align: 'right', bold: true, maxLines: 1 }), T('{{eventDate:long}}\n{{eventTime}}', 190, 46, 'Jost', '#FFFFFF', { x: 860, width: 550, align: 'right', lineHeight: 1.25 }),
    T('{{venue}}\n{{address}}\n{{rsvp}}', 1240, 42, 'Jost', '#1E2A5A', { x: 90, width: 600, align: 'left', lineHeight: 1.28 }),
  ],
}));

/* Anniversary ------------------------------------------------------------------------ */
template('anniversary-001', 'Golden Laurels', 'anniversary', 'golden', 'free', {
  featured: true, tags: ['gold', 'laurel', 'classic', '50th', 'cream'],
  description: 'A classic crest of laurels around the years you are celebrating.',
  fields: { personName: 'Margaret & Thomas', years: '50', hostName: 'Their children and grandchildren', eventDate: '2027-07-03', eventTime: '13:00', venue: 'Lakeside Country Club', address: '600 Shore Drive, Kelowna', rsvp: 'Helen, 250 555 0106' },
}, () => ({
  background: { fill: '#FBF6EA' },
  elements: [
    B('notched', 80, '#BF9545', 5), ...[['tl', 0], ['tr', 1], ['bl', 2], ['br', 3]].map(([c]) => corner('flourish', c, 270, -128, { colors: { main: '#BF9545' } })),
    caps('Celebrating', 300, 46, 'Cinzel', '#7B612C', { letterSpacing: 280 }), T('{{years}}', 400, 460, 'Playfair Display', GOLD_DEEP, { bold: true, lineHeight: 0.95, maxLines: 1, width: 900 }), D('laurel', 750, 760, 1000, { colors: { leaf: '#BF9545', stem: '#94702A' } }),
    caps('years of marriage', 1020, 46, 'Cinzel', '#7B612C', { letterSpacing: 200, maxLines: 1 }), T('{{personName}}', 1120, 150, 'Great Vibes', '#5A4213', { lineHeight: 1.05, maxLines: 1, width: 1240 }),
    T('{{hostName}}\ninvite you to an afternoon in their honour', 1330, 50, 'Cormorant Garamond', '#5A4213', { italic: true, lineHeight: 1.2 }),
    caps('{{eventDate}}', 1490, 46, 'Cinzel', '#94702A', { bold: true, letterSpacing: 60, maxLines: 1 }), T('{{eventTime}}\n{{venue}}\n{{address}}', 1570, 50, 'Cormorant Garamond', '#5A4213', { lineHeight: 1.22 }), T('RSVP {{rsvp}}', 1782, 46, 'Cormorant Garamond', '#94702A', { bold: true, width: 900 }),
  ],
}));

template('anniversary-002', 'Cherry Blossom', 'anniversary', 'floral', 'free', {
  alsoIn: ['party'], tags: ['blossom', 'pink', 'spring', 'japanese', 'calm'],
  description: 'A blossom branch reaching across a pale spring sky.',
  fields: { personName: 'Yuki & Ben', years: '10', eventName: 'Ten springs together', eventDate: '2027-04-10', eventTime: '16:00', venue: 'Nitobe Garden', address: '1895 Lower Mall, Vancouver', rsvp: '604 555 0171' },
}, () => ({
  background: { fill: grad(90, '#E8F1F5', '#FDF1F1') },
  elements: [
    S('ellipse', 830, 250, 520, 520, '#F6B9B3', { opacity: 0.55 }), D('blossom-branch', 690, 470, 1480), D('blossom', 1190, 1330, 90, { angle: 20, opacity: 0.8 }), D('blossom', 1290, 1610, 64, { opacity: 0.7 }), D('blossom', 1060, 1880, 76, { angle: 40, opacity: 0.6 }),
    T('{{eventName}}', 1010, 130, 'Cormorant Garamond', '#8A3352', { x: 150, width: 1100, align: 'left', italic: true, lineHeight: 0.95, maxLines: 2 }), S('rect', 154, 1306, 130, 8, '#D7688A'),
    T('{{personName}}', 1340, 74, 'Cormorant Garamond', '#3E3140', { x: 150, width: 1000, align: 'left', bold: true, maxLines: 1 }), T('are celebrating {{years}} years, and would love you there.', 1436, 52, 'Cormorant Garamond', '#3E3140', { x: 150, width: 860, align: 'left', lineHeight: 1.15 }),
    T('{{eventDate}}, {{eventTime}}\n{{venue}}\n{{address}}', 1590, 50, 'Cormorant Garamond', '#3E3140', { x: 150, width: 1100, align: 'left', bold: true, lineHeight: 1.22 }), T('RSVP {{rsvp}}', 1812, 48, 'Cormorant Garamond', '#8A3352', { x: 150, width: 900, align: 'left' }),
  ],
}));

template('anniversary-003', 'Silver Fireworks', 'anniversary', 'silver', 'premium', {
  tags: ['silver', 'fireworks', 'plum', '25th', 'night'],
  description: 'Silver numerals and bursts of light for a twenty-fifth.',
  fields: { personName: 'Anjali & Suresh', years: '25', eventName: 'Silver Anniversary', eventDate: '2027-01-30', eventTime: '19:00', venue: 'Skyline Banquet Hall', address: '450 King Street, Surrey', rsvp: '604 555 0193' },
}, () => ({
  background: { fill: grad(90, '#1D1330', '#3A1F4D', '#5B2A55') },
  elements: [
    D('fireworks', 750, 420, 1500, { colors: { main: '#E8ECF5', dark: '#D79AC3', accent: '#B9C4E6' } }), D('stars', 750, 1500, 1500, { opacity: 0.18 }), B('corners', 90, '#C9D0E0', 5),
    T('{{years}}', 560, 640, 'Abril Fatface', SILVER, { lineHeight: 0.9, maxLines: 1 }), caps('{{eventName}}', 1236, 56, 'Jost', '#FFFFFF', { letterSpacing: 230, maxLines: 1 }), T('{{personName}}', 1330, 130, 'Dancing Script', '#F0C6E0', { bold: true, maxLines: 1, width: 1240 }),
    T('{{eventDate}}\n{{eventTime}}', 1540, 52, 'Jost', '#FFFFFF', { lineHeight: 1.3 }), T('{{venue}}\n{{address}}', 1696, 48, 'Jost', '#DCD2E6', { lineHeight: 1.3 }), T('RSVP {{rsvp}}', 1850, 44, 'Jost', '#F0C6E0', { width: 900 }),
  ],
}));

/* Baby shower --------------------------------------------------------------------------- */
template('baby-shower-001', 'Teddy Bear Picnic', 'baby-shower', 'teddy', 'free', {
  featured: true, alsoIn: ['birthday'], tags: ['teddy', 'blue', 'gingham', 'cute', 'boy'],
  description: 'A huggable teddy on soft blue gingham.',
  fields: { eventName: 'Baby Shower', parents: 'Grace & Michael', eventDate: '2027-03-06', eventTime: '14:00', ...VENUE, hostName: 'Aunt Laura', rsvp: '604 555 0121' },
}, () => ({
  background: { fill: '#F5FAFD', pattern: { id: 'gingham', color: '#BBD9EA', scale: 1, opacity: 0.75 } },
  elements: [
    S('rounded', 140, 640, 1220, 1330, '#FFFFFF', { radius: 90 }), { ...B('dashes', 180, '#8DBCD6', 5), y: 680, height: 1250 }, D('teddy', 750, 460, 600), D('bunting', 750, 90, 1520, { colors: { main: '#8DBCD6', dark: '#5F9DBF', accent: '#F3D9BE', leaf: '#C8976B' } }),
    T('We can bearly wait!', 830, 68, 'Caveat', '#9A6A43', { bold: true }), T('{{eventName}}', 910, 190, 'Baloo 2', '#3F7FA3', { bold: true, lineHeight: 0.9, maxLines: 1, width: 1100 }), T('for {{parents}}', 1130, 74, 'Baloo 2', '#9A6A43', { maxLines: 1, width: 1080 }), S('wave', 600, 1262, 300, 24, '#8DBCD6', { stroke: '#8DBCD6', strokeWidth: 7 }),
    T('{{eventDate}}\n{{eventTime}}', 1320, 58, 'Baloo 2', '#3E4C59', { bold: true, lineHeight: 1.1, width: 1080 }), T('{{venue}}\n{{address}}', 1480, 52, 'Baloo 2', '#3E4C59', { lineHeight: 1.1, width: 1080 }), T('Hosted by {{hostName}}\nRSVP {{rsvp}}', 1650, 48, 'Baloo 2', '#3F7FA3', { lineHeight: 1.12, width: 1080 }),
  ],
}));

template('baby-shower-002', 'Over the Rainbow', 'baby-shower', 'boho', 'free', {
  tags: ['rainbow', 'boho', 'neutral', 'earthy', 'gender neutral'],
  description: 'An earthy boho rainbow with soft shapes and daisies.',
  fields: { eventName: 'A little rainbow is on the way', parents: 'Sana & Imran', eventDate: '2027-05-15', eventTime: '11:30', venue: 'Sunroom Cafe', address: '18 Maple Avenue, New Westminster', rsvp: 'Zara, 604 555 0149' },
}, () => ({
  background: { fill: '#FBF3EA' },
  elements: [
    D('blobs', 750, 1050, 1500, { height: 2100, y: 0, colors: { main: '#F3D3C0', dark: '#E3C08E', accent: '#D5DDC8' } }), D('rainbow', 750, 560, 960, { colors: { main: '#C9714F', dark: '#E0A458', accent: '#8FA68A', light: '#EBC3B1' } }), D('daisy', 330, 840, 150), D('daisy', 1180, 860, 120, { angle: 20 }), D('daisy', 1065, 900, 80), D('cloud', 1130, 300, 240, { opacity: 0.9 }),
    T('{{eventName}}', 1000, 150, 'Amatic SC', '#7A4630', { bold: true, lineHeight: 0.95, maxLines: 2, width: 900 }), T('Join us for a baby shower honouring', 1330, 48, 'Poppins', '#7A5A48', { maxLines: 1 }), T('{{parents}}', 1400, 100, 'Caveat', '#C9714F', { bold: true, maxLines: 1 }),
    T('{{eventDate}}\n{{eventTime}}', 1560, 48, 'Poppins', '#5C4335', { bold: true, lineHeight: 1.3 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1700, 44, 'Poppins', '#7A5A48', { lineHeight: 1.35, width: 1000 }),
  ],
}));

template('baby-shower-003', 'Sleepy Moon', 'baby-shower', 'night', 'premium', {
  alsoIn: ['naming-ceremony'], tags: ['moon', 'stars', 'lilac', 'dreamy', 'night'],
  description: 'A dozing moon, drifting clouds and a sky full of stars.',
  fields: { eventName: 'Twinkle twinkle little star', parents: 'Olivia & Dev', eventDate: '2027-02-27', eventTime: '13:00', venue: 'The Lilac Room', address: '9 Harbour Street, Vancouver', rsvp: '604 555 0115' },
}, () => ({
  background: { fill: grad(90, '#3E3A73', '#7A6BB0', '#DDBFE0') },
  elements: [
    D('stars', 750, 460, 1500), D('moon', 750, 470, 560), D('cloud', 380, 690, 460, { colors: { main: '#F3E9FA' } }), D('cloud', 1130, 640, 380, { colors: { main: '#E6D9F2' } }),
    T('{{eventName}}', 880, 128, 'Dancing Script', '#FFFFFF', { width: 820, bold: true, lineHeight: 1.02, maxLines: 2 }), T('do you know how loved you are?', 1186, 54, 'Jost', '#FCE8B2', { italic: true }),
    S('rounded', 200, 1310, 1100, 560, '#FFFFFF', { radius: 70, opacity: 0.93 }), T('Baby shower for {{parents}}', 1370, 58, 'Jost', '#4B4484', { bold: true, width: 1000, maxLines: 1 }), T('{{eventDate}}\n{{eventTime}}', 1470, 50, 'Jost', '#5E5690', { lineHeight: 1.3, width: 1000 }), T('{{venue}}\n{{address}}', 1614, 48, 'Jost', '#5E5690', { lineHeight: 1.3, width: 1000 }), T('RSVP {{rsvp}}', 1764, 44, 'Jost', '#9A5FA8', { bold: true, width: 1000 }),
    D('cloud', 160, 2010, 640, { colors: { main: '#F3E9FA' } }), D('cloud', 1300, 2020, 700, { colors: { main: '#F3E9FA' } }), D('cloud', 760, 2070, 640, { colors: { main: '#FFFFFF' } }),
  ],
}));

/* Housewarming ------------------------------------------------------------------------------ */
template('housewarming-001', 'Home Sweet Home', 'housewarming', 'illustrated', 'free', {
  featured: true, alsoIn: ['griha-pravesh'], tags: ['house', 'cosy', 'illustrated', 'warm'],
  description: 'A cosy little house with window boxes and an open invitation.',
  fields: { eventName: 'Housewarming', family: 'The Kapoors', eventDate: '2027-03-20', eventTime: '17:00', venue: 'Our new place', address: '27 Willow Crescent, Coquitlam', rsvp: '604 555 0138', message: 'New door, same old friends. Come in!' },
}, () => ({
  background: { fill: grad(90, '#DCEBEC', '#FBF1E2') },
  elements: [
    D('cloud', 230, 170, 340), D('cloud', 1290, 150, 260, { opacity: 0.85 }), D('hills', 750, 1880, 1560, { colors: { light: '#D9E4C8', main: '#BBD0A2', dark: '#8FB37B', accent: '#6A994E' } }), D('house', 750, 1500, 1000),
    T('{{family}} have moved!', 250, 68, 'Caveat', '#B5533C', { bold: true, maxLines: 1 }), T('{{eventName}}', 340, 190, 'DM Serif Display', '#2F5D62', { lineHeight: 1, maxLines: 1, width: 1340 }), T('{{message}}', 570, 52, 'Poppins', '#47615F', { width: 1100, maxLines: 2 }),
    T('{{eventDate}}, {{eventTime}}', 700, 50, 'Poppins', '#B5533C', { bold: true, maxLines: 1, width: 1320 }), T('{{address}}\nRSVP {{rsvp}}', 780, 46, 'Poppins', '#47615F', { lineHeight: 1.35 }),
  ],
}));

template('housewarming-002', 'Vintage Key', 'housewarming', 'classic', 'free', {
  tags: ['key', 'green', 'gold', 'classic', 'elegant'],
  description: 'A gilded key on bottle green, for a front door worth showing off.',
  fields: { eventName: 'Open House', family: 'Eleanor & George', eventDate: '2027-09-04', eventTime: '18:00', venue: 'Thornbury Cottage', address: '3 Mill Lane, Langley', rsvp: 'eleanor@example.com' },
}, () => ({
  background: { fill: '#17392F', pattern: { id: 'buti', color: '#C9A45C', scale: 0.9, opacity: 0.12 } },
  elements: [
    S('arch', 200, 170, 1100, 1760, '#F8F2E4'), S('arch', 230, 200, 1040, 1700, '#F8F2E4', { stroke: '#C9A45C', strokeWidth: 5 }), D('key', 750, 560, 270, { angle: 0 }), D('olive', 520, 640, 220, { angle: -28, colors: { leaf: '#4C7A62', stem: '#2F5545' } }), D('olive', 980, 640, 220, { angle: 28, flipX: true, colors: { leaf: '#4C7A62', stem: '#2F5545' } }),
    caps('{{family}}', 940, 46, 'Cinzel', '#17392F', { letterSpacing: 120, width: 940, maxLines: 1 }), T('invite you to their', 1020, 52, 'Playfair Display', '#4B5F55', { italic: true, width: 940 }), T('{{eventName}}', 1090, 180, 'Playfair Display', '#17392F', { bold: true, lineHeight: 1, maxLines: 1, width: 960 }), D('divider', 750, 1350, 600, { colors: { main: '#B8893B' } }),
    T('{{eventDate}}\n{{eventTime}}', 1420, 50, 'Playfair Display', '#17392F', { lineHeight: 1.3, width: 940 }), T('{{venue}}\n{{address}}', 1580, 48, 'Playfair Display', '#4B5F55', { lineHeight: 1.3, width: 940 }), T('{{rsvp}}', 1744, 42, 'Playfair Display', '#B8893B', { italic: true, width: 900 }),
  ],
}));

template('housewarming-003', 'Fresh Leaves', 'housewarming', 'modern', 'premium', {
  alsoIn: ['party'], tags: ['plant', 'modern', 'colour block', 'peach', 'green'],
  description: 'Bold colour blocks and a very happy house plant.',
  fields: { eventName: 'New Nest Party', family: 'Kai + Tara', eventDate: '2027-06-12', eventTime: '16:00', venue: 'Apartment 1204', address: '55 Skyline Avenue, Burnaby', rsvp: 'Text Tara, 604 555 0126' },
}, () => ({
  background: { fill: '#F7B89C' },
  elements: [
    S('rect', 0, 1390, 1500, 710, '#1F4D45'), S('arch', 700, 420, 640, 970, '#FBE9D7'), S('ellipse', 830, 560, 240, 240, '#F2994A'), D('monstera', 1330, 330, 480, { angle: 32, colors: { leaf: '#2E6F5E', stem: '#A9D3BE' } }), D('potted-plant', 1020, 1260, 560),
    T('{{eventName}}', 150, 205, 'Abril Fatface', '#1F4D45', { x: 120, width: 700, align: 'left', lineHeight: 0.88, maxLines: 3 }), T('{{family}}\nhave the keys. You bring the good company.', 960, 50, 'Poppins', '#1F4D45', { x: 124, width: 520, align: 'left', lineHeight: 1.3 }),
    T('{{eventDate}}\n{{eventTime}}', 1650, 50, 'Poppins', '#F7B89C', { x: 124, width: 1250, align: 'left', bold: true, lineHeight: 1.3 }), T('{{venue}}, {{address}}\n{{rsvp}}', 1800, 44, 'Poppins', '#FBE9D7', { x: 124, width: 1250, align: 'left', lineHeight: 1.4 }),
  ],
}));

/* Indian ceremonies ----------------------------------------------------------------------------- */
template('griha-pravesh-001', 'Kalash Blessing', 'griha-pravesh', 'traditional', 'free', {
  featured: true, alsoIn: ['housewarming', 'religious'], tags: ['kalash', 'toran', 'traditional', 'red', 'hindi', 'puja'],
  description: 'A kalash under a marigold toran to welcome blessings home.',
  fields: { eventName: 'Griha Pravesh', family: 'The Iyer Family', eventDate: '2027-02-15', eventTime: '09:30', venue: 'Our new home', address: '12 Lotus Enclave, Pune', rsvp: '98765 00001', program: 'Puja at 9:30 AM\nLunch from 12:30 PM' },
}, () => ({
  background: { fill: '#FFF5DF', pattern: { id: 'buti', color: '#E2711D', scale: 0.8, opacity: 0.1 } },
  elements: [
    B('double', 70, '#A3222F', 7), D('toran', 750, 260, 1520), D('mandala-line', 750, 820, 760, { colors: { main: '#E2A33B' }, opacity: 0.55 }), D('kalash', 750, 790, 400),
    T('गृह प्रवेश', 1110, 150, 'Yatra One', '#A3222F', { lineHeight: 1 }), caps('{{eventName}}', 1290, 58, 'Cinzel', '#7A1430', { bold: true, letterSpacing: 200, maxLines: 1 }),
    T('{{family}} warmly invite you to bless their new home', 1384, 52, 'Tiro Devanagari Hindi', '#5D2A2A', { width: 1040, lineHeight: 1.15 }), T('{{eventDate}}', 1534, 56, 'Tiro Devanagari Hindi', '#A3222F', { maxLines: 1 }), T('{{program}}', 1614, 48, 'Tiro Devanagari Hindi', '#5D2A2A', { lineHeight: 1.15 }), T('{{address}}\n{{rsvp}}', 1744, 48, 'Tiro Devanagari Hindi', '#5D2A2A', { lineHeight: 1.15 }),
    D('diya', 240, 1850, 240), D('diya', 1260, 1850, 240),
  ],
}));

template('mundan-001', 'Saffron Mandala', 'mundan', 'traditional', 'free', {
  alsoIn: ['religious'], tags: ['mandala', 'saffron', 'traditional', 'mundan', 'child'],
  description: 'A half mandala rising like the morning sun over saffron.',
  fields: { eventName: 'Mundan Ceremony', personName: 'Aarav', parents: 'Neha & Rohit Verma', eventDate: '2027-04-14', eventTime: '08:00', venue: 'Shri Ram Mandir', address: 'Sector 9, Jaipur', rsvp: '98765 00002', message: 'Your blessings mean the world to us.' },
}, () => ({
  background: { fill: grad(90, '#F9B233', '#FCD27A', '#FFF3DA') },
  elements: [
    D('mandala', 750, 40, 1420, { colors: { main: '#D9531E', dark: '#8C2A12', accent: '#F9A620', light: '#FFF1D2' } }), D('marigold-string', 60, 560, 300, { opacity: 1 }), D('marigold-string', 1440, 560, 300, { flipX: true }),
    T('मुंडन संस्कार', 830, 150, 'Rozha One', '#8C2A12', { lineHeight: 1 }), caps('{{eventName}}', 1020, 48, 'Josefin Sans', '#8C2A12', { bold: true, letterSpacing: 220, maxLines: 1 }), T('{{personName}}', 1100, 190, 'Rozha One', '#D9531E', { lineHeight: 1, maxLines: 1 }),
    T('son of {{parents}}', 1310, 54, 'Josefin Sans', '#6B2A16', { maxLines: 1 }), rule(1420, 300, '#D9531E', 5), T('{{eventDate}}\n{{eventTime}}', 1460, 54, 'Josefin Sans', '#6B2A16', { bold: true, lineHeight: 1.35 }), T('{{venue}}\n{{address}}', 1624, 50, 'Josefin Sans', '#6B2A16', { lineHeight: 1.3 }), T('{{message}}\n{{rsvp}}', 1782, 46, 'Josefin Sans', '#8C2A12', { lineHeight: 1.35 }),
  ],
}));

template('naming-ceremony-001', 'Lotus Cradle', 'naming-ceremony', 'traditional', 'premium', {
  featured: true, alsoIn: ['baby-shower'], tags: ['cradle', 'lotus', 'pink', 'naamkaran', 'baby'],
  description: 'A garlanded cradle and jasmine strings for the naamkaran.',
  fields: { eventName: 'Naming Ceremony', babyName: 'Our little girl', parents: 'Kavya & Arun Nair', eventDate: '2027-01-24', eventTime: '10:30', venue: 'Saraswati Hall', address: '7 Temple Street, Kochi', rsvp: '98765 00003' },
}, () => ({
  background: { fill: grad(90, '#FCE4EA', '#FFF9F1') },
  elements: [
    D('jasmine', 750, 130, 1560), D('jasmine', 750, 60, 1900, { opacity: 0.75 }), S('ellipse', 400, 330, 700, 700, '#FFFFFF', { opacity: 0.8 }), D('cradle', 750, 690, 640),
    T('नामकरण', 1040, 150, 'Baloo 2', '#B83B6B', { bold: true, lineHeight: 0.9 }), caps('{{eventName}}', 1200, 50, 'Jost', '#4C8C6B', { letterSpacing: 240, maxLines: 1 }), T('{{babyName}}', 1280, 130, 'Dancing Script', '#B83B6B', { bold: true, maxLines: 1 }),
    T('{{parents}} invite you to be there as we choose her name', 1450, 50, 'Jost', '#5C3E4B', { width: 1000, lineHeight: 1.2 }), T('{{eventDate}}\n{{eventTime}}', 1590, 52, 'Jost', '#B83B6B', { bold: true, lineHeight: 1.25 }), T('{{venue}}\n{{address}}', 1730, 46, 'Jost', '#5C3E4B', { lineHeight: 1.3, width: 760 }), D('lotus', 180, 1950, 430), D('lotus', 1320, 1950, 430, { flipX: true }), D('lotus', 750, 2010, 330),
  ],
}));

template('mehndi-001', 'Henna Garden', 'mehndi', 'henna', 'free', {
  featured: true, alsoIn: ['wedding'], tags: ['henna', 'green', 'paisley', 'mustard', 'bride'],
  description: 'An intricate henna hand surrounded by paisleys.',
  fields: { eventName: 'Mehndi', brideName: 'Simran', eventDate: '2027-10-21', eventTime: '16:00', venue: 'The Courtyard', address: '88 Garden Estate, Chandigarh', rsvp: '98765 00004', dressCode: 'Shades of green' },
}, () => ({
  background: { fill: '#1E5B3E', pattern: { id: 'jaali', color: '#E9B44C', scale: 0.7, opacity: 0.12 } },
  elements: [
    S('jharokha', 170, 130, 1160, 1840, '#F6E7BE'), S('jharokha', 205, 185, 1090, 1750, '#F6E7BE', { stroke: '#C0762B', strokeWidth: 6 }),
    D('paisley', 130, 280, 300, { angle: -20, colors: { main: '#C0762B', dark: '#7A3E14', accent: '#E9B44C' } }), D('paisley', 1370, 280, 300, { angle: 20, flipX: true, colors: { main: '#C0762B', dark: '#7A3E14', accent: '#E9B44C' } }), D('henna-hand', 750, 770, 500),
    T('{{eventName}}', 1140, 260, 'Yatra One', '#1E5B3E', { lineHeight: 0.95, maxLines: 1, width: 1000 }), T('Colour, music and henna for {{brideName}}', 1412, 48, 'Poppins', '#7A3E14', { width: 980, maxLines: 1 }), T('{{eventDate}}\n{{eventTime}}', 1490, 50, 'Poppins', '#1E5B3E', { bold: true, lineHeight: 1.3, width: 940 }), T('{{venue}}\n{{address}}', 1640, 46, 'Poppins', '#54422A', { lineHeight: 1.3, width: 940 }), T('{{dressCode}}  ·  {{rsvp}}', 1790, 42, 'Poppins', '#7A3E14', { width: 960, maxLines: 1 }),
  ],
}));

template('sangeet-001', 'Dhol Beats', 'sangeet', 'musical', 'premium', {
  featured: true, alsoIn: ['wedding', 'party'], tags: ['dhol', 'music', 'magenta', 'dance', 'night'],
  description: 'A dhol, bright bunting and a magenta sky ready for dancing.',
  fields: { eventName: 'Sangeet Night', brideName: 'Riya', groomName: 'Karan', eventDate: '2027-11-12', eventTime: '19:00', venue: 'Sapphire Lawns', address: 'Ring Road, New Delhi', rsvp: '98765 00005' },
}, () => ({
  background: { fill: grad(80, '#5E0F4F', '#B0186B', '#F0563F') },
  elements: [
    D('sunburst', 750, 1340, 2600, { colors: { main: '#FFFFFF' }, opacity: 0.07 }), D('string-lights', 750, 150, 1540, { colors: { dark: '#3A0830' } }), D('bunting', 750, 330, 1700, { colors: { main: '#F9A620', dark: '#0E9AA7', accent: '#FFE08A', leaf: '#F25F8B', stem: '#3A0830' } }), D('confetti', 750, 1000, 1500, { opacity: 0.3 }),
    T('{{eventName}}', 590, 300, 'Rozha One', '#FFE9A8', { lineHeight: 0.86, maxLines: 2 }), T('Dance the night away with {{brideName}} & {{groomName}}', 1224, 54, 'Poppins', '#FFFFFF', { width: 1160, maxLines: 2 }), D('dhol', 750, 1500, 560, { angle: -10 }), D('marigold', 330, 1610, 170), D('marigold', 1180, 1600, 200), D('marigold', 1300, 1470, 110),
    T('{{eventDate}}, {{eventTime}}', 1770, 50, 'Poppins', '#FFE9A8', { bold: true, width: 1340, maxLines: 1 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1850, 44, 'Poppins', '#FFFFFF', { lineHeight: 1.35 }),
  ],
}));

template('haldi-001', 'Marigold Morning', 'haldi', 'floral', 'free', {
  featured: true, alsoIn: ['wedding'], tags: ['haldi', 'yellow', 'marigold', 'sunny', 'turmeric'],
  description: 'Marigold strings and a bowl of haldi in pure sunshine yellow.',
  fields: { eventName: 'Haldi', brideName: 'Pooja', groomName: 'Nikhil', eventDate: '2027-11-26', eventTime: '10:00', venue: 'Sunrise Terrace', address: 'Banjara Hills, Hyderabad', rsvp: '98765 00006', dressCode: 'Wear yellow' },
}, () => ({
  background: { fill: glow('#FFF6CF', '#FFD84D') },
  elements: [
    D('marigold-string', 170, 660, 400), D('marigold-string', 1330, 660, 400, { flipX: true }),
    T('हल्दी', 300, 330, 'Baloo 2', '#D9731A', { bold: true, lineHeight: 0.85, width: 800 }), T('{{eventName}} ceremony', 640, 84, 'Dancing Script', '#8A4A0B', { bold: true, width: 800, maxLines: 1 }), T('{{brideName}}\n&\n{{groomName}}', 800, 110, 'Baloo 2', '#8A4A0B', { bold: true, width: 760, lineHeight: 0.92, maxLines: 3 }),
    D('haldi-bowl', 750, 1450, 660), D('marigold', 380, 1610, 190), D('marigold', 1130, 1620, 170), D('marigold', 1260, 1540, 110), D('marigold', 260, 1540, 110),
    T('{{eventDate}}, {{eventTime}}', 1740, 54, 'Baloo 2', '#A8480E', { bold: true, width: 1340, maxLines: 1 }), T('{{venue}}, {{address}}\n{{dressCode}}  ·  {{rsvp}}', 1820, 48, 'Baloo 2', '#6E3B0A', { lineHeight: 1.12, width: 1300 }),
  ],
}));

template('reception-001', 'Peacock Reception', 'reception', 'royal', 'premium', {
  featured: true, alsoIn: ['wedding'], tags: ['peacock', 'teal', 'gold', 'royal', 'reception'],
  description: 'Peacock feathers and gold filigree on a deep teal night.',
  fields: { eventName: 'Wedding Reception', brideName: 'Diya', groomName: 'Aditya', hostName: 'The Mehta and Rao families', eventDate: '2027-12-11', eventTime: '19:30', venue: 'The Peacock Ballroom', address: 'Marine Drive, Mumbai', rsvp: '98765 00007' },
}, () => ({
  background: { fill: glow('#0B5563', '#062A38') },
  elements: [
    D('mandala-line', 750, 1000, 1500, { colors: { main: '#D4AF6A' }, opacity: 0.16 }), ...[[-38, 230, 250], [-16, 420, 190], [16, 1080, 190], [38, 1270, 250]].map(([a, x, y]) => D('peacock-feather', x, y + 80, 270, { angle: a })), D('peacock-feather', 750, 260, 290),
    B('notched', 75, '#D4AF6A', 5), T('{{hostName}} invite you to the', 730, 48, 'Cormorant Garamond', '#E9D8AF', { italic: true, maxLines: 1 }), caps('{{eventName}}', 810, 74, 'Cinzel', '#FFFFFF', { letterSpacing: 80, maxLines: 1, width: 1260 }), T('of', 916, 56, 'Cormorant Garamond', '#E9D8AF', { italic: true }),
    T('{{brideName}} & {{groomName}}', 990, 230, 'Great Vibes', GOLD, { lineHeight: 1.05, maxLines: 1, width: 1240 }), D('divider', 750, 1330, 700, { colors: { main: '#D4AF6A' } }), caps('{{eventDate}}', 1410, 50, 'Cinzel', '#E9D8AF', { letterSpacing: 50, maxLines: 1 }), T('{{eventTime}}\n{{venue}}\n{{address}}', 1500, 54, 'Cormorant Garamond', '#FFFFFF', { lineHeight: 1.22 }), T('RSVP {{rsvp}}', 1734, 48, 'Cormorant Garamond', '#D4AF6A'),
  ],
}));

/* Other occasions ----------------------------------------------------------------------------------- */
template('graduation-001', 'Hats Off', 'graduation', 'classic', 'free', {
  featured: true, tags: ['graduation', 'cap', 'navy', 'gold', 'school'],
  description: 'A tossed cap and gold confetti for the class of the year.',
  fields: { eventName: 'Graduation Party', personName: 'Jasmine Lee', degree: 'Bachelor of Science, UBC', eventDate: '2027-05-30', eventTime: '15:00', ...VENUE, rsvp: '604 555 0182' },
}, () => ({
  background: { fill: '#F7F4EC' },
  elements: [
    S('rect', 0, 0, 1500, 900, '#1F2A44'), D('confetti', 750, 450, 1500, { colors: { main: '#D4AF6A', dark: '#F3DC9B', accent: '#FFFFFF', leaf: '#8FA3CC' }, opacity: 0.9 }), D('graduation-cap', 750, 520, 780, { angle: -8, colors: { main: '#34436B', dark: '#111A30' } }),
    T('Class of {{eventDate:year}}', 1000, 72, 'DM Serif Display', '#A87A2C', { italic: true }), T('{{personName}}', 1090, 190, 'DM Serif Display', '#1F2A44', { lineHeight: 1, maxLines: 1, width: 1300 }), T('{{degree}}', 1310, 52, 'Jost', '#5B647A', { maxLines: 1 }), rule(1430, 220, '#D4AF6A', 6),
    T('{{eventName}}\n{{eventDate}}, {{eventTime}}', 1480, 54, 'Jost', '#1F2A44', { bold: true, lineHeight: 1.35 }), T('{{venue}}\n{{address}}', 1650, 48, 'Jost', '#5B647A', { lineHeight: 1.3 }), T('RSVP {{rsvp}}', 1810, 46, 'Jost', '#A87A2C', { bold: true }),
  ],
}));

template('retirement-001', 'Smooth Sailing', 'retirement', 'illustrated', 'free', {
  featured: true, tags: ['sailing', 'sea', 'sunset', 'retirement', 'calm'],
  description: 'A sailboat heading into a well-earned sunset.',
  fields: { eventName: 'Smooth sailing', personName: 'David Chen', message: 'After 32 years at the helm, it is time for calmer waters.', eventDate: '2027-06-25', eventTime: '17:30', venue: 'Harbour Yacht Club', address: '1 Pier Road, West Vancouver', rsvp: 'Linda, 604 555 0107' },
}, () => ({
  background: { fill: grad(90, '#FCE7D2', '#F9C9A3') },
  elements: [
    D('sailboat', 750, 1480, 1560), S('rect', 0, 1880, 1500, 240, '#184A63'), T('{{eventName}}', 190, 230, 'Playfair Display', '#184A63', { bold: true, lineHeight: 0.95, maxLines: 1, width: 1340 }), T('Happy retirement, {{personName}}', 470, 66, 'Playfair Display', '#C2562A', { italic: true, maxLines: 1 }), T('{{message}}', 590, 52, 'Jost', '#3D5666', { width: 1000, lineHeight: 1.25, maxLines: 3 }),
    caps('{{eventDate}}', 760, 46, 'Jost', '#184A63', { bold: true, letterSpacing: 100, maxLines: 1 }), T('{{eventTime}}  ·  {{venue}}', 836, 50, 'Jost', '#3D5666', { maxLines: 1, width: 1260 }), T('{{address}}\nRSVP {{rsvp}}', 1892, 46, 'Jost', '#FFFFFF', { lineHeight: 1.35 }),
  ],
}));

template('corporate-001', 'Skyline Summit', 'corporate', 'business', 'free', {
  featured: true, tags: ['business', 'conference', 'city', 'navy', 'professional'],
  description: 'A night skyline for launches, summits and annual dinners.',
  fields: { company: 'Northwind Partners', eventName: 'Annual Leadership Summit', speaker: 'Keynote by Dr Elena Park', eventDate: '2027-09-23', eventTime: '09:00', venue: 'Convention Centre West', address: '1055 Canada Place, Vancouver', rsvp: 'events@example.com' },
}, () => ({
  background: { fill: grad(90, '#0E2036', '#1E4468', '#E98A5B') },
  elements: [
    D('stars', 750, 420, 1500, { opacity: 0.35 }), D('skyline', 750, 1800, 1560, { colors: { main: '#1B3A58', dark: '#0B1B2E' } }), S('rect', 150, 200, 16, 150, '#F4C95D'),
    T('{{company}}\ninvites you to the', 200, 54, 'Jost', '#FFFFFF', { x: 200, width: 1100, align: 'left', lineHeight: 1.3 }), T('{{eventName}}', 440, 200, 'Bebas Neue', '#FFFFFF', { x: 146, width: 1240, align: 'left', lineHeight: 0.9, maxLines: 3 }), T('{{speaker}}', 1080, 60, 'Jost', '#F4C95D', { x: 150, width: 1200, align: 'left', bold: true, maxLines: 1 }),
    T('{{eventDate:weekday}}\n{{eventDate:long}}\n{{eventTime}}', 1184, 50, 'Jost', '#FFFFFF', { x: 150, width: 620, align: 'left', lineHeight: 1.3 }), T('{{venue}}\n{{address}}', 1184, 50, 'Jost', '#FFFFFF', { x: 790, width: 600, align: 'left', lineHeight: 1.3 }), T('Register: {{rsvp}}', 1420, 46, 'Jost', '#FFFFFF', { x: 150, width: 1200, align: 'left', bold: true }),
  ],
}));

template('corporate-002', 'Clear Waters', 'corporate', 'business', 'premium', {
  size: [2100, 1500], tags: ['business', 'launch', 'waves', 'teal', 'landscape', 'modern'],
  description: 'A bright landscape card with flowing waves for a product launch.',
  fields: { company: 'Tidal Studio', eventName: 'Product Launch', message: 'An evening of demos, drinks and good questions.', eventDate: '2027-03-18', eventTime: '18:30', venue: 'Pier 32 Gallery', address: '32 Water Street, Vancouver', rsvp: 'hello@example.com' },
}, () => ({
  background: { fill: '#F4FBF9' },
  elements: [
    D('waves', 1050, 1330, 2260), T('{{company}}', 140, 60, 'Poppins', '#22577A', { x: 150, width: 1000, align: 'left', bold: true, maxLines: 1 }), T('{{eventName}}', 300, 270, 'Poppins', '#22577A', { x: 140, width: 1300, align: 'left', bold: true, lineHeight: 0.86, maxLines: 2 }), T('{{message}}', 850, 56, 'Poppins', '#3D6B80', { x: 150, width: 900, align: 'left', lineHeight: 1.25, maxLines: 2 }),
    S('rect', 1480, 160, 8, 640, '#38A3A5'), T('{{eventDate:day}}', 130, 260, 'Poppins', '#38A3A5', { x: 1540, width: 460, align: 'left', bold: true, lineHeight: 0.9 }), T('{{eventDate:month}}\n{{eventDate:year}}, {{eventTime}}', 420, 54, 'Poppins', '#22577A', { x: 1546, width: 470, align: 'left', bold: true, lineHeight: 1.25 }), T('{{venue}}\n{{address}}', 600, 44, 'Poppins', '#3D6B80', { x: 1546, width: 430, align: 'left', lineHeight: 1.25 }),
    T('RSVP {{rsvp}}', 1370, 50, 'Poppins', '#10394F', { x: 150, width: 1200, align: 'left', bold: true }),
  ],
}));

template('festival-001', 'Festival of Lights', 'festival', 'diwali', 'free', {
  featured: true, alsoIn: ['religious'], tags: ['diwali', 'diya', 'rangoli', 'purple', 'lights', 'hindi'],
  description: 'Glowing diyas around a rangoli for a Diwali evening.',
  fields: { eventName: 'Diwali Celebration', hostName: 'The Patel Family', eventDate: '2027-10-29', eventTime: '18:00', venue: 'Patel Residence', address: '45 Lantern Court, Surrey', rsvp: '604 555 0190', message: 'Lights, sweets and good company.' },
}, () => ({
  background: { fill: glow('#6B1E5E', '#2A0B38') },
  elements: [
    D('stars', 750, 400, 1500, { opacity: 0.45 }), D('mandala', 750, 1950, 1300, { colors: { main: '#E23E6D', dark: '#7B1E57', accent: '#F9A620', light: '#FFE9A8' } }), D('toran', 750, 230, 1540),
    T('शुभ दीपावली', 600, 170, 'Rozha One', GOLD, { lineHeight: 1 }), T('{{eventName}}', 800, 84, 'Cinzel', '#FFE9A8', { bold: true, maxLines: 1, width: 1300 }), T('{{hostName}} invite you\n{{message}}', 920, 50, 'Poppins', '#F6DDF0', { lineHeight: 1.35 }), T('{{eventDate}}, {{eventTime}}\n{{address}}', 1080, 48, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 1.35, width: 1320 }), T('RSVP {{rsvp}}', 1230, 42, 'Poppins', '#F9C76B'),
    D('diya', 170, 1500, 250), D('diya', 1330, 1500, 250), D('diya', 750, 1640, 330), D('diya', 445, 1580, 280), D('diya', 1055, 1580, 280),
  ],
}));

template('festival-002', 'Crescent & Lanterns', 'festival', 'eid', 'free', {
  tags: ['eid', 'lantern', 'moon', 'teal', 'gold', 'ramadan'],
  description: 'Golden lanterns and a crescent moon for an Eid gathering.',
  fields: { eventName: 'Eid Mubarak', hostName: 'The Rahman Family', message: 'Please join us for an Eid lunch', eventDate: '2027-03-10', eventTime: '13:00', venue: 'Rahman Residence', address: '19 Palm Grove, Richmond', rsvp: '604 555 0159' },
}, () => ({
  background: { fill: grad(90, '#0D3B4C', '#14606B'), pattern: { id: 'jaali', color: '#F5E1A4', scale: 0.9, opacity: 0.07 } },
  elements: [
    D('stars', 750, 500, 1500, { opacity: 0.4 }), D('crescent', 750, 570, 560), D('lantern', 210, 400, 330), D('lantern', 1290, 400, 330), D('lantern', 440, 200, 210), D('lantern', 1075, 170, 210),
    T('{{eventName}}', 960, 230, 'Great Vibes', GOLD, { maxLines: 1, lineHeight: 1.05, width: 1340 }), T('{{message}}\nwith {{hostName}}', 1250, 54, 'Cormorant Garamond', '#FFFFFF', { bold: true, lineHeight: 1.2 }), D('divider', 750, 1450, 620, { colors: { main: '#D4A72C' } }),
    T('{{eventDate}}\n{{eventTime}}', 1510, 56, 'Cormorant Garamond', '#F5E1A4', { bold: true, lineHeight: 1.2 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1660, 50, 'Cormorant Garamond', '#FFFFFF', { bold: true, lineHeight: 1.2 }), B('rounded', 65, '#D4A72C', 5),
  ],
}));

template('festival-003', 'Pine & Baubles', 'festival', 'christmas', 'premium', {
  alsoIn: ['christmas', 'party'], tags: ['christmas', 'pine', 'red', 'winter', 'holiday'],
  description: 'A full pine garland with baubles over warm cream.',
  fields: { eventName: 'Christmas Dinner', hostName: 'Sarah & Tom', message: 'Come for the roast, stay for the carols.', eventDate: '2027-12-18', eventTime: '18:30', venue: 'Our place', address: '8 Cedar Close, North Vancouver', rsvp: '604 555 0112' },
}, () => ({
  background: { fill: '#FBF5E9', pattern: { id: 'stars-tile', color: '#D9B45B', scale: 1.1, opacity: 0.35 } },
  elements: [
    D('pine-garland', 750, 220, 1600), T('Merry & bright', 640, 90, 'Caveat', '#2F6B4E', { bold: true }), T('{{eventName}}', 750, 250, 'Playfair Display', '#A81E33', { bold: true, lineHeight: 0.92, maxLines: 2, width: 1300 }), T('{{message}}', 1310, 56, 'Playfair Display', '#3B4A41', { italic: true, maxLines: 2 }), D('berries', 550, 1500, 120, { angle: 90 }), D('berries', 950, 1500, 120, { angle: -90 }), S('star', 715, 1465, 70, 70, '#D9A93F'),
    T('{{eventDate}}\n{{eventTime}}', 1590, 54, 'Playfair Display', '#A81E33', { bold: true, lineHeight: 1.25 }), T('{{address}}\nRSVP to {{hostName}}, {{rsvp}}', 1750, 48, 'Playfair Display', '#3B4A41', { lineHeight: 1.3 }), B('line', 60, '#2F6B4E', 7),
  ],
}));

template('religious-001', 'Satyanarayan Puja', 'religious', 'puja', 'premium', {
  featured: true, alsoIn: ['griha-pravesh'], tags: ['puja', 'diya', 'saffron', 'katha', 'hindi', 'traditional'],
  description: 'Fine gold linework and a single flame for a puja at home.',
  fields: { eventName: 'Satyanarayan Puja', hostName: 'The Deshmukh Family', eventDate: '2027-02-20', eventTime: '10:00', program: 'Katha 10:00 AM, Aarti 12:00 PM\nPrasad and lunch to follow', venue: 'Deshmukh Niwas', address: '21 Shivaji Path, Nashik', rsvp: '98765 00008' },
}, () => ({
  background: { fill: '#FFF9EC' },
  elements: [
    D('mandala-line', 0, 0, 900, { colors: { main: '#E2933B' }, opacity: 0.6 }), D('mandala-line', 1500, 0, 900, { colors: { main: '#E2933B' }, opacity: 0.6 }), D('mandala-line', 0, 2100, 900, { colors: { main: '#E2933B' }, opacity: 0.6 }), D('mandala-line', 1500, 2100, 900, { colors: { main: '#E2933B' }, opacity: 0.6 }), B('scallop', 70, '#C2562A', 5),
    T('ॐ', 230, 230, 'Tiro Devanagari Hindi', '#C2562A', { lineHeight: 1, width: 500 }), D('diya', 750, 690, 380), T('श्री सत्यनारायण पूजा', 910, 110, 'Rozha One', '#9C2F17', { lineHeight: 1.05, maxLines: 1 }), T('{{eventName}}', 1060, 74, 'Tiro Devanagari Hindi', '#C2562A', { italic: true, maxLines: 1 }),
    T('{{hostName}} request your gracious presence', 1190, 52, 'Tiro Devanagari Hindi', '#5D3A22', { width: 900 }), T('{{eventDate}}', 1350, 56, 'Tiro Devanagari Hindi', '#9C2F17', { maxLines: 1 }), T('{{program}}', 1440, 48, 'Tiro Devanagari Hindi', '#5D3A22', { lineHeight: 1.2, width: 1000 }), T('{{venue}}\n{{address}}\n{{rsvp}}', 1590, 48, 'Tiro Devanagari Hindi', '#5D3A22', { lineHeight: 1.2, width: 800 }),
  ],
}));

template('religious-002', 'Olive Wreath', 'religious', 'christening', 'free', {
  tags: ['baptism', 'christening', 'communion', 'wreath', 'white', 'peaceful'],
  description: 'A calm wreath of leaves for a baptism or first communion.',
  fields: { eventName: 'Baptism', personName: 'Lucas James', parents: 'Marie & Paul Dubois', eventDate: '2027-05-09', eventTime: '11:00', venue: 'St Andrew’s Church', address: '1010 Hill Street, Vancouver', rsvp: '604 555 0141', message: 'Lunch in the garden afterwards.' },
}, () => ({
  background: { fill: '#FDFDFA' },
  elements: [
    D('leaf-wreath', 750, 770, 1240), caps('The {{eventName}} of', 560, 46, 'Cinzel', '#667F68', { letterSpacing: 140, width: 760, maxLines: 1 }), T('{{personName}}', 640, 170, 'Pinyon Script', '#3E5241', { width: 800, lineHeight: 0.95, maxLines: 2 }), T('{{eventDate:dots}}', 1050, 50, 'Cormorant Garamond', '#B08A3E', { bold: true, width: 700 }),
    T('{{parents}} invite you to celebrate this day with them', 1440, 54, 'Cormorant Garamond', '#4C5B4E', { italic: true, width: 1000, lineHeight: 1.15 }), T('{{eventDate}}\n{{eventTime}}', 1600, 54, 'Cormorant Garamond', '#3E5241', { bold: true, lineHeight: 1.2 }), T('{{venue}}\n{{address}}', 1740, 50, 'Cormorant Garamond', '#4C5B4E', { lineHeight: 1.2 }), T('{{message}}  RSVP {{rsvp}}', 1886, 44, 'Cormorant Garamond', '#667F68', { bold: true, maxLines: 1 }),
  ],
}));

template('party-001', 'Tropical Pool Day', 'party', 'summer', 'free', {
  featured: true, alsoIn: ['birthday'], tags: ['tropical', 'summer', 'pool', 'hibiscus', 'palm'],
  description: 'Hibiscus and palm fronds framing a sunny pool party.',
  fields: { eventName: 'Pool Party', hostName: 'Maya & Jordan', message: 'Bring a towel and your loudest shirt.', eventDate: '2027-07-24', eventTime: '14:00', venue: 'The Lagoon', address: '60 Seaside Drive, White Rock', rsvp: '604 555 0128' },
}, () => ({
  background: { fill: grad(90, '#FFE8B8', '#FFC2A6', '#FF9A9A') },
  elements: [
    S('ellipse', 350, 430, 800, 800, '#FFF3C9', { opacity: 0.75 }), corner('tropical-corner', 'tl', 820, 50), corner('tropical-corner', 'br', 860, 50), D('palm', 1330, 210, 620, { angle: 190, colors: { leaf: '#2E8B6B' } }),
    T('{{eventName}}', 560, 300, 'Righteous', '#0F5C4A', { lineHeight: 0.9, maxLines: 2, width: 1200 }), T('{{message}}', 1226, 50, 'Poppins', '#8E2F3F', { width: 1200, maxLines: 1 }),
    T('{{eventDate}}\n{{eventTime}}', 1370, 52, 'Poppins', '#0F5C4A', { x: 130, width: 900, align: 'left', bold: true, lineHeight: 1.3 }), T('{{venue}}\n{{address}}', 1540, 48, 'Poppins', '#4B2A34', { x: 130, width: 720, align: 'left', lineHeight: 1.3 }), T('RSVP to {{hostName}}\n{{rsvp}}', 1700, 46, 'Poppins', '#8E2F3F', { x: 130, width: 640, align: 'left', bold: true, lineHeight: 1.3 }),
  ],
}));

template('party-002', 'Wildflower Supper', 'party', 'garden', 'free', {
  alsoIn: ['birthday', 'retirement', 'housewarming'], tags: ['wildflower', 'garden', 'dinner', 'spring', 'meadow'],
  description: 'A meadow in full bloom under a big quiet sky.',
  fields: { eventName: 'Garden Supper', hostName: 'Beth & Arjun', message: 'Long table, slow food, good friends.', eventDate: '2027-06-26', eventTime: '18:00', venue: 'The back garden', address: '14 Orchard Lane, Vancouver', rsvp: '604 555 0174' },
}, () => ({
  background: { fill: grad(90, '#FFFDF6', '#F3F6E4') },
  elements: [
    D('meadow', 750, 1770, 1560), T('{{hostName}} invite you to a', 260, 54, 'Josefin Sans', '#5C8D59', { maxLines: 1 }), T('{{eventName}}', 350, 270, 'Amatic SC', '#2F4A38', { bold: true, lineHeight: 0.95, maxLines: 2, width: 1300 }), T('{{message}}', 700, 66, 'Caveat', '#A83A1D', { bold: true, maxLines: 1 }), S('wave', 610, 830, 280, 24, '#F7C548', { stroke: '#F7C548', strokeWidth: 7 }),
    T('{{eventDate}}\n{{eventTime}}', 910, 54, 'Josefin Sans', '#2F4A38', { bold: true, lineHeight: 1.35 }), T('{{venue}}\n{{address}}', 1080, 50, 'Josefin Sans', '#4D6655', { lineHeight: 1.35 }), T('RSVP {{rsvp}}', 1250, 46, 'Josefin Sans', '#A83A1D', { bold: true }),
  ],
}));

/* A second look for the ceremonies ------------------------------------------------------------------ */
template('haldi-002', 'Turmeric Terrace', 'haldi', 'modern', 'premium', {
  alsoIn: ['wedding'], tags: ['haldi', 'yellow', 'modern', 'lotus', 'white'],
  description: 'Clean type, a yellow palace arch and one perfect lotus.',
  fields: { eventName: 'Haldi', brideName: 'Ishita', groomName: 'Dev', hostName: 'The Bose Family', eventDate: '2027-02-18', eventTime: '09:30', venue: 'Bose Residence', address: 'Salt Lake, Kolkata', rsvp: '98765 00009' },
}, () => ({
  background: { fill: '#FFFAEB' },
  elements: [
    S('jharokha', 210, 120, 1080, 1230, '#F7B500'), S('jharokha', 255, 190, 990, 1130, '#FFC933'), D('mandala-line', 750, 720, 860, { colors: { main: '#FFFFFF' }, opacity: 0.6 }), D('lotus', 750, 1210, 640, { colors: { main: '#F48FB1', dark: '#C2185B', accent: '#FFE1EA', leaf: '#3F8F5F' } }), D('marigold', 210, 1330, 180), D('marigold', 1290, 1330, 180), D('marigold', 90, 1240, 110), D('marigold', 1410, 1240, 110),
    T('{{eventName}}', 500, 300, 'Rozha One', '#A33B00', { lineHeight: 1, maxLines: 1, width: 900 }), caps('{{brideName}} & {{groomName}}', 850, 54, 'Josefin Sans', '#7A4A00', { bold: true, letterSpacing: 140, width: 860, maxLines: 1 }),
    T('{{hostName}} invite you to a morning of turmeric, songs and sunshine', 1470, 54, 'Josefin Sans', '#5E4210', { width: 1080, lineHeight: 1.25 }), T('{{eventDate}}, {{eventTime}}', 1640, 54, 'Josefin Sans', '#C2185B', { bold: true, maxLines: 1, width: 1300 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1730, 48, 'Josefin Sans', '#5E4210', { lineHeight: 1.35 }),
  ],
}));

template('mehndi-002', 'Paisley Night', 'mehndi', 'evening', 'premium', {
  alsoIn: ['sangeet'], tags: ['mehndi', 'paisley', 'purple', 'lanterns', 'evening'],
  description: 'Jewel-toned paisleys and glowing lanterns for an evening of henna.',
  fields: { eventName: 'Mehndi Night', brideName: 'Zara', eventDate: '2027-08-20', eventTime: '18:30', venue: 'Noor Gardens', address: '4 Lake View, Lucknow', rsvp: '98765 00010', dressCode: 'Jewel tones' },
}, () => ({
  background: { fill: glow('#5B2A86', '#2A1045'), pattern: { id: 'buti', color: '#F2A93B', scale: 0.9, opacity: 0.12 } },
  elements: [
    D('lantern', 260, 330, 270, { colors: { main: '#F2A93B', dark: '#B0701A' } }), D('lantern', 750, 210, 230, { colors: { main: '#F2A93B', dark: '#B0701A' } }), D('lantern', 1240, 330, 270, { colors: { main: '#F2A93B', dark: '#B0701A' } }),
    T('{{eventName}}', 630, 270, 'Yatra One', '#FFE3A8', { lineHeight: 0.92, maxLines: 2, width: 1200 }), T('for our bride, {{brideName}}', 1250, 76, 'Dancing Script', '#F7A8C4', { bold: true, maxLines: 1 }), D('divider', 750, 1400, 560, { colors: { main: '#F2A93B' } }),
    T('{{eventDate}}\n{{eventTime}}', 1460, 54, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 1.3 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1620, 46, 'Poppins', '#E9D8F5', { lineHeight: 1.35, width: 800 }),
    D('paisley', 180, 1810, 420, { angle: -12, colors: { main: '#C2387A', dark: '#7B1E57', accent: '#F2A93B' } }), D('paisley', 1320, 1810, 420, { angle: 12, flipX: true, colors: { main: '#0E9AA7', dark: '#0B5563', accent: '#F2A93B' } }),
  ],
}));

template('sangeet-002', 'Bollywood Marquee', 'sangeet', 'retro', 'free', {
  alsoIn: ['wedding', 'party'], tags: ['sangeet', 'bollywood', 'retro', 'red', 'cinema'],
  description: 'A retro film-poster sunburst with the couple in the starring roles.',
  fields: { eventName: 'Sangeet', brideName: 'Naina', groomName: 'Arjun', eventDate: '2027-01-15', eventTime: '19:30', venue: 'Regal Banquets', address: 'Linking Road, Mumbai', rsvp: '98765 00011' },
}, () => ({
  background: { fill: '#F6B63C' },
  elements: [
    D('sunburst', 750, 900, 2700, { colors: { main: '#EE8A2A' } }), S('ellipse', 180, 330, 1140, 1140, '#B3202E'), S('ellipse', 215, 365, 1070, 1070, '#B3202E', { stroke: '#FFE3A8', strokeWidth: 8 }), D('string-lights', 750, 140, 1540, { colors: { dark: '#5A1016', main: '#FFF1C4' } }),
    caps('Now showing', 510, 54, 'Bebas Neue', '#FFE3A8', { letterSpacing: 300 }), T('{{eventName}}', 580, 300, 'Yatra One', '#FFFFFF', { lineHeight: 1, maxLines: 1, width: 920 }), S('ribbon', 60, 960, 1380, 190, '#12343B'), T('{{brideName}} & {{groomName}}', 995, 104, 'Bebas Neue', '#FFE3A8', { letterSpacing: 60, maxLines: 1, width: 1060 }), caps('in a night of song and dance', 1205, 48, 'Bebas Neue', '#FFE3A8', { letterSpacing: 120, width: 860, maxLines: 1 }),
    S('star', 690, 1290, 120, 120, '#F6B63C'), D('dhol', 260, 1640, 380, { angle: -12 }), D('dhol', 1240, 1640, 380, { angle: 12, flipX: true }),
    T('{{eventDate:long}}', 1530, 88, 'Bebas Neue', '#7A1420', { width: 640, maxLines: 1 }), T('{{eventTime}}', 1640, 120, 'Bebas Neue', '#7A1420', { width: 640 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1850, 50, 'Poppins', '#5A1016', { bold: true, lineHeight: 1.35, width: 1300 }),
  ],
}));

template('mundan-002', 'Little Elephant', 'mundan', 'illustrated', 'premium', {
  alsoIn: ['naming-ceremony', 'birthday'], tags: ['mundan', 'elephant', 'child', 'mint', 'cute'],
  description: 'A dressed-up baby elephant leads the way, for mundan or a first birthday.',
  fields: { eventName: 'Mundan Ceremony', personName: 'Vihaan', parents: 'Ritu & Sameer', eventDate: '2027-03-21', eventTime: '10:00', venue: 'Ganga Ghat Pavilion', address: 'Haridwar', rsvp: '98765 00012', message: 'Lunch and blessings to follow.' },
}, () => ({
  background: { fill: grad(90, '#DDF1EA', '#FFF7E6') },
  elements: [
    S('ellipse', 330, 290, 840, 840, '#F9C74F', { opacity: 0.55 }), D('toran', 750, 215, 1560), D('elephant', 740, 780, 860),
    caps('{{eventName}}', 1200, 52, 'Baloo 2', '#2F7D6B', { bold: true, letterSpacing: 180, maxLines: 1 }), T('{{personName}}', 1260, 210, 'Baloo 2', '#C2263E', { bold: true, lineHeight: 0.95, maxLines: 1 }), T('{{parents}} invite you to bless their little one', 1500, 54, 'Baloo 2', '#3E4C59', { maxLines: 1, width: 1260 }), T('{{eventDate}}, {{eventTime}}', 1590, 56, 'Baloo 2', '#C2263E', { bold: true, maxLines: 1, width: 1300 }), T('{{venue}}, {{address}}\n{{message}}\nRSVP {{rsvp}}', 1680, 50, 'Baloo 2', '#3E4C59', { lineHeight: 1.12 }),
  ],
}));

template('naming-ceremony-002', 'Marigold & Moon', 'naming-ceremony', 'modern', 'free', {
  alsoIn: ['baby-shower'], tags: ['naming', 'moon', 'marigold', 'boy', 'blue', 'namkaran'],
  description: 'A sleepy moon rocked by marigold strings on a dusk-blue sky.',
  fields: { eventName: 'Namkaran', babyName: 'Our baby boy', parents: 'Shreya & Mohit', eventDate: '2027-04-25', eventTime: '11:00', venue: 'Community Hall', address: 'Aundh, Pune', rsvp: '98765 00013' },
}, () => ({
  background: { fill: grad(90, '#1F3A5F', '#4F7CAC', '#F3D9B1') },
  elements: [
    D('stars', 750, 500, 1500, { opacity: 0.7 }), D('marigold-string', 120, 560, 340), D('marigold-string', 1380, 560, 340, { flipX: true }), D('moon', 750, 610, 620),
    T('{{eventName}}', 980, 230, 'Baloo 2', '#FFFFFF', { bold: true, lineHeight: 0.95, maxLines: 1 }), T('{{parents}} are naming\n{{babyName}}', 1240, 64, 'Baloo 2', '#FCE8B2', { lineHeight: 1.05 }), S('rounded', 250, 1450, 1000, 430, '#FFFDF7', { radius: 60 }), T('{{eventDate}}\n{{eventTime}}', 1495, 56, 'Baloo 2', '#D9731A', { bold: true, lineHeight: 1.08, width: 900 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1645, 50, 'Baloo 2', '#1F3A5F', { lineHeight: 1.08, width: 900 }),
  ],
}));

template('reception-002', 'Blush & Gold', 'reception', 'floral', 'free', {
  alsoIn: ['wedding'], tags: ['reception', 'arch', 'roses', 'gold', 'romantic'],
  description: 'A slim gold arch with roses climbing one side.',
  fields: { eventName: 'Wedding Reception', brideName: 'Nisha', groomName: 'Tom', hostName: 'With joyful hearts', eventDate: '2027-06-19', eventTime: '18:00', venue: 'The Orangery', address: '70 Park Road, Vancouver', rsvp: '604 555 0166' },
}, () => ({
  background: { fill: grad(90, '#FFF8F5', '#F9E6E1') },
  elements: [
    D('arch-frame', 750, 1070, 1380, { colors: { frame: '#C9A45C' } }), T('{{hostName}}', 620, 58, 'Cormorant Garamond', '#7A5A55', { italic: true, maxLines: 1, width: 900 }), T('{{brideName}}\n& {{groomName}}', 700, 190, 'Pinyon Script', '#A5485B', { lineHeight: 0.95, maxLines: 2, width: 1000 }), caps('invite you to their', 1140, 40, 'Cormorant Garamond', '#7A5A55', { bold: true, letterSpacing: 200, width: 900 }), T('{{eventName}}', 1206, 92, 'Playfair Display', '#5E4643', { maxLines: 1, width: 920 }),
    T('{{eventDate}}\n{{eventTime}}', 1370, 54, 'Cormorant Garamond', '#A5485B', { bold: true, lineHeight: 1.2, x: 260, width: 760 }), T('{{venue}}\n{{address}}', 1520, 50, 'Cormorant Garamond', '#5E4643', { bold: true, lineHeight: 1.2, x: 260, width: 760 }), T('RSVP {{rsvp}}', 1670, 48, 'Cormorant Garamond', '#A5485B', { italic: true, x: 260, width: 760 }),
  ],
}));

template('graduation-002', 'Laurel Honours', 'graduation', 'elegant', 'premium', {
  alsoIn: ['party'], tags: ['graduation', 'laurel', 'green', 'gold', 'photo'],
  description: 'A portrait framed in laurels on deep college green.',
  fields: { eventName: 'Graduation Dinner', personName: 'Ethan Brooks', degree: 'Doctor of Medicine', eventDate: '2027-06-04', eventTime: '18:30', venue: 'Faculty Club', address: '6331 Crescent Road, Vancouver', rsvp: 'dinner@example.com' },
}, () => ({
  background: { fill: glow('#1D4D3B', '#0E2C22') },
  elements: [
    B('double', 70, '#C9A45C', 4), D('graduation-cap', 750, 270, 300, { colors: { main: '#0B1F18', dark: '#07150F', accent: '#E9CF8E' } }), Photo(500, 420, 500, 500, 'circle', { borderColor: '#C9A45C', borderWidth: 14 }), D('laurel', 750, 800, 900),
    T('{{personName}}', 1070, 170, 'DM Serif Display', GOLD, { lineHeight: 1, maxLines: 1, width: 1240 }), caps('{{degree}}', 1280, 46, 'Jost', '#DCE8E1', { letterSpacing: 160, maxLines: 1, width: 1240 }), D('divider', 750, 1410, 560), T('{{eventName}}', 1470, 70, 'DM Serif Display', '#FFFFFF', { italic: true, maxLines: 1 }), T('{{eventDate}}\n{{eventTime}}', 1580, 50, 'Jost', '#E9CF8E', { lineHeight: 1.3 }), T('{{venue}}\n{{address}}\n{{rsvp}}', 1730, 46, 'Jost', '#DCE8E1', { lineHeight: 1.35 }),
  ],
}));

template('retirement-002', 'Open Road', 'retirement', 'landscape', 'premium', {
  alsoIn: ['party'], tags: ['retirement', 'mountains', 'balloon', 'travel', 'calm'],
  description: 'A hot-air balloon over quiet hills: no meetings, all horizon.',
  fields: { eventName: 'No more Mondays', personName: 'Patricia Gomez', message: 'Join us to celebrate 28 years and wish her well on the next adventure.', eventDate: '2027-09-10', eventTime: '16:00', venue: 'Cedar Lodge', address: '900 Ridge Road, Squamish', rsvp: 'Leo, 604 555 0151' },
}, () => ({
  background: { fill: grad(90, '#F6D9B8', '#FBEFDD', '#E3ECE2') },
  elements: [
    S('ellipse', 940, 180, 360, 360, '#F28F5B', { opacity: 0.8 }), D('hills', 750, 1725, 1560, { colors: { light: '#C7D3CB', main: '#8FAAA0', dark: '#3E6660', accent: '#24504D' } }), S('rect', 0, 2060, 1500, 60, '#24504D'), D('hot-air-balloon', 1130, 760, 480, { colors: { main: '#C8553D', dark: '#8E3323', accent: '#F9E3C4', basket: '#6B4A33' } }), D('cloud', 1330, 1170, 320, { opacity: 0.85 }),
    T('{{eventName}}', 260, 210, 'DM Serif Display', '#24504D', { x: 120, width: 760, align: 'left', lineHeight: 0.88, maxLines: 3 }), T('{{personName}} is retiring', 800, 64, 'DM Serif Display', '#C8553D', { x: 124, width: 720, align: 'left', italic: true, maxLines: 2 }), T('{{message}}', 960, 48, 'Jost', '#3F5552', { x: 124, width: 660, align: 'left', lineHeight: 1.25, maxLines: 4 }),
    T('{{eventDate}}, {{eventTime}}', 1856, 50, 'Jost', '#FFFFFF', { x: 124, width: 1250, align: 'left', bold: true, maxLines: 1 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1928, 44, 'Jost', '#FFFFFF', { x: 124, width: 1250, align: 'left', lineHeight: 1.3 }),
  ],
}));

/* Christmas ----------------------------------------------------------------------- */
const SEASON = { added: '2026-12-24' };
template('christmas-001', 'Evergreen Glow', 'christmas', 'party', 'free', {
  ...SEASON, featured: true, alsoIn: ['festival', 'party'], tags: ['christmas', 'xmas', 'tree', 'green', 'gold', 'holiday', 'snow'],
  description: 'A trimmed tree glowing in the snow, for a Christmas party at home.',
  fields: { eventName: 'Christmas Party', hostName: 'The Bennett Family', message: 'Mulled wine, mince pies and carols by the tree.', eventDate: '2027-12-18', eventTime: '18:00', venue: 'The Bennett home', address: '27 Spruce Avenue, Vancouver', rsvp: '604 555 0125' },
}, () => ({
  background: { fill: glow('#1F6148', '#0B2E24') },
  elements: [
    D('snowfall', 750, 450, 1500, { opacity: 0.14 }), D('snowfall', 750, 1400, 1500, { flipX: true, opacity: 0.45 }),
    S('ellipse', -250, 1840, 2000, 700, '#F4F9FB'), D('christmas-tree', 750, 1500, 690, { colors: { leaf: '#3B936C', dark: '#1D5F47' } }),
    D('gift', 300, 1880, 250, { angle: -5, colors: { main: '#C2263E', dark: '#8E1629', accent: '#F2C14E' } }), D('gift', 1200, 1885, 240, { angle: 6, colors: { main: '#F2C14E', dark: '#D09A2A', accent: '#C2263E' } }),
    T('{{hostName}} invite you to a', 190, 54, 'Playfair Display', '#F7EBCB', { italic: true, maxLines: 1, width: 1240 }), T('{{eventName}}', 270, 230, 'Great Vibes', GOLD, { maxLines: 1, lineHeight: 1.1, width: 1320 }), T('{{message}}', 560, 50, 'Playfair Display', '#FFFFFF', { italic: true, maxLines: 1, width: 1260 }),
    T('{{eventDate}}, {{eventTime}}', 668, 56, 'Playfair Display', '#F2C14E', { bold: true, maxLines: 1, width: 1320 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 762, 48, 'Playfair Display', '#FFFFFF', { lineHeight: 1.3, width: 1300 }), B('double', 55, '#C99A45', 4),
  ],
}));

template('christmas-002', 'Frosty & Friends', 'christmas', 'kids', 'free', {
  ...SEASON, featured: true, alsoIn: ['party'], tags: ['christmas', 'xmas', 'snowman', 'kids', 'blue', 'winter', 'fun'],
  description: 'A cheerful snowman waving the children in from the cold.',
  fields: { eventName: 'Kids’ Christmas Party', hostName: 'Asha & Ben', message: 'Cocoa, cookies and a visit from Santa!', eventDate: '2027-12-11', eventTime: '14:00', venue: 'Maple Community Hall', address: '310 Maple Street, Burnaby', rsvp: '604 555 0136' },
}, () => ({
  background: { fill: grad(90, '#8CCBEA', '#D9F0FA') },
  elements: [
    D('snowfall', 750, 450, 1500, { opacity: 0.35, colors: { accent: '#FFFFFF' } }), D('snowfall', 750, 1350, 1500, { flipX: true, opacity: 0.7, colors: { accent: '#FFFFFF' } }), D('string-lights', 750, 150, 1540, { colors: { main: '#FFD166', dark: '#26547C' } }),
    S('ellipse', -300, 1740, 2100, 800, '#FFFFFF'), D('snowman', 1060, 1490, 760),
    T('{{eventName}}', 325, 200, 'Fredoka', '#C8243C', { bold: true, lineHeight: 0.98, maxLines: 2, width: 1340 }), T('{{message}}', 815, 62, 'Fredoka', '#1D4668', { bold: true, maxLines: 1, width: 1300 }),
    S('rounded', 80, 990, 620, 480, '#FFFFFF', { radius: 60, opacity: 0.92 }), T('{{eventDate:weekday}}\n{{eventDate:long}}\n{{eventTime}}', 1035, 60, 'Fredoka', '#C8243C', { x: 100, width: 580, bold: true, lineHeight: 1.2 }), T('{{venue}}\n{{address}}', 1290, 46, 'Fredoka', '#1D4668', { x: 100, width: 580, lineHeight: 1.25 }),
    T('RSVP {{hostName}}\n{{rsvp}}', 1850, 50, 'Fredoka', '#1D4668', { x: 110, width: 640, bold: true, lineHeight: 1.25 }),
  ],
}));

template('christmas-003', 'Village Lights', 'christmas', 'greeting', 'premium', {
  ...SEASON, featured: true, alsoIn: ['festival'], tags: ['christmas', 'xmas', 'greeting card', 'village', 'night', 'snow', 'blue'],
  description: 'A greeting card: lamplit windows in a snowy village on Christmas Eve.',
  fields: { eventName: 'Merry Christmas', message: 'Wishing you a season of warmth, laughter and peaceful snowy nights.', hostName: 'With love from the Carter family' },
}, () => ({
  background: { fill: grad(90, '#0F1E45', '#2C4A7F', '#8FA9CF') },
  elements: [
    D('stars', 750, 450, 1500, { opacity: 0.8 }), D('snowfall', 750, 1000, 1500, { opacity: 0.22 }), S('ellipse', 1070, 130, 270, 270, '#FFF3D0', { opacity: 0.16 }), S('ellipse', 1110, 170, 190, 190, '#FFF3D0'),
    D('snowy-village', 750, 1680, 1510), T('{{eventName}}', 350, 250, 'Great Vibes', '#FFFFFF', { lineHeight: 1, maxLines: 2, width: 1340 }),
    T('{{message}}', 1035, 58, 'Cormorant Garamond', '#FFFFFF', { bold: true, italic: true, lineHeight: 1.2, width: 960, maxLines: 3 }), T('{{hostName}}', 1975, 58, 'Cormorant Garamond', '#22386A', { bold: true, maxLines: 1 }),
  ],
}));

template('christmas-004', 'Holly Portrait', 'christmas', 'photo', 'premium', {
  ...SEASON, alsoIn: ['festival'], tags: ['christmas', 'xmas', 'greeting card', 'photo', 'holly', 'red', 'family'],
  description: 'A greeting card with your family photo, tucked between sprays of holly.',
  fields: { eventName: 'Merry Christmas', message: 'and a happy New Year', hostName: 'Priya, Daniel, Noah & Isla' },
}, () => ({
  background: { fill: '#FBF6EC', pattern: { id: 'stars-tile', color: '#D9B45B', scale: 1.1, opacity: 0.25 } },
  elements: [
    B('line', 60, '#B3202E', 6), Photo(300, 270, 900, 1080, 'arch', { borderColor: '#C99A45', borderWidth: 12 }), corner('holly-corner', 'tl', 660, 30), corner('holly-corner', 'br', 600, 30),
    T('{{eventName}}', 1400, 210, 'Great Vibes', '#B3202E', { lineHeight: 1.1, maxLines: 1, width: 1240 }), T('{{message}}', 1640, 66, 'Playfair Display', '#2A6B4A', { italic: true, maxLines: 1, width: 900 }), caps('{{hostName}}', 1790, 46, 'Playfair Display', '#4A3B32', { width: 860, letterSpacing: 60, bold: true, maxLines: 2, lineHeight: 1.3 }),
  ],
}));

/* New Year ------------------------------------------------------------------------- */
template('new-year-001', 'Stroke of Midnight', 'new-year', 'adults', 'free', {
  ...SEASON, featured: true, alsoIn: ['party', 'festival'], tags: ['new year', 'nye', 'clock', 'midnight', 'navy', 'gold', 'countdown'],
  description: 'A golden clock at five to twelve for a New Year’s Eve countdown.',
  fields: { eventName: 'New Year’s Eve', hostName: 'Maya & Jordan', message: 'Count down to midnight with us', eventDate: '2027-12-31', eventTime: '20:30', venue: 'The Rooftop', address: '88 Harbour Street, Vancouver', rsvp: '604 555 0184', dressCode: 'Something that sparkles' },
}, () => ({
  background: { fill: glow('#23366E', '#0A1230') },
  elements: [
    D('fireworks', 340, 330, 760, { opacity: 0.55, colors: { main: '#F6E3AC', dark: '#D4AF6A', accent: '#8FA5DA' } }), D('fireworks', 1190, 360, 700, { flipX: true, opacity: 0.5, colors: { main: '#D4AF6A', dark: '#8FA5DA', accent: '#F6E3AC' } }), D('stars', 750, 1550, 1500, { opacity: 0.12 }),
    D('midnight-clock', 750, 620, 880), T('{{message}}', 1130, 56, 'Josefin Sans', '#F6E3AC', { maxLines: 1, width: 1260 }), T('{{eventName}}', 1210, 220, 'Abril Fatface', GOLD, { lineHeight: 1, maxLines: 1, width: 1220 }), D('divider', 750, 1500, 620, { colors: { main: '#D4AF6A' } }),
    T('{{eventDate}}, {{eventTime}}', 1570, 54, 'Josefin Sans', '#FFFFFF', { bold: true, maxLines: 1, width: 1300 }), T('{{venue}}\n{{address}}', 1660, 50, 'Josefin Sans', '#FFFFFF', { lineHeight: 1.35 }), T('Dress code: {{dressCode}}\nRSVP {{hostName}}, {{rsvp}}', 1820, 46, 'Josefin Sans', '#F6E3AC', { lineHeight: 1.4 }), B('line', 60, '#D4AF6A', 4),
  ],
}));

template('new-year-002', 'City Sparks', 'new-year', 'families', 'free', {
  ...SEASON, featured: true, alsoIn: ['festival'], tags: ['new year', 'greeting card', 'fireworks', 'skyline', 'purple', 'bright'],
  description: 'A greeting card with fireworks bursting over the city.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'May every month bring you something worth celebrating.', hostName: 'Love, Nina & Leo' },
}, () => ({
  background: { fill: grad(90, '#1B1147', '#5A2A82', '#F0787A') },
  elements: [
    D('stars', 750, 450, 1500, { opacity: 0.6 }), D('fireworks', 420, 400, 900), D('fireworks', 1140, 440, 760, { flipX: true, colors: { main: '#7BDFF2', dark: '#FFD166', accent: '#FF9EC4' } }),
    D('skyline', 750, 1800, 1560, { colors: { main: '#3A1C63', dark: '#1B1147', accent: '#FFD166' } }), S('rect', 0, 1950, 1500, 150, '#1B1147'),
    T('{{eventName}}', 800, 130, 'Righteous', '#FFFFFF', { maxLines: 1, width: 1340 }), T('{{year}}', 900, 520, 'Righteous', grad(90, '#FFE9A8', '#FFB347'), { lineHeight: 1, maxLines: 1, width: 1400 }),
    T('{{message}}', 1420, 56, 'Poppins', '#FFFFFF', { bold: true, width: 1080, lineHeight: 1.25, maxLines: 2 }), T('{{hostName}}', 1982, 54, 'Poppins', '#FFE9A8', { bold: true, maxLines: 1 }),
  ],
}));

template('new-year-003', 'Champagne Deco', 'new-year', 'adults', 'premium', {
  ...SEASON, alsoIn: ['party', 'corporate'], tags: ['new year', 'nye', 'art deco', 'champagne', 'black', 'gold', 'gala'],
  description: 'Black, gold and a champagne toast for a roaring New Year gala.',
  fields: { eventName: 'New Year Gala', company: 'The Grand Hotel', message: 'Dinner, dancing and a toast at midnight', eventDate: '2027-12-31', eventTime: '19:00', venue: 'The Crystal Ballroom', address: '1 Grand Parade, Toronto', rsvp: 'gala@example.com', dressCode: 'Black tie' },
}, () => ({
  background: { fill: '#14120F', pattern: { id: 'deco-fans', color: '#D4AF6A', scale: 1.2, opacity: 0.09 } },
  elements: [
    B('deco', 60, '#D4AF6A', 5), D('sunburst', 750, 610, 1080, { opacity: 0.16, colors: { main: '#D4AF6A' } }), D('champagne', 750, 580, 640),
    caps('{{company}} presents', 1030, 44, 'Josefin Sans', '#F3E3BC', { letterSpacing: 200, maxLines: 1, width: 1160 }), T('{{eventName}}', 1110, 190, 'Limelight', GOLD, { lineHeight: 1.05, maxLines: 1, width: 1180 }), T('{{message}}', 1345, 52, 'Josefin Sans', '#FFFFFF', { maxLines: 1, width: 1160 }), D('divider', 750, 1470, 560, { colors: { main: '#D4AF6A' } }),
    T('{{eventDate}}\n{{eventTime}}', 1535, 54, 'Josefin Sans', '#F3DC9B', { bold: true, lineHeight: 1.35 }), T('{{venue}}\n{{address}}', 1695, 48, 'Josefin Sans', '#FFFFFF', { lineHeight: 1.35 }), T('{{dressCode}}  ·  {{rsvp}}', 1850, 44, 'Josefin Sans', '#F3E3BC', { maxLines: 1, width: 1100 }),
  ],
}));

template('new-year-004', 'Nav Varsh Sunrise', 'new-year', 'families', 'premium', {
  ...SEASON, alsoIn: ['festival'], tags: ['new year', 'nav varsh', 'greeting card', 'hindi', 'lotus', 'sunrise', 'marigold'],
  description: 'A Hindi and English greeting card: the year’s first sunrise over a lotus.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'May the new year bring health, happiness and prosperity to your home.', hostName: 'The Sharma Family' },
}, () => ({
  background: { fill: grad(90, '#FFF3D9', '#FFD9A0', '#F79B72') },
  elements: [
    D('sunburst', 750, 1560, 2700, { opacity: 0.35, colors: { main: '#FFE7A8' } }), S('ellipse', 380, 1190, 740, 740, '#F9A620'), S('ellipse', 430, 1240, 640, 640, '#FFC94D'), S('rect', 0, 1690, 1500, 410, '#0F6E74'), D('waves', 750, 1990, 1560, { colors: { main: '#0B5563', dark: '#13808A', accent: '#2FA5A5' } }), D('lotus', 750, 1610, 720), D('toran', 750, 230, 1560),
    T('नव वर्ष की\nशुभकामनाएँ', 470, 170, 'Rozha One', '#A3222F', { lineHeight: 1.1, width: 1300 }), T('{{eventName}} {{year}}', 900, 84, 'Rozha One', '#0B5563', { maxLines: 1, width: 1260 }), T('{{message}}', 1022, 50, 'Poppins', '#6B2A1E', { width: 1120, lineHeight: 1.25, maxLines: 2 }),
    T('{{hostName}}', 1935, 60, 'Rozha One', '#FFF3D9', { maxLines: 1 }),
  ],
}));

/* Corporate flyers ------------------------------------------------------------------ */
const FLYER = { size: [1600, 2000], added: '2026-12-25' };
const L_ = (text, x, y, width, fontSize, font, fill, o = {}) => T(text, y, fontSize, font, fill, { x, width, align: 'left', ...o });
const SPEAKERS = ['One', 'Two', 'Three', 'Four'];
const speakers = (...list) => Object.fromEntries(list.flatMap(([name, topic], i) => [[`speaker${SPEAKERS[i]}`, name], [`topic${SPEAKERS[i]}`, topic]]));
const ONLINE = { meetingId: '000 0000 0000', passcode: 'your-code' };
const ZONES = '4:00 – 5:15 PM (Vancouver)\n5:00 – 6:15 PM (Edmonton)\n6:00 – 7:15 PM (Winnipeg)\n7:00 – 8:15 PM (Toronto)';
const PANEL = [['Anita Rao', 'Planning with purpose'], ['Marcus Bell', 'Building your team'], ['Claire Dubois', 'Reading the numbers'], ['Omar Haddad', 'Investing basics']];

template('corporate-003', 'Midweek Momentum', 'corporate', 'finance', 'free', {
  ...FLYER, featured: true, tags: ['flyer', 'webinar', 'finance', 'speakers', 'photo', 'dark', 'yellow', 'business', 'online'],
  description: 'A bold webinar flyer with four speakers, time zones and joining details.',
  fields: { company: 'Harbour Financial Group', tagline: 'Growing together', eventName: 'Money Matters', eventDate: '2027-01-20', timeZones: ZONES, ...speakers(...PANEL), ...ONLINE },
}, () => ({
  background: { fill: '#292B2F' },
  elements: [
    ...[[60, 1500, 500], [420, 1250, 750], [780, 1020, 980], [1140, 760, 1240]].map(([x, y, h]) => S('rect', x, y, 260, h, '#33424A', { opacity: 0.55 })), D('trend-line', 850, 760, 1500, { opacity: 0.16 }),
    caps('{{company}}', 80, 74, 'Poppins', '#FFFFFF', { bold: true, letterSpacing: 20, maxLines: 1, width: 1400 }), S('rounded', 100, 190, 1400, 90, '#E8E8EC', { radius: 14 }), caps('{{tagline}}', 209, 44, 'Poppins', '#292B2F', { letterSpacing: 420, maxLines: 1, width: 1360 }),
    caps('{{eventDate:weekday}}', 330, 180, 'Poppins', '#FFFFFF', { bold: true, letterSpacing: 0, maxLines: 1, width: 1400, lineHeight: 1 }), caps('{{eventName}}', 520, 350, 'Bebas Neue', '#FFD54A', { letterSpacing: 0, maxLines: 1, width: 1400, lineHeight: 1 }),
    S('rounded', 100, 920, 960, 340, '#FFFFFF', { radius: 18 }), D('biz-clock', 185, 1000, 90, { colors: { main: '#292B2F', accent: '#292B2F' } }), L_('{{timeZones}}', 260, 950, 780, 46, 'Poppins', '#292B2F', { bold: true, lineHeight: 1.36, maxLines: 4 }),
    S('rounded', 1090, 920, 410, 340, '#FFFFFF', { radius: 18 }), S('rounded', 1125, 950, 340, 280, '#DCDDE2', { radius: 14 }), T('{{eventDate:weekday}}', 970, 40, 'Poppins', '#292B2F', { bold: true, cx: 1295, width: 320, maxLines: 1 }), T('{{eventDate:day}}', 1012, 150, 'Poppins', '#292B2F', { bold: true, cx: 1295, width: 320, lineHeight: 1 }), caps('{{eventDate:month}}', 1172, 38, 'Poppins', '#292B2F', { bold: true, cx: 1295, width: 320, letterSpacing: 20, maxLines: 1 }),
    S('rounded', 100, 1290, 1400, 76, '#FFFFFF', { radius: 14 }), caps('Our speakers', 1308, 34, 'Poppins', '#292B2F', { bold: true, letterSpacing: 380 }),
    ...SPEAKERS.flatMap((s, i) => { const cx = 275 + i * 350; return [Photo(cx - 120, 1400, 240, 240, 'circle', { borderColor: '#FFD54A', borderWidth: 6 }), T(`{{speaker${s}}}`, 1662, 40, 'Poppins', '#FFFFFF', { bold: true, cx, width: 335, maxLines: 1 }), T(`{{topic${s}}}`, 1722, 34, 'Poppins', '#FFD54A', { cx, width: 310, maxLines: 2, lineHeight: 1.15 })]; }),
    S('rounded', 100, 1850, 1400, 96, '#FFFFFF', { radius: 14 }), T('Meeting ID: {{meetingId}}   Passcode: {{passcode}}', 1872, 42, 'Poppins', '#292B2F', { bold: true, maxLines: 1, width: 1340 }),
  ],
}));

template('corporate-004', 'Finance Academy', 'corporate', 'finance', 'free', {
  added: '2026-12-25', tags: ['flyer', 'training', 'finance', 'schedule', 'agenda', 'green', 'gold', 'elegant', 'serif'],
  description: 'An editorial training-day flyer with topics, a timetable and speakers. No photos needed.',
  fields: { eventName: 'Finance Academy', eventDate: '2027-02-20', audience: 'Registered members only', topics: 'Budgeting  ·  Investing  ·  Tax\nInsurance  ·  Retirement', sessionOne: 'Session 1', timeOne: '10:00 AM – 1:00 PM', sessionTwo: 'Lunch', timeTwo: '1:00 – 2:15 PM', sessionThree: 'Session 2', timeThree: '2:15 – 5:15 PM', speakerOne: 'Anita Rao', speakerTwo: 'Marcus Bell', speakerThree: 'Claire Dubois', speakerFour: 'Omar Haddad', venue: 'Harbour Conference Centre', address: '200 Bay Street, Toronto', rsvp: 'academy@example.com' },
}, () => ({
  background: { fill: '#12332B' },
  elements: [
    rule(90, 1300, '#D9B36C', 3), caps('Introducing', 120, 38, 'Jost', '#D9B36C', { x: 100, width: 700, align: 'left', bold: true, letterSpacing: 260 }), L_('{{eventName}}', 96, 180, 880, 190, 'Playfair Display', '#FBF1DA', { lineHeight: 0.92, maxLines: 2 }), D('open-book', 1200, 390, 380),
    rule(620, 1300, '#D9B36C', 3), L_('{{eventDate:long}}', 100, 650, 680, 58, 'Playfair Display', '#FBF1DA', { bold: true, maxLines: 1 }), caps('{{audience}}', 664, 36, 'Jost', '#D9B36C', { x: 800, width: 600, align: 'right', bold: true, letterSpacing: 60, maxLines: 1 }),
    S('rect', 0, 760, 1500, 340, '#D9B36C'), rule(822, 340, '#8A6A2E', 3, 270), rule(822, 340, '#8A6A2E', 3, 1230), caps('In-depth training on', 799, 36, 'Jost', '#12332B', { bold: true, letterSpacing: 60, width: 560 }), T('{{topics}}', 866, 76, 'Playfair Display', '#12332B', { bold: true, width: 1360, maxLines: 2, lineHeight: 1.15 }),
    S('rect', 0, 1100, 1500, 490, '#FBF1DA'), L_('Schedule', 100, 1130, 700, 66, 'Playfair Display', '#12332B', { bold: true }),
    ...['One', 'Two', 'Three'].flatMap((s, i) => { const y = 1252 + i * 108; return [L_(`{{session${s}}}`, 100, y + 8, 480, 48, 'Playfair Display', '#12332B', { maxLines: 1 }), L_(`{{time${s}}}`, 600, y, 800, 62, 'Jost', '#12332B', { bold: true, maxLines: 1 }), ...(i < 2 ? [rule(y + 92, 1300, '#CDB98C', 3)] : [])]; }),
    caps('Speakers', 1628, 38, 'Jost', '#D9B36C', { x: 100, width: 700, align: 'left', bold: true, letterSpacing: 260 }), rule(1700, 1300, '#D9B36C', 3),
    ...SPEAKERS.map((s, i) => L_(`{{speaker${s}}}`, i % 2 ? 780 : 100, 1722 + (i >> 1) * 92, 620, 64, 'Playfair Display', '#FBF1DA', { bold: true, maxLines: 1 })),
    rule(1922, 1300, '#D9B36C', 3), L_('{{venue}}, {{address}}\nRegister: {{rsvp}}', 100, 1942, 1300, 40, 'Jost', '#FBF1DA', { lineHeight: 1.25, maxLines: 2 }),
  ],
}));

template('corporate-005', 'Strong Start Workshop', 'corporate', 'finance', 'premium', {
  ...FLYER, featured: true, tags: ['flyer', 'workshop', 'finance', 'savings', 'home', 'navy', 'gold', 'cream', 'qr code'],
  description: 'A cream, navy and gold workshop flyer with three takeaways and space for a QR code.',
  fields: { eventName: 'Smart Start', year: '2027', company: 'Money skills workshop', tagline: 'Your plan. Your pace.', topicOne: 'Budget with ease', detailOne: 'Three habits that last', topicTwo: 'Tax made simple', detailTwo: 'Keep good records all year', topicThree: 'Protect your income', detailThree: 'Cover for you and your family', eventDate: '2027-01-24', venue: 'Riverside Library', address: '10 Example Drive, Surrey', timeOne: '3:00 – 3:30 PM', sessionOne: 'Refreshments', timeTwo: '3:30 – 4:30 PM', sessionTwo: 'Workshop', message: 'Free, but please register', rsvp: 'workshop@example.com' },
}, () => ({
  background: { fill: '#FCF9F2' },
  elements: [
    S('rounded', 1010, 210, 640, 640, '#F4ECDD', { radius: 260 }), S('ellipse', 1330, -190, 520, 520, '#D0A250'), D('dot-grid', 1120, 120, 200), S('ellipse', 1290, 1590, 560, 560, '#D0A250'), D('home-growth', 1235, 620, 640), D('biz-growth', 195, 150, 170),
    L_('{{eventName}}', 104, 262, 880, 150, 'Poppins', '#14264B', { bold: true, uppercase: true, maxLines: 1, lineHeight: 1 }), L_('{{year}}', 104, 386, 880, 220, 'Playfair Display', '#B98632', { maxLines: 1, lineHeight: 1 }), caps('{{company}}', 660, 42, 'Jost', '#14264B', { x: 110, width: 800, align: 'left', letterSpacing: 200, maxLines: 1 }), L_('{{tagline}}', 110, 726, 800, 70, 'Playfair Display', '#14264B', { italic: true, maxLines: 1 }), rule(870, 1400, '#D9BD85', 3),
    S('rounded', 100, 915, 300, 76, '#C4933F', { radius: 14 }), caps('Learn', 929, 38, 'Poppins', '#FFFFFF', { x: 100, width: 300, bold: true, letterSpacing: 200 }),
    ...[['One', 'biz-report'], ['Two', 'biz-growth'], ['Three', 'biz-shield']].flatMap(([s, art], i) => { const y = 1030 + i * 190; return [S('ellipse', 100, y, 156, 156, '#F4ECDD', { stroke: '#C4933F', strokeWidth: 3 }), D(art, 178, y + 78, 88), L_(`{{topic${s}}}`, 290, y + 22, 520, 48, 'Poppins', '#14264B', { bold: true, maxLines: 1 }), L_(`{{detail${s}}}`, 290, y + 88, 520, 36, 'Poppins', '#4A5672', { maxLines: 1 }), ...(i < 2 ? [rule(y + 173, 700, '#E5D6B6', 3, 450)] : [])]; }),
    S('rounded', 870, 915, 630, 660, '#FFFFFF', { radius: 36, stroke: '#D9BD85', strokeWidth: 3 }), D('biz-calendar', 955, 1010, 96), L_('{{eventDate:weekday}},\n{{eventDate:long}}', 1035, 950, 440, 44, 'Poppins', '#14264B', { bold: true, lineHeight: 1.2, maxLines: 2 }), rule(1090, 550, '#E5D6B6', 3, 1185),
    D('biz-pin', 955, 1190, 100), L_('{{venue}}', 1035, 1118, 440, 44, 'Poppins', '#14264B', { bold: true, maxLines: 1 }), L_('{{address}}', 1035, 1182, 440, 34, 'Poppins', '#4A5672', { maxLines: 2 }), rule(1290, 550, '#E5D6B6', 3, 1185),
    ...['One', 'Two'].flatMap((s, i) => [D('biz-clock', 955, 1368 + i * 126, 88), L_(`{{time${s}}}`, 1035, 1316 + i * 126, 440, 42, 'Poppins', '#14264B', { bold: true, maxLines: 1 }), L_(`{{session${s}}}`, 1035, 1374 + i * 126, 440, 34, 'Poppins', '#4A5672', { maxLines: 1 })]),
    S('rounded', 60, 1650, 1480, 420, '#14264B', { radius: 60 }), caps('Registration', 1706, 40, 'Poppins', '#FFFFFF', { x: 140, width: 900, align: 'left', letterSpacing: 200 }), rule(1786, 130, '#D0A250', 5, 205), L_('{{message}}', 140, 1808, 960, 50, 'Poppins', '#E3BC72', { bold: true, maxLines: 1 }), L_('{{rsvp}}', 140, 1884, 960, 44, 'Poppins', '#FFFFFF', { maxLines: 1 }), Photo(1180, 1690, 270, 270, 'rounded', { borderColor: '#FFFFFF', borderWidth: 8 }),
  ],
}));

template('corporate-006', 'Clinical Update', 'corporate', 'medical', 'free', {
  ...FLYER, featured: true, tags: ['flyer', 'medical', 'healthcare', 'doctors', 'webinar', 'speakers', 'photo', 'teal'],
  description: 'A clean teal flyer for medical talks: four presenters, a host and online details.',
  fields: { company: 'Lakeside Health Network', tagline: 'Learning that reaches patients', message: 'Continuing education', eventName: 'Clinical Update', ...speakers(['Dr Anita Rao', 'Heart health'], ['Dr Marcus Bell', 'Diabetes care'], ['Dr Claire Dubois', 'Sleep medicine'], ['Dr Omar Haddad', 'Patient safety']), hostName: 'Grace Lin', role: 'Host', eventDate: '2027-02-10', timeZones: ZONES, ...ONLINE },
}, () => ({
  background: { fill: grad(90, '#FFFFFF', '#E3F4F3') },
  elements: [
    D('slant-bars', 300, 110, 600), T('{{company}}', 74, 56, 'Poppins', '#0B4F5C', { x: 660, width: 860, align: 'right', bold: true, maxLines: 1 }), T('{{tagline}}', 148, 46, 'Playfair Display', '#0B4F5C', { x: 660, width: 860, align: 'right', italic: true, maxLines: 1 }),
    D('heartbeat', 800, 560, 1660, { opacity: 0.2 }), T('{{message}}', 300, 92, 'Poppins', '#12343B', { bold: true, maxLines: 1, width: 1440 }), caps('{{eventName}}', 420, 330, 'Bebas Neue', '#0F8B8D', { letterSpacing: 0, maxLines: 1, width: 1440, lineHeight: 1 }),
    ...SPEAKERS.flatMap((s, i) => { const x = 60 + i * 375; return [Photo(x, 830, 355, 450, 'none'), S('rect', x, 1290, 355, 190, '#0B4F5C'), T(`{{speaker${s}}}`, 1312, 34, 'Poppins', '#BDEBE4', { x: x + 10, width: 335, maxLines: 1 }), T(`{{topic${s}}}`, 1366, 42, 'Poppins', '#FFFFFF', { x: x + 15, width: 325, bold: true, maxLines: 2, lineHeight: 1.05 })]; }),
    Photo(115, 1530, 245, 245, 'circle', { borderColor: '#0F8B8D', borderWidth: 8 }), T('{{hostName}}', 1798, 44, 'Poppins', '#12343B', { x: 60, width: 355, bold: true, maxLines: 1 }), T('{{role}}', 1862, 40, 'Poppins', '#0F8B8D', { x: 60, width: 355, bold: true, maxLines: 1 }),
    S('rect', 450, 1520, 1090, 420, '#0F7C80'), D('biz-calendar', 525, 1640, 90, { colors: { main: '#FFFFFF', accent: '#0F7C80', light: '#DDF3F0' } }), L_('{{eventDate:weekday}}\n{{eventDate:short}}', 590, 1590, 300, 42, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 1.2, maxLines: 2 }), D('biz-clock', 950, 1640, 86, { colors: { main: '#FFFFFF', accent: '#0F7C80', light: '#DDF3F0' } }), L_('{{timeZones}}', 1010, 1548, 510, 34, 'Poppins', '#FFFFFF', { lineHeight: 1.28, maxLines: 4 }),
    rule(1808, 1010, '#8FD3CC', 3, 995), T('ID: {{meetingId}}   Passcode: {{passcode}}', 1844, 46, 'Poppins', '#FFFFFF', { x: 480, width: 1030, bold: true, maxLines: 1 }),
  ],
}));

template('corporate-007', 'Community Health Fair', 'corporate', 'medical', 'premium', {
  added: '2026-12-25', tags: ['flyer', 'medical', 'health', 'clinic', 'stethoscope', 'community', 'coral', 'teal'],
  description: 'A friendly flyer for a clinic open day or health fair, with three services listed.',
  fields: { company: 'Maple Grove Clinic', eventName: 'Community Health Fair', message: 'Friendly advice and free check-ups for the whole family.', topicOne: 'Blood pressure checks', topicTwo: 'Heart health advice', topicThree: 'Vaccination questions', eventDate: '2027-04-17', eventTime: '10:00', venue: 'Maple Grove Hall', address: '45 Example Road, Calgary', rsvp: 'hello@example.com' },
}, () => ({
  background: { fill: '#F3FAF8' },
  elements: [
    S('ellipse', 820, -260, 1100, 1100, '#CDEBE5'), S('ellipse', 960, -120, 820, 820, '#FFFFFF', { opacity: 0.55 }), D('stethoscope', 1180, 520, 560, { angle: 8 }), D('medical-cross', 170, 170, 130, { colors: { main: '#E4604E' } }), L_('{{company}}', 260, 140, 640, 50, 'Poppins', '#134E5E', { bold: true, maxLines: 1 }),
    L_('{{eventName}}', 100, 320, 860, 170, 'Poppins', '#134E5E', { bold: true, lineHeight: 0.92, maxLines: 2 }), L_('{{message}}', 104, 740, 780, 50, 'Poppins', '#3E6672', { lineHeight: 1.25, maxLines: 3 }),
    ...[['One', D('biz-report', 200, 1204, 84, { colors: { main: '#FFFFFF', accent: '#FFFFFF', light: '#E4604E' } })], ['Two', S('heart', 162, 1346, 76, 68, '#FFFFFF')], ['Three', D('biz-shield', 200, 1550, 84, { colors: { main: '#FFFFFF', accent: '#E4604E' } })]].flatMap(([s, art], i) => { const y = 1040 + i * 190; return [S('rounded', 100, y, 1300, 146, '#FFFFFF', { radius: 73, stroke: '#CDEBE5', strokeWidth: 4 }), S('ellipse', 127, y, 146, 146, '#E4604E'), { ...art, y: y + 73 - art.height / 2 }, L_(`{{topic${s}}}`, 330, y + 40, 1020, 54, 'Poppins', '#134E5E', { bold: true, maxLines: 1 })]; }),
    S('rect', 0, 1690, 1500, 410, '#134E5E'), L_('{{eventDate:weekday}}\n{{eventDate:long}}\nfrom {{eventTime}}', 100, 1750, 590, 54, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 1.25, maxLines: 3 }), S('rect', 730, 1756, 5, 250, '#7FC5BA'), L_('{{venue}}\n{{address}}', 780, 1750, 640, 46, 'Poppins', '#FFFFFF', { lineHeight: 1.18, maxLines: 3 }), L_('{{rsvp}}', 780, 1944, 640, 44, 'Poppins', '#FFC2B6', { bold: true, maxLines: 1 }),
  ],
}));

template('corporate-008', 'Blueprint Summit', 'corporate', 'engineering', 'premium', {
  ...FLYER, featured: true, tags: ['flyer', 'engineering', 'construction', 'blueprint', 'conference', 'speakers', 'photo', 'blue', 'gear'],
  description: 'A blueprint-style conference flyer with a keynote and three panel speakers.',
  fields: { company: 'Northbridge Engineers', eventName: 'Design & Build Summit', tagline: 'Better structures, smarter sites', ...speakers(['Dr Anita Rao', 'Keynote: Bridges for 2050'], ['Marcus Bell', 'Low-carbon concrete'], ['Claire Dubois', 'Digital twins on site'], ['Omar Haddad', 'Lessons from the field']), eventDate: '2027-05-13', eventTime: '09:00', venue: 'Foundry Hall', address: '300 Example Avenue, Edmonton', rsvp: 'summit@example.com' },
}, () => ({
  background: { fill: grad(60, '#0F3B7A', '#0A2A5C'), pattern: { id: 'grid', color: '#8FC1FF', scale: 0.8, opacity: 0.16 } },
  elements: [
    D('gear', 1370, 250, 620, { opacity: 0.16, colors: { main: '#8FC1FF', light: '#0D3570' } }), D('gear', 1010, 60, 320, { angle: 15, opacity: 0.12, colors: { main: '#8FC1FF', light: '#0D3570' } }), B('corners', 50, '#8FC1FF', 5),
    caps('{{company}}', 130, 44, 'Jost', '#F2B632', { x: 120, width: 1300, align: 'left', bold: true, letterSpacing: 160, maxLines: 1 }), L_('{{eventName}}', 114, 200, 1240, 260, 'Bebas Neue', '#FFFFFF', { lineHeight: 0.86, maxLines: 2 }), L_('{{tagline}}', 120, 730, 1300, 56, 'Jost', '#CFE3FF', { maxLines: 1 }),
    S('rect', 120, 850, 620, 700, '#FFFFFF'), Photo(140, 870, 580, 480, 'none'), T('{{speakerOne}}', 1372, 56, 'Jost', '#0A2A5C', { x: 140, width: 580, bold: true, maxLines: 1 }), T('{{topicOne}}', 1450, 40, 'Jost', '#3A5785', { x: 140, width: 580, maxLines: 2, lineHeight: 1.05 }),
    ...['Two', 'Three', 'Four'].flatMap((s, i) => { const y = 850 + i * 240; return [S('rect', 780, y, 700, 220, '#17478D', { stroke: '#8FC1FF', strokeWidth: 3 }), Photo(805, y + 20, 180, 180, 'circle', { borderColor: '#F2B632', borderWidth: 6 }), L_(`{{speaker${s}}}`, 1015, y + 46, 445, 48, 'Jost', '#FFFFFF', { bold: true, maxLines: 1 }), L_(`{{topic${s}}}`, 1015, y + 112, 445, 38, 'Jost', '#CFE3FF', { maxLines: 2, lineHeight: 1.05 })]; }),
    S('rect', 120, 1610, 1360, 260, '#F2B632'), L_('{{eventDate:day}}', 160, 1632, 260, 210, 'Bebas Neue', '#0A2A5C', { lineHeight: 1, maxLines: 1 }), L_('{{eventDate:month}}\n{{eventDate:year}}\n{{eventTime}}', 400, 1648, 380, 50, 'Jost', '#0A2A5C', { bold: true, lineHeight: 1.1, maxLines: 3 }), S('rect', 800, 1645, 5, 190, '#0A2A5C'), L_('{{venue}}', 850, 1648, 600, 50, 'Jost', '#0A2A5C', { bold: true, maxLines: 1 }), L_('{{address}}\n{{rsvp}}', 850, 1714, 600, 42, 'Jost', '#0A2A5C', { lineHeight: 1.2, maxLines: 2 }),
  ],
}));

template('corporate-009', 'Site Safety Briefing', 'corporate', 'engineering', 'free', {
  size: [1800, 1800], added: '2026-12-25', tags: ['flyer', 'engineering', 'construction', 'safety', 'training', 'hard hat', 'photo', 'yellow', 'black', 'square'],
  description: 'A square training notice in hazard yellow with one presenter.',
  fields: { company: 'Northbridge Engineers', eventName: 'Site Safety Training', audience: 'For all site crews', message: 'Working at height and safe lifting', speakerOne: 'Marcus Bell', role: 'Safety lead', eventDate: '2027-03-04', eventTime: '07:30', ...ONLINE, note: 'Please bring your site card.' },
}, () => ({
  background: { fill: '#FFC82E' },
  elements: [
    ...Array.from({ length: 16 }, (_, i) => S('rect', -60 + i * 130, 1060, 62, 240, '#1D1F23', { angle: 35 })), S('rect', 0, 1020, 1800, 110, '#FFC82E'), S('rect', 0, 1220, 1800, 580, '#1D1F23'),
    D('hard-hat', 1500, 210, 420, { angle: 10, colors: { main: '#FFFFFF', dark: '#D8D9DE', accent: '#F1F2F5' } }), L_('{{company}}', 110, 110, 1100, 50, 'Poppins', '#1D1F23', { bold: true, maxLines: 1 }), L_('{{eventName}}', 106, 210, 1180, 280, 'Bebas Neue', '#1D1F23', { lineHeight: 0.86, maxLines: 2 }), L_('{{audience}}', 110, 780, 860, 62, 'Poppins', '#1D1F23', { bold: true, maxLines: 1 }), L_('{{message}}', 110, 872, 860, 52, 'Poppins', '#1D1F23', { lineHeight: 1.2, maxLines: 3 }),
    S('ellipse', 1050, 560, 640, 640, '#1D1F23'), Photo(1080, 590, 580, 580, 'circle', { borderColor: '#FFFFFF', borderWidth: 16 }), T('{{speakerOne}}', 1290, 64, 'Poppins', '#FFC82E', { cx: 1370, width: 720, bold: true, maxLines: 1 }), T('{{role}}', 1378, 44, 'Poppins', '#FFFFFF', { cx: 1370, width: 720, maxLines: 1 }),
    D('biz-calendar', 180, 1378, 120, { colors: { main: '#FFC82E', accent: '#1D1F23', light: '#FFFFFF' } }), L_('{{eventDate}}\n{{eventTime}}', 280, 1312, 720, 48, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 1.2, maxLines: 2 }), D('biz-video', 180, 1552, 120, { colors: { main: '#FFC82E', accent: '#1D1F23', light: '#1D1F23' } }), L_('Meeting ID: {{meetingId}}\nPasscode: {{passcode}}', 280, 1486, 720, 48, 'Poppins', '#FFFFFF', { lineHeight: 1.2, maxLines: 2 }),
    S('rounded', 110, 1668, 1580, 84, '#FFC82E', { radius: 42 }), T('{{note}}', 1684, 44, 'Poppins', '#1D1F23', { width: 1500, bold: true, maxLines: 1 }),
  ],
}));

template('corporate-010', 'Clean Power Forum', 'corporate', 'energy', 'free', {
  ...FLYER, featured: true, tags: ['flyer', 'energy', 'renewable', 'wind', 'solar', 'conference', 'speakers', 'photo', 'green', 'sustainability'],
  description: 'Wind turbines and solar panels at sunrise, with three speakers.',
  fields: { company: 'Prairie Renewables', eventName: 'Clean Power Forum', tagline: 'Wind, sun and what comes next', ...speakers(['Anita Rao', 'Storage at scale'], ['Marcus Bell', 'Wind in winter'], ['Claire Dubois', 'Community solar']), eventDate: '2027-06-09', eventTime: '10:00', venue: 'Horizon Centre', address: '88 Example Way, Calgary', rsvp: 'forum@example.com' },
}, () => ({
  background: { fill: grad(90, '#0B5C6B', '#4FA9A2', '#FBE3A6') },
  elements: [
    S('ellipse', 1010, 760, 420, 420, '#FFD36B', { opacity: 0.9 }), D('cloud', 640, 830, 260, { opacity: 0.4 }), D('wind-turbine', 1330, 860, 560), D('wind-turbine', 1010, 980, 380), D('wind-turbine', 170, 1010, 330), D('hills', 800, 1210, 1680, { colors: { light: '#A8CF9B', main: '#6DB07C', dark: '#2F7D5B', accent: '#14523F' } }), S('rect', 0, 1330, 1600, 670, '#14523F'), D('solar-panel', 420, 1165, 340), D('solar-panel', 740, 1185, 300),
    caps('{{company}}', 110, 48, 'Poppins', '#FFE29A', { x: 110, width: 1300, align: 'left', bold: true, letterSpacing: 120, maxLines: 1 }), L_('{{eventName}}', 104, 190, 1150, 190, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 0.9, maxLines: 2 }), L_('{{tagline}}', 110, 610, 860, 54, 'Poppins', '#FFFFFF', { maxLines: 1 }),
    ...['One', 'Two', 'Three'].flatMap((s, i) => { const cx = 310 + i * 490; return [Photo(cx - 125, 1290, 250, 250, 'circle', { borderColor: '#FFFFFF', borderWidth: 10 }), T(`{{speaker${s}}}`, 1562, 46, 'Poppins', '#FFFFFF', { cx, width: 460, bold: true, maxLines: 1 }), T(`{{topic${s}}}`, 1626, 38, 'Poppins', '#FFE29A', { cx, width: 460, maxLines: 1 })]; }),
    S('rounded', 90, 1715, 1420, 220, '#FFFFFF', { radius: 40 }), D('biz-calendar', 190, 1825, 110, { colors: { main: '#14523F', accent: '#E9A92C' } }), L_('{{eventDate:weekday}}, {{eventTime}}\n{{eventDate:long}}', 275, 1762, 510, 46, 'Poppins', '#14523F', { bold: true, lineHeight: 1.25, maxLines: 2 }), D('biz-pin', 855, 1825, 110, { colors: { main: '#14523F', accent: '#E9A92C' } }), L_('{{venue}}\n{{address}}\n{{rsvp}}', 940, 1752, 540, 38, 'Poppins', '#14523F', { lineHeight: 1.2, maxLines: 3 }),
  ],
}));

template('corporate-011', 'Grid Masterclass', 'corporate', 'energy', 'premium', {
  size: [1800, 1800], added: '2026-12-25', tags: ['flyer', 'energy', 'electricity', 'training', 'webinar', 'photo', 'green', 'square', 'bolt'],
  description: 'A square flyer for an online energy class with one expert.',
  fields: { company: 'Prairie Renewables', eventName: 'Smart Grid Masterclass', topicOne: 'Balancing supply, demand and storage', speakerOne: 'Claire Dubois', role: 'Grid specialist', eventDate: '2027-04-22', eventTime: '18:00', ...ONLINE, note: 'Cameras on, questions welcome.' },
}, () => ({
  background: { fill: '#FFFFFF' },
  elements: [
    S('ellipse', 860, -500, 1700, 1700, '#0E6B48'), S('ellipse', 1010, -400, 1500, 1500, '#128A5B'), S('rect', 0, 1120, 1800, 680, '#0B4F37'), D('dot-grid', 170, 120, 220, { colors: { main: '#128A5B' } }), D('bolt', 1610, 260, 200),
    L_('{{company}}', 110, 230, 760, 48, 'Poppins', '#128A5B', { bold: true, maxLines: 1 }), L_('{{eventName}}', 106, 340, 740, 140, 'Poppins', '#0B4F37', { bold: true, lineHeight: 0.95, maxLines: 3 }), L_('Learn about', 110, 806, 760, 44, 'Poppins', '#1F2937', { bold: true }), L_('{{topicOne}}', 110, 866, 760, 56, 'Poppins', '#128A5B', { bold: true, italic: true, lineHeight: 1.15, maxLines: 3 }),
    S('hexagon', 940, 400, 780, 780, '#FFC933'), S('hexagon', 970, 430, 720, 720, '#FFFFFF'), Photo(1040, 500, 580, 580, 'circle'), T('{{speakerOne}}', 1230, 66, 'Poppins', '#FFFFFF', { cx: 1330, width: 760, bold: true, maxLines: 1 }), T('{{role}}', 1322, 46, 'Poppins', '#FFC933', { cx: 1330, width: 760, maxLines: 1 }),
    D('biz-calendar', 180, 1290, 120, { colors: { main: '#FFFFFF', accent: '#128A5B', light: '#E3F5EC' } }), L_('{{eventDate}}\n{{eventTime}}', 280, 1224, 640, 48, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 1.2, maxLines: 2 }), D('biz-video', 180, 1490, 120, { colors: { main: '#FFFFFF', accent: '#128A5B', light: '#128A5B' } }), L_('Meeting ID: {{meetingId}}\nPasscode: {{passcode}}', 280, 1424, 640, 48, 'Poppins', '#FFFFFF', { lineHeight: 1.2, maxLines: 2 }),
    S('rounded', 110, 1640, 1580, 90, '#FFFFFF', { radius: 45 }), T('{{note}}', 1658, 44, 'Poppins', '#0B4F37', { width: 1500, bold: true, maxLines: 1 }),
  ],
}));

template('corporate-012', 'Cloud & AI Live', 'corporate', 'technology', 'free', {
  ...FLYER, featured: true, tags: ['flyer', 'technology', 'ai', 'cloud', 'software', 'webinar', 'speakers', 'photo', 'purple', 'dark'],
  description: 'Glowing circuit lines and four speakers for a tech webinar or meetup.',
  fields: { company: 'Brightstack Labs', eventName: 'Cloud & AI Live', tagline: 'Practical ideas for busy teams', ...speakers(['Anita Rao', 'AI you can trust'], ['Marcus Bell', 'Lower cloud bills'], ['Claire Dubois', 'Secure by default'], ['Omar Haddad', 'Data people use']), eventDate: '2027-03-17', timeZones: ZONES, ...ONLINE },
}, () => ({
  background: { fill: grad(60, '#150F3A', '#2B1B6B', '#4B2A9B') },
  elements: [
    D('circuit', 350, 450, 1000, { opacity: 0.18 }), D('circuit', 1350, 1500, 1000, { flipX: true, opacity: 0.16 }), D('biz-chip', 195, 185, 150, { colors: { main: '#5EEAD4', accent: '#A78BFA', light: '#150F3A' } }), L_('{{company}}', 310, 150, 1100, 56, 'Poppins', '#5EEAD4', { bold: true, maxLines: 1 }),
    L_('{{eventName}}', 114, 300, 1380, 220, 'Poppins', '#FFFFFF', { bold: true, maxLines: 1, lineHeight: 1 }), L_('{{tagline}}', 122, 530, 1360, 60, 'Poppins', '#D8CCFF', { maxLines: 1 }),
    ...SPEAKERS.flatMap((s, i) => { const x = 110 + (i % 2) * 705; const y = 670 + (i >> 1) * 400; return [S('rounded', x, y, 675, 370, '#FFFFFF', { radius: 40, opacity: 0.1 }), Photo(x + 30, y + 40, 260, 290, 'rounded', { borderColor: '#5EEAD4', borderWidth: 6 }), L_(`{{speaker${s}}}`, x + 325, y + 96, 330, 48, 'Poppins', '#FFFFFF', { bold: true, maxLines: 1 }), L_(`{{topic${s}}}`, x + 325, y + 170, 325, 42, 'Poppins', '#5EEAD4', { maxLines: 3, lineHeight: 1.15 })]; }),
    S('rounded', 110, 1490, 1380, 410, '#FFFFFF', { radius: 40 }), L_('{{eventDate:day}}', 165, 1510, 300, 220, 'Poppins', '#4B2A9B', { bold: true, lineHeight: 1, maxLines: 1 }), L_('{{eventDate:weekday}}\n{{eventDate:month}}', 460, 1546, 360, 50, 'Poppins', '#150F3A', { bold: true, lineHeight: 1.25, maxLines: 2 }), S('rect', 820, 1530, 5, 210, '#CFC3F5'), L_('{{timeZones}}', 860, 1524, 600, 38, 'Poppins', '#150F3A', { lineHeight: 1.26, maxLines: 4 }),
    S('rounded', 150, 1775, 1300, 90, '#2B1B6B', { radius: 45 }), T('Meeting ID: {{meetingId}}   Passcode: {{passcode}}', 1794, 42, 'Poppins', '#FFFFFF', { width: 1220, bold: true, maxLines: 1 }),
  ],
}));

template('corporate-013', 'Developer Day', 'corporate', 'technology', 'premium', {
  size: [2100, 1500], added: '2026-12-25', tags: ['flyer', 'technology', 'software', 'agenda', 'schedule', 'landscape', 'coral', 'modern', 'meetup'],
  description: 'A crisp landscape agenda for a developer day or team offsite. No photos needed.',
  fields: { company: 'Brightstack Labs', eventName: 'Developer Day', message: 'Talks, demos and time to build.', sessionOne: 'Welcome and coffee', timeOne: '9:00', sessionTwo: 'Shipping without fear', timeTwo: '9:45', sessionThree: 'Lunch and demos', timeThree: '12:30', sessionFour: 'Build something small', timeFour: '14:00', eventDate: '2027-05-20', venue: 'The Loft', address: '12 Example Lane, Montreal', rsvp: 'devday@example.com' },
}, () => ({
  background: { fill: '#FFF6F0' },
  elements: [
    S('rect', 0, 0, 980, 1500, '#FF5C47'), D('circuit', 490, 1330, 980, { opacity: 0.16, colors: { main: '#FFFFFF', accent: '#FFFFFF' } }), L_('{{company}}', 110, 120, 780, 50, 'Poppins', '#FFFFFF', { bold: true, maxLines: 1 }), L_('{{eventName}}', 102, 240, 820, 200, 'Poppins', '#FFFFFF', { bold: true, lineHeight: 0.9, maxLines: 2 }), L_('{{message}}', 110, 680, 780, 56, 'Poppins', '#FFFFFF', { lineHeight: 1.2, maxLines: 2 }),
    S('rounded', 110, 1090, 760, 290, '#1B1B2F', { radius: 36 }), L_('{{eventDate}}\n{{venue}}, {{address}}\n{{rsvp}}', 155, 1130, 680, 42, 'Poppins', '#FFFFFF', { lineHeight: 1.3, maxLines: 4 }),
    L_('Agenda', 1090, 120, 880, 90, 'Poppins', '#1B1B2F', { bold: true }),
    ...SPEAKERS.flatMap((s, i) => { const y = 310 + i * 270; return [L_(`{{time${s}}}`, 1090, y, 300, 90, 'Bebas Neue', '#FF5C47', { maxLines: 1 }), L_(`{{session${s}}}`, 1380, y + 6, 620, 56, 'Poppins', '#1B1B2F', { bold: true, maxLines: 2, lineHeight: 1.1 }), ...(i < 3 ? [rule(y + 200, 900, '#F3CFC3', 4, 1540)] : [])]; }),
  ],
}));

template('corporate-014', 'The Year Ahead', 'corporate', 'business', 'premium', {
  ...FLYER, featured: true, alsoIn: ['new-year'], tags: ['flyer', 'business plan', 'leadership', 'webinar', 'speakers', 'photo', 'navy', 'gold', 'white'],
  description: 'Navy and gold ribbons around a lead speaker and four team members.',
  fields: { company: 'Summit & Co', tagline: 'Leadership series', year: '2027', eventName: 'Business Plan', message: 'Clear goals for the year ahead', ...speakers(['Anita Rao', 'Chief executive'], ['Marcus Bell', 'Operations'], ['Claire Dubois', 'Finance'], ['Omar Haddad', 'Sales']), hostName: 'Grace Lin', role: 'People', eventDate: '2027-01-13', timeZones: ZONES, ...ONLINE },
}, () => ({
  background: { fill: grad(90, '#FFFFFF', '#F1F3F8') },
  elements: [
    corner('swoosh-corner', 'tr', 500, 0, { flipX: false }), D('swoosh-corner', 290, 1775, 580, { flipX: true, flipY: true }),
    L_('{{company}}  |  {{tagline}}', 80, 74, 1000, 44, 'Jost', '#14264B', { bold: true, uppercase: true, letterSpacing: 40, maxLines: 1 }), S('rect', 80, 146, 1000, 5, '#D4A24A'),
    T('{{year}}\n{{eventName}}', 190, 210, 'Jost', '#14264B', { bold: true, lineHeight: 0.84, maxLines: 2, width: 1400 }), T('{{message}}', 604, 64, 'Playfair Display', '#14264B', { italic: true, maxLines: 1, width: 1000 }), rule(648, 200, '#D4A24A', 4, 180), rule(648, 200, '#D4A24A', 4, 1420),
    S('rounded', 545, 760, 510, 660, '#FFFFFF', { radius: 48, stroke: '#D4A24A', strokeWidth: 5 }), Photo(600, 810, 400, 400, 'circle', { borderColor: '#14264B', borderWidth: 10 }), T('{{speakerOne}}', 1244, 58, 'Jost', '#14264B', { width: 480, bold: true, maxLines: 1 }), T('{{topicOne}}', 1320, 42, 'Jost', '#8A6420', { width: 480, maxLines: 1 }),
    ...[['{{speakerTwo}}', '{{topicTwo}}', 80, 720], ['{{speakerThree}}', '{{topicThree}}', 1110, 720], ['{{speakerFour}}', '{{topicFour}}', 80, 1100], ['{{hostName}}', '{{role}}', 1110, 1100]].flatMap(([name, role, x, y]) => [S('rounded', x, y, 410, 360, '#FFFFFF', { radius: 40, stroke: '#C5CCDC', strokeWidth: 4 }), Photo(x + 100, y + 24, 210, 210, 'circle', { borderColor: '#14264B', borderWidth: 6 }), T(name, y + 246, 44, 'Jost', '#14264B', { x: x + 15, width: 380, bold: true, maxLines: 1 }), T(role, y + 300, 36, 'Jost', '#8A6420', { x: x + 15, width: 380, maxLines: 1 })]),
    S('rounded', 620, 1510, 900, 420, '#14264B', { radius: 40 }), D('biz-calendar', 700, 1590, 84, { colors: { main: '#FFFFFF', accent: '#D4A24A' } }), L_('{{eventDate}}', 770, 1562, 720, 48, 'Jost', '#FFFFFF', { bold: true, maxLines: 1 }), D('biz-clock', 700, 1705, 84, { colors: { main: '#FFFFFF', accent: '#D4A24A' } }), L_('{{timeZones}}', 770, 1642, 720, 36, 'Jost', '#FFFFFF', { lineHeight: 1.14, maxLines: 4 }), L_('ID: {{meetingId}}   Passcode: {{passcode}}', 660, 1850, 830, 42, 'Jost', '#F0CB82', { bold: true, maxLines: 1 }),
  ],
}));

/* Indian weddings with Ganesha and a mantra ----------------------------------------- */
const BLESSED = { added: '2026-12-26' };
const DEVA = 'Tiro Devanagari Hindi';
const OM_GANESHA = '॥ श्री गणेशाय नमः ॥';
const OM_GAM = 'ॐ गं गणपतये नमः';
const VAKRATUNDA = 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥';
const MANGALAM = 'मङ्गलं भगवान् विष्णुः मङ्गलं गरुडध्वजः ।\nमङ्गलं पुण्डरीकाक्षः मङ्गलायतनो हरिः ॥';
/** Ganesha as gold line art, for a background of the given colour. */
const lineArt = (paper, gold = '#E3B04B') => ({ main: paper, accent: paper, light: paper, cloth: paper, line: gold, gem: gold });

template('wedding-007', 'Maroon Medallion', 'wedding', 'indian', 'premium', {
  ...BLESSED, featured: true, size: [2100, 900], alsoIn: ['reception', 'engagement'], tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'maroon', 'gold', 'damask', 'two page', 'landscape', 'hindi'],
  description: 'Ganesha in a gold medallion on maroon damask, with a cream page inside for the invitation.',
  fields: { brideName: 'Meera', groomName: 'Karan', brideParents: 'Mrs Lata and Mr Suresh Iyer', groomParents: 'Mrs Neeta and Mr Prakash Mehta', eventDate: '2027-11-21', eventTime: '19:00', venue: 'Lotus Court', address: 'MG Road, Pune', rsvp: 'Iyer family, 98765 00000' },
}, () => {
  const background = { fill: glow('#7F1830', '#560C1E'), pattern: { id: 'damask', color: '#A33A50', scale: 0.62, opacity: 0.42 } };
  const bands = () => [D('scroll-band', 160, 450, 150), D('scroll-band', 1940, 450, 150)];
  return {
    background,
    elements: [
      ...bands(), D('medallion', 1050, 450, 700), D('ganesha', 1050, 448, 420, { colors: lineArt('#5B0F22', '#EFC568') }),
      T('शुभ', 300, 190, 'Rozha One', GOLD, { cx: 480, width: 440, lineHeight: 1.1, maxLines: 1 }), T('{{brideName}}', 545, 66, 'Cormorant Garamond', '#F6D98F', { cx: 480, width: 420, italic: true, maxLines: 1 }),
      T('विवाह', 300, 190, 'Rozha One', GOLD, { cx: 1620, width: 460, lineHeight: 1.1, maxLines: 1 }), T('{{groomName}}', 545, 66, 'Cormorant Garamond', '#F6D98F', { cx: 1620, width: 420, italic: true, maxLines: 1 }),
    ],
    otherPage: {
      background,
      elements: [
        ...bands(), S('rounded', 290, 50, 1520, 800, '#FFF8E9', { radius: 26 }), B('double', 72, '#B8862F', 4, { x: 312, width: 1476 }),
        D('ganesha', 1050, 176, 124, { colors: { main: '#D9A23B', line: '#6B1220' } }), T(OM_GANESHA, 250, 42, DEVA, '#8E1B2E', { width: 1100 }),
        T('{{brideParents}}\nrequest the honour of your presence at the wedding of their daughter', 314, 36, 'Cormorant Garamond', '#4A2328', { bold: true, width: 1300, lineHeight: 1.2 }),
        T('{{brideName}}', 412, 104, 'Great Vibes', '#8E1B2E', { cx: 720, width: 600, maxLines: 1, lineHeight: 1.1 }), T('with', 446, 44, 'Cormorant Garamond', '#B8862F', { italic: true, width: 160 }), T('{{groomName}}', 412, 104, 'Great Vibes', '#8E1B2E', { cx: 1380, width: 600, maxLines: 1, lineHeight: 1.1 }),
        T('son of {{groomParents}}', 528, 36, 'Cormorant Garamond', '#4A2328', { bold: true, width: 1300, maxLines: 1 }),
        D('divider', 1050, 602, 360, { colors: { main: '#B8862F' } }),
        T('{{eventDate}}, {{eventTime}}', 632, 44, 'Cormorant Garamond', '#8E1B2E', { bold: true, width: 1300, maxLines: 1 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 690, 36, 'Cormorant Garamond', '#4A2328', { bold: true, width: 1300, lineHeight: 1.2 }),
      ],
    },
  };
});

template('wedding-008', 'Ivory Blessing', 'wedding', 'indian', 'free', {
  ...BLESSED, size: [2100, 900], alsoIn: ['engagement', 'reception'], tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'ivory', 'cream', 'gold', 'two page', 'landscape', 'elegant'],
  description: 'A soft ivory card with a gold Ganesha on the front and room for both families inside.',
  fields: { brideName: 'Nandini', groomName: 'Aditya', brideParents: 'Mrs Uma and Mr Ramesh Rao', groomParents: 'Mrs Geeta and Mr Anil Kulkarni', eventDate: '2028-02-06', eventTime: '10:30', venue: 'Chandan Hall', address: 'Temple Street, Bengaluru', rsvp: 'Rao family, 98765 00001' },
}, () => {
  const background = { fill: glow('#FFFBF2', '#F5E9D0'), pattern: { id: 'damask', color: '#E3CFA3', scale: 0.7, opacity: 0.3 } };
  return {
    background,
    elements: [
      S('rect', 690, 0, 720, 900, grad(90, '#FFF9EA', '#F4E2B8', '#FFF9EA')), ...[690, 706, 1394, 1410].map((x, i) => S('rect', x - (i % 3 ? 1 : 4), 0, i % 3 ? 3 : 8, 900, GOLD_DEEP)),
      D('ganesha', 1050, 395, 540, { colors: { main: '#EBC878', accent: '#FBE9BF', light: '#FFFDF6', cloth: '#D9A23B', line: '#8F6420', gem: '#B3532E' } }), T(OM_GAM, 756, 58, DEVA, '#8F6420', { width: 660, maxLines: 1 }),
      T('{{brideName}}', 350, 130, 'Great Vibes', '#9A6B1F', { cx: 350, width: 600, maxLines: 1, lineHeight: 1.2 }), T('{{groomName}}', 350, 130, 'Great Vibes', '#9A6B1F', { cx: 1750, width: 600, maxLines: 1, lineHeight: 1.2 }),
      D('divider', 350, 560, 380, { colors: { main: '#B8862F' } }), D('divider', 1750, 560, 380, { colors: { main: '#B8862F' } }),
    ],
    otherPage: {
      background,
      elements: [
        S('rect', 700, 0, 700, 900, grad(90, '#FFF9EA', '#F8EACB', '#FFF9EA')), ...[700, 1400].map((x) => S('rect', x - 3, 0, 6, 900, GOLD_DEEP)),
        D('ganesha', 1050, 120, 150, { colors: { main: '#EBC878', accent: '#FBE9BF', cloth: '#D9A23B', line: '#8F6420', gem: '#B3532E' } }),
        T('The wedding of', 222, 42, 'Cormorant Garamond', '#6B5230', { bold: true, italic: true, width: 640 }), T('{{brideName}}\n& {{groomName}}', 280, 116, 'Great Vibes', '#9A6B1F', { width: 650, lineHeight: 1.02, maxLines: 2 }),
        T('{{eventDate}}\n{{eventTime}}', 570, 48, 'Cormorant Garamond', '#6B5230', { bold: true, width: 640, lineHeight: 1.2 }), T('{{venue}}\n{{address}}', 706, 42, 'Cormorant Garamond', '#6B5230', { bold: true, width: 640, lineHeight: 1.2, maxLines: 3 }),
        ...[[350, "Bride's family", '{{brideParents}}\ninvite you to bless the marriage of their daughter', '{{brideName}}'], [1750, "Groom's family", '{{groomParents}}\ninvite you to bless the marriage of their son', '{{groomName}}']].flatMap(([cx, head, body, who]) => [
          caps(head, 230, 34, 'Cormorant Garamond', '#9A6B1F', { bold: true, cx, width: 580 }), T(body, 316, 40, 'Cormorant Garamond', '#6B5230', { bold: true, cx, width: 610, lineHeight: 1.25 }), T(who, 500, 104, 'Great Vibes', '#9A6B1F', { cx, width: 560, maxLines: 1, lineHeight: 1.2 }),
        ]),
        T('RSVP {{rsvp}}', 760, 38, 'Cormorant Garamond', '#6B5230', { bold: true, cx: 350, width: 580, maxLines: 1 }), T(OM_GANESHA, 752, 44, DEVA, '#9A6B1F', { cx: 1750, width: 580, maxLines: 1 }),
      ],
    },
  };
});

template('wedding-009', 'Sindoor & Gold', 'wedding', 'indian', 'premium', {
  ...BLESSED, featured: true, size: [2100, 1500], alsoIn: ['reception'], tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'red', 'gold', 'mandala', 'landscape', 'white'],
  description: 'A sindoor red panel with a sweeping gold Ganesha beside a calm white page.',
  fields: { brideName: 'Tara', groomName: 'Rohan', hostName: 'The Verma and Kapoor families', eventDate: '2027-12-11', eventTime: '18:00', venue: 'Raj Bagh', address: 'Station Road, Jaipur', rsvp: '98765 00002' },
}, () => ({
  background: { fill: '#FFFCF5', pattern: { id: 'damask', color: '#EAD9B4', scale: 0.8, opacity: 0.2 } },
  elements: [
    D('mandala-lace', 2090, 1490, 720, { opacity: 0.7, colors: { main: '#D9B56A', accent: '#E8CF95' } }),
    S('rect', 0, 0, 900, 1500, grad(80, '#B3202E', '#8E1424')), D('mandala-lace', 0, 0, 760), D('mandala-lace', 0, 1500, 760),
    D('ganesha-strokes', 510, 730, 640, { colors: { main: GOLD, gem: '#F6D98F' } }), S('rect', 892, 0, 14, 1500, GOLD), T(OM_GANESHA, 1220, 60, DEVA, '#F6D98F', { cx: 520, width: 620, maxLines: 1 }),
    T('ॐ', 120, 130, DEVA, '#B3202E', { cx: 1500, width: 300, lineHeight: 1.2 }), T('{{hostName}}\ninvite you to the wedding of', 318, 54, 'Cormorant Garamond', '#5D2A2A', { bold: true, cx: 1500, width: 1000, lineHeight: 1.25 }),
    T('{{brideName}}', 490, 210, 'Great Vibes', '#A81C2B', { cx: 1500, width: 1060, maxLines: 1, lineHeight: 1.1 }), T('&', 728, 90, 'Cormorant Garamond', '#B8862F', { cx: 1500, width: 200, italic: true, lineHeight: 1 }), T('{{groomName}}', 810, 210, 'Great Vibes', '#A81C2B', { cx: 1500, width: 1060, maxLines: 1, lineHeight: 1.1 }),
    D('divider', 1500, 1084, 520, { colors: { main: '#B8862F' } }),
    T('{{eventDate}}\n{{eventTime}} onwards', 1128, 58, 'Cormorant Garamond', '#A81C2B', { bold: true, cx: 1500, width: 1000, lineHeight: 1.2 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1284, 50, 'Cormorant Garamond', '#5D2A2A', { bold: true, cx: 1500, width: 1000, lineHeight: 1.25 }),
  ],
}));

template('wedding-010', 'Lotus Darbar', 'wedding', 'indian', 'premium', {
  ...BLESSED, featured: true, alsoIn: ['reception'], tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'red', 'gold', 'lotus', 'elephant', 'mandala', 'two page', 'royal'],
  description: 'Ganesha beneath a lobed palace arch, with golden lotuses above and elephants below. Two pages.',
  fields: { brideName: 'Ishita', groomName: 'Arjun', brideParents: 'Mrs Rekha and Mr Mohan Desai', groomParents: 'Mrs Kavita and Mr Vinod Joshi', eventDate: '2027-11-28', eventTime: '18:30', venue: 'Kamal Mahal', address: 'Lake View Road, Udaipur', rsvp: 'Desai family, 98765 00003' },
}, () => {
  const background = { fill: glow('#A81C2B', '#7A1020') };
  const YELLOW = { main: '#F2B632', dark: '#D98E1F', accent: '#FFE08A', leaf: '#5B8C5A' };
  const frame = () => [
    D('mandala-lace', 0, 1130, 900, { opacity: 0.75 }), D('mandala-lace', 1500, 1130, 900, { opacity: 0.75 }), D('lobed-arch', 750, 1070, 1260, { colors: { main: '#8E1424' } }),
    D('lotus', 750, 118, 250, { colors: YELLOW }), D('lotus', 486, 186, 190, { colors: YELLOW, angle: -12 }), D('lotus', 1014, 186, 190, { colors: YELLOW, angle: 12 }),
  ];
  const GOLDEN = { main: '#E3B04B', dark: '#B07A22', accent: '#B3202E', gold: '#FBE3A0', light: '#FFF6DC' };
  return {
    background,
    elements: [
      ...frame(), D('ganesha', 750, 730, 640, { colors: { line: '#6B0F1C' } }), T(VAKRATUNDA, 1130, 52, DEVA, '#F6D98F', { width: 1040, lineHeight: 1.45 }),
      T('Shubh Vivah', 1310, 84, 'Cormorant Garamond', '#FFFFFF', { italic: true, width: 900, maxLines: 1 }), T('{{brideName}} & {{groomName}}', 1420, 150, 'Great Vibes', GOLD, { width: 1020, maxLines: 1, lineHeight: 1.15 }),
      D('elephant', 420, 1795, 440, { colors: GOLDEN }), D('elephant', 1080, 1795, 440, { flipX: true, colors: GOLDEN }), D('kalash', 750, 1815, 190),
    ],
    otherPage: {
      background,
      elements: [
        ...frame(), T(OM_GANESHA, 420, 62, DEVA, '#F6D98F', { width: 900, maxLines: 1 }),
        T('{{brideParents}}\nrequest the honour of your presence at the wedding of their daughter', 530, 52, 'Cormorant Garamond', '#FFF3DC', { bold: true, width: 980, lineHeight: 1.25 }),
        T('{{brideName}}', 745, 180, 'Great Vibes', GOLD, { width: 1000, maxLines: 1, lineHeight: 1.1 }), T('with', 946, 60, 'Cormorant Garamond', '#F6D98F', { italic: true }), T('{{groomName}}', 1010, 180, 'Great Vibes', GOLD, { width: 1000, maxLines: 1, lineHeight: 1.1 }),
        T('son of {{groomParents}}', 1220, 52, 'Cormorant Garamond', '#FFF3DC', { bold: true, width: 980, lineHeight: 1.2 }), D('divider', 750, 1366, 560, { colors: { main: '#E3B04B' } }),
        T('{{eventDate}}\n{{eventTime}}', 1410, 62, 'Cormorant Garamond', '#F6D98F', { bold: true, width: 980, lineHeight: 1.2 }), T('{{venue}}\n{{address}}', 1580, 54, 'Cormorant Garamond', '#FFF3DC', { bold: true, width: 980, lineHeight: 1.2 }), T('RSVP {{rsvp}}', 1740, 48, 'Cormorant Garamond', '#F6D98F', { bold: true, width: 980, maxLines: 1 }),
        D('lotus', 750, 1885, 200, { colors: YELLOW }),
      ],
    },
  };
});

const FUNCTIONS = { eventOne: 'Haldi', eventTwo: 'Mehndi', eventThree: 'Sangeet', eventFour: 'Wedding' };
template('wedding-011', 'Marigold Mangal', 'wedding', 'indian', 'free', {
  ...BLESSED, featured: true, alsoIn: ['haldi', 'mehndi', 'sangeet'], tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'marigold', 'orange', 'cream', 'programme', 'functions', 'two page', 'traditional'],
  description: 'A colourful Ganesha under a marigold toran, with a second page for haldi, mehndi, sangeet and wedding.',
  fields: { brideName: 'Riya', groomName: 'Dev', hostName: 'The Patel and Shah families', ...FUNCTIONS, whenOne: 'Friday 3 December, 9 AM, Patel residence', whenTwo: 'Friday 3 December, 5 PM, Garden Court', whenThree: 'Saturday 4 December, 7 PM, Garden Court', whenFour: 'Sunday 5 December, 10 AM, Shree Hall', eventDate: '2027-12-05', address: 'Shree Hall, Ring Road, Ahmedabad', rsvp: 'Patel family, 98765 00004' },
}, () => {
  const background = { fill: glow('#FFFBEF', '#FDE9C2'), pattern: { id: 'buti', color: '#E8A93A', scale: 0.9, opacity: 0.13 } };
  const frame = () => [B('double', 60, '#C8772A', 5), D('toran', 750, 262, 1560)];
  return {
    background,
    elements: [
      ...frame(), D('ganesha', 750, 800, 760), T(VAKRATUNDA, 1290, 56, DEVA, '#9C2A1C', { width: 1220, lineHeight: 1.45 }),
      T('{{brideName}} & {{groomName}}', 1490, 190, 'Great Vibes', '#B3202E', { width: 1260, maxLines: 1, lineHeight: 1.15 }), T('{{eventDate}}', 1730, 62, 'Playfair Display', '#7A3B12', { bold: true, maxLines: 1 }),
      T('{{hostName}}\nwith the blessings of our elders', 1830, 48, 'Playfair Display', '#7A3B12', { italic: true, width: 860, lineHeight: 1.3 }), D('diya', 230, 1885, 190), D('diya', 1270, 1885, 190),
    ],
    otherPage: {
      background,
      elements: [
        ...frame(), D('ganesha', 750, 590, 330), T('{{hostName}} invite you to celebrate the wedding of', 810, 50, 'Playfair Display', '#7A3B12', { italic: true, width: 1160, lineHeight: 1.25, maxLines: 2 }), T('{{brideName}} & {{groomName}}', 950, 140, 'Great Vibes', '#B3202E', { width: 1200, maxLines: 1, lineHeight: 1.15 }),
        ...[['One', '#F2B632', 'haldi-bowl'], ['Two', '#6E9B4B', 'henna-hand'], ['Three', '#C2387A', 'dhol'], ['Four', '#B3202E', 'kalash']].flatMap(([k, c, icon], i) => {
          const y = 1160 + i * 172;
          return [S('rounded', 190, y, 1120, 152, '#FFFFFF', { radius: 30, stroke: c, strokeWidth: 4 }), D(icon, 280, y + 76, icon === 'henna-hand' ? 74 : icon === 'kalash' ? 88 : 116), T(`{{event${k}}}`, y + 14, 58, 'Playfair Display', '#8E1B2E', { bold: true, x: 390, width: 880, align: 'left', maxLines: 1 }), T(`{{when${k}}}`, y + 88, 44, 'Playfair Display', '#5D3A1A', { x: 390, width: 890, align: 'left', maxLines: 1 })];
        }),
        T('{{address}}\nRSVP {{rsvp}}', 1866, 46, 'Playfair Display', '#7A3B12', { bold: true, lineHeight: 1.3 }),
      ],
    },
  };
});

template('wedding-012', 'Peacock Mandap', 'wedding', 'indian', 'premium', {
  ...BLESSED, alsoIn: ['reception', 'sangeet'], tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'teal', 'peacock', 'gold', 'bells', 'two page', 'modern'],
  description: 'Gold brush-stroke Ganesha and temple bells on peacock teal, with the Mangalam mantra. Two pages.',
  fields: { brideName: 'Kavya', groomName: 'Nikhil', brideParents: 'Mrs Sudha and Mr Hari Nair', groomParents: 'Mrs Asha and Mr Vijay Menon', eventDate: '2028-01-23', eventTime: '09:30', venue: 'Mayur Mandap', address: 'Marine Drive, Kochi', rsvp: 'Nair family, 98765 00005' },
}, () => {
  const background = { fill: glow('#0F6B6B', '#07383F'), pattern: { id: 'jaali', color: '#E3B04B', scale: 0.8, opacity: 0.09 } };
  const frame = () => [B('palace', 60, '#D9A23B', 5), D('mandala-lace', 750, 2260, 1000, { opacity: 0.5 })];
  return {
    background,
    elements: [
      ...frame(), D('temple-bells', 250, 300, 250), D('temple-bells', 1250, 300, 250, { flipX: true }), D('ganesha-strokes', 750, 590, 640, { colors: { main: GOLD, gem: '#F2A93B' } }),
      T(MANGALAM, 1080, 56, DEVA, '#F6D98F', { width: 1200, lineHeight: 1.45 }), T('{{brideName}}', 1275, 190, 'Great Vibes', '#FFFFFF', { maxLines: 1, lineHeight: 1.1 }), T('weds', 1482, 56, 'Cormorant Garamond', '#F6D98F', { italic: true, width: 300 }), T('{{groomName}}', 1540, 190, 'Great Vibes', '#FFFFFF', { maxLines: 1, lineHeight: 1.1 }),
      D('peacock-feather', 210, 1690, 190, { angle: -18 }), D('peacock-feather', 1290, 1690, 190, { angle: 18, flipX: true }),
    ],
    otherPage: {
      background,
      elements: [
        ...frame(), D('ganesha', 750, 400, 370, { colors: { ...lineArt('#0D5C5E', '#E9C06A') } }), T(OM_GAM, 640, 58, DEVA, '#F6D98F', { maxLines: 1 }),
        T('{{brideParents}}\nand {{groomParents}}\ninvite you to the wedding of', 744, 54, 'Cormorant Garamond', '#FFFFFF', { bold: true, width: 1120, lineHeight: 1.25, maxLines: 3 }), T('{{brideName}} & {{groomName}}', 980, 160, 'Great Vibes', GOLD, { width: 1240, maxLines: 1, lineHeight: 1.15 }),
        D('divider', 750, 1220, 600, { colors: { main: '#E3B04B' } }), T('{{eventDate}}\n{{eventTime}}', 1270, 68, 'Cormorant Garamond', '#F6D98F', { bold: true, lineHeight: 1.2 }), T('{{venue}}\n{{address}}', 1460, 58, 'Cormorant Garamond', '#FFFFFF', { bold: true, lineHeight: 1.2 }), T('RSVP {{rsvp}}', 1640, 52, 'Cormorant Garamond', '#F6D98F', { bold: true, maxLines: 1 }),
      ],
    },
  };
});

template('wedding-013', 'Shubh Vivah Patrika', 'wedding', 'indian', 'free', {
  ...BLESSED, featured: true, tags: ['indian', 'hindu', 'ganesha', 'ganpati', 'mantra', 'hindi', 'patrika', 'kankotri', 'lagna patrika', 'yellow', 'red', 'two page', 'traditional', 'शुभ विवाह', 'विवाह पत्रिका'],
  description: 'A traditional wedding card written fully in Hindi, with Ganesha, mantras, muhurat and both families.',
  fields: { brideName: 'सौ. कां. पूजा', groomName: 'चि. राहुल', brideParents: 'श्रीमती सुनीता एवं श्री महेश शर्मा', groomParents: 'श्रीमती रेखा एवं श्री अशोक वर्मा', dateWords: 'रविवार, 12 दिसंबर 2027', muhurat: 'सायं 7:15 बजे', venue: 'मंगलम् भवन', address: 'गांधी मार्ग, इंदौर', rsvp: 'शर्मा परिवार, 98765 00006' },
}, () => {
  const background = { fill: glow('#FFE9A8', '#F7C64B'), pattern: { id: 'jaali', color: '#C8372D', scale: 0.7, opacity: 0.08 } };
  const RED = '#A81C1C';
  const frame = () => [B('double', 56, RED, 6), D('marigold-string', 190, 350, 200), D('marigold-string', 1310, 350, 200, { flipX: true })];
  return {
    background,
    elements: [
      ...frame(), T(OM_GANESHA, 140, 66, DEVA, RED, { width: 800, maxLines: 1 }), D('ganesha', 750, 660, 700, { colors: { main: '#F0A73A', cloth: '#C8372D' } }), T(VAKRATUNDA, 1110, 56, DEVA, '#7A1414', { width: 1200, lineHeight: 1.45 }),
      T('शुभ विवाह', 1290, 190, 'Rozha One', RED, { lineHeight: 1.15, maxLines: 1 }), T('{{brideName}}', 1540, 116, 'Yatra One', '#7A1414', { maxLines: 1, lineHeight: 1.15 }), T('संग', 1682, 58, DEVA, RED, { width: 300 }), T('{{groomName}}', 1758, 116, 'Yatra One', '#7A1414', { maxLines: 1, lineHeight: 1.15 }),
      D('kalash', 240, 1850, 210), D('kalash', 1260, 1850, 210),
    ],
    otherPage: {
      background,
      elements: [
        ...frame(), D('ganesha', 750, 330, 330, { colors: { main: '#F0A73A', cloth: '#C8372D' } }), T(MANGALAM, 550, 50, DEVA, RED, { width: 1160, lineHeight: 1.45 }),
        T('{{brideParents}}\nकी सुपुत्री', 750, 56, DEVA, '#5D1A12', { width: 1180, lineHeight: 1.35 }), T('{{brideName}}', 905, 120, 'Yatra One', RED, { maxLines: 1, lineHeight: 1.15 }), T('का शुभ विवाह', 1056, 56, DEVA, '#5D1A12'), T('{{groomName}}', 1130, 112, 'Yatra One', RED, { maxLines: 1, lineHeight: 1.15 }),
        T('सुपुत्र {{groomParents}}\nके साथ होना निश्चित हुआ है।', 1304, 56, DEVA, '#5D1A12', { width: 1180, lineHeight: 1.35 }), D('divider', 750, 1480, 560, { colors: { main: RED } }),
        T('{{dateWords}}\nशुभ मुहूर्त: {{muhurat}}', 1520, 62, DEVA, RED, { lineHeight: 1.35 }), T('{{venue}}, {{address}}', 1706, 56, DEVA, '#5D1A12', { width: 1160, maxLines: 1 }), T('आप सपरिवार सादर आमंत्रित हैं।\n{{rsvp}}', 1800, 52, DEVA, '#5D1A12', { width: 1100, lineHeight: 1.4 }),
      ],
    },
  };
});

/* Winter greetings -------------------------------------------------------------------- */
template('christmas-005', 'Lantern Night', 'christmas', 'greeting', 'free', {
  ...BLESSED, featured: true, size: [1500, 1875], alsoIn: ['new-year'], tags: ['christmas', 'xmas', 'holiday', 'happy holidays', 'greeting card', 'pine', 'lantern', 'navy', 'gold', 'snow', 'winter'],
  description: 'Snowy pine, gold baubles and a glowing lantern above a sleeping village.',
  fields: { eventName: 'Happy Holidays', message: 'May your home be warm, your table full and your days bright.', hostName: 'With love, the Bennett family' },
}, () => ({
  background: { fill: grad(90, '#101B3A', '#1D2F5C', '#2C4478') },
  elements: [
    D('snowfall', 750, 450, 1500, { opacity: 0.5 }), D('snowy-village', 750, 1500, 1540), S('ellipse', 210, 330, 1080, 1010, { type: 'radial', angle: 0, stops: [{ offset: 0, color: '#FFF8E6' }, { offset: 0.72, color: '#FFF3D6' }, { offset: 1, color: '#F6DFAB' }] }), S('ellipse', 236, 356, 1028, 958, 'rgba(255,255,255,0)', { stroke: '#C99A45', strokeWidth: 5 }),
    D('string-lights', 750, 90, 1560), corner('winter-bough', 'tl', 760, 20), corner('winter-bough', 'tr', 640, 20), D('gold-bauble', 1235, 420, 190), D('gold-bauble', 1080, 260, 130, { colors: { main: '#B3202E', accent: '#F6D98F', dark: '#6B1220' } }),
    T('{{eventName}}', 540, 206, 'Great Vibes', GOLD_DEEP, { width: 900, lineHeight: 0.98, maxLines: 2 }), D('divider', 750, 1024, 460, { colors: { main: '#B8862F' } }), T('{{message}}', 1056, 54, 'Cormorant Garamond', '#24365F', { bold: true, width: 760, lineHeight: 1.2, maxLines: 3 }),
    D('candle-lantern', 1240, 1560, 330), T('{{hostName}}', 1760, 64, 'Cormorant Garamond', '#24365F', { bold: true, italic: true, x: 90, width: 940, maxLines: 1 }),
  ],
}));

template('christmas-006', 'Velvet & Pine', 'christmas', 'greeting', 'premium', {
  ...BLESSED, size: [2100, 1500], alsoIn: ['new-year'], tags: ['christmas', 'xmas', 'season greetings', 'greeting card', 'holiday', 'pine', 'burgundy', 'cream', 'gold', 'landscape', 'winter'],
  description: 'Snow-dusted pine and a velvet bow on warm cream, with gold baubles on burgundy.',
  fields: { eventName: "Season's Greetings", message: 'Wishing you peace, good company and a bright year ahead.', hostName: 'From all of us at the Moore house' },
}, () => ({
  background: { fill: grad(20, '#7A1428', '#560C1E'), pattern: { id: 'damask', color: '#A33A50', scale: 0.7, opacity: 0.3 } },
  elements: [
    S('rounded', 150, 150, 1800, 1200, '#FFFAEE', { radius: 22 }), B('double', 182, '#C99A45', 5), corner('winter-bough', 'tl', 880, 10), corner('winter-bough', 'br', 880, 10),
    D('gold-bauble', 1700, 265, 220), D('gold-bauble', 1500, 180, 150, { colors: { main: '#8E1B2E', accent: '#F6D98F', dark: '#5B0F22' } }),
    T('{{eventName}}', 520, 220, 'Great Vibes', '#8E1B2E', { width: 1400, maxLines: 1, lineHeight: 1.15 }), D('divider', 1050, 830, 520, { colors: { main: '#B8862F' } }), T('{{message}}', 880, 66, 'Cormorant Garamond', '#4A2328', { bold: true, width: 1000, lineHeight: 1.2, maxLines: 2 }), T('{{hostName}}', 1100, 58, 'Cormorant Garamond', '#9A6B1F', { bold: true, italic: true, width: 1000, maxLines: 1 }),
  ],
}));

/* School events and posters --------------------------------------------------------------- */
const POSTER = { added: '2026-12-26', size: [1500, 1875] };
const INK = '#1F2430';
/** A soft patch of light that fades to nothing. */
const light = (cx, cy, r, main, opacity = 0.8) => D('soft-light', cx, cy, 2 * r, { colors: { main }, opacity });

template('christmas-007', 'Reel Christmas', 'christmas', 'party', 'free', {
  ...POSTER, featured: true, alsoIn: ['school', 'party'], tags: ['christmas', 'xmas', 'movie night', 'film', 'cinema', 'clapperboard', 'navy', 'school', 'flyer', 'poster'],
  description: 'A clapperboard hung with snowy pine and baubles, for a festive film night.',
  fields: { tagline: 'A Christmas', eventName: 'Movie Night', eventDate: '2027-12-09', eventTime: '18:30', venue: 'School theatre', note: 'Bring a blanket. Popcorn is on us!' },
}, () => ({
  background: { fill: grad(80, '#18224A', '#26336B') },
  elements: [
    D('snowfall', 750, 470, 1500, { opacity: 0.35 }), D('snowfall', 750, 1400, 1500, { flipX: true, opacity: 0.35 }), D('clapperboard', 750, 890, 1240),
    T('{{tagline}}', 690, 130, 'Great Vibes', '#F6E3AC', { maxLines: 1, lineHeight: 1.1, width: 1100 }), T('{{eventName}}', 826, 180, 'Limelight', '#FFFFFF', { uppercase: true, lineHeight: 0.98, width: 1100, maxLines: 2 }),
    T('{{eventDate}}, {{eventTime}}\n{{venue}}', 1270, 56, 'Jost', '#FFFFFF', { bold: true, width: 1120, lineHeight: 1.3 }), T('{{note}}', 1640, 58, 'Jost', '#F6E3AC', { x: 110, width: 640, align: 'left', lineHeight: 1.2, maxLines: 2 }),
    corner('winter-bough', 'tl', 620, 30), corner('winter-bough', 'br', 640, 30), D('gold-bauble', 1330, 200, 170), D('gold-bauble', 1130, 120, 120, { colors: { main: '#C2263E', accent: '#F6D98F', dark: '#6B1220' } }),
  ],
}));

template('school-001', 'Spirit Week Stamp', 'school', 'spirit week', 'free', {
  ...POSTER, featured: true, alsoIn: ['christmas'], tags: ['school', 'spirit week', 'christmas', 'santa hat', 'candy cane', 'postage stamp', 'red', 'flyer', 'poster', 'dress up'],
  description: 'A giant postage stamp with a Santa hat and candy cane, listing a theme for every day.',
  fields: { dateWords: '13 to 17 December', eventName: 'Spirit Week', program: 'Monday: cosy pyjamas\nTuesday: red and green\nWednesday: silly socks\nThursday: ugly sweaters\nFriday: festive hats' },
}, () => ({
  background: { fill: '#8E1420', pattern: { id: 'stripes', color: '#6E0D17', scale: 1.5, opacity: 0.75 } },
  elements: [
    D('stamp-frame', 750, 937, 1260), D('postmark', 1140, 1590, 400, { angle: -8, opacity: 0.8 }), D('santa-hat', 1185, 210, 560, { angle: 16 }), D('candy-cane', 235, 1440, 310, { angle: -8 }),
    T('{{dateWords}}', 390, 74, 'Playfair Display', INK, { width: 980, maxLines: 1 }), T('{{eventName}}', 480, 244, 'Playfair Display', INK, { uppercase: true, lineHeight: 0.98, width: 1080, maxLines: 2 }),
    T('{{program}}', 1080, 58, 'Playfair Display', INK, { x: 440, width: 860, align: 'left', lineHeight: 1.36, maxLines: 6 }),
  ],
}));

template('school-002', 'Bead Notice', 'school', 'notice', 'free', {
  ...POSTER, alsoIn: ['party'], tags: ['school', 'game', 'beads', 'notice', 'cancelled', 'postponed', 'wood', 'orange', 'teal', 'flyer', 'poster'],
  description: 'Bold white letters over bright wooden beads, with a banner for news such as cancelled, postponed or sold out.',
  fields: { eventName: 'Bead Relay', note: 'Postponed', message: 'A new date is coming soon. Tickets you already have stay valid.' },
}, () => ({
  background: { fill: grad(90, '#B08A66', '#93704F'), pattern: { id: 'wood', color: '#5F432C', scale: 1.3, opacity: 0.4 } },
  elements: [
    D('beads', 760, 800, 1280), T('{{eventName}}', 330, 540, 'Bebas Neue', '#FFFFFF', { uppercase: true, lineHeight: 0.86, width: 1380, maxLines: 2 }),
    S('rect', 390, 822, 720, 128, '#D9434E', { angle: 3 }), T('{{note}}', 838, 92, 'Bebas Neue', '#FFFFFF', { uppercase: true, letterSpacing: 40, angle: 3, width: 680, lineHeight: 1.1, maxLines: 1 }),
    S('rounded', 150, 1580, 1200, 190, '#3C2616', { radius: 30, opacity: 0.75 }), T('{{message}}', 1604, 58, 'Jost', '#FFFFFF', { width: 1100, lineHeight: 1.2, maxLines: 2 }),
  ],
}));

template('school-003', 'Pinboard Game Day', 'school', 'games', 'premium', {
  ...POSTER, featured: true, alsoIn: ['party'], tags: ['school', 'game', 'sign up', 'qr code', 'pinboard', 'cork', 'lined paper', 'flowers', 'retro', 'colourful', 'flyer', 'poster'],
  description: 'A clipped sheet of lined paper on a cork board with puffy flowers and a frame for your sign-up QR code.',
  fields: { tagline: 'Come and play the...', eventName: 'Bead Game', dateWords: 'Wednesday 16 December', callToAction: 'Sign up here!', detailOne: 'All grades welcome', price: 'Only $2 to play', venue: 'Main gym, at lunch' },
}, () => ({
  background: { fill: '#CFA26D', pattern: { id: 'cork', color: '#8A5A2C', scale: 1, opacity: 0.7 } },
  elements: [
    D('puffy-flower', 90, 330, 330, { colors: { main: '#F6E27A', dark: '#D9BC3C', accent: '#FFFFFF' } }), D('lined-paper', 750, 930, 1300),
    T('{{tagline}}', 340, 110, 'Caveat', INK, { bold: true, width: 1050, maxLines: 1 }), T('{{eventName}}', 480, 300, 'Bebas Neue', INK, { uppercase: true, width: 1130, lineHeight: 0.95, maxLines: 1 }), T('{{dateWords}}', 800, 110, 'Caveat', '#B3202E', { bold: true, width: 1050, maxLines: 1 }),
    T('{{callToAction}}', 1000, 92, 'Caveat', INK, { bold: true, x: 215, width: 700, align: 'left', maxLines: 1 }), S('rounded', 215, 1130, 420, 420, '#FFFFFF', { radius: 18, stroke: INK, strokeWidth: 6 }), Photo(240, 1155, 370, 370, 'none'),
    T('{{detailOne}}\n{{price}}\n{{venue}}', 1165, 82, 'Caveat', INK, { bold: true, x: 700, width: 580, align: 'left', lineHeight: 1.45, maxLines: 4 }),
    D('puffy-flower', 300, 90, 300, { colors: { main: '#B58BE0', dark: '#8A5FBC', accent: '#F6C64E' } }), D('puffy-flower', 60, 90, 260, { colors: { main: '#A9CF7A', dark: '#7FAA4C', accent: '#FFFFFF' } }), D('puffy-flower', 1400, 860, 300, { colors: { main: '#56BDB2', dark: '#2E8F86', accent: '#F6C64E' } }),
    D('puffy-flower', 1130, 1740, 420), D('puffy-flower', 1440, 1590, 270, { colors: { main: '#F0665C', dark: '#C23F38', accent: '#FFE9A8' } }),
  ],
}));

template('graduation-003', 'Pancake Send-Off', 'graduation', 'breakfast', 'free', {
  ...POSTER, featured: true, alsoIn: ['school', 'party'], tags: ['graduation', 'grad', 'breakfast', 'pancakes', 'brunch', 'school', 'cream', 'brown', 'flyer', 'poster'],
  description: 'A tall stack of pancakes with butter and syrup, for a grad breakfast or a class brunch.',
  fields: { tagline: '5th annual', eventName: 'Grad Pancake Breakfast', eventDate: '2027-12-16', eventTime: '08:30', venue: 'School cafeteria', message: 'Wear your pyjamas and come hungry.' },
}, () => ({
  background: { fill: '#F6E5BC' },
  elements: [
    S('rect', 0, 1150, 1500, 725, '#EBCB8B'), D('sunburst', 750, 1000, 1500, { opacity: 0.18, colors: { main: '#FFFFFF' } }),
    caps('{{tagline}}', 110, 54, 'Jost', '#8A5413', { bold: true, maxLines: 1 }), T('{{eventName}}', 190, 214, 'DM Serif Display', '#9A5B12', { italic: true, lineHeight: 0.98, width: 1320, maxLines: 3 }),
    D('pancakes', 750, 1130, 1200), T('{{eventDate}}, {{eventTime}}', 1570, 62, 'Jost', '#7A430A', { bold: true, uppercase: true, width: 1400, maxLines: 1 }), T('{{venue}}\n{{message}}', 1656, 54, 'Jost', '#7A430A', { width: 1300, lineHeight: 1.2, maxLines: 2 }),
  ],
}));

template('school-004', 'Scan and Sign Up', 'school', 'sign up', 'free', {
  ...POSTER, alsoIn: ['party'], tags: ['school', 'sign up', 'order form', 'qr code', 'scan', 'beads', 'teal', 'blue', 'flyer', 'poster', 'club'],
  description: 'Letter beads and big arrows pointing at a large frame for your QR code.',
  fields: { eventName: 'Bracelet Pre-Order', callToAction: 'Scan here', note: 'Good to know', message: 'Orders close on Friday 11 December.\nPick up in room 114 at lunch.', price: '$2 each' },
}, () => ({
  background: { fill: '#A5D5DB', pattern: { id: 'dots', color: '#FFFFFF', scale: 0.8, opacity: 0.16 } },
  elements: [
    ...[...'BEADS'].flatMap((letter, i) => { const x = 750 + (i - 2) * 196; const y = 160 + (i % 2) * 22; return [D('letter-bead', x, y, 190, { angle: (i - 2) * 4 }), T(letter, y - 68, 112, 'Poppins', INK, { bold: true, cx: x, width: 180, lineHeight: 1.2, angle: (i - 2) * 4, maxLines: 1 })]; }),
    T('{{eventName}}', 296, 124, 'Poppins', INK, { bold: true, width: 1380, maxLines: 1, lineHeight: 1.15 }), T('{{callToAction}}', 452, 160, 'Poppins', '#B3202E', { bold: true, uppercase: true, width: 1000, maxLines: 1, lineHeight: 1.1 }),
    S('rounded', 400, 660, 700, 700, '#FFFFFF', { radius: 56, stroke: INK, strokeWidth: 6 }), D('scan-corners', 750, 1010, 610), Photo(505, 765, 490, 490, 'none'), D('curved-arrow', 1270, 800, 190), D('curved-arrow', 230, 800, 190, { flipX: true }),
    S('rounded', 190, 1430, 1120, 370, '#FFF9E8', { radius: 26, stroke: '#C9A45C', strokeWidth: 5, angle: -1 }), T('{{note}}', 1452, 66, 'Poppins', '#B3202E', { bold: true, uppercase: true, letterSpacing: 60, maxLines: 1 }), T('{{message}}\n{{price}}', 1546, 54, 'Poppins', INK, { width: 1080, lineHeight: 1.32, maxLines: 3 }),
  ],
}));

template('party-003', 'Neon Formal', 'party', 'dance', 'premium', {
  ...POSTER, featured: true, alsoIn: ['school', 'new-year'], tags: ['winter formal', 'dance', 'prom', 'school', 'neon', 'purple', 'pink', 'blue', 'tickets', 'flyer', 'poster', 'night'],
  description: 'Hot pink lettering on a glowing violet night with glitter and sparkles, for a formal or a dance.',
  fields: { eventName: 'Winter Formal', tagline: 'Last chance to buy tickets', callToAction: 'Sale ends', dateWords: 'Friday', message: 'Get yours from the student council desk.', eventDate: '2027-12-17', eventTime: '19:00', venue: 'Grand Hall' },
}, () => ({
  background: { fill: grad(65, '#1B1470', '#4B1AA8', '#1A2C7E', '#0D3A5E') },
  elements: [
    light(1290, 60, 760, '#FFA8FF', 0.9), light(80, 1760, 820, '#F082FF', 0.85), light(1300, 1350, 700, '#3C5AFF', 0.55), light(420, 560, 760, '#9628FF', 0.5),
    ...[[1080, 60, 190, 0.2], [1270, 250, 190, 0.14], [1270, 60, 230, 0.24], [890, 60, 190, 0.1], [0, 1500, 210, 0.2], [210, 1690, 210, 0.16], [0, 1290, 210, 0.1], [210, 1480, 210, 0.08]].map(([x, y, s, o]) => S('rect', x, y, s, s, '#FFD6FF', { opacity: o })),
    D('glitter-dust', 750, 440, 1500), D('sparkle', 240, 250, 210), D('sparkle', 110, 370, 90), D('sparkle', 1330, 1140, 240, { colors: { main: '#FF5CF0' } }),
    T('{{eventName}}', 390, 318, 'DM Serif Display', '#FF66F2', { italic: true, uppercase: true, width: 1440, lineHeight: 0.92, maxLines: 2 }),
    T('{{tagline}}', 1064, 60, 'Poppins', '#FFFFFF', { bold: true, uppercase: true, width: 1300, maxLines: 1 }), T('{{callToAction}}', 1172, 100, 'Poppins', '#FFFFFF', { uppercase: true, width: 900, maxLines: 1, lineHeight: 1.1 }), T('{{dateWords}}', 1278, 114, 'Poppins', '#FFFFFF', { bold: true, underline: true, uppercase: true, width: 1000, maxLines: 1, lineHeight: 1.15 }),
    T('{{eventDate}}, {{eventTime}}\n{{venue}}', 1490, 58, 'Poppins', '#FFC9FA', { bold: true, lineHeight: 1.3, width: 1300 }), T('{{message}}', 1690, 50, 'Poppins', '#FFFFFF', { width: 1200, maxLines: 2 }),
  ],
}));

template('school-005', 'Last Tickets', 'school', 'tickets', 'premium', {
  ...POSTER, alsoIn: ['party'], tags: ['school', 'tickets', 'ticket sale', 'winter formal', 'dance', 'purple', 'plum', 'cream', 'elegant', 'flyer', 'poster', 'countdown'],
  description: 'A pair of plum tickets on cream paper, counting down the days left in a sale.',
  fields: { tagline: 'Winter Formal', eventName: 'Ticket Sale', note: '3 days left', message: 'Get yours at the front office or from any student council member.', price: '$15 each' },
}, () => ({
  background: { fill: '#4C2A5E', pattern: { id: 'stripes', color: '#5F3A74', scale: 1.4, opacity: 0.8 } },
  elements: [
    S('rect', 192, 172, 1140, 1560, '#000000', { opacity: 0.25 }), S('rect', 180, 158, 1140, 1560, '#FAF6EC'), B('line', 214, '#C9B6D6', 4, { y: 192, height: 1492 }),
    T('{{tagline}}', 290, 170, 'Great Vibes', '#4C2A5E', { width: 1040, maxLines: 1, lineHeight: 1.15 }), T('{{eventName}}', 490, 150, 'Playfair Display', '#3A1D4A', { uppercase: true, width: 1040, maxLines: 1, lineHeight: 1.1 }), T('{{note}}', 710, 92, 'Playfair Display', '#8B3FA8', { italic: true, uppercase: true, underline: true, width: 900, maxLines: 1 }),
    D('tickets', 750, 1110, 680, { colors: { main: '#8A67B0', dark: '#3A1D4A', accent: '#F6EBCB' } }), T('{{price}}', 1400, 70, 'Playfair Display', '#3A1D4A', { bold: true, width: 900, maxLines: 1 }), T('{{message}}', 1506, 54, 'Playfair Display', '#3A1D4A', { italic: true, width: 940, lineHeight: 1.25, maxLines: 3 }),
  ],
}));

/* New Year for every age ---------------------------------------------------------------- */
const NY = { added: '2026-12-27' };
const EVE = { eventDate: '2027-12-31' };

// Little ones
template('new-year-005', 'Teddy’s Noon Countdown', 'new-year', 'little-ones', 'free', {
  ...NY, featured: true, tags: ['new year', 'nye', 'toddler', 'little kids', 'teddy', 'balloons', 'noon', 'pastel', 'daytime'],
  description: 'A teddy with balloons counts down to noon, for guests who nap at midnight.',
  fields: { eventName: 'Happy Noon Year!', message: 'We count down at noon, then it is nap time', ...EVE, eventTime: '11:00', venue: 'Rosie and Sam’s house', address: '12 Maple Close, Burnaby', rsvp: 'Rosie, 604 555 0151' },
}, () => ({
  background: { fill: grad(90, '#FFF6E5', '#FFE3DA'), pattern: { id: 'confetti-dots', color: '#F2A7A0', scale: 1.2, opacity: 0.28 } },
  elements: [
    D('bunting', 750, 150, 1540, { colors: { main: '#F28482', dark: '#84C5D9', accent: '#F6BD60', leaf: '#8CC9A1' } }),
    T('{{eventName}}', 350, 190, 'Baloo 2', '#D65A6A', { bold: true, lineHeight: 0.95, maxLines: 2, width: 1300 }), T('{{message}}', 768, 60, 'Baloo 2', '#5A4A63', { bold: true, maxLines: 1, width: 1280 }),
    S('rounded', 230, 870, 1040, 420, '#FFFFFF', { radius: 60, opacity: 0.94 }), T('{{eventDate}}\n{{eventTime}}', 905, 62, 'Baloo 2', '#D65A6A', { bold: true, lineHeight: 1.1 }), T('{{venue}}\n{{address}}', 1065, 50, 'Baloo 2', '#5A4A63', { width: 980, lineHeight: 1.12 }), T('RSVP {{rsvp}}', 1196, 46, 'Baloo 2', '#3F7F95', { bold: true, maxLines: 1, width: 980 }),
    S('ellipse', -200, 1880, 1900, 520, '#BFE3CF'), D('balloons', 1130, 1600, 520, { colors: { main: '#F28482', dark: '#84C5D9', accent: '#F6BD60', light: '#F8C9C4', leaf: '#8CC9A1' } }), D('teddy', 610, 1690, 560, { colors: { ribbon: '#F28482' } }), D('party-hat', 600, 1385, 190, { angle: -8, colors: { main: '#84C5D9', dark: '#4F9DB5', accent: '#F6BD60' } }), D('gift', 240, 1890, 230, { angle: -6, colors: { main: '#F6BD60', dark: '#DF9A33', accent: '#F28482' } }),
  ],
}));

template('new-year-006', 'Baby’s First New Year', 'new-year', 'little-ones', 'premium', {
  ...NY, tags: ['new year', 'greeting card', 'baby', 'little kids', 'photo', 'first new year', 'rainbow', 'cream', 'soft'],
  description: 'A greeting card with your baby’s photo under a soft rainbow.',
  fields: { eventName: 'My first New Year', babyName: 'Aarav', year: '2027', message: 'Ten little fingers, twelve new months', parents: 'Love, Neha, Rahul and Aarav' },
}, () => ({
  background: { fill: '#FBF4EA' },
  elements: [
    D('blobs', 750, 1050, 1500, { opacity: 0.55, colors: { main: '#F8DDD2', dark: '#F3CFA9', accent: '#CFE0D6' } }), D('rainbow', 750, 330, 860), D('cloud', 330, 540, 360), D('cloud', 1170, 540, 360, { flipX: true }),
    Photo(400, 640, 700, 700, 'circle', { borderColor: '#FFFFFF', borderWidth: 18 }), T('{{eventName}}', 1395, 130, 'Dancing Script', '#B5655A', { bold: true, maxLines: 1, width: 1300 }), T('{{babyName}}, {{year}}', 1560, 100, 'Playfair Display', '#4F6F63', { bold: true, maxLines: 1, width: 1260 }),
    T('{{message}}', 1720, 52, 'Playfair Display', '#6B5A50', { italic: true, maxLines: 1, width: 1260 }), S('heart', 715, 1828, 70, 62, '#E9A08F'), T('{{parents}}', 1935, 48, 'Playfair Display', '#6B5A50', { maxLines: 1 }),
  ],
}));

template('new-year-007', 'Pyjamas and Moonlight', 'new-year', 'little-ones', 'free', {
  ...NY, tags: ['new year', 'nye', 'toddler', 'little kids', 'moon', 'pyjama party', 'stars', 'early', 'blue'],
  description: 'A sleepy moon and soft clouds for an early countdown in pyjamas.',
  fields: { eventName: 'Pyjama Countdown', message: 'Midnight comes early: we cheer at seven!', ...EVE, eventTime: '17:30', venue: 'The Olsen family', address: '8 Willow Lane, Richmond', rsvp: '604 555 0163', note: 'Bring a blanket and your favourite soft toy' },
}, () => ({
  background: { fill: grad(90, '#2B3A7A', '#5C6BB5', '#B9B4E4') },
  elements: [
    D('stars', 750, 480, 1500, { opacity: 0.85 }), D('moon', 750, 420, 560), D('cloud', 330, 640, 520), D('cloud', 1200, 600, 440, { flipX: true }), D('cloud', 780, 730, 460, { opacity: 0.9 }),
    T('{{eventName}}', 890, 180, 'Fredoka', '#FFFFFF', { bold: true, lineHeight: 0.98, maxLines: 2, width: 1300 }), T('{{message}}', 1270, 60, 'Fredoka', '#FFE9A8', { bold: true, width: 1300, maxLines: 1 }),
    T('{{eventDate}}, {{eventTime}}', 1400, 58, 'Fredoka', '#FFFFFF', { bold: true, maxLines: 1, width: 1300 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1490, 52, 'Fredoka', '#FFFFFF', { lineHeight: 1.25 }),
    D('cloud', 220, 1990, 760), D('cloud', 750, 2040, 900), D('cloud', 1290, 1990, 760, { flipX: true }), T('{{note}}', 1998, 50, 'Fredoka', '#3A4A8C', { bold: true, maxLines: 1, width: 1260 }),
  ],
}));

// Kids
template('new-year-008', 'Three, Two, One, Lift-Off', 'new-year', 'kids', 'free', {
  ...NY, featured: true, tags: ['new year', 'nye', 'kids', 'children', 'rocket', 'space', 'countdown', 'orange', 'blue'],
  description: 'A rocket on the launch pad and a big 3, 2, 1 for young astronauts.',
  fields: { eventName: 'Blast off into the New Year', ...EVE, eventTime: '18:00', venue: 'Mission Control', address: '45 Comet Street, Surrey', rsvp: '604 555 0128', note: 'Lift-off at 8 PM sharp' },
}, () => ({
  background: { fill: grad(90, '#12235C', '#2A4FA3', '#F28B50') },
  elements: [
    D('stars', 750, 480, 1500, { opacity: 0.8 }), D('planet', 1210, 270, 380, { colors: { main: '#7BDFF2', dark: '#3FA7C4' } }),
    T('3', 120, 420, 'Righteous', '#FFD166', { x: 110, width: 320, lineHeight: 1, maxLines: 1 }), T('2', 330, 420, 'Righteous', '#FF9F6B', { x: 390, width: 320, lineHeight: 1, maxLines: 1 }), T('1', 540, 420, 'Righteous', '#FF6B8B', { x: 640, width: 260, lineHeight: 1, maxLines: 1 }),
    S('ellipse', -200, 1830, 1900, 700, '#1B2A66'), D('cloud', 930, 1800, 420, { colors: { main: '#FFE3C9' } }), D('cloud', 1300, 1800, 460, { flipX: true, colors: { main: '#FFF1E0' } }), D('rocket', 1130, 1290, 520),
    T('{{eventName}}', 1010, 120, 'Righteous', '#FFFFFF', { x: 110, width: 780, align: 'left', lineHeight: 1.02, maxLines: 3 }), T('{{eventDate}}\n{{eventTime}}', 1430, 56, 'Jost', '#FFD166', { x: 110, width: 760, align: 'left', bold: true, lineHeight: 1.25 }), T('{{venue}}\n{{address}}', 1590, 50, 'Jost', '#FFFFFF', { x: 110, width: 720, align: 'left', bold: true, lineHeight: 1.25 }),
    T('{{note}}. RSVP {{rsvp}}', 1950, 52, 'Jost', '#FFFFFF', { bold: true, maxLines: 1, width: 1280 }),
  ],
}));

template('new-year-009', 'Party Hat Parade', 'new-year', 'kids', 'free', {
  ...NY, featured: true, tags: ['new year', 'nye', 'kids', 'children', 'party hat', 'blower', 'confetti', 'rainbow', 'fun', 'bright'],
  description: 'A row of bright hats, party blowers and a shower of confetti.',
  fields: { eventName: 'New Year Kids’ Party', message: 'Games, balloons and a pretend midnight', ...EVE, eventTime: '15:00', venue: 'Lakeside Community Hall', address: '60 Shore Road, Port Moody', rsvp: 'Dev, 604 555 0144' },
}, () => ({
  background: { fill: '#FFF9E8' },
  elements: [
    D('confetti', 750, 450, 1500), D('confetti', 750, 1650, 1500, { flipX: true, opacity: 0.35 }), S('rounded', 130, 170, 1240, 1190, '#FFFFFF', { radius: 90, opacity: 0.95 }),
    D('party-horn', 310, 250, 420, { angle: -10 }), D('party-horn', 1190, 250, 420, { flipX: true, angle: 10, colors: { main: '#EF476F', dark: '#B92A52', light: '#118AB2' } }),
    T('{{eventName}}', 400, 180, 'Fredoka', '#118AB2', { bold: true, lineHeight: 1, maxLines: 2, width: 1120 }), T('{{message}}', 822, 54, 'Fredoka', '#5B3A5E', { width: 1140, maxLines: 1 }), S('rounded', 250, 905, 1000, 124, '#EF476F', { radius: 62 }), T('{{eventDate}}, {{eventTime}}', 936, 50, 'Fredoka', '#FFFFFF', { bold: true, maxLines: 1, width: 940 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1080, 52, 'Fredoka', '#5B3A5E', { width: 1100, lineHeight: 1.28 }),
    D('party-hat', 230, 1800, 370, { angle: -8 }), D('party-hat', 580, 1760, 410, { angle: 3, colors: { main: '#118AB2', dark: '#0B6485', accent: '#06D6A0' } }), D('party-hat', 935, 1790, 380, { angle: -3, colors: { main: '#FFD166', dark: '#E0A52C', accent: '#EF476F' } }), D('party-hat', 1280, 1780, 390, { angle: 8, colors: { main: '#7B5EA7', dark: '#553B80', accent: '#FFD166' } }),
  ],
}));

template('new-year-010', 'Night Owl Club', 'new-year', 'kids', 'premium', {
  ...NY, tags: ['new year', 'nye', 'kids', 'children', 'owl', 'sleepover', 'purple', 'night', 'string lights'],
  description: 'A wide-eyed owl who is allowed to stay up late, for a New Year sleepover.',
  fields: { eventName: 'Night Owls Only', message: 'A New Year sleepover', hostName: 'Zoya', ...EVE, eventTime: '19:00', address: '31 Birch Avenue, Coquitlam', rsvp: 'Zoya’s mum, 604 555 0170', note: 'Pack: sleeping bag, slippers, your best joke' },
}, () => ({
  background: { fill: grad(90, '#231A4A', '#4A2F7C') },
  elements: [
    D('stars', 750, 900, 1500, { opacity: 0.7 }), D('string-lights', 750, 150, 1540), T('{{message}}', 330, 62, 'Baloo 2', '#FFD98A', { bold: true, maxLines: 1 }), T('{{eventName}}', 400, 190, 'Baloo 2', '#FFFFFF', { bold: true, maxLines: 1, lineHeight: 1, width: 1360 }),
    S('ellipse', 400, 660, 700, 700, '#FCE8B2', { opacity: 0.95 }), D('owl', 750, 1030, 560), S('rounded', 180, 1370, 1140, 34, '#8A5A3C', { radius: 17 }), D('party-hat', 750, 705, 170, { colors: { main: '#EF476F' } }),
    T('With {{hostName}}\n{{eventDate}}, {{eventTime}}', 1460, 60, 'Baloo 2', '#FFD98A', { bold: true, lineHeight: 1.12, width: 1340, maxLines: 2 }), T('{{address}}\nRSVP {{rsvp}}', 1625, 52, 'Baloo 2', '#FFFFFF', { lineHeight: 1.15 }), S('rounded', 150, 1810, 1200, 130, '#FFD166', { radius: 65 }), T('{{note}}', 1840, 50, 'Baloo 2', '#3A2566', { bold: true, maxLines: 1, width: 1120 }),
  ],
}));

// Teens
template('new-year-011', 'Next Level', 'new-year', 'teens', 'free', {
  ...NY, featured: true, tags: ['new year', 'nye', 'teens', 'teenagers', 'gaming', 'video games', 'neon', 'controller', 'dark'],
  description: 'A glowing controller for a gaming night that ends one level up.',
  fields: { eventName: 'Next level', year: '2028', tagline: 'Loading', message: 'Tournament, pizza, then the final countdown', ...EVE, eventTime: '19:30', venue: 'Kai’s basement', address: '204 Pixel Road, Delta', rsvp: 'Text Kai, 604 555 0199' },
}, () => ({
  background: { fill: grad(90, '#0B0B24', '#1B1246'), pattern: { id: 'grid', color: '#31E3D8', scale: 1.4, opacity: 0.1 } },
  elements: [
    light(750, 640, 620, '#FF4FA3', 0.4), light(300, 1500, 500, '#31E3D8', 0.25), T('{{tagline}} {{year}}', 200, 74, 'Bebas Neue', '#31E3D8', { letterSpacing: 160, maxLines: 1 }), S('rounded', 250, 320, 1000, 70, '#1A1D52', { radius: 35, stroke: '#31E3D8', strokeWidth: 6 }), S('rounded', 268, 338, 850, 34, '#FF4FA3', { radius: 17 }),
    D('game-pad', 750, 760, 960), T('{{eventName}}', 1120, 300, 'Bebas Neue', grad(0, '#31E3D8', '#FF4FA3'), { lineHeight: 1, maxLines: 1, width: 1360 }), T('{{message}}', 1430, 58, 'Jost', '#FFFFFF', { bold: true, maxLines: 1, width: 1320 }),
    T('{{eventDate}}, {{eventTime}}', 1560, 64, 'Jost', '#FFD84D', { bold: true, maxLines: 1, width: 1320 }), T('{{venue}}\n{{address}}', 1665, 52, 'Jost', '#FFFFFF', { lineHeight: 1.3 }), T('{{rsvp}}', 1860, 54, 'Jost', '#7CFF6B', { bold: true, maxLines: 1 }),
  ],
}));

template('new-year-012', 'Glow Till Twelve', 'new-year', 'teens', 'free', {
  ...NY, tags: ['new year', 'nye', 'teens', 'teenagers', 'neon', 'glow party', 'dance', 'pink', 'dark', 'music'],
  description: 'Neon rings and glitter for a glow party that lights up at midnight.',
  fields: { eventName: 'Glow Party', tagline: 'New Year’s Eve', message: 'Wear white. We bring the glow sticks.', ...EVE, eventTime: '20:00', venue: 'Eastside Youth Centre', address: '510 Fraser Street, Vancouver', rsvp: 'glow@example.com' },
}, () => ({
  background: { fill: '#0C0618' },
  elements: [
    light(420, 520, 620, '#FF2FA0', 0.4), light(1100, 900, 620, '#25C9FF', 0.35), D('glitter-dust', 750, 500, 1500, { opacity: 0.5 }), D('glitter-dust', 750, 1600, 1500, { flipX: true, opacity: 0.3 }),
    ...[['#FF2FA0', 170, 260, 1160], ['#25C9FF', 215, 305, 1070], ['#B6FF3C', 260, 350, 980]].map(([c, x, y, w]) => S('ellipse', x, y, w, w, 'rgba(255,255,255,0)', { stroke: c, strokeWidth: 12 })),
    caps('{{tagline}}', 560, 62, 'Josefin Sans', '#B6FF3C', { bold: true, maxLines: 1, width: 900 }), T('{{eventName}}', 665, 225, 'Righteous', '#FFFFFF', { lineHeight: 0.98, maxLines: 2, width: 940 }),
    T('{{message}}', 1500, 60, 'Josefin Sans', '#FF8FCB', { bold: true, maxLines: 1, width: 1320 }), T('{{eventDate}}, {{eventTime}}', 1620, 62, 'Josefin Sans', '#FFFFFF', { bold: true, maxLines: 1, width: 1320 }), T('{{venue}}\n{{address}}\n{{rsvp}}', 1725, 52, 'Josefin Sans', '#C9F1FF', { lineHeight: 1.38 }),
  ],
}));

template('new-year-013', 'Midnight Movie Marathon', 'new-year', 'teens', 'premium', {
  ...NY, tags: ['new year', 'nye', 'teens', 'teenagers', 'movie night', 'popcorn', 'film', 'cinema', 'red'],
  description: 'An overflowing bucket of popcorn for films until the clock strikes.',
  fields: { eventName: 'Movie Marathon', tagline: 'The last films of the year', program: '6 PM  Something funny\n8 PM  Something scary\n10 PM  You decide', ...EVE, eventTime: '18:00', venue: 'Ines and Theo’s place', address: '73 Reel Street, Burnaby', note: 'Snacks sorted. Bring a pillow.' },
}, () => ({
  background: { fill: grad(90, '#7A1022', '#B3202E') },
  elements: [
    D('sunburst', 750, 1500, 2700, { opacity: 0.13, colors: { main: '#FFE8A3' } }), caps('{{tagline}}', 170, 54, 'Josefin Sans', '#FFE8A3', { bold: true, letterSpacing: 90, maxLines: 1, width: 1300 }), T('{{eventName}}', 260, 270, 'Bebas Neue', '#FFFFFF', { lineHeight: 0.94, maxLines: 2, width: 1300 }),
    S('rect', 180, 830, 1140, 6, '#FFE8A3'), T('{{program}}', 870, 66, 'Josefin Sans', '#FFFFFF', { bold: true, lineHeight: 1.4, maxLines: 3 }), S('rect', 180, 1180, 1140, 6, '#FFE8A3'),
    D('popcorn', 1070, 1640, 700, { angle: 4 }), T('{{eventDate:weekday}}\n{{eventDate:long}}\nDoors at {{eventTime}}', 1260, 62, 'Josefin Sans', '#FFE8A3', { x: 110, width: 640, align: 'left', bold: true, lineHeight: 1.3 }), T('{{venue}}\n{{address}}', 1540, 50, 'Josefin Sans', '#FFFFFF', { x: 110, width: 590, align: 'left', lineHeight: 1.35 }), T('{{note}}', 1810, 54, 'Josefin Sans', '#FFE8A3', { x: 110, width: 570, align: 'left', bold: true, lineHeight: 1.3 }),
  ],
}));

// Young adults
template('new-year-014', 'Rooftop Fizz', 'new-year', 'young-adults', 'free', {
  ...NY, featured: true, tags: ['new year', 'nye', 'young adults', 'twenties', 'cocktails', 'mocktails', 'rooftop', 'sunset', 'coral', 'modern'],
  description: 'Bright drinks over a sunset skyline for friends on a rooftop.',
  fields: { eventName: 'Cheers to what’s next', ...EVE, eventTime: '21:00', venue: 'The Rooftop at Nine', address: '9 Water Street, Vancouver', message: 'Bubbles, playlists and the best view of the fireworks', rsvp: 'Lena and Omar, 604 555 0117' },
}, () => ({
  background: { fill: grad(90, '#FF9A76', '#F2607D', '#5B2A86') },
  elements: [
    S('ellipse', 1120, 90, 310, 310, '#FFE3A1', { opacity: 0.9 }), D('skyline', 750, 1830, 1560, { colors: { main: '#4A2070', dark: '#2A1048', accent: '#FFD166' } }), S('rect', 0, 2060, 1500, 40, '#2A1048'),
    D('mocktail', 1110, 920, 560, { angle: 6 }), D('mocktail', 740, 980, 470, { angle: -8, colors: { main: '#FFD166', dark: '#FF9A3C', accent: '#FF7A59', leaf: '#2F8F6B' } }),
    T('{{eventName}}', 150, 190, 'DM Serif Display', '#FFFFFF', { x: 110, width: 960, align: 'left', lineHeight: 1, maxLines: 3 }), T('{{eventDate:weekday}}\n{{eventDate:long}}\n{{eventTime}}', 830, 60, 'Poppins', '#FFFFFF', { x: 110, width: 460, align: 'left', bold: true, lineHeight: 1.25 }),
    S('rounded', 90, 1420, 1320, 285, '#2A1048', { radius: 50, opacity: 0.88 }), T('{{message}}', 1455, 46, 'Poppins', '#FFE3A1', { bold: true, maxLines: 1, width: 1240 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1540, 44, 'Poppins', '#FFFFFF', { width: 1240, lineHeight: 1.45 }),
  ],
}));

template('new-year-015', 'Side B, Track One', 'new-year', 'young-adults', 'premium', {
  ...NY, tags: ['new year', 'nye', 'young adults', 'thirties', 'vinyl', 'record', 'retro', 'seventies', 'music', 'house party'],
  description: 'A spinning record and seventies stripes for a house party with good music.',
  fields: { eventName: 'New Year, New Record', message: 'Bring one song that got you through the year', ...EVE, eventTime: '20:30', venue: 'Priya and Tom’s flat', address: '18 Groove Lane, Unit 5, Victoria', rsvp: '250 555 0136' },
}, () => ({
  background: { fill: '#FFF1D6' },
  elements: [
    ...['#2F6F73', '#F2B544', '#F28B3C', '#D4502F'].map((c, i) => S('rect', 0, 520 + i * 92, 1500, 92, c)), D('vinyl', 750, 700, 980), T('{{eventName}}', 1215, 185, 'Righteous', '#D4502F', { lineHeight: 1, maxLines: 2, width: 1340 }),
    T('{{message}}', 1655, 54, 'Jost', '#2F6F73', { bold: true, maxLines: 1, width: 1320 }), T('{{eventDate}}, {{eventTime}}', 1750, 60, 'Jost', '#1E1B22', { bold: true, maxLines: 1, width: 1320 }), T('{{venue}}, {{address}}\nRSVP {{rsvp}}', 1840, 48, 'Jost', '#1E1B22', { lineHeight: 1.35, width: 1340 }),
  ],
}));

template('new-year-016', 'Bold Hello', 'new-year', 'young-adults', 'free', {
  ...NY, tags: ['new year', 'greeting card', 'young adults', 'modern', 'typography', 'minimal', 'yellow', 'colour block'],
  description: 'A greeting card in big plain letters and four blocks of colour.',
  fields: { eventName: 'Hello', year: '2027', message: 'New plans, old friends, same terrible dancing.', hostName: 'From Sana' },
}, () => ({
  background: { fill: '#FFC93C' },
  elements: [
    D('sunburst', 375, 350, 620, { colors: { main: '#FF6F59' } }), S('rect', 750, 0, 750, 700, '#FF6F59'), S('rect', 0, 700, 750, 700, '#155E63'), S('ellipse', 860, 80, 540, 540, '#FFC93C'), S('ellipse', 100, 800, 550, 550, '#FF6F59'), S('rect', 750, 700, 750, 700, '#F7F3E8'), S('ellipse', 245, 220, 260, 260, '#155E63'), D('fireworks', 1125, 1050, 640, { colors: { main: '#FF6F59', dark: '#155E63', accent: '#FFC93C' } }),
    S('rect', 0, 1400, 1500, 700, '#14213D'), T('{{eventName}} {{year}}', 1450, 270, 'Bebas Neue', '#FFFFFF', { lineHeight: 1, maxLines: 1, width: 1360 }), T('{{message}}', 1745, 58, 'Poppins', '#FFC93C', { bold: true, maxLines: 2, width: 960, lineHeight: 1.25 }), T('{{hostName}}', 1945, 50, 'Poppins', '#FFFFFF', { maxLines: 1 }),
  ],
}));

template('new-year-017', 'New Year, New Adventures', 'new-year', 'young-adults', 'premium', {
  ...NY, tags: ['new year', 'greeting card', 'young adults', 'travel', 'adventure', 'hot air balloon', 'hills', 'sunrise'],
  description: 'A greeting card with balloons drifting over the hills on the first morning.',
  fields: { eventName: 'New Year, New Adventures', year: '2027', message: 'May the year take you somewhere wonderful, with a window seat.', hostName: 'With love, Jas and Eli' },
}, () => ({
  background: { fill: grad(90, '#8FD3E8', '#FDE8C8', '#FBC4A0') },
  elements: [
    S('ellipse', 540, 1230, 420, 420, '#FFE08A'), D('cloud', 250, 1120, 420), D('cloud', 1290, 960, 380, { flipX: true }), D('hills', 750, 1790, 1560, { colors: { light: '#A9CFA5', main: '#6FA98A', dark: '#3F7F73', accent: '#245C5E' } }),
    D('hot-air-balloon', 330, 1330, 330, { colors: { main: '#E4572E', dark: '#A83A1D', accent: '#FFF4E4' } }), D('hot-air-balloon', 1160, 1310, 440, { colors: { main: '#2A6F8E', dark: '#184A63', accent: '#FFD166' } }), D('hot-air-balloon', 790, 1090, 200, { colors: { main: '#F2A93B', dark: '#C77E1C', accent: '#FFF4E4' } }),
    T('{{eventName}}', 150, 180, 'Abril Fatface', '#184A63', { lineHeight: 1.05, maxLines: 3, width: 1240 }), T('{{message}}', 735, 56, 'Jost', '#184A63', { bold: true, width: 1080, lineHeight: 1.25, maxLines: 2 }), T('{{hostName}}, {{year}}', 1960, 56, 'Jost', '#FFFFFF', { bold: true, maxLines: 1 }),
  ],
}));

// Adults
template('new-year-018', 'Emerald Toast', 'new-year', 'adults', 'premium', {
  ...NY, featured: true, tags: ['new year', 'nye', 'adults', 'dinner party', 'champagne', 'emerald', 'gold', 'elegant', 'couples'],
  description: 'Emerald and gold with two raised glasses, for a long dinner before midnight.',
  fields: { eventName: 'Dinner at Eight', tagline: 'New Year’s Eve', hostName: 'Clara and Vikram', message: 'Five courses, one toast at midnight', ...EVE, eventTime: '20:00', venue: 'Our home', address: '66 Cedar Crescent, North Vancouver', rsvp: 'Reply by 20 December, 604 555 0158' },
}, () => ({
  background: { fill: glow('#17594A', '#0A2E27'), pattern: { id: 'scales', color: '#D4AF6A', scale: 1.2, opacity: 0.08 } },
  elements: [
    B('double', 65, '#D4AF6A', 5), corner('flourish', 'tl', 300, -110, { colors: { main: '#D4AF6A' } }), corner('flourish', 'tr', 300, -110, { colors: { main: '#D4AF6A' } }), D('champagne', 750, 520, 560), caps('{{tagline}}', 890, 50, 'Cormorant Garamond', '#F3DC9B', { bold: true, letterSpacing: 260, maxLines: 1 }),
    T('{{eventName}}', 970, 210, 'Playfair Display', GOLD, { italic: true, lineHeight: 1.1, maxLines: 1, width: 1240 }), T('{{message}}', 1240, 62, 'Cormorant Garamond', '#FFFFFF', { italic: true, bold: true, maxLines: 1 }), D('divider', 750, 1375, 560, { colors: { main: '#D4AF6A' } }),
    T('{{hostName}}\n{{eventDate}}\n{{eventTime}}', 1435, 60, 'Cormorant Garamond', '#F3DC9B', { bold: true, lineHeight: 1.25 }), T('{{venue}}, {{address}}\n{{rsvp}}', 1720, 54, 'Cormorant Garamond', '#FFFFFF', { bold: true, lineHeight: 1.3, width: 1240 }),
  ],
}));

// Families
template('new-year-019', 'First Pancakes of the Year', 'new-year', 'families', 'free', {
  ...NY, featured: true, tags: ['new year', 'new year’s day', 'family', 'brunch', 'pancakes', 'all ages', 'cream', 'cosy'],
  description: 'A tall stack of pancakes for a slow family brunch on 1 January.',
  fields: { eventName: 'New Year’s Day Brunch', message: 'Come as you are. Slippers welcome.', eventDate: '2028-01-01', eventTime: '10:30', hostName: 'The Moreau family', address: '22 Hearth Street, New Westminster', rsvp: '604 555 0181' },
}, () => ({
  background: { fill: '#FFF4DF', pattern: { id: 'gingham', color: '#E9A15B', scale: 1.4, opacity: 0.16 } },
  elements: [
    S('rounded', 100, 110, 1300, 1060, '#FFFDF7', { radius: 70, stroke: '#D98A3A', strokeWidth: 6 }), T('{{eventName}}', 180, 190, 'Rozha One', '#A84F12', { lineHeight: 1.02, maxLines: 2, width: 1180 }), T('{{message}}', 642, 66, 'Caveat', '#5D4430', { bold: true, maxLines: 1, width: 1180 }),
    T('{{eventDate}}, {{eventTime}}', 758, 58, 'Jost', '#A84F12', { bold: true, maxLines: 1, width: 1180 }), T('{{hostName}}\n{{address}}\nRSVP {{rsvp}}', 840, 54, 'Jost', '#5D4430', { width: 1180, lineHeight: 1.35 }), D('pancakes', 750, 1640, 1220),
  ],
}));

template('new-year-020', 'Our Year in Pictures', 'new-year', 'families', 'premium', {
  ...NY, size: [2100, 1500], tags: ['new year', 'greeting card', 'family', 'photo', 'photos', 'collage', 'navy', 'gold', 'all ages', 'landscape'],
  description: 'A wide greeting card with three family photos and a line of gold stars.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'Thank you for being part of our year. Here is to the next one!', hostName: 'Anita, Mark, Leela and Finn' },
}, () => ({
  background: { fill: '#16244A' },
  elements: [
    D('stars', 1050, 620, 2100, { opacity: 0.35 }), Photo(110, 130, 900, 760, 'rounded', { borderColor: '#FFFFFF', borderWidth: 16 }), Photo(1060, 130, 450, 760, 'rounded', { borderColor: '#FFFFFF', borderWidth: 16 }), Photo(1560, 130, 430, 760, 'rounded', { borderColor: '#FFFFFF', borderWidth: 16 }),
    T('{{eventName}} {{year}}', 935, 180, 'Great Vibes', GOLD, { lineHeight: 1.1, maxLines: 1, width: 1800 }), T('{{message}}', 1192, 56, 'Playfair Display', '#FFFFFF', { italic: true, maxLines: 1, width: 1800 }), caps('{{hostName}}', 1310, 50, 'Playfair Display', '#F3DC9B', { bold: true, letterSpacing: 80, maxLines: 1, width: 1800 }),
  ],
}));

template('new-year-021', 'Open House, Open Hearts', 'new-year', 'families', 'free', {
  ...NY, tags: ['new year', 'new year’s day', 'family', 'open house', 'neighbours', 'all ages', 'house', 'snow', 'blue'],
  description: 'A warmly lit house in the snow, open to family, friends and neighbours.',
  fields: { eventName: 'New Year Open House', message: 'Drop in any time. There is soup on the stove.', eventDate: '2028-01-01', timeZones: '1 PM to 6 PM', hostName: 'The Kaur and Lindqvist families', address: '104 Lantern Hill, Langley', rsvp: 'No need to reply, just come' },
}, () => ({
  background: { fill: grad(90, '#1C3A5E', '#4F7FA8', '#CFE3EE') },
  elements: [
    D('snowfall', 750, 450, 1500, { opacity: 0.28 }), D('snowfall', 750, 1300, 1500, { flipX: true, opacity: 0.6 }), T('{{eventName}}', 170, 200, 'Abril Fatface', '#FFFFFF', { lineHeight: 1.04, maxLines: 2, width: 1240 }), T('{{message}}', 665, 56, 'Josefin Sans', '#FFE8A3', { bold: true, maxLines: 1, width: 1320 }), T('{{eventDate}}, {{timeZones}}', 768, 58, 'Josefin Sans', '#FFFFFF', { bold: true, maxLines: 1, width: 1320 }),
    S('ellipse', -300, 1650, 2100, 800, '#FFFFFF'), D('house', 750, 1370, 860, { colors: { main: '#F4E3D0', dark: '#8E2F2B', accent: '#2F5D62', light: '#FFD76B', leaf: '#3B7358', stem: '#2B5743' } }), D('snowman', 215, 1590, 310),
    T('{{hostName}}', 1810, 62, 'Abril Fatface', '#1C3A5E', { maxLines: 1, width: 1300 }), T('{{address}}\n{{rsvp}}', 1900, 48, 'Josefin Sans', '#1C3A5E', { bold: true, lineHeight: 1.35 }),
  ],
}));

// Grandparents: larger words, strong contrast and daytime hours.
template('new-year-022', 'Tea at Two', 'new-year', 'seniors', 'free', {
  ...NY, featured: true, tags: ['new year', 'new year’s day', 'seniors', 'grandparents', 'tea', 'afternoon', 'large print', 'floral', 'rose'],
  description: 'A steaming cup among roses, with large clear words for an afternoon tea.',
  fields: { eventName: 'New Year Tea', message: 'Good company, warm scones and no rush at all', eventDate: '2028-01-01', eventTime: '14:00', venue: 'Rosewood Hall', address: '15 Garden Road, White Rock', rsvp: 'Margaret, 604 555 0109' },
}, () => ({
  background: { fill: '#FCF3EE' },
  elements: [
    B('double', 60, '#C76B7A', 5), corner('rose-corner', 'tl', 520, 20), corner('rose-corner', 'tr', 520, 20), D('teacup', 750, 640, 720),
    T('{{eventName}}', 940, 200, 'Playfair Display', '#8E2F4A', { bold: true, lineHeight: 1.1, maxLines: 1, width: 1240 }), T('{{message}}', 1195, 64, 'Playfair Display', '#3E3A39', { italic: true, lineHeight: 1.25, maxLines: 2, width: 900 }),
    T('{{eventDate}}\nat {{eventTime}}', 1400, 78, 'Playfair Display', '#8E2F4A', { bold: true, lineHeight: 1.25, width: 1260 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1635, 64, 'Playfair Display', '#3E3A39', { bold: true, lineHeight: 1.35, width: 1260 }),
  ],
}));

template('new-year-023', 'With All Our Love', 'new-year', 'seniors', 'premium', {
  ...NY, tags: ['new year', 'greeting card', 'seniors', 'grandparents', 'grandchildren', 'large print', 'floral', 'blossom', 'gold'],
  description: 'A greeting card from grandparents, with blossom and large, easy words.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'Another year of watching you grow is the best gift of all.', hostName: 'Grandma and Grandpa' },
}, () => ({
  background: { fill: grad(90, '#FFFBF2', '#F6E9D2') },
  elements: [
    B('line', 60, '#C99A45', 6), D('blossom-branch', 480, 350, 900), D('blossom-branch', 1090, 1880, 760, { angle: 180 }), T('{{eventName}}', 690, 230, 'Great Vibes', '#9A3B4F', { lineHeight: 1.05, maxLines: 1, width: 1300 }), T('{{year}}', 940, 200, 'Playfair Display', GOLD_DEEP, { bold: true, lineHeight: 1.1, maxLines: 1 }),
    T('{{message}}', 1200, 76, 'Playfair Display', '#3E3A39', { lineHeight: 1.3, width: 1140, maxLines: 3 }), T('With all our love,\n{{hostName}}', 1455, 72, 'Playfair Display', '#9A3B4F', { italic: true, bold: true, lineHeight: 1.25, maxLines: 2 }),
  ],
}));

template('new-year-024', 'Golden Oldies', 'new-year', 'seniors', 'premium', {
  ...NY, tags: ['new year', 'nye', 'seniors', 'grandparents', 'dance', 'music', 'gramophone', 'afternoon', 'large print', 'vintage', 'burgundy'],
  description: 'A gramophone and warm vintage colours for an afternoon dance, home before dark.',
  fields: { eventName: 'Golden Oldies', tagline: 'A New Year’s Eve tea dance', message: 'Waltzes, old favourites and a toast at four', ...EVE, eventTime: '14:00', venue: 'Maple Seniors’ Centre', address: '300 Oak Street, Burnaby', rsvp: '604 555 0122' },
}, () => ({
  background: { fill: glow('#7A2436', '#4A1220') },
  elements: [
    D('sunburst', 750, 560, 1900, { opacity: 0.12, colors: { main: '#F3DC9B' } }), B('notched', 60, '#D4AF6A', 5), D('gramophone', 750, 590, 700), T('{{eventName}}', 1010, 210, 'Limelight', GOLD, { lineHeight: 1.05, maxLines: 1, width: 1240 }), T('{{tagline}}', 1260, 68, 'Playfair Display', '#FFFFFF', { italic: true, bold: true, maxLines: 1, width: 1240 }), T('{{message}}', 1365, 60, 'Playfair Display', '#F3DC9B', { maxLines: 1, width: 1240 }),
    T('{{eventDate}}\nat {{eventTime}}', 1470, 76, 'Playfair Display', '#FFFFFF', { bold: true, lineHeight: 1.25, width: 1260 }), T('{{venue}}\n{{address}}\nRSVP {{rsvp}}', 1720, 58, 'Playfair Display', '#F3DC9B', { bold: true, lineHeight: 1.32, width: 1240 }),
  ],
}));

/* Happy New Year wishes for every age ------------------------------------------------------- */
const wish = (idName, name, age, type, o, build) => template(idName, name, 'new-year', age, type, { ...NY, ...o, tags: ['new year', 'greeting card', 'wishes', 'happy new year', ...o.tags] }, build);

wish('new-year-025', 'Little Elephant’s Wish', 'little-ones', 'free', {
  featured: true, tags: ['baby', 'toddler', 'little kids', 'elephant', 'balloon', 'mint', 'pastel'],
  description: 'A wishing card with a little elephant holding a balloon, for the smallest ones.',
  fields: { eventName: 'Happy New Year', personName: 'Ira', year: '2027', message: 'May it be full of cuddles, puddles and giggles.', hostName: 'Love, Auntie Meera' },
}, () => ({
  background: { fill: grad(90, '#DDF3EC', '#FFF5E4') },
  elements: [
    D('cloud', 280, 270, 380), D('cloud', 1240, 200, 320, { flipX: true }), D('stars', 750, 450, 1500, { opacity: 0.55, colors: { main: '#F2B84B', accent: '#F2B84B' } }),
    T('{{eventName}}', 400, 180, 'Baloo 2', '#2F8F83', { bold: true, maxLines: 1, lineHeight: 1, width: 1340 }), T('little {{personName}}', 600, 150, 'Caveat', '#E07A5F', { bold: true, maxLines: 1, lineHeight: 1 }), T('{{message}}', 800, 64, 'Baloo 2', '#4A5A63', { bold: true, width: 860, lineHeight: 1.15, maxLines: 2 }),
    S('ellipse', -250, 1720, 2000, 700, '#A9D8BE'), D('balloon', 250, 1400, 250, { colors: { main: '#F28482' } }), D('balloon', 400, 1310, 210, { angle: 6, colors: { main: '#F6BD60' } }), D('elephant', 830, 1530, 860, { colors: { main: '#9DB4C8', dark: '#6F8AA3', accent: '#F28482', gold: '#F6BD60' } }), T('{{hostName}}, {{year}}', 1935, 60, 'Baloo 2', '#1F5F57', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-026', 'A Roar-some Year', 'little-ones', 'free', {
  tags: ['toddler', 'little kids', 'dinosaur', 'party hat', 'green', 'fun'],
  description: 'A dinosaur in a party hat wishes little ones a roar-some new year.',
  fields: { eventName: 'Have a roar-some', year: '2027', message: 'Stomp, chomp and have the best year yet!', hostName: 'Big hugs from Uncle Ben' },
}, () => ({
  background: { fill: grad(90, '#FFF3C9', '#D9F0D0') },
  elements: [
    D('confetti', 750, 450, 1500, { opacity: 0.25 }), T('{{eventName}}', 250, 150, 'Baloo 2', '#E4572E', { bold: true, maxLines: 1, lineHeight: 1, width: 1340 }), T('{{year}}', 370, 480, 'Baloo 2', '#2F7D5B', { bold: true, maxLines: 1, lineHeight: 1 }), T('{{message}}', 870, 62, 'Baloo 2', '#3A4B3F', { bold: true, maxLines: 1, width: 1340 }),
    D('hills', 750, 1810, 1560, { colors: { light: '#C7E5B4', main: '#96CB92', dark: '#63AC76', accent: '#3F8A5C' } }), D('dinosaur', 760, 1440, 1060), D('party-hat', 432, 1100, 200, { angle: -12, colors: { main: '#EF476F' } }), T('{{hostName}}', 1950, 60, 'Baloo 2', '#FFFFFF', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-027', 'Snow Much Fun Ahead', 'kids', 'free', {
  tags: ['kids', 'children', 'snowman', 'snow', 'blue', 'funny'],
  description: 'A snowman with a snowy joke for children who like a giggle.',
  fields: { eventName: 'Happy New Year!', year: '2027', message: 'There is snow much fun ahead', personName: 'Noah', hostName: 'From your friend Ravi' },
}, () => ({
  background: { fill: grad(90, '#3C8DCB', '#BFE3F7') },
  elements: [
    D('snowfall', 750, 450, 1500, { opacity: 0.5 }), D('snowfall', 750, 1350, 1500, { flipX: true, opacity: 0.8 }), T('{{eventName}}', 190, 190, 'Fredoka', '#FFFFFF', { bold: true, maxLines: 1, lineHeight: 1, width: 1360 }), T('{{message}}', 420, 92, 'Fredoka', '#14406B', { bold: true, maxLines: 1, width: 1360 }),
    S('ellipse', -300, 1660, 2100, 800, '#FFFFFF'), D('snowman', 750, 1220, 960), T('For {{personName}}', 1810, 86, 'Fredoka', '#D6334A', { bold: true, maxLines: 1 }), T('{{hostName}}, {{year}}', 1935, 58, 'Fredoka', '#14406B', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-028', 'Out of This World', 'kids', 'premium', {
  tags: ['kids', 'children', 'space', 'planet', 'rocket', 'moon', 'purple'],
  description: 'Planets and a rocket circling a big bright year, for curious children.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'You are out of this world. Keep exploring!', hostName: 'Love, Mum and Dad' },
}, () => ({
  background: { fill: glow('#5B3A9E', '#1B1147') },
  elements: [
    D('stars', 750, 500, 1500, { opacity: 0.9 }), D('stars', 750, 1550, 1500, { flipX: true, opacity: 0.6 }), D('planet', 370, 390, 560), D('planet', 1210, 700, 260, { angle: 20, colors: { main: '#7BDFF2', dark: '#3FA7C4', accent: '#FF9EC4' } }), D('rocket', 1120, 340, 250, { angle: 32 }),
    T('{{eventName}}', 850, 150, 'Righteous', '#7BDFF2', { maxLines: 1, width: 1340 }), T('{{year}}', 980, 530, 'Righteous', grad(90, '#FFD166', '#FF7A59'), { maxLines: 1, lineHeight: 1, width: 1400 }), T('{{message}}', 1560, 68, 'Fredoka', '#FFFFFF', { bold: true, width: 860, maxLines: 2, lineHeight: 1.25 }), T('{{hostName}}', 1880, 62, 'Fredoka', '#FFD166', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-029', 'Now Playing', 'teens', 'free', {
  featured: true, tags: ['teens', 'teenagers', 'music', 'playlist', 'gradient', 'purple', 'modern'],
  description: 'The new year as the next song in a music player, for a teenager’s chat.',
  fields: { eventName: 'Happy New Year', year: '2027', tagline: 'Now playing', message: 'No skips this year.', hostName: 'From your favourite cousin' },
}, () => ({
  background: { fill: grad(60, '#FF4F9A', '#7A3FF2', '#1C1B4B') },
  elements: [
    S('rounded', 170, 170, 1160, 1760, '#14122E', { radius: 90, opacity: 0.86 }), caps('{{tagline}}', 260, 46, 'Poppins', '#FF9ECF', { bold: true, maxLines: 1, width: 960 }), S('rounded', 290, 380, 920, 760, grad(45, '#FFC24B', '#FF4F9A', '#7A3FF2'), { radius: 60 }), T('{{year}}', 560, 400, 'Bebas Neue', '#FFFFFF', { maxLines: 1, lineHeight: 1, width: 880 }),
    T('{{eventName}}', 1200, 100, 'Poppins', '#FFFFFF', { x: 290, width: 920, align: 'left', bold: true, maxLines: 1 }), T('{{message}}', 1345, 56, 'Poppins', '#C9C3F5', { x: 290, width: 920, align: 'left', maxLines: 1 }),
    S('rounded', 290, 1485, 920, 18, '#4B4780', { radius: 9 }), S('rounded', 290, 1485, 70, 18, '#FF4F9A', { radius: 9 }), S('ellipse', 340, 1472, 44, 44, '#FFFFFF'), S('ellipse', 670, 1560, 160, 160, '#FFFFFF'), S('triangle', 722, 1602, 74, 76, '#14122E', { angle: 90 }),
    ...[[470, -90], [990, 90]].flatMap(([x, d]) => [S('triangle', x - 48, 1612, 56, 56, '#FFFFFF', { angle: d }), S('triangle', x - 8, 1612, 56, 56, '#FFFFFF', { angle: d })]), T('{{hostName}}', 1790, 48, 'Poppins', '#FF9ECF', { bold: true, maxLines: 1, width: 960 }),
  ],
}));

wish('new-year-030', 'Main Character Energy', 'teens', 'free', {
  tags: ['teens', 'teenagers', 'typography', 'checkerboard', 'retro', 'lime', 'bold'],
  description: 'Loud letters, puffy flowers and a cheeky wish for a teenager.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'Main character energy, all twelve months.', hostName: 'xo, Tia' },
}, () => ({
  background: { fill: '#C8F25C' },
  elements: [
    ...Array.from({ length: 20 }, (_, i) => S('rect', (i % 10) * 150, i < 10 ? (i % 2) * 110 : 1880 + (i % 2) * 110, 150, 110, '#1E1B22')),
    T('{{eventName}}', 330, 330, 'Bebas Neue', '#1E1B22', { width: 1320, lineHeight: 0.92, maxLines: 2 }), S('burst', 330, 1000, 840, 560, '#FF5FA8'), T('{{year}}', 1165, 230, 'Righteous', '#FFFFFF', { maxLines: 1, lineHeight: 1, width: 780 }),
    D('puffy-flower', 230, 1060, 270, { angle: -12, colors: { main: '#A78BFA', dark: '#7C5CE0' } }), D('puffy-flower', 1290, 1430, 250, { angle: 10, colors: { main: '#FF8C42', dark: '#D9661E', accent: '#FFF3B0' } }),
    T('{{message}}', 1620, 62, 'Poppins', '#1E1B22', { bold: true, width: 1100, maxLines: 1 }), T('{{hostName}}', 1735, 90, 'Caveat', '#1E1B22', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-031', 'Shine On', 'young-adults', 'premium', {
  featured: true, tags: ['young adults', 'friends', 'disco ball', 'sparkle', 'pink', 'glam'],
  description: 'A mirror ball scattering light, for the friend who is first on the dance floor.',
  fields: { eventName: 'Shine on', year: '2027', message: 'Happy New Year to the one who lights up every room.', hostName: 'Love always, Maya' },
}, () => ({
  background: { fill: grad(90, '#F7B7CF', '#E76F9B', '#8E2F6B') },
  elements: [
    D('sunburst', 750, 700, 2300, { opacity: 0.16, colors: { main: '#FFFFFF' } }), D('glitter-dust', 750, 500, 1500, { opacity: 0.75 }), D('glitter-dust', 750, 1600, 1500, { flipX: true, opacity: 0.5 }), D('disco-ball', 750, 530, 740, { colors: { main: '#F2D3E2', dark: '#B56A95', accent: '#FFFFFF', stem: '#FFFFFF' } }), D('sparkle', 340, 420, 220), D('sparkle', 1190, 960, 260),
    T('{{eventName}}', 1140, 300, 'Great Vibes', '#FFFFFF', { maxLines: 1, lineHeight: 1.05, width: 1300 }), T('{{year}}', 1465, 170, 'Abril Fatface', '#FFE3A1', { maxLines: 1, lineHeight: 1 }), T('{{message}}', 1680, 60, 'Poppins', '#FFFFFF', { bold: true, width: 1020, maxLines: 2, lineHeight: 1.3 }), T('{{hostName}}', 1905, 54, 'Poppins', '#FFE3A1', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-032', 'Fresh Starts', 'young-adults', 'free', {
  tags: ['young adults', 'friends', 'botanical', 'tropical', 'green', 'fresh', 'modern'],
  description: 'Big green leaves around a calm wish for new jobs, new homes and new beginnings.',
  fields: { eventName: 'Here’s to fresh starts', year: '2027', message: 'Happy New Year! May all you have planted begin to bloom.', hostName: 'Cheering for you, Arjun' },
}, () => ({
  background: { fill: '#F7F4EA' },
  elements: [
    corner('tropical-corner', 'tl', 800, 60), corner('tropical-corner', 'br', 800, 60), S('ellipse', 190, 460, 1120, 1120, '#FFFFFF', { opacity: 0.93 }), T('{{year}}', 610, 110, 'Jost', '#E4572E', { bold: true, letterSpacing: 200, maxLines: 1 }),
    T('{{eventName}}', 740, 155, 'DM Serif Display', '#0F4F3A', { width: 960, maxLines: 2, lineHeight: 1.05 }), T('{{message}}', 1170, 56, 'Jost', '#33443C', { width: 820, maxLines: 3, lineHeight: 1.3 }), T('{{hostName}}', 1390, 50, 'Jost', '#E4572E', { bold: true, width: 640, maxLines: 1 }),
  ],
}));

wish('new-year-033', 'Midnight Gold', 'adults', 'premium', {
  featured: true, tags: ['adults', 'colleagues', 'fireworks', 'black', 'gold', 'elegant', 'formal'],
  description: 'Gold fireworks on black, a formal wish for colleagues, clients and friends.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'Wishing you health, success and time for the people you love.', hostName: 'With warm regards, Elena and David' },
}, () => ({
  background: { fill: glow('#26221A', '#0C0B09') },
  elements: [
    D('fireworks', 480, 470, 940, { colors: { main: '#F3DC9B', dark: '#C99A45', accent: '#FFF6DC' } }), D('fireworks', 1130, 620, 720, { flipX: true, opacity: 0.8, colors: { main: '#C99A45', dark: '#F6E3AC', accent: '#B8893B' } }), D('glitter-dust', 750, 1650, 1500, { opacity: 0.22, colors: { main: '#F3DC9B', accent: '#C99A45' } }), B('line', 60, '#C99A45', 4),
    T('{{eventName}}', 1010, 230, 'Pinyon Script', GOLD, { maxLines: 1, lineHeight: 1.15, width: 1300 }), T('{{year}}', 1280, 190, 'Cinzel', GOLD, { maxLines: 1, lineHeight: 1.1 }), D('divider', 750, 1540, 560, { colors: { main: '#C99A45' } }), T('{{message}}', 1610, 62, 'Cormorant Garamond', '#FFFFFF', { bold: true, italic: true, width: 900, maxLines: 2, lineHeight: 1.25 }), T('{{hostName}}', 1840, 54, 'Cormorant Garamond', '#F3DC9B', { bold: true, maxLines: 1 }),
  ],
}));

wish('new-year-034', 'Winter Blooms', 'adults', 'free', {
  tags: ['adults', 'couples', 'colleagues', 'floral', 'anemone', 'blue', 'white', 'classic'],
  description: 'White anemones and soft blue leaves around a quiet, classic wish.',
  fields: { eventName: 'Wishing you a beautiful New Year', year: '2027', message: 'Thank you for your kindness in the year gone by.', hostName: 'Sofia and James' },
}, () => ({
  background: { fill: '#F4F7FA' },
  elements: [
    B('double', 70, '#8CA0BC', 5), corner('anemone-corner', 'tr', 780, 30), corner('anemone-corner', 'bl', 780, 30), T('{{eventName}}', 680, 160, 'Cormorant Garamond', '#24385C', { bold: true, width: 860, maxLines: 3, lineHeight: 1.05 }), T('{{year}}', 1262, 100, 'Cinzel', '#6C82A8', { bold: true, letterSpacing: 160, maxLines: 1 }),
    T('{{message}}', 1430, 60, 'Cormorant Garamond', '#33435E', { bold: true, italic: true, x: 600, width: 740, maxLines: 2, lineHeight: 1.25 }), T('{{hostName}}', 1625, 66, 'Cormorant Garamond', '#24385C', { bold: true, x: 640, width: 700, maxLines: 1 }),
  ],
}));

wish('new-year-035', 'From Our Home to Yours', 'families', 'free', {
  featured: true, tags: ['family', 'neighbours', 'village', 'snow', 'fireworks', 'night', 'all ages'],
  description: 'Fireworks over a snowy village, a wish from one family to another.',
  fields: { eventName: 'Happy New Year', year: '2027', tagline: 'From our home to yours', message: 'May your table be full and your door always open.', hostName: 'The Fernandes family' },
}, () => ({
  background: { fill: grad(90, '#13183F', '#3A3F82', '#C98AA6') },
  elements: [
    D('stars', 750, 450, 1500, { opacity: 0.6 }), D('fireworks', 360, 330, 640), D('fireworks', 1170, 360, 640, { flipX: true, colors: { main: '#FF9EC4', dark: '#FFD166', accent: '#A8E6CF' } }), T('{{tagline}}', 590, 96, 'Caveat', '#FFE3A1', { bold: true, maxLines: 1 }), T('{{eventName}} {{year}}', 705, 178, 'Abril Fatface', '#FFFFFF', { width: 1240, maxLines: 2, lineHeight: 1.06 }), T('{{message}}', 1130, 56, 'Josefin Sans', '#FFFFFF', { bold: true, maxLines: 1, width: 1340 }),
    D('snowy-village', 750, 1680, 1510), T('{{hostName}}', 1975, 62, 'Abril Fatface', '#22386A', { maxLines: 1 }),
  ],
}));

wish('new-year-036', 'Nav Varsh Mangalmay', 'families', 'premium', {
  tags: ['family', 'hindi', 'nav varsh', 'indian', 'diya', 'marigold', 'mandala', 'maroon', 'all ages'],
  description: 'Diyas, marigolds and a gold mandala with a family wish in Hindi and English.',
  fields: { eventName: 'Happy New Year', year: '2027', message: 'May every room of your home be filled with light, laughter and good health.', hostName: 'The Agarwal family' },
}, () => ({
  background: { fill: glow('#A3222F', '#5B0F22') },
  elements: [
    D('mandala-line', 750, 800, 1300, { opacity: 0.35, colors: { main: '#F2C14E' } }), D('marigold-string', 100, 380, 220), D('marigold-string', 1400, 380, 220), T('नव वर्ष\nमंगलमय हो', 430, 215, 'Rozha One', '#FFD98A', { width: 1060, maxLines: 2, lineHeight: 1.12 }), T('{{eventName}} {{year}}', 1010, 92, 'Rozha One', '#FFFFFF', { maxLines: 1, width: 1160 }), T('{{message}}', 1160, 58, 'Poppins', '#FFE9CC', { width: 1100, maxLines: 2, lineHeight: 1.3 }),
    D('diya', 750, 1580, 440), D('diya', 370, 1660, 290), D('diya', 1130, 1660, 290), T('{{hostName}}', 1870, 72, 'Rozha One', '#FFD98A', { maxLines: 1 }),
  ],
}));

wish('new-year-037', 'Calm Seas, Sunny Days', 'seniors', 'free', {
  featured: true, tags: ['seniors', 'grandparents', 'sailboat', 'sea', 'sunrise', 'large print', 'blue'],
  description: 'A sailboat at sunrise with large clear words, for someone who has earned calm seas.',
  fields: { eventName: 'Happy New Year', personName: 'Grandpa', year: '2027', message: 'Wishing you calm seas, sunny days and plenty of good stories.', hostName: 'With love from all of us' },
}, () => ({
  background: { fill: grad(90, '#FFF3DC', '#FBD6B0') },
  elements: [
    T('{{eventName}},\n{{personName}}', 170, 200, 'Playfair Display', '#184A63', { bold: true, width: 1360, maxLines: 2, lineHeight: 1.15 }), T('{{message}}', 700, 78, 'Playfair Display', '#2B3A42', { bold: true, width: 1200, maxLines: 3, lineHeight: 1.3 }), D('sailboat', 750, 1500, 1500), S('rect', 0, 1930, 1500, 170, '#184A63'), T('{{hostName}}, {{year}}', 1965, 74, 'Playfair Display', '#FFFFFF', { bold: true, maxLines: 1, width: 1360 }),
  ],
}));

wish('new-year-038', 'With Love and Respect', 'seniors', 'premium', {
  tags: ['seniors', 'grandparents', 'elders', 'hindi', 'nav varsh', 'indian', 'lotus', 'peacock', 'large print', 'teal'],
  description: 'Lotus and peacock feathers with large words in Hindi and English, for the elders of the family.',
  fields: { eventName: 'Happy New Year', personName: 'Dada ji and Dadi ji', year: '2027', message: 'Your blessings are the best start to our year.', hostName: 'With love, Kavya and Rohan' },
}, () => ({
  background: { fill: '#FFF8E8', pattern: { id: 'buti', color: '#0E7C7B', scale: 1.2, opacity: 0.1 } },
  elements: [
    B('palace', 60, '#C99A45', 6), D('peacock-feather', 330, 500, 165, { angle: -14 }), D('peacock-feather', 1170, 500, 165, { angle: 14, flipX: true }), D('lotus', 750, 480, 560), T('नव वर्ष की\nहार्दिक शुभकामनाएँ', 720, 150, 'Rozha One', '#A3222F', { width: 1120, maxLines: 2, lineHeight: 1.2 }), T('{{eventName}} {{year}}', 1110, 104, 'Rozha One', '#0B5563', { maxLines: 1, width: 1160 }),
    T('{{personName}}', 1285, 100, 'Rozha One', '#A3222F', { maxLines: 1, width: 1160 }), T('{{message}}', 1440, 76, 'Playfair Display', '#2B3A42', { bold: true, width: 1080, maxLines: 2, lineHeight: 1.3 }), T('{{hostName}}', 1720, 72, 'Playfair Display', '#0B5563', { bold: true, italic: true, maxLines: 1, width: 1160 }),
  ],
}));
