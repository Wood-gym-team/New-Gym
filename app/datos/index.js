// Capa de datos de la App GYM. Es lo ÚNICO que el resto de la app usa para
// leer y guardar. La app no sabe si detrás hay Supabase, Sheets u otra cosa.
//
//   import { crearDatos } from './datos/index.js';
//   const datos = await crearDatos(window.GYM_CONFIG);
//
// Todo se guarda primero en el celular (funciona sin señal) y se sube solo a
// Supabase cuando hay conexión y sesión iniciada. Ver datos/LEEME.md.

import { abrirLocal, adoptarInvitado, TABLAS } from './local.js';
import { crearRemoto } from './remoto.js';

const ESPERA_SUBIR_MS = 2000;            // tras un cambio, espera un poco y sube
const CADA_MS = 5 * 60 * 1000;           // y además revisa cada 5 minutos
const SOLAPE_MS = 2 * 60 * 1000;         // al bajar, repasa 2 min hacia atrás por si algo llegó tarde
const LOTE = 200;
const PAGINA = 1000;
const FECHAS = ['inicio', 'fin', 'hecha_en', 'creado_en', 'actualizado_en', 'servidor_en'];
const CLAVE_PASE = 'gym-pase';
const CLAVE_PKCE = 'gym-pkce';            // verificador mientras el usuario está en Google

// Texto al azar y su huella SHA-256, en base64 apto para URL (lo que pide PKCE).
const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const nuevoVerificador = () => b64url(crypto.getRandomValues(new Uint8Array(48)));
const desafioDe = async (v) => b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))));

const ahora = () => new Date().toISOString();
const nuevoId = () => crypto.randomUUID();
const aqui = () => (globalThis.location ? location.origin + location.pathname : undefined);
const vivas = (filas) => filas.filter((f) => !f.borrado);
// Supabase devuelve fechas como "2026-11-26T10:00:00+00:00"; acá todas van como "…Z"
// para poder ordenarlas y compararlas como texto.
const normalizar = (f) => {
  const r = { ...f };
  for (const c of FECHAS) if (r[c]) r[c] = new Date(r[c]).toISOString();
  return r;
};
const limpiar = (f) => { const { _pendiente, _base, user_id, ...resto } = f; return resto; };

