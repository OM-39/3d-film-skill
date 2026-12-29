// One person, 1.65 m tall at size 1. Feet at y = 0, face towards +z.
// p.pose({ at, turn, handL, handR, footL, footR, look, lean, sit, eyes, smile, curl }) every frame. Places are in world meters.
import * as THREE from 'three';
import { V, clamp, random } from './util.js';
import { plain } from './look.js';
const UP = V(0, 1, 0);
export function person({ skin = '#8a5638', top = '#2f8f7f', bottom = '#34405e', hair = '#17110f', size = 1, longHair = false, seed = 1, look = 'real' } = {}) {
  const g = new THREE.Group(), boxes = look === 'boxes', M = c => boxes ? new THREE.MeshLambertMaterial({ color: '#70757a' }) : plain(c, .8), SK = boxes ? M() : plain(skin, .55, { sheen: .5, sheenColor: '#ff9a6a', sheenRoughness: .5 }), TP = M(top), BT = M(bottom), HR = M(hair);
  const add = (geo, mat, par = g, p = V(), s = V(1, 1, 1)) => { const m = new THREE.Mesh(geo, mat); m.position.copy(p); m.scale.copy(s); m.castShadow = m.receiveShadow = true; par.add(m); return m; }, ball = (r, mat, par, p, s) => add(new THREE.SphereGeometry(r, 28, 20), mat, par, p, s);
  const bar = (ra, rb, mat) => { const m = add(boxes ? new THREE.BoxGeometry(ra * 1.8, 1, ra * 1.8) : new THREE.CylinderGeometry(rb, ra, 1, 18, 1), mat); m.userData.ends = boxes ? [] : [ball(ra, mat), ball(rb, mat)]; return m; };
  const place = (m, a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, .5); m.scale.y = Math.max(l, .001); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.userData.ends.forEach((e, i) => e.position.copy(i ? b : a)); };
  // elbow or knee: where two bones of length l1 and l2 meet between a and b
  const bend = (a, b, l1, l2, dir) => { const d = b.clone().sub(a); let l = d.length(); const m = (l1 + l2) * .999; if (l > m) { b.copy(a).addScaledVector(d, m / l); l = m; } d.normalize(); const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = dir.clone().addScaledVector(d, -dir.dot(d)).normalize(); return a.clone().addScaledVector(d, x).addScaledVector(n, h); };
  const body = new THREE.Group(); g.add(body);
  const chest = boxes ? add(new THREE.BoxGeometry(.38, .56, .22), TP, body, V(0, .28, 0)) : add(new THREE.LatheGeometry([[0, -.06], [.13, -.05], [.138, .1], [.132, .24], [.15, .38], [.125, .48], [.06, .54], [0, .55]].map(q => new THREE.Vector2(...q)), 32), TP, body, V(), V(1.12, 1, .74));
  const head = new THREE.Group(); body.add(head); head.position.set(0, .56, .01);
  add(new THREE.CylinderGeometry(.045, .05, .12, 16), SK, body, V(0, .56, 0)); const HC = V(0, .16, .015); let lids = [], mouth, eyes = [];
  if (boxes) { add(new THREE.BoxGeometry(.23, .28, .24), SK, head, HC); add(new THREE.BoxGeometry(.06, .05, .06), HR, head, V(0, .15, .15)); }
  else {
    ball(.125, SK, head, HC, V(.92, 1.12, .98)); ball(.085, SK, head, V(0, .085, .035), V(1, .8, .95)); ball(.019, SK, head, V(0, .128, .142), V(1, .9, 1)); ball(.013, SK, head, V(0, .15, .137), V(.8, 2, .8));
    for (const s of [-1, 1]) {
      ball(.03, SK, head, V(s * .118, .148, 0), V(.45, 1, .8)); const e = new THREE.Group(); e.position.set(s * .045, .17, .108); head.add(e); eyes.push(e);
      ball(.025, plain('#d9d2c8', .45), e); const iris = new THREE.Group(); e.add(iris); ball(.0145, plain('#1c0f0a', .2), iris, V(0, 0, .0185), V(1, 1, .6)); ball(.0032, new THREE.MeshBasicMaterial({ color: '#fff' }), iris, V(.004, .005, .0262)); e.userData.iris = iris;
      const lid = add(new THREE.SphereGeometry(.0275, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), SK, e); lids.push(lid); // rotation.x -1 = open, +.9 = shut
      const b = add(new THREE.CapsuleGeometry(.0048, .034, 6, 12), HR, head, V(s * .046, .212, .118)); b.rotation.set(.25, 0, Math.PI / 2 + s * .14); b.castShadow = false;
    }
    mouth = add(new THREE.BufferGeometry(), plain('#7a2f2a', .5), head); mouth.castShadow = false;
    const cap = add(new THREE.SphereGeometry(.128, 28, 14, 0, Math.PI * 2, 0, 1.15), HR, head, HC.clone().add(V(0, .004, -.012)), V(.94, 1.12, .98)); cap.rotation.x = -.3; const r = random(seed); for (let i = 0; i < 170; i++) { const a = r() * Math.PI * 2, h = Math.pow(r(), .8), y = 1 - h * 1.05, k = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.sin(a) * k; if (z > .42 && y < .72) continue; const p = V(Math.cos(a) * k * .121, y * .143, z * .127).add(HC).add(V(0, .006, -.006)), lock = add(new THREE.SphereGeometry(.03, 10, 8), HR, head, p, V(.75, .5, 1.35 + r() * .5)); lock.lookAt(lock.getWorldPosition(V()).add(V(Math.cos(a) * .4, -.9, z * .5 - .2))); }
    if (longHair) { let q = V(0, .1, -.12); for (let i = 0; i < 9; i++) { ball(.034 - i * .0018, HR, head, q.clone(), V(1, 1.05, .9)); q = q.add(V(0, -.042, i < 2 ? -.008 : .004)); } }
  }
  const L = { u: .26, f: .25, t: .41, s: .41 }, limbs = [-1, 1].map(s => ({ s, u: bar(.052, .043, TP), f: bar(.036, .03, SK), t: bar(.075, .058, BT), c: bar(.055, .042, BT), shoe: boxes ? add(new THREE.BoxGeometry(.09, .07, .22), HR) : ball(.05, M('#3a2a22'), g, V(), V(.85, .7, 1.9)), hand: new THREE.Group() }));
  for (const q of limbs) { g.add(q.hand); if (boxes) { add(new THREE.BoxGeometry(.08, .1, .05), SK, q.hand, V(0, .05, 0)); continue; } // hand points along +y, palm looks to +z
    ball(.036, SK, q.hand, V(0, .042, 0), V(1, 1.15, .5)); q.fingers = []; for (let i = 0; i < 5; i++) { const th = i === 4, root = new THREE.Group(); root.position.set(th ? -q.s * .03 : (i - 1.5) * .0165, th ? .028 : .076, 0); root.rotation.z = th ? q.s * .85 : -(i - 1.5) * .06; q.hand.add(root); let par = root; const j = []; for (let k = 0; k < (th ? 2 : 3); k++) { const ln = (th ? .03 : [.03, .024, .019][k]) * (i === 0 || i === 3 ? .88 : 1), b = new THREE.Group(); if (k) b.position.y = j[k - 1].userData.l; b.userData.l = ln; add(new THREE.CapsuleGeometry(.0092 - k * .0008, ln, 6, 12), SK, b, V(0, ln / 2, 0)); par.add(b); par = b; j.push(b); } q.fingers.push({ j, th }); } }
  g.scale.setScalar(size);
  const tube = sm => { const pts = [-1, -.5, 0, .5, 1].map(x => V(x * .03, .095 + (x * x - .4) * .016 * sm, .131 - x * x * .011)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .0042, 8); }; let last = null;
  const loc = p => g.worldToLocal(p.clone());
  g.pose = ({ at = V(), turn = 0, handL, handR, palmL = V(0, 0, 1), palmR = V(0, 0, 1), footL, footR, look: lk, lean = 0, sit = 0, eyes: open = 1, smile = .4, curl = .5 } = {}) => {
    g.position.copy(at); g.rotation.y = turn; g.updateMatrixWorld(true); const hip = V(0, .86 - sit, 0); body.position.copy(hip); body.rotation.x = lean; body.updateMatrixWorld(true);
    limbs.forEach((q, i) => {
      const sh = loc(body.localToWorld(V(q.s * .152, .445, 0))), hd = i ? handR : handL, h = hd ? loc(hd) : sh.clone().add(V(q.s * .07, -.49, .05)), el = bend(sh, h, L.u, L.f, V(q.s * .6, -.6, -.5)); place(q.u, sh, el); place(q.f, el, h); q.hand.position.copy(h);
      const y = h.clone().sub(el).normalize(), z = (i ? palmR : palmL).clone().addScaledVector(y, -(i ? palmR : palmL).dot(y)).normalize(), x = y.clone().cross(z); q.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); q.fingers?.forEach(f => f.j.forEach((b, k) => b.rotation.x = curl * (f.th ? .45 : .75 + k * .15)));
      const hp = hip.clone().add(V(q.s * .085, 0, 0)), ft = (i ? footR : footL) ? loc(i ? footR : footL).add(V(0, .06, 0)) : V(q.s * .1, .06, sit ? .3 : .01), kn = bend(hp, ft, L.t, L.s, V(q.s * .15, .1, 1)); place(q.t, hp, kn); place(q.c, kn, ft); q.shoe.position.copy(ft).add(V(0, -.02, .045));
    });
    head.rotation.set(0, 0, 0); if (lk) { head.updateMatrixWorld(true); const d = body.worldToLocal(lk.clone()).sub(head.position).sub(V(0, .16, 0)), yaw = clamp(Math.atan2(d.x, d.z), -1.1, 1.1), pit = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -.7, .75); head.rotation.set(pit * .8, yaw * .8, 0, 'YXZ'); eyes.forEach(e => e.userData.iris.rotation.set(pit * .25, yaw * .25, 0)); }
    lids.forEach(l => l.rotation.x = .9 - 1.9 * clamp(open)); if (mouth && last !== smile) { mouth.geometry.dispose(); mouth.geometry = tube(smile); last = smile; }
  };
  g.pose(); return g;
}
