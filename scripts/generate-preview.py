"""Generates assets/preview.png — the 1200x630 App Directory / feed thumbnail.
Requires Pillow (pip install pillow) and macOS system fonts (Arial, Courier New).
Run from the repo root: python3 scripts/generate-preview.py
"""

import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
NAVY = (15, 17, 23)
SURFACE = (30, 33, 48)
BORDER = (42, 47, 69)
AMBER = (245, 166, 35)
WHITE = (255, 255, 255)
GRAY = (156, 163, 175)
GRAY_DIM = (107, 114, 128)

FONT_DIR = "/System/Library/Fonts/Supplemental"
arial_bold = lambda sz: ImageFont.truetype(f"{FONT_DIR}/Arial Bold.ttf", sz)
arial = lambda sz: ImageFont.truetype(f"{FONT_DIR}/Arial.ttf", sz)
courier_bold = lambda sz: ImageFont.truetype(f"{FONT_DIR}/Courier New Bold.ttf", sz)

img = Image.new("RGB", (W, H), NAVY)
draw = ImageDraw.Draw(img)


def centered_text(y, text, font, fill, letter_spacing=0):
    if letter_spacing:
        widths = [draw.textlength(c, font=font) for c in text]
        total = sum(widths) + letter_spacing * (len(text) - 1)
        x = (W - total) / 2
        for c, w in zip(text, widths):
            draw.text((x, y), c, font=font, fill=fill)
            x += w + letter_spacing
        return
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text(((W - tw) / 2, y), text, font=font, fill=fill)


centered_text(118, "DAILY MATH PUZZLE", arial_bold(22), GRAY_DIM, letter_spacing=8)

f_title = arial_bold(96)
part1, part2 = "Four ", "Fours"
w1 = draw.textlength(part1, font=f_title)
w2 = draw.textlength(part2, font=f_title)
title_y = 178
x = (W - (w1 + w2)) / 2
draw.text((x, title_y), part1, font=f_title, fill=WHITE)
draw.text((x + w1, title_y), part2, font=f_title, fill=AMBER)

centered_text(330, "Build today's target using exactly four 4s", arial(30), GRAY)

box_w, box_h = 220, 150
cta_w, cta_h = 272, 88
gap = 28
row_w = box_w + gap + cta_w
row_x = (W - row_w) / 2
row_y = 430

box_x0, box_y0 = row_x, row_y
box_x1, box_y1 = box_x0 + box_w, box_y0 + box_h
draw.rounded_rectangle([box_x0, box_y0, box_x1, box_y1], radius=24, fill=SURFACE, outline=BORDER, width=2)

label_font = arial_bold(17)
label = "TARGET"
ls = 3
widths = [draw.textlength(c, font=label_font) for c in label]
total = sum(widths) + ls * (len(label) - 1)
lx = box_x0 + (box_w - total) / 2
ly = box_y0 + 28
for c, w in zip(label, widths):
    draw.text((lx, ly), c, font=label_font, fill=GRAY_DIM)
    lx += w + ls

value_font = courier_bold(64)
value = "??"
vb = draw.textbbox((0, 0), value, font=value_font)
vw = vb[2] - vb[0]
draw.text((box_x0 + (box_w - vw) / 2, box_y0 + 68 - vb[1]), value, font=value_font, fill=AMBER)

cta_x0 = box_x1 + gap
cta_y0 = row_y + (box_h - cta_h) / 2
cta_x1 = cta_x0 + cta_w
cta_y1 = cta_y0 + cta_h
draw.rounded_rectangle([cta_x0, cta_y0, cta_x1, cta_y1], radius=18, fill=AMBER)

cta_font = arial_bold(30)
cta_text = "Tap to Play"
cb = draw.textbbox((0, 0), cta_text, font=cta_font)
cw = cb[2] - cb[0]
ch = cb[3] - cb[1]
draw.text((cta_x0 + (cta_w - cw) / 2, cta_y0 + (cta_h - ch) / 2 - cb[1]), cta_text, font=cta_font, fill=NAVY)

out_path = os.path.join(os.path.dirname(__file__), "..", "assets", "preview.png")
img.save(out_path)
print(f"saved {out_path} {img.size}")
