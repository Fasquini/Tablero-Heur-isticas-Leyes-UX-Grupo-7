/**
 * Contenido por defecto de los dos tableros.
 *
 * Este archivo es el "contenido horneado" del sitio: lo que ve cualquiera
 * que abra el link de Vercel sin haber tocado nada en el navegador.
 *
 * Flujo de trabajo recomendado:
 *   1. Abran el sitio, activen "Modo edición" y completen las tarjetas
 *      (estado/severidad, captura, explicación) para su producto real.
 *      Todo se va guardando solo en el navegador mientras trabajan.
 *   2. Cuando terminen, usen el botón "Exportar datos (JSON)" del header.
 *      Se descarga un archivo con exactamente esta forma: { leyes, heuristicas }.
 *   3. Abran ese archivo descargado, copien TODO su contenido, y reemplacen
 *      el objeto de abajo (desde la llave "{" hasta la llave final "}").
 *   4. Guarden este archivo, hagan commit/push. Vercel vuelve a deployar
 *      y el contenido queda fijo para cualquiera que visite el sitio,
 *      sin depender del localStorage de nadie en particular.
 *
 * No hace falta backend ni base de datos para nada de este flujo.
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
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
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
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "hick",
      nombre: "Ley de Hick",
      categoria: "Decisión y carga cognitiva",
      queDice: "Más opciones y complejidad = más tiempo para decidir.",
      preguntaGuia:
        "¿Los menús y formularios están simplificados? ¿Se usa progressive disclosure?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "miller",
      nombre: "Ley de Miller",
      categoria: "Decisión y carga cognitiva",
      queDice: "La memoria de trabajo retiene solo 7 (± 2) elementos.",
      preguntaGuia:
        "¿La información está agrupada en bloques (chunks) manejables?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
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
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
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
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "postel",
      nombre: "Ley de Postel",
      categoria: "Consistencia y robustez",
      queDice: "Ser flexible en lo que se recibe, preciso en lo que se envía.",
      preguntaGuia:
        "¿Los formularios toleran variaciones razonables de formato de entrada?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "doherty",
      nombre: "Umbral de Doherty",
      categoria: "Consistencia y robustez",
      queDice:
        "Responder en menos de 400 ms mantiene la productividad y la atención.",
      preguntaGuia:
        "¿Hay feedback inmediato ante cada acción (loading, skeleton, estado de carga)?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    },
    {
      id: "pareto",
      nombre: "Principio de Pareto",
      categoria: "Priorización",
      queDice: "En muchos sistemas, el 80% del efecto proviene del 20% de las causas.",
      preguntaGuia:
        "¿El diseño prioriza visual y funcionalmente las tareas más usadas por la mayoría?",
      estado: "sin-evaluar",
      captura: null,
      explicacion: ""
    }
  ],

  heuristicas: [
    {
      id: "visibilidad-estado",
      nombre: "1. Visibilidad del estado del sistema",
      descripcion: "Mantener a los usuarios informados sobre lo que está pasando.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "correspondencia-mundo-real",
      nombre: "2. Correspondencia entre el sistema y el mundo real",
      descripcion: "Hablar el lenguaje del usuario.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "control-libertad",
      nombre: "3. Control y libertad del usuario",
      descripcion: "Ofrecer salidas de emergencia claramente marcadas.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "consistencia-estandares",
      nombre: "4. Consistencia y estándares",
      descripcion: "Seguir las convenciones de la plataforma.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "prevencion-errores",
      nombre: "5. Prevención de errores",
      descripcion: "Diseño que prevenga que los problemas ocurran.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "reconocimiento-recuerdo",
      nombre: "6. Reconocimiento antes que recuerdo",
      descripcion: "Hacer visibles los objetos, acciones y opciones.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "flexibilidad-eficiencia",
      nombre: "7. Flexibilidad y eficiencia de uso",
      descripcion: "Aceleradores para el usuario experto.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "diseno-minimalista",
      nombre: "8. Diseño estético y minimalista",
      descripcion: "Eliminar información irrelevante o raramente necesaria.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "ayuda-errores",
      nombre: "9. Ayudar a reconocer, diagnosticar y recuperarse de los errores",
      descripcion: "Mensajes en lenguaje llano.",
      severidad: null,
      captura: null,
      explicacion: ""
    },
    {
      id: "ayuda-documentacion",
      nombre: "10. Ayuda y documentación",
      descripcion:
        "Cuando es necesaria, debe ser fácil de buscar y orientada a la tarea.",
      severidad: null,
      captura: null,
      explicacion: ""
    }
  ]
};
