"""Four waterfront landmarks. All dimensions are metres in each building's local frame."""

from math import atan2, ceil, cos, hypot, pi, sin, sqrt

from citykit import Block


SOUTH = (1.0, 0.0)
EAST = (0.0, 1.0)
NORTH = (-1.0, 0.0)
WEST = (0.0, -1.0)


def _rounded(x0, x1, y0, y1, corners, segments=6):
    """Counterclockwise plan, with SW, SE, NE and NW corner radii."""
    sw, se, ne, nw = corners
    path = []
    for x, y, r, a in (
        (x1-se, y0+se, se, -pi/2), (x1-ne, y1-ne, ne, 0),
        (x0+nw, y1-nw, nw, pi/2), (x0+sw, y0+sw, sw, pi),
    ):
        if r == 0:
            path.append((x, y))
        else:
            for i in range(segments+1):
                angle = a + (pi/2)*i/segments
                path.append((x + r*cos(angle), y + r*sin(angle)))
    return path


def _pad(m, bounds, corners, base, top, material, cap=None, segments=6):
    ring = _rounded(*bounds, corners, segments)
    m.prism(ring, base, top, material, top=cap)
    return ring


def _strip(m, ring, z0, z1, material, period):
    """Carry the same metric UV continuously round straight and curved facade bays."""
    cx = (min(p[0] for p in ring) + max(p[0] for p in ring)) / 2
    cy = (min(p[1] for p in ring) + max(p[1] for p in ring)) / 2
    skin = [(cx + (x-cx)*1.004, cy + (y-cy)*1.004) for x, y in ring]
    u = 0.0
    for a, b in zip(skin, skin[1:]+skin[:1]):
        end = u + hypot(b[0]-a[0], b[1]-a[1]) / period
        m.face([(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1),
                (a[0], a[1], z1)], material, [(u,0), (end,0), (end,1), (u,1)])
        u = end


def _point(c, axis, across, z, out=0):
    return (c[0] + axis[0]*across + axis[1]*out,
            c[1] + axis[1]*across - axis[0]*out, z)


def _wall_box(m, c, axis, width, bottom, top, back, front, material, bevel=0):
    m.box(_point(c, axis, 0, (bottom+top)/2, (back+front)/2),
          (width, front-back, top-bottom), material, bevel=bevel, rot=atan2(axis[1],axis[0]))


def _print(m, c, axis, width, z0, z1, material, out=0.025, uv=None):
    corners = ((-width/2,z0), (width/2,z0), (width/2,z1), (-width/2,z1))
    m.face([_point(c, axis, x, z, out) for x,z in corners], material,
           uv if uv is not None else [(0,0),(1,0),(1,1),(0,1)])


def _lightbox(m, c, axis, width, z0, z1, material, border="cream", rim=0.08):
    _wall_box(m, c, axis, width+rim*2, z0-rim, z1+rim, -0.025, 0.095, border)
    _print(m, c, axis, width, z0, z1, material, 0.105)


def _metric_face(m, vertices, material, period=3.0):
    """Planar projection in surface metres, including steep hips and triangular returns."""
    a, b = vertices[:2]
    vx, vy, vz = (b[i]-a[i] for i in range(3))
    length = sqrt(vx*vx+vy*vy+vz*vz)
    ux, uy, uz = vx/length, vy/length, vz/length
    c = vertices[-1]
    dx, dy, dz = (c[i]-a[i] for i in range(3))
    parallel = dx*ux + dy*uy + dz*uz
    nx, ny, nz = dx-parallel*ux, dy-parallel*uy, dz-parallel*uz
    length = sqrt(nx*nx+ny*ny+nz*nz)
    if length < 0.00001:
        return
    nx, ny, nz = nx/length, ny/length, nz/length
    uv = []
    for p in vertices:
        x, y, z = (p[i]-a[i] for i in range(3))
        uv.append(((x*ux+y*uy+z*uz)/period, (x*nx+y*ny+z*nz)/period))
    m.face(vertices, material, uv)


def _rail(m, path, z, height=0.82):
    posts = [path[0]]
    for a,b in zip(path,path[1:]):
        length = hypot(b[0]-a[0], b[1]-a[1])
        if length < 0.01:
            continue
        for h,rad in ((height*.47,.030),(height,.043)):
            m.beam((*a,z+h), (*b,z+h), rad, "cream", segments=6)
        steps = max(1,ceil(length/2.05))
        for k in range(1,steps+1):
            t = k/steps
            posts.append((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t))
    for x,y in posts:
        m.cyl((x,y,z+height/2),.043,height,"#538B80",segments=6)


def _parasol(m, x, y, z, radius=1.13):
    m.cyl((x,y,z+.79),.043,1.58,"wood",segments=8)
    n = 10
    for i in range(n):
        a, b = 2*pi*i/n, 2*pi*(i+1)/n
        m.face([(x,y,z+1.82),(x+radius*cos(a),y+radius*sin(a),z+1.49),
                (x+radius*cos(b),y+radius*sin(b),z+1.49)],
               "coral" if i%2 else "cream")
    m.ellipsoid((x,y,z+1.84),(.065,.065,.065),"gold",segments=8,rings=4)


def _lounger(m, x, y, z, heading=0):
    def p(u,v,h):
        return (x+u*cos(heading)-v*sin(heading),
                y+u*sin(heading)+v*cos(heading),z+h)
    for side in (-.31,.31):
        m.beam(p(side,-.80,.30),p(side,.15,.32),.044,"wood",segments=6)
        m.beam(p(side,.15,.32),p(side,.68,.72),.044,"wood",segments=6)
        for end in (-.61,.44):
            m.beam(p(side,end,0),p(side,end,.34),.038,"wood",segments=6)
    m.face([p(-.30,-.79,.32),p(.30,-.79,.32),p(.30,.14,.34),p(-.30,.14,.34)],
           "awning",[(0,0),(1,0),(1,.63),(0,.63)])
    m.face([p(-.30,.14,.34),p(.30,.14,.34),p(.30,.68,.74),p(-.30,.68,.74)],
           "awning",[(0,.63),(1,.63),(1,1),(0,1)])


