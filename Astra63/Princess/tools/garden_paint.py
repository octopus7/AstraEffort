"""Seeded garden pigments. All images are generated in memory for GLB embedding."""
import math
import random
from io import BytesIO

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from mesh import IMAGES, mix, smooth


def texture(name, colors):
    stream = BytesIO()
    Image.fromarray(np.clip(colors+.5, 0, 255).astype('uint8')).save(
        stream,format='JPEG',quality=94,subsampling=0,optimize=True)
    IMAGES[name] = stream.getvalue()


def tint(a, b, t):
    return tuple(max(0,min(255,round(x+(y-x)*t))) for x,y in zip(a,b))


def noise(shape, cell, seed):
    h,w = shape
    n = np.random.default_rng(seed).standard_normal((int(h/cell)+2,int(w/cell)+2))
    return np.array(Image.fromarray(n.astype('f')).resize((w,h),Image.Resampling.BICUBIC))


def sky(season='Summer'):
    # The curved horizon is painted from back to front, starting with high cirrus.
    r = random.Random(286)
    size = (2304,1088)
    w,h = size
    u,v = np.meshgrid(np.arange(w)/w,np.arange(h)/h)
    skyblue = mix('b8ddff','fffdf7',smooth(.212,.677,v+.04*(u-.5)))
    haze = noise((h,w),65,172)*.52+noise((h,w),21,173)*.3+noise((h,w),6,174)*.18
    skyblue += (3*haze)[...,None]
    sunlight = Image.new('L',size)
    brush = ImageDraw.Draw(sunlight)
    for i in range(19):
        x,y = r.uniform(0,w),r.uniform(30,h*.52)
        if i==0:
            x,y = 1380,559
        elif i==1:
            x,y = 1570,519
        elif abs(x-1430)<185 and y>316:
            continue
        for j in range(12):
            xo = r.gauss(x,49)
            radius = r.uniform(9,33)
            yo = r.gauss(y+(xo-x)*.09,9)+15-radius*.4
            brush.ellipse((xo-1.35*radius,yo-radius,xo+1.35*radius,yo+radius*.4),r.randint(152,254))
    clouds = np.asarray(sunlight.filter(ImageFilter.GaussianBlur(2.3)))/255.
    wash = mix(skyblue,'fffefd',np.clip(clouds*(.91+.19*haze),0,.97))
    layer = Image.fromarray(np.clip(wash,0,255).astype('uint8'))
    # Painted high crowns in the distance frame the gap of open sky.
    draw = ImageDraw.Draw(layer)
    far = random.Random(93)
    for x,y in [(966,654),(1532,651),(862,688),(1071,692)]:
        for i in range(17):
            a = far.uniform(-math.pi,math.pi)
            k = far.uniform(.4,1.)
            px,py = x+49*math.cos(a)*k,y+61+50*math.sin(a)*k
            size = far.uniform(9,23)
            light = .78+(y-py)*.007+far.uniform(-.16,.18)
            draw.line([(x,y+141),(px,py)],(185,203,177),3)
            for j in range(135):
                q = far.uniform(-1.26,1.26)
                d = far.uniform(-1.24,1.24)
                if q*q+d*d>1.47:
                    continue
                tx,ty = px+size*q,py+size*d
                c = tint((152,192,174),(231,231,171),light-d*.12+far.uniform(-.18,.21))
                m = far.uniform(1.3,5.4)
                draw.ellipse((tx-m,ty-m,tx+m,ty+m),c)
    # Several misty tree lines. The nearest trees, hedges and flowers are separate meshes.
    for row,(level,shadow,leaf) in enumerate([
            (.683,(142,181,169),(206,224,202)),
            (.702,(112,155,148),(199,216,156)),
            (.738,(84,133,129),(147,179,153)),
            (.824,(98,132,111),(157,181,126))]):
        draw.rectangle((0,round(h*level+85),w,h),fill=shadow)
        for x in range(-60,w+80,31):
            radius = r.uniform(39,78)
            y = h*level+31*math.sin(x*.023+row*.82)+r.uniform(-24,24)+radius
            draw.ellipse((x-radius,y-radius,x+radius,y+radius),tint(shadow,leaf,.26))
            for j in range(49):
                a = r.uniform(-math.pi, math.pi)
                length = radius*r.random()**.42
                xo,yo = length*math.cos(a),length*math.sin(a)
                rad = r.uniform(7,18)
                value = (xo*.12-yo*.47)/radius+.44+r.uniform(-.22,.16)
                c = tint(shadow,leaf,value)
                draw.ellipse((x+xo-rad,y+yo-rad,x+xo+rad,y+yo+rad), c)
                for k in range(12):
                    xr = x+xo+r.uniform(-rad*1.19,rad*1.19)
                    yr = y+yo+r.uniform(-rad*1.19,rad*1.19)
                    rad2 = r.uniform(1.3,4.3)
                    draw.ellipse((xr-rad2,yr-rad2,xr+rad2,yr+rad2),
                                 tint(shadow,leaf,value+r.uniform(-.18,.23)))
    colors = np.asarray(layer.filter(ImageFilter.GaussianBlur(.81))).astype(float)
    colors += (noise((h,w),3,109)*1.2+noise((h,w),44,111)*2.9)[...,None]
    if season!='Summer':
        # Keep the soft strokes of the distant forest and the clouds separate.
        light = np.clip((colors[...,1]-112)/133,0,1)
        trees = smooth(2,32,colors[...,1]-colors[...,2])
        if season=='Spring':
            woods = mix('997492','ffe1e4',light)
        elif season=='Autumn':
            woods = mix('ae5f57','ffcc7e',light)
            colors = mix(colors,'ffb783',.21+.45*v)
        else:
            woods = mix('50748b','f4f8ff',light)
            colors = mix(colors,'7f9dc6',.36)
        colors = mix(colors,woods,trees)
    texture('Garden / Blue hour of morning',colors)


