"""Instagram recipe cards, 4:5 (1080x1350), in the watercolour illustration style.

Usage: node site/tools/build.mjs && python3 site/tools/make-instagram.py <out-folder>
Writes <out-folder>/instagram-4x5/<slug>.jpg, the names used in site/pins/instagram-captions.csv.
"""
import importlib.util, json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
spec = importlib.util.spec_from_file_location("pin_styles", os.path.join(ROOT, "site", "tools", "pin-styles.py"))
ps = importlib.util.module_from_spec(spec); spec.loader.exec_module(ps)

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    out = os.path.join(sys.argv[1], "instagram-4x5"); os.makedirs(out, exist_ok=True)
    n = 0
    for r in json.load(open(os.path.join(ROOT, "site", ".pins.json"), encoding="utf8")):
        if not os.path.exists(os.path.join(ROOT, "assets", "food", f"{r['id']}-original.jpg")): continue
        ps.style_instagram(r, ps.load(r["id"])).save(os.path.join(out, f"{r['slug']}.jpg"), "JPEG", quality=90, optimize=True, progressive=True)
        n += 1
    print(f"{n} Instagram cards written to {out}")

if __name__ == "__main__":
    main()
