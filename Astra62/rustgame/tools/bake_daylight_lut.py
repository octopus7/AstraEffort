"""Bake the village daylight look as an uncompressed DX10 Texture3D DDS."""

from math import exp
from pathlib import Path
from struct import pack

EDGE = 33
OUT = Path(__file__).resolve().parents[1] / "assets" / "grading" / "creek-daylight.dds"

# Display RGB swatch, widths in (luma, red-green, blue-green), fitted RGB offset.
# Values are in 8-bit units. Overlapping bands keep moving water and leaves smooth.
BANDS = [
    ((48, 49, 46), (30, 30, 26), (19.4, 17.2, 10.6)),  # deep shadow
    ((101, 98, 94), (33, 23, 21), (-75, -70.6, -28.9)),  # shaded stone
    ((151, 140, 129), (35, 25, 20), (-45, -55.8, -3.7)),  # warm grey
    ((185, 177, 172), (33, 21, 19), (76.7, 50.2, -9.9)),  # daylit stone
    ((225, 213, 191), (33, 27, 24), (4.6, -6.3, 11.2)),  # ivory
    ((244, 241, 226), (22, 30, 24), (-14.9, -12.6, -1.2)),  # soft white
    ((86, 69, 48), (32, 27, 24), (26.4, 27.8, -7.6)),  # timber shade
    ((142, 116, 82), (34, 27, 21), (50.9, 15.9, -23.2)),  # weathered oak
    ((215, 177, 124), (35, 29, 25), (-25.2, -35.3, -27)),  # warm sand
    ((225, 184, 106), (37, 23, 23), (10, 4.7, 9.6)),  # honey
    ((237, 138, 97), (47, 37, 29), (-5.1, -8.5, -15.2)),  # terracotta
    ((165, 94, 62), (42, 28, 22), (5.6, -19.2, -10.9)),  # tile shadow
    ((67, 83, 41), (31, 33, 22), (3, 3.3, -16.8)),  # dark foliage
    ((115, 128, 83), (31, 31, 22), (-28.7, 17.2, 11.4)),  # canopy
    ((154, 169, 134), (30, 28, 19), (-31.8, -11.6, 37.4)),  # sage
    ((156, 173, 76), (38, 33, 26), (-13.3, -4.8, -15.4)),  # meadow
    ((211, 223, 110), (35, 32, 27), (-3.2, -25.6, -1.6)),  # leaf tips
    ((37, 100, 80), (33, 25, 25), (-33.7, -20.6, 2)),  # deep current
    ((63, 139, 113), (38, 35, 26), (-14.2, 49, 46.2)),  # clear water
    ((127, 164, 115), (36, 20, 27), (7.7, -11.5, -11.8)),  # shoal
    ((164, 196, 166), (31, 21, 21), (-121.7, -62.3, -70.8)),  # water glint
    ((163, 203, 216), (41, 24, 20), (-66.7, -35.7, 38.4)),  # sky
    ((210, 222, 214), (26, 20, 20), (-7.8, -5.2, 46.8)),  # cloud
    ((139, 114, 150), (45, 25, 25), (43.8, 34.1, 57)),  # violet
    ((200, 171, 207), (38, 22, 24), (-70.7, -47.1, -12.9)),  # lavender
    ((104, 126, 75), (22, 16, 16), (-66.3, -71.5, -36.1)),  # cool woodland shade
    ((189, 204, 99), (24, 19, 18), (-78.5, -38.8, -41.9)),  # warm leaf edge
    ((116, 107, 101), (24, 14, 14), (-36.5, -4.1, 0.1)),  # slate core
    ((174, 158, 146), (23, 18, 14), (40.3, 35.6, 11.3)),  # sunlit bank stone
    ((58, 114, 98), (26, 18, 18), (-21.6, 0.4, 19.9)),  # midstream teal
    ((192, 157, 213), (32, 21, 20), (-7.4, -11.9, 4.8)),  # sunlit violet
]


def coordinates(rgb):
    r, g, b = rgb
    return 0.2126 * r + 0.7152 * g + 0.0722 * b, r - g, b - g


def smooth(lo, hi, x):
    t = min(1.0, max(0.0, (x - lo) / (hi - lo)))
    return t * t * (3.0 - 2.0 * t)


def roll(v):
    toe, shoulder = 0.025, 0.958
    if v < toe:
        return toe * exp((v - toe) / toe)
    if v > shoulder:
        return 1.0 - (1.0 - shoulder) * exp((shoulder - v) / (1.0 - shoulder))
    return v


def bake():
    bands = [(coordinates(center), width, offset) for center, width, offset in BANDS]
    pixels = bytearray()
    # DDS has contiguous red (X) texels, green (Y) rows and blue (Z) depth slices.
    for blue in range(EDGE):
        for green in range(EDGE):
            for red in range(EDGE):
                rgb = tuple(v / (EDGE - 1) for v in (red, green, blue))
                point = coordinates(tuple(v * 255 for v in rgb))
                y = point[0] / 255
                tone = 0.14 * (y - 0.47) * 4 * y * (1 - y)
                shade = (1 - smooth(0.10, 0.53, y)) * (0.42 + 0.58 * smooth(0, 0.15, y))
                # Keep near-white glints and petals bright as slate enters the shadows.
                chroma = max(rgb) - min(rgb)
                white = 0.90 * smooth(0.81, 0.97, y) * (1 - smooth(0.015, 0.085, chroma))
                total, dr, dg, db = 0.24, 0.0, 0.0, 0.0
                for center, width, offset in bands:
                    l, rg, bg = ((p - c) / w for p, c, w in zip(point, center, width))
                    weight = exp(-0.5 * (l * l + rg * rg + bg * bg))
                    total += weight
                    dr += weight * offset[0]
                    dg += weight * offset[1]
                    db += weight * offset[2]
                for v, tint, delta in zip(rgb, (-0.011, 0.003, 0.046), (dr, dg, db)):
                    correction = shade * tint + delta / (255 * total)
                    pixels.append(round(255 * roll(v + tone + (1 - white) * correction)))
                pixels.append(255)
    return pixels


def write_dds(pixels):
    # DDS_HEADER with pitch, depth, a single mip and DDSCAPS2_VOLUME.
    header = pack("<7I", 124, 0x82100F, EDGE, EDGE, EDGE * 4, EDGE, 1) + bytes(44)
    pixel_format = pack("<2I4s5I", 32, 4, b"DX10", 0, 0, 0, 0, 0)
    caps = pack("<5I", 0x1008, 0x200000, 0, 0, 0)
    # DXGI_FORMAT_R8G8B8A8_UNORM, TEXTURE3D, one resource, opaque alpha.
    dx10 = pack("<5I", 28, 4, 0, 1, 3)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(b"DDS " + header + pixel_format + caps + dx10 + pixels)


if __name__ == "__main__":
    write_dds(bake())
