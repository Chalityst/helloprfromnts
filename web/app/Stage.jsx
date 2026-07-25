"use client";
import React from "react";

// useLayoutEffect runs before the browser paints (so the scale is correct on
// the first visible frame); fall back to useEffect on the server to avoid the
// SSR warning.
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * The Figma frames are authored at a fixed width (1920px) and scaled to the
 * viewport width so proportions stay exact.
 *
 * The outer box takes its height from `aspect-ratio` (pure CSS), so the page
 * height is correct from the very first paint — no tall-then-short jump, which
 * previously flashed on load and let the browser restore scroll to the footer.
 * The inner frame is scaled in a layout effect (before paint) and kept hidden
 * until the scale is known, so the unscaled 1:1 frame is never shown.
 */
export function Stage({ width = 1920, height, children }) {
  const [scale, setScale] = React.useState(null);

  useIsoLayoutEffect(() => {
    // Don't let the browser drop us at a stale (e.g. footer) scroll position
    // on reload of these fixed-height pages.
    if (typeof history !== "undefined" && "scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    const fit = () => setScale(window.innerWidth / width);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [width]);

  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: `${width} / ${height}`, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height,
          transformOrigin: "top left",
          transform: `scale(${scale ?? 1})`,
          visibility: scale == null ? "hidden" : "visible",
        }}
      >
        {children}
      </div>
    </div>
  );
}
