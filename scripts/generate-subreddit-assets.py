"""Generates the r/FourFours community icon and banner.
Requires Pillow (pip install pillow) and macOS system fonts (Arial, Courier New).
Run from the repo root: python3 scripts/generate-subreddit-assets.py

Reddit spec (2026): icon 256x256 square PNG, desktop banner ~1920x384.
"""

import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

NAVY = (15, 17, 23)
AMBER = (245, 166, 35)
WHITE = (255, 255, 255)
GRAY = (156, 163, 175)
GRAY_DIM = (107, 114, 128)

FONT_DIR = "/System/Library/Fonts/Supplemental"
arial_bold = lambda sz: ImageFont.truetype(f"{FONT_DIR}/Arial Bold.ttf", sz)
arial = lambda sz: ImageFont.truetype(f"{FONT_DIR}/Arial.ttf", sz)
courier_bold = lambda sz: ImageFont.truetype(f"{FONT_DIR}/Courier New Bold.ttf", sz)

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "assets")


def centered_text(draw, cx, y, text, font, fill, letter_spacing=0):
    if letter_spacing:
        widths = [draw.textlength(c, font=font) for c in text]
        total = sum(widths) + letter_spacing * (len(text) - 1)
        x = cx - total / 2
        for c, w in zip(text, widths):
            draw.text((x, y), c, font=font, fill=fill)
            x += w + letter_spacing
        return
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text((cx - tw / 2, y), text, font=font, fill=fill)


def make_icon():
    size = 256
    img = Image.new("RGB", (size, size), NAVY)

    # soft amber glow, upper-left
    glow = Image.new("RGB", (size, size), NAVY)
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse([-60, -60, 160, 160], fill=(60, 45, 15))
    glow = glow.filter(ImageFilter.GaussianBlur(50))
    img = Image.blend(img, glow, 0.5)

    draw = ImageDraw.Draw(img)
    font = courier_bold(180)
    bbox = draw.textbbox((0, 0), "4", font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((size / 2 - tw / 2 - bbox[0], size / 2 - th / 2 - bbox[1]), "4", font=font, fill=AMBER)

    img.save(os.path.join(OUT_DIR, "subreddit-icon.png"))
    print("saved subreddit-icon.png", img.size)


def make_banner():
    w, h = 1920, 384
    img = Image.new("RGB", (w, h), NAVY)
    draw = ImageDraw.Draw(img)

    # faint tiled "4" watermark pattern
    tile_font = courier_bold(40)
    for ty in range(-20, h + 40, 70):
        for tx in range(-20, w + 40, 90):
            draw.text((tx, ty), "4", font=tile_font, fill=(24, 26, 34))

    cx = w / 2

    # kicker
    centered_text(draw, cx, 96, "DAILY MATH PUZZLE", arial_bold(20), GRAY_DIM, letter_spacing=8)

    # wordmark: "Four" white + "Fours" amber
    f_title = arial_bold(96)
    part1, part2 = "Four ", "Fours"
    w1 = draw.textlength(part1, font=f_title)
    w2 = draw.textlength(part2, font=f_title)
    x = cx - (w1 + w2) / 2
    y = 140
    draw.text((x, y), part1, font=f_title, fill=WHITE)
    draw.text((x + w1, y), part2, font=f_title, fill=AMBER)

    # subtitle
    centered_text(draw, cx, 268, "Build today's target using exactly four 4s", arial(28), GRAY)

    img.save(os.path.join(OUT_DIR, "subreddit-banner.png"))
    print("saved subreddit-banner.png", img.size)


make_icon()
make_banner()
