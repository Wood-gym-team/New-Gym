# DECISIONES.md · lo vigente, en un solo lugar

> Esto es lo que está decidido **hoy**. Si algo de otro documento (incluido `docs/contexto-app-entrenamiento.md`) choca con esto, manda esto.
>
> **No se cambia por iniciativa propia.** Solo cuando el usuario lo pide o lo aprueba. Al cambiar algo: se edita acá, se pone la fecha nueva, y se agrega una entrada en `BITACORA.md` que diga qué había antes y por qué cambió (ver `REGLAS.md` 7).
>
> Entre paréntesis: fecha y quién lo decidió.

---

## Producto

- App **personal** de un solo usuario (Italo), en español de Chile. Sin publicidad, sin pagos, no va a tiendas de apps. (Italo, 2026-11-23)
- El problema central: elegir rápido una alternativa equivalente cuando una máquina está ocupada, llevar las series duras por músculo en la semana y saber cuándo subir peso. (Italo, 2026-11-23)
- **La app parte en blanco.** La rutina personal de Italo no va en el repo ni en los datos; él arma, ordena y edita sus días y ejercicios a mano. (Italo, 2026-11-23)
- El foco por ahora es la app; las consultas de series y volumen de su rutina vienen después. (Italo, 2026-11-23)

## Stack

- HTML + JS **sin framework**, como **PWA**. Sin bundlers ni npm salvo que el usuario lo apruebe. (Italo delegó, 2026-11-23)
- Datos (registro de sesiones y series, rutinas y ajustes) en **Supabase, plan gratis**. Reemplaza a Google Sheets + Apps Script, que no se llegó a construir. (Italo, 2026-11-26)
  - **Primero en el celular** (IndexedDB) y se sincroniza solo cuando hay señal; la app funciona entera sin internet.
  - **Cuentas por usuario y Row Level Security desde el inicio**: cada fila tiene dueño y nadie ve las de otro. Hoy lo usa solo Italo, pero queda lista para más usuarios.
  - Se entra con **Google** (botón principal) o con correo y contraseña, ambos por Supabase Auth. Google usa el flujo PKCE por HTTP, sin librería. Mismo correo = misma cuenta. (Italo, 2026-12-02)
  - **Crear cuenta con correo** (Italo, 2026-12-03): pide correo, nombre, contraseña y repetir contraseña (deben coincidir, mínimo 6 caracteres) y entra al tiro. El nombre va en `user_metadata.nombre` y se muestra en Cuenta. **Confirmar el correo queda pendiente** ("Confirm email" sigue apagado en Supabase): la app ya sabe manejarlo ("Revisa tu correo", Reenviar, el enlace entra solo), así que basta prenderlo cuando Italo lo decida.
  - Toda la lectura y escritura pasa por `app/datos/`; el resto de la app no habla con Supabase.
  - En el cliente va **solo la clave pública** (publishable/anon), y tampoco se sube al repo: va en `app/config.js` (ignorado) y en las variables del repo para publicar. La clave secreta y la contraseña de la base nunca salen de Supabase.
  - Sin librería de Supabase: cliente propio por HTTP en `app/datos/remoto.js` (sigue la regla de no usar npm).
  - Si dos aparatos editan lo mismo gana el cambio más reciente; borrar es marcar `borrado`.
  - **Ajustes de administrador** (Italo, 2026-12-03): los ajustes que valen para toda la app van en la tabla `config_app` de Supabase; todos la leen y solo la cambian los usuarios de la tabla `admins`. Se ven en **Cuenta**, solo para un administrador. Quién es administrador se decide en Supabase, no en el repo (es público). Desde el 2026-12-04 el color del muñeco ya no es de administrador (ver Opciones de diseño).
