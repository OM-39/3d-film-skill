// Opens the film in a page. You normally don't change this file.
import * as THREE from 'three';
import { makeFilm } from './film.js'; import { STORY } from './story.js';
const q = new URLSearchParams(location.search), look = q.get('look') || 'real', sharp = +(q.get('sharp') || 1), W = innerWidth, H = innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(sharp); renderer.setSize(W, H); renderer.shadowMap.enabled = look === 'real'; renderer.shadowMap.type = THREE.PCFShadowMap; document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, W / H, .02, 900), film = makeFilm({ scene, camera, renderer, look }), $ = i => document.getElementById(i); if (look === 'real') $('edge').hidden = false;
const draw = (t, label) => { film.draw(t); renderer.render(scene, camera); const o = film.over?.(t) || {}; $('title').textContent = o.text || ''; $('title').style.opacity = o.show || 0; $('black').style.opacity = o.black || 0; const s = STORY.shots.find(s => t < s.to) || STORY.shots.at(-1); $('tag').textContent = label ? `SHOT ${s.n}   ${t.toFixed(2)} s` : ''; };
window.FILM = { draw, story: STORY, gpu: (() => { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; })() };
if (q.has('play')) { const t0 = performance.now(), go = () => { draw((performance.now() - t0) / 1000 % STORY.seconds); requestAnimationFrame(go); }; go(); } else draw(0);
