/* Procedural artwork for the 3D album: paper, leather cover, lining, fold-out posters,
   plus a small DOM painter that prints the real page content onto the turning pages. */

export const C = { navy: '#05070f', blue: '#1a3db8', blueDeep: '#0d1f63', red: '#d8302a', redDeep: '#9d1a16', paper: '#efe7d6', cream: '#f7f1e3', ink: '#13141b', gold: '#c9a44d' };
export type Tone = 'paper' | 'blue' | 'red';
const toneColor = (t: Tone) => (t === 'blue' ? C.blue : t === 'red' ? C.red : C.paper);

export function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  return c;
}
function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/** Monochrome grain tile, reused everywhere (also as CSS film grain). */
let grainTile: HTMLCanvasElement | null = null;
export function grain(size = 256) {
  if (grainTile) return grainTile;
  const c = canvas(size, size), x = c.getContext('2d')!, d = x.createImageData(size, size), r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) { const v = 90 + r() * 165; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  return (grainTile = c);
}
function addGrain(x: CanvasRenderingContext2D, w: number, h: number, alpha: number, mode: GlobalCompositeOperation = 'multiply') {
  x.save(); x.globalAlpha = alpha; x.globalCompositeOperation = mode; x.fillStyle = x.createPattern(grain(), 'repeat')!; x.fillRect(0, 0, w, h); x.restore();
}

/** A row of hand-stitches along a polyline. Colours alternate, like the two-thread seams of old leather balls. */
export function stitch(x: CanvasRenderingContext2D, pts: [number, number][], colors: string[], len: number, gap: number, width: number, shadow = true) {
  x.save(); x.lineCap = 'round'; x.lineWidth = width;
  let n = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
    const count = Math.max(1, Math.floor((L + gap) / (len + gap))), pad = (L - (count * len + (count - 1) * gap)) / 2;
    for (let k = 0; k < count; k++) {
      const s = pad + k * (len + gap), x0 = ax + ux * s, y0 = ay + uy * s, x1 = x0 + ux * len, y1 = y0 + uy * len;
      if (shadow) { x.strokeStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.moveTo(x0 + width * .25, y0 + width * .45); x.lineTo(x1 + width * .25, y1 + width * .45); x.stroke(); }
      x.strokeStyle = colors[n++ % colors.length]; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    }
  }
  x.restore();
}
function arcPts(cx: number, cy: number, r: number, a0: number, a1: number, steps = 40): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / steps; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number]; });
}

/** Blank album page: paper (or a full-bleed colour), gutter shading and a stitched frame. side: 0 = left page, 1 = right page. */
const paperCache = new Map<string, HTMLCanvasElement>();
export function paper(w: number, h: number, tone: Tone, side: 0 | 1) {
  const key = `${w}x${h}${tone}${side}`;
  const hit = paperCache.get(key); if (hit) return hit;
  const c = canvas(w, h), x = c.getContext('2d')!;
  x.fillStyle = toneColor(tone); x.fillRect(0, 0, w, h);
  addGrain(x, w, h, tone === 'paper' ? .16 : .22);
  if (tone === 'paper') { // faint halftone corner, like cheap offset print
    x.save(); x.fillStyle = 'rgba(26,61,184,.07)';
    const step = w / 46; const ox = side ? w : 0;
    for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const r = step * .42 * (1 - (i + j) / 20); if (r > .3) { x.beginPath(); x.arc(Math.abs(ox - (i + .7) * step), h - (j + .7) * step, r, 0, 7); x.fill(); } }
    x.restore();
  }
  const g = x.createLinearGradient(side ? 0 : w, 0, side ? w * .16 : w * .84, 0); // gutter
  g.addColorStop(0, 'rgba(10,8,20,.34)'); g.addColorStop(.35, 'rgba(10,8,20,.08)'); g.addColorStop(1, 'rgba(10,8,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const e = x.createLinearGradient(side ? w : 0, 0, side ? w * .94 : w * .06, 0); // fore-edge
  e.addColorStop(0, 'rgba(10,8,20,.12)'); e.addColorStop(1, 'rgba(10,8,20,0)'); x.fillStyle = e; x.fillRect(0, 0, w, h);
  const m = w * .026, cols = tone === 'paper' ? [C.red, C.blue] : [C.cream, tone === 'blue' ? '#ff6a5e' : '#8fb0ff'];
  x.globalAlpha = tone === 'paper' ? .8 : .85;
  stitch(x, [[m, m], [w - m, m], [w - m, h - m], [m, h - m], [m, m]], cols, w * .016, w * .011, w * .0042, tone !== 'paper');
  x.globalAlpha = 1;
  paperCache.set(key, c);
  return c;
}

