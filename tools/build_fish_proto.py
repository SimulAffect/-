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


def region_mask(
    size: tuple[int, int],
    polygons: list[list[tuple[float, float]]],
    dilate: int = 5,
    feather: float = 0.7,
) -> Image.Image:
    width, height = size
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    for polygon in polygons:
        points = [(x * width, y * height) for x, y in polygon]
        draw.polygon(points, fill=255)
    if dilate > 0:
        kernel_size = dilate * 2 + 1
        mask = mask.filter(ImageFilter.MaxFilter(kernel_size))
    return mask.filter(ImageFilter.GaussianBlur(feather))


def save_part(
    full: Image.Image,
    output_dir: Path,
    name: str,
    polygons: list[list[tuple[float, float]]],
    pivot: tuple[float, float],
    dilate: int = 5,
    feather: float = 0.7,
    box_margin: int = 8,
    exclude_polygons: list[list[tuple[float, float]]] | None = None,
    exclude_dilate: int = 3,
    exclude_feather: float = 0.55,
) -> dict[str, object]:
    alpha = full.getchannel("A")
    mask = region_mask(full.size, polygons, dilate=dilate, feather=feather)
    if exclude_polygons:
        exclude_mask = region_mask(
            full.size,
            exclude_polygons,
            dilate=exclude_dilate,
            feather=exclude_feather,
        )
        mask = ImageChops.subtract(mask, exclude_mask)
    part_alpha = ImageChops.multiply(alpha, mask)
    box = alpha_bbox(part_alpha)
    box = expand_box(box, box_margin, full.width, full.height)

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


