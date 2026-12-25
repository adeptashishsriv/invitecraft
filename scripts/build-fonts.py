"""Subset the open-licence (OFL) Google Fonts used by Toran Cards.

Every face is written twice: .woff2 for the screen and .ttf for vector export
(HarfBuzz needs an uncompressed font to turn text into outlines).

Usage: python3 scripts/build-fonts.py <folder with the original .ttf files>
Needs: pip install fonttools brotli
"""
import json
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = Path(sys.argv[1])
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "fonts"

# family, category, devanagari support, {style key: (file, wght or None)}
FAMILIES = [
    ("Cormorant Garamond", "serif", False, {"400": ("Cormorant", 500), "700": ("Cormorant", 700), "400i": ("CormorantI", 500), "700i": ("CormorantI", 700)}),
    ("Playfair Display", "serif", False, {"400": ("Playfair", 400), "700": ("Playfair", 700), "400i": ("PlayfairI", 400), "700i": ("PlayfairI", 700)}),
    ("DM Serif Display", "serif", False, {"400": ("DMSerif", None), "400i": ("DMSerifI", None)}),
    ("Cinzel", "serif", False, {"400": ("Cinzel", 400), "700": ("Cinzel", 700)}),
    ("Tiro Devanagari Hindi", "serif", True, {"400": ("Tiro", None), "400i": ("TiroI", None)}),
    ("Jost", "sans", False, {"400": ("Jost", 400), "700": ("Jost", 700), "400i": ("JostI", 400), "700i": ("JostI", 700)}),
    ("Josefin Sans", "sans", False, {"400": ("Josefin", 400), "700": ("Josefin", 700)}),
    ("Poppins", "sans", True, {"400": ("PoppinsR", None), "700": ("PoppinsB", None), "400i": ("PoppinsI", None), "700i": ("PoppinsBI", None)}),
    ("Great Vibes", "script", False, {"400": ("GreatVibes", None)}),
    ("Pinyon Script", "script", False, {"400": ("PinyonScript", None)}),
    ("Dancing Script", "script", False, {"400": ("DancingScript", 400), "700": ("DancingScript", 700)}),
    ("Caveat", "handwritten", False, {"400": ("Caveat", 400), "700": ("Caveat", 700)}),
    ("Amatic SC", "handwritten", False, {"400": ("AmaticR", None), "700": ("AmaticB", None)}),
    ("Abril Fatface", "display", False, {"400": ("Abril", None)}),
    ("Rozha One", "display", True, {"400": ("Rozha", None)}),
    ("Yatra One", "display", True, {"400": ("Yatra", None)}),
    ("Limelight", "display", False, {"400": ("Limelight", None)}),
    ("Poiret One", "display", False, {"400": ("Poiret", None)}),
    ("Bebas Neue", "display", False, {"400": ("Bebas", None)}),
    ("Righteous", "display", False, {"400": ("Righteous", None)}),
    ("Fredoka", "playful", False, {"400": ("Fredoka", 400), "700": ("Fredoka", 600)}),
    ("Baloo 2", "playful", True, {"400": ("Baloo2", 400), "700": ("Baloo2", 700)}),
]

LATIN = list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + list(range(0x1E00, 0x1F00)) + [
    0x2010, 0x2011, 0x2012, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E,
    0x2022, 0x2026, 0x2032, 0x2033, 0x20A8, 0x20AC, 0x20B9, 0x2122, 0x2212, 0x00D7, 0x2715]
DEVA = list(range(0x0900, 0x0980)) + [0x200B, 0x200C, 0x200D, 0x25CC, 0xA8E0, 0x1CD0] + list(range(0xA8E0, 0xA900))
LATIN_FEATURES = ["kern", "liga", "clig", "calt", "ccmp", "locl", "mark", "mkmk", "rlig"]


def load(name, wght):
    font = TTFont(SRC / f"{name}.ttf")
    if "fvar" in font:
        axes = {a.axisTag: a.defaultValue for a in font["fvar"].axes}
        axes["wght"] = wght
        font = instancer.instantiateVariableFont(font, axes)
    return font


def shrink(font, deva):
    opts = subset.Options()
    opts.layout_features = ["*"] if deva else LATIN_FEATURES
    opts.hinting = False
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG", "STAT", "MVAR", "HVAR"]
    s = subset.Subsetter(opts)
    s.populate(unicodes=LATIN + (DEVA if deva else []))
    s.subset(font)
    return font


def save(font, stem, ttf=True):
    if ttf:
        font.flavor = None
        font.save(OUT / f"{stem}.ttf")
    font.flavor = "woff2"
    font.save(OUT / f"{stem}.woff2")


registry = []
for family, category, deva, faces in FAMILIES:
    slug = family.lower().replace(" ", "-")
    for key, (name, wght) in faces.items():
        save(shrink(load(name, wght), deva), f"{slug}-{key}")
    registry.append({"family": family, "slug": slug, "category": category, "devanagari": deva, "faces": list(faces)})

(ROOT / "src/data/fonts.json").write_text(json.dumps(registry, indent=2) + "\n")

# Interface font, not offered in the editor.
save(shrink(load("Figtree", 440), False), "figtree-ui", ttf=False)
save(shrink(load("Figtree", 650), False), "figtree-ui-600", ttf=False)
