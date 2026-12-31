// Cliente mínimo de Supabase, sin dependencias.
// Habla directo con dos servicios de Supabase por HTTP:
//   - /auth/v1  → cuentas (crear, entrar con correo o Google, renovar la sesión, salir)
//   - /rest/v1  → tablas (leer y guardar filas)
// Solo usa la clave pública (anon o publishable). Nunca pongas acá la clave secreta.

// Versión de la política de privacidad y términos (app/privacidad.html) que acepta quien crea cuenta.
const PRIVACIDAD = '2026-12-31';
const ESPERA_MAX_MS = 30000; // con mala señal un pedido puede quedar colgado: se corta y se reintenta después
const MARGEN_RENOVAR = 60; // segundos antes de que venza el pase para renovarlo

// El campo peso de la nube acepta solo valores no negativos. La extensión
// versionada (nació con las dominadas) conserva el peso corporal y la asistencia en la misma
// fila usando el campo de texto existente. IndexedDB y las exportaciones ven
// los valores originales, y un aviso de orden previo se conserva.
const SERIE_DOM_V1 = 'woodgym:dominadas:v1:';
// Lo que la base acepta: reps enteras, RIR de 0 a 10 y peso bajo 10.000. Una serie anotada con «8,5» reps la rechazaba
// y se quedaba sin subir para siempre; acá se ajusta, también para las que ya estaban esperando en el celular.
const entre = (v, a, b) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : null);
const ajustarSerie = (f) => ({ ...f,
  ...('reps' in f ? { reps: f.reps == null ? null : entre(Math.round(f.reps), 0, 9999) } : {}),
  ...('rir' in f ? { rir: f.rir == null ? null : entre(Math.round(f.rir), 0, 10) } : {}),
  ...('peso' in f ? { peso: f.peso == null ? null : entre(+f.peso, -9999, 9999) } : {}) });
function serieParaNube(original) {
  const fila = ajustarSerie(original);
  if (!Object.hasOwn(fila, 'peso_corporal_kg') && !(fila.peso < 0)) return fila; // en cualquier ejercicio: la nube rechaza la fila si van sueltos
  const { peso_corporal_kg, ...f } = fila;
  const ext = { corporal: peso_corporal_kg ?? null, asistencia: f.peso < 0 ? f.peso : null, aviso: f.aviso_orden ?? null };
  return { ...f, peso: ext.asistencia == null ? f.peso : null, aviso_orden: SERIE_DOM_V1 + JSON.stringify(ext) };
}
function serieDesdeNube(fila) {
  if (!fila.aviso_orden?.startsWith(SERIE_DOM_V1)) return fila;
  try {
    const { corporal, asistencia, aviso } = JSON.parse(fila.aviso_orden.slice(SERIE_DOM_V1.length));
    return { ...fila, peso: asistencia ?? fila.peso, peso_corporal_kg: corporal, aviso_orden: aviso };
  } catch { return fila; }
}

export class ErrorRemoto extends Error {
  constructor(mensaje, estado, detalle) {
    super(mensaje);
    this.estado = estado;   // código HTTP (0 = sin conexión)
    this.detalle = detalle;
  }
}

