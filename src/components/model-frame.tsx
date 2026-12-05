"use client";

import { useEffect, useRef } from "react";

// The 3D library every model card uses (same files as the home page's 3D scene). It is fetched
// once before the first card starts, so cards that start together share one download from the
// browser cache instead of each downloading it.
const LIBRARY = [
  "/vendor/three-0.180.0/three.module.min.js",
  "/vendor/three-0.180.0/three.core.min.js",
  "/vendor/three-0.180.0/RoundedBoxGeometry.js",
];
let library: Promise<unknown> | null = null;
const loadLibrary = () =>
  (library ??= Promise.all(
    LIBRARY.map(url =>
      fetch(url)
        .then(response => response.arrayBuffer())
        .catch(() => null),
    ),
  ));

// A 3D model card starts loading when it is about one screen away, so the first view of the page
// does not wait for models the visitor has not reached yet. On a large desktop window the Studio
// cards sit about two and a half screens down, so they now start when the visitor scrolls, not at load.
// The model itself (resolution, materials, animation, controls) is unchanged.
export function ModelFrame({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let cancelled = false;
    const start = () =>
      void loadLibrary().then(() => {
        if (!cancelled && frame.getAttribute("src") !== src) frame.src = src;
      });
    if (!("IntersectionObserver" in window)) {
      start();
      return () => {
        cancelled = true;
      };
    }
    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(frame);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [src]);
  return <iframe ref={ref} title={title} />;
}
