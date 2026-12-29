// Every sound is made here with numbers. No downloads. Add your own sound by adding a function to MAKE.
export const RATE = 48000; const R = RATE, TAU = Math.PI * 2;
const noise = seed => { let s = seed | 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 2147483648 - 1; }; };
const make = (sec, f) => { const o = new Float32Array(Math.round(sec * R)); for (let i = 0; i < o.length; i++) o[i] = f(i / R, i); return o; }, hz = m => 440 * 2 ** ((m - 69) / 12);
const MAKE = {
  wind: ({ len, seed }) => { const n = noise(seed); let a = 0, b = 0; return make(len, t => { const c = .012 + .02 * (.5 + .5 * Math.sin(t * .9 + seed)) + .012 * Math.sin(t * 2.3); a += c * (n() - a); b += .004 * (a - b); return (a - b) * 2.6 * (.75 + .25 * Math.sin(t * 1.3)); }); },
  low: () => make(1.6, t => Math.sin(TAU * (44 * t + 30 * (1 - Math.exp(-t * 14)) / 14)) * Math.exp(-t * 3.4) * .9),
  drum: ({ seed }) => { const n = noise(seed); return make(.6, t => Math.sin(TAU * (74 * t + 60 * (1 - Math.exp(-t * 26)) / 26)) * Math.exp(-t * 9) * .9 + n() * Math.exp(-t * 90) * .3); },
  tap: ({ seed }) => { const n = noise(seed); return make(.25, t => Math.sin(TAU * 330 * t) * Math.exp(-t * 34) * .5 + n() * Math.exp(-t * 120) * .35); },
  step: ({ seed }) => { const n = noise(seed); let a = 0; return make(.22, t => { a += .16 * (n() - a); return a * Math.exp(-t * 26) * 1.6 + Math.sin(TAU * 82 * t) * Math.exp(-t * 34) * .4; }); },
  paper: ({ seed }) => { const n = noise(seed); let a = 0; return make(.3, t => { const x = n(); a += .4 * (x - a); return (x - a) * Math.exp(-t * 15) * (1 + .7 * Math.sin(t * 170)) * .3; }); },
  string: ({ note = 62, seed }) => { const N = Math.round(R / hz(note)), n = noise(seed), b = Float32Array.from({ length: N }, n); let p = 0; return make(1.8, t => { const q = (p + 1) % N, v = b[p]; b[p] = (b[p] + b[q]) * .4985; p = q; return v * .55 * Math.min(1, t * 400); }); },
  bell: ({ note = 74 }) => make(2.6, t => [1, 2.76, 5.4].reduce((a, k, i) => a + Math.sin(TAU * hz(note) * k * t) * Math.exp(-t * (1.6 + i * 2)) / (i + 1.4), 0) * .35),
  bird: ({ seed }) => make(.5, t => { const k = (t * 6 + seed * .3) % 1; return Math.sin(TAU * (2600 + 900 * Math.sin(k * 6)) * t) * Math.sin(Math.PI * Math.min(1, k * 1.6)) ** 2 * (t < .42 ? .16 : 0); }),
  hum: ({ note = 50, len }) => make(len, t => (Math.sin(TAU * hz(note) * t) + .5 * Math.sin(TAU * hz(note + 7) * t) + .25 * Math.sin(TAU * hz(note + 12) * t + Math.sin(t * 5) * .4)) * .16)
};
export function mixSound(story) {
  const N = Math.round(story.seconds * R), L = new Float32Array(N), Q = new Float32Array(N);
  story.sounds.forEach((c, i) => {
    if (!MAKE[c.s]) throw new Error(`No sound called "${c.s}". Known: ${Object.keys(MAKE).join(', ')}`);
    const a = c.at ?? c.from ?? 0, len = c.to ? c.to - a : 0, x = MAKE[c.s]({ ...c, len, seed: i * 7919 + 17 }), v = c.vol ?? .5, pan = c.pan ?? 0, f = len ? Math.min(.35, len / 3) : .004, o = Math.round(a * R);
    for (let k = 0; k < x.length && o + k < N; k++) { const t = k / R, e = Math.min(1, t / f, (x.length / R - t) / (len ? f : .02)); L[o + k] += x[k] * v * e * Math.sqrt(.5 - pan / 2) * 1.41; Q[o + k] += x[k] * v * e * Math.sqrt(.5 + pan / 2) * 1.41; }
  });
  for (const [a, b] of story.silence || []) for (let k = Math.round(a * R); k < Math.min(N, b * R); k++) { const t = k / R, g = Math.max(0, 1 - Math.min(t - a, b - t) / .06); L[k] *= g; Q[k] *= g; }
  const end = Math.round(.5 * R); let top = 0; for (let k = 0; k < N; k++) { const g = Math.min(1, (N - k) / end); L[k] *= g; Q[k] *= g; top = Math.max(top, Math.abs(L[k]), Math.abs(Q[k])); }
  const g = top > 0 ? Math.min(3, .8 / top) : 1, buf = Buffer.alloc(44 + N * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(R, 24); buf.writeUInt32LE(R * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
  for (let k = 0; k < N; k++) { buf.writeInt16LE(Math.round(L[k] * g * 32767), 44 + k * 4); buf.writeInt16LE(Math.round(Q[k] * g * 32767), 46 + k * 4); } return buf;
}
