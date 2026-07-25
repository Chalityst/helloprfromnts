import React from "react";

/**
 * Layout passthrough. It previously played a fade/slide entrance on load, but
 * that read as a flash of blank content on refresh, so the animation was
 * removed. The wrapper is kept because several call sites rely on the
 * positioning styles it carries; re-add an entrance here if wanted later.
 */
export function Reveal({ children, className, style, delay, ...rest }) {
  return (
    <div className={className} style={style} {...rest}>
      {children}
    </div>
  );
}
