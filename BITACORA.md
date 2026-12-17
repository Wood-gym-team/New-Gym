Warning: truncated output (original token count: 48207)
Total output lines: 1530

# BITÁCORA · registro de sesiones

> **Solo se agrega.** Nunca se edita ni se borra una entrada vieja, ni siquiera la propia; si algo quedó mal, se agrega una entrada nueva que lo corrige (ver `REGLAS.md`). Entradas nuevas arriba.
>
> Las únicas secciones que sí se editan son **"En curso"** y **"Pendientes abiertos"**, porque son el estado de hoy, no historia.
>
> Formato de entrada: `## fecha · quién · tema`, luego qué se hizo, qué queda pendiente y el commit. Lo decidido va además a `DECISIONES.md`.

---

## En curso

Quién está trabajando en qué ahora mismo. Anótate antes de empezar y sácate al terminar. Si vas a tocar lo mismo que alguien de esta lista, pregúntale al usuario primero.

| Desde | Quién | Rama | Qué toca |
|---|---|---|---|
| 2026-11-25 | Hilo Claude "Planificar app personal de gimnasio" | `claude/project-thread-ly2hj8` | `prototipo/index.html` (todo salvo el dibujo del muñeco) |

Desde ahora esas ramas tienen que salir de `main` y volver a `main` (ver `REGLAS.md` 8).

## Pendientes abiertos

- [ ] **Vidrio: probar en Android** (Franco, 2026-12-11): el PR #132 está en producción desde el 2026-12-11 y Franco lo confirmó en su iPhone (la app instalada se actualizó). Falta que Italo abra la app una vez en su Android con señal; desde ahí se actualiza sola.
- [ ] **Confirmar el correo al crear cuenta** (2026-12-03): Italo lo dejó pendiente. La app ya lo soporta; falta prender "Confirm email" en Supabase y, para que llegue a amigos, un SMTP propio (Resend/Brevo). Pasos en `supabase/LEEME.md` › Confirmar el correo.
- [ ] **La app cambió de URL otra vez** (2026-12-07): ahora es `https://woodgym.fit/`; `wood-gym-team.github.io/New-Gym/` redirige allá. La app instalada desde la dirección vieja queda congelada en su última versión (su service worker entregaba la copia guardada en vez de seguir la redirección, y su `sw.js` ya no se puede actualizar) y no lee la lista de versiones de prueba ("Sin conexión"). Arreglado en `app/sw.js` para la próxima mudanza, pero la instalación vieja no lo recibe: Italo tiene que tocar "Sincronizar ahora" en la vieja, desinstalarla e instalar de nuevo desde `woodgym.fit` y entrar con su cuenta. (Antes, 2026-11-29: lo mismo de `italocarreran.github.io` a `wood-gym-team.github.io`.)
- [ ] **Borrar las ramas `claude/project-thread-*`** (2026-11-29): las 5 ya están enteras en `main`. Desde ahora GitHub borra la rama sola al fusionar.
- [x] **Publicar la app** (2026-11-26): Italo fusiona el PR, activa Pages (Source: GitHub Actions) y agrega las variables `SUPABASE_URL` / `SUPABASE_CLAVE`. Pasos en `docs/instalar-en-el-celular.md`. Hecho (ver entrada del 2026-11-26).
- [ ] **App v1, faltantes conocidos** (2026-11-26): validación del salto de peso ("jump") en la progresión, "Agregar ejercicio a hoy" queda guardado en la rutina. (El aviso de versión nueva quedó hecho el 2026-12-11.)

- [x] **Día 4 de rescate** (2026-11-26): Italo lo pidió el 2026-12-05 como rutina automática **Comodín** en Entrenamiento (PR del hilo "Recuperar series pendientes automáticamente").
- [ ] **Feedback de Italo sobre el prototipo y el mapa de calor** (2026-11-25).
- [ ] **Estilo de íconos** (2026-11-25): pipeline propio, ChatGPT o compra. Si es Gymvisual, falta que confirmen **por escrito** que se pueden editar y usar con IA.
- [x] **Puntaje de cumplimiento** (2026-11-26): Italo decidió el 2026-12-03 que sea solo el porcentaje de series semanales (sin días ni esfuerzo).
- [ ] **Rotación de rutinas en la PWA real** (2026-11-25): que avance al terminar una rutina. Reordenar ya se puede (mantener apretada, 2026-11-30).
- [x] **Evitar la pausa de Supabase gratis** (2026-11-26): `.github/workflows/despertar-supabase.yml` consulta la base cada 3 días (2026-12-05, PR 77). Funciona solo cuando el PR esté en `main` y usa las variables `SUPABASE_URL`/`SUPABASE_CLAVE` que ya existen.
- [x] **Hacer `main` la rama por defecto en GitHub** (Settings → General → Default branch). Verificado el 2026-11-29: ya es `main`.
- [ ] **Decidir si el repo vuelve a privado.** Hoy es público. Los textos de openGym (AGPL) ya se reemplazaron por texto propio (2026-12-09), así que eso no lo impide. Opciones y costos en `docs/seguridad.md` y el doc "Woodgym: seguridad del repo y la app" (2026-12-09).
- [ ] **Seguridad, pasos de Italo** (2026-12-09): mover `SUPABASE_ACCESS_TOKEN` al environment `supabase` (solo `main`) y borrarlo de los secretos del repo; prender secret scanning, push protection y Dependabot; revisar miembros de la org y exigir 2FA; 2FA en GitHub, Supabase, Namecheap y Google; ocultar su correo en los commits; decidir licencia.
- [ ] **Fase 0 del lanzamiento** (2026-12-05): `esquema.sql` corrido y dominio conectado (2026-12-07). Falta seguir `supabase/LEEME.md` › Correo propio con Resend y › Publicar la app de Google, y revisar el Security Advisor de Supabase (Advisors → Security). Responsable y correo de contacto ya están en `app/privacidad.html`.
- [x] **Conectar `woodgym.fit`** (2026-12-06): conectado con HTTPS, Supabase al día (2026-12-07). Pasos en `docs/dominio.md`.
- [x] **Activar el conector de IA** (2026-12-07): hecho el mismo día (claves ECC, OAuth Server con `/autorizar.html`, secreto `SUPABASE_ACCESS_TOKEN`, Pro manual para las cuentas de prueba, conectado en Claude).
- [ ] **Conector en los directorios de Claude y ChatGPT** (2026-12-07): para el botón de un toque y para que ChatGPT funcione sin modo desarrollador. Después del lanzamiento.
- [ ] **Lanzamiento** (2026-12-05): precio y plan Pro ya decididos (2026-12-07). Falta decidir persona o empresa (contador) y si va a iPhone. Antes de abrir a desconocidos: confirmar correo con SMTP propio, publicar la app de Google, Supabase Pro (respaldos), política de privacidad y botón para borrar la cuenta. Detalle en el doc "Woodgym: plan para publicar y ganar plata".


## 2026-12-17 · Codex · Arrastre liviano y apertura aislada del editor

- Prueba nueva (sin fusionar). En Android el #162 todavía deja destellos al abrir y levantar y se queda en blanco unos dos segundos al mover. #161 y #162 quedan intactos para comparar.
- El lápiz monta solo la hoja del editor; el fondo es opaco desde el inicio, sin cambiar a vidrio al terminar. Dentro del editor el nuevo agarre de seis puntos mueve una etiqueta y marca el destino con una línea, sin arrastrar las fotos ni recalcular el tamaño de las tarjetas en cada cuadro. La tarjeta solo cambia de lugar al soltar; cancelar no guarda.
- Probar en el mismo Android y en Modo pruebas: abrir, arrastrar arriba y abajo (también cerca de un borde), soltar y reabrir. No dar por resuelto sin confirmar ausencia de blancos, negros y saltos.

## 2026-12-17 · Codex · Soltar un bloque sin volver a dibujar la app

- Primera prueba de fluidez sobre el editor anterior del #161. Al soltar se mueve la misma tarjeta en la hoja y se actualizan números y botones, sin reconstruir toda la app ni volver a montar sus fotos. Se mantiene el gesto anterior.
- No cambia el aspecto, las fotos, el arrastre de alternativas ni las rutinas guardadas fuera de la acción normal de reordenar. Si Android corta el gesto, se cancela sin guardar.
- Comparar con #161 en la misma rutina y en Modo pruebas. No fusionar sin prueba en el teléfono.

## 2026-12-17 · Codex · Editor anterior para comparar en Android

- Ítalo pidió recuperar en una versión de prueba el editor previo al #159 antes de intentar otra optimización.
- Se restauró solo `app/index.html` desde `7da9e37`: reordenamiento anterior, sin el arrastre nuevo de A/B/C dentro del editor. No se incluyeron las fotos chicas del #160 ni se cambiaron los datos o el catálogo.
- Falta comparar en su Android con la misma rutina en Modo pruebas. Dejar el PR sin fusionar hasta recibir su resultado.

## 2026-12-17 · Claude (hilo "Hacer fluido el editor de rutinas") · Editar rutina sin parpadeo y A/B/C arrastrables

- Italo: al tocar el lápiz de una rutina había un parpadeo leve, y al mover un slot sobre otro "se sale, aparece de nuevo y de repente se arregla". Pidió que sea fluido y poder mover A/B/C dentro de un slot manteniendo apretado.
- Causa: `render()` rehacía toda la pantalla con `innerHTML` en cada toque (fotos que se vuelven a cargar, vidrio que se rehace) y una sincronización a mitad de un arrastre soltaba la tarjeta. Además, al terminar de subir, la ventana pasaba de golpe de fondo lleno a vidrio.
- Hecho: `render()` ahora compara el HTML nuevo con el que está en pantalla y cambia solo lo distinto (`pintarRaiz`, `morfar`); los nodos con `id`, `data-id` o `data-k` se emparejan por clave. No se redibuja mientras se arrastra (`arrastrando()`). La ventana pasa a vidrio suave (clase `asentando`). En Editar rutina, slots (`es`) y opciones A/B/C (`ao`) se arrastran con los demás corriéndose para hacer lugar y se asientan deslizándose al soltar.
- Probado con Playwright (390 × 844): 25 redibujos seguidos dan el mismo DOM que con `innerHTML`, sin errores; fondo y fotos no se rehacen al abrir Editar ni al mover; arrastres de sesión, lista de rutinas y calendario siguen igual que en `main`.
- Pendiente: que Italo lo pruebe en su Android con la versión de prueba del PR. Commit: el de este PR.

## 2026-12-16 · Claude (hilo "Separar mis datos reales de los de prueba") · Modo pruebas para administradores

- Italo empieza a usar la app en serio esta semana y no quiere que sus pruebas de administrador (crear, mover, borrar rutinas, sesiones de ejemplo) le pisen las rutinas reales.
- Hecho: Cuenta → Ajustes de administrador → **Modo pruebas** (`usarPruebas`, `pruebasAdmin`, `CUENTA_ACC.pruebas*` en `app/index.html`). Usa `crearDatosDemo({ claveLocal })` (`app/datos-demo.js` acepta otra clave de guardado) como copia aparte en el navegador para rutinas, sesiones, series y ajustes; el resto de `DB` sigue real. Aviso fijo «Modo pruebas · Salir» sobre las pestañas. La sesión en curso de pruebas va en `gym-sesion-pruebas-<cuenta>`. Con pruebas activo no se suman las sesiones de ejemplo (la copia ya trae las suyas).
- Probado con Playwright y un Supabase falso: una rutina real no aparece en pruebas, copiarla y borrarla en pruebas no la toca, y al salir vuelve intacta.
- Pendiente: que Italo lo pruebe en la versión de prueba del PR; después ordenar su cuenta real (borrar lo de prueba que ya esté ahí). Commit: el de este PR.

---

## 2026-12-16 · Claude (hilo "Hacer del Comodín un día de rutina") · Día comodín como día de rutina

- Italo pidió que el día comodín sea un día de rutina más: elegir cualquier día como comodín, ponerle su rutina (ej. abdominales) y que ese día se le sumen las series que quedaron atrás en la semana.
- Hecho en `app/index.html`: si el día de Series pendientes tiene rutinas propias, la tarjeta aparte se oculta ese día; cada rutina del día muestra "+ N series pendientes" y la lista de lo que se suma; al entrenarla ese día se agregan las series de más (lo de siempre) y al final los ejercicios pendientes que no tiene (`pendCom`, solo por hoy, en ámbar). Se decide al tocar ▶/Iniciar (`S.comDia`).
- Pendiente: que Italo lo pruebe en la versión de prueba del PR. Commit: el de este PR.


## 2026-12-16 · Claude (hilo "Hacer del Comodín un día de rutina") · El día comodín no cuenta al planificar

- Italo: las metas se tienen que cumplir con los días normales y el día comodín es un extra, pero solo para quien lo elija. En Metas, casilla «Cumplir sin el día comodín» (`ajustes.datos.comodinAparte`, apagada por defecto). Si está marcada, `revisar_volumen` (conector) no cuenta las rutinas del día comodín (`ajustes.datos.semanaComodin`, domingo si no hay) y lo dice en `nota` y `dia_comodin`. Lo entrenado ese día sigue sumando al cumplimiento real. La app no tenía otro cálculo de plan semanal.
- Pendiente: que Italo apruebe el PR; la función se publica al fusionar en main.

---

## 2026-12-16 · Claude (hilo "Que la IA ajuste rutinas a tus metas") · La IA revisa la rutina contra las metas

- Italo: cuando le pida una rutina a la IA, que pregunte si ajusta la rutina o las metas cuando no se llega al objetivo. (La otra parte del mensaje, el día Comodín como día de rutina, la hace otro hilo.)
- Conector (`supabase/functions/mcp/index.ts`): herramienta nueva `revisar_volumen` (solo lectura). Suma las series de la opción A de cada slot, ponderadas (principal 1, secundario 0,5), por las veces que cada rutina va en `ajustes.datos.semana` (si no hay ninguna rutina en días, una vez cada una) y compara con `metasDe()`. Acepta un `borrador` (rutina nueva, o `reemplaza` = la que se edita) para ver la semana antes de guardar. Devuelve `bajo_la_meta`, `sobre_la_meta` y `por_musculo`.
- Instrucciones del servidor y descripciones de `crear_rutina` / `editar_rutina`: revisar con `revisar_volumen` antes de guardar y, si no calza, preguntar: ajustar la rutina (con cambios concretos), ajustar las metas (`cambiar_metas`) o dejarlo así. Nunca cambiar metas sin que la persona lo pida.
- `deno check` OK; `volumenPlan` probado aparte con el catálogo.
- Pendiente: al fusionar se publica solo; puede que Claude tenga que reconectar el conector para leer las instrucciones y la herramienta nueva.

