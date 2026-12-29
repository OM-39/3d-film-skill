// node tools/ready.mjs : is this computer ready? Prints one line per thing and what to do if something is missing.
import fs from 'fs'; import { spawnSync } from 'child_process'; import { browser, ffmpeg } from './find.mjs';
let bad = 0; const line = (ok, name, fix) => { console.log(`${ok ? 'OK     ' : 'MISSING'} ${name}${ok ? '' : `\n        FIX: ${fix}`}`); if (!ok) bad++; };
line(+process.versions.node.split('.')[0] >= 20, `Node.js ${process.versions.node}`, 'Install the LTS version from https://nodejs.org, then close and open the Claude app.');
line(['three', 'esbuild', 'puppeteer-core'].every(m => fs.existsSync(new URL(`../node_modules/${m}`, import.meta.url))), 'packages of this folder', 'run: npm install');
line(!!browser(), `browser ${browser() || ''}`, 'Install Google Chrome or Microsoft Edge. If it is in an unusual place, set FILM_BROWSER to its full path.');
line(!!ffmpeg(), `FFmpeg ${ffmpeg() || ''}`, process.platform === 'win32' ? 'run: winget install Gyan.FFmpeg   then close and open the Claude app' : 'with Homebrew: brew install ffmpeg   without Homebrew: npm install ffmpeg-static, then npm rebuild ffmpeg-static --foreground-scripts');
if (bad) { console.log(`\nNOT READY: ${bad} thing(s) missing.`); process.exit(1); }
const r = spawnSync(process.execPath, ['tools/film.mjs', 'video', '--from', '0', '--to', '1', '--draft', '--look', 'real', '--out', 'out/ready-test.mp4'], { stdio: 'inherit', cwd: new URL('..', import.meta.url) }); console.log(r.status === 0 ? '\nREADY: a 1 second test video was made: out/ready-test.mp4' : '\nNOT READY: the test video failed. Read the error above.'); process.exit(r.status ?? 1);
