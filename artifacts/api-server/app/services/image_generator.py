"""Image generation service for Pinterest pins."""

import re
import textwrap
from pathlib import Path
from typing import Optional
from PIL import Image, ImageDraw, ImageFont


class PinImageGenerator:
    """Generate Pinterest-optimized pin images (1000x1500) with Pillow."""

    WIDTH = 1000
    HEIGHT = 1500
    PADDING = 60

    def __init__(self, static_dir: Path):
        self.static_dir = static_dir
        self.pins_dir = static_dir / "pins"
        self.pins_dir.mkdir(parents=True, exist_ok=True)

    def generate_pin(
        self,
        title: str,
        brand_color: str = "#1f2937",  # Dark gray default
        brand_color_light: str = "#f3f4f6",  # Light gray default
    ) -> Path:
        """
        Generate a Pinterest pin image.

        Args:
            title: Pin title text (will be wrapped)
            brand_color: Hex color for text and accent (e.g., "#6366f1")
            brand_color_light: Hex color for background accent

        Returns:
            Path to saved image file
        """
        # Create canvas
        img = Image.new("RGB", (self.WIDTH, self.HEIGHT), color=brand_color_light)
        draw = ImageDraw.Draw(img)

        # Try to use a nice font, fallback to default
        try:
            title_font = ImageFont.truetype(
                "arial.ttf", size=72
            )  # Large title
            footer_font = ImageFont.truetype("arial.ttf", size=36)
        except (IOError, OSError):
            # Fallback to default font
            title_font = ImageFont.load_default()
            footer_font = ImageFont.load_default()

        # Wrap title text
        wrapper = textwrap.TextWrapper(width=15)
        wrapped_title = "\n".join(wrapper.wrap(text=title))

        # Draw brand color accent bar at top
        bar_height = 120
        draw.rectangle([(0, 0), (self.WIDTH, bar_height)], fill=brand_color)

        # Draw title in center
        title_y = 400
        lines = wrapped_title.split("\n")
        line_height = 90

        for i, line in enumerate(lines[:3]):  # Max 3 lines
            y = title_y + (i * line_height)
            # Center text horizontally
            bbox = draw.textbbox((0, 0), line, font=title_font)
            text_width = bbox[2] - bbox[0]
            x = (self.WIDTH - text_width) // 2
            draw.text((x, y), line, fill=brand_color, font=title_font)

        # Draw footer text
        footer_text = "The Daily Curator"
        bbox = draw.textbbox((0, 0), footer_text, font=footer_font)
        text_width = bbox[2] - bbox[0]
        footer_x = (self.WIDTH - text_width) // 2
        footer_y = self.HEIGHT - 150
        draw.text((footer_x, footer_y), footer_text, fill=brand_color, font=footer_font)

        # Generate filename from title
        filename = self._sanitize_filename(title[:30]) + ".png"
        filepath = self.pins_dir / filename

        # Save image
        img.save(str(filepath), "PNG")
        return filepath

    def _sanitize_filename(self, title: str) -> str:
        """Convert title to safe filename."""
        # Remove special characters, keep only alphanumeric and hyphens
        safe = re.sub(r"[^a-z0-9\s-]", "", title.lower())
        # Replace spaces with hyphens
        safe = re.sub(r"\s+", "-", safe)
        # Remove duplicate hyphens
        safe = re.sub(r"-+", "-", safe)
        # Remove leading/trailing hyphens
        safe = safe.strip("-")
        return safe or "pin"
