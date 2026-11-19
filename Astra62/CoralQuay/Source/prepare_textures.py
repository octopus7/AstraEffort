"""Convert the original ImageGen sheets to mip-safe individual game maps.

Run once with Python 3, Pillow and NumPy. The supplied maps are ready to use.
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "ArtSource" / "Generated"
OUT = ROOT / "Textures"
LANCZOS = Image.Resampling.LANCZOS


def split(name, cols, rows, keys, inset=2):
    image = Image.open(SOURCE / f"{name}.png").convert("RGB")
    w,h = image.size
    tiles = {}
    for n,key in enumerate(keys):
        c,r = n % cols,n // cols
        rect = (round(w*c/cols)+inset,round(h*r/rows)+inset,
                round(w*(c+1)/cols)-inset,round(h*(r+1)/rows)-inset)
        tiles[key] = image.crop(rect)
    return tiles


def edge_blend(image, fraction):
    """Match opposing texels at the wrap line without mirroring the tile."""
    a = np.array(image).astype(float)
    for axis in (0,1):
        b = a.swapaxes(0,axis)
        band = max(2,round(len(b)*fraction))
        # Ramp to a shared edge colour and keep the interior entirely intact.
        start = b[:band].copy()
        end = b[-band:][::-1].copy()
        k = .5 * (1 - np.linspace(0,1,band))**2
        k = k[:,None,None]
        b[:band] = start*(1-k) + end*k
        b[-band:] = (end*(1-k) + start*k)[::-1]
    return Image.fromarray(np.clip(a,0,255).astype("uint8"))


def save(key,image,size,wrap=0,quality=89):
    image = image.convert("RGB").resize(size,LANCZOS)
    if wrap:
        image = edge_blend(image,wrap)
    image.save(OUT / f"{key}.jpg",quality=quality,subsampling=0,optimize=True)


def typeface(size):
    for path in ("C:/Windows/Fonts/bahnschrift.ttf","DejaVuSans-Bold.ttf","Arial.ttf"):
        try:
            return ImageFont.truetype(path,size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


def enamel(key,word,bg,fg,accent,vertical=False):
    size = (224,896) if vertical else (896,224)
    im = Image.new("RGB",size,bg)
    draw = ImageDraw.Draw(im)
    w,h = size
    draw.rounded_rectangle((5,5,w-6,h-6),radius=14,outline=accent,width=4)
    if vertical:
        step = (h-92)/len(word)
        f = typeface(round(min(step*0.92,w*.7)))
        for i,ch in enumerate(word):
            draw.text((w/2,46+step*(i+.5)),ch,font=f,anchor="mm",fill=fg,stroke_width=1,stroke_fill=fg)
        for yy in (28,h-29):
            draw.line((w*.25,yy,w*.75,yy),fill=accent,width=3)
    else:
        f = typeface(135)
        while draw.textlength(word,font=f) > w*.82:
            f = typeface(f.size-2)
        draw.text((w/2,h*.48),word,font=f,anchor="mm",fill=fg,stroke_width=1,stroke_fill=fg)
        for yy in (21,h-22):
            draw.line((w*.29,yy,w*.71,yy),fill=accent,width=2)
        for xx in (25,w-26):
            for yy in (24,h-25):
                draw.ellipse((xx-3,yy-3,xx+3,yy+3),fill=accent)
    save(key,im,size,quality=92)


def main():
    OUT.mkdir(exist_ok=True)
    windows = split("windows",3,2,["win_coral","win_mint","win_ochre","win_blue","win_rose","win_cream"],4)
    for key,im in windows.items():
        save(key,im,(256,256),.035)
    save("arch_glass",windows["win_cream"],(416,416),.025)
    shops = split("shops",2,3,["shop_bakery","shop_florist","shop_books","shop_records","shop_cafe","shop_market"],3)
    for key,im in shops.items():
        save(key,im,(760,336),quality=92)
    boards = split("posters",2,2,["poster_ferry","poster_cinema","poster_gelato","clock"],4)
    for key,im in boards.items():
        save(key,im,(576,576),quality=94)
    fields = split("surfaces",2,2,["asphalt","paving","roof","water"],3)
    for key,im in fields.items():
        size = {"asphalt":192,"paving":256,"roof":192,"water":384}[key]
        save(key,im,(size,size),.075)
    tint = ImageOps.colorize(ImageOps.autocontrast(fields["roof"].convert("L")),"#486f68","#85a798")
    save("copper_roof",tint,(256,256),.06)
    clay = ImageOps.colorize(ImageOps.autocontrast(fields["paving"].convert("L")),"#aa826d","#efd7a8")
    save("terrace",clay,(256,256),.05)
    details = split("details",2,2,["ribbon_glass","roof_fan","awning","lobby"],4)
    save("ribbon_glass",details["ribbon_glass"],(448,448),.025)
    sky=ImageOps.colorize(details["ribbon_glass"].convert("L"),"#477f81","#c8e5d4")
    save("skylight",sky,(320,320),.035)
    save("roof_fan",details["roof_fan"],(320,320),quality=90)
    save("awning",details["awning"],(256,256),.03)
    save("lobby",details["lobby"],(416,416),quality=90)
    outdoors=split("outdoors",2,2,["lawn","leaf_canopy","pantile","deck_wood"],4)
    for key,size in (("lawn",224),("pantile",288),("deck_wood",256)):
        save(key,outdoors[key],(size,size),.05)
    leaves=outdoors["leaf_canopy"]
    for key,tone in (("leaf_canopy","#72a347"),("leaf_shade","#468363"),("leaf_sun","#a2b85a")):
        variant=Image.blend(leaves,Image.new("RGB",leaves.size,tone),.53)
        save(key,variant,(192,192),.065)
    enamels = [
        ("sign_lido","L I D O","#176b75","#fff1bf","#f5b359",False),
        ("sign_rio","R I O","#983c3c","#fff0ad","#ffb452",False),
        ("sign_ferry","F E R R Y","#235a66","#fff0ca","#dcab62",False),
        ("sign_gelato","GELATO","#e7e5c1","#ae3d49","#40878a",False),
        ("sign_quay","CORAL QUAY","#21474f","#fff1cf","#e5ab67",False),
        ("sign_hotel_vertical","HOTEL","#b24b3d","#ffe5a2","#f4ad64",True),
        ("sign_rio_vertical","RIO","#33425a","#ffe7a3","#ef9366",True),
    ]
    for params in enamels:
        enamel(*params)
    print(f"{len(list(OUT.glob('*.jpg')))} UV materials in {OUT}")


if __name__ == "__main__":
    main()
