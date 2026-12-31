# Planificación de entrenamiento y lugares

> En pantalla se llama **Planificación de entrenamiento** y se habla de «plan», no de «temporada»: quien no es atleta no conoce esa palabra (Franco, 2026-12-29). En el código sigue `temporada`.

Pedido de Franco (2026-12-28): que la app planifique por temporada (macro, meso, microciclo y sesión) para cualquier objetivo, y que cambiar de rutina, de lugar o de ejercicio no rompa el progreso. El código está en `app/temporada.js`; cada número, en `ciencia/numeros.json`.

## Las cuatro partes

| Nivel | En la app | Cuánto dura |
|---|---|---|
| Macrociclo | El plan, con su objetivo | 8, 12, 24 o 52 semanas |
| Mesociclo | Las semanas completas hasta la descarga (nunca «bloque») | 4 a 8 semanas |
| Microciclo | La semana: normal, de descarga, corta o de vuelta | 7 días, parte el lunes |
| Sesión | La rutina del día, en el lugar donde entrenas hoy | |

Las definiciones salen de Evans 2019. Periodizar da algo más de fuerza y **nada claro en tamaño** (Moesgaard 2022): por eso solo el objetivo de fuerza alterna días pesados y medios.

## Tipos de semana

| Semana | Series | Reserva | Cuándo | Fuente |
|---|---|---|---|---|
| Normal | Las de la rutina | 1 o 2 | Casi siempre | |
| De descarga (`suave`) | La mitad hacia arriba, con el mismo peso | 2 a 4 | Cada 4, 6 u 8 semanas seguidas, o cuando la pidas | Jeff Nippard; Bell 2023; Rogerson 2024 |
| Corta (`minima`) | 1 por ejercicio, con el mismo peso | 1 o 2 | Cuando no hay tiempo | Spiering 2021; Bickel 2011 |
| Vuelta 1 y 2 | 50 % y 30 % menos | 2 a 4 la primera | Tras 14 días o más sin entrenar | Caterisano 2019 |

- En esas semanas la meta también baja: cumplirla vale como cualquier otra en Cumplimiento y en las rachas. En las dos de vuelta la meta es la mitad: en la segunda, un ejercicio de 2 series queda en 1, así que pedir 70 % haría fallar a quien hizo todo. Tampoco se acumulan Series pendientes.
- **Cada cuánto va la descarga se elige** y se ve con su fecha antes de empezar. Parte en 8, y sin fecha fija con menos de un año entrenando (Jeff Nippard: cada 4 a 8 semanas; antes del año probablemente no hace falta). 246 competidores la hacen cada 5,6 semanas en promedio (Rogerson 2024). Partir en 8 es criterio: en Coleman 2024 parar una semana no ayudó a crecer. Cambiarlo vale desde la semana siguiente.
- **Subir series:** si cumpliste la semana anterior y no bajó tu fuerza, la app propone 1 serie más en hasta 3 músculos, sin pasar del rango de tu experiencia. Partir con poco y subir según la recuperación es de Sousa 2024; el paso de 1 serie es criterio.

## ¿Un plan de un año?

Un año es el largo clásico de un macrociclo (Evans 2019), como marco y no como una rutina fija. La mayoría de los estudios de periodización dura unas 12 semanas, así que no está probado que planificar un año rinda más: por eso se recomiendan 3 meses y renovar, sobre todo a quien empieza. Que un año de pesas se puede hacer lo muestra Bloch-Ibenfeldt 2024 (64 a 75 años, 3 veces por semana y con supervisión), pero no detalla lesiones.

## Tiempo por sesión (Franco, 2026-12-29)

«Lo que dure», sin máximo, o cualquier máximo entre 15 minutos y 5 horas. Al armar rutinas se muestra cuánto durarían y se avisa si algún músculo queda con menos de 4 series semanales (Iversen 2021). Con rutinas propias que pasan del máximo se crean **copias más cortas**: sale primero la serie del músculo mejor cubierto en la semana (el orden es criterio). Las originales no cambian y al terminar el plan se puede volver.

## Quién arma las rutinas (Francois, 2026-12-29)

«Lo más personalizado posible»: al crear el plan se elige, y después todo se puede cambiar.

