from __future__ import annotations

import io
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageDraw, ImageFont, ImageOps

ALLOWED_MIME = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_BYTES = 5 * 1024 * 1024  # 5 MB


@dataclass(frozen=True)
class ImageVariant:
    name: str
    width: int
    height: int


DEFAULT_VARIANTS: tuple[ImageVariant, ...] = (
    ImageVariant("thumbnail", 300, 200),
    ImageVariant("hero", 1200, 630),
    ImageVariant("pin", 1000, 1500),
)


def validate_upload(content_type: str | None, size: int) -> None:
    if not content_type or content_type.lower() not in ALLOWED_MIME:
        raise ValueError(f"unsupported image type '{content_type}'. Allowed: jpg, png, webp")
    if size > MAX_BYTES:
        raise ValueError(f"image too large ({size} bytes); max is {MAX_BYTES}")


def _open_rgb(data: bytes) -> Image.Image:
    img = Image.open(io.BytesIO(data))
    img = ImageOps.exif_transpose(img)
    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")
    return img


def render_variants(
    data: bytes,
    out_dir: Path,
    base_name: str,
    variants: Iterable[ImageVariant] = DEFAULT_VARIANTS,
) -> dict[str, str]:
    """Resize the image into multiple sizes and save as JPEG. Returns {variant: relative_path}."""
    out_dir.mkdir(parents=True, exist_ok=True)
    img = _open_rgb(data).convert("RGB")
    saved: dict[str, str] = {}
    for v in variants:
        resized = ImageOps.fit(img, (v.width, v.height), Image.Resampling.LANCZOS)
        path = out_dir / f"{base_name}-{v.name}.jpg"
        resized.save(path, format="JPEG", quality=85, optimize=True)
        saved[v.name] = path.name
    return saved


def _wrap(text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = (text or "").split()
    lines: list[str] = []
    current = ""
    for word in words:
        attempt = f"{current} {word}".strip()
        if font.getlength(attempt) <= max_width:
            current = attempt
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def _try_load_font(size: int) -> ImageFont.ImageFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/nix/store/*/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for path in candidates:
        try:
            return ImageFont.truetype(path, size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def generate_pin_image(
    title: str,
    out_path: Path,
    background_color: str = "#FCEEF1",
    text_color: str = "#1A1A1A",
    accent_color: str = "#E9A1AE",
    background_image: bytes | None = None,
    width: int = 1000,
    height: int = 1500,
) -> Path:
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if background_image:
        try:
            bg = _open_rgb(background_image).convert("RGB")
            bg = ImageOps.fit(bg, (width, height), Image.Resampling.LANCZOS)
            overlay = Image.new("RGBA", (width, height), (0, 0, 0, 110))
            base = bg.convert("RGBA")
            base.alpha_composite(overlay)
            img = base.convert("RGB")
            txt_color = "#FFFFFF"
        except Exception:
            img = Image.new("RGB", (width, height), background_color)
            txt_color = text_color
    else:
        img = Image.new("RGB", (width, height), background_color)
        txt_color = text_color

    draw = ImageDraw.Draw(img)

    # Accent bar
    bar_h = 18
    draw.rectangle([(0, height - bar_h), (width, height)], fill=accent_color)

    # Title typography
    font_size = 88
    font = _try_load_font(font_size)
    max_width = width - 160

    while font_size > 36:
        lines = _wrap(title, font, max_width)
        line_h = int(font_size * 1.2)
        total_h = line_h * len(lines)
        if total_h <= height - 320 and all(font.getlength(l) <= max_width for l in lines):
            break
        font_size -= 6
        font = _try_load_font(font_size)

    lines = _wrap(title, font, max_width)
    line_h = int(font_size * 1.2)
    total_h = line_h * len(lines)
    y = (height - total_h) // 2

    for line in lines:
        text_w = font.getlength(line)
        x = (width - text_w) // 2
        draw.text((x, y), line, fill=txt_color, font=font)
        y += line_h

    img.save(out_path, format="PNG", optimize=True)
    return out_path
