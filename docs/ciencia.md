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
- **Una fórmula o un peso también necesita fuente.** Juntar varios estudios en una fórmula propia es inventar, aunque cada estudio sea real.
- **Una estimación** se acepta solo con una fórmula publicada, y en pantalla se dice que es estimada.
- **Si los estudios no coinciden**, se dice y no se elige el que conviene.
- **Si no hay fuente a mano, se busca en internet**, en el orden de la lista de arriba. Si después de buscar no aparece, no se rellena: se le dice a la persona que lo pidió qué se buscó y qué falta, y ella decide.

## Lo que hoy no cumple

Revisión del 2026-12-28 (Claude, a pedido de Franco), mirando el código y los documentos. **Nada de esto se ha cambiado: qué hacer con cada punto lo deciden Franco e Italo.** No se usa como base para algo nuevo.

| # | Qué | Qué tiene y qué le falta | Dónde |
|---|---|---|---|
| 1 | **Porcentaje de parecido de los sustitutos** | El 60/40, las restas (30, 50, 20, 15, 10, 3/6/12) y los cortes «Casi idéntico», «Muy parecido»… los propuso Claude. Los estudios apoyan qué diferencias importan, no cuánto restan | `parecido`, `movCambia` en `app/editar-rutina.js`; `docs/sustitutos.md` |
| 2 | **Peso sugerido al pasar de barra a mancuernas** | Supone que dos mancuernas suman lo mismo que la barra. En press de banca, [un estudio](https://read.qxmd.com/read/21225489/a-comparison-of-muscle-activity-and-1-rm-strength-of-three-chest-press-exercises-with-different-stability-requirements) midió 17 % menos con mancuernas (se leyó el resumen): la app puede sugerir de más | `pesoParecido` en `app/index.html` |
| 3 | **Metas de series de cada músculo** (espalda 14-16, pecho 12-14, pantorrilla 6-8…) | Más series dan más crecimiento, cada vez con menos ganancia ([Pelland 2024](https://sportrxiv.org/index.php/server/preprint/view/460), preprint). El número distinto para cada músculo no tiene estudio. **Encontrado:** [Jeff Nippard](https://jeffnippard.com/blogs/news/how-many-sets-do-you-need) recomienda por nivel: 8-12 al avanzar como principiante, 8-15 intermedio y 12-20 avanzado; dice que espalda, hombros, glúteos y cuádriceps suelen aguantar más. Casi todas las metas caen en su rango intermedio; pantorrilla (6-8) queda bajo él y espalda llega a 16 | `META_BASE` en `app/index.html` y `supabase/functions/mcp` |
| 4 | **Fuerza estimada** | La fórmula de Epley es muy usada, pero viene de una tabla de 1985 y no de un estudio ([lo explica este preprint](https://arxiv.org/pdf/2603.17495)). No se encontró un estudio que valide sumarle el RIR a las repeticiones como hace la app, ni suponer RIR 2 si falta. De ella salen Avance de fuerza, los récords, el % de cada serie y cuánto pinta el muñeco | `e1rm` en `app/progreso.js`, `fuerzaSerie` en `app/index.html`, `intensidad` en `app/sesion.js` |
| 5 | **Rutinas que arma la app** | Cuánto de la meta cubre cada objetivo (85, 70 y 60 %), series por sesión según los minutos (13, 17 y 21), series y repeticiones por objetivo, reparto de días, y los topes y preferencias de Series pendientes: sin fuente anotada. **Encontrado:** [Iversen 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772), revisión: desde 4 series por músculo a la semana, 10 o más si se busca más músculo, y 6 a 15 repeticiones. Falta comparar los planes con eso; los porcentajes y las series por sesión siguen sin fuente | `app/armar-rutina.js`, `app/comodin.js`, `data/rutinas-base.json` |
| 6 | **Ejercicios por tiempo** | La meta de 20 a 40 segundos y subir de a 5: se buscó y no apareció. [Un estudio de la plancha](https://pmc.ncbi.nlm.nih.gov/articles/PMC9365105) (2022, 15 personas) probó 1, 2 y 3 minutos y dice que la duración adecuada no está bien definida | `app/segundos.js` |
| 7 | **Fichas de los ejercicios** | La familia de cada ejercicio (92) y su fatiga (baja, media, alta) son criterio. De los músculos secundarios, solo los grupos revisados el 2026-12-25 tienen estudio | `data/sustitutos.json`, `data/ejercicios.json`; `docs/auditoria.md` |
| 8 | **Técnica de unos 50 ejercicios** | No se encontró un estudio de su ejecución: se apoyan en la técnica usual | `herramientas/muneco-3d/PLAN.md`, «Falta ciencia» |
| 9 | **Detalles al anotar** | Bajar 5 % si el salto de peso fue grande: sin fuente anotada. **El 20 % del drop set sí tiene:** es lo que usó la mayoría de los estudios de [esta revisión](https://pmc.ncbi.nlm.nih.gov/articles/PMC10390395/) (2023, 6 estudios). Jeff Nippard recomienda 30 a 50 %, según [una nota de BarBend](https://barbend.com/news/jeff-nippard-3-time-saving-tips-for-efficient-workouts/) | `dropW` y `plan` en `app/index.html` |

«Sin fuente anotada» quiere decir que el repo no dice de dónde sale, no que esté mal: puede existir un estudio y falta buscarlo.

## Lo que sí tiene respaldo

| Qué hace la app | Fuente |
|---|---|
| Subir el peso cerca de 5-8 % al llegar al tope del rango | [ACSM 2009](https://pubmed.ncbi.nlm.nih.gov/19204579/): 2 a 10 % cuando se hacen 1 o 2 repeticiones más de las buscadas (resumen). El número de la app cae dentro; mirar solo la última serie es criterio |
| Series a 1-2 repeticiones del fallo | [Robinson 2024](https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/) y Refalo 2023, en `docs/fuentes-de-datos.md`. Separar compuestos y aislados es aplicación práctica, no resultado directo |
| Descansar más de 1 minuto | [Singer 2024](https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full): leve ventaja sobre 60 s y sin diferencia clara pasados los 90 s. Los 2:30 y 1:15 exactos son criterio |
| Principal cuenta 1 y secundario 0,5 | [Pelland 2024](https://sportrxiv.org/index.php/server/preprint/view/460): fue la forma de contar con mejor evidencia de las tres que comparó. Es un preprint |
| Cambiar de equipo dentro del mismo movimiento | Haugen 2023 y los demás de `docs/sustitutos.md` |

Cuando un punto de la primera tabla se resuelva, pasa a la segunda con su fuente, o sale de la app.
