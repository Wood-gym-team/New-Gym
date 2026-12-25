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

## Tienen que decidir Franco e Italo

Cambian lo que la gente ve en sus números, o borran algo. No se tocó nada de esto.

### Músculos secundarios (cada uno suma media serie en la semana)

Ejercicios casi iguales suman distinto. Propuesta: que los del mismo movimiento sumen lo mismo. Falta respaldar cada fila con un estudio antes de aplicarla, y va a cambiar un poco las series de las semanas pasadas.

| Grupo | Hoy | Propuesta |
|---|---|---|
| [ ] Remos | 12 suman hombro posterior; 8 no (`remo_barra_supino`, `remo_smith`, `remo_landmine`, `remo_t_barra`, `remo_mancuerna_neutro`, `remo_polea_un_brazo`, `remo_polea_cuerda_alto`, `remo_banco_barra`) | Todos bíceps y hombro posterior; lumbar solo si el torso va inclinado sin apoyo |
| [ ] Trapecio en remos | Lo suman `remo_barra`, `remo_t`, `remo_pecho_apoyado` y `remo_polea_cuerda_alto` | O todos los remos, o ninguno |
| [ ] Sentadillas y zancadas | Aductores solo en `sentadilla`, `sentadilla_caja`, `sentadilla_abierta`, `prensa`, `hack_smith`, `bulgara`, `bulgara_sin_peso` y `zancadas` | Todas las que bajan profundo, o ninguna |
| [ ] Aperturas de pecho | `cruce_polea`, `pec_deck`, `aperturas_mancuernas` y `aperturas_declinadas` no suman hombro anterior; las otras 5 sí | Todas |
| [ ] Vuelos posteriores | `vuelos_posteriores` y `pec_deck_inverso` no suman trapecio; los otros 7 sí | Todos |
| [ ] Curls de bíceps | 15 suman antebrazo y 11 no, sin un criterio claro | Solo los de agarre neutro o palmas abajo |
| [ ] Dominadas | Antebrazo solo en supinas, neutras y con lastre | Todas o ninguna |
| [ ] Curl femoral | Pantorrilla en 3 de 8 | Todos o ninguno |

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

- [ ] **Anotar segundos.** Plancha, plancha lateral, pinza de discos, paseo del granjero, escaladores y caminata de monstruo se anotan hoy como repeticiones. También destraba sentadilla en la pared, hollow, L-sit, pino, front lever y planche.
- [ ] **Fondos asistidos en máquina:** más ayuda se lee como más peso (está en Pendientes, hay que decidir qué pasa con lo ya anotado).
- [ ] **La prioridad promete más de lo que hace:** Editar rutina dice «qué se recorta primero si falta tiempo», pero la app no recorta nada. Hoy solo ordena la rutina Comodín y avisa al reordenar. O se hace el recorte, o se cambia el texto.
- [ ] **Coma o punto:** en la sesión la casilla dice «102.5» y el resto de la app «102,5».
- [ ] **Un día puede decir «Entrenado» arriba y «Libre» abajo** en Entrenamiento, si se entrenó sin tener rutina ese día.
- [ ] **Avisos de orden que la sesión ya no mostraba** («Ojo: tríceps antes de press…» al abrir, «La última vez lo hiciste de 2.º»): se calculaban sin mostrarse y se sacaron. El aviso al reordenar sigue. ¿Los quieren de vuelta?
- [ ] **Letras de 10 y 11 px** en 22 textos chicos (gráficos y etiquetas): cuesta leerlas.
- [ ] **Barras de los gráficos:** cada semana mide 19 px de ancho; con el dedo es fácil tocar la de al lado.

## Falta hacer en los ejercicios

- [ ] **Pasos más completos:** los 61 básicos explican bien cada paso; muchos de los otros 280 son muy cortos.
- [ ] **Dificultad parecida, dato distinto:** `rueda_abdominal` es aislado y de fatiga baja, y `rueda_barra`, compuesto y media. `press_hombro_maquina` es media y `press_hombro_palanca`, alta. Cambia el descanso que se sugiere.
- [ ] **Colores del músculo:** el secundario se distingue poco del principal. Arreglarlo es volver a dibujar los 341.
- [ ] **Músculo casi tapado** por la postura: abductores en máquina, plancha, curl femoral sentado, rotación externa con mancuerna y hip thrust. Hay que probar otros ángulos de cámara; mientras, la ficha igual muestra el muñeco con los músculos.
- [ ] **La muñeca en la sentadilla frontal** pasa por 1° el límite que nos pusimos (91° y el tope es 90°). A la vista no se nota.
- [ ] **Versión mujer** de todos (Franco: después, en otra conversación).
- [ ] **20 ejercicios nuevos propuestos**, esperando el visto bueno. Primero: plancha Copenhague, nórdico inverso, flexión de cadera con banda, abducción de cadera acostado, abducción de pie con banda, sentadilla con cinturón, flexión plus y flexiones en anillas o TRX. Después: curl de espaldas a la polea, hip thrust a una pierna, zancada con el pie de adelante elevado, rotación interna en polea, hip thrust con banda, remo con mochila, flexión esfinge, flexión explosiva, fondos en barra recta y limpiaparabrisas; buenos días y face pull con banda.

## Lo de afuera (ya está en «Pendientes abiertos»)

- **Seguridad:** GitHub ya revisa claves filtradas y bloquea subirlas (comprobado el 2026-12-25). Falta prender Dependabot y el resto de los pasos de Italo.
- **Supabase:** correr `supabase/cambios/0001-errores.sql`, activar el respaldo diario y probar que se puede recuperar, confirmar correos y revisar el Security Advisor.
- **Probar en celulares de verdad:** animaciones, vidrio, arrastrar y marcar series, en iPhone y Android.
- **Derechos del modelo 3D** (Tripo), licencia del repo y si vuelve a ser privado.
