import { useEffect, useId, useState } from "react";

// Liquid-glass slab with refraction + chromatic aberration via SVG
// displacement backdrop-filter (figma Home-Transitions, node 42:2596).
// The displacement map is generated on a canvas (rounded-rect lens, strong
// edge bend); the filter splits R/G/B channels with different scales.

function makeLensMap(w, h, r) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const qx = Math.max(Math.abs(x - w / 2) - (w / 2 - r), 0);
      const qy = Math.max(Math.abs(y - h / 2) - (h / 2 - r), 0);
      const dist = Math.hypot(qx, qy);
      const edge = Math.min(dist / r, 1);
      const k = Math.pow(edge, 2.2);
      const nx = (x - w / 2) / (w / 2);
      const ny = (y - h / 2) / (h / 2);
      const i = (y * w + x) * 4;
      d[i] = 128 + nx * k * 127;
      d[i + 1] = 128 + ny * k * 127;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function GlassSlab({ width = 720, height = 225, radius = 50, style }) {
  const id = useId().replace(/:/g, "");
  const [map, setMap] = useState(null);
  useEffect(() => {
    setMap(makeLensMap(width, height, radius));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const supported = typeof CSS !== "undefined" && CSS.supports("backdrop-filter", "url(#x)");
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: "rgba(255,255,255,0.02)",
        backdropFilter: supported && map ? `url(#refract-${id})` : "blur(2px) saturate(1.05)",
        WebkitBackdropFilter: "blur(2px) saturate(1.05)",
        boxShadow:
          "inset 2px 2px 1.5px -1px rgba(255,255,255,0.95), inset -1.5px -1.5px 1.5px -1px rgba(255,255,255,0.55), inset 0 0 0 0.5px rgba(255,255,255,0.35), 0 10px 40px rgba(0,0,0,0.045)",
        ...style,
      }}
    >
      {map && (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs>
            <filter id={`refract-${id}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={map} x="0" y="0" width={width} height={height} result="map" preserveAspectRatio="none" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale="230" xChannelSelector="R" yChannelSelector="G" result="dispR" />
              <feColorMatrix in="dispR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chR" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale="165" xChannelSelector="R" yChannelSelector="G" result="dispG" />
              <feColorMatrix in="dispG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chG" />
              <feDisplacementMap in="SourceGraphic" in2="map" scale="100" xChannelSelector="R" yChannelSelector="G" result="dispB" />
              <feColorMatrix in="dispB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="chB" />
              <feBlend in="chR" in2="chG" mode="screen" result="rg" />
              <feBlend in="rg" in2="chB" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}
    </div>
  );
}
