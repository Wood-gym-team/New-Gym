# Porcentaje de parecido entre dos ejercicios

Pedido de Francois (2026-12-29): que el orden de los reemplazos sea confiable, con un porcentaje «armado de manera metódica, formulando una ecuación o un sistema para medir correctamente basado en ciencia». La cuenta está en `app/parecido.js`; cómo se hace cada ejercicio, en `data/parecido.json`.

**Qué es y qué no.** Mide cuánto se parecen dos ejercicios en cómo se hacen y qué trabajan. No dice cuánto músculo gana una persona con uno u otro. Ningún estudio da un porcentaje de parecido.

## La ecuación

Es el coeficiente de Gower ([1971](https://mathematics.foi.hr/Rprojekti/BDP%20concept/Gover_metric.pdf)), una forma publicada de comparar dos cosas con criterios distintos: cada criterio da de 0 a 1 y el parecido es el promedio.

`parecido = 100 × suma(peso × criterio) ÷ suma(pesos)`

| Criterio | Qué compara | Cuenta | De dónde sale |
|---|---|---|---|
| Articulaciones | Las que se mueven y hacia dónde | doble | [Stone 2000](https://paulogentil.com/pdf/Evaluation%20of%20modes%20and%20methods%20of%20RT.pdf), que recoge los criterios de Siff y Verkhoshansky; [clasificación por articulación, 2024](https://public-pages-files-2025.frontiersin.org/journals/clinical-diabetes-and-healthcare/articles/10.3389/fcdhc.2024.1447595/pdf) |
| Músculos | Principal 1 y de apoyo 0,5, los mismos de la app | doble | Fichas de los ejercicios |
| Ángulo y agarre | La posición en que trabaja la articulación | doble | El tríceps creció más con el brazo arriba ([Maeo 2023](https://pubmed.ncbi.nlm.nih.gov/35819335/)); el gemelo, con la rodilla estirada ([Kinoshita 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/)); el femoral, sentado ([Maeo 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179/)) |
| Postura | De pie, sentado o acostado; tronco apoyado o no; dónde va la carga | una vez | Cambia cuánto trabaja la espalda ([Fenwick 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/)) |
| Equipo | Libre, guiado, polea, el cuerpo o banda | una vez | Cambia la estabilidad y la fuerza ([Saeterbakken 2011](https://pubmed.ncbi.nlm.nih.gov/21225489/)), pero no cuánto crece el músculo ([Haugen 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/)) |
| Un lado, muy liviano, aguantar | Solo cuenta si alguno de los dos lo tiene | una vez | Regla de Gower; [un lado o dos](https://pubmed.ncbi.nlm.nih.gov/39794667/); [carga liviana](https://pubmed.ncbi.nlm.nih.gov/28834797/) |

Dos reglas más: sin ninguna articulación o ningún músculo en común es 0, y 100 % es solo el mismo ejercicio.

## Qué es criterio nuestro

- **Los pesos.** Cuentan doble los tres criterios que, al cambiarlos, cambian qué músculo crece. La evidencia apoya la idea; el número 2 lo elegimos nosotros.
- **El corte de 70 %.** Desde ahí es un reemplazo; con menos, sale aparte como «Parecidos, no iguales».
- **La descripción de cada ejercicio** (`data/parecido.json`) la hizo Claude con los pasos de cada uno. Falta que la revise un kinesiólogo.

## El parecido no es lo único que ordena

El jalón con banda (83 %) salía antes que las dominadas (77 %): copia mejor el gesto (Francois, 2026-12-29). Subirle el peso al equipo en la ecuación lo daba vuelta, pero desordenaba otras comparaciones, y no era eso lo que faltaba: **cuánto se parecen y cuánto se puede cargar son dos cosas distintas**. Por eso va como regla aparte y el porcentaje no cambia.

| Grupo | Quiénes | En pantalla |
|---|---|---|
| 1 | 70 % o más, y se le puede subir el peso de a poco | Arriba |
| 2 | 70 % o más, con banda o solo con el cuerpo | «Con banda o tu propio cuerpo» |
| 3 | Menos de 70 % | «Parecidos, no iguales» |

Dentro de cada grupo manda el porcentaje. El grupo 2 existe solo si el ejercicio de la persona sí se carga: para uno con banda o sin equipo no hay nada que bajar. Dominadas y fondos cuentan como los que se cargan, porque aceptan lastre o ayuda.

- **La banda no trabaja poco.** Con el mismo esfuerzo activa parecido en el jalón (Iversen 2017, leído solo el resumen) y da fuerza parecida (Lopes 2019, 8 estudios, que no midieron cuánto crece el músculo).
- **Lo que cuesta es progresar.** Iversen 2021 prefiere el equipo convencional si lo hay, y dice que sin carga hay que cambiar el ejercicio para hacerlo más difícil. Jeff Nippard puntúa que sea fácil sumar peso (leído en una nota sobre su video).
- **Las dominadas activaron más el dorsal que el jalón** (Edelburg 2017: 108 % contra 88 %, 19 hombres entrenados, el jalón al 70 % del máximo). Activar más no prueba que crezca más. Jeff Nippard pone el jalón un poco por encima.
- **Es criterio nuestro** que vayan en un grupo aparte: ningún estudio dice en qué orden ofrecerlos.

Cambió el orden en 87 de los 361 ejercicios.

## Cómo se comprobó

`node scripts/probar_armar_rutina.cjs`, que corre en cada verificación:

1. **16 comparaciones que se apoyan en estudios salen en el orden correcto** (tabla de abajo).
2. **Se cambiaron los pesos 2.000 veces al azar**, entre 0,5 y 3, como recomienda el [manual de la OCDE](https://knowledge-for-policy.ec.europa.eu/sites/default/files/jrc47008_handbook_final.pdf). La Smith le ganó a la prensa las 2.000 veces: ese orden no depende de los pesos.
3. En los 361 ejercicios, dentro de cada grupo nada menos parecido queda más arriba, ninguno con banda o sin carga pasa antes que uno que se carga, y ningún plan de la app trae un reemplazo malo o en otro orden.

| Para | Se parece más | Que | Se mantiene con pesos al azar |
|---|---|---|---|
| Sentadilla con barra | Smith ([Svensson 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9745169/)) | Prensa (Escamilla 2001, [Rossi 2018](https://pubmed.ncbi.nlm.nih.gov/27735888/)) | 100 % |
| Sentadilla con barra | Frontal ([Enes 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11235860/)) | Prensa | 100 % |
| Gemelos de pie | En Smith | Sentado (Kinoshita 2023) | 100 % |
| Tríceps con cuerda sobre la cabeza | Mancuerna sobre la cabeza | Polea al costado (Maeo 2023) | 72 % |
| Curl femoral tumbado | De pie, con la cadera estirada | Sentado (Maeo 2021) | 67 % |
| Press de banca | Mancuernas | Inclinado ([estudio](https://pubmed.ncbi.nlm.nih.gov/34644424/)) | 100 % |
| Press de banca | Smith | Aperturas ([estudio](https://pubmed.ncbi.nlm.nih.gov/33239937/)) | 100 % |
| Press de banca | Flexiones con peso ([Kikuchi 2017](https://pubmed.ncbi.nlm.nih.gov/29541130/)) | Aperturas | 14 % |
| Remo con barra | Dos mancuernas | Pecho apoyado (Fenwick 2009) | 100 % |
| Peso muerto rumano | Con mancuernas | Peso muerto ([Lee 2018](https://pubmed.ncbi.nlm.nih.gov/30662500/)) | 100 % |
| Hip thrust | Puente con barra | Sentadilla ([Plotkin 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/)) | 100 % |
| Elevación lateral | En polea ([Larsen 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12277279/)) | Press de hombro | 99 % |
| Jalón al pecho | Dominadas ([Edelburg 2017](https://minds.wisc.edu/server/api/core/bitstreams/fbcbc957-be96-4dd5-8358-1cfb6e570f13/content)) | Remo en polea | 80 % |
| Curl con barra | Mancuernas | Martillo ([Coratella 2023](https://pubmed.ncbi.nlm.nih.gov/36976950/)) | 100 % |
| Fondos en paralelas | Barra recta | En banco ([McKenzie 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/)) | 100 % |
| Crunch | En polea | Elevación de piernas ([Escamilla 2006](https://pubmed.ncbi.nlm.nih.gov/16649890/)) | 80 % |

**Lo que esta prueba no asegura.** Los casos vienen de los mismos estudios que ayudaron a armar las familias, así que no son una prueba independiente. Tres dependen de los pesos (los de 14, 67 y 72 %): el de flexiones y aperturas es el más débil, y la app nunca compara esos dos en una misma lista.

**Jeff Nippard** propuso para la sentadilla la búlgara o la hack, y para el press de banca las mancuernas o la máquina ([publicación](https://x.com/JeffNippard/status/1628461989210083329), vista solo en el resultado del buscador). En el press calza. En la sentadilla no: su lista ofrece otros ejercicios que también sirven para la pierna, y la nuestra, los que más se parecen.

## Sentadilla con barra, Smith y prensa

| | Smith | Prensa |
|---|---|---|
| Parecido | 91 % | 49 % |
| Movimiento | De pie, con la barra en la espalda | Sentado, empujando una plataforma |
| Qué cambia | Los pies van más adelante y el tronco más recto ([Gutierrez 2009](https://ojs.ub.uni-konstanz.de/cpa/article/view/3199), 8 personas) | La espalda va apoyada y el tronco casi no estabiliza |
| Músculos | Glúteo e isquios parecidos, cuádriceps un poco menos activo (Svensson 2022, 16 personas). [Schwanbeck 2009](https://www.bisp-surf.de/Record/PU201102001039) vio más trabajo en la libre, con 6 personas | Mueve cadera y rodilla, así que también es compuesto. Activa menos cuádriceps e isquios (Escamilla 2001, según una tesis que lo cita) |
| Fuerza | | En 10 semanas, la sentadilla subió 76 kg entrenando sentadilla y 21 kg entrenando prensa (Rossi 2018) |

No se encontró un estudio que compare cuánto crece cada músculo con barra y con Smith.
