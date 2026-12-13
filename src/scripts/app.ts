/* Album controller: routing, navigation, page-turn choreography, DOM ⇄ 3D sync. */
import gsap from 'gsap';
import { AlbumScene, type Rect, type Frame } from './scene';
import * as tex from './textures';

const ARTIFACT = import.meta.env.PUBLIC_ARTIFACT === '1';
const doc = document.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const routes: Record<string, Record<string, string>> = JSON.parse($('#routes')!.textContent!);
const LANGS = Object.keys(routes);
const SECTIONS = ['players', 'story', 'about', 'social'];
const FONTS = { wide: "'Archivo Variable', sans-serif", mono: "'DM Mono', monospace", script: "'Yellowtail', cursive" };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const singleMq = matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)');
const wait = (tl: gsap.core.Animation) => new Promise<void>((r) => { if (!tl.duration() || tl.progress() === 1) r(); else { const own = tl.eventCallback('onComplete') as (() => void) | null; tl.eventCallback('onComplete', () => { own?.(); r(); }); } });
const sleep = (ms: number) => new Promise<void>((r) => gsap.delayedCall(ms / 1000, r)); // on the animation clock
const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const frame2 = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

interface View { id: string; section: string; kind: string; el: HTMLElement; pages: [HTMLElement, HTMLElement]; title: string; href: string }
let lang = 'en', root!: HTMLElement, views: View[] = [];
let cur = -1, side: 0 | 1 = 0, single = singleMq.matches, busy = false, queued: (() => void) | null = null;
let gl: AlbumScene | null = null, H = 1.36, TW = 1024, TH = 1393, domOn = false;
let logo: HTMLImageElement | null = null;
const insets = () => ({ top: single ? 58 : 66, bottom: single ? 66 : 70 });

