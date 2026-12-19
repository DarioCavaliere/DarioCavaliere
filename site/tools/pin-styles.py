"""Two newer Pinterest pin designs in Daddolo's style (1000x1500). Imported by make-pins.py; run directly to make samples:
   python3 site/tools/pin-styles.py <out-folder> <recipe-id> [<recipe-id> ...]

 "band":    photo on top, a bold coloured band with the dish name and facts, a close-up of the same photo below.
 "overlay": full-bleed photo with a cream card at the bottom (dish name, facts, website) and the logo on top.
 "illus":   the recipe card (photo, title, steps, ingredients, tip) on the kitchen's watercolour illustration; used for img/pins-card.
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FONTS = os.path.join(ROOT, "site", "tools", "fonts")
W, H = 1000, 1500
PURPLE, CREAM, INK, LIME, ORANGE, PINK, SKY, CORAL, NAVY = "#a48cf4", "#fffdf8", "#161616", "#d8f26e", "#ffc27a", "#f6b2ef", "#a6d6f5", "#f2765c", "#1f1a33"
BAND = {"Italian": ORANGE, "Japanese": PINK, "Mexican": CORAL, "Indian": LIME, "Middle Eastern": SKY}

def font(name, size, var=None):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    if var: f.set_variation_by_name(var)
    return f
def display(size): return font("Unbounded[wght].ttf", size, b"ExtraBold")

def wrap(d, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines
def fit_title(d, text, width, max_lines, start, smallest):
    size = start
    while True:
        f = display(size); lines = wrap(d, text, f, width)
        if len(lines) <= max_lines or size <= smallest: return f, lines, size
        size -= 4
def fmt_time(m):
    m = int(m or 0)
    if m < 60: return f"{m} min"
    h, r = divmod(m, 60); return f"{h} h {r} min" if r else f"{h} h"
def rounded(size, r):
    m = Image.new("L", size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], r, fill=255); return m
def eyebrow(r):
    k = r.get("kitchen") or ""
    if r.get("category") in ("Desserts", "Baking"): return "Easy dessert" if r["category"] == "Desserts" else "Easy bake"
    return f"Easy {k.lower()} recipe" if k else ("Easy vegetarian recipe" if r.get("vegetarian") else "Easy recipe")
def facts(r):
    out = [fmt_time(r["time"])]
    if r.get("ingredients") and r["ingredients"] <= 6: out.append(f"{r['ingredients']} ingredients")
    else: out.append(f"Serves {r['serves']}")
    if r.get("kcal"): out.append(f"≈ {r['kcal']} kcal")
    return out
def chip(d, x, y, text, f, fill, outline=INK):
    w = d.textlength(text, font=f) + 44
    d.rounded_rectangle([x, y, x + w, y + 54], 27, fill=fill, outline=outline, width=4)
    d.text((x + 22, y + 8), text, font=f, fill=INK)
    return w
def chips_row(d, items, y, f, fill):
    widths = [d.textlength(t, font=f) + 44 for t in items]; gap = 14
    x = (W - (sum(widths) + gap * (len(items) - 1))) / 2
    for t, w in zip(items, widths): chip(d, x, y, t, f, fill); x += w + gap

def style_band(r, photo, logo):
    im = Image.new("RGB", (W, H), PURPLE); d = ImageDraw.Draw(im)
    band = BAND.get(r.get("kitchen"), LIME if r.get("category") not in ("Desserts", "Baking") else PINK)
    top_h, band_h = 640, 470
    im.paste(ImageOps.fit(photo, (W, top_h), Image.LANCZOS, centering=(.5, .5)), (0, 0))
    # close-up: the centre of the same photo, enlarged, for the bottom strip
    pw, ph = photo.size; crop = photo.crop((int(pw * .2), int(ph * .18), int(pw * .8), int(ph * .82)))
    bottom_y = top_h + band_h; im.paste(ImageOps.fit(crop, (W, H - bottom_y), Image.LANCZOS, centering=(.5, .45)), (0, bottom_y))
    d.rectangle([0, top_h, W, bottom_y], fill=band)
    d.line([0, top_h, W, top_h], fill=INK, width=6); d.line([0, bottom_y, W, bottom_y], fill=INK, width=6)
    ef = font("Poppins-SemiBold.ttf", 28); e = eyebrow(r).upper()
    sp = " ".join(e)  # letter-spaced eyebrow
    d.text(((W - d.textlength(sp, font=ef)) / 2, top_h + 46), sp, font=ef, fill=INK)
    # the title fills the space between the eyebrow and the chips, shrinking until it fits
    area_top, area_bot = top_h + 92, bottom_y - 112
    size = 92
    while True:
        tf, lines, size = fit_title(d, r["title"], W - 120, 3, size, 44); lh = int(size * 1.1)
        if len(lines) * lh <= area_bot - area_top or size <= 44: break
        size -= 4
    y = area_top + (area_bot - area_top - len(lines) * lh) / 2 - size * .08
    for ln in lines:
        d.text(((W - d.textlength(ln, font=tf)) / 2, y), ln, font=tf, fill=INK); y += lh
    chips_row(d, facts(r), bottom_y - 96, font("Poppins-SemiBold.ttf", 28), CREAM)
    # logo badge and website on the close-up
    lg = logo.copy(); lg.thumbnail((250, 96), Image.LANCZOS)
    bw, bh = lg.width + 60, lg.height + 36; bx, by = 40, H - bh - 40
    d.rounded_rectangle([bx, by, bx + bw, by + bh], 30, fill=PURPLE, outline=INK, width=5); im.paste(lg, (bx + 30, by + 18), lg)
    pf = font("Poppins-SemiBold.ttf", 30); url = "daddolo.com"; uw = d.textlength(url, font=pf) + 56
    d.rounded_rectangle([W - uw - 40, by + bh / 2 - 31, W - 40, by + bh / 2 + 31], 31, fill=LIME, outline=INK, width=5)
    d.text((W - uw - 40 + 28, by + bh / 2 - 21), url, font=pf, fill=INK)
    return im

def style_overlay(r, photo, logo):
    im = ImageOps.fit(photo, (W, H), Image.LANCZOS, centering=(.5, .42)).convert("RGB"); d = ImageDraw.Draw(im)
    # soft shade at the top so the logo reads on any photo
    shade = Image.new("L", (1, 340)); shade.putdata([int(150 * (1 - y / 340) ** 1.6) for y in range(340)]); shade = shade.resize((W, 340))
    im.paste(Image.new("RGB", (W, 340), NAVY), (0, 0), shade)
    lg = logo.copy(); lg.thumbnail((330, 130), Image.LANCZOS); im.paste(lg, ((W - lg.width) // 2, 50), lg)
    tagf = font("Poppins-Medium.ttf", 28); t = "Food for every mood"
    d.text(((W - d.textlength(t, font=tagf)) / 2, 50 + lg.height + 6), t, font=tagf, fill=LIME)
    cx0, cx1, cy1 = 50, W - 50, H - 60
    tf, lines, size = fit_title(d, r["title"], cx1 - cx0 - 110, 3, 80, 46); lh = int(size * 1.12)
    card_h = 70 + 34 + len(lines) * lh + 30 + 54 + 34 + 58 + 60
    cy0 = cy1 - card_h
    d.rounded_rectangle([cx0 + 10, cy0 + 12, cx1 + 10, cy1 + 12], 56, fill=INK)   # chunky offset shadow
    d.rounded_rectangle([cx0, cy0, cx1, cy1], 56, fill=CREAM, outline=INK, width=6)
    ef = font("Poppins-SemiBold.ttf", 26); sp = " ".join(eyebrow(r).upper())
    y = cy0 + 54; d.text(((W - d.textlength(sp, font=ef)) / 2, y), sp, font=ef, fill="#3b3346"); y += 50
    for ln in lines:
        d.text(((W - d.textlength(ln, font=tf)) / 2, y), ln, font=tf, fill=INK); y += lh
    y += 26; chips_row(d, facts(r), y, font("Poppins-SemiBold.ttf", 27), BAND.get(r.get("kitchen"), LIME))
    y += 54 + 34
    pf = font("Poppins-SemiBold.ttf", 30); url = "Full recipe on daddolo.com"
    d.text(((W - d.textlength(url, font=pf)) / 2, y + 8), url, font=pf, fill=INK)
    return im

import re
def short_step(text, limit=62):
    """A short version of a method step for the card: its first sentence, cut at a natural break if it's long."""
    t = re.split(r"(?<=[.!?])\s", text.strip())[0].rstrip(".!?:; ")
    if len(t) > limit:
        cuts = [m.start() for m in re.finditer(r",\s| until | so | and then | then |: |; | while ", t) if 18 <= m.start() <= limit]
        t = t[:cuts[-1]] if cuts else t[:limit].rsplit(" ", 1)[0] + "…"
    return t.rstrip(",;: ")
