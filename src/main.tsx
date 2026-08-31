import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { AuditProvider } from "./hooks/useAudit";
import { RouterProvider } from "./hooks/useRouter";
import "./styles.css";

const container = document.getElementById("root");
if (!container) throw new Error('Falta el contenedor <div id="root"> en index.html');

createRoot(container).render(
  <StrictMode>
    <RouterProvider>
      <AuditProvider>
        <App />
      </AuditProvider>
    </RouterProvider>
  </StrictMode>,
);
