# Auditoría UX — Leyes UX &amp; heurísticas de Nielsen

Sitio estático (HTML/CSS/JS plano, sin build ni backend) para documentar una
auditoría de las 14 leyes UX y las 10 heurísticas de Nielsen sobre un
producto, y para que ese mismo documento sea un ejemplo aplicado de esas
leyes. El detalle de qué decisión de interfaz responde a qué ley está en
[`DECISIONES-DE-DISENO.md`](./DECISIONES-DE-DISENO.md).

**El análisis real no se carga editando archivos.** Se carga abriendo el
sitio ya publicado, activando "Modo edición" en el header y completando cada
tarjeta ahí mismo — ver la sección "Cómo cargar el análisis" más abajo.

## Estructura

```
index.html                 Portada, con acceso a los dos tableros
leyes-ux.html               Tablero 1 — Leyes UX (14 leyes, por categoría)
heuristicas-nielsen.html    Tablero 2 — Heurísticas de Nielsen (10, completas)
assets/
  data.js                    Contenido base: referencia fija + ejemplos
  store.js                   Lógica de datos: overlay de localStorage,
                              autosave, detección de conflicto, export/import
  icons.js                   Set de íconos SVG en línea (check, x, chevron, etc.)
  dotted-surface.js          Fondo animado de puntos (canvas 2D, sin
                              dependencias). Se configura desde el objeto
                              DEFAULTS al inicio del archivo.
  ui.js                      Header, toggle de edición (con atajo de teclado
                              "E"), barra de acciones, aviso de conflicto,
                              utilidades (resize de imágenes, avisos de guardado)
  leyes.js                   Render e interacción del Tablero 1
  heuristicas.js             Render e interacción del Tablero 2
  styles.css                 Sistema de diseño (tema oscuro, inspirado en
                              Vercel/Linear: Inter + JetBrains Mono, un
                              solo acento violeta, bordes de 1px)
DECISIONES-DE-DISENO.md     Mapeo ley/heurística → decisión de UI
```

Nada de esto requiere un paso de build: son archivos que un navegador puede
abrir directo, y que Vercel sirve tal cual.

## Cómo funciona el guardado (sin backend)

El contenido efectivo que se ve en pantalla es siempre:

```
contenido base (assets/data.js) + lo cargado en este navegador (localStorage)
```

Mientras se edita, todo vive en `localStorage` del navegador de quien edita:
no hace falta ningún servidor, base de datos ni variable de entorno. Cuando
el análisis está listo para que lo vea cualquiera que abra el link, la
acción **"Hacer definitivo"** (visible en la barra que aparece con el modo
edición activo) junta ese contenido en un `data.js` nuevo y lo guarda de una
de estas dos formas:

- **Directo al proyecto** (Chrome, Edge y navegadores basados en Chromium):
  usa la File System Access API para escribir el archivo elegido sin copiar
  ni pegar nada.
- **Por descarga** (Safari, Firefox, o si se prefiere): descarga un `data.js`
  listo para reemplazar el que está en el repositorio.

En ambos casos, después hay que confirmar el cambio en git y volver a hacer
deploy para que se vea en el link público — ver más abajo.

Si alguien abre el sitio y su navegador tiene guardado un borrador basado en
una versión anterior del `data.js` publicado, el sitio lo avisa con un
mensaje claro y deja elegir cómo seguir, en vez de mostrar algo
desactualizado sin decir nada.

## Cómo cargar el análisis real

1. Abrí el link del sitio ya publicado (o `index.html` en local).
2. Activá **Modo edición** en el header (arriba a la derecha).
3. En cada tarjeta de cada tablero: elegí el estado (o la severidad), cargá
   la captura (un archivo o pegando una URL) y escribí la explicación. Todo
   se guarda solo, sin ningún botón de confirmación.
4. Cuando el relevamiento esté completo, usá **Hacer definitivo** (en la
   barra que aparece con el modo edición activo) para bajar el `data.js`
   actualizado — o para escribirlo directo en el proyecto, si el navegador
   lo permite.
5. Reemplazá `assets/data.js` en el repositorio con ese archivo, subilo a
   GitHub y volvé a hacer deploy.

## Deploy

Sin configuración adicional: es un sitio estático puro.

```bash
git init
git add .
git commit -m "Auditoría UX: leyes y heurísticas"
git branch -M main
git remote add origin <URL-del-repositorio>
git push -u origin main
```

Después, en [vercel.com](https://vercel.com): **Add New → Project**, elegir
el repositorio, y desplegar sin tocar ningún ajuste (no hay framework que
detectar, no hay build command, no hay variables de entorno).

## Compatibilidad

- El guardado en vivo (`localStorage`) y la lectura del sitio funcionan en
  cualquier navegador moderno.
- "Guardar en el archivo del proyecto" (File System Access API) funciona en
  Chrome, Edge y otros navegadores basados en Chromium. En el resto, el botón
  no aparece y queda directamente la opción de descarga — la app nunca deja
  ese paso a mitad de camino.