- **Comentarios con burbuja** (Italo, 2026-12-03): en Cuenta, cualquier usuario activa una burbuja flotante que se arrastra y lo sigue por toda la app. Al tocarla deja escribir un comentario o marcar un punto de la pantalla y comentar ahí. Se guardan en la tabla `comentarios` de Supabase con la pantalla, la ventana abierta y el punto; cada uno ve solo los suyos y los administradores ven todos en Cuenta → Ver comentarios, donde los marcan como resueltos y pueden ir al punto. Sin señal o sin cuenta quedan en el celular y se envían después.
- **Cuenta de Claude para los comentarios** (Italo, 2026-12-03): para que Claude lea, responda y marque como resueltos los comentarios cuando Italo lo pida, hay un usuario de Supabase aparte en la tabla `lectores_comentarios`; las políticas `lector_lee` y `lector_responde` le dejan leer todos los comentarios y cambiar solo `resuelto` y `respuesta`. Sus datos van como variables de entorno del entorno de Claude, nunca en el repo; se usa con `scripts/leer_comentarios.py`. Nunca se usa la clave secreta (service_role). Se eligió esto en vez de un botón de copiar. Quien comenta ve si se resolvió y la respuesta en **Cuenta → Mis comentarios** (los administradores siguen con Ver comentarios, que ahora muestra la respuesta).
- **Versiones de prueba de los PR** (Italo, 2026-12-04): al publicar, cada PR abierto de este repo queda en `https://wood-gym-team.github.io/New-Gym/pr/N/` y se borra al cerrarlo. Un administrador las abre desde Cuenta → Ajustes de administrador → Versiones de prueba, con su misma cuenta y datos, y vuelve con el aviso "Volver a la oficial". La lista muestra solo los 2 PR más recientes y un campo para buscar otro por número o nombre (Italo, 2026-12-04). Sirve para probar en el celular cambios grandes antes de aprobarlos.
- Hosting en **GitHub Pages**, publicado solo desde `main` con GitHub Actions; URL fija `https://wood-gym-team.github.io/New-Gym/` (cambió al pasar el repo a la organización Wood-gym-team; la vieja, `italocarreran.github.io/New-Gym/`, da 404). Sirve gratis porque el repo es público; si vuelve a privado, se pasa a Cloudflare Pages. Reemplaza "Cloudflare Pages" (2026-11-23). (Italo, 2026-11-26)
- La URL y la publishable key de Supabase van como **variables del repo** (`SUPABASE_URL`, `SUPABASE_CLAVE`) y el workflow arma `app/config.js` al publicar. (2026-11-26)
- Scripts de datos en Python 3 sin dependencias. (2026-11-23)
- Rama oficial: **`main`**. (Italo, 2026-11-25)
- **`main` protegida** en GitHub (regla "Proteger main"): solo entra por PR, sin aprobación obligatoria; sin push directo, force-push ni borrado, también para los admins. Al fusionar un PR la rama se borra sola. (Franco, 2026-11-29)

## Datos e imágenes

- **free-exercise-db** (dominio público): se usan sus datos y **sus fotos**. (2026-11-23)
- **openGym**: **solo el texto** (nombres e instrucciones en español). **Sus imágenes nunca** (licencia privada de Gymvisual). (2026-11-23)
- No usar imágenes de ExerciseDB, WorkoutLabs, RepDB ni Exercise Animatic. (2026-11-23 / 2026-11-25)
- Catálogo curado propio en `data/ejercicios.json` es la fuente de verdad de músculos y equivalencias. (2026-11-23)
- Conteo semanal ponderado: **principal = 1, secundario = 0,5**. Configurable. (2026-11-23)
- Metas semanales por músculo: las define el usuario en la app (`meta_semanal: null` por defecto). (2026-11-23)

## Progresión y esfuerzo (Italo, 2026-11-24, reemplaza "todas las series al tope")

- Rango de repeticiones + **RIR 1-2 en cada serie**. Es normal que las reps bajen de serie en serie (10, 9, 8).
- Se registra **peso, reps y RIR** de cada serie.
- **Subir peso** cuando la **última serie** llega al tope del rango con RIR 1-2. Salto de **~5-8%** o el mínimo del equipo. Con el peso nuevo la última serie debería caer cerca del mínimo.
- **Sesión siguiente al salto**: RIR ≥ 3 → el salto fue chico, subir más. Bajo el mínimo → fue grande, bajar un poco.
- Descanso: **2-3 min en compuestos**, 60-90 s en aislados.
- Al iniciar un ejercicio: mostrar peso/reps/RIR de **cada serie de la sesión anterior** y la **meta de reps por serie de hoy**.
- Compuestos siempre a 1-2 RIR. Aislados a 1-2 RIR salvo la última serie, que puede ir al fallo. Explicar por qué (fallar en sentadilla cansa mucho y aporta poco). (Italo, 2026-11-23)

