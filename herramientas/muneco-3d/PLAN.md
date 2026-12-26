# Plan: todos los ejercicios con nuestro muñeco

Lo pidió Franco (2026-12-25): que ningún ejercicio de la app se muestre con fotos genéricas de gente en un gimnasio. Incluye los del catálogo y los que se agreguen después: gimnasio, calistenia y casa. Puede tomar días; lo que importa es que quede bien.

## Reglas

- **Todo basado en la ciencia, nada inventado** (Franco, 2026-12-25). Un ejercicio está listo cuando `python3 biomecanica.py <ejercicio>` termina en `BIOMECÁNICA OK` y alguien lo miró dibujado al inicio y al final. Lo que no tiene estudio se anota como criterio, no se disfraza.
- Se usa el cuerpo de Italo. La versión mujer (desde el 2026-12-26) es ese mismo diseño con otro físico: una atleta de gimnasio natural, delgada arriba y con volumen en glúteos y piernas (Franco, 2026-12-26). Sus músculos se ven, pero más suaves que los de él. Sigue los mismos pasos: cuerpo, esqueleto, puños, músculos, ropa y posturas medidas.
- La app no cambia hasta que Italo y Franco lo acuerden: las fotos actuales son una decisión de Italo (`DECISIONES.md`, 2026-11-23).
- Todo con herramientas gratis.

## Etapas

- [x] 1. **Los 61 básicos** (empuje 18, tirón 18, pierna 18, abdomen 7), los que usan las rutinas a la medida.
- [x] 2. **Los otros 240 del catálogo**: los 301 tienen postura y rangos, y terminan en `BIOMECÁNICA OK`.
  - [x] Dibujados en movimiento (2026-12-25).
- [x] 3. **Llevarlos a la app** (2026-12-25): en `app/mov/`, en AVIF.
  - [ ] Mirarlos en un iPhone y un Android de verdad.
- [x] 4. **40 ejercicios nuevos** de casa, banda y calistenia (lista aprobada por Franco el 2026-12-25; falta que la vea Italo). Cada uno con textos propios en `data/ejercicios.json`, postura, rangos y animación.
  - [x] Casa: flexiones, de rodillas y contra la pared; plancha tocando hombros; zancada atrás, búlgara, subida a la silla, sentadilla abierta y peso muerto a una pierna, sin peso; puente con pies elevados; gemelos de pie y a una pierna sin peso; pájaro-perro; toques de talón.
  - [x] Banda elástica: remo sentado, jalón, press de pecho, press de hombro, elevación lateral, apertura hacia atrás, curl de bíceps, extensión de tríceps, sentadilla, peso muerto, curl femoral acostado, dominada asistida.
  - [x] Calistenia: dominada negativa, ancha y arquera; remo invertido con pies elevados; flexión en pica, arquera, pseudoplancha y de pino en la pared; fondos en anillas; pies a la barra; sentadilla camarón y pistola; bandera dragón; muscle-up.
  - [ ] Más adelante, cuando la app anote segundos: sentadilla en la pared, hollow, L-sit, pino en la pared, front lever y planche con rodillas recogidas.
- [x] **8 nuevos** (Franco, 2026-12-26), en `ej_nuevos.py`: plancha Copenhague, nórdico inverso, flexión de cadera con banda, abducción de lado en el suelo y de pie con banda, sentadilla con cinturón, flexión plus y flexiones en anillas.
- [x] **12 nuevos más** (Franco, 2026-12-26), en `ej_nuevos2.py`: curl de espaldas a la polea, hip thrust a una pierna y con banda, zancada con el pie de adelante elevado, rotación interna en polea, remo con mochila, flexión esfinge y explosiva, fondos en barra recta, limpiaparabrisas, buenos días y face pull con banda.
- [ ] 5. **Versión mujer** (Franco, 2026-12-26: que la creación sea idéntica a la de Italo e igual de meticulosa). **Solo en los ejercicios que más hacen las mujeres**, como hip thrust, glúteo, pierna y tren inferior; no los 361, por cómputo y peso.
  - [x] Cuerpo: `mujer.py` lo esculpe desde el de Italo. Suaviza el relieve de los músculos, le da la forma por partes y la compara con medidas de personas. Termina en `MEDIDAS OK`.
  - [x] Esqueleto, manos, músculos, short, top, zapatillas y moño: `ropa.py mujer`. El top es angosto atrás para que se vean dorsales y trapecio; adelante se tiñe de rojo cuando trabaja el pecho, igual que el short con los glúteos.
  - [ ] **Terminar el diseño.** Franco aprobó el cuerpo como base (2026-12-26) y lo va corrigiendo. Primera corrección, del mismo día: lo encontró muy de culturista y lo quiere natural, delgado arriba y con más volumen abajo. Está hecha y falta que la apruebe. Hasta entonces no se ajustan posturas ni se dibujan animaciones.
  - [ ] Elegir la lista de ejercicios. El catálogo tiene 100 con foco en tren inferior.
  - [ ] Ajustar las posturas de esa lista que no calzan con su cuerpo hasta que terminen en `BIOMECÁNICA OK`, sin mover las de él. Medidos el 2026-12-26 los 100 de tren inferior con el cuerpo nuevo, **88 cumplen sin tocar nada** y 12 no. Hay que volver a medir si cambia el cuerpo. Los de tren superior no se midieron con este cuerpo, porque ella no los hace.
    - Mancuernas que tocan la cadera o el muslo, que ahora son más anchos (5): `bulgara`, `step_ups`, `zancadas`, `zancada_atras` y `zancada_pie_elevado`.
    - Partes que tocan la máquina (2): el moño en `rumano_smith` y el muslo en `curl_femoral_tumbado`, que se hunde en el banco apenas más de lo permitido.
    - Ángulo o distancia fuera de rango (5): `hack_barra`, `peso_muerto`, `pull_through`, `sentadilla_frontal` y `sentadilla_sumo_mancuerna`.
    - Además, la mano no llega a su lugar en `sentadilla_camaron` (5 cm) y `hip_thrust_maquina` (2 cm).
  - [ ] Dibujar esos ejercicios y decidir cómo se elige en la app.

