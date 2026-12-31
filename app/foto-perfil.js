// Foto de perfil (Francois 2026-12-31): un círculo a la derecha del correo, en Cuenta. Sin foto invita a poner una entrenando;
// tocarlo abre las fotos del celular, se acomoda en el círculo y se guarda. Con foto, abre la ventana para cambiarla o quitarla.
// La foto va en ajustes.datos.foto como texto (data:image/jpeg…), chica (FOTO_LADO) para que suba con los demás ajustes:
// así llega a los otros celulares, se ve sin señal y se borra con la cuenta, sin tocar la base. null = se quitó.
// Se carga ANTES que el código principal: usa S, DB, render… solo dentro de funciones. Sus botones van en CUENTA_ACC.
const FOTO_LADO = 320, FOTO_MAX = 60000, FOTO_TRABAJO = 1200, FOTO_ACERCA = 4;
// llega de la nube y termina dentro del HTML: solo se acepta una imagen en base64
const fotoValida = x => typeof x === 'string' && x.length < 2 * FOTO_MAX && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(x) ? x : null;

function fotoBoton() {
  const camara = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.3" r="3.6"/></svg>';
  if (!S.foto) return `<button class="foto-yo vacia" data-a="fotoElegir"><span class="foto-circ">${camara}</span><span class="foto-txt">Pon tu mejor foto en el gym</span></button>`;
  return `<button class="foto-yo" data-a="fotoVer" aria-label="Tu foto de perfil: cambiar o quitar"><span class="foto-circ"><img src="${S.foto}" alt=""></span><i class="foto-lapiz">${camara}</i></button>`;
}
function fotoSheet() {
  const F = S.fotoF;
  if (F.ver) return `<div class="sheet-bg" data-a="fotoCerrar"><div class="sheet foto-hoja" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="fotoT">
    <h2 id="fotoT">Tu foto de perfil</h2>
    <span class="foto-circ grande"><img src="${S.foto}" alt="Tu foto de perfil"></span>
    <button class="btn primary block" data-a="fotoElegir">Cambiar foto</button>
    <button class="btn ghost block" data-a="fotoQuitar">Quitar foto</button>
  </div></div>`;
  return `<div class="sheet-bg" data-a="fotoCerrar"><div class="sheet foto-hoja" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="fotoT">
    <h2 id="fotoT">Acomoda tu foto</h2>
    <p class="small muted" id="fotoAyuda">Arrástrala hasta que quedes al centro.</p>
    <div class="foto-circ foto-recorte" tabindex="0" role="group" aria-label="Foto: muévela con el dedo o con las flechas del teclado" aria-describedby="fotoAyuda"><img src="${F.src}" alt="" draggable="false" style="${fotoEstilo(F)}"></div>
    <label class="foto-zoom"><span>Acercar</span><input type="range" id="fotoZoom" min="1" max="${FOTO_ACERCA}" step="0.01" value="${F.z}"></label>
    <div class="btn-row"><button class="btn ghost" data-a="fotoCerrar">Cancelar</button><button class="btn primary" data-a="fotoGuardar">Guardar foto</button></div>
    <p class="small muted">Solo tú la ves en la app.</p>
  </div></div>`;
}
// F.x y F.y: el punto de la foto que queda al centro del círculo. F.z: cuánto se acercó (1 = la foto llena justo el círculo).
const fotoLado = F => Math.min(F.w, F.h) / F.z; // cuánto de la foto se ve, en sus píxeles
function fotoEstilo(F) {
  const l = fotoLado(F), p = n => (n * 100).toFixed(3) + '%';
  return `width:${p(F.w / l)};height:${p(F.h / l)};left:${p(.5 - F.x / l)};top:${p(.5 - F.y / l)}`;
}
// mueve o acerca sin redibujar, y sin dejar nunca un borde vacío
function fotoPoner(x, y, z = S.fotoF.z) {
  const F = S.fotoF, entre = (v, a, b) => Math.min(b, Math.max(a, v));
  F.z = entre(z, 1, FOTO_ACERCA);
  const m = fotoLado(F) / 2;
  F.x = entre(x, m, F.w - m); F.y = entre(y, m, F.h - m);
  const im = document.querySelector('.foto-recorte img'), r = document.getElementById('fotoZoom');
  if (im) im.style.cssText = fotoEstilo(F);
  if (r && +r.value !== F.z) r.value = F.z;
}
// La foto del celular puede pesar 10 MB: se achica al abrirla y con esa copia se trabaja
async function fotoAbrir(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, FOTO_TRABAJO / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); if (!b) throw new Error('sin imagen');
    const src = URL.createObjectURL(b), lista = new Image(); lista.src = src; await lista.decode(); // así no aparece en blanco
    fotoSoltar();
    S.fotoF = { lienzo: c, src, w: c.width, h: c.height, z: 1, x: c.width / 2, y: c.height / 2 };
    // las fotos verticales suelen llevar la cara arriba: se parte un poco más arriba del centro
    if (c.height > c.width) S.fotoF.y = Math.max(c.width / 2, c.height * .42);
    render();
  } catch { avisoBreve('No se pudo abrir esa foto. Prueba con otra.'); }
  finally { URL.revokeObjectURL(url); }
}
function fotoRecortar(F) {
  const c = document.createElement('canvas'), l = fotoLado(F); c.width = c.height = FOTO_LADO;
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  g.drawImage(F.lienzo, F.x - l / 2, F.y - l / 2, l, l, 0, 0, FOTO_LADO, FOTO_LADO);
  let q = .86, t = c.toDataURL('image/jpeg', q);
  while (t.length > FOTO_MAX && q > .4) t = c.toDataURL('image/jpeg', q -= .1);
  return t;
}
function fotoSoltar() { if (S.fotoF?.src) URL.revokeObjectURL(S.fotoF.src); S.fotoF = null; }
function fotoGuardada(foto) { S.foto = foto; enCola(() => DB.ajustes.guardar({ foto })); }

