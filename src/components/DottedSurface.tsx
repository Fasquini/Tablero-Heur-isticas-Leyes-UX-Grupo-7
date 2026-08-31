/**
 * src/components/DottedSurface.tsx
 * ------------------------------------------------------------------
 * Fondo animado: una superficie de puntos que ondula, detrás de todo.
 *
 * Port del componente "Dotted Surface" (React + Three.js) manteniendo su
 * matemática —grilla de puntos separados en un plano, altura animada con dos
 * ondas seno, cámara en perspectiva de 60° parada en (0, 355, 1220)— pero
 * proyectada a mano sobre un canvas 2D en vez de WebGL: para una nube de
 * puntos planos, sin luces ni texturas ni materiales, una librería 3D de
 * ~600 KB no cambia nada en pantalla y sí el peso de la página.
 *
 * Diferencias deliberadas con el original:
 *  · Los colores de vértice del original se cargan en rango 0-255 sobre un
 *    buffer que Three.js espera en 0-1, así que terminan recortados a blanco
 *    puro. Acá el color se define una sola vez, en el rango correcto.
 *  · El original guarda el id de animación una sola vez, pero
 *    requestAnimationFrame devuelve uno nuevo por cuadro: al desmontarse
 *    cancela un id viejo y el bucle sigue corriendo. Acá se mantiene al día.
 *  · Los puntos lejanos se desvanecen hacia transparente en vez de hacia el
 *    blanco de la niebla original, que sobre fondo oscuro los aclararía.
 */
import { useEffect, useRef } from "react";

export interface DottedSurfaceProps {
  amountX?: number;
  amountY?: number;
  separation?: number;
  size?: number;
  opacity?: number;
  color?: [number, number, number];
  speed?: number;
}

const DEFAULTS = {
  // El original usa 40 x 60 separados 150. Acá la grilla es más densa: como
  // buena parte de los puntos cae detrás de la cámara o se pierde por la
  // perspectiva, con los valores originales se lee como puntos sueltos en
  // vez de como un plano.
  amountX: 72,
  amountY: 72,
  separation: 118,
  size: 8,
  opacity: 0.5,
  color: [150, 156, 205] as [number, number, number],
  speed: 0.1,
};

const FOV = 60;
const CAMERA_Y = 355;
const CAMERA_Z = 1220;
const WAVE_HEIGHT = 50;
const FADE_NEAR = 1600;
const FADE_FAR = 7000;

export function DottedSurface(props: DottedSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Las opciones viajan por ref para que cambiarlas no reinicie la animación.
  const optsRef = useRef({ ...DEFAULTS, ...props });
  optsRef.current = { ...DEFAULTS, ...props };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // sin canvas 2D simplemente no hay fondo; la app sigue igual

    let width = 0;
    let height = 0;
    let count = 0;
    let frameId: number | null = null;
    let running = false;

    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)") ?? null;

    const resize = () => {
      // El devicePixelRatio se limita a 2: más allá el costo por cuadro sube
      // mucho y en puntos de pocos píxeles no se nota.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const o = optsRef.current;
      ctx.clearRect(0, 0, width, height);

      const halfX = (o.amountX * o.separation) / 2;
      const halfY = (o.amountY * o.separation) / 2;
      // Distancia focal vertical, igual que una cámara en perspectiva.
      const f = 1 / Math.tan((FOV * Math.PI) / 360);
      const aspect = width / height;
      // Three.js escala el punto por (altura/2)/distancia con sizeAttenuation.
      const sizeScale = (height / 2) * o.size;
      const prefix = `rgba(${o.color[0]},${o.color[1]},${o.color[2]},`;

      for (let ix = 0; ix < o.amountX; ix++) {
        const x = ix * o.separation - halfX;
        for (let iy = 0; iy < o.amountY; iy++) {
          const z = iy * o.separation - halfY;
          const d = CAMERA_Z - z; // la cámara mira hacia -Z
          if (d <= 1) continue; // detrás de la cámara o sobre el plano cercano

          const y =
            Math.sin((ix + count) * 0.3) * WAVE_HEIGHT +
            Math.sin((iy + count) * 0.5) * WAVE_HEIGHT;

          const sx = (((x / d) * f) / aspect / 2 + 0.5) * width;
          const sy = (0.5 - (((y - CAMERA_Y) / d) * f) / 2) * height;
          if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

          const r = sizeScale / d / 2;
          if (r < 0.18) continue;

          let fade = 1;
          if (d > FADE_NEAR) {
            fade = 1 - (d - FADE_NEAR) / (FADE_FAR - FADE_NEAR);
            if (fade <= 0.01) continue;
          }

          ctx.fillStyle = `${prefix}${(o.opacity * fade).toFixed(3)})`;
          if (r <= 1.2) {
            // A este tamaño un cuadrado y un círculo son indistinguibles, y
            // fillRect es bastante más barato que arc().
            ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const frame = () => {
      count += optsRef.current.speed;
      draw();
      frameId = window.requestAnimationFrame(frame);
    };

    const play = () => {
      if (running) return;
      if (media?.matches) {
        draw(); // un cuadro fijo: se ve la superficie, pero no se mueve
        return;
      }
      running = true;
      frameId = window.requestAnimationFrame(frame);
    };

    const pause = () => {
      running = false;
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const onResize = () => {
      resize();
      if (!running) draw();
    };
    // Sin esto el bucle sigue corriendo con la pestaña en segundo plano,
    // gastando batería para dibujar algo que nadie mira.
    const onVisibility = () => (document.hidden ? pause() : play());
    const onMotionChange = () => {
      pause();
      play();
    };

    resize();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    media?.addEventListener?.("change", onMotionChange);
    play();

    return () => {
      pause();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      media?.removeEventListener?.("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="dotted-surface" aria-hidden />;
}