/* ───────── routing ───────── */
function parseLocation(): { lang: string; view: number } {
  if (ARTIFACT) {
    let h = decodeURIComponent(location.hash.replace(/^#/, '')), l = 'en';
    const m = h.match(/^(it|fr)(?:-(.*))?$/); if (m) { l = m[1]; h = m[2] ?? ''; }
    return { lang: l, view: ids().indexOf(h.replace(/^(players|about)-/, '$1/')) };
  }
  const l = doc.dataset.lang || 'en', path = location.pathname.replace(/\/?$/, '/');
  return { lang: l, view: ids().findIndex((id) => routes[l][id] === path) };
}
const ids = () => Object.keys(routes.en).filter(Boolean);
function hrefOf(l: string, view: number) { return routes[l][view < 0 ? '' : views[view].id]; }
function pushUrl(replace = false) {
  const href = hrefOf(lang, cur);
  if (ARTIFACT) { if (location.hash !== href && !(href === '#cover' && !location.hash)) { try { replace ? history.replaceState(null, '', href) : (location.hash = href); } catch { /* sandbox */ } } }
  else if (location.pathname !== href) { try { history[replace ? 'replaceState' : 'pushState'](null, '', href); } catch { /* ignore */ } }
  const v = views[cur];
  document.title = v ? `${v.title} — Ambition Group` : root.dataset.title!;
  const sec = v ? views.find((x) => x.id === v.section)! : null;
  const cs = $<HTMLAnchorElement>('[data-crumb-sec]', root)!; cs.textContent = sec ? sec.title : ''; if (sec) { cs.href = sec.href; cs.dataset.go = sec.id; }
  $('[data-crumb-view]', root)!.textContent = v && v.id !== v.section ? v.title : '';
  $('[data-count-now]', root)!.textContent = String(Math.max(1, cur + 1)).padStart(2, '0');
  $$('[data-index] [data-go]', root).forEach((a) => (a.dataset.go === (v?.id ?? '') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $$<HTMLAnchorElement>('[data-lang-to]', root).forEach((a) => (a.href = hrefOf(a.dataset.langTo!, cur)));
  $$<HTMLButtonElement>('[data-next]', root).forEach((b) => (b.disabled = cur >= views.length - 1 && (!single || side === 1)));
  placeChrome();
}

/* ───────── language root ───────── */
function activateLang(l: string) {
  lang = LANGS.includes(l) ? l : 'en';
  $$('.album').forEach((a) => (a.hidden = a.dataset.lang !== lang));
  root = $(`.album[data-lang="${lang}"]`) ?? $('.album')!;
  root.hidden = false; lang = root.dataset.lang!; doc.lang = lang;
  views = $$('.spread', root).map((el) => ({ id: el.dataset.view!, section: el.dataset.section!, kind: el.dataset.kind!, el, pages: [$('.page--l', el)!, $('.page--r', el)!] as [HTMLElement, HTMLElement], title: el.dataset.title!, href: el.dataset.href! }));
  root.classList.toggle('single', single); root.classList.toggle('spreadmode', !single);
  root.classList.toggle('gl', !!gl); root.classList.toggle('flat', !gl);
  views.forEach((v) => { v.el.inert = true; });
}

/* ───────── layout ───────── */
function flatRect(s: 0 | 1): Rect {
  const { top, bottom } = insets(), vw = innerWidth, vh = innerHeight, ah = vh - top - bottom;
  if (single) { const w = Math.min(vw - 16, ah / H); return { x: (vw - w) / 2, y: top + (ah - w * H) / 2, w, h: w * H }; }
  const w = Math.min((vw - 48) / 2, ah / H); return { x: vw / 2 - (s ? 0 : w), y: top + (ah - w * H) / 2, w, h: w * H };
}
const readFrame = (s: 0 | 1 = side): Frame => (single ? (s ? 'pageR' : 'pageL') : 'spread');
/** Rectangle a page has when the camera rests on it (used to lay pages out before printing them). */
function restRect(s: 0 | 1): Rect {
  if (!gl) return flatRect(s);
  const keep = { ...gl.cam }; Object.assign(gl.cam, gl.frame(readFrame(s))); const r = gl.pageRect(s); Object.assign(gl.cam, keep); return r;
}
const sized = new WeakMap<HTMLElement, string>();
/** Pages move with a transform only; width, height and type size are touched just when they really change (no reflow while the camera travels). */
function place(page: HTMLElement, r: Rect) {
  const st = page.style, key = r.w.toFixed(1) + 'x' + r.h.toFixed(1);
  st.transform = `translate3d(${r.x.toFixed(2)}px,${r.y.toFixed(2)}px,0)`;
  if (sized.get(page) !== key) { sized.set(page, key); st.width = r.w.toFixed(2) + 'px'; st.height = r.h.toFixed(2) + 'px'; st.fontSize = (r.w / (single ? 26 : 40)).toFixed(3) + 'px'; }
}
/** Arrows beside the album and chapter tabs on its edges (desktop spread). */
function placeChrome() {
  if (single || !root) return;
  const on = cur >= 0, rl = on ? (gl ? gl.pageRect(0) : flatRect(0)) : null, rr = on ? (gl ? gl.pageRect(1) : flatRect(1)) : null;
  const room = rl ? Math.min(rl.x, innerWidth - (rr!.x + rr!.w)) : 0;
  $$('.edge', root).forEach((b) => {
    const next = b.dataset.edge === 'next', ok = on && room >= 96;
    b.classList.toggle('is-on', ok);
    if (ok) b.style.transform = `translate3d(${(next ? rr!.x + rr!.w + 46 : rl!.x - 46 - 58).toFixed(1)}px,${(rl!.y + rl!.h / 2 - 29).toFixed(1)}px,0)`;
  });
  $$('.tab', root).forEach((t, i) => {
    const ok = on && room >= 40; t.classList.toggle('is-on', ok); if (!ok) return;
    const passed = opener(i) <= cur, mine = views[cur].section === t.dataset.sec;
    t.classList.toggle('tab--l', passed); t.classList.toggle('tab--r', !passed);
    mine ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current');
    const y = rl!.y + 26 + i * 62;
    if (passed) { t.style.left = 'auto'; t.style.right = (innerWidth - rl!.x - 3).toFixed(1) + 'px'; t.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; }
    else { t.style.right = 'auto'; t.style.left = '0'; t.style.transform = `translate3d(${(rr!.x + rr!.w - 3).toFixed(1)}px,${y.toFixed(1)}px,0)`; }
  });
}
function layoutView(i: number, rest = true) {
  const v = views[i]; if (!v) return;
  ([0, 1] as const).forEach((s) => place(v.pages[s], rest || !gl ? (single && !gl ? flatRect(s) : restRect(s)) : gl.pageRect(s)));
}
function placeCurrent() { if (cur >= 0 && gl) ([0, 1] as const).forEach((s) => place(views[cur].pages[s], gl!.pageRect(s))); }
function placeCta() {
  const b = $('.hero__cta', root); if (!b || !gl) return;
  if (single) {
    Object.assign(b.style, { left: '50%', top: 'calc(var(--bar-h) + 8px)', width: '180px', height: '44px', transform: 'translateX(-50%)' });
    return;
  }
  const r = gl.heroRect(); Object.assign(b.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
}

/* ───────── textures of the real pages ───────── */
const painted = new Map<string, HTMLCanvasElement>();
function pageTex(i: number, s: 0 | 1, bare = false): HTMLCanvasElement {
  const v = views[i], page = v.pages[s];
  if (bare) return tex.paper(TW, TH, tex.toneOf(page), s);
  const key = `${lang}:${i}:${s}`, hit = painted.get(key);
  if (hit) { painted.delete(key); painted.set(key, hit); return hit; }
  const live = v.el.classList.contains('live');
  v.el.classList.add('no-anim'); v.el.classList.remove('live');
  $$('[data-flip][aria-pressed="true"]', v.el).forEach(unflip);
  if (i !== cur || !domOn) layoutView(i);
  const c = tex.paintPage(page, TW, TH, s);
  if (live) v.el.classList.add('live');
  requestAnimationFrame(() => v.el.classList.remove('no-anim'));
  painted.set(key, c);
  if (painted.size > (single ? 14 : 18)) { const [k, old] = painted.entries().next().value!; painted.delete(k); gl?.release(old); }
  return c;
}
let frontis: HTMLCanvasElement | null = null;
function frontispiece() {
  if (frontis) return frontis;
  const c = tex.canvas(TW, TH), x = c.getContext('2d')!; x.drawImage(tex.paper(TW, TH, 'blue', 1), 0, 0);
  if (logo) { const w = TW * .42, h = w * (logo.naturalHeight / logo.naturalWidth); x.globalAlpha = .95; x.drawImage(logo, (TW - w) / 2, TH * .36, w, h); x.globalAlpha = 1; }
  x.fillStyle = tex.C.cream; x.textAlign = 'center'; x.font = `900 expanded ${TW * .05}px ${FONTS.wide}`; x.fillText('AMBITION GROUP', TW / 2, TH * .36 + TW * .42 * .64 + TW * .1);
  return (frontis = c);
}
const posters = new Map<string, HTMLCanvasElement>();
function posterTex(i: number, half: 0 | 1) {
  const v = views[i], key = `${lang}:${i}:${half}`; let c = posters.get(key);
  if (!c) { const tone = v.section === 'story' ? 'blue' : 'red'; c = tex.poster(TW, TH, half, tone, String(SECTIONS.indexOf(v.section) + 1).padStart(2, '0'), v.title, FONTS, 'Ambition Group'); posters.set(key, c); }
  return c;
}
const isFold = (i: number) => views[i]?.kind === 'gatefold' && !!gl && !reduced.matches;
/** What a page looks like when you arrive on it: fold-out sections arrive closed, under their poster. */
const arriveTex = (i: number, s: 0 | 1) => (isFold(i) ? posterTex(i, s) : pageTex(i, s));
function buildCover() {
  if (!gl) return;
  const kicker = $('.hero__kicker .script', root)!.textContent!, season = $('.hero__kicker .mono', root)!.textContent!;
  const cw = single ? 768 : 1024, ch = Math.round(cw * (H + .07) / 1.035);
  gl.setCover(tex.cover(cw, ch, logo, { kicker, season }, FONTS), tex.lining(512, Math.round(512 * (H + .07) / 1.035), logo), tex.spine(96, 1024, FONTS));
}
function buildDecor() {
  if (!gl) return;
  const cards = $$<HTMLImageElement>('.sticker:not(.sticker--staff) .sticker__photo img', root).slice(0, 4).map((img, i) => {
    const c = tex.canvas(256, 326), x = c.getContext('2d')!; x.fillStyle = tex.C.cream; x.fillRect(0, 0, 256, 326);
    try { if (img.complete && img.naturalWidth) x.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * .92, 12, 12, 232, 232); } catch { /* ignore */ }
    x.fillStyle = i % 2 ? tex.C.red : tex.C.blue; x.fillRect(12, 252, 232, 62); return c;
  });
  const backC = tex.canvas(256, 326), bx = backC.getContext('2d')!; bx.fillStyle = tex.C.blueDeep; bx.fillRect(0, 0, 256, 326); bx.strokeStyle = tex.C.cream; bx.lineWidth = 10; bx.strokeRect(5, 5, 246, 316);
  if (logo) bx.drawImage(logo, 58, 118, 140, 140 * (logo.naturalHeight / logo.naturalWidth));
  gl.setDecor([...cards, backC]);
}

/* ───────── DOM pages on / off ───────── */
function unflip(b: HTMLElement) { b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', b.dataset.labelFront!); }
async function showDom(i: number, dur = .34) {
  const v = views[i];
  views.forEach((x) => { if (x !== v) { x.el.classList.remove('is-current', 'live'); x.pages.forEach((p) => p.classList.remove('is-active')); x.el.inert = true; gsap.set(x.pages, { opacity: 0 }); } });
  v.el.classList.add('is-current'); v.el.inert = false; domOn = true;
  gl ? placeCurrent() : layoutView(i);
  v.pages.forEach((p, index) => { p.classList.toggle('is-active', index === side); p.scrollTop = 0; });
  await wait(gsap.fromTo(v.pages, { opacity: 0 }, { opacity: 1, duration: reduced.matches ? .01 : dur, ease: 'power1.out' }));
  if (gl) { gl.setTop(0, pageTex(i, 0, true)); gl.setTop(1, pageTex(i, 1, true)); }
  v.el.classList.add('live');
}
async function hideDom(dur = .14) {
  if (cur < 0 || !domOn) return;
  const v = views[cur];
  if (gl) { gl.setTop(0, pageTex(cur, 0)); gl.setTop(1, pageTex(cur, 1)); }
  v.el.classList.remove('live');
  await wait(gsap.to(v.pages, { opacity: 0, duration: reduced.matches ? .01 : dur, ease: 'none' }));
  $$('[data-flip][aria-pressed="true"]', v.el).forEach(unflip);
  v.el.classList.remove('is-current'); v.el.inert = true; domOn = false;
}
let heroTl: gsap.core.Timeline | null = null;
function heroIn(first = false) {
  const hero = $('[data-hero]', root)!; root.classList.remove('in-book'); hero.inert = false;
  placeCta();
  if (reduced.matches) { gsap.set(hero, { opacity: 1 }); gsap.set($$('.hero__title .line > span, .hero__kicker, .hero__slogan, .chapters li, .hero__cta', hero), { clearProps: 'all' }); return; }
  heroTl?.kill(); gsap.killTweensOf(hero);
  const tl = (heroTl = gsap.timeline({ delay: first ? .25 : 0 }));
  tl.set(hero, { opacity: 1 })
    .fromTo($$('.hero__title .line > span', hero), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .09 }, 0)
    .fromTo($$('.hero__kicker, .hero__slogan', hero), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .1 }, .15)
    .fromTo($$('.chapters li', hero), { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: .7, ease: 'power3.out', stagger: .07 }, .3)
    .fromTo($$('.hero__cta', hero), { opacity: 0 }, { opacity: 1, duration: .6 }, .7);
}
function heroOut() {
  const hero = $('[data-hero]', root)!; hero.inert = true; heroTl?.progress(1).kill(); heroTl = null;
  return wait(gsap.to(hero, { opacity: 0, duration: reduced.matches ? .01 : .3, ease: 'power1.in' })).then(() => { root.classList.add('in-book'); });
}

/* ───────── navigation ───────── */
const secIdx = (i: number) => SECTIONS.indexOf(views[i].section);
const opener = (sec: number) => views.findIndex((v) => v.id === SECTIONS[sec]);
/** Views whose pages are seen while leafing from a to b: one stop per section crossed, then the target. */
function stops(a: number, b: number) {
  const out: number[] = [], sa = a < 0 ? -1 : secIdx(a), sb = secIdx(b), dir = b > a ? 1 : -1;
  for (let s = sa + dir; dir > 0 ? s < sb : s > sb; s += dir) out.push(opener(s));
  out.push(b); return out.slice(-4);
}
interface GoOpts { via?: 'dive'; tile?: HTMLElement | null; push?: boolean; side?: 0 | 1 }
export async function go(target: number, o: GoOpts = {}) {
  if (target === cur && (o.side === undefined || o.side === side)) return;
  if (busy) { queued = () => go(target, o); return; }
  busy = true; closeIndex(); root.classList.add('is-turning');
  const from = cur;
  try {
    if (target === cur) await pan(o.side!);
    else if (!gl || reduced.matches) await simple(target, o);
    else if (target < 0) await closeBook();
    else if (from < 0) await openBook(target);
    else if (o.via === 'dive' && o.tile) await dive(target, o.tile);
    else await leaf(target, o);
  } catch (e) { console.error(e); await simple(target, o).catch(() => {}); }
  cur = target;
  if (o.push !== false) pushUrl();  else pushUrl(true);
  busy = false; root.classList.remove('is-turning'); root.classList.toggle('in-book', cur >= 0); warm(); hintOnce();
  $('[data-live]')!.textContent = cur < 0 ? '' : views[cur].title;
  if (queued) { const q = queued; queued = null; q(); }
}
async function simple(target: number, o: GoOpts) {
  await hideDom(.12);
  if (cur < 0 && target >= 0) await heroOut();
  side = o.side ?? 0; cur = target;
  if (gl) {
    gl.hideLeaves(); gl.hideFlaps(); gl.setOpen(target >= 0);
    if (target >= 0) { gl.setHeights(gl.heightsFor(target, views.length)); gl.setTop(0, pageTex(target, 0, true)); gl.setTop(1, pageTex(target, 1, true)); gl.setCam(gl.frame(readFrame())); }
    else { gl.setHeights(gl.heightsFor(-1, views.length)); gl.setCam(gl.frame('hero')); }
  }
  if (target >= 0) await showDom(target, .3); else heroIn();
}
async function arrive(target: number) {
  cur = target;
  gl!.setTop(0, arriveTex(target, 0)); gl!.setTop(1, arriveTex(target, 1));
  gl!.hideLeaves();
  if (isFold(target)) {
    // single-content sections: the laced poster unfolds outwards and reveals the pages
    gl!.showFlaps(posterTex(target, 0), posterTex(target, 1), [tex.paper(TW, TH, views[target].section === 'story' ? 'blue' : 'red', 1), tex.paper(TW, TH, views[target].section === 'story' ? 'blue' : 'red', 0)]);
    gl!.setTop(0, pageTex(target, 0)); gl!.setTop(1, pageTex(target, 1));
    await sleep(180);
    const tl = gl!.openFlaps(1.1);
    await sleep(620); await showDom(target, .45); await wait(tl);
  } else await showDom(target);
}
async function openBook(target: number) {
  const g = gl!, st = stops(-1, target);
  side = 0;
  st.forEach((i) => layoutView(i));
  const faces = st.map((v, k) => ({ front: k ? pageTex(st[k - 1], 1) : frontispiece(), back: k === st.length - 1 ? arriveTex(v, 0) : pageTex(v, 0) }));
  g.setTop(1, arriveTex(target, 1));
  await heroOut();
  g.moveCam(g.frame(readFrame()), 1.45, 'power3.inOut');
  g.swing(true, 1.25);
  await sleep(300);
  await wait(g.flip({ dir: 1, faces, to: g.heightsFor(target, views.length), dur: 1.05, stagger: .14 }));
  await arrive(target);
}
async function closeBook() {
  const g = gl!;
  await hideDom(); g.hideFlaps();
  const tl = g.flip({ dir: -1, faces: [{ front: frontispiece(), back: pageTex(cur, 0) }], to: g.heightsFor(-1, views.length), dur: .85 });
  g.setTop(0, tex.paper(TW, TH, 'paper', 0));
  await sleep(240);
  g.moveCam(g.frame('hero'), 1.35, 'power3.inOut');
  await wait(g.swing(false, 1.15)); await wait(tl);
  g.hideLeaves(); side = 0; cur = -1;
  heroIn();
}
async function leaf(target: number, o: GoOpts) {
  const g = gl!, dir = target > cur ? 1 : -1, st = stops(cur, target), from = cur;
  const jump = Math.abs(target - cur) > 1;
  st.forEach((i) => layoutView(i));
  const chain = [from, ...st];
  const faces = st.map((v, k) => (dir === 1
    ? { front: pageTex(chain[k], 1), back: k === st.length - 1 ? arriveTex(v, 0) : pageTex(v, 0) }
    : { back: pageTex(chain[k], 0), front: k === st.length - 1 ? arriveTex(v, 1) : pageTex(v, 1) }));
  await hideDom(); g.hideFlaps();
  g.setTop(dir === 1 ? 1 : 0, arriveTex(target, dir === 1 ? 1 : 0));
  side = o.side ?? (single && dir === -1 && !jump ? 1 : 0);
  const dur = single ? .9 : 1.0;
  if (single) g.moveCam(g.frame(readFrame()), dur + .13 * (st.length - 1), 'power2.inOut');
  await wait(g.flip({ dir, faces, to: g.heightsFor(target, views.length), dur, stagger: .13 }));
  await arrive(target);
}
/** Sub-sections: the tile you touched lifts off the page, grows into the spread it leads to and the camera follows it in. */
async function dive(target: number, tile: HTMLElement) {
  const g = gl!, r = tile.getBoundingClientRect(), planeY = g.topY(1);
  const a = g.worldAt(r.left, r.top, planeY), b = g.worldAt(r.right, r.bottom, planeY);
  layoutView(target);
  const tl = pageTex(target, 0), tr = pageTex(target, 1), color = getComputedStyle(tile).backgroundColor;
  await wait(gsap.to(tile, { scale: .955, duration: .11, ease: 'power2.out' }));
  await hideDom(.08); gsap.set(tile, { clearProps: 'scale' }); g.hideFlaps();
  const to = g.heightsFor(target, views.length), from = { ...g.cam };
  g.startPortal(tl, tr, { x0: a.x, z0: a.z, x1: b.x, z1: b.z }, color, to);
  side = 0;
  const end = g.frame(readFrame()), cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, st = { q: 0 };
  await wait(gsap.to(st, { q: 1, duration: 1.25, ease: 'power3.inOut', onUpdate: () => {
    const q = st.q, dip = Math.sin(Math.PI * q), L = (u: number, v: number) => u + (v - u) * q;
    g.setPortal(q);
    // the camera leans towards the tile and sinks into it, then settles on the new spread
    g.setCam({ x: L(from.x, end.x) + (cx - L(from.x, end.x)) * dip * .5, y: L(from.y, end.y) * (1 - dip * .36), z: L(from.z, end.z) + (cz - L(from.z, end.z)) * dip * .5 });
  } }));
  g.setHeights(to); g.setTop(0, tl); g.setTop(1, tr); g.setCam(end); g.endPortal();
  await arrive(target);
}
async function pan(s: 0 | 1) {
  side = s;
  if (gl && !reduced.matches) await wait(gl.moveCam(gl.frame(readFrame()), .6, 'power3.inOut'));
  else if (gl) { gl.setCam(gl.frame(readFrame())); placeCurrent(); }
  if (cur >= 0) views[cur].pages.forEach((p, index) => p.classList.toggle('is-active', index === side));
}
function next() { if (cur < 0) return go(0); if (single && side === 0) return go(cur, { side: 1 }); if (cur < views.length - 1) return go(cur + 1); nudge(1); }
function prev() { if (cur < 0) return; if (single && side === 1) return go(cur, { side: 0 }); return go(cur - 1); }
function nudge(dir: number) { if (cur >= 0 && !reduced.matches) gsap.fromTo(views[cur].pages.map((p) => p.firstElementChild), { x: 0 }, { x: -10 * dir, duration: .12, yoyo: true, repeat: 1, ease: 'power2.out' }); }
/** Print the neighbouring pages while idle so the next turn starts instantly. */
function warm() {
  if (!gl) return;
  const want = new Set<number>();
  if (cur < 0) SECTIONS.forEach((_, i) => want.add(opener(i)));
  else {
    [cur + 1, cur - 1].forEach((i) => i >= 0 && i < views.length && want.add(i));
    $$('[data-dive]', views[cur].el).forEach((a) => want.add(views.findIndex((v) => v.id === a.dataset.go)));
    want.add(opener(secIdx(cur)));
  }
  const list = [...want].filter((i) => i >= 0).slice(0, single ? 5 : 8);
  if (cur < 0) gl.prewarm(frontispiece());
  const run = () => {
    if (busy) return; const i = list.shift(); if (i === undefined) return;
    for (const sd of [0, 1] as const) { gl!.prewarm(pageTex(i, sd)); if (isFold(i)) gl!.prewarm(posterTex(i, sd)); }
    idle(run);
  };
  idle(run);
}
let hinted = false;
function hintOnce() {
  if (hinted || cur < 0) return; hinted = true;
  try { if (sessionStorage.getItem('ag-hint')) return; sessionStorage.setItem('ag-hint', '1'); } catch { /* storage may be blocked */ }
  const el = $('[data-hint]', root); if (!el) return;
  el.hidden = false;
  gsap.timeline().fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, ease: 'power3.out', delay: .5 }).to(el, { opacity: 0, duration: .5, delay: 4.2, onComplete: () => { el.hidden = true; } });
}
const idle = (fn: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 120));

