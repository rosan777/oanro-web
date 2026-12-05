import "server-only";
import { photoWidths } from "./photo-sizes";

// Makes the smaller copy a page asks for with ?w=320, 480 or 640 (see photo-sizes.ts). Any other
// width, a photo that is already that narrow, or a failure returns the original photo unchanged.
export async function resizedPhoto(bytes: Buffer, type: string, request: Request): Promise<Buffer> {
  const width = Number(new URL(request.url).searchParams.get("w"));
  if (!photoWidths.includes(width as (typeof photoWidths)[number])) return bytes;
  try {
    const { default: sharp } = await import("sharp");
    const image = sharp(bytes);
    const { width: original = 0 } = await image.metadata();
    if (original <= width) return bytes;
    const smaller = image.resize({ width });
    if (type === "image/png") return await smaller.png().toBuffer();
    if (type === "image/webp") return await smaller.webp({ quality: 90 }).toBuffer();
    return await smaller.jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  } catch {
    return bytes;
  }
}
