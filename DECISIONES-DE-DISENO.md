# Decisiones de diseño

Este documento lista, decisión por decisión, qué ley UX o heurística de Nielsen
la sustenta. No es un anexo protocolar: es la justificación de por qué el sitio
está armado así y no de otra forma. El artefacto tiene que poder leerse como un
ejemplo aplicado de las mismas leyes que audita.

**Nota sobre el stack:** el proyecto está hecho en React + TypeScript +
Vite. El contenido publicado vive en `public/data.json`, un archivo estático
que la app baja al arrancar: así, publicar una versión nueva del análisis
sigue siendo reemplazar un archivo, sin que el contenido quede horneado
dentro del build. La lógica que decide qué se muestra está aislada en
`src/lib/audit.ts`, sin React ni DOM, para poder probarla de forma directa.

**Nota sobre el sistema visual:** la estética se rehízo para acercarse al
lenguaje de Vercel/Linear — tema oscuro, tipografía geométrica (Inter) +
monoespaciada (JetBrains Mono) para metadatos, bordes de 1px en vez de
sombras, radios chicos y un solo acento violeta, con íconos en línea (SVG)
en vez de símbolos de texto. Esto no contradice las decisiones de abajo: es
la misma jerarquía de información, la misma arquitectura de datos y el mismo
criterio (**Ley de Postel**: color de estado siempre acompañado de ícono y
texto) expresados con un lenguaje visual más técnico. Se sumó además un
atajo de teclado ("E" alterna Modo edición, "Escape" cierra el panel de
publicación) — **Heurística 7, flexibilidad y eficiencia de uso**:
acelerador para quien ya conoce la herramienta, sin quitarle nada a quien
prefiere el mouse.

## 1. Modo edición apagado por defecto, sin controles a la vista

**Decisión:** con "Modo edición" desactivado, ninguna tarjeta muestra selects,
textareas ni botones de carga. Solo se ve el badge de estado, la captura y la
explicación en texto plano.

**Por qué:** carga cognitiva mínima para quien solo va a leer el informe
(probablemente la cátedra). No tiene sentido que vea ni tenga que interpretar
controles que no va a usar. Es la aplicación directa del criterio de
desempate que pide el enunciado, y también **Ley de Hick**: menos elementos
interactivos en pantalla, decisión más rápida sobre qué mirar.

## 2. Guardado en vivo, sin botón "Guardar"

**Decisión:** cada cambio (estado, severidad, explicación, captura) se guarda
solo en `localStorage` apenas se hace, con un pequeño debounce mientras se
tipea (para no escribir en cada tecla). No existe ningún botón de confirmación
intermedio.

**Por qué:** **Umbral de Doherty** — el sistema responde de inmediato a cada
acción, sin que la persona tenga que esperar ni acordarse de confirmar nada.
También es una aplicación de **Ley de Postel**: la interfaz es flexible en
cómo y cuándo se carga la información (un campo por vez, en cualquier orden),
pero precisa en lo que finalmente guarda.

## 3. Aviso de guardado sutil, no un alert()

**Decisión:** al guardar, aparece un pequeño "✓ Guardado" junto al campo
editado, que se desvanece solo a los 1.6 segundos. Nunca hay un `alert()`
ni un modal.

**Por qué:** **Heurística 1 — Visibilidad del estado del sistema.** Hay que
confirmar que la acción tuvo efecto, pero sin interrumpir el flujo de carga:
un modal obligaría a hacer clic para seguir escribiendo, rompiendo la
continuidad de la tarea.

## 4. Leyes UX agrupadas por categoría (nunca una lista plana de 14)

**Decisión:** el Tablero 1 separa las leyes en las 5 categorías de la ficha
de referencia, cada una como su propio bloque con encabezado.

**Por qué:** **Ley de Miller** — la memoria de trabajo retiene bien bloques
de pocos elementos, no listas largas sin estructura. Agrupar en categorías de
1 a 4 leyes hace que el tablero se recorra sin esfuerzo.

## 5. Los hallazgos "rompe" aparecen antes que los "cumple"

**Decisión:** dentro de cada categoría, las leyes marcadas como "rompe" se
listan primero; después las "cumple"; al final las "sin evaluar".

**Por qué:** **Principio de Pareto** — los problemas reales (lo que rompe)
concentran la mayor parte del valor de la auditoría. Priorizarlos
visualmente evita que se pierdan entre los cumplimientos, que son menos
urgentes de leer.

## 6. Indicador de cobertura persistente ("X / 14 documentadas")

**Decisión:** una barra de cobertura fija debajo del header, visible mientras
se recorre el tablero, con el número de leyes/heurísticas ya documentadas.

**Por qué:** **Efecto Zeigarnik** (lo incompleto se recuerda y motiva a
volver) combinado con el **Efecto Gradiente de Meta** (la motivación crece
cuanto más cerca está la meta). Tener siempre a la vista cuánto falta empuja
a completar el relevamiento.

## 7. Resumen de severidades al cierre del Tablero 2

**Decisión:** después de las 10 heurísticas, una sección final muestra la
distribución de severidades encontradas (cuántas en cada nivel de 0 a 4).

**Por qué:** **Regla Peak-End** — lo que se recuerda de un recorrido es su
pico y su cierre, no el promedio. Cerrar con una síntesis clara deja una
lectura final fuerte del estado general del producto.