/* ───────── index overlay ───────── */
let lastFocus: HTMLElement | null = null;
function openIndex() { const ix = $('[data-index]', root)!; lastFocus = document.activeElement as HTMLElement; ix.hidden = false; gsap.fromTo(ix, { opacity: 0 }, { opacity: 1, duration: .3 }); gsap.fromTo($$('.index__list > li', ix), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', stagger: .06 }); $<HTMLElement>('.index__close', ix)!.focus(); }
function closeIndex() { const ix = $('[data-index]', root); if (!ix || ix.hidden) return; ix.hidden = true; lastFocus?.focus?.(); }

/* ───────── events ───────── */
function bind() {
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const flip = t.closest<HTMLElement>('[data-flip]');
    if (flip) { const on = flip.getAttribute('aria-pressed') !== 'true'; flip.setAttribute('aria-pressed', String(on)); flip.setAttribute('aria-label', on ? flip.dataset.labelBack! : flip.dataset.labelFront!); return; }
    if (t.closest('[data-index-open]')) return openIndex();
    if (t.closest('[data-index-close]')) return closeIndex();
    if (t.closest('[data-next]')) return void next();
    if (t.closest('[data-prev]')) return void prev();
    const lt = t.closest<HTMLAnchorElement>('[data-lang-to]');
    if (lt && $(`.album[data-lang="${lt.dataset.langTo}"]`)) { e.preventDefault(); if (lt.dataset.langTo !== lang) switchLang(lt.dataset.langTo!); return; }
    const a = t.closest<HTMLElement>('[data-go]');
    if (a) {
      if ((e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey) return;
      e.preventDefault();
      const id = a.dataset.go!, i = id ? views.findIndex((v) => v.id === id) : -1;
      go(i, { via: a.hasAttribute('data-dive') ? 'dive' : undefined, tile: a });
    }
  });
  document.addEventListener('submit', (e) => { const f = (e.target as HTMLElement).closest<HTMLFormElement>('[data-demo-form]'); if (!f) return; e.preventDefault(); const s = $('.form__status', f)!; s.textContent = f.checkValidity() ? s.dataset.done! : s.dataset.idle!; if (!f.checkValidity()) f.reportValidity?.(); });
  addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement; if (/INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
    if (e.key === 'Escape') { const ix = $('[data-index]', root)!; if (!ix.hidden) closeIndex(); else if (cur >= 0) go(-1); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(-1);
  });
  // drag a page sideways to turn it: the leaf follows the pointer, release to finish or let it fall back
  interface Drag { x: number; y: number; t: number; lx: number; lt: number; v: number; mode: '' | 'turn' | 'tap'; dir: 1 | -1; target: number; newSide: 0 | 1; tl: gsap.core.Timeline | null; span: number; prog: number }
  let drag: Drag | null = null;
  const startTurn = (d: Drag) => {
    const g = gl!, v = views[cur], dir = d.dir, target = d.target;
    layoutView(target);
    const faces = [dir === 1 ? { front: pageTex(cur, 1), back: arriveTex(target, 0) } : { back: pageTex(cur, 0), front: arriveTex(target, 1) }];
    g.setTop(0, pageTex(cur, 0)); g.setTop(1, pageTex(cur, 1));
    gsap.set(v.pages, { opacity: 0 }); v.el.classList.remove('live', 'is-current'); v.el.inert = true; domOn = false;
    g.hideFlaps(); g.setTop(dir === 1 ? 1 : 0, arriveTex(target, dir === 1 ? 1 : 0));
    d.newSide = single && dir === -1 ? 1 : 0;
    const tl = gsap.timeline({ paused: true });
    tl.add(g.flip({ dir, faces, to: g.heightsFor(target, views.length), dur: 1, ease: 'sine.inOut' }), 0);
    if (single) tl.add(gsap.to(g.cam, { ...g.frame(readFrame(d.newSide)), duration: 1, ease: 'sine.inOut' }), 0);
    d.tl = tl; d.span = (single ? innerWidth : innerWidth * .42);
  };
  const endTurn = async (d: Drag, commit: boolean) => {
    const g = gl!, tl = d.tl!;
    const keep = setInterval(() => g.wake(.5), 200);
    if (commit) {
      tl.timeScale(1.5).play(); await wait(tl);
      side = d.newSide; await arrive(d.target); cur = d.target; pushUrl();
    } else {
      await new Promise<void>((r) => { if (tl.progress() <= 0) r(); else tl.eventCallback('onReverseComplete', () => r()).timeScale(2).reverse(); });
      g.hideLeaves(); g.setTop(0, pageTex(cur, 0)); g.setTop(1, pageTex(cur, 1)); g.setCam(g.frame(readFrame()));
      await showDom(cur, .2);
    }
    clearInterval(keep); tl.kill();
    busy = false; root.classList.remove('is-turning', 'dragging'); warm();
    if (queued) { const q = queued; queued = null; q(); }
  };
  addEventListener('pointerdown', (e) => {
    if (drag || busy || cur < 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const t = e.target as HTMLElement;
    // Interactive stickers own their pointer sequence: a small touch movement must not
    // be mistaken for a page turn and swallow the button's click on mobile.
    if (t.closest('[data-index], .bar, .pager, .edge, .tab, input, textarea, [data-holo], [data-selectable], [data-flip]')) return;
    drag = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, lt: performance.now(), v: 0, mode: '', dir: 1, target: cur, newSide: 0, tl: null, span: 1, prog: 0 };
  }, { passive: true });
  addEventListener('pointermove', (e) => {
    const d = drag; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y, now = performance.now();
    if (now > d.lt) { d.v = (e.clientX - d.lx) / (now - d.lt); d.lx = e.clientX; d.lt = now; }
    if (!d.mode) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      const threshold = e.pointerType === 'touch' ? 18 : 10;
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      d.dir = dx < 0 ? 1 : -1; d.target = cur + d.dir;
      const inView = single && ((d.dir === 1 && side === 0) || (d.dir === -1 && side === 1));
      // within a spread on the phone, to/from the cover, past the last page, reduced motion or no 3D: resolved on release
      if (inView || d.target < 0 || d.target >= views.length || !gl || reduced.matches) { d.mode = 'tap'; return; }
      d.mode = 'turn'; busy = true; root.classList.add('is-turning', 'dragging'); getSelection()?.removeAllRanges(); startTurn(d);
    }
    if (d.mode === 'turn') {
      const along = -dx * d.dir; d.prog = Math.min(.97, Math.max(.002, along / d.span));
      d.tl!.progress(d.prog); gl!.wake(.6);
    }
  }, { passive: true });
  const release = (e: PointerEvent, cancelled = false) => {
    const d = drag; if (!d) return; drag = null;
    if (d.mode === 'tap') { if (!cancelled && Math.abs(e.clientX - d.x) > 40) (d.dir === 1 ? next() : prev()); }
    else if (d.mode === 'turn') {
      const fast = d.v * -d.dir > .45 && d.prog > .05;
      const eat = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); }; // a drag must not also count as a click
      addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, { capture: true }), 350);
      endTurn(d, !cancelled && (d.prog > .28 || fast));
    }
  };
  addEventListener('pointerup', (e) => release(e), { passive: true });
  // pages are dragged to turn them: a drag must never start a text selection or a native link/image drag
  document.addEventListener('dragstart', (e) => { if ((e.target as HTMLElement).closest?.('.album')) e.preventDefault(); });
  document.addEventListener('selectstart', (e) => { const t = e.target as Node, el = (t.nodeType === 1 ? t : t.parentElement) as HTMLElement | null; if (drag && el && !el.closest('[data-selectable], input, textarea')) e.preventDefault(); });
  addEventListener('pointercancel', (e) => release(e, true), { passive: true });
  let wheelLock = 0;
  addEventListener('wheel', (e) => { if (cur < 0 || Math.abs(e.deltaX) < 28 || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.5 || performance.now() < wheelLock) return; wheelLock = performance.now() + 1100; e.deltaX > 0 ? next() : prev(); }, { passive: true });
  addEventListener('pointermove', (e) => {
    gl?.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    const h = (e.target as HTMLElement).closest?.<HTMLElement>('[data-holo]'); if (h) holo(h, e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('pointerleave', () => gl?.pointer(0, 0));
  document.addEventListener('pointerout', (e) => { const h = (e.target as HTMLElement).closest?.<HTMLElement>('[data-holo]'); if (h && !h.contains(e.relatedTarget as Node)) { h.classList.remove('is-tracking'); h.style.cssText = ''; } });
  addEventListener(ARTIFACT ? 'hashchange' : 'popstate', () => { const p = parseLocation(); if (ARTIFACT && p.lang !== lang && $(`.album[data-lang="${p.lang}"]`)) switchLang(p.lang, p.view); else if (p.view !== cur) go(p.view, { push: false }); });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(resize, 120); });
  reduced.addEventListener?.('change', () => { if (cur >= 0) simple(cur, {}); });
}
function holo(h: HTMLElement, cx: number, cy: number) {
  const r = h.getBoundingClientRect(), x = (cx - r.left) / r.width, y = (cy - r.top) / r.height;
  h.classList.add('is-tracking');
  h.style.setProperty('--rx', `${(.5 - y) * 16}deg`); h.style.setProperty('--ry', `${(x - .5) * 20}deg`);
  h.style.setProperty('--px', `${x * 100}%`); h.style.setProperty('--py', `${y * 100}%`); h.style.setProperty('--gx', `${x * 100}%`); h.style.setProperty('--gy', `${y * 100}%`);
}
async function switchLang(l: string, view = cur) {
  if (busy) return; busy = true;
  const keepView = view, keepSide = side, veil = $('.fx--flash')!;
  await wait(gsap.to(veil, { opacity: 1, duration: .22 }));
  if (cur >= 0) { views[cur].el.classList.remove('is-current', 'live'); gsap.set(views[cur].pages, { opacity: 0 }); domOn = false; }
  activateLang(l); posters.clear(); frontis = null;
  cur = keepView; side = keepSide;
  root.classList.toggle('in-book', cur >= 0);
  const hero = $('[data-hero]', root)!; gsap.set(hero, { opacity: cur < 0 ? 1 : 0 }); hero.inert = cur >= 0;
  buildCover();
  views.forEach((_, i) => layoutView(i));
  if (gl) { // bring the 3D album to the state of the requested view (the language can change together with the page)
    gl.hideLeaves(); gl.hideFlaps(); gl.setOpen(cur >= 0); gl.setHeights(gl.heightsFor(cur, views.length)); gl.setCam(gl.frame(cur < 0 ? 'hero' : readFrame()));
    if (cur >= 0) { gl.setTop(0, pageTex(cur, 0, true)); gl.setTop(1, pageTex(cur, 1, true)); }
  }
  if (cur >= 0) await showDom(cur, .2); else heroIn();
  pushUrl();
  gsap.to(veil, { opacity: 0, duration: .4 });
  busy = false;
}
function resize() {
  if (singleMq.matches !== single) { location.reload(); return; }
  if (gl) { const { top, bottom } = insets(); gl.resize(innerWidth, innerHeight, top, bottom); gl.setCam(gl.frame(cur < 0 ? 'hero' : readFrame())); }
  views.forEach((_, i) => { if (i !== cur) layoutView(i); });
  if (cur >= 0) gl ? placeCurrent() : layoutView(cur);
  placeCta(); placeChrome();
}

