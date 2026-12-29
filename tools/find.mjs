// Finds the two programs the film needs: a browser (to draw) and FFmpeg (to join pictures into a video).
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawnSync } from 'child_process'; import { createRequire } from 'module';
export function browser() {
  const h = os.homedir(), E = process.env, win = [E['PROGRAMFILES'], E['PROGRAMFILES(X86)'], E.LOCALAPPDATA].filter(Boolean);
  const list = [E.FILM_BROWSER, ...(process.platform === 'win32' ? win.flatMap(p => [path.join(p, 'Google/Chrome/Application/chrome.exe'), path.join(p, 'Microsoft/Edge/Application/msedge.exe'), path.join(p, 'BraveSoftware/Brave-Browser/Application/brave.exe')])
    : process.platform === 'darwin' ? ['', h].flatMap(p => ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium'].map(n => `${p}/Applications/${n}.app/Contents/MacOS/${n}`))
    : ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap(n => [`/usr/bin/${n}`, `/snap/bin/${n}`]))];
  return list.find(p => p && fs.existsSync(p)) || null;
}
export function ffmpeg() {
  const works = p => p && spawnSync(p, ['-version'], { stdio: 'ignore' }).status === 0; if (works(process.env.FILM_FFMPEG)) return process.env.FILM_FFMPEG; if (works('ffmpeg')) return 'ffmpeg';
  try { const p = createRequire(import.meta.url)('ffmpeg-static'); if (works(p)) return p; } catch { } return null;
}
