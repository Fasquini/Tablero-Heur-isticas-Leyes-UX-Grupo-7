/**
 * src/lib/audit.ts
 * ------------------------------------------------------------------
 * Lógica pura del dominio: mezclar el contenido publicado con lo editado en
 * este navegador, detectar conflictos de versión y calcular las coberturas.
 *
 * A propósito no importa nada de React ni toca el DOM: así se puede probar
 * de forma directa, que es donde más falta hace (todos los errores serios de
 * este proyecto estuvieron acá, no en la interfaz).
 */
import type {
  AuditData,
  Conflict,
  Draft,
  Heuristica,
  LeyUX,
  Severidad,
} from "../types";

export const DRAFT_KEY = "auditoria-ux:draft:v1";

export function emptyDraft(baseVersion: number): Draft {
  return { baseVersion, leyesUX: {}, heuristicas: {} };
}

/** Contenido efectivo = lo publicado + lo editado acá encima. */
export function mergeDraft(base: AuditData, draft: Draft): AuditData {
  return {
    ...base,
    leyesUX: base.leyesUX.map((ley) => {
      const patch = draft.leyesUX[ley.id];
      return patch ? { ...ley, ...patch } : ley;
    }),
    heuristicas: base.heuristicas.map((h) => {
      const patch = draft.heuristicas[String(h.id)];
      return patch ? { ...h, ...patch } : h;
    }),
  };
}

export interface ReconcileResult {
  draft: Draft;
  conflict: Conflict | null;
  /** true si hubo que corregir el borrador y conviene volver a guardarlo. */
  healed: boolean;
}

/**
 * Decide qué hacer con el borrador guardado frente al contenido publicado.
 *
 * Sólo es un conflicto que la versión publicada sea MÁS NUEVA que la que este
 * borrador tenía como base: ahí sí hay algo que la persona tiene que decidir.
 *
 * El caso inverso —un borrador que dice basarse en una versión que nunca se
 * publicó— es un estado imposible en el flujo real, y preguntar por él sería
 * pedir una decisión sin respuesta útil. Se corrige solo y en silencio,
 * conservando lo editado.
 */
export function reconcile(base: AuditData, stored: Draft | null): ReconcileResult {
  if (!stored) {
    return { draft: emptyDraft(base.version), conflict: null, healed: false };
  }
  if (base.version > stored.baseVersion) {
    return {
      draft: stored,
      conflict: { seedVersion: base.version, draftBaseVersion: stored.baseVersion },
      healed: false,
    };
  }
  if (stored.baseVersion > base.version) {
    return {
      draft: { ...stored, baseVersion: base.version },
      conflict: null,
      healed: true,
    };
  }
  return { draft: stored, conflict: null, healed: false };
}

export function coverageLeyes(data: AuditData) {
  const total = data.leyesUX.length;
  const documentadas = data.leyesUX.filter((l) => l.estado !== "sin evaluar").length;
  return { documentadas, total };
}

export function coverageHeuristicas(data: AuditData) {
  const total = data.heuristicas.length;
  const evaluadas = data.heuristicas.filter((h) => h.severidad !== null).length;
  return { evaluadas, total };
}

export type SeverityKey = Severidad | "sin evaluar";

export function severityDistribution(data: AuditData): Record<string, number> {
  const counts: Record<string, number> = {
    "sin evaluar": 0,
    "0": 0,
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
  };
  for (const h of data.heuristicas) {
    const key = h.severidad === null ? "sin evaluar" : String(h.severidad);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

const ESTADO_RANK: Record<LeyUX["estado"], number> = {
  rompe: 0,
  cumple: 1,
  "sin evaluar": 2,
};

/**
 * Agrupa por categoría (Ley de Miller: bloques chicos, no una lista de 14) y
 * dentro de cada bloque pone primero lo que rompe (Principio de Pareto: lo
 * que más pesa del análisis, arriba).
 */
export function groupLeyesByCategoria(leyes: LeyUX[]): Map<string, LeyUX[]> {
  const groups = new Map<string, LeyUX[]>();
  for (const ley of leyes) {
    const list = groups.get(ley.categoria);
    if (list) list.push(ley);
    else groups.set(ley.categoria, [ley]);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => ESTADO_RANK[a.estado] - ESTADO_RANK[b.estado]);
  }
  return groups;
}

/** Payload de "Hacer definitivo": el contenido efectivo, una versión más arriba. */
export function nextVersionPayload(effective: AuditData): AuditData {
  return {
    ...effective,
    version: effective.version + 1,
    updatedAt: new Date().toISOString(),
  };
}

export function serializeDataJson(data: AuditData): string {
  return JSON.stringify(data, null, 2) + "\n";
}

/** Valida que un archivo importado tenga de verdad la forma esperada. */
export function parseDataJson(text: string): AuditData {
  const parsed: unknown = JSON.parse(text);
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !Array.isArray((parsed as AuditData).leyesUX) ||
    !Array.isArray((parsed as AuditData).heuristicas) ||
    typeof (parsed as AuditData).version !== "number"
  ) {
    throw new Error("formato-no-reconocido");
  }
  return parsed as AuditData;
}

export function isHeuristica(x: LeyUX | Heuristica): x is Heuristica {
  return typeof (x as Heuristica).id === "number";
}
