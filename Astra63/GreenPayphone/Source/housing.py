"""Pressed metalwork and the two operating hinges of the wall telephone."""
import math

import bpy
import numpy as np
from mathutils.geometry import delaunay_2d_cdt
from workshop import V, film_uv, add_bevel


def uv(u,v):
    return u/1122., 1-v/1402.


def rounded(x,z,w,h,r,n=9):
    corners = [(1,1),(-1,1),(-1,-1),(1,-1)]
    out = []
    for i,(sx,sz) in enumerate(corners):
        for j in range(n+1):
            a = (i+j/n)*math.pi*.5
            out.append((x+sx*(w*.5-r)+r*math.cos(a), z+sz*(h*.5-r)+r*math.sin(a)))
    return out


def assign(obj,g,face_ids,mat,project):
    me = obj.data
    index = len(me.materials)
    me.materials.append(g.materials[mat])
    for i in face_ids:
        me.polygons[i].material_index = index
    film_uv(obj,[project(*(obj.location+v.co)) for v in me.vertices])
    return obj


def print_face(g,name,x,z,w,h,r,y,thick,mat,finish,rect=None,bevel=.006,slope=0):
    """Rolled straight sides with a planar printed face. Front is toward -Y."""
    outline = rounded(x,z,w,h,r)
    rings = [[(xx,y+d+slope*(zz-z),zz) for xx,zz in outline] for d in (thick,0)]
    obj = g.loft(name,rings,mat)
    if finish:
        u0,v0,u1,v1 = rect
        def reg(xx,yy,zz):
            return uv(u0+(.5+(xx-x)/w)*(u1-u0),v0+(.5-(zz-z)/h)*(v1-v0))
        assign(obj,g,[-1],finish,reg)
    add_bevel(obj,min(thick*.42,bevel))
    return obj


def pierced(g,name,outline,holes,y,depth,metal,front=None,project=None,edge=.006):
    loops = [outline]+list(holes)
    points,edges,ranges = [],[],[]
    for loop in loops:
        ids = list(range(len(points),len(points)+len(loop)))
        ranges.append(ids)
        edges.extend(zip(ids,ids[1:]+ids[:1]))
        points.extend(map(V,loop))
    vertices,_,triangles,ids,_,_ = delaunay_2d_cdt(points,edges,[],1,1e-7)
    mapping = {j:i for i,group in enumerate(ids) for j in group}
    def contains(loop,px,pz):
        last = loop[-1]
        result = False
        for x,z in loop:
            if (z>pz)!=(last[1]>pz) and px<x+(pz-z)*(last[0]-x)/(last[1]-z):
                result = not result
            last = x,z
        return result
    n = len(vertices)
    faces,visible = [],[]
    for tri in triangles:
        x,z = sum((vertices[i] for i in tri),V((0,0))) / len(tri)
        if any(contains(loop,x,z) for loop in holes):
            continue
        visible.append(len(faces))
        faces.extend((tuple(tri),tuple(i+n for i in reversed(tri))))
    for k,loop in enumerate(ranges):
        for a,b in zip(loop,loop[1:]+loop[:1]):
            i,j = mapping[a],mapping[b]
            face = (j,i,i+n,j+n)
            faces.append(face if k==0 else tuple(reversed(face)))
    verts = [(x,(y(z) if callable(y) else y)+offset,z) for offset in (0,depth) for x,z in vertices]
    obj = g.mesh(name,verts,faces,metal,edge)
    if front:
        assign(obj,g,visible,front,project)
    return obj


def rim(g,name,x,z,profiles,mat,slope=0):
    rings = [[(xx,yy+min(slope*(zz-z),.037-yy) if slope else yy,zz) for xx,zz in rounded(x,z,w,h,r)] for w,h,r,yy in profiles]
    return g.loft(name,rings,mat,caps=False,closed=True)


