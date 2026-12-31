// Fotos de progreso (Francois 2026-12-31: «que ellos puedan subir una foto de su progreso, de su físico, mes a mes o en el tiempo que
// ellos quieran»). Viven en Progreso: una página con la comparación arriba y todas las fotos abajo, por año.
// Son privadas: viven en el celular, en su propia base (gym-fisico-<cuenta>), y con cuenta suben a un espacio privado de Supabase donde
// cada persona ve solo las suyas (Francois 2026-12-31: «sí, mejor en la nube… en Supabase»). Ninguna otra pantalla las muestra; en
// Progreso se ve cuántas hay, no la foto. Al dibujarlas de nuevo pierden también el lugar que guarda la cámara.
// En la nube, la foto va en Storage y sus datos en ajustes.datos.fotosFis: { id: [día, pose, momento, creada] }. Una eliminada queda
// como 0 (falta borrarla de Storage) o 1 (ya está). Nunca se quita un id: así otro celular sabe que se eliminó, y si la lista llega
// vacía por un error no se borra nada.
// Se carga ANTES que el código principal: usa S, DB, render… solo dentro de funciones.
const FIS_LADO = 1600, FIS_MINI = 300;
const FIS_POSES = { frente: 'Frente', lado: 'De lado', espalda: 'Espalda' };
const FIS_MOM = { ayunas: 'En ayunas', antes: 'Antes de entrenar', despues: 'Después de entrenar' };

// ---------- La base del celular ----------
const fisQuien = () => PRUEBAS ? 'pruebas' : DB?.estado().usuario?.id || 'invitado';
function fisBase(quien = fisQuien()) {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(`gym-fisico-${quien}`, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('fichas', { keyPath: 'id' }); r.result.createObjectStore('imagenes'); }; // aparte: la lista se lee sin cargar las fotos grandes
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = () => mal(r.error);
  });
}
// f recibe los dos almacenes y devuelve un pedido (o nada); se abre y se cierra cada vez: el iPhone corta las conexiones que quedan abiertas
async function fisTx(modo, f, quien) {
  const db = await fisBase(quien);
  try {
    return await new Promise((ok, mal) => {
      const tx = db.transaction(['fichas', 'imagenes'], modo), r = f(tx.objectStore('fichas'), tx.objectStore('imagenes'));
      tx.oncomplete = () => ok(r?.result); tx.onerror = tx.onabort = () => mal(tx.error);
    });
  } finally { db.close(); }
}
const fisPoner = (ficha, img, quien) => fisTx('readwrite', (a, b) => { a.put(ficha); if (img) b.put(img, ficha.id); }, quien);
const fisBorrarBase = quien => new Promise(ok => { const r = indexedDB.deleteDatabase(`gym-fisico-${quien}`); r.onsuccess = r.onerror = r.onblocked = () => ok(); });
const fisOrden = xs => xs.sort((a, b) => b.dia.localeCompare(a.dia) || b.creado - a.creado); // la más nueva primero

// Lee las de esta cuenta. Lo guardado sin cuenta pasa a la cuenta al entrar, igual que los entrenamientos
async function fisCargar() {
  const quien = fisQuien(); if (S.fis?.quien === quien) { fisSync(); return; }
  if (S.fis) { fisSuelta(); S.fis = S.fisF = S.fisV = S.fisElige = S.fisPar = null; }
  try {
    if (quien !== 'invitado' && quien !== 'pruebas') {
      const xs = await fisTx('readonly', a => a.getAll(), 'invitado');
      for (const x of xs) await fisPoner(x, await fisTx('readonly', (_, b) => b.get(x.id), 'invitado'));
      if (xs.length) await fisBorrarBase('invitado');
    }
    const lista = fisOrden(await fisTx('readonly', a => a.getAll())), fijo = await navigator.storage?.persisted?.().catch(() => false);
    if (fisQuien() !== quien) return;
    S.fis = { quien, lista, fijo: !!fijo };
  } catch (e) { console.warn(e); if (fisQuien() === quien) S.fis = { quien, lista: [], error: true }; }
  if (S.tab === 'progreso') renderFondo();
  fisSync();
}

