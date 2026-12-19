// Loading placeholders. A Skeleton is a grey shimmer block of the given size;
// screens use them in the shape of the content that's on its way, so the page
// keeps its layout while data loads instead of showing "Loading…" or nothing.
import React from "react";

/** One block. `w`/`h` take any CSS length or number (px); `r` is the corner radius. */
export function Skeleton({ w = "100%", h = 14, r = 6, style, inline = false }) {
  return (
    <span
      className="skel"
      aria-hidden="true"
      style={{ width: w, height: h, borderRadius: r, display: inline ? "inline-block" : "block", verticalAlign: "middle", ...style }}
    />
  );
}

/** Lines of text: `n` bars, the last one shorter. */
export function SkeletonText({ n = 2, h = 12, gap = 8, last = "60%", style }) {
  return (
    <span style={{ display: "flex", flexDirection: "column", gap, ...style }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <Skeleton key={i} h={h} w={i === n - 1 ? last : "100%"} />)}
    </span>
  );
}

/** Screen-reader text for a region that's loading (the blocks themselves are hidden from it). */
export const LoadingLabel = ({ children = "Loading…" }) => (
  <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }} role="status">{children}</span>
);
