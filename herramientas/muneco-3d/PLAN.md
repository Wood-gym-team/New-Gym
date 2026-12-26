# Plan: todos los ejercicios con nuestro muñeco

Lo pidió Franco (2026-12-25): que ningún ejercicio de la app se muestre con fotos genéricas de gente en un gimnasio. Incluye los del catálogo y los que se agreguen después: gimnasio, calistenia y casa. Puede tomar días; lo que importa es que quede bien.

## Reglas

- **Todo basado en la ciencia, nada inventado** (Franco, 2026-12-25). Un ejercicio está listo cuando `python3 biomecanica.py <ejercicio>` termina en `BIOMECÁNICA OK` y alguien lo miró dibujado al inicio y al final. Lo que no tiene estudio se anota como criterio, no se disfraza.
- Se usa el cuerpo de Italo. La versión mujer viene después, en otra conversación, con ese mismo diseño y los músculos igual de marcados.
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
- [ ] 5. **Versión mujer** de todos, en otra conversación.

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

## Espera respuesta de Italo

1. ¿Se puede usar el modelo en una app que se vende? Franco dice que se generó con el plan gratis de Tripo, y [la ayuda de Tripo](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially) dice que con ese plan los derechos quedan para ellos. Franco decidió publicarlas sin esperar (2026-12-25); sigue por aclarar.
2. ¿Está de acuerdo con cambiar las fotos por estas imágenes?
