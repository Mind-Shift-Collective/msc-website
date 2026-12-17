// Renders a member's shareable images at build time (no browser, no runtime cost).
// Satori turns a layout into SVG with the brand fonts drawn as shapes; sharp turns that into a PNG.
// The look lives in a template (see templates.js), so the style can change without touching this file.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { STYLES, DEFAULT_STYLE, OG, BANNER, VIDEO, QRCARD, COMPANY_OG, DIRECTORY_OG } from './templates.js';
import QRCode from 'qrcode';
import { publicFocus } from '../directory-options.js';

const root = process.cwd();
const font = (pkg, file) => fs.readFileSync(path.join(root, 'node_modules', '@fontsource', pkg, 'files', file));
let fonts;
function loadFonts() {
  fonts ??= [
    { name: 'Fira Sans', weight: 300, style: 'normal', data: font('fira-sans', 'fira-sans-latin-300-normal.woff') },
    { name: 'Fira Sans', weight: 400, style: 'normal', data: font('fira-sans', 'fira-sans-latin-400-normal.woff') },
    { name: 'Fira Sans', weight: 500, style: 'normal', data: font('fira-sans', 'fira-sans-latin-500-normal.woff') },
    { name: 'Fira Sans', weight: 600, style: 'normal', data: font('fira-sans', 'fira-sans-latin-600-normal.woff') },
    { name: 'DM Sans', weight: 400, style: 'normal', data: font('dm-sans', 'dm-sans-latin-400-normal.woff') },
    { name: 'DM Sans', weight: 500, style: 'normal', data: font('dm-sans', 'dm-sans-latin-500-normal.woff') },
    { name: 'DM Sans', weight: 600, style: 'normal', data: font('dm-sans', 'dm-sans-latin-600-normal.woff') },
  ];
  return fonts;
}

// An image from /public as a small data URI (resized first so the SVG stays light).
async function dataUri(publicPath, size) {
  if (!publicPath) return null;
  const file = path.join(root, 'public', publicPath);
  if (!fs.existsSync(file)) return null;
  const buf = await sharp(file).resize(size, size, { fit: 'cover' }).png().toBuffer();
  return `data:image/png;base64,${buf.toString('base64')}`;
}
// The MSC mark and logo, recolored for light and dark grounds. Cached across members.
const brandCache = {};
async function brandUri(file, width, color) {
  const key = `${file}:${width}:${color}`;
  if (!brandCache[key]) {
    const src = sharp(path.join(root, 'public/brand', file)).resize({ width });
    const { data: alpha, info } = await src.clone().ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
    const buf = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: color } })
      .joinChannel(alpha, { raw: { width: info.width, height: info.height, channels: 1 } }).png().toBuffer();
    brandCache[key] = `data:image/png;base64,${buf.toString('base64')}`;
  }
  return brandCache[key];
}
async function brand() {
  return {
    mark: await brandUri('msc-mark.png', 180, '#231F20'),
    markLight: await brandUri('msc-mark.png', 180, '#E0E2D8'),
    markBig: await brandUri('msc-mark.png', 900, '#231F20'),
    markBigLight: await brandUri('msc-mark.png', 900, '#E0E2D8'),
    markBigOrange: await brandUri('msc-mark.png', 900, '#FF4930'),
    markBigBlue: await brandUri('msc-mark.png', 900, '#62A1F8'),
    markBigMaroon: await brandUri('msc-mark.png', 900, '#752A32'),
    logo: await brandUri('msc-logo.png', 600, '#231F20'),
    logoLight: await brandUri('msc-logo.png', 600, '#E0E2D8'),
  };
}

// Same accent as the member's directory card (from the first role).
export function accentFor(m) {
  const r = (m.roles?.[0] || '').toLowerCase();
  if (r.includes('founder') || r === 'builder' || r === 'educator') return '#FF4930';
  if (r === 'clinician' || r === 'researcher') return '#62A1F8';
  if (r === 'consultant' || r === 'operator') return '#D74339';
  return '#752A32';
}

export const SIZES = { card: { width: 1080, height: 1350 }, og: { width: 1200, height: 630 }, banner: { width: 1584, height: 396 }, video: { width: 1920, height: 1080 }, qrcard: { width: 1050, height: 600 } };

// The address a member's QR code opens: their page on the real domain.
export const memberUrl = (m) => `https://www.mindshiftcollective.net/members/${m.slug}/`;
// The member page with UTM tags, so Umami shows where a visit came from (QR scan, email signature, share).
// The page path already names the member; campaign names the arm of the site (member-kit, member-share).
export const memberLink = (m, source, medium, campaign = 'member-kit') =>
  `${memberUrl(m)}?${new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: campaign })}`;
export { DEFAULT_STYLE };
export const STYLE_LIST = Object.entries(STYLES).map(([id, t]) => ({ id, name: t.name }));
export const qrPng = (m, size = 1200) => QRCode.toBuffer(memberLink(m, 'qr', 'print'), { errorCorrectionLevel: 'M', margin: 2, width: size, color: { dark: '#231F20', light: '#FFFFFF' } });

// variant: the theme (light or dark) for banner and video, or the card style for card.
export async function renderMember(m, format, variant) {
  const theme = variant || 'light';
  const { width, height } = SIZES[format];
  const roles = (m.roles || []).map((r) => (r === 'Other' ? m.otherRole : r)).filter(Boolean);
  const data = {
    m: { ...m, focus: publicFocus(m.focus) }, roles, accent: accentFor(m),
    photo: await dataUri(m.photo, format === 'card' ? 1000 : 600),
    ...(await brand()),
    url: `mindshiftcollective.net/members/${m.slug}`,
  };
  if (format === 'qrcard') data.qr = await QRCode.toDataURL(memberLink(m, 'qr', 'print'), { errorCorrectionLevel: 'M', margin: 0, width: 768, color: { dark: '#231F20', light: '#FFFFFF' } });
  const tree = format === 'og' ? OG(data) : format === 'banner' ? BANNER(data, theme) : format === 'video' ? VIDEO(data, theme) : format === 'qrcard' ? QRCARD(data) : (STYLES[variant] || STYLES[DEFAULT_STYLE]).card(data);
  const svg = await satori(tree, { width, height, fonts: loadFonts() });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

// A company's link preview. The logo keeps its shape (fit inside a 300px box), on a white tile.
export async function renderCompanyOg(c, line, mono) {
  let logoSrc = null, logoW = 0, logoH = 0;
  const file = c.logo && path.join(root, 'public', c.logo);
  if (file && fs.existsSync(file)) {
    const buf = await sharp(file).resize(300, 300, { fit: 'inside' }).png().toBuffer();
    const meta = await sharp(buf).metadata();
    logoSrc = `data:image/png;base64,${buf.toString('base64')}`; logoW = meta.width; logoH = meta.height;
  }
  const tree = COMPANY_OG({ c, line, mono, logoSrc, logoW, logoH, ...(await brand()) });
  const svg = await satori(tree, { width: 1200, height: 630, fonts: loadFonts() });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}

// The directory's link preview, with the faces of listed members.
export async function renderDirectoryOg(list) {
  const faces = [];
  for (const m of list) faces.push({ initials: m.initials, photo: await dataUri(m.photo, 300) });
  const tree = DIRECTORY_OG({ faces, ...(await brand()) });
  const svg = await satori(tree, { width: 1200, height: 630, fonts: loadFonts() });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
