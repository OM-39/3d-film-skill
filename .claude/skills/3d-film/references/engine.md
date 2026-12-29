# The film engine in this folder

`src/story.js` plan, times, sounds. `src/film.js` your film (replace the example). `src/people.js` a person with hands and a face. `src/look.js` light and surfaces. `src/sound.js` sounds. `src/util.js` small helpers. `tools/film.mjs` pictures, video, check. Leave `src/main.js` and `src/page.html` alone.

## Rules that keep the film safe
1. `draw(t)` depends on `t` only. No clock, no `Math.random()`, no "add a little every frame". The video is made in parts at the same time, so a frame must look right without the frames before it. Use `soft(a, b, t)` (0 to 1 between two seconds), `wobble(t, seed)` and `random(seed)`.
2. Build everything once in `makeFilm`. In `draw` only move, turn, show and hide.
3. One unit is one meter. y is up, the floor is y = 0. A door is 2 m, a table .75 m, a person 1.65 m.
4. Set everything for the current shot from its own numbers. Something hidden in shot 2 must be shown again by shot 3, in code.
5. Every group must be added: `scene.add(thing)`. A missing character is nearly always this.
6. Falling and flying things: write the path as a function of time (start, speed, half of 9.8 times t squared for a heavy fall). For paths with bends use `THREE.CatmullRomCurve3` and `getPoint(soft(a, b, t))`.
7. Things that stand on the floor go 1 or 2 cm into it, so no light shines through under them.

## Camera
`see(position, lookAt, fov)`. Move with `mixV(from, to, soft(a, b, t))`. A small fov (25 to 35) is a close, calm picture; 40 to 50 shows the place. Keep the camera .3 m or more away from walls. Stay on one side of two people who look at each other. No cut inside a shot.

## People
```js
const girl = person({ skin: '#8f5b3b', top: '#c2407a', bottom: '#5a2f6a', hair: '#17110f', size: .8, longHair: true, look }); scene.add(girl);
girl.pose({ at: V(0,0,0), turn: 0, handL: V(-.2,.9,.3), handR: V(.2,.9,.3), look: V(0,1,2), eyes: 1, smile: .5, curl: .4, lean: .1, sit: 0 });
```
Call `pose` every frame with everything that matters. `handL`, `handR`, `footL`, `footR` and `look` are places in the world; elbows and knees follow. Feet are at `at.y`. Without `turn` the person faces +z. `sit` lowers the hips in meters (sitting on the floor is about .56 at size .8): give the feet a place in front of the hips. `curl` closes the fingers: 0 flat, 1 fist. `palmL`, `palmR` say which way the palm looks. An arm reaches about .5 m x size; farther places are cut short, so check the hand really touches.
Walking: put `at` on the path, and give each foot a place that stays still while it stands and lifts 8 cm while it moves to the next step. A step is about .6 m, two steps per second.
Holding: hand and object share one place. Compute the object's place first, then give the hands places on its two sides.
Make other characters (animals, robots, toys) from spheres, capsules and `LatheGeometry`, with big eyes and one clear shape. Rounded shapes look better than boxes.

## Sound
In `story.js`: `{ s: 'wind', from: 0, to: 4, vol: .3 }` for long sounds (`wind`, `hum`), `{ s: 'drum', at: 2.5, vol: .6 }` for short ones (`low`, `drum`, `tap`, `step`, `paper`, `string`, `bell`, `bird`). `note` for `string`, `bell` and `hum` is a piano key number (60 = middle C). `pan` from -1 (left) to 1 (right). `silence: [[7.6, 8.4]]` mutes everything. A small tune: `string` notes from 62 66 69 71 74 always fit together. Give every visible action a sound, and give the background a quiet long one.
