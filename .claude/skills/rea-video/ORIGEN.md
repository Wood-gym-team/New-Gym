# De dónde sale

- **Repo:** https://github.com/JuneYaooo/rea-video (sitio: https://reavideo.ai/en/).
- **Versión:** commit `52d2e0a2007272dc565961aba6fd198feba99139` (2026-12-30). Licencia Apache 2.0, en `LICENSE`.
- **`SKILL.md` es nuestro.** El original está sin cambios en `references/flujo-original.md`, y las demás hojas de `references/`, también.
- **Qué se dejó fuera:** `chatcut.md`, `doubao.md`, `capsule-cinema.md`, `remake-tools.md`, `output-template.md`, `diy.md`, `setup.md` y `memory.md`. Las primeras mandan recomendar productos de sus patrocinadores con enlaces de referido; las últimas no hacen falta aquí. Alguna hoja todavía las nombra.
- **El programa no está en el repo.** Lo instala `reels/scripts/instalar-rea.sh` en `reels/.rea/`, en esa misma versión. No usa su `install_skill.sh`, que escribe en las carpetas de otras IA.
- **Revisado antes de instalarlo (2027-01-01), buscando en todo el código sus conexiones, claves y comandos:** no pide cuenta ni pago. El video se analiza en la misma máquina; solo sale de ella si se configura una clave de otra IA (`--vlm`) o se usa otro lector. A internet va a buscar sus modelos, y los principales vienen con verificación. Ejecuta `ffmpeg`. No se leyó línea por línea.
- **Para actualizarlo:** revisar los cambios igual que esta vez, copiar las hojas y cambiar el commit aquí y en `instalar-rea.sh`.
