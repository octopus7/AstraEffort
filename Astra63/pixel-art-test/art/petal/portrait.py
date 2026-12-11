"""Portrait, high-bound ribbon and a pair of overlapping hand-pixelled curls."""
from math import cos, sin, tau

from ink import Ink, snap


def ponytail(image, phase, rise):
    t=tau*phase
    attach=snap(rise*.85)
    def strands(delay,travel):
        def warp(x,y):
            free=max(0.,min(1.,(26-x)/18))
            wind=t-delay-.72*free
            return (x+free*(1.06*cos(wind)+.24*sin(2*wind)),
                    y+attach+free*travel*(sin(wind)+.17*cos(2*wind+.30)))
        return Ink(image,warp)
    back=strands(.82,1.64)
    # The shady long lock first dips below the near one, then turns into the light.
    back.plane('ochre',(26,9),(28,11),(28,16),(26,20),(23,23),(19,25),(15,25),
       (12,24),(9,23),(7,24),(6,26),(7,28),(9,29),(12,28),(11,30),(9,31),
       (6,30),(4,28),(3,25),(4,22),(7,19),(11,18),(15,18),(19,19),
       (22,17),(24,13),rim='umber')
    back.plane('marigold',(25,12),(26,14),(25,18),(23,21),(20,23),(16,24),
       (13,23),(11,22),(9,22),(7,23),(5,25),(5,27),(7,29),(6,29),
       (4,27),(4,24),(6,21),(9,20),(12,19),(16,20),(20,20),(23,17))
    back.plane('apricot',(25,16),(24,19),(21,22),(18,23),(15,23),(12,22),
       (10,21),(7,22),(5,24),(6,22),(8,20),(11,20),(14,20),(17,21),
       (20,21),(23,19))
    back.line('butter',(5,26),(5,24),(7,22),(9,21))
    back.line('marigold',(6,28),(7,29),(9,30),(10,30))
    back.dots('apricot',(8,29),(10,29))
    p=strands(.26,1.18)
    # Upper mass has an arched silhouette and a notched point distinct from the long curl.
    p.plane('ochre',(26,8),(28,9),(28,12),(26,16),(24,18),(21,20),(18,21),
       (15,20),(13,18),(11,17),(9,17),(7,19),(6,20),(5,20),(5,17),
       (6,14),(8,12),(11,10),(14,9),(18,9),(21,10),(24,10),rim='umber')
    p.plane('marigold',(26,9),(27,10),(26,13),(24,16),(22,18),(19,20),(17,20),
       (14,18),(12,16),(10,16),(8,16),(7,17),(6,19),(6,16),(8,13),(11,11),
       (15,10),(18,10),(22,12),(24,11))
    p.plane('apricot',(25,10),(25,13),(23,16),(20,18),(17,18),(15,17),
       (13,15),(10,15),(8,16),(7,17),(8,14),(10,12),(13,11),(17,11),
       (20,12),(22,13),(24,12))
    p.plane('butter',(24,12),(22,15),(20,16),(18,16),(15,14),(13,13),
       (10,13),(8,15),(9,13),(12,11),(15,11),(18,12),(21,14))
    p.line('ray',(9,13),(11,12),(14,11),(16,11))
    p.line('butter',(16,16),(18,17),(20,17))
    p.line('marigold',(26,14),(24,17),(21,19))
    p.dots('butter',(6,17),(7,15))


def _ribbon(image,phase,dy):
    t=tau*phase
    def fold(x,y):
        loose=max(0,min(1,(24-x)/10))*max(0,min(1,(y-7)/6))
        high=max(0,min(1,(9-y)/7))
        return (x+loose*.95*sin(t-.62)+high*.25*cos(t),
                max(2,y+dy+loose*1.05*cos(t-.75)+high*.20*sin(t-.21)))
    p=Ink(image,fold)
    # One loose streamer sweeps left; the second tapers behind the ear.
    p.plane('rose',(24,8),(26,9),(25,12),(23,14),(22,16),(21,17),(20,15),
       (18,15),(20,13),(22,11),(19,12),(16,13),(13,12),(14,11),(12,9),
       (15,9),(18,10),(21,10),rim='wine')
    p.line('petal',(14,9),(16,10),(19,11),(21,10))
    p.line('mulberry',(20,15),(21,13),(23,11))
    # A broad folded bow stands clear of the golden crown.
    p.plane('rose',(24,9),(23,7),(23,5),(24,3),(26,2),(28,3),(29,5),
       (28,7),(26,9),(25,11),rim='wine')
    p.plane('petal',(24,7),(24,5),(26,3),(27,3),(28,5),(27,7),(25,8))
    p.line('porcelain',(25,4),(26,3),(27,4))
    p.line('mulberry',(24,8),(25,7),(27,6))
    p.plane('rose',(24,9),(22,10),(20,10),(18,9),(16,8),(15,6),(15,4),
       (17,3),(20,3),(22,4),(24,6),(25,8),rim='wine')
    p.plane('petal',(16,4),(18,4),(20,4),(22,5),(23,7),(24,8),(22,8),
       (20,7),(18,7),(17,8),(16,6))
    p.line('porcelain',(17,4),(19,4),(21,5))
    p.line('mulberry',(18,8),(20,7),(22,8),(24,9))
    p.dots('rose',(18,8),(21,9))


