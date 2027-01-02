import { existsSync } from 'node:fs';
import { Config } from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setOverwriteOutput(true);
// Lo que pide Instagram: MP4 con H.264 y color normal de video.
Config.setCodec('h264');
Config.setCrf(17);
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setVideoImageFormat('png'); // sin pérdida: los degradados oscuros se ensucian con JPEG

// Remotion baja su propio Chrome. En la nube de Claude esa descarga está bloqueada y se usa el que ya viene.
const navegador = process.env.REELS_NAVEGADOR ?? '/opt/pw-browsers/chromium';
if (existsSync(navegador)) {
  Config.setBrowserExecutable(navegador);
  Config.setChromeMode('chrome-for-testing');
}
