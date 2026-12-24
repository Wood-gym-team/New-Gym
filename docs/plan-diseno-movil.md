# Plan: que Woodgym se vea profesional y pensada para el celular

> Pedido de Franco del 2026-12-24, para trabajarlo **en una conversación nueva**. Este archivo trae todo el contexto: no hace falta la conversación anterior. Antes, `REGLAS.md` y `AGENTS.md`, como siempre.

## 1. Lo que pidió Franco

> «Encuentro que las letras tienen mucho zoom o las cosas tienen mucho zoom. No encuentro que esté tan adaptada a mobile first. Y también la letra, yo quiero que sea Google Sans o algo así. (…) La letra también está muy de novato, muy de aplicación de novato. Necesito mejorar eso, el frontend y el UX.»

En corto: **menos zoom, más celular, letra Google Sans, aspecto profesional.** No pidió funciones nuevas ni cambiar cómo se usa la app.

## 2. Qué encontré (medido el 2026-12-24, en 390 × 844 con datos de ejemplo)

| Qué | Hoy | Por qué molesta |
|---|---|---|
| Casillas de peso, reps y RIR | Letra de **15 px** en las 48 casillas de una sesión (`.cell`) | El iPhone **acerca la pantalla solo** al tocar un campo de menos de 16 px, y queda acercada. Es la causa más probable del «zoom». Los demás campos ya tienen 16. |
| Letras | **3 a la vez**: Barlow Condensed (títulos y números), Inter (texto) y Open Sans (marca) | Los títulos angostos y muy gruesos son lo que más se ve «de novato». |
| Tamaños de letra | **26 distintos** (8,5; 9,5; 10; 10,5; 11; 11,5; 12; 12,5…) | Nada se ve alineado ni parte del mismo sistema. |
| Entrenar | Un ejercicio de 3 series mide **434 px**; la sesión, casi 4 pantallas | Se ve un ejercicio y un pedazo del otro. |
| Inicio | El muñeco ocupa casi media pantalla; el total, 1,6 pantallas | Lo útil (qué falta esta semana) queda abajo. |
| Carga de letras | 4 archivos, unos **92 KB**, desde Google, y la app espera esa hoja para dibujar | Frena la primera apertura con mala señal. |

Lo que ya está bien: ninguna pantalla se sale de lado (probado en 320, 360 y 390), los bordes del iPhone están cuidados y las zonas de toque ya se agrandaron. **No hay que rehacer la app: hay que ordenar la letra, los tamaños y los espacios.**

Sin comprobar en un iPhone de verdad: el acercamiento de las casillas. Es un comportamiento conocido de Safari, pero aquí solo hay Chrome.

## 3. La letra: Google Sans

- Se puede usar: es libre y gratis desde noviembre de 2025 (licencia SIL OFL, también para uso comercial). No confundir con Product Sans, que sigue siendo solo de Google.
- Un solo archivo de **36 KB** trae todos los grosores de 400 a 700, contra los 92 KB de hoy. Tiene los acentos, la ñ y números del mismo ancho (`tabular-nums`).
- Va **dentro de la app** (`app/fuentes/`), no desde Google: abre más rápido, funciona sin señal y no avisa a Google cada vez.
- La marca WOODGYM es una imagen y no cambia.

## 4. Prueba rápida

Se inyectó `docs/plan-diseno-movil.css` sobre la app, sin tocarla. Es solo para ver la dirección; no es el diseño final ni código para copiar.

| Entrenar | Inicio | Entrenamiento |
|---|---|---|
| ![Sesión, hoy y prueba](img/plan-diseno-sesion.jpg) | ![Inicio, hoy y prueba](img/plan-diseno-inicio.jpg) | ![Entrenamiento, hoy y prueba](img/plan-diseno-entrenamiento.jpg) |

Trampas que ya mostró:

- **Tildes cortadas**: «MIÉRCOLES» y «SÁBADO» quedan sin tilde en las hojas de la semana. `.sem-n` tiene `line-height: 1` con `overflow: hidden`, y Google Sans es más alta. Revisar todo lo que tenga las dos cosas.
- **Textos más anchos**: Google Sans ocupa entre 30 y 40 % más que Barlow Condensed (y casi 5 % menos que Inter). Hay que revisar títulos largos, los días y casillas con `102,5`.
- **Símbolos que no trae**: ▲ ▼ ✓ ✕ ★ ⇅. Usar dibujos (SVG) o dejar la letra del sistema, y mirarlos en iPhone y Android.
- **Reglas repetidas**: la hoja de estilos tiene unas 1.700 líneas y la misma clase aparece en varios lugares (`.cell` en cinco). Cambiar solo la primera no basta.

