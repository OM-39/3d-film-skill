# When something goes wrong

| What you see | What to do |
|---|---|
| `node` or `npm` is not found | Install the LTS version from https://nodejs.org, then close and open the Claude app. |
| No browser found | Install Google Chrome, or Microsoft Edge. If it is there but not found, set `FILM_BROWSER` to its full path. |
| FFmpeg not found | Run `node tools/ready.mjs` and do the FIX line. |
| Black picture | Camera inside a wall, `over()` keeps `black` at 1, or no light. Try `--look boxes` first: if boxes show, it is the light. |
| Somebody or something is missing | Not added to the scene, `visible` still false from another shot, or behind the camera. |
| Different picture for the same second | Something in `draw` uses the clock, `Math.random()` or the last frame. |
| A jump in the middle of the video | The same problem, or an object that changes place at a wrong second. Take pictures every 0.05 s there. |
| Hand does not reach | The place is farther than the arm. Move the body or the thing closer. |
| Rendering is very slow | `node tools/ready.mjs` first. Then `--workers 1` on a small computer, `--draft` for tests, and fewer lamps with shadows (each one draws the scene 6 more times). |
| The computer gets slow or the browser closes | `--workers 1`, and close other programs. |
| "Usage limit" in the Claude app | Nothing is lost. When the limit is over, open the same folder and write "continue". |
