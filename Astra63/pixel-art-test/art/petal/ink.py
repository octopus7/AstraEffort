"""Integer-grid drawing primitives and the Petal archer's original colour ramps."""
from math import floor

from PIL import Image, ImageDraw


SWATCH = {
    "quill": "#332838", "cocoa": "#543541", "umber": "#764744", "sienna": "#a7664b",
    "copper": "#c18454", "loam": "#785443", "boot": "#9b624d", "russet": "#c18057",
    "ochre": "#bd7745", "marigold": "#e59a4e", "apricot": "#f6b968",
    "butter": "#ffdc89", "ray": "#fff0b3", "bronze": "#ab7946", "gold": "#e8ae53",
    "wine": "#834755", "mulberry": "#b36b80", "rose": "#e59ba9",
    "petal": "#ffd0d0", "porcelain": "#fff1dc", "daisy": "#fff9e5",
    "skin_line": "#a9695e", "peach": "#dc967e", "skin": "#f4bd9b", "cream": "#ffdbb4",
    "pine": "#294746", "ivy": "#3b6154", "moss": "#5b7957", "sage": "#8a9e68",
    "fern": "#527246", "pistachio": "#a9bf59", "chartreuse": "#cedb73",
    "pollen": "#e7e89b", "iris": "#72b46b", "glas": "#33634f",
    "lilac": "#a88992", "fawn": "#d6b7ac", "heel": "#503945",
}


def snap(number):
    return floor(number + .5)


def layer():
    return Image.new("RGBA", (64, 64))


def plain(x, y):
    return x, y


class Ink:
    def __init__(self, image, deform=plain):
        self.surface = ImageDraw.Draw(image)
        self.deform = deform

    def points(self, coordinates):
        return [tuple(snap(v) for v in self.deform(x, y)) for x, y in coordinates]

    def plane(self, color, *corners, rim=None):
        self.surface.polygon(self.points(corners), fill=SWATCH[color],
                             outline=SWATCH[rim] if rim else None)

    def line(self, color, *vertices, width=1):
        self.surface.line(self.points(vertices), fill=SWATCH[color], width=width)

    def dots(self, color, *pixels):
        self.surface.point(self.points(pixels), fill=SWATCH[color])

    def tile(self, x, y, rows, legend):
        for row, run in enumerate(rows):
            for col, tag in enumerate(run):
                if tag != ".":
                    self.dots(legend[tag], (x + col, y + row))
