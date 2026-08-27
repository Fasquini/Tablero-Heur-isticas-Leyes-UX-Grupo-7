/**
 * Contenido por defecto de los dos tableros.
 *
 * OBJETO DE ANÁLISIS: Mi PBA (app oficial de la Provincia de Buenos Aires,
 * ar.gob.gba.mipba / id6741919284).
 *
 * Este primer volcado se armó a distancia (sin poder instalar la app en un
 * celular real desde este entorno): se basa en la descripción oficial de
 * gba.gob.ar, la política de privacidad publicada, la ficha de Google
 * Play/App Store y reseñas textuales reales de usuarios (citadas donde
 * corresponde). Por eso:
 *   - Las 9 leyes UX y las 10 heurísticas de Nielsen documentadas abajo
 *     están fundamentadas en evidencia real y verificable (ver fuentes en
 *     el README), no inventada.
 *   - El campo "captura" quedó en null en TODOS los casos a propósito: no
 *     se pudo confirmar visualmente qué muestra cada imagen de la ficha de
 *     la store, así que sería deshonesto etiquetar una captura sin haberla
 *     visto. Antes de entregar, el equipo tiene que instalar la app real y
 *     cargar sus propias capturas desde "Modo edición" (archivo o URL).
 *   - Quedan 5 leyes UX sin evaluar (Von Restorff, Occam, Peak-End,
 *     Zeigarnik, Gradiente de Meta): requieren interactuar con la app en
 *     un dispositivo para juzgarlas con precisión, así que se dejaron
 *     abiertas en vez de forzar una opinión sin base.
 *
 * Cómo se sigue desde acá (recordatorio del flujo general del sitio):
 *   1. Abran el sitio, activen "Modo edición" y sumen screenshots reales +
 *      completen lo que falta, revisando/ajustando lo ya escrito si al
 *      probar la app encuentran algo distinto.
 *   2. Guarden con el botón "Guardar cambios" (Chrome/Edge, escribe directo
 *      acá) o exporten el JSON y pégenlo a mano si usan otro navegador.
 *   3. Commit, push, y Vercel redeploya con el contenido fijo.
 */
