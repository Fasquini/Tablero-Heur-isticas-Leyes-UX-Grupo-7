/**
 * src/pages/HeuristicasNielsen.tsx — Tablero 2
 * ------------------------------------------------------------------
 * Las 10 heurísticas completas, sin excepción, y al final el resumen de la
 * distribución de severidades: el cierre fuerte del recorrido (Regla
 * Peak-End — lo que se recuerda de una experiencia es su pico y su final, no
 * el promedio).
 */
import { CoverageBar } from "../components/CoverageBar";
import { HeuristicaCard, SEVERIDADES } from "../components/HeuristicaCard";
import { useAudit } from "../hooks/useAudit";
import { coverageHeuristicas, severityDistribution } from "../lib/audit";

const FILAS: { key: string; label: string; color: string }[] = [
  { key: "sin evaluar", label: "Sin evaluar", color: "var(--neutral)" },
  ...SEVERIDADES.map((s) => ({
    key: String(s.value),
    label: `${s.value} · ${s.label}`,
    color: s.color,
  })),
];

export function HeuristicasNielsen() {
  const { data } = useAudit();
  const cobertura = coverageHeuristicas(data);
  const dist = severityDistribution(data);
  const total = data.heuristicas.length;

  return (
    <>
      <div className="board-intro">
        <p className="eyebrow">Tablero 02</p>
        <h1>Heurísticas de Nielsen</h1>
        <p>
          A diferencia de las leyes UX, acá se evalúan las 10 heurísticas completas: es el estándar
          de una evaluación heurística real. Cada una lleva su severidad de 0 (no es un problema) a
          4 (catástrofe de usabilidad).
        </p>
      </div>

      <CoverageBar
        done={cobertura.evaluadas}
        total={cobertura.total}
        unit="heurísticas evaluadas"
      />

      {data.heuristicas.map((h, i) => (
        <HeuristicaCard key={h.id} heuristica={h} index={i} />
      ))}

      <section className="summary" aria-labelledby="summary-title">
        <p className="eyebrow">Cierre del relevamiento</p>
        <h2 id="summary-title">Resumen de severidades encontradas</h2>
        <p>Así queda distribuido el producto entre las 10 heurísticas, de menor a mayor gravedad.</p>
        <div className="summary__rows">
          {FILAS.map((fila) => {
            const count = dist[fila.key] ?? 0;
            const pct = total === 0 ? 0 : (count / total) * 100;
            return (
              <div className="summary__row" key={fila.key}>
                <span className="summary__row-label">{fila.label}</span>
                <span className="summary__row-track">
                  <span
                    className="summary__row-fill"
                    style={{ width: `${pct}%`, background: fila.color }}
                  />
                </span>
                <span className="summary__row-count">{count}</span>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
