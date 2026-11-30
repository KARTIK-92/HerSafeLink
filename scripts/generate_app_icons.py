"""Install official HerSafeLink Android launcher & adaptive icons.

Copies pre-rendered high-resolution PNG mipmap & adaptive foreground icons
extracted from `HerSafeLink Logos.png` so CI runs cleanly with Python stdlib only.
"""

from pathlib import Path
import shutil

ASSETS_ROOT = Path(__file__).resolve().parent / "android_icons"

ADAPTIVE_ICON_XML = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
"""


def _bg_color_xml(hex_color: str) -> str:
    return (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        '<resources>\n'
        f'    <color name="ic_launcher_background">{hex_color}</color>\n'
        '</resources>\n'
    )


def install_android_icons(res_dir: Path, is_volunteer: bool = False) -> None:
    variant = "volunteer" if is_volunteer else "women"
    src_root = ASSETS_ROOT / variant
    if not src_root.exists():
        raise FileNotFoundError(f"Missing pre-generated Android icons directory: {src_root}")

    bg_hex = "#3F096B" if is_volunteer else "#E21772"

    # Remove stale XML foreground from flutter create if present so drawable PNG wins cleanly
    old_fg_xml = res_dir / "drawable" / "ic_launcher_foreground.xml"
    if old_fg_xml.exists():
        old_fg_xml.unlink()
    old_fg_v24 = res_dir / "drawable-v24" / "ic_launcher_foreground.xml"
    if old_fg_v24.exists():
        old_fg_v24.unlink()

    # Copy mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi} and drawable-xxxhdpi PNGs
    for item in src_root.rglob("*.png"):
        rel = item.relative_to(src_root)
        dest = res_dir / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(item, dest)

    # Adaptive icon descriptors (Android 8.0+ / API 26+)
    anydpi_dir = res_dir / "mipmap-anydpi-v26"
    anydpi_dir.mkdir(parents=True, exist_ok=True)
    (anydpi_dir / "ic_launcher.xml").write_text(ADAPTIVE_ICON_XML, encoding="utf-8")
    (anydpi_dir / "ic_launcher_round.xml").write_text(ADAPTIVE_ICON_XML, encoding="utf-8")

    values_dir = res_dir / "values"
    values_dir.mkdir(parents=True, exist_ok=True)
    (values_dir / "ic_launcher_background.xml").write_text(_bg_color_xml(bg_hex), encoding="utf-8")