def portrait(image,phase,rise):
    dy=snap(rise*.85)
    p=Ink(image,lambda x,y:(x,y+dy))
    # Nape, throat and profile. Each shaded plane is placed on the final 64 px grid.
    p.plane('ochre',(25,9),(28,7),(32,5),(37,5),(40,7),(42,10),(41,14),
       (39,17),(38,20),(37,22),(34,23),(32,22),(30,23),(28,22),(29,20),
       (26,21),(27,18),(25,19),(25,16),(24,14),rim='umber')
    p.plane('marigold',(26,10),(29,7),(33,6),(35,7),(33,10),(31,15),
       (30,18),(28,20),(29,17),(27,18),(26,16))
    p.line('apricot',(26,14),(27,11),(29,9))
    p.plane('peach',(32,19),(37,20),(38,22),(36,24),(35,26),(34,27),
       (31,26),(31,24),(32,22),rim='skin_line')
    p.plane('skin',(33,21),(36,21),(36,23),(35,25),(34,26),(32,26),(32,24))
    p.dots('cream',(33,25),(33,26))
    p.plane('skin',(31,11),(34,8),(38,8),(40,9),(41,11),(42,13),(42,16),
       (43,17),(44,18),(44,19),(43,19),(43,20),(42,21),(42,22),(41,23),
       (40,24),(37,24),(35,23),(33,22),(31,20),(30,17),(30,14),rim='skin_line')
    p.plane('cream',(32,13),(34,10),(37,9),(39,10),(40,12),(41,14),(41,16),
       (42,17),(43,18),(43,19),(42,19),(42,20),(41,21),(41,22),(40,23),
       (37,23),(35,22),(33,21),(32,19))
    p.line('peach',(31,17),(32,19),(33,20),(35,21))
    p.dots('rose',(34,19),(35,19))
    # Small smiling gesture, separate from the chin and the nose highlight.
    p.dots('skin_line',(40,21))
    p.dots('wine',(41,20))
    p.dots('porcelain',(41,22))
    p.dots('cream',(43,18))
    # The almond opening is a fixed miniature, with a single catchlight.
    p.tile(35,13,[
        ".bb...",
        "bqqqb.",
        "vWiWq.",
        ".Wgid.",
        "..ig..",
    ],{'b':'umber','q':'quill','v':'skin','W':'daisy','i':'glas','g':'iris','d':'cocoa'})
    # Sloping fringe, a broad light plane across the parted crown and a free curl at the cheek.
    p.plane('marigold',(25,12),(25,10),(27,8),(30,6),(33,5),(36,5),(39,6),
       (41,7),(42,9),(43,10),(43,12),(44,13),(43,14),(42,14),(42,15),
       (41,15),(41,12),(40,11),(40,12),(38,13),(37,13),(38,11),
       (36,12),(34,14),(33,16),(33,19),(34,20),(35,20),(35,22),
       (34,23),(32,22),(31,21),(30,18),(30,16),(29,17),(29,15),
       (27,16),(28,13),(26,14),rim='umber')
    p.plane('apricot',(26,11),(28,8),(31,7),(34,6),(37,6),(39,7),(41,9),
       (42,11),(42,13),(41,12),(40,10),(39,10),(38,12),(37,12),(37,10),
       (35,11),(33,14),(32,16),(32,18),(33,20),(32,20),(31,18),(31,15),
       (32,13),(30,14),(29,15),(30,12),(28,13))
    p.plane('butter',(27,10),(29,8),(32,7),(35,6),(37,6),(36,7),(33,8),
       (31,10),(30,11),(30,9),(28,11))
    p.line('ray',(29,8),(31,7),(34,6))
    p.line('marigold',(38,7),(36,9),(34,11),(33,12))
    p.line('butter',(38,8),(36,10),(35,11))
    p.line('butter',(39,7),(41,9),(42,11))
    p.line('butter',(32,16),(31,18),(32,20))
    p.line('apricot',(32,21),(33,22),(34,22))
    p.dots('ray',(33,21))
    # The fine backlit cowlick folds back onto the round crown.
    p.line('ochre',(36,6),(38,4),(40,4),(41,5),(41,7))
    p.line('butter',(38,5),(39,4),(40,5))
    _ribbon(image,phase,dy)
    # Expose the tapered ridge below the ribbon in a contrasting skin ramp.
    p.plane('skin',(18,14),(20,14),(24,15),(27,15),(29,16),(30,17),
       (30,19),(29,20),(27,20),(24,18),(21,17),(19,15),rim='umber')
    p.plane('peach',(20,15),(24,16),(27,16),(29,17),(29,19),(27,19),(25,18),(22,16))
    p.line('cream',(18,14),(20,14),(23,15),(25,15),(27,16))
    p.line('mulberry',(23,16),(25,17),(27,17),(28,18))
    p.dots('petal',(27,18));p.dots('gold',(29,19))
    # A single large daisy and two small leaves read at 1×.
    p.tile(23,7,[
        "...L...",
        "..WW.L.",
        ".pwWgL.",
        "WWggWWL",
        ".wGGoWW",
        ".LwWWL.",
        ".L.w.L.",
    ],{'L':'fern','g':'moss','w':'porcelain','W':'daisy','p':'fawn','G':'gold','o':'bronze'})
