# La base científica de Woodgym

Norma de Franco (2026-12-28): la app se basa 100 % en la ciencia del deporte y la biomecánica. **Nada inventado ni estimado por una IA**: todo sale de estudios científicos del deporte o de libros reconocidos de la actividad física. Si no hay, se busca en internet y también vale lo que dice y recomienda Jeff Nippard (Franco, el mismo día). La regla corta está en `REGLAS.md` 20 a 24; acá está cómo se aplica y qué falta para cumplirla.

## A qué se aplica

A todo lo que la app **afirma, calcula o recomienda sobre entrenar**: series, repeticiones, descansos, esfuerzo, cuándo subir el peso, qué músculos trabaja un ejercicio, qué lo reemplaza, la técnica, la fatiga, las estimaciones y los textos que lo explican.

No se aplica a lo que no es ciencia: colores, orden de la pantalla, nombres, botones. Tampoco a lo que la persona anotó ni a las sumas y promedios de sus propios datos. Un corte motivacional (por ejemplo, ponerse verde en 80 %) lo decide una persona y no se presenta como ciencia.

## Qué vale como fuente

De más fuerte a más débil. Se usa la mejor que exista:

1. Revisiones sistemáticas y metaanálisis en revistas con revisión de pares.
2. Posturas oficiales de organismos reconocidos (ACSM, NSCA).
3. Estudios con personas, en revistas con revisión de pares.
4. Libros de referencia, con edición y página o capítulo. Por ejemplo: *Essentials of Strength Training and Conditioning* (NSCA), *Science and Development of Muscle Hypertrophy* (Schoenfeld), *Kinesiology of the Musculoskeletal System* (Neumann).
5. **Jeff Nippard**, divulgador canadiense que se basa en la ciencia: su sitio, sus videos y sus programas. Se usa cuando no hay un estudio o libro que responda. Si él cita un estudio, se abre ese estudio y se usa ese.

**Solo si no hay nada mejor, y diciéndolo:** preprints, tesis y estudios encargados por una organización, sin revisión de pares.

**No vale:** lo que «sabe» una IA, otros blogs o redes, otras apps, foros, páginas de venta ni notas que hablan de un estudio sin que se haya abierto el estudio.

## Cómo se usa una fuente

- **Se abre y se lee antes de citarla.** Si solo se pudo leer el resumen, se dice. Nunca se cita de memoria: una IA puede inventar un autor o un número.
- **Se anota** autor, año, enlace, qué midió, en cuántas personas y qué número se usa. Va en el documento del tema (`docs/sustitutos.md`, `docs/fuentes-de-datos.md`, `docs/auditoria.md`, `herramientas/muneco-3d/rangos.py`) y, si sale en pantalla, en `data/estudios.json`.
- **Lo de Jeff Nippard se enlaza a dónde lo dice él** y se presenta como «recomendación de Jeff Nippard», nunca como estudio. Tampoco se cita de memoria. Si solo se encontró en una nota de otro sitio, se dice.
- **No se le hace decir más de lo que dice.** Activación (EMG) no es crecimiento; un estudio en principiantes no vale solo por eso para avanzados; que apoye un criterio no significa que dé el número exacto.
- **Una fórmula o un peso también necesita fuente.** Juntar varios estudios en una fórmula propia es inventar, aunque cada estudio sea real. La excepción es el porcentaje de parecido, que Francois pidió el 2026-12-29 (`docs/parecido.md`).
- **Una estimación** se acepta solo con una fórmula publicada, y en pantalla se dice que es estimada.
- **Si los estudios no coinciden**, se dice y no se elige el que conviene.
- **Si no hay fuente a mano, se busca en internet**, en el orden de la lista de arriba. Si después de buscar no aparece, no se rellena: se le dice a la persona que lo pidió qué se buscó y qué falta, y ella decide.

## Los 9 puntos que no cumplían

Revisión del 2026-12-28. Franco pidió corregirlos el mismo día («dale con la B y hace todo lo que planificamos»).

