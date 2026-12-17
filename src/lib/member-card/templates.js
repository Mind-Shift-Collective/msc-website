// The looks of the shared member card, drawn in the MSC brand: ground #E0E2D8, ink #231F20, orange accents,
// Fira Sans Light for display type, DM Sans for text, 1.5px ink rules, and the MSC mark.
// Each style draws a portrait card (1080x1350, for LinkedIn and Instagram posts); OG is the 1200x630 link preview.
// Layouts use Satori's subset of CSS: flexbox only, every element with more than one child needs display:flex.
// Absolute positioning works with top/left and a width; bottom/right are not reliable.
import { publicFocus } from '../directory-options.js';
// Only real card data goes on a card: no invented numbers or claims.

const h = (type, style, ...children) => ({ type, props: { style, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false && c !== '') } });
const img = (src, style) => ({ type: 'img', props: { src, style } });
const abs = (top, left, width, style, ...children) => h('div', { position: 'absolute', top, left, width, display: 'flex', ...style }, ...children);

const INK = '#231F20', INK2 = '#4A4546', GROUND = '#E0E2D8', TINT = '#EAEBE4', MUTED = '#6B6767', ONDARK2 = '#B9BAB3';
const ORANGE = '#FF4930', MAROON = '#752A32', BLUE = '#62A1F8', RUST = '#A8322A', PALE = '#FFB3A8';
const caps = (s) => (s || '').toUpperCase();
const listOf = (a, n = 99) => (a || []).slice(0, n).join(' · ');
const sentence = (a) => { const x = (a || []).map((s) => s.toLowerCase()); return x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} and ${x.at(-1)}`; };
const eyebrow = (text, color = MUTED, size = 18) => h('div', { fontFamily: 'Fira Sans', fontSize: size, fontWeight: 400, letterSpacing: size * 0.18, color }, caps(text));
const display = (text, size, color = INK, extra = {}) => h('div', { fontFamily: 'Fira Sans', fontWeight: 300, fontSize: size, letterSpacing: -size * 0.01, lineHeight: 1.05, color, ...extra }, text);
const nameSize = (name, big, small) => (name.length > 18 ? small : big);

function face(d, w, hgt, style = {}) {
  return d.photo
    ? img(d.photo, { width: w, height: hgt, objectFit: 'cover', ...style })
    : h('div', { width: w, height: hgt, background: MAROON, color: GROUND, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fira Sans', fontWeight: 300, fontSize: Math.min(w, hgt) * 0.36, ...style }, d.m.initials);
}

// The MSC mark with the member's photo in its open center. The mark is 900x718 and its center opening
// is about 37% of its width by 59% of its height.
function eye(d, W, top, left, markSrc, rotate = 0) {
  const H = W * 718 / 900, hw = W * 0.375, hh = H * 0.6;
  return [
    abs(top + H / 2 - hh / 2, left + W / 2 - hw / 2, hw, { height: hh, borderRadius: '50%', overflow: 'hidden' }, face(d, hw, hh)),
    abs(top, left, W, { height: H, transform: rotate ? `rotate(${rotate}deg)` : undefined }, img(markSrc, { width: W, height: H })),
  ];
}

// Decorative bars from the member's slug (not a real code).
function barcode(slug, width, height, color = INK) {
  const bars = [];
  for (const ch of slug + slug.split('').reverse().join('') + slug) {
    const c = ch.charCodeAt(0);
    bars.push(h('div', { width: 2 + (c % 4) * 2, height, background: color, marginRight: 3 + (c % 3) * 2 }));
  }
  return h('div', { display: 'flex', width, height, overflow: 'hidden' }, bars);
}

// Playful Latin name for the field guide, from the member's roles.
const LATIN = { founder: 'Fundator', 'co-founder': 'Fundator', builder: 'Constructor', consultant: 'consiliarius', clinician: 'Medicus', researcher: 'Investigator', educator: 'Doctor', operator: 'Operator', advisor: 'consiliarius', investor: 'Patronus' };
function binomial(d) {
  const parts = d.roles.map((r) => LATIN[r.toLowerCase()]).filter(Boolean);
  const genus = parts[0] ? parts[0][0].toUpperCase() + parts[0].slice(1) : 'Collega';
  return `${genus} ${(parts[1] || 'collectivus').toLowerCase()}`;
}

const rule = (top, left, width, color = INK, thick = 1.5) => abs(top, left, width, { height: thick, background: color });

/* 1. Field guide plate: a naturalist's specimen page, with the photo in the eye of the MSC mark. */
const fieldguide = {
  name: 'Field guide',
  card: (d) => h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: INK },
    abs(44, 44, 992, { height: 1262, border: `1.5px solid ${INK}` }),
    abs(86, 92, 896, { justifyContent: 'space-between', alignItems: 'center' }, eyebrow('A field guide to builders'), eyebrow(`Plate · ${d.m.memberSince || ''}`)),
    rule(124, 92, 896),
    ...eye(d, 700, 170, 190, d.markBig),
    rule(330, 92, 150, INK, 1), abs(300, 92, 200, {}, eyebrow('Fig. 1', MUTED, 16)),
    rule(640, 900, 88, INK, 1), abs(610, 860, 128, { justifyContent: 'flex-end' }, eyebrow('Fig. 2', MUTED, 16)),
    abs(752, 92, 896, { flexDirection: 'column', alignItems: 'center' },
      display(d.m.name, nameSize(d.m.name, 92, 76), INK, { textAlign: 'center' }),
      h('div', { display: 'flex', alignItems: 'center', gap: 14, marginTop: 16 },
        h('div', { fontFamily: 'Fira Sans', fontWeight: 400, fontSize: 28, color: MAROON }, binomial(d)),
        d.m.credentials ? h('div', { fontSize: 22, color: MUTED }, `· ${d.m.credentials}`) : null)),
    rule(905, 92, 896),
    abs(935, 92, 896, { gap: 0 },
      ...[['Habitat', d.m.city || 'Wherever the work is'], ['Behavior', d.m.openTo?.length ? `Seen ${sentence(d.m.openTo)}` : 'Building'], ['First recorded', d.m.memberSince || '']].map(([k, v], i) =>
        h('div', { display: 'flex', flexDirection: 'column', gap: 8, width: [250, 440, 206][i], paddingLeft: i ? 24 : 0, borderLeft: i ? `1px solid ${ONDARK2}` : 'none' },
          eyebrow(k, RUST, 15), h('div', { fontSize: 23, lineHeight: 1.3 }, v)))),
    abs(1048, 92, 896, { flexDirection: 'column', gap: 8 }, eyebrow('Observed in', RUST, 15), h('div', { fontSize: 23 }, listOf(d.m.focus, 6))),
    d.m.headline ? abs(1132, 92, 896, { borderLeft: `3px solid ${ORANGE}`, paddingLeft: 18 }, display(d.m.headline, 32, INK, { lineHeight: 1.25 })) : null,
    rule(1238, 92, 896),
    abs(1258, 92, 896, { justifyContent: 'space-between', alignItems: 'center' },
      img(d.logo, { width: 170, height: 37 }), h('div', { fontSize: 18, color: MUTED }, d.url))),
};

/* 2. Baseball card: a black-label collector's card, with a round photo like a profile picture. */
const baseball = {
  name: 'Baseball card',
  card: (d) => {
    const stats = [['Home', d.m.city], ['Position', d.roles[0]], ['Credentials', d.m.credentials], ['Member since', d.m.memberSince]].filter(([, v]) => v);
    return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: INK, fontFamily: 'DM Sans', color: GROUND },
      abs(30, 30, 1020, { height: 1290, border: `1.5px solid ${ORANGE}`, borderRadius: 18 }),
      abs(70, 80, 920, { justifyContent: 'space-between', alignItems: 'center' }, eyebrow('Mind Shift Collective', GROUND), eyebrow('Member card', ORANGE)),
      // Round photo: orange ring, a thin ink gap, then the photo.
      abs(130, 80, 520, { height: 520, borderRadius: 520, background: ORANGE }),
      abs(138, 88, 504, { height: 504, borderRadius: 504, background: INK }),
      abs(146, 96, 488, { height: 488, borderRadius: 488, overflow: 'hidden' }, face(d, 488, 488)),
      abs(490, 470, 150, { height: 150, borderRadius: 150, background: INK, border: `3px solid ${ORANGE}`, alignItems: 'center', justifyContent: 'center' },
        img(d.markLight, { width: 96, height: 77 })),
      // Stats beside the photo.
      abs(146, 680, 320, { flexDirection: 'column' },
        ...stats.map(([k, v], i) => h('div', { display: 'flex', flexDirection: 'column', gap: 6, padding: '26px 0', borderTop: i ? `1px solid ${INK2}` : 'none' },
          eyebrow(k, ORANGE, 15), display(v, 34, GROUND)))),
      abs(690, 80, 920, { flexDirection: 'column' },
        display(d.m.name, nameSize(d.m.name, 104, 84), GROUND),
        h('div', { display: 'flex', marginTop: 14, fontFamily: 'Fira Sans', fontSize: 22, letterSpacing: 4, color: ORANGE }, caps(d.roles.join(' · ')))),
      rule(868, 80, 920, INK2),
      abs(896, 80, 920, { flexDirection: 'column', gap: 14 },
        eyebrow('Specialties', ONDARK2, 15),
        h('div', { display: 'flex', flexWrap: 'wrap', gap: 10 },
          ...(d.m.focus || []).slice(0, 8).map((f) => h('div', { display: 'flex', fontSize: 22, color: GROUND, border: `1.5px solid ${INK2}`, borderRadius: 40, padding: '8px 20px' }, f)))),
      d.m.openTo?.length ? abs(1030, 80, 920, { flexDirection: 'column', gap: 8 },
        eyebrow('Open to', ONDARK2, 15), h('div', { fontSize: 24, color: GROUND }, listOf(d.m.openTo))) : null,
      d.m.headline ? abs(1140, 80, 920, { borderLeft: `3px solid ${ORANGE}`, paddingLeft: 18 },
        h('div', { fontFamily: 'Fira Sans', fontWeight: 300, fontSize: 30, lineHeight: 1.25, color: PALE, width: 880 }, d.m.headline)) : null,
      abs(1258, 80, 920, { justifyContent: 'space-between', alignItems: 'center' },
        img(d.logoLight, { width: 170, height: 37 }),
        h('div', { fontSize: 17, color: ONDARK2, whiteSpace: 'nowrap' }, d.url)));
  },
};

/* 3. Backstage pass: a laminated credential on a lanyard. */
const backstage = {
  name: 'Backstage pass',
  card: (d) => h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: GROUND },
    abs(0, 470, 140, { height: 210, background: ORANGE }),
    abs(0, 470, 140, { height: 210, background: 'linear-gradient(90deg, rgba(0,0,0,.12), rgba(255,255,255,.12) 50%, rgba(0,0,0,.12))' }),
    abs(178, 495, 90, { height: 58, borderRadius: 12, background: '#B9BAB3', border: `1.5px solid ${INK}` }),
    abs(222, 170, 740, { height: 1060, borderRadius: 26, background: INK, flexDirection: 'column', boxShadow: '0 40px 70px rgba(35,31,32,.35)', overflow: 'hidden' },
      h('div', { display: 'flex', justifyContent: 'center', paddingTop: 26 }, h('div', { width: 130, height: 20, borderRadius: 10, background: GROUND })),
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '34px 52px 0' },
        img(d.logoLight, { width: 230, height: 50 }), eyebrow(d.m.memberSince ? `Since ${d.m.memberSince}` : '', ORANGE, 16)),
      h('div', { display: 'flex', padding: '26px 52px 0' }, display('MEMBER', 128, GROUND, { letterSpacing: 18, lineHeight: 1 })),
      h('div', { display: 'flex', height: 6, width: 120, background: ORANGE, margin: '18px 52px 0' }),
      h('div', { display: 'flex', gap: 34, padding: '40px 52px 0', alignItems: 'center' },
        face(d, 270, 320, { borderRadius: 10, border: `3px solid ${ORANGE}` }),
        h('div', { display: 'flex', flexDirection: 'column', width: 350 },
          display(d.m.name, nameSize(d.m.name, 56, 46), GROUND),
          d.m.credentials ? h('div', { fontSize: 22, color: ONDARK2, marginTop: 10 }, d.m.credentials) : null,
          h('div', { fontSize: 22, color: GROUND, marginTop: 18, lineHeight: 1.35 }, d.roles.join(', ')),
          d.m.city ? h('div', { fontSize: 20, color: ONDARK2, marginTop: 4 }, d.m.city) : null)),
      h('div', { display: 'flex', flexDirection: 'column', padding: '48px 52px 0', gap: 14 },
        eyebrow('Access', ONDARK2, 15),
        h('div', { display: 'flex', flexWrap: 'wrap', gap: 10 },
          (d.m.openTo?.length ? d.m.openTo : ['Collaborating']).map((t) => h('div', { fontFamily: 'Fira Sans', fontSize: 20, letterSpacing: 2.5, padding: '9px 18px', borderRadius: 999, border: `1.5px solid ${GROUND}`, color: GROUND }, caps(t))))),
      h('div', { display: 'flex', flexDirection: 'column', padding: '52px 52px 0', gap: 12 },
        barcode(d.m.slug, 636, 70, GROUND),
        h('div', { fontSize: 15, letterSpacing: 3, color: ONDARK2 }, `MSC · ${caps(d.m.slug)}`)),
      h('div', { display: 'flex', marginTop: 'auto', background: ORANGE, color: INK, padding: '18px 52px', justifyContent: 'space-between', alignItems: 'center' },
        eyebrow('Community of practice', INK, 16), h('div', { fontSize: 16, color: INK }, 'mindshiftcollective.net')))),
};

/* 4. Whimsical: the MSC mark multiplied into a kaleidoscope, with the photo at its center. */
const SPARKS = [[150, 130, 20], [250, 930, 14], [520, 70, 12], [600, 980, 18], [860, 150, 16], [905, 900, 12], [110, 600, 10], [800, 520, 9]];
const STICK = [[210, 70, -8], [690, 760, 7], [760, 90, 5]];
const whimsy = {
  name: 'Whimsical',
  card: (d) => {
    const tags = [...d.roles, ...(d.m.focus || [])].slice(0, 3);
    const fills = [[ORANGE, INK], [BLUE, INK], [GROUND, INK]];
    return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', overflow: 'hidden', background: INK, fontFamily: 'DM Sans' },
      abs(-80, -180, 1440, { height: 1149, opacity: 0.45 }, img(d.markBigBlue, { width: 1440, height: 1149 })),
      abs(40, -40, 1160, { height: 925, transform: 'rotate(18deg)', opacity: 0.9 }, img(d.markBigMaroon, { width: 1160, height: 925 })),
      ...eye(d, 860, 130, 110, d.markBigOrange, 0),
      ...SPARKS.map(([t, l, s]) => abs(t, l, s, { height: s, background: GROUND, transform: 'rotate(45deg)' })),
      ...tags.map((t, i) => {
        const [top, left, rot] = STICK[i]; const [bg, fg] = fills[i];
        return abs(top, left, 280, { justifyContent: i === 1 ? 'flex-end' : 'flex-start' },
          h('div', { fontFamily: 'Fira Sans', fontSize: 24, fontWeight: 500, letterSpacing: 1, padding: '10px 22px', borderRadius: 999, background: bg, color: fg, transform: `rotate(${rot}deg)` }, t));
      }),
      abs(62, 80, 920, { justifyContent: 'center' }, eyebrow('Mind Shift Collective presents', GROUND, 18)),
      abs(1000, 60, 960, { flexDirection: 'column', alignItems: 'center' },
        display(d.m.name, nameSize(d.m.name, 112, 90), GROUND, { textAlign: 'center' }),
        d.m.headline ? h('div', { fontFamily: 'Fira Sans', fontWeight: 300, fontSize: 32, color: PALE, marginTop: 18, width: 880, textAlign: 'center', justifyContent: 'center', lineHeight: 1.3 }, d.m.headline) : null),
      abs(1262, 60, 960, { justifyContent: 'center' }, h('div', { fontSize: 18, color: ONDARK2, letterSpacing: 1 }, d.url)));
  },
};

/* 5. Medical and dry: a pharmacy label. */
const rxRow = (k, v, big) => h('div', { display: 'flex', borderTop: `1px solid ${GROUND}`, padding: '15px 0' },
  h('div', { width: 210, paddingTop: 8 }, eyebrow(k, MUTED, 16)),
  big ? display(v || '', 44, INK, { width: 620 }) : h('div', { width: 620, fontSize: 26, lineHeight: 1.35, color: INK }, v || ''));
const aux = (top, text, bg, fg) => abs(top, 70, 940, {},
  h('div', { display: 'flex', alignItems: 'center', background: bg, color: fg, padding: '12px 22px', fontSize: 18, fontWeight: 600, letterSpacing: 2, border: `1.5px solid ${INK}`, borderLeft: `10px solid ${INK}` }, caps(text)));
const rx = {
  name: 'Prescription label',
  card: (d) => h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: INK },
    abs(70, 70, 836, { height: 940, background: '#FBFBF8', border: `1.5px solid ${INK}`, flexDirection: 'column', padding: '40px 52px' },
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
        h('div', { display: 'flex', flexDirection: 'column', gap: 12 },
          img(d.logo, { width: 250, height: 54 }),
          h('div', { fontSize: 18, color: MUTED }, 'A community of practice · mindshiftcollective.net')),
        face(d, 170, 204, { border: `1.5px solid ${INK}` })),
      h('div', { display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 18 },
        display('Rx', 96, INK), h('div', { fontSize: 18, color: MUTED, letterSpacing: 2 }, `NO. ${caps(d.m.slug)}`)),
      h('div', { display: 'flex', height: 1.5, background: INK, margin: '8px 0 4px' }),
      rxRow('Member', d.m.name, true),
      rxRow('Credentials', d.m.credentials || 'On file'),
      rxRow('Indications', listOf(d.m.focus, 6)),
      d.m.headline ? rxRow('Sig', d.m.headline) : null,
      rxRow('Dispense', d.m.openTo?.length ? `${d.m.openTo.join(', ')}, as needed` : 'As needed'),
      rxRow('Refills', 'Unlimited'),
      h('div', { display: 'flex', marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' },
        barcode(d.m.slug, 360, 52),
        h('div', { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 16, color: MUTED },
          h('div', {}, d.m.city || ''), h('div', {}, d.m.memberSince ? `Filled ${d.m.memberSince}` : '')))),
    aux(1112, 'May cause collaboration', ORANGE, INK),
    aux(1184, 'Best taken with other builders', BLUE, INK),
    abs(1272, 70, 940, { justifyContent: 'flex-end' }, h('div', { fontSize: 14, color: MUTED }, 'For community use. Not medical advice.'))),
};

/* Link preview (1200x630): the photo in the eye of the mark, with name and tag. */
const og = (d) => h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: INK },
  abs(28, 28, 1144, { height: 574, border: `1.5px solid ${INK}` }),
  ...eye(d, 520, 108, 60, d.markBig),
  abs(110, 620, 500, { flexDirection: 'column' },
    img(d.logo, { width: 210, height: 46 }),
    display(d.m.name, nameSize(d.m.name, 68, 56), INK, { marginTop: 40 }),
    d.m.credentials ? h('div', { fontSize: 24, color: MUTED, marginTop: 10 }, d.m.credentials) : null,
    d.m.headline ? h('div', { display: 'flex', borderLeft: `3px solid ${ORANGE}`, paddingLeft: 16, marginTop: 28 }, display(d.m.headline, 30, INK, { lineHeight: 1.25 })) : null,
    h('div', { fontSize: 20, color: MUTED, marginTop: 30 }, d.m.city ? `${d.roles.join(', ')} · ${d.m.city}` : d.roles.join(', '))));

/* LinkedIn banner (1584x396): the member's own line and work up front, MSC only as a small credit.
   LinkedIn covers the lower left with the profile photo and crops the sides and edges on phones,
   so everything sits in a safe area from x=560 to x=1360 and y=70 to y=320. */
const domainOf = (u) => (u || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
export function BANNER(d, theme = 'light') {
  const dark = theme === 'dark';
  const bg = dark ? INK : GROUND, fg = dark ? GROUND : INK, soft = dark ? ONDARK2 : MUTED, line = dark ? INK2 : '#B9BAB3';
  const lead = d.m.headline || d.m.name;
  const size = lead.length > 100 ? 32 : lead.length > 70 ? 38 : 46;
  const site = domainOf(d.m.website);
  const top = [d.roles.join(' · '), d.m.city].filter(Boolean).join('  ·  ');
  const L = 560, W = 800;
  return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: bg, fontFamily: 'DM Sans', color: fg, overflow: 'hidden' },
    abs(-150, -170, 820, { height: 654, opacity: dark ? 0.1 : 0.13 }, img(dark ? d.markBigLight : d.markBig, { width: 820, height: 654 })),
    abs(0, 0, 1584, { height: 6, background: ORANGE }),
    abs(64, L, W, { height: 268, flexDirection: 'column', justifyContent: 'center', gap: 16 },
      eyebrow(top, ORANGE, 16),
      display(lead, size, fg, { lineHeight: 1.12 }),
      h('div', { display: 'flex', flexWrap: 'wrap', gap: 8, height: 38, overflow: 'hidden' },
        ...(d.m.focus || []).slice(0, 5).map((f) => h('div', { display: 'flex', fontSize: 17, color: fg, border: `1.5px solid ${line}`, borderRadius: 40, padding: '5px 14px' }, f))),
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: W },
        site ? h('div', { fontSize: 19, color: fg, fontWeight: 500 }, site) : h('div', {}, ''),
        h('div', { display: 'flex', alignItems: 'center', gap: 8 },
          img(dark ? d.markLight : d.mark, { width: 22, height: 18 }),
          h('div', { fontSize: 13, letterSpacing: 1.2, color: soft }, 'Powered by Mind Shift Collective')))));
}

/* Video call background (1920x1080): name and line in the upper left, the middle left clear for the person.
   Zoom and Teams show it unmirrored to others. */
export function VIDEO(d, theme = 'light') {
  const dark = theme === 'dark';
  const bg = dark ? INK : GROUND, fg = dark ? GROUND : INK, soft = dark ? ONDARK2 : MUTED;
  const site = domainOf(d.m.website);
  return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: bg, fontFamily: 'DM Sans', color: fg, overflow: 'hidden' },
    abs(560, 1300, 900, { height: 718, opacity: dark ? 0.09 : 0.12 }, img(dark ? d.markBigLight : d.markBig, { width: 900, height: 718 })),
    abs(0, 0, 1920, { height: 8, background: ORANGE }),
    abs(110, 120, 720, { flexDirection: 'column', gap: 14 },
      eyebrow([d.roles.join(' · '), d.m.city].filter(Boolean).join('  ·  '), ORANGE, 20),
      display(d.m.name, 76, fg),
      d.m.credentials ? h('div', { fontSize: 26, color: soft }, d.m.credentials) : null,
      d.m.headline ? h('div', { display: 'flex', borderLeft: `4px solid ${ORANGE}`, paddingLeft: 18, marginTop: 10 },
        display(d.m.headline, 34, fg, { lineHeight: 1.25, width: 680 })) : null),
    abs(980, 120, 1680, { justifyContent: 'space-between', alignItems: 'center' },
      site ? h('div', { fontSize: 24, fontWeight: 500, color: fg }, site) : h('div', {}, ''),
      h('div', { display: 'flex', alignItems: 'center', gap: 10 },
        img(dark ? d.markLight : d.mark, { width: 28, height: 22 }),
        h('div', { fontSize: 16, letterSpacing: 1.6, color: soft }, 'Powered by Mind Shift Collective'))));
}

/* Event QR card (1050x600, a 3.5 x 2 inch card at 300 dpi): scan to open the member's page. */
export function QRCARD(d) {
  return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: INK, overflow: 'hidden' },
    abs(0, 0, 1050, { height: 10, background: ORANGE }),
    abs(70, 56, 420, { height: 420, background: '#FFFFFF', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
      img(d.qr, { width: 336, height: 336 })),
    abs(500, 56, 420, { justifyContent: 'center' }, eyebrow('Scan to connect', ORANGE, 17)),
    abs(76, 530, 470, { height: 440, flexDirection: 'column', justifyContent: 'center', gap: 14 },
      display(d.m.name, d.m.name.length > 16 ? 50 : 58, INK),
      d.m.credentials ? h('div', { fontSize: 22, color: MUTED }, d.m.credentials) : null,
      d.m.headline ? h('div', { display: 'flex', borderLeft: `3px solid ${ORANGE}`, paddingLeft: 14, marginTop: 6 },
        h('div', { fontFamily: 'Fira Sans', fontWeight: 300, fontSize: 25, lineHeight: 1.3, width: 440 }, d.m.headline)) : null,
      h('div', { fontSize: 18, color: INK2, marginTop: 4 }, [d.roles.slice(0, 2).join(' · '), d.m.city].filter(Boolean).join('  ·  '))),
    abs(530, 530, 470, { alignItems: 'center', gap: 8 },
      img(d.mark, { width: 22, height: 18 }),
      h('div', { fontSize: 13, letterSpacing: 1.2, color: MUTED }, 'Powered by Mind Shift Collective')));
}

/* Company link preview (1200x630): the company's logo in a white tile, name, line and a short about. */
const clip = (s, n) => (s && s.length > n ? `${s.slice(0, s.lastIndexOf(' ', n)).replace(/[,;:.]$/, '')}…` : s || '');
export function COMPANY_OG(d) {
  const c = d.c;
  const tile = d.logoSrc
    ? h('div', { display: 'flex', width: 360, height: 360, background: '#FFFFFF', borderRadius: 28, alignItems: 'center', justifyContent: 'center', border: `1.5px solid ${INK}` }, img(d.logoSrc, { width: d.logoW, height: d.logoH }))
    : h('div', { display: 'flex', width: 360, height: 360, background: MAROON, borderRadius: 28, alignItems: 'center', justifyContent: 'center', color: GROUND, fontFamily: 'Fira Sans', fontWeight: 300, fontSize: 140 }, d.mono);
  const chips = publicFocus(c.expertise).slice(0, 4);
  return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: INK, overflow: 'hidden' },
    abs(-120, 820, 560, { height: 447, opacity: 0.08 }, img(d.markBig, { width: 560, height: 447 })),
    abs(28, 28, 1144, { height: 574, border: `1.5px solid ${INK}` }),
    abs(135, 90, 360, { height: 360 }, tile),
    abs(96, 520, 600, { flexDirection: 'column' },
      img(d.logo, { width: 210, height: 46 }),
      h('div', { display: 'flex', marginTop: 26 }, eyebrow('Company in the directory', ORANGE, 16)),
      display(c.name, c.name.length > 22 ? 50 : 62, INK, { marginTop: 14 }),
      d.line ? h('div', { fontSize: 22, color: MUTED, marginTop: 12 }, d.line) : null,
      c.about ? h('div', { display: 'flex', borderLeft: `3px solid ${ORANGE}`, paddingLeft: 16, marginTop: 24 }, h('div', { fontSize: 22, lineHeight: 1.4, color: INK2 }, clip(c.about, 150))) : null,
      chips.length ? h('div', { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24, height: 38, overflow: 'hidden' }, ...chips.map((f) => h('div', { display: 'flex', fontSize: 17, border: `1.5px solid ${INK}`, borderRadius: 40, padding: '5px 14px' }, f))) : null));
}

/* Directory link preview (1200x630): the faces of members who chose to be listed. */
export function DIRECTORY_OG(d) {
  const faces = d.faces.slice(0, 6);
  const S = 150, gap = 18;
  return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: GROUND, fontFamily: 'DM Sans', color: INK, overflow: 'hidden' },
    abs(-200, 700, 760, { height: 606, opacity: 0.10 }, img(d.markBig, { width: 760, height: 606 })),
    abs(28, 28, 1144, { height: 574, border: `1.5px solid ${INK}` }),
    abs(90, 90, 1000, { flexDirection: 'column' },
      img(d.logo, { width: 240, height: 53 }),
      h('div', { display: 'flex', marginTop: 26 }, eyebrow('The directory', ORANGE, 18)),
      display('Members of the collective', 72, INK, { marginTop: 14 }),
      h('div', { fontSize: 26, color: INK2, marginTop: 18, lineHeight: 1.35, width: 900 }, 'The cross-disciplinary team building psychedelic medicine and mental health care.')),
    abs(410, 90, 1000, { gap },
      ...faces.map((f, i) => h('div', { display: 'flex', width: S, height: S, borderRadius: S, overflow: 'hidden', border: `4px solid ${[ORANGE, BLUE, MAROON][i % 3]}` },
        f.photo ? img(f.photo, { width: S - 8, height: S - 8, objectFit: 'cover' }) : h('div', { display: 'flex', width: S - 8, height: S - 8, background: MAROON, color: GROUND, alignItems: 'center', justifyContent: 'center', fontFamily: 'Fira Sans', fontWeight: 300, fontSize: 52 }, f.initials)))));
}

export const STYLES = { fieldguide, baseball, backstage, whimsy, rx };
// The default card (field guide): card.png and the directory use it.
export const DEFAULT_STYLE = 'fieldguide';
export const CARD = STYLES[DEFAULT_STYLE].card;
export const OG = og;
