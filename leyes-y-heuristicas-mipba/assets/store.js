/**
 * Capa de persistencia. Sin backend: todo vive en localStorage mientras
 * se edita, más un export/import a JSON para "hornear" el contenido final
 * (ver el comentario al inicio de data.js).
 */
(function () {
  "use strict";

  var STORAGE_KEY = "tableros-ux:data:v1";
  var EDIT_MODE_KEY = "tableros-ux:edit-mode:v1";
  var DEFAULT_SIG_KEY = "tableros-ux:default-sig:v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Hash chico y determinístico del contenido de DEFAULT_DATA, para poder
  // detectar cuándo assets/data.js cambió desde la última vez que este
  // navegador guardó algo (ver Store.defaultChanged más abajo).
  function hashString(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    }
    return String(h);
  }

  function currentDefaultSignature() {
    try {
      return hashString(JSON.stringify(window.DEFAULT_DATA));
    } catch (err) {
      return "0";
    }
  }

  function rememberDefaultSignature() {
    try {
      window.localStorage.setItem(DEFAULT_SIG_KEY, currentDefaultSignature());
    } catch (err) {
      /* noop */
    }
  }

  function readRaw() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.warn("No se pudo leer localStorage:", err);
      return null;
    }
  }

  function writeRaw(store) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch (err) {
      console.error("No se pudo guardar en localStorage:", err);
      window.alert(
        "No se pudo guardar el cambio en este navegador (posiblemente se llenó el espacio disponible). " +
          "Probá con una captura más liviana, o exportá el trabajo hecho hasta ahora antes de seguir."
      );
      return false;
    }
  }

  function isValidStore(store) {
    return (
      store &&
      Array.isArray(store.leyes) &&
      Array.isArray(store.heuristicas)
    );
  }

  var Store = {
    /** Devuelve el store actual, inicializándolo desde DEFAULT_DATA si hace falta. */
    load: function () {
      var existing = readRaw();
      if (isValidStore(existing)) return existing;
      var initial = clone(window.DEFAULT_DATA);
      writeRaw(initial);
      rememberDefaultSignature();
      return initial;
    },

    /**
     * true si assets/data.js cambió desde la última vez que este navegador
     * guardó algo (incluye el caso de datos guardados antes de que esta
     * función existiera, tratado como "podría estar desactualizado" para
     * no dar por sentado que está todo al día).
     */
    defaultChanged: function () {
      var existing = readRaw();
      if (!isValidStore(existing)) return false; // nada local todavía: se carga fresco
      var storedSig = null;
      try {
        storedSig = window.localStorage.getItem(DEFAULT_SIG_KEY);
      } catch (err) {
        return false;
      }
      if (storedSig === null) return true;
      return storedSig !== currentDefaultSignature();
    },

    save: function (store) {
      return writeRaw(store);
    },

    updateItem: function (collection, id, patch) {
      var store = this.load();
      var list = store[collection];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === id) {
          Object.assign(list[i], patch);
          break;
        }
      }
      this.save(store);
      return store;
    },

    isLeyCompleta: function (ley) {
      return (
        ley.estado &&
        ley.estado !== "sin-evaluar" &&
        ley.explicacion &&
        ley.explicacion.trim().length > 0
      );
    },

    isHeuristicaCompleta: function (h) {
      return (
        (h.severidad === 0 || h.severidad) &&
        h.explicacion &&
        h.explicacion.trim().length > 0
      );
    },

    progresoLeyes: function () {
      var store = this.load();
      var total = store.leyes.length;
      var hechas = store.leyes.filter(this.isLeyCompleta).length;
      return { hechas: hechas, total: total };
    },

    progresoHeuristicas: function () {
      var store = this.load();
      var total = store.heuristicas.length;
      var hechas = store.heuristicas.filter(this.isHeuristicaCompleta).length;
      return { hechas: hechas, total: total };
    },

    // --- Modo edición (global, persiste entre páginas) ---
    getEditMode: function () {
      try {
        return window.localStorage.getItem(EDIT_MODE_KEY) === "1";
      } catch (err) {
        return false;
      }
    },

    setEditMode: function (on) {
      try {
        window.localStorage.setItem(EDIT_MODE_KEY, on ? "1" : "0");
      } catch (err) {
        /* noop */
      }
    },

    // --- Export / import ---
    exportJSON: function () {
      var store = this.load();
      var payload = { leyes: store.leyes, heuristicas: store.heuristicas };
      var blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json"
      });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      var fecha = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = "tableros-ux-" + fecha + ".json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },

    importJSON: function (file, onDone) {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result));
          if (!isValidStore(parsed)) {
            throw new Error("El archivo no tiene el formato esperado (leyes/heuristicas).");
          }
          writeRaw(parsed);
          if (typeof onDone === "function") onDone(null);
        } catch (err) {
          if (typeof onDone === "function") onDone(err);
        }
      };
      reader.onerror = function () {
        if (typeof onDone === "function") onDone(reader.error);
      };
      reader.readAsText(file);
    },

    resetToDefault: function () {
      writeRaw(clone(window.DEFAULT_DATA));
      rememberDefaultSignature();
    }
  };

  window.Store = Store;
})();
