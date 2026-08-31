/**
 * src/pages/Home.tsx
 * ------------------------------------------------------------------
 * Portada: qué es esto en cuatro líneas y dos accesos claros, uno por
 * tablero. El paso a paso de "cómo se edita" va plegado: la mayoría de las
 * visitas viene a leer el informe, no a cargarlo, y no tiene por qué leer un
 * instructivo antes del contenido (Ley de Hick / revelado progresivo).
 */
import { ChevronIcon } from "../components/Icons";
import { useAudit } from "../hooks/useAudit";
import { Link } from "../hooks/useRouter";
import { coverageHeuristicas, coverageLeyes } from "../lib/audit";

export function Home() {
  const { data } = useAudit();
  const leyes = coverageLeyes(data);
  const heur = coverageHeuristicas(data);

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Trabajo práctico — Leyes UX &amp; heurísticas de Nielsen</p>
        <h1>Dos tableros para auditar el producto</h1>
        <p>
          Este sitio junta el relevamiento de las 14 leyes UX y las 10 heurísticas de Nielsen sobre
          nuestro producto. Elegí un tablero para leer los hallazgos o, si estás documentando el
          análisis, activá &quot;Modo edición&quot; arriba a la derecha y completá cada tarjeta ahí
          mismo.
        </p>
      </section>

      <section className="board-grid" aria-label="Tableros disponibles">
        <Link to="/leyes-ux" className="board-card">
          <p className="eyebrow">Tablero 01</p>
          <h2>Leyes UX</h2>
          <p>Las 14 leyes de la ficha de referencia, agrupadas por categoría.</p>
          <MiniProgress done={leyes.documentadas} total={leyes.total} unit="documentadas" />
          <p className="board-card__cta">Abrir tablero →</p>
        </Link>

        <Link to="/heuristicas-nielsen" className="board-card">
          <p className="eyebrow">Tablero 02</p>
          <h2>Heurísticas de Nielsen</h2>
          <p>Las 10 heurísticas completas, con severidad de 0 a 4.</p>
          <MiniProgress done={heur.evaluadas} total={heur.total} unit="evaluadas" />
          <p className="board-card__cta">Abrir tablero →</p>
        </Link>
      </section>

      <details className="howto">
        <summary>
          ¿Cómo se completa este análisis?
          <span className="chev">
            <ChevronIcon />
          </span>
        </summary>
        <ol>
          <li>
            Activá <strong>Modo edición</strong>, arriba a la derecha del header (o apretá la tecla{" "}
            <kbd>E</kbd>).
          </li>
          <li>
            En cada tarjeta: elegí el estado (o la severidad), escribí la explicación y cargá la
            captura — un archivo o una URL. Todo se guarda solo mientras lo cargás.
          </li>
          <li>
            Cuando el análisis esté completo, usá <strong>Hacer definitivo</strong> para que quede
            fijo en el sitio que va a ver la cátedra.
          </li>
        </ol>
      </details>
    </>
  );
}

function MiniProgress({ done, total, unit }: { done: number; total: number; unit: string }) {
  const pct = total === 0 ? 0 : (done / total) * 100;
  return (
    <div className="mini-progress">
      <div className="mini-progress__meta">
        <span>
          {done} / {total} {unit}
        </span>
      </div>
      <div className="mini-progress__track">
        <div className="mini-progress__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
