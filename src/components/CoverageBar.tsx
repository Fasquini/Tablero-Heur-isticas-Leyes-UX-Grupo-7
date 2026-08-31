/**
 * src/components/CoverageBar.tsx
 * ------------------------------------------------------------------
 * Indicador de cobertura, fijo debajo del header mientras se recorre el
 * tablero.
 *
 * Efecto Zeigarnik (lo incompleto se recuerda y empuja a volver) junto con el
 * Efecto Gradiente de Meta (la motivación crece cuanto más cerca está la
 * meta): tener siempre a la vista cuánto falta es lo que hace que el
 * relevamiento se termine.
 */
export function CoverageBar({ done, total, unit }: { done: number; total: number; unit: string }) {
  const pct = total === 0 ? 0 : (done / total) * 100;
  return (
    <div className="coverage-bar">
      <div className="coverage-bar__row">
        <span className="coverage-bar__label">Cobertura</span>
        <span className="coverage-bar__value">
          {done} / {total} {unit}
        </span>
      </div>
      <div
        className="coverage-bar__track"
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label={`${done} de ${total} ${unit}`}
      >
        <div className="coverage-bar__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