def fit_step(d, text, f, width, max_lines=2):
    t = re.split(r"(?<=[.!?])\s", text.strip())[0].rstrip(".!?:; ")
    if len(wrap(d, t, f, width)) <= max_lines: return wrap(d, t, f, width)
    cuts = sorted({m.start() for m in re.finditer(r",\s| until | so | and then | then |: |; | while | and | with | for | in a | over | about | into ", t) if m.start() >= 14}, reverse=True)
    for c in cuts:
        lines = wrap(d, t[:c].rstrip(",;: "), f, width)
        if len(lines) <= max_lines: return lines
    words = t.split(); out = ""
    for w in words:
        if len(wrap(d, (out + " " + w).strip() + "…", f, width)) > max_lines: break
        out = (out + " " + w).strip()
    return wrap(d, out.rstrip(",;: ") + "…", f, width)
def short_tip(r):
    keep = (r.get("keep") or "").strip()
    sents = [x for x in re.split(r"(?<=[.!?])\s", keep) if x]
    for x in sents:   # prefer the practical "keeps in the fridge…" sentence
        if re.search(r"keep|fridge|freez|store", x, re.I) and len(x) <= 110: return x.rstrip(".")
    return (sents[0] if sents else "Read the method through once before you start").rstrip(".")[:110]

