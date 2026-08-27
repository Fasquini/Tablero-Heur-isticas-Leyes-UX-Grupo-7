/**
 * Guardado directo a disco usando la File System Access API del navegador
 * (Chrome / Edge / Opera). Sin backend: el navegador pide permiso una vez
 * para escribir un archivo local elegido por la persona usuaria — en este
 * caso, el propio assets/data.js del repo clonado — y desde ahí un solo
 * click lo sobreescribe. No existe en Firefox ni Safari: en esos casos
 * `isSupported()` da false y la UI cae al flujo de exportar/importar JSON.
 */
(function () {
  "use strict";

  var DB_NAME = "tableros-ux-files";
  var STORE = "handles";
  var HANDLE_KEY = "data-js";

  function openDb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        req.result.createObjectStore(STORE);
      };
      req.onsuccess = function () {
        resolve(req.result);
      };
      req.onerror = function () {
        reject(req.error);
      };
    });
  }

  function idbGet(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readonly");
        var req = tx.objectStore(STORE).get(key);
        req.onsuccess = function () {
          resolve(req.result || null);
        };
        req.onerror = function () {
          reject(req.error);
        };
      });
    });
  }

  function idbSet(key, value) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = function () {
          resolve();
        };
        tx.onerror = function () {
          reject(tx.error);
        };
      });
    });
  }

  function idbDelete(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = function () {
          resolve();
        };
        tx.onerror = function () {
          reject(tx.error);
        };
      });
    });
  }

  function isSupported() {
    return typeof window.showOpenFilePicker === "function";
  }

  function buildFileContents(store) {
    var payload = JSON.stringify(
      { leyes: store.leyes, heuristicas: store.heuristicas },
      null,
      2
    );
    return (
      "/**\n" +
      " * Contenido por defecto de los dos tableros.\n" +
      " *\n" +
      ' * Generado automáticamente con el botón "Guardar cambios" del sitio\n' +
      " * (Modo edición). Cada vez que se pisa, este es el contenido que ve\n" +
      " * cualquiera que abra el link deployado, sin depender de que alguien\n" +
      " * tenga algo guardado en su propio navegador.\n" +
      " *\n" +
      " * No hace falta editarlo a mano.\n" +
      " */\n" +
      "window.DEFAULT_DATA = " +
      payload +
      ";\n"
    );
  }

  function pickFile() {
    return window
      .showOpenFilePicker({
        multiple: false,
        excludeAcceptAllOption: false,
        types: [
          {
            description: "data.js",
            accept: { "text/javascript": [".js"] }
          }
        ]
      })
      .then(function (handles) {
        var handle = handles[0];
        // Recordar el handle es "nice to have": si por lo que sea el
        // navegador no puede guardarlo (IndexedDB restringido, etc.), el
        // guardado de hoy tiene que poder completarse igual — la próxima
        // vez simplemente se vuelve a preguntar el archivo.
        return idbSet(HANDLE_KEY, handle)
          .catch(function (err) {
            console.warn("No se pudo recordar el archivo para la próxima vez:", err);
          })
          .then(function () {
            return handle;
          });
      });
  }

  function ensurePermission(handle, mode) {
    var opts = { mode: mode || "readwrite" };
    return handle.queryPermission(opts).then(function (perm) {
      if (perm === "granted") return true;
      return handle.requestPermission(opts).then(function (p) {
        return p === "granted";
      });
    });
  }

  function getRememberedHandle() {
    return idbGet(HANDLE_KEY).catch(function () {
      return null;
    });
  }

  function forgetFile() {
    return idbDelete(HANDLE_KEY);
  }

  function saveToFile(store) {
    return getRememberedHandle()
      .then(function (handle) {
        return handle || pickFile();
      })
      .then(function (handle) {
        return ensurePermission(handle, "readwrite").then(function (ok) {
          if (!ok) throw new Error("Permiso denegado para escribir el archivo.");
          return handle;
        });
      })
      .then(function (handle) {
        return handle.createWritable().then(function (writable) {
          return writable
            .write(buildFileContents(store))
            .then(function () {
              return writable.close();
            })
            .then(function () {
              return handle.name || "data.js";
            });
        });
      });
  }

  window.LocalFile = {
    isSupported: isSupported,
    saveToFile: saveToFile,
    getRememberedHandle: getRememberedHandle,
    forgetFile: forgetFile
  };
})();
