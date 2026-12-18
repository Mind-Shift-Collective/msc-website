/* Hearts on Five-Minute Shifts talks, shared by the series page and the embeddable widget.
   Markup: <button type="button" class="heart" data-heart="TALK-ID" aria-pressed="false"
             aria-label="..."><svg>…</svg><span class="hn"></span></button>
   Counts come from /.netlify/functions/talk-hearts (see netlify/functions/talk-hearts.mjs).
   This browser remembers which talks it hearted, so the button shows filled on return.
   Each tap also fires a "msc-heart" event on the button ({ id, on }) for page analytics. */
(function () {
  var API = '/.netlify/functions/talk-hearts';
  var KEY = 'msc-talk-hearts';
  var mine = {};
  try { (JSON.parse(localStorage.getItem(KEY) || '[]') || []).forEach(function (id) { mine[id] = true; }); } catch (e) {}
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(Object.keys(mine))); } catch (e) {} };
  var counts = {};

  var buttons = function (id) { return [].slice.call(document.querySelectorAll(id ? '[data-heart="' + id + '"]' : '[data-heart]')); };
  var paint = function (id) {
    buttons(id).forEach(function (b) {
      var n = Math.max(counts[id] || 0, mine[id] ? 1 : 0);
      b.setAttribute('aria-pressed', mine[id] ? 'true' : 'false');
      var label = b.getAttribute('data-label') || 'this talk';
      b.setAttribute('aria-label', (mine[id] ? 'Remove your heart from ' : 'Heart ') + label + (n ? ' (' + n + ')' : ''));
      var hn = b.querySelector('.hn');
      if (hn) hn.textContent = n ? String(n) : '';
    });
  };
  var paintAll = function () { var seen = {}; buttons().forEach(function (b) { var id = b.getAttribute('data-heart'); if (!seen[id]) { seen[id] = 1; paint(id); } }); };

  paintAll();
  fetch(API).then(function (r) { return r.json(); }).then(function (d) {
    if (d && d.ok && d.counts) { counts = d.counts; paintAll(); }
  }).catch(function () {});

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-heart]');
    if (!b) return;
    ev.preventDefault();
    var id = b.getAttribute('data-heart');
    var on = !mine[id];
    if (on) mine[id] = true; else delete mine[id];
    counts[id] = Math.max(0, (counts[id] || 0) + (on ? 1 : -1));
    save();
    paint(id);
    if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    try { b.dispatchEvent(new CustomEvent('msc-heart', { bubbles: true, detail: { id: id, on: on } })); } catch (e) {}
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, on: on }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && typeof d.count === 'number') { counts[id] = d.count; paint(id); } })
      .catch(function () {});
  });
})();
