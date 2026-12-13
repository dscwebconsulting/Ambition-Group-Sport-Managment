/* The 3D album: a real WebGL scene (three.js). Cover, page block, bending leaves, fold-out flaps,
   table and lights. The DOM pages are overlaid on top of the open book when it is at rest. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import * as tex from './textures';

export interface Rect { x: number; y: number; w: number; h: number }
export type Frame = 'hero' | 'spread' | 'pageL' | 'pageR';
const W = 1, M = 0.035, T = 0.05, CT = 0.018, SEG = 30;

class Leaf {
  group = new THREE.Group();
  front: THREE.Mesh; back: THREE.Mesh;
  private pos: THREE.BufferAttribute; private nor: THREE.BufferAttribute;
  p = 0; y0 = 0; y1 = 0; curl = 0.6;
  constructor(public H: number, blank: THREE.Texture) {
    const n = (SEG + 1) * 2, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uvF = new Float32Array(n * 2), uvB = new Float32Array(n * 2), idx: number[] = [];
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      uvF.set([u, 1, u, 0], i * 4); uvB.set([1 - u, 1, 1 - u, 0], i * 4);
      if (i < SEG) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
    }
    this.pos = new THREE.BufferAttribute(pos, 3); this.nor = new THREE.BufferAttribute(nor, 3);
    const mk = (uv: Float32Array, side: THREE.Side) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: blank, roughness: .9, metalness: 0, side, shadowSide: THREE.DoubleSide }));
      m.castShadow = side === THREE.FrontSide; m.receiveShadow = true; m.frustumCulled = false; return m;
    };
    this.front = mk(uvF, THREE.FrontSide); this.back = mk(uvB, THREE.BackSide);
    this.group.add(this.front, this.back); this.group.visible = false;
    this.update();
  }
  /** p: 0 = lying to the right of the hinge, 1 = lying to the left. The tip leads on the way up and trails on the way down. */
  update() {
    const p = this.p, th = Math.PI * p, a = this.pos.array as Float32Array, nn = this.nor.array as Float32Array, ds = W / SEG, h = this.H / 2;
    const lead = Math.sin(2 * Math.PI * p) * this.curl, belly = Math.sin(Math.PI * p) * .16;
    let x = 0, y = this.y0 + (this.y1 - this.y0) * p;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      const phi = Math.min(Math.PI, Math.max(0, th + lead * Math.pow(u, 1.6) - belly * Math.sin(Math.PI * u)));
      if (i) { x += Math.cos(phi) * ds; y += Math.sin(phi) * ds; }
      a.set([x, y, -h, x, y, h], i * 6);
      nn.set([-Math.sin(phi), Math.cos(phi), 0, -Math.sin(phi), Math.cos(phi), 0], i * 6);
    }
    this.pos.needsUpdate = true; this.nor.needsUpdate = true;
  }
  mats() { return [this.front.material as THREE.MeshStandardMaterial, this.back.material as THREE.MeshStandardMaterial]; }
}

export class AlbumScene {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(30, 1, .1, 60);
  rig = new THREE.Group(); book = new THREE.Group();
  H: number; single: boolean; vw = 1; vh = 1; insetTop = 64; insetBottom = 68;
  cam = { x: 0, y: 4, z: 0 };
  s = { open: 0, hero: 1, hL: 0.004, hR: T, px: 0, py: 0 };
  onCamera: (() => void) | null = null;
  private texCache = new Map<HTMLCanvasElement, THREE.CanvasTexture>();
  private blank!: THREE.Texture;
  private coverPivot = new THREE.Group(); private coverMesh!: THREE.Mesh; private spineMesh!: THREE.Mesh;
  private stackL!: THREE.Mesh; private stackR!: THREE.Mesh; private topL!: THREE.MeshStandardMaterial; private topR!: THREE.MeshStandardMaterial;
  private leaves: Leaf[] = []; private flaps: Leaf[] = []; private flapG = [new THREE.Group(), new THREE.Group()];
  private decor = new THREE.Group();
  private awakeUntil = 0; private t0 = performance.now(); private lastCam = '';
  private maxAniso = 1; private key!: THREE.SpotLight;
  private ratio = 1.5; private slowFrames = 0; private lastTick = 0;
  private portal: { l: THREE.Mesh; r: THREE.Mesh; veil: THREE.Mesh; from: { x0: number; z0: number; x1: number; z1: number }; y0: number; yL: number; yR: number } | null = null;

