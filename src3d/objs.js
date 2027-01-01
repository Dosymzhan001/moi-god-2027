import {THREE, C, mat, M, G, at, box, sph, cap, tor, lathe, cyl, shape, poly, ext, tube, cloud} from './kit.js';
const P = Math.PI, dark = {roughness: .25, clearcoat: .8, clearcoatRoughness: .2};
const tenge = (s, c) => at(G(box(1, .17, .16, .07, c, [0, .55, 0]), box(1, .17, .16, .07, c, [0, .22, 0]), box(.19, 1.12, .16, .07, c, [0, -.3, 0])), null, null, s);
const coin = (p, r) => { const g = G(cyl(1, .26, .09, C.sun), tor(.8, .045, '#f5b93a', [0, .13, 0], [P / 2, 0, 0])); return at(g, p, r); };
const starPts = (R, r, n = 5) => Array.from({length: n * 2}, (_, i) => { const a = P / 2 + i * P / n, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
/* пухлая фигура: радиус по углу и толщина */
function puff(R, t, c, o, e = .55) {
  const A = 180, B = 40, pos = [], ix = [];
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const f = (j / B - .5) * P, a = i / A * P * 2, r = (R(a) + (.92 - R(a)) * Math.min(1, Math.sin(f) ** 2 * 1.05)) * Math.max(0, Math.cos(f)) ** e; pos.push(Math.cos(a) * r, Math.sin(a) * r, Math.sin(f) * t); }
  for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const p = j * (A + 1) + i, q = p + A + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return M(g, c, null, null, {side: THREE.DoubleSide, ...o});
}
const starR = a => { const c = Math.cos(5 * (a - P / 2)); return .98 + .24 * c + .13 * (c > 0 ? c ** 3 : -c * c * .3); };
const starO = (c, o) => puff(starR, .5, c, o);
function crescent(c, o) {
  const A = 90, B = 28, pos = [], ix = [];
  for (let i = 0; i <= A; i++) { const s = i / A, a = P * (.24 + 1.42 * s), r = .46 * Math.sin(P * Math.min(.985, Math.max(.015, s))) ** .75 + .012, cx = .86 + (.46 - r) * .38; for (let j = 0; j <= B; j++) { const q = j / B * P * 2, d = cx + Math.cos(q) * r; pos.push(Math.cos(a) * d, Math.sin(a) * d, Math.sin(q) * r * .85); } }
  for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const p = i * (B + 1) + j, q = p + B + 1; ix.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return M(g, c, null, null, {side: THREE.DoubleSide, ...o});
}
/* мяч: пятиугольники и шестиугольники усечённого икосаэдра */
function ball() {
  const g = new THREE.IcosahedronGeometry(1, 110), f = (1 + 5 ** .5) / 2, pn = [], hx = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) pn.push([0, a, b], [a, b, 0], [b, 0, a]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) hx.push([a, b, c]); hx.push([a / f, 0, b * f], [0, a * f, b / f], [a * f, b / f, 0]); }
  const N = [...pn.map(v => [new THREE.Vector3(...v).normalize(), 2.32744, 1]), ...hx.map(v => [new THREE.Vector3(...v).normalize(), 2.26728, 0])];
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), v = new THREE.Vector3(), w = new THREE.Color(C.white), d = new THREE.Color(C.navy);
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); let a = 9, b = 9, k = 0; for (const [n, h, t] of N) { const q = v.dot(n); if (q <= .1) continue; const x = h / q; if (x < a) { b = a; a = x; k = t; } else if (x < b) b = x; } const s = Math.min(1, (b - a) / .1); v.multiplyScalar(1 - .045 * (1 - s) ** 2); pos.setXYZ(i, v.x, v.y, v.z); (k ? d : w).toArray(col, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  return M(g, new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: .45, clearcoat: .4, clearcoatRoughness: .4}));
}
const lens = shape([[-.62, .4], [0, .47], [.62, .42], [.66, .1], [.44, -.42], [0, -.52], [-.42, -.44], [-.64, .05]]);
function glasses() {
  const one = s => { const fr = lens.clone(); const h = new THREE.Path(); h.setFromPoints(lens.getPoints(60).map(p => new THREE.Vector2(p.x * .8, p.y * .77 - .01))); fr.holes.push(h); const g = G(ext(fr, .2, .06, C.navy, null, null, dark), ext(lens, .05, .01, '#3b93a6', [0, 0, -.02], null, {roughness: .1, clearcoat: 1, clearcoatRoughness: .05})); return at(g, [s * .82, 0, 0], [0, s * .06, 0], [s, 1, 1]); };
  return at(G(one(1), one(-1), box(.34, .16, .16, .07, C.navy, [0, .24, .02], null, dark), box(.12, .17, 1.9, .05, C.navy, [1.47, .3, -.9], [0, -.06, 0], dark), box(.12, .17, 1.9, .05, C.navy, [-1.47, .3, -.9], [0, .06, 0], dark), sph(.05, C.sun, [1.36, .3, .1]), sph(.05, C.sun, [-1.36, .3, .1])), [0, .54, .3], [-.12, 0, 0]);
}
function shoe() {
  const up = shape([[-1.25, 0], [-1.3, .55], [-1.18, 1.05], [-.85, 1.12], [-.55, 1.02], [-.2, .92], [.25, .62], [.75, .45], [1.15, .36], [1.4, .2], [1.4, -.02], [1.1, -.1], [0, -.1], [-1.1, -.1]]);
  const sole = shape([[-1.38, .02], [-1.4, -.18], [-1.25, -.3], [0, -.3], [1.15, -.3], [1.48, -.2], [1.56, -.04], [1.4, .1], [1.1, .1], [0, .08], [-1.1, .1], [-1.32, .1]]);
  const lace = i => box(.09, .09, .62, .04, C.white, [-.22 + i * .22, .97 - i * .14, 0], [0, 0, -.6]);
  return at(G(ext(up, .92, .2, C.coral), ext(sole, 1.04, .12, C.white), [0, 1, 2].map(lace), ext(shape([[-.7, .5], [-.1, .28], [.55, .22], [.1, .42], [-.5, .68]]), 1, .02, C.white), sph(.34, '#f58069', [-.85, 1.02, 0], [1, .3, .85])), [0, .3, 0], [0, -.1, 0]);
}
function drop(c, p, s) { return at(lathe([[0, .62], [.1, .4], [.27, .08], [.3, -.12], [.2, -.31], [0, -.38]], c, null, null, {roughness: .2, clearcoat: 1}), p, null, s); }
const rays = (R, n, c) => Array.from({length: n}, (_, i) => { const a = i / n * P * 2; return cap(.1, .26, c, [Math.cos(a) * R, Math.sin(a) * R, 0], [0, 0, a - P / 2]); });
const sunO = (r = .8) => sph(r, C.sun, [0, 0, 0], null, {roughness: .6, emissive: '#ffb52e', emissiveIntensity: .12});
const leafG = shape([[0, 0], [.34, .3], [.38, .75], [0, 1.35], [-.38, .75], [-.34, .3]]);

