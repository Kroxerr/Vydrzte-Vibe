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
    heroHold: 5200,     // jak dlouho drží jeden pohled v hero (ms)
    heroMorph: 1500,    // délka proměny v hero (ms)
    holdMs: 1800,       // jak dlouho držet „Držte pro odběr“ (ms)
    cubesHold: 2000,    // kostky v newsletteru: pauza (ms)
    cubesMove: 1700,    // kostky v newsletteru: přesun (ms)
    peelFly: 560,       // odlepení tlačítka + odlet nahoru (ms)
    filmGrow: 1150,     // video: proměna tvaru + zvětšení na celou obrazovku (ms)
  };

  /* Hero — one quote, "Sedm let uteče jak voda", over four views of the building.
     Positions come from the 1920×1080 Figma grid: [text, left, top, paddingLeft, paddingRight]
     (left may be {cx} = centre; a left past the right edge = flush right).
     m = phone/tablet-portrait version: [text, position 0 = left … 1 = right]          */
  const HERO = [
    { tab: 'Z mostu', bg: '#F0B429', img: 'assets/img/hero-voda.jpg', imgY: 'bottom', fs: 160,
      lines: [['Sedm', 40, 333, 0, 24], ['let uteče', { cx: 598 }, 493, 24, 24], ['jak voda', 738, 653, 24, 24]],   // raised 100 px so 'jak voda' clears the scroll cue
      m: { top: 0.62, lines: [['Sedm', 0], ['let uteče', 0.5], ['jak voda', 1]] },
      sub: 'Těšíme se na rok 2034, kdy se rozezní nové srdce Prahy.' },
    { tab: 'Z ulice', bg: '#55BFEF', img: 'assets/img/hero-ulice.jpg', imgY: 'mid', fs: 160,
      lines: [['Sedm', 1900, 473, 24, 0], ['let uteče', 1900, 633, 24, 0], ['jak voda', 1900, 793, 24, 0]],
      m: { top: 1, lines: [['Sedm', 1], ['let uteče', 1], ['jak voda', 1]] },
      sub: 'Těšíme se na rok 2034, kdy se rozezní nové srdce Prahy.' },
    { tab: 'Z teras', bg: '#FF6E6E', img: 'assets/img/hero-terasy.jpg', imgY: 'mid', fs: 160,
      lines: [['Sedm', 40, 183, 0, 24], ['let uteče', 40, 343, 0, 24], ['jak voda', 300, 503, 24, 24]],
      m: { top: 0.42, lines: [['Sedm', 0], ['let uteče', 0], ['jak voda', 0.45]] },
      sub: 'Těšíme se na rok 2034, kdy se rozezní nové srdce Prahy.' },
    { tab: 'Z náměstí', bg: '#45CF7E', img: 'assets/img/hero-namesti.jpg', imgY: 'mid', fs: 160,
      lines: [['Sedm let uteče', 40, 493, 0, 24], ['jak voda', 1900, 653, 24, 0]],
      m: { top: 0.55, lines: [['Sedm let', 0], ['uteče', 0], ['jak voda', 1]] },
      sub: 'Těšíme se na rok 2034, kdy se rozezní nové srdce Prahy.' },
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

  /* Sticker board — how to prepare like paní Medvecká. Each sticker has its own palette colour. */
  const CARD_COLORS = ['var(--pink)', 'var(--blue)', 'var(--yellow)', 'var(--green)', 'var(--peach)'];
  const STEPS = [
    { title: 'Otužování', text: 'Paní Medvecká začíná den v ledové vaně. Vy můžete začít zvolna: na konci sprchy pár vteřin studené vody, každý den o trochu déle. Posílíte imunitu i náladu.' },
    { title: 'Zdravá výživa', text: 'Zelené smoothie možná nechutná skvěle, ale vydrží s vámi až do roku 2034. Víc zeleniny a ovoce, dost vody a méně cukru.' },
    { title: 'Sport a pohyb', text: 'Veslování po Vltavě, švihadlo, schody po dvou. Stačí pár minut denně, hlavně pravidelně a s chutí.' },
    { title: 'Trénujte i ucho', text: 'Poslouchejte hudbu a choďte na koncerty už teď. Až se Vltavská filharmonie otevře, budete připraveni na každý tón.' },
    { title: 'Přečtěte si náš magazín', text: 'Novinky ze stavby, rozhovory a další tipy, jak vydržet až do roku 2034.', link: true },
  ];

  // page colour → [header sticker colour, logo colour]
  const NOTE = {
    '#45CF7E': ['#FFD93B', '#181A34'],
    '#FF6E6E': ['#FFD93B', '#181A34'],
    '#55BFEF': ['#FFD93B', '#181A34'],
    '#FFD93B': ['#FF6E6E', '#181A34'],
    '#F0B429': ['#FFD93B', '#181A34'],
    '#FFA66B': ['#FFD93B', '#181A34'],
    '#F3EFEF': ['#FFD93B', '#181A34'],
    '#181A34': ['#FFD93B', '#F3EFEF'],
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const metaTheme = $('meta[name="theme-color"]');
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* ---------------- smooth scroll (Lenis, vendored in js/vendor) ---------------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.14, wheelMultiplier: 1, smoothWheel: true });
    if (window.gsap && window.ScrollTrigger) {
      // GSAP's ticker drives Lenis, so the scroll-scrubbed text stays in sync with the smooth scroll
      window.gsap.registerPlugin(window.ScrollTrigger, window.SplitText);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const lenisRaf = (t) => { lenis.raf(t); requestAnimationFrame(lenisRaf); };
      requestAnimationFrame(lenisRaf);
    }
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
    const n = NOTE[hex] || ['#FFD93B', '#181A34'];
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
    // a polygon with < 3 points is invalid CSS → the browser drops the clip and paints the whole
    // (huge) flap for a frame. That was the flicker. Only show the fold once both shapes are real.
    if (keep.length < 3 || flap.length < 3) {
      pc.face.style.clipPath = '';
      pc.flap.style.display = 'none';
      return;
    }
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
    const ic = icon === 'play' ? '<svg class="play-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.6 19.4 12 7 19.4Z"/></svg>' : '';
    if (parts.length === 1) return `<span class="seg seg--c">${ic}${parts[0]}</span>`;
    return `<span class="seg seg--ink">${parts[0]}</span><span class="seg seg--c">${parts[1]}</span>`;
  }
  /* Two masks from the same metaball (base rect + cursor square):
     outer = the shape grown by OUTLINE px → painted white (the outline)
     inner = the shape itself             → painted in the sticker colours
     Both come from one blurred alpha, thresholded at two levels, so the outline
     follows the blob too. */
  const OUTLINE = 3;
  function faceHTML(label, icon) {
    const id = 'st' + (++uid);
    const blur = 5.5;
    // threshold for the outer edge: OUTLINE px further out on a straight edge (Gaussian edge profile)
    const k = 24, tIn = 11 / k;
    const zIn = probit(tIn), tOut = Phi(zIn - OUTLINE / blur);
    return `<span class="st-face"><svg class="st-svg" aria-hidden="true" focusable="false">` +
      `<defs>` +
      `<filter id="${id}g" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">` +
      `<feGaussianBlur stdDeviation="${blur}"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${k} -11"/></filter>` +
      `<filter id="${id}o" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">` +
      `<feGaussianBlur stdDeviation="${blur}"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${k} ${(-k * tOut).toFixed(3)}"/></filter>` +
      `<g id="${id}s" fill="#fff"><rect class="st-base"/><rect class="st-cur" width="0" height="0"/></g>` +
      `<mask id="${id}mo" maskUnits="userSpaceOnUse"><use href="#${id}s" filter="url(#${id}o)"/></mask>` +
      `<mask id="${id}m" maskUnits="userSpaceOnUse"><use href="#${id}s" filter="url(#${id}g)"/></mask>` +
      `</defs>` +
      `<rect class="st-outline" mask="url(#${id}mo)"/>` +
      `<g mask="url(#${id}m)"><rect class="st-fill"/><rect class="st-ink" width="0"/></g></svg>` +
      `<span class="st-label">${labelHTML(label, icon)}</span></span>`;
  }
  // standard normal CDF and its inverse (for the outline threshold)
  function Phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const pr = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - pr : pr; }
  function probit(p) { let lo = -6, hi = 6; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  function layoutFace(face, r) {
    const lab = $('.st-label', face);
    const W = lab.offsetWidth, H = lab.offsetHeight;
    if (!W || !H) return null;
    const P = Math.ceil(H * 1.9);   // room around the sticker for the (big) cursor blob
    const svg = $('.st-svg', face);
    Object.assign(svg.style, { left: -P + 'px', top: -P + 'px', width: W + 2 * P + 'px', height: H + 2 * P + 'px' });
    svg.setAttribute('viewBox', `0 0 ${W + 2 * P} ${H + 2 * P}`);
    const set = (el, a) => { for (const k in a) el.setAttribute(k, a[k]); };
    set($('.st-base', face), { x: P, y: P, width: W, height: H, rx: r, ry: r });
    set($('.st-fill', face), { x: 0, y: 0, width: W + 2 * P, height: H + 2 * P });
    set($('.st-outline', face), { x: 0, y: 0, width: W + 2 * P, height: H + 2 * P });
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
    const lift = () => { if (!btn._busy && !btn._holding) { st.peel.target = liftSize(st); kick(st.peel); } };
    const drop = () => { if (!btn._busy && !btn._holding) { st.peel.target = 0; kick(st.peel); } };
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lift(); });
    btn.addEventListener('pointerleave', drop);
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) lift(); });
    btn.addEventListener('blur', drop);
  }
  const liftSize = (st) => Math.min(44, st.H * 0.85);   // hover peel size
  function layoutSticker(st) {
    const a = layoutFace(st.face, st.r);
    layoutFace($('.st-face', st.neu), st.r);
    if (!a) return;
    st.W = a.W; st.H = a.H; st.P = a.P;
    st.S = clamp(a.H * 0.85, 22, 64);   // cursor blob size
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
          const reach = st.S * 1.5;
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

  /** The sheet peels further AND lifts away at the same time.
      Quick and snappy: the corner flips open fast and the sheet shoots up. */
  function flyOff(sheet, pc, opts = {}) {
    const W = pc.face.offsetWidth, H = pc.face.offsetHeight;
    const from = pc.p, to = Math.max(from, (W + H) * 0.62);
    const y0 = opts.y0 || 0, r0 = opts.r0 || 0;
    const D = CONFIG.peelFly;
    pc.driven = true;
    sheet.classList.add('no-tr');
    return new Promise((resolve) => {
      if (reduceMotion) { sheet.style.opacity = '0'; opts.onLand && opts.onLand(); resolve(); return; }
      const t0 = performance.now();
      let landed = false;
      const step = (now) => {
        const t = clamp((now - t0) / D, 0, 1);
        pc.p = lerp(from, to, 1 - Math.pow(1 - t, 1.6));   // the corner snaps open quickly
        renderPeel(pc);
        const e = Math.pow(t, 2.1);                 // a short wind-up, then it shoots up
        const rise = H * 1.7 + 48;
        sheet.style.transform =
          `translate(${(-0.08 * W * e).toFixed(1)}px, ${(y0 - rise * e).toFixed(1)}px) rotate(${(r0 - 13 * Math.pow(t, 2.4)).toFixed(2)}deg)`;
        sheet.style.opacity = (1 - clamp((t - 0.7) / 0.3, 0, 1)).toFixed(3);
        if (!landed && t >= 0.62) { landed = true; opts.onLand && opts.onLand(); }
        if (t < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  /** Peel the whole sticker off — it keeps its shape (including the melted square) —
      and a fresh one (optionally with a new label) sticks on in its place. */
  function peelOff(btn, newLabel, opts = {}) {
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
        sheet.style.transform = ''; sheet.style.opacity = '';
        pc.driven = false; pc.p = 0; pc.v = 0; pc.target = 0; renderPeel(pc);
        if (newLabel) { $('.st-label', sheet).innerHTML = labelHTML(newLabel, btn.dataset.icon); layoutSticker(st); st.label = newLabel; }
        st.cs = 0; st.cur.setAttribute('width', 0); st.cur.setAttribute('height', 0);
        raf2(() => {
          sheet.classList.remove('no-tr'); neu.classList.remove('is-on'); btn._busy = false; st.frozen = false; kickCursor(); resolve();
          if (btn._queued) { const q = btn._queued; btn._queued = null; if (q !== (newLabel || st.label)) peelOff(btn, q); }
        });
      };
      if (reduceMotion) { neu.classList.add('is-on'); finish(); return; }
      flyOff(sheet, pc, { onLand: () => neu.classList.add('is-on') }).then(() => { opts.onFlown && opts.onFlown(); setTimeout(finish, 60); });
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


  const locks = new Set();
  function lockScroll(key) {
    if (!locks.size) {
      const sbw = window.innerWidth - root.clientWidth;
      document.body.style.paddingRight = sbw ? sbw + 'px' : '';
      toggleBtn.style.right = sbw ? `calc(var(--frame-m) + ${sbw}px)` : '';
      document.body.classList.add('is-locked');
      if (lenis) lenis.stop();
    }
    locks.add(key);
  }
  function unlockScroll(key) {
    if (!locks.delete(key) || locks.size) return;
    document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
    document.body.style.paddingRight = '';
    toggleBtn.style.right = '';
  }

  function openFollow() {
    if (!follow.hidden && !follow.classList.contains('is-closing')) return;
    lastFocus = document.activeElement;
    follow.hidden = false;
    follow.classList.remove('is-closing');
    lockScroll('follow');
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
      unlockScroll('follow');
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
    holdError(false);
    resetHold();
  }

  document.addEventListener('keydown', (e) => {
    if (follow.hidden) { if (e.key === 'Escape' && filmOpen) { e.preventDefault(); filmReset(); } return; }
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
  const hold = { active: false, prog: 0, last: 0, raf: 0, done: false, base: 0, t0: 0 };
  const holdHint = $('.hold-hint', follow);
  // a plain click (or a too-short press) doesn't subscribe: say so, in red, right under the button
  function holdError(on) {
    holdHint.classList.toggle('is-error', on);
    holdHint.textContent = on ? 'Tlačítko je potřeba podržet, dokud se nálepka neodlepí.' : '';
    if (on) { holdBtn.classList.remove('is-shake'); void holdBtn.offsetWidth; holdBtn.classList.add('is-shake'); }
  }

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
    holdError(false);
    hold.t0 = performance.now();
    hold.active = true;
    holdBtn._holding = true;
    holdBtn.classList.add('is-holding');
    holdRow.classList.add('is-holding');
    // continue from wherever the hover peel is right now (not from a flat sticker)
    if (hold.prog <= 0) hold.base = holdBtn._peel.p;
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
    if (!hold.done && hold.prog < 0.6) holdError(true);
    if (!hold.raf && !hold.done) hold.raf = requestAnimationFrame(holdTick);
  }
  function holdTick(now) {
    hold.raf = 0;
    const dt = now - hold.last; hold.last = now;
    hold.prog = clamp(hold.prog + (hold.active ? dt / CONFIG.holdMs : -dt / 280), 0, 1);
    const pc = holdBtn._peel;
    const W = pc.face.offsetWidth, H = pc.face.offsetHeight;
    const e = hold.prog;
    const full = (W + H) * 0.68;
    pc.p = hold.base + (full - hold.base) * (e * e * 0.7 + e * 0.3);
    renderPeel(pc);
    holdBtn._sheet.style.transform = `translateY(${(-6 * e).toFixed(2)}px) rotate(${(-3.5 * e * e).toFixed(2)}deg)`;
    if (hold.prog >= 1) { holdComplete(); return; }
    if (hold.active || hold.prog > 0) hold.raf = requestAnimationFrame(holdTick);
    else {
      // released early: hand the peel back to the hover spring (stays lifted if still hovered)
      pc.driven = false; holdBtn._holding = false; holdBtn._st.frozen = false; holdBtn._sheet.style.transform = '';
      pc.v = 0; pc.target = holdBtn.matches(':hover') ? liftSize(holdBtn._st) : 0; kick(pc);
    }
  }
  async function holdComplete() {
    hold.done = true; hold.active = false;
    holdBtn.classList.remove('is-holding'); holdRow.classList.remove('is-holding');
    const sheet = holdBtn._sheet;
    holdBtn._st.frozen = true;
    const e = hold.prog;
    const fly = flyOff(sheet, holdBtn._peel, { y0: -6 * e, r0: -3.5 * e * e }).then(() => sheet.classList.add('is-off'));
    try {
      await Promise.all([submitEmail(), fly]);
      $('.done-email', follow).textContent = emailInput.value.trim();
      await swapToDone();
      $('.nl-title', doneView).focus({ preventScroll: true });
    } catch (err) {
      errorEl.textContent = 'Odeslání se nepovedlo. Zkuste to prosím za chvíli znovu.';
      resetHold();
    }
  }
  // after the sticker peels off: the form's title leaves upward letter by letter (inside its line masks),
  // then the thank-you rises in the same way the headlines on the page do
  const SPLIT_CHARS = { type: 'lines,words,chars', mask: 'lines', tag: 'span', linesClass: 'sl', wordsClass: 'sw', charsClass: 'sch' };
  async function swapToDone() {
    const g = window.gsap, ST = window.SplitText;
    if (!g || !ST || reduceMotion) { formView.hidden = true; doneView.hidden = false; return; }
    const out = ST.create($('.nl-title', formView), SPLIT_CHARS);
    padMasks(out.masks);
    const rest = [$('.nl-lead', formView), form];
    await new Promise((res) => {
      g.timeline({ onComplete: res })
        .to(out.chars, { yPercent: -135, duration: 0.5, stagger: 0.012, ease: 'power2.in' }, 0)
        .to(rest, { autoAlpha: 0, y: -14, duration: 0.4, stagger: 0.06, ease: 'power2.in' }, 0);
    });
    out.revert(); g.set(rest, { clearProps: 'all' });
    formView.hidden = true; doneView.hidden = false;
    const title = ST.create($('.nl-title', doneView), SPLIT_CHARS);
    const lead = ST.create($('.done-lead', doneView), { type: 'lines', mask: 'lines', tag: 'span', linesClass: 'sl' });
    padMasks(title.masks); padMasks(lead.masks);
    const foot = $('.done-foot', doneView);
    g.set(title.chars, { yPercent: 135 }); g.set(lead.lines, { yPercent: 120 }); g.set(foot, { autoAlpha: 0 });
    g.timeline({ onComplete: () => { title.revert(); lead.revert(); g.set(foot, { clearProps: 'all' }); } })
      .to(title.chars, { yPercent: 0, duration: 0.8, stagger: 0.02, ease: 'power3.out' }, 0.05)
      .to(lead.lines, { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.45)
      .to(foot, { autoAlpha: 1, duration: 0.5 }, 0.8);
  }
  function resetHold() {
    hold.done = false; hold.active = false; hold.prog = 0;
    const sheet = holdBtn._sheet, pc = holdBtn._peel;
    sheet.classList.add('no-tr'); sheet.classList.remove('is-off'); sheet.style.transform = ''; sheet.style.opacity = '';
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
      // the play sticker flies off and stays gone (no fresh copy underneath) while the film grows
      case 'play': peelOff(el, null, { onFlown: () => $('.film-btn-wrap', film).classList.add('is-gone') }); filmPlay(); break;
      case 'film-reset': if (isSticker) peelOff(el); filmReset(); break;
      case 'unsubscribe': unsubscribe(el); break;
      case 'close-info': closeInfo(); break;
      case 'prep-reset': resetPrep(); break;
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
  /* CZECH TYPOGRAPHY — a one-letter word (a, i, k, o, s, u, v, z) stays */
  /* on the same line as the word after it, so it never hangs at a line  */
  /* end. Same for "2 557" and "80 %". The pair is wrapped in a nowrap   */
  /* span (a plain &nbsp; would be lost when SplitText rebuilds text).  */
  /* Runs before the text is split for the scroll reveals.               */
  /* ================================================================== */
  const GLUE = /(^|[\s(„“"'–—])((?:[aikosuvzAIKOSUVZ][  ])+[^\s ]+|\d{1,3}(?:[  ]\d{3})+(?:[  ]?(?:%|Kč|€))?|\d+[  ](?:%|Kč|€|let|dní|měsíců))/g;
  const GLUE_SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'OPTION', 'SELECT']);
  function fixTypography(scope = document.body) {
    const nodes = [];
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentElement;
        if (!p || GLUE_SKIP.has(p.tagName) || p.classList.contains('nobr') || p.closest('svg, .hero-text')) return NodeFilter.FILTER_REJECT;
        GLUE.lastIndex = 0;
        return GLUE.test(n.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });
    for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
    nodes.forEach((node) => {
      const text = node.nodeValue;
      const frag = document.createDocumentFragment();
      let last = 0;
      GLUE.lastIndex = 0;
      for (let m = GLUE.exec(text); m; m = GLUE.exec(text)) {
        const start = m.index + m[1].length;
        frag.append(text.slice(last, start));
        const span = document.createElement('span');
        span.className = 'nobr';
        span.textContent = m[2].replace(/ /g, ' ');
        frag.append(span);
        last = start + m[2].length;
      }
      frag.append(text.slice(last));
      node.replaceWith(frag);
    });
  }

  /* invisible 12-column grid (8 on phones), for aligning sections. Press G to see it. */
  const gridOverlay = document.createElement('div');
  gridOverlay.className = 'grid-overlay';
  gridOverlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(gridOverlay);
  function drawGrid() {
    const cols = parseInt(getComputedStyle(root).getPropertyValue('--cols'), 10) || 12;
    gridOverlay.innerHTML = Array.from({ length: cols + 1 }, (_, k) => `<span style="left:calc(var(--margin) + ${k} * var(--col))"></span>`).join('');
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'g' && e.key !== 'G') return;
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    drawGrid();
    gridOverlay.classList.toggle('is-on');
  });

  /* ================================================================== */
  /* STAGE — the photo is one morphing shape, the headline sits in its  */
  /* cut-outs. Used twice: the hero (one composition) and the           */
  /* "Na co se těšit" showcase (the other four, switched by scrolling). */
  /* ================================================================== */
  const MAXL = 5;
  const finePointerCue = () => finePointer.matches;

  // header: logo left, button right, both at the same edge distance as the photo frame
  let EDGE = 16;
  // 'm' = stacked phone/portrait layout; phones turned sideways get the wide desktop composition
  const heroMode = (W, H) => (W / H < 1.05 || (W < 900 && W / H < 1.3)) ? 'm' : 'd';
  function layoutHeader() {
    const W = window.innerWidth;
    const mode = heroMode(W, window.innerHeight);
    const s = W / 1920;
    const btnTop = mode === 'm' ? 12 : clamp(33 * s, 14, 33);
    EDGE = btnTop;                         // every hero margin = the button's top margin
    root.style.setProperty('--edge', EDGE.toFixed(1) + 'px');
    root.style.setProperty('--cw', root.clientWidth + 'px');   // width without the scrollbar, for the grid
    root.style.setProperty('--logo-fs', (mode === 'm' ? 22 : clamp(34 * s, 24, 34)) + 'px');
    root.style.setProperty('--btn-top', btnTop + 'px');
    relayoutStickers();
    const btn = $('.topbar .sticker'), lg = $('.logo');
    root.style.setProperty('--logo-top', (btnTop + (btn.offsetHeight - lg.offsetHeight) / 2).toFixed(1) + 'px');
  }

  function makeStage(box, presets, opts) {
    const svg = $('.hero-svg', box);
    const path = $('.hero-path', box);
    const imgsG = $('.hero-imgs', box);
    const textEl = $('.hero-text', box);
    const cue = $('.scroll-cue', box);
    const tag = $('.show-tag', box);
    const st = { presets, cur: 0, layouts: [], outer: { x: 0, y: 0, w: 0, h: 0 }, morph: null, onChange: null };

    const sets = presets.map((p, i) => {
      const set = document.createElement('div');
      set.className = 'hero-set';
      textEl.appendChild(set);
      const img = document.createElementNS(SVGNS, 'image');
      img.setAttribute('class', 'hero-img');
      img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      if (i === 0 && opts.eager) img.setAttribute('href', p.img);
      imgsG.appendChild(img);
      return { el: set, lines: [], sub: null, img, mode: '' };
    });
    st.sets = sets;
    window.addEventListener('load', () => sets.forEach((s, i) => s.img.setAttribute('href', presets[i].img)));

    function buildSet(i, mode) {
      const s = sets[i], p = presets[i];
      if (s.mode === mode) return;
      s.mode = mode;
      const lines = mode === 'm' ? p.m.lines : p.lines;
      const wasIn = s.el.classList.contains('is-in');
      s.el.innerHTML =
        lines.map((l, k) => `<div class="hl" style="--d:${(k * 0.06).toFixed(2)}s"><span>${l[0]}</span></div>`).join('') +
        `<p class="hero-sub">${p.sub}</p>`;
      s.lines = $$('.hl', s.el);
      s.sub = $('.hero-sub', s.el);
      if (presets.length > 1 && presets.every((h) => h.sub === p.sub)) s.sub.classList.add('keep');   // same line everywhere → it just stays
      if (wasIn) s.el.classList.add('is-in');
    }

    st.layout = function () {
      const W = box.clientWidth, H = box.clientHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const mode = heroMode(W, H);
      const s = W / 1920;
      const m = EDGE;
      const headBottom = Math.max($('.logo').offsetTop + $('.logo').offsetHeight, $('.topbar .sticker').offsetTop + $('.topbar .sticker').offsetHeight);
      const top = headBottom + m;
      const F = { x: m, y: top, w: W - 2 * m, h: H - top - m };
      st.outer = { x: F.x, y: F.y, w: F.w, h: F.h };
      const k = mode === 'm' ? 1 : Math.min(F.w / 1840, F.h / 895);
      const R = mode === 'm' ? 18 : clamp(32 * k, 16, 32);
      const snap = R * 1.4;

      // scroll cue (desktop + mouse only)
      let cueHole = null;
      if (cue) {
        const cueOn = mode === 'd' && W >= 1024 && finePointerCue();
        cue.hidden = !cueOn;
        if (cueOn) {
          const sc = clamp(k, 0.7, 1);
          const cueH = 73 * sc;
          cue.style.transform = `translate(${(W / 2 - 13 * sc).toFixed(1)}px, ${(F.y + F.h - cueH).toFixed(1)}px) scale(${sc})`;
          cue.style.transformOrigin = '0 0';
          cueHole = { x: W / 2 - 47 * sc, y: F.y + F.h - cueH - 16 * sc, w: 94 * sc, h: cueH + 16 * sc + 10 };
        }
      }
      // showcase label: a cut-out in the top-right corner of the photo
      let tagHole = null;
      if (tag) {
        const fsT = mode === 'm' ? 16 : clamp(22 * k, 16, 22);
        tag.style.setProperty('--tag-fs', fsT + 'px');
        const tw = tag.offsetWidth, th = tag.offsetHeight;
        const pad = mode === 'm' ? 12 : 22 * Math.max(k, 0.6);
        tag.style.left = (F.x + F.w - tw) + 'px';
        tag.style.top = F.y + 'px';
        tagHole = snapToFrame({ x: F.x + F.w - tw - pad, y: F.y, w: tw + pad, h: th + pad * 0.7 }, F, snap);
      }

      st.layouts = presets.map((p, i) => {
        buildSet(i, mode);
        const set = sets[i];
        set.el.style.setProperty('--hs', '100px');
        const ratios = set.lines.map((l) => l.offsetWidth / 100);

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
          const reserveTop = tag ? tag.offsetHeight + R : 0;
          const fsW = F.w / (maxR + 0.3);
          const fsH = (F.h - stack - R - reserveTop) / (n + 0.14);
          fs = Math.max(30, Math.min(fsW, fsH, 130));
          const pad = fs * 0.14;
          const blockH = n * fs + pad;
          const y0 = F.y + reserveTop + clamp(p.m.top, 0, 1) * Math.max(0, F.h - reserveTop - stack - blockH);
          boxes = ml.map(([, col], j) => {
            const pl = col > 0 ? pad : 0, pr = col < 1 ? pad : 0;
            const w = ratios[j] * fs + pl + pr;
            const x = F.x + col * (F.w - w);
            return { x, y: y0 + j * fs, w, h: fs + pad, tx: x + pl };
          });
        }
        const holes = boxes.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h }));
        const order = holes.map((h, j) => j).sort((a, b) => holes[a].y - holes[b].y);
        for (let q = 0; q < order.length - 1; q++) {
          const a = holes[order[q]], b = holes[order[q + 1]];
          const gap = b.y - (a.y + a.h);
          const overlapX = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          if (gap > 0 && gap < R * 1.6 && overlapX > 0) a.h += gap + 1;
          if (Math.abs((a.x + a.w) - (b.x + b.w)) < R * 0.8) { const mx = Math.max(a.x + a.w, b.x + b.w); a.w = mx - a.x; b.w = mx - b.x; }
          if (Math.abs(a.x - b.x) < R * 0.8) { const mn = Math.min(a.x, b.x); a.w += a.x - mn; a.x = mn; b.w += b.x - mn; b.x = mn; }
        }
        const lineHoles = holes.map((h) => snapToFrame(h, F, snap));
        const all = [snapToFrame(subHole, F, snap), cueHole, tagHole];
        for (let j = 0; j < MAXL; j++) all.push(lineHoles[j] || null);
        return { fs, R, boxes, sub: { x: subX, y: subY }, holes: all };
      });

      presets.forEach((p, i) => {
        const iw = Math.max(W, H * 1.4146), ih = iw / 1.4146;
        const y = p.imgY === 'bottom' ? (F.y + F.h) - ih : (H - ih) / 2;
        const img = sets[i].img;
        img.setAttribute('x', ((W - iw) / 2).toFixed(1)); img.setAttribute('y', y.toFixed(1));
        img.setAttribute('width', iw.toFixed(1)); img.setAttribute('height', ih.toFixed(1));
      });

      st.layouts.forEach((L, i) => {
        const s2 = sets[i];
        s2.el.style.setProperty('--hs', L.fs.toFixed(2) + 'px');
        s2.lines.forEach((el, kk) => { el.style.left = L.boxes[kk].tx + 'px'; el.style.top = L.boxes[kk].y + 'px'; });
        s2.sub.style.left = L.sub.x + 'px'; s2.sub.style.top = L.sub.y + 'px';
      });
      if (!st.morph) render(st.layouts[st.cur].holes, st.layouts[st.cur].R);
    };

    function render(holes, R) { path.setAttribute('d', Shape.regionPath(st.outer, holes, R)); }
    function setActive(i) {
      sets.forEach((s, k) => s.img.classList.toggle('is-active', k === i));
      if (st.onChange) st.onChange(i);
    }
    st.show = function () { sets[st.cur].el.classList.add('is-in'); setActive(st.cur); scheduleNext(); };
    // optional auto-cycle (hero): next view every opts.cycle ms while visible
    let cycleTimer = 0, visible = true;
    function scheduleNext() {
      if (!opts.cycle || reduceMotion || presets.length < 2) return;
      clearTimeout(cycleTimer);
      cycleTimer = setTimeout(() => {
        if (visible && !document.hidden && follow.hidden) st.goTo((st.cur + 1) % presets.length);
        else scheduleNext();
      }, opts.cycle + (opts.morph || 1500));
    }
    if (opts.cycle) new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: 0.15 }).observe(box);

    function finishMorph() {
      if (!st.morph) return;
      const { outSet, inSet } = st.morph;
      st.morph = null;
      inSet.el.classList.remove('is-out'); inSet.el.classList.add('is-in');
      render(st.layouts[st.cur].holes, st.layouts[st.cur].R);
      setTimeout(() => {
        if (outSet === sets[st.cur]) return;
        outSet.el.querySelectorAll('.hl > span, .hero-sub').forEach((sp) => { sp.style.transition = 'none'; });
        outSet.el.classList.remove('is-out');
        raf2(() => outSet.el.querySelectorAll('.hl > span, .hero-sub').forEach((sp) => { sp.style.transition = ''; }));
      }, 650);
    }
    st.goTo = function (n) {
      if (n === st.cur) return;
      if (st.morph) { cancelAnimationFrame(st.morph.raf); finishMorph(); }
      const from = st.cur, A = st.layouts[from], B = st.layouts[n];
      const outSet = sets[from], inSet = sets[n];
      outSet.el.classList.remove('is-in'); outSet.el.classList.add('is-out');
      st.cur = n;
      setActive(n);
      const D = reduceMotion ? 1 : (opts.morph || 1500);
      const t0 = performance.now();
      let entered = false;
      const nH = A.holes.length;
      st.morph = { outSet, inSet, raf: 0 };
      const step = (now) => {
        const t = clamp((now - t0) / D, 0, 1);
        const holes = [];
        for (let q = 0; q < nH; q++) {
          const tk = easeIO(clamp((t - 0.03 * q) / (1 - 0.03 * (nH - 1)), 0, 1));
          holes.push(lerpBox(A.holes[q], B.holes[q], tk));
        }
        render(holes, lerp(A.R, B.R, easeIO(t)));
        if (!entered && t > 0.5) { entered = true; inSet.el.classList.remove('is-out'); inSet.el.classList.add('is-in'); }
        if (t < 1) st.morph.raf = requestAnimationFrame(step);
        else finishMorph();
      };
      st.morph.raf = requestAnimationFrame(step);
      scheduleNext();
    };
    return st;
  }

  /* ---------------- 1. HERO — one quote over four views of the building, no switches ---------------- */
  const hero = $('.hero');
  const heroStage = makeStage(hero, HERO, { eager: true, cycle: CONFIG.heroHold, morph: CONFIG.heroMorph });
  heroStage.onChange = (i) => { if (activeSection === hero) setBg(HERO[i].bg); };

  /* ---------------- 1d. NA CO SE TĚŠIT — one sticky block ----------------
     The photo is the hero's shape in small: a rounded frame with a notch cut out of the
     top-left for the number. Scrolling steps through the four places: the photo cross-fades,
     the old number sinks, the notch slides right by exactly its own width and the next
     number appears in it. The numbers sit under the photo, so only the notch shows them. */
  const featPin = $('.feat-pin');
  const featMedia = $('.feat-media', featPin);
  const featSvg = $('.feat-svg', featPin);
  const featPath = $('.feat-path', featPin);
  const featImgs = $$('.feat-img', featPin);
  const featNums = $$('.feat-num', featPin);
  const featCopies = $$('.feat-copy', featPin);
  const FEAT_BG = featCopies.map((c) => c.dataset.bg);
  const feat = { cur: 0, W: 0, H: 0, R: 20, hole: { w: 0, h: 0 }, x: 0, y0: 0, anim: 0, splits: [] };
  // the notch sits on the right edge, starting at the middle; each step moves it up by its own height.
  // Away from the corners, so its rounding never has to change shape.
  function featHole(off) {
    return { x: feat.W - feat.hole.w, y: feat.y0 - off, w: feat.hole.w + 6, h: feat.hole.h };
  }
  function drawFeat() {
    featPath.setAttribute('d', Shape.regionPath({ x: 0, y: 0, w: feat.W, h: feat.H }, [featHole(feat.x)], feat.R));
  }
  function layoutFeat() {
    const W = featMedia.clientWidth, H = featMedia.clientHeight;
    if (!W || !H) return;
    feat.W = W; feat.H = H;
    featSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    feat.R = clamp(W * 0.045, 14, 32);
    const n0 = $('.feat-num-t', featNums[0]);
    feat.hole = { w: n0.offsetWidth + feat.R * 1.6, h: n0.offsetHeight + feat.R * 0.9 };
    featMedia.style.setProperty('--hole-w', feat.hole.w.toFixed(1) + 'px');
    featMedia.style.setProperty('--hole-h', feat.hole.h.toFixed(1) + 'px');
    feat.y0 = Math.round((H - feat.hole.h) / 2);
    featMedia.style.setProperty('--hole-y', feat.y0 + 'px');
    featImgs.forEach((im) => { im.setAttribute('x', -2); im.setAttribute('y', -2); im.setAttribute('width', W + 4); im.setAttribute('height', H + 4); });
    feat.x = feat.cur * feat.hole.h;
    drawFeat();
  }
  function featGo(n) {
    if (n === feat.cur) return;
    const from = feat.cur;
    feat.cur = n;
    featImgs.forEach((im, k) => im.classList.toggle('is-active', k === n));
    featNums.forEach((el, k) => { el.classList.toggle('is-active', k === n); el.classList.toggle('is-past', k < n); });
    featNum(from, n);
    if (activeSection === featPin) setBg(FEAT_BG[n]);
    // the notch slides up one notch-height per step
    const x0 = feat.x, x1 = n * feat.hole.h, t0 = performance.now(), D = reduceMotion ? 1 : 720;
    cancelAnimationFrame(feat.anim);
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      feat.x = lerp(x0, x1, easeIO(t));
      drawFeat();
      if (t < 1) feat.anim = requestAnimationFrame(step);
    };
    feat.anim = requestAnimationFrame(step);
    featCopy(from, n);
  }
  // the number in the notch: masked, character by character like every other reveal on the page
  function featNum(from, to) {
    const g = window.gsap;
    if (!g || reduceMotion) return;
    const o = $$('.feat-ch', featNums[from]), i = $$('.feat-ch', featNums[to]);
    g.killTweensOf([...o, ...i]);
    g.to(o, { yPercent: to > from ? -135 : 135, duration: 0.4, stagger: 0.05, ease: 'power2.in' });
    g.fromTo(i, { yPercent: to > from ? 135 : -135 }, { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out', delay: 0.45 });
  }
  // the text on the right: the old lines leave upwards, the new headline rises letter by letter
  function featCopy(from, to) {
    featCopies.forEach((c, k) => c.classList.toggle('is-active', k === to));
    const g = window.gsap;
    if (!g || !feat.splits.length || reduceMotion) return;
    const out = feat.splits[from], inn = feat.splits[to];
    g.killTweensOf([...out.chars, ...out.lines, ...inn.chars, ...inn.lines]);
    g.to(out.chars, { yPercent: -150, autoAlpha: 0, duration: 0.45, stagger: 0.006, ease: 'power2.in' });
    g.to(out.lines, { yPercent: -150, autoAlpha: 0, duration: 0.4, ease: 'power2.in' });
    g.fromTo(inn.chars, { yPercent: 135, autoAlpha: 1 }, { yPercent: 0, duration: 0.9, stagger: 0.016, ease: 'expo.out', delay: 0.3 });
    g.fromTo(inn.lines, { yPercent: 120, autoAlpha: 1 }, { yPercent: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', delay: 0.55 });
  }
  function initFeatCopy() {
    const g = window.gsap, ST = window.SplitText;
    featCopies.forEach((c, k) => c.classList.toggle('is-active', k === 0));
    featImgs[0].classList.add('is-active');
    featNums[0].classList.add('is-active');
    if (!g || !ST || reduceMotion) return;
    feat.splits = featCopies.map((c, k) => {
      const h = $('.feat-h', c), p = $('.feat-text', c);
      const sh = ST.create(h, { type: 'lines,words,chars', mask: 'lines', tag: 'span', linesClass: 'sl', wordsClass: 'sw', charsClass: 'sch' });
      const sp = ST.create(p, { type: 'lines', mask: 'lines', tag: 'span', linesClass: 'sl' });
      padMasks([...sh.masks]); padMasks([...sp.masks]);
      if (k > 0) { g.set(sh.chars, { yPercent: 135 }); g.set(sp.lines, { yPercent: 120 }); }
      return { chars: sh.chars, lines: sp.lines };
    });
    // the first place reveals like every other headline: scrubbed while the block scrolls in
    const first = feat.splits[0];
    featMedia.classList.add('is-split');
    featNums.forEach((el) => g.set($$('.feat-ch', el), { yPercent: 135 }));
    g.set(first.chars, { yPercent: 135 }); g.set(first.lines, { yPercent: 120 });
    const tl = g.timeline({ scrollTrigger: { trigger: featPin, start: 'top 90%', end: 'top 15%', scrub: 1 } });
    tl.to($$('.feat-ch', featNums[0]), { yPercent: 0, duration: 0.6, stagger: 0.12, ease: 'sine.inOut' }, 0.2)
      .to(first.chars, { yPercent: 0, duration: 1, stagger: 0.02, ease: 'sine.inOut' }, 0)
      .to(first.lines, { yPercent: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out' }, 0.5);
  }
  let featRaf = 0;
  function featScroll() {
    featRaf = 0;
    const r = featPin.getBoundingClientRect();
    const run = Math.max(1, r.height - window.innerHeight);
    const p = clamp(-r.top / run, 0, 0.9999);
    featGo(Math.floor(p * featCopies.length));
  }
  window.addEventListener('scroll', () => { if (!featRaf) featRaf = requestAnimationFrame(featScroll); }, { passive: true });

  /* ================================================================== */
  /* Page colour follows the section in the middle of the screen        */
  /* ================================================================== */
  let activeSection = hero;
  const bgObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      activeSection = e.target;
      const v = e.target.dataset.color;
      setBg(v === 'hero' ? HERO[heroStage.cur].bg : v === 'feat' ? FEAT_BG[feat.cur] : v);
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

  let filmPh = null, filmFrom = null, filmT = 0;   // placeholder, start rect, 0 = in page … 1 = fullscreen
  const filmView = () => ({ x: 0, y: 0, w: root.clientWidth, h: root.clientHeight });

  function layoutFilm() {
    if (filmPh) { renderFilm(filmT); return; }   // fullscreen: just follow the viewport
    const W0 = film.clientWidth;
    film.style.setProperty('--fk', (W0 / 910).toFixed(4));
    const W = film.clientWidth, H = film.clientHeight;
    const fk = W / 910;
    filmSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    filmFrame = { x: 0, y: 0, w: W, h: H };
    filmR = clamp(20 * fk, 12, 28);
    // no visible title any more (it stays for screen readers), so the frame has no notch
    filmHole = { x: -6, y: -6, w: 0, h: 0 };
    if (!filmAnim) renderFilm(filmOpen ? 1 : 0);
  }
  /** t: 0 = notch + in the page, 1 = no notch, square corners, whole viewport */
  function renderFilm(t) {
    filmT = t;
    let R = filmR;
    if (filmPh) {
      const r = lerpBox(filmFrom, filmView(), t);
      const fs = film.style;
      fs.left = r.x + 'px'; fs.top = r.y + 'px'; fs.width = r.w + 'px'; fs.height = r.h + 'px';
      filmSvg.setAttribute('viewBox', `0 0 ${r.w} ${r.h}`);
      filmFrame = { x: 0, y: 0, w: r.w, h: r.h };
      R = lerp(filmR, 0, t);
    }
    const c = { x: filmHole.x, y: filmHole.y, w: 0, h: 0 };
    filmPath.setAttribute('d', Shape.regionPath(filmFrame, [lerpBox(filmHole, c, t)], R));
  }
  function animateFilm(from, to, done) {
    cancelAnimationFrame(filmAnim);
    const D = reduceMotion ? 1 : CONFIG.filmGrow, t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      renderFilm(lerp(from, to, easeIO(t)));
      if (t < 1) filmAnim = requestAnimationFrame(step); else { filmAnim = 0; done && done(); }
    };
    filmAnim = requestAnimationFrame(step);
  }
  function filmGoFull() {
    const r = film.getBoundingClientRect();
    filmPh = document.createElement('div');
    filmPh.className = 'film-ph';
    filmPh.style.width = r.width + 'px'; filmPh.style.height = r.height + 'px';
    film.before(filmPh);
    lockScroll('film');
    filmFrom = { x: r.left, y: r.top, w: r.width, h: r.height };
    film.classList.add('is-full');
    renderFilm(0);
  }
  function filmPlay() {
    if (filmOpen) return;
    filmOpen = true;
    film.dataset.state = 'open';
    filmGoFull();
    // the headline fades out, then the notch closes while the shape grows to fullscreen
    setTimeout(() => animateFilm(0, 1, () => {
      film.classList.add('is-grown');
      layoutSticker($('.film-close', film)._st);
      if (CONFIG.youtubeId) {
        filmMedia.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(CONFIG.youtubeId)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="Vydržte. – TV spot" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
        filmMedia.hidden = false;
      } else {
        filmSoon.hidden = false;
        $$('.sticker', filmSoon).forEach((b) => layoutSticker(b._st));
      }
    }), reduceMotion ? 0 : 140);
  }
  function filmReset() {
    if (!filmOpen || film.dataset.state === 'closing') return;
    filmMedia.hidden = true; filmMedia.innerHTML = '';
    filmSoon.hidden = true;
    film.classList.remove('is-grown');
    film.dataset.state = 'closing';
    // shrink back to wherever the placeholder is now (the window may have been resized)
    if (filmPh) {
      layoutFilmBase();
      const r = filmPh.getBoundingClientRect();
      filmFrom = { x: r.left, y: r.top, w: r.width, h: r.height };
    }
    animateFilm(filmT, 0, () => {
      film.classList.remove('is-full');
      film.style.left = film.style.top = film.style.width = film.style.height = '';
      if (filmPh) { filmPh.remove(); filmPh = null; }
      unlockScroll('film');
      filmOpen = false;
      film.dataset.state = 'idle';
      $('.film-btn-wrap', film).classList.remove('is-gone');
      layoutFilm();
      setTimeout(() => $('.sticker--play', film).focus({ preventScroll: true }), 50);
    });
  }
  /* page-size metrics (radius + notch) measured from the placeholder while fullscreen */
  function layoutFilmBase() {
    const W = filmPh.offsetWidth, fk = W / 910;
    filmR = clamp(20 * fk, 12, 28);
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
      const lag = 0.045;   // each cube starts a little later; soft sine ease → no snapping
      const rects = from.map((r, j) => lerpRect(r, to[j], easeSine(clamp((t - lag * j) / (1 - lag * (n - 1)), 0, 1))));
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
  /* TEXT ON SCROLL (GSAP + ScrollTrigger + SplitText) — one system for  */
  /* the whole site, tied to the scroll position (scrubbed):             */
  /*  data-reveal="chars"  headlines: characters rise one after another  */
  /*                       out of a padded line mask                     */
  /*  data-reveal="text"   smaller text: whole lines rise out of the mask */
  /*  .pill inside a headline: its photo slides in from a side           */
  /*  data-reveal="img"    a photo opens from its middle (timed, once)    */
  /* ================================================================== */
  const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, SplitText = window.SplitText;
  const MASK_PAD = '0.24em';   // room for accents (Č, Ž) above and descenders (j, y) below
  const MASK_PAD_X = '0.12em'; // and for glyphs that overhang the line sideways (j, V, ý) with tight tracking
  function pillGrow(tl, pill, at, dur) {
    // the photo pill rises inside the line mask with the letters as a thin sliver, then widens to the right
    gsap.set(pill, { yPercent: 180, clipPath: 'inset(0% 86% 0% 0% round 0.2em)' });
    tl.to(pill, { yPercent: 0, duration: dur, ease: 'sine.inOut' }, at)
      .to(pill, { clipPath: 'inset(0% 0% 0% 0% round 0.2em)', duration: dur * 0.9, ease: 'power2.inOut' }, at + dur * 0.6);
  }


  // copying split text: SplitText wraps every line and letter, which some apps paste with breaks and gaps.
  // Text copied from inside a split element is put on the clipboard as plain running text.
  document.addEventListener('copy', (e) => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !e.clipboardData) return;
    const r = sel.getRangeAt(0);
    const host = (n) => (n.nodeType === 1 ? n : n.parentElement);
    const inSplit = (n) => host(n) && host(n).closest('.sl, [data-reveal], .story, .feat-copy, .plan-item');
    if (!inSplit(r.startContainer) && !inSplit(r.endContainer)) return;
    const txt = sel.toString().replace(/\u00a0/g, ' ').replace(/[ \t]*\n[ \t]*/g, ' ').replace(/ {2,}/g, ' ').trim();
    e.clipboardData.setData('text/plain', txt);
    e.preventDefault();
  });
  function padMasks(masks) {
    // padding gives accents/descenders room; negative margins keep the CSS line-height exact
    masks.forEach((m, i) => {
      const st = m.style;
      st.paddingTop = st.paddingBottom = MASK_PAD;
      st.paddingLeft = st.paddingRight = MASK_PAD_X;
      st.marginLeft = st.marginRight = `-${MASK_PAD_X}`;
      st.marginTop = i === 0 ? `-${MASK_PAD}` : `calc(-2 * ${MASK_PAD})`;
      st.marginBottom = i === masks.length - 1 ? `-${MASK_PAD}` : '0px';
    });
  }
  // fewer characters = a bit more stagger, so short headlines still read as a slope
  const slope = (n) => (n <= 24 ? 0.06 : n <= 90 ? 0.03 : 0.015);
  function charsReveal(el) {
    // pills get an inner photo layer that can slide inside the pill
    $$('.pill', el).forEach((pill, k) => {
      if ($('.pill-img', pill)) return;
      const img = document.createElement('span');
      img.className = 'pill-img';
      img.style.backgroundImage = pill.style.backgroundImage;
      pill.style.backgroundImage = 'none';
      pill.appendChild(img);
    });
    SplitText.create(el, {
      type: 'lines,words,chars', mask: 'lines', tag: 'span', linesClass: 'sl', wordsClass: 'sw', charsClass: 'sch', autoSplit: true,
      onSplit(self) {
        padMasks(self.masks);
        const n = self.chars.length;
        const trig = { trigger: el, start: el.dataset.revealStart || 'clamp(top 95%)', end: el.dataset.revealEnd || 'clamp(center 62%)', scrub: 1 };
        const tl = gsap.timeline({ scrollTrigger: trig });
        gsap.set(self.chars, { yPercent: 135 });
        tl.to(self.chars, { yPercent: 0, duration: 1, stagger: el.dataset.slope ? parseFloat(el.dataset.slope) : slope(n), ease: 'sine.inOut' }, 0);
        // pill photos come in from different sides, at their place in the sentence
        $$('.pill', el).forEach((pill) => {
          const at = self.chars.findIndex((c) => pill.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
          pillGrow(tl, pill, Math.max(0, at) * (el.dataset.slope ? parseFloat(el.dataset.slope) : slope(n)), 1);
        });
        return tl;
      },
    });
  }
  function textReveal(el) {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', tag: 'span', linesClass: 'sl', autoSplit: true,
      onSplit(self) {
        padMasks(self.masks);
        gsap.set(self.lines, { yPercent: 120 });
        return gsap.to(self.lines, {
          yPercent: 0, duration: 1, stagger: 0.12, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'clamp(top 95%)', end: 'clamp(top 70%)', scrub: 0.4 },
        });
      },
    });
  }
  function imgReveal(el) {
    const inner = el.firstElementChild;
    gsap.set(el, { clipPath: 'inset(22% 22% 22% 22%)' });
    if (inner) gsap.set(inner, { scale: 1.15, transformOrigin: '50% 50%' });
    const tl = gsap.timeline({ paused: true });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut' });
    if (inner) tl.to(inner, { scale: 1, duration: 1.3, ease: 'expo.out' }, 0);
    tl.eventCallback('onComplete', () => gsap.set(el, { clearProps: 'clipPath' }));
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => tl.play() });
  }
  function initReveal() {
    if (!gsap || !ScrollTrigger || !SplitText || reduceMotion) { root.classList.add('reveal-ready'); return; }
    gsap.registerPlugin(ScrollTrigger, SplitText);
    $$('[data-reveal]').forEach((el) => {
      const t = el.dataset.reveal;
      if (t === 'chars') charsReveal(el);
      else if (t === 'text') textReveal(el);
      else if (t === 'img') imgReveal(el);
    });
    root.classList.add('reveal-ready');
  }

  /* ================================================================== */
  /* 2. 2034 — a pinned story, scrubbed with the scroll (GSAP):          */
  /*   beat 1  the year on its rounded bar + what happens then           */
  /*   beat 2  how long that is: 7 let → 84 měsíců (roughly)            */
  /*   beat 3  so it's time to prepare, like paní Medvecká (→ the video)  */
  /* Without GSAP / with reduced motion the beats simply stack.           */
  /* ================================================================== */
  const story = $('.story');
  function initStory() {
    const g = window.gsap, ST = window.SplitText;
    if (!g || !ST || !window.ScrollTrigger || reduceMotion) return;
    story.classList.add('is-anim');
    const b1 = $('.story-beat--1', story), b2 = $('.story-beat--2', story), b3 = $('.story-beat--3', story);
    const hl = $('.story-hl', story);
    const split = (el, type) => {
      const sp = ST.create(el, { type, mask: 'lines', tag: 'span', linesClass: 'sl', wordsClass: 'sw', charsClass: 'sch' });
      padMasks([...sp.masks]);
      return sp;
    };
    const num = split($('.story-num', story), 'lines,chars');
    const a = split($('.story-a', story), 'lines');
    const units = $$('.story-unit', story);
    const bTxt = split($('.story-b', story), 'lines');
    const noteTxt = split($('.story-note', story), 'lines');
    // the statement: same pills as before, their photos slide in from different sides
    const lead = $('.story-lead', story);
    $$('.pill', lead).forEach((pill) => {
      const img = document.createElement('span');
      img.className = 'pill-img';
      img.style.backgroundImage = pill.style.backgroundImage;
      pill.style.backgroundImage = 'none';
      pill.appendChild(img);
    });
    const leadSp = split(lead, 'lines,words,chars');

    g.set(hl, { scaleX: 0, transformOrigin: '0 50%' });
    g.set(num.chars, { yPercent: 135 });
    g.set(a.lines, { yPercent: 120 });
    g.set(units, { yPercent: 135 });
    g.set(bTxt.lines, { yPercent: 120 });
    g.set(noteTxt.lines, { yPercent: 120 });
    g.set(leadSp.chars, { yPercent: 135 });
    g.set(b2, { autoAlpha: 1 }); g.set(b3, { autoAlpha: 1 });

    const tl = g.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: story, start: 'top 70%', end: 'bottom bottom', scrub: 1.4 },   // starts while it comes up, so there is no empty screen
    });
    // Timing is in scroll units: every move is slow enough for a touchpad, and each beat holds a long while.
    // beat 1
    tl.to(hl, { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(num.chars, { yPercent: 0, duration: 1.1, stagger: 0.14, ease: 'power3.out' }, 0.25)
      .to(a.lines, { yPercent: 0, duration: 1, stagger: 0.18, ease: 'power2.out' }, 0.9)
    // beat 1 leaves upwards behind its masks: the year letter by letter, then its blue bar, the sentence line by line
      .to(num.chars, { yPercent: -135, duration: 0.9, stagger: 0.1, ease: 'power3.in' }, 3.6)
      .to(hl, { yPercent: -101, duration: 1, ease: 'power3.in' }, 3.9)
      .to(a.lines, { yPercent: -120, duration: 0.8, stagger: 0.14, ease: 'power2.in' }, 3.6)
    // beat 2: the same time, counted two ways (roughly: the exact opening date isn't known)
      .to(units[0], { yPercent: 0, duration: 1, ease: 'power3.out' }, 5.1)
      .to(bTxt.lines, { yPercent: 0, duration: 1, stagger: 0.15, ease: 'power2.out' }, 5.4)
    // each count holds for a long stretch of scroll, so a quick flick doesn't skip one
      .to(units[0], { yPercent: -135, duration: 0.9, ease: 'power3.in' }, 8.2)
      .to(units[1], { yPercent: 0, duration: 1, ease: 'power3.out' }, 8.7)
      .to(noteTxt.lines, { yPercent: 0, duration: 1, ease: 'power2.out' }, 9.1)
      .to(b2, { yPercent: -30, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 12.0);
    // beat 3: the statement rises letter by letter, the pill photos rise and widen at their words
    const st3 = 13.0, stag = 0.009;   // the statement keeps its earlier, quicker pace
    tl.to(leadSp.chars, { yPercent: 0, duration: 0.55, stagger: stag, ease: 'sine.inOut' }, st3);
    $$('.pill', lead).forEach((pill) => {
      const at = leadSp.chars.findIndex((c) => pill.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
      pillGrow(tl, pill, st3 + Math.max(0, at) * stag, 0.55);
    });
    tl.to({}, { duration: 0.6 });   // a short hold before the section scrolls on
    window.ScrollTrigger.refresh();   // the section just got taller
  }


  /* ================================================================== */
  /* 1c. TIMELINE — desktop: the section pins and the strip of stops scrolls sideways.  */
  /*     The line fills up to "Jsme tady"; each stop it reaches lights up in its colour. */
  /*     Phone/tablet: a vertical list, the line follows the reading position.          */
  /* ================================================================== */
  const plan = $('.plan');
  const planPin = $('.plan-pin', plan);
  const planStrip = $('.plan-strip', plan);
  const planRail = $('.plan-rail', plan);
  const planTrack = $('.plan-track', plan);
  const planFill = $('.plan-fill', plan);
  const planItems = $$('.plan-item', plan);
  const planNow = Math.max(0, planItems.findIndex((li) => li.classList.contains('is-now')));
  let planGeo = null, planRaf = 0;
  const planScrollBox = $('.plan-scroll', plan);
  const planTl = [];                                // one paused reveal per stop, scrubbed by planScroll
  function layoutPlan() {
    const horizontal = window.matchMedia('(min-width: 900px)').matches;
    plan.classList.toggle('is-h', horizontal);
    planStrip.style.transform = '';
    // offsets, not getBoundingClientRect: the strip may be translated
    const c = planItems.map((li) => {
      const d = $('.plan-dot', li);
      return { x: li.offsetLeft + d.offsetLeft + d.offsetWidth / 2, y: li.offsetTop + d.offsetTop + d.offsetHeight / 2, left: li.offsetLeft, top: li.offsetTop };
    });
    const T = 2;                                    // line thickness
    const first = c[0], last = c[c.length - 1];
    if (horizontal) {
      planTrack.style.cssText = `top:${(first.y - T / 2).toFixed(1)}px;left:${first.x.toFixed(1)}px;width:0px;height:${T}px`;
      // the pinned part is as tall as the sideways distance, so one wheel step moves the strip one step
      // …and it runs on until the last stop (2034) sits in the middle of the screen, so its reveal can finish
      const lastLi = planItems[planItems.length - 1];
      const lastPad = parseFloat(getComputedStyle(lastLi).paddingRight) || 0;
      const lastMid = planRail.offsetLeft + lastLi.offsetLeft + (lastLi.offsetWidth - lastPad) / 2;
      const travel = Math.max(0, planStrip.scrollWidth - window.innerWidth, lastMid - window.innerWidth / 2);
      // the headline starts centred on screen, so the strip starts shifted right by this much
      const head = $('.plan-head', plan);
      const startOff = Math.max(0, (window.innerWidth - head.offsetWidth) / 2 - head.offsetLeft);
      planScrollBox.style.height = (window.innerHeight + startOff + travel) + 'px';
      planGeo = { horizontal, travel, startOff, railX: planRail.offsetLeft, stops: c.map((q) => q.x - first.x), first: first.x, total: last.x - first.x, items: c.map((q) => q.left) };
    } else {
      planScrollBox.style.height = '';
      planTrack.style.cssText = `left:${(first.x - T / 2).toFixed(1)}px;top:${first.y.toFixed(1)}px;height:0px;width:${T}px`;
      planGeo = { horizontal, stops: c.map((q) => q.y - first.y), first: first.y, total: last.y - first.y, items: c.map((q) => q.top) };
    }
    planScroll();
  }
  function planScroll() {
    planRaf = 0;
    if (!planGeo) return;
    const vh = window.innerHeight, vw = window.innerWidth;
    const max = planGeo.stops[planNow];
    let len, front, span;
    if (planGeo.horizontal) {
      const r = planScrollBox.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
      const so = planGeo.startOff;
      const tx = (so + planGeo.travel) * p - so;          // strip offset: -startOff (headline centred) … travel
      planStrip.style.transform = `translate3d(${(-tx).toFixed(1)}px, 0, 0)`;
      // the reveal front: held back while the headline is centred, it catches up as the headline slides left
      const q = so > 0 ? clamp((tx + so) / so, 0, 1) : 1;
      front = tx + vw * 0.9 - so * (1 - q) - Math.max(0, r.top) * (vw / vh) - planGeo.railX;
      span = vw * 0.28;
      // the dark line follows a point a little right of the screen centre
      len = clamp(tx + vw * 0.62 - planGeo.railX - planGeo.first, 0, max);
      planTrack.style.width = clamp(front - planGeo.first, 0, planGeo.total).toFixed(1) + 'px';
    } else {
      const r = planRail.getBoundingClientRect();
      front = vh * 0.9 - r.top;
      span = vh * 0.25;
      len = clamp(vh * 0.62 - r.top - planGeo.first, 0, max);
      planTrack.style.height = clamp(front - planGeo.first, 0, planGeo.total).toFixed(1) + 'px';
    }
    if (reduceMotion) { len = max; planTrack.style[planGeo.horizontal ? 'width' : 'height'] = planGeo.total + 'px'; }
    planFill.style[planGeo.horizontal ? 'width' : 'height'] = Math.min(len, Math.max(0, front - planGeo.first)).toFixed(1) + 'px';
    planFill.style[planGeo.horizontal ? 'height' : 'width'] = '100%';
    planItems.forEach((li, i) => {
      const pr = reduceMotion || !planTl[i] ? 1 : clamp((front - planGeo.items[i]) / span, 0, 1);
      if (planTl[i]) planTl[i].progress(pr);
      // a stop lights up once the line has reached it and its year is in place
      li.classList.toggle('is-lit', i <= planNow && planGeo.stops[i] <= len + 1 && pr > 0.6);
    });
  }
  window.addEventListener('scroll', () => { if (!planRaf) planRaf = requestAnimationFrame(planScroll); }, { passive: true });
  // each stop: the year rises letter by letter, the square pops onto the line, the words follow
  function initPlanReveal() {
    const g = window.gsap, ST = window.SplitText;
    if (!g || !ST || reduceMotion) return;
    planItems.forEach((li, i) => {
      const yr = ST.create($('.plan-year', li), { type: 'lines,chars', mask: 'lines', tag: 'span', linesClass: 'sl', charsClass: 'sch' });
      const nm = ST.create($('.plan-name', li), { type: 'lines', mask: 'lines', tag: 'span', linesClass: 'sl' });
      const tx = ST.create($('.plan-text', li), { type: 'lines', mask: 'lines', tag: 'span', linesClass: 'sl' });
      padMasks([...yr.masks]); padMasks([...nm.masks]); padMasks([...tx.masks]);
      const here = $('.plan-here', li);
      const tl = g.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.fromTo(yr.chars, { yPercent: 135 }, { yPercent: 0, duration: 0.5, stagger: 0.07, ease: 'power3.out' }, 0)
        .fromTo($('.plan-dot', li), { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, 0.15)
        .fromTo(nm.lines, { yPercent: 120 }, { yPercent: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out' }, 0.3)
        .fromTo(tx.lines, { yPercent: 120 }, { yPercent: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' }, 0.4);
      if (here) tl.fromTo(here, { scale: 0, borderRadius: '50%' }, { scale: 1, borderRadius: '10px', duration: 0.4, ease: 'back.out(1.8)' }, 0.45);
      planTl[i] = tl;
    });
    layoutPlan();
  }

  /* ================================================================== */
  /* 5. STICKER BOARD — drag the stickers from the stack onto the board */
  /* ================================================================== */
  const prep = $('.prep');
  const stage = $('.prep-stage', prep);
  const board = $('.prep-board', prep);
  const stackEl = $('.prep-stack', prep);
  const prepInfo = $('.prep-info', prep);
  // spots are outlined with an SVG rect so the outline can draw itself in (trim path)
  const SLOT_SVG = '<svg aria-hidden="true" focusable="false"><rect pathLength="1"/></svg>';
  const slots = STEPS.map(() => { const d = document.createElement('div'); d.className = 'prep-slot'; d.innerHTML = SLOT_SVG; board.appendChild(d); return d; });
  const stackSlot = document.createElement('div'); stackSlot.className = 'prep-slot is-open'; stackSlot.innerHTML = SLOT_SVG; stackEl.appendChild(stackSlot);
  function sizeSlotRect(el, w, h, r) {
    const rc = $('rect', el);
    rc.setAttribute('x', 0.5); rc.setAttribute('y', 0.5);
    rc.setAttribute('width', Math.max(0, w - 1)); rc.setAttribute('height', Math.max(0, h - 1));
    rc.setAttribute('rx', r); rc.setAttribute('ry', r);
  }
  // only the next spot to fill is drawn, so the order can't get mixed up
  function openSlots() {
    const on = prep.classList.contains('is-inview');
    slots.forEach((sl, j) => sl.classList.toggle('is-open', on && j < pg.shown));
  }
  const cards = STEPS.map((step, i) => {
    const el = document.createElement('div');
    el.className = 'pcard';
    el.style.setProperty('--c', CARD_COLORS[i % CARD_COLORS.length]);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${String(i + 1).padStart(2, '0')} ${step.title}`);
    el.innerHTML = `<div class="pcard-face"><p class="pcard-num">${String(i + 1).padStart(2, '0')}</p><p class="pcard-title">${step.title}</p><span class="pcard-hold" aria-hidden="true"><i></i></span></div><span class="st-flap"></span>`;
    stage.appendChild(el);
    const card = { el, i, step, slot: -1, stuck: false, hold: null, holdMove: null, x: 0, y: 0, rot: (i % 2 ? 1 : -1) * (1 + i * 0.7), peel: makePeel($('.pcard-face', el), $('.st-flap', el), { r: 20, corner: 'br' }) };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !el.classList.contains('is-dragging') && !card.hold) { card.peel.target = 30; kick(card.peel); } });
    el.addEventListener('pointerleave', () => { if (!card.hold) { card.peel.target = 0; kick(card.peel); } });
    return card;
  });
  // shown = how many spots the board has right now; the row is always centred, so it grows from the middle
  const pg = { desktop: true, ss: 307, gap: 76, k: 1, slotPos: [], stackPos: { x: 0, y: 0 }, z: 10, shown: 1, touched: false };

  function applyCard(c, extra) {
    const st = c.el.style;
    st.setProperty('--x', c.x.toFixed(1) + 'px');
    st.setProperty('--y', c.y.toFixed(1) + 'px');
    st.setProperty('--rot', c.rot.toFixed(2) + 'deg');
    st.setProperty('--s', extra && extra.s ? extra.s : 1);
  }
  function topCard() { return cards.find((c) => c.slot < 0 && !c.stuck); }
  function layoutPrep() {
    pg.desktop = window.innerWidth >= 1024 && finePointer.matches;
    prep.classList.toggle('is-static', !pg.desktop);
    cards.forEach((c) => { c.peel.r = 20 * (pg.desktop ? pg.k : 1); });
    if (!pg.desktop) {
      stage.style.height = '';
      cards.forEach((c) => { c.el.classList.remove('is-top'); c.el.classList.toggle('is-placed', c.stuck); c.el.style.zIndex = ''; c.el.style.setProperty('--x', '0px'); c.el.style.setProperty('--y', '0px'); c.el.style.setProperty('--rot', c.rot * 0.5 + 'deg'); });
      return;
    }
    const sw = stage.clientWidth;
    pg.k = sw / 1840;
    pg.gap = 76 * pg.k;
    pg.ss = (sw - 4 * pg.gap) / 5;
    stage.style.setProperty('--ss', pg.ss.toFixed(1) + 'px');
    stage.style.setProperty('--sr', (20 * pg.k).toFixed(1) + 'px');
    stage.style.height = (440 * pg.k + pg.ss).toFixed(1) + 'px';
    const m = Math.max(1, Math.min(slots.length, pg.shown));
    const left0 = (sw - (m * pg.ss + (m - 1) * pg.gap)) / 2;
    pg.slotPos = slots.map((s, j) => {
      const p = { x: left0 + j * (pg.ss + pg.gap), y: 0 };
      Object.assign(s.style, { left: p.x + 'px', top: '0px', width: pg.ss + 'px', height: pg.ss + 'px' });
      sizeSlotRect(s, pg.ss, pg.ss, 20 * pg.k);
      return p;
    });
    pg.stackPos = { x: 2 * (pg.ss + pg.gap), y: 440 * pg.k };
    cards.forEach((c) => { if (c.stuck && c.slot < 0) c.slot = slots.findIndex((_, q) => !cards.some((o) => o.slot === q)); if (!c.stuck) c.slot = -1; });
    Object.assign(stackSlot.style, { left: pg.stackPos.x + 'px', top: pg.stackPos.y + 'px', width: pg.ss + 'px', height: pg.ss + 'px' });
    sizeSlotRect(stackSlot, pg.ss, pg.ss, 20 * pg.k);
    placeCards();
  }
  function placeCards() {
    const top = topCard();
    const last = cards.length - 1;
    cards.forEach((c) => {
      c.el.classList.toggle('is-top', c === top);
      c.el.classList.toggle('is-placed', c.slot >= 0);
      if (c.slot >= 0) {
        c.x = pg.slotPos[c.slot].x; c.y = pg.slotPos[c.slot].y;
      } else {
        // stack: the bottom sticker sits on the spot, the ones above step up and left. Every sticker keeps
        // its own place, so when the top one is taken the next one doesn't move at all.
        const d = last - c.i;
        c.x = pg.stackPos.x - d * 5 * pg.k; c.y = pg.stackPos.y - d * 6 * pg.k;
        c.el.style.zIndex = 50 - c.i;
      }
      applyCard(c);
    });
  }
  function nearestFreeSlot(c) {
    const cx = c.x + pg.ss / 2, cy = c.y + pg.ss / 2;
    let best = -1, bd = Infinity;
    const next = cards.filter((o) => o.stuck).length;   // only the open spot takes a sticker
    if (next >= pg.shown) return -1;
    pg.slotPos.forEach((p, j) => {
      if (j !== next || cards.some((o) => o.slot === j)) return;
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
  /* ---------- hold to stick: count to 2034 ---------- */
  const HOLD_STICK = 1200;                       // ms a sticker has to be held in place
  const YEARS = [1, 2, 1, 2, 1];                 // 2027 (launch) → 2034 over the five stickers
  const START_YEAR = 2027;
  const yearEl = $('.prep-year-n', prep), yearBox = $('.prep-year', prep);
  const lineFill = $('.prep-line i', prep);
  const prepEnd = $('.prep-end', prep);
  let year = START_YEAR;
  const rokText = (n) => (n === 1 ? '+1 rok' : n < 5 ? `+${n} roky` : `+${n} let`);
  function setYear(y, animate) {
    const old = year; year = y;
    lineFill.style.transform = `scaleX(${((y - START_YEAR) / 7).toFixed(3)})`;
    yearBox.classList.toggle('is-done', y >= 2034);
    if (!animate || reduceMotion || old === y) { yearEl.textContent = y; return; }
    // the number rolls up, digit by digit, only the digits that change
    const a = String(old), b = String(y);
    yearEl.innerHTML = Array.from(b).map((d, i) => (a[i] === d
      ? `<span class="yd">${d}</span>`
      : `<span class="yd is-roll" style="--k:${i}"><span aria-hidden="true">${a[i]}</span><span>${d}</span></span>`)).join('');
  }
  function warn() { /* no text: the sticker shaking and peeling back says enough */ }
  // the "+N roky" tag pops off the sticker and flies into the year panel at the bottom; the year changes when it lands
  function popYears(c, done) {
    const n = YEARS[c.i % YEARS.length];
    const r = c.el.getBoundingClientRect(), target = $('.prep-year', prep).getBoundingClientRect();
    if (reduceMotion || !target.width) { done(); return; }
    const tag = document.createElement('span');
    tag.className = 'prep-fly';
    tag.textContent = rokText(n);
    document.body.appendChild(tag);
    const x0 = r.left + r.width / 2, y0 = r.top + r.height * 0.35;
    const x1 = target.left + target.width / 2, y1 = target.top + target.height / 2;
    const at = (x, y, sc, rot) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${sc}) rotate(${rot}deg)`;
    const anim = tag.animate([
      { transform: at(x0, y0 + 20, 0.5, -8), opacity: 0 },
      { transform: at(x0, y0 - 30, 1.12, -4), opacity: 1, offset: 0.22 },
      { transform: at(x0, y0 - 46, 1, -4), opacity: 1, offset: 0.42, easing: 'cubic-bezier(.65, 0, .35, 1)' },
      { transform: at(x1, y1, 0.6, 0), opacity: 1, offset: 0.9 },
      { transform: at(x1, y1, 0.45, 0), opacity: 0 },
    ], { duration: 1500, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'forwards' });
    anim.onfinish = () => { tag.remove(); done(); };
  }
  function stuckCount() { return cards.filter((c) => c.stuck).length; }
  function onStuck(c) {
    c.stuck = true;
    pg.touched = true; wobble();
    c.justStuck = true; setTimeout(() => { c.justStuck = false; }, 500);   // the click that ends the hold doesn't open the tip
    c.el.classList.add('is-stuck');
    c.el.setAttribute('aria-label', `${String(c.i + 1).padStart(2, '0')} ${c.step.title}, přilepeno. Otevřít tip.`);
    const y = START_YEAR + cards.filter((o) => o.stuck).reduce((sum, o) => sum + YEARS[o.i % YEARS.length], 0);
    const all = stuckCount() === cards.length;
    popYears(c, () => {
      setYear(Math.min(2034, y), true);
      const meter = $('.prep-meter', prep);
      meter.classList.remove('is-bump'); void meter.offsetWidth; meter.classList.add('is-bump');
      // then the row makes room: everything stays centred, the next spot draws itself in
      setTimeout(() => {
        if (all) { showEnd(); return; }
        pg.shown = Math.min(slots.length, stuckCount() + 1);
        if (pg.desktop) layoutPrep();
        openSlots();
        wobble(); idleKick();
      }, reduceMotion ? 0 : 450);
    });
  }
  // before the first try, the first sticker sways gently on its own to show it can be picked up
  function wobble() {
    const first = !pg.touched ? (pg.desktop ? topCard() : cards.find((o) => !o.stuck)) : null;
    cards.forEach((o) => o.el.classList.toggle('is-wobble', o === first && !reduceMotion));
  }
  // at the end every sticker lifts its corner and lets go, one after another: they can be opened
  let peelWaveT = 0;
  function peelWave() {
    clearTimeout(peelWaveT);
    if (reduceMotion || !prep.classList.contains('is-ended')) return;
    if (prep.classList.contains('is-inview') && prepInfo.hidden) {
      cards.forEach((c, i) => {
        [0, 520].forEach((d) => {
          setTimeout(() => { if (!c.hold) { c.peel.target = 44; kick(c.peel); } }, i * 140 + d);
          setTimeout(() => { if (!c.hold) { c.peel.target = 0; kick(c.peel); } }, i * 140 + d + 260);
        });
      });
    }
    peelWaveT = setTimeout(peelWave, 6500);
  }
  // the year panel at the bottom grows into the ending: years out, the closing text in
  const meter = $('.prep-meter', prep);
  function morphMeter(change) {
    const a = meter.getBoundingClientRect();
    change();
    const b = meter.getBoundingClientRect();
    if (reduceMotion || !a.width || !b.width) return;
    meter.animate([
      { width: a.width + 'px', height: a.height + 'px' },
      { width: b.width + 'px', height: b.height + 'px' },
    ], { duration: 750, easing: 'cubic-bezier(.65, 0, .2, 1)' });
  }
  function showEnd() {
    setTimeout(peelWave, reduceMotion ? 0 : 1200);
    pg.shown = slots.length;
    if (pg.desktop) layoutPrep();
    prep.classList.add('is-ended');
    morphMeter(() => { prepEnd.hidden = false; meter.classList.add('is-end'); });
    relayoutStickers();
    raf2(() => prepEnd.classList.add('is-in'));
  }
  function resetPrep() {
    clearTimeout(peelWaveT);
    prepEnd.classList.remove('is-in'); prep.classList.remove('is-ended');
    morphMeter(() => { prepEnd.hidden = true; meter.classList.remove('is-end'); });
    cards.forEach((c) => {
      c.stuck = false; c.slot = -1;
      c.el.classList.remove('is-stuck');
      c.el.setAttribute('aria-label', `${String(c.i + 1).padStart(2, '0')} ${c.step.title}`);
      c.rot = (c.i % 2 ? 1 : -1) * (1 + c.i * 0.7);
    });
    setYear(START_YEAR, false);
    pg.shown = 1; pg.touched = false;
    slots.forEach((sl) => sl.classList.remove('is-open'));
    layoutPrep();
    wobble();
    setTimeout(openSlots, 300);
  }

  // a running hold: progress 0…1 drawn on the card (bar + the peel pressing flat)
  function startHold(c, onDone) {
    stopHold(c);
    const h = { t0: performance.now(), raf: 0, p: 0 };
    c.hold = h;
    c.el.classList.add('is-holding');
    const tick = (now) => {
      h.p = clamp((now - h.t0) / (reduceMotion ? 300 : HOLD_STICK), 0, 1);
      c.el.style.setProperty('--hp', h.p.toFixed(3));
      c.peel.target = 34 * (1 - easeSine(h.p)); kick(c.peel);
      if (c.holdMove) c.holdMove(h.p);
      if (h.p >= 1) { stopHold(c); onDone(); return; }
      h.raf = requestAnimationFrame(tick);
    };
    h.raf = requestAnimationFrame(tick);
  }
  function stopHold(c) {
    if (!c.hold) return 0;
    cancelAnimationFrame(c.hold.raf);
    const p = c.hold.p;
    c.hold = null;
    c.el.classList.remove('is-holding');
    c.el.style.setProperty('--hp', 0);
    c.peel.target = 0; kick(c.peel);
    return p;
  }
  function shakeCard(c) {
    c.el.classList.remove('is-shake'); void c.el.offsetWidth; c.el.classList.add('is-shake');
    setTimeout(() => c.el.classList.remove('is-shake'), 500);
  }

  cards.forEach((c) => {
    const el = c.el;
    let drag = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      if (!pg.touched) { pg.touched = true; wobble(); }
      if (!pg.desktop) {
        // phone / tablet: press and hold the sticker itself
        if (c.stuck) return;
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, touchHold: true };
        try { el.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
        startHold(c, () => { drag = null; onStuck(c); c.rot = (Math.random() - 0.5) * 5; c.el.style.setProperty('--rot', c.rot + 'deg'); });
        return;
      }
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: c.x, oy: c.y, moved: false, lx: e.clientX, vx: 0, j: -1 };
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.touchHold) {
        // moving the finger away (scrolling) cancels the hold quietly
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 14) { stopHold(c); drag = null; }
        return;
      }
      if (c !== topCard()) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        el.classList.add('is-dragging');
        el.style.zIndex = ++pg.z + 100;
        c.peel.target = 0; kick(c.peel);
      }
      if (!drag.moved) return;
      drag.vx = drag.vx * 0.7 + (e.clientX - drag.lx) * 0.3; drag.lx = e.clientX;
      drag.fx = drag.ox + dx; drag.fy = drag.oy + dy;
      const j = nearestFreeSlot({ x: drag.fx, y: drag.fy });
      slots.forEach((s, q) => s.classList.toggle('is-target', q === j));
      if (j !== drag.j) {
        drag.j = j;
        if (j >= 0) {
          const dd = drag;
          // while held over a free spot the sticker is pulled in and pressed flat
          c.holdMove = (p) => {
            const k = 0.25 + 0.75 * easeSine(p);
            c.x = lerp(dd.fx, pg.slotPos[j].x, k); c.y = lerp(dd.fy, pg.slotPos[j].y, k);
            c.rot = lerp(clamp(dd.vx * 0.9, -14, 14), 0, k);
            applyCard(c, { s: lerp(1.04, 1, p) });
            slots[j].style.setProperty('--hp', p.toFixed(3));
          };
          startHold(c, () => {
            c.holdMove = null;
            slots.forEach((s) => { s.classList.remove('is-target'); s.style.setProperty('--hp', 0); });
            el.classList.remove('is-dragging');
            try { el.releasePointerCapture(dd.id); } catch (_) { /* noop */ }
            drag = null;
            stick(c, j);
            onStuck(c);
          });
        } else {
          c.holdMove = null;
          stopHold(c);
          slots.forEach((s) => s.style.setProperty('--hp', 0));
        }
      }
      if (j < 0) {
        c.x = drag.fx; c.y = drag.fy;
        c.rot = clamp(drag.vx * 0.9, -14, 14);
        applyCard(c, { s: 1.04 });
      }
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (d.touchHold) {
        if (stopHold(c) > 0.08) { shakeCard(c); warn(); }
        return;
      }
      const moved = d.moved;
      el.classList.remove('is-dragging');
      slots.forEach((s) => { s.classList.remove('is-target'); s.style.setProperty('--hp', 0); });
      c.holdMove = null;
      const held = stopHold(c);
      if (moved) {
        // let go too early: the sticker peels off and goes back to the stack
        c.rot = (Math.random() - 0.5) * 4;
        placeCards();
        if (d.j >= 0 || held > 0) { setTimeout(() => shakeCard(c), 380); warn(); }
      } else if (c.stuck) {
        openInfo(c);
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', () => { if (!pg.desktop && c.stuck && !c.justStuck) openInfo(c); });
    el.addEventListener('contextmenu', (e) => { if (!pg.desktop) e.preventDefault(); });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (c.stuck) { openInfo(c); return; }
      // keyboard: no holding needed
      if (!pg.desktop) { onStuck(c); return; }
      if (c === topCard()) { const j = pg.slotPos.findIndex((_, q) => !cards.some((o) => o.slot === q)); if (j >= 0) { stick(c, j); onStuck(c); } }
    });
  });

  // the year panel and the first spot appear while the game is on screen
  new IntersectionObserver((es) => {
    const on = es[0].isIntersecting;
    prep.classList.toggle('is-inview', on);
    if (on) openSlots();
    idleKick();
  }, { rootMargin: '-35% 0px -35% 0px' }).observe(stage);

  // show, don't tell: after a few idle seconds the next sticker lifts its corner and leans toward its spot
  let idleT = 0, nudgeRaf = 0;
  function idleKick() {
    clearTimeout(idleT);
    return;   // switched off: once the game has started, nothing moves on its own (calm, no distraction)
    if (reduceMotion || !prep.classList.contains('is-inview') || prep.classList.contains('is-ended')) return;
    idleT = setTimeout(nudge, 3200);
  }
  function nudge() {
    const c = pg.desktop ? topCard() : cards.find((o) => !o.stuck);
    if (!pg.touched) { idleKick(); return; }
    if (!c || c.hold || c.el.classList.contains('is-dragging') || !prep.classList.contains('is-inview')) { idleKick(); return; }
    const x0 = c.x, y0 = c.y, r0 = c.rot;
    let dx = 0, dy = -14;
    if (pg.desktop) {
      const t = pg.slotPos[cards.filter((o) => o.stuck).length];
      if (t) { const vx = t.x - x0, vy = t.y - y0, d = Math.hypot(vx, vy) || 1; dx = vx / d * 46 * Math.max(pg.k, 0.6); dy = vy / d * 46 * Math.max(pg.k, 0.6); }
    }
    c.el.classList.add('is-nudge');
    c.peel.target = 34; kick(c.peel);
    const t0 = performance.now(), D = 1300;
    cancelAnimationFrame(nudgeRaf);
    const step = (now) => {
      const t = clamp((now - t0) / D, 0, 1);
      const k = Math.sin(t * Math.PI) * (t < 0.5 ? 1 : 1 - 0.15 * Math.sin((t - 0.5) * 6 * Math.PI));
      if (pg.desktop) { c.x = x0 + dx * k; c.y = y0 + dy * k; }
      c.rot = r0 + 4 * Math.sin(t * 2 * Math.PI) * (1 - t);
      applyCard(c, { s: 1 + 0.03 * k });
      if (t > 0.55) { c.peel.target = 0; kick(c.peel); }
      if (t < 1) nudgeRaf = requestAnimationFrame(step);
      else { c.x = x0; c.y = y0; c.rot = r0; applyCard(c); c.el.classList.remove('is-nudge'); idleKick(); }
    };
    nudgeRaf = requestAnimationFrame(step);
  }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => prep.addEventListener(ev, idleKick, { passive: true }));

  let infoCard = null;
  function openInfo(c) {
    infoCard = c;
    const s = c.step;
    prepInfo.innerHTML =
      `<div class="prep-info-backdrop" data-action="close-info"></div>` +
      `<div class="pinfo" role="dialog" aria-modal="true" aria-label="${s.title}" tabindex="-1" style="--c:${CARD_COLORS[c.i % CARD_COLORS.length]}">` +
      `<button class="text-btn pinfo-close" type="button" data-action="close-info">Zavřít</button>` +
      `<p class="pinfo-num">${String(c.i + 1).padStart(2, '0')}</p>` +
      `<p class="pinfo-title">${s.title}</p><p class="pinfo-text">${s.text}</p>` +
      (s.link ? `<button class="sticker sticker--c" type="button" data-action="magazine" data-label="Číst magazín"></button>` : '') +
      `</div>`;
    fixTypography(prepInfo);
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
  const fc = { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0, visible: false, raf: 0 };
  const FOOT_S = 150;          // cursor blob size (in wordmark units; the letters are 650 high)
  const FOOT_R = 650 * 0.8;    // how far from the cursor the letters react
  const FOOT_PUSH = 650 * 0.16; // how far they move away
  const footGoo = $('.footer-goo');
  const fm = { x: 0, y: 0, active: false };
  let letters = [];
  function layoutFooter() {
    footText.style.display = '';
    const bb = footText.getBBox();
    const fsz = 650;
    const padX = 30;
    const top = -0.86 * fsz, bottom = 0.24 * fsz;
    footSvg.setAttribute('viewBox', `${(bb.x - padX).toFixed(1)} ${top.toFixed(1)} ${(bb.width + 2 * padX).toFixed(1)} ${(bottom - top).toFixed(1)}`);
    // split the wordmark into letters (positions measured from the whole word, so kerning stays)
    letters.forEach((l) => l.el.remove());
    const chars = Array.from(footText.textContent);
    letters = chars.map((ch, i) => {
      const t = document.createElementNS(SVGNS, 'text');
      t.setAttribute('class', 'footer-text');
      const sp = footText.getStartPositionOfChar(i);
      const ex = footText.getExtentOfChar(i);
      t.setAttribute('x', sp.x.toFixed(1)); t.setAttribute('y', sp.y.toFixed(1));
      t.style.letterSpacing = '0';
      t.textContent = ch;
      footGoo.insertBefore(t, footCur);
      return { el: t, cx: ex.x + ex.width / 2, cy: ex.y + ex.height * 0.55, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
    });
    footText.style.display = 'none';
  }
  function footLoop() {
    fc.raf = 0;
    let moving = false;
    // letters move away from the cursor (springy, like the first version)
    letters.forEach((l) => {
      let tx = 0, ty = 0, tr = 0;
      if (fm.active) {
        const dx = l.cx - fm.x, dy = l.cy - fm.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < FOOT_R) {
          const f = Math.pow(1 - d / FOOT_R, 1.6) * FOOT_PUSH;
          tx = (dx / d) * f; ty = (dy / d) * f; tr = (dx / d) * f * 0.09;
        }
      }
      l.vx = (l.vx + (tx - l.x) * 0.09) * 0.8;
      l.vy = (l.vy + (ty - l.y) * 0.09) * 0.8;
      l.vr = (l.vr + (tr - l.r) * 0.09) * 0.8;
      l.x += l.vx; l.y += l.vy; l.r += l.vr;
      if (Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.vr) + Math.abs(l.x - tx) + Math.abs(l.y - ty) > 0.05) moving = true;
      l.el.setAttribute('transform', `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.r.toFixed(2)} ${l.cx.toFixed(1)} ${l.cy.toFixed(1)})`);
    });
    // the blob under the cursor
    if (fc.s < 0.5 && fc.ts > 0) { fc.x = fc.tx; fc.y = fc.ty; }
    fc.x += (fc.tx - fc.x) * 0.3; fc.y += (fc.ty - fc.y) * 0.3; fc.s += (fc.ts - fc.s) * 0.2;
    const s = fc.s < 1 ? 0 : fc.s;
    footCur.setAttribute('x', (fc.x - s / 2).toFixed(1)); footCur.setAttribute('y', (fc.y - s / 2).toFixed(1));
    footCur.setAttribute('width', s.toFixed(1)); footCur.setAttribute('height', s.toFixed(1));
    footCur.setAttribute('rx', (s * 0.3).toFixed(1));
    if (Math.abs(fc.tx - fc.x) > 0.3 || Math.abs(fc.ty - fc.y) > 0.3 || Math.abs(fc.ts - fc.s) > 0.3) moving = true;
    if (moving && fc.visible) fc.raf = requestAnimationFrame(footLoop);
  }
  function kickFoot() { if (!fc.raf) fc.raf = requestAnimationFrame(footLoop); }
  new IntersectionObserver((es) => { fc.visible = es[0].isIntersecting; if (fc.visible) kickFoot(); }).observe(footWord);
  const footer = $('.footer');
  footer.addEventListener('pointermove', (e) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const m = footSvg.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    fm.x = p.x; fm.y = p.y; fm.active = true;
    // blob only over the wordmark itself
    const r = footWord.getBoundingClientRect();
    const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    fc.tx = p.x; fc.ty = p.y; fc.ts = over ? FOOT_S : 0;
    kickFoot();
  });
  footer.addEventListener('pointerleave', () => { fm.active = false; fc.ts = 0; kickFoot(); });

  /* ================================================================== */
  /* NAV LOGO — same goo wordmark as the footer, at header size: a blob  */
  /*    follows the cursor over the logo and the letters lean away       */
  /* ================================================================== */
  const logo = $('.logo');
  const logoSvg = $('.logo-svg', logo);
  const logoText = $('.logo-text', logo);
  const logoCur = $('.logo-cursor', logo);
  const logoGoo = $('.logo-goo', logo);
  const LOGO_S = 340;            // blob size (wordmark units, letters are 650 high)
  const LOGO_R = 650 * 0.9;      // reach of the letter push
  const LOGO_PUSH = 650 * 0.14;
  const lg = { x: 0, y: 0, s: 0, tx: 0, ty: 0, ts: 0, mx: 0, my: 0, active: false, raf: 0, letters: [] };
  function layoutLogo() {
    logoText.style.display = '';
    const bb = logoText.getBBox();
    if (!bb.width) return;
    const fsz = 650, padX = 30, top = -0.86 * fsz, bottom = 0.24 * fsz;
    const vw = bb.width + 2 * padX, vh = bottom - top;
    logoSvg.setAttribute('viewBox', `${(bb.x - padX).toFixed(1)} ${top.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`);
    logoSvg.style.width = (vw / vh * 1.1).toFixed(4) + 'em';
    lg.letters.forEach((l) => l.el.remove());
    lg.letters = Array.from(logoText.textContent).map((ch, i) => {
      const t = document.createElementNS(SVGNS, 'text');
      t.setAttribute('class', 'logo-text');
      const sp = logoText.getStartPositionOfChar(i), ex = logoText.getExtentOfChar(i);
      t.setAttribute('x', sp.x.toFixed(1)); t.setAttribute('y', sp.y.toFixed(1));
      t.style.letterSpacing = '0';
      t.textContent = ch;
      logoGoo.insertBefore(t, logoCur);
      return { el: t, cx: ex.x + ex.width / 2, cy: ex.y + ex.height * 0.55, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
    });
    logoText.style.display = 'none';
  }
  function logoLoop() {
    lg.raf = 0;
    let moving = false;
    lg.letters.forEach((l) => {
      let tx = 0, ty = 0, tr = 0;
      if (lg.active) {
        const dx = l.cx - lg.mx, dy = l.cy - lg.my, d = Math.hypot(dx, dy) || 1;
        if (d < LOGO_R) {
          const f = Math.pow(1 - d / LOGO_R, 1.6) * LOGO_PUSH;
          tx = (dx / d) * f; ty = (dy / d) * f; tr = (dx / d) * f * 0.09;
        }
      }
      l.vx = (l.vx + (tx - l.x) * 0.09) * 0.8;
      l.vy = (l.vy + (ty - l.y) * 0.09) * 0.8;
      l.vr = (l.vr + (tr - l.r) * 0.09) * 0.8;
      l.x += l.vx; l.y += l.vy; l.r += l.vr;
      if (Math.abs(l.vx) + Math.abs(l.vy) + Math.abs(l.vr) + Math.abs(l.x - tx) + Math.abs(l.y - ty) > 0.05) moving = true;
      l.el.setAttribute('transform', `translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.r.toFixed(2)} ${l.cx.toFixed(1)} ${l.cy.toFixed(1)})`);
    });
    if (lg.s < 0.5 && lg.ts > 0) { lg.x = lg.tx; lg.y = lg.ty; }
    lg.x += (lg.tx - lg.x) * 0.3; lg.y += (lg.ty - lg.y) * 0.3; lg.s += (lg.ts - lg.s) * 0.2;
    const s = lg.s < 1 ? 0 : lg.s;
    logoCur.setAttribute('x', (lg.x - s / 2).toFixed(1)); logoCur.setAttribute('y', (lg.y - s / 2).toFixed(1));
    logoCur.setAttribute('width', s.toFixed(1)); logoCur.setAttribute('height', s.toFixed(1));
    logoCur.setAttribute('rx', (s * 0.3).toFixed(1));
    if (Math.abs(lg.tx - lg.x) > 0.3 || Math.abs(lg.ty - lg.y) > 0.3 || Math.abs(lg.ts - lg.s) > 0.3) moving = true;
    if (moving) lg.raf = requestAnimationFrame(logoLoop);
  }
  const kickLogo = () => { if (!lg.raf) lg.raf = requestAnimationFrame(logoLoop); };
  window.addEventListener('pointermove', (e) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const r = logo.getBoundingClientRect();
    const near = 28;
    const inReach = e.clientX > r.left - near && e.clientX < r.right + near && e.clientY > r.top - near && e.clientY < r.bottom + near;
    if (!inReach) { if (lg.active || lg.ts) { lg.active = false; lg.ts = 0; kickLogo(); } return; }
    const m = logoSvg.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    lg.mx = p.x; lg.my = p.y; lg.active = true;
    lg.tx = p.x; lg.ty = p.y; lg.ts = over ? LOGO_S : 0;
    kickLogo();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { lg.active = false; lg.ts = 0; kickLogo(); });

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
    layoutHeader();
    heroStage.layout();
    layoutFeat();
    lineEls.forEach(splitLines);
    layoutFilm();
    layoutNews();
    layoutPlan();
    layoutPrep();
    layoutFooter();
    layoutLogo();
    relayoutStickers();
    if (!follow.hidden) drawHighlights();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }
  // phones: the header slides away while you read down and comes back as soon as you scroll up,
  // so the logo and button never sit on top of the text
  const topbar = $('.topbar');
  const headerPhone = window.matchMedia('(max-width: 899.98px)');
  let hdrY = window.scrollY, hdrRaf = 0;
  function headerScroll() {
    hdrRaf = 0;
    const y = window.scrollY, dy = y - hdrY;
    if (!headerPhone.matches || y < 80 || !follow.hidden) topbar.classList.remove('is-away');
    else if (dy > 6) topbar.classList.add('is-away');
    else if (dy < -6) topbar.classList.remove('is-away');
    if (Math.abs(dy) > 6 || y < 80) hdrY = y;
  }
  window.addEventListener('scroll', () => { if (!hdrRaf) hdrRaf = requestAnimationFrame(headerScroll); }, { passive: true });

  function boot() {
    layoutAll(true);
    heroStage.show();
    fixTypography();
    initReveal();
    initFeatCopy();
    initStory();
    initPlanReveal();
    wobble();
    newsCycle(0, CONFIG.cubesHold);
    newsCycle(1, CONFIG.cubesHold + 500);
    root.classList.add('is-ready');
  }
  window.addEventListener('resize', debounce(() => layoutAll(false), 120));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { lineEls.forEach((it) => { it.w = 0; }); [heroStage].forEach((stg) => stg.sets.forEach((s) => { s.mode = ''; })); layoutAll(true); });
  } else {
    window.addEventListener('load', boot);
  }
})();
