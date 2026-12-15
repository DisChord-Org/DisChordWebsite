import os
import random
from PIL import Image, ImageDraw, ImageFont

# Banners of the website (1200x630) for when a link is shared: python scripts/generate-og.py
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = f"{ROOT}/public/fonts/monocraft/Monocraft.ttf"
OUT = f"{ROOT}/public/og"
os.makedirs(OUT, exist_ok=True)

W, H = 1200, 630
BG = (11, 14, 20)
BG_SOFT = (16, 20, 28)
PANEL = (14, 17, 23)
LINE = (48, 54, 61)
ACCENT = (88, 101, 242)
LIGHT = (137, 146, 245)
FG = (244, 244, 241)
MUTED = (139, 145, 156)
GREEN = (152, 195, 121)
YELLOW = (229, 192, 123)
ORANGE = (209, 154, 102)
RED = (224, 108, 117)
DARK = (58, 66, 86)
K = (5, 6, 10)

GHOST = [
    "...KKKKKK...",
    "..KWWWWWWK..",
    ".KWWWWWWWWK.",
    "KWWWWWWWWWWK",
    "KWWKWWWWKWWK",
    "KWWKWWWWKWWK",
    "KWWWWWWWWWWK",
    "KWWWWKKWWWWK",
    "KWWWWWWWWWGK",
    "KWWWWWWWWGGK",
    "KWWWWWWWGGGK",
    "KWWWWWWWWGGK",
    "KWWKKWWKKWGK",
    ".KK..KK..KK.",
]
GHOST_PAL = {"K": K, "W": FG, "G": (201, 203, 214)}

ORB = [
    "...KKKKKK...",
]


def font(size):
    return ImageFont.truetype(FONT, size)


def new():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.fontmode = "1"  # no smoothing: it is pixel art
    return img, d


def sprite(d, grid, pal, x, y, scale):
    for j, row in enumerate(grid):
        for i, ch in enumerate(row):
            if ch in pal:
                d.rectangle([x + i * scale, y + j * scale, x + (i + 1) * scale - 1, y + (j + 1) * scale - 1], fill=pal[ch])


def orb(d, x, y, color, scale):
    base = color
    hi = tuple(min(255, int(c + (255 - c) * 0.5)) for c in color)
    sh = tuple(int(c * 0.65) for c in color)
    grid = [
        "...KKKK...",
        "..KHHBBK..",
        ".KHHBBBBK.",
        "KHHBBBBBBK",
        "KHBBBBBBBK",
        "KBBBBBBBSK",
        "KBBBBBBSSK",
        ".KBBBBSSK.",
        "..KSSSSK..",
        "...KKKK...",
    ]
    sprite(d, grid, {"K": K, "B": base, "H": hi, "S": sh}, x, y, scale)


def stars(d, seed, count, area):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = area
    for _ in range(count):
        x = rnd.randrange(x0, x1) // 8 * 8
        y = rnd.randrange(y0, y1) // 8 * 8
        c = rnd.choice([(44, 50, 62), (60, 68, 84), (88, 98, 120)])
        d.rectangle([x, y, x + 7, y + 7], fill=c)


def wordmark(d, x, y, size):
    f = font(size)
    d.text((x, y), "Dis", font=f, fill=FG)
    off = d.textlength("Dis", font=f)
    d.text((x + off, y), "Chord", font=f, fill=LIGHT)
    return off + d.textlength("Chord", font=f)


def ground(d, y):
    d.rectangle([0, y, W, y + 7], fill=LINE)
    rnd = random.Random(7)
    for row, yy in enumerate((y + 32, y + 64, y + 96)):
        x = rnd.randrange(0, 120)
        while x < W:
            w = rnd.choice([48, 72, 96, 120])
            d.rectangle([x, yy, x + w, yy + 7], fill=(36, 42, 54))
            x += w + rnd.choice([40, 72, 104])


# ------------------------------------------------------------------ home
img, d = new()
stars(d, 3, 40, (0, 0, W, 330))

# the sun: a pixel half circle on the ground, with its rays
cx, base = 600, 470
rows = 20
for r in range(rows):
    half = int(((rows * rows) - (rows - 1 - r) ** 2) ** 0.5 * 8) // 8 * 8
    shade = LIGHT if r < 5 else ACCENT
    d.rectangle([cx - half, base - (rows - r) * 8, cx + half, base - (rows - r) * 8 + 7], fill=shade)
for i in range(3):
    d.rectangle([cx - 200 - i * 24, base - 44 + i * 8, cx - 168 - i * 24, base - 37 + i * 8], fill=(60, 70, 130))
    d.rectangle([cx + 168 + i * 24, base - 44 + i * 8, cx + 200 + i * 24, base - 37 + i * 8], fill=(60, 70, 130))

