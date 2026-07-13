// src/components/icons.jsx
import { jsx, jsxs } from "react/jsx-runtime";
function PeopleIcon({ size = 20, color = "rgb(26,26,26)" }) {
  return /* @__PURE__ */ jsxs("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: color, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("circle", { cx: "9", cy: "8.2", r: "3.4" }),
    /* @__PURE__ */ jsx("path", { d: "M9 13c-3.6 0-6.2 2.1-6.2 4.6 0 .9.7 1.4 1.6 1.4h9.2c.9 0 1.6-.5 1.6-1.4C15.2 15.1 12.6 13 9 13Z" }),
    /* @__PURE__ */ jsx("circle", { cx: "16.8", cy: "8.6", r: "2.7", opacity: "0.9" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        d: "M16.6 12.6c-.7 0-1.4.1-2 .3 1.6 1 2.6 2.5 2.6 4.2 0 .5-.1 1-.4 1.4h3.6c.9 0 1.6-.5 1.6-1.4 0-2.3-2.3-4.5-5.4-4.5Z",
        opacity: "0.9"
      }
    )
  ] });
}
function ChevronIcon({ size = 14, color = "rgb(26,26,26)", weight = 2.6 }) {
  return /* @__PURE__ */ jsx("svg", { width: size, height: size, viewBox: "0 0 14 14", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
    "path",
    {
      d: "M4.5 1.5 10 7l-5.5 5.5",
      stroke: color,
      strokeWidth: weight,
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) });
}
function DokkeawMark({ size = 40.248, color = "currentColor" }) {
  return /* @__PURE__ */ jsx("svg", { width: size, height: size, viewBox: "0 0 40.248 40.248", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
    "path",
    {
      d: "M 0 6.708 C 0 4.929 0.707 3.223 1.965 1.965 C 3.223 0.707 4.929 0 6.708 0 L 11.739 0 C 13.518 0 15.224 0.707 16.482 1.965 C 17.74 3.223 18.447 4.929 18.447 6.708 L 18.447 11.739 C 18.447 13.518 17.74 15.224 16.482 16.482 C 15.224 17.74 13.518 18.447 11.739 18.447 L 6.708 18.447 C 4.929 18.447 3.223 17.74 1.965 16.482 C 0.707 15.224 0 13.518 0 11.739 L 0 6.708 Z M 21.801 6.708 C 21.801 4.929 22.508 3.223 23.766 1.965 C 25.024 0.707 26.73 0 28.509 0 L 33.54 0 C 35.319 0 37.025 0.707 38.283 1.965 C 39.541 3.223 40.248 4.929 40.248 6.708 L 40.248 11.739 C 40.248 13.518 39.541 15.224 38.283 16.482 C 37.025 17.74 35.319 18.447 33.54 18.447 L 28.509 18.447 C 26.73 18.447 25.024 17.74 23.766 16.482 C 22.508 15.224 21.801 13.518 21.801 11.739 L 21.801 6.708 Z M 0 28.509 C 0 26.73 0.707 25.024 1.965 23.766 C 3.223 22.508 4.929 21.801 6.708 21.801 L 11.739 21.801 C 13.518 21.801 15.224 22.508 16.482 23.766 C 17.74 25.024 18.447 26.73 18.447 28.509 L 18.447 33.54 C 18.447 35.319 17.74 37.025 16.482 38.283 C 15.224 39.541 13.518 40.248 11.739 40.248 L 6.708 40.248 C 4.929 40.248 3.223 39.541 1.965 38.283 C 0.707 37.025 0 35.319 0 33.54 L 0 28.509 Z M 21.801 28.509 C 21.801 26.73 22.508 25.024 23.766 23.766 C 25.024 22.508 26.73 21.801 28.509 21.801 L 33.54 21.801 C 35.319 21.801 37.025 22.508 38.283 23.766 C 39.541 25.024 40.248 26.73 40.248 28.509 L 40.248 33.54 C 40.248 35.319 39.541 37.025 38.283 38.283 C 37.025 39.541 35.319 40.248 33.54 40.248 L 28.509 40.248 C 26.73 40.248 25.024 39.541 23.766 38.283 C 22.508 37.025 21.801 35.319 21.801 33.54 L 21.801 28.509 Z",
      fill: color,
      fillRule: "evenodd"
    }
  ) });
}