## 5. Etapas (un PR cada una)

En cada una: fotos de antes y después para Franco. **Desde el 2026-12-24 Franco pidió hacer todas las etapas fusionando cada una a `main` apenas esté lista**, sin esperar su visto bueno (antes sí se esperaba). Siguen pidiendo acuerdo las cosas de Italo del punto 7.

1. **Letra y zoom.** (Hecha el 2026-12-24, PR 207; ver «Etapa 1» abajo.) `.cell` a 16 px. Google Sans dentro de la app, con su licencia, en `--display` y `--body`; fuera Barlow, Inter y el enlace a Google. Actualizar la lista de `app/sw.js`, `scripts/artefacto/armar.py` si hace falta y las páginas `app/privacidad.html` y `app/autorizar.html`, que hoy usan la letra del sistema. Arreglar tildes y textos cortados.
2. **Medidas.** (Hecha el 2026-12-24; ver «Etapa 2» abajo.) Pasar de 26 tamaños a 7 (abajo) y a espacios de 4, 8, 12, 16 y 24, como variables en `:root`. Es la base de todo lo que sigue.
3. **Entrenar** (hecha el 2026-12-24; ver «Etapa 3» abajo; la pantalla que más se usa). Meta: que se vean casi dos ejercicios. Ideas: `kg`, `reps` y `RIR` una sola vez en la cabecera y no en cada fila, «Última vez» en una línea, encabezado y «Guíame en esta sesión» más bajos. Mostrar dos propuestas en imagen antes de programar.
4. **Inicio.** (Hecha el 2026-12-24; ver «Etapa 4» abajo.) Muñeco más chico y lo que falta de la semana más arriba.
5. **Entrenamiento, ejercicios, ficha y Editar rutina.** (Hecha el 2026-12-24; ver «Etapa 5» abajo.)
6. **Progreso, Cuenta, entrada y todas las ventanas.** (Hecha el 2026-12-24; ver «Etapa 6» abajo.)
7. **Repaso final** en celulares reales, con los cinco temas. (Temas listos el 2026-12-24; ver «Etapa 7» abajo. Falta probar en celulares reales.)

Tamaños propuestos (para ajustar en la etapa 2 mirando el resultado):

| Uso | Tamaño | Grosor |
|---|---|---|
| Número destacado | 24 | 600 |
| Título de página | 18 | 600 |
| Título de tarjeta · casillas | 16 | 600 · 500 |
| Texto y botones | 14 | 400 · 600 |
| Texto secundario, pestañas | 12 | 400 · 500 |
| Etiquetas | 11 | 500 |
| Rótulos de gráficos | 10 | 500 |

### Etapa 1: cómo quedó

![Antes y después](img/diseno-etapa1.jpg)

- 0 de 48 casillas bajo 16 px. También estaban en 14 las del drop set. Una sola letra, 36 KB, dentro de la app.
- Como Google Sans es cerca de un tercio más ancha que Barlow, dejar los mismos tamaños habría agrandado todo. Las reglas que usaban Barlow pasaron de una vez a los tamaños de la tabla. Quedan para la etapa 2 los textos que usaban Inter, y dos números en 32 px: el de Progreso abierto (antes 44) y el de Tiempo de descanso (antes 38).
- El alto casi no cambia todavía (el primer ejercicio sigue en 434 px): lo compacto llega con las etapas 2 y 3.
- Existe una variante con un dibujo especial para letra chica (55 KB). Casi no se nota la diferencia: se dejó la de 36 KB.

### Etapa 2: cómo quedó

![Antes y después](img/diseno-etapa2.jpg)