/* ───────── boot ───────── */
async function boot() {
  (window as any).__albumSpeed = (v: number) => { gsap.globalTimeline.timeScale(v); }; // test hook: slow motion
  const loc = parseLocation();
  const { top, bottom } = insets();
  H = single ? Math.min(1.78, Math.max(1.36, (innerHeight - top - bottom - 10) / (innerWidth - 12))) : 1.36;
  TW = single ? 720 : 1024; TH = Math.round(TW * H);
  const bar = $('.loader__bar i'); const prog = (v: number) => bar && (bar.style.transform = `scaleX(${v})`);
  try {
    const canvas = $<HTMLCanvasElement>('#gl')!;
    const probe = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (!probe) throw new Error('no webgl');
    gl = new AlbumScene(canvas, { H, single });
    gl.resize(innerWidth, innerHeight, top, bottom);
  } catch (e) { console.warn('3D unavailable, using the flat album', e); gl = null; }
  activateLang(loc.lang);
  prog(.3);
  // fonts + pictures must be ready before anything is printed on a page
  const imgs = $$<HTMLImageElement>('.bar__home img, .page img', root);
  await Promise.race([
    Promise.all([
      (document as any).fonts?.load(`900 expanded 20px 'Archivo Variable'`), (document as any).fonts?.load(`400 20px 'Archivo Variable'`), (document as any).fonts?.load(`800 condensed 20px 'Archivo Variable'`),
      (document as any).fonts?.load(`400 20px 'DM Mono'`), (document as any).fonts?.load(`400 20px 'Yellowtail'`), (document as any).fonts?.ready,
      ...imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))),
    ]),
    realSleep(6000),
  ]).catch(() => {});
  logo = $<HTMLImageElement>('.bar__home img', root);
  if (logo && !logo.naturalWidth) logo = null;
  prog(.7);
  views.forEach((_, i) => layoutView(i));
  if (gl) {
    gl.onCamera = () => { if (domOn) placeCurrent(); else if (cur < 0 && !busy) placeCta(); };
    buildCover(); buildDecor();
    $('.fx--grain')!.style.backgroundImage = `url(${tex.grain().toDataURL()})`;
  }
  bind();
  cur = loc.view; side = 0;
  const hero = $('[data-hero]', root)!;
  if (cur >= 0) {
    gsap.set(hero, { opacity: 0 }); hero.inert = true; root.classList.add('in-book');
    if (gl) { gl.setOpen(true); gl.setHeights(gl.heightsFor(cur, views.length)); gl.setCam(gl.frame(readFrame())); gl.setTop(0, pageTex(cur, 0)); gl.setTop(1, pageTex(cur, 1)); }
  } else if (gl) { const f = gl.frame('hero'); gl.setCam(reduced.matches ? f : { x: f.x, y: f.y * 1.6, z: f.z + 1.2 }); }
  prog(1); await frame2();
  doc.classList.add('gl-ready');
  const loader = $('.loader');
  if (loader) gsap.to(loader, { opacity: 0, duration: .5, delay: .15, onComplete: () => loader.remove() });
  if (cur >= 0) { await sleep(300); if (gl && isFold(cur)) await arrive(cur); else await showDom(cur); }
  else { if (gl && !reduced.matches) gl.moveCam(gl.frame('hero'), 2.2, 'expo.out'); await sleep(200); heroIn(true); }
  pushUrl(true); warm();
}
boot().catch((e) => { console.error(e); doc.classList.remove('js'); $('.loader')?.remove(); });