def _hotel():
    group, origin = "Architecture/Lido Hotel", (15,-25.8,0)
    def part(name):
        return Block(name,group,origin=origin)

    lobby = part("Lido | Terrazzo plinth and recessed lobby")
    _pad(lobby,(-8.39,8.39,-7.34,7.14),(.96,3.95,.57,.44),
         .015,.24,"#CAA383","#F1D6B3")
    _pad(lobby,(-7.93,7.99,-6.91,6.87),(.85,3.65,.55,.4),
         .24,.35,"#E8BE91","cream")
    g = _pad(lobby,(-6.98,6.68,-5.48,6.34),(1.05,3.25,.51,.46),
             .35,3.10,"#538B80")
    _strip(lobby,g,.58,2.78,"ribbon_glass",3.30)
    _lightbox(lobby,(-3.84,-5.49),SOUTH,2.50,.39,2.84,"lobby","#CAA383",.09)
    for x,y in ((-6.47,-5.83),(-.65,-6.01),(4.18,-5.45),(7.00,-2.66),(7.05,2.30)):
        lobby.cyl((x,y,1.71),.155,2.74,"cream",segments=14)
        lobby.cyl((x,y,.44),.207,.20,"#E9B778",segments=14)
        lobby.cyl((x,y,2.91),.205,.14,"#E8BE91",segments=14)
    _pad(lobby,(-6.77,-.20,-7.22,-4.94),(.83,.83,.28,.28),
         2.72,2.90,"coral","cream")
    _pad(lobby,(-6.82,-.15,-7.28,-4.90),(.87,.87,.29,.29),
         2.88,3.02,"chalk","#F1D6B3")
    for x in (-6.52,-.44):
        lobby.cyl((x,-6.42,.62),.30,.51,"#B97061",segments=12,top_radius=.37)
        lobby.ellipsoid((x,-6.42,.93),(.36,.36,.32),"leaf",segments=10,rings=5)
    lobby.finish()

    levels = [
        ("Lido | Promenade suite",(-7.39,7.47,-6.08,6.53),(1.04,3.77,.63,.53),
         (-7.86,7.97,-6.61,6.92),(1.35,4.03,.83,.69),3.00,3.38,5.53,"#7AB9AB"),
        ("Lido | Ocean suite",(-7.39,7.47,-6.08,6.53),(1.04,3.77,.63,.53),
         (-7.87,7.98,-6.62,6.93),(1.36,4.06,.83,.69),5.50,5.80,8.20,"#7AB9AB"),
        ("Lido | Setback veranda",(-7.23,6.45,-3.58,6.46),(.95,3.02,.59,.49),
         (-7.85,7.96,-6.60,6.91),(1.33,4.03,.82,.68),8.17,8.53,10.85,"#68ACA2"),
        ("Lido | Penthouse sun lounge",(-7.00,-.53,-.06,6.19),(.87,1.72,.55,.50),
         (-7.56,6.82,-3.96,6.79),(1.10,3.23,.77,.64),10.82,11.14,13.40,"#7AB9AB"),
    ]
    for name,bounds,corners,deck,deck_c,z0,z1,ceiling,color in levels:
        floor = part(name)
        _pad(floor,deck,deck_c,z0,z0+.095,"#68ACA2")
        _pad(floor,deck,deck_c,z0+.09,z1,"cream","terrace")
        ring = _pad(floor,bounds,corners,z1,ceiling,color)
        _strip(floor,ring,z1+.37,ceiling-.38,"ribbon_glass",3.25)
        # Solids at the stair core interrupt the glazing on the northern return.
        floor.box((bounds[0]+1.62,bounds[3]-.02,(z1+ceiling)/2),
                  (1.86,.17,ceiling-z1),color)
        floor.finish()

    deck = part("Lido | Pool deck, sun chairs and rails")
    _pad(deck,(-7.26,-.25,-.37,6.48),(1.01,1.90,.67,.59),
         13.37,13.67,"cream","roof")
    _pad(deck,(1.10,5.55,-.04,4.41),(.75,1.12,.90,.60),
         11.14,11.28,"wood","cream")
    _pad(deck,(1.24,5.41,.10,4.27),(.66,1.03,.81,.52),
         11.272,11.303,"#7AB9AB","#68ACA2")
    _pad(deck,(1.38,5.27,.24,4.13),(.57,.94,.72,.43),
         11.300,11.317,"#68ACA2","water")
    for v in (1.10,2.38):
        deck.beam((1.53,v,11.33),(2.32,v,11.33),.011,"#DCE4CC",segments=5)
    for y in (.70,1.05):
        deck.beam((5.66,y,11.15),(5.66,y,11.76),.034,"cream",segments=8)
        deck.beam((5.66,y,11.76),(5.30,y,11.76),.034,"cream",segments=8)
        deck.beam((5.30,y,11.76),(5.30,y,11.33),.034,"cream",segments=8)
    _lounger(deck,1.67,-1.63,11.14,-pi/2+.09)
    _lounger(deck,4.20,-1.60,11.14,-pi/2+.09)
    _parasol(deck,-4.90,-4.92,8.53,.94)
    deck.cyl((-4.90,-4.92,9.08),.38,.075,"cream",segments=14)
    for x,y in ((-5.69,-5.03),(-4.13,-4.95)):
        deck.cyl((x,y,8.81),.20,.13,"coral",segments=12)
        deck.cyl((x,y,8.65),.075,.24,"wood",segments=8)
    arc = [(3.85+3.79*cos(-pi/2+i*pi/12),-2.58+3.79*sin(-pi/2+i*pi/12))
           for i in range(7)]
    _rail(deck,[(-7.54,-4.45),(-7.54,-5.45),(-6.58,-6.37)]+arc+[(7.64,4.65)],8.53)
    _rail(deck,[(-7.25,-1.38),(-7.25,-2.80),(-6.48,-3.65),(3.55,-3.65),
                (4.70,-3.33),(5.52,-2.68),(6.23,-1.63),(6.49,-.68),(6.49,5.68)],11.14)
    for x in (-5.85,-1.37):
        deck.box((x,5.55,13.98),(.12,.12,.65),"wood")
        deck.box((x,3.73,13.98),(.12,.12,.65),"wood")
    for i in range(8):
        deck.box((-5.98+i*.68,4.64,14.37),(.24,2.31,.14),"#F1D6B3")
    deck.finish()

    sign = part("Lido | Sky sign and vertical hotel blade")
    for x in (-5.86,-1.72):
        sign.box((x,.66,13.94),(.13,.17,.65),"#538B80")
    _wall_box(sign,(-3.82,.56),SOUTH,5.78,14.07,15.51,-.06,.19,"coral",.06)
    _print(sign,(-3.82,.56),SOUTH,5.43,14.16,15.43,"sign_lido",.20)
    _print(sign,(-3.82,.56),NORTH,5.43,14.16,15.43,"sign_lido",.07)
    for x,z in ((-6.95,15.64),(-7.15,15.34)):
        sign.box((x,.47,(13.65+z)/2),(.10,.25,z-13.65),"#E9B778")
    blade = (-6.38,-6.73)
    for z in (4.05,7.29):
        sign.box((-6.38,-6.30,z),(.24,.85,.15),"dark_metal")
    _wall_box(sign,blade,EAST,1.19,3.24,9.69,-.14,.14,"coral",.045)
    _print(sign,blade,EAST,1.03,3.42,9.47,"sign_hotel_vertical",.148)
    _print(sign,blade,WEST,1.03,3.42,9.47,"sign_hotel_vertical",.148)
    sign.box((-6.38,-7.35,6.52),(.30,.085,6.23),"#E9B778")
    sign.finish()