| # | Qué | Cómo quedó |
|---|---|---|
| 1 | Porcentaje de parecido de los sustitutos | **Se sacó y se rehízo con método el 2026-12-29**, a pedido de Francois: una ecuación publicada, criterios de estudios y comprobado con 16 comparaciones. Los pesos son criterio nuestro y así se dice (`docs/parecido.md`) |
| 2 | Peso al pasar de barra a mancuernas | **Corregido.** Solo se sugiere donde se midió: 83 % en press de banca y 93 % en press militar de pie (Saeterbakken 2011 y 2013) |
| 3 | Metas de series de cada músculo | **Siguen las de Italo**, y se dice que las eligió una persona. Al lado se pueden elegir los rangos de Jeff Nippard según la experiencia |
| 4 | Fuerza estimada | **Corregido.** Usa las tablas de Nuzzo 2023 (general, press de banca y prensa). Sin RIR no se calcula. Sumar el RIR a las repeticiones es una aproximación |
| 5 | Rutinas que arma la app | **Corregido.** Series, repeticiones y rangos de ACSM 2026, Iversen 2021 y Roth 2022. El reparto de días y los topes de Series pendientes son criterio y así se dice |
| 6 | Ejercicios por tiempo | **Corregido.** Sin meta de partida: la persona la pone si quiere |
| 7 | Fichas de los ejercicios | **En parte.** Glúteos e isquios van separados, se sacó la fatiga y cada músculo dice si hay estudio (`data/evidencia-musculos.json`). Las 92 familias siguen siendo criterio |
| 8 | Técnica de 46 ejercicios | **En parte.** 16 ya tienen una fuente que dice cómo se hacen (extractos gratis de libros de la NSCA y otros, estudios y Jeff Nippard). Quedan 30: lista abajo |
| 9 | Detalles al anotar | **Corregido.** El peso a bajar sale de tus repeticiones; el drop set sigue en 20 % (Sødal 2023) |

**Técnica que sigue sin fuente (30):** pec deck, press cerrado con mancuernas, encogimiento inclinado, aperturas en polea a un brazo, tríceps en máquina, press Tate, curl y extensión de muñeca con barra, curl de muñeca en polea y por detrás, curl de dedos, rodillo de muñeca, patada de glúteo en polea y en el suelo, extensión de espalda, leñador (los dos), inclinación lateral (las tres), crunch en polea sentado y de pie, crunch oblicuo, escaladores, giro ruso, Pallof con giro, giro landmine, plancha con toque de hombros, toques de talón y bandera del dragón.

- El [manual de técnica de la NSCA](https://us.humankinetics.com/products/exercise-technique-manual-for-resistance-training-4th-edition-with-hkpropel-online-video) trae varios en su índice: pec deck, curl y extensión de muñeca, extensión en silla romana, leñador y giro ruso.
- El rodillo de muñeca no calza con lo que muestra Jeff Nippard: él dobla los codos y los pega al cuerpo; la app lo dibuja con los brazos estirados. Falta decidir si se redibuja.
- Las fuentes de esas 16 dicen cómo se hace el ejercicio, no los grados: esos siguen saliendo de los límites de cada articulación.

Cada número de entrenamiento está en `ciencia/numeros.json` con su fuente o dicho como criterio. `verificar.sh` avisa si uno cambia o aparece sin registrar. En la app se lee en Cuenta → La ciencia de Woodgym.

## Lo que sí tiene respaldo

| Qué hace la app | Fuente |
|---|---|
| Subir el peso cerca de 5-8 % al llegar al tope del rango | [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/): 2 a 10 % cuando se hacen 1 o 2 repeticiones más de las buscadas (resumen). El número de la app cae dentro; mirar solo la última serie es criterio |
| Series a 1-2 repeticiones del fallo | [Robinson 2024](https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/) y Refalo 2023, en `docs/fuentes-de-datos.md`. Separar compuestos y aislados es aplicación práctica, no resultado directo |
| Descansar más de 1 minuto | [Singer 2024](https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full): leve ventaja sobre 60 s y sin diferencia clara pasados los 90 s. Los 2:30 y 1:15 exactos son criterio |
| Principal cuenta 1 y secundario 0,5 | Pelland 2026 (`ciencia/fichas/pelland2026.json`): fue la forma de contar con mejor evidencia de las tres que comparó. Es un promedio: en sentadilla y prensa el glúteo crece más de lo que sugiere el 0,5 |
| Cambiar de equipo dentro del mismo movimiento | Haugen 2023 y los demás de `docs/sustitutos.md` |

| Temporada, semanas y lugares | `docs/planificacion.md` |