// ---------- La nube ----------
const fisConNube = () => !!(DB?.fotos && S.fis?.quien === fisQuien() && !S.fis.error && !['invitado', 'pruebas'].includes(S.fis.quien) && DB.estado().usuario?.id === S.fis.quien);
const fisDatos = x => [x.dia, x.pose, x.mom || null, x.creado];
function fisAnota(cambio) { S.fotosFis = { ...(S.fotosFis || {}), ...cambio }; const fotosFis = S.fotosFis; return enCola(() => DB.ajustes.guardar({ fotosFis })); }
const fisPorSubir = () => fisConNube() ? S.fis.lista.filter(x => !x.sube).length : 0;
// Una a la vez y en orden. Subir va siempre; bajar las que faltan (celular nuevo), solo con la página abierta, para no gastar datos
let fisAndando = null, fisOtra = false;
function fisSync() {
  if (!fisConNube() || navigator.onLine === false) return;
  if (fisAndando) { fisOtra = true; return; }
  const quien = S.fis.quien, sigue = () => fisConNube() && S.fis.quien === quien, pinta = () => { if (S.pag === 'fotos') renderFondo(); };
  fisAndando = (async () => {
    const nube = () => S.fotosFis || {}, pon = async (y, img) => { await fisPoner(y, img, quien); if (sigue()) S.fis.lista = fisOrden([...S.fis.lista.filter(z => z.id !== y.id), y]); };
    for (const x of [...S.fis.lista]) { // lo que cambió en otro celular
      const m = nube()[x.id]; if (!sigue()) return;
      if (m === 0 || m === 1) { await fisTx('readwrite', (a, b) => { a.delete(x.id); b.delete(x.id); }, quien); if (sigue()) S.fis.lista = S.fis.lista.filter(y => y.id !== x.id); }
      else if (m && JSON.stringify(m) !== JSON.stringify(fisDatos(x))) await pon({ ...x, dia: m[0], pose: FIS_POSES[m[1]] ? m[1] : x.pose, mom: m[2], creado: m[3] });
    }
    pinta();
    for (const { id } of S.fis.lista.filter(x => !x.sube)) {
      const img = await fisTx('readonly', (_, b) => b.get(id), quien); if (!sigue()) return; if (!img) continue;
      await DB.fotos.subir(id, img); if (!sigue()) return;
      const x = fisDe(id); if (!x) { fisOtra = true; continue; } // se eliminó mientras subía: el 0 ya quedó anotado
      await pon({ ...x, sube: 1 }); await fisAnota({ [id]: fisDatos(x) }); pinta();
    }
    const fuera = Object.keys(nube()).filter(id => nube()[id] === 0 && !fisDe(id)); if (fuera.length && sigue()) { await DB.fotos.borrar(fuera); if (sigue()) await fisAnota(Object.fromEntries(fuera.filter(id => nube()[id] === 0).map(id => [id, 1]))); }
    const faltan = () => Object.entries(nube()).filter(([id, m]) => Array.isArray(m) && FIS_POSES[m[1]] && !fisDe(id) && !perdidas.has(id)).sort((a, b) => b[1][0].localeCompare(a[1][0])), perdidas = new Set();
    for (let f; S.pag === 'fotos' && sigue() && (f = faltan()).length;) {
      const [id, m] = f[0]; S.fisBaja = f.length; pinta();
      try { const img = await DB.fotos.bajar(id), mini = (await fisDibuja(new Blob([img], { type: 'image/jpeg' })))(FIS_MINI).toDataURL('image/jpeg', .8); if (sigue() && Array.isArray(nube()[id])) await pon({ id, dia: m[0], pose: m[1], mom: m[2], creado: m[3], mini, sube: 1 }, img); }
      catch (e) { if (![400, 404].includes(e.estado)) throw e; perdidas.add(id); }
    }
  })().then(() => { S.fisMal = false; }, e => { S.fisMal = e?.estado !== 0; console.warn(e); fisOtra = false; })
    .finally(() => { fisAndando = null; S.fisBaja = 0; if (S.tab === 'progreso') renderFondo(); if (fisOtra) { fisOtra = false; fisSync(); } });
}
addEventListener('online', () => fisSync());

