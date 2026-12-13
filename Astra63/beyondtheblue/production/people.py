"""Cast. Parametric cranial sections, projected albedo, groom, garments and joint controls."""
def interp(knots,t):
    if t<=knots[0][0]:return knots[0][1]
    for (a,x),(b,y) in zip(knots,knots[1:]):
        if t<=b:return x+(y-x)*(t-a)/(b-a)
    return knots[-1][1]
def gauss(x,s):return exp(-(x/s)**2)
def skinmat(j):
    m,t,b=base(['Noah  |  skin','Eli  |  skin','June  |  skin'][j],'B1856E',0,.53)
    color=tex(t,'faces',limit=True)
    feed(t,tint(t,color,(.91,.92,.95)),b.inputs[0])
    b.inputs['Subsurface Weight'].default_value=.055
    b.inputs['Subsurface Scale'].default_value=.003
    b.inputs['Specular IOR Level'].default_value=.31
    bump(t,b,color,.00071,.27)
    return m
skinmaps=[skinmat(i) for i in range(3)]
skin=[mat('Weathered skin',c,0,.61,48,.00058,.19) for c in ('B57453','78432C','C68966')]
shirts=[mat('Field cloth',c,0,.71,17,.00065,.31) for c in ('B34C1D','64613C','CBC0A1','414E5D','362C2D','72402F','284955','BA8A46')]
linings=[mat('Seam binding',c,0,.59,30,.0006) for c in ('682909','484326','928064')]
cotton=mat('Cotton | ecru','E3D6B7',0,.82,38,.00062)
bottoms=[mat('Twill',c,0,.79,23,.0008) for c in ('4F4135','222A31','665744')]
canvas=mat('Waxed canvas','62583A',0,.67,14,.0012)
leather=mat('Leather','503121',.03,.51,6,.0013)
stitches=mat('Topstitch','D1A16F')
hairtones=[['362014','502B19','704126','965733'],['2C2927','595046','8B8175','BDB2A2'],['5D2816','77321B','A3502B','BC653B']]
hair=[[mat('Hair | fiber',v,0,.51,85,.0008,.34) for v in a] for a in hairtones]
for bunch in hair:
    for m in bunch:
        b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        b.inputs['Anisotropic'].default_value=.32;b.inputs['Sheen Weight'].default_value=.081
        b.inputs['Specular IOR Level'].default_value=.21
catch=emit('Eyes | softbox glint','FFF1D4',1.66)
facelinks={}
nails=[mat('Nail | satin',c,0,.44,90,.00003,.09) for c in ['B37B67','815744','CD987E']]
def features(kind):
    # dimensions on the original atlas at the eye plane
    cx=[366,1013,1682][kind]
    half=[84,96,88][kind]
    sy=[360,340,374][kind]
    mapY=[(0,0),(160,[161,118,157][kind]),(360,sy),(468,[470,454,489][kind]),(550,[550,552,565][kind]),(715,[711,725,689][kind])]
    w=[(0,15),(21,118),(61,176),(120,203),(187,208),(260,209),(310,203),(370,199),(420,203),(460,203),(505,195),(548,190),(588,180),(620,163),(652,127),(680,86),(703,54),(715,10)]
    fronts=[(0,-15),(27,108),(80,185),(144,229),(231,249),(292,251),(326,262),(361,246),(411,246),(470,242),(512,251),(546,245),(580,238),(611,238),(641,240),(677,226),(705,196),(715,177)]
    backs=[(0,5),(38,148),(112,240),(190,294),(314,316),(385,299),(451,256),(512,199),(573,118),(620,13),(662,-57),(695,-121),(715,-173)]
    def geo(a,t):
        at=abs(a);front=interp(fronts,t);back=interp(backs,t);width=interp(w,t)
        if kind==1:width*=1.04
        if kind==2:width*=.99-.079*min(1,max(0,(t-480)/105))
        x=width*sin(a)
        ax=abs(x)
        z=(360-t)*.000337
        q=cos(a)
        y=(back-front)/2-(back+front)*.5*(math.copysign(abs(q)**(.81 if q>0 else 1),q))
        if q>0:
            # nose bridge, ball, alae and columella
            nose=(31*gauss(t-399,77)*gauss(x,29)+54*gauss(t-445,30)*gauss(x,34)
              +19*gauss(t-460,16)*gauss(ax-35,15)+13*gauss(t-471,16)*gauss(x,13))
            y-=nose*[1,.93,.82][kind]
            y+=13*gauss(t-467,7)*gauss(ax-29,10)
            # orbital fossa, lids and zygoma
            y+=24*gauss(t-350,28)*gauss(ax-half,59)
            y-=12*gauss(t-356,14)*gauss(ax-half,34)
            y-=17*gauss(t-418,47)*gauss(ax-120,53)
            y-=13*gauss(t-318,21)*gauss(ax-87,63)
            y+=16*gauss(t-510,53)*gauss(ax-152,42)
            y-=12*gauss(t-515,39)*gauss(ax,76)
            y-=13*gauss(t-562,11)*gauss(ax,59)+9*gauss(t-540,9)*gauss(ax,68)
            y+=7*gauss(t-551,5)*gauss(ax,68)
        return V((x*.000345,y*.000338,z))
    def uv(a,t):
        pos=geo(a,t);xx=pos.x/.000345
        if abs(a)>1.40:xx=math.copysign(interp(w,t)*.965,xx)
        if kind==1:xx*=.983
        if kind==2:xx*=.963
        # keep the ear edges and background out of the face islands
        xx*=min(1,1-.095*max(0,(abs(a)-.71)/.8))
        return ((cx+xx)/2022,1-interp(mapY,t)/778)
    return geo,uv
