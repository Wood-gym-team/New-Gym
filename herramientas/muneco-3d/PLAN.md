# Plan: todos los ejercicios con nuestro muñeco

Lo pidió Franco (2026-12-25): que ningún ejercicio de la app se muestre con fotos genéricas de gente en un gimnasio. Incluye los del catálogo y los que se agreguen después: gimnasio, calistenia y casa. Puede tomar días; lo que importa es que quede bien.

## Reglas

- **Todo basado en la ciencia, nada inventado** (Franco, 2026-12-25). Un ejercicio está listo cuando `python3 biomecanica.py <ejercicio>` termina en `BIOMECÁNICA OK` y alguien lo miró dibujado al inicio y al final. Lo que no tiene estudio se anota como criterio, no se disfraza.
- Se usa el cuerpo de Italo. La versión mujer viene después, en otra conversación, con ese mismo diseño y los músculos igual de marcados.
- La app no cambia hasta que Italo y Franco lo acuerden: las fotos actuales son una decisión de Italo (`DECISIONES.md`, 2026-11-23).
- Todo con herramientas gratis.

## Etapas

- [x] 1. **Los 61 básicos** (empuje 18, tirón 18, pierna 18, abdomen 7), los que usan las rutinas a la medida.
- [ ] 2. **Los otros 240 del catálogo**, por familias, porque cada familia comparte postura y equipo:
  - [ ] a. Variantes con equipo que ya existe: agarres, anchos, un brazo o una pierna, Smith, polea y barra.
  - [ ] b. Peso muerto, encogimientos, remo al mentón, buenos días y press de pie con barra.
  - [ ] c. Bíceps, tríceps, antebrazo y muñeca.
  - [ ] d. Peso corporal: flexiones, fondos, dominadas, sentadillas, puentes y curl nórdico.
  - [ ] e. Abdomen en el suelo y en banco.
  - [ ] f. Equipo nuevo por modelar: pesa rusa, balón, banda, barra hexagonal, landmine, TRX, banco declinado y predicador.
- [ ] 3. **Llevarlos a la app**: elegir formato y peso, reemplazar las fotos y probar en iPhone y Android. Necesita el acuerdo de los dos y la licencia del cuerpo.
- [ ] 4. **Ejercicios nuevos** de casa y calistenia. Primero se agregan a `data/ejercicios.json` con textos propios; la lista la aprueban Franco e Italo.
- [ ] 5. **Versión mujer** de todos, en otra conversación.

## Falta ciencia

En estos básicos solo está comprobado que las articulaciones no pasan su límite normal; la ejecución se apoya en la técnica usual y falta un estudio que la mida: aperturas con mancuernas, pec deck, cruce de poleas, press francés, jalón con brazos rectos, pullover en polea, step up, extensión de espalda, sissy, crunch en polea, Pallof, leñador e inclinación lateral. El detalle de cada uno está en `rangos.py`.

## Espera respuesta de Italo

1. ¿El plan con que generó el modelo en Tripo permite usarlo en una app que se vende?
2. ¿Está de acuerdo con cambiar las fotos por estas imágenes?
