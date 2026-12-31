// Servidor de pruebas: entrega app/ y simula la nube (Supabase) en memoria, con las mismas reglas de esquema.sql
// que pueden rechazar una serie. Nada sale a internet ni toca datos reales. Lo usa probar_app.cjs.
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const USUARIO = '11111111-1111-1111-1111-111111111111';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
const entero = (v, a, b) => v == null || (Number.isInteger(v) && v >= a && v <= b);
// Columnas de la tabla series según esquema.sql: la nube rechaza la fila entera si trae otra
const COL_SERIE = new Set([...fs.readFileSync(path.join(__dirname, '../../supabase/esquema.sql'), 'utf8').match(/create table if not exists public\.series \(([\s\S]*?)\n\);/)[1].matchAll(/^  (\w+)/gm)].map(m => m[1]));
const serieValida = f => Object.keys(f).every(c => COL_SERIE.has(c)) && entero(f.reps, 0, 32767) && entero(f.rir, 0, 10) && (f.peso == null || (f.peso >= 0 && f.peso < 10000));

async function crear(app) {
  const T = { rutinas: new Map(), sesiones: new Map(), series: new Map(), ajustes: new Map() };
  const ctl = { fallar: {}, colgarApp: false, pedidos: [], errores: [], version: 'prueba-1', avisos: { plan: [], vivo: [], prueba: [], aparatos: [] }, falta: null, mudada: false };
  // 12 semanas de ejemplo, las mismas del artefacto
  const guardado = {}, w = {};
  vm.runInNewContext(fs.readFileSync(path.join(app, 'datos-demo.js'), 'utf8'), { window: w, crypto: crypto.webcrypto, setTimeout, console,
    localStorage: { getItem: k => guardado[k] ?? null, setItem: (k, v) => { guardado[k] = v; }, removeItem: k => { delete guardado[k]; } } });
  await w.crearDatosDemo();
  const demo = JSON.parse(Object.values(guardado)[0]), hace = Date.now() - 3600e3; let n = 0;
  // Escritas hace un mes: el entrenamiento de hoy es de las 8:10, y antes de esa hora quedaba escrito «en el futuro». Como gana lo más
  // nuevo, lo que una prueba borraba volvía solo al sincronizar, según la hora en que corriera (2026-12-31)
  const viejo = new Date(Date.now() - 30 * 864e5).toISOString();
  for (const t of ['rutinas', 'sesiones', 'series']) for (const f of Object.values(demo[t])) T[t].set(f.id, { ...f, creado_en: viejo, actualizado_en: viejo, user_id: USUARIO, servidor_en: new Date(hace + n++).toISOString() });

  const nube = http.createServer((q, r) => {
    let b = ''; q.on('data', x => { b += x; }); q.on('end', () => {
      const u = new URL(q.url, 'http://x'), t = u.pathname.split('/').pop(), cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*', 'Content-Type': 'application/json' };
      if (q.method === 'OPTIONS') { r.writeHead(204, cab); return r.end(); }
      ctl.pedidos.push(`${q.method} ${t}`);
      const dar = (s, o) => { r.writeHead(s, cab); r.end(o == null ? '' : JSON.stringify(o)); };
      if (ctl.fallar[`${q.method} ${t}`]) return dar(ctl.fallar[`${q.method} ${t}`], { message: 'fallo simulado' });
      if (t === 'anotar_error') { ctl.errores.push(JSON.parse(b)); return dar(204); }
      if (t === 'avisos') return dar(200, { publica: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4' });
      if (t === 'guardar_avisos') { const { lista, grupo } = JSON.parse(b); ctl.avisos[grupo] = lista; return dar(200, lista.length); }
      if (t === 'guardar_aparato') { ctl.avisos.aparatos.push(JSON.parse(b).endpoint); return dar(204); }
      if (t === 'quitar_aparato') { const e = JSON.parse(b).endpoint; ctl.avisos.aparatos = ctl.avisos.aparatos.filter(x => x !== e); return dar(204); }
      if (!T[t]) return dar(200, []);
      if (q.method === 'POST') {
        const filas = JSON.parse(b);
        if (t === 'series' && !filas.every(serieValida)) return dar(400, { message: 'serie fuera de rango' });
        filas.forEach(f => T[t].set(f.id, { ...(T[t].get(f.id) || {}), ...f, user_id: USUARIO, servidor_en: new Date().toISOString() }));
        return dar(201);
      }
      const desde = (u.searchParams.get('servidor_en') || '').slice(3), salto = +u.searchParams.get('offset'), max = +u.searchParams.get('limit');
      dar(200, [...T[t].values()].filter(f => !desde || f.servidor_en > desde).sort((a, z) => a.servidor_en < z.servidor_en ? -1 : 1).slice(salto, salto + max));
    });
  });
  await new Promise(ok => nube.listen(0, '127.0.0.1', ok));
  const sitio = http.createServer((q, r) => {
    if (ctl.colgarApp) return; // señal con barras pero sin datos: nunca responde
    const ruta = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = path.join(app, ruta === '/' ? 'index.html' : ruta);
    if (ruta === '/config.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(`window.GYM_CONFIG = { url: 'http://localhost:${nube.address().port}', clave: 'prueba' };`); }
    if (ctl.mudada && !ruta.startsWith('/nueva')) { r.writeHead(301, { Location: '/nueva/' }); return r.end(); }
    if (ruta === '/nueva/') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<h1 id=nueva>Dirección nueva</h1>'); }
    if (ruta === `/${ctl.falta}`) { r.writeHead(503); return r.end(); }
    if (!f.startsWith(app) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(/(index\.html|sw\.js)$/.test(f) ? fs.readFileSync(f, 'utf8').replaceAll('__VERSION__', ctl.version) : fs.readFileSync(f));
  });
  await new Promise(ok => sitio.listen(0, '127.0.0.1', ok));
  return { T, ctl, url: `http://localhost:${sitio.address().port}/`, cerrar() { for (const s of [nube, sitio]) { s.closeAllConnections(); s.close(); } } };
}
module.exports = { crear, USUARIO };
