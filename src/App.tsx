/**
 * src/App.tsx
 * ------------------------------------------------------------------
 * Estructura común a las tres vistas y elección de cuál mostrar.
 */
import { ActionBar } from "./components/ActionBar";
import { ConflictBanner } from "./components/ConflictBanner";
import { DottedSurface } from "./components/DottedSurface";
import { Header } from "./components/Header";
import { useAudit } from "./hooks/useAudit";
import { useRouter } from "./hooks/useRouter";
import { HeuristicasNielsen } from "./pages/HeuristicasNielsen";
import { Home } from "./pages/Home";
import { LeyesUX } from "./pages/LeyesUX";

export function App() {
  const { route } = useRouter();
  const { loading, usingFallback } = useAudit();

  return (
    <>
      <DottedSurface />
      <Header />
      <ConflictBanner />

      <main className="wrap">
        {usingFallback && (
          <p className="notice" role="status">
            No se pudo cargar el análisis publicado, así que estás viendo el contenido de ejemplo.
            Revisá la conexión y recargá.
          </p>
        )}

        {/* Estado de carga sobrio, para que el contenido no salte de golpe
            cuando termina de llegar (Umbral de Doherty). */}
        {loading ? (
          <div className="loading" role="status">
            <span className="loading__bar" />
            <span className="loading__bar" />
            <span className="loading__bar" />
            <span className="sr-only">Cargando el análisis…</span>
          </div>
        ) : route === "leyes" ? (
          <LeyesUX />
        ) : route === "heuristicas" ? (
          <HeuristicasNielsen />
        ) : (
          <Home />
        )}
      </main>

      <ActionBar />

      <footer className="site-footer wrap">
        <p>
          Auditoría UX — leyes y heurísticas de Nielsen. Contenido cargado y guardado desde el
          navegador, sin backend.
        </p>
      </footer>
    </>
  );
}
