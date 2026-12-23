// Copia local en el celular (IndexedDB). La app lee y escribe siempre acá,
// tenga o no señal. La sincronización con Supabase va aparte (sincronizar.js).
//
// Cada usuario tiene su propia base local ("gym-<id>"). Antes de iniciar
// sesión se usa "gym-invitado"; al entrar, lo anotado como invitado se pasa
// a la cuenta.

export const TABLAS = ['rutinas', 'sesiones', 'series', 'ajustes'];
const VERSION = 1;

function promesa(req) {
  return new Promise((ok, mal) => {
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });
}

function fin(tx) {
  return new Promise((ok, mal) => {
    tx.oncomplete = () => ok();
    tx.onerror = () => mal(tx.error);
    tx.onabort = () => mal(tx.error);
  });
}

// ¿Dicen lo mismo? Sin contar lo que es de la sincronización ni el orden de los campos (la nube reordena los JSON).
const PROPIOS = ['_pendiente', 'user_id', 'servidor_en', 'actualizado_en', 'creado_en', '_base'];
const parejo = (v) => Array.isArray(v) ? v.map(parejo)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] != null).map((k) => [k, parejo(v[k])])) : v;
const contenido = (f) => { const r = { ...f }; for (const k of PROPIOS) delete r[k]; return JSON.stringify(parejo(r)); };

export async function abrirLocal(nombre, idb = globalThis.indexedDB) {
  let db = null, cerrada = false;
  async function conectar() {
    const req = idb.open(nombre, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const t of TABLAS) {
        if (!db.objectStoreNames.contains(t)) {
          const s = db.createObjectStore(t, { keyPath: 'id' });
          s.createIndex('pendiente', '_pendiente');
          if (t === 'series') {
            s.createIndex('sesion', 'sesion_id');
            s.createIndex('ejercicio', ['ejercicio_id', 'hecha_en']);
          }
          if (t === 'sesiones') s.createIndex('inicio', 'inicio');
        }
      }
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
    };
    const d = await promesa(req);
    // El celular puede cortar la conexión (el iPhone lo hace tras un rato en segundo plano): se vuelve a abrir sola al usarla.
    d.onclose = () => { if (db === d) db = null; };
    d.onversionchange = () => { d.close(); if (db === d) db = null; };
    return d;
  }
  db = await conectar();
  async function transaccion(...a) {
    if (cerrada) throw new Error('La copia local está cerrada');
    if (db) {
      try { return db.transaction(...a); } catch (e) { if (e.name !== 'InvalidStateError') throw e; db = null; }
    }
    db = await conectar();
    return db.transaction(...a);
  }

  const api = {
    nombre,

    async todas(tabla) {
      const tx = await transaccion(tabla);
      return promesa(tx.objectStore(tabla).getAll());
    },

    async una(tabla, id) {
      const tx = await transaccion(tabla);
      return (await promesa(tx.objectStore(tabla).get(id))) || null;
    },

    async porIndice(tabla, indice, rango) {
      const tx = await transaccion(tabla);
      return promesa(tx.objectStore(tabla).index(indice).getAll(rango));
    },

    async poner(tabla, filas) {
      const tx = await transaccion(tabla, 'readwrite');
      const s = tx.objectStore(tabla);
      for (const f of [].concat(filas)) s.put(f);
      await fin(tx);
    },

    async pendientes(tabla) {
      return api.porIndice(tabla, 'pendiente', 1);
    },

    async contarPendientes() {
      let n = 0;
      for (const t of TABLAS) {
        const tx = await transaccion(t);
        n += await promesa(tx.objectStore(t).index('pendiente').count(1));
      }
      return n;
    },

    // Marca como subidas solo las filas que no cambiaron mientras se subían.
    async marcarSubidas(tabla, filas) {
      const tx = await transaccion(tabla, 'readwrite');
      const s = tx.objectStore(tabla);
      for (const f of filas) {
        const r = s.get(f.id);
        r.onsuccess = () => {
          const actual = r.result;
          if (actual && actual.actualizado_en === f.actualizado_en) {
            actual._pendiente = 0;
            s.put(actual);
          }
        };
      }
      await fin(tx);
    },

    // Guarda lo que bajó de Supabase, salvo que acá haya una versión más nueva sin subir.
    async mezclarBajadas(tabla, filas) {
      const tx = await transaccion(tabla, 'readwrite');
      const s = tx.objectStore(tabla);
      let cambios = 0;
      for (const remota of filas) {
        const r = s.get(remota.id);
        r.onsuccess = () => {
          const local = r.result;
          if (local && local._pendiente && Date.parse(local.actualizado_en) > Date.parse(remota.actualizado_en)) return;
          if (!local || contenido(local) !== contenido(remota)) cambios++;
          s.put({ ...remota, _pendiente: 0 });
        };
      }
      await fin(tx);
      return cambios;
    },

    async leerMeta(clave) {
      const tx = await transaccion('meta');
      return (await promesa(tx.objectStore('meta').get(clave))) ?? null;
    },

    async guardarMeta(clave, valor) {
      const tx = await transaccion('meta', 'readwrite');
      tx.objectStore('meta').put(valor, clave);
      await fin(tx);
    },

    cerrar() { cerrada = true; if (db) db.close(); db = null; },
  };
  return api;
}

// Pasa todo lo del invitado a la base de la cuenta (como pendiente de subir) y vacía la del invitado.
// Los ajustes son una sola fila por persona: su id es el id de la cuenta.
export async function adoptarInvitado(invitado, cuenta, usuarioId, idb = globalThis.indexedDB) {
  let n = 0;
  for (const t of TABLAS) {
    let filas = await invitado.todas(t);
    if (t === 'ajustes') filas = filas.map((f) => ({ ...f, id: usuarioId }));
    if (!filas.length) continue;
    const ya = new Set((await cuenta.todas(t)).map((f) => f.id));
    const nuevas = filas.filter((f) => !ya.has(f.id)).map((f) => {
      const { user_id, ...resto } = f;
      return { ...resto, _pendiente: 1 };
    });
    if (nuevas.length) await cuenta.poner(t, nuevas);
    n += nuevas.length;
  }
  invitado.cerrar();
  await promesa(idb.deleteDatabase(invitado.nombre));
  return n;
}
