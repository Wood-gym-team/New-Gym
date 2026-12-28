# Biblioteca científica de Woodgym

Pedido de Franco (2026-12-28): guardar cada fuente completa, con sus datos, y no solo la cita. Sirve para tres cosas: que una IA consulte la fuente antes de escribir algo sobre entrenar, responderle con datos a quien dude, y tener material para contar qué hace la app.

## Qué hay

| Carpeta o archivo | Qué es |
|---|---|
| `fichas/<clave>.json` | Una ficha por fuente: autores, año, enlace, qué midió, en cuántas personas, qué encontró, sus límites, su licencia y **cómo se leyó** |
| `textos/PMC….txt` | El artículo entero, con sus tablas al final. Solo los de licencia CC BY, que lo permite nombrando a los autores. Se les quitaron los correos |
| `numeros.json` | Cada número de entrenamiento que usa la app, en qué archivo está y de dónde sale |
| `INDICE.md` | La lista de todas las fuentes y dónde las usa la app, separadas en leídas enteras, sin copia abierta y a medias por otra razón. Se arma solo |

Los PDF, las tablas originales y los artículos cuya licencia no deja publicarlos están en la carpeta privada del proyecto (`ciencia/pdf` y `ciencia/xml`), no aquí: el repo es público.

## Cómo se busca

```
python3 scripts/ciencia.py buscar "deload week volume"
python3 scripts/ciencia.py ver bell2023
```

Busca en las fichas (en español) y en los textos completos (en inglés). No necesita instalar nada ni una clave, así que sirve igual para Claude, Codex, ChatGPT o una persona.

## Cómo se agrega una fuente

1. `python3 scripts/ciencia.py traer PMC10933212` baja el artículo si es abierto y arma la ficha. Si no es abierto, copia una ficha parecida y llénala a mano.
2. Léelo y completa `tipo`, `muestra`, `resultado` y `limites`. `lectura` dice la verdad: `texto`, `lector` (el texto completo, pero a través de un lector de páginas que lo resume: si vas a usar un número nuevo, confírmalo en el original), `resumen`, `pagina` (página oficial) o `indirecta` (otro sitio lo cuenta).
   Si buscaste el texto completo y no está abierto, agrega `"sin_copia": "AAAA-MM-DD"` con la fecha: así nadie lo busca de nuevo por error. No uses copias subidas sin permiso.
3. Si la app va a usar un número, anótalo en `numeros.json`.
4. `python3 scripts/ciencia.py armar`

## Qué revisa `verificar.sh`

`python3 scripts/ciencia.py revisar` falla si:

- un estudio que cita la app o una postura no tiene ficha;
- un número registrado cambió en el código y nadie actualizó su fuente;
- aparece una constante nueva con números en un archivo de entrenamiento y no está anotada.

Cada número dice su estado: `fuente` (sale de una fuente), `criterio` (lo eligió una persona; la fuente apoya la idea, no el número exacto) o `persona` (lo pone quien usa la app). Lo que es criterio se dice como criterio, también en la pantalla «¿De dónde sale?».
