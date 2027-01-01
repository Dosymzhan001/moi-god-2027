import {THREE, G} from './kit.js';
import {OBJ} from './objs.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
/* мягкий свет: среднее из многих положений ламп */
window.shoot = (name, w, h, N) => {
  const o = OBJ[name], r = window.__r ||= new THREE.WebGLRenderer({antialias: true, alpha: true});
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setSize(w, h, false); r.setClearColor(0, 0);
  const sc = new THREE.Scene(); window.__env ||= new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture; sc.environment = window.__env; sc.environmentIntensity = .42;
  const g = o.f(); sc.add(g);
  let fl; if (!o.float) { fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({color: '#1f5a68', opacity: .5})); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl); }
  const cam = new THREE.PerspectiveCamera(o.fov || (o.sm ? 32 : 30), w / h, .1, 60); cam.position.set(o.cam[0], o.cam[1] + o.y, o.cam[2]); cam.lookAt(0, o.y, 0);
  /* вписать предмет в кадр */
  g.updateMatrixWorld(true); const v = new THREE.Vector3(); cam.updateMatrixWorld(); let k = 1;
  const pts = []; g.traverse(m => { if (m.isMesh) { const p = m.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 300)); for (let i = 0; i < p.count; i += st) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld)); } });
  const bb = () => { let a = [9, 9, -9, -9]; for (const p of pts) { v.copy(p).project(cam); a = [Math.min(a[0], v.x), Math.min(a[1], v.y), Math.max(a[2], v.x), Math.max(a[3], v.y)]; } return a; };
  const pad = o.float ? .93 : .84, b = bb(), z = Math.min(2 * pad / (b[2] - b[0]), 2 * pad / (b[3] - b[1]));
  cam.setViewOffset(w, h, 0, 0, w, h); const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2 - (o.float ? 0 : .06 / z);
  cam.zoom = z; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.setViewOffset(w, h, cx * z * w / 2, -cy * z * h / 2, w, h);
  const mk = i => { const l = new THREE.DirectionalLight('#fff', i); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const s = l.shadow.camera; s.left = s.bottom = -3.6; s.right = s.top = 3.6; s.near = 1; s.far = 30; l.shadow.bias = -.0004; l.shadow.normalBias = .025; l.shadow.radius = 3; sc.add(l, l.target); l.target.position.set(0, o.y, 0); return l; };
  const key = mk(2.0), dome = mk(1.75); key.color.set('#fff3e0'); dome.color.set('#eafaff');
  const rt = new THREE.WebGLRenderTarget(w, h, {type: THREE.FloatType, samples: 4}), acc = new Float32Array(w * h * 4), buf = new Float32Array(w * h * 4);
  for (let i = 0; i < N; i++) {
    const u = (i + .5) / N, t = i * 2.39996, a = Math.sqrt(u), q = (i * .61803) % 1, q2 = (i * .75488) % 1;
    dome.position.set(Math.cos(t) * a * 12, Math.sqrt(1 - u * .97) * 12 + o.y, Math.sin(t) * a * 12);
    key.position.set(-5 + (q - .5) * 4.5, 9 + o.y, 6.5 + (q2 - .5) * 4.5);
    r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, buf); for (let j = 0; j < acc.length; j++) acc[j] += buf[j];
  }
  let ob = null; if (fl) { fl.visible = false; r.setRenderTarget(rt); r.clear(); r.render(sc, cam); ob = new Float32Array(w * h * 4); r.readRenderTargetPixels(rt, 0, 0, w, h, ob); }
  const fc = new THREE.Color('#1f5a68').toArray();
  r.setRenderTarget(null); rt.dispose(); for (const l of [key, dome]) l.shadow.map.dispose();
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), e = q => { q = Math.max(0, q); q = q > .8 ? .8 + .2 * (1 - Math.exp(-(q - .8) / .2)) : q; return 255 * (q <= .0031308 ? 12.92 * q : 1.055 * q ** (1 / 2.4) - .055); };
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = ((h - 1 - y) * w + i) * 4, d = (y * w + i) * 4; let al = acc[s + 3] / N;
    if (ob) { const ao = Math.min(1, ob[s + 3]), af = ao > .995 ? 0 : Math.max(0, (al - ao) / (1 - ao)), sm = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); }, fd = sm(Math.min(i, w - 1 - i) / (w * .2)) * sm(Math.min(y, h - 1 - y) / (h * .16)), na = Math.max(0, af - .05) * fd, cut = (1 - ao) * (af - na); for (let k = 0; k < 3; k++) acc[s + k] -= cut * fc[k] * N; al -= cut; } if (al > .002) { for (let k = 0; k < 3; k++) im.data[d + k] = e(acc[s + k] / N / al); im.data[d + 3] = al * 255; } }
  x.putImageData(im, 0, 0); return c.toDataURL('image/png');
};
window.names = Object.keys(OBJ).map(k => [k, !!OBJ[k].sm]);
