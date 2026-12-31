// Pruebas de lo esencial de la app en un navegador de verdad: abrir, marcar series, terminar y sincronizar.
// Uso: node scripts/pruebas/probar_app.cjs [parte del nombre]   (necesita playwright con chromium)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { crear, USUARIO } = require('./servidor.cjs');
const { medir, malos } = require('./medir_textos.cjs');
const APP = path.resolve(process.env.APP || path.join(__dirname, '../../app'));
const igual = (a, b, que) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${que}: se esperaba ${JSON.stringify(b)} y dio ${JSON.stringify(a)}`); };
const espera = ms => new Promise(r => setTimeout(r, ms));
const hasta = async (f, que) => { for (let i = 0; i < 80; i++) { if (await f()) return; await espera(100); } throw new Error(`No pasó a tiempo: ${que}`); };
const entrenar = pg => pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); });
// La app no completa el RIR ni el peso de un ejercicio nuevo: la prueba los anota (2026-12-27)
const marcar = (pg, x = {}) => pg.evaluate(x => { Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }, x); act('log'); }, x);
// en «Cámbialo por»: tocar uno muestra por qué se parece, y «Cambiar por este» lo pone
const cambiarPor = async pg => { await pg.locator('.cambia-sheet [data-a="cambiaVe"]').first().tap(); await pg.locator('.cambia-det .btn.primary').tap(); };
// Los datos de ejemplo cambian con el día y la hora (hay un entrenamiento de hoy a las 8:10): una prueba que mira «la vez anterior»
// de un ejercicio daba distinto. Esto borra lo que tiene ese ejercicio desde una fecha (2026-12-28)
const borrarDesde = (pg, ex, desde) => pg.evaluate(async ([ex, desde]) => {
  for (const x of HISTORIA.filter(x => x.ejercicio_id === ex && +new Date(x.hecha_en) >= desde)) await DB.series.borrar(x.id);
  await recargarRegistro();
}, [ex, desde]);
// Mantener apretado y arrastrar con el dedo, como en el celular. de y hasta: [x, y]; fin 'touchCancel' = lo cortó el navegador;
// medio: algo que pasa a mitad de camino
const arrastrar = async (pg, de, hasta, fin = 'touchEnd', medio = null) => {
  const c = await pg.context().newCDPSession(pg), t = (type, ...p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y]) => ({ x, y })) });
  // la pausa va con el reloj de la página: así siempre alcanza a levantarse, aunque la máquina esté cargada
  await t('touchStart', de); await pg.evaluate(() => new Promise(r => setTimeout(r, 600)));
  for (let i = 1; i <= 8; i++) { await t('touchMove', [0, 1].map(k => de[k] + (hasta[k] - de[k]) * i / 8)); await espera(18); if (medio && i === 5) await medio(); }
  await espera(60); await t(fin); await espera(450);
};
// Dónde tocar. Espera a que deje de moverse (ventana que entra, pantalla que se desliza): con la máquina cargada tarda más
// que una pausa fija, y el toque caía donde el elemento todavía no estaba.
const centro = (pg, sel, i = 0) => pg.evaluate(async ([sel, i]) => {
  const e = () => document.querySelectorAll(sel)[i], medir = () => { const r = e().getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const entra = () => document.getAnimations().some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity && a.effect.target?.contains(e()));
  let antes = medir();
  for (let k = 0; k < 80; k++) {
    await new Promise(r => setTimeout(r, 60));
    const ahora = medir(); if (!entra() && String(ahora) === String(antes)) break;
    antes = ahora;
  }
  return antes;
}, [sel, i]);
const nuevas = (s, antes) => [...s.T.series.values()].filter(f => !antes.has(f.id));

// Esta semana, sin nada entrenado. Los datos de ejemplo traen un entrenamiento de hoy a las 8:10: antes de esa hora queda en el futuro,
// y ese día muestra lo hecho y no lo planeado, así que una prueba podía fallar según el día y la hora (2026-12-31)
const semanaVacia = pg => pg.evaluate(async () => { for (const s of await DB.sesiones.listar({ desde: lunesDe(new Date()).toISOString() })) for (const x of HISTORIA.filter(x => x.sesion_id === s.id)) await DB.series.borrar(x.id); await recargarRegistro(); });
// El reloj en ese día de esta semana (0 es lunes), sin nada entrenado en ella
const enDia = async (pg, dia, h = 12, m = 0) => {
  const hoy = await pg.evaluate(() => hoyDia()), f = new Date(); f.setDate(f.getDate() + dia - hoy); f.setHours(h, m, 0, 0);
  await pg.clock.setFixedTime(f); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer');
  await semanaVacia(pg);
};
// Una semana de 5 días armada por la temporada, con el reloj en ese día y las primeras rutinas ya hechas; después se adapta
const semanaDe5 = async (pg, dia, hechas, dias, min, casa) => {
  const hoy = await pg.evaluate(() => hoyDia()), f = new Date(); f.setDate(f.getDate() + dia - hoy); f.setHours(12, 0, 0, 0);
  await pg.clock.setFixedTime(f); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer');
  return pg.evaluate(async ([hechas, dias, min, casa]) => {
    for (const s of await DB.sesiones.listar({ desde: lunesDe(new Date()).toISOString() })) for (const x of HISTORIA.filter(x => x.sesion_id === s.id)) await DB.series.borrar(x.id);
    await recargarRegistro(); act('tempAbrir'); for (const v of ['modo:app', 'obj:musculo', 'nivel:intermedio', 'sem:24', 'min:60']) act('tempPon', v); S.tempF.n = 5; act('tempCrear'); await cola; adaptaPoner(null);
    const dd = [0, 1, 2, 3, 4, 5, 6].filter(d => semIds(d).length), base = lunesDe(new Date());
    for (const d of dd.slice(0, hechas)) { const r = RUT.find(x => x.id === semIds(d)[0]), t = new Date(+base + d * 864e5 + 9 * 36e5), ses = await DB.sesiones.iniciar({ rutina_id: r.id, rutina_nombre: r.name, inicio: t.toISOString() }); let i = 0;
      for (const d of r.slots) for (let n = 1; n <= d.sets; n++) await DB.series.agregar({ id: nuevoId(), sesion_id: ses.id, ejercicio_id: d.alts[0], slot_id: d.id, posicion: 1, numero: n, peso: 20, unidad: 'kg', reps: 10, rir: 1, hecha_en: new Date(+t + i++ * 18e4).toISOString() }); }
    await recargarRegistro(); if (casa) { const r = [...new Set(tempRuts())].filter(r => !dd.slice(0, hechas).some(d => semIds(d).includes(r.id))).at(-1); rutLugarPoner(r.id, 'casa'); }
    const guardadas = () => JSON.stringify(RUT.filter(r => !interna(r)).map(r => r.slots)), antes = guardadas(), pool = adaptaFalta(), w = weekly(false);
    act('adAbrir'); S.adF.dias = dias; S.adF.min = min; render(); const p = adaptaReparto(dias, min); act('adPoner'); await cola;
    const rs = RUT.filter(r => r.adap), series = rs.flatMap(r => r.slots).reduce((a, d) => { a[d.id] = (a[d.id] || 0) + d.sets; return a; }, {}); act('tab', 'inicio'); render();
    return { dias: [0, 1, 2, 3, 4, 5, 6].filter(d => adaptaLibre(d) && semDe(d).length).join(), uno: [0, 1, 2, 3, 4, 5, 6].every(d => semDe(d).length < 2), tiempo: p.dias.every(y => y.t <= min + 1), tope: p.dias.every(y => Object.values(y.mus).every(v => v <= 10)), piso: p.mus.every(x => x.va >= Math.min(4, x.meta)), igual: guardadas() === antes,
      sinPend: !RUT.some(r => r.auto && !r.adap) && !Object.keys(PEND).length, hoy: document.querySelector('.hoy-c h2').textContent.length > 3 && !!document.querySelector('.hoy-c [data-a="empGo"]'),
      deMas: rs.flatMap(r => r.slots).reduce((a, d) => a + d.sets, 0) > pool.reduce((a, x) => a + x.n, 0), atrasados: p.mus.filter(x => (w[x.m] || 0) < 1 && pool.some(q => q.e.p.includes(x.m))).every(x => x.va > 0), lugares: [...new Set(rs.map(r => r.adap.k))].sort().join(),
      det: p.dias.map(y => [y.d, Math.round(y.t), y.items.map(i => i.d.alts[0] + ':' + i.n).join(' ')]), mus: p.mus.map(x => `${x.m} ${x.ya}>${x.va}/${x.meta}`).join(' '), queda: p.queda };
  }, [hechas, dias, min, casa || null]);
};
// Espera a que la primera copia esté completa (waitForFunction no sirve: no espera a una función async).
const conCopia = pg => hasta(() => pg.evaluate(async () => {
  const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active && r.active.state === 'activated' && navigator.serviceWorker.controller);
}), 'la primera copia');

// Un celular que acepta notificaciones: guarda en window.susc la dirección y cuenta cuántas veces se pidió el permiso
function conAvisos() {
  window.susc = null; window.pedidos = 0; window.dira = 'granted'; let permiso = 'default';
  class N { static get permission() { return permiso; } static async requestPermission() { window.pedidos++; permiso = window.dira; return permiso; } }
  Object.defineProperty(window, 'Notification', { value: N }); if (!window.PushManager) window.PushManager = class {};
  const pushManager = { getSubscription: async () => window.susc, subscribe: async o => window.susc = { endpoint: 'https://fcm.googleapis.com/fcm/send/prueba', options: o, toJSON() { return { endpoint: this.endpoint, keys: { p256dh: 'p', auth: 'a' } }; }, unsubscribe: async () => { window.susc = null; return true; } } };
  Object.defineProperty(navigator, 'serviceWorker', { value: { ready: Promise.resolve({ pushManager }), getRegistration: async () => ({ pushManager }), register: async () => ({ update: async () => {}, addEventListener() {} }), addEventListener() {}, controller: null } });
}
const PRUEBAS = {
  // Francois 2026-12-31: en el iPhone, las pestañas quedaron a media pantalla y el fondo cortado. Pasa cuando se desliza el documento:
  // ahora no puede, solo #pagina, y lo fijo va afuera de ella
  async 'al deslizar, las pestañas y el fondo no se mueven en ninguna pantalla'({ pg }) {
    const abrir = {
      inicio: () => act('tab', 'inicio'), entrenamiento: () => act('tab', 'hoy'), progreso: () => act('tab', 'progreso'), cuenta: () => act('tab', 'cuenta'), detalle: () => { act('tab', 'inicio'); act('pag', 'fza'); }, datos: () => { act('tab', 'cuenta'); act('persLista'); },
      editar: () => { act('tab', 'hoy'); act('rutEdit', '0'); }, sesion: () => { act('tab', 'hoy'); act('rutGo', '0'); }, ventana: () => act('finPedir'), 'ventana cerrada': () => act('finNo'), 'en curso': () => act('tab', 'inicio'),
    };
    const lugar = () => pg.evaluate(() => { const y = q => { const e = document.querySelector(q); return e ? Math.round(e.getBoundingClientRect().bottom) : null; }; return [y('nav.tabs'), y('.ses-barra'), y('.sheet-bg')]; });
    for (const [k, f] of Object.entries(abrir)) {
      await pg.evaluate(f); await espera(500); await pg.evaluate(() => pagIr(0)); const antes = await lugar();
      igual(await pg.evaluate(() => { window.scrollTo(0, 600); const d = document.documentElement; return [window.scrollY, d.scrollHeight <= innerHeight, getComputedStyle(d).overflowY, !!pagEl().querySelector('nav.tabs, .ses-barra')]; }), [0, true, 'hidden', false], `${k}: el documento no se desliza`);
      await pg.evaluate(() => pagIr(1e5)); await espera(60); igual(await lugar(), antes, `${k}: lo fijo sigue en su lugar`);
      igual(await pg.evaluate(() => { const y = pagY(); render(); return Math.abs(pagY() - y) < 2; }), true, `${k}: al redibujar no salta`);
    }
    // con el dedo, y al cerrar una ventana abierta a mitad de la página
    await pg.evaluate(() => act('tab', 'inicio')); await espera(400); await pg.evaluate(() => pagIr(0)); const c = await pg.context().newCDPSession(pg), n0 = await lugar();
    const t = (type, ...p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y]) => ({ x, y })) });
    await t('touchStart', [190, 600]); for (let i = 1; i <= 10; i++) { await t('touchMove', [190, 600 - 35 * i]); await espera(18); } await espera(120); await t('touchEnd'); await espera(700); const y = await pg.evaluate(() => pagY());
    igual([y > 200, await pg.evaluate(() => window.scrollY), await lugar()], [true, 0, n0], 'deslizar con el dedo');
    await pg.evaluate(() => act('bodyOpen')); await espera(400); igual((await lugar())[2], 800, 'la ventana llega hasta abajo'); await pg.evaluate(() => act('bodyClose')); await espera(400);
    igual([Math.abs(await pg.evaluate(() => pagY()) - y) < 2, await lugar()], [true, n0], 'al cerrar una ventana queda donde estaba');
  },
  // Franco 2026-12-26: en Inicio, un solo muñeco en 3D que se gira con el dedo; el resto de la app sigue con el dibujado
  async 'el muñeco 3D de Inicio gira con el dedo, y solo un toque abre el detalle'({ pg }) {
    const c = await pg.context().newCDPSession(pg), t = (type, ...p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y]) => ({ x, y })) });
    const deslizar = async (dx, dy) => { const [x, y] = await centro(pg, '.giro'); await t('touchStart', [x, y]); for (let i = 1; i <= 8; i++) { await t('touchMove', [x + dx * i / 8, y + dy * i / 8]); await espera(18); } await espera(120); await t('touchEnd'); await espera(450); };
    const ver = () => pg.evaluate(() => ({ ...MUNECO3D.estado(), pag: S.pag || null, y: pagY() }));
    await hasta(() => pg.evaluate(() => MUNECO3D.estado().en3d), 'armar el cuerpo'); await pg.evaluate(() => document.querySelector('.giro').scrollIntoView({ block: 'center' }));
    igual(await pg.evaluate(() => [document.querySelectorAll('.giro canvas').length, document.querySelectorAll('.inicio-musculos [data-muneco]').length, getComputedStyle(document.querySelector('.giro-txt')).opacity, MUNECO3D.estado().en3d]), [1, 0, '1', true], 'un solo muñeco, en 3D y con el aviso');
    await hasta(async () => (await ver()).vaiven, 'mecerse para mostrar que gira'); await hasta(async () => !(await ver()).vaiven, 'quedar de frente'); igual((await ver()).angulo, 0, 'vuelve de frente');
    const y0 = (await ver()).y; await deslizar(0, -120); let v = await ver();
    igual([v.angulo, v.usado, v.pag, v.y > y0 + 40], [0, false, null, true], 'hacia arriba se desliza la página'); await pg.evaluate(() => document.querySelector('.giro').scrollIntoView({ block: 'center' }));
    await deslizar(-100, 6); v = await ver();
    igual([v.angulo > 60 && v.angulo < 150, v.usado, v.pag], [true, true, null], 'hacia el lado gira y no abre nada'); await hasta(() => pg.evaluate(() => getComputedStyle(document.querySelector('.giro-txt')).opacity === '0'), 'irse el aviso');
    await pg.evaluate(() => render()); igual((await ver()).angulo, v.angulo, 'al redibujar no pierde el giro');
    await pg.touchscreen.tap(...await centro(pg, '.giro')); await hasta(async () => (await ver()).pag === 'mus', 'abrir el detalle con un toque');
    igual(await pg.evaluate(() => [document.querySelectorAll('.body-big [data-muneco]').length > 0, document.querySelectorAll('.body-big .giro').length]), [true, 0], 'el detalle sigue con el dibujado');
    await pg.evaluate(() => act('pagCerrar')); await espera(300); await pg.reload(); await pg.waitForSelector('.giro'); igual(await pg.evaluate(() => document.querySelector('.giro').classList.contains('sabe')), true, 'quien ya giró no vuelve a ver el aviso');
  },
  async 'cada músculo del muñeco 3D se pinta en su lugar'({ pg }) {
    igual(await pg.evaluate(() => { const p = Uint8Array.from(atob(MUNECO3D_DATOS.puntos), c => c.charCodeAt(0)), n = Array(16).fill(0); for (let i = 0; i < p.length; i += 4) n[p[i]]++; return n.every(x => x > 20); }), true, 'todas las zonas tienen su parte del cuerpo');
    await hasta(() => pg.evaluate(() => MUNECO3D.estado().en3d), 'armar el cuerpo');
    // qué cambia al cargar solo un músculo: altura media (0 la coronilla, 1 los pies) de los píxeles más rojos
    const alto = m => pg.evaluate(m => {
      const c = document.querySelector('[data-giro]'), foto = lv => { const d = document.createElement('div'); d.innerHTML = MUNECO3D.html(lv); c.dataset.giro = d.querySelector('[data-giro]').dataset.giro; MUNECO3D.actualizar(); return c.getContext('2d').getImageData(0, 0, c.width, c.height).data; };
      const a = foto({}), b = foto({ [m]: { v: 1 } }); let n = 0, y = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 1] - b[i + 1] > 25) { n++; y += Math.floor(i / 4 / c.width) / c.height; } return n > 40 ? Math.round(y / n * 100) : n;
    }, m);
    const x = {}; for (const m of ['lat', 'pecho', 'abs', 'cuad', 'pant']) x[m] = await alto(m);
    igual([x.lat > 14 && x.lat < 28, x.pecho > 17 && x.pecho < 27, x.abs > 28 && x.abs < 46, x.cuad > 45 && x.cuad < 66, x.pant > 68 && x.pant < 88], [true, true, true, true, true], `dónde se pinta ${JSON.stringify(x)}`);
  },
  // Franco 2026-12-26: el muñeco mujer se usa solo si la persona es mujer. En los ejercicios que no lo tienen sigue el hombre
  'el muñeco mujer sale solo si la persona es mujer': Object.assign(async ({ pg }) => {
    const pedidos = []; pg.on('request', r => pedidos.push(r.url()));
    const ver = () => pg.evaluate(() => [movDe('hip_thrust', 'avif').split('?')[0], IMG.hip_thrust.split('?')[0], movDe('plancha', 'avif').split('?')[0], MUNECO3D.estado().mujer]);
    const EL = ['mov/hip_thrust.avif', 'mov/hip_thrust.webp', 'mov/plancha.avif', false], DE_ELLA = ['mov/mujer/hip_thrust.avif', 'mov/mujer/hip_thrust.webp', 'mov/plancha.avif', true];
    await hasta(() => pg.evaluate(() => MUNECO3D.estado().en3d), 'armar el cuerpo');
    igual([await ver(), pedidos.filter(u => u.includes('mujer')).length], [EL, 0], 'sin decirlo se ve el hombre y no se baja nada de ella');
    const elegir = async v => { await pg.evaluate(() => { act('tab', 'cuenta'); act('perfilAbrir'); }); await pg.fill('#perfilPeso', '61,5'); await pg.click(`[data-a="sexoElegir"][data-v="${v}"]`); };
    const guardar = async () => { await pg.click('[data-a="perfilGuardar"]'); await hasta(() => pg.evaluate(() => !S.perfilF), 'guardar los datos'); return pg.evaluate(async () => (await DB.ajustes.leer()).perfil); };
    await elegir('mujer'); igual(await pg.evaluate(() => [document.getElementById('perfilPeso').value, ...[...document.querySelectorAll('[data-a="sexoElegir"]')].map(b => b.getAttribute('aria-pressed'))]), ['61,5', 'true', 'false'], 'elegir no borra lo escrito');
    igual(await guardar(), { pesoKg: 61.5, alturaCm: null, sexo: 'mujer' }, 'lo guardado'); await hasta(async () => (await ver())[3], 'bajar su cuerpo'); igual(await ver(), DE_ELLA, 'siendo mujer');
    igual(await pg.evaluate(() => { act('persLista'); const t = [...document.querySelectorAll('.cuenta-fila .small')].map(f => f.textContent); act('pagCerrar'); return ['Mujer', '61,5 kg'].every(x => t.includes(x)); }), true, 'se lee en Cuenta');
    igual(await pg.evaluate(async () => { const im = new Image(); im.src = movDe('hip_thrust', 'avif'); await im.decode(); return im.naturalWidth > 200; }), true, 'su animación se abre');
    // al abrir de nuevo sale ella desde el primer dibujo, sin que se asome el hombre
    const caras = await pg.evaluate(() => { act('tab', 'inicio'); return atob(MUNECO3D_DATOS.caras).length / 2; }); await pg.reload(); await pg.waitForSelector('.giro'); await hasta(() => pg.evaluate(() => MUNECO3D.estado().en3d), 'armar el de ella');
    igual([await ver(), await pg.evaluate(n => [DIBUJADO.length > 0, DIBUJADO.includes(n)], caras)], [DE_ELLA, [true, false]], 'al volver a abrir');
    await elegir('mujer'); igual((await guardar()).sexo, null, 'tocar el elegido lo quita'); igual(await ver(), EL, 'sin decirlo vuelve el hombre');
    await elegir('hombre'); igual((await guardar()).sexo, 'hombre', 'hombre'); igual(await ver(), EL, 'siendo hombre');
  }, { antes: () => { const o = WebGLRenderingContext.prototype.drawElements; window.DIBUJADO = []; WebGLRenderingContext.prototype.drawElements = function (...a) { DIBUJADO.push(a[1]); return o.apply(this, a); }; } }),
  // sin señal la primera vez no hay cuerpo de ella: queda el de siempre y llega cuando vuelve la señal
  async 'el cuerpo de mujer de Inicio que no llega se pide de nuevo al volver la señal'({ pg, s }) {
    s.ctl.falta = 'muneco-3d-mujer.js'; await hasta(() => pg.evaluate(() => MUNECO3D.estado().en3d), 'armar el cuerpo');
    await pg.evaluate(() => { ponerPerfil({ sexo: 'mujer' }); render(); }); await espera(600);
    igual(await pg.evaluate(() => { const c = document.querySelector('[data-giro]'); return [MUNECO3D.estado().mujer, c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(x => x)]; }), [false, true], 'mientras tanto se ve el de siempre');
    const vuelve = () => pg.evaluate(() => dispatchEvent(new Event('online')));
    // si entre medio dijo que es hombre, la señal no la trae
    await pg.evaluate(() => ponerPerfil({ sexo: 'hombre' })); s.ctl.falta = null; await vuelve(); await espera(500); igual(await pg.evaluate(() => [MUNECO3D.estado().mujer, !!window.MUNECO3D_MUJER]), [false, false], 'siendo hombre no llega');
    s.ctl.falta = 'muneco-3d-mujer.js'; await pg.evaluate(() => ponerPerfil({ sexo: 'mujer' })); await espera(500); s.ctl.falta = null; await vuelve();
    await hasta(() => pg.evaluate(() => MUNECO3D.estado().mujer && MUNECO3D.estado().en3d), 'verse ella');
  },
  // el celular guarda ese archivo para siempre: si se rearma y la marca no cambia, nadie ve el nuevo
  async 'el cuerpo de mujer de Inicio lleva la marca de lo que trae'() {
    const marca = fs.readFileSync(path.join(APP, 'muneco-3d.js'), 'utf8').match(/muneco-3d-mujer\.js\?v=(\w+)/)[1];
    igual(marca, require('crypto').createHash('sha1').update(fs.readFileSync(path.join(APP, 'muneco-3d-mujer.js'))).digest('hex').slice(0, 8), 'la marca (corre mapa.py mujer)');
  },
  // Francois 2026-12-31: se entra sin preguntas y los datos se llenan después, desde Inicio
  async 'crear la cuenta no pregunta nada más que el nombre y el correo'({ pg }) {
    const cuerpos = []; await pg.route('**/auth/v1/signup*', r => { cuerpos.push(r.request().postDataJSON().data); return r.fulfill({ status: 422, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"msg":"prueba"}' }); });
    await pg.evaluate(() => { act('lgIr'); act('lgModo'); });
    igual(await pg.evaluate(() => [...document.querySelectorAll('.lg-form input')].map(i => i.id)), ['lgMail', 'lgNombre', 'lgPass', 'lgPass2', 'lgAcepto'], 'lo que se pide');
    for (const [id, v] of [['lgMail', 'ella@ejemplo.cl'], ['lgNombre', 'Ella'], ['lgPass', 'secreta1'], ['lgPass2', 'secreta1']]) await pg.fill(`#${id}`, v); await pg.check('#lgAcepto'); await pg.click('[data-a="lgEntrar"]');
    await hasta(async () => cuerpos.length === 1 && await pg.evaluate(() => !S.loginF.ocupado), 'pedir la cuenta'); igual(Object.keys(cuerpos[0]).sort(), ['acepto_en', 'acepto_privacidad', 'nombre'], 'lo que se manda');
  },
  async 'personaliza tu app: el aviso, las preguntas, el plan casi listo y lo que cambia'({ pg, s }) {
    for (const k in s.T) s.T[k].clear(); const quien = require('./servidor.cjs').USUARIO;
    await pg.evaluate(async q => { DB.estado(); await new Promise(ok => { const r = indexedDB.deleteDatabase(`gym-${q}`); r.onsuccess = r.onblocked = r.onerror = ok; }); localStorage.removeItem(`gym-sesion-${q}`); }, quien);
    await pg.reload(); await pg.waitForSelector('.pers-av'); const t = q => pg.locator(q).first().tap(), pag = () => pg.evaluate(() => S.pag === 'datos' ? S.persF.k || (S.persF.listo ? 'listo' : 'lista') : S.pag);
    igual(await pg.evaluate(() => [document.querySelectorAll('.plan-crear, .hoy-c').length, document.querySelectorAll('.btn.primary').length, !!document.querySelector('.sheet')]), [0, 1, false], 'un solo pedido y nada encima');
    // «Más tarde» lo achica, quitarlo se puede deshacer
    await t('[data-a="persAviso"][data-v="chico"]'); igual(await pg.evaluate(() => [document.querySelectorAll('.pers-av').length, document.querySelectorAll('.pers-chico').length, document.querySelectorAll('.plan-crear').length]), [0, 1, 1], 'más tarde');
    await t('[data-a="persAviso"][data-v="no"]'); igual(await pg.locator('.pers-chico').count(), 0, 'quitado'); await t('#avisoBreve button'); await t('[data-a="persAbrir"]');
    await t('[data-v="obj:fuerza"]'); igual(await pag(), 'exp', 'un toque y sigue'); await t('.top-atras'); igual([await pag(), await pg.locator('.sem-op.on').innerText()].map(x => x.split('\n')[0]), ['obj', 'Ganar fuerza'], 'volver muestra lo elegido'); await t('[data-v="obj:peso"]');
    await t('[data-v="exp:avanzado"]'); await t('[data-v="n:4"]'); await t('[data-v="min:45"]'); await t('[data-v="lugar:casa"]'); await t('[data-v="lugar:gym"]'); await t('[data-v="casa:mancuernas"]'); await t('[data-a="persSigue"]'); await t('[data-a="persSalta"]');
    await t('[data-a="persSigue"]'); igual(await pg.locator('#persMal').innerText(), 'Escribe un número o salta esta pregunta.', 'vacío'); await pg.fill('#persNum', '4000'); await t('[data-a="persSigue"]'); igual(await pg.locator('#persMal').innerText(), 'Escribe un número entre 25 y 350 kg.', 'fuera de rango');
    await pg.fill('#persNum', '80,55'); await t('[data-a="persSigue"]'); await pg.fill('#persNum', '1,75'); await pg.press('#persNum', 'Enter'); igual(await pag(), 'listo', 'termina');
    igual(await pg.evaluate(() => [S.yo.obj, S.guia.experiencia, conAyuda('mensajes'), S.yo.n, S.yo.min, S.yo.lugs, fil().eq, S.lugarBase, S.perfil.pesoKg, S.perfil.alturaCm, persFaltan()]), ['peso', 'avanzado', false, 4, 45, ['casa'], ['casa', 'mancuernas'], 'casa', 80.6, 175, ['sexo']], 'cada dato en su lugar');
    // el plan llega armado con eso, y crearlo es un toque
    await t('[data-a="tempAbrir"]'); igual(await pg.evaluate(() => [S.tempF.corto, S.tempF.obj, S.tempF.nivel, S.tempF.n, S.tempF.min, S.tempF.lugs, document.querySelectorAll('.temp-q').length]), [true, 'peso', 'avanzado', 4, 45, ['casa'], 1], 'el plan ya viene lleno');
    await t('[data-a="tempLargo"]'); igual(await pg.evaluate(() => document.querySelectorAll('.temp-q').length > 6), true, 'y se puede cambiar todo'); await pg.evaluate(() => act('tempAbrir')); await t('[data-a="tempCrear"]');
    igual(await pg.evaluate(() => { act('tab', 'inicio'); return [S.temporada.obj, tempN(), RUT.filter(r => !interna(r)).flatMap(r => r.slots).every(d => lugarOk('casa', EX[d.alts[0]])), document.querySelectorAll('.pers-av, .pers-chico').length, [...document.querySelectorAll('.peso-mini, [data-v="cump"].cump-mini, .inicio-musculos')].map(e => e.classList[0])]; }), ['peso', 4, true, 1, ['cump-mini', 'cump-mini', 'inicio-seccion']], 'plan, lugar e Inicio');
    // desde Cuenta: la lista, y cambiar el objetivo no toca el plan sin avisar
    await pg.evaluate(() => { act('tab', 'cuenta'); act('persLista'); }); await t('[data-v="sexo"]'); await t('[data-v="sexo:no"]'); igual([await pag(), await pg.evaluate(() => persFaltan().length)], ['lista', 0], 'ya no falta nada');
    await t('[data-v="obj"]'); await t('[data-v="obj:musculo"]'); igual(await pg.evaluate(() => [S.temporada.obj, persOrden()[0]]), ['peso', 'mus'], 'Inicio cambia y el plan no'); await t('[data-a="persPlan"]'); igual(await pg.evaluate(() => [S.pag, S.tempF.edita, S.tempF.obj]), ['temporada', true, 'musculo'], 'se ofrece ajustarlo'); await t('[data-a="tempGuardaCambios"]');
    igual(await pg.evaluate(() => [S.temporada.obj, persDistinto()]), ['musculo', false], 'ajustado'); await pg.evaluate(() => { act('tab', 'cuenta'); act('persLista'); act('pagCerrar'); }); igual(await pg.evaluate(() => [S.pag, S.tab]), [null, 'cuenta'], 'vuelve a Cuenta');
    await pg.evaluate(async () => { await cola; await DB.sincronizar(); }); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer'); igual(await pg.evaluate(() => [S.yo.obj, S.yo.sexoNo, document.querySelectorAll('.pers-av, .pers-chico').length]), ['musculo', true, 0], 'sigue, y completo no hay aviso');
  },
  // muchas combinaciones y los siete días en que se puede crear: el plan que sale de las respuestas siempre sirve
  async 'el plan armado con tus datos cumple con cualquier respuesta y cualquier día'({ pg }) {
    const malas = []; for (const dia of [0, 2, 4, 6]) { await enDia(pg, dia); malas.push(...await pg.evaluate(dia => {
      const mal = [], n0 = RUT.length; RUT.splice(0, n0); S.semana = [[], [], [], [], [], [], []]; S.temporada = null;
      for (const obj of ['musculo', 'fuerza', 'peso', 'mantener']) for (const ex of ['principiante', 'intermedio', 'avanzado']) for (const n of [2, 3, 4, 5, 6]) for (const min of [45, 60, 0]) for (const lugs of [['gym'], ['casa'], ['gym', 'parque']]) {
        S.yo = { obj, n, min, lugs }; S.guia = { experiencia: ex }; TEMP_ACC.tempAbrir(); const f = S.tempF, xs = tempSemanaDe(f), q = [obj, ex, n, min, lugs, dia].join(' ');
        if (!f.corto) mal.push(q + ' no llega listo'); if (tempFalta(f, xs)) mal.push(q + ' falta'); if (xs.length !== n || new Set(xs.map(x => x.d)).size !== n) mal.push(`${q}: ${xs.length} días`);
        if (min && xs.some(x => minsArmado(x) > min + 1)) mal.push(q + ' se pasa'); if (xs.some(x => !x.slots.every(d => lugarOk(x.lug, EX[d.alts[0]])))) mal.push(q + ' equipo');
      } S.tempF = null; S.pag = null; return mal; }, dia)); }
    igual(malas.slice(0, 5), [], `${malas.length} combinaciones malas`);
  },
  async 'peso corporal: un número por día, con historia, y el último es el del perfil'({ pg }) {
    const t = q => pg.locator(q).first().tap(), anota = async (kg, d) => { await pg.fill('#pesoKg', kg); if (d) await pg.fill('#pesoDia', d); await t('[data-a="pesoGuardar"]'); };
    await pg.evaluate(() => { S.pesos = {}; S.perfil = { pesoKg: 80, alturaCm: 175 }; act('tab', 'progreso'); act('pag', 'peso'); });
    await anota(''); igual(await pg.locator('#pesoMal').innerText(), 'Escribe tu peso.', 'vacío'); await anota('79,5'); await anota('82', '2026-01-10'); await anota('81', '2026-01-10');
    igual(await pg.evaluate(() => [pesosLista().map(x => x[1]), S.perfil.pesoKg, document.querySelectorAll('.peso-linea').length, document.querySelector('.peso-cin b').textContent]), [[81, 79.5], 79.5, 1, '87 cm'], 'uno viejo no cambia el de hoy, y uno por día');
    await t('[data-a="pesoQuita"]'); igual(await pg.evaluate(() => S.perfil.pesoKg), 81, 'al quitar el último vale el anterior'); await t('#avisoBreve button'); igual(await pg.evaluate(() => [pesosLista().length, S.perfil.pesoKg]), [2, 79.5], 'deshacer');
    igual(await pg.evaluate(() => { S.perfil = { pesoKg: 120, alturaCm: 170 }; render(); return document.querySelectorAll('.peso-cin').length; }), 0, 'con IMC de 35 o más la medida no aplica');
    await pg.evaluate(() => act('perfilAbrir')); await pg.fill('#perfilPeso', '78'); await t('[data-a="perfilGuardar"]'); await hasta(() => pg.evaluate(() => !S.perfilF && pesosLista().at(-1)[1] === 78), 'cambiarlo desde la sesión también queda en la historia');
  },
  async 'macros: un toque los marca, la racha cuenta y los números son opcionales'({ pg }) {
    const t = q => pg.locator(q).first().tap(), hoy = await pg.evaluate(() => { act('tab', 'inicio'); return diaNum(new Date()); }), r = () => pg.evaluate(() => macRacha());
    await pg.evaluate(h => { [1, 2, 5, 6, 7].forEach(d => macPoner(h - d, { ok: 1 })); render(); }, hoy); igual(await r(), { r: 2, mejor: 3 }, 'hoy sin marcar no corta la racha');
    await t('[data-a="macHoy"]'); igual([await r(), await pg.locator('.mac h2').innerText()], [{ r: 3, mejor: 3 }, 'Macros cumplidos'], 'un toque'); await t('[data-a="macHoy"]'); igual((await r()).r, 2, 'otro toque lo quita');
    await t('.mac-ir'); await pg.evaluate(n => act('macDia', String(n)), hoy - 3); await t('[data-a="macMarca"]'); igual(await r(), { r: 3, mejor: 3 }, 'un día pasado');
    await pg.fill('#mac-p', '150'); await pg.fill('#mac-g', '9999'); await t('[data-a="macGuardar"]'); igual([await pg.locator('.fis-mal').innerText(), await pg.inputValue('#mac-p')], ['Grasas: escribe un número entre 0 y 2000.', '150'], 'un error no borra lo escrito'); await pg.fill('#mac-g', ''); await t('[data-a="macGuardar"]');
    igual(await pg.evaluate(n => macDe(n), hoy - 3), { ok: 1, p: 150 }, 'los números'); await pg.locator('[data-a="macVer"]').tap(); igual(await pg.evaluate(async () => { act('pagCerrar'); await cola; return [document.querySelectorAll('.mac').length, (await DB.ajustes.leer()).habitos.oculto]; }), [0, true], 'se puede sacar de Inicio');
  },
  async 'mis metas: kilos, repeticiones, peso y días, con su número y sin pasar lo saludable'({ pg }) {
    const t = q => pg.locator(q).first().tap(), mal = () => pg.locator('#miaMal').innerText(), pon = async v => { await pg.fill('#miaNum', v); await t('[data-a="miaGuarda"]'); };
    const [ej, va] = await pg.evaluate(() => { act('tab', 'inicio'); S.metasMias = {}; render(); const x = Object.keys(REC.st).find(id => pideKilos(id) && REC.st[id].kg > 20); return [x, REC.st[x].kg]; });
    igual(await pg.locator('.mia').count(), 0, 'sin metas, Inicio no muestra nada'); await pg.evaluate(() => act('tab', 'progreso')); await t('[data-a="miasAbrir"]'); await t('[data-a="miaNueva"]'); await t('[data-a="miaTipo"][data-v="ej"]');
    igual(await pg.evaluate(() => [S.pick, document.querySelectorAll('.pick .ex-filtro').length, !!REC.st[document.querySelector('.pk-list [data-a="pickEx"], .sheet [data-a="pickEx"]').dataset.v]]), ['meta', 1, true], 'primero los que ya hace, con filtros');
    await pg.evaluate(id => act('pickEx', id), ej); await pon(''); igual(await mal(), 'Escribe un número.', 'vacío'); await pon(String(va)); igual((await mal()).startsWith('Ya llegaste a '), true, 'ya lo hizo'); await pon('5000'); igual((await mal()).includes('1000'), true, 'fuera de rango'); await pon(String(va + 10));
    igual(await pg.evaluate(() => { const m = miasLista()[0]; return [m.t, m.hecha, m.p]; }), ['kg', null, 0], 'parte desde lo que ya levanta');
    // la cumple una serie de verdad, y queda el día
    igual(await pg.evaluate(ej => { const m = miasLista()[0], f = new Date(), x = kg => ({ ejercicio_id: ej, peso: kg, unidad: 'kg', reps: 3, rir: 1, hecha_en: f.toISOString(), sesion_id: 'z' }), era = HISTORIA; HISTORIA = [...era, x(m.a - 5)]; const a = miaVa(m).p; HISTORIA = [...era, x(m.a)]; const b = miaVa(m); HISTORIA = era; return [a, b.p, b.hecha === diaNum(f)]; }, ej), [.5, 1, true], 'a medio camino y cumplida');
    // dominadas: con ayuda no cuenta, y se puede elegir lastre
    igual(await pg.evaluate(() => { const id = Object.keys(EX).find(usaCuerpo), era = HISTORIA, x = (kg, reps) => ({ ejercicio_id: id, peso: kg, unidad: 'kg', reps, rir: 1, hecha_en: new Date().toISOString() }); HISTORIA = [x(-20, 12), x(0, 3), x(10, 2)]; const r = [miasMejor('reps', id), miasMejor('kg', id), miaMide(id)]; HISTORIA = era; return r; }), [3, 10, ['reps', 'kg']], 'con el cuerpo');
    // peso: sin peso anotado lo pide, y bajo lo saludable no se puede
    await pg.evaluate(() => { S.pesos = {}; S.perfil = { alturaCm: 170 }; render(); }); await t('[data-a="miaNueva"]'); await t('[data-v="peso"]'); await pon('60'); igual(await mal(), 'Escribe también cuánto pesas hoy.', 'falta el de hoy');
    await pg.fill('#miaPeso', '70'); await pon('50'); igual(await mal(), 'Para tu altura, el peso saludable de un adulto parte en 54 kg. Pon 54 o más.', 'muy bajo'); await pon('65'); igual(await pg.evaluate(() => { const v = () => { const m = miasLista().find(m => m.t === 'peso'); return [m.ahora, m.p, m.hecha != null]; }, a = v(); pesoAnota(64.9); return [a, v()]; }), [[70, 0, false], [64.9, 1, true]], 'se cumple al anotar el peso');
    await pg.evaluate(() => { S.metasMias = {}; render(); }); for (const n of ['50', '80', '120']) { await t('[data-a="miaNueva"]'); await t('[data-v="dias"]'); await pon(n); }
    igual(await pg.evaluate(() => [miasLista().map(m => m.a).sort((a, b) => a - b), document.querySelectorAll('[data-a="miaNueva"]').length]), [[50, 80, 120], 0], 'hasta tres a la vez');
    await t('[data-a="miaQuita"]'); igual(await pg.evaluate(() => miasLista().length), 2, 'quitar'); await t('#avisoBreve button'); igual(await pg.evaluate(() => miasLista().length), 3, 'deshacer');
    igual(await pg.evaluate(async () => { act('pagCerrar'); const tab = S.tab; act('tab', 'inicio'); await cola; return [tab, document.querySelectorAll('.mia').length, Object.keys((await DB.ajustes.leer()).metasMias).length]; }), ['progreso', 3, 3], 'vuelve a Progreso, sale en Inicio y queda guardada');
  },
  async 'Inicio a tu gusto: se oculta, se ordena y vuelve a como venía'({ pg }) {
    const t = q => pg.locator(q).first().tap(), ve = () => pg.evaluate(() => iniOrden().filter(iniVe)), mueve = (k, d) => t(`[data-a="iniMueve"][data-v="${k}:${d}"]`);
    await pg.evaluate(() => { persYo({ obj: 'musculo', aviso: 'no' }); S.inicio = {}; S.habitos = {}; act('tab', 'inicio'); }); igual(await ve(), ['plan', 'mias', 'mac', 'mus', 'cump', 'fza'], 'de partida manda el objetivo');
    await t('[data-a="iniAbrir"]'); igual([await pg.locator('.ini-l li').count(), await pg.locator('[data-a="iniBase"]').count()], [8, 0], 'Hoy y siete bloques'); await t('[data-a="iniVer"][data-v="mus"]'); await t('[data-a="iniVer"][data-v="mac"]'); await t('[data-a="iniVer"][data-v="peso"]');
    await mueve('fza', -1); await mueve('fza', -1); igual(await ve(), ['plan', 'mias', 'fza', 'cump', 'peso'], 'oculta, muestra y sube'); igual(await pg.evaluate(() => S.habitos.oculto), true, 'los macros tienen un solo interruptor');
    await pg.evaluate(async () => { act('pagCerrar'); await cola; await DB.sincronizar(); }); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer');
    igual([await ve(), await pg.evaluate(() => [document.querySelectorAll('.inicio-musculos, .mac').length, document.querySelectorAll('.peso-mini, .hoy-c').length])], [['plan', 'mias', 'fza', 'cump', 'peso'], [0, 2]], 'sigue al volver a abrir');
    await t('[data-a="iniAbrir"]'); await t('[data-a="iniBase"]'); igual(await ve(), ['plan', 'mias', 'mac', 'mus', 'cump', 'fza'], 'como venía'); await t('#avisoBreve button'); igual(await ve(), ['plan', 'mias', 'fza', 'cump', 'peso'], 'deshacer');
    igual(await pg.evaluate(() => { for (const k of Object.keys(INI_BLOQUES)) if (iniVe(k)) act('iniVer', k); act('pagCerrar'); return [iniOrden().filter(iniVe).length, document.querySelectorAll('.hoy-c, [data-a="iniAbrir"]').length]; }), [0, 2], 'todo oculto deja Hoy y cómo volver');
  },
  'la pantalla no se apaga al entrenar': Object.assign(async ({ pg }) => {
    const n = () => pg.evaluate(() => VIVA.n); igual(await n(), 0, 'en Inicio no la pide'); await pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); }); await hasta(() => pg.evaluate(() => !S.home), 'entrar'); await marcar(pg); await hasta(async () => await n() === 1, 'pedirla en la sesión');
    await pg.evaluate(() => { render(); render(); }); igual(await n(), 1, 'una sola vez'); await pg.evaluate(() => { act('home'); render(); }); await hasta(async () => await n() === 0, 'soltarla al salir');
  }, { antes: () => { window.VIVA = { n: 0 }; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { VIVA.n++; return { addEventListener() {}, release: async () => { VIVA.n--; } }; } } }); } }),
  'sin WebGL, Inicio usa el muñeco dibujado': Object.assign(async ({ pg }) => {
    await hasta(() => pg.evaluate(() => { const f = document.querySelector('.inicio-musculos [data-muneco]'); return !!f && !document.querySelector('.giro') && Math.round(f.getBoundingClientRect().height) === 200; }), 'mostrar el dibujado');
    await pg.evaluate(() => render()); igual(await pg.evaluate(() => [document.querySelectorAll('.giro').length, document.querySelectorAll('.inicio-musculos [data-muneco]').length > 0]), [0, true], 'y se queda con él');
  }, { antes: () => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; } }),
  async 'cada botón tiene su función y ningún nombre se repite'({ pg }) {
    const textos = fs.readdirSync(APP).filter(f => f === 'index.html' || /\.js$/.test(f) && !['sw.js', 'catalogo.js'].includes(f)).map(f => fs.readFileSync(path.join(APP, f), 'utf8'));
    const todos = re => [...new Set(textos.flatMap(t => [...t.matchAll(re)].map(m => m[1])))];
    const tablas = todos(/^const (\w+_ACC) = \{/gm), usados = [...todos(/data-a="(\w+)"/g), ...todos(/\bact\('(\w+)'/g)];
    const t = await pg.evaluate(`Object.fromEntries(Object.entries({ ${tablas.join(', ')}, BOTONES }).map(([n, x]) => [n, Object.keys(x)]))`);
    const junta = t.BOTONES; delete t.BOTONES; const nombres = Object.values(t).flat(), aparte = ['CUENTA_ACC', 'COM_ACC', 'NOTAS_ACC'];
    const sinFuncion = usados.filter(a => a !== 'noop' && !nombres.includes(a)), repetidos = nombres.filter((a, i) => nombres.indexOf(a) !== i);
    const sueltas = Object.keys(t).filter(n => !aparte.includes(n) && t[n].some(a => !junta.includes(a)));
    igual([sinFuncion, repetidos, sueltas], [[], [], []], 'botones sin función, nombres repetidos, tablas fuera de BOTONES'); igual(usados.length > 200, true, 'encontró los botones');
  },
  // Con menos de 16 px el iPhone acerca la pantalla solo al tocar el campo, y queda acercada (Franco 2026-12-24)
  async 'una sola letra, que viene en la app, y ningún campo bajo 16 px ni con el número cortado'({ pg }) {
    igual(await pg.evaluate(async () => { await document.fonts.ready; return [[...document.fonts].map(f => `${f.family.replace(/"/g, '')} ${f.status}`), performance.getEntriesByType('resource').map(r => r.name).filter(n => /googleapis|gstatic/.test(n))]; }), [['Google Sans loaded'], []], 'letras cargadas y pedidos a Google');
    await pg.setViewportSize({ width: 320, height: 640 }); await pg.evaluate(() => act('tab', 'hoy'));
    igual(await pg.evaluate(() => [...document.querySelectorAll('.sem-n')].filter(e => e.clientHeight < parseFloat(getComputedStyle(e).fontSize) * 1.25 || e.scrollWidth > e.clientWidth).map(e => e.textContent)), [], 'días con la tilde o el nombre cortados');
    const malos = () => pg.evaluate(() => [...document.querySelectorAll('input:not([type=checkbox], [type=range], [type=color]), select, textarea')].filter(e => e.offsetParent)
      .filter(e => parseFloat(getComputedStyle(e).fontSize) < 16 || e.matches('.cell') && e.scrollWidth > e.clientWidth).map(e => `${e.className} ${e.dataset.f || e.id} ${e.value} ${getComputedStyle(e).fontSize}`));
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg, { w: 102.5, r: 12 });
    await pg.evaluate(() => act('dropAdd', '0')); igual(await pg.evaluate(() => document.querySelectorAll('.sl-drop .cell').length), 2, 'casillas de la bajada'); igual(await malos(), [], 'campos de la sesión');
    for (const [abrir, v, cerrar] of [['nota', 'press_banca_barra', 'notaCerrar'], ['horaAbrir', null, 'horaNo'], ['addToday', null, 'pickClose'], ['sesionVistaGuiada', null, 'sesionVistaNormal']]) {
      await pg.evaluate(([a, v]) => act(a, v), [abrir, v]); igual(await malos(), [], `campos de ${abrir}`); await pg.evaluate(a => act(a), cerrar);
    }
  },
  async 'la tabla de series: kg, reps y RIR una sola vez, y la casilla se abre tocando toda la fila'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    igual(await pg.evaluate(() => { const t = document.querySelector('.cur-card .setlist'); return [[...t.querySelectorAll('.sl-h .cells > *')].map(e => e.textContent), t.querySelectorAll('.cellw .u').length]; }), [['kglb', 'Reps', 'RIR'], 0], 'cabecera y unidades por fila');
    // tocar el borde de la fila, fuera de lo que se ve de la casilla, abre esa casilla
    await pg.evaluate(() => document.querySelector('.cur-card .sl-row.cur').scrollIntoView({ block: 'center' }));
    // la tarjeta entra con una animación: hasta que se queda quieta, el toque caía en la fila de abajo y pasaba igual (2026-12-30)
    let antes = null, veces = 0; await hasta(async () => {
      const [y, anda] = await pg.evaluate(() => { const f = document.querySelector('.cur-card .sl-row.cur'); return [f.getBoundingClientRect().bottom, document.getAnimations().some(a => a.playState === 'running' && a.effect.target?.contains?.(f) && a.effect.getComputedTiming().endTime !== Infinity)]; });
      veces = !anda && y === antes ? veces + 1 : 0; antes = y; await espera(80); return veces >= 4;
    }, 'la fila quieta');
    for (const f of ['w', 'r', 'rir']) {
      const [x, y] = await pg.evaluate(f => { const c = document.querySelector(`.cur-card .sl-row.cur .cell[data-f="${f}"]`), r = c.closest('.sl-row').getBoundingClientRect(), b = c.getBoundingClientRect(); return [b.left + b.width / 2, r.bottom - 2]; }, f);
      await pg.touchscreen.tap(x, y); igual(await pg.evaluate(() => [document.activeElement?.dataset.f, document.activeElement?.dataset.set]), [f, '0'], `tocar bajo la casilla ${f}`);
    }
  },
  async 'con mancuernas se anota una: el resumen cuenta las dos y al cambiar de ejercicio no copia su peso'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const poner = (alts, barra) => pg.evaluate(([alts, barra]) => {
      S.logs = []; S.pre = {}; DAY[S.si].alts = alts; DAY[S.si].sets = 3; DAY[S.si].reps = [8, 12]; S.alt[S.si] = 0;
      Object.values(EX).forEach(e => { e.last = null; }); if (barra) EX.press_banca_barra.last = { w: 60, ws: [60, 60, 60], r: [8, 8, 8], rir: [2, 2, 2] };
      S.draft = makeDraft(S.si); render();
    }, [alts, barra]);
    const peso = () => pg.evaluate(() => [S.draft.w, ...[...document.querySelectorAll(`[data-slot="${S.si}"] input.cell[data-f="w"]`)].map(c => +c.value)]);
    const cambiar = k => pg.evaluate(k => act('pick', String(k)), k);
    const escribir = async w => { const c = pg.locator('.cur-card .sl-row.cur input[data-f="w"]'); await c.fill(String(w)); await c.blur(); await espera(200); };
    await poner(['press_banca_mancuernas', 'press_banca_barra'], true);
    await escribir(24); await marcar(pg, { r: 10 }); await cambiar(1);
    igual(await peso(), [60, 24, 60, 60], 'usa la última vez con barra');
    await escribir(62.5); await cambiar(0); igual((await peso())[0], 24, 'vuelve al de la mancuerna');
    await poner(['press_banca_mancuernas', 'press_banca_barra']);
    await escribir(24); await marcar(pg, { r: 8 }); await cambiar(1);
    igual(await peso(), [57.5, 24, 57.5, 57.5], 'sin historial: en la barra se levanta más que con dos mancuernas');
    igual(await pg.evaluate(() => document.querySelector('.cur-card').innerText.includes('24 kg por mano')), true, 'dice de dónde sale');
    igual(await pg.evaluate(() => { const v = resumenSesion().vol; S.logs = [{ ex: 'pullover_mancuerna', si: S.si, w: 20, r: 10, rir: 2, drops: [{ w: 10, r: 5 }] }, { ex: 'press_banca_barra', si: S.si, w: 60, r: 10, rir: 2 }]; return [v, resumenSesion().vol]; }), [384, 850], 'peso movido');
    await poner(['press_banca_barra', 'press_banca_mancuernas'], true); await cambiar(1);
    igual((await peso())[0], 24, 'de barra a mancuernas, 17 % menos entre las dos');
    igual(await pg.evaluate(() => { EX.press_banca_barra.last = { w: 100, ws: [100], r: [3], rir: [2] }; return makeDraft(S.si).w; }), 36, 'a pocas reps, parte más liviano');
    igual(await pg.evaluate(() => { DAY[S.si].alts = ['press_inclinado_mancuernas', 'press_inclinado_barra']; EX.press_inclinado_barra.last = { w: 60, ws: [60], r: [8], rir: [2] }; S.alt[S.si] = 0; const w = makeDraft(S.si).w; S.alt[S.si] = 1; return w; }), null, 'donde no se midió, no sugiere');
    igual(await pg.evaluate(() => { DAY[S.si].alts = ['press_banca_mancuernas', 'press_banca_maquina']; return makeDraft(S.si).w; }), null, 'en máquina no sugiere: la casilla parte vacía');
  },
  async 'las cuatro pestañas abren'({ pg }) {
    for (const t of ['hoy', 'progreso', 'cuenta', 'inicio']) {
      await pg.click(`nav.tabs [data-v="${t}"]`);
      igual(await pg.evaluate(() => [S.tab, document.querySelector('main').innerText.length > 50]), [t, true], t);
    }
  },
  async 'marcar una serie la sube a la nube'({ pg, s }) {
    const antes = new Set(s.T.series.keys());
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg);
    await hasta(() => nuevas(s, antes).length === 1, 'la serie llega');
  },
  async 'marcar y terminar al tiro cierra la sesión'({ pg, s }) {
    const antes = new Set(s.T.sesiones.keys());
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await marcar(pg); await pg.evaluate(() => act('finish'));
    await hasta(() => [...s.T.sesiones.values()].some(f => !antes.has(f.id) && f.fin), 'la sesión sube cerrada');
    igual(await pg.evaluate(() => S.sesionId), null, 'no queda sesión en curso');
  },
  async 'terminar guarda los descansos y abre el resumen y el informe'({ pg, s }) {
    const antes = new Set(s.T.sesiones.keys());
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await marcar(pg); await espera(1500); await pg.evaluate(() => act('restFin')); await marcar(pg); await pg.evaluate(() => act('finish'));
    await hasta(() => pg.evaluate(() => S.pag === 'resumen' && document.querySelectorAll('.res-dato').length > 2), 'el resumen');
    const nueva = () => [...s.T.sesiones.values()].find(f => !antes.has(f.id) && f.fin);
    await hasta(nueva, 'la sesión sube cerrada');
    igual(JSON.parse(nueva().notas || '{}').descansos?.length >= 1, true, 'descansos en la sesión');
    await pg.evaluate(() => act('pagCerrar')); await espera(300);
    await pg.evaluate(id => act('hsAbrir', id), nueva().id);
    await hasta(() => pg.evaluate(() => S.pag === 'informe' && document.body.innerText.includes('Ejercicios')), 'el informe');
  },
  async 'terminar pregunta, y el resumen deja retomar lo que faltó en la misma sesión'({ pg, s }) {
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo), 'la primera lectura'); // si no, compara la semana a medio leer
    const antes = new Set(s.T.sesiones.keys()), series = new Set(s.T.series.keys()), t = Date.now(); await pg.clock.setFixedTime(t);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    // un ejercicio agregado solo por hoy y otro que queda en la rutina después de él: cada serie sigue en su lugar
    const [hoy, enRutina] = await pg.evaluate(() => { const id = Object.keys(EX).find(e => !DAY.some(d => d.alts.includes(e))); act('recupEj', `${id},2`); DAY.push(nuevoSlot(Object.keys(EX).reverse().find(e => !DAY.some(d => d.alts.includes(e))))); render(); return [id, DAY.length - 1]; });
    await marcar(pg); await pg.evaluate(j => { S.si = j; S.draft = makeDraft(j); }, enRutina); await marcar(pg, { w: 10, r: 10 });
    const foto = () => pg.evaluate(() => [DAY.map(d => d.alts[0]), S.logs.map(l => [l.si, l.ex]), S.logs.map(l => EX[l.ex].last && EX[l.ex].last.r)]), una = await foto(), semana = await pg.evaluate(() => weekly(false)[EX[S.logs[0].ex].p[0]]);
    await pg.click('main [data-a="finPedir"]'); igual(await pg.evaluate(() => [!!S.startAt, S.pag || null]), [true, null], 'pregunta antes de terminar');
    await pg.click('.sheet [data-a="finNo"]'); igual(await pg.evaluate(() => S.logs.length), 2, 'continuar sigue igual');
    await pg.clock.setFixedTime(t + 60e3); await pg.evaluate(() => act('finPedir')); await pg.evaluate(() => pagIr(900)); await espera(200); await pg.click('.sheet [data-a="finSi"]');
    const nueva = () => [...s.T.sesiones.values()].filter(f => !antes.has(f.id));
    await hasta(() => nueva()[0]?.fin, 'la sesión sube cerrada'); await espera(600); igual(await pg.evaluate(() => pagY()), 0, 'el resumen abre arriba');
    igual(await pg.evaluate(id => [...document.querySelectorAll('.res-falta b')].some(b => b.textContent === EX[id].n), hoy), true, 'lo de hoy sin hacer sale pendiente');
    await pg.clock.setFixedTime(t + 360e3); const ir = una[0].indexOf(hoy);
    await pg.click(`[data-a="resRetomar"][data-v="${ir}"]`);
    igual(await foto(), una, 'vuelve igual'); igual(await pg.evaluate(() => [S.si, S.home, S.pag, swElapsed()]), [ir, false, null, 60], 'en ese ejercicio y sin contar el resumen');
    await hasta(() => nueva()[0].fin === null, 'la nube la ve abierta de nuevo'); await espera(600);
    igual(await foto(), una, 'sigue igual al releer el registro'); igual(await pg.evaluate(() => S.logs.length && weekly(false)[EX[S.logs[0].ex].p[0]]), semana, 'la semana no la cuenta dos veces');
    await marcar(pg, { w: 10, r: 10 }); await pg.evaluate(() => act('finish'));
    await hasta(() => nueva()[0].fin && nuevas(s, series).length === 3, 'se cierra con la serie nueva');
    igual([nueva().length, new Set(nuevas(s, series).map(f => f.sesion_id)).size], [1, 1], 'una sola sesión');
  },
  async 'retomar funciona sin rutina y en Series pendientes'({ pg, s }) {
    const antes = new Set(s.T.sesiones.keys());
    await pg.evaluate(() => { act('empLibre', Object.keys(EX)[0]); }); await espera(500); await marcar(pg, { w: 10, r: 10 }); await pg.evaluate(() => act('finish')); await espera(500);
    await pg.evaluate(() => act('resRetomar', '0')); igual(await pg.evaluate(() => [S.logs.length, !!RUT[S.rut].libre, !!S.libGuardar]), [1, true, false], 'sin rutina'); await pg.evaluate(() => act('finish')); await espera(800);
    await pg.evaluate(() => { act('pagCerrar'); S.libGuardar = null; act('rutGo', String(RUT.findIndex(r => r.auto))); }); await espera(500);
    const a = await pg.evaluate(() => DAY.map(d => d.id)); await marcar(pg, { w: 10, r: 10 }); await pg.evaluate(() => act('finish')); await espera(900);
    await pg.evaluate(() => act('resRetomar', '1')); await espera(700);
    igual(await pg.evaluate(() => [DAY.map(d => d.id), S.logs.length, RUT.filter(r => r.auto).length]), [a, 1, 1], 'Series pendientes con los mismos ejercicios');
    igual([...s.T.sesiones.values()].filter(f => !antes.has(f.id)).length <= 2, true, 'sin sesiones de más');
  },
  async 'el descanso cuenta, se ajusta y avisa una sola vez'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await pg.evaluate(() => { window.avisos = 0; Object.defineProperty(navigator, 'vibrate', { value: x => { if (Array.isArray(x) && x.length > 3) avisos++; return true; } }); });
    const t = Date.now(); await pg.clock.setFixedTime(t); await marcar(pg);
    const largo = await pg.evaluate(() => S.restLen); await pg.evaluate(() => { act('restAbrir'); act('restPaso', '15'); act('restOk'); }); igual(await pg.evaluate(() => S.restLen), largo + 15, 'sumar 15 segundos');
    await pg.clock.setFixedTime(t + 40e3); await hasta(() => pg.evaluate(() => document.getElementById('restT').textContent === '0:40'), 'el tiempo corre');
    igual(await pg.evaluate(() => avisos), 0, 'todavía no avisa');
    await pg.clock.setFixedTime(t + (largo + 16) * 1e3); await hasta(() => pg.evaluate(() => document.getElementById('restBox').classList.contains('over')), 'pasa a rojo');
    await espera(2200); igual(await pg.evaluate(() => avisos), 1, 'avisa una vez');
    await pg.evaluate(() => act('restFin')); igual(await pg.evaluate(() => !!S.restEnd), false, 'terminar descanso lo cierra');
  },
  // Italo 2026-12-26: la app aprende de los descansos reales para estimar los minutos, y el cronómetro muestra los de la última vez
  async 'los minutos se aprenden de los tiempos reales, sin contar pausas, biseries ni marcas olvidadas'({ pg }) {
    // sesiones: por cada una, [ejercicio, serie, segundos desde la marca anterior, en biserie]
    const con = (ses, f) => pg.evaluate(([ses, f]) => {
      HISTORIA = ses.flatMap((xs, k) => { let t = Date.parse('2026-01-01T10:00:00Z') + k * 864e5; return xs.map(([ex, numero, s, bi]) => ({ sesion_id: `s${k}`, ejercicio_id: ex, numero, posicion: 1, biserie_con: bi || null, drop_de: null, hecha_en: new Date(t += s * 1000).toISOString() })); });
      return new Function(`return ${f}`)();
    }, [ses, f]);
    const [A, B] = await pg.evaluate(() => ['comp', 'iso'].map(t => RUT.flatMap(r => r.slots).find(d => d.type === t).alts[0]));
    const seg = (n, ex = A, tipo = 'comp') => `Math.round(serSeg('${tipo}', ${tipo === 'comp' ? 150 : 75}, '${ex}', ${n}))`;
    const viejo = 'RUT[0].slots.reduce((a, d) => a + d.sets * (45 + (d.type === "comp" ? 150 : 75)) / 60 + 2, 0)';
    igual(await con([], `[rutMins(RUT[0].slots) === Math.round(${viejo}), ${seg(2)}, descansoAntes()]`), [true, 195, null], 'sin historial, lo de siempre');
    const lento = n => Array(n).fill([[A, 1, 0], [A, 2, 230], [A, 3, 290], [B, 1, 400], [B, 2, 200]]);
    const uno = await con(lento(1), seg(3)), diez = await con(lento(10), `[${seg(2)}, ${seg(3)}, rutMins(RUT[0].slots) > ${viejo} + 5]`);
    igual([uno > 195 && uno < 250, diez[0] > 230 && diez[0] < 255, diez[1] > 265 && diez[1] <= 290, diez[2]], [true, true, true, true], `de a poco, y la última serie más lenta ${uno} ${diez}`);
    igual(await con(lento(10), seg(2, 'otro_ejercicio')) > 230, true, 'un ejercicio nuevo parte con el ritmo de los parecidos');
    igual(await con([[[A, 1, 0], [A, 2, 3000], [A, 3, 60, 'x'], [A, 4, 60]]], `[${seg(2)}, ritmo().porEx.size]`), [195, 0], 'pausa y biserie no cuentan');
    igual(await con([[[A, 1, 0], [A, 2, 400], [A, 3, 5]]], `ritmo().porEx.get('${A}').map(m => m.seg)`), [202.5, 202.5], 'una serie olvidada se reparte');
    // el plan a la medida cabe en los minutos elegidos también a su ritmo
    igual(await con(lento(10), `(() => { S.base = { clase: 'completo', min: 45, obj: 'musculo', foco: [] }; const p = baseArmado(); S.base = null; return p.rutinas.every(r => r.slots.length > 2 && minsArmado(r) <= 46); })()`), true, 'el plan cabe');
  },
  async 'arriba sale la hora de término, y no se corre mientras descansas'({ pg }) {
    const t = Date.now(); await pg.clock.setFixedTime(t); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const ver = () => pg.evaluate(() => { const [a, b] = [...document.querySelectorAll('#swFalta span')].map(x => x.textContent); return [+a.match(/~(\d+) min/)[1], b ?? null, `fin ~${hhmm(Date.now() + faltaMins() * 60e3)}`]; });
    await marcar(pg); const [m0, h0, esperada] = await ver(); igual(h0, esperada, 'la hora');
    await pg.clock.setFixedTime(t + 60e3); await hasta(async () => (await ver())[0] === m0 - 1, 'faltar un minuto menos'); igual((await ver())[1], h0, 'descansando, la hora sigue');
    await pg.clock.setFixedTime(t + 20 * 60e3); await hasta(async () => (await ver())[1] !== h0, 'atrasarse si te pasas de lo habitual');
    await pg.evaluate(() => { S.salidaNo = S.lastAct; act('sw'); }); igual(await pg.evaluate(() => document.querySelectorAll('#swFalta span').length), 1, 'en pausa no promete una hora');
    // con una sola serie pendiente y pasado su tiempo, todavía no está terminada
    await pg.evaluate(() => { act('sw'); const u = viewOrder().at(-1); while (viewOrder().some(j => !isDone(j) && (j !== u || logsFor(u).length < nS(u) - 1))) { S.si = viewOrder().find(j => !isDone(j)); S.draft = makeDraft(S.si); Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); } S.salidaNo = S.lastAct; });
    const txt = () => pg.evaluate(() => faltaTxt().replace(/<[^>]+>/g, ' ')); await pg.clock.setFixedTime(t + 40 * 60e3);
    igual(/faltan ~1 min .*fin ~/.test(await txt()), true, `falta una serie: ${await txt()}`);
    await pg.evaluate(() => { S.si = viewOrder().find(j => !isDone(j)); S.draft = makeDraft(S.si); Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); }); igual(await txt(), 'terminada', 'con todo hecho');
  },
  async 'el cronómetro muestra cuánto descansaste la última vez antes de esa misma serie'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await pg.evaluate(() => {
      const ex = exIdOf(0), sig = exIdOf(1); let k = 0;
      HISTORIA = [[200, 200, 300], [190, 220, 340]].flatMap(([a, b, c]) => { let t = Date.parse('2026-01-01T10:00:00Z') + k++ * 864e5; return [[ex, 1, 0], [ex, 2, a], [ex, 3, b], [sig, 1, c]].map(([e, numero, s]) => ({ sesion_id: `s${k}`, ejercicio_id: e, numero, posicion: e === ex ? 1 : 2, drop_de: null, hecha_en: new Date(t += s * 1000).toISOString() })); });
    });
    const dice = () => pg.evaluate(() => document.querySelector('.rest-ult')?.textContent ?? null);
    await marcar(pg); igual(await dice(), 'Última vez ≈2:30', 'antes de la segunda');
    await marcar(pg); igual(await dice(), 'Última vez ≈3:00', 'antes de la tercera, con más cansancio');
    await pg.evaluate(() => act('restAbrir')); igual(await pg.evaluate(() => document.querySelector('.rest-antes').textContent), 'Última vez ≈3:00 · Promedio ≈2:45', 'en «Ajustar»'); await pg.evaluate(() => act('restNo'));
    await pg.setViewportSize({ width: 320, height: 700 }); igual(await pg.evaluate(() => { const b = document.getElementById('restBox'); const s = b.querySelector('.rest-sigue').getBoundingClientRect(); return [b.offsetHeight <= 60, b.scrollWidth <= b.clientWidth, s.height >= 44 && s.right <= innerWidth]; }), [true, true, true], 'cabe en 320 px, con «Seguir» a la vista');
    await pg.evaluate(() => { while (!isDone(0)) { Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); } }); igual(await dice(), 'Última vez ≈5:00', 'al pasar al ejercicio siguiente');
  },
  async 'el descanso va sobre la serie que viene y no cambia al tocar otro ejercicio'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const donde = () => pg.evaluate(() => { const b = document.getElementById('restBox'); return b && !b.closest('[data-slot]') && [restDonde(), String(logsFor(restDonde()).length)]; });
    const reloj = () => pg.evaluate(() => [S.restAt, S.restLen, S.restSlot]);
    await marcar(pg); const r0 = await reloj(); igual(await donde(), [0, '1'], 'antes de la segunda serie');
    // abajo, sobre las pestañas y a la vista aunque se deslice (Francois 2026-12-30)
    igual(await pg.evaluate(() => { pagIr(0); const b = document.querySelector('.des-barra').getBoundingClientRect(), n = document.querySelector('nav.tabs').getBoundingClientRect(); return [document.querySelectorAll('.ses-barra').length, b.bottom <= n.top, b.top > innerHeight / 2, [...document.querySelectorAll('.des-barra button')].map(x => x.textContent)]; }), [1, true, true, ['Ajustar', 'Seguir']], 'su lugar y sus botones');
    // editar, abrir y desarmar otro ejercicio con el dedo: ni el tiempo ni su lugar cambian
    const otro = '[data-slot="1"] input.cell[data-set="0"][data-f="w"]';
    await pg.fill(otro, '33'); await pg.press(otro, 'Tab'); await pg.click('[data-slot="1"] .sl-add [data-a="addSet"]'); await espera(200);
    igual([await pg.evaluate(() => S.si), await reloj(), await donde()], [1, r0, [0, '1']], 'al editar otro ejercicio');
    // una serie marcada en otro ejercicio sí parte de cero; deshacer una de antes no corta ese descanso
    await pg.evaluate(() => { Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); }); const r1 = await reloj(); igual([r1[2], await donde()], [1, [1, '1']], 'al marcar en otro');
    await espera(750); // recién marcada, un toque en el ✓ no la desmarca
    await pg.click('[data-slot="0"] .chk.on'); igual([await pg.evaluate(() => logsFor(0).length), await reloj()], [0, r1], 'deshacer en otro ejercicio');
    // al terminar el ejercicio pasa al siguiente que falta
    await pg.evaluate(() => { S.si = 0; S.draft = makeDraft(0); while (!isDone(0)) { Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); } }); igual((await donde())[0], 1, 'ejercicio terminado');
    await pg.click('[data-slot="1"] [data-a="fold"]'); igual((await donde())[0], 1, 'también con la tarjeta plegada');
  },
  async 'borrar una serie se lleva su descanso, y borrar una pendiente no corta el que corre'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const lee = () => pg.evaluate(() => [logsFor(0).length, (S.descansos || []).map(d => d.s), !!S.restEnd, !!document.getElementById('restBox')]);
    // el descanso anotado es lo que pasó menos los 40 s que dura la serie
    const pasa = seg => pg.evaluate(seg => { S.restAt -= seg * 1000; S.restEnd -= seg * 1000; }, seg);
    const borrar = async i => { await pg.evaluate(i => { S.swiped = '0:' + i; act('delSetAt', String(i), 0); }, i); };
    await pg.evaluate(() => act('addSet', undefined, 0)); // una de más, para que quede una pendiente
    await marcar(pg); await pasa(100); await marcar(pg); await pasa(130); await marcar(pg);
    const cerca = (x, y) => x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) <= 10), ve = async (n, ds, corre, cuando) => { const [a, b, c, d] = await lee(); igual([a, cerca(b, ds) ? ds : b, c, d], [n, ds, corre, corre], cuando); };
    await ve(3, [60, 90], true, 'tres series');
    await borrar(3); await ve(3, [60, 90], true, 'borrar la pendiente');
    await borrar(1); await ve(2, [90], true, 'borrar la del medio');
    await borrar(1); await ve(1, [], false, 'borrar la última');
  },
  async 'entre dos ejercicios se usa el descanso más largo de los dos'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const terminar = (a, b) => pg.evaluate(([a, b]) => {
      act('restFin'); S.logs = S.logs.filter(l => l.si !== 0); S.restPref = { 0: a, 1: b }; S.si = 0; S.draft = makeDraft(0);
      const largos = []; while (!isDone(0)) { Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); largos.push(S.restLen); } return [largos[0], largos.at(-1), S.restDe];
    }, [a, b]);
    igual(await terminar(150, 60), [150, 150, 0], 'del más largo al más corto');
    igual(await terminar(60, 150), [60, 150, 1], 'del más corto al más largo');
    // cambiarlo ahí cambia el del ejercicio que puso el tiempo, no el del que terminó
    await pg.evaluate(() => { act('restAbrir'); act('restPaso', '15'); });
    igual(await pg.evaluate(() => document.querySelector('.rest-sheet .eyebrow').textContent === DAY[1].name), true, 'la ventana dice cuál');
    await pg.evaluate(() => act('restOk')); igual(await pg.evaluate(() => [S.restLen, restSecs(0), restSecs(1)]), [165, 60, 165], 'guardar');
  },
  async 'el tiempo de descanso se cambia solo por hoy o para siempre'({ pg, s }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg);
    const rut = await pg.evaluate(() => RUT[S.rut].id), base = await pg.evaluate(() => S.restLen), nube = () => s.T.rutinas.get(rut)?.slots[0].descanso;
    await pg.click('.rest-mas'); await pg.click('.rest-ctl [data-v="15"]'); await pg.click('.rest-sheet [data-a="restOk"]');
    igual(await pg.evaluate(() => [S.restLen, restSecs(0), DAY[0].descanso ?? null, !!document.querySelector('.rest-sheet')]), [base + 15, base + 15, null, false], 'solo hoy');
    await pg.evaluate(() => act('finish')); await hasta(() => pg.evaluate(() => S.pag === 'resumen'), 'el resumen'); await pg.evaluate(() => act('resRetomar', '0'));
    igual(await pg.evaluate(() => [S.logs.length, restSecs(0), S.restEnd, S.restLog, !!document.getElementById('restBox')]), [1, base + 15, null, null, false], 'retomar conserva el tiempo de hoy, sin descanso corriendo');
    await pg.evaluate(() => { act('finish'); act('pagCerrar'); }); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home && !S.logs.length), 'otra sesión');
    igual(await pg.evaluate(() => restSecs(0)), base, 'el próximo entrenamiento vuelve al de siempre');
    await marcar(pg); await pg.click('.rest-mas'); await pg.click('.rest-ctl [data-v="15"]'); await pg.click('.rest-ctl [data-v="15"]'); await pg.click('.rest-sheet .seg [data-v="1"]'); await pg.click('.rest-sheet [data-a="restOk"]');
    await hasta(() => nube() === base + 30, 'queda en la rutina de la nube');
    await pg.evaluate(() => { act('finish'); act('pagCerrar'); }); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home && !S.logs.length), 'otra sesión');
    igual(await pg.evaluate(() => restSecs(0)), base + 30, 'para siempre');
  },
  async 'si olvidas terminar, pregunta la hora de salida y guarda con esa'({ pg, s }) {
    const antes = new Set(s.T.sesiones.keys()), t = Date.now(); await pg.clock.setFixedTime(t);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg);
    await pg.clock.setFixedTime(t + 31 * 60e3); await hasta(() => pg.evaluate(() => !!S.salidaProp && document.body.innerText.includes('¿Saliste a las')), 'la pregunta');
    await pg.evaluate(() => act('salidaSi')); await pg.evaluate(() => act('finSi')); await pg.clock.setFixedTime(t + 32 * 60e3);
    const f = () => [...s.T.sesiones.values()].find(x => !antes.has(x.id) && x.fin); await hasta(f, 'la sesión sube cerrada');
    igual(Math.round((Date.parse(f().fin) - t) / 60e3), 5, 'minutos hasta la salida');
  },
  async 'la sesión guiada y el peso inicial llegan a la serie'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await pg.evaluate(() => { EX[exIdOf(S.si)].last = null; S.draft = makeDraft(S.si); render(); act('pesoGuia'); act('pesoPaso', 'manual'); });
    await pg.fill('#pesoInicialValor', 'abc'); await pg.click('[data-a="pesoAplicar"]'); igual(await pg.evaluate(() => !!S.guiaPeso.error), true, 'un peso mal escrito avisa');
    await pg.fill('#pesoInicialValor', '22,5'); await pg.click('[data-a="pesoAplicar"]'); igual(await pg.evaluate(() => [S.guiaPeso, S.draft.w]), [null, 22.5], 'queda en la serie');
    await pg.evaluate(() => act('sesionVistaGuiada')); await pg.click('[data-a="sesionGuiaRegistrar"]');
    igual(await pg.evaluate(() => S.logs.length), 0, 'sin el esfuerzo no registra'); await pg.selectOption('#guiaReserva', '2'); await pg.click('[data-a="sesionGuiaRegistrar"]');
    igual(await pg.evaluate(() => [S.logs.length, S.logs[0].w]), [1, 22.5], 'la guiada la registra');
  },
  async 'marcar por partes deja lo mismo que redibujar todo'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await pg.evaluate(() => { window.porPartes = 0; const f = cambiarPartes; cambiarPartes = (...a) => { const x = f(...a); if (x) porPartes++; return x; }; });
    for (let i = 0; i < 5; i++) {
      await marcar(pg); await espera(350);
      const [a, b] = await pg.evaluate(() => {
        const ver = () => sinReloj(document.getElementById('root').innerHTML).replace(/ style="[^"]*"/g, '').replace(/ (pulse|enter|kaching|on-rec)\b/g, '').replace(/>\s+</g, '><') + [...document.querySelectorAll('.bodyfab canvas')].map(c => c.toDataURL()).join();
        const x = ver(); render(); return [x, ver()];
      });
      igual(a === b, true, `serie ${i + 1} igual`);
    }
    igual(await pg.evaluate(() => porPartes >= 4), true, 'se usó el cambio por partes');
  },
  // El ⋯ de cada opción estuvo meses fuera de su foto (2026-12-25)
  async 'el botón ⋯ de cada opción se ve y abre cómo se hace'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const fuera = await pg.evaluate(() => [...document.querySelectorAll('.opt-pic > .opt-info')].filter(b => {
      const a = b.getBoundingClientRect(), f = b.parentElement.getBoundingClientRect(); return a.top < f.top || a.bottom > f.bottom || a.left < f.left || a.right > f.right;
    }).length);
    igual(fuera, 0, 'botones fuera de su foto');
    await pg.touchscreen.tap(...await centro(pg, '.cur-card .opt-info'));
    await hasta(() => pg.evaluate(() => S.exInfo === exIdOf(S.si)), 'la ficha de esa opción');
  },

  // Sin peso salía «0×9» en el informe y en la última vez (2026-12-25)
  async 'una serie sin peso se lee en repeticiones'({ pg }) {
    igual(await pg.evaluate(() => [serieTxt('dominadas', 0, 9), serieTxt('dominadas', 10, 8), serieTxt('dominadas', -20, 7), serieTxt('flexiones', 0, 15), serieTxt('press_banca_barra', 62.5, 6)]),
      ['9 reps', '+10×8', '−20×7', '15 reps', '62,5×6'], 'cómo se lee');
    await hasta(() => pg.evaluate(() => HISTORIA.some(x => x.ejercicio_id === 'dominadas' && x.peso === 0 && HIST.some(h => h.id === x.sesion_id))), 'la historia'); // HIST se arma un poco después que HISTORIA
    await pg.evaluate(() => { act('tab', 'hoy'); act('hsAbrir', HISTORIA.find(x => x.ejercicio_id === 'dominadas' && x.peso === 0 && HIST.some(h => h.id === x.sesion_id)).sesion_id); });
    await hasta(() => pg.evaluate(() => /Dominadas/.test(document.getElementById('root').innerText)), 'el informe');
    const txt = await pg.evaluate(() => document.getElementById('root').innerText);
    igual([/ \d+ reps/.test(txt), /(^|[^\d,.])0×/.test(txt)], [true, false], 'el informe');
  },

  async 'lo que se toca entrenando tiene una zona cómoda'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const chicos = await pg.evaluate(() => [...document.querySelectorAll('.chk.cur, .cell, [data-a="addSet"]')].filter(b => {
      b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      return ![-20, 20].every(d => { const e = document.elementFromPoint(x, y + d); return e === b || b.contains(e) || e?.closest('label')?.control === b; }); // tocar la etiqueta de una casilla la abre
    }).map(b => b.className + b.dataset.a));
    igual(chicos, [], 'botones chicos');
  },
  async 'cada recuadro de Inicio abre su página y vuelve'({ pg }) {
    const fallas = []; pg.on('pageerror', e => fallas.push(e.message));
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro');
    for (const k of ['fza', 'cump', 'mus']) igual(await pg.evaluate(k => {
      act('tab', 'inicio'); const b = document.querySelector(`#root [data-a="pag"][data-v="${k}"]`); if (!b) return 'sin botón';
      b.click(); const p = document.querySelector(`.pagina[data-pag="${k}"]`), ok = !!p && p.textContent.length > 60; act('pagCerrar'); return ok && !document.querySelector('.pagina');
    }, k), true, `página ${k}`);
    await pg.evaluate(() => { act('metasAbrir'); window.metaAntes = META.pecho[0]; act('metaPaso', 'pecho,1'); act('metasCerrar'); });
    igual(await pg.evaluate(() => META.pecho[0] - metaAntes), 1, 'cambiar una meta');
    igual(fallas, [], 'errores');
  },
  async 'la burbuja se arrastra, marca un punto y guarda el comentario'({ pg }) {
    await pg.evaluate(() => { act('tab', 'inicio'); FB.on = true; fbRender(); });
    const b = await pg.locator('.fb-burbuja').boundingBox(), x = b.x + 20, y = b.y + 20;
    await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x - 120, y - 200, { steps: 4 }); await pg.mouse.up();
    igual(await pg.evaluate(() => [FB.menu, JSON.parse(localStorage['gym-burbuja']).x === FB.x]), [false, true], 'arrastrar no abre el menú y guarda el lugar');
    await pg.mouse.click(x - 120, y - 200); await pg.click('[data-fb=marcar]'); await pg.mouse.click(150, 170);
    await pg.fill('#fbTexto', 'prueba'); await pg.click('[data-fb=enviar]');
    await hasta(() => pg.evaluate(() => !FB.card), 'enviar'); igual(await pg.evaluate(() => /Guardado|Gracias/.test(FB.toast)), true, 'aviso');
  },
  async 'arrastrar un slot en Editar rutina cambia el orden y lo sube'({ pg, s }) {
    await pg.evaluate(() => { act('tab', 'hoy'); act('rutEdit', '0'); }); await espera(200);
    const orden = () => pg.evaluate(() => RUT[0].slots.map(d => d.id)), [a, b, ...resto] = await orden(), card = i => `.ed-pagina .card.ed[data-ed="${i}"]`;
    const de = await centro(pg, card(0) + ' .ed-title'), q = await centro(pg, card(1)); await arrastrar(pg, de, [de[0], q[1] + 60]);
    igual(await orden(), [b, a, ...resto], 'el primero baja un lugar');
    igual(await pg.evaluate(() => [document.querySelectorAll('.ed-alzado').length, document.body.classList.contains('ed-arrastrando')]), [0, false], 'nada queda levantado');
    const id = await pg.evaluate(() => RUT[0].id); await hasta(() => JSON.stringify((s.T.rutinas.get(id).slots || []).map(d => d.id)) === JSON.stringify([b, a, ...resto]), 'sube a la nube');
  },
  async 'la semana: arrastrar una rutina la pone, la cambia de día y la saca'({ pg }) {
    await hasta(() => pg.evaluate(() => RUT.some(r => r.auto)), 'las series pendientes'); await semanaVacia(pg);
    const id = await pg.evaluate(() => { act('tab', 'hoy'); S.semana = [[], [], [], [], [], [], []]; act('semVer', '1'); return RUT[1].id; }), dia = d => `.sem-dia[data-sem="${d}"]`;
    const dias = () => pg.evaluate(id => semDiasDe(id), id);
    await pg.locator(`.rut-go[data-a="semAgregaPon"][data-v="1,${id}"]`).tap(); igual(await dias(), [1], 'agregarla al martes'); await espera(300);
    await arrastrar(pg, await centro(pg, `.sem-chip[data-chip="1,${id}"]`), await centro(pg, dia(3))); igual(await dias(), [3], 'del martes al jueves');
    await arrastrar(pg, await centro(pg, `.sem-chip[data-chip="3,${id}"]`), await centro(pg, dia(0)), 'touchCancel'); igual(await dias(), [3], 'si el navegador corta el gesto no cambia');
    const p = await centro(pg, `.sem-chip[data-chip="3,${id}"]`); await arrastrar(pg, p, [p[0], (await pg.evaluate(() => document.querySelector('.sem').getBoundingClientRect().bottom)) + 40]); igual(await dias(), [], 'fuera del calendario se saca');
    igual(await pg.evaluate(() => document.querySelectorAll('.sem-fant, .sem-drop').length), 0, 'no quedan restos');
  },
  // Francois 2026-12-30: el nombre de una rutina se cambia a la vista, al crearla, al terminarla y en Entrenamiento
  async 'nombres: la rutina se renombra desde su día, sigue en la semana, se deshace y sube a la nube'({ pg, s }) {
    const t = sel => pg.locator(sel).first().tap(), v = () => pg.evaluate(() => { const r = RUT[0]; return [r.name, document.querySelector('.hoja-dia .hoja-r b')?.textContent, HIST.filter(h => h.rid === r.id && diaNum(h.f) >= lunesHoy()).every(h => h.nombre === r.name)]; });
    await pg.evaluate(() => { act('tab', 'hoy'); const d = hoyDia(); semHechos = () => []; S.semana = semNorm([]); S.semana[d] = [RUT[0].id]; act('semVer', String(d)); }); const [era] = await v();
    await t('.hoja-dia [data-a="nomAbrir"]'); igual([await pg.inputValue('#nomTxt'), await pg.evaluate(() => document.activeElement.id)], [era, 'nomTxt'], 'parte con su nombre y el teclado abierto');
    await pg.fill('#nomTxt', '   '); await t('[data-a="nomListo"]'); igual([await pg.locator('.nom-sheet [role="alert"]').textContent(), (await v())[0]], ['Escribe un nombre', era], 'vacío no se guarda');
    await pg.fill('#nomTxt', '  Pierna   <b>fuerte</b> '); await pg.press('#nomTxt', 'Enter'); const N = 'Pierna <b>fuerte</b>'; igual(await v(), [N, N, true], 'cambia y va como texto');
    await pg.evaluate(() => cola); await hasta(() => [...s.T.rutinas.values()].some(r => r.nombre === N), 'subir a la nube');
    await t('#avisoBreve button'); igual(await v(), [era, era, true], 'deshacer');
    await pg.evaluate(() => { S.semHoja = null; act('semVer', '7'); act('rutVer', '0'); }); igual(await pg.locator('.rut-chips [data-a="nomAbrir"]').count(), 1, 'también en Todas, y la tarjeta de atrás no se abre');
  },
  async 'nombres: al terminar, el resumen y el entrenamiento guardado toman el nombre nuevo'({ pg }) {
    await entrenar(pg); await marcar(pg); await pg.evaluate(() => act('finish')); await pg.locator('.res-cab [data-a="nomAbrir"]').tap(); await pg.fill('#nomTxt', 'Mi rutina'); await pg.locator('[data-a="nomListo"]').tap();
    igual(await pg.evaluate(async () => { await cola; await recargarRegistro(); return [document.querySelector('.res-cab .eyebrow').textContent.endsWith('· Mi rutina'), RUT[0].name, HIST.find(h => h.id === S.finRes.retomar.h.id).nombre, HIST.some(h => h.rid === RUT[0].id && diaNum(h.f) < lunesHoy() && h.nombre === 'Mi rutina')]; }), [true, 'Mi rutina', 'Mi rutina', false], 'el de hoy sí; los de otras semanas conservan el suyo');
  },
  async 'nombres: en Editar rutina no queda vacío, y al armar una se elige antes de guardar'({ pg }) {
    const era = await pg.evaluate(() => { act('tab', 'hoy'); act('rutEdit', '0'); return RUT[0].name; });
    await pg.fill('#rutName', 'Otra'); await pg.fill('#rutName', ''); await pg.evaluate(() => act('edClose')); igual(await pg.evaluate(() => RUT[0].name), era, 'vacío conserva el que tenía');
    await pg.evaluate(() => { act('rutNew'); act('crearObjetivo'); act('basePrev'); }); await pg.fill('#baseNom', 'Full body corto'); await pg.locator('[data-a="baseUsar"]').tap(); igual(await pg.evaluate(() => RUT.filter(r => r.name === 'Full body corto').length), 1, 'según mi objetivo');
    await pg.evaluate(() => { act('rutNew'); act('crearManual'); }); await pg.locator('#rutName').tap(); igual(await pg.evaluate(() => { const c = document.getElementById('rutName'); return c.selectionEnd - c.selectionStart; }), 12, '«Rutina nueva» queda elegida para escribir encima');
  },
  async 'nombres: el plan y sus rutinas se nombran al crearlo, se cambian después y sobreviven a cambiar los días'({ pg }) {
    await pg.evaluate(() => { act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'n:4'); act('tempPon', 'ver:0'); }); await pg.fill('#nvaNom', 'Lunes duro'); await pg.fill('#planNom', 'Verano 2027'); await pg.evaluate(() => { act('tempCrear'); act('planPag'); });
    const v = () => pg.evaluate(async () => { await cola; return [S.temporada.nom, document.querySelector('.plan-pan .temp-n').textContent, RUT.filter(r => r.name === 'Lunes duro').length]; }); igual(await v(), ['Verano 2027', 'Verano 2027', 1], 'al crear');
    await pg.locator('.plan-pan [data-a="nomAbrir"]').tap(); await pg.fill('#nomTxt', 'Fuerza <i>'); await pg.locator('[data-a="nomListo"]').tap(); igual(await v(), ['Fuerza <i>', 'Fuerza <i>', 1], 'desde su tarjeta');
    igual(await pg.evaluate(() => { act('tab', 'inicio'); const x = document.querySelector('.plan-ini h2').textContent; act('tab', 'hoy'); return x; }), 'Fuerza <i>', 'en Inicio');
    const dias = await pg.evaluate(async () => { const id = RUT.find(r => r.name === 'Lunes duro').id, out = []; for (const n of [3, 5, 2, 6, 4]) { act('tempAjustar'); act('tempPon', `n:${n}`); const ve = [...document.querySelectorAll('.temp-dia b')].some(b => b.textContent === 'Lunes duro'); act('tempGuardaCambios'); await cola; const r = RUT.find(r => r.id === id), va = S.temporada.rut.includes(id); out.push([r?.name, va === ve, S.temporada.nom]); } return out; });
    igual(dias, Array(5).fill(['Lunes duro', true, 'Fuerza <i>']), 'cambiar los días no le quita el nombre, y la vista previa dice lo que queda');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer'); igual(await pg.evaluate(() => S.temporada.nom), 'Fuerza <i>', 'sigue al volver a abrir');
  },
  // Francois 2026-12-31: un círculo con la foto de la persona a la derecha del correo, en Cuenta
  async 'foto de perfil: se elige, se acomoda en el círculo, queda en la nube y se puede quitar'({ pg, s }) {
    await pg.evaluate(() => act('tab', 'cuenta'));
    // 300 × 600: arriba roja, abajo azul
    const png = Buffer.from(await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 600; const g = c.getContext('2d'); g.fillStyle = '#f00'; g.fillRect(0, 0, 300, 300); g.fillStyle = '#00f'; g.fillRect(0, 300, 300, 300); return c.toDataURL().split(',')[1]; }), 'base64');
    const elegir = async (sel, f) => { const [ch] = await Promise.all([pg.waitForEvent('filechooser'), pg.locator(sel).tap()]); await ch.setFiles(f); };
    const nube = () => [...s.T.ajustes.values()].map(a => a.datos?.foto)[0], foto = { name: 'yo.png', mimeType: 'image/png', buffer: png };
    igual(await pg.evaluate(() => { const c = document.querySelector('.foto-yo .foto-circ').getBoundingClientRect(), t = document.querySelector('.cuenta-quien').getBoundingClientRect(); return [document.querySelector('.foto-yo').innerText.trim(), Math.round(c.width) === Math.round(c.height), c.left >= t.right]; }), ['Pon tu mejor foto en el gym', true, true], 'sin foto invita, redonda y a la derecha del correo');
    await elegir('.foto-yo', { name: 'nota.png', mimeType: 'image/png', buffer: Buffer.from('no soy una foto') }); await hasta(() => pg.evaluate(() => /No se pudo abrir/.test(document.getElementById('avisoBreve')?.textContent)), 'avisar que no es una foto');
    await elegir('.foto-yo', foto); await pg.waitForSelector('.foto-recorte img'); const F = () => pg.evaluate(() => ({ x: S.fotoF.x, y: S.fotoF.y, z: S.fotoF.z }));
    const [x, y] = await centro(pg, '.foto-recorte'), c = await pg.context().newCDPSession(pg), t = (type, ...p) => c.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
    await t('touchStart', [x, y - 100]); for (let i = 1; i <= 8; i++) await t('touchMove', [x, y - 100 + i * 60]); await t('touchEnd');
    igual(await F(), { x: 150, y: 150, z: 1 }, 'arrastrada hacia abajo llega al borde y no se pasa');
    await t('touchStart', [x - 30, y], [x + 30, y]); for (let i = 1; i <= 6; i++) await t('touchMove', [x - 30 - i * 5, y], [x + 30 + i * 5, y]); await t('touchEnd'); const z = (await F()).z;
    igual([z > 1.7 && z < 2.3, await pg.evaluate(() => Math.abs(document.getElementById('fotoZoom').value - S.fotoF.z) < .02)], [true, true], `dos dedos acercan y la barra lo sigue (${z})`);
    await pg.locator('.foto-recorte').focus(); const y0 = (await F()).y; await pg.keyboard.press('ArrowUp'); igual((await F()).y > y0, true, 'también con las flechas');
    await pg.evaluate(() => { const r = document.getElementById('fotoZoom'); r.value = 1; r.dispatchEvent(new Event('input', { bubbles: true })); fotoPoner(150, 0); });
    await pg.locator('[data-a="fotoGuardar"]').tap(); await hasta(() => nube(), 'subir a la nube');
    const mira = () => pg.evaluate(async () => { const im = document.querySelector('.foto-yo img'); await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const [r, , b] = g.getImageData(160, 300, 1, 1).data; return [c.width, c.height, r > 200 && b < 60, im.src.length < 60000]; });
    igual(await mira(), [320, 320, true, true], 'guardada chica, con lo que se eligió (la parte roja)');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => !!S.foto), 'leerla'); await pg.evaluate(() => act('tab', 'cuenta')); igual(await mira(), [320, 320, true, true], 'sigue al volver a abrir');
    await pg.locator('.foto-yo').tap(); await pg.locator('[data-a="fotoQuitar"]').tap(); await hasta(() => nube() === null, 'quitarla de la nube');
    await pg.locator('#avisoBreve button').tap(); await hasta(() => nube(), 'deshacer'); igual(await mira(), [320, 320, true, true], 'vuelve igual');
    igual(await pg.evaluate(() => ['data:image/svg+xml;base64,AAAA', 'https://otro.cl/x.jpg', 'data:image/png;base64,AA" onerror="x', 5, null].map(fotoValida)), [null, null, null, null, null], 'de la nube solo se acepta una imagen');
  },
  // Francois 2026-12-31: fotos del físico, cuando la persona quiera. Quedan solo en el celular
  async 'fotos de progreso: se agregan, se comparan, se corrigen y se eliminan'({ pg, s }) {
    const png = async col => Buffer.from(await pg.evaluate(col => { const c = document.createElement('canvas'); c.width = 900; c.height = 2400; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 900, 2400); return c.toDataURL().split(',')[1]; }, col), 'base64');
    const elegir = async (buffer, name = 'yo.png') => { const [ch] = await Promise.all([pg.waitForEvent('filechooser'), pg.locator('[data-a="fisAgregar"]').tap()]); await ch.setFiles({ name, mimeType: 'image/png', buffer }); };
    const agregar = async (col, dia, pose) => { const n = await pg.evaluate(() => S.fis.lista.length); await elegir(await png(col)); await pg.waitForSelector('#fisDia'); await pg.fill('#fisDia', dia); await pg.locator(`[data-a="fisPon"][data-v="pose:${pose}"]`).tap(); await pg.locator('[data-a="fisGuardar"]').tap(); await hasta(() => pg.evaluate(n => S.fis.lista.length === n + 1 && !S.fisF, n), 'guardar la foto'); };
    const dias = () => pg.evaluate(() => S.fis.lista.map(x => x.dia)), par = () => pg.evaluate(() => fisPar()?.map(x => x.dia) || null), abrir = async () => { await hasta(() => pg.evaluate(() => !!S.fis), 'leer las fotos'); await pg.evaluate(() => { act('tab', 'progreso'); act('pag', 'fotos'); }); };
    await abrir(); igual(await pg.locator('.fis-vacia').count(), 1, 'sin fotos invita');
    await elegir(Buffer.from('no soy una foto')); await hasta(() => pg.evaluate(() => /No se pudo abrir/.test(document.getElementById('avisoBreve')?.textContent)), 'avisar que no es una foto');
    await elegir(await png('#0f0')); await pg.waitForSelector('#fisDia'); const manana = await pg.evaluate(() => claveDia(diaNum(new Date()) + 1)); await pg.fill('#fisDia', manana); await pg.locator('[data-a="fisGuardar"]').tap();
    igual([await pg.locator('.fis-mal').innerText(), await dias()], ['La fecha no puede ser después de hoy.', []], 'una fecha que no ha pasado no se guarda'); await pg.evaluate(() => act('fisCerrar'));
    await agregar('#f00', '2026-03-10', 'frente'); igual(await par(), null, 'con una sola no hay qué comparar');
    await agregar('#0f0', '2025-12-01', 'espalda'); igual([await dias(), await par()], [['2026-03-10', '2025-12-01'], null], 'por fecha, y no compara poses distintas');
    await agregar('#00f', '2026-09-15', 'frente'); await agregar('#ff0', '2026-06-01', 'frente'); igual(await par(), ['2026-03-10', '2026-09-15'], 'la primera y la última de la misma pose');
    igual(await pg.locator('.fis-par').locator('xpath=..').locator('.slot-head .small').innerText(), '6 meses', 'cuánto pasó');
    // la grande se guarda de 1600 px y reemplaza a la chica
    await hasta(() => pg.evaluate(() => [...document.querySelectorAll('.fis-marco img')].every(i => i.src.startsWith('blob:') && i.naturalHeight === 1600)), 'ver las fotos grandes');
    await pg.locator('[data-a="fisElige"][data-v="a"]').tap(); await pg.locator('[data-a="fisVer"]').nth(1).tap(); igual(await par(), ['2026-06-01', '2026-09-15'], 'se elige cuál va a la izquierda');
    // corregir, eliminar y deshacer
    await pg.locator('[data-a="fisVer"]').last().tap(); await pg.locator('[data-a="fisCorregir"]').tap(); await pg.locator('[data-v="mom:ayunas"]').tap(); await pg.fill('#fisDia', '2026-01-05'); await pg.locator('[data-a="fisGuardar"]').tap();
    await hasta(async () => String(await dias()) === '2026-09-15,2026-06-01,2026-03-10,2026-01-05', 'corregir la fecha'); igual(await pg.locator('.fis-hoja p').innerText(), 'Espalda · En ayunas', 'y el momento');
    const [baja] = await Promise.all([pg.waitForEvent('download'), pg.evaluate(() => { navigator.canShare = () => false; act('fisCopia'); })]); igual(baja.suggestedFilename(), 'woodgym-2026-01-05-espalda.jpg', 'guardar una copia');
    await pg.locator('[data-a="fisEliminar"]').tap(); await hasta(async () => (await dias()).length === 3, 'eliminar'); await pg.locator('#avisoBreve button').tap(); await hasta(async () => (await dias()).length === 4, 'deshacer');
    // sigue al volver a abrir; Progreso dice cuántas hay sin mostrar ninguna; a la nube van a un espacio aparte
    await pg.evaluate(async () => { await cola; await DB.sincronizar(); }); await pg.reload(); await pg.waitForSelector('nav.tabs'); await abrir(); igual((await dias()).length, 4, 'siguen al volver a abrir');
    await pg.evaluate(() => act('pagCerrar')); igual(await pg.evaluate(() => [document.querySelector('#pg-fotos .pg-resumen-valor').innerText, document.querySelectorAll('#pg-fotos img').length, fisUrls.size]), ['4 fotos', 0, 0], 'en Progreso, solo cuántas');
    igual(await pg.evaluate(async () => /base64/.test(JSON.stringify((await DB.ajustes.leer()).fotosFis))), false, 'en los ajustes van solo la fecha y la pose, nunca la foto');
    // otra cuenta en el mismo celular no las ve, y las de sin cuenta pasan a la cuenta al entrar
    igual(await pg.evaluate(async () => {
      const mio = fisQuien(), x = { ...S.fis.lista[0], id: 'inv' }, r = []; PRUEBAS = true; await fisCargar(); r.push(S.fis.lista.length); PRUEBAS = false;
      await fisPoner(x, new ArrayBuffer(8), 'invitado'); await fisCargar(); r.push(S.fis.lista.length, (await fisTx('readonly', a => a.getAll(), 'invitado')).length);
      await fisBorrarBase(mio); S.fis = null; await fisCargar(); r.push(S.fis.lista.length); return r;
    }), [0, 5, 0, 0], 'cada cuenta con las suyas, y al borrar la cuenta se van');
  },
  // Francois 2026-12-31: «sí, mejor en la nube… en Supabase». Suben solas, se recuperan en otro celular y eliminar vale en todos
  async 'fotos de progreso en la nube: suben, vuelven en otro celular y se eliminan en todos'({ pg, s }) {
    const cuantas = () => pg.evaluate(() => S.fis.lista.length), donde = () => pg.locator('#fisDonde').innerText(), quieta = () => hasta(() => pg.evaluate(async () => { await cola; return !fisAndando; }), 'terminar de sincronizar');
    const poner = (id, dia) => pg.evaluate(async ([id, dia]) => { const c = document.createElement('canvas'); c.width = 60; c.height = 80; c.getContext('2d').fillRect(0, 0, 60, 80); const b = await new Promise(r => c.toBlob(r, 'image/jpeg')), x = { id, dia, pose: 'frente', mom: null, creado: Date.now(), mini: c.toDataURL('image/jpeg') }; await fisPoner(x, await b.arrayBuffer()); S.fis.lista = fisOrden([...S.fis.lista, x]); fisSync(); render(); }, [id, dia]);
    await hasta(() => pg.evaluate(() => !!S.fis), 'leer las fotos'); await pg.evaluate(() => { act('tab', 'progreso'); act('pag', 'fotos'); });
    // todavía sin el espacio en la base: queda en el celular y se dice
    s.ctl.fallar.storage = 400; await poner('a', '2026-01-01'); await quieta(); igual([await donde(), s.ctl.fotos.size], ['No se pudo subir 1 foto a tu cuenta. Sigue en este celular.', 0], 'sin poder subir'); delete s.ctl.fallar.storage;
    await poner('b', '2026-02-01'); await quieta(); await hasta(async () => /Se guardan en tu cuenta/.test(await donde()), 'subir las dos'); igual([...s.ctl.fotos.keys()].map(k => k.split('/')[1]).sort(), ['a.jpg', 'b.jpg'], 'cada una en su carpeta');
    // otro celular: base vacía, los datos llegan con los ajustes y las fotos se bajan al abrir la página
    const nuevo = () => pg.evaluate(async () => { await fisBorrarBase(fisQuien()); fisSuelta(); S.fis = null; S.pag = null; await fisCargar(); }); await nuevo(); await quieta(); igual(await cuantas(), 0, 'cerrada no gasta datos');
    await pg.evaluate(() => act('pag', 'fotos')); await quieta(); igual(await pg.evaluate(() => S.fis.lista.map(x => [x.id, x.dia, x.mini.startsWith('data:image/jpeg')])), [['b', '2026-02-01', true], ['a', '2026-01-01', true]], 'vuelven');
    // deshacer una eliminada la sube otra vez; eliminarla de verdad la saca de los dos lados
    await pg.evaluate(() => { S.fisV = 'a'; act('fisEliminar'); }); await hasta(async () => await cuantas() === 1, 'eliminar'); await quieta(); igual(s.ctl.fotos.size, 1, 'también en la nube'); await pg.locator('#avisoBreve button').tap(); await hasta(async () => await cuantas() === 2, 'deshacer'); await hasta(() => s.ctl.fotos.size === 2, 'vuelve a subir');
    await quieta(); await pg.evaluate(() => { fisAnota({ b: 1 }); fisSync(); }); await hasta(async () => await cuantas() === 1, 'eliminada en otro celular se va de este');
    await quieta(); await pg.evaluate(() => { S.fotosFis = {}; fisSync(); }); await quieta(); igual(await cuantas(), 1, 'si la lista llega vacía no se borra nada');
    igual(await pg.evaluate(() => { PRUEBAS = true; const r = fisConNube(); PRUEBAS = false; return r; }), false, 'el modo pruebas no sube nada');
    await pg.route('**/rpc/borrar_mi_cuenta', r => r.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } })); await pg.evaluate(() => DB.cuenta.borrar()); igual(s.ctl.fotos.size, 0, 'al borrar la cuenta no queda ninguna en la nube');
  },
  // Francois 2026-12-30: carpetas con el nombre que uno quiera para ordenar las rutinas
  async 'carpetas: se crean, se les cambia el nombre, se mueven rutinas y quedan en la nube'({ pg, s }) {
    const t = sel => pg.locator(sel).tap(), ver = () => pg.evaluate(() => carpetas().map(c => [c.n, carRuts(c.id).map(r => RUT.indexOf(r))]));
    await pg.evaluate(() => { act('tab', 'hoy'); S.semana = [[], [], [], [], [], [], []]; act('semVer', '7'); });
    igual(await pg.evaluate(() => document.querySelectorAll('.car').length), 0, 'sin carpetas la lista queda igual'); igual(await pg.evaluate(() => { act('rutVer', '0'); const n = document.querySelectorAll('[data-a="carElegir"]').length; act('rutVer', '0'); return n; }), 0, 'ni se pregunta por la carpeta');
    igual(await pg.locator('[data-a="carNueva"]').count(), 0, 'ni se ofrecen adentro'); await pg.evaluate(() => { act('todasNo'); act('carAbrir'); }); await t('[data-a="carListo"]'); igual(await pg.locator('#carMal').textContent(), 'Ponle un nombre', 'pide el nombre');
    await pg.fill('#carNom', 'Pierna <b>'); await pg.locator('[data-a="carMarca"]').first().tap(); igual(await pg.inputValue('#carNom'), 'Pierna <b>', 'marcar no borra el nombre'); await t('[data-a="carListo"]');
    igual(await ver(), [['Pierna <b>', [0]]], 'creada con su rutina'); igual(await pg.locator('.car-go b').first().textContent(), 'Pierna <b>', 'el nombre va como texto');
    // desde la rutina: a otra carpeta, nueva
    const id = await pg.evaluate(() => RUT[1].id); await t(`.rut-item[data-id="${id}"] .rut-go`); await t(`[data-a="carElegir"][data-v="${id}"]`); await t('.car-sheet [data-a="carNueva"]');
    await pg.fill('#carNom', 'pierna <B>'); await t('[data-a="carListo"]'); igual(await pg.locator('#carMal').textContent(), 'Ya tienes una carpeta con ese nombre', 'nombre repetido');
    await pg.fill('#carNom', 'En casa'); await t('[data-a="carListo"]'); igual(await ver(), [['Pierna <b>', [0]], ['En casa', [1]]], 'la segunda');
    // cambiar nombre, contenido y lugar de una
    await pg.locator('.car-h [data-a="carEditar"]').nth(1).tap(); await pg.fill('#carNom', 'Casa'); await pg.locator('[data-a="carMarca"]').first().tap(); await t('[data-a="carPos"][data-v="-1"]'); await t('[data-a="carListo"]');
    igual(await ver(), [['Casa', [0, 1]], ['Pierna <b>', []]], 'una rutina va en una sola carpeta'); await pg.evaluate(() => cola);
    await hasta(() => [...s.T.ajustes.values()].some(a => Object.values(a.datos?.carpetas || {}).some(c => c.n === 'Casa')), 'subir a la nube');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer'); igual(await ver(), [['Casa', [0, 1]], ['Pierna <b>', []]], 'sigue al volver a abrir');
    // eliminar la carpeta no toca las rutinas, y se puede deshacer
    const n = await pg.evaluate(() => RUT.length); await pg.evaluate(() => { act('tab', 'hoy'); act('semVer', '7'); }); await pg.locator('.car-h [data-a="carEditar"]').first().tap(); await t('[data-a="carQuitar"]');
    igual([await ver(), await pg.evaluate(() => RUT.length)], [[['Pierna <b>', []]], n], 'se va solo la carpeta'); await t('#avisoBreve button'); igual(await ver(), [['Casa', [0, 1]], ['Pierna <b>', []]], 'deshacer');
  },
  async 'carpetas: el ícono de Entrenamiento crea la primera y después lleva a ellas'({ pg }) {
    await pg.evaluate(() => { act('tab', 'hoy'); act('semVer', String(hoyDia())); S.semAgrega = S.semHoja = null; render(); });
    const ve = () => pg.evaluate(() => { const r = document.querySelector('.todas-sheet .car')?.getBoundingClientRect(); return !!r && r.top > 50 && r.bottom < innerHeight; });
    await pg.locator('[data-a="carAbrir"]').tap(); await pg.fill('#carNom', 'Mía'); await pg.locator('[data-a="carListo"]').tap(); await hasta(ve, 'quedar a la vista la recién creada');
    await pg.evaluate(() => { act('todasNo'); pagIr(0); }); igual(await pg.evaluate(() => document.querySelectorAll('.car').length), 0, 'Entrenamiento no muestra carpetas');
    await pg.locator('[data-a="carAbrir"]').tap(); await hasta(ve, 'llegar a las carpetas'); igual(await pg.evaluate(() => !!S.carF), false, 'sin abrir otra ventana');
  },
  async 'carpetas: arrastrar una rutina la guarda, y crear desde una carpeta la deja ahí'({ pg }) {
    const ver = () => pg.evaluate(() => carpetas().map(c => carRuts(c.id).length));
    const id = await pg.evaluate(() => { act('tab', 'hoy'); S.semana = [[], [], [], [], [], [], []]; act('semVer', '7'); carGuardar({ a: { n: 'Casa', o: 0 }, b: { n: 'Fuerza', o: 1 } }, {}); render(); document.querySelector('.rut-list').scrollIntoView({ block: 'start' }); pagMover(-120); return RUT[0].id; });
    const fila = `.rut-item[data-id="${id}"] .rut-go`, orden = () => pg.evaluate(() => RUT.filter(r => !interna(r)).map(r => r.id)), antes = await orden();
    await arrastrar(pg, await centro(pg, fila), await centro(pg, '.car[data-car="b"] .car-go')); igual([await ver(), await orden()], [[0, 1], antes], 'a la cerrada, sin cambiar el orden');
    await pg.locator('.car[data-car="b"] .car-go').tap(); const p = await centro(pg, fila); await arrastrar(pg, p, await centro(pg, '.car[data-car=""] .rut-go')); igual(await ver(), [0, 0], 'de vuelta afuera');
    igual(await pg.evaluate(() => document.querySelectorAll('.car-drop, .dragging').length), 0, 'no quedan restos');
    // las que arma la app también quedan en la carpeta desde donde se piden
    await pg.locator('.car[data-car="b"] [data-a="rutNew"]').tap(); const n = await pg.evaluate(() => { act('crearObjetivo'); act('baseUsar', '1'); return 1; }); igual(await ver(), [0, n], 'las armadas por la app');
    await pg.locator('.car[data-car="b"] [data-a="rutNew"]').tap(); await pg.locator('[data-a="crearManual"]').tap(); igual(await pg.locator('.ed-pagina [data-a="carElegir"] b').textContent(), 'Fuerza', 'la nueva ya dice su carpeta');
    await pg.evaluate(() => { act('rutCancelar'); }); igual([await ver(), await pg.evaluate(() => Object.keys(S.rutCarpeta).length)], [[0, n], n], 'cancelarla no deja nada');
  },
  async 'la semana: el nombre cabe en su ficha, con varias rutinas dice cuántas, y se mueve arrastrando o con «Mover»'({ pg }) {
    await hasta(() => pg.evaluate(() => RUT.some(r => r.auto)), 'las series pendientes');
    const ficha = d => pg.evaluate(d => { const e = document.querySelector(`.sem-dia[data-sem="${d}"]`); return [...e.querySelectorAll('.sem-chip, .sem-mas, .sem-nada')].map(x => x.textContent); }, d);
    const [a, b] = await pg.evaluate(() => { RUT.push({ id: 'vacia', name: 'Rutina nueva', last: null, slots: [] }); const r = RUT.filter(x => !interna(x)); semCump = d => d === 5 ? 'ok' : null; semHechos = () => [];
      S.semana = [[r[0].id], [r[1].id], [], ['vacia'], [], [], [r[0].id, r[1].id]]; S.semRecup = 6; act('tab', 'hoy'); return r.map(x => x.name); });
    igual([await ficha(0), await ficha(1), await ficha(2), await ficha(5), await ficha(6)], [[a], [b], ['Libre'], ['Entrenado'], ['2 rutinas', 'Pendientes']], 'nombres de cada ficha');
    igual(await pg.evaluate(() => [0, 3].map(d => { const e = document.querySelector(`.sem-dia[data-sem="${d}"]`); return [!!e.querySelector('.sem-fig'), !!e.querySelector('.sem-pesa')]; })), [[true, false], [false, true]], 'una rutina sin ejercicios muestra la pesa');
    const id = await pg.evaluate(() => semIds(0)[0]);
    await arrastrar(pg, await centro(pg, `.sem-chip[data-chip="0,${id}"]`), await centro(pg, '.sem-dia[data-sem="2"]')); igual([await ficha(0), await ficha(2)], [['Libre'], [a]], 'pasa al día libre');
    await arrastrar(pg, await centro(pg, `.sem-chip[data-chip="2,${id}"]`), await centro(pg, '.sem-dia[data-sem="1"]')); igual([await ficha(1), await ficha(2)], [[a], [b]], 'si el día tiene otra, se cambian: nunca quedan dos');
    await pg.click('#avisoBreve button'); igual([await ficha(1), await ficha(2)], [[b], [a]], 'y se deshace');
    // lo mismo sin arrastrar: Mover, Editar y Quitar con palabras
    await pg.click('.sem-dia[data-sem="2"]'); igual(await pg.evaluate(() => [...document.querySelectorAll('.hoja-dia .rut-hace .btn')].map(b => b.textContent)), ['Mover', 'Editar', 'Nombre', 'Quitar'], 'al tocar el bloque');
    await espera(400); await pg.click('.hoja-dia [data-a="semMueve"]'); await espera(400); await pg.click('[data-a="semMueveA"][data-v="4"]'); igual([await ficha(2), await ficha(4), await pg.evaluate(() => S.semDia)], [['Libre'], [a], 4], 'con el botón');
    await pg.click('.rut-list .rut-hace [data-a="semSaca"]'); igual([await ficha(4), await pg.evaluate(id => RUT.some(r => r.id === id), id)], [['Libre'], true], 'quitarla del día no la borra');
    await arrastrar(pg, await centro(pg, '.sem-rec'), await centro(pg, '.sem-dia[data-sem="4"]')); igual(await pg.evaluate(() => semRecup()), 4, 'Series pendientes cambia de día');
  },
  // Franco 2026-12-24: al tocar un día vacío se puede agregar un entrenamiento
  // Francois 2026-12-31: hizo Pierna el miércoles, el plan decía Empuje y la semana mostraba Empuje con el visto
  async 'la semana: un día entrenado muestra lo que se hizo y no lo que tocaba, con cualquier plan, y lo que quedó se mueve desde su bloque'({ pg }) {
    await enDia(pg, 3, 1, 4);
    const r = await pg.evaluate(async () => {
      const mal = [], limpia = () => { S.semana = [[], [], [], [], [], [], []]; S.adapta = null; S.semDia = null; S.semHoja = null; }, xs = RUT.filter(x => !interna(x)), mi = new Date(); mi.setDate(mi.getDate() - 1); mi.setHours(18, 0, 0, 0);
      const hizo = xs[2], s = await DB.sesiones.iniciar({ rutina_id: hizo.id, rutina_nombre: hizo.name, inicio: mi.toISOString() }); let k = 0;
      for (const d of hizo.slots) for (let i = 1; i <= d.sets; i++) await DB.series.agregar({ sesion_id: s.id, slot_id: d.id, ejercicio_id: d.alts[0], peso: 60, reps: 10, rir: 2, numero: i, posicion: hizo.slots.indexOf(d), hecha_en: new Date(+mi + k++ * 6e4).toISOString() });
      const l = claveDia(lunesHoy()), M = f => [0, 1, 2, 3, 4, 5, 6].map(f);
      for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) for (const forma of ['fija', 'mapa', 'junta', 'juntaVieja']) {
        limpia(); if (a !== b) { S.semana[a] = [xs[0].id]; S.semana[b] = [xs[1].id]; }
        if (forma === 'mapa') S.adapta = { l, dias: [a, b], min: 60, mapa: M(d => [...S.semana[d]]) };
        if (forma === 'junta') S.adapta = { l, dias: [3, 5], min: 60, ids: { 3: 'x3', 5: 'x5' }, suya: true };
        if (forma === 'juntaVieja') S.adapta = { l, dias: [2, 3, 5], min: 60, parte: 2, ids: { '2:gym': 'x2', '3:gym': 'x3', '5:gym': 'x5' } };
        await recargarRegistro(); act('tab', 'hoy');
        const t = document.querySelector('.sem-dia[data-sem="2"]').textContent, otras = [0, 1].some(d => semCump(d));
        if (!t.includes(hizo.name.split(' ')[0]) || t.includes('Pecho') || t.includes('Espalda') || !semCump(2) || otras) mal.push(`${a},${b},${forma}: ${t}`);
      }
      limpia(); S.semana[2] = [xs[0].id]; S.semana[3] = [xs[1].id]; S.adapta = { l, dias: [2, 3], min: 60, mapa: S.semana.map(x => [...x]) }; await recargarRegistro(); act('tab', 'hoy'); return { mal, fija: JSON.stringify(S.semana) };
    });
    igual(r.mal, [], 'días entrenados');
    await pg.tap('.sem-dia[data-sem="2"]');
    igual(await pg.evaluate(() => [document.querySelector('.hoja-dia .hs-nom').textContent, document.querySelector('.hoja-b b').textContent]), ['Pierna', 'Pecho · Hombro · Tríceps'], 'la ventana dice lo hecho y lo que quedó');
    await pg.tap('.hoja-dia [data-a="semMueve"]'); igual(await pg.evaluate(() => [...document.querySelectorAll('.sem-op b')].map(e => e.textContent)), ['Viernes', 'Sábado', 'Domingo'], 'solo días libres que vienen');
    await pg.tap('.sem-op[data-v="4"]');
    igual(await pg.evaluate(() => [semDe(4).map(semNombre), semDe(2), JSON.stringify(S.semana)]), [['Pecho · Hombro · Tríceps'], [], r.fija], 'se movió solo por esta semana');
    // y lo de hoy se quita desde su bloque
    await espera(400); await pg.tap('.sem-dia[data-sem="3"]'); await pg.tap('.hoja-dia [data-a="semSaca"]'); igual(await pg.evaluate(() => semDe(3)), [], 'quitada desde el bloque');
  },
  async 'la semana: una rutina se arrastra tomándola de cualquier parte de su bloque'({ pg }) {
    await enDia(pg, 0);
    await pg.evaluate(() => { S.semana = [[RUT[0].id], [], [], [], [], [], []]; act('tab', 'hoy'); document.querySelector('.sem').scrollIntoView({ block: 'center' }); });
    const c = d => pg.evaluate(d => { const r = document.querySelector(`.sem-dia[data-sem="${d}"]`).getBoundingClientRect(); return [r.left + 9, r.top + 14]; }, d), [x, y] = await c(0), [x2, y2] = await c(5);
    await pg.mouse.move(x, y); await pg.mouse.down(); await espera(420); await pg.mouse.move(x2, y2, { steps: 6 }); await pg.mouse.up(); await espera(450);
    igual(await pg.evaluate(() => [semDe(0).length, semDe(5).map(id => id === RUT[0].id), S.semHoja ?? null]), [0, [true], null], 'arrastrada desde la esquina');
  },
  async 'la semana: tocar un día vacío deja agregarle un entrenamiento'({ pg }) {
    await hasta(() => pg.evaluate(() => RUT.some(r => r.auto)), 'las series pendientes');
    const id = await pg.evaluate(() => { const id = RUT.filter(x => !interna(x))[1].id; semCump = d => d === 3 ? 'ok' : null; semHechos = () => []; S.semana = [[id], [], [], [], [], [], []]; S.semRecup = 6; act('tab', 'hoy'); return id; });
    const abierta = () => pg.evaluate(() => { const h = document.querySelector('.emp-sheet'); return h && h.querySelector('.eyebrow').textContent; }), tocar = d => pg.tap(`.sem-dia[data-sem="${d}"]`);
    const hoja = async () => { const t = await pg.evaluate(() => document.querySelector('.hoja-dia h2')?.textContent.split(' ')[0]); await pg.evaluate(() => act('semHojaNo')); return t; };
    await tocar(0); igual([await abierta(), await hoja()], [null, 'Lunes'], 'un día con rutina abre su ventana');
    await tocar(6); igual([await abierta(), await hoja()], [null, 'Domingo'], 'el de Series pendientes también');
    await tocar(3); igual([await abierta(), await pg.evaluate(() => !!document.querySelector('.sem-agregar'))], [null, true], 'uno ya entrenado deja solo el botón');
    await tocar(2); igual(await abierta(), 'Miércoles', 'el vacío abre la ventana');
    await pg.evaluate(() => act('semAgregaNo')); igual(await pg.evaluate(() => [semIds(2).length, semVista()]), [0, 2], 'cerrar no agrega nada y el día queda elegido');
    await pg.tap('.sem-agregar'); await pg.tap(`.emp-sheet [data-v="2,${id}"] .rut-play`);
    igual([await pg.evaluate(() => semIds(2)), await abierta(), await pg.evaluate(() => !!document.querySelector('.sem-agregar'))], [[id], null, false], 'queda puesta y se cierra');
    // «+ Crear rutina» desde ahí: la nueva queda en ese día
    await tocar(4); await pg.tap('.emp-sheet [data-a="rutNew"]'); await pg.tap('[data-a="crearManual"]'); igual(await pg.evaluate(() => [S.edNuevaDia, S.semAgrega]), [4, null], 'la rutina nueva es para el viernes');
  },
  async 'la semana: un día libre sin entrenar queda sin color, aunque sea hoy o el elegido'({ pg }) {
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo), 'la primera lectura'); await pg.evaluate(() => { recargarRegistro = cargarRutinas = cargarAjustes = async () => {}; }); await espera(300);
    await pg.clock.setFixedTime(new Date(2026, 11, 23, 18)); // miércoles
    // del miércoles: si se pinta a medias, si el borde es de la tinta del tema, si el nombre va en ámbar y si el fondo es un degradado
    const ver = x => pg.evaluate(async x => {
      const hoy = new Date(), id = RUT[0].id; S.semana = semNorm([[id], [id], x.rutina ? [id] : [], [id]]); S.semRecup = 6; S.semDia = x.elegido;
      HIST = x.entreno ? [{ f: hoy, k: 0, id: 'x', n: 1, sd: .2, nombre: 'Pierna', ser: [] }] : []; act('tab', 'hoy'); render(); await new Promise(r => setTimeout(r, 300));
      const e = document.querySelector('.sem-dia[data-sem="2"]'), c = getComputedStyle(e), p = document.createElement('i'); document.body.append(p);
      const col = v => { p.style.color = v; return getComputedStyle(p).color; }, base = v => (v.match(/[\d.]+/g) || []).slice(0, 3).map(Number).map(n => v.startsWith('color(') ? Math.round(n * 255) : n).join();
      const tinta = base(col('var(--ink)')), r = [e.className.includes('cump-mid'), base(c.borderTopColor) === tinta, base(getComputedStyle(e.querySelector('.sem-n')).color) === base(col('var(--accent)')), c.backgroundImage.includes('gradient')]; p.remove(); return r;
    }, x);
    igual(await ver({ elegido: 2 }), [false, true, false, false], 'libre, hoy y elegido: sin color');
    igual((await ver({ elegido: 0 })).slice(0, 3), [false, true, false], 'libre y hoy: sin color');
    igual((await ver({ elegido: 2, rutina: true })).slice(0, 3), [false, false, true], 'hoy con rutina sigue marcado');
    igual((await ver({ elegido: 2, entreno: true })).slice(0, 2), [true, false], 'libre pero entrenado sí se pinta');
  },
  async 'si la app se redibuja mientras arrastras, lo que sueltas queda donde va'({ pg }) {
    const medio = () => pg.evaluate(() => render()), fantasmas = () => pg.evaluate(() => document.querySelectorAll('.dragging, .alt-fant, .sem-fant').length);
    // rutinas de la lista
    await pg.evaluate(() => { act('tab', 'hoy'); act('semVer', '7'); }); await espera(300);
    const [r0, r1, ...rs] = await pg.evaluate(() => { document.querySelector('.rut-item[data-rut]').scrollIntoView({ block: 'center' }); return RUT.filter(r => !interna(r)).map(r => r.name); }); await espera(300);
    let p = await centro(pg, '.rut-item[data-rut]'), q = await centro(pg, '.rut-item[data-rut]', 1); await arrastrar(pg, p, [p[0], q[1] + 15], 'touchEnd', medio);
    igual(await pg.evaluate(() => RUT.filter(r => !interna(r)).map(r => r.name)), [r1, r0, ...rs], 'rutinas de la lista');
    // las opciones de un ejercicio, en «Ordena tus opciones» (en la sesión ya no están a la vista, 2026-12-27)
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await espera(500);
    const si = await pg.evaluate(() => DAY.findIndex(d => d.alts.length > 2)), alts = () => pg.evaluate(si => DAY[si].alts, si), [a, b, ...resto] = await alts();
    await pg.evaluate(si => { S.si = si; S.fold[si] = false; render(); }, si);
    await pg.evaluate(() => act('altSheet')); await espera(100);
    p = await centro(pg, '#altMias .alt-asa'); q = await centro(pg, '#altMias > *', 1); await arrastrar(pg, p, [p[0], q[1] + 15], 'touchEnd', medio); igual(await alts(), [b, a, ...resto], 'opciones en la ventana');
    igual(await fantasmas(), 0, 'no queda nada colgado'); await pg.evaluate(() => act('altSheetClose')); igual(await pg.evaluate(() => !document.querySelector('#altMias')), true, 'después se sigue redibujando');
  },
  async 'un segundo dedo a mitad de un arrastre no deja la app congelada'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await espera(500);
    const cdp = await pg.context().newCDPSession(pg), t = (type, ...ps) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: ps.map(([x, y], id) => ({ x, y, id })) });
    const quedan = () => pg.evaluate(() => document.querySelectorAll('.dragging, .alt-fant, .sem-fant').length);
    const dos = async (sel, cuando) => {
      const p = await centro(pg, sel), q = await centro(pg, sel, 1);
      await t('touchStart', p); await pg.evaluate(() => new Promise(r => setTimeout(r, 600))); await t('touchMove', [p[0] + 9, p[1]]); igual(await quedan(), 1, cuando + ': se levanta');
      await t('touchStart', [p[0] + 9, p[1]], q); await t('touchMove', [p[0] + 11, p[1]], q); await t('touchEnd');
      await hasta(async () => !await quedan(), cuando + ': no queda nada colgado');
      await hasta(() => pg.evaluate(() => !lp.suppress), 'pasa la pausa que ignora el toque justo después de soltar');
    };
    await pg.evaluate(() => { const si = DAY.findIndex(d => d.alts.length > 2); S.si = si; S.fold[si] = false; render(); });
    await pg.evaluate(() => act('altSheet')); await espera(100); await dos('#altMias .alt-asa', 'opciones en la ventana');
    await pg.evaluate(() => act('altSheetClose')); await pg.tap('nav.tabs [data-v="inicio"]');
    await hasta(() => pg.evaluate(() => render.vista === 'inicio'), 'la app sigue respondiendo');
  },
  async 'abrir y cerrar ventanas no rehace lo de atrás y deja lo mismo'({ pg }) {
    // deja una marca en la pantalla de atrás: si se rehace, se pierde. Después compara con rehacer todo desde cero
    const toca = (...a) => pg.evaluate(a => {
      // se parte recién dibujado, por si justo llegó algo de la nube; salvo con una casilla escrita a mano
      const limpio = ![...document.querySelectorAll('main input.cell')].some(e => e.value !== e.defaultValue), R = document.getElementById('root'), ver = () => sinReloj(R.innerHTML).replace(/ (entrando|pulse|enter)\b/g, '').replace(/ style="[^"]*"/g, '').replace(/>\s+/g, '>').replace(/\s+</g, '<');
      if (limpio) render(); R.querySelector('main').marca = true; act(...a); const igual = !!R.querySelector('main').marca, x = ver(); render(); return [igual, x === ver()];
    }, a);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg);
    for (const a of [['prioSheet'], ['prioClose'], ['altSheet'], ['altAbre', 'k:0'], ['altToca', '0'], ['altEligeNo'], ['altSheetClose'], ['exInfo', 'press_banca_barra'], ['exInfoClose'], ['restAbrir'], ['restNo']]) igual(await toca(...a), [true, true], a.join(' '));
    // lo que sí cambia atrás se rehace, y una casilla con algo sin guardar vuelve a su valor
    igual(await toca('addSet'), [false, true], 'agregar una serie');
    await pg.evaluate(() => { document.querySelector('main input.cell').value = '999'; }); igual(await toca('prioSheet'), [false, true], 'casilla sin guardar'); igual(await pg.evaluate(() => document.querySelector('main input.cell').value !== '999'), true, 'vuelve a su valor'); await toca('prioClose');
    // el foco no queda en lo de atrás, y un gesto (render sin toque) sigue rehaciendo todo
    await pg.evaluate(() => document.querySelector('main button').focus()); await toca('prioSheet'); igual(await pg.evaluate(() => document.activeElement === document.body), true, 'el foco se suelta'); await toca('prioClose');
    igual(await pg.evaluate(() => { document.querySelector('main').marca = true; render(); return !!document.querySelector('main').marca; }), false, 'tras un gesto se rehace');
  },
  async 'ordena tus opciones: la lista crece al bajar y no salta al tocar un ejercicio'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const lista = () => pg.evaluate(() => [...document.querySelectorAll('#altOtros > .alt-f')].map(x => x.dataset.v)), todos = await pg.evaluate(() => { act('altSheet'); return altOtros(DAY[S.ed]).map(([id]) => id); });
    await centro(pg, '#altOtros > .alt-f'); const n = (await lista()).length; igual(n < 40 && todos.length > 200, true, 'parte con pocos');
    // baja hasta que haya al menos tantas filas
    const bajar = (min, cuando) => hasta(async () => { await pg.evaluate(() => { const h = document.querySelector('.alt-sheet'); h.scrollTop = h.scrollHeight; }); return (await lista()).length >= min; }, cuando);
    const pos = id => pg.evaluate(id => { const f = document.querySelector(`#altOtros > [data-v="${id}"]`), y = f.getBoundingClientRect().top; return [Math.round(y), f.classList.contains('abierta')]; }, id);
    await bajar(60, 'crece al bajar'); await pg.evaluate(() => { document.querySelector('.alt-sheet').scrollTop = 2500; });
    // la primera que no tapa la cabecera fija, que mide distinto según la letra del computador
    const id = await pg.evaluate(() => { const y = document.querySelector('.alt-top').getBoundingClientRect().bottom + 8; return [...document.querySelectorAll('#altOtros > .alt-f')].find(f => f.getBoundingClientRect().top > y).dataset.v; }); await centro(pg, `#altOtros > [data-v="${id}"]`); const [y0] = await pos(id);
    await pg.touchscreen.tap(150, y0 + 30); await hasta(async () => (await pos(id))[1], 'se abre el detalle'); igual(Math.abs((await pos(id))[0] - y0) <= 2, true, 'el tocado sigue bajo el dedo');
    await pg.evaluate(id => act('altOtro', id), id); igual(await pg.evaluate(() => document.querySelector('.alt-sheet').scrollTop), 0, 'elegir cuál reemplaza parte arriba');
    await pg.evaluate(() => act('altEligeNo')); await centro(pg, `#altOtros > [data-v="${id}"]`); igual(Math.abs((await pos(id))[0] - y0) <= 2, true, 'volver deja la lista donde estaba');
    await bajar(todos.length, 'llega al final'); igual(await lista(), todos, 'al final están todos, en orden y sin repetir');
    await pg.evaluate(() => { act('altSheetClose'); act('altSheet'); }); igual([(await lista()).length, await pg.evaluate(() => document.querySelector('.alt-sheet').scrollTop)], [n, 0], 'al abrir de nuevo parte arriba');
    await pg.evaluate(() => act('altToca', '0')); await bajar(todos.length, '«Cambiar por…» llega al final');
    igual((await lista()).map(v => v.split(',')[0]), todos, '«Cambiar por…» también crece'); await pg.click(`#altOtros > [data-v="${todos.at(-1)},0"]`); igual(await pg.evaluate(() => DAY[S.ed].alts[0]), todos.at(-1), 'y se puede elegir el último');
  },
  async 'las ventanas largas no saltan al abrir otra encima ni al borrar una serie'({ pg }) {
    const hoja = q => pg.evaluate(q => Math.round(document.querySelector(`[data-a="${q}"] > .sheet`).scrollTop), q), baja = (q, y) => pg.evaluate(([q, y]) => { document.querySelector(`[data-a="${q}"] > .sheet`).scrollTop = y; }, [q, y]);
    await pg.click('nav.tabs [data-v="hoy"]'); await pg.evaluate(() => { act('exTodos'); act('exMus', ''); });
    await centro(pg, '#exLista [data-a="exVer"]');
    // baja de a poco, como un dedo: el navegador mide cada fila recién cuando se acerca a la pantalla. Después espera a que no cambie más
    await pg.evaluate(async () => {
      const h = document.querySelector('[data-a="exTodosCerrar"] > .sheet'), cuadro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      while (h.scrollTop < 2600) { h.scrollTop += 200; await cuadro(); }
      for (let igual = 0, alto = 0; igual < 6; await new Promise(r => setTimeout(r, 60))) { await cuadro(); igual = h.scrollHeight === alto ? igual + 1 : 0; alto = h.scrollHeight; }
    });
    const id = await pg.evaluate(() => { const f = [...document.querySelectorAll('#exLista [data-a="exVer"]')].find(f => f.getBoundingClientRect().top > 400); f.marca = true; return f.dataset.v; }), fila = `#exLista [data-v="${id}"]`, y0 = (await centro(pg, fila))[1];
    const sigue = async cuando => igual(await pg.evaluate(([q, y]) => { const f = document.querySelector(q), r = f.getBoundingClientRect(); return [f.marca, Math.abs(r.top + r.height / 2 - y) <= 2]; }, [fila, y0]), [true, true], cuando);
    await pg.touchscreen.tap(150, y0); await hasta(() => pg.evaluate(() => S.exAcc), 'se abre la ficha'); await sigue('con la ficha encima, la lista no se mueve ni se rehace');
    await pg.evaluate(() => act('exInfo', S.exAcc)); await sigue('con otra más encima'); await pg.evaluate(() => { act('exInfoClose'); act('exAccCerrar'); }); await sigue('al volver');
    await pg.evaluate(() => act('exZona', 'Tirón')); igual(await hoja('exTodosCerrar'), 0, 'otro filtro parte arriba');
    // corregir un entrenamiento anterior
    await pg.evaluate(() => { act('exTodosCerrar'); act('exZonaCerrar'); act('tab', 'progreso'); act('hsAbrir', HIST.slice().sort((a, b) => b.n - a.n)[0].id); }); await hasta(() => pg.evaluate(() => !!S.hsVer), 'abre el entrenamiento');
    await pg.evaluate(() => act('hsEditar')); await baja('hsCerrar', 9e9); const y = await hoja('hsCerrar'); igual(y > 50, true, 'es más larga que la pantalla');
    await pg.evaluate(() => act('hsBorrarSes')); igual([await hoja('hsCerrar'), await pg.evaluate(() => S.hsVer.confirmar)], [y, true], 'el botón para confirmar sigue a la vista');
    await pg.evaluate(() => act('hsDel', S.hsVer.series.at(-1).id)); igual(await hoja('hsCerrar') > y - 120, true, 'borrar una serie no salta arriba');
  },
  async 'si la rutina cambia desde otro dispositivo, la sesión en curso sigue con lo suyo'({ pg, s }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    // opción C en el primero, con dos series, y una serie en el último
    const [rut, primero, segundo, ultimo] = await pg.evaluate(() => { act('pick', '2'); for (const i of [0, 0, DAY.length - 1]) { S.si = i; S.draft = makeDraft(i); Object.assign(S.draft, { w: 20 + i, r: 10, rir: 2 }); act('log'); } return [RUT[S.rut].id, DAY[0], DAY[1], DAY.at(-1)]; });
    const c = primero.alts[2], z = ultimo.alts[0], otro = await pg.evaluate(() => cola.then(() => new Promise(r => setTimeout(r, 300)))).then(() => s.T.rutinas.get(rut));
    let hora = Date.now(); const cambia = async x => {
      const t = new Date(hora += 60000).toISOString(); s.T.rutinas.set(rut, { ...otro, ...x, actualizado_en: t, servidor_en: t });
      for (let v = 0; v < 2; v++) { await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => !DB.estado().sincronizando && HIST.length > 10), 'abre y baja lo nuevo'); }
    };
    const hoy = () => pg.evaluate(() => { useDay(S.rut); render(); return [S.logs.map(l => [DAY[l.si].id, l.ex, l.w]), viewOrder().map(i => DAY[i].id)]; });
    const series = [[primero.id, c, 20], [primero.id, c, 20], [ultimo.id, z, 20 + otro.slots.length - 1]], elegida = () => pg.evaluate(id => exIdOf(DAY.findIndex(d => d.id === id)), primero.id), orden = otro.slots.map(d => d.id);
    await cambia({ slots: otro.slots.slice().reverse() });
    igual([await hoy(), await elegida()], [[series, orden], c], 'otro orden: cada serie con su ejercicio, y el orden de hoy no cambia');
    igual(await pg.evaluate(() => S.logs.length === 3 && RUT[S.rut].slots[0].id), ultimo.id, 'la rutina sí toma el orden nuevo');
    await cambia({ slots: otro.slots.slice(1, 2) });
    igual(await hoy(), [series, [primero.id, segundo.id, ultimo.id]], 'los que se quitaron siguen por hoy si tienen series');
    igual(await pg.evaluate(() => { act('unit'); return cola.then(() => DB.rutinas.listar()).then(l => l.find(r => r.id === RUT[S.rut].id).slots.length); }), 1, 'sin volver a la rutina guardada');
    await cambia({ slots: otro.slots.map(d => ({ ...d, alts: d.alts.slice(0, 1) })) });
    igual([(await hoy())[0], await elegida()], [series, primero.alts[0]], 'sin la opción elegida: abre y queda la A');
    await cambia({ borrado: true });
    igual([(await hoy())[0], await pg.evaluate(() => RUT[S.rut].libre)], [series, true], 'rutina borrada: el entrenamiento sigue');
  },
  'una sesión en curso dañada no impide abrir la app': Object.assign(async ({ pg }) => {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg, { w: 20, r: 10 }); await espera(400);
    const n = await pg.evaluate(async () => { await cola; S.pantalla = 'cargando'; /* que al salir no la guarde de nuevo */ for (const k of Object.keys(localStorage)) if (k.startsWith('gym-sesion-')) { const o = JSON.parse(localStorage[k]); o.order = 5; o.logs = [{ si: 0, ex: 'no-existe' }, null]; localStorage[k] = JSON.stringify(o); } return (await DB.series.entre('', '9999')).length; });
    await pg.reload(); await pg.waitForSelector('nav.tabs');
    igual(await pg.evaluate(async () => [S.logs.length, S.startAt, (await DB.series.entre('', '9999')).length, !!document.getElementById('avisoBreve')]), [0, null, n, true], 'abre sin la sesión, con las series guardadas y avisando');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); igual(await pg.evaluate(() => !!document.getElementById('avisoBreve')), false, 'la próxima vez abre normal');
  }, { conErrores: true }),
  async 'lo que se agrega a hoy no queda en la rutina'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const n = await pg.evaluate(() => DAY.length); const hay = () => pg.evaluate(() => cola.then(() => DB.rutinas.listar()).then(l => [RUT[0].slots.length, l.find(r => r.id === RUT[0].id).slots.length]));
    await pg.evaluate(() => { act('addToday', ''); S.pick = 'today'; act('pickEx', 'curl_martillo'); }); // «+ Agregar ejercicio a hoy»
    await pg.evaluate(() => { S.exAcc = 'plancha'; act('exAccHoy'); }); // desde la ficha de un ejercicio
    igual(await hay(), [n + 2, n], 'los dos están en la sesión y ninguno en la rutina guardada');
    await pg.evaluate(n => { S.si = n; S.draft = makeDraft(n); Object.assign(S.draft, { w: 12, r: 10, rir: 2 }); act('log'); }, n); await pg.evaluate(() => cola);
    await pg.reload(); await pg.waitForSelector('nav.tabs'); igual(await pg.evaluate(() => [RUT[S.rut].slots.length, S.logs.length]), [n + 2, 1], 'al reabrir siguen por hoy');
    await pg.evaluate(() => { act('finSi'); }); igual(await hay(), [n, n], 'al terminar, la rutina queda como estaba');
    // sin rutina: el entrenamiento son esos ejercicios, y se ofrece guardarlo
    await pg.evaluate(() => { act('pagCerrar'); act('empLibre', 'curl_martillo'); S.exAcc = 'plancha'; act('exAccHoy'); S.si = 0; S.draft = makeDraft(0); Object.assign(S.draft, { w: 12, r: 10, rir: 2 }); act('log'); act('finSi'); });
    igual(await pg.evaluate(() => { const r = S.libGuardar && RUT.find(r => r.id === S.libGuardar.id); return r && r.slots.length; }), 2, 'sin rutina se conservan para guardarla');
  },
  async '«Hoy» en Inicio ofrece la rutina del día, deja elegir otra y sigue la que está en curso'({ pg }) {
    const hoy = () => pg.evaluate(() => { const c = document.querySelector('.hoy-c'); return [c.querySelector('h2').textContent.replace(/\u00a0/g, ' '), ...[...c.querySelectorAll('button.btn')].map(b => b.getAttribute('aria-label'))]; });
    // semCump dice si ya se entrenó ese día: se fija acá para no depender del historial de ejemplo
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro');
    await pg.evaluate(() => { S.semana = Array.from({ length: 7 }, () => []); S.semRecup = (hoyDia() + 1) % 7; HIST = HIST.filter(h => diaKey(h.f) !== diaKey(new Date())); semCump = () => 'ok'; act('tab', 'inicio'); });
    igual(await hoy(), ['Ya entrenaste'], 'con el día ya entrenado');
    await pg.evaluate(() => { semCump = () => null; render(); });
    igual(await hoy(), ['Elige una rutina'], 'un día sin rutina es libre');
    await pg.click('.hoy-t'); await pg.waitForSelector('.emp-sheet'); await pg.evaluate(() => act('empCerrar'));
    const [k, nombre] = await pg.evaluate(() => { const k = RUT.findIndex(r => !interna(r) && r.slots.length); S.semana[hoyDia()] = [RUT[k].id]; render(); return [k, RUT[k].name]; });
    igual(await hoy(), [nombre, 'Empezar'], 'la rutina puesta en el día de hoy');
    // chica, con el botón a la derecha (Francois 2026-12-30)
    for (const width of [320, 393]) { await pg.setViewportSize({ width, height: 800 }); await espera(200);
      igual(await pg.evaluate(() => { const c = document.querySelector('.hoy-c').getBoundingClientRect(), t = document.querySelector('.hoy-t').getBoundingClientRect(), b = document.querySelector('.hoy-ir').getBoundingClientRect(); return [c.height <= 112, t.right <= b.left, b.right <= c.right, b.height >= 44 && t.height >= 44]; }), [true, true, true, true], `chica y con el botón a la derecha en ${width} px`); }
    await pg.click('.hoy-c .btn.primary'); await pg.waitForSelector('.setlist');
    igual(await pg.evaluate(() => S.rut), k, 'Empezar entra a esa rutina');
    await pg.evaluate(() => act('tab', 'inicio')); igual(await hoy(), [nombre, 'Seguir'], 'con una sesión en curso, seguirla');
  },
  // Franco 2026-12-26
  async '«Hoy» ofrece Series pendientes en su día, la otra rutina del día y lo que quedó a medias'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10 && RUT.some(r => r.auto && r.slots.length)), 'cargar el registro');
    const hoy = () => pg.evaluate(() => { render(); const c = document.querySelector('.hoy-c'); return [c.querySelector('.small').textContent, c.querySelector('h2').textContent.replace(/\u00a0/g, ' '), ...[...c.querySelectorAll('button.btn')].map(b => b.getAttribute('aria-label'))]; });
    // deja el día sin nada; hizo: [rutina, parte de sus series] de cada entrenamiento de hoy. semCump se fija acá: depende del día en que se prueba
    const poner = (dia, hizo, recup = 1) => pg.evaluate(([dia, hizo, recup]) => { window.A ??= RUT.filter(r => !interna(r) && r.slots.length).slice(0, 3); const h = new Date(), t = diaKey(h); act('tab', 'inicio');
      S.semana = Array.from({ length: 7 }, () => []); S.semana[hoyDia()] = dia.map(i => A[i].id); S.semRecup = (hoyDia() + recup) % 7; semCump = () => hizo.length ? 'mid' : null;
      HIST = HIST.filter(x => diaKey(x.f) !== t).concat(hizo.map(([i, p]) => { const k = RUT.indexOf(A[i]); return { f: h, k, id: 'p' + i, n: Math.round(setsRut(k) * p), sd: p, ri: 1, ser: [] }; })); return A.map(r => r.name); }, [dia, hizo, recup]);
    const [a, b] = await poner([], []);
    igual(await hoy(), ['¿Qué te toca hoy?', 'Elige una rutina'], 'otro día sin rutina sigue libre');
    await poner([], [], 0); igual((await hoy()).slice(1), ['Series pendientes', 'Empezar'], 'en su día, Series pendientes');
    await poner([0], [], 0); igual((await hoy())[1], a, 'si ese día tiene rutina propia, va esa');
    await poner([0, 1], [[0, 1]]); igual(await hoy(), ['¿Qué te toca hoy?', b, 'Empezar'], 'hiciste una de las dos');
    await poner([0, 1], [[0, 1], [2, 1]]); igual((await hoy())[1], 'Ya entrenaste', 'cambiaste una por otra: vale');
    await poner([0], [[0, 1]]); igual((await hoy())[1], 'Ya entrenaste', 'la única del día, completa');
    await poner([], [[0, 1]], 0); igual((await hoy())[1], 'Ya entrenaste', 'en el día de Series pendientes, después de entrenar');
    await poner([0], [[0, .4]]); await pg.evaluate(() => { faltaDe = () => ({ pecho: 3 }); });
    igual(await pg.evaluate(() => { diasSaltados = () => []; const au = RUT.find(r => r.auto); au.slots.splice(2); au.slots.forEach(d => { d.sets = 3; }); render(); const c = document.querySelector('.hoy-c');
      return [c.querySelector('h2').textContent.replace(/\u00a0/g, ' ') === A[0].name, c.querySelector('.small:last-child').textContent, RUT[+c.querySelector('.hoy-ir').dataset.v] === au]; }), [true, 'Te faltan 6 series semanales', true], 'a medias: la rutina de hoy y las series que abre el botón');
    await pg.evaluate(() => { faltaDe = () => ({}); }); igual((await hoy())[1], 'Ya entrenaste', 'a medias, pero sin nada que completar');
    await poner([], [], 0); await hoy(); await pg.click('.hoy-c .btn.primary'); await pg.waitForSelector('.setlist'); igual(await pg.evaluate(() => !!RUT[S.rut].auto), true, 'Empezar entra a Series pendientes');
  },
  // Franco 2026-12-27: "yo no puse ninguna rutina y se me pusieron rutinas automáticamente"
  async 'sin rutinas propias la app no arma ninguna, aunque hayas entrenado esta semana'({ pg }) {
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo && RUT.some(r => r.auto)), 'cargar el registro');
    await pg.evaluate(() => { act('tab', 'hoy'); RUT.filter(r => !interna(r)).map(r => r.id).forEach(id => quitarRutina(RUT.findIndex(r => r.id === id))); render(); });
    igual(await pg.evaluate(() => RUT.length), 0, 'al eliminar la última se va también Series pendientes');
    await pg.evaluate(() => act('empLibre', Object.keys(EX)[0])); await espera(500); await marcar(pg, { w: 10, r: 10 }); await pg.evaluate(() => act('finish')); await espera(900);
    await pg.evaluate(() => { act('pagCerrar'); S.libGuardar = null; act('tab', 'hoy'); act('semVer', String(semRecup())); S.semAgrega = null; render(); });
    igual(await pg.evaluate(() => [Object.values(BASE).some(v => v > 0), RUT.filter(r => !r.libre).length, document.querySelectorAll('.rut-item').length, document.querySelectorAll('.sem-rec').length]), [true, 0, 0, 0], 'con una serie de esta semana sigue sin rutinas');
  },
  async 'Series pendientes se quita con un toque, se puede deshacer y vuelve la otra semana'({ pg }) {
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo && RUT.some(r => r.auto)), 'cargar el registro');
    const hay = () => pg.evaluate(() => [RUT.some(r => r.auto), document.querySelectorAll('.rut-item.auto').length, document.querySelectorAll('.sem-rec').length]);
    await pg.evaluate(() => { S.semana = semNorm([]); act('tab', 'hoy'); act('semVer', String(semRecup())); S.semHoja = null; act('rutVer', String(RUT.findIndex(r => r.auto))); }); igual(await hay(), [true, 1, 1], 'antes');
    igual(await pg.evaluate(() => [!!document.querySelector('.rut-item.auto .rut-porque'), document.querySelectorAll('.rut-item.auto .rut-bas').length]), [true, 0], 'dice por qué está');
    await pg.click('.rut-item.auto [data-a="comodinQuitar"]'); igual(await hay(), [false, 0, 0], 'con un toque se va');
    await pg.click('#avisoBreve button'); igual(await hay(), [true, 1, 1], 'Deshacer la trae');
    await pg.click('.rut-item.auto [data-a="comodinQuitar"]'); await hasta(() => pg.evaluate(async () => (await DB.ajustes.leer()).comodinNo === semanaDeHoy()), 'guardarse');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo && RUT.length === 3), 'abrir de nuevo'); igual((await hay())[0], false, 'al volver a abrir sigue quitada');
    igual(await pg.evaluate(() => { const l = lunesDe(new Date()); l.setDate(l.getDate() - 7); S.comodinNo = diaKey(l); armarComodin(); return RUT.some(r => r.auto); }), true, 'lo que se quitó la semana pasada no cuenta en esta');
    await pg.evaluate(() => act('rutGo', String(RUT.findIndex(r => r.auto)))); await espera(400);
    igual(await pg.evaluate(() => { act('comodinQuitar'); S.home = true; S.irRutina = false; S.tab = 'hoy'; render(); return [RUT.some(r => r.auto), document.querySelectorAll('[data-a="comodinQuitar"]').length]; }), [true, 0], 'mientras la haces no se quita');
  },
  async 'una rutina se elimina desde la lista, preguntando ahí mismo'({ pg, s }) {
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo && HIST.length > 10), 'cargar el registro'); const ses = s.T.sesiones.size;
    const ids = await pg.evaluate(() => { act('tab', 'hoy'); act('semVer', '7'); return RUT.filter(r => !interna(r)).map(r => r.id); }), quedan = () => pg.evaluate(() => RUT.filter(r => !interna(r)).map(r => r.id));
    const boton = `.rut-bas[data-v="${ids[1]}"]`, si = '.rut-borra .btn.danger'; igual(await pg.evaluate(() => [document.querySelectorAll('.rut-det').length, document.querySelectorAll('.rut-bas').length]), [0, 3], 'a la vista en cada tarjeta, sin abrirla');
    await pg.evaluate(b => { document.querySelector(b).click(); document.querySelector(b).click(); }, boton); igual([await quedan(), await pg.evaluate(() => document.querySelector('.rut-borra .note').textContent.includes('¿Eliminar'))], [ids, true], 'un doble toque solo pregunta');
    igual(await pg.evaluate(() => { return [...document.querySelectorAll('.rut-borra button')].map(b => b.getBoundingClientRect().height >= 44); }), [true, true], 'botones de buen tamaño');
    await pg.click('[data-a="rutBorrarNo"]'); igual([await quedan(), await pg.evaluate(() => document.querySelectorAll('.rut-borra').length)], [ids, 0], 'Cancelar la deja');
    await pg.click(boton); await espera(750); await pg.click(si); igual(await quedan(), [ids[0], ids[2]], 'Sí, eliminar'); igual(await pg.evaluate(() => S.home && !S.edSheet && S.tab), 'hoy', 'sigue en la lista');
    await hasta(() => s.T.rutinas.get(ids[1]).borrado === true, 'borrarla de la nube'); igual([s.T.sesiones.size, [...s.T.sesiones.values()].filter(x => x.borrado).length], [ses, 0], 'los entrenamientos se mantienen');
    // en curso no se puede: en su lugar está ■
    await pg.evaluate(() => act('rutGo', '0')); await espera(400); await marcar(pg); await pg.evaluate(() => { act('tab', 'hoy'); S.home = true; S.irRutina = false; render(); });
    await pg.evaluate(id => { act('rutBorrar', id); act('rutBorrar', id); }, ids[0]); igual([await quedan(), await pg.evaluate(id => [!!document.querySelector(`.rut-bas[data-v="${id}"]`), !!document.querySelector('.rut-stop')], ids[0])], [[ids[0], ids[2]], [false, true]], 'en curso no se elimina');
  },
  // Franco 2026-12-26
  async '«Hoy» dice qué viene en un día libre y ofrece crear cuando no hay rutinas'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10 && PEND_LISTO && !leyendo && RUT.some(r => r.auto && r.slots.length)), 'cargar el registro');
    await pg.evaluate(() => { S.yo = { aviso: 'chico' }; }); // con el aviso grande, quien no tiene rutinas ve solo eso
    const hoy = () => pg.evaluate(() => { render(); const c = document.querySelector('.hoy-c'); return [c.querySelector('h2').textContent, c.querySelector('.small:last-child').textContent.replace(/\u00a0/g, ' '), ...[...c.querySelectorAll('button.btn')].map(b => b.textContent + (b.classList.contains('primary') ? '*' : ''))]; });
    // en: cuántos días faltan para la rutina; recup: para Series pendientes
    const poner = (en, recup) => pg.evaluate(([en, recup]) => { window.A ??= RUT.find(r => !interna(r) && r.slots.length); act('tab', 'inicio'); semCump = () => null; diasSaltados = () => []; S.semana = Array.from({ length: 7 }, () => []);
      if (en != null) S.semana[(hoyDia() + en) % 7] = [A.id]; S.semRecup = (hoyDia() + recup) % 7; return [A.name, SEM_L[(hoyDia() + 3) % 7].toLowerCase()]; }, [en, recup]);
    const [a, dia3] = await poner(3, 5); igual(await hoy(), ['Día libre', `Lo próximo: ${dia3}, ${a}`], 'la próxima rutina');
    for (const width of [320, 390]) { await pg.setViewportSize({ width, height: 800 }); await espera(150);
      igual(await pg.evaluate(() => { const c = document.querySelector('.hoy-c'), b = c.querySelector('.hoy-t'); return [b.scrollWidth <= b.clientWidth, b.offsetHeight >= 44, c.scrollWidth <= c.clientWidth]; }), [true, true, true], `sin cortes en ${width} px`); }
    await poner(1, 5); igual((await hoy())[1], `Lo próximo: mañana, ${a}`, 'mañana');
    await poner(3, 2); igual((await hoy())[1].endsWith(', Series pendientes'), true, 'Series pendientes, si viene antes');
    await poner(null, 2); igual((await hoy())[0], 'Elige una rutina', 'sin rutinas con día, deja elegir');
    await pg.evaluate(() => { S.semana = []; RUT.splice(0); }); igual((await hoy()).filter((_, i) => i !== 1), ['Crea tu plan de entrenamiento', 'Crear mi plan*', 'Solo una rutina'], 'sin rutinas, una sola tarjeta invita al plan');
    await pg.evaluate(() => { ACTIV.desde = null; }); igual([(await hoy())[0], await pg.evaluate(() => document.querySelectorAll('.plan-crear').length)], ['Crea tu plan de entrenamiento', 1], 'persona nueva');
    await pg.evaluate(() => { PEND_LISTO = false; }); igual((await hoy())[0], 'Elige una rutina', 'mientras carga no dice que falta la primera');
    await pg.evaluate(() => { PEND_LISTO = true; render(); }); await pg.click('.hoy-c [data-a="rutNew"]'); await pg.waitForSelector('.crear-sheet');
  },
  // Francois 2026-12-30: «poner 2/5… y una alerta si te saltaste algún día»
  async '«Hoy» cuenta los días entrenados de la semana y avisa si te saltaste uno'({ pg }) {
    const dia = await pg.evaluate(() => hoyDia());
    const ver = async (hoy, tocan, hechos) => {
      const f = new Date(); f.setDate(f.getDate() + hoy - dia); f.setHours(12, 0, 0, 0); await pg.clock.setFixedTime(f); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => HIST.length > 10 && PEND_LISTO && !leyendo && !DB.estado().sincronizando), 'leer');
      return pg.evaluate(([hoy, tocan, hechos]) => {
        const A = RUT.filter(r => !interna(r) && r.slots.length), de = d => A[tocan.indexOf(d) % A.length], l = lunesDe(new Date()); A.forEach(r => { r.creado = '2020-01-01T00:00:00Z'; }); semCump = d => hechos.includes(d) ? 'ok' : null; S.adapta = null; S.semRecup = 6;
        S.semana = Array.from({ length: 7 }, (_, d) => tocan.includes(d) ? [de(d).id] : []); ACTIV = { ...ACTIV, dias: new Map(hechos.map(d => [lunesHoy() + d, 1])) };
        const ses = hechos.filter(d => tocan.includes(d)).map(d => ({ id: 's' + d, rutina_id: de(d).id, inicio: new Date(+l + d * 864e5 + 36e6).toISOString() })); PEND_DATOS = { ses, ser: ses.map(s => ({ sesion_id: s.id })), lunes: l, sid: null }; act('tab', 'inicio');
        const c = document.querySelector('.hoy-c'); return [c.querySelector('.hoy-an b').textContent, c.querySelector('.hoy-av')?.textContent || '', !tocan.includes(hoy) || c.querySelector('h2').textContent.replace(/\u00a0/g, ' ') === de(hoy).name];
      }, [hoy, tocan, hechos]);
    };
    igual(await ver(2, [0, 1, 2, 3, 4], [0, 1]), ['2/5', '', true], 'dos de cinco'); igual(await ver(2, [0, 1, 2, 3, 4], [0]), ['1/5', 'Te saltaste el martes', true], 'se saltó uno'); igual(await ver(3, [0, 1, 2, 3, 4], [0]), ['1/5', 'Te saltaste 2 días', true], 'se saltó dos');
    igual(await ver(3, [0, 1, 3], [0, 1, 2]), ['3/3', '', true], 'entrenó un día de más'); await ver(2, [0, 1, 2, 3, 4], [0]);
    for (const width of [320, 393]) { await pg.setViewportSize({ width, height: 800 }); await pg.evaluate(() => render()); igual(await pg.evaluate(() => pagEl().scrollWidth <= innerWidth && [...document.querySelectorAll('.hoy-c *')].every(e => e.scrollWidth <= e.clientWidth + 1 || !e.clientWidth)), true, `sin cortes en ${width}`); }
  },
  async 'el nombre de la rutina se lee completo en «Hoy»'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro');
    await pg.evaluate(() => { const k = RUT.findIndex(r => !interna(r) && r.slots.length); window.R = RUT[k]; S.semana = Array.from({ length: 7 }, () => []); S.semana[hoyDia()] = [R.id]; semCump = () => null; act('tab', 'inicio'); });
    for (const width of [320, 390]) { await pg.setViewportSize({ width, height: 800 });
      for (const n of ['Pierna', 'Espalda · Bíceps · Antebrazos', 'Tren superior pesado con énfasis en espalda alta y hombro posterior', 'Acondicionamiento general', 'Pantorrillas y abdomen', 'Cuádriceps']) igual(await pg.evaluate(async n => { R.name = n; render(); await new Promise(r => setTimeout(r, 150));
        const c = document.querySelector('.hoy-c'), q = s => c.querySelector(s).getBoundingClientRect(), h = c.querySelector('h2'), f = q('.hoy-t'), b = q('.hoy-ir'), t = c.getBoundingClientRect(), linea = parseFloat(getComputedStyle(h).lineHeight);
        h.style.overflowWrap = 'normal'; const parte = h.scrollWidth > h.clientWidth; h.style.overflowWrap = '';
        return [h.scrollHeight <= h.clientHeight + 1, !parte, h.offsetHeight <= linea * 5 + 1, f.right <= b.left && b.top < f.bottom && b.right <= t.right && b.bottom <= t.bottom]; }, n), [true, true, true, true], `«${n}» en ${width} px`); }
  },
  async 'Inicio cuenta las series que de verdad faltan: una serie suma a varios músculos'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro');
    igual(await pg.evaluate(() => { const ids = Object.keys(EX), con = (p, s) => ids.find(id => EX[id].p.join() === p && s.every(m => EX[id].s.includes(m))), press = con('pecho', ['tri']), curl = con('bi', []), antes = [...RUT];
      const rut = (...xs) => RUT.splice(0, RUT.length, { id: 'x', name: 'X', slots: xs.map(([id, sets]) => ({ id: 's' + id, alts: [id], sets })) });
      rut([press, 4], [curl, 3]); const r = [seriesPara({ pecho: 4, tri: 2 }), seriesPara({ pecho: 6, tri: 2, bi: 2 }), seriesPara({ pecho: 2, cuad: 2.5 }), seriesPara({})]; RUT.splice(0, RUT.length, ...antes); return r; }), [4, 8, 5, 0], 'press de banca, curl y un músculo que la rutina no trabaja');
    igual(await pg.evaluate(() => { act('tab', 'inicio'); const n = +(document.querySelector('.vol-res b')?.textContent.match(/\d+/) || [0])[0], suma = volumenDatos().filas.reduce((t, f) => t + f.falta, 0); return Number.isInteger(n) && n <= Math.ceil(suma) && (n > 0) === (suma > 0); }), true, 'nunca más que la suma por músculo');
  },
  async 'Inicio muestra siempre esta semana; una barra abre Cumplimiento en la suya'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro'); await pg.evaluate(() => act('tab', 'inicio'));
    const ver = () => pg.evaluate(() => [document.querySelector('.cump-n b').textContent, document.querySelector('.cump-mini[data-v="cump"] .small').textContent.split(' · ')[0]]), antes = await ver();
    igual(antes[1], 'Esta semana', 'la actual');
    await pg.evaluate(() => { act('cumpRange', '4'); act('calWeek', '3'); }); igual(await ver(), antes, 'lo que se elige en Progreso no la cambia');
    await pg.evaluate(() => document.querySelectorAll('.cal-sc')[7].click());
    igual(await pg.evaluate(() => [S.pag, cumpDatos().semW, cumpDatos().R, document.querySelector('.pg-col[aria-pressed="true"]').dataset.v]), ['cump', 7, 1, '7'], 'la barra abre su semana');
    await pg.evaluate(() => act('pagCerrar')); igual(await ver(), antes, 'al volver sigue la actual');
    await pg.click('.cump-mini[data-v="cump"]'); igual(await pg.evaluate(() => cumpDatos().semW), 11, 'el recuadro abre la semana actual');
  },
  async 'quien recién parte no ve semanas en rojo'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro');
    const ver = () => pg.evaluate(() => { act('tab', 'inicio'); render(); return [document.querySelector('.cump-n').closest('button').querySelector('h2').textContent, document.querySelectorAll('.cal-sc').length, document.querySelectorAll('.cal-sc.low').length, document.querySelectorAll('.cal-sc.antes').length, /Te faltan?/.test(document.querySelector('.vol-res').textContent)]; });
    await pg.evaluate(() => { const l = lunesDe(HOY); l.setDate(l.getDate() - 14); HIST = HIST.filter(h => h.f >= l); ACTIV.desde = diaNum(l); });
    igual((await ver()).filter((_, i) => i !== 2 && i !== 4), ['Cumplimiento', 12, 9], 'partió hace dos semanas: las 9 de antes no se juzgan');
    igual(await pg.evaluate(() => { act('tab', 'progreso'); const n = document.querySelectorAll('.pg-resumen-grafico rect.antes').length; return n >= 9; }), true, 'en Progreso, igual');
    await pg.evaluate(() => { HIST = []; ACTIV = { dias: new Map(), sem: new Map(), desde: null }; });
    igual(await ver(), ['Tu primera semana', 0, 0, 0, false], 'nunca ha entrenado');
    igual(await pg.evaluate(() => { const e = DB.estado; DB.estado = () => ({ ...e(), ultimaSync: null }); render(); const t = document.querySelectorAll('.cal-sc').length; DB.estado = e; return t; }), 12, 'antes de la primera sincronización no lo da por nuevo');
  },
  async 'entrar con Google pregunta con qué cuenta'({ pg }) {
    let ida = null; await pg.route(/auth\/v1\/authorize/, r => { ida = new URL(r.request().url()).searchParams; return r.fulfill({ status: 204 }); });
    await pg.evaluate(() => { S.pantalla = 'login'; S.loginF = {}; render(); }); await pg.click('[data-a="lgGoogle"]');
    await hasta(() => ida, 'la ida a Google');
    igual([ida.get('provider'), ida.get('prompt'), ida.get('code_challenge_method')], ['google', 'select_account', 's256'], 'siempre deja elegir la cuenta');
  },
  async 'la burbuja anota solo texto que se ve'({ pg }) {
    const r = await pg.evaluate(() => {
      const b = document.querySelector('nav.tabs [data-v="hoy"]').getBoundingClientRect(), de = [fbElemento(b.left + b.width / 2, b.top + b.height / 2)];
      // un punto vacío dentro de la pantalla, sin nada con texto chico alrededor
      const d = document.createElement('div'); d.innerHTML = '<style>.x{color:red}</style><p style="height:100vh">Hola</p>'; d.style.cssText = 'position:fixed;inset:0;z-index:999;background:#000'; document.body.append(d); de.push(fbElemento(200, 500)); d.remove(); return de;
    });
    igual(r, ['Entrenamiento', null], 'el botón por su nombre; en lo vacío, nada');
  },
  async 'después de subir el peso, la próxima sesión valida el salto'({ pg }) {
    // dos sesiones de hoy, una antes que la otra: con `de` y después con `a` kilos
    const caso = (de, a, reps, rir) => pg.evaluate(async ([de, a, reps, rir]) => {
      useDay(0); const i = DAY.findIndex(d => EX[d.alts[0]].eq === 'Barra'), ex = DAY[i].alts[0], [lo, hi] = DAY[i].reps, viejas = [];
      for (const [k, w, rs, ri] of [[3, de, [hi, hi, hi], 2], [2, a, reps.map(x => lo + x), rir]]) {
        const t = m => new Date(Date.now() - k * 36e5 + m * 6e4).toISOString(), ses = await DB.sesiones.iniciar({ rutina_id: RUT[0].id, rutina_nombre: 'x', inicio: t(0) }); viejas.push(ses.id);
        for (let n = 0; n < 3; n++) await DB.series.agregar({ sesion_id: ses.id, ejercicio_id: ex, numero: n + 1, peso: w, reps: rs[n], rir: ri, hecha_en: t(n) });
        await DB.sesiones.terminar(ses.id);
      }
      await recargarRegistro(); useDay(0); S.alt = {}; const p = plan(i), txt = saltoTxt(i);
      for (const id of viejas) { for (const x of HISTORIA.filter(x => x.sesion_id === id)) await DB.series.borrar(x.id); await DB.sesiones.borrar(id); } return [p.why, p.w, txt.replace(/<[^>]+>/g, '')];
    }, [de, a, reps, rir]);
    await borrarDesde(pg, await pg.evaluate(() => { useDay(0); return DAY.find(d => EX[d.alts[0]].eq === 'Barra').alts[0]; }), new Date().setHours(0, 0, 0, 0));
    igual((await caso(40, 42.5, [1, 0, -1], 1)).slice(0, 2), ['grande', 40], 'bajo el mínimo: baja un poco');
    const chico = await caso(40, 42.5, [1, 1, 1], 3); igual(chico.slice(0, 2), ['chico', 45], 'con 3 en reserva: sube más'); igual(/subiste a 42,5 kg .*subir a 45 kg/.test(chico[2]), true, 'y dice por qué');
    igual((await caso(40, 42.5, [1, 1, 0], 1)).slice(0, 2), ['rep', 42.5], 'en el rango: sigue con ese peso');
    igual((await caso(42.5, 42.5, [1, 0, -1], 1)).slice(0, 2), ['rep', 42.5], 'sin subida no hay nada que validar');
    igual((await caso(40, 60, [-1, -2, -2], 1)).slice(0, 2), ['rep', 60], 'un cambio muy grande no es una subida');
  },
  async 'quitar una opción en Editar conserva la elegida en la sesión'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const c = await pg.evaluate(() => { act('pick', '2'); Object.assign(S.draft, { w: 20, r: 10, rir: 2 }); act('log'); const c = exIdOf(0); act('rutEdit', S.rut); act('edSusNo', `0,${DAY[0].alts[1]}`); return c; });
    igual(await pg.evaluate(() => { act('edClose'); useDay(S.rut); return [exIdOf(0), S.logs.length]; }), [c, 1], 'sale otra: sigue la que elegiste');
    igual(await pg.evaluate(c => { act('rutEdit', S.rut); act('edSusPpal', `0,${c}`); act('edClose'); useDay(S.rut); return [DAY[0].alts[0], exIdOf(0)]; }, c), [c, c], 'pasa a principal: sigue elegida');
    await pg.evaluate(() => { act('rutEdit', S.rut); act('edSusPpal', `0,${DAY[0].alts[1]}`); act('edSusNo', `0,${DAY[0].alts[1]}`); act('edClose'); }); igual(await pg.evaluate(() => { useDay(S.rut); render(); return DAY[0].alts.indexOf(exIdOf(0)); }), 0, 'sale la elegida: queda la principal');
  },
  // Crear y Editar rutina seguían con los tres recuadros de antes (Franco 2026-12-28): ahora son las mismas piezas de la sesión
  async 'crear una rutina usa lo mismo que la sesión: un ejercicio, y sus sustitutos en orden'({ pg }) {
    await pg.click('nav.tabs [data-v="hoy"]'); await pg.evaluate(() => act('crearManual'));
    igual(await pg.evaluate(() => [...document.querySelectorAll('.ed-pagina .btn')].map(b => b.textContent.trim())), ['+ Agregar ejercicio', 'Cancelar'], 'vacía: una sola cosa que hacer');
    await pg.click('.ed-pagina [data-a="pickOpen"]'); await pg.click('#pickList [data-v="press_banca_barra"]');
    igual(await pg.evaluate(() => [document.querySelectorAll('.ed-pagina .opt').length, document.querySelector('.ed-pagina .slot-line').textContent, document.querySelector('.ej-pas').textContent, document.querySelectorAll('.ed-pagina .btn.primary').length]), [1, '1. Press de banca con barra', 'Elegir un sustituto', 1], 'un solo recuadro');
    await pg.click('[data-a="edSus"]');
    const p = await pg.evaluate(() => [...document.querySelectorAll('.cambia-sheet .alt-par')].map(x => x.innerText.replace(/\s+/g, ' ')));
    igual([p.length > 2, p.every(t => /^\d+\s%/.test(t))], [true, true], 'dicen cuánto se parecen');
    await pg.click('.cambia-sheet [data-v="press_banca_maquina"]'); igual(await pg.evaluate(() => document.querySelectorAll('.cambia-det .pq-parte').length), 2, 'explica el parecido');
    await pg.click('[data-a="edSusMas"]'); igual(await pg.evaluate(() => [DAY[0].alts, !!document.querySelector('.cambia-sheet')]), [['press_banca_barra', 'press_banca_maquina'], true], 'se agrega y la lista sigue abierta');
    await pg.click('.cambia-sheet [data-v="press_banca_maquina"]'); await pg.click('[data-a="edSusPpal"]');
    igual(await pg.evaluate(() => [DAY[0].alts[0], DAY[0].name === EX.press_banca_maquina.n]), ['press_banca_maquina', true], 'cambia el principal y el nombre lo sigue');
    // otro principal: se quedan solo los sustitutos que trabajan lo mismo
    await pg.evaluate(() => { act('cambiaNo'); act('edCambiar', '0'); act('pickEx', 'sentadilla'); });
    igual(await pg.evaluate(() => [DAY[0].alts, DAY[0].name === EX.sentadilla.n, S.pick, S.ed]), [['sentadilla'], true, null, null], 'los de pecho no quedan de sustitutos de una sentadilla');
    await pg.evaluate(() => { act('altAddHoy', '0'); act('pickEx', 'prensa'); }); igual(await pg.evaluate(() => [DAY[0].alts, !!document.querySelector('.cambia-sheet')]), [['sentadilla', 'prensa'], true], 'buscar otro vuelve a los sustitutos');
    igual(await pg.evaluate(() => { act('cambiaNo'); act('edClose'); const r = RUT.at(-1); return [r.slots.length, r.slots[0].alts.length]; }), [1, 2], 'queda guardada');
  },
  async 'agregar un ejercicio en la sesión abre la lista de inmediato, también dentro de una rutina'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    igual(await pg.evaluate(() => { act('addToday', '0'); return [S.pick, !!document.querySelector('#pickList')]; }), ['today', true], 'sin recuadro vacío antes');
    igual(await pg.evaluate(() => { act('pickEx', 'curl_martillo'); return [viewOrder()[1] === DAY.length - 1, S.pick]; }), [true, null], 'queda donde lo pediste');
    // la sesión guiada ofrece la misma lista, y otro ejercicio no hereda el peso digitado
    await pg.evaluate(() => { act('sesionVistaGuiada'); S.pre[`${S.si}-0`] = { ex: exIdOf(S.si), w: 99 }; }); await pg.click('.sesion-guia [data-a="cambia"]');
    igual(await pg.evaluate(() => document.querySelectorAll('.cambia-sheet .alt-par').length > 1), true, 'sustitutos');
    igual(await pg.evaluate(() => { act('cambiaA', '1'); return [altIdx(S.si), S.pre[`${S.si}-0`] === undefined, S.guiaSesion]; }), [1, true, true], 'cambia sin arrastrar el peso');
  },
  async 'ordena tus opciones se arrastra'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const [a, b, ...resto] = await pg.evaluate(() => { S.si = DAY.findIndex(d => d.alts.length > 1); act('altSheet'); return DAY[S.ed].alts; }); await espera(400);
    const p = await centro(pg, '#altMias .alt-asa'), q = await centro(pg, '#altMias > *', 1); await arrastrar(pg, p, [p[0], q[1] + 15]);
    igual(await pg.evaluate(() => [DAY[S.ed].alts, document.querySelectorAll('.alt-fant').length]), [[b, a, ...resto], 0], 'A y B cambian de lugar');
  },
  // Francois 2026-12-28: un ícono con todas las opciones, varias a la vez, en todas las listas donde se elige un ejercicio
  async 'los filtros se juntan, se ven, se quitan y el equipo se recuerda'({ pg }) {
    const ids = q => pg.evaluate(q => [...document.querySelectorAll(q)].map(b => b.dataset.v), q), todos = (l, f) => pg.evaluate(([l, f]) => l.length > 0 && l.every(id => new Function('e', 'return ' + f)(EX[id])), [l, f]);
    const pon = async (...v) => { await pg.click('[data-a="filAbrir"]'); for (const x of v) await pg.click(`.fil-sheet ${x}`); const n = +(await pg.textContent('.fil-pie .primary')).match(/\d+/)[0]; await pg.click('.fil-pie .primary'); return n; };
    // Crear rutina: dos equipos y dos músculos de zonas distintas
    await pg.evaluate(() => { act('tab', 'hoy'); act('rutNew'); act('crearManual'); act('pickOpen', 'new'); });
    igual((await ids('#pickList [data-a="pickEx"]')).length, 12, 'sin filtros, como antes');
    const n = await pon('[data-v="mancuernas"]', '[data-v="banda"]', '[data-v="Pecho"]', '[data-v="Bíceps"]', '[data-a="filBanco"]');
    let l = await ids('#pickList [data-a="pickEx"]'); igual(l.length, n, 'el botón dice cuántos quedan');
    igual(await todos(l, "['Mancuernas', 'Banda elástica'].includes(e.eq) && !e.banco && [...e.p, ...e.s].some(m => ['pecho', 'bi'].includes(m))"), true, 'equipo, músculos y sin banco a la vez');
    igual(await todos(l, "e.eq === 'Mancuernas'"), false, 'dos equipos se suman');
    igual([await pg.textContent('.pk-top .fil-n'), await pg.locator('.pk-top .fil-puesto').count()], ['5', 5], 'se ve lo que está puesto');
    await pg.click('.fil-puesto[data-v="eq:banda"]'); igual(await todos(await ids('#pickList [data-a="pickEx"]'), "e.eq === 'Mancuernas'"), true, 'se quita con un toque');
    // Entrenamiento rápido: el equipo sigue puesto; los músculos parten de cero
    await pg.evaluate(() => { act('pickClose'); act('edClose'); act('empLibre'); }); await hasta(() => pg.evaluate(() => !S.home && !!RUT[S.rut].libre), 'entrar'); await pg.evaluate(() => act('addToday'));
    igual(await pg.evaluate(() => [fil().eq, fil().banco, S.pkMus]), [['mancuernas'], true, []], 'recuerda el equipo y no los músculos');
    await pg.evaluate(() => act('filLimpiar')); await pon('[data-v="casa"]', '[data-v="comp"]');
    l = await ids('#pickList [data-a="pickEx"]'); igual([await todos(l, 'e.casa && e.comp'), l.includes('flexiones'), l.includes('dominadas')], [true, true, false], 'casa: nada que pida una barra');
    await pon('[data-v="casa"]', '[data-v="calistenia"]'); igual((await ids('#pickList [data-a="pickEx"]')).includes('dominadas'), true, 'calistenia trae las dominadas');
    // sin resultados hay salida, y el atrás cierra solo los filtros
    await pg.fill('#pickQ', 'zzzz'); await pg.click('.fil-vacio [data-a="filLimpiar"]'); igual(await pg.evaluate(() => fil().eq.length), 0, 'quitar los filtros desde la lista vacía');
    await pg.click('[data-a="filAbrir"]'); await pg.evaluate(() => atras()); igual(await pg.evaluate(() => [!!S.filVer, S.pick]), [false, 'today'], 'atrás vuelve a la lista');
    // al volver a abrir la app sigue ahí
    await pg.evaluate(async () => { act('filEq', 'mancuernas'); await enCola(() => {}); }); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => fil().eq[0] === 'mancuernas'), 'recordar el equipo');
  },
  async 'el plan según mi objetivo usa solo lo que la persona tiene'({ pg }) {
    const r = await pg.evaluate(() => { const o = {}; act('crearObjetivo');
      for (const k of ['casa', 'calistenia', 'mancuernas', 'banda']) { fil().eq = [k]; fil().banco = true; o[k] = ARM_CLASES.every(([c]) => { S.base.clase = c; const rs = baseArmado().rutinas; return rs.every(r => r.slots.length && r.slots.every(s => s.alts.every(id => filEquipoOk(EX[id])))); }); }
      return o; });
    igual(r, { casa: true, calistenia: true, mancuernas: true, banda: true }, 'cada ejercicio y sus reemplazos');
    igual(await pg.evaluate(() => { fil().eq = ['otro']; S.base.preview = false; act('basePrev'); return [/pocos ejercicios/.test(document.querySelector('.base-sheet').textContent), baseArmado().rutinas.every(r => r.slots.length) === !!document.querySelector('[data-a="baseUsar"]')]; }), [true, true], 'avisa si alcanza para poco');
  },
  async 'los ejercicios se filtran, se buscan y se agregan a una rutina'({ pg }) {
    await pg.click('nav.tabs [data-v="hoy"]');
    await pg.click('[data-a="exZona"][data-v="Empuje"]'); await pg.click('.exz-card[data-v="Pecho"]');
    const lista = () => pg.evaluate(() => [...document.querySelectorAll('#exLista [data-a="exVer"]')].map(b => b.dataset.v));
    const pecho = await lista();
    igual(await pg.evaluate(ids => ids.length > 3 && ids.every(id => [...EX[id].p, ...EX[id].s].includes('pecho')), pecho), true, 'solo pecho');
    await pg.click('[data-a="filAbrir"]'); await pg.click('[data-a="filEq"][data-v="barra"]'); await pg.click('.fil-pie [data-a="filCerrar"]');
    const barra = await lista(); igual(await pg.evaluate(ids => ids.length > 0 && ids.every(id => EX[id].eq === 'Barra'), barra), true, 'filtro por equipo');
    await pg.fill('[data-in="exQ"]', 'zzzz'); igual((await lista()).length, 0, 'búsqueda sin resultados');
    await pg.fill('[data-in="exQ"]', 'press'); igual(await pg.evaluate(ids => ids.length > 0 && ids.every(id => exCoincide(EX[id], 'press')), await lista()), true, 'búsqueda');
    const id = (await lista())[0]; await pg.click(`#exLista [data-v="${id}"]`);
    // tocar un ejercicio abre su ficha completa (Franco 2026-12-27)
    igual(await pg.evaluate(() => { const h = document.querySelector('.exa'); return [h.querySelector('h2').textContent === EX[S.exAcc].n, !!h.querySelector('.exi-pics source[type="image/avif"]'), h.querySelectorAll('.ev-m .ev-chip').length > 0, h.querySelectorAll('.exi-fig [data-muneco]').length > 0, h.querySelectorAll('ol li').length > 0, h.querySelectorAll('.btn.primary').length]; }), [true, true, true, true, true, 1], 'animación, músculos y cómo se hace');
    const sus = await pg.evaluate(() => [...document.querySelectorAll('.exa [data-a="exVerSus"]')].map(b => b.dataset.v));
    igual(await pg.evaluate(([id, sus]) => sus.length > 1 && EX[sus[0]].g === EX[id].g && !sus.includes(id), [id, sus]), true, 'sustitutos de la misma familia');
    await pg.click(`.exa [data-v="${sus[0]}"]`); igual(await pg.evaluate(() => [S.exAcc, document.querySelector('.exa').scrollTop]), [sus[0], 0], 'un sustituto abre su ficha, desde arriba');
    await pg.click('[data-a="exAccAtras"]'); igual(await pg.evaluate(() => [S.exAcc, !!document.querySelector('.exa-volver')]), [id, false], '«Volver» regresa a la primera');
    // en la ficha el muñeco usa sus propios colores (clave con «f»): principal 100 y secundarios 50, con su leyenda; el resto de los muñecos sigue igual
    igual(await pg.evaluate(() => { S.exInfo = 'remo_barra'; render(); const n = new Set([...document.querySelectorAll('.exi:not(.exa) [data-muneco]')].flatMap(c => c.dataset.muneco.replace(/^f/, '').split(',')));
      return [[...n].sort().join(), [...new Set([...document.querySelectorAll('.exi:not(.exa) .ev-m small')].map(b => b.textContent))].join(), [...document.querySelectorAll('[data-muneco]')].filter(c => !c.closest('.exi') && c.dataset.muneco.startsWith('f')).length, [...document.querySelectorAll('.exi:not(.exa) [data-muneco]')].every(c => c.dataset.muneco.startsWith('f'))]; }), ['0,100,50', 'Principal,De apoyo', 0, true], 'principal y secundarios con sus colores');
    await pg.click('[data-a="exInfoClose"].btn');
    const antes = await pg.evaluate(() => RUT[0].slots.length);
    await pg.click('[data-a="exAccRut"]'); await pg.click('[data-a="exAccRutGo"][data-v="0"]');
    igual(await pg.evaluate(() => [RUT[0].slots.length, RUT[0].slots.at(-1).alts[0], S.edSheet]), [antes + 1, id, true], 'queda en la rutina');
  },
  async 'al terminar un ejercicio se destaca el que sigue'({ pg }) {
    await pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); });
    igual(await pg.evaluate(() => { const va = () => [...document.querySelectorAll('main .card.va')].map(c => +c.dataset.slot), antes = va(); while (!isDone(0)) { Object.assign(S.draft, { rir: 2, w: S.draft.w ?? 20 }); act('log'); } return [antes, va()]; }), [[0], [1]], 'uno solo (Francois 2026-12-30)');
  },
  async 'la serie que toca dice cómo se termina, y deja de decirlo cuando ya se sabe'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const pista = () => pg.evaluate(() => [...document.querySelectorAll('.sl-pista span')].filter(e => e.offsetParent).map(e => e.textContent));
    igual(await pista(), ['Al terminar la serie, toca el 1'], 'una sola, en la que toca');
    await pg.locator('.cur-card .sl-row.cur [data-f="rir"]').fill('2'); igual(await pista(), ['Toca el ✓ para terminar la serie'], 'con todo anotado');
    await pg.locator('.cur-card .chk.cur').tap(); igual([await pg.evaluate(() => S.logs.length), await pista()], [1, ['Al terminar la serie, toca el 2']], 'pasa a la segunda');
    await espera(4000); igual(await pista(), ['Al terminar la serie, toca el 2'], 'a los 4 segundos sigue');
    await hasta(async () => !(await pista()).length, 'se va sola'); await pg.evaluate(() => render()); igual(await pista(), [], 'y no vuelve al redibujar');
    await marcar(pg); igual(await pista(), [], 'desde la tercera no dice nada mientras se hace la serie');
    await pg.locator('.cur-card .sl-row.cur [data-f="rir"]').fill('2'); igual(await pista(), ['Toca el ✓ para terminar la serie'], 'y con todo anotado, sí');
    await pg.evaluate(() => { S.extra = { 0: 3 }; localStorage['gym-pista-serie'] = 5; }); await marcar(pg); igual(await pista(), [], 'tras seis series ya no sale');
  },
  // Francois, entrenando (2026-12-30): puso 58 en la serie 2 y se copió a las de abajo; y no encontraba cómo cortar el descanso
  async 'cambiar los kilos de una serie no toca las otras, y el descanso se corta con «Seguir»'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const kilos = () => pg.evaluate(() => [...document.querySelectorAll('[data-slot="0"] input[data-f="w"][data-set]')].map(c => c.value)), celda = i => pg.locator(`[data-slot="0"] input[data-f="w"][data-set="${i}"]`), antes = await kilos();
    await celda(1).fill('58'); await celda(1).blur(); await espera(150); igual(await kilos(), antes.map((k, i) => i === 1 ? '58' : k), 'solo cambia la segunda');
    await celda(0).fill('41'); await celda(0).blur(); await espera(150); igual((await kilos()).slice(0, 3), ['41', '58', antes[2]], 'ni la primera cambia a las demás');
    await marcar(pg); igual((await kilos())[1], '58', 'la segunda conserva lo que se escribió');
    await pg.locator('.rest-sigue').tap(); igual(await pg.evaluate(() => [!!document.getElementById('restBox'), S.restEnd, !!S.restFin, logsFor(0).length]), [false, null, true, 1], 'cortar el descanso');
    await marcar(pg); igual((await kilos())[2], '58', 'la que sigue parte con el peso recién usado');
  },
  async 'según mi objetivo arma un solo entrenamiento y queda en el día que se mira'({ pg, s }) {
    const antes = new Set(s.T.rutinas.keys()), n = await pg.evaluate(() => { act('tab', 'hoy'); S.semana = [[], [], [], [], [], [], []]; act('semVer', '2'); S.semAgrega = S.semHoja = null; act('rutNew'); act('crearObjetivo'); return RUT.filter(r => !interna(r)).length; }); // sin el Comodín: aparece cuando termina de cargar el registro
    igual(await pg.evaluate(() => [/semana\?/.test(document.querySelector('.base-sheet').textContent), /Miércoles/.test(document.querySelector('.base-sheet').textContent)]), [false, true], 'no pregunta cuántos días y dice para cuál es (Francois 2026-12-30)');
    await pg.click('[data-a="baseClase"][data-v="torso"]'); await pg.click('[data-a="baseMin"][data-v="45"]'); await pg.click('[data-a="baseFoco"][data-v="Pecho"]'); await pg.click('[data-a="basePrev"]');
    igual(await pg.evaluate(() => { const r = baseArmado().rutinas[0], piernas = ['cuad', 'glu', 'isq', 'pant']; return [minsArmado(r) <= 46, r.slots.every(d => !EX[d.alts[0]].p.some(m => piernas.includes(m)))]; }), [true, true], 'cabe en el tiempo y es solo de torso');
    const plan = await pg.evaluate(() => baseArmado().rutinas.map(r => r.slots.length)); igual([plan.length, plan[0] > 2], [1, true], 'uno solo, con ejercicios');
    await pg.click('[data-a="baseUsar"][data-v="armado"]');
    igual(await pg.evaluate(() => RUT.filter(r => !interna(r)).length), n + plan.length, 'quedan en la app');
    igual(await pg.evaluate(() => S.semana.map(d => d.length)), [0, 0, 1, 0, 0, 0, 0], 'solo en el miércoles');
    await pg.waitForTimeout(900); igual(await pg.evaluate(() => { const r = RUT.find(x => x.name === 'Torso'), cab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cab-alto')); return document.querySelector(`.rut-item[data-id="${r.id}"]`).getBoundingClientRect().top >= cab; }), true, 'el nombre no queda detrás del encabezado');
    await hasta(() => [...s.T.rutinas.keys()].filter(k => !antes.has(k)).length === plan.length, 'suben a la nube');
    // la segunda de la misma clase trae otros ejercicios, y desde «Todas» no toca ningún día
    igual(await pg.evaluate(() => { const una = RUT.find(r => r.name === 'Torso').slots.map(d => d.alts[0]).join(); act('semVer', '7'); act('rutNew'); act('crearObjetivo'); S.base.clase = 'torso'; const otra = baseArmado().rutinas[0].slots.map(d => d.alts[0]).join(); act('baseUsar', 'armado'); return [una !== otra, S.semana.flat().length]; }), [true, 1], 'otra de torso');
  },
  async 'pendiente es solo lo que quedó sin hacer, no lo que viene en la semana'({ pg }) {
    // los datos los pone la prueba: que no los pise una lectura de fondo
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo), 'la primera lectura'); await pg.evaluate(() => { recargarRegistro = cargarRutinas = cargarAjustes = async () => {}; }); await espera(300);
    // martes 22: el lunes se hizo completa la primera rutina; las otras dos van el martes y el jueves
    const poner = (dia, hechas, x = {}) => pg.clock.setFixedTime(new Date(2026, 11, dia, 18)).then(() => pg.evaluate(([hechas, x]) => {
      const lunes = lunesDe(new Date()), ses = [], ser = [];
      RUT.filter(r => !interna(r)).forEach((r, i) => { r.creado = x.creado || '2026-12-01T12:00:00Z'; });
      META = {}; RUT.filter(r => !interna(r)).forEach(r => r.slots.forEach(d => [['p', 1], ['s', .5]].forEach(([k, f]) => EX[d.alts[0]][k].forEach(m => { META[m] = [(META[m] ? META[m][0] : 0) + d.sets * f, 99]; })))); // justo lo que suman las rutinas
      Object.entries(x.meta || {}).forEach(([m, n]) => { META[m][0] += n; });
      S.semana = semNorm([[RUT[0].id], [RUT[1].id], [], [RUT[2].id]]); S.semRecup = x.recup; S.comodinAparte = !!x.aparte;
      hechas.forEach(([k, dia, slots]) => {
        const f = new Date(lunes); f.setDate(f.getDate() + dia); f.setHours(12); const id = `s${k}${dia}`; ses.push({ id, inicio: f.toISOString(), rutina_id: RUT[k].id });
        RUT[k].slots.slice(0, slots).forEach(d => { for (let n = 0; n < d.sets; n++) ser.push({ id: `${id}${d.id}${n}`, sesion_id: id, slot_id: d.id, ejercicio_id: d.alts[0], hecha_en: f.toISOString() }); });
      });
      BASE = {}; ser.forEach(q => { const e = EX[q.ejercicio_id]; e.p.forEach(m => BASE[m] = (BASE[m] || 0) + 1); e.s.forEach(m => BASE[m] = (BASE[m] || 0) + .5); });
      PEND = pendientesSemana(ses, ser, lunes, null); PEND_LISTO = true; armarComodin(); render();
    }, [hechas, x]));
    const hay = () => pg.evaluate(() => [RUT.some(r => r.auto), pendExTotal()]);
    const abrir = k => pg.evaluate(k => { S.pendListo = false; act('tab', 'hoy'); act('rutGo', String(k)); return [Object.keys(S.pend || {}).length, document.querySelectorAll('.sl-pend').length, document.querySelectorAll('.recup').length]; }, k);
    const series = k => pg.evaluate(k => setsRut(k), k);
    await poner(22, [[0, 0, 99]]); igual(await hay(), [false, 0], 'el lunes completo no deja pendientes');
    igual(await abrir(1), [0, 0, 0], 'la rutina del martes sale sin series de más'); await pg.evaluate(() => { act('finish'); act('pagCerrar'); });
    const ult = await pg.evaluate(() => { const d = RUT[1].slots.at(-1); return [d.alts[0], d.sets]; });
    await poner(23, [[0, 0, 99], [1, 1, await pg.evaluate(() => RUT[1].slots.length - 1)]]);
    igual(await pg.evaluate(() => Object.entries(PEND_EX)), [ult], 'lo que faltó el martes sí queda pendiente');
    // la rutina del martes no se hizo: el miércoles queda pendiente entera
    await poner(23, [[0, 0, 99]]); igual(await hay(), [true, await series(1)], 'el día pasó y no se entrenó');
    igual(await abrir(1), [0, 0, 0], 'al hacerla atrasada no se suma a sí misma'); await pg.evaluate(() => { act('finish'); act('pagCerrar'); });
    // Italo 2026-12-26: el resumen de otra rutina, antes de empezarla, termina con lo pendiente y sus minutos extra, lo mismo que sale adentro
    const resumen = k => pg.evaluate(k => { act('tab', 'hoy'); act('semVer', '7'); if (S.rutVer !== k) act('rutVer', String(k)); const t = document.querySelector('.rut-pend-min'); return t && [t.lastElementChild.textContent, t.nextElementSibling.children.length, t.nextElementSibling.nextElementSibling.classList.contains('rut-start')]; }, k);
    await poner(23, [[0, 0, 99]]); igual(await resumen(1), null, 'el resumen de la saltada no se suma a sí misma');
    const res = await resumen(2), g = await pg.evaluate(() => { const g = pendResumen(RUT[2], false); return [`+${g.min}\u00a0min`, g.filas.length, g.min > 0]; });
    igual([res && res.slice(0, 2), res && res[2], g[2]], [g.slice(0, 2), true, true], 'el de otra rutina termina con lo pendiente y su tiempo');
    const nombres = await pg.evaluate(() => pendResumen(RUT[2], false).filas.map(f => f[0]).sort()); await abrir(2);
    igual(await pg.evaluate(() => [...new Set([...Object.keys(S.pend).map(si => exOf(si).n), ...[...document.querySelectorAll('.recup-it b')].map(b => b.textContent)])].sort()), nombres, 'adentro sale lo mismo'); await pg.evaluate(() => { act('finish'); act('pagCerrar'); });
    // saltada dos veces: al abrirla se descuenta solo la que se va a hacer
    await poner(24, [[0, 0, 99]]); await pg.evaluate(() => act('semTog', `2,${RUT[1].id}`));
    igual(await pg.evaluate(() => [rutSaltadas()[0].n, calcPend(RUT[1].id).ex, comDiaN(RUT[1]) > 0]), [2, await pg.evaluate(() => Object.fromEntries(RUT[1].slots.map(d => [d.alts[0], d.sets]))), true], 'queda la otra vez pendiente');
    await poner(23, [[0, 0, 99], [1, 2, 99]]); igual(await hay(), [false, 0], 'hecha otro día ya no se debe');
    await poner(23, [[0, 0, 99]]); await pg.evaluate(() => act('semTog', `1,${RUT[1].id}`)); await pg.evaluate(() => act('semTog', `4,${RUT[1].id}`));
    igual(await hay(), [false, 0], 'al pasarla al viernes deja de estar pendiente');
    await poner(23, [], { creado: '2026-12-23T12:00:00Z' }); igual(await hay(), [false, 0], 'una rutina creada hoy no debe los días de antes');
    // la meta es 1 serie más alta que las rutinas: esa serie va al día comodín y no a las rutinas de los otros días
    const lat = () => pg.evaluate(() => RUT.filter(r => r.auto).flatMap(r => r.slots.map(d => [EX[d.alts[0]].p.includes('lat'), d.sets])));
    for (const h of [[], [[0, 0, 99]], [[0, 0, 99], [1, 1, 99]]]) { await poner(21 + (h.length > 0), h, { meta: { lat: 1 } }); igual([await lat(), await pg.evaluate(() => pendExTotal())], [[[true, 1]], 0], `una serie para la meta, con ${h.length} rutinas hechas`); }
    await poner(21, [], { meta: { lat: 1 } }); igual(await abrir(0), [0, 0, 0], 'el lunes la rutina sale igual'); await pg.evaluate(() => { act('finish'); act('pagCerrar'); });
    await poner(22, [[0, 0, 99], [1, 1, 99], [2, 1, 99]], { meta: { lat: 1 } }); igual(await lat(), [[true, 1]], 'con todo hecho queda la serie de la meta');
    await poner(23, [[0, 0, 99]], { recup: 1, aparte: true }); igual((await hay())[1], 0, 'el día comodín opcional no se debe');
  },
  async 'el día comodín aprovecha los ejercicios que ya trae'({ pg }) {
    await hasta(() => pg.evaluate(() => PEND_LISTO && !leyendo), 'la primera lectura'); await pg.evaluate(() => { recargarRegistro = cargarRutinas = cargarAjustes = async () => {}; semHechos = () => []; }); await espera(300);
    // falta: series que quedaron sin hacer por músculo; trae: ejercicios de la rutina del día comodín (hoy)
    const dia = (falta, trae) => pg.evaluate(([falta, trae]) => {
      const lunes = lunesDe(new Date()), r = RUT[2], otra = RUT[0].id; S.comodinAparte = true; S.semRecup = hoyDia(); S.semana = semNorm([]); S.semana[S.semRecup] = [r.id];
      META = { lat: [6, 8], abs: [6, 8] }; BASE = { lat: 6 - (falta.lat || 0), abs: 6 - (falta.abs || 0) };
      r.slots = trae.map(([id, n]) => ({ ...nuevoSlot(id), sets: n }));
      RUT[0].slots = Object.entries(falta).map(([m, n]) => ({ ...nuevoSlot({ lat: 'lateral_mancuernas', abs: 'crunch_polea' }[m]), sets: n })).concat(nuevoSlot('gemelos_de_pie'));
      const ser = RUT[0].slots.at(-1); PEND = pendientesSemana([{ id: 'a', inicio: lunes.toISOString(), rutina_id: otra }], [1, 2, 3].map(() => ({ sesion_id: 'a', slot_id: ser.id, ejercicio_id: 'gemelos_de_pie' })), lunes, null); armarComodin();
      const p = planDia(r); return [p.cubre, p.mas, p.nuevos.map(d => [EX[d.alts[0]].p[0], d.sets])];
    }, [falta, trae]);
    igual(await dia({ lat: 3 }, [['lateral_polea', 3]]), [{ 0: 3 }, {}, []], 'el lateral que ya trae alcanza');
    igual(await dia({ lat: 3 }, [['press_hombro_mancuernas', 6]]), [{ 0: 6 }, {}, []], '6 de press cuentan 3 de lateral');
    igual(await dia({ lat: 2 }, [['press_hombro_mancuernas', 2]]), [{ 0: 2 }, { 0: 2 }, []], 'faltando una, 2 series más de press');
    igual(await dia({ lat: 4 }, [['press_hombro_mancuernas', 2]]), [{ 0: 2 }, {}, [['lat', 3]]], 'si serían muchas de press, un ejercicio de lateral');
    igual(await dia({ lat: 5, abs: 3 }, [['lateral_polea', 3]]), [{ 0: 3 }, { 0: 2 }, [['abs', 3]]], 'más series del mismo y solo lo que no trae');
    const abrir = () => pg.evaluate(() => { S.pendListo = false; act('tab', 'hoy'); act('semVer', String(hoyDia())); const dice = !!document.querySelector('.rut-com'); act('rutGo', '2'); return [dice, DAY.map((d, i) => nS(i)), document.querySelectorAll('.recup').length, DAY.map((d, i) => faltanPend(i))]; });
    igual(await abrir(), [true, [5, 3], 0, [5, 3]], 'y así se abre la sesión'); await pg.evaluate(() => { act('finish'); act('pagCerrar'); });
    await dia({ lat: 3 }, [['lateral_mancuernas', 4], ['curl_polea', 2]]); igual(await abrir(), [true, [4, 2], 0, [3, 0]], 'si ya alcanza no suma, y marca solo las que hacen falta');
    await marcar(pg, { w: 5, r: 10 }); igual(await pg.evaluate(() => faltanPend(0)), 2, 'al marcar una queda una menos');
  },
  async 'el Comodín cubre lo que falta sin pasarse'({ pg }) {
    const r = await pg.evaluate(() => [{ pecho: 4 }, { tri: 3, pecho: 2 }, { espalda: 9, cuad: 6, isq: 5, lat: 4 }].map(f => {
      const p = planComodin(f); return [p.length > 0 && p.length <= COMODIN.maxEj, p.reduce((t, d) => t + d.sets, 0) <= COMODIN.maxSeries, p.every(d => EX[d.alts[0]].p.some(m => f[m]))];
    })); igual(r, Array(3).fill([true, true, true]), 'planes');
    igual(await pg.evaluate(() => planComodin({}).length), 0, 'sin faltas no propone nada');
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const [antes, v] = await pg.evaluate(() => { PEND = { pecho: 4, bi: 3, cuad: 2, tri: 3 }; S.recupNo = false; const x = recupSug(); return [DAY.length, x && x.ex[0] && `${x.ex[0].alts[0]},${x.ex[0].sets}`]; });
    igual(!!v, true, 'propone un ejercicio'); await pg.evaluate(v => act('recupEj', v), v);
    igual(await pg.evaluate(() => [DAY.length, DAY.some(d => d.recup)]), [antes + 1, true], 'se suma solo por hoy');
  },
  async 'Progreso abre cada bloque y cada detalle'({ pg }) {
    const fallas = []; pg.on('pageerror', e => fallas.push(e.message));
    await hasta(() => pg.evaluate(() => HIST.length > 10 && Object.keys(FZA.ex).length > 0), 'cargar el registro');
    await pg.evaluate(() => act('tab', 'progreso'));
    for (const k of ['racha', 'act', 'fza', 'rec', 'cump', 'const']) igual(await pg.evaluate(k => {
      const alto = () => document.getElementById('pg-' + k).innerHTML.length, antes = alto(); act('pgFold', k); return alto() > antes;
    }, k), true, `abre ${k}`);
    for (const d of ['fzaMusculo', 'fzaEjercicio', 'cumpMusculo']) igual(await pg.evaluate(d => {
      act('pgDetalle', d); const h = document.querySelector('.pg-hoja'), ok = !!h && h.dataset.detalle === d && h.textContent.length > 80; act('pgDetalle', ''); return ok && !document.querySelector('.pg-hoja');
    }, d), true, `detalle ${d}`);
    igual(fallas, [], 'errores');
  },
  async 'la curva de fuerza no baja al empezar un ejercicio nuevo y termina en el mismo % del título'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10 && Object.keys(FZA.ex).length > 0), 'cargar el registro');
    const curva = (...xs) => pg.evaluate(xs => curvaFuerza(xs.map(([ini, v]) => ['x', { pts: v.map((v, i) => ({ w: ini + i, v })) }])).map(v => v == null ? null : +v.toFixed(2)), xs);
    const A = [0, Array.from({ length: 12 }, (_, i) => 100 + i)];
    igual(await curva(A), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'uno solo');
    igual(await curva(A, [7, [50, 50.5, 51, 51.5, 52]]), [0, 1, 2, 3, 4, 5, 6, 7, 8.04, 9.07, 10.11, 11.14], 'otro que parte en la semana 8 no la baja: entra con lo que ya llevabas');
    igual((await curva(A, [7, [50, 45]]))[8] < 7, true, 'si de verdad baja, se ve');
    igual(await pg.evaluate(() => { const c = curvaFuerza(Object.entries(FZA.ex).filter(([, x]) => x.pct != null)).filter(v => v != null); return Math.abs(c.at(-1) - fuerzaResumen().pct) < 1e-6; }), true, 'termina en el % del título');
    igual(await pg.evaluate(() => { const id = 'dominadas', t = fzaInfoSheet(), g = FZA; calcFuerza([14, 7].map((d, i) => ({ ejercicio_id: id, peso: 0, unidad: 'kg', reps: 8 + 2 * i, rir: 2, peso_corporal_kg: 80, hecha_en: new Date(HOY - d * 864e5).toISOString() })), new Date(HOY - 84 * 864e5)); const p = Math.round(FZA.ex[id].pct); FZA = g; return [p, /dominadas[^.]*cuentan con tu peso corporal/.test(t)]; }), [5, true], 'las dominadas cuentan, y la ayuda lo dice');
  },
  // ---------- Temporada y lugares (Franco 2026-12-28) ----------
  async 'temporada: parte en la casa y a las dos semanas pasa al gimnasio sin perder nada'({ pg }) {
    const r = await pg.evaluate(async () => {
      act('tempAbrir'); act('lugAbrir', 'base'); act('lugIr', 'casa'); act('lugCerrar');
      for (const v of ['modo:app', 'obj:musculo', 'nivel:intermedio', 'sem:24']) act('tempPon', v); S.tempF.n = 3;
      act('tempCrear'); const t = S.temporada, suyas = () => t.rut.map(id => RUT.find(r => r.id === id));
      const enCasa = suyas().every(r => r.slots.length > 2 && r.slots.every(d => EX[d.alts[0]].casa)), dias = S.semana.map(x => x.length).join('');
      const meta = JSON.stringify(META);
      // dos semanas después: la misma temporada, que partió hace 14 días, y ahora entrena en el gimnasio
      S.temporada = { ...t, inicio: claveDia(lunesHoy() - 14) }; const n = tempActual().n, antes = suyas().map(r => r.id).join();
      act('lugAbrir', 'base'); act('lugIr', 'gym'); act('lugCerrar'); S.pag = null; act('tab', 'hoy'); act('planPag');
      const ofrece = !!document.querySelector('[data-a="tempRehacer"]'); act('tempRehacer');
      const gym = suyas().some(r => r.slots.some(d => !EX[d.alts[0]].casa)), queda = !document.querySelector('[data-a="tempRehacer"]');
      await cola; const a = await DB.ajustes.leer();
      return [enCasa, dias, n, ofrece, gym, queda, suyas().map(r => r.id).join() === antes, JSON.stringify(META) === meta, tempActual().n, a.temporada.lugar, a.lugar, S.semana.map(x => x.length).join('')];
    });
    igual(r, [true, '1010100', 3, true, true, true, true, true, 3, 'gym', 'gym', '1010100'], 'mismas rutinas, días, metas y semana, con otro equipo');
    igual(await pg.evaluate(() => { const dia = d => new Date(HOY - d * 864e5).toISOString(), s = (id, d, peso, reps) => ({ ejercicio_id: id, peso, unidad: 'kg', reps, rir: 1, hecha_en: dia(d) });
      const g = FZA; calcFuerza([s('sentadilla_peso_corporal', 21, 0, 15), s('sentadilla_peso_corporal', 14, 0, 20), s('sentadilla', 7, 60, 8), s('sentadilla', 0, 62.5, 8)], new Date(HOY - 84 * 864e5));
      const c = curvaFuerza(Object.entries(FZA.ex).filter(([, x]) => x.pct != null)).filter(v => v != null); FZA = g; return [c.length, c.every((v, i) => !i || v >= c[i - 1] - 1e-9)]; }), [4, true], 'el avance no baja al pasar al gimnasio');
  },
  async 'temporada: en la semana 24, el día de pierna en la casa cuenta lo mismo y no toca la rutina'({ pg }) {
    const r = await pg.evaluate(async () => {
      tempGuardar({ obj: 'musculo', nivel: 'principiante', sem: 52, inicio: claveDia(lunesHoy() - 23 * 7) });
      const k = RUT.findIndex(r => r.name === 'Pierna'), guardada = JSON.stringify(RUT[k].slots); act('empGo', String(k)); while (S.home) await new Promise(r => setTimeout(r, 50));
      const antes = DAY.map((d, si) => [exOf(si).p[0], nS(si)]), peso = target(0, 0).w;
      act('lugAbrir', 'ses'); act('lugIr', 'casa');
      const dps = DAY.map((d, si) => [exOf(si).p[0], nS(si)]), casa = DAY.every((d, si) => exOf(si).casa), distintos = new Set(DAY.map((d, si) => exIdOf(si))).size === DAY.length;
      const aviso = document.querySelector('.ses-lugar-t')?.textContent.includes('mismos músculos');
      const w0 = weekly(false).cuad; for (let i = 0; i < 90 && DAY.some((_, si) => !isDone(si)); i++) { const j = DAY.findIndex((_, si) => !isDone(si)); if (S.si !== j) { S.si = j; S.draft = makeDraft(j); } Object.assign(S.draft, { rir: 1, w: 0, r: S.draft.r ?? 20 }); act('log'); }
      const sube = weekly(false).cuad - w0, plan = DAY.reduce((a, d) => a + (EX[d.alts[0]].p.includes('cuad') ? d.sets : 0), 0), hechas = S.logs.length;
      const guardado = S.logs.every(l => EX[l.ex].casa); await cola;
      act('lugAbrir', 'ses'); act('lugIr', 'gym'); const sigue = S.logs.length === hechas && DAY.every((_, si) => exOf(si).casa);
      act('finPedir'); return [tempActual().n, JSON.stringify(antes) === JSON.stringify(dps), casa, distintos, aviso, guardado, sube >= plan, sigue, JSON.stringify(RUT[k].slots) === guardada, peso > 0];
    });
    igual(r, [24, true, true, true, true, true, true, true, true, true], 'mismos músculos y series, y la rutina queda igual');
  },
  async 'temporada: sesión en la casa sobrevive a cerrar la app, y elegir un sustituto manda sobre el lugar'({ pg }) {
    await pg.evaluate(async () => { act('empGo', String(RUT.findIndex(r => r.name === 'Pierna'))); while (S.home) await new Promise(r => setTimeout(r, 50)); act('lugAbrir', 'ses'); act('lugIr', 'casa'); Object.assign(S.draft, { rir: 1, w: 0, r: 20 }); act('log'); await cola; });
    const ids = await pg.evaluate(() => DAY.map((_, si) => exIdOf(si)).join()); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => S.logs.length === 1), 'retomar');
    igual(await pg.evaluate(() => [DAY.map((_, si) => exIdOf(si)).join(), S.lugar]), [ids, 'casa'], 'los mismos ejercicios');
    igual(await pg.evaluate(() => { act('cambia', '1'); act('cambiaA', '1'); return exIdOf(1) === DAY[1].alts[1]; }), true, 'el sustituto elegido');
  },
  async 'temporada: semana de descarga y corta bajan las series y la meta, y no dejan pendientes'({ pg }) {
    const ver = tipo => pg.evaluate(async tipo => {
      act('tempTipo', tipo); const k = RUT.findIndex(r => r.name === 'Pierna'); act('empGo', String(k)); while (S.home) await new Promise(r => setTimeout(r, 50));
      const x = [DAY.map((d, si) => nS(si)).join(''), musSemana(lunesDe(new Date())).find(x => x.m === 'pecho').b, metaRir(0, 0), Object.keys(PEND).length, RUT.some(r => r.auto), cumpDe(lunesHoy()) >= 0, target(0, 0).w === EX[exIdOf(0)].last?.w];
      resetSession(true); S.home = true; return x;
    }, tipo);
    igual([await ver('suave'), await ver('minima')], [['221112', 6, '2-4', 0, false, true, true], ['111111', 4, '1-2', 0, false, true, true]], 'series, meta, reserva, pendientes, peso');
    igual(await pg.evaluate(() => { act('tempTipo', 'normal'); return [semTipo(), musSemana(lunesDe(new Date())).find(x => x.m === 'pecho').b]; }), ['normal', 12], 'vuelve a lo normal');
  },
  async 'plan: nadie lo crea por la persona, se quita sin abrir los detalles, y una semana con poco tiempo se entiende y se deshace'({ pg }) {
    igual(await pg.evaluate(async () => {
      const sin = S.temporada; act('tempTipo', 'minima'); act('tab', 'hoy'); const l = () => document.querySelector('.sem-lin').textContent, x = [sin, S.temporada, /1 serie por ejercicio.*falta de tiempo/.test(l()), /semana corta/i.test(document.body.textContent)];
      document.querySelector('[data-a="semNormal"]').click(); await cola; x.push(semTipo(), /Cambió tu semana/.test(l())); document.querySelector('.sem-lin button').click(); x.push(!!document.querySelector('.ad-sheet .ad-dias'), /cansad|casi sin tiempo/i.test(document.body.textContent)); document.querySelector('.ad-sheet [data-v="suave"]').click(); x.push(semTipo(), !document.querySelector('.ad-sheet')); act('semNormal');
      act('tempAbrir'); act('tempCrear'); await cola; const n = RUT.length; x.push(/Semana 1 de/.test(document.querySelector('.plan-bl').textContent), (act('planPag'), !!document.querySelector('[data-a="tempTerminar"]'))); act('tempTerminar'); act('tempTerminar', 'si'); await cola; return [...x, S.temporada, RUT.length === n];
    }), [null, null, true, false, 'normal', true, true, false, 'suave', true, true, true, null, true], 'plan y semana');
  },
  async 'temporada: la descarga llega cada 8, se adelanta y se posterga; quien empieza no la tiene'({ pg }) {
    igual(await pg.evaluate(() => {
      const t = (nivel, semanas = {}) => { S.semanas = Object.fromEntries(Object.entries(semanas).map(([n, v]) => [claveDia(lunesHoy() + 7 * (n - 1)), v])); return tempSemanas({ obj: 'musculo', nivel, sem: 17, inicio: claveDia(lunesHoy()) }).map(x => x.tipo[0]).join(''); };
      return [t('avanzado'), t('avanzado', { 5: 'suave' }), t('avanzado', { 8: 'normal' }), t('principiante')];
    }), ['nnnnnnnsnnnnnnnsn', 'nnnnsnnnnnnnsnnnn', 'nnnnnnnnsnnnnnnnn', 'nnnnnnnnnnnnnnnnn'], 'dónde cae');
  },
  async 'temporada: después de parar 14 días propone volver de a poco, y al cumplir propone sumar una serie'({ pg }) {
    igual(await pg.evaluate(() => {
      const A = ACTIV, hoy = diaNum(new Date()); ACTIV = { ...A, dias: new Map([[hoy - 20, { n: 5, ex: new Set(), mus: {} }]]), sem: new Map() }; act('tab', 'inicio'); const ini = !document.querySelector('[data-a="tempVuelta"]'); act('tab', 'hoy');
      const ve = ini && !!document.querySelector('[data-a="tempVuelta"]'); act('tempVuelta', 'si'); const x = [ve, semTipo(), semTipo(lunesHoy() + 7), semTipo(lunesHoy() + 14), !document.querySelector('[data-a="tempVuelta"]')];
      ACTIV = { ...A, dias: new Map([[hoy - 13, { n: 5, ex: new Set(), mus: {} }]]) }; S.semanas = {}; render(); x.push(!document.querySelector('[data-a="tempVuelta"]')); ACTIV = A; return x;
    }), [true, 'vuelta1', 'vuelta2', 'normal', true, true], 'volver');
    igual(await pg.evaluate(() => {
      S.semanas = {}; S.semana = semNorm([[RUT[0].id], [], [RUT[1].id], [], [RUT[2].id], [], []]); tempGuardar({ obj: 'musculo', nivel: 'avanzado', sem: 12, inicio: claveDia(lunesHoy() - 21) });
      const A = ACTIV, plan = tempPlan(); ACTIV = { ...A, sem: new Map([...A.sem, [lunesHoy() - 7, { dias: new Set(), mus: { ...plan } }]]) }; act('planPag'); const ms = tempSubir(), boton = !!document.querySelector('[data-a="tempSuma"]'), n = tempRuts().reduce((a, r) => a + r.slots.reduce((x, d) => x + d.sets, 0), 0);
      act('tempSuma'); const mas = tempRuts().reduce((a, r) => a + r.slots.reduce((x, d) => x + d.sets, 0), 0) - n; ACTIV = A; return [ms.length > 0 && ms.length <= 3, boton, mas === ms.length, tempSubir().length];
    }), [true, true, true, 0], 'subir una serie, una vez por semana');
  },
  async 'temporada: tras una pausa, empezar desde Inicio pregunta en la rutina y ajusta las series de hoy'({ pg }) {
    igual(await pg.evaluate(async () => {
      ACTIV = { ...ACTIV, dias: new Map([[diaNum(new Date()) - 20, { n: 5, ex: new Set(), mus: {} }]]), sem: new Map() }; act('tab', 'inicio'); act('empGo', String(RUT.findIndex(r => r.name === 'Pierna'))); while (S.home) await new Promise(r => setTimeout(r, 50)); render();
      const antes = DAY.map((d, si) => nS(si)), b = document.querySelector('[data-a="tempVuelta"][data-v="si"]'), ve = !!b; b?.click(); return [ve, DAY.every((d, si) => nS(si) === Math.ceil(antes[si] / 2)), !document.querySelector('[data-a="tempVuelta"]')];
    }), [true, true, true], 'en la rutina');
  },
  // Francois 2026-12-31: todo el plan en su página, visual y con poco texto; en Entrenamiento queda un bloque que la abre
  async 'plan: su página muestra cada entrenamiento con su nombre y sus músculos, y siempre se vuelve a donde se estaba'({ pg }) {
    const v = () => pg.evaluate(() => [S.tab, S.pag ?? null]);
    await pg.evaluate(async () => { act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'n:4'); act('tempCrear'); await cola; act('tab', 'hoy'); });
    igual(await pg.evaluate(() => [document.querySelectorAll('.plan-bl').length, document.querySelectorAll('.plan-bl .btn, .plan-e, .temp-pag').length]), [1, 0], 'en Entrenamiento, un solo bloque'); await pg.locator('.plan-bl .plan-ini').tap(); igual(await v(), ['hoy', 'plan'], 'abre la página');
    igual(await pg.evaluate(() => { const rs = planRuts(), es = [...document.querySelectorAll('.plan-e')]; return [es.map(e => e.querySelector('.plan-e-n b').textContent).join() === rs.map(r => sinPlan(r.name)).join(), es.length, es.every(e => e.querySelectorAll('.plan-e-m > span').length > 0 && e.querySelector('.plan-e-c canvas, .plan-e-c svg, .plan-e-c img')), document.querySelectorAll('.plan-ex').length]; }), [true, 4, true, 0], 'una vez cada rutina, con músculos y sin la lista de ejercicios');
    // Francois 2026-12-31: lo de cada semana está en el calendario de Entrenamiento; aquí, las rutinas del plan, siempre completas
    igual(await pg.evaluate(() => { const txt = () => [...document.querySelectorAll('.plan-e')].map(e => e.textContent).join('|'), a = txt(); S.semanas = { [claveDia(lunesHoy())]: 'suave' }; render(); const x = [document.querySelectorAll('.pl-cab, .hs-card').length, /lunes|martes|hecho/i.test(a), txt() === a]; S.semanas = {}; const r = planRuts()[0], n = document.querySelectorAll('.plan-e').length; semPoner(r.id, semDiasDe(r.id)[0] === 6 ? 5 : 6); render(); x.push(document.querySelectorAll('.plan-e').length === n, /2veces por semana/.test(document.querySelector('.plan-e').textContent)); semQuitar(r.id, semDiasDe(r.id).at(-1)); render(); return x; }), [0, false, true, true, true], 'sin semanas ni días, y una rutina que se repite sale una vez');
    await pg.locator('.plan-e-b').nth(1).tap(); igual(await pg.evaluate(() => { const r = planRuts()[1]; return [document.querySelectorAll('.plan-ex > li').length === r.slots.length, document.querySelectorAll('.plan-ex').length]; }), [true, 1], 'al tocarlo salen sus ejercicios');
    // editar y volver cae en el plan; el botón atrás del celular, en Entrenamiento
    await pg.locator('.plan-e [data-a="rutEdit"]').tap(); await hasta(() => pg.evaluate(() => S.edSheet), 'abrir Editar'); await pg.evaluate(() => act('edClose')); igual(await v(), ['hoy', 'plan'], 'al terminar de editar');
    await espera(200); await pg.goBack(); await espera(300); igual(await v(), ['hoy', null], 'atrás vuelve a Entrenamiento');
    await pg.evaluate(() => act('tab', 'inicio')); await pg.locator('.plan-ini').tap(); igual(await v(), ['hoy', 'plan'], 'desde Inicio'); await pg.evaluate(() => act('pagCerrar')); igual((await v())[0], 'inicio', 'y vuelve a Inicio');
    // de 1 a 7 días, largos y cortos, en los dos anchos: nada se sale de la pantalla
    for (const width of [320, 390]) { await pg.setViewportSize({ width, height: 800 });
      igual(await pg.evaluate(async () => { const mal = []; for (const n of [1, 2, 3, 5, 6, 7]) for (const min of [20, 0]) { act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', `n:${n}`); act('tempPon', `min:${min}`); act('tempCrear'); const r = RUT.find(r => r.id === tempRuts()[0]?.id); if (r) r.name = 'Empuje pesado de pecho y hombro con banda elástica'; act('planPag'); const p = pagEl(), f = [...document.querySelectorAll('.plan-pan, .plan-e')].filter(e => e.scrollWidth > e.clientWidth + 1).length; if (p.scrollWidth > innerWidth || f || !document.querySelector('.plan-e')) mal.push([n, min, f]); act('tempTerminar', 'si'); } await cola; return mal; }), [], `sin cortes en ${width}`); }
  },
  // Francois 2026-12-31: un día entrenó torso en otro lugar; eso queda en el plan y la próxima vez vuelve igual. Vale para cualquier lugar
  async 'plan: una rutina hecha en otro lugar queda guardada, vuelve igual, se empieza desde el plan y se puede quitar'({ pg, s }) {
    await semanaVacia(pg);
    await pg.evaluate(async () => { act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'n:4'); act('tempCrear'); await cola; });
    for (const lugar of ['parque', 'casa']) {
      const r = await pg.evaluate(async lugar => {
        const base = tempRuts()[0], id = base.id, foto = JSON.stringify(base.slots), k = RUT.indexOf(base); act('rutGo', String(k)); lugarPoner(lugar); render();
        // cambia uno a mano por otro que también se puede ahí
        const si = DAY.findIndex((d, i) => S.hoyEx[i] && !slotCardio(d)), usados = new Set(DAY.map((_, i) => exIdOf(i))), otro = Object.keys(EX).find(x => lugarOk(lugar, EX[x]) && EX[x].p[0] === exOf(si).p[0] && !usados.has(x) && !enSeg(x) && !EX[x].cardio);
        if (otro) S.hoyEx[si] = otro; const hizo = DAY.map((_, i) => S.sinLugar.includes(i) ? null : exIdOf(i)), j = DAY.findIndex((_, i) => !S.sinLugar.includes(i) && !slotCardio(DAY[i])); S.si = j; S.draft = makeDraft(j); Object.assign(S.draft, { w: S.draft.w ?? 20, rir: 2 }); marcarSerie(j); act('finish'); await cola; await recargarRegistro(); act('pagCerrar');
        const igualRut = JSON.stringify(RUT[k].slots) === foto; act('planPag'); act('planVe', id); const chip = [...document.querySelectorAll('.plan-ver .fil-chip')].map(b => b.textContent); act('planVer', `lug:${lugar}`);
        const pinta = document.querySelectorAll('.plan-ex > li').length === hizo.length, series = planSeries(RUT[k].slots); act('verEmpieza', `${id}:${lugar}:`);
        const vuelve = JSON.stringify(DAY.map((_, i) => S.sinLugar.includes(i) ? null : exIdOf(i))) === JSON.stringify(hizo), donde = [S.home, S.lugar], a = await DB.ajustes.leer(); borrarSesion(); await cola; render();
        return [igualRut, chip.includes(lugarDe(lugar).n), pinta, series > 0, vuelve, ...donde, !!a.versiones[id].lug[lugar]];
      }, lugar);
      igual(r, [true, true, true, true, true, false, lugar, true], `en ${lugar}`);
    }
    igual(await pg.evaluate(async () => {
      const id = tempRuts()[0].id; act('planPag'); act('planVe', id); act('planVer', 'lug:casa'); act('verQuitar', id); const x = [verLugares(RUT.find(r => r.id === id)).join()]; document.querySelector('#avisoBreve button').click(); x.push(verLugares(RUT.find(r => r.id === id)).sort().join());
      // una rutina que ya tenía, como sustituta: cuenta como la del plan
      act('lugAbrir', `ver:${id}`); act('verMias'); const b = document.querySelector('.sheet [data-a="verRut"]'), otra = b.dataset.v.split(':')[1]; b.click(); x.push(verVista(RUT.find(r => r.id === id))?.x.id === otra, verBase(otra) === id, !!document.querySelector('.plan-ex > li'));
      await cola; return x;
    }), ['parque', 'casa,parque', true, true, true], 'quitar, deshacer y sumar una propia');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO), 'leer'); igual(await pg.evaluate(() => verLugares(tempRuts()[0]).sort().join()), 'casa,parque', 'sigue al volver a abrir');
  },
  // Francois 2026-12-31: «cómo se va a organizar durante estos 3 meses… cuándo me toca la descarga en cada mes… si la quiero modificar»
  async 'plan: el calendario muestra cada mes con sus descargas, y desde ahí se cambia una semana'({ pg }) {
    for (const width of [320, 390]) { await pg.setViewportSize({ width, height: 800 });
      igual(await pg.evaluate(async () => {
        const mal = []; for (const [sem, desc, atras] of [[4, 4, 0], [12, 4, 0], [12, 6, 35], [12, 0, 0], [24, 8, 70], [52, 4, 100]]) {
          act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'nivel:intermedio'); act('tempPon', `sem:${sem}`); act('tempPon', `desc:${desc}`); act('tempCrear'); S.semanas = {}; tempGuardar({ ...S.temporada, inicio: claveDia(lunesHoy() - 7 * Math.floor(atras / 7)) }); act('planPag');
          const xs = tempSemanas(), vistas = new Map(); act('planMes', '0');
          for (let i = 0; i < 20; i++) { document.querySelectorAll('.pc-w:not(:disabled)').forEach(b => vistas.set(+b.dataset.v, b.classList.contains('otra'))); if (document.querySelector('.plan-cal').scrollWidth > document.querySelector('.plan-cal').clientWidth + 1) mal.push(['ancho', sem]); const s = document.querySelectorAll('.pc-n .pl-ir')[1]; if (s.disabled) break; s.click(); }
          if (vistas.size !== xs.length || xs.some(x => vistas.get(x.l) !== (x.tipo !== 'normal'))) mal.push([sem, desc, vistas.size]); act('tempTerminar', 'si');
        } await cola; return mal;
      }), [], `todas las semanas del plan salen, con su descarga, en ${width}`); }
    igual(await pg.evaluate(async () => {
      act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'nivel:intermedio'); act('tempPon', 'desc:4'); act('tempCrear'); await cola; act('planPag'); const l = tempDescargas(S.temporada)[0].l; act('planMes', String(planMesDe(l))); act('planCal', String(l));
      const x = [/Descarga/.test(document.querySelector('.pc-det').textContent), document.querySelectorAll('.pc-det li').length > 0]; document.querySelector('.pc-det [data-a="tempTipo"]').click(); x.push(semTipo(l), semTipo(l + 7), S.pag); document.querySelector('#avisoBreve button').click(); x.push(semTipo(l)); return x;
    }), [true, true, 'normal', 'suave', 'plan', 'suave'], 'dejar una descarga para después, y deshacer');
  },
  // Francois 2026-12-31: «tengo 20 rutinas, se va a llenar todo el screen»
  async 'todas: con 20 rutinas y carpetas se ven en su ventana, y Entrenamiento no crece'({ pg }) {
    const alto = () => pg.evaluate(() => pagEl().scrollHeight); await pg.evaluate(() => act('tab', 'hoy')); await espera(200); const antes = await alto();
    await pg.evaluate(() => { for (let i = 0; i < 20; i++) RUT.push({ ...RUT[0], id: `r${i}`, name: `Rutina número ${i} con un nombre bastante largo` }); S.carpetas = { a: { n: 'En casa', o: 0 }, b: { n: 'Gimnasio', o: 1 } }; S.rutCarpeta = Object.fromEntries(RUT.slice(-15).map((r, i) => [r.id, i % 2 ? 'a' : 'b'])); render(); });
    await espera(200); igual(await alto(), antes, 'la pantalla mide lo mismo'); await pg.locator('.sem-todas').tap();
    igual(await pg.evaluate(() => { const h = document.querySelector('.todas-sheet'), cs = [...h.querySelectorAll('.car')]; return [cs.map(c => c.dataset.car).join(), h.querySelectorAll('.rut-item').length, h.scrollWidth <= h.clientWidth + 1]; }), ['a,b,', await pg.evaluate(() => RUT.filter(r => !interna(r) && !carDeRut(r.id)).length), true], 'carpetas cerradas arriba y las sueltas debajo');
    const y = await pg.evaluate(() => { const h = document.querySelector('.todas-sheet'); h.scrollTop = 200; return h.scrollTop; }); await espera(150); await pg.evaluate(() => act('rutVer', String(RUT.findIndex(r => r.id === 'r3')))); igual([y > 50, await pg.evaluate(() => document.querySelector('.todas-sheet').scrollTop)], [true, y], 'al abrir una no salta');
    await pg.goBack(); await espera(300); igual(await pg.evaluate(() => [S.tab, S.todasVer, !!document.querySelector('.todas-sheet')]), ['hoy', false, false], 'el botón atrás la cierra');
  },
  async 'inicio: un solo bloque resume el plan y lleva a su página; sin plan invita a crearlo'({ pg }) {
    igual(await pg.evaluate(() => { act('tab', 'inicio'); const c = document.querySelector('.plan-crear'); return [!!document.querySelector('.hoy-c:not(.plan-crear)'), c.querySelectorAll('.btn').length, c.querySelectorAll('.btn.primary').length, !!c.querySelector('.fte a')]; }), [true, 1, 0, true], 'con rutinas y sin plan');
    igual(await pg.evaluate(() => {
      const l = lunesHoy(); S.semanas = {}; S.semana = semNorm([[RUT[0].id], [], [RUT[1].id], [], [RUT[2].id], [], []]); ACTIV = { ...ACTIV, dias: new Map([[l, ACTIV.dias.values().next().value]]) };
      tempGuardar({ obj: 'musculo', nivel: 'avanzado', sem: 12, inicio: claveDia(l - 14) }); render(); const c = () => document.querySelector('.plan-ini').textContent, x = [c().includes(`Tu plan: ganar músculoSemana 3 de 12 · ${rangoSem(l)}`), !/días/.test(c()), c().includes(rangoSem(l + 35)), c().includes(fechaCorta(l + 69)), document.querySelectorAll('.plan-crear').length];
      S.semanas = { [claveDia(l)]: 'suave' }; render(); x.push(/la mitad de las series/.test(c())); S.semanas = {}; return x;
    }), [true, true, true, true, 0, true], 'con plan');
    for (const width of [320, 393]) { await pg.setViewportSize({ width, height: 800 }); igual(await pg.evaluate(() => { render(); return [pagEl().scrollWidth <= innerWidth, [...document.querySelectorAll('.plan-d > span')].every(e => e.scrollWidth <= e.clientWidth + 1)]; }), [true, true], `sin cortes en ${width}`); }
    await pg.locator('.plan-ini').tap(); igual(await pg.evaluate(() => [S.tab, S.pag, !!document.querySelector('.plan-pan')]), ['hoy', 'plan', true], 'lleva al plan');
    igual(await pg.evaluate(() => { tempGuardar({ ...S.temporada, inicio: claveDia(lunesHoy() - 84) }); act('tab', 'inicio'); return document.querySelector('.plan-crear h2').textContent; }), 'Terminaste tu plan', 'terminado');
  },
  async 'temporada: cada rutina en su lugar, todas a otro de un toque, y de vuelta tal como estaban'({ pg }) {
    const crea = n => pg.evaluate(async n => {
      act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'nivel:intermedio'); act('lugAbrir', 'base'); act('lugIr', 'parque'); act('lugCerrar'); S.tempF.n = n; render();
      const uno = document.querySelectorAll('.temp-dia .lug-b').length; act('tempPon', 'lugar:casa'); const dos = [document.querySelectorAll('.temp-dia .lug-b').length, new Set(tempSemanaDe(S.tempF).map(x => x.lug)).size]; act('tempPon', 'lugar:casa'); return [uno, ...dos];
    }, n);
    igual(await crea(3), [0, 3, 2], 'con dos lugares, cada rutina dice el suyo y se usan los dos'); igual(await crea(4), [0, 4, 2], 'con 4');
    igual(await pg.evaluate(async () => {
      for (const n of ['Pierna A', 'Pierna B']) { act('lugAbrir', `nva:${n}`); act('lugIr', 'casa'); act('lugCerrar'); }
      act('tempCrear'); await cola; const mias = () => S.temporada.rut.map(id => RUT.find(r => r.id === id)), pie = () => mias().filter(r => /^Pierna/.test(r.name)), foto = () => JSON.stringify([mias().map(r => r.slots), mias().map(rutLugarDe)]);
      const x = [pie().length === 2 && pie().every(r => rutLugarDe(r) === 'casa' && r.slots.every(d => lugarOk('casa', EX[d.alts[0]]))), mias().filter(r => !pie().includes(r)).every(r => rutLugarDe(r) === 'parque')];
      const d = pie()[0].slots[0]; d.sets = 4; d.reps = [12, 25]; guardarTodo(); const antes = foto(), sem = JSON.stringify(S.semana), n = HISTORIA.length, maq = r => r.slots.some(d => EX[d.alts[0]].eq === 'Máquina');
      const todas = async k => { act('tab', 'hoy'); act('planPag'); if (!S.planLug) act('planLug'); document.querySelector('.plan-lug [data-v="todas"]').click(); act('lugIr', k); await cola; }, volver = async () => { document.querySelector('[data-a="tempVolver"]').click(); await cola; };
      await todas('gym'); x.push(mias().every(r => rutLugarDe(r) === 'gym') && mias().some(maq) && maq(pie()[0]), JSON.stringify(S.semana) === sem);
      const g = mias().find(r => /^Torso/.test(r.name)).slots[0]; g.sets = 5; guardarTodo(); const gym = foto();
      await volver(); x.push(foto() === antes, HISTORIA.length === n); await todas('gym'); x.push(foto() === gym);
      document.querySelector('#avisoBreve button').click(); await cola; x.push(foto() === antes);
      // al revés y de a una: una rutina del parque a la casa y de vuelta, sin tocar las demás
      const t0 = mias().find(r => /^Torso/.test(r.name)), otras = () => JSON.stringify(mias().filter(r => r !== t0).map(r => r.slots)), o = otras(); act('lugAbrir', `rut:${t0.id}`); act('lugIr', 'casa'); x.push(rutLugarDe(t0) === 'casa' && otras() === o); act('lugIr', 'parque'); act('lugCerrar'); await cola; x.push(foto() === antes);
      act('lugAbrir', 'base'); act('lugIr', 'gym'); act('lugCerrar'); act('planPag'); const a = await DB.ajustes.leer(); x.push(!!document.querySelector('[data-a="tempRehacer"]'), !!a.temporada.guar); return x;
    }), Array(12).fill(true), 'ida y vuelta');
  },
  async 'lugar: la persona agrega el suyo con su equipo, lo usa en el plan y no lo puede quitar mientras lo usa'({ pg }) {
    await pg.evaluate(() => { act('tempAbrir'); act('tempPon', 'modo:app'); act('lugOtro'); }); igual(await pg.evaluate(() => /hotel|trabajo/i.test(document.querySelector('.temp-pag').innerHTML)), false, 'sin ejemplos ajenos'); await pg.fill('#lugNom', 'Hotel <b>'); await pg.locator('[data-a="lugCrear"]').tap();
    igual(await pg.evaluate(async () => {
      const k = Object.keys(S.lugares).find(k => S.lugares[k].n), x = [lugarDe(k).n]; act('lugEq', `${k}:mancuernas`); x.push(S.lugares[k].n, S.lugares[k].eq.join()); act('lugAbrir', 'base'); act('lugIr', k); act('lugCerrar'); act('tempCrear'); await cola;
      const rs = tempRuts(); x.push(rs.every(r => rutLugarDe(r) === k && r.slots.every(d => lugarOk(k, EX[d.alts[0]]))), rs.some(r => r.slots.some(d => EX[d.alts[0]].eq === 'Mancuernas')));
      act('lugQuitar', k); x.push(!!S.lugares[k]); act('tab', 'hoy'); act('planLug'); act('lugAbrir', 'todas'); act('lugIr', 'casa'); act('lugQuitar', k); await cola; const a = await DB.ajustes.leer(); x.push(!a.lugares[k]); act('tempVolver'); x.push(tempRuts().length); return x;
    }), ['Hotel b', 'Hotel b', 'casa,mancuernas', true, true, true, true, 3], 'lugar propio');
  },
  async 'lugar: con rutinas propias en el plan, cambiar de lugar no toca lo guardado'({ pg }) {
    igual(await pg.evaluate(async () => {
      const l = lunesHoy(); S.semana = semNorm([[RUT[0].id], [], [RUT[1].id], [], [], [], []]); tempGuardar({ obj: 'musculo', nivel: 'avanzado', sem: 12, inicio: claveDia(l), modo: 'yo' }); render();
      const foto = () => JSON.stringify(RUT.slice(0, 2).map(r => r.slots)), f = foto(); act('tab', 'hoy'); act('planLug'); act('lugAbrir', 'todas'); act('lugIr', 'casa'); await cola; const x = [planRuts().every(r => rutLugarDe(r) === 'casa'), foto() === f];
      act('tempVolver'); await cola; x.push(planRuts().every(r => rutLugarDe(r) === 'gym'), foto() === f, lugarBase()); return x;
    }), [true, true, true, true, 'gym'], 'propias');
  },
  // Lo que pidió Franco el 2026-12-29 al ver la planificación
  async 'temporada: el formulario muestra las descargas con fecha, el tiempo que sea y lleva a Planificación en Entrenamiento'({ pg }) {
    const f = await pg.evaluate(() => {
      act('tab', 'hoy'); const tarjeta = document.querySelector('main [data-a="tempAbrir"]').textContent; act('tempAbrir'); act('tempPon', 'modo:app'); S.tempF.n = 4;
      const fechas = () => document.querySelectorAll('.desc-fs > span').length, x = [/Crear mi plan/.test(tarjeta), document.querySelector('h1').textContent, S.tempF.min, fechas()];
      act('tempPon', 'nivel:intermedio'); act('tempPon', 'sem:52'); x.push(fechas()); act('tempPon', 'desc:4'); x.push(fechas(), (act('tempRutaVer'), document.querySelectorAll('.temp-res .ruta .otra').length), /Bloque|Normal/.test(document.querySelector('.temp-res .ruta').textContent)); act('tempRutaVer'); return x;
    });
    igual(f, [true, 'Planificación de entrenamiento', 60, 0, 6, 12, 12, false], 'nombre, sin máximo, y descargas a la vista');
    // escribir un número cualquiera y tocar el botón sin salir antes de la casilla
    igual(await pg.locator('[data-tmin]').count(), 0, 'la casilla sale solo con «Otro»'); await pg.locator('[data-a="tiempoOtro"]').tap();
    await pg.fill('[data-tmin]', '40'); await pg.press('[data-tmin]', 'Tab'); await hasta(() => pg.evaluate(() => S.tempF.min === 40), 'el máximo escrito');
    igual(await pg.evaluate(() => { const c = tempArmar(S.tempF).rutinas.map(minsArmado), l = tempArmar({ ...S.tempF, min: 0 }).rutinas.map(minsArmado); act('tempPon', 'min:20'); const poco = !!document.querySelector('.temp-q .ad-falta'); act('tempPon', 'min:60'); return [c.every(n => n <= 41), Math.max(...l) > 41, poco]; }), [true, true, true], 'cabe en el máximo, sin máximo dura lo que necesita y avisa si es poco');
    await pg.locator('.fil-chip', { hasText: '45' }).tap(); igual(await pg.evaluate(() => [S.tempF.min, !!document.querySelector('[data-tmin]')]), [45, false], 'un tiempo de la lista esconde la casilla'); await pg.locator('[data-a="tiempoOtro"]').tap();
    // si vuelve a escribir al tiro, el dibujo que quedó pendiente no borra el número nuevo
    await pg.evaluate(() => { const c = document.querySelector('[data-tmin]'); c.value = '35'; c.dispatchEvent(new Event('change', { bubbles: true })); c.focus(); c.value = '4'; c.dispatchEvent(new Event('input', { bubbles: true })); }); await pg.waitForTimeout(400); igual(await pg.locator('[data-tmin]').inputValue(), '4', 'lo que se está escribiendo no se borra');
    await pg.fill('[data-tmin]', '40'); await pg.click('[data-a="tempCrear"]'); // el toque al botón no se pierde por salir de la casilla
    igual(await pg.evaluate(() => [S.tab, S.pag ?? null, S.temporada.min, S.temporada.desc, /^\d+ .*al \d+ \w+Esta semana · Semana 1 de 52/.test(document.querySelector('.pl-cab').textContent), document.querySelectorAll('.sem-dia:not(.vacio)').length > 1, (act('planPag'), !!document.querySelector('.plan-cal .pc-w'))]), ['hoy', null, 40, 4, true, true, true], 'queda en Entrenamiento con su calendario');
    igual(await pg.evaluate(() => {
      const antes = rutMins(tempRuts()[0].slots), camino = document.querySelector('.pc-w.sel').getAttribute('aria-label') + document.querySelector('.pc-det').textContent, txt = () => document.querySelector('.pl-cab').textContent; act('pagCerrar');
      act('planSem', String(lunesHoy() + 21)); const x = [/^Semana 1, .*completa.*Esta semana · Semana 1 de 52/.test(camino), /Descarga · Semana 4/.test(txt()), /Hacerla completa/.test(document.querySelector('[data-a="tempTipo"]').textContent), +document.querySelector('.rut-meta').textContent.match(/~(\d+)/)[1] < antes, !!document.querySelector('.rut-list [data-a="rutEdit"]')];
      act('rutVer', String(RUT.findIndex(r => r.id === semIds(semSel())[0]))); x.push(!document.querySelector('.rut-start')); act('planSem', String(lunesHoy() + 28)); x.push(/Semana 5/.test(txt()));
      act('planSem', String(lunesHoy() + 21)); document.querySelector('[data-a="tempTipo"]').click(); x.push(semTipo(lunesHoy() + 21), semTipo(lunesHoy() + 28), semTipo()); act('planSem', String(lunesHoy())); x.push(/Esta semana/.test(txt()), S.planSem); return x;
    }), [true, true, true, true, true, true, true, 'normal', 'suave', 'normal', true, null], 'otras semanas en la misma pizarra, y cambiar una de más adelante');
  },
  async 'temporada: quien parte de cero ve el plan, lo crea a mitad de semana y empieza hoy, sin faltas'({ pg }) {
    const hoy = await pg.evaluate(() => hoyDia()), f = new Date(); f.setDate(f.getDate() + 1 - hoy); f.setHours(12, 0, 0, 0); // un martes
    await pg.clock.setFixedTime(f); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO && HIST.length > 10), 'leer');
    igual(await pg.evaluate(async () => {
      for (const x of [...HISTORIA]) await DB.series.borrar(x.id); await recargarRegistro(); RUT.splice(0, RUT.length); S.semana = [[], [], [], [], [], [], []]; rehacerPend(); S.yo = { aviso: 'chico' }; act('tab', 'inicio');
      const ini = document.querySelectorAll('.temp-aviso, .temp-mini, .sem-lin').length + document.querySelectorAll('.plan-crear.hoy-c [data-a="tempAbrir"].primary').length; act('tab', 'hoy'); return [ini, !!document.querySelector('main [data-a="tempAbrir"]'), !!document.querySelector('.sem-lin')];
    }), [1, true, false], 'el plan se ofrece en Entrenamiento y, en Inicio, solo en su bloque');
    await pg.locator('main [data-a="tempAbrir"]').tap(); igual(await pg.evaluate(() => [S.tab, S.pag, document.querySelectorAll('main .btn.primary').length]), ['hoy', 'temporada', 1], 'directo a crearlo');
    await pg.locator('[data-a="tempCrear"]').tap();
    igual(await pg.evaluate(() => { const r = [semDe(0).length, semDe(1).length > 0, RUT.filter(r => r.adap).every(r => rutMins(r.slots) <= 62), RUT.some(r => r.auto && !r.adap)]; act('tab', 'inicio'); return [...r, !!document.querySelector('.hoy-c [data-a="empGo"].primary')]; }), [0, true, true, false, true], 'el lunes no es falta, hoy hay algo que hacer y cabe en una hora');
  },
  async 'temporada: el botón atrás del celular vuelve del formulario al plan, y terminar pregunta y se puede cancelar'({ pg }) {
    await pg.evaluate(() => { act('tempAbrir'); }); await espera(200); await pg.goBack(); await espera(300);
    igual(await pg.evaluate(() => [S.tab, S.pag ?? null]), ['hoy', null], 'vuelve a Entrenamiento');
    igual(await pg.evaluate(() => { act('tempAbrir'); act('tempCrear'); act('planPag'); act('tempTerminar'); const a = !!document.querySelector('[data-a="tempTerminar"][data-v="no"]'); act('tempTerminar', 'no'); return [a, !!S.temporada, document.querySelectorAll('[data-a="tempTerminar"]').length]; }), [true, true, 1], 'seguir con el plan');
  },
  async 'al bajar en una ventana, la ✕ no queda encima de un botón'({ pg }) {
    await pg.evaluate(() => { act('empLibre'); DAY.length = 0; DAY.push(nuevoSlot('sentadilla')); S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); act('cambia', '0'); }); await espera(500);
    await pg.locator('.cambia-sheet [data-a="cambiaVe"]').first().tap(); await espera(500);
    await pg.evaluate(() => { document.querySelector('.cambia-sheet').scrollTop = 150; }); await espera(200);
    igual(await pg.evaluate(() => { const h = document.querySelector('.cambia-sheet'); return [h.hasAttribute('data-bajada'), getComputedStyle(h.querySelector('.cerrar-x'), '::before').height !== 'auto']; }), [true, true], 'la franja');
  },
  async 'temporada: con mis rutinas y un máximo, acorta copias y deja las originales; se puede volver'({ pg }) {
    igual(await pg.evaluate(async () => {
      S.semana = semNorm([[RUT[0].id], [], [RUT[1].id], [], [RUT[2].id], [], []]); const antes = JSON.stringify(RUT.filter(r => !interna(r)).map(r => [r.id, r.slots])), sem = JSON.stringify(S.semana), max = Math.max(...tempRuts().map(r => rutMins(r.slots))) - 12;
      act('tempAbrir'); act('tempPon', 'modo:yo'); act('tempPon', `min:${max}`); const dice = /Acortamos/.test(document.querySelector('.temp-pag').textContent); act('tempCrear');
      const x = [dice, tempRuts().length, tempRuts().every(r => rutMins(r.slots) <= max && r.slots.length > 0), JSON.stringify(RUT.filter(r => !interna(r) && !r.name.endsWith(' min')).map(r => [r.id, r.slots])) === antes];
      const meta = JSON.stringify(META); act('tempTerminar'); act('tempTerminar', 'antes'); await cola; x.push(JSON.stringify(S.semana) === sem, JSON.stringify(META) === meta); return x;
    }), [true, 3, true, true, true, true], 'copias más cortas');
  },
  async 'temporada: cambiar cada cuánto va la descarga no toca lo que ya pasó'({ pg }) {
    igual(await pg.evaluate(() => { tempGuardar({ obj: 'musculo', nivel: 'intermedio', sem: 24, desc: 8, inicio: claveDia(lunesHoy() - 63) }); const t = () => tempSemanas().map(x => x.tipo[0]).join(''), a = t(); act('tempDesc', '4'); return [a, t()]; }),
      ['nnnnnnnsnnnnnnnsnnnnnnnn', 'nnnnnnnsnnnsnnnsnnnsnnnn'], 'solo de aquí en adelante');
  },
  async 'temporada: durante la sesión, el aviso de la semana abre la pregunta y ajusta las series de hoy'({ pg }) {
    igual(await pg.evaluate(async () => {
      act('tempTipo', 'minima'); act('empGo', String(RUT.findIndex(r => r.name === 'Pierna'))); while (S.home) await new Promise(r => setTimeout(r, 50));
      const uno = DAY.map((d, si) => nS(si)).join(''); const abre = /poco tiempo/.test(document.querySelector('.ses-lugar').textContent); act('tempTipo', 'normal'); return [uno, abre, DAY.every((d, si) => nS(si) >= d.sets)];
    }), ['111111', true, true], 'desde la sesión');
  },
  // ---------- Los errores que vio Francois entrenando (2026-12-30): propiedades del plan, no un caso ----------
  async 'plan: nunca dos entrenamientos el mismo día, cabe en el tiempo, en un solo lugar y sin consejos contra lo que armó la app'({ pg }) {
    for (const dia of [0, 2, 5]) { // creado un lunes, a mitad de semana y casi al final
      const f = await pg.evaluate(d => +lunesDe(new Date()) + d * 864e5 + 10 * 36e5, dia); await pg.clock.setFixedTime(f);
      igual(await pg.evaluate(() => {
        const guarda = JSON.stringify([RUT, S.semana, S.lugares || {}, S.rutLugar || {}]), mal = [];
        for (const min of [0, 45, 90]) for (const n of [2, 3, 4, 5, 6]) for (const lugs of [['gym'], ['parque', 'casa']]) for (const modo of ['app', 'mix']) {
          const [r, sm, l, rl] = JSON.parse(guarda); RUT.splice(0, RUT.length, ...r); Object.assign(S, { semana: sm, lugares: l, rutLugar: rl, lugarBase: 'gym', temporada: null, adapta: null, tempF: null, semanas: {} });
          act('tempAbrir'); Object.assign(S.tempF, { modo, min, n, obj: 'musculo', nivel: 'intermedio', lugs: [...lugs], mias: modo === 'app' ? [] : [RUT.find(x => !interna(x)).id] });
          const id = [modo, min, n, lugs].join(' '), xs = tempSemanaDe(S.tempF);
          if (xs.length !== n || new Set(xs.map(x => x.d)).size !== n) mal.push(`${id}: ${xs.length} sesiones`);
          if (xs.some(x => x.app && x.slots.some(d => !lugarOk(x.lug, EX[d.alts[0]])))) mal.push(`${id}: un ejercicio que ahí no se puede`);
          act('tempCrear'); const mira = (d, de) => { const ids = de(d); if (ids.length > 1) mal.push(`${id}: ${ids.length} el ${SEM_L[d]}`); if (min && modo === 'app' && ids.some(i => rutMins(RUT.find(r => r.id === i).slots) > min + 5)) mal.push(`${id}: dura más de ${min}`); };
          for (let d = 0; d < 7; d++) { mira(d, semDe); mira(d, semIds); }
          const cs = consejosDelPlan(); if (modo === 'app' && cs.some(c => c.k !== 'falta' || min !== 45 || n > 2)) mal.push(`${id}: se critica sola (${cs.map(c => c.t)})`);
        }
        return mal.slice(0, 5);
      }), [], `creado el día ${dia}`);
    }
  },
  async 'ningún texto se corta ni queda encima de otro en el plan, la semana, el resumen y los entrenamientos anteriores'({ pg }) {
    const mal = [], mira = async que => { for (const width of [320, 390]) { await pg.setViewportSize({ width, height: 800 }); await pg.evaluate(() => render()); await espera(60); mal.push(...malos(await pg.evaluate(medir)).map(x => `${que} ${width}: ${x}`)); } };
    const paso = async (que, f) => { await pg.evaluate(f); await mira(que); };
    await paso('nombres largos', () => { RUT[0].name = 'Pecho · Hombro anterior · Tríceps largo'; RUT[1].name = 'Entrenamientoextralargosinespacios'; const [a, b, c] = RUT.map(r => r.id); S.semana = [[a, b], [b], [a, b, c], [a], [], [], [c]]; act('tab', 'hoy'); });
    await paso('crear el plan', () => { act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'n:5'); act('tempPon', 'lugar:casa'); act('tempPon', 'lugar:parque'); });
    await paso('la semana del plan', () => act('tempCrear')); await paso('semanas y descargas', () => act('planAbrir', 'cal')); await paso('series por músculo', () => act('planAbrir', 'mus'));
    await paso('adaptar', () => { act('adAbrir'); }); await paso('semana adaptada', () => { act('adPoner'); });
    await paso('resumen', () => { S.logs = DAY.map((d, si) => ({ si, ex: exIdOf(si), w: 1000, r: 12, rir: 2 })); S.startAt = Date.now() - 75 * 60e3; act('finish'); });
    igual(mal, [], 'textos');
  },
  async 'reparto: las piernas descansan un día entre medio y lo que ya hiciste cuenta'({ pg }) {
    igual(await pg.evaluate(() => {
      const P = { mus: { cuad: 6, isq: 4 } }, T = { mus: { pecho: 6, espalda: 6 } }, o = (rs, dias, x = {}) => Reparto.ordenar(rs, dias, x), junto = v => [0, 2].some(i => [0, 2].some(j => i !== j && Math.abs(v[i] - v[j]) === 1));
      const a = o([P, T, P, T], [0, 1, 3, 4]), b = o([T, P], [3, 4, 5], { previas: { 2: { cuad: 8 } }, hoy: 2 });
      return [new Set(a).size, junto(a), b[1] >= 4, o([T, P, T], [5]).filter(x => x != null).length];
    }), [4, false, true, 1], 'reparto');
  },
  async 'plan: el formulario no pide qué días, solo cuántos, y cada lugar muestra su equipo'({ pg }) {
    igual(await pg.evaluate(() => {
      act('tempAbrir'); act('tempPon', 'modo:app'); const t = () => document.querySelector('.temp-pag, .pagina'), x = [document.querySelectorAll('.cuantos .fil-chip').length, /¿Qué días/.test(t().textContent)];
      act('tempPon', 'n:5'); act('tempPon', 'lugar:parque'); act('tempPon', 'lugar:casa'); act('lugEq', 'casa:mancuernas');
      const casa = [...document.querySelectorAll('.lug-f.on')].find(e => e.querySelector('b').textContent === 'Casa'); return [...x, S.tempF.n, S.tempF.lugs.includes('casa') && S.tempF.lugs.includes('parque'), casa.querySelector('[data-v="casa:mancuernas"]').getAttribute('aria-pressed'), lugarEq('parque').eq.includes('mancuernas')];
    }), [5, false, 5, true, 'true', false], 'simple');
  },
  async 'el resumen compara con la vez anterior, celebra solo lo que pasó y las tarjetas de antes traen muñeco y duración'({ pg }) {
    await semanaVacia(pg);
    const k = await pg.evaluate(() => [...HIST].reverse().find(h => h.k >= 0).k);
    const fin = async (mas, series) => { await pg.evaluate(([k, mas, series]) => { act('empGo', String(k)); }, [k]); await hasta(() => pg.evaluate(() => !S.home), 'entrar');
      await pg.evaluate(([mas, series]) => { S.startAt = Date.now() - 40 * 60e3; DAY.forEach((d, j) => { for (let i = 0; i < Math.min(series, nS(j)); i++) { const L = EX[exIdOf(j)].last; S.si = j; S.draft = makeDraft(j); Object.assign(S.draft, { w: Math.max(0, (L?.w || 10) + mas), r: L?.r[0] || 10, rir: 2 }); marcarSerie(j); } }); act('finish'); }, [mas, series]); await espera(400);
      return pg.evaluate(() => ({ t: document.querySelector('.res-cab h2').textContent, n: S.finRes.recs.length, cuerpo: document.querySelectorAll('.res-figs canvas').length, cols: document.querySelectorAll('.res-cols > span').length, comp: document.querySelector('.res-comp p')?.textContent, dias: document.querySelectorAll('.res-dias .ya').length > 0 })); };
    const a = await fin(5, 9); igual([/récord/i.test(a.t), a.n > 0, a.cuerpo, a.cols > 1, /más/.test(a.comp), a.dias], [true, true, 2, true, true, true], 'mejor que antes');
    await pg.evaluate(async () => { act('pagCerrar'); await cola; await recargarRegistro(); render(); });
    const b = await fin(-5, 1); igual([b.n, /récord|superaste|subiste/i.test(b.t), /menos/.test(b.comp)], [0, false, true], 'peor que antes: no inventa');
    await pg.evaluate(async () => { act('pagCerrar'); await cola; await recargarRegistro(); act('tab', 'hoy'); });
    igual(await pg.evaluate(() => { const c = document.querySelectorAll('.hs-bajo .hs-card'), ds = [...HIST].reverse(), t = c[1].textContent; return [c.length, c[0].querySelectorAll('canvas').length, /40 min.*Duración/.test(t), /récord/.test(t), /récord/.test(c[0].textContent)]; }), [3, 2, true, true, false], 'tarjetas');
  },
  // ---------- Adaptar la semana y rutina con lugar fijo (Franco 2026-12-29) ----------
  async 'adaptar: de 5 días a 3, el lunes: reparte todo, respeta el tiempo y el tope por músculo, y no toca las rutinas'({ pg }) {
    const r = await semanaDe5(pg, 0, 0, [0, 2, 4], 75);
    igual([r.dias, r.tiempo, r.tope, r.piso, r.igual, r.sinPend, r.hoy], ['0,2,4', true, true, true, true, true, true], 'el reparto');
    igual(r.deMas, false, 'ningún ejercicio lleva más series que las pedidas');
  },
  async 'adaptar: el viernes, último día: hace primero lo que más falta y no pasa del tiempo'({ pg }) {
    const r = await semanaDe5(pg, 4, 2, [4], 60);
    igual([r.dias, r.tiempo, r.tope, r.igual, r.sinPend, r.hoy, r.atrasados], ['4', true, true, true, true, true, true], 'el reparto');
  },
  async 'adaptar: viernes y sábado: al terminar el viernes, el sábado se rearma con lo que quedó, y se puede deshacer'({ pg }) {
    const r = await semanaDe5(pg, 4, 2, [4, 5], 60); igual([r.dias, r.tiempo, r.tope], ['4,5', true, true], 'el reparto');
    const x = await pg.evaluate(async () => {
      const ids = () => rutAdap(5).flatMap(r => r.slots.map(d => d.id)), n = () => rutAdap(5).reduce((a, r) => a + setsRut(RUT.indexOf(r)), 0), antes = n();
      act('tab', 'inicio'); const ini = !document.querySelector('.sem-lin'); act('tab', 'hoy'); const linea = ini && document.querySelector('.sem-lin').textContent.includes('Te queda hoy y sábado');
      const k = RUT.indexOf(rutAdap(4)[0]); act('empGo', String(k)); while (S.home) await new Promise(r => setTimeout(r, 50));
      const plan = DAY.reduce((a, d, si) => a + nS(si), 0), propia = DAY[0].id;
      Object.assign(S.draft, { rir: 1, w: 20 }); act('log'); act('finPedir'); act('finSi'); await cola; await recargarRegistro(); render();
      const S1 = [linea, plan > 5, rutAdap(4).length, n() >= antes, HIST.at(-1).nombre.length > 3, Object.keys(PEND).length, HISTORIA.some(x => x.slot_id === propia)];
      act('adAbrir'); act('adQuitar'); await cola; const a = await DB.ajustes.leer();
      return [...S1, RUT.some(r => r.adap), a.adapta, semDe(5).join() === semIds(5).join()];
    });
    igual(x, [true, true, 0, true, true, 0, true, false, null, true], 'el sábado sigue y al deshacer vuelve todo');
  },
  async 'adaptar: una sesión adaptada sobrevive a cerrar la app y el lunes siguiente ya no vale'({ pg }) {
    await semanaDe5(pg, 4, 2, [4, 5], 60);
    const antes = await pg.evaluate(async () => { act('empGo', String(RUT.indexOf(rutAdap(4)[0]))); while (S.home) await new Promise(r => setTimeout(r, 50)); Object.assign(S.draft, { rir: 1, w: 20 }); act('log'); guardarTodo(); await cola; return DAY.map(d => d.id + d.sets).join(); });
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => S.logs.length === 1 && PEND_LISTO), 'retomar');
    igual(await pg.evaluate(() => [DAY.map(d => d.id + d.sets).join(), RUT[S.rut].adap.d, rutAdap(4).length, rutAdap(5).length]), [antes, 4, 1, 1], 'la misma sesión, y el sábado sigue');
    igual(await pg.evaluate(() => { S.adapta = { ...S.adapta, l: claveDia(lunesHoy() - 7) }; resetSession(true); rehacerPend(); return [!!adaptaHoy(), RUT.some(r => r.adap)]; }), [false, false], 'otra semana');
  },
  async 'adaptar: con piernas siempre en la casa y un solo día, es una sola sesión en un solo lugar'({ pg }) {
    const r = await semanaDe5(pg, 4, 2, [4], 90, 'Pierna');
    igual([r.tiempo, r.tope, r.uno, r.lugares.includes(',')], [true, true, true, false], 'un solo lugar y una sola sesión');
  },
  async 'lugar: una rutina siempre en la casa parte ahí sola, y un día se puede cambiar'({ pg }) {
    const r = await pg.evaluate(async () => {
      const k = RUT.findIndex(r => r.name === 'Pierna'), id = RUT[k].id, abre = async i => { act('empGo', String(i)); while (S.home) await new Promise(r => setTimeout(r, 50)); render(); }, cierra = () => { resetSession(true); S.home = true; };
      const guardada = JSON.stringify(RUT[k].slots); act('tab', 'hoy'); act('semVer', '7'); act('rutVer', String(k)); const de = document.querySelector('.rut-det .rut-exs').textContent;
      document.querySelector('.rut-det .rut-lug').click(); const titulo = document.querySelector('.sheet.pick h2').textContent.includes('Pierna'); act('lugIr', 'casa'); act('lugCerrar');
      const lista = document.querySelector('.rut-det .rut-exs').textContent !== de; await cola; const a = await DB.ajustes.leer();
      await abre(k); const casa = S.lugar === 'casa' && DAY.every((_, si) => exOf(si).casa); act('lugAbrir', 'ses'); act('lugIr', 'gym'); const hoy = DAY.every((_, si) => !S.hoyEx[si]), ofrece = !!document.querySelector('[data-a="lugRut"]'); cierra();
      await abre(k); const vuelve = S.lugar === 'casa'; cierra();
      const otra = RUT.findIndex((r, i) => i !== k && r.slots.length && !interna(r)); await abre(otra); const gym = S.lugar === 'gym'; cierra();
      return [titulo, lista, a.rutLugar[id], casa, hoy, ofrece, vuelve, gym, JSON.stringify(RUT[k].slots) === guardada];
    });
    igual(r, [true, true, 'casa', true, true, true, true, true, true], 'pierna en casa, el resto en el gimnasio');
  },
  async 'temporada: terminarla deja volver a la semana y las metas de antes'({ pg }) {
    igual(await pg.evaluate(async () => {
      const sem = JSON.stringify(S.semana.map((_, d) => semIds(d))), meta = JSON.stringify(META); act('tempAbrir'); act('tempPon', 'modo:app'); act('tempPon', 'nivel:avanzado'); act('tempCrear');
      const cambio = JSON.stringify(META) !== meta; act('tempTerminar'); const pide = !!S.temporada; act('tempTerminar', 'antes'); await cola; const a = await DB.ajustes.leer();
      return [cambio, pide, S.temporada, JSON.stringify(S.semana.map((_, d) => semIds(d))) === sem, JSON.stringify(META) === meta, a.temporada ?? null];
    }), [true, true, null, true, true, null], 'queda como antes');
  },
  async 'temporada: una rutina armada para la casa pide hasta 40 repeticiones sin peso, y en el gimnasio vuelve a lo normal'({ pg }) {
    igual(await pg.evaluate(() => {
      act('tempAbrir'); act('lugAbrir', 'base'); act('lugIr', 'casa'); act('lugCerrar'); act('tempPon', 'modo:app'); act('tempCrear');
      const k = RUT.findIndex(r => r.id === S.temporada.rut[0]); S.rut = k; useDay(k); const si = DAY.findIndex(d => d.liv), d = DAY[si], id = d.alts[0], antes = [...d.reps]; EX[id].last = null;
      const x = [rangoDe(d)[1], plan(si).reps[0] >= 15, metaRir(si, 0), rangoDe(d, 'sentadilla')[1] === antes[1], JSON.parse(guardados[RUT[k].id] || '{"slots":[{"liv":true}]}').slots.some(y => y.liv)];
      S.ed = si; EDITAR_ACC.edHi('-1'); x.push(d.reps[1], 'liv' in d, rangoDe(d)[1]);
      S.lugarBase = 'gym'; act('tempRehacer'); x.push(tempRuts().some(r => r.slots.some(y => y.liv))); act('tempVolver'); x.push(lugarBase(), RUT[k].slots[si].reps[1]); return x;
    }), [40, true, '0-1', true, true, 39, false, 39, false, 'casa', 39], 'rango; lo que cambió la persona vuelve con su lugar');
  },
  // Lo que pidió Francois el 2026-12-29: que arme la app, la persona o los dos, y poder cambiarlo sin perder nada
  async 'plan: marco mis rutinas, creo una sin salir y los consejos no bloquean'({ pg }) {
    igual(await pg.evaluate(async () => {
      for (const x of [...HISTORIA]) if (diaNum(new Date(x.hecha_en)) >= lunesHoy()) await DB.series.borrar(x.id); await recargarRegistro(); const nom = n => RUT.find(r => r.name === n).id; S.semana = semNorm([]); act('tempAbrir'); act('tempPon', 'modo:yo');
      const sin = document.querySelector('[data-a="tempCrear"]').disabled; act('tempMia', nom('Pierna')); act('tempPon', 'n:2'); act('consAbrir', 'form');
      const consejo = document.querySelector('.cons')?.textContent.includes('pecho'), puede = !document.querySelector('[data-a="tempCrear"]').disabled;
      act('tempRutNueva'); act('pickOpen', 'new'); act('pickEx', 'press_banca_barra'); act('edClose'); const nueva = RUT.find(r => !interna(r) && r.slots.length === 1 && r.slots[0].alts[0] === 'press_banca_barra');
      const sigue = S.pag === 'temporada' && !!S.tempF && S.tempF.mias.includes(nueva.id), real = JSON.stringify(S.semana.map((_, d) => semIds(d).length)); act('tempCrear'); await cola;
      const a = await DB.ajustes.leer(); return [sin, consejo, puede, sigue, real, S.semana.map(l => l.length).join(''), a.temporada.modo, a.temporada.rut ?? null, consejosDelPlan().some(c => c.k === 'falta')];
    }), [true, true, true, true, '[0,0,0,0,0,0,0]', '1001000', 'yo', null, true], 'mis rutinas');
    // «Agregarlo» suma lo que falta, se puede deshacer, y «Lo quiero así» no vuelve a salir
    igual(await pg.evaluate(async () => {
      const c = consejosDelPlan().find(c => c.k === 'falta'), foto = () => JSON.stringify(tempRuts().map(r => r.slots.map(d => [d.alts[0], d.sets]))), antes = foto(); act('consPon', c.ms.join());
      const cubre = c.ms.every(m => tempPlan()[m] >= 4), cambio = foto() !== antes; document.querySelector('.aviso-breve button, .toast button, [data-deshacer]')?.click(); await new Promise(r => setTimeout(r, 50)); const vuelve = foto() === antes;
      act('consNo', consejoId(consejosDelPlan().find(c => c.k === 'falta'))); return [cubre, cambio, vuelve, consejosDelPlan().some(c => c.k === 'falta')];
    }), [true, true, true, false], 'agregar, deshacer y dejarlo así');
  },
  async 'plan: entre los dos, la app completa solo lo que falta y mis rutinas no cambian'({ pg }) {
    igual(await pg.evaluate(async () => {
      const id = RUT.find(r => r.name === 'Pierna').id, mia = JSON.stringify(RUT.find(r => r.id === id).slots); S.semana = semNorm([[id], [], [], [id]]); act('tempAbrir'); act('tempPon', 'modo:mix'); act('tempPon', 'min:0');
      act('tempPon', 'n:4'); const marcada = S.tempF.mias.join() === id, xs = tempSemanaDe(S.tempF), una = new Set(xs.map(x => x.d)).size === 4 && xs.length === 4; act('tempCrear'); await cola;
      const t = S.temporada, app = t.rut.map(i => RUT.find(r => r.id === i)), mus = tempPlan(app), plan = tempPlan();
      return [marcada, una, JSON.stringify(RUT.find(r => r.id === id).slots) === mia, tempRuts().filter(r => r.id === id).length === 1, (mus.pecho || 0) >= 4 && (mus.espalda || 0) >= 4, ['pecho', 'espalda', 'cuad'].every(m => plan[m] >= 4), [0, 1, 2, 3, 4, 5, 6].every(d => semDe(d).length < 2)];
    }), [true, true, true, true, true, true, true], 'mezcla');
  },
  async 'plan: cambiar el objetivo rehace lo de la app, respeta lo que cambié yo y se deshace'({ pg }) {
    igual(await pg.evaluate(async () => {
      act('tempAbrir'); act('tempPon', 'modo:app'); act('tempCrear'); const t0 = S.temporada, r = i => RUT.find(x => x.id === t0.rut[i]), foto = i => JSON.stringify(r(i).slots.map(d => [d.alts[0], d.sets, d.reps]));
      act('rutEdit', String(RUT.indexOf(r(0)))); act('edOpen', '0'); act('edSets', '1'); act('edClose'); const mia = foto(0), era = foto(1), marca = [tempTocada(t0.rut[0]), tempTocada(t0.rut[1])];
      act('tempAjustar'); act('tempPon', 'obj:fuerza'); act('tempPon', 'sem:24'); const dice = document.querySelector('.temp-res').textContent.includes(r(0).name); act('tempGuardaCambios'); await cola;
      const x = [...marca, dice, foto(0) === mia, foto(1) !== era, S.temporada.sem, S.temporada.inicio === t0.inicio, S.temporada.rut.join() === t0.rut.join(), tempTocada(t0.rut[0]), tempTocada(t0.rut[1]), r(1).slots.some(d => d.reps[1] === 8 || d.reps[1] === 12)];
      document.querySelector('.aviso-breve button, .toast button, [data-deshacer]')?.click(); await new Promise(r => setTimeout(r, 50)); return [...x, S.temporada.obj, foto(1) === era, foto(0) === mia];
    }), [true, false, true, true, true, 24, true, true, true, false, true, 'musculo', true, true], 'ajustar');
  },
  async 'plan: los consejos salen cuando corresponde'({ pg }) {
    igual(await pg.evaluate(() => {
      const s = (id, sets, reps = [8, 12]) => ({ ...nuevoSlot(id), sets, reps }), v = [[], [], [], [], [], [], []], ks = (d, x) => consejos(d, x).map(c => c.k).join();
      const pon = o => v.map((_, d) => o[d] || []), r = (...slots) => ({ name: 'x', slots });
      const p = tempArmar({ obj: 'musculo', nivel: 'intermedio', ds: [0, 1, 3, 4], modo: 'app', min: 0, foco: [] }), app = v.map((_, d) => [0, 1, 3, 4].includes(d) ? [{ name: 'a', slots: slotsDe(p.rutinas[[0, 1, 3, 4].indexOf(d)]) }] : []);
      return [ks(v, {}), ks(app, { nivel: 'intermedio', obj: 'musculo' }), consejos(pon({ 0: [r(s('press_banca_barra', 14))] }), {}).some(c => c.k === 'dia' && c.dia === 0 && c.ms.includes('pecho')),
        ks(pon({ 0: [r(s('press_banca_barra', 8))], 2: [r(s('press_banca_barra', 8))], 4: [r(s('press_banca_barra', 8))] }), { nivel: 'principiante' }).includes('tope'), ks(pon({ 0: [r(s('press_banca_barra', 3))] }), { obj: 'fuerza' }).includes('fuerza'), ks(pon({ 0: [r(s('press_banca_barra', 3, [5, 8]))] }), { obj: 'fuerza' }).includes('fuerza')];
    }), ['', '', true, true, true, false], 'reglas');
    // al editar una rutina, el consejo sale ahí mismo
    igual(await pg.evaluate(() => { const k = RUT.findIndex(r => r.name === 'Pierna'); act('rutEdit', String(k)); const antes = !!document.querySelector('.ed-pagina .cons'); act('edOpen', '0'); for (let i = 0; i < 5; i++) act('edSets', '1'); act('pickOpen', 'new'); act('pickEx', 'hack_smith'); act('edOpen', String(DAY.length - 1)); for (let i = 0; i < 5; i++) act('edSets', '1'); const cerrado = document.querySelector('.ed-pagina .cons')?.textContent; act('consAbrir', 'ed'); return [antes, /1 consejo/.test(cerrado) && !/cuádriceps/.test(cerrado), document.querySelector('.ed-pagina .cons').textContent.includes('cuádriceps')]; }), [false, true, true], 'editando: cerrado hasta tocarlo');
  },
  async 'temporada: rehacer las rutinas conserva las series sumadas y espera si hay una en curso'({ pg }) {
    igual(await pg.evaluate(async () => {
      act('tempAbrir'); act('lugAbrir', 'base'); act('lugIr', 'casa'); act('lugCerrar'); for (const v of ['modo:app', 'nivel:intermedio', 'sem:24']) act('tempPon', v); S.tempF.n = 3; act('tempCrear');
      const t = S.temporada; tempGuardar({ ...t, inicio: claveDia(lunesHoy() - 21) }); const A = ACTIV; ACTIV = { ...A, sem: new Map([[lunesHoy() - 7, { dias: new Set(), mus: { ...tempPlan() } }]]) };
      const ms = tempSubir(); act('tempSuma'); ACTIV = A; const mas = S.temporada.mas, series = () => tempRuts().reduce((a, r) => a + r.slots.reduce((x, d) => x + d.sets, 0), 0);
      S.lugarBase = 'gym'; const k = RUT.findIndex(r => r.id === t.rut[0]), antes = [S.rut, S.startAt]; S.rut = k; S.startAt = Date.now(); const espera = !tempOtroLugar(S.temporada); [S.rut, S.startAt] = antes;
      const ofrece = tempOtroLugar(S.temporada), limpio = tempArmar(S.temporada).rutinas.reduce((a, r) => a + r.slots.reduce((x, d) => x + d.sets, 0), 0); act('tempRehacer');
      return [ms.length > 0, Object.values(mas).reduce((a, b) => a + b, 0) === ms.length, espera, ofrece, series() - limpio === ms.length];
    }), [true, true, true, true, true], 'series y espera');
  },
  // Glúteos e isquios eran un solo grupo: separarlos no puede bajar las semanas que ya pasaron
  async 'separar glúteos e isquiotibiales no cambia el cumplimiento ni las rachas de antes'({ pg }) {
    igual(await pg.evaluate(() => {
      const A = ACTIV, l = GLU_DESDE - 7, todo = Object.fromEntries(Object.keys(META).map(m => [m, META[m][0]])), sem = x => { ACTIV = { ...A, sem: new Map(x) }; };
      sem([[l, { dias: new Set([l]), mus: { ...todo, isq: 5, glu: 5 }, junto: META.isq[0] }], [GLU_DESDE, { dias: new Set(), mus: { ...todo, isq: 5, glu: 5 }, junto: META.isq[0] }]]);
      const x = [cumpDe(l), cumpDe(GLU_DESDE) < 100]; ACTIV = A;
      const f = numDia(l); f.setHours(0, 0, 0, 0); const xs = musSemana(f), dp = cumpDatos(11, 12).musR; return [...x, xs.some(y => y.m === 'glu'), xs.find(y => y.m === 'isq').n, cumpSemana(f).pts === cumpDe(l), dp.every(y => y.b > 0 && y.a >= 0)];
    }), [100, true, false, 'Isquios y glúteos', true, true], 'semanas de antes');
  },
  async 'La ciencia de Woodgym muestra cada número con su fuente y dice lo que decidió una persona'({ pg }) {
    igual(await pg.evaluate(() => { act('tab', 'cuenta'); act('pag', 'ciencia'); const xs = Object.values(NUMEROS), h = document.querySelector('.cien-pag');
      return [h.querySelectorAll('details').length === xs.length, xs.filter(x => x.e === 'fuente').every(x => x.f.length && x.f.every(k => FUENTES[k]?.u.startsWith('https://'))), h.querySelectorAll('a[href^="https://"]').length > 15, h.textContent.includes('Lo decidió una persona')]; }), [true, true, true, true], 'números y fuentes');
  },
  // Franco 2026-12-28: pasar del gimnasio a la casa no puede verse como perder fuerza
  async 'los ejercicios sin peso cuentan en el avance por sus repeticiones, y cambiar de ejercicio no lo baja'({ pg }) {
    igual(await pg.evaluate(() => {
      const f = d => new Date(HOY - d * 864e5).toISOString(), s = (id, d, peso, reps) => ({ ejercicio_id: id, peso, unidad: 'kg', reps, rir: 2, hecha_en: f(d) });
      const antes = FZA; calcFuerza([s('press_banca_barra', 70, 60, 8), s('press_banca_barra', 42, 66, 8), s('flexiones', 28, 0, 10), s('flexiones', 21, 0, 10), s('flexiones', 0, 0, 14)], new Date(HOY - 84 * 864e5));
      S.fzaZona = { Pecho: true }; S.fzaEx = 'flexiones'; const h = porEjercicioFuerza(), c = curvaFuerza(Object.entries(FZA.ex)).filter(v => v != null).map(v => Math.round(v));
      const r = [FZA.ex.flexiones.sinKg, FZA.ex.flexiones.pct > 5, c[1], c[2], c.at(-1) > c[2], h.includes('16 reps'), /Flexiones[^<]*de 12 reps a 16 reps/.test(h)]; FZA = antes; return r;
    }), [true, true, 10, 10, true, true, true], 'press en el gimnasio y después flexiones en la casa');
  },
  // Franco 2026-12-27
  async 'Avance de fuerza dice en palabras que es una estimación y sirve de guía'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10 && Object.keys(FZA.ex).length > 0), 'cargar el registro');
    // un ejercicio con peso que va de 80 kg estimados a otro valor en 12 semanas
    const ver = (fin, mensajes = true) => pg.evaluate(([fin, mensajes]) => { const id = Object.keys(EX).find(id => !usaCuerpo(id) && !enSeg(id)); S.guia = { ...(S.guia || {}), mensajes };
      FZA = { sem: FZA.sem, ex: { [id]: { pts: [{ w: 0, v: 80 }, { w: 11, v: fin }], pct: (fin / 80 - 1) * 100 } } }; S.pag = null; act('pag', 'fza'); render();
      const x = s => document.querySelector(s).textContent.replace(/\s+/g, ' ').trim(); return [x('.pg-resumen-valor'), x('.fza-dice b'), x('.fza-dice .small').replace(EX[id].n, 'X'), x('.fza-guia li').split(':')[0], document.querySelectorAll('.fza-guia li').length, /Estimado/.test(x('.pg-resumen-sub'))]; }, [fin, mensajes]);
    igual(await ver(88), ['+10%', 'cerca de un 10 % más', 'Por ejemplo, X: de unos 80 a unos 88 kg, si hicieras una sola repetición.', 'Vas subiendo', 3, true], 'sube');
    igual((await ver(72)).slice(0, 4), ['−10%', 'cerca de un 10 % menos', 'Por ejemplo, X: de unos 80 a unos 72 kg, si hicieras una sola repetición.', 'Vas bajando'], 'baja');
    igual((await ver(80.1)).slice(1, 4), ['casi lo mismo', 'Por ejemplo, X: sigue en unos 80 kg, si hicieras una sola repetición.', 'Te mantienes'], 'igual');
    igual((await ver(88, false))[4], 2, 'sin Mensajes de guía no dice cuándo subir el peso');
    await pg.click('[data-a="fzaInfo"]'); await pg.waitForSelector('.sheet');
  },
  async 'Cumplimiento no pone en rojo la semana que recién empieza'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10), 'cargar el registro');
    igual(await pg.evaluate(() => { const s = (...p) => nivelSemanas(p.map((pts, i) => ({ pts, cur: i === p.length - 1 }))), c = pts => nivelSemanas([{ pts, cur: false }]);
      return [s(0), s(79), s(80), c(79), c(20), s(100, 100, 100, 0), s(20, 20, 20, 0), s(90, 90, 90, 90)]; }), ['curso', 'curso', '', 'mid', 'low', 'curso', 'low', ''], 'en curso, cerradas y rangos');
    // un lunes sin entrenar: ni Inicio ni Progreso muestran rojo por la semana en curso
    igual(await pg.evaluate(() => { const l = lunesDe(new Date()); HIST = HIST.filter(h => h.f < l); act('tab', 'inicio'); const c = document.querySelector('.cal-sc.cur'), a = [document.querySelector('.cump-n').getAttribute('style').includes('--neutro'), c.classList.contains('curso'), getComputedStyle(c).opacity];
      act('tab', 'progreso'); const v = document.getElementById('pg-valor-cump'); a.push(v.textContent, v.classList.contains('baja')); act('pgFold', 'cump'); a.push(document.querySelectorAll('#pg-cump .pg-destacado .pg-tono-baja').length); act('pgDetalle', 'cumpMusculo'); act('cumpGrupo', 'Pierna'); a.push(document.querySelectorAll('.pg-hoja .pg-tono-baja').length); act('pgDetalle', '');
      act('calWeek', '10'); a.push(cumpDatos().W.cur); return a; }), [true, true, '1', '0%', false, 0, 0, false], 'semana en curso en gris brillante');
  },
  async 'rachas: una semana cumplida es un fueguito, la que va en curso no corta y la meta nueva no toca las de antes'({ pg, s }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10 && ACTIV.dias.size > 0), 'cargar el registro');
    // el puntaje por semana es el mismo de Cumplimiento, y los días, los mismos de Constancia
    igual(await pg.evaluate(() => { const l = lunesDe(HOY); return Array.from({ length: 12 }, (_, i) => { const f = new Date(l); f.setDate(f.getDate() - 7 * i); const n = diaNum(f), fin = new Date(f); fin.setDate(fin.getDate() + 7);
      return [cumpDe(n) - cumpSemana(f).pts, diasDe(n) - new Set(HIST.filter(h => h.f >= f && h.f < fin).map(h => diaKey(h.f))).size]; }).filter(x => x[0] || x[1]); }), [], 'semanas que no calzan con Cumplimiento o Constancia');
    // días entrenados por semana, de la más vieja a la actual (0 = no entrenó)
    const racha = (dias, metas = {}) => pg.evaluate(([dias, metas]) => {
      const hoy = lunesNum(diaNum(HOY)), x = []; S.racha = { dias: Object.fromEntries(Object.entries(metas).map(([i, m]) => [claveDia(hoy - 7 * (dias.length - 1 - i)), m])) };
      dias.forEach((n, i) => { for (let d = 0; d < n; d++) { const f = numDia(hoy - 7 * (dias.length - 1 - i) + d); x.push({ sesion_id: `${i}-${d}`, ejercicio_id: 'press_banca_barra', hecha_en: f.toISOString() }); } });
      calcActividad(x); const r = rachaDe('dias'); return [r.actual, r.mejor, r.total];
    }, [dias, metas]);
    igual([await racha([]), await racha([3, 3, 3, 1, 3, 4, 0]), await racha([3, 3, 3, 1, 3, 4, 3]), await racha([3, 0, 0, 3, 3])], [[0, 0, 0], [2, 3, 5], [3, 3, 6], [2, 2, 3]], 'actual, mejor y ganados');
    igual([await racha([3, 3, 4, 3, 4], { 2: 4 }), await racha([1, 2, 2, 2], { 1: 2 })], [[1, 3, 4], [3, 3, 3]], 'la meta rige desde su semana');
    // un entrenamiento que cruza la medianoche cuenta en el día en que partió
    igual(await pg.evaluate(() => { const d = (h, m) => new Date(HOY.getFullYear(), HOY.getMonth(), HOY.getDate() - 3, h, m).toISOString(); calcActividad([['a', d(23, 50)], ['a', d(24, 20)]].map(([sesion_id, hecha_en]) => ({ sesion_id, hecha_en, ejercicio_id: 'press_banca_barra' }))); return [...ACTIV.dias].map(([n, x]) => [diaNum(HOY) - n, x.n]); }), [[3, 2]], 'medianoche');
    await pg.evaluate(() => { S.racha = {}; act('tab', 'progreso'); act('pgFold', 'racha'); }); await pg.click('[data-a="rachaDias"][data-v="1"]');
    igual(await pg.evaluate(() => [metaDias(lunesNum(diaNum(HOY))), metaDias(lunesNum(diaNum(HOY)) - 7)]), [4, 3], 'meta de esta semana y de la anterior');
    await hasta(() => Object.values(s.T.ajustes.get(USUARIO)?.datos.racha?.dias || {})[0] === 4, 'sube a la nube');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => metaDias(lunesNum(diaNum(HOY))) === 4), 'sigue al volver a abrir');
    // Metas abre desde Progreso y ‹ vuelve a Progreso
    await pg.evaluate(() => { act('tab', 'progreso'); S.pgFold = { racha: false }; render(); }); await pg.click('#pg-racha [data-a="metasAbrir"]'); igual(await pg.evaluate(() => !!document.querySelector('[data-pag="metas"]')), true, 'abre Metas');
    await pg.click('.top-atras'); igual(await pg.evaluate(() => [S.tab, S.pag]), ['progreso', null], 'vuelve a Progreso');
  },
  async 'actividad: el año, el mes y la semana muestran lo mismo, y del año se llega al entrenamiento de un día'({ pg }) {
    await hasta(() => pg.evaluate(() => HIST.length > 10 && ACTIV.dias.size > 0), 'cargar el registro');
    await pg.evaluate(() => { act('tab', 'progreso'); act('pgFold', 'act'); });
    const pintados = q => pg.evaluate(q => document.querySelectorAll(`#pg-act .${q} :is(.n1, .n2, .n3, .n4)`).length, q);
    const cuadros = await pg.evaluate(() => [document.querySelectorAll('.act-cuadros i').length, document.querySelectorAll('.act-cuadros .hoy').length, ACTIV.dias.size]);
    igual([cuadros[0], cuadros[1], await pintados('act-cuadros')], [364, 1, cuadros[2]], 'cuadritos, hoy y días entrenados');
    // tocar un cuadrito cualquiera abre su mes
    const dia = await pg.evaluate(() => { const h = HIST.filter(h => h.id !== S.sesionId); return diaNum(h[h.length - 3].f); });
    const [x, y, mes] = await pg.evaluate(n => { const p = actPeriodo(), e = document.querySelectorAll('.act-cuadros i')[n - p.a]; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, MESES_L[numDia(lunesNum(n) + 6).getMonth()]]; }, dia);
    await pg.touchscreen.tap(x, y); await espera(150); igual(await pg.evaluate(() => [S.actVista, document.querySelector('.act-nav b').textContent.split(' ')[0]]), ['mes', mes], 'abre el mes tocado');
    await pg.evaluate(n => { act('actMes', String(mesNum(n))); act('actDia', String(n)); }, dia);
    igual(await pintados('act-cal'), await pg.evaluate(n => [...ACTIV.dias.keys()].filter(d => mesNum(d) === mesNum(n)).length, dia), 'días del mes');
    await pg.evaluate(() => act('actVista', 'semana')); igual(await pg.evaluate(n => [!!document.querySelector(`.act-semana [data-v="${n}"][aria-pressed="true"]`), document.querySelectorAll('.act-semana .act-dia').length], dia), [true, 7], 'la semana del día elegido');
    igual(await pg.evaluate(() => { const v = []; for (let i = 0; i < 80 && !document.querySelector('.act-nav button').disabled; i++) { act('actMover', '-1'); v.push(1); } return v.length > 5 && v.length < 80; }), true, 'hacia atrás para en el primer entrenamiento');
    await pg.evaluate(n => act('actDia', String(n)), dia); await pg.evaluate(() => act('actVista', 'mes')); await pg.click('.act-det [data-a="hsAbrir"]');
    await hasta(() => pg.evaluate(() => S.pag === 'informe'), 'abre el entrenamiento'); await pg.evaluate(() => atras()); igual(await pg.evaluate(() => [S.tab, S.pag]), ['progreso', null], 'vuelve a Progreso');
  },
  async 'la nota de un ejercicio se guarda y aparece la próxima vez'({ pg, s }) {
    const nube = () => [...s.T.ajustes.values()][0]?.datos?.notas || {}, linea = () => pg.evaluate(() => document.querySelector('.nota-linea')?.innerText.replace(/\s+/g, ' ') || null);
    const t = Date.now(); await pg.clock.setFixedTime(t);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const ex = await pg.evaluate(() => exIdOf(0)); igual(await linea(), null, 'sin nota no se ve nada');
    await marcar(pg); await pg.click('[data-slot="0"] .nota-btn'); igual(await pg.evaluate(() => document.activeElement.id), 'notaTexto', 'listo para escribir');
    await pg.keyboard.type('Muy <b>pesado</b>'); await pg.evaluate(() => atras());
    igual(await linea(), 'Hoy Muy <b>pesado</b>', 'se guarda al cerrar con atrás y sale tal cual');
    await hasta(() => Object.values(nube()[ex] || {})[0] === 'Muy <b>pesado</b>', 'sube a la nube');
    await pg.evaluate(() => { act('finish'); const p = JSON.parse(localStorage['gym-pase']); p.expires_at += 30 * 86400; localStorage['gym-pase'] = JSON.stringify(p); }); await pg.clock.setFixedTime(t + 7 * 864e5); await pg.reload(); await pg.waitForSelector('nav.tabs');
    await hasta(() => pg.evaluate(() => !S.pantalla && !DB.estado().sincronizando), 'volver a abrir'); await pg.evaluate(() => { S.pag = null; }); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar otra vez');
    igual(/^(?!Hoy).+ Muy <b>pesado<\/b>$/.test(await linea()), true, 'aparece con su fecha');
    await pg.click('.nota-linea'); igual(await pg.evaluate(() => [document.getElementById('notaTexto').value, document.querySelectorAll('.nota-antes > div').length]), ['', 1], 'la de hoy parte vacía');
    await pg.fill('#notaTexto', 'Mejor'); await pg.click('.nota-sheet .btn.primary'); igual(await linea(), 'Hoy Mejor', 'manda la nueva');
    await pg.click('.nota-linea'); await pg.click('[data-a="notaBorrar"]'); await pg.fill('#notaTexto', ''); await pg.click('.nota-sheet .btn.primary'); igual(await linea(), null, 'se pueden borrar');
    await hasta(() => !nube()[ex], 'se borra en la nube');
  },
  async 'una marca más alta que nunca cuenta como récord'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await marcar(pg, { w: '400', reps: 12 });
    igual(await pg.evaluate(() => (recDeLog(S.logs[0]) || []).includes('peso')), true, 'récord de peso');
  },
  async 'cada página de Cuenta abre y vuelve'({ pg }) {
    const fallas = []; pg.on('pageerror', e => fallas.push(e.message));
    await pg.evaluate(() => { S.esAdmin = true; act('tab', 'cuenta'); });
    const filas = await pg.evaluate(() => [...document.querySelectorAll('.cuenta button.cuenta-fila')].map(b => [b.dataset.a, b.dataset.v]));
    igual(filas.length >= 6, true, 'filas de Cuenta');
    for (const [a, v] of filas.filter(f => f[0] !== 'datosBajar')) {
      igual(await pg.evaluate(([a, v]) => { const r = document.getElementById('root'), x = r.innerHTML; act(a, v); return r.innerHTML !== x; }, [a, v]), true, `abre ${a}`);
      await pg.reload(); await pg.waitForSelector('nav.tabs'); await pg.evaluate(() => { S.esAdmin = true; act('tab', 'cuenta'); });
    }
    igual(fallas, [], 'errores');
  },
  async 'experiencia y aviso de descanso se guardan y se conservan'({ pg, s }) {
    await pg.evaluate(() => { act('guiaNivel', 'avanzado'); avisoGuardar({ volumen: 80 }); });
    await hasta(() => s.T.ajustes.get(USUARIO)?.datos.guia && s.T.ajustes.get(USUARIO)?.datos.aviso, 'subir a la nube');
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => S.aviso?.volumen === 80), 'volver a leer');
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    igual(await pg.evaluate(() => [S.guia.experiencia, document.getElementById('root').textContent.includes('Guíame en esta sesión')]), ['avanzado', false], 'sin sesión guiada');
  },
  // Los seis errores de Entrenamiento (Franco 2026-12-27)
  async '«Elegir otra» abre la ventana en Inicio, y Entrenamiento lleva un solo botón para empezar, color madera'({ pg }) {
    const hay = () => pg.evaluate(() => [...document.querySelectorAll('.sheet h2')].map(h => h.textContent));
    // los datos de ejemplo traen una rutina de hoy sin terminar, que tiene su propia tarjeta sin botones: aquí, un día sin entrenar
    await pg.evaluate(() => { semCump = () => null; act('tab', 'inicio'); }); await pg.locator('.hoy-c [data-a="empAbrir"]').tap(); igual(await hay(), ['¿Qué entrenas hoy?'], 'en Inicio');
    igual(await pg.locator('.sheet [data-a="empLibre"].primary').count(), 0, 'en la ventana va plano'); await pg.evaluate(() => act('empCerrar')); igual(await hay(), [], 'se cierra');
    // Franco 2026-12-28: sin «Entrenar» arriba a la derecha
    await pg.evaluate(() => act('tab', 'hoy')); await hasta(() => pg.evaluate(() => !S.irRutina), 'llegar');
    igual(await pg.evaluate(() => [document.querySelectorAll('.cab-pestana button').length, [...document.querySelectorAll('main .btn.primary')].map(b => b.dataset.a)]), [0, ['empLibre']], 'un solo botón para empezar');
    // el color es el de la marca en cada tema, con contraste para leerlo (4,5 a 1)
    const malos = await pg.evaluate(() => { const antes = document.documentElement.dataset.theme, lum = c => { const [r, g, b] = c.match(/[\d.]+/g).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      const b = document.querySelector('main [data-a="empLibre"]'), gym = document.createElement('i'); gym.style.color = 'var(--marca-ambar)'; b.after(gym); b.style.transition = 'none';
      const xs = Object.keys(TEMAS).filter(t => { aplicarTema(t); const s = getComputedStyle(b), [x, y] = [lum(s.backgroundColor), lum(s.color)].sort((a, b) => b - a); return s.backgroundColor !== getComputedStyle(gym).color || (x + .05) / (y + .05) < 4.5; });
      gym.remove(); aplicarTema(antes); return xs; });
    igual(malos, [], 'temas donde no es madera o no se lee');
    // con un entrenamiento en curso se esconde y se vuelve por la barra
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar'); await pg.evaluate(() => act('tab', 'hoy')); await hasta(() => pg.evaluate(() => S.home && !S.irRutina), 'lista');
    igual(await pg.locator('main [data-a="empLibre"]').count(), 0, 'en curso no sale'); await pg.locator('.ses-ir').tap(); await hasta(() => pg.evaluate(() => !S.home), 'volver por la barra');
  },
  // Cambiar el ejercicio, sin letras ni «slot» (Franco 2026-12-27)
  async 'cambiar ejercicio: dice para qué es, muestra los reemplazos con nombre y se cambia'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar'); await pg.evaluate(() => { const si = DAY.findIndex(d => d.alts.length === 3); S.si = si; S.fold[si] = false; S.draft = makeDraft(si); render(); });
    const [si, alts] = await pg.evaluate(() => [S.si, DAY[S.si].alts]), carta = `[data-slot="${si}"]`;
    igual(await pg.evaluate(() => [/slot/i.test(document.querySelector('main').textContent), document.querySelectorAll('main .opt-l').length, document.querySelectorAll('.cur-card .opt-pic').length]), [false, 0, 1], 'ni «slot» ni letras: un ejercicio');
    igual(await pg.locator(`${carta} .ej-cambia`).innerText(), '¿Está ocupado o no puedes hacer este ejercicio?\nCambiar a un ejercicio sustituto', 'el botón se explica solo');
    igual((await pg.locator(`${carta} .ej-cambia`).boundingBox()).height >= 44, true, 'cabe el dedo');
    await marcar(pg, { w: 40, r: 8 }); await pg.locator(`${carta} .ej-cambia`).tap();
    igual(await pg.evaluate(() => [...document.querySelectorAll('.cambia-sheet .alts:first-of-type [data-a="cambiaVe"] .name')].map(e => e.textContent)), await pg.evaluate(a => { const l = [...document.querySelectorAll('.cambia-sheet .alts:first-of-type [data-a="cambiaVe"]')].map(x => x.dataset.v); return a.slice(1).every(id => l.includes(id)) ? l.map(id => EX[id].n) : []; }, alts), 'los reemplazos, con nombre');
    await cambiarPor(pg);
    igual(await pg.evaluate(si => [exIdOf(si), S.cambia ?? null, S.logs[0].ex, DAY[si].alts], si), [alts[1], null, alts[0], alts], 'cambiado; la serie hecha y la rutina quedan igual');
    // y se puede volver al de siempre
    await pg.locator(`${carta} .ej-cambia`).tap(); await cambiarPor(pg); igual(await pg.evaluate(si => exIdOf(si), si), alts[0], 'de vuelta');
  },
  // La animación ocupa la mitad del ancho, pero las series del primer ejercicio se ven sin deslizar (Franco 2026-12-27)
  async 'la animación es grande y las series se ven sin deslizar en un celular chico'({ pg }) {
    await pg.setViewportSize({ width: 320, height: 568 }); await pg.waitForFunction(() => HIST.length > 0 && EX.press_banca_barra.last); // con el historial ya cargado
    const mide = id => pg.evaluate(id => {
      if (S.home !== false) act('empLibre'); DAY.length = 0; DAY.push(nuevoSlot(id), nuevoSlot('curl_barra')); S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); pagIr(0);
      const c = document.querySelector('[data-slot="0"]'), caja = q => c.querySelector(q).getBoundingClientRect(), tope = document.querySelector('nav.tabs').getBoundingClientRect().top;
      const filas = [...new Set([...c.querySelectorAll('.setlist input')].map(x => Math.round(x.getBoundingClientRect().bottom)))];
      return { ancho: caja('.ej-fila .opt').width / caja('.ej-fila').width > .45, seVen: filas.filter(y => y < tope).length, tipo: c.querySelector('.ej-tipo').textContent, linea: !!c.querySelector('.opt-cap') };
    }, id);
    // sin la nota «La vez pasada subiste a…», que ocupa lugar y según el día salía o no: se borra la última vez hasta que no salga
    await mide('press_banca_barra');
    for (let i = 0; i < 6; i++) {
      const dia = await pg.evaluate(() => saltoTxt(0) ? Math.max(...HISTORIA.filter(x => x.ejercicio_id === 'press_banca_barra').map(x => new Date(x.hecha_en).setHours(0, 0, 0, 0))) : null);
      if (dia == null) break; await borrarDesde(pg, 'press_banca_barra', dia);
    }
    igual(await mide('press_banca_barra'), { ancho: true, seVen: 3, tipo: 'Compuesto', linea: false }, 'las tres series');
    // uno que nunca hizo suma «Elegir peso inicial»: al menos la primera serie
    const nuevo = await pg.evaluate(() => Object.keys(EX).find(id => !EX[id].last && EX[id].g === 'press_plano' && !EX[id].cuerpo)), m = await mide(nuevo);
    igual([await pg.locator('[data-slot="0"] [data-a="pesoGuia"]').count(), m.seVen >= 1], [1, true], `ejercicio nuevo (${nuevo}): se ven ${m.seVen}`);
  },
  async 'en Inicio el logo va sin franja y se va con la página; en las otras pestañas el encabezado sigue fijo'({ pg }) {
    const ver = () => pg.evaluate(async () => {
      const t = document.querySelector('.top'), l = t.querySelector('.logo, h1'), alto = l.offsetHeight; pagIr(400); await new Promise(r => setTimeout(r, 250));
      const c = getComputedStyle(t), v = [t.getBoundingClientRect().bottom <= 0, c.backgroundColor === 'rgba(0, 0, 0, 0)' && c.backgroundImage === 'none' && c.backdropFilter === 'none' && c.boxShadow === 'none' && c.borderBottomWidth === '0px', l.offsetHeight === alto];
      pagIr(0); return v;
    });
    for (const acabado of ['vidrio', 'liso']) for (const tema of ['wood', 'charcoal', 'dark', 'light', 'ash', 'forest']) {
      await pg.evaluate(([a, t]) => { aplicarAcabado(a); aplicarTema(t); act('tab', 'inicio'); }, [acabado, tema]); igual(await ver(), [true, true, true], `${acabado}, ${tema}`);
    }
    await pg.evaluate(() => act('tab', 'progreso')); igual((await ver())[0], false, 'en Progreso sigue arriba');
  },
  // Al deslizar se perdían los títulos y una serie marcada quedaba como números sueltos: 0, 8, 2 (Franco 2026-12-28)
  async 'kg, Reps y RIR siguen a la vista al deslizar, y tapan las series que pasan por detrás'({ pg }) {
    await entrenar(pg); await marcar(pg); await pg.evaluate(() => { act('addSet'); act('addSet'); }); await espera(300);
    for (const acabado of ['vidrio', 'liso']) for (const ancho of [320, 393]) {
      await pg.setViewportSize({ width: ancho, height: 700 }); await pg.evaluate(a => { document.documentElement.dataset.acabado = a; pagIr(0); }, acabado); await espera(200);
      await pg.evaluate(() => { const f = document.querySelectorAll('.cur-card .sl-swipe')[2].getBoundingClientRect(); pagIr(pagY() + f.top - document.querySelector('.top').offsetHeight - 40); }); await espera(300);
      igual(await pg.evaluate(() => {
        const h = document.querySelector('.cur-card .sl-h'), c = h.getBoundingClientRect(), t = document.querySelector('.top').getBoundingClientRect();
        return [Math.abs(c.top - t.bottom) <= 2, h.contains(document.elementFromPoint(c.left + c.width / 2, c.bottom - 6)), /^rgb\(/.test(getComputedStyle(h).backgroundColor)];
      }), [true, true, true], `${acabado} en ${ancho}: pegados bajo el encabezado, encima y sin transparencia`);
    }
    // al terminar la tabla se van con ella: no quedan tapando el ejercicio siguiente
    igual(await pg.evaluate(() => { const c = document.querySelector('.cur-card .setlist'); pagIr(pagY() + c.getBoundingClientRect().bottom); return c.querySelector('.sl-h').getBoundingClientRect().bottom <= 1; }), true, 'se van con su tabla');
  },
  // Quien no quiera el texto ni el botón los oculta ahí mismo, y sigue pudiendo cambiar de ejercicio (Franco 2026-12-27)
  async 'el mensaje de sustituto se oculta, quedan las flechas para cambiar y se puede volver a mostrar'({ pg }) {
    await pg.evaluate(() => { act('empLibre'); DAY.length = 0; DAY.push(nuevoSlot('press_banca_barra'), nuevoSlot('curl_barra')); S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); });
    const van = () => pg.locator('.ej-cambia').count(), guardado = () => pg.evaluate(async () => { await cola; return (await DB.ajustes.leer()).guia?.cambiar; });
    const flechas = pg.locator('.ej-flechas'), ocultar = pg.locator('.ej-ocultar'), mostrar = pg.locator('.cambia-sheet [data-a="cambiaVer"]');
    igual([await van(), await ocultar.count(), await flechas.count()], [2, 1, 0], 'a la vista: sin flechas aparte, y «Ocultar mensaje» solo en el ejercicio en curso');
    await ocultar.tap(); igual([await van(), await guardado(), await flechas.count()], [0, false, 2], 'se oculta en todos, queda guardado y salen las flechas');
    await pg.locator('#avisoBreve button').tap(); igual([await van(), await guardado()], [2, true], 'Deshacer lo devuelve');
    await pg.locator('.ej-cambia').first().tap(); igual(await mostrar.count(), 0, 'a la vista, la lista no ofrece mostrarlo'); await pg.evaluate(() => act('cambiaNo'));
    await ocultar.tap(); await flechas.nth(1).tap(); igual(await pg.evaluate(() => [S.cambia, S.si, S.exInfo, conAyuda('cambiar')]), [1, 1, null, false], 'las flechas abren los reemplazos de su ejercicio, no la ficha ni el mensaje');
    await mostrar.tap(); igual([await van(), await guardado(), await pg.evaluate(() => S.cambia)], [2, true, null], 'desde la lista se vuelve a mostrar');
    await pg.evaluate(() => act('jump', 0)); await ocultar.tap(); await pg.evaluate(() => act('guiaNivel', 'principiante')); igual(await pg.evaluate(() => conAyuda('cambiar')), false, 'elegir la experiencia no lo vuelve a mostrar');
    await pg.evaluate(() => render()); await pg.locator('.ej-fila .opt').first().tap(); await pg.locator('[data-a="exInfoCambia"]').tap();
    await cambiarPor(pg);
    igual(await pg.evaluate(() => exIdOf(0) !== 'press_banca_barra' && EX[exIdOf(0)].g === 'press_plano'), true, 'oculto, igual se cambia');
  },
  async 'tocar la animación siempre abre el detalle del ejercicio'({ pg }) {
    const abrir = oculto => pg.evaluate(oculto => { if (S.home !== false) act('empLibre'); S.busy = {}; S.exInfo = null; S.guia = { ...S.guia, cambiar: !oculto }; DAY.length = 0; DAY.push(nuevoSlot('press_banca_barra'), nuevoSlot('curl_barra')); S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); }, oculto);
    const toca = async n => { await pg.locator(`[data-slot="${n}"] .ej-fila .opt`).first().tap(); return pg.evaluate(() => [S.exInfo, document.querySelector('.exi h2')?.textContent === EX[S.exInfo]?.n]); };
    for (const oculto of [false, true]) for (const [n, id] of [[0, 'press_banca_barra'], [1, 'curl_barra']]) { await abrir(oculto); igual(await toca(n), [id, true], `${id}, botón ${oculto ? 'oculto' : 'a la vista'}`); }
    await abrir(false); await pg.evaluate(() => act('busy')); igual(await pg.evaluate(() => S.busy.press_banca_barra), true, 'marcado ocupado');
    igual(await toca(0), ['press_banca_barra', true], 'ocupado, también abre');
  },
  // Al tocar un sustituto se explica qué es igual y qué cambia, con estudios (Franco 2026-12-28): app/porque.js y data/estudios.json
  async 'tocar un sustituto lo compara de una mirada: movimiento, músculos y pocas palabras'({ pg }) {
    // en todos los pares que la app puede sugerir: dice si el movimiento y los músculos son iguales, y se lee rápido (Franco 2026-12-28: «no quiero que tenga tanto texto»)
    igual(await pg.evaluate(() => { const caja = document.createElement('div'); return Object.keys(EX).flatMap(id => { const d = { alts: [id] }; return [...sugAlts(d, 9), ...sugCerca(d, 9).ids].filter(x => {
      caja.innerHTML = porqueHtml(id, x).replace(/<details[\s\S]*<\/details>|<svg[\s\S]*?<\/svg>/g, '');
      const v = [...caja.querySelectorAll('.pq-crit b')].map(i => i.textContent); return v.length < 5 || (v[1] === 'Igual') !== !musCuenta(EX[id], EX[x]).distintos || /undefined|NaN|null/.test(caja.innerHTML) || caja.textContent.trim().split(/\s+/).length > 115;
    }).map(x => `${id} y ${x}`); }); }), [], 'pares que no cuadran o con mucho texto');
    igual(await pg.evaluate(() => [['gemelos_sentado', 'gemelos_de_pie'], ['gemelos_sentado', 'gemelos_smith'], ['press_banca_barra', 'press_banca_mancuernas'], ['press_banca_barra', 'press_banca_maquina']].map(x => estudioDe(...x))),
      ['kinoshita2023', null, null, 'schanke2012'], 'un estudio solo si midió justo esos dos');
    // el número sale al derecho en los dos sentidos: 79 de 100 es 21 % menos, y al revés 27 % más
    igual(await pg.evaluate(() => [['press_banca_barra', 'press_banca_maquina'], ['press_banca_maquina', 'press_banca_barra']].map(([a, b]) => { const c = document.createElement('div'); c.innerHTML = estudioHtml(estudioDe(a, b), a, b); return [c.querySelector('.pq-est > b').textContent.replace(/\u00a0/g, ' '), ...[...c.querySelectorAll('p b')].map(x => x.textContent)]; })),
      [['El pecho trabajó un 21 % menos que en press de banca con barra', '100', '79'], ['El pecho trabajó un 27 % más que en press de pecho en máquina', '100', '127']], 'literal y con números');
    await pg.setViewportSize({ width: 320, height: 568 });
    await pg.evaluate(() => { act('empLibre'); DAY.length = 0; DAY.push(nuevoSlot('press_banca_barra')); S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); act('cambia', '0'); });
    const filas = pg.locator('.cambia-sheet [data-a="cambiaVe"]'), n = await filas.count(); await filas.first().tap();
    const id = await filas.first().getAttribute('data-v');
    igual(await pg.evaluate(id => { const d = document.querySelector('.cambia-det'), s = d.closest('.sheet'); return [exIdOf(0), d.querySelector('.pq-tit').textContent === `${Parecido.parecido(EX.press_banca_barra, EX[id])}\u00a0% parecidoa ${EX.press_banca_barra.n}`, s.scrollWidth <= s.clientWidth, d.querySelector('details').open, d.querySelectorAll('.pq-dos figure img').length, d.querySelectorAll('.pq-dos .bf-fig').length]; }, id), ['press_banca_barra', true, true, false, 2, 4], 'explica sin cambiar todavía');
    await pg.locator('.cambia-det .pq-tit').tap(); igual(await pg.locator('.cambia-det').count(), 1, 'tocar el texto no lo cierra');
    await pg.locator('.cambia-sheet [data-v="press_banca_maquina"]').tap(); const a = pg.locator('.cambia-det .pq-est a');
    igual([await a.getAttribute('target'), /^https:/.test(await a.getAttribute('href')), (await a.boundingBox()).height >= 44], ['_blank', true, true], 'el estudio se abre aparte y cabe el dedo');
    // se abre de a uno, y el que tocas se queda bajo el dedo aunque se cierre el de arriba
    await filas.nth(n - 1).scrollIntoViewIfNeeded(); const y = (await filas.nth(n - 1).boundingBox()).y; await filas.nth(n - 1).tap(); await espera(100);
    igual([await pg.locator('.cambia-det').count(), Math.abs((await filas.nth(n - 1).boundingBox()).y - y) <= 2], [1, true], 'uno a la vez, sin saltar');
    await filas.nth(n - 1).tap(); igual(await pg.locator('.cambia-det').count(), 0, 'otro toque lo cierra');
    await cambiarPor(pg); igual(await pg.evaluate(id => [exIdOf(0) === id, S.cambia], id), [true, null], 'y el botón cambia');
    // en la ficha de un sustituto abierta desde otro ejercicio, la misma explicación
    await pg.evaluate(() => { act('exVer', 'gemelos_sentado'); }); igual(await pg.locator('.exa .pq').count(), 0, 'la primera ficha no se compara con nada');
    await pg.evaluate(() => act('exVerSus', 'gemelos_de_pie')); igual(/67\s% parecido[\s\S]*a Gemelos sentado[\s\S]*1,7[\s\S]*12,4/.test(await pg.locator('.exa .pq').innerText()), true, 'la del sustituto, sí');
  },
  // Sustitutos con el mismo movimiento (Franco 2026-12-27): data/sustitutos.json y docs/sustitutos.md
  async 'los sustitutos hacen el mismo movimiento y no son la misma máquina'({ pg }) {
    const sug = id => pg.evaluate(id => sugAlts({ alts: [id] }, 3), id), hay = async (id, si, no) => { const x = await sug(id); igual([si.filter(i => !x.includes(i)), no.filter(i => x.includes(i))], [[], []], `${id}: ${x}`); };
    await hay('peso_muerto_rumano', ['rumano_mancuernas'], ['hip_thrust', 'extension_espalda']);
    await hay('hip_thrust', ['hip_thrust_maquina'], ['rumano_mancuernas', 'rumano_smith']);
    await hay('gemelos_de_pie', ['gemelos_smith'], ['gemelos_sentado', 'gemelos_sentado_mancuerna']);
    await hay('prensa', ['hack_smith'], ['extension_cuadriceps', 'prensa_horizontal']);
    await hay('press_banca_barra', ['press_banca_mancuernas', 'press_banca_maquina'], ['flexiones_pared', 'press_cerrado_barra']);
    await hay('jalon_pecho', ['jalon_arrodillado'], ['muscle_up', 'dominada_arquera']);
    await hay('sentadilla', ['sentadilla_smith', 'sentadilla_frontal'], ['prensa', 'hack_smith']);
    igual(await pg.evaluate(() => Object.keys(EX).filter(id => { const a = EX[id]; return sugAlts({ alts: [id] }, 9).some(x => ![a.g, ...(CERCA[a.g]?.f || [])].includes(EX[x].g) || Parecido.exacto(a, EX[x]) < Parecido.BUENO || EX[x].dif && !a.dif); })), [], 'ninguno baja de 70 % ni se sale de su familia o las parecidas');
    igual(await pg.evaluate(() => Object.keys(EX).filter(id => { const s = sugAlts({ alts: [id] }, 9).filter(x => !mismaMaquina(EX[id], EX[x])); return s.some((x, i) => i && ordenPar(id, x) < ordenPar(id, s[i - 1])); })), [], 'siempre del más al menos parecido');
    const orden = async (id, ids) => igual(await sug(id), ids, `orden de ${id}`);
    await orden('sentadilla', ['sentadilla_smith', 'sentadilla_frontal', 'sentadilla_zercher']);
    await orden('press_cerrado_mancuernas', ['press_cerrado_barra', 'press_cerrado_smith', 'press_suelo_mancuernas']);
    igual(await pg.evaluate(() => sugAlts({ alts: ['plancha'] }, 3)[0]), 'bicho_muerto', 'plancha: antes el quieto que los escaladores');
    // Una prensa guardada en la rutina quedaba sobre la Smith para la sentadilla (Francois 2026-12-29): van todos juntos por parecido
    igual(await pg.evaluate(() => { act('empLibre'); DAY.length = 0; DAY.push(nuevoSlot('sentadilla')); DAY[0].alts = ['sentadilla', 'prensa', 'sentadilla_mancuernas']; S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); act('cambia', '0'); return [[...document.querySelectorAll('.cambia-sheet .alts')].map(b => [...b.querySelectorAll('[data-a="cambiaVe"]')].map(x => `${x.dataset.v} ${x.querySelector('.alt-par').innerText.replace(/\s+/g, ' ')}`)), DAY[0].alts]; }),
      [[['sentadilla_smith 91 %', 'sentadilla_frontal 88 %', 'sentadilla_mancuernas 87 % en tu rutina'], ['sentadilla_banda 78 %'], ['prensa 49 % en tu rutina']], ['sentadilla', 'prensa', 'sentadilla_mancuernas']], 'los míos y los sugeridos, juntos y en orden');
    // en todos los ejercicios, con cualquier reemplazo guardado, nada menos parecido queda más arriba
    igual(await pg.evaluate(() => { const ids = Object.keys(EX), mal = []; ids.forEach((id, i) => { DAY[0].alts = [id, ids[(i * 7 + 3) % ids.length], ids[(i * 13 + 5) % ids.length]].filter((x, j, l) => l.indexOf(x) === j); S.alt = {}; const c = document.createElement('div'); c.innerHTML = cambiaSheet(); const xs = [...c.querySelectorAll('[data-a="cambiaVe"]')].map(x => x.dataset.v).filter(x => !mismaMaquina(EX[id], EX[x])); if (xs.some((x, j) => j && ordenPar(id, x) < ordenPar(id, xs[j - 1]) - 1e-9)) mal.push(id); }); return mal; }), [], 'orden en los 361');
    // el jalón con banda se parece más en el gesto que las dominadas, pero cuesta subirle el peso: va en su grupo, después (Francois 2026-12-29)
    igual(await pg.evaluate(() => { const ver = alts => { DAY[0].alts = alts; S.alt = {}; const c = document.createElement('div'); c.innerHTML = cambiaSheet(); return [...c.querySelectorAll('.alts')].map(b => [...b.querySelectorAll('[data-a="cambiaVe"]')].map(x => x.dataset.v)); }; return [ver(['jalon_pecho']), ver(['jalon_banda']).flat().includes('jalon_pecho')]; }),
      [[['jalon_arrodillado', 'dominadas', 'dominadas_asistidas', 'dominadas_banda'], ['jalon_banda']], true], 'jalón: la banda después de las dominadas');
    // pocos iguales: se ofrecen parecidos aparte, y dice qué cambia; con ninguno, también lo dice
    const hoja = id => pg.evaluate(id => { act('empLibre'); S.cambia = null; DAY.length = 0; DAY.push(nuevoSlot(id)); S.home = false; S.tab = 'hoy'; S.si = 0; S.alt = {}; S.draft = makeDraft(0); render(); act('cambia', '0'); return document.querySelector('.cambia-sheet').innerText; }, id);
    igual(/Parecidos, no iguales\s+Sostienes el cuerpo y cuesta más graduarlo\./.test(await hoja('extension_cuadriceps')), true, 'parecidos con su diferencia');
    igual((await hoja('press_banca_barra')).includes('Parecidos'), false, 'con sustitutos de verdad no salen parecidos');
    igual((await hoja('rotacion_interna_polea')).includes('Ningún otro ejercicio hace este mismo movimiento.'), true, 'sin sustitutos lo dice');
  },
  async 'cambiar ejercicio sin reemplazos: sugiere parecidos y deja buscar cualquiera'({ pg }) {
    await pg.evaluate(() => { act('empLibre'); act('addToday', ''); act('pickEx', 'press_banca_barra'); }); await hasta(() => pg.evaluate(() => !S.home && !!document.querySelector('.ej-cambia')), 'entrar');
    igual(await pg.locator('.slot-line').innerText(), '1. Press de banca con barra', 'título'); await pg.locator('.ej-cambia').tap();
    const id = await pg.evaluate(() => document.querySelector('.cambia-sheet [data-a="cambiaVe"]').dataset.v); igual(await pg.evaluate(id => EX[id].p[0] === EX.press_banca_barra.p[0], id), true, 'mismo músculo');
    await cambiarPor(pg); igual(await pg.evaluate(() => [exIdOf(0), DAY.length, document.querySelector('.slot-line').textContent.trim() === `1. ${exOf(0).n}`, document.querySelector('.cap-n').textContent]), [id, 1, true, 'En vez de Press de banca con barra'], 'puesto');
    await pg.locator('.ej-cambia').tap(); await pg.locator('.cambia-sheet [data-a="cambiaMas"]').tap(); igual(await pg.evaluate(() => S.pick), 'alt', 'la lista completa');
    await pg.evaluate(() => act('pickEx', 'flexiones')); igual(await pg.evaluate(() => [exIdOf(0), S.pick, S.cambiaPick ?? null]), ['flexiones', null, null], 'el elegido queda puesto');
    // con el máximo de opciones no se cae
    await pg.evaluate(() => { DAY[0].alts = Object.keys(EX).slice(0, 4); S.alt[0] = 0; render(); act('cambia', '0'); }); igual(await pg.locator('.cambia-sheet [data-a="cambiaVe"]').count(), 3, 'tres'); await pg.locator('.cambia-sheet [data-a="cambiaMas"]').tap(); igual(await pg.evaluate(() => S.altSheet), true, 'a editarlas');
  },
  // Entrenamiento rápido (Franco 2026-12-27)
  async 'entrenamiento rápido: un toque para empezar, sin A, B ni C, y se descarta sin dejar rastro'({ pg, s }) {
    await pg.evaluate(() => act('tab', 'hoy')); await hasta(() => pg.evaluate(() => !S.irRutina), 'llegar');
    const n = await pg.evaluate(() => RUT.filter(r => !interna(r)).length);
    await pg.locator('main [data-a="empLibre"]').tap(); await hasta(() => pg.evaluate(() => !S.home && !!document.querySelector('.ses-vacia')), 'entrar');
    igual(await pg.evaluate(() => [document.querySelectorAll('main .btn.primary').length, document.querySelectorAll('.vacio-card').length, /terminada|slot/i.test(document.querySelector('main').textContent)]), [1, 0, false], 'una sola cosa que hacer');
    await pg.locator('.ses-vacia [data-a="addToday"]').tap(); igual(await pg.evaluate(() => S.pick), 'today', 'abre la lista de ejercicios');
    await pg.evaluate(() => act('pickEx', 'press_banca_barra')); igual(await pg.evaluate(() => [DAY.length, !!document.querySelector('.cur-card .setlist')]), [1, true], 'listo para anotar');
    // sin series: ofrece quedarse con los ejercicios
    await pg.locator('main .ses-descartar').tap(); igual(await pg.evaluate(() => [...document.querySelectorAll('.sheet .btn')].map(b => b.dataset.a)), ['libSinSeries', 'sesBorrarSi', 'finNo'], 'pregunta');
    await espera(750); await pg.locator('.sheet [data-a="sesBorrarSi"]').tap(); igual(await pg.evaluate(() => [RUT.some(r => r.libre), !!S.startAt, S.home, RUT.filter(r => !interna(r)).length]), [false, false, true, n], 'descartado');
    igual(await pg.evaluate(() => !!localStorage.getItem(claveSes())), false, 'no vuelve al abrir la app');
    await pg.evaluate(() => { act('empLibre'); act('addToday', ''); act('pickEx', 'press_banca_barra'); act('finPedir'); act('libSinSeries'); });
    igual(await pg.evaluate(() => { const r = RUT.filter(r => !interna(r)).pop(); return [RUT.filter(r => !interna(r)).length, r.slots.map(d => d.alts[0]), !!S.startAt]; }), [n + 1, ['press_banca_barra'], false], 'o se guarda como rutina');
    await hasta(() => s.T.rutinas.size === n + 1, 'subir la rutina');
  },
  async 'un entrenamiento en curso se puede borrar siempre: con series, en pausa y desde la lista'({ pg, s }) {
    const antes = new Set(s.T.series.keys()), ses = new Set(s.T.sesiones.keys());
    const vivas = (t, a) => [...t.values()].filter(x => !a.has(x.id) && !x.borrado).length, n = await pg.evaluate(() => RUT.filter(r => !interna(r)).length);
    // rápido, con una serie y en pausa
    await pg.evaluate(() => { act('empLibre'); act('addToday', ''); act('pickEx', 'press_banca_barra'); }); await marcar(pg, { w: 40, r: 8 }); await hasta(() => vivas(s.T.series, antes) === 1, 'subir');
    await pg.evaluate(() => act('sw')); igual(await pg.evaluate(() => !!S.pausedAt), true, 'en pausa');
    await pg.locator('main .ses-descartar').tap(); await pg.evaluate(() => act('sesBorrarSi')); igual(await pg.evaluate(() => S.logs.length), 1, 'un doble toque no lo borra');
    await espera(750); await pg.locator('.sheet [data-a="sesBorrarSi"]').tap();
    igual(await pg.evaluate(() => [S.logs.length, !!S.startAt, S.home, RUT.some(r => r.libre), !!localStorage.getItem(claveSes())]), [0, false, true, false, false], 'borrado');
    await hasta(() => vivas(s.T.series, antes) === 0 && vivas(s.T.sesiones, ses) === 0, 'borrar también en la nube');
    // el de una rutina, desde el ■ de la lista: la rutina queda igual
    const largo = await pg.evaluate(() => RUT[0].slots.length); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar'); await marcar(pg, { w: 40, r: 8 });
    await pg.evaluate(() => act('tab', 'hoy')); await hasta(() => pg.evaluate(() => S.home && !S.irRutina), 'lista'); await pg.locator('.rut-stop').first().tap();
    await pg.locator('.sheet [data-a="sesBorrar"]').tap(); await espera(750); await pg.locator('.sheet [data-a="sesBorrarSi"]').tap();
    igual(await pg.evaluate(() => [S.logs.length, !!S.startAt, RUT.filter(r => !interna(r)).length, RUT[0].slots.length]), [0, false, n, largo], 'la rutina sigue');
    await hasta(() => vivas(s.T.series, antes) === 0 && vivas(s.T.sesiones, ses) === 0, 'sin rastro en la nube');
    await pg.evaluate(() => cola); await pg.reload(); await pg.waitForSelector('nav.tabs'); await espera(600); igual(await pg.evaluate(() => [S.logs.length, !!S.startAt]), [0, false], 'no vuelve al abrir la app');
  },
  async 'el aviso de instalar no tapa la pausa ni el ■ al entrenar'({ pg }) {
    await pg.evaluate(() => WG_INSTALAR.abrir()); await espera(500); const ve = () => pg.evaluate(() => { const c = document.querySelector('.inst'); return !!c && getComputedStyle(c).display !== 'none'; });
    igual(await ve(), true, 'sale en Inicio'); await pg.evaluate(() => act('empLibre')); await hasta(() => pg.evaluate(() => !S.home), 'entrar'); igual(await ve(), false, 'entrenando se esconde');
    await pg.evaluate(() => act('tab', 'inicio')); await espera(200); igual(await ve(), true, 'y vuelve al salir');
  },
  async 'entrenamiento rápido: no se pierde al cerrar la app y se guarda como rutina al terminar o después'({ pg, s }) {
    const abrir = async () => { await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => !DB.estado().sincronizando && HIST.length > 0), 'abrir'); };
    const propias = () => pg.evaluate(() => RUT.filter(r => !interna(r)).length), n = await propias();
    const anotar = async ids => { await pg.evaluate(ids => { act('empLibre'); ids.forEach(id => { act('addToday', ''); act('pickEx', id); }); }, ids); await marcar(pg, { w: 40, r: 8 }); };
    // a medio camino se cierra la app: sigue en curso con sus ejercicios y series
    await anotar(['press_banca_barra', 'curl_martillo']); await pg.evaluate(() => guardarTodo()); await pg.reload(); await abrir();
    igual(await pg.evaluate(() => [!!RUT[S.rut].libre, RUT[S.rut].slots.length, S.logs.length]), [true, 2, 1], 'sigue tras recargar');
    // con una serie de más, la rutina queda con las que se hicieron
    await pg.evaluate(() => { useDay(S.rut); S.extra = { 0: 1 }; act('finish'); }); await pg.locator('.sheet [data-a="libGuardarNo"]').first().tap({ position: { x: 5, y: 5 } }).catch(() => {});
    await pg.evaluate(() => act('libGuardarNo')); igual(await propias(), n, 'cerrar el aviso no guarda');
    await pg.locator('main [data-a="libPedir"]').tap(); await pg.fill('#libNombre', 'Mi primera'); await pg.locator('[data-a="libGuardarSi"]').tap();
    igual(await pg.evaluate(() => { const r = RUT.find(r => r.name === 'Mi primera'); return [r.slots.map(d => [d.alts[0], d.sets]), !!r.libre, document.querySelectorAll('main [data-a="libPedir"]').length]; }), [[['press_banca_barra', 4], ['curl_martillo', 3]], false, 0], 'guardada desde el resumen');
    // la última hecha sin rutina: la de ejemplo de hoy es de las 8:10, y antes de esa hora quedaba después en la lista
    // se cierra la app sin guardarlo: queda en Entrenamientos anteriores
    await pg.evaluate(() => act('pagCerrar')); const antes = new Set(s.T.series.keys()); await anotar(['press_banca_barra']); await pg.evaluate(() => { act('finish'); }); await hasta(() => nuevas(s, antes).length === 1, 'subir'); await pg.evaluate(() => cola);
    await pg.reload(); await abrir(); igual(await propias(), n + 1, 'todavía sin guardar');
    await pg.evaluate(() => CUENTA_ACC.hsAbrir(HIST.filter(h => NOMBRES_LIBRE.includes(h.nombre)).at(-1).id)); await pg.locator('main [data-a="libPedir"]').tap(); await pg.fill('#libNombre', 'La de ayer'); await pg.locator('[data-a="libGuardarSi"]').tap();
    igual(await pg.evaluate(() => [RUT.find(r => r.name === 'La de ayer').slots.map(d => [d.alts, d.sets]), document.querySelectorAll('main [data-a="libPedir"]').length]), [[[['press_banca_barra'], 1]], 0], 'guardada después');
    await hasta(() => [...s.T.rutinas.values()].some(r => r.nombre === 'La de ayer'), 'subir la rutina'); const id = [...s.T.rutinas.values()].find(r => r.nombre === 'La de ayer').id;
    await hasta(() => [...s.T.sesiones.values()].some(x => x.rutina_id === id), 'la sesión queda unida a su rutina');
    await pg.reload(); await abrir(); await pg.evaluate(() => CUENTA_ACC.hsAbrir(HIST.find(h => RUT[h.k]?.name === 'La de ayer').id)); igual(await pg.locator('[data-a="libPedir"]').count(), 0, 'no se ofrece dos veces');
    // un entrenamiento de una rutina no lo ofrece
    await pg.evaluate(() => CUENTA_ACC.hsAbrir(HIST[0].id)); igual(await pg.locator('[data-a="libPedir"]').count(), 0, 'solo sin rutina');
  },
  async 'el RIR no viene puesto: al marcar se elige con un toque y el % no inventa avance'({ pg, s }) {
    const antes = new Set(s.T.series.keys());
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await pg.evaluate(() => { EX[exIdOf(0)].last = { w: 70, ws: [70, 70, 70], r: [8, 8, 8], rir: [1, 1, 1] }; S.pre = { '0-0': { w: 70, r: 8, ex: exIdOf(0), seg: false } }; S.draft = makeDraft(0); render(); });
    const ver = () => pg.evaluate(() => [S.logs.map(l => [l.w, l.r, l.rir]), document.querySelectorAll('.rir-pide button').length, document.querySelector('.cur-card .sl-row.cur .pct-box')?.textContent]);
    igual(await pg.evaluate(() => [...document.querySelectorAll('.cur-card [data-f="rir"]')].map(c => [c.value, /^(0|1-2)$/.test(c.placeholder)])), [['', true], ['', true], ['', true]].slice(0, await pg.evaluate(() => nS(0))), 'las casillas parten vacías, con la meta de guía');
    // con todo anotado el número es un botón ✓, y solo se destaca una serie en toda la rutina (Francois 2026-12-30)
    const listo = () => pg.evaluate(() => { const b = document.querySelector('.cur-card .chk.cur'); return [getComputedStyle(b.querySelector('svg')).display !== 'none', b.offsetWidth >= 36]; });
    const destacadas = () => pg.evaluate(() => [...document.querySelectorAll('main .sl-row.cur')].filter(f => getComputedStyle(f.querySelector('.cell')).boxShadow !== 'none').map(f => +f.closest('[data-slot]').dataset.slot));
    igual([await listo(), await destacadas()], [[false, false], [0]], 'falta el RIR: sigue el número');
    await pg.locator('.cur-card .sl-row.cur [data-f="rir"]').pressSequentially('2'); igual(await listo(), [true, true], 'con el RIR escrito, sin salir de la casilla');
    await pg.locator('.cur-card .sl-row.cur [data-f="rir"]').fill(''); igual(await listo(), [false, false], 'si lo borra, vuelve el número');
    if (await pg.locator('[data-slot="1"] .sl-row.cur [data-f="r"]').count()) { await pg.locator('[data-slot="1"] .sl-row.cur [data-f="r"]').tap(); await pg.evaluate(() => document.activeElement.blur()); igual(await destacadas(), [1], 'al tocar otro ejercicio se destaca ese'); await pg.locator('[data-slot="0"] .sl-row.cur [data-f="r"]').tap(); await pg.evaluate(() => document.activeElement.blur()); await espera(100); }
    igual(await ver(), [[], 0, '0%'], 'lo mismo que la vez anterior no es avance'); await pg.locator('.cur-card .chk.cur').tap();
    igual(await ver(), [[], 4, '0%'], 'sin RIR no se marca: lo pregunta'); igual(await pg.evaluate(() => [...document.querySelectorAll('.rir-pide button')].every(b => b.getBoundingClientRect().height >= 44)), true, 'botones de 44');
    // con la serie justo sobre las pestañas, las opciones quedan a la vista
    await pg.evaluate(() => { S.rirPide = null; render(); const c = document.querySelector('.cur-card .sl-row.cur'); pagMover(c.getBoundingClientRect().bottom - document.querySelector('nav.tabs').getBoundingClientRect().top + 4); }); await pg.locator('.cur-card .chk.cur').tap(); await espera(100);
    igual(await pg.evaluate(() => document.querySelector('.rir-pide').getBoundingClientRect().bottom <= document.querySelector('nav.tabs').getBoundingClientRect().top), true, 'no quedan bajo las pestañas');
    await pg.locator('.rir-pide [data-v="1"]').tap(); let v = await ver(); igual([v[0], v[1]], [[[70, 8, 1]], 0], 'un toque la registra');
    // escrito en la casilla no se pregunta
    await pg.fill('.cur-card .sl-row.cur [data-f="rir"]', '3'); await pg.locator('.cur-card .chk.cur').tap(); v = await ver(); igual([v[0].at(-1)[2], v[1]], [3, 0], 'escrito a mano');
    // drop set: pregunta y después sigue con la bajada
    await pg.evaluate(() => { act('addSet'); act('dropNow'); }); igual((await ver())[1], 4, 'el drop set también lo pregunta'); await pg.locator('.rir-pide [data-v="0"]').tap();
    igual(await pg.evaluate(() => [S.logs.at(-1).rir, S.logs.at(-1).drops.length]), [0, 1], 'y agrega la bajada');
    await hasta(() => nuevas(s, antes).length === 4, 'subir'); igual(nuevas(s, antes).filter(f => !f.drop_de).map(f => f.rir).sort(), [0, 1, 3], 'en la nube');
  },
  async 'un ejercicio nuevo parte sin kilos y los pide; con el cuerpo parte en 0'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const con = id => pg.evaluate(id => { EX[id].last = null; DAY[0].alts[0] = id; S.alt[0] = 0; S.logs = []; S.pre = {}; S.si = 0; S.msg = null; S.draft = makeDraft(0); render(); return [...document.querySelectorAll('[data-slot="0"] [data-f="w"]')].map(c => [c.value, c.placeholder]).slice(0, 2); }, id);
    igual(await con('press_inclinado_smith'), [['', 'kg'], ['', 'kg']], 'vacías'); await pg.locator('.cur-card .chk.cur').tap();
    const pide = () => pg.evaluate(() => [S.logs.length, document.querySelector('.sl-swipe[data-row="0"] + .cell-mal')?.textContent, document.activeElement.dataset.f, document.activeElement.dataset.set, !!document.querySelector('.rir-pide')]);
    igual(await pide(), [0, 'Faltan los kilos. Si fue sin peso, escribe 0.', 'w', '0', false], 'no guarda 0 kg, lo dice bajo la serie y lleva a la casilla');
    igual(await pg.evaluate(() => { document.activeElement.blur(); S.pesosIniciales.press_inclinado_smith = 20; S.draft = makeDraft(0); render(); const x = [document.querySelectorAll('.cell-mal').length, document.querySelector('.cur-card .sl-row.cur [data-f="w"]').value]; delete S.pesosIniciales.press_inclinado_smith; S.draft = makeDraft(0); render(); return x; }), [0, '20'], 'se va si eliges el peso inicial');
    await pg.locator('.cur-card .chk.cur').tap(); igual((await pide())[2], 'w', 'vuelve a la casilla');
    await pg.keyboard.type('42,5'); await pg.locator('.cur-card .chk.cur').tap(); await pg.locator('.rir-pide [data-v="2"]').tap();
    igual(await pg.evaluate(() => [S.logs.map(l => [l.w, l.rir]), document.querySelector('[data-slot="0"] .sl-row.cur [data-f="w"]').value]), [[[42.5, 2]], '42.5'], 'y la que sigue parte con ellos');
    igual((await con('flexiones'))[0][0], '0', 'sin equipo parte en 0');
    await con('press_inclinado_smith'); await pg.fill('.cur-card .sl-row.cur [data-f="w"]', '0'); await pg.locator('.cur-card .chk.cur').tap(); await pg.locator('.rir-pide [data-v="2"]').tap(); igual(await pg.evaluate(() => S.logs.map(l => l.w)), [0], 'un 0 escrito a propósito vale');
  },
  async 'escribir en una casilla reemplaza lo que había, y un número imposible no se guarda'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg, { w: 40, r: 10 });
    await pg.evaluate(() => { Object.assign(S.draft, { w: 40, r: 10, rir: 2 }); render(); });
    const c = f => `.cur-card .sl-row.cur [data-f="${f}"]`, elegido = () => pg.evaluate(() => { const e = document.activeElement; return e.value.slice(e.selectionStart, e.selectionEnd); });
    await pg.locator(c('r')).tap(); await espera(60); igual(await elegido(), '10', 'al tocarla queda elegida'); await pg.keyboard.type('11'); igual(await pg.inputValue(c('r')), '11', 'reemplaza');
    // al redibujar mientras escribes no se vuelve a elegir: la próxima tecla se comería lo escrito
    await pg.evaluate(() => render()); await espera(60); igual([await pg.inputValue(c('r')), await elegido()], ['11', ''], 'al redibujar conserva el cursor');
    const malo = () => pg.evaluate(() => [S.logs.length, document.querySelector('.cell-mal')?.textContent || '', [...document.querySelectorAll('.cell[aria-invalid]')].map(x => x.value)]);
    await pg.fill(c('r'), '1110'); await pg.locator('.cur-card .chk.cur').tap(); igual(await malo(), [1, 'Las repeticiones van de 1 a 100.', ['1110']], 'no se marca y dice por qué');
    igual(await pg.evaluate(() => document.querySelector('.cur-card .sl-row.cur .pct-box')?.textContent), '', 'ni muestra un avance de mentira');
    await pg.fill(c('r'), '11'); await pg.locator('.cur-card .chk.cur').tap(); igual([await malo(), await pg.evaluate(() => S.logs.at(-1).r)], [[2, '', []], 11], 'corregido, se marca');
    // pasando a otra casilla se ve al tiro, y vale también para lo ya marcado y las bajadas
    const hecha = '[data-slot="0"] .sl-row.done [data-set="0"][data-f="w"]'; await pg.fill(hecha, '4040'); await pg.focus('[data-slot="0"] [data-set="0"][data-f="r"]'); igual(await malo(), [2, 'El peso puede ser hasta 1000 kg.', ['4040']], 'en una marcada');
    igual(await pg.evaluate(() => S.logs[0].w), 40, 'sigue lo de antes'); await pg.fill(hecha, '41'); await pg.evaluate(() => document.activeElement.blur()); await espera(60); igual([await malo(), await pg.evaluate(() => S.logs[0].w)], [[2, '', []], 41], 'y se corrige');
    await pg.evaluate(() => act('dropAdd')); await pg.fill('[data-drop="1,0"][data-f="r"]', '500'); await pg.evaluate(() => document.activeElement.blur()); await espera(60); igual((await malo())[1], 'Las repeticiones van de 1 a 100.', 'en una bajada');
    // y en un entrenamiento anterior
    await pg.evaluate(async () => { act('finSi'); act('pagCerrar'); await CUENTA_ACC.hsAbrir(HIST[0].id); CUENTA_ACC.hsEditar(); }); const hs = '.hs-set [data-f="reps"]', id = await pg.getAttribute(hs, 'data-hs'), eran = await pg.evaluate(id => S.hsVer.series.find(x => x.id === id).reps, id);
    await pg.fill(hs, '999'); await pg.evaluate(() => document.activeElement.blur()); igual([(await malo())[1], await pg.evaluate(id => S.hsVer.series.find(x => x.id === id).reps, id)], ['Las repeticiones van de 1 a 100.', eran], 'en uno anterior');
  },
  async 'un doble toque no borra la serie, y desmarcar o eliminar se puede deshacer'({ pg, s }) {
    const antes = new Set(s.T.series.keys()); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const ver = () => pg.evaluate(() => [logsFor(0).map(l => [l.w, l.r, l.rir]), nS(0), S.restEnd]), aviso = () => pg.evaluate(() => document.querySelector('#avisoBreve')?.textContent || '');
    await pg.evaluate(() => { Object.assign(S.draft, { w: 40, r: 9, rir: 1 }); render(); }); const [x, y] = await centro(pg, '.cur-card .chk.cur');
    await pg.touchscreen.tap(x, y); await espera(120); await pg.touchscreen.tap(x, y); await espera(120); const una = await ver(); igual(una[0], [[40, 9, 1]], 'doble toque'); await espera(700);
    await pg.evaluate(() => act('dropAdd')); await pg.fill('[data-drop="0,0"][data-f="r"]', '5'); await pg.evaluate(() => document.activeElement.blur()); await espera(60); const conDrop = await ver();
    await pg.locator('.cur-card .chk.on').tap(); igual([(await ver())[0], (await ver())[2], await aviso(), await pg.evaluate(() => [S.draft.w, S.draft.r, S.draft.rir])], [[], null, 'Serie desmarcadaDeshacer', [40, 9, 1]], 'desmarcar deja lo anotado');
    await pg.locator('#avisoBreve button').tap(); igual([await ver(), await aviso(), await pg.evaluate(() => S.logs[0].drops.map(d => d.r))], [conDrop, '', [5]], 'vuelve con su bajada y su descanso');
    const vivas = () => nuevas(s, antes).filter(f => !f.borrado).map(f => [f.numero, f.reps]).sort(); await hasta(() => String(vivas()) === '1,5,1,9', 'en la nube no queda borrada');
    // eliminar deslizando, en medio
    await marcar(pg, { w: 40, r: 8 }); await marcar(pg, { w: 40, r: 7 }); const tres = await ver();
    await pg.evaluate(() => { S.swiped = '0-0'; render(); }); await pg.locator('[data-slot="0"] .sl-swipe.open .sl-del').tap(); igual([(await ver())[0].map(l => l[1]), (await ver())[1], await aviso()], [[8, 7], tres[1] - 1, 'Serie eliminadaDeshacer'], 'eliminada');
    await pg.locator('#avisoBreve button').tap(); igual(await ver(), tres, 'vuelve a su lugar'); await hasta(() => String(vivas()) === '1,5,1,9,2,8,3,7', 'con sus números en la nube');
    // el aviso se va al tocar otra cosa
    await espera(700); await pg.locator('[data-slot="0"] .chk.on').last().tap(); igual(await aviso(), 'Serie desmarcadaDeshacer', 'sale'); await pg.locator('[data-slot="0"] [data-a="addSet"]').tap(); igual(await aviso(), '', 'se va');
  },
  async 'el dibujo de parar y de seguir se ve en todos los fondos y acabados'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    const malos = await pg.evaluate(() => {
      const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = (...cs) => { c.clearRect(0, 0, 1, 1); cs.forEach(x => { c.fillStyle = x; c.fillRect(0, 0, 1, 1); }); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
      const luz = p => { const [r, g, b] = p.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, dif = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
      const mal = [], vistos = new Set(), r = document.documentElement, v0 = [r.dataset.theme, r.dataset.acabado]; S.startAt = Date.now();
      for (const pausa of [null, Date.now()]) { S.pausedAt = pausa; render();
        for (const t of ['wood', 'charcoal', 'dark', 'forest', 'light', 'ash']) for (const a of ['vidrio', 'liso']) { r.dataset.theme = t; r.dataset.acabado = a;
          for (const b of document.querySelectorAll('.clock .sw')) { const e = getComputedStyle(b), f = getComputedStyle(r).getPropertyValue('--bg'), k = dif(rgb(f, e.backgroundColor), rgb(f, e.backgroundColor, e.color)); vistos.add(b.className); if (k < 3) mal.push([t, a, b.className, k.toFixed(1)]); } } }
      [r.dataset.theme, r.dataset.acabado] = v0; return [mal, [...vistos].sort()];
    });
    igual(malos, [[], ['sw on', 'sw pausa', 'sw sw-stop']], 'se distingue del círculo (3 a 1)');
  },
  async 'corregir, deslizar para borrar y los drops llegan a la nube'({ pg, s }) {
    const antes = new Set(s.T.series.keys()), casilla = async (sel, v) => { await pg.fill(`[data-slot="0"] ${sel}`, v); await pg.evaluate(() => document.activeElement.blur()); await espera(60); };
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    for (const r of [12, 10, 8]) await marcar(pg, { w: 40, r });
    await casilla('input.cell[data-set="0"][data-f="w"]', '42,5'); await casilla('input.cell[data-set="0"][data-f="r"]', '11'); await casilla('input.cell[data-set="2"][data-f="rir"]', '14');
    await pg.evaluate(() => act('dropAdd')); await casilla('[data-drop="2,0"][data-f="r"]', '6'); await pg.evaluate(() => act('dropAdd')); await pg.evaluate(() => act('dropDel', '2,1'));
    const [x, y] = await centro(pg, '[data-slot="0"] .sl-swipe[data-row="1"]'); await arrastrar(pg, [x, y], [x - 130, y]);
    await pg.click('[data-slot="0"] .sl-swipe[data-row="1"] .sl-del');
    const llegan = () => nuevas(s, antes).filter(f => !f.borrado).map(f => [f.numero, f.peso, f.reps, f.rir, !!f.drop_de]).sort((a, b) => a[4] - b[4] || a[0] - b[0]);
    await hasta(() => nuevas(s, antes).filter(f => f.borrado).length === 2 && llegan().length === 3 && llegan()[1][0] === 2, 'llega lo corregido y lo borrado');
    igual(llegan(), [[1, 42.5, 11, 2, false], [2, 40, 8, 10, false], [3, 32.5, 6, 0, true]], 'series en la nube');
  },
  async 'entrenar entero sin señal se sube completo al volver'({ pg, s }) {
    const antes = new Set(s.T.series.keys()), ses = new Set(s.T.sesiones.keys()), sin = v => pg.context().setOffline(v);
    await sin(true); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    for (const r of [10, 9, 8]) await marcar(pg, { w: 50, r });
    await pg.evaluate(() => { act('undo'); act('next'); }); await marcar(pg, { w: 30, r: 12 }); await pg.evaluate(() => act('finish'));
    await hasta(() => pg.evaluate(() => S.pag === 'resumen'), 'el resumen sin señal'); await espera(500);
    igual([nuevas(s, antes).length, await pg.evaluate(() => DB.estado().pendientes > 0)], [0, true], 'espera en el celular');
    await sin(false);
    const nueva = () => [...s.T.sesiones.values()].filter(f => !ses.has(f.id) && f.fin), vivas = () => nuevas(s, antes).filter(f => !f.borrado);
    await hasta(() => nueva().length === 1 && vivas().length >= 3, 'sube al volver la señal');
    igual(vivas().map(f => [f.sesion_id === nueva()[0].id, f.peso, f.reps]).sort((a, b) => a[2] - b[2]), [[true, 50, 9], [true, 50, 10], [true, 30, 12]], 'series');
  },
  async 'con la nube caída y recargando a la mitad no se pierde nada'({ pg, s }) {
    const antes = new Set(s.T.series.keys()); for (const t of ['sesiones', 'series']) s.ctl.fallar[`POST ${t}`] = 503;
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg, { w: 45, r: 10 }); await espera(400);
    await pg.reload(); await pg.waitForSelector('nav.tabs'); igual(await pg.evaluate(() => S.logs.map(l => [l.w, l.r])), [[45, 10]], 'la serie sigue');
    await marcar(pg, { w: 45, r: 9 }); await pg.evaluate(() => act('finish')); igual(nuevas(s, antes).length, 0, 'nada llegó todavía');
    s.ctl.fallar = {}; await pg.evaluate(() => DB.sincronizar());
    await hasta(() => nuevas(s, antes).length === 2, 'suben las dos'); igual(new Set(nuevas(s, antes).map(f => f.sesion_id)).size, 1, 'en la misma sesión');
  },
  // Franco 2026-12-27: sigue viva aunque se cierre la app; a las 5 horas pregunta y nunca se cierra ni se borra sola
  async 'una sesión olvidada sigue viva y a las 5 horas pregunta: corregir cuánto duró y guardar'({ pg, s }) {
    const ses = new Set(s.T.sesiones.keys()), t = Date.now(), nueva = () => [...s.T.sesiones.values()].find(f => !ses.has(f.id)); await pg.clock.setFixedTime(t);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await pg.clock.setFixedTime(t + 40 * 60e3); await marcar(pg); await hasta(nueva, 'la sesión sube'); await espera(400);
    // la nube simulada no renueva el ingreso: se le da más plazo para que no venza en el salto de dos días
    await pg.evaluate(() => { act('salidaNo'); act('tab', 'inicio'); const p = JSON.parse(localStorage['gym-pase']); p.expires_at += 3 * 864e2; localStorage['gym-pase'] = JSON.stringify(p); });
    const hoja = () => pg.evaluate(() => { const h = document.querySelector('.limite-hoja'); return h && [h.querySelector('.rest-ctl b').textContent, h.querySelector('p').textContent]; });
    await pg.clock.setFixedTime(t + 4.9 * 3600e3); await espera(1200); igual(await hoja(), null, 'antes de las 5 horas no pregunta');
    await pg.clock.setFixedTime(t + 5 * 3600e3 + 1e3); await hasta(hoja, 'la pregunta'); await pg.locator('.limite-hoja .btn[data-a="limiteNo"]').tap(); await espera(1200);
    igual([await hoja(), await pg.evaluate(() => S.logs.length)], [null, 1], 'sigo entrenando');
    // dos días después, abriendo la app de nuevo
    await pg.evaluate(() => guardarTodo()); await pg.clock.setFixedTime(t + 48 * 3600e3); await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(hoja, 'pregunta al abrir');
    const [dur, txt] = await hoja(); igual([dur, /empezaste el .*hace más de 48 horas.*Anotaste 1 serie,/.test(txt), await pg.evaluate(() => S.logs.length)], ['45 min', true, 1], `propone la última serie + 5 min: ${txt}`);
    igual(nueva().fin ?? null, null, 'no se cerró sola');
    await pg.locator('.limite-hoja [data-v="5"]').tap(); await pg.locator('.limite-hoja [data-v="5"]').tap(); igual((await hoja())[0], '55 min', 'se corrige');
    await pg.locator('.limite-hoja [data-a="limiteFin"]').tap(); await hasta(() => nueva().fin, 'sube cerrada'); igual(Math.round((Date.parse(nueva().fin) - Date.parse(nueva().inicio)) / 60e3), 55, 'minutos guardados');
    igual(await pg.evaluate(() => [S.pag, S.finRes.dur, S.logs.length, !!document.querySelector('.ses-barra')]), ['resumen', 55 * 60, 0, false], 'queda en el resumen');
    // retomarla no vuelve a preguntar al tiro
    await pg.locator('[data-a="resRetomar"]').first().tap(); await espera(1300); igual([await hoja(), await pg.evaluate(() => S.logs.length)], [null, 1], 'al retomar');
  },
  async 'la sesión olvidada se puede eliminar desde la pregunta, también en pausa'({ pg, s }) {
    const vivas = () => [...s.T.sesiones.values()].filter(x => !ses.has(x.id) && !x.borrado).length, ses = new Set(s.T.sesiones.keys()), t = Date.now(); await pg.clock.setFixedTime(t);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg); await hasta(() => vivas() === 1, 'subir');
    await pg.evaluate(() => { act('sw'); act('tab', 'progreso'); const p = JSON.parse(localStorage['gym-pase']); p.expires_at += 864e2; localStorage['gym-pase'] = JSON.stringify(p); });
    await pg.clock.setFixedTime(t + 6 * 3600e3); await pg.waitForSelector('.limite-hoja'); await pg.locator('.limite-hoja [data-a="sesBorrar"]').tap();
    await pg.locator('.sheet .btn[data-a="finNo"]').tap(); igual(await pg.evaluate(() => [!!document.querySelector('.limite-hoja'), S.logs.length]), [true, 1], 'arrepentirse vuelve a la pregunta');
    await pg.locator('.limite-hoja [data-a="sesBorrar"]').tap(); await pg.evaluate(() => { S.borraT = 0; }); await pg.locator('.sheet [data-a="sesBorrarSi"]').tap();
    igual(await pg.evaluate(() => [S.logs.length, !!S.startAt, S.tab, !!document.querySelector('.ses-barra, .limite-hoja')]), [0, false, 'progreso', false], 'eliminado sin cambiar de pantalla'); await hasta(() => vivas() === 0, 'borrar en la nube');
  },
  // Franco 2026-12-27: como en Hevy, el entrenamiento en curso se ve en toda la app
  async 'la barra del entrenamiento en curso sale fuera de la sesión, vuelve a ella y deja eliminarlo'({ pg }) {
    const hay = () => pg.evaluate(() => { const b = document.querySelector('.ses-barra:not(.des-barra)'); return b && b.querySelector('.ses-x').textContent.replace(/\s+/g, ' '); }), t = Date.now();
    igual(await hay(), null, 'sin entrenamiento no sale'); await pg.clock.setFixedTime(t); await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar'); igual(await hay(), null, 'dentro de la sesión no sale'); await marcar(pg);
    const n = await pg.evaluate(() => exOf(S.si).n);
    for (const v of ['inicio', 'progreso', 'cuenta']) { await pg.evaluate(v => act('tab', v), v); igual((await hay()).includes(n), true, `en ${v}`); }
    await pg.evaluate(() => { act('salidaNo'); }); await pg.clock.setFixedTime(t + 4207e3); await hasta(async () => /1 h 10 min 7 s/.test(await hay()), 'el tiempo corre'); await pg.evaluate(() => act('salidaNo'));
    // no tapa las pestañas y no se rehace la pantalla solo porque pasa el tiempo
    igual(await pg.evaluate(() => { const b = document.querySelector('.ses-barra').getBoundingClientRect(), m = document.querySelector('nav.tabs').getBoundingClientRect(); return [b.bottom <= m.top, [...document.querySelectorAll('.ses-barra button')].every(x => x.offsetHeight >= 44 && x.offsetWidth >= 44)]; }), [true, true], 'su lugar');
    await pg.evaluate(() => { act('tab', 'inicio'); S.pag = 'fza'; render(); }); igual([!!await hay(), await pg.evaluate(() => { const r = document.querySelector('.ses-barra').getBoundingClientRect(); return innerHeight - r.bottom; })], [true, 10], 'en una página sin pestañas');
    // cerrar y abrir la app
    await pg.evaluate(() => { act('pagCerrar'); guardarTodo(); }); await pg.reload(); await pg.waitForSelector('nav.tabs'); await espera(500); await pg.evaluate(() => { act('salidaNo'); act('tab', 'inicio'); }); igual((await hay()).includes(n), true, 'sigue tras recargar');
    await pg.locator('.ses-ir').tap(); await hasta(() => pg.evaluate(() => S.tab === 'hoy' && !S.home && S.logs.length === 1), 'volver a la sesión'); igual(await hay(), null, 'ya adentro');
    await pg.evaluate(() => act('tab', 'inicio')); await pg.locator('.ses-basura').tap(); igual(await pg.evaluate(() => S.logs.length), 1, 'pregunta antes');
    await espera(750); await pg.evaluate(() => { S.borraT = 0; }); await pg.locator('.sheet [data-a="sesBorrarSi"]').tap(); igual([await hay(), await pg.evaluate(() => [S.logs.length, S.tab])], [null, [0, 'inicio']], 'eliminado');
  },
  async 'recargar conserva la sesión en curso'({ pg }) {
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await marcar(pg); await espera(400);
    await pg.reload(); await pg.waitForSelector('nav.tabs');
    igual(await pg.evaluate(() => [S.tab, S.logs.length]), ['hoy', 1], 'sesión');
  },
  async 'reps con decimales o RIR alto igual suben'({ pg, s }) {
    const antes = new Set(s.T.series.keys());
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión');
    await marcar(pg, { r: 8.5, rir: 12 });
    await hasta(() => nuevas(s, antes).length === 1, 'la serie llega');
    igual(nuevas(s, antes).map(f => [f.reps, f.rir]), [[9, 10]], 'valores');
  },
  async 'una rutina rechazada no frena las series'({ pg, s }) {
    s.ctl.fallar['POST rutinas'] = 400; const antes = new Set(s.T.series.keys());
    await pg.evaluate(async () => {
      await DB.rutinas.guardar({ nombre: 'mala', slots: [] }); const x = await DB.sesiones.iniciar({});
      await DB.series.agregar({ sesion_id: x.id, ejercicio_id: 'sentadilla', numero: 1, peso: 10, reps: 5 }); await DB.sincronizar();
    });
    await hasta(() => nuevas(s, antes).length === 1, 'la serie llega');
    igual(await pg.evaluate(() => DB.estado().pendientes), 1, 'la rutina queda pendiente');
  },
  async 'lo que cambia en otro aparato aparece'({ pg, s }) {
    await pg.click('nav.tabs [data-v="hoy"]');
    const r = [...s.T.rutinas.values()][0];
    s.T.rutinas.set(r.id, { ...r, nombre: 'Cambiada afuera', actualizado_en: new Date().toISOString(), servidor_en: new Date().toISOString() });
    await pg.evaluate(() => act('semVer', '7')); await pg.evaluate(() => DB.sincronizar());
    await hasta(() => pg.evaluate(() => document.body.innerText.includes('Cambiada')), 'el nombre nuevo');
  },
  'un error llega al registro sin datos personales': Object.assign(async ({ pg, s }) => {
    await pg.click('nav.tabs [data-v="hoy"]'); s.ctl.fallar['POST anotar_error'] = 404;
    await pg.evaluate(async () => {
      for (let i = 0; i < 2; i++) setTimeout(() => { null.pecho; }, 0);
      Promise.reject(new Error('No existe "Mi rutina secreta" de ana@correo.cl, peso 83.5 en https://x.cl/?token=abc'));
      setTimeout(() => { const e = new Error('Failed to fetch'); throw e; }, 0);
      await new Promise(r => setTimeout(r, 200)); await DB.sincronizar(); await new Promise(r => setTimeout(r, 300));
    });
    igual([s.ctl.errores.length, await pg.evaluate(() => GYM_ERRORES.leer().length)], [0, 2], 'espera si la base no lo recibe');
    s.ctl.fallar = {}; await pg.evaluate(() => DB.sincronizar());
    await hasta(() => s.ctl.errores.length === 2, 'los errores llegan');
    const t = JSON.stringify(s.ctl.errores), a = s.ctl.errores.find(e => e.mensaje.includes('pecho'));
    igual([a.veces, a.pantalla, a.version], [2, 'hoy', 'prueba-1'], 'datos del error');
    igual(/secreta|ana@|83|token|11111111/.test(t), false, `sin datos personales ${t}`);
    igual(await pg.evaluate(() => GYM_ERRORES.leer().length), 0, 'cola vacía');
  }, { conErrores: true }),
  // la primera lectura del registro se demora: la nube termina de bajar mientras la app todavía está cargando
  'los datos que llegan mientras abre aparecen': Object.assign(async ({ pg }) => {
    igual(await pg.evaluate(() => HIST.length > 10), true, 'historial');
  }, { antes: () => {
    let v; Object.defineProperty(window, 'arrancarApp', { get: () => v, set(f) {
      const leer = window.recargarRegistro; let primera = true;
      window.recargarRegistro = async () => { if (primera) { primera = false; await new Promise(r => setTimeout(r, 1500)); } return leer(); };
      v = f;
    } });
  } }),
  async 'sincronizar no quita el botón bajo el dedo'({ pg }) {
    await pg.click('nav.tabs [data-v="cuenta"]');
    igual(await pg.evaluate(async () => {
      const b = document.querySelector('nav.tabs [data-v=cuenta]'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      await DB.sincronizar(); await new Promise(r => setTimeout(r, 500)); const sigue = b.isConnected;
      b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); return sigue;
    }), true, 'sigue ahí');
  },
  // La nube no tiene columna para el peso corporal ni acepta pesos negativos: van guardados aparte (2026-12-25)
  async 'lastre y ayuda suben en todas las variantes con el peso del cuerpo, y vuelven igual'({ pg, s }) {
    const ids = await pg.evaluate(() => Object.keys(EX).filter(usaCuerpo)); igual(ids.length, 14, 'variantes');
    await pg.evaluate(async ids => {
      const sid = (await DB.sesiones.iniciar()).id;
      let n = 0; for (const id of ids) for (const w of [10, 0, -20]) await DB.series.agregar({ id: crypto.randomUUID(), sesion_id: sid, ejercicio_id: id, numero: ++n, peso: w, reps: 5, rir: 2, peso_corporal_kg: 80 });
    }, ids);
    const suben = () => [...s.T.series.values()].filter(f => ids.includes(f.ejercicio_id) && String(f.aviso_orden).includes('corporal'));
    await hasta(() => suben().length === ids.length * 3, 'subir las 39 series');
  },
  // Plancha, pinza, paseo del granjero y escaladores: segundos, sin RIR (Franco 2026-12-26)
  async 'los ejercicios por tiempo se anotan en segundos, con cronómetro y sin RIR'({ pg, s }) {
    const antes = new Set(s.T.series.keys());
    await pg.evaluate(() => { act('empLibre', 'plancha'); }); await hasta(() => pg.evaluate(() => !S.home && !!document.querySelector('.cur-card .setlist')), 'entrar');
    const cab = () => pg.evaluate(() => [...document.querySelectorAll('.cur-card .sl-h .cells > *')].slice(1).map(e => e.textContent));
    igual([await cab(), await pg.evaluate(() => [S.draft.r, S.draft.rir, document.querySelectorAll('.cur-card [data-f="rir"]').length, document.querySelectorAll('.cur-card .crono').length, !!document.querySelector('.cur-card .drop-now')])], [['Seg', ''], [null, null, 0, 1, false]], 'cabecera y serie que viene, sin meta de fábrica');
    await pg.evaluate(() => { DAY[0].seg = [20, 40]; S.draft = makeDraft(0); render(); });
    // el cronómetro deja los segundos en la casilla y avisa al llegar a la meta
    await pg.evaluate(() => { window.avisos = 0; avisoDescanso = () => { avisos++; }; }); await pg.locator('.cur-card .crono').tap();
    igual(await pg.evaluate(() => { S.crono.at -= 33000; cronoTick(); cronoTick(); return [document.querySelector('.crono-n').textContent, avisos]; }), ['33', 1], 'corriendo');
    await pg.locator('.cur-card .crono').tap(); igual(await pg.evaluate(() => [S.crono, S.draft.r, document.querySelector('.cur-card .sl-row.cur [data-f="r"]').value]), [null, 33, '33'], 'al parar');
    await pg.locator('.cur-card .chk.cur').tap(); igual(await pg.evaluate(() => [S.logs.length, document.querySelectorAll('.sl-dropadd').length]), [1, 0], 'marcada, sin drop set');
    // marcar con el cronómetro corriendo lo para y usa lo medido; escribir a mano manda sobre el cronómetro
    await pg.evaluate(() => { act('crono'); S.crono.at -= 45000; act('log'); act('crono'); }); igual(await pg.evaluate(() => [S.logs.map(l => [l.r, l.rir]), S.restEnd]), [[[33, null], [45, null]], null], 'dos series; medir termina el descanso');
    await pg.locator('.cur-card .sl-row.cur [data-f="r"]').fill('41'); await pg.evaluate(() => document.activeElement.blur()); await espera(100);
    igual(await pg.evaluate(() => [S.crono, S.draft.r]), [null, 41], 'escrito a mano'); await pg.evaluate(() => act('log'));
    igual(await pg.evaluate(() => [S.msg.t, document.querySelector('.cur-card .rec-m')]), ['La próxima vez, más segundos.', null], 'mensaje al llegar a la meta');
    await pg.evaluate(() => act('finSi')); await hasta(() => nuevas(s, antes).length === 3, 'subir'); igual(nuevas(s, antes).map(f => [f.reps, f.rir]).sort(), [[33, null], [41, null], [45, null]], 'en la nube');
    await hasta(() => pg.evaluate(() => EX.plancha.last?.r.length === 3), 'leer la última vez');
    await pg.evaluate(() => { act('pagCerrar'); act('empLibre', 'plancha'); }); await hasta(() => pg.evaluate(() => !S.home && S.logs.length === 0), 'otra vez');
    igual(await pg.evaluate(() => [plan(0).reps, document.querySelector('.cur-card .ant-v').textContent, pctSerie(0, 0, 0, 66, null)]), [[33, 45, 41], '33 s', 100], 'la próxima vez: la marca que hay que pasar');
  },
  async 'lo anotado antes en repeticiones se conserva y no se mezcla con los segundos'({ pg }) {
    igual(await pg.evaluate(() => {
      const x = (id, d, reps, rir, peso) => ({ id: `${id}${d}${reps}`, sesion_id: `s${d}`, ejercicio_id: id, numero: 1, peso, unidad: 'kg', reps, rir, hecha_en: `2026-11-0${d}T10:00:00Z` });
      calcRecords([x('pinza_discos', 1, 50, 1, 10), x('pinza_discos', 2, 30, null, 10), x('pinza_discos', 3, 35, null, 10)], null);
      const r = REC.st.pinza_discos; calcFuerza([x('pinza_discos', 1, 50, 1, 10)], new Date('2026-10-01'));
      EX.pinza_discos.last = { w: 10, ws: [10], r: [12], rir: [2] }; DAY.push(nuevoSlot('pinza_discos')); const si = DAY.length - 1, viejo = plan(si);
      EX.pinza_discos.last = { w: 10, ws: [10], r: [40], rir: [null] }; const sube = plan(si); DAY.pop();
      return [Object.keys(r.reps).sort(), r.fz, r.kgR, r.kgS, REC.ev.map(e => e.t), Object.keys(FZA.ex), serieTxt('pinza_discos', 10, 12, 2), serieTxt('pinza_discos', 10, 40, null), [viejo.w, viejo.reps[0]], [sube.w, sube.reps[0]], kilosMovidos('pinza_discos', 10, 40, null)];
    }), [['10', '10s'], 0, 35, true, [['reps']], [], '10×12', '10×40 s', [10, null], [10, 40], 0], 'récords, textos y peso sugerido: sin meta de segundos no sube solo');
  },
  async 'la meta de segundos se cambia en Editar rutina, aparte de las reps'({ pg }) {
    await pg.evaluate(() => { act('rutEdit', '0'); DAY[0].alts = [DAY[0].alts[0], 'plancha']; act('edOpen', '0'); });
    const et = () => pg.evaluate(() => [...document.querySelectorAll('.card.ed.open .stepper .lab')].map(e => e.textContent));
    igual(await et(), ['Series', 'Reps mín.', 'Reps máx.', 'Seg. mín.', 'Seg. máx.'], 'con alternativas de los dos tipos');
    const reps = await pg.evaluate(() => [...DAY[0].reps]); igual(await pg.evaluate(() => rangoTxt(DAY[0], 'plancha')), 'por tiempo', 'sin meta hasta que la persona la pone');
    await pg.evaluate(() => { DAY[0].seg = [20, 40]; render(); }); await pg.locator('[data-a="edSeg"][data-v="1,5"]').tap(); await pg.locator('[data-a="edSeg"][data-v="0,-5"]').tap();
    igual(await pg.evaluate(() => [DAY[0].seg, DAY[0].reps]), [[15, 45], reps], 'cambia solo los segundos');
    await pg.evaluate(() => { DAY[0].alts = ['plancha']; render(); }); igual([await et(), await pg.evaluate(() => document.querySelector('.card.ed.open .ed-title .small').textContent.split('× ')[1])], [['Series', 'Seg. mín.', 'Seg. máx.'], '15-45 s'], 'solo por tiempo');
  },
  // Cardio: un ejercicio más, en minutos (Francois 2026-12-29)
  async 'el cardio se busca en su zona y se agrega como cualquier ejercicio, en minutos'({ pg }) {
    await pg.evaluate(() => { act('tab', 'hoy'); act('exZona', 'Cardio'); });
    const lista = await pg.evaluate(() => [...document.querySelectorAll('#exLista [data-a="exVer"]')].map(e => e.dataset.v));
    igual([lista.length, lista.every(x => x), await pg.evaluate(() => Object.keys(EX).filter(esCardio).length)], [12, true, 12], 'los 12 en la zona Cardio');
    await pg.evaluate(() => { fil().eq = ['mancuernas']; render(); }); igual(await pg.evaluate(() => !!document.querySelector('#exLista [data-v="trote"]')), true, 'con el equipo en Mancuernas igual se puede trotar'); await pg.evaluate(() => { fil().eq = []; });
    await pg.evaluate(() => { act('exVer', 'trotadora'); }); igual(await pg.evaluate(() => [!!document.querySelector('.exa .exi-l'), !!document.querySelector('.exa-mus')]), [true, false], 'ficha con la técnica y sin músculos');
    await pg.evaluate(() => { act('exAccRutGo', '0'); }); igual(await pg.evaluate(() => { const d = DAY.at(-1); return [d.alts, d.sets, d.min, dosisTxt(d), rutMins([d]) >= 20]; }), [['trotadora'], 1, 20, '20\u00a0min', true], 'en la rutina, 20 minutos');
    await pg.evaluate(() => act('edOpen', String(DAY.length - 1))); const ab = '.card.ed.open ';
    igual(await pg.evaluate(() => document.querySelectorAll('.card.ed.open .stepper').length), 0, 'sin series ni repeticiones');
    await pg.locator(ab + '[data-a="edMin"][data-v="1"]').tap(); igual(await pg.evaluate(() => DAY.at(-1).min), 25, 'de 5 en 5');
    await pg.locator(ab + '[data-cmin]').fill('42'); await pg.evaluate(() => document.activeElement.blur()); igual(await pg.evaluate(() => DAY.at(-1).min), 42, 'o el número que sea');
    await pg.evaluate(() => act('edSus', String(DAY.length - 1))); await pg.locator('.cambia-sheet [data-v$=",eliptica"]').tap(); igual(await pg.evaluate(() => [DAY.at(-1).alts, DAY.at(-1).name, DAY.at(-1).min]), [['eliptica'], await pg.evaluate(() => EX.eliptica.n), 42], 'cambiar por otro cardio');
    // un cardio no reemplaza a uno de fuerza ni al revés
    await pg.evaluate(() => { S.ed = 0; act('edCambiar', '0'); S.q = 'trote'; render(); }); igual(await pg.evaluate(() => document.querySelectorAll('#pickList [data-v="trote"]').length), 0, 'no sale para reemplazar pesas');
  },
  async 'el cardio se mide con cronómetro o temporizador, o se anotan los minutos'({ pg, s }) {
    const antes = new Set(s.T.series.keys());
    await pg.evaluate(() => { act('empLibre', 'trote'); }); await hasta(() => pg.evaluate(() => !S.home && !!document.querySelector('.cur-card .cardio')), 'entrar');
    igual(await pg.evaluate(() => [S.draft.r, S.draft.w, document.querySelectorAll('.cur-card .setlist, .cur-card .pico').length]), [1200, 0, 0], '20 minutos, sin tabla de series');
    await pg.evaluate(() => { window.avisos = 0; avisoDescanso = () => { avisos++; }; }); await pg.locator('[data-a="cardioGo"]').tap();
    const t = () => pg.evaluate(() => document.getElementById('cardioT').textContent.trim()), pasa = m => pg.evaluate(m => { S.crono.at -= m * 60e3; cronoTick(); }, m);
    await pasa(12); igual((await t()).slice(0, 3), '12:', 'el cronómetro cuenta lo que lleva');
    await pg.locator('[data-a="cardioModo"][data-v="cuenta"]').tap(); igual(/^(8:00|7:5\d)$/.test(await t()), true, 'el temporizador, lo que falta');
    await pg.locator('[data-a="cardioPausa"]').tap(); await pasa(5); igual(/^(8:00|7:5\d)$/.test(await t()), true, 'en pausa no avanza'); await pg.locator('[data-a="cardioPausa"]').tap();
    igual(await pg.evaluate(() => avisos), 0, 'sin aviso antes de tiempo'); await pasa(9); await pasa(0); igual([await pg.evaluate(() => avisos), (await t())[0]], [1, '+'], 'avisa una vez y sigue contando');
    await pg.evaluate(() => { S.lastAct = Date.now() - 40 * 60e3; }); igual(await pg.evaluate(() => revisarSalida()), false, 'con el cronómetro andando no pregunta si saliste');
    await pg.locator('.cardio [data-a="log"]').tap(); igual(await pg.evaluate(() => [S.logs.length, minutosDe(S.logs[0].r), S.logs[0].rir, S.logs[0].w, S.crono, S.restEnd, !!document.querySelector('.cardio-ok')]), [1, 21, null, 0, null, null, true], 'Terminar anota lo medido, sin descanso');
    await pg.locator('.cardio-ok [data-cmin]').fill('30'); await pg.evaluate(() => document.activeElement.blur()); igual(await pg.evaluate(() => S.logs[0].r), 1800, 'se puede corregir');
    // otro, escribiendo los minutos sin medir nada
    await pg.evaluate(() => { act('addToday', ''); act('pickEx', 'bici_estatica'); }); const dos = '[data-slot="1"] ';
    await pg.locator(dos + '[data-cmin]').fill('45'); await pg.locator(dos + '[data-a="log"]').tap(); igual(await pg.evaluate(() => S.logs.map(l => l.r)), [1800, 2700], '«Ya lo hice» con el número escrito, de un toque');
    await pg.evaluate(() => act('finSi')); await hasta(() => nuevas(s, antes).length === 2, 'subir'); igual(nuevas(s, antes).map(f => [f.reps, f.rir]).sort(), [[1800, null], [2700, null]], 'en la nube');
    igual(await pg.evaluate(() => [S.finRes.cardio, S.finRes.hechas, S.finRes.recs.length, document.querySelector('[data-pag]').textContent.includes('75\u00a0min')]), [4500, 0, 0, true], 'resumen en minutos, sin series ni récords');
    await hasta(() => pg.evaluate(() => cardioSem(lunesHoy()) === 75), 'minutos de la semana'); await pg.evaluate(() => { act('pagCerrar'); act('libGuardarNo'); act('tab', 'progreso'); act('pgFold', 'cardio'); });
    igual(await pg.evaluate(() => document.querySelector('#pg-cardio .cardio-sems .hoy b').textContent), '75', 'en Progreso');
    await pg.evaluate(() => { act('empLibre', 'trote'); }); await hasta(() => pg.evaluate(() => !S.home && !S.logs.length && !!document.querySelector('.cardio-antes')), 'otra vez'); igual(await pg.evaluate(() => [S.draft.r, document.querySelector('.cardio-antes b').textContent]), [1200, '30\u00a0min'], 'la meta es la de la rutina; lo de antes se ve al lado');
  },
  async 'terminar la sesión con el cardio andando anota sus minutos, y sigue al recargar'({ pg }) {
    await pg.evaluate(() => { act('empLibre', 'eliptica'); }); await hasta(() => pg.evaluate(() => !!document.querySelector('[data-a="cardioGo"]')), 'entrar');
    await pg.locator('[data-a="cardioGo"]').tap(); await pg.evaluate(() => { S.crono.at -= 11 * 60e3; guardarTodo(); });
    await pg.reload(); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => PEND_LISTO && !!S.crono && !!DAY[0]), 'volver'); igual(await pg.evaluate(() => minutosDe(cronoSeg(S.crono))), 11, 'sigue contando');
    await pg.evaluate(() => { act('sesSeguir'); act('finPedir'); }); igual(await pg.evaluate(() => [S.logs.length, minutosDe(S.logs[0].r), !!S.finConf, !!document.querySelector('[data-a="finSi"]')]), [1, 11, true, true], 'anotado');
  },
  async 'el plan puede llevar cardio al final, y no cambia las series ni los pendientes'({ pg }) {
    const r = await pg.evaluate(async () => {
      act('tempAbrir'); for (const v of ['modo:app', 'obj:musculo', 'nivel:intermedio', 'min:60']) act('tempPon', v); S.tempF.n = 3;
      const sin = tempArmar(S.tempF); act('tempPon', 'cardio:20'); const con = tempArmar(S.tempF), largo = Math.max(...con.rutinas.map(minsArmado));
      act('tempCrear'); await cola; const rs = S.temporada.rut.map(id => RUT.find(x => x.id === id));
      rutLugarPoner(rs[0].id, 'casa'); const casa = Object.values(rutCambios(rs[0])).at(-1);
      const falta = adaptaFalta().filter(x => x.e.cardio).length, p = adaptaReparto([6], 0).dias[0];
      return [sin.rutinas.some(r => r.slots.some(slotCardio)), rs.every(x => slotCardio(x.slots.at(-1)) && x.slots.filter(slotCardio).length === 1 && x.slots.at(-1).min === 20), largo <= 66, casa, serSem(1, 'suave'), falta > 0 === p.items.some(i => slotCardio(i.d)), !p.items.length || slotCardio(p.items.at(-1).d), S.temporada.cardio, rs.some(x => tempTocada(x.id))];
    });
    igual(r, [false, true, true, 'trote', 1, true, true, 20, false], 'plan con cardio');
  },
  // Una serie con lastre, otra solo con el cuerpo y otra con banda, o al revés (Franco 2026-12-25)
  async 'en un récord sale solo el trofeo, se anima una vez y queda quieto'({ pg }) {
    const alto = await pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); DAY[0].sets = 3; window.recDe = recDeLog; recDeLog = l => l === S.logs[0] ? ['peso'] : []; render(); return document.querySelector('.cur-card .sl-row.cur').offsetHeight; });
    await pg.emulateMedia({ reducedMotion: 'no-preference' });
    igual(await pg.evaluate(() => { Object.assign(S.draft, { w: 65, r: 10, rir: 2 }); act('log'); const c = document.querySelector('[data-slot="0"] .chk.rec');
      return [!!c.querySelector('.trofeo'), c.getAttribute('aria-label').includes('Récord de peso'), c.querySelector('svg').getAnimations().length, document.querySelectorAll('.kaching, .record-pop, .setlist .rec-m').length]; }), [true, true, 1, 0], 'solo el trofeo');
    await espera(1700); igual(await pg.evaluate(() => { render(); const c = document.querySelector('[data-slot="0"] .chk.rec'); return [!!c, c.getAnimations({ subtree: true }).filter(a => !(a instanceof CSSTransition)).length, document.querySelectorAll('.setlist .drop-now').length]; }), [true, 0, 1], 'quieto, también al redibujar');
    igual(await pg.evaluate(() => [...document.querySelectorAll('[data-slot="0"] .sl-swipe .sl-row')].map(f => f.offsetHeight)), [alto, alto, alto], 'todas las filas miden lo mismo');
  },
  async '«Última vez»: peso y reps arriba, RIR y % abajo, sin salirse de su columna'({ pg }) {
    for (const width of [390, 320]) { await pg.setViewportSize({ width, height: 844 });
      igual(await pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); const id = exIdOf(0); EX[id].last = { w: 102.5, ws: [102.5, 102.5], r: [12, 12], rir: [2, 1] }; S.draft = makeDraft(0); Object.assign(S.draft, { w: 105, r: 12, rir: 2 }); render();
        const c = document.querySelector('.cur-card .sl-row.cur .antes'), b = c.querySelector('b'), [rir, pct] = [c.querySelector('.ant-v > span'), c.querySelector('.pct')].map(x => x.getBoundingClientRect()), t = document.createRange(); t.selectNodeContents(b);
        const n = t.getBoundingClientRect(), q = c.getBoundingClientRect(); return [b.textContent, n.bottom <= rir.top + 2, Math.abs(rir.top - pct.top) < 6, n.left >= q.left && n.right <= q.right]; }), ['102.5×12', true, true, true], `a ${width} px`); }
  },
  async 'en dominadas y fondos se elige la carga de cada serie, y la próxima vez viene igual'({ pg, s }) {
    const ver = () => pg.evaluate(() => { const c = document.querySelector('[data-slot="0"]'); return [...c.querySelectorAll('input.cell[data-set][data-f="w"]')].map((e, i) => `${e.value}${c.querySelectorAll('.carga')[i - logsFor(0).length]?.querySelector('.on')?.textContent || ''}`); });
    const elegir = async v => { await pg.tap(casilla(v[0])); await pg.tap(`[data-slot="0"] [data-a="carga"][data-v="${v}"]`); await espera(60); };
    const casilla = i => `[data-slot="0"] input.cell[data-set="${i}"][data-f="w"]`;
    const escribir = async (i, v) => { await pg.fill(casilla(i), v); await pg.evaluate(() => document.activeElement.blur()); await espera(60); };
    const partir = id => pg.evaluate(id => { DAY[0].alts[0] = id; DAY[0].sets = 3; S.alt[0] = 0; S.chosen[0] = true; S.perfil = { ...S.perfil, pesoKg: 80 }; S.draft = makeDraft(0); render(); }, id);
    await entrenar(pg); await hasta(() => pg.evaluate(() => !S.home), 'entrar a la sesión'); await partir('fondos_paralelas');
    igual(await ver(), ['0Corporal', '0Corporal', '0Corporal'], 'parte solo con el cuerpo');
    await elegir('0,lastre'); igual(await pg.evaluate(() => document.activeElement.matches('[data-set="0"][data-f="w"]')), true, 'pide los kilos');
    igual(await ver(), ['Lastre', '0Corporal', '0Corporal'], 'lastre sin kilos');
    await pg.evaluate(() => { document.activeElement.blur(); act('log'); }); igual(await pg.evaluate(() => [S.logs.length, S.msg.t]), [0, 'Faltan los kilos.'], 'sin kilos no se marca');
    await escribir(0, '10'); igual(await ver(), ['+10Lastre', '0Corporal', '0Corporal'], 'no toca las demás (Francois 2026-12-30)');
    await elegir('1,cuerpo'); await elegir('2,banda'); igual(await ver(), ['+10Lastre', '0Corporal', 'Banda'], 'cada serie con lo suyo');
    await escribir(2, '20'); igual(await ver(), ['+10Lastre', '0Corporal', '−20Banda'], 'con banda basta el número');
    await elegir('2,lastre'); await elegir('2,banda'); igual(await ver(), ['+10Lastre', '0Corporal', '−20Banda'], 'al cambiar de idea vuelven los kilos');
    // sin nada fijo bajo cada serie: sale al tocar los kilos de una, no mueve las filas y vale lo que se está escribiendo (Francois 2026-12-30)
    await pg.evaluate(() => document.activeElement.blur()); await espera(60);
    const flota = () => pg.evaluate(() => [[...document.querySelectorAll('[data-slot="0"] .carga-flota')].map(e => e.offsetParent !== null && getComputedStyle(e).display !== 'none'), document.querySelector('[data-slot="0"] .setlist').offsetHeight]);
    const [nada, alto] = await flota(); igual(nada, [false, false, false], 'no se ve'); await pg.tap(casilla(1)); igual(await flota(), [[false, true, false], alto], 'solo en la que se corrige');
    await pg.keyboard.press('Control+A'); await pg.keyboard.type('15'); igual(await ver(), ['+10Lastre', '15Lastre', '−20Banda'], 'un número es lastre');
    await pg.tap('[data-v="1,banda"]'); await espera(60); igual(await ver(), ['+10Lastre', '−15Banda', '−20Banda'], 'lo escrito pasa a banda'); igual((await flota())[0], [false, false, false], 'y se cierra');
    await elegir('1,cuerpo'); igual(await ver(), ['+10Lastre', '0Corporal', '−20Banda'], 'y vuelve a solo el cuerpo');
    for (let i = 0; i < 3; i++) await marcar(pg, { r: 6 });
    igual(await pg.evaluate(() => S.logs.map(l => [l.w, l.corporal])), [[10, 80], [0, 80], [-20, 80]], 'lo marcado');
    igual(await ver(), ['+10', '0', '−20'], 'el signo queda a la vista');
    await hasta(() => [...s.T.series.values()].filter(f => f.ejercicio_id === 'fondos_paralelas').length === 3, 'subir');
    // la próxima vez
    igual(await pg.evaluate(() => { S.logs = []; S.pre = {}; EX.fondos_paralelas.last = { w: -20, ws: [10, 0, -20], r: [6, 6, 6], rir: [2, 2, 2], corporal: [80, 80, 80] }; S.draft = makeDraft(0); render(); return 0; }), 0, '');
    igual(await ver(), ['+10Lastre', '0Corporal', '−20Banda'], 'repite la carga de cada serie'); await marcar(pg);
    igual(await pg.evaluate(() => S.draft.w), 0, 'la segunda no copia el lastre de la primera');
    igual(await pg.evaluate(() => { S.logs = []; S.pre = {}; S.draft = makeDraft(0); Object.assign(S.draft, { w: 15, r: 6, rir: 2 }); act('log'); return S.draft.w; }), 15, 'pero si la cambió, la que sigue parte con la nueva');
    await partir('press_banca_barra'); igual(await pg.evaluate(() => document.querySelectorAll('.carga').length), 0, 'solo donde se mueve el cuerpo');
  },
  async 'dos ajustes a la vez no se pisan'({ pg }) {
    igual(await pg.evaluate(async () => {
      await Promise.all([DB.ajustes.guardar({ perfil: { pesoKg: 80 } }), DB.ajustes.guardar({ comodinAparte: true })]);
      const a = await DB.ajustes.leer(); return [a.perfil?.pesoKg, a.comodinAparte];
    }), [80, true], 'ajustes');
  },
  async 'los ajustes cambiados en dos aparatos se conservan'({ pg, s }) {
    const nube = (datos, ms) => { const t = new Date(Date.now() + ms).toISOString(); s.T.ajustes.set(USUARIO, { id: USUARIO, user_id: USUARIO, borrado: false, datos, actualizado_en: t, servidor_en: new Date().toISOString() }); };
    nube({ metas: { pecho: [1, 2] }, diseno: { tema: 'carbon', coral: '#111111' }, semana: ['a'] }, 0);
    await pg.evaluate(() => DB.sincronizar());
    igual(await pg.evaluate(async () => (await DB.ajustes.leer()).semana), ['a'], 'baja');
    // sin señal acá: cambia la meta y el tema. Mientras, afuera: cambia el color, borra la semana y agrega otra cosa
    s.ctl.fallar['GET ajustes'] = 503; s.ctl.fallar['POST ajustes'] = 503;
    await pg.evaluate(async () => { await DB.ajustes.guardar({ metas: { pecho: [9, 9] } }); await DB.ajustes.guardar({ diseno: { tema: 'nogal', coral: '#111111' } }); await DB.sincronizar(); });
    for (const ms of [5000, -5000]) { // la nube quedó más nueva o más vieja que lo de acá: da lo mismo
      nube({ metas: { pecho: [1, 2] }, diseno: { tema: 'carbon', coral: '#222222' }, comodinAparte: true }, ms);
      s.ctl.fallar = {}; await pg.evaluate(() => DB.sincronizar());
      const bien = { metas: { pecho: [9, 9] }, diseno: { tema: 'nogal', coral: '#222222' }, comodinAparte: true };
      const ver = o => [o.metas, o.diseno.tema, o.diseno.coral, o.comodinAparte, o.semana ?? null], q = ver(bien);
      igual(ver(s.T.ajustes.get(USUARIO).datos), q, 'en la nube'); igual(ver(await pg.evaluate(() => DB.ajustes.leer())), q, 'en el celular');
      igual(Object.keys(s.T.ajustes.get(USUARIO)).includes('_base'), false, 'no sube datos internos');
      if (ms > 0) { // otra vuelta desde el mismo punto
        nube({ metas: { pecho: [1, 2] }, diseno: { tema: 'carbon', coral: '#111111' }, semana: ['a'] }, 9000); await pg.evaluate(() => DB.sincronizar());
        s.ctl.fallar['GET ajustes'] = 503;
        await pg.evaluate(async () => { await DB.ajustes.guardar({ metas: { pecho: [9, 9] }, diseno: { tema: 'nogal', coral: '#111111' } }); await DB.sincronizar(); });
      }
    }
  },
  async 'parte en Wood, respeta el tema ya elegido y no cambia los otros'({ pg }) {
    const tema = () => pg.evaluate(() => document.documentElement.dataset.theme);
    igual(await tema(), 'wood', 'sin elegir nada');
    // la madera es solo de Wood: en los demás el botón principal sigue del color de cada tema (Francois 2026-12-30)
    igual(await pg.evaluate(() => { const b = document.createElement('button'); b.className = 'btn primary'; b.style.transition = 'none'; document.querySelector('main').append(b);
      const xs = Object.keys(TEMAS).map(t => { aplicarTema(t); return [t, getComputedStyle(b).backgroundColor].join(' '); }); b.remove(); aplicarTema('wood'); return xs; }),
    ['wood rgb(154, 88, 48)', 'charcoal rgb(181, 202, 234)', 'dark rgb(229, 169, 75)', 'light rgb(25, 46, 73)', 'ash rgb(67, 88, 66)', 'forest rgb(191, 209, 151)'], 'el botón principal en cada tema');
    await pg.evaluate(() => localStorage.setItem('gym-tema', 'charcoal')); await pg.reload(); await pg.waitForSelector('nav.tabs');
    igual(await tema(), 'charcoal', 'quien eligió Carbón lo conserva');
    await pg.evaluate(() => localStorage.setItem('gym-tema', 'dark')); await pg.reload(); await pg.waitForSelector('nav.tabs');
    igual(await tema(), 'dark', 'quien eligió Roble oscuro lo conserva');
  },
  async 'en Wood todos los ejercicios van sobre el mismo fondo, el original de las animaciones'({ pg }) {
    const fondos = sel => pg.evaluate(q => [...new Set([...document.querySelectorAll(q)].map(e => getComputedStyle(e).backgroundImage))], sel), uno = [];
    await pg.evaluate(() => act('rutEdit', '0')); await pg.waitForSelector('.opt-pic img'); uno.push(...await fondos('.opt-pic'));
    await pg.evaluate(() => { S.edSheet = null; S.pag = null; act('exInfo', 'press_banca_barra'); }); await pg.waitForSelector('.exi-pics img'); uno.push(...await fondos('.exi-pics img'));
    await pg.evaluate(() => { S.exInfo = null; act('tab', 'hoy'); }); await entrenar(pg); await pg.waitForSelector('.opt.on .opt-pic img'); uno.push(...await fondos('.opt-pic'));
    igual([...new Set(uno)], ['radial-gradient(circle at 50% 30%, rgb(67, 54, 42), rgb(43, 34, 25) 80%)'], 'un solo fondo');
  },
  async 'en Wood nada va azulado y toda animación lleva el fondo original'({ pg }) {
    const mira = donde => pg.evaluate(() => {
      const malos = new Set(), i = document.body.appendChild(document.createElement('i')); i.style.background = 'var(--foto-fondo)'; const bueno = getComputedStyle(i).backgroundImage; i.remove();
      document.querySelectorAll('img[src*="mov/"]').forEach(e => { let x = e, n = 0; while (x && n++ < 4 && getComputedStyle(x).backgroundImage !== bueno) x = x.parentElement; if (!x || n > 4) malos.add('sin fondo: ' + e.className); });
      document.querySelectorAll('body, body *').forEach(e => { const c = getComputedStyle(e); for (const m of (c.backgroundColor + c.backgroundImage).matchAll(/(rgba?\(|srgb )([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)([^)]*)/g)) { const k = m[1] === 'srgb ' ? 255 : 1, [r, g, b] = [m[2] * k, m[3] * k, m[4] * k]; if (r < 160 && b > r + 6 && b >= g && !/[,/] 0$/.test(m[5])) malos.add((e.className.baseVal ?? e.className) + ' ' + m[0]); } });
      return [...malos];
    }).then(m => igual(m, [], donde));
    for (const f of ['luz', 'listones', 'ondas', 'tronco', 'intenso', 'miel']) { await pg.evaluate(x => aplicarFondo(x), f); await mira('Inicio con ' + f); }
    await pg.evaluate(() => act('tab', 'hoy')); await mira('Entrenamiento');
    await pg.evaluate(() => { act('exZona', EXZ[0].n); act('exMus', ''); }); await pg.waitForSelector('img[src*="mov/"]'); await mira('lista de ejercicios');
    await pg.evaluate(() => { S.exZona = null; act('exInfo', 'press_banca_barra'); }); await pg.waitForSelector('.exi-pics img'); await mira('ficha');
    await pg.evaluate(() => { S.exInfo = null; act('rutEdit', '0'); }); await pg.waitForSelector('.opt-pic img'); await mira('Editar rutina');
    await pg.evaluate(() => { S.edSheet = null; S.pag = null; act('tab', 'hoy'); }); await entrenar(pg); await pg.waitForSelector('.opt.on .opt-pic img'); await mira('la sesión');
  },
  async 'el vidrio es translúcido y sin color propio en los seis temas'({ pg }) {
    // cada relleno tiene que ser blanco, negro o gris con transparencia: nunca el color del tema (REGLAS.md 25)
    const mira = (tema, donde, sel) => pg.evaluate(([t, q]) => { aplicarTema(t); return q.split(', ').map(s => {
      const e = document.querySelector(s); if (!e) return s + ' no está';
      const c = getComputedStyle(e), n = [...(c.backgroundColor + c.backgroundImage).matchAll(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/g)].map(m => m.slice(1).map(x => x === undefined ? 1 : +x)).filter(m => m[3] > 0);
      if (!n.length) return s + ' sin relleno';
      if (n.some(m => m[3] >= .8)) return s + ' no deja ver lo de atrás';
      return n.some(m => Math.max(m[0], m[1], m[2]) - Math.min(m[0], m[1], m[2]) > 4) ? s + ' tiene color' : null;
    }).filter(Boolean); }, [tema, sel]).then(m => igual(m, [], donde + ', tema ' + tema));
    const todos = async (donde, sel) => { for (const t of await pg.evaluate(() => Object.keys(TEMAS))) await mira(t, donde, sel); await pg.evaluate(() => aplicarTema('wood')); };
    await todos('Inicio', '.hoy-c, .inicio-seccion, .tabs');
    await pg.evaluate(() => act('tab', 'hoy')); await todos('Entrenamiento', '.exc, .rut-list, .top, .tabs');
    await pg.evaluate(() => { act('exZona', EXZ[0].n); act('exMus', ''); }); await pg.waitForSelector('.sheet:not(.entrando) img[src*="mov/"]'); await todos('lista de ejercicios', '.sheet, .sheet .exc');
    await pg.evaluate(() => { S.exZona = null; act('tab', 'hoy'); }); await entrenar(pg); await todos('la sesión', 'main.app > .card, .tabs');
    await pg.evaluate(() => act('tab', 'cuenta')); await todos('Cuenta', '.cuenta > .card, .ses-barra');
  },
  // Vidrio viene puesto, se elige aparte del color del fondo y se guarda en la cuenta (Franco 2026-12-24 y 25)
  async 'el acabado Vidrio se elige en Opciones de diseño y vale para cualquier fondo'({ pg }) {
    const como = () => pg.evaluate(() => { const d = document.documentElement.dataset; return [d.theme, d.acabado, getComputedStyle(document.querySelector('.hoy-c')).backdropFilter.includes('blur')]; });
    igual(await como(), ['wood', 'vidrio', true], 'sin elegir nada, Vidrio');
    await pg.evaluate(() => { act('tab', 'cuenta'); act('disAbrir', 'menu'); }); await pg.click('[data-a="disAcabado"][data-v="liso"]'); igual(await pg.locator('.dis-fondos').count(), 0, 'con Liso no hay diseño del fondo que elegir');
    await pg.evaluate(async () => { act('disCerrar'); act('tab', 'inicio'); await cola; }); await pg.reload(); await pg.waitForSelector('.hoy-c'); igual(await como(), ['wood', 'liso', false], 'quien elige Liso lo conserva');
    await pg.evaluate(() => { act('tab', 'cuenta'); act('disAbrir', 'menu'); });
    await pg.click('[data-a="disAcabado"][data-v="vidrio"]');
    igual(await pg.evaluate(() => [...document.querySelectorAll('[data-a="disAcabado"]')].map(b => [b.dataset.v, b.getAttribute('aria-pressed')].join())), ['vidrio,true', 'liso,false'], 'queda marcado');
    // el fondo parte en Tronco suave; los otros cinco se eligen (Francois 2026-12-31)
    const fondo = () => pg.evaluate(() => (getComputedStyle(document.body, '::before').backgroundImage.match(/fondos\/([\w-]+)\.webp|gradient/) || []).slice(0, 2).map(x => x || '').pop());
    const barra = () => pg.evaluate(() => { const c = document.querySelector('meta[name="theme-color"]').content; return Object.entries(TEMAS[document.documentElement.dataset.theme]).find(x => x[1] === c)?.[0]; });
    igual(await fondo(), 'tronco-wood', 'parte en el fondo original'); igual(await barra(), 'veta', 'con la franja de la hora de su color');
    igual(await pg.evaluate(() => [...document.querySelectorAll('[data-a="disFondo"]')].map(b => [b.dataset.v, b.getAttribute('aria-pressed')].join())), ['tronco,true', 'miel,false', 'intenso,false', 'luz,false', 'listones,false', 'ondas,false'], 'los seis fondos');
    await pg.click('[data-a="disFondo"][data-v="luz"]'); igual(await pg.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage.startsWith('radial-gradient')), true, 'la luz de estudio no usa imagen'); igual(await barra(), 'barra', 'con la franja de la hora de siempre');
    await pg.click('[data-a="disFondo"][data-v="miel"]'); igual(await fondo(), 'miel-wood', 'Woodgym');
    await pg.click('[data-a="disFondo"][data-v="listones"]'); igual(await fondo(), 'tablillas-charcoal', 'los listones del color elegido'); igual(await barra(), 'madera', 'la franja de la hora sigue a la madera');
    await pg.click('[data-a="disFondo"][data-v="ondas"]');
    await pg.selectOption('#temaCuenta', 'light'); await pg.evaluate(() => { act('disCerrar'); act('tab', 'inicio'); });
    igual(await como(), ['light', 'vidrio', true], 'cambiar el color no lo saca'); igual(await fondo(), 'ondas-light', 'el dibujo sigue al color');
    igual(await pg.evaluate(async () => { await cola; const { tema, acabado, fondo } = (await DB.ajustes.leer()).diseno; return [tema, acabado, fondo]; }), ['light', 'vidrio', 'ondas'], 'los tres van a los ajustes de la persona');
    // cada color tiene sus imágenes y existen (Wood usa los listones de Carbón)
    igual(await pg.evaluate(async () => { const mal = []; for (const t of Object.keys(TEMAS)) for (const f of ['tablillas', 'ondas']) if (!(await fetch(`fondos/${f}-${t === 'wood' ? 'charcoal' : t}.webp`)).ok) mal.push(`${f}-${t}`);
      for (const t of Object.keys(TEMAS)) for (const f of VETAS) for (const c of ['', '-foco']) if (!(await fetch(`fondos/${f}-${t}${c}.webp`)).ok) mal.push(f + t + c); return mal; }), [], 'no falta ninguna imagen');
    await pg.evaluate(() => { localStorage.removeItem('gym-acabado'); localStorage.removeItem('gym-fondo'); }); await pg.reload(); await pg.waitForSelector('.hoy-c'); await pg.waitForFunction(() => document.documentElement.dataset.fondo === 'ondas');
    igual(await como(), ['light', 'vidrio', true], 'en otro celular llega desde la cuenta'); igual(await fondo(), 'ondas-light', 'con su fondo');
    // lo que tapa a otra cosa no puede ser translúcido: «Eliminar» no se asoma detrás de una serie sin deslizar
    await pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); }); await pg.waitForSelector('.sl-swipe');
    igual(await pg.evaluate(() => [...document.querySelectorAll('.sl-swipe:not(.open) .sl-del')].every(b => getComputedStyle(b).visibility === 'hidden')), true, '«Eliminar» escondido');
    await pg.evaluate(() => { S.swiped = `${S.si}-${document.querySelector('.sl-swipe').dataset.row}`; render(); }); await espera(300);
    igual(await pg.evaluate(() => getComputedStyle(document.querySelector('.sl-swipe.open .sl-del')).visibility), 'visible', '«Eliminar» al deslizar');
  },
  async 'guarda aunque el celular corte la base local'({ pg }) {
    igual(await pg.evaluate(async () => { window.baseLocal.close(); await DB.ajustes.guardar({ prueba: 1 }); return (await DB.ajustes.leer()).prueba; }), 1, 'dato guardado');
  },
  // Notificaciones (Francois, 2026-12-31). El celular y el permiso son simulados: acá no se manda nada
  'notificaciones: un botón las prende todas y uno las apaga': Object.assign(async ({ pg, s }) => {
    const A = s.ctl.avisos, texto = () => pg.evaluate(() => document.querySelector('.pagina').innerText);
    await pg.evaluate(() => { act('tab', 'cuenta'); act('notifAbrir'); });
    await pg.waitForSelector('[data-a="notifSi"]:not([disabled])');
    igual(await pg.evaluate(() => document.querySelectorAll('.pagina input, .pagina select').length), 0, 'no hay que elegir nada');
    igual(A.aparatos.length, 0, 'nada antes de aceptar');
    await pg.click('[data-a="notifSi"]'); await hasta(() => A.plan.length > 3 && A.aparatos.length === 1, 'subir los avisos');
    await pg.waitForSelector('[data-a="notifNo"]'); if (!/Están activadas/.test(await texto())) throw new Error('no dice que están activadas');
    if (A.plan.some(x => !x.zona || !x.titulo || !x.cuerpo)) throw new Error('un aviso sin texto o sin zona');
    await pg.click('[data-a="notifProbar"]'); await hasta(() => A.prueba.length === 1, 'la de prueba');
    // un cambio en la semana cambia lo que se va a mandar
    const antes = JSON.stringify(A.plan); await pg.evaluate(() => { S.semana = [[], [], [], [], [], [], []].map((_, d) => [RUT[d % 3].id]); semGuardar(); });
    await hasta(() => JSON.stringify(A.plan) !== antes, 'rehacer los avisos');
    await pg.click('[data-a="notifNo"]'); await hasta(() => A.aparatos.length === 0, 'quitar el celular');
    await pg.waitForSelector('[data-a="notifSi"]'); igual(await pg.evaluate(() => [notifOn(), window.susc]), [false, null], 'apagadas');
  }, { antes: conAvisos }),
  'notificaciones: rechazar el permiso o que la nube no esté lista se explica': Object.assign(async ({ pg, s }) => {
    s.ctl.fallar['GET avisos'] = 404; const ver = () => pg.evaluate(() => { act('tab', 'cuenta'); act('notifAbrir'); });
    await ver(); await hasta(() => pg.evaluate(() => /Todavía no están listas/.test(document.querySelector('.pagina').innerText)), 'explicar que falta');
    igual(await pg.evaluate(() => window.pedidos), 0, 'no gasta el permiso');
    delete s.ctl.fallar['GET avisos']; await ver(); await pg.waitForSelector('[data-a="notifSi"]:not([disabled])');
    await pg.evaluate(() => { window.dira = 'denied'; }); await pg.click('[data-a="notifSi"]');
    await hasta(() => pg.evaluate(() => /Las bloqueaste antes/.test(document.querySelector('.pagina').innerText)), 'explicar cómo desbloquear');
    igual(s.ctl.avisos.aparatos.length, 0, 'sin permiso no se guarda el celular');
  }, { antes: conAvisos }),
  'notificaciones: el descanso se pide al salir y se cancela al volver': Object.assign(async ({ pg, s }) => {
    const A = s.ctl.avisos, vista = v => pg.evaluate(v => { Object.defineProperty(document, 'visibilityState', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await pg.evaluate(() => { S.notifF = null; }); await pg.evaluate(() => notifPreparar()); await hasta(() => pg.evaluate(() => !!S.notifF?.llave), 'la llave'); await pg.evaluate(() => act('notifSi')); await hasta(() => A.aparatos.length === 1, 'prender');
    await vista('hidden'); await espera(300); igual(A.vivo.length, 0, 'sin entrenamiento no pide nada'); await vista('visible');
    await pg.evaluate(() => { act('tab', 'hoy'); act('rutGo', '0'); }); await marcar(pg, 0);
    await vista('hidden'); await hasta(() => A.vivo.length > 0, 'pedir el descanso');
    igual(A.vivo.map(x => x.tipo), ['descanso', 'abierto'], 'descanso y entrenamiento abierto');
    igual(Math.abs(Date.parse(A.vivo[0].cuando) - await pg.evaluate(() => S.restEnd)) < 5, true, 'a la hora justa');
    await vista('visible'); await hasta(() => A.vivo.length === 0, 'cancelarlo');
  }, { antes: conAvisos }),
  // Cientos de semanas distintas, creadas cualquier día, y gente que sigue o no el plan. Se imita lo que hace la nube (avisos_tomar)
  async 'notificaciones: reglas que nunca se rompen'({ pg }) {
    const t0 = new Date('2026-12-28T00:00:00').getTime(); let malas = [];
    for (let dia = 0; dia < 7; dia++) for (const h of [6, 13, 20]) {
      await pg.clock.setFixedTime(t0 + dia * 864e5 + h * 36e5);
      malas = malas.concat(await pg.evaluate(() => {
        let x = 7 + hoyDia() * 100 + new Date().getHours(); const az = n => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 2147483648 * n); };
        const mal = [], rs = RUT.filter(r => !interna(r)), hoy = diaNum(new Date()), nom = rs.map(r => r.name), dias0 = ACTIV;
        for (let c = 0; c < 25; c++) {
          S.semana = Array.from({ length: 7 }, () => az(2) ? [rs[az(rs.length)].id] : []); rs.forEach((r, i) => { r.name = az(3) ? nom[i] : 'Entrenamiento larguísimo de pecho, espalda y hombros con un nombre que no termina'; });
          const l = lunesHoy(), hechos = [0, 1, 2, 3, 4, 5, 6].filter(d => d <= hoyDia() && az(2)).map(d => l + d), sem = new Map(dias0.sem), dias = new Map([...dias0.dias].filter(([n]) => n < l));
          hechos.forEach(n => dias.set(n, { n: 9, ex: new Set(), mus: {} })); sem.set(l, { dias: new Set(hechos), mus: {} }); ACTIV = { ...dias0, dias, sem };
          const xs = notifLista(), di = m => mal.length < 4 && mal.push(`${numDia(hoy).getDay()} ${new Date().getHours()}h: ${m}`);
          if (xs.length > 60) di('más de 60'); if (JSON.stringify(xs).match(/undefined|null|NaN/)) di('texto roto ' + JSON.stringify(xs).match(/.{40}(undefined|null|NaN)/)?.[0]);
          let ult = 0; xs.forEach(a => { const t = Date.parse(a.cuando), f = new Date(t), m = f.getHours() * 60 + f.getMinutes(); if (t < ult) di('desordenado'); ult = t; if (t <= Date.now()) di('en el pasado'); if (m < 420 || m > 1260) di('de madrugada'); if (a.titulo.length > 80 || a.cuerpo.length > 240) di('largo: ' + a.titulo); });
          // desde ahora la persona entrena o no cada día, con o sin plan
          const va = new Set(hechos), con = [...dias.keys()]; for (let n = hoy + 1; n < hoy + 30; n++) if (n < hoy + 7 && az(3) === 0) va.add(n);
          const n1 = k => Date.parse(k + 'T00:00:00Z') / 864e5, manda = new Map();
          xs.forEach(a => {
            const n = diaNum(new Date(a.cuando)), tot = [...new Set([...con, ...va])].filter(k => k < n || k === n && va.has(n));
            if (a.sin_entrenar_desde && tot.some(k => k >= n1(a.sin_entrenar_desde))) return;
            if (a.cuenta_desde) { const q = tot.filter(k => k >= n1(a.cuenta_desde)).length; if (q < (a.minimo ?? 0) || q > (a.maximo ?? 99)) return; }
            if (manda.has(n)) return; manda.set(n, a);
            const toca = notifRuts(n);
            if (['hoy', 'salto', 'falta'].includes(a.tipo) && va.has(n)) di(`${a.tipo} un día ya entrenado`);
            if (a.tipo === 'hoy' && !toca.length) di('«hoy toca» en un día libre');
            if (['salto', 'falta', 'motiva'].includes(a.tipo) && n < hoy + 7 && toca.length) di(`${a.tipo} con rutina ese día`);
            if (a.tipo === 'salto') {
              if (va.has(n - 1)) di('dice que quedó algo que sí hizo'); if (n - lunesNum(n) === 0) di('arrastra la semana pasada');
              const m = notifMus(notifRuts(n + 1)); if (/hazla hoy/.test(a.cuerpo) && [...notifMus(notifRuts(n - 1))].some(k => m.has(k))) di('sugiere los mismos músculos dos días seguidos');
            }
            if (a.tipo === 'falta' && new Set([...va].filter(k => k >= lunesNum(n) && k < n)).size !== metaDias(lunesNum(n)) - 1) di('mal contado lo que falta');
          });
          if ([...manda].filter(([n]) => n >= hoy + 7).length > 3) di('insiste demasiado a quien no vuelve');
        }
        rs.forEach((r, i) => { r.name = nom[i]; }); ACTIV = dias0; return mal;
      }));
    }
    igual([...new Set(malas)].slice(0, 6), [], 'reglas');
  },
  async 'notificaciones: los mensajes de ánimo van cambiando y sirven sin historial'({ pg }) {
    igual(await pg.evaluate(() => { const n = diaNum(new Date()), ver = () => [0, 7, 14, 21, 28].map(k => notifAnimo(n + k)), a = ver(), x = ACTIV; ACTIV = { dias: new Map(), sem: new Map(), desde: null }; const b = ver(); ACTIV = x;
      return [new Set(a.map(y => y.titulo)).size > 1, [...a, ...b].every(y => y.titulo && y.cuerpo && y.ruta), b.some(y => /días entrenados|semanas cumpliendo|se nota/.test(y.titulo)), notifAnimo(n).titulo !== notifAnimo(n, 1).titulo]; }), [true, true, false, true], 'mensajes');
  },
  async 'notificaciones: tocar una abre lo que dice'({ pg, s }) {
    await pg.goto(s.url + '?abrir=progreso'); await pg.waitForSelector('nav.tabs'); await hasta(() => pg.evaluate(() => S.tab === 'progreso'), 'abrir Progreso');
    igual(await pg.evaluate(() => location.search), '', 'limpia la dirección'); await pg.evaluate(() => notifIr('entrenamiento')); igual(await pg.evaluate(() => S.tab), 'hoy', 'con la app abierta');
  },
  async 'muchos pedidos (429) no cierran la sesión de la cuenta'({ pg, s }) {
    s.ctl.fallar['POST token'] = 429;
    igual(await pg.evaluate(async () => {
      const p = JSON.parse(localStorage['gym-pase']); p.expires_at = 1; localStorage['gym-pase'] = JSON.stringify(p);
      await DB.sincronizar(); return !!localStorage['gym-pase'];
    }), true, 'el pase sigue');
  },
  async 'pantalla de carga: tapa todo, siempre alcanza a completarse y se va sola'({ pg, s }) {
    const ver = () => pg.evaluate(() => [!document.getElementById('carga').hidden, getComputedStyle(document.querySelector('nav.tabs')).visibility === 'visible']);
    igual(await ver(), [false, true], 'con la app abierta');
    // aunque la app esté lista al instante, no se corta; al recargar tampoco
    const una = () => pg.evaluate(async () => { const c = document.getElementById('carga'); cargaVer(true); const luz = c.getAnimations({ subtree: true }).find(a => a.animationName === 'carga-entera'), t = Date.now(); cargaVer(false);
      const tapa = getComputedStyle(document.querySelector('nav.tabs')).visibility; while (!c.classList.contains('sale')) await new Promise(r => setTimeout(r, 5));
      const pasada = luz.playState === 'finished' ? 1 : 0; while (!c.hidden) await new Promise(r => setTimeout(r, 10)); return [tapa, pasada >= .5, Date.now() - t < 2000]; });
    igual(await una(), ['hidden', true, true], 'carga instantánea'); await pg.reload(); await pg.waitForSelector('nav.tabs'); igual(await una(), ['hidden', true, true], 'al recargar');
    await pg.emulateMedia({ reducedMotion: 'reduce' }); igual(await pg.evaluate(async () => { const t = Date.now(); cargaVer(true); cargaVer(false); while (!document.getElementById('carga').hidden) await new Promise(r => setTimeout(r, 10)); return Date.now() - t < 600; }), true, 'con reducir movimiento no espera');
    await pg.emulateMedia({ reducedMotion: 'no-preference' });
    // Entrar y un error al abrir también la quitan; si una carga empieza mientras se va, se queda
    igual(await pg.evaluate(async () => { const c = document.getElementById('carga'), r = [], pausa = () => new Promise(x => setTimeout(x, 1600));
      S.pantalla = 'cargando'; render(); await pausa(); r.push(c.hidden); S.pantalla = 'login'; S.loginF = {}; render(); await pausa(); r.push(c.hidden);
      cargaVer(true); cargaVer(false); cargaVer(true); await pausa(); r.push(c.hidden); ponerRaiz('<p>No se pudo abrir</p>'); await pausa(); r.push(c.hidden); return r; }), [false, true, false, true], 'cuándo se va');
  },
  async 'pantalla de carga: el primer cuadro no espera ningún archivo y nunca queda sin fondo'({ pg, s }) {
    const png = f => { const b = fs.readFileSync(path.join(APP, f)); let i = 2; while (b[i + 1] < 0xC0 || b[i + 1] > 0xC2) i += 2 + b.readUInt16BE(i + 2); return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; }; // ancho y alto del JPG
    igual(await pg.evaluate(() => document.querySelectorAll('link[rel="apple-touch-startup-image"]').length), 12, 'imágenes del iPhone');
    for (const [f, w, h, d] of await pg.evaluate(() => [...document.querySelectorAll('link[rel="apple-touch-startup-image"]')].map(l => [l.getAttribute('href'), ...l.media.match(/\d+/g).map(Number)]))) igual(png(f), [w * d, h * d], f);
    // sin poder bajar logos ni fondos, y con la app sin abrir: igual se ve la madera y el logo
    await pg.route(/fondos\/|logo-|datos\/index/, r => r.abort()); const foto = () => pg.evaluate(async () => { const h = document.documentElement, e = s => getComputedStyle(document.querySelector(s));
      return [h.dataset.abre || '', getComputedStyle(h).backgroundImage.startsWith('url("data:image/webp'), e('.carga-marca > .cf').backgroundImage.startsWith('url("data:image/webp'), +e('.carga-marca > .cf').opacity > 0, document.querySelector('.carga-marca').getBoundingClientRect().height]; });
    await pg.goto(s.url + 'privacidad.html'); await pg.goto(s.url); igual(await foto(), ['wood', true, true, true, 176], 'Wood');
    // con otro diseño, el fondo queda guardado desde la vez anterior; y si cambia, se guarda el nuevo
    await pg.unroute(/fondos\/|logo-|datos\/index/); await pg.reload(); await pg.waitForSelector('nav.tabs');
    await pg.evaluate(() => { localStorage[CLAVE_TEMA] = 'light'; aplicarTema('light'); }); await hasta(() => pg.evaluate(() => (localStorage[CLAVE_CARGA] || '').includes('tronco-light')), 'guardar el fondo');
    await pg.route(/fondos\/|logo-|datos\/index/, r => r.abort()); await pg.goto(s.url + 'privacidad.html'); await pg.goto(s.url); igual(await foto(), ['otro', true, true, true, 176], 'Roble claro');
    igual(await pg.evaluate(() => document.querySelectorAll('link[rel="apple-touch-startup-image"]').length), 0, 'la imagen del iPhone es solo de Wood');
  },
  async 'pantalla de carga: si la app no abre, avisa y deja reintentar'({ pg, s }) {
    await pg.route('**/datos/index.js*', r => r.abort()); await pg.goto(s.url + 'privacidad.html'); await pg.goto(s.url);
    await pg.getByRole('button', { name: 'Reintentar' }).waitFor({ timeout: 12000 }); await pg.unroute('**/datos/index.js*');
    await pg.getByRole('button', { name: 'Reintentar' }).tap(); await pg.waitForSelector('nav.tabs');
  },
  'abre al tiro con la señal colgada': Object.assign(async ({ pg, s }) => {
    await conCopia(pg); s.ctl.colgarApp = true; const t = Date.now();
    await pg.reload({ waitUntil: 'commit' }); await pg.waitForSelector('nav.tabs', { timeout: 20000 });
    if (Date.now() - t > 2500) throw new Error(`tardó ${Date.now() - t} ms`);
  }, { sw: true }),
  'una versión nueva llega sola': Object.assign(async ({ pg, s }) => {
    await conCopia(pg); s.ctl.version = 'prueba-2'; await pg.reload();
    await hasta(async () => await pg.evaluate(() => VERSION).catch(() => null) === 'prueba-2', 'la versión nueva');
  }, { sw: true }),
  'una versión a medio bajar no rompe la que hay': Object.assign(async ({ pg, s }) => {
    await conCopia(pg); s.ctl.version = 'prueba-2'; s.ctl.falta = 'catalogo.js'; await pg.reload(); await pg.waitForSelector('nav.tabs'); await espera(1500);
    igual(await pg.evaluate(async () => [VERSION, (await caches.keys()).filter(k => k.startsWith('gym-app-'))]), ['prueba-1', ['gym-app-prueba-1']], 'sigue la anterior');
    s.ctl.falta = null; await pg.reload();
    await hasta(async () => await pg.evaluate(() => VERSION).catch(() => null) === 'prueba-2', 'reintenta y llega').catch(async e => { throw new Error(e.message + ' ' + JSON.stringify(await pg.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return [VERSION, await caches.keys(), !!r.installing, !!r.waiting, r.active && r.active.state]; }))); });
  }, { sw: true }),
  // Sin esto, quien ya vio un ejercicio se quedaba para siempre con el dibujo viejo (2026-12-25)
  'un dibujo corregido llega y bota el anterior': Object.assign(async ({ pg }) => {
    await conCopia(pg);
    const guardados = () => pg.evaluate(async () => (await (await caches.open('gym-fotos-1')).keys()).map(k => k.url.split('/').pop()).filter(x => x.startsWith('plancha.avif')));
    igual(await pg.evaluate(() => { const antes = movDe('plancha', 'avif'); CAT.EX.plancha.mv = 2; return [antes, movDe('plancha', 'avif')]; }), ['mov/plancha.avif', 'mov/plancha.avif?v=2'], 'la dirección');
    await pg.evaluate(async () => { await (await fetch('mov/plancha.avif')).blob(); }); await hasta(async () => String(await guardados()) === 'plancha.avif', 'guardar el primero');
    await pg.evaluate(async () => { await (await fetch('mov/plancha.avif?v=2')).blob(); }); await hasta(async () => String(await guardados()) === 'plancha.avif?v=2', 'quedar solo el nuevo');
  }, { sw: true }),
  'el muñeco mujer queda guardado para verse sin señal': Object.assign(async ({ pg }) => {
    await conCopia(pg); const guardados = () => pg.evaluate(async () => (await (await caches.open('gym-fotos-1')).keys()).map(k => new URL(k.url).pathname.slice(1)).filter(x => x.includes('mujer')));
    igual(await guardados(), [], 'antes no hay nada de ella');
    await pg.evaluate(async () => { ponerPerfil({ sexo: 'mujer' }); for (const t of ['webp', 'avif']) await (await fetch(movDe('hip_thrust', t))).blob(); });
    await hasta(async () => { const g = await guardados(); return ['mov/mujer/hip_thrust.webp', 'mov/mujer/hip_thrust.avif', 'muneco-3d-mujer.js'].every(x => g.includes(x)); }, 'guardarse en el celular');
  }, { sw: true }),
  'si la app se muda de dirección, la sigue': Object.assign(async ({ pg, s }) => {
    await conCopia(pg); s.ctl.mudada = true;
    await pg.reload(); await espera(800);
    // la apertura en curso sigue teniendo sus archivos
    igual(await pg.evaluate(async () => (await (await fetch('catalogo.js')).text()).startsWith('<')), false, 'el código sigue en la copia');
    await pg.reload();
    await hasta(() => pg.evaluate(() => !!document.getElementById('nueva')).catch(() => false), 'la dirección nueva');
  }, { sw: true }),
};

async function correr(br, nombre, f) {
  const s = await crear(APP), cx = await br.newContext({ viewport: { width: 393, height: 800 }, isMobile: true, hasTouch: true, serviceWorkers: f.sw ? 'allow' : 'block' });
  const errores = [];
  try {
    await cx.route(/googleapis|gstatic|raw\.github/, r => r.abort());
    await cx.addInitScript(id => {
      if (!localStorage['gym-pase']) localStorage['gym-pase'] = JSON.stringify({ access_token: 'x', refresh_token: 'y', expires_at: Date.now() / 1000 + 3600, usuario: { id, email: 'prueba@ejemplo.cl', nombre: 'Prueba' } });
      const o = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { window.baseLocal = this; return o.apply(this, a); };
    }, USUARIO);
    if (f.antes) await cx.addInitScript(f.antes);
    const pg = await cx.newPage(); pg.setDefaultTimeout(15000); pg.on('pageerror', e => errores.push(e.message));
    await pg.goto(s.url); await pg.waitForSelector('nav.tabs');
    await hasta(() => pg.evaluate(() => RUT.filter(r => !r.auto).length === 3 && !DB.estado().sincronizando), 'bajar los datos');
    // bajar no basta: la app lee el registro otra vez después, y una prueba podía partir con el historial todavía vacío (2026-12-27)
    await hasta(() => pg.evaluate(() => HIST.length > 10 && PEND_LISTO && !leyendo), 'leer el historial');
    await f({ pg, s });
    if (errores.length && !f.conErrores) throw new Error(`errores en la página: ${errores.join(' | ')}`);
    console.log(`   ok     ${nombre}`); return true;
  } catch (e) { console.log(`   FALLA  ${nombre}: ${e.message.split('\n')[0]}`); return false; }
  finally { await cx.close(); s.cerrar(); }
}
(async () => {
  // La letra, redondeada a píxeles enteros como la dibuja la máquina de GitHub: ocupa un poco más, y así un corte se ve igual en todas partes
  const lista = Object.entries(PRUEBAS).filter(([n]) => n.includes(process.argv[2] || '')), br = await chromium.launch({ args: ['--font-render-hinting=full'] });
  let malas = 0; const uno = async () => { while (lista.length) if (!await correr(br, ...lista.shift())) malas++; };
  await Promise.all([uno(), uno(), uno()]);
  await br.close(); console.log(malas ? `${malas} FALLA(S)` : 'PRUEBAS OK'); process.exit(malas ? 1 : 0);
})();