Object.assign(CUENTA_ACC, {
  fotoElegir() {
    document.getElementById('fotoArchivo')?.remove();
    const i = document.createElement('input');
    i.type = 'file'; i.accept = 'image/*'; i.id = 'fotoArchivo'; i.hidden = true;
    i.addEventListener('change', () => { const f = i.files[0]; i.remove(); if (f) fotoAbrir(f); });
    document.body.appendChild(i); i.click(); // en la página: suelto, algunos iPhone no avisan que se eligió
  },
  fotoVer() { S.fotoF = { ver: true }; render(); },
  fotoCerrar() { fotoSoltar(); render(); },
  fotoGuardar() { const F = S.fotoF; if (!F?.lienzo) return; const t = fotoRecortar(F); fotoSoltar(); fotoGuardada(t); render(); },
  fotoQuitar() {
    const antes = S.foto; fotoSoltar(); fotoGuardada(null); render();
    avisoBreve('Foto quitada.', () => { fotoGuardada(antes); render(); });
  },
});

// Mover con un dedo, acercar con dos o con la barra
const fotoDedos = new Map();
document.addEventListener('pointerdown', ev => {
  const c = ev.target.closest?.('.foto-recorte'); if (!c || !S.fotoF?.lienzo) return;
  fotoDedos.set(ev.pointerId, [ev.clientX, ev.clientY]); try { c.setPointerCapture(ev.pointerId); } catch {}
});
document.addEventListener('pointermove', ev => {
  const antes = fotoDedos.get(ev.pointerId); if (!antes) return; // antes que nada: puede moverse un dedo mientras la app todavía abre, y S no existe
  const c = document.querySelector('.foto-recorte'), F = S.fotoF; if (!c || !F?.lienzo) return;
  const dist = () => { const [a, b] = [...fotoDedos.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; };
  const d0 = dist(), n = fotoDedos.size, k = fotoLado(F) / c.clientWidth;
  fotoDedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
  fotoPoner(F.x - (ev.clientX - antes[0]) * k / n, F.y - (ev.clientY - antes[1]) * k / n, d0 ? F.z * dist() / d0 : F.z);
});
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, ev => fotoDedos.delete(ev.pointerId)));
document.addEventListener('input', ev => { if (ev.target.id === 'fotoZoom' && S.fotoF?.lienzo) fotoPoner(S.fotoF.x, S.fotoF.y, +ev.target.value); });
document.addEventListener('keydown', ev => {
  const p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
  if (!p || !ev.target.matches?.('.foto-recorte') || !S.fotoF?.lienzo) return;
  ev.preventDefault(); const F = S.fotoF, l = fotoLado(F) * .04; fotoPoner(F.x - p[0] * l, F.y - p[1] * l); // la foto va hacia donde apunta la flecha
});
