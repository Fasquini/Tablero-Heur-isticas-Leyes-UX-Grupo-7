/**
 * src/components/Icons.tsx
 * ------------------------------------------------------------------
 * Íconos en línea, trazo 1.75, estilo Geist/Linear. Se dibujan a mano en vez
 * de traer una librería: son siete y así no hay una dependencia más ni un
 * tree-shaking que vigilar.
 *
 * Todos van con aria-hidden porque nunca aparecen solos: el estado siempre
 * lleva también su texto al lado, para no comunicar nada sólo por color o
 * forma.
 */
type IconProps = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 16 16",
  fill: "none" as const,
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
});

export function CheckIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={2} className={className}>
      <path d="M3 8.5l3.2 3.2L13 5" />
    </svg>
  );
}

export function XIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={2} className={className}>
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

export function DashIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={2} className={className}>
      <path d="M4 8h8" />
    </svg>
  );
}

export function ChevronIcon({ size = 14, className }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={1.75} className={className}>
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

export function UploadIcon({ size = 15, className }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={1.6} className={className}>
      <path d="M8 10.5V2.5M5 5.3L8 2.3l3 3M2.5 11v1.8c0 .94.76 1.7 1.7 1.7h7.6c.94 0 1.7-.76 1.7-1.7V11" />
    </svg>
  );
}

export function ImageIcon({ size = 18, className }: IconProps) {
  return (
    <svg {...base(size)} strokeWidth={1.4} className={className}>
      <rect x="2" y="2.5" width="12" height="11" rx="1.6" />
      <circle cx="5.6" cy="6" r="1" />
      <path d="M14 10.5l-3.3-3.2a1 1 0 0 0-1.4.02L5 11" />
    </svg>
  );
}

export function BrandMark({ size = 18, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      focusable="false"
      className={className}
    >
      <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="currentColor" />
      <path
        d="M7 12.2l3.3 3.3L17 8.6"
        stroke="var(--bg)"
        strokeWidth={2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
