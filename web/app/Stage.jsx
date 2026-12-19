"use client";
import React from "react";

/**
 * The Figma frames are authored at a fixed width (1920px) and scaled to the
 * page width so proportions stay exact.
 *
 * The scale is pure CSS: app/layout.tsx runs a tiny inline script in <head>,
 * before anything is painted, that keeps `--page-w` on <html> equal to the
 * page's width in px (and updates it on resize and when a scrollbar appears).
 * So the server-rendered HTML shows at the right size on the very first paint:
 * nothing waits for React, and there's no blank screen while JavaScript loads.
 *
 * The outer box takes its height from `aspect-ratio`, so the page height is
 * right from the first paint too (no tall-then-short jump).
 */
export function Stage({ width = 1920, height, children }) {
  React.useEffect(() => {
    // Don't let the browser drop us at a stale (e.g. footer) scroll position
    // on reload of these fixed-height pages.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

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
          transform: `scale(calc(var(--page-w, ${width}) / ${width}))`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
