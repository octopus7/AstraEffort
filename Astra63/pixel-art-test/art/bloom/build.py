"""Build the Bloom archer's 4, 6, 8 and 12 frame strips from painted-parts.png.

Run with Python, NumPy and Pillow. Optional --proof DIRECTORY draws contact sheets
and records tracked joints. --pose FRACTION renders a single inspection pose there.
"""

import argparse
import json
from fractions import Fraction
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from motion import Arm, EMPTY_TIP, GRIP, Step, bow, cape, core
from raster import PaintedPart, SIZE, rect


HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent.parent/'assets'
COUNTS = (4,6,8,12)


class Bloom:
    def __init__(self):
        with Image.open(HERE/'painted-parts.png') as src:
            atlas = src.convert('RGBA')
        core_mask = [(0,0),(655,0),(655,475),(731,734),(731,1023),(0,1023)]
        collar_mask = [(333,467),(352,415),(417,355),(474,333),(514,354),(552,383),
                       (549,395),(519,390),(507,403),(495,416),(473,430),(445,445),
                       (421,455),(395,464),(372,471),(351,476),(338,475)]
        self.core = PaintedPart(atlas,core_mask,18)
        self.collar = PaintedPart(atlas,collar_mask,12)
        self.cape = PaintedPart(atlas,rect(666,12,1253,435),18)
        leg = rect(734,447,932,1014)
        self.legs = {'near':PaintedPart(atlas,leg,11), 'far':PaintedPart(atlas,leg,11,shadow=True)}
        self.near_arm = PaintedPart(atlas,rect(939,501,1090,1017),12)
        far_arm_mask = [(1132,550),(1290,550),(1290,642),(1467,642),
                        (1467,801),(1132,801)]
        self.far_arm = PaintedPart(atlas,far_arm_mask,12,shadow=True)
        self.bow = PaintedPart(atlas,rect(1316,0,1527,609),12)
        # Use the actual lowest opaque texel of every sole column to ground
        # the articulated outlines, including the small block under the heel.
        raw = np.asarray(self.legs['near'].image.getchannel('A'))
        x0,y0 = self.legs['near'].origin
        contour = []
        for x in range(raw.shape[1]):
            ys = np.nonzero(raw[:,x]>127)[0]
            if ys.size and ys[-1]+y0>952:
                contour.append([x+x0,ys[-1]+y0+.55])
        self.sole = np.asarray(contour)

    def pose(self,phase):
        p = float(phase)
        arms = {s:Arm(p,s=='near') for s in ('near','far')}
        grip = arms['far'].map(GRIP)[0]
        marks = {}
        layers = {'cape':self.cape.render(lambda pts:cape(pts,p)),
                  'bow':self.bow.render(lambda pts:bow(pts,p,grip)),
                  'far-arm':self.far_arm.render(arms['far'].map)}
        for side in ('far','near'):
            step = Step(p,side=='near',self.sole)
            leg = self.legs[side].render(step.map)
            # Raster coverage has different subpixel phase on bent and flat
            # soles. Round the raster footprint around the same physical floor.
            above = np.asarray(leg.getchannel('A'))>=128
            rows = np.flatnonzero(above.any(axis=1))
            dy = int(479-round(step.clearance)-rows[-1])
            if dy:
                moved = Image.new('RGBA',(SIZE,SIZE))
                moved.paste(leg,(0,dy))
                leg = moved
            if step.clearance<.001:
                # Compress the contacting heel or toe against the stage while
                # preserving the antialiased edge at either end of the footprint.
                alpha = np.array(leg.getchannel('A'))
                row = alpha[479].astype(float)
                peak = row.max()
                alpha[479] = np.rint(row+(255-peak)*(row/peak)**3).astype(np.uint8)
                alpha[480:] = 0
                leg.putalpha(Image.fromarray(alpha))
            layers[side+'-leg'] = leg
            marks[side] = {key:xy+[0,dy] for key,xy in step.marks().items()}
            arm = arms[side]
            marks[side].update(shoulder=arm.shoulder,elbow=arm.elbow,wrist=arm.wrist)
            marks[side]['hand'] = arm.map(EMPTY_TIP if side=='near' else GRIP)[0]
        core_map = lambda pts:core(pts,p)
        layers.update(body=self.core.render(core_map),
                      near_arm=self.near_arm.render(arms['near'].map),
                      collar=self.collar.render(core_map))
        composite = Image.new('RGBA',(SIZE,SIZE))
        for plate in layers.values():
            composite.alpha_composite(plate)
        return composite,layers,marks


def contact_sheet(frames,count,tile,cols):
    board = Image.new('RGB',(tile*cols,tile*((count+cols-1)//cols)),'#9fafa2')
    for i in range(count):
        phase=Fraction(i,count)
        under=Image.new('RGBA',(tile,tile),('#b6c9b3','#98afa3')[i%2])
        ink=ImageDraw.Draw(under)
        ink.line((0,round(480/512*tile),tile-1,round(480/512*tile)),fill='#92a998',width=1)
        under.alpha_composite(frames[phase].resize((tile,tile),Image.Resampling.LANCZOS))
        board.paste(under,(i%cols*tile,i//cols*tile))
    return board


def export_strip(frames,count,size,path):
    sheet=Image.new('RGBA',(size*count,size))
    for index in range(count):
        frame=frames[Fraction(index,count)]
        if size!=SIZE:
            frame=frame.resize((size,size),Image.Resampling.LANCZOS)
        sheet.paste(frame,(size*index,0))
    sheet.save(path)


def inspect_pose(proof,p,frame,layers):
    name = str(p).replace('/','-')
    frame.save(proof/f'pose-{name}.png')
    bg=Image.new('RGBA',frame.size,'#a7b9aa')
    bg.alpha_composite(frame)
    bg.convert('RGB').save(proof/f'pose-{name}-matte.jpg',quality=95)
    if p==0:
        sub=proof/'layers'
        sub.mkdir(exist_ok=True)
        for label,art in layers.items():
            art.save(sub/f'{label}.png')


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out',type=Path,default=ASSETS)
    cli.add_argument('--proof',type=Path)
    cli.add_argument('--pose',type=Fraction)
    args=cli.parse_args()
    if args.pose is not None and args.proof is None:
        cli.error('--pose requires --proof')
    if args.proof:
        args.proof.mkdir(parents=True,exist_ok=True)
    hero=Bloom()
    phases=sorted({Fraction(i,n) for n in COUNTS for i in range(n)})
    if args.pose is not None:
        phases=[args.pose%1]
    frames,joints={},{}
    for p in phases:
        frame,layers,marks=hero.pose(p)
        frames[p]=frame
        joints[str(p)]={side:{k:xy.round(3).tolist() for k,xy in loc.items()} for side,loc in marks.items()}
        if args.proof:
            inspect_pose(args.proof,p,frame,layers)
    if args.pose is None:
        args.out.mkdir(parents=True,exist_ok=True)
        for n in COUNTS:
            export_strip(frames,n,SIZE,args.out/f'bloom-{n:02d}.png')
            export_strip(frames,n,64,args.out/f'bloom-{n:02d}-64.png')
        if args.proof:
            contact_sheet(frames,4,288,4).save(args.proof/'walk-04.jpg',quality=94)
            contact_sheet(frames,12,214,6).save(args.proof/'walk-12.jpg',quality=94)
            (args.proof/'joint-coordinates.json').write_text(json.dumps(joints,indent=2),encoding='utf8')


if __name__=='__main__':
    main()
