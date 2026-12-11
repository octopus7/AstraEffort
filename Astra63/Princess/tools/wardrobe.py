"""Export clothes alone, in the same coordinate space as the dressed figure."""
from figure import ACTOR_SCALE, FLOOR, RATIO
from mesh import PARTS, ROOT, export


def save_outfit(name):
    from winter_shoes import LOOKS, footwear
    if name in LOOKS:
        footwear(name)
    if not PARTS or not all(part.startswith(name+' | ') for part in PARTS):
        raise ValueError('Group names should start with '+name+' | ')
    for groups in PARTS.values():
        for surfaces in groups.values():
            for points,*_ in surfaces:
                points[:,:,1] -= FLOOR
                points *= RATIO*ACTOR_SCALE
                points[:,:,1] -= .0028/.000418
    (ROOT / 'outfits').mkdir(exist_ok=True)
    export('outfits/'+name+'.glb')
