# Sustitutos: qué ejercicio reemplaza a cuál

Pedido de Franco (2026-12-27): que los sustitutos tengan el mismo movimiento, trabajen los mismos músculos y tengan respaldo científico. Los datos están en `data/sustitutos.json`; el orden lo da `mejoresCambios` en `app/editar-rutina.js`.

## Qué estaba mal

Bastaba con el mismo «patrón» y el mismo músculo principal, y después se elegía por equipo distinto. Tomando las 3 primeras sugerencias de cada uno de los 361 ejercicios, 475 de 1.033 eran de otra familia, según la clasificación de este documento. Ejemplos: para peso muerto rumano, extensión de espalda; para extensión de cuádriceps, una prensa; para gemelos sentado, gemelos de pie.

## Cómo se elige ahora

1. **Misma familia.** Misma articulación que manda, mismo músculo principal y posición parecida del cuerpo. Hay 92 familias y cada ejercicio está en una sola.
2. **Dentro de la familia van de mayor a menor porcentaje de parecido** (Franco, 2026-12-28). Cómo se calcula está abajo. La misma máquina va al final, y lo dice, porque ocupada no sirve.
3. Un ejercicio avanzado no se sugiere para uno que no lo es.
4. **Si hay pocos**, se muestran aparte los «Parecidos, no iguales», y se dice qué cambia. Si no hay ninguno, también se dice.

## Qué ve la persona

Al tocar un sustituto se compara con el principal (Franco, 2026-12-28), en `app/porque.js`: el porcentaje y sus dos partes, **mismo movimiento** y **mismos músculos**. Cada una lleva su barra, los dos ejercicios lado a lado y una frase corta. Sale de la misma cuenta que ordena la lista. Antes hubo una versión con mucho texto y otra con un radar; el radar se sacó porque sus variables no se entendían a la primera.

