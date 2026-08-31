/**
 * Tipos del dominio. Son la fuente de verdad de la forma del contenido:
 * si algún día cambia un campo, TypeScript marca todos los lugares que hay
 * que tocar en vez de fallar en silencio en el navegador.
 */

export const CATEGORIAS = [
  "Consistencia y Robustez",
  "Priorización",
  "Percepción y Jerarquía Visual",
  "Decisión y Carga Cognitiva",
  "Memoria y Motivación",
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

export type EstadoLey = "cumple" | "rompe" | "sin evaluar";

/** Escala de Nielsen: 0 no es un problema … 4 catástrofe de usabilidad. */
export type Severidad = 0 | 1 | 2 | 3 | 4;

export interface LeyUX {
  id: string;
  nombre: string;
  categoria: Categoria;
  queDice: string;
  preguntaGuia: string;
  estado: EstadoLey;
  captura: string;
  explicacion: string;
}

export interface Heuristica {
  id: number;
  nombre: string;
  resumen: string;
  /** null = todavía sin evaluar. */
  severidad: Severidad | null;
  captura: string;
  explicacion: string;
}

export interface AuditData {
  version: number;
  updatedAt: string;
  leyesUX: LeyUX[];
  heuristicas: Heuristica[];
}

/**
 * Lo que se guarda en el navegador: sólo los campos editados, encima del
 * contenido publicado. Guardar el delta y no una copia entera evita que un
 * borrador viejo pise campos de referencia (nombre, categoría, pregunta guía)
 * cuando alguien publica una versión nueva.
 */
export interface Draft {
  baseVersion: number;
  leyesUX: Record<string, Partial<LeyUX>>;
  heuristicas: Record<string, Partial<Heuristica>>;
}

export interface Conflict {
  seedVersion: number;
  draftBaseVersion: number;
}
