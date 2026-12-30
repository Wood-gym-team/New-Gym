# REGLAS.md · obligatorio, sin excepciones

> Se lee **entero y primero** en cualquier sesión, antes de tocar nada (antes incluso que `AGENTS.md`). Es corto a propósito.
>
> Este repo lo trabajan **varios chats de IA en paralelo** (varios hilos de Claude, y quizás ChatGPT/Codex u otra persona con su IA). Ninguno ve lo que hace el otro en tiempo real. No hay bloqueo ni aviso automático. Estas reglas, `git log`, `DECISIONES.md` y `BITACORA.md` son la única forma de no pisarse ni contradecirse.

---

## Al empezar cualquier sesión, en este orden

1. **`git log -n 15`** en `main`. Los commits de Claude salen firmados `Claude <noreply@anthropic.com>`; los de Claude desde la VM de Franco salen con el nombre de Franco y la línea `Co-Authored-By: Claude`. Los de Codex/ChatGPT pueden salir con el nombre del usuario, por eso llevan el prefijo `codex:` (u otro que diga qué IA fue). Si hay un commit reciente que no es tuyo, **lee su mensaje completo**.
2. **Lee `DECISIONES.md` entero.** Es lo vigente. Lo que está ahí no se cambia por iniciativa propia.
3. **Lee `BITACORA.md`** desde "En curso" y "Pendientes abiertos" hasta las últimas entradas.
4. **Trae tu rama al día** con `bash scripts/sincronizar.sh` antes del primer cambio. Trabajar sobre una copia vieja es la forma más común de pisar el trabajo de otro.

## Antes de cambiar algo

5. **Revisa "En curso" en `BITACORA.md` y los PRs abiertos** (`gh pr list` o la pestaña Pull requests en GitHub). Si otro hilo está trabajando en lo mismo (mismo archivo o misma función, de hoy o ayer), **pregúntale al usuario** antes de seguir. No asumas que el camino está libre.
6. **Anótate en "En curso"**: una línea con fecha, quién (nombre del hilo o de la IA), rama y qué vas a tocar, en el primer commit de tu rama. `main` está protegida y no acepta push directo, así que si el trabajo va a durar más de una sesión, **pushea la rama y abre el PR como borrador al tiro**: así los demás lo ven en la lista de PRs aunque todavía no esté en `main`.
7. **Si el usuario pide algo que contradice `DECISIONES.md`**, no lo hagas en silencio: dile qué decisión choca y pregúntale si la cambia. Si dice que sí, actualiza `DECISIONES.md` (con fecha) y agrega la entrada en la bitácora. Así el próximo chat no "corrige" de vuelta lo que el usuario pidió.

## Mientras trabajas

8. **Una rama por tarea**, que sale de `main` y vuelve a `main` **por un PR** (`main` está protegida: no acepta push directo, force-push ni borrado, ni siquiera de los admins). No se acumulan ramas vivas: al fusionar el PR, GitHub borra la rama solo.
9. **No dejes un cambio a medias.** Si no se puede terminar, escribe en la bitácora qué falta, por qué se cortó y cuál es el paso siguiente. La próxima sesión puede ser otra IA sin tu contexto.
10. **Nunca reescribas historia compartida**: nada de `push --force`, `commit --amend` sobre algo subido ni `reset --hard` contra el remoto.
11. **Antes de dar algo por terminado**: `bash scripts/verificar.sh` tiene que terminar en `TODO OK`.

## Antes de cerrar cualquier sesión que cambió algo

12. **Agrega una entrada a `BITACORA.md`** (arriba de todo): fecha · quién · qué se hizo · qué queda pendiente · commit.
13. **Sácate de "En curso"** (en el último commit de tu rama, antes de fusionar) y actualiza "Pendientes abiertos".
14. **Actualiza `DECISIONES.md`** si se decidió algo nuevo, y **`MAPA.md`** si cambió la estructura o una función importante.
15. **Commitea, pushea tu rama y abre (o actualiza) el PR.** Un cambio que queda solo en tu sesión no existe para los demás.

## La intención de cada cambio

Italo y Franco trabajan cada uno con su IA. El código muestra qué cambió, pero no para qué. Eso se escribe en el PR, para que nadie lo deshaga sin querer al juntar trabajos.

16. **Todo PR dice su intención**, con las secciones de `.github/pull_request_template.md`: qué cambia, para qué (y quién lo pidió), **qué no se puede perder al fusionar**, y cruces con otros PR. Si lo abres por API o con `gh`, GitHub no pone la plantilla sola: cópiala. Si el cambio se transforma en el camino, actualiza la descripción.
17. **Antes de juntar trabajos, lee la intención de ambos.** Vale al fusionar un PR y al traer `main` a tu rama. Revisa los PR abiertos y los recién fusionados que tocan los mismos archivos o la misma función (el número sale en el commit, `(#123)`). Hazlo aunque Git no marque conflicto: dos cambios pueden juntarse sin error y aun así anularse, por ejemplo si uno mueve de archivo lo que el otro corrige.
18. **Se conservan las dos intenciones.** Si no se puede, o no está claro, **no elijas tú**: dile al usuario, en simple, qué quería cada cambio, qué se perdería y qué propones. Si uno de los cambios es de la otra persona, tienen que acordarlo entre los dos. Si un PR no dice su intención, búscala en sus commits y en `BITACORA.md`; si no aparece, pregunta, no la inventes.
19. **Después de juntar, comprueba** cada punto de "Qué no se puede perder" de los dos PR, y anota en "Cruces con otros PR" qué chocaba y cómo quedó.

