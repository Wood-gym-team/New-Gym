# Auditoría de Woodgym

Franco la pidió el 2026-12-25: «mejora primero todo lo que tenemos, audita todo y [anota] todo lo que falte, cada detalle». Acá queda **todo lo que falta**, con quién lo tiene que resolver. Se marca con `[x]` al terminarlo. Lo que ya estaba en «Pendientes abiertos» de `BITACORA.md` no se repite: al final está el resumen.

**Qué se revisó:** los textos y datos de los 341 ejercicios, las 341 animaciones (el esqueleto en 10 momentos del movimiento, no solo al inicio y al final), 63 pantallas de la app, el código que no se usa, el conector de IA, la seguridad del repo y los documentos.
**Qué no se pudo revisar desde acá:** la app en un iPhone o un Android de verdad, y Supabase por dentro (correo, permisos, respaldos).

## Corregido en esta revisión

- [x] **El botón ⋯ de cada opción** volvió a verse en la sesión y en Editar rutina: abre cómo se hace el ejercicio. Estaba escondido desde el PR 171.
- [x] **«0×9» en dominadas y otros sin peso:** ahora dice «9 reps». El informe además muestra kg o lb según lo que use la persona.
- [x] **10 animaciones donde el peso o el pie se metía en el cuerpo o en el equipo** a mitad del movimiento, o la mano no llegaba a la barra: curl sentado, curl martillo cruzado, curl Zottman, remo con mancuerna, zancadas, step-ups (mancuernas y barra), curl femoral de pie, rumano a una pierna y dominada arquera.
- [x] **Una animación corregida ahora sí llega al celular.** Antes cada archivo se guardaba para siempre y quien ya la había visto se quedaba con la vieja.
- [x] **Textos de ejercicios con errores:** cruce de polea a un brazo decía la mano equivocada, el remo al mentón en polea mandaba los codos hacia adelante, un remo en polea baja se llamaba «polea alta», la búlgara hablaba de una imagen que ya no existe.
- [x] **Nombres que se pisaban:** «Press de pecho en máquina (o Smith)», «Press inclinado en Smith o máquina» y «Sentadilla hack (o en Smith)» pierden el paréntesis, porque cada versión ya tiene su ejercicio.
- [x] **Textos que le hablaban solo a hombres** («Párate derecho», «Arrodillado»): 24 pasan a frases que sirven para todos.
- [x] **El conector de IA** ya ve la ayuda de banda, el lastre y el peso corporal, y calcula la fuerza igual que la app.
- [x] **App más liviana:** el catálogo que baja el celular pasó de 319 a 199 KB, y salieron cálculos y estilos que ya no mostraban nada. También se sacan del celular las fotos viejas.
- [x] **Más fácil de tocar y de leer con lector de pantalla:** ✕ y Cambiar en Editar rutina, y el buscador de ejercicios.
- [x] **Documentos atrasados:** `README.md` decía que la app no estaba empezada, y `ROADMAP.md` tenía como pendientes cosas ya hechas.
- [x] **`verificar.sh`** ahora también avisa si un script de Python quedó con un error de escritura.

### Segunda vuelta: ejercicio por ejercicio (2026-12-25)

