/**
 * assets/icons.js
 * ------------------------------------------------------------------
 * Set de íconos en línea (stroke 1.75, 16–18px, estilo Geist/Linear:
 * trazo fino, esquinas suaves). Nada de emoji ni de símbolos Unicode
 * como "✓"/"✕" — con un ícono real, el estado se reconoce de un
 * vistazo y sigue llevando texto al lado (nunca solo el ícono).
 */
(function (global) {
  "use strict";

  var ICONS = {
    check:
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3.2 3.2L13 5"/></svg>',
    x:
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    dash:
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h8"/></svg>',
    chevron:
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',
    upload:
      '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10.5V2.5M5 5.3L8 2.3l3 3M2.5 11v1.8c0 .94.76 1.7 1.7 1.7h7.6c.94 0 1.7-.76 1.7-1.7V11"/></svg>',
    image:
      '<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="12" height="11" rx="1.6"/><circle cx="5.6" cy="6" r="1"/><path d="M14 10.5l-3.3-3.2a1 1 0 0 0-1.4.02L5 11"/></svg>',
    link:
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.7 9.3a2.6 2.6 0 0 0 3.7 0l1.6-1.6a2.6 2.6 0 0 0-3.7-3.7L7.6 4.6"/><path d="M9.3 6.7a2.6 2.6 0 0 0-3.7 0L4 8.3a2.6 2.6 0 0 0 3.7 3.7l.7-.6"/></svg>',
    mark:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="currentColor"/><path d="M7 12.2l3.3 3.3L17 8.6" stroke="var(--bg)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  global.ICONS = ICONS;
})(window);
