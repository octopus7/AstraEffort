"""Run with fonttools[woff] and the original Noto Sans CJK Regular (2.004)."""
from pathlib import Path
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[2]
font = TTFont(sys.argv[1], recalcTimestamp=False)
font.flavor = None
chars = set(map(chr, range(32, 127)))
chars.update("·×•←↑↓→")
for file in ["language.rs", "strings.rs"]:
    chars.update(c for c in (root / "src" / file).read_text("utf-8") if ord(c) > 127)
missing = chars.difference(map(chr, font.getBestCmap()))
if missing:
    raise ValueError("Missing glyphs: " + "".join(sorted(missing)))
options = subset.Options()
options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
options.layout_features = []
options.hinting = False
subsetter = subset.Subsetter(options)
subsetter.populate(text="".join(sorted(chars)))
subsetter.subset(font)
for name in font["name"].names:
    if name.nameID in (1, 3, 4, 6):
        name.string = ("AzureleafUI" if name.nameID == 6 else "Azureleaf UI").encode(name.getEncoding())
if "CFF " in font:
    cff = font["CFF "].cff
    top = cff.topDictIndex[0]
    cff.fontNames = ["AzureleafUI"]
    top.FamilyName = top.FullName = "Azureleaf UI"
output = root / "assets" / "fonts" / "AzureleafUI.otf"
output.parent.mkdir(parents=True, exist_ok=True)
font.save(output)
print(f"{len(chars)} codepoints, {output.stat().st_size} bytes")
