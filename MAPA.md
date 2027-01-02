# MAPA.md · dónde está cada cosa

Léelo antes de abrir archivos. Abre completo **solo** el archivo que vas a modificar.

## Estructura

```
REGLAS.md              obligatorio: leer primero, siempre
DECISIONES.md          lo vigente (producto, stack, progresión, UI)
BITACORA.md            en curso, pendientes abiertos y registro de sesiones
AGENTS.md              cómo se trabaja acá (CLAUDE.md apunta a este)
MAPA.md                este archivo
ROADMAP.md             plan por etapas
.claude/skills/reels-woodgym/  cómo se hace un reel de Woodgym: tono, ciencia y pasos. Usa remotion-best-practices/ (de Remotion, ver su ORIGEN.md)
.claude/skills/rea-video/      analiza los videos de referencia antes de hacer un reel (ver su ORIGEN.md). Se instala con reels/scripts/instalar-rea.sh
.claude/skills/ui-ux-pro-max/   skill de UX/UI para trabajar el frontend (de terceros, MIT; de dónde sale en su ORIGEN.md). No es parte de la app
.github/pull_request_template.md   plantilla de PR: qué cambia, para qué y qué no se puede perder (REGLAS.md 16)
README.md              presentación para humanos
prototipo/
  index.html           prototipo interactivo, un solo archivo (HTML+CSS+JS)
app/                   la PWA que se publica (GitHub Pages, ver docs/instalar-en-el-celular.md)
  index.html           estilos, estado (S), progresión y meta (plan, target), act() (llama al botón, guarda y dibuja), NAV_ACC, render(), ponerRaiz() y #pagina (lo único que se desliza: pagY, pagIr, pagMover), arranque, pantalla de carga (#carga, cargaVer) y sincronización
  cuenta.js            pantalla de Cuenta: login, perfil, experiencia, aviso, diseño, tus datos, conector, administrador y modo pruebas
                       (se carga antes que index.html). Cada pantalla lleva sus botones en su tabla …_ACC (ver `act(a, v)` más abajo)
  notificaciones.js    notificaciones: qué avisos tocan (notifLista, notifVivo, notifAnimo), prenderlas en este celular (notifSuscribir, NOTIF_ACC), subirlas (notifSubir) y su página en Cuenta (notifContenido, notifOferta). Ver docs/notificaciones.md
  foto-perfil.js       foto de perfil de Cuenta: el círculo (fotoBoton), acomodarla, cambiarla o quitarla (fotoSheet, S.fotoF); se guarda chica en ajustes.datos.foto
  personaliza.js       «Personaliza tu app»: qué se pregunta (PERS_DATOS), qué se sabe ya (persVal), el aviso de Inicio (persAviso), el orden de Inicio (persOrden, iniOrden, iniVe) y la página «Tu Inicio» (iniPagina), PERS_ACC
  peso.js              peso corporal con historia: pesoAnota, pesoMini (Inicio), pesoResumen (Progreso), pesoPagina, PESO_ACC
  habitos.js           hábito de macros: macInicio, macPagina, macRacha, HABITOS_ACC
  metas-mias.js        «Mis metas»: miasLista y miaVa (dónde va cada una, sale del registro), miasInicio, miasResumen (Progreso), miasPagina, miaForm, MIAS_ACC
  fisico.js            fotos de progreso del físico: su base en el celular (fisTx, gym-fisico-<cuenta>), la nube (fisSync), fisCargar, fisResumen (la fila en Progreso), fisPagina, fisPar (cuáles se comparan), fisSheet, FIS_ACC
  progreso.js          pantalla de Progreso y sus cálculos: cumplimiento, fuerza estimada, récords, constancia y gráficos (igual que cuenta.js)
  rachas.js            Rachas y Actividad de Progreso: calcActividad (en recargarRegistro, toda la historia → ACTIV por día y por semana), rachaDe, metaDias (ajustes.datos.racha), rachasDetalle, actividadDetalle, RACHAS_ACC
  inicio.js            pantalla de Inicio, tarjeta «Hoy» (hoyTarjeta), músculos y volumen de la semana, metas, y las páginas con ‹ (PAGINAS, pagInicio)
  ejercicios.js        ejercicios: zonas (EXZ, EXZ_MUS), lista con búsqueda (exTodosSheet), ficha en la sesión (exInfoSheet), ficha completa desde la lista, con sustitutos y agregar a una rutina (exAccSheet) y elegir uno para un slot (pickerHtml)
  filtros.js           filtros para elegir ejercicios: ícono con número (filBoton), ventana (filSheet), lo puesto con ✕ (filPuestos), equipo (FIL_EQ, filEquipo, también en «Según mi objetivo»), filOk (pasa los filtros), FILTROS_ACC; se guarda en ajustes.datos.filtro
  comodin.js           Comodín (planComodin, armarComodin, comodinQuitar = no mostrarlo por esta semana) y lo pendiente de la semana dentro de otra rutina (PEND, PEND_EX, calcPend, rutSemana = qué rutinas se saltaron y cuáles vienen, rehacerPend al cambiar la semana, planDia = qué se suma a la rutina del día comodín, aplicarPend, recupSug, recupHtml, pendResumen = lo pendiente y su tiempo al final del resumen de una rutina)
  rutinas-base.js      crear rutina (crearSheet), armar un plan con armar-rutina.js y los planes listos (baseSheet, baseArmado)
  nombres.js           cambiar el nombre de una rutina o del plan: nomSheet, nomBtn, nomCampo, rutNombre, nomSesiones, NOMBRES_ACC
  versiones.js         una rutina hecha en otro lugar queda guardada: verMapa, verFijos, verAprende (al terminar), rutinas propias como sustitutas (verRuts, verBase), VER_ACC
  plan.js              la página «Tu plan»: planBloque (el bloque que la abre), planPagina, planRutinas y planRutina (cada rutina del plan), planMusculos, planCalendario (mes a mes), planCambios, planAbre, planCierra, PLAN_ACC. Los cálculos están en temporada.js
  carpetas.js          carpetas para ordenar las rutinas: carpetas, carDeRut, carPoner, carListaHtml (en «Todas»), carBtn (cambiar la de una rutina), carSheet (crear y editar), CAR_ACC
  semana.js            pantalla de Entrenamiento (viewInicio): pizarra de los días de la semana (semHtml, semHechos, semCump), la ventana de un día (semHojaSheet), agregar a un día vacío (semAgregaSheet) y lista de rutinas
  parecido.js          cuánto se parecen dos ejercicios, de 0 a 100 (criterios, exacto, parecido), y cuáles reemplazan a otro (reemplazos, guardar). Lógica pura; método en docs/parecido.md
  editar-rutina.js     Editar rutina (edPagina, viewRutina, edFila), sustitutos (ordenPar, sugAlts, sugCerca) y «Ordena tus opciones» (altSheetHtml, altPoner, altSoltar)
  porque.js            compara un sustituto con el principal: porqueHtml (todo), porqueMov y porqueMus (las frases) y estudioDe (qué estudio midió a los dos)
  sesion.js            sesión abierta, lo que se ve: viewHoy, slotCard, cambiaFila y cambiaSheet (el ejercicio y su lista de reemplazos), rirPideHtml (el RIR al marcar), malDe/casillaVal/malHtml (casilla con un número imposible), foldedCard, sesionGuiadaHtml, pesoInicialSheet, bodyFab, bodyLevels, kaching, fiestaRecord
  notas.js             notas propias de cada ejercicio: ícono y línea en la tarjeta, ventana para escribirlas (ajustes.datos.notas)
  segundos.js          ejercicios por tiempo (enSeg, serieEnSeg, rangoDe, rangoTxt, planSeg, mensajeSeg) y el cronómetro de la serie (cronoHtml, cronoParar, cronoTick, SEG_ACC)
  cardio.js            cardio como un ejercicio más, en minutos (esCardio, slotCardio, dosisTxt): cronómetro, temporizador o minutos a mano (cardioHtml, cardioTick), cardioSlot para el plan y cardioDetalle en Progreso (CARDIO_ACC)
  ritmo.js             tiempos reales de la persona (ritmo, serSeg, serMins, cambioMins) y cuánto descansó la última vez (descansoAntes)
  reloj.js             descanso y su aviso (restDonde, restHtml, restSheet, RELOJ_ACC, avisoDescanso), cronómetro (clockTxt, swElapsed), lo que falta y la hora de término (faltaMins, faltaTxt), llegada y salida (revisarSalida, horaGuardar), aviso a las 5 horas (revisarLimite, limiteSheet) y barra del entrenamiento en curso (barraVa, barraHtml)
  resumen.js           resumenSesion, resumenHtml, paraRetomar y retomarSesion (volver a la sesión recién terminada), guardar como rutina un entrenamiento sin rutina (libPorGuardar, slotsDeSeries, guardarLibre), borrar el que está en curso (borrarSesion), informeSesion y entrenamientos anteriores (sesionesAnteriores, hsSheet)
  guardar.js           lo que se guarda: enCola (fila de escrituras), guardarTodo/restaurarSesion (sesión en curso en el celular), calzarSesion (si la rutina cambió desde otro dispositivo), apartarSesion (si no deja abrir la app), registrarSerie/cambiarSerie/borrarSerie; ponerPerfil (datos personales: si es mujer, cambia los dibujos y el muñeco de Inicio)
                       y drops, terminarSesion, recargarRegistro/leerRegistro, cargarRutinas, cargarAjustes. Todo pasa por DB (datos/)
  marcar.js            lo que se toca en la sesión: marcarSerie, deshacerSerie, quitarSerie, paraVolver (el «Deshacer» del aviso), drops, casillas, ponerMal/quitarMal, deslizar para eliminar, mover slot (lp),
                       y el toque de todos los botones (se carga DESPUÉS de index.html y antes que arrastrar.js)
  arrastrar.js         los arrastres de Entrenamiento y Editar rutina: opciones (ap), slots (ea), lista de rutinas (rp) y semana (sc)
                       (se carga DESPUÉS de marcar.js y antes que burbuja.js)
  burbuja.js           burbuja de comentarios y la ventana de comentarios (se carga DESPUÉS de index.html: registra toques)
                       fuerza estimada: calcFuerza (en recargarRegistro), avanceDe, fuerzaMini (Inicio), fuerzaDetalle (Progreso), fuerzaHoy + progresoGlobal (al lado del muñeco en la sesión abierta)
                       récords: calcRecords (en recargarRegistro, toda la historia) → REC_BASE / REC; recDeLog (récords de una serie de hoy), fiestaRecord (placa al marcar), recordsDetalle (Progreso)
                       «Según mi objetivo», un solo entrenamiento: ARM_CLASES, baseSheet, baseArmado, acciones crearObjetivo/baseClase/basePrev/baseUsar; las listas, baseListas
                       carga inicial en sesión: pesoInicialSheet, acciones pesoGuia/pesoPaso/pesoAjuste/pesoAplicar, borrador por ejercicio en pesosIniciales
                       sesión guiada opcional: sesionGuiadaHtml, acciones sesionVistaGuiada/Normal y sesionGuiaRegistrar (mismo registro y descanso)
                       aviso de descanso: avisoDescanso, tonoDescanso, avisoCfg; su página en Cuenta: avisoContenido, acciones avisoAbrir/avisoSw/avisoDur/avisoProbar
                       experiencia y ayudas (Cuenta): NIVELES, AYUDAS, conAyuda(k), guiaContenido, acciones guiaAbrir/guiaNivel/guiaAyuda
                       empezar a entrenar: empLibreBoton (Entrenamiento rápido, arriba en Entrenamiento) y empSheet («¿Qué entrenas hoy?», desde «Hoy» de Inicio), acciones empAbrir/empGo/empNueva/empLibre (rutina interna libre: true, no se guarda)
                       Comodín (rutina interna auto: true): faltaDe (lo pendiente más lo que las rutinas no alcanzan de la meta) → planComodin (ejercicios), armarComodin (en recargarRegistro), interna()
                       Pendiente de la semana en la sesión: pendientesSemana → PEND, recupSug, recupHtml, acciones recupSet/recupEj/recupNo (slots recup: true no se guardan)
                       pestaña Progreso: viewProgreso = rachasDetalle + actividadDetalle (rachas.js) + fuerzaDetalle + recordsDetalle + cumpDetalle + constanciaHtml; cumpDatos calcula las 12 semanas
                       Uso de la app (Ajustes de administrador): usoCard, usoCargar (DB.app.metricas); plan Pro: S.plan (DB.cuenta.plan)
                       Tus datos (Cuenta): datosCard, acciones datosBajar (DB.exportar) / datosBorrar / datosBorrarSi (DB.cuenta.borrar)
                       versiones de prueba de los PR: prCargar, prLimpiar, prCard, prItems (2 recientes + búsqueda) (en la tarjeta de administrador), EN_PRUEBA
  privacidad.html      política de privacidad y términos (se enlaza desde el login y Cuenta → Tus datos)
  catalogo.js          GENERADO por scripts/armar_catalogo.py desde data/; no editar a mano
  fondos/              dibujos del fondo del acabado Vidrio, uno por diseño y color; los arman scripts/dibujar_fondos.py y dibujar_vetas.py
  adaptar.js           adaptar la semana a los días que quedan y el lugar fijo de cada rutina (docs/planificacion.md)
  reparto.js           en qué día va cada rutina: una por día y con descanso entre las que trabajan lo mismo (ordenar, cuantosQuedan). Lógica pura
  temporada.js         temporada, tipos de semana, lugares y la vuelta después de parar (docs/planificacion.md)
  ciencia.js           cálculos que salen de un estudio: fuerza estimada, peso sugerido, series por experiencia; y la página «La ciencia de Woodgym»
  fuentes.js           GENERADO por scripts/ciencia.py desde ciencia/; no editar a mano
  mov/                 cada ejercicio con el modelo 3D: <id>.webp quieto (IMG) y <id>.avif en movimiento (exMov). En mov/mujer/, los 25 que tienen además la versión mujer; cuál se ve lo decide movDe según ELLA
  fotos/               fotos chicas de free-exercise-db; ya no se usan (las reemplaza mov/)
  muneco.js            separa y colorea las zonas del mapa según la carga por músculo (vista frente/espalda/ambas o un recorte "x,y,ancho,alto")
  muneco-3d.js         el muñeco de Inicio, uno solo y en 3D (WebGL): se gira con el dedo; armar, pintar, mover, avisar, html, actualizar
  muneco-3d-datos.js   GENERADO por herramientas/muneco-3d/mapa.py: la forma del cuerpo y qué músculo es cada parte; no editar a mano
  muneco-3d-mujer.js   GENERADO por mapa.py mujer: la forma de ella, con su ropa y su pelo; se baja solo si la persona es mujer (cambiarCuerpo, en muneco-3d.js)
  datos-demo.js        datos de ejemplo en memoria (12 semanas): los usa el artefacto, las sesiones de ejemplo y el modo pruebas de Ajustes de administrador
  iconos/poses/        poses transparentes de la mascota para encabezados y secciones
  iconos/paginas/      íconos propios de cada página para el encabezado (Italo, desde el 2026-12-22; `cuenta.webp` ya no se usa desde el 2026-12-23)
  mapa-muscular-madera-dorada.webp  figura de madera aprobada, con transparencia
  fuentes/             Google Sans, la letra de toda la app, y su licencia (los woodgym-*.woff ya no se usan: el nombre es una imagen)
  autorizar.html       pantalla donde la persona da permiso a su Claude o ChatGPT (conector de IA)
  instalar.js          aviso "Instalar Woodgym" arriba (beforeinstallprompt en Chrome/Android; pasos de Compartir en iPhone)
  sw.js                service worker (sin señal; deja pasar pr/); manifest.webmanifest e iconos/ para instalar
  config.ejemplo.js    molde de config.js (URL + clave pública de Supabase); config.js no va al repo
  datos/               capa de datos: lo único que lee y guarda (ver datos/LEEME.md)
    index.js           API crearDatos() y sincronización
    local.js           copia local en IndexedDB, una base por usuario
    remoto.js          cliente mínimo de Supabase por HTTP
    prueba.html        página para probar cuenta, series y sincronización
disenos/               archivos de los diseños aplicados y enlaces a sus recursos en la app
  tabla-series/        diseños anteriores de la tabla de series, guardados por si se retoman
reels/                 videos verticales para Instagram, con Remotion (ver LEEME.md y TEMAS.md). No es parte de la app ni se publica con ella
multimedia/            galería de todas las imágenes del proyecto (capturas, mapa de calor, íconos de prueba) y muneco-3d/ para los prototipos de Blender; la app no usa nada de acá
ciencia/               biblioteca: fichas, textos completos con licencia abierta, INDICE.md y numeros.json (ver LEEME.md); se busca con scripts/ciencia.py
supabase/
  cambios/             cambios de la base numerados, cortos, para pegar solo lo nuevo en Supabase (ver su LEEME.md)
  esquema.sql          la base completa: tablas rutinas/sesiones/series/ajustes, admins/config_app, comentarios, errores y avisos (notificaciones); triggers y permisos (RLS)
  LEEME.md             cómo crear el proyecto Supabase, activar Google y publicar
  respaldo/            respaldar.sh y respaldo.yml: copia diaria cifrada de la base; se activan en un repo PRIVADO aparte (ver su LEEME.md)
  juntar-cuentas.sql   pasa los datos de una cuenta a otra (solo si Google creó un usuario aparte)
  functions/avisos/    manda las notificaciones: index.ts (llaves y a quién) y push.js (cifrado y firma, sin librerías). Ver docs/notificaciones.md
  functions/mcp/       conector de IA (servidor MCP, Edge Function): index.ts + catalogo.json (GENERADO por armar_catalogo.py). Ver docs/conector-ia.md
data/
  parecido.json        cómo se hace cada ejercicio, para el porcentaje: articulaciones, ángulo, postura, apoyo y carga, por familia, y lo que cambia en cada uno
  sustitutos.json      qué ejercicio reemplaza a cuál: 92 familias, los que son el mismo con otro equipo (mismo_ejercicio), sus parecidas y qué cambia (criterio en docs/sustitutos.md)
  fuerza.json          repeticiones y porcentaje del máximo (Nuzzo 2023) y barra a mancuernas
  evidencia-musculos.json  por familia y músculo: si creció, se activó o no hay estudio
  filtros.json         qué ejercicios se hacen en casa sin equipo, cuáles son de calistenia y cuáles piden banco
  estudios.json        lo que midió cada estudio, por ejercicio; sale al comparar dos que estén en el mismo
  ejercicios.json      catálogo curado: 373 ejercicios, músculos, fedb_id, pasos (texto propio), equivalencias
  musculos.json        grupos musculares, pesos del conteo, metas (null = las pone el usuario)
  rutinas-base.json    planes listos para principiantes (se copian a las rutinas propias; van a catalogo.js como BASE)
                       La variante a la medida se genera con app/armar-rutina.js.
  fuentes/             datos de terceros, no se editan a mano
    free-exercise-db.json        copia completa (dominio público)
    LEEME.md                     de dónde salen y cómo actualizarlos
  iconos/
    lista-150-ejercicios.csv     150 ejercicios para dibujar íconos (UTF-8 con BOM)
docs/
  ciencia.md           la norma científica: qué fuentes valen, cómo se citan, y qué partes de la app tienen respaldo y cuáles no (2026-12-28)
  planificacion.md     temporada, semanas, lugares y cómo se mide el avance (2026-12-28)
  auditoria.md         todo lo que falta en la app y los ejercicios, con quién lo decide (2026-12-25)
  contexto-app-entrenamiento.md  requisitos originales (2026-11-23)
  conector-ia.md                 conector para usar Woodgym desde Claude o ChatGPT: cómo funciona y pasos para activarlo
  publicar-play-store.md         cómo llevar la PWA a Google Play (TWA) y qué falta
  seguridad.md                   qué protege la app, reglas de secretos y estado de la revisión de seguridad
  dominio.md                     conectar woodgym.fit (Namecheap, GitHub Pages, Supabase, Google) y qué abre
  plan-diseno-movil.md           rediseño para el celular (Google Sans, medidas, etapas); plan-diseno-movil.css es solo la prueba
  fuentes-de-datos.md            evaluación de bases de ejercicios y respaldo científico
  img/                           capturas: mapa de calor, encabezado, muestra de íconos
scripts/
  sincronizar.sh       trae main al día y muestra qué llegó
  probar_armar_rutina.cjs  regresión del foco y duración estimada (node)
  pruebas/medir_pantallas.cjs  fotos y medidas de las pantallas principales en tamaño de celular (node)
  pruebas/revisar_cortes.cjs  compara unas 80 pantallas con otra versión y avisa si algo se corta o se encima (node)
  pruebas/medir_textos.cjs  mide los textos de una pantalla: lo usan revisar_cortes y probar_app
  verificar.sh         datos + sintaxis del prototipo y de app/ + secretos → "TODO OK"
  validar_datos.py     coherencia de data/
  armar_miniaturas.py  baja y achica a 320 px las fotos del catálogo que falten en app/fotos/
  dibujar_fondos.py    dibuja los listones (tablillas-…) y las ondas de app/fondos/ (acabado Vidrio)
  dibujar_vetas.py     dibuja el fondo original, Tronco suave (tronco-…), Woodgym (miel-…) y Tronco intenso (intenso-…) de app/fondos/
  dibujar_montanas.py  dibuja un paisaje para los fondos con imagen (todavía no está en la app)
  armar_carga.py       pantalla de carga: mete el logo y el fondo en app/index.html y dibuja las imágenes de inicio del iPhone (necesita Pillow)
  armar_logo.py        disenos/logo/oficial/ → íconos, favicon y nombre en app/iconos/ (necesita Pillow y numpy)
  armar_catalogo.py    data/ → app/catalogo.js y supabase/functions/mcp/catalogo.json (verificar.sh avisa si quedó viejo)
  leer_comentarios.py  lee, responde y resuelve comentarios con la cuenta de Claude (variables de entorno)
  pruebas/             probar_app.cjs: abre la app en un navegador y prueba lo esencial (marcar, terminar, sincronizar) contra una nube simulada (servidor.cjs); corre en cada PR (.github/workflows/probar-app.yml); probar_permisos.sh + permisos.sql: nadie ve ni cambia datos de otro, en un Postgres temporal
  publicar/            armar_sitio.py (app de main + cada PR abierto en pr/N/, lo usa publicar.yml; hay_cambios.py decide cada 10 min si hay que publicar de nuevo) y aviso-prueba.html
  artefacto/           armar.py: app/ → un HTML con datos de ejemplo (app/datos-demo.js) para el artifact de Claude
herramientas/iconos/   prototipo del generador de íconos (MediaPipe → SVG)
herramientas/muneco-3d/ el modelo 3D de Italo haciendo los 373 ejercicios del catálogo (Blender como librería → PNG), con la postura medida contra estudios; plan en PLAN.md; la app los muestra desde app/mov/. mujer.py esculpe la versión mujer desde el mismo cuerpo, para 25 ejercicios y el muñeco de Inicio. personaje.py y movimientos.py: el mismo cuerpo, mejorado y animado para los reels
.github/workflows/      publicar.yml (GitHub Pages) y despertar-supabase.yml (lectura cada 3 días para que Supabase gratis no se pause) y desplegar-conector.yml (sube el conector de IA a Supabase)
```