## 2026-12-16 · Claude (hilo "Definir volumen semanal de series") · Editar las metas de series por semana

- Italo: "Necesito poder editar y definir el volumen de series semanales". Las metas existían (`META`, en `ajustes.datos.metas`) pero nada permitía cambiarlas: era un faltante anotado desde el 2026-11-26.
- App: botón «Metas» en el encabezado de Volumen de la semana (Inicio) → ventana «Series por semana» con − / + por músculo, agrupados (Pierna, Espalda, Pecho, Hombros, Bíceps, Tríceps, Abdomen). Bajo 1 = sin meta. «Volver a las de partida». Se guarda al cerrar. `metasDe()` limpia lo guardado (null o 0 = sin meta) y `metasPropias()` guarda solo lo distinto de `META_BASE`.
- Arreglos de paso: el muñeco de la semana ya no se cae si se le quita la meta a pecho u hombro lateral (`lv.front`); `armar-rutina.js` deja que la meta de abdomen de la persona gane sobre su 4-6 fijo.
- Conector de IA: `ver_metas` y `cambiar_metas` (por id o nombre del músculo; 0 = sin meta; `volver_a_las_de_partida`). `ver_progreso` usa la misma limpieza. `deno check` OK.
- Probado con Chromium (Pixel 7, sin cuenta): subir pecho, quitar bíceps y poner trapecio cambia el volumen de Inicio y sobrevive a recargar; volver a las de partida deja `META_BASE`. Sin errores en consola.
- Revisión de Codex: una sincronización con la ventana abierta pisaba lo editado (ahora `cargarAjustes` no toca `META` mientras está abierta); sin ninguna meta el cumplimiento daba NaN (ahora 0%); Series pendientes se rearma al cerrar con metas nuevas (`armarComodin()`).
- Pendiente: que Italo lo pruebe en Versiones de prueba. Al fusionar, el workflow publica el conector; puede que Claude tenga que reconectarlo para ver las herramientas nuevas.

## 2026-12-16 · Claude (hilo "Permitir editar rutinas desde el conector") · Editar rutinas desde la IA

- Italo: "El conector no deja editar rutinas, necesito que sí se pueda". El conector solo tenía `crear_rutina`.
- Nueva herramienta `editar_rutina` en `supabase/functions/mcp/index.ts`: busca la rutina por nombre y cambia su nombre y/o su lista de ejercicios (la lista nueva reemplaza entera a la anterior). Cada ejercicio que sigue en la rutina hereda el slot de antes (mismo id), para que lo anotado siga unido a él. Guarda con `actualizado_en` = ahora, así gana sobre la copia del celular al sincronizar. No borra rutinas.
- Revisión de Codex: dos rutinas pueden llamarse igual. `ver_rutinas` ahora muestra el id de cada rutina y `editar_rutina` acepta el id o el nombre; si el nombre apunta a más de una, no guarda y pide el id.
- `crear_rutina` y `editar_rutina` comparten el formato de ejercicios y el armado del slot. Revisado con `deno check`.
- Pendiente: al fusionar, el workflow "Publicar conector de IA" lo publica solo. Puede que Claude tenga que reconectar el conector (o abrir un chat nuevo) para ver la herramienta nueva.
## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Cancelar sin preguntar si la rutina nueva está vacía

- Italo: si la rutina que está creando no tiene nada, Cancelar no debe pedir confirmación. `rutCancelar` pregunta solo si ya tiene ejercicios; sin ejercicios la saca al tiro.
- Probado con Chromium (Pixel 7): vacía se cancela directo; con un ejercicio pregunta y después la saca. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · La rutina nueva existe recién al aceptarla

- Italo: al cancelar, la tarjeta de la rutina nueva se veía un segundo detrás. Ahora, mientras se crea (`S.edNueva`), su tarjeta no aparece en la lista ni cuenta en "Todas" ni en el día, y `guardarTodo` no la sube a la nube. Recién al tocar Listo con al menos un ejercicio se guarda, aparece y, si se creó mirando un día, queda en ese día (`S.edNuevaDia`). Se saca `rutRecien` (el retraso de 400 ms). `quitarRutina` solo la borra de la nube si ya estaba guardada.
- Revisión de Codex: si la primera sincronización llega con el editor abierto, `cargarRutinas` rehacía `RUT` desde la nube y se perdía la rutina en creación. Ahora la conserva y deja `S.edRut` apuntando a ella.
- Probado con Chromium (Pixel 7): mientras se crea no se ve ni se guarda; cancelar no deja rastro; aceptar la guarda y la pone en el día. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Rutina nueva sin ejercicios no se guarda

- Italo: si toca "Crear rutina" y cierra sin agregar nada, la rutina no debe quedar. Ahora `edClose`, con una rutina recién creada (`S.edNueva`) que no tiene ejercicios, la saca con `quitarRutina(k)` (también de la nube). Vale para Listo, la ✕ y el gesto atrás. `rutDel` usa la misma función.
- Probado con Chromium (Pixel 7): Listo, ✕ y atrás sin ejercicios no dejan rutina; con un ejercicio sí queda; desde ¿Qué entrenas hoy? igual; editar una existente no cambia. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Ampliar base a 300 ejercicios") · Catálogo de 61 a 301 ejercicios

- Italo pidió llevar `data/ejercicios.json` a unos 300. Se sumaron 240 de free-exercise-db (sus fotos, dominio público), cada uno con `pasos`, `tecnica` y `alias` escritos desde cero en español, sin mirar ni parafrasear los textos de esa base ni de otras. Se dejaron fuera los olímpicos, strongman, estiramientos y casi todo lo de pesa rusa o balón medicinal.
- Prioridad: trapecio (9: encogimientos con barra, mancuernas, polea, máquina, Smith…), antebrazo (13: curl y extensión de muñeca, curl invertido, rodillo, pinza, paseo del granjero), lumbar (7: superman, extensiones, buenos días, peso muerto desde soportes) y aductores (5: máquina, polea, banda, sentadilla sumo, zancada lateral; free-exercise-db casi no tiene más con foto). Después se repartió entre Empuje, Tirón, Core y Tren inferior con varios equipos por patrón (ej.: remo al mentón con barra, mancuernas, polea y Smith).
- Patrones nuevos (con su nombre en `scripts/armar_catalogo.py`): `encogimiento`, `retraccion_escapular`, `remo_al_menton`, `flexion_hombro`, `rotacion_externa`, `extension_codo_arriba` (tríceps sobre la cabeza, aparte del jalón en polea), `flexion_muneca`, `extension_muneca`, `agarre`, `acarreo`, `extension_lumbar`, `aduccion_cadera`, `abduccion_cadera`, `sentadilla_sumo`, `extension_cadera`.
- Para no cambiar los planes a la medida que Italo ya vio, los 61 de partida llevan `basico: true` (en el catálogo `b: 1`): `armar-rutina.js` los ordena primero y Series pendientes castiga un poco (×0,85) los que no son básicos ni conocidos. Comparé las 360 combinaciones del armador antes y después: los ejercicios A y B son los mismos; solo se suma una C donde había dos (crunch en máquina, curl femoral de pie, press inclinado en máquina o con barra, tríceps en máquina).
- Carga: las fotos de las listas ya iban con `loading="lazy"` (con 301 ejercicios, abrir «Ver todos» pide 26 fotos). Se agregó `content-visibility: auto` a las filas de la ventana de ejercicios y de Ordena tus opciones, y `recargarRegistro` ya no hace una consulta por cada ejercicio del catálogo: lee la historia una vez y pregunta la vez anterior solo por los que tienen series. `app/catalogo.js` pesa 287 KB (42 KB comprimido).
- Probado con Chromium: «Ver todos» muestra los 301 y el buscador encuentra los nuevos. `probar_armar_rutina.cjs` y `verificar.sh`: TODO OK.
- Revisión de Codex: las dominadas nuevas (supinas, neutras, asistidas, con lastre) no aceptaban peso negativo ni guardaban el peso corporal. `esDominada` ahora reconoce las cinco.
- Pendiente: que Italo lo pruebe en Versiones de prueba antes de fusionar. El artefacto "Woodgym" no se republicó.

## 2026-12-14 · Claude (hilo "Ordenar ejercicios al agregar a un slot") · Filtro por zonas al elegir un ejercicio

- Italo pidió que al agregar un ejercicio a un slot (Editar rutina: «+ Agregar slot», «Cambiar», opción B/C; también «Agregar ejercicio a hoy») la lista use la misma estructura del filtro de ejercicios de Entrenamiento.
- La ventana «Elige un ejercicio» lleva arriba la misma fila de zonas (Empuje, Tirón, Core, Tren inferior, Ver todos) y, al tocar una zona, las fichas de sus músculos. Con una zona elegida la lista es completa y alfabética, con «También lo trabajan» al elegir un músculo (Oblicuos por `enfoque`, igual que en Entrenamiento). Sin zona queda como antes (Sugeridos arriba al agregar una opción). La fila, las fichas y la búsqueda quedan fijas arriba al bajar.
- Se reutiliza lo de Entrenamiento: `excFila()` recibe el prefijo de las acciones, y salen `exzChips()` y `exzOrden()` que usan las dos ventanas. El filtro vuelve a cero cada vez que se cierra la ventana.
- La ventana ya abría a media pantalla como mínimo y con la misma subida suave que Editar (`hojasQueEntran`), así que no hubo que tocar eso.
- Probado con Chromium en 390 × 844 (artefacto): zonas, músculos, búsqueda dentro de la zona y Cambiar → elegir, sin errores. `verificar.sh`: TODO OK.
- Pendiente: que Italo lo pruebe (Versiones de prueba → este PR o el artefacto) y diga si fusionar.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Listo abajo y Cancelar al crear

- Italo: el Listo de arriba quedaba mal y al terminar uno tiende a apretar "Eliminar rutina". Ahora Listo va abajo, bajo "+ Agregar slot", y Eliminar queda más separado. Arriba solo el título y la ✕.
- Mientras se crea una rutina (`S.edNueva`, desde "+ Crear rutina" en Entrenamiento o en ¿Qué entrenas hoy?), el título dice "Nueva rutina" y en vez de "Eliminar rutina" sale "Cancelar" (`rutCancelar`). Italo pidió que pregunte antes: primero muestra "¿Seguro que quieres cancelar?" con "Seguir creando" y "Sí, cancelar" (`S.rutCancConf`). Al tocar Listo o cerrar deja de ser nueva.
- Probado con Chromium (Pixel 7): crear y cancelar, crear y Listo, editar una existente. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Ventanas y sesión que entran suave

- Italo probó el PR 146: Editar se abría de golpe al crear una rutina. Causa: al crear, la app guarda y se redibuja al instante, y la ventana nueva (misma clase) no se animaba. Ahora `render()` anota en qué punto iba la subida de cada ventana y `hojasQueEntran` la sigue desde ahí en la ventana redibujada (solo animaciones de entrada, no las CSS de salida).
- También pidió revisar otras ventanas: "Entrenar sin rutina" (y entrar a cualquier sesión) mostraba la lista un instante y cambiaba de golpe. Ahora esa pasada por la lista va invisible (`main.app.pasando`) y la sesión aparece con `entrarVista` (aparece y sube 28 px en 320 ms; con movimiento reducido solo aparece).
- Revisadas con Chromium (Pixel 7) las ventanas ¿Qué entrenas hoy?, Crear rutina, Editar, Rutinas guiadas, Datos personales y Músculos: todas suben completas. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Crear rutina: primero la ventana, después la tarjeta

- Italo: al tocar "Crear rutina" la tarjeta nueva aparecía en la lista un instante antes de que subiera Editar, y se veía raro. Ahora `rutRecien(id)` marca la rutina nueva (`S.rutRecien`): su tarjeta va oculta (`.rut-item.recien`) mientras sube la ventana y aparece a los 400 ms, ya tapada. Si la lista estaba vacía, "Sin rutinas" o "Libre" siguen ahí hasta ese momento. Vale para "+ Crear rutina" de Entrenamiento y de ¿Qué entrenas hoy?
- Probado con Chromium (Pixel 7) con cero y una rutina, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Cero rutinas, sin "Rutina 1" de relleno

- Italo no quiere que al borrar la última rutina aparezca una "Rutina 1" vacía: si borra todas, quedan cero. Se sacó el relleno en `rutDel` y en `cargarRutinas` (también una cuenta nueva parte sin rutinas). `rutBorrable` ya no tiene excepciones. En Entrenamiento, con la lista vacía sale "Sin rutinas".
- Probado con Chromium (Pixel 7) sin rutinas: Inicio, Entrenamiento, Progreso, Cuenta, ¿Qué entrenas hoy?, Entrenar sin rutina, Crear rutina, Rutinas guiadas y recargar, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Eliminar la última rutina y sin parpadeo al abrir Editar

- Italo aclaró que el problema era con rutinas enteras: en la última no salía "Eliminar rutina". Era a propósito (siempre debía quedar otra rutina con ejercicios). Ahora `rutBorrable` deja eliminar cualquier rutina propia; si no queda ninguna, `rutDel` deja una "Rutina 1" vacía. `rutCanDel` sigue igual para la limpieza automática de rutinas vacías.
- Parpadeo al abrir Editar (Android): la ventana subía con el vidrio (desenfoque y fondo translúcido) en movimiento y las fotos esperaban sobre blanco. Ahora la hoja lleva la clase `entrando` mientras sube (sin desenfoque, fondo lleno) y las fotos esperan sobre `--surface-2`.
- Revisión de Codex en el PR 144: `S.restSlot` y `S.restPref` también se corren al sacar un slot de la sesión.
- Probado con Chromium (Pixel 7): eliminar las 4 rutinas una por una, la última deja "Rutina 1" vacía; video del abrir sin transparencia. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Eliminar slots con un entrenamiento en curso