| Opción | Qué pone la persona | Qué pone la app |
|---|---|---|
| La app | Cuántos días, minutos, lugares con su equipo y hasta 2 zonas a priorizar | Las rutinas |
| Yo | Sus rutinas; puede crear una sin salir | Calendario, descargas y consejos |
| Entre los dos | Sus rutinas y los días que completa la app | Rutinas con lo que falta, contando lo que las propias ya cubren |

- **Cambiar después no rompe el plan.** Desde Rutinas se editan rutinas y días, y se cambia objetivo, experiencia, tiempo, prioridad y duración sin volver a la semana 1.
- **Lo que tocó la persona no se rehace.** La app guarda cómo dejó cada rutina (`temporada.hue`). Al cambiar el objetivo rehace solo las que nadie tocó. Al cambiar de lugar, en las tocadas cambia solo lo que ahí no se puede hacer. Hay «Deshacer».
- **Elegir uno mismo rinde parecido** (Rauch 2020, 17 personas, solo resumen; Baz-Valle 2019, 19 personas, donde rotar los ejercicios también subió la motivación). Que en la mezcla cada día de la app trabaje la mitad del cuerpo que más falta es criterio.

## En qué día va cada rutina (Francois, 2026-12-30)

Al crear el plan se elige **cuántos días**, de 2 a 6, y no cuáles: «hoy martes, el jueves, el viernes y el sábado» se dice al adaptar una semana. El reparto lo hace `app/reparto.js`, el mismo para crear, cambiar y adaptar.

| Regla | Respaldo |
|---|---|
| **Una rutina por día, siempre.** Si hay menos días que rutinas, alguna queda fuera; nunca se junta con otra | Decisión de Francois. Dos sesiones en un día no hacen daño, pero tampoco dan más músculo (estudio de 2022, 23 hombres, solo el resumen: `dosveces2022`). Quien quiera puede poner dos a mano |
| Piernas dos días seguidos es lo último que se acepta | Sousa 2024: el tren inferior puede pedir de 48 a 72 horas y el superior, 24 o menos |
| Otro músculo dos días seguidos se evita si se puede | Yang 2018 no vio diferencia entre días seguidos y separados |
| Cuenta lo que ya entrenaste esta semana y el domingo pasado | Lo mismo de arriba |
| Cada músculo llega primero a 4 series semanales y después a su meta | Iversen 2021 |
| Cuánto pesa cada regla | **Criterio** (`PESA`) |

**De dónde salían las dos rutinas el mismo día:** un plan creado a mitad de semana metía la semana entera en los días que quedaban, y si eran de lugares distintos, dos sesiones en uno. No era azar: era una regla mal pensada, y una prueba la daba por buena. Ahora los días que pasaron no se recuperan: con 4 por semana y 5 días por delante tocan 3.

## Cardio al final (Francois, 2026-12-29)

«¿Cardio al final?»: No, 10, 20 o 30 minutos. Va después de las pesas en cada rutina que arma la app, dentro del tiempo por sesión que elegiste, y no suma series. En el gimnasio es trotadora y en los demás lugares, trote; se cambia como cualquier ejercicio. Que las pesas vayan primero es recomendación de Jeff Nippard. Sumar cardio no frena el crecimiento del músculo (Schumann 2021); en gente entrenada, la fuerza de piernas sube menos si va en la misma sesión (Petré 2021).

## Consejos

Avisan, dicen de dónde salen y **nunca bloquean**. Van siempre en una fila cerrada («2 consejos») que se abre al tocarla, al crear el plan, en «Tu plan» y al editar una rutina (Francois, 2026-12-30). No critican un plan que la app acaba de armar. «Lo quiero así» los esconde.

| Consejo | Cuándo | Fuente |
|---|---|---|
| Poco trabajo de un músculo | Menos de 4 series por semana. «Agregarlo» lo suma | Iversen 2021 |
| Mucho en un día | Más de 11 series directas | Remmert 2025 |
| Muchas en la semana | Más del rango de tu experiencia, o de tu propia meta si es más alta. No sale en lo que pediste priorizar | Jeff Nippard |
| Ningún ejercicio pesado | Objetivo fuerza y nada de 5 a 8 repeticiones | ACSM 2026 |
| El día pasa de tu máximo | Más de 5 minutos sobre lo que pusiste | Tu propio dato |

