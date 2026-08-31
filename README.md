# Auditoría UX — Leyes UX &amp; heurísticas de Nielsen

Dos tableros para documentar una auditoría de las 14 leyes UX y las 10
heurísticas de Nielsen sobre un producto. El sitio es, además, un ejemplo
aplicado de esas mismas leyes: el detalle de qué decisión de interfaz responde
a cuál está en [`DECISIONES-DE-DISENO.md`](./DECISIONES-DE-DISENO.md).

**React + TypeScript + Vite**, sin backend ni base de datos.

**El análisis no se carga editando archivos.** Se carga abriendo el sitio ya
publicado, activando "Modo edición" y completando cada tarjeta ahí mismo.

## Arrancar

Necesitás **Node 20 o superior** (`node -v` para chequear).

```bash
npm install
npm run dev       # servidor de desarrollo → abre http://localhost:5173
npm run build     # typecheck + build de producción en dist/
npm run preview   # ver el build de producción
```

`npm run web` y `npm start` hacen lo mismo que `npm run dev`, por si venís de
Expo o de Create React App.

> El sitio **no** funciona abriendo `index.html` con doble clic: usa módulos
> de JavaScript, que el navegador sólo carga desde un servidor. Siempre
> `npm run dev` (o `npm run preview` para ver el build).

## Estructura

```
index.html                   Punto de entrada
vercel.json                  Reescrituras para que las rutas resistan un refresh
public/
  data.json                  EL CONTENIDO PUBLICADO. Es lo que se reemplaza
                              para publicar una versión nueva del análisis.
src/
  main.tsx                   Monta la app
  App.tsx                    Estructura común y elección de vista
  types.ts                   Tipos del dominio (leyes, heurísticas, borrador)
  styles.css                 Sistema de diseño completo
  data/seed.ts               Copia de respaldo del contenido, por si data.json
                              no se puede bajar
  lib/
    audit.ts                 Lógica pura: mezcla, conflictos, coberturas,
                              agrupación y serialización
    storage.ts               localStorage, fetch, guardar/descargar archivos
    image.ts                 Redimensionado de capturas
  hooks/
    useAudit.tsx             Estado compartido y guardado en vivo
    useRouter.tsx            Router mínimo (3 rutas, sin dependencias)
  components/                Header, ActionBar, ConflictBanner, DottedSurface,
                              tarjetas, campos, íconos
  pages/                     Home, LeyesUX, HeuristicasNielsen
```

## Cómo funciona el contenido (sin backend)

Lo que se ve en pantalla es siempre:

```
contenido publicado (public/data.json) + lo editado en este navegador (localStorage)
```

`public/data.json` es un archivo estático que la app baja al arrancar, no algo
horneado dentro del build: publicar una versión nueva del análisis es
reemplazar ese archivo. Si no se puede bajar (red caída, deploy a medias), la
app muestra la copia de `src/data/seed.ts` y lo avisa, en vez de quedar en
blanco.

Mientras se edita, todo vive en el `localStorage` de quien edita. Cada cambio
se guarda solo, sin ningún botón de confirmar. Si se cierra la pestaña con un
guardado pendiente, se escribe antes de salir.

### Publicar el análisis

Con el modo edición activo, **Hacer definitivo** junta todo en un `data.json`
nuevo y lo guarda de una de estas dos formas:

- **Directo al proyecto** (Chrome, Edge y otros basados en Chromium): usa la
  File System Access API para escribir el archivo elegido, sin copiar ni pegar.
- **Por descarga** (Safari, Firefox, o si se prefiere): baja un `data.json`
  listo para reemplazar el de `public/`.

Después: commit, push, y Vercel publica. En ningún caso el camino esperado es
"copiá este texto y pegalo en el código".

Si alguien abre el sitio con un borrador basado en una versión anterior a la
publicada, se avisa con dos salidas claras en vez de mostrar algo
desactualizado en silencio.

## Cómo cargar el análisis real

1. Abrí el sitio publicado.
2. Activá **Modo edición** en el header, o apretá la tecla <kbd>E</kbd>.
3. En cada tarjeta: elegí el estado (o la severidad), cargá la captura (archivo
   o URL) y escribí la explicación. Se guarda solo.
4. Cuando esté completo, **Hacer definitivo** → reemplazá `public/data.json` →
   commit y push.

## Deploy en Vercel

Importar el repositorio; Vercel detecta Vite solo. Si hace falta configurarlo a
mano: build `npm run build`, output `dist`. `vercel.json` ya trae la
reescritura para que `/leyes-ux` y `/heuristicas-nielsen` funcionen al entrar
directo o al refrescar.

## Pruebas

La lógica que decide qué se muestra, cuándo hay conflicto de versiones y cómo
se ordenan los hallazgos vive aislada en `src/lib/audit.ts`, sin React ni DOM,
justamente para poder probarla directo. Está cubierta por pruebas de esa lógica,
de render de las tres vistas y del modo edición (que aparezcan todos los
controles, y que con el modo apagado no aparezca ninguno).

## Compatibilidad

- La lectura y el guardado en vivo funcionan en cualquier navegador moderno.
- "Guardar en el archivo del proyecto" necesita File System Access API
  (Chromium). En el resto, ese botón no aparece y queda la descarga — nunca se
  deja el paso por la mitad.
- El fondo animado respeta `prefers-reduced-motion` y se pausa con la pestaña
  en segundo plano.
