/**
 * src/hooks/useRouter.tsx
 * ------------------------------------------------------------------
 * Router mínimo, escrito a mano. Son tres rutas: no hace falta traer una
 * librería de enrutado para eso, y una dependencia menos es un build menos
 * frágil (Navaja de Occam).
 *
 * Usa la History API, así que las URLs quedan limpias. Vercel necesita
 * reescribir todo a index.html para que entren bien de un refresh — eso está
 * resuelto en vercel.json.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

export type RouteKey = "home" | "leyes" | "heuristicas";

export const ROUTES: { key: RouteKey; path: string; label: string }[] = [
  { key: "home", path: "/", label: "Inicio" },
  { key: "leyes", path: "/leyes-ux", label: "Leyes UX" },
  { key: "heuristicas", path: "/heuristicas-nielsen", label: "Heurísticas de Nielsen" },
];

function normalize(pathname: string): RouteKey {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean.endsWith("/leyes-ux")) return "leyes";
  if (clean.endsWith("/heuristicas-nielsen")) return "heuristicas";
  return "home";
}

interface RouterValue {
  route: RouteKey;
  navigate: (path: string) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteKey>(() =>
    typeof window === "undefined" ? "home" : normalize(window.location.pathname),
  );

  useEffect(() => {
    const onPop = () => setRoute(normalize(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, "", path);
    setRoute(normalize(path));
    window.scrollTo({ top: 0 });
  }, []);

  const value = useMemo(() => ({ route, navigate }), [route, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter tiene que usarse dentro de <RouterProvider>");
  return ctx;
}

/**
 * Enlace interno. Es un <a> de verdad con su href, así que "abrir en pestaña
 * nueva", copiar el link y el clic con la rueda funcionan como la persona
 * espera (Ley de Jakob); sólo intercepta el clic simple para no recargar.
 */
export function Link({
  to,
  children,
  ...rest
}: { to: string; children: ReactNode } & Omit<ComponentProps<"a">, "href">) {
  const { navigate } = useRouter();
  return (
    <a
      href={to}
      onClick={(e) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