Los dos de «mucho» cuentan solo series directas: es criterio, para no avisar de más. No se avisa por entrenar días seguidos, porque dio lo mismo (Yang 2018).

## Dónde se ve

La semana, en **Entrenamiento**; todo el plan, en su página **«Tu plan»** (Francois, 2026-12-31), que se abre desde su bloque en Entrenamiento o en Inicio. Antes iba todo en Rutinas (2026-12-29).

- **La pizarra de los días** dice las fechas de la semana («28 dic al 3 ene», y debajo «Semana 3 de 12»), cada día lleva la suya y se pasa de semana con las flechas. En una que viene se ve qué toca y con cuántas series; en una que pasó, lo que se hizo.
- **Debajo**, las rutinas del día con «Mover», «Editar» y «Quitar» (mover y quitar valen solo por esa semana), y el bloque «Tu plan», que abre la página.
- **La página «Tu plan»** (`app/plan.js`): en qué semana vas y las cifras; cada rutina del plan, una vez, con su nombre, músculos, series y minutos, y sus ejercicios al tocarla; los músculos de la semana; el calendario por mes, donde se ve cada descarga y se cambia una semana; y lo que se puede cambiar: «Objetivo, días y tiempo», «Dónde entrenas», «Descargas» y «Dejar de seguir este plan».
- **Mover** también es arrastrar en la pizarra. Si el día de destino ya tiene una rutina, se cambian. Tocar el bloque de un día abre su ventana con lo mismo (Francois, 2026-12-31).
- **Un día entrenado muestra lo que se hizo**, aunque el plan dijera otra cosa. Lo que quedó sin hacer va a un día libre, sin cambiar las semanas que vienen.
- Una rutina del plan que se llamaría igual que otra se guarda como «Torso A · plan», y no como «Torso A 2».

## Lugares

«¿Dónde entrenas hoy?» (Gimnasio, Casa o Parque, cada uno con su equipo) cambia los ejercicios **de esa sesión** (`S.hoyEx`), no la rutina:

1. Se queda lo que se puede hacer ahí.
2. Si no, tu sustituto; después el mismo movimiento, uno parecido y al final otro con el mismo músculo principal.
3. Si no hay ninguno, sus series pasan a otro ejercicio de hoy del mismo músculo. Si tampoco, la app avisa y queda pendiente.

Sin pesas el rango llega a 40 repeticiones cerca del fallo (Iversen 2021; Lopez 2020), tanto en un cambio de lugar por hoy como en las rutinas de una temporada armada para la casa o el parque (`liv` en cada ejercicio); al cambiar las repeticiones a mano, manda lo que ponga la persona. **La fuerza máxima mejora más con cargas altas:** semanas enteras sin pesas cuidan el músculo, pero no hacen subir igual tu fuerza.

Si cambias el lugar de siempre, la app ofrece rehacer las rutinas de la temporada para ese equipo. Conservan su nombre, sus días y lo hecho en la semana. Las rutinas del lugar anterior quedan guardadas en el plan y vuelven tal como estaban. 

**Dónde entrenas, a gusto de cada persona** (Francois, 2026-12-30): al crear el plan se marcan uno o varios lugares y, bajo cada uno, qué equipo hay ahí. La app arma la semana completa entre todos, y tocando el lugar de una rutina se cambia. En «Tu plan» › «Dónde entrenas» se cambia una rutina o todas, a cualquier lugar, y un botón vuelve a como iban antes. Cada rutina que armó la app recuerda cómo quedó en cada lugar; las propias no se tocan y ese día usan reemplazos. Se pueden agregar lugares propios con su equipo. Cambiar el objetivo borra lo guardado.

**Un día en otro lugar** (Francois, 2026-12-31): si una rutina se entrena donde no se puede hacer igual, la app cambia los ejercicios y, al terminar, recuerda con cuáles se hizo. La próxima vez en ese lugar salen los mismos. Se ven en «Tu plan», al abrir la rutina. Las series no cambian, pero lo que ahí no se puede hacer queda marcado «ahí no hay cómo» y ese día falta.

