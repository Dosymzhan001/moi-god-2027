import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
export const C = {white:'#fbfdfd', teal:'#4fb7c6', deep:'#2d7f91', mint:'#bfe4e0', sun:'#ffd05a', coral:'#ff9c86', peach:'#ffc8ae', navy:'#2c5360', green:'#8fcfa4', leaf:'#63b585', sky:'#d5f0f3', grey:'#c9dfe2'};
const cache = {};
let lite = false; export const setLite = v => { lite = v; };
export const mat = (c, o = {}) => { o = o || {}; const k = c + JSON.stringify(o); return cache[k] ||= lite ? new THREE.MeshStandardMaterial({color: c, roughness: .7, ...o}) : new THREE.MeshPhysicalMaterial({color: c, roughness: .55, clearcoat: .25, clearcoatRoughness: .5, ...o}); };
export const M = (g, c, p, r, o) => { p = p || [0, 0, 0]; r = r || [0, 0, 0]; const m = new THREE.Mesh(g, typeof c === 'string' ? mat(c, o) : c); m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; return m; };
export const G = (...a) => { const g = new THREE.Group(), b = a.flat(9).filter(Boolean); if (b.length) g.add(...b); return g; };
export const at = (o, p, r, s) => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); return o; };
export const box = (w, h, d, r, c, p, rot, o) => M(new RoundedBoxGeometry(w, h, d, lite ? (w < .3 ? 1 : 3) : 5, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), c, p, rot, o);
export const sph = (r, c, p, s, o) => { const m = M(new THREE.SphereGeometry(r, lite && r < .7 ? 24 : 40, lite && r < .7 ? 16 : 28), c, p, [0, 0, 0], o); if (s) m.scale.set(...s); return m; };
export const cap = (r, l, c, p, rot, o) => M(new THREE.CapsuleGeometry(r, l, lite ? 5 : 12, lite ? 10 : 28), c, p, rot, o);
export const tor = (R, r, c, p, rot, arc = Math.PI * 2, o) => M(new THREE.TorusGeometry(R, r, lite ? 8 : 20, lite ? 48 : 72, arc), c, p, rot, o);
/* тело вращения по точкам [радиус, высота], углы сглажены */
export const lathe = (pts, c, p, rot, o, seg = 56) => { const cr = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], 0)), false, 'centripetal'); return M(new THREE.LatheGeometry(cr.getPoints(pts.length * 10).map(v => new THREE.Vector2(Math.max(v.x, 0), v.y)), seg), c, p, rot, {side: THREE.DoubleSide, ...o}); };
/* цилиндр со скруглёнными краями */
export const cyl = (r, h, e, c, p, rot, o, r2 = r, seg = 56) => { const a = [new THREE.Vector2(0, -h / 2)]; const n = 7; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; a.push(new THREE.Vector2(r - e + Math.sin(t) * e, -h / 2 + e - Math.cos(t) * e)); } for (let i = 0; i <= n; i++) { const t = i / n * Math.PI / 2; a.push(new THREE.Vector2(r2 - e + Math.cos(t) * e, h / 2 - e + Math.sin(t) * e)); } a.push(new THREE.Vector2(0, h / 2)); return M(new THREE.LatheGeometry(a, seg), c, p, rot, o); };
export const shape = (pts, closed = true) => { const s = new THREE.Shape(); const cr = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], 0)), closed, 'centripetal'); s.setFromPoints(cr.getPoints(pts.length * 24).map(v => new THREE.Vector2(v.x, v.y))); return s; };
export const poly = pts => { const s = new THREE.Shape(); s.setFromPoints(pts.map(q => new THREE.Vector2(...q))); return s; };
export const ext = (s, d, b, c, p, rot, o) => { const g = new THREE.ExtrudeGeometry(s, {depth: Math.max(d - 2 * b, .001), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: lite ? 3 : 20, curveSegments: 24}); g.translate(0, 0, -(d - 2 * b) / 2); return M(g, c, p, rot, o); };
export const tube = (pts, r, c, p, rot, o) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), lite ? 24 : 60, r, lite ? 8 : 14), c, p, rot, o);
export const cloud = (c, s = 1, o) => at(G(sph(.62, c, [0, .1, 0], null, o), sph(.46, c, [-.62, -.06, .05], null, o), sph(.5, c, [.6, -.03, 0], null, o), sph(.34, c, [-1.02, -.18, 0], null, o), sph(.33, c, [1.02, -.18, .04], null, o), sph(.4, c, [.1, -.14, .3], null, o)), null, null, s);