export const OBJ = {
  /* мечты */
  plane: {cam: [2.6, 1.7, 6.2], y: 1.55, f: () => G(at(G(
    lathe([[0, -1.75], [.14, -1.65], [.3, -1.1], [.42, -.3], [.44, .5], [.4, 1.05], [.24, 1.45], [0, 1.6]], C.white, null, [0, 0, -P / 2]),
    ext(shape([[.35, 0], [-.15, 1.9], [-.5, 1.95], [-.42, .9], [-.5, 0]]), .13, .055, C.teal, [.15, -.08, .25], [P / 2, 0, 0]), ext(shape([[.35, 0], [-.15, 1.9], [-.5, 1.95], [-.42, .9], [-.5, 0]]), .13, .055, C.teal, [.15, -.08, -.25], [-P / 2, 0, 0]),
    ext(shape([[.2, 0], [-.3, .8], [-.6, .82], [-.42, 0]]), .13, .055, C.coral, [-1.25, .2, 0]), ext(shape([[.2, 0], [-.15, .75], [-.38, .75], [-.34, 0]]), .1, .045, C.teal, [-1.3, .06, .1], [P / 2, 0, 0]), ext(shape([[.2, 0], [-.15, .75], [-.38, .75], [-.34, 0]]), .1, .045, C.teal, [-1.3, .06, -.1], [-P / 2, 0, 0]),
    [1, -1].map(s => cap(.16, .3, C.coral, [.28, -.27, s * .95], [0, 0, P / 2])), [...Array(6)].map((_, i) => [1, -1].map(s => sph(.075, C.navy, [.72 - i * .26, .12, s * .405], [1, 1, .4], dark))), sph(.3, C.navy, [1.12, .15, 0], [.9, .55, .86], dark)
  ), [0, 1.75, 0], [.12, -.1, .3]), at(cloud(C.white, .62), [-1.5, .55, .5]), at(cloud(C.white, .48), [1.65, .75, -.3]))},
  house: {cam: [3.4, 2.6, 6.2], y: 1.3, f: () => G(box(1.7, 2.7, 1.5, .16, C.white, [-.45, 1.35, 0]), box(1.8, .2, 1.6, .09, C.coral, [-.45, 2.75, 0]), box(1.35, 1.75, 1.35, .15, C.mint, [1.05, .87, .1]), box(1.45, .18, 1.45, .08, C.teal, [1.05, 1.78, .1]),
    [0, 1, 2].map(j => [0, 1].map(i => box(.42, .42, .1, .05, (i + j) % 3 ? C.sun : C.teal, [-.86 + i * .8, .98 + j * .58, .74], null, {emissive: (i + j) % 3 ? '#ffb52e' : '#000', emissiveIntensity: .25}))), [0, 1].map(j => box(.42, .4, .1, .05, C.sun, [1.05, .66 + j * .62, .76], null, {emissive: '#ffb52e', emissiveIntensity: .25})),
    [0, 1, 2].map(j => box(.1, .42, .42, .05, C.sun, [.37 + 0, 2.2, -.1 + 0 * j])), box(.5, .62, .12, .06, C.deep, [-.45, .31, .75]), box(.8, .1, .4, .05, C.coral, [-.45, .7, .88]),
    [[-1.75, .5, .5], [1.95, .42, .95], [-1.6, .36, 1.15]].map(([x, r, z]) => G(cap(.06, .3, '#b98b6d', [x, .2, z]), sph(r, r > .45 ? C.leaf : C.green, [x, .3 + r, z]))))},
  wheel: {cam: [2.3, 1.7, 6.4], y: 1.45, f: () => at(G(tor(1.25, .19, C.navy, null, null, undefined, dark), tor(1.25, .2, C.teal, null, [0, 0, P * .1], P * .28), tor(1.25, .2, C.teal, null, [0, 0, P * .62], P * .28), sph(.42, C.white, [0, 0, .04], [1, 1, .5]), sph(.2, C.sun, [0, 0, .24], [1, 1, .4]), box(1.0, .32, .16, .08, C.white, [.72, .03, 0]), box(1.0, .32, .16, .08, C.white, [-.72, .03, 0]), box(.34, 1, .16, .08, C.white, [0, -.72, 0])), [0, 1.48, 0], [-.22, -.25, .12])},
  phone: {cam: [2.4, 1.6, 6.4], y: 1.45, f: () => G(at(G(box(1.42, 2.8, .2, .2, C.coral, null), box(1.28, 2.66, .06, .17, '#e6f7f8', [0, 0, .09], null, {roughness: .2, clearcoat: 1}), box(.42, .09, .03, .04, C.navy, [0, 1.16, .125]), sph(.34, C.sun, [0, .32, .11], [1, 1, .3], {emissive: '#ffb52e', emissiveIntensity: .2}), ext(shape([[-.6, -1.2], [-.62, -.25], [-.3, -.1], [0, -.3], [.3, -.45], [.62, -.25], [.6, -1.2], [0, -1.24]]), .05, .015, C.teal, [0, 0, .12]), ext(shape([[-.6, -1.22], [-.62, -.75], [-.2, -.6], [.2, -.8], [.62, -.7], [.6, -1.22], [0, -1.26]]), .06, .02, C.deep, [0, 0, .135])), [0, 1.44, 0], [-.12, .02, .07]))},
  laptop: {cam: [2.6, 2.6, 6.4], y: .95, f: () => at(G(box(3.1, .16, 2.05, .08, C.white, [0, .1, .3]), [0, 1, 2, 3].map(j => [...Array(10 - (j === 3 ? 4 : 0))].map((_, i) => box(.21, .07, .19, .03, C.mint, [(i - (j === 3 ? 2.5 : 4.5)) * .26, .19, -.32 + j * .25]))), box(.95, .03, .5, .015, C.grey, [0, .19, .96]), at(G(box(3.1, 2, .13, .1, C.teal, [0, 1, 0]), box(2.86, 1.76, .05, .06, '#f3fbfb', [0, 1, .06], null, {roughness: .2, clearcoat: 1}), tube([[-1.1, .55, .11], [-.6, .95, .11], [-.15, .78, .11], [.45, 1.25, .11], [1.05, 1.55, .11]], .055, C.coral), sph(.12, C.sun, [1.05, 1.55, .12]), [0, 1, 2, 3].map(i => box(.24, .22 + i * .1, .05, .02, C.mint, [-.95 + i * .5, .33 + i * .05, .09]))), [0, .14, -.72], [-.28, 0, 0])), [0, 0, 0], [0, -.35, 0])},
  glasses: {cam: [1.6, 1.8, 5.6], y: .62, f: glasses},
  ball: {cam: [2.2, 1.7, 6], y: 1.05, f: () => at(ball(), [0, 1.2, 0], [.35, .5, .1], 1.2)},
  star: {cam: [2, 1.5, 6.2], y: 1.35, f: () => G(at(starO(C.sun, {emissive: '#ffb52e', emissiveIntensity: .08}), [0, 1.42, 0], [-.05, -.25, .08]), at(starO(C.coral), [1.45, .5, .5], [0, -.3, -.2], .34), at(starO(C.teal), [-1.5, .42, .6], [0, .2, .2], .27))},
  heart: {cam: [2, 1.5, 6.2], y: 1.3, f: () => G(at(ext(shape([[0, -1.25], [.75, -.55], [1.28, .15], [1.22, .8], [.7, 1.1], [.22, .92], [0, .6], [-.22, .92], [-.7, 1.1], [-1.22, .8], [-1.28, .15], [-.75, -.55]]), .95, .44, '#ff8f80', null, null, {roughness: .4}), [0, 1.34, 0], [-.05, -.3, .06]), at(ext(shape([[0, -1.25], [.75, -.55], [1.28, .15], [1.22, .8], [.7, 1.1], [.22, .92], [0, .6], [-.22, .92], [-.7, 1.1], [-1.22, .8], [-1.28, .15], [-.75, -.55]]), .95, .44, C.peach), [1.5, .45, .7], [0, -.3, -.2], .32))},
  /* погода дня */
  sun: {sm: 1, cam: [.8, .5, 6], y: 0, float: 1, f: () => at(G(sunO(.82), rays(1.24, 8, C.sun)), null, [-.05, -.2, .1])},
  suncloud: {sm: 1, cam: [.6, .5, 6], y: 0, float: 1, f: () => G(at(G(sunO(.72), rays(1.07, 8, C.sun)), [.45, .38, -.5]), at(cloud(C.white, 1), [-.15, -.35, .4]))},
  cloud: {sm: 1, cam: [.6, .5, 6], y: 0, float: 1, f: () => G(at(cloud('#dcecef', .8), [.45, .42, -.5]), at(cloud(C.white, 1.06), [-.1, -.12, .3]))},
  rain: {sm: 1, cam: [.6, .4, 6], y: 0, float: 1, f: () => G(at(cloud('#cfe4e9', 1.08), [0, .42, 0]), drop(C.teal, [-.68, -.68, .2], .62), drop(C.teal, [.02, -.95, .3], .72), drop(C.teal, [.68, -.66, .2], .62))},
  storm: {sm: 1, cam: [.6, .4, 6], y: 0, float: 1, f: () => G(at(cloud('#8fb0ba', 1.1), [0, .45, 0]), at(ext(poly([[.18, .75], [-.5, -.12], [-.06, -.12], [-.28, -.95], [.5, .1], [.06, .1], [.42, .75]]), .34, .09, C.sun, null, null, {emissive: '#ffb52e', emissiveIntensity: .15}), [.05, -.62, .35], [0, -.15, 0], .9))},
  /* показатели */
  scale: {sm: 1, cam: [1.4, 3.6, 5], y: .3, f: () => at(G(box(2.5, .42, 2.3, .2, C.white, [0, .22, 0]), box(2.2, .06, 2, .03, C.mint, [0, .44, 0]), cyl(.52, .12, .05, C.teal, [0, .5, -.52]), cyl(.42, .05, .02, C.white, [0, .57, -.52]), box(.06, .05, .34, .02, C.coral, [.06, .62, -.6], [0, -.5, 0])), null, [0, -.35, 0])},
  shoe: {sm: 1, cam: [1.4, 1.7, 5.6], y: .66, f: shoe},
  moon: {sm: 1, cam: [.8, .5, 6], y: 0, float: 1, f: () => G(at(crescent(C.sun, {emissive: '#ffb52e', emissiveIntensity: .1}), [-.1, 0, 0], [0, -.25, .35]), at(starO(C.white), [.72, .42, .2], [0, -.2, .2], .32), at(starO(C.teal), [.5, -.42, .3], [0, -.2, -.1], .2))},
  dumbbell: {sm: 1, cam: [1.7, 1.9, 5.6], y: .62, f: () => at(G(cyl(.13, 1.7, .05, C.grey, null, [0, 0, P / 2]), [1, -1].map(s => [cyl(.62, .34, .13, C.teal, [s * .68, 0, 0], [0, 0, P / 2]), cyl(.46, .3, .12, C.coral, [s * 1.0, 0, 0], [0, 0, P / 2]), cyl(.17, .24, .07, C.white, [s * 1.22, 0, 0], [0, 0, P / 2])])), [0, .62, 0], [0, .45, 0], 1.12)},
  book: {sm: 1, cam: [1.8, 2.4, 5.4], y: .55, f: () => G(at(G(box(2.1, .1, 1.5, .05, C.teal, [0, .06, 0]), box(1.98, .34, 1.38, .06, C.white, [.02, .27, 0]), box(2.1, .1, 1.5, .05, C.teal, [0, .48, 0]), box(.12, .5, 1.5, .05, C.deep, [-1.02, .27, 0])), null, [0, .3, 0]), at(G(box(1.8, .09, 1.3, .04, C.coral, [0, .06, 0]), box(1.7, .28, 1.2, .05, C.white, [.02, .23, 0]), box(1.8, .09, 1.3, .04, C.coral, [0, .4, 0]), box(.11, .42, 1.3, .05, '#f58069', [-.88, .23, 0]), box(.2, .03, .5, .01, C.sun, [.5, .22, .8])), [.05, .54, 0], [0, -.25, 0]))},
  scroll: {sm: 1, cam: [1.2, 1.2, 5.8], y: 1.1, f: () => at(G(box(1.5, 1.75, .08, .03, C.white, [0, 0, 0]), cyl(.2, 1.85, .08, C.peach, [0, .95, .08], [0, 0, P / 2]), cyl(.2, 1.85, .08, C.peach, [0, -.95, .08], [0, 0, P / 2]), [1, -1].map(s => [sph(.15, C.coral, [s * .98, .95, .08]), sph(.15, C.coral, [s * .98, -.95, .08])]), [.95, .75, .9, .5].map((w, i) => box(w, .1, .05, .045, i === 3 ? C.coral : C.teal, [-.5 + w / 2, .48 - i * .28, .05]))), [0, 1.18, 0], [-.05, -.35, .06])},
  /* шапки разделов */
  peak: {cam: [1.8, 1.6, 6.6], y: 1.25, f: () => G(lathe([[1.55, 0], [1.3, .22], [.8, 1.15], [.42, 1.95], [.18, 2.25], [0, 2.3]], C.teal, [0, 0, 0]), lathe([[.62, 1.42], [.66, 1.5], [.44, 1.95], [.2, 2.28], [0, 2.34]], C.white, [0, .01, 0]), lathe([[1, 0], [.8, .2], [.4, .85], [.15, 1.2], [0, 1.25]], '#7fcbd4', [1.25, 0, .5]), lathe([[.9, 0], [.7, .15], [.35, .65], [.12, .92], [0, .96]], C.mint, [-1.25, 0, .6]), cyl(.045, 1.1, .02, C.navy, [0, 2.75, 0]), ext(shape([[0, 0], [.4, .06], [.85, -.02], [.72, .27], [.86, .56], [.4, .62], [0, .55]]), .1, .04, C.coral, [.05, 2.68, 0], [0, -.2, 0]), [[1.75, 1.0], [-1.7, 1.25], [.35, 1.6]].map(([x, z]) => sph(.22, C.leaf, [x, .18, z])))},
  balloon: {cam: [1.4, 1.4, 6.8], y: 1.6, f: () => { const cols = [C.coral, C.white, C.coral, C.white, C.coral, C.white, C.coral, C.white]; const pts = [[.22, 0], [.5, .35], [1.02, 1.1], [1.18, 1.7], [.95, 2.35], [.45, 2.72], [0, 2.8]], cr = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], 0)), false, 'centripetal').getPoints(50).map(v => new THREE.Vector2(Math.max(0, v.x), v.y)); return G(at(G(cols.map((c, i) => { const m = M(new THREE.LatheGeometry(cr, 14, i / 8 * P * 2, P / 4), c); m.material = mat(c, {side: THREE.DoubleSide}); return m; }), tor(.24, .05, C.sun, [0, 0, 0], [P / 2, 0, 0]), [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => cap(.018, .4, C.navy, [x * .17, -.25, z * .17])), box(.52, .4, .52, .1, '#e2a878', [0, -.62, 0]), box(.58, .1, .58, .05, C.sun, [0, -.42, 0])), [0, 1.02, 0]), at(cloud(C.white, .5), [-1.35, .75, .5]), at(cloud(C.white, .42), [1.4, 1.7, -.2])); }},
  sprout: {cam: [1.4, 1.7, 6.2], y: 1.2, f: () => G(lathe([[0, 0], [.6, 0], [.68, .06], [.86, .95], [.84, 1]], C.peach), cyl(.98, .28, .1, C.coral, [0, .98, 0]), cyl(.84, .1, .04, '#a9826c', [0, 1.1, 0]), tube([[0, 1.05, 0], [.04, 1.5, 0], [0, 2.05, 0]], .07, C.leaf), at(ext(leafG, .16, .07, C.green), [0, 1.7, 0], [.1, -.3, -1.05], .95), at(ext(leafG, .16, .07, C.leaf), [0, 1.55, 0], [.1, .3, 1.1], .8), at(ext(leafG, .15, .07, '#a6dcb4'), [0, 2, 0], [-.1, -.3, .1], .68))},
  coins: {cam: [1.7, 2.2, 6.4], y: 1.0, f: () => G([0, 1, 2, 3, 4].map(i => coin([-.55 + (i % 2) * .06, .14 + i * .28, -.25], [0, 0, 0])), [0, 1].map(i => coin([1.2, .14 + i * .28, .35])), at(G(cyl(1.05, .28, .1, C.sun, null, [P / 2, 0, 0]), tor(.84, .05, '#f5b93a', [0, 0, .14]), at(tenge(.78, '#f0a92a'), [0, .04, .16])), [.75, 1.6, .75], [-.12, -.3, .1], .92))},
  diary: {cam: [1.7, 2.3, 6.2], y: 1.05, f: () => G(at(G(box(2, 2.6, .12, .1, C.teal, [0, 0, -.2]), box(1.84, 2.44, .3, .06, C.white, [.03, 0, 0]), box(2, 2.6, .12, .1, C.teal, [0, 0, .2]), box(1.2, .5, .05, .05, C.white, [.12, .55, .26]), box(.8, .08, .04, .03, C.coral, [.12, .55, .29]), [...Array(6)].map((_, i) => tor(.19, .045, C.navy, [-.98, -1 + i * .4, 0], [P / 2, 0, 0])), box(.22, .5, .05, .02, C.sun, [.6, -1.35, .02])), [-.1, 1.42, 0], [-.18, -.38, .06]), at(G(cyl(.15, 1.7, .03, C.sun, [0, 0, 0], null, null, .15, 6), lathe([[.15, 0], [.05, .3], [0, .36]], C.peach, [0, .85, 0]), sph(.05, C.navy, [0, 1.17, 0]), cyl(.155, .2, .05, C.coral, [0, -.9, 0])), [1.35, .95, .75], [.1, 0, -.32]))}
};