def fiber_batch(name,parent,pal,traces,depth=0):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=1
    cu.bevel_depth=1;cu.bevel_resolution=depth;cu.use_fill_caps=False
    for m in pal:cu.materials.append(m)
    for path,r,idx in traces:
        sp=cu.splines.new('POLY');sp.material_index=idx
        sp.points.add(len(path)-1)
        for k,pt in enumerate(path):
            p=sp.points[k];p.co=(*pt,1)
            p.radius=r*(.06+.94*sin(pi*(.25+.745*k/(len(path)-1)))**.52)
    return link(name,cu,O,parent)
def hairstyle(kind,parent,geo,detailed):
    pal=hair[kind];t=Parts();traces=[]
    def ht(a):
        a=abs((a+pi)%tau-pi)
        return interp([(0,148 if kind!=1 else 108),(.52,148 if kind!=1 else 102),(.87,190),(1.19,361),(1.56,356),(1.82,496),(2.19,535),(pi,553)],a)
    def cap(a,h):
        b=ht(a)*h
        offset=.008 if kind!=0 else .011+.002*sin(5*a+b*.035)
        return geo(a,max(0,b))+V((sin(a),-cos(a),.92-h*1.03))*offset
    sub(patch('Hair  |  undergrowth',81,28,lambda a,h:cap((a*2-1)*pi,1-h),pal[0],parent))
    ell('Hair  |  crown',(0,.012,.101),(.051,.059,.023),pal[0],parent)
    if kind==2:
        ell('Pinned bun',(0,.097,.079),(.052,.052,.049),pal[0],parent)
        for j in range(72):
            f=U(0,tau);z=U(.5,.99)
            traces.append(([V((.053*cos(f+u)*z,.097+.053*sin(f+u)*z,.079+.053*sqrt(1-z*z)+.008*sin(2*u))) for u in [q*.2 for q in range(15)]],U(.0007,.0025),R.randrange(3)))
    for i in range(320 if detailed else 47):
        a=U(-pi,pi);sg=1 if a>0 else -1
        h=U(.28,1.035) if abs(a)>.95 else U(.61,1.01)
        d=U(.33,.72)
        size=U(.003,.011) if kind==0 else U(.002,.005)
        ph=U(0,tau)
        for j in range(10 if detailed else 3):
            aa=a+U(-.074,.074);hh=h+U(-.042,.042);amp=U(.6,1.35)
            path=[]
            for k in range(13):
                l=k/12
                if kind==1:
                    p=aa+.038*sin(l*10+ph);x=max(.02,hh-l*.16)
                else:
                    p=aa+sg*(l*.43+.085*sin(l*tau+ph))-(.23*l if abs(a)<.85 else 0)
                    x=max(.02,hh-l*d)
                q=cap(p,x)+V((sin(p),-cos(p),1-x))*(.001+size*amp*(sin(pi*l)+.15*cos(l*9+ph)))
                path.append(q)
            traces.append((path,size*((.096 if detailed else .262) if j==0 else U(.011,.04)),0 if j==0 else R.choice([0,1,1,1,2,2,3])))
    if kind==0:
        for j in range(92 if detailed else 25):
            a=U(-.009,.009);h=U(-.004,.009)
            ctrl=[(-.003,-.06,.123),(-.026,-.085,.118),(-.046,-.098,.091),(-.037,-.096,.067),(-.029,-.091,.043),(-.04,-.088,.024)]
            path=[]
            for i in range(25):
                u=i/24
                pt=sum([V(q)*math.comb(5,k)*(u**k)*(1-u)**(5-k) for k,q in enumerate(ctrl)],V())
                path.append(pt+V((a*(1-u*.95),h*(1-u),a*.34)))
            traces.append((path,U(.00009,.00034),R.choice([0,1,1,2,2,3])))
    if kind<2 and detailed:
        for _ in range(2500):
            a=U(-1.34,1.34);b=U(471,703)
            if b<interp([(0,581),(.27,576),(.54,538),(.93,519),(1.31,423)],abs(a)):continue
            p=geo(a,b);l=U(.0025,.011)
            path=[p+V((-.18*sin(a)*l*k,.23*l*k-.0022*cos(a)*sin(k*pi),-l*k)) for k in [0,.32,.61,1]]
            traces.append((path,U(.000041,.000154),R.randrange(4)))
    if detailed:
        rng=random.Random(72+kind)
        for side in SIDE:
            for strand in range(660):
                a=rng.uniform(1.08,1.49)
                length=rng.uniform(52,135)*(1.16-1.25*abs(a-1.27))
                root=ht(a)-rng.uniform(5,51)
                path=[]
                for i in range(8):
                    u=i/7
                    b=a+.07*u+.014*sin(6*u+a*16)
                    q=geo(side*b,root+length*u)
                    q+=V((side*sin(b),-cos(b),0))*(.0008+.012*(1-u)**1.55)
                    path.append(q)
                traces.append((path,rng.uniform(.000074,.00031),rng.choice([0,0,0,1,1,2])))
        # Grow additional fine hairs across the crown instead of showing the scalp cap.
        for strand in range(2700 if kind==1 else 1780):
            a=rng.uniform(-pi,pi)
            v=rng.uniform(.025,.976)
            h=ht(a)
            start=22+v*(h-27)
            f=rng.uniform(.53,1)
            phase=rng.uniform(0,tau)
            curly=kind==1
            trace=[]
            for k in range(10):
                q=k/9
                angle=a+(.082*sin(11*q+phase) if curly else .046*sin(6*q+phase))+.22*q
                u=max(1,start*(1-f*q))
                b=(.0023 if curly else .006)*sin(pi*q)
                pt=cap(angle,u/ht(angle))
                pt+=V((sin(angle),-cos(angle),1-u/h))*(b+.0009+.00087*cos(9*q+phase))
                trace.append(pt)
            traces.append((trace,rng.uniform(.000076,.00029),rng.choice([0,1,1,1,2,2,3])))
        # Individual brow hairs follow the supraorbital ridge.
        for side in SIDE:
            for i in range(145):
                off=rng.uniform(0,1)
                x0=35+off*92
                y0=334-13*sin(off*2.64)+rng.uniform(-8,7)
                brow=[]
                for k in range(5):
                    u=k/4
                    a=side*asin((x0+15*u)/207)
                    t=y0-11*sin(2.3*u)+4*off*u
                    brow.append(geo(a,t)+V((side*sin(a),-cos(a),0))*(.00069+.00067*sin(u*pi)))
                traces.append((brow,rng.uniform(.000048,.000108),rng.choice([0,1,1,2])))
    fiber_batch('Groom  |  locks and flyaways',parent,pal,traces)
