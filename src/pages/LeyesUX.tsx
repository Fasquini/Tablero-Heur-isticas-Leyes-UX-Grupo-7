/**
 * src/pages/LeyesUX.tsx — Tablero 1
 * ------------------------------------------------------------------
 * Las 14 leyes agrupadas por las 5 categorías de la ficha (Ley de Miller:
 * bloques de 1 a 4, no una lista plana de 14) y, dentro de cada bloque, los
 * hallazgos "rompe" primero (Principio de Pareto).
 */
import { CoverageBar } from "../components/CoverageBar";
import { LeyCard } from "../components/LeyCard";
import { useAudit } from "../hooks/useAudit";
import { coverageLeyes, groupLeyesByCategoria } from "../lib/audit";
import { CATEGORIAS } from "../types";

export function LeyesUX() {
  const { data } = useAudit();
  const cobertura = coverageLeyes(data);
  const grupos = groupLeyesByCategoria(data.leyesUX);

  return (
    <>
      <div className="board-intro">
        <p className="eyebrow">Tablero 01</p>
        <h1>Leyes UX</h1>
        <p>
          Recorrido de las navegaciones principales del producto contra las 14 leyes de la ficha de
          referencia, agrupadas por categoría. No hace falta cubrir las 14 en el mismo producto:
          prioricen las más evidentes. Piso sugerido: al menos 8 documentadas con evidencia real,
          cumplida o rota.
        </p>
      </div>

      <CoverageBar
        done={cobertura.documentadas}
        total={cobertura.total}
        unit="leyes documentadas"
      />

      {CATEGORIAS.filter((cat) => grupos.has(cat)).map((cat) => (
        <section className="category" key={cat}>
          <h2 className="category__title">{cat}</h2>
          {grupos.get(cat)!.map((ley) => (
            <LeyCard key={ley.id} ley={ley} />
          ))}
        </section>
      ))}
    </>
  );
}
