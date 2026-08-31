import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // El sitio se sirve desde la raíz del dominio de Vercel, así que las rutas
  // del router y el fetch de /data.json son absolutas.
  base: "/",
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