- 7 tamaños de letra (`--t-numero`, `--t-pagina`, `--t-tarjeta`, `--t-texto`, `--t-chico`, `--t-etiqueta`, `--t-grafico`) y 5 espacios (`--e1` a `--e5`) en `:root`. `verificar.sh` falla si alguien mete un tamaño suelto. Los ajustes de 1 a 3 px quedaron a mano.
- Grosores: 400, 500 y 600. Ya no hay 700.
- Encabezados de 57 a 48 px, con los mismos íconos un poco más chicos.
- Baja el alto de todas las pantallas entre 2 y 4 %. Ninguna zona de toque bajó de 44 px por este cambio.

### Etapa 3: cómo quedó

![Antes y después](img/diseno-etapa3.jpg)

- El primer ejercicio baja de 434 a unos 345 px y la sesión de ejemplo, de 3,9 pantallas a 3,1.
- `kg`, `Reps` y `RIR` van una sola vez, en la cabecera de la tabla. «Última vez» cabe en una línea.
- El nombre del ejercicio pasa a la línea bajo el título, con «Compuesto» o «Aislado» al lado. Si el nombre es largo, esa palabra se esconde: antes que cortar el nombre.
- La casilla se ve de 36 px, pero se abre tocando toda la fila (44): la etiqueta la envuelve.
- «Guíame en esta sesión» es un enlace y el muñeco del encabezado baja de 76 a 52 px.
- No se hicieron las dos propuestas en imagen: Franco pidió ir directo a `main`.

### Etapa 4: cómo quedó

![Antes y después](img/diseno-etapa4.jpg)

- «Faltan N series… unas N por día» sube sobre el muñeco; antes quedaba bajo él, fuera de la primera pantalla.
- Avance de fuerza, Cumplimiento y las filas de Volumen son más bajos. Inicio pasa de 1,6 a 1,45 pantallas.
- **El muñeco** bajó de unos 300 a 200 px de alto en un PR aparte, cuando Italo lo aceptó (dicho por Franco el 2026-12-24). La escala 0–100 % pasó al lado del título. Con eso Inicio queda en 1,3 pantallas y «Volumen de la semana» se asoma en la primera (la foto de arriba es anterior).

### Etapa 5: cómo quedó

![Antes y después](img/diseno-etapa5.jpg)

- **Entrenamiento**: el calendario y las rutinas son más bajos, y «6 ejercicios · ~54 min» va en una línea. Las tres rutinas del ejemplo se ven sin desplazarse. De 1.128 a 1.030 px.
- **¿Qué entrenas hoy?**: caben todas las rutinas del ejemplo sin desplazar la lista.
- **Editar rutina**: fotos 16/9, como en la sesión. Sigue sin vidrio ni animaciones.
- **En 320 px** ya no se cortan «Cambiar», «Isquios y glúteos» ni «16 series ›», que se cortaban desde antes.
- La lista de ejercicios y la ficha no cambian: ya quedaron con las medidas de la etapa 2.

### Etapa 6: cómo quedó

![Antes y después](img/diseno-etapa6.jpg)

- **Páginas con ‹ para volver**: su encabezado mide 48 px, igual que las pestañas (medía 60).
- **Cuenta**: filas y tarjeta de perfil más bajas; «Borrar mi cuenta» ya se ve sin desplazarse. De 1.029 a 937 px.
- **Series por semana**: Pecho, Tríceps y Abdomen no repiten su nombre como título. De 1.374 a 1.269 px.
- **«Ordena tus opciones»**: A, B y C usan todo el ancho; antes quedaban más angostas que el resto de la lista.
- **Aviso para instalar la app** (`app/instalar.js`): usa las medidas de `:root`. `verificar.sh` ahora revisa también los `app/*.js`.
- Progreso, la entrada y las demás ventanas se revisaron una por una y no cambian: Progreso ya cabe en una pantalla y el resto quedó con las medidas de la etapa 2.

### Etapa 7: cómo quedó

![Antes de todo el rediseño y después](img/diseno-final.jpg)

Se comparó la app de antes del rediseño (`93fa007`) con la de ahora, en los cinco temas:

| | Antes | Ahora | Meta |
|---|---|---|---|
| Ejercicio de 3 series | 434 px | ~345 px | 350 o menos |
| Sesión de ejemplo | 3,9 pantallas | 3,1 | 3 o menos |
| Inicio | 1,6 pantallas | 1,3 | 1,3 |
| Entrenamiento | 1.170 px | 1.030 px | |
| Cuenta | 1.066 px | 937 px | |

