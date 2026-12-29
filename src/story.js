// THE PLAN OF THE FILM. Everything else reads its times from here.
// This is the small example that comes with the skill. Replace it with your own story.
export const STORY = {
  title: 'EK CHHOTA DIYA',
  line: 'Ek chhota diya, jo poori gali roshan karna chahta hai, par hawa use bujha rahi hai.',
  seconds: 12,
  fps: 30,
  shots: [
    { n: 1, from: 0, to: 4, what: 'Raat, khaali gali. Ek diya seedhi pe jal raha hai. Camera 2.6 m se 1.5 m tak paas jaata hai.' },
    { n: 2, from: 4, to: 8, what: 'Hawa aati hai, lau jhukti hai. Ek ladki dono haath se use bachati hai.' },
    { n: 3, from: 8, to: 12, what: 'Lau badi hoti hai. Gali ke baaki diye ek ek karke jalte hain. Title.' }
  ],
  // Sounds are made by code (src/sound.js). at / from / to are film seconds.
  sounds: [
    { s: 'wind', from: 0, to: 4, vol: .25 }, { s: 'wind', from: 4, to: 6.6, vol: .8 }, { s: 'wind', from: 6.6, to: 12, vol: .12 },
    { s: 'low', at: 4, vol: .5 },
    ...[0, 1, 2, 3, 4, 5].map(i => ({ s: 'string', at: 8.5 + i * .35, note: [62, 66, 69, 74, 78, 81][i], vol: .5 })),
    { s: 'bell', at: 10.9, note: 74, vol: .4 }
  ],
  silence: [[7.6, 8.4]] // nothing at all plays here
};
