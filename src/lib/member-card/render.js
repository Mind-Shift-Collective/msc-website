// Renders a member's shareable images at build time (no browser, no runtime cost).
// Satori turns a layout into SVG with the brand fonts drawn as shapes; sharp turns that into a PNG.
// The look lives in a template (see templates.js), so the style can change without touching this file.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { templates } from './templates.js';

const root = process.cwd();
const font = (pkg, file) => fs.readFileSync(path.join(root, 'node_modules', '@fontsource', pkg, 'files', file));
let fonts;
function loadFonts() {
  fonts ??= [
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
let mark;
async function markUri() {
  if (!mark) {
    const buf = await sharp(path.join(root, 'public/brand/msc-mark.png')).resize({ width: 180 }).png().toBuffer();
    mark = `data:image/png;base64,${buf.toString('base64')}`;
  }
  return mark;
}

// Same accent as the member's directory card (from the first role).
export function accentFor(m) {
  const r = (m.roles?.[0] || '').toLowerCase();
  if (r.includes('founder') || r === 'builder' || r === 'educator') return '#FF4930';
  if (r === 'clinician' || r === 'researcher') return '#62A1F8';
  if (r === 'consultant' || r === 'operator') return '#D74339';
  return '#752A32';
}

export const SIZES = { card: { width: 1080, height: 1350 }, og: { width: 1200, height: 630 } };
export const CARD_STYLE = 'default';

export async function renderMember(m, format) {
  const { width, height } = SIZES[format];
  const roles = (m.roles || []).map((r) => (r === 'Other' ? m.otherRole : r)).filter(Boolean);
  const data = {
    m, roles, accent: accentFor(m),
    photo: await dataUri(m.photo, format === 'card' ? 900 : 520),
    mark: await markUri(),
    url: `mindshiftcollective.net/members/${m.slug}`,
  };
  const tree = templates[CARD_STYLE][format](data);
  const svg = await satori(tree, { width, height, fonts: loadFonts() });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
