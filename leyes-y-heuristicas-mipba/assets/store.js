/**
 * assets/store.js
 * ------------------------------------------------------------------
 * Toda la lógica de datos vive acá, sin tocar el DOM. La idea:
 *
 *   contenido efectivo = contenido base (data.js) + lo cargado
 *                         en este navegador (localStorage)
 *
 * - Cada cambio en una tarjeta se guarda solo, con un pequeño debounce
 *   mientras se tipea (no hay botón "Guardar").
 * - "Hacer definitivo" vuelca ese contenido efectivo a un data.js
 *   nuevo: por File System Access API si el navegador la soporta
 *   (reescribe el archivo del proyecto sin copiar/pegar nada), o por
 *   descarga como alternativa.
 * - Si alguien vuelve a publicar el sitio con otra base mientras vos
 *   tenías cosas guardadas acá, se avisa en vez de mostrar algo
 *   desactualizado sin decir nada.
 */
(function (global) {
  "use strict";

  var DRAFT_KEY = "auditoria-ux:draft:v1";
  var listeners = { change: [], saved: [], "save-error": [] };

  function emit(evt, payload) {
    (listeners[evt] || []).forEach(function (fn) {
      try { fn(payload); } catch (e) { /* un listener roto no debe tirar abajo al resto */ }
    });
  }

  function on(evt, fn) {
    if (!listeners[evt]) listeners[evt] = [];
    listeners[evt].push(fn);
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readDraft() {
    try {
      var raw = global.localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeDraftNow(draft) {
    try {
      global.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      emit("saved", { at: Date.now() });
      return true;
    } catch (e) {
      emit("save-error", { error: e });
      return false;
    }
  }

  // --- estado interno ------------------------------------------------
  var seed = deepClone(global.SEED_DATA);
  var draft = readDraft();
  var conflict = null; // { seedVersion, draftBaseVersion } cuando hay que avisar

  if (!draft) {
    draft = { baseVersion: seed.version, leyesUX: {}, heuristicas: {} };
  } else if (seed.version > draft.baseVersion) {
    // Caso legítimo: alguien reemplazó data.js y volvió a publicar con una
    // versión más nueva que la que este navegador tenía como base. Acá SÍ hay
    // algo que decidir, así que se avisa.
    conflict = { seedVersion: seed.version, draftBaseVersion: draft.baseVersion };
  } else if (draft.baseVersion > seed.version) {
    // Estado imposible en el flujo real: el borrador dice estar basado en una
    // versión que nunca se publicó. Pasaba con una versión anterior de este
    // archivo, que adelantaba la versión al exportar. No hay nada perdido ni
    // nada que preguntar: se corrige solo, en silencio, y se sigue trabajando.
    draft.baseVersion = seed.version;
    writeDraftNow(draft);
  }

  function effectiveData() {
    var data = deepClone(seed);
    data.leyesUX = data.leyesUX.map(function (ley) {
      var override = draft.leyesUX[ley.id];
      return override ? Object.assign({}, ley, override) : ley;
    });
    data.heuristicas = data.heuristicas.map(function (h) {
      var override = draft.heuristicas[h.id];
      return override ? Object.assign({}, h, override) : h;
    });
    return data;
  }

  // Cada llamada a updateLey/updateHeuristica ya llega "debounced" desde
  // la interfaz (se agrupan las pulsaciones de teclado allá arriba), así
  // que acá se escribe de una sin sumar una segunda espera.
  function persist() {
    writeDraftNow(draft);
    emit("change", effectiveData());
  }

  function updateLey(id, patch) {
    draft.leyesUX[id] = Object.assign({}, draft.leyesUX[id], patch);
    persist();
  }

  function updateHeuristica(id, patch) {
    draft.heuristicas[id] = Object.assign({}, draft.heuristicas[id], patch);
    persist();
  }

  function resolveConflict(action) {
    if (action === "discard") {
      draft = { baseVersion: seed.version, leyesUX: {}, heuristicas: {} };
    } else if (action === "keep") {
      draft.baseVersion = seed.version;
    }
    writeDraftNow(draft);
    conflict = null;
    emit("change", effectiveData());
  }

  function resetToSeed() {
    draft = { baseVersion: seed.version, leyesUX: {}, heuristicas: {} };
    writeDraftNow(draft);
    emit("change", effectiveData());
  }

  // --- coverage / resúmenes -------------------------------------------
  function coverageLeyes(data) {
    data = data || effectiveData();
    var total = data.leyesUX.length;
    var documentadas = data.leyesUX.filter(function (l) { return l.estado !== "sin evaluar"; }).length;
    return { documentadas: documentadas, total: total };
  }

  function coverageHeuristicas(data) {
    data = data || effectiveData();
    var total = data.heuristicas.length;
    var evaluadas = data.heuristicas.filter(function (h) { return h.severidad !== null && h.severidad !== undefined; }).length;
    return { evaluadas: evaluadas, total: total };
  }

  function severityDistribution(data) {
    data = data || effectiveData();
    var counts = { "sin evaluar": 0, 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    data.heuristicas.forEach(function (h) {
      var key = (h.severidad === null || h.severidad === undefined) ? "sin evaluar" : h.severidad;
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  }

  // --- serialización para "Hacer definitivo" --------------------------
  function nextVersionPayload() {
    var data = effectiveData();
    data.version = seed.version + 1;
    data.updatedAt = new Date().toISOString();
    return data;
  }

  function serializeDataJs(data) {
    var json = JSON.stringify(data, null, 2);
    return (
      "/**\n" +
      " * assets/data.js\n" +
      " * Generado por \"Hacer definitivo\" el " + data.updatedAt + "\n" +
      " * No hace falta editar este archivo a mano: se reescribe solo desde\n" +
      " * el sitio, con \"Modo edición\" activado.\n" +
      " */\n" +
      "window.SEED_DATA = " + json + ";\n"
    );
  }

  async function saveToProjectFile() {
    var data = nextVersionPayload();
    var text = serializeDataJs(data);
    if (!global.showSaveFilePicker) {
      throw new Error("no-fs-access");
    }
    var handle = await global.showSaveFilePicker({
      suggestedName: "data.js",
      types: [{ description: "Archivo de datos", accept: { "text/javascript": [".js"] } }]
    });
    var writable = await handle.createWritable();
    await writable.write(text);
    await writable.close();
    return data;
  }

  function downloadDataFile() {
    var data = nextVersionPayload();
    var text = serializeDataJs(data);
    var blob = new Blob([text], { type: "text/javascript" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return data;
  }

  // OJO: ni guardar en el archivo del proyecto ni descargarlo actualizan acá
  // la "versión base" que este navegador cree tener. El archivo que de verdad
  // sirve el sitio (assets/data.js) no cambia hasta que alguien lo reemplace
  // y se vuelva a hacer deploy — recién en ESE momento, cuando el sitio se
  // vuelva a cargar y traiga un data.js con otra versión, corresponde avisar
  // de un cambio. Adelantar la versión acá generaría un aviso de "esto
  // cambió" en loop, contra el propio navegador, sin que nada haya cambiado
  // todavía del lado del servidor.

  function importFromFile(file) {
    return file.text().then(function (text) {
      var match = text.match(/window\.SEED_DATA\s*=\s*(\{[\s\S]*\});?\s*$/);
      if (!match) throw new Error("formato no reconocido");
      var parsed = JSON.parse(match[1]);
      seed = parsed;
      draft = { baseVersion: parsed.version, leyesUX: {}, heuristicas: {} };
      writeDraftNow(draft);
      emit("change", effectiveData());
      return parsed;
    });
  }

  var supportsFsAccess = typeof global.showSaveFilePicker === "function";

  global.Store = {
    on: on,
    getData: effectiveData,
    updateLey: updateLey,
    updateHeuristica: updateHeuristica,
    getConflict: function () { return conflict; },
    resolveConflict: resolveConflict,
    resetToSeed: resetToSeed,
    coverageLeyes: coverageLeyes,
    coverageHeuristicas: coverageHeuristicas,
    severityDistribution: severityDistribution,
    saveToProjectFile: saveToProjectFile,
    downloadDataFile: downloadDataFile,
    importFromFile: importFromFile,
    supportsFsAccess: supportsFsAccess
  };
})(window);