def case(g,door):
    # Front lip folded back into the deep shell. Interior ends in a separate liner.
    rim(g,'Stove enamel • deep drawn cabinet',0,2.51,[
        (3.69,4.87,.22,1.542),(3.79,4.97,.27,1.519),(3.834,5.014,.29,1.475),
        (3.84,5.02,.293,1.412),(3.84,5.02,.293,.183),(3.833,5.011,.289,.13),
        (3.801,4.98,.272,.097),(3.76,4.94,.251,.088),(3.668,4.848,.204,.088),
        (3.636,4.816,.189,.11),(3.631,4.811,.187,.146),(3.631,4.811,.187,1.493)],'enamel')
    print_face(g,'Enclosure • back pressing',0,2.51,3.744,4.927,.244,1.45,.105,'inner',None,bevel=.035)
    print_face(g,'Galvanised equipment liner',0,2.51,3.563,4.735,.136,1.40,.048,'steel',None,bevel=.018)
    for x in (-1.68,1.68):
        for z in (.217,4.808):
            g.rod('Stand-off collar',(x,1.53,z),(x,1.655,z),.089,'rubber')
            g.screw('Case fastener',(x,1.397,z),.043,'darksteel')
    for x in (-1.763,1.763):
        g.box('Rolled chassis rail',(x,1.272,2.49),(.049,.248,4.44),'inner')
    rim(g,'Sealing strip',0,2.51,[(3.767,4.962,.27,.092),(3.767,4.962,.27,.077),
                                  (3.734,4.927,.25,.076),(3.734,4.927,.25,.092)],'rubber')
    for x in (1.919,-1.919):
        for z in (.60,4.32):
            g.lathe('Side • fixing screw',(x,.91,z),(x,0,0),[(.056,-.005),(.059,.011),(.048,.024),(.012,.030)],'darksteel')
    opening = rounded(.463,.814,2.53,1.281,.105)
    slot = rounded(.835,3.891,.087,.467,.043)
    outer = rounded(.036,2.514,3.712,4.997,.27)
    def register(x,y,z):
        return uv(550.8+x*195.1,1112-198.3*z)
    pierced(door,'Front casting • enclosure and service cutouts',outer,[opening,slot],0,.080,
            'inner','body',register,.022)
    for z in (.452,3.34):
        for i in range(3):
            p = (-1.84,.055,z+i*.167)
            owner = g if i==1 else door
            owner.lathe('Door hinge • rolled ear',p,(0,0,1),[(.047,0),(.057,.009),(.057,.151),(.05,.159)],'enamel')
            owner.lathe('Door hinge • exposed bearing rim',p,(0,0,1),[(.052,0),(.057,.003),(.057,.012)],'brass')
        g.rod('Door hinge • hinge pin',(-1.84,.055,z-.005),(-1.84,.055,z+.498),.022,'nickel')
        door.box('Door hinge • moving flange',(-1.763,.063,z+.245),(.178,.046,.444),'inner')
        g.box('Door hinge • fixed flange',(-1.871,.137,z+.248),(.073,.152,.108),'inner')


def canopy(g,fixed):
    # Cross sections in X,Z, swept front to back. The front edge gets a true
    # return hem, while the underside stays painted when the cover swings up.
    stations = []
    for i in range(21):
        a = math.pi*.5*i/20
        stations.append((-1.649-.424*math.cos(a),4.641+.629*math.sin(a),121+111*(1-math.cos(a)),183-84*math.sin(a)))
    for i in range(1,83):
        t = i/82
        stations.append((-1.649+t*3.298,5.27+.014*math.sin(math.pi*t),232+626*t,99-10*t))
    for i in range(1,21):
        a = math.pi*.5*i/20
        stations.append((1.649+.424*math.sin(a),4.641+.629*math.cos(a),858+95*math.sin(a),89+85*(1-math.cos(a))))
    lengths = [0,.013,.045,.09,.158,.245,.36,.5,.65,.81,1.]
    vertices,coords,faces,indices = [],[],[],[]
    count = len(stations)
    for side in (0,1):
        for j,t in enumerate(lengths):
            for i,(x,z,u,v) in enumerate(stations):
                falloff = abs(x/2.073)**7
                y = -.64 + 2.116*t + .121*falloff*(1-t)
                up = .080*math.sin(t*math.pi/2) + .014*math.sin(t*math.pi)
                xx = x*(1-.027*t) - .039*side*(x/2.073)**9
                zz = z + up + falloff*.08*t - .041*side*(1-.6*falloff) - .172 - .062*(1-t)**3
                vertices.append((xx,y,zz))
                # Register the narrow chipping on the lip and roll the enamel
                # over the rest of the canopy without including the stone wall.
                back_u = 254+599*(u-121)/832
                back_v = 34-11*(u-121)/832
                depth = t**.64
                coords.append(uv(u+(back_u-u)*depth,v+(back_v-v)*depth+3.2*side))
                if j and i:
                    a = len(vertices)-1
                    face = (a-count-1,a-count,a,a-1)
                    faces.append(face if side==0 else tuple(reversed(face)))
                    indices.append(side)
    offset = len(lengths)*count
    perimeter = list(range(count))+[i*count+count-1 for i in range(1,len(lengths))]
    perimeter += list(range(offset-2,offset-count-1,-1))+[i*count for i in range(len(lengths)-2,0,-1)]
    for i,j in zip(perimeter,perimeter[1:]+perimeter[:1]):
        faces.append((j,i,i+offset,j+offset))
        indices.append(0 if i<count-1 else 1)
    hood = g.mesh('Canopy • chipped steel and folded lip',vertices,faces,'hood')
    hood.data.materials.append(g.materials['inner'])
    for index,p in enumerate(hood.data.polygons):
        p.material_index = indices[index]
        p.use_smooth = index < offset*2-len(perimeter)
    film_uv(hood,coords)
    add_bevel(hood,.006,2)
    for x in (-1.20,1.20):
        fixed.box('Rain hinge • shoe',(x,1.387,5.012),(.378,.169,.068),'inner',.019)
        g.box('Rain hinge • strap',(x,1.214,5.113),(.186,.411,.049),'darksteel')
        for i in range(3):
            a = x-.210+i*.14
            owner = g if i==1 else fixed
            owner.rod('Rain hinge • knuckle',(a,1.402,5.057),(a+.131,1.402,5.057),.058,'darksteel')
        fixed.rod('Rain hinge • spindle',(x-.231,1.402,5.057),(x+.22,1.402,5.057),.033,'brass')