def _arch(m, c, axis, width, base, top, pier_color="cream", elaborate=False):
    """Glazed opening with an exposed masonry reveal and relieved archivolt."""
    radius, rim = width/2, .145 if elaborate else .105
    spring = top-radius
    segments = 12
    angles = [pi*k/segments for k in range(segments+1)]
    lower = [(-radius,base),(radius,base),(radius,spring),(-radius,spring)]
    m.face([_point(c,axis,x,z,.045) for x,z in lower],"arch_glass",
           [(.274,.215),(.725,.215),(.725,.615),(.274,.615)])
    arch = [(radius*cos(a),spring+radius*sin(a)) for a in angles]
    m.face([_point(c,axis,x,z,.045) for x,z in arch],"arch_glass",
           [(.500+.225*cos(a),.615+.215*sin(a)) for a in angles])
    for a,b in zip(angles,angles[1:]):
        inner_a = (radius*cos(a),spring+radius*sin(a))
        inner_b = (radius*cos(b),spring+radius*sin(b))
        outer_a = ((radius+rim)*cos(a),spring+(radius+rim)*sin(a))
        outer_b = ((radius+rim)*cos(b),spring+(radius+rim)*sin(b))
        m.face([_point(c,axis,*p,.16) for p in (inner_a,outer_a,outer_b,inner_b)],pier_color)
        m.face([_point(c,axis,*outer_b,.16),_point(c,axis,*outer_a,.16),
                _point(c,axis,*outer_a,.008),_point(c,axis,*outer_b,.008)],pier_color)
        m.face([_point(c,axis,*inner_a,.16),_point(c,axis,*inner_b,.16),
                _point(c,axis,*inner_b,.04),_point(c,axis,*inner_a,.04)],"#CAA383")
    for side in (-1,1):
        q = _point(c,axis,side*(radius+rim/2),0)
        _wall_box(m,q,axis,rim,base,spring,.004,.16,pier_color)
        if elaborate:
            _wall_box(m,q,axis,rim+.13,spring-.10,spring+.055,-.01,.22,"chalk")
    _wall_box(m,c,axis,width+.40,base-.10,base+.045,.006,.22,pier_color)
    if elaborate:
        key = [(-.12,top-.07),(.12,top-.07),(.168,top+rim+.105),(-.168,top+rim+.105)]
        m.face([_point(c,axis,x,z,.19) for x,z in key],"chalk")


def _dial(m, c, axis, center_z, radius):
    n = 32
    def ring(r,depth):
        return [_point(c,axis,r*cos(2*pi*k/n),center_z+r*sin(2*pi*k/n),depth)
                for k in range(n)]
    rims = [ring(radius+.14,.035),ring(radius+.14,.18),
            ring(radius+.05,.21),ring(radius,.165)]
    for inside,outside,mat in ((rims[0],rims[1],"#896A53"),
                               (rims[1],rims[2],"#E9B778"),(rims[2],rims[3],"#896A53")):
        for k in range(n):
            j = (k+1)%n
            m.face([inside[k],inside[j],outside[j],outside[k]],mat)
    uv = [(.5+.5*cos(2*pi*k/n),.5+.5*sin(2*pi*k/n)) for k in range(n)]
    m.face(rims[3],"clock",uv)