  constructor(canvas: HTMLCanvasElement, opts: { H: number; single: boolean }) {
    this.H = opts.H; this.single = opts.single;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x05070f);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; this.scene.environmentIntensity = .35; pm.dispose();
    this.camera.up.set(0, 0, -1);
    this.lights(); this.build();
    gsap.ticker.add(this.tick);
  }

  /* ── textures ── */
  tx(c: HTMLCanvasElement, repeat = false) {
    let t = this.texCache.get(c);
    if (!t) { t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.maxAniso; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; this.texCache.set(c, t); }
    return t;
  }
  /** Upload a texture ahead of time so the first frame of a transition does not stall. */
  prewarm(c: HTMLCanvasElement) { try { this.renderer.initTexture(this.tx(c)); } catch { /* optional */ } }
  release(c: HTMLCanvasElement) { const t = this.texCache.get(c); if (t) { t.dispose(); this.texCache.delete(c); } }

  private lights() {
    this.scene.add(new THREE.HemisphereLight(0xfff6e6, 0x101a44, .95));
    const key = new THREE.SpotLight(0xfff0dc, 2.15, 0, .62, .85, 0);
    key.position.set(-1.9, 6.2, -1.7); key.target.position.set(0, 0, 0);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); this.key = key;
    key.shadow.camera.near = 2; key.shadow.camera.far = 12; key.shadow.bias = -.0006; key.shadow.normalBias = .01; key.shadow.radius = 5;
    this.scene.add(key, key.target);
    const red = new THREE.PointLight(0xff3b2e, 5, 7, 1.6); red.position.set(-2.6, .9, 1.9);
    const blue = new THREE.PointLight(0x2f62ff, 7, 7, 1.6); blue.position.set(2.7, 1, -1.6);
    this.scene.add(red, blue);
  }

  private build() {
    const H = this.H;
    const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });
    this.blank = this.tx(tex.paper(256, Math.round(256 * H), 'paper', 1));
    // table
    const tt = this.tx(tex.table());
    const table = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), std({ map: tt, roughness: .95, envMapIntensity: 0 }));
    table.rotation.x = -Math.PI / 2; table.receiveShadow = true; this.scene.add(table);
    const far = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std({ color: 0x070b1e, roughness: 1, envMapIntensity: 0 })); far.rotation.x = -Math.PI / 2; far.position.y = -.002; this.scene.add(far);

    this.scene.add(this.rig); this.rig.add(this.book);
    const blueLeather = std({ map: this.tx(tex.leather('#16369f')), roughness: .55 });
    const liningC = tex.lining(512, Math.round(512 * (H + 2 * M) / (W + M)), null);
    const liningTop = std({ map: this.tx(liningC), roughness: .8 });
    const cg = new THREE.BoxGeometry(W + M, CT, H + 2 * M);
    // back cover
    const back = new THREE.Mesh(cg, [blueLeather, blueLeather, liningTop, blueLeather, blueLeather, blueLeather]);
    back.position.set((W + M) / 2, CT / 2, 0); back.castShadow = back.receiveShadow = true; this.book.add(back);
    // front cover (materials are filled in by setCover)
    this.coverMesh = new THREE.Mesh(cg, [blueLeather, blueLeather, blueLeather, liningTop, blueLeather, blueLeather]);
    this.coverMesh.position.set((W + M) / 2, 0, 0); this.coverMesh.castShadow = this.coverMesh.receiveShadow = true;
    this.coverPivot.add(this.coverMesh); this.book.add(this.coverPivot);
    // spine
    this.spineMesh = new THREE.Mesh(new THREE.BoxGeometry(CT, T + 2 * CT, H + 2 * M), std({ color: 0xd8302a, roughness: .55 }));
    this.spineMesh.castShadow = true; this.book.add(this.spineMesh);
    // page blocks
    const edge = this.tx(tex.edges(), true);
    const edgeM = std({ map: edge }), sg = new THREE.BoxGeometry(W, 1, H); sg.translate(0, .5, 0);
    this.topL = std({ map: this.blank }); this.topR = std({ map: this.blank });
    this.stackR = new THREE.Mesh(sg, [edgeM, edgeM, this.topR, edgeM, edgeM, edgeM]); this.stackR.position.set(W / 2, CT, 0);
    this.stackL = new THREE.Mesh(sg, [edgeM, edgeM, this.topL, edgeM, edgeM, edgeM]); this.stackL.position.set(-W / 2, CT, 0);
    for (const s of [this.stackL, this.stackR]) { s.castShadow = s.receiveShadow = true; this.book.add(s); }
    // leaves + flaps
    for (let i = 0; i < 5; i++) { const l = new Leaf(H, this.blank); this.leaves.push(l); this.book.add(l.group); }
    for (let i = 0; i < 2; i++) { const f = new Leaf(H, this.blank); f.curl = .35; this.flaps.push(f); this.flapG[i].add(f.group); this.flapG[i].position.x = i ? W : -W; this.book.add(this.flapG[i]); }
    this.scene.add(this.decor);
    this.apply();
  }

  /** Cover artwork depends on language and on the logo image, so it is set after load. */
  setCover(art: { col: HTMLCanvasElement; orm: HTMLCanvasElement; bump: HTMLCanvasElement }, lining: HTMLCanvasElement, spine: HTMLCanvasElement) {
    const mats = this.coverMesh.material as THREE.MeshStandardMaterial[];
    const old = mats[2];
    const orm = new THREE.CanvasTexture(art.orm), bump = new THREE.CanvasTexture(art.bump);
    const colT = new THREE.CanvasTexture(art.col); colT.colorSpace = THREE.SRGBColorSpace; colT.anisotropy = this.maxAniso;
    mats[2] = new THREE.MeshStandardMaterial({ map: colT, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, bumpMap: bump, bumpScale: 2.2, envMapIntensity: 2.4 });
    if (old.map && old !== mats[0]) { old.map.dispose(); old.roughnessMap?.dispose(); old.bumpMap?.dispose(); old.dispose(); }
    const lt = new THREE.CanvasTexture(lining); lt.colorSpace = THREE.SRGBColorSpace; lt.center.set(.5, .5); lt.rotation = Math.PI;
    mats[3] = new THREE.MeshStandardMaterial({ map: lt, roughness: .8 });
    const st = new THREE.CanvasTexture(spine); st.colorSpace = THREE.SRGBColorSpace;
    const red = new THREE.MeshStandardMaterial({ color: 0xd8302a, roughness: .55 });
    this.spineMesh.material = [red, new THREE.MeshStandardMaterial({ map: st, roughness: .55 }), red, red, red, red];
    this.wake(1);
  }

  /** A few loose stickers lying on the table around the album. */
  setDecor(cards: HTMLCanvasElement[]) {
    this.decor.clear();
    // [x, z, rotation, onlyWhenOpen]: the left side stays clear while the cover text is on screen
    const spots: [number, number, number, number][] = [[1.14, -.16, .5, 0], [.72, 1.0, -.3, 0], [1.6, .38, .9, 0], [-1.52, -.42, -.5, 1], [-1.6, .56, .3, 1], [-1.66, .02, 1.2, 1]];
    spots.forEach(([x, z, r, late], i) => {
      const c = cards[i % cards.length], m = new THREE.Mesh(new THREE.PlaneGeometry(.34, .34 * (c.height / c.width)), new THREE.MeshStandardMaterial({ map: this.tx(c), roughness: .6, envMapIntensity: 1.2, transparent: !!late }));
      m.rotation.set(-Math.PI / 2, 0, r); m.position.set(x, .004 + i * .0015, z); m.receiveShadow = true; m.userData.late = late; this.decor.add(m);
    });
  }

  /* ── state → meshes ── */
  heightsFor(view: number, total: number) { const f = (view + 1) / (total + 1); return { hL: Math.max(.004, T * f), hR: Math.max(.004, T * (1 - f)) }; }
  apply() {
    const s = this.s, o = s.open;
    this.coverPivot.rotation.z = Math.PI * o;
    this.coverPivot.position.y = THREE.MathUtils.lerp(CT + T + CT / 2 + .001, CT / 2, o);
    const sy = THREE.MathUtils.lerp(1, .12, o);
    this.spineMesh.scale.y = sy; this.spineMesh.position.set(-CT / 2, ((T + 2 * CT) * sy) / 2, 0);
    this.stackR.scale.y = s.hR; this.stackL.scale.y = s.hL; this.stackL.visible = o > .5;
    this.book.position.x = (-(W + M) / 2) * s.hero;
    this.book.position.y = 0;
    this.flapG[0].position.y = this.flapG[1].position.y = 0;
  }
  topY(side: 0 | 1) { return CT + (side ? this.s.hR : this.s.hL); }

  /* ── camera ── */
  resize(vw: number, vh: number, insetTop: number, insetBottom: number) {
    this.vw = vw; this.vh = vh; this.insetTop = insetTop; this.insetBottom = insetBottom;
    this.ratio = Math.min(window.devicePixelRatio || 1, this.ratio);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(vw, vh, false);
    this.camera.aspect = vw / vh; this.camera.updateProjectionMatrix(); this.wake(.5);
  }
  frame(f: Frame) {
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)), { vw, vh, H } = this;
    const dist = (wpp: number) => (wpp * vh) / (2 * tan);
    if (f === 'hero') {
      if (this.single) { const wpp = Math.max((H * 1.12) / (vh * .38), (W * 1.3) / (vw * .7)); return { x: 0, y: dist(wpp), z: (.5 - .26) * vh * wpp }; }
      const wpp = Math.max((H * 1.2) / (vh * .7), (W * 1.3) / (vw * .36)); return { x: -.21 * vw * wpp, y: dist(wpp), z: 0 };
    }
    const top = this.insetTop, bottom = this.insetBottom, availH = vh - top - bottom;
    const sideways = f === 'spread' ? Math.min(40, vw * .03) : 6, availW = vw - sideways * 2;
    const ws = f === 'spread' ? 2 * (W + M) + .03 : W + .012, hs = f === 'spread' ? H + 2 * M + .03 : H + .012;
    const wpp = Math.max(ws / availW, hs / availH);
    const off = top + availH / 2 - vh / 2;
    return { x: f === 'pageL' ? -W / 2 : f === 'pageR' ? W / 2 : 0, y: dist(wpp) + CT + T / 2, z: -off * wpp };
  }
  setCam(c: { x: number; y: number; z: number }) { Object.assign(this.cam, c); this.wake(.2); }
  moveCam(to: { x: number; y: number; z: number }, dur: number, ease = 'power3.inOut') {
    this.wake(dur + .3);
    return gsap.to(this.cam, { ...to, duration: dur, ease, overwrite: 'auto' });
  }
  private v = new THREE.Vector3();
  private toPx(x: number, y: number, z: number, local = false) {
    this.v.set(x, y, z); if (local) this.book.localToWorld(this.v);
    this.v.project(this.camera); return [(this.v.x * .5 + .5) * this.vw, (-this.v.y * .5 + .5) * this.vh];
  }
  syncCamera() { this.camera.position.set(this.cam.x, this.cam.y, this.cam.z); this.camera.lookAt(this.cam.x, 0, this.cam.z); this.camera.updateMatrixWorld(); }
  /** Screen rectangle of the top of a page stack: the DOM page is laid exactly over it. */
  pageRect(side: 0 | 1): Rect {
    this.syncCamera();
    const y = this.topY(side), [x0, y0] = this.toPx(side ? 0 : -W, y, -this.H / 2), [x1, y1] = this.toPx(side ? W : 0, y, this.H / 2);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  /** Screen bounding box of the closed album in its hero pose (hit area for "open the album"). */
  heroRect(): Rect {
    this.syncCamera(); this.rig.updateMatrixWorld(true);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const x of [0, W + M]) for (const z of [-this.H / 2 - M, this.H / 2 + M]) { const [px, py] = this.toPx(x, CT * 2 + T, z, true); a = Math.min(a, px); b = Math.min(b, py); c = Math.max(c, px); d = Math.max(d, py); }
    return { x: a, y: b, w: c - a, h: d - b };
  }
  /** World point on the page plane under a screen pixel (used to dive into a tile). */
  worldAt(px: number, py: number, planeY = CT + T / 2) {
    this.syncCamera();
    const o = this.camera.position, dir = this.v.set((px / this.vw) * 2 - 1, -(py / this.vh) * 2 + 1, .5).unproject(this.camera).sub(o).normalize();
    const t = (planeY - o.y) / dir.y; return { x: o.x + dir.x * t, z: o.z + dir.z * t };
  }

  /* ── page tops, leaves, flaps ── */
  setTop(side: 0 | 1, c: HTMLCanvasElement) { (side ? this.topR : this.topL).map = this.tx(c); this.wake(.3); }
  setHeights(h: { hL: number; hR: number }) { this.s.hL = h.hL; this.s.hR = h.hR; this.apply(); this.wake(.3); }
  setOpen(open: boolean) { this.s.open = open ? 1 : 0; this.s.hero = open ? 0 : 1; this.apply(); this.wake(.3); }

  /** Turn one or more leaves. dir 1 = forward (right → left). Each leaf has a front (seen on the right) and a back (seen on the left). */
  flip(o: { dir: 1 | -1; faces: { front: HTMLCanvasElement; back: HTMLCanvasElement }[]; to: { hL: number; hR: number }; dur?: number; stagger?: number; ease?: string; onLand?: (i: number) => void }) {
    const dur = o.dur ?? 1.05, stagger = o.stagger ?? .13, n = Math.min(o.faces.length, this.leaves.length), from = { hL: this.s.hL, hR: this.s.hR };
    this.wake(dur + stagger * n + .4);
    const tl = gsap.timeline();
    for (let i = 0; i < n; i++) {
      const leaf = this.leaves[i], [mf, mb] = leaf.mats(), c = .0026;
      mf.map = this.tx(o.faces[i].front); mb.map = this.tx(o.faces[i].back);
      // leaf 0 lifts first: it is the top of the pile it leaves and the bottom of the pile it lands on
      if (o.dir === 1) { leaf.y0 = CT + from.hR + c * (n - i); leaf.y1 = CT + o.to.hL + c * (i + 1); }
      else { leaf.y1 = CT + from.hL + c * (n - i); leaf.y0 = CT + o.to.hR + c * (i + 1); }
      leaf.p = o.dir === 1 ? 0 : 1; leaf.curl = .55 + (i % 2) * .12; leaf.update();
      tl.call(() => { leaf.group.visible = true; }, [], i * stagger);
      tl.to(leaf, { p: o.dir === 1 ? 1 : 0, duration: dur, ease: o.ease ?? 'power2.inOut', onUpdate: () => leaf.update(), onComplete: () => { o.onLand?.(i); } }, i * stagger);
    }
    tl.to(this.s, { hL: o.to.hL, hR: o.to.hR, duration: dur * .8, ease: 'power1.inOut', onUpdate: () => this.apply() }, 0);
    return tl;
  }
  hideLeaves() { this.leaves.forEach((l) => (l.group.visible = false)); this.wake(.2); }

  /** Cover swing. open 0 → 1 while the album settles from its hero pose onto the table. */
  swing(open: boolean, dur = 1.25) {
    this.wake(dur + .4);
    const tl = gsap.timeline();
    tl.to(this.s, { open: open ? 1 : 0, duration: dur, ease: 'power2.inOut', onUpdate: () => this.apply() }, 0);
    tl.to(this.s, { hero: open ? 0 : 1, duration: dur, ease: 'power3.inOut' }, 0);
    return tl;
  }

  showFlaps(l: HTMLCanvasElement, r: HTMLCanvasElement, backs: [HTMLCanvasElement, HTMLCanvasElement]) {
    const [fl, fr] = this.flaps;
    fl.mats()[0].map = this.tx(l); fl.mats()[1].map = this.tx(backs[0]);
    fr.mats()[1].map = this.tx(r); fr.mats()[0].map = this.tx(backs[1]);
    fl.p = 0; fl.y0 = this.topY(0) + .004; fl.y1 = .02; fr.p = 1; fr.y1 = this.topY(1) + .004; fr.y0 = .02;
    fl.update(); fr.update(); fl.group.visible = fr.group.visible = true; this.wake(.3);
  }
  openFlaps(dur = 1.15) {
    this.wake(dur + .5);
    const [fl, fr] = this.flaps, tl = gsap.timeline();
    tl.to(fl, { p: 1, duration: dur, ease: 'power2.inOut', onUpdate: () => fl.update() }, 0);
    tl.to(fr, { p: 0, duration: dur, ease: 'power2.inOut', onUpdate: () => fr.update() }, .09);
    return tl;
  }
  hideFlaps() { this.flaps.forEach((f) => (f.group.visible = false)); this.wake(.2); }

  /* ── portal: a tile lifts off the page and grows into the spread it leads to ── */
  startPortal(l: HTMLCanvasElement, r: HTMLCanvasElement, from: { x0: number; z0: number; x1: number; z1: number }, color: string, to: { hL: number; hR: number }) {
    this.endPortal();
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
    const mk = (c: HTMLCanvasElement) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: this.tx(c), roughness: .9 })); m.castShadow = true; m.receiveShadow = true; this.book.add(m); return m; };
    const veil = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: .85, transparent: true })); this.book.add(veil);
    this.portal = { l: mk(l), r: mk(r), veil, from, y0: this.topY(1) + .004, yL: CT + to.hL + .003, yR: CT + to.hR + .003 };
    this.setPortal(0);
  }
  setPortal(q: number) {
    const P = this.portal; if (!P) return;
    const L = THREE.MathUtils.lerp, f = P.from, xm = (f.x0 + f.x1) / 2, arc = Math.sin(Math.PI * q) * .34, h = this.H / 2;
    const put = (m: THREE.Mesh, a0: number, a1: number, b0: number, b1: number, y: number) => {
      const x0 = L(a0, b0, q), x1 = L(a1, b1, q), z0 = L(f.z0, -h, q), z1 = L(f.z1, h, q);
      m.position.set((x0 + x1) / 2, y + arc, (z0 + z1) / 2); m.scale.set(x1 - x0, 1, z1 - z0);
    };
    put(P.l, f.x0, xm, -W, 0, L(P.y0, P.yL, q)); put(P.r, xm, f.x1, 0, W, L(P.y0, P.yR, q));
    put(P.veil, f.x0, f.x1, -W, W, L(P.y0, Math.max(P.yL, P.yR), q) + .003);
    (P.veil.material as THREE.MeshStandardMaterial).opacity = 1 - THREE.MathUtils.smoothstep(q, .06, .46); P.veil.visible = q < .46;
    this.wake(.3);
  }
  endPortal() {
    const P = this.portal; if (!P) return;
    for (const m of [P.l, P.r, P.veil]) { this.book.remove(m); (m.material as THREE.Material).dispose(); }
    P.l.geometry.dispose(); this.portal = null; this.wake(.3);
  }

  /* ── loop ── */
  wake(sec: number) { this.awakeUntil = Math.max(this.awakeUntil, performance.now() + (sec * 1000) / (gsap.globalTimeline.timeScale() || 1)); }
  pointer(nx: number, ny: number) { this.s.px = nx; this.s.py = ny; }
  private pxs = 0; private pys = 0;
  private tick = () => {
    const now = performance.now(), s = this.s, hero = s.hero;
    if (hero < .001 && now > this.awakeUntil) { this.lastTick = 0; return; }
    // adaptive quality: if frames run long, render fewer pixels, then drop the shadow pass
    const dt = this.lastTick ? now - this.lastTick : 16; this.lastTick = now;
    if (dt < 200) {
      this.slowFrames = dt > 24 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
      if (this.slowFrames > 20) {
        this.slowFrames = 0;
        if (this.ratio > 1) { this.ratio = Math.max(1, this.ratio - .25); this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(this.vw, this.vh, false); }
        else if (this.key.castShadow) this.key.castShadow = false;
      }
    }
    const t = (now - this.t0) / 1000;
    this.pxs += (s.px - this.pxs) * .06; this.pys += (s.py - this.pys) * .06;
    this.rig.rotation.set(hero * (-.42 + Math.sin(t * .7) * .025 + this.pys * .12), hero * (.26 + Math.sin(t * .5) * .03), hero * (-.2 + this.pxs * -.14 + Math.sin(t * .9) * .012), 'YXZ');
    this.rig.position.y = hero * (.62 + Math.sin(t * 1.1) * .035);
    this.book.position.x = (-(W + M) / 2) * hero;
    const showCoverDecor = !this.single || hero < .02;
    for (const m of this.decor.children as THREE.Mesh[]) {
      const openOnly = !!m.userData.late;
      if (openOnly) (m.material as THREE.MeshStandardMaterial).opacity = s.open;
      m.visible = showCoverDecor && (!openOnly || s.open > .02);
    }
    this.syncCamera();
    const key = `${this.cam.x.toFixed(4)},${this.cam.y.toFixed(4)},${this.cam.z.toFixed(4)},${s.hL.toFixed(4)}`;
    if (key !== this.lastCam) { this.lastCam = key; this.onCamera?.(); }
    this.renderer.render(this.scene, this.camera);
  };
  dispose() { gsap.ticker.remove(this.tick); this.renderer.dispose(); }
}
