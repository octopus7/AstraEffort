"""Slice the original artwork into mip-safe, independently repeating texture maps.

Run with a regular Python installation and ImageMagick 7 on PATH.
"""
from pathlib import Path
from subprocess import run

ASSETS = Path(__file__).resolve().parents[1] / "Materials"


def batch(sheet, names, columns=3, rows=(0, 418, 836, 1254), edge=412, width=1254):
    """Discard the few pixels at each illustrated seam before generating JPEG maps."""
    cmd = ["magick", str(ASSETS / "Originals" / (sheet + ".png"))]
    for i, name in enumerate(names):
        col, row = i % columns, i // columns
        inset = 3
        x = round(width*col/columns)+inset
        y = rows[row]+inset
        w = round(width*(col+1)/columns)-x-inset
        h = rows[row+1]-y-inset
        target = edge if isinstance(edge, int) else edge[i]
        dest = ASSETS / "Maps" / (name + ".jpg")
        cmd += ["(", "+clone", "-crop", f"{w}x{h}+{x}+{y}", "+repage", "-resize",
                f"{target}x{target}>", "-strip", "-sampling-factor", "4:4:4", "-quality", "91",
                "-write", str(dest), "+delete", ")"]
    run(cmd+["null:"], check=True)


def main():
    (ASSETS / "Maps").mkdir(exist_ok=True)
    batch("windows", [f"window{i}" for i in range(9)], edge=256)
    batch("surfaces", ["asphalt","paving","stone","lawn","leaves","wood","tile","roof","glazing"])
    batch("utility", ["hvac","solar","vent","redcloth","tealcloth","goldcloth","flowers","pool","garage"],
          edge=[192,240,160,256,256,256,288,412,288])
    for i, sheet in enumerate(["shopsA", "shopsB"]):
        batch(sheet, [f"shop{j}" for j in range(6*i,6*i+6)], 2, (0,342,683,1024), 762, 1536)
    batch("wordmarks", [f"sign{i}" for i in range(12)], 2, (0,223,444,658,863,1054,1254), 480)
    batch("blades", [f"blade{i}" for i in range(6)], 6, (0,1254), 1016)
    batch("emblems", [f"print{i}" for i in range(9)], edge=408)
    batch("water", ["water"], 1, (0,1254), 1024)


if __name__ == "__main__":
    main()
