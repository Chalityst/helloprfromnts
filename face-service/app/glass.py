"""Figma-style liquid-glass slab renderer.

Numpy port of the design system's GlassGL WebGL shader (GlassGL.jsx):
rounded-rect lens with a domed bevel, per-channel Snell refraction
(chromatic aberration/dispersion), -45deg rim light, fresnel edge
brightening, anti-aliased edges. Applied server-side so the effect is
pixel-identical to the Figma design regardless of browser filter support.
"""

import cv2
import numpy as np

# Physical constants lifted verbatim from the shader.
BEVEL = 72.0          # px: how far the domed edge curves inward
THICKNESS = 55.0      # px: refraction offset scale
IORS = (1.30, 1.36, 1.42)  # R bends least, B most (dispersion)


def _sd_round_rect(px: np.ndarray, py: np.ndarray, hw: float, hh: float, r: float) -> np.ndarray:
    """Signed distance to a rounded rect centred at origin (negative inside)."""
    qx = np.abs(px) - hw + r
    qy = np.abs(py) - hh + r
    outside = np.hypot(np.maximum(qx, 0.0), np.maximum(qy, 0.0))
    inside = np.minimum(np.maximum(qx, qy), 0.0)
    return outside + inside - r


def apply_glass_slab(
    image_bgr: np.ndarray,
    x: int,
    y: int,
    width: int,
    height: int,
    radius: float = 50.0,
) -> np.ndarray:
    """Composite a refractive glass slab onto image_bgr at (x, y, width, height)."""
    img = image_bgr.astype(np.float32) / 255.0
    img_h, img_w = img.shape[:2]

    # Slab-local pixel grid.
    ys, xs = np.mgrid[0:height, 0:width].astype(np.float32)
    hw, hh = width / 2.0, height / 2.0
    p_x = xs + 0.5 - hw
    p_y = ys + 0.5 - hh

    d = _sd_round_rect(p_x, p_y, hw, hh, radius)

    # Domed top-surface profile: tilt max at the rim, flat inside.
    s = np.clip(-d / BEVEL, 0.0, 1.0)
    sin_a = 1.0 - s
    cos_a = np.sqrt(np.clip(1.0 - sin_a * sin_a, 0.0, 1.0))

    # Outward surface direction = SDF gradient (central differences).
    e = 1.0
    dx = _sd_round_rect(p_x + e, p_y, hw, hh, radius) - _sd_round_rect(p_x - e, p_y, hw, hh, radius)
    dy = _sd_round_rect(p_x, p_y + e, hw, hh, radius) - _sd_round_rect(p_x, p_y - e, hw, hh, radius)
    norm = np.sqrt(dx * dx + dy * dy) + 1e-5
    outw_x, outw_y = dx / norm, dy / norm

    # 3D normal of the domed surface.
    n_x = outw_x * sin_a
    n_y = outw_y * sin_a
    n_z = cos_a
    n_len = np.sqrt(n_x * n_x + n_y * n_y + n_z * n_z) + 1e-9
    n_x, n_y, n_z = n_x / n_len, n_y / n_len, n_z / n_len

    # Per-channel Snell refraction of a straight-down view ray V=(0,0,-1).
    # refract(V, N, eta): t = eta*V + (eta*cosi - sqrt(1 - eta^2*(1-cosi^2))) * N,
    # with cosi = -dot(N, V) = n_z.
    out = img.copy()
    cosi = n_z
    channels = []  # BGR order to match OpenCV, iors given RGB
    for c_idx, ior in ((2, IORS[0]), (1, IORS[1]), (0, IORS[2])):  # R, G, B
        eta = 1.0 / ior
        k = 1.0 - eta * eta * (1.0 - cosi * cosi)
        k = np.clip(k, 0.0, None)
        coef = eta * cosi - np.sqrt(k)
        t_x = coef * n_x
        t_y = coef * n_y
        t_z = -eta + coef * n_z
        denom = np.maximum(np.abs(t_z), 0.15)
        off_x = t_x / denom * THICKNESS
        off_y = t_y / denom * THICKNESS

        sample_x = np.clip(x + xs + off_x, 0, img_w - 1)
        sample_y = np.clip(y + ys + off_y, 0, img_h - 1)
        sampled = cv2.remap(
            img[:, :, c_idx],
            sample_x.astype(np.float32),
            sample_y.astype(np.float32),
            interpolation=cv2.INTER_LINEAR,
            borderMode=cv2.BORDER_REPLICATE,
        )
        channels.append((c_idx, sampled))

    slab = np.zeros((height, width, 3), dtype=np.float32)
    for c_idx, sampled in channels:
        slab[:, :, c_idx] = sampled

    # Lighting: virtual light at -45deg / 80% + a softer return light, fresnel rim.
    def _spec(lx, ly, lz, power, strength):
        ln = np.sqrt(lx * lx + ly * ly + lz * lz)
        lx, ly, lz = lx / ln, ly / ln, lz / ln
        # Half vector with view (0,0,1).
        hx, hy, hz = lx, ly, lz + 1.0
        hn = np.sqrt(hx * hx + hy * hy + hz * hz)
        hx, hy, hz = hx / hn, hy / hn, hz / hn
        ndh = np.clip(n_x * hx + n_y * hy + n_z * hz, 0.0, None)
        return np.power(ndh, power) * strength

    spec = _spec(-0.707, -0.707, 0.55, 90.0, 0.8)
    spec_back = _spec(0.707, 0.707, 0.42, 90.0, 0.30)
    fresnel = np.power(np.clip(1.0 - n_z, 0.0, 1.0), 2.0) * 0.10
    light = spec + spec_back + fresnel
    slab += light[:, :, None]

    # Anti-aliased edge: alpha 1 inside, smoothstep to 0 at the rim.
    t = np.clip((d - (-1.0)) / (0.5 - (-1.0)), 0.0, 1.0)
    alpha = 1.0 - (t * t * (3.0 - 2.0 * t))

    # Composite slab over the source region.
    y2, x2 = y + height, x + width
    region = out[y:y2, x:x2]
    a = alpha[:, :, None]
    out[y:y2, x:x2] = region * (1.0 - a) + np.clip(slab, 0.0, 1.0) * a

    return (np.clip(out, 0.0, 1.0) * 255.0).astype(np.uint8)
