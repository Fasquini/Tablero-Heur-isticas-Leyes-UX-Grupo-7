/**
 * src/components/LeyCard.tsx
 * ------------------------------------------------------------------
 * Una ley UX: acordeón con la referencia fija arriba (qué dice y pregunta
 * guía) y, debajo, el hallazgo del equipo.
 *
 * El badge de estado lleva siempre ícono + palabra, nunca sólo color: es
 * accesibilidad básica y además Ley de Postel aplicada a la salida (ser
 * preciso en lo que se comunica, sin depender de un único canal).
 */
import type { EstadoLey, LeyUX } from "../types";
import { useAudit } from "../hooks/useAudit";
import { CapturaField, CapturaPreview, ExplicacionField } from "./fields";
import { CheckIcon, ChevronIcon, DashIcon, XIcon } from "./Icons";

const ESTADOS: { value: EstadoLey; label: string; badge: string; seg: string }[] = [
  { value: "cumple", label: "Cumple", badge: "badge--cumple", seg: "is-ok" },
  { value: "rompe", label: "Rompe", badge: "badge--rompe", seg: "is-bad" },
  { value: "sin evaluar", label: "Sin evaluar", badge: "badge--sin-evaluar", seg: "" },
];

function EstadoIcon({ estado }: { estado: EstadoLey }) {
  if (estado === "cumple") return <CheckIcon />;
  if (estado === "rompe") return <XIcon />;
  return <DashIcon />;
}

export function EstadoBadge({ estado }: { estado: EstadoLey }) {
  const meta = ESTADOS.find((e) => e.value === estado) ?? ESTADOS[2];
  return (
    <span className={`badge ${meta.badge}`}>
      <EstadoIcon estado={estado} />
      <span>{meta.label}</span>
    </span>
  );
}

export function LeyCard({ ley }: { ley: LeyUX }) {
  const { editMode, updateLey } = useAudit();

  return (
    <details className="card">
      <summary>
        <span className="card__chevron">
          <ChevronIcon />
        </span>
        <span className="card__name">{ley.nombre}</span>
        <EstadoBadge estado={ley.estado} />
      </summary>

      <div className="card__body">
        <div className="card__section">
          <p className="card__section-label">Qué dice la ley</p>
          <div className="card__reference">
            <p className="card__reference-quote">“{ley.queDice}”</p>
            <p className="card__reference-question">
              <strong>Pregunta guía:</strong> {ley.preguntaGuia}
            </p>
          </div>
        </div>

        {editMode && (
          <div className="card__section">
            <p className="card__section-label">Estado</p>
            <div className="segmented" role="group" aria-label={`Estado de ${ley.nombre}`}>
              {ESTADOS.map((e) => (
                <button
                  key={e.value}
                  type="button"
                  className={`segmented__option ${ley.estado === e.value ? e.seg : ""}`}
                  aria-pressed={ley.estado === e.value}
                  onClick={() => updateLey(ley.id, { estado: e.value })}
                >
                  <EstadoIcon estado={e.value} />
                  <span>{e.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="card__section">
          <p className="card__section-label">Captura</p>
          {editMode ? (
            <CapturaField
              value={ley.captura}
              alt={`Captura del punto evaluado para ${ley.nombre}`}
              onChange={(v) => updateLey(ley.id, { captura: v })}
            />
          ) : (
            <CapturaPreview
              src={ley.captura}
              alt={`Captura del punto evaluado para ${ley.nombre}`}
            />
          )}
        </div>

        <div className="card__section">
          <p className="card__section-label">Explicación</p>
          {editMode ? (
            <ExplicacionField
              value={ley.explicacion}
              placeholder="1-2 frases: qué pasa y por qué."
              onChange={(v) => updateLey(ley.id, { explicacion: v })}
            />
          ) : ley.explicacion ? (
            <p>{ley.explicacion}</p>
          ) : (
            <p className="card__empty">Sin análisis cargado todavía.</p>
          )}
        </div>
      </div>
    </details>
  );
}