## 8. Estado y severidad siempre con ícono/número + texto, nunca solo color

**Decisión:** los badges de "Cumple"/"Rompe"/"Sin evaluar" llevan símbolo y
palabra; la escala de severidad muestra 5 segmentos coloreados **y** una
etiqueta de texto ("2 · Menor") al lado.

**Por qué:** accesibilidad (WCAG, daltonismo) y **Ley de Postel** aplicada a
la salida: el sistema es preciso en cómo comunica el estado, sin depender de
un solo canal (el color) que no todas las personas perciben igual.

## 9. "Hacer definitivo" es el único botón con el color de acento

**Decisión:** en toda la barra de edición, el único botón con el color de
acento (verde azulado) es "Hacer definitivo". El resto usa estilos neutros
o de contorno.

**Por qué:** **Efecto Von Restorff** — lo que se diferencia del resto es lo
que mejor se recuerda y encuentra. La acción más importante de toda la sesión
de edición (fijar el análisis para que lo vea la cátedra) tiene que
destacarse sin competir con el contenido evaluado.

## 10. Botones y controles con área de toque generosa

**Decisión:** todos los botones, el toggle de modo edición y los controles
segmentados de estado/severidad tienen una altura mínima de ~2.5rem (40px),
pensada para el pulgar en mobile.

**Por qué:** **Ley de Fitts** — el tiempo para acertar un objetivo depende de
su tamaño y de la distancia al puntero o al dedo. Achicar estos controles
para "ahorrar espacio" aumentaría los errores de carga, justo en la
herramienta que se usa para cargar el análisis.

## 11. El paso a paso de edición está plegado, no es lectura obligatoria

**Decisión:** en la portada, "¿Cómo se completa este análisis?" es un
`<details>` cerrado por defecto, no un bloque de texto fijo antes del
contenido principal.

**Por qué:** revelado progresivo (**Ley de Hick**): la mayoría de las visitas
(la cátedra, alguien revisando el resultado) no necesita ese instructivo. Se
deja disponible para quien va a cargar el análisis, sin forzarlo a nadie más.

## 12. Aviso de conflicto de versión, con dos salidas claras y sin perder nada

**Decisión:** si el `data.js` publicado cambió desde que alguien guardó cosas
en su navegador, aparece un aviso no bloqueante con dos botones: mantener lo
cargado acá, o usar la versión más reciente. Nunca se pisa silenciosamente
un análisis.

**Por qué:** **Heurística 5 — Prevención de errores** y **Heurística 9 —
Ayudar a reconocer, diagnosticar y recuperarse de los errores**: en vez de
dejar que alguien pierda trabajo sin darse cuenta, el sistema detecta la
inconsistencia y ofrece una salida en lenguaje llano para cada caso.

## 13. "Restablecer al ejemplo" pide una confirmación en el propio flujo, no un `confirm()`

**Decisión:** la acción irreversible de borrar todo lo cargado y volver al
ejemplo no usa el diálogo nativo del navegador: expande una confirmación
inline ("¿Seguro? Esto borra todo lo cargado. Sí, restablecer / Cancelar")
con el mismo lenguaje visual que el resto del sitio.

**Por qué:** **Heurística 3 — Control y libertad del usuario**: toda acción
irreversible necesita una salida de emergencia visible (Cancelar) antes de
confirmarse, pero sin salir del lenguaje y la estética del producto como sí
lo hace un `confirm()` del sistema operativo.

## 14. Fondo animado que no compite con el contenido

**Decisión:** el fondo es una superficie de puntos que ondula, detrás de
toda la página. Tres restricciones lo mantienen a raya: `pointer-events:
none` (nunca intercepta un clic), `aria-hidden` (los lectores de pantalla
lo ignoran, porque no aporta información), y las tarjetas son opacas, así
que ningún texto se lee sobre puntos en movimiento.

**Por qué:** **Efecto Estética-Usabilidad** usado a conciencia y no de
adorno — la pregunta guía de esa ley es justamente si la estética está
"comprando" tolerancia a fricciones reales. Acá el fondo aporta identidad
sin tocar la legibilidad del hallazgo, que es lo que la cátedra viene a
leer. Además respeta `prefers-reduced-motion` (dibuja un cuadro fijo, sin
movimiento) y se pausa solo cuando la pestaña no está visible: el
movimiento decorativo no puede ser un problema de accesibilidad ni un
gasto de batería.

**Sobre la implementación:** se portó el componente a canvas 2D en vez de
usar Three.js. La superficie es una nube de puntos planos, sin luces ni
texturas ni materiales, así que una librería 3D de ~600 KB no cambiaba
nada en pantalla y sí el peso de la página — **Navaja de Occam**, y
también **Umbral de Doherty**: medido, el fondo corre a 60 fps con el
dibujo bien por debajo del presupuesto de cuadro.

## 15. Las capturas se redimensionan antes de guardarse

**Decisión:** al subir una imagen, se la redibuja en un `<canvas>` a un ancho
máximo de 1280px en JPEG antes de convertirla a `dataURL` y guardarla.

**Por qué:** **Navaja de Occam** aplicada a la implementación — es la forma
más simple de evitar que un par de capturas en alta resolución agoten el
espacio de `localStorage` (que ronda los 5–10 MB) y rompan el guardado en
vivo, sin necesitar un backend.
