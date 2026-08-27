/**
 * Lógica compartida de UI: header (modo edición, exportar/importar/reset),
 * badges de progreso y construcción de tarjetas editables.
 * No usa ningún framework ni paso de build: JS plano, pensado para poder
 * abrirse tal cual en Vercel como sitio estático.
 */
(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
      );
    });
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments;
      var ctx = this;
      clearTimeout(t);
      t = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait);
    };
  }

  /** Redimensiona y comprime una imagen en el navegador antes de guardarla. */
  function compressImage(file, opts) {
    opts = opts || {};
    var maxWidth = opts.maxWidth || 1100;
    var quality = opts.quality || 0.78;

    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf("image/") !== 0) {
        reject(new Error("El archivo elegido no es una imagen."));
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var scale = Math.min(1, maxWidth / img.width);
          var canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = function () {
          reject(new Error("No se pudo leer la imagen."));
        };
        img.src = String(reader.result);
      };
      reader.onerror = function () {
        reject(reader.error || new Error("No se pudo leer el archivo."));
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------------------------------------------------------------------
  // Header: modo edición + export/import/reset, compartido por las 3 páginas
  // ---------------------------------------------------------------------
  function applyEditModeToDOM(on) {
    document.body.setAttribute("data-edit-mode", on ? "true" : "false");
    var toggle = document.getElementById("toggle-edit-mode");
    if (toggle) {
      toggle.setAttribute("aria-pressed", on ? "true" : "false");
      toggle.textContent = on ? "Modo edición: activado" : "Modo edición: desactivado";
    }
  }

  function initHeader() {
    var on = window.Store.getEditMode();
    applyEditModeToDOM(on);

    var toggle = document.getElementById("toggle-edit-mode");
    if (toggle) {
      toggle.addEventListener("click", function () {
        on = !on;
        window.Store.setEditMode(on);
        applyEditModeToDOM(on);
      });
    }

    var exportBtn = document.getElementById("btn-export");
    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        window.Store.exportJSON();
      });
    }

    var importInput = document.getElementById("btn-import-file");
    if (importInput) {
      importInput.addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        window.Store.importJSON(file, function (err) {
          if (err) {
            window.alert("No se pudo importar el archivo: " + err.message);
            return;
          }
          window.location.reload();
        });
        importInput.value = "";
      });
    }

    var resetBtn = document.getElementById("btn-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        var ok = window.confirm(
          "Esto borra los cambios guardados en este navegador y vuelve al contenido de ejemplo. ¿Seguir?"
        );
        if (!ok) return;
        window.Store.resetToDefault();
        window.location.reload();
      });
    }

    initLocalFileSave();
    checkDefaultChanged();
    refreshProgressBadges();
  }

  // ---------------------------------------------------------------------
  // Aviso: "el contenido base de assets/data.js cambió desde la última vez
  // que este navegador guardó algo acá". Sin esto, alguien puede seguir
  // viendo para siempre una copia vieja en su localStorage sin enterarse
  // de que hay contenido nuevo (por diseño, lo local nunca se pisa solo).
  // No depende del modo edición: tiene que verse aunque solo estén mirando.
  // ---------------------------------------------------------------------
  function checkDefaultChanged() {
    if (!window.Store.defaultChanged()) return;

    var main = document.getElementById("contenido");
    if (!main) return;

    var banner = document.createElement("div");
    banner.className = "update-banner";
    banner.setAttribute("role", "status");
    banner.innerHTML =
      '<p class="update-banner__text">El contenido base de <code>assets/data.js</code> cambió desde la ' +
      "última vez que se guardó algo en este navegador. Lo que ves puede estar desactualizado.</p>" +
      '<div class="update-banner__actions">' +
        '<button type="button" class="btn" data-role="banner-export">Exportar mi progreso primero</button>' +
        '<button type="button" class="btn btn--primary" data-role="banner-reload">Cargar contenido nuevo</button>' +
        '<button type="button" class="btn btn--ghost" data-role="banner-dismiss" aria-label="Cerrar aviso">Cerrar</button>' +
      "</div>";

    banner.addEventListener("click", function (e) {
      if (e.target.matches('[data-role="banner-export"]')) {
        window.Store.exportJSON();
        return;
      }
      if (e.target.matches('[data-role="banner-reload"]')) {
        var ok = window.confirm(
          "Esto reemplaza lo que tenés guardado en este navegador por el contenido nuevo de assets/data.js. ¿Seguir?"
        );
        if (!ok) return;
        window.Store.resetToDefault();
        window.location.reload();
        return;
      }
      if (e.target.matches('[data-role="banner-dismiss"]')) {
        banner.remove();
      }
    });

    main.insertBefore(banner, main.firstChild);
  }

  // ---------------------------------------------------------------------
  // Guardado directo a assets/data.js (Chrome/Edge) con un solo botón
  // ---------------------------------------------------------------------
  function initLocalFileSave() {
    var saveBtn = document.getElementById("btn-save-local");
    var statusEl = document.getElementById("save-status");
    if (!saveBtn) return;

    var supported = window.LocalFile && window.LocalFile.isSupported();
    if (!supported) {
      // Firefox / Safari: no existe la File System Access API. Se oculta el
      // botón y queda Exportar/Importar JSON como único camino (visible igual).
      saveBtn.style.display = "none";
      if (statusEl) {
        statusEl.textContent = "Este navegador no permite guardar directo: usá exportar/importar.";
      }
      return;
    }

    function renderConnected(name) {
      if (!statusEl) return;
      statusEl.innerHTML =
        "Conectado a <strong>" + escapeHtml(name) + "</strong> · " +
        '<button type="button" id="btn-forget-file" class="link-btn">cambiar archivo</button>';
    }

    function renderSaved(name) {
      if (!statusEl) return;
      statusEl.innerHTML =
        "Guardado ✓ en <strong>" + escapeHtml(name) + "</strong> — falta el commit/push · " +
        '<button type="button" id="btn-forget-file" class="link-btn">cambiar archivo</button>';
    }

    window.LocalFile.getRememberedHandle().then(function (handle) {
      if (handle) renderConnected(handle.name);
    });

    saveBtn.addEventListener("click", function () {
      saveBtn.disabled = true;
      var original = saveBtn.textContent;
      saveBtn.textContent = "Guardando…";
      window.LocalFile.saveToFile(window.Store.load())
        .then(function (name) {
          renderSaved(name);
        })
        .catch(function (err) {
          if (err && err.name === "AbortError") return; // se canceló el selector de archivo
          window.alert("No se pudo guardar el archivo: " + (err && err.message ? err.message : err));
        })
        .then(function () {
          saveBtn.disabled = false;
          saveBtn.textContent = original;
        });
    });

    if (statusEl) {
      statusEl.addEventListener("click", function (e) {
        if (!e.target.matches("#btn-forget-file")) return;
        window.LocalFile.forgetFile().then(function () {
          statusEl.textContent = "Sin archivo conectado.";
        });
      });
    }
  }

  function refreshProgressBadges() {
    // Dentro de una tarjeta de navegación el nombre del tablero ya está en el
    // título de al lado, así que el texto se acorta ahí (self-similar, pero
    // sin repetir la misma palabra dos veces en el mismo bloque visual).
    var pLeyes = document.getElementById("progress-leyes");
    if (pLeyes) {
      var pl = window.Store.progresoLeyes();
      var short = !!pLeyes.closest(".board-link__progress");
      pLeyes.textContent = pl.hechas + " / " + pl.total + (short ? " documentadas" : " leyes documentadas");
      pLeyes.style.setProperty("--pct", (pl.hechas / pl.total) * 100 + "%");
    }
    var pHeur = document.getElementById("progress-heuristicas");
    if (pHeur) {
      var ph = window.Store.progresoHeuristicas();
      var shortH = !!pHeur.closest(".board-link__progress");
      pHeur.textContent = ph.hechas + " / " + ph.total + (shortH ? " evaluadas" : " heurísticas evaluadas");
      pHeur.style.setProperty("--pct", (ph.hechas / ph.total) * 100 + "%");
    }
  }

  // ---------------------------------------------------------------------
  // Tarjeta: Ley UX
  // ---------------------------------------------------------------------
  var ESTADOS_LEY = [
    { value: "sin-evaluar", label: "Sin evaluar" },
    { value: "cumple", label: "Cumple" },
    { value: "rompe", label: "Rompe" }
  ];

  function estadoBadgeClass(estado) {
    if (estado === "cumple") return "badge badge--ok";
    if (estado === "rompe") return "badge badge--bad";
    return "badge badge--neutral";
  }

  function estadoLabel(estado) {
    var found = ESTADOS_LEY.filter(function (e) {
      return e.value === estado;
    })[0];
    return found ? found.label : "Sin evaluar";
  }

  function createLeyCard(ley) {
    var details = document.createElement("details");
    details.className = "card";
    details.dataset.id = ley.id;

    details.innerHTML =
      '<summary class="card__summary">' +
        '<span class="card__title">' + escapeHtml(ley.nombre) + "</span>" +
        '<span class="' + estadoBadgeClass(ley.estado) + '" data-role="badge">' +
          escapeHtml(estadoLabel(ley.estado)) +
        "</span>" +
      "</summary>" +
      '<div class="card__body">' +
        '<p class="card__meta"><strong>Qué dice:</strong> ' + escapeHtml(ley.queDice) + "</p>" +
        '<p class="card__meta card__meta--guide"><strong>Pregunta guía:</strong> ' +
          escapeHtml(ley.preguntaGuia) +
        "</p>" +

        '<div class="edit-only field">' +
          '<span class="field__label">Estado en el producto evaluado</span>' +
          '<div class="segmented" data-role="estado-group" role="radiogroup" aria-label="Estado de la ley">' +
            ESTADOS_LEY.map(function (e) {
              return (
                '<button type="button" class="segmented__option" data-value="' +
                e.value +
                '" role="radio" aria-checked="' +
                (ley.estado === e.value) +
                '">' +
                escapeHtml(e.label) +
                "</button>"
              );
            }).join("") +
          "</div>" +
        "</div>" +

        buildCapturaBlock(ley) +

        '<div class="field">' +
          '<label class="field__label" for="exp-' + ley.id + '">Explicación</label>' +
          '<p class="read-only" data-role="explicacion-view">' +
            (ley.explicacion ? escapeHtml(ley.explicacion) : '<span class="placeholder">Sin completar todavía.</span>') +
          "</p>" +
          '<textarea class="edit-only field__textarea" id="exp-' + ley.id + '" ' +
            'placeholder="1-2 frases: qué pasa y por qué, respondiendo la pregunta guía." rows="3">' +
            escapeHtml(ley.explicacion) +
          "</textarea>" +
        "</div>" +
      "</div>";

    wireCard(details, "leyes", ley, {
      onEstadoChange: function (value) {
        var badge = details.querySelector('[data-role="badge"]');
        badge.className = estadoBadgeClass(value);
        badge.textContent = estadoLabel(value);
      }
    });

    return details;
  }

  // ---------------------------------------------------------------------
  // Tarjeta: Heurística de Nielsen
  // ---------------------------------------------------------------------
  var SEVERIDADES = [
    { value: 0, label: "0 · No es un problema" },
    { value: 1, label: "1 · Cosmético" },
    { value: 2, label: "2 · Menor" },
    { value: 3, label: "3 · Mayor" },
    { value: 4, label: "4 · Catástrofe" }
  ];

  function severidadBadgeClass(sev) {
    if (sev === null || sev === undefined) return "badge badge--neutral";
    return "badge badge--sev" + sev;
  }

  function severidadLabel(sev) {
    if (sev === null || sev === undefined) return "Sin evaluar";
    var found = SEVERIDADES.filter(function (s) {
      return s.value === sev;
    })[0];
    return found ? found.label : "Sin evaluar";
  }

  function createHeuristicaCard(h) {
    var details = document.createElement("details");
    details.className = "card";
    details.dataset.id = h.id;

    details.innerHTML =
      '<summary class="card__summary">' +
        '<span class="card__title">' + escapeHtml(h.nombre) + "</span>" +
        '<span class="' + severidadBadgeClass(h.severidad) + '" data-role="badge">' +
          escapeHtml(severidadLabel(h.severidad)) +
        "</span>" +
      "</summary>" +
      '<div class="card__body">' +
        '<p class="card__meta"><strong>Qué implica:</strong> ' + escapeHtml(h.descripcion) + "</p>" +

        '<div class="edit-only field">' +
          '<span class="field__label">Severidad (escala Nielsen 0-4)</span>' +
          '<div class="segmented segmented--wrap" data-role="severidad-group" role="radiogroup" aria-label="Severidad">' +
            SEVERIDADES.map(function (s) {
              return (
                '<button type="button" class="segmented__option segmented__option--sev' + s.value + '" data-value="' +
                s.value +
                '" role="radio" aria-checked="' +
                (h.severidad === s.value) +
                '">' +
                escapeHtml(s.label) +
                "</button>"
              );
            }).join("") +
          "</div>" +
        "</div>" +

        buildCapturaBlock(h) +

        '<div class="field">' +
          '<label class="field__label" for="exp-' + h.id + '">Explicación</label>' +
          '<p class="read-only" data-role="explicacion-view">' +
            (h.explicacion ? escapeHtml(h.explicacion) : '<span class="placeholder">Sin completar todavía.</span>') +
          "</p>" +
          '<textarea class="edit-only field__textarea" id="exp-' + h.id + '" ' +
            'placeholder="Qué pasa, por qué cumple o rompe la heurística, y qué impacto tiene en la persona usuaria." rows="3">' +
            escapeHtml(h.explicacion) +
          "</textarea>" +
        "</div>" +
      "</div>";

    wireCard(details, "heuristicas", h, {
      onSeveridadChange: function (value) {
        var badge = details.querySelector('[data-role="badge"]');
        badge.className = severidadBadgeClass(value);
        badge.textContent = severidadLabel(value);
      }
    });

    return details;
  }

  // ---------------------------------------------------------------------
  // Bloque de captura (compartido) + wiring común a ambos tipos de tarjeta
  // ---------------------------------------------------------------------
  function buildCapturaBlock(item) {
    var hasImg = !!item.captura;
    return (
      '<div class="field">' +
        '<span class="field__label">Captura</span>' +
        '<div class="captura" data-role="captura-wrap">' +
          (hasImg
            ? '<img class="captura__img" data-role="captura-img" src="' + escapeHtml(item.captura) + '" alt="Captura del punto evaluado en ' +
              escapeHtml(item.nombre) + '">'
            : '<div class="captura__empty" data-role="captura-img"><span class="placeholder">Todavía no hay captura cargada.</span></div>') +
        "</div>" +
        '<div class="edit-only captura__controls">' +
          '<label class="btn btn--ghost">' +
            "Subir / cambiar captura" +
            '<input type="file" accept="image/*" class="visually-hidden" data-role="captura-input">' +
          "</label>" +
          '<input type="url" class="captura__url-input" data-role="captura-url" ' +
            'placeholder="…o pegá una URL de imagen y Enter">' +
          (hasImg
            ? '<button type="button" class="btn btn--ghost btn--danger" data-role="captura-remove">Quitar</button>'
            : "") +
        "</div>" +
      "</div>"
    );
  }

  function wireCard(details, collection, item, callbacks) {
    // Estado / severidad (segmented control)
    var group = details.querySelector('[data-role="estado-group"], [data-role="severidad-group"]');
    if (group) {
      group.addEventListener("click", function (e) {
        var btn = e.target.closest(".segmented__option");
        if (!btn) return;
        var raw = btn.dataset.value;
        var value = collection === "heuristicas" ? Number(raw) : raw;

        Array.prototype.forEach.call(
          group.querySelectorAll(".segmented__option"),
          function (b) {
            b.setAttribute("aria-checked", String(b === btn));
          }
        );

        var patch = collection === "heuristicas" ? { severidad: value } : { estado: value };
        window.Store.updateItem(collection, item.id, patch);

        if (collection === "heuristicas" && callbacks.onSeveridadChange) {
          callbacks.onSeveridadChange(value);
        }
        if (collection === "leyes" && callbacks.onEstadoChange) {
          callbacks.onEstadoChange(value);
        }
        refreshProgressBadges();
      });
    }

    // Explicación
    var textarea = details.querySelector(".field__textarea");
    var viewer = details.querySelector('[data-role="explicacion-view"]');
    if (textarea) {
      var save = debounce(function () {
        window.Store.updateItem(collection, item.id, { explicacion: textarea.value });
        if (viewer) {
          viewer.innerHTML = textarea.value
            ? escapeHtml(textarea.value)
            : '<span class="placeholder">Sin completar todavía.</span>';
        }
        refreshProgressBadges();
      }, 350);
      textarea.addEventListener("input", save);
    }

    // Captura — archivo local
    var fileInput = details.querySelector('[data-role="captura-input"]');
    if (fileInput) {
      fileInput.addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImage(file)
          .then(function (dataUrl) {
            window.Store.updateItem(collection, item.id, { captura: dataUrl });
            renderCapturaPreview(details, dataUrl, item.nombre);
          })
          .catch(function (err) {
            window.alert("No se pudo procesar la imagen: " + err.message);
          });
        fileInput.value = "";
      });
    }

    // Captura — URL externa (alternativa liviana si el localStorage se llena)
    var urlInput = details.querySelector('[data-role="captura-url"]');
    if (urlInput) {
      urlInput.addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return;
        e.preventDefault();
        var val = urlInput.value.trim();
        if (!val) return;
        window.Store.updateItem(collection, item.id, { captura: val });
        renderCapturaPreview(details, val, item.nombre);
        urlInput.value = "";
      });
    }

    details.addEventListener("click", function (e) {
      if (e.target.matches('[data-role="captura-remove"]')) {
        window.Store.updateItem(collection, item.id, { captura: null });
        renderCapturaPreview(details, null, item.nombre);
      }
    });
  }

  function renderCapturaPreview(details, dataUrl, nombre) {
    var wrap = details.querySelector('[data-role="captura-wrap"]');
    if (!wrap) return;
    var controls = details.querySelector(".captura__controls");
    if (dataUrl) {
      wrap.innerHTML =
        '<img class="captura__img" data-role="captura-img" src="' + escapeHtml(dataUrl) + '" alt="Captura del punto evaluado en ' +
        escapeHtml(nombre) + '">';
      if (controls && !controls.querySelector('[data-role="captura-remove"]')) {
        var removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn--ghost btn--danger";
        removeBtn.dataset.role = "captura-remove";
        removeBtn.textContent = "Quitar";
        controls.appendChild(removeBtn);
      }
    } else {
      wrap.innerHTML =
        '<div class="captura__empty" data-role="captura-img"><span class="placeholder">Todavía no hay captura cargada.</span></div>';
      var existingRemove = controls && controls.querySelector('[data-role="captura-remove"]');
      if (existingRemove) existingRemove.remove();
    }
  }

  window.UXBoard = {
    initHeader: initHeader,
    refreshProgressBadges: refreshProgressBadges,
    createLeyCard: createLeyCard,
    createHeuristicaCard: createHeuristicaCard,
    escapeHtml: escapeHtml
  };
})();
