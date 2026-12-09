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
    // Odkaz na magazín (poslední nálepka)
    magazineUrl: '#',
    heroHold: 5200,     // jak dlouho drží jedna kompozice v hero (ms)
    heroMorph: 1500,    // délka proměny (ms)
    holdMs: 1800,       // jak dlouho držet „Držte pro odběr“ (ms)
    cubesHold: 1800,    // kostky v newsletteru: pauza (ms)
    cubesMove: 950,     // kostky v newsletteru: přesun (ms)
  };

  /* Hero layouts — taken 1:1 from Figma (page "Vydržte MCP", 1920×1080).
     lines: [text, left, top, paddingLeft, paddingRight]  (left may be {cx} = centre)
     m:     phone/tablet-portrait version: [text, position 0 = left … 1 = right]          */
  const HERO = [
    { tab: 'Jazz', bg: '#7BD69B', img: 'assets/img/hero-jazz.jpg', imgY: 'mid', fs: 160,
      lines: [['Do', 40, 223, 0, 24], ['Vltavské', 40, 383, 0, 24], ['filharmonie', 40, 543, 0, 24], ['i na jazz', 1330, 703, 24, 0]],
      m: { top: 0.55, lines: [['Do', 0], ['Vltavské', 0], ['filharmonie', 0], ['i na jazz', 1]] },
      sub: 'Srdcem Vltavské filharmonie bude pět hudebních sálů pro různé typy koncertů.' },
    { tab: 'Tanec', bg: '#FF8C8C', img: 'assets/img/hero-tanec.jpg', imgY: 'mid', fs: 160,
      lines: [['Do', 40, 128, 24, 24], ['Vltavské filharmonie', 249, 288, 24, 24], ['i na tanec', 40, 608, 0, 24]],
      m: { top: 0.12, lines: [['Do', 0], ['Vltavské', 1], ['filharmonie', 1], ['i na tanec', 0]] },
      sub: 'Vznikne velký prostor pro veřejnost, který bude podporovat různé aktivity.' },
    { tab: 'Knihovna', bg: '#86CDEB', img: 'assets/img/hero-cteni.jpg', imgY: 'mid', fs: 128,
      lines: [['Do Vltavské', 40, 223, 0, 24], ['filharmonie', 505, 383, 24, 24], ['za dobrým', 738, 543, 24, 24], ['čtením', 1366, 703, 24, 0]],
      m: { top: 0.3, lines: [['Do', 0], ['Vltavské', 0], ['filharmonie', 0.3], ['za dobrým', 0.65], ['čtením', 1]] },
      sub: 'Kreativní hub, kde můžete studovat, tvořit a sbírat své hudební zkušenosti.' },
    { tab: 'Káva', bg: '#FCE36A', img: 'assets/img/hero-kava.jpg', imgY: 'bottom', fs: 128,
      lines: [['Do', 743, 182, 24, 24], ['Vltavské', 431, 310, 24, 24], ['filharmonie', 40, 438, 0, 24], ['na dobrou', 40, 566, 0, 24], ['kávu', 40, 694, 0, 24]],
      m: { top: 0.5, lines: [['Do', 1], ['Vltavské', 0.75], ['filharmonie', 0], ['na dobrou', 0], ['kávu', 0]] },
      sub: 'Kavárny, barvy, City view bistro s výhledem na Prahu i elegant dinning.' },
    { tab: '2033', bg: '#EBC25C', img: 'assets/img/hero-voda.jpg', imgY: 'bottom', fs: 160,
      lines: [['Sedm', 40, 433, 0, 24], ['let uteče', { cx: 598 }, 593, 24, 24], ['jak voda', 738, 753, 24, 24]],
      m: { top: 0.62, lines: [['Sedm', 0], ['let uteče', 0.5], ['jak voda', 1]] },
      sub: 'Těšíme se na rok 2033, kdy se otevře nové srdce Prahy.' },
  ];

  /* Newsletter banner compositions (Figma newsletter_1…3, 1840×720) + two mirrored variants */
  const NEWS = [
    { l: [[46, 182, 98, 98], [33, 651, 98, 98], [46, 230, 129, 130], [207, 423, 78, 113], [161, 501, 78, 148], [111, 360, 64, 379], [-38, 360, 93, 89], [-48, -18, 130, 134], [46, 56, 159, 153]],
      r: [[1492, 526, 98, 59], [1684, 111, 142, 71], [1563, 90, 140, 230], [1629, 254, 135, 289], [1715, 423, 151, 165], [1570, 382, 92, 259], [1615, 615, 94, 134], [1612, 18, 93, 89], [1666, -45, 93, 89]] },
    { l: [[-49, -18, 130, 117], [146, 485, 90, 68], [49, 264, 64, 130], [251, -18, 89, 227], [190, 471, 53, 148], [103, 360, 155, 141], [-38, 360, 93, 89], [202, 155, 97, 232], [188, -18, 121, 93]],
      r: [[1475, 577, 67, 194], [1576, 280, 178, 71], [1650, 93, 68, 208], [1632, 254, 77, 289], [1614, 64, 70, 57], [1696, 394, 92, 259], [1535, 609, 171, 134], [1419, 518, 93, 89], [1692, 595, 93, 89]] },
    { l: [[-49, -18, 130, 117], [-18, 655, 176, 83], [276, 623, 64, 130], [175, 348, 69, 227], [237, 280, 53, 148], [-49, 548, 155, 141], [214, 564, 93, 89], [49, 64, 97, 232], [254, -18, 55, 187]],
      r: [[1622, 359, 67, 194], [1634, 209, 66, 96], [1654, -20, 134, 147], [1493, 27, 77, 216], [1550, -18, 42, 139], [1774, 314, 92, 259], [1592, 619, 171, 134], [1643, 514, 93, 89], [1709, 536, 93, 89]] },
  ];
  // two extra compositions: the first two, mirrored top ↔ bottom
  [0, 1].forEach((i) => {
    const flip = (r) => [r[0], 720 - r[1] - r[3], r[2], r[3]];
    NEWS.push({ l: NEWS[i].l.map(flip), r: NEWS[i].r.map(flip) });
  });

  /* Sticker board — how to prepare like paní Medvecká */
  const STEPS = [
    { title: 'Otužování', text: 'Paní Medvecká začíná den v ledové vaně. Vy můžete začít zvolna: na konci sprchy pár vteřin studené vody, každý den o trochu déle. Posílíte imunitu i náladu.' },
    { title: 'Zdravá výživa', text: 'Zelené smoothie možná nechutná skvěle, ale vydrží s vámi až do roku 2033. Víc zeleniny a ovoce, dost vody a méně cukru.' },
    { title: 'Sport a pohyb', text: 'Veslování po Vltavě, švihadlo, schody po dvou. Stačí pár minut denně, hlavně pravidelně a s chutí.' },
    { title: 'Trénujte i ucho', text: 'Poslouchejte hudbu a choďte na koncerty už teď. Až se Vltavská filharmonie otevře, budete připraveni na každý tón.' },
    { title: 'Přečtěte si náš magazín', text: 'Novinky ze stavby, rozhovory a další tipy, jak vydržet až do roku 2033.', link: true },
  ];

  // page colour → [header sticker colour, logo colour]
  const NOTE = {
    '#7BD69B': ['#FCE36A', '#181A34'],
    '#FF8C8C': ['#FCE36A', '#181A34'],
    '#86CDEB': ['#FCE36A', '#181A34'],
    '#FCE36A': ['#FF8C8C', '#181A34'],
    '#EBC25C': ['#FCE36A', '#181A34'],
    '#FFC49E': ['#FCE36A', '#181A34'],
    '#F3EFEF': ['#FCE36A', '#181A34'],
    '#181A34': ['#FCE36A', '#F3EFEF'],
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const metaTheme = $('meta[name="theme-color"]');
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------------- smooth scroll (Lenis, vendored in js/vendor) ---------------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.14, wheelMultiplier: 1, smoothWheel: true });
    const lenisRaf = (t) => { lenis.raf(t); requestAnimationFrame(lenisRaf); };
    requestAnimationFrame(lenisRaf);
  }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
  function raf2(fn) { requestAnimationFrame(() => requestAnimationFrame(fn)); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ------------------------------------------------------------------ */
  /* Page colour                                                         */
  /* ------------------------------------------------------------------ */
  let currentBg = '';
  function setBg(hex) {
    hex = hex.toUpperCase();
    if (hex === currentBg) return;
    currentBg = hex;
    root.style.setProperty('--bg', hex);
    const n = NOTE[hex] || ['#FCE36A', '#181A34'];
    root.style.setProperty('--note', n[0]);
    root.style.setProperty('--logo-c', n[1]);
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
  /** p = how far (px, along both edges) the corner is folded.
      pad > 0 keeps everything outside the box too (for the metaball bump). */
  function peelPolys(W, H, r, p, corner, pad) {
    const rr = rrPoly(W, H, r, 6);
    const f = (q) => q[0] + (H - q[1]) - p;            // ≥0 → stays stuck
    const keepSrc = pad ? [[-pad, -pad], [W + pad, -pad], [W + pad, H + pad], [-pad, H + pad]] : rr;
    let keep = clipHalf(keepSrc, f);
    const cut = clipHalf(rr, (q) => -f(q));
    let flap = cut.map(([x, y]) => [y - (H - p), x + (H - p)]); // mirror over the fold line
    if (corner === 'br') { keep = keep.map(([x, y]) => [W - x, y]); flap = flap.map(([x, y]) => [W - x, y]); }
    return { keep, flap };
  }
  const polyCss = (pts, ox = 0, oy = 0) => 'polygon(' + pts.map(([x, y]) => `${(x + ox).toFixed(1)}px ${(y + oy).toFixed(1)}px`).join(',') + ')';

  function makePeel(face, flap, opts) {
    return { face, flap, p: 0, v: 0, target: 0, driven: false, corner: opts.corner || 'bl', r: opts.r || 14, pad: opts.pad || 0 };
  }
  function renderPeel(pc) {
    if (pc.p < 0.4) {
      pc.face.style.clipPath = '';
      pc.flap.style.display = 'none';
      return;
    }
    const W = pc.face.offsetWidth, H = pc.face.offsetHeight;
    if (!W || !H) return;
    const { keep, flap } = peelPolys(W, H, pc.r, pc.p, pc.corner, typeof pc.pad === 'function' ? pc.pad() : pc.pad);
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
  /* METABALL STICKERS                                                  */
  /* The sticker outline is drawn in SVG through a "goo" filter, so a   */
  /* small rounded square that follows the cursor melts into it.         */
  /* ================================================================== */
  let uid = 0;
  const stickers = [];
  function labelHTML(label, icon) {
    const parts = label.split('|');
    const ic = icon === 'play' ? '<span class="play-ico"></span>' : '';
    if (parts.length === 1) return `<span class="seg seg--c">${ic}${parts[0]}</span>`;
    return `<span class="seg seg--ink">${parts[0]}</span><span class="seg seg--c">${parts[1]}</span>`;
  }
  function faceHTML(label, icon) {
    const id = 'st' + (++uid);
    return `<span class="st-face"><svg class="st-svg" aria-hidden="true" focusable="false">` +
      `<defs><filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">` +
      `<feGaussianBlur stdDeviation="4.5"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11"/></filter>` +
      `<mask id="${id}m" maskUnits="userSpaceOnUse"><g filter="url(#${id}g)" fill="#fff"><rect class="st-base"/><rect class="st-cur" width="0" height="0"/></g></mask></defs>` +
      `<g mask="url(#${id}m)"><rect class="st-fill"/><rect class="st-ink" width="0"/></g></svg>` +
      `<span class="st-label">${labelHTML(label, icon)}</span></span>`;
  }
  function layoutFace(face, r) {
    const lab = $('.st-label', face);
    const W = lab.offsetWidth, H = lab.offsetHeight;
    if (!W || !H) return null;
    const P = Math.ceil(H * 0.8);
    const svg = $('.st-svg', face);
    Object.assign(svg.style, { left: -P + 'px', top: -P + 'px', width: W + 2 * P + 'px', height: H + 2 * P + 'px' });
    svg.setAttribute('viewBox', `0 0 ${W + 2 * P} ${H + 2 * P}`);
    const set = (el, a) => { for (const k in a) el.setAttribute(k, a[k]); };
    set($('.st-base', face), { x: P, y: P, width: W, height: H, rx: r, ry: r });
    set($('.st-fill', face), { x: 0, y: 0, width: W + 2 * P, height: H + 2 * P });
    const ink = $('.seg--ink', face);
    set($('.st-ink', face), { x: 0, y: 0, width: ink ? P + ink.offsetWidth : 0, height: H + 2 * P });
    return { W, H, P };
  }
  function enhanceSticker(btn) {
    if (btn._st) return;
    const label = btn.dataset.label || btn.textContent.trim();
    btn.setAttribute('aria-label', label.replace('|', ' ').trim());
    btn.innerHTML =
      `<span class="st-new" aria-hidden="true">${faceHTML(label, btn.dataset.icon)}</span>` +
      `<span class="st-sheet" aria-hidden="true">${faceHTML(label, btn.dataset.icon)}<span class="st-flap"></span></span>`;
    const sheet = $('.st-sheet', btn);
    const st = {
      btn, sheet, neu: $('.st-new', btn),
      face: $('.st-face', sheet), cur: $('.st-cur', sheet), svg: $('.st-svg', sheet),
      r: parseFloat(getComputedStyle(btn).getPropertyValue('--r')) || 16,
      W: 0, H: 0, P: 0, S: 0,
      cx: 0, cy: 0, cs: 0, frozen: false, label,
    };
    st.peel = makePeel(st.face, $('.st-flap', sheet), { r: st.r, corner: 'bl', pad: () => st.P });
    btn._st = st;
    btn._peel = st.peel; btn._sheet = sheet;
    stickers.push(st);
    layoutSticker(st);
    const lift = () => { if (!btn._busy && !btn._holding) { st.peel.target = Math.min(16, st.H * 0.3); kick(st.peel); } };
    const drop = () => { if (!btn._busy && !btn._holding) { st.peel.target = 0; kick(st.peel); } };
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lift(); });
    btn.addEventListener('pointerleave', drop);
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) lift(); });
    btn.addEventListener('blur', drop);
  }
  function layoutSticker(st) {
    const a = layoutFace(st.face, st.r);
    layoutFace($('.st-face', st.neu), st.r);
    if (!a) return;
    st.W = a.W; st.H = a.H; st.P = a.P;
    st.S = clamp(a.H * 0.42, 14, 34);
  }
  function setStickerLabel(btn, label) {
    const st = btn._st;
    btn.setAttribute('aria-label', label.replace('|', ' '));
    $$('.st-label', btn).forEach((l) => { l.innerHTML = labelHTML(label, btn.dataset.icon); });
    layoutSticker(st);
  }

  /* cursor square — follows the mouse and melts into nearby stickers */
  const ptr = { x: -1e4, y: -1e4 };
  let curRaf = 0;
  function kickCursor() { if (!curRaf) curRaf = requestAnimationFrame(cursorLoop); }
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    ptr.x = e.clientX; ptr.y = e.clientY;
    kickCursor();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { ptr.x = ptr.y = -1e4; kickCursor(); });
  window.addEventListener('scroll', kickCursor, { passive: true });
  function cursorLoop() {
    curRaf = 0;
    let busy = false;
    for (const st of stickers) {
      if (st.frozen || !st.W) continue;
      const m = st.svg.getScreenCTM();
      let tx = st.cx, ty = st.cy, ts = 0;
      if (m && ptr.x > -1e3) {
        const r = st.btn.getBoundingClientRect();
        const reachPx = st.S * 3;
        if (r.bottom > -reachPx && r.top < innerHeight + reachPx &&
            ptr.x > r.left - reachPx && ptr.x < r.right + reachPx && ptr.y > r.top - reachPx && ptr.y < r.bottom + reachPx) {
          const p = new DOMPoint(ptr.x, ptr.y).matrixTransform(m.inverse());
          const x0 = st.P, y0 = st.P, x1 = st.P + st.W, y1 = st.P + st.H;
          const d = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(y0 - p.y, 0, p.y - y1));
          const reach = st.S * 1.9;
          tx = p.x; ty = p.y;
          ts = st.S * clamp((reach - d) / (reach * 0.55), 0, 1);
        }
      }
      if (st.cs < 0.3 && ts > 0) { st.cx = tx; st.cy = ty; }
      st.cx += (tx - st.cx) * 0.35;
      st.cy += (ty - st.cy) * 0.35;
      st.cs += (ts - st.cs) * 0.22;
      if (Math.abs(tx - st.cx) > 0.3 || Math.abs(ty - st.cy) > 0.3 || Math.abs(ts - st.cs) > 0.2) busy = true;
      const s = st.cs < 0.4 ? 0 : st.cs;
      st.cur.setAttribute('x', (st.cx - s / 2).toFixed(1));
      st.cur.setAttribute('y', (st.cy - s / 2).toFixed(1));
      st.cur.setAttribute('width', s.toFixed(1));
      st.cur.setAttribute('height', s.toFixed(1));
      st.cur.setAttribute('rx', (s * 0.32).toFixed(1));
    }
    if (busy) kickCursor();
  }

  /** Peel the whole sticker off — it keeps its shape (including the melted square) —
      and a fresh one (optionally with a new label) sticks on in its place. */
  function peelOff(btn, newLabel) {
    const st = btn._st;
    if (btn._busy) {
      // a peel is already running: remember the label and peel again right after
      if (newLabel) { btn._queued = newLabel; }
      return Promise.resolve();
    }
    btn._busy = true;
    st.frozen = true;
    const pc = st.peel, sheet = st.sheet, neu = st.neu;
    if (newLabel) { $('.st-label', neu).innerHTML = labelHTML(newLabel, btn.dataset.icon); layoutFace($('.st-face', neu), st.r); btn.setAttribute('aria-label', newLabel.replace('|', ' ')); }
    return new Promise((resolve) => {
      const finish = () => {
        sheet.classList.add('no-tr');
        sheet.classList.remove('is-off');
        pc.driven = false; pc.p = 0; pc.v = 0; pc.target = 0; renderPeel(pc);
        if (newLabel) { $('.st-label', sheet).innerHTML = labelHTML(newLabel, btn.dataset.icon); layoutSticker(st); st.label = newLabel; }
        st.cs = 0; st.cur.setAttribute('width', 0); st.cur.setAttribute('height', 0);
        raf2(() => {
          sheet.classList.remove('no-tr'); neu.classList.remove('is-on'); btn._busy = false; st.frozen = false; kickCursor(); resolve();
          if (btn._queued) { const q = btn._queued; btn._queued = null; if (q !== (newLabel || st.label)) peelOff(btn, q); }
        });
      };
      if (reduceMotion) { neu.classList.add('is-on'); finish(); return; }
      const W = st.W, H = st.H;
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
  function relayoutStickers() { stickers.forEach(layoutSticker); }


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
    toggleBtn.style.right = sbw ? `calc(var(--frame-m) + ${sbw}px)` : '';
    document.body.classList.add('is-locked');
    if (lenis) lenis.stop();
    toggleBtn.setAttribute('aria-expanded', 'true');
    peelOff(toggleBtn, 'Zavřít');
    raf2(() => { follow.classList.add('is-open'); drawHighlights(); layoutSticker(holdBtn._st); });
    setTimeout(() => { drawHighlights(); layoutSticker(holdBtn._st); (emailInput.offsetParent ? emailInput : paper).focus({ preventScroll: true }); }, 650);
  }
  function closeFollow() {
    if (follow.hidden || follow.classList.contains('is-closing')) return;
    follow.classList.remove('is-open');
    follow.classList.add('is-closing');
    toggleBtn.setAttribute('aria-expanded', 'false');
    peelOff(toggleBtn, 'Sledujte projekt');
    setTimeout(() => {
      follow.hidden = true;
      follow.classList.remove('is-closing');
      document.body.classList.remove('is-locked');
      if (lenis) lenis.start();
      document.body.style.paddingRight = '';
      toggleBtn.style.right = '';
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
    holdBtn._st.frozen = true;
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
    else { pc.driven = false; holdBtn._holding = false; holdBtn._st.frozen = false; holdBtn._sheet.style.transform = ''; }
  }
  async function holdComplete() {
    hold.done = true; hold.active = false;
    holdBtn.classList.remove('is-holding'); holdRow.classList.remove('is-holding');
    const sheet = holdBtn._sheet;
    holdBtn._st.frozen = true;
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
    holdBtn._st.frozen = false;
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
        e.preventDefault();
        if (!follow.hidden) closeFollow();
        scrollToY(0);
        break;
      case 'toggle-follow':
        if (follow.hidden || follow.classList.contains('is-closing')) openFollow(); else closeFollow();
        break;
      case 'open-follow':
        if (isSticker) peelOff(el);
        if (!prepInfo.hidden) closeInfo();
        setTimeout(openFollow, reduceMotion ? 0 : 260);
        break;
      case 'close-follow': closeFollow(); break;
      case 'play': peelOff(el); filmPlay(); break;
      case 'film-reset': filmReset(); break;
      case 'unsubscribe': unsubscribe(el); break;
      case 'close-info': closeInfo(); break;
      case 'magazine': if (isSticker) peelOff(el); setTimeout(() => { if (CONFIG.magazineUrl && CONFIG.magazineUrl !== '#') window.open(CONFIG.magazineUrl, '_blank', 'noopener'); }, 300); break;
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
  const lerpRect = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)];

  /* ================================================================== */
  /* 1. HERO — the photo is one morphing shape; the switches are part   */
  /*    of it (the active one is a tab of the photo)                     */
  /* ================================================================== */
  const hero = $('.hero');
  const heroSvg = $('.hero-svg', hero);
  const heroPath = $('.hero-path', hero);
  const heroImgs = $('.hero-imgs', hero);
  const heroText = $('.hero-text', hero);
  const heroTabs = $('.hero-tabs', hero);
  const scrollCue = $('.scroll-cue', hero);
  const MAXL = 5;

  const sets = HERO.map((p, i) => {
    const set = document.createElement('div');
    set.className = 'hero-set';
    heroText.appendChild(set);
    const img = document.createElementNS(SVGNS, 'image');
    img.setAttribute('class', 'hero-img');
    img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    if (i === 0) img.setAttribute('href', p.img);
    heroImgs.appendChild(img);
    return { el: set, lines: [], sub: null, img, mode: '' };
  });
  window.addEventListener('load', () => sets.forEach((s, i) => s.img.setAttribute('href', HERO[i].img)));

  function buildSet(i, mode) {
    const s = sets[i], p = HERO[i];
    if (s.mode === mode) return;
    s.mode = mode;
    const lines = mode === 'm' ? p.m.lines : p.lines;
    const wasIn = s.el.classList.contains('is-in');
    s.el.innerHTML =
      lines.map((l, k) => `<div class="hl" style="--d:${(k * 0.06).toFixed(2)}s"><span>${l[0]}</span></div>`).join('') +
      `<p class="hero-sub">${p.sub}</p>`;
    s.lines = $$('.hl', s.el);
    s.sub = $('.hero-sub', s.el);
    if (wasIn) s.el.classList.add('is-in');
  }

  const tabs = HERO.map((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hero-tab';
    b.textContent = p.tab;
    b.setAttribute('aria-label', `Kompozice ${i + 1}: ${p.tab}`);
    b.addEventListener('click', () => goTo(i));
    heroTabs.appendChild(b);
    return b;
  });

  let layouts = [];
  let outer = { x: 0, y: 0, w: 0, h: 0 };
  let cur = 0;
  let morph = null;
  let heroMode = '';

  function computeLayouts() {
    const W = hero.clientWidth, H = hero.clientHeight;
    heroSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mode = (W < 900 || W / H < 1.05) ? 'm' : 'd';
    heroMode = mode;
    const s = W / 1920;
    const m = parseFloat(getComputedStyle(root).getPropertyValue('--frame-m')) || 16;

    // header + switches
    root.style.setProperty('--logo-fs', (mode === 'm' ? 26 : clamp(40 * s, 28, 40)) + 'px');
    root.style.setProperty('--logo-top', (mode === 'm' ? 12 : clamp(14 * s, 8, 14)) + 'px');
    root.style.setProperty('--btn-top', (mode === 'm' ? 10 : clamp(33 * s, 12, 33)) + 'px');
    const tk = mode === 'm' ? 0.75 : clamp(s, 0.75, 1);
    heroTabs.style.setProperty('--tab-fs', (mode === 'm' ? 16 : clamp(18 * s, 16, 18)) + 'px');
    heroTabs.style.setProperty('--tab-px', (10 * tk).toFixed(1) + 'px');
    heroTabs.style.setProperty('--tab-py', (6 * tk).toFixed(1) + 'px');
    heroTabs.style.setProperty('--tab-gap', (mode === 'm' ? 2 : 8 * tk).toFixed(1) + 'px');
    relayoutStickers();
    const headBottom = Math.max($('.logo').getBoundingClientRect().bottom, $('.topbar .sticker').getBoundingClientRect().bottom);
    const tabsTop = mode === 'm' ? headBottom + 10 : Math.max(94 * s, headBottom + 4);
    const tabW = heroTabs.offsetWidth, tabH = heroTabs.offsetHeight;
    const tabsLeft = (W - tabW) / 2;
    heroTabs.style.left = tabsLeft + 'px';
    heroTabs.style.top = tabsTop + 'px';
    const mb = mode === 'm' ? m : Math.max(m, 57 * s);
    const F = { x: m, y: tabsTop + tabH, w: W - 2 * m, h: H - tabsTop - tabH - mb };
    outer = { x: F.x, y: tabsTop, w: F.w, h: F.h + tabH };
    const k = mode === 'm' ? 1 : Math.min(F.w / 1840, F.h / 895);
    const R = mode === 'm' ? 18 : clamp(32 * k, 16, 32);
    const tabRects = tabs.map((t) => ({ x: tabsLeft + t.offsetLeft, w: t.offsetWidth }));

    // scroll cue (desktop + mouse only)
    const cueOn = mode === 'd' && W >= 1024 && finePointer.matches;
    scrollCue.hidden = !cueOn;
    let cueHole = null;
    if (cueOn) {
      const sc = clamp(k, 0.7, 1);
      const cueH = 73 * sc;
      scrollCue.style.transform = `translate(${(W / 2 - 13 * sc).toFixed(1)}px, ${(F.y + F.h - cueH).toFixed(1)}px) scale(${sc})`;
      scrollCue.style.transformOrigin = '0 0';
      cueHole = { x: W / 2 - 47 * sc, y: F.y + F.h - cueH - 16 * sc, w: 94 * sc, h: cueH + 16 * sc + 10 };
    }

    layouts = HERO.map((p, i) => {
      buildSet(i, mode);
      const set = sets[i];
      // measure line widths at 100px
      set.el.style.setProperty('--hs', '100px');
      const ratios = set.lines.map((l) => l.offsetWidth / 100);

      // sub text
      const subFs = mode === 'm' ? 16 : clamp(22 * k, 16, 22);
      const subW = mode === 'm' ? Math.min(F.w * 0.8, 320) : 410 * subFs / 22;
      set.sub.style.setProperty('--sub-fs', subFs + 'px');
      set.sub.style.setProperty('--sub-w', subW + 'px');
      const subH = set.sub.offsetHeight;
      const subPad = mode === 'm' ? 14 : 24 * Math.max(k, 0.6);
      const subX = F.x, subY = F.y + F.h - subH;
      const subHole = { x: F.x - 6, y: subY - subPad, w: subW + subPad + 6, h: subH + subPad + 10 };

      let fs, boxes;
      if (mode === 'd') {
        fs = p.fs * k;
        const firstT = Math.min(...p.lines.map((l) => l[2]));
        const lastB = Math.max(...p.lines.map((l) => l[2])) + p.fs + 20;
        const blockHd = lastB - firstT;
        const topFrac = clamp((firstT - 128) / Math.max(1, 895 - blockHd), 0, 1);
        const y0 = F.y + topFrac * (F.h - blockHd * k);
        boxes = p.lines.map((l, j) => {
          const [, L, T, pl, pr] = l;
          const wD = ratios[j] * p.fs + pl + pr;
          const Ld = typeof L === 'object' ? L.cx - wD / 2 : L;
          const col = clamp((Ld - 40) / Math.max(1, 1840 - wD), 0, 1);
          const w = ratios[j] * fs + (pl + pr) * k;
          const x = F.x + col * (F.w - w);
          return { x, y: y0 + (T - firstT) * k, w, h: (p.fs + 20) * k, tx: x + pl * k };
        });
      } else {
        const ml = p.m.lines, n = ml.length;
        const maxR = Math.max(...ratios);
        const stack = subH + subPad + R * 1.4;
        const fsW = F.w / (maxR + 0.3);
        const fsH = (F.h - stack - R) / (n + 0.14);
        fs = Math.max(30, Math.min(fsW, fsH, 130));
        const pad = fs * 0.14;
        const blockH = n * fs + pad;
        const y0 = F.y + clamp(p.m.top, 0, 1) * Math.max(0, F.h - stack - blockH);
        boxes = ml.map(([, col], j) => {
          const pl = col > 0 ? pad : 0, pr = col < 1 ? pad : 0;
          const w = ratios[j] * fs + pl + pr;
          const x = F.x + col * (F.w - w);
          return { x, y: y0 + j * fs, w, h: fs + pad, tx: x + pl };
        });
      }
      // holes for the lines: close thin gaps between neighbouring lines
      const holes = boxes.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h }));
      const order = holes.map((h, j) => j).sort((a, b) => holes[a].y - holes[b].y);
      for (let q = 0; q < order.length - 1; q++) {
        const a = holes[order[q]], b = holes[order[q + 1]];
        const gap = b.y - (a.y + a.h);
        const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        if (gap > 0 && gap < R * 1.6 && overlapX > 0) a.h += gap + 1;
        // tidy tiny steps
        if (Math.abs((a.x + a.w) - (b.x + b.w)) < R * 0.8) { const mx = Math.max(a.x + a.w, b.x + b.w); a.w = mx - a.x; b.w = mx - b.x; }
        if (Math.abs(a.x - b.x) < R * 0.8) { const mn = Math.min(a.x, b.x); a.w += a.x - mn; a.x = mn; b.w += b.x - mn; b.x = mn; }
      }
      const snap = R * 1.4;
      const lineHoles = holes.map((h) => snapToFrame(h, F, snap));
      // the active switch is a tab of the photo: cut away the rest of the tab row
      const t = tabRects[i];
      const tabL = { x: outer.x - 6, y: outer.y - 6, w: t.x - outer.x + 6, h: tabH + 6 };
      const tabR = { x: t.x + t.w, y: outer.y - 6, w: outer.x + outer.w + 6 - (t.x + t.w), h: tabH + 6 };
      const all = [snapToFrame(subHole, F, snap), cueHole, tabL, tabR];
      for (let j = 0; j < MAXL; j++) all.push(lineHoles[j] || null);
      return { fs, R, boxes, sub: { x: subX, y: subY }, holes: all };
    });

    // images: cover the hero, anchored like in Figma
    HERO.forEach((p, i) => {
      const iw = Math.max(W, H * 1.4146), ih = iw / 1.4146;
      const y = p.imgY === 'bottom' ? (F.y + F.h) - ih : (H - ih) / 2;
      const img = sets[i].img;
      img.setAttribute('x', ((W - iw) / 2).toFixed(1)); img.setAttribute('y', y.toFixed(1));
      img.setAttribute('width', iw.toFixed(1)); img.setAttribute('height', ih.toFixed(1));
    });
  }

  function placeText() {
    layouts.forEach((L, i) => {
      const s = sets[i];
      s.el.style.setProperty('--hs', L.fs.toFixed(2) + 'px');
      s.lines.forEach((el, k) => { el.style.left = L.boxes[k].tx + 'px'; el.style.top = L.boxes[k].y + 'px'; });
      s.sub.style.left = L.sub.x + 'px'; s.sub.style.top = L.sub.y + 'px';
    });
  }
  function renderHero(holes, R) {
    heroPath.setAttribute('d', Shape.regionPath(outer, holes, R));
  }
  function setActive(i) {
    sets.forEach((s, k) => s.img.classList.toggle('is-active', k === i));
    if (activeSection === hero) setBg(HERO[i].bg);
  }
  function setTab(i) { tabs.forEach((t, k) => t.setAttribute('aria-current', k === i ? 'true' : 'false')); }

  function goTo(n) {
    if (n === cur) return;
    if (morph) { cancelAnimationFrame(morph.raf); finishMorph(); }
    clearTimeout(cycleTimer);
    const from = cur, A = layouts[from], B = layouts[n];
    const outSet = sets[from], inSet = sets[n];
    outSet.el.classList.remove('is-in'); outSet.el.classList.add('is-out');
    cur = n;
    setActive(n);

    const D = reduceMotion ? 1 : CONFIG.heroMorph;
    const t0 = performance.now();
    let entered = false, tabbed = false;
    const nH = A.holes.length;
    morph = { outSet, inSet, raf: 0 };
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      const holes = [];
      for (let k = 0; k < nH; k++) {
        const tk = easeIO(clamp((t - 0.03 * k) / (1 - 0.03 * (nH - 1)), 0, 1));
        holes.push(lerpBox(A.holes[k], B.holes[k], tk));
      }
      renderHero(holes, lerp(A.R, B.R, easeIO(t)));
      if (!tabbed && t > 0.35) { tabbed = true; setTab(n); }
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
    setTab(cur);
    renderHero(layouts[cur].holes, layouts[cur].R);
    setTimeout(() => {
      if (outSet === sets[cur]) return;
      outSet.el.querySelectorAll('.hl > span, .hero-sub').forEach((sp) => { sp.style.transition = 'none'; });
      outSet.el.classList.remove('is-out');
      raf2(() => outSet.el.querySelectorAll('.hl > span, .hero-sub').forEach((sp) => { sp.style.transition = ''; }));
    }, 650);
  }

  let cycleTimer = 0, heroVisible = true;
  function scheduleNext() {
    clearTimeout(cycleTimer);
    if (reduceMotion) return;
    cycleTimer = setTimeout(() => {
      if (heroVisible && !document.hidden && follow.hidden) goTo((cur + 1) % HERO.length);
      else scheduleNext();
    }, CONFIG.heroHold + CONFIG.heroMorph);
  }
  function layoutHero() {
    computeLayouts();
    placeText();
    setTab(cur);
    if (!morph) renderHero(layouts[cur].holes, layouts[cur].R);
  }
  new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; }, { threshold: 0.15 }).observe(hero);

  /* ================================================================== */
  /* Page colour follows the section in the middle of the screen        */
  /* ================================================================== */
  let activeSection = hero;
  const bgObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      activeSection = e.target;
      const v = e.target.dataset.color;
      setBg(v === 'hero' ? HERO[cur].bg : v);
    });
  }, { rootMargin: '-48% 0px -52% 0px' });
  $$('[data-color]').forEach((sec) => bgObserver.observe(sec));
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
  const filmTitle = $('.film-title', film);
  const filmMedia = $('.film-media', film);
  const filmSoon = $('.film-soon', film);
  let filmHole = null, filmFrame = null, filmR = 20, filmOpen = false, filmAnim = 0;

  function layoutFilm() {
    const W0 = film.clientWidth;
    film.style.setProperty('--fk', (W0 / 910).toFixed(4));
    const W = film.clientWidth, H = film.clientHeight;
    const fk = W / 910;
    filmSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    filmFrame = { x: 0, y: 0, w: W, h: H };
    filmR = clamp(20 * fk, 12, 28);
    const tb = tightBox(filmTitle, film);
    // Figma: title 386×96 sits in a 410×116 notch
    filmHole = { x: -6, y: -6, w: tb.x + tb.w + 24 * fk + 6, h: tb.y + tb.h + 20 * fk + 6 };
    if (!filmAnim) renderFilm(filmOpen ? 1 : 0);
  }
  function renderFilm(t) {
    const c = { x: filmHole.x, y: filmHole.y, w: 0, h: 0 };
    filmPath.setAttribute('d', Shape.regionPath(filmFrame, [lerpBox(filmHole, c, t)], filmR));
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
        $$('.sticker', filmSoon).forEach((b) => layoutSticker(b._st));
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
  /* 4. NEWSLETTER BANNER — Figma compositions that hold, then jump     */
  /* ================================================================== */
  const ctaBox = $('.cta-box');
  const ctaSvg = $('.cta-svg', ctaBox);
  const ctaPaths = $$('.cta-path', ctaBox);
  const ctaImgs = $$('.cta-img', ctaBox);
  const ctaInner = $('.cta-inner', ctaBox);
  const news = { W: 0, H: 0, mode: 'd', k: 1, comp: [0, 0], cur: [NEWS[0].l, NEWS[0].r], anim: [0, 0], timers: [0, 0], visible: false };

  function newsRects(side, rects) {
    const { W, H, k, mode } = news;
    return rects.map(([x, y, w, h]) => {
      if (mode === 'd') {
        return side === 0 ? { x: x * k, y: y * k, w: w * k, h: h * k } : { x: W - (1840 - x) * k, y: y * k, w: w * k, h: h * k };
      }
      // phone: the side compositions are turned into top / bottom strips
      return side === 0 ? { x: y * k, y: x * k, w: h * k, h: w * k } : { x: y * k, y: H - (1840 - x) * k, w: h * k, h: w * k };
    });
  }
  function renderNews(side, rects) {
    const big = { x: -400, y: -400, w: news.W + 800, h: news.H + 800 };
    ctaPaths[side].setAttribute('d', Shape.regionPath(big, newsRects(side, rects), 20 * news.k, true));
  }
  function layoutNews() {
    const mode = window.innerWidth < 900 ? 'm' : 'd';
    news.mode = mode;
    if (mode === 'm') {
      const W = ctaBox.clientWidth;
      const k = W / 720;
      const depthL = Math.max(...NEWS.flatMap((c) => c.l.map((r) => r[0] + r[2]))) * k;
      const depthR = Math.max(...NEWS.flatMap((c) => c.r.map((r) => 1840 - r[0]))) * k;
      ctaInner.style.setProperty('--cta-pad', '0px');
      ctaInner.style.paddingTop = (depthL + 24) + 'px';
      ctaInner.style.paddingBottom = (depthR + 24) + 'px';
      news.k = k;
    } else {
      ctaInner.style.paddingTop = ctaInner.style.paddingBottom = '';
    }
    const W = ctaBox.clientWidth, H = ctaBox.clientHeight;
    news.W = W; news.H = H;
    if (mode === 'd') news.k = H / 720;
    ctaSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const zoneW = mode === 'd' ? 480 * news.k : W, zoneH = mode === 'd' ? H : 480 * news.k;
    ctaImgs.forEach((img, i) => {
      const zx = mode === 'd' ? (i === 0 ? 0 : W - zoneW) : 0;
      const zy = mode === 'd' ? 0 : (i === 0 ? 0 : H - zoneH);
      img.setAttribute('x', zx); img.setAttribute('y', zy);
      img.setAttribute('width', zoneW); img.setAttribute('height', zoneH);
    });
    [0, 1].forEach((side) => { cancelAnimationFrame(news.anim[side]); news.anim[side] = 0; renderNews(side, news.cur[side]); });
  }
  function moveNews(side) {
    let next = Math.floor(Math.random() * NEWS.length);
    if (next === news.comp[side]) next = (next + 1) % NEWS.length;
    news.comp[side] = next;
    const from = news.cur[side], to = side === 0 ? NEWS[next].l : NEWS[next].r;
    const t0 = performance.now(), D = CONFIG.cubesMove, n = from.length;
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      const rects = from.map((r, j) => lerpRect(r, to[j], easeIO(clamp((t - 0.035 * j) / (1 - 0.035 * (n - 1)), 0, 1))));
      renderNews(side, rects);
      if (t < 1) news.anim[side] = requestAnimationFrame(step);
      else { news.anim[side] = 0; news.cur[side] = to; }
    };
    news.anim[side] = requestAnimationFrame(step);
  }
  function newsCycle(side, delay) {
    clearTimeout(news.timers[side]);
    if (reduceMotion) return;
    news.timers[side] = setTimeout(() => {
      if (news.visible && !document.hidden && !news.anim[side]) moveNews(side);
      newsCycle(side, CONFIG.cubesHold + CONFIG.cubesMove);
    }, delay);
  }
  new IntersectionObserver((es) => { news.visible = es[0].isIntersecting; }, { rootMargin: '80px' }).observe(ctaBox);

  /* ================================================================== */
  /* 5. STICKER BOARD — drag the stickers from the stack onto the board */
  /* ================================================================== */
  const prep = $('.prep');
  const stage = $('.prep-stage', prep);
  const board = $('.prep-board', prep);
  const stackEl = $('.prep-stack', prep);
  const prepInfo = $('.prep-info', prep);
  const slots = STEPS.map(() => { const d = document.createElement('div'); d.className = 'prep-slot'; board.appendChild(d); return d; });
  const stackSlot = document.createElement('div'); stackSlot.className = 'prep-slot'; stackEl.appendChild(stackSlot);
  const cards = STEPS.map((step, i) => {
    const el = document.createElement('div');
    el.className = 'pcard';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${String(i + 1).padStart(2, '0')} ${step.title}`);
    el.innerHTML = `<div class="pcard-face"><p class="pcard-num">${String(i + 1).padStart(2, '0')}</p><p class="pcard-title">${step.title}</p></div><span class="st-flap"></span>`;
    stage.appendChild(el);
    const card = { el, i, step, slot: -1, x: 0, y: 0, rot: (i % 2 ? 1 : -1) * (1 + i * 0.7), peel: makePeel($('.pcard-face', el), $('.st-flap', el), { r: 20, corner: 'br' }) };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !el.classList.contains('is-dragging')) { card.peel.target = 30; kick(card.peel); } });
    el.addEventListener('pointerleave', () => { card.peel.target = 0; kick(card.peel); });
    return card;
  });
  const pg = { desktop: true, ss: 307, gap: 76, k: 1, slotPos: [], stackPos: { x: 0, y: 0 }, z: 10 };

  function applyCard(c, extra) {
    const st = c.el.style;
    st.setProperty('--x', c.x.toFixed(1) + 'px');
    st.setProperty('--y', c.y.toFixed(1) + 'px');
    st.setProperty('--rot', c.rot.toFixed(2) + 'deg');
    st.setProperty('--s', extra && extra.s ? extra.s : 1);
  }
  function topCard() { return cards.find((c) => c.slot < 0); }
  function layoutPrep() {
    pg.desktop = window.innerWidth >= 1024 && finePointer.matches;
    prep.classList.toggle('is-static', !pg.desktop);
    cards.forEach((c) => { c.peel.r = 20 * (pg.desktop ? pg.k : 1); });
    if (!pg.desktop) {
      stage.style.height = '';
      cards.forEach((c) => { c.el.classList.remove('is-top'); c.el.classList.add('is-placed'); c.el.style.zIndex = ''; c.el.style.setProperty('--rot', c.rot * 0.5 + 'deg'); });
      return;
    }
    const sw = stage.clientWidth;
    pg.k = sw / 1840;
    pg.gap = 76 * pg.k;
    pg.ss = (sw - 4 * pg.gap) / 5;
    stage.style.setProperty('--ss', pg.ss.toFixed(1) + 'px');
    stage.style.setProperty('--sr', (20 * pg.k).toFixed(1) + 'px');
    stage.style.height = (440 * pg.k + pg.ss).toFixed(1) + 'px';
    pg.slotPos = slots.map((s, j) => {
      const p = { x: j * (pg.ss + pg.gap), y: 0 };
      Object.assign(s.style, { left: p.x + 'px', top: '0px', width: pg.ss + 'px', height: pg.ss + 'px' });
      return p;
    });
    pg.stackPos = { x: 2 * (pg.ss + pg.gap), y: 440 * pg.k };
    Object.assign(stackSlot.style, { left: pg.stackPos.x + 'px', top: pg.stackPos.y + 'px', width: pg.ss + 'px', height: pg.ss + 'px' });
    placeCards();
  }
  function placeCards() {
    let depth = 0;
    const top = topCard();
    cards.forEach((c) => {
      c.el.classList.toggle('is-top', c === top);
      c.el.classList.toggle('is-placed', c.slot >= 0);
      if (c.slot >= 0) {
        c.x = pg.slotPos[c.slot].x; c.y = pg.slotPos[c.slot].y;
      } else {
        // stack: first unplaced on top, the rest peek out underneath
        c.x = pg.stackPos.x + depth * 5 * pg.k; c.y = pg.stackPos.y + depth * 6 * pg.k;
        c.el.style.zIndex = 50 - depth;
        depth++;
      }
      applyCard(c);
    });
  }
  function nearestFreeSlot(c) {
    const cx = c.x + pg.ss / 2, cy = c.y + pg.ss / 2;
    let best = -1, bd = Infinity;
    pg.slotPos.forEach((p, j) => {
      if (cards.some((o) => o.slot === j)) return;
      const d = Math.hypot(p.x + pg.ss / 2 - cx, p.y + pg.ss / 2 - cy);
      if (d < bd) { bd = d; best = j; }
    });
    return bd < pg.ss * 0.75 ? best : -1;
  }
  function stick(c, j) {
    c.slot = j;
    c.rot = (Math.random() - 0.5) * 8;
    c.el.style.zIndex = ++pg.z;
    c.x = pg.slotPos[j].x; c.y = pg.slotPos[j].y;
    applyCard(c, { s: 1.05 });
    setTimeout(() => applyCard(c), 160);
    placeCards();
  }
  cards.forEach((c) => {
    const el = c.el;
    let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !pg.desktop) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: c.x, oy: c.y, moved: false, lx: e.clientX, vx: 0 };
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id || c !== topCard()) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        el.classList.add('is-dragging');
        el.style.zIndex = ++pg.z + 100;
        c.peel.target = 0; kick(c.peel);
      }
      if (!drag.moved) return;
      drag.vx = drag.vx * 0.7 + (e.clientX - drag.lx) * 0.3; drag.lx = e.clientX;
      c.x = drag.ox + dx; c.y = drag.oy + dy;
      c.rot = clamp(drag.vx * 0.9, -14, 14);
      applyCard(c, { s: 1.04 });
      const j = nearestFreeSlot(c);
      slots.forEach((s, q) => s.classList.toggle('is-target', q === j));
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      el.classList.remove('is-dragging');
      slots.forEach((s) => s.classList.remove('is-target'));
      if (moved) {
        const j = nearestFreeSlot(c);
        if (j >= 0) stick(c, j);
        else { c.rot = (Math.random() - 0.5) * 4; placeCards(); }
      } else if (c.slot >= 0) {
        openInfo(c);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', () => { if (!pg.desktop) openInfo(c); });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!pg.desktop || c.slot >= 0) { openInfo(c); return; }
      if (c === topCard()) { const j = pg.slotPos.findIndex((_, q) => !cards.some((o) => o.slot === q)); if (j >= 0) stick(c, j); }
    });
  });

  let infoCard = null;
  function openInfo(c) {
    infoCard = c;
    const s = c.step;
    prepInfo.innerHTML =
      `<div class="prep-info-backdrop" data-action="close-info"></div>` +
      `<div class="pinfo" role="dialog" aria-modal="true" aria-label="${s.title}" tabindex="-1">` +
      `<button class="text-btn pinfo-close" type="button" data-action="close-info">Zavřít</button>` +
      `<p class="pinfo-num">${String(c.i + 1).padStart(2, '0')}</p>` +
      `<p class="pinfo-title">${s.title}</p><p class="pinfo-text">${s.text}</p>` +
      (s.link ? `<button class="sticker sticker--c" type="button" data-action="magazine" data-label="Číst magazín"></button>` : '') +
      `</div>`;
    prepInfo.hidden = false;
    $$('.sticker', prepInfo).forEach(enhanceSticker);
    const box = $('.pinfo', prepInfo);
    // grow out of the sticker
    const a = c.el.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.style.transition = 'none';
    box.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}) rotate(${c.rot}deg)`;
    c.el.style.visibility = 'hidden';
    if (lenis) lenis.stop();
    raf2(() => { box.style.transition = ''; box.style.transform = ''; prepInfo.classList.add('is-open'); });
    setTimeout(() => box.focus({ preventScroll: true }), 300);
  }
  function closeInfo() {
    if (prepInfo.hidden || !infoCard) return;
    const c = infoCard; infoCard = null;
    const box = $('.pinfo', prepInfo);
    const a = c.el.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}) rotate(${c.rot}deg)`;
    prepInfo.classList.remove('is-open');
    setTimeout(() => {
      prepInfo.hidden = true; prepInfo.innerHTML = '';
      c.el.style.visibility = '';
      if (lenis) lenis.start();
      c.el.focus({ preventScroll: true });
    }, reduceMotion ? 10 : 480);
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !prepInfo.hidden) closeInfo(); });

  /* ================================================================== */
  /* 6. FOOTER — the wordmark is a metaball; a rounded square follows    */
  /*    the cursor and melts into the letters                            */
  /* ================================================================== */
  const footWord = $('.footer-word');
  const footSvg = $('.footer-svg');
  const footText = $('.footer-text');
  const footCur = $('.footer-cursor');
  const fc = { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0, raf: 0 };
  const FOOT_S = 86;
  function layoutFooter() {
    const bb = footText.getBBox();
    const fsz = 650;
    const padX = 30;
    const top = -0.86 * fsz, bottom = 0.24 * fsz;
    footSvg.setAttribute('viewBox', `${(bb.x - padX).toFixed(1)} ${top.toFixed(1)} ${(bb.width + 2 * padX).toFixed(1)} ${(bottom - top).toFixed(1)}`);
  }
  function footLoop() {
    fc.raf = 0;
    if (fc.s < 0.5 && fc.ts > 0) { fc.x = fc.tx; fc.y = fc.ty; }
    fc.x += (fc.tx - fc.x) * 0.3; fc.y += (fc.ty - fc.y) * 0.3; fc.s += (fc.ts - fc.s) * 0.2;
    const s = fc.s < 1 ? 0 : fc.s;
    footCur.setAttribute('x', (fc.x - s / 2).toFixed(1)); footCur.setAttribute('y', (fc.y - s / 2).toFixed(1));
    footCur.setAttribute('width', s.toFixed(1)); footCur.setAttribute('height', (s * 1.03).toFixed(1));
    footCur.setAttribute('rx', (s * 0.3).toFixed(1));
    if (Math.abs(fc.tx - fc.x) > 0.3 || Math.abs(fc.ty - fc.y) > 0.3 || Math.abs(fc.ts - fc.s) > 0.3) fc.raf = requestAnimationFrame(footLoop);
  }
  footWord.addEventListener('pointermove', (e) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const m = footSvg.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    fc.tx = p.x; fc.ty = p.y; fc.ts = FOOT_S;
    if (!fc.raf) fc.raf = requestAnimationFrame(footLoop);
  });
  footWord.addEventListener('pointerleave', () => { fc.ts = 0; if (!fc.raf) fc.raf = requestAnimationFrame(footLoop); });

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
      relayoutStickers();
      toggleBtn.style.minWidth = toggleBtn.offsetWidth + 'px';
    }
    layoutHero();
    lineEls.forEach(splitLines);
    layoutFilm();
    layoutNews();
    layoutPrep();
    layoutFooter();
    relayoutStickers();
    if (!follow.hidden) drawHighlights();
  }
  function boot() {
    layoutAll(true);
    sets[0].el.classList.add('is-in');
    setActive(0);
    setTab(0);
    scheduleNext();
    newsCycle(0, CONFIG.cubesHold);
    newsCycle(1, CONFIG.cubesHold + 500);
    root.classList.add('is-ready');
  }
  window.addEventListener('resize', debounce(() => layoutAll(false), 120));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { lineEls.forEach((it) => { it.w = 0; }); sets.forEach((s) => { s.mode = ''; }); layoutAll(true); });
  } else {
    window.addEventListener('load', boot);
  }
})();
