# From boxes to a film

**Light first.** One main light, one weaker colour from the other side. `setLight(scene, renderer, look, time)` has `night`, `morning`, `noon`, `evening`. At night keep the sky blue, not black, and give the main object a warm lamp about 1 meter away. A lamp closer than 30 cm burns things white: move it or make it weaker. A picture that is too dark on a laptop is black on a phone.

**One star per picture.** The main object has the strongest colour, and nothing else has it. If the viewer needs a second to find it, change the background, the light or the camera.

**Surfaces.** No plain clean colours on big things. `surface(color, { dirt, tiles, repeat, bump })` gives stains, dust and tiles. Walls: dirt .5 to .8. Different houses: different colour and height. Small things (pots, wires, doors, steps, a cycle) make a place feel lived in. Repeat them with small changes.

**Depth.** Something near, the action in the middle, something far. Fog hides the end of the world.

**People.** Eyes tell the story: always give `look`. A blink is `eyes` from 1 to 0 to 1 in .25 s, every 3 to 5 s. Breathing is `lean + wobble(t * .5) * .01`. People move before and after the main action, never like statues. Faces need light: if a face matters, light it.

**Movement.** Nothing starts or stops at once: use `soft`. Light things are slow and turn, heavy things are fast and stop hard. Cloth, flames and leaves never stand still.

**Things that look cheap.** Everything the same size. Everything in the middle. Boxes with sharp clean edges near the camera. Grey empty floors. Shaking camera. A title for longer than 2 seconds.
