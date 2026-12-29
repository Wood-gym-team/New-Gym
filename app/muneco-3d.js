// El muñeco de «Músculos de la semana», en Inicio: uno solo, en 3D, y se gira con el dedo para ver todos los músculos (Franco, 2026-12-26).
// El resto de la app sigue con el muñeco dibujado (muneco.js). Es el cuerpo que modeló Italo: la forma y qué músculo es cada
// parte vienen en muneco-3d-datos.js (lo genera herramientas/muneco-3d/mapa.py); acá se dibuja con WebGL, sin bibliotecas.
// Si la persona es mujer se ve su versión (muneco-3d-mujer.js, que se baja solo entonces): los mismos músculos, con su forma, su ropa y su pelo.
window.MUNECO3D = (() => {
  // En el mismo orden que ZONAS en mapa.py. La primera es el cuerpo sin músculo propio (cabeza, manos, rodillas, pies, serrato y tibial)
  const ZONAS = [[], ['pecho'], ['front', 'lat'], ['post'], ['bi'], ['tri'], ['ante'], ['abs'], ['obl', 'abs'], ['trap', 'espalda'], ['espalda'], ['lumbar'], ['cuad'], ['adu'], ['isq'], ['pant'], ['glu']];
  // Glúteo e isquiotibial vienen juntos en los datos (zona 14): se separan por altura, en el pliegue bajo el glúteo (Franco 2026-12-28).
  // La tarjeta de video acepta 16 pesos por punto: el del glúteo ocupa el lugar 0 y el cuerpo sin músculo es lo que falta para 1.
  const ISQ = 14, GLUTEO = 16, PLIEGUE = .8;
  // Medidas en pantalla (px) y a cuántos metros corresponden. El cuerpo mide 200 px, como quedó el muñeco de Inicio
  const ANCHO = 114, ALTO = 206, K = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
  const NARANJA = [223, 109, 47], CLAVE = 'gym-giro', ARCHIVO_MUJER = 'muneco-3d-mujer.js?v=10a7357d'; // la marca del final la pone mapa.py
  let coral = [222, 43, 43], cero = null, gl = null, fallo = false, armando = false, mujer = false, quiere = false, bajando = null, espera = 0, cuerpo = null, nIndices = 0, u = {};
  let angulo = 0, pintado = null, velocidad = 0, raf = 0, dedo = null, recienGirado = 0, vaiven = 0, veces = 0, mirando = null;
  let usado = false; try { usado = localStorage.getItem(CLAVE) === '1'; } catch {}
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lienzo = () => document.querySelector('[data-giro]');

  // ---------- el cuerpo
  function leerCuerpo() {
    const D = window.MUNECO3D_DATOS, E = mujer ? window.MUNECO3D_MUJER : null, bytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)).buffer;
    const pos = Float32Array.from(new Int16Array(bytes((E || D).pos)), v => v / 10000);
    let caras = new Uint16Array(bytes(D.caras)), puntos = new Uint8Array(bytes(D.puntos)), piel = puntos.length / 4;
    if (E) {
      // la piel de ella: las caras y las zonas de él, menos las caras que quedan bajo la ropa. Después van las prendas y el pelo
      const tapa = new Uint8Array(bytes(E.tapa)), ropa = new Uint16Array(bytes(E.ropa)), prendas = new Uint8Array(bytes(E.prendas)), p = new Uint8Array(puntos.length + prendas.length);
      const libres = caras.filter((_, i) => { const f = Math.floor(i / 3); return !(tapa[f >> 3] >> (f & 7) & 1); });
      p.set(puntos); new Uint8Array(bytes(E.sombra)).forEach((s, i) => { p[i * 4 + 3] = s; }); p.set(prendas, puntos.length); puntos = p;
      caras = new Uint16Array(libres.length + ropa.length); caras.set(libres); caras.set(ropa, libres.length);
    }
    // Aristas vivas a más de 26°, como en las animaciones: la talla de la madera se nota y lo demás queda suave.
    // Cada esquina de cara se junta con la vecina si la arista entre las dos no es viva. La ropa y el pelo van siempre suaves
    const n = caras.length, nor = new Float32Array(n), jefe = Int32Array.from({ length: n }, (_, i) => i), lados = new Map(), COS = Math.cos(26 * Math.PI / 180);
    const raiz = i => { while (jefe[i] !== i) i = jefe[i] = jefe[jefe[i]]; return i; };
    for (let f = 0; f < n; f += 3) {
      const [a, b, c] = [0, 1, 2].map(k => caras[f + k] * 3), e = k => pos[b + k] - pos[a + k], g = k => pos[c + k] - pos[a + k];
      nor[f] = e(1) * g(2) - e(2) * g(1); nor[f + 1] = e(2) * g(0) - e(0) * g(2); nor[f + 2] = e(0) * g(1) - e(1) * g(0);
    }
    const largo = f => Math.hypot(nor[f], nor[f + 1], nor[f + 2]) || 1;
    for (let f = 0; f < n; f += 3) for (let k = 0; k < 3; k++) {
      const i = f + k, j = f + (k + 1) % 3, a = caras[i], b = caras[j], otra = lados.get(b * 65536 + a);
      if (otra === undefined) { lados.set(a * 65536 + b, [i, j]); continue; }
      const g = otra[0] - otra[0] % 3;
      if ((nor[f] * nor[g] + nor[f + 1] * nor[g + 1] + nor[f + 2] * nor[g + 2]) / largo(f) / largo(g) < COS && a < piel) continue;
      jefe[raiz(i)] = raiz(otra[1]); jefe[raiz(j)] = raiz(otra[0]);
    }
    const num = new Map(), indices = new Uint16Array(n), sale = [];
    for (let i = 0; i < n; i++) {
      const r = raiz(i), f = i - i % 3; let q = num.get(r);
      if (q === undefined) { q = num.size; num.set(r, q); sale.push([caras[i], 0, 0, 0]); }
      for (let k = 0; k < 3; k++) sale[q][k + 1] += nor[f + k];
      indices[i] = q;
    }
    // por punto: posición, normal, sombra propia, cuánto es de cada zona y de qué está hecho (0 la madera; 1 a 2 la tela, 3 la zapatilla, 4 la suela y 6 el pelo)
    const T = 7 + 16 + 1, v = new Float32Array(sale.length * T);
    sale.forEach(([p, x, y, z], q) => {
      const o = q * T, l = Math.hypot(x, y, z) || 1, [z1, otra, peso, sombra] = puntos.subarray(p * 4, p * 4 + 4), z2 = p < piel ? otra : 0;
      const lugar = z => z === 0 ? -1 : z === ISQ && (p >= piel || pos[p * 3 + 2] > PLIEGUE) ? 0 : z;
      v.set([pos[p * 3], pos[p * 3 + 1], pos[p * 3 + 2], x / l, y / l, z / l, sombra / 255], o);
      for (const [z, w] of [[z1, peso / 255], [z2, 1 - peso / 255]]) if (lugar(z) >= 0) v[o + 7 + lugar(z)] += w; v[o + 23] = p < piel ? 0 : otra / 40;
    });
    return { v, indices, T };
  }

  const VERTICES = `attribute vec3 p, n; attribute float s, h; attribute vec4 a, b, c, d; uniform float g; uniform vec3 k;
    varying vec3 vp, vn, vr; varying float vs, vh; varying vec4 va, vb, vc, vd;
    vec3 gira(vec3 v) { return vec3(v.x * cos(g) + v.y * sin(g), v.z, v.x * sin(g) - v.y * cos(g)); }
    void main() { vr = p; vp = gira(p); vn = gira(n); vs = s; vh = h; va = a; vb = b; vc = c; vd = d; float w = 1. - vp.z / 6.; gl_Position = vec4(vp.x * k.x, (vp.y - k.z) * k.y, -vp.z * .5, w); }`;
  // La madera (anillos y veta) y las luces son las de herramientas/muneco-3d/escena.py. El color de cada zona llega en t: rgb y cuánto tapa
  // la madera. Con un color de base elegido por la persona la tapa siempre, y ahí se le suman 2 para no perder cuánta carga hay
  const PIXELES = `precision highp float; varying vec3 vp, vn, vr; varying float vs, vh; varying vec4 va, vb, vc, vd; uniform vec4 t[17];
    float azar(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
    float ruido(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(mix(azar(i), azar(i + vec3(1,0,0)), f.x), mix(azar(i + vec3(0,1,0)), azar(i + vec3(1,1,0)), f.x), f.y),
        mix(mix(azar(i + vec3(0,0,1)), azar(i + vec3(1,0,1)), f.x), mix(azar(i + vec3(0,1,1)), azar(i + vec3(1,1,1)), f.x), f.y), f.z); }
    vec3 luz(vec3 n, vec3 pos, float fuerza, vec3 color, inout float brillo) {
      vec3 l = pos - vp; float d2 = dot(l, l); l /= sqrt(d2); float c = max(0., (dot(n, l) + .18) / 1.18); vec3 h = normalize(l + vec3(0., 0., 1.));
      brillo += pow(max(0., dot(n, h)), 14.) * fuerza / d2 * c; return color * c * fuerza / d2; }
    void main() {
      vec3 n = normalize(vn), q = (vr + 3.) * vec3(11., 11., 3.3);
      float anillo = .5 - .5 * cos(length(vr.xy) * 220. + 9. * (ruido(q) * 1.1 + ruido(q * 2.) * .55 + ruido(q * 4.) * .28 - .96));
      float veta = ruido((vr + 3.) * vec3(80., 80., 7.)) * .65 + ruido((vr + 3.) * vec3(150., 150., 14.)) * .35;
      vec3 madera = vec3(.905, .319, .0048) * mix(vec3(.84, .74, .66), mix(vec3(1.), vec3(1.05, 1.08, 1.1), max(0., anillo - .4) / .6), min(1., anillo / .4)) * mix(vec3(.84, .79, .76), vec3(1.), smoothstep(.3, .62, veta));
      float brillo = 0., s = pow(vs, 1.4);
      vec3 l = luz(n, vec3(0., 3.25, 2.6), 7.6, vec3(1., .95, .86), brillo) + luz(n, vec3(0., .95, 3.4), 1.7, vec3(1., .9, .78), brillo)
        + luz(n, vec3(2.3, 1.95, -1.22), 2.6, vec3(1., .9, .76), brillo) + luz(n, vec3(-2.3, 1.95, -1.22), 2.6, vec3(1., .9, .76), brillo) + vec3(.16, .144, .13);
      vec3 c = pow(madera * l * s + brillo * s * .055, vec3(1. / 2.2));
      // cada músculo toma la luz y la sombra de la madera; donde da más luz se aclara un poco. Elevar los pesos deja el borde fino y sin dientes
      float lum = dot(c, vec3(.3, .59, .11)) * 1.723, nada = pow(max(0., 1. - dot(va + vb + vc + vd, vec4(1.))), 14.), suma = nada; vec4 z = t[0] * nada;
      for (int i = 0; i < 4; i++) { vec4 w = vec4(i == 0 ? va[0] : i == 1 ? va[1] : i == 2 ? va[2] : va[3], i == 0 ? vb[0] : i == 1 ? vb[1] : i == 2 ? vb[2] : vb[3], i == 0 ? vc[0] : i == 1 ? vc[1] : i == 2 ? vc[2] : vc[3], i == 0 ? vd[0] : i == 1 ? vd[1] : i == 2 ? vd[2] : vd[3]);
        w = pow(max(w, 0.), vec4(14.)); z += (i == 0 ? t[16] : t[i]) * w.x + t[i + 4] * w.y + t[i + 8] * w.z + t[i + 12] * w.w; suma += dot(w, vec4(1.)); }
      z /= max(suma, 1e-9);
      // la ropa y el pelo no toman el color de base: solo se tiñen con la carga del músculo que tapan, y más oscuro que la piel para que
      // la prenda siempre se note, como en las animaciones
      float con = step(1.5, z.a), ropa = step(.5, vh), pelo = step(5., vh), tapa = mix(mix(z.a, 1., con), z.a - 2. * con, ropa);
      vec3 tinte = mix(mix(vec3(.030, .031, .036), vec3(.017, .018, .021), clamp(vh - 1., 0., 1.)), vec3(.024, .025, .029), step(2.5, vh)); // tela, elástico y zapatilla
      tinte = mix(mix(tinte, vec3(.012, .013, .014), step(3.5, vh)), vec3(.150, .046, .016), pelo);
      c = mix(c, pow(tinte * l * s + brillo * s * mix(.012, .045, pelo), vec3(1. / 2.2)), ropa);
      gl_FragColor = vec4(mix(c, (z.rgb * min(1., lum) + max(0., lum - 1.) * .43) * mix(1., .5, ropa), tapa), 1.);
    }`;
  function preparar() {
    const c = document.createElement('canvas'); c.width = Math.round(ANCHO * K); c.height = Math.round(ALTO * K);
    const x = c.getContext('webgl', { antialias: true, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!x) return false;
    const programa = x.createProgram();
    for (const [tipo, codigo] of [[x.VERTEX_SHADER, VERTICES], [x.FRAGMENT_SHADER, PIXELES]]) {
      const h = x.createShader(tipo); x.shaderSource(h, codigo); x.compileShader(h);
      if (!x.getShaderParameter(h, x.COMPILE_STATUS) && !x.isContextLost()) throw new Error(`muñeco 3D: ${x.getShaderInfoLog(h)}`);
      x.attachShader(programa, h);
    }
    x.linkProgram(programa); x.useProgram(programa);
    const { v, indices, T } = cuerpo; nIndices = indices.length;
    x.bindBuffer(x.ARRAY_BUFFER, x.createBuffer()); x.bufferData(x.ARRAY_BUFFER, v, x.STATIC_DRAW);
    x.bindBuffer(x.ELEMENT_ARRAY_BUFFER, x.createBuffer()); x.bufferData(x.ELEMENT_ARRAY_BUFFER, indices, x.STATIC_DRAW);
    let o = 0; for (const [nombre, k] of [['p', 3], ['n', 3], ['s', 1], ['a', 4], ['b', 4], ['c', 4], ['d', 4], ['h', 1]]) { const l = x.getAttribLocation(programa, nombre); x.enableVertexAttribArray(l); x.vertexAttribPointer(l, k, x.FLOAT, false, T * 4, o * 4); o += k; }
    u = Object.fromEntries(['g', 'k', 't'].map(k => [k, x.getUniformLocation(programa, k)]));
    x.enable(x.DEPTH_TEST); x.enable(x.CULL_FACE); x.clearColor(0, 0, 0, 0);
    // El celular puede quitarle la memoria a la app mientras está de fondo: se arma de nuevo al volver a dibujar
    c.addEventListener('webglcontextlost', () => { if (gl !== x) return; gl = null; pintado = null; setTimeout(pintar, 300); }, { once: true });
    gl = x;
    return true;
  }

  // La app abre primero y el muñeco se arma justo después, en dos partes, para que no se trabe en un celular lento
  async function armar() {
    if (armando) return;
    armando = true; const de = mujer;
    const libre = () => new Promise(si => requestAnimationFrame(() => setTimeout(si)));
    try {
      await libre(); if (!cuerpo) cuerpo = leerCuerpo();
      await libre(); if (de === mujer && !preparar()) throw new Error('sin WebGL');
    } catch (e) {
      // sin 3D en este celular: queda el muñeco dibujado, de frente y de espalda
      fallo = true; const caja = document.querySelector('.giro');
      if (caja) { caja.outerHTML = window.MUNECO.html(niveles); window.MUNECO.actualizar(document); }
      if (e.message !== 'sin WebGL') setTimeout(() => { throw e; }); // que quede anotado en errores.js
    }
    armando = false; if (de !== mujer) cuerpo = null; // cambió de cuerpo mientras se armaba
    pintar();
  }

  // El color de cada zona según su carga. La escala es la de muneco.js: madera, naranja a 50 % y rojo a 100 %
  const entre = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  function tonos(clave) {
    const niveles = clave.split(',').map(Number), medio = cero ? entre(cero, coral, .5) : NARANJA;
    return ZONAS.flatMap((_, z) => {
      const carga = z ? (niveles[z - 1] || 0) / 100 : 0, tono = carga >= .5 ? entre(medio, coral, carga * 2 - 1) : cero ? entre(cero, medio, carga * 2) : medio;
      return [...tono.map(c => c / 255), (cero ? 2 : 0) + Math.min(1, carga * 2)];
    });
  }
  function pintar() {
    const el = lienzo();
    if (!el || fallo || espera) return;
    const id = `${angulo.toFixed(2)}|${el.dataset.giro}`;
    if (pintado && pintado.el === el && pintado.id === id) return;
    if (!gl) { armar(); return; }
    const [metros, medio] = mujer ? [1.9, .885] : [1.8, .875]; // cuánto cabe en el alto y a qué altura queda el centro: el moño y la suela piden un poco más
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.g, angulo * Math.PI / 180); gl.uniform3f(u.k, 2 / (metros * ANCHO / ALTO), 2 / metros, medio); gl.uniform4fv(u.t, tonos(el.dataset.giro));
    gl.drawElements(gl.TRIANGLES, nIndices, gl.UNSIGNED_SHORT, 0);
    const x = el.getContext('2d'); x.clearRect(0, 0, el.width, el.height); x.drawImage(gl.canvas, 0, 0);
    pintado = { el, id };
  }

  // ---------- girar
  const grados = () => 360 / (Math.min(innerWidth, 480) * .9); // cruzar la pantalla con el dedo da una vuelta entera
  function mover() {
    raf = 0;
    if (!lienzo()) return;
    if (vaiven) {
      // al aparecer se mece solo hacia los dos lados: muestra que se gira sin tener que decirlo
      const t = (performance.now() - vaiven) / 2400;
      if (t >= 1) { vaiven = 0; angulo = 0; } else angulo = -38 * Math.sin(t * 2 * Math.PI) * Math.sin(t * Math.PI);
    } else if (!dedo && Math.abs(velocidad) > .02) { angulo += velocidad * 16; velocidad *= .94; }
    pintar();
    if (vaiven || !dedo && Math.abs(velocidad) > .02) raf = requestAnimationFrame(mover);
  }
  const seguir = () => { if (!raf) raf = requestAnimationFrame(mover); };
  function yaSabe() {
    if (usado) return;
    usado = true; try { localStorage.setItem(CLAVE, '1'); } catch {}
    document.querySelectorAll('.giro').forEach(e => e.classList.add('sabe'));
  }
  document.addEventListener('pointerdown', ev => {
    if (!ev.isPrimary || !ev.target.closest('.giro')) return;
    dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, t: ev.timeStamp, gira: false }; velocidad = 0;
  });
  document.addEventListener('pointermove', ev => {
    if (!dedo || ev.pointerId !== dedo.id) return;
    if (!dedo.gira) {
      const dx = Math.abs(ev.clientX - dedo.x0), dy = Math.abs(ev.clientY - dedo.y);
      if (dx < 6 || dx < dy) return; // hacia arriba o abajo se desliza la página
      dedo.gira = true; vaiven = 0; dedo.x = ev.clientX; yaSabe();
    }
    // hacia donde va el dedo, va el pecho
    const d = -(ev.clientX - dedo.x) * grados(), dt = Math.max(1, ev.timeStamp - dedo.t);
    angulo += d; velocidad = velocidad * .4 + d / dt * .6; dedo.x = ev.clientX; dedo.t = ev.timeStamp; seguir();
  });
  const soltar = ev => {
    if (!dedo || ev.pointerId !== dedo.id) return;
    const g = dedo.gira; if (g) recienGirado = performance.now();
    if (!g || ev.timeStamp - dedo.t > 80 || quieto()) velocidad = 0;
    velocidad = Math.max(-1.2, Math.min(1.2, velocidad)); dedo = null; seguir();
  };
  document.addEventListener('pointerup', soltar);
  document.addEventListener('pointercancel', soltar); // el navegador tomó el gesto para deslizar la página
  // girar no abre el detalle: solo lo abre un toque
  document.addEventListener('click', ev => { if (performance.now() - recienGirado < 350 && ev.target.closest('.giro')) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  document.addEventListener('keydown', ev => {
    if (!['ArrowLeft', 'ArrowRight'].includes(ev.key) || !ev.target.closest?.('.giro')) return;
    ev.preventDefault(); vaiven = 0; velocidad = 0; angulo += (ev.key === 'ArrowLeft' ? 1 : -1) * 18; yaSabe(); seguir();
  });

  // Hasta que la persona lo gira por primera vez, se mece al quedar a la vista (a lo más 2 veces cada vez que se abre la app)
  function avisar() {
    if (mirando) { mirando.disconnect(); mirando = null; }
    const el = lienzo();
    if (!el || usado || veces >= 2 || !window.IntersectionObserver || quieto()) return;
    mirando = new IntersectionObserver(xs => {
      if (!xs.some(x => x.isIntersecting) || vaiven || dedo || usado || veces >= 2) return;
      veces++; mirando.disconnect(); mirando = null;
      setTimeout(() => { if (!usado && !dedo && lienzo()) { vaiven = performance.now(); seguir(); } }, 350);
    }, { threshold: .9 });
    mirando.observe(el);
  }

  let niveles = {}; // los últimos, por si hay que volver al muñeco dibujado
  function html(lv) {
    niveles = lv;
    if (fallo) return window.MUNECO.html(lv);
    const clave = ZONAS.slice(1).map(gs => Math.round(100 * Math.max(0, ...(gs[0] === 'obl' ? [lv.obl ? 'obl' : 'abs'] : gs).map(g => Math.min(1, Number(lv[g]?.v) || 0))))).join(',');
    // el aro del piso: la mitad de atrás pasa por detrás de los pies y la de adelante, con sus flechas, por delante
    return `<span class="giro${usado ? ' sabe' : ''}"><svg class="giro-aro" viewBox="0 0 180 40" aria-hidden="true"><path d="M10.800 14.100A82 15 0 0 1 169.200 14.100"/></svg>
      <canvas data-giro="${clave}" aria-hidden="true" width="${Math.round(ANCHO * K)}" height="${Math.round(ALTO * K)}"></canvas>
      <svg class="giro-aro giro-flechas" viewBox="0 0 180 40" aria-hidden="true"><path d="M12.900 23.100A82 15 0 0 0 167.100 23.100M16.500 30.500L12.900 23.100L21 21.400M163.500 30.500L167.100 23.100L159 21.400"/></svg>
      <span class="giro-txt small" aria-hidden="true">Desliza para girar</span></span>`;
  }
  let visto = null;
  function actualizar() {
    const el = lienzo();
    if (!el) { visto = null; if (mirando) { mirando.disconnect(); mirando = null; } if (!dedo) { angulo = 0; velocidad = 0; vaiven = 0; } return; } // al volver a Inicio parte de frente
    pintar();
    if (visto !== el) { visto = el; avisar(); }
  }
  // Los mismos colores que elige cada persona para el resto de los muñecos (Cuenta)
  function cambiarColores({ coral: c, cero: z } = {}) {
    if (c) coral = c;
    if (z !== undefined) cero = z;
    pintado = null; pintar();
  }
  // Qué cuerpo se ve. El de mujer, solo si la persona lo es (Cuenta → Datos personales)
  function cambiarCuerpo(de) {
    quiere = de === 'mujer';
    if (fallo) return;
    if (quiere && !window.MUNECO3D_MUJER) { bajar(); return; }
    if (quiere === mujer) return;
    mujer = quiere; cuerpo = null; pintado = null;
    const x = gl; gl = null; if (x) x.getExtension('WEBGL_lose_context')?.loseContext();
    pintar();
  }
  // Se espera un poco antes de dibujar, para que no se asome el de hombre. Si no llega (sin señal la primera vez), queda ese y se pide de nuevo al volver la señal
  function bajar() {
    if (bajando) return;
    const s = bajando = document.createElement('script'), listo = () => { bajando = null; clearTimeout(espera); espera = 0; if (quiere && window.MUNECO3D_MUJER) cambiarCuerpo('mujer'); pintar(); };
    espera = setTimeout(() => { espera = 0; pintar(); }, 2000);
    s.onload = listo;
    s.onerror = () => { s.remove(); addEventListener('online', () => { if (quiere) cambiarCuerpo('mujer'); }, { once: true }); listo(); };
    s.src = ARCHIVO_MUJER; document.head.append(s);
  }
  return { html, actualizar, colores: cambiarColores, cuerpo: cambiarCuerpo, estado: () => ({ angulo, usado, vaiven: !!vaiven, en3d: !!gl, mujer }) };
})();
