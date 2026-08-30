/**
 * assets/leyes.js — Tablero 1: Leyes UX
 * ------------------------------------------------------------------
 * Agrupa las 14 leyes por categoría (Ley de Miller: bloques chicos en
 * vez de una lista plana) y, dentro de cada categoría, muestra primero
 * los hallazgos "rompe" (Principio de Pareto: lo que más pesa, primero).
 *
 * El árbol de tarjetas se reconstruye completo solo al cargar la
 * página o al prender/apagar el modo edición. Mientras alguien tipea
 * en una tarjeta, esa tarjeta nunca se vuelve a dibujar entera — así
 * no se pierde el foco ni el cursor de escritura.
 */
(function () {
  "use strict";

  var CATEGORY_ORDER = [
    "Consistencia y Robustez",
    "Priorización",
    "Percepción y Jerarquía Visual",
    "Decisión y Carga Cognitiva",
    "Memoria y Motivación"
  ];

  var ESTADO_META = {
    "cumple": { label: "Cumple", icon: ICONS.check, badgeClass: "badge--cumple", segClass: "is-ok" },
    "rompe": { label: "Rompe", icon: ICONS.x, badgeClass: "badge--rompe", segClass: "is-bad" },
    "sin evaluar": { label: "Sin evaluar", icon: ICONS.dash, badgeClass: "badge--sin-evaluar", segClass: "" }
  };
  var ESTADO_ORDER_RANK = { "rompe": 0, "cumple": 1, "sin evaluar": 2 };

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function badgeHtml(estado) {
    var meta = ESTADO_META[estado] || ESTADO_META["sin evaluar"];
    return '<span class="badge ' + meta.badgeClass + '">' + meta.icon + "<span>" + meta.label + "</span></span>";
  }

  function captureBlock(ley) {
    var editMode = UI.isEditMode();
    var preview = ley.captura
      ? '<img src="' + escapeHtml(ley.captura) + '" alt="Captura del punto evaluado para ' + escapeHtml(ley.nombre) + '" />'
      : '<div class="capture__empty">' + ICONS.image + '<span>Todavía no se cargó una captura para este punto.</span></div>';

    var html = '<div class="capture" data-role="capture-preview">' + preview + "</div>";

    if (editMode) {
      html +=
        '<div class="field-row">' +
        '<label class="file-picker">' + ICONS.upload + '<span>Elegir un archivo</span><input type="file" accept="image/*" data-role="capture-file" /></label>' +
        '<span class="save-flag" data-role="capture-flag">Guardado</span>' +
        "</div>" +
        '<div class="url-input-row">' +
        '<input type="url" class="textfield" data-role="capture-url" placeholder="O pegá acá el link de una imagen" value="' + escapeHtml(ley.captura && ley.captura.indexOf("data:") === 0 ? "" : ley.captura) + '" />' +
        "</div>";
    }
    return html;
  }

  function explicacionBlock(ley) {
    var editMode = UI.isEditMode();
    if (!editMode) {
      return ley.explicacion
        ? "<p>" + escapeHtml(ley.explicacion) + "</p>"
        : '<p class="card__empty">Sin análisis cargado todavía.</p>';
    }
    return (
      '<textarea class="textfield" data-role="explicacion-input" placeholder="1-2 frases: qué pasa y por qué.">' +
      escapeHtml(ley.explicacion) +
      "</textarea>" +
      '<span class="save-flag" data-role="explicacion-flag">Guardado</span>'
    );
  }

  function estadoBlock(ley) {
    if (!UI.isEditMode()) return "";
    var buttons = ["cumple", "rompe", "sin evaluar"].map(function (value) {
      var meta = ESTADO_META[value];
      var pressed = ley.estado === value;
      return (
        '<button type="button" class="segmented__option ' + (pressed ? meta.segClass : "") + '" ' +
        'data-value="' + value + '" aria-pressed="' + pressed + '">' +
        meta.icon + "<span>" + meta.label + "</span></button>"
      );
    }).join("");
    return (
      '<div class="card__section">' +
      '<p class="card__section-label">Estado</p>' +
      '<div class="segmented" role="group" aria-label="Estado de ' + escapeHtml(ley.nombre) + '" data-role="estado-control">' + buttons + "</div>" +
      "</div>"
    );
  }

  function cardHtml(ley) {
    return (
      '<details class="card" data-ley-id="' + ley.id + '">' +
      "<summary>" +
      '<span class="card__chevron" aria-hidden="true">' + ICONS.chevron + "</span>" +
      '<span class="card__name">' + escapeHtml(ley.nombre) + "</span>" +
      '<span data-role="badge-slot">' + badgeHtml(ley.estado) + "</span>" +
      "</summary>" +
      '<div class="card__body">' +
      '<div class="card__section">' +
      '<p class="card__section-label">Qué dice la ley</p>' +
      '<div class="card__reference">' +
      '<p class="card__reference-quote">“' + escapeHtml(ley.queDice) + '”</p>' +
      '<p class="card__reference-question"><strong>Pregunta guía:</strong> ' + escapeHtml(ley.preguntaGuia) + "</p>" +
      "</div>" +
      "</div>" +
      estadoBlock(ley) +
      '<div class="card__section">' +
      '<p class="card__section-label">Captura</p>' +
      captureBlock(ley) +
      "</div>" +
      '<div class="card__section">' +
      '<p class="card__section-label">Explicación</p>' +
      explicacionBlock(ley) +
      "</div>" +
      "</div>" +
      "</details>"
    );
  }

  function groupByCategory(leyes) {
    var groups = {};
    leyes.forEach(function (ley) {
      (groups[ley.categoria] = groups[ley.categoria] || []).push(ley);
    });
    Object.keys(groups).forEach(function (cat) {
      groups[cat].sort(function (a, b) {
        return ESTADO_ORDER_RANK[a.estado] - ESTADO_ORDER_RANK[b.estado];
      });
    });
    return groups;
  }

  function renderAll() {
    var data = Store.getData();
    var groups = groupByCategory(data.leyesUX);
    var mount = document.getElementById("cards");

    mount.innerHTML = CATEGORY_ORDER.filter(function (cat) { return groups[cat]; }).map(function (cat) {
      var cards = groups[cat].map(cardHtml).join("");
      return (
        '<section class="category">' +
        '<h2 class="category__title">' + escapeHtml(cat) + "</h2>" +
        cards +
        "</section>"
      );
    }).join("");

    Array.prototype.forEach.call(mount.querySelectorAll(".card"), attachCardListeners);
    updateCoverageUI();
  }

  function attachCardListeners(cardEl) {
    var id = cardEl.getAttribute("data-ley-id");
    var saveExplicacion = UI.debounce(function (value) {
      Store.updateLey(id, { explicacion: value });
      var flag = cardEl.querySelector('[data-role="explicacion-flag"]');
      if (flag) UI.createSaveFlag(flag.parentElement).flash();
    }, 500);

    var estadoControl = cardEl.querySelector('[data-role="estado-control"]');
    if (estadoControl) {
      estadoControl.addEventListener("click", function (evt) {
        var btn = evt.target.closest("[data-value]");
        if (!btn) return;
        var value = btn.getAttribute("data-value");
        Array.prototype.forEach.call(estadoControl.children, function (b) {
          var pressed = b === btn;
          b.setAttribute("aria-pressed", pressed);
          b.className = "segmented__option " + (pressed ? ESTADO_META[value].segClass : "");
        });
        Store.updateLey(id, { estado: value });
        cardEl.querySelector('[data-role="badge-slot"]').innerHTML = badgeHtml(value);
        updateCoverageUI();
        UI.announce(cardEl.querySelector(".card__name").textContent + ": marcada como " + ESTADO_META[value].label.toLowerCase() + ".");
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
          Store.updateLey(id, { captura: dataUrl });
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
        Store.updateLey(id, { captura: value });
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
    var c = Store.coverageLeyes();
    document.getElementById("coverage-value").textContent = c.documentadas + " / " + c.total + " leyes documentadas";
    document.getElementById("coverage-fill").style.width = (c.documentadas / c.total * 100) + "%";
  }

  document.addEventListener("DOMContentLoaded", function () {
    UI.mountHeader("leyes");
    UI.mountConflictBanner();
    UI.mountActionBar();
    renderAll();
    UI.onEditModeChange(renderAll);
    Store.on("change", updateCoverageUI);
  });
})();
