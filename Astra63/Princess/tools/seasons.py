"""Build the three alternate gardens in the salon's world coordinates."""
from pathlib import Path
import random

import numpy as np

import garden as g
import mesh
from decor import ball, box, lathe, rod, surface
from mesh import mix, smooth, rgb

# Shadow and sunlit pigments, respectively. Keep the linden trees distinct
# from the much closer shrubs and preserve their hand-painted value structure.
PALETTES = {
    'Spring': {
        g.GROVE: ('bd5681','fff8ef'), g.BLOOM: ('ef69a0','fff2e6'),
        g.HEDGE: ('438574','d6ef89'), g.LEAF: ('316952','cadb77'),
    },
    'Autumn': {
        g.GROVE: ('932e40','ffb534'), g.BLOOM: ('ed6926','fff190'),
        g.HEDGE: ('9b4131','fac255'), g.LEAF: ('6a302e','f07235'),
    },
    'Winter': {
        g.GROVE: ('254562','96bacf'), g.BLOOM: ('b2cdec','ffffff'),
        g.HEDGE: ('263958','68909d'), g.LEAF: ('21485c','91b4b8'),
    },
}


def pigments(season):
    for group,(dark,light) in PALETTES[season].items():
        for surfaces in mesh.PARTS[group].values():
            for p,n,c,_,_ in surfaces:
                lo,hi = {g.GROVE:(94,211),g.BLOOM:(104,247)}.get(group,(64,192))
                t = smooth(lo,hi,c.mean(axis=-1))
                if season=='Autumn' and group==g.GROVE:
                    # The maple on the west side turns a few days earlier.
                    t = np.clip(t*.85+np.where(p[...,0]<0,.22,-.07),0,1)
                c[:] = mix(dark,light,t)
                if season=='Winter':
                    snow = smooth(.07,.68,-n[...,1]+.44*t)
                    c[:] = mix(c,mix('bed1ec','ffffff',t),snow)
                    if group==g.BLOOM:
                        c[:] = mix('dce9fb','ffffff',t)
    if season=='Winter':
        for name in (g.RAIL,g.STONE,g.URN):
            for surfaces in mesh.PARTS[name].values():
                for _,_,c,_,_ in surfaces:
                    c[:] = c*[.85,.92,1.09]+[1,3,10]


def fir(x,y,h):
    name = 'Winter | Snow-laden firs'
    z = g.ground(y)
    rod(name,(x,y,z),(x,y,z+h*.85),h*.04,'453d4e',8)
    for i in range(5):
        t = i/5
        a,u = np.meshgrid(np.linspace(0,np.pi*2,37), [0,.085,.16,.31,.72,1])
        sway = .057*np.sin(11*a+2*i)+.04*np.sin(7*a-i)
        r = h*(.29-t*.22)*((1-u)**1.4+.006)*(1+sway)
        base = z+h*(.08+.65*t)
        height = base+h*(.4*u+.39*sway*(1-u))
        p = np.stack([x+r*np.cos(a),y+r*np.sin(a),height],-1)
        sun = .5+.21*np.cos(a)+.2*np.sin(7*a)+sway
        c = mix('284458','71a2ad',sun)
        c[2:] = mix('a2b4de','fbfdff',sun[2:]*.85+u[2:]*.45)
        surface(name,p,c,twoside=True)


def snowman():
    name = 'Winter | A visitor in a scarlet scarf'
    x,y = 2.56,11.25
    p = np.array([x,y,g.ground(y)])
    ball(name,p,(.81,.66,.1),'c1d6eb')
    ball(name,p+[0,0,.49],(.51,.45,.55),'f9fcff',22,14)
    ball(name,p+[0,0,1.19],(.388,.35,.37),'fffaff',22,14)
    lathe(name,p+[0,0,1.41],[(0,.44),(.05,.44),(.07,.29),(.36,.31)],'3a3048',24)
    lathe(name,p+[0,0,1.49],[(0,.309),(.094,.312)],'cd3b50',24)
    lathe(name,p+[0,0,.845],[(0,.345),(.055,.404),(.173,.381)],'b52747',24)
    box(name,p+[-.147,-.415,.747],(.147,.113,.4),'c42d44',-.12)
    box(name,p+[-.147,-.416,.615],(.15,.119,.044),'ffe4aa',-.12)
    for s in [-1,1]:
        ball(name,p+[s*.141-.05,-.329,1.246],(.04,.043,.045),'3a2739')
        rod(name,p+[s*.37,0,.61],p+[s*.81,.035,1.07],.027,'61374a',6)
        rod(name,p+[s*.71,.029,.97],p+[s*.71,.031,1.14],.018,'61374a',6)
    rod(name,p+[-.04,-.342,1.169],p+[-.229,-.58,1.12],.071,'fa8731',12,top=.011)
    for z in [.34,.53,.72]:
        ball(name,p+[0,-.438,z],(.044,.044,.044),'443547')
    for a in np.linspace(-1,1,5):
        ball(name,p+[a*.129-.052,-.324,1.026+.05*a*a],(.016,.021,.017),'493045',6,4)


def drift(season):
    rng = random.Random(807)
    snow = season=='Winter'
    colors = {'Spring':['fff4e8','ff9cb5','ffdee4'], 'Autumn':['f99728','af363e','ffd242'],
              'Winter':['fffefa','ffffff','eaf7ff']}[season]
    name = season+' | '+{'Winter':'Snowflakes','Autumn':'Maple leaves','Spring':'Petals'}[season]
    count = 690 if snow else 285
    for i in range(count):
        y = rng.uniform(5.6,19)
        x = rng.uniform(-.46,.46)*(y+1.72)
        landed = i<count//4
        z = max(.014,g.ground(y)+.018) if landed else rng.uniform(.18,5.9)
        r = rng.uniform(.008,.031) if snow else rng.uniform(.019,.052)
        a = rng.uniform(0,np.pi*2)
        u = np.array([np.cos(a),0,np.sin(a)])*r
        v = np.array([-np.sin(a),0,np.cos(a)])*r
        if landed:
            u,v = u[[0,2,1]],v[[0,2,1]]
        p = np.array([x,y,z])
        tint = rng.choice(colors)
        if snow:
            surface(name,[[p-u,p-v],[p+v,p+u]],tint)
            if i%13==0:
                surface(name,[[p-u*2.5,p-.27*v],[p+.27*v,p+u*2.5]],tint)
                surface(name,[[p-.27*u,p-2.5*v],[p+2.5*v,p+.27*u]],tint)
        else:
            mid = p+[0,-.01,.012]
            surface(name,[[p-u,p-u*.91,p-u*.82],[p-.6*v,mid,p+.65*v],
                          [p+u*.84,p+u,p+u*1.06]],tint,twoside=True)


def generate(season):
    mesh.PARTS.clear()
    mesh.IMAGES.clear()
    g.garden(season)
    pigments(season)
    if season=='Winter':
        for tree in [(-4.82,15.5,4.37),(-6.5,16,3.33),(5.41,15.65,4.82),
                     (7.47,18.65,3.62),(4.45,17,3.27),(-3.77,17.2,3.8)]:
            fir(*tree)
        snowman()
    drift(season)
    (mesh.ROOT/'seasons').mkdir(exist_ok=True)
    mesh.export(Path('seasons')/(season+'.glb'))


if __name__=='__main__':
    for label in PALETTES:
        generate(label)
