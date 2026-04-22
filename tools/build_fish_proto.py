from __future__ import annotations

import argparse
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = ROOT / "assets" / "goldfish_source.png"
DEFAULT_OUTPUT = ROOT / "assets" / "fish_proto" / "right_upper"


def clamp(value: float, low: int = 0, high: int = 255) -> int:
    return max(low, min(high, int(round(value))))


def expand_box(box: tuple[int, int, int, int], margin: int, width: int, height: int) -> tuple[int, int, int, int]:
    left, top, right, bottom = box
    return (
        max(0, left - margin),
        max(0, top - margin),
        min(width, right + margin),
        min(height, bottom + margin),
    )


def alpha_bbox(alpha: Image.Image, threshold: int = 4) -> tuple[int, int, int, int]:
    mask = alpha.point(lambda px: 255 if px > threshold else 0)
    box = mask.getbbox()
    if box is None:
        raise RuntimeError("No visible pixels found after background removal.")
    return box


def remove_white_background(image: Image.Image) -> Image.Image:
    rgba = image.convert("RGBA")
    pixels = rgba.load()
    alpha = Image.new("L", rgba.size, 0)
    alpha_px = alpha.load()

    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, _ = pixels[x, y]
            max_c = max(r, g, b)
            min_c = min(r, g, b)
            chroma = max_c - min_c
            red_excess = r - ((g + b) / 2)
            darkness = 255 - max_c

            # The source has visible paper grain. Distance-from-white catches
            # that grain, so alpha is driven by fish-specific signals instead:
            # red watercolor, saturation, and very dark eye/ink marks.
            signal = max(
                max(0, red_excess - 4) * 4.8,
                max(0, chroma - 10) * 2.8,
                max(0, darkness - 24) * 5.2,
            )
            a = clamp((signal - 6) * 2.2)
            alpha_px[x, y] = a

    alpha = alpha.filter(ImageFilter.GaussianBlur(0.45))
    alpha_px = alpha.load()

    for y in range(rgba.height):
        for x in range(rgba.width):
            r, g, b, _ = pixels[x, y]
            a = alpha_px[x, y]
            if a <= 0:
                pixels[x, y] = (r, g, b, 0)
                continue
            if a < 245:
                # Remove the white matte from watercolor edges so the cutout
                # stays clean when composited over the hero background.
                factor = 255 / max(a, 1)
                r = clamp(255 + (r - 255) * factor)
                g = clamp(255 + (g - 255) * factor)
                b = clamp(255 + (b - 255) * factor)
            a = clamp(a * 1.18 + 14)
            r = clamp(r * 1.08)
            g = clamp(g * 0.92)
            b = clamp(b * 0.92)
            pixels[x, y] = (r, g, b, a)

    return rgba


def crop_right_upper_fish(source: Image.Image, crop: tuple[float, float, float, float]) -> Image.Image:
    width, height = source.size
    box = (
        int(width * crop[0]),
        int(height * crop[1]),
        int(width * crop[2]),
        int(height * crop[3]),
    )
    clipped = source.crop(box)
    cutout = remove_white_background(clipped)
    tight = expand_box(alpha_bbox(cutout.getchannel("A")), 18, cutout.width, cutout.height)
    return cutout.crop(tight)


def region_mask(size: tuple[int, int], polygons: list[list[tuple[float, float]]]) -> Image.Image:
    width, height = size
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    for polygon in polygons:
        points = [(x * width, y * height) for x, y in polygon]
        draw.polygon(points, fill=255)
    return mask.filter(ImageFilter.GaussianBlur(0.35))


def save_part(
    full: Image.Image,
    output_dir: Path,
    name: str,
    polygons: list[list[tuple[float, float]]],
    pivot: tuple[float, float],
) -> dict[str, object]:
    alpha = full.getchannel("A")
    mask = region_mask(full.size, polygons)
    part_alpha = ImageChops.multiply(alpha, mask)
    box = alpha_bbox(part_alpha)
    box = expand_box(box, 4, full.width, full.height)

    part = full.copy()
    part.putalpha(part_alpha)
    part = part.crop(box)
    part.save(output_dir / f"{name}.png")

    pivot_abs = (pivot[0] * full.width, pivot[1] * full.height)
    return {
        "file": f"{name}.png",
        "x": box[0],
        "y": box[1],
        "width": box[2] - box[0],
        "height": box[3] - box[1],
        "pivot": {
            "x": pivot_abs[0] - box[0],
            "y": pivot_abs[1] - box[1],
        },
    }