def foliage():
    r = random.Random(2918)
    # The highlights on the individual lobes are small brush daubs.
    tile = Image.new('RGB',(512,256),(200,209,194))
    draw = ImageDraw.Draw(tile)
    for i in range(1050):
        x,y = r.uniform(-6,518),r.uniform(-6,262)
        glow = r.uniform(.03,.95)
        for k in range(13):
            xo = r.gauss(0,7)
            yo = r.gauss(0,5)
            size = r.uniform(1.4,5.)
            c = tint((148,172,158),(255,255,247),glow-yo*.015+r.uniform(-.21,.26))
            draw.ellipse((x+xo-size,y+yo-.8*size,x+xo+size,y+yo+.8*size),c)
    texture('Garden / Leaf wash',np.asarray(tile.filter(ImageFilter.GaussianBlur(.58)),float))

    heads = Image.new('RGB',(512,256),(156,178,213))
    draw = ImageDraw.Draw(heads)
    for i in range(460):
        x,y = r.uniform(-6,518),r.uniform(-6,262)
        glow = r.uniform(.0,.95)
        offset = r.random()*math.pi
        s = r.uniform(5,10)
        for k in range(4):
            ang = offset+k*math.pi/2
            u,v = math.sin(ang)*s, math.cos(ang)*s
            c = tint((153,177,232),(250,255,255),glow+r.uniform(-.25,.31))
            pts = [(x,y),(x+.7*u-.58*v,y+.7*v+.58*u),
                   (x+1.45*u-.48*v,y+1.45*v+.48*u),(x+1.62*u,y+1.62*v),
                   (x+1.29*u+.50*v,y+1.29*v-.50*u),(x+.6*u+.55*v,y+.6*v-.55*u)]
            draw.polygon(pts,c)
            draw.line((pts[2],pts[3],pts[4]),tint(c,(255,255,255),.49),2)
        draw.ellipse((x-2,y-2,x+2,y+2),tint((91,95,182),(255,252,218),r.random()))
    texture('Garden / Lacecap florets', np.asarray(heads.filter(ImageFilter.GaussianBlur(.8)),float))


