/**
 * assets/heuristicas.js — Tablero 2: Heurísticas de Nielsen
 * ------------------------------------------------------------------
 * Muestra las 10 heurísticas completas, sin excepción, cada una con
 * su severidad 0-4 (siempre con etiqueta de texto, nunca solo color)
 * y cierra con un resumen de la distribución encontrada — el cierre
 * fuerte del recorrido (Regla Peak-End).
 */
(function () {
  "use strict";

  var SEVERITY_META = {
    0: { label: "No es un problema", color: "var(--sev0)", badgeClass: "badge--sev0" },
    1: { label: "Cosmético", color: "var(--sev1)", badgeClass: "badge--sev1" },
    2: { label: "Menor", color: "var(--sev2)", badgeClass: "badge--sev2" },
    3: { label: "Mayor", color: "var(--sev3)", badgeClass: "badge--sev3" },
    4: { label: "Catástrofe de usabilidad", color: "var(--sev4)", badgeClass: "badge--sev4" }
  };

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function isEvaluated(sev) { return sev !== null && sev !== undefined; }

  function badgeHtml(sev) {
    if (!isEvaluated(sev)) return '<span class="badge badge--sin-evaluar">' + ICONS.dash + "<span>Sin evaluar</span></span>";
    var meta = SEVERITY_META[sev];
    return '<span class="badge ' + meta.badgeClass + '">' + sev + " · " + meta.label + "</span>";
  }

  function severityScaleHtml(sev) {
    var segs = [0, 1, 2, 3, 4].map(function (i) {
      var filled = isEvaluated(sev) && i <= sev;
      var style = filled ? ' style="--seg-color:' + SEVERITY_META[i].color + '"' : "";
      return '<span class="severity-scale__seg' + (filled ? " is-filled" : "") + '"' + style + "></span>";
    }).join("");
    var label = isEvaluated(sev)
      ? '<span class="num">' + sev + "</span>" + SEVERITY_META[sev].label
      : "Sin evaluar";
    return (
      '<div class="severity-scale">' +
      '<div class="severity-scale__track">' + segs + "</div>" +
      '<p class="severity-scale__label">' + label + "</p>" +
      "</div>"
    );
  }

  function severidadBlock(h) {
    if (!UI.isEditMode()) {
      return (
        '<div class="card__section">' +
        '<p class="card__section-label">Severidad</p>' +
        severityScaleHtml(h.severidad) +
        "</div>"
      );
    }
    var buttons = [0, 1, 2, 3, 4].map(function (v) {
      var pressed = h.severidad === v;
      return (
        '<button type="button" class="segmented__option" data-value="' + v + '" aria-pressed="' + pressed + '" ' +
        'aria-label="' + v + " · " + SEVERITY_META[v].label + '">' + v + "</button>"
      );
    }).join("");
    var caption = isEvaluated(h.severidad)
      ? h.severidad + " · " + SEVERITY_META[h.severidad].label
      : "Todavía sin evaluar";
    return (
      '<div class="card__section">' +
      '<p class="card__section-label">Severidad</p>' +
      '<div class="segmented" role="group" aria-label="Severidad de ' + escapeHtml(h.nombre) + '" data-role="severidad-control">' + buttons + "</div>" +
      '<p class="severity-scale__label" data-role="severidad-caption">' + caption + "</p>" +
      "</div>"
    );
  }

  function captureBlock(h) {
    var editMode = UI.isEditMode();
    var preview = h.captura
      ? '<img src="' + escapeHtml(h.captura) + '" alt="Captura del punto evaluado para ' + escapeHtml(h.nombre) + '" />'
      : '<div class="capture__empty">' + ICONS.image + '<span>Todavía no se cargó una captura para este punto.</span></div>';
    var html = '<div class="capture" data-role="capture-preview">' + preview + "</div>";
    if (editMode) {
      html +=
        '<div class="field-row">' +
        '<label class="file-picker">' + ICONS.upload + '<span>Elegir un archivo</span><input type="file" accept="image/*" data-role="capture-file" /></label>' +
        '<span class="save-flag" data-role="capture-flag">Guardado</span>' +
        "</div>" +
        '<div class="url-input-row">' +
        '<input type="url" class="textfield" data-role="capture-url" placeholder="O pegá acá el link de una imagen" value="' + escapeHtml(h.captura && h.captura.indexOf("data:") === 0 ? "" : h.captura) + '" />' +
        "</div>";
    }
    return html;
  }

  function explicacionBlock(h) {
    if (!UI.isEditMode()) {
      return h.explicacion
        ? "<p>" + escapeHtml(h.explicacion) + "</p>"
        : '<p class="card__empty">Sin análisis cargado todavía.</p>';
    }
    return (
      '<textarea class="textfield" data-role="explicacion-input" placeholder="Qué pasa, por qué rompe o cumple, y qué impacto tiene en la persona usuaria.">' +
      escapeHtml(h.explicacion) +
      "</textarea>" +
      '<span class="save-flag" data-role="explicacion-flag">Guardado</span>'
    );
  }

  function cardHtml(h, index) {
    return (
      '<details class="card" data-heuristica-id="' + h.id + '">' +
      "<summary>" +
      '<span class="card__chevron" aria-hidden="true">' + ICONS.chevron + "</span>" +
      '<span class="card__index">' + String(index + 1).padStart(2, "0") + "</span>" +
      '<span class="card__name">' + escapeHtml(h.nombre) + "</span>" +
      '<span data-role="badge-slot">' + badgeHtml(h.severidad) + "</span>" +
      "</summary>" +
      '<div class="card__body">' +
      '<div class="card__section">' +
      '<p class="card__section-label">Qué dice la heurística</p>' +
      '<div class="card__reference"><p class="card__reference-quote">“' + escapeHtml(h.resumen) + '”</p></div>' +
      "</div>" +
      severidadBlock(h) +
      '<div class="card__section">' +
      '<p class="card__section-label">Captura</p>' +
      captureBlock(h) +
      "</div>" +
      '<div class="card__section">' +
      '<p class="card__section-label">Explicación</p>' +
      explicacionBlock(h) +
      "</div>" +
      "</div>" +
      "</details>"
    );
  }

  function renderAll() {
    var data = Store.getData();
    var mount = document.getElementById("cards");
    mount.innerHTML = data.heuristicas.map(cardHtml).join("");
    Array.prototype.forEach.call(mount.querySelectorAll(".card"), attachCardListeners);
    updateCoverageUI();
    renderSummary();
  }

  function attachCardListeners(cardEl) {
    var id = Number(cardEl.getAttribute("data-heuristica-id"));

    var saveExplicacion = UI.debounce(function (value) {
      Store.updateHeuristica(id, { explicacion: value });
      var flag = cardEl.querySelector('[data-role="explicacion-flag"]');
      if (flag) UI.createSaveFlag(flag.parentElement).flash();
    }, 500);

    var sevControl = cardEl.querySelector('[data-role="severidad-control"]');
    if (sevControl) {
      sevControl.addEventListener("click", function (evt) {
        var btn = evt.target.closest("[data-value]");
        if (!btn) return;
        var value = Number(btn.getAttribute("data-value"));
        Array.prototype.forEach.call(sevControl.children, function (b) {
          b.setAttribute("aria-pressed", b === btn);
        });
        Store.updateHeuristica(id, { severidad: value });
        cardEl.querySelector('[data-role="severidad-caption"]').textContent = value + " · " + SEVERITY_META[value].label;
        cardEl.querySelector('[data-role="badge-slot"]').innerHTML = badgeHtml(value);
        updateCoverageUI();
        renderSummary();
        UI.announce(cardEl.querySelector(".card__name").textContent + ": severidad " + value + ", " + SEVERITY_META[value].label.toLowerCase() + ".");
      });
    }

    var explicacionInput = cardEl.querySelector('[data-role="explicacion-input"]');
    if (explicacionInput) {
      explicacionInput.addEventListener("input", function () { saveExplicacion(explicacionInput.value); });
    }

    var captureFile = cardEl.querySelector('[data-role="capture-file"]');
    if (captureFile) {
      captureFile.addEventListener("change", function () {
        var file = captureFile.files[0];
        if (!file) return;
        UI.resizeImageToDataUrl(file).then(function (dataUrl) {
          Store.updateHeuristica(id, { captura: dataUrl });
          cardEl.querySelector('[data-role="capture-preview"]').innerHTML =
            '<img src="' + dataUrl + '" alt="Captura del punto evaluado" />';
          var urlInput = cardEl.querySelector('[data-role="capture-url"]');
          if (urlInput) urlInput.value = "";
          UI.createSaveFlag(cardEl.querySelector('[data-role="capture-flag"]').parentElement).flash();
        }).catch(function () {
          UI.announce("No se pudo cargar esa imagen. Probá con otro archivo.");
        });
      });
    }

    var captureUrl = cardEl.querySelector('[data-role="capture-url"]');
    if (captureUrl) {
      var saveCaptureUrl = UI.debounce(function (value) {
        Store.updateHeuristica(id, { captura: value });
        cardEl.querySelector('[data-role="capture-preview"]').innerHTML = value
          ? '<img src="' + value + '" alt="Captura del punto evaluado" />'
          : '<div class="capture__empty">' + ICONS.image + '<span>Todavía no se cargó una captura para este punto.</span></div>';
        var flagHost = cardEl.querySelector('[data-role="capture-flag"]');
        if (flagHost) UI.createSaveFlag(flagHost.parentElement).flash();
      }, 500);
      captureUrl.addEventListener("input", function () { saveCaptureUrl(captureUrl.value); });
    }
  }

  function updateCoverageUI() {
    var c = Store.coverageHeuristicas();
    document.getElementById("coverage-value").textContent = c.evaluadas + " / " + c.total + " heurísticas evaluadas";
    document.getElementById("coverage-fill").style.width = (c.evaluadas / c.total * 100) + "%";
  }

  var SUMMARY_ROWS = [
    { key: "sin evaluar", label: "Sin evaluar", color: "var(--neutral)" },
    { key: 0, label: "0 · No es un problema", color: "var(--sev0)" },
    { key: 1, label: "1 · Cosmético", color: "var(--sev1)" },
    { key: 2, label: "2 · Menor", color: "var(--sev2)" },
    { key: 3, label: "3 · Mayor", color: "var(--sev3)" },
    { key: 4, label: "4 · Catástrofe de usabilidad", color: "var(--sev4)" }
  ];

  function renderSummary() {
    var dist = Store.severityDistribution();
    var total = Store.getData().heuristicas.length;
    var mount = document.getElementById("summary-rows");
    mount.innerHTML = SUMMARY_ROWS.map(function (row) {
      var count = dist[row.key] || 0;
      var pct = total ? (count / total * 100) : 0;
      return (
        '<div class="summary__row">' +
        '<span class="summary__row-label">' + row.label + "</span>" +
        '<span class="summary__row-track"><span class="summary__row-fill" style="width:' + pct + "%;background:" + row.color + ';"></span></span>' +
        '<span class="summary__row-count">' + count + "</span>" +
        "</div>"
      );
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    UI.mountHeader("heuristicas");
    UI.mountConflictBanner();
    UI.mountActionBar();
    renderAll();
    UI.onEditModeChange(renderAll);
    Store.on("change", function () { updateCoverageUI(); renderSummary(); });
  });
})();