**Una rutina siempre en el mismo lugar** (Franco, 2026-12-29): en la tarjeta de la rutina, el botón del lugar la deja, por ejemplo, siempre en la casa y el resto en el gimnasio (`S.rutLugar`). Parte ahí sola cada vez y un día suelto se puede cambiar igual. Va por rutina, no por músculo: una sesión se hace en un solo lugar.

## Adaptar la semana (Franco, 2026-12-29)

En Inicio hay un solo bloque (`planInicio`): resume el plan o invita a crearlo.

«¿Puedes menos días esta semana?», en Entrenamiento, cualquier día. Se eligen los días que quedan y los minutos, y la app reparte lo que falta (`app/adaptar.js`). Vale hasta el domingo y las rutinas guardadas no cambian.

| Regla | Respaldo |
|---|---|
| Las series que faltan van a los días que quedan | Con las mismas series el músculo crece parecido (Pedersen 2024, Lasevicius 2019, Pelland 2026). Jordan Feigenbaum recomienda sumarlas a las otras sesiones |
| Los días seguidos sirven | Yang 2018. Algunos entrenadores prefieren un descanso entremedio |
| Hasta 10 series de un músculo por día | Brad Schoenfeld, 8 a 10; Israetel, 5 a 8; Henselmans, 6 a 10; Remmert 2025, sobre 11 no se nota más |
| Primero 4 series semanales por músculo, después tu meta y al final el resto de tus rutinas | El mínimo es de Iversen 2021; ir por prioridad, de Stronger by Science |
| Lo que no cabe se suelta: el lunes parte normal y no quedan Series pendientes | Stronger by Science |
| Qué serie va en qué día y hasta 5 series de un mismo ejercicio | **Criterio.** Nadie da una fórmula |

- **No hay acuerdo entre los expertos:** Barbell Logic prefiere mover o saltar la sesión perdida antes que apretar la semana. Por eso el tiempo por día lo pone la persona y parte en el de siempre: no arma sesiones dobles, y si faltan días suelta lo que no cabe.
- **La fuerza** mejora algo más con más días: una semana corta no la frena, pero no conviene como costumbre.
- **La meta de la semana no baja.** Si no se alcanza a cubrir, Cumplimiento lo muestra tal cual. Solo baja en una semana de descarga.
- **Se rearma sola:** se guardan los días y los minutos, no el reparto. Lo que no se hizo el viernes pasa al sábado.
- Usa los ejercicios de tus rutinas, para seguir desde tu último peso. Un día es una sola sesión, en un solo lugar.

## Cómo se mide el avance

- **Entre ejercicios distintos se comparan series por músculo**, no kilos: es la medida que usan los estudios de volumen (Pelland 2026). Series × repeticiones × kilos cambia con la palanca, la máquina y tu peso, así que solo sirve para comparar un ejercicio consigo mismo.
- **Sin peso externo** (flexiones, sentadilla al aire) la carga no cambia: el avance sale de las repeticiones, con la tabla de Nuzzo 2023. Supone que tu peso corporal sigue parecido.
- **Un ejercicio nuevo entra al promedio con lo que ya llevabas** (`avanceConjunto`, `app/progreso.js`) y desde ahí suma o resta lo suyo. Es una forma de promediar tus datos, no un resultado de un estudio.

## Los dos casos de Franco

Están probados en `scripts/pruebas/probar_app.cjs` (`temporada:`):

- **Parte en la casa y a las dos semanas pasa al gimnasio:** mismas rutinas, días, metas y número de semana, con ejercicios nuevos. El avance no baja.
- **Semana 24, día de pierna sin gimnasio:** cada ejercicio cambia por otro con el mismo músculo principal y las mismas series. La rutina guardada queda igual y la semana cuenta lo mismo.

## Lo que falta

- El conector de IA no ve la semana adaptada ni los lugares por rutina.
- La comida: «Bajar de peso» planifica solo el entrenamiento.
- Llegar a un peso máximo en una fecha (bajar el volumen antes de competir).
- El conector de IA todavía no ve ni cambia la temporada.
- Que un kinesiólogo revise los reemplazos y las relaciones de músculos.
