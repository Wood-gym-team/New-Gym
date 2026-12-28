# AGENTS.md · cómo se trabaja en este repo

> Para cualquier IA (Claude, ChatGPT, Codex, Cursor) o persona que llegue. Documento vivo: si descubres algo que la próxima sesión necesita saber, agrégalo antes de cerrar.

## 0. Orden de lectura

1. **`REGLAS.md`**, entero. Obligatorio.
2. **`DECISIONES.md`**, entero. Lo vigente.
3. **`BITACORA.md`**: "En curso", "Pendientes abiertos" y las últimas entradas.
4. **`MAPA.md`**: dónde está cada cosa.
5. Abre completo **solo el archivo que vas a modificar**. No abras vecinos "para tener contexto".

## 1. Qué es

App personal de gimnasio en español. Resuelve: alternativa equivalente al toque cuando una máquina está ocupada (slots con A/B/C), series duras por músculo en la semana, y cuándo subir peso. Requisitos originales en `docs/contexto-app-entrenamiento.md`; lo vigente en `DECISIONES.md`.

**Estado (2026-12-25):** la app está en `app/` (361 ejercicios con animación propia y registro en Supabase) y se publica en GitHub Pages desde `main`. Lo que falta está en `docs/auditoria.md`. `prototipo/` queda como referencia de UI. Ver `ROADMAP.md`.

## 2. Cómo se entregan los cambios

- Rama propia desde `main` → `bash scripts/verificar.sh` en `TODO OK` → PR a `main` → fusionar (GitHub borra la rama solo). `main` está protegida: no acepta push directo.
- El PR dice su intención (plantilla en `.github/pull_request_template.md`), y antes de juntar trabajos se lee la de ambos: `REGLAS.md` 16 a 19.
- Commits en español, cortos ("Agrega…", "Corrige…"). Si no eres Claude, prefijo con tu nombre (`codex:`, `chatgpt:`).
- Si eres un hilo de Claude en el proyecto "App GYM": tu rama de trabajo es la que te asignó la sesión; igual sale de `main` y vuelve a `main`.
- **Si eres Codex en la web**: tu clon no se actualiza solo. Corre `bash scripts/sincronizar.sh` al empezar **cada turno**.

## 3. Convenciones

- **La base es la ciencia** (Franco, 2026-12-28): nada sobre entrenar se inventa ni se estima; sale de un estudio o un libro reconocido, abierto y anotado. Si no hay, se busca en internet y vale Jeff Nippard. `REGLAS.md` 20 a 24 y `docs/ciencia.md`.
- **Todo en español**: UI, comentarios, commits, docs. Lenguaje simple, sin jerga, pensando también en principiantes.
- **Celular primero**: una columna de máx. 480 px, operable con el pulgar.
- **Carbón por defecto** (Italo, 2026-12-23), con **Vidrio y luz de estudio** (Franco, 2026-12-25, hasta que se decida el fondo definitivo). La paleta se elige en Cuenta → Opciones de diseño. La preferencia queda en el dispositivo.
- **El prototipo es un archivo único a propósito** (se publica tal cual como página). Todo inline, sin dependencias externas salvo Google Fonts.
- Colores como variables CSS en `:root` (`--accent`, `--ok`, `--bad`, `--heat-0/1`…). No metas colores sueltos.
- Letra y espacios también son variables (`--t-…` y `--e1` a `--e5`, 2026-12-24): 7 tamaños y 5 espacios, nada suelto. Lo revisa `verificar.sh`.
- Después de tocar `data/`, `python3 scripts/validar_datos.py`.
- La PWA real va en una carpeta nueva `app/` (no reemplaza a `prototipo/`, que queda como referencia de UI).
- **Para hablar o trabajar de frontend se usa siempre la skill `ui-ux-pro-max`** (Franco, 2026-12-26). Está en `.claude/skills/ui-ux-pro-max/`: Claude la carga sola; otra IA lee su `SKILL.md`. Se busca con `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "touch target size" --domain ux`, y sus listas de control están en `references/`. Da reglas generales: si una choca con `DECISIONES.md`, manda `DECISIONES.md` (por ejemplo, sugiere Barlow Condensed, que se sacó el 2026-12-24).

