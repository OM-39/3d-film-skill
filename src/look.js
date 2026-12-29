// Light, sky and surfaces. look 'boxes' = flat grey light for the draft, look 'real' = the finished look.
import * as THREE from 'three';
import { V, random } from './util.js';
const TIMES = {
  night: { top: '#070d2b', low: '#2b2f66', light: '#9db4ff', power: 2.2, dir: [5, 9, 5], sky: '#5364b0', ground: '#2a2440', fill: 1.5, exposure: 1.2 },
  morning: { top: '#6fb2dc', low: '#fbe2b8', light: '#ffd9a0', power: 3.4, dir: [-9, 5, 4], sky: '#bfe0f5', ground: '#a88b6c', fill: 1.1, exposure: .95 },
  noon: { top: '#4a9bd8', low: '#d8ecf5', light: '#fff4e0', power: 3.8, dir: [3, 12, 5], sky: '#cfe8fa', ground: '#b09a7c', fill: 1.2, exposure: .9 },
  evening: { top: '#5a3b7c', low: '#ff9a5c', light: '#ff9a52', power: 3, dir: [-10, 3, -5], sky: '#c98aa8', ground: '#6b4038', fill: .9, exposure: 1 }
};
export function setLight(scene, renderer, look, time, center = V()) {
  if (look === 'boxes') {
    scene.background = new THREE.Color('#aeb2b6'); scene.add(new THREE.HemisphereLight('#ffffff', '#8a8a8a', 2.6));
    const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(-4, 10, 6); scene.add(d); return { sun: d };
  }
  const q = TIMES[time]; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = q.exposure;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { a: { value: new THREE.Color(q.top) }, b: { value: new THREE.Color(q.low) } },
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b; varying vec3 p; void main(){ float h=clamp(normalize(p).y*1.6+.08,0.,1.); gl_FragColor=vec4(mix(b,a,pow(h,.6)),1.); \n#include <colorspace_fragment>\n }' }));
  scene.add(dome); scene.fog = new THREE.Fog(q.low, 25, 160); scene.add(new THREE.HemisphereLight(q.sky, q.ground, q.fill));
  const sun = new THREE.DirectionalLight(q.light, q.power); sun.position.copy(center).add(V(...q.dir)); sun.target.position.copy(center); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; const s = sun.shadow.camera; s.left = s.bottom = -14; s.right = s.top = 14; s.near = .5; s.far = 60;
  scene.add(sun, sun.target); return { sun, dome };
}
// a wall, floor or cloth with stains and small dents, drawn by code
export function surface(color, { seed = 1, rough = .9, dirt = .35, repeat = 1, tiles = 0, bump = 1 } = {}) {
  const N = 1024, cv = document.createElement('canvas'), hv = document.createElement('canvas'); cv.width = cv.height = hv.width = hv.height = N; const c = cv.getContext('2d'), h = hv.getContext('2d'), r = random(seed);
  c.fillStyle = color; c.fillRect(0, 0, N, N); h.fillStyle = '#808080'; h.fillRect(0, 0, N, N);
  for (let i = 0; i < 260; i++) { const x = r() * N, y = r() * N, z = 20 + r() * 190, g = c.createRadialGradient(x, y, 0, x, y, z), k = r() > .5 ? '255,240,215' : '20,12,8', a = dirt * .16 * r(); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); for (const dx of [-N, 0, N]) { c.save(); c.translate(dx, 0); c.fillStyle = g; c.fillRect(x - z, y - z, z * 2, z * 2); c.restore(); } }
  for (let i = 0; i < 9000; i++) { const x = r() * N, y = r() * N, z = 1 + r() * 3, k = r() > .5 ? 255 : 0; c.fillStyle = `rgba(${k},${k},${k},${dirt * .1})`; c.fillRect(x, y, z, z); h.fillStyle = `rgba(${k},${k},${k},.13)`; h.fillRect(x, y, z, z); }
  if (tiles) { const w = N / tiles; for (let i = 0; i < tiles; i++) for (let j = 0; j < tiles; j++) { c.fillStyle = `rgba(${r() > .5 ? '255,235,210' : '10,8,14'},${r() * .1})`; c.fillRect(i * w, j * w, w, w); } for (let i = 0; i < tiles; i++) { for (const [q, f, l] of [[c, 'rgba(15,10,12,.55)', 5], [h, '#202020', 8]]) { q.fillStyle = f; q.fillRect(i * w, 0, l, N); q.fillRect(0, i * w, N, l); } } }
  const T = (e, col) => { const t = new THREE.CanvasTexture(e); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8; if (col) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return new THREE.MeshStandardMaterial({ map: T(cv, true), bumpMap: T(hv), bumpScale: bump, roughness: rough });
}
export const plain = (color, rough = .75, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, ...more });
// a soft round glow that always faces the camera
export function glow(color, size) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); return s;
}
// a warm lamp: put it about 1 meter from what matters. power 2 to 12 is normal
export function lamp(color = '#ffb060', power = 5, far = 8, shadow = true) { const l = new THREE.PointLight(color, power, far, 2); l.castShadow = shadow; if (shadow) { l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 4; l.shadow.bias = -.003; l.shadow.normalBias = .002; l.shadow.camera.near = .04; } return l; }