## `prototipo/index.html` por dentro

Un solo `<script>`. Usa **datos de ejemplo propios**, no lee `data/`.

| Nombre | Qué es |
|---|---|
| `MUS`, `META`, `BASE` | grupos musculares, metas de ejemplo y lo hecho en la semana (ejemplo) |
| `EX` | ejercicios de ejemplo: `n` nombre, `eq` equipo, `p`/`s` músculos, `why` equivalencia, `adj` ajuste de peso, `last` sesión anterior |
| `TEC` | técnica por ejercicio (`como`, `ojo`) |
| `RUT` | rutinas guardadas en orden de rotación (`name`, `last`, `slots`); `nextRut()` dice cuál toca, `rutMins()` estima minutos |
| `DAY` | slots de la rutina que se mira (`let`; `useDay(k)` lo apunta a `RUT[k].slots`): series, rango de reps, prioridad, `comp`/`iso`, alternativas A/B/C |
| `IMG` | fotos de free-exercise-db **en base64, una línea de ~270 KB**. No la leas: búscala o sáltatela |
| `S` | estado global de la app |
| `act(a, v)` | único despachador de acciones (los botones llevan `data-a` / `data-v`). Busca el botón en `BOTONES`, que junta las tablas `…_ACC` de cada archivo (`SESION_ACC` en `sesion.js`, `SEMANA_ACC` en `semana.js`…), y después guarda y dibuja. `CUENTA_ACC`, `COM_ACC` y `NOTAS_ACC` van aparte: guardan y dibujan ellas |
| `plan`, `target`, `feedback`, `progressionNote` | progresión y meta de hoy |
| `weekly` | conteo semanal ponderado |
| `timePlan`, `cutSet` | qué recortar si falta tiempo |
| `findFiller`, `conflictFor`, `reorderCheck` | relleno mientras se espera y avisos de orden |
| `bodyFigure`, `bodySvg`, `REGION_GRUPO`, `FRONT`, `BACK` | muñeco del mapa de calor (SVG a mano) |
| `bodyFab` | muñeco + conteo en el encabezado |
| `HOY`, `HIST`, `viewInicioApp` | pestaña Inicio: puntaje de cumplimiento (`CUMP`: músculos 55 + días 25 + esfuerzo 20; `cumpSemana`, `musSemana`, `ptsSesion`) y calendario de días entrenados (historial de ejemplo) |
| `viewInicio` | inicio de Rutina: la que toca, las demás y "+ Crear rutina" (`S.home`, `S.rut`, `S.edRut`, `S.lastDone`) |
| `semHtml`, `semVista`, `semSoltar`, `semCump`, `S.semana`, `S.semDia` | semana de rutinas en Entrenamiento: 7 días + Todas, arrastrar entre días, días entrenados en verde o naranjo (`semCump`) (`sc` para los nombres, `rp` para las tarjetas); se guarda en `ajustes.datos.semana` |
| `viewHoy`, `slotCard`, `viewSemana`, `pickerHtml` | vistas |

Pestañas (clave interna → nombre en pantalla): `inicio` → Inicio, `hoy` → Sesión, (`semana` ya no está en la barra; `viewSemana` queda sin uso), `progreso` → Progreso, `cuenta` → Cuenta (`rutina`/Editar es ventana; `guia`/Esfuerzo se quitó el 2026-12-01).

## `data/ejercicios.json`

Objeto con `_nota` y `ejercicios`. Cada ejercicio trae sus músculos con los grupos de `musculos.json`, el `fedb_id` (foto en free-exercise-db) los `pasos` de cómo se hace (texto propio) y la `tecnica` (consejo clave). `basico: true` marca los 61 de partida (los más comunes): el armador de rutinas (`app/armar-rutina.js`) los pone primero y Series pendientes los prefiere; el resto del catálogo completa las alternativas B/C. Las alternativas B/C y los Sugeridos salen de `patron` + `principal`, así que un ejercicio nuevo tiene que usar un patrón existente si debe ser equivalente a otros. Las fotos se cargan desde `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/<ruta>`.