// Junta los ajustes de este celular con los de la nube, dato por dato (Franco 2026-12-23). Los ajustes son una sola fila:
// antes, si cambiabas la meta acá y el color desde la IA u otro celular, ganaba la fila más nueva y lo otro se perdía.
// `base` es como estaban en la última sincronización: lo que cambió de un solo lado se conserva, y si los dos cambiaron
// lo mismo gana el más nuevo (`gana`: true si es el de este celular).
const igualA = (a, b) => orden(a) === orden(b);
const orden = (x) => JSON.stringify(x, (k, v) => (esObjeto(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
const esObjeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
export function juntarAjustes(base, mio, nube, gana) {
  const r = {}, b = esObjeto(base) ? base : {};
  for (const k of new Set([...Object.keys(nube), ...Object.keys(mio)])) {
    const v = igualA(mio[k], b[k]) ? nube[k] : igualA(nube[k], b[k]) || igualA(mio[k], nube[k]) ? mio[k]
      : esObjeto(mio[k]) && esObjeto(nube[k]) ? juntarAjustes(b[k], mio[k], nube[k], gana) : gana ? mio[k] : nube[k];
    if (v !== undefined) r[k] = v;
  }
  return r;
}

export async function crearDatos({ url, clave, idb = globalThis.indexedDB, almacen = globalThis.localStorage } = {}) {
  const conNube = Boolean(url && clave);
  const leerPase = async () => { try { return JSON.parse(almacen.getItem(CLAVE_PASE)); } catch { return null; } };
  const guardarPase = async (p) => { if (p) almacen.setItem(CLAVE_PASE, JSON.stringify(p)); else almacen.removeItem(CLAVE_PASE); };
  const remoto = conNube ? crearRemoto({ url, clave, leerPase, guardarPase }) : null;

  let local = null;
  let usuario = null;
  const oyentes = new Set();
  const estado = { nube: conNube, sincronizando: false, ultimaSync: null, error: null, pendientes: 0, debeEntrar: false, novedades: 0 }; // novedades: sube cuando la nube trae algo distinto

  async function avisar() {
    estado.pendientes = local ? await local.contarPendientes() : 0;
    for (const f of oyentes) { try { f({ ...estado, usuario }); } catch (e) { console.error(e); } }
  }

  async function usarBase(u) {
    if (local) local.cerrar();
    usuario = u;
    local = await abrirLocal(u ? `gym-${u.id}` : 'gym-invitado', idb);
    estado.ultimaSync = await local.leerMeta('ultimaSync');
  }

  const pase = await leerPase();
  await usarBase(pase ? pase.usuario : null);

  // ---- Guardado genérico ------------------------------------------------

  let temporizador = null;
  function programarSubida() {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { sincronizar().catch(() => {}); }, ESPERA_SUBIR_MS);
  }

  async function guardar(tabla, fila) {
    const f = { ...fila, actualizado_en: ahora(), _pendiente: 1 };
    if (!f.creado_en) f.creado_en = f.actualizado_en;
    if (f.borrado === undefined) f.borrado = false;
    await local.poner(tabla, f);
    await avisar();
    programarSubida();
    return limpiar(f);
  }

  // Leer y volver a guardar va de a uno: dos cambios seguidos a la misma fila se pisaban (se perdía el primero).
  let turno = Promise.resolve();
  const enTurno = (f) => { const p = turno.then(f); turno = p.catch(() => {}); return p; };

  const cambiar = (tabla, id, cambios) => enTurno(async () => {
    const actual = await local.una(tabla, id);
    if (!actual) throw new Error(`No existe ${tabla} ${id}`);
    return guardar(tabla, { ...actual, ...cambios, id });
  });

  const borrar = (tabla, id) => cambiar(tabla, id, { borrado: true });

  // ---- Sincronización ---------------------------------------------------

  // Un envío rechazado por su contenido (no por señal, sesión ni servidor caído) se reintenta fila por fila: la fila
  // mala queda pendiente y las demás suben. Antes una sola frenaba toda la sincronización para siempre.
  const porContenido = (e) => [400, 403, 409, 413, 422].includes(e.estado);
  async function subirLote(t, lote) {
    try { await remoto.subir(t, lote.map(limpiar)); await local.marcarSubidas(t, lote); return null; }
    catch (e) {
      if (!porContenido(e)) throw e;
      if (lote.length === 1) { anotarFalla(e, `La nube rechazó ${t} (${e.estado}${e.detalle && e.detalle.code ? ` ${e.detalle.code}` : ''})`); console.error(`No se pudo subir ${t} ${lote[0].id}`, e); return e; }
    }
    let malo = null; const medio = Math.ceil(lote.length / 2);
    for (const parte of [lote.slice(0, medio), lote.slice(medio)]) malo = await subirLote(t, parte) || malo;
    return malo;
  }

  const anotarFalla = (e, donde) => { if (globalThis.GYM_ERRORES) globalThis.GYM_ERRORES.anotar(e, donde); };

  // Antes de subir los ajustes se juntan con los que hay en la nube.
  const juntarConNube = () => enTurno(async () => {
    const [mia] = await local.pendientes('ajustes');
    if (!mia) return;
    const nube = (await remoto.bajar('ajustes', null)).map(normalizar).find((f) => f.id === mia.id);
    if (!nube) return;
    const datos = juntarAjustes(mia._base, mia.datos, nube.datos || {}, mia.actualizado_en >= nube.actualizado_en);
    if (!igualA(datos, mia.datos)) estado.novedades++;
    // más nueva que las dos, aunque el reloj del celular esté atrasado: así la nube la acepta
    const cuando = new Date(Math.max(Date.now(), Date.parse(nube.actualizado_en) + 1)).toISOString();
    await local.poner('ajustes', { ...mia, datos, _base: nube.datos || {}, actualizado_en: cuando });
  });

  let enCurso = null;
  function sincronizar() {
    if (!remoto || !usuario) return Promise.resolve(false);
    if (globalThis.navigator && navigator.onLine === false) return Promise.resolve(false);
    if (!enCurso) {
      enCurso = (async () => {
        let rechazo = null;
        try {
          estado.sincronizando = true; estado.error = null; await avisar();
          for (const t of TABLAS) {
            // 1) Subir lo anotado acá.
            if (t === 'ajustes') await juntarConNube();
            const pend = await local.pendientes(t);
            for (let i = 0; i < pend.length; i += LOTE) {
              const lote = pend.slice(i, i + LOTE);
              rechazo = await subirLote(t, lote) || rechazo;
            }
            // 2) Bajar lo que llegó desde otros aparatos (por páginas).
            const cursor = await local.leerMeta(`cursor-${t}`);
            const desde = cursor ? new Date(Date.parse(cursor) - SOLAPE_MS).toISOString() : null;
            let maximo = cursor;
            for (let salto = 0; ; salto += PAGINA) {
              const filas = (await remoto.bajar(t, desde, PAGINA, salto)).map(normalizar);
              if (filas.length) {
                estado.novedades += await local.mezclarBajadas(t, filas);
                const ultimo = filas[filas.length - 1].servidor_en;
                if (!maximo || ultimo > maximo) maximo = ultimo;
              }
              if (filas.length < PAGINA) break;
            }
            if (maximo !== cursor) await local.guardarMeta(`cursor-${t}`, maximo);
          }
          comentarios.subir(); subirErrores();
          estado.ultimaSync = ahora();
          await local.guardarMeta('ultimaSync', estado.ultimaSync);
          if (rechazo) estado.error = `Hay algo que la nube no aceptó: ${rechazo.message}`;
          return true;
        } catch (e) {
          estado.error = e.estado === 0 ? 'Sin conexión' : e.message;
          // Pase vencido o rechazado: lo anotado sigue en el celular y sube al volver a entrar.
          estado.debeEntrar = !(await leerPase());
          return false;
        } finally {
          estado.sincronizando = false; enCurso = null; await avisar();
        }
      })();
    }
    return enCurso;
  }

  if (globalThis.addEventListener) {
    addEventListener('online', () => sincronizar());
    if (globalThis.document) {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar(); });
    }
  }
  setInterval(() => sincronizar(), CADA_MS);

  // ---- Cuenta -----------------------------------------------------------

  async function alEntrar(p) {
    const invitado = await abrirLocal('gym-invitado', idb);
    if (local) local.cerrar();
    local = null;
    usuario = p.usuario;
    local = await abrirLocal(`gym-${usuario.id}`, idb);
    await adoptarInvitado(invitado, local, usuario.id, idb);
    estado.debeEntrar = false; estado.error = null;
    estado.ultimaSync = await local.leerMeta('ultimaSync');
    await avisar();
    sincronizar();
    return usuario;
  }

  const cuenta = {
    usuario: () => usuario,
    async crear(email, contrasena, nombre) {
      if (!remoto) throw new Error('Falta configurar Supabase (config.js)');
      const r = await remoto.crearCuenta(email, contrasena, nombre, aqui());
      if (r.pase) await alEntrar(r.pase);
      return { confirmarCorreo: r.confirmarCorreo };
    },
    async reenviarConfirmacion(email) {
      if (!remoto) throw new Error('Falta configurar Supabase (config.js)');
      await remoto.reenviarConfirmacion(email, aqui());
    },
    async entrar(email, contrasena) {
      if (!remoto) throw new Error('Falta configurar Supabase (config.js)');
      return alEntrar(await remoto.entrar(email, contrasena));
    },
    // Manda a Google. La página se va; al volver, la app llama a volverDeGoogle().
    async google() {
      if (!remoto) throw new Error('Falta configurar Supabase (config.js)');
      const v = nuevoVerificador();
      almacen.setItem(CLAVE_PKCE, v);
      location.assign(remoto.urlGoogle(location.origin + location.pathname, await desafioDe(v)));
    },
    // Si la página se abrió de vuelta desde Google o desde el enlace del correo
    // de confirmación, termina de entrar.
    // Devuelve el usuario, null si no venía de afuera, o lanza el error.
    async volverDeGoogle() {
      if (!remoto || !globalThis.location) return null;
      const q = new URLSearchParams(location.search);
      const h = new URLSearchParams(location.hash.replace(/^#/, ''));
      const codigo = q.get('code');
      const error = q.get('error_description') || q.get('error') || h.get('error_description') || h.get('error');
      const enlace = h.get('access_token');
      if (!codigo && !error && !enlace) return null;
      // Se limpia la dirección para que recargar no repita el canje.
      history.replaceState(null, '', location.pathname);
      if (enlace && !error) return alEntrar(await remoto.paseDeEnlace(h));
      const v = almacen.getItem(CLAVE_PKCE);
      almacen.removeItem(CLAVE_PKCE);
      if (error) throw new Error(error);
      if (!v) throw new Error('Se perdió el inicio de sesión con Google. Prueba de nuevo.');
      return alEntrar(await remoto.canjearCodigo(codigo, v));
    },
    // ¿La cuenta es Pro? { pro, hasta }. Sin señal usa lo último que se supo en este celular.
    // Por ahora no bloquea nada: es la base para cobrar más adelante.
    async plan() {
      const clave = usuario ? `gym-plan-${usuario.id}` : null;
      const copia = () => { try { return JSON.parse(almacen.getItem(clave)) || { pro: false }; } catch { return { pro: false }; } };
      if (!usuario || !remoto) return { pro: false };
      try {
        const s = await remoto.suscripcion();
        const vigente = !!s && ['prueba', 'activa'].includes(s.estado) && (!s.hasta || new Date(s.hasta) > new Date());
        const p = { pro: vigente, hasta: vigente ? s.hasta || null : null };
        try { almacen.setItem(clave, JSON.stringify(p)); } catch { /* sin espacio */ }
        return p;
      } catch { return copia(); }
    },
    // Borra la cuenta en la nube y la copia de este celular. Sin cuenta, borra solo lo del celular.
    // Si la función no existe en Supabase (falta correr esquema.sql), lanza error con estado 404.
    async borrar() {
      const nombre = local ? local.nombre : null;
      if (usuario) {
        if (!remoto) throw new Error('Falta configurar Supabase (config.js)');
        await remoto.fotosVaciar();
        await remoto.borrarCuenta();
      }
      if (local) local.cerrar();
      local = null;
      if (nombre && idb) {
        await new Promise((ok, mal) => { const r = idb.deleteDatabase(nombre); r.onsuccess = () => ok(); r.onerror = () => mal(r.error); r.onblocked = () => ok(); });
      }
      const id = usuario ? usuario.id : null;
      try { guardarCola(leerCola().filter((c) => (id ? c.dueno !== id : c.dueno))); } catch { /* sin espacio: queda la cola */ }
      await usarBase(null);
      await avisar();
    },
    // Lo que no alcanzó a subir queda guardado en el celular y sube al volver a entrar.
    async salir() {
      if (remoto) await remoto.salir();
      await usarBase(null);
      await avisar();
    },
  };

  // ---- Rutinas ----------------------------------------------------------

  const rutinas = {
    async listar() {
      return vivas(await local.todas('rutinas')).sort((a, b) => a.orden - b.orden).map(limpiar);
    },
    obtener: async (id) => { const r = await local.una('rutinas', id); return r && !r.borrado ? limpiar(r) : null; },
    // { id?, nombre, orden?, slots }
    guardar: (r) => guardar('rutinas', { orden: 0, slots: [], ...r, id: r.id || nuevoId() }),
    borrar: (id) => borrar('rutinas', id),
  };

  // ---- Sesiones ---------------------------------------------------------

  const sesiones = {
    iniciar: ({ rutina_id = null, rutina_nombre = null, inicio = ahora() } = {}) =>
      guardar('sesiones', { id: nuevoId(), rutina_id, rutina_nombre, inicio, fin: null, notas: null }),
    terminar: (id, { notas } = {}) => cambiar('sesiones', id, { fin: ahora(), ...(notas !== undefined ? { notas } : {}) }),
    cambiar: (id, cambios) => cambiar('sesiones', id, cambios),
    borrar: (id) => borrar('sesiones', id),
    obtener: async (id) => { const s = await local.una('sesiones', id); return s && !s.borrado ? limpiar(s) : null; },
    // Sesiones entre dos fechas (texto ISO), de la más nueva a la más vieja.
    async listar({ desde = '', hasta = '￿' } = {}) {
      const filas = await local.porIndice('sesiones', 'inicio', IDBKeyRange.bound(desde, hasta));
      return vivas(filas).sort((a, b) => b.inicio.localeCompare(a.inicio)).map(limpiar);
    },
  };

  // ---- Series -----------------------------------------------------------

  const series = {
    // { sesion_id, ejercicio_id, numero, peso, unidad, reps, rir, slot_id?, opcion?, posicion?, drop_de?, biserie_con?, aviso_orden? }
    agregar(s) {
      if (!s.sesion_id || !s.ejercicio_id || !s.numero) throw new Error('Falta sesion_id, ejercicio_id o numero');
      return guardar('series', {
        unidad: 'kg', peso: null, reps: null, rir: null, slot_id: null, opcion: null, posicion: null,
        drop_de: null, biserie_con: null, aviso_orden: null, hecha_en: ahora(), ...s, id: s.id || nuevoId(),
      });
    },
    cambiar: (id, cambios) => cambiar('series', id, cambios),
    borrar: (id) => borrar('series', id),
    async deSesion(sesionId) {
      const filas = vivas(await local.porIndice('series', 'sesion', sesionId));
      return filas.sort((a, b) => (a.posicion ?? 0) - (b.posicion ?? 0) || a.numero - b.numero).map(limpiar);
    },
    // La última vez que se hizo un ejercicio (sin contar la sesión de hoy):
    // { sesion, series: [...] } o null. Sirve para "sesión anterior" y "meta de hoy".
    async ultimaVez(ejercicioId, { sinSesion = null } = {}) {
      const filas = vivas(await local.porIndice('series', 'ejercicio',
        IDBKeyRange.bound([ejercicioId, ''], [ejercicioId, '￿'])))
        .filter((f) => f.sesion_id !== sinSesion)
        .sort((a, b) => b.hecha_en.localeCompare(a.hecha_en));
      if (!filas.length) return null;
      const sid = filas[0].sesion_id;
      return {
        sesion: await sesiones.obtener(sid),
        series: filas.filter((f) => f.sesion_id === sid).sort((a, b) => a.numero - b.numero).map(limpiar),
      };
    },
    // Todas las series entre dos fechas (para el conteo semanal por músculo).
    async entre(desde, hasta) {
      const filas = vivas(await local.todas('series'));
      return filas.filter((f) => f.hecha_en >= desde && f.hecha_en < hasta).map(limpiar);
    },
  };

  // ---- Ajustes ----------------------------------------------------------

  const ID_AJUSTES = () => (usuario ? usuario.id : 'invitado');
  const ajustes = {
    async leer() {
      const a = await local.una('ajustes', ID_AJUSTES());
      const datos = a?.datos || {};
      // El dato inicial viaja con el enlace de confirmación. Los ajustes
      // posteriores de la cuenta, incluso un peso borrado, tienen prioridad.
      const inicial = usuario?.pesoInicialKg;
      return Number.isFinite(inicial) && inicial > 0 && !Object.hasOwn(datos, 'perfil')
        ? { ...datos, perfil: { pesoKg: inicial, ...(usuario.sexoInicial ? { sexo: usuario.sexoInicial } : {}) } } : datos;
    },
    guardar: (cambios) => enTurno(async () => {
      const id = ID_AJUSTES();
      const a = await local.una('ajustes', id);
      // _base: cómo estaban en la última sincronización (ver juntarAjustes); se mantiene mientras haya algo sin subir
      const _base = a ? (a._pendiente ? a._base : a.datos) : {};
      return guardar('ajustes', { ...(a || {}), _base, id, datos: { ...(a ? a.datos : {}), ...cambios } });
    }),
  };

  // ---- Ajustes de la app (para todos) ------------------------------------
  // Se guarda una copia en el celular para aplicarla al abrir, sin esperar la red.

  const CLAVE_APP = 'gym-config-app';
  const app = {
    copia() { try { return JSON.parse(almacen.getItem(CLAVE_APP)) || {}; } catch { return {}; } },
    // Trae los ajustes de la nube (o la copia si no hay señal o falta la tabla).
    async leer() {
      if (!remoto) return app.copia();
      try {
        const d = await remoto.leerConfigApp();
        if (d) almacen.setItem(CLAVE_APP, JSON.stringify(d));
        return d || app.copia();
      } catch { return app.copia(); }
    },
    async esAdmin() {
      if (!remoto || !usuario) return false;
      try { return await remoto.esAdmin(); } catch { return false; }
    },
    // Uso de la app por semana, solo números (administradores). Lanza error 404 si falta la función en Supabase.
    errores() { if (!remoto) throw new Error('Falta configurar Supabase (config.js)'); return remoto.listarErrores(); },
    metricas(semanas = 12) { if (!remoto) throw new Error('Falta configurar Supabase (config.js)'); return remoto.metricasUso(semanas); },
    async guardar(cambios) {
      if (!remoto) throw new Error('Falta configurar Supabase (config.js)');
      const datos = { ...app.copia(), ...cambios };
      await remoto.guardarConfigApp(datos);
      almacen.setItem(CLAVE_APP, JSON.stringify(datos));
      return datos;
    },
  };

  // ---- Comentarios sobre la app (burbuja) ------------------------------
  // Se anotan primero en el celular y se envían cuando hay señal y cuenta.
  // La cola es del aparato: si nadie ha entrado, espera a que alguien entre.

  const CLAVE_COM = 'gym-comentarios-cola';
  const leerCola = () => { try { return JSON.parse(almacen.getItem(CLAVE_COM)) || []; } catch { return []; } };
  // Si no se puede guardar (celular sin espacio) se avisa: el comentario no se da por enviado.
  const guardarCola = (c) => almacen.setItem(CLAVE_COM, JSON.stringify(c));
  // Cada comentario recuerda quién lo dejó: solo sale con la cuenta de su dueño (los de invitado, con la primera que entre).
  const mios = (c) => !c.dueno || (usuario && c.dueno === usuario.id);
  let enviandoCom = null;
  const comentarios = {
    pendientes: () => leerCola().filter(mios).length,
    // { texto, pantalla, vista, x?, y?, elemento?, version? } → { enviado: bool }. Lanza error si no se pudo ni enviar ni guardar.
    async enviar(c) {
      const fila = { ...c, id: nuevoId(), hecho_en: ahora(), dueno: usuario ? usuario.id : null };
      try { guardarCola([...leerCola(), fila]); }
      catch (e) {
        // sin espacio en el celular: se intenta mandar directo
        if (!remoto || !usuario) throw e;
        const { dueno, ...sinDueno } = fila;
        await remoto.enviarComentario(sinDueno);
        return { enviado: true };
      }
      await comentarios.subir();
      return { enviado: !leerCola().some((x) => x.id === fila.id) };
    },
    subir() {
      if (!remoto || !usuario) return Promise.resolve(false);
      if (!enviandoCom) {
        enviandoCom = (async () => {
          try {
            for (const c of leerCola().filter(mios)) {
              const { dueno, ...sinDueno } = c;
              try { await remoto.enviarComentario(sinDueno); }
              catch (e) { if (e.estado !== 409) throw e; } // 409: ya había llegado
              guardarCola(leerCola().filter((x) => x.id !== c.id));
            }
            return true;
          } catch { return false; } finally { enviandoCom = null; }
        })();
      }
      return enviandoCom;
    },
    // Un administrador recibe todos; los demás, solo los suyos (lo filtra la base).
    listar: () => { if (!remoto) throw new Error('Falta configurar Supabase (config.js)'); return remoto.listarComentarios(); },
    marcar: (id, resuelto) => { if (!remoto) throw new Error('Falta configurar Supabase (config.js)'); return remoto.marcarComentario(id, resuelto); },
  };

  // ---- Errores de la app (ver errores.js) -------------------------------
  let enviandoErr = false;
  async function subirErrores() {
    const E = globalThis.GYM_ERRORES;
    if (!E || !remoto || !usuario || enviandoErr) return;
    enviandoErr = true;
    const cola = E.sacar();
    try { while (cola.length) { await remoto.anotarError(cola[0]); cola.shift(); } }
    catch { E.devolver(cola); } // sin señal, o la base todavía no tiene la función: se reintenta después
    finally { enviandoErr = false; }
  }

  // ---- Notificaciones (ver notificaciones.js) ---------------------------
  // Se pierden sin señal a propósito: la app vuelve a subirlas la próxima vez que se abre.
  const avisos = remoto && {
    llave: () => remoto.avisosLlave(),
    guardarAparato: ({ endpoint, keys }) => remoto.avisosRpc('guardar_aparato', { endpoint, p256dh: keys.p256dh, auth: keys.auth }),
    quitarAparato: (endpoint) => remoto.avisosRpc('quitar_aparato', { endpoint }),
    guardar: (lista, grupo) => remoto.avisosRpc('guardar_avisos', { lista, grupo }),
  };

  // Todo lo de la cuenta (o de este celular, sin cuenta), para descargarlo.
  async function exportar() {
    const datos = { app: 'Woodgym', exportado_en: ahora(), cuenta: usuario ? { email: usuario.email, nombre: usuario.nombre, peso_inicial_kg: usuario.pesoInicialKg, sexo_inicial: usuario.sexoInicial } : null };
    for (const t of TABLAS) datos[t] = vivas(await local.todas(t)).map(limpiar);
    return datos;
  }

  await avisar();
  if (usuario) sincronizar();

  // Fotos de progreso: solo con cuenta. Las ordena app/fisico.js
  const fotos = remoto ? { subir: remoto.fotoSubir, bajar: remoto.fotoBajar, borrar: remoto.fotosBorrar } : null;

  return {
    fotos, cuenta, rutinas, sesiones, series, ajustes, app, comentarios, avisos, sincronizar, exportar,
    estado: () => ({ ...estado, usuario }),
    // f(estado) se llama cada vez que cambia algo (pendientes, sincronizando, error, usuario).
    alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); },
  };
}