// src/components/GlassPill.jsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function GlassPill({ label, icon, showChevron = true, style, onClick, href }) {
  const baseStyle = {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 49,
    padding: "8.647px 14.412px 8.647px 20.176px",
    borderRadius: "var(--radius-pill)",
    border: "none",
    cursor: "pointer",
    background: "linear-gradient(180deg, rgba(255,255,255,0.95), rgba(244,246,250,0.85))",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    boxShadow: "0 8px 40px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.06), inset 0 1px 1.5px rgba(255,255,255,0.9), inset 0 -1px 2px rgba(0,0,0,0.05)",
    fontFamily: "var(--font-ui)",
    fontWeight: 510,
    fontSize: 17,
    color: "rgb(26,26,26)",
    whiteSpace: "nowrap",
    textDecoration: "none",
    ...style
  };
  const content = /* @__PURE__ */ jsxs2(Fragment, { children: [
    icon === void 0 ? /* @__PURE__ */ jsx2(PeopleIcon, {}) : icon,
    /* @__PURE__ */ jsx2("span", { children: label }),
    showChevron && /* @__PURE__ */ jsx2(ChevronIcon, { color: "rgb(114,114,114)" })
  ] });
  if (href) {
    return /* @__PURE__ */ jsx2("a", { href, style: baseStyle, children: content });
  }
  return /* @__PURE__ */ jsx2("button", { type: "button", onClick, style: baseStyle, children: content });
}

// src/components/TeamName.jsx
import { jsx as jsx3 } from "react/jsx-runtime";
function TeamName({ children, from, to, size = 96, href, style }) {
  const textStyle = {
    fontFamily: "var(--font-script)",
    fontSize: size,
    lineHeight: "100%",
    whiteSpace: "nowrap",
    background: `linear-gradient(100deg, ${from}, ${to})`,
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    color: "transparent",
    textDecoration: "none",
    ...style
  };
  if (href) {
    return /* @__PURE__ */ jsx3("a", { href, style: textStyle, children });
  }
  return /* @__PURE__ */ jsx3("span", { style: textStyle, children });
}

// src/components/Marquee.jsx
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function Marquee({
  text = "#DOKKEAWGAMES2027\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0NARATHIWAT SCHOOL\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0",
  width = 1920,
  style
}) {
  return /* @__PURE__ */ jsx4(
    "div",
    {
      style: {
        position: "relative",
        width,
        height: 33,
        backgroundColor: "var(--surface-marquee)",
        overflow: "hidden",
        ...style
      },
      children: /* @__PURE__ */ jsxs3(
        "span",
        {
          style: {
            position: "absolute",
            left: 0,
            top: 3,
            fontFamily: "var(--font-ui)",
            fontWeight: 700,
            fontSize: 20,
            lineHeight: "25.958px",
            color: "var(--text-secondary)",
            whiteSpace: "nowrap"
          },
          children: [
            text,
            text,
            text.slice(0, 40)
          ]
        }
      )
    }
  );
}

// src/components/WindowResize.jsx
import { jsx as jsx5 } from "react/jsx-runtime";
function WindowResize({ style }) {
  return /* @__PURE__ */ jsx5(
    "div",
    {
      style: {
        width: 32,
        height: 32,
        display: "flex",
        flexDirection: "row",
        padding: "0px 6.670px 6.670px 0px",
        justifyContent: "flex-end",
        alignItems: "flex-end",
        boxSizing: "border-box",
        position: "relative",
        color: "var(--text-primary)",
        ...style
      },
      children: /* @__PURE__ */ jsx5("svg", { width: 19.91, height: 19.91, viewBox: "0 0 19.910 19.910", fill: "none", style: { flexShrink: 0 }, children: /* @__PURE__ */ jsx5(
        "path",
        {
          d: "M -0.365 18.198 C -1.31 18.4 -1.913 19.329 -1.712 20.275 C -1.51 21.22 -0.581 21.823 0.365 21.622 L 0 19.91 L -0.365 18.198 Z M 21.622 0.365 C 21.823 -0.581 21.22 -1.51 20.275 -1.712 C 19.329 -1.913 18.4 -1.31 18.198 -0.365 L 19.91 0 L 21.622 0.365 Z M 0 19.91 L 0.365 21.622 C 10.99 19.358 19.358 10.99 21.622 0.365 L 19.91 0 L 18.198 -0.365 C 16.222 8.91 8.91 16.222 -0.365 18.198 L 0 19.91 Z",
          fill: "currentColor",
          fillRule: "nonzero"
        }
      ) })
    }
  );
}

