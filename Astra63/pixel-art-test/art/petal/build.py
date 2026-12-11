"""Build Petal's transparent native strips and a matching one-second GIF."""
import argparse
from fractions import Fraction
from pathlib import Path
from struct import iter_unpack

from PIL import Image, ImageChops, ImageColor, ImageFilter

from costume import cloak, clothes, quiver
from gait import body_y, limb_pose
from ink import SWATCH, layer
from limbs import arm, hand_frame, leaf_bow, leg
from portrait import ponytail, portrait


SAMPLES = (4, 6, 8, 12)
ASSETS = Path(__file__).resolve().parents[2] / 'assets'
RGBS = [ImageColor.getrgb(hex_color) for hex_color in SWATCH.values()]


def draw(phase):
    rise = body_y(phase)
    near, far = limb_pose(phase, True), limb_pose(phase, False)
    body = layer()
    cloak(body, phase, rise)
    ponytail(body, phase, rise)
    arm(body, far, False, phase)
    leg(body, far, False)
    leg(body, near, True)
    clothes(body, phase, rise)
    quiver(body, phase, rise)
    arm(body, near, True, phase)
    cloak(body, phase, rise, collar=True)
    portrait(body, phase, rise)
    return body


def strip(frames):
    image = Image.new('RGBA', (64*len(frames),64))
    for number, frame in enumerate(frames):
        image.paste(frame,(number*64,0))
    return image


def as_indexed(image):
    colors = {c:n+1 for n,c in enumerate(RGBS)}
    rgbpalette = bytes(v for c in [(0,0,0),*RGBS] for v in c)
    pixels = iter_unpack('4B', image.tobytes())
    values = bytes(colors[(r,g,b)] if a else 0 for r,g,b,a in pixels)
    native = Image.frombytes('P',image.size,values)
    native.putpalette(rgbpalette.ljust(768,b'\x00'))
    return native


def gif_file(destination,frames):
    indexed = [as_indexed(frame) for frame in frames]
    # GIF stores centiseconds. Rounding absolute frame boundaries avoids drift.
    timing = [10*(round(100*(i+1)/len(frames))-round(100*i/len(frames))) for i in range(len(frames))]
    indexed[0].save(destination, save_all=True, append_images=indexed[1:],
                    optimize=False, background=0, transparency=0, disposal=2,
                    loop=0, duration=timing)
    with Image.open(destination) as test:
        assert test.n_frames == len(frames)
        elapsed = 0
        for i,frame in enumerate(frames):
            test.seek(i)
            elapsed += test.info['duration']
            assert test.convert('RGBA').tobytes() == frame.tobytes(), f'GIF differs at frame {i}'
        assert elapsed == 1000


def on_matte(image,color):
    base = Image.new('RGBA',image.size,color)
    base.alpha_composite(image)
    return base.convert('RGB')


def bow_clearance(phase):
    head, bow = layer(), layer()
    portrait(head, phase, body_y(phase))
    pose = limb_pose(phase, False)
    grip = hand_frame(pose, False, phase)(1.93,.03)
    leaf_bow(bow, grip, phase)
    h, b = head.getchannel('A'), bow.getchannel('A')
    for radius in range(1,12):
        if ImageChops.multiply(h.filter(ImageFilter.MaxFilter(2*radius+1)), b).getbbox():
            return radius-1
    return 11


def proofs(directory,frames):
    directory.mkdir(parents=True,exist_ok=True)
    twelve=frames[12]
    # Neutral and dusk grounds make selective outlines and transparent gaps visible.
    proof=Image.new('RGB',(6*64,2*64))
    for i, f in enumerate(twelve):
        base=on_matte(f, ('#9b9088','#5b526c')[(i//6)%2])
        proof.paste(base,((i%6)*64,(i//6)*64))
    proof.resize((proof.width*3,proof.height*3),Image.Resampling.NEAREST).save(directory/'contact.png')
    first=twelve[0]
    on_matte(first,'#5c596e').resize((384,384),Image.Resampling.NEAREST).save(directory/'phase-00.png')
    head=layer()
    portrait(head,0,body_y(0))
    head.crop((12,0,47,28)).resize((350,280),Image.Resampling.NEAREST).save(directory/'portrait.png')
    native=Image.new('RGB',(64*6,128))
    for i,f in enumerate(twelve):
        native.paste(on_matte(f,'#5c596e'),(i%6*64,i//6*64))
    native.save(directory/'native.png')
    # A close crop of the five deepest rebounds shows the gap at eye level.
    focus = Image.new('RGB',(30*5,30),'#5c596e')
    for i,n in enumerate((4,5,6,7,8)):
        focus.paste(on_matte(twelve[n].crop((30,8,60,38)),'#5c596e'),(30*i,0))
    focus.resize((focus.width*4,focus.height*4),Image.Resampling.NEAREST).save(directory/'bow-clearance.png')
    segs=Image.new('RGB',(6*38,2*24),'#7b7887')
    for i in range(12):
        p=i/12
        q=layer()
        leg(q,limb_pose(p,True),True)
        s=q.crop((18,37,56,61))
        segs.paste(on_matte(s,'#7b7887'),((i%6)*38,(i//6)*24))
    segs.resize((segs.width*4,segs.height*4),Image.Resampling.NEAREST).save(directory/'near-leg.png')


def build(proof_dir=None):
    ASSETS.mkdir(exist_ok=True,parents=True)
    phases=sorted({Fraction(i,n) for n in SAMPLES for i in range(n)})
    master={f:draw(float(f)) for f in phases}
    for phase,img in master.items():
        alpha=img.getchannel('A')
        extrema=set(alpha.tobytes())
        x0,y0,x1,y1=alpha.getbbox()
        assert extrema == {0,255} and 0<x0<x1<64 and 2<=y0<=4 and y1==60, (phase,img.getbbox(),extrema)
        assert bow_clearance(float(phase)) >= 2, f'Bow too close to face at {phase}'
    sequences={n:[master[Fraction(i,n)] for i in range(n)] for n in SAMPLES}
    for n,frames in sequences.items():
        exact=strip(frames)
        target=ASSETS/f'petal-{n:02}.png'
        exact.save(target)
        with Image.open(target) as test:
            assert test.mode=='RGBA' and test.size==(64*n,64) and exact.tobytes()==test.tobytes()
    gif_file(ASSETS/'petal-12.gif',sequences[12])
    if proof_dir:
        proofs(proof_dir,sequences)
    print(f'{len(master)} distinct poses, strips {SAMPLES}, GIF 12 frames / 1000 ms.')
    for i,frame in enumerate(sequences[12]):
        print(i,frame.getbbox())


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--proof-dir',type=Path)
    build(parser.parse_args().proof_dir)
