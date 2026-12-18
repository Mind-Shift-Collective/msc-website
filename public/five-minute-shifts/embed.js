/*
 * Mind Shift Collective Five-Minute Shifts, embed loader.
 * Put this where the talks should appear:
 *
 *   <div data-msc-talks data-type="nonprofit" data-limit="6">
 *     <a href="https://www.mindshiftcollective.net/five-minute-shifts/">Five-Minute Shifts: five-minute talks from Mind Shift Collective</a>
 *   </div>
 *   <script src="https://www.mindshiftcollective.net/five-minute-shifts/embed.js" async></script>
 *
 * Options (data- attributes, all optional): mode (auto | pick), talks (ids, for pick),
 * type, topic, collection, q, limit, layout (grid | list), theme, title.
 * Build the code at https://www.mindshiftcollective.net/five-minute-shifts/share/
 * The talks load in an iframe that grows to fit, so there is no inner scrollbar.
 */
(function () {
  var script = document.currentScript;
  var base = 'https://www.mindshiftcollective.net';
  try { if (script && script.src) base = new URL(script.src).origin; } catch (e) {}
  var KEYS = ['mode', 'talks', 'type', 'topic', 'collection', 'q', 'limit', 'layout', 'theme', 'title'];
  var frames = window.__mscTalkFrames = window.__mscTalkFrames || {};
  var count = 0;

  function mount(box) {
    if (box.getAttribute('data-msc-mounted')) return;
    box.setAttribute('data-msc-mounted', '1');
    var params = [];
    for (var i = 0; i < KEYS.length; i++) {
      var v = box.getAttribute('data-' + KEYS[i]);
      if (v !== null && v !== '') params.push(KEYS[i] + '=' + encodeURIComponent(v));
    }
    var id = 'msc-talks-' + (++count) + '-' + Math.random().toString(36).slice(2, 7);
    params.push('site=' + encodeURIComponent(location.hostname));
    params.push('frame=' + id);
    var f = document.createElement('iframe');
    f.src = base + '/five-minute-shifts/embed/?' + params.join('&');
    f.title = 'Five-Minute Shifts by Mind Shift Collective';
    f.loading = 'lazy';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write';
    f.setAttribute('allowfullscreen', '');
    f.setAttribute('scrolling', 'no');
    f.style.cssText = 'display:block;width:100%;max-width:100%;height:' + (parseInt(box.getAttribute('data-height'), 10) || 560) + 'px;border:0;background:transparent;overflow:hidden;';
    frames[id] = f;
    // Keep the plain link in the page for visitors without JavaScript and for search engines.
    var fallback = box.querySelector('a');
    if (fallback) fallback.style.display = 'none';
    box.appendChild(f);
  }

  if (!window.__mscTalksListening) {
    window.__mscTalksListening = true;
    window.addEventListener('message', function (ev) {
      var d = ev.data;
      if (!d || d.type !== 'msc-talks:height' || !frames[d.frame]) return;
      var f = frames[d.frame];
      if (ev.source !== f.contentWindow) return;
      var h = parseInt(d.height, 10);
      if (h > 0 && h < 20000) f.style.height = (h + 2) + 'px';
    });
  }

  function run() {
    var boxes = document.querySelectorAll('[data-msc-talks]');
    for (var i = 0; i < boxes.length; i++) mount(boxes[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
