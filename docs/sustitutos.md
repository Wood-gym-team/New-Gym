# Sustitutos: qué ejercicio reemplaza a cuál

Pedido de Franco (2026-12-27): que los sustitutos tengan el mismo movimiento, trabajen los mismos músculos y tengan respaldo científico. Los datos están en `data/sustitutos.json`; el orden lo da `mejoresCambios` en `app/editar-rutina.js`.

## Qué estaba mal

Bastaba con el mismo «patrón» y el mismo músculo principal, y después se elegía por equipo distinto. Tomando las 3 primeras sugerencias de cada uno de los 361 ejercicios, 475 de 1.033 eran de otra familia, según la clasificación de este documento. Ejemplos: para peso muerto rumano, extensión de espalda; para extensión de cuádriceps, una prensa; para gemelos sentado, gemelos de pie.

## Cómo se elige ahora

1. **Misma familia.** Misma articulación que manda, mismo músculo principal y posición parecida del cuerpo. Hay 92 familias y cada ejercicio está en una sola.
2. **Dentro de la familia van del más al menos parecido** (Franco, 2026-12-28). Cómo se ordenan está abajo. La misma máquina va al final, y lo dice, porque ocupada no sirve.
3. Un ejercicio avanzado no se sugiere para uno que no lo es.
4. **Si hay pocos**, se muestran aparte los «Parecidos, no iguales», y se dice qué cambia. Si no hay ninguno, también se dice.

## Qué ve la persona

Al tocar un sustituto se compara con el principal (Franco, 2026-12-28), en `app/porque.js`: qué es **igual** y qué **cambia** en el movimiento, y qué músculos comparten, con los dos ejercicios lado a lado. Sale de la misma cuenta que ordena la lista. Antes hubo una versión con mucho texto y otra con un radar; el radar se sacó porque sus variables no se entendían a la primera.

- La frase del movimiento es `movimiento` en `data/sustitutos.json`: qué haces, en pocas palabras. La escribió Claude.
- **Un solo estudio, y solo si midió justo esos dos ejercicios, con sus números** (`data/estudios.json`). Si no hay, no sale nada: de las 888 sugerencias, sale en 19. También sale entre las opciones que la persona puso en su rutina.
- Si midió activación, el ejercicio de la persona vale 100 y el otro se muestra en proporción, porque cada estudio usa su escala. La activación no asegura crecimiento.
- **Los estudios de la Universidad de Wisconsin encargados por ACE** (Schanke 2012, el del tríceps de 2011) salieron en la revista de ACE, y Edelburg 2017 es una tesis: no son artículos de revista científica. Se usan porque midieron muchos ejercicios con las mismas personas.
- Quedaron fuera la sentadilla en Smith, porque [un estudio](https://pmc.ncbi.nlm.nih.gov/articles/PMC9745169) vio menos trabajo del muslo y [otro](https://www.mdpi.com/2075-4663/14/12/559) no vio diferencia clara, y los estudios sin números por ejercicio en la página.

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

## Cómo se ordenan (2026-12-28, sin porcentaje)

El porcentaje era una fórmula sin estudio y se sacó. `ordenPar` compara en este orden, y cada paso solo desempata el anterior:

1. **Movimiento** (`nivelPar`): mismo ejercicio con otro equipo, mismo movimiento, parecido u otro.
2. Si uno es mucho más liviano que el otro.
3. Cuántos músculos no comparten.
4. Se aguanta o se repite; un lado o los dos; se mueve el cuerpo o la carga; tipo de equipo.

Los estudios de la tabla dicen que esas diferencias importan. El orden entre ellas es criterio y en pantalla no se muestra como un número.

## Lo que no está probado

- **Qué es «el mismo ejercicio con otro equipo»** lo decidió Claude mirando cómo se hace cada uno; no sale de un estudio.

- **No hay un estudio por cada par.** Los estudios respaldan los criterios; asignar cada ejercicio a su familia es un juicio biomecánico, según cómo se hace. Lo más débil: tronco, antebrazo, encogimientos y oblicuos.
- **Sentadilla y prensa:** hay [uno que las compara](https://pubmed.ncbi.nlm.nih.gov/27735888/) (Rossi 2018), pero solo se pudo confirmar lo de fuerza: la sentadilla mejora más la sentadilla. No se encontró uno que mida el tamaño de cada músculo. Van separadas porque en la prensa la espalda va apoyada.
- **La activación (EMG) no asegura crecimiento.** Varios estudios de la tabla solo midieron eso, con pocas personas.
- **El orden es criterio nuestro**: los estudios dicen qué diferencias importan, no cuál pesa más.
- **El agarre puede estar castigado de más:** en [siete variantes de jalón](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452428/) (2025, 40 hombres) la activación del dorsal no cambió.
- **Depende de las fichas:** si a una le falta un músculo secundario, queda más abajo. No se cambiaron, porque mueven el volumen semanal y piden un estudio (`DECISIONES.md`, 2026-12-25).
- **De los enlaces de PubMed de la tabla se leyó solo el resumen, o menos** (los de `data/estudios.json` sí se abrieron el 2026-12-28). Falta que los revise alguien que sepa de biomecánica.