def _hip(m, bounds, eave, ridge_y, ridge0, ridge1, peak, material):
    x0,x1,y0,y1 = bounds
    sw,se,ne,nw = (x0,y0,eave),(x1,y0,eave),(x1,y1,eave),(x0,y1,eave)
    wa,ea = (ridge0,ridge_y,peak),(ridge1,ridge_y,peak)
    for shape in ((sw,se,ea,wa),(se,ne,ea),(ne,nw,wa,ea),(nw,sw,wa)):
        _metric_face(m,shape,material)
    for a,b in ((sw,wa),(se,ea),(ne,ea),(nw,wa),(wa,ea)):
        m.beam(a,b,.073,"#68ACA2",segments=6)


def _square_cap(m, center, stages):
    x,y = center
    def ring(r,h):
        return [(x-r,y-r,h),(x+r,y-r,h),(x+r,y+r,h),(x-r,y+r,h)]
    for (r0,z0),(r1,z1) in zip(stages,stages[1:]):
        a,b = ring(r0,z0),ring(r1,z1)
        for k in range(4):
            j = (k+1)%4
            _metric_face(m,[a[k],a[j],b[j],b[k]],"copper_roof")


def _ferry():
    group, origin = "Architecture/Ferry Exchange", (15,1,0)
    def part(name):
        return Block(name,group,origin=origin)

    hall = part("Ferry | Stone hall, plinth and cornices")
    _pad(hall,(-8.33,8.33,-5.89,5.54),(.42,.48,.35,.35),.01,.19,
         "#CAA383","terrace",segments=3)
    hall.box((0,.24,.47),(15.89,8.86,.58),"#AE816E")
    hall.box((0,.24,3.05),(15.67,8.62,4.99),"#E8BE91")
    hall.box((0,.24,.89),(15.95,8.88,.21),"#F1D6B3")
    hall.box((0,.24,5.44),(15.97,8.90,.20),"#CC8170")
    hall.box((0,.24,5.64),(16.10,9.04,.25),"cream")
    hall.box((0,.24,5.83),(16.35,9.20,.16),"#AE816E")
    hall.box((0,.24,6.00),(16.53,9.37,.22),"#F1D6B3")
    for x in (-7.53,7.53):
        for y in (-3.78,4.26):
            hall.box((x,y,3.10),(.69,.69,4.99),"#F1D6B3")
            hall.box((x,y,1.02),(.84,.84,.35),"#E8BE91")
            hall.box((x,y,5.28),(.84,.84,.24),"#F1D6B3")
    hall.finish()

    windows = part("Ferry | Arched passenger hall windows")
    for x in (-6.55,-4.22,.92):
        _arch(windows,(x,-4.073),SOUTH,1.47,.97,4.62,elaborate=True)
    for x in (-6.37,-3.87,-1.29,1.29,3.87,6.37):
        _arch(windows,(x,4.553),NORTH,1.56,1.07,4.57)
    for y in (-2.65,-.52,1.62,3.39):
        _arch(windows,(7.839,y),EAST,1.25,1.06,4.51,elaborate=True)
    for y in (-2.67,.24,3.12):
        _arch(windows,(-7.839,y),WEST,1.62,1.04,4.56)
    windows.finish()

    porch = part("Ferry | Booking entrance, wayfinding and shelter")
    for step,z in ((0,.31),(1,.45),(2,.58)):
        porch.box((-1.68,-4.48+step*.13,z-.065),(3.79-step*.18,2.35-step*.26,.13),
                  "#F1D6B3")
    _arch(porch,(-1.62,-4.079),SOUTH,2.34,.59,4.68,elaborate=True)
    _print(porch,(-1.62,-4.13),SOUTH,1.73,.60,2.68,"lobby",.065,
           [(.225,.11),(.775,.11),(.775,.84),(.225,.84)])
    for x in (-2.73,-.51):
        porch.cyl((x,-4.96,2.35),.162,3.62,"#F2D79C",segments=12)
        porch.box((x,-4.96,.69),(.43,.43,.27),"cream")
        porch.box((x,-4.96,4.03),(.44,.44,.24),"cream")
    porch.box((-1.62,-4.54,4.32),(3.09,1.32,.34),"#CC8170")
    porch.box((-1.62,-4.54,4.52),(3.33,1.47,.12),"cream")
    _lightbox(porch,(-1.62,-4.27),SOUTH,3.60,4.73,5.57,"sign_ferry","wood")
    _lightbox(porch,(-7.84,1.64),WEST,1.31,1.27,2.58,"poster_ferry","#896A53",.07)
    _lightbox(porch,(5.20,4.56),NORTH,1.04,1.37,2.41,"poster_ferry","#896A53",.05)
    for x in (-3.33,.12):
        porch.beam((x,-4.10,3.15),(x,-4.53,3.15),.055,"dark_metal",segments=8)
        porch.ellipsoid((x,-4.57,3.38),(.15,.15,.26),"#F2D79C",segments=10,rings=5)
        porch.cyl((x,-4.57,3.62),.18,.10,"#538B80",segments=10,top_radius=.12)
    porch.finish()

    roof = part("Ferry | Patinated hip roof and ridge lantern")
    _hip(roof,(-8.29,8.29,-4.51,5.01),6.11,.25,-5.12,5.12,9.13,"copper_roof")
    for x in (-4.34,-2.56,-.79,.98,2.76,4.54):
        for y in (-4.49,4.99):
            roof.beam((x,y,6.15),(x,.25,9.16),.026,"#68ACA2",segments=5)
    roof.box((-1.09,.25,9.03),(6.76,1.49,.37),"#538B80")
    roof.box((-1.09,.25,9.36),(6.58,1.27,.65),"sand")
    for y,ax in ((-.393,SOUTH),(.893,NORTH)):
        _print(roof,(-1.09,y),ax,6.48,9.15,9.58,"ribbon_glass",.012,
               [(0,0),(2.2,0),(2.2,1),(0,1)])
    _hip(roof,(-4.64,2.46,-.58,1.08),9.70,.25,-4.02,1.84,10.14,"copper_roof")
    roof.finish()

    tx,ty = 4.82,-3.10
    tower = part("Ferry | Clock tower masonry and four dials")
    tower.box((tx,ty,.50),(4.51,4.51,.65),"#AE816E")
    tower.box((tx,ty,4.83),(4.00,4.00,8.20),"#E5A080")
    for ix in (-1,1):
        for iy in (-1,1):
            tower.box((tx+ix*1.82,ty+iy*1.82,4.90),(.38,.38,8.22),"#F1D6B3")
            tower.box((tx+ix*1.81,ty+iy*1.81,1.26),(.51,.51,1.07),"#E8BE91")
    for z,w,h,mat in ((1.72,4.14,.14,"cream"),(5.46,4.23,.25,"cream"),
                       (5.71,4.11,.15,"#AE816E"),(8.71,4.34,.24,"#F1D6B3"),
                       (8.99,4.48,.29,"cream"),(9.18,4.12,.14,"#AE816E")):
        tower.box((tx,ty,z),(w,w,h),mat)
    _arch(tower,(tx,ty-2.01),SOUTH,1.72,1.90,4.91,elaborate=True)
    _arch(tower,(tx+2.01,ty),EAST,1.64,1.90,4.91,elaborate=True)
    for center,ax in (((tx,ty-2.005),SOUTH),((tx+2.005,ty),EAST)):
        _arch(tower,center,ax,1.09,6.14,8.21)
    tower.box((tx,ty,11.24),(3.72,3.72,4.19),"#F1D6B3")
    for ix in (-1,1):
        for iy in (-1,1):
            tower.box((tx+ix*1.73,ty+iy*1.73,11.20),(.31,.31,3.96),"#CAA383")
    for center,ax in (((tx,ty-1.865),SOUTH),((tx+1.865,ty),EAST),
                      ((tx,ty+1.865),NORTH),((tx-1.865,ty),WEST)):
        _dial(tower,center,ax,11.37,1.18)
    for z,w,h,mat in ((9.52,3.93,.16,"cream"),(13.10,4.02,.20,"#AE816E"),
                       (13.31,4.20,.22,"cream"),(13.48,3.81,.14,"#538B80")):
        tower.box((tx,ty,z),(w,w,h),mat)
    tower.finish()

    crown = part("Ferry | Open belfry, lantern and gilt weathercock")
    for ix in (-1,1):
        for iy in (-1,1):
            x,y = tx+ix*1.35,ty+iy*1.35
            crown.box((x,y,14.20),(.31,.31,1.51),"#E8BE91")
            crown.box((x,y,13.65),(.49,.49,.21),"cream")
            crown.box((x,y,14.87),(.47,.47,.22),"cream")
    crown.cyl((tx,ty,14.14),.54,.68,"wood",segments=16,top_radius=.23)
    crown.cyl((tx,ty,13.77),.60,.13,"gold",segments=16,top_radius=.53)
    crown.ellipsoid((tx,ty,13.66),(.12,.12,.16),"trunk",segments=10,rings=5)
    crown.box((tx,ty,14.66),(.16,.16,.46),"dark_metal")
    crown.box((tx,ty,15.08),(3.72,3.72,.27),"#F1D6B3")
    crown.box((tx,ty,15.26),(4.02,4.02,.13),"leaf_dark")
    _square_cap(crown,(tx,ty),[(2.02,15.31),(1.69,15.53),(1.21,16.06),
                               (.90,16.88),(.82,17.15)])
    crown.box((tx,ty,17.18),(1.74,1.74,.13),"#E8BE91")
    crown.cyl((tx,ty,17.61),.65,.76,"#538B80",segments=8)
    for k in range(8):
        a = k*pi/4
        crown.cyl((tx+.65*cos(a),ty+.65*sin(a),17.61),.052,.78,"#F2D79C",segments=6)
    crown.cyl((tx,ty,18.08),.85,.19,"#538B80",segments=8,top_radius=.66)
    crown.cyl((tx,ty,18.55),.66,.79,"#538B80",segments=8,top_radius=.16)
    crown.ellipsoid((tx,ty,19.05),(.15,.15,.16),"gold",segments=10,rings=5)
    crown.cyl((tx,ty,19.44),.040,.75,"gold",segments=8,top_radius=.024)
    crown.finish()
    # The metal swallowtail turns on its pin above the fixed lantern.
    flag=part("Ferry | Turning swallowtail vane")
    for axis in (SOUTH,NORTH):
        points = [(0,19.73),(.53,19.68),(.40,19.57),(.53,19.47),(0,19.50)]
        if axis == NORTH:
            points = [(-x,z) for x,z in points]
        else:
            points.reverse()
        flag.face([_point((tx,ty),axis,x,z,.015) for x,z in points],"mustard")
    vane=flag.finish(pivot=(tx,ty,19.60))
    from motion import animate, breeze, timeline
    times=timeline(6)
    animate(vane,times,rotations=[(0,0,.24+.42*breeze(t,origin[0]+tx,origin[1]+ty)) for t in times])


