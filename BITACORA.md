# BITÁCORA · registro de sesiones

> **Solo se agrega.** Nunca se edita ni se borra una entrada vieja, ni siquiera la propia; si algo quedó mal, se agrega una entrada nueva que lo corrige (ver `REGLAS.md`). Entradas nuevas arriba.
>
> Las únicas secciones que sí se editan son **"En curso"** y **"Pendientes abiertos"**, porque son el estado de hoy, no historia.
>
> Formato de entrada: `## fecha · quién · tema`, luego qué se hizo, qué queda pendiente y el commit. Lo decidido va además a `DECISIONES.md`.

---

## En curso

Quién está trabajando en qué ahora mismo. Anótate antes de empezar y sácate al terminar. Si vas a tocar lo mismo que alguien de esta lista, pregúntale al usuario primero.

| Desde | Quién | Rama | Qué toca |
|---|---|---|---|
| 2026-12-26 | Hilo Claude "Mejorar el tiempo de descanso" | `claude/project-thread-x60o6n` | Descanso entre ejercicios: `app/reloj.js` y dos líneas de estado en `app/index.html` y `app/guardar.js` |
| 2026-11-25 | Hilo Claude "Planificar app personal de gimnasio" | `claude/project-thread-ly2hj8` | `prototipo/index.html` (todo salvo el dibujo del muñeco) |

Desde ahora esas ramas tienen que salir de `main` y volver a `main` (ver `REGLAS.md` 8).

## Pendientes abiertos

- [ ] **Reels: definir el estilo con Francois y contarle a Italo** (2027-01-01). Francois va a enviar videos de referencia: se analizan con la skill `rea-video`. El de las pruebas le pareció muy pobre; no hacer más hasta que lo pida. Falta también decidir la cuenta, cada cuánto se publica y si llevan voz. Al muñeco le sigue faltando la respuesta de Tripo sobre los derechos, que pesa más en redes.
- [ ] **Pantalla de carga: verla en iPhone y Android y contarle a Italo** (Francois, 2026-12-31). Cambia su ruedita al abrir. En iPhone hay que quitar Woodgym de la pantalla de inicio y agregarla de nuevo para que tome su imagen; mirar que no salga blanco ni negro antes y que el logo no salte al pasar a la app. En Android, que abra sobre madera y no negro.
- [ ] **Notificaciones: activarlas en Supabase y probarlas en iPhone y Android** (Francois, 2026-12-31). Después de fusionar, pegar `supabase/cambios/0002-avisos.sql` en el SQL Editor (pasos en `docs/notificaciones.md`). Nada se ha mandado todavía a un celular de verdad: mirar que llegue la de prueba, que el descanso llegue con la pantalla bloqueada y que tocarla abra la app. Italo tiene los pasos en el issue #284. Contarle a Italo, también por el cambio en la política de privacidad, donde figura como responsable.
- [ ] **Activar las fotos en la nube** (2026-12-31): correr `supabase/cambios/0003-fotos-fisico.sql` en Supabase → SQL Editor, **antes o después** de fusionar el PR 282. Sin eso las fotos quedan en el celular y la app lo dice. Después, probar con una cuenta de verdad: aquí se probó con una copia de la base y una nube simulada.
- [ ] **Personaliza tu app, peso, macros y fotos: probarlos en iPhone y Android y contarle a Italo** (Francois, 2026-12-31). Cambia su peso obligatorio al crear la cuenta y su página «Datos personales». Mirar la cámara y las fotos HEIC, «Guardar copia», el teclado con coma en el peso y que una foto aparezca en un segundo celular. Que mire también la política de privacidad, donde figura como responsable.
- [ ] **Mis metas, Tu Inicio y pantalla encendida: probarlas en iPhone y Android** (Francois, 2026-12-31). Que la pantalla de verdad no se apague al entrenar (en iPhone instalado puede depender de su versión) y que se apague al salir.
- [ ] **Mejoras de la auditoría sin elegir** (Francois, 2026-12-31): que proponga días y minutos según lo entrenado, volver de a poco también en Inicio, ocultar ejercicios que no gustan y el mes en una página.
- [ ] **Página «Tu plan» y ventana «Todas»: probarlas en iPhone y Android y contarle a Italo** (Francois, 2026-12-31). Mirar que el ícono de carpeta abra la ventana (en su iPhone no pasaba nada y la causa exacta no se pudo reproducir), que la ventana se deslice con 20 rutinas y que arrastrar una dentro de ella no destelle en Android. Probar también una rutina en otro lugar (que vuelva igual la segunda vez) y el calendario del plan.
- [ ] **Deslizar sin que se muevan las pestañas: probarlo en iPhone y Android y contarle a Italo** (Francois, 2026-12-31). El error salió en un iPhone y ahí no se pudo probar. Mirar que las pestañas y el fondo queden quietos al bajar rápido, al abrir y cerrar ventanas, con el teclado y al volver a la app; que la franja de la hora siga igual; y si tocar la hora todavía sube al inicio de la página (puede haberse perdido).
- [ ] **Nombres de rutinas y del plan: probarlos en iPhone y Android y contarle a Italo** (Francois, 2026-12-30). Mirar que al tocar «Nombre» se abra el teclado y no tape «Guardar nombre».
- [ ] **Foto de perfil: probarla en iPhone y Android y contarle a Italo** (Francois, 2026-12-31). Mirar que se abran las fotos y la cámara, las fotos HEIC del iPhone y acercar con dos dedos. Que Italo mire también el cambio en la política de privacidad, donde figura como responsable.
- [ ] **Plan, semana y resumen nuevos: probarlos en iPhone y Android y contarle a Italo** (Francois, 2026-12-30). Cambia su resumen del 2026-12-22 y 23 y su lista discreta de entrenamientos anteriores del 2026-12-16. Mirar que arrastrar una rutina a otro día no destelle en Android y que la franja de la hora ya no salga gris en iPhone.
- [ ] **¿Una IA que ayude a adaptar la semana?** (Francois, 2026-12-30: «estoy a favor de invertir»). Propuesto: la IA entiende lo que la persona escribe y las reglas arman y revisan el plan, para que nunca salga algo sin respaldo. Falta decidirlo, y ver el costo.
- [ ] **Coma o punto en los kilos** (2026-12-30): el resumen muestra 62,5 y las casillas de la serie, 62.5. Elegir uno.
- [ ] **Estudio de dos sesiones en un día** (`dosveces2022`): faltan sus autores y leerlo entero.
- [ ] **Sesión en curso: probar en iPhone y Android el botón ✓, la barra del descanso (también con el teclado abierto) y los kilos por serie, y contarle a Italo** (Francois, 2026-12-30). Cambia sus decisiones del 2026-12-22 y 23.
- [ ] **«Según mi objetivo» arma un solo entrenamiento: probarlo en iPhone y Android y contarle a Italo** (Francois, 2026-12-30). Cambia su plan a la medida del 2026-12-09.
- [ ] **Diseño «Limpia» de la tabla de series: verlo en iPhone y Android y mostrárselo a Italo** (Francois, 2026-12-30). Cambia su placa dorada y su ★ de récord por una fila dorada con trofeo. Mirar que el trofeo no destelle en Android.
- [ ] **«Última vez» en dos líneas: verla en iPhone y Android y mostrársela a Italo** (Francois, 2026-12-30), que no quería la de una línea.
- [ ] **Tabla limpia de dominadas y fondos: probarla en iPhone y Android y contarle a Italo** (Francois, 2026-12-30). Mirar que, con el teclado abierto, Banda, Corporal y Lastre se alcancen a tocar.
- [ ] **Tema Wood: verlo en iPhone y Android y contarle a Italo** (Francois, 2026-12-30). Cambia su Carbón por defecto del 2026-12-23. El conector de IA ya lo nombra en el código, pero falta publicar la función.
- [ ] **Carpetas de rutinas: probarlas en iPhone y Android y contarle a Italo** (Francois, 2026-12-30). Mirar que arrastrar una rutina a una carpeta no destelle en Android.
- [ ] **Cardio: probarlo en iPhone y Android y contarle a Italo** (Francois, 2026-12-29). Mirar que el temporizador avise con la pantalla apagada o la app atrás, y que los minutos queden bien al volver. Falta la versión mujer de las 12 animaciones: por ahora ella ve la del hombre. No se encontró un estudio abierto con los grados de rodilla al saltar la cuerda.
- [ ] **Woodgym basada en ciencia: probarla en iPhone y Android y contarle a Italo** (Franco, 2026-12-28, PR 261). Para mirar juntos: las metas por músculo de Italo siguen (glúteos e isquios ahora tienen 10 a 12 cada uno), y el porcentaje de los sustitutos se rehízo con método (`docs/parecido.md`).
- [ ] **Técnica de 30 ejercicios sin fuente** (2026-12-28, lista en `docs/ciencia.md`): hace falta un libro, como el de la NSCA. Decidir también si se redibuja el rodillo de muñeca. Y que un kinesiólogo revise los músculos de apoyo y los reemplazos.
- [ ] **Conector de IA: desplegar la función y que vea la temporada** (2026-12-28). El código ya tiene glúteos aparte y la fuerza nueva, pero falta publicarlo.
- [ ] **Norma científica: contarle a Italo** (Franco, 2026-12-28), porque rige también para su IA y toca cosas suyas, como las metas por músculo y la fuerza estimada.
- [ ] **Filtros para elegir ejercicios: probarlos en iPhone y Android y contarle a Italo** (Franco, 2026-12-28). Reemplaza su filtro de un solo equipo del 2026-12-09.
- [ ] **Logo oficial: contarle a Italo y ver el ícono en iPhone y Android** (Franco, 2026-12-28). Cambia su mascota del 2026-11-30. Quien ya instaló la app: en Android Chrome lo ofrece solo en su menú o al actualizar; en iPhone hay que quitarla y volver a agregarla (antes, revisar que esté todo sincronizado).
- [ ] **Crear y Editar rutina con el diseño nuevo: probarlo en iPhone y Android y contarle a Italo** (Franco, 2026-12-28). Cambia cosas suyas: los tres recuadros, arrastrar las opciones ahí y el recuadro vacío al agregar.
- [ ] **Títulos fijos en la tabla de series: contarle a Italo y probarlo en iPhone y Android** (Franco, 2026-12-28). Mirar que kg, Reps y RIR queden bajo el encabezado al deslizar, sin saltos ni destellos.
- [ ] **Sin «Entrenar» arriba en Entrenamiento: contarle a Italo** (Franco, 2026-12-28). Quita ahí su botón del 2026-12-04; «¿Qué entrenas hoy?» queda solo en Inicio.
- [ ] **Flechas de cambiar en vez del ojo: probarlas en iPhone y Android y contarle a Italo** (Franco, 2026-12-28).
- [ ] **Barra del entrenamiento en curso y aviso a las 5 horas: contarle a Italo y probarlo en iPhone y Android** (Franco, 2026-12-27). Cambia que la app cerrara sola una sesión tras 12 horas sin movimiento. Mirar en Android que la barra no destelle al deslizar.
- [ ] **Entrenamiento rápido y borrar el que está en curso: contarle a Italo y probarlo en iPhone y Android** (Franco, 2026-12-27). Cambia el nombre y el lugar de su «Entrenar sin rutina».
- [ ] **Sustitutos: que Italo o alguien que sepa de biomecánica revise las 92 familias** (2026-12-27, `docs/sustitutos.md`), y pasar el conector de IA a esas familias.
- [ ] **Sustitutos por porcentaje y su comparación visual: probarlo en iPhone y Android y contarle a Italo** (Franco, 2026-12-28). El 60/40 lo reemplaza el método de `docs/parecido.md` (PR 261); falta que Franco lo dé por definitivo.
- [ ] **Sustitutos, músculos secundarios** (Franco, 2026-12-27, va en otro PR): el movimiento y el principal son obligatorios, los secundarios solo ordenan (hecho el 2026-12-28) y no hay terciarios. Revisar las 36 sugerencias (de 888) que no comparten ningún secundario, las fichas que no calzan (la búlgara lista aductores y la búlgara en Smith no) y si plancha y escaladores se separan. Cambiar secundarios mueve el volumen semanal.
- [ ] **Series pendientes: contarle a Italo** (Franco, 2026-12-27) que ya no sale sin rutinas propias y que se puede quitar por la semana. Franco decidió el mismo día que se queda prendida, como la hizo Italo.
- [ ] **Seis errores de Entrenamiento: contarle a Italo y probarlos en iPhone y Android** (Franco, 2026-12-27). Lo que más se nota: el RIR ya no viene en 2, así que marcar una serie son dos toques (✓ y el RIR). Mirar en el celular que, al tocar una casilla, quede elegido lo que tenía.
- [ ] **Entrenamiento, lo que sigue** (auditado con la skill de UX/UI, 2026-12-27; Franco pidió primero los errores):
  - Sin chocar con nada: que la pantalla no se apague al entrenar, un solo ejercicio destacado, nombres en B y C, y qué ve una cuenta nueva.
  - Cambia algo ya decidido, así que hay que preguntar antes: el descanso más visible, plegar los ejercicios que no tocan, el orden de la página y la tira de la semana.
- [ ] **Tiempos reales: que Italo los pruebe entrenando** (2026-12-26): los minutos de las rutinas, «Última vez ≈3:00» en el descanso y la hora de término arriba.
- [ ] **Versión mujer del muñeco: contarle a Italo y probarla en iPhone y Android** (Franco, 2026-12-26). Está en 25 ejercicios y en Inicio, y se ve solo si la persona es mujer. Que mire también la pregunta nueva, «Sexo», y el cambio en la política de privacidad, donde figura como responsable. Quien ya tiene cuenta lo elige en Cuenta → Datos personales.
- [ ] **Skill de UX/UI: contarle a Italo** (Franco, 2026-12-26) que quedó en el repo y que su IA también la usa al trabajar el frontend.
- [ ] **Inicio, primera parte: probarla en iPhone y Android y contarle a Italo** (Franco, 2026-12-26). Cambia cosas que él pidió en Cumplimiento: tocar una barra ahora abre su página, y las semanas anteriores al primer entrenamiento van sin color.
- [ ] **PREGUNTARLE A ITALO apenas abra una sesión en el repo: ¿las barras de Cumplimiento solo en gris?** (Franco, 2026-12-26: "solo gris es más elegante y serio"). Los colores son decisión de Italo del 2026-12-21 y no se tocan hasta que responda. El detalle y dónde responder: issue #238. Contarle también que el círculo del puntaje ya no es un corte de tronco.
- [ ] **Avance de fuerza más claro: contarle a Italo y verlo en iPhone y Android** (Franco, 2026-12-27).
- [ ] **Inicio, lo que sigue** (auditado con la skill de UX/UI, 2026-12-26):
  - Uso: no crece con la letra del navegador; filas de músculos de 36 px con 2 de separación; varios botones no responden al apretarlos; el anillo y la barra vacía tienen poco contraste; el foco se pierde al abrir y cerrar una página.
  - Necesita el sí de Italo: cambiar el orden de Inicio, los colores de las barras o los del muñeco (con daltonismo rojo-verde se ve casi de un color).
- [ ] **Muñeco 3D de Inicio** (Franco, 2026-12-26): probarlo en iPhone y Android (que gire suave, que la página siga bajando con el dedo encima y que se entienda el aviso) y contarle a Italo, que había aprobado el dibujado de frente y espalda.
- [ ] **Rachas: confirmar las reglas** (2026-12-26): que se cuenten por semana, partir en 3 días y el 80 % de las series. Franco e Italo.
- [ ] **Semana en curso en gris brillante** (2026-12-26): contarle a Italo, porque ajusta los colores que él pidió para Cumplimiento el 2026-12-21.
- [ ] **Todo lo que falta, revisado de punta a punta** (Franco, 2026-12-25): la lista completa está en `docs/auditoria.md`. Los músculos secundarios que tienen estudio ya están parejos (PR 225).
- [ ] **Italo y Franco: mirar las animaciones en sus celulares** (2026-12-25; ya están en la app, PR 223), en iPhone y Android: que se muevan, que no se vean cortadas y que carguen rápido.
- [ ] **Italo y Franco: probar el cronómetro de las planchas en sus celulares** (2026-12-26): que avise al llegar a la meta. Con la pantalla apagada puede no sonar.
- [ ] **Italo: preguntarle a Tripo por los derechos de tu modelo.** Franco dice que fue con el plan gratis, y su ayuda dice que con ese plan los derechos quedan para ellos. Franco decidió publicar sin esperar la respuesta (2026-12-25).
- [x] **Botón ⋯ de cada opción en la sesión: no se ve** (visto y corregido el 2026-12-25). `.opt-info` quedó con `position: relative` desde el PR 171 y cae fuera del recuadro.
- [ ] **Fondos asistidos en máquina** (2026-12-25): se siguen anotando como una máquina cualquiera, así que más ayuda se lee como más peso. Pasarlo a «Ayuda» daría vuelta lo que la gente ya anotó: hay que decidir qué hacer con eso.
- [x] **El conector de IA no ve la ayuda de banda o máquina** (corregido el 2026-12-25; ya pasaba en dominadas): la nube la guarda aparte y `supabase/functions/mcp` recibe esas series sin peso.
- [ ] **Borrar `app/fotos/` y `scripts/armar_miniaturas.py`**, que ya no se usan, cuando las animaciones lleven unos días publicadas.
- [ ] **Todos los ejercicios con el muñeco propio** (Franco, 2026-12-25): los 341 del catálogo ya tienen postura medida y animación. Faltan los que se aguantan por tiempo (la app anota repeticiones, no segundos). Plan en `herramientas/muneco-3d/PLAN.md`.
- [ ] **Italo: mirar la lista de 40 ejercicios nuevos** (2026-12-25): Franco la aprobó entera; falta tu visto bueno. Está en `herramientas/muneco-3d/PLAN.md`, etapa 4.
- [ ] **Tronco suave como fondo original: verlo en iPhone y Android y contarle a Italo** (Francois, 2026-12-31), que iba a elegir con él entre los tres. Falta decidir si salen Luz de estudio, Listones y Ondas talladas.
- [ ] **Probar la sesión en un entrenamiento real, en iPhone y Android** (PR 183, 184 y 195 a 202, fusionados a pedido de Franco sin que conste esa prueba): arrastrar opciones y rutinas, también apoyando un segundo dedo, marcar series, corregir un peso, deslizar para borrar una, agregar un drop, marcar un par en modo avión y ver que suban al volver la señal, que el descanso avise con sonido y vibración, pausar y seguir el cronómetro, terminar y ver el resumen, abrir un entrenamiento anterior. Si algo falla, se vuelve atrás revirtiendo primero el PR 195 (botones) y, si hace falta, el 184 (guardar y marcar) o el 183 (lo que se ve).
- [x] **Italo: probar los arrastres en su Android** (PR 182; Franco avisó el 2026-12-23 que Italo lo probó y lo aprobó): mover ejercicios en Editar rutina hasta el borde, cambiar A y B, llevar rutinas entre días y «Ordena tus opciones». Avisar si destella o queda en blanco.
- [ ] **Vidrio: probar en Android** (Franco, 2026-12-11): el PR #132 está en producción desde el 2026-12-11 y Franco lo confirmó en su iPhone (la app instalada se actualizó). Falta que Italo abra la app una vez en su Android con señal; desde ahí se actualiza sola.
- [ ] **Confirmar el correo al crear cuenta** (2026-12-03): Italo lo dejó pendiente. La app ya lo soporta; falta prender "Confirm email" en Supabase y, para que llegue a amigos, un SMTP propio (Resend/Brevo). Pasos en `supabase/LEEME.md` › Confirmar el correo.
- [ ] **La app cambió de URL otra vez** (2026-12-07): ahora es `https://woodgym.fit/`; `wood-gym-team.github.io/New-Gym/` redirige allá. La app instalada desde la dirección vieja queda congelada en su última versión (su service worker entregaba la copia guardada en vez de seguir la redirección, y su `sw.js` ya no se puede actualizar) y no lee la lista de versiones de prueba ("Sin conexión"). Arreglado en `app/sw.js` para la próxima mudanza, pero la instalación vieja no lo recibe: Italo tiene que tocar "Sincronizar ahora" en la vieja, desinstalarla e instalar de nuevo desde `woodgym.fit` y entrar con su cuenta. (Antes, 2026-11-29: lo mismo de `italocarreran.github.io` a `wood-gym-team.github.io`.)
- [ ] **Borrar las ramas `claude/project-thread-*`** (2026-11-29; revisado el 2026-12-24): enteras en `main` están `7mdb5s`, `i23p8e`, `ly2hj8`, `qt1knu` y `t8ihge`. Franco autorizó borrar esas 5 el 2026-12-24, pero desde la sesión de Claude GitHub no lo permite: se borran a mano en la página de ramas de GitHub. Las demás tienen algo sin fusionar de PR cerrados: mirar antes de borrar. Desde ahora GitHub borra la rama sola al fusionar.
- [x] **Publicar la app** (2026-11-26): Italo fusiona el PR, activa Pages (Source: GitHub Actions) y agrega las variables `SUPABASE_URL` / `SUPABASE_CLAVE`. Pasos en `docs/instalar-en-el-celular.md`. Hecho (ver entrada del 2026-11-26).
- [x] **App v1, faltantes conocidos** (2026-11-26; listos el 2026-12-24): validación del salto de peso ("jump") en la progresión. (El aviso de versión nueva quedó hecho el 2026-12-11; «Agregar ejercicio a hoy» ya no queda en la rutina desde el 2026-12-24.)

- [x] **Día 4 de rescate** (2026-11-26): Italo lo pidió el 2026-12-05 como rutina automática **Comodín** en Entrenamiento (PR del hilo "Recuperar series pendientes automáticamente").
- [ ] **Feedback de Italo sobre el prototipo y el mapa de calor** (2026-11-25).
- [x] **Estilo de íconos** (2026-11-25; ya no va: son animaciones propias desde el 2026-12-25): pipeline propio, ChatGPT o compra. Si es Gymvisual, falta que confirmen **por escrito** que se pueden editar y usar con IA.
- [x] **Puntaje de cumplimiento** (2026-11-26): Italo decidió el 2026-12-03 que sea solo el porcentaje de series semanales (sin días ni esfuerzo).
- [x] **Rotación de rutinas en la PWA real** (2026-11-25; ya no va: el 2026-12-02 Italo decidió que la app no lleva rotación, ver «Sin días numerados ni rotación» en `DECISIONES.md`): que avance al terminar una rutina. Reordenar ya se puede (mantener apretada, 2026-11-30).
- [x] **Evitar la pausa de Supabase gratis** (2026-11-26): `.github/workflows/despertar-supabase.yml` consulta la base cada 3 días (2026-12-05, PR 77). Funciona solo cuando el PR esté en `main` y usa las variables `SUPABASE_URL`/`SUPABASE_CLAVE` que ya existen.
- [x] **Hacer `main` la rama por defecto en GitHub** (Settings → General → Default branch). Verificado el 2026-11-29: ya es `main`.
- [ ] **Decidir si el repo vuelve a privado.** Hoy es público. Los textos de openGym (AGPL) ya se reemplazaron por texto propio (2026-12-09), así que eso no lo impide. Opciones y costos en `docs/seguridad.md` y el doc "Woodgym: seguridad del repo y la app" (2026-12-09).
- [ ] **Seguridad, pasos de Italo** (2026-12-09): mover `SUPABASE_ACCESS_TOKEN` al environment `supabase` (solo `main`) y borrarlo de los secretos del repo; prender Dependabot (secret scanning y push protection ya están prendidos, comprobado el 2026-12-25); revisar miembros de la org y exigir 2FA; 2FA en GitHub, Supabase, Namecheap y Google; ocultar su correo en los commits; decidir licencia.
- [ ] **Fase 0 del lanzamiento** (2026-12-05): `esquema.sql` corrido y dominio conectado (2026-12-07). Falta seguir `supabase/LEEME.md` › Correo propio con Resend y › Publicar la app de Google, y revisar el Security Advisor de Supabase (Advisors → Security). Responsable y correo de contacto ya están en `app/privacidad.html`.
- [x] **Conectar `woodgym.fit`** (2026-12-06): conectado con HTTPS, Supabase al día (2026-12-07). Pasos en `docs/dominio.md`.
- [x] **Activar el conector de IA** (2026-12-07): hecho el mismo día (claves ECC, OAuth Server con `/autorizar.html`, secreto `SUPABASE_ACCESS_TOKEN`, Pro manual para las cuentas de prueba, conectado en Claude).
- [ ] **Conector en los directorios de Claude y ChatGPT** (2026-12-07): para el botón de un toque y para que ChatGPT funcione sin modo desarrollador. Después del lanzamiento.
- [ ] **Plan de calidad** (aprobado por Franco, 2026-12-22; todo gratis; el 2026-12-23 Franco pidió juntar las etapas 1, 2 y 3 en un solo PR y dejar la 4 aparte):
  - [ ] 0. PR 174 probado y aprobado por Franco (2026-12-23). Falta activar el respaldo y restaurar una copia de prueba.
  - [ ] 1. Proteger: código en `main` (PR 177). Falta correr `supabase/cambios/0001-errores.sql` en Supabase y los pasos de «Seguridad, pasos de Italo».
  - [x] 2. Sentirse mejor: en `main` (PR 177; marcar una serie: de ~113 a ~51 ms). Franco autorizó fusionar el 2026-12-23; falta que Italo lo confirme en su Android.
  - [x] 3. No perder cambios: en `main` (PR 177). Los datos de prueba separados ya existían (modo pruebas), así que no se crea una segunda base.
  - [x] 4. Ordenar: dividir `app/index.html`, una pantalla por PR, sin cambiar cómo se ve. Listas: Cuenta (PR 178), Progreso (PR 179), Inicio y la burbuja (PR 180), Entrenamiento (PR 181 y 182) y la sesión (PR 183, 184 y 195).
- [x] **PR viejos abiertos: decidir si se cierran** (cerrados el 2026-12-24 con el visto bueno de Franco; sus ramas siguen, así que se pueden reabrir): 161, 162 y 163 fueron pruebas de Editar rutina que quedaron reemplazadas por el PR 164. El 131 (tiempo entre series) quedó cubierto en su mayor parte por el registro de descansos del 2026-12-22; solo traía de más corregir un tiempo a mano. El arreglo del 37 (burbuja) ya está en la app desde el 2026-12-24.
- [ ] **Rediseño para el celular** (Franco, 2026-12-24), por etapas con `docs/plan-diseno-movil.md`:
  - [x] 1. Letra y zoom (PR 207, fusionado con el visto bueno de Franco el 2026-12-24). No consta si se probó en un iPhone que tocar una casilla ya no acerca la pantalla, ni en Android: confirmarlo antes de la etapa 2.
  - [x] 2. Medidas (2026-12-24).
  - [x] 3. Entrenar (2026-12-24).
  - [x] 5. Entrenamiento, ejercicios y Editar rutina (2026-12-24).
  - [x] 6. Progreso, Cuenta, entrada y ventanas (2026-12-24).
  - [ ] 7. Repaso (2026-12-24, cinco temas listos). Falta probar en un iPhone y un Android de verdad: que tocar una casilla no acerque la pantalla, marcar series, arrastrar rutinas y Editar rutina.
  - [x] 4. Inicio (2026-12-24; el muñeco más chico, con el acuerdo de Italo).
- [ ] **Franco, cuando tenga PC** (2026-12-24, cerca del 2026-12-30), en este orden: 1) que Italo lo invite a la organización de Supabase (Team); 2) entrar una vez a la app con su cuenta principal de Google (Cuenta → Cerrar sesión → Entrar con Google); 3) conectar Supabase a Claude (gratis, en los conectores de claude.ai) y pedirle que deje esa cuenta como administrador y saque la otra, corra `supabase/cambios/0001-errores.sql` y revise el Security Advisor. Sin conectar nada también se puede: el SQL está en `supabase/LEEME.md` › Ajustes de administrador. Los correos no van al repo. 4) Activar el respaldo diario (punto siguiente).
- [ ] **Activar el respaldo diario** (2026-12-22; Franco lo hará cuando tenga PC, cerca del 2026-12-30): crear un repo privado, copiar los dos archivos y poner dos secretos. Pasos en `supabase/respaldo/LEEME.md`. Hasta entonces la base no tiene copia automática.
- [ ] **Fondos con imagen** (Franco, 2026-12-24): agregar fondos e imágenes en Opciones de diseño, que se combinen con el acabado. `scripts/dibujar_montanas.py` dibuja un primer paisaje (montañas y pinos, sin derechos de nadie); aún no está en la app.
- [ ] **Acabado Vidrio: probar en celulares** (2026-12-24): que se deslice sin tirones en el iPhone de Franco y en el Android de Italo. Desde el 2026-12-25 viene puesto para todos: si va lento o destella, se arregla o se vuelve a Liso por defecto (`aplicarAcabado`).
- [ ] **Lanzamiento** (2026-12-05): precio y plan Pro ya decididos (2026-12-07). Falta decidir persona o empresa (contador) y si va a iPhone. Antes de abrir a desconocidos: confirmar correo con SMTP propio, publicar la app de Google, activar el respaldo diario gratis (ver abajo), política de privacidad y botón para borrar la cuenta. Detalle en el doc "Woodgym: plan para publicar y ganar plata".

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · El primer reel, completo

- Francois aprobó los movimientos con tres cambios (espejo de frente, sin estiramiento de cuádriceps, el prime como una meta con cinta) y pidió armar el reel. Dura 60 segundos, con la voz de Nico y letras que la siguen.
- `herramientas/muneco-3d/reel_promesa.py` dibuja el personaje sin fondo y con su sombra, y los fondos del gimnasio; `reels/src/promesa-video.tsx` arma el video; `reels/scripts/sonidos.py` mezcla la voz con los efectos. Los cuadros y la voz pesan mucho y no van al repo: se rehacen como dice `reels/LEEME.md`.
- Las fuentes de lo que dice la voz ya estaban en `ciencia/`. Los tres meses con la misma rutina son criterio nuestro y el texto de la publicación lo dice.
- Pendiente: que Francois lo apruebe, verlo en un celular dentro de Instagram y los derechos del modelo (Tripo) antes de publicar.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Las escenas del personaje, rehechas

- A Francois le gustó el personaje y pidió cambiar siete escenas (están en `DECISIONES.md`). Hechas en `promesa.py` y `calendario.py`; la del peso muerto liviano queda como estaba.
- El muñeco ahora puede llevar polera, y hay una niña con sus proporciones. El rojo también puede ir en una articulación.
- **Cuidado con lo que se dice:** el dolor en una articulación no es lo mismo que la fatiga muscular, y estirar no está probado que acelere la recuperación. Las imágenes lo muestran; el texto y la voz no deben afirmarlo.
- Pendiente: que apruebe estas escenas; después, los fondos, las letras y la voz.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · El personaje del reel, en 3D y en movimiento

- Francois rechazó el muñeco ilustrado (anatomía, dedos, un antebrazo dado vuelta) y pidió centrarse solo en el personaje: el mismo de la app, mejorado, con todos los movimientos del reel.
- `personaje.py` mejora el cuerpo de siempre sin tocar el de la app: dedos uno por uno, antebrazo que gira a lo largo, bíceps que se hincha y articulaciones que no se hunden. `movimientos.py` tiene los diez movimientos: mirarse al espejo (flaco y en su prime), marcar tres días, sentadilla, recuperarse acostado, peso muerto, agotado, el mismo ejercicio con poco peso, caminar y chocar los puños.
- Probó 3D Builds de Claude: sirve para piezas rígidas, no para un cuerpo que se dobla.
- **Encontrado de paso, sin corregir en la app:** en `pose.py`, cuando el muslo pasa de la horizontal (fondo de una sentadilla profunda), el giro del muslo salta media vuelta de un cuadro a otro. `personaje.py` lo corrige solo para los reels. Falta mirar qué animaciones publicadas lo muestran.
- Pendiente: que Francois apruebe los movimientos; después van sobre los fondos aprobados, con las letras y la voz.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Segunda versión de los cuadros, ilustrada

- A Francois no le gustaron los seis cuadros: se parecían entre ellos, eran infantiles y no se notaban los músculos. Se cambiaron por ocho, con el muñeco ilustrado: contorno de tinta, cada músculo separado y sus fibras.
- Dos lugares: el fondo Wood y un gimnasio según sus fotos (ventanal a un jardín, listones, piedra negra, techo de madera).
- Los dibuja `herramientas/muneco-3d/ilustra.py` en unos 6 segundos por cuadro; las escenas están en `escenas.py`. El fondo del gimnasio tarda cerca de un minuto por ángulo. Los kilos del cuadro 5 son un ejemplo.
- Queda pendiente: que los apruebe. `figuras.py` queda con las poses, que `escenas.py` usa.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Voz Nico y seis cuadros del primer reel

- Francois cambió la voz a «Nico», de ElevenLabs, en su versión rápida. Probada con el inicio del guion; a ese ritmo el reel completo duraría unos 62 segundos (cálculo, falta generar el audio entero).
- Pidió ver cuadros antes del video, con un estilo más simple y entretenido que el 3D de la muestra. Son seis: promesa, días, descanso, progreso, descarga y cierre. Los muñecos sueltos salen de `herramientas/muneco-3d/figuras.py` y las escenas están en `reels/src/promesa.tsx`.
- El cuerpo cambia poco entre el mes 1 y el 3, para no prometer de más.
- Queda pendiente: que apruebe los cuadros. Antes no se anima nada.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Guion del primer reel, aprobado

- Francois escribió su propia versión y esa quedó como base, recortada de unos 84 a unos 53 segundos (medido con una voz de prueba). Mis versiones anteriores sonaban a lista porque recorté demasiado las frases para calzar en 30 segundos.
- Por falta de respaldo salieron bajar el descanso entre series como forma de progresar y «volverás mucho más fuerte» tras la descarga.
- Queda pendiente: el audio de Marcos, que genera Francois. Antes no se anima nada.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Letras que siguen a la voz

- Ninguna de las cuatro voces le gustó: quiere «Marcos», de ElevenLabs. Las letras marcan la palabra que suena (`reels/src/piezas/letras.tsx`), con tiempos calculados hasta tener el audio.
- Pendiente: el audio de Marcos y que apruebe letras, cuadros y guion. Los dos cuadros tienen su texto muy abajo, donde Instagram tapa: en el video lo reemplazan estas letras, dentro de la zona segura.
- Commit: el de esta entrada, en el PR 286.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Cuadro del gimnasio y voces de prueba

- Francois eligió una voz con licencia, subió el máximo de este reel a 30 segundos y pidió ver el gimnasio. El cuadro sale de `herramientas/muneco-3d/plan_cine.py`.
- Las cuatro voces de prueba son de Kokoro-82M (licencia Apache 2.0). Los audios no van al repo.
- Pendiente: que elija voz y apruebe los dos cuadros y el guion; después, leer enteras las fuentes nuevas y animar.
- Commit: el de esta entrada, en el PR 286.

## 2027-01-02 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Primer cuadro del reel de la promesa

- Francois pidió el primer cuadro del reel de Año Nuevo: el muñeco flaco frente al espejo, su reflejo en su prime y un 2027 encendido. Sale de `herramientas/muneco-3d/espejo.py`. El cuerpo flaco se arma ahí mismo desde el de Italo, sin tocar sus archivos ni la app.
- Fijó además que un reel dura 15 a 20 segundos como máximo, con inicio muy llamativo y poca madera. Está en `DECISIONES.md` y en la skill.
- Pendiente: que apruebe el cuadro, elegir la voz y leer enteras las fuentes nuevas del guion antes de animar.
- Commit: el de esta entrada, en el PR 286.

## 2027-01-01 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Muestra de calidad con nuestro muñeco

- Francois envió tres videos de referencia y un audio. Se analizaron con `rea-video`. La muestra usa el cuerpo de Italo y el movimiento de `triceps_polea_barra`, con sala, luces y cámara nuevas: `herramientas/muneco-3d/cine.py`. No cambia la app ni sus animaciones.
- La voz del audio viene de un video de otra persona y no se sabe de quién es: no se clonó.
- **Pendiente:** que Francois apruebe la calidad y elija la voz. Contarle a Italo, porque usa su modelo. Commit: el de esta entrada (PR 286).

---

## 2027-01-01 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Skill para analizar videos de referencia

- Francois pidió usar https://reavideo.ai/en/ con los videos que envíe. Quedó en `.claude/skills/rea-video/`, con hoja propia en español, y el programa se instala con `bash reels/scripts/instalar-rea.sh`. Se revisó antes: no pide cuenta ni pago y analiza el video en la misma máquina. Se dejó fuera la publicidad que le manda repetir a la IA.
- Probada con uno de los reels de prueba: encontró las cuatro escenas y leyó los textos en español, con tildes. La transcripción de una voz sintética salió con errores. Sin probar: un video grabado con cámara, caras y música de verdad.
- **Pendiente:** que Francois envíe los videos. Commit: el de esta entrada (PR 286).

---

## 2027-01-01 · Claude (hilo «Preparar reels informativos para Instagram») · El estilo de los reels queda como prueba

- Francois vio los dos de ejemplo y el estilo le pareció muy pobre; había pedido solo el entorno. La skill, `reels/` y `DECISIONES.md` ahora dicen que el estilo está por definir y que no se hace un reel sin que lo pida. Nada se publicó en redes.
- PR 286.

## 2027-01-01 · Claude (hilo «Preparar reels informativos para Instagram», pedido de Francois) · Todo listo para hacer reels

- Carpeta `reels/` con Remotion 4.0.553: siete escenas con la marca, dos reels de ejemplo (descanso entre series y repeticiones al 80 %), y comandos para revisar, ver todo en una imagen y exportar video, portada y texto con sus fuentes.
- Skills: `remotion-best-practices` (la oficial) y `reels-woodgym` (propia: tono, ciencia y pasos). `reels/TEMAS.md` trae diez temas más, con fuentes ya leídas enteras.
- Un reel con una fuente que no se leyó en el original, un texto que no cabe o que no alcanza a leerse no pasa `npm run revisar`.
- No toca `app/`. Lo que queda abierto está en «Pendientes abiertos».

## 2026-12-31 · Claude (hilo «Crear pantalla de carga», pedido de Francois) · La carga queda como mezcla de las dos versiones

- Francois prefirió la escultura de la primera versión, que aparece con el destello y no se arma, las letras de la segunda y una luz más rápida. Reemplaza lo de las dos entradas de abajo. `cargaVer` espera a que el logo se complete, contado desde la animación misma (cerca de 1 s).
- Pidió que salga de inmediato y nunca en negro. Al mirar cuadro por cuadro, con la app ya guardada y un celular lento, el fondo salía casi negro hasta que llegaba la imagen de la madera. Ahora el logo y un fondo fuera de foco (7 KB) vienen dentro de `index.html`; el de los otros diseños queda guardado en el celular al usarlos.
- iPhone: 12 imágenes de inicio en `app/iconos/inicio/`. Las arma `scripts/armar_carga.py`. El iPhone las elige al instalar: quien ya la tiene debe quitarla y agregarla de nuevo. Fuentes: web.dev (learn/pwa/enhancements) y la referencia de joe-bell/skills en GitHub.
- La primera visita de todas depende de la conexión: hasta que llega la página, el navegador muestra lo suyo.
- PR 285.

## 2026-12-31 · Claude (hilo «Crear pantalla de carga», pedido de Francois) · El logo de la carga se arma

- Francois la quiso «más animada… con animación o motion pero elegante y minimalista». Ahora la escultura se arma por sus facetas, cada letra de Wood se cierra sobre su corte, Gym sube y pasa una luz. Son recortes (`clip-path`) de las mismas dos imágenes: no se baja nada nuevo ni se usa una librería.
- El mínimo al abrir pasa de 0,9 a 1,6 s, lo que tarda en armarse. Lo demás de la entrada de abajo sigue igual. Con «reducir movimiento» el logo sale quieto.
- PR 285.

## 2026-12-31 · Claude (hilo «Crear pantalla de carga», pedido de Francois) · Pantalla de carga con el logo

- Francois: «hagamos una pantalla de carga». Antes salía la ruedita de Italo (2026-12-07) en grande; ahora, el logo oficial sobre el fondo de cada persona, que se enciende y le pasa una luz. La ruedita sigue dentro de la app.
- `#carga` y `cargaVer` en `app/index.html`. La app se arma detrás sin verse. Dura al menos 0,9 s al abrir; al recargar o con un entrenamiento en curso se va apenas está todo listo. Pasados 8 s avisa y ofrece «Reintentar», aunque falle el JavaScript.
- Dos pruebas nuevas en `probar_app.cjs`. Pendiente: verla en iPhone y Android.

## 2026-12-31 · Claude (hilo «Crear notificaciones de Woodgym», pedido de Francois) · Se publican las notificaciones

- Francois pidió publicarlas («Dale mergea»). Se trajo `main` con el PR 282 y se conservaron los dos cambios; las pruebas completas pasaron con ambos juntos.
- Hasta que Italo corra el cambio 0002 (issue #284), la app dice «Todavía no están listas». Lo demás está en «Pendientes abiertos».
- PR 283.

## 2026-12-31 · Claude (hilo «Crear notificaciones de Woodgym», pedido de Francois) · Notificaciones

- Un botón en Cuenta → Notificaciones las prende todas; también se ofrecen al terminar un entrenamiento, y con «Ahora no» no vuelven a salir. La app calcula los avisos y Supabase los manda si siguen siendo ciertos. Máximo uno al día, más el fin del descanso si se salió de la app.
- Antes se revisaron cinco estudios y Francois eligió solo mensajes propios, sin frases de famosos. Todo en `docs/notificaciones.md`.
- Base: `supabase/cambios/0002-avisos.sql` (tablas cerradas, todo por funciones). Función nueva `avisos`, que publica el mismo flujo del conector.
- Queda pendiente: pegar el SQL (Italo, issue #284) y probar en celulares de verdad. El reloj de Supabase (`pg_cron` y `pg_net`) no se pudo probar acá: no viene en el Postgres de las pruebas.

## 2026-12-31 · Claude (hilo «Personalizar la app desde el inicio», pedido de Francois) · Se publica Personaliza tu app

- Francois pidió publicarlo («Dale mergea»). Lo pendiente está en «Pendientes abiertos»: el paso de Supabase para las fotos, verlo en iPhone y Android, y contarle a Italo.
- El PR 283 (notificaciones) va después y trae `main`.
- PR 282.

## 2026-12-31 · Claude (hilo «Personalizar la app desde el inicio», pedido de Francois) · Mis metas y Tu Inicio

- Francois eligió la 4 y la 5 de la lámina. **Mis metas** (`app/metas-mias.js`): un número propio en un ejercicio, en el peso o en días entrenados. **Tu Inicio** (`app/personaliza.js`): qué bloques se ven y en qué orden, con vuelta atrás.
- `pantallaViva` (`app/reloj.js`): la pantalla no se apaga con el entrenamiento a la vista.
- Van en este mismo PR y no en otro, porque usan archivos que todavía no están en `main`.
- Pruebas nuevas: tres en `probar_app.cjs` y cuatro pantallas en `revisar_cortes.cjs`.
- Pendiente: verlo en iPhone y Android.
- PR 282.

## 2026-12-31 · Claude (hilo «Personalizar la app desde el inicio», pedido de Francois) · Auditoría de personalización

- Se recorrió la app con una cuenta nueva y con una de 52 entrenamientos, y se buscó en la web qué hace que alguien siga usando una app así. Seis mejoras, sin construir: (1) proponer días y minutos según lo entrenado, en vez de preguntarlos; (2) el aviso de volver de a poco también en Inicio; (3) marcar ejercicios que gustan y ocultar los que no; (4) una meta propia con número; (5) elegir qué bloques se ven en Inicio; (6) el mes en una página.
- Fuentes leídas: revisión de 39 artículos sobre apps personalizadas (solo el resumen, Macquarie): mejor efecto con lo que la app registra sola, con evidencia preliminar. 18 estudios de abandono de apps (PMC11694054): cerca del 70 % la deja antes de 100 días. Elegir los ejercicios (PubMed 29016481, solo el resumen; 17 hombres). Meta de pasos propia o de la app (PMC12916092). 61.293 personas y volver tras faltar (Milkman, solo el resumen). 66 estudios de motivación (PMC3441783): sentirse capaz predice entrenar; sobre la autonomía, resultados mixtos.
- Arreglos chicos vistos: la pantalla se apaga al entrenar; el nombre de la persona no se usa en Inicio; «Experiencia y ayudas» dice «por elegir» al lado de «Personaliza tu app».
- Pendiente: que Francois elija cuáles se construyen. Van en otro PR.
- PR 282.

## 2026-12-31 · Claude (hilo «Personalizar la app desde el inicio») · Personaliza tu app, peso, macros y fotos en la nube

Francois aprobó la misión («Para los dos, comienza a trabajar») y pidió que las fotos vayan a Supabase.

- **Personaliza tu app** (`app/personaliza.js`): aviso en Inicio, ocho preguntas de a una y lo que cambia con ellas. Crear la cuenta ya no pregunta peso ni sexo.
- **Plan casi listo**: con esos datos, la página del plan muestra la semana armada y un botón para empezar. Se probaron 540 combinaciones en cuatro días distintos de la semana: siempre una sesión por día, dentro del tiempo y con el equipo del lugar.
- **Peso corporal con historia** (`app/peso.js`) y **hábito de macros** (`app/habitos.js`).
- **Fotos en la nube** (`app/fisico.js`, `app/datos/remoto.js`, `supabase/cambios/0003-fotos-fisico.sql`): la entrada de abajo decía «solo en el celular»; ya no. Los permisos se probaron en un Postgres temporal con 15 pruebas nuevas.
- **Falta**: correr el cambio 0003, verlo en iPhone y Android, y la auditoría completa.

## 2026-12-31 · Claude (hilo «Personalizar la app desde el inicio», pedido de Francois) · Fotos de progreso y auditoría de la primera vez

- Nueva página «Fotos de progreso» en Progreso (`app/fisico.js`): agregar, comparar dos, corregir, guardar copia, eliminar y deshacer. Quedan solo en el celular, en su propia base por cuenta; las de «sin cuenta» pasan a la cuenta al entrar y se van al borrarla.
- Cambia `app/privacidad.html` para decirlo. No cambia la base de Supabase.
- Auditoría con una cuenta nueva, sin nada: (1) al crear la cuenta se piden sexo y peso, pero no el objetivo; (2) crear el plan son unas once preguntas en una sola página larga; (3) la experiencia que se elige en el plan no llega a Cuenta, que sigue diciendo «Experiencia por elegir», y los lugares del plan no llegan al filtro de equipo; (4) Inicio es igual para todos los objetivos: quien quiere bajar de peso no ve su peso; (5) el peso corporal no guarda historial; (6) Progreso parte con seis recuadros en cero.
- Pendiente: que Francois elija qué sigue.

## 2026-12-31 · Claude (hilo «Planificar Woodgym basada en ciencia», pedido de Francois) · Rutinas del plan, versiones por lugar y calendario

- «Tu plan» muestra las rutinas del plan con su detalle, sin repetirlas, en vez de los entrenamientos de cada semana.
- `app/versiones.js`: lo que se hizo en otro lugar queda guardado con la rutina y vuelve igual. También se puede usar una rutina propia como sustituta.
- Calendario del plan por mes, con las descargas a la vista y el cambio de cada semana ahí mismo.
- **Pendiente:** que Francois lo pruebe en el link del PR 281 y decida. Falta en iPhone y Android. En la ventana «¿Dónde entrenas hoy?» de la sesión no se ofrecen las rutinas propias sustitutas: se empiezan desde «Tu plan» o Entrenamiento.
- PR 281.

## 2026-12-31 · Claude (hilo «Planificar Woodgym basada en ciencia», pedido de Francois) · Página «Tu plan» y ventana «Todas»

- El bloque «Tu plan» de Entrenamiento abre una página propia (`app/plan.js`), como un tablero: avance, cada entrenamiento con su nombre, músculos y cifras, músculos de la semana, semanas y lo que se puede cambiar. `planTarjeta` ya no existe.
- «Todas» abre una ventana con las carpetas arriba y las rutinas sueltas debajo. La lista ya no sale abajo del calendario.
- El ícono de carpeta solo deslizaba hasta la lista de abajo; si ya estaba a la vista, parecía no hacer nada. Ahora abre la ventana o crea la primera carpeta.
- 15 pruebas esperaban las pantallas de antes y se actualizaron; hay dos nuevas (planes de 1 a 7 días en dos anchos, y 20 rutinas con carpetas).
- Se perdió a propósito: arrastrar una rutina desde la lista de todas hasta un día. Se pone tocando el día.
- Pendiente: verlo en iPhone y Android, y contarle a Italo.

## 2026-12-31 · Claude (hilo «Poner Tronco suave como fondo original») · Tronco suave es el fondo que viene puesto

- Francois decidió que Tronco suave es el fondo original de Woodgym y el que viene puesto, y pidió publicarlo al tiro. Reemplaza a «Woodgym» (`miel`), que lo era desde el 2026-12-30.
- Cambia en `aplicarFondo`, va primero en Opciones de diseño y queda guardado en el celular para abrir sin internet (`BASE` de `app/sw.js`). Vale para los seis temas.
- Quien ya eligió un fondo a mano conserva el suyo, también si eligió «Woodgym».
- Pendiente: verlo en iPhone y Android y contarle a Italo.
- Commit: el de este PR.

## 2026-12-31 · Claude (hilo «Corregir error del scroll en Entrenamiento») · las pestañas ya no se van con la página

- Francois mandó una captura de su iPhone: en Entrenamiento, las pestañas estaban a media pantalla y el fondo, cortado. Pidió que no pase nunca ni en ninguna parte.
- **Qué pasó:** la página iba deslizada unos 566 px, pero las pestañas, el fondo y el encabezado estaban dibujados como si siguiera arriba. El iPhone perdió la cuenta de cuánto se había deslizado el documento. No se pudo repetir fuera de un iPhone, así que no se sabe qué toque exacto lo gatilló.
- **Qué se hizo:** el documento ya no se desliza. Se desliza `#pagina`, una caja propia, y las pestañas, las barras y las ventanas van afuera. Sin documento que se mueva, lo fijo no tiene con qué correrse. `pagY`, `pagIr` y `pagMover` reemplazan a `scrollY`, `scrollTo` y `scrollBy`, y `ponerRaiz` escribe la pantalla sin rehacer `#pagina`. Se sacaron dos arreglos viejos para cuando el navegador movía la página solo.
- **Pruebas:** una nueva recorre las pestañas, páginas, Editar rutina, la sesión y ventanas, y `revisar_cortes.cjs` lo mira en todas sus pantallas. Sin cortes nuevos en 320, 360, 390 y 430 px, en Wood y en claro.
- **Queda pendiente:** probarlo en iPhone y Android.

## 2026-12-31 · Claude (sesión "Editar nombres de rutinas y plan") · El nombre de una rutina y del plan se cambia a la vista

- Pedido de Francois. Ventana única (`app/nombres.js`) desde el día, «Todas», el resumen y «Tu plan»; campo de nombre al crear una rutina según objetivo, una lista o un plan.
- Corregido de paso: al cambiar los días del plan, una rutina de la app renombrada se guardaba aparte y se creaba otra. Ahora se reconoce y conserva su nombre. Editar rutina ya no deja una rutina sin nombre.
- Pruebas: cuatro nuevas («nombres: …») y siete pantallas más en `revisar_cortes.cjs`.
- Tres pruebas fallaban también en `main` según la hora o los jueves, por el entrenamiento de ejemplo de hoy a las 8:10: «el resumen compara…» y dos de «la semana». Su arreglo va en el PR 277.
- Pendiente: probarlo en iPhone y Android.
- Commit: el de este PR.

## 2026-12-31 · Claude (sesión "Agregar foto de perfil") · Tres pruebas que fallaban según la hora

- «el resumen compara…», «la semana: arrastrar una rutina…» y «la semana: un día entrenado…» fallaban de madrugada, también en `main`. Los datos de ejemplo traen un entrenamiento de hoy a las 8:10: antes de esa hora queda en el futuro.
- Las filas de ejemplo del servidor de pruebas ahora figuran escritas hace un mes: antes, lo que una prueba borraba volvía solo al sincronizar. Las tres parten además con `semanaVacia`. No cambia nada de la app.
- Comprobado a las 00:13 UTC, la hora en que fallaban: `probar_app.cjs` PRUEBAS OK. PR 277.

## 2026-12-31 · Claude (sesión "Agregar foto de perfil") · Foto de perfil en Cuenta

- Francois pidió una foto de perfil redonda en el espacio vacío a la derecha del correo, que invite a poner una entrenando.
- Nuevo `app/foto-perfil.js`: elegir, acomodar en el círculo (arrastrar, dos dedos, barra o flechas), cambiar y quitar con «Deshacer».
- Se guarda achicada en los ajustes de la cuenta: no hay cambios en la base y llega a los otros celulares.
- La política de privacidad la nombra (versión del 31 de diciembre).
- Pendiente: probarla en iPhone y Android. Commit: el de este PR.

## 2026-12-31 · Claude (sesión "Corregir errores y auditar la app") · La semana muestra lo que hiciste y se cambia desde sus bloques

- Francois entrenó Pierna el miércoles y la semana decía «Empuje» con el visto verde: el bloque mostraba siempre el plan y el visto solo miraba si ese día se entrenó algo. Ahora sale lo hecho, y el avance se mide con esa rutina.
- Tocar un bloque abre la ventana del día: Empezar, Mover, Editar y Quitar, o el entrenamiento hecho para verlo o borrarlo. Se arrastra desde cualquier parte del bloque; antes, solo del muñeco o del nombre.
- Lo que quedó sin hacer se pasa a un día libre. Con un plan, solo por esa semana.
- Corrige la entrada anterior: mover una rutina en una semana que no está adaptada queda para todas las semanas, y la ventana lo dice.
- Pruebas: 196 semanas distintas con un entrenamiento que no era el planeado.
- Pendiente: probar el arrastre en el iPhone de Francois.
- Commit: el de este PR.

## 2026-12-30 · Claude (sesión "Corregir errores y auditar la app") · Siete errores del plan y del resumen

- Francois creó un plan un miércoles, entrenó y encontró siete errores. Los siete están corregidos; lo decidido, en `DECISIONES.md`.
- **Dos rutinas el mismo día:** al crear el plan a mitad de semana, la semana entera se apretaba en los días que quedaban. Ahora reparte `app/reparto.js`: una por día y con descanso para las piernas. Una prueba vieja daba por bueno lo anterior; se cambió.
- **Plan más fácil de crear:** cuántos días en vez de cuáles, y lugares que se marcan con su equipo. Con varios lugares la semana se arma en conjunto.
- **La semana:** nombres que caben, arrastrar, y «Mover», «Editar» y «Quitar» por cada rutina. «Tu plan» en filas, con los consejos cerrados.
- **Resumen y entrenamientos anteriores** nuevos, con muñeco, récords y comparación.
- **Encontrado en la auditoría:** 323 de 900 planes dejaban algún músculo con menos de 4 series semanales. Ahora son 23 de 675, todos de 2 días de 45 minutos sin equipo, y el formulario lo avisa. La app criticaba su propio plan. Un lugar elegido para una sola rutina se ignoraba.
- **Pruebas que faltaban:** ninguna creaba el plan a mitad de semana en muchas combinaciones ni miraba si los textos del plan se cortaban. Están las dos, y las reglas nuevas son `REGLAS.md` 26 a 31.
- La franja gris de la hora en iPhone se cambió de nuevo, pero solo se puede comprobar en un iPhone.
- Pendiente: probarlo en iPhone y Android, contarle a Italo y decidir si una IA ayuda a adaptar la semana.
- Commit: el de este PR.

## 2026-12-30 · Claude (sesión "Encontrar el fondo ideal para Woodgym") · Terminar una serie se entiende

- Francois, entrenando, anotó 0 × 20 con RIR 2 y la serie no se puso verde: faltaba tocar el 1, y el diseño «Limpia» no lo dejaba claro. Además la primera serie de cada ejercicio se veía destacada.
- Con todo anotado, el número pasa a ser un botón ✓ lleno (solo CSS, cambia mientras se escribe). Solo se destaca la serie que toca: la del ejercicio activo o, si ya está listo, la del que sigue (`ejVa`, clase `va`).
- Bajo el círculo de la serie que toca, una línea dice cómo terminarla: «toca el 1» se va a los 6 segundos y sale solo en las dos primeras series; la del ✓, hasta la sexta (`pistaHtml` y `pistaTick`, en el celular).
- El descanso pasó abajo, sobre las pestañas, como la barra del entrenamiento en curso (`.des-barra`, sale de `barraHtml`). Conserva la línea y el tiempo; «Ajustar» y «Seguir» reemplazan los tres puntos. Al cumplirse, verde en vez de rojo.
- Cambiar los kilos de una serie ya no se copia a las de abajo (`bajarPeso` se sacó): la que sigue parte con el peso recién usado (`makeDraft`). Cambia dos decisiones de Italo (2026-12-22 y 23): hay que contarle.
- Pendiente: que lo pruebe en su iPhone.
- Commit: el de este PR.

## 2026-12-30 · Claude (sesión "Encontrar el fondo ideal para Woodgym") · «Según mi objetivo» arma un solo entrenamiento

- Francois vio que crear una rutina en un día y elegir «Según mi objetivo» armaba un plan de varios días. Venía de antes del plan de entrenamiento (Italo, 2026-12-09) y quedó repetido con él.
- Ahora arma uno solo, para el día que se mira: qué entrenar, tiempo, equipo, meta y qué priorizar. `ArmarRutina.armar` acepta `clase` y `vez`; el plan sigue usándolo como antes.
- Además, el fondo de la página toma el color de la franja de la hora: en el iPhone de Francois salía gris con los fondos nuevos. Falta comprobarlo en su celular.
- Pendiente: probarlo en iPhone y Android y contarle a Italo, porque cambia su ventana.
- Commit: el de este PR.

## 2026-12-30 · Claude (sesión "Encontrar el fondo ideal para Woodgym") · Tres fondos nuevos y el oficial

- A Francois no lo convencían los listones, la luz de estudio ni las ondas. Mandó imágenes de madera orgánica y un degradado miel como guía, vio ocho opciones dentro de la app y pidió publicar tres, con Luz miel como el oficial, «Woodgym».
- Nuevos: Woodgym, Tronco suave y Tronco intenso, en los seis temas. Son dibujos propios, hechos con fórmulas (`scripts/dibujar_vetas.py`); sus imágenes de ejemplo no están en el repo.
- La luz cae por la derecha para que el logo se lea. La sesión lleva la versión fuera de foco. La franja de la hora toma el tono del fondo.
- Quien ya había elegido un fondo lo conserva; los tres de antes siguen en Opciones de diseño.
- Pendiente: que Francois e Italo elijan uno de los tres, y verlos en iPhone y Android.
- Commit: el de este PR.

## 2026-12-30 · Claude (sesión "Mejorar la tabla de series") · Fondo original en las animaciones de Wood

- Francois preguntó por qué las animaciones llevaban un fondo gris azulado en Wood y mandó una imagen del original. Claude lo había leído mal: había pedido ese fondo desde el principio.
- `--foto-fondo` de Wood pasa al degradado casi negro de esa imagen, con sus colores medidos. Los otros temas no cambian.
- Antes de publicar, Francois pidió además que el vidrio fuera transparente y no azul marino. La causa: Wood compartía los grises azulados de Carbón, y el vidrio se teñía con ellos. Ahora lleva grises neutros y casi nada de relleno, también en las ventanas, y la luz de los fondos «Luz de estudio» y «Ondas talladas» es cálida.
- Prueba nueva: nada azulado y el fondo original en cada animación, en Inicio, Entrenamiento, la lista, la ficha, Editar rutina y la sesión.
- Francois aprobó cómo se ve y pidió llevarlo a toda la app y dejarlo como instrucción general: el mismo vidrio en los seis temas y todas las ventanas, el fondo original de las animaciones también en los otros cinco, regla 25 en `REGLAS.md` y una prueba que revisa los seis temas.
- Pendiente: verlo en iPhone y Android, y contarle a Italo, porque cambian también sus temas.
- Commit: el de este PR.

## 2026-12-30 · Claude (sesión "Mejorar la tabla de series") · Diseño «Limpia» de la tabla

- Francois pidió opciones más minimalistas y elegantes, con aire de startup de IA y vidrio, a partir de capturas de otra app. Probó la C («Foco») con cambios, la comparó con la A («Limpia») y se decidió por la A.
- Salen la placa dorada de récord, la ★ y, solo en los récords, el % que sube: queda el trofeo, que se anima una vez, y la fila dorada. Los dos botones de drop set quedan en uno.
- Pidió guardar la tabla anterior y la C por si las quiere retomar: imagen y cómo volver, en `disenos/tabla-series/`.
- Pendiente: verlo en iPhone y Android y mostrárselo a Italo.
- Commit: el de este PR (271).

## 2026-12-30 · Claude (sesión "Mejorar la tabla de series") · «Última vez» en dos líneas

- Francois contó que a Italo no le gustaba «Última vez» en una línea (etapa 3 del rediseño, PR 209). Vuelve su forma de leerla: peso × reps grande arriba y RIR abajo, ahora con el % al lado.
- Francois pidió una letra más elegante y profesional: números más finos, × y unidades suaves, y la columna sin relleno ni recuadro en el %. Al verla pidió conservar la línea que la separa del RIR y los decimales con punto, como en las casillas (62.5); fuera de la tabla siguen con coma.
- Las filas pasan de 44 a 48 px. No cambia ningún dato ni cálculo.
- Pendiente: verlo en iPhone y Android y mostrárselo a Italo.
- Commit: el de este PR (270).

## 2026-12-30 · Claude (hilo «Mejorar la tabla de series») · Dominadas, fondos y muscle-up sin botones fijos

- A Francois los tres botones bajo cada serie le parecieron mucho ruido y propuso volver a 0 = peso corporal y un número = lastre, sin saber cómo marcar la banda.
- Ahora cada serie es una fila. Al tocar sus kilos aparecen Banda, Corporal y Lastre flotando debajo, sin mover la tabla, y se van al elegir o al salir. Con banda, la casilla dice «banda» (en máquina, «ayuda»). Se guarda igual que antes. La sesión guiada no cambia: ahí se ve una serie a la vez.
- Pendiente: probarlo en celulares con el teclado de verdad.

## 2026-12-30 · Claude (hilo «Probar botones color madera») · Tema Wood, el principal

- Francois pidió ver los botones en el café del logo en vez de celeste. Vio dos versiones en capturas y eligió cambiar todo lo celeste, pero en un tema nuevo que sea el principal, sin tocar los demás.
- `wood` en `TEMAS` (`app/index.html`), por defecto en `aplicarTema`. Comparte el bloque de Carbón y cambia el color de acento, `--lleno` (el botón principal) y `--foto-fondo`.
- Francois vio café detrás del muñeco en una captura y pidió un solo fondo, sin café. Los dibujos son transparentes: el color lo ponía la app, y era distinto si el ejercicio estaba elegido, en la lista o en su ficha. En Wood es uno solo.
- También en `app/privacidad.html` y en el conector de IA (falta publicarlo).
- Pendiente: verlo en celulares y contarle a Italo.

## 2026-12-30 · Claude (hilo «Organizar rutinas en carpetas») · Carpetas para las rutinas

- Pedido de Francois, como en Hevy: crear carpetas con nombre propio y guardar ahí rutinas, también las que arma la app. Archivo nuevo `app/carpetas.js`; se guardan en `ajustes.datos.carpetas` y `rutCarpeta`, sin cambios en la base. Dos pruebas nuevas en `probar_app.cjs` y tres pantallas en `revisar_cortes.cjs`.
- Pendiente: que Francois apruebe publicar, probar el arrastre en iPhone y Android, y contarle a Italo. El conector de IA todavía no ve las carpetas. Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · «Hoy» en una fila: la rutina, los días y lo que te saltaste

- Francois pidió que lo principal sea la rutina que toca, el anillo cuente días (2/5) y avise si se saltó uno. `hoyTarjeta` es una sola para todos los casos; `hoyFalta` ya no existe. Nuevas: `diasSemana`, `diasSaltados`, `faltanTxt` (`app/inicio.js`). El bloque del plan deja de repetir los días.
- Pendiente: que Francois apruebe publicar, verlo en iPhone y Android, y contarle a Italo, porque salen el muñeco y los botones escritos. Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · «¿Qué te toca hoy?» en Inicio

- Francois eligió el anillo y cambió los textos: series semanales y grupos musculares en vez de la rutina de hoy. El anillo cuenta las series hechas en la semana de esos grupos sobre esas más las pendientes (`hoyFalta`).
- Pendiente: que Francois apruebe publicar el PR. Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · La rutina sin terminar, en una tarjeta chica

- La versión de abajo todavía tenía mucha información para Francois. `hoyFalta` queda en una fila, con un anillo, sin minutos ni botones. Se le mostraron tres formas (anillo, barra, un tramo por ejercicio).
- Pendiente: que Francois elija. Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · «Quedó a medias» en Inicio, más simple

- Pedido de Francois. `hoyFalta` (`app/inicio.js`) reemplaza ese texto: nombre de la rutina, barra de series, minutos y un botón. El botón abre Series pendientes, como antes.
- Pendiente: que Francois diga si prefiere que siga la rutina de hoy donde quedó. Cambiaría la decisión de Italo del 2026-12-23 (solo se retoma desde el resumen). Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · Los lugares del plan, a gusto de cada persona

- Francois no quiso preguntas escritas para el gimnasio, sino algo que sirva a cualquiera. Reemplaza lo de la entrada de abajo (tren superior y piernas, `tempMudar`): ahora hay un lugar por rutina, se cambia una o todas, se vuelve a lo anterior y se agregan lugares propios (`tempMover`, `lugares()`, `planLugaresHtml` en `app/temporada.js`).
- Pendiente: que Francois lo apruebe y verlo en un celular real. Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · Dos lugares en el plan, y cambiar todo de lugar

- Pedido de Francois: calistenia arriba y piernas en la casa, pasar después al gimnasio y poder volver. Hecho en `app/temporada.js` (`tempLugaresHtml`, `tempMudar`, `tempGuardaLugar`).
- Antes, «Rehacer mis rutinas» reemplazaba las del otro lugar y se perdía lo que la persona les había cambiado: ahora quedan guardadas.
- Pendiente: que Francois lo apruebe. Commit: el de este PR.

## 2026-12-30 · Claude (hilo «Planificar Woodgym basada en ciencia») · El plan en un solo bloque de Inicio

- Pedido de Francois: `planInicio` (`app/temporada.js`) resume el plan y lleva a Entrenamiento; sin plan, invita a crearlo. Sin rutinas reemplaza la tarjeta «Arma tu primera rutina». Fuente nueva: `peng2022`.
- Lo anterior (PR 266) ya está publicado.
- Pendiente: que Francois lo vea y decida si se publica. Commit: el de este PR.

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · El plan sale de Inicio

- A pedido de Francois, Inicio queda con Hoy, Avance de fuerza, Cumplimiento y Músculos de la semana. «¿Cambió tu semana?», el plan y sus avisos quedan solo en Entrenamiento; volver después de una pausa se pregunta también al abrir la rutina.
- Pendiente: que Francois lo vea y decida si se publica (PR 266).

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · Sin «Bien, Cansado, Casi sin tiempo»

- A pedido de Francois se sacó esa ventana (`semSheet`). «¿Cambió tu semana?» abre directo los días y el tiempo; la descarga se pide ahí mismo. `minima` sigue en el código por las semanas ya guardadas, pero no se ofrece.
- Pendiente: que Francois lo vea y decida si se publica (PR 266).

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · Un plan que no recordaba y «semana corta»

- Francois vio en la app publicada un plan que no recordaba y «semana corta». Revisado el código: un plan se guarda solo al tocar «Empezar mi plan», y esa semana, al elegir «Casi sin tiempo». La vista previa de un PR usa la misma cuenta y la misma base que la app publicada: lo que se prueba ahí queda guardado.
- Ahora el plan dice cuándo se creó, «Quitar este plan» está a la vista, y una semana distinta dice qué haces, por qué y se deshace con un toque.
- Pendiente: que Francois lo vea.

## 2026-12-29 · Claude (hilo "Agregar cardio a toda la app") · Cardio como un ejercicio más

- **Qué pidió Francois:** cardio en toda la app, con animaciones y temporizador, de todo tipo. Vio un primer plan y lo encontró complicado: tiene que ser un ejercicio normal, «20 minutos de trotar». Después pidió poder darle play en tiempo real, con cronómetro o temporizador, y también escribir los minutos.
- **12 ejercicios** con su animación, técnica y postura medida. Zona Cardio en Ejercicios, tipo Cardio en los filtros y «Aire libre» como lugar.
- **Al entrenar:** minutos, Cronómetro o Temporizador, Empezar, Pausa y Terminar; o «Ya lo hice». Sigue contando si se recarga la app. Terminar la sesión con el cardio andando lo anota.
- **En lo demás:** rutinas y entrenamiento rápido en minutos, «¿Cardio al final?» en el plan, adaptar la semana, resumen, sesiones anteriores, Progreso y el conector de IA. No toca series, metas, récords ni fuerza. La base de datos no cambia: es una serie en segundos con el RIR vacío.
- **Publicado** con el visto bueno de Francois el mismo día («Dale publica»), en el PR 265.
- **Pendiente:** probarlo en iPhone y Android, y la versión mujer de las animaciones.

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · Se publica Woodgym basada en ciencia

- Francois aprobó publicar el PR 261 («Si publícalo»). Lleva todo lo anotado desde el 2026-12-28 en este hilo.
- Pendiente: probarlo en iPhone y Android, contarle a Italo y desplegar el conector de IA (ver «Pendientes abiertos»).

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · Fechas reales en cada semana

- A pedido de Francois: la pizarra de Rutinas muestra las fechas de la semana y de cada día, con o sin plan. También en «Tu plan», en Inicio, en la lista de descargas y al cambiar una semana.
- Pendiente: que Francois lo vea en su iPhone. PR 261, en borrador.

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · El plan se entiende sin leyenda

- Francois no entendió los cuadritos de «Así queda tu plan» ni las palabras «Normal» y «bloque». Se cambiaron por un camino con palabras y fechas (`tempRuta`), igual al crear el plan y en «Tu plan». Si es largo, muestra 4 tramos y un botón para ver todo.
- El plan pasó a la parte Rutinas de Entrenamiento, a pedido de Francois, y se sacó la parte «Planificación» con su calendario: la pizarra de los días pasa de semana con flechas y debajo está «Tu plan».
- Las rutinas del plan ya no quedan como copias («Cuerpo completo A 2»): si el nombre existe, dicen «· plan».
- Inicio muestra una barra de avance y cuánto falta para la descarga.
- Pendiente: que Francois lo vea. PR 261, en borrador.

## 2026-12-29 · Claude (hilo "Planificar Woodgym basada en ciencia") · Plan a la medida: la app, tú o entre los dos

- **Por qué:** Francois quiere que la planificación sea según cada persona: armar sus rutinas, que las arme la app o una mezcla, cambiarlas a gusto y recibir un aviso si algo está mal.
- **Qué:** al crear el plan se elige quién arma las rutinas, qué días y qué priorizar, y se ve la semana antes de empezar. Desde Planificación se cambian rutinas, días y objetivo sin partir de cero, y no se rehace lo que tocó la persona. Consejos con fuente que no bloquean, también al editar una rutina.
- **Corregido:** cambiar de lugar rehacía todas las rutinas de la app y borraba los cambios de la persona.
- **Pendiente:** que Francois lo pruebe y decida si se publica el PR 261. El largo del formulario se podría revisar con uso real.

## 2026-12-29 · Claude (hilo "Planificar Woodgym basada en ciencia") · Reemplazos: los de banda y sin carga van después

- **Por qué:** Francois vio raro que para el jalón al pecho saliera el jalón con banda antes que las dominadas. El porcentaje mide el gesto y la banda lo copia mejor; no miraba si se le puede ir subiendo el peso.
- **Qué:** regla aparte en `app/parecido.js` (`seCarga`, `cuestaSubir`, `grupo`), sin tocar los pesos de la ecuación. En la ventana salen en «Con banda o tu propio cuerpo». Cambió el orden en 87 ejercicios. También en rutinas base, las que arma la app y el lugar de hoy.
- **Matiz:** la idea de que la banda estimula muy poco la espalda no calza con los estudios encontrados, a igual esfuerzo. El motivo del cambio es la progresión. Fuentes y lo que es criterio: `docs/parecido.md`.
- **También:** al escribir los minutos por sesión dos veces seguidas, un dibujo pendiente podía borrar el segundo número. Lo encontró una prueba en GitHub que a veces fallaba.
- **Pendiente:** que Francois decida si se publica el PR 261. PR 261.

## 2026-12-29 · Hilo Claude "Planificar Woodgym basada en ciencia" · Auditoría de la interfaz del PR 261

- Franco pidió auditar con UX/UI Pro Max todo lo nuevo y corregirlo. Se miraron 19 pantallas en 320 y 393 px, en temas claros y oscuros, y como alguien sin datos.
- Corregido: dos preguntas parecidas para cambiar la semana (ahora una); el plan no se ofrecía a quien no tiene rutinas; un plan creado a mitad de semana partía con una falta; sin máximo de tiempo, quien empieza recibía sesiones de hasta 95 min; la ✕ tapaba botones al bajar; «Cambiar esta semana» en semanas futuras; terminar el plan no se podía cancelar; atrás desde el formulario salía a Inicio; varios botones no avisaban que habían hecho algo; nombres cortados en la semana; días de la rutina de 30 px, ahora de 44.
- Pruebas nuevas: partir de cero a mitad de semana, atrás y cancelar, y la ✕ al bajar. `revisar_cortes`: sin cortes nuevos.
- Queda: que Franco lo vea, y probarlo en iPhone y Android. PR 261, sin fusionar.

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia») · Reemplazos en orden y porcentaje de parecido con método

- **Francois preguntó por qué la prensa salía como más parecida que la Smith para la sentadilla.** La cuenta ya ponía primero la Smith, pero la ventana mostraba arriba los reemplazos guardados, y la rutina de ejemplo traía prensa y hack. Las rutinas base y las que arma la app tenían el mismo problema en otros ejercicios.
- **Porcentaje nuevo** (`app/parecido.js`, `data/parecido.json`): ecuación de Gower con criterios de estudios. Los pesos son criterio y se dice. Se comprueba con 16 comparaciones y pesos al azar. Método, fuentes y límites: `docs/parecido.md`.
- La ventana junta guardados y sugeridos del más al menos parecido, y al tocar uno se ve criterio por criterio qué es igual. Rutinas base, rutinas armadas y datos de ejemplo corregidos.
- **Queda pendiente:** que Francois vea los ejemplos y dé el método por definitivo, y que un kinesiólogo revise `data/parecido.json`.

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia», pedido por Franco) · Planificación de entrenamiento: que se entienda

- **Qué:** Franco vio la planificación y no se entendía. Ahora se llama «Planificación de entrenamiento»; «Esta semana» es una pregunta («¿Cansado o con poco tiempo?») con lo que cambia dibujado; las semanas de descarga se ven con su fecha y se elige cada cuánto; el tiempo por sesión es libre o con cualquier máximo; y Entrenamiento tiene una parte Planificación con calendario, detalle por día y datos.
- **De paso:** el aviso de la semana dentro de la sesión no abría nada; ahora abre la pregunta y ajusta las series de hoy.
- **Fuentes nuevas:** Rogerson 2024 y Bloch-Ibenfeldt 2024. Un año sirve como marco; se recomiendan 3 meses. Detalle en `docs/planificacion.md`.
- **Pendiente:** probarlo en iPhone y Android, y que Franco diga si se publica. «Arma tu plan» de Rutinas base sigue con 45, 60 y 75 minutos.
- **PR:** #261.

## 2026-12-29 · Claude (hilo «Planificar Woodgym basada en ciencia», pedido por Franco) · Adaptar la semana y lugar fijo por rutina

- **Adaptar la semana:** cualquier día se dice qué días quedan y cuánto tiempo, y la app reparte las series que faltan (`app/adaptar.js`). Se rearma sola si algo no se hizo y se puede deshacer.
- **Lugar fijo:** una rutina puede quedar siempre en la casa y el resto en el gimnasio.
- **Fuentes:** 12 nuevas, entre estudios y expertos. El tope de 10 series por músculo en un día viene de los expertos. Ningún estudio ni experto da una fórmula para el orden del reparto: es criterio y así se dice en la app. Los expertos no están todos de acuerdo en recuperar lo perdido (detalle en `docs/planificacion.md`).
- **Se trajo `main`** (íconos de Codex, PR 262 a 264), sin cruces.
- **Queda pendiente:** probarlo en celulares de verdad y que el conector de IA lo vea.
- **Commit:** los de la rama `claude/project-thread-i7eez8` (PR 261).

## 2026-12-28 · Claude (hilo «Planificar Woodgym basada en ciencia») · Repaso completo del PR 261

- **Fuentes:** se terminó de buscar. De 205, 154 están leídas enteras, 44 no tienen copia abierta (solo el resumen) y 7 quedaron a medias por otra razón, que dice su ficha. `ciencia/INDICE.md` las separa y `sin_copia` guarda la fecha en que se buscó. Corrige la entrada de abajo: de las 99 que faltaban, ya son 48 leídas.
- **Historial:** se comparó la app con `main` con los mismos datos, también con metas propias, metas quitadas y series sin RIR. Rutinas, series, días y rachas quedan iguales. Se encontró y corrigió un error: separar glúteos e isquiotibiales bajaba el cumplimiento de las semanas pasadas y apagaba rachas ya ganadas. Las semanas anteriores al 2026-12-28 se siguen midiendo con los dos juntos (`GLU_DESDE`).
- **Los dos casos de Franco:** se recorrieron a mano, además de sus pruebas. Se corrigió: una temporada armada para la casa pedía 8 a 12 repeticiones sin peso y ahora llega a 40, cerca del fallo; rehacer las rutinas al cambiar de lugar perdía las series que se habían ido sumando; y ya no se ofrece rehacerlas con una sesión en curso.
- **Números:** los 21 llevan a su fuente o dicen que son criterio. Se agregó el enlace en Series por semana y en Músculos.
- **Pruebas nuevas:** 3. `revisar_cortes.cjs` sin cortes nuevos.
- **Commit:** los de la rama `claude/project-thread-i7eez8` (PR 261).

## 2026-12-28 · Claude (hilo «Planificar Woodgym basada en ciencia») · Se leyeron completas las fuentes que se pudieron abrir

- De las 99 fuentes que no se habían leído enteras, 43 ya se leyeron completas, empezando por las que sostienen números. Las otras 56 dicen en su ficha cómo se leyeron. Varias se leyeron con un lector de páginas y así queda dicho (`lector`).
- **Errores corregidos:** dos enlaces llevaban a otro estudio (la bajada del envión y los pasos de lado con banda), una ficha decía muslo y el estudio era de bíceps (Zabaleta-Korta 2023), el curl inclinado y Scott duró 8 semanas y no 9, y tres frases decían más que su estudio (hip thrust con banda, hip thrust a una pierna y barra hexagonal).
- **En la app cambia** el texto del curl nórdico (crecieron tres de las cuatro partes del femoral) y lo que muestra «La ciencia de Woodgym». Ningún número de entrenamiento cambió: lo leído los apoya.
- **Técnica:** 16 de los 46 ejercicios sin fuente ya tienen una. Quedan 30.
- **Commit:** los de la rama `claude/project-thread-i7eez8` (PR 261).

## 2026-12-28 · Claude (hilo «Planificar Woodgym basada en ciencia», pedido por Franco) · La app basada en ciencia, en 6 etapas

- **Qué pidió Franco:** una biblioteca con las fuentes completas, músculos reales por ejercicio, planificación por temporada y que cambiar de rutina, lugar o ejercicio no rompa el progreso. Aprobó la lista y pidió hacerla entera, corrigiendo también los pesos.
- **Biblioteca:** `ciencia/`, 189 fuentes, buscador y revisión automática. En la app, Cuenta → «La ciencia de Woodgym».
- **Los 9 puntos sin respaldo:** 6 corregidos, 1 en parte (las fichas), 1 pendiente (la técnica) y las metas por músculo, que siguen siendo las de Italo. Cómo quedó cada uno, en `docs/ciencia.md`.
- **Músculos:** glúteos e isquiotibiales separados, también en el muñeco 3D. Cada músculo de una ficha dice «Creció», «Se activó» o «Sin estudio».
- **Progreso:** los ejercicios sin peso cuentan por sus repeticiones, y uno nuevo ya no baja el promedio.
- **Temporada y lugares:** `app/temporada.js`, explicado en `docs/planificacion.md`.
- **Pruebas:** la app completa y los dos casos que dio Franco (de la casa al gimnasio, y pierna sin gimnasio en la semana 24). Falta probarla en celulares de verdad.
- **Queda pendiente:** lo anotado arriba, en «Pendientes abiertos».
- **Commit:** los de la rama `claude/project-thread-i7eez8` (PR 261).

## 2026-12-28 · Codex (pedido de Italo) · Flecha de Progreso en perspectiva a 30°

- Italo aprobó la opción A de 30° con menos brillo en la punta, los extremos rectos y los cuatro remaches. Reemplaza a Bisel profundo del #263. Se mantiene el WebP transparente de 132 × 132 px y el tamaño del encabezado.
- Se guardó [Bisel profundo](disenos/iconos/respaldo-2026-12-28/bisel-profundo/progreso.webp) sin tocar los respaldos anteriores. Para recuperarlo, copiar el archivo a `app/iconos/paginas/progreso.webp` y publicar otra versión.
- Se comprobó el ícono sobre fondos claro y oscuro y la actualización de la caché sin conexión en una simulación. Sin pendientes. Commit `0d19a7c`.

## 2026-12-28 · Codex (pedido de Italo) · Bisel profundo en Progreso

- Se aplicó la opción 1 a la flecha del encabezado de Progreso. Conserva cuatro remaches, extremos rectos, transparencia y 132 × 132 px. Las pruebas en perspectiva quedan fuera de la app.
- Se guardó la [versión anterior del PR #262](disenos/iconos/respaldo-2026-12-28/antes-bisel-profundo/progreso.webp) sin sobrescribir el primer respaldo. Para recuperarla, copiarla a `app/iconos/paginas/progreso.webp` y publicar de nuevo.
- Sin cambios en Entrenamiento ni en la lógica. Sin pendientes de implementación. Commit `0f5002c`.

## 2026-12-28 · Codex (pedido de Italo) · Madera del logo en Entrenamiento y Progreso

- Se actualizaron las mancuernas y la flecha con cuatro remaches para combinar con la escultura de Inicio. Se mantienen las rutas, la transparencia, los 132 × 132 píxeles y el tamaño de los encabezados.
- Los dos WebP anteriores están en [el respaldo](disenos/iconos/respaldo-2026-12-28/). Para volver a ellos, copiar los dos archivos a `app/iconos/paginas/` y publicar una versión nueva.
- Sin cambios en Inicio, Cuenta ni la lógica de la app. Sin pendientes de diseño. Commit `32c0eba`.

## 2026-12-28 · Claude (hilo «Definir la ciencia como regla general», pedido por Franco) · Si no hay fuente, se busca; también vale Jeff Nippard

- **Qué pidió Franco:** que si falta una fuente se busque en internet o se use lo que dice y recomienda Jeff Nippard. Completa la entrada de abajo.
- **Qué se hizo:** `REGLAS.md` 20 y 23, `DECISIONES.md` y `docs/ciencia.md`. Se buscaron fuentes para varios de los 9 puntos: el 20 % del drop set ya tiene, y hay con qué comparar las metas por músculo y los planes. La app no cambió.
- **Commit:** el de esta entrada (rama `claude/project-thread-1fahvd`).

## 2026-12-28 · Claude (hilo «Definir la ciencia como regla general», pedido por Franco) · La ciencia como norma

- **Qué pidió Franco:** dejar como regla general que la app se basa 100 % en la ciencia del deporte y la biomecánica, sin nada inventado o estimado por una IA, antes de trabajar en su próxima idea para Entrenamiento.
- **Qué se hizo:** `REGLAS.md` 20 a 24, «Base científica» en `DECISIONES.md` y `docs/ciencia.md`, con qué fuentes valen y la revisión de lo que hoy tiene respaldo y lo que no. La plantilla de PR pide la fuente. La app no cambió.
- **Ojo:** la revisión salió de leer el código y los documentos. De varios estudios se leyó solo el resumen, y está dicho.
- **Queda pendiente:** decidir los 9 puntos y contarle a Italo.
- **Commit:** el de esta entrada (rama `claude/project-thread-1fahvd`).

## 2026-12-28 · Claude (hilo «Mejorar filtros para elegir ejercicios», pedido por Franco) · Filtros en un ícono

- **Qué pidió Franco:** además del músculo, filtrar por gimnasio completo, casa sin equipo, calistenia, solo mancuernas, etc., en un ícono con todas las opciones, varias a la vez y en todas las formas de entrenar.
- **Qué se hizo:** `app/filtros.js` y `data/filtros.json` (qué se hace en casa, qué es calistenia y qué pide banco, clasificado leyendo los pasos de cada ejercicio). «Según mi objetivo» también usa el equipo. Con un filtro puesto, la lista para elegir muestra todos y no solo 12.
- **Queda pendiente:** probarlo en celulares y contarle a Italo. Franco aprobó publicar ("dale publicalo").
- **Commit:** el de esta entrada (rama `claude/project-thread-nzutcb`).

## 2026-12-28 · Claude (hilo «Aplicar nuevo logo oficial», pedido por Franco) · Inicio sin franja arriba

- **Qué pidió Franco:** que arriba en Inicio quede solo el fondo normal y que el logo no se siga viendo al bajar.
- **Qué se hizo:** el encabezado de Inicio (`.top-inicio`) ya no tiene franja ni línea, no se queda pegado y el logo no se achica. Las otras pestañas, la sesión y Editar rutina siguen igual. Lleva su prueba, en los cinco temas y los dos acabados.
- **Queda pendiente:** el sí de Franco para publicar. «Instalar app» sigue bajo el logo en el navegador (Italo, 2026-12-09); Franco dirá si también sale.
- **Commit:** el de esta entrada (rama `claude/project-thread-loqw8n`).

## 2026-12-28 · Claude (hilo «Aplicar nuevo logo oficial», pedido por Franco) · El logo, igual a la imagen

- **Qué dijo Franco:** lo publicado en el PR 254 no era igual a la imagen que mandó.
- **Qué estaba distinto:** la madera de Gym más clara y naranja, Wood casi blanco, la escultura y el nombre con otras proporciones y el fondo del ícono más gris.
- **Qué se hizo:** `scripts/armar_logo.py` saca el logo completo en dos capas del mismo tamaño, `logo-madera.webp` y `logo-wood.png`, con cada parte en su lugar exacto. La app las muestra juntas con `.logo` en Inicio; en Entrar y Crear cuenta va `.logo.apilado`, con el nombre debajo de la escultura, como pidió Franco al ver la corrección. Reemplazan a `logo.webp`, `marca-wood.png` y `marca-gym.webp`. Los íconos llevan el fondo de la imagen y pasan a `?v=3`.
- **Cortes de «ood»:** Franco los pidió parecidos a los de la W. Tenían puntas y otra inclinación; `cortar_ood` los vuelve a dibujar como un tajo recto. Es lo único que cambia respecto de su imagen.
- **Queda pendiente:** lo mismo de la entrada de abajo.
- **Commit:** el de esta entrada (rama `claude/project-thread-loqw8n`).

## 2026-12-28 · Claude (hilo «Aplicar nuevo logo oficial», pedido por Franco) · Logo oficial

- **Qué pidió Franco:** usar su logo nuevo como oficial y su escultura de madera en el ícono de la app. La primera imagen quedó en pausa; el mismo día mandó las dos definitivas ("oficial y en su ultima version").
- **Qué se hizo:** `scripts/armar_logo.py` recorta la escultura y el nombre de las dos imágenes originales (`disenos/logo/oficial/`) y arma los íconos de instalar, el favicon, el logo de Inicio y Entrar y el nombre. Antes la mascota era lisa y naranja, y el nombre iba en mayúsculas.
- **Ojo:** los íconos llevan `?v=2` en el manifiesto y en `index.html`. Chrome solo cambia el de una app ya instalada si cambia la dirección.
- **Cambian de nombre:** `logo.png` y `marca-gym.png` pasan a `.webp`. El ámbar `--marca-ambar` sigue igual, lo usa «Entrenamiento rápido».
- **Queda pendiente:** contarle a Italo y ver el ícono en iPhone y Android.
- **Commit:** el de esta entrada (rama `claude/project-thread-loqw8n`).

## 2026-12-28 · Claude (hilo "Unificar el diseño al crear rutinas") · Crear y Editar rutina con las piezas de la sesión

- Franco abrió «Crear rutina» y vio el diseño antiguo. No era una versión vieja publicada: el cambio del 2026-12-27 (un ejercicio y sus sustitutos detrás de un botón) se hizo solo en la sesión.
- Ahora también en Crear y Editar rutina, al agregar un ejercicio dentro de una rutina en curso y en la sesión guiada. «Ordena tus opciones» y la lista para buscar un sustituto usan el mismo porcentaje; antes ordenaban con otra cuenta.
- Se borró lo antiguo: `edTiles`, `slotVacioCard`, `altRows` y arrastrar opciones en Editar rutina, con su prueba.
- Pendiente: el sí de Franco para publicar, probarlo en celulares y contarle a Italo.

## 2026-12-28 · Claude (hilo "Ordenar ejercicios sustitutos por parentesco") · Franco aprueba publicar los sustitutos por porcentaje

- Franco vio las dos barras y las citas con números y pidió fusionar: "dale si me gusta, mergea". PR 255.
- Pendiente: probarlo en iPhone y Android y contarle a Italo.

## 2026-12-28 · Claude (hilo "Ordenar ejercicios sustitutos por parentesco") · Dos barras en vez del radar, y citas con números

- A Franco le gustó la dirección, pero el radar no se entendía a la primera. Ahora son «Mismo movimiento» y «Mismos músculos», con los dos ejercicios lado a lado y una frase. Volvió `movimiento` a `data/sustitutos.json`, más corto.
- Citas: solo si el estudio midió justo esos dos ejercicios, con el número de cada uno. Por eso `data/estudios.json` ahora va por ejercicio (11 tablas) y sale en 19 de las 888 sugerencias.
- Pendiente: que Franco dé el sí para publicar, probarlo en celulares y contarle a Italo. PR 255.

## 2026-12-28 · Claude (hilo "Ordenar ejercicios sustitutos por parentesco") · Comparación visual en vez de texto

- Franco encontró larga y confusa la explicación, y que las citas no tenían sentido. Ahora es un radar, los músculos de los dos ejercicios lado a lado y etiquetas cortas (`app/porque.js`).
- Citas: una sola, y solo si compara justo esos dos ejercicios. Salieron las generales y las que no se entendían solas: quedan 19 en `data/estudios.json`. Ya no existe `movimiento` en `data/sustitutos.json`, de la entrada anterior.
- Pendiente: que Franco dé el sí para publicar, probarlo en celulares y contarle a Italo. PR 255.

## 2026-12-28 · Claude (hilo "Ordenar ejercicios sustitutos por parentesco") · Por qué se parece cada sustituto

- Franco pidió que al apretar un sustituto se vea por qué se parece y de dónde sale el porcentaje, con estudios reales. En «Cámbialo por», tocar uno abre el detalle y se cambia con «Cambiar por este»: es un toque más que antes. En la ficha de un sustituto sale lo mismo.
- Nuevos: `app/porque.js`, `data/estudios.json` (27 estudios abiertos y leídos) y `movimiento` en cada familia de `data/sustitutos.json`. El porcentaje no cambió: se separó en `movCambia` y `musCuenta` para que la explicación y el orden usen la misma cuenta.
- Corregido en `docs/sustitutos.md`: el estudio del curl predicador (2025) no encontró crecimiento en zonas distintas, como decía.
- Pendiente: que Franco confirme los pesos, probarlo en celulares y contarle a Italo. PR 255.

## 2026-12-28 · Claude (hilo «Ordenar ejercicios sustitutos por parentesco», pedido por Franco) · Sustitutos por porcentaje de parecido

- **Qué se hizo:** corrige la entrada de abajo, que no llegó a `main` sola. Franco pidió que el orden sea por porcentaje, según movimiento y músculos y con base en estudios. Cada sustituto muestra su % en «Cámbialo por» y en la ficha. La fórmula y los estudios están en `docs/sustitutos.md`.
- **Ojo:** los estudios dicen qué diferencias importan, pero los pesos son nuestros.
- **Queda pendiente:** que Franco confirme los pesos, probarlo en celulares y contarle a Italo.
- **Commit:** el de esta entrada (rama `claude/project-thread-0pzwzy`).

## 2026-12-28 · Claude (hilo «Ordenar ejercicios sustitutos por parentesco», pedido por Franco) · Sustitutos ordenados por parentesco

- **Qué se hizo:** dentro de su familia, los sustitutos van así: el mismo ejercicio con otro equipo, después los que comparten más músculos secundarios, y el equipo parecido desempata. Grupos nuevos `mismo_ejercicio` en `data/sustitutos.json`. En 138 de los 361 cambian las tres primeras sugerencias o su orden.
- **Por qué no van primero los secundarios:** se probó, y alejaba la búlgara de la búlgara en Smith por diferencias en las fichas (`docs/sustitutos.md`).
- **Queda pendiente:** que Franco confirme el criterio y contarle a Italo. Las fichas de músculos secundarios no se tocaron.
- **Commit:** el de esta entrada (rama `claude/project-thread-0pzwzy`).

## 2026-12-28 · Claude (hilo «Aclarar tabla de series al deslizar», pedido por Franco) · Los títulos de la tabla de series quedan fijos

- **Qué pasaba:** al deslizar, kg, Reps y RIR se perdían de vista, y una serie marcada, sin recuadros, quedaba como números sueltos.
- **Qué se hizo:** los títulos se pegan bajo el encabezado mientras se ve su tabla, y la serie marcada conserva sus recuadros en verde suave. Con Liso se sacó una franja roja que se asomaba en las series marcadas: era el «Eliminar» de atrás.
- **Queda pendiente:** probarlo en iPhone y Android y contarle a Italo.
- **Commit:** el de esta entrada (rama `claude/project-thread-ky4d2w`).

## 2026-12-28 · Claude (hilo de Franco) · Un solo botón para empezar en Entrenamiento

- **Qué pidió Franco:** hay muchos botones; quitar «Entrenar» de arriba a la derecha y dejar «Entrenamiento rápido», en un color madera de la app.
- **Qué se hizo:** salió la píldora del encabezado (`empBoton` y sus estilos, que ya no se usaban en otra parte). «Entrenamiento rápido» es el botón lleno de la pestaña, con el ámbar del logo (`--marca-ambar`) y su letra en `--marca-tinta`, para que se lea en los cinco temas. En la ventana «¿Qué entrenas hoy?» sigue plano.
- **Lo que reemplaza a «Seguir»:** la barra del entrenamiento en curso y el ▶ verde de la rutina, que ya estaban.
- **Pruebas:** la de «Entrenar abre la ventana en Entrenamiento y en Inicio» ahora revisa que quede un solo botón, su color y su contraste en cada tema.
- **Dos pruebas que fallaban según el día y la hora**, también en `main` («valida el salto» y «la animación es grande…»): se trajo tal cual la corrección del PR 251 (`borrarDesde`), solo en las pruebas.
- **Pendiente:** contarle a Italo y verlo en iPhone y Android.
- **Commit:** el de esta entrada (rama `claude/project-thread-juwvab`).

## 2026-12-28 · Claude (hilo de Franco) · Flechas de cambiar en vez del ojo

- **Por qué:** el ojo sobre la animación parecía servir para ocultarla (Franco).
- **Qué se hizo:** el mensaje «Cambiar a un ejercicio sustituto» se oculta con «Ocultar mensaje», con Deshacer. Oculto, quedan sobre la animación las mismas flechas de la pastilla, que abren los reemplazos. Al final de esa lista está «Volver a mostrar el mensaje en cada ejercicio». Lo que cada persona ya había ocultado sigue oculto.
- **Pruebas:** «valida el salto» y «la animación es grande…» fallaban según el día y la hora, también en `main`, porque los datos de ejemplo cambian con la fecha. Ahora parten de un historial fijo (`borrarDesde`).
- **Queda pendiente:** probarlo en iPhone y Android.
- **Commit:** el de esta entrada (rama `claude/project-thread-5sx27g`).

## 2026-12-27 · Claude (hilo de Franco) · Las pruebas esperan a que cargue el historial

- **Qué pasaba:** a veces fallaban «terminar pregunta…» (en GitHub, PR 250) y «marcar por partes…». Partían cuando los datos ya habían bajado, pero la app todavía no los leía. Era de las pruebas, no de la app.
- **Qué se hizo:** `correr`, en `probar_app.cjs`, espera también el historial en todas las pruebas. Comprobado frenando esa lectura a propósito: antes fallaban, ahora pasan.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · Ficha completa al tocar un ejercicio de la lista

- **Qué se hizo:** en Entrenamiento → músculo → ejercicio, en vez de la ventana corta sale la ficha: animación, músculos, agregar a una rutina, entrenamiento rápido, sustitutos y cómo se hace. Un sustituto abre su propia ficha, con «Volver».
- **Se movió a propósito:** «Crear rutina con este ejercicio» quedó dentro de «Agregar a una rutina», y se sacó el «⋯» porque la ficha ya muestra todo.
- **Queda pendiente:** probarlo en iPhone y Android.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · El PR 248 se junta con la barra del entrenamiento (#249)

- **Qué se hizo:** se trajo `main`. Chocaban esta bitácora y la lista de ventanas de `revisar_cortes.cjs`; se conservó lo de los dos. Probado junto: la barra muestra el sustituto elegido.
- **Aprobación:** Franco cuenta que Italo aprobó el PR 248.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · Tocar la animación siempre abre el detalle

- **Qué se hizo:** ya lo abría, menos con el ejercicio marcado como ocupado y sin reemplazo libre: ahí el primer toque solo quitaba la marca. Ahora quita la marca y abre el detalle.
- **Queda pendiente:** que Franco e Italo prueben el PR 248 en sus celulares antes de fusionar.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · Un ojo para ocultar y mostrar el sustituto

- **Qué se hizo:** Franco eligió el ojo entre cuatro muestras. Tachado oculta el texto y el botón; abierto, sobre la animación, los vuelve a mostrar. Reemplaza a «Ocultar», a su «Deshacer» y al enlace de la ficha (corrige la entrada de abajo).
- **Para volver atrás:** va solo en su commit; el anterior es `02ded83`.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · «Ocultar» en la misma rutina

- **Qué se hizo:** Franco prefirió ocultar el botón de sustituto en vivo y no en Cuenta. Hay un «Ocultar» bajo la pastilla del ejercicio en curso, con «Deshacer». Se vuelve a mostrar tocando la animación. Se sacó el interruptor de Experiencia y ayudas (corrige la entrada de abajo).
- **Para volver atrás:** va solo en su commit; el anterior es `bdf20b1`.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · El botón de sustituto se puede ocultar

- **Qué se hizo:** en Cuenta → Experiencia y ayudas hay un interruptor nuevo, «Cambiar por un sustituto». Apagado, la animación usa todo el ancho y se cambia de ejercicio tocándola. Se guarda en la cuenta (`guia.cambiar`), sin cambios en la base.
- **Para volver atrás:** va solo en su commit; el anterior es `9995fae`.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · La animación del ejercicio, más grande

- **Qué se hizo:** Franco pidió darle más protagonismo a la animación, hacia el lado y casi nada hacia abajo. Pasó de un tercio a la mitad del ancho (2,4 veces más grande). «Compuesto» o «Aislado» va sobre la foto; la línea de arriba aparece solo si hay algo más que decir («En vez de…», pendientes).
- **Para volver atrás:** va solo en su commit; el anterior es `98cedee`.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · El botón de cambiar ejercicio parece botón

- **Qué se hizo:** Franco pidió que se note a primera vista que se toca, pero discreto. Eligió la pastilla entre tres opciones, con sus textos: «¿Está ocupado o no puedes hacer este ejercicio?» y «Cambiar a un ejercicio sustituto». Se puede tocar toda la zona, no solo la pastilla.
- **Para volver atrás:** este cambio va solo en su commit; el anterior es `38a12b8`.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · Sustitutos con el mismo movimiento

- **Qué se hizo:** los 361 ejercicios quedaron en 92 familias según cómo se mueven, con estudios (`data/sustitutos.json`, `docs/sustitutos.md`). Antes, 475 de 1.033 sugerencias eran de otra familia. En «Cambiar ejercicio», si hay pocos sustitutos, salen aparte «Parecidos, no iguales» con lo que cambia.
- **Rutinas base:** en Pierna, `hip_thrust` y `gemelos_sentado` ya no son reemplazo de rumano y gemelos de pie; entraron `rumano_smith` y `gemelos_smith`. Las rutinas ya guardadas no cambian.
- **Queda pendiente:** que alguien que sepa de biomecánica revise las familias, y que el conector de IA (`supabase/functions/mcp`) use las familias: hoy sigue con patrón y músculo.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo de Franco) · «Cambiar ejercicio», sin «slot» ni letras

- **Qué se hizo:** Franco no entendía qué era «slot» ni para qué servían A, B y C. La tarjeta muestra el ejercicio de ahora y el botón «Cambiar ejercicio · ¿Está ocupado o no puedes?»; los reemplazos están adentro, con foto y nombre. En Editar rutina los recuadros dicen «Tu ejercicio» y «Si está ocupado».
- **Se sacó a propósito:** arrastrar las opciones en la sesión, porque ya no están a la vista. Se ordenan en «Ordena tus opciones» y en Editar rutina. Las pruebas de ese arrastre se pasaron a esos dos lugares.
- **Queda pendiente:** probarlo en iPhone y Android, y que lo vea Italo. No fusionar antes.
- **Commit:** el de esta entrada (rama `claude/quirky-rubin-av58an`).

## 2026-12-27 · Claude (hilo «Mantener vivo el entrenamiento en curso», pedido por Franco) · Barra del entrenamiento en curso y aviso a las 5 horas

- **Barra**, como la de Hevy: con un entrenamiento en curso se ve en toda la app, fuera de la sesión, con el tiempo, el ejercicio y el basurero (que pregunta antes). Tocarla vuelve a la sesión. No sale en Editar rutina ni en Datos personales.
- **A las 5 horas** de empezado, también en pausa, la app pregunta si se olvidó terminarlo: corregir cuánto duró y guardar, seguir (vuelve a preguntar en una hora) o borrarlo. Antes, tras 12 horas sin movimiento se cerraba solo y sin avisar; ahora nada se cierra ni se borra solo.
- Terminar desde otra pestaña ahora abre el resumen; antes, si la pregunta de los 30 minutos salía fuera de Entrenamiento, el resumen no se veía.
- Borrar desde la barra deja a la persona en la pantalla en que estaba.
- Pendiente: probarlo en iPhone y Android y contarle a Italo.
- Rama `claude/project-thread-si5g3q`.

## 2026-12-27 · Claude (sesión "Auditar Entrenamiento") · Entrenamiento rápido que no se pierde

- Franco quiere empezar de cero en el gimnasio, armando la rutina mientras entrena, y que eso no se pierda. Ya existía («Entrenar sin rutina»), pero escondido, y partía con una tarjeta A, B y C.
- **Empezar**: botón arriba en Entrenamiento, pantalla con una sola acción (`sesionVaciaHtml`) y la lista de ejercicios de inmediato (`addToday`). Sin series se pueden guardar los ejercicios (`libSinSeries`).
- **Borrar** (`borrarSesion`): Franco probó y no encontró cómo borrar un entrenamiento, tampoco en pausa. Ahora se puede siempre, en cualquier entrenamiento. En su captura, además, el aviso de instalar tapaba la pausa y el ■: se esconde al entrenar.
- El nombre «Entrenamiento rápido» es de Franco.
- **Dónde se perdía**: la oferta de guardarlo como rutina vivía solo en la memoria. Al cerrarla, cambiar de pestaña, empezar otro entrenamiento o cerrar la app no volvía a salir. Ahora queda en el resumen y en el informe de Entrenamientos anteriores (`libPorGuardar`), que arma la rutina con las series guardadas (`slotsDeSeries`) y une la sesión a ella.
- Al guardarlo desde el resumen, la rutina queda con el orden y las series de ese día, contando las agregadas; antes volvía siempre a 3. Desde Entrenamientos anteriores quedan solo los ejercicios que tienen series.
- Franco decidió que Series pendientes se queda prendida; se había propuesto que partiera apagada.
- Cuatro pruebas nuevas en `probar_app.cjs`. Falta verlo en celulares y contarle a Italo. Sigue lo de «slot» y A, B, C, en otro PR. Commit: el de este PR.

## 2026-12-27 · Claude (sesión "Auditar Entrenamiento") · Rutinas que aparecían solas

- Franco: "yo no puse ninguna rutina y se me pusieron rutinas automáticamente", y borrarlas era lento.
- **Causa**: Series pendientes completa las metas de la semana. `armarComodin` la mostraba también a quien no tenía rutinas, apenas anotaba una serie: 6 ejercicios y 18 series. Repetido con una cuenta vacía. No tenía cómo quitarse. No se pudo mirar la cuenta de Franco: es la única forma que se encontró en el código de que salga una rutina sin haberla creado, copiado de los planes o pedido al conector de IA (aparte del modo pruebas).
- **Ahora** pide al menos una rutina propia con ejercicios. Con rutinas sale igual que antes, con una ✕ para quitarla por esta semana (`comodinQuitar`, `ajustes.datos.comodinNo` = el lunes de esa semana) y una línea que dice por qué está.
- **Eliminar una rutina** se puede desde la lista (`rutBorrar`), con un basurero siempre a la vista que pregunta ahí mismo. Primero quedó dentro de la tarjeta abierta y Franco, al probarlo en su iPhone, no lo encontró. También se corrigió «1 ejercicios». Al eliminar una, Series pendientes se rearma al tiro (`rehacerPend` en `quitarRutina`).
- Tres pruebas nuevas en `probar_app.cjs`; las tres fallan con el código de antes. Falta verlo en celulares y contarle a Italo. Commit: el de este PR.

## 2026-12-27 · Claude (sesión "Auditar Entrenamiento") · Seis errores al entrenar

- Franco pidió auditar Entrenamiento con la skill de UX/UI y corregir primero los seis errores. Cada uno tiene su prueba en `probar_app.cjs`; las seis fallan con el código de antes.
- **«Entrenar» no hacía nada en Entrenamiento**: la ventana se dibujaba solo en Inicio. Ahora va con las demás, en `render()`. Por eso tampoco se llegaba desde ahí a «Entrenar sin rutina».
- **El RIR venía en 2** y, sin tocarlo, inventaba avance (igual que la vez anterior daba +3 %). Parte vacío y se elige al marcar (`rirPideHtml`). También en el drop set.
- **Un ejercicio nuevo partía en 0 kg** y se guardaba de un toque. Parte vacío y se pide (`pideKilos`).
- **Cualquier número valía** (escribir 11 sobre el 10 daba 1110, con récord). Al tocar una casilla queda elegido lo que tiene, y hay límites (`fueraDeRango`), también en las bajadas, la sesión guiada y los entrenamientos anteriores.
- **Un doble toque al ✓ borraba la serie.** Ya no, y desmarcar o eliminar trae «Deshacer» (`paraVolver`). En la nube la misma fila vuelve a `borrado = false`.
- **Parar y seguir no se veían con Vidrio**: usaban `--surface`, que ahí es translúcido.
- Lo ya guardado con 0 kg o con un RIR que nadie eligió queda como está: no hay cómo saber cuáles son.
- Probado en Chromium, en cuatro anchos, los cinco fondos y los dos acabados. Falta en iPhone y Android, y contarle a Italo. Commit: el de este PR.

## 2026-12-27 · Claude (sesión "Sección de inicio UX/UI") · Avance de fuerza más claro

- Franco preguntó qué era el gráfico de fuerza estimada y pidió que fuera más claro, que se entienda que es estimativo y que sirva de guía para entrenar.
- Se llama igual en Inicio y en Progreso. Trae una frase con un ejemplo en kilos (`fuerzaEnPalabras`), la guía (`fuerzaGuia`), el promedio sin decimales (`pctEst`) y un eje en semanas. «Cómo se calcula» reemplaza la «i» y su texto es más simple. El cálculo no cambió.
- Falta contarle a Italo, que diseñó este gráfico, y verlo en celulares reales. Commit: el de este PR.

## 2026-12-26 · Claude (hilo "Estimar entrenamiento con mis descansos reales") · Se juntan los PR 241, 242 y 243

- Italo pidió fusionar los tres. Entran juntos por el PR 243, que trae las ramas de los otros dos.
- `serMins` queda una sola, la de `app/ritmo.js`: los minutos extra de lo pendiente (241) también usan los tiempos reales y parten después de las series de la rutina. La ventana de descanso muestra el ejercicio que puso el tiempo (242) y la última vez con el promedio (243).
- Pendiente: que Italo los use entrenando. Commit: el de este PR.

## 2026-12-26 · Claude (hilo "Estimar entrenamiento con mis descansos reales") · Minutos con los descansos reales

- Italo pidió que la app aprenda de los descansos de la persona, sobre todo para estimar el tiempo; ver en el cronómetro cuánto descansó la última vez (parte en 2:30 y termina en 3:00 por el cansancio), y la hora estimada de término arriba.
- `app/ritmo.js` saca los tiempos de la hora de cada serie guardada (`HISTORIA`), sin cambiar la base. No cuenta pausas largas ni biseries, y reparte las marcas pegadas. Lo usan `rutMins`, `slotMins`, el armador de planes y el cronómetro. Reglas en `DECISIONES.md`.
- La meta de descanso y su aviso no cambian. La hora sale con `faltaTxt` y no se corre mientras se descansa.
- Tres pruebas nuevas. La de «una serie sin peso» fallaba a veces, también en `main`: abría el informe antes de que `HIST` estuviera listo. Pendiente: que Italo lo pruebe entrenando. Commit: el de este PR.

## 2026-12-26 · Claude (hilo "Mostrar pendientes en resumen de rutina") · Lo pendiente en el resumen de la rutina

- Italo pidió que, al tocar una rutina antes de empezarla, lo pendiente de otras rutinas salga al final de la lista con un tiempo extra («+15 min»). Lo hacen `pendResumen` y `pendResumenHtml` (`app/comodin.js`); la del día comodín, que ya tenía su lista, ahora también dice los minutos.
- Muestra lo mismo que adentro: `recupSug` y el resumen comparten `sugPend`. Los minutos salen de `serMins`, la misma cuenta de `rutMins`.
- Falta que Italo lo pruebe en su celular. Commit: el de este PR.

## 2026-12-26 · Claude (hilo "Mejorar el tiempo de descanso") · Entre ejercicios, el descanso más largo

- Pedido de Italo: al pasar de un ejercicio a otro se descansa el mayor de los dos tiempos, en cualquier orden. Antes valía solo el del ejercicio que terminó.
- `empezarDescanso` (`app/reloj.js`) compara con el ejercicio que viene (`restDonde`) y deja en `S.restDe` cuál puso el tiempo; ahí se guarda lo que se cambie con los tres puntos. 1 prueba nueva.
- Pendiente: que Italo lo pruebe entrenando.
- Commit: el del PR de esta entrada.

## 2026-12-26 · Claude (sesión "Sección de inicio UX/UI") · «Hoy» en un día libre y sin rutinas

- Franco preguntó si estaba bien partir Inicio con «¿Qué entrenas hoy?». La tarjeta se queda arriba; la pregunta salía en dos casos donde no calzaba, y aceptó cambiarlos.
- Día sin rutina: «Día libre», lo próximo de la semana (`hoySiguiente`, cuenta también Series pendientes) y «Entrenar igual». Sin rutinas: «Arma tu primera rutina» y «Crear rutina», que abre «¿Cómo la armas?». Mientras llega la primera sincronización no lo dice (`yaSeSabe`).
- Si hay rutinas pero ninguna tiene día, sigue la pregunta. Falta verlo en celulares reales. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección de inicio UX/UI") · Círculo de Cumplimiento liso

- Franco pidió sacar los anillos y el contorno del círculo del puntaje. Ahora es un disco liso como el de fuerza, con un arco fino que marca lo avanzado. Se quitaron las variables `--tronco-*`.
- Reemplaza el corte de tronco que pidió Italo el 2026-12-03: hay que contarle.
- Franco prefiere las barras solo en gris. Se le pregunta a Italo en el issue #238; mientras tanto no cambian.
- Pruebas completas y fotos en los cinco temas. Falta verlo en celulares reales. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección de inicio UX/UI") · Seis arreglos en Inicio

- Franco los eligió con una lámina de «ahora» y «quedaría»:
  1. En su día, «Hoy» ofrece Series pendientes.
  2. Con dos rutinas el mismo día ofrece la que queda, y avisa si una quedó a medias (`hoyPlan`).
  3. Las series que faltan ya no salen infladas (`seriesPara`): con los datos de ejemplo, 40 en vez de 50,5.
  4. Inicio muestra siempre esta semana; una barra abre Cumplimiento en la suya (`calVer`).
  5. Quien nunca ha entrenado ve «Tu primera semana», y las semanas de antes de empezar no van en rojo (`antes` en `nivelSemanas`).
  6. El nombre de la rutina se lee completo.
- `cumpDatos(semana, cuántas)` recibe la semana: Inicio pide la actual y Progreso usa la elegida.
- Pruebas: 5 nuevas en `probar_app.cjs`. La de «Hoy» que ya estaba dependía del entrenamiento de hoy del historial de ejemplo; se corrigió. `revisar_cortes.cjs` sin cortes nuevos en 4 anchos. No se probó en celulares reales.
- Pendiente: probarlo en celulares y contarle a Italo. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección de inicio UX/UI") · Skill de UX/UI en el repo y auditoría de Inicio

- Franco pidió la skill de UX/UI con más estrellas de GitHub, usarla siempre en frontend y dejarla en el repo. Es `ui-ux-pro-max` (172.425 estrellas ese día, licencia MIT). Va en `.claude/skills/`, copiada sin cambios y sin sus pruebas; el detalle está en su `ORIGEN.md`. Sus scripts se revisaron antes: no salen a internet.
- La app no cambia. La regla de uso quedó en `AGENTS.md` y en `DECISIONES.md`.
- Inicio se auditó con datos de ejemplo, en Chrome: 5 situaciones, los 5 temas y pantallas de 320 px a tablet. Lo encontrado está en «Pendientes abiertos». No se probó en celulares reales.
- Pendiente: que Franco elija qué se corrige primero y contarle a Italo. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · Se publica el muñeco mujer

- Franco pidió publicarlo (PR 235). No consta que se haya probado antes en un celular.
- Precisa la entrada de abajo: de las tres guías que se usaron para la lista, dos son para mujeres (The Gym Group y Fiturely) y la de Hevy es para todos. Las zancadas con mancuernas y el hip thrust en Smith se eligieron por criterio. `PLAN.md` ya lo dice así.
- Pendiente: contarle a Italo y probarlo en iPhone y Android. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · El muñeco mujer, en la app y solo si la persona es mujer

- Franco aprobó el físico («Está bien así») y decidió que ese muñeco se use solo si la persona es mujer. Anotado en `DECISIONES.md`.
- **Lista:** 25 ejercicios de glúteo, pierna y tren inferior, elegidos con datos de uso de apps, guías para mujeres y los planes de Woodgym. El porqué de cada uno, con sus fuentes, en `herramientas/muneco-3d/PLAN.md`. Los datos se leyeron en extractos del buscador.
- **Posturas:** las 25 cumplen la biomecánica con su cuerpo. Se ajustaron 6 con `segun(el, ella)`, que da un valor a cada uno. Las del hombre salen idénticas, comprobado cuadro por cuadro.
- **App:** pregunta «Sexo», opcional, en Datos personales y al crear la cuenta; cambia `app/privacidad.html` (versión del 26 de diciembre). Con «Mujer» cambian esas 25 animaciones (`app/mov/mujer/`) y el muñeco 3D de Inicio (`app/muneco-3d-mujer.js`). Quien no es mujer no baja nada de eso.
- **Inicio:** la primera versión pintaba la ropa sobre la piel y el top salía con dientes; ahora las prendas van aparte, con menos caras. El hombre sale igual, comprobado en 24 fotos.
- Lo que sigue igual: los muñecos dibujados (detalle, sesión y Progreso) y los otros 336 ejercicios, donde una mujer ve al hombre.
- Pendiente: contarle a Italo y probarlo en iPhone y Android. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · El cuerpo de mujer, menos culturista y más natural

- Franco encontró la primera versión muy de culturista. La quiere como una atleta de gimnasio natural: delgada arriba y con más volumen abajo. Anotado en `DECISIONES.md`. **Está hecha y falta que la apruebe.** La app no cambia.
- Por qué se veía así: las medidas eran de levantadoras de potencia, se aplicaban como proporción del muñeco de Italo, que es muy musculoso, y heredaba sus surcos marcados.
- `mujer.py` ahora parte cada cara en 4, suaviza el relieve músculo por músculo y da la forma en cm: el tronco por alturas, brazos y piernas a lo largo del hueso. Contra la primera versión, los brazos tienen 36 % menos de volumen y el tronco 16 % menos; los muslos, 20 % más, y la cadera con los glúteos, 4 % más. Los huesos siguen midiendo lo mismo.
- No se encontró un estudio que mida a mujeres con ese físico: cuánto se corre cada medida de los estudios es criterio. La tabla está en `PLAN.md`.
- `ropa.py`: top y short ajustados a la forma nueva, y bordes parejos entre los músculos en rojo. El muñeco de Italo sale idéntico, comprobado dato por dato.
- `biomecanica.py`: la correa que rodea el tobillo ya no cuenta como choque. Con los triángulos más chicos de ella salía como error sin serlo.
- Medidos los 100 ejercicios de tren inferior con ella: 88 cumplen sin tocar nada y 12 hay que ajustarlos cuando se dibujen.
- Pendiente: que Franco apruebe el físico; después, la lista de ejercicios. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · La versión mujer va solo en algunos ejercicios

- Franco vio el cuerpo de mujer: le sirve como diseño principal y lo va a ir corrigiendo con indicaciones e imágenes de referencia.
- Cambia lo que decía el plan: no se dibujan los 361 ejercicios con ella, solo los que más hacen las mujeres (hip thrust, glúteo, pierna y tren inferior). Es por cómputo y peso. Anotado en `DECISIONES.md`.
- Pendiente: sus correcciones al diseño, y después la lista de ejercicios. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · Cuerpo de mujer del muñeco, por aprobar

- Franco pidió la versión mujer con el mismo proceso y el mismo cuidado que el muñeco de Italo. Están hechos el cuerpo, el esqueleto, los puños, los músculos y la ropa. **Falta que Franco e Italo aprueben la forma.** La app no cambia.
- `herramientas/muneco-3d/mujer.py` la esculpe desde el cuerpo de Italo: mismas caras, surcos, esqueleto y zonas de músculos. Cambian los anchos y el volumen, con metas sacadas de estudios (ANSUR II y levantadores de competencia). Las 6 medidas quedan a menos de 3 % de su meta y los huesos miden lo mismo que los de él. De dónde sale cada número, y qué es criterio, en `PLAN.md`.
- `ropa.py mujer` le pone short ajustado, top, zapatillas y moño, que se puede sacar. El top es angosto atrás para que se vean los dorsales, y adelante se tiñe cuando trabaja el pecho.
- Medidos los 361 ejercicios con su cuerpo: 336 cumplen sin tocar nada, 25 hay que ajustarlos y en otros 3 la mano queda corta de la barra. La lista está en `PLAN.md`. El muñeco de Italo queda idéntico, comprobado dato por dato.
- Lo que no sirvió: aplicarle la diferencia entre el hombre y la mujer de MakeHuman. Parecía un hombre con caderas anchas.
- Ojo: los estudios se leyeron en resúmenes, porque sus páginas están bloqueadas desde la sesión.
- Pendiente: aprobar la forma, ajustar esas posturas, dibujar las 361 y decidir cómo se elige en la app. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · Versión con el muñeco 2D, guardada por si se quiere volver

- Franco pidió guardar la app con el muñeco 2D antes de publicar el 3D. Es el commit `d80f969` de `main`; cómo volver está en `DECISIONES.md` › Mapa de calor muscular.
- Probado en una copia: juntar este PR y después deshacerlo deja la app idéntica a ese commit.
- No se pudo dejar una etiqueta de Git con nombre: esta sesión solo puede subir a su rama. Commit: el de este PR (#234).

## 2026-12-26 · Claude (sesión "Sección progreso") · Un solo muñeco 3D en Inicio, que se gira con el dedo

- Cambia lo de la entrada de abajo, que no se llegó a publicar. Franco pidió el 3D solo en Inicio, en «Músculos de la semana»; uno solo y girable. El resto de la app sigue con el muñeco dibujado, igual que antes.
- `app/muneco-3d.js` lo dibuja con WebGL, sin bibliotecas. Al deslizar hacia el lado gira y sigue un poco solo; hacia arriba o abajo se mueve la página; un toque abre el detalle de siempre. Usa los colores que elige cada persona.
- Aviso de que gira: un aro en el piso con flechas del color del tema, «Desliza para girar» y un vaivén suave al quedar a la vista. Tras el primer giro el texto y el vaivén no vuelven, y el aro queda tenue.
- **La forma del cuerpo ahora está en el repo**, en `app/muneco-3d-datos.js`: hasta ahora el modelo no se subía. Franco dijo hoy que Italo se lo aclaró y que se puede publicar. Va la malla con qué músculo es cada parte; el archivo original y el esqueleto siguen fuera. Lo de Tripo sigue en Pendientes.
- Medido con la CPU 4 veces más lenta: Inicio aparece a los 438 ms (antes, 419) y el muñeco se arma justo después. Son 97 KB comprimidos. Si un celular no puede con el 3D, queda el dibujado.
- Pruebas nuevas en `probar_app.cjs`: girar, tocar y deslizar; cada músculo en su lugar; y sin WebGL.
- Pendiente: probarlo en celulares de verdad y contarle a Italo. Commit: el de este PR (#234).

## 2026-12-26 · Claude (sesión "Sección progreso") · Muñeco de músculos con el modelo 3D (borrador)

- Franco pidió que el muñeco que muestra los músculos sea el modelo 3D de las animaciones. Está hecho y probado en la app, pero sin publicar: reemplaza el dibujo que aprobó Italo.
- `herramientas/muneco-3d/mapa.py` saca el cuerpo de Italo de frente y de espalda, sin short para que se vea cada músculo, y una segunda imagen con qué músculo es cada píxel. La división sigue los surcos del modelo. El encuadre es el del dibujo de antes, así que los recortes de cada pantalla no cambian.
- `app/muneco.js` pinta con la luz del modelo. Siguen igual la escala de colores, los colores que elige cada persona y la ficha gris con secundarios a líneas.
- Tres diferencias al pintar, todas de espalda: el hombro lateral se separa del posterior, el costado del muslo cuenta como cuádriceps (antes, isquios y glúteos) y se ven aductores y oblicuos.
- Medido con la CPU 4 veces más lenta: pintar baja de 46 a 39 ms. Las dos imágenes pesan 114 KB; la de antes, 332.
- El modelo sigue fuera del repo. Para que se pueda girar con el dedo habría que publicarlo, y no se hizo.
- Pendiente: el sí de Franco y de Italo, y mirarlo en sus celulares. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · Gris brillante para la semana en curso

- Franco vio dos opciones para Cumplimiento y eligió la A: verde, ámbar y rojo en las semanas terminadas, y un gris brillante solo para la semana en curso. La B eran tres colores, sin ámbar.
- Color nuevo `--neutro`: casi blanco en los temas oscuros y gris medio en los claros, donde uno brillante no se vería. Contraste con el fondo de 3 a 1 o más en los cinco temas.
- Pendiente: contarle a Italo. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · Tres errores de Progreso

- Los pidió corregir Franco. Son los tres que quedaron anotados al hacer las rachas (PR 232, ya fusionado).
- **Curva de fuerza:** bajaba al empezar un ejercicio nuevo, porque ese ejercicio entraba en 0 % y arrastraba el promedio. Ahora cuenta 0 % desde el principio (`curvaFuerza`). El % del título no cambia; los puntos anteriores de la curva sí pueden salir más bajos que antes si hay ejercicios que empezaron después.
- **Cumplimiento:** la semana en curso va en gris mientras completarla todavía pueda subir el color, y en verde apenas llega a 80 % (`nivelSemanas`). Vale para Inicio, Cumplimiento y Constancia. Las rachas no cambian.
- **Ayuda de Fuerza:** decía que las dominadas no cuentan. Cuentan, igual que los fondos y el muscle-up, si se anotó el peso corporal.
- Dos pruebas nuevas en `probar_app.cjs`.
- Pendiente: contarle a Italo lo del gris. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Sección progreso") · Rachas y calendario de actividad

- Lo pidió Franco: rachas con fueguitos según las metas de cada uno, y un calendario de cuadritos como el de GitHub por semana, mes y año. Quedan primeras en Progreso, plegadas como los demás bloques. Archivo nuevo `app/rachas.js`; las reglas están en `DECISIONES.md` › Pestaña Progreso.
- Usan toda la historia guardada, no solo 12 semanas. La única información nueva que se guarda es la meta de días, en los ajustes de la cuenta: no hay cambios en la base.
- «Series por semana» (Metas) ahora también se abre desde Progreso, y ‹ vuelve ahí.
- Pruebas nuevas: rachas y actividad en `probar_app.cjs`, y sus pantallas en `revisar_cortes.cjs`.
- Al revisar Progreso aparecieron tres errores que no se tocaron, a la espera de Franco: están en Pendientes abiertos.
- Pendiente: probarlo en iPhone y Android, y confirmar las reglas. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · 12 ejercicios nuevos más

- Los pidió Franco: curl de espaldas a la polea, hip thrust a una pierna, zancada con el pie de adelante elevado, rotación interna en polea, hip thrust con banda, remo con mochila, flexión esfinge, flexión explosiva, fondos en barra recta, limpiaparabrisas, buenos días con banda y face pull con banda. El catálogo queda en 361.
- Cada uno con textos propios, animación y postura medida (`BIOMECÁNICA OK`). Las fuentes se leyeron por sus resúmenes. Lo que no tiene estudio quedó dicho en `rangos.py` y en `PLAN.md` › Falta ciencia; limpiaparabrisas no tiene ninguno.
- La rotación interna trabaja el subescapular, que no tiene grupo en la app: cuenta como hombro anterior.
- El remo con mochila va a una mano, apoyado en una silla: a dos manos la mochila chocaba con los muslos.
- Pendiente: que Italo los vea. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · 8 ejercicios nuevos

- Los pidió Franco: plancha Copenhague, nórdico inverso, flexión de cadera con banda, abducción de cadera de lado en el suelo, abducción de pie con banda, sentadilla con cinturón, flexión plus y flexiones en anillas o TRX. El catálogo queda en 349.
- Cada uno con textos propios, animación y postura medida (`BIOMECÁNICA OK`). Las fuentes se leyeron por sus resúmenes: el sitio de los artículos completos está bloqueado en este entorno. Lo que no tiene los grados en un estudio quedó anotado como criterio en `rangos.py`.
- La flexión de cadera con banda cuenta como cuádriceps porque la app no tiene un grupo para los flexores de cadera. En la flexión plus el serrato va marcado solo en la animación.
- Pendiente: que Italo los vea; los otros 12 propuestos. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · Segundos en los ejercicios por tiempo

- Plancha, plancha lateral, pinza de discos, paseo del granjero y escaladores se anotan en segundos y sin RIR, con un cronómetro en la misma fila. Lo aprobó Franco; cambia, solo para esos cinco, la regla de anotar RIR en cada serie (`DECISIONES.md`).
- El código nuevo está en `app/segundos.js`. No cambia la base: los segundos van en `reps` con `rir` vacío, y lo anotado antes (con RIR) se sigue leyendo como repeticiones.
- El conector de IA también distingue segundos de repeticiones y puede poner la meta en segundos.
- El muñeco de espalda de la entrada de abajo quedó aprobado por Franco y publicado (PR 228).
- Pendiente: probar el cronómetro y su aviso en un celular real. Si la pantalla se apaga sola, el tiempo se mide bien, pero el aviso puede no sonar. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · Antebrazos y manos del muñeco de espalda

- Franco notó que las manos del muñeco de espalda eran las mismas de frente (se veía el pulgar) y que antebrazo, muñeca y mano no calzaban en dirección. Se redibujaron los dos brazos desde el codo, mirando el modelo 3D de Italo por atrás: los músculos bajan del codo hacia el lado del meñique y el pulgar queda escondido.
- En `app/muneco.js` cambiaron los puntos del antebrazo de espalda. Ahora se pinta entero: antes la parte de arriba y de afuera quedaba siempre color madera. Los otros 15 grupos pintan las mismas zonas.
- Pendiente: que Franco e Italo lo miren. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · El muñeco de espalda ya no mira de frente

- Franco notó que el muñeco de «Tirón» parecía estar de frente con músculos de espalda: la figura de espalda usaba la cabeza de frente. Se redibujaron solo la cabeza y el cuello en `app/mapa-muscular-madera-dorada.webp`, que es la imagen de todos los muñecos de músculos de la app.
- Se comparó cada grupo muscular con la imagen anterior: se pintan las mismas zonas. También se actualizaron las referencias de `disenos/mapa-muscular/`.
- La versión publicada como artefacto de Claude sigue con la imagen anterior hasta que se vuelva a armar.
- Pendiente: que Italo lo mire, porque el muñeco original lo aprobó Italo. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · Ficha con cuerpo gris, aprobada

- A Franco e Italo les gusta (lo dijo Franco). La leyenda dice «Principal» y «Secundario».
- El cuerpo gris queda **solo en la ficha de cada ejercicio**. En el resto de la app el muñeco sigue color madera. `probar_app.cjs` lo revisa.
- Pendiente: mirarla en un celular de verdad. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · Líneas finas en los secundarios de la ficha

- Franco pidió algo muy minimalista dentro del color de los secundarios, para separarlos más del principal. Entre difuminado, líneas finas y puntos, eligió las **líneas finas**: el dorado las lleva muy suaves y el rojo sigue parejo.
- Pendiente: que Italo lo mire. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · Secundarios más suaves en la ficha

- Franco eligió el cuerpo gris de la entrada de abajo, pero pidió bajar el amarillo para que a simple vista el rojo sea el protagonista.
- Los secundarios pasan a un dorado apagado (`FICHA` en `app/muneco.js` y `--fig-sec` en `app/index.html`). Se probaron cuatro tonos en tema oscuro y claro.
- Pendiente: que Italo lo mire. Commit: el de este PR.

## 2026-12-26 · Claude (sesión "Imágenes propias de ejercicios") · Ficha con cuerpo gris, principal rojo y secundarios amarillos

- Reemplaza las rayas de la entrada de abajo, que no llegaron a publicarse: a Franco le pareció que el color se perdía.
- En la ficha, el muñeco va gris. El principal lleva el rojo de siempre (o el color que cada persona elige en Cuenta) y los secundarios, amarillo. La leyenda se mantiene.
- En `app/muneco.js`, `html(niveles, vista, true)` usa esos colores. El resto de los muñecos de la app no cambia.
- Pendiente: que Franco e Italo lo miren. Commit: el de este PR.

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Principal lleno, secundarios rayados

- Franco prefirió no cambiar los colores de las animaciones, pero pidió que se note la diferencia entre el músculo principal y los secundarios.
- En la ficha de cada ejercicio, el muñeco pinta lleno el principal y **rayados** los secundarios, con el mismo rojo. Arriba va la leyenda: «Principal: …» y «También trabaja: …». Sigue los colores que cada persona elige en Cuenta.
- En `app/muneco.js`, un nivel con `raya: true` va rayado (en la clave queda como número negativo). El resto de los muñecos de la app no cambia.
- Pendiente: que Franco lo mire. Commit: el de este PR.

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Músculos secundarios parejos

- Franco aprobó aplicar los músculos secundarios que tienen estudio: 62 ejercicios suman lo mismo que los demás de su movimiento (regla en `DECISIONES.md`, fuentes en `docs/auditoria.md`). Corrige lo de la entrada de abajo, que decía que los músculos no se tocaban.
- Cambia las series por músculo de la semana y de las semanas pasadas: suben sobre todo antebrazo, trapecio, aductores y hombro posterior.
- Sus 62 animaciones se dibujaron de nuevo, porque pintan los músculos. La postura no cambia.
- Curl femoral sentado, tumbado, de pie y con banda pintan isquios y pantorrilla. Los dos últimos pintaban también el glúteo, que ahí casi no trabaja.
- Franco dio el visto bueno para fusionar el 2026-12-25, al preguntarle también si Italo estaba de acuerdo. Commit: los de este PR (#225).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Los 341 ejercicios, uno por uno

- Franco pidió no fusionar todavía y mejorar antes cada detalle de los ejercicios que ya hay, sin sumar nuevos.
- Textos de 327 ejercicios al día (233 escritos de nuevo): cómo ponerse, cómo tomarlo, hasta dónde llegar y cómo volver, comparados con su animación. Salieron consejos sin respaldo (pies juntos en la prensa para el cuádriceps, inclinarse en gemelos tipo burro, el supino para el dorsal bajo) y todos los press inclinados dicen unos 30°.
- Cambian 5 nombres: «Jalón arrodillado en polea» (decía remo), «Vuelos posteriores con la frente apoyada», «Vuelos posteriores con el pecho apoyado», «Elevación lateral de lado en banco inclinado» y «Elevación lateral en polea a un brazo». Los `id` no cambian, así que el historial sigue igual, y el nombre anterior sigue sirviendo en el buscador.
- Tipo y cansancio iguales en ejercicios iguales: `press_hombro_palanca`, `rueda_barra` y `lenador_bajo_alto`.
- `validar_datos.py` revisa ahora también los textos (4 pasos, largo, punto, sin masculino, sin nombres repetidos).
- **No se tocaron los músculos** principales ni secundarios. La propuesta completa, con los estudios, está en `docs/auditoria.md`: cambia las series de la semana y tienen que aprobarla Franco e Italo.
- Pendiente: esa decisión. Commit: los de este PR (#225).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Auditoría general

- Franco pidió mejorar primero lo que ya hay, auditar todo y anotar cada cosa que falte, antes de sumar más ejercicios. La lista completa, con quién decide cada punto, está en `docs/auditoria.md`.
- **App:** volvió el botón ⋯ de cada opción; una serie sin peso dice «9 reps» en vez de «0×9» (`serieTxt`); ✕ y Cambiar son más fáciles de tocar; el catálogo pasó de 319 a 199 KB; salieron cálculos y estilos que ya no mostraban nada, entre ellos dos avisos de orden que no se veían desde antes del PR 171.
- **Ejercicios:** 10 animaciones dibujadas de nuevo, porque a mitad del movimiento el peso o el pie se metía en el cuerpo o en el equipo, o la mano no llegaba. Antes se medía solo al inicio, al medio y al final. Se corrigieron textos y nombres; los `id` no cambian.
- **Un dibujo corregido ahora llega al celular:** `dibujo` en `data/ejercicios.json` le pone `?v=N` a la dirección (`movDe`) y `sw.js` bota la copia anterior.
- **Conector de IA:** lee banda, lastre y peso corporal. Se probó aparte, no con una cuenta real.
- `verificar.sh` también revisa los scripts de Python: pasó uno con un error de escritura.
- No se tocó lo que cambia los números de la gente (músculos secundarios, ejercicios repetidos) ni se borraron archivos o ramas.
- Pendiente: las decisiones de `docs/auditoria.md`, y mirar esto en un iPhone y un Android de verdad. Commit: los de este PR (#225).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · 40 ejercicios nuevos de casa, banda y calistenia

- La lista la aprobó Franco entera: 14 para la casa, 12 con banda elástica y 14 de calistenia. El catálogo queda en 341. Cada uno trae textos propios, músculos, postura medida (todos en `BIOMECÁNICA OK`) y su animación en `app/mov/`. Hay un filtro nuevo, «Banda».
- Los que usan el peso del cuerpo (dominada con banda, negativa, ancha y arquera, fondos en anillas y muscle-up) también dejan elegir banda, corporal o lastre en cada serie.
- La dominada negativa solo muestra la bajada, lenta. El muscle-up lleva más cuadros, porque pasa por tres partes.
- **Se corrigió una falla en dos ya publicados:** en la sentadilla pistola en Smith y la sentadilla a una pierna al cajón, la pierna estirada tenía la punta del pie hacia abajo. Se dibujaron de nuevo. También la aducción con banda y la caminata con banda, para que la banda sea del mismo color en todos.
- Se revisaron las citas nuevas de `rangos.py`: una tenía mal los autores (es Dill et al. 2014) y dos decían más de lo que encontró el estudio.
- 10 de los nuevos no tienen ningún estudio propio y otros 7 solo en parte; están en «Falta ciencia» de `PLAN.md`.
- Pendiente: que Italo vea la lista, y mirarlos en un iPhone y un Android de verdad. Commit: los de este PR (#224).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · La app muestra los ejercicios en movimiento, con el modelo de Italo

- Las fotos de free-exercise-db se cambian por las 301 animaciones (`app/mov/`, 27 MB): en movimiento en la opción en curso, la ficha y el detalle, y quietas en las listas (`exMov` e `IMG` en `app/index.html`). Italo está de acuerdo, según contó Franco.
- Franco decidió publicarlas sin marca de agua y sin esperar a que Tripo aclare los derechos del modelo.
- En 13 ejercicios casi no se veía el músculo que trabaja: se marcan los aductores y el glúteo medio sobre el short, o cambió la cámara. En las subidas al cajón, el pie de atrás ya no queda corrido.
- Si falta la imagen de un ejercicio, el recuadro conserva su tamaño y la opción igual se arrastra (con prueba nueva).
- El repo sigue público: privado no evita que copien las animaciones y GitHub Pages gratis dejaría de publicar.
- Pendiente: verlas en un iPhone y un Android de verdad (ver Pendientes abiertos). Commit: los de este PR (#223).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Los 301 ejercicios del catálogo, con el modelo de Italo

- Franco pidió armar todos los ejercicios igual que los 61 básicos. Se sumaron los otros 240: empuje, tirón, hombros, brazos, espalda baja, piernas y abdomen. Todos terminan en `BIOMECÁNICA OK` y se miraron dibujados al inicio y al final.
- 41 no tienen un estudio que mida su ejecución. Se apoyan en la técnica usual, sin pasar los límites de cada articulación, y están en la lista de `PLAN.md`.
- Un texto del catálogo está mal y no se cambió: `aperturas_polea_un_brazo` dice «toma la manilla con la mano más lejana» y es con la más cercana a la polea.
- **La app no cambia**: siguen las fotos de free-exercise-db, que son una decisión de Italo.
- Pendiente: dibujar los 240 en movimiento, elegir un formato liviano, los ejercicios nuevos de casa y calistenia (la lista la aprueban Franco e Italo), aclarar los derechos del modelo y, en otra conversación, la versión mujer. Commit: los de este PR (#222).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Los 61 ejercicios básicos, con el modelo de Italo

- Franco decidió (2026-12-25) que **todos** los ejercicios de la app se muestren con el muñeco propio: los del catálogo y los que se agreguen, de gimnasio, calistenia y casa. Puede tomar días. Primero todos con el cuerpo de Italo; la versión mujer va después, en otra conversación, con ese mismo diseño. El plan está en `herramientas/muneco-3d/PLAN.md`.
- También puso la regla de que todo se base en la ciencia y nada sea inventado. Por eso cada ejercicio se mide en el esqueleto (`biomecanica.py`): que ninguna articulación pase su límite normal, que el cuerpo no atraviese el equipo y que los ángulos queden en los rangos de `rangos.py`, cada uno con su estudio o anotado como criterio.
- Listos los 61 básicos: empuje 18, tirón 18, pierna 18 y abdomen 7. Los 61 terminan en `BIOMECÁNICA OK`. Trece todavía no tienen un estudio propio de su ejecución: están en el plan.
- Midiendo se corrigieron posturas que a simple vista parecían bien: espalda y tobillo en la prensa, el pie de atrás en la búlgara, el recorrido del remo en T, los codos en hack y gemelos, y las muñecas en las flexiones, entre otras. El short ahora sigue la piel y ya no se abre en la sentadilla profunda.
- **La app no cambia**: siguen las fotos de free-exercise-db, que son una decisión de Italo (`DECISIONES.md`, 2026-11-23).
- Pendiente: los otros 240 del catálogo, un formato liviano para la app, y las dos respuestas de Italo (ver «Pendientes abiertos»). Commit: los de este PR (#222).

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Los ejercicios, con el modelo de Italo

- Franco pidió usar el cuerpo que ya modeló Italo (y sus láminas de poses) en vez del muñeco facetado de la muestra. El modelo estaba en el Drive del equipo, carpeta Base: es solo el cuerpo, sin esqueleto, ropa ni músculos separados.
- Se le puso esqueleto, dedos que se cierran en puño, 17 zonas de músculos, y el short y las zapatillas negras de las láminas. Los mismos cinco ejercicios se rehicieron con él, y ahora se mueven de corrido (cualquier punto entre inicio y final), no solo en dos cuadros. Revisado: en 13 puntos de cada recorrido, manos y pies llegan a su lugar.
- El modelo y lo que sale de él **no se suben al repo** (es público) hasta que Italo confirme la licencia. El muñeco facetado queda de reserva. Cómo se usa: `herramientas/muneco-3d/LEEME.md`.
- **La app no cambia**: siguen las fotos de free-exercise-db.
- Pendiente: Italo confirma la licencia de su modelo y si aprueba el estilo; después, los 61 ejercicios básicos. Commit: el de este PR.

## 2026-12-25 · Claude (sesión "Imágenes propias de ejercicios") · Muestra del muñeco haciendo ejercicios

- Franco pidió cambiar las fotos genéricas de los ejercicios por imágenes propias, profesionales y elegantes ("se ve muy de aplicación barata").
- Muestra: un muñeco de madera facetado, como el del logo, hace cinco ejercicios (press de banca, sentadilla, jalón al pecho, elevaciones laterales y peso muerto rumano) en dos cuadros sin fondo, con los músculos del catálogo en rojo. Se probó dentro de la app con datos de ejemplo, en tema oscuro y claro. Se hace con Blender como librería, gratis; el cuerpo base es de MakeHuman (CC0). Cómo usarlo: `herramientas/muneco-3d/LEEME.md`.
- **La app no cambia**: siguen las fotos de free-exercise-db (`DECISIONES.md`, Datos e imágenes, 2026-11-23).
- Pendiente: que Franco e Italo aprueben el estilo. Italo decidió usar esas fotos y tiene su propio muñeco en Blender: si su modelo está avanzado, conviene posar el suyo. Si se aprueba, pulir el muñeco y seguir con los 61 ejercicios básicos antes que con el resto. Commit: el de este PR.

## 2026-12-25 · Claude (sesión "Rediseño para el celular") · Luz de estudio de entrada y madera más sutil

- Franco pidió un fondo más sutil y elegante, donde se luzca el vidrio, y mandó dos fotos de listones de nogal. Se usaron solo de referencia (tonos y proporciones); el dibujo es propio. De tres versiones eligió la de luz desde arriba.
- Después decidió que la madera quede como opción y que la app abra con luz de estudio (el color difuminado, sin madera). Es provisorio: el fondo definitivo lo deciden en una reunión. Lo vio en el PR y en la versión de prueba, y pidió publicarlo.
- Listones nuevos en los cinco colores (`app/fondos/tablillas-…`; los `listones-…` se borraron). Con ellos, la franja de la hora y los encabezados sólidos toman el tono de la madera.
- Vidrio más limpio: tarjetas algo más transparentes, canto de arriba más brillante y menos desenfoque (6 px en tarjetas, 16 px en barras y ventanas).
- Commit: el de este PR.

## 2026-12-25 · Claude (sesión "Rediseño para el celular") · Vidrio con listones para todos

- La app abre con Vidrio y listones (antes, Liso). Se le preguntó a Franco si lo quería para todos y si Italo estaba de acuerdo; respondió "Si para todos". Quien ya eligió Liso lo conserva.
- Donde no hay desenfoque (Entrar, la sesión, el informe, Editar rutina) el relleno va más firme y el dibujo más suave: las tablas se asomaban detrás del texto.
- La semana en Vidrio: hoy se distingue también cuando está libre, y su nombre recupera el color.
- La imagen de los listones en Carbón va en `BASE` de `app/sw.js`, porque es lo primero que ve la gente nueva.
- Pendiente: probarlo en celulares de verdad (ver Pendientes abiertos). Si se pega en alguno, ahí mismo se puede volver a Liso.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Acabado Vidrio

- Franco mandó dos fotos de un panel con vidrio y pidió probar la app así, más transparente. Primero se armó con un paisaje de fondo; le gustó el vidrio, pero pidió mantener los fondos que la app ya tiene y dejar las imágenes para después.
- Quedó como un ajuste aparte del color: `data-acabado` en `<html>`, `gym-acabado` en el celular y `diseno.acabado` en los ajustes de la persona. Liso sigue por defecto.
- Todo el aspecto va en un bloque al final de los estilos de `app/index.html`. El contraste se midió sobre los píxeles de 16 vistas en los cinco fondos.
- `revisar_cortes.cjs` acepta el acabado junto al tema: `light+vidrio`.
- **Fondos** (2026-12-25): a Franco los arcos de veta le parecieron infantiles. De cuatro opciones eligió los listones como principal, dejó ondas talladas y luz de estudio para elegir, y descartó la tarima. `data-fondo` en `<html>`, `gym-fondo` en el celular y `diseno.fondo` en los ajustes. Las imágenes las dibuja `scripts/dibujar_fondos.py` (10 archivos, unos 350 KB en total; el celular baja solo las que muestra).
- Pendiente: probarlo en celulares de verdad; el desenfoque al deslizar no se puede medir desde acá. Fotos en `docs/img/vidrio.jpg`.
- Franco vio Inicio en los cinco colores con los tres fondos y pidió publicarlo (2026-12-25).
- Commit: PR #219.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Tarjeta «Hoy» más baja

- Franco pidió que los botones de «Hoy» vayan a la derecha del muñeco y no abajo, para que no ocupe tanto. La tarjeta baja de 196 a 120 px con un nombre corto y a 144 px con uno de tres líneas.
- Para que quepan: «Seguir entrenamiento» pasa a «Seguir» y «Elegir entrenamiento» a «Elegir».
- La prueba de «Hoy» comprueba que los botones queden a la derecha del muñeco en 320 y 393 px. Antes y después en `docs/img/hoy-fila.jpg`.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Agregar un entrenamiento desde un día vacío

- Franco pidió que, al tocar un día vacío de la pizarra, se le pueda agregar un entrenamiento. Se abre una ventana con las rutinas; tocar una la deja en ese día. «+ Crear rutina» desde ahí también queda en ese día.
- Al cerrar la ventana queda «Libre» y el botón «+ Agregar entrenamiento» bajo la pizarra. Un día ya entrenado sin rutina no abre la ventana: solo muestra el botón.
- Prueba nueva en `probar_app.cjs` y pantalla `agregaDia` en `revisar_cortes.cjs`.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Pizarra de los días de la semana

- Franco pidió mejorar solo lo gráfico de las fichas de lunes a domingo, sin convertirlas en calendario. De dos opciones eligió la 2 (sin argollas). Cómo queda: `DECISIONES.md`, Pizarra de días.
- Tocar un día y arrastrar siguen igual. Con dos rutinas se arrastra cada nombre; con tres o más, las que no se ven se arrastran desde la lista de abajo.
- Los estilos viejos de las fichas se reemplazaron, no se taparon: están juntos en «Pizarra de la semana».
- Prueba nueva en `probar_app.cjs`. Antes y después en `docs/img/diseno-pizarra.jpg`.
- Italo aceptó el cambio (dicho por Franco el 2026-12-24).
- Pendiente: probar en un iPhone y un Android de verdad, sobre todo arrastrar.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Acabado liso en toda la app, «Hoy» en Inicio y Entrar nueva

- Franco pidió que la app se vea profesional, como Hevy, Push, Calisteniapp y Arza, y aprobó la propuesta del PR 215. Lo decidido está en `DECISIONES.md` (Acabado liso).
- Todo va en un bloque al final de los estilos de `app/index.html` («Acabado liso»): cambia variables y pocas reglas, así que quitarlo devuelve el vidrio.
- Inicio crece por la tarjeta «Hoy»: de 1,3 a 1,5 pantallas.
- Prueba nueva en `probar_app.cjs` para «Hoy». Antes y después en `docs/img/diseno-liso.jpg`.
- Italo aceptó los botones llenos y «Hoy» en vez de su botón Entrenar (dicho por Franco el 2026-12-24).
- Pendiente: probar en un iPhone y un Android de verdad.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Muñeco de Inicio más chico

- Franco avisó que Italo aceptó achicarlo. Baja de unos 300 a 200 px de alto, y la escala 0–100 % va al lado del título.
- Inicio queda en 1,3 pantallas (era 1,6 antes del rediseño), la meta del plan. «Volumen de la semana» se asoma en la primera pantalla.
- En 320 px, la última barra de Cumplimiento ya no se sale de su espacio (venía de antes).
- Pendiente del rediseño: solo probarlo en un iPhone y un Android de verdad.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 7: repaso y cierre

- La app de antes del rediseño contra la de ahora, en los cinco temas y 4 anchos: sin cortes, sin perder contraste y sin quedar más lenta. Números en `docs/plan-diseno-movil.md`.
- En 320 px se corrigen «Entrenamiento» y «Tren inferior», que se pasaban 1 o 2 px. La zona para abrir y cerrar un ejercicio vuelve a 44 px.
- Pendiente: probar en un iPhone y un Android de verdad, y que Italo diga si acepta el muñeco de Inicio más chico.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 6: Cuenta, páginas y ventanas

- Las páginas con ‹ llevan encabezado de 48 px (era 60). Cuenta y Series por semana quedan unos 100 px más cortas.
- «Ordena tus opciones»: A, B y C ya no quedan más angostas que el resto.
- `verificar.sh` revisa los tamaños de letra también en `app/*.js`; `app/instalar.js` tenía cinco sueltos.
- Progreso, la entrada y las otras ventanas se revisaron y no cambian.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 5: Entrenamiento y Editar rutina

- Calendario y rutinas más bajos, «6 ejercicios · ~54 min» en una línea, fotos 16/9 en Editar rutina.
- En 320 px se corrigen tres cortes que ya venían: «Cambiar», «Isquios y glúteos» y «16 series ›».
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 4: Inicio

- «Faltan N series y quedan N días» sube sobre el muñeco. Fuerza, Cumplimiento y Volumen quedan más bajos: de 1,6 a 1,45 pantallas.
- El muñeco no se achicó. Lo pidió Italo (2026-12-01) y falta su acuerdo.
- En 320 px, el logo ya no toca el botón Entrenar y las barras de volumen se ven más largas.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 3: Entrenar

- La tabla de series queda al estilo de Hevy y Strong: `kg`, `Reps` y `RIR` una vez arriba, «Última vez» en una línea, filas de 44 px. El nombre del ejercicio va bajo el título.
- Un ejercicio de 3 series baja de 434 a unos 345 px; la sesión de ejemplo, de 3,9 a 3,1 pantallas (la meta era 3).
- La casilla se ve más baja, pero se abre tocando toda la fila. Hay prueba nueva, y la de zonas de toque ahora acepta la etiqueta de la casilla.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 2: medidas

- Franco pidió hacer todas las etapas y fusionar cada una a `main` apenas pase las pruebas, sin esperar su visto bueno.
- De 26 tamaños de letra a 7, y espacios de 4, 8, 12, 16 y 24, todo como variables en `:root`. Encabezados de 57 a 48 px. `verificar.sh` avisa si se cuela un tamaño suelto.
- `scripts/pruebas/revisar_cortes.cjs` (nuevo) compara unas 60 pantallas con `main` en 4 anchos: cortes, campos bajo 16 px y zonas de toque que se achican. Sin cortes nuevos; `probar_app.cjs` completo.
- Pendiente: las etapas 3 a 7. El muñeco de Inicio no se achica sin el acuerdo de Italo.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 1 aprobada

- Franco dio el visto bueno para fusionar la etapa 1 (PR 207).
- Pendiente: confirmar en un iPhone que tocar una casilla ya no acerca la pantalla, y mirarla en Android; si Franco quiere, borrar los `woodgym-*.woff`. Sigue la etapa 2, tamaños y espacios.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 1: cortes en 320 px que solo salían en GitHub

- La prueba de la letra falló dos veces en GitHub y no aquí: primero por «MIÉRCOLES» y después por las reps de dos cifras, porque al darle ancho al peso se lo quité a ellas.
- Causa: esa máquina redondea la letra a píxeles enteros y ocupa un poco más. Ahora `probar_app.cjs` la dibuja así en todas partes; con eso se repiten aquí las dos fallas.
- En 320 px, peso, reps y RIR quedan con 5 px o más de margen.
- Pendiente: lo mismo de la entrada de abajo.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Rediseño para el celular") · Etapa 1: letra y zoom

- Franco contestó las preguntas del plan: usa iPhone y Android, la guía es Hevy o Strong, y a Italo todavía no le pregunta por el muñeco de Inicio.
- Google Sans reemplaza a Barlow Condensed, Inter y Open Sans. Va dentro de la app: abre sin pedirle nada a Google y sin señal. También en `privacidad.html` y `autorizar.html`.
- Las casillas pasan de 15 a 16 px, y las del drop set de 14 a 16: con menos, el iPhone acerca la pantalla solo. Títulos y números van más chicos y con menos grosor.
- En 320 px no cabían «102,5» ni las reps: ahí cada fila deja de repetir «kg», que ya está arriba. «Entrenamiento» también se salía de su pastilla.
- La política de privacidad ya no dice que Google entrega las letras, porque dejó de ser cierto. No se cambió la versión que la gente aceptó.
- Comprobado: unas 60 pantallas y ventanas comparadas con la versión anterior en 320, 360, 390 y 430 px, sin cortes nuevos; los cinco temas en 390; y una prueba nueva que falla con la versión anterior.
- Pendiente: probar en un iPhone de verdad que la pantalla ya no se acerca (aquí solo hay Chrome) y el visto bueno de Franco. Los `woodgym-*.woff` ya no se usan; quedan en `app/fuentes/` hasta que Franco diga si se borran.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Plan del rediseño para el celular

- Franco siente que la app tiene «mucho zoom» y que la letra se ve de novato; quiere Google Sans. Pidió dejar el plan escrito para hacerlo en otra conversación: `docs/plan-diseno-movil.md`.
- Medido: las casillas de la sesión tienen letra de 15 px y el iPhone acerca la pantalla al tocar un campo de menos de 16; hay 3 letras y 26 tamaños distintos; un ejercicio de 3 series mide 434 px.
- Google Sans es libre (SIL OFL) y un archivo de 36 KB reemplaza los 92 KB de hoy.
- Nuevo `scripts/pruebas/medir_pantallas.cjs`: fotos y medidas de 8 pantallas, con o sin un CSS de prueba encima.
- No cambia nada de la app. Pendiente: la etapa 1.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Lo de Supabase queda para cuando Franco tenga PC

- Franco todavía no tiene acceso a Supabase. Pidió dejar en la lista el cambio de administrador. Quedó en «Pendientes abiertos», en orden, junto con el registro de errores y el respaldo.
- No cambia nada de la app.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Entrar con Google deja elegir la cuenta

- Franco entró con otra cuenta de Google y no podía cambiarla: al cerrar sesión y tocar «Entrar con Google», Google entraba solo con la última.
- `urlGoogle` (`app/datos/remoto.js`) ahora manda `prompt=select_account`: Google muestra siempre la lista de cuentas y «Usar otra cuenta».
- Una prueba nueva, que falla con la versión anterior.
- Pendiente: probarlo con Google de verdad en el celular (aquí se comprueba solo lo que la app le pide) y pasar el administrador a la cuenta principal de Franco.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Se cierran los PR viejos

- Franco autorizó cerrar los PR 37, 131, 161, 162 y 163. Quedaron cerrados, sin borrar sus ramas.
- Del 131 no está en la app corregir a mano el tiempo entre series. Si Italo lo quiere, se rehace sobre el registro de descansos de hoy.
- Las 5 ramas `claude/project-thread-*` que ya están enteras en `main` siguen ahí: el acceso de la sesión no permite borrarlas. Van a mano desde GitHub.
- Pendiente: lo de «Pendientes abiertos», que depende de Franco e Italo.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · La sesión que sigue a una subida de peso valida el salto

- Era el último faltante de la v1. La regla de Italo del 2026-11-24 ya estaba en `plan()`, pero la app nunca le avisaba que la vez pasada se había subido el peso, así que no se aplicaba.
- Ahora, si la vez pasada se subió el peso: alguna serie bajo el mínimo del rango sugiere bajar un poco; 3 o más en reserva en la última sugiere subir más. Una línea en el slot dice por qué, y se apaga con «Mensajes de guía».
- `esSalto` (`app/guardar.js`) compara con la vez anterior a esa. Solo cuenta un salto normal (hasta dos saltos del equipo o 15 %): uno más grande suele ser otra rutina con otro rango.
- Es solo una sugerencia: el peso se sigue escribiendo a mano. En las dominadas y otros de peso corporal no se aplica.
- Una prueba nueva con cinco casos.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Lo agregado a hoy va solo por hoy

- «+ Agregar ejercicio a hoy» y «Agregar a … (en curso)» dejaban el ejercicio para siempre en la rutina. Era un faltante anotado desde la v1. Ahora sale al terminar, igual que lo de Series pendientes. En un entrenamiento sin rutina se conserva, para poder guardarlo como rutina.
- Lo que ya se había agregado antes queda en la rutina: se saca desde Editar.
- La burbuja de comentarios, al marcar una zona vacía, podía anotar los estilos de la página como si fueran texto. Es el arreglo del PR 37 de Italo (2026-12-03), llevado a `app/burbuja.js`.
- «Pendientes abiertos» al día: la división de `app/index.html` está terminada, la rotación de rutinas ya no va, y quedan anotados los PR viejos y qué ramas están enteras en `main`.
- Dos pruebas nuevas, que fallan con la versión anterior.
- Pendiente: la sugerencia de peso en la sesión que sigue a una subida (PR siguiente).
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · El entrenamiento en curso aguanta cambios de la rutina

- La sesión en curso guarda todo por número de ejercicio. Si la rutina cambiaba desde otro dispositivo o con el conector de IA, al reabrir la app esos números apuntaban a otra cosa: las series aparecían bajo otro ejercicio y, si se había quitado la opción elegida, la app quedaba cargando y no abría más. Las series guardadas en la nube no se veían afectadas.
- Ahora cada serie, la opción elegida y el orden de hoy siguen con su ejercicio. Uno que se quitó de la rutina sigue solo por hoy si ya tiene series, sin volver a la rutina guardada. Si la rutina se borró, el entrenamiento sigue como uno sin rutina.
- También en el mismo celular: con el entrenamiento en curso, quitar en Editar una opción anterior a la elegida botaba la app. Arreglado.
- Red de seguridad: si la sesión en curso está dañada y no deja abrir, se aparta, la app abre y avisa. Las series ya marcadas siguen guardadas.
- Con esto ya no salen las cinco fallas de los toques al azar que quedaron anotadas en el PR 198.
- Comprobado: 21 combinaciones de cambios con el entrenamiento en curso, 134 momentos comparando lo que se guarda con la versión anterior (igual, salvo los dos datos nuevos), 2.080 toques al azar sin errores y tres pruebas nuevas que fallan con la versión anterior.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Las ventanas largas no pierden su lugar

- Ver la ficha de un ejercicio desde la lista completa hacía que la lista volviera al principio al cerrar la ficha. Ahora la ventana de abajo no se rehace y sigue en el mismo punto. En un celular lento simulado, abrir la ficha bajó de 398 a 157 ms y volver, de 340 a 124 ms.
- Al corregir un entrenamiento anterior, borrar una serie o tocar «Borrar sesión» subía la ventana al principio, y «Toca de nuevo para borrar» quedaba fuera de la vista. Ahora se queda donde estaba.
- Con otro filtro, la lista de ejercicios sigue partiendo arriba.
- Comprobado: 2.160 toques al azar comparando con rehacer todo (861 veces cambió solo la ventana, ninguna diferencia), 1.800 toques solo en lo que se ve en pantalla (ninguna ventana salta), 162 capturas de arrastres iguales y una prueba nueva que falla con la versión anterior.
- El PR 198 también dejó «Ordena tus opciones» en el punto exacto al volver: la ✕ se agregaba tarde y corría la lista entre 8 y 52 px.
- Pendiente: con un entrenamiento en curso, si la rutina se cambia desde otro dispositivo, al reabrir las series pueden aparecer bajo otro ejercicio, o la app no abrir. Es una falla anterior; va en el PR siguiente.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Las ventanas abren más rápido

- Abrir, cambiar o cerrar una ventana rehacía también toda la pantalla de atrás. Ahora, si lo de atrás queda igual, solo cambia la ventana (`cambiarVentanas`). Hasta el primer cuadro, en un celular lento simulado (procesador 6 veces más lento): nota de prioridad de 236 a unos 100 ms, ficha de un ejercicio de 255 a unos 125, elegir ejercicio de 271 a unos 150.
- «Ordena tus opciones» dibujaba los 300 ejercicios de una vez. Ahora parte con 24 y agrega más al bajar: de 349 a unos 160 ms, y tocar un ejercicio de 569 a unos 160.
- Error que apareció buscando esto: al tocar un ejercicio de más abajo, la lista saltaba al principio. Ahora se queda donde estaba, también al volver de «¿Cuál reemplaza?».
- Comprobado: 2.400 toques al azar, comparando la pantalla con la que queda al rehacer todo (944 veces cambió solo la ventana, ninguna diferencia); 162 capturas de arrastres; dos pruebas nuevas que fallan con la versión anterior.
- Pendiente: esos toques al azar mostraron cinco fallas que ya existían. Se revisan en el PR siguiente.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Borrar una serie se lleva su descanso

- Al borrar una serie deslizándola, su descanso seguía contando en el promedio del resumen y el reloj de descanso seguía corriendo. Con «Deshacer» no pasaba. Ahora las dos usan `sacarSerie(l)` (`app/marcar.js`). Borrar una serie pendiente o una del medio no corta el descanso que corre.
- Prueba nueva, que falla con la versión anterior. De 134 capturas de lo guardado cambian solo las 13 posteriores a borrar una serie, y solo en los descansos.
- Franco pidió avanzar con todos los pendientes y fusionar cada tarea al terminarla. Pendiente: nada.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 196

- Franco aprobó fusionar. Lo que arrastras queda donde lo sueltas, y un segundo dedo no deja nada colgado.
- Pendiente: probar los arrastres en iPhone y Android, junto con el entrenamiento real (ver «Pendientes abiertos»).
- Commit: el del PR 196.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Lo que arrastras queda donde lo sueltas

- Franco pidió buscar por qué la prueba «ordena tus opciones se arrastra» fallaba a ratos (5 de 40). Era la prueba: tocaba antes de que la ventana terminara de subir. Ahora `centro()` espera a que lo que va a tocar deje de moverse.
- Buscándolo apareció un error de la app: si se redibujaba sola con algo levantado, las tarjetas cambiaban bajo el dedo y lo soltado quedaba en otro lugar (opciones A/B/C en la sesión y en «Ordena tus opciones») o no se movía (rutinas de la lista). Es raro: los redibujos de fondo ya esperan al dedo hasta 10 segundos, pero no, por ejemplo, el del aviso «¿Saliste a las…?». Ahora `render()` espera a que sueltes, como ya hacía Editar rutina.
- Un segundo dedo a mitad del arrastre dejaba la tarjeta levantada, y en «Ordena tus opciones» una copia flotando. `limpiarArrastre()` lo limpia al levantar los dedos.
- Dos pruebas nuevas; las dos fallan con la versión anterior.
- Pendiente: probar los arrastres en iPhone y Android con este PR.
- Commit: el de este PR.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 195

- Franco aprobó y pidió fusionar. Los botones quedan en el archivo de su pantalla; incluye el PR 194 de Italo.
- Pendiente: el entrenamiento real (ver «Pendientes abiertos»).
- Commit: el del PR 195.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Cada botón en el archivo de su pantalla

- `act()` tenía 187 botones en 488 líneas. Ahora cada pantalla lleva los suyos en una tabla `…_ACC` al final de su archivo; `act()` solo llama al botón, guarda y dibuja. Cómo agregar uno: fila nueva en «Trampas conocidas» de `AGENTS.md`.
- Se movió con un guion y se comparó el código de cada botón, antes y ahora: 173 idénticos. `sugOk` y `sugNo` compartían código y quedaron como dos funciones.
- Salen 12 botones que ninguna pantalla mostraba: `cumpMode`, `cumpVer`, `irProgreso`, `fzaVer`, `goSesion`, `baseAbrir`, `tags`, `whyToggle`, `min`, `reset`, `edMove`, `delSet`.
- Tocando 1.600 botones al azar, los mismos en `main` y en la rama: pantalla y estado iguales. Prueba nueva: cada botón tiene su función y ningún nombre se repite.
- Pendiente: que Franco o Italo lo prueben y fusionar.

## 2026-12-24 · Claude (hilo "Quitar color a días sin rutina") · Los días libres quedan sin color

- Pedido de Italo: el miércoles, sin rutina y sin entrenar, se veía amarillo como si lo hubiera cumplido. No era el cumplimiento (`semCump` no lo pinta): era la marca ámbar de «hoy» y del día elegido, casi igual al naranjo de «a medias».
- En un día libre sin entrenar esa marca ahora es gris. Los días con rutina y los entrenados no cambian. Solo CSS en `app/index.html`, con prueba nueva en `probar_app.cjs`.
- Pendiente: que Italo lo confirme en su celular.
- Commit: el del PR de esta entrada.

## 2026-12-24 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 184 y de la etapa 4

- Franco pidió fusionar. Antes se juntaron los PR 192 y 193 de Italo: `preDe` y `preGuardar` (192) quedan en las casillas, ahora en `app/marcar.js`; `cuenta.webp` (193) sigue fuera. No había intenciones encontradas.
- Comparado otra vez con `main`: pantallas, lo guardado en el celular y lo que llega a la nube, iguales, también cambiando entre mancuernas y barra a mitad del ejercicio.
- Con esto termina la etapa 4: `app/index.html` pasó de unas 6.700 a unas 3.360 líneas.
- Pendiente: el entrenamiento real (ver «Pendientes abiertos»). Más adelante, los botones que siguen en `act()`.
- Commit: el del PR 184.

## 2026-12-23 · Claude (hilo "Quitar el logo de Cuenta") · Cuenta sin ícono en el encabezado

- Pedido de Italo: sacar el logo de la página de Cuenta, sin reemplazo. `cabeceraPestana()` acepta `icono = ''` y no dibuja la imagen; la app ya no carga `iconos/paginas/cuenta.webp` (el archivo queda en el repo por si vuelve).
- Pendiente: nada.
- Commit: el del PR de esta entrada.

## 2026-12-23 · Claude (hilo "Aclarar cómo cuenta el peso con mancuernas") · Peso con mancuernas y al cambiar de ejercicio

- Italo preguntó si puede anotar el peso de una sola mancuerna y aprobó tres arreglos: el peso movido cuenta las dos (`kilosMovidos`); al cambiar de opción a mitad del slot ya no se copia el peso del ejercicio anterior, ni el escrito a mano (`makeDraft`, `preDe`, `preGuardar`); y sin historial se sugiere un peso entre barra y mancuernas (`pesoParecido`).
- El peso movido de los entrenamientos anteriores también cambia, porque se calcula al abrirlos. Los datos guardados no se tocan.
- Datos nuevos en `data/ejercicios.json`: `una_mancuerna` y `par`. Prueba nueva en `probar_app.cjs`.
- Pendiente: que Italo lo pruebe en un entrenamiento.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · El PR 184 al día con lo de Italo

- Juntado con los PR 185 a 191, siguiendo `REGLAS.md` 16 a 19. No había intenciones encontradas: lo de Italo queda tal cual y lo que cambió dentro del código movido va ahora en su archivo nuevo.
- En `app/guardar.js`: `S.notas` (187), `creado: f.creado_en` (190), y `restLog` (185) y `pendDia` (191) en `SNAP`. En `app/marcar.js`: `descansoSinSerie(l)` al deshacer y `S.restSlot === si` al agregar un drop (185).
- Comparado con `main`: pantallas, lo guardado en el celular y lo que llega a la nube, iguales, también con notas, descanso para siempre, «Retomar» y una semana después.
- Pendiente antes de fusionar: el entrenamiento real completo, con un rato sin señal. Sirve también para probar lo de Italo.

## 2026-12-23 · Claude (hilo "Corregir series pendientes que no corresponden") · El día comodín aprovecha lo que ya trae

- Pedido de Italo, después de fusionar el PR 190: si la rutina del día comodín ya cubre lo que falta (también como secundario), no pedir otro ejercicio; antes de agregar uno nuevo, sumar series a los que ya están, sin alargar mucho el día.
- También a pedido suyo, las series propias de ese día que hacen falta salen como «Pendiente», con la cuenta junto al nombre del ejercicio (`S.pendDia`, `esPend`).
- `planDia` en `app/comodin.js`, con prueba nueva. Orden y topes en «Día comodín como día de rutina» de `DECISIONES.md`.
- Pendiente: que Italo lo pruebe en su día comodín.
- Commit: el del PR de esta entrada.

## 2026-12-23 · Claude (hilo "Corregir series pendientes que no corresponden") · Pendiente es solo lo que quedó sin hacer

- Italo hizo completa la rutina del lunes y el martes la app le sumó series pendientes a laterales. Causa: Series pendientes contaba todo lo que faltaba para el mínimo semanal, incluidas las rutinas que venían después.
- Ahora cuenta solo lo que faltó en rutinas ya hechas y las rutinas cuyo día pasó sin hacerlas (Italo lo aprobó). Cambia la decisión del 2026-12-05; ver «Comodín» en `DECISIONES.md`.
- Los datos de ejemplo, si hoy es lunes, parten con la rutina a medias: con una completa ya no hay Series pendientes que mostrar.
- Italo aclaró que el día comodín también completa la meta: si las rutinas no la alcanzan, la diferencia va ahí (meta 6, rutina de 5 → 1 serie), sin sumarse a las rutinas de los otros días. Por eso Series pendientes ahora puede pedir 1 serie (antes mínimo 2).
- «ordena tus opciones se arrastra» falla a ratos en `probar_app.cjs`, también con `main` (3 de 16); no se corrigió acá.
- Pendiente: que Italo lo pruebe en un entrenamiento real. El PR 184 mueve `cargarRutinas`: tiene que conservar `creado: f.creado_en`.
- Commit: el del PR de este hilo.

## 2026-12-23 · Claude (hilo «Agregar notas para el próximo entrenamiento») · Cierre del PR 187

- Italo autorizó fusionar las notas por ejercicio. Juntado con los PR 185, 188 y 189 conservando los cuatro.
- Pendiente: el PR 184 tiene que traer `main` y llevarse a `app/guardar.js` el `S.notas = a.notas || {}` de `cargarAjustes`. No consta una prueba del teclado en Android.
- Commit: el del PR 187.

## 2026-12-23 · Claude (hilo «Agregar notas para el próximo entrenamiento») · Notas por ejercicio

- Pedido de Italo: anotar cómo se sintió un ejercicio y verlo la próxima vez, sin que sea invasivo.
- `app/notas.js` nuevo: ícono en cada ejercicio, línea con la última nota y ventana para escribir. Detalle en `DECISIONES.md`.
- Se guarda en los ajustes de la cuenta (`ajustes.datos.notas`), sin cambiar la base. No se usó `sesiones.notas` porque ahí van los descansos y se escribe entero al terminar.
- Prueba nueva en `probar_app.cjs`. Pendiente: que Italo lo pruebe entrenando, sobre todo el teclado en su Android.
- Commit: el del PR de esta entrada.

## 2026-12-23 · Claude (hilo "Mejorar el tiempo de descanso") · Cierre del PR 185

- Italo pidió la barrita mucho más delgada (fila de 18 px, antes 40) y después autorizó fusionar.
- Pendiente: el PR 184 tiene que traer `main` y conservar `descansoSinSerie(l)` al deshacer y `S.restSlot === si` al agregar un drop.

## 2026-12-23 · Claude (hilo "Mejorar el tiempo de descanso") · El PR 185 al día con main

- El PR 185 (descanso sobre la serie que viene) sigue abierto: Italo pidió no fusionarlo todavía.
- Al juntar con el PR 189: retomar una sesión limpia también `restLog` y `restF`, y conserva el tiempo de descanso elegido para ese entrenamiento.
- Pendiente: el PR 184 tiene que traer `main` y conservar `descansoSinSerie(l)` al deshacer y `S.restSlot === si` al agregar un drop.

## 2026-12-23 · Claude (hilo "Mejorar el tiempo de descanso") · Descanso sobre la serie que viene

- Pedido de Italo. El descanso queda como una barrita arriba de la serie que viene y ya no salta al ejercicio que tocas. Deshacer una serie o agregar un drop en otro ejercicio tampoco lo corta ni lo reinicia (antes sí).
- Los tres puntos abren «Tiempo de descanso»: − / + de 15 s, por este entrenamiento o siempre, y «Terminar descanso». Corregido de paso: el ajuste de un entrenamiento quedaba puesto en el siguiente.
- «Siempre» va en `slot.descanso` de la rutina; no cambia la base. 2 pruebas nuevas.
- Pendiente: que Italo lo pruebe entrenando. El PR 184 mueve a `app/marcar.js` las líneas de deshacer y drop que cambian acá: el segundo en fusionarse conserva `descansoSinSerie(l)` y `S.restSlot === si`.

## 2026-12-23 · Claude (hilo «Retomar series pendientes al terminar») · Récords en verde en el resumen

- Italo prefiere lo positivo en verde: los récords pasan de dorado a verde y lo completado queda sin color, solo con ✓. El rojo de lo que faltó y las barras por músculo siguen igual.
- Pendiente: que Italo lo pruebe entrenando en su Android.
- Commit: el del PR 189.

## 2026-12-23 · Claude (hilo «Retomar series pendientes al terminar») · Terminar pregunta, y el resumen deja retomar lo que faltó

- Pedido de Italo: confirmar antes de terminar, ver en el resumen las series que quedaron pendientes con un botón para volver, y más color en el resumen.
- `app/resumen.js`: `paraRetomar` guarda una copia de la sesión justo antes de cerrarla y `retomarSesion` la reabre (misma sesión en la nube, `fin` vuelve a vacío). Antes, «Terminar sesión» de abajo cerraba sin preguntar.
- 2 pruebas nuevas (retomar con ejercicios de solo por hoy; sin rutina y en Series pendientes).
- Pendiente: que Italo lo pruebe entrenando en su Android.
- Commit: el del PR de esta entrada.

## 2026-12-23 · Claude (hilo «Dejar carbón como tema base») · Carbón es el tema por defecto

- Pedido de Italo. Antes la app partía en Roble oscuro; ahora parte en Carbón y va primero en la lista de Opciones de diseño. Quien ya eligió un tema lo conserva (celular o cuenta); quien nunca eligió pasa a Carbón.
- También parten en Carbón la política de privacidad, la pantalla para conectar la IA, el fondo al abrir la app instalada (manifiesto) y el texto del conector.
- Prueba nueva en `probar_app.cjs`: parte en Carbón y respeta el tema ya elegido.
- Pendiente: que Italo lo vea y fusionar. El artefacto Woodgym toma el cambio la próxima vez que se publique.
- Commit: el del PR de esta entrada.

## 2026-12-23 · Claude (hilo «Registrar la intención de cada cambio») · La intención de cada cambio va en su PR

- Pedido de Italo: que se sepa para qué es cada cambio, porque él y Franco trabajan cada uno con su IA, y que al fusionar no se pierda la intención de ninguno.
- `REGLAS.md` 16 a 19 (los números anteriores no cambian), plantilla de PR nueva y un recordatorio en `scripts/sincronizar.sh` cuando llega algo de `main`.
- Se deja en el PR y no en un archivo aparte: queda junto al código que cambia y se llega a él desde el commit.
- Italo autorizó fusionar sin esperar a Franco. Pendiente: contársela a Franco. Es una regla escrita: GitHub no bloquea un PR que no la cumpla.
- Commit: el del PR de esta entrada.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Lo que se guarda de la sesión en sus propios archivos

- Etapa 4, última parte: salen de `app/index.html` guardar y leer el registro (`app/guardar.js`) y marcar, corregir, borrar y mover en la sesión (`app/marcar.js`, que va después del código principal). El código es el mismo; solo cinco botones (marcar, deshacer, eliminar serie, agregar y quitar drop) pasaron de `act()` a funciones con nombre. `index.html` queda en ~3.290 líneas (eran ~6.700 antes de la etapa 4).
- Se comparó antes y después lo que queda en el celular y lo que llega a la nube: corrigiendo, borrando, sin señal, con la nube caída, recargando a la mitad, con la sesión olvidada y editando entrenamientos anteriores. Igual en todo.
- 4 pruebas nuevas: corregir, deslizar para borrar y drops; un entrenamiento entero sin señal; nube caída y recarga; sesión olvidada más de 12 horas.
- Pendiente antes de fusionar: un entrenamiento real completo, con un rato sin señal. No cambia la base ni los datos.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 183

- Franco autorizó fusionar el PR 183 (tarjetas, reloj y resumen de la sesión en sus propios archivos). No consta todavía una prueba en un entrenamiento real: queda en «Pendientes abiertos».
- Queda lo último de la etapa 4: marcar, corregir y guardar series.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Lo que se ve de la sesión en sus propios archivos

- Italo probó y aprobó los arrastres (PR 182), según avisó Franco.
- Etapa 4: salen de `app/index.html`, sin cambiar el código, las tarjetas de la sesión (`app/sesion.js`), el descanso, el cronómetro y sus avisos (`app/reloj.js`) y el resumen con los entrenamientos anteriores (`app/resumen.js`). `index.html` queda en ~3.740 líneas.
- Pantallas, tiempos, avisos y series guardadas comparados antes y después con el reloj controlado: iguales. 3 pruebas nuevas (descanso, salida olvidada, guía con peso inicial).
- Pendiente: probarlo entrenando en el celular. Después queda lo último: marcar, corregir y guardar series.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 182

- Franco pidió fusionar el PR 182 (semana, Editar rutina y arrastres en sus propios archivos) sin esperar la prueba de Italo en su Android.
- Pendiente: que Italo lo pruebe en la versión publicada. Si algo destella o queda en blanco, se vuelve atrás revirtiendo este PR. Después queda la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · La semana, Editar rutina y sus arrastres en sus propios archivos

- Etapa 4: salen de `app/index.html`, sin cambiar el código, la pantalla de Entrenamiento con la semana (`app/semana.js`), Editar rutina y «Ordena tus opciones» (`app/editar-rutina.js`) y sus arrastres (`app/arrastrar.js`, que va después del código principal). `index.html` queda en ~4.290 líneas.
- 162 capturas comparadas antes y después con arrastres táctiles, también a medio arrastrar: iguales. 3 pruebas nuevas (mover un slot, la semana, ordenar opciones).
- Pendiente: que Italo lo pruebe en su Android antes de fusionar (ahí aparecían los destellos; en computador no se ven). Después queda la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 181

- Franco autorizó fusionar el PR 181 (ejercicios, Comodín y planes en sus propios archivos).
- Pendiente: la semana y Editar rutina (Italo tiene que probarlo en su Android antes de fusionar), y después la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Ejercicios, Comodín y planes en sus propios archivos

- Etapa 4: salen de `app/index.html`, sin cambiar el código, los ejercicios (`app/ejercicios.js`), el Comodín y lo pendiente de la semana (`app/comodin.js`) y crear rutina con sus planes (`app/rutinas-base.js`). `index.html` queda en ~4.770 líneas.
- 100 pantallas y pasos comparados antes y después: iguales. 3 pruebas nuevas (filtrar, buscar y agregar un ejercicio; armar un plan y que suba a la nube; el Comodín).
- Pendiente: probar en celulares; siguen la semana y Editar rutina (todo lo que se arrastra), y después la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 180

- Franco autorizó fusionar el PR 180 (Inicio y la burbuja en sus propios archivos).
- Al fusionar falló una prueba de versiones. Causa: a veces Chrome deja la versión nueva bajada pero sin activar (más de 40 s, hasta que algo despierta al service worker anterior). Ahora la app se lo pide de nuevo (mensaje `activar` en `app/sw.js`). Antes fallaba 2 de 15; con el arreglo, 0 de 36.
- Pendiente: Entrenamiento y la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Inicio y la burbuja en sus propios archivos

- Etapa 4: Inicio pasa a `app/inicio.js` y la burbuja de comentarios a `app/burbuja.js`, sin cambiar el código. `index.html` queda en ~5.170 líneas.
- 49 pantallas y pasos comparados antes y después: iguales. 2 pruebas nuevas (recuadros de Inicio; arrastrar la burbuja, marcar un punto y comentar).
- Pendiente: probar en celulares; siguen Entrenamiento y la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 179

- Franco lo probó y autorizó fusionar el PR 179 (Progreso en `app/progreso.js`).
- Pendiente: la siguiente pantalla de la etapa 4.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Progreso en su propio archivo

- Etapa 4, segunda pantalla: ~525 líneas de `index.html` pasan a `app/progreso.js` sin cambiar el código. `index.html` queda en ~5.500 líneas (eran ~6.700 antes de separar Cuenta).
- 35 pantallas de Inicio y Progreso comparadas antes y después con un registro de ejemplo: iguales. 2 pruebas nuevas (bloques y detalles de Progreso; récord al marcar).
- Pendiente: probar en celulares; siguen Inicio, Entrenamiento y la sesión.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre del PR 178

- Franco lo probó y autorizó fusionar el PR 178 y cerrar el PR 176, que queda reemplazado (sus commits están incluidos).
- Pendiente: que Italo lo confirme en su Android; la siguiente pantalla de la etapa 4.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cuenta en su propio archivo, junto con el PR 176

- Franco pidió combinar en un solo PR el trabajo del PR 176 de Italo (experiencia y ayudas, aviso de descanso) y la etapa 4 en Cuenta, porque tocaban la misma pantalla.
- `app/cuenta.js`: ~680 líneas que salieron de `index.html` sin cambiar el código. Las 10 pantallas de Cuenta quedaron idénticas antes y después (HTML comparado).
- Los selectores (experiencia, duración) tienen más zona de toque. 2 pruebas nuevas de Cuenta.
- Pendiente: probar en celulares; mover los botones de Cuenta que siguen en `act()`; la siguiente pantalla.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Cierre de las etapas 1, 2 y 3 (PR 177)

- Franco autorizó fusionar el PR 177.
- Franco decidió seguir sin respaldo por ahora y activarlo cuando tenga PC, en una semana más.
- Pendiente: respaldo, correr `supabase/cambios/0001-errores.sql` y la etapa 4 (dividir `app/index.html`).

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · Marcar más rápido, zonas de toque, ajustes y cambios de la base (PR 177)

- **Marcar una serie** (1 año de datos, CPU 4 veces más lenta): de ~113 a ~51 ms hasta verla. Lo lento no era armar la pantalla: era pintar el muñeco (~45 ms) y medir todo de nuevo (~23 ms). Ahora el muñeco se pinta apenas después y solo se cambian el encabezado y ese ejercicio.
- **Zonas de toque** más grandes sin cambiar el dibujo. El botón de marcar una serie pasó de 26×26 a 39×44 px. Las casillas crecieron de 40 a 44 px de alto.
- **Ajustes:** cambios hechos en dos aparatos, o desde la IA, ya no se pisan (`juntarAjustes`). No cambia la base ni el conector.
- **Base:** cambios numerados en `supabase/cambios/`; una prueba revisa que `esquema.sql` los incluya.
- Pendiente: correr `0001-errores.sql` y probar en celulares reales.

## 2026-12-23 · Claude (sesión "Fluidez e infraestructura") · PR 174 aprobado y al día con main

- Franco lo probó y lo aprobó. Se juntó con los cambios de los PR 173 y 175 (descansos, resumen e informe), que tocaban el cierre de la sesión y la lectura del registro: quedan las dos cosas.
- Prueba nueva: al terminar se guardan los descansos y abren el resumen y el informe (17 en total). Se corrigió la espera de las pruebas de versiones, que a veces recargaban antes de tiempo.
- Pendiente: activar el respaldo.

## 2026-12-22 · Claude (sesión "Fluidez e infraestructura") · Registro de errores y pruebas de permisos

- Etapa 1 del plan de calidad. `app/errores.js` anota lo que falla (también lo que la nube rechaza), sin datos personales; espera en el celular y sube al sincronizar. Los administradores lo ven en Cuenta → Ajustes de administrador → Errores de la app. Política de privacidad al día.
- Base: tabla `errores` y función `anotar_error` en `esquema.sql`. Mientras no se corra, la app sigue igual y los errores esperan en el celular.
- `scripts/pruebas/probar_permisos.sh`: comprobaciones de que nadie ve ni cambia datos de otro, en un Postgres temporal y en cada PR que toca `app/` o `supabase/`. Los permisos de hoy pasan todas. Se probó rompiéndolos a propósito: los detecta.
- Pendiente: correr el cambio de la base en Supabase.

## 2026-12-22 · Claude (sesión "Fluidez e infraestructura") · Abre desde la copia guardada y respaldo gratis

- Franco aprobó que la app abra desde la copia guardada y se actualice por detrás. Antes preguntaba primero a la red (2026-12-11). `app/sw.js`: la versión nueva se instala entera o no se instala; si el sitio se muda de dirección, la copia se borra y la app sigue a la nueva.
- Franco puso como regla que toda la infraestructura sea gratis. El respaldo queda como copia diaria cifrada (`supabase/respaldo/`), probada guardando y restaurando en un Postgres local con `esquema.sql`. No corre todavía: hay que activarla en un repo privado.
- La versión publicada lleva la fecha del commit y no la del día: publicar por un PR ya no hace que todos bajen la app de nuevo.
- 3 pruebas más en `scripts/pruebas/` (16 en total): versión nueva, versión a medio bajar y mudanza de dirección.
- Pendiente: probar en celulares reales; activar el respaldo.

## 2026-12-22 · Claude (sesión "Fluidez e infraestructura") · Apertura más rápida y pruebas automáticas

- **Apertura:** el muñeco se calcula en un hilo aparte (si el navegador no puede, como antes). Con CPU 4 veces más lenta la app se ve en ~1.170 ms en vez de ~1.850; dibujo idéntico píxel a píxel.
- **Series que no subían:** reps con decimales (8,5) o RIR sobre 10 los rechaza la base y frenaban la sincronización. Ahora se ajustan al anotar (redondeo, RIR hasta 10) y al subir, también las que ya esperaban en el celular.
- **Datos que no aparecían:** si la nube terminaba de bajar mientras la app cargaba, no se veían hasta la siguiente sincronización.
- **Pruebas:** `scripts/pruebas/probar_app.cjs`, 13 pruebas en navegador con nube simulada, en cada PR que toca `app/`. `main` de hoy falla 9.
- Pendiente: probar en celulares reales; decidir si la app abre desde la copia guardada.

## 2026-12-22 · Claude (sesión "Fluidez e infraestructura") · El trabajo de infraestructura sigue en el PR 174

- Franco pidió seguir mejorando infraestructura y fluidez en el PR 174, sin tocar la versión actual hasta que esté probado.
- Medido al abrir la app (CPU 4 veces más lenta): preparar el muñeco (`preparar()` en `app/muneco.js`) ocupa ~950 ms de los ~1.850 que tarda en verse. Es lo siguiente que más conviene atacar.

## 2026-12-22 · Claude (sesión "Fluidez e infraestructura") · Auditoría de fluidez y robustez

- Franco notó errores y retrasos al abrir pestañas y al hacer acciones. Se midió la app con un año de datos (208 sesiones, 3.072 series), CPU 4 veces más lenta y una nube simulada.
- **Toques perdidos y saltos:** cada guardado y cada sincronización rehacían toda la pantalla; si caía con el dedo puesto, el toque se perdía (10 de 10 en la prueba; ahora 0) y la ventana abierta volvía arriba. Ahora esos redibujos van por `renderFondo()`.
- **Recargas de más:** cada sincronización releía todo el registro aunque no hubiera nada nuevo. Ahora solo si la nube trae algo distinto (`estado.novedades`) o cambió el día, y con una sola lectura de las series.
- **Muñeco:** se pinta más rápido, guarda recortes chicos en vez de 12 figuras de 6 MB y las zonas se preparan en ratos libres. Se ve idéntico (comparado píxel a píxel). Primera vez en Entrenamiento: de ~660 a ~190 ms.
- **Señal mala:** abrir la app con la señal colgada tomaba ~13 s; ahora ~3,4 s (`app/sw.js`: el primer archivo que no llega avisa a los demás).
- **Datos:** una fila rechazada ya no frena toda la sincronización; marcar una serie y terminar al tiro ya no deja la sesión abierta ni pega las series siguientes a la anterior; dos cambios seguidos a los ajustes ya no se pisan; si el celular corta la base local, se reabre sola; un pedido colgado se corta a los 30 s; un 429 al renovar el pase ya no cierra la sesión.
- Pendiente: probarlo en el Android de Italo y el iPhone de Franco antes de fusionar. Por decidir: que la app abra siempre desde la copia guardada y se actualice por detrás (hoy pregunta primero a la red).

## 2026-12-22 · Claude (hilo «Elegir experiencia y apagar guías») · Ajustes del aviso de descanso
- Italo: que en Cuenta se pueda apagar el aviso y ajustar volumen y tiempo. Se leyó «tiempo» como la duración del sonido. Página «Aviso de descanso»: sonido, vibración, volumen, duración y Probar.
- Pendiente: que Italo lo pruebe en su Android, con la versión de prueba del PR 176.
- Commit: el del PR 176.

## 2026-12-22 · Claude (hilo «Elegir experiencia y apagar guías») · Aviso de descanso más largo y fuerte
- Italo: el sonido al cumplir el descanso era muy sutil; lo quiere más largo y más fuerte, sin molestar. Pasó de dos notas cortas a tres notas que suben, repetidas dos veces, con vibración al mismo ritmo.
- Pendiente: que Italo confirme el volumen en su Android, con la versión de prueba del PR 176.
- Commit: el del PR 176.

## 2026-12-22 · Claude (hilo «Elegir experiencia y apagar guías») · Experiencia y ayudas en Cuenta
- Pedido de Italo: elegir la experiencia en el perfil y prender o apagar los mensajes de guía y las ayudas para entrenar.
- Cuenta → Tú → «Experiencia y ayudas» (página propia): Principiante / Intermedio / Avanzado y tres interruptores (Mensajes de guía, Elegir peso inicial, Sesión guiada). Se guarda al tocar, en `ajustes.datos.guia`; sin cambios en la base. Quien no elige nada sigue viendo todo como antes.
- Los avisos de datos que faltan (RIR, peso, repeticiones) y los de biserie salen siempre.
- Probado en Chromium a 393 y 320 px con los datos de ejemplo. Falta que Italo lo pruebe en su Android.
- Commit: el del PR de esta entrada.

## 2026-12-22 · Claude (hilo «Actualizar artefacto con la app actual») · Informe en entrenamientos anteriores
- Pedido de Italo: al abrir un entrenamiento anterior, que salga el informe y un botón al detalle para editar.
- Tocar un entrenamiento anterior abre la página «Informe del entrenamiento» (`S.pag = 'informe'`, vive en la pestaña desde donde se abrió, `S.hsTab`). Mismo formato que el resumen al terminar (`resumenHtml`), armado por `informeSesion()` con lo guardado: avance y récords contra las sesiones de antes de esa (`HISTORIA`, todas las series), descansos de `sesiones.notas` o estimados con la hora de cada serie (≈) en las sesiones antiguas.
- «Ver detalle y editar» abre la ventana de antes (horas, series, borrar); al cerrarla vuelve al informe ya corregido.
- Pendiente: que Italo lo pruebe.

## 2026-12-22 · Claude (hilo «Actualizar artefacto con la app actual») · Rutina en ejecución: descanso, resumen y peso
- Pedido de Italo (6 puntos sobre la sesión en curso):
  1. El descanso sigue a la vista al terminar un ejercicio y al pasar a otro (antes desaparecía).
  2. El descanso es cronómetro: cuenta hacia arriba con una meta (la de antes, ajustable ±15 s). Al llegar suena un aviso suave (dos notas, WebAudio) y vibra; sigue corriendo en rojo. «Saltar» pasó a «Listo».
  3. Se registra cada descanso (entre series o entre ejercicios) en `S.descansos`; al terminar va como JSON en `sesiones.notas` (`{"descansos":[{de,a,s,tipo,aprox}]}`), sin cambiar la base. Sin «Listo», se estima: hasta la marca siguiente menos 40 s (≈).
  4. Al terminar una sesión con series se abre la página «Resumen del entrenamiento»: duración, series, ejercicios, peso movido, récords, avance por ejercicio frente a la última vez, descansos y músculos trabajados.
  5. Tocar la foto de la opción elegida abre cómo se hace el ejercicio (antes la marcaba ocupada y saltaba a otra, por eso «a veces se abría y otras no»). «Está ocupada: usar otra opción» quedó dentro de esa ventana.
  6. Cambiar el peso de una serie lo copia a las de abajo que aún no marcas, salvo las que ya cambiaste a mano.
- Pendiente: que Italo lo pruebe en el artefacto y en su Android (sonido y vibración). Va en el PR 173.

## 2026-12-22 · Claude (hilo «Actualizar artefacto con la app actual») · Series pendientes muestra lo que faltó en rojo
- Pedido de Italo: en la tarjeta de Series pendientes, bajo el título, el total de series que quedaron sin hacer en rojo, contando solo las rutinas ya realizadas esta semana; y en el detalle, primero esos ejercicios y series en rojo.
- `pendientesSemana()` ahora deja también `PEND_EX` (series sin hacer por ejercicio, menos las recuperadas de más en ese mismo ejercicio). La tarjeta muestra «N series sin hacer» y el detalle una lista «Sin hacer en tus rutinas» antes de «Para recuperarlas» (lo que propone el Comodín).
- Pendiente: que Italo lo pruebe en el artefacto. Va en el PR 173.

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Prueba de ícono de Cuenta con más relieve

- Italo quiere probar otra versión del ícono de Cuenta: las mismas vigas, pero con bordes biselados más marcados. Se mantiene el tamaño chico (~78 % del cuadro). Sus colores se igualaron a los íconos de Entrenamiento y Progreso: se ajustaron el brillo y el tono promedio, y también su variación (color en Lab). Está en el artefacto y en un PR nuevo, a la espera de que confirme.

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Ícono de Cuenta más chico

- Italo cambió el ícono de Cuenta por la versión de vigas más gruesas (huecos chicos) y lo pidió más pequeño: la figura ocupa ~78 % del cuadro de `app/iconos/paginas/cuenta.webp` en vez de llenarlo.

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Ajustes de administrador como página y Comentarios de alto fijo

- Ajustes de administrador deja de ser ventana encima (parpadeaba y se quedaba pegada en Android) y pasa a página propia con ‹ Volver, igual que las páginas de Inicio (`PAGINAS.admin`, `PAG_TAB`).
- Datos personales, abierto desde Cuenta, también es página propia (`perfilForm()` sirve para la página y para la ventana que sigue saliendo desde Entrenamiento o al crear cuenta con Google).
- La ventana de Comentarios queda de alto fijo (80 % de la pantalla): ya no cambia de tamaño al pasar entre Pendientes, Resueltos y Todos.

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Privacidad con el tema elegido

- Privacidad y términos (`app/privacidad.html`) siempre salía en Roble oscuro. Ahora lee `gym-tema` del navegador y usa los colores de ese tema (copiados de `app/index.html`). Si se cambia o agrega un tema, hay que copiarlo también ahí (anotado en AGENTS «Trampas»).

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Ícono de Cuenta facetado

- Italo cambió el ícono de Cuenta por una silueta hueca de vigas de madera biseladas (cabeza octogonal y busto), sin remaches (`app/iconos/paginas/cuenta.webp`). Va en un PR nuevo porque el PR 170 ya se fusionó.

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Cuenta ordenada

- Italo veía Cuenta desordenada: recuadros de distinto tamaño, unos con botones y otros con flecha, unos con resumen y otros sin, unos desplegaban y otros abrían ventana. Ahora va en grupos (Tú, La app, Tus datos, Administrador) con filas iguales (título, resumen, ›) y cada fila abre una ventana: Comentarios (con «Dejar un comentario» adentro), Borrar mi cuenta (confirmación en ventana) y Ajustes de administrador (antes se desplegaba). Ver DECISIONES «Cuenta ordenada».
- Uso de la app (ajustes de administrador): en vez de la tabla entera, gráfico de barras por semana (Activos, Sesiones o Nuevas; tocar una barra muestra esa semana) y «Ver tabla» la muestra solo si se pide. `datos-demo.js` trae números inventados para verlo en el artefacto.
- Pendiente: que Italo lo pruebe en el artefacto y confirme para fusionar (PR 170).

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · Ícono nuevo de Entrenamiento

- Italo mandó un ícono propio (mancuernas de madera) para el encabezado de Entrenamiento. Italo lo mandó después sin fondo (PNG transparente) y quedó en `app/iconos/paginas/entrenamiento.webp` (132 × 132, transparente). Reemplaza a la pose `espalda-brazo-arriba.webp` (el archivo viejo queda).
- Progreso: ícono propio de Italo (flecha gruesa de madera con remaches que sube, tipo gráfico de progreso; antes se probaron barras de madera) en `app/iconos/paginas/progreso.webp`; reemplaza a `pecho-lateral.webp`.
- Cuenta: ícono propio de Italo (silueta de persona en madera) en `app/iconos/paginas/cuenta.webp`; reemplaza a la pose `entrenamiento.webp`.
- Los íconos de página que vengan van en `app/iconos/paginas/`: PNG transparente, cuadrado, ≥ 512 px; se pasan a WebP de 132 px.
- Pendiente: que Italo lo pruebe en el artefacto y confirme para fusionar.

## 2026-12-22 · Claude (hilo "Actualizar artefacto") · PR único de comentarios y «+ Crear rutina» más suave

- Italo pidió volver al flujo de antes: todos sus comentarios del artefacto van en un solo PR (el 152), él prueba en el artefacto y se fusiona todo junto. Se juntaron ahí los PR 168 y 169 (cerrados).
- Comentario: «+ Crear rutina» destaca menos, con el mismo vidrio del recuadro de ejercicios y texto apagado.
- Italo: en las fichas de Core, «Oblicuos» pintaba el abdomen del medio. En el WebP los oblicuos se unen con el abdomen abajo; `muneco.js` los separa con una línea (`ladoOblicuo`) y suma la región `obl`. Fuera de las fichas se pinta igual que el abdomen, salvo que se pida `obl` aparte; el volumen sigue contando oblicuos como abdomen.
- Pendiente: que Italo pruebe y confirme para fusionar.

## 2026-12-22 · Claude (hilo "Ordenar rutinas por día de la semana") · Días de la semana pintados según cumplimiento

- Italo (comentario en el artefacto): "cuando se cumple con el día, que se pinte verde o naranjo (colores del gráfico de cumplimiento) según el cumplimiento del día". Cada día de esta semana ya entrenado se pinta: verde si las series hechas ese día llegan al 80% de las series de sus rutinas, naranjo si no. Sin rojo, porque Italo nombró solo verde y naranjo. En un día sin rutinas asignadas se usa lo completo de cada sesión hecha. Función `semCump(d)`, clases `.cump-ok` y `.cump-mid`.
- Italo (otro comentario): el botón "+ Crear rutina" arriba, más chico, a la derecha de "Rutinas". Ahora va ahí (clase `.sec-btn`); abajo queda solo "Rutinas guiadas".
- Italo (otro comentario, en «Rutinas guiadas»): que vaya dentro de «Crear rutina», con una opción a mano y otra según el objetivo, sin llamarla «automática» ni «Rutinas guiadas». «+ Crear rutina» (arriba y en «¿Qué entrenas hoy?») abre ahora la ventana «¿Cómo la armas?» con **Personalizada** y **Según mi objetivo** (`crearSheet`, `S.crearVer`). Se sacó el botón «Rutinas guiadas».
- Pendiente: que Italo lo pruebe y apruebe el PR.
- Commit: el de este PR.

## 2026-12-22 · Claude (hilo "Agregar botón para empezar entrenamiento") · Botón Entrenar en el encabezado de Entrenamiento

- Comentario de Italo en el artefacto: el encabezado de Entrenamiento lleva el mismo botón «Entrenar»/«Seguir» de Inicio, y se quita el botón «Entrenar sin rutina» de debajo de la lista (sigue dentro de la ventana que abre Entrenar).
- Pendiente: ok de Italo para fusionar. Choca en una línea vecina con el PR 152 (Sesiones anteriores al final de Entrenamiento); quien fusione segundo trae main.

## 2026-12-21 · Claude (hilo "Hacer fluido el editor de rutinas") · Colores en los mini gráficos de Progreso

- Italo pidió que los mini gráficos de Cumplimiento y Constancia (resumen plegado en Progreso) tengan los colores del gráfico de Inicio. `miniBarras` recibe la clase por nivel (`nivel(pts) || 'ok'`); en Constancia se usa el cumplimiento de la misma semana. El CSS `.pg-resumen-grafico rect.ok/mid/low` ya existía.

## 2026-12-21 · Claude (hilo "Hacer fluido el editor de rutinas") · Gráfico de fuerza en Inicio

- Italo pidió que el gráfico de línea de Avance de fuerza se vea en Inicio, igual que Cumplimiento muestra sus barras. `fuerzaMini()` agrega `pgGraficoFuerza` en un botón `.fza-inicio` que abre la página (ojo: `.fza-graf` ya existe para otra cosa).
- Pendiente: que Italo lo vea en su Android.

## 2026-12-21 · Claude (hilo "Hacer fluido el editor de rutinas") · Recuadros de Inicio en su propia página

- Italo, tras probar Editar rutina como página ("Quedó perfecto"): que los recuadros de Inicio funcionen igual, sin ventana encima ni salto a Progreso.
- `S.pag` (`fza`, `cump`, `mus`, `metas`) y `pagInicio()`: encabezado con ‹ sin vidrio, sin pestañas, atrás del celular cierra (`nivelAtras`/`atras`), vuelve a Inicio en el mismo lugar (`S.pagVolverY`, antes `S.edVolverY`, sirve también para Editar rutina). `pgTitulo`/`pgPlegada` muestran el detalle abierto y sin plegar en su página. `bodyContenido()` y `metasContenido()` salen de sus ventanas; la ventana de músculos sigue en Entrenamiento, la de metas ya no existe (es página). "Ver punto" de comentarios reabre la página.
- Las hojas internas (Ver todos los músculos, Por ejercicio, la i) siguen siendo ventanas sobre la página.
- Pendiente: que Italo lo pruebe en su Android. Rama sale de la del PR #164 (Editar rutina como página), que aún no se fusiona.

## 2026-12-21 · Claude (hilo "Hacer fluido el editor de rutinas") · Editar rutina rehecho como página propia

- Italo (2026-12-21): los intentos del 17 (PR 159 en main, PR 160 sin fusionar) y los de ChatGPT (PR 161-163, sin fusionar) no arreglaron Editar rutina en su Android: parpadeo al abrir, blancos al arrastrar y, con capas fijas, todo desordenado. Pidió volver a como estaba antes del 17 y rehacer la sección, quizás como página aparte con volver atrás.
- Hecho: se revirtió el PR 159 entero (vuelve `render()` con `innerHTML`). Editar rutina ya no es una ventana encima de Entrenamiento: es una página con ‹ arriba (sin pestañas abajo); el botón o gesto atrás del celular vuelve a la lista en el mismo lugar. Sin vidrio ni animaciones.
- Arrastre nuevo (`ea` en `app/index.html`): mantener apretado un slot o una opción A/B/C la levanta; los demás se corren al tiro (sin animación) y al soltar se guarda y se redibuja una sola vez, reusando las mismas fotos (no se recargan). No se redibuja durante el arrastre. Las fotos no reciben el dedo (sin menú de imagen ni arrastre del navegador), y si el navegador corta el gesto se suelta donde iba.
- Fotos chicas (320 px, `app/fotos/`, de `scripts/armar_miniaturas.py`) en tarjetas y listas, traídas del PR 160.
- Probado con Playwright en 390 × 844 con toques simulados: mover slots y A/B/C, desplazar sin arrastrar, atrás y volver al mismo lugar, ventanas encima del editor, sin errores. Falta la prueba de Italo en Android.

## 2026-12-17 · Claude (hilo "Hacer fluido el editor de rutinas") · Editar rutina sin parpadeo y A/B/C arrastrables

- Italo: al tocar el lápiz de una rutina había un parpadeo leve, y al mover un slot sobre otro "se sale, aparece de nuevo y de repente se arregla". Pidió que sea fluido y poder mover A/B/C dentro de un slot manteniendo apretado.
- Causa: `render()` rehacía toda la pantalla con `innerHTML` en cada toque (fotos que se vuelven a cargar, vidrio que se rehace) y una sincronización a mitad de un arrastre soltaba la tarjeta. Además, al terminar de subir, la ventana pasaba de golpe de fondo lleno a vidrio.
- Hecho: `render()` ahora compara el HTML nuevo con el que está en pantalla y cambia solo lo distinto (`pintarRaiz`, `morfar`); los nodos con `id`, `data-id` o `data-k` se emparejan por clave. No se redibuja mientras se arrastra (`arrastrando()`). La ventana pasa a vidrio suave (clase `asentando`). En Editar rutina, slots (`es`) y opciones A/B/C (`ao`) se arrastran con los demás corriéndose para hacer lugar y se asientan deslizándose al soltar.
- Probado con Playwright (390 × 844): 25 redibujos seguidos dan el mismo DOM que con `innerHTML`, sin errores; fondo y fotos no se rehacen al abrir Editar ni al mover; arrastres de sesión, lista de rutinas y calendario siguen igual que en `main`.
- Pendiente: que Italo lo pruebe en su Android con la versión de prueba del PR. Commit: el de este PR.

## 2026-12-16 · Claude (hilo "Separar mis datos reales de los de prueba") · Modo pruebas para administradores

- Italo empieza a usar la app en serio esta semana y no quiere que sus pruebas de administrador (crear, mover, borrar rutinas, sesiones de ejemplo) le pisen las rutinas reales.
- Hecho: Cuenta → Ajustes de administrador → **Modo pruebas** (`usarPruebas`, `pruebasAdmin`, `CUENTA_ACC.pruebas*` en `app/index.html`). Usa `crearDatosDemo({ claveLocal })` (`app/datos-demo.js` acepta otra clave de guardado) como copia aparte en el navegador para rutinas, sesiones, series y ajustes; el resto de `DB` sigue real. Aviso fijo «Modo pruebas · Salir» sobre las pestañas. La sesión en curso de pruebas va en `gym-sesion-pruebas-<cuenta>`. Con pruebas activo no se suman las sesiones de ejemplo (la copia ya trae las suyas).
- Probado con Playwright y un Supabase falso: una rutina real no aparece en pruebas, copiarla y borrarla en pruebas no la toca, y al salir vuelve intacta.
- Pendiente: que Italo lo pruebe en la versión de prueba del PR; después ordenar su cuenta real (borrar lo de prueba que ya esté ahí). Commit: el de este PR.

---

## 2026-12-16 · Claude (hilo "Actualizar artefacto") · Entrenamientos anteriores en Entrenamiento

- Comentario de Italo en el artefacto: "Sesiones anteriores" sale de Cuenta y va al final de Entrenamiento como «Entrenamientos anteriores», discreto (título chico tipo sección, plegado, sin tarjeta). Al abrirlo es la misma lista y la misma hoja para corregir o borrar.
- Después (Italo): que sea una sección, no plegada. Título «Entrenamientos anteriores» como «Rutinas», muestra los 3 últimos y «Ver todos (N)» a la derecha del título.
- Pendiente: nada.


## 2026-12-16 · Claude (hilo "Hacer del Comodín un día de rutina") · Día comodín como día de rutina

- Italo pidió que el día comodín sea un día de rutina más: elegir cualquier día como comodín, ponerle su rutina (ej. abdominales) y que ese día se le sumen las series que quedaron atrás en la semana.
- Hecho en `app/index.html`: si el día de Series pendientes tiene rutinas propias, la tarjeta aparte se oculta ese día; cada rutina del día muestra "+ N series pendientes" y la lista de lo que se suma; al entrenarla ese día se agregan las series de más (lo de siempre) y al final los ejercicios pendientes que no tiene (`pendCom`, solo por hoy, en ámbar). Se decide al tocar ▶/Iniciar (`S.comDia`).
- Pendiente: que Italo lo pruebe en la versión de prueba del PR. Commit: el de este PR.


## 2026-12-16 · Claude (hilo "Hacer del Comodín un día de rutina") · El día comodín no cuenta al planificar

- Italo: las metas se tienen que cumplir con los días normales y el día comodín es un extra, pero solo para quien lo elija. En Metas, casilla «Cumplir sin el día comodín» (`ajustes.datos.comodinAparte`, apagada por defecto). Si está marcada, `revisar_volumen` (conector) no cuenta las rutinas del día comodín (`ajustes.datos.semanaComodin`, domingo si no hay) y lo dice en `nota` y `dia_comodin`. Lo entrenado ese día sigue sumando al cumplimiento real. La app no tenía otro cálculo de plan semanal.
- Pendiente: que Italo apruebe el PR; la función se publica al fusionar en main.

---

## 2026-12-16 · Claude (hilo "Que la IA ajuste rutinas a tus metas") · La IA revisa la rutina contra las metas

- Italo: cuando le pida una rutina a la IA, que pregunte si ajusta la rutina o las metas cuando no se llega al objetivo. (La otra parte del mensaje, el día Comodín como día de rutina, la hace otro hilo.)
- Conector (`supabase/functions/mcp/index.ts`): herramienta nueva `revisar_volumen` (solo lectura). Suma las series de la opción A de cada slot, ponderadas (principal 1, secundario 0,5), por las veces que cada rutina va en `ajustes.datos.semana` (si no hay ninguna rutina en días, una vez cada una) y compara con `metasDe()`. Acepta un `borrador` (rutina nueva, o `reemplaza` = la que se edita) para ver la semana antes de guardar. Devuelve `bajo_la_meta`, `sobre_la_meta` y `por_musculo`.
- Instrucciones del servidor y descripciones de `crear_rutina` / `editar_rutina`: revisar con `revisar_volumen` antes de guardar y, si no calza, preguntar: ajustar la rutina (con cambios concretos), ajustar las metas (`cambiar_metas`) o dejarlo así. Nunca cambiar metas sin que la persona lo pida.
- `deno check` OK; `volumenPlan` probado aparte con el catálogo.
- Pendiente: al fusionar se publica solo; puede que Claude tenga que reconectar el conector para leer las instrucciones y la herramienta nueva.

## 2026-12-16 · Claude (hilo "Definir volumen semanal de series") · Editar las metas de series por semana

- Italo: "Necesito poder editar y definir el volumen de series semanales". Las metas existían (`META`, en `ajustes.datos.metas`) pero nada permitía cambiarlas: era un faltante anotado desde el 2026-11-26.
- App: botón «Metas» en el encabezado de Volumen de la semana (Inicio) → ventana «Series por semana» con − / + por músculo, agrupados (Pierna, Espalda, Pecho, Hombros, Bíceps, Tríceps, Abdomen). Bajo 1 = sin meta. «Volver a las de partida». Se guarda al cerrar. `metasDe()` limpia lo guardado (null o 0 = sin meta) y `metasPropias()` guarda solo lo distinto de `META_BASE`.
- Arreglos de paso: el muñeco de la semana ya no se cae si se le quita la meta a pecho u hombro lateral (`lv.front`); `armar-rutina.js` deja que la meta de abdomen de la persona gane sobre su 4-6 fijo.
- Conector de IA: `ver_metas` y `cambiar_metas` (por id o nombre del músculo; 0 = sin meta; `volver_a_las_de_partida`). `ver_progreso` usa la misma limpieza. `deno check` OK.
- Probado con Chromium (Pixel 7, sin cuenta): subir pecho, quitar bíceps y poner trapecio cambia el volumen de Inicio y sobrevive a recargar; volver a las de partida deja `META_BASE`. Sin errores en consola.
- Revisión de Codex: una sincronización con la ventana abierta pisaba lo editado (ahora `cargarAjustes` no toca `META` mientras está abierta); sin ninguna meta el cumplimiento daba NaN (ahora 0%); Series pendientes se rearma al cerrar con metas nuevas (`armarComodin()`).
- Pendiente: que Italo lo pruebe en Versiones de prueba. Al fusionar, el workflow publica el conector; puede que Claude tenga que reconectarlo para ver las herramientas nuevas.

## 2026-12-16 · Claude (hilo "Permitir editar rutinas desde el conector") · Editar rutinas desde la IA

- Italo: "El conector no deja editar rutinas, necesito que sí se pueda". El conector solo tenía `crear_rutina`.
- Nueva herramienta `editar_rutina` en `supabase/functions/mcp/index.ts`: busca la rutina por nombre y cambia su nombre y/o su lista de ejercicios (la lista nueva reemplaza entera a la anterior). Cada ejercicio que sigue en la rutina hereda el slot de antes (mismo id), para que lo anotado siga unido a él. Guarda con `actualizado_en` = ahora, así gana sobre la copia del celular al sincronizar. No borra rutinas.
- Revisión de Codex: dos rutinas pueden llamarse igual. `ver_rutinas` ahora muestra el id de cada rutina y `editar_rutina` acepta el id o el nombre; si el nombre apunta a más de una, no guarda y pide el id.
- `crear_rutina` y `editar_rutina` comparten el formato de ejercicios y el armado del slot. Revisado con `deno check`.
- Pendiente: al fusionar, el workflow "Publicar conector de IA" lo publica solo. Puede que Claude tenga que reconectar el conector (o abrir un chat nuevo) para ver la herramienta nueva.
## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Cancelar sin preguntar si la rutina nueva está vacía

- Italo: si la rutina que está creando no tiene nada, Cancelar no debe pedir confirmación. `rutCancelar` pregunta solo si ya tiene ejercicios; sin ejercicios la saca al tiro.
- Probado con Chromium (Pixel 7): vacía se cancela directo; con un ejercicio pregunta y después la saca. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · La rutina nueva existe recién al aceptarla

- Italo: al cancelar, la tarjeta de la rutina nueva se veía un segundo detrás. Ahora, mientras se crea (`S.edNueva`), su tarjeta no aparece en la lista ni cuenta en "Todas" ni en el día, y `guardarTodo` no la sube a la nube. Recién al tocar Listo con al menos un ejercicio se guarda, aparece y, si se creó mirando un día, queda en ese día (`S.edNuevaDia`). Se saca `rutRecien` (el retraso de 400 ms). `quitarRutina` solo la borra de la nube si ya estaba guardada.
- Revisión de Codex: si la primera sincronización llega con el editor abierto, `cargarRutinas` rehacía `RUT` desde la nube y se perdía la rutina en creación. Ahora la conserva y deja `S.edRut` apuntando a ella.
- Probado con Chromium (Pixel 7): mientras se crea no se ve ni se guarda; cancelar no deja rastro; aceptar la guarda y la pone en el día. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Rutina nueva sin ejercicios no se guarda

- Italo: si toca "Crear rutina" y cierra sin agregar nada, la rutina no debe quedar. Ahora `edClose`, con una rutina recién creada (`S.edNueva`) que no tiene ejercicios, la saca con `quitarRutina(k)` (también de la nube). Vale para Listo, la ✕ y el gesto atrás. `rutDel` usa la misma función.
- Probado con Chromium (Pixel 7): Listo, ✕ y atrás sin ejercicios no dejan rutina; con un ejercicio sí queda; desde ¿Qué entrenas hoy? igual; editar una existente no cambia. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Ampliar base a 300 ejercicios") · Catálogo de 61 a 301 ejercicios

- Italo pidió llevar `data/ejercicios.json` a unos 300. Se sumaron 240 de free-exercise-db (sus fotos, dominio público), cada uno con `pasos`, `tecnica` y `alias` escritos desde cero en español, sin mirar ni parafrasear los textos de esa base ni de otras. Se dejaron fuera los olímpicos, strongman, estiramientos y casi todo lo de pesa rusa o balón medicinal.
- Prioridad: trapecio (9: encogimientos con barra, mancuernas, polea, máquina, Smith…), antebrazo (13: curl y extensión de muñeca, curl invertido, rodillo, pinza, paseo del granjero), lumbar (7: superman, extensiones, buenos días, peso muerto desde soportes) y aductores (5: máquina, polea, banda, sentadilla sumo, zancada lateral; free-exercise-db casi no tiene más con foto). Después se repartió entre Empuje, Tirón, Core y Tren inferior con varios equipos por patrón (ej.: remo al mentón con barra, mancuernas, polea y Smith).
- Patrones nuevos (con su nombre en `scripts/armar_catalogo.py`): `encogimiento`, `retraccion_escapular`, `remo_al_menton`, `flexion_hombro`, `rotacion_externa`, `extension_codo_arriba` (tríceps sobre la cabeza, aparte del jalón en polea), `flexion_muneca`, `extension_muneca`, `agarre`, `acarreo`, `extension_lumbar`, `aduccion_cadera`, `abduccion_cadera`, `sentadilla_sumo`, `extension_cadera`.
- Para no cambiar los planes a la medida que Italo ya vio, los 61 de partida llevan `basico: true` (en el catálogo `b: 1`): `armar-rutina.js` los ordena primero y Series pendientes castiga un poco (×0,85) los que no son básicos ni conocidos. Comparé las 360 combinaciones del armador antes y después: los ejercicios A y B son los mismos; solo se suma una C donde había dos (crunch en máquina, curl femoral de pie, press inclinado en máquina o con barra, tríceps en máquina).
- Carga: las fotos de las listas ya iban con `loading="lazy"` (con 301 ejercicios, abrir «Ver todos» pide 26 fotos). Se agregó `content-visibility: auto` a las filas de la ventana de ejercicios y de Ordena tus opciones, y `recargarRegistro` ya no hace una consulta por cada ejercicio del catálogo: lee la historia una vez y pregunta la vez anterior solo por los que tienen series. `app/catalogo.js` pesa 287 KB (42 KB comprimido).
- Probado con Chromium: «Ver todos» muestra los 301 y el buscador encuentra los nuevos. `probar_armar_rutina.cjs` y `verificar.sh`: TODO OK.
- Revisión de Codex: las dominadas nuevas (supinas, neutras, asistidas, con lastre) no aceptaban peso negativo ni guardaban el peso corporal. `esDominada` ahora reconoce las cinco.
- Pendiente: que Italo lo pruebe en Versiones de prueba antes de fusionar. El artefacto "Woodgym" no se republicó.

## 2026-12-14 · Claude (hilo "Ordenar ejercicios al agregar a un slot") · Filtro por zonas al elegir un ejercicio

- Italo pidió que al agregar un ejercicio a un slot (Editar rutina: «+ Agregar slot», «Cambiar», opción B/C; también «Agregar ejercicio a hoy») la lista use la misma estructura del filtro de ejercicios de Entrenamiento.
- La ventana «Elige un ejercicio» lleva arriba la misma fila de zonas (Empuje, Tirón, Core, Tren inferior, Ver todos) y, al tocar una zona, las fichas de sus músculos. Con una zona elegida la lista es completa y alfabética, con «También lo trabajan» al elegir un músculo (Oblicuos por `enfoque`, igual que en Entrenamiento). Sin zona queda como antes (Sugeridos arriba al agregar una opción). La fila, las fichas y la búsqueda quedan fijas arriba al bajar.
- Se reutiliza lo de Entrenamiento: `excFila()` recibe el prefijo de las acciones, y salen `exzChips()` y `exzOrden()` que usan las dos ventanas. El filtro vuelve a cero cada vez que se cierra la ventana.
- La ventana ya abría a media pantalla como mínimo y con la misma subida suave que Editar (`hojasQueEntran`), así que no hubo que tocar eso.
- Probado con Chromium en 390 × 844 (artefacto): zonas, músculos, búsqueda dentro de la zona y Cambiar → elegir, sin errores. `verificar.sh`: TODO OK.
- Pendiente: que Italo lo pruebe (Versiones de prueba → este PR o el artefacto) y diga si fusionar.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Listo abajo y Cancelar al crear

- Italo: el Listo de arriba quedaba mal y al terminar uno tiende a apretar "Eliminar rutina". Ahora Listo va abajo, bajo "+ Agregar slot", y Eliminar queda más separado. Arriba solo el título y la ✕.
- Mientras se crea una rutina (`S.edNueva`, desde "+ Crear rutina" en Entrenamiento o en ¿Qué entrenas hoy?), el título dice "Nueva rutina" y en vez de "Eliminar rutina" sale "Cancelar" (`rutCancelar`). Italo pidió que pregunte antes: primero muestra "¿Seguro que quieres cancelar?" con "Seguir creando" y "Sí, cancelar" (`S.rutCancConf`). Al tocar Listo o cerrar deja de ser nueva.
- Probado con Chromium (Pixel 7): crear y cancelar, crear y Listo, editar una existente. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Ventanas y sesión que entran suave

- Italo probó el PR 146: Editar se abría de golpe al crear una rutina. Causa: al crear, la app guarda y se redibuja al instante, y la ventana nueva (misma clase) no se animaba. Ahora `render()` anota en qué punto iba la subida de cada ventana y `hojasQueEntran` la sigue desde ahí en la ventana redibujada (solo animaciones de entrada, no las CSS de salida).
- También pidió revisar otras ventanas: "Entrenar sin rutina" (y entrar a cualquier sesión) mostraba la lista un instante y cambiaba de golpe. Ahora esa pasada por la lista va invisible (`main.app.pasando`) y la sesión aparece con `entrarVista` (aparece y sube 28 px en 320 ms; con movimiento reducido solo aparece).
- Revisadas con Chromium (Pixel 7) las ventanas ¿Qué entrenas hoy?, Crear rutina, Editar, Rutinas guiadas, Datos personales y Músculos: todas suben completas. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Crear rutina: primero la ventana, después la tarjeta

- Italo: al tocar "Crear rutina" la tarjeta nueva aparecía en la lista un instante antes de que subiera Editar, y se veía raro. Ahora `rutRecien(id)` marca la rutina nueva (`S.rutRecien`): su tarjeta va oculta (`.rut-item.recien`) mientras sube la ventana y aparece a los 400 ms, ya tapada. Si la lista estaba vacía, "Sin rutinas" o "Libre" siguen ahí hasta ese momento. Vale para "+ Crear rutina" de Entrenamiento y de ¿Qué entrenas hoy?
- Probado con Chromium (Pixel 7) con cero y una rutina, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Cero rutinas, sin "Rutina 1" de relleno

- Italo no quiere que al borrar la última rutina aparezca una "Rutina 1" vacía: si borra todas, quedan cero. Se sacó el relleno en `rutDel` y en `cargarRutinas` (también una cuenta nueva parte sin rutinas). `rutBorrable` ya no tiene excepciones. En Entrenamiento, con la lista vacía sale "Sin rutinas".
- Probado con Chromium (Pixel 7) sin rutinas: Inicio, Entrenamiento, Progreso, Cuenta, ¿Qué entrenas hoy?, Entrenar sin rutina, Crear rutina, Rutinas guiadas y recargar, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Eliminar la última rutina y sin parpadeo al abrir Editar

- Italo aclaró que el problema era con rutinas enteras: en la última no salía "Eliminar rutina". Era a propósito (siempre debía quedar otra rutina con ejercicios). Ahora `rutBorrable` deja eliminar cualquier rutina propia; si no queda ninguna, `rutDel` deja una "Rutina 1" vacía. `rutCanDel` sigue igual para la limpieza automática de rutinas vacías.
- Parpadeo al abrir Editar (Android): la ventana subía con el vidrio (desenfoque y fondo translúcido) en movimiento y las fotos esperaban sobre blanco. Ahora la hoja lleva la clase `entrando` mientras sube (sin desenfoque, fondo lleno) y las fotos esperan sobre `--surface-2`.
- Revisión de Codex en el PR 144: `S.restSlot` y `S.restPref` también se corren al sacar un slot de la sesión.
- Probado con Chromium (Pixel 7): eliminar las 4 rutinas una por una, la última deja "Rutina 1" vacía; video del abrir sin transparencia. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-14 · Claude (hilo "Arreglar eliminar ejercicios en rutina") · Eliminar slots con un entrenamiento en curso

- Italo mandó una captura de Editar rutina: al apretar Eliminar en el menú ⋯ de un slot "se pega". Causa: con un entrenamiento en curso de esa rutina, `edDel` no borraba y ponía el aviso (`S.edMsg`) arriba de la ventana, fuera de la vista, con el menú abierto igual. Lo mismo pasaba con Eliminar rutina.
- Ahora un slot sin series de hoy se puede eliminar en pleno entrenamiento: `sacarSlotDeSesion(j)` corre un lugar todo lo que la sesión guarda por número de slot (series, opción elegida, series extra, unidades, biseries, orden, guías…). Las series de la nube van por `slot_id`, así que no cambian. Si el slot ya tiene series de hoy, el menú ⋯ muestra el aviso en vez del botón (`S.edNo`). Eliminar rutina en curso muestra el aviso junto al botón (`S.rutDelNo`).
- No pude reproducir aparte "en la última no sale la opción": en Chromium el menú del último slot abre bien. Probablemente era el mismo bloqueo; queda que Italo lo confirme en la versión de prueba.
- Pendiente menor: mover slots con un entrenamiento en curso sigue bloqueado y su aviso todavía sale arriba de la ventana.
- Probado con Chromium a 360 × 760 con una sesión de ejemplo: borrar el 2º y el último slot sin series, aviso en el que tiene series, y la sesión sigue bien. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-13 · Claude (hilo "Agrupar filtro de músculos por zonas") · Días de la semana con el nombre completo

- Italo lo pidió en un comentario del artefacto de prueba: las hojas de la semana en Entrenamiento dicen LUNES, MARTES, MIÉRCOLES… en vez de LUN, MAR, MIÉ. Letra un poco más junta y que se achica en pantallas angostas para que MIÉRCOLES quepa.
- En el mismo PR, también por comentarios de Italo: en «¿Qué entrenas hoy?» las rutinas van agrupadas bajo cada día de la semana desde hoy («Hoy · Domingo», «Lunes»…; varias por día, y una rutina de varios días sale en cada uno), y las sin día al final en «Sin día». Primero lo hice como una lista con los días al lado, pero Italo lo quería con el día como título.
- También por un comentario de Italo: en la fila de zonas, Core va al medio (Tren superior, Core, Tren inferior, Ver todos) y su muñeco usa el mismo recorte que Tren superior, sin zoom, con el abdomen pintado.
- También por un comentario de Italo: el tren superior se separa en dos zonas arriba, **Empuje** (Pecho, Hombros, Tríceps; muñeco de frente) y **Tirón** (Espalda, Trapecio, Hombro posterior, Bíceps, Antebrazo; muñeco de espalda). La fila queda Empuje, Tirón, Core, Tren inferior, Ver todos, con los nombres un poco más chicos para que quepan a 360 px.
- El muñeco de Tren inferior se recorta más angosto para que no se vean las puntas de las manos (comentario de Italo).
- Muñeco con más volumen (comentario de Italo: los tonos entre 0% y 100% «pierden volumen»): en `app/muneco.js`, al preparar la imagen se calcula la distancia de cada píxel al borde de su músculo (hasta 16 px) y al pintar el tono se multiplica por 0,84 a 1,10 según esa distancia; la veta parte en 0,8 en vez de 0,55. La madera sin carga no cambia.
- Gráficos con un poco de volumen (comentario de Italo): las barras (Cumplimiento, Progreso, volumen) llevan un brillo arriba e izquierda, sombra al otro lado y una sombra corta abajo, y las curvas y barritas en SVG una sombra suave, así se despegan apenas del fondo. En los temas claros la sombra es más suave.
- En el detalle de Cumplimiento se saca la rayita bajo la semana elegida, que asomaba bajo el 0% (comentario de Italo). La semana elegida se sigue viendo por su color más fuerte.
- Después Italo pidió otra cosa para los gráficos: igual que las miniaturas. Se saca el brillo y la sombra interna (nada de 3D); barras con esquinas redondeadas y una sombra suave alrededor de todo el borde, así flotan apenas. Sin la línea de abajo del eje X en Cumplimiento (Inicio y detalle), en los gráficos de Progreso y en el de fuerza por ejercicio. Las curvas llevan la misma sombra suave.
- Probado con Chromium a 360, 390 y 412 px de ancho: ningún nombre se corta, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-12 · Claude (hilo "Agrupar filtro de músculos por zonas") · El brazo de Entrenar palpita al abrir Inicio

- Italo lo pidió en un comentario del artefacto de prueba: sin entrenamiento en curso, al llegar a Inicio el círculo del brazo del botón Entrenar palpita dos veces con un brillo suave (`llamarEntrenar`, Web Animations, ~1,4 s), y no se repite en cada redibujo, solo al llegar a Inicio. Con movimiento reducido no se anima.
- Probado con Chromium a 390 × 844: anima al abrir y al volver a Inicio, se detiene sola, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-12 · Claude (hilo "Agrupar filtro de músculos por zonas") · Play en el botón Seguir

- Italo lo pidió en un comentario del artefacto de prueba: con un entrenamiento en curso, el círculo verde del botón «Seguir» de Inicio muestra el símbolo de play en vez del brazo flexionado (sigue con los aros). Sin entrenamiento en curso sigue el brazo.
- Probado con Chromium a 390 × 844, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-12-12 · Claude (hilo "Agrupar filtro de músculos por zonas") · Aros en el botón Seguir

- Italo lo pidió en un comentario del artefacto de prueba: con una sesión en curso, el botón «Seguir» del encabezado de Inicio lleva alrededor del círculo verde los mismos aros sutiles que laten del ▶ en curso de Entrenamiento (`.emp-aro`, animación `latido`; sin animación con movimiento reducido).
- Probado con Chromium a 390 × 844, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR (#140).

## 2026-12-11 · Claude (hilo "Fijar íconos de encabezados") · íconos del encabezado listos al cambiar de pestaña

- Italo veía que la pose del encabezado aparecía un rato después de cambiar de pestaña, sobre todo la primera vez. El arreglo del 2026-12-09 solo reusaba la imagen si ya estaba en pantalla; al cambiar de pestaña la pose es otra, así que se creaba un `<img>` nuevo que esperaba la red (el service worker pregunta primero a la red, hasta 3 s) y después se decodificaba.
- `app/index.html`: al abrir la app se cargan y decodifican el logo, las tres poses y las letras de la marca (`ICONOS_FIJOS`, más `<link rel="preload">` en el `<head>`). `render()` llama a `usarIconosFijos()`, que cambia cada `img[data-fija]` por el mismo nodo ya decodificado (copia clases y medidas). Reemplaza el `Map` de `fijas` anterior.
- `app/sw.js`: los archivos de `iconos/` que están en `BASE` se entregan al tiro desde la copia guardada y se actualizan por detrás (`iconoAlTiro`).
- `scripts/artefacto/armar.py`: quita los `<link rel="preload">` (en el artefacto las imágenes van dentro).
- Probado con Chromium a 390 px: en el mismo instante del toque, la imagen de Entrenamiento, Progreso, Cuenta e Inicio ya está cargada. `verificar.sh`: TODO OK.
- Pendiente: que Italo lo pruebe en su celular. Commit: el de este PR.

## 2026-12-11 · Claude (hilo "Agrupar filtro de músculos por zonas") · Filtro de ejercicios por zonas

- Idea de Italo y Franco (con capturas de otra app como referencia del patrón, sin copiar imágenes): arriba en Entrenamiento, en vez de 8 muñecos (Pecho, Espalda, Pierna, Hombros, Bíceps, Tríceps, Abdomen, Todos), van **Tren superior, Tren inferior, Core y Ver todos** (este último sin muñeco, con un ícono de cuadritos; por pedido de Italo abre una hoja con todas las zonas y sus músculos, igual que la foto, y abajo «Ver los N ejercicios»).
- Tocar una zona abre una hoja con sus músculos en tarjetas de 2 columnas (muñeco chico en un círculo, músculo en rojo) y abajo "Ver los N ejercicios". El tren superior va separado en **Empuje** (Pecho, Hombros, Tríceps) y **Jalón** (Espalda, Trapecio, Hombro posterior, Bíceps, Antebrazo). Tren inferior: Cuádriceps, Isquios y glúteos, Aductores, Pantorrillas. Core: Abdomen, Oblicuos y Lumbar. Oblicuos lo pidió Italo: como el muñeco y el conteo no los separan (cuentan como abdomen), se agregó el campo opcional `enfoque` en `data/ejercicios.json` (en el catálogo, `enf`) y 4 ejercicios nuevos de abdomen con enfoque oblicuos (Pallof press, Leñador en polea, Inclinación lateral con mancuerna, Plancha lateral), con fotos de free-exercise-db y pasos escritos desde cero. Patrones nuevos: `anti_rotacion`, `rotacion_tronco`, `flexion_lateral`.
- Tocar un músculo abre la ventana de ejercicios: arriba quedan las 4 zonas (marca la elegida) y debajo fichas con los músculos de esa zona (Todo, Pecho, Hombros…) para cambiar sin volver. Con un músculo elegido, primero van los ejercicios donde es principal y abajo "También lo trabajan" (donde es secundario), porque Lumbar, Trapecio, Aductores y Antebrazo casi no tienen ejercicios propios. Volver desde la lista regresa a la hoja de la zona.
- `EXC_GRUPOS` sigue igual: lo usa el foco de Armar rutina. Se sacó `excOrden` (ordenaba la fila por lo más entrenado; con 3 zonas fijas no hace falta).
- Probado con Chromium a 390 × 844 en el artefacto: las 3 zonas, Tríceps, Lumbar y volver, sin errores de JavaScript. `verificar.sh`: TODO OK.
- También pedido por Italo: todas las ventanas (`.sheet`) abren por lo menos a media pantalla, aunque tengan poco (regla CSS al final del estilo). En la hoja de una zona, «Ver los N ejercicios» queda abajo.
- Italo lo probó y dijo "fusiona" (2026-12-11). Me saqué de "En curso". Commit: el de este PR (#138).

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Llegada y salida en sesiones anteriores

- Italo pidió poder corregir también la llegada y la salida de sesiones ya guardadas: en Cuenta → Sesiones anteriores, cada sesión muestra Llegada y Salida (editables, se guardan como `inicio` y `fin`) y la duración.
- Sale encima de la rama del PR 129 (arreglos del cronómetro), que sigue sin fusionar.

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Arreglos de llegada y salida

- Revisión de Codex sobre el PR 128 (ya fusionado): "Cambiar" en "¿Terminar…?" abría el editor de horas debajo de la confirmación; ahora la confirmación se esconde mientras se editan y vuelve al guardar o cancelar. Una sesión que se cierra sola tras 12 h respeta la salida corregida.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Encabezados compactos en Entrenamiento, Progreso y Cuenta

- Franco encontró que los encabezados de las otras pestañas metían ruido y ocupaban mucho espacio.
- `cabeceraPestana()` ahora arma `header.top.cab-pestana`: la misma barra fija de vidrio de Inicio (57 px, se achica al bajar con `--hp`), pose de 32 px y título de 22 px, sin bajada. Ver `DECISIONES.md` › Encabezados compactos.
- Probado con Chromium en 390 × 844: Inicio, Entrenamiento, Progreso y Cuenta miden 57 px; sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Botón Entrenar en píldora de vidrio

- Franco encontró genérico el botón "▶ Entrenar" de Inicio y lo pidió redondo, más de vidrio y mínimo.
- CSS en `app/index.html` (solo `.top .btn.emp-btn`): píldora de 38 px de alto, relleno translúcido con degradado de luz, borde fino, brillo arriba y sombra suave; en vez del ▶ va un brazo flexionado (ícono `biceps-flexed` de Lucide, licencia ISC; Franco lo pidió para que se entienda que es para entrenar) en un círculo de 28 px del color del tema (verde en "Seguir"); zona de toque de 46 px; se achica al apretar. Sin `backdrop-filter` (el encabezado ya desenfoca). Valores propios para Roble claro y Fresno.
- Probado con Chromium en 390 × 844 en Roble oscuro (Entrenar y Seguir), Roble claro y Carbón; sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Publicar con reintento

- El 10 y 11 de diciembre, 7 de 40 publicaciones fallaron con "No artifacts named github-pages-N were found": el archivo sí se subía, pero GitHub todavía no lo veía cuando `deploy-pages` lo buscaba. Hubo que relanzarlas a mano (también la del PR #132).
- `.github/workflows/publicar.yml`: espera 10 s antes de publicar y, si falla, reintenta a los 30 s y a los 60 s más (`continue-on-error` en los dos primeros intentos). La URL del entorno toma la del intento que funcionó.
- El PR #132 quedó en producción el 2026-12-11 (`d985e9a`) y Franco confirmó que la app instalada en su iPhone se actualizó. Pendiente: Italo en Android.

## 2026-12-11 · Claude (Franco, desde la VM franai) · La app instalada se actualiza sola

- Franco quiere que la app instalada (PWA) se actualice junto con la web, sin reinstalarla.
- Cómo estaba: el service worker ya pedía primero a la red, pero (1) GitHub Pages manda `Cache-Control: max-age=600`, así que el navegador podía entregar su copia vieja hasta 10 minutos; y (2) en el iPhone la app instalada no se recarga al volver de segundo plano, así que seguía con el código viejo hasta cerrarla del todo.
- Arreglo: `sw.js` pide con `cache: 'no-cache'` (si no cambió, 304). En `index.html`, al volver a la pantalla y cada 30 min se llama `reg.update()`; con `controllerchange` (solo si ya había una versión antes) se recarga sola si estaba en segundo plano o no se está escribiendo, y si se está escribiendo aparece un aviso con "Actualizar". La sesión en curso (`gym-sesion-*` en localStorage) y la vista (`gym-vista`) se recuperan al recargar.
- Probado con Chromium contra un servidor local armado con `armar_sitio.py` (SIN_PR=1): versión aaaaaaa → se publicó bbbbbbb → la app se recargó sola en bbbbbbb. Con una casilla en foco: no recargó, salió el aviso, y "Actualizar" la llevó a la versión nueva. `verificar.sh`: TODO OK.
- Ojo: la primera vez después de fusionar, la app instalada todavía tiene el service worker viejo (sin este código); se actualiza al abrirla con señal y desde ahí ya se actualiza sola.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Logo de Inicio: WOODGYM en mayúsculas, más chico

- Franco mandó una imagen de marca (muñeco y WOODGYM con la G y la M cortadas) y pidió que el logo de Inicio sea así y ocupe menos.
- Las letras se recortaron de su imagen como máscaras con transparencia (`app/iconos/marca-wood.png` 454 × 96 y `marca-gym.png` 310 × 96); el CSS las pinta con `--ink` y `--marca-ambar`, así cambian con el tema. El nombre sigue en el `h1` para lectores de pantalla. El muñeco baja de 56 a 38 px y el encabezado de 75 a 57 px. Se agregaron al service worker (`sw.js`) y al artefacto (`armar.py`). La imagen original quedó en `disenos/nombre/`.
- Probado con Chromium en 390 × 844 en Roble oscuro, Roble claro y Carbón; sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Volver y cerrar en todas las pantallas

- Franco pidió que todas las secciones, subsecciones y cuadros se puedan cerrar o volver: había errores por no tener botón.
- Revisión de las 30 ventanas (`sheet-bg`) de `app/index.html`: dos no tenían ningún botón para cerrarse ("¿Qué entrenas hoy?" y la ficha de un ejercicio); el resto se cerraba con un botón al pie (Listo, Entendido, Cancelar), muchas veces abajo de todo. Además, una rutina abierta no tenía cómo volver a la lista de rutinas (solo con el gesto atrás) y Entrar o crear cuenta no tenía cómo volver a la app.
- Arreglos: `ponerCerrar()` (después de cada `render()`) agrega un ✕ fijo arriba a la derecha en toda ventana que no traiga su ‹ Volver o su ✕; hace lo mismo que tocar afuera. ‹ en el encabezado de una rutina abierta (`home`). ‹ en Entrar o crear cuenta cuando se llegó desde Cuenta (`lgVolver`). Ver `DECISIONES.md` › Siempre se puede volver.
- Probado con Chromium en 390 × 844: ¿Qué entrenas hoy?, ventana de ejercicios, ficha de un ejercicio, Opciones de diseño, Datos personales, una sesión anterior, Rutinas guiadas, detalle de músculos, Progreso › Por músculo, una rutina abierta y Entrar o crear cuenta: todas abren y se cierran o vuelven con su botón, sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Bíceps y Tríceps por separado; los PR #133 y #134 entran al #132

- Franco pidió separar Brazos en Bíceps y Tríceps en el volumen de Inicio y en los ejercicios de Entrenamiento. `GRUPOS_MUS` y `EXC_GRUPOS` tienen ahora Bíceps (`bi` y `ante`) y Tríceps (`tri`, muñeco de espalda); eso también cambia el cumplimiento por grupo de Progreso y el nombre sugerido de una rutina sin nombre. El foco de Armar rutina sigue con Brazos junto (`FOCO_GRUPOS`), porque así lo entiende `ArmarRutina`.
- La fila de muñecos pasa a 8 (se reparte sola con `grid-auto-flow: column`); los nombres van un poco más juntos y no se cortan en 360, 390 ni 412 px.
- Franco no veía el vidrio en el PR #134 porque salía de `main`. Se juntaron los tres: las ramas de #133 (Volver) y #134 (volumen) se fusionaron en la del #132, que ahora tiene todo; #133 y #134 se cierran.
- Probado con Chromium: volumen con Bíceps 4/8 y Tríceps 7/8, ventana de ejercicios filtrada por Bíceps (3 curls) y Tríceps (3 ejercicios), Volver, sin errores. `verificar.sh`: TODO OK.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Volumen de la semana en Inicio

- Franco pidió ver en Inicio cuánto volumen lleva en la semana y cuánto le falta por grupo muscular, para repartir lo que queda de semana.
- `volumenSemana()` en `app/index.html`, dentro de Músculos de la semana (no cambia el orden de Inicio): usa `musSemana()` de la semana actual y agrupa con `GRUPOS_MUS`. Ver `DECISIONES.md` › Orden de Inicio.
- Probado con Chromium en 390 × 844 y 412 × 915 con los datos de ejemplo (Faltan 50,5 series, 3 días, unas 17 por día); tocar una fila abre el detalle por músculo. Sin errores de JavaScript. `verificar.sh`: TODO OK.
- Pendiente: Abdomen no sale porque no tiene meta en `META_BASE`. Commit: el de este PR.
## 2026-12-11 · Claude (Franco, desde la VM franai) · Botón Volver en la ventana de ejercicios

- Franco no podía salir de la ventana de ejercicios (la que se abre al tocar un grupo muscular en Entrenamiento) en el iPhone: ocupa toda la pantalla y solo se cerraba con el gesto atrás, que no siempre existe (app instalada en iPhone).
- Arreglo en `app/index.html`: arriba de la ventana va una fila con "‹ Volver" (44 px de alto, cierra con `exTodosCerrar`) y el título "Ejercicios". La animación de los muñecos al abrir sigue igual.
- Probado con Chromium en 390 × 844: abre desde Pecho, Volver la cierra, sin errores. `verificar.sh`: TODO OK. Commit: el de este PR.
## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 5: los 5 temas y el contraste

- Revisados Roble oscuro, Roble claro, Fresno claro, Verde bosque y Carbón en Inicio, Progreso, Cuenta, Entrenamiento y la sesión, con capturas a 390 × 844 y la regla de contraste de axe-core, más un cálculo propio sobre los paneles de vidrio (axe se salta los fondos translúcidos).
- Hallazgos: en los temas claros el ámbar (`--warn` #D2690C) quedaba en 2,9:1 y el verde (`--ok` #1D8048) en 4,0:1 sobre los paneles; "Unir en biserie" y "Agregar ejercicio" iban al 70 % de opacidad (3,2:1 en Fresno).
- Arreglo: en Roble claro y Fresno, `--warn` #9A4E08 (4,9:1) y `--ok` #17693B (5,4:1); los botones entre ejercicios a opacidad completa. Después: 0 fallas de contraste en los 5 temas y sin errores de JavaScript. `verificar.sh`: TODO OK.
- Con esto terminan las 5 fases del vidrio (PR #132). Me saqué de "En curso". Pendiente: probarlo en Safari del iPhone y en Android antes de fusionar. Commit: el de este PR.

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 4: letra legible y zonas de toque

- Letra: el texto que se lee o se toca va a 12 px como mínimo (Agregar serie, Drop set, Unir en biserie, descanso, pestañas, etc.); etiquetas y fichas chicas a 11 px; rótulos de gráficos y del calendario a 10 px (antes 8,5 a 11,5).
- Toque: Agregar serie y Drop set de 40 px de alto; Unir en biserie de 36; ajustes de descanso de 34; borrar serie de 40; cerrar "Por recuperar" de 44; kg/lb más alto. Pausa y detener del cronómetro: 24 px a la vista y 36 px al dedo (están pegados, no da para 44). La ⓘ, el ícono de prioridad y el ⓘ de las fotos tienen un área invisible alrededor que no cambia el dibujo.
- Probado con Chromium en 390 × 844 y 412 × 915: Inicio, Progreso (con el detalle de fuerza), Cuenta, Entrenamiento y la sesión, sin errores de JavaScript. Medido: pausa y detener de 36 × 36, Agregar serie de 40 de alto. `verificar.sh`: TODO OK.
- Pendiente: fase 5 (temas y contraste). Commit: el de este PR (#132).

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 3: Entrenamiento y la sesión

- Entrenamiento: la fila de grupos musculares, la lista de rutinas del día y "Por recuperar" son paneles de vidrio; las 8 hojas de la semana son de vidrio con esquinas de 12 px (conservan el aro de calendario y el borde punteado de los días vacíos) y el día elegido lleva un degradado del color del tema. Los botones redondos de editar y empezar son de vidrio y se achican al apretarlos. Las hojas de la semana no se achican, porque sobre ellas se arrastran rutinas.
- Sesión: cada ejercicio es un panel de vidrio (`main.app > .card`); el ejercicio en curso lleva el borde teñido y las biseries el borde del color del tema. Las opciones A/B/C, la tabla de series, las casillas (mínimo 40 px de alto), el check y el selector kg/lb tienen esquinas redondas y relleno translúcido. Las opciones y el check se achican al apretarlos; el arrastre de opciones sigue igual (la clase `dragging` quita la transición).
- Sin `backdrop-filter` en nada de esto: la sesión tiene hasta ~30 filas y fotos.
- Probado con Chromium en 390 × 844 y 412 × 915 (Roble oscuro) y Roble claro: Entrenamiento y la sesión de Pierna, sin errores de JavaScript. `verificar.sh`: TODO OK.
- Pendiente: fases 4 y 5. Commit: el de este PR (#132).

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 2: paneles en Inicio, Progreso y Cuenta

- Cada sección de Inicio y Progreso (`.inicio-seccion`) y cada bloque de Cuenta (`.cuenta > .card`) es un panel de vidrio: relleno translúcido con un degradado de luz, borde de luz, brillo arriba, sombra suave y esquinas de 16 px. Sin `backdrop-filter`, como se decidió (no cuesta al deslizar). Valores propios para Roble claro y Fresno, y para Verde bosque y Carbón.
- Los resúmenes que se tocan (Cumplimiento, filas de Progreso y de Cuenta) se achican un poco al apretarlos.
- Probado con Chromium en 390 × 844, Roble oscuro y Roble claro: Inicio, Progreso y Cuenta, sin errores de JavaScript. `verificar.sh`: TODO OK.
- Pendiente: fases 3 a 5. Commit: el de este PR (#132).

## 2026-12-11 · Claude (Franco, desde la VM franai) · Vidrio, fase 1: barras, ventanas y botones

- Franco pidió llevar la app a glassmorphism. Antes se hizo una auditoría con las skills de Emil Kowalski y UI/UX Pro Max sobre capturas de la versión de revisión a 390 px. Hallazgos: la app es plana (todo sobre la veta con líneas finas), el vidrio de los botones era de 6 px y no se notaba, no había respuesta al apretar, las ventanas no tenían entrada y salían con ease-in, 3 familias de letra más Georgia en un título, 70 reglas con letra bajo 12 px, 12 radios distintos, zonas táctiles de 16 a 32 px y el violeta de "Pendiente" como único color frío.
- Franco decidió (ver `DECISIONES.md` › Vidrio): esquinas redondas (cambia las rectas de Italo del 2026-12-05), título en sans y pendientes en ámbar. Pidió cuidar las medidas de Android (Italo) y de iPhone (Franco).
- Fase 1, en `app/index.html`: variables de vidrio y de radios (con valores propios para Roble claro y Fresno); la barra de arriba de la sesión, la de pestañas y las ventanas son de vidrio con desenfoque real; ventanas con esquinas de 22 px; las ventanas nuevas suben desde abajo (`hojasQueEntran` en `render()`, solo las que no estaban antes, para que no se repita en cada toque) y se cierran con una curva rápida; botones y pestañas se achican al apretar (sin movimiento si el sistema pide reducirlo); plan B sin `backdrop-filter`; series pendientes en ámbar; título de músculos en la letra de los títulos. Después, a pedido de Franco: la barra de pestañas flota redonda en vidrio neutro (antes café rojizo, y el vidrio subía el rojo de las fotos que pasan por detrás).
- Probado con Chromium en 390 × 844 y 412 × 915 (Roble oscuro y Roble claro): la sesión, Opciones de diseño y Cumplimiento. La entrada de la ventana corre una vez y no se repite al tocar dentro. `verificar.sh`: TODO OK. Safari del iPhone no se pudo probar en la VM: revisarlo en la versión de prueba del PR.
- Pendiente: fases 2 a 5 (en "Pendientes abiertos"). Commit: el de este PR.

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Corregir llegada y salida del cronómetro

- Comentario de Italo en el artefacto ("modificar el tiempo cuando se me olvida pararlo, el tiempo de llegada y salida"): tocar el cronómetro de la sesión abre "Llegada y salida" con dos horas. La llegada mueve el inicio (y el `inicio` de la sesión guardada); la salida detiene el cronómetro en esa hora y al terminar se guarda como `fin`. La hoja de "¿Terminar…?" muestra llegada y salida con "Cambiar".
- Además (Italo aprobó; la ubicación no sirve porque una app web no puede seguirla en segundo plano): si pasan 30 min sin registrar series con el cronómetro corriendo, la app pregunta "¿Saliste a las HH:MM?" (última serie + 5 min), con "Sí, terminar a esa hora", "Otra hora" y "Sigo entrenando". Una sesión que se cierra sola tras 12 h se guarda con fin = última serie + 5 min.
- Pendiente: ok de Italo para fusionar.

## 2026-12-11 · Claude (hilo "Agregar botón para empezar entrenamiento") · Sugeridos al agregar una opción

- Comentario de Italo en el artefacto ("al querer agregar, que me ofrezca autocompletar"): al tocar "Agregar opción B/C" en la sesión, arriba salen 3 "Sugeridos" (los que mejor reemplazan a la opción A: mismo músculo y patrón), que se agregan con un toque; abajo "Todos". Se quitó el texto explicativo "Arriba salen los que…".
- Pendiente: ok de Italo para fusionar.

## 2026-12-10 · Claude (hilo "Ordenar rutinas por día de la semana") · Sacar rutinas arrastrando fuera del calendario

- Italo (comentario en el artefacto): "si quiero sacar una rutina de un día, quiero poder hacerlo arrastrando el mono pa' afuera del calendario". Ahora, al soltar fuera de las hojas el muñeco de un día, se sacan todas las rutinas de ese día; al soltar un nombre, solo esa. Mientras se arrastra fuera, la etiqueta se pone roja con una ✕. Las Series pendientes no se sacan de la semana (soltarlas fuera no hace nada).
- Pendiente: que Italo lo pruebe y apruebe el PR.
- Commit: el de este PR.

## 2026-12-10 · Claude (hilo "Ordenar rutinas por día de la semana") · Semana de rutinas tipo calendario

- Italo mandó una imagen de 7 íconos de calendario (LUN–DOM) y uno de calendario completo, y pidió ordenar las rutinas en la semana y arrastrarlas de un día a otro, con un acceso a todas.
- En Entrenamiento, bajo "Rutinas": 8 hojas de calendario (4 × 2). Cada día muestra el nombre de sus rutinas; hoy va con el borde del color del tema. Tocar un día muestra sus rutinas abajo; "Todas" muestra la lista completa con los días de cada una ("· Vie, Dom").
- Arrastrar: mantener apretado el nombre en un día y soltarlo en otro (se mueve); o mantener apretada una rutina de la lista y soltarla sobre un día (desde un día se mueve, desde Todas se agrega). Soltar en "Todas" la saca del día. Sin arrastrar: al abrir una rutina, botones L M M J V S D.
- Se guarda en `ajustes.datos.semana` (sin tocar la base). "¿Qué entrenas hoy?" muestra primero las de hoy. Una rutina nueva creada mirando un día queda en ese día. Datos de ejemplo: Lun, Mié y Vie con las 3 rutinas.
- Es un plan flexible: no vuelve la rotación ni "Te toca" (DECISIONES "Sin días numerados"); día vacío = "Libre".
- Italo (comentario en el artefacto): "quítale protagonismo al día, déjalo más chico, arribita". El nombre del día ahora es chico, gris y pegado arriba de la hoja (hoy sigue en el color del tema).
- Italo (comentario): "deja los días ordenados en 2 columnas". Ahora van como en su imagen: LUN–JUE a la izquierda, VIE–DOM y Todas a la derecha; las hojas son más anchas y bajas.
- Italo (comentario): "dale más altura a los días". Las hojas ahora miden al menos 92 px de alto (antes 54).
- Italo (comentario): "que dentro del calendario se vea el muñeco, por el lado principal". Cada día con rutinas muestra el muñeco del lado que más trabajan sus rutinas (frente o espalda, `semFig`), con los músculos en rojo, a la izquierda de los nombres.
- Italo (comentario): "2 columnas dentro del día, el muñeco y abajo el nombre de la rutina, 2 rutinas por día". Cada día muestra hasta 2 rutinas lado a lado, cada una con su muñeco (lado principal) y el nombre abajo; si hay más, "+N". Se arrastra tomando el muñeco o el nombre.
- Italo (comentario): "el por recuperar se debe incluir en un día, el último de la semana". El Comodín ya no va en la sección aparte "Por recuperar": aparece dentro del domingo (con su muñeco y el nombre en un borde punteado, no se arrastra) y en la lista del domingo. No sale en "Todas" porque no es una rutina guardada. Si está en curso, se ve en el día que estés mirando.
- Italo (comentario): el muñeco "queda muy flotando" y con más de 2 rutinas "queda raro". Ahora cada día tiene un solo muñeco con los músculos de todas sus rutinas, apoyado en el borde de abajo a la izquierda (los pies se cortan en el borde), y los nombres en lista a la derecha (hasta 3, luego "+N rutinas más").
- Italo (comentario): el Comodín "lo tengo que poder mover". Parte en domingo y se arrastra a otro día como las demás (o con L M M J V S D al abrirlo; ahí se elige un solo día). Soltarlo en "Todas" no hace nada: siempre está en algún día. Se guarda en `ajustes.datos.semanaComodin`.
- Italo (comentario): "déjalo en 4x2 para ver cómo se ve". Prueba en 4 columnas × 2 filas (clase `.sem.c4`): nombres arriba y el muñeco apoyado abajo al centro. El diseño en 2 columnas sigue en el CSS; para volver basta sacar `c4`. Falta que Italo elija cuál queda.
- Italo (comentario): "opaca los vacíos, ponle punteado". Los días sin rutinas van con borde punteado, sin fondo y más transparentes (menos si es hoy o el elegido).
- Italo (comentario): "si agarro el muñeco, que igual pueda arrastrar las rutinas". Mantener apretado el muñeco de un día lleva todas sus rutinas (y el Comodín, si está ahí) a otro día; soltarlo en "Todas" saca del día las rutinas (el Comodín se queda).
- Italo (comentario): "mejor no opaques los vacíos; que se opaquen levemente todos menos el seleccionado". Los vacíos solo llevan borde punteado; todas las hojas quedan un poco atenuadas salvo la elegida.
- Italo (comentario): en vez de "Comodín", que se llame "Series pendientes" o parecido. En pantalla ahora dice **Series pendientes** (las sesiones ya guardadas como "Comodín" conservan su nombre en el historial).
- Se trajo `main` al día (PR 121 de ChatGPT, sesión guiada); el único choque fue la bitácora.
- Italo (comentario): "saca las fechas, nada que ver ahí". Las tarjetas de rutina en Entrenamiento ya no muestran la fecha de la última vez.
- Se trajo `main` al día otra vez (PR 122, «Ordena tus opciones», y PR 124, Comentarios compactos); el único choque fue la bitácora.
- Italo pidió fusionar tal como está en el artefacto: queda en 4 × 2. Se sacó la línea de "En curso".
- Commit: el de este PR.

## 2026-12-10 · Claude (hilo "Actualizar artefacto") · Comentarios de Cuenta más compacto

- Comentario de Italo en el artefacto ("Esto que se compacte"): la tarjeta Comentarios de Cuenta pasa de dos filas altas a dos botones lado a lado (Dejar comentario / Mis comentarios o Ver comentarios). Baja de ~147 a ~99 px.
- Pendiente: nada.

## 2026-12-10 · Claude (hilo "Agregar botón para empezar entrenamiento") · Rehace «Ordena tus opciones»

- Comentario de Italo en el artefacto: la hoja ahora muestra arriba, fija, las opciones del slot (se reordenan arrastrando la manilla de 3 rayas) y abajo todos los demás ejercicios, primero los relacionados (mismo músculo o patrón).
- Arrastrar uno de abajo hacia arriba lo pone en esa posición y saca a la última opción. Tocar uno de abajo pregunta a cuál reemplaza. Tocar una opción de arriba ofrece todo: otra opción actual (intercambian posición) u otro ejercicio (la reemplaza).
- Después (más comentarios de Italo): botón «Cancelar»; tocar una fila abre un detalle compacto con fotos y «Cambiar ejercicio» o «Agregar»; atrás vuelve al primer paso; en la sesión, mantener apretada una opción A/B/C la mueve.
- Pendiente: que Italo lo pruebe y apruebe el PR. Rama `claude/ordena-opciones-17969344985762`.

## 2026-12-10 · ChatGPT · Sesión guiada

- A pedido de Italo, el PR #121 incluye «Guíame en esta sesión» como vista opcional. Presenta un ejercicio y una serie a la vez, muestra el equipo y la preparación del catálogo, y deja cambiar a una alternativa antes de la primera serie.
- La carga se prueba contra las repeticiones objetivo; las pruebas no se registran. La vista guiada usa el mismo registro de series, descanso e historial. Cambiar de vista conserva el avance.
- Verificado como invitado en vista móvil de 360 px, desde crear el plan hasta terminar la sesión, incluyendo recargar y cambiar de vista. Pendiente: probar en un teléfono real. Commit: el de este PR.

## 2026-12-10 · ChatGPT · Armador y primera carga

- «Rutinas guiadas» separa elegir preferencias, ver el plan y guardarlo; conserva el acceso a los planes listos.
- El foco compite con una referencia equilibrada y la vista previa indica si aumenta el trabajo en cada zona. El cálculo respeta los minutos estimados por sesión y cada ejercicio muestra las alternativas disponibles.
- «Elegir peso inicial» usa el objetivo de repeticiones de la rutina, conserva la carga de prueba al ajustar y la aplica sin registrar series automáticamente. Se conserva la opción de introducir una carga conocida.
- Se probó el flujo como invitado a 360 px (guardar plan, probar carga, registrar serie y asistencia en dominadas), además de 1305 combinaciones del armador. Pendiente: prueba en el teléfono de Italo desde la vista previa. Commit: el de este PR.

## 2026-12-10 · Claude (hilo "Traer cambios de ChatGPT a la app") · Botón «Agregar peso corporal» más chico

- Revisé lo que Codex fusionó el 2026-12-09 (PR 111 a 115) junto con los PR 109, 110 y 117: convive bien, `verificar.sh` en TODO OK. Artefacto Woodgym republicado con main.
- Italo (comentario en el artefacto): el botón «Agregar peso corporal» de dominadas, más delgado y menos largo, centrado. Ahora mide 34 px de alto y llega hasta la «t» de «Última vez» (ancho total menos 40 px) 
- Italo: al tocarlo, la ventana de Datos personales quedaba bajo el teclado. Ahora las ventanas (`.sheet-bg`) se apoyan sobre el teclado usando `visualViewport` (variables `--teclado` y `--teclado-arriba`) y se deslizan si no caben. Como en el artefacto el teclado igual la tapaba, Datos personales (que abre con el teclado) ahora se abre arriba (`.sheet-arriba`).
- Italo: al guardar peso y altura fuera de Cuenta, aparece un aviso breve: «Puedes cambiarlos cuando quieras en Cuenta → Datos personales» (`avisoBreve`).
- Italo: «Tu peso registrado» en dominadas ahora es un botón que abre Datos personales (`.peso-registrado`).
- Italo: «Elegir peso inicial» (de Codex) queda igual que «Agregar peso corporal»: delgado, centrado y hasta la «t» de «Última vez».(clase `.peso-corporal-entrada`).
- Commit: el de este PR.

## 2026-12-10 · Claude (hilo "Evitar que el teclado se cierre al registrar") · Fondo blanco en el artefacto

- Italo (comentario en el artefacto): "¿Por qué el fondo está blanco?". Desde el PR 112 la app pone el fondo en `<html>` y deja el `body` sin fondo; el visor de artefactos pinta el `body` de blanco y lo tapaba. `scripts/artefacto/armar.py` ahora agrega `body{background:transparent}` (solo en el artefacto; la app publicada no cambia). Artefacto republicado.
- Además el visor pone `data-theme="light"/"dark"` en `<html>` según el modo de claude.ai, el mismo atributo de los temas de la app: con claude.ai en claro el artefacto salía en Roble claro. En el artefacto, `armar.py` renombra el atributo a `data-tema`. woodgym.fit no cambia.
- Commit: el de este PR.

## 2026-12-10 · Claude (hilo "Evitar que el teclado se cierre al registrar") · El teclado sigue abierto al pasar de casilla

- Italo (comentario en el artefacto): al cambiar el peso de una serie y tocar otra casilla, el teclado se cerraba y había que volver a tocarla. El `change` de la primera casilla redibujaba toda la pantalla y borraba la casilla que recibía el foco.
- Ahora, si el foco pasa a otra casilla de serie (peso, reps, RIR o bajada), el valor se guarda igual pero no se redibuja (`renderTrasCasilla`); se redibuja cuando el foco sale de las casillas o al tocar un botón. No se vuelve a enfocar a la fuerza porque en iPhone un `focus()` fuera del toque no reabre el teclado. Además, si algo redibuja con una casilla activa (por ejemplo al sincronizar), `render()` devuelve el foco y el cursor a la misma casilla.
- Reemplaza el PR 116 (mismo arreglo, pero redibujaba y volvía a enfocar).
- Pendiente: que Italo lo pruebe en el celular en `pr/N/`.
- Commit: el de este PR.

## 2026-12-09 · Codex · integración de la guía de peso inicial

- Se verifica el flujo en pantalla de celular. En dominadas la guía admite peso corporal, asistencia y lastre con los mismos signos que el registro.
- Italo aprobó fusionar el PR #111.

## 2026-12-09 · Codex · Guía para elegir el peso inicial

- En la sesión, al abrir un ejercicio sin historial, aparece «Elegir peso inicial». Permite indicar una carga conocida o ajustar una carga de prueba según cómo se sintió el movimiento.
- La carga elegida rellena la primera serie y se recuerda por ejercicio durante la sesión. Las pruebas no cuentan como series. La carga llega al historial al registrar la serie.
- Pendiente: revisión del flujo en celular. Commit: el de este PR.

## 2026-12-09 · Codex · rutinas base a la medida

- Rutinas base arma un plan según días, minutos, objetivo y hasta dos zonas de foco. Los planes listos siguen disponibles en la misma ventana.
- Italo aprobó fusionar el PR #109.

## 2026-12-09 · Codex · comparación contra sesiones de ejemplo

- Con las sesiones de ejemplo activas, «Última vez» puede usar una sesión de ejemplo previa si el ejercicio todavía no tiene historial propio. Si hay una sesión real, se compara contra ella.
- En la rama `codex/comparacion-sesiones-ejemplo`.

## 2026-12-09 · Codex · peso corporal en dominadas

- Cuenta incorpora Datos personales con peso y altura. Se pide peso en el registro por correo y al volver del primer ingreso con una cuenta nueva de Google.
- Dominadas usa cero para peso corporal y admite lastre y asistencia. Las nuevas series guardan el peso corporal de ese momento. La sincronización conserva el ajuste negativo con el esquema actual de Supabase.
- En la rama `codex/dominadas-peso-corporal`.

## 2026-12-09 · Codex · acceso a Entrenar sin rutina desde Entrenamiento

- Se agrega el botón al pie de Entrenamiento, encima de Crear rutina y Rutinas base. Comparte la acción y el diseño del acceso que ya existe en Inicio.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-09 · Codex · fondo en el borde inferior

- El fondo del borde inferior y las barras web siguen el tema activo. Se iguala el color de Roble claro en la barra y el metadato.
- Las instalaciones Android que toman el color de la franja del sistema del manifiesto reciben un respaldo Carbón. La barra nativa puede conservar el color de instalación hasta que Chrome actualice el manifiesto.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Reescribir textos de ejercicios propios") · Textos propios, fuera openGym

- Italo: el repo sigue público por ahora, pero los textos de openGym (AGPL-3.0) se cambian ya para poder pasarlo a privado sin problemas.
- `data/ejercicios.json`: nuevo campo `pasos` (4 pasos de cómo se hace, escritos desde cero en español de Chile) para los 57 ejercicios; se sacó `og_id`. La `tecnica` (consejo clave) ya era propia y sigue igual.
- Borrados `data/fuentes/opengym/` (biblioteca, AGPL y MIT) y `scripts/importar_opengym.py`. `armar_catalogo.py` toma los pasos de `data/`; `validar_datos.py` exige que cada ejercicio tenga pasos.
- Actualizados `DECISIONES.md` (reemplaza "openGym: solo el texto"), `AGENTS.md`, `MAPA.md`, `README.md`, `data/fuentes/LEEME.md`, `docs/fuentes-de-datos.md` y `docs/seguridad.md`.
- Ojo: el texto viejo sigue en el historial de git (no se reescribe historia); no se publica ni se usa.
- Pendiente: Italo revisa los textos en la versión de prueba del PR. Las fotos siguen siendo de free-exercise-db.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Proteger el repo y la app") · Revisión de seguridad

- Revisados: secretos en todo el historial (ninguno), RLS de todas las tablas (bien), regla "Proteger main" (bien), versiones `pr/N/` (no publican forks), conector de IA (sin clave secreta).
- Problema: `SUPABASE_ACCESS_TOKEN` estaba en los secretos del repo, que cualquier rama puede leer con un flujo nuevo. `desplegar-conector.yml` ahora usa el environment `supabase`; falta que Italo cree el environment (solo `main`), le ponga el secreto y lo borre de los del repo. Mientras tanto sigue funcionando con el del repo.
- Nuevo `docs/seguridad.md` con las reglas y el estado. Plan completo en el doc "Woodgym: seguridad del repo y la app".
- Pendiente: pasos de Italo (ver Pendientes abiertos) y decidir licencia y repo privado.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Agregar botón para instalar la app") · Confirmar antes de la ventana de Chrome

- Italo probó: la ventana de instalación de Chrome salía al mismo tiempo que la aclaración y la tapaba.
- `app/instalar.js`: con el evento de Chrome, el primer toque (botón de Inicio o Instalar del aviso) muestra solo la aclaración con el botón "Instalar app"; el segundo abre la ventana de Chrome.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Agregar botón para instalar la app") · Aclaración de marcha blanca al instalar

- Italo: que quien instala sin conocernos entienda por qué no está en Google Play ni App Store y confíe. Solo al tocar el botón, no al lado.
- `app/instalar.js`: al tocar Instalar o Abrir, el aviso de arriba agrega una línea chica: "Woodgym está en marcha blanca, el paso previo para postular a Google Play y App Store. Por eso se instala directo desde woodgym.fit: es segura y no descarga archivos." Con Chrome, sale junto a la ventana de instalación del navegador.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Agregar botón para instalar la app") · Botón fijo "Instalar app" / "Abrir aplicación"

- Italo: a él no le salía nada con la app desinstalada (Chrome no siempre lanza `beforeinstallprompt` justo después de desinstalar, y el botón dependía de ese evento). Pidió el botón siempre fijo y que diga "Abrir aplicación" si ya está instalada.
- `app/instalar.js`: `WG_INSTALAR.estado()` da 'instalar', 'abrir' o null (dentro de la app). Sin evento, el botón abre el aviso con la pista del menú del navegador (⋮ → Instalar app / Agregar a la pantalla principal; en iPhone, Compartir). Si `navigator.getInstalledRelatedApps()` dice que está instalada (Chrome con Android; el manifiesto ahora se nombra en `related_applications`), dice "Abrir aplicación" y en Android intenta abrirla con un `intent://` (si el sistema no la abre, queda la pista "Ábrela desde el ícono Woodgym"). En iPhone no se puede saber si está instalada.
- Sin probar en un celular real: el `intent://` y `getInstalledRelatedApps` solo se probaron simulados.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Agregar botón para instalar la app") · "Instalar app" chico bajo el logo

- Italo: el botón para instalar, chico y sutil, fijo bajo el logo, en vez de en Cuenta.
- En Inicio, bajo "woodgym", un botón chico con contorno "⤓ Instalar app" (`instalarMini()` en `app/index.html`); se esconde al achicarse el encabezado al bajar. Se quitó la fila de Cuenta. Igual que antes, solo sale si `WG_INSTALAR.puede()`: con la app instalada (también al abrir woodgym.fit en Chrome con la app ya instalada) no sale nada.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Agregar botón para instalar la app") · "Instalar aplicación" en Cuenta

- Italo: si alguien cierra el aviso de arriba (o se lo salta), que la opción de instalar siga en algún lado.
- `app/instalar.js` ahora escucha `beforeinstallprompt` siempre (antes no hacía nada si la × estaba puesta) y expone `window.WG_INSTALAR` (`puede()`, `abrir()`) con el evento `wg-instalar`. En Cuenta, bajo Sesiones anteriores, la fila "Instalar aplicación" aparece solo cuando se puede instalar: en Android abre la instalación de Chrome; en iPhone abre el aviso de arriba con la línea de Compartir. Al instalarse, la fila se va.
- Pendiente: que Italo lo pruebe en `pr/N/` o tras fusionar.
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Agregar botón para instalar la app") · Aviso "Instalar Woodgym"

- Italo: al abrir woodgym.fit en el navegador, que salga arriba una sugerencia con un botón para instalar la app, como hace Chrome.
- Nuevo `app/instalar.js`: aviso fijo arriba con el ícono, "Instalar Woodgym", botón Instalar y ×. En Chrome/Edge/Android usa `beforeinstallprompt` y el botón abre la instalación del navegador. En iPhone/iPad (sin ese evento) el botón despliega una línea "Toca [Compartir] y luego Agregar a pantalla de inicio". No sale con la app ya instalada, dentro del artefacto (iframe) (en las versiones de prueba `pr/N/` sí sale, para poder verlo, y su × se recuerda aparte). Con × no vuelve en 14 días. `armar.py` saca el script del artefacto y `sw.js` lo guarda para usar sin señal.
- Pendiente: que Italo lo pruebe en el celular (Android y, si puede, iPhone).
- Commit: el de este PR.

---

## 2026-12-09 · Claude (hilo "Quitar parpadeo de imágenes del encabezado") · encabezados sin parpadeo

- Italo veía que las poses de los encabezados (y el logo de Inicio) parpadeaban a veces. Causa: `render()` rehace todo con `innerHTML`, así que en cada toque se creaba un `<img>` nuevo y el navegador volvía a decodificar una imagen de 1254×1254 (dentro de un SVG, desde el PR 101) para mostrarla a 44 px; mientras tanto pintaba un cuadro vacío.
- Arreglo: las imágenes con `data-fija` se guardan antes de redibujar y se vuelven a poner (el mismo nodo ya decodificado). Y las tres poses del encabezado van ahora en `app/iconos/poses/chicas/` a 132 px (WebP, ~6 KB cada una, antes SVG de 190-280 KB). Se borraron los SVG: solo envolvían el mismo WebP en base64, no eran dibujo vectorial ni cargaban más rápido. Los WebP grandes originales siguen en `app/iconos/poses/`.
- Pendiente: nada. Commit: el de este PR.

## 2026-12-09 · Codex · poses SVG en los encabezados

- Las poses de Entrenamiento, Progreso y Cuenta se sirven como SVG autónomos con los WebP originales incrustados. Conservan la imagen y la transparencia, también en la copia sin conexión y la versión de revisión.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Agregar botón para empezar entrenamiento") · Buscador de ejercicios con sinónimos

- Italo pidió que el buscador encuentre sin tildes, en cualquier orden y con otras formas de decir el nombre (inglés, "tirón" por "jalón"). `exCoincide()` en app/index.html; campo opcional `alias` en data/ejercicios.json; `armar_catalogo.py` suma el nombre en inglés (fedb_id). El filtro de equipo quedó en un botón con símbolo de filtro al lado del buscador, y la ventana usa toda la pantalla.
- Pendiente: Italo puede pedir más sinónimos; se agregan en `alias` y se corre `python3 scripts/armar_catalogo.py`.
- Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Agregar botón para empezar entrenamiento") · Ventana de ejercicios con muñecos arriba y filtro por equipo

- Italo pidió que al tocar un grupo de Entrenamiento la ventana de ejercicios se abra con los muñecos arriba (animación desde donde estaban) para seguir filtrando ahí, y un filtro simple por equipo. `excFila()` se usa en la página y en la ventana; `EX_EQUIPOS`, `S.exEq`, `excFlip()` (animación) llamada desde `render()`.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Agregar botón para empezar entrenamiento") · Series del Comodín dentro de la rutina y lista más compacta

- Italo pidió que, si una rutina tiene un ejercicio que está en el Comodín, esas series pendientes aparezcan en la tabla de ese ejercicio con otro color, y que se puedan borrar (siguen pendientes). `aplicarPend()` las agrega una vez al abrir la rutina (`S.pend`, `S.pendListo`), filas `.sl-row.pend` con color `--tag`.
- Italo encontró mucha separación entre las tarjetas de rutina: se bajó el relleno de `.rut-list`, `.rut-item`, `.rut-go` y `.rut-fig`.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Agregar botón para empezar entrenamiento") · Sin "Detalles" en la sesión

- Italo pidió sacar el desplegable "Detalles" de cada ejercicio en la sesión (cómo progresar hoy y la equivalencia de la alternativa). Se quitaron el bloque, sus variables (`orderShort`, `why`) y su CSS. DECISIONES.md actualizado.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Agregar botón para empezar entrenamiento") · Comodín aparte en Entrenamiento

- Italo pidió que el Comodín quede separado de las rutinas porque no es parte de la semana, es para recuperar. En la lista de Entrenamiento ahora va bajo las rutinas y arriba de los botones "+ Crear rutina" y "Rutinas base", con su propio título "Por recuperar" y una línea arriba.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-09 · Claude (hilo "Actualizar artefacto con la app actual") · Sesiones de ejemplo en Ajustes de administrador

- Italo pidió tres cosas: dejar los ejemplos en Ajustes de administrador, que solo se sumen las sesiones de ejemplo (con un botón para volver) y que no haya avisos. Cambios: la app arranca siempre con la capa real. Con `gym-ejemplo` activo, `sumarEjemplos()` junta en `DB.sesiones.listar`, `DB.series.entre` y `DB.series.deSesion` las sesiones reales con las de `datos-demo.js`. Lo que se cambie o borre en una sesión de ejemplo queda en ejemplo. Se sacan la tarjeta de Cuenta, el aviso y los textos de "modo ejemplo", y `claveSes` vuelve a como estaba. En Ajustes de administrador hay un solo botón: «Agregar sesiones de ejemplo» o «Volver: quitar las de ejemplo».
- Pendiente: nada.

## 2026-12-09 · Claude (hilo "Actualizar artefacto con la app actual") · Modo ejemplo en la app real

- Italo quería ver en la app real las sesiones de ejemplo que ve en el artefacto (eligió "Modo ejemplo en la app"). `scripts/artefacto/datos-demo.js` pasa a `app/datos-demo.js` (armar.py lo lee de ahí). En Cuenta hay una tarjeta «Ver con datos de ejemplo»: guarda `gym-ejemplo` en el navegador, recarga y arranca con `crearDatosDemo` (12 semanas, guardadas aparte en `gym-demo-v4`, sin nube). En ese modo, Cuenta muestra «Estás viendo datos de ejemplo» con «Volver a mis datos». El artefacto no muestra la tarjeta. `sw.js` guarda `datos-demo.js` para usarlo sin señal.
- También se fusionó el PR 90 (color a 0% en todo el muñeco), con aprobación de Italo.
- Pendiente: nada.

## 2026-12-08 · Claude (hilo "Actualizar artefacto con la app actual") · Abdomen ya no pinta una costilla

- Italo comentó en el artefacto que la figura de Abdomen pintaba "una de las costillas". Dos puntos de la región `abs` en `app/muneco.js` ([332,354] y [485,354]) caían en una franja del serrato a cada lado. Se sacaron: el abdomen queda con los seis cuadros y los oblicuos de abajo.
- Pendiente: nada.

## 2026-12-08 · Claude (hilo "Actualizar artefacto con la app actual") · Color a 0% pinta todo el muñeco

- Italo: cuando se elige el color a 0% (sin carga), también se tienen que pintar las partes que no se entrenan.
- `app/muneco.js`: al preparar la imagen se guarda `resto`, los píxeles del cuerpo que no son de ningún músculo (cabeza, cuello, manos, pies, articulaciones). Con color a 0% esos píxeles toman ese color, con su veta. Sin color a 0% todo sigue en madera, como antes.

## 2026-12-08 · Claude (hilo "Agregar botón para empezar entrenamiento") · el abdomen ya no pinta una costilla

- Italo notó que el muñeco de Abdomen pintaba una de las costillas. La región `abs` de `app/muneco.js` tenía dos puntos ([332, 354] y [485, 354]) que caían en la franja de arriba de los serratos, no en los oblicuos. Se sacaron; los oblicuos siguen en rojo porque se llenan desde el recto.
- También (comentario de Italo): el botón "Empezar entrenamiento" queda más chico (alto 42 px, letra 15 px) y ya no ocupa todo el ancho: mide lo que su texto. Después Italo pidió subirlo al encabezado de Inicio: ahí va a la derecha de "woodgym" como "▶ Entrenar" (o "▶ Seguir" en verde si hay uno en curso), siempre visible. Probó sacarle el borde amarillo y no le gustó, así que el borde se queda.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-08 · Codex · pose del encabezado de Cuenta

- Italo eligió la pose de tres cuartos con los puños abajo para el encabezado de Cuenta. Se reutiliza `iconos/poses/entrenamiento.webp` y se incluye en la copia sin conexión y en el artefacto de revisión.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-08 · Codex · pose del encabezado de Progreso

- Italo eligió la pose de pecho lateral para el encabezado de Progreso. Se usa el WebP transparente del repo y se incluye en la copia sin conexión y en el artefacto de revisión.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-08 · Codex · reintentos de publicación

- GitHub Pages encontró dos archivos con el mismo nombre al reintentar la publicación. Se usa un nombre por intento y se apunta el despliegue al archivo correspondiente.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-08 · Codex · pose del encabezado de Entrenamiento

- Italo eligió la pose de espalda con un brazo arriba para el encabezado de la pestaña Entrenamiento. Se usa el WebP transparente que ya estaba en el repo y se incluye en la copia sin conexión y en la versión de revisión.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-08 · Codex · dos poses adicionales de la mascota

- Se agregan `espalda-brazo-arriba.webp` y `pecho-lateral.webp` en `app/iconos/poses/`, con transparencia. Pecho lateral usa la versión recortada debajo de los antebrazos.
- Pendiente: asignar las poses a pantallas. Commit: el de este PR.

## 2026-12-08 · Codex · poses de la mascota

- Se agregan las cuatro poses de madera ámbar en `app/iconos/poses/`: Entrenamiento, Récords, Cuenta y Músculos. Son WebP de 1254 × 1254 con fondo transparente, disponibles para asignar a las pantallas.
- Pendiente: elegir dónde aplicar cada pose. Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Agregar botón para empezar entrenamiento") · % por ejercicio en el encabezado del slot

- Italo propuso mostrar la mejora por ejercicio, más chica y visible que el % general. El encabezado de cada slot muestra el promedio del % de las series marcadas hoy frente a la vez anterior (`pctSlot` en `app/index.html`). El % general de arriba no se tocó (es del hilo de Progreso).
- 2026-12-08: Italo pidió sacar el % general de arriba (se borró `progresoGlobal`/`fuerzaHoy`, «fuerza hoy» junto al muñeco) y que al tocar el % del slot salga de dónde viene (`pctInfoSheet`: serie por serie, hoy vs antes, y la fórmula).
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-06 · Claude (hilo "Planificar lanzamiento y monetización de la app") · dominio woodgym.fit

- Italo compró `woodgym.fit` en Namecheap. `docs/dominio.md`: verificación del dominio en la organización (TXT, primero, para que nadie más lo reclame; lo marcó la revisión de Codex), registros DNS (4 A de GitHub Pages + `www`), dominio en el repo recién cuando el DNS apunte, Supabase, Google, qué pasa con la app instalada y correo de contacto con el reenvío de Namecheap.
- `supabase/LEEME.md` y `docs/publicar-play-store.md` pasan a `woodgym.fit`; paquete Android `fit.woodgym.app` (Italo lo aprobó el 2026-12-07). La app usa rutas relativas: no hubo que tocar código.
- `contacto@woodgym.fit` (reenvío de Namecheap a Italo, ya funciona) queda como correo de contacto en `app/privacidad.html`. Responsable: "Italo Carrera", solo nombre y apellido (Italo, 2026-12-07).
- Italo fijó precio y plan Pro como punto de partida (DECISIONES › Precio y plan Pro). Flow queda para cuando haya usuarios.
- 2026-12-07: Italo conectó el dominio (HTTPS), actualizó Supabase y corrió `esquema.sql`. Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Agregar botón para empezar entrenamiento") · animación del % más sutil

- Italo pidió que la animación del % al marcar una serie sea más sutil. Ahora sale del tamaño de la etiqueta (14 px, sin borde ni sombra), sin chispas ni temblor, se mueve poco y dura ~1,1 s. Solo CSS de `.kaching` y tiempos en `kaching()` de `app/index.html`.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Evaluar IA para rutinas y progreso") · la IA cambia el diseño

- Italo pidió que su IA pueda cambiar los colores del muñeco y el tema. Conector: `ver_diseno` y `cambiar_diseno` (tema dark/light/ash/forest/charcoal; color a 0% y 100% en #RRGGBB u "original"). Escribe en `ajustes.datos.diseno` con `actualizado_en` = ahora para ganarle a la copia del celular; si la cuenta no tiene fila de ajustes la crea con el id de la cuenta.
- El tema antes vivía solo en el dispositivo (`gym-tema`). Ahora también se guarda en `ajustes.datos.diseno.tema` y `cargarAjustes()` lo aplica al abrir y al sincronizar (también con una sesión en curso, salvo con Opciones de diseño abierta).
- `autorizar.html` y `privacidad.html` nombran el nuevo permiso. Probado: `deno check` y las 2 herramientas contra el Supabase falso (con y sin fila de ajustes, colores y temas inválidos rechazados).
- Pendiente: nada. Se publica solo al fusionar (workflow del conector). Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Mejorar indicador de carga") · ruedita en vez de "Cargando…"

- Italo encontró pobre el texto "Cargando…". Ahora es una **ruedita** que gira en el color de acento del tema (ámbar en roble oscuro), sobre un aro del tono suave. Función `ruedita(texto, grande)` en `app/index.html`: grande y centrada al abrir la app; chica dentro de las tarjetas (Uso de la app, Versiones de prueba, Comentarios). También en `app/autorizar.html`. El texto queda oculto solo para lectores de pantalla (`role="status"`). Con "reducir movimiento" gira más lento.
- No se tocó `app/datos/prueba.html` (página de prueba interna).
- Pendiente: nada. Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Evaluar IA para rutinas y progreso") · botón Conectar con tu IA

- Conector activado con Italo paso a paso: claves de firma ECC, OAuth Server (`/autorizar.html`, registro automático), token de Supabase solo con Edge Functions en el proyecto (secreto `SUPABASE_ACCESS_TOKEN`), publicación OK (la función responde 401 con `WWW-Authenticate` sin pase) y Pro manual para las cuentas de prueba. Italo lo conectó en Claude.
- Nuevo en Cuenta (solo Pro): "Tu IA" → "Conectar con tu IA" abre una ventana con la dirección del conector, Copiar, 3 pasos y "Abrir Claude" (`iaCard`, `iaSheet`, `urlConector`). Probado en Chromium con Supabase simulado: la tarjeta sale con Pro, Copiar deja la dirección en el portapapeles, sin errores.
- Pendiente: directorios de Claude y ChatGPT (ver Pendientes abiertos). Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Arreglar versiones de prueba en la app") · "Sin conexión" en Versiones de prueba

- Italo: en Ajustes de administrador, Versiones de prueba decía "Sin conexión" y no mostraba los PR 84 y 85. La app de la captura era la versión `dbc0154`, aunque `main` ya estaba publicado en `3171b79`.
- Causa 1: la app instalada desde `wood-gym-team.github.io/New-Gym/` (antes del dominio). GitHub ahora redirige esa dirección a `woodgym.fit`; el service worker no seguía la redirección y entregaba la copia guardada, así que la app quedó congelada en esa versión, y `pr/lista.json` (redirigido a otro dominio) fallaba como "sin conexión". `app/sw.js`: si la respuesta es una redirección (`opaqueredirect`), la entrega para que el navegador la siga. La instalación vieja no recibe el arreglo: hay que instalar de nuevo desde `woodgym.fit` (ver Pendientes).
- Causa 2: las versiones de prueba se publicaban solo con push a `main` o con el aviso "cada 10 minutos", que GitHub corrió dos veces en el día (la última a las 10:03 UTC), así que los PR 84 y 85 todavía no estaban. Nuevo `.github/workflows/avisar-publicar.yml`: con cada push a una rama (o al borrarla) espera un minuto y aprieta "Run workflow" de `publicar.yml` en `main`. No baja código de la rama. Solo actúa en ramas que ya tengan este archivo (las que salgan de `main` después de fusionar, o al traer `main`).
- `DECISIONES.md` y `docs/instalar-en-el-celular.md` pasan a `woodgym.fit`.
- Pendiente: confirmar en Actions que el primer push a una rama dispara "Avisar cambios de ramas" (en este repo `pull_request_target` no partía; `push` a ramas no se había probado). Commit: el de este PR.

## 2026-12-07 · Claude (hilo "Evaluar IA para rutinas y progreso") · conector de IA (MCP)

- Italo eligió partir por el conector. **Servidor MCP** en `supabase/functions/mcp/index.ts` (Edge Function, `@supabase/server` + `@modelcontextprotocol/server`): `ver_ejercicios`, `ver_rutinas`, `ver_historial`, `ver_progreso` (series duras por músculo contra la meta y fuerza estimada por semana) y `crear_rutina` (mismo formato de slot que `nuevoSlot`). Todo con el pase de la persona (RLS) y solo con Pro (`es_pro()`).
- **`app/autorizar.html`**: pantalla de permiso del OAuth 2.1 de Supabase ("Claude quiere conectarse a tu Woodgym"). Sin sesión, guarda la solicitud 15 min y `entrarApp` vuelve ahí después de entrar. `remoto.js` suma `autorizacion` y `decidirAutorizacion`.
- `armar_catalogo.py` también genera `supabase/functions/mcp/catalogo.json`. `.github/workflows/desplegar-conector.yml` publica la función cuando cambia en `main` (necesita el secreto `SUPABASE_ACCESS_TOKEN`; sin él avisa y no falla). La política de privacidad explica qué pasa si conectas tu IA.
- Probado: `deno check` sin errores; las 5 herramientas contra un Supabase falso (JWKS ES256, cuenta Pro y no Pro, pase falso → 401 con `WWW-Authenticate`); la pantalla de permiso y la vuelta después de entrar en Chromium con Supabase simulado; `supabase functions deploy --use-api` sube los dos archivos. Falta probarlo contra el Supabase real.
- Pendiente: los pasos de Italo (ver Pendientes abiertos). Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Planificar lanzamiento y monetización de la app") · Supabase despierto, Lighthouse y ficha de datos

- **Supabase no se pausa**: workflow `.github/workflows/despertar-supabase.yml` (cada 3 días + botón manual) hace una lectura chica de `config_app` con la clave publishable. Si falla, el workflow queda en rojo.
- **Lighthouse** (celular, invitado): rendimiento 84, accesibilidad 100, buenas prácticas 100, SEO 90 → se agregó `meta description` en `app/index.html`. Lo que frena es Google Fonts y `catalogo.js`; se deja así por ahora.
- **Play Store**: borrador de la ficha "Seguridad de los datos" en `docs/publicar-play-store.md`. `app/privacidad.html#borrar-cuenta` explica cómo borrar la cuenta (Google pide un enlace web para eso).
- Pendiente: lo mismo de la entrada anterior (Italo fusiona, corre `esquema.sql`, dominio, precio, Flow).

## 2026-12-05 · Claude (hilo "Planificar lanzamiento y monetización de la app") · uso por semana, cuentas Pro y guía de Play Store

- Italo pidió avanzar solo con lo que no necesita de él. **Uso de la app** en Ajustes de administrador (`usoCard`, `DB.app.metricas`, función `metricas_uso`): cuentas nuevas, activos, sesiones y cuántos siguen a las 4 semanas, solo números.
- **Cuentas Pro** (base): tabla `suscripciones` + `es_pro()`, `DB.cuenta.plan()` (con copia en el celular) y "Woodgym Pro" en Cuenta. No bloquea nada todavía.
- `docs/publicar-play-store.md`: pasos para la app de Play (TWA con Bubblewrap), qué falta de Italo y cómo se cobraría con Play Billing. `manifest.webmanifest` lleva `id`.
- Probado: `esquema.sql` completo en un Postgres 16 local con un `auth` simulado (se puede correr dos veces; `metricas_uso` solo para administradores; `borrar_mi_cuenta` borra todo en cascada y anon no la puede usar; nadie se marca Pro a sí mismo). En el navegador con Supabase simulado: tabla de uso y "Woodgym Pro" sin errores.
- Pendiente: Italo corre `esquema.sql` completo. Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Planificar lanzamiento y monetización de la app") · fase 0: privacidad, descargar y borrar cuenta

- `app/privacidad.html`: política de privacidad y términos en español (datos que se guardan, proveedores, derechos, edad mínima 14, no es consejo médico). Crear cuenta pide aceptarla (queda en `user_metadata`); bajo Google se avisa.
- Cuenta → **Tus datos**: Privacidad y términos, Descargar mis datos (JSON, `DB.exportar()`) y Borrar mi cuenta (`DB.cuenta.borrar()` → RPC `borrar_mi_cuenta`; sin cuenta borra la base del celular). Probado en el navegador como invitado: descarga y borrado OK.
- `supabase/esquema.sql`: función `borrar_mi_cuenta()` y `set search_path` en `gym_al_guardar` (lo marca el Security Advisor). Revisión del esquema: las 8 tablas con RLS, solo la clave pública en la app; sin otros hallazgos graves.
- `supabase/LEEME.md`: pasos para correo propio con Resend, publicar la app de Google y borrar cuenta.
- Pendiente: ver Pendientes abiertos (Italo corre `esquema.sql`, correo de contacto en la política). Commit: el de este PR.

## 2026-12-05 · Codex · visualización aprobada de Progreso

- Se aplican los bocetos de Fuerza estimada, Cumplimiento y Constancia, con un gráfico principal en cada sección abierta. Los detalles se abren aparte, el de Cumplimiento usa grupos desplegables y Constancia alterna Días y Series.
- Se conserva Récords y la comparación antes/ahora por ejercicio. Pendiente al abrir el PR: verificar el despliegue.

## 2026-12-05 · Claude (hilo "Agregar récords personales") · Récords por ejercicio

- Pedido del plan de lanzamiento (la competencia muestra que la gente pide ver sus récords). Por ejercicio, en toda la historia: **mayor peso**, **mejor fuerza estimada** (la misma cuenta de Fuerza estimada) y **más reps con un peso** ya usado. La primera sesión de un ejercicio no cuenta como récord.
- Al marcar una serie que rompe un récord sale una placa dorada ("Récord de peso · 82,5 kg", "Récord de fuerza" o "Récord · 9 reps con 60 kg") que sube sobre la fila, después del % del PR 71, con vibración corta. La fila queda con una ★ en "Última vez".
- En Progreso, sección nueva **Récords** (plegada como las otras): cuántos en 4 semanas, el último y barras por semana. Abierta: cada ejercicio con su mejor marca; al tocarlo, mayor peso, mejor fuerza y más reps con cada peso. Explicación detrás de la "i".
- Código en `app/index.html`: `calcRecords`, `recDeLog`, `fiestaRecord`, `recordsDetalle`, `recInfoSheet`.
- Pasar de un ejercicio sin peso a hacerlo con lastre (dominadas de 0 a 5 kg) cuenta como récord de peso (lo encontró la revisión de Codex).
- Italo dio el ok para fusionar. El artefacto Woodgym no se tocó (lo publica otro hilo).
- Commit: el de este PR.

---

## 2026-12-05 · Claude (hilo "Crear carpeta multimedia en el repo") · carpeta multimedia

- Italo pidió una carpeta para ver todas las fotos del proyecto en GitHub. Nueva `multimedia/` con `capturas-app/` (general, progreso, rutinas, rutinas-base), `mapa-calor/`, `iconos-prototipo/` y `muneco-3d/` (para los prototipos del muñeco que Italo hace en Blender). El `README.md` muestra todo como galería y enlaza las imágenes que la app sí usa (`app/iconos/`, `disenos/`, `docs/img/`), que no se copiaron ni se movieron.
- Se copiaron las imágenes de la carpeta compartida del proyecto (todas con datos de ejemplo). No se subieron los pantallazos del celular que Italo mandó por el chat, porque pueden traer sus datos reales y el repo es público.
- Pendiente: Italo irá pasando imágenes (sobre todo del muñeco 3D) para sumarlas.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · "Todos" con muñeco completo

- Italo encontró la lupa demasiado sutil (no la vio al buscar dónde agregar). Se saca la lupa y vuelve una séptima tarjeta "Todos" con el muñeco de cuerpo completo (todo en rojo) que abre todos los ejercicios. Mismo PR 78.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · títulos Ejercicios y Rutinas

- Comentario de Italo sobre la fila de grupos: títulos "Ejercicios" (arriba de la fila) y "Rutinas" (arriba de la lista), y en vez de la tarjeta "Todos" con flecha, una lupa sutil junto al título que abre todos los ejercicios. Ahora la fila son 6 grupos. Mismo PR 78.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · grupos musculares compactos

- Italo comentó que el carrusel de grupos musculares en Entrenamiento podía ser más compacto. Ahora es una sola fila fija de 6 grupos + "Todos" (muñeco de 40 px, nombre chico), sin deslizar, sin bordes. Probado a 320, 360 y 390 px de ancho. Solo CSS de `.exc*` en `app/index.html`.
- Pendiente: nada.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Recuperar series pendientes automáticamente") · Pendiente de la semana en otras rutinas

- Italo amplió el Comodín: en cualquier rutina, ofrecer completar lo que quedó pendiente. `pendientesSemana` (en `recargarRegistro`, guarda `PEND`) cuenta por músculo las series que faltaron en los slots de tus rutinas esta semana, menos las de más que ya recuperaste. `recupSug`/`recupHtml` muestran en la sesión "Pendiente de la semana": +series a un ejercicio de hoy que trabaje ese músculo o, si no hay, un ejercicio nuevo (`planComodin` con topes chicos). Tope: el mínimo semanal. Acciones `recupSet`, `recupEj`, `recupNo`. Los slots `recup: true` no se guardan en la rutina (`filaRut` los filtra), viajan en el respaldo de la sesión (`recupSlots`) y se sacan al terminar.
- `planComodin` ahora recibe lo que falta y los topes.
- Pendiente: que Italo lo pruebe en la versión de prueba del PR 75.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Recuperar series pendientes automáticamente") · Comodín con las series que faltan

- Italo pidió generar sola la "serie de merma" del día comodín con lo que quedó pendiente, sin tener que repetir el mismo ejercicio. Nueva rutina interna `auto: true` llamada **Comodín** (como "Sin rutina", no se guarda en Supabase; viaja con la sesión en curso como `autoRut`). `planComodin` toma lo que falta por músculo para el mínimo semanal (`META`, lo mismo que Cumplimiento) y elige ejercicios de forma golosa por cobertura (principal 1, secundario 0,5, pesada por lo atrasado de cada músculo), con preferencia por ejercicios ya hechos y de tus rutinas, castigo a repetir músculo principal y tope de 6 ejercicios × 2-3 series (~18). `armarComodin` lo rearma en cada `recargarRegistro` (al terminar una sesión y al abrir la app), salvo que esté en curso; id fijo por usuario en `localStorage` para que su historial quede unido.
- Lista de Entrenamiento: el Comodín no tiene lápiz ni se arrastra; `interna()` reúne Sin rutina y Comodín para borrar, agregar a rutina e insertar rutinas nuevas antes de ellas.
- Probado con los datos de ejemplo (artifact): aparece, se entrena, queda en el historial como "Comodín" y al terminar se rearma sin lo ya hecho.
- Pendiente: que Italo lo pruebe en `pr/N/` y diga si el tope (6 ejercicios, ~18 series) y que aparezca desde la primera sesión de la semana le acomodan. Al fusionar, sacar la línea de "En curso".
- Commit: el de este PR.

---

## 2026-12-05 · Claude (hilo "Actualizar artefacto con la app actual") · Sin fecha arriba y nombre de rutina en una línea

- Italo: sacar la fecha de hoy ("Sábado 5 dic") de todos lados y achicar el nombre de la rutina para que quepa en una línea.
- Se quitó la fecha del encabezado de todas las pestañas (`fechaHoy` ya no se usa y se borró). En la sesión, el nombre de la rutina va a 18 px en una línea (con "…" si igual no cabe). Las fechas de sesiones pasadas (historial) se mantienen.

---

## 2026-12-05 · Claude (hilo "Agregar rutinas base para principiantes") · Rutinas base

- Italo pidió rutinas base para ayudar a quien parte, como opción y no como foco. Botón "Rutinas base" junto a "+ Crear rutina" (lista de Entrenamiento y ventana "¿Qué entrenas hoy?") que abre una ventana con 3 planes: Cuerpo completo, Torso y pierna, y Empuje, tirón y pierna. Cada plan muestra su muñeco, cuántas rutinas trae y cuántas veces a la semana; al tocarlo se ven los ejercicios y "Agregar a mis rutinas" las copia como rutinas propias (luego se abre la primera en la lista). Explicación corta detrás de la "i".
- Datos nuevos en `data/rutinas-base.json` (slots con A/B/C, series y reps); `armar_catalogo.py` los pasa a `app/catalogo.js` como `BASE` y `validar_datos.py` revisa que los ejercicios existan y que las alternativas sean equivalentes. En `app/index.html`: `BASE_RUT`, `baseSheet()`, acciones `baseAbrir/baseVer/baseInfo/baseUsar`.
- Pendiente: que Italo revise los ejercicios y series de cada plan.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Planificar lanzamiento y monetización de la app") · Woodgym deja de ser solo personal

- Italo decidió que Woodgym se lanza al público. En `DECISIONES.md` › Producto se cambió "App personal de un solo usuario (Italo)… Sin publicidad, sin pagos, no va a tiendas de apps" (2026-11-23) por el lanzamiento por fases con cobro freemium y sin publicidad dentro de la app.
- El plan (publicar, seguridad, cobros, costos, ganancia, marketing y competencia) está en el Claude Doc "Woodgym: plan para publicar y ganar plata". Es una propuesta: lo que sigue abierto quedó en Pendientes abiertos.
- Pendiente: ver Pendientes abiertos. Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · % de subida o caída por serie

- Italo pidió guiar a progresar y no bajar la carga: la serie que toca muestra ▲+x% / ▼−x% frente a la misma serie de la vez anterior (fuerza estimada, o reps + RIR sin peso), en vivo al escribir. Al marcarla, el % salta con animación tipo "ka-ching" (verde sube con chispas, rojo tiembla y cae; respeta "reducir movimiento"). Funciones `pctSerie`, `pctHtml`, `kaching` en `app/index.html`.
- Pendiente: nada.
- Commit: el de este PR.
## 2026-12-05 · Claude (hilo "Agregar pestaña de gráficos y progreso") · progreso total en la sesión abierta

- Por dos comentarios de Italo en el artefacto, la cabecera de la sesión abierta ya no muestra «Fuerza, cumplimiento y constancia»: al lado del muñeco, sobre el contador de series, va un número chico «fuerza hoy»: por cada ejercicio hecho hoy, su mejor fuerza estimada contra la de la última vez, promediado (`fuerzaHoy()`, `progresoGlobal()` dentro de `bodyFab`). Italo pidió algo sutil, que no agrande la cabecera y que cambie al avanzar el entrenamiento; el promedio de 12 semanas casi no se movía. Antes de la primera serie muestra «–».
- Pendiente: nada.

## 2026-12-05 · Claude (hilo "Agregar pestaña de gráficos y progreso") · barras antes/ahora en Por ejercicio

- Italo dijo que el "+10%" de cada zona en Fuerza › Por ejercicio no se entiende y que es mucha información. Al abrir una zona, cada ejercicio muestra ahora dos barras en kg (fuerza estimada al empezar, en gris, y ahora, en verde o rojo) con la misma escala dentro de la zona, y el % al lado. Tocar el ejercicio sigue abriendo su gráfico semana a semana.
- Commit: el de este PR.

## 2026-12-05 · Codex · gráficos en el diseño continuo de Progreso

- Italo pidió integrar los resúmenes nuevos con el diseño de la app. Los valores y mini gráficos quedan en filas sobre el fondo, separadas por líneas finas, con una flecha para desplegar el detalle. Los selectores de semanas usan un subrayado para mostrar su estado.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-05 · Codex · orden de las métricas

- Italo pidió el orden Fuerza, Cumplimiento y Constancia. Se aplica a los desplegables de Progreso y al orden relativo de los resúmenes de Inicio. Progreso y Entrenamiento muestran la misma bajada y también se ve al abrir una sesión.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar pestaña de gráficos y progreso") · resúmenes en Progreso

- Italo encontró Progreso muy pelado. Cada bloque es ahora una tarjeta (`pgTitulo`, `.pg-card`) con valor grande, una línea corta y un mini gráfico de 12 semanas (`miniBarras`, `miniLinea`): Constancia = días/semana y barras de series; Fuerza = avance promedio y línea del avance acumulado; Cumplimiento = % y barras por color. Al tocar se abre el detalle; dentro de Cumplimiento se quitó el anillo (repetía el número).
- `scripts/artefacto/armar.py`: reemplaza las rutas del logo y del ícono de Progreso donde estén (después del cambio de encabezados de Codex fallaba).
- Commit: el de este PR.

## 2026-12-05 · Codex · encabezados de pestañas

- Italo pidió tomar el formato de Entrenamiento para Progreso y Cuenta y hacerlo más grande. Las tres pestañas usan una fila compartida, con ícono y título ampliados. Se retiró la fecha de Progreso y Cuenta y se conservaron sus bajadas.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · Cronómetro parte al entrar

- Italo (comentario en el artefacto): que el tiempo empiece cuando se entra al entrenamiento. `rutGo`, `empGo` y `empLibre` fijan `S.startAt` si no había uno; antes partía con la primera serie o al tocar el cronómetro.
- Codex encontró que editar la rutina antes de la primera serie reiniciaba el cronómetro: `resetSession()` sin forzar ahora conserva el reloj si la sesión ya partió.
- Italo (comentario en el artefacto): botón para finalizar con el símbolo de stop. La rutina en curso de la lista lleva un ■ rojo (`.rut-stop`, acción `finish`) junto al ▶.
- Italo (comentario): si hay un entrenamiento en curso y se empieza otro, que pregunte. Al inicio de `act`, `rutGo`/`empGo`/`empLibre` hacia otro entrenamiento guardan `S.cambio` y muestran la ventana; `cambioSi` repite la acción con `S.cambioOk`.
- Italo (comentario): que el stop también pregunte. `.rut-stop` usa `finPedir` → ventana "¿Terminar …?" → `finSi` llama a `finish`.
- Italo (comentario): stop también junto al cronómetro. `clockTxt()` agrega `.sw-stop` (acción `finPedir`) cuando la sesión partió. Después: stop relleno en rojo y, en pausa, el play verde que late como el ▶ de la rutina en curso (`.sw.pausa`).
- Italo (comentario): el ✓ de serie completa se sentía "muy animado". Ahora es un check fino en SVG sobre fondo verde suave, en vez de la caja verde llena con el carácter ✓.
- Probado con Playwright (desde Empezar entrenamiento y desde el ▶ de una rutina, editar antes de la primera serie, el stop y la pregunta al cambiar), sin errores. `verificar.sh` → TODO OK.

## 2026-12-05 · Claude (hilo "Actualizar artefacto con la app actual") · Muñeco de la sesión según fuerza estimada

- Italo: el rojo del muñeco de la sesión tiene que ir según la fuerza estimada; 100 series sin peso no deberían pintar casi nada.
- `intensidad(l)` en `app/index.html`: cada serie de hoy suma su 1RM estimado (Epley con RIR, el mismo de Fuerza) dividido por tu mejor marca en ese ejercicio (historial de 12 semanas o la mejor serie de hoy), hasta 1. Sin peso suma 0. Si el ejercicio nunca ha llevado peso (dominadas, flexiones), cuenta entera como antes.
- Solo cambia el muñeco de la sesión ("Hoy"); el de la semana y el cumplimiento siguen contando series.

---

## 2026-12-05 · Codex · organización de Cuenta

- Italo pidió simplificar Cuenta manteniendo la información. Se agruparon perfil y sincronización, historial, diseño y comentarios. Las versiones de prueba quedan dentro de Ajustes de administrador plegado y Cerrar sesión y la versión, al pie.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-05 · Codex · botones de vidrio mate

- Italo pidió que las acciones se reconozcan como botones. Empezar y Seguir entrenamiento y los demás botones de acción comparten una superficie de vidrio mate, con contorno completo, esquinas rectas y tinte según el tema.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-05 · Codex · botones de acción planos

- Italo pidió cambiar Empezar entrenamiento y los botones similares. Las acciones comparten un estilo sin relleno en reposo, con líneas y acentos del tema. Empezar y Seguir entrenamiento aparecen como una fila con ícono y flecha.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-05 · Codex · diseño continuo en toda la app

- Italo pidió extender el estilo de Inicio a las páginas y ventanas. Las tarjetas de contenido pasan a secciones, las rutinas y otros listados usan separadores y las ventanas tienen borde recto.
- Se conserva el aspecto interactivo de los controles, las paletas y los flujos existentes. Pendiente al abrir el PR: verificar la publicación.

## 2026-12-05 · Codex · el muñeco toma el ámbar del logo

- Italo pidió acercar la madera base del muñeco al tono del logo. Se usa un ámbar más cálido, con las mismas vetas y separaciones.
- La carga al 50 % y al 100 % conserva el color de fábrica. Se respetan las preferencias personales de color.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · Carrusel por grupo muscular en Entrenamiento

- Italo: un carrusel al principio de Entrenamiento que lleve a los ejercicios; primero lo pidió de ejercicios y después lo cambió a grupos musculares, con el muñeco mostrando solo esa zona en rojo.
- `app/muneco.js`: `html(niveles, vista)` acepta además un recorte propio "x,y,ancho,alto" del WebP (`recorte()`).
- `app/index.html`: `EXC_GRUPOS` (grupo, músculos y recorte), `exCarrusel()`, `excOrden()` (según series de las últimas 4 semanas), `exTodosSheet()` (filtra por `S.exGrupo`, con buscador) y `exAccSheet()` con las acciones `exAccHoy`, `empLibre` (ahora acepta un ejercicio para partir con él), `exAccRutGo` (lo agrega al final de la rutina y abre Editar) y `exAccNueva`. `nuevoSlot()` arma el slot de un ejercicio.
- Probado con Playwright sobre el artefacto armado (grupo, todos, buscar, agregar a rutina, sin rutina, agregar a la sesión en curso), sin errores. `verificar.sh` → TODO OK.

---

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · Pestaña Sesión pasa a Entrenamiento

- Italo: que la pestaña Sesión y el encabezado de esa pantalla se llamen "Entrenamiento". Cambian el nombre de la pestaña, el título de la lista de rutinas ("Tus rutinas" → "Entrenamiento") y el nombre de la pantalla que guardan los comentarios con burbuja. La columna de la pestaña es 1,25 veces más ancha para que quepa en celulares de 320-360 px. El código interno sigue usando `hoy`.
- Revisado con Playwright a 320, 360 y 400 px: el nombre cabe sin cortarse. `verificar.sh` → TODO OK.

---

## 2026-12-05 · Claude (hilo "Agregar pestaña de gráficos y progreso") · zonas plegables en Cumplimiento

- Italo pidió en el artifact que Por músculo de Cumplimiento también se pueda contraer. `porMusculoHtml` ahora hace lo mismo que Fuerza: zonas cerradas que se abren al tocarlas (`cumpGrupo`, `S.cumpGrupo`) y Pecho y Abdomen al final. Solo se usa en Progreso.
- Italo pidió también agrupar Fuerza › Por ejercicio. Va por zona del músculo principal (`EX[id].p[0]` en `GRUPOS_MUS`: Pierna, Espalda, Pecho, Hombros, Brazos, Abdomen), cada zona cerrada con su número de ejercicios y avance promedio (`fzaZona`, `S.fzaZona`).
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar pestaña de gráficos y progreso") · Pecho y Abdomen al final en Fuerza

- Italo comentó en el artifact que las zonas sin despliegue vayan al final o al principio. En Fuerza › Por músculo, Pecho y Abdomen (un solo músculo) van al final; el resto mantiene su orden.
- Commit: el de este PR.

## 2026-12-05 · Claude (hilo "Agregar botón para empezar entrenamiento") · Guardar como rutina al terminar sin rutina

- Italo: al terminar una sesión sin rutina, dar la opción de guardarla como rutina, aclarando que los datos quedan guardados igual.
- `app/index.html`: `finish` termina la sesión como siempre y, si era sin rutina y tuvo series, abre `libGuardarSheet()` ("¿Guardar como rutina?", nombre sugerido con `nombreSugerido()` según las zonas de `GRUPOS_MUS`). "Guardar rutina" (`libGuardarSi`) convierte la rutina interna en una normal con el mismo id (la sesión hecha queda unida a ella) y la deja antes de la interna; "No, gracias" la descarta.
- Probado con Playwright sobre el artefacto armado (guardar y no guardar), sin errores. `verificar.sh` → TODO OK.

---

## 2026-12-05 · Claude (hilo "Agregar pestaña de gráficos y progreso") · zonas plegables en Fuerza

- Italo comentó en el artifact: en Fuerza › Por músculo, mostrar las zonas cerradas y que al tocar una se vean sus músculos. `porMusculoFuerza` muestra la fila de la zona como botón (`fzaGrupo`, `S.fzaGrupo`); Pecho y Abdomen, que son un solo músculo, quedan igual. Por músculo de Cumplimiento no cambia.
- Commit: el de este PR.

## 2026-12-04 · Codex · medidas del ícono y nuevo despliegue

- Se declaran las dimensiones del ícono de Progreso para reservar su espacio mientras carga.
- El primer despliegue del PR #52 falló al buscar el paquete y el reintento encontró dos paquetes con el mismo nombre. Este PR inicia una ejecución nueva.

## 2026-12-04 · Codex · ícono de Progreso sin fondo

- A petición de Italo, el brazo de madera del encabezado tiene fondo transparente. El archivo nuevo se incluye en la caché sin conexión y en el artefacto de revisión.
- Pendiente al abrir el PR: comprobar la publicación. Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Agregar botón para empezar entrenamiento") · Botón Empezar entrenamiento en Inicio

- Italo: un botón para iniciar el entrenamiento, con opciones de elegir o crear una rutina.
- `app/index.html`: `empBoton()` arriba de Inicio y la ventana `empSheet()` (acciones `empAbrir`, `empGo`, `empNueva`, `empCerrar`). Elegir una rutina hace lo mismo que su ▶ en Sesión (pasa un instante por la lista, así el gesto atrás vuelve a ella). Crear abre Editar con un slot vacío y, al cerrar con ejercicios, entra a la sesión (`S.empNueva`). Con sesión en curso el botón dice "Seguir entrenamiento" y la retoma.
- Probado con Playwright sobre el artefacto armado (elegir, crear, seguir y atrás), sin errores. `verificar.sh` → TODO OK.
- Italo (después): una opción de entrenamiento libre, sin rutina. En la ventana va "Entrenamiento libre" (acción `empLibre`): crea una rutina interna `libre: true` que no se guarda en Supabase (`guardarTodo` la salta), viaja con la sesión en curso (`libreRut` en el guardado local, se repone en `restaurarSesion` y `cargarRutinas`) y no aparece en la lista salvo en curso. Parte con el slot vacío para elegir el primer ejercicio. Arreglo de paso: al agregar el primer ejercicio a una sesión vacía, la serie 1 partía en 0 kg y 0 reps; ahora toma la meta.
- Italo (comentarios en el artefacto): que la ventana muestre unas 3 rutinas y se baje para ver otras (`.emp-sheet .rut-list` con alto máximo y su propio desplazamiento), y que "Entrenamiento libre" se llame "entrenar sin rutina": el botón dice "Entrenar sin rutina" y la sesión se llama "Sin rutina".
- Pendiente: que Italo lo pruebe y diga si lo quiere también en otro lado o con otro texto.

---

## 2026-12-04 · Claude (hilo "Probar versiones de PR desde la app") · solo los 2 PR más recientes

- Italo pidió que Versiones de prueba muestre solo los 2 PR más recientes y un campo para escribir otro. Ahora hay un campo "Otro PR: número o nombre": vacío muestra los 2 actualizados más recientemente (y cuántos más hay); con texto busca entre todos los abiertos por número, título o rama, sin importar tildes (`prItems`).
- Commit: el de este PR.

## 2026-12-04 · Codex · ícono del encabezado de Progreso

- Italo eligió el brazo flexionado de madera dorada para el encabezado de Progreso. Se guardó en WebP y se incluyó en la caché sin conexión y en el artefacto de revisión.
- Pendiente al abrir el PR: comprobar la publicación. Commit: el de este PR.

## 2026-12-04 · Codex · tres paletas nuevas en Cuenta

- Se agregaron Fresno claro, Verde bosque y Carbón al selector de fondo de Opciones de diseño. Se conservan Roble oscuro y Roble claro y las preferencias ya guardadas.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Agregar pestaña de gráficos y progreso") · Progreso: Fuerza primero

- Italo comentó en el artifact: Fuerza estimada primero y Cumplimiento al último. Orden nuevo en `viewProgreso`: Fuerza, Constancia, Cumplimiento.
- Italo pidió además que las partes estén normalmente cerradas: ahora parten plegadas (`pgPlegada`) y se abren al tocar el título o al llegar desde Inicio.
- Después pidió Constancia primero: orden final Constancia, Fuerza, Cumplimiento.
- Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Actualizar artefacto con la app actual") · Color del muñeco a 0% y 100%

- Italo: que se pueda elegir todo el color del muñeco, a 0% y a 100%. En Opciones de diseño hay dos controles: "sin carga (0%)" y "a carga máxima (100%)", cada uno con "Volver al original", más un muñeco de muestra y la escala.
- `app/muneco.js`: `colores({ coral, cero })`. Sin color a 0% todo queda como antes (músculos sin carga en madera natural, naranja a media carga). Con color a 0%, todos los músculos se tiñen y la media carga es el promedio de los dos colores; la cabeza, manos y pies siguen en madera.
- Se guarda en `DB.ajustes` (`diseno.cero`, `diseno.coral`). La escala 0%-100% (`--fig-base`, `--fig-naranja`) sigue los colores elegidos.
- Italo: Opciones de diseño queda plegada, se abre con un botón (como Sesiones anteriores).
- Italo (después): mejor como ventana aparte. En Cuenta hay un botón "Opciones de diseño" que abre una ventana con el color del fondo y un botón al color del muñeco; ese se prueba en vivo y solo se guarda con "Confirmar" ("Cancelar" o tocar afuera lo deja como estaba), para que no cambie por un toque sin querer.

---

## 2026-12-04 · Claude (hilo "Actualizar artefacto con la app actual") · Opciones de diseño en Cuenta

- Italo: el color del muñeco deja de ser de administrador; cada uno lo elige para su cuenta, con "Volver al original". En Cuenta hay una tarjeta "Opciones de diseño" con el color del fondo y el del muñeco.
- El color del fondo es el selector de tema que ya existía (Roble oscuro / Roble claro, de Codex): se movió dentro de Opciones de diseño en vez de agregar un color libre, que en el tema oscuro dejaba el texto ilegible.
- El color del muñeco se guarda en `DB.ajustes` (`diseno.coral`), se sincroniza con la cuenta y se aplica al cargar. La tarjeta "Ajustes de administrador" queda solo con Versiones de prueba. Las tablas `admins` y `config_app` siguen (las usan otras funciones de admin).

## 2026-12-04 · Claude (hilo "Probar versiones de PR desde la app") · versiones de prueba cada 10 minutos

- Con el PR 44 la app ya se publica bien (con PR #40 y #37 en `pr/`), pero `vista-previa.yml` (`pull_request_target`) también da `startup_failure`: en este repo esos eventos no alcanzan a partir (probablemente una regla de Actions de la organización; desde acá no se puede ver).
- Se borra `vista-previa.yml`. `publicar.yml` corre además cada 10 minutos: el trabajo `revisar-prs` (`scripts/publicar/hay_cambios.py`) compara los PR abiertos con `pr/lista.json` publicado y solo si cambió algo corre `publicar`. Una versión de prueba aparece o se borra ~10-20 minutos después; se puede apurar con Run workflow.
- Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Probar versiones de PR desde la app") · arreglo de la publicación

- Al fusionar el PR 42 la publicación falló en `deploy-pages` ("No artifacts named github-pages", aunque el artifact estaba subido) y la corrida por el PR cerrado dio `startup_failure`. Lo único distinto a la última publicación buena era el permiso `pull-requests: read` y el disparo por `pull_request_target`.
- `publicar.yml` vuelve a los permisos de antes y corre solo con push a main o a pedido. El nuevo `vista-previa.yml` (con `pull_request_target`) solo pide esa publicación cuando se abre, actualiza o cierra un PR; no baja código del PR. `armar_sitio.py` lista los PR sin token si el token no alcanza (el repo es público).
- Commit: el de este PR.

## 2026-12-04 · Codex · selector de tema en Cuenta

- Italo pidió poder elegir el color desde Cuenta. Se puede cambiar entre Roble oscuro y Roble claro, incluso en modo invitado. Se aplica al instante y se guarda en el dispositivo.
- Roble oscuro sigue por defecto. El ajuste de administrador para la carga muscular se conserva por separado.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Probar versiones de PR desde la app") · versiones de prueba de los PR

- Italo quiere probar en el celular (gesto atrás, app instalada) cómo queda un PR antes de aprobarlo; el artifact no sirve para eso.
- `publicar.yml` corre también al abrir, actualizar o cerrar un PR (`pull_request_target`, así usa el workflow de main y puede publicar). `scripts/publicar/armar_sitio.py` arma el sitio: la app de main en la raíz y la `app/` de cada PR abierto de este repo en `pr/N/`, más `pr/lista.json`. Nunca ejecuta código del PR, solo copia archivos. Al cerrar el PR su carpeta desaparece en la publicación siguiente.
- En cada versión de prueba: versión `prN-sha`, copias del service worker con otro nombre (`gym-prN-app-…`, para no borrar las de la oficial) y un aviso arriba (`scripts/publicar/aviso-prueba.html`) con "Volver a la oficial" y ✕ para achicarlo.
- `app/sw.js` de la oficial deja pasar `pr/` sin tocarlo. Cuenta → Ajustes de administrador → **Versiones de prueba** lista los PR y los abre (`prCargar`, `prCard`, `prAbrir`); al cargar la lista borra service workers y copias de PR ya cerrados. Si un PR cambia la versión de la base del celular (`app/datos/local.js`), avisa antes de abrirlo.
- Comparte cuenta, sesión y datos del celular con la oficial (mismo sitio). La Redirect URL `https://wood-gym-team.github.io/New-Gym/**` ya cubre `pr/N/` para entrar con Google.
- Probado con Playwright en local: la oficial abre PR #40 en `pr/40/`, su service worker queda aparte, las copias conviven y Volver regresa a la oficial.
- Pendiente: que funcione la primera publicación desde un PR (solo corre después de fusionar este, porque `pull_request_target` usa el workflow de main). Commit: el de este PR.

## 2026-12-04 · Codex · paleta Roble oscuro

- Italo pidió aplicar Roble oscuro a la app conservando su diseño actual. Se cambiaron los colores de fondo, superficies, texto, acentos y barra del navegador.
- El mapa muscular usa el mismo archivo, el mismo render y los mismos colores de carga configurados.
- Pendiente al abrir el PR: confirmar el despliegue. Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Agregar pestaña de gráficos y progreso") · Progreso con partes plegables

- Italo comentó en el artifact que no le gustaba la fila de botones de arriba (Cumplimiento / Constancia / Fuerza) y pidió que las secciones se puedan comprimir. Se quitó la fila y cada parte se pliega tocando su título (`pgFold`, `pgTitulo`, `S.pgFold`); plegada muestra su número (%, días por semana, avance de fuerza). Desde Inicio, ir a una parte la despliega.
- Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Agregar pestaña de gráficos y progreso") · pestaña Progreso

- Italo pidió una "hoja" con gráficos e info de cumplimiento y progreso. Se agregó la pestaña **Progreso** (Inicio · Sesión · Progreso · Cuenta) con tres partes y un índice arriba para saltar entre ellas: **Cumplimiento** (lo que antes era la ventana: semanas, 1/2/4 sem, puntaje, Por músculo), **Constancia** (nueva: barras de series por semana con un punto por día entrenado, promedio de días y series de las semanas cerradas y cambio de series de las últimas 4 contra las 4 anteriores) y **Fuerza estimada** (lo que antes era la ventana de fuerza).
- Inicio se ve igual; tocar Cumplimiento o Avance de fuerza lleva a esa parte de Progreso en vez de abrir una ventana. Los comentarios viejos marcados en esas ventanas llevan a Progreso.
- Código: `cumpDatos`, `cumpDetalle`, `cumpBarras`, `cumpInfoSheet`, `constanciaHtml`, `viewProgreso`, `fuerzaMini`, `fuerzaDetalle`, `fzaInfoSheet`; acción `irProgreso` (con `S.irA` para desplazarse).
- Pendiente: que Italo lo revise en el artifact y diga si Inicio se queda así o se aliviana.
- Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Mostrar avance de fuerza estimada") · avance de fuerza en Inicio

- Italo notó que el puntaje mide volumen (series efectivas) pero no la sobrecarga progresiva, y que no sirve comparar kilos entre ejercicios (laterales vs. sentadilla). Aprobó medirla con la fuerza estimada (1RM estimado).
- Nueva sección **Avance de fuerza** en Inicio, debajo del muñeco: el % promedio de avance y cuántos ejercicios suben. Al tocarla se abre una ventana con **Por músculo** (mismas zonas que Cumplimiento, barra que parte del centro: verde si subió, roja si bajó) y **Por ejercicio** (lista ordenada por avance; al tocar uno se abre su gráfico semana a semana y se puede tocar cada punto para ver la mejor serie).
- Cálculo (`calcFuerza`, `avanceDe`): 1RM estimado con Epley usando reps + RIR (`peso × (1 + (reps + RIR) / 30)`; RIR vacío cuenta como 2), la mejor serie de cada semana, sin las bajadas de drop set ni los ejercicios sin peso. Avance = última semana con datos contra la primera, dentro de las últimas 12 semanas. Por músculo = promedio de los ejercicios donde es principal. El puntaje de cumplimiento no cambia.
- Datos de ejemplo del artifact (`gym-demo-v4`): sesiones en orden de fecha y peso que sube ~1,5% cada 2 sesiones (curl estancado, tríceps bajando) para que se vea de todo.
- Pendiente: que Italo lo pruebe en el artifact. Ideas si las pide: elegir 4/8/12 semanas, contar también los músculos secundarios, pintar el muñeco según el avance.
- Commit: el de este PR.

## 2026-12-04 · Claude (hilo "Quitar animación de página al volver atrás") · cerrar ventanas con el gesto atrás

- Italo avisó que al hacer el gesto atrás en las ventanas de Inicio el celular hacía la animación de cambio de página, que no calza con una ventana. Pasaba porque cada ventana dejaba una entrada en el historial.
- Ahora, donde el navegador tiene `CloseWatcher` (Chrome en Android), las ventanas ya no dejan entrada en el historial: cada ventana abierta tiene su vigía (`VIGIAS`, `armarVigias`) y el gesto atrás la cierra con su propia animación (baja y se va, `.sheet-bg.saliendo`). Las pantallas (rutina → lista → Inicio) siguen con el historial y su animación de página. En Safari/iPhone, que no tiene `CloseWatcher`, todo sigue como antes. En el computador, Esc también cierra la ventana.
- Probado con Playwright (Chromium): abrir Cumplimiento no suma entrada al historial, Esc la cierra con la animación; sin `CloseWatcher` vuelve al historial de antes.
- Revisión de Codex: en el computador `CloseWatcher` solo responde a Esc, no al botón Atrás. Por eso las ventanas solo dejan de usar el historial en Android (`VENTANAS_SIN_HISTORIAL`); en el computador siguen en el historial y Esc las cierra igual.
- Pendiente: que Italo lo pruebe en su celular. Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Leer comentarios de la app directo") · responder y resolver comentarios

- Italo pidió que la cuenta de Claude también pueda responder y marcar como resueltos. `comentarios` suma `respuesta` y `respondido_en` (la fecha la pone un trigger). Los usuarios autenticados pueden actualizar `resuelto` y `respuesta`, pero solo los admins y la cuenta de Claude tienen política para hacerlo (`admin_resuelve`, `lector_responde`).
- `scripts/leer_comentarios.py`: `--responder ID "texto"`, `--resolver ID`, `--reabrir ID`; el listado muestra la respuesta y el id.
- App: en Cuenta, quien no es administrador tiene **Mis comentarios** (sus comentarios, si están resueltos y la respuesta). Ver comentarios del administrador muestra la respuesta. Responder desde la app no está (se responde con la cuenta de Claude).
- Pendiente: Italo crea la cuenta, corre el esquema y pone las variables (pasos en `supabase/LEEME.md` › Cuenta de Claude para los comentarios).


## 2026-12-03 · Claude (hilo "Leer comentarios de la app directo") · cuenta lectora de comentarios

- Italo quiere que Claude lea los comentarios de la burbuja directo (eligió esto sobre un botón de copiar). Supabase no tiene clave de solo lectura y la service_role abre todo, así que se usa una **cuenta lectora**: un usuario normal que está en la tabla nueva `lectores_comentarios` y que, por la política `lector_lee`, puede leer todos los comentarios y nada más (no los marca ni ve otras tablas ajenas).
- `supabase/esquema.sql`: tabla `lectores_comentarios` (sin políticas, solo se llena en el SQL Editor), función `es_lector_comentarios()` y política `lector_lee`. Pasos en `supabase/LEEME.md` › Cuenta lectora de comentarios.
- `scripts/leer_comentarios.py` (sin dependencias): entra con `LECTOR_CORREO`/`LECTOR_CLAVE` y lista los pendientes (`--todos`, `--json`). Las cuatro variables van en el entorno de Claude, no en el repo.
- Se permitió el dominio del proyecto de Supabase en el entorno Default de Claude (antes estaba bloqueado ahí).
- Pendiente: Italo corre el esquema, crea la cuenta y pone las variables; después se prueba leyendo los comentarios.


## 2026-12-03 · Claude (hilo "Revisar cambios de Franco") · se trae el arreglo de Franco

- Italo aprobó el PR #6 de Franco (la app usa la copia guardada si el servidor responde con error, en `app/sw.js`). Se actualizó con `main`: el único choque era esta bitácora y se dejaron las dos partes (la entrada de Franco va en su fecha, 2026-11-29).


## 2026-12-03 · Claude (hilo "Completar la creación de cuenta") · nombre, repetir contraseña y confirmar correo

- Italo pidió que crear cuenta con correo sea más completo. El formulario pide correo, nombre, contraseña y repetir contraseña (la app revisa que coincidan y que tengan 6+ caracteres antes de mandar).
- `remoto.js`: el signup manda `data: { nombre }` y `redirect_to` (la dirección de la app); si el correo ya existe (Supabase devuelve un usuario sin identidades) avisa "ya tiene cuenta". Nuevo `reenviarConfirmacion` (`/auth/v1/resend`) y `paseDeEnlace`: al volver del enlace del correo (`#access_token=…`) la app entra sola. El usuario trae `nombre` (o el de Google).
- Pantalla: tras crear, "Revisa tu correo" con Reenviar y "Ya la confirmé: entrar". Si entras sin confirmar, avisa y ofrece reenviar. Enlace vencido tiene su mensaje. Cuenta muestra el nombre arriba y el correo debajo.
- Artefacto: `GYM_CONFIG = { revision: true }` y `nube: true` en la demo para que se vea el formulario; crear simula "Revisa tu correo".
- Italo dejó la confirmación de correo **pendiente**: "Confirm email" sigue apagado y la cuenta entra al tiro. El código de confirmación queda listo para cuando se prenda (pasos en `supabase/LEEME.md` › Confirmar el correo). Artefacto: crear cuenta entra directo (sin cuenta real).


## 2026-12-03 · Claude (hilo "Agregar burbuja de comentarios en la app") · burbuja de comentarios

- Italo quiere que amigos (y él mientras entrena) dejen comentarios para mejorar la app. En Cuenta hay una tarjeta **Comentarios** con "Dejar comentario", que prende una burbuja flotante (vive fuera de `#root`, en `#fb`, así `render()` no la borra). Se arrastra con el dedo y recuerda dónde quedó (`gym-burbuja` en localStorage). Al tocarla: "Escribir comentario", "Marcar un punto" (capa encima, tocas un lugar y aparece un alfiler con la caja de texto) y "Quitar burbuja".
- Cada comentario guarda texto, pantalla en palabras (pestaña · rutina · ventana), `vista` (pestaña, rutina, ventana, desplazamiento, tamaño de pantalla y el punto en coordenadas de página), `x`/`y` (fracción de la pantalla), el elemento bajo el punto y la versión.
- Supabase: tabla `comentarios` en `supabase/esquema.sql`. Un trigger pone el dueño, el correo y la fecha (no se falsean desde la app). RLS: cada uno inserta y ve los suyos; los admins (`es_admin()`) ven todos y solo cambian `resuelto`.
- Capa de datos: `DB.comentarios` (enviar, subir, listar, marcar, pendientes). Se anotan primero en el celular (`gym-comentarios-cola`) y se envían con señal y cuenta; también al sincronizar.
- Administrador: Cuenta → "Ver comentarios" abre la lista (Pendientes / Resueltos / Todos), con "Resuelto ✓"/"Reabrir" y "Ver punto", que lleva a la pantalla y muestra el alfiler (aproximado si el celular es de otro tamaño).
- Artefacto: `datos-demo.js` guarda los comentarios solo en el navegador.
- Después de la revisión automática: la cola de comentarios recuerda el dueño (solo sale con su cuenta), si no se puede guardar en el celular la app avisa y deja el texto, y "Ver punto" reabre Cumplimiento o Músculos si el punto estaba ahí.
- Italo corrió el esquema en Supabase y pidió verlo en la app: se fusiona. Para que amigos entren con Google, la app de Google Cloud tiene que estar publicada (o agregarlos como usuarios de prueba).


## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · Sesiones anteriores pasa a Cuenta

- Italo: quitar "Sesiones anteriores" de Inicio. Como era el único lugar para revisar, corregir o borrar una sesión pasada (los cuadraditos del calendario ya no están), se movió a Cuenta, como tarjeta entre la cuenta y los ajustes de administrador. Inicio queda: Cumplimiento (con las barras semanales) y Músculos de la semana.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · sin "¿Cómo se calcula?" en Inicio

- Italo: el desplegable "¿Cómo se calcula?" sale de Inicio; la explicación queda dentro del detalle de Cumplimiento (botón "i" de la ventana, "Cómo leerlo").

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · eje Y en las barras semanales

- Italo pidió un eje Y y sacar el "pts". Las barras de Cumplimiento tienen a la izquierda 100%, 50% y 0, con líneas guía suaves detrás. Se quitaron "pts", su botón "i" y la ventana "Qué es pts" (lo explica "¿Cómo se calcula?").

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · los ejemplos se ven en el artefacto

- Italo no veía los porcentajes altos: el artefacto guarda los datos de ejemplo en el navegador (`gym-demo-v2`) y no los volvía a sembrar. La clave pasa a `gym-demo-v3`, así se cargan los nuevos (se pierde lo anotado a mano en el artefacto). Además hay una semana alta a mitad de noviembre, entre las flojas.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · ejemplos de buen cumplimiento en el artefacto

- Italo quería ver cómo se ve un buen cumplimiento. Los datos de ejemplo del artefacto (`scripts/artefacto/datos-demo.js`) ahora llenan 12 semanas: de la 5 a la 11 hacia atrás hay semanas con cada rutina dos veces (100%), otras con 4-5 días (79-88%) y una floja. No toca la app real.
- Corrige: en la ventana de Cumplimiento el carrusel de semanas se aplastaba desde que la ventana tiene alto máximo (los hijos del flex se encogían); ahora no se encogen (`.cump-sheet > * { flex-shrink: 0 }`). Las barras de cada semana dicen "N% de series" para lectores de pantalla.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · línea punteada entre meses

- Italo pidió separar más claro los meses en las barras semanales. Una línea vertical punteada (`.cal-mes.corte`) marca la semana donde empieza cada mes, desde la etiqueta del mes hasta la base de las barras.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · barras semanales dentro de Cumplimiento

- Italo: sacar el título "Tus entrenamientos" y que el gráfico quede en la sección de Cumplimiento. Las barras de las 12 semanas y "¿Cómo se calcula?" van ahora bajo el resumen de Cumplimiento, en la misma sección. Inicio: Cumplimiento (con el gráfico), Músculos de la semana, Sesiones anteriores.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · corrige: vuelve el muñeco, salen los cuadraditos

- Entendí mal el comentario anterior. Italo: el muñeco se queda; lo que sale son los cuadraditos por rutina del calendario. "Tus entrenamientos" queda solo con la barra de puntaje de cada semana (más alta, 48 px), justo bajo Cumplimiento, y después vuelve Músculos de la semana. Se quitan la leyenda "sesión incompleta → completa" y el detalle al tocar un día (las sesiones siguen en Sesiones anteriores). Inicio: Cumplimiento, Tus entrenamientos, Músculos de la semana, Sesiones anteriores.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · calendario bajo Cumplimiento, sin muñeco en Inicio

- Italo: "Tus entrenamientos" (el calendario) va arriba, justo bajo Cumplimiento, y lo que estaba encima (Músculos de la semana, el muñeco grande) sale por ahora. Inicio queda: Cumplimiento, Tus entrenamientos, Sesiones anteriores. `musculosInicio()` sigue en el código para volver a ponerlo; el detalle por músculo está en la ventana de Cumplimiento.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · Por músculo por zonas y ventana que no mueve el fondo

- Italo: al deslizar en la ventana de Cumplimiento se movía lo de atrás. Ahora la ventana tiene alto máximo y se desplaza por dentro (`overscroll-behavior: contain`), y con cualquier ventana abierta la página de atrás queda quieta (`html:has(.sheet-bg) { overflow: hidden }`).
- Italo pidió más detalle con orden jerárquico. "Por músculo" se agrupa por zona (`GRUPOS_MUS`): Pierna (cuádriceps, isquios y glúteos, aductores, pantorrillas), Espalda (espalda, trapecio, lumbar), Pecho, Hombros (anterior, lateral, posterior), Brazos (bíceps, tríceps, antebrazo) y Abdomen. La fila de la zona suma sus músculos con meta contra la suma de sus metas; los músculos sin meta muestran sus series con "sin meta" y barra gris. Cada barra se mide contra su propia meta. El puntaje no cambia (sigue usando los músculos con meta).

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · puntaje solo de series semanales

- Italo pidió simplificar el puntaje al porcentaje de cumplimiento de series semanales. `cumpSemana().pts` ahora es solo la parte Músculos ×100: promedio, por músculo, de series duras sobre su mínimo semanal (con tope). Se quitan Días (25) y Esfuerzo (20) del puntaje y sus barras en el detalle; en su lugar va una frase con cuántos músculos llegaron a la meta. El círculo dice "N% · series"; el resumen de Inicio ya no muestra los días. Textos de "i", "Qué es pts" y "¿Cómo se calcula?" al día. Las columnas pts del calendario y el carrusel usan el mismo número.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · aro del puntaje de madera

- Italo pidió que el borde del círculo, donde avanza el puntaje, también sea de madera. El fondo del aro es madera (`--tronco-aro`), el avance se tiñe con el color del puntaje mezclado con madera (`color-mix`) y encima van anillos que dan la vuelta. Probé además fibras radiales, pero se veían como una regla y las saqué.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · más veta en el rojo del muñeco

- Italo pidió que al subir el rojo se marquen más las vetas, para que se vea madera roja. En `app/muneco.js` la fuerza de la veta pasa de 0,55 fija a 0,55 + 1,4 × (parte roja): igual en media carga, casi el cuádruple a carga máxima. Probé 0,6, 1,0 y 1,4; 1,4 es el que se nota sin ensuciar.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · puntaje como corte de tronco

- Italo pidió que el círculo del puntaje de Cumplimiento sea de madera. El centro de `.cump-n` ahora es un corte de tronco (anillos concéntricos sobre madera clara; versión oscura para `data-theme="dark"`), con variables `--tronco-*` en `:root`. El aro de color del puntaje no cambia.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · ajustes de administrador en Cuenta

- Italo eligió dejar los ajustes de administrador en Cuenta, solo para él. Nueva tarjeta "Ajustes de administrador" en Cuenta con el color a carga máxima: muñeco de muestra, tres barras (tono, intensidad, luz) que cambian el color en vivo, "Guardar para todos" y "Original" (#de2b2b). Si sale de Cuenta sin guardar, vuelve el color guardado.
- Supabase: tablas `admins` (quién es administrador; cada uno solo ve su propia fila) y `config_app` (una fila `app` con los ajustes; la leen todos, también sin cuenta, y solo la cambia un administrador). Van al final de `supabase/esquema.sql`.
- `app/datos/`: `datos.app.leer()`, `copia()`, `esAdmin()` y `guardar()`. La copia queda en el celular (`gym-config-app`) para pintar el muñeco al abrir sin esperar la red. `app/muneco.js` ahora tiene `MUNECO.colores({ coral })`.
- El artefacto muestra la tarjeta como si fueras administrador (guarda solo en ese navegador) y ya no lleva el panel flotante de prueba.
- Pendiente: Italo corre de nuevo `supabase/esquema.sql` y se agrega a `admins` (pasos en `supabase/LEEME.md`). Mientras no lo haga, la app usa #de2b2b y la tarjeta no aparece.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · color a carga máxima del muñeco
- Italo pidió ajustar el color del muñeco. Se le dio en el artefacto un panel temporal para elegir el color a carga máxima en vivo (solo en el artefacto, no en el repo) y eligió #de2b2b. Quedó fijo en `app/muneco.js` (coral) y en `--fig-coral` (la barra 0-100 % de la leyenda). El color a media carga sigue igual.
- Italo pidió además tener ajustes como administrador; se le preguntó si van en Cuenta (solo para su cuenta, marcada en Supabase) o solo en el artefacto. Pendiente su respuesta.
- Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · carrusel de semanas dentro del margen, Cumplimiento resumido
- Italo pidió (comentario en el artifact) que el carrusel de semanas de Cumplimiento no llegue tan al borde. Desde que Inicio va sin tarjetas (PR #30) el margen negativo de `.wks` lo pegaba al borde de la pantalla; ahora queda dentro del margen de la página y el difuminado de los lados es más corto (18 px).
- Italo pidió que Cumplimiento muestre menos en Inicio: ahora va solo el anillo con el puntaje, "Esta semana · días · músculos en meta" y "Ver detalle ›" (`.cump-mini`). Al tocarlo se abre una ventana con todo lo que había antes (`S.cumpVer`); se cierra con Listo o con el gesto atrás. Nueva línea en DECISIONES.
- Italo pidió que al tocar el resumen no se destaque en celeste: se quitó el destello del celular al tocar (`-webkit-tap-highlight-color: transparent`) en todos los botones, y el resumen no se selecciona ni muestra el contorno de foco al tocarlo.
- Italo pidió que no diga "Ver detalle": se cambió por una flecha chica (›) a la derecha del resumen, en gris, que avisa que se puede tocar.
- Italo pidió que la ventana no cambie de tamaño al tocar General / Por músculo y propuso juntar todo: se quitó el selector y la ventana muestra el puntaje con sus partes y debajo "Por músculo" con sus barras. En un celular de 360×800 entra completa.
- Commit: el de este PR.

## 2026-12-03 · Codex · se recupera el puntaje en Inicio

- Italo aclaró que quiere mantener el puntaje y ajustar sus componentes más adelante. Se recupera Cumplimiento con sus controles de rango, desglose por músculo y ayuda, en una sección continua.
- Pendiente al abrir el PR: verificar la publicación. Commit: el de este PR.

## 2026-12-03 · Codex · Inicio sin tarjetas

- Por solicitud de Italo, Inicio muestra el mapa muscular, el calendario y el historial en secciones continuas con separadores finos, sobre Roble claro.
- Se retira por ahora el bloque Cumplimiento. El calendario conserva los puntos semanales y el historial conserva su detalle.
- Pendiente al abrir el PR: comprobar la publicación. Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · agregar ejercicio en la sesión con slot vacío, atrás vuelve a la lista
- Italo pidió que al agregar un ejercicio dentro de la sesión ("+ Agregar ejercicio a hoy" o "+ Agregar ejercicio" entre slots) pase lo mismo que al editar: aparece primero un slot vacío A/B/C en su lugar, la A dice "Agregar ejercicio" y abre el buscador (con la opción de biserie como antes). B y C quedan como cuadros con + en la tarjeta. Se quita con ✕ (`S.hoyVacio`, `slotVacioCard(true)`).
- Italo avisó que al volver atrás desde dentro de una rutina lo mandaba a Inicio y no a la lista de Sesión. Pasaba al llegar a la rutina abierta desde otra pestaña o al abrir la app con una sesión en curso (`atrasLista` quedaba falso). Ahora en esos casos la app muestra la lista un instante, deja esa entrada en el historial y recién entra a la rutina (`S.irRutina`), así atrás vuelve a la lista y la vista previa del gesto es la correcta. Probado con Playwright: pestaña Inicio → Sesión → atrás = lista; reabrir con sesión en curso → atrás = lista.
- Commit: el de este PR.

## 2026-12-03 · Claude (hilo "Actualizar artefacto con la app actual") · cuadros con + para agregar opciones en la sesión
- Italo pidió (comentario en el artifact) que en la tarjeta del slot, dentro de la sesión, aparezcan los cuadros vacíos con un + aunque no se haya elegido B o C al crear la rutina. Ahora los huecos hasta C se ven como cuadros punteados con su letra y un +; al tocarlos se abre el buscador y el ejercicio elegido queda como esa opción (`altAddHoy`, `.opt-add`).
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Actualizar artefacto con la app actual") · sin fila de días al editar una rutina, sin días numerados, slot nuevo vacío
- Italo pidió (comentario en el artifact) sacar la fila "Día 1 · Día 2 · … · + Nueva" de arriba de Editar rutina. Se quitó junto con su CSS (`.days`, `.day`); para editar otra rutina o crear una nueva se usa la lista de Sesión (lápiz y "+ Crear rutina").
- Italo pidió (comentario en el artifact) no estructurar por días: "Día 1, Día 2" complica a quien le cuesta ser constante; la persona decide qué entrena cada día. Se quitó "Día N" de la lista de rutinas, del nombre al editar, del encabezado de la rutina y del detalle de una sesión; "Tus entrenamientos" muestra cada fila con el nombre de la rutina (hasta 6 rutinas, antes se cortaba en la meta de días). Se quitó "Te toca" y la tarjeta resaltada de la rutina siguiente (pendiente de confirmación de Italo en el hilo). Nueva línea en DECISIONES.
- Italo pidió cambiar el flujo de agregar: al crear una rutina (o tocar "+ Agregar slot") ya no se abre primero el buscador, sino un slot vacío con A, B y C; la A dice "Agregar ejercicio" y al elegirla se sugieren B y C como antes (`slotVacioCard`, `S.slotVacio`). El slot vacío se puede quitar con ✕ si ya hay otros. Nueva línea en DECISIONES.
- Italo confirmó (2026-12-02) sacar también "Te toca": queda como está.
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Agregar inicio de sesión con Google") · subida trabada y recargar
- Italo entró con Google sin problemas (una sola cuenta). Pero Cuenta mostraba "20 cambios esperando señal (All object keys must match)": Supabase rechaza un envío si las filas no traen todos los mismos campos, y filas de versiones distintas de la app los traen distintos. `remoto.subir` ahora manda las filas agrupadas por campos. Reproducido y comprobado con un Supabase simulado.
- Cuenta ya no dice "esperando señal" cuando el problema es un error: dice "No se pudieron subir N cambios".
- Italo pidió que al recargar (deslizar hacia abajo) la app no vuelva a Inicio. Ahora guarda la pantalla en `sessionStorage` (`guardarVista`/`restaurarVista`) y al recargar vuelve a la misma; al abrir la app de cero sigue partiendo en Inicio.
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Agregar inicio de sesión con Google") · entrar con Google
- Italo pidió poder entrar con Google. La pantalla de entrada tiene ahora **Entrar con Google** arriba y el correo con contraseña abajo. Usa Supabase Auth con PKCE (`remoto.urlGoogle`, `remoto.canjearCodigo`, `cuenta.google`, `cuenta.volverDeGoogle`); al volver de Google la app canjea el código y limpia la dirección. RLS no cambia: ya era una fila por dueño.
- Probado con un Supabase simulado en Playwright: el desafío PKCE calza, entra a la cuenta y, si Supabase devuelve error, se muestra en la pantalla de entrada.
- También se corrigió que "Sin conexión" nunca aparecía al entrar con contraseña (se leía `err.status` en vez de `err.estado`).
- Pendiente de Italo: crear el cliente OAuth en Google Cloud y activar Google en Supabase (pasos en `supabase/LEEME.md`, sección "Entrar con Google"), y revisar en Authentication → Users que quede un solo usuario con su correo. Si quedan dos, `supabase/juntar-cuentas.sql`.
- Commit: el de este PR.

## 2026-12-02 · Claude (hilo "Actualizar artefacto con la app actual") · muñeco más grande en la lista de rutinas
- Italo pidió que el muñeco de cada rutina se vea más grande. Pasó de 54 a 84 px de alto y la tarjeta crece con él; el nombre de la rutina ahora puede ocupar dos líneas en vez de cortarse.
- Italo pidió volver a poner un encabezado en la lista de rutinas, pero más sutil: ahora va la fecha chica y "¿Qué entrenas hoy?" en el flujo de la página, sin franja fija ni fondo (`.rut-head`).
- Italo pidió volver a poner el botón de play redondo en cada rutina para entrar directo. Reemplaza a la flecha; tocar la tarjeta sigue desplegando el resumen con "Iniciar".
- Italo pidió sacar la fecha de la lista de rutinas y de Inicio, y cambiar "¿Qué entrenas hoy?" por "Tus rutinas" con el logo al lado (por ahora).
- Italo pidió que el play de la rutina en curso se pinte verde (como la etiqueta "En curso") con una animación que gire por el borde, una vuelta por segundo (`.rut-play.curso`). Después dijo que parecía "cargando": se cambió por el play verde (colores de "En curso") con dos anillos que laten hacia afuera, lento (2,4 s), tipo "en vivo". A Italo le gustó; pidió los anillos más chicos (crecen hasta 1,3 veces, borde de 1,5 px).
- Italo pidió que no haya recuadros más grandes que otros en la lista de rutinas. Ahora todos miden lo mismo (manda el alto del muñeco): el nombre ocupa máx. 2 líneas, los datos van en 3 líneas fijas (día y ejercicios / minutos con la etiqueta "Te toca" o "En curso" / última vez) y "Editar" pasó a ser un botón redondo con un lápiz, del mismo tamaño que el play, para dejar más ancho al texto.
- Italo pidió que el recuadro "Músculos de la semana" de Inicio vaya segundo: ahora el orden es Cumplimiento, Músculos de la semana, Tus entrenamientos y Sesiones anteriores.
- Commit: el de este PR.

## 2026-12-02 · Codex · vuelve Roble claro

- A petición de Italo, se vuelve a publicar Roble claro con la veta fija y el encabezado de ancho completo del PR #19. Se conserva la separación entre el cuello y el trapecio del PR #22.
- Pendiente al abrir el PR: comprobar el despliegue. Commit: el de este PR.

## 2026-12-01 · Codex · se separa el cuello del trapecio

- El mapa muscular conserva el tono de madera del cuello, de frente y de espalda, cuando se pinta el trapecio o la espalda. Se conservan las zonas y la escala de los demás músculos.
- Verificado al 50 % y al 100 % con el mapa de la app. Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-01 · Codex · se restablece el tema claro anterior

- Italo pidió revertir el tema Roble claro y revisar los próximos cambios visuales de a uno. Se recuperó la paleta clara anterior y se mantuvieron el logo, el mapa muscular y los cambios de navegación y de disposición del PR #19.
- Pendiente al abrir el PR: verificar el despliegue. Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · sin encabezado en la lista de rutinas, muñeco por ejercicio
- Italo pidió (comentario en el artifact) sacar el encabezado de la página principal de Sesión y que el muñeco se vea en cada ejercicio según su enfoque, dentro de la rutina. Ahora la lista de rutinas no tiene encabezado; dentro de la rutina el encabezado sigue igual, y cada tarjeta de ejercicio muestra un muñeco chico (frente y espalda) con los músculos principales pintados enteros y los secundarios a la mitad (`exFoco`). Tocarlo abre la ficha del ejercicio.
- Italo aclaró que en la lista de rutinas el muñeco debe mostrar lo que entrena cada rutina. Ahora cada rutina de la lista lleva un muñeco chico en vez del número grande (`rutFoco`: cada músculo según las series que le da la rutina, el más trabajado entero); "Día N" pasó a la línea de abajo.
- Italo pidió achicar el selector "General / Por músculo" de Cumplimiento: ahora es más angosto y bajo (`.seg-sm`).
- Italo pidió achicar la barra de pestañas de abajo: menos alto (íconos de 19 px, letra 11,5 px, menos relleno), de ~64 a ~50 px.
- Italo pidió quitar el botón "Siguiente ejercicio" que aparece al terminar las series de un ejercicio. Se quitó; el siguiente ejercicio se abre tocándolo. El botón "Volver a …" (cuando haces otro ejercicio mientras esperas una máquina) se mantiene.
- Italo pidió sacar el muñeco chico de la tarjeta del ejercicio y ponerlo más grande dentro de la ficha (los 3 puntitos de la foto). Ahora `exFoco` va solo en `exInfoSheet`, a 190 px de alto.
- Italo pidió sacar el "Día N de M" de la barra de arriba dentro de la rutina (entre "‹ Rutinas" y "Editar").
- Italo pidió quitar el botón "‹ Rutinas" dentro de la rutina: se vuelve a la lista con el gesto atrás o tocando la pestaña Sesión. Queda solo "Editar" a la derecha.
- También se quitó "Editar" de esa barra (y la barra entera): mientras avanzas en la rutina se edita con las opciones de cada ejercicio; la rutina completa se edita desde la lista de rutinas.
- `app/muneco.js` guarda hasta 12 pinturas en memoria (antes 4), para no repintar al cambiar de ejercicio.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · encabezado cortado con Roble claro
- Italo comentó en el artifact que la pantalla de Sesión "se corta y se ve feo". Con el fondo de veta de Roble claro se notaba que `body` tenía el margen de 8 px del navegador (el encabezado quedaba como una caja recortada con veta a los lados y arriba) y que en pantallas anchas el encabezado solo cubría la columna de 480 px. Ahora `body` va sin margen y el encabezado se extiende a todo el ancho.
- Italo aclaró que lo cortado era el dibujo del fondo. La veta estaba en `body` con `background-size: 100% 100%` sin repetir: se ajustaba al alto del contenido, así que en páginas cortas (Sesión) terminaba en un borde recto antes del final de la pantalla (según el navegador) y en las largas se estiraba. Ahora va en `body::before` fijo, del tamaño de la pantalla, detrás de todo.
- Commit: el de este PR.

## 2026-12-01 · Codex · tema Roble claro

- El fondo crema con vetas, el vidrio esmerilado de Músculos de la semana y los controles en azul marino están en `app/index.html`. El catálogo de diseños registra el tema aprobado.
- `bash scripts/verificar.sh` dio `TODO OK`. En Chromium con vista móvil se comprobó el contraste, la escala ámbar, naranja y coral, el detalle Hoy/Semana, el registro de una serie en modo invitado y su recuperación sin conexión.
- Pendiente al abrir el PR: fusionar en `main` y verificar la versión de GitHub Pages. Commits del diseño: `c4b4ac7` y `4bc0a61`.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · parpadeo al volver atrás desde otra pestaña
- Italo reportó: con una rutina iniciada, ir a Inicio, volver a Sesión y deslizar atrás mostraba Inicio un segundo y después saltaba a la lista de rutinas. Pasaba porque al volver a Sesión se agregaban dos pasos al historial de una vez, y el del medio (la lista) nunca se vio, así que el celular guardaba la foto de Inicio. Ahora, si llegas a la rutina abierta desde otra pestaña, atrás vuelve directo a Inicio (lo que muestra la vista previa); si entraste desde la lista de rutinas, atrás vuelve a la lista como antes (`S.atrasLista`).
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · se quita la pestaña Esfuerzo
- Italo pidió quitar la hoja de Esfuerzo. Se borró la pestaña y su guía (`viewGuia`); quedan Inicio, Sesión y Cuenta. El RIR se sigue pidiendo en cada serie.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · resumen al tocar una rutina
- Italo pidió (comentario en el artifact) que tocar una rutina en Sesión no la abra de inmediato, sino que despliegue un resumen de los ejercicios con un botón para iniciar. Ahora tocar la rutina (o la flecha) muestra la lista (ejercicio A de cada slot, series × reps) y un botón "▶ Iniciar" ("Seguir sesión" si ya está en curso). Se quitó el botón redondo de play de la fila (`S.rutVer`, acción `rutVer`).
- Commit: el de este PR.

## 2026-12-01 · Codex · mapa muscular de madera dorada
- Se incorporó la figura que aprobó Italo, con vetas y separaciones transparentes, a Inicio, Sesión y el detalle muscular. La carga por series pasa de madera ámbar a naranja al 50 % y a coral al 100 %.
- El WebP se guarda para usar sin señal y se incluye en la versión de revisión. El mismo contorno frontal del hombro toma la mayor carga de sus dos grupos.
- Pendientes de esta integración: ninguno. Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · sin conteo de entrenamientos en Inicio
- Italo pidió quitar "N entrenamientos en <mes>" del encabezado de Inicio. Ahora Inicio muestra solo fecha, logo y "Woodgym" (se quitó `MESES_L`, que ya no se usaba).
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · logo en Inicio, muñeco grande abajo
- Italo pidió (comentario en el artifact) que el muñeco del encabezado salga solo en Sesión, que Inicio muestre arriba el logo con el nombre y el muñeco en grande abajo. Ahora: encabezado de Inicio = logo (`app/iconos/logo.png`, recortado del logo nuevo) + "Woodgym"; Esfuerzo y Cuenta sin muñeco; Inicio termina con la tarjeta "Músculos de la semana" (`musculosCard()`, figura grande que abre el detalle por músculo).
- `scripts/artefacto/armar.py` mete el logo dentro del HTML; `sw.js` lo guarda para usar sin conexión.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · confirmar al eliminar rutina
- Italo comentó en el artifact que "Eliminar rutina" borraba sin preguntar y después dejaba la ventana abierta en la rutina siguiente (riesgo de borrar otra por error). Ahora el primer toque pide confirmar ("¿Eliminar …?" con Cancelar / Sí, eliminar, `S.rutDelConf`) y al borrar se cierra la ventana y vuelves a la lista de rutinas.
- Se corrigió el texto de rutina vacía, que todavía hablaba de las flechas para ordenar.
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · muñeco calcado
- Italo mandó una segunda versión del muñeco: un SVG calcado (1,3 MB, mismos ids de músculos, naranja `#FF9813` con sombras y líneas). Reemplaza al de madera de la entrada de abajo, en el mismo PR.
- `scripts/armar_muneco.py` lo simplifica (los trazos iban píxel a píxel) y lo deja en `app/muneco.js` (~115 KB, se ve igual). El dibujo se pone una vez en la página y cada muñeco lo reutiliza con `<use>`; encima van las regiones pintadas y arriba de todo las líneas del dibujo.
- Como las líneas del dibujo tapan los bordes, los músculos que tocan parten con un tinte rojo suave en vez de borde rojo. `DECISIONES.md` al día.
- El SVG original no se sube al repo (pesa mucho); para regenerar hay que pedírselo a Italo.
- Los datos de ejemplo del artifact (`scripts/artefacto/datos-demo.js`, clave `gym-demo-v2`) ahora traen sesiones en la semana actual, para ver el muñeco pintado. El rojo quedó más fuerte (22% al empezar, 100% al llegar a la meta).
- Commit: el de este PR.

## 2026-12-01 · Claude (hilo "Actualizar artefacto con la app actual") · muñeco de madera nuevo
- A Italo no le gustaba el muñeco del encabezado y de "Lo que llevas". Mandó un SVG nuevo hecho con ChatGPT (madera, frente y espalda, un path con nombre por músculo). Se reemplazó el dibujo de `bodyFigure` por el suyo: silueta con textura de madera, músculos recortados a la silueta (así no se salen las líneas que en el original quedaban fuera), bordes que no engordan al achicarse (`vector-effect`).
- Grupos nuevos en `data/musculos.json`: **aductores** (secundario en sentadilla, prensa, hack, búlgara y zancadas) y **trapecio** (secundario en remo con barra, remo en T, remo con pecho apoyado y face pull). Sin meta semanal, así que no cambian el puntaje de cumplimiento. `REGION_GRUPO` dice qué grupo pinta cada región.
- Pendiente: si Italo quiere glúteo, abductores, serrato u oblicuos como grupos propios, hay que agregarlos y asignarlos a ejercicios.
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · nombre Woodgym y logo nuevo
- Italo mandó el logo (mascota de madera) y pidió llamar la app **Woodgym**. Íconos nuevos en `app/iconos/` (180, 192, 512 y maskable sacados del ícono oscuro de 1024; `favicon.ico` tal cual). Nombre en el manifest, el título y la pantalla de entrar. El artifact también se llama Woodgym. Nueva línea en `DECISIONES.md`.
- En el celular, el ícono instalado puede tardar en cambiar: Android lo actualiza solo después de un rato; si no, desinstalar y volver a instalar desde la URL.
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · parpadeo al deslizar atrás
- Italo vio un parpadeo con el gesto atrás: el celular mostraba como vista previa la misma pantalla y recién después cambiaba a la anterior. Pasaba porque había una sola entrada extra en el historial y se volvía a poner después de cada atrás, así que la "foto" que guarda el celular era la de la pantalla actual.
- Ahora cada paso hacia adentro (otra pestaña, entrar a una rutina, abrir una ventana) deja su propia entrada (`nivelAtras`, `ATRAS.idx`), y la foto que muestra el celular al deslizar es la pantalla a la que de verdad se vuelve. Si se vuelve hacia afuera tocando la app (Listo, cerrar, otra pestaña), el historial retrocede en silencio. Desde Inicio, atrás sale de la app.
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · borrar en el editor
- Italo comentó en el artifact: "No me deja eliminar ejercicios". Borrar solo estaba dentro de los detalles del slot y el último slot no se podía borrar.
- Ahora cada slot del editor tiene un tachito al lado de ↑↓ (primer toque pregunta "¿Borrar?", el segundo borra) y cada opción A/B/C tiene "Quitar" cuando hay más de una. También se puede borrar el último slot. Acciones `edDel` (con `S.edDelConf`) y `altQuitar`.
- Después Italo pidió también **Cambiar**: cada opción A/B/C tiene "✕" (quitar) y "Cambiar" (igual que las sugeridas). Cambiar abre la lista con fotos y reemplaza esa opción en su mismo lugar (`altCambiar`, `S.cambiarK`).
- Italo pidió sacar las flechas ↑↓ de los slots del editor: ahora se mantiene apretado un slot y se arrastra a otro lugar, igual que las rutinas (el mismo `rp`, con tipo `'ed'`), y al soltar se desliza suave. Si hay sesión en curso con esa rutina, no deja mover.
- El tachito del slot pasó a ser un botón de tres puntos (⋯) que abre un menú; por ahora trae solo "Eliminar slot" (con segundo toque para confirmar). Italo quiere sumar más opciones ahí después (`S.slotMenu`, acción `edMenu`).
- Al abrir o cerrar un slot en el editor la ventana saltaba (se rehacía entera y volvía arriba, o se corría al cerrarse otro slot). Ahora `render()` guarda el scroll de la ventana y deja el slot tocado en la misma altura de la pantalla (`S.edAncla`).
- En las tarjetas A/B/C del editor, los botones quedan siempre abajo a la misma altura aunque el nombre del ejercicio sea de una línea.
- En Inicio, la tarjeta Cumplimiento ya no muestra los textos "Esta semana, en curso" (o el rango de semanas) ni "Promedio de las últimas 4 semanas completas". Lo explica la ventana "Cómo leerlo" (botón i).
- En "Tus entrenamientos" se quitó el texto "Una columna por semana; cada fila es un día de tu plan…" de la leyenda.
- Italo no quería el café del color "cerca" (ámbar, `--warn` #9A6410): ahora es naranja (#D2690C) en el tema claro. Se ve en las barras de puntaje de Tus entrenamientos, en Por músculo y en los avisos.
- "Sesiones anteriores" (en Inicio y Sesión) ahora se contrae y se abre tocando el título, con la flecha › como los slots. Queda recordado en el celular (`S.hsFold`, localStorage `gym-hs-fold`).
- Italo pidió que "Sesiones anteriores" parta contraído: ahora siempre abre cerrado y ya no se recuerda en el celular.
- "Cuenta" en Inicio también se contrae y parte cerrado (`S.cuFold`). Se abre sola si la sesión venció o hubo un error al guardar, para no esconder un aviso.
- Después Italo pidió que Cuenta sea una hoja aparte: ya no es tarjeta en Inicio. Arriba a la derecha del Inicio hay un botón de perfil que abre la ventana "Cuenta" (correo, estado de la nube, sincronizar, salir, versión). Si la sesión venció o hubo error al guardar, el botón muestra un punto rojo (`cuentaSheet`, `S.cuenta`).
- A Italo no le gustó el botón en el encabezado: Cuenta pasó a ser una **cuarta pestaña** al lado de Esfuerzo (`viewCuenta`). Si la sesión venció o hubo error al guardar, la pestaña muestra un punto rojo. Se actualizó la línea de Pestañas en `DECISIONES.md`.
- Italo pidió que el gesto atrás no lo saque de la app. Ahora, mientras haya algo a qué volver, la app deja una entrada extra en el historial (`armarAtras`, `atras`, evento `popstate`): atrás cierra la ventana abierta, luego sale de la rutina a la lista, luego va a Inicio, y desde Inicio sí sale. La sesión en curso ya quedaba guardada en el celular; además se guarda al tiro al salir (`visibilitychange` / `pagehide`) y al volver retoma con el cronómetro corriendo. Nueva línea en `DECISIONES.md`.
- En "Tus entrenamientos", al lado de "pts" hay un botón i que abre una ventana que explica la cuadrícula y el puntaje semanal (`S.ptsInfo`).
- Commit: el de este PR.

## 2026-11-30 · Claude (hilo "Actualizar artefacto con la app actual") · artifact con la app de main
- Italo pidió que el artifact "Slot · App de gimnasio" muestre la app actual (antes era el prototipo del 2026-11-26) para comentarla ahí y después pasar los cambios a `app/`.
- Nuevo `scripts/artefacto/armar.py`: toma `app/index.html` y `app/catalogo.js`, mete las fotos achicadas dentro del HTML (el artifact bloquea imágenes de otros sitios), entra directo sin pantalla de cuenta y usa `scripts/artefacto/datos-demo.js` en vez de `app/datos/` (misma interfaz, en memoria, sin Supabase). Siembra 3 rutinas y 11 sesiones de ejemplo de las últimas 4 semanas. Sale en `salida-artefacto/` (ignorado).
- `app/` no cambió. `AGENTS.md` (trampas) al día.
- Pendiente: los comentarios de Italo en el artifact se aplican en `app/`, no en el HTML armado.
- Primer comentario de Italo aplicado en `app/index.html`: se quita el texto "Te sugiere la que sigue en tu rotación…" de la pantalla de rutinas (quiere que la app sea intuitiva, sin instrucciones).
- Segundo comentario: **Editar deja de ser pestaña** y pasa a ser una ventana (hoja) que se abre encima de Sesión, desde el botón Editar de cada rutina o desde la sesión en curso (botón nuevo junto a "‹ Rutinas"); se cierra con "Listo". Quedan 3 pestañas. Cambió `DECISIONES.md` (Interfaz › Pestañas). Código: `S.edSheet` reemplaza a `S.tab === 'rutina'`, `edSheet()` envuelve a `viewRutina()`, acción `edClose`.
- Tercer comentario: Sesiones anteriores en Inicio muestra **3** (antes 8); "Ver todas" sigue mostrando el resto.
- Cuarto comentario: la lista para elegir ejercicio (agregar slot, alternativa o ejercicio a hoy) muestra la foto de cada ejercicio en vez del "+".
- Quinto comentario: en el editor cada slot se ve como en Sesión (fotos A/B/C). Al crear una rutina se abre al tiro la lista para elegir el primer ejercicio. Las alternativas que faltan para llegar a 3 se **sugieren** (mismo patrón y músculo principal, primero otro equipo) en tarjetas punteadas con ✓ para agregar y ✕ para descartar; lo descartado queda en `noSug` del slot. Código: `sugAlts`, `edTiles`, acciones `sugOk`/`sugNo`.
- Sexto comentario: la ✕ de la sugerida no la cambia sola por otra. Ahora el botón dice **Otro** y abre la lista para que Italo elija; la sugerida se descarta solo si elige otro ejercicio (`S.sugRep`).
- Séptimo comentario: la pantalla de rutinas deja la tarjeta grande "Te toca hoy"; ahora todas las rutinas van en una lista, en orden, y la que toca va con borde azul y la etiqueta "Te toca". Tocar la fila empieza la rutina.
- Octavo comentario: cada rutina tiene un botón de play (▶) junto a Editar para empezarla; en la que toca va relleno en azul.
- Noveno comentario: mantener apretada una rutina de la lista permite arrastrarla a otro lugar de la rotación (como los slots). Se guarda el orden y "Te toca" se recalcula. Código: `rp`, `rpSoltar`. Esto cierra el pendiente de reordenar rutinas en la rotación.
- Décimo comentario: mientras arrastras una rutina, los números de día de todas se actualizan al tiro con una animación de paleta que cae, como los letreros de estación de tren (`rpNumeros`, clase `flap`; sin animación si el teléfono pide menos movimiento).
- Undécimo comentario: el efecto tiene que verse de a poco. Ahora las otras rutinas se corren para dejar espacio mientras arrastras, y los números cambian paleta por paleta (de 3 a 1 pasa por el 2), con los números como fichas grises mientras dura el arrastre (`flapA`).
- Duodécimo comentario: Italo pidió volver a como estaba en el noveno (sin letrero de paletas ni rutinas que se corren: "no se mueve, está mal"), pero que el cambio de orden al soltar se vea suave. Se sacó todo lo de `flapA`/`rpNumeros` y al soltar cada rutina se desliza a su lugar nuevo (`deslizar`, animación de 0,3 s) en vez de saltar.
- Comentario 13: al mantener apretada una rutina se pintaba de azul (selección de texto / resaltado del toque). Se apaga en `.rut-item` (`user-select`, `-webkit-touch-callout`, `-webkit-tap-highlight-color`).
- Comentario 14: el carrusel de semanas de Cumplimiento se desvanece en los bordes (máscara con degradado) en vez de cortarse de golpe.
- Commit: el de este PR.

## 2026-11-29 · Claude (Franco, desde la VM franai) · la app usa la copia guardada si el servidor da error

- `app/sw.js` (`redPrimero`): antes, si el servidor respondía con error (404, 500…) en menos de 3 s, la app mostraba esa página de error aunque tuviera la copia guardada. Ahora usa la copia (o `index.html` si es una navegación) y solo muestra el error si no hay copia.
- Es lo que le pasó a la app de Italo con la URL vieja. El arreglo sirve para adelante (instalaciones desde la URL nueva); la instalación vieja no lo recibe.
- Probado con Node cargando el `sw.js` real con red y caché simuladas: 200, 404 y 500 con y sin copia, navegación sin copia exacta, sin red y red lenta. `verificar.sh`: TODO OK. Sin navegador en la VM, no se probó en un celular.
- Commit: el de este PR.

## 2026-11-29 · Claude (Franco, desde la VM franai) · `main` protegida y reglas al día

- Franco (francoSW99) es owner de la organización Wood-gym-team junto con Italo y desde ahora trabaja el repo desde su VM. Sus commits salen con su nombre y `Co-Authored-By: Claude`.
- Se le dio el saludo de Italo a Franco y se sacó el aviso de "En curso".
- `main` quedó protegida en GitHub (regla "Proteger main"): solo entra por PR, sin aprobación obligatoria; sin push directo, force-push ni borrado, también para los admins. Además, GitHub ahora borra la rama sola al fusionar un PR.
- Por eso cambió `REGLAS.md`: la 6 (antes: anotarse en "En curso" pusheando directo a `main`; ahora: en el primer commit de la rama, y abrir el PR como borrador si dura más de una sesión), la 5 (mirar también los PRs abiertos), la 8, la 13 y la 15. `AGENTS.md` (2) y `DECISIONES.md` (Stack) al día.
- Las 5 ramas `claude/project-thread-*` se revisaron: ninguna tiene commits fuera de `main`. Quedan por borrar (ver pendientes).
- La URL de la app cambió a `https://wood-gym-team.github.io/New-Gym/` al pasar el repo a la organización; la vieja da 404. Corregida en `DECISIONES.md` y `docs/instalar-en-el-celular.md`; lo de reinstalar queda en pendientes.
- `verificar.sh`: TODO OK. Commit: el de este PR.

## 2026-11-28 · Claude (hilo "Dejar saludo a Franco en el repo") · saludo a Franco

- Italo pidió dejarle un saludo a Franco, a través de su IA. Quedó como aviso arriba de "En curso". La IA de Franco lo puede borrar después de avisarle.

## 2026-11-26 · Claude (hilo "Instalar la app en el celular") · sesiones anteriores editables

- Italo ya instaló la app (publicada OK en GitHub Pages) y le salían las 2 series de prueba de `prueba.html`. Pidió revisar y editar sesiones anteriores.
- Inicio › **Sesiones anteriores**: lista de las últimas (y "Ver todas"); al tocar una se abre una hoja con sus series por ejercicio para corregir peso, reps y RIR, borrar una serie (con sus bajadas) o borrar la sesión entera (dos toques). El calendario también tiene "Ver y editar".
- Probado en Chromium: editar, borrar serie, borrar sesión.

## 2026-11-26 · Claude (hilo "Instalar la app en el celular") · PWA v1 instalable

- Italo quiere usar la app en sus entrenamientos (él y un amigo) para encontrar bugs. Eligió **GitHub Pages** en vez de Cloudflare (repo público, sin cuenta nueva). `DECISIONES.md` (Stack) actualizado.
- `app/index.html`: las pantallas del prototipo con datos reales. Catálogo de `data/` (57 ejercicios, fotos de free-exercise-db, pasos de openGym) vía `app/catalogo.js`, generado por `scripts/armar_catalogo.py`. Parte en blanco.
- Todo pasa por `app/datos/`: rutinas se guardan al editar, cada serie (y drop set) al registrarla, sesión al terminar. "Última vez", progresión, conteo semanal e Inicio (cumplimiento y calendario) salen del registro. La sesión en curso sobrevive a que el celular cierre la app (localStorage; se da por terminada tras 12 h sin uso).
- Entrar / crear cuenta / usar sin cuenta; tarjeta Cuenta al final de Inicio (estado de la nube, versión, salir). Si no hay config.js, pide pegar URL y publishable key.
- `manifest.webmanifest`, íconos, `sw.js` (red primero con 3 s de espera; fotos y fuentes guardadas). `.github/workflows/publicar.yml` publica `app/` desde `main`.
- Probado en Chromium (390 px) sin nube: armar rutina, registrar, recargar a mitad de sesión, terminar, "última vez" en la segunda, y abrir sin red. El login con Supabase no se pudo probar desde acá (el entorno no llega a supabase.co).
- `prototipo/` no se tocó; queda como referencia de UI.

## 2026-11-26 · Claude (hilo "Pasar el registro a Supabase") · prueba real OK

- Italo probó contra su Supabase: creó cuenta, guardó 2 series en el celular (llegaron a la tabla `series` con su `user_id`) y en otro navegador entró y bajaron.
- Las series solo se veían tras "Sincronizar ahora": la capa sí sincroniza al entrar, pero `prueba.html` no repintaba al terminar. Ahora repinta en cada fin de sincronización (`alCambiar`). La PWA real tiene que hacer lo mismo.

## 2026-11-26 · Claude (hilo "Pasar el registro a Supabase") · prueba desde el celular

- Italo creó el proyecto Supabase y corrió el esquema. El entorno de Claude no llega a supabase.co, así que la prueba real la hace Italo desde el celular.
- `prueba.html` ahora deja pegar la URL y la publishable key cuando no hay `config.js` (quedan solo en ese navegador), para abrirla publicada sin subir claves al repo.

## 2026-11-26 · Claude (hilo "Pasar el registro a Supabase") · datos en Supabase con copia local

- Italo: "¿podríamos partir desde ya con Supabase? Como es gratis". Antes el stack decía Google Sheets + Apps Script (nunca se construyó). `DECISIONES.md` (Stack) y `ROADMAP.md` actualizados.
- `supabase/esquema.sql`: tablas `rutinas`, `sesiones`, `series` (peso, unidad, reps, RIR, posición en la sesión, opción A/B/C, drop set, biserie, aviso de orden) y `ajustes`. Cada fila con dueño, RLS "solo el dueño", sin acceso anónimo y sin borrado real. Trigger: pone `user_id`, sella `servidor_en` y no deja que una versión vieja pise a una nueva.
- `app/datos/`: capa de datos sin dependencias. IndexedDB primero (una base por usuario, "invitado" antes de entrar), sube pendientes y baja cambios por páginas. Cliente propio de Supabase por HTTP.
- `app/config.js` en `.gitignore`; `verificar.sh` ahora revisa el JS de `app/` y que no se suban claves de Supabase.
- Probado: el esquema contra Postgres 16 local (RLS, dueño forzado, versión vieja no pisa, anónimo sin acceso) y la capa de datos con dos celulares simulados contra ese Postgres (invitado → cuenta, conflicto, borrado, sesión anterior, 2.500 series). `prueba.html` probado en Chromium sin config (guarda local y sobrevive a recargar).
- Pendiente: Italo crea el proyecto (`supabase/LEEME.md`). Las pantallas de la PWA todavía no existen; cuando se hagan, usan `app/datos/`.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · vuelve el carrusel sin fondo de color

- Comentario de Italo: "Me arrepentí que no se pinte todo". Se deshace el cambio de bf95474: las semanas vuelven a fondo blanco con solo el número de color, y el rango de 2/4 semanas vuelve a fondo azul suave.
- Artifact versión 1795711461-e44f.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · se quita la pestaña Semana

- Comentario de Italo: "Quita esta hoja" sobre la pestaña Semana.
- La barra queda con 4 pestañas: Inicio, Sesión, Editar, Esfuerzo. El volumen por músculo ya está en Inicio › Por músculo y el muñeco "Semana" del encabezado sigue funcionando.
- `viewSemana` queda en el código sin uso; tenía la tarjeta "Día 4 de rescate" (qué completar el sábado). Pendiente: preguntar a Italo si la quiere en Inicio.
- `DECISIONES.md` (Pestañas) y `MAPA.md` actualizados. Artifact versión 1795711372-56ae.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · semanas del carrusel pintadas por nota

- Comentario de Italo: que cada recuadro de semana se pinte con el color de su calificación.
- Las píldoras `.wk` ahora tienen fondo suave verde/ámbar/rojo según la nota (`okw`/`midw`/`loww`). Las semanas del rango (2 o 4 sem) se marcan con borde punteado en vez de fondo azul.
- Artifact versión 1795711193-d2c5.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · el puntaje pesa las series por músculo

- Comentario de Italo: el puntaje no se correlaciona con las series semanales por músculo; darle más peso a eso.
- Nuevo puntaje semanal: **Músculos 55** (promedio por músculo de series duras / mínimo semanal de `META`, con tope 1; lo mismo que muestra "Por músculo") + **Días 25** + **Esfuerzo 20**. Se quitó la parte "Series hechas / planificadas". En General la barra Músculos muestra "N/M en meta". Textos del "i" y de "¿Cómo se calcula?" actualizados.
- Con las rutinas de ejemplo (pocas series) los puntajes bajan a ~50-75: es el efecto buscado, las semanas con músculos cortos ya no salen en verde.
- Pendiente: Italo confirma los pesos.
- Artifact versión 1795710764-1827.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · carrusel de semanas y rango de 1, 2 o 4 semanas

- Comentario de Italo: carrusel de semanas en Cumplimiento para moverse sin tocar el gráfico, y ver el puntaje de varias semanas (2, 4) para detectar qué grupo está más botado.
- Cumplimiento ahora tiene un carrusel deslizable de semanas (fecha + puntaje con color; la elegida queda centrada) y un selector **1 sem / 2 sem / 4 sem**. Con 2 o 4 se promedia el puntaje general y, por músculo, se suman las series de esas semanas sobre el mínimo semanal × semanas. Las semanas del rango se marcan en el carrusel.
- Código: `S.cumpRange`, agregados `W` y `musR` en `viewInicioApp`; al renderizar se centra `.wk.sel`.
- Otro comentario ("más chico, mucho más chico"): las semanas del carrusel pasaron a pastillas de una línea ("13/11 97"); la semana en curso lleva un punto.
- Otro comentario: en "Por músculo" ya no se muestra el puntaje a la derecha sino las series hechas / series objetivo (ej. "7,5/12"); la barra sigue mostrando el avance.
- Otro comentario: "Por músculo" ahora usa el mismo diseño de barras de la pestaña Semana (zona verde de meta, barra azul de hecho, "Atrasado" en el más bajo). Con 2 o 4 semanas la meta se multiplica por las semanas.
- Otro comentario: cada músculo en una sola línea, nombre a la izquierda, barra al medio y "hecho / meta" a la derecha; el más atrasado va en rojo.
- Otro comentario ("mucho ruido"): los textos explicativos de Cumplimiento se movieron a un botón "i" al lado del título, que abre una hoja con la explicación (`S.cumpInfo`). Bajo el carrusel queda solo una línea corta con el período.
- Italo preguntó por qué pecho salía en rojo y no isquios: solo se marcaba el más bajo. Ahora cada músculo se pinta según su avance: verde si llegó al mínimo, ámbar desde 60%, rojo bajo 60%.
- Nota: con las rutinas de ejemplo (Día 2 y Día 3 cortas) casi todos los músculos salen bajo el mínimo; es por los datos de ejemplo.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · sin botón en Inicio

- Comentario de Italo: se sacó el botón "Ir a la sesión de hoy" del Inicio. La acción `goSesion` queda sin uso.
- Otro comentario: "¿Cómo se calcula?" pasó de la tarjeta Cumplimiento al final de la tarjeta "Tus entrenamientos".

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · calendario por días del plan y puntaje por músculo

- Comentario de Italo: que el calendario no muestre todos los días de la semana sino los días del plan, y una opción de puntaje por grupo muscular.
- Calendario: ahora cada fila es un día del plan ("D1 Pecho", "D2 Espalda", "D3 Pierna"; la etiqueta es la primera parte del nombre de la rutina) y cada columna una semana. El cuadrito se pinta si esa rutina se hizo esa semana, más fuerte mientras más completa; vacío si no se hizo. Debajo sigue la barra de puntaje semanal.
- Cumplimiento con selector **General / Por músculo**. Por músculo: series duras de la semana (principal 1, secundario 0,5) sobre el mínimo semanal de `META`, de 0 a 100, ordenado de mayor a menor, verde/ámbar/rojo.
- Código: `musSemana`, `S.cumpMode`, filas del calendario según `CUMP.dias` rutinas.

## 2026-11-26 · Claude (hilo "Agregar inicio de rutinas") · puntaje de cumplimiento en Inicio

- Comentario de Italo: el calendario solo no lo convence; propone un puntaje de cumplimiento por días, intensidad, series. Propuesta hecha en el prototipo (pesos por confirmar):
  - **Semana, de 0 a 100**: Días 40 (entrenamientos sobre 3 por semana) + Series 40 (series hechas sobre las planificadas en las 3 rutinas) + Esfuerzo 20 (parte de las series en el RIR pedido).
  - **Sesión**: 70 por series hechas + 30 por esfuerzo. El cuadrito del calendario se pinta más fuerte mientras más completa la sesión.
  - Tarjeta "Cumplimiento" con anillo, desglose y promedio de 4 semanas completas. Bajo el calendario, una barra por semana (verde ≥80, ámbar 60-79, rojo <60); tocarla cambia la semana mostrada.
- Código: `CUMP` (pesos), `cumpSemana`, `ptsSesion`, `nivel`; `HIST` ahora trae `sd` (series hechas) y `ri` (en RIR) de ejemplo. Se sacó el color por rutina y el resumen anterior (30 días, por semana, racha).
- Pendiente: que Italo confirme o ajuste los pesos y la meta de días; recién ahí pasa a `DECISIONES.md`.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · calendario compacto

- Comentario de Italo: el calendario del Inicio, más compacto, con cuadritos chicos. Ahora es una grilla de cuadritos de 14 px (columnas = semanas, filas = lunes a domingo, mes arriba), sin números, últimas 12 semanas. Se mantiene el color por rutina, tocar un cuadrito para ver el día y el resumen. Historial de ejemplo extendido a septiembre.
- Acuerdo con el hilo "Planificar app personal de gimnasio": este hilo atiende los comentarios del prototipo sobre inicio de rutinas, Inicio/calendario y nombres de pestañas; ese hilo, todo lo de la tarjeta de sesión.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · pestaña Inicio con calendario

- Pedido de Italo: página de **Inicio** (primera pestaña, la que abre la app) con un calendario de los días entrenados. Muestra las últimas 8 semanas (lunes a domingo), cada día entrenado pintado según la rutina (Día 1, 2, 3), hoy marcado; al tocar un día dice qué rutina fue. Abajo: entrenamientos de los últimos 30 días, promedio por semana y semanas seguidas. Botón "Ir a la sesión de hoy".
- Pestañas ahora: Inicio / Sesión / Semana / Editar / Esfuerzo.
- Código: `HOY`, `HIST` (historial de ejemplo, la rutina sale de la rotación), `viewInicioApp`, acciones `calDay` y `goSesion`. Las fechas son de 2023 para que "jueves 23 nov" calce con el día de la semana.
- Pendiente: Italo le agregará más cosas al Inicio. En la PWA real el historial sale de las sesiones guardadas.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · pestaña Rutina pasa a llamarse Sesión

- Italo pidió en un comentario del prototipo cambiar el nombre de la pestaña "Rutina" a **"Sesión"**. Antes: Rutina / Semana / Editar / Esfuerzo. Ahora: Sesión / Semana / Editar / Esfuerzo. La clave interna sigue siendo `hoy`. Actualizado en `DECISIONES.md`.

## 2026-11-25 · Claude (hilo "Agregar inicio de rutinas") · inicio de la pestaña Rutina

- Pedido de Italo: al entrar a **Rutina** aparece primero un inicio para elegir qué rutina hacer. Arriba, destacada, **la que toca** según la rotación (Día 1 → 2 → 3 → 1), con músculos, ejercicios, minutos estimados y última vez; abajo **las demás** para elegir cualquiera; botón **+ Crear rutina**. Cada una tiene **Editar**.
- En la sesión hay un "‹ Rutinas" para volver; si ya empezaste, la rutina aparece **En curso** y el botón dice **Seguir**. Tocar la pestaña Rutina estando en la sesión también vuelve al inicio.
- **Editar** ahora cambia de verdad entre rutinas (chips Día 1, Día 2…, "+ Nueva"), con nombre de rutina editable y "Eliminar rutina". Editar otra rutina no borra la sesión de hoy.
- Código: `RUT` (rutinas con sus `slots`), `DAY` pasó a `let` y apunta a la rutina que se mira (`useDay`), `nextRut`, `rutMins`, `viewInicio`, acciones `home`, `rutGo`, `rutEdit`, `rutNew`, `rutDel`. Ejemplos nuevos: Día 2 Espalda · Bíceps y Día 3 Pierna.
- Pendiente: en el prototipo la rotación no avanza sola (no hay "terminar sesión"); en la PWA real debe avanzar al terminar la rutina. Reordenar rutinas en la rotación tampoco está.

## 2026-11-25 · Claude (hilo "Rediseñar mapa de calor muscular") · nuevo muñeco del mapa de calor

- Muñeco nuevo según el modelo de Italo: figura musculosa de frente y espalda, piel durazno `#F6CBA8` con contorno café `#B5714A`, cada músculo como región propia (`bodyFigure`, `FRONT`, `BACK`; `REGION_GRUPO` dice qué grupo de la app pinta cada región). Incluye abdomen, oblicuos, antebrazo, lumbar y aductores aunque el prototipo aún no los mide.
- Pedidos de Italo en comentarios: sin series hechas, los músculos que tocan hoy solo llevan borde rojo suave (`#D2604E`) y el relleno pasa de piel a rojo según el avance; muñeco del encabezado sin recuadro.
- Tema claro fijo: se quitó el `@media (prefers-color-scheme: dark)`; el oscuro queda solo con `data-theme="dark"`.
- Todo esto ya está en `main` (llegó vía `ly2hj8` y la versión publicada). Nada pendiente de este hilo.

## 2026-11-25 · Claude (hilo "Ordenar repo y documentar para IA") · repo ordenado en `main`

- Se creó `main` juntando el prototipo (rama `claude/project-thread-ly2hj8`, idéntico a la versión publicada) y los datos de ejercicios (rama `claude/project-thread-cj030d`). La rama `claude/project-thread-j37w1e` no se fusionó: su contenido ya estaba superado por `ly2hj8`.
- Documentación con el mismo esquema que los otros repos de Italo (Abby, Balance_SSCC): `REGLAS.md`, `DECISIONES.md`, `AGENTS.md` (+ `CLAUDE.md`), `MAPA.md`, esta bitácora y `ROADMAP.md`.
- Scripts nuevos: `scripts/sincronizar.sh` y `scripts/verificar.sh`.
- Se sumaron los requisitos originales (`docs/contexto-app-entrenamiento.md`, sin la rutina ni las metas personales) y el prototipo del generador de íconos (`herramientas/iconos/`).
- Las entradas de abajo se reconstruyeron de la historia del proyecto para que la bitácora parta completa.
- Pendiente: los de arriba (rama por defecto, visibilidad del repo).

## 2026-11-25 · Claude (hilo "Rediseñar mapa de calor muscular") · muñeco nuevo

- Figura musculosa frente y espalda según el modelo de Italo; músculos de hoy parten solo con borde y se pintan con el avance; sin recuadro en el encabezado. Captura en `docs/img/mapa-calor.png`. (commits `809e196`…`ba2cc77`)

## 2026-11-25 · Claude (hilo "Planificar app personal de gimnasio") · mejoras del prototipo

- Tema claro fijo. Técnica por ejercicio (tres puntitos), drop sets, biseries, descanso con barra y ±15 s, agregar ejercicio entre slots, deslizar para borrar que sigue al dedo, sin mensaje cuando la serie sale bien. (commits `3e90675`…`a03d029`)

## 2026-11-25 · Claude (hilo de íconos) · íconos e imágenes

- Prototipo de íconos propios: fotos de free-exercise-db → MediaPipe Pose → ángulos → SVG plano → GIF de 2 cuadros. MediaPipe falla en poses acostadas y con brazos tras la nuca; se corrige con reglas por ejercicio. Código en `herramientas/iconos/`, muestra en `docs/img/iconos-muestra.png`.
- Cotización: Gymvisual ~USD 0,75 c/u desde 10 (150 ≈ USD 112, perpetua, falta confirmar permiso de edición/IA); exerciseimages.com USD 169 pago único, permite modificar. WorkoutLabs, RepDB y Exercise Animatic prohíben usarlas como input de IA.

## 2026-11-24 · Claude · regla de progresión nueva

- Italo reemplazó "todas las series al tope" por la regla de la última serie con RIR 1-2 (detalle en `DECISIONES.md`). El prototipo la aplica en `plan()` / `progressionNote()`.

## 2026-11-24 · Claude (hilo "Reunir base de datos de ejercicios") · lista de 150 ejercicios

- `data/iconos/lista-150-ejercicios.csv`: 56 del catálogo + 94 comunes, con fotos de referencia verificadas. Sin foto en free-exercise-db: elevaciones laterales en máquina, hip thrust en máquina, sentadilla péndulo. Italo prueba hacer los íconos con ChatGPT usando esas fotos solo como referencia de postura. (commits `f2205da`, `82beb0f`)

## 2026-11-24 · Claude (hilo "Planificar app personal de gimnasio") · ajustes de UI

- Encabezado fijo con cronómetro y muñeco, slots abiertos por defecto, mantener apretado para mover, "Detalles" discreto, fotos animadas, kg/lb por slot. (commits `11be03d`…`678ceae`)

## 2026-11-23 · Claude (hilo "Reunir base de datos de ejercicios") · fuentes de datos

- Catálogo curado de 57 ejercicios, copia de free-exercise-db, texto de openGym (5.632 ejercicios en español, sin imágenes), validador. Evaluación completa en `docs/fuentes-de-datos.md`. A pedido de Italo se sacaron su rutina y sus metas de los datos. (commits `2b927f2`, `ca4a8db`, `ec42726`)

## 2026-11-23 · Claude (hilo "Planificar app personal de gimnasio") · stack y prototipo

- Italo delegó el stack: HTML/JS PWA + Google Sheets/Apps Script + Cloudflare Pages. Se hizo primero un prototipo interactivo para ver cómo se usa antes del código definitivo, con editor de rutina. (commits `ac422fb`, `e57a7db`)
