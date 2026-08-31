/**
 * src/components/HeuristicaCard.tsx
 * ------------------------------------------------------------------
 * Una heurística de Nielsen, con su severidad 0-4.
 *
 * La severidad nunca se comunica sólo con color: la escala visual va siempre
 * acompañada del número y de la etiqueta en palabras ("2 · Menor"), tanto en
 * lectura como en edición.
 */
import type { CSSProperties } from "react";
import type { Heuristica, Severidad } from "../types";
import { useAudit } from "../hooks/useAudit";
import { CapturaField, CapturaPreview, ExplicacionField } from "./fields";
import { ChevronIcon, DashIcon } from "./Icons";

export const SEVERIDADES: { value: Severidad; label: string; color: string; badge: string }[] = [
  { value: 0, label: "No es un problema", color: "var(--sev0)", badge: "badge--sev0" },
  { value: 1, label: "Cosmético", color: "var(--sev1)", badge: "badge--sev1" },
  { value: 2, label: "Menor", color: "var(--sev2)", badge: "badge--sev2" },
  { value: 3, label: "Mayor", color: "var(--sev3)", badge: "badge--sev3" },
  { value: 4, label: "Catástrofe de usabilidad", color: "var(--sev4)", badge: "badge--sev4" },
];

export function SeveridadBadge({ severidad }: { severidad: Severidad | null }) {
  if (severidad === null) {
    return (
      <span className="badge badge--sin-evaluar">
        <DashIcon />
        <span>Sin evaluar</span>
      </span>
    );
  }
  const meta = SEVERIDADES[severidad];
  return (
    <span className={`badge ${meta.badge}`}>
      {severidad} · {meta.label}
    </span>
  );
}

function SeveridadScale({ severidad }: { severidad: Severidad | null }) {
  return (
    <div className="severity-scale">
      <div className="severity-scale__track">
        {SEVERIDADES.map((s) => {
          const filled = severidad !== null && s.value <= severidad;
          return (
            <span
              key={s.value}
              className={`severity-scale__seg${filled ? " is-filled" : ""}`}
              style={filled ? ({ "--seg-color": s.color } as CSSProperties) : undefined}
            />
          );
        })}
      </div>
      <p className="severity-scale__label">
        {severidad === null ? (
          "Sin evaluar"
        ) : (
          <>
            <span className="num">{severidad}</span>
            {SEVERIDADES[severidad].label}
          </>
        )}
      </p>
    </div>
  );
}

export function HeuristicaCard({ heuristica: h, index }: { heuristica: Heuristica; index: number }) {
  const { editMode, updateHeuristica } = useAudit();

  return (
    <details className="card">
      <summary>
        <span className="card__chevron">
          <ChevronIcon />
        </span>
        <span className="card__index">{String(index + 1).padStart(2, "0")}</span>
        <span className="card__name">{h.nombre}</span>
        <SeveridadBadge severidad={h.severidad} />
      </summary>

      <div className="card__body">
        <div className="card__section">
          <p className="card__section-label">Qué dice la heurística</p>
          <div className="card__reference">
            <p className="card__reference-quote">“{h.resumen}”</p>
          </div>
        </div>

        <div className="card__section">
          <p className="card__section-label">Severidad</p>
          {editMode ? (
            <>
              <div className="segmented" role="group" aria-label={`Severidad de ${h.nombre}`}>
                {SEVERIDADES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    className="segmented__option"
                    aria-pressed={h.severidad === s.value}
                    aria-label={`${s.value} · ${s.label}`}
                    onClick={() => updateHeuristica(h.id, { severidad: s.value })}
                  >
                    {s.value}
                  </button>
                ))}
              </div>
              <p className="severity-scale__label">
                {h.severidad === null
                  ? "Todavía sin evaluar"
                  : `${h.severidad} · ${SEVERIDADES[h.severidad].label}`}
              </p>
            </>
          ) : (
            <SeveridadScale severidad={h.severidad} />
          )}
        </div>

        <div className="card__section">
          <p className="card__section-label">Captura</p>
          {editMode ? (
            <CapturaField
              value={h.captura}
              alt={`Captura del punto evaluado para ${h.nombre}`}
              onChange={(v) => updateHeuristica(h.id, { captura: v })}
            />
          ) : (
            <CapturaPreview src={h.captura} alt={`Captura del punto evaluado para ${h.nombre}`} />
          )}
        </div>

        <div className="card__section">
          <p className="card__section-label">Explicación</p>
          {editMode ? (
            <ExplicacionField
              value={h.explicacion}
              placeholder="Qué pasa, por qué rompe o cumple, y qué impacto tiene en la persona usuaria."
              onChange={(v) => updateHeuristica(h.id, { explicacion: v })}
            />
          ) : h.explicacion ? (
            <p>{h.explicacion}</p>
          ) : (
            <p className="card__empty">Sin análisis cargado todavía.</p>
          )}
        </div>
      </div>
    </details>
  );
}