/** Page-block edges (the sides of the stack of pages). */
export function edges() {
  const c = canvas(64, 64), x = c.getContext('2d')!, r = rng(3);
  x.fillStyle = '#e9dfc9'; x.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) { x.fillStyle = `rgba(60,45,20,${.08 + r() * .22})`; x.fillRect(0, y, 64, 1); }
  return c;
}

export interface CoverText { kicker: string; season: string }
/** Front cover: blue leatherette, red spine band, two-colour stitching, foil logo, old-ball panel seams. Returns colour + surface maps. */
export function cover(w: number, h: number, logo: HTMLImageElement | null, txt: CoverText, fonts: { wide: string; mono: string; script: string }) {
  const col = canvas(w, h), x = col.getContext('2d')!;
  const orm = canvas(w, h), o = orm.getContext('2d')!;   // G = roughness, B = metalness
  const bump = canvas(w, h), b = bump.getContext('2d')!;
  const band = w * .13;
  // leather
  const lg = x.createLinearGradient(0, 0, w, h); lg.addColorStop(0, '#2046c9'); lg.addColorStop(.55, '#1637a6'); lg.addColorStop(1, '#0f2a86');
  x.fillStyle = lg; x.fillRect(0, 0, w, h);
  x.fillStyle = C.red; x.fillRect(0, 0, band, h);
  const sg = x.createLinearGradient(0, 0, band, 0); sg.addColorStop(0, 'rgba(0,0,0,.35)'); sg.addColorStop(.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = sg; x.fillRect(0, 0, band, h);
  addGrain(x, w, h, .28);
  o.fillStyle = 'rgb(0,150,0)'; o.fillRect(0, 0, w, h);
  b.fillStyle = '#808080'; b.fillRect(0, 0, w, h); addGrain(b, w, h, .5, 'overlay');
  // old-ball panels, bottom right: embossed seams + stitches
  const cx = w * .82, cy = h * .86, R = w * .62;
  const seams: [number, number][][] = [arcPts(cx, cy, R, Math.PI * .98, Math.PI * 1.72), arcPts(cx, cy, R * .62, Math.PI * .95, Math.PI * 1.78), arcPts(cx + R * .1, cy - R * 1.1, R * .9, Math.PI * .32, Math.PI * .72)];
  for (const s of seams) {
    for (const ctx of [x, b]) { ctx.save(); ctx.strokeStyle = ctx === x ? 'rgba(4,10,40,.5)' : '#3a3a3a'; ctx.lineWidth = w * .008; ctx.beginPath(); s.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.stroke(); ctx.restore(); }
    stitch(x, s.map(([px, py]) => [px, py - w * .012]), [C.cream, C.red], w * .02, w * .014, w * .005);
  }
  // frame stitching
  const m = w * .04;
  stitch(x, [[band + m, m], [w - m, m], [w - m, h - m], [band + m, h - m], [band + m, m]], [C.cream, C.red], w * .02, w * .014, w * .0055);
  stitch(x, [[band * .5, m], [band * .5, h - m]], [C.cream, C.blue], w * .02, w * .014, w * .0055);
  stitch(b, [[band + m, m], [w - m, m], [w - m, h - m], [band + m, h - m], [band + m, m]], ['#d0d0d0'], w * .02, w * .014, w * .0055, false);
  // foil artwork (painted on colour, metal and bump at once)
  const foil = (draw: (ctx: CanvasRenderingContext2D, pass: number) => void) => {
    x.save(); x.fillStyle = '#f2e9d2'; x.strokeStyle = '#f2e9d2'; draw(x, 0); x.restore();
    o.save(); o.fillStyle = 'rgb(0,70,255)'; o.strokeStyle = 'rgb(0,70,255)'; draw(o, 1); o.restore();
    b.save(); b.fillStyle = '#c8c8c8'; b.strokeStyle = '#c8c8c8'; draw(b, 2); b.restore();
  };
  const mx = band + (w - band) / 2;
  if (logo) {
    const lw = w * .46, lh = lw * (logo.naturalHeight / logo.naturalWidth), tint = canvas(logo.naturalWidth, logo.naturalHeight), t = tint.getContext('2d')!;
    foil((ctx, pass) => {
      t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, tint.width, tint.height); t.drawImage(logo, 0, 0);
      t.globalCompositeOperation = 'source-in'; t.fillStyle = ctx.fillStyle as string; t.fillRect(0, 0, tint.width, tint.height);
      ctx.drawImage(tint, mx - lw / 2, h * .2, lw, lh);
    });
  }
  foil((ctx) => {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = `900 expanded ${w * .058}px ${fonts.wide}`; (ctx as any).letterSpacing = `${w * .004}px`;
    ctx.fillText('AMBITION GROUP', mx, h * .2 + w * .46 * .64 + w * .1);
    ctx.font = `500 ${w * .036}px ${fonts.wide}`; (ctx as any).letterSpacing = `${w * .012}px`;
    ctx.fillText('sport management', mx, h * .2 + w * .46 * .64 + w * .155);
    (ctx as any).letterSpacing = '0px';
  });
  x.save(); x.textAlign = 'center'; x.fillStyle = '#ff8177'; x.font = `400 ${w * .1}px ${fonts.script}`;
  x.translate(mx, h * .14); x.rotate(-.06); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowOffsetY = 3; x.shadowBlur = 4; x.fillText(txt.kicker, 0, 0); x.restore();
  x.save(); x.textAlign = 'left'; x.fillStyle = 'rgba(247,241,227,.9)'; x.font = `500 ${w * .026}px ${fonts.mono}`; (x as any).letterSpacing = `${w * .006}px`;
  x.fillText(txt.season.toUpperCase(), band + m * 1.8, h - m * 1.9); x.restore();
  // spine-band number (easter egg: 2004)
  x.save(); x.translate(band * .5 + w * .028, h * .5); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.fillStyle = C.cream; x.font = `900 expanded ${w * .04}px ${fonts.wide}`; (x as any).letterSpacing = `${w * .01}px`; x.fillText('N° 2004', 0, 0); x.restore();
  // worn edges
  const v = x.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,10,.38)'); x.fillStyle = v; x.fillRect(0, 0, w, h);
  return { col, orm, bump };
}

