"""Original costume clusters, with the cloth pinned independently at shoulder and belt."""
from math import sin, cos, tau

from ink import Ink


def saturate(value):
    return max(0., min(1., value))


def cloak(image, phase, rise, collar=False):
    t=phase*tau
    def drift(x,y):
        if collar:
            loose=saturate((34-x)/12)*saturate((y-22)/6)
            return (x-.58*cos(t)+loose*1.11*sin(t-.62),
                    y+rise+loose*.8*sin(2*t-.52))
        loose=max(saturate((31-x)/22)*saturate((y-24)/11),
                  .24*saturate((y-28)/12))
        lag=.42+.80*loose
        return (x-.50*(1-loose)*cos(t)+loose*(1.78*sin(t-lag)+.55*cos(2*t-.14)),
                y+rise+loose*(2.12*sin(t-lag)+.52*sin(2*t-.87)))
    p=Ink(image,drift)
    if collar:
        p.plane('ivy',(29,23),(32,23),(35,24),(36,25),(37,27),(35,27),(34,26),
            (32,27),(30,28),(28,29),(25,29),(22,29),(21,28),(23,27),(26,26),
            (27,25),rim='pine')
        p.plane('moss',(28,25),(31,24),(33,25),(30,26),(28,27),(24,28),(26,26))
        p.line('gold',(21,28),(23,29),(26,29),(29,28),(31,27),(33,26))
        p.line('butter',(23,28),(25,29));p.dots('sage',(28,27),(30,26))
        p.dots('bronze',(33,24),(35,26));p.dots('butter',(34,25))
        return
    # Petal-pink lining turns out under the advancing gold-bound edge.
    p.plane('mulberry',(31,24),(33,26),(33,34),(31,38),(29,41),(27,42),
        (26,41),(24,42),(23,41),(21,42),(19,41),(17,41),(15,40),(14,39),
        (11,39),(9,38),(10,36),(16,33),(22,30),(27,26),rim='wine')
    p.plane('rose',(14,36),(18,34),(23,33),(28,32),(31,34),(30,37),(28,40),
        (25,40),(24,41),(22,40),(20,41),(17,40),(16,38),(12,38))
    p.line('petal',(17,39),(19,40),(20,40));p.dots('petal',(23,40),(27,39))
    # The near panel rises into a fork; the farther panel has a smooth round hem.
    p.plane('ivy',(31,23),(33,25),(32,29),(33,34),(31,37),(29,39),(26,40),
        (23,40),(20,39),(18,40),(15,43),(13,44),(13,42),(14,39),(12,37),
        (10,37),(8,39),(6,40),(7,36),(9,34),(12,32),(18,31),(22,29),(26,27),
        (29,24),rim='pine')
    p.plane('moss',(29,25),(28,28),(24,31),(20,33),(16,34),(12,34),(9,36),
        (10,34),(13,32),(18,32),(22,30),(25,29))
    p.plane('pine',(31,27),(30,31),(27,33),(26,36),(27,38),(29,38),
        (26,39),(23,39),(20,38),(17,40),(19,37),(22,35),(24,31))
    p.line('sage',(24,30),(21,32),(18,33),(15,33))
    p.line('bronze',(6,40),(7,36),(10,33),(14,32),(17,32))
    p.line('gold',(7,39),(8,36),(10,34),(13,33),(16,32))
    p.line('butter',(8,37),(9,35),(11,34))
    p.line('gold',(13,42),(13,43),(16,41),(18,39),(20,38))
    p.line('bronze',(17,38),(18,36),(20,35))
    p.dots('gold',(16,39),(17,37),(19,36),(22,37),(25,38))
    p.line('gold',(21,38),(23,39),(26,39),(29,38))


def silhouette(phase,rise,x,y):
    t=phase*tau
    waist=saturate((y-25)/9)
    loose=saturate((y-32)/9)
    side=max(-1.,min(1.,(x-32)/9))
    spread=cos(2*t-.65)
    return (x+(.79*waist-.54*(1-waist))*cos(t)+loose*(.73*sin(t-.63)+.93*side*spread),
            y+rise+loose*(.66*side*cos(t-.50)-.52*spread))