- La frase del movimiento es `movimiento` en `data/sustitutos.json`: qué haces, en pocas palabras. La escribió Claude.
- **Un solo estudio, y solo si midió justo esos dos ejercicios, con sus números** (`data/estudios.json`). Si no hay, no sale nada: de las 888 sugerencias, sale en 19. También sale entre las opciones que la persona puso en su rutina.
- Si midió activación, el ejercicio de la persona vale 100 y el otro se muestra en proporción, porque cada estudio usa su escala. La activación no asegura crecimiento.
- **Los estudios de la Universidad de Wisconsin encargados por ACE** (Schanke 2012, el del tríceps de 2011) salieron en la revista de ACE, y Edelburg 2017 es una tesis: no son artículos de revista científica. Se usan porque midieron muchos ejercicios con las mismas personas.
- **El estudio y el porcentaje pueden no decir lo mismo.** El press en máquina se parece 96 % al de barra porque comparte movimiento y músculos, pero en Schanke 2012 el pecho trabajó 21 % menos. El porcentaje no mide cuánto trabaja cada músculo, solo cuáles.
- Quedaron fuera la sentadilla en Smith, porque [un estudio](https://pmc.ncbi.nlm.nih.gov/articles/PMC9745169) vio menos trabajo del muslo y [otro](https://www.mdpi.com/2075-4663/14/12/559) no vio diferencia clara, y los estudios sin números por ejercicio en la página.
- «Casi idéntico» (95 o más), «Muy parecido» (85), «Parecido» (70) y «Cambia bastante» son cortes nuestros.

## Qué dicen los estudios

| Tema | Qué se vio | Cómo se usa |
|---|---|---|
| [Peso libre o máquina](https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/) (Haugen 2023, 13 estudios) | Sin diferencia en crecimiento muscular; la fuerza mejora más en lo que se entrena | Cambiar de equipo dentro de la familia es válido |
| [Una o dos extremidades](https://pubmed.ncbi.nlm.nih.gov/39794667/) (2025, 9 estudios) | Sin diferencia clara en crecimiento, con mucha incertidumbre | Se aceptan, con una rebaja chica en el orden |
| [Variar ejercicios](https://pubmed.ncbi.nlm.nih.gov/35438660/) (Kassiano 2022) | Variar con criterio ayuda; cambiar mucho y al azar puede perjudicar | Los sustitutos son pocos y fijos |
| [Carga liviana](https://pubmed.ncbi.nlm.nih.gov/28834797/) (Schoenfeld 2017) | Crece parecido si se llega al fallo; la fuerza máxima, menos | Lo muy liviano va al final |
| [Bandas](https://pmc.ncbi.nlm.nih.gov/articles/PMC6383082/) (Lopes 2019, 8 estudios) | Fuerza parecida a pesas y máquinas | Se aceptan, pero después: en el gimnasio suele haber algo más fácil de medir |
| [Flexiones y press de banca](https://pubmed.ncbi.nlm.nih.gov/29541130/) (Kikuchi 2017), [otro](https://pubmed.ncbi.nlm.nih.gov/24983847/) | Resultados parecidos **con la misma carga** | Misma familia; las flexiones fáciles van al final |
| [Press plano e inclinado](https://pubmed.ncbi.nlm.nih.gov/34644424/) | El inclinado activa más la parte alta del pecho | Familias separadas, parecidas |
| [Press y aperturas](https://pubmed.ncbi.nlm.nih.gov/33239937/) | En el press trabajan más tríceps y hombro | Familias separadas |
| [Elevación lateral: polea o mancuerna](https://pmc.ncbi.nlm.nih.gov/articles/PMC12277279/) (2025) | Crecimiento parecido | Misma familia |
| [Tríceps: brazo arriba o al costado](https://pubmed.ncbi.nlm.nih.gov/35819335/) (Maeo 2023) | Creció más con el brazo arriba | Familias separadas |
| [Curl predicador o inclinado](https://pmc.ncbi.nlm.nih.gov/articles/PMC11906226/) (2025) | Comparó predicador y brazo atrás, los dos en polea: el bíceps creció 7 % y 9 %, sin diferencia clara (corregido el 2026-12-28: antes decía que crecía en zonas distintas) | Familias separadas por la posición del brazo, no por este estudio |
| [Agarre del curl](https://pubmed.ncbi.nlm.nih.gov/36976950/) (Coratella 2023) | Con la palma hacia arriba trabaja más el bíceps | El martillo va aparte |
| [Fondos en banco, barras o anillas](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) (McKenzie 2022) | El banco lleva más atrás el hombro y activa menos el tríceps | El de banco va aparte |
| [Remos](https://pubmed.ncbi.nlm.nih.gov/19197209/) (Fenwick 2009) | Cambia la carga en la espalda baja | Con apoyo y sin apoyo van separados |
| [Remo y jalón](https://pmc.ncbi.nlm.nih.gov/articles/PMC449729) | El remo sentado activa más el trapecio medio | Familias separadas |
| [Curl femoral sentado o acostado](https://pubmed.ncbi.nlm.nih.gov/33009197/) (Maeo 2021) | Sentado creció más (14 % y 9 %) | Misma familia: es lo más cercano que hay |
| [Curl nórdico y otros](https://pubmed.ncbi.nlm.nih.gov/38857522/) (2024) | El crecimiento del femoral depende del ejercicio | El nórdico va aparte |
| [Peso muerto y rumano](https://pubmed.ncbi.nlm.nih.gov/30662500/) (Lee 2018), [revisión](https://pmc.ncbi.nlm.nih.gov/articles/PMC7046193/) | El convencional activa más glúteo y recto femoral | Familias separadas |
| [Hip thrust y sentadilla](https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/) (Plotkin 2023) | Glúteo parecido; muslo más con sentadilla; el femoral casi no creció | El hip thrust no reemplaza al rumano ni al revés |
| [Gemelos de pie o sentado](https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835) (Kinoshita 2023) | Gemelo de afuera: 12,4 % de pie y 1,7 % sentado; el sóleo, parecido | Sentado no se sugiere para uno de pie. De pie sí sale como parecido para sentado |
| [Zancada, búlgara y a una pierna](https://pubmed.ncbi.nlm.nih.gov/29870422/) | Activación parecida, según una revisión que lo cita | Familias parecidas entre sí |
| [Abdominales](https://pubmed.ncbi.nlm.nih.gov/16649890/) (Escamilla 2006) | Cambia cuánto trabaja el músculo que dobla la cadera | Crunch y elevación de piernas van separados |

## Cómo se calcula el porcentaje

**60 % el movimiento + 40 % los músculos** (`parecido` en `app/editar-rutina.js`).

**Movimiento.** Parte en 100 % y se resta lo que cambia:

| Qué cambia | Resta | En qué se apoya |
|---|---|---|
| Nada: el mismo ejercicio con otro equipo (`mismo_ejercicio`) | 0 | Peso libre y máquina hacen crecer parecido (Haugen 2023) |
| Otro ángulo, agarre o postura, dentro de la familia | 30 | La fuerza mejora más en lo que se entrena ([transferencia entre ejercicios, NSCA 2022](https://www.nsca.com/contentassets/3c0357cb66b54c6b9a598b0ca578600a/scj-transfer-between-lifts-2022.pdf); [especificidad, 2025](https://link.springer.com/article/10.1007/s40279-025-02225-2)) |
| Otra familia (solo en «Parecidos, no iguales») | 50 | Lo mismo |
| Se aguanta o se repite | 20 | La fuerza dinámica subió cerca del doble que la estática no entrenada (mismo estudio de 2025) |
| Se mueve el cuerpo o se mueve la carga | 15 | Jalón y dominada no son idénticos ([Doma 2013](https://pubmed.ncbi.nlm.nih.gov/24245055/)); solo se vio el título, no el resumen |
| A un lado o a los dos | 10 | Una o dos extremidades (2025, tabla de arriba) |
| Equipo del mismo tipo, de otro tipo o banda | 3, 6 o 12 | Peso libre o máquina, y bandas (tabla de arriba) |

**Músculos.** El principal vale 1 y cada secundario 0,5: lo que comparten, dividido por todo lo que trabajan entre los dos. Ese 0,5 es el mismo de las series de la semana y el que mejor calzó con los datos en la [revisión de Pelland y otros](https://sportrxiv.org/index.php/server/preprint/view/460), un preprint. Si uno es demasiado liviano para reemplazar al otro, vale la mitad.

**No hay músculos terciarios**: la app no los tiene, y no se encontró un estudio que sirva para asignarlos en los 361.

**Ejemplo.** Búlgara y búlgara en Smith: movimiento 94 (cambia el equipo) y músculos 75 (la ficha de Smith no trae aductores), o sea 86 %.

## Lo que no está probado

- **Qué es «el mismo ejercicio con otro equipo»** lo decidió Claude mirando cómo se hace cada uno; no sale de un estudio.

- **No hay un estudio por cada par.** Los estudios respaldan los criterios; asignar cada ejercicio a su familia es un juicio biomecánico, según cómo se hace. Lo más débil: tronco, antebrazo, encogimientos y oblicuos.
- **Sentadilla y prensa:** hay [uno que las compara](https://pubmed.ncbi.nlm.nih.gov/27735888/) (Rossi 2018), pero solo se pudo confirmar lo de fuerza: la sentadilla mejora más la sentadilla. No se encontró uno que mida el tamaño de cada músculo. Van separadas porque en la prensa la espalda va apoyada.
- **La activación (EMG) no asegura crecimiento.** Varios estudios de la tabla solo midieron eso, con pocas personas.
- **El porcentaje es una fórmula nuestra**, no algo que un estudio haya medido. Los estudios dicen qué diferencias importan, pero no cuánto resta cada una. El 60/40 y las restas los propuso Claude. No se encontró una fórmula publicada en un estudio; [una página que sí usa una](https://fitnessvolt.com/substitute-exercises/methodology/) tampoco cita respaldo para sus pesos.
- **El agarre puede estar castigado de más:** en [siete variantes de jalón](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452428/) (2025, 40 hombres) la activación del dorsal no cambió.
- **Depende de las fichas:** si a una le falta un músculo secundario, el porcentaje baja. No se cambiaron, porque mueven el volumen semanal y piden un estudio (`DECISIONES.md`, 2026-12-25).
- **De los enlaces de PubMed de la tabla se leyó solo el resumen, o menos** (los de `data/estudios.json` sí se abrieron el 2026-12-28). Falta que los revise alguien que sepa de biomecánica.