def head(p,j,detailed):
    key=(j,detailed)
    if key in facelinks:
        for src in facelinks[key]:
            ob=src.copy();C.objects.link(ob);ob.parent=p
        return
    geo,uv=features(j)
    face=patch('Head  |  contoured facial topology',145 if detailed else 47,148 if detailed else 41,
        lambda u,v:geo((2*u-1)*pi,(1-v)*715),skinmaps[j],p,lambda u,v:uv((2*u-1)*pi,(1-v)*715))
    if detailed:
        sub(face,1)
        face.shape_key_add(name='Rest')
        smile=face.shape_key_add(name='Reassure')
        blink=face.shape_key_add(name='Blink')
        for i,v in enumerate(face.data.vertices):
            x,y,z=v.co
            if y>-.048:continue
            amount=gauss(z+.064,.012)*gauss(abs(x)-.025,.012)
            smile.data[i].co.z+=.0038*amount
            smile.data[i].co.x+=math.copysign(.0022*amount,x)
            if abs(z)<.012:
                blink.data[i].co.z=z*(1-.81*gauss(abs(x)-.029,.014)*gauss(z,.007))
        keys(smile,'value',(421,0),(444,.12 if j==0 else .62),(464,.97),(480,.54),(481,0),(1141,0),(1200,.57))
        for f in [130+j*7,355+j*11,415+j*3,925+j,1165+j*2]:
            keys(blink,'value',(f,0),(f+2,.95),(f+5,0))
    for side in SIDE:
        ear_surface(p,side,j)
        if detailed:
            q=geo(side*asin([84,96,88][j]/202),358)
            ell('Corneal highlight',q+V((-.0016,-.00093,.0018)),(.00051,.00035,.00036),catch,p,k=10)
    hairstyle(j,p,geo,detailed)
    facelinks[key]=[o for o in C.objects if o.parent==p]

