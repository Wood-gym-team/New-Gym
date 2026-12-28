# Planificación por temporada y lugares

Pedido de Franco (2026-12-28): que la app planifique por temporada (macro, meso, microciclo y sesión) para cualquier objetivo, y que cambiar de rutina, de lugar o de ejercicio no rompa el progreso. El código está en `app/temporada.js`; cada número, en `ciencia/numeros.json`.

## Las cuatro partes

| Nivel | En la app | Cuánto dura |
|---|---|---|
| Macrociclo | La temporada, con su objetivo | 8, 12, 24 o 52 semanas |
| Mesociclo | Un bloque | 4 semanas |
| Microciclo | La semana: normal, suave, mínima o de vuelta | 7 días, parte el lunes |
| Sesión | La rutina del día, en el lugar donde entrenas hoy | |

Las definiciones salen de Evans 2019. Periodizar da algo más de fuerza y **nada claro en tamaño** (Moesgaard 2022): por eso solo el objetivo de fuerza alterna días pesados y medios.

## Tipos de semana

| Semana | Series | Reserva | Cuándo | Fuente |
|---|---|---|---|---|
| Normal | Las de la rutina | 1 o 2 | Casi siempre | |
| Suave | La mitad, con el mismo peso | 2 a 4 | La octava semana seguida, o cuando la pidas | Jeff Nippard; Bell 2023 |
| Mínima | 1 por ejercicio, con el mismo peso | 1 o 2 | Cuando no hay tiempo | Spiering 2021; Bickel 2011 |
| Vuelta 1 y 2 | 50 % y 30 % menos | 2 a 4 la primera | Tras 14 días o más sin entrenar | Caterisano 2019 |

- En esas semanas la meta también baja: cumplirla vale como cualquier otra en Cumplimiento y en las rachas. En las dos de vuelta la meta es la mitad: en la segunda, un ejercicio de 2 series queda en 1, así que pedir 70 % haría fallar a quien hizo todo. Tampoco se acumulan Series pendientes.
- Con menos de un año entrenando no se programa la suave (Jeff Nippard). Ponerla cada 8, el extremo largo de su rango, es criterio: en Coleman 2024 parar una semana no ayudó a crecer.
- **Subir series:** si cumpliste la semana anterior y no bajó tu fuerza, la app propone 1 serie más en hasta 3 músculos, sin pasar del rango de tu experiencia. Partir con poco y subir según la recuperación es de Sousa 2024; el paso de 1 serie es criterio.

## Lugares

«¿Dónde entrenas hoy?» (Gimnasio, Casa o Parque, cada uno con su equipo) cambia los ejercicios **de esa sesión** (`S.hoyEx`), no la rutina:

1. Se queda lo que se puede hacer ahí.
2. Si no, tu sustituto; después el mismo movimiento, uno parecido y al final otro con el mismo músculo principal.
3. Si no hay ninguno, sus series pasan a otro ejercicio de hoy del mismo músculo. Si tampoco, la app avisa y queda pendiente.

Sin pesas el rango llega a 40 repeticiones cerca del fallo (Iversen 2021; Lopez 2020), tanto en un cambio de lugar por hoy como en las rutinas de una temporada armada para la casa o el parque (`liv` en cada ejercicio); al cambiar las repeticiones a mano, manda lo que ponga la persona. **La fuerza máxima mejora más con cargas altas:** semanas enteras sin pesas cuidan el músculo, pero no hacen subir igual tu fuerza.

Si cambias el lugar de siempre, la app ofrece rehacer las rutinas de la temporada para ese equipo. Conservan su nombre, sus días y lo hecho en la semana.

## Cómo se mide el avance

- **Entre ejercicios distintos se comparan series por músculo**, no kilos: es la medida que usan los estudios de volumen (Pelland 2026). Series × repeticiones × kilos cambia con la palanca, la máquina y tu peso, así que solo sirve para comparar un ejercicio consigo mismo.
- **Sin peso externo** (flexiones, sentadilla al aire) la carga no cambia: el avance sale de las repeticiones, con la tabla de Nuzzo 2023. Supone que tu peso corporal sigue parecido.
- **Un ejercicio nuevo entra al promedio con lo que ya llevabas** (`avanceConjunto`, `app/progreso.js`) y desde ahí suma o resta lo suyo. Es una forma de promediar tus datos, no un resultado de un estudio.

## Los dos casos de Franco

Están probados en `scripts/pruebas/probar_app.cjs` (`temporada:`):

- **Parte en la casa y a las dos semanas pasa al gimnasio:** mismas rutinas, días, metas y número de semana, con ejercicios nuevos. El avance no baja.
- **Semana 24, día de pierna sin gimnasio:** cada ejercicio cambia por otro con el mismo músculo principal y las mismas series. La rutina guardada queda igual y la semana cuenta lo mismo.

## Lo que falta

- La comida: «Bajar de peso» planifica solo el entrenamiento.
- Llegar a un peso máximo en una fecha (bajar el volumen antes de competir).
- El conector de IA todavía no ve ni cambia la temporada.
- Que un kinesiólogo revise los reemplazos y las relaciones de músculos.
