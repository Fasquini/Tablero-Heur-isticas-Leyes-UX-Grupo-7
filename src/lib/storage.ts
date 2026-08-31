/**
 * src/lib/storage.ts
 * ------------------------------------------------------------------
 * Acceso a localStorage y a los archivos, envuelto para que ninguna falla del
 * navegador (modo privado, cuota llena, permisos) tire abajo la app.
 */
import type { AuditData, Draft } from "../types";
import { DRAFT_KEY, serializeDataJson } from "./audit";

export function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Draft;
    if (typeof parsed?.baseVersion !== "number") return null;
    if (!parsed.leyesUX || !parsed.heuristicas) return null;
    return parsed;
  } catch {
    // Un borrador ilegible es como no tener borrador: se empieza limpio en
    // vez de romper la pantalla.
    return null;
  }
}

export function writeDraft(draft: Draft): boolean {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* si no se puede limpiar, no hay nada mejor que seguir */
  }
}

/**
 * Baja el contenido publicado. Devuelve null si no se pudo — quien llama
 * decide qué mostrar en ese caso, en vez de que reviente la pantalla.
 */
export async function fetchPublished(): Promise<AuditData | null> {
  try {
    const res = await fetch("/data.json", { cache: "no-cache" });
    if (!res.ok) return null;
    return (await res.json()) as AuditData;
  } catch {
    return null;
  }
}

export const supportsFsAccess = (): boolean =>
  typeof window !== "undefined" && "showSaveFilePicker" in window;

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: { description: string; accept: Record<string, string[]> }[];
}
interface FileSystemWritable {
  write(data: string): Promise<void>;
  close(): Promise<void>;
}
interface FileSystemHandle {
  createWritable(): Promise<FileSystemWritable>;
}
type SaveFilePicker = (opts: SaveFilePickerOptions) => Promise<FileSystemHandle>;

/**
 * Escribe el archivo del proyecto directo desde el navegador, sin copiar ni
 * pegar. Lanza "cancelado" si la persona cierra el selector, para poder
 * distinguirlo de un error real.
 */
export async function saveToProjectFile(data: AuditData): Promise<void> {
  const picker = (window as unknown as { showSaveFilePicker?: SaveFilePicker })
    .showSaveFilePicker;
  if (!picker) throw new Error("sin-soporte");

  let handle: FileSystemHandle;
  try {
    handle = await picker({
      suggestedName: "data.json",
      types: [{ description: "Contenido del análisis", accept: { "application/json": [".json"] } }],
    });
  } catch (err) {
    if ((err as DOMException)?.name === "AbortError") throw new Error("cancelado");
    throw err;
  }

  const writable = await handle.createWritable();
  await writable.write(serializeDataJson(data));
  await writable.close();
}

export function downloadDataFile(data: AuditData): void {
  const blob = new Blob([serializeDataJson(data)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "data.json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