## 4. Trampas conocidas

| Trampa | Regla |
|---|---|
| La línea `const IMG = {...}` del prototipo pesa ~270 KB | No la leas ni la pegues entera. Búscala por nombre o edita con un script. |
| El prototipo no usa `data/` | Sus `EX` y `DAY` son ejemplos. La PWA real tiene que leer `data/ejercicios.json` y `data/musculos.json`. |
| `docs/contexto-app-entrenamiento.md` tiene la regla de progresión vieja | Manda `DECISIONES.md` (regla del 2026-11-24). |
| `app/muneco.js` depende de la silueta del WebP | Las coordenadas identifican las regiones separadas por transparencia en `app/mapa-muscular-madera-dorada.webp`. Si cambia la imagen, revisa cada región sobre fondos claro y oscuro y con carga. |
| Un botón nuevo (`data-a="algo"`) va en la tabla `…_ACC` del archivo de su pantalla (2026-12-24) | No en `act()`. Es una función `algo(v, si)`: `v` es `data-v` y `si`, el ejercicio activo. No llames a `render()`: `act()` guarda y dibuja al volver (menos en `CUENTA_ACC`, `COM_ACC` y `NOTAS_ACC`: ahí `act()` vuelve antes y cada función sí llama a `render()`). Si llama a otro botón con `act(…)`, termina en `return true`. Una tabla nueva se agrega en `BOTONES`. `probar_app.cjs` avisa si un botón no tiene función o si un nombre se repite. |
| `app/catalogo.js` es generado | Si cambias `data/`, corre `python3 scripts/armar_catalogo.py`. No lo edites a mano. |
| Sustitutos (`data/sustitutos.json`, 2026-12-27) | Un ejercicio nuevo va en una sola familia, si no `validar_datos.py` falla. Si usa la misma máquina que otro, súmalo a `mismo_puesto`. La ventana de sustitutos es una sola, `cambiaSheet` (`app/sesion.js`): sirve a la sesión, la guiada y Editar rutina (`S.edSheet`). Si la cambias, míralas las tres. No uses `pat` para decidir si dos ejercicios son equivalentes: usa la familia (`EX[id].g`). El orden y su explicación salen de lo mismo (`ordenPar`, `movCambia` y `musCuenta`), sin porcentaje: si agregas una diferencia, ponle su frase en `CAMBIO_TXT` (`app/porque.js`). En `data/estudios.json` solo va un estudio que hayas abierto y leído, con el número de cada ejercicio tal cual sale ahí. |
| Números de entrenamiento (`ciencia/numeros.json`, 2026-12-28) | Si cambias o agregas uno, anótalo ahí con su fuente y corre `python3 scripts/ciencia.py armar`; si no, `verificar.sh` falla. El máximo estimado sale solo de `maxEstimado` (`app/ciencia.js`) y es `null` sin RIR. |
| Temporada y lugares (`app/temporada.js`, 2026-12-28) | El ejercicio de hoy es `exIdOf(si)`, nunca `d.alts[…]`: `S.hoyEx` puede tener otro por el lugar. El rango es `rangoDe(d, id)`, no `d.reps`. La meta de una semana es `META[m][0] * semMeta(lunes)` y las series, `serSem(n)`. En una semana que no es normal no hay pendientes. `liv` en un ejercicio de la rutina: se armó sin equipo y su rango llega a 40 (`rangoLugar`). Las semanas anteriores a `GLU_DESDE` miden glúteos e isquios juntos. |
| Filtros para elegir ejercicios (`app/filtros.js`, 2026-12-28) | Toda lista donde se elige un ejercicio lleva `filBoton()` y `filPuestos()` y pasa cada uno por `filOk(id)`. El equipo sale de `FIL_EQ`; si un ejercicio nuevo no usa equipo, ponlo en `data/filtros.json` (`validar_datos.py` avisa) y, si pide banco, también en `banco`. `S.exMus` y `S.pkMus` son listas. Con los filtros abiertos la lista de atrás no se rehace (`filCongela`). |
| Íconos y logo de `app/iconos/` (2026-12-28) | Los arma `python3 scripts/armar_logo.py` desde `disenos/logo/oficial/`; no los edites a mano. Si cambia un ícono de instalar, sube su `?v=` en `app/manifest.webmanifest`, `app/index.html` y `scripts/artefacto/armar.py`: con la misma dirección, Chrome no lo cambia en las apps ya instaladas. |
| `app/index.html` nació del prototipo | Los cambios de UI se hacen en `app/`; el prototipo ya no es la app. |
| Hay una versión publicada de la app (artifact de Claude "Woodgym", antes "Slot · App de gimnasio") | Desde el 2026-11-30 muestra la app de `app/`, no el prototipo. Se arma con `python3 scripts/artefacto/armar.py` (fotos dentro, datos de ejemplo, sin Supabase). Lee la versión publicada antes de republicar: Italo puede haberla comentado o cambiado. |
| Textos de cómo se hace cada ejercicio | Son propios (`pasos` en `data/ejercicios.json`). No copies ni parafrasees textos de otras apps o bases (openGym es AGPL, se sacó el 2026-12-09). |
| Ejercicios en movimiento en `app/mov/` (2026-12-25) | `IMG[id]` es el cuadro quieto (`<id>.webp`, listas y tarjetas) y `exMov(id)` la animación (`<id>.avif`). Salen de `herramientas/muneco-3d/`; si agregas un ejercicio, dibújale los dos (`validar_datos.py` avisa si falta). El celular guarda cada archivo para siempre: si vuelves a dibujar uno ya publicado, `para_app.py` le sube el `dibujo` en `data/ejercicios.json` para que lo pida de nuevo; usa siempre `movDe(id, tipo)` y no escribas la dirección a mano. `app/fotos/` ya no se usa. |
| La letra es una sola, Google Sans (`app/fuentes/google-sans.woff2`, 2026-12-24) | Trae grosores de 400 a 700. Es más alta que las de antes: con `overflow: hidden` usa `line-height` de 1,25 o más, si no corta las tildes. No trae ▲ ▼ ✓ ✕ ★ ⇅: los pone la letra del celular. Todo campo lleva 16 px o más (con menos, el iPhone acerca la pantalla solo). Lo revisa `probar_app.cjs` en 320 px. |
| Recuadros de Inicio en su página (`S.pag`, `pagInicio`, 2026-12-21) | Fuerza, Cumplimiento, Músculos y Metas abren una página como Editar rutina, sin vidrio ni animación. Página nueva: agrégala a `PAGINAS`. |
| El acabado liso va al final de los estilos de `app/index.html` (2026-12-24) | Pisa reglas de más arriba (vidrio, contornos, mayúsculas). Si un cambio de estilo no se nota, mira primero ese bloque. `--line` es suave: lo que se escribe usa `--linea-campo`. Un solo `.btn.primary` por pantalla. |
| El acabado Vidrio (`data-acabado="vidrio"`) va en su bloque, después del liso (2026-12-24) | Ahí, dentro de `main.app`, `--surface` es translúcido: algo que tapa a otra cosa (se arrastra, se desliza, va pegado arriba) necesita `--entero` en ese bloque. No le pongas desenfoque a la sesión ni a Editar rutina: ahí el relleno va más firme, y lo que quede directo sobre el fondo también lo necesita (si no, los listones se asoman detrás del texto). Una tarjeta con desenfoque no puede llevar adentro nada fijo ni menús que salgan de ella. |
| Los fondos de `app/fondos/` quedan guardados en el celular (2026-12-25) | Los dibuja `scripts/dibujar_fondos.py`. Si cambias uno ya publicado, cámbiale también el nombre: el celular no vuelve a pedir el mismo archivo. Un color nuevo necesita sus dos imágenes (`tablillas-…`, que son los listones, y `ondas-…`), sus `--f-listones` y `--f-ondas` y, si es oscuro, su tono `madera` en `TEMAS`: lo usan la franja de la hora y los encabezados sólidos. |
| Editar rutina es una página (`edPagina`, 2026-12-21) | No hay animaciones ni vidrio ahí a propósito: en el Android de Italo cada capa nueva hacía destellar o dejar blancos. Pruébalo en Android antes de agregarle efectos. |
| `render()` y `renderFondo()` (2026-12-22) | `render()` rehace toda la pantalla: úsalo para lo que toca la persona. Lo que llega solo (sincronización, cargas de la nube) usa `renderFondo()`: espera a que no haya un dedo en la pantalla, no toca nada si quedaría igual y conserva el desplazamiento. |
| Pruebas de la app (2026-12-22) | Si tocas `app/`, corre `node scripts/pruebas/probar_app.cjs` (necesita Playwright; un texto al final filtra por nombre). Si corriges un error de uso, agrega ahí su prueba. Dibuja la letra redondeada a píxeles enteros, como la máquina de GitHub: ocupa un poco más. Si mides un ancho por tu cuenta, abre Chrome con `--font-render-hinting=full` o dará de menos. Si cambias tamaños o espacios, `node scripts/pruebas/revisar_cortes.cjs` compara unas 60 pantallas con `main` en 4 anchos. |
| Los títulos de la tabla de series van pegados arriba (`.setlist .sl-h`, 2026-12-28) | Se pegan a `--cab-alto`, lo que mide el encabezado (`seguirCab`). No le pongas `overflow: hidden`, `auto` ni `scroll` a `.setlist`, a la tarjeta ni a `main`: dejan de pegarse. Para recortar, `overflow: clip`. |
| Minutos y tiempos (`app/ritmo.js`, 2026-12-26) | No sumes minutos con números fijos: usa `serMins(d, n, hechas)` y `cambioMins()`, que ya traen lo aprendido. Se recalcula solo cuando cambia `HISTORIA` (se reemplaza entera, no se modifica). |
| Peso en los ejercicios con `carga_cuerpo` (dominadas, fondos, muscle-up; 2026-12-25) | `usaCuerpo(id)`: 0 es solo el cuerpo, positivo lastre y negativo ayuda. La nube no acepta negativos: `app/datos/remoto.js` los guarda aparte. No muestres el peso con `fmt`: usa `conSigno` o `pesoCuerpoTxt`. `S.pre[…].falta` = eligió banda o lastre y aún no anota los kilos. |
| Peso y RIR sin anotar (2026-12-27) | `S.draft.rir` y `S.draft.w` pueden venir en `null`: falta anotarlos, y `marcarSerie` los pide. No los completes con 2 ni con 0. Para el % en vivo usa `pctVivo`, no `pctSerie`. En una prueba, `marcar(pg, …)` ya los pone; si marcas a mano, anótalos antes o un `while (!isDone(…))` no termina nunca. Una casilla nueva de la serie usa `casillaVal` y `malHtml`, y sus límites salen de `fueraDeRango`. |
| Ejercicios por tiempo (`por_tiempo`, `app/segundos.js`; 2026-12-26) | Los segundos van en `reps` con `rir` vacío. **El RIR vacío es lo que dice que son segundos**: una serie vieja, con RIR, son repeticiones. Usa `serieEnSeg(id, rir)`, pásale el RIR a `serieTxt` y `kilosMovidos`, y no completes el RIR con 2 en estos ejercicios. La meta sale de `rangoDe(slot, id)`, no de `slot.reps`: está en `slot.seg`, aparte, porque A, B y C pueden ser de distinto tipo. |
| Permisos de la base (2026-12-22) | Un cambio de la base va en `supabase/cambios/NNNN-nombre.sql` y también en `supabase/esquema.sql` (ver `supabase/cambios/LEEME.md`). Después corre `bash scripts/pruebas/probar_permisos.sh` y agrega en `permisos.sql` lo que la tabla nueva no debe dejar hacer. En Supabase toda tabla nueva nace abierta: hay que cerrarla. |
| `app/errores.js` (2026-12-22) | Anota solo fallas, sin datos personales: `limpiar` quita lo que va entre comillas, correos, direcciones y números. No le agregues el usuario ni lo que anotó. |
| `app/cuenta.js`, `progreso.js`, `rachas.js`, `inicio.js`, `ejercicios.js`, `filtros.js`, `comodin.js`, `rutinas-base.js`, `semana.js`, `editar-rutina.js`, `porque.js`, `sesion.js`, `ritmo.js`, `reloj.js`, `segundos.js`, `resumen.js`, `notas.js`, `guardar.js`, `marcar.js`, `arrastrar.js` y `burbuja.js` (2026-12-23, partes fuera de `index.html`) | Comparten nombres con `index.html`, pero se cargan antes (salvo `marcar.js`, `arrastrar.js` y `burbuja.js`, que van después y en ese orden porque registran toques): usa `S`, `DB`, etc. solo dentro de funciones. Un archivo nuevo va también en `BASE` de `app/sw.js` y en `scripts/artefacto/armar.py`, y se enlaza con `?v=__VERSION__`. |
| Marcar una serie cambia solo partes de la pantalla (`cambiarPartes`, 2026-12-23) | Solo al marcar (`render.parcial`). El resto rehace todo a propósito: arrastrar y deslizar cuentan con eso para volver a su lugar. |
| Al tocar un botón, si solo cambia una ventana, lo de atrás no se rehace (`cambiarVentanas`, 2026-12-24) | Si cambias a mano algo de la pantalla de atrás (clases, texto, atributos) sin pasar por el estado, no cuentes con que abrir o cerrar una ventana lo borre. Tras un gesto sí se rehace todo. Una ventana nueva va después de las pestañas en `render()`, en `ventanas`. Las ventanas de más abajo que no cambian tampoco se rehacen. Si una ventana larga pierde su lugar al tocar algo adentro, agrégala a `HOJAS_FIJAS`. |
| La sesión en curso guarda todo por número de ejercicio (`S.logs[].si`, `S.alt`, `S.view`…) | Si algo cambia los ejercicios o las opciones de la rutina en curso, esos números hay que recolocarlos: `calzarSesion` cuando llega distinta de la nube, `correrSesion` cuando se quita uno en la app (2026-12-24). Si agregas algo por número de ejercicio, súmalo a `correrSesion`. |
| Con algo levantado (`ARRASTRANDO`: `.dragging`, `.alt-fant`, `.sem-fant`) `render()` no redibuja (2026-12-24) | Al soltar, saca esa marca **antes** de llamar a `render()`. Un arrastre nuevo usa una de esas clases (o agrégala a `ARRASTRANDO`): así `limpiarArrastre()` lo suelta si queda a medias. Si no, la app queda congelada. |
| Ajustes de la persona (`juntarAjustes`, 2026-12-23) | Es una sola fila, pero se junta dato por dato con la nube antes de subir. Guarda solo lo que cambió: `DB.ajustes.guardar({ clave: valor })`. |
| Días como número en `app/rachas.js` (`diaNum`, `numDia`, `lunesNum`; 2026-12-26) | Son días enteros desde 1970. Para sumar o comparar días usa eso y no `setDate` ni horas: en Chile el cambio de hora se salta la medianoche. `HIST` trae solo 12 semanas; toda la historia por día está en `ACTIV`. |
| Cumplimiento en Inicio y en Progreso (`cumpDatos(semana, cuántas)`, 2026-12-26) | Inicio pide siempre la semana actual, `cumpDatos(11, 1)`; sin nada, usa la que se eligió en Progreso (`S.calWeek`, `S.cumpRange`). El color sale de `nivelSemanas`, que devuelve `curso` o `antes` para las semanas que no se juzgan: si agregas un lugar que lo usa, contempla las dos. |
| El muñeco 3D va solo en Inicio (`app/muneco-3d.js`, 2026-12-26) | Los demás son el dibujado (`app/muneco.js`). `ZONAS` va en el mismo orden que en `herramientas/muneco-3d/mapa.py`: si cambia uno, cambia el otro. El ángulo no está en `S`: vive en el archivo y vuelve al frente al salir de Inicio. Si no hay WebGL se muestra el dibujado: pruébalo también así. El de mujer sale de `mapa.py mujer`, que pone solo la marca `?v=` en `ARCHIVO_MUJER`; si se rearma `muneco-3d-datos.js`, rearma también ese, porque usa sus caras y sus zonas. |
| Versión mujer del muñeco (`herramientas/muneco-3d/mujer.py`, 2026-12-26) | Sale del cuerpo de Italo: cada cara de él son 4 de ella, seguidas, con el mismo esqueleto y las mismas zonas de músculos. Si se rearma el de él, se rearma también el de ella: `ropa.py`, `mujer.py` y `ropa.py mujer`, en ese orden. Sus `.npz` no van al repo. Un cambio en `ropa.py`, `pose.py`, `escena.py` o en una postura se prueba con los dos cuerpos (`CUERPO=mujer` delante del comando). Si a ella no le calza, `segun(el, ella)` da un valor a cada uno. |
| El muñeco mujer se ve solo si la persona es mujer (`ELLA`, `ponerPerfil`; 2026-12-26) | `S.perfil` se cambia siempre con `ponerPerfil(perfil)`: ahí cambian los dibujos y el muñeco de Inicio. Los ejercicios con su versión llevan `mujer` en `data/ejercicios.json` (es `mj` en el catálogo) y sus archivos van en `app/mov/mujer/`: `validar_datos.py` avisa si no calzan. `IMG[id]` cambia al vuelo: no lo guardes aparte. Quien no es mujer no baja nada de ella: no pongas esos archivos en `BASE`. |
| `app/muneco.js` calcula en un hilo aparte | `definirRegiones` y `calcular` se copian como texto al hilo: no pueden usar nada de afuera de ellas. |
| `app/sw.js` entrega la copia guardada (2026-12-22) | Un archivo nuevo que la app necesita para abrir va en `BASE`. Los de `BASE` solo cambian en el celular al publicar una versión nueva, y si falta uno la versión no se instala. |
| `app/privacidad.html` copia los colores de los temas (2026-12-22) | Si cambias o agregas un tema en `app/index.html`, copia sus colores también ahí. |
| `lista-150-ejercicios.csv` lleva BOM | Consérvalo, si no Excel muestra mal los acentos. |
| El repo es público | Nada personal ni secreto. |

## 5. Vocabulario

- **Slot**: hueco de la rutina definido por patrón de movimiento, con 3 alternativas A/B/C. Es una palabra del código: en pantalla se dice «ejercicio» y «reemplazo», sin letras (Franco, 2026-12-27).
- **RIR**: repeticiones en reserva. RIR 0 = fallo.
- **Compuesto / aislado**: varias articulaciones (sentadilla, remo) vs. un músculo (curl, laterales).
- **Serie dura**: a RIR 0-3, la que cuenta para el volumen.
- **Conteo ponderado**: principal suma 1, secundario 0,5.
- **Día 4 de rescate**: día flexible que completa lo que faltó en la semana.
- **Biserie**: dos slots seguidos sin descanso entre ellos. **Drop set**: bajar el peso y seguir en la misma serie.
