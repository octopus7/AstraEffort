"""Stockings and closed footwear shared by the winter costume generators."""
import numpy as np
from figure import SUN, stack, pipe, oval, metal
from mesh import grid, g, mix, smooth, rgb

# Stocking shade and light, boot shade and light, top edge, trim.
LOOKS = {
    'Cranberry': ('bca9a1','fff6e9','301a22','7e4f3e',964,'d8aa67'),
    'Library': ('3a2935','855f50','34212c','795143',1061,'efbd6d'),
    'Frost': ('abaed0','edf7ff','6585a4','f6fbff',999,'cdf4ff'),
    'Pine': ('51352a','ad7846','5d3822','c58b52',891,'ecb756'),
    'Blush': ('c7b5b9','fff9ee','b1857d','fff3e6',956,'da9691'),
    'Academy': ('232035','514961','19192a','414064',1063,'c6a773'),
    'Alpine': ('422835','815343','512d20','b5753d',970,'f9ddb2'),
    'Amethyst': ('493154','74527c','432249','825479',1043,'dca758'),
}


def footwear(name):
    dark,light,leather,shine,top,trim=LOOKS[name]
    group=name+' | Footwear'
    trouser=name=='Alpine'
    shoe='361e2a' if name not in ('Frost','Blush') else '7f5957'
    for s in [-1,1]:
        def rings(knots,paint,ink=None,steps=2,sides=18):
            p=stack(knots,steps,sides)
            p[:,:,0]*=s
            grid(group,p,paint,seam=True,flip=s<0,outline=ink)
        knots=[(40,638,-5,29,34),(40,730,-4,34,36),(38,794,3,28,29),
               (38,820,2,28,28),(44,863,-5,30,33),(45,896,-9,30,33),
               (42,948,-11,24,26),(38,986,-9,18,19),(37,1010,-7,16,18),
               (37,1040,-6,17,18),(37,1076,1,17,18)]
        if trouser:
            knots=[(x,y,z,w+4,d+4) for x,y,z,w,d in knots]
        p=stack(knots,3,18)
        p[:,:,0]*=s
        x,y,z=p.transpose(2,0,1)
        if trouser:
            p[:,:,2]+=np.sin(.14*y+.047*x)*4*(g(y-964,32)+.55*g(y-820,22))
        def sock(n):
            col=mix(dark,light,smooth(-.78,.56,n@SUN))
            return mix(col,dark,np.maximum(.63*smooth(786,725,y),.22*g(y-top,15)))
        grid(group,p,sock,seam=True,flip=s<0,outline=(.85,'725258' if light[0] in 'ef' else '301f2b'))
        def hide(n):
            d=n@SUN
            return mix(mix(leather,shine,smooth(-.64,.66,d)), 'fff3de',
                       .18*g(d-.84,.07)+.16*g(d-.96,.044))
        if top<1050:
            width=32 if name=='Pine' else 27
            center=42 if top<960 else 39
            rings([(center,top,-9,width,width+3),(center,top+18,-9,width+1,width+4),
                   (38,max(1002,top+26),-7,24,26),(37,1036,-5,23,25),(38,1055,-2,24,26),
                   (39,1075,9,23,33)],hide,(.96,shoe))
            fur=name in ('Alpine','Blush')
            rings([(center,top-3,-9,width-3,width),(center,top,-9,width+4,width+6),
                   (center,top+12,-9,width+4,width+6),(center,top+16,-9,width,width+2)],
                  (lambda n:mix('c1a195','fff4dc',smooth(-.68,.34,n@SUN))) if fur else hide,(.8,shoe))
            if fur:
                for a in np.arange(12)*np.pi/6:
                    oval(group,(s*(center+width*np.sin(a)),top+6,-9+(width+2)*np.cos(a)),
                         (7,11+2*np.sin(a*5),7),lambda n:mix('d5b7aa','fff9ec',smooth(-.86,.14,n@SUN)),
                         steps=5,sides=7)
            if name=='Pine':
                for y0 in [910,1027]:
                    mid=44 if y0==910 else 39
                    b=34 if y0==910 else 24
                    rings([(mid,y0,-8,b,b+3),(mid,y0+13,-8,b,b+3)],'693c28',(.6,shoe))
                    pipe(group,[(s*(mid+x0),y0+y1,b-4,1.7) for x0,y1 in
                                [(-7,0),(7,0),(7,13),(-7,13),(-7,0)]],metal,sides=6,steps=1)
            elif name in ('Cranberry','Alpine','Blush'):
                for j in range(5):
                    y0=top+21+(1042-top)*.17*j
                    # Anchor each eyelet to the curved shaft at x = +/- 10.
                    depth=np.interp(y0,[top+18,1002,1036,1050],[19.6,16.7,17.6,20.4])
                    for d in (-1,1):
                        pipe(group,[(s*(38-10*d),y0,depth,1.28),(s*38,y0+5,depth+3+.55*d,1.23),
                                    (s*(38+10*d),y0+10,depth+.33,1.23)],trim,sides=5,steps=2)
                        oval(group,(s*(38-10*d),y0,depth),(2,2,1.9),metal,steps=4,sides=6)
        else:
            rings([(37,1032,-6,17,19),(37,1044,-4,18,23),(38,1053,5,19,32),
                   (39,1073,18,21,46)],lambda n:mix(dark,light,smooth(-.78,.56,n@SUN)))
        rings([(37,1045,-3,19,20),(38,1055,5,22,32),(40,1067,28,24.4,57),
               (41,1071,40,25.5,70),(41,1083,42,28,75),(41,1097,42,27,75)],
              hide,(.9,shoe),sides=24)
        rings([(41,1095,42,27,75),(41,1098,42,29,77),(41,1108,42,29,77),
               (41,1112.5,42,27,74),(41,1112.8,42,.1,.1)],
              lambda n:mix(shoe,'946346',.45*smooth(-.9,.8,n@SUN)),(.76,shoe),sides=24)
        rings([(41,1097,42,29.6,77.6),(41,1100,42,29.6,77.6)],trim,steps=1,sides=24)
        if top>=1040:
            pipe(group,[(s*(41+x0),1066,90-.034*x0*x0,4.6,3) for x0 in [-22,-12,0,12,22]],
                 hide,(.58,shoe),sides=7)
            pipe(group,[(s*(41+x0),1066+y0,94,1.7) for x0,y0 in
                        [(-7,-5),(7,-5),(7,5),(-7,5),(-7,-5)]],metal,steps=2,sides=6)
