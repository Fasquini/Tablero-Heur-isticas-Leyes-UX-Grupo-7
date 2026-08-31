/**
 * src/lib/image.ts
 * ------------------------------------------------------------------
 * Redimensiona una captura antes de guardarla.
 *
 * Las capturas se guardan como dataURL dentro de localStorage, que ronda los
 * 5 MB. Sin achicarlas, dos o tres screenshots de pantalla completa llenan la
 * cuota y rompen el guardado en vivo — que es justamente lo que no puede
 * fallar. Navaja de Occam: es la forma más simple de evitarlo sin backend.
 */
export async function resizeImageToDataUrl(
  file: File,
  { maxWidth = 1280, quality = 0.82 }: { maxWidth?: number; quality?: number } = {},
): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("no-es-imagen");

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("no-se-pudo-leer"));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onerror = () => reject(new Error("no-se-pudo-decodificar"));
    el.onload = () => resolve(el);
    el.src = dataUrl;
  });

  const scale = Math.min(1, maxWidth / img.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("sin-canvas");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", quality);
}