/** Plain leather (back cover, spine). */
export function leather(color: string, size = 256) {
  const c = canvas(size, size), x = c.getContext('2d')!; x.fillStyle = color; x.fillRect(0, 0, size, size); addGrain(x, size, size, .3); return c;
}
export function spine(w: number, h: number, fonts: { wide: string }) {
  const c = canvas(w, h), x = c.getContext('2d')!; x.fillStyle = C.red; x.fillRect(0, 0, w, h); addGrain(x, w, h, .3);
  x.save(); x.translate(w / 2 + w * .16, h / 2); x.rotate(-Math.PI / 2); x.textAlign = 'center'; x.fillStyle = C.cream; x.font = `900 expanded ${w * .44}px ${fonts.wide}`; x.fillText('AMBITION GROUP  ·  N° 2004', 0, 0); x.restore();
  return c;
}

/** Inside cover lining: the AG monogram repeated like a jacket lining (easter egg). */
export function lining(w: number, h: number, logo: HTMLImageElement | null) {
  const c = canvas(w, h), x = c.getContext('2d')!;
  x.fillStyle = C.blueDeep; x.fillRect(0, 0, w, h);
  if (logo) {
    const lw = w * .14, lh = lw * (logo.naturalHeight / logo.naturalWidth); x.globalAlpha = .14;
    for (let j = -1; j < h / (lh * 1.9) + 1; j++) for (let i = -1; i < w / (lw * 1.5) + 1; i++) x.drawImage(logo, i * lw * 1.5 + (j % 2 ? lw * .75 : 0), j * lh * 1.9, lw, lh);
    x.globalAlpha = 1;
  }
  addGrain(x, w, h, .25);
  const m = w * .05; stitch(x, [[m, m], [w - m, m], [w - m, h - m], [m, h - m], [m, m]], [C.red, C.cream], w * .02, w * .014, w * .005);
  return c;
}

