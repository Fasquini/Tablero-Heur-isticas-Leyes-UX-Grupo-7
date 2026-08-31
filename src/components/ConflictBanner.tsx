/**
 * src/components/ConflictBanner.tsx
 * ------------------------------------------------------------------
 * Aviso de que el análisis publicado cambió desde otra computadora.
 *
 * Sólo aparece en el caso legítimo: la versión publicada es MÁS NUEVA que la
 * que este navegador tenía como base. Nunca se pisa el trabajo de nadie en
 * silencio (Heurística 5, prevención de errores), y las dos salidas dicen qué
 * va a pasar con cada una, en lugar de "Aceptar / Cancelar" (Heurística 9).
 */
import { useAudit } from "../hooks/useAudit";

export function ConflictBanner() {
  const { conflict, resolveConflict } = useAudit();
  if (!conflict) return null;

  return (
    <div className="conflict-banner" role="status">
      <p className="conflict-banner__title">Este análisis cambió desde otra computadora</p>
      <p>Lo que ves ahora en pantalla puede no ser la última versión publicada. Elegí cómo seguir:</p>
      <div className="conflict-banner__actions">
        <button type="button" className="btn btn--ghost" onClick={() => resolveConflict("keep")}>
          Mantener lo que edité en este navegador
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => resolveConflict("discard")}>
          Usar la versión más reciente
        </button>
      </div>
    </div>
  );
}
