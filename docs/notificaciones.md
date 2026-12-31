# Notificaciones

Pedidas por Francois el 2026-12-31: que la gente **vuelva** y **use más la app**. Se prenden todas con un solo botón, sin elegir por tipo.

## Qué llega

Máximo **una al día**. Si ese día calzan dos, sale la primera que siga siendo cierta. Cada una se revisa de nuevo justo antes de mandarla: si ya entrenó, no llega el recordatorio.

| Aviso | Cuándo | Ejemplo |
|---|---|---|
| Hoy toca | media hora antes de la hora en que suele entrenar (12:30 si aún no se sabe) | Hoy toca Pierna · 6 ejercicios, unos 32 min |
| Quedó pendiente | 12:30 del día siguiente, solo si está libre | Ayer quedó Pierna · Hoy tienes el día libre: hazla hoy o muévela a otro día |
| Te falta un día | domingo 12:30, si está a uno de su meta y no hay rutina | Llevas 2 de 3 |
| Tu semana | domingo 19:30 | ¡Cumpliste tu semana! 3 de 3 días |
| Para motivar | dos días libres de la semana, 12:30: un logro suyo y un mensaje de ánimo | Subiste a 45 kg en Curl femoral sentado |
| Volver | a los 8, 15 y 29 días sin abrir la app; después, silencio | Tu rutina te espera |
| Plan terminado | 12:30 del día siguiente | Terminaste tu plan |

Aparte del límite, y solo si salió de la app entrenando: terminó el descanso, terminó el cardio, o el entrenamiento lleva 30 minutos abierto. Pueden llegar unos segundos después de la hora justa.

Reglas de entrenador: nunca se sugiere entrenar dos veces el mismo día, y lo pendiente no se propone para hoy si mañana tocan los mismos músculos.

## Por qué así: los estudios

- **Un aviso ayuda, poco pero de verdad.** Bidargaddi 2018 (1.255 personas, 89 días): 3,9 % más de uso de la app en las 24 horas siguientes, con el mayor efecto a las 12:30. De ahí las 12:30. [Enlace](https://pmc.ncbi.nlm.nih.gov/articles/PMC6293241/)
- **Recordar sube la asistencia.** Habla y Muller 2021 (2.463 socios de gimnasio, correos casi semanales): 13 % más asistencia semanal. Dato del resumen. [Enlace](https://link.springer.com/article/10.1007/s10683-020-09693-5)
- **Muchos avisos dejan de funcionar.** HeartSteps, Klasnja (37 personas, hasta 5 al día): el efecto partió en +66 % y llegó a cero cerca del día 28. De ahí el máximo de uno. [Enlace](https://pmc.ncbi.nlm.nih.gov/articles/PMC6401341/)
- **Volver después de faltar.** Milkman 2021 (61.293 socios): el programa que más funcionó premiaba volver tras faltar, y los recordatorios iban 30 minutos antes. Solo el 8 % de los programas duró después de terminar. [Enlace](https://bcfg.wharton.upenn.edu/?p=2660)
- **Los mensajes genéricos cansan.** Wohllebe 2021 (17.500 personas, app de una tienda, no de gimnasio): cada mensaje semanal extra subió las desinstalaciones. De ahí que usen datos de la persona. [Enlace](https://real.mtak.hu/138580/1/IM_2021_02_Wohllebe.pdf)

Que sea uno al día, los días de cada aviso y los plazos para volver son propuesta de Claude a partir de esto: ningún estudio probó justo esta combinación.

## Los mensajes para motivar

Son propios de Woodgym y llevan un dato de la persona o su próxima rutina (`notifAnimo` en `app/notificaciones.js`). Cada semana toca otro:

- «Ya son 52 días entrenados» · Todos tuyos. Mira cuánto has avanzado.
- «Un entrenamiento a la vez» · El próximo es Espalda.
- «Llevas 3 semanas cumpliendo tu meta» · Vamos por la que sigue.
- «Hoy es tu día libre» · Disfrútalo. Después viene Pierna.
- «Lo que haces por ti se nota» · Entra y mira tu progreso.

Francois había pedido frases de famosos del fitness. Al ver el riesgo de que parezca que respaldan la app, eligió solo mensajes propios (2026-12-31). No dan consejos de entrenamiento, porque eso necesita una fuente.

## Cómo funciona

1. La app calcula los avisos (`notifLista`), porque ahí está el plan, y los sube con su hora. Se rehacen solos con cada cambio.
2. En Supabase, `avisos_tic` mira cada 10 segundos si hay uno que toca. Solo entonces despierta la función `supabase/functions/avisos`.
3. `avisos_tomar` descarta los que ya no son ciertos y la función los manda, cifrados, por Google, Apple, Mozilla o Microsoft.
4. `app/sw.js` lo muestra. Al tocarlo, se abre la pantalla que corresponde.

Las llaves las crea la función la primera vez y quedan en una tabla cerrada: nadie las copia ni van al repo.

## Para activarlo (una vez)

1. Fusionar el PR: la función se publica sola (`desplegar-conector.yml`).
2. En Supabase → **SQL Editor** → **New query**, pegar entero `supabase/cambios/0002-avisos.sql` → **Run**.
3. En la app: Cuenta → Notificaciones → **Activar**, y después **Enviar una de prueba**.

Si falta el paso 2, la app dice «Todavía no están listas» y no pide el permiso.

Si algo no llega, en el SQL Editor: `select status, return_message, end_time from cron.job_run_details order by end_time desc limit 5;` y `select status_code, content, created from net._http_response order by created desc limit 5;`

## Límites

- En iPhone llegan solo con Woodgym instalada en la pantalla de inicio (iOS 16.4 o más).
- Si alguien rechaza el permiso, la app no lo puede pedir otra vez: tiene que cambiarlo en los ajustes del celular.
- Widgets y el entrenamiento en vivo con la pantalla bloqueada quedan para la App Store.
