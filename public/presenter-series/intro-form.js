/*
 * "Request an introduction" for Presenter Series talks and directory members.
 *
 * A link with data-member="<slug>" is a directory member (directory cards and member pages);
 * otherwise it is a Presenter Series talk.
 *
 * Any link with data-intro-form opens a short form right under it: name, email and a short note (required) on who they are and what they'd like to talk about.
 * It posts to the "intro-request" Netlify form (see IntroRequestForm.astro), which emails
 * hello@mindshiftcollective.net, so MSC makes the introduction and presenters' addresses stay private.
 * For directory members, the "MSC Directory Submissions" Apps Script then asks the member Yes or No
 * by email and introduces the two on Yes (docs/apps-script/directory-submissions.gs, docs/matching.md).
 * The link's own mailto: href stays as the fallback when scripts don't run.
 * The form sits in the page flow, so the embed widget's iframe grows to fit it.
 */
(function () {
  if (window.__mscIntroForm) return;
  window.__mscIntroForm = true;

  var css = '' +
    '.msc-intro{margin:10px 0 2px;padding:12px;border:1px solid var(--line,#DCDDD6);border-radius:14px;background:var(--card,#fff);font-size:14px;line-height:1.35;text-align:left}' +
    '.msc-intro p{margin:0 0 8px}' +
    '.msc-intro .ir-h{font-weight:600;color:var(--ink,#231F20)}' +
    '.msc-intro .ir-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}' +
    '.msc-intro input,.msc-intro textarea{flex:1 1 180px;min-width:0;width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid var(--line,#DCDDD6);border-radius:10px;font:inherit;background:var(--bg,#fff);color:var(--ink,#231F20)}' +
    '.msc-intro textarea{min-height:64px;resize:vertical;margin-bottom:8px}' +
    '.msc-intro .ir-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px}' +
    '.msc-intro button{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid var(--ink,#231F20);background:var(--ink,#231F20);color:var(--bg,#fff);font:inherit;font-weight:600;cursor:pointer}' +
    '.msc-intro button.ir-x{background:transparent;color:var(--ink,#231F20);border-color:var(--line,#DCDDD6)}' +
    '.msc-intro button:disabled{opacity:.6;cursor:default}' +
    '.msc-intro .ir-s{color:var(--muted,#6B6C66);font-size:13px}' +
    '.msc-intro .ir-msg{margin:8px 0 0;color:var(--ink-2,#3A3A36)}' +
    '.msc-intro .ir-msg:empty{display:none}' +
    '.msc-intro .ir-hp{position:absolute;left:-9999px}' +
    '.msc-intro input:focus-visible,.msc-intro textarea:focus-visible,.msc-intro button:focus-visible{outline:3px solid var(--orange,#FF4B33);outline-offset:1px}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var open = null;
  var n = 0;

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }

  function close(back) {
    if (!open) return;
    open.box.remove();
    open.link.setAttribute('aria-expanded', 'false');
    if (back) open.link.focus();
    open = null;
  }

  function info(a) {
    var card = a.closest('.tk');
    var d = card ? card.dataset : {};
    var who = a.dataset.who || (d.person && d.person !== 'Speaker to be announced' ? d.person + (d.org && d.org !== d.person ? ' (' + d.org + ')' : '') : d.org) || '';
    return { who: who, talk: a.dataset.talk || d.title || '', id: a.dataset.talkId || d.id || '', member: a.dataset.member || '' };
  }

  function build(a) {
    var t = info(a);
    var id = 'msc-intro-' + (++n);
    var box = el('form', { class: 'msc-intro', id: id, novalidate: '' });
    box.appendChild(el('p', { class: 'ir-h' }, 'Request an introduction' + (t.who ? ' to ' + t.who : '')));
    box.appendChild(el('p', { class: 'ir-s' }, 'Send this to Mind Shift Collective. We read every request and make the introduction by email, so no one\'s address is shared until both sides agree.'));
    var row = el('div', { class: 'ir-row' });
    var name = el('input', { name: 'name', type: 'text', required: '', autocomplete: 'name', placeholder: 'Your name', 'aria-label': 'Your name' });
    var email = el('input', { name: 'email', type: 'email', required: '', autocomplete: 'email', placeholder: 'Your email', 'aria-label': 'Your email' });
    row.appendChild(name); row.appendChild(email);
    box.appendChild(row);
    var note = el('textarea', { name: 'note', required: '', maxlength: '1000', placeholder: 'Who you are and what you\'d like to talk about', 'aria-label': 'Who you are and what you\'d like to talk about' });
    box.appendChild(note);
    var hp = el('p', { class: 'ir-hp', 'aria-hidden': 'true' });
    hp.appendChild(el('input', { name: 'ir_website', tabindex: '-1', autocomplete: 'off' }));
    box.appendChild(hp);
    var acts = el('div', { class: 'ir-acts' });
    var send = el('button', { type: 'submit' }, 'Send request');
    var x = el('button', { type: 'button', class: 'ir-x' }, 'Cancel');
    acts.appendChild(send); acts.appendChild(x);
    box.appendChild(acts);
    box.appendChild(el('p', { class: 'ir-s', style: 'margin:8px 0 0' }, 'We use your email only for this introduction.'));
    var msg = el('p', { class: 'ir-msg', role: 'status' });
    box.appendChild(msg);

    x.addEventListener('click', function () { close(true); });
    box.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!name.value.trim()) { msg.textContent = 'Add your name.'; name.focus(); return; }
      if (!email.value.trim() || !email.checkValidity()) { msg.textContent = 'Add an email we can reply to.'; email.focus(); return; }
      if (note.value.trim().length < 10) { msg.textContent = 'Add a line on who you are and what you\'d like to talk about.'; note.focus(); return; }
      var site = window.__mscSite || '';
      var data = new URLSearchParams();
      data.set('form-name', 'intro-request');
      data.set('subject', (t.member ? '[MSC Directory]' : '[MSC Presenter Series]') + ' Introduction request: ' + (t.who || t.talk));
      data.set('ir_website', hp.firstChild.value);
      data.set('name', name.value.trim());
      data.set('email', email.value.trim());
      data.set('note', note.value.trim());
      data.set('presenter', t.who);
      data.set('talk', t.talk);
      data.set('talk_id', t.id);
      data.set('member', t.member);
      data.set('page', location.pathname);
      data.set('site', site);
      send.disabled = true;
      msg.textContent = 'Sending…';
      fetch('/thank-you/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: data.toString() })
        .then(function (r) {
          if (!r.ok) throw new Error(String(r.status));
          while (box.firstChild) box.removeChild(box.firstChild);
          box.appendChild(el('p', { class: 'ir-h' }, 'Thanks, your request is in.'));
          box.appendChild(el('p', { class: 'ir-s', style: 'margin:0' }, t.member
            ? 'We\'ll ask ' + (t.who || 'them') + ' first. If they say yes, we\'ll introduce you both by email at ' + email.value.trim() + '.'
            : 'We\'ll follow up at ' + email.value.trim() + ' once we\'ve reached out' + (t.who ? ' to ' + t.who : '') + '.'));
          try {
            if (window.umami) {
              if (t.member) window.umami.track('Member intro sent', { member: t.member, from: a.dataset.from || '' });
              else window.umami.track('Presenter intro sent', { talk: t.talk, id: t.id, site: site || 'series' });
            }
          } catch (e) {}
          box.setAttribute('tabindex', '-1'); box.focus();
        })
        .catch(function () {
          send.disabled = false;
          msg.textContent = 'That did not go through. Please try again, or email hello@mindshiftcollective.net.';
        });
    });
    return box;
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-intro-form]');
    if (!a) return;
    ev.preventDefault();
    if (open && open.link === a) { close(true); return; }
    close(false);
    var box = build(a);
    (a.closest('[data-mail-host]') || a).insertAdjacentElement('afterend', box);
    a.setAttribute('aria-expanded', 'true');
    a.setAttribute('aria-controls', box.id);
    open = { link: a, box: box };
    box.querySelector('input[name=name]').focus();
  }, true);

  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && open && open.box.contains(document.activeElement)) { ev.stopPropagation(); close(true); } }, true);
})();