def cloth(name,parent,pts,material,n=28,layers=0):
    # center, two radii for each cross section, vertical garment seams
    vv=[];nn=len(pts)
    for j,(x,y,z,r,d) in enumerate(pts):
        for i in range(n):
            a=i*tau/n
            w=(sin(9*a+j*.68)+.55*sin(17*a-j*.61)+.21*sin(3*a+2*j))*.023 if layers else 0
            vv.append((x+r*cos(a)*(1+w),y+d*sin(a)*(1+w),z+(.004*sin(4*a+j*.9) if layers else 0)))
    ff=grid(n,nn,True)+[tuple(range(n-1,-1,-1)),tuple(range((nn-1)*n,nn*n))]
    ob=mesh(name,vv,ff,material,p=parent,smooth=True)
    if layers:sub(ob)
    return ob
def armseg(name,p,end,r1,r2,m,detail):
    d=V(end)
    g=null(name,O,p,d.to_track_quat('Z','Y').to_euler())
    pts=[]
    for i,fac in [(-.06,.46),(0,.96),(.12,1.08),(.45,1),(.62,1.01),(.69,.92),(.74,1.08),(.8,1),(.9,.94),(.937,1.067),(1.01,1), (1.065,.43)]:
        r=fac*(r1+(r2-r1)*i);pts.append((0,0,i*d.length,r,r))
    cloth(name,g,pts,m,22 if detail else 12,detail)
def satchel(p):
    bag=null('Carry on',(-.239,.097,.012),p,(.104,.14,-.22))
    box('Field bag',O,(.265,.29,.4),canvas,.082,bag)
    for x in (-.084,.084):
        box('Duffel | strap',(x,.004,0),(.027,.31,.405),leather,.013,bag)
        box('Duffel | clip',(x,.159,.047),(.036,.01,.047),brass,.004,bag)
    box('Duffel | pockets',(0,.141,-.029),(.128,.051,.17),canvas,.02,bag)
    box('Duffel | flap',(0,.166,.012),(.137,.021,.064),canvas,.009,bag)
    shoulder_sling(p)
    return bag