## Falta ciencia

En estos 41 está comprobado que las articulaciones no pasan su límite normal, pero falta un estudio que mida la ejecución, que por ahora se apoya en la técnica usual. El detalle de cada uno está en `rangos.py`.

- **Empuje:** pec deck, cruce de poleas y desde polea baja, aperturas en polea con un brazo, press cerrado con mancuernas, press landmine.
- **Tríceps:** máquina, press JM, press Tate.
- **Tirón:** pullover en polea, encogimiento inclinado.
- **Antebrazo:** los curls y extensiones de muñeca, curl de dedos, rodillo, pinza con discos, paseo del granjero.
- **Pierna y espalda baja:** patada de glúteo en polea, sissy, swing con pesa rusa, extensión de espalda.
- **Abdomen:** crunch en polea (de rodillas, sentado y de pie), crunch oblicuo, elevación de piernas en banco, navaja, escaladores, giro ruso, Pallof con y sin giro, leñador en los dos sentidos, giro con landmine e inclinaciones laterales.
- **Nuevos de casa, banda y calistenia** (2026-12-25), además de los 41:
  - Sin ningún estudio propio: flexión contra la pared, plancha tocando hombros, puente con pies elevados, toques de talón, dominada con banda, negativa y arquera, flexión arquera, sentadilla camarón, bandera dragón.
  - Los 8 del 2026-12-26 tienen estudio del ejercicio o del músculo, pero ninguno que se haya podido leer da los grados: cuánto baja la cadera en la Copenhague, cuánto se echa atrás el nórdico inverso y cuánto se abre la pierna son criterio.
  - De los 12 siguientes del 2026-12-26, limpiaparabrisas no tiene ningún estudio. Zancada con pie elevado, remo con mochila, flexión esfinge, fondos en barra recta, buenos días con banda y face pull con banda se apoyan en estudios de un ejercicio parecido. Los otros cinco tienen estudio del ejercicio o de uno casi igual, leído por su resumen, que no da los grados.
  - Con estudio del músculo o de un ejercicio parecido, pero no de sus ángulos: flexión en pica y de pino, pseudoplancha, sentadilla pistola hasta el fondo, press de pecho y de hombro con banda, paso sobre la barra del muscle-up.

## De dónde salen las medidas de la mujer

El muñeco mide 1,75 m, igual que el de Italo. Cada meta es la medida del estudio llevada de 1,63 m (la altura promedio de las mujeres de ANSUR II) a 1,75 m, y corrida a propósito hacia el físico que pidió Franco. Están en `METAS`, en `mujer.py`.

| Medida, en cm | Del estudio | A 1,75 m | Se corre | El muñeco |
|---|---|---|---|---|
| Ancho de hombros | 45,0 (ANSUR II) | 48,3 | −5 % | 45,3 |
| Brazo | 30,1 (Ferrari) | 32,3 | −8 % | 29,0 |
| Cintura | 73,0 (Ferrari) | 78,4 | −14 % | 67,8 |
| Cadera | 98,3 (Ferrari) | 105,5 | +8 % | 113,6 |
| Ancho de cadera | 35,3 (ANSUR II) | 37,9 | +11 % | 42,0 |
| Muslo | 56,1 (Ferrari) | 60,2 | +12 % | 67,7 |

- **ANSUR II:** encuesta de 1.986 mujeres del ejército de Estados Unidos. **Ferrari y otros (2022):** levantadoras de potencia de competencia; el brazo es el promedio entre suelto (29,5) y con fuerza (30,7).
- **Cuánto se corre cada una es criterio.** No se encontró un estudio que mida a mujeres con ese físico. Las de Ferrari son más gruesas de brazos y cintura que lo que se busca.
- **Por qué la primera versión se veía culturista:** usaba las medidas de Ferrari como proporción del muñeco de Italo, que es muy musculoso, y heredaba sus surcos marcados. Ahora las medidas van directo en cm y el relieve se suaviza músculo por músculo (`RELIEVE`).
- **Largo de los huesos:** igual proporción que el hombre. Keogh y otros (2008) midieron a 14 mujeres y 54 hombres que compiten y casi no encontraron diferencia al ajustar por altura.
- **Lo demás es criterio, sin medida propia:** pecho, antebrazo, rodilla, pantorrilla, cuello, manos, pies, busto, forma de los glúteos y relieve de cada músculo. La idea de fondo es de Janssen y otros (2000): la diferencia de músculo entre hombre y mujer es mayor arriba (cerca de 40 %) que abajo (33 %).
- **Pelo, ropa y cara lisa:** decisión de diseño. El moño se saca con `python3 ropa.py mujer --sin-pelo`.

Todo se leyó en resúmenes y extractos: los estudios completos no se pudieron abrir desde la sesión. Falta comprobar ahí las cifras, en especial cuál columna de Ferrari es de mujeres (se dedujo: en su resumen la cadera es lo único parejo entre los dos) y la altura promedio de 1,63 m.

## Espera respuesta de Italo

1. ¿Se puede usar el modelo en una app que se vende? Franco dice que se generó con el plan gratis de Tripo, y [la ayuda de Tripo](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially) dice que con ese plan los derechos quedan para ellos. Franco decidió publicarlas sin esperar (2026-12-25); sigue por aclarar.
2. ¿Está de acuerdo con cambiar las fotos por estas imágenes?
