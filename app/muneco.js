// Las coordenadas caen dentro de los músculos separados del WebP aprobado (1426 × 1103).
window.MUNECO = (() => {
  const ancho = 1426, alto = 1103;
  const vistas = {
    frente: [137, 15, 542, 1058],
    espalda: [747, 15, 541, 1058],
    ambas: [137, 15, 1151, 1058],
  };
  const regiones = [
    { grupos: ['pecho'], puntos: [[350, 265], [470, 265]] },
    { grupos: ['front', 'lat'], puntos: [[268, 253], [549, 253]] },
    { grupos: ['post'], puntos: [[890, 253], [1145, 253]] },
    { grupos: ['bi'], puntos: [[261, 345], [555, 345]] },
    { grupos: ['tri'], puntos: [[873, 343], [1161, 343], [223, 342], [593, 342], [834, 343], [1200, 343]] },
    { grupos: ['ante'], puntos: [[226, 455], [591, 456], [857, 425], [1176, 426], [818, 471], [1216, 471]] },
    { grupos: ['ante'], puntos: [[190, 468], [628, 468], [803, 468], [1232, 468]], hasta: 525 },
    // En el WebP los oblicuos se unen con el abdomen abajo: una línea (la que sigue el borde entre ambos) los separa (Italo 2026-12-22)
    { grupos: ['abs'], puntos: [[408, 335], [437, 375], [381, 375], [385, 415], [434, 415], [407, 464]], admite: (x, y) => ladoOblicuo(x, y) !== true },
    { grupos: ['obl'], puntos: [[340, 440], [478, 440]], admite: (x, y) => ladoOblicuo(x, y) !== false },
    { grupos: ['trap', 'espalda'], puntos: [[350, 190], [468, 190], [1053, 198], [982, 198], [1003, 274], [1033, 274]], desde: 160, admite: fueraDelCuello },
    { grupos: ['espalda'], puntos: [[959, 274], [1076, 274], [1067, 352], [967, 352]] },
    { grupos: ['lumbar'], puntos: [[948, 443], [1087, 442], [1018, 463]] },
    { grupos: ['cuad'], puntos: [[345, 577], [475, 577], [306, 660], [513, 662], [449, 675], [370, 675], [495, 505], [324, 506]] },
    { grupos: ['adu'], puntos: [[396, 582], [423, 582]] },
    { grupos: ['isq'], puntos: [[974, 542], [1062, 542], [912, 570], [1123, 570], [1002, 614], [1032, 614], [919, 672], [1117, 671], [965, 664], [1070, 664], [1094, 761], [942, 761], [1058, 755], [976, 755]] },
    { grupos: ['pant'], puntos: [[469, 869], [349, 868], [914, 844], [1120, 843], [1075, 854], [960, 854]] },
  ];
  // Naranja a media carga y rojo a carga máxima (rojo elegido por Italo en el artefacto, #de2b2b, 2026-12-03).
  // Cada persona puede cambiar el color a 0% y a 100% desde Cuenta (ver colores()). Sin color a 0%
  // (cero = null) los músculos sin carga quedan en la madera natural, como siempre.
  const NARANJA = [223, 109, 47];
  let naranja = NARANJA, coral = [222, 43, 43], cero = null;
  const imagen = new Image();
  const pinturas = new Map();
  let base, madera, zonas, resto, relieve, taller = null, salida = null, enTaller = null;

  function plano() {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    return lienzo;
  }

  // Bajo y = 486 el abdomen y los oblicuos se tocan: lo que queda por fuera de la línea es oblicuo (null: arriba, decide la silueta)
  function ladoOblicuo(x, y) {
    if (y < 486) return null;
    const d = 381 + .29 * (y - 495);
    return x < d || x > 818 - d;
  }

  function fueraDelCuello(x, y) {
    if (x < vistas.espalda[0]) {
      // De frente, las líneas a los lados del cuello se abren hacia las clavículas.
      const apertura = Math.max(0, y - 180) * .5;
      return x < 367 - apertura || x > 451 + apertura;
    }
    // En la espalda, el límite baja hacia el centro de la nuca.
    return y >= 160 + Math.max(0, 24 - Math.abs(x - 1018) * .5);
  }

  function separarZonas(pixeles) {
    const ocupados = new Uint8Array(ancho * alto);
    const cola = new Int32Array(ocupados.length);
    return regiones.map(({ grupos, puntos, desde = 0, hasta = alto, admite }) => {
      let frente = 0, fin = 0, brillo = 0;
      function agregar(pixel) {
        if (ocupados[pixel] || pixeles[pixel * 4 + 3] < 128) return;
        if (admite && !admite(pixel % ancho, Math.floor(pixel / ancho))) return;
        ocupados[pixel] = 1;
        cola[fin++] = pixel;
      }
      for (const [x, y] of puntos) {
        if (y >= desde && y < hasta) agregar(y * ancho + x);
      }
      while (frente < fin) {
        const pixel = cola[frente++];
        const x = pixel % ancho, y = Math.floor(pixel / ancho);
        const i = pixel * 4;
        brillo += Math.max(pixeles[i], pixeles[i + 1], pixeles[i + 2]);
        if (x > 0) agregar(pixel - 1);
        if (x < ancho - 1) agregar(pixel + 1);
        if (y > desde) agregar(pixel - ancho);
        if (y + 1 < hasta) agregar(pixel + ancho);
      }
      return { grupos, pixeles: cola.slice(0, fin), brillo: brillo / Math.max(1, fin) };
    });
  }

  function preparar() {
    const lienzo = plano();
    const ctx = lienzo.getContext('2d');
    ctx.drawImage(imagen, 0, 0);
    base = ctx.getImageData(0, 0, ancho, alto);
    // Limpia el ruido casi invisible de la transparencia, igual que el visor aprobado.
    for (let i = 0; i < base.data.length; i += 4) {
      if (base.data[i + 3] <= 8) base.data.fill(0, i, i + 4);
    }
    // Acerca la madera base al ámbar del logo usando las vetas que ya trae el WebP.
    // La imagen original sigue dando el relieve de los músculos pintados.
    madera = ctx.createImageData(ancho, alto);
    madera.data.set(base.data);
    for (let i = 0; i < madera.data.length; i += 4) {
      if (!madera.data[i + 3]) continue;
      const veta = base.data[i + 1] - 140;
      madera.data[i] = base.data[i] - 2 + veta * (veta < 0 ? 2.5 : .65);
      madera.data[i + 1] = 129 + veta * 2;
      madera.data[i + 2] = base.data[i + 2] + veta + 2;
    }
    zonas = separarZonas(base.data);
    // Relieve (Italo 2026-12-13: los tonos intermedios «pierden volumen»): cada músculo se oscurece un poco hacia sus bordes
    // y se aclara al centro, según la distancia al borde de su zona. Sutil, para que se vea redondeado sin exagerar.
    const zonaDe = new Int16Array(ancho * alto).fill(-1);
    zonas.forEach(({ pixeles }, z) => { for (const q of pixeles) zonaDe[q] = z; });
    const dist = new Uint8Array(ancho * alto), cola = new Int32Array(ancho * alto); let ini = 0, fin = 0;
    const MAX = 16;
    zonas.forEach(({ pixeles }, z) => { for (const q of pixeles) {
      const x = q % ancho;
      const borde = (x > 0 && zonaDe[q - 1] !== z) || (x < ancho - 1 && zonaDe[q + 1] !== z) || zonaDe[q - ancho] !== z || zonaDe[q + ancho] !== z;
      if (borde) { dist[q] = 1; cola[fin++] = q; }
    } });
    while (ini < fin) {
      const q = cola[ini++], d = dist[q]; if (d >= MAX) continue;
      const x = q % ancho;
      for (const n of [x > 0 ? q - 1 : -1, x < ancho - 1 ? q + 1 : -1, q - ancho, q + ancho]) {
        if (n < 0 || n >= dist.length || dist[n] || zonaDe[n] !== zonaDe[q]) continue;
        dist[n] = d + 1; cola[fin++] = n;
      }
    }
    relieve = new Float32Array(ancho * alto);
    zonas.forEach(({ pixeles }) => { for (const q of pixeles) { const t = Math.min(1, (dist[q] || MAX) / MAX); relieve[q] = .84 + .26 * Math.sqrt(t); } });
    // El resto del cuerpo (cabeza, cuello, manos, pies, articulaciones): sin músculo propio.
    // Con color a 0% también se pinta, para que todo el muñeco tome ese color (Italo 2026-12-08).
    const enZona = new Uint8Array(ancho * alto);
    zonas.forEach(({ pixeles }) => { for (const p of pixeles) enZona[p] = 1; });
    const pixRes = []; let brilloRes = 0;
    for (let p = 0; p < ancho * alto; p++) {
      const i = p * 4;
      if (enZona[p] || !base.data[i + 3]) continue;
      pixRes.push(p); brilloRes += Math.max(base.data[i], base.data[i + 1], base.data[i + 2]);
    }
    resto = { pixeles: pixRes, brillo: brilloRes / Math.max(1, pixRes.length) };
    actualizar(document);
  }

  function pintar(clave) {
    // Un solo lienzo grande de trabajo; lo que se guarda son los recortes ya chicos (ver actualizar)
    if (enTaller === clave) return taller;
    const niveles = clave.split(',').map(Number);
    if (!taller) { taller = plano(); salida = new ImageData(ancho, alto); }
    const ctx = taller.getContext('2d', { willReadFrequently: true });
    const S = salida.data, B = base.data, M = madera.data;
    S.set(M);
    zonas.forEach(({ pixeles, brillo }, zona) => {
      const carga = (niveles[zona] || 0) / 100;
      if (!carga && !cero) return;
      const mezclaMadera = cero ? 1 : Math.min(1, carga * 2);
      const mezclaCoral = Math.max(0, carga * 2 - 1);
      const tono = cero && carga < .5
        ? cero.map((canal, c) => canal + (naranja[c] - canal) * carga * 2)
        : naranja.map((canal, c) => canal + (coral[c] - canal) * mezclaCoral);
      const [t0, t1, t2] = tono, m0 = 1 - mezclaMadera, fuerza = .8 + 1.15 * mezclaCoral;
      for (let n = 0; n < pixeles.length; n++) {
        const pixel = pixeles[n], i = pixel * 4;
        // La veta se marca más a medida que sube el rojo, para que se vea madera roja y no un maniquí pintado (Italo 2026-12-03).
        // Desde el 2026-12-13 (Italo) parte un poco más marcada y suma el relieve (ver relieve): los tonos intermedios se veían planos.
        const veta = (Math.max(B[i], B[i + 1], B[i + 2]) - brillo) * fuerza, rel = relieve[pixel];
        S[i] = M[i] * m0 + (t0 * rel + veta) * mezclaMadera;
        S[i + 1] = M[i + 1] * m0 + (t1 * rel + veta) * mezclaMadera;
        S[i + 2] = M[i + 2] * m0 + (t2 * rel + veta) * mezclaMadera;
      }
    });
    if (cero) {
      for (const pixel of resto.pixeles) {
        const i = pixel * 4, veta = (Math.max(base.data[i], base.data[i + 1], base.data[i + 2]) - resto.brillo) * .55;
        for (let c = 0; c < 3; c++) S[i + c] = cero[c] + veta;
      }
    }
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
  function html(niveles, vista = 'ambas') {
    // Los oblicuos se pintan como el abdomen salvo que se pidan aparte (niveles.obl), como en las fichas de Core
    const nivel = grupo => grupo === 'obl' && niveles.obl === undefined ? niveles.abs : niveles[grupo];
    const cargas = regiones.map(({ grupos }) => Math.round(100 * Math.max(0,
      ...grupos.map(grupo => Math.min(1, Number(nivel(grupo)?.v) || 0)))));
    const clave = cargas.some(Boolean) ? cargas.join(',') : '';
    const [, , anchoVista, altoVista] = recorte(vista);
    return `<canvas class="bodyfig" aria-hidden="true" data-muneco="${clave}" data-vista="${vista}" width="${Math.round(anchoVista * .6)}" height="${Math.round(altoVista * .6)}"></canvas>`;
  }

  function actualizar(raiz) {
    if (!zonas) return;
    for (const lienzo of raiz.querySelectorAll('[data-muneco]')) {
      const ctx = lienzo.getContext('2d');
      ctx.clearRect(0, 0, lienzo.width, lienzo.height);
      ctx.drawImage(figura(lienzo.dataset.muneco, lienzo.dataset.vista, lienzo.width, lienzo.height), 0, 0);
    }
  }

  imagen.addEventListener('load', preparar, { once: true });
  imagen.src = window.MUNECO_IMAGEN || 'mapa-muscular-madera-dorada.webp';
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