// La foto grande se lee al mostrarla; mientras, va la chica. Se guardan pocas en memoria
const fisUrls = new Map();
function fisSuelta(menos = 0) { for (const [k, u] of fisUrls) { if (fisUrls.size <= menos) break; URL.revokeObjectURL(u); fisUrls.delete(k); } }
function fisImg(x, alt) {
  const u = fisUrls.get(x.id);
  if (!u) fisTx('readonly', (_, b) => b.get(x.id)).then(buf => {
    if (!buf || S.pag !== 'fotos' || fisUrls.has(x.id) || !fisDe(x.id)) return; // pudo salir de la página mientras se leía
    fisSuelta(5); const url = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })); fisUrls.set(x.id, url);
    document.querySelectorAll(`img[data-fis="${x.id}"]`).forEach(i => { i.src = url; });
  }).catch(() => {});
  return `<img data-fis="${x.id}" src="${u || x.mini}" alt="${alt}" draggable="false">`;
}

// ---------- Textos ----------
const fisDe = id => S.fis?.lista.find(x => x.id === id);
const fisFecha = k => { const f = numDia(numClave(k)); return `${f.getDate()} ${MESES_C[f.getMonth()]}${f.getFullYear() === new Date().getFullYear() ? '' : ` ${f.getFullYear()}`}`; };
const fisAlt = x => `Tu foto ${FIS_POSES[x.pose].toLowerCase()} del ${fisFecha(x.dia)}`;
function fisEntre(a, b) {
  const d = Math.abs(numClave(b) - numClave(a)); if (!d) return 'El mismo día';
  if (d < 14) return plural(d, 'día', 'días');
  if (d < 60) return plural(Math.round(d / 7), 'semana', 'semanas');
  const m = Math.round(d / 30.44); return m < 24 ? plural(m, 'mes', 'meses') : plural(Math.floor(m / 12), 'año', 'años');
}
const fisCamara = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.3" r="3.6"/></svg>';

// ---------- La fila en Progreso: dice cuántas hay, sin mostrar ninguna ----------
function fisResumen() {
  const xs = S.fis?.lista || [], n = xs.length;
  return `<h2><button class="pg-resumen" data-a="pag" data-v="fotos"><span class="pg-resumen-texto">
      <span class="pg-resumen-titulo">Fotos de progreso</span>
      ${n ? `<span class="pg-resumen-valor">${n}<small> ${n === 1 ? 'foto' : 'fotos'}</small></span>` : ''}
      <span class="pg-resumen-sub">${n ? `Última: ${fisFecha(xs[0].dia)}` : 'Mira cómo cambia tu físico. Solo tú las ves.'}</span></span>
    <span class="pg-resumen-grafico fis-ico">${fisCamara}</span><span class="fold-chev" aria-hidden="true">›</span></button></h2>`;
}

