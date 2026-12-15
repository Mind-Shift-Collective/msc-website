// The look of the shared member images. One template per style, each with a portrait "card"
// (1080x1350, for LinkedIn and Instagram posts) and a wide "og" image (1200x630, link previews).
// Layouts use Satori's subset of CSS: flexbox only, every element with more than one child needs display:flex.
// Absolute positioning works with top/left and a width; bottom/right are not reliable.

const h = (type, style, ...children) => ({ type, props: { style, children: children.flat().filter((c) => c !== null && c !== undefined && c !== false) } });
const img = (src, style) => ({ type: 'img', props: { src, style } });

const INK = '#231F20', GROUND = '#E0E2D8', TINT = '#EAEBE4', MUTED = '#6B6767';

function avatar(d, size) {
  return d.photo
    ? img(d.photo, { width: size, height: size, borderRadius: size, objectFit: 'cover', border: `8px solid ${d.accent}` })
    : h('div', { width: size, height: size, borderRadius: size, background: d.accent, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fira Sans', fontSize: size * 0.34, fontWeight: 500 }, d.m.initials);
}

// Neutral starting style. The chosen style (field guide plate, backstage pass or baseball card) replaces it.
const base = {
  card: (d) => h('div', { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: GROUND, padding: 72, position: 'relative', fontFamily: 'DM Sans', color: INK },
    h('div', { display: 'flex', alignItems: 'center', gap: 18 },
      img(d.mark, { width: 64, height: 51 }),
      h('div', { fontSize: 24, fontWeight: 600, letterSpacing: 4, color: MUTED }, 'MIND SHIFT COLLECTIVE · MEMBER')),
    h('div', { display: 'flex', justifyContent: 'center', marginTop: 90 }, avatar(d, 420)),
    h('div', { display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 56, width: 936 },
      h('div', { fontFamily: 'Fira Sans', fontSize: 76, fontWeight: 500, textAlign: 'center' }, d.m.name),
      d.m.credentials ? h('div', { fontSize: 30, color: MUTED, marginTop: 6 }, d.m.credentials) : null,
      d.m.headline ? h('div', { fontFamily: 'Fira Sans', fontSize: 38, color: '#752A32', marginTop: 30, width: 860, lineHeight: 1.3, textAlign: 'center', justifyContent: 'center' }, d.m.headline) : null),
    h('div', { display: 'flex', position: 'absolute', left: 72, top: 1240, width: 936, justifyContent: 'space-between', fontSize: 24, color: MUTED },
      h('div', {}, d.url), h('div', {}, `Member since ${d.m.memberSince || ''}`))),
  og: (d) => h('div', { width: '100%', height: '100%', display: 'flex', background: GROUND, padding: 64, gap: 56, alignItems: 'center', fontFamily: 'DM Sans', color: INK },
    avatar(d, 360),
    h('div', { display: 'flex', flexDirection: 'column', width: 660 },
      h('div', { fontSize: 20, fontWeight: 600, letterSpacing: 4, color: MUTED }, 'MIND SHIFT COLLECTIVE · MEMBER'),
      h('div', { fontFamily: 'Fira Sans', fontSize: 64, fontWeight: 500, marginTop: 18 }, d.m.name),
      d.m.headline ? h('div', { fontFamily: 'Fira Sans', fontSize: 32, color: '#752A32', marginTop: 18, lineHeight: 1.3 }, d.m.headline) : null,
      h('div', { fontSize: 22, color: MUTED, marginTop: 30 }, d.url))),
};

export const templates = { default: base };
