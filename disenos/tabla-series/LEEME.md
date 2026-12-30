# Diseños guardados de la tabla de series

Francois (2026-12-30) eligió la opción A, «Limpia», que es la que está en la app. Pidió guardar estas dos por si se quiere cambiar más adelante.

| Diseño | Cómo se ve | Dónde está el código |
|---|---|---|
| Tabla anterior (publicada hasta el 2026-12-30) | `actual-2026-12-30.webp` | Commit `43aa608` de `main` (PR 270): `app/index.html` y `app/sesion.js` |
| Opción C, «Foco», con sus cambios | `opcion-c-foco.webp` | `foco.patch`, sobre el commit `43aa608` |

Para retomar una, mira su código y pásalo a mano al bloque «Diseño «Limpia» de la tabla» de `app/index.html`: no copies los archivos enteros, porque se perdería lo que haya cambiado después. Para ver la C completa:

```
git worktree add ../foco 43aa608
cd ../foco && git apply ../New-Gym/disenos/tabla-series/foco.patch
```