def _barrel(m, x, width, y0, y1, base, rise):
    segments = 14
    section = [(x-width*cos(pi*i/segments)/2,base+rise*sin(pi*i/segments))
               for i in range(segments+1)]
    u = 0
    for (a,h0),(b,h1) in zip(section,section[1:]):
        end = u+hypot(b-a,h1-h0)/4.1
        m.face([(a,y0,h0),(b,y0,h1),(b,y1,h1),(a,y1,h0)],"roof",
               [(u,0),(end,0),(end,(y1-y0)/4.1),(u,(y1-y0)/4.1)])
        for v in (y0+.12,(y0+y1)/2,y1-.12):
            m.face([(a,v-.042,h0+.02),(b,v-.042,h1+.02),
                    (b,v+.042,h1+.02),(a,v+.042,h0+.02)],"#9D9387")
        u = end
    gable = [section[0],section[-1]]+list(reversed(section[1:-1]))
    m.face([(a,y0,h) for a,h in gable],"#B97061")
    m.face([(a,y1,h) for a,h in reversed(gable)],"#CC8170")


def _deco_fan(m, c, z, radius):
    slices = 11
    for k in range(slices):
        a,b = pi*k/slices,pi*(k+1)/slices
        def ray(r,t,d):
            return _point(c,SOUTH,r*cos(t),z+r*sin(t),d)
        m.face([ray(0,0,.026),ray(radius,a,.026),ray(radius,b,.026)],
               "#E9B778" if k%2 else "#F2D79C")
        m.face([ray(radius,a,.032),ray(radius+.105,a,.032),
                ray(radius+.105,b,.032),ray(radius,b,.032)],"#F2D79C")
    semicircle = [_point(c,SOUTH,.60*cos(pi*k/16),z+.60*sin(pi*k/16),.039)
                  for k in range(17)]
    m.face(semicircle,"brick")


