#!/usr/bin/env python3
"""
Zero-dependency HerSafeLink Minimal Logo & Android App Icon Generator.
Generates crisp VectorDrawable adaptive icons (Android 8+) and anti-aliased
PNG launcher icons (mdpi through xxxhdpi) for both mobile applications.
"""

import math
import struct
import zlib
from pathlib import Path
from typing import Dict


ADAPTIVE_ICON_XML = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
"""

BACKGROUND_COLOR_XML = """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0B1221</color>
</resources>
"""

# 108dp adaptive icon viewport with 66dp safe zone (64x64 viewBox offset +22)
FOREGROUND_VECTOR_XML = """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:pathData="M48.5,70 C41.2,65 38.5,57.8 38.5,49.5 L38.5,43.5 L54,36.5 L61.5,40"
        android:strokeWidth="4.2"
        android:strokeColor="#FFFFFF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:pathData="M69.5,44.5 L69.5,50 C69.5,59.5 64.8,67 55.8,72.2"
        android:strokeWidth="4.2"
        android:strokeColor="#2DD4BF"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:pathData="M54,53.5 m-8.2,0 a8.2,8.2 0 1,0 16.4,0 a8.2,8.2 0 1,0 -16.4,0"
        android:strokeWidth="2.0"
        android:strokeAlpha="0.38"
        android:strokeColor="#FB7185" />
    <path
        android:pathData="M54,53.5 m-4.0,0 a4.0,4.0 0 1,0 8.0,0 a4.0,4.0 0 1,0 -8.0,0"
        android:fillColor="#FB7185" />
