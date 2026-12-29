import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a, b, u) => a + (b - a) * u;
export const mixV = (a, b, u) => a.clone().lerp(b, u);
// 0 before a, 1 after b, soft at both ends
export const soft = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
// the same "random" numbers every time, so every render is the same film
export const random = seed => { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
// smooth wobble for flames, cloth and breathing. Never use Math.random() or the clock
export const wobble = (t, seed = 0) => Math.sin(t * 1.7 + seed * 5.1) * .5 + Math.sin(t * 3.9 + seed * 2.3) * .3 + Math.sin(t * 7.3 + seed * 8.7) * .2;
