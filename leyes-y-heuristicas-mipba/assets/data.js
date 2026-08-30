/**
 * assets/data.js
 * ------------------------------------------------------------------
 * Contenido base del sitio: la referencia fija (nombres, categorías,
 * "qué dice" y "pregunta guía") + un puñado de filas de ejemplo para
 * mostrar la forma de los datos.
 *
 * OJO: este archivo NO es donde se carga el análisis real. Eso pasa
 * en vivo desde el sitio, con "Modo edición" activado. Lo que se
 * escribe ahí se guarda en el navegador y, cuando el equipo decide
 * que el análisis ya está listo, la acción "Hacer definitivo" (en la
 * barra que aparece con el modo edición activo) reescribe este mismo
 * archivo por ustedes — no hace falta copiar ni pegar nada acá.
 *
 * "version" y "updatedAt" se actualizan solos cada vez que alguien
 * usa "Hacer definitivo". Sirven para avisar si el sitio que alguien
 * tiene abierto quedó desactualizado respecto de lo último publicado.
 */
window.SEED_DATA = {
  "version": 1,
  "updatedAt": "2026-08-27T00:00:00.000Z",

  "leyesUX": [
    {
      "id": "jakob",
      "nombre": "Ley de Jakob",
      "categoria": "Consistencia y Robustez",
      "queDice": "Los usuarios esperan que un producto funcione como los que ya conocen.",
      "preguntaGuia": "¿Sigue las convenciones de su categoría o plataforma, o exige aprender un patrón nuevo?",
      "estado": "rompe",
      "captura": "",
      "explicacion": "Ejemplo — así se documenta un hallazgo \"rompe\". El buscador usa solo un ícono de lupa, sin la palabra \"Buscar\": no es el patrón habitual en esta categoría de producto y genera dudas. (Este ejemplo no lleva captura — cuando cargues tu análisis real, sumá la tuya.) Reemplazá este texto por tu propio hallazgo."
    },
    {
      "id": "postel",
      "nombre": "Ley de Postel",
      "categoria": "Consistencia y Robustez",
      "queDice": "Ser flexible en lo que se recibe, preciso en lo que se envía.",
      "preguntaGuia": "¿Los formularios toleran variaciones razonables de formato de entrada?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "doherty",
      "nombre": "Umbral de Doherty",
      "categoria": "Consistencia y Robustez",
      "queDice": "Responder en menos de 400 ms mantiene la productividad y la atención.",
      "preguntaGuia": "¿Hay feedback inmediato ante cada acción (loading, skeleton, estado de carga)?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "pareto",
      "nombre": "Principio de Pareto",
      "categoria": "Priorización",
      "queDice": "En muchos sistemas, el 80% del efecto proviene del 20% de las causas.",
      "preguntaGuia": "¿El diseño prioriza visual y funcionalmente las tareas más usadas por la mayoría?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "fitts",
      "nombre": "Ley de Fitts",
      "categoria": "Percepción y Jerarquía Visual",
      "queDice": "El tiempo para alcanzar un objetivo depende de su tamaño y de la distancia al mismo.",
      "preguntaGuia": "¿Los botones o CTAs de uso frecuente son grandes y están cerca (pulgar en mobile, cursor en desktop)?",
      "estado": "cumple",
      "captura": "",
      "explicacion": "Ejemplo — así se documenta un hallazgo \"cumple\". El botón principal \"Agregar al carrito\" es grande y queda fijo en la parte inferior en mobile, al alcance del pulgar. Reemplazá este texto por tu propio hallazgo."
    },
    {
      "id": "von-restorff",
      "nombre": "Efecto Von Restorff",
      "categoria": "Percepción y Jerarquía Visual",
      "queDice": "El elemento que se diferencia del resto es el que mejor se recuerda.",
      "preguntaGuia": "¿La acción principal (CTA primario) se distingue con claridad del resto de los elementos?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "estetica-usabilidad",
      "nombre": "Efecto Estética-Usabilidad",
      "categoria": "Percepción y Jerarquía Visual",
      "queDice": "Un diseño lindo se percibe como más usable, aunque no lo sea.",
      "preguntaGuia": "¿La estética general está \"comprando\" tolerancia a fricciones reales de uso?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "hick",
      "nombre": "Ley de Hick",
      "categoria": "Decisión y Carga Cognitiva",
      "queDice": "Más opciones y complejidad implican más tiempo para decidir.",
      "preguntaGuia": "¿Los menús y formularios están simplificados? ¿Se usa revelado progresivo?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "miller",
      "nombre": "Ley de Miller",
      "categoria": "Decisión y Carga Cognitiva",
      "queDice": "La memoria de trabajo retiene solo 7 (± 2) elementos.",
      "preguntaGuia": "¿La información está agrupada en bloques manejables?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "occam",
      "nombre": "Navaja de Occam",
      "categoria": "Decisión y Carga Cognitiva",
      "queDice": "Entre dos soluciones igual de efectivas, gana la más simple.",
      "preguntaGuia": "¿Hay elementos que podrían eliminarse sin perder función?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "tesler",
      "nombre": "Ley de Tesler",
      "categoria": "Decisión y Carga Cognitiva",
      "queDice": "La complejidad no desaparece: se desplaza del sistema al usuario.",
      "preguntaGuia": "¿Quién absorbe la complejidad de la tarea: el diseño o la persona usuaria?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "peak-end",
      "nombre": "Regla Peak-End",
      "categoria": "Memoria y Motivación",
      "queDice": "Se recuerda el pico emocional y el final de la experiencia, no el promedio.",
      "preguntaGuia": "¿Cómo es el cierre del flujo (confirmación, error, pantalla de éxito)?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "zeigarnik",
      "nombre": "Efecto Zeigarnik",
      "categoria": "Memoria y Motivación",
      "queDice": "Lo incompleto o interrumpido se recuerda mejor que lo terminado.",
      "preguntaGuia": "¿Hay señales claras de progreso o tareas pendientes que inviten a volver?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    },
    {
      "id": "gradiente-meta",
      "nombre": "Efecto Gradiente de Meta",
      "categoria": "Memoria y Motivación",
      "queDice": "La motivación aumenta cuanto más cerca se está de la meta.",
      "preguntaGuia": "¿Se usan barras de progreso, pasos numerados o avance regalado?",
      "estado": "sin evaluar",
      "captura": "",
      "explicacion": ""
    }
  ],

  "heuristicas": [
    {
      "id": 1,
      "nombre": "Visibilidad del estado del sistema",
      "resumen": "Mantener a los usuarios informados sobre lo que está pasando.",
      "severidad": 2,
      "captura": "",
      "explicacion": "Ejemplo — así se documenta una heurística. Al enviar un formulario largo no hay indicador de carga: la persona usuaria no sabe si el envío está en curso. Reemplazá este texto por tu propio hallazgo."
    },
    {
      "id": 2,
      "nombre": "Correspondencia entre el sistema y el mundo real",
      "resumen": "Hablar el lenguaje del usuario.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 3,
      "nombre": "Control y libertad del usuario",
      "resumen": "Ofrecer salidas de emergencia claramente marcadas.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 4,
      "nombre": "Consistencia y estándares",
      "resumen": "Seguir las convenciones de la plataforma.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 5,
      "nombre": "Prevención de errores",
      "resumen": "Diseño que prevenga que los problemas ocurran.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 6,
      "nombre": "Reconocimiento antes que recuerdo",
      "resumen": "Hacer visibles los objetos, acciones y opciones.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 7,
      "nombre": "Flexibilidad y eficiencia de uso",
      "resumen": "Aceleradores para el usuario experto.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 8,
      "nombre": "Diseño estético y minimalista",
      "resumen": "Eliminar información irrelevante o raramente necesaria.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 9,
      "nombre": "Ayudar a reconocer, diagnosticar y recuperarse de los errores",
      "resumen": "Mensajes en lenguaje llano.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    },
    {
      "id": 10,
      "nombre": "Ayuda y documentación",
      "resumen": "Cuando es necesaria, debe ser fácil de buscar y estar orientada a la tarea.",
      "severidad": null,
      "captura": "",
      "explicacion": ""
    }
  ]
};
