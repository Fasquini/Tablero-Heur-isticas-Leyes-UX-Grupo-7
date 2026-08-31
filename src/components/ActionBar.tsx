/**
 * src/components/ActionBar.tsx
 * ------------------------------------------------------------------
 * Barra inferior que sólo existe con el modo edición activo, con las dos
 * acciones que no son "editar una tarjeta": hacer definitivo el análisis y
 * volver al contenido publicado.
 *
 * "Hacer definitivo" es el único botón con el color de acento en toda la
 * pantalla (Efecto Von Restorff): es la acción más importante de la sesión de
 * edición y no tiene que competir con el contenido evaluado.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useAudit } from "../hooks/useAudit";
import { parseDataJson } from "../lib/audit";
import { downloadDataFile, saveToProjectFile, supportsFsAccess } from "../lib/storage";

type Panel = "none" | "publish" | "reset";

export function ActionBar() {
  const { editMode, buildPublishPayload, resetToPublished, replacePublished } = useAudit();
  const [panel, setPanel] = useState<Panel>("none");
  const [result, setResult] = useState<{ text: string; error: boolean } | null>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const canWriteFile = supportsFsAccess();

  // Escape cierra el panel: toda ventana abierta necesita una salida obvia
  // (Heurística 3, control y libertad).
  useEffect(() => {
    if (panel === "none") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel("none");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel]);

  useEffect(() => {
    if (!editMode) {
      setPanel("none");
      setResult(null);
    }
  }, [editMode]);

  const handleSaveToFile = useCallback(async () => {
    try {
      await saveToProjectFile(buildPublishPayload());
      setResult({ text: "Listo. El archivo del proyecto ya tiene este análisis.", error: false });
    } catch (err) {
      if ((err as Error).message === "cancelado") return; // cerró el selector, no es un error
      setResult({
        text: 'No se pudo escribir el archivo directamente. Probá con "Descargar archivo actualizado".',
        error: true,
      });
    }
  }, [buildPublishPayload]);

  const handleDownload = useCallback(() => {
    downloadDataFile(buildPublishPayload());
    setResult({
      text: "Se descargó data.json. Reemplazá el archivo en la carpeta public/ de tu proyecto y volvé a publicar para que se vea en el link.",
      error: false,
    });
  }, [buildPublishPayload]);

  const handleImport = useCallback(
    async (file: File) => {
      try {
        replacePublished(parseDataJson(await file.text()));
        setResult({ text: "Se cargó el archivo. Esta pantalla ya muestra ese contenido.", error: false });
      } catch {
        setResult({ text: "Ese archivo no tiene el formato esperado de data.json.", error: true });
      }
    },
    [replacePublished],
  );

  if (!editMode) return null;

  return (
    <div className="action-bar">
      <div className="action-bar__inner">
        <p className="action-bar__status">Lo que cargás se guarda solo en este navegador.</p>
        <div className="action-bar__buttons">
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => {
              setResult(null);
              setPanel(panel === "reset" ? "none" : "reset");
            }}
          >
            Restablecer al ejemplo
          </button>
          <button
            type="button"
            className="btn btn--accent"
            onClick={() => {
              setResult(null);
              setPanel(panel === "publish" ? "none" : "publish");
            }}
          >
            Hacer definitivo
          </button>
        </div>
      </div>

      {panel === "publish" && (
        <div className="publish-panel">
          <h3 className="publish-panel__title">¿Cómo querés guardar esto?</h3>
          <p className="publish-panel__body">
            Esto junta todo lo cargado hasta ahora en un único archivo, listo para que lo vea
            cualquiera que abra el link publicado.
          </p>
          <div className="publish-panel__options">
            {canWriteFile && (
              <button type="button" className="btn btn--accent" onClick={handleSaveToFile}>
                Guardar en el archivo del proyecto
                <span className="btn__hint">
                  Elegís public/data.json en tu carpeta local y lo actualizamos ahí, sin copiar nada.
                </span>
              </button>
            )}
            <button
              type="button"
              className={canWriteFile ? "btn btn--ghost" : "btn btn--accent"}
              onClick={handleDownload}
            >
              Descargar archivo actualizado
              <span className="btn__hint">
                Se descarga data.json listo para reemplazar en public/ antes de publicar.
              </span>
            </button>
          </div>

          {result && (
            <p className={`publish-panel__result${result.error ? " is-error" : ""}`} role="status">
              {result.text}
            </p>
          )}

          <details className="publish-panel__import">
            <summary>¿Ya tenés un archivo cargado por otra persona del equipo?</summary>
            <label className="file-picker">
              Importar ese archivo a este navegador
              <input
                ref={importInput}
                type="file"
                accept=".json,application/json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImport(file);
                  e.target.value = "";
                }}
              />
            </label>
          </details>
        </div>
      )}

      {panel === "reset" && (
        <div className="publish-panel">
          <h3 className="publish-panel__title">¿Restablecer al ejemplo?</h3>
          <p className="publish-panel__body">
            Esto borra todo lo cargado en este navegador y vuelve a mostrar el contenido publicado.
            No se puede deshacer.
          </p>
          <div className="publish-panel__options">
            <button type="button" className="btn btn--ghost" onClick={() => setPanel("none")}>
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                resetToPublished();
                setPanel("none");
              }}
            >
              Sí, restablecer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