// ---------- La página ----------
// Las dos que se comparan: las que eligió la persona o, si no, la primera y la última de la misma pose
function fisPar() {
  const xs = S.fis.lista, [a, b] = (S.fisPar || []).map(fisDe); if (a && b) return [a, b];
  const pose = [...new Set(xs.map(x => x.pose))].find(p => xs.filter(x => x.pose === p).length > 1), ys = xs.filter(x => x.pose === pose);
  return ys.length > 1 ? [ys.at(-1), ys[0]] : null;
}
// Dónde están guardadas, dicho según el caso: nunca «en tu cuenta» si todavía no subieron
function fisDonde() {
  const n = fisPorSubir(), p = t => `<p class="small muted" id="fisDonde">${t}</p>`;
  if (!fisConNube()) return p('Están solo en este celular: si lo cambias o borras la app, se pierden. Con una cuenta se guardan en la nube.');
  if (S.fisBaja) return p(`Trayendo tus fotos: ${S.fisBaja === 1 ? 'falta 1' : `faltan ${S.fisBaja}`}…`);
  if (n) return p(`${S.fisMal ? 'No se pudo subir' : 'Falta subir'} ${plural(n, 'foto', 'fotos')} a tu cuenta. ${S.fisMal ? 'Sigue' : 'Mientras, está'}${n > 1 ? 'n' : ''} en este celular.`);
  return p('Se guardan en tu cuenta y en la app solo tú las ves.');
}
function fisPagina() {
  if (!S.fis) return `<section class="inicio-seccion">${ruedita('Abriendo tus fotos…')}</section>`;
  if (S.fis.error) return '<section class="inicio-seccion"><h2>No se pudieron abrir tus fotos</h2><p class="small muted">Este navegador no deja guardar datos. Si estás en una ventana privada, abre Woodgym en una normal.</p></section>';
  const xs = S.fis.lista, par = fisPar(), el = S.fisElige;
  if (!xs.length) return `<section class="inicio-seccion fis-vacia"><span class="fis-circ">${fisCamara}</span><h2>Mira cómo cambia tu físico</h2>
      <p class="small muted">Súbelas cuando quieras: cada mes, cada semana o cada mañana.</p>
      <button class="btn primary block" data-a="fisAgregar">Agregar foto</button>
      ${fisDonde()}</section>`;
  const lado = (x, k) => `<button class="fis-lado${el === k ? ' on' : ''}" data-a="fisElige" data-v="${k}" aria-pressed="${el === k}" aria-label="${k === 'a' ? 'Antes' : 'Después'}: ${fisFecha(x.dia)}. Cambiar esta foto"><span class="fis-marco">${fisImg(x, fisAlt(x))}</span><b>${fisFecha(x.dia)}</b><span class="small muted">Cambiar</span></button>`;
  const anos = []; for (const x of xs) { const m = x.dia.slice(0, 4); if (anos.at(-1)?.m !== m) anos.push({ m, xs: [] }); anos.at(-1).xs.push(x); }
  return `${par ? `<section class="inicio-seccion"><div class="slot-head"><h2>Tu cambio</h2><span class="small muted">${fisEntre(par[0].dia, par[1].dia)}</span></div><div class="fis-par">${lado(par[0], 'a')}${lado(par[1], 'b')}</div></section>`
      : `<section class="inicio-seccion"><h2>Tu primera foto ya está</h2><p class="small muted">Con otra ${xs.length > 1 ? 'en una pose repetida' : 'en la misma pose'}, aquí las verás lado a lado.</p></section>`}
    <button class="btn primary block" data-a="fisAgregar">Agregar foto</button>
    ${fisDonde()}
    <section class="inicio-seccion" id="fisTodas">${el ? `<div class="fis-elige" role="status"><b>Toca la foto que va ${el === 'a' ? 'a la izquierda' : 'a la derecha'}</b><button class="btn ghost" data-a="fisElige" data-v="">Cancelar</button></div>` : ''}
      ${anos.map(({ m, xs }) => `<h3>${m}</h3><div class="fis-rej">${xs.map(x => `<button data-a="fisVer" data-v="${x.id}" aria-label="${fisAlt(x)}"><img src="${x.mini}" alt="" draggable="false"><span>${fisFecha(x.dia).split(' ').slice(0, 2).join(' ')}</span></button>`).join('')}</div>`).join('')}</section>`;
}

