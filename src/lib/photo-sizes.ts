// Widths of the smaller photo copies the photo routes can serve (?w=), and the srcset that offers them.
// A photo shown small (product cards, search, the shelf) then downloads a copy that fits the space on
// the screen and looks as sharp as before; large spaces still get the original.
export const photoWidths = [320, 480, 640] as const;

export function photoSrcSet(src: string) {
  const join = src.includes("?") ? "&" : "?";
  return [...photoWidths.map(w => `${src}${join}w=${w} ${w}w`), `${src} 1200w`].join(", ");
}
