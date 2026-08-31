/**
 * src/components/fields.tsx
 * ------------------------------------------------------------------
 * Los campos que comparten las tarjetas de leyes y de heurísticas: la
 * explicación, la captura y el aviso de guardado.
 *
 * Todos siguen la misma regla: no hay botón de "guardar". Se escribe y ya
 * está guardado; la confirmación es un "✓ Guardado" chiquito que aparece y se
 * retira solo (Heurística 1, visibilidad del estado, sin interrumpir con un
 * modal ni un alert()).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { resizeImageToDataUrl } from "../lib/image";
import { CheckIcon, ImageIcon, UploadIcon } from "./Icons";

/** Marca "Guardado" que se desvanece sola. */
export function SaveFlag({ visible }: { visible: boolean }) {
  return (
    <span className={`save-flag${visible ? " is-visible" : ""}`} aria-hidden>
      <CheckIcon size={12} />
      Guardado
    </span>
  );
}

/** Deja el indicador visible un momento y lo apaga solo. */
function useSavedFlash(): [boolean, () => void] {
  const [visible, setVisible] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const flash = useCallback(() => {
    setVisible(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setVisible(false), 1600);
  }, []);
  return [visible, flash];
}

export function ExplicacionField({
  value,
  placeholder,
  onChange,
}: {
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
}) {
  const [saved, flash] = useSavedFlash();
  return (
    <>
      <textarea
        className="textfield"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          flash();
        }}
      />
      <SaveFlag visible={saved} />
    </>
  );
}

export function CapturaPreview({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="capture">
      {src ? (
        <img src={src} alt={alt} />
      ) : (
        <div className="capture__empty">
          <ImageIcon />
          <span>Todavía no se cargó una captura para este punto.</span>
        </div>
      )}
    </div>
  );
}

export function CapturaField({
  value,
  alt,
  onChange,
}: {
  value: string;
  alt: string;
  onChange: (v: string) => void;
}) {
  const [saved, flash] = useSavedFlash();
  const [error, setError] = useState<string | null>(null);
  // Una captura subida como archivo se guarda como dataURL; el campo de URL
  // sólo muestra texto cuando la captura vino de un link.
  const urlValue = value.startsWith("data:") ? "" : value;

  return (
    <>
      <CapturaPreview src={value} alt={alt} />
      <div className="field-row">
        <label className="file-picker">
          <UploadIcon />
          <span>Elegir un archivo</span>
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                onChange(await resizeImageToDataUrl(file));
                setError(null);
                flash();
              } catch {
                setError("No se pudo usar esa imagen. Probá con otro archivo.");
              }
            }}
          />
        </label>
        <SaveFlag visible={saved} />
      </div>
      <div className="url-input-row">
        <input
          type="url"
          className="textfield"
          placeholder="O pegá acá el link de una imagen"
          value={urlValue}
          onChange={(e) => {
            onChange(e.target.value);
            flash();
          }}
        />
      </div>
      {error && (
        <p className="field-error" role="status">
          {error}
        </p>
      )}
    </>
  );
}
