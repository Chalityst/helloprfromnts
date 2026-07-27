import React from "react";

/**
 * Figma appear animation — fade + slide-in from top, custom spring, 850ms.
 *
 * Driven by CSS (.reveal in globals.css) and plays on load. Scroll-triggering
 * was tried but the Stage (a scaled, overflow-hidden fixed canvas) breaks both
 * IntersectionObserver (clips in unscaled space, hiding the lower half incl. the
 * footer) and scroll-position detection — so elements could get stuck invisible.
 * Playing on load guarantees everything, footer included, ends visible.
 */
export function Reveal({ children, className, style, delay = 0, ...rest }) {
  return (
    <div
      className={className ? `reveal ${className}` : "reveal"}
      style={delay ? { ...style, animationDelay: `${delay}ms` } : style}
      {...rest}
    >
      {children}
    </div>
  );
}