def placards(g):
    print_face(g,'Ivory vitreous enamel • 공중전화',.992,4.528,1.45,.431,.052,-.057,.062,
               'brass','letters',(598,166,889,253),.011)
    for x in (.319,1.667):
        for z in (4.361,4.694):
            g.screw('Enamel • pan head screw',(x,-.057,z),.027,'brass')
    # An embossed mesh with real depth, sampled from the original stamped digits.
    ref = bpy.data.images['GreenPayphone_Concept.png']
    buf = np.empty(ref.size[0]*ref.size[1]*4,dtype=np.float32)
    ref.pixels.foreach_get(buf)
    source = buf.reshape(ref.size[1],ref.size[0],4)[::-1]
    x,z = -.236,.846
    w,h = .859,.456
    y = -.104
    print_face(g,'Anodised asset plate • backing',x,z,w+.019,h+.014,.044,y,.051,'nickel',None,bevel=.006)
    verts,faces,coords = [],[],[]
    for j in range(92):
        v = 901+j
        for i in range(173):
            u = 412+i
            sample = source[int((v/1402)*ref.size[1]),int((u/1122)*ref.size[0])]
            recess = .008*min(1.,max(0.,(.155-sample[1])/.139)) if 429<u<570 and 937<v<974 else 0
            verts.append((x+w*(i/172-.5),y-.009+recess,z+h*(.5-j/91)))
            coords.append(uv(u,v))
            if i and j:
                a = len(verts)-1
                if max(0,abs(i-86)-79)**2+max(0,abs(j-46)-39)**2<=49:
                    faces.append((a-174,a-173,a,a-1)[::-1])
    tag = g.mesh('관리번호 • pressed 82-0417',verts,faces,'stamp',smooth=True)
    film_uv(tag,coords)
    for dx in (-.381,.381):
        for dz in (-.173,.173):
            g.lathe('Plate • nickel rivet',(x+dx,-.115,z+dz),(0,-1,0),
                    [(.029,0),(.031,.005),(.029,.012),(.019,.022),(.009,.023)],'nickel',24)


