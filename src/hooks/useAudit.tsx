/**
 * src/hooks/useAudit.tsx
 * ------------------------------------------------------------------
 * Estado compartido de toda la app: el contenido publicado, lo editado en
 * este navegador y el modo edición.
 *
 * Guardado en vivo: cada cambio entra al estado y se persiste solo. Las
 * pulsaciones de teclado se agrupan con un debounce corto para no escribir en
 * localStorage en cada tecla, pero el estado en pantalla se actualiza al
 * instante — no hay botón de "guardar" en ningún lado.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AuditData, Conflict, Draft, Heuristica, LeyUX } from "../types";
import { SEED_DATA } from "../data/seed";
import {
  emptyDraft,
  mergeDraft,
  nextVersionPayload,
  reconcile,
} from "../lib/audit";
import { fetchPublished, readDraft, writeDraft } from "../lib/storage";

const SAVE_DEBOUNCE_MS = 400;

interface AuditContextValue {
  /** Contenido efectivo: lo publicado con lo editado encima. */
  data: AuditData;
  loading: boolean;
  /** true cuando no se pudo bajar el contenido y se está mostrando el respaldo. */
  usingFallback: boolean;
  conflict: Conflict | null;
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  toggleEditMode: () => void;
  updateLey: (id: string, patch: Partial<LeyUX>) => void;
  updateHeuristica: (id: number, patch: Partial<Heuristica>) => void;
  resolveConflict: (action: "keep" | "discard") => void;
  resetToPublished: () => void;
  replacePublished: (next: AuditData) => void;
  buildPublishPayload: () => AuditData;
}

const AuditContext = createContext<AuditContextValue | null>(null);

export function AuditProvider({
  children,
  /** Sólo para pruebas: permite montar el árbol ya en modo edición. */
  initialEditMode = false,
}: {
  children: ReactNode;
  initialEditMode?: boolean;
}) {
  const [published, setPublished] = useState<AuditData>(SEED_DATA);
  const [draft, setDraft] = useState<Draft>(() => emptyDraft(SEED_DATA.version));
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [editMode, setEditMode] = useState(initialEditMode);

  const saveTimer = useRef<number | null>(null);

  // Carga inicial: se baja el contenido publicado y recién ahí se decide qué
  // hacer con el borrador guardado, porque el conflicto depende de ambos.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const remote = await fetchPublished();
      if (cancelled) return;

      const base = remote ?? SEED_DATA;
      const stored = readDraft();
      const { draft: reconciled, conflict: found, healed } = reconcile(base, stored);

      setPublished(base);
      setUsingFallback(remote === null);
      setDraft(reconciled);
      setConflict(found);
      if (healed) writeDraft(reconciled);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persistencia con debounce. El estado ya cambió en pantalla; esto sólo
  // decide cada cuánto se escribe en disco.
  const persist = useCallback((next: Draft) => {
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      writeDraft(next);
      saveTimer.current = null;
    }, SAVE_DEBOUNCE_MS);
  }, []);

  // Espejo del borrador para poder leerlo desde un listener sin recrearlo en
  // cada cambio.
  const draftRef = useRef(draft);
  draftRef.current = draft;

  // Si la persona cierra la pestaña con un guardado pendiente, se escribe ya:
  // el debounce no puede ser el motivo de que se pierdan las últimas palabras.
  useEffect(() => {
    const flush = () => {
      if (saveTimer.current !== null) {
        window.clearTimeout(saveTimer.current);
        saveTimer.current = null;
        writeDraft(draftRef.current);
      }
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  const updateLey = useCallback(
    (id: string, patch: Partial<LeyUX>) => {
      setDraft((prev) => {
        const next: Draft = {
          ...prev,
          leyesUX: { ...prev.leyesUX, [id]: { ...prev.leyesUX[id], ...patch } },
        };
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const updateHeuristica = useCallback(
    (id: number, patch: Partial<Heuristica>) => {
      setDraft((prev) => {
        const key = String(id);
        const next: Draft = {
          ...prev,
          heuristicas: { ...prev.heuristicas, [key]: { ...prev.heuristicas[key], ...patch } },
        };
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const resolveConflict = useCallback(
    (action: "keep" | "discard") => {
      setDraft((prev) => {
        const next =
          action === "discard"
            ? emptyDraft(published.version)
            : { ...prev, baseVersion: published.version };
        writeDraft(next);
        return next;
      });
      setConflict(null);
    },
    [published.version],
  );

  const resetToPublished = useCallback(() => {
    const next = emptyDraft(published.version);
    setDraft(next);
    writeDraft(next);
    setConflict(null);
  }, [published.version]);

  const data = useMemo(() => mergeDraft(published, draft), [published, draft]);

  /**
   * Ojo: "Hacer definitivo" NO adelanta acá la versión base del navegador. El
   * archivo que sirve el sitio no cambió todavía —eso pasa cuando alguien lo
   * reemplaza y vuelve a publicar—, así que darlo por hecho generaría un aviso
   * de conflicto contra el propio navegador, en bucle.
   */
  const buildPublishPayload = useCallback(() => nextVersionPayload(data), [data]);

  /** Se usa al importar un archivo: pasa a ser el contenido publicado. */
  const replacePublished = useCallback((next: AuditData) => {
    setPublished(next);
    const fresh = emptyDraft(next.version);
    setDraft(fresh);
    writeDraft(fresh);
    setConflict(null);
    setUsingFallback(false);
  }, []);

  const value = useMemo<AuditContextValue>(
    () => ({
      data,
      loading,
      usingFallback,
      conflict,
      editMode,
      setEditMode,
      toggleEditMode: () => setEditMode((v) => !v),
      updateLey,
      updateHeuristica,
      resolveConflict,
      resetToPublished,
      replacePublished,
      buildPublishPayload,
    }),
    [
      data,
      loading,
      usingFallback,
      conflict,
      editMode,
      updateLey,
      updateHeuristica,
      resolveConflict,
      resetToPublished,
      replacePublished,
      buildPublishPayload,
    ],
  );

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAudit(): AuditContextValue {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error("useAudit tiene que usarse dentro de <AuditProvider>");
  return ctx;
}