- **Contraste**: ningún texto lo pierde en las 8 pantallas principales. El único bajo es el nombre del día de hoy en el calendario, que ya venía así.
- **Cortes**: ninguno en 320, 360, 390 y 430 px. En 320 px se corrigieron «Entrenamiento» y «Tren inferior», que se pasaban 1 o 2 px.
- **Velocidad**: abrir pestañas y ventanas tarda lo mismo; dibujar la sesión, un poco menos (de ~104 a ~90 ms con el procesador 4 veces más lento).
- **Falta**: probar en un iPhone y un Android de verdad, sobre todo que tocar una casilla ya no acerque la pantalla.

## 6. Cómo saber que quedó bien

- Ningún campo bajo 16 px. **No** arreglarlo con `maximum-scale` ni `user-scalable=no`: le quita el zoom a quien lo necesita.
- Una sola letra (más la imagen de la marca) y 7 tamaños.
- Un ejercicio de 3 series en 350 px o menos (hoy 434); la sesión de ejemplo en 3 pantallas o menos (hoy 3,9); Inicio en 1,3 (hoy 1,6).
- Lo que se toca sigue en 44 px, aunque se vea más chico. El texto que se lee, 12 px o más (así quedó el 2026-12-11, ver la bitácora).
- Nada cortado ni salido de lado en 320, 360, 390 y 430 px, con los cinco temas.
- `probar_app.cjs` completo y `verificar.sh` en `TODO OK`. Abrir ventanas y arrastrar no puede quedar más lento.

Para medir y sacar las fotos de todas las pantallas:

```
node scripts/pruebas/medir_pantallas.cjs /tmp/hoy                                   # la app como está
node scripts/pruebas/medir_pantallas.cjs /tmp/prueba docs/plan-diseno-movil.css     # con la prueba encima
node scripts/pruebas/medir_pantallas.cjs /tmp/chico "" 320 640                      # otro tamaño de pantalla
node scripts/pruebas/revisar_cortes.cjs                                             # cortes nuevos contra main, en 4 anchos
```

## 7. Lo que no se toca sin preguntar

Está decidido en `DECISIONES.md`:

- El muñeco de Inicio mide 200 px de alto: Italo lo había pedido en grande (2026-12-01) y aceptó achicarlo el 2026-12-24. Otro cambio de tamaño, con él.
- Los íconos de los encabezados (Italo) y su alto de 57 px (Franco, 2026-12-11): la etapa 2 los bajaría a unos 48.
- Las cuatro esquinas (10, 12, 16, 22), los cinco temas y los colores del muñeco. El vidrio pasó a acabado liso (Franco, 2026-12-24).
- Editar rutina sin vidrio ni animaciones: en el Android de Italo hacía destellos.
- El descanso en una línea fina de 18 px arriba de la serie que viene.

## 8. Preguntas para Franco al empezar

Si no contesta, vale lo que va entre paréntesis.

**Contestó el 2026-12-24:** usa iPhone y Android (sin modelo ni capturas todavía); la guía es Hevy o Strong; a Italo todavía no le pregunta por el muñeco, así que la etapa 4 espera.

1. ¿Me mandas 2 o 3 capturas de tu celular donde veas el zoom, y el modelo? Sirve también saber si tienes «Zoom de pantalla» activado (Ajustes → Pantalla y brillo). (Parto por las casillas.)
2. ¿Hay alguna app que te guste cómo se ve? (Tomo como guía las de Google: limpia, letra mediana, poco grosor.)
3. ¿Italo está de acuerdo con el muñeco más chico en Inicio? (Sí, el 2026-12-24.)

## 9. Skills

- **`frontend-design`, de Anthropic**: la recomendada. Está en el directorio de plugins de Claude; si no aparece en la sesión, su texto está en `github.com/anthropics/skills`, carpeta `skills/frontend-design`. Empuja a diseños llamativos: aquí manda el pedido de Franco (limpio, profesional, compacto).
- En la auditoría del vidrio (2026-12-11) se usaron las de Emil Kowalski (animaciones) y UI/UX Pro Max. Son de terceros: leerlas antes de instalarlas.

Fuentes: [preguntas frecuentes de Google Fonts](https://developers.google.com/fonts/faq) · [licencia de Google Sans](https://github.com/google/fonts/tree/main/ofl/googlesans) · [zoom de los campos en iPhone](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing)
