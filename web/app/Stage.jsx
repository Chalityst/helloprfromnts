"use client";
import React from "react";

/**
 * The Figma frames are authored at a fixed 1920px width. Rather than reflow
 * them (which would mean redesigning), the whole frame is rendered at its
 * native size and uniformly scaled to the viewport width — so proportions
 * stay exactly as designed at any window size.
 */
export function Stage({ width = 1920, height, children }) {
  const [scale, setScale] = React.useState(1);

  React.useEffect(() => {
    const fit = () => setScale(window.innerWidth / width);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [width]);

  return (
    <div style={{ width: "100%", height: height ? height * scale : undefined, overflow: "hidden" }}>
      <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}
