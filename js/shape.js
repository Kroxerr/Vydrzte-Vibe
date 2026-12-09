/* ==========================================================================
   Shape engine
   1) regionPath(): "frame minus holes" → one SVG path with rounded convex AND
      concave corners. This is the Vydržte. key-visual logic: the photo fills
      a big rounded shape and the text sits in the cut-outs (holes).
   2) metaballPath(): smooth-union field of rounded squares → filled contour
      (marching squares) drawn into a Path2D. Used for the gooey CTA blobs.
   ========================================================================== */
(function (global) {
  'use strict';

  const EPS = 1e-6;

  function uniqSorted(arr) {
    arr.sort((a, b) => a - b);
    const out = [];
    for (const v of arr) if (!out.length || v - out[out.length - 1] > EPS) out.push(v);
    return out;
  }

  /**
   * @param frame {x,y,w,h}
   * @param holes [{x,y,w,h}]  rectangles cut out of the frame
   * @param R     corner radius (used for convex + concave corners)
   * @param union if true, the result is the UNION of the rects (inside frame) instead of frame minus rects
   * @returns SVG path "d"
   */
  function regionPath(frame, holes, R, union) {
    const fx0 = frame.x, fy0 = frame.y, fx1 = frame.x + frame.w, fy1 = frame.y + frame.h;
    if (frame.w <= 1 || frame.h <= 1) return '';

    const hs = [];
    for (const h of holes) {
      if (!h) continue;
      const x0 = Math.max(fx0, h.x), y0 = Math.max(fy0, h.y);
      const x1 = Math.min(fx1, h.x + h.w), y1 = Math.min(fy1, h.y + h.h);
      if (x1 - x0 > 0.25 && y1 - y0 > 0.25) hs.push([x0, y0, x1, y1]);
    }

    let xs = [fx0, fx1], ys = [fy0, fy1];
    for (const h of hs) { xs.push(h[0], h[2]); ys.push(h[1], h[3]); }
    xs = uniqSorted(xs); ys = uniqSorted(ys);
    const nx = xs.length - 1, ny = ys.length - 1;

    const filled = new Uint8Array(nx * ny);
    for (let j = 0; j < ny; j++) {
      const cy = (ys[j] + ys[j + 1]) / 2;
      for (let i = 0; i < nx; i++) {
        const cx = (xs[i] + xs[i + 1]) / 2;
        let inHole = false;
        for (const h of hs) {
          if (cx > h[0] && cx < h[2] && cy > h[1] && cy < h[3]) { inHole = true; break; }
        }
        filled[j * nx + i] = (inHole ? 1 : 0) ^ (union ? 0 : 1);
      }
    }
    if (union) {
      // fill enclosed gaps so compositions never get "islands" of background inside them
      const seen = new Uint8Array(nx * ny);
      const stack = [];
      for (let i = 0; i < nx; i++) { stack.push(i, 0, i, ny - 1); }
      for (let j = 0; j < ny; j++) { stack.push(0, j, nx - 1, j); }
      while (stack.length) {
        const j = stack.pop(), i = stack.pop();
        if (i < 0 || j < 0 || i >= nx || j >= ny) continue;
        const k = j * nx + i;
        if (seen[k] || filled[k]) continue;
        seen[k] = 1;
        stack.push(i + 1, j, i - 1, j, i, j + 1, i, j - 1);
      }
      for (let k = 0; k < nx * ny; k++) if (!filled[k] && !seen[k]) filled[k] = 1;
    }
    const F = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && filled[j * nx + i] === 1;

    // Directed boundary edges, clockwise (filled region on the right, y-down)
    const W = nx + 1;
    const key = (i, j) => j * W + i;
    const out = new Map(); // vertexKey -> [{i0,j0,i1,j1,used}]
    const all = [];
    function add(i0, j0, i1, j1) {
      const e = { i0, j0, i1, j1, used: false };
      const k = key(i0, j0);
      if (!out.has(k)) out.set(k, []);
      out.get(k).push(e);
      all.push(e);
    }
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        if (!F(i, j)) continue;
        if (!F(i, j - 1)) add(i, j, i + 1, j);
        if (!F(i + 1, j)) add(i + 1, j, i + 1, j + 1);
        if (!F(i, j + 1)) add(i + 1, j + 1, i, j + 1);
        if (!F(i - 1, j)) add(i, j + 1, i, j);
      }
    }

    const sgn = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
    let d = '';
    for (const start of all) {
      if (start.used) continue;
      const loop = [];
      let e = start;
      let guard = 0;
      while (e && !e.used && guard++ < 100000) {
        e.used = true;
        loop.push([e.i0, e.j0]);
        const cands = (out.get(key(e.i1, e.j1)) || []).filter((c) => !c.used);
        if (!cands.length) break;
        if (cands.length === 1) { e = cands[0]; continue; }
        // prefer the right turn → diagonal-touching cells stay separate
        const dx = sgn(e.i1 - e.i0), dy = sgn(e.j1 - e.j0);
        const rx = -dy, ry = dx;
        e = cands.find((c) => sgn(c.i1 - c.i0) === rx && sgn(c.j1 - c.j0) === ry) ||
            cands.find((c) => sgn(c.i1 - c.i0) === dx && sgn(c.j1 - c.j0) === dy) ||
            cands[0];
      }
      // to coordinates + drop collinear points
      let pts = loop.map(([i, j]) => [xs[i], ys[j]]);
      pts = simplify(pts);
      if (pts.length >= 3) d += rounded(pts, R);
    }
    return d;
  }

  function simplify(pts) {
    const n = pts.length;
    if (n < 3) return pts;
    const res = [];
    for (let k = 0; k < n; k++) {
      const a = pts[(k - 1 + n) % n], p = pts[k], b = pts[(k + 1) % n];
      const c = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
      if (Math.abs(c) > EPS) res.push(p);
    }
    return res;
  }

  const f = (v) => Math.round(v * 100) / 100;

  function rounded(pts, R) {
    const n = pts.length;
    let d = '';
    for (let k = 0; k < n; k++) {
      const A = pts[(k - 1 + n) % n], P = pts[k], B = pts[(k + 1) % n];
      const inLen = Math.hypot(P[0] - A[0], P[1] - A[1]);
      const outLen = Math.hypot(B[0] - P[0], B[1] - P[1]);
      const r = Math.max(0, Math.min(R, inLen / 2, outLen / 2));
      const ix = (P[0] - A[0]) / (inLen || 1), iy = (P[1] - A[1]) / (inLen || 1);
      const ox = (B[0] - P[0]) / (outLen || 1), oy = (B[1] - P[1]) / (outLen || 1);
      const p1x = P[0] - ix * r, p1y = P[1] - iy * r;
      const p2x = P[0] + ox * r, p2y = P[1] + oy * r;
      const cross = ix * oy - iy * ox;
      d += (k === 0 ? 'M' : 'L') + f(p1x) + ' ' + f(p1y);
      if (r > 0.05) d += 'A' + f(r) + ' ' + f(r) + ' 0 0 ' + (cross > 0 ? 1 : 0) + ' ' + f(p2x) + ' ' + f(p2y);
    }
    return d + 'Z';
  }

  /* ---------------------------------------------------------------------- */
  /* Metaballs: rounded squares merged with an exponential smooth-min field  */
  /* ---------------------------------------------------------------------- */

  function sdRoundBox(px, py, b) {
    // b: {x,y (center), s (half size), r (corner radius), a (angle)}
    let dx = px - b.x, dy = py - b.y;
    if (b.a) {
      const c = Math.cos(b.a), s = Math.sin(b.a);
      const tx = c * dx + s * dy;
      dy = -s * dx + c * dy; dx = tx;
    }
    const hx = (b.hx || b.s) - b.r, hy = (b.hy || b.s) - b.r;
    const qx = Math.abs(dx) - hx, qy = Math.abs(dy) - hy;
    const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - b.r;
  }

  /**
   * Builds a Path2D of the field's inside region over a rectangular area.
   * @param area  {x,y,w,h}
   * @param blobs array of boxes for sdRoundBox
   * @param k     smoothness in px (goo amount)
   * @param cell  grid size in px
   */
  function metaballPath(area, blobs, k, cell, path) {
    path = path || new Path2D();
    const cols = Math.ceil(area.w / cell), rows = Math.ceil(area.h / cell);
    const W = cols + 1;
    const vals = metaballPath._buf && metaballPath._buf.length >= W * (rows + 1)
      ? metaballPath._buf : (metaballPath._buf = new Float32Array(W * (rows + 1) * 2));
    const inv = 1 / k;
    for (let j = 0; j <= rows; j++) {
      const py = area.y + j * cell;
      for (let i = 0; i <= cols; i++) {
        const px = area.x + i * cell;
        let s = 0;
        for (let b = 0; b < blobs.length; b++) {
          const dd = sdRoundBox(px, py, blobs[b]);
          if (dd < k * 8) s += Math.exp(-dd * inv);
        }
        vals[j * W + i] = s > 0 ? -k * Math.log(s) : 1e3;
      }
    }

    const X = (i) => area.x + i * cell, Y = (j) => area.y + j * cell;
    const lerp = (a, b) => a / (a - b);

    for (let j = 0; j < rows; j++) {
      let runStart = -1;
      for (let i = 0; i <= cols; i++) {
        let full = false, v0, v1, v2, v3;
        if (i < cols) {
          v0 = vals[j * W + i]; v1 = vals[j * W + i + 1];
          v2 = vals[(j + 1) * W + i + 1]; v3 = vals[(j + 1) * W + i];
          full = v0 < 0 && v1 < 0 && v2 < 0 && v3 < 0;
        }
        if (full) { if (runStart < 0) runStart = i; continue; }
        if (runStart >= 0) {
          path.rect(X(runStart), Y(j), X(i) - X(runStart), cell);
          runStart = -1;
        }
        if (i >= cols) break;
        if (v0 >= 0 && v1 >= 0 && v2 >= 0 && v3 >= 0) continue;
        // partial cell: walk TL → TR → BR → BL (clockwise)
        const cx = [X(i), X(i + 1), X(i + 1), X(i)];
        const cy = [Y(j), Y(j), Y(j + 1), Y(j + 1)];
        const v = [v0, v1, v2, v3];
        let first = true;
        for (let c = 0; c < 4; c++) {
          const n = (c + 1) % 4;
          if (v[c] < 0) {
            if (first) { path.moveTo(cx[c], cy[c]); first = false; } else path.lineTo(cx[c], cy[c]);
          }
          if ((v[c] < 0) !== (v[n] < 0)) {
            const t = lerp(v[c], v[n]);
            const x = cx[c] + (cx[n] - cx[c]) * t, y = cy[c] + (cy[n] - cy[c]) * t;
            if (first) { path.moveTo(x, y); first = false; } else path.lineTo(x, y);
          }
        }
        path.closePath();
      }
    }
    return path;
  }

  global.Shape = { regionPath, metaballPath };
})(window);