/** Fold-out poster that covers a single-content section; it is one image split over the two flaps, closed by laces down the middle. */
export function poster(w: number, h: number, half: 0 | 1, tone: 'blue' | 'red', no: string, title: string, fonts: { wide: string; script: string; mono: string }, sub: string) {
  const c = canvas(w, h), x = c.getContext('2d')!;
  x.fillStyle = tone === 'blue' ? C.blueDeep : C.redDeep; x.fillRect(0, 0, w, h);
  x.save(); x.translate(half ? -w : 0, 0); // draw the full 2w poster, shifted
  const W2 = w * 2;
  x.fillStyle = tone === 'blue' ? C.blue : C.red; x.beginPath(); x.arc(w, h * .5, w * .78, 0, 7); x.fill();
  x.textAlign = 'center'; x.fillStyle = 'rgba(247,241,227,.12)'; x.font = `900 expanded ${h * .62}px ${fonts.wide}`; x.fillText(no, w, h * .72);
  x.fillStyle = C.cream; const words = title.toUpperCase().split(' ');
  let size = h * .12; x.font = `900 expanded ${size}px ${fonts.wide}`;
  const widest = Math.max(...words.map((s) => x.measureText(s).width)); if (widest > W2 * .8) { size *= (W2 * .8) / widest; x.font = `900 expanded ${size}px ${fonts.wide}`; }
  const y0 = h * .5 - ((words.length - 1) * size * .95) / 2 + size * .35;
  words.forEach((s, i) => x.fillText(s, w, y0 + i * size * .95));
  x.fillStyle = '#ffd9a8'; x.font = `400 ${h * .05}px ${fonts.script}`; x.fillText(sub, w, y0 + words.length * size * .95 + h * .01);
  x.restore();
  addGrain(x, w, h, .25);
  const m = w * .05, cols = [C.cream, tone === 'blue' ? '#ff6a5e' : '#8fb0ff'];
  stitch(x, half ? [[0, m], [w - m, m], [w - m, h - m], [0, h - m]] : [[w, m], [m, m], [m, h - m], [w, h - m]], cols, w * .02, w * .014, w * .005);
  // eyelets + laces along the opening edge
  const ex = half ? w * .055 : w * .945, n = 7;
  for (let i = 0; i < n; i++) {
    const y = h * (.2 + (.6 * i) / (n - 1));
    x.strokeStyle = i % 2 ? C.cream : cols[1]; x.lineWidth = w * .012; x.lineCap = 'round';
    x.beginPath(); x.moveTo(ex, y); x.lineTo(half ? -w * .06 : w * 1.06, y + (i < n - 1 ? (h * .6) / (n - 1) : 0) * (i % 2 ? 1 : -1) * .5); x.stroke();
    x.fillStyle = '#d9c489'; x.beginPath(); x.arc(ex, y, w * .016, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(ex, y, w * .007, 0, 7); x.fill();
  }
  return c;
}

/** Dark table with faint chalk pitch markings. */
export function table(size = 1024) {
  const c = canvas(size, size), x = c.getContext('2d')!;
  x.fillStyle = '#080d24'; x.fillRect(0, 0, size, size); addGrain(x, size, size, .35);
  x.strokeStyle = 'rgba(247,241,227,.085)'; x.lineWidth = size * .004;
  x.beginPath(); x.arc(size / 2, size / 2, size * .17, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(0, size / 2); x.lineTo(size, size / 2); x.stroke();
  x.strokeRect(size * .08, size * .08, size * .84, size * .84);
  x.strokeRect(size * .32, size * .08, size * .36, size * .14); x.strokeRect(size * .32, size * .78, size * .36, size * .14);
  x.fillStyle = 'rgba(247,241,227,.1)'; x.beginPath(); x.arc(size / 2, size / 2, size * .006, 0, 7); x.fill();
  return c;
}

/* ───────── DOM painter ───────── */
const STRETCH: [number, string][] = [[62.5, 'extra-condensed'], [75, 'condensed'], [87.5, 'semi-condensed'], [100, 'normal'], [112.5, 'semi-expanded'], [125, 'expanded'], [150, 'extra-expanded']];
function stretchKw(v: string) { const n = parseFloat(v) || 100; return STRETCH.reduce((a, b) => (Math.abs(b[0] - n) < Math.abs(a[0] - n) ? b : a))[1]; }
const alphaOf = (c: string) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return c === 'transparent' ? 0 : 1; const p = m[1].split(/[,\s/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
function radius(cs: CSSStyleDeclaration, w: number, h: number) { const v = cs.borderTopLeftRadius; const n = parseFloat(v) || 0; return Math.min(v.includes('%') ? (n / 100) * Math.min(w, h) : n, w / 2, h / 2); }
function rr(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, r: number) { x.beginPath(); if (r > .5 && (x as any).roundRect) (x as any).roundRect(l, t, w, h, r); else x.rect(l, t, w, h); }

export function toneOf(page: HTMLElement): Tone { return page.classList.contains('tone-blue') ? 'blue' : page.classList.contains('tone-red') ? 'red' : 'paper'; }

/** Prints a page of the DOM onto a canvas (backgrounds, borders, images and text) so turning pages show the real content. */
export function paintPage(page: HTMLElement, w: number, h: number, side: 0 | 1, bare = false): HTMLCanvasElement {
  const c = canvas(w, h), x = c.getContext('2d')!;
  x.drawImage(paper(w, h, toneOf(page), side), 0, 0);
  if (bare) return c;
  const pr = page.getBoundingClientRect();
  if (pr.width < 2) return c;
  const st = page.scrollTop; if (st) page.scrollTop = 0;
  const k = w / page.clientWidth, ox = pr.left, oy = pr.top;
  const range = document.createRange();
  const text = (node: Text, cs: CSSStyleDeclaration) => {
    const raw = node.data; if (!raw.trim()) return;
    const size = parseFloat(cs.fontSize) * k;
    x.font = `${cs.fontStyle} ${cs.fontWeight} ${stretchKw(cs.fontStretch)} ${size}px ${cs.fontFamily}`;
    const ls = parseFloat(cs.letterSpacing) || 0; (x as any).letterSpacing = `${ls * k}px`;
    const m = x.measureText('Hg'), asc = (m as any).fontBoundingBoxAscent ?? size * .8, desc = (m as any).fontBoundingBoxDescent ?? size * .2;
    const up = cs.textTransform === 'uppercase', sw = parseFloat((cs as any).webkitTextStrokeWidth) || 0, fillA = alphaOf(cs.color);
    x.fillStyle = cs.color; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    const put = (s: string, a: number, b: number) => {
      range.setStart(node, a); range.setEnd(node, b);
      const rs = range.getClientRects(); if (!rs.length) return;
      if (rs.length > 1 && b - a > 1) { for (let i = a; i < b; i++) put(raw[i], i, i + 1); return; }
      const r = rs[0]; if (r.width < .5) return;
      const tx = (r.left - ox) * k, ty = (r.top - oy) * k + (r.height * k - (asc + desc)) / 2 + asc, str = up ? s.toUpperCase() : s;
      if (fillA > 0) x.fillText(str, tx, ty);
      if (sw > 0) { x.lineWidth = sw * k; x.strokeStyle = (cs as any).webkitTextStrokeColor; x.lineJoin = 'round'; x.strokeText(str, tx, ty); }
    };
    const re = /\S+/g; let mm: RegExpExecArray | null;
    while ((mm = re.exec(raw))) put(mm[0], mm.index, mm.index + mm[0].length);
  };
  const walk = (el: Element, root = false) => {
    if (el.hasAttribute('data-nopaint')) return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const tag = el.tagName;
    if (tag === 'svg' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SCRIPT') { if (tag === 'svg') return; }
    const r = el.getBoundingClientRect(), l = (r.left - ox) * k, t = (r.top - oy) * k, ew = r.width * k, eh = r.height * k;
    const inline = cs.display === 'inline';
    x.save();
    if (!root) x.globalAlpha *= parseFloat(cs.opacity);
    if (!root && !inline && ew > 0 && eh > 0) {
      const rad = radius(cs, ew, eh);
      if (alphaOf(cs.backgroundColor) > 0) { x.fillStyle = cs.backgroundColor; rr(x, l, t, ew, eh, rad); x.fill(); }
      const bw = { t: parseFloat(cs.borderTopWidth), r: parseFloat(cs.borderRightWidth), b: parseFloat(cs.borderBottomWidth), l: parseFloat(cs.borderLeftWidth) };
      const line = (wid: number, style: string, color: string, path: () => void) => { if (wid <= 0 || style === 'none' || alphaOf(color) === 0) return; x.save(); x.lineWidth = wid * k; x.strokeStyle = color; x.setLineDash(style === 'dashed' ? [wid * k * 3, wid * k * 2.2] : []); path(); x.stroke(); x.restore(); };
      if (bw.t && bw.t === bw.r && bw.t === bw.b && bw.t === bw.l) { const hw = (bw.t * k) / 2; line(bw.t, cs.borderTopStyle, cs.borderTopColor, () => rr(x, l + hw, t + hw, ew - hw * 2, eh - hw * 2, Math.max(0, rad - hw))); }
      else {
        line(bw.t, cs.borderTopStyle, cs.borderTopColor, () => { x.beginPath(); x.moveTo(l, t + (bw.t * k) / 2); x.lineTo(l + ew, t + (bw.t * k) / 2); });
        line(bw.b, cs.borderBottomStyle, cs.borderBottomColor, () => { x.beginPath(); x.moveTo(l, t + eh - (bw.b * k) / 2); x.lineTo(l + ew, t + eh - (bw.b * k) / 2); });
        line(bw.l, cs.borderLeftStyle, cs.borderLeftColor, () => { x.beginPath(); x.moveTo(l + (bw.l * k) / 2, t); x.lineTo(l + (bw.l * k) / 2, t + eh); });
        line(bw.r, cs.borderRightStyle, cs.borderRightColor, () => { x.beginPath(); x.moveTo(l + ew - (bw.r * k) / 2, t); x.lineTo(l + ew - (bw.r * k) / 2, t + eh); });
      }
      if (cs.overflowX !== 'visible') { rr(x, l, t, ew, eh, rad); x.clip(); }
    }
    if (tag === 'IMG') {
      const img = el as HTMLImageElement;
      if (img.complete && img.naturalWidth) {
        const s = Math.max(ew / img.naturalWidth, eh / img.naturalHeight), sw = ew / s, sh = eh / s;
        const pos = cs.objectPosition.split(' ').map((p) => parseFloat(p) / 100);
        try { x.drawImage(img, (img.naturalWidth - sw) * (pos[0] ?? .5), (img.naturalHeight - sh) * (pos[1] ?? .5), sw, sh, l, t, ew, eh); } catch { /* tainted or undecoded */ }
      }
    } else if (tag === 'INPUT' || tag === 'TEXTAREA') { /* box only */ }
    else for (const n of el.childNodes) { if (n.nodeType === 3) text(n as Text, cs); else if (n.nodeType === 1) walk(n as Element); }
    x.restore();
  };
  x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
  walk(page, true);
  x.restore();
  if (st) page.scrollTop = st;
  return c;
}