- Italo mandó una captura de Editar rutina: al apretar Eliminar en el menú ⋯ de un slot "se pega". Causa: con un entrenamiento en curso de esa rutina, `edDel` no borraba y ponía el aviso (`S.edMsg`) arriba de la ventana, fuera de la vista, con el menú abierto igual. Lo mismo pasaba con Eliminar rutina.
- Ahora un slot sin series de hoy se puede eliminar en pleno entrenamiento: `sacarSlotDeSesion(j)` corre un lugar todo lo que la sesión guarda por número de slot (series, opción elegida, series extra, unidades, biseries, orden, guías…). Las series de la nube van por `slot_id`, así que no cambian. Si el slot ya tiene series de hoy, el menú ⋯ muestra el aviso en vez del botón (`S.edNo`). Eliminar rutina en curso muestra el aviso junto al botón (`S.rutDelNo`).
- No pude reproducir aparte "en la última no sale la opción": en Chromium el menú del último slot abre bien. Probablemente era el mismo bloqueo; queda que Italo lo confirme en la versión de prueba.
- Pendiente menor: mover slots con un entrenamiento en curso sigue bloqueado y su aviso todavía sale arriba de la ventana.
- Probado con Chromium a 360 × 760 con una sesión de ejemplo: borrar el 2º y el último slot sin series, aviso en el que tiene series, y la sesión sigue bien. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-13 · Claude (hilo "Agrupar filtro de músculos por zonas") · Días de la semana con el nombre completo

- Italo lo pidió en un comentario del artefacto de prueba: las hojas de la semana en Entrenamiento dicen LUNES, MARTES, MIÉRCOLES… en vez de LUN, MAR, MIÉ. Letra un poco más junta y que se achica en pantallas angostas para que MIÉRCOLES quepa.
- En el mismo PR, también por comentarios de Italo: en «¿Qué entrenas hoy?» las rutinas van agrupadas bajo cada día de la semana desde hoy («Hoy · Domingo», «Lunes»…; varias por día, y una rutina de varios días sale en cada uno), y las sin día al final en «Sin día». Primero lo hice como una lista con los días al lado, pero Italo lo quería con el día como título.
- También por un comentario de Italo: en la fila de zonas, Core va al medio (Tren superior, Core, Tren inferior, Ver todos) y su muñeco usa el mismo recorte que Tren superior, sin zoom, con el abdomen pintado.
- También por un comentario de Italo: el tren superior se separa en dos zonas arriba, **Empuje** (Pecho, Hombros, Tríceps; muñeco de frente) y **Tirón** (Espalda, Trapecio, Hombro posterior, Bíceps, Antebrazo; muñeco de espalda). La fila queda Empuje, Tirón, Core, Tren inferior, Ver todos, con los nombres un poco más chicos para que quepan a 360 px.
- El muñeco de Tren inferior se recorta más angosto para que no se vean las puntas de las manos (comentario de Italo).
- Muñeco con más volumen (comentario de Italo: los tonos entre 0% y 100% «pierden volumen»): en `app/muneco.js`, al preparar la imagen se calcula la distancia de cada píxel al borde de su músculo (hasta 16 px) y al pintar el tono se multiplica por 0,84 a 1,10 según esa distancia; la veta parte en 0,8 en vez de 0,55. La madera sin carga no cambia.
- Gráficos con un poco de volumen (comentario de Italo): las barras (Cumplimiento, Progreso, volumen) llevan un brillo arriba e izquierda, sombra al otro lado y una sombra corta abajo, y las curvas y barritas en SVG una sombra suave, así se despegan apenas del fondo. En los temas claros la sombra es más suave.
- En el detalle de Cumplimiento se saca la rayita bajo la semana elegida, que asomaba bajo el 0% (comentario de Italo). La semana elegida se sigue viendo por su color más fuerte.
- Después Italo pidió otra cosa para los gráficos: igual que las miniaturas. Se saca el brillo y la sombra interna (nada de 3D); barras con esquinas redondeadas y una sombra suave alrededor de todo el borde, así flotan apenas. Sin la línea de abajo del eje X en Cumplimiento (Inicio y detalle), en los gráficos de Progreso y en el de fuerza por ejercicio. Las curvas llevan la misma sombra suave.
- Probado con Chromium a 360, 390 y 412 px de ancho: ningún nombre se corta, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-12 · Claude (hilo "Agrupar filtro de músculos por zonas") · El brazo de Entrenar palpita al abrir Inicio

- Italo lo pidió en un comentario del artefacto de prueba: sin entrenamiento en curso, al llegar a Inicio el círculo del brazo del botón Entrenar palpita dos veces con un brillo suave (`llamarEntrenar`, Web Animations, ~1,4 s), y no se repite en cada redibujo, solo al llegar a Inicio. Con movimiento reducido no se anima.
- Probado con Chromium a 390 × 844: anima al abrir y al volver a Inicio, se detiene sola, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-12 · Claude (hilo "Agrupar filtro de músculos por zonas") · Play en el botón Seguir

- Italo lo pidió en un comentario del artefacto de prueba: con un entrenamiento en curso, el círculo verde del botón «Seguir» de Inicio muestra el símbolo de play en vez del brazo flexionado (sigue con los aros). Sin entrenamiento en curso sigue el brazo.
- Probado con Chromium a 390 × 844, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-12 · Claude (hilo "Agrupar filtro de músculos por zonas") · Aros en el botón Seguir

