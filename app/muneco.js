// Las coordenadas caen dentro de los músculos separados del WebP aprobado (1426 × 1103).
window.MUNECO = (() => {
  const ancho = 1426, alto = 1103;
  const vistas = {
    frente: [137, 15, 542, 1058],
    espalda: [747, 15, 541, 1058],
    ambas: [137, 15, 1151, 1058],
  };
  // Regiones y cálculo van en funciones que no usan nada de afuera: también corren en un hilo aparte (ver preparar)
  function definirRegiones() {
    // Bajo y = 486 el abdomen y los oblicuos se tocan: lo que queda por fuera de la línea es oblicuo (null: arriba, decide la silueta)
    function ladoOblicuo(x, y) {
      if (y < 486) return null;
      const d = 381 + .29 * (y - 495);
      return x < d || x > 818 - d;
    }

    function fueraDelCuello(x, y) {
      if (x < 747 /* donde parte la espalda */) {
        // De frente, las líneas a los lados del cuello se abren hacia las clavículas.
        const apertura = Math.max(0, y - 180) * .5;
        return x < 367 - apertura || x > 451 + apertura;
      }
      // En la espalda, el límite baja hacia el centro de la nuca.
      return y >= 160 + Math.max(0, 24 - Math.abs(x - 1018) * .5);
    }

    return [
      { grupos: ['pecho'], puntos: [[350, 265], [470, 265]] },
      { grupos: ['front', 'lat'], puntos: [[268, 253], [549, 253]] },
      { grupos: ['post'], puntos: [[890, 253], [1145, 253]] },
      { grupos: ['bi'], puntos: [[261, 345], [555, 345]] },
      { grupos: ['tri'], puntos: [[873, 343], [1161, 343], [223, 342], [593, 342], [834, 343], [1200, 343]] },
      { grupos: ['ante'], puntos: [[226, 455], [591, 456], [857, 425], [1176, 426], [812, 410], [1223, 410], [818, 471], [1216, 471]] },
      { grupos: ['ante'], puntos: [[190, 468], [628, 468]], hasta: 525 },
      // En el WebP los oblicuos se unen con el abdomen abajo: una línea (la que sigue el borde entre ambos) los separa (Italo 2026-12-22)
      { grupos: ['abs'], puntos: [[408, 335], [437, 375], [381, 375], [385, 415], [434, 415], [407, 464]], admite: (x, y) => ladoOblicuo(x, y) !== true },
      { grupos: ['obl'], puntos: [[340, 440], [478, 440]], admite: (x, y) => ladoOblicuo(x, y) !== false },
      { grupos: ['trap', 'espalda'], puntos: [[350, 190], [468, 190], [1053, 198], [982, 198], [1003, 274], [1033, 274]], desde: 160, admite: fueraDelCuello },
      { grupos: ['espalda'], puntos: [[959, 274], [1076, 274], [1067, 352], [967, 352]] },
      { grupos: ['lumbar'], puntos: [[948, 443], [1087, 442], [1018, 463]] },
      { grupos: ['cuad'], puntos: [[345, 577], [475, 577], [306, 660], [513, 662], [449, 675], [370, 675], [495, 505], [324, 506]] },
      { grupos: ['adu'], puntos: [[396, 582], [423, 582]] },
      { grupos: ['glu'], puntos: [[974, 542], [1062, 542], [912, 570], [1123, 570]] },
      { grupos: ['isq'], puntos: [[1002, 614], [1032, 614], [919, 672], [1117, 671], [965, 664], [1070, 664], [1094, 761], [942, 761], [1058, 755], [976, 755]] },
      { grupos: ['pant'], puntos: [[469, 869], [349, 868], [914, 844], [1120, 843], [1075, 854], [960, 854]] },
    ];
  }
  const regiones = definirRegiones();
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

  // De la imagen salen la madera base, los píxeles de cada zona y su relieve
  function calcular(base, regiones, ancho, alto) {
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
    // Limpia el ruido casi invisible de la transparencia, igual que el visor aprobado.
    for (let i = 0; i < base.length; i += 4) {
      if (base[i + 3] <= 8) base.fill(0, i, i + 4);
    }
    // Acerca la madera base al ámbar del logo usando las vetas que ya trae el WebP.
    // La imagen original sigue dando el relieve de los músculos pintados.
    const madera = new Uint8ClampedArray(base);
    for (let i = 0; i < madera.length; i += 4) {
      if (!madera[i + 3]) continue;
      const veta = base[i + 1] - 140;
      madera[i] = base[i] - 2 + veta * (veta < 0 ? 2.5 : .65);
      madera[i + 1] = 129 + veta * 2;
      madera[i + 2] = base[i + 2] + veta + 2;
    }
    const zonas = separarZonas(base);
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
    const relieve = new Float32Array(ancho * alto);
    zonas.forEach(({ pixeles }) => { for (const q of pixeles) { const t = Math.min(1, (dist[q] || MAX) / MAX); relieve[q] = .84 + .26 * Math.sqrt(t); } });
    // El resto del cuerpo (cabeza, cuello, manos, pies, articulaciones): sin músculo propio.
    // Con color a 0% también se pinta, para que todo el muñeco tome ese color (Italo 2026-12-08).
    const enZona = new Uint8Array(ancho * alto);
    zonas.forEach(({ pixeles }) => { for (const p of pixeles) enZona[p] = 1; });
    const pixRes = []; let brilloRes = 0;
    for (let p = 0; p < ancho * alto; p++) {
      const i = p * 4;
      if (enZona[p] || !base[i + 3]) continue;
      pixRes.push(p); brilloRes += Math.max(base[i], base[i + 1], base[i + 2]);
    }
    const resto = { pixeles: Int32Array.from(pixRes), brillo: brilloRes / Math.max(1, pixRes.length) };
    return { base, madera, zonas, resto, relieve };
  }

  function listo(r) {
    ({ base, madera, zonas, resto, relieve } = r);
    actualizar(document);
  }
  function prepararAca() {
    const lienzo = plano(), ctx = lienzo.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imagen, 0, 0);
    listo(calcular(ctx.getImageData(0, 0, ancho, alto).data, regiones, ancho, alto));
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
      const mapa = await createImageBitmap(imagen);
      const codigo = `const definirRegiones = ${definirRegiones}; const calcular = ${calcular};
        onmessage = ({ data: { mapa, ancho, alto } }) => {
          try {
            const ctx = new OffscreenCanvas(ancho, alto).getContext('2d', { willReadFrequently: true });
            ctx.drawImage(mapa, 0, 0);
            const r = calcular(ctx.getImageData(0, 0, ancho, alto).data, definirRegiones(), ancho, alto);
            postMessage(r, [r.base.buffer, r.madera.buffer, r.relieve.buffer, r.resto.pixeles.buffer, ...r.zonas.map(z => z.pixeles.buffer)]);
          } catch (e) { postMessage(null); }
        };`;
      url = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }));
      hilo = new Worker(url);
      hilo.onmessage = (e) => terminar(e.data);
      hilo.onerror = () => terminar(null);
      hilo.postMessage({ mapa, ancho, alto }, [mapa]);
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
    const S = salida.data, B = base, M = madera;
    S.set(M);
    zonas.forEach(({ pixeles, brillo }, zona) => {
      const carga = (niveles[zona] || 0) / 100;
      if (!carga && !fondo) return;
      const mezclaMadera = fondo ? 1 : Math.min(1, carga * 2);
      const mezclaCoral = Math.max(0, carga * 2 - 1);
      const tono = ficha ? (carga === 1 ? coral : carga ? ficha.secundario : ficha.cuerpo) : cero && carga < .5
        ? cero.map((canal, c) => canal + (naranja[c] - canal) * carga * 2)
        : naranja.map((canal, c) => canal + (coral[c] - canal) * mezclaCoral);
      const [t0, t1, t2] = tono, m0 = 1 - mezclaMadera, fuerza = .8 + 1.15 * mezclaCoral;
      for (let n = 0; n < pixeles.length; n++) {
        const pixel = pixeles[n], i = pixel * 4;
        // La veta se marca más a medida que sube el rojo, para que se vea madera roja y no un maniquí pintado (Italo 2026-12-03).
        // Desde el 2026-12-13 (Italo) parte un poco más marcada y suma el relieve (ver relieve): los tonos intermedios se veían planos.
        const veta = (Math.max(B[i], B[i + 1], B[i + 2]) - brillo) * fuerza, rel = relieve[pixel];
        if (ficha && carga > 0 && carga < 1) {
          const k = (pixel % ancho + Math.floor(pixel / ancho)) % 26 < 8 ? .35 : 1; // cada línea deja asomar el gris del cuerpo
          for (let c = 0; c < 3; c++) S[i + c] = (tono[c] * k + ficha.cuerpo[c] * (1 - k)) * rel + veta;
          continue;
        }
        S[i] = M[i] * m0 + (t0 * rel + veta) * mezclaMadera;
        S[i + 1] = M[i + 1] * m0 + (t1 * rel + veta) * mezclaMadera;
        S[i + 2] = M[i + 2] * m0 + (t2 * rel + veta) * mezclaMadera;
      }
    });
    if (fondo) {
      for (const pixel of resto.pixeles) {
        const i = pixel * 4, veta = (Math.max(base[i], base[i + 1], base[i + 2]) - resto.brillo) * .55;
        for (let c = 0; c < 3; c++) S[i + c] = fondo[c] + veta;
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