def clothes(image,phase,rise):
    p=Ink(image,lambda x,y:silhouette(phase,rise,x,y))
    # The waist tucks behind a sunflower-yellow belt and three pointed leaves.
    p.plane('ivy',(29,24),(34,24),(36,25),(37,27),(38,28),(38,30),(37,31),
        (37,33),(39,35),(36,37),(29,37),(26,35),(28,32),(28,30),(27,27),
        rim='pine')
    p.plane('fawn',(30,24),(33,24),(35,25),(37,27),(37,29),(36,30),
        (32,30),(29,28),rim='lilac')
    p.plane('porcelain',(30,25),(33,25),(35,26),(36,27),(36,29),(33,29),(30,28))
    p.line('daisy',(32,25),(34,26),(35,26));p.line('fawn',(35,27),(34,29))
    p.plane('ivy',(29,29),(32,30),(36,30),(37,29),(37,32),(35,34),
        (30,34),(28,32),rim='pine')
    p.line('moss',(30,30),(30,32));p.line('gold',(35,30),(36,31),(35,33))
    p.dots('butter',(35,31));p.dots('sage',(32,31))
    # Cream scallops and a rose-bound hem support the bright skirt silhouette.
    p.plane('fawn',(29,33),(35,32),(38,34),(39,36),(41,38),(43,39),(43,40),
        (41,41),(40,41),(39,42),(37,41),(36,42),(34,42),(33,41),(31,42),
        (30,41),(29,42),(27,41),(25,41),(24,40),(22,40),(22,38),(25,36),
        rim='wine')
    p.plane('porcelain',(24,38),(28,36),(37,36),(40,38),(42,39),(41,40),
        (39,40),(38,41),(37,40),(35,41),(33,40),(31,41),(30,40),(28,41),
        (27,40),(25,40),(24,39))
    p.dots('daisy',(25,39),(27,39),(30,40),(35,40),(38,40),(41,39))
    p.line('rose',(23,38),(25,39),(27,39));p.dots('mulberry',(32,39),(40,39))
    p.plane('pistachio',(29,32),(35,32),(37,33),(38,35),(39,36),(41,37),(42,38),
        (40,39),(38,39),(36,38),(34,39),(32,39),(30,38),(28,39),(27,39),
        (25,38),(23,38),(24,36),(27,34),rim='fern')
    p.plane('chartreuse',(27,35),(30,33),(34,33),(37,34),(38,36),(40,37),(40,38),
        (37,37),(35,38),(32,38),(30,37),(28,38),(25,37))
    p.plane('pollen',(30,34),(32,33),(34,33),(34,35),(32,36),(30,36),(28,37))
    # A pair of opposing leaves and a third woven sprig have deliberate negative space.
    p.line('fern',(32,37),(31,36),(30,36));p.line('fern',(32,37),(33,36),(34,35))
    p.dots('moss',(30,35),(31,36),(33,35));p.dots('fern',(34,36))
    p.line('fern',(37,37),(36,36),(35,36));p.dots('moss',(38,36),(39,36))
    p.dots('fern',(27,36),(28,37));p.dots('pollen',(34,37),(39,37))
    # Overlapping botanical overskirt with two gold leaf veins.
    p.plane('moss',(29,32),(35,32),(37,33),(39,35),(37,35),(35,34),
        (34,36),(32,36),(31,34),(28,36),(26,35),(27,34),rim='ivy')
    p.line('gold',(28,35),(30,33),(31,33));p.line('pistachio',(32,33),(33,35))
    p.line('pollen',(34,33),(35,33),(37,34))
    p.plane('boot',(28,31),(31,32),(35,31),(37,31),(37,32),(33,33),
        (30,33),(27,32),rim='cocoa')
    p.dots('copper',(29,32),(32,32));p.dots('gold',(35,32));p.dots('porcelain',(36,31))


def quiver(image,phase,rise):
    t=phase*tau
    def hinge(x,y):
        loose=saturate((37-y)/13)
        return x+.62*cos(t)+loose*.75*sin(t-.6),y+rise+loose*.43*sin(2*t-.63)
    p=Ink(image,hinge)
    for x,y in [(19,25),(21,25),(23,24)]:
        p.line('cocoa',(x,y),(x+4,33))
        p.plane('rose',(x-1,y-1),(x,y),(x,y-1),(x+1,y-.5),(x+2,y+2),
            (x+1,y+3),(x-1,y+1),rim='wine')
        p.line('petal',(x-1,y-1),(x+1,y+1))
    p.plane('boot',(20,31),(25,29),(27,30),(28,35),(27,37),(25,38),
        (23,37),(21,34),rim='cocoa')
    p.line('copper',(21,31),(23,31),(25,30))
    p.line('sienna',(22,33),(23,35),(24,36));p.dots('gold',(22,32),(26,36))