def _cinema():
    group, origin = "Architecture/Rio Picture Palace", (-12,1,0)
    def part(name):
        return Block(name,group,origin=origin)

    hall = part("Rio | Auditorium and stage door")
    _pad(hall,(-7.42,7.42,-6.40,6.31),(.42,.48,.37,.34),
         .01,.21,"#AE816E","terrace",segments=3)
    hall.box((0,.59,3.53),(13.70,10.26,6.64),"#CC8170")
    hall.box((0,.59,.44),(13.88,10.43,.41),"#9A6057")
    hall.box((0,.59,1.12),(13.85,10.40,1.05),"#B97061")
    hall.box((0,.59,1.70),(13.94,10.49,.15),"#E8BE91")
    hall.box((0,.59,6.82),(13.97,10.55,.22),"#E9B778")
    hall.box((0,.59,6.98),(14.07,10.63,.12),"#9A6057")
    hall.box((0,.59,7.11),(14.23,10.73,.16),"#E8BE91")
    hall.box((0,.59,7.19),(14.11,10.68,.09),"roof")
    for x,ax in ((6.86,EAST),(-6.86,WEST)):
        for y in (-3.02,.03,3.08):
            _wall_box(hall,(x,y),ax,.30,1.77,6.68,.01,.16,"#CC8170")
            _wall_box(hall,(x,y),ax,.47,6.08,6.46,.02,.22,"#E8BE91")
        for y in (-1.50,1.54,4.48):
            _lightbox(hall,(x,y),ax,1.94,4.75,5.58,"ribbon_glass","#E8BE91")
    for x in (-4.87,-1.78,1.36,4.55):
        _lightbox(hall,(x,5.73),NORTH,1.67,4.62,5.55,"ribbon_glass","#E8BE91")
    _lightbox(hall,(.12,5.73),NORTH,1.86,.30,2.64,"ribbon_glass","#9A6057")
    _wall_box(hall,(.12,5.75),NORTH,2.17,2.60,2.78,.02,.49,"wood")
    _lightbox(hall,(6.86,1.53),EAST,1.64,1.93,3.57,"poster_cinema","#F2D79C",.10)
    _lightbox(hall,(-6.86,4.47),WEST,1.04,2.18,3.22,"poster_cinema","#CAA383",.06)
    hall.finish()

    roof = part("Rio | Vaulted auditorium roof")
    _barrel(roof,-.12,11.26,-2.98,5.50,7.23,1.58)
    for x in (-6.10,6.10):
        roof.box((x,2.61,7.40),(.24,4.69,.34),"#CC8170")
    roof.box((-5.97,-1.24,7.62),(.82,1.29,.76),"#CAA383")
    roof.box((-5.97,-1.24,8.05),(1.00,1.47,.13),"#8B8F83")
    roof.finish()

    front = part("Rio | Stepped ornament and gold sunrise")
    # Overlapping tiers create deep silhouette and recessed, shadowed flutes.
    for w,z,depth,col in ((13.96,7.48,.48,"brick"),
                          (11.54,8.06,.60,"#CC8170"),
                          (8.61,8.76,.72,"#E5A080"),
                          (5.86,9.47,.80,"#CC8170"),
                          (3.74,10.12,.84,"#CC8170"),
                          (1.89,10.56,.92,"#E5A080")):
        front.box((0,-4.34,(.20+z)/2),(w,depth,z-.20),col)
        front.box((0,-4.34,z+.046),(w+.08,depth+.08,.092),"#F2D79C")
    for side in (-1,1):
        for i,x in enumerate((3.84,4.19,4.54)):
            h = (8.32,8.03,7.75)[i]
            front.box((side*x,-4.79,(4.22+h)/2),(.15,.24,h-4.22),
                      "#E9B778" if i%2==0 else "#B97061")
        front.box((side*6.21,-4.67,4.59),(.85,.36,5.60),"#B97061")
        front.box((side*6.21,-4.70,7.50),(1.01,.45,.22),"#E8BE91")
        front.box((side*6.21,-4.84,6.49),(.38,.22,1.74),"#E5A080")
    for x,h in ((-.59,10.49),(0,10.74),(.59,10.49)):
        front.box((x,-4.86,(8.26+h)/2),(.19,.21,h-8.26),"#F2D79C")
    _wall_box(front,(0,-4.82),SOUTH,6.25,5.22,6.39,.005,.105,"navy")
    _deco_fan(front,(0,-4.95),6.27,2.75)
    for x in (-2.80,2.80):
        front.box((x,-5.01,6.01),(.12,.11,.68),"#F2D79C")
    for z,w in ((5.48,4.51),(5.68,4.97),(5.88,5.38)):
        front.box((0,-5.01,z),(w,.11,.067),"#E9B778")
    _lightbox(front,(-5.31,-4.65),SOUTH,1.43,1.27,2.70,"poster_cinema","#F2D79C",.095)
    _lightbox(front,(5.26,-4.65),SOUTH,1.43,1.27,2.70,"poster_cinema","#F2D79C",.095)
    _print(front,(0,-4.81),SOUTH,6.46,.26,2.88,"ribbon_glass",.13,
           [(0,0),(2,0),(2,1),(0,1)])
    front.finish()

    marquee = part("Rio | Curved illuminated marquee and ticket booth")
    can = (-5.12,5.12,-6.42,-4.12)
    radii = (1.04,1.04,.23,.23)
    _pad(marquee,can,radii,2.96,3.11,"gold","cream",segments=8)
    _pad(marquee,(-5.07,5.07,-6.37,-4.16),radii,3.10,4.07,"#F2D79C",segments=8)
    _pad(marquee,can,radii,4.06,4.19,"coral",segments=8)
    _pad(marquee,(-5.16,5.16,-6.46,-4.09),radii,4.18,4.30,"#E9B778","terrace",segments=8)
    _print(marquee,(0,-6.373),SOUTH,3.68,3.14,4.04,"sign_rio",.012)
    for x in (-3.18,3.18):
        for z in (3.45,3.71):
            marquee.box((x,-6.387,z),(1.52,.025,.032),"#CAA383")
    lamp_xy = [(-3.82+i*.64,-6.31) for i in range(13)]
    lamp_xy += [(s*4.61,-6.13) for s in (-1,1)]+[(s*4.91,-5.72) for s in (-1,1)]
    for x,y in lamp_xy:
        marquee.ellipsoid((x,y,2.94),(.075,.075,.075),"#F2D79C",segments=8,rings=4)
    _pad(marquee,(-.77,.77,-5.69,-4.49),(.35,.35,.13,.13),.21,1.25,"#B97061","cream")
    _pad(marquee,(-.83,.83,-5.76,-4.42),(.40,.40,.13,.13),1.23,1.37,"#E9B778")
    glass = _pad(marquee,(-.69,.69,-5.61,-4.55),(.30,.30,.10,.10),
                 1.37,2.34,"glass")
    _strip(marquee,glass,1.39,2.29,"ribbon_glass",1.68)
    _pad(marquee,(-.84,.84,-5.75,-4.43),(.39,.39,.13,.13),2.33,2.49,"#E9B778")
    marquee.finish()

    blade = part("Rio | Double-sided neon blade")
    c = (-3.81,-5.31)
    for z in (5.05,8.44):
        blade.box((-3.81,-4.64,z),(.35,1.11,.18),"#896A53")
    _wall_box(blade,c,EAST,1.76,4.48,12.90,-.195,.195,"brick",.075)
    _wall_box(blade,c,EAST,1.57,4.84,13.16,-.14,.14,"#E9B778",.048)
    _print(blade,c,EAST,1.46,5.57,12.73,"sign_rio_vertical",.207)
    _print(blade,c,WEST,1.46,5.57,12.73,"sign_rio_vertical",.207)
    blade.box((-3.81,-6.205,8.60),(.33,.104,8.19),"#F2D79C")
    blade.box((-3.81,-6.24,11.22),(.15,.069,4.19),"#E5A080")
    blade.box((-3.81,-4.56,12.15),(.19,.202,2.42),"#E9B778")
    blade.finish()


