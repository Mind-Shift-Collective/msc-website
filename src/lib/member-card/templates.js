// The looks of the shared member card, drawn in the MSC brand: ground #E0E2D8, ink #231F20, orange accents,
// Fira Sans Light for display type, DM Sans for text, 1.5px ink rules, and the MSC mark.
// CARD is the portrait member card (1080x1350, for LinkedIn and Instagram posts), drawn as a field guide plate; OG is the 1200x630 link preview.
// Layouts use Satori's subset of CSS: flexbox only, every element with more than one child needs display:flex.
// Absolute positioning works with top/left and a width; bottom/right are not reliable.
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

// Playful Latin name for the field guide, from the member's roles.
const LATIN = { founder: 'Fundator', 'co-founder': 'Fundator', builder: 'Constructor', consultant: 'consiliarius', clinician: 'Medicus', researcher: 'Investigator', educator: 'Doctor', operator: 'Operator', advisor: 'consiliarius', investor: 'Patronus' };
function binomial(d) {
  const parts = d.roles.map((r) => LATIN[r.toLowerCase()]).filter(Boolean);
  const genus = parts[0] ? parts[0][0].toUpperCase() + parts[0].slice(1) : 'Collega';
  return `${genus} ${(parts[1] || 'collectivus').toLowerCase()}`;
}

const rule = (top, left, width, color = INK, thick = 1.5) => abs(top, left, width, { height: thick, background: color });

/* Member card, field guide plate: a naturalist's specimen page, with the photo in the eye of the MSC mark. */
const fieldguide = {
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

export const CARD = fieldguide.card;
export const OG = og;
