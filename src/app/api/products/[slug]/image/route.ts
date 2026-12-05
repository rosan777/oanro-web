import {
  publishedColorImage,
  publishedFeaturedImage,
  publishedProductImage,
} from "@/lib/product-store";
import { catalogDb } from "@/lib/store-products";
import { imageData } from "@/lib/pulse-thumbnail";
import { slugPattern } from "@/lib/product-input";
import { imageCacheControl } from "@/lib/image-cache";
import { resizedPhoto } from "@/lib/image-resize";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Serves owner-uploaded photos for published products only. URLs carry ?v=<updatedAt> so caching is safe.
export async function GET(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const headers = {
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
  };
  if (!slugPattern.test(slug) || slug.length > 60 || !process.env.DATABASE_URL)
    return new Response(null, {
      status: 404,
      headers: { ...headers, "Cache-Control": "no-store" },
    });
  try {
    const color = new URL(request.url).searchParams.get("color");
    if (color !== null && !/^[a-z0-9-]{1,30}$/.test(color))
      return new Response(null, {
        status: 404,
        headers: { ...headers, "Cache-Control": "no-store" },
      });

    // ?feature=1 serves the featured-story image, ?color=<id> one colour's photo, otherwise the main photo.

    const feature = new URL(request.url).searchParams.get("feature") === "1";
    const data = feature
      ? await publishedFeaturedImage(catalogDb(), slug)
      : color
        ? await publishedColorImage(catalogDb(), slug, color)
        : await publishedProductImage(catalogDb(), slug);
    const match = data?.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+=*)$/);
    if (!match)
      return new Response(null, {
        status: 404,
        headers: { ...headers, "Cache-Control": "no-store" },
      });
    const bytes = Buffer.from(match[2], "base64");

    // Re-check the stored bytes really are the claimed image type before serving them (throws otherwise).

    imageData(bytes, match[1]);
    const body = await resizedPhoto(bytes, match[1], request);
    return new Response(new Uint8Array(body), {
      headers: {
        ...headers,
        "Content-Type": match[1],
        "Content-Length": String(body.length),
        "Cache-Control": imageCacheControl(request),
      },
    });
  } catch {
    return new Response(null, {
      status: 404,
      headers: { ...headers, "Cache-Control": "no-store" },
    });
  }
}