## Interfaz (aprobada en el prototipo)

- Celular primero: una columna de máx. 480 px, todo con el pulgar, registrar una serie en pocos toques. (2026-11-23)
- **Opciones de diseño** (Italo, 2026-12-04): en Cuenta, un botón "Opciones de diseño" que abre una ventana para cada usuario con el color del fondo (el tema, abajo) y el color del muñeco a 0% y a 100% de carga, cada uno con "Volver al original" (0%: la madera natural; 100%: #de2b2b; la media carga queda entre los dos). El color del muñeco va en su propia ventana y se guarda solo con "Confirmar". El color del muñeco se guarda en los ajustes de cada cuenta y no cambia nada para los demás; reemplaza el color de administrador del 2026-12-03.
- **Tema de color** (Italo, 2026-12-04): Roble oscuro es el tema por defecto. En Cuenta → Opciones de diseño se puede elegir Roble oscuro, Roble claro, Fresno claro, Verde bosque o Carbón. La elección se aplica de inmediato y se guarda en el dispositivo. Las paletas usan la misma estructura y conservan los colores configurados del mapa muscular. La preferencia es independiente del modo del sistema.
- **Nombre y logo** (Italo 2026-11-30): la app se llama **Woodgym** (antes "Slot"). El ícono es la mascota de madera sobre fondo oscuro; los originales venían en `wood-gym-logo.zip` y en `app/iconos/` quedan los tamaños que usa la app (180, 192, 512, maskable y favicon).
- **Pestaña Progreso** (Italo, 2026-12-04): nueva pestaña entre Sesión y Cuenta (Inicio · Sesión · Progreso · Cuenta) que reúne los gráficos, en este orden (Italo, 2026-12-04): **Constancia** (días y series por semana, con promedios y el cambio de las últimas 4 semanas contra las 4 anteriores), **Fuerza estimada** (por músculo y por ejercicio con su gráfico; en Por músculo las zonas van cerradas y al tocar una se ven sus músculos, Italo 2026-12-05; las de un solo músculo, Pecho y Abdomen, van al final; Por ejercicio va agrupado por la zona de su músculo principal, con el avance promedio y cuántos ejercicios tiene, cerrado hasta tocarlo) y **Cumplimiento** al último (semanas, puntaje y Por músculo, con las zonas cerradas y Pecho y Abdomen al final, igual que en Fuerza; Italo 2026-12-05). Cada parte se pliega tocando su título, **parte cerrada** (Italo, 2026-12-04) y cerrada muestra solo su número; desde Inicio se abre la parte que tocaste; sin botones para saltar entre partes (Italo, 2026-12-04). Inicio queda igual a la vista, pero sus resúmenes de Cumplimiento y Avance de fuerza ya no abren una ventana: llevan a su parte de Progreso. Esto reemplaza las ventanas de detalle de las líneas "Cumplimiento resumido en Inicio" y "Avance de fuerza".
- **Pestaña Entrenamiento** (Italo, 2026-12-05): la pestaña "Sesión" pasa a llamarse **Entrenamiento**, y la lista de rutinas lleva arriba "Entrenamiento" en vez de "Tus rutinas". Su columna en la barra de abajo es un poco más ancha para que el nombre quepa. Donde abajo dice "Sesión" como pestaña, hoy es Entrenamiento.
- Pestañas: **Inicio** (primera; puntaje de cumplimiento, mapa muscular, calendario de entrenamientos e historial), **Sesión** (entrenar; antes se llamaba "Rutina") y **Cuenta** (correo, estado de la nube, sincronizar, salir; antes era una tarjeta al final de Inicio). **Editar ya no es pestaña**: es una ventana que se abre encima de Sesión (botón Editar de cada rutina y de la sesión en curso); antes era la pestaña Editar. La pestaña **Semana** se quitó: el volumen se consulta al tocar el mapa muscular de Inicio, y el muñeco sigue en el encabezado de la rutina en Sesión. (2026-11-23; nombre "Sesión" e Inicio por Italo, 2026-11-25; Semana quitada por Italo, 2026-11-26; Editar como ventana y Cuenta como pestaña por Italo, 2026-11-30; pestaña Esfuerzo (guía de RIR) quitada por Italo, 2026-12-01)
- **Botón Empezar entrenamiento** (Italo, 2026-12-04): arriba en Inicio, un botón grande "Empezar entrenamiento" abre una ventana "¿Qué entrenas hoy?" con las rutinas que tienen ejercicios (tocar una entra a la sesión) y "+ Crear rutina" (abre Editar con un slot vacío; al tocar Listo, si ya tiene ejercicios, entra directo a la sesión). Con una sesión en curso el botón cambia a "Seguir entrenamiento" con el nombre de la rutina y la retoma. La lista de rutinas de Sesión sigue igual.
- **Entrenar sin rutina** (Italo, 2026-12-04; antes "Entrenamiento libre"): en "¿Qué entrenas hoy?" está "Entrenar sin rutina", una sesión sin rutina que parte vacía y donde se agregan ejercicios sobre la marcha (con su sesión anterior y meta, como siempre). No se guarda como rutina ni aparece en la lista de rutinas, salvo mientras está en curso; la sesión se llama y queda en el historial como "Sin rutina". La ventana muestra unas 3 rutinas y se baja dentro de la lista para ver las demás; "Entrenar sin rutina" y "+ Crear rutina" quedan siempre a la vista. Al terminar una sesión sin rutina (con series hechas) se ofrece **guardarla como rutina**, con un nombre sugerido según las zonas que trabajó y la aclaración de que la sesión ya quedó guardada igual; si se guarda, esa sesión queda unida a la rutina nueva (Italo, 2026-12-05).
- **Inicio en secciones continuas** (Italo, 2026-12-03): Cumplimiento, el mapa muscular, el calendario y el historial se separan con líneas finas. El puntaje y sus controles siguen disponibles mientras Italo decide qué ajustar.
- **Puntaje = cumplimiento de series semanales** (Italo, 2026-12-03): el puntaje es solo el porcentaje de series: por cada músculo, series duras de la semana sobre su mínimo semanal (con tope en 100%), promediado. Reemplaza el puntaje de Músculos 55 + Días 25 + Esfuerzo 20.
- **Orden de Inicio** (Italo, 2026-12-03): Cumplimiento y Músculos de la semana (el muñeco se queda). Sesiones anteriores pasó a Cuenta. Dentro de Cumplimiento, bajo el resumen, van las barras de puntaje de las últimas 12 semanas, sin título propio; los cuadraditos por rutina se quitaron.
- **Avance de fuerza** (Italo, 2026-12-04): la sobrecarga progresiva se mide con la **fuerza estimada (1RM estimado)** de la mejor serie de cada semana: `peso × (1 + (reps + RIR) / 30)`. Por ejercicio, un gráfico semana a semana; por músculo, el % de avance promedio de los ejercicios donde es principal (así se comparan ejercicios livianos y pesados). Va en Inicio debajo del muñeco, como resumen que abre una ventana. No cambia el puntaje de cumplimiento (que sigue siendo volumen de series).
- **Por músculo por zonas** (Italo, 2026-12-03): en el detalle de Cumplimiento los músculos van agrupados por zona (Pierna, Espalda, Pecho, Hombros, Brazos, Abdomen), con el total de la zona arriba y sus músculos debajo, incluidos los que no tienen meta.
- **Cumplimiento resumido en Inicio** (Italo, 2026-12-03): Inicio muestra solo el puntaje, la semana, los días y los músculos en meta, con una flecha chica (›). Al tocarlo se abre una ventana con el detalle completo: rango de semanas, carrusel, el puntaje con sus partes y, debajo, Por músculo (los dos juntos, sin selector).
- **Gesto atrás del celular** (Italo 2026-11-30): navega dentro de la app. Primero cierra la ventana abierta, después vuelve de la rutina a la lista de rutinas (siempre: desde el 2026-12-03, si llegas a la rutina abierta desde otra pestaña o al abrir la app con una sesión en curso, la app pasa un instante por la lista para que atrás vuelva a ella), después va a Inicio, y solo desde Inicio sale de la app. Recargar la página (deslizar hacia abajo) deja la misma pantalla; abrir la app de cero parte en Inicio (Italo, 2026-12-02). Salir o cerrar la app no termina la sesión en curso: el cronómetro sigue y al volver queda donde estaba (hasta 12 horas sin movimiento). Las ventanas se cierran con el gesto atrás con su propia animación (bajan), sin la animación de cambio de página (Italo, 2026-12-04; en Android con `CloseWatcher`, en iPhone sigue el historial).
- Todos los slots abiertos por defecto; se pliegan a mano. Mantener apretado para reordenar; advierte solo si queda antes de uno más importante. (2026-11-24)
- Encabezado fijo: título chico, cronómetro iniciar/pausar con estimado, muñeco de músculos. (2026-11-24; desde el 2026-12-01, por Italo: el muñeco va arriba **solo en Sesión**; Inicio lleva arriba el logo con "Woodgym" y el muñeco en grande antes del calendario. Desde el 2026-12-01 (tarde), por Italo: la **lista de rutinas de Sesión va sin encabezado** y cada rutina muestra un muñeco chico con lo que entrena; dentro de la rutina sigue el encabezado con el muñeco del día, y la ficha de cada ejercicio (los 3 puntitos) muestra un **muñeco grande con su enfoque** (principal entero, secundario a la mitad))
- Opciones A/B/C con foto animada de 2 cuadros; solo se anima la del ejercicio en curso. kg/lb por slot. (2026-11-24 / 2026-11-25)
- Sin advertencias en las tarjetas; progresión y equivalencia van en un "Detalles" discreto. Sin mensaje cuando la serie salió bien. (2026-11-24 / 2026-11-25)
- **Sesión parte en un inicio**: la rutina que toca según la rotación (sugerida), las demás para elegir cualquiera, y botón para crear rutina; cada una se puede editar. Editar tiene chips por rutina. Desde el 2026-11-30 todas van en una sola lista en orden de rotación y la que toca solo va marcada ("Te toca"), sin tarjeta grande aparte. (Italo, 2026-11-25; lista única por Italo, 2026-11-30)
- **Sin días numerados ni rotación** (Italo, 2026-12-02): la app es para alguien a quien le cuesta ser constante por tiempo, así que la persona decide qué rutina hace cada día. Las rutinas se muestran solo con su nombre, sin "Día N" ni "Te toca"; esto reemplaza la parte de rotación de la línea anterior. El calendario sigue registrando los entrenamientos de cada semana.
- **Slot nuevo parte vacío** (Italo, 2026-12-02): "Crear rutina" y "+ Agregar slot" no abren el buscador; agregan un slot vacío con las opciones A/B/C. La A dice "Agregar ejercicio"; al elegirla se sugieren B y C para confirmar (✓ / Otro). Desde el 2026-12-03 agregar un ejercicio dentro de la sesión también parte con el slot vacío.
- Técnica por ejercicio con los tres puntitos de la foto; drop sets; biseries entre slots seguidos; descanso con barra y ±15 s; agregar ejercicio entre slots; deslizar para borrar serie. (2026-11-25)

## Mapa de calor muscular (Italo, 2026-11-25)

- Figura de frente y espalda. Desde el 2026-12-01, se usa la **madera dorada aprobada por Italo** con vetas y separaciones transparentes. Cada zona toma la carga del grupo correspondiente. El hombro frontal comparte contorno y usa el mayor valor entre deltoides anterior y lateral.
- El color parte en madera ámbar al 0 %, pasa por el naranja de los hombros de la referencia al 50 % y llega al coral del pecho al 100 %. Las vetas se mantienen visibles. (Italo, 2026-12-01)
- Aductores y trapecio son grupos sin meta semanal. Oblicuos cuentan como abdomen, glúteo y abductores como isquios y glúteos, romboides y dorsal como espalda. Serrato y tibial se mantienen en madera base.
- En el encabezado va sin recuadro, con el conteo de series al costado.

## Íconos de ejercicios

- Decisión: **íconos propios**. Figura plana, vista lateral, músculos principales en rojo `#E5484D` (secundarios al 45%), equipo gris oscuro, 2 cuadros inicio/fin. (2026-11-25)
- **Pendiente de Italo**: elegir entre pipeline propio (MediaPipe), íconos hechos con ChatGPT o comprar (Gymvisual si confirman por escrito que se pueden editar/usar con IA; exerciseimages.com como respaldo). Ver `BITACORA.md`.