window.DEFAULT_DATA = {
  leyes: [
    {
      id: "fitts",
      nombre: "Ley de Fitts",
      categoria: "Percepción y jerarquía visual",
      queDice:
        "El tiempo para alcanzar un objetivo depende de su tamaño y de la distancia al mismo.",
      preguntaGuia:
        "¿Los botones o CTAs de uso frecuente son grandes y están cerca (pulgar en mobile, cursor en desktop)?",
      estado: "cumple",
      captura: null,
      explicacion:
        "La sección de números útiles permite llamar a organismos con un toque y sin conexión a internet (según la ficha oficial): la acción más urgente —pedir ayuda— es también la más accesible."
    },
    {
      id: "von-restorff",
      nombre: "Efecto Von Restorff",
      categoria: "Percepción y jerarquía visual",
      queDice:
        "El elemento que se diferencia del resto es el que mejor se recuerda.",
      preguntaGuia:
        "¿La acción principal (CTA primario) se distingue con claridad del resto de los elementos?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "estetica-usabilidad",
      nombre: "Efecto Estética-Usabilidad",
      categoria: "Percepción y jerarquía visual",
      queDice: "Un diseño lindo se percibe como más usable, aunque no lo sea.",
      preguntaGuia:
        "¿La estética general está “comprando” tolerancia a fricciones reales de uso?",
      estado: "rompe",
      captura: null,
      explicacion:
        "Pese a ser una app oficial con presumible inversión de diseño, el rating ronda 2.6-2.8/5 y las reseñas usan un tono de frustración extremo (mayúsculas, insultos): cuando el flujo central falla, ninguna estética institucional alcanza para sostener la tolerancia de quien la usa."
    },
    {
      id: "hick",
      nombre: "Ley de Hick",
      categoria: "Decisión y carga cognitiva",
      queDice: "Más opciones y complejidad = más tiempo para decidir.",
      preguntaGuia:
        "¿Los menús y formularios están simplificados? ¿Se usa progressive disclosure?",
      estado: "rompe",
      captura: null,
      explicacion:
        "El alta de cuenta pide, en un mismo flujo, nombre y apellido, CUIL/CUIT, DNI, número de trámite, género, fecha de nacimiento, teléfono, email, dirección completa y geolocalización, antes de la verificación facial (política de privacidad oficial). Tantas decisiones juntas coinciden con la reseña que se queja de que 'pide demasiada información'."
    },
    {
      id: "miller",
      nombre: "Ley de Miller",
      categoria: "Decisión y carga cognitiva",
      queDice: "La memoria de trabajo retiene solo 7 (± 2) elementos.",
      preguntaGuia:
        "¿La información está agrupada en bloques (chunks) manejables?",
      estado: "rompe",
      captura: null,
      explicacion:
        "La política de privacidad confirma al menos 14 campos solicitados en el registro: el doble del límite de 7±2 que la memoria de trabajo puede sostener sin agruparlos en pasos o bloques separados."
    },
    {
      id: "occam",
      nombre: "Navaja de Occam",
      categoria: "Decisión y carga cognitiva",
      queDice: "Entre dos soluciones igual de efectivas, gana la más simple.",
      preguntaGuia:
        "¿Hay elementos que podrían eliminarse sin perder función?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "tesler",
      nombre: "Ley de Tesler",
      categoria: "Decisión y carga cognitiva",
      queDice:
        "La complejidad no desaparece: se desplaza del sistema al usuario.",
      preguntaGuia:
        "¿Quién absorbe la complejidad de la tarea: el diseño o la persona usuaria?",
      estado: "rompe",
      captura: null,
      explicacion:
        "Verificar la identidad depende de que cámara y reconocimiento facial funcionen a la primera; cuando fallan, el sistema no absorbe nada de esa complejidad y la persona usuaria queda sin alternativa ('cambié de dispositivo y sigue igual', reseña App Store)."
    },
    {
      id: "peak-end",
      nombre: "Regla Peak-End",
      categoria: "Memoria y motivación",
      queDice:
        "Se recuerda el pico emocional y el final de la experiencia, no el promedio.",
      preguntaGuia:
        "¿Cómo es el cierre del flujo (confirmación, error, pantalla de éxito)?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "zeigarnik",
      nombre: "Efecto Zeigarnik",
      categoria: "Memoria y motivación",
      queDice:
        "Lo incompleto o interrumpido se recuerda mejor que lo terminado.",
      preguntaGuia:
        "¿Hay señales claras de progreso o tareas pendientes que inviten a volver?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "gradiente-meta",
      nombre: "Efecto Gradiente de Meta",
      categoria: "Memoria y motivación",
      queDice:
        "La motivación aumenta cuanto más cerca se está de la meta.",
      preguntaGuia:
        "¿Se usan barras de progreso, pasos numerados o avance regalado?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "jakob",
      nombre: "Ley de Jakob",
      categoria: "Consistencia y robustez",
      queDice:
        "Los usuarios esperan que un producto funcione como los que ya conocen.",
      preguntaGuia:
        "¿Sigue las convenciones de su categoría o plataforma, o exige aprender un patrón nuevo?",
      estado: "cumple",
      captura: null,
      explicacion:
        "El flujo de verificación con cámara frontal + DNI sigue el mismo patrón que apps bancarias y Mi Argentina, algo que la persona usuaria ya conoce: el problema no es la convención elegida, sino que su ejecución falla."
    },
    {
      id: "postel",
      nombre: "Ley de Postel",
      categoria: "Consistencia y robustez",
      queDice: "Ser flexible en lo que se recibe, preciso en lo que se envía.",
      preguntaGuia:
        "¿Los formularios toleran variaciones razonables de formato de entrada?",
      estado: "rompe",
      captura: null,
      explicacion:
        "No hay vía alternativa documentada si la verificación biométrica falla (por ejemplo, carga manual asistida): el sistema es estricto en lo que exige y no da ningún margen cuando ese único camino no funciona."
    },
    {
      id: "doherty",
      nombre: "Umbral de Doherty",
      categoria: "Consistencia y robustez",
      queDice:
        "Responder en menos de 400 ms mantiene la productividad y la atención.",
      preguntaGuia:
        "¿Hay feedback inmediato ante cada acción (loading, skeleton, estado de carga)?",
      estado: "rompe",
      captura: null,
      explicacion:
        "Tras conceder el permiso de cámara, la pantalla queda completamente negra sin ningún indicador de carga ('quedó la pantalla negra... no me pude registrar', reseña App Store): no hay forma de saber si el sistema está procesando o roto."
    },
    {
      id: "pareto",
      nombre: "Principio de Pareto",
      categoria: "Priorización",
      queDice: "En muchos sistemas, el 80% del efecto proviene del 20% de las causas.",
      preguntaGuia:
        "¿El diseño prioriza visual y funcionalmente las tareas más usadas por la mayoría?",
      estado: "rompe",
      captura: null,
      explicacion:
        "Un solo paso —la verificación de identidad del registro— concentra la enorme mayoría de las reseñas negativas y bloquea el 100% del valor de la app (documentos, credenciales, salud), pese a ser una fracción mínima de sus pantallas totales."
    }
  ],

  heuristicas: [
    {
      id: "visibilidad-estado",
      nombre: "1. Visibilidad del estado del sistema",
      descripcion: "Mantener a los usuarios informados sobre lo que está pasando.",
      severidad: 4,
      captura: null,
      explicacion:
        "Al fallar la verificación facial la app no muestra ningún estado (ni error, ni reintento, ni carga): la pantalla se pone negra y se queda así, según varias reseñas ('no se puede habilitar... porqué será?'). Impacto: la persona no sabe si algo está pasando o si ya perdió el intento."
    },
    {
      id: "correspondencia-mundo-real",
      nombre: "2. Correspondencia entre el sistema y el mundo real",
      descripcion: "Hablar el lenguaje del usuario.",
      severidad: 0,
      captura: null,
      explicacion:
        "Organiza las funciones por áreas de la vida cotidiana (Mi Educación, Mi Salud, Mi Documentación, Credenciales) en vez de por estructura ministerial interna: sí habla el idioma de quien la usa. Impacto positivo en la encontrabilidad."
    },
    {
      id: "control-libertad",
      nombre: "3. Control y libertad del usuario",
      descripcion: "Ofrecer salidas de emergencia claramente marcadas.",
      severidad: 3,
      captura: null,
      explicacion:
        "Una reseña describe volver atrás tras el error de cámara y reintentar sin que el estado se reinicie ('volví para atrás y le di siguiente y queda la pantalla negra'). No hay una salida real del estado roto: la persona usuaria queda atrapada."
    },
    {
      id: "consistencia-estandares",
      nombre: "4. Consistencia y estándares",
      descripcion: "Seguir las convenciones de la plataforma.",
      severidad: 1,
      captura: null,
      explicacion:
        "El pedido de permiso de cámara sigue el estándar del sistema operativo, un punto a favor. La consistencia visual entre pantallas del resto de la app no se pudo confirmar de forma remota — pendiente de verificar probándola en un dispositivo real."
    },
    {
      id: "prevencion-errores",
      nombre: "5. Prevención de errores",
      descripcion: "Diseño que prevenga que los problemas ocurran.",
      severidad: 4,
      captura: null,
      explicacion:
        "El paso más frágil del producto (verificación biométrica) no muestra manejo de fallo ni validación progresiva de los más de 14 campos previos: nada en el flujo está pensado para evitar que la persona llegue al final y se encuentre con una pantalla negra."
    },
    {
      id: "reconocimiento-recuerdo",
      nombre: "6. Reconocimiento antes que recuerdo",
      descripcion: "Hacer visibles los objetos, acciones y opciones.",
      severidad: 1,
      captura: null,
      explicacion:
        "Los accesos a credenciales (IOMA, IPS, boleto estudiantil) usan nombres reconocibles en vez de códigos internos, lo cual ayuda. No hay evidencia pública de buscador dentro de secciones con muchos documentos — estimación a confirmar en el dispositivo."
    },
    {
      id: "flexibilidad-eficiencia",
      nombre: "7. Flexibilidad y eficiencia de uso",
      descripcion: "Aceleradores para el usuario experto.",
      severidad: 2,
      captura: null,
      explicacion:
        "La sección 'Recientes' (recetas, boletín, token) es la única concesión documentada a la eficiencia de uso repetido; no se documentan atajos ni personalización para quien usa la app con frecuencia."
    },
    {
      id: "diseno-minimalista",
      nombre: "8. Diseño estético y minimalista",
      descripcion: "Eliminar información irrelevante o raramente necesaria.",
      severidad: 2,
      captura: null,
      explicacion:
        "El registro incluye datos que podrían diferirse a un segundo momento (código postal, geolocalización) en lugar de exigirse todos antes de dejar entrar a la persona usuaria a la app."
    },
    {
      id: "ayuda-errores",
      nombre: "9. Ayudar a reconocer, diagnosticar y recuperarse de los errores",
      descripcion: "Mensajes en lenguaje llano.",
      severidad: 4,
      captura: null,
      explicacion:
        "El hallazgo más repetido y grave: reseñas describen meses sin poder validar la identidad, sin mensaje de error útil, y con un soporte que solo sugiere desinstalar y reinstalar la app ('la fantástica solución... vergonzoso')."
    },
    {
      id: "ayuda-documentacion",
      nombre: "10. Ayuda y documentación",
      descripcion:
        "Cuando es necesaria, debe ser fácil de buscar y orientada a la tarea.",
      severidad: 3,
      captura: null,
      explicacion:
        "Existe una línea de soporte (148 / mail), pero según las reseñas no resuelve el problema de fondo, y no hay ayuda contextual dentro del propio flujo de verificación facial cuando falla."
    }
  ]
};
