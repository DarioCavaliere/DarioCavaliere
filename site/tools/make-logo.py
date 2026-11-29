# NOTE: the site now uses the hand-made logos in assets/logo-daddolo-{navy,lime,pink,purple}.png; this script only
# writes "generated" copies (and the hat used for the square icons), so it never overwrites them.
"""Daddolo wordmark: the original chef hat over "Daddolo" set in Modak (the font of the original logo).
Writes assets/logo-daddolo-<colour>.png for lime (site), ink and white. Usage: python3 site/tools/make-logo.py"""
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
NAME = "Daddolo"
src = Image.open(os.path.join(ROOT, "assets", "logo-artboard-6-original.png")).convert("RGBA")
src = src.crop(src.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())
# keep only the hat: top part of the old logo, leaving out the "D" and the ascender of the "d"
hat = Image.new("RGBA", src.size, (0, 0, 0, 0))
px, hp = src.load(), hat.load()
W, H = src.size
for y in range(min(H, 700)):
    for x in range(330, min(W, 1140)):
        if (y < 640 or x > 472) and (x < 1110 or y < 590):
            hp[x, y] = px[x, y]
hat = hat.crop(hat.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox())

def make(colour, path):
    f = ImageFont.truetype(os.path.join(ROOT, "site", "tools", "fonts", "Modak-Regular.ttf"), 560)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    l, t, r, b = tmp.textbbox((0, 0), NAME, font=f)
    tw, th = r - l, b - t
    # hat at the same size relative to the letters as in the original logo, sitting over the first "d"
    hs = th * 1.05 / hat.height
    h2 = hat.resize((round(hat.width * hs), round(hat.height * hs)), Image.LANCZOS)
    overlap = round(th * 0.12)
    hx = round(tw * 0.18)
    cw, ch = max(tw, hx + h2.width) + 20, h2.height + th - overlap + 20
    out = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(out)
    d.text((10 - l, 10 + h2.height - overlap - t), NAME, font=f, fill=colour)
    tint = Image.new("RGBA", h2.size, colour); tint.putalpha(h2.getchannel("A"))
    out.alpha_composite(tint, (10 + hx, 10))
    out = out.crop(out.getchannel("A").getbbox())
    out.save(path, optimize=True)
    return out

for name, col in [("lime", "#d8f26e"), ("navy", "#1f1a33"), ("purple", "#a48cf4"), ("ink", "#161616"), ("white", "#ffffff")]:
    make(col, os.path.join(ROOT, "assets", f"logo-daddolo-generated-{name}.png"))
# the hat alone, for small square icons
tint = Image.new("RGBA", hat.size, "#d8f26e"); tint.putalpha(hat.getchannel("A")); tint.save(os.path.join(ROOT, "assets", "logo-daddolo-hat-lime.png"), optimize=True)
print("logos written")
