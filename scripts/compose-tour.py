"""Composes the guided-tour GIF + poster from the mobile frames captured by
scripts/capture-tour.ts. Requires Pillow (python -m pip install pillow).

Usage: python scripts/compose-tour.py [frames_dir] [out_gif] [out_poster]
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_FRAMES = Path(os.environ.get("TEMP", ".")) / "jaiza-tour-frames"
frames_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_FRAMES
out_gif = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "public/demo/guided-tour.gif"
out_poster = (
    Path(sys.argv[3]) if len(sys.argv) > 3 else ROOT / "public/demo/guided-tour-poster.png"
)

WIDTH, HEIGHT = 360, 720
LABELS = [
    "1 · Le client scanne le QR",
    "2 · Sa carte s'ouvre",
    "3 · Le caissier tamponne",
    "4 · La récompense se débloque",
]
FONT_PATH = ROOT / "assets/fonts/og/Inter-Bold.ttf"


def add_label(image: Image.Image, label: str, font: ImageFont.FreeTypeFont) -> Image.Image:
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    bbox = draw.textbbox((0, 0), label, font=font, anchor="mm")
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    pad_x, pad_y = 15, 8
    pill_w = text_w + pad_x * 2
    pill_h = text_h + pad_y * 2
    left = (image.width - pill_w) // 2
    top = image.height - 52 - pill_h // 2
    draw.rounded_rectangle(
        (left, top, left + pill_w, top + pill_h),
        radius=pill_h // 2,
        fill=(20, 19, 16, 214),
        outline=(255, 255, 255, 46),
        width=1,
    )
    draw.text(
        (image.width / 2, top + pill_h / 2 - 1),
        label,
        font=font,
        fill=(255, 250, 242, 255),
        anchor="mm",
    )
    return Image.alpha_composite(image.convert("RGBA"), overlay).convert("RGB")


def main() -> None:
    manifest = json.loads((frames_dir / "frames.json").read_text(encoding="utf-8"))
    font = ImageFont.truetype(str(FONT_PATH), 14)
    out_gif.parent.mkdir(parents=True, exist_ok=True)

    frames: list[Image.Image] = []
    durations: list[int] = []
    last_unlabeled: Image.Image | None = None
    for entry in manifest["frames"]:
        raw = Image.open(frames_dir / entry["file"]).convert("RGB")
        resized = raw.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
        labeled = add_label(resized, LABELS[entry["step"]], font)
        frames.append(labeled)
        durations.append(int(entry["duration"]))
        last_unlabeled = resized

    # Poster = final reward frame without the label (it sits beside the written steps).
    assert last_unlabeled is not None
    last_unlabeled.save(out_poster, format="PNG", optimize=True)

    quantized = [
        frame.quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        for frame in frames
    ]
    quantized[0].save(
        out_gif,
        format="GIF",
        save_all=True,
        append_images=quantized[1:],
        duration=durations,
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"poster: {out_poster} ({out_poster.stat().st_size} bytes)")
    print(f"gif: {out_gif} ({out_gif.stat().st_size} bytes, {len(frames)} frames)")
    print(f"total duration: {sum(durations) / 1000:.1f}s")


if __name__ == "__main__":
    main()