</vector>
"""


def _cubic_points(p0, p1, p2, p3, steps=40):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        x = (mt**3) * p0[0] + 3 * (mt**2) * t * p1[0] + 3 * mt * (t**2) * p2[0] + (t**3) * p3[0]
        y = (mt**3) * p0[1] + 3 * (mt**2) * t * p1[1] + 3 * mt * (t**2) * p2[1] + (t**3) * p3[1]
        pts.append((x, y))
    return pts


def _dist_to_polyline(px, py, pts):
    best_d2 = 1e18
    for i in range(len(pts) - 1):
        ax, ay = pts[i]
        bx, by = pts[i + 1]
        vx, vy = bx - ax, by - ay
        wx, wy = px - ax, py - ay
        len2 = vx * vx + vy * vy
        t = 0.0 if len2 == 0 else max(0.0, min(1.0, (wx * vx + wy * vy) / len2))
        dx = px - (ax + t * vx)
        dy = py - (ay + t * vy)
        d2 = dx * dx + dy * dy
        if d2 < best_d2:
            best_d2 = d2
    return math.sqrt(best_d2)


def _rounded_rect_sdf(px, py, size, radius):
    cx = size * 0.5
    cy = size * 0.5
    hx = cx - radius
    hy = cy - radius
    dx = max(abs(px - cx) - hx, 0.0)
    dy = max(abs(py - cy) - hy, 0.0)
    return math.sqrt(dx * dx + dy * dy) - radius


def _lerp_color(bg, fg, alpha):
    a = max(0.0, min(1.0, alpha))
    return (
        bg[0] * (1.0 - a) + fg[0] * a,
        bg[1] * (1.0 - a) + fg[1] * a,
        bg[2] * (1.0 - a) + fg[2] * a,
    )


def render_png(size: int, output_path: Path, is_volunteer: bool = False) -> None:
    """Render an anti-aliased RGBA PNG of the minimal HerSafeLink emblem."""
    scale = size / 64.0
    radius = 15.0 * scale

    white_pts = (
        _cubic_points((26.5 * scale, 48.0 * scale), (19.2 * scale, 43.0 * scale), (16.5 * scale, 35.8 * scale), (16.5 * scale, 27.5 * scale))
        + [(16.5 * scale, 21.5 * scale), (32.0 * scale, 14.5 * scale), (39.5 * scale, 18.0 * scale)]
    )
    teal_pts = (
        [(47.5 * scale, 22.5 * scale), (47.5 * scale, 28.0 * scale)]
        + _cubic_points((47.5 * scale, 28.0 * scale), (47.5 * scale, 37.5 * scale), (42.8 * scale, 45.0 * scale), (33.8 * scale, 50.2 * scale))
    )

    half_stroke = 2.1 * scale
    dot_cx, dot_cy, dot_r = 32.0 * scale, 31.5 * scale, 4.0 * scale
    ring_r, ring_half = 8.2 * scale, 1.0 * scale
    accent_color = (45, 212, 191) if is_volunteer else (251, 113, 133)

    rows = bytearray()
    for y in range(size):
        rows.append(0)
        py = y + 0.5
        for x in range(size):
            px = x + 0.5
            bg_d = _rounded_rect_sdf(px, py, size, radius)
            if bg_d >= 1.0:
                rows.extend((0, 0, 0, 0))
                continue

            bg_alpha = max(0.0, min(1.0, 0.5 - bg_d))
            t_grad = (px + py) / (2.0 * size)
            col = (
                11.0 * (1.0 - t_grad) + 19.0 * t_grad,
                18.0 * (1.0 - t_grad) + 31.0 * t_grad,
                33.0 * (1.0 - t_grad) + 56.0 * t_grad,
            )

            # White left/top shield stroke
            dw = _dist_to_polyline(px, py, white_pts) - half_stroke
            if dw < 1.0:
                col = _lerp_color(col, (255.0, 255.0, 255.0), 0.5 - dw)

            # Teal right/bottom shield stroke
            dt = _dist_to_polyline(px, py, teal_pts) - half_stroke
            if dt < 1.0:
                col = _lerp_color(col, (45.0, 212.0, 191.0), 0.5 - dt)

            # Subtle pulse halo ring + centered beacon dot
            dist_c = math.hypot(px - dot_cx, py - dot_cy)
            dr = abs(dist_c - ring_r) - ring_half
            if dr < 1.0:
                col = _lerp_color(col, accent_color, 0.38 * max(0.0, min(1.0, 0.5 - dr)))

            dd = dist_c - dot_r
            if dd < 1.0:
                col = _lerp_color(col, accent_color, 0.5 - dd)

            rows.extend((int(round(col[0])), int(round(col[1])), int(round(col[2])), int(round(bg_alpha * 255))))

    def _chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + _chunk(b"IHDR", ihdr)
        + _chunk(b"IDAT", zlib.compress(bytes(rows), 9))
        + _chunk(b"IEND", b"")
    )
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_bytes(png_bytes)


def install_android_icons(res_dir: Path, is_volunteer: bool = False) -> None:
    """Install adaptive vector icon XMLs + mipmap PNG launcher icons into Android res/."""
    densities: Dict[str, int] = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, px in densities.items():
        render_png(px, res_dir / folder / "ic_launcher.png", is_volunteer=is_volunteer)

    anydpi = res_dir / "mipmap-anydpi-v26"
    anydpi.mkdir(parents=True, exist_ok=True)
    (anydpi / "ic_launcher.xml").write_text(ADAPTIVE_ICON_XML, encoding="utf-8")
    (anydpi / "ic_launcher_round.xml").write_text(ADAPTIVE_ICON_XML, encoding="utf-8")

    values = res_dir / "values"
    values.mkdir(parents=True, exist_ok=True)
    (values / "ic_launcher_background.xml").write_text(BACKGROUND_COLOR_XML, encoding="utf-8")

    drawable = res_dir / "drawable"
    drawable.mkdir(parents=True, exist_ok=True)
    fg_xml = FOREGROUND_VECTOR_XML
    if is_volunteer:
        fg_xml = fg_xml.replace("#FB7185", "#2DD4BF")
    (drawable / "ic_launcher_foreground.xml").write_text(fg_xml, encoding="utf-8")


if __name__ == "__main__":
    import sys
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("logo_preview.png")
    render_png(192, out, is_volunteer=False)
    print(f"Generated preview icon at {out}")
