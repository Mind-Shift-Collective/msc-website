/*
 * Email choices for Five-Minute Shifts links.
 *
 * A plain mailto: link opens the visitor's default mail app, which for many people is a desktop app
 * they never set up. Any link with data-mail and a mailto: href instead opens a small menu right under
 * it: Gmail, Outlook (both on the web, in a new tab), the device's own mail app, or copy the email.
 * The menu sits in the page flow, so the embed widget's iframe grows to fit it.
 */
(function () {
  if (window.__mscMailMenu) return;
  window.__mscMailMenu = true;

  var css = '' +
    '.msc-mail{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 2px;padding:8px 10px;border:1px solid var(--line,#DCDDD6);border-radius:12px;background:var(--card,#fff);font-size:13px;line-height:1.2}' +
    '.msc-mail-l{color:var(--muted,#6B6C66);margin-right:2px}' +
    '.msc-mail a,.msc-mail button{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line,#DCDDD6);background:transparent;color:var(--ink,#231F20);font:inherit;font-weight:600;text-decoration:none;cursor:pointer}' +
    '.msc-mail a:hover,.msc-mail button:hover{background:var(--soft,#EEEFE8)}' +
    '.msc-mail a:focus-visible,.msc-mail button:focus-visible{outline:3px solid var(--orange,#FF4B33);outline-offset:1px}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function parse(href) {
    var rest = href.slice(7);
    var q = rest.indexOf('?');
    var to = decodeURIComponent(q < 0 ? rest : rest.slice(0, q));
    var subject = '', body = '';
    if (q >= 0) {
      rest.slice(q + 1).split('&').forEach(function (kv) {
        var i = kv.indexOf('=');
        var k = (i < 0 ? kv : kv.slice(0, i)).toLowerCase();
        var v = i < 0 ? '' : decodeURIComponent(kv.slice(i + 1));
        if (k === 'subject') subject = v;
        if (k === 'body') body = v;
      });
    }
    return { to: to, subject: subject, body: body };
  }

  function enc(s) { return encodeURIComponent(s || ''); }

  function link(label, href, newTab) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    a.target = newTab ? '_blank' : '_top';
    if (newTab) a.rel = 'noopener';
    return a;
  }

  function copy(text, btn) {
    var done = function () { var t = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = t; }, 1800); };
    var fallback = function () {
      var x = document.createElement('textarea'); x.value = text; document.body.appendChild(x); x.select();
      try { document.execCommand('copy'); } catch (e) {}
      x.remove(); done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  var open = null;
  function close() {
    if (!open) return;
    open.menu.remove();
    open.link.setAttribute('aria-expanded', 'false');
    open = null;
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-mail]');
    if (!a) {
      if (open && !open.menu.contains(ev.target)) close();
      return;
    }
    var href = a.getAttribute('href') || '';
    if (href.indexOf('mailto:') !== 0) return;
    ev.preventDefault();
    if (open && open.link === a) { close(); return; }
    close();

    var m = parse(href);
    var menu = document.createElement('div');
    menu.className = 'msc-mail';
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', 'Send this email with');
    var l = document.createElement('span'); l.className = 'msc-mail-l'; l.textContent = 'Send with';
    menu.appendChild(l);
    menu.appendChild(link('Gmail', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + enc(m.to) + '&su=' + enc(m.subject) + '&body=' + enc(m.body), true));
    menu.appendChild(link('Outlook', 'https://outlook.office.com/mail/deeplink/compose?to=' + enc(m.to) + '&subject=' + enc(m.subject) + '&body=' + enc(m.body), true));
    menu.appendChild(link('Mail app', href, false));
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Copy email';
    b.addEventListener('click', function () {
      copy((m.to ? 'To: ' + m.to + '\n' : '') + (m.subject ? 'Subject: ' + m.subject + '\n\n' : '') + m.body, b);
    });
    menu.appendChild(b);
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setTimeout(close, 0); });

    var host = a.closest('[data-mail-host]') || a;
    host.insertAdjacentElement('afterend', menu);
    a.setAttribute('aria-expanded', 'true');
    open = { link: a, menu: menu };
    menu.querySelector('a').focus({ preventScroll: true });
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && open) { var a = open.link; close(); a.focus(); }
  });
})();
