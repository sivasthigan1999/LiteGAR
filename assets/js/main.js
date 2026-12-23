/* LiteGAR project page: interactions and charts. No dependencies.
   All numbers below are transcribed from the paper's Tables 1-4. */
(() => {
  'use strict';

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = (v) => v.toFixed(2);

  const SVGNS = 'http://www.w3.org/2000/svg';
  function svg(name, attrs, parent) {
    const n = document.createElementNS(SVGNS, name);
    if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function svgText(parent, str, attrs) {
    const n = svg('text', attrs, parent);
    n.textContent = str;
    return n;
  }
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      for (const k in props) {
        if (k === 'class') n.className = props[k];
        else if (k === 'text') n.textContent = props[k];
        else if (k === 'style') n.style.cssText = props[k];
        else n.setAttribute(k, props[k]);
      }
    }
    for (const kid of kids) if (kid != null) n.append(kid);
    return n;
  }
  const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  /* ------------------------------------------------------------------ */
  /* Data                                                                */
  /* ------------------------------------------------------------------ */

  const DEPTHS = [1, 2, 3, 4, 6, 8];
  const DATASETS = { vb: { name: 'Volleyball', metric: 'MCA' }, ca: { name: 'Collective Activity', metric: 'MPCA' } };
  const BACKBONES = { r18: 'ResNet-18', inc: 'Inception-v3' };

  // Table 1. Accuracy at relational depth L = 1, 2, 3, 4, 6, 8.
  const T1 = {
    r18: {
      base: { vb: 86.76, ca: 87.98 },
      S:   { vb: [89.45, 90.35, 90.28, 89.60, 91.47, 91.77], ca: [90.67, 91.48, 91.53, 90.71, 92.66, 92.91] },
      T:   { vb: [85.79, 86.84, 87.73, 86.91, 88.26, 87.36], ca: [86.94, 88.16, 88.89, 88.26, 89.48, 88.57] },
      C:   { vb: [90.28, 90.65, 89.30, 90.20, 91.32, 91.25], ca: [91.36, 91.91, 90.44, 91.49, 92.45, 92.54] },
      ST:  { vb: [89.08, 90.05, 91.10, 91.10, 91.25, 91.55], ca: [90.22, 91.31, 92.26, 92.47, 92.39, 92.73] },
      SC:  { vb: [89.83, 89.98, 90.95, 90.73, 90.65, 91.10], ca: [90.95, 91.17, 92.31, 91.81, 91.96, 92.34] },
      TC:  { vb: [89.45, 90.05, 90.28, 90.88, 92.07, 91.02], ca: [90.61, 91.28, 91.37, 92.20, 93.31, 92.18] },
      uni: { vb: [89.98, 90.28, 88.56, 89.08, 90.20, 94.23], ca: [91.12, 91.45, 89.81, 90.24, 92.93, 96.06] },
      sta: { vb: [89.53, 89.75, 89.01, 94.31, 94.28, 94.38], ca: [90.69, 91.04, 90.17, 95.74, 96.17, 96.19] },
      a1:  { vb: [94.26, 94.30, 94.03, 94.50, 93.40, 94.16], ca: [96.32, 96.58, 95.98, 96.20, 95.58, 95.92] },
      a2:  { vb: [94.18, 93.75, 93.95, 93.83, 94.03, 93.32], ca: [96.02, 95.62, 95.77, 95.61, 96.01, 95.51] },
      a3:  { vb: [93.63, 93.80, 94.13, 94.40, 93.80, 93.79], ca: [95.71, 95.84, 96.12, 96.03, 95.73, 95.79] },
      a4:  { vb: [94.13, 94.35, 93.63, 94.17, 93.88, 93.70], ca: [95.86, 96.15, 95.55, 95.88, 95.86, 95.66] }
    },
    inc: {
      base: { vb: 87.43, ca: 88.62 },
      S:   { vb: [89.38, 92.45, 91.62, 92.52, 92.97, 91.77], ca: [90.64, 93.58, 92.91, 93.74, 94.12, 92.96] },
      T:   { vb: [87.66, 89.60, 87.73, 86.91, 87.06, 88.33], ca: [88.79, 90.94, 88.92, 88.03, 88.31, 89.48] },
      C:   { vb: [91.55, 90.13, 92.15, 91.32, 92.89, 91.17], ca: [92.72, 91.28, 93.34, 92.57, 94.02, 92.41] },
      ST:  { vb: [90.73, 89.98, 92.67, 92.22, 90.80, 93.12], ca: [91.92, 91.15, 93.82, 93.49, 92.06, 94.30] },
      SC:  { vb: [90.43, 91.40, 90.28, 91.70, 91.40, 92.60], ca: [91.57, 92.66, 91.45, 92.83, 92.71, 93.84] },
      TC:  { vb: [90.20, 90.80, 90.73, 91.25, 91.32, 92.00], ca: [91.41, 92.06, 91.84, 92.42, 92.55, 93.13] },
      uni: { vb: [90.58, 90.50, 91.85, 91.47, 92.02, 95.05], ca: [91.74, 91.69, 93.08, 92.64, 93.21, 97.22] },
      sta: { vb: [90.32, 90.58, 90.55, 93.55, 94.92, 95.13], ca: [91.55, 91.76, 91.70, 96.98, 97.35, 97.39] },
      a1:  { vb: [95.35, 94.28, 94.25, 94.55, 93.70, 94.34], ca: [97.58, 97.15, 96.95, 97.24, 96.81, 97.04] },
      a2:  { vb: [95.65, 94.12, 94.17, 94.62, 94.17, 94.15], ca: [97.38, 96.63, 96.74, 97.40, 97.18, 96.88] },
      a3:  { vb: [95.43, 94.40, 94.83, 94.40, 94.92, 94.10], ca: [97.21, 97.32, 97.36, 96.69, 97.35, 96.75] },
      a4:  { vb: [94.75, 94.25, 94.40, 94.43, 93.86, 94.15], ca: [96.71, 96.89, 97.18, 96.83, 96.93, 96.88] }
    }
  };

  const T1_ROWS = [
    { section: 'Incomplete relational structure' },
    { key: 'S', name: 'S' }, { key: 'T', name: 'T' }, { key: 'C', name: 'C' },
    { key: 'ST', name: 'S + T' }, { key: 'SC', name: 'S + C' }, { key: 'TC', name: 'T + C' },
    { section: 'Complete S/T/C, fixed mixture' },
    { key: 'uni', name: 'Uniform fusion' }, { key: 'sta', name: 'Static fusion' },
    { section: 'Complete S/T/C, input-adaptive mixture' },
    { key: 'a1', name: 'Adaptive-1', litegar: true }, { key: 'a2', name: 'Adaptive-2' },
    { key: 'a3', name: 'Adaptive-3' }, { key: 'a4', name: 'Adaptive-4' }
  ];

  // Fusion policies as chart series (order = legend and tooltip order).
  const POLICIES = [
    { key: 'a1', name: 'Input-adaptive', short: 'Adaptive-1', color: '--ours', shape: 'circle', emphasis: true },
    { key: 'sta', name: 'Static', short: 'Static', color: '--static', shape: 'diamond' },
    { key: 'uni', name: 'Uniform', short: 'Uniform', color: '--uniform', shape: 'square' }
  ];

  // Table 2. Volleyball, L = 8 with U unique blocks; "single" is the L = 1 model.
  const UNIQUE = [1, 2, 4, 8];
  const T2 = {
    r18: { single: { uni: 89.98, sta: 89.53, a1: 94.26, a2: 94.18 },
           uni: [89.98, 90.02, 89.38, 94.23], sta: [90.50, 89.98, 93.89, 94.38],
           a1: [94.15, 93.43, 92.88, 94.16], a2: [93.43, 93.47, 93.65, 93.32] },
    inc: { single: { uni: 90.58, sta: 90.32, a1: 95.35, a2: 95.65 },
           uni: [89.77, 90.24, 90.16, 95.05], sta: [90.51, 90.16, 93.94, 95.13],
           a1: [94.79, 93.81, 93.34, 94.34], a2: [93.51, 93.95, 93.70, 94.15] }
  };
  const T2_PATTERNS = ['B1 × 8', '(B1, B2) × 4', '(B1 … B4) × 2', 'B1 … B8'];

  // Table 3. Parameter-matched L = 1 controls, Volleyball, ResNet-18.
  const T3 = [
    { fusion: 'Uniform', cfg: 'Wide-8 default', params: '24.125', mca: 89.98, color: '--uniform' },
    { fusion: 'Uniform', cfg: 'Wide-8 (dₖ)', params: '24.125', mca: 89.65, color: '--uniform' },
    { fusion: 'Uniform', cfg: 'Wide-8 FFN', params: '24.125', mca: 89.43, color: '--uniform' },
    { fusion: 'Uniform', cfg: 'Wide-8 attention', params: '24.128', mca: 89.95, color: '--uniform' },
    { fusion: 'Static', cfg: 'Wide-8 default', params: '24.125', mca: 89.53, color: '--static' },
    { fusion: 'Static', cfg: 'Wide-8 (dₖ)', params: '24.125', mca: 89.80, color: '--static' },
    { fusion: 'Static', cfg: 'Wide-8 FFN', params: '24.125', mca: 89.35, color: '--static' },
    { fusion: 'Static', cfg: 'Wide-8 attention', params: '24.128', mca: 89.80, color: '--static' },
    { fusion: 'Adaptive-1', cfg: 'Original L = 1', params: '13.38', mca: 94.26, color: '--ours', ours: true }
  ];

  // Table 4. RGB-only comparison. null = not reported.
  const T4 = [
    { m: 'PCTDM', bb: 'ResNet-18', mca: '90.3', merged: '94.3', params: '50.58', gflops: '679.0', cbb: 'AlexNet', mpca: '92.2', label: 'left' },
    { m: 'StagNet', bb: 'VGG-16', mca: '89.3', merged: null, params: null, gflops: null, cbb: 'VGG-16', mpca: '89.1' },
    { m: 'ARG', bb: 'ResNet-18', mca: '91.1', merged: '95.1', params: '49.5', gflops: '307', cbb: 'ResNet-18', mpca: '92.3', label: 'top' },
    { m: 'CRM', bb: 'I3D', mca: '92.1', merged: null, params: null, gflops: null, cbb: 'I3D', mpca: '94.2' },
    { m: 'HiGCIN', bb: 'ResNet-18', mca: '91.4', merged: null, params: '12.23', gflops: '856.3', cbb: 'ResNet-18', mpca: '93.0', label: 'top' },
    { m: 'AT', bb: 'ResNet-18', mca: '90.0', merged: '94.0', params: null, gflops: null, cbb: null, mpca: null },
    { m: 'SACRF', bb: 'ResNet-18', mca: '90.7', merged: '92.7', params: '53.7', gflops: '339', cbb: null, mpca: null, label: 'right' },
    { m: 'DIN', bb: 'ResNet-18', mca: '93.1', merged: '95.6', params: '25.84', gflops: '673.0', cbb: 'ResNet-18', mpca: '95.3', label: 'right' },
    { m: 'TCE+STBiP', bb: 'VGG-16', mca: '94.1', merged: null, params: null, gflops: null, cbb: 'Inception-v3', mpca: '95.1' },
    { m: 'GroupFormer', bb: 'Inception-v3', mca: '94.1', merged: null, params: '133.06', gflops: '851.5', cbb: null, mpca: null, label: 'bottom' },
    { m: 'Dual-AI', bb: 'Inception-v3', mca: '94.4', merged: null, params: '40.31', gflops: '970.30', cbb: 'Inception-v3', mpca: '96.5', label: 'right' },
    { m: 'LiGAR', bb: 'ResNet-18', mca: '93.1', merged: '95.1', params: null, gflops: null, cbb: null, mpca: null },
    { m: 'LiteGAR', bb: 'ResNet-18', mca: '94.26', merged: '95.8', params: '13.38', gflops: '17.6', cbb: 'ResNet-18', mpca: '96.32', ours: true, label: 'top-start' },
    { m: 'LiteGAR', bb: 'Inception-v3', mca: '95.35', merged: '96.78', params: '24.29', gflops: '267', cbb: 'Inception-v3', mpca: '97.58', ours: true, label: 'right' }
  ];

  /* ------------------------------------------------------------------ */
  /* Tooltip (one shared element)                                        */
  /* ------------------------------------------------------------------ */

  const Tip = (() => {
    const node = $('#tip');
    function show(build, x, y) {
      node.replaceChildren();
      build(node);
      node.hidden = false;
      const r = node.getBoundingClientRect();
      let left = x + 16;
      if (left + r.width > window.innerWidth - 8) left = x - r.width - 16;
      left = Math.max(8, left);
      const top = clamp(y - r.height / 2, 8, window.innerHeight - r.height - 8);
      node.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    }
    function hide() { node.hidden = true; }
    window.addEventListener('scroll', hide, { passive: true });
    function row(color, value, label, dashed) {
      const key = el('i', { class: 'tip__key' });
      key.style.color = color;
      if (dashed) key.style.borderTopStyle = 'dashed';
      return el('div', { class: 'tip__row' }, key, el('span', { class: 'tip__val', text: value }), el('span', { class: 'tip__lab', text: label }));
    }
    function plainRow(value, label) {
      return el('div', { class: 'tip__row tip__row--plain' }, el('span', { class: 'tip__val', text: value }), el('span', { class: 'tip__lab', text: label }));
    }
    return { show, hide, row, plainRow };
  })();

  /* ------------------------------------------------------------------ */
  /* Line chart                                                          */
  /* ------------------------------------------------------------------ */

  class LineChart {
    constructor(root, opts) {
      this.root = root;
      this.opts = Object.assign({ xScale: 'linear', directLabel: true }, opts);
      this.svg = svg('svg', { class: 'chart-svg', tabindex: '0', role: 'img' }, root);
      this.data = null; this.cur = null; this.target = null; this.active = -1; this.raf = 0;

      this.svg.addEventListener('pointermove', (e) => this.onPointer(e));
      this.svg.addEventListener('pointerdown', (e) => this.onPointer(e));
      this.svg.addEventListener('pointerleave', () => this.setActive(-1));
      this.svg.addEventListener('focus', () => { if (this.active < 0 && this.svg.matches(':focus-visible')) this.setActive(0); });
      this.svg.addEventListener('blur', () => this.setActive(-1));
      this.svg.addEventListener('keydown', (e) => {
        if (!this.data) return;
        const n = this.data.xs.length;
        if (e.key === 'ArrowRight') { this.setActive(clamp(this.active + 1, 0, n - 1)); e.preventDefault(); }
        else if (e.key === 'ArrowLeft') { this.setActive(clamp(this.active - 1, 0, n - 1)); e.preventDefault(); }
        else if (e.key === 'Escape') this.setActive(-1);
      });
      if ('ResizeObserver' in window) new ResizeObserver(() => this.draw()).observe(root);
      else window.addEventListener('resize', () => this.draw());
    }

    setData(data, animate = true) {
      const all = data.series.flatMap((s) => s.values).concat(data.ref ? [data.ref.value] : []);
      const target = {
        lo: Math.floor(Math.min(...all) - 0.25),
        hi: Math.ceil(Math.max(...all) + 0.25),
        values: data.series.map((s) => s.values.slice()),
        ref: data.ref ? data.ref.value : null
      };
      const prev = this.cur;
      this.data = data; this.target = target;
      this.svg.setAttribute('aria-label', data.label || '');
      this.setActive(-1);
      cancelAnimationFrame(this.raf);
      const comparable = prev && prev.values.length === target.values.length && prev.values[0].length === target.values[0].length;
      if (!animate || REDUCED || !comparable) { this.cur = target; this.draw(); return; }
      const t0 = performance.now(), dur = 520;
      const mix = (a, b, k) => a + (b - a) * k;
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        this.cur = {
          lo: mix(prev.lo, target.lo, k), hi: mix(prev.hi, target.hi, k),
          values: target.values.map((arr, i) => arr.map((v, j) => mix(prev.values[i][j], v, k))),
          ref: target.ref == null ? null : mix(prev.ref == null ? target.ref : prev.ref, target.ref, k)
        };
        this.draw();
        if (t < 1) this.raf = requestAnimationFrame(tick); else this.cur = target;
      };
      this.raf = requestAnimationFrame(tick);
    }

    layout() {
      const W = Math.max(280, Math.round(this.root.clientWidth));
      const H = Math.round(clamp(W * 0.56, 270, 400));
      const wide = W >= 520;
      const m = { l: 40, r: this.data.ref && wide ? 92 : 16, t: 36, b: 48 };
      return { W, H, m, wide, pw: W - m.l - m.r, ph: H - m.t - m.b };
    }
    x(i, L) {
      const xs = this.data.xs, n = xs.length, pad = 18;
      const f = this.opts.xScale === 'point' ? i / (n - 1) : (xs[i] - xs[0]) / (xs[n - 1] - xs[0]);
      return L.m.l + pad + f * (L.pw - pad * 2);
    }
    y(v, L) { return L.m.t + (1 - (v - this.cur.lo) / (this.cur.hi - this.cur.lo)) * L.ph; }

    marker(parent, shape, x, y, color, big) {
      if (shape === 'square') {
        const s = big ? 11 : 9;
        return svg('rect', { class: 'mark', x: x - s / 2, y: y - s / 2, width: s, height: s, rx: 1.5, fill: color }, parent);
      }
      if (shape === 'diamond') {
        const s = big ? 7.5 : 6;
        return svg('path', { class: 'mark', d: `M${x} ${y - s}L${x + s} ${y}L${x} ${y + s}L${x - s} ${y}Z`, fill: color }, parent);
      }
      return svg('circle', { class: 'mark', cx: x, cy: y, r: big ? 7 : 5.5, fill: color }, parent);
    }

    draw() {
      if (!this.data || !this.cur || !this.root.clientWidth) return;
      const d = this.data, cur = this.cur, L = this.layout(), { W, H, m, pw, ph } = L;
      this.L = L;
      const s = this.svg;
      s.replaceChildren();
      s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      s.setAttribute('height', H);

      // y grid + ticks
      const step = this.target.hi - this.target.lo > 7 ? 2 : 1;
      for (let v = Math.ceil(cur.lo / step - 1e-9) * step; v <= cur.hi + 1e-9; v += step) {
        const y = Math.round(this.y(v, L)) + 0.5;
        svg('line', { class: 'grid', x1: m.l, x2: m.l + pw, y1: y, y2: y }, s);
        svgText(s, String(v), { x: m.l - 10, y: y + 4, 'text-anchor': 'end' });
      }
      svgText(s, d.yLabel, { class: 'axis-title', x: 0, y: 12 });

      // x axis
      const y0 = Math.round(m.t + ph) + 0.5;
      svg('line', { class: 'axis', x1: m.l, x2: m.l + pw, y1: y0, y2: y0 }, s);
      d.xs.forEach((xv, i) => {
        const x = this.x(i, L);
        svg('line', { class: 'axis', x1: x, x2: x, y1: y0, y2: y0 + 5 }, s);
        svgText(s, String(xv), { x, y: y0 + 21, 'text-anchor': 'middle' });
      });
      svgText(s, d.xLabel, { class: 'axis-title', x: m.l + pw / 2, y: H - 4, 'text-anchor': 'middle' });

      // crosshair
      if (this.active >= 0) {
        const cx = Math.round(this.x(this.active, L)) + 0.5;
        svg('line', { class: 'cross', x1: cx, x2: cx, y1: m.t - 6, y2: y0 }, s);
      }

      // reference line
      if (cur.ref != null) {
        const ry = this.y(cur.ref, L);
        svg('line', { class: 'ref', x1: m.l, x2: m.l + pw, y1: ry, y2: ry }, s);
        if (L.wide) {
          const lines = d.ref.lines;
          const top = ry - ((lines.length - 1) * 14) / 2 + 4;
          lines.forEach((ln, i) => svgText(s, ln, { class: i === lines.length - 1 && d.ref.valueLast ? 'ref-value' : 'ref-label', x: m.l + pw + 10, y: top + i * 14 }));
        }
      }

      // series: draw context first, emphasis last
      const order = d.series.map((_, i) => i).reverse();
      for (const i of order) {
        const sr = d.series[i];
        const pts = cur.values[i].map((v, j) => `${this.x(j, L).toFixed(1)} ${this.y(v, L).toFixed(1)}`);
        svg('path', { class: 'line', d: 'M' + pts.join('L'), stroke: sr.color, 'stroke-width': sr.emphasis ? 3 : 2 }, s);
      }
      for (const i of order) {
        const sr = d.series[i];
        cur.values[i].forEach((v, j) => {
          const x = this.x(j, L), y = this.y(v, L);
          if (sr.emphasis && j === 0 && this.opts.directLabel) svg('circle', { class: 'halo', cx: x, cy: y, r: 15 }, s);
          this.marker(s, sr.shape, x, y, sr.color, j === this.active || (sr.emphasis && j === 0 && this.opts.directLabel));
        });
      }

      // direct label on the headline point
      if (this.opts.directLabel) {
        const i = d.series.findIndex((sr) => sr.emphasis);
        if (i >= 0) {
          const x = this.x(0, L), y = this.y(cur.values[i][0], L);
          svgText(s, fmt(this.target.values[i][0]), { class: 'direct', x: x - 9, y: y - 19 });
        }
      }
    }

    onPointer(e) {
      if (!this.L) return;
      const rect = this.svg.getBoundingClientRect();
      const px = e.clientX - rect.left;
      let best = 0, bd = Infinity;
      this.data.xs.forEach((_, i) => { const dd = Math.abs(this.x(i, this.L) - px); if (dd < bd) { bd = dd; best = i; } });
      this.setActive(best);
    }

    setActive(i) {
      if (i === this.active) return;
      this.active = i;
      this.draw();
      if (i < 0 || !this.L) { Tip.hide(); return; }
      const d = this.data, rect = this.svg.getBoundingClientRect();
      Tip.show((node) => {
        node.append(el('div', { class: 'tip__title', text: d.tipTitle(d.xs[i]) }));
        d.series.forEach((sr, k) => node.append(Tip.row(sr.color, fmt(this.target.values[k][i]), sr.name)));
        if (d.ref) node.append(Tip.row('#b3bcdb', fmt(d.ref.value), d.ref.tip, true));
      }, rect.left + this.x(i, this.L), rect.top + this.L.m.t + 56);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Bubble chart (accuracy vs parameters, area = GFLOPs)                */
  /* ------------------------------------------------------------------ */

  class BubbleChart {
    constructor(root, items) {
      this.root = root;
      this.items = items;
      this.svg = svg('svg', { class: 'chart-svg', role: 'group' }, root);
      this.svg.setAttribute('aria-label', 'Bubble chart of Volleyball MCA against total parameters for RGB-based methods. Bubble area is proportional to GFLOPs.');
      this.active = -1;
      this.svg.addEventListener('pointermove', (e) => this.onPointer(e));
      this.svg.addEventListener('pointerdown', (e) => this.onPointer(e));
      this.svg.addEventListener('pointerleave', () => this.setActive(-1));
      if ('ResizeObserver' in window) new ResizeObserver(() => this.draw()).observe(root);
      else window.addEventListener('resize', () => this.draw());
      this.draw();
    }

    draw() {
      const W = Math.round(this.root.clientWidth);
      if (!W) return;
      const H = 440, m = { l: 44, r: 22, t: 30, b: 48 };
      const pw = W - m.l - m.r, ph = H - m.t - m.b;
      const X0 = 0, X1 = 145, Y0 = 89.5, Y1 = 96;
      const k = 30 / Math.sqrt(970.3);
      const X = (v) => m.l + ((v - X0) / (X1 - X0)) * pw;
      const Y = (v) => m.t + (1 - (v - Y0) / (Y1 - Y0)) * ph;
      const R = (g) => k * Math.sqrt(g);
      const ours = cssVar('--ours'), ctx = cssVar('--context');
      const s = this.svg;
      s.replaceChildren();
      s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      s.setAttribute('height', H);

      for (let v = 90; v <= 96; v++) {
        const y = Math.round(Y(v)) + 0.5;
        svg('line', { class: 'grid', x1: m.l, x2: m.l + pw, y1: y, y2: y }, s);
        svgText(s, String(v), { x: m.l - 10, y: y + 4, 'text-anchor': 'end' });
      }
      svgText(s, 'MCA (%)', { class: 'axis-title', x: 0, y: 12 });
      const y0 = Math.round(m.t + ph) + 0.5;
      svg('line', { class: 'axis', x1: m.l, x2: m.l + pw, y1: y0, y2: y0 }, s);
      for (let v = 0; v <= 125; v += 25) {
        const x = Math.round(X(v)) + 0.5;
        svg('line', { class: 'axis', x1: x, x2: x, y1: y0, y2: y0 + 5 }, s);
        svgText(s, String(v), { x, y: y0 + 21, 'text-anchor': 'middle' });
      }
      svgText(s, 'Total parameters (M)', { class: 'axis-title', x: m.l + pw / 2, y: H - 4, 'text-anchor': 'middle' });

      // size key, bottom right
      const kb = y0 - 34, kr = m.l + pw - 16;
      const sizes = [100, 500, 1000];
      let cx = kr;
      const centers = [];
      for (let i = sizes.length - 1; i >= 0; i--) {
        const r = R(sizes[i]);
        cx -= r;
        centers[i] = cx;
        svg('circle', { class: 'size-key', cx, cy: kb - r, r }, s);
        svgText(s, sizes[i] + ' G', { x: cx, y: kb + 17, 'text-anchor': 'middle', class: 'bubble-sub' });
        cx -= r + 22;
      }
      svgText(s, 'Bubble area = GFLOPs', { x: (centers[0] - R(100) + kr) / 2, y: kb - 2 * R(1000) - 12, 'text-anchor': 'middle', class: 'bubble-sub' });

      // bubbles: large first so small ones stay on top; ours last
      this.pts = this.items.map((it, i) => ({ it, i, x: X(it.params), y: Y(it.mca), r: R(it.gflops) }));
      const order = this.pts.slice().sort((a, b) => (a.it.ours ? 1 : 0) - (b.it.ours ? 1 : 0) || b.r - a.r);
      for (const p of order) {
        if (p.it.ours) svg('circle', { class: 'bubble-ring', cx: p.x, cy: p.y, r: p.r + 7 }, s);
        const c = svg('circle', { class: 'bubble', cx: p.x, cy: p.y, r: Math.max(p.r, 3.5), fill: p.it.ours ? ours : ctx, 'fill-opacity': p.it.ours ? 1 : 0.78 }, s);
        if (p.i === this.active) { c.setAttribute('stroke', cssVar('--ink')); c.setAttribute('fill-opacity', 1); }
      }
      // labels
      for (const p of this.pts) {
        const { it, x, y, r } = p;
        const two = it.ours;
        const off = (it.ours ? r + 7 : r) + 8;
        let tx = x, ty = y + 4, anchor = 'middle';
        if (it.label === 'right') { tx = x + off; anchor = 'start'; if (two) ty = y - 3; }
        else if (it.label === 'left') { tx = x - off; anchor = 'end'; }
        else if (it.label === 'top') { ty = y - r - 9; }
        else if (it.label === 'bottom') { ty = y + r + 18; }
        else if (it.label === 'top-start') { tx = x - 30; anchor = 'start'; ty = y - r - 7 - 24; }
        svgText(s, it.m, { class: 'bubble-name', x: tx, y: ty, 'text-anchor': anchor });
        if (two) svgText(s, it.bb, { class: 'bubble-sub', x: tx, y: ty + 15, 'text-anchor': anchor });
      }
      // keyboard-focusable hit areas
      for (const p of this.pts) {
        const hit = svg('circle', { class: 'hit', cx: p.x, cy: p.y, r: Math.max(p.r, 12), tabindex: '0', role: 'img' }, s);
        hit.setAttribute('aria-label', `${p.it.m} (${p.it.bb}): ${p.it.mcaText}% MCA, ${p.it.paramsText} million parameters, ${p.it.gflopsText} GFLOPs`);
        // Keyboard path never redraws: rebuilding the SVG would drop focus.
        hit.addEventListener('focus', () => { if (hit.matches(':focus-visible')) { this.active = p.i; this.showTip(p); } });
        hit.addEventListener('blur', () => { this.active = -1; Tip.hide(); });
      }
    }

    onPointer(e) {
      if (!this.pts) return;
      const rect = this.svg.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      let best = -1, bestScore = Infinity;
      for (const p of this.pts) {
        const dist = Math.hypot(p.x - px, p.y - py);
        if (dist > Math.max(p.r + 10, 22)) continue;
        const score = Math.max(0, dist - p.r) * 1000 + p.r; // inside wins; smaller bubble breaks ties
        if (score < bestScore) { bestScore = score; best = p.i; }
      }
      this.setActive(best);
    }

    setActive(i) {
      if (i === this.active) return;
      this.active = i;
      this.draw();
      if (i < 0) { Tip.hide(); return; }
      this.showTip(this.pts[i]);
    }

    showTip(p) {
      const it = p.it, rect = this.svg.getBoundingClientRect();
      Tip.show((node) => {
        node.append(el('div', { class: 'tip__name', text: it.m }), el('div', { class: 'tip__sub', text: it.bb + (it.ours ? ' · ours' : '') }));
        node.append(Tip.plainRow(it.mcaText + '%', 'MCA'), Tip.plainRow(it.paramsText + ' M', 'Parameters'), Tip.plainRow(it.gflopsText + ' G', 'FLOPs'));
      }, rect.left + p.x + p.r, rect.top + p.y);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Segmented controls                                                  */
  /* ------------------------------------------------------------------ */

  const segHandlers = {};
  function initSegs() {
    $$('.seg').forEach((seg) => {
      const buttons = $$('button', seg);
      const select = (btn, focus) => {
        buttons.forEach((b) => { const on = b === btn; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
        if (focus) btn.focus();
        const fn = segHandlers[seg.dataset.group || seg.id];
        if (fn) fn(btn.dataset.value);
      };
      buttons.forEach((b, i) => {
        b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
        b.addEventListener('click', () => select(b));
        b.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { select(buttons[(i + 1) % buttons.length], true); e.preventDefault(); }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { select(buttons[(i - 1 + buttons.length) % buttons.length], true); e.preventDefault(); }
        });
      });
      seg._select = (value) => { const b = buttons.find((x) => x.dataset.value === String(value)); if (b) select(b); };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Finding: fusion vs depth                                            */
  /* ------------------------------------------------------------------ */

  function initFinding() {
    const root = $('#depth-chart');
    if (!root) return;
    const state = { ds: 'vb', bb: 'r18' };
    const chart = new LineChart(root, {});
    const table = $('#depth-table'), gains = $('#gains-list'), sub = $('#depth-sub');
    const colors = POLICIES.map((p) => cssVar(p.color));

    // gains list skeleton
    const gainRows = POLICIES.map((p, i) => {
      const dot = el('i'); dot.style.background = colors[i];
      const delta = el('span', { class: 'gain__delta' });
      const fill = el('div', { class: 'gain__fill' }); fill.style.background = colors[i];
      const detail = el('div', { class: 'gain__detail' });
      gains.append(el('li', { class: 'gain' },
        el('div', { class: 'gain__head' }, el('span', { class: 'gain__name' }, dot, p.name), delta),
        el('div', { class: 'gain__track' }, fill), detail));
      return { delta, fill, detail };
    });

    function update(animate) {
      const rows = T1[state.bb], D = DATASETS[state.ds];
      const series = POLICIES.map((p, i) => ({ name: p.name, color: colors[i], shape: p.shape, emphasis: !!p.emphasis, values: rows[p.key][state.ds] }));
      const ref = rows.a1[state.ds][0];
      sub.textContent = `${D.name} · ${BACKBONES[state.bb]} · ${D.metric} (%)`;
      chart.setData({
        xs: DEPTHS, series,
        xLabel: 'Relational depth L', yLabel: `${D.metric} (%)`,
        tipTitle: (x) => `Relational depth L = ${x}`,
        ref: { value: ref, lines: ['Adaptive', 'at L = 1'], tip: 'Adaptive at L = 1' },
        label: `Line chart of ${D.metric} against relational depth on ${D.name} with ${BACKBONES[state.bb]}. ` +
          series.map((s) => `${s.name} fusion: ${s.values.map((v, i) => `L=${DEPTHS[i]} ${fmt(v)}`).join(', ')}`).join('. ') + '. Use the arrow keys to read values.'
      }, animate);

      // table view
      table.replaceChildren(
        el('thead', null, el('tr', null, el('th', { scope: 'col', text: 'Fusion' }), ...DEPTHS.map((L) => el('th', { scope: 'col', text: 'L = ' + L })))),
        el('tbody', null, ...series.map((s) => {
          const dot = el('i', { class: 'keydot' }); dot.style.background = s.color;
          return el('tr', null, el('th', { scope: 'row' }, dot, s.name), ...s.values.map((v) => el('td', { text: fmt(v) })));
        }))
      );

      // what depth buys
      series.forEach((s, i) => {
        const v1 = s.values[0], best = Math.max(...s.values), bl = DEPTHS[s.values.indexOf(best)], gain = best - v1;
        const g = gainRows[i];
        g.delta.replaceChildren((gain > 0 ? '+' : '') + fmt(gain), el('small', { text: 'pts' }));
        g.fill.style.width = clamp((gain / 6) * 100, 0, 100) + '%';
        g.detail.replaceChildren(el('b', { text: fmt(v1) }), ' at L = 1',
          ...(gain > 0 ? [' → ', el('b', { text: fmt(best) }), ` at L = ${bl}`] : [', the best of all depths']));
      });
    }

    segHandlers.dataset = (v) => { state.ds = v; update(true); };
    segHandlers.backbone = (v) => { state.bb = v; update(true); };
    update(false);
  }

  /* ------------------------------------------------------------------ */
  /* Analysis B: block sharing                                           */
  /* ------------------------------------------------------------------ */

  function initBlocks() {
    const root = $('#blocks-chart');
    if (!root) return;
    const chart = new LineChart(root, { xScale: 'point', directLabel: false });
    const table = $('#blocks-table'), sub = $('#blocks-sub');
    const colors = POLICIES.map((p) => cssVar(p.color));

    function update(bb, animate) {
      const t = T2[bb];
      const series = POLICIES.map((p, i) => ({ name: p.short, color: colors[i], shape: p.shape, emphasis: !!p.emphasis, values: t[p.key] }));
      sub.textContent = `Volleyball · ${BACKBONES[bb]} · MCA (%)`;
      chart.setData({
        xs: UNIQUE, series,
        xLabel: 'Unique blocks U across 8 relational stages', yLabel: 'MCA (%)',
        tipTitle: (x) => `${x} unique block${x > 1 ? 's' : ''}, L = 8`,
        ref: { value: t.single.a1, lines: ['Adaptive-1', 'at L = 1', fmt(t.single.a1)], valueLast: true, tip: 'Adaptive-1 at L = 1' },
        label: `Line chart of Volleyball MCA with ${BACKBONES[bb]} at relational depth 8 as the number of unique blocks grows from 1 to 8. ` +
          series.map((s) => `${s.name}: ${s.values.map((v, i) => `U=${UNIQUE[i]} ${fmt(v)}`).join(', ')}`).join('. ') + '.'
      }, animate);

      const cols = ['uni', 'sta', 'a1', 'a2'];
      const head = el('tr', null, el('th', { scope: 'col', text: 'Stages' }), el('th', { scope: 'col', text: 'Unique' }), el('th', { scope: 'col', class: 'txt', text: 'Block pattern' }),
        ...['Uniform', 'Static', 'Adaptive-1', 'Adaptive-2'].map((n) => el('th', { scope: 'col', text: n })));
      const body = [el('tr', null, el('td', { text: '1' }), el('td', { text: '1' }), el('td', { class: 'txt', text: 'B1' }), ...cols.map((c) => el('td', { text: fmt(t.single[c]) })))];
      UNIQUE.forEach((u, i) => body.push(el('tr', null, el('td', { text: '8' }), el('td', { text: String(u) }), el('td', { class: 'txt', text: T2_PATTERNS[i] }), ...cols.map((c) => el('td', { text: fmt(t[c][i]) })))));
      table.replaceChildren(el('thead', null, head), el('tbody', null, ...body));
    }
    segHandlers['blocks-backbone'] = (v) => update(v, true);
    update('r18', false);
  }

  /* ------------------------------------------------------------------ */
  /* Tables                                                              */
  /* ------------------------------------------------------------------ */

  const RAMP = [[238, 241, 251], [205, 212, 244], [154, 165, 230], [92, 102, 196], [42, 49, 132]];
  function rampColor(t) {
    const f = clamp(t, 0, 1) * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(f)), k = f - i;
    const c = RAMP[i].map((a, j) => Math.round(a + (RAMP[i + 1][j] - a) * k));
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }

  function initAblation() {
    const table = $('#ablation-table');
    if (!table) return;
    const base = $('#ablation-base');
    function build(bb) {
      const rows = T1[bb];
      const keys = T1_ROWS.filter((r) => r.key).map((r) => r.key);
      const range = {};
      for (const ds of ['vb', 'ca']) {
        const all = keys.flatMap((k) => rows[k][ds]);
        range[ds] = [Math.min(...all), Math.max(...all)];
      }
      const lhead = (cls) => DEPTHS.map((L) => el('th', { scope: 'col', class: cls || '', text: 'L' + L }));
      const thead = el('thead', null,
        el('tr', null, el('th'), el('th', { colspan: '6', scope: 'colgroup', class: 'grp', text: 'Volleyball · MCA (%)' }), el('th', { class: 'gap' }),
          el('th', { colspan: '6', scope: 'colgroup', class: 'grp', text: 'Collective Activity · MPCA (%)' })),
        el('tr', null, el('th', { scope: 'col', class: 'txt', text: 'Structure' }), ...lhead(), el('th', { class: 'gap' }), ...lhead()));
      const tbody = el('tbody');
      for (const r of T1_ROWS) {
        if (r.section) { tbody.append(el('tr', { class: 'section-row' }, el('th', { colspan: '14', scope: 'colgroup', text: r.section }))); continue; }
        const tr = el('tr', r.litegar ? { class: 'is-litegar' } : null, el('th', { scope: 'row', text: r.name }));
        ['vb', 'ca'].forEach((ds, di) => {
          if (di) tr.append(el('td', { class: 'gap' }));
          rows[r.key][ds].forEach((v, j) => {
            const t = (v - range[ds][0]) / (range[ds][1] - range[ds][0]);
            const td = el('td', { text: fmt(v), class: (t >= 0.7 ? 'dark' : '') + (r.litegar && j === 0 ? ' litegar' : '') });
            td.style.background = rampColor(t);
            td.title = `${r.name} · ${DATASETS[ds].name} · L = ${DEPTHS[j]}`;
            tr.append(td);
          });
        });
        tbody.append(tr);
      }
      table.replaceChildren(thead, tbody);
      base.textContent = `Backbone only (${BACKBONES[bb]}, no relational stage): ${fmt(rows.base.vb)} MCA · ${fmt(rows.base.ca)} MPCA`;
    }
    segHandlers['ablation-backbone'] = build;
    build('r18');
  }

  function initSota() {
    const tbody = $('#sota-table tbody');
    if (!tbody) return;
    const num = (v) => (v == null ? null : parseFloat(v));
    const best = {
      mca: Math.max(...T4.map((r) => num(r.mca))),
      merged: Math.max(...T4.filter((r) => r.merged).map((r) => num(r.merged))),
      params: Math.min(...T4.filter((r) => r.params).map((r) => num(r.params))),
      gflops: Math.min(...T4.filter((r) => r.gflops).map((r) => num(r.gflops))),
      mpca: Math.max(...T4.filter((r) => r.mpca).map((r) => num(r.mpca)))
    };
    const cell = (r, key, unit, extra) => {
      const v = r[key];
      if (v == null) return el('td', { class: 'muted ' + (extra || ''), text: '–' });
      return el('td', { class: (num(v) === best[key] ? 'best ' : '') + (extra || ''), text: v + (unit || '') });
    };
    for (const r of T4) {
      const name = el('th', { scope: 'row' }, r.m);
      if (r.ours) name.append(el('span', { class: 'tag', text: 'ours' }));
      tbody.append(el('tr', r.ours ? { class: 'is-ours' } : null, name,
        el('td', { class: 'txt', text: r.bb }), cell(r, 'mca'), cell(r, 'merged'), cell(r, 'params', ' M'), cell(r, 'gflops', ' G'),
        el('td', { class: 'txt sep' + (r.cbb ? '' : ' muted'), text: r.cbb || '–' }), cell(r, 'mpca')));
    }
  }

  function initWidth() {
    const tbody = $('#width-table tbody');
    if (!tbody) return;
    const lo = 88.5, hi = 95.5;
    T3.forEach((r, i) => {
      const dot = el('i', { class: 'dots__dot' });
      dot.style.left = ((r.mca - lo) / (hi - lo)) * 100 + '%';
      dot.style.background = cssVar(r.color);
      const first = i === 0 || T3[i - 1].fusion !== r.fusion;
      const keydot = el('i', { class: 'keydot' }); keydot.style.background = cssVar(r.color);
      const th = el('th', { scope: 'row' });
      if (first) th.append(keydot, r.fusion);
      const cls = [r.ours ? 'is-ours' : '', first && i ? 'group-start' : ''].join(' ').trim();
      tbody.append(el('tr', cls ? { class: cls } : null, th,
        el('td', { class: 'txt', text: r.cfg }), el('td', { text: r.params }), el('td', { class: r.ours ? 'best' : '', text: fmt(r.mca) }),
        el('td', { class: 'dots__cell' }, el('div', { class: 'dots__track', 'aria-hidden': 'true' }, dot))));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Token grids                                                         */
  /* ------------------------------------------------------------------ */

  function buildMix(root) {
    const rows = +root.dataset.rows, cols = +root.dataset.cols;
    root.style.setProperty('--cols', cols);
    const toks = [];
    for (let k = 0; k < rows * cols; k++) toks.push(root.appendChild(el('div', { class: 'mix' }, el('i'), el('i'), el('i'))));
    return (fn) => toks.forEach((tok, k) => {
      const w = fn(Math.floor(k / cols), k % cols);
      const sum = w[0] + w[1] + w[2];
      for (let j = 0; j < 3; j++) tok.children[j].style.flexGrow = ((w[j] / sum) * 100).toFixed(1);
    });
  }
  // A smooth, deterministic field of illustrative gate weights.
  function field(r, c, phase) {
    const a = 0.5 + 0.5 * Math.sin(phase + c * 0.85 - r * 0.4);
    const b = 0.5 + 0.5 * Math.sin(phase * 0.8 + r * 0.9 + c * 0.35 + 2.1);
    const d = 0.5 + 0.5 * Math.sin(phase * 1.15 - c * 0.5 + r * 0.6 + 4.2);
    return [0.1 + a * a, 0.1 + b * b, 0.1 + d * d];
  }
  function whenVisible(node, onChange) {
    if (!('IntersectionObserver' in window)) { onChange(true); return; }
    new IntersectionObserver((es) => es.forEach((e) => onChange(e.isIntersecting)), { threshold: 0.15 }).observe(node);
  }

  function initHeroGrid() {
    const root = $('#hero-grid');
    if (!root) return;
    const set = buildMix(root);
    let phase = 0.6, timer = 0;
    set((r, c) => field(r, c, phase));
    if (REDUCED) return;
    const step = () => { phase += 0.85; set((r, c) => field(r, c, phase)); };
    whenVisible(root, (on) => {
      clearInterval(timer);
      if (on) { timer = setInterval(step, 1700); requestAnimationFrame(step); }
    });
  }

  function initMixer() {
    const u = $('#mix-uniform'), st = $('#mix-static'), ad = $('#mix-adaptive'), seg = $('#clip-seg');
    if (!u || !st || !ad) return;
    buildMix(u)(() => [1, 1, 1]);
    buildMix(st)(() => [0.5, 0.2, 0.3]);
    const setAd = buildMix(ad);
    let clip = 0, timer = 0, touched = false;
    const show = (k) => { clip = k; setAd((r, c) => field(r * 1.3, c * 1.2, 0.7 + k * 2.3)); };
    show(0);
    segHandlers['clip-seg'] = (v) => show(+v);
    seg.addEventListener('pointerdown', () => { touched = true; clearInterval(timer); });
    seg.addEventListener('keydown', () => { touched = true; clearInterval(timer); });
    if (REDUCED) return;
    whenVisible(ad, (on) => {
      clearInterval(timer);
      if (on && !touched) timer = setInterval(() => seg._select((clip + 1) % 3), 2600);
    });
  }

  function initExplorer() {
    const grid = $('#stc-grid'), readout = $('#stc-readout');
    if (!grid) return;
    const T = 5, M = 6;
    const toks = [];
    let ft = 2, fm = 2;
    for (let t = 0; t < T; t++) {
      for (let m = 0; m <= M; m++) {
        if (m === M) { grid.append(el('div', { class: 'tok is-g', 'aria-hidden': 'true', text: 'g' })); continue; }
        const b = el('button', { type: 'button', class: 'tok', 'aria-label': `Token at time ${t + 1}, actor ${m + 1}` });
        b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setFocus(t, m); });
        b.addEventListener('click', () => setFocus(t, m));
        b.addEventListener('focus', () => setFocus(t, m));
        b.addEventListener('keydown', (e) => {
          const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
          if (!d) return;
          e.preventDefault();
          const nt = clamp(t + d[0], 0, T - 1), nm = clamp(m + d[1], 0, M - 1);
          toks[nt * M + nm].focus();
        });
        toks.push(b);
        grid.append(b);
      }
    }
    function setFocus(t, m) {
      ft = t; fm = m;
      toks.forEach((b, k) => {
        const bt = Math.floor(k / M), bm = k % M;
        const focus = bt === t && bm === m;
        b.className = 'tok ' + (focus ? 'is-focus' : bt === t ? 'is-s' : bm === m ? 'is-t' : 'is-c');
        b.textContent = focus ? 't,m' : '';
        b.tabIndex = focus ? 0 : -1;
      });
      readout.replaceChildren('Reference token ', el('b', { text: `(t = ${t + 1}, m = ${m + 1})` }), ' relates to ',
        el('b', { text: String(M - 1) }), ' spatial, ', el('b', { text: String(T - 1) }), ' temporal and ', el('b', { text: String((M - 1) * (T - 1)) }), ' cross tokens.');
    }
    setFocus(ft, fm);

    $$('#stc-legend .rel[data-rel]').forEach((li) => {
      const on = () => { grid.dataset.only = li.dataset.rel; };
      const off = () => { delete grid.dataset.only; };
      li.addEventListener('pointerenter', on); li.addEventListener('pointerleave', off);
      li.addEventListener('focus', on); li.addEventListener('blur', off);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Page chrome                                                         */
  /* ------------------------------------------------------------------ */

  function initNav() {
    const nav = $('#nav'), links = $('#nav-links'), toggle = $('#nav-toggle');
    const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const close = () => { links.classList.remove('is-open'); nav.classList.remove('has-menu'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); };
    toggle.addEventListener('click', () => {
      const open = !links.classList.contains('is-open');
      if (!open) return close();
      links.classList.add('is-open'); nav.classList.add('has-menu');
      toggle.setAttribute('aria-expanded', 'true'); toggle.setAttribute('aria-label', 'Close menu');
    });
    links.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    if ('IntersectionObserver' in window) {
      const map = new Map($$('a', links).map((a) => [a.getAttribute('href').slice(1), a]));
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          map.forEach((a) => a.classList.remove('is-active'));
          const a = map.get(e.target.id);
          if (a) a.classList.add('is-active');
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      map.forEach((_, id) => { const sec = document.getElementById(id); if (sec) io.observe(sec); });
      const hero = $('#top');
      if (hero) io.observe(hero);
    }
  }

  function initReveal() {
    const nodes = $$('.reveal');
    if (REDUCED || !('IntersectionObserver' in window)) { nodes.forEach((n) => n.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    nodes.forEach((n) => io.observe(n));
  }

  function initVideo() {
    const video = $('#explainer'), chapters = $$('#chapters .chapter');
    if (!video || !chapters.length) return;
    const starts = chapters.map((c) => parseFloat(c.dataset.t));
    chapters.forEach((c, i) => c.addEventListener('click', () => {
      video.currentTime = starts[i];
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    }));
    const sync = () => {
      const t = video.currentTime + 0.3;
      let idx = -1;
      starts.forEach((s, i) => { if (t >= s) idx = i; });
      if (video.currentTime >= 126) idx = -1;
      chapters.forEach((c, i) => c.classList.toggle('is-active', i === idx));
    };
    video.addEventListener('timeupdate', sync);
    video.addEventListener('seeked', sync);
  }

  function initLightbox() {
    const dlg = $('#lightbox'), img = $('#lightbox-img');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    $$('.zoom').forEach((btn) => btn.addEventListener('click', () => {
      const inner = $('img', btn);
      img.src = btn.dataset.zoom;
      img.alt = inner ? inner.alt : '';
      dlg.showModal();
    }));
    dlg.addEventListener('click', () => dlg.close());
  }

  function initCopy() {
    const btn = $('#copy-bib'), src = $('#bibtex-text');
    if (!btn || !src) return;
    btn.addEventListener('click', async () => {
      const text = src.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (err) {
        const ta = el('textarea', { style: 'position:fixed;opacity:0' });
        ta.value = text; document.body.append(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        ta.remove();
      }
      btn.textContent = 'Copied';
      btn.classList.add('is-done');
      setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1600);
    });
  }

  function initMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(document.body, {
      delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
      throwOnError: false
    });
  }

  function initBubbles() {
    const root = $('#bubble-chart');
    if (!root) return;
    const items = T4.filter((r) => r.params && r.gflops).map((r) => ({
      m: r.m, bb: r.bb, ours: !!r.ours, label: r.label,
      mca: parseFloat(r.mca), params: parseFloat(r.params), gflops: parseFloat(r.gflops),
      mcaText: r.mca, paramsText: r.params, gflopsText: r.gflops
    }));
    new BubbleChart(root, items);
  }

  function init() {
    const safe = (fn) => { try { fn(); } catch (err) { console.error(err); } };
    [initMath, initNav, initSegs, initHeroGrid, initFinding, initExplorer, initMixer, initBubbles, initSota, initAblation, initBlocks, initWidth, initVideo, initLightbox, initCopy, initReveal].forEach(safe);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
