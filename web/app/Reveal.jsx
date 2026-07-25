"use client";
import React from "react";

/**
 * Figma appear animation, applied when the element scrolls into view.
 *
 * Position — Slide in, from top, distance 50, 0ms delay, 2000ms, custom spring (0 bounce)
 * Opacity  — Fade in, amount 0%,            0ms delay, 2000ms, custom spring (0.1)
 *
 * Both springs are shown un-overshooting in the design panels, so they are
 * approximated with decelerating beziers rather than a real spring solver.
 */
const DURATION = 2000;
const DISTANCE = 50;
const EASE_POSITION = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_OPACITY = "cubic-bezier(0.33, 1, 0.68, 1)";

export function Reveal({ children, style, delay = 0, ...rest }) {
  const ref = React.useRef(null);
  const [shown, setShown] = React.useState(false);
  const [instant, setInstant] = React.useState(false);

  React.useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setInstant(true);
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        ...style,
        opacity: shown ? 1 : 0,
        transform: `translateY(${shown ? 0 : -DISTANCE}px)`,
        transition: instant
          ? "none"
          : `opacity ${DURATION}ms ${EASE_OPACITY} ${delay}ms, transform ${DURATION}ms ${EASE_POSITION} ${delay}ms`,
        willChange: "opacity, transform",
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
