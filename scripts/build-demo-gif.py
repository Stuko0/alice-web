#!/usr/bin/env python3
"""Build the landing's product demo GIF.

Takes the real product screenshots that ship with the site, adds a slow
Ken Burns move, brand vignette and a caption per scene, then assembles a
looping GIF with ffmpeg's palette pipeline.

    python3 scripts/build-demo-gif.py

Outputs:
    public/img/demo/alice-demo.gif
    public/img/demo/alice-demo-poster.webp

The script is deterministic: same sources + same Pillow/ffmpeg => same asset.
It is a build-time helper, not part of the Astro build.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "img" / "demo"

WIDTH, HEIGHT = 900, 560
FPS = 8
COLORS = int(os.environ.get("DEMO_COLORS", "64"))
DITHER = os.environ.get("DEMO_DITHER", "none")
HOLD = int(os.environ.get("DEMO_HOLD", "2"))
CAPTION_H = 58
ZOOM_START, ZOOM_END = 1.0, 1.045

INK = (12, 10, 18)
TEXT = (212, 207, 199)
MUTED = (149, 141, 165)
ACCENT = (196, 90, 107)
BORDER = (45, 41, 64)


@dataclass
class Scene:
    src: Path
    eyebrow: str
    title: str
    seconds: float


SCENES = [
    Scene(ROOT / "public/img/dashboard/chat-dashboard.webp", "01", "Chat", 3.2),
    Scene(ROOT / "public/img/dashboard/admin-sessions.webp", "02", "Sessions", 2.6),
    Scene(ROOT / "public/img/kanban/01-board-overview.webp", "03", "Kanban", 2.6),
]


def load_font(size: int, weight: str = "Medium") -> ImageFont.FreeTypeFont:
    candidates = [
        Path.home() / ".fonts" / f"Inter-{weight}.ttf",
        Path.home() / ".fonts" / "Inter-Regular.ttf",
        Path("/usr/share/fonts/truetype/inter/Inter-Regular.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
    ]
    for path in candidates:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


FONT_TITLE = load_font(22, "SemiBold")
FONT_EYEBROW = load_font(12, "Medium")


def backdrop() -> Image.Image:
    """Flat ink canvas: flat areas keep the GIF palette small."""
    return Image.new("RGB", (WIDTH, HEIGHT), INK)


def ken_burns(img: Image.Image, t: float) -> Image.Image:
    """Contain the screenshot (never crop UI) and drift a slow zoom over it."""
    stage_h = HEIGHT - CAPTION_H
    zoom = ZOOM_START + (ZOOM_END - ZOOM_START) * t
    inner_w = int((WIDTH - 48) * zoom)
    inner_h = int((stage_h - 20) * zoom)
    shot = ImageOps.contain(img.convert("RGB"), (max(inner_w, 1), max(inner_h, 1)), Image.LANCZOS)
    canvas = backdrop()
    # Tiny horizontal drift keeps the move from feeling like a static zoom.
    dx = int(-10 * t)
    left = (WIDTH - shot.width) // 2 + dx
    top = (stage_h - shot.height) // 2
    canvas.paste(shot, (left, top))
    return canvas


def vignette(size: tuple[int, int]) -> Image.Image:
    w, h = size
    mask = Image.radial_gradient("L").resize((w, h), Image.BILINEAR)
    mask = mask.point(lambda v: int(((v / 255) ** 1.7) * 110))
    overlay = Image.new("RGBA", (w, h), (*INK, 0))
    overlay.putalpha(mask)
    return overlay


def draw_caption(img: Image.Image, scene: Scene) -> None:
    draw = ImageDraw.Draw(img, "RGBA")
    top = HEIGHT - CAPTION_H
    draw.rectangle((0, top, WIDTH, HEIGHT), fill=(*INK, 255))
    draw.line((0, top, WIDTH, top), fill=(*BORDER, 255), width=1)

    x = 30
    mid = top + CAPTION_H // 2
    draw.ellipse((x, mid - 3, x + 6, mid + 3), fill=ACCENT)
    x += 18
    ew = draw.textlength(scene.eyebrow, font=FONT_EYEBROW)
    draw.text((x, mid - 20), scene.eyebrow, font=FONT_EYEBROW, fill=MUTED)
    draw.text((x, mid - 4), scene.title, font=FONT_TITLE, fill=TEXT)

    brand = "alice-agent.stuko.dev"
    bw = draw.textlength(brand, font=FONT_EYEBROW)
    draw.text((WIDTH - 30 - bw, mid - 7), brand, font=FONT_EYEBROW, fill=MUTED)


def scene_frames(scene: Scene) -> list[Image.Image]:
    src = Image.open(scene.src)
    count = max(2, int(scene.seconds * FPS))
    frames = []
    for i in range(count):
        # Recompute the move every HOLD frames and reuse the result in between.
        # Duplicate frames cost almost nothing in the GIF and keep the asset small.
        if i % HOLD == 0 or not frames:
            t = i / (count - 1)
            frame = ken_burns(src, t)
            stage = frame.crop((0, 0, WIDTH, HEIGHT - CAPTION_H))
            stage = Image.alpha_composite(stage.convert("RGBA"), vignette(stage.size)).convert("RGB")
            frame.paste(stage, (0, 0))
            draw_caption(frame, scene)
            frames.append(frame)
        else:
            frames.append(frames[-1].copy())
    return frames


def blend(a: Image.Image, b: Image.Image, alpha: float) -> Image.Image:
    return Image.blend(a, b, alpha)


def fade(img: Image.Image, alpha: float) -> Image.Image:
    return Image.blend(Image.new("RGB", img.size, INK), img, alpha)


def build() -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    scenes = [(scene, scene_frames(scene)) for scene in SCENES]
    fade_len = 2

    frames: list[Image.Image] = []

    for index, (_, scene_frames_list) in enumerate(scenes):
        if index > 0:
            # Fade the previous scene to ink instead of cross-fading two UIs:
            # a double exposure makes both screenshots unreadable.
            previous = scenes[index - 1][1][-1]
            for i in range(fade_len):
                frames.append(fade(previous, 1 - (i + 1) / (fade_len + 1)))

        head = scene_frames_list[:fade_len]
        for i, frame in enumerate(head):
            frames.append(fade(frame, (i + 1) / (fade_len + 1)))
        frames.extend(scene_frames_list[fade_len:])

    # Fade the tail to ink so the loop restart is clean.
    last = frames[-1]
    for i in range(fade_len):
        frames.append(fade(last, 1 - (i + 1) / (fade_len + 1)))

    with tempfile.TemporaryDirectory(prefix="alice-demo-") as tmp:
        tmp_path = Path(tmp)
        for i, frame in enumerate(frames):
            frame.save(tmp_path / f"frame_{i:04d}.png", optimize=False)

        palette = tmp_path / "palette.png"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(FPS), "-i", str(tmp_path / "frame_%04d.png"),
                "-vf", f"palettegen=max_colors={COLORS}:stats_mode=diff",
                str(palette),
            ],
            check=True,
        )

        gif_path = OUT_DIR / "alice-demo.gif"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(FPS), "-i", str(tmp_path / "frame_%04d.png"),
                "-i", str(palette),
                "-lavfi", f"paletteuse=dither={DITHER}:diff_mode=rectangle",
                "-loop", "0",
                str(gif_path),
            ],
            check=True,
        )

    # Poster: first frame with the chat scene at rest (no fade).
    poster = ken_burns(Image.open(SCENES[0].src), 0.15)
    stage = poster.crop((0, 0, WIDTH, HEIGHT - CAPTION_H))
    stage = Image.alpha_composite(stage.convert("RGBA"), vignette(stage.size)).convert("RGB")
    poster.paste(stage, (0, 0))
    draw_caption(poster, SCENES[0])
    poster.save(OUT_DIR / "alice-demo-poster.webp", "WEBP", quality=84, method=6)

    size_mb = gif_path.stat().st_size / 1e6
    print(f"frames={len(frames)} fps={FPS} size={size_mb:.2f} MB -> {gif_path.relative_to(ROOT)}")
    if size_mb > 2.5:
        print("warning: GIF is over 2.5 MB; lower COLORS or WIDTH in this script", file=sys.stderr)
    return gif_path


if __name__ == "__main__":
    if not shutil.which("ffmpeg"):
        raise SystemExit("ffmpeg is required")
    build()
