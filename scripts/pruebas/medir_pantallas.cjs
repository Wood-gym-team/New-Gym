// Fotos y medidas de las pantallas principales en tamaño de celular, con datos de ejemplo (docs/plan-diseno-movil.md).
// Uso: node scripts/pruebas/medir_pantallas.cjs <carpeta de salida> [css de prueba] [ancho] [alto]   (390 × 844 si no se dice)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { crear, USUARIO } = require('./servidor.cjs');
const [, , SALIDA, CSS, ANCHO = '390', ALTO = '844'] = process.argv;
if (!SALIDA) { console.log('Falta la carpeta de salida'); process.exit(1); }
const espera = ms => new Promise(r => setTimeout(r, ms));
// Las letras de Google se bajan con curl: el navegador de pruebas puede no tener salida a internet.
const AGENTE = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36', bajado = new Map();
const bajar = u => { if (!bajado.has(u)) bajado.set(u, execFileSync('curl', ['-sf', '-A', AGENTE, u], { maxBuffer: 5e6 })); return bajado.get(u); };
const GOOGLE_SANS = 'https://fonts.googleapis.com/css2?family=Google+Sans:wght@400..700&display=swap';
const PANTALLAS = {
  inicio: () => act('tab', 'inicio'),
  entrenamiento: () => act('tab', 'hoy'),
  editar: () => act('rutEdit', '0'),
  musculos: () => { act('edClose'); act('exTodos'); },
  ficha: () => act('exVer', 'press_banca_barra'),
  sesion: () => { S.exAcc = null; S.exTodos = false; S.exZona = null; act('rutGo', '0'); S.chosen[0] = true; render(); },
  progreso: () => { act('home'); act('tab', 'progreso'); },
  cuenta: () => act('tab', 'cuenta'),
};
const medir = () => {
  const hojas = document.querySelectorAll('.sheet-bg'), caja = hojas[hojas.length - 1] || document.body;
  const seVe = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.top < innerHeight && r.bottom > 0; };
  const tam = new Set(), letras = new Set(), w = document.createTreeWalker(caja, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const p = n.parentElement; if (!n.textContent.trim() || !p || !seVe(p) || /^(STYLE|SCRIPT)$/.test(p.tagName)) continue; const c = getComputedStyle(p); tam.add(parseFloat(c.fontSize)); letras.add(c.fontFamily.split(',')[0].replace(/"/g, '')); }
  const campos = [...caja.querySelectorAll('input:not([type=checkbox]):not([type=range]):not([type=hidden]), select, textarea')].filter(e => e.offsetParent).map(e => parseFloat(getComputedStyle(e).fontSize));
  const slot = document.querySelector('.card[data-slot]');
  return { tamaños: [...tam].sort((a, b) => a - b).join(' '), letras: [...letras].join(', '), 'campos bajo 16 px': `${campos.filter(x => x < 16).length} de ${campos.length}`,
    pantallas: +(document.documentElement.scrollHeight / innerHeight).toFixed(2), 'se sale de lado': document.documentElement.scrollWidth > innerWidth, ...(slot && !hojas.length ? { 'alto del primer ejercicio': Math.round(slot.getBoundingClientRect().height) } : {}) };
};
(async () => {
  fs.mkdirSync(SALIDA, { recursive: true });
  const s = await crear(path.join(__dirname, '../../app')), br = await chromium.launch();
  try {
    const cx = await br.newContext({ viewport: { width: +ANCHO, height: +ALTO }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block' });
    await cx.route(/raw\.github/, r => r.abort());
    await cx.route(/fonts\.(googleapis|gstatic)/, r => { const u = r.request().url(); try { r.fulfill({ status: 200, contentType: u.includes('gstatic') ? 'font/woff2' : 'text/css', headers: { 'access-control-allow-origin': '*' }, body: bajar(u) }); } catch { r.abort(); } });
    await cx.addInitScript(id => { localStorage['gym-pase'] = JSON.stringify({ access_token: 'x', refresh_token: 'y', expires_at: 4e9, usuario: { id, email: 'prueba@ejemplo.cl', nombre: 'Prueba' } }); }, USUARIO);
    const pg = await cx.newPage(); await pg.goto(s.url); await pg.waitForSelector('nav.tabs'); await pg.waitForFunction(() => HIST.length > 10);
    if (CSS) await pg.addStyleTag({ content: `@import url("${GOOGLE_SANS}");\n${fs.readFileSync(CSS, 'utf8')}` });
    await espera(900);
    for (const [k, f] of Object.entries(PANTALLAS)) {
      await pg.evaluate(f); await espera(450); await pg.evaluate(() => scrollTo(0, 0)); await espera(150);
      console.log(k.padEnd(14), JSON.stringify(await pg.evaluate(medir))); await pg.screenshot({ path: path.join(SALIDA, `${k}.png`) });
    }
  } finally { await br.close(); s.cerrar(); }
})();