def _scalloped_shade(m, left, right, front, rear, low, high):
    repeats = 2.0
    m.face([(left,front,low),(right,front,low),(right,rear,high),(left,rear,high)],
           "awning",[(0,0),(repeats,0),(repeats,1),(0,1)])
    m.face([(left,rear,high-.035),(right,rear,high-.035),
            (right,front,low-.035),(left,front,low-.035)],
           "awning",[(0,1),(repeats,1),(repeats,0),(0,0)])
    n = 12
    for k in range(n):
        x0 = left+(right-left)*k/n
        x1 = left+(right-left)*(k+1)/n
        outline = []
        for j in range(7):
            a=pi*j/6
            outline.append(((x0+x1)/2-(x1-x0)*cos(a)/2,low-.095-.15*sin(a)))
        outline.extend([(x1,low+.01),(x0,low+.01)])
        m.face([(x,front,z) for x,z in outline],"awning",
               [((x-left)*repeats/(right-left),(z-low)/.85) for x,z in outline])
    for x in (left+.30,right-.30):
        m.beam((x,rear,high-.07),(x,front+.03,low-.04),.042,"wood",segments=6)
        m.beam((x,rear,high-.76),(x,front+.12,low-.05),.033,"wood",segments=6)


def _gelato():
    group,origin = "Architecture/Gelato Pavilion",(-7.7,-32,0)
    def part(name):
        return Block(name,group,origin=origin)

    stall = part("Gelato | Rounded counter and service room")
    _pad(stall,(-3.44,3.44,-2.94,2.90),(.59,.89,.46,.43),
         .012,.17,"#CAA383","terrace",segments=4)
    _pad(stall,(-2.63,2.63,-1.66,2.25),(.68,.91,.39,.39),
         .17,1.17,"#CC8170","#CAA383")
    angles = [2*pi*i/20 for i in range(20)]
    for r,depth,mat in ((.35,.010,"cream"),(.30,.016,"poster_gelato")):
        badge = [_point((0,-1.66),SOUTH,r*cos(a),.67+r*sin(a),depth) for a in angles]
        uv = [(.50+.315*cos(a),.62+.30*sin(a)) for a in angles]
        stall.face(badge,mat,uv)
    for x in (-.89,.89):
        for z,w in ((.60,.78),(.71,1.02)):
            _print(stall,(x,-1.66),SOUTH,w,z,z+.027,"#F1D6B3",.010)
    _pad(stall,(-2.73,2.73,-1.76,2.33),(.75,.98,.44,.44),
         1.15,1.30,"cream","#F1D6B3")
    _pad(stall,(-2.58,2.59,.72,2.24),(.18,.18,.36,.36),
         1.29,2.88,"#7AB9AB")
    # The low sill, deep counter and set-back shop image make an open serving bay.
    _print(stall,(0,.708),SOUTH,3.77,1.32,2.65,"shop_cafe",.024,
           [(.07,.15),(.93,.15),(.93,.77),(.07,.77)])
    for x in (-1.98,1.98):
        stall.box((x,.68,2.04),(.105,.13,1.47),"#F1D6B3")
    _lightbox(stall,(2.60,1.39),EAST,.88,1.56,2.44,"poster_gelato","#F1D6B3",.054)
    _lightbox(stall,(-2.59,1.39),WEST,.77,1.62,2.39,"poster_gelato","#F1D6B3",.047)
    _lightbox(stall,(.91,2.25),NORTH,1.26,1.49,2.46,"win_mint","cream",.07)
    _lightbox(stall,(-1.17,2.25),NORTH,.90,.20,2.19,"ribbon_glass","#68ACA2",.075)
    for x,y in ((-2.13,-1.36),(2.03,-1.35),(-2.44,.43),(2.46,.43)):
        stall.cyl((x,y,2.10),.065,1.61,"#CAA383",segments=8)
        stall.cyl((x,y,1.43),.089,.23,"cream",segments=8)
    stall.finish()

    service = part("Gelato | Sundae case, menu easel and striped shade")
    _pad(service,(-1.65,1.24,-1.54,-.82),(.11,.11,.07,.07),
         1.29,1.39,"#9D9387","cream",segments=3)
    for i,mat in enumerate(("#CC8170","#F2D79C","#A7C5A9","#AE816E","#CAA383","#C4A5C9")):
        x=-1.38+.47*i
        service.box((x,-1.17,1.395),(.38,.44,.046),"#CAA383")
        service.ellipsoid((x,-1.17,1.43),(.155,.17,.065),mat,segments=8,rings=4)
    for x in (-1.66,1.24):
        service.beam((x,-1.56,1.31),(x,-1.56,1.63),.022,"metal",segments=6)
    service.beam((-1.66,-1.56,1.64),(1.24,-1.56,1.64),.029,"cream",segments=7)
    for i in range(4):
        service.cyl((1.58,-.99,1.38+i*.040),.070,.13,"cream",segments=8,top_radius=.087)
    _scalloped_shade(service,-3.07,3.07,-2.76,-1.15,2.36,2.82)
    for x in (2.14,2.81):
        service.beam((x,-2.76,.18),(x,-2.53,1.24),.038,"wood",segments=6)
        service.beam((x,-2.20,.18),(x,-2.55,1.22),.035,"wood",segments=6)
    _lightbox(service,(2.475,-2.61),SOUTH,.66,.40,1.07,"poster_gelato","wood",.045)
    service.finish()

    roof = part("Gelato | Mint cornice and double-sided nameboard")
    _pad(roof,(-2.88,2.88,-1.90,2.45),(.86,1.09,.51,.51),
         2.78,2.94,"#F0ADA1")
    _pad(roof,(-3.00,3.00,-2.01,2.55),(.94,1.17,.58,.58),
         2.91,3.06,"cream","#F1D6B3")
    _pad(roof,(-2.88,2.88,-1.90,2.44),(.85,1.09,.50,.50),
         3.05,3.21,"#7AB9AB","mint")
    _pad(roof,(-2.73,2.73,-1.74,2.29),(.75,.94,.44,.44),
         3.20,3.30,"#A7C5A9","#A7C5A9")
    for x in (-1.26,1.26):
        roof.box((x,-1.48,3.39),(.10,.10,.40),"#AE816E")
    _wall_box(roof,(0,-1.51),SOUTH,3.54,3.33,4.19,-.068,.09,"#CC8170",.064)
    _print(roof,(0,-1.51),SOUTH,3.35,3.37,4.15,"sign_gelato",.103)
    _print(roof,(0,-1.51),NORTH,3.35,3.37,4.15,"sign_gelato",.077)
    roof.finish()

    scoop = part("Gelato | Giant sugar cone and cherry")
    low,high = (-.19,.44,3.34),(.29,.62,4.91)
    n=14
    rings=[]
    for (x,y,z),r in ((low,.073),(high,.70)):
        rings.append([(x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n),z) for i in range(n)])
    for i in range(n):
        j=(i+1)%n
        # The waffle diamond is a measured crop of the illustrated sugar cone.
        a,b = (.458,.533) if i%2 else (.533,.458)
        scoop.face([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],"poster_gelato",
                   [(a,.31),(b,.31),(b,.52),(a,.52)])
    scoop.cyl((high[0],high[1],high[2]-.005),.71,.11,"#E9B778",segments=14,top_radius=.73)
    for x,y,z,radii,mat in (
        (-.09,.60,5.03,(.62,.61,.54),"#E5A080"),
        (.53,.58,5.15,(.66,.64,.58),"#F1D6B3"),
        (.21,.65,5.66,(.62,.60,.59),"#A7C5A9"),
    ):
        scoop.ellipsoid((x,y,z),radii,mat,segments=14,rings=8)
    scoop.ellipsoid((.33,.61,6.24),(.175,.17,.17),"red",segments=12,rings=6)
    scoop.beam((.35,.61,6.36),(.52,.68,6.63),.031,"#896A53",segments=6)
    scoop.ellipsoid((.54,.67,6.51),(.11,.045,.047),"leaf",segments=8,rings=4)
    scoop.finish()


def build():
    _hotel()
    _ferry()
    _cinema()
    _gelato()
