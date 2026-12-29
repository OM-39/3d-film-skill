// THE FILM. Build the world once, then draw(t) puts everything in its place for film second t.
// Rule: draw(t) must give the same picture for the same t, whatever was drawn before.
import * as THREE from 'three';
import { V, mix, mixV, soft, wobble, random } from './util.js';
import { setLight, surface, plain, glow, lamp } from './look.js';
import { person } from './people.js';
import { STORY } from './story.js';

export function makeFilm({ scene, camera, renderer, look }) {
  const real = look === 'real', C = V(0, .5, 0); setLight(scene, renderer, look, 'night', C);
  const grey = c => new THREE.MeshLambertMaterial({ color: c }), mat = (r, c) => real ? r() : grey(c);
  const box = (w, h, d, m, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.copy(p); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  // ---- the lane: floor, two rows of houses, doors, steps
  const floor = mat(() => surface('#6a5a4c', { seed: 2, tiles: 6, repeat: 5, bump: 3 }), '#9a9ea1'), walls = ['#a4683f', '#3f7a78', '#9a7b4a', '#7b4a5c'].map((c, i) => mat(() => surface(c, { seed: 5 + i, dirt: .7, bump: 2 }), '#8f9396')), wood = mat(() => surface('#3c2a20', { seed: 11, dirt: .5 }), '#777b7e'), stone = mat(() => surface('#8c8074', { seed: 13, dirt: .6, bump: 3 }), '#85898c');
  const gr = box(30, .2, 40, floor, V(0, -.1, -10)); gr.castShadow = false;
  const doors = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = 2 - i * 3.4, h = 4 + ((i * 37 + (s > 0 ? 5 : 0)) % 7) * .35; box(3, h, 3.3, walls[(i + (s > 0 ? 2 : 0)) % 4], V(s * 3.7, h / 2, z)); box(.12, 2.1, 1.05, wood, V(s * 2.17, 1.2, z)); box(.5, .16, 1.5, stone, V(s * 1.95, .08, z)); box(.16, .7, .7, wood, V(s * 2.17, 2.95, z + .1)); doors.push(V(s * 1.9, .16, z + .5)); }
  // ---- a clay lamp (diya) with a flame. power 0 = out
  const clay = mat(() => surface('#9c4f2c', { seed: 21, dirt: .5 }), '#e02418'), diya = p => { const g = new THREE.Group(); g.position.copy(p); scene.add(g); const b = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.035, 0], [.05, .008], [.075, .034], [.078, .038], [.07, .036], [.045, .014], [0, .01]].map(q => new THREE.Vector2(...q)), 40), clay); b.castShadow = b.receiveShadow = true; g.add(b); const wick = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .03, 8), grey('#2a1c14')); wick.position.set(0, .035, .045); g.add(wick);
    const f = new THREE.Group(); f.position.set(0, .046, .045); g.add(f); const shape = new THREE.LatheGeometry([[0, 0], [.009, .006], [.0125, .018], [.009, .036], [.004, .052], [0, .062]].map(q => new THREE.Vector2(...q)), 20), fire = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ color: real ? new THREE.Color(3.2, 1.7, .5) : '#e02418' })); f.add(fire); let gl; if (real) { gl = glow('#ff9a3c', .5); gl.position.y = .03; f.add(gl); }
    return { g, flame(t, k, lean = 0, seed = 0) { f.visible = k > .02; const w = wobble(t * 1.6, seed); f.scale.set(.8 + k * .3, Math.max(.05, k * (1 + w * .12)), .8 + k * .3); f.rotation.z = -lean * .95 - w * .06; if (gl) gl.scale.setScalar(.12 + .42 * k); } }; };
  const D = V(0, .3, 0); box(.62, .4, .5, stone, V(0, .1, 0)); box(.74, .07, .62, stone, V(0, .015, 0)); const hero = diya(D), others = [2, 8, 3, 9, 4, 10].map(i => diya(doors[i]));
  const fireLight = real ? lamp('#ff9c45', 1, 9) : null, far = real ? others.map((o, i) => { const l = lamp('#ff9c45', 0, 6, false); l.position.copy(o.g.position).add(V(-Math.sign(o.g.position.x) * .15, .22, 0)); scene.add(l); return l; }) : []; if (fireLight) scene.add(fireLight);
  const girl = person({ skin: '#8f5b3b', top: '#c2407a', bottom: '#5a2f6a', longHair: true, size: .8, seed: 4, look }); scene.add(girl);
  const S = STORY.shots, inShot = t => S.find(s => t < s.to) || S.at(-1);
  const see = (p, l, fov = 35) => { camera.position.copy(p); camera.fov = fov; camera.up.set(0, 1, 0); camera.lookAt(l); camera.updateProjectionMatrix(); };

  return {
    draw(t) {
      const n = inShot(t).n, wind = soft(4.1, 4.9, t) * (1 - soft(6, 7, t));                    // 0 to 1
      const life = n === 1 ? 1 : n === 2 ? mix(1, .3, soft(4.2, 5.4, t)) + .75 * soft(6.4, 7.6, t) : 1.05 + .55 * soft(8.2, 9.4, t); // how strong the flame is
      hero.flame(t, life, wind * (1 + wobble(t * 3, 2) * .25));
      if (fireLight) { fireLight.position.copy(D).add(V(wind * .03, .2, .1)); fireLight.intensity = life * (.62 + wobble(t * 2.2, 3) * .045); }
      others.forEach((o, i) => { const k = n === 3 ? soft(8.5 + i * .35, 8.95 + i * .35, t) : 0; o.flame(t, k * 1.1, 0, i + 5); if (far[i]) far[i].intensity = k * 1.5; });
      girl.visible = n > 1;
      if (n === 2) { const u = soft(4.8, 6.2, t), hx = mix(.34, .098, u); girl.pose({ at: V(0, 0, -.62), sit: .56, lean: mix(.1, .42, u), handL: V(-hx, D.y + mix(-.02, .012, u), -.035), handR: V(hx, D.y + mix(-.02, .012, u), -.035), palmL: V(1, 0, .15), palmR: V(-1, 0, .15), footL: V(-.16, 0, -.34), footR: V(.16, 0, -.34), look: D.clone().add(V(0, .05, .05)), eyes: .72, smile: mix(-.3, .7, soft(6.6, 7.6, t)), curl: .32 }); }
      if (n === 3) { const u = soft(8.9, 10.2, t); girl.pose({ at: V(-.12, 0, -.66), sit: .56, lean: .1, handL: V(-.24, .36, -.24), handR: V(.14, .36, -.24), footL: V(-.22, 0, -.36), footR: V(.1, 0, -.36), look: mixV(V(0, .4, .1), V(1.5, 1, 1.2), u), smile: .9, curl: .5 }); }
      if (n === 1) see(mixV(V(.55, .75, 2.6), V(.32, .55, 1.5), soft(0, 4, t)), V(0, .36, 0), 32);
      if (n === 2) see(mixV(V(.42, .62, 1.55), V(.3, .56, 1.3), soft(4, 8, t)), V(0, .5, -.2), 34);
      if (n === 3) see(mixV(V(.35, .8, 2.3), V(.5, 1.75, 4.3), soft(8, 11.4, t)), mixV(V(0, .5, 0), V(0, .85, -2.5), soft(8, 11.4, t)), 42);
    },
    // words over the picture: { text, show 0-1, black 0-1 }
    over(t) { return { text: STORY.title, show: soft(10.6, 11.1, t), black: 1 - soft(0, .35, t) }; }
  };
}
