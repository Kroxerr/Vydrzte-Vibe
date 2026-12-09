/* ==========================================================================
   Vydržte. — microsite logic
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* CONFIG — edit here                                                 */
  /* ------------------------------------------------------------------ */
  const CONFIG = {
    // YouTube ID spotu (např. 'dQw4w9WgXcQ'). Prázdné = zobrazí se „Spot se právě natáčí“.
    youtubeId: '',
    // Endpoint pro odběr newsletteru (Ecomail / Mailchimp / Formspree…). Prázdné = demo režim.
    newsletterEndpoint: '',
    // Volitelný endpoint pro odhlášení (POST email). Prázdné = demo režim.
    unsubscribeEndpoint: '',
    heroHold: 5200,     // jak dlouho drží jedna kompozice v hero (ms)
    heroMorph: 1500,    // délka proměny (ms)
    holdMs: 1800,       // jak dlouho držet „Držte pro odběr“ (ms)
    cubesHold: 1800,    // kostky v newsletteru: pauza (ms)
    cubesMove: 950,     // kostky v newsletteru: přesun (ms)
  };

  const HERO = [
    { tab: 'Jazz', bg: '#A4D2B3', img: 'assets/img/hero-jazz.jpg', top: 0.55,
      lines: [['Do', 0], ['Vltavské', 0], ['filharmonie', 0], ['i na jazz', 1]],
      sub: 'Těšíme se na nové kulturní a společenské srdce Prahy. Už jen sedm let.' },
    { tab: 'Tanec', bg: '#FF9E9E', img: 'assets/img/hero-tanec.jpg', top: 0.18,
      lines: [['Do', 1], ['Vltavské', 1], ['filharmonie', 0.62], ['i na tanec', 0.08]],
      sub: 'Těšíme se na nové kulturní a společenské srdce Prahy. Už jen sedm let.' },
    { tab: 'Čtení', bg: '#ADD8E6', img: 'assets/img/hero-cteni.jpg', top: 0.35,
      lines: [['Do', 0], ['Vltavské', 0.12], ['filharmonie', 0.26], ['za dobrým', 0.74], ['čtením', 1]],
      sub: 'Těšíme se na nové kulturní a společenské srdce Prahy. Už jen sedm let.' },
    { tab: 'Káva', bg: '#F9E795', img: 'assets/img/hero-kava.jpg', top: 0.7,
      lines: [['Do', 0.55], ['Vltavské', 0.4], ['filharmonie', 0.2], ['na dobrou', 0], ['kávu', 0]],
      sub: 'Těšíme se na nové kulturní a společenské srdce Prahy. Už jen sedm let.' },
    { tab: '2033', bg: '#E3C986', img: 'assets/img/hero-voda.jpg', top: 0.62,
      lines: [['Sedm', 0], ['let uteče', 0.42], ['jak voda', 0.84]],
      sub: 'V roce 2033 otevřeme Vltavskou filharmonii.' },
  ];

  // background → [left sticker, right sticker] so the header stickers always contrast
  const NOTE_PAIRS = {
    '#A4D2B3': ['#F9E795', '#F9E795'],
    '#FF9E9E': ['#F9E795', '#ADD8E6'],
    '#ADD8E6': ['#F9E795', '#FF9E9E'],
    '#F9E795': ['#FF9E9E', '#A4D2B3'],
    '#E3C986': ['#F9E795', '#ADD8E6'],
    '#FFDAC1': ['#F9E795', '#A4D2B3'],
    '#F3EFEF': ['#F9E795', '#FF9E9E'],
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const metaTheme = $('meta[name="theme-color"]');

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
  function raf2(fn) { requestAnimationFrame(() => requestAnimationFrame(fn)); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ------------------------------------------------------------------ */
  /* Background colour                                                   */
  /* ------------------------------------------------------------------ */
  let currentBg = '';
  function setBg(hex) {
    hex = hex.toUpperCase();
    if (hex === currentBg) return;
    currentBg = hex;
    root.style.setProperty('--bg', hex);
    const pair = NOTE_PAIRS[hex] || ['#F9E795', '#FF9E9E'];
    root.style.setProperty('--note-a', pair[0]);
    root.style.setProperty('--note-b', pair[1]);
    if (metaTheme) metaTheme.setAttribute('content', hex);
  }

  /* ================================================================== */
  /* PEEL GEOMETRY — a corner folds over along a 45° line               */
  /* ================================================================== */
  function rrPoly(W, H, r, n) {
    r = Math.min(r, W / 2, H / 2);
    const pts = [];
    const arc = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    arc(W - r, r, -Math.PI / 2);
    arc(W - r, H - r, 0);
    arc(r, H - r, Math.PI / 2);
    arc(r, r, Math.PI);
    return pts;
  }
  function clipHalf(poly, f) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const A = poly[i], B = poly[(i + 1) % poly.length];
      const fa = f(A), fb = f(B);
      if (fa >= 0) out.push(A);
      if ((fa >= 0) !== (fb >= 0)) {
        const t = fa / (fa - fb);
        out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
      }
    }
    return out;
  }
  /** p = how far (px, measured along both edges) the corner is folded */
  function peelPolys(W, H, r, p, corner) {
    const rr = rrPoly(W, H, r, 6);
    const f = (q) => q[0] + (H - q[1]) - p;           // ≥0 → stays stuck
    let keep = clipHalf(rr, f);
    const cut = clipHalf(rr, (q) => -f(q));
    let flap = cut.map(([x, y]) => [y - (H - p), x + (H - p)]); // mirror over the fold line
    if (corner === 'br') { keep = keep.map(([x, y]) => [W - x, y]); flap = flap.map(([x, y]) => [W - x, y]); }
    return { keep, flap };
  }
  const polyCss = (pts, ox = 0, oy = 0) => 'polygon(' + pts.map(([x, y]) => `${(x + ox).toFixed(1)}px ${(y + oy).toFixed(1)}px`).join(',') + ')';

  function makePeel(face, flap, opts) {
    return { face, flap, p: 0, v: 0, target: 0, driven: false, corner: opts.corner || 'bl', r: opts.r || 14, W: 0, H: 0 };
  }
  function renderPeel(pc) {
    if (pc.p < 0.4) {
      pc.face.style.clipPath = '';
      pc.flap.style.display = 'none';
      return;
    }
    const W = pc.face.offsetWidth, H = pc.face.offsetHeight;
    if (!W || !H) return;
    const { keep, flap } = peelPolys(W, H, pc.r, pc.p, pc.corner);
    pc.face.style.clipPath = polyCss(keep);
    const K = Math.ceil(W + H);
    const fs = pc.flap.style;
    fs.display = 'block';
    fs.left = -K + 'px'; fs.top = -K + 'px';
    fs.width = W + 2 * K + 'px'; fs.height = H + 2 * K + 'px';
    fs.clipPath = polyCss(flap, K, K);
  }
  const springing = new Set();
  let springRaf = 0;
  function kick(pc) { springing.add(pc); if (!springRaf) springRaf = requestAnimationFrame(springLoop); }
  function springLoop() {
    springRaf = 0;
    for (const pc of springing) {
      if (pc.driven) { springing.delete(pc); continue; }
      pc.v = (pc.v + (pc.target - pc.p) * 0.2) * 0.64;
      pc.p += pc.v;
      if (Math.abs(pc.target - pc.p) < 0.15 && Math.abs(pc.v) < 0.15) { pc.p = pc.target; springing.delete(pc); }
      renderPeel(pc);
    }
    if (springing.size) springRaf = requestAnimationFrame(springLoop);
  }

  /* ================================================================== */
  /* STICKER BUTTONS                                                    */
  /* ================================================================== */
  function stickerInner(label, icon) {
    const parts = label.split('|');
    const ic = icon === 'play' ? '<span class="play-ico"></span>' : '';
    if (parts.length === 1) return `<span class="seg seg--c">${ic}${parts[0]}</span>`;
    return `<span class="seg seg--ink">${parts[0]}</span><span class="seg seg--c">${parts[1]}</span>`;
  }
  function enhanceSticker(btn) {
    if (btn._peel) return;
    const label = btn.dataset.label || btn.textContent.trim();
    const inner = stickerInner(label, btn.dataset.icon);
    btn.setAttribute('aria-label', label.replace('|', ' '));
    btn.innerHTML =
      `<span class="st-new" aria-hidden="true"><span class="st-face">${inner}</span></span>` +
      `<span class="st-sheet" aria-hidden="true"><span class="st-face">${inner}</span><span class="st-flap"></span></span>`;
    btn._sheet = $('.st-sheet', btn);
    btn._new = $('.st-new', btn);
    const face = $('.st-face', btn._sheet);
    btn._peel = makePeel(face, $('.st-flap', btn._sheet), { r: parseFloat(getComputedStyle(btn).getPropertyValue('--r')) || 14, corner: 'bl' });
    const hoverP = () => Math.min(22, face.offsetHeight * 0.42);
    const lift = () => { if (!btn._busy && !btn._holding) { btn._peel.target = hoverP(); kick(btn._peel); } };
    const drop = () => { if (!btn._busy && !btn._holding) { btn._peel.target = 0; kick(btn._peel); } };
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lift(); });
    btn.addEventListener('pointerleave', drop);
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) lift(); });
    btn.addEventListener('blur', drop);
  }
  function setStickerLabel(btn, label) {
    const inner = stickerInner(label, btn.dataset.icon);
    btn.setAttribute('aria-label', label.replace('|', ' '));
    $('.st-face', btn._new).innerHTML = inner;
    $('.st-face', btn._sheet).innerHTML = inner;
  }

  /** Peel the whole sticker off; a fresh one (optionally with a new label) sticks on in its place. */
  function peelOff(btn, newLabel) {
    if (btn._busy) return Promise.resolve();
    btn._busy = true;
    const pc = btn._peel, sheet = btn._sheet, neu = btn._new;
    if (newLabel) { $('.st-face', neu).innerHTML = stickerInner(newLabel, btn.dataset.icon); btn.setAttribute('aria-label', newLabel.replace('|', ' ')); }
    return new Promise((resolve) => {
      const finish = () => {
        sheet.classList.add('no-tr');
        sheet.classList.remove('is-off');
        pc.driven = false; pc.p = 0; pc.v = 0; pc.target = 0; renderPeel(pc);
        if (newLabel) $('.st-face', sheet).innerHTML = stickerInner(newLabel, btn.dataset.icon);
        raf2(() => { sheet.classList.remove('no-tr'); neu.classList.remove('is-on'); btn._busy = false; resolve(); });
      };
      if (reduceMotion) { neu.classList.add('is-on'); finish(); return; }
      const W = pc.face.offsetWidth, H = pc.face.offsetHeight;
      const from = pc.p, to = Math.max(from, (W + H) * 0.42);
      pc.driven = true;
      const t0 = performance.now(), D = 230;
      const step = (now) => {
        const t = clamp((now - t0) / D, 0, 1);
        pc.p = lerp(from, to, t * t);
        renderPeel(pc);
        if (t < 1) requestAnimationFrame(step);
        else {
          sheet.classList.add('is-off');
          setTimeout(() => neu.classList.add('is-on'), 120);
          setTimeout(finish, 460);
        }
      };
      requestAnimationFrame(step);
    });
  }
  $$('.sticker').forEach(enhanceSticker);

  /* ================================================================== */
  /* OVERLAY — Sledovat projekt (paper)                                  */
  /* ================================================================== */
  const follow = $('#follow');
  const toggleBtn = $('[data-action="toggle-follow"]');
  const paper = $('.paper', follow);
  const form = $('.nl-form', follow);
  const emailInput = form.elements.email;
  const errorEl = $('.form-error', follow);
  const formView = $('.paper-form', follow), doneView = $('.paper-done', follow);
  let lastFocus = null;

  // stripe text
  (function () {
    const t = 'Vydržte na Vltavskou filharmonii • ';
    $('.stripe-track', follow).textContent = t.repeat(16);
  })();

  function openFollow() {
    if (!follow.hidden && !follow.classList.contains('is-closing')) return;
    lastFocus = document.activeElement;
    follow.hidden = false;
    follow.classList.remove('is-closing');
    const sbw = window.innerWidth - root.clientWidth;
    document.body.style.paddingRight = sbw ? sbw + 'px' : '';
    $('.topbar').style.paddingRight = sbw ? `calc(var(--frame-mr) + ${sbw}px)` : '';
    document.body.classList.add('is-locked');
    toggleBtn.setAttribute('aria-expanded', 'true');
    peelOff(toggleBtn, 'Zavřít');
    raf2(() => { follow.classList.add('is-open'); drawHighlights(); });
    setTimeout(() => { drawHighlights(); (emailInput.offsetParent ? emailInput : paper).focus({ preventScroll: true }); }, 650);
  }
  function closeFollow() {
    if (follow.hidden || follow.classList.contains('is-closing')) return;
    follow.classList.remove('is-open');
    follow.classList.add('is-closing');
    toggleBtn.setAttribute('aria-expanded', 'false');
    peelOff(toggleBtn, 'Sledovat|projekt');
    setTimeout(() => {
      follow.hidden = true;
      follow.classList.remove('is-closing');
      document.body.classList.remove('is-locked');
      document.body.style.paddingRight = '';
      $('.topbar').style.paddingRight = '';
      if (!doneView.hidden) resetForm();
    }, reduceMotion ? 10 : 520);
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) lastFocus.focus({ preventScroll: true });
  }
  function resetForm() {
    form.reset();
    formView.hidden = false;
    doneView.hidden = true;
    $('.unsub-msg', follow).hidden = true;
    $('[data-action="unsubscribe"]', follow).hidden = false;
    errorEl.textContent = '';
    emailInput.removeAttribute('aria-invalid');
    resetHold();
  }

  document.addEventListener('keydown', (e) => {
    if (follow.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeFollow(); return; }
    if (e.key === 'Tab') {
      const items = [toggleBtn, ...$$('a[href], button:not([disabled]), input:not([tabindex="-1"]), [tabindex="0"]', paper)]
        .filter((el) => el.offsetParent !== null || el === toggleBtn);
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && (i === items.length - 1 || i === -1)) { e.preventDefault(); items[0].focus(); }
    }
  });

  /* highlighted titles: union of the line boxes, rounded like the shapes */
  function drawHighlight(title) {
    if (!title.offsetParent) return;
    const text = $('.hl-text', title);
    let svg = $('.hl-svg', title);
    if (!svg) {
      title.insertAdjacentHTML('afterbegin', '<svg class="hl-svg" aria-hidden="true"><path/></svg>');
      svg = $('.hl-svg', title);
    }
    const tr = title.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(title).fontSize);
    const range = document.createRange();
    range.selectNodeContents(text);
    const lines = [];
    Array.from(range.getClientRects()).forEach((r) => {
      if (r.width < 1) return;
      const l = lines.find((q) => Math.abs(q.top - r.top) < fs * 0.3);
      if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); l.bottom = Math.max(l.bottom, r.bottom); }
      else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    });
    const padY = fs * 0.02;
    const padX = fs * 0.14;
    const rects = lines.map((l) => ({ x: l.left - tr.left - padX, y: l.top - tr.top - padY, w: l.right - l.left + padX * 2, h: l.bottom - l.top + padY * 2 }));
    const fr = { x: -50, y: -50, w: tr.width + 100, h: tr.height + 100 };
    $('path', svg).setAttribute('d', Shape.regionPath(fr, rects, fs * 0.2, true));
  }
  function drawHighlights() { $$('.hl-title', follow).forEach(drawHighlight); }

  /* --------------------- hold-to-subscribe ---------------------------- */
  const holdBtn = $('[data-hold]', follow);
  const holdRow = $('.hold-row', follow);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const hold = { active: false, prog: 0, last: 0, raf: 0, done: false };

  function validEmail() {
    const ok = EMAIL_RE.test(emailInput.value.trim());
    if (!ok) {
      emailInput.setAttribute('aria-invalid', 'true');
      errorEl.textContent = emailInput.value.trim() ? 'Zkontrolujte prosím e-mailovou adresu.' : 'Nejdřív prosím vyplňte svůj e-mail.';
      holdBtn.classList.remove('is-shake'); void holdBtn.offsetWidth; holdBtn.classList.add('is-shake');
      emailInput.focus({ preventScroll: true });
    } else {
      emailInput.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
    return ok;
  }
  function holdStart(e) {
    if (hold.done || holdBtn._busy) return;
    if (e) e.preventDefault();
    if (!validEmail()) return;
    hold.active = true;
    holdBtn._holding = true;
    holdBtn.classList.add('is-holding');
    holdRow.classList.add('is-holding');
    holdBtn._peel.driven = true;
    hold.last = performance.now();
    if (!hold.raf) hold.raf = requestAnimationFrame(holdTick);
  }
  function holdEnd() {
    if (!hold.active) return;
    hold.active = false;
    holdBtn.classList.remove('is-holding');
    holdRow.classList.remove('is-holding');
    if (!hold.raf && !hold.done) hold.raf = requestAnimationFrame(holdTick);
  }
  function holdTick(now) {
    hold.raf = 0;
    const dt = now - hold.last; hold.last = now;
    hold.prog = clamp(hold.prog + (hold.active ? dt / CONFIG.holdMs : -dt / 280), 0, 1);
    const pc = holdBtn._peel;
    const W = pc.face.offsetWidth, H = pc.face.offsetHeight;
    const e = hold.prog;
    pc.p = (e * e * 0.7 + e * 0.3) * (W + H) * 0.68;
    renderPeel(pc);
    holdBtn._sheet.style.transform = `translateY(${(-6 * e).toFixed(2)}px) rotate(${(-3.5 * e * e).toFixed(2)}deg)`;
    if (hold.prog >= 1) { holdComplete(); return; }
    if (hold.active || hold.prog > 0) hold.raf = requestAnimationFrame(holdTick);
    else { pc.driven = false; holdBtn._holding = false; holdBtn._sheet.style.transform = ''; }
  }
  async function holdComplete() {
    hold.done = true; hold.active = false;
    holdBtn.classList.remove('is-holding'); holdRow.classList.remove('is-holding');
    const sheet = holdBtn._sheet;
    sheet.style.transform = '';
    sheet.classList.add('is-off');
    try {
      await Promise.all([submitEmail(), wait(520)]);
      $('.done-email', follow).textContent = emailInput.value.trim();
      formView.hidden = true;
      doneView.hidden = false;
      drawHighlights();
      $('.hl-title', doneView).focus({ preventScroll: true });
    } catch (err) {
      errorEl.textContent = 'Odeslání se nepovedlo. Zkuste to prosím za chvíli znovu.';
      resetHold();
    }
  }
  function resetHold() {
    hold.done = false; hold.active = false; hold.prog = 0;
    const sheet = holdBtn._sheet, pc = holdBtn._peel;
    sheet.classList.add('no-tr'); sheet.classList.remove('is-off'); sheet.style.transform = '';
    pc.driven = false; pc.p = 0; pc.v = 0; pc.target = 0; renderPeel(pc);
    holdBtn._holding = false;
    raf2(() => sheet.classList.remove('no-tr'));
  }
  async function submitEmail() {
    if (form.elements.website.value) return; // robot – pretend success
    if (!CONFIG.newsletterEndpoint) { await wait(400); return; }
    const res = await fetch(CONFIG.newsletterEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }

  holdBtn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    try { holdBtn.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    holdStart(e);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => holdBtn.addEventListener(ev, holdEnd));
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  holdBtn.addEventListener('click', (e) => e.preventDefault());
  holdBtn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { holdStart(e); }
    else if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
  });
  holdBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); holdEnd(); } });
  holdBtn.addEventListener('blur', holdEnd);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validEmail()) { errorEl.textContent = 'Teď podržte tlačítko „Držte pro odběr“.'; holdBtn.focus(); }
  });
  emailInput.addEventListener('input', () => { if (emailInput.hasAttribute('aria-invalid') && EMAIL_RE.test(emailInput.value.trim())) { emailInput.removeAttribute('aria-invalid'); errorEl.textContent = ''; } });

  async function unsubscribe(btn) {
    btn.disabled = true;
    try {
      if (CONFIG.unsubscribeEndpoint) {
        const fd = new FormData(); fd.append('email', emailInput.value.trim());
        await fetch(CONFIG.unsubscribeEndpoint, { method: 'POST', body: fd });
      } else await wait(300);
      btn.hidden = true;
      $('.unsub-msg', follow).hidden = false;
    } finally { btn.disabled = false; }
  }

  $$('[data-todo="privacy"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  /* ================================================================== */
  /* Global click → actions                                             */
  /* ================================================================== */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.hasAttribute('data-hold')) return;
    const action = el.dataset.action;
    const isSticker = el.classList.contains('sticker');
    switch (action) {
      case 'top':
        if (isSticker) peelOff(el);
        if (!follow.hidden) closeFollow();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        break;
      case 'toggle-follow':
        if (follow.hidden || follow.classList.contains('is-closing')) openFollow(); else closeFollow();
        break;
      case 'open-follow':
        if (isSticker) peelOff(el);
        setTimeout(openFollow, reduceMotion ? 0 : 260);
        break;
      case 'close-follow': closeFollow(); break;
      case 'play': peelOff(el); filmPlay(); break;
      case 'film-reset': filmReset(); break;
      case 'unsubscribe': unsubscribe(el); break;
    }
  });

  /* ================================================================== */
  /* Helpers for measuring                                              */
  /* ================================================================== */
  function relBox(el, parent) {
    const r = el.getBoundingClientRect(), p = parent.getBoundingClientRect();
    return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height };
  }
  function tightBox(el, parent) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rects.length) return relBox(el, parent);
    const p = parent.getBoundingClientRect();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of rects) { x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); }
    return { x: x0 - p.left, y: y0 - p.top, w: x1 - x0, h: y1 - y0 };
  }
  const dilate = (b, gx, gy = gx) => ({ x: b.x - gx, y: b.y - gy, w: b.w + 2 * gx, h: b.h + 2 * gy });
  function snapToFrame(h, fr, snap) {
    if (!h) return h;
    let x0 = h.x, y0 = h.y, x1 = h.x + h.w, y1 = h.y + h.h;
    if (x0 - fr.x < snap) x0 = fr.x - 6;
    if (fr.x + fr.w - x1 < snap) x1 = fr.x + fr.w + 6;
    if (y0 - fr.y < snap) y0 = fr.y - 6;
    if (fr.y + fr.h - y1 < snap) y1 = fr.y + fr.h + 6;
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function lerpBox(a, b, t) {
    if (!a && !b) return null;
    if (!a) a = { x: b.x + b.w / 2, y: b.y + b.h / 2, w: 0, h: 0 };
    if (!b) b = { x: a.x + a.w / 2, y: a.y + a.h / 2, w: 0, h: 0 };
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) };
  }

  /* ================================================================== */
  /* 1. HERO — morphing "frame minus text" shape                        */
  /* ================================================================== */
  const hero = $('.hero');
  const heroSvg = $('.hero-svg', hero);
  const heroPath = $('.hero-path', hero);
  const heroImgs = $('.hero-imgs', hero);
  const heroText = $('.hero-text', hero);
  const heroTabs = $('.hero-tabs', hero);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const MAXL = Math.max(...HERO.map((p) => p.lines.length));

  const sets = HERO.map((p, i) => {
    const set = document.createElement('div');
    set.className = 'hero-set';
    set.innerHTML =
      p.lines.map(([t], k) => `<div class="hl" style="--d:${(k * 0.06).toFixed(2)}s"><span>${t}</span></div>`).join('') +
      `<p class="hero-sub">${p.sub}</p>`;
    heroText.appendChild(set);
    const img = document.createElementNS(SVGNS, 'image');
    img.setAttribute('class', 'hero-img');
    img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    if (i === 0) img.setAttribute('href', p.img);
    heroImgs.appendChild(img);
    return { el: set, lines: $$('.hl', set), sub: $('.hero-sub', set), img };
  });
  window.addEventListener('load', () => sets.forEach((s, i) => s.img.setAttribute('href', HERO[i].img)));

  // bookmark tabs
  const tabs = HERO.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hero-tab';
    b.style.setProperty('--c', p.bg);
    b.setAttribute('aria-label', `Kompozice ${i + 1}: ${p.tab}`);
    b.innerHTML = `<span>${p.tab}</span>`;
    b.addEventListener('click', () => goTo(i));
    heroTabs.appendChild(b);
    return b;
  });

  const probe = document.createElement('div');
  probe.className = 'hl';
  probe.style.cssText = 'visibility:hidden;--hs:100px';
  probe.innerHTML = '<span style="transform:none">Hxg<i style="display:inline-block;width:0;height:0"></i></span>';
  heroText.appendChild(probe);

  let metrics = null;
  function measureMetrics() {
    const fam = getComputedStyle(probe).fontFamily;
    const c = document.createElement('canvas').getContext('2d');
    c.font = `400 100px ${fam}`;
    const ma = c.measureText('ÉŠĎklbdhÁ'), md = c.measureText('gjpqy');
    const asc = (ma.actualBoundingBoxAscent || 78) / 100;
    const desc = (md.actualBoundingBoxDescent || 20) / 100;
    const base = $('i', probe).offsetTop / 100;
    const ratios = sets.map((s) => {
      s.el.style.setProperty('--hs', '100px');
      return s.lines.map((l) => l.offsetWidth / 100);
    });
    metrics = { asc, desc, base, ratios };
  }

  let layouts = [];
  let headerHoles = [];
  let frame = { x: 0, y: 0, w: 0, h: 0 };
  let cur = 0;
  let morph = null;

  function computeLayouts() {
    const W = hero.clientWidth, H = hero.clientHeight;
    heroSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const m = parseFloat(getComputedStyle(root).getPropertyValue('--frame-m')) || 16;
    const tabsOn = W >= 900;
    const mR = tabsOn ? m + 58 : m;
    root.style.setProperty('--frame-mr', mR + 'px');
    frame = { x: m, y: m, w: W - m - mR, h: H - 2 * m };
    heroTabs.style.left = (frame.x + frame.w) + 'px';
    const narrow = frame.w < 700;

    sets.forEach((s) => {
      s.img.setAttribute('x', -30); s.img.setAttribute('y', -30);
      s.img.setAttribute('width', W + 60); s.img.setAttribute('height', H + 60);
    });

    const heroRect = hero.getBoundingClientRect();
    const heroDocTop = heroRect.top + window.scrollY;
    let headerBottom = frame.y;
    headerHoles = $$('.topbar .sticker').map((b) => {
      const r = b.getBoundingClientRect();
      const box = { x: r.left - heroRect.left, y: r.top - heroDocTop, w: r.width, h: r.height };
      headerBottom = Math.max(headerBottom, box.y + box.h);
      return box;
    });

    layouts = HERO.map((p, i) => {
      const s = sets[i];
      const n = p.lines.length;
      const maxRatio = Math.max(...metrics.ratios[i]);

      s.sub.style.maxWidth = narrow ? Math.min(frame.w * 0.92, 520) + 'px' : '';
      const subW = s.sub.offsetWidth, subH = s.sub.offsetHeight;
      const subFs = parseFloat(getComputedStyle(s.sub).fontSize);
      const subGap = subFs * 0.85;

      let size = Math.min((frame.w * 0.985) / (maxRatio + 0.3), narrow ? 999 : W * 0.118, 230);
      let R = clamp(size * 0.3, 14, 46);
      const bottomStack = subH + subGap * 2;
      const blockEm = (n - 1) * 1.0 + metrics.asc + metrics.desc + 0.14;
      const availTop0 = Math.max(headerBottom + 14, frame.y) + R * 1.3;
      const availBottom0 = frame.y + frame.h - bottomStack - R * 1.2;
      size = Math.max(36, Math.min(size, (availBottom0 - availTop0) / blockEm));
      R = clamp(size * 0.3, 14, 46);
      const gx = size * 0.13, gy = size * 0.065;
      const pad = Math.max(2, size * 0.02);

      const availTop = Math.max(headerBottom + 14, frame.y) + R * 1.3;
      const availBottom = frame.y + frame.h - bottomStack - R * 1.2;
      const blockH = blockEm * size;
      const top = availTop + clamp(p.top, 0, 1) * Math.max(0, availBottom - availTop - blockH);

      const lines = [], lineHoles = [];
      for (let k = 0; k < n; k++) {
        const w = metrics.ratios[i][k] * size;
        const x = frame.x + pad + p.lines[k][1] * Math.max(0, frame.w - 2 * pad - w);
        const baseline = top + (metrics.asc + 0.07) * size + k * size;
        lines.push({ x, y: baseline - metrics.base * size, w });
        lineHoles.push({ x: x - gx, y: baseline - metrics.asc * size - gy, w: w + 2 * gx, h: (metrics.asc + metrics.desc) * size + 2 * gy });
      }
      const stepT = R * 0.9;
      for (let k = 0; k < n - 1; k++) {
        const a = lineHoles[k], b = lineHoles[k + 1];
        const ar = a.x + a.w, br = b.x + b.w;
        if (Math.abs(ar - br) < stepT) { const mx = Math.max(ar, br); a.w = mx - a.x; b.w = mx - b.x; }
        if (Math.abs(a.x - b.x) < stepT) { const mn = Math.min(a.x, b.x); a.w += a.x - mn; a.x = mn; b.w += b.x - mn; b.x = mn; }
      }

      const subX = frame.x + pad;
      const subY = frame.y + frame.h - subGap - subH;
      const subHole = dilate({ x: subX, y: subY, w: subW, h: subH }, subGap);
      const snap = R * 1.5;
      const holes = [snapToFrame(subHole, frame, snap)];
      for (let k = 0; k < MAXL; k++) holes.push(k < n ? snapToFrame(lineHoles[k], frame, snap) : null);
      return { size, R, lines, sub: { x: subX, y: subY }, holes };
    });

    headerHoles = headerHoles.map((b) => snapToFrame(dilate(b, 12), frame, 40));
  }

  function placeText() {
    layouts.forEach((L, i) => {
      const s = sets[i];
      s.el.style.setProperty('--hs', L.size.toFixed(2) + 'px');
      s.lines.forEach((el, k) => { el.style.left = L.lines[k].x + 'px'; el.style.top = L.lines[k].y + 'px'; });
      s.sub.style.left = L.sub.x + 'px'; s.sub.style.top = L.sub.y + 'px';
    });
  }
  function renderHero(holes, R) {
    heroPath.setAttribute('d', Shape.regionPath(frame, holes.concat(headerHoles), R));
  }
  function setActive(i) {
    sets.forEach((s, k) => s.img.classList.toggle('is-active', k === i));
    tabs.forEach((t, k) => t.setAttribute('aria-current', k === i ? 'true' : 'false'));
    if (activeSection === hero) setBg(HERO[i].bg);
  }

  function goTo(n) {
    if (n === cur) return;
    if (morph) { cancelAnimationFrame(morph.raf); finishMorph(); }
    clearTimeout(cycleTimer);
    const from = cur, A = layouts[from], B = layouts[n];
    const outSet = sets[from], inSet = sets[n];
    const sameSub = HERO[from].sub === HERO[n].sub && Math.abs(A.sub.y - B.sub.y) < 1;
    outSet.sub.classList.toggle('keep', sameSub);
    inSet.sub.classList.toggle('keep', sameSub);
    outSet.el.classList.remove('is-in'); outSet.el.classList.add('is-out');
    cur = n;
    setActive(n);

    const D = reduceMotion ? 1 : CONFIG.heroMorph;
    const t0 = performance.now();
    let entered = false;
    const nH = A.holes.length;
    morph = { outSet, inSet, raf: 0 };
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      const holes = [];
      for (let k = 0; k < nH; k++) {
        const tk = easeIO(clamp((t - 0.04 * k) / (1 - 0.04 * (nH - 1)), 0, 1));
        holes.push(lerpBox(A.holes[k], B.holes[k], tk));
      }
      renderHero(holes, lerp(A.R, B.R, easeIO(t)));
      if (!entered && t > 0.5) { entered = true; inSet.el.classList.remove('is-out'); inSet.el.classList.add('is-in'); }
      if (t < 1) morph.raf = requestAnimationFrame(step);
      else finishMorph();
    };
    morph.raf = requestAnimationFrame(step);
    scheduleNext();
  }
  function finishMorph() {
    if (!morph) return;
    const { outSet, inSet } = morph;
    morph = null;
    inSet.el.classList.remove('is-out'); inSet.el.classList.add('is-in');
    renderHero(layouts[cur].holes, layouts[cur].R);
    if (outSet.sub.classList.contains('keep')) {
      outSet.sub.style.transition = 'none';
      outSet.sub.classList.remove('keep');
      raf2(() => { outSet.sub.style.transition = ''; });
    }
    inSet.sub.classList.remove('keep');
    setTimeout(() => {
      if (outSet === sets[cur]) return;
      outSet.el.querySelectorAll('.hl > span').forEach((sp) => { sp.style.transition = 'none'; });
      outSet.el.classList.remove('is-out');
      raf2(() => outSet.el.querySelectorAll('.hl > span').forEach((sp) => { sp.style.transition = ''; }));
    }, 650);
  }

  let cycleTimer = 0, heroVisible = true;
  function scheduleNext() {
    clearTimeout(cycleTimer);
    if (reduceMotion) return;
    cycleTimer = setTimeout(() => {
      if (heroVisible && !document.hidden) goTo((cur + 1) % HERO.length);
      else scheduleNext();
    }, CONFIG.heroHold + CONFIG.heroMorph);
  }
  function layoutHero() {
    if (!metrics) return;
    computeLayouts();
    placeText();
    if (!morph) renderHero(layouts[cur].holes, layouts[cur].R);
  }

  hero.addEventListener('pointermove', (e) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    const dx = ((e.clientX - r.left) / r.width - 0.5) * -26;
    const dy = ((e.clientY - r.top) / r.height - 0.5) * -18;
    heroImgs.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  });
  hero.addEventListener('pointerleave', () => { heroImgs.style.transform = ''; });
  new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; }, { threshold: 0.15 }).observe(hero);

  /* ================================================================== */
  /* Section background colours                                         */
  /* ================================================================== */
  let activeSection = hero;
  const bgObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      activeSection = e.target;
      const v = e.target.dataset.bg;
      setBg(v === 'hero' ? HERO[cur].bg : v);
    });
  }, { rootMargin: '-48% 0px -52% 0px' });
  $$('[data-bg]').forEach((s) => bgObserver.observe(s));
  setBg(HERO[0].bg);

  /* ================================================================== */
  /* 2. ABOUT — line-by-line reveal                                      */
  /* ================================================================== */
  const lineEls = $$('[data-lines]').map((el) => {
    // tokenise once: words (text) and pills (elements)
    const tokens = [];
    Array.from(el.childNodes).forEach((ch) => {
      if (ch.nodeType === 3) ch.textContent.split(/\s+/).forEach((w) => { if (w) tokens.push(w.replace(/&/g, '&amp;').replace(/</g, '&lt;')); });
      else if (ch.nodeType === 1) tokens.push(ch.outerHTML);
    });
    return { el, tokens, w: 0 };
  });
  function splitLines(item) {
    const { el, tokens } = item;
    const w = el.clientWidth;
    if (w === item.w) return;
    item.w = w;
    const wasIn = el.classList.contains('is-in');
    el.innerHTML = tokens.map((t) => `<span class="tk">${t}</span>`).join(' ');
    const tks = $$('.tk', el);
    const lines = [];
    let lastTop = null;
    tks.forEach((t) => {
      const top = t.offsetTop;
      if (lastTop === null || top > lastTop + 4) { lines.push([]); lastTop = top; }
      lines[lines.length - 1].push(t.innerHTML);
    });
    if (wasIn) el.classList.add('no-anim');
    el.innerHTML = lines.map((l, i) => `<span class="ln"><span class="ln-in" style="--i:${i}">${l.join(' ')}</span></span>`).join('');
    if (wasIn) raf2(() => el.classList.remove('no-anim'));
  }
  const revealIO = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.25 });
  lineEls.forEach((it) => revealIO.observe(it.el));
  const facts = $('.facts');
  $$('li', facts).forEach((li, i) => li.style.setProperty('--i', i));
  revealIO.observe(facts);

  /* ================================================================== */
  /* 3. FILM — notch shape that opens into the player                   */
  /* ================================================================== */
  const film = $('.film-frame');
  const filmSvg = $('.film-svg', film);
  const filmPath = $('.film-path', film);
  const filmTab = $('.film-tab', film);
  const filmTag = $('.film-tag', film);
  const filmMedia = $('.film-media', film);
  const filmSoon = $('.film-soon', film);
  let filmHoles = [], filmFrame = null, filmR = 30, filmOpen = false, filmAnim = 0;

  function layoutFilm() {
    const W = film.clientWidth, H = film.clientHeight;
    filmSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    filmFrame = { x: 0, y: 0, w: W, h: H };
    filmR = clamp(W * 0.026, 18, 42);
    const g = clamp(W * 0.018, 14, 28);
    filmHoles = [
      snapToFrame(dilate(tightBox(filmTab, film), g), filmFrame, filmR * 1.5),
      snapToFrame(dilate(tightBox(filmTag, film), g * 0.8), filmFrame, filmR * 1.5),
    ];
    if (!filmAnim) renderFilm(filmOpen ? 1 : 0);
  }
  function renderFilm(t) {
    const [a, b] = filmHoles;
    const c = [{ x: a.x, y: a.y, w: 0, h: 0 }, { x: b.x + b.w, y: b.y + b.h, w: 0, h: 0 }];
    filmPath.setAttribute('d', Shape.regionPath(filmFrame, filmHoles.map((h, k) => lerpBox(h, c[k], t)), filmR));
  }
  function animateFilm(from, to, done) {
    cancelAnimationFrame(filmAnim);
    const D = reduceMotion ? 1 : 950, t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      renderFilm(lerp(from, to, easeIO(t)));
      if (t < 1) filmAnim = requestAnimationFrame(step); else { filmAnim = 0; done && done(); }
    };
    filmAnim = requestAnimationFrame(step);
  }
  function filmPlay() {
    if (filmOpen) return;
    filmOpen = true;
    film.dataset.state = 'open';
    setTimeout(() => animateFilm(0, 1, () => {
      if (CONFIG.youtubeId) {
        filmMedia.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(CONFIG.youtubeId)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="Vydržte. – TV spot" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        filmMedia.hidden = false;
      } else {
        filmSoon.hidden = false;
      }
    }), 250);
  }
  function filmReset() {
    filmMedia.hidden = true; filmMedia.innerHTML = '';
    filmSoon.hidden = true;
    filmOpen = false;
    film.dataset.state = 'idle';
    animateFilm(1, 0);
    setTimeout(() => $('.sticker--play', film).focus({ preventScroll: true }), 50);
  }

  /* ================================================================== */
  /* 4. STICKY-NOTE WALL                                                */
  /* ================================================================== */
  const PILES = [
    { label: 'TV spot', c: '#FF9E9E' },
    { label: 'Rádio', c: '#F9E795' },
    { label: 'Ulice', c: '#A4D2B3' },
  ];
  const IDEAS = [
    { p: 0, c: '#FF9E9E', art: 'ice', title: 'Ledová koupel', text: 'Spot začíná ve vaně plné ledu. Z vody se vynoří paní Medvecká i Smetanova Vltava.' },
    { p: 0, c: '#F9E795', art: 'glass', title: 'Zelené smoothie', text: 'Špenát, kapusta a kdovíco ještě. Zhluboka se nadechnout a vypít.' },
    { p: 0, c: '#ADD8E6', art: 'row', title: 'Veslování po Vltavě', text: 'Každé ráno pár temp. Kondice na sedm let dopředu.' },
    { p: 0, c: '#FFDAC1', art: 'stairs', title: 'Schody po dvou', text: 'Z náplavky až k Vltavské. Tam, kde v roce 2033 otevřeme.' },
    { p: 0, c: '#A4D2B3', art: 'building', title: 'Vydechnout úžasem', text: 'Na konci spotu se na okamžik zjeví budova Vltavské filharmonie.' },
    { p: 1, c: '#F9E795', art: 'rope', title: 'Babička se švihadlem', text: '„Babi, co děláš?“ „Chci být ve formě.“ „Ty máš rande?“ „Za sedm let.“' },
    { p: 1, c: '#FFDAC1', art: 'music', title: 'Smetana, nebo Dvořák?', text: '„A jak se jmenuje?“ Rozhlasový spot, který vás doběhne v kuchyni i v autě.' },
    { p: 2, c: '#A4D2B3', art: 'poster', title: 'I na jazz, i na tanec', text: 'Plakáty po celé Praze ukazují, co všechno v nové budově zažijete.' },
    { p: 2, c: '#ADD8E6', art: 'cup', title: 'Na dobrou kávu', text: 'Nejen koncerty. Kavárna, knihovna, terasy i zelená střecha pro každého.' },
    { p: 2, c: '#E3C986', art: 'wave', title: 'Sedm let uteče jak voda', text: 'Odpočet do roku 2033 začíná teď. Vydržte.' },
  ];
  const S = 'stroke="#181A34" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const B = 'fill="#181A34"';
  const ART = {
    ice: `<path ${S} d="M8 50h104v6a28 28 0 0 1-28 28H36A28 28 0 0 1 8 56z"/><rect ${S} x="30" y="28" width="20" height="20" rx="6" transform="rotate(-14 40 38)"/><rect ${S} x="58" y="18" width="17" height="17" rx="5" transform="rotate(12 66 26)"/><rect ${S} x="82" y="30" width="15" height="15" rx="5"/><circle ${B} cx="64" cy="50" r="8"/>`,
    glass: `<path ${S} d="M36 22l8 66h32l8-66z"/><path ${S} d="M70 4l-8 52"/><path ${S} d="M40 44h40" stroke-dasharray="2 7"/><circle ${B} cx="58" cy="70" r="7"/><circle ${S} cx="96" cy="30" r="5"/><circle ${S} cx="22" cy="52" r="4"/>`,
    row: `<path ${S} d="M4 74q12-10 24 0t24 0t24 0t24 0t24 0"/><path ${S} d="M14 62h92"/><path ${S} d="M26 30l66 50"/><circle ${B} cx="62" cy="44" r="8"/><path ${S} d="M62 54v8"/>`,
    stairs: `<path ${S} d="M6 92h22V74h22V56h22V38h22V20h20"/><path ${S} d="M16 64Q34 18 58 44" stroke-dasharray="3 8"/><circle ${B} cx="84" cy="12" r="8"/>`,
    building: `<path ${S} d="M6 86h108M16 70h90M28 54h70M42 38h44"/><path ${S} d="M24 86V70M44 86V54M64 86V38M84 86V54M100 86V70"/><circle ${B} cx="96" cy="18" r="8"/><path ${S} d="M20 18h6M23 15v6"/>`,
    rope: `<path ${S} d="M18 26Q60 128 102 26"/><path ${S} d="M12 18l8 12M108 18l-8 12"/><circle ${B} cx="60" cy="30" r="9"/><path ${S} d="M60 40v20M48 52h24"/>`,
    music: `<circle ${B} cx="38" cy="76" r="10"/><circle ${B} cx="84" cy="66" r="10"/><path ${S} d="M47 76V22l46-8v52"/><path ${S} d="M47 34l46-8"/><path ${S} d="M14 30q6-8 12 0t12 0" />`,
    poster: `<rect ${S} x="28" y="6" width="64" height="88" rx="10"/><path ${S} d="M28 40h22a6 6 0 0 0 6-6v-6a6 6 0 0 1 6-6h30"/><path ${S} d="M38 58h30M38 66h22"/><circle ${B} cx="78" cy="78" r="6"/>`,
    cup: `<path ${S} d="M26 42h62v22a22 22 0 0 1-22 22H48a22 22 0 0 1-22-22z"/><path ${S} d="M88 50h6a10 10 0 0 1 0 20h-6"/><path ${S} d="M46 30q-6-8 0-14t0-14M62 30q-6-8 0-14"/><circle ${B} cx="57" cy="60" r="7"/>`,
    wave: `<path ${S} d="M4 70q14-12 28 0t28 0t28 0t28 0M4 86q14-12 28 0t28 0t28 0t28 0"/><circle ${S} cx="60" cy="30" r="20"/><path ${S} d="M60 18v12l8 6"/><circle ${B} cx="96" cy="16" r="6"/>`,
  };

  const board = $('.board');
  const notes = IDEAS.map((idea, i) => {
    const el = document.createElement('div');
    el.className = 'note';
    el.tabIndex = 0;
    el.setAttribute('role', 'listitem');
    el.setAttribute('aria-label', `${idea.title}. ${idea.text}`);
    el.style.setProperty('--c', idea.c);
    el.innerHTML =
      `<div class="note-face">` +
      `<div class="note-top"><span>${String(i + 1).padStart(2, '0')}</span><span>${PILES[idea.p].label}</span></div>` +
      `<div class="note-art"><svg viewBox="0 0 120 100" aria-hidden="true">${ART[idea.art]}</svg></div>` +
      `<p class="note-title">${idea.title}</p><p class="note-text">${idea.text}</p>` +
      `</div><span class="st-flap"></span>`;
    board.appendChild(el);
    const peel = makePeel($('.note-face', el), $('.st-flap', el), { r: 26, corner: 'br' });
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !el.classList.contains('is-dragging')) { peel.target = 34; kick(peel); } });
    el.addEventListener('pointerleave', () => { peel.target = 0; kick(peel); });
    return { el, idea, peel, x: 0, y: 0, rot: 0, z: 0, fx: null, fy: null, moved: false };
  });
  const pileEls = PILES.map((p, pi) => {
    const slot = document.createElement('div'); slot.className = 'pile-slot';
    const lab = document.createElement('div'); lab.className = 'pile-label';
    lab.innerHTML = `<span class="chip-dot" style="--c:${p.c}"></span>${p.label}<span class="count">${IDEAS.filter((d) => d.p === pi).length}</span>`;
    board.prepend(slot); board.prepend(lab);
    return { slot, lab };
  });
  let zTop = 100, boardW = 0, boardH = 0, noteW = 300, pileBase = [];

  function applyNote(n, extra) {
    const el = n.el;
    el.style.setProperty('--x', n.x.toFixed(1) + 'px');
    el.style.setProperty('--y', n.y.toFixed(1) + 'px');
    el.style.setProperty('--rot', n.rot.toFixed(2) + 'deg');
    el.style.setProperty('--s', extra && extra.s ? extra.s : 1);
    el.style.zIndex = n.z;
  }
  function layoutBoard() {
    boardW = board.clientWidth;
    const cols = boardW >= 900 ? 3 : boardW >= 600 ? 2 : 1;
    noteW = Math.round(clamp(boardW / cols * 0.78, 250, 320));
    if (cols === 1) noteW = Math.round(Math.min(boardW * 0.86, 320));
    notes.forEach((n) => n.el.style.setProperty('--nw', noteW + 'px'));
    const labelH = 44, rowH = noteW + labelH + 90;
    const rows = Math.ceil(PILES.length / cols);
    if (cols < 3) { boardH = rows * rowH + 20; board.style.height = boardH + 'px'; }
    else { board.style.height = ''; boardH = board.clientHeight; }
    const colW = boardW / cols;
    pileBase = PILES.map((_, pi) => {
      const c = pi % cols, r = Math.floor(pi / cols);
      const cx = c * colW + colW / 2;
      const yTop = cols < 3 ? r * rowH : Math.max(0, (boardH - (noteW + labelH + 40)) / 2) + (pi === 1 ? 50 : pi === 2 ? -10 : 20);
      const x = cx - noteW / 2, y = yTop + labelH;
      pileEls[pi].lab.style.left = x + 'px'; pileEls[pi].lab.style.top = yTop + 'px';
      Object.assign(pileEls[pi].slot.style, { left: x + 'px', top: y + 'px', width: noteW + 'px', height: noteW + 'px' });
      return { x, y };
    });
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const counters = [0, 0, 0];
    notes.forEach((n) => {
      const pi = n.idea.p, k = counters[pi]++;
      if (n.moved && n.fx !== null) {
        n.x = clamp(n.fx * boardW, -noteW * 0.25, boardW - noteW * 0.75);
        n.y = clamp(n.fy * boardH, -20, boardH - noteW * 0.6);
      } else {
        n.x = pileBase[pi].x + k * 7 - 6;
        n.y = pileBase[pi].y + k * 6 - 4;
        n.rot = (rnd() - 0.5) * 7;
      }
      if (!n.z) n.z = 50 - k;
      applyNote(n);
    });
  }
  function nearestPile(n) {
    let best = 0, bd = Infinity;
    pileBase.forEach((p, i) => { const d = Math.hypot(p.x - n.x, p.y - n.y); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function sendToBack(n) {
    const pi = nearestPile(n);
    const minZ = Math.min(...notes.map((m) => m.z));
    n.el.classList.add('is-flying');
    n.x += noteW * 0.35; n.y -= noteW * 0.2; n.rot += 14;
    applyNote(n, { s: 1.04 });
    setTimeout(() => {
      n.z = minZ - 1;
      const k = notes.filter((m) => nearestPile(m) === pi && m !== n).length;
      n.x = pileBase[pi].x + Math.min(k, 5) * 7 - 6;
      n.y = pileBase[pi].y + Math.min(k, 5) * 6 - 4;
      n.rot = (Math.random() - 0.5) * 7;
      n.fx = n.x / boardW; n.fy = n.y / boardH; n.moved = true;
      applyNote(n);
      setTimeout(() => n.el.classList.remove('is-flying'), 600);
    }, reduceMotion ? 0 : 280);
  }
  notes.forEach((n) => {
    const el = n.el;
    let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false, lx: e.clientX, vx: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        el.classList.add('is-dragging');
        n.peel.target = 0; kick(n.peel);
        n.z = ++zTop;
      }
      if (!drag.moved) return;
      e.preventDefault();
      drag.vx = drag.vx * 0.7 + (e.clientX - drag.lx) * 0.3;
      drag.lx = e.clientX;
      n.x = clamp(drag.ox + dx, -noteW * 0.3, boardW - noteW * 0.7);
      n.y = clamp(drag.oy + dy, -noteW * 0.3, boardH - noteW * 0.5);
      n.rot = clamp(drag.vx * 0.9, -16, 16);
      applyNote(n, { s: 1.04 });
    });
    const end = (e, cancelled) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasMoved = drag.moved;
      drag = null;
      el.classList.remove('is-dragging');
      if (wasMoved) {
        n.rot = (Math.random() - 0.5) * 8;
        n.moved = true; n.fx = n.x / boardW; n.fy = n.y / boardH;
        applyNote(n);
      } else if (!cancelled) sendToBack(n);
    };
    el.addEventListener('pointerup', (e) => end(e, false));
    el.addEventListener('pointercancel', (e) => end(e, true));
    el.addEventListener('keydown', (e) => {
      const stepPx = e.shiftKey ? 60 : 20;
      const map = { ArrowLeft: [-stepPx, 0], ArrowRight: [stepPx, 0], ArrowUp: [0, -stepPx], ArrowDown: [0, stepPx] };
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sendToBack(n); return; }
      if (map[e.key]) {
        e.preventDefault();
        n.z = ++zTop;
        n.x = clamp(n.x + map[e.key][0], -noteW * 0.3, boardW - noteW * 0.7);
        n.y = clamp(n.y + map[e.key][1], -noteW * 0.3, boardH - noteW * 0.5);
        n.moved = true; n.fx = n.x / boardW; n.fy = n.y / boardH;
        applyNote(n);
      }
    });
  });

  /* ================================================================== */
  /* 5. NEWSLETTER CTA — rigid cube compositions that hold, then jump   */
  /* ================================================================== */
  const ctaBox = $('.cta-box');
  const ctaSvg = $('.cta-svg', ctaBox);
  const ctaPaths = $$('.cta-path', ctaBox);
  const ctaImgs = $$('.cta-img', ctaBox);
  const ctaInner = $('.cta-inner', ctaBox);
  const CUBES_N = 10;
  const cubes = { W: 0, H: 0, u: 60, zones: [], cur: [[], []], anim: [0, 0], timers: [0, 0], visible: false, big: null };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const half = (v) => Math.round(v * 2) / 2;
  /** blocks in zone units: a = across (0 = outer box edge), s = along, w = across size, h = along size */
  function compose(A, L) {
    const out = [];
    let guard = 0;
    while (out.length < CUBES_N && guard++ < 50) {
      let w = pick([1, 1, 1.5, 2]), h = pick([1, 1.5, 2]);
      let a = half(Math.random() * (A - w + 0.5) - 0.5);
      let s = out.length === 0 ? half(-0.5 - Math.random()) : half(Math.random() * (L + 0.5) - 1);
      const len = 1 + Math.floor(Math.random() * 5);
      for (let k = 0; k < len && out.length < CUBES_N; k++) {
        out.push({ a, s, w, h });
        const nw = pick([1, 1, 1.5, 2]), nh = pick([1, 1.5, 2, 2.5]);
        s = s + h - pick([0, 0.5]);
        const lo = a - nw + 0.5, hi = a + w - 0.5;
        a = clamp(half(lo + Math.random() * (hi - lo)), -0.5, A - nw);
        w = nw; h = nh;
        if (s > L + 0.5) break;
      }
    }
    while (out.length < CUBES_N) out.push({ a: -1, s: half(Math.random() * L), w: 0, h: 0 });
    return out.sort((p, q) => p.s - q.s);
  }
  function blockPx(z, b) {
    const u = cubes.u;
    if (z.axis === 'v') {
      const x = z.outer === 'start' ? z.x + b.a * u : z.x + z.w - (b.a + b.w) * u;
      return { x, y: z.y + b.s * u, w: b.w * u, h: b.h * u };
    }
    const y = z.outer === 'start' ? z.y + b.a * u : z.y + z.h - (b.a + b.w) * u;
    return { x: z.x + b.s * u, y, w: b.h * u, h: b.w * u };
  }
  function renderZone(i, blocks) {
    const z = cubes.zones[i];
    const rects = blocks.filter((b) => b.w > 0.01 && b.h > 0.01).map((b) => blockPx(z, b));
    ctaPaths[i].setAttribute('d', Shape.regionPath(cubes.big, rects, cubes.u * 0.26, true));
  }
  function layoutCubes() {
    const W = ctaBox.clientWidth, H = ctaBox.clientHeight;
    if (W === cubes.W && H === cubes.H) return;
    cubes.W = W; cubes.H = H;
    ctaSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mobile = W < 900;
    let A;
    if (!mobile) {
      cubes.u = clamp(H / 9, 44, 84);
      A = Math.max(3, Math.round((W * 0.2) / cubes.u));
      const zw = A * cubes.u;
      cubes.zones = [
        { x: 0, y: 0, w: zw, h: H, axis: 'v', outer: 'start', A, L: H / cubes.u },
        { x: W - zw, y: 0, w: zw, h: H, axis: 'v', outer: 'end', A, L: H / cubes.u },
      ];
      ctaInner.style.removeProperty('--cta-pad');
    } else {
      cubes.u = clamp(W / 7, 40, 70);
      A = 3;
      const zh = A * cubes.u;
      cubes.zones = [
        { x: 0, y: 0, w: W, h: zh, axis: 'h', outer: 'start', A, L: W / cubes.u },
        { x: 0, y: H - zh, w: W, h: zh, axis: 'h', outer: 'end', A, L: W / cubes.u },
      ];
      ctaInner.style.setProperty('--cta-pad', (zh + 32) + 'px');
    }
    cubes.big = { x: -4 * cubes.u, y: -4 * cubes.u, w: W + 8 * cubes.u, h: H + 8 * cubes.u };
    cubes.zones.forEach((z, i) => {
      const img = ctaImgs[i];
      img.setAttribute('x', z.x - cubes.u); img.setAttribute('y', z.y - cubes.u);
      img.setAttribute('width', z.w + 2 * cubes.u); img.setAttribute('height', z.h + 2 * cubes.u);
      cancelAnimationFrame(cubes.anim[i]); cubes.anim[i] = 0;
      cubes.cur[i] = compose(z.A, z.L);
      renderZone(i, cubes.cur[i]);
    });
  }
  function moveZone(i) {
    const z = cubes.zones[i];
    if (!z) return;
    const from = cubes.cur[i], to = compose(z.A, z.L);
    const t0 = performance.now(), D = CONFIG.cubesMove, n = from.length;
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      const blocks = from.map((b, k) => {
        const tk = easeIO(clamp((t - 0.035 * k) / (1 - 0.035 * (n - 1)), 0, 1));
        const c = to[k];
        return { a: lerp(b.a, c.a, tk), s: lerp(b.s, c.s, tk), w: lerp(b.w, c.w, tk), h: lerp(b.h, c.h, tk) };
      });
      renderZone(i, blocks);
      if (t < 1) cubes.anim[i] = requestAnimationFrame(step);
      else { cubes.anim[i] = 0; cubes.cur[i] = to; }
    };
    cubes.anim[i] = requestAnimationFrame(step);
  }
  function cubesCycle(i, delay) {
    clearTimeout(cubes.timers[i]);
    if (reduceMotion) return;
    cubes.timers[i] = setTimeout(() => {
      if (cubes.visible && !document.hidden && !cubes.anim[i]) moveZone(i);
      cubesCycle(i, CONFIG.cubesHold + CONFIG.cubesMove);
    }, delay);
  }
  new IntersectionObserver((es) => { cubes.visible = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(ctaBox);

  /* ================================================================== */
  /* 6. FOOTER — letters that move away from the cursor                 */
  /* ================================================================== */
  const fw = $('.footer-word');
  const text = fw.textContent.trim();
  fw.textContent = '';
  const letters = Array.from(text).map((ch) => {
    const s = document.createElement('span');
    s.textContent = ch; s.setAttribute('aria-hidden', 'true');
    fw.appendChild(s);
    return { el: s, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0, cx: 0, cy: 0 };
  });
  const fm = { x: -1e4, y: -1e4, active: false };
  let fwRaf = 0, fwVisible = false, fwFont = 100;

  function fitFooter() {
    fw.style.fontSize = '100px';
    letters.forEach((l) => { l.el.style.transform = ''; });
    const natural = letters.reduce((a, l) => a + l.el.offsetWidth, 0);
    const cs = getComputedStyle(fw);
    const avail = fw.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    fwFont = 100 * (avail / natural) * 0.995;
    fw.style.fontSize = fwFont.toFixed(2) + 'px';
    const r = fw.getBoundingClientRect();
    letters.forEach((l) => {
      const b = l.el.getBoundingClientRect();
      l.cx = b.left - r.left + b.width / 2; l.cy = b.top - r.top + b.height * 0.55;
    });
  }
  function footerStep() {
    let moving = false;
    const R = fwFont * 0.8, push = fwFont * 0.16;
    letters.forEach((l) => {
      let tx = 0, ty = 0, tr = 0;
      if (fm.active) {
        const dx = l.cx - fm.x, dy = l.cy - fm.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < R) {
          const f = Math.pow(1 - d / R, 1.6) * push;
          tx = (dx / d) * f; ty = (dy / d) * f; tr = (dx / d) * f * 0.09;
        }
      }
      l.vx = (l.vx + (tx - l.x) * 0.09) * 0.8;
      l.vy = (l.vy + (ty - l.y) * 0.09) * 0.8;
      l.vr = (l.vr + (tr - l.r) * 0.09) * 0.8;
      l.x += l.vx; l.y += l.vy; l.r += l.vr;
      if (Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.x) + Math.abs(l.y) > 0.05) moving = true;
      l.el.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(2)}px) rotate(${l.r.toFixed(2)}deg)`;
    });
    if ((moving || fm.active) && fwVisible) fwRaf = requestAnimationFrame(footerStep); else fwRaf = 0;
  }
  function footerPointer(e) {
    if (reduceMotion) return;
    const r = fw.getBoundingClientRect();
    fm.x = e.clientX - r.left; fm.y = e.clientY - r.top; fm.active = true;
    if (!fwRaf) fwRaf = requestAnimationFrame(footerStep);
  }
  $('.footer').addEventListener('pointermove', footerPointer);
  $('.footer').addEventListener('pointerdown', footerPointer);
  $('.footer').addEventListener('pointerleave', () => { fm.active = false; if (!fwRaf) fwRaf = requestAnimationFrame(footerStep); });
  new IntersectionObserver((es) => { fwVisible = es[0].isIntersecting; }).observe(fw);

  /* ================================================================== */
  /* Boot + resize                                                      */
  /* ================================================================== */
  let lastW = 0, lastH = 0;
  function layoutAll(force) {
    const w = window.innerWidth, h = window.innerHeight;
    if (!force && w === lastW && Math.abs(h - lastH) < 90) return;
    lastW = w; lastH = h;
    if (follow.hidden) {
      toggleBtn.style.minWidth = '';
      toggleBtn.style.minWidth = toggleBtn.offsetWidth + 'px';
    }
    measureMetrics();
    layoutHero();
    lineEls.forEach(splitLines);
    layoutFilm();
    layoutBoard();
    layoutCubes();
    fitFooter();
    if (!follow.hidden) drawHighlights();
  }
  function boot() {
    layoutAll(true);
    sets[0].el.classList.add('is-in');
    setActive(0);
    scheduleNext();
    cubesCycle(0, CONFIG.cubesHold);
    cubesCycle(1, CONFIG.cubesHold + 500);
    root.classList.add('is-ready');
  }
  window.addEventListener('resize', debounce(() => layoutAll(false), 120));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { lineEls.forEach((it) => { it.w = 0; }); cubes.W = 0; layoutAll(true); });
  } else {
    window.addEventListener('load', boot);
  }
})();
