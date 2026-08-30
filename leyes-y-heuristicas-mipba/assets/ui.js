/**
 * assets/ui.js
 * ------------------------------------------------------------------
 * Piezas de interfaz compartidas por las tres páginas: header/nav,
 * el toggle de "Modo edición", el aviso de conflicto, la barra de
 * acciones de edición ("Hacer definitivo") y utilidades chicas
 * (redimensionar imágenes, avisos de guardado, anuncios para lectores
 * de pantalla).
 *
 * Nada de esto depende de un framework: son funciones que arman DOM
 * a mano porque el sitio entero es HTML/CSS/JS plano, sin build.
 */
(function (global) {
  "use strict";

  var editMode = false;
  var editModeListeners = [];

  function onEditModeChange(fn) {
    editModeListeners.push(fn);
  }

  function setEditMode(value) {
    editMode = value;
    document.body.classList.toggle("edit-mode", editMode);
    editModeListeners.forEach(function (fn) { fn(editMode); });
  }

  // --- región para anuncios a lectores de pantalla ---------------------
  var liveRegion = null;
  function announce(msg) {
    if (!liveRegion) {
      liveRegion = document.createElement("div");
      liveRegion.className = "sr-only";
      liveRegion.setAttribute("aria-live", "polite");
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = "";
    // Reinicia el nodo de texto para que los lectores de pantalla
    // vuelvan a anunciar aunque el mensaje sea igual al anterior.
    window.setTimeout(function () { liveRegion.textContent = msg; }, 30);
  }

  // --- header + nav -----------------------------------------------------
  var PAGES = [
    { key: "home", href: "index.html", label: "Inicio" },
    { key: "leyes", href: "leyes-ux.html", label: "Leyes UX" },
    { key: "heuristicas", href: "heuristicas-nielsen.html", label: "Heurísticas de Nielsen" }
  ];

  function mountHeader(activeKey) {
    var mount = document.getElementById("site-header");
    if (!mount) return;

    var nav = PAGES.map(function (p) {
      var current = p.key === activeKey;
      return (
        '<a href="' + p.href + '" data-page="' + p.key + '"' +
        (current ? ' class="is-active" aria-current="page"' : "") +
        ">" + p.label + "</a>"
      );
    }).join("");

    mount.innerHTML =
      '<div class="site-header__inner">' +
      '<a class="wordmark" href="index.html">' +
      '<span class="wordmark__mark" aria-hidden="true">' + global.ICONS.mark + "</span>" +
      '<span class="wordmark__text">' +
      '<span class="wordmark__title">Auditoría UX</span>' +
      '<span class="wordmark__eyebrow">Leyes UX &amp; heurísticas de Nielsen</span>' +
      "</span>" +
      "</a>" +
      '<nav class="site-nav" aria-label="Secciones del sitio">' + nav + "</nav>" +
      '<button type="button" class="edit-toggle" id="edit-toggle" role="switch" aria-checked="false" title="Atajo: E">' +
      '<span class="edit-toggle__text">' +
      '<span class="edit-toggle__label-row"><span class="edit-toggle__label">Modo edición</span><kbd>E</kbd></span>' +
      '<span class="edit-toggle__state">Desactivado</span>' +
      "</span>" +
      '<span class="edit-toggle__switch" aria-hidden="true"><span class="edit-toggle__thumb"></span></span>' +
      "</button>" +
      "</div>";

    var toggle = document.getElementById("edit-toggle");
    toggle.addEventListener("click", function () {
      var next = !editMode;
      setEditMode(next);
      toggle.setAttribute("aria-checked", String(next));
      toggle.querySelector(".edit-toggle__state").textContent = next ? "Activado" : "Desactivado";
      announce(next
        ? "Modo edición activado. Ahora podés cargar el estado, la captura y la explicación de cada tarjeta."
        : "Modo edición desactivado. Estás viendo el informe como lo va a ver la cátedra.");
    });

    mountKeyboardShortcuts(toggle);
  }

  // Atajo de teclado, al estilo Linear: "E" alterna el modo edición desde
  // cualquier parte de la página (salvo que se esté escribiendo en un campo).
  // "Escape" cierra el panel de "Hacer definitivo" si está abierto.
  var shortcutsBound = false;
  function mountKeyboardShortcuts(toggle) {
    if (shortcutsBound) return;
    shortcutsBound = true;
    document.addEventListener("keydown", function (evt) {
      var tag = (evt.target && evt.target.tagName) || "";
      var isTyping = tag === "INPUT" || tag === "TEXTAREA" || evt.target.isContentEditable;
      if (evt.key === "Escape") {
        var panel = document.getElementById("publish-panel");
        if (panel && !panel.hidden) { panel.hidden = true; }
        return;
      }
      if (isTyping || evt.metaKey || evt.ctrlKey || evt.altKey) return;
      if (evt.key === "e" || evt.key === "E") {
        evt.preventDefault();
        toggle.click();
      }
    });
  }

  // --- aviso de conflicto de versión -------------------------------------
  function mountConflictBanner() {
    var mount = document.getElementById("conflict-banner");
    if (!mount) return;
    var conflict = global.Store.getConflict();
    if (!conflict) { mount.hidden = true; return; }

    // La clase va acá y no en el HTML: así el aviso siempre queda con su caja,
    // su ancho máximo y su color, sin depender de que las tres páginas se
    // acuerden de escribirla.
    mount.className = "conflict-banner";
    mount.hidden = false;
    mount.innerHTML =
      '<p class="conflict-banner__title">Este análisis cambió desde otra computadora</p>' +
      "<p>Lo que ves ahora en pantalla puede no ser la última versión publicada. Elegí cómo seguir:</p>" +
      '<div class="conflict-banner__actions">' +
      '<button type="button" class="btn btn--ghost" data-action="keep">Mantener lo que edité en este navegador</button>' +
      '<button type="button" class="btn btn--ghost" data-action="discard">Usar la versión más reciente</button>' +
      "</div>";

    mount.querySelector('[data-action="keep"]').addEventListener("click", function () {
      global.Store.resolveConflict("keep");
      mount.hidden = true;
      announce("Se mantuvo lo que habías cargado en este navegador.");
    });
    mount.querySelector('[data-action="discard"]').addEventListener("click", function () {
      global.Store.resolveConflict("discard");
      mount.hidden = true;
      announce("Se cargó la versión más reciente publicada.");
      global.location.reload();
    });
  }

  // --- barra de acciones de edición ("Hacer definitivo") ------------------
  function mountActionBar() {
    var mount = document.getElementById("action-bar");
    if (!mount) return;

    mount.innerHTML =
      '<div class="action-bar__inner">' +
      '<p class="action-bar__status">Lo que cargás se guarda solo en este navegador.</p>' +
      '<div class="action-bar__buttons">' +
      '<button type="button" class="btn btn--ghost btn--small" id="btn-restablecer">Restablecer al ejemplo</button>' +
      '<button type="button" class="btn btn--accent" id="btn-definitivo">Hacer definitivo</button>' +
      "</div>" +
      "</div>" +
      '<div class="publish-panel" id="publish-panel" hidden></div>';

    onEditModeChange(function (isOn) {
      mount.hidden = !isOn;
      if (!isOn) document.getElementById("publish-panel").hidden = true;
    });
    mount.hidden = !editMode;

    document.getElementById("btn-definitivo").addEventListener("click", function () {
      renderPublishPanel();
    });

    document.getElementById("btn-restablecer").addEventListener("click", function () {
      renderResetConfirm();
    });
  }

  function renderPublishPanel() {
    var panel = document.getElementById("publish-panel");
    var supportsFs = global.Store.supportsFsAccess;

    panel.hidden = false;
    panel.innerHTML =
      '<h3 class="publish-panel__title">¿Cómo querés guardar esto?</h3>' +
      '<p class="publish-panel__body">Esto junta todo lo cargado hasta ahora en un único archivo, listo para que lo vea cualquiera que abra el link publicado.</p>' +
      '<div class="publish-panel__options">' +
      (supportsFs
        ? '<button type="button" class="btn btn--accent" id="btn-fs-save">Guardar en el archivo del proyecto' +
          '<span class="btn__hint">Elegís assets/data.js en tu carpeta local y lo actualizamos ahí, sin copiar nada.</span></button>'
        : "") +
      '<button type="button" class="btn ' + (supportsFs ? "btn--ghost" : "btn--accent") + '" id="btn-download">Descargar archivo actualizado' +
      '<span class="btn__hint">Se descarga data.js listo para reemplazar en tu proyecto antes del próximo deploy.</span></button>' +
      "</div>" +
      '<p class="publish-panel__result" id="publish-result" role="status"></p>' +
      '<details class="publish-panel__import">' +
      "<summary>¿Ya tenés un archivo cargado por otra persona del equipo?</summary>" +
      '<label class="file-picker">' +
      "Importar ese archivo a este navegador" +
      '<input type="file" accept=".js" id="input-import" />' +
      "</label>" +
      "</details>";

    if (supportsFs) {
      document.getElementById("btn-fs-save").addEventListener("click", function () {
        global.Store.saveToProjectFile()
          .then(function () {
            showPublishResult("Listo. El archivo del proyecto ya tiene este análisis.");
          })
          .catch(function (err) {
            if (err && err.name === "AbortError") return; // el usuario cerró el selector de archivos
            showPublishResult("No se pudo escribir el archivo directamente. Probá con \"Descargar archivo actualizado\".", true);
          });
      });
    }

    document.getElementById("btn-download").addEventListener("click", function () {
      global.Store.downloadDataFile();
      showPublishResult("Se descargó data.js. Reemplazá el archivo en tu proyecto y volvé a hacer deploy para que se vea en el link público.");
    });

    document.getElementById("input-import").addEventListener("change", function (evt) {
      var file = evt.target.files[0];
      if (!file) return;
      global.Store.importFromFile(file)
        .then(function () {
          showPublishResult("Se cargó el archivo. Esta pantalla ya muestra ese contenido.");
        })
        .catch(function () {
          showPublishResult("Ese archivo no tiene el formato esperado de data.js.", true);
        });
    });
  }

  function showPublishResult(msg, isError) {
    var el = document.getElementById("publish-result");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-error", !!isError);
    announce(msg);
  }

  function renderResetConfirm() {
    var panel = document.getElementById("publish-panel");
    panel.hidden = false;
    panel.innerHTML =
      '<h3 class="publish-panel__title">¿Restablecer al ejemplo?</h3>' +
      "<p class=\"publish-panel__body\">Esto borra todo lo cargado en este navegador y vuelve a mostrar el contenido de ejemplo. No se puede deshacer.</p>" +
      '<div class="publish-panel__options">' +
      '<button type="button" class="btn btn--ghost" id="btn-cancelar-reset">Cancelar</button>' +
      '<button type="button" class="btn btn--danger" id="btn-confirmar-reset">Sí, restablecer</button>' +
      "</div>";
    document.getElementById("btn-cancelar-reset").addEventListener("click", function () {
      panel.hidden = true;
    });
    document.getElementById("btn-confirmar-reset").addEventListener("click", function () {
      global.Store.resetToSeed();
      panel.hidden = true;
      announce("Se restableció el contenido de ejemplo.");
      global.location.reload();
    });
  }

  // --- avisos de guardado por tarjeta -------------------------------------
  // Crea (o reutiliza) un span discreto dentro de `container` que aparece
  // un instante cuando se llama a .flash() y se retira solo. Nunca es un
  // alert() ni bloquea la interacción.
  function createSaveFlag(container) {
    var el = container.querySelector(".save-flag");
    if (!el) {
      el = document.createElement("span");
      el.className = "save-flag";
      el.setAttribute("aria-hidden", "true");
      el.textContent = "Guardado";
      container.appendChild(el);
    }
    var hideTimer = null;
    return {
      flash: function () {
        el.classList.remove("is-visible");
        // fuerza reflow para poder reiniciar la transición
        void el.offsetWidth;
        el.classList.add("is-visible");
        window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(function () {
          el.classList.remove("is-visible");
        }, 1600);
      }
    };
  }

  // --- redimensionar capturas antes de guardarlas -------------------------
  // Las capturas se guardan como dataURL en localStorage. Sin achicarlas,
  // dos o tres screenshots de alta resolución agotan el espacio disponible.
  function resizeImageToDataUrl(file, opts) {
    opts = opts || {};
    var maxWidth = opts.maxWidth || 1280;
    var quality = opts.quality || 0.82;

    return new Promise(function (resolve, reject) {
      if (!file || file.type.indexOf("image/") !== 0) {
        reject(new Error("no-es-imagen"));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(reader.error); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("no-se-pudo-leer-la-imagen")); };
        img.onload = function () {
          var scale = Math.min(1, maxWidth / img.width);
          var canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function debounce(fn, wait) {
    var t = null;
    return function () {
      var args = arguments;
      var ctx = this;
      global.clearTimeout(t);
      t = global.setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  global.UI = {
    debounce: debounce,
    onEditModeChange: onEditModeChange,
    isEditMode: function () { return editMode; },
    mountHeader: mountHeader,
    mountConflictBanner: mountConflictBanner,
    mountActionBar: mountActionBar,
    createSaveFlag: createSaveFlag,
    resizeImageToDataUrl: resizeImageToDataUrl,
    announce: announce
  };
})(window);