def draw_preview(full: Image.Image, rig: dict[str, object], output_dir: Path) -> None:
    preview = Image.new("RGBA", full.size, (255, 255, 255, 255))
    preview.alpha_composite(full)
    draw = ImageDraw.Draw(preview)
    colors = {
        "body": (0, 90, 255, 220),
        "tail_upper": (255, 0, 0, 220),
        "tail_mid": (255, 150, 0, 220),
        "tail_lower": (150, 0, 255, 220),
        "fin_ventral": (0, 160, 80, 220),
    }
    for name, part in rig["parts"].items():
        color = colors.get(name, (0, 0, 0, 220))
        x = part["x"]
        y = part["y"]
        width = part["width"]
        height = part["height"]
        px = x + part["pivot"]["x"]
        py = y + part["pivot"]["y"]
        draw.rectangle((x, y, x + width, y + height), outline=color, width=2)
        draw.ellipse((px - 4, py - 4, px + 4, py + 4), fill=color)
        draw.text((x + 4, y + 4), name, fill=color)
    anchor = rig["anchor"]
    ax = anchor["x"]
    ay = anchor["y"]
    draw.ellipse((ax - 5, ay - 5, ax + 5, ay + 5), fill=(0, 0, 0, 255))
    preview.save(output_dir / "rig_preview.png")


def build(source_path: Path, output_dir: Path, crop: tuple[float, float, float, float]) -> None:
    if not source_path.exists():
        raise FileNotFoundError(
            f"Missing source image: {source_path}\n"
            "Save the attached six-fish source image as fork-fish/assets/goldfish_source.png, "
            "or pass --source PATH."
        )

    output_dir.mkdir(parents=True, exist_ok=True)
    source = Image.open(source_path)
    full = crop_right_upper_fish(source, crop)
    full.save(output_dir / "full.png")

    # Relative masks assume the right-upper fish is side-on: head/body on the
    # left, flowing tail on the right.
    part_specs = {
        "body": {
            "pivot": (0.36, 0.52),
            "polygons": [
                [(0.00, 0.00), (0.48, 0.00), (0.50, 1.00), (0.00, 1.00)],
                [(0.38, 0.26), (0.58, 0.34), (0.56, 0.64), (0.38, 0.70)],
            ],
        },
        "tail_upper": {
            "pivot": (0.42, 0.47),
            "polygons": [
                [(0.30, 0.34), (0.50, 0.06), (0.78, 0.12), (0.98, 0.28), (0.61, 0.48), (0.36, 0.50)],
            ],
        },
        "tail_mid": {
            "pivot": (0.43, 0.50),
            "polygons": [
                [(0.34, 0.39), (0.98, 0.31), (1.00, 0.60), (0.35, 0.62)],
            ],
        },
        "tail_lower": {
            "pivot": (0.41, 0.55),
            "polygons": [
                [(0.30, 0.52), (0.55, 0.55), (0.95, 0.93), (0.52, 0.82), (0.33, 0.65)],
                [(0.34, 0.60), (0.70, 0.58), (0.92, 0.76), (0.48, 0.72)],
            ],
        },
        "fin_ventral": {
            "pivot": (0.27, 0.54),
            "polygons": [
                [(0.18, 0.43), (0.36, 0.45), (0.44, 0.78), (0.26, 0.72)],
            ],
        },
    }

    parts = {}
    for name, spec in part_specs.items():
        parts[name] = save_part(full, output_dir, name, spec["polygons"], spec["pivot"])

    rig = {
        "source": str(source_path),
        "sourceCrop": crop,
        "full": {
            "file": "full.png",
            "width": full.width,
            "height": full.height,
        },
        "anchor": {
            "x": full.width * 0.36,
            "y": full.height * 0.52,
        },
        "parts": parts,
    }
    (output_dir / "rig.json").write_text(json.dumps(rig, ensure_ascii=False, indent=2), encoding="utf-8")
    draw_preview(full, rig, output_dir)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Build the right-upper goldfish rig assets.")
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument(
        "--crop",
        type=float,
        nargs=4,
        metavar=("LEFT", "TOP", "RIGHT", "BOTTOM"),
        default=(0.60, 0.15, 0.93, 0.43),
        help="Relative crop box for the right-upper fish in the source image.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    build(args.source.resolve(), args.output.resolve(), tuple(args.crop))
    print(f"Built fish rig assets in {args.output.resolve()}")


if __name__ == "__main__":
    main()