def ellipsize(d, text, f, width):
    if d.textlength(text, font=f) <= width: return text
    while text and d.textlength(text + "…", font=f) > width: text = text[:-1]
    return text.rstrip(" ,") + "…"

def style_card(r, photo, logo):
    im = Image.new("RGB", (W, H), PURPLE); d = ImageDraw.Draw(im)
    M = 34
    d.rounded_rectangle([M + 8, M + 10, W - M + 8, H - M + 10], 54, fill=INK)            # chunky offset shadow
    d.rounded_rectangle([M, M, W - M, H - M], 54, fill=CREAM, outline=INK, width=6)
    # photo, top left
    px0, py0, pw, ph = M + 34, M + 34, 450, 520
    d.rounded_rectangle([px0 - 5, py0 - 5, px0 + pw + 4, py0 + ph + 4], 44, fill=INK)
    im.paste(ImageOps.fit(photo, (pw, ph), Image.LANCZOS, centering=(.5, .5)), (px0, py0), rounded((pw, ph), 40))
    # title, top right, stacked and as big as fits
    tx0, tx1 = px0 + pw + 34, W - M - 34; tw = tx1 - tx0
    ef = font("Poppins-SemiBold.ttf", 22); sp = " ".join(eyebrow(r).upper())
    if d.textlength(sp, font=ef) > tw: sp = " ".join(eyebrow(r).upper().replace("EASY ", ""))   # "Middle Eastern recipe" instead of cutting it off
    sp = ellipsize(d, sp, ef, tw); d.text((tx0, py0 + 6), sp, font=ef, fill="#3b3346")
    title = r["title"].upper() if len(r["title"]) <= 22 else r["title"]
    size = 78
    while True:
        tf = display(size); lines = wrap(d, title, tf, tw)
        if (len(lines) <= 5 and len(lines) * size * 1.08 <= 300 and all(d.textlength(l, font=tf) <= tw for l in lines)) or size <= 30: break
        size -= 2
    y = py0 + 50; lh = int(size * 1.08)
    for ln in lines: d.text((tx0, y), ln, font=tf, fill=INK); y += lh
    # facts: time, servings, calories as stacked chips
    y = max(y + 22, py0 + 330)
    ff = font("Poppins-SemiBold.ttf", 25)
    for label, fill in [(f"⏱  {fmt_time(r['time'])}", ORANGE), (f"Serves {r['serves']}", LIME)] + ([(f"≈ {r['kcal']} kcal / serving", PINK)] if r.get("kcal") else []):
        label = label.replace("⏱  ", "")
        w = min(tw, d.textlength(label, font=ff) + 40)
        d.rounded_rectangle([tx0, y, tx0 + w, y + 50], 25, fill=fill, outline=INK, width=4)
        d.text((tx0 + 20, y + 8), label, font=ff, fill=INK); y += 62
    # two columns: how to make it, ingredients
    cy = py0 + ph + 40
    colw = (W - 2 * M - 34 * 2 - 30) // 2
    lx, rx = M + 34, M + 34 + colw + 30
    hf = font("Unbounded[wght].ttf", 26, b"ExtraBold")
    def header(x, text, fill):
        w = d.textlength(text, font=hf) + 44
        d.rounded_rectangle([x, cy, x + w, cy + 52], 26, fill=fill, outline=INK, width=4); d.text((x + 22, cy + 9), text, font=hf, fill=INK)
    header(lx, "How to make it", LIME); header(rx, "Ingredients", ORANGE)
    bf = font("Poppins-Medium.ttf", 27); nf = font("Poppins-SemiBold.ttf", 23)
    tipf = font("Poppins-Medium.ttf", 25)
    tip = wrap(d, short_tip(r), tipf, W - M - 34 - (M + 34) - 120)[:2]
    tip_h = 34 + len(tip) * 34
    col_top, col_bot = cy + 80, H - M - 140 - tip_h - 24
    # steps
    y = col_top; steps = r.get("steps") or []
    for i, st in enumerate(steps[:7]):
        lines = fit_step(d, st, bf, colw - 52)
        need = len(lines) * 36 + 18
        if y + need > col_bot: break
        d.ellipse([lx, y + 2, lx + 38, y + 40], fill=INK); n = str(i + 1)
        d.text((lx + 19 - d.textlength(n, font=nf) / 2, y + 6), n, font=nf, fill=CREAM)
        for k, ln in enumerate(lines): d.text((lx + 52, y + k * 36), ln, font=bf, fill=INK)
        y += need
    # ingredients with tick boxes
    y = col_top; ings = r.get("ing") or []; shown = 0
    for ing in ings:
        if y + 44 > col_bot - (40 if len(ings) > shown + 1 else 0): break
        d.rounded_rectangle([rx, y + 6, rx + 27, y + 33], 7, outline=INK, width=3)
        txt = ing if d.textlength(ing, font=bf) <= colw - 44 else re.split(r",\s|\s\(", ing)[0]   # drop "finely grated", "(about 2)" etc. when long
        d.text((rx + 42, y), ellipsize(d, txt, bf, colw - 44), font=bf, fill=INK); y += 44; shown += 1
    if shown < len(ings): d.text((rx + 42, y), f"+ {len(ings) - shown} more on daddolo.com", font=font("Poppins-Medium.ttf", 23), fill="#3b3346")
    # tip box
    ty1 = H - M - 128; ty0 = ty1 - tip_h
    d.rounded_rectangle([lx, ty0, W - M - 34, ty1], 26, fill=SKY, outline=INK, width=4)
    tf2 = font("Unbounded[wght].ttf", 24, b"ExtraBold"); d.text((lx + 24, ty0 + 18), "TIP", font=tf2, fill=INK)
    for k, ln in enumerate(tip): d.text((lx + 100, ty0 + 17 + k * 34), ln, font=tipf, fill=INK)
    # footer: logo and website
    fy = H - M - 92
    lg = Image.open(os.path.join(ROOT, "assets", "logo-daddolo-navy.png")).convert("RGBA"); lg = lg.crop(lg.getbbox()); lg.thumbnail((200, 60), Image.LANCZOS)
    tg = font("Poppins-Medium.ttf", 21); tgw = d.textlength("Food for every mood", font=tg); bw = max(lg.width, tgw)
    im.paste(lg, (int(lx + 6 + (bw - lg.width) / 2), fy - 10), lg)
    d.text((lx + 6 + (bw - tgw) / 2, fy - 10 + lg.height + 3), "Food for every mood", font=tg, fill=NAVY)
    pf = font("Poppins-SemiBold.ttf", 27); url = "Full recipe on daddolo.com"; uw = d.textlength(url, font=pf) + 50
    d.rounded_rectangle([W - M - 34 - uw, fy + 8, W - M - 34, fy + 62], 27, fill=LIME, outline=INK, width=4)
    d.text((W - M - 34 - uw + 25, fy + 17), url, font=pf, fill=INK)
    return im