- [x] **Textos completos en los 341:** cómo ponerse, cómo tomarlo, hasta dónde llegar y cómo volver. 233 se escribieron de nuevo y a casi todos los demás se les retocó algo.
- [x] **Texto y animación dicen lo mismo:** vuelos con la frente apoyada (decía pecho), laterales en máquina (decía pecho y la espalda va apoyada), cruce de polea (las manos se juntan más abajo), pinza de discos, abductores (un consejo contradecía a un paso) y jalón arrodillado (se llamaba remo).
- [x] **Consejos sin respaldo, fuera o corregidos:** que juntar los pies en la prensa o la hack trabaja más el cuádriceps ([no hay diferencia clara](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7369968/)), que inclinarse en gemelos tipo burro estira más la pantorrilla, que el remo supino trabaja más el dorsal bajo y que el jalón supino usa más el bíceps.
- [x] **Banco inclinado a unos 30° en todos los press** (antes unos decían 30° y otros 45°): [es donde más trabaja el pecho de arriba](https://pmc.ncbi.nlm.nih.gov/articles/PMC7579505).
- [x] **Seguridad:** topes en la prensa en Smith y en el press JM, seguros en prensas y hack, y sacar el pie con cuidado de la banda en dominadas.
- [x] **Tipo y cansancio iguales en ejercicios iguales:** press de hombro en máquina de palanca, rodillo con barra y leñador de abajo hacia arriba.
- [x] **Buscador:** salen nombres que llevaban a otro ejercicio («péndulo», «chin ups» en la dominada normal) y entran los que faltaban.
- [x] **`validar_datos.py`** avisa si un texto queda muy corto, sin punto, en masculino o repetido, o si dos ejercicios se llaman igual.

## Tienen que decidir Franco e Italo

Cambian lo que la gente ve en sus números, o borran algo. No se tocó nada de esto.

### Músculos secundarios (cada uno suma media serie en la semana)

Ejercicios casi iguales sumaban distinto. Franco aprobó el 2026-12-25 aplicar **solo lo que tiene estudio** (`[x]`); las animaciones de esos ejercicios se volvieron a dibujar. Cambia las series por músculo de todos, también las de semanas pasadas: Franco dio el visto bueno para fusionar el 2026-12-25, al preguntarle también si Italo estaba de acuerdo. Lo que dice `[ ]` sigue como estaba.

| Grupo | Propuesta | A cuántos les cambia | Respaldo |
|---|---|---|---|
| [x] Remos | Todos suman hombro posterior | 8 | [Con estudio](https://pubmed.ncbi.nlm.nih.gov/26422610/): en el remo invertido pasa de 60 % de su máximo. En el sentado trabaja [menos que en el pec deck inverso](https://pubmed.ncbi.nlm.nih.gov/24947920/), por eso va como secundario |
| [x] Trapecio en remos | Todos suman trapecio | 16 | [Con estudio](https://pmc.ncbi.nlm.nih.gov/articles/PMC449729): la mayor actividad del trapecio medio fue en el remo sentado |
| [x] Sentadillas y prensas | Todas suman aductores | 14 | [Con estudio](https://link.springer.com/article/10.1007/s00421-019-04181-y): el aductor creció más con sentadilla profunda que con media. [Otro](https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/) también lo vio crecer |
| [ ] Zancadas, búlgaras y a una pierna | Todas suman aductores | 14 | **Sin estudio directo encontrado.** Sería por igualdad con la sentadilla |
| [x] Aperturas de pecho | Todas suman hombro anterior | 4 | [Con estudio](https://pmc.ncbi.nlm.nih.gov/articles/PMC7675616): trabaja, aunque menos que en el press |
| [x] Vuelos posteriores | Todos suman trapecio | 2 | [Con estudio](https://pubmed.ncbi.nlm.nih.gov/12774999/): abrir los brazos hacia atrás es de lo que más activa el trapecio medio |
| [x] Curls de bíceps | Todos suman antebrazo | 11 | [Con estudio](https://pubmed.ncbi.nlm.nih.gov/36976950/): el braquiorradial trabaja con los tres agarres, también con la palma hacia arriba. Cambia la propuesta anterior, que lo dejaba solo para agarre neutro |
| [x] Dominadas | Todas suman antebrazo | 7 | [Con estudio](https://pubmed.ncbi.nlm.nih.gov/28011412/): actividad parecida con todos los agarres. Los jalones quedan como están: no se encontró medición |
| [x] Curl femoral | Todos suman pantorrilla | 5 | [Con estudio](https://pure.psu.edu/en/publications/examining-the-role-of-the-gastrocnemius-during-the-leg-curl-exerc/): el gemelo ayuda a doblar la rodilla |
| [x] `push_press` y `press_hombro_un_brazo` | Suman hombro lateral, como los otros press de hombro | 2 | [Con estudio](https://pubmed.ncbi.nlm.nih.gov/23096062/) en press con barra y mancuernas; a un brazo, por igualdad |
| [ ] Peso muerto sumo y hexagonal | Suman lo mismo que el peso muerto (espalda y antebrazo) | 2 | **Sin estudio directo encontrado.** Por igualdad |
| [x] Hip thrust y puentes | Dejarlos sin cuádriceps | 0 | [Con estudio](https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/): el cuádriceps creció bastante menos que con sentadilla |

- [ ] `prensa_pies_bajos` es la única prensa que no suma isquios y glúteos. Falta decidir si se empareja con las demás.

### Ejercicios que parecen repetidos

Unirlos ordena la lista, pero hay que pasar el historial de uno al otro para que nadie pierda su avance.

- [ ] `lateral_polea` y `lateral_polea_baja`
- [ ] `press_banca_maquina` y `press_pecho_palanca`; `press_hombro_maquina` y `press_hombro_palanca` (pila de pesos o discos)
- [ ] `triceps_polea`, `triceps_polea_barra` y `triceps_polea_v`
- [ ] `prensa_pies_bajos` y `prensa_pies_juntos`
- [ ] `remo_mancuernas_dos` y `remo_mancuerna_neutro`

### Músculos que la app no cuenta por separado

- [ ] Glúteo medio, cuello, tibial y flexores de la cadera no tienen grupo. La rotación externa cuenta como hombro posterior.
- [ ] Isquios y glúteos van juntos: hoy no se ve si a alguien le falta uno de los dos.

### Archivos que nadie usa

- [ ] `app/fotos/` (8,4 MB, 596 fotos antiguas) y `scripts/armar_miniaturas.py`: esperar unos días con las animaciones publicadas.
- [ ] `app/iconos/poses/`, `app/iconos/paginas/cuenta.webp` y `app/iconos/progreso-transparente.webp` (0,9 MB): se publican y la app no los muestra.
- [ ] `prueba.png`, en la raíz: una captura de una prueba antigua.
- [ ] Ramas viejas: 12 `claude/project-thread-*`, 4 más de `claude/` y 3 de `codex/`. Hay que mirar cada una antes de borrarla.

## Falta hacer en la app

- [x] **Anotar segundos** (hecho el 2026-12-26). Plancha, plancha lateral, pinza de discos, paseo del granjero y escaladores ya se anotan en segundos; la caminata de monstruo sigue en pasos. Destraba sentadilla en la pared, hollow, L-sit, pino, front lever y planche.
- [ ] **Fondos asistidos en máquina:** más ayuda se lee como más peso (está en Pendientes, hay que decidir qué pasa con lo ya anotado).
- [ ] **La prioridad promete más de lo que hace:** Editar rutina dice «qué se recorta primero si falta tiempo», pero la app no recorta nada. Hoy solo ordena la rutina Comodín y avisa al reordenar. O se hace el recorte, o se cambia el texto.
- [ ] **Coma o punto:** en la sesión la casilla dice «102.5» y el resto de la app «102,5».
- [ ] **Un día puede decir «Entrenado» arriba y «Libre» abajo** en Entrenamiento, si se entrenó sin tener rutina ese día.
- [ ] **Avisos de orden que la sesión ya no mostraba** («Ojo: tríceps antes de press…» al abrir, «La última vez lo hiciste de 2.º»): se calculaban sin mostrarse y se sacaron. El aviso al reordenar sigue. ¿Los quieren de vuelta?
- [ ] **Letras de 10 y 11 px** en 22 textos chicos (gráficos y etiquetas): cuesta leerlas.
- [ ] **Barras de los gráficos:** cada semana mide 19 px de ancho; con el dedo es fácil tocar la de al lado.

## Falta hacer en los ejercicios

- [x] **Diferencia entre principal y secundarios:** en la ficha, el muñeco va gris, con el principal en rojo y los secundarios en dorado apagado con líneas finas, y con leyenda. En las animaciones se dejan los colores como están (Franco, 2026-12-25).
- [ ] **Músculo casi tapado** por la postura: abductores en máquina, plancha, curl femoral sentado, rotación externa con mancuerna y hip thrust. Hay que probar otros ángulos de cámara; mientras, la ficha igual muestra el muñeco con los músculos.
- [ ] **La muñeca en la sentadilla frontal** pasa por 1° el límite que nos pusimos (91° y el tope es 90°). A la vista no se nota.
- [ ] **Versión mujer** en los ejercicios que más hacen las mujeres: glúteo, pierna y tren inferior (en curso desde el 2026-12-26). El cuerpo está armado; falta terminar su diseño y después dibujar esos. Pasos en `herramientas/muneco-3d/PLAN.md`, etapa 5.
- [x] **8 ejercicios nuevos** (Franco, 2026-12-26): plancha Copenhague, nórdico inverso, flexión de cadera con banda, abducción de cadera de lado en el suelo, abducción de pie con banda, sentadilla con cinturón, flexión plus y flexiones en anillas o TRX.
- [x] **12 ejercicios nuevos más** (Franco, 2026-12-26): curl de espaldas a la polea, hip thrust a una pierna, zancada con el pie de adelante elevado, rotación interna en polea, hip thrust con banda, remo con mochila, flexión esfinge, flexión explosiva, fondos en barra recta y limpiaparabrisas; buenos días y face pull con banda.
- [ ] **Subescapular sin grupo propio:** la rotación interna en polea cuenta como hombro anterior, porque la app no tiene un grupo para ese músculo.

## Lo de afuera (ya está en «Pendientes abiertos»)

- **Seguridad:** GitHub ya revisa claves filtradas y bloquea subirlas (comprobado el 2026-12-25). Falta prender Dependabot y el resto de los pasos de Italo.
- **Supabase:** correr `supabase/cambios/0001-errores.sql`, activar el respaldo diario y probar que se puede recuperar, confirmar correos y revisar el Security Advisor.
- **Probar en celulares de verdad:** animaciones, vidrio, arrastrar y marcar series, en iPhone y Android.
- **Derechos del modelo 3D** (Tripo), licencia del repo y si vuelve a ser privado.
