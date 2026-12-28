# Diseños aplicados de Woodgym

## Temas de color

**Roble oscuro** es el tema por defecto desde el 4 de diciembre de 2026. Fondo de roble oscuro con veta suave, texto crema y acentos ámbar. Usa el mapa muscular y la escala configurada de la app.

**Roble claro**, disponible en Cuenta → Opciones de diseño → Color del fondo, se aprobó el 1 de diciembre de 2026. Fondo crema con vetas suaves y controles en azul marino. En Inicio, unas líneas finas separan el puntaje, el mapa muscular, el calendario y el historial. Los tonos ámbar, naranja y coral conservan su significado en el mapa. Los estilos están al final del bloque CSS de [la app](../app/index.html).

También están **Fresno claro** (gris cálido y verde oliva), **Verde bosque** (verde oscuro y salvia) y **Carbón** (grafito y azul grisáceo).

## Logo oficial

**Desde el 28 de diciembre de 2026 (Franco)** el logo es la escultura de madera con WoodGym, con cortes diagonales en Wood y Gym en madera: [logo final](logo/oficial/logo-final.png), [imagen original](logo/oficial/logo-oficial.jpg), [escultura](logo/oficial/escultura-oficial.jpg), [escultura transparente](logo/oficial/escultura-transparente.png) e [ícono con fondo oscuro](logo/oficial/icono-oscuro-1024.png). `python3 scripts/armar_logo.py` arma desde los originales todo lo que usa la app en `app/iconos/`. Las dos secciones que siguen son de los logos anteriores y quedan como referencia.

## Nombre gráfico

**Desde el 11 de diciembre de 2026 (Franco)** el encabezado de Inicio usa **WOODGYM en mayúsculas** con las letras de la [imagen de referencia](nombre/woodgym-mayusculas-referencia.jpg) (la G y la M van cortadas). Las letras se recortaron de esa imagen como máscaras (`marca-wood.png` y `marca-gym.png`): la app las pintaba con el color del tema, WOOD con la tinta y GYM con el ámbar, así sirven en los 5 temas. Es más chico que antes: el encabezado bajó de 75 a 57 px. Lo de abajo es el nombre anterior, que queda como referencia.

La opción aprobada el 1 de diciembre de 2026 se usa en el encabezado de Inicio. Lleva **wood** en Open Sans Semibold y **gym** en Open Sans Regular, todo en minúsculas.

| Variante | Archivo |
| --- | --- |
| Transparente para superficies claras | [PNG](nombre/woodgym-transparente.png) |
| Fondo claro de la app | [PNG](nombre/woodgym-claro.png) |
| Fondo oscuro | [PNG](nombre/woodgym-oscuro.png) |

| Fondo | wood | gym |
| --- | --- | --- |
| Claro | `#131820` | `#A65B20` |
| Oscuro | `#E8ECF2` | `#E9A256` |

El nombre se dibuja con texto en [el encabezado de la app](../app/index.html). Las [fuentes y su licencia](../app/fuentes/) están versionadas.

## Muñeco del logo

- PNG transparente de [1024 px](logo/logo-transparente-1024.png), [512 px](logo/logo-transparente-512.png) y [192 px](logo/logo-transparente-192.png). También en [WebP sin pérdida](logo/logo-transparente.webp).
- PNG con fondo oscuro de [1024 px](logo/icono-oscuro-1024.png), [512 px](logo/icono-oscuro-512.png) y [192 px](logo/icono-oscuro-192.png). También en [JPG](logo/logo-fondo-oscuro.jpg).
- Archivos que usa la app, ahora con el logo oficial: [encabezado](../app/iconos/logo.webp), [Apple Touch (180 px)](../app/iconos/icono-180.png), [instalación (192 px)](../app/iconos/icono-192.png), [instalación (512 px)](../app/iconos/icono-512.png), [máscara adaptable](../app/iconos/icono-maskable-512.png) y [favicon](../app/iconos/favicon.ico).

## Ícono de Progreso

El brazo flexionado de madera dorada tiene fondo transparente y se usa junto al título de Progreso. [WebP de la app](../app/iconos/progreso-transparente.webp).

## Muñeco del mapa muscular

- [PNG transparente](mapa-muscular/madera-dorada.png) exportado a partir del [WebP que usa la app](../app/mapa-muscular-madera-dorada.webp).
- Vistas previas sobre [fondo claro](mapa-muscular/fondo-claro.webp) y [fondo oscuro](mapa-muscular/fondo-oscuro.webp).
- El [renderizado de la app](../app/muneco.js) conserva las vetas y pinta los grupos según la carga. Ámbar del logo (`#E98111` como referencia) al 0 %, naranja `#DF6D2F` al 50 % y rojo `#DE2B2B` al 100 % en la escala de fábrica.

Al aplicar un diseño nuevo en la app, guarda sus archivos de referencia aquí y enlaza el recurso que se publica desde `app/`.
