# Auditoría UX — Leyes UX + Heurísticas de Nielsen

Mini-web estática y **editable desde ella misma** para documentar la evaluación
de 14 Leyes UX y las 10 Heurísticas de Nielsen sobre un producto real. Sin
backend, sin base de datos, sin paso de build: HTML + CSS + JS plano, pensado
para desplegarse en Vercel tal cual.

## Cómo se edita (sin tocar código)

1. Abrí el sitio (local o ya deployado) y activá **"Modo edición"** en el header.
2. Por cada ley o heurística: abrí la tarjeta, elegí el estado (Cumple/Rompe) o
   la severidad (0-4), escribí la explicación y subí la captura — con un
   archivo desde tu computadora o pegando una URL de imagen y Enter.
   Todo se guarda solo, en este navegador (`localStorage`), a medida que escribís.
3. El header también tiene, mientras el modo edición está activo:
   - **Exportar datos (JSON)**: descarga todo lo cargado.
   - **Importar JSON**: carga un archivo exportado antes (útil para juntar el
     trabajo de varios integrantes del equipo en un solo navegador).
   - **Restablecer**: borra lo guardado en este navegador y vuelve al contenido
     de ejemplo (`assets/data.js`).

### "Hornear" el contenido final para el deploy

Mientras editás, el contenido vive en el `localStorage` de tu navegador — eso
alcanza para trabajar, pero **no** es lo que va a ver alguien que abra el link
de Vercel por primera vez. Para que el resultado final quede fijo en el sitio:

1. Terminado el análisis, hacé click en **Exportar datos (JSON)**.
2. Abrí el archivo descargado y copiá todo su contenido (es un objeto con
   `{ "leyes": [...], "heuristicas": [...] }`).
3. En `assets/data.js`, reemplazá el objeto que sigue a
   `window.DEFAULT_DATA = ` por lo que copiaste (el archivo tiene un comentario
   explicando exactamente dónde).
4. Guardá, hacé commit y push. Al re-deployar, ese es el contenido que ve
   cualquiera que entre al link — sin depender de que alguien tenga algo
   guardado en su navegador.

## Cómo se ve localmente

No hace falta instalar nada: se puede abrir `index.html` directo con doble
click. Si prefieren levantar un servidor local (recomendado para probar rutas
y compartir en la red local):

```bash
npx serve .
# o
python3 -m http.server 8080
```

## Deploy en Vercel

1. Subir esta carpeta a un repositorio de GitHub.
2. En Vercel: **Add New → Project**, importar el repo.
3. Como no hay `package.json`, Vercel lo va a tratar como sitio estático
   ("Other"): no hace falta build command ni output directory. Deploy.
4. El link resultante es el que va en la consigna, junto con el del repo.

## Estructura

```
index.html                  → Home: intro + accesos a los dos tableros
leyes-ux.html                → Tablero 1: 14 Leyes UX agrupadas por categoría
heuristicas-nielsen.html     → Tablero 2: 10 Heurísticas de Nielsen completas
assets/data.js                → Contenido por defecto ("horneado" para el deploy)
assets/store.js                → Persistencia (localStorage, export/import JSON)
assets/app.js                   → Construcción de tarjetas + wiring de edición
assets/styles.css                → Sistema de diseño
```

## Decisiones de diseño, mapeadas a leyes UX y heurísticas

Esto también sirve como insumo para el documento `prompts_leyes_heuristicas`
y para justificar el trabajo ante la cátedra.

- **Ley de Miller** — Las 14 leyes UX no se listan planas: se agrupan en las
  5 categorías de la ficha de referencia (bloques de 2 a 4 ítems).
- **Efecto Zeigarnik / Gradiente de meta** — Badge de cobertura ("X/14",
  "X/10") visible en el header de cada tablero y en la home, con una barra
  de progreso que se llena a medida que se completan ítems.
- **Ley de Jakob** — Header y navegación idénticos en las tres páginas;
  patrón de tarjeta expandible (`<details>`) nativo del navegador, no una
  interacción inventada.
- **Ley de Fitts** — Botones, toggles y opciones del segmented control tienen
  una altura mínima de 40-44px, holgada tanto para mouse como para el pulgar
  en mobile.
- **Efecto Von Restorff** — Un solo color de acento (terracota) reservado
  para la acción principal y para señalar "rompe" / severidades altas; nunca
  se usa de forma decorativa en el resto de la interfaz.
- **Regla Peak-End** — El tablero de heurísticas abre con un resumen de
  severidades antes del detalle, para que el cierre de la lectura sea un
  panorama claro y no un corte abrupto.
- **Consistencia (Postel)** — El mismo color comunica lo mismo en toda la
  app: verde = "cumple"/severidad 0, terracota = "rompe"/severidad 4, con la
  escala de severidad intermedia en la misma familia tonal.
- **UX Writing** — Encuadre positivo en los estados vacíos ("Todavía no hay
  captura cargada", nunca un mensaje que culpe a quien usa la interfaz);
  enlaces predictivos ("Ir al tablero de leyes UX", nunca "click acá");
  textos cortos y escaneables, con lo más importante primero.
- **Accesibilidad** — Paleta verificada en ≥ 4.5:1 de contraste para texto
  chico (incluidos los badges de severidad), estados de foco visibles,
  jerarquía semántica real (`<details>/<summary>`, `role="radiogroup"`).

## Límite conocido

Las capturas subidas como archivo se comprimen en el navegador antes de
guardarse, pero `localStorage` tiene un límite (~5-10 MB según navegador).
Si cargan muchas capturas pesadas y el navegador avisa que no puede guardar,
usen la opción de pegar una **URL de imagen** en vez de subir el archivo
(por ejemplo, alojando la captura en Drive/Imgur con el link público).