def keypad(g):
    x,z = .762,2.554
    slope = .19
    bezel = rim(g,'Keypad • deep angled green bezel',x,z,[(1.665,1.823,.192,.172),(1.691,1.833,.194,-.168),
         (1.676,1.815,.182,-.206),(1.646,1.782,.167,-.230),(1.582,1.722,.146,-.245),
         (1.517,1.651,.132,-.244),(1.474,1.598,.123,-.221),(1.458,1.56,.121,-.183),
         (1.458,1.56,.12,.17)],'enamel',slope)
    def bezel_uv(xx,yy,zz):
        dz=zz-z
        return uv(699+201*(xx-x)+20*dz,598-195*dz)
    assign(bezel,g,range(40,240),'patina',bezel_uv)
    def plane(zz):
        return -.188+slope*(zz-z)
    keys = []
    for i in range(12):
        xx = x+(i%3-1)*.338
        zz = z+(1.5-i//3)*.306
        keys.append(rounded(xx,zz,.246,.225,.036,4))
    pierced(g,'Pushbutton • stainless mounting plate',rounded(x,z,1.476,1.588,.115),keys,plane,.043,'steel',edge=.006)
    legends = [(646,506),(713,506),(778,506),(638,564),(705,564),(772,564),
               (629,624),(699,624),(767,624),(620,686),(692,685),(762,685)]
    for i,(u,v) in enumerate(legends):
        xx = x+(i%3-1)*.338
        zz = z+(1.5-i//3)*.306
        pos = plane(zz)
        print_face(g,'Key • dust gasket',xx,zz,.249,.232,.030,pos-.005,.052,'rubber',None,slope=slope)
        name = 'Key '+ '123456789*0#'[i]
        print_face(g,name+' • plunger',xx,zz,.224,.203,.021,pos-.082,.091,'nickel',None,bevel=.018,slope=slope)
        print_face(g,name+' • legend',xx,zz,.198,.170,.015,pos-.087,.009,
                   'nickel','key',(u-19,v-15,u+19,v+15),.003,slope)
    for dx in (-.626,.626):
        for dz in (-.680,.680):
            g.screw('Keypad • retaining screw',(x+dx,plane(z+dz)-.005,z+dz),.041,'nickel')
    g.box('Keypad • rear insulator',(x,.026,z),(1.40,.055,1.54),'rubber')


def fixings(g):
    cx,cz = .835,3.891
    outside = rounded(cx,cz,.33,.67,.083)
    hole = rounded(cx,cz,.071,.451,.035)
    pierced(g,'Coin • polished throat',outside,[hole],-.078,.085,'nickel','silver',
            lambda x,y,z:uv(712+200*(x-cx),337-200*(z-cz)),.009)
    for dz in (-.277,.277):
        g.screw('Entry • countersunk stud',(cx,-.08,cz+dz),.028)
    for dx in (-.064,.064):
        g.box('Coin • intake cheek',(cx+dx,.184,cz),(.037,.217,.50),'darksteel')
    g.box('Coin • return slope',(cx,.215,cz-.234),(.164,.272,.024),'steel')
    # Push lever and the portion of the shaft visible behind the door.
    print_face(g,'Refund • bracket',1.259,3.778,.173,.344,.037,-.068,.072,'darksteel',None,bevel=.018)
    g.rod('Refund • shaft',(1.25,-.11,3.87),(1.25,.365,3.87),.045,'brass')
    g.rod('Refund • rocker axle',(1.159,-.088,3.875),(1.35,-.088,3.875),.045,'steel')
    yz = [(-.101,3.937),(-.140,3.90),(-.14,3.831),(-.161,3.789),(-.227,3.756),
          (-.242,3.726),(-.241,3.678),(-.207,3.653),(-.163,3.659),(-.154,3.693),(-.092,3.758),(-.077,3.918)]
    n = len(yz)
    verts = [(xx,y,z) for xx in (1.183,1.322) for y,z in yz]
    faces = [tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    g.mesh('Refund • curled finger lever',verts,faces,'nickel',.012)
    g.screw('Refund • pivot screw',(1.25,-.139,3.87),.031,'nickel')
    hole = rounded(.735,.798,.818,.622,.064)
    def hatch_uv(x,y,z):
        return uv(390+(x+.783)*199,1074-(z-.192)*197)
    pierced(g,'Safe • inset enamel door',rounded(.463,.814,2.486,1.233,.097),[hole],-.028,.113,
            'inner','body',hatch_uv,.011)
    edge = rim(g,'Safe • abraded rim',.463,.814,[(2.482,1.231,.097,-.016),(2.479,1.228,.095,-.028),
        (2.451,1.198,.082,-.038),(2.376,1.117,.057,-.035),(2.366,1.110,.051,-.019)],'inner')
    assign(edge,g,range(40,120),'patina',lambda x,y,z:uv(639.3+200*(x-.463),950.8-199*(z-.814)))
    rim(g,'Safe • rebate',.463,.814,[(2.59,1.34,.117,.043),(2.59,1.34,.117,.085),
         (2.453,1.195,.085,.085),(2.453,1.195,.085,.043)],'rubber')
    rim(g,'Refund • polished tray moulding',.735,.798,
        [(.866,.68,.078,.013),(.866,.68,.078,-.076),(.849,.659,.070,-.105),
         (.812,.631,.059,-.11),(.776,.593,.052,-.09),(.776,.593,.052,.01)],'nickel')
    g.box('Refund • shadow inside bin',(.735,.258,.805),(.808,.045,.614),'darksteel')
    for sign in (-1,1):
        g.box('Refund • cup cheek',(.735+sign*.399,.112,.796),(.043,.307,.623),'steel')
    g.box('Refund • bin floor',(.735,.104,.502),(.80,.306,.048),'steel')
    lip = g.box('Refund • tipping plate',(.735,.016,.705),(.757,.451,.047),'nickel',.019)
    lip.rotation_euler.x = math.radians(52)
    g.rod('Refund • rolled sill',(.36,-.126,.524),(1.109,-.126,.524),.026,'nickel')
    g.lathe('Cylinder • escutcheon',(1.439,-.032,.839),(0,-1,0),
            [(.136,0),(.155,.012),(.155,.025),(.146,.041),(.13,.046)],'brass')
    g.lathe('Cylinder • inner ring',(1.439,-.078,.839),(0,-1,0),[(.115,0),(.12,.006),(.118,.011)],'darksteel')
    print_face(g,'Cylinder • face',1.439,.839,.216,.216,.107,-.1,.012,'brass','silver',(811,923,854,967))
    g.rod('Cylinder • latch spindle',(1.439,.075,.839),(1.439,.225,.839),.087,'brass')
    g.box('Cylinder • latch tongue',(1.576,.227,.839),(.346,.05,.089),'steel',.014)