export function crearRemoto({ url, clave, guardarPase, leerPase }) {
  const base = url.replace(/\/+$/, '');

  async function pedir(ruta, { metodo = 'GET', cuerpo, pase, cabeceras = {}, keepalive = false } = {}) {
    const h = { apikey: clave, ...cabeceras };
    if (pase) h.Authorization = `Bearer ${pase.access_token}`;
    if (cuerpo !== undefined) h['Content-Type'] = 'application/json';
    let r, texto;
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), ESPERA_MAX_MS);
    try {
      r = await fetch(base + ruta, {
        method: metodo,
        headers: h,
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
        signal: corte.signal, keepalive, // keepalive: termina aunque se cierre la app
      });
      texto = await r.text();
    } catch (e) {
      throw new ErrorRemoto('Sin conexión con Supabase', 0, e);
    } finally { clearTimeout(reloj); }
    let datos = null;
    if (texto) { try { datos = JSON.parse(texto); } catch { datos = texto; } }
    if (!r.ok) {
      const m = (datos && (datos.msg || datos.message || datos.error_description || datos.error)) || r.statusText;
      throw new ErrorRemoto(String(m), r.status, datos);
    }
    return datos;
  }

  function aPase(d) {
    if (!d || !d.access_token) return null;
    return {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
      usuario: aUsuario(d.user),
    };
  }

  // El nombre lo guarda la app al crear la cuenta (`nombre`); Google trae `full_name` o `name`.
  function aUsuario(u) {
    const m = u.user_metadata || {};
    const googleNuevo = u.app_metadata?.provider === 'google'
      && Math.abs(Date.parse(u.last_sign_in_at) - Date.parse(u.created_at)) < 60_000;
    return { id: u.id, email: u.email, nombre: m.nombre || m.full_name || m.name || '',
      // peso y sexo: hasta 2026-12-31 se pedían al crear la cuenta
      pesoInicialKg: m.peso_inicial_kg, sexoInicial: m.sexo_inicial, googleNuevo };
  }
  const conVuelta = (ruta, volverA) => (volverA ? `${ruta}?redirect_to=${encodeURIComponent(volverA)}` : ruta);

  // ---- Cuentas ----------------------------------------------------------

  // `volverA`: a dónde lleva el enlace del correo de confirmación (tiene que
  // estar en las Redirect URLs de Supabase; si no, usa la Site URL).
  async function crearCuenta(email, clave_, nombre, volverA) {
    const d = await pedir(conVuelta('/auth/v1/signup', volverA), {
      metodo: 'POST', cuerpo: { email, password: clave_, data: { nombre, acepto_privacidad: PRIVACIDAD, acepto_en: new Date().toISOString() } },
    });
    // Con "Confirm email" prendido, si el correo ya tiene cuenta Supabase no
    // da error (para no revelar quién está registrado): devuelve un usuario sin identidades.
    const u = d && (d.user || d);
    if (u && Array.isArray(u.identities) && u.identities.length === 0) {
      throw new ErrorRemoto('User already registered', 422, d);
    }
    const pase = aPase(d);
    if (pase) await guardarPase(pase);
    // Si Supabase pide confirmar el correo, no llega pase todavía.
    return { pase, confirmarCorreo: !pase };
  }

  async function reenviarConfirmacion(email, volverA) {
    await pedir(conVuelta('/auth/v1/resend', volverA), { metodo: 'POST', cuerpo: { type: 'signup', email } });
  }

  // Al tocar el enlace del correo, Supabase vuelve a la app con el pase en la
  // dirección (#access_token=…). Se pide el usuario para armar el pase completo.
  async function paseDeEnlace(h) {
    const access_token = h.get('access_token');
    const u = await pedir('/auth/v1/user', { pase: { access_token } });
    const pase = aPase({
      access_token, refresh_token: h.get('refresh_token'),
      expires_at: Number(h.get('expires_at')) || undefined, expires_in: Number(h.get('expires_in')) || undefined,
      user: u,
    });
    await guardarPase(pase);
    return pase;
  }

  async function entrar(email, clave_) {
    const d = await pedir('/auth/v1/token?grant_type=password', {
      metodo: 'POST', cuerpo: { email, password: clave_ },
    });
    const pase = aPase(d);
    await guardarPase(pase);
    return pase;
  }

  // Entrar con Google (flujo PKCE de Supabase Auth): la app manda al usuario a
  // Google y Google lo devuelve a `volverA` con ?code=…; ese código se canjea
  // por el pase usando el `verificador` que solo conoce este celular.
  // `prompt`: Google pregunta siempre con qué cuenta. Sin eso entra solo con la última
  // y no hay forma de cambiar de cuenta (Franco, 2026-12-24).
  function urlGoogle(volverA, desafio) {
    const q = new URLSearchParams({
      provider: 'google', redirect_to: volverA,
      code_challenge: desafio, code_challenge_method: 's256', prompt: 'select_account',
    });
    return `${base}/auth/v1/authorize?${q}`;
  }

  async function canjearCodigo(codigo, verificador) {
    const d = await pedir('/auth/v1/token?grant_type=pkce', {
      metodo: 'POST', cuerpo: { auth_code: codigo, code_verifier: verificador },
    });
    const pase = aPase(d);
    await guardarPase(pase);
    return pase;
  }

  async function salir() {
    const pase = await leerPase();
    await guardarPase(null);
    if (pase) { try { await pedir('/auth/v1/logout', { metodo: 'POST', pase }); } catch { /* da igual */ } }
  }

  // Devuelve un pase vigente, renovándolo si está por vencer. null si no hay sesión.
  let renovando = null;
  async function paseVigente() {
    const pase = await leerPase();
    if (!pase) return null;
    if (pase.expires_at - MARGEN_RENOVAR > Date.now() / 1000) return pase;
    if (!renovando) {
      renovando = (async () => {
        try {
          const d = await pedir('/auth/v1/token?grant_type=refresh_token', {
            metodo: 'POST', cuerpo: { refresh_token: pase.refresh_token },
          });
          const nuevo = aPase(d);
          await guardarPase(nuevo);
          return nuevo;
        } catch (e) {
          // Pase rechazado (no es falta de señal): hay que volver a entrar.
          // 408 y 429 (muchos pedidos) son pasajeros: no cierran la sesión.
          if ([400, 401, 403, 404, 422].includes(e.estado)) {
            // otra pestaña pudo renovarlo recién: entonces sirve ese
            const otro = await leerPase();
            if (otro && otro.refresh_token !== pase.refresh_token) return otro;
            await guardarPase(null);
          }
          throw e;
        } finally {
          renovando = null;
        }
      })();
    }
    return renovando;
  }

  // ---- Tablas -----------------------------------------------------------

  // Sube filas; si el id ya existe, la actualiza (la base decide cuál versión gana).
  // Supabase exige que todas las filas de un envío tengan los mismos campos
  // ("All object keys must match"), y filas de versiones distintas de la app
  // pueden traer campos distintos. Por eso se mandan agrupadas por campos.
  async function subir(tabla, filas) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    const grupos = new Map();
    for (const fila of filas) {
      const f = tabla === 'series' ? serieParaNube(fila) : fila;
      const firma = Object.keys(f).sort().join(',');
      if (!grupos.has(firma)) grupos.set(firma, []);
      grupos.get(firma).push(f);
    }
    for (const grupo of grupos.values()) {
      await pedir(`/rest/v1/${tabla}?on_conflict=id`, {
        metodo: 'POST', cuerpo: grupo, pase,
        cabeceras: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      });
    }
  }

  // Baja las filas que llegaron a la base después de `desde` (texto ISO).
  async function bajar(tabla, desde, limite = 1000, salto = 0) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    const q = `select=*&order=servidor_en.asc,id.asc&limit=${limite}&offset=${salto}` +
      (desde ? `&servidor_en=gt.${encodeURIComponent(desde)}` : '');
    const filas = await pedir(`/rest/v1/${tabla}?${q}`, { pase });
    return tabla === 'series' ? filas.map(serieDesdeNube) : filas;
  }

  // ---- Ajustes de la app (iguales para todos; solo un administrador los cambia) ----

  async function leerConfigApp() {
    let pase = null; try { pase = await paseVigente(); } catch { /* se lee igual sin sesión */ }
    const filas = await pedir('/rest/v1/config_app?id=eq.app&select=datos', { pase });
    return filas && filas[0] ? filas[0].datos : null;
  }

  async function esAdmin() {
    const pase = await paseVigente();
    if (!pase) return false;
    const filas = await pedir(`/rest/v1/admins?select=user_id&user_id=eq.${pase.usuario.id}`, { pase });
    return Array.isArray(filas) && filas.length > 0;
  }

  async function guardarConfigApp(datos) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    await pedir('/rest/v1/config_app?on_conflict=id', {
      metodo: 'POST', cuerpo: { id: 'app', datos, actualizado_en: new Date().toISOString() }, pase,
      cabeceras: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    });
  }

  // ---- Comentarios sobre la app (cada uno deja los suyos; un administrador los ve todos) ----

  async function enviarComentario(fila) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    await pedir('/rest/v1/comentarios', { metodo: 'POST', cuerpo: fila, pase, cabeceras: { Prefer: 'return=minimal' } });
  }

  async function listarComentarios(limite = 300) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    return pedir(`/rest/v1/comentarios?select=*&order=creado_en.desc&limit=${limite}`, { pase });
  }

  async function marcarComentario(id, resuelto) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    await pedir(`/rest/v1/comentarios?id=eq.${encodeURIComponent(id)}`, {
      metodo: 'PATCH', cuerpo: { resuelto }, pase, cabeceras: { Prefer: 'return=minimal' },
    });
  }

  // Plan de la cuenta conectada: la fila de suscripciones (solo se puede leer la propia) o null.
  async function suscripcion() {
    const pase = await paseVigente();
    if (!pase) return null;
    const filas = await pedir('/rest/v1/suscripciones?select=plan,estado,fuente,hasta', { pase });
    return Array.isArray(filas) && filas[0] ? filas[0] : null;
  }

  // Números de uso por semana (solo para administradores; función metricas_uso de esquema.sql).
  async function metricasUso(semanas = 12) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    return pedir('/rest/v1/rpc/metricas_uso', { metodo: 'POST', cuerpo: { semanas }, pase });
  }

  // Notificaciones (supabase/functions/avisos y las funciones de avisos de esquema.sql). Error 404: falta activarlas en Supabase.
  async function avisosLlave() {
    const r = await pedir('/functions/v1/avisos');
    if (!r || !r.publica) throw new ErrorRemoto('Falta la llave de las notificaciones', 404, r);
    return r.publica;
  }
  async function avisosRpc(nombre, cuerpo) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    return pedir(`/rest/v1/rpc/${nombre}`, { metodo: 'POST', cuerpo, pase, keepalive: true });
  }

  // Errores de la app: cualquiera con cuenta los anota (sin decir quién); solo un administrador los lee.
  async function anotarError(f) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    await pedir('/rest/v1/rpc/anotar_error', { metodo: 'POST', cuerpo: f, pase });
  }

  async function listarErrores() {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    return pedir('/rest/v1/errores?select=*&order=ultimo_en.desc&limit=30', { pase });
  }

  // ---- Fotos de progreso (Supabase Storage, espacio privado `fisico`; supabase/cambios/0003) ----
  // Cada una en la carpeta de su cuenta: <cuenta>/<foto>.jpg. Las reglas de la base no dejan tocar otra carpeta.
  async function archivo(ruta, opciones = {}, leer = (r) => r.json()) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 2 * ESPERA_MAX_MS); // una foto demora más que un texto
    try {
      const r = await fetch(base + '/storage/v1/object' + ruta(pase.usuario.id), { ...opciones, headers: { apikey: clave, Authorization: `Bearer ${pase.access_token}`, ...opciones.headers }, signal: corte.signal });
      if (!r.ok) { const d = await r.json().catch(() => ({})); throw new ErrorRemoto(String(d.message || r.statusText), Number(d.statusCode) || r.status, d); }
      return await leer(r);
    } catch (e) {
      if (e instanceof ErrorRemoto) throw e;
      throw new ErrorRemoto('Sin conexión con Supabase', 0, e);
    } finally { clearTimeout(reloj); }
  }
  const json = (metodo, cuerpo) => ({ method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  const fotoSubir = (id, bytes) => archivo((u) => `/fisico/${u}/${id}.jpg`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }, body: bytes });
  const fotoBajar = (id) => archivo((u) => `/authenticated/fisico/${u}/${id}.jpg`, { cache: 'no-store' }, (r) => r.arrayBuffer());
  async function fotosBorrar(ids) {
    const pase = await paseVigente();
    if (pase && ids.length) await archivo(() => '/fisico', json('DELETE', { prefixes: ids.map((id) => `${pase.usuario.id}/${id}.jpg`) }));
  }
  // Antes de borrar la cuenta: después ya nadie tendría permiso para borrarlas
  async function fotosVaciar() {
    for (let n = 0; n < 20; n++) {
      let xs;
      try { const pase = await paseVigente(); xs = await archivo(() => '/list/fisico', json('POST', { prefix: pase ? pase.usuario.id : '-', limit: 100, offset: 0 })); }
      catch (e) { if ([400, 404].includes(e.estado) && /bucket/i.test(e.message)) return; throw e; } // la base todavía no tiene el espacio de fotos
      if (!xs.length) return;
      await fotosBorrar(xs.map((x) => x.name.replace(/\.jpg$/, '')));
    }
    throw new ErrorRemoto('No se pudieron borrar las fotos', 500);
  }

  // Borra la cuenta de quien está conectado y todo lo suyo (función borrar_mi_cuenta de esquema.sql).
  async function borrarCuenta() {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    await pedir('/rest/v1/rpc/borrar_mi_cuenta', { metodo: 'POST', cuerpo: {}, pase });
    await guardarPase(null);
  }

  // ---- Permiso a una IA (conector de Woodgym, OAuth 2.1 de Supabase) ------
  // La página app/autorizar.html las usa para que la persona acepte o rechace que su
  // Claude o ChatGPT lea sus datos. Ver docs/conector-ia.md.

  // Qué IA pide permiso. Si ya lo había dado, Supabase devuelve solo { redirect_url }.
  async function autorizacion(id) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    return pedir(`/auth/v1/oauth/authorizations/${encodeURIComponent(id)}`, { pase });
  }

  // accion: 'approve' o 'deny'. Devuelve { redirect_url } para volver a la IA.
  async function decidirAutorizacion(id, accion) {
    const pase = await paseVigente();
    if (!pase) throw new ErrorRemoto('No hay sesión iniciada', 401);
    return pedir(`/auth/v1/oauth/authorizations/${encodeURIComponent(id)}/consent`, { metodo: 'POST', cuerpo: { action: accion }, pase });
  }

  return { crearCuenta, reenviarConfirmacion, paseDeEnlace, entrar, urlGoogle, canjearCodigo, salir, paseVigente, subir, bajar, leerConfigApp, esAdmin, guardarConfigApp,
    enviarComentario, listarComentarios, marcarComentario, borrarCuenta, metricasUso, anotarError, listarErrores, avisosLlave, avisosRpc, fotoSubir, fotoBajar, fotosBorrar, fotosVaciar, suscripcion, autorizacion, decidirAutorizacion };
}