// ---------- Ventanas: ver una, y agregar o corregir ----------
function fisSheet() {
  const F = S.fisF, x = !F && fisDe(S.fisV);
  if (x) return `<div class="sheet-bg" data-a="fisCerrar"><div class="sheet fis-hoja" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="fisT">
    <h2 id="fisT">${fisFecha(x.dia)}</h2><p class="small muted">${FIS_POSES[x.pose]}${x.mom ? ` · ${FIS_MOM[x.mom]}` : ''}</p>
    <span class="fis-grande">${fisImg(x, fisAlt(x))}</span>
    <div class="btn-row"><button class="btn" data-a="fisCorregir">Cambiar datos</button><button class="btn" data-a="fisCopia">Guardar copia</button></div>
    <button class="btn danger block" data-a="fisEliminar">Eliminar foto</button></div></div>`;
  if (!F) return '';
  const chips = (k, o) => Object.entries(o).map(([v, n]) => filChip('fisPon', `${k}:${v}`, n, F[k] === v)).join('');
  return `<div class="sheet-bg" data-a="fisCerrar"><div class="sheet fis-hoja" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="fisT">
    <h2 id="fisT">${F.id ? 'Cambiar datos' : 'Agregar foto'}</h2>
    <span class="fis-previa"><img src="${F.src}" alt="La foto que elegiste"></span>
    <label class="fis-campo"><b>Fecha</b><input class="txt" type="date" id="fisDia" value="${F.dia}" max="${claveDia(diaNum(new Date()))}"></label>
    <div class="fis-campo" role="group" aria-labelledby="fisP"><b id="fisP">Pose</b><div class="fil-chips">${chips('pose', FIS_POSES)}</div></div>
    <div class="fis-campo" role="group" aria-labelledby="fisM"><span id="fisM"><b>Momento</b> <span class="small muted">opcional</span></span><div class="fil-chips">${chips('mom', FIS_MOM)}</div></div>
    ${F.error ? `<p class="small fis-mal" role="alert">${F.error}</p>` : ''}
    <button class="btn primary block" data-a="fisGuardar" ${F.ocupado ? 'disabled' : ''}>${F.ocupado ? 'Guardando…' : F.id ? 'Guardar cambios' : 'Guardar foto'}</button></div></div>`;
}
// Abre una imagen y devuelve cómo dibujarla con el lado mayor que se le pida
async function fisDibuja(archivo) {
  const url = URL.createObjectURL(archivo), im = new Image();
  try { im.src = url; await im.decode(); } finally { URL.revokeObjectURL(url); }
  return lado => { const k = Math.min(1, lado / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return c; };
}
// Se vuelve a dibujar más chica: pesa menos y no lleva los datos de la cámara
async function fisAbrir(archivo) {
  try {
    const dibuja = await fisDibuja(archivo);
    const b = await new Promise(r => dibuja(FIS_LADO).toBlob(r, 'image/jpeg', .85)); if (!b) throw new Error('sin imagen');
    const img = await b.arrayBuffer(), mini = dibuja(FIS_MINI).toDataURL('image/jpeg', .8);
    if (S.pag !== 'fotos') return; // se fue mientras se abría
    // la fecha del archivo suele ser la de la foto; se ve y se puede cambiar
    const hoy = claveDia(diaNum(new Date())), del = archivo.lastModified > 0 ? claveDia(diaNum(new Date(archivo.lastModified))) : hoy, ult = [...S.fis.lista].sort((a, b) => b.creado - a.creado)[0];
    S.fisV = null; S.fisF = { img, mini, src: mini, dia: del < hoy ? del : hoy, pose: ult?.pose || 'frente', mom: ult?.mom || null };
    render();
  } catch { avisoBreve('No se pudo abrir esa foto. Prueba con otra.'); }
}
const fisArchivo = async x => new File([await fisTx('readonly', (_, b) => b.get(x.id))], `woodgym-${x.dia}-${x.pose}.jpg`, { type: 'image/jpeg' });

const FIS_ACC = {
  fisAgregar() {
    document.getElementById('fisArchivo')?.remove();
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.id = 'fisArchivo'; i.hidden = true;
    i.addEventListener('change', () => { const f = i.files[0]; i.remove(); if (f) fisAbrir(f); });
    document.body.appendChild(i); i.click();
    return true;
  },
  fisPon(v) { const [k, x] = v.split(':'), F = S.fisF; if (!F) return; F[k] = k === 'mom' && F.mom === x ? null : x; },
  fisGuardar() {
    const F = S.fisF; if (!F || F.ocupado) return true;
    const hoy = claveDia(diaNum(new Date())); F.error = !/^\d{4}-\d\d-\d\d$/.test(F.dia) ? 'Elige la fecha de la foto.' : F.dia > hoy ? 'La fecha no puede ser después de hoy.' : null; if (F.error) return;
    F.ocupado = true; const era = fisDe(F.id), x = { id: F.id || nuevoId(), dia: F.dia, pose: F.pose, mom: F.mom, creado: era?.creado || Date.now(), mini: F.mini, ...(era?.sube ? { sube: 1 } : {}) };
    fisPoner(x, F.img).then(async () => {
      S.fis.lista = fisOrden([...S.fis.lista.filter(y => y.id !== x.id), x]); if (era?.sube) fisAnota({ [x.id]: fisDatos(x) }); S.fisF = null; S.fisV = era ? x.id : null; if (!era) S.fisPar = null;
      if (!S.fis.fijo) S.fis.fijo = !!await navigator.storage?.persist?.().catch(() => false); // que el navegador no las borre solo
      render(); avisoBreve(era ? 'Cambios guardados.' : 'Foto guardada.'); fisSync();
    }).catch(e => { F.ocupado = false; F.error = e?.name === 'QuotaExceededError' ? 'No queda espacio en el celular.' : 'No se pudo guardar. Inténtalo de nuevo.'; render(); });
  },
  fisVer(id) {
    if (!S.fisElige) { S.fisV = id; return; }
    const par = (fisPar() || []).map(x => x.id); par[S.fisElige === 'a' ? 0 : 1] = id; S.fisElige = null;
    S.fisPar = par; pagIr(0);
  },
  fisElige(v) { S.fisElige = v && v !== S.fisElige ? v : null; if (S.fisElige) S.irA = 'fisTodas'; },
  fisCorregir() { const x = fisDe(S.fisV); if (x) S.fisF = { id: x.id, mini: x.mini, src: x.mini, dia: x.dia, pose: x.pose, mom: x.mom }; },
  fisCerrar() { if (S.fisF) S.fisF = null; else S.fisV = null; },
  fisCopia() {
    const x = fisDe(S.fisV); if (!x) return true;
    fisArchivo(x).then(async f => {
      if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }).catch(() => avisoBreve('No se pudo guardar la copia.'));
    return true;
  },
  fisEliminar() {
    const x = fisDe(S.fisV); if (!x) return true;
    const quien = S.fis.quien;
    fisTx('readonly', (_, b) => b.get(x.id)).then(async img => {
      await fisTx('readwrite', (a, b) => { a.delete(x.id); b.delete(x.id); });
      S.fis.lista = S.fis.lista.filter(y => y.id !== x.id); if (fisConNube()) { fisAnota({ [x.id]: 0 }); fisSync(); } S.fisV = null; const par = S.fisPar; if (par?.includes(x.id)) S.fisPar = null; render();
      avisoBreve('Foto eliminada.', () => { const y = { ...x }; delete y.sube; fisPoner(y, img, quien).then(() => { if (S.fis?.quien !== quien) return; S.fis.lista = fisOrden([...S.fis.lista, y]); S.fisPar = par; if (fisConNube()) fisAnota({ [y.id]: fisDatos(y) }); render(); fisSync(); }); }); // vuelve a subir
    }).catch(() => avisoBreve('No se pudo eliminar. Inténtalo de nuevo.'));
    return true;
  },
};
document.addEventListener('input', ev => { if (ev.target.id === 'fisDia' && S.fisF) S.fisF.dia = ev.target.value; });
