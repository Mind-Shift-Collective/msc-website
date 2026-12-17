// Member kit: lets a member tweak their LinkedIn banner (headline, which tags show, website on or off)
// and download the result. It redraws the banner in the browser with the same layout as the build-time
// image in src/lib/member-card/templates.js (BANNER). Nothing is saved; the member's listing stays as reviewed.

const W = 1584, H = 396;
const INK = '#231F20', INK2 = '#4A4546', GROUND = '#E0E2D8', MUTED = '#6B6767', ONDARK2 = '#B9BAB3', ORANGE = '#FF4930';
const L = 560, BOX_W = 800, BOX_TOP = 64, BOX_H = 268, GAP = 16;

const markCache = {};
function loadMark() {
  if (!markCache.img) {
    markCache.img = new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = '/brand/msc-mark.png';
    });
  }
  return markCache.img;
}
// The MSC mark recolored (keeps its shape from the PNG's transparency).
async function mark(color, w, h) {
  const key = `${color}:${w}:${h}`;
  if (!markCache[key]) {
    const im = await loadMark();
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, h);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = color;
    x.fillRect(0, 0, w, h);
    markCache[key] = c;
  }
  return markCache[key];
}

// Width of text drawn with extra letter spacing.
const spacedWidth = (ctx, text, spacing) => ctx.measureText(text).width + spacing * Math.max(0, text.length - 1);
function drawSpaced(ctx, text, x, y, spacing) {
  if (!spacing) { ctx.fillText(text, x, y); return; }
  for (const ch of text) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + spacing; }
}
function wrap(ctx, text, width, spacing = 0) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (line && spacedWidth(ctx, test, spacing) > width) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function drawBanner(canvas, d, theme) {
  const dark = theme === 'dark';
  const bg = dark ? INK : GROUND, fg = dark ? GROUND : INK, soft = dark ? ONDARK2 : MUTED, line = dark ? INK2 : '#B9BAB3';
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'middle';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Large faint mark on the left, where LinkedIn's profile photo sits.
  ctx.globalAlpha = dark ? 0.1 : 0.13;
  ctx.drawImage(await mark(dark ? GROUND : INK, 820, 654), -170, -150);
  ctx.globalAlpha = 1;
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, 0, W, 6);

  // Measure each row, then center the block in the safe area.
  ctx.font = '400 16px "Fira Sans"';
  const eyebrowLines = d.top ? wrap(ctx, d.top.toUpperCase(), BOX_W, 2.88) : [];
  const eyebrowLH = 19;
  const lead = (d.headline || '').trim() || d.name;
  const size = lead.length > 100 ? 32 : lead.length > 70 ? 38 : 46;
  const headLH = size * 1.12;
  ctx.font = `300 ${size}px "Fira Sans"`;
  const headLines = wrap(ctx, lead, BOX_W, -size * 0.01);
  const tagsH = 38, footH = 24;
  const parts = [eyebrowLines.length * eyebrowLH, headLines.length * headLH, tagsH, footH].filter((v, i) => i !== 0 || v > 0);
  const total = parts.reduce((a, b) => a + b, 0) + GAP * (parts.length - 1);
  let y = BOX_TOP + (BOX_H - total) / 2;

  if (eyebrowLines.length) {
    ctx.font = '400 16px "Fira Sans"';
    ctx.fillStyle = ORANGE;
    for (const l of eyebrowLines) { drawSpaced(ctx, l, L, y + eyebrowLH / 2, 2.88); y += eyebrowLH; }
    y += GAP;
  }

  ctx.font = `300 ${size}px "Fira Sans"`;
  ctx.fillStyle = fg;
  for (const l of headLines) { drawSpaced(ctx, l, L, y + headLH / 2, -size * 0.01); y += headLH; }
  y += GAP;

  // Tag pills, one row only (like the build-time banner).
  ctx.font = '400 17px "DM Sans"';
  let x = L;
  const pillH = 33;
  for (const t of d.tags.slice(0, 5)) {
    const w = ctx.measureText(t).width + 28 + 3;
    if (x + w > L + BOX_W) break;
    roundRect(ctx, x + 0.75, y + 0.75, w - 1.5, pillH - 1.5, pillH / 2);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.fillText(t, x + 15.5, y + pillH / 2 + 1);
    x += w + 8;
  }
  y += tagsH + GAP;

  // Website on the left, a small MSC credit on the right.
  const mid = y + footH / 2;
  if (d.site) {
    ctx.font = '500 19px "DM Sans"';
    ctx.fillStyle = fg;
    ctx.fillText(d.site, L, mid);
  }
  ctx.font = '400 13px "DM Sans"';
  const credit = 'Powered by Mind Shift Collective';
  const cw = spacedWidth(ctx, credit, 1.2);
  const right = L + BOX_W;
  ctx.fillStyle = soft;
  drawSpaced(ctx, credit, right - cw, mid, 1.2);
  ctx.drawImage(await mark(dark ? GROUND : INK, 22, 18), right - cw - 8 - 22, mid - 9);
}

export function initBannerCustomizer(root) {
  if (!root) return;
  const d = JSON.parse(root.dataset.banner);
  const form = root.querySelector('[data-bc-form]');
  const headline = form.querySelector('[name="bc-headline"]');
  const tagBoxes = [...form.querySelectorAll('[name="bc-tag"]')];
  const showSite = form.querySelector('[name="bc-site"]');
  const note = form.querySelector('[data-bc-note]');
  const opts = [...root.querySelectorAll('[data-bc-theme]')];
  let used = false;

  const state = () => ({
    name: d.name, top: d.top,
    headline: headline.value,
    tags: tagBoxes.filter((b) => b.checked).map((b) => b.value),
    site: showSite && showSite.checked ? d.site : '',
  });

  async function render() {
    if (document.fonts?.load) {
      await Promise.all(['300 46px "Fira Sans"', '400 16px "Fira Sans"', '400 17px "DM Sans"', '500 19px "DM Sans"'].map((f) => document.fonts.load(f).catch(() => {})));
    }
    const s = state();
    for (const opt of opts) {
      const canvas = opt.querySelector('canvas');
      await drawBanner(canvas, s, opt.dataset.bcTheme);
      canvas.hidden = false;
      opt.querySelector('img').hidden = true;
    }
  }

  // Up to five tags, as on the banner.
  const limitTags = () => {
    const n = tagBoxes.filter((b) => b.checked).length;
    tagBoxes.forEach((b) => { b.disabled = !b.checked && n >= 5; });
    if (note) note.textContent = `${n} of 5`;
  };
  limitTags();

  form.addEventListener('input', () => {
    limitTags();
    if (!used) { used = true; window.umami?.track?.('Kit banner customized', { member: d.slug }); }
    render();
  });
  form.querySelector('[data-bc-reset]')?.addEventListener('click', () => {
    form.reset();
    limitTags();
    render();
  });

  // Downloads take the banner as it looks now.
  for (const opt of opts) {
    opt.querySelector('a[download]').addEventListener('click', (e) => {
      const canvas = opt.querySelector('canvas');
      if (canvas.hidden) return; // not customized: the ready-made PNG downloads as before
      e.preventDefault();
      canvas.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${d.slug}-linkedin-banner-${opt.dataset.bcTheme}.png`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }, 'image/png');
    });
  }
}
