# Sustitutos: qué ejercicio reemplaza a cuál

Pedido de Franco (2026-12-27): que los sustitutos tengan el mismo movimiento, trabajen los mismos músculos y tengan respaldo científico. Los datos están en `data/sustitutos.json`; el orden lo da `mejoresCambios` en `app/editar-rutina.js`.

## Qué estaba mal

Bastaba con el mismo «patrón» y el mismo músculo principal, y después se elegía por equipo distinto. Tomando las 3 primeras sugerencias de cada uno de los 361 ejercicios, 475 de 1.033 eran de otra familia, según la clasificación de este documento. Ejemplos: para peso muerto rumano, extensión de espalda; para extensión de cuádriceps, una prensa; para gemelos sentado, gemelos de pie.

## Cómo se elige ahora

1. **Misma familia.** Misma articulación que manda, mismo músculo principal y posición parecida del cuerpo. Hay 92 familias y cada ejercicio está en una sola.
2. **Dentro de la familia van por parentesco** (2026-12-28). Cada paso pesa más que todos los que siguen:
   1. **Que sirva.** Al final queda lo que no resuelve: la misma máquina (prensa con pies juntos si la prensa está ocupada), lo muy liviano y pasar del jalón a levantar todo el cuerpo.
   2. **El mismo ejercicio con otro equipo** (búlgara y búlgara en Smith): los grupos `mismo_ejercicio` de `data/sustitutos.json`. Las bandas van después de lo que hay en un gimnasio.
   3. **Cuántos músculos secundarios comparten.**
   4. **Equipo parecido** (barra, mancuernas y Smith entre sí; máquina, polea y Smith entre sí), sin repetir equipo, y cansancio similar.
3. Un ejercicio avanzado no se sugiere para uno que no lo es.
4. **Si hay pocos**, se muestran aparte los «Parecidos, no iguales», y se dice qué cambia. Si no hay ninguno, también se dice.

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
| [Curl predicador o inclinado](https://pmc.ncbi.nlm.nih.gov/articles/PMC11906226/) (2025) | Crece más en zonas distintas del brazo; la diferencia es chica | Familias separadas, parecidas |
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

## Por qué los secundarios no van primero

Se probó con los 361. En la mayoría de las familias todos comparten los mismos secundarios, así que no separan nada. Donde sí cambian, a veces es por cómo está llena la ficha: la búlgara lista aductores y la búlgara en Smith no. Con los secundarios primero, la búlgara en Smith quedaba cuarta para la búlgara, y la sentadilla con barra salía de las tres primeras para la sentadilla en Smith. No se cambiaron las fichas: mueven el volumen semanal y piden un estudio (`DECISIONES.md`, 2026-12-25).

## Lo que no está probado

- **Qué es «el mismo ejercicio con otro equipo»** lo decidió Claude mirando cómo se hace cada uno; no sale de un estudio.

- **No hay un estudio por cada par.** Los estudios respaldan los criterios; asignar cada ejercicio a su familia es un juicio biomecánico, según cómo se hace. Lo más débil: tronco, antebrazo, encogimientos y oblicuos.
- **Sentadilla y prensa:** hay [uno que las compara](https://pubmed.ncbi.nlm.nih.gov/27735888/) (Rossi 2018), pero solo se pudo confirmar lo de fuerza: la sentadilla mejora más la sentadilla. No se encontró uno que mida el tamaño de cada músculo. Van separadas porque en la prensa la espalda va apoyada.
- **La activación (EMG) no asegura crecimiento.** Varios estudios de la tabla solo midieron eso, con pocas personas.
- **Los puntos del orden** (cuánto se castiga cada diferencia) son una decisión nuestra, no un número de un estudio.
- **Se leyeron resúmenes, no los artículos completos**: la sesión en que se armó no tenía acceso a esos sitios. Falta que los revise alguien que sepa de biomecánica.
