import {THREE, C, mat, setLite, M, G, at, box, sph, cap, tor, lathe, cyl, shape, ext, tube, cloud} from './kit.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const P = Math.PI;
setLite(true);
const LIT = mat('#ffd98a', {emissive: '#ffb63e', emissiveIntensity: .25}), GOLD = mat(C.sun, {roughness: .35, emissive: '#ffb52e', emissiveIntensity: .22}), WIN = mat('#8ccdd8', {roughness: .3});
const wins = (w, h, d, nx, ny, y0 = .5, lit = 3) => { const a = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i - (nx - 1) / 2) * (w - .3) / Math.max(1, nx - .3), y = y0 + j * (h - y0 - .3) / Math.max(1, ny - .5); a.push(box(.17, .22, .06, .025, (i * 5 + j * 3) % lit ? WIN : LIT, [x, y, d / 2])); } return a; };
const block = (x, z, w, h, d, c, nx, ny, roof = C.white) => at(G(box(w, h, d, .14, c, [0, h / 2, 0]), box(w * .8, .12, d * .8, .06, roof, [0, h + .04, 0]), wins(w, h, d, nx, ny), at(G(wins(d, h, w, Math.max(1, nx - 1), ny, .5, 2)), null, [0, P / 2, 0]), at(G(wins(d, h, w, Math.max(1, nx - 1), ny, .5, 4)), null, [0, -P / 2, 0])), [x, 0, z]);
const tree = (x, z, s, k) => at(k ? G(cap(.05, .2, '#c49a7c', [0, .15, 0]), lathe([[.34, .2], [.37, .3], [.2, .75], [.06, 1.1], [0, 1.14]], C.leaf, null, null, null, 20)) : G(cap(.05, .25, '#c49a7c', [0, .15, 0]), sph(.36, C.green, [0, .58, 0]), sph(.24, C.leaf, [.2, .45, .12])), [x, 0, z], null, s);
function wave(h, c, x, z) { const g = new THREE.CylinderGeometry(.52, .52, h, 40, 40, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h + .5, q = Math.max(.12, 1 - Math.max(0, y - .93) * 6); p.setX(i, p.getX(i) * q * .8 + Math.sin(y * P * 1.7) * .3); p.setZ(i, p.getZ(i) * q); } g.computeVertexNormals(); return M(g, c, [x, h / 2, z]); }
function build() {
  const g = G();
  /* земля, река, холмы */
  g.add(at(cyl(1, 1, .3, '#cfe9d8', null, null, null, 1, 96), [0, -.9, -.6], null, [19, 1.8, 10.2]), at(sph(1, '#b9dfd0'), [-9.5, -1.2, -7], null, [7, 3.1, 3]), at(sph(1, '#c3e4d8'), [9.5, -1.4, -7.5], null, [8, 3.3, 3]), at(sph(1, '#aedaca'), [0, -2, -8.500], null, [9, 3.2, 2.5]));
  g.add(at(ext(shape([[-16.6, .1], [-12, .55], [-8, .75], [-3.5, .05], [1, .6], [5.5, .12], [11, .7], [16.4, .2], [16.4, -.6], [11, -.75], [5.5, -1.2], [1, -.7], [-3.5, -1.25], [-8, -.6], [-12, -.75], [-16.6, -.6]]), .06, .02, '#8fd6e2'), [0, .015, 3.55], [-P / 2 + .02, 0, 0]));
  /* мост */
  g.add(at(G(tube([[-1.35, .02, 0], [-.6, .5, 0], [0, .62, 0], [.6, .5, 0], [1.35, .02, 0]], .07, C.white, [0, 0, .28]), tube([[-1.35, .02, 0], [-.6, .5, 0], [0, .62, 0], [.6, .5, 0], [1.35, .02, 0]], .07, C.white, [0, 0, -.28]), box(2.5, .09, .62, .04, C.peach, [0, .14, 0])), [-2.9, .02, 3.1], [0, P / 2 - .1, 0]));
  /* Байтерек */
  const bt = G(cyl(.95, .16, .07, C.white, [0, .08, 0]), cyl(.7, .2, .08, C.mint, [0, .22, 0]), lathe([[.3, .2], [.25, 1], [.24, 1.9], [.3, 2.5], [.5, 2.95]], '#e9f5f6'), sph(.62, GOLD, [0, 3.62, 0]), tor(.55, .035, C.white, [0, 3.12, 0], [P / 2, 0, 0]));
  for (let i = 0; i < 12; i++) { const a = i / 12 * P * 2, q = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; bt.add(tube([q(.52, .2), q(.34, 1), q(.32, 1.9), q(.46, 2.6), q(.82, 3.35), q(1.02, 3.75)], .034, C.white)); }
  g.add(at(bt, [1.45, 0, .6], null, 1.06));
  /* Хан Шатыр */
  g.add(at(G(lathe([[1.75, 0], [1.72, .12], [1.2, .75], [.62, 1.65], [.24, 2.5], [.07, 2.95], [0, 3]], '#e4f4f6'), cyl(1.8, .2, .08, C.peach, [0, .1, 0]), cap(.045, .75, C.white, [-.02, 3.2, 0]), [.55, 1.1, 1.7].map((y, i) => tor([1.36, .96, .62][i], .03, C.teal, [0, y, 0], [P / 2, 0, 0])), [...Array(10)].map((_, i) => { const a = i / 10 * P * 2, q = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; return tube([q(1.74, .15), q(1.23, .75), q(.65, 1.65), q(.27, 2.5), q(.08, 2.95)], .022, '#9fd3dc'); })), [-4.1, 0, -1], [0, 0, -.07]));
  /* пирамида */
  const pyr = M(new THREE.ConeGeometry(1.45, 2.05, 4, 1), '#dff0f3', [0, 1.05, 0], [0, P / 4, 0], {flatShading: true, roughness: .5});
  g.add(at(G(pyr, box(2.3, .18, 2.3, .08, C.white, [0, .09, 0]), M(new THREE.ConeGeometry(.52, .74, 4, 1), GOLD, [0, 1.74, 0], [0, P / 4, 0]), [.5, .95].map((y, i) => box([1.62, 1.16][i], .05, [1.62, 1.16][i], .02, C.teal, [0, y, 0]))), [4.35, 0, .2], [0, .35, 0]));
  /* сфера */
  g.add(at(G(sph(1.05, mat('#6cc3d1', {roughness: .25}), [0, 1.35, 0]), [-.55, -.2, .2, .55].map(y => tor((1.075 ** 2 - y * y) ** .5, .025, C.white, [0, 1.35 + y, 0], [P / 2, 0, 0])), [0, 1, 2, 3].map(i => tor(1.07, .025, C.white, [0, 1.35, 0], [0, i * P / 4, 0])), cyl(1.15, .4, .14, C.white, [0, .2, 0])), [-1.35, 0, -1.7]));
  /* дворец с куполом */
  g.add(at(G(box(2.3, 1.1, 1.1, .1, C.white, [0, .55, 0]), box(2.5, .14, 1.3, .06, C.peach, [0, 1.12, 0]), [...Array(7)].map((_, i) => cap(.07, .7, '#f3e6da', [-.9 + i * .3, .5, .62])), cyl(.52, .4, .08, C.white, [0, 1.35, 0]), sph(.5, C.teal, [0, 1.55, 0], [1, .95, 1]), cap(.03, .5, GOLD, [0, 2.2, 0]), sph(.08, GOLD, [0, 2.5, 0])), [3.1, 0, -3]));
  /* башни и дома */
  g.add(wave(4.1, '#a5dbe3', -3, -4.2), wave(3.5, '#bfe5e6', -1.9, -4.7), wave(2.9, '#8ccfda', -4.05, -4.7));
  g.add(block(.2, -4, 1.15, 3.3, 1.1, C.peach, 3, 6), block(1.5, -4.7, 1.1, 2.6, 1.1, '#f7efe6', 3, 5, C.coral), block(-6.4, -2.4, 1.25, 2.3, 1.2, '#ffd9c6', 3, 4), block(-7.8, -1.4, 1.2, 1.6, 1.2, C.white, 3, 3, C.teal), block(5.6, -3, 1.2, 3, 1.15, '#cdeaea', 3, 6), block(6.95, -2.1, 1.25, 2.1, 1.2, '#ffd2bf', 3, 4, C.white), block(8.3, -1.2, 1.2, 1.5, 1.2, C.white, 3, 3, C.coral), block(-9.2, -.9, 1.1, 1.2, 1.1, C.mint, 3, 2));
  for (const [x, z, s, k] of [[-5.7, 1.2, .9], [-6.5, .8, 1.1, 1], [-4.7, 1.7, .75, 1], [-1.9, 1.3, .8], [-1.2, .9, .95, 1], [-.35, 1.7, .7], [.2, -.6, .9, 1], [2.75, 1.7, .8], [3.3, 2, .62, 1], [5.9, 1.5, .95], [6.6, 1.1, 1.05, 1], [7.5, .9, .85], [2.6, -1, .85, 1], [-2.6, .4, .7], [-8, .9, .9, 1], [-3.8, 4.7, 1.0], [-5, 5, .85, 1], [.9, 4.75, .9, 1], [1.8, 4.9, 1.05], [4.6, 4.8, .85], [5.5, 4.5, 1, 1], [-7.2, 4.5, 1.05], [8.6, 4, 1, 1], [-.8, 5, .7]]) g.add(tree(x, z, s, k));
  return g;
}
/* одна сетка на материал: телефону легче */
function pack(g) {
  g.updateMatrixWorld(true); const by = new Map();
  g.traverse(m => { if (!m.isMesh) return; let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); for (const n of Object.keys(q.attributes)) if (n !== 'position' && n !== 'normal') q.deleteAttribute(n); q.applyMatrix4(m.matrixWorld); by.has(m.material) ? by.get(m.material).push(q) : by.set(m.material, [q]); });
  const o = new THREE.Group(); for (const [m, a] of by) { const x = new THREE.Mesh(mergeGeometries(a), m); x.castShadow = x.receiveShadow = true; o.add(x); } return o;
}
window.City = {
  mount(box0, o = {}) {
    const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!o.keep});
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0, 0);
    const sc = new THREE.Scene(), city = pack(build()), cl = [[-8.6, 5.2, -3, .66], [.3, 5.7, -5, .5], [5.4, 4.7, -2.5, .7]].map(([x, y, z, s]) => { const c = pack(at(cloud(C.white, s), [0, 0, 0])); c.position.set(x, y, z); c.children.forEach(m => { m.castShadow = false; m.receiveShadow = false; }); c.userData.x = x; return c; });
    sc.add(city, ...cl);
    const hemi = new THREE.HemisphereLight(), key = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight(); sc.add(hemi, key, rim);
    key.position.set(-7, 11, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -13, right: 13, top: 9, bottom: -9, near: 1, far: 34}); key.shadow.bias = -.0006; key.shadow.normalBias = .04; key.shadow.radius = 5; rim.position.set(9, 5, -6);
    r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    const cam = new THREE.PerspectiveCamera(24, 1, 1, 80); let az = 0, to = 0, raf = 0, t0 = 0, W = 0, H = 0, sway = 0, busy = false;
    const set = dark => { hemi.color.set(dark ? '#8fc3dc' : '#f4fdff'); hemi.groundColor.set(dark ? '#1c4654' : '#cbe6dd'); hemi.intensity = dark ? 1.35 : 2.0; key.color.set(dark ? '#a9cdf5' : '#fff0dc'); key.intensity = dark ? 1.35 : 2.0; rim.color.set(dark ? '#5fb3cc' : '#ffe2c4'); rim.intensity = dark ? .8 : .6; LIT.emissiveIntensity = dark ? 1.25 : .3; GOLD.emissiveIntensity = dark ? .75 : .25; for (const c of cl) c.children.forEach(m => { m.material.opacity = 1; }); draw(); };
    const draw = () => { if (!W || !H) return; const a = az + sway; cam.position.set(Math.sin(a) * 23, 4.9, Math.cos(a) * 23 - .5); cam.lookAt(0, 2.35, -.5); r.render(sc, cam); };
    const size = () => { const w = o.w || box0.clientWidth, h = o.h || box0.clientHeight; if (!w || !h || (w === W && h === H)) return; W = w; H = h; r.setPixelRatio(o.w ? 1 : Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); draw(); };
    const loop = t => { if (!t0) t0 = t; const s = (t - t0) / 1000, k = Math.exp(-s * .55); sway = busy ? sway * .9 : -.3 * Math.cos(s * 1.15) * k; az += (to - az) * .14; cl.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(s * .25 + i) * .35 - Math.sin(i) * .35; }); draw(); raf = k > .012 || Math.abs(to - az) > .0006 || busy ? requestAnimationFrame(loop) : 0; };
    const go = () => { if (!raf) raf = requestAnimationFrame(loop); };
    box0.append(cv); size();
    return {canvas: cv, info: () => [r.info.render.calls, r.info.render.triangles], set, size, draw, swing: () => { t0 = 0; go(); }, turn: d => { to = Math.max(-1.05, Math.min(1.05, to + d)); go(); }, hold: v => { busy = v; if (v && t0 === 0) t0 = 1; go(); }, still: a => { az = to = a; sway = 0; draw(); }};
  }
};