def cast(tag,j,loc,angle=0,pose='walk',detail=False,stride=None):
    root=null(tag,loc,None,(0,0,angle))
    root.scale=([1,.975,.937][j],)*3
    seat=pose=='seat';hipz=.524 if seat else .921
    pelvis=null('Pelvis',(0,0,hipz),root)
    body=null('Spine',O,pelvis)
    neck=null('Head pivot',(0,-.049,.693),body)
    head(neck,j,detail)
    workwear(body,j,detail)
    if pose in ['walk','ticket','quay']:satchel(body)
    for side in SIDE:
        thigh=null('Thigh',(.094*side,0,0),pelvis)
        knee=null('Knee',(0,0,-.419),thigh)
        foot=null('Ankle',(0,0,-.413),knee)
        armseg('Twill trouser',thigh,(0,0,-.419),.104,.079,bottoms[j],False)
        armseg('Shin',knee,(0,0,-.41),.077,.053,bottoms[j],False)
        box('Boot',(0,-.052,-.033),(.127,.273,.107),leather,.041,foot)
        box('Boot | outsole',(0,-.057,-.078),(.139,.285,.023),rubber,.01,foot)
        shoulder=null('Shoulder',(side*(.203 if j!=2 else .19),0,.464),body)
        endpoint=V((side*.095,-.195,-.252)) if seat else V((side*.056,.014,-.282))
        if seat:
            target=V((side*.19,-.468,.761))/root.scale.x-hipz*Z
            wrist=target+V((side*.041,.087,0))
        else:wrist=V((side*.267,-.051,-.101))
        ticket=pose=='ticket' and side==1
        if ticket:
            pivot=V((.043,-.28,.447));tilt=(-.166,-.084,pi+.34)
            wrist=pivot+Euler(tilt).to_matrix()@pinch_wrist
            endpoint=V((.106,-.071,-.252))
        elbow=null('Elbow',endpoint,shoulder)
        hand=wrist-V(shoulder.location)-endpoint
        sleeve(shoulder,elbow,j,hand,side,detail,seat)
        if ticket:
            palm=passage_hand(elbow,pivot-V(shoulder.location)-endpoint,tilt)
        elif seat:
            palm=carriage_grip(elbow,target-V(shoulder.location)-endpoint,side,j)
        else:
            palm=relaxed_hand(elbow,hand,j,side)
        if seat:
            turn(elbow,(289,(1.025,0,0)),(348,(1.025,0,0)),(368,(.108,0,0)),(383,O))
            turn(thigh,(289,(-1.56,0,0)));knee.rotation_euler.x=1.56
        if stride:
            begin,end,rate=stride
            for f in range(begin-12,end+13,3):
                u=(f-begin)*pi/12+(0 if side==1 else pi)
                bent=max(0,-sin(u))**2*.56
                a=-.35*cos(u)*rate-.58*bent
                thigh.rotation_euler.x=a;knee.rotation_euler.x=bent+.048;foot.rotation_euler.x=-a-bent+.12*sin(u)
                shoulder.rotation_euler.x=.29*cos(u)*rate
                for part in (thigh,knee,foot,shoulder):part.keyframe_insert(data_path='rotation_euler',frame=f)
                if side==1:
                    pelvis.location.z=hipz-.042*(cos(u)**2)
                    body.rotation_euler=(.07,.023*sin(u),.04*cos(u))
                    if j==1:body.rotation_euler.x+=.058
                    pelvis.keyframe_insert(data_path='location',frame=f);body.keyframe_insert(data_path='rotation_euler',frame=f)
    if seat:
        turn(body,(289,(-.029,0,.009)),(345,(-.017,.007,-.004)),(372,O),(480,O))
    elif not stride:
        turn(body,(S.frame_start,(-.032,0,.015)),(int((S.frame_start+S.frame_end)/2),(-.015,.01,-.011)),(S.frame_end,(-.033,.003,.013)))
    return root,neck
paperM=mat('Ticket | aged rag paper','F2D89E',0,.87,37,.0003)
