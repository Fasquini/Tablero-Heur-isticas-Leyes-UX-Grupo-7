/**
 * src/components/Header.tsx
 * ------------------------------------------------------------------
 * Header fijo, igual en las tres vistas (Ley de Jakob: la navegación no se
 * mueve de lugar), con el interruptor de modo edición.
 *
 * El interruptor está apagado por defecto y, apagado, la interfaz se ve
 * exactamente como la va a ver quien sólo lee el informe: sin un solo control
 * de edición a la vista. Es carga cognitiva mínima — nadie tiene que
 * entender controles que no va a usar.
 */
import { useEffect } from "react";
import { useAudit } from "../hooks/useAudit";
import { Link, ROUTES, useRouter } from "../hooks/useRouter";
import { BrandMark } from "./Icons";

export function Header() {
  const { editMode, toggleEditMode } = useAudit();
  const { route } = useRouter();

  // Atajo "E", al estilo Linear: acelerador para quien ya conoce la
  // herramienta (Heurística 7), sin quitarle nada a quien usa el mouse.
  // No dispara mientras se escribe en un campo ni con modificadores.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "e" || e.key === "E") {
        e.preventDefault();
        toggleEditMode();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleEditMode]);

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="wordmark">
          <span className="wordmark__mark">
            <BrandMark />
          </span>
          <span className="wordmark__text">
            <span className="wordmark__title">Auditoría UX</span>
            <span className="wordmark__eyebrow">Leyes UX &amp; heurísticas de Nielsen</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Secciones del sitio">
          {ROUTES.map((r) => (
            <Link
              key={r.key}
              to={r.path}
              className={r.key === route ? "is-active" : undefined}
              aria-current={r.key === route ? "page" : undefined}
            >
              {r.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="edit-toggle"
          role="switch"
          aria-checked={editMode}
          onClick={toggleEditMode}
          title="Atajo: E"
        >
          <span className="edit-toggle__text">
            <span className="edit-toggle__label-row">
              <span className="edit-toggle__label">Modo edición</span>
              <kbd>E</kbd>
            </span>
            <span className="edit-toggle__state">{editMode ? "Activado" : "Desactivado"}</span>
          </span>
          <span className="edit-toggle__switch" aria-hidden>
            <span className="edit-toggle__thumb" />
          </span>
        </button>
      </div>
    </header>
  );
}