- Italo lo pidió en un comentario del artefacto de prueba: con una sesión en curso, el botón «Seguir» del encabezado de Inicio lleva alrededor del círculo verde los mismos aros sutiles que laten del ▶ en curso de Entrenamiento (`.emp-aro`, animación `latido`; sin animación con movimiento reducido).
- Probado con Chromium a 390 × 844, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR (#140).

## 2026-12-11 · Claude (hilo "Fijar íconos de encabezados") · íconos del encabezado listos al cambiar de pestaña

- Italo veía que la pose del encabezado aparecía un rato después de cambiar de pestaña, sobre todo la primera vez. El arreglo del 2026-12-09 solo reusaba la imagen si ya estaba en pantalla; al cambiar de pestaña la pose es otra, así que se creaba un `<img>` nuevo que esperaba la red (el service worker pregunta primero a la red, hasta 3 s) y después se decodificaba.
- `app/index.html`: al abrir la app se cargan y decodifican el logo, las tres poses y las letras de la marca (`ICONOS_FIJOS`, más `<link rel="preload">` en el `<head>`). `render()` llama a `usarIconosFijos()`, que cambia cada `img[data-fija]` por el mismo nodo ya decodificado (copia clases y medidas). Reemplaza el `Map` de `fijas` anterior.
- `app/sw.js`: los archivos de `iconos/` que están en `BASE` se entregan al tiro desde la copia guardada y se actualizan por detrás (`iconoAlTiro`).
- `scripts/artefacto/armar.py`: quita los `<link rel="preload">` (en el artefacto las imágenes van dentro).
- Probado con Chromium a 390 px: en el mismo instante del toque, la imagen de Entrenamiento, Progreso, Cuenta e Inicio ya está cargada. `verificar.sh`: TODO OK.
- Pendiente: que Italo lo pruebe en su celular. Commit: el de este PR.

## 2026-12-11 · Claude (hilo "Agrupar filtro de músculos por zonas") · Filtro de ejercicios por zonas

- Idea de Italo y Franco (con capturas de otra app como referencia del patrón, sin copiar imágenes): arriba en Entrenamiento, en vez de 8 muñecos (Pecho, Espalda, Pierna, Hombros, Bíceps, Tríceps, Abdomen, Todos), van **Tren superior, Tren inferior, Core y Ver todos** (este último sin muñeco, con un ícono de cuadritos; por pedido de Italo abre una hoja con todas las zonas y sus músculos, igual que la foto, y abajo «Ver los N ejercicios»).
- Tocar una zona abre una hoja con sus músculos en tarjetas de 2 columnas (muñeco chico en un círculo, músculo en rojo) y abajo "Ver los N ejercicios". El tren superior va separado en **Empuje** (Pecho, Hombros, Tríceps) y **Jalón** (Espalda, Trapecio, Hombro posterior, Bíceps, Antebrazo). Tren inferior: Cuádriceps, Isquios y glúteos, Aductores, Pantorrillas. Core: Abdomen, Oblicuos y Lumbar. Oblicuos lo pidió Italo: como el muñeco y el conteo no los separan (cuentan como abdomen), se agregó el campo opcional `enfoque` en `data/ejercicios.json` (en el catálogo, `enf`) y 4 ejercicios nuevos de abdomen con enfoque oblicuos (Pallof press, Leñador en polea, Inclinación lateral con mancuerna, Plancha lateral), con fotos de free-exercise-db y pasos escritos desde cero. Patrones nuevos: `anti_rotacion`, `rotacion_tronco`, `flexion_lateral`.
- Tocar un músculo abre la ventana de ejercicios: arriba quedan las 4 zonas (marca la elegida) y debajo fichas con los músculos de esa zona (Todo, Pecho, Hombros…) para cambiar sin volver. Con un músculo elegido, primero van los ejercicios donde es principal y abajo "También lo trabajan" (donde es secundario), porque Lumbar, Trapecio, Aductores y Antebrazo casi no tienen ejercicios propios. Volver desde la lista regresa a la hoja de la zona.
- `EXC_GRUPOS` sigue igual: lo usa el foco de Armar rutina. Se sacó `excOrden` (ordenaba la fila por lo más entrenado; con 3 zonas fijas no hace falta).
- Probado con Chromium a 390 × 844 en el artefacto: las 3 zonas, Tríceps, Lumbar y volver, sin errores de JavaScript. `verificar.sh`: TODO OK.
- También pedido por Italo: todas las ventanas (`.sheet`) abren por lo menos a media pantalla, aunque tengan poco (regla CSS al final del estilo). En la hoja de una zona, «Ver los N ejercicios» queda abajo.
- Italo lo probó y dijo "fusiona" (2026-12-11). Me saqué de "En curso". Commit: el de este PR (#138).

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Llegada y salida en sesiones anteriores

- Italo pidió poder corregir también la llegada y la salida de sesiones ya guardadas: en Cuenta → Sesiones anteriores, cada sesión muestra Llegada y Salida (editables, se guardan como `inicio` y `fin`) y la duración.
- Sale encima de la rama del PR 129 (arreglos del cronómetro), que sigue sin fusionar.

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Arreglos de llegada y salida

- Revisión de Codex sobre el PR 128 (ya fusionado): "Cambiar" en "¿Terminar…?" abría el editor de horas debajo de la confirmación; ahora la confirmación se esconde mientras se editan y vuelve al guardar o cancelar. Una sesión que se cierra sola tras 12 h respeta la salida corregida.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Encabezados compactos en Entrenamiento, Progreso y Cuenta

- Franco encontró que los encabezados de las otras pestañas metían ruido y ocupaban mucho espacio.
- `cabeceraPestana()` ahora arma `header.top.cab-pestana`: la misma barra fija de vidrio de Inicio (57 px, se achica al bajar con `--hp`), pose de 32 px y título de 22 px, sin bajada. Ver `DECISIONES.md` › Encabezados compactos.
- Probado con Chromium en 390 × 844: Inicio, Entrenamiento, Progreso y Cuenta miden 57 px; sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Botón Entrenar en píldora de vidrio

- Franco encontró genérico el botón "▶ Entrenar" de Inicio y lo pidió redondo, más de vidrio y mínimo.
- CSS en `app/index.html` (solo `.top .btn.emp-btn`): píldora de 38 px de alto, relleno translúcido con degradado de luz, borde fino, brillo arriba y sombra suave; en vez del ▶ va un brazo flexionado (ícono `biceps-flexed` de Lucide, licencia ISC; Franco lo pidió para que se entienda que es para entrenar) en un círculo de 28 px del color del tema (verde en "Seguir"); zona de toque de 46 px; se achica al apretar. Sin `backdrop-filter` (el encabezado ya desenfoca). Valores propios para Roble claro y Fresno.
- Probado con Chromium en 390 × 844 en Roble oscuro (Entrenar y Seguir), Roble claro y Carbón; sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Publicar con reintento

- El 10 y 11 de diciembre, 7 de 40 publicaciones fallaron con "No artifacts named github-pages-N were found": el archivo sí se subía, pero GitHub todavía no lo veía cuando `deploy-pages` lo buscaba. Hubo que relanzarlas a mano (también la del PR #132).
- `.github/workflows/publicar.yml`: espera 10 s antes de publicar y, si falla, reintenta a los 30 s y a los 60 s más (`continue-on-error` en los dos primeros intentos). La URL del entorno toma la del intento que funcionó.
- El PR #132 quedó en producción el 2026-12-11 (`d985e9a`) y Franco confirmó que la app instalada en su iPhone se actualizó. Pendiente: Italo en Android.

## 2026-12-11 · Claude (Franco, desde la VM franai) · La app instalada se actualiza sola

- Franco quiere que la app instalada (PWA) se actualice junto con la web, sin reinstalarla.
- Cómo estaba: el service worker ya pedía primero a la red, pero (1) GitHub Pages manda `Cache-Control: max-age=600`, así que el navegador podía entregar su copia vieja hasta 10 minutos; y (2) en el iPhone la app instalada no se recarga al volver de segundo plano, así que seguía con el código viejo hasta cerrarla del todo.
- Arreglo: `sw.js` pide con `cache: 'no-cache'` (si no cambió, 304). En `index.html`, al volver a la pantalla y cada 30 min se llama `reg.update()`; con `controllerchange` (solo si ya había una versión antes) se recarga sola si estaba en segundo plano o no se está escribiendo, y si se está escribiendo aparece un aviso con "Actualizar". La sesión en curso (`gym-sesion-*` en localStorage) y la vista (`gym-vista`) se recuperan al recargar.
- Probado con Chromium contra un servidor local armado con `armar_sitio.py` (SIN_PR=1): versión aaaaaaa → se publicó bbbbbbb → la app se recargó sola en bbbbbbb. Con una casilla en foco: no recargó, salió el aviso, y "Actualizar" la llevó a la versión nueva. `verificar.sh`: TODO OK.
- Ojo: la primera vez después de fusionar, la app instalada todavía tiene el service worker viejo (sin este código); se actualiza al abrirla con señal y desde ahí ya se actualiza sola.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Logo de Inicio: WOODGYM en mayúsculas, más chico

- Franco mandó una imagen de marca (muñeco y WOODGYM con la G y la M cortadas) y pidió que el logo de Inicio sea así y ocupe menos.
- Las letras se recortaron de su imagen como máscaras con transparencia (`app/iconos/marca-wood.png` 454 × 96 y `marca-gym.png` 310 × 96); el CSS las pinta con `--ink` y `--marca-ambar`, así cambian con el tema. El nombre sigue en el `h1` para lectores de pantalla. El muñeco baja de 56 a 38 px y el encabezado de 75 a 57 px. Se agregaron al service worker (`sw.js`) y al artefacto (`armar.py`). La imagen original quedó en `disenos/nombre/`.
- Probado con Chromium en 390 × 844 en Roble oscuro, Roble claro y Carbón; sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Volver y cerrar en todas las pantallas

- Franco pidió que todas las secciones, subsecciones y cuadros se puedan cerrar o volver: había errores por no tener botón.
- Revisión de las 30 ventanas (`sheet-bg`) de `app/index.html`: dos no tenían ningún botón para cerrarse ("¿Qué entrenas hoy?" y la ficha de un ejercicio); el resto se cerraba con un botón al pie (Listo, Entendido, Cancelar), muchas veces abajo de todo. Además, una rutina abierta no tenía cómo volver a la lista de rutinas (solo con el gesto atrás) y Entrar o crear cuenta no tenía cómo volver a la app.
- Arreglos: `ponerCerrar()` (después de cada `render()`) agrega un ✕ fijo arriba a la derecha en toda ventana que no traiga su ‹ Volver o su ✕; hace lo mismo que tocar afuera. ‹ en el encabezado de una rutina abierta (`home`). ‹ en Entrar o crear cuenta cuando se llegó desde Cuenta (`lgVolver`). Ver `DECISIONES.md` › Siempre se puede volver.
- Probado con Chromium en 390 × 844: ¿Qué entrenas hoy?, ventana de ejercicios, ficha de un ejercicio, Opciones de diseño, Datos personales, una sesión anterior, Rutinas guiadas, detalle de músculos, Progreso › Por músculo, una rutina abierta y Entrar o crear cuenta: todas abren y se cierran o vuelven con su botón, sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Bíceps y Tríceps por separado; los PR #133 y #134 entran al #132

- Franco pidió separar Brazos en Bíceps y Tríceps en el volumen de Inicio y en los ejercicios de Entrenamiento. `GRUPOS_MUS` y `EXC_GRUPOS` tienen ahora Bíceps (`bi` y `ante`) y Tríceps (`tri`, muñeco de espalda); eso también cambia el cumplimiento por grupo de Progreso y el nombre sugerido de una rutina sin nombre. El foco de Armar rutina sigue con Brazos junto (`FOCO_GRUPOS`), porque así lo entiende `ArmarRutina`.
- La fila de muñecos pasa a 8 (se reparte sola con `grid-auto-flow: column`); los nombres van un poco más juntos y no se cortan en 360, 390 ni 412 px.
- Franco no veía el vidrio en el PR #134 porque salía de `main`. Se juntaron los tres: las ramas de #133 (Volver) y #134 (volumen) se fusionaron en la del #132, que ahora tiene todo; #133 y #134 se cierran.
- Probado con Chromium: volumen con Bíceps 4/8 y Tríceps 7/8, ventana de ejercicios filtrada por Bíceps (3 curls) y Tríceps (3 ejercicios), Volver, sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Volumen de la semana en Inicio

- Franco pidió ver en Inicio cuánto volumen lleva en la semana y cuánto le falta por grupo muscular, para repartir lo que queda de semana.
- `volumenSemana()` en `app/index.html`, dentro de Músculos de la semana (no cambia el orden de Inicio): usa `musSemana()` de la semana actual y agrupa con `GRUPOS_MUS`. Ver `DECISIONES.md` › Orden de Inicio.
- Probado con Chromium en 390 × 844 y 412 × 915 con los datos de ejemplo (Faltan 50,5 series, 3 días, unas 17 por día); tocar una fila abre el detalle por músculo. Sin errores de JavaScript. `verificar.sh`: TODO OK.
- Pendiente: Abdomen no sale porque no tiene meta en `META_BASE`. Commit: el de este PR.
## 2026-12-11 · Claude (Franco, desde la VM franai) · Botón Volver en la ventana de ejercicios

- Franco no podía salir de la ventana de ejercicios (la que se abre al tocar un grupo muscular en Entrenamiento) en el iPhone: ocupa toda la pantalla y solo se cerraba con el gesto atrás, que no siempre existe (app instalada en iPhone).
- Arreglo en `app/index.html`: arriba de la ventana va una fila con "‹ Volver" (44 px de alto, cierra con `exTodosCerrar`) y el título "Ejercicios". La animación de los muñecos al abrir sigue igual.
- Probado con Chromium en 390 × 844: abre desde Pecho, Volver la cierra, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.
## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 5: los 5 temas y el contraste

- Revisados Roble oscuro, Roble claro, Fresno claro, Verde bosque y Carbón en Inicio, Progreso, Cuenta, Entrenamiento y la sesión, con capturas a 390 × 844 y la regla de contraste de axe-core, más un cálculo propio sobre los paneles de vidrio (axe se salta los fondos translúcidos).
- Hallazgos: en los temas claros el ámbar (`--warn` #D2690C) quedaba en 2,9:1 y el verde (`--ok` #1D8048) en 4,0:1 sobre los paneles; "Unir en biserie" y "Agregar ejercicio" iban al 70 % de opacidad (3,2:1 en Fresno).
- Arreglo: en Roble claro y Fresno, `--warn` #9A4E08 (4,9:1) y `--ok` #17693B (5,4:1); los botones entre ejercicios a opacidad completa. Después: 0 fallas de contraste en los 5 temas y sin errores de JavaScript. `verificar.sh`: TODO OK.
- Con esto terminan las 5 fases del vidrio (PR #132). Me saqué de "En curso". Pendiente: probarlo en Safari del iPhone y en Android antes de fusionar. Commit: el de este PR.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 4: letra legible y zonas de toque

- Letra: el texto que se lee o se toca va a 12 px como mínimo (Agregar serie, Drop set, Unir en biserie, descanso, pestañas, etc.); etiquetas y fichas chicas a 11 px; rótulos de gráficos y del calendario a 10 px (antes 8,5 a 11,5).
- Toque: Agregar serie y Drop set de 40 px de alto; Unir en biserie de 36; ajustes de descanso de 34; borrar serie de 40; cerrar "Por recuperar" de 44; kg/lb más alto. Pausa y detener del cronómetro: 24 px a la vista y 36 px al dedo (están pegados, no da para 44). La ⓘ, el ícono de prioridad y el ⓘ de las fotos tienen un área invisible alrededor que no cambia el dibujo.
- Probado con Chromium en 390 × 844 y 412 × 915: Inicio, Progreso (con el detalle de fuerza), Cuenta, Entrenamiento y la sesión, sin errores de JavaScript. Medido: pausa y detener de 36 × 36, Agregar serie de 40 de alto. `verificar.sh`: TODO OK.
- Pendiente: fase 5 (temas y contraste). Commit: el de este PR (#132).

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 3: Entrenamiento y la sesión

- Entrenamiento: la fila de grupos musculares, la lista de rutinas del día y "Por recuperar" son paneles de vidrio; las 8 hojas de la semana son de vidrio con esquinas de 12 px (conservan el aro de calendario y el borde punteado de los días vacíos) y el día elegido lleva un degradado del color del tema. Los botones redondos de editar y empezar son de vidrio y se achican al apretarlos. Las hojas de la semana no se achican, porque sobre ellas se arrastran rutinas.
- Sesión: cada ejercicio es un panel de vidrio (`main.app > .card`); el ejercicio en curso lleva el borde teñido y las biseries el borde del color del tema. Las opciones A/B/C, la tabla de series, las casillas (mínimo 40 px de alto), el check y el selector kg/lb tienen esquinas redondas y relleno translúcido. Las opciones y el check se achican al apretarlos; el arrastre de opciones sigue igual (la clase `dragging` quita la transición).
- Sin `backdrop-filter` en nada de esto: la sesión tiene hasta ~30 filas y fotos.
- Probado con Chromium en 390 × 844 y 412 × 915 (Roble oscuro) y Roble claro: Entrenamiento y la sesión de Pierna, sin errores de JavaScript. `verificar.sh`: TODO OK.
- Pendiente: fases 4 y 5. Commit: el de este PR (#132).

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 2: paneles en Inicio, Progreso y Cuenta

- Cada sección de Inicio y Progreso (`.inicio-seccion`) y cada bloque de Cuenta (`.cuenta > .card`) es un panel de vidrio: relleno translúcido con un degradado de luz, borde de luz, brillo arriba, sombra suave y esquinas de 16 px. Sin `backdrop-filter`, como se decidió (no cuesta al deslizar). Valores propios para Roble claro y Fresno, y para Verde bosque y Carbón.
- Los resúmenes que se tocan (Cumplimiento, filas de Progreso y de Cuenta) se achican un poco al apretarlos.
- Probado con Chromium en 390 × 844, Roble oscuro y Roble claro: Inicio, Progreso y Cuenta, sin errores de JavaScript. `verificar.sh`: TODO OK.
- Pendiente: fases 3 a 5. Commit: el de este PR (#132).

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 1: barras, ventanas y botones

- Franco pidió llevar la app a glassmorphism. Antes se hizo una auditoría con las skills de Emil Kowalski y UI/UX Pro Max sobre capturas de la versión de revisión a 390 px. Hallazgos: la app es plana (todo sobre la veta con líneas finas), el vidrio de los botones era de 6 px y no se notaba, no había respuesta al apretar, las ventanas no tenían entrada y salían con ease-in, 3 familias de letra más Georgia en un título, 70 reglas con letra bajo 12 px, 12 radios distintos, zonas táctiles de 16 a 32 px y el violeta de "Pendiente" como único color frío.
- Franco decidió (ver `DECISIONES.md` › Vidrio): esquinas redondas (cambia las rectas de Italo del 2026-12-05), título en sans y pendientes en ámbar. Pidió cuidar las medidas de Android (Italo) y de iPhone (Franco).
- Fase 1, en `app/index.html`: variables de vidrio y de radios (con valores propios para Roble claro y Fresno); la barra de arriba de la sesión, la de pestañas y las ventanas son de vidrio con desenfoque real; ventanas con esquinas de 22 px; las ventanas nuevas suben desde abajo (`hojasQueEntran` en `render()`, solo las que no estaban antes, para que no se repita en cada toque) y se cierran con una curva rápida; botones y pestañas se achican al apretar (sin movimiento si el sistema pide reducirlo); plan B sin `backdrop-filter`; series pendientes en ámbar; título de músculos en la letra de los títulos. Después, a pedido de Franco: la barra de pestañas flota redonda en vidrio neutro (antes café rojizo, y el vidrio subía el rojo de las fotos que pasan por detrás).
- Probado con Chromium en 390 × 844 y 412 × 915 (Roble oscuro y Roble claro): la sesión, Opciones de diseño y Cumplimiento. La entrada de la ventana corre una vez y no se repite al tocar dentro. `verificar.sh`: TODO OK. Safari del iPhone no se pudo probar en la VM: revisarlo en la versión de prueba del PR.
- Pendiente: fases 2 a 5 (en "Pendientes abiertos"). Commit: el de este PR.

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Corregir llegada y salida del cronómetro

- Comentario de Italo en el artefacto ("modificar el tiempo cuando se me olvida pararlo, el tiempo de llegada y salida"): tocar el cronómetro de la sesión abre "Llegada y salida" con dos horas. La llegada mueve el inicio (y el `inicio` de la sesión guardada); la salida detiene el cronómetro en esa hora y al terminar se guarda como `fin`. La hoja de "¿Terminar…?" muestra llegada y salida con "Cambiar".
- Además (Italo aprobó; la ubicación no sirve porque una app web no puede seguirla en segundo plano): si pasan 30 min sin registrar series con el cronómetro corriendo, la app pregunta "¿Saliste a las HH:MM?" (última serie + 5 min), con "Sí, terminar a esa hora", "Otra hora" y "Sigo entrenando". Una sesión que se cierra sola tras 12 h se guarda con fin = última serie + 5 min.
- Pendiente: ok de Italo para fusionar.

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Sugeridos al agregar una opción

- Comentario de Italo en el artefacto ("al querer agregar, que me ofrezca autocompletar"): al tocar "Agregar opción B/C" en la sesión, arriba salen 3 "Sugeridos" (los que mejor reemplazan a la opción A: mismo músculo y patrón), que se agregan con un toque; abajo "Todos". Se quitó el texto explicativo "Arriba salen los que…".
- Pendiente: ok de Italo para fusionar.

## 2026-12-10 · Claude (hilo "Ordenar rutinas por día de la semana") · Sacar rutinas arrastrando fuera del calendario

- Italo (comentario en el artefacto): "si quiero sacar una rutina de un día, quiero poder hacerlo arrastrando el mono pa' afuera del calendario". Ahora, al soltar fuera de las hojas el muñeco de un día, se sacan todas las rutinas de ese día; al soltar un nombre, solo esa. Mientras se arrastra fuera, la etiqueta se pone roja con una ✕. Las Series pendientes no se sacan de la semana (soltarlas fuera no hace nada).
- Pendiente: que Italo lo pruebe y apruebe el PR.
- Commit: el de este PR.

## 2026-12-10 · Claude (hilo "Ordenar rutinas por día de la semana") · Semana de rutinas tipo calendario

- Italo mandó una imagen de 7 íconos de calendario (LUN–DOM) y uno de calendario completo, y pidió ordenar las rutinas en la semana y arrastrarlas de un día a otro, con un acceso a todas.
- En Entrenamiento, bajo "Rutinas": 8 hojas de calendario (4 × 2). Cada día muestra el nombre de sus rutinas; hoy va con el borde del color del tema. Tocar un día muestra sus rutinas abajo; "Todas" muestra la lista completa con los días de cada una ("· Vie, Dom").
- Arrastrar: mantener apretado el nombre en un día y soltarlo en otro (se mueve); o mantener apretada una rutina de la lista y soltarla sobre un día (desde un día se mueve, desde Todas se agrega). Soltar en "Todas" la saca del día. Sin arrastrar: al abrir una rutina, botones L M M J V S D.
- Se guarda en `ajustes.datos.semana` (sin tocar la base). "¿Qué entrenas hoy?" muestra primero las de hoy. Una rutina nueva creada mirando un día queda en ese día. Datos de ejemplo: Lun, Mié y Vie con las 3 rutinas.
- Es un plan flexible: no vuelve la rotación ni "Te toca" (DECISIONES "Sin días numerados"); día vacío = "Libre".
- Italo (comentario en el artefacto): "quítale protagonismo al día, déjalo más chico, arribita". El nombre del día ahora es chico, gris y pegado arriba de la hoja (hoy sigue en el color del tema).
- Italo (comentario): "deja los días ordenados en 2 columnas". Ahora van como en su imagen: LUN–JUE a la iz…21207 tokens truncated…l puntaje y sus barras en el detalle; en su lugar va una frase con cuántos músculos llegaron a la meta. El círculo dice "N% · series"; el resumen de Inicio ya no muestra los días. Textos de "i", "Qué es pts" y "¿Cómo se calcula?" al día. Las columnas pts del calendario y el carrusel usan el mismo número.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · aro del puntaje de madera

- Italo pidió que el borde del círculo, donde avanza el puntaje, también sea de madera. El fondo del aro es madera (`--tronco-aro`), el avance se tiñe con el color del puntaje mezclado con madera (`color-mix`) y encima van anillos que dan la vuelta. Probé además fibras radiales, pero se veían como una regla y las saqué.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · más veta en el rojo del muñeco

- Italo pidió que al subir el rojo se marquen más las vetas, para que se vea madera roja. En `app/muneco.js` la fuerza de la veta pasa de 0,55 fija a 0,55 + 1,4 × (parte roja): igual en media carga, casi el cuádruple a carga máxima. Probé 0,6, 1,0 y 1,4; 1,4 es el que se nota sin ensuciar.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · puntaje como corte de tronco

- Italo pidió que el círculo del puntaje de Cumplimiento sea de madera. El centro de `.cump-n` ahora es un corte de tronco (anillos concéntricos sobre madera clara; versión oscura para `data-theme="dark"`), con variables `--tronco-*` en `:root`. El aro de color del puntaje no cambia.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · ajustes de administrador en Cuenta

- Italo eligió dejar los ajustes de administrador en Cuenta, solo para él. Nueva tarjeta "Ajustes de administrador" en Cuenta con el color a carga máxima: muñeco de muestra, tres barras (tono, intensidad, luz) que cambian el color en vivo, "Guardar para todos" y "Original" (#de2b2b). Si sale de Cuenta sin guardar, vuelve el color guardado.
- Supabase: tablas `admins` (quién es administrador; cada uno solo ve su propia fila) y `config_app` (una fila `app` con los ajustes; la leen todos, también sin cuenta, y solo la cambia un administrador). Van al final de `supabase/esquema.sql`.
- `app/datos/`: `datos.app.leer()`, `copia()`, `esAdmin()` y `guardar()`. La copia queda en el celular (`gym-config-app`) para pintar el muñeco al abrir sin esperar la red. `app/muneco.js` ahora tiene `MUNECO.colores({ coral })`.
- El artefacto muestra la tarjeta como si fueras administrador (guarda solo en ese navegador) y ya no lleva el panel flotante de prueba.
- Pendiente: Italo corre de nuevo `supabase/esquema.sql` y se agrega a `admins` (pasos en `supabase/LEEME.md`). Mientras no lo haga, la app usa #de2b2b y la tarjeta no aparece.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · color a carga máxima del muñeco
- Italo pidió ajustar el color del muñeco. Se le dio en el artefacto un panel temporal para elegir el color a carga máxima en vivo (solo en el artefacto, no en el repo) y eligió #de2b2b. Quedó fijo en `app/muneco.js` (coral) y en `--fig-coral` (la barra 0-100 % de la leyenda). El color a media carga sigue igual.
- Italo pidió además tener ajustes como administrador; se le preguntó si van en Cuenta (solo para su cuenta, marcada en Supabase) o solo en el artefacto. Pendiente su respuesta.
- Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · carrusel de semanas dentro del margen, Cumplimiento resumido
- Italo pidió (comentario en el artifact) que el carrusel de semanas de Cumplimiento no llegue tan al borde. Desde que Inicio va sin tarjetas (PR #30) el margen negativo de `.wks` lo pegaba al borde de la pantalla; ahora queda dentro del margen de la página y el difuminado de los lados es más corto (18 px).
- Italo pidió que Cumplimiento muestre menos en Inicio: ahora va solo el anillo con el puntaje, "Esta semana · días · músculos en meta" y "Ver detalle ›" (`.cump-mini`). Al tocarlo se abre una ventana con todo lo que había antes (`S.cumpVer`); se cierra con Listo o con el gesto atrás. Nueva línea en DECISIONES.
- Italo pidió que al tocar el resumen no se destaque en celeste: se quitó el destello del celular al tocar (`-webkit-tap-highlight-color: transparent`) en todos los botones, y el resumen no se selecciona ni muestra el contorno de foco al tocarlo.
- Italo pidió que no diga "Ver detalle": se cambió por una flecha chica (›) a la derecha del resumen, en gris, que avisa que se puede tocar.
- Italo pidió que la ventana no cambie de tamaño al tocar General / Por músculo y propuso juntar todo: se quitó el selector y la ventana muestra el puntaje con sus partes y debajo "Por músculo" con sus barras. En un celular de 360×800 entra completa.
- Commit: el de este PR.

## 2026-12-03 · Codex · se recupera el puntaje en Inicio

- Italo aclaró que quiere mantener el puntaje y ajustar sus componentes más adelante. Se recupera Cumplimiento con sus controles de rango, desglose por músculo y ayuda, en una sección continua.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-03 · Codex · Inicio sin tarjetas

- Por solicitud de Italo, Inicio muestra el mapa muscular, el calendario y el historial en secciones continuas con separadores finos, sobre Roble claro.
- Se retira por ahora el bloque Cumplimiento. El calendario conserva los puntos semanales y el historial conserva su detalle.
- Pendiente al abrir el PR: comprobar la publicación. Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · agregar ejercicio en la sesión con slot vacío, atrás vuelve a la lista
- Italo pidió que al agregar un ejercicio dentro de la sesión ("+ Agregar ejercicio a hoy" o "+ Agregar ejercicio" entre slots) pase lo mismo que al editar: aparece primero un slot vacío A/B/C en su lugar, la A dice "Agregar ejercicio" y abre el buscador (con la opción de biserie como antes). B y C quedan como cuadros con + en la tarjeta. Se quita con ✕ (`S.hoyVacio`, `slotVacioCard(true)`).
- Italo avisó que al volver atrás desde dentro de una rutina lo mandaba a Inicio y no a la lista de Sesión. Pasaba al llegar a la rutina abierta desde otra pestaña o al abrir la app con una sesión en curso (`atrasLista` quedaba falso). Ahora en esos casos la app muestra la lista un instante, deja esa entrada en el historial y recién entra a la rutina (`S.irRutina`), así atrás vuelve a la lista y la vista previa del gesto es la correcta. Probado con Playwright: pestaña Inicio → Sesión → atrás = lista; reabrir con sesión en curso → atrás = lista.
- Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · cuadros con + para agregar opciones en la sesión
- Italo pidió (comentario en el artifact) que en la tarjeta del slot, dentro de la sesión, aparezcan los cuadros vacíos con un + aunque no se haya elegido B o C al crear la rutina. Ahora los huecos hasta C se ven como cuadros punteados con su letra y un +; al tocarlos se abre el buscador y el ejercicio elegido queda como esa opción (`altAddHoy`, `.opt-add`).
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Actualizar artefacto con la app actual") · sin fila de días al editar una rutina, sin días numerados, slot nuevo vacío
- Italo pidió (comentario en el artifact) sacar la fila "Día 1 · Día 2 · … · + Nueva" de arriba de Editar rutina. Se quitó junto con su CSS (`.days`, `.day`); para editar otra rutina o crear una nueva se usa la lista de Sesión (lápiz y "+ Crear rutina").
- Italo pidió (comentario en el artifact) no estructurar por días: "Día 1, Día 2" complica a quien le cuesta ser constante; la persona decide qué entrena cada día. Se quitó "Día N" de la lista de rutinas, del nombre al editar, del encabezado de la rutina y del detalle de una sesión; "Tus entrenamientos" muestra cada fila con el nombre de la rutina (hasta 6 rutinas, antes se cortaba en la meta de días). Se quitó "Te toca" y la tarjeta resaltada de la rutina siguiente (pendiente de confirmación de Italo en el hilo). Nueva línea en DECISIONES.
- Italo pidió cambiar el flujo de agregar: al crear una rutina (o tocar "+ Agregar slot") ya no se abre primero el buscador, sino un slot vacío con A, B y C; la A dice "Agregar ejercicio" y al elegirla se sugieren B y C como antes (`slotVacioCard`, `S.slotVacio`). El slot vacío se puede quitar con ✕ si ya hay otros. Nueva línea en DECISIONES.
- Italo confirmó (2026-12-02) sacar también "Te toca": queda como está.
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Agregar inicio de sesión con Google") · subida trabada y recargar
- Italo entró con Google sin problemas (una sola cuenta). Pero Cuenta mostraba "20 cambios esperando señal (All object keys must match)": Supabase rechaza un envío si las filas no traen todos los mismos campos, y filas de versiones distintas de la app los traen distintos. `remoto.subir` ahora manda las filas agrupadas por campos. Reproducido y comprobado con un Supabase simulado.
- Cuenta ya no dice "esperando señal" cuando el problema es un error: dice "No se pudieron subir N cambios".
- Italo pidió que al recargar (deslizar hacia abajo) la app no vuelva a Inicio. Ahora guarda la pantalla en `sessionStorage` (`guardarVista`/`restaurarVista`) y al recargar vuelve a la misma; al abrir la app de cero sigue partiendo en Inicio.
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Agregar inicio de sesión con Google") · entrar con Google
- Italo pidió poder entrar con Google. La pantalla de entrada tiene ahora **Entrar con Google** arriba y el correo con contraseña abajo. Usa Supabase Auth con PKCE (`remoto.urlGoogle`, `remoto.canjearCodigo`, `cuenta.google`, `cuenta.volverDeGoogle`); al volver de Google la app canjea el código y limpia la dirección. RLS no cambia: ya era una fila por dueño.
- Probado con un Supabase simulado en Playwright: el desafío PKCE calza, entra a la cuenta y, si Supabase devuelve error, se muestra en la pantalla de entrada.
- También se corrigió que "Sin conexión" nunca aparecía al entrar con contraseña (se leía `err.status` en vez de `err.estado`).
- Pendiente de Italo: crear el cliente OAuth en Google Cloud y activar Google en Supabase (pasos en `supabase/LEEME.md`, sección "Entrar con Google"), y revisar en Authentication → Users que quede un solo usuario con su correo. Si quedan dos, `supabase/juntar-cuentas.sql`.
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Actualizar artefacto con la app actual") · muñeco más grande en la lista de rutinas
- Italo pidió que el muñeco de cada rutina se vea más grande. Pasó de 54 a 84 px de alto y la tarjeta crece con él; el nombre de la rutina ahora puede ocupar dos líneas en vez de cortarse.
- Italo pidió volver a poner un encabezado en la lista de rutinas, pero más sutil: ahora va la fecha chica y "¿Qué entrenas hoy?" en el flujo de la página, sin franja fija ni fondo (`.rut-head`).
- Italo pidió volver a poner el botón de play redondo en cada rutina para entrar directo. Reemplaza a la flecha; tocar la tarjeta sigue desplegando el resumen con "Iniciar".
- Italo pidió sacar la fecha de la lista de rutinas y de Inicio, y cambiar "¿Qué entrenas hoy?" por "Tus rutinas" con el logo al lado (por ahora).
- Italo pidió que el play de la rutina en curso se pinte verde (como la etiqueta "En curso") con una animación que gire por el borde, una vuelta por segundo (`.rut-play.curso`). Después dijo que parecía "cargando": se cambió por el play verde (colores de "En curso") con dos anillos que laten hacia afuera, lento (2,4 s), tipo "en vivo". A Italo le gustó; pidió los anillos más chicos (crecen hasta 1,3 veces, borde de 1,5 px).
- Italo pidió que no haya recuadros más grandes que otros en la lista de rutinas. Ahora todos miden lo mismo (manda el alto del muñeco): el nombre ocupa máx. 2 líneas, los datos van en 3 líneas fijas (día y ejercicios / minutos con la etiqueta "Te toca" o "En curso" / última vez) y "Editar" pasó a ser un botón redondo con un lápiz, del mismo tamaño que el play, para dejar más ancho al texto.
- Italo pidió que el recuadro "Músculos de la semana" de Inicio vaya segundo: ahora el orden es Cumplimiento, Músculos de la semana, Tus entrenamientos y Sesiones anteriores.
- Commit: el de este PR.

## 2026-12-02 · Codex · vuelve Roble claro

- A petición de Italo, se vuelve a publicar Roble claro con la veta fija y el encabezado de ancho completo del PR #19. Se conserva la separación entre el cuello y el trapecio del PR #22.
- Pendiente al abrir el PR: comprobar el despliegue. Commit: el de este PR.

## 2026-12-01 · Codex · se separa el cuello del trapecio

- El mapa muscular conserva el tono de madera del cuello, de frente y de espalda, cuando se pinta el trapecio o la espalda. Se conservan las zonas y la escala de los demás músculos.
- Verificado al 50 % y al 100 % con el mapa de la app. Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-01 · Codex · se restablece el tema claro anterior

- Italo pidió revertir el tema Roble claro y revisar los próximos cambios visuales de a uno. Se recuperó la paleta clara anterior y se mantuvieron el logo, el mapa muscular y los cambios de navegación y de disposición del PR #19.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · sin encabezado en la lista de rutinas, muñeco por ejercicio
- Italo pidió (comentario en el artifact) sacar el encabezado de la página principal de Sesión y que el muñeco se vea en cada ejercicio según su enfoque, dentro de la rutina. Ahora la lista de rutinas no tiene encabezado; dentro de la rutina el encabezado sigue igual, y cada tarjeta de ejercicio muestra un muñeco chico (frente y espalda) con los músculos principales pintados enteros y los secundarios a la mitad (`exFoco`). Tocarlo abre la ficha del ejercicio.
- Italo aclaró que en la lista de rutinas el muñeco debe mostrar lo que entrena cada rutina. Ahora cada rutina de la lista lleva un muñeco chico en vez del número grande (`rutFoco`: cada músculo según las series que le da la rutina, el más trabajado entero); "Día N" pasó a la línea de abajo.
- Italo pidió achicar el selector "General / Por músculo" de Cumplimiento: ahora es más angosto y bajo (`.seg-sm`).
- Italo pidió achicar la barra de pestañas de abajo: menos alto (íconos de 19 px, letra 11,5 px, menos relleno), de ~64 a ~50 px.
- Italo pidió quitar el botón "Siguiente ejercicio" que aparece al terminar las series de un ejercicio. Se quitó; el siguiente ejercicio se abre tocándolo. El botón "Volver a …" (cuando haces otro ejercicio mientras esperas una máquina) se mantiene.
- Italo pidió sacar el muñeco chico de la tarjeta del ejercicio y ponerlo más grande dentro de la ficha (los 3 puntitos de la foto). Ahora `exFoco` va solo en `exInfoSheet`, a 190 px de alto.
- Italo pidió sacar el "Día N de M" de la barra de arriba dentro de la rutina (entre "‹ Rutinas" y "Editar").
- Italo pidió quitar el botón "‹ Rutinas" dentro de la rutina: se vuelve a la lista con el gesto atrás o tocando la pestaña Sesión. Queda solo "Editar" a la derecha.
- También se quitó "Editar" de esa barra (y la barra entera): mientras avanzas en la rutina se edita con las opciones de cada ejercicio; la rutina completa se edita desde la lista de rutinas.
- `app/muneco.js` guarda hasta 12 pinturas en memoria (antes 4), para no repintar al cambiar de ejercicio.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · encabezado cortado con Roble claro
- Italo comentó en el artifact que la pantalla de Sesión "se corta y se ve feo". Con el fondo de veta de Roble claro se notaba que `body` tenía el margen de 8 px del navegador (el encabezado quedaba como una caja recortada con veta a los lados y arriba) y que en pantallas anchas el encabezado solo cubría la columna de 480 px. Ahora `body` va sin margen y el encabezado se extiende a todo el ancho.
- Italo aclaró que lo cortado era el dibujo del fondo. La veta estaba en `body` con `background-size: 100% 100%` sin repetir: se ajustaba al alto del contenido, así que en páginas cortas (Sesión) terminaba en un borde recto antes del final de la pantalla (según el navegador) y en las largas se estiraba. Ahora va en `body::before` fijo, del tamaño de la pantalla, detrás de todo.
- Commit: el de este PR.

## 2026-12-01 · Codex · tema Roble claro

- El fondo crema con vetas, el vidrio esmerilado de Músculos de la semana y los controles en azul marino están en `app/index.html`. El catálogo de diseños registra el tema aprobado.
- `bash scripts/verificar.sh` dio `TODO OK`. En Chromium con vista móvil se comprobó el contraste, la escala ámbar, naranja y coral, el detalle Hoy/Semana, el registro de una serie en modo invitado y su recuperación sin conexión.
- Pendiente al abrir el PR: fusionar en `main` y verificar la versión de GitHub Pages. Commits del diseño: `c4b4ac7` y `4bc0a61`.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · parpadeo al volver atrás desde otra pestaña
- Italo reportó: con una rutina iniciada, ir a Inicio, volver a Sesión y deslizar atrás mostraba Inicio un segundo y después saltaba a la lista de rutinas. Pasaba porque al volver a Sesión se agregaban dos pasos al historial de una vez, y el del medio (la lista) nunca se vio, así que el celular guardaba la foto de Inicio. Ahora, si llegas a la rutina abierta desde otra pestaña, atrás vuelve directo a Inicio (lo que muestra la vista previa); si entraste desde la lista de rutinas, atrás vuelve a la lista como antes (`S.atrasLista`).
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · se quita la pestaña Esfuerzo
- Italo pidió quitar la hoja de Esfuerzo. Se borró la pestaña y su guía (`viewGuia`); quedan Inicio, Sesión y Cuenta. El RIR se sigue pidiendo en cada serie.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · resumen al tocar una rutina
- Italo pidió (comentario en el artifact) que tocar una rutina en Sesión no la abra de inmediato, sino que despliegue un resumen de los ejercicios con un botón para iniciar. Ahora tocar la rutina (o la flecha) muestra la lista (ejercicio A de cada slot, series × reps) y un botón "▶ Iniciar" ("Seguir sesión" si ya está en curso). Se quitó el botón redondo de play de la fila (`S.rutVer`, acción `rutVer`).
- Commit: el de este PR.

## 2026-12-01 · Codex · mapa muscular de madera dorada
- Se incorporó la figura que aprobó Italo, con vetas y separaciones transparentes, a Inicio, Sesión y el detalle muscular. La carga por series pasa de madera ámbar a naranja al 50 % y a coral al 100 %.
- El WebP se guarda para usar sin señal y se incluye en la versión de revisión. El mismo contorno frontal del hombro toma la mayor carga de sus dos grupos.
- Pendientes de esta integración: ninguno. Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · sin conteo de entrenamientos en Inicio
- Italo pidió quitar "N entrenamientos en <mes>" del encabezado de Inicio. Ahora Inicio muestra solo fecha, logo y "Woodgym" (se quitó `MESES_L`, que ya no se usaba).
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · logo en Inicio, muñeco grande abajo
- Italo pidió (comentario en el artifact) que el muñeco del encabezado salga solo en Sesión, que Inicio muestre arriba el logo con el nombre y el muñeco en grande abajo. Ahora: encabezado de Inicio = logo (`app/iconos/logo.png`, recortado del logo nuevo) + "Woodgym"; Esfuerzo y Cuenta sin muñeco; Inicio termina con la tarjeta "Músculos de la semana" (`musculosCard()`, figura grande que abre el detalle por músculo).
- `scripts/artefacto/armar.py` mete el logo dentro del HTML; `sw.js` lo guarda para usar sin conexión.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · confirmar al eliminar rutina
- Italo comentó en el artifact que "Eliminar rutina" borraba sin preguntar y después dejaba la ventana abierta en la rutina siguiente (riesgo de borrar otra por error). Ahora el primer toque pide confirmar ("¿Eliminar …?" con Cancelar / Sí, eliminar, `S.rutDelConf`) y al borrar se cierra la ventana y vuelves a la lista de rutinas.
- Se corrigió el texto de rutina vacía, que todavía hablaba de las flechas para ordenar.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · muñeco calcado
- Italo mandó una segunda versión del muñeco: un SVG calcado (1,3 MB, mismos ids de músculos, naranja `#FF9813` con sombras y líneas). Reemplaza al de madera de la entrada de abajo, en el mismo PR.
- `scripts/armar_muneco.py` lo simplifica (los trazos iban píxel a píxel) y lo deja en `app/muneco.js` (~115 KB, se ve igual). El dibujo se pone una vez en la página y cada muñeco lo reutiliza con `<use>`; encima van las regiones pintadas y arriba de todo las líneas del dibujo.
- Como las líneas del dibujo tapan los bordes, los músculos que tocan parten con un tinte rojo suave en vez de borde rojo. `DECISIONES.md` al día.
- El SVG original no se sube al repo (pesa mucho); para regenerar hay que pedírselo a Italo.
- Los datos de ejemplo del artifact (`scripts/artefacto/datos-demo.js`, clave `gym-demo-v2`) ahora traen sesiones en la semana actual, para ver el muñeco pintado. El rojo quedó más fuerte (22% al empezar, 100% al llegar a la meta).
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · muñeco de madera nuevo
- A Italo no le gustaba el muñeco del encabezado y de "Lo que llevas". Mandó un SVG nuevo hecho con ChatGPT (madera, frente y espalda, un path con nombre por músculo). Se reemplazó el dibujo de `bodyFigure` por el suyo: silueta con textura de madera, músculos recortados a la silueta (así no se salen las líneas que en el original quedaban fuera), bordes que no engordan al achicarse (`vector-effect`).
- Grupos nuevos en `data/musculos.json`: **aductores** (secundario en sentadilla, prensa, hack, búlgara y zancadas) y **trapecio** (secundario en remo con barra, remo en T, remo con pecho apoyado y face pull). Sin meta semanal, así que no cambian el puntaje de cumplimiento. `REGION_GRUPO` dice qué grupo pinta cada región.
- Pendiente: si Italo quiere glúteo, abductores, serrato u oblicuos como grupos propios, hay que agregarlos y asignarlos a ejercicios.
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · nombre Woodgym y logo nuevo
- Italo mandó el logo (mascota de madera) y pidió llamar la app **Woodgym**. Íconos nuevos en `app/iconos/` (180, 192, 512 y maskable sacados del ícono oscuro de 1024; `favicon.ico` tal cual). Nombre en el manifest, el título y la pantalla de entrar. El artifact también se llama Woodgym. Nueva línea en `DECISIONES.md`.
- En el celular, el ícono instalado puede tardar en cambiar: Android lo actualiza solo después de un rato; si no, desinstalar y volver a instalar desde la URL.
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · parpadeo al deslizar atrás
- Italo vio un parpadeo con el gesto atrás: el celular mostraba como vista previa la misma pantalla y recién después cambiaba a la anterior. Pasaba porque había una sola entrada extra en el historial y se volvía a poner después de cada atrás, así que la "foto" que guarda el celular era la de la pantalla actual.
- Ahora cada paso hacia adentro (otra pestaña, entrar a una rutina, abrir una ventana) deja su propia entrada (`nivelAtras`, `ATRAS.idx`), y la foto que muestra el celular al deslizar es la pantalla a la que de verdad se vuelve. Si se vuelve hacia afuera tocando la app (Listo, cerrar, otra pestaña), el historial retrocede en silencio. Desde Inicio, atrás sale de la app.
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · borrar en el editor
- Italo comentó en el artifact: "No me deja eliminar ejercicios". Borrar solo estaba dentro de los detalles del slot y el último slot no se podía borrar.
- Ahora cada slot del editor tiene un tachito al lado de ↑↓ (primer toque pregunta "¿Borrar?", el segundo borra) y cada opción A/B/C tiene "Quitar" cuando hay más de una. También se puede borrar el último slot. Acciones `edDel` (con `S.edDelConf`) y `altQuitar`.
- Después Italo pidió también **Cambiar**: cada opción A/B/C tiene "✕" (quitar) y "Cambiar" (igual que las sugeridas). Cambiar abre la lista con fotos y reemplaza esa opción en su mismo lugar (`altCambiar`, `S.cambiarK`).
- Italo pidió sacar las flechas ↑↓ de los slots del editor: ahora se mantiene apretado un slot y se arrastra a otro lugar, igual que las rutinas (el mismo `rp`, con tipo `'ed'`), y al soltar se desliza suave. Si hay sesión en curso con esa rutina, no deja mover.
- El tachito del slot pasó a ser un botón de tres puntos (⋯) que abre un menú; por ahora trae solo "Eliminar slot" (con segundo toque para confirmar). Italo quiere sumar más opciones ahí después (`S.slotMenu`, acción `edMenu`).
- Al abrir o cerrar un slot en el editor la ventana saltaba (se rehacía entera y volvía arriba, o se corría al cerrarse otro slot). Ahora `render()` guarda el scroll de la ventana y deja el slot tocado en la misma altura de la pantalla (`S.edAncla`).
- En las tarjetas A/B/C del editor, los botones quedan siempre abajo a la misma altura aunque el nombre del ejercicio sea de una línea.
- En Inicio, la tarjeta Cumplimiento ya no muestra los textos "Esta semana, en curso" (o el rango de semanas) ni "Promedio de las últimas 4 semanas completas". Lo explica la ventana "Cómo leerlo" (botón i).
- En "Tus entrenamientos" se quitó el texto "Una columna por semana; cada fila es un día de tu plan…" de la leyenda.
- Italo no quería el café del color "cerca" (ámbar, `--warn` #9A6410): ahora es naranja (#D2690C) en el tema claro. Se ve en las barras de puntaje de Tus entrenamientos, en Por músculo y en los avisos.
- "Sesiones anteriores" (en Inicio y Sesión) ahora se contrae y se abre tocando el título, con la flecha › como los slots. Queda recordado en el celular (`S.hsFold`, localStorage `gym-hs-fold`).
- Italo pidió que "Sesiones anteriores" parta contraído: ahora siempre abre cerrado y ya no se recuerda en el celular.
- "Cuenta" en Inicio también se contrae y parte cerrado (`S.cuFold`). Se abre sola si la sesión venció o hubo un error al guardar, para no esconder un aviso.
- Después Italo pidió que Cuenta sea una hoja aparte: ya no es tarjeta en Inicio. Arriba a la derecha del Inicio hay un botón de perfil que abre la ventana "Cuenta" (correo, estado de la nube, sincronizar, salir, versión). Si la sesión venció o hubo error al guardar, el botón muestra un punto rojo (`cuentaSheet`, `S.cuenta`).
- A Italo no le gustó el botón en el encabezado: Cuenta pasó a ser una **cuarta pestaña** al lado de Esfuerzo (`viewCuenta`). Si la sesión venció o hubo error al guardar, la pestaña muestra un punto rojo. Se actualizó la línea de Pestañas en `DECISIONES.md`.
- Italo pidió que el gesto atrás no lo saque de la app. Ahora, mientras haya algo a qué volver, la app deja una entrada extra en el historial (`armarAtras`, `atras`, evento `popstate`): atrás cierra la ventana abierta, luego sale de la rutina a la lista, luego va a Inicio, y desde Inicio sí sale. La sesión en curso ya quedaba guardada en el celular; además se guarda al tiro al salir (`visibilitychange` / `pagehide`) y al volver retoma con el cronómetro corriendo. Nueva línea en `DECISIONES.md`.
- En "Tus entrenamientos", al lado de "pts" hay un botón i que abre una ventana que explica la cuadrícula y el puntaje semanal (`S.ptsInfo`).
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · artifact con la app de main
- Italo pidió que el artifact "Slot · App de gimnasio" muestre la app actual (antes era el prototipo del 2026-11-26) para comentarla ahí y después pasar los cambios a `app/`.
- Nuevo `scripts/artefacto/armar.py`: toma `app/index.html` y `app/catalogo.js`, mete las fotos achicadas dentro del HTML (el artifact bloquea imágenes de otros sitios), entra directo sin pantalla de cuenta y usa `scripts/artefacto/datos-demo.js` en vez de `app/datos/` (misma interfaz, en memoria, sin Supabase). Siembra 3 rutinas y 11 sesiones de ejemplo de las últimas 4 semanas. Sale en `salida-artefacto/` (ignorado).
- `app/` no cambió. `AGENTS.md` (trampas) al día.
- Pendiente: los comentarios de Italo en el artifact se aplican en `app/`, no en el HTML armado.
- Primer comentario de Italo aplicado en `app/index.html`: se quita el texto "Te sugiere la que sigue en tu rotación…" de la pantalla de rutinas (quiere que la app sea intuitiva, sin instrucciones).
- Segundo comentario: **Editar deja de ser pestaña** y pasa a ser una ventana (hoja) que se abre encima de Sesión, desde el botón Editar de cada rutina o desde la sesión en curso (botón nuevo junto a "‹ Rutinas"); se cierra con "Listo". Quedan 3 pestañas. Cambió `DECISIONES.md` (Interfaz › Pestañas). Código: `S.edSheet` reemplaza a `S.tab === 'rutina'`, `edSheet()` envuelve a `viewRutina()`, acción `edClose`.
- Tercer comentario: Sesiones anteriores en Inicio muestra **3** (antes 8); "Ver todas" sigue mostrando el resto.
- Cuarto comentario: la lista para elegir ejercicio (agregar slot, alternativa o ejercicio a hoy) muestra la foto de cada ejercicio en vez del "+".
- Quinto comentario: en el editor cada slot se ve como en Sesión (fotos A/B/C). Al crear una rutina se abre al tiro la lista para elegir el primer ejercicio. Las alternativas que faltan para llegar a 3 se **sugieren** (mismo patrón y músculo principal, primero otro equipo) en tarjetas punteadas con ✓ para agregar y ✕ para descartar; lo descartado queda en `noSug` del slot. Código: `sugAlts`, `edTiles`, acciones `sugOk`/`sugNo`.
- Sexto comentario: la ✕ de la sugerida no la cambia sola por otra. Ahora el botón dice **Otro** y abre la lista para que Italo elija; la sugerida se descarta solo si elige otro ejercicio (`S.sugRep`).
- Séptimo comentario: la pantalla de rutinas deja la tarjeta grande "Te toca hoy"; ahora todas las rutinas van en una lista, en orden, y la que toca va con borde azul y la etiqueta "Te toca". Tocar la fila empieza la rutina.
- Octavo comentario: cada rutina tiene un botón de play (▶) junto a Editar para empezarla; en la que toca va relleno en azul.
- Noveno comentario: mantener apretada una rutina de la lista permite arrastrarla a otro lugar de la rotación (como los slots). Se guarda el orden y "Te toca" se recalcula. Código: `rp`, `rpSoltar`. Esto cierra el pendiente de reordenar rutinas en la rotación.
- Décimo comentario: mientras arrastras una rutina, los números de día de todas se actualizan al tiro con una animación de paleta que cae, como los letreros de estación de tren (`rpNumeros`, clase `flap`; sin animación si el teléfono pide menos movimiento).
- Undécimo comentario: el efecto tiene que verse de a poco. Ahora las otras rutinas se corren para dejar espacio mientras arrastras, y los números cambian paleta por paleta (de 3 a 1 pasa por el 2), con los números como fichas grises mientras dura el arrastre (`flapA`).
- Duodécimo comentario: Italo pidió volver a como estaba en el noveno (sin letrero de paletas ni rutinas que se corren: "no se mueve, está mal"), pero que el cambio de orden al soltar se vea suave. Se sacó todo lo de `flapA`/`rpNumeros` y al soltar cada rutina se desliza a su lugar nuevo (`deslizar`, animación de 0,3 s) en vez de saltar.
- Comentario 13: al mantener apretada una rutina se pintaba de azul (selección de texto / resaltado del toque). Se apaga en `.rut-item` (`user-select`, `-webkit-touch-callout`, `-webkit-tap-highlight-color`).
- Comentario 14: el carrusel de semanas de Cumplimiento se desvanece en los bordes (máscara con degradado) en vez de cortarse de golpe.
- Commit: el de este PR.

## 2026-11-29 · Claude (Franco, desde la VM franai) · la app usa la copia guardada si el servidor da error

- `app/sw.js` (`redPrimero`): antes, si el servidor respondía con error (404, 500…) en menos de 3 s, la app mostraba esa página de error aunque tuviera la copia guardada. Ahora usa la copia (o `index.html` si es una navegación) y solo muestra el error si no hay copia.
- Es lo que le pasó a la app de Italo con la URL vieja. El arreglo sirve para adelante (instalaciones desde la URL nueva); la instalación vieja no lo recibe.
- Probado con Node cargando el `sw.js` real con red y caché simuladas: 200, 404 y 500 con y sin copia, navegación sin copia exacta, sin red y red lenta. `verificar.sh`: TODO OK. Sin navegador en la VM, no se probó en un celular.
- Commit: el de este PR.

## 2026-11-29 · Claude (Franco, desde la VM franai) · `main` protegida y reglas al día

- Franco (francoSW99) es owner de la organización Wood-gym-team junto con Italo y desde ahora trabaja el repo desde su VM. Sus commits salen con su nombre y `Co-Authored-By: Claude`.
- Se le dio el saludo de Italo a Franco y se sacó el aviso de "En curso".
- `main` quedó protegida en GitHub (regla "Proteger main"): solo entra por PR, sin aprobación obligatoria; sin push directo, force-push ni borrado, también para los admins. Además, GitHub ahora borra la rama sola al fusionar un PR.
- Por eso cambió `REGLAS.md`: la 6 (antes: anotarse en "En curso" pusheando directo a `main`; ahora: en el primer commit de la rama, y abrir el PR como borrador si dura más de una sesión), la 5 (mirar también los PRs abiertos), la 8, la 13 y la 15. `AGENTS.md` (2) y `DECISIONES.md` (Stack) al día.
- Las 5 ramas `claude/project-thread-*` se revisaron: ninguna tiene commits fuera de `main`. Quedan por borrar (ver pendientes).
- La URL de la app cambió a `https://wood-gym-team.github.io/New-Gym/` al pasar el repo a la organización; la vieja da 404. Corregida en `DECISIONES.md` y `docs/instalar-en-el-celular.md`; lo de reinstalar queda en pendientes.
- `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-11-28 · Claude (hilo "Dejar saludo a Franco en el repo") · saludo a Franco

- Italo pidió dejarle un saludo a Franco, a través de su IA. Quedó como aviso arriba de "En curso". La IA de Franco lo puede borrar después de avisarle.

## 2026-11-26 · Claude (hilo "Instalar la app en el celular") · sesiones anteriores editables

- Italo ya instaló la app (publicada OK en GitHub Pages) y le salían las 2 series de prueba de `prueba.html`. Pidió revisar y editar sesiones anteriores.
- Inicio › **Sesiones anteriores**: lista de las últimas (y "Ver todas"); al tocar una se abre una hoja con sus series por ejercicio para corregir peso, reps y RIR, borrar una serie (con sus bajadas) o borrar la sesión entera (dos toques). El calendario también tiene "Ver y editar".
- Probado en Chromium: editar, borrar serie, borrar sesión.

## 2026-11-26 · Claude (hilo "Instalar la app en el celular") · PWA v1 instalable

- Italo quiere usar la app en sus entrenamientos (él y un amigo) para encontrar bugs. Eligió **GitHub Pages** en vez de Cloudflare (repo público, sin cuenta nueva). `DECISIONES.md` (Stack) actualizado.
- `app/index.html`: las pantallas del prototipo con datos reales. Catálogo de `data/` (57 ejercicios, fotos de free-exercise-db, pasos de openGym) vía `app/catalogo.js`, generado por `scripts/armar_catalogo.py`. Parte en blanco.
- Todo pasa por `app/datos/`: rutinas se guardan al editar, cada serie (y drop set) al registrarla, sesión al terminar. "Última vez", progresión, conteo semanal e Inicio (cumplimiento y calendario) salen del registro. La sesión en curso sobrevive a que el celular cierre la app (localStorage; se da por terminada tras 12 h sin uso).
- Entrar / crear cuenta / usar sin cuenta; tarjeta Cuenta al final de Inicio (estado de la nube, versión, salir). Si no hay config.js, pide pegar URL y publishable key.
- `manifest.webmanifest`, íconos, `sw.js` (red primero con 3 s de espera; fotos y fuentes guardadas). `.github/workflows/publicar.yml` publica `app/` desde `main`.
- Probado en Chromium (390 px) sin nube: armar rutina, registrar, recargar a mitad de sesión, terminar, "última vez" en la segunda, y abrir sin red. El login con Supabase no se pudo probar desde acá (el entorno no llega a supabase.co).
- `prototipo/` no se tocó; queda como referencia de UI.

## 2026-11-26 · Claude (hilo "Pasar el registro a Supabase") · prueba real OK

- Italo probó contra su Supabase: creó cuenta, guardó 2 series en el celular (llegaron a la tabla `series` con su `user_id`) y en otro navegador entró y bajaron.
- Las series solo se veían tras "Sincronizar ahora": la capa sí sincroniza al entrar, pero `prueba.html` no repintaba al terminar. Ahora repinta en cada fin de sincronización (`alCambiar`). La PWA real tiene que hacer lo mismo.

## 2026-11-26 · Claude (hilo "Pasar el registro a Supabase") · prueba desde el celular

- Italo creó el proyecto Supabase y corrió el esquema. El entorno de Claude no llega a supabase.co, así que la prueba real la hace Italo desde el celular.
- `prueba.html` ahora deja pegar la URL y la publishable key cuando no hay `config.js` (quedan solo en ese navegador), para abrirla publicada sin subir claves al repo.

## 2026-11-26 · Claude (hilo "Pasar el registro a Supabase") · datos en Supabase con copia local

- Italo: "¿podríamos partir desde ya con Supabase? Como es gratis". Antes el stack decía Google Sheets + Apps Script (nunca se construyó). `DECISIONES.md` (Stack) y `ROADMAP.md` actualizados.
- `supabase/esquema.sql`: tablas `rutinas`, `sesiones`, `series` (peso, unidad, reps, RIR, posición en la sesión, opción A/B/C, drop set, biserie, aviso de orden) y `ajustes`. Cada fila con dueño, RLS "solo el dueño", sin acceso anónimo y sin borrado real. Trigger: pone `user_id`, sella `servidor_en` y no deja que una versión vieja pise a una nueva.
- `app/datos/`: capa de datos sin dependencias. IndexedDB primero (una base por usuario, "invitado" antes de entrar), sube pendientes y baja cambios por páginas. Cliente propio de Supabase por HTTP.
- `app/config.js` en `.gitignore`; `verificar.sh` ahora revisa el JS de `app/` y que no se suban claves de Supabase.
- Probado: el esquema contra Postgres 16 local (RLS, dueño forzado, versión vieja no pisa, anónimo sin acceso) y la capa de datos con dos celulares simulados contra ese Postgres (invitado → cuenta, conflicto, borrado, sesión anterior, 2.500 series). `prueba.html` probado en Chromium sin config (guarda local y sobrevive a recargar).
- Pendiente: Italo crea el proyecto (`supabase/LEEME.md`). Las pantallas de la PWA todavía no existen; cuando se hagan, usan `app/datos/`.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · vuelve el carrusel sin fondo de color

- Comentario de Italo: "Me arrepentí que no se pinte todo". Se deshace el cambio de bf95474: las semanas vuelven a fondo blanco con solo el número de color, y el rango de 2/4 semanas vuelve a fondo azul suave.
- Artifact versión 1795711461-e44f.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · se quita la pestaña Semana

- Comentario de Italo: "Quita esta hoja" sobre la pestaña Semana.
- La barra queda con 4 pestañas: Inicio, Sesión, Editar, Esfuerzo. El volumen por músculo ya está en Inicio › Por músculo y el muñeco "Semana" del encabezado sigue funcionando.
- `viewSemana` queda en el código sin uso; tenía la tarjeta "Día 4 de rescate" (qué completar el sábado). Pendiente: preguntar a Italo si la quiere en Inicio.
- `DECISIONES.md` (Pestañas) y `MAPA.md` actualizados. Artifact versión 1795711372-56ae.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · semanas del carrusel pintadas por nota

- Comentario de Italo: que cada recuadro de semana se pinte con el color de su calificación.
- Las píldoras `.wk` ahora tienen fondo suave verde/ámbar/rojo según la nota (`okw`/`midw`/`loww`). Las semanas del rango (2 o 4 sem) se marcan con borde punteado en vez de fondo azul.
- Artifact versión 1795711193-d2c5.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · el puntaje pesa las series por músculo

- Comentario de Italo: el puntaje no se correlaciona con las series semanales por músculo; darle más peso a eso.
- Nuevo puntaje semanal: **Músculos 55** (promedio por músculo de series duras / mínimo semanal de `META`, con tope 1; lo mismo que muestra "Por músculo") + **Días 25** + **Esfuerzo 20**. Se quitó la parte "Series hechas / planificadas". En General la barra Músculos muestra "N/M en meta". Textos del "i" y de "¿Cómo se calcula?" actualizados.
- Con las rutinas de ejemplo (pocas series) los puntajes bajan a ~50-75: es el efecto buscado, las semanas con músculos cortos ya no salen en verde.
- Pendiente: Italo confirma los pesos.
- Artifact versión 1795710764-1827.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · carrusel de semanas y rango de 1, 2 o 4 semanas

- Comentario de Italo: carrusel de semanas en Cumplimiento para moverse sin tocar el gráfico, y ver el puntaje de varias semanas (2, 4) para detectar qué grupo está más botado.
- Cumplimiento ahora tiene un carrusel deslizable de semanas (fecha + puntaje con color; la elegida queda centrada) y un selector **1 sem / 2 sem / 4 sem**. Con 2 o 4 se promedia el puntaje general y, por músculo, se suman las series de esas semanas sobre el mínimo semanal × semanas. Las semanas del rango se marcan en el carrusel.
- Código: `S.cumpRange`, agregados `W` y `musR` en `viewInicioApp`; al renderizar se centra `.wk.sel`.
- Otro comentario ("más chico, mucho más chico"): las semanas del carrusel pasaron a pastillas de una línea ("13/11 97"); la semana en curso lleva un punto.
- Otro comentario: en "Por músculo" ya no se muestra el puntaje a la derecha sino las series hechas / series objetivo (ej. "7,5/12"); la barra sigue mostrando el avance.
- Otro comentario: "Por músculo" ahora usa el mismo diseño de barras de la pestaña Semana (zona verde de meta, barra azul de hecho, "Atrasado" en el más bajo). Con 2 o 4 semanas la meta se multiplica por las semanas.
- Otro comentario: cada músculo en una sola línea, nombre a la izquierda, barra al medio y "hecho / meta" a la derecha; el más atrasado va en rojo.
- Otro comentario ("mucho ruido"): los textos explicativos de Cumplimiento se movieron a un botón "i" al lado del título, que abre una hoja con la explicación (`S.cumpInfo`). Bajo el carrusel queda solo una línea corta con el período.
- Italo preguntó por qué pecho salía en rojo y no isquios: solo se marcaba el más bajo. Ahora cada músculo se pinta según su avance: verde si llegó al mínimo, ámbar desde 60%, rojo bajo 60%.
- Nota: con las rutinas de ejemplo (Día 2 y Día 3 cortas) casi todos los músculos salen bajo el mínimo; es por los datos de ejemplo.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · sin botón en Inicio

- Comentario de Italo: se sacó el botón "Ir a la sesión de hoy" del Inicio. La acción `goSesion` queda sin uso.
- Otro comentario: "¿Cómo se calcula?" pasó de la tarjeta Cumplimiento al final de la tarjeta "Tus entrenamientos".

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · calendario por días del plan y puntaje por músculo

- Comentario de Italo: que el calendario no muestre todos los días de la semana sino los días del plan, y una opción de puntaje por grupo muscular.
- Calendario: ahora cada fila es un día del plan ("D1 Pecho", "D2 Espalda", "D3 Pierna"; la etiqueta es la primera parte del nombre de la rutina) y cada columna una semana. El cuadrito se pinta si esa rutina se hizo esa semana, más fuerte mientras más completa; vacío si no se hizo. Debajo sigue la barra de puntaje semanal.
- Cumplimiento con selector **General / Por músculo**. Por músculo: series duras de la semana (principal 1, secundario 0,5) sobre el mínimo semanal de `META`, de 0 a 100, ordenado de mayor a menor, verde/ámbar/rojo.
- Código: `musSemana`, `S.cumpMode`, filas del calendario según `CUMP.dias` rutinas.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · puntaje de cumplimiento en Inicio

- Comentario de Italo: el calendario solo no lo convence; propone un puntaje de cumplimiento por días, intensidad, series. Propuesta hecha en el prototipo (pesos por confirmar):
  - **Semana, de 0 a 100**: Días 40 (entrenamientos sobre 3 por semana) + Series 40 (series hechas sobre las planificadas en las 3 rutinas) + Esfuerzo 20 (parte de las series en el RIR pedido).
  - **Sesión**: 70 por series hechas + 30 por esfuerzo. El cuadrito del calendario se pinta más fuerte mientras más completa la sesión.
  - Tarjeta "Cumplimiento" con anillo, desglose y promedio de 4 semanas completas. Bajo el calendario, una barra por semana (verde ≥80, ámbar 60-79, rojo <60); tocarla cambia la semana mostrada.
- Código: `CUMP` (pesos), `cumpSemana`, `ptsSesion`, `nivel`; `HIST` ahora trae `sd` (series hechas) y `ri` (en RIR) de ejemplo. Se sacó el color por rutina y el resumen anterior (30 días, por semana, racha).
- Pendiente: que Italo confirme o ajuste los pesos y la meta de días; recién ahí pasa a `DECISIONES.md`.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · calendario compacto

- Comentario de Italo: el calendario del Inicio, más compacto, con cuadritos chicos. Ahora es una grilla de cuadritos de 14 px (columnas = semanas, filas = lunes a domingo, mes arriba), sin números, últimas 12 semanas. Se mantiene el color por rutina, tocar un cuadrito para ver el día y el resumen. Historial de ejemplo extendido a septiembre.
- Acuerdo con el hilo "Planificar app personal de gimnasio": este hilo atiende los comentarios del prototipo sobre inicio de rutinas, Inicio/calendario y nombres de pestañas; ese hilo, todo lo de la tarjeta de sesión.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · pestaña Inicio con calendario

- Pedido de Italo: página de **Inicio** (primera pestaña, la que abre la app) con un calendario de los días entrenados. Muestra las últimas 8 semanas (lunes a domingo), cada día entrenado pintado según la rutina (Día 1, 2, 3), hoy marcado; al tocar un día dice qué rutina fue. Abajo: entrenamientos de los últimos 30 días, promedio por semana y semanas seguidas. Botón "Ir a la sesión de hoy".
- Pestañas ahora: Inicio / Sesión / Semana / Editar / Esfuerzo.
- Código: `HOY`, `HIST` (historial de ejemplo, la rutina sale de la rotación), `viewInicioApp`, acciones `calDay` y `goSesion`. Las fechas son de 2023 para que "jueves 23 nov" calce con el día de la semana.
- Pendiente: Italo le agregará más cosas al Inicio. En la PWA real el historial sale de las sesiones guardadas.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · pestaña Rutina pasa a llamarse Sesión

- Italo pidió en un comentario del prototipo cambiar el nombre de la pestaña "Rutina" a **"Sesión"**. Antes: Rutina / Semana / Editar / Esfuerzo. Ahora: Sesión / Semana / Editar / Esfuerzo. La clave interna sigue siendo `hoy`. Actualizado en `DECISIONES.md`.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · inicio de la pestaña Rutina

- Pedido de Italo: al entrar a **Rutina** aparece primero un inicio para elegir qué rutina hacer. Arriba, destacada, **la que toca** según la rotación (Día 1 → 2 → 3 → 1), con músculos, ejercicios, minutos estimados y última vez; abajo **las demás** para elegir cualquiera; botón **+ Crear rutina**. Cada una tiene **Editar**.
- En la sesión hay un "‹ Rutinas" para volver; si ya empezaste, la rutina aparece **En curso** y el botón dice **Seguir**. Tocar la pestaña Rutina estando en la sesión también vuelve al inicio.
- **Editar** ahora cambia de verdad entre rutinas (chips Día 1, Día 2…, "+ Nueva"), con nombre de rutina editable y "Eliminar rutina". Editar otra rutina no borra la sesión de hoy.
- Código: `RUT` (rutinas con sus `slots`), `DAY` pasó a `let` y apunta a la rutina que se mira (`useDay`), `nextRut`, `rutMins`, `viewInicio`, acciones `home`, `rutGo`, `rutEdit`, `rutNew`, `rutDel`. Ejemplos nuevos: Día 2 Espalda · Bíceps y Día 3 Pierna.
- Pendiente: en el prototipo la rotación no avanza sola (no hay "terminar sesión"); en la PWA real debe avanzar al terminar la rutina. Reordenar rutinas en la rotación tampoco está.

## 2026-11-25 · Claude (hilo "Rediseñar mapa de calor muscular") · nuevo muñeco del mapa de calor

- Muñeco nuevo según el modelo de Italo: figura musculosa de frente y espalda, piel durazno `#F6CBA8` con contorno café `#B5714A`, cada músculo como región propia (`bodyFigure`, `FRONT`, `BACK`; `REGION_GRUPO` dice qué grupo de la app pinta cada región). Incluye abdomen, oblicuos, antebrazo, lumbar y aductores aunque el prototipo aún no los mide.
- Pedidos de Italo en comentarios: sin series hechas, los músculos que tocan hoy solo llevan borde rojo suave (`#D2604E`) y el relleno pasa de piel a rojo según el avance; muñeco del encabezado sin recuadro.
- Tema claro fijo: se quitó el `@media (prefers-color-scheme: dark)`; el oscuro queda solo con `data-theme="dark"`.
- Todo esto ya está en `main` (llegó vía `ly2hj8` y la versión publicada). Nada pendiente de este hilo.

## 2026-11-25 · Claude (hilo "Ordenar repo y documentar para IA") · repo ordenado en `main`

- Se creó `main` juntando el prototipo (rama `claude/project-thread-ly2hj8`, idéntico a la versión publicada) y los datos de ejercicios (rama `claude/project-thread-cj030d`). La rama `claude/project-thread-j37w1e` no se fusionó: su contenido ya estaba superado por `ly2hj8`.
- Documentación con el mismo esquema que los otros repos de Italo (Abby, Balance_SSCC): `REGLAS.md`, `DECISIONES.md`, `AGENTS.md` (+ `CLAUDE.md`), `MAPA.md`, esta bitácora y `ROADMAP.md`.
- Scripts nuevos: `scripts/sincronizar.sh` y `scripts/verificar.sh`.
- Se sumaron los requisitos originales (`docs/contexto-app-entrenamiento.md`, sin la rutina ni las metas personales) y el prototipo del generador de íconos (`herramientas/iconos/`).
- Las entradas de abajo se reconstruyeron de la historia del proyecto para que la bitácora parta completa.
- Pendiente: los de arriba (rama por defecto, visibilidad del repo).

## 2026-11-25 · Claude (hilo "Rediseñar mapa de calor muscular") · muñeco nuevo

- Figura musculosa frente y espalda según el modelo de Italo; músculos de hoy parten solo con borde y se pintan con el avance; sin recuadro en el encabezado. Captura en `docs/img/mapa-calor.png`. (commits `809e196`…`ba2cc77`)

## 2026-11-25 · Claude (hilo "Planificar app personal de gimnasio") · mejoras del prototipo

- Tema claro fijo. Técnica por ejercicio (tres puntitos), drop sets, biseries, descanso con barra y ±15 s, agregar ejercicio entre slots, deslizar para borrar que sigue al dedo, sin mensaje cuando la serie sale bien. (commits `3e90675`…`a03d029`)

## 2026-11-25 · Claude (hilo de íconos) · íconos e imágenes

- Prototipo de íconos propios: fotos de free-exercise-db → MediaPipe Pose → ángulos → SVG plano → GIF de 2 cuadros. MediaPipe falla en poses acostadas y con brazos tras la nuca; se corrige con reglas por ejercicio. Código en `herramientas/iconos/`, muestra en `docs/img/iconos-muestra.png`.
- Cotización: Gymvisual ~USD 0,75 c/u desde 10 (150 ≈ USD 112, perpetua, falta confirmar permiso de edición/IA); exerciseimages.com USD 169 pago único, permite modificar. WorkoutLabs, RepDB y Exercise Animatic prohíben usarlas como input de IA.

## 2026-11-24 · Claude · regla de progresión nueva

- Italo reemplazó "todas las series al tope" por la regla de la última serie con RIR 1-2 (detalle en `DECISIONES.md`). El prototipo la aplica en `plan()` / `progressionNote()`.

## 2026-11-24 · Claude (hilo "Reunir base de datos de ejercicios") · lista de 150 ejercicios

- `data/iconos/lista-150-ejercicios.csv`: 56 del catálogo + 94 comunes, con fotos de referencia verificadas. Sin foto en free-exercise-db: elevaciones laterales en máquina, hip thrust en máquina, sentadilla péndulo. Italo prueba hacer los íconos con ChatGPT usando esas fotos solo como referencia de postura. (commits `f2205da`, `82beb0f`)

## 2026-11-24 · Claude (hilo "Planificar app personal de gimnasio") · ajustes de UI

- Encabezado fijo con cronómetro y muñeco, slots abiertos por defecto, mantener apretado para mover, "Detalles" discreto, fotos animadas, kg/lb por slot. (commits `11be03d`…`678ceae`)

## 2026-11-23 · Claude (hilo "Reunir base de datos de ejercicios") · fuentes de datos

- Catálogo curado de 57 ejercicios, copia de free-exercise-db, texto de openGym (5.632 ejercicios en español, sin imágenes), validador. Evaluación completa en `docs/fuentes-de-datos.md`. A pedido de Italo se sacaron su rutina y sus metas de los datos. (commits `2b927f2`, `ca4a8db`, `ec42726`)

## 2026-11-23 · Claude (hilo "Planificar app personal de gimnasio") · stack y prototipo

- Italo delegó el stack: HTML/JS PWA + Google Sheets/Apps Script + Cloudflare Pages. Se hizo primero un prototipo interactivo para ver cómo se usa antes del código definitivo, con editor de rutina. (commits `ac422fb`, `e57a7db`)