// src/components/GlassWindow.jsx
import { jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
function GlassWindow({ width, height, children, showResize = true, style }) {
  return /* @__PURE__ */ jsxs4(
    "div",
    {
      style: {
        position: "relative",
        width,
        height,
        borderRadius: 20.306,
        overflow: "hidden",
        background: children ? void 0 : "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(244,248,253,0.92) 40%, rgba(196,219,245,0.85) 100%)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        boxShadow: "var(--shadow-window-sm), inset 0 1px 1px rgba(255,255,255,0.9)",
        ...style
      },
      children: [
        children,
        showResize && /* @__PURE__ */ jsx6("div", { style: { position: "absolute", right: 0, bottom: 0, opacity: 0.55 }, children: /* @__PURE__ */ jsx6(WindowResize, {}) })
      ]
    }
  );
}

// src/components/GlassSlab.jsx
import { useEffect, useId, useState } from "react";
import { jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";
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
function GlassSlab({ width = 720, height = 225, radius = 50, style }) {
  const id = useId().replace(/:/g, "");
  const [map, setMap] = useState(null);
  useEffect(() => {
    setMap(makeLensMap(width, height, radius));
  }, []);
  const supported = typeof CSS !== "undefined" && CSS.supports("backdrop-filter", "url(#x)");
  return /* @__PURE__ */ jsx7(
    "div",
    {
      style: {
        width,
        height,
        borderRadius: radius,
        background: "rgba(255,255,255,0.02)",
        backdropFilter: supported && map ? `url(#refract-${id})` : "blur(2px) saturate(1.05)",
        WebkitBackdropFilter: "blur(2px) saturate(1.05)",
        boxShadow: "inset 2px 2px 1.5px -1px rgba(255,255,255,0.95), inset -1.5px -1.5px 1.5px -1px rgba(255,255,255,0.55), inset 0 0 0 0.5px rgba(255,255,255,0.35), 0 10px 40px rgba(0,0,0,0.045)",
        ...style
      },
      children: map && /* @__PURE__ */ jsx7("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": "true", children: /* @__PURE__ */ jsx7("defs", { children: /* @__PURE__ */ jsxs5("filter", { id: `refract-${id}`, x: "0", y: "0", width: "100%", height: "100%", colorInterpolationFilters: "sRGB", children: [
        /* @__PURE__ */ jsx7("feImage", { href: map, x: "0", y: "0", width, height, result: "map", preserveAspectRatio: "none" }),
        /* @__PURE__ */ jsx7("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: "230", xChannelSelector: "R", yChannelSelector: "G", result: "dispR" }),
        /* @__PURE__ */ jsx7("feColorMatrix", { in: "dispR", type: "matrix", values: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "chR" }),
        /* @__PURE__ */ jsx7("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: "165", xChannelSelector: "R", yChannelSelector: "G", result: "dispG" }),
        /* @__PURE__ */ jsx7("feColorMatrix", { in: "dispG", type: "matrix", values: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0", result: "chG" }),
        /* @__PURE__ */ jsx7("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: "100", xChannelSelector: "R", yChannelSelector: "G", result: "dispB" }),
        /* @__PURE__ */ jsx7("feColorMatrix", { in: "dispB", type: "matrix", values: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0", result: "chB" }),
        /* @__PURE__ */ jsx7("feBlend", { in: "chR", in2: "chG", mode: "screen", result: "rg" }),
        /* @__PURE__ */ jsx7("feBlend", { in: "rg", in2: "chB", mode: "screen" })
      ] }) }) })
    }
  );
}

// src/components/Stage.jsx
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
function Stage({ width = 1853, height = 980, children, style }) {
  return /* @__PURE__ */ jsxs6(
    "div",
    {
      style: {
        position: "relative",
        width,
        height,
        borderRadius: "var(--radius-stage)",
        overflow: "hidden",
        background: "linear-gradient(180deg, rgb(255,255,255) 0%, rgb(252,253,255) 45%, rgb(228,238,250) 75%, rgb(205,224,246) 100%)",
        boxShadow: "inset 0 1px 2px rgba(255,255,255,0.9), 0 2px 10px rgba(0,0,0,0.06)",
        ...style
      },
      children: [
        /* @__PURE__ */ jsx8(
          "div",
          {
            style: {
              position: "absolute",
              left: "-37%",
              top: "75%",
              width: "174%",
              height: "316%",
              borderRadius: "50%",
              background: "radial-gradient(closest-side, rgba(53,141,231,0.28), rgba(53,141,231,0.14) 55%, rgba(53,141,231,0) 72%)",
              filter: "blur(40px)",
              pointerEvents: "none"
            }
          }
        ),
        children
      ]
    }
  );
}
export {
  ChevronIcon,
  DokkeawMark,
  GlassPill,
  GlassSlab,
  GlassWindow,
  Marquee,
  PeopleIcon,
  Stage,
  TeamName,
  WindowResize
};