## La base es la ciencia

La app se basa **100 % en la ciencia del deporte y la biomecánica** (Franco, 2026-12-28). Vale para todo lo que afirma, calcula o recomienda sobre entrenar. Detalle, qué fuentes valen y qué falta: `docs/ciencia.md`.

20. **Nada inventado ni estimado por una IA.** Todo número, fórmula, regla, músculo o consejo sale de un estudio científico del deporte, de un libro reconocido de la actividad física o, si no hay, de lo que dice Jeff Nippard (regla 23). Lo que una IA «sabe» no es una fuente.
21. **Busca, abre y lee la fuente antes de escribir el código.** Nunca cites de memoria. Si solo leíste el resumen, dilo.
22. **Deja la fuente anotada** (autor, año, enlace y qué número se usa) en el documento del tema y en el PR.
23. **Si no tienes una fuente, búscala en internet.** Si no hay estudio ni libro, vale lo que dice y recomienda **Jeff Nippard** (Franco, 2026-12-28), con enlace a dónde lo dice y presentado como recomendación suya, no como estudio. Si tampoco hay, **no lo rellenes**: dile al usuario qué buscaste y que decida. Tampoco armes una fórmula propia juntando estudios.
24. **Lo que ya está en la app sin respaldo** está en la lista de `docs/ciencia.md`. No lo uses como base para algo nuevo ni lo cambies por tu cuenta.

## El vidrio, siempre transparente

25. **El efecto de vidrio (glassmorphism) es elegante, minimalista y translúcido, en toda la app y en los seis temas** (Francois, 2026-12-30). No tiene color propio: el tono lo pone el fondo que hay detrás. Sus rellenos van solo en blanco o negro translúcidos, con las variables `--vidrio-…` de `app/index.html`, **nunca** con `--bg`, `--surface` ni otro color del tema (así salió el azul marino que hubo que corregir). Una pantalla o ventana nueva usa esas variables, y se mira en un tema oscuro y uno claro antes de darla por lista. `probar_app.cjs` lo revisa.

## Los errores que no se repiten

El 2026-12-30 Francois creó un plan de verdad y encontró siete errores que ninguna prueba vio. Lo que falló y lo que se hace desde ahora:

26. **Antes de escribir una regla de entrenamiento, pregúntate si un entrenador la recomendaría.** La app puso dos rutinas distintas en un día porque el código calzaba, no porque tuviera sentido, y una prueba lo daba por correcto. Si el resultado le parecería raro a un entrenador, está mal aunque todo pase.
27. **Lo que arma rutinas o semanas se prueba con cientos de combinaciones**, no con un caso: días, minutos, lugares, quién arma y **qué día de la semana se crea**. Lo que se comprueba son reglas que nunca se rompen: una sesión por día, dentro del tiempo, ningún músculo olvidado, piernas con descanso.
28. **Úsala como una persona antes de entregarla:** haz el recorrido completo en un celular de 390 y de 320 px, con nombres largos, a mitad de semana y con historial. Mira la captura: ¿se lee?, ¿se entiende qué hace cada botón?, ¿se puede deshacer?
    Incluye lo que la gente hace de verdad: **no seguir el plan** (entrenar otra rutina, saltarse un día, hacer dos, volver atrás). Lo que la app dice que hiciste sale del registro, nunca del plan.
29. **El ejemplo de la persona no es el texto de la pantalla.** Si cuenta su caso, resuelve el problema general y que el suyo quepa dentro.
30. **Pregunta lo mínimo y no hagas ruido.** Lo que cambia cada semana no se pide al principio. Los consejos y detalles van cerrados. Cada botón dice con palabras qué pasa al tocarlo.
31. **No digas que algo quedó arreglado si no lo pudiste ver.** Lo que solo se comprueba en un iPhone o un Android se anota en «Pendientes abiertos» y se le dice a la persona.

## La bitácora es de solo agregar

Nunca se edita ni se borra una entrada vieja, ni siquiera la propia. Si algo quedó mal, se agrega una entrada nueva que lo corrige. Las únicas secciones que sí se editan son **"En curso"** y **"Pendientes abiertos"**, porque son estado actual, no historia.

## Datos privados y secretos

- La rutina, metas corporales y registros personales de Italo **no van al repo**.
- URLs de Apps Script, IDs de planillas, tokens y claves **no van al repo**. `scripts/verificar.sh` revisa lo más obvio.
- **Ojo: el repo hoy es público en GitHub.** Todo lo que se sube se puede ver.