ART = os.path.join(ROOT, "site", "tools", "card-art")
ART_FOR = {"Italian": "italian", "Japanese": "japanese", "Mexican": "mexican", "Indian": "indian", "Middle Eastern": "middle-eastern"}
def style_illus(r, photo, logo=None, h=H, ph=400, drop=0, chip_h=48, chip_gap=12):
    """Recipe card on the illustration style: the kitchen's watercolour band along the bottom (site/tools/card-art).
    h, ph, drop: page height, photo height and how far the art band sits below the bottom edge (4:5 Instagram uses a shorter layout)."""
    H_ = h
    art = Image.open(os.path.join(ART, ART_FOR.get(r.get("kitchen") or "", "everyday") + ".jpg")).convert("RGB")
    bg = art.getpixel((art.width // 2, 12))
    im = Image.new("RGB", (W, H_), bg); d = ImageDraw.Draw(im)
    fade = Image.linear_gradient("L").resize((art.width, 150))           # the band's top edge melts into the page
    mask = Image.new("L", art.size, 255); mask.paste(fade, (0, 0))
    ay = H_ - art.height + drop; im.paste(art, ((W - art.width) // 2, ay), mask)
    NIGHT = NAVY; M = 64
    # photo, top left
    px0, py0, pw = M, 60, 430
    d.rounded_rectangle([px0 - 3, py0 - 3, px0 + pw + 2, py0 + ph + 2], 32, fill=NIGHT)
    im.paste(ImageOps.fit(photo, (pw, ph), Image.LANCZOS, centering=(.5, .5)), (px0, py0), rounded((pw, ph), 30))
    # title block, top right
    tx0 = px0 + pw + 44; tw = W - M - tx0
    ef = font("Poppins-SemiBold.ttf", 20); sp = " ".join(eyebrow(r).upper())
    if d.textlength(sp, font=ef) > tw: sp = " ".join(eyebrow(r).upper().replace("EASY ", ""))
    d.text((tx0, py0 + 14), ellipsize(d, sp, ef, tw), font=ef, fill=NIGHT)
    m = re.match(r"^(.*?)\s*\((.+)\)\s*$", r["title"])
    main, sub = (m.group(1), m.group(2)) if m and len(m.group(1)) <= 22 else (r["title"], "")
    main = main.upper() if len(main) <= 22 else main
    sf = font("Poppins-Medium.ttf", 26); sub_lines = wrap(d, sub, sf, tw)[:2] if sub else []
    kc = [(fmt_time(r["time"]), ORANGE), (f"Serves {r['serves']}", LIME)] + ([(f"≈ {r['kcal']} kcal / serving", PINK)] if r.get("kcal") else [])
    chips_top = py0 + ph - len(kc) * chip_h - (len(kc) - 1) * chip_gap
    room = chips_top - 18 - (py0 + 58) - len(sub_lines) * 34 - (8 if sub_lines else 0)
    size = 74
    while True:
        tf = display(size); lines = wrap(d, main, tf, tw); lh = int(size * 1.06)
        if (len(lines) * lh <= room and all(d.textlength(l, font=tf) <= tw for l in lines)) or size <= 26: break
        size -= 2
    y = py0 + 58
    for ln in lines: d.text((tx0, y), ln, font=tf, fill=NIGHT); y += lh
    y += 8
    for ln in sub_lines: d.text((tx0, y), ln, font=sf, fill=NIGHT); y += 34
    cf = font("Poppins-SemiBold.ttf", 24); y = chips_top
    for label, fill in kc:
        w = min(tw, d.textlength(label, font=cf) + 40)
        d.rounded_rectangle([tx0, y, tx0 + w, y + chip_h], chip_h // 2, fill=fill, outline=NIGHT, width=3)
        d.text((tx0 + 20, y + 8), label, font=cf, fill=NIGHT); y += chip_h + chip_gap
    # tip box, fixed above the illustration
    tipf = font("Poppins-Regular.ttf", 23); tbf = font("Unbounded[wght].ttf", 21, b"Bold")
    tip = wrap(d, short_tip(r), tipf, W - 2 * M - 130)[:2]
    ty1 = H_ - 478 + drop; ty0 = ty1 - (28 + len(tip) * 32)
    d.rounded_rectangle([M, ty0, W - M, ty1], 22, fill=SKY, outline=NIGHT, width=3)
    d.text((M + 24, ty0 + 17), "TIP", font=tbf, fill=NIGHT)
    for k, ln in enumerate(tip): d.text((M + 96, ty0 + 13 + k * 32), ln, font=tipf, fill=NIGHT)
    # two columns: how to make it, ingredients
    cy = py0 + ph + 44; colw = (W - 2 * M - 40) // 2; lx, rx = M, M + colw + 40
    hf = font("Unbounded[wght].ttf", 24, b"Bold")
    for x, text, fill in [(lx, "How to make it", LIME), (rx, "Ingredients", ORANGE)]:
        w = d.textlength(text, font=hf) + 44
        d.rounded_rectangle([x, cy, x + w, cy + 50], 25, fill=fill, outline=NIGHT, width=3); d.text((x + 22, cy + 9), text, font=hf, fill=NIGHT)
    bf = font("Poppins-Regular.ttf", 23); nf = font("Poppins-SemiBold.ttf", 18); mf = font("Poppins-Medium.ttf", 20)
    col_top, col_bot = cy + 74, ty0 - 20
    steps = r.get("steps") or []; y = col_top; shown = 0
    for i, st in enumerate(steps):
        lines = fit_step(d, st, bf, colw - 48); need = len(lines) * 31 + 14
        if y + need > col_bot - (30 if i < len(steps) - 1 else 0): break
        d.ellipse([lx, y + 1, lx + 32, y + 33], fill=NIGHT); n = str(i + 1)
        d.text((lx + 16 - d.textlength(n, font=nf) / 2, y + 5), n, font=nf, fill=bg)
        for k, ln in enumerate(lines): d.text((lx + 46, y + k * 31), ln, font=bf, fill=NIGHT)
        y += need; shown += 1
    if shown < len(steps): d.text((lx + 46, y), f"+ {len(steps) - shown} more on daddolo.com", font=mf, fill=NIGHT)
    ings = r.get("ing") or []; y = col_top; shown = 0
    for i, ing in enumerate(ings):
        if y + 38 > col_bot - (30 if i < len(ings) - 1 else 0): break
        d.rounded_rectangle([rx, y + 4, rx + 24, y + 28], 6, outline=NIGHT, width=3)
        txt = ing
        if d.textlength(txt, font=bf) > colw - 38: txt = re.sub(r"\s*\([^)]*\)", "", txt)   # drop "(2 cups)", "(about 2)"…
        if d.textlength(txt, font=bf) > colw - 38: txt = re.split(r",\s", txt)[0]              # …then "finely grated" and the like
        d.text((rx + 38, y), ellipsize(d, txt, bf, colw - 38), font=bf, fill=NIGHT); y += 38; shown += 1
    if shown < len(ings): d.text((rx + 38, y), f"+ {len(ings) - shown} more on daddolo.com", font=mf, fill=NIGHT)
    # logo with slogan between the two food groups, website on the wave
    lg = Image.open(os.path.join(ROOT, "assets", "logo-daddolo-navy.png")).convert("RGBA"); lg = lg.crop(lg.getbbox()); lg.thumbnail((210, 70), Image.LANCZOS)
    tg = font("Poppins-Medium.ttf", 21); slogan = "Food for every mood"; tgw = d.textlength(slogan, font=tg)
    ly = H_ - 340 + drop; im.paste(lg, ((W - lg.width) // 2, ly), lg)
    d.text(((W - tgw) / 2, ly + lg.height + 4), slogan, font=tg, fill=NIGHT)
    pf = font("Poppins-SemiBold.ttf", 26); url = "Full recipe on daddolo.com"; uw = d.textlength(url, font=pf) + 60
    d.rounded_rectangle([(W - uw) / 2, H_ - 104, (W + uw) / 2, H_ - 46], 29, fill=LIME, outline=NIGHT, width=3)
    d.text(((W - d.textlength(url, font=pf)) / 2, H_ - 94), url, font=pf, fill=NIGHT)
    return im

def style_instagram(r, photo, logo=None):
    """The same card at Instagram's 4:5 (1080x1350): drawn at 1000x1250 with a shorter photo, then scaled up."""
    return style_illus(r, photo, h=1250, ph=330, drop=105, chip_h=44, chip_gap=10).resize((1080, 1350), Image.LANCZOS)

def style_story(r, photo, logo=None):
    """Instagram story (9:16, 1080x1920): big photo, dish name, facts and "link in bio" on the kitchen's watercolour.
    Drawn at 1000x1778 then scaled. Top ~230 px and bottom ~200 px stay free of text (Instagram's bars cover them)."""
    H_ = 1778; NIGHT = NAVY; M = 90
    art = Image.open(os.path.join(ART, ART_FOR.get(r.get("kitchen") or "", "everyday") + ".jpg")).convert("RGB")
    bg = art.getpixel((art.width // 2, 12))
    im = Image.new("RGB", (W, H_), bg); d = ImageDraw.Draw(im)
    fade = Image.linear_gradient("L").resize((art.width, 150)); mask = Image.new("L", art.size, 255); mask.paste(fade, (0, 0))
    im.paste(art, ((W - art.width) // 2, H_ - art.height + 40), mask)
    # eyebrow
    ef = font("Poppins-SemiBold.ttf", 24); sp = " ".join(eyebrow(r).upper())
    d.text(((W - d.textlength(sp, font=ef)) / 2, 232), sp, font=ef, fill=NIGHT)
    # photo
    pw, ph, py0 = W - 2 * M, 640, 285
    d.rounded_rectangle([M - 3, py0 - 3, M + pw + 2, py0 + ph + 2], 40, fill=NIGHT)
    im.paste(ImageOps.fit(photo, (pw, ph), Image.LANCZOS, centering=(.5, .5)), (M, py0), rounded((pw, ph), 38))
    # title (+ subtitle from brackets)
    m = re.match(r"^(.*?)\s*\((.+)\)\s*$", r["title"])
    main, sub = (m.group(1), m.group(2)) if m and len(m.group(1)) <= 22 else (r["title"], "")
    main = main.upper() if len(main) <= 22 else main
    tw = W - 2 * M; size = 80
    while True:
        tf = display(size); lines = wrap(d, main, tf, tw)
        if ((len(lines) <= 2 or (size <= 62 and len(lines) <= 3)) and all(d.textlength(l, font=tf) <= tw for l in lines)) or size <= 34: break
        size -= 2
    lines = lines[:3]; lh = int(size * 1.08); y = py0 + ph + 40
    for ln in lines: d.text(((W - d.textlength(ln, font=tf)) / 2, y), ln, font=tf, fill=NIGHT); y += lh
    if sub:
        sf = font("Poppins-Medium.ttf", 30)
        for ln in wrap(d, sub, sf, tw)[:1]: d.text(((W - d.textlength(ln, font=sf)) / 2, y + 4), ln, font=sf, fill=NIGHT); y += 44
    # fact chips
    cf = font("Poppins-SemiBold.ttf", 26); y += 22
    kc = [(fmt_time(r["time"]), ORANGE), (f"Serves {r['serves']}", LIME)] + ([(f"≈ {r['kcal']} kcal", PINK)] if r.get("kcal") else [])
    ws = [d.textlength(t, font=cf) + 44 for t, _ in kc]; x = (W - sum(ws) - 14 * (len(ws) - 1)) / 2
    for (label, fill), w in zip(kc, ws):
        d.rounded_rectangle([x, y, x + w, y + 54], 27, fill=fill, outline=NIGHT, width=3); d.text((x + 22, y + 9), label, font=cf, fill=NIGHT); x += w + 14
    # call to action
    y += 54 + 26
    pf = font("Poppins-SemiBold.ttf", 28); url = "Full recipe: link in bio"; uw = d.textlength(url, font=pf) + 64
    d.rounded_rectangle([(W - uw) / 2, y, (W + uw) / 2, y + 62], 31, fill=LIME, outline=NIGHT, width=3)
    d.text(((W - d.textlength(url, font=pf)) / 2, y + 11), url, font=pf, fill=NIGHT)
    # logo with slogan, on the illustration
    lg = Image.open(os.path.join(ROOT, "assets", "logo-daddolo-navy.png")).convert("RGBA"); lg = lg.crop(lg.getbbox()); lg.thumbnail((230, 76), Image.LANCZOS)
    tg = font("Poppins-Medium.ttf", 22); slogan = "Food for every mood"
    ly = max(y + 62 + 40, H_ - 330); im.paste(lg, ((W - lg.width) // 2, ly), lg)
    d.text(((W - d.textlength(slogan, font=tg)) / 2, ly + lg.height + 4), slogan, font=tg, fill=NIGHT)
    return im.resize((1080, 1920), Image.LANCZOS)

STYLES = {"band": style_band, "overlay": style_overlay, "card": style_card, "illus": style_illus}

def load(rid):
    return Image.open(os.path.join(ROOT, "assets", "food", f"{rid}-original.jpg")).convert("RGB")
def logo_img():
    lg = Image.open(os.path.join(ROOT, "assets", "logo-daddolo-lime.png")).convert("RGBA"); return lg.crop(lg.getbbox())

if __name__ == "__main__":
    out, ids = sys.argv[1], sys.argv[2:]
    recipes = {r["id"]: r for r in json.load(open(os.path.join(ROOT, "site", ".pins.json"), encoding="utf8"))}
    lg = logo_img(); os.makedirs(out, exist_ok=True)
    for rid in ids:
        for name, fn in STYLES.items():
            fn(recipes[rid], load(rid), lg).save(os.path.join(out, f"{name}-{rid}.jpg"), "JPEG", quality=86)
    print("samples written")
