"""Pinterest pins: one tall 1000x1500 image per recipe, plus a CSV for Pinterest's bulk upload.

Usage: node site/tools/build.mjs && python3 site/tools/make-pins.py site/dist
Writes  <dist>/img/pins/<slug>.jpg  (published with the site, so Pinterest can fetch them by URL)
and     site/pins/dado-pins.csv     (upload in Pinterest: Create > Create Pins in bulk).
Needs Pillow (pip install pillow). Fonts: site/tools/fonts (Unbounded, Poppins; SIL Open Font License).
"""
import csv, json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FONTS = os.path.join(ROOT, "site", "tools", "fonts")
W, H = 1000, 1500
PURPLE, CREAM, INK, LIME, ORANGE = "#a48cf4", "#fffdf8", "#161616", "#d8f26e", "#ffc27a"
SITE = "https://www.daddolo.com"

def font(name, size, var=None):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    if var:
        f.set_variation_by_name(var)
    return f

def rounded_mask(size, r):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], r, fill=255)
    return m

def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur:
        lines.append(cur)
    return lines

def fmt_time(m):
    m = int(m or 0)
    if m < 60:
        return f"{m} min"
    h, r = divmod(m, 60)
    return f"{h} h {r} min" if r else f"{h} h"

def make_pin(r, logo):
    im = Image.new("RGB", (W, H), PURPLE)
    d = ImageDraw.Draw(im)

    # logo and tagline
    lg = logo.copy(); lg.thumbnail((380, 150), Image.LANCZOS)
    im.paste(lg, ((W - lg.width) // 2, 46), lg)
    tag = font("Poppins-Medium.ttf", 30)
    t = "Food for every mood"
    d.text(((W - d.textlength(t, font=tag)) / 2, 46 + lg.height + 4), t, font=tag, fill=LIME)
    top = 46 + lg.height + 62

    # the photo, in an outlined rounded frame like the site's cards
    src = Image.open(os.path.join(ROOT, "assets", "food", f"{r['id']}-original.jpg")).convert("RGB")
    pw, ph = 900, 760
    photo = ImageOps.fit(src, (pw, ph), Image.LANCZOS, centering=(0.5, 0.5))
    x0 = (W - pw) // 2
    d.rounded_rectangle([x0 - 6, top - 6, x0 + pw + 5, top + ph + 5], 56, fill=INK)
    im.paste(photo, (x0, top), rounded_mask((pw, ph), 50))

    # cream card with the dish name and facts
    cy = top + ph + 34
    cx0, cx1, cy1 = 50, W - 50, H - 50
    d.rounded_rectangle([cx0, cy, cx1, cy1], 50, fill=CREAM, outline=INK, width=6)
    inner = cx1 - cx0 - 150
    size = 64
    while True:
        tf = font("Unbounded[wght].ttf", size, b"ExtraBold")
        lines = wrap(d, r["title"], tf, inner)
        if len(lines) <= 3 or size <= 40:
            break
        size -= 4
    lh = int(size * 1.18)
    facts = " · ".join(x for x in [fmt_time(r["time"]), f"Serves {r['serves']}", r["kitchen"]] if x and x != "Serves 0")
    ff = font("Poppins-Medium.ttf", 32)
    pill = font("Poppins-SemiBold.ttf", 30)
    url = "daddolo.com"
    block = len(lines) * lh + 22 + 44 + 30 + 58
    y = cy + (cy1 - cy - block) / 2
    for ln in lines:
        d.text(((W - d.textlength(ln, font=tf)) / 2, y), ln, font=tf, fill=INK)
        y += lh
    y += 22
    d.text(((W - d.textlength(facts, font=ff)) / 2, y), facts, font=ff, fill="#3b3346")
    y += 44 + 30
    pwid = d.textlength(url, font=pill) + 64
    px = (W - pwid) / 2
    d.rounded_rectangle([px, y, px + pwid, y + 58], 29, fill=LIME, outline=INK, width=4)
    d.text((px + 32, y + 9), url, font=pill, fill=INK)
    return im

def board_for(r):
    k = r["kitchen"]
    if r["category"] in ("Desserts", "Baking"):
        return "Daddolo – Desserts & baking"
    return f"Daddolo – {k} recipes" if k else "Daddolo – Everyday recipes"

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    dist = sys.argv[1]
    recipes = json.load(open(os.path.join(ROOT, "site", ".pins.json"), encoding="utf8"))
    logo = Image.open(os.path.join(ROOT, "assets", "logo-daddolo-lime.png")).convert("RGBA")
    logo = logo.crop(logo.getbbox())
    out = os.path.join(dist, "img", "pins"); os.makedirs(out, exist_ok=True)
    rows = []
    for r in recipes:
        if not os.path.exists(os.path.join(ROOT, "assets", "food", f"{r['id']}-original.jpg")):
            continue
        make_pin(r, logo).save(os.path.join(out, f"{r['slug']}.jpg"), "JPEG", quality=84, optimize=True, progressive=True)
        desc = f"{r['summary']} Ready in {fmt_time(r['time'])}, serves {r['serves']}. Full recipe, scalable ingredients and shopping list on Daddolo."
        kw = ", ".join(x for x in [r["kitchen"], r["category"], "vegetarian" if r["vegetarian"] else "", "easy recipe", "dinner ideas" if r["category"] == "Mains" else ""] if x)
        rows.append({"Title": r["title"][:100], "Media URL": f"{SITE}/img/pins/{r['slug']}.jpg", "Pinterest board": board_for(r),
                     "Thumbnail": "", "Description": desc[:500], "Link": SITE + r["url"], "Publish date": "", "Keywords": kw})
    os.makedirs(os.path.join(ROOT, "site", "pins"), exist_ok=True)
    csv_path = os.path.join(ROOT, "site", "pins", "dado-pins.csv")
    # keep publish dates already planned in the CSV (rows are matched by their recipe link)
    if os.path.exists(csv_path):
        from urllib.parse import urlparse
        path = lambda link: urlparse(link).path          # match by page path, so a domain change keeps the schedule
        old = {path(r["Link"]): r for r in csv.DictReader(open(csv_path, encoding="utf8"))}
        for r in rows:
            if path(r["Link"]) in old:
                r["Publish date"] = old[path(r["Link"])].get("Publish date", "")
        order = list(old)
        rows.sort(key=lambda r: order.index(path(r["Link"])) if path(r["Link"]) in old else len(order))
    with open(csv_path, "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    print(f"{len(rows)} pins written to {out}")
    # recipe-card pins (photo, title, steps, ingredients, tip) in their own folder, with their own CSV
    import importlib.util
    spec = importlib.util.spec_from_file_location("pin_styles", os.path.join(ROOT, "site", "tools", "pin-styles.py"))
    ps = importlib.util.module_from_spec(spec); spec.loader.exec_module(ps)
    cout = os.path.join(dist, "img", "pins-card"); os.makedirs(cout, exist_ok=True)
    card_rows = []
    for r in recipes:
        src = os.path.join(ROOT, "assets", "food", f"{r['id']}-original.jpg")
        if not os.path.exists(src): continue
        ps.style_card(r, ps.load(r["id"]), logo).save(os.path.join(cout, f"{r['slug']}.jpg"), "JPEG", quality=86, optimize=True, progressive=True)
        row = next(x for x in rows if x["Link"].endswith(r["url"]))
        card_rows.append({**row, "Media URL": f"{SITE}/img/pins-card/{r['slug']}.jpg", "Title": (r["title"] + " – easy recipe card")[:100], "Publish date": ""})
    card_csv = os.path.join(ROOT, "site", "pins", "daddolo-recipe-cards.csv")
    if os.path.exists(card_csv):   # keep the planned schedule and order
        from urllib.parse import urlparse
        pth = lambda link: urlparse(link).path
        prev = {pth(x["Link"]): x for x in csv.DictReader(open(card_csv, encoding="utf8"))}
        for x in card_rows:
            if pth(x["Link"]) in prev: x["Publish date"] = prev[pth(x["Link"])].get("Publish date", "")
        order = list(prev); card_rows.sort(key=lambda x: order.index(pth(x["Link"])) if pth(x["Link"]) in prev else len(order))
    with open(card_csv, "w", newline="", encoding="utf8") as f:
        w = csv.DictWriter(f, fieldnames=list(card_rows[0].keys())); w.writeheader(); w.writerows(card_rows)
    print(f"{len(card_rows)} recipe-card pins written to {cout}")

if __name__ == "__main__":
    main()
