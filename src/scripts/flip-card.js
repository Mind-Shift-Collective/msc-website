// Trading-card style member cards: the front is the member's card image, a tap flips it to a back
// with their QR code, what they are open to and a link to their page. Used on the kit page and the directory.
// flipCardHTML runs at build time (Astro) and in the browser, so one template serves both.
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// d: { slug, name, credentials, city, roles[], openTo[], img, from }
export function flipCardHTML(d) {
  const meta = [(d.roles || []).join(' · '), d.city].filter(Boolean).join(' · ');
  const open = (d.openTo || []).slice(0, 4);
  return `<div class="fc" data-fc data-member="${esc(d.slug)}" data-from="${esc(d.from || '')}">
  <div class="fc-in">
    <div class="fc-face fc-front"><img src="${esc(d.img)}" alt="${esc(d.name)}'s member card" width="1080" height="1350" loading="${d.eager ? 'eager' : 'lazy'}" decoding="async" /></div>
    <div class="fc-face fc-back" aria-hidden="true">
      <p class="fc-eye">Member of the collective</p>
      <p class="fc-name">${esc(d.name)}${d.credentials ? `<span>, ${esc(d.credentials)}</span>` : ''}</p>
      ${meta ? `<p class="fc-meta">${esc(meta)}</p>` : ''}
      ${open.length ? `<div class="fc-open"><span>Open to</span>${open.map((o) => `<b>${esc(o)}</b>`).join('')}</div>` : ''}
      <div class="fc-qr"><img src="/members/${esc(d.slug)}/qr.png" alt="" width="1200" height="1200" loading="lazy" /><span>Scan to open ${esc((d.name || '').split(' ')[0])}'s page</span></div>
      <a class="fc-go" href="/members/${esc(d.slug)}/" tabindex="-1" data-umami-event="Card back open" data-umami-event-member="${esc(d.slug)}" data-umami-event-from="${esc(d.from || '')}">View profile <span aria-hidden="true">→</span></a>
    </div>
  </div>
  <button type="button" class="fc-flip" aria-pressed="false" aria-label="Flip ${esc(d.name)}'s card"><svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M4 7a6 6 0 0 1 11-2M16 13a6 6 0 0 1-11 2M15 2v3h-3M5 18v-3h3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Flip</button>
</div>`;
}

function flip(card, to) {
  const on = to ?? !card.classList.contains('is-flipped');
  card.classList.toggle('is-flipped', on);
  card.querySelector('.fc-flip')?.setAttribute('aria-pressed', String(on));
  card.querySelector('.fc-back')?.setAttribute('aria-hidden', String(!on));
  card.querySelector('.fc-front')?.setAttribute('aria-hidden', String(on));
  const go = card.querySelector('.fc-go');
  if (go) go.tabIndex = on ? 0 : -1;
  if (on && window.umami) window.umami.track('Card flip', { member: card.dataset.member, from: card.dataset.from });
}
export const unflip = (card) => card && flip(card, false);

// One listener for the whole page, so cards added later (Surprise me) flip too.
let wired = false;
export function initFlips() {
  if (wired) return;
  wired = true;
  document.addEventListener('click', (e) => {
    const card = e.target.closest?.('[data-fc]');
    if (!card || e.target.closest('a')) return;
    // In a swipe deck, a tap on a card that is not centered only brings it into view.
    if (card.closest('[data-deck]') && !card.closest('.is-current')) return;
    flip(card);
  });
}

// A fair weekly rotation: members in a fixed shuffled order (by a hash of their slug), one per week,
// so everyone gets a turn before anyone repeats. Weeks start Monday.
const hash = (s) => { let x = 2166136261; for (const ch of s) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
export const weekNumber = (t = Date.now()) => Math.floor((t - Date.UTC(2026, 0, 5)) / (7 * 864e5));
export const weekStart = (w) => new Date(Date.UTC(2026, 0, 5) + w * 7 * 864e5).toISOString().slice(0, 10);
// picks: optional { 'YYYY-MM-DD' (the Monday): slug } to choose a member by hand for a week.
export function weeklyPick(list, t, picks = {}) {
  if (!list.length) return null;
  const w = weekNumber(t);
  const chosen = list.find((m) => m.slug === picks[weekStart(w)]);
  if (chosen) return chosen;
  const order = [...list].sort((a, b) => hash(a.slug) - hash(b.slug) || a.slug.localeCompare(b.slug));
  let i = ((w % order.length) + order.length) % order.length;
  // Don't repeat someone who was picked by hand the week before.
  if (order.length > 1 && order[i].slug === picks[weekStart(w - 1)]) i = (i + 1) % order.length;
  return order[i];
}