ground(d, 480)

wf = 130
tw = d.textlength("DisChord", font=font(wf))
wordmark(d, (W - tw) / 2, 78, wf)
tag = "Crea bots de Discord escribiendo casi como hablas."
tf = font(30)
d.text(((W - d.textlength(tag, font=tf)) / 2, 262), tag, font=tf, fill=MUTED)

sprite(d, GHOST, GHOST_PAL, 120, 480 - 14 * 8 + 8, 8)
img.save(f"{OUT}/home.png", optimize=True)

# ------------------------------------------------------------------ docs
img, d = new()
# dotted background of the page
for gx in range(0, W, 48):
    for gy in range(0, H, 48):
        d.rectangle([gx, gy, gx + 3, gy + 3], fill=(20, 25, 34))

wordmark(d, 64, 56, 40)
d.text((64, 158), "Documentación", font=font(60), fill=FG)
d.text((64, 258), "Aprende DisChord desde cero,", font=font(30), fill=MUTED)
d.text((64, 300), "paso a paso, charlando.", font=font(30), fill=MUTED)

# levels, from the easy to the expert
d.text((64, 420), "de sencillo a experto", font=font(24), fill=MUTED)
x = 64
for color in (GREEN, YELLOW, ORANGE, RED, DARK):
    orb(d, x, 466, color, 6)
    x += 78

# the conversation
px, py, pw, ph = 640, 70, 496, 490
d.rectangle([px + 6, py + 6, px + pw + 5, py + ph + 5], fill=(5, 7, 11))
d.rectangle([px, py, px + pw, py + ph], fill=PANEL, outline=LINE, width=4)
# the bar of the window
d.rectangle([px, py, px + pw, py + 44], fill=BG_SOFT)
d.rectangle([px, py + 44, px + pw, py + 47], fill=LINE)
for i, c in enumerate((LINE, LINE, ACCENT)):
    d.rectangle([px + 20 + i * 24, py + 16, px + 33 + i * 24, py + 29], fill=c)
d.text((px + 100, py + 12), "tipos-en-variables", font=font(20), fill=MUTED)


def message(y, name, color, avatar):
    # the avatar
    if avatar == "ghost":
        d.rectangle([px + 28, y, px + 83, y + 55], fill=BG_SOFT, outline=LINE, width=3)
        sprite(d, GHOST, GHOST_PAL, px + 38, y + 4, 3)
    else:
        d.rectangle([px + 28, y, px + 83, y + 55], fill=(52, 40, 78), outline=LINE, width=3)
        d.rectangle([px + 40, y + 12, px + 71, y + 43], fill=(190, 160, 220))
    d.text((px + 100, y), name, font=font(22), fill=color)


message(py + 76, "ether", LIGHT, "ether")
d.rectangle([px + 100, py + 112, px + 440, py + 124], fill=(70, 76, 90))
d.rectangle([px + 100, py + 136, px + 400, py + 148], fill=(70, 76, 90))

# a code window inside the chat
cy = py + 172
d.rectangle([px + 100, cy, px + pw - 28, cy + 130], fill=BG, outline=LINE, width=3)
d.rectangle([px + 100, cy, px + pw - 28, cy + 30], fill=BG_SOFT)
for i, c in enumerate((LINE, LINE, ACCENT)):
    d.rectangle([px + 114 + i * 18, cy + 10, px + 124 + i * 18, cy + 20], fill=c)
cf = font(18)
d.text((px + 116, cy + 44), "var", font=cf, fill=(198, 120, 221))
d.text((px + 116 + d.textlength("var ", font=cf), cy + 44), "edad", font=cf, fill=FG)
x2 = px + 116 + d.textlength("var edad ", font=cf)
d.text((x2, cy + 44), "tipo", font=cf, fill=(224, 108, 117))
x3 = x2 + d.textlength("tipo ", font=cf)
d.text((x3, cy + 44), "numero", font=cf, fill=(97, 175, 239))
x4 = x3 + d.textlength("numero ", font=cf)
d.text((x4, cy + 44), "es", font=cf, fill=(198, 120, 221))
d.text((x4 + d.textlength("es ", font=cf), cy + 44), "5", font=cf, fill=(209, 154, 102))
d.text((px + 116, cy + 82), "consola.imprimir(tipo edad)", font=cf, fill=(152, 195, 121))

message(py + 330, "Chordi", LIGHT, "ghost")
d.rectangle([px + 100, py + 366, px + 360, py + 378], fill=(70, 76, 90))
d.rectangle([px + 100, py + 390, px + 300, py + 402], fill=(70, 76, 90))

img.save(f"{OUT}/docs.png", optimize=True)
print("ok", os.listdir(OUT))
