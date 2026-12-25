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
  - [ ] Dibujarlos en movimiento y que Franco e Italo los miren.
- [ ] 3. **Llevarlos a la app**: elegir formato y peso, reemplazar las fotos y probar en iPhone y Android. Necesita el acuerdo de los dos y la licencia del cuerpo.
- [ ] 4. **Ejercicios nuevos** de casa y calistenia. Primero se agregan a `data/ejercicios.json` con textos propios; la lista la aprueban Franco e Italo.
- [ ] 5. **Versión mujer** de todos, en otra conversación.

## Falta ciencia

En estos 43 está comprobado que las articulaciones no pasan su límite normal, pero falta un estudio que mida la ejecución, que por ahora se apoya en la técnica usual. El detalle de cada uno está en `rangos.py`.

- **Empuje:** pec deck, cruce de poleas y desde polea baja, aperturas en polea con un brazo, press cerrado con mancuernas, press landmine.
- **Tríceps:** máquina, press JM, press Tate.
- **Tirón:** pullover en polea, encogimiento inclinado.
- **Antebrazo:** los curls y extensiones de muñeca, curl de dedos, rodillo, pinza con discos, paseo del granjero.
- **Pierna y espalda baja:** step up (con y sin barra), patada de glúteo en polea, sissy, swing con pesa rusa, extensión de espalda.
- **Abdomen:** crunch en polea (de rodillas, sentado y de pie), crunch oblicuo, elevación de piernas en banco, navaja, escaladores, giro ruso, Pallof con y sin giro, leñador en los dos sentidos, giro con landmine e inclinaciones laterales.

## Espera respuesta de Italo

1. ¿Se puede usar el modelo en una app que se vende? Franco dice que se generó con el plan gratis de Tripo, y [la ayuda de Tripo](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially) dice que con ese plan los derechos quedan para ellos. Hay que aclararlo antes de llevar las imágenes a la app.
2. ¿Está de acuerdo con cambiar las fotos por estas imágenes?