def paving():
    r = random.Random(703)
    h,w = 768,1536
    x,y = np.meshgrid(np.linspace(-4.5,4.5,w),np.linspace(1.25,7.6,h))
    natural = noise((h,w),27,4)*2+noise((h,w),7,8)*1.5+noise((h,w),2,9)*1.3
    # Rotate the bond slightly. Fine warm lines delineate the stone chamfers.
    a,b = ((x*.84+y*.543)+.09)/.78,(y*.84-x*.543)/.52
    a -= np.floor(b)*.5
    joint = np.minimum((a%1)*.78,(b%1)*.52)
    shade = smooth(.018,.002,joint)
    stone = mix('fffae9','d5bc9a',shade)
    stone += (natural + 6*smooth(.006,.0,np.minimum(.78*(1-a%1),.52*(1-b%1)))
              - 2.8*np.cos(np.floor(a)*4.44+np.floor(b)*7.5))[...,None]
    shadow = Image.new('L',(w,h))
    brush = ImageDraw.Draw(shadow)
    for bx,sy in [(1.47,7.28),(3.42,7.39),(-2.02,6.88),(-3.29,6.77)]:
        for i in range(165):
            u = (bx+r.gauss(-.15,.28)+4.5)*w/9
            v = (sy+r.gauss(0,.19)-1.25)*h/6.35
            s = r.uniform(3,17)
            brush.ellipse((u-s,v-s*.64,u+s,v+s*.64),r.randint(150,250))
    leaf_shade = np.asarray(shadow.filter(ImageFilter.GaussianBlur(2.2)),float)/255.
    stone = mix(stone,'ad9e97',leaf_shade*.83)
    texture('Garden / Warm limestone',stone)


def lawn(season='Summer'):
    h,w = 1024,1536
    x,y = np.meshgrid(np.linspace(-14,14,w),np.linspace(7.42,34,h))
    patch = noise((h,w),49,32)*.075+noise((h,w),12,84)*.036+noise((h,w),3,2)*.031
    turf = mix('afc570','fcf1a9',np.clip(.54+np.cos(x*2.9+y*2.81)*.051+patch,0,1))
    turf = mix(turf,'fff9cc',smooth(21,33,y)*.46)
    # Long shadows of the clipped shrubs and pools of sun along the path.
    for xx,yy,xxs,yys in [(1.48,8,.91,.94),(3.71,7.92,.84,.93),(9.2,20.5,3.95,2.5),
                          (4.13,22.5,2.91,2.5),(2.17,26,4.6,7.),(0,11,2.8,8),
                          (-2,9,2.3,2.),(-7.5,15,3.8,4.),(-10,19,6.,6.)]:
        d = ((x-xx)/xxs)**2+((y-yy)/yys)**2
        turf = mix(turf,'61835c',.52*smooth(1.12,.69,d+.3*patch))
    # A serpentine gravel walk climbs gently toward the stone gallery.
    path_center = 14.25+1.22*(x-4.7)-.18*(x-5)**2
    distance = np.minimum(np.abs(y-path_center)-.85,np.abs(y-25.6)-.98)
    gravel = mix('ebd59f','fff5d9',np.clip(.73+patch*1.3,0,1))
    gravel += (3*noise((h,w),2,712))[...,None]
    turf = mix(turf,'907b50',.42*smooth(.19,.02,distance+.27*patch))
    turf = mix(turf,gravel,smooth(.04,-.07,distance+.27*patch))
    brightness = np.clip((turf[...,1]-133)/98,0,1)
    if season=='Winter':
        turf = mix('93acce','fffdff',brightness*.94+patch*.51)
    elif season=='Autumn':
        turf = mix('ae5842','ffd587',brightness+patch*.35)
    texture('Garden / Lemon grass and gravel',turf)