def save_mask(
    full: Image.Image,
    output_dir: Path,
    name: str,
    polygons: list[list[tuple[float, float]]],
    dilate: int = 4,
    feather: float = 0.6,
    box_margin: int = 6,
) -> dict[str, object]:
    alpha = full.getchannel("A")
    mask = region_mask(full.size, polygons, dilate=dilate, feather=feather)
    mask_alpha = ImageChops.multiply(alpha, mask)
    box = alpha_bbox(mask_alpha)
    box = expand_box(box, box_margin, full.width, full.height)

    sensor = Image.new("RGBA", full.size, (255, 255, 255, 0))
    sensor.putalpha(mask_alpha)
    sensor = sensor.crop(box)
    sensor.save(output_dir / f"{name}.png")

    return {
        "file": f"{name}.png",
        "x": box[0],
        "y": box[1],
        "width": box[2] - box[0],
        "height": box[3] - box[1],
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
    # left, flowing tail on the right. Regions intentionally overlap around
    # roots so animated pieces stay visually connected.
    tail_body_core = [
        [(0.00, 0.04), (0.38, 0.04), (0.40, 0.70), (0.22, 0.90), (0.00, 0.84)],
        [(0.16, 0.28), (0.40, 0.30), (0.41, 0.64), (0.15, 0.68)],
    ]
    fin_body_core = [
        [(0.00, 0.24), (0.22, 0.25), (0.24, 0.46), (0.08, 0.50), (0.00, 0.42)],
    ]
    body_free_polygons = [
        [(0.73, 0.09), (0.88, 0.11), (1.00, 0.25), (0.84, 0.37), (0.74, 0.35)],
        [(0.72, 0.32), (1.00, 0.31), (1.00, 0.61), (0.74, 0.59)],
        [(0.71, 0.50), (0.80, 0.53), (1.00, 0.98), (0.73, 0.88)],
        [(0.22, 0.53), (0.30, 0.52), (0.34, 0.80), (0.24, 0.82), (0.21, 0.63)],
    ]
    head_sensor_polygons = [
        [(0.00, 0.04), (0.20, 0.00), (0.32, 0.08), (0.37, 0.24), (0.35, 0.40), (0.24, 0.54), (0.08, 0.58), (0.00, 0.46)],
    ]
    part_specs = {
        "body": {
            "pivot": (0.36, 0.52),
            "dilate": 5,
            "feather": 0.8,
            "box_margin": 8,
            "exclude_polygons": body_free_polygons,
            "exclude_dilate": 1,
            "exclude_feather": 0.45,
            "polygons": [
                [(0.00, 0.04), (0.47, 0.00), (0.52, 0.23), (0.53, 0.56), (0.40, 0.82), (0.22, 0.96), (0.00, 0.90)],
                [(0.33, 0.29), (0.57, 0.33), (0.58, 0.60), (0.34, 0.65)],
                [(0.15, 0.41), (0.31, 0.41), (0.33, 0.57), (0.17, 0.60)],
                [(0.42, 0.14), (0.64, 0.18), (0.65, 0.34), (0.45, 0.36)],
                [(0.43, 0.42), (0.62, 0.44), (0.64, 0.82), (0.44, 0.84)],
                [(0.47, 0.20), (0.74, 0.23), (0.77, 0.45), (0.56, 0.48), (0.46, 0.34)],
                [(0.49, 0.32), (0.78, 0.34), (0.80, 0.71), (0.54, 0.74)],
                [(0.16, 0.34), (0.28, 0.34), (0.35, 0.52), (0.24, 0.62), (0.13, 0.54)],
            ],
        },
        "tail_upper": {
            "pivot": (0.42, 0.47),
            "dilate": 5,
            "feather": 0.8,
            "box_margin": 8,
            "exclude_polygons": tail_body_core,
            "exclude_dilate": 2,
            "polygons": [
                [(0.42, 0.04), (0.77, 0.10), (0.99, 0.27), (0.66, 0.47), (0.43, 0.48)],
                [(0.36, 0.28), (0.56, 0.31), (0.62, 0.50), (0.37, 0.50)],
            ],
        },
        "tail_mid": {
            "pivot": (0.43, 0.50),
            "dilate": 5,
            "feather": 0.85,
            "box_margin": 8,
            "exclude_polygons": tail_body_core,
            "exclude_dilate": 2,
            "polygons": [
                [(0.47, 0.31), (1.00, 0.29), (1.00, 0.63), (0.49, 0.65)],
                [(0.46, 0.42), (0.67, 0.39), (0.69, 0.58), (0.47, 0.59)],
            ],
        },
        "tail_lower": {
            "pivot": (0.41, 0.55),
            "dilate": 5,
            "feather": 0.85,
            "box_margin": 8,
            "exclude_polygons": tail_body_core,
            "exclude_dilate": 2,
            "polygons": [
                [(0.44, 0.44), (0.60, 0.47), (0.98, 0.97), (0.48, 0.84), (0.43, 0.66)],
                [(0.47, 0.56), (0.73, 0.55), (0.95, 0.79), (0.50, 0.74)],
                [(0.46, 0.47), (0.60, 0.44), (0.62, 0.60), (0.45, 0.61)],
            ],
        },
        "fin_ventral": {
            "pivot": (0.27, 0.54),
            "dilate": 4,
            "feather": 0.8,
            "box_margin": 8,
            "exclude_polygons": fin_body_core,
            "exclude_dilate": 2,
            "polygons": [
                [(0.04, 0.40), (0.28, 0.39), (0.40, 0.88), (0.16, 0.88), (0.05, 0.60)],
                [(0.12, 0.42), (0.30, 0.44), (0.36, 0.66), (0.16, 0.70)],
            ],
        },
    }

    parts = {}
    for name, spec in part_specs.items():
        parts[name] = save_part(
            full,
            output_dir,
            name,
            spec["polygons"],
            spec["pivot"],
            dilate=spec.get("dilate", 5),
            feather=spec.get("feather", 0.7),
            box_margin=spec.get("box_margin", 8),
            exclude_polygons=spec.get("exclude_polygons"),
            exclude_dilate=spec.get("exclude_dilate", 3),
            exclude_feather=spec.get("exclude_feather", 0.55),
        )

    head_sensor = save_mask(
        full,
        output_dir,
        "head_sensor",
        head_sensor_polygons,
        dilate=5,
        feather=0.55,
        box_margin=6,
    )

    rig = {
        "source": source_path.as_posix(),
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
        "headSensor": head_sensor,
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
