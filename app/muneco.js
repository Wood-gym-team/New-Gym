// El cuerpo 3D de Italo de pie, de frente y de espalda (1426 × 1103). Las dos imágenes salen de herramientas/muneco-3d/mapa.py:
// mapa-muscular-3d.webp es lo que se ve y mapa-muscular-3d-zonas.png dice de qué músculo es cada píxel.
window.MUNECO = (() => {
  const ancho = 1426, alto = 1103;
  const vistas = {
    frente: [137, 15, 542, 1058],
    espalda: [747, 15, 541, 1058],
    ambas: [137, 15, 1151, 1058],
  };
  // En el mismo orden que ZONAS en mapa.py. En la imagen de zonas, 12 es el cuerpo sin músculo propio (cabeza, manos,
  // rodillas, pies, serrato y tibial) y la zona n de esta lista vale (n + 2) × 12.
  const regiones = [
    ['pecho'], ['front', 'lat'], ['lat'], ['post'], ['bi'], ['tri'], ['ante'], ['abs'], ['obl'],
    ['trap', 'espalda'], ['espalda'], ['lumbar'], ['cuad'], ['adu'], ['isq'], ['pant'],
  ].map(grupos => ({ grupos }));
  // Naranja a media carga y rojo a carga máxima (rojo elegido por Italo en el artefacto, #de2b2b, 2026-12-03).
  // Cada persona puede cambiar el color a 0% y a 100% desde Cuenta (ver colores()). Sin color a 0%
  // (cero = null) los músculos sin carga quedan en la madera natural, como siempre.
  const NARANJA = [223, 109, 47];
  let naranja = NARANJA, coral = [222, 43, 43], cero = null;
  const imagen = new Image(), imagenZonas = new Image();
  const pinturas = new Map();
  let base, zonas, resto, luz, taller = null, salida = null, enTaller = null;

  function plano() {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    return lienzo;
  }

  // De las imágenes salen los píxeles de cada zona y la luz de cada píxel (1 = la madera a plena luz)
  // No usa nada de afuera: también corre en un hilo aparte (ver preparar)
  function calcular(base, mapa, cuantas, ancho, alto) {
    const total = ancho * alto, de = new Uint8Array(total), cuenta = new Int32Array(cuantas + 2), luz = new Float32Array(total);
    for (let p = 0, i = 0; p < total; p++, i += 4) {
      if (base[i + 3] <= 8) { base.fill(0, i, i + 4); continue; } // ruido casi invisible de la transparencia
      const z = Math.max(1, Math.round(mapa[i] / 12)); // el borde del cuerpo, fuera de toda zona, cuenta como cuerpo
      de[p] = z; cuenta[z]++;
      luz[p] = (.3 * base[i] + .59 * base[i + 1] + .11 * base[i + 2]) / 148;
    }
    const listas = Array.from(cuenta, n => new Int32Array(n)), van = new Int32Array(cuantas + 2);
    for (let p = 0; p < total; p++) if (de[p]) listas[de[p]][van[de[p]]++] = p;
    return { base, zonas: listas.slice(2), resto: listas[1], luz };
  }

  function listo(r) {
    ({ base, zonas, resto, luz } = r);
    actualizar(document);
  }
  function prepararAca() {
    const leer = (img) => { const ctx = plano().getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0); return ctx.getImageData(0, 0, ancho, alto).data; };
    listo(calcular(leer(imagen), leer(imagenZonas), regiones.length, ancho, alto));
  }
  // Este cálculo ocupaba la mitad del tiempo de abrir la app (2026-12-22): se hace en un hilo aparte para no trabarla.
  // Si el navegador no puede (o el hilo falla), se hace acá como siempre.
  async function preparar() {
    let hilo = null, url = null, hecho = false;
    const terminar = (r) => {
      if (hecho) return;
      hecho = true; clearTimeout(reloj); if (hilo) hilo.terminate(); if (url) URL.revokeObjectURL(url);
      if (r) listo(r); else prepararAca();
    };
    const reloj = setTimeout(() => terminar(null), 8000);
    try {
      if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) return terminar(null);
      const fotos = await Promise.all([createImageBitmap(imagen), createImageBitmap(imagenZonas)]);
      const codigo = `const calcular = ${calcular};
        onmessage = ({ data: { fotos, cuantas, ancho, alto } }) => {
          try {
            const [base, mapa] = fotos.map(foto => { const ctx = new OffscreenCanvas(ancho, alto).getContext('2d', { willReadFrequently: true }); ctx.drawImage(foto, 0, 0); return ctx.getImageData(0, 0, ancho, alto).data; });
            const r = calcular(base, mapa, cuantas, ancho, alto);
            postMessage(r, [r.base.buffer, r.luz.buffer, r.resto.buffer, ...r.zonas.map(z => z.buffer)]);
          } catch (e) { postMessage(null); }
        };`;
      url = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }));
      hilo = new Worker(url);
      hilo.onmessage = (e) => terminar(e.data);
      hilo.onerror = () => terminar(null);
      hilo.postMessage({ fotos, cuantas: regiones.length, ancho, alto }, fotos);
    } catch (e) { terminar(null); }
  }

  // En la ficha del ejercicio el cuerpo va gris, el principal con el color a 100% y los secundarios en un dorado
  // apagado (--fig-sec, un poco más claro por el relieve), para que mande el principal. El dorado lleva unas líneas finas, muy suaves (Franco, 2026-12-26)
  const FICHA = { cuerpo: [122, 118, 114], secundario: [178, 142, 72] };
  function pintar(clave) {
    // Un solo lienzo grande de trabajo; lo que se guarda son los recortes ya chicos (ver actualizar)
    if (enTaller === clave) return taller;
    const ficha = clave[0] === 'f' ? FICHA : null, niveles = clave.slice(ficha ? 1 : 0).split(',').map(Number);
    const fondo = ficha ? ficha.cuerpo : cero;
    if (!taller) { taller = plano(); salida = new ImageData(ancho, alto); }
    const ctx = taller.getContext('2d', { willReadFrequently: true });
    const S = salida.data, M = base;
    S.set(M);
    // El color de cada músculo toma la luz y la sombra del modelo; donde da más luz se aclara un poco, como la madera.
    // Los canales van sueltos y no en listas: con listas tardaba el doble. linea: color de las líneas de los secundarios de la ficha.
    const tenir = (pixeles, tono, mezcla, linea) => {
      const t0 = tono[0], t1 = tono[1], t2 = tono[2], m0 = 1 - mezcla;
      for (let n = 0; n < pixeles.length; n++) {
        const pixel = pixeles[n], i = pixel * 4, l = luz[pixel];
        const k = (l < 1 ? l : 1) * mezcla, brillo = l > 1 ? (l - 1) * 110 * mezcla : 0;
        if (linea && (pixel % ancho + Math.floor(pixel / ancho)) % 26 < 8) {
          for (let c = 0; c < 3; c++) S[i + c] = linea[c] * k + brillo; // la ficha siempre va con mezcla 1
          continue;
        }
        if (!m0) { S[i] = t0 * k + brillo; S[i + 1] = t1 * k + brillo; S[i + 2] = t2 * k + brillo; continue; }
        S[i] = M[i] * m0 + t0 * k + brillo;
        S[i + 1] = M[i + 1] * m0 + t1 * k + brillo;
        S[i + 2] = M[i + 2] * m0 + t2 * k + brillo;
      }
    };
    zonas.forEach((pixeles, zona) => {
      const carga = (niveles[zona] || 0) / 100;
      if (!carga && !fondo) return;
      const mezclaMadera = fondo ? 1 : Math.min(1, carga * 2);
      const mezclaCoral = Math.max(0, carga * 2 - 1);
      const tono = ficha ? (carga === 1 ? coral : carga ? ficha.secundario : ficha.cuerpo) : cero && carga < .5
        ? cero.map((canal, c) => canal + (naranja[c] - canal) * carga * 2)
        : naranja.map((canal, c) => canal + (coral[c] - canal) * mezclaCoral);
      // cada línea de los secundarios deja asomar el gris del cuerpo
      const linea = ficha && carga > 0 && carga < 1 && tono.map((canal, c) => canal * .35 + ficha.cuerpo[c] * .65);
      tenir(pixeles, tono, mezclaMadera, linea);
    });
    if (fondo) tenir(resto, fondo, 1);
    ctx.putImageData(salida, 0, 0);
    enTaller = clave;
    return taller;
  }

  // Recorte ya pintado y al tamaño en que se muestra. Antes se guardaban 12 figuras completas (6 MB cada una);
  // ahora hasta 40 recortes chicos (~0,8 MB los más grandes), así que casi nunca hay que volver a pintar.
  function figura(clave, vista, w, h) {
    const id = `${clave}|${vista}`;
    let f = pinturas.get(id);
    if (f) { pinturas.delete(id); pinturas.set(id, f); return f; } // al final de la fila: es la más reciente
    f = document.createElement('canvas'); f.width = w; f.height = h;
    f.getContext('2d').drawImage(pintar(clave), ...recorte(vista), 0, 0, w, h);
    if (pinturas.size >= 40) pinturas.delete(pinturas.keys().next().value);
    pinturas.set(id, f);
    return f;
  }

  // vista: 'frente', 'espalda', 'ambas' o un recorte propio "x,y,ancho,alto" en píxeles del WebP (carrusel por músculo)
  const recorte = v => vistas[v] || String(v).split(',').map(Number);
  // ficha: colores de la ficha del ejercicio (ver FICHA); en la clave es una «f» al principio
  function html(niveles, vista = 'ambas', ficha = false) {
    // Los oblicuos se pintan como el abdomen salvo que se pidan aparte (niveles.obl), como en las fichas de Core
    const nivel = grupo => grupo === 'obl' && niveles.obl === undefined ? niveles.abs : niveles[grupo];
    const cargas = regiones.map(({ grupos }) => Math.round(100 * Math.max(0,
      ...grupos.map(grupo => Math.min(1, Number(nivel(grupo)?.v) || 0)))));
    // El trapecio se pinta también con la espalda, salvo en la ficha si el ejercicio lo trae aparte
    if (ficha && niveles.trap) cargas[regiones.findIndex(z => z.grupos[0] === 'trap')] = Math.round(100 * niveles.trap.v);
    const clave = ficha ? `f${cargas.join(',')}` : cargas.some(Boolean) ? cargas.join(',') : '';
    const [, , anchoVista, altoVista] = recorte(vista);
    return `<canvas class="bodyfig" aria-hidden="true" data-muneco="${clave}" data-vista="${vista}" width="${Math.round(anchoVista * .6)}" height="${Math.round(altoVista * .6)}"></canvas>`;
  }

  // antes: { vista: niveles } de lo que se veía recién. Si la figura nueva todavía no está pintada (toma ~45 ms en un
  // celular lento), se deja la anterior y la nueva se pinta apenas la pantalla ya mostró el cambio (2026-12-23).
  function actualizar(raiz, antes) {
    if (!zonas) return;
    let falta = false;
    for (const lienzo of raiz.querySelectorAll('[data-muneco]')) {
      const { muneco, vista } = lienzo.dataset, previo = antes && antes[vista];
      if (previo !== undefined && previo !== muneco && !pinturas.has(`${muneco}|${vista}`) && pinturas.has(`${previo}|${vista}`)) {
        lienzo.getContext('2d').drawImage(pinturas.get(`${previo}|${vista}`), 0, 0); falta = true; continue;
      }
      const ctx = lienzo.getContext('2d');
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      ctx.drawImage(figura(lienzo.dataset.muneco, lienzo.dataset.vista, lienzo.width, lienzo.height), 0, 0);
    }
    if (falta) requestAnimationFrame(() => setTimeout(() => actualizar(raiz), 50));
  }

  // El artefacto trae las dos imágenes adentro (scripts/artefacto/armar.py)
  const [verSrc, zonasSrc] = window.MUNECO_IMAGEN || ['mapa-muscular-3d.webp', 'mapa-muscular-3d-zonas.png'];
  Promise.all([[imagen, verSrc], [imagenZonas, zonasSrc]].map(([img, src]) => new Promise((si) => { img.onload = si; img.src = src; }))).then(preparar);
  // Cambia los colores ({ coral: [r, g, b], cero: [r, g, b] o null }) y vuelve a pintar los muñecos visibles.
  // Con color a 0%, el color de media carga queda entre los dos; sin él, el naranja de siempre.
  function colores({ coral: c, cero: z } = {}) {
    const antes = JSON.stringify([coral, cero]);
    if (c) coral = c;
    if (z !== undefined) cero = z;
    if (JSON.stringify([coral, cero]) === antes) return; // mismos colores: no se repinta
    naranja = cero ? cero.map((canal, i) => Math.round((canal + coral[i]) / 2)) : NARANJA;
    pinturas.clear(); enTaller = null;
    actualizar(document);
  }

  return { html, actualizar, colores };
})();
