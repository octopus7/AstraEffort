"""Cast costume patterns."""

def brushed_cotton(title,c):
    m,t,b=base(title,c,0,.76)
    b.inputs['Sheen Weight'].default_value=.145
    b.inputs['Sheen Roughness'].default_value=.7
    p=newnode(t,'ShaderNodeTexCoord').outputs['Object']
    weft=noise(t,vec(t,'MULTIPLY',p,(1,.95,.39)),1004,2)
    warp=noise(t,vec(t,'MULTIPLY',p,(.39,.74,1.2)),861,2)
    dye=noise(t,p,28,6)
    lint=scalar(t,'MULTIPLY',weft,warp)
    value=scalar(t,'ADD',scalar(t,'MULTIPLY',dye,.72),scalar(t,'MULTIPLY',lint,.48))
    feed(t,ramp(t,value,[(.227,times(c,.65)),(.46,times(c,.95)),(.73,times(c,1.31))]),b.inputs[0])
    bump(t,b,lint,.00063,.36)
    return m

coats=[brushed_cotton('Garment dyed   /   '+k,c) for k,c in zip(['sienna duck','olive drab','oatmeal'],['9A471F','504F3F','BAAC96'])]
threads=[mat('Thread   /   waxed',c,0,.75) for c in ('C58150','7E795C','DDCFB1')]
tee=[brushed_cotton('Jersey   /   '+str(i),c) for i,c in enumerate(('A6997F','887963','777568'))]
webbing=brushed_cotton('Weathered shoulder webbing','594937')
binding=brushed_cotton('Leather edge binding','39281F')
zipper=mat('Oxidized   /   zip teeth','795D3B',.68,.4,210,.00018)
snap=mat('Worn fastener','856F54',.74,.36,90,.00038)
def weight(ob,thickness=.0028,soft=.0009):
    q=ob.modifiers.new('Fabric weight','SOLIDIFY');q.thickness=thickness;q.offset=-.75
    if soft:bevel(ob,soft)
    return ob

def sew(t,poly,width,m,pitch=.0047):
    remainder=pitch
    for a,b in zip(poly,poly[1:]):
        a,b=V(a),V(b);d=unit(b-a);l=(b-a).length
        while remainder<=l:
            c=a+d*(remainder-.5*pitch)
            t.tube(c-d*pitch*.31,c+d*pitch*.31,width,m,5)
            remainder+=pitch
        remainder-=l

def anatomical_neck(body,j):
    profile=[(.427,.101,.087,-.005),(.485,.104,.088,-.002),(.516,.087,.076,-.005),
        (.54,.074,.072,-.012),(.558,.064,.067,-.017),(.578,.059,.062,-.023),
        (.598,.056,.059,-.025),(.613,.056,.059,-.024),(.634,.057,.061,-.023),
        (.664,.057,.066,-.019),(.692,.056,.064,-.02),(.703,.052,.057,-.021)]
    def draw(u,v):
        a=(2*u-1)*pi
        z,r,d,y=profile[round(v*(len(profile)-1))]
        f=gauss(z-.588,.041)
        # Sternomastoid, larynx and hollow above the clavicle.
        t=.0048*gauss(abs(a)-(.82+7.25*(z-.581)),.185)*f
        t+=.0049*gauss(a,.29)*gauss(z-.592,.011)-.0041*gauss(a,.235)*gauss(z-.54,.03)
        return ((r+t)*sin(a)*(1 if j!=2 else .912),y-(d+t)*cos(a),z)
    neck=patch('Neck   /   tendon planes',65,len(profile),draw,dermis[j],body)
    sub(neck)

def workwear(body,j,detail):
    m=coats[j];th=threads[j];l=linings[j]
    anatomical_neck(body,j)
    t=Parts();sx=.932 if j==2 else 1
    # A single jersey under a single open jacket. The shirt's front and collar share the U edge.
    def knit(a,v):
        z=.058+v*.487-.034*v**5*max(0,cos(a))**3
        k=max(0,(v-.853)/.147)**2
        r=(.129+.018*sin(v*pi))*(1-k)+.077*k
        d=(.106+.011*sin(v*pi*.92))*(1-k)+.09*k
        fold=.0021*sin(16*a+v*5)*max(0,cos(a))**4
        return V(((r+fold)*sin(a),-.007-(d+fold)*cos(a),z))
    weight(patch('Undershirt   /   jersey',53,33,lambda u,v:knit((2*u-1)*pi,v),tee[j],body),.0018,0)
    def bind(a,v):
        r=knit(a,.973+.027*v)
        return r+V((sin(a),-cos(a),.25))*(.0016+.0013*sin(pi*v))
    weight(patch('Undershirt   /   bound crew neck',69,7,lambda u,v:bind((u*2-1)*pi,v),tee[j],body),.0025,.0004)
    # z, shoulder width, chest depth, front opening, fore/aft bias
    cuts=[(-.068,.181,.129,.012,0),(-.058,.184,.132,.012,0),(-.024,.181,.13,.014,0),
          (.028,.183,.126,.013,0),(.104,.18,.132,.012,0),(.153,.169,.129,.011,0),
          (.22,.176,.135,.015,0),(.31,.194,.143,.02,0),(.379,.208,.148,.027,0),
          (.421,.214,.139,.037,0),(.46,.221,.127,.046,0),(.48,.218,.121,.057,-.002),
          (.498,.201,.114,.069,-.005),(.51,.175,.105,.075,-.009),
          (.522,.139,.098,.073,-.01),(.535,.108,.09,.064,-.013),(.553,.081,.085,.057,-.016)]
    cols=[[(row[0],row[k]) for row in cuts] for k in range(1,5)]
    def torso(s,z,offset=0,side=1):
        r,d,g,y=[interp(col,z) for col in cols];r*=sx
        a=(asin(min(.98,g/r)) if s>=0 else 0)
        a+=s*(pi-a)
        # Long bias folds, shallower waist bunching, small puckers along the closure.
        wave=.0022*sin(11*a+z*4)+.0016*sin(17*a-z*13)+.00083*cos(29*a+z*32)
        wave+=gauss(z-.108,.125)*(.0039*cos(63*z-4*a)+.0027*sin(115*z+5.3*a+.78*sin(13*a)))
        wave+=gauss(z-.372,.083)*(.0043*sin(7*a+35*z)+.0016*sin(56*z-7*a))
        wave+=.0026*sin(33*a-z*7)*gauss(a-.34,.3)*gauss(z-.365,.143)
        wave+=.0016*sin(60*z+side)*gauss(s,.054)
        wave*=min(1,max(0,(.55-z)/.063))
        f=wave+offset
        return V((side*(r+f)*sin(a),y-(d+f)*cos(a),z+.0025*sin(a*7+side)*gauss(z,.16)))
    def shell(fn,nx,ny,title,mat,side,b=.003):
        ob=patch(title,nx,ny,lambda u,v:fn(u if side>0 else 1-u,v),mat,body)
        return weight(ob,b,min(.001,b*.32))
    for side in SIDE:
        def front(s,z,h=0):return torso(s,z,h,side)
        shell(lambda u,v:front(u,v*.621-.068),67 if detail else 32,88 if detail else 53,'Jacket   /   curved front to centre back',m,side)
        # Collar is drafted from the neckline ring itself and folds back over the yoke.
        def collar(u,v):
            a=u*pi
            basept=front(u,.553,.001)
            tip=V((side*(.146*sin(.82+u*(pi-.82))+.014*gauss(u,.083)),
                   -.018-.124*cos(.82+u*(pi-.82))-.032*gauss(u,.065),
                   .524-.062*gauss(u,.104)+.011*gauss(u-.4,.29)))
            ridge=V((side*(.086*sin(.744+u*(pi-.744))),-.017-.086*cos(.744+u*(pi-.744)),
                     .561+.006*sin(a)-.018*gauss(u,.13)))
            return (1-v)**2*basept+(2*v*(1-v))*(ridge*2-.5*(basept+tip))+v*v*tip
        # Two-sided collar, rolled edge and inset stitches.
        shell(collar,43,16,'Jacket   /   turn-down collar',m,side,.0042)
        curve('Collar   /   rolled edge',[collar(i/40,1) for i in range(41)],.0015,m,body)
        if detail:
            sew(t,[collar(i/54,.977)+V((.0013*side,-.0016,.0015)) for i in range(55)],.00049,th,.00365)
        # Sewn zipper tape follows the actual front opening, including all creases.
        shell(lambda u,v:front(.027*u,-.063+.606*v,.0034),6,77,'Zipper facing',m,side,.0035)
        def edge(z):return front(.001,z,.005)
        curve('Tape  /  zipper',[edge(-.06+.59*i/68) for i in range(69)],.0032,l,body)
        if detail:
            sew(t,[front(.021,-.057+.582*i/132,.0044) for i in range(133)],.00057,th)
            for i in range(127):
                z=-.059+i*.00461
                q=edge(z)+V((-.0027*side,-.0014,0))
                t.box(q,(.0047,.0036,.00267),zipper,(0,0,.24*side))
        # Curved pocket with turn-under hem and overlapping flap.
        def pocket(u,v,flap=False):
            low=.340 if flap else .224
            z=low+(.048 if flap else .139)*v+(.008*abs(2*u-1)**1.4*(1-v)**4)
            return front(.061+.222*u,z,(.011 if flap else .005)+.0031*sin(u*pi)*sin(v*pi))
        shell(pocket,21,19,'Breast pocket  /  shell',m,side)
        shell(lambda u,v:pocket(u,v,True),20,9,'Breast pocket  /  flap',m,side,.0036)
        if detail:
            for a in [False,True]:
                rows=[(.041,1-i*.95/14) for i in range(15)]+[(.041+.918*i/25,.05) for i in range(26)]+[(.96,.05+i*.95/14) for i in range(15)]
                sew(t,[pocket(u,v,a)+V((side*.001,-.0012,0)) for u,v in rows],.00051,th)
            q=pocket(.5,.37,True);n=V((.56*side,-.84,.04))
            t.tube(q,q+n*.0037,.0061,snap,20)
            t.ring(q+n*.0039,.0042,.0006,zipper,n,18,5)
            sew(t,[front(.016+i*.008,.424+.026*i/50,.0014) for i in range(55)],.00063,th)
    if detail:
        a=torso(0,.232,.011,1)
        t.box(a,(.013,.005,.017),snap)
        t.box(a+V((.004,-.003,-.013)),(.008,.004,.024),zipper,(.03,-.28,0))
        t.finish('Field coat   /   seam work',body)

def shoulder_sling(p):
    # Tangent and strap width are transported through the roll at the shoulder.
    path=[(-.23,.126,.136,-.7,.7),(-.169,.153,.231,-.7,.7),(-.023,.156,.366,-.64,.78),
          (.115,.122,.483,-.55,.84),(.147,.078,.511,-.87,.52),(.154,.034,.527,-1,.19),
          (.153,-.021,.53,-1,.02),(.148,-.072,.514,-.99,-.12),(.135,-.107,.482,-.94,-.28),
          (.104,-.143,.421,-.91,-.46),(.056,-.163,.359,-.82,-.59),(.011,-.161,.298,-.81,-.61),
          (-.047,-.146,.232,-.77,-.65),(-.13,-.099,.169,-.65,-.77),(-.222,-.033,.119,-.5,-.87)]
    def band(u,v):
        i=round(v*(len(path)-1));x,y,z,dx,dz=path[i]
        q=(2*u-1)*.024
        return V((x+dx*q,y+.002*sin(pi*u),z+dz*q))
    strap=patch('Carry-on   /   flattened shoulder strap',7,len(path),band,webbing,p)
    sub(strap,2);weight(strap,.005)
    for u in (.038,.962):
        curve('Strap   /   bound edge',[band(u,v/(len(path)-1)) for v in range(len(path))],.00137,binding,p)
    box('Slider',(.053,-.166,.354),(.056,.009,.027),zipper,.003,p,(0,-.632,0))
    box('Slider   /   strap',(.053,-.171,.354),(.044,.003,.018),webbing,.001,p,(0,-.632,0))

def sewn_cuff(p,start,end,j,detail):
    a,b=V(start),V(end);ax=unit(b-a)
    r0=unit(ax.cross(Y if abs(ax.y)<.92 else X));r1=ax.cross(r0)
    def point(u,z,h=0):
        a=u*tau
        r=.0394-.0021*z+.0014*sin(2*a+.18)+.0008*cos(6*a)+h
        return b+ax*(.053*(z-1)+.0018*sin(a+.74))+(cos(a)*r0+sin(a)*r1)*r
    cuff=patch('Sleeve   /   doubled cuff',39 if detail else 19,8,point,coats[j],p)
    weight(cuff,.0064,.0013)
    patch('Cuff   /   turnback',27,7,lambda a,z:point(a,.95-.51*z,-.004-.015*z),linings[j],p)
    if detail:
        t=Parts()
        for z in [.09,.916]:
            sew(t,[point(i/99,z,.0012) for i in range(100)],.00056,threads[j],.0041)
        phi=atan2(-r1.y,-r0.y)/tau-.09
        def flap(u,v):return point(phi+.21*(u-.5),.11+.76*v,.0034)
        weight(patch('Cuff   /   tab',9,5,flap,coats[j],p),.003)
        q=flap(.73,.5)
        axis=unit(q-b-ax*ax.dot(q-b))
        t.tube(q,q+axis*.003,.0078,snap,24)
        t.ring(q+axis*.003,.005,.0008,zipper,axis,23,6)
        t.finish('Cuff   /   topstitch and snap',p)

def sleeve(p,elbow,j,d,side,detail,seat):
    # One continuous, darted surface from the shoulder cap to the cuff.
    e=elbow.location.copy();d=V(d)
    n=37 if detail else 19
    rings=69 if detail else 36
    def pattern(angle):
        f=Euler((angle,0,0)).to_matrix()@d
        u,v=unit(e),unit(f)
        def center(s):
            if s<.76:return e*s
            if s>1.24:return e+f*(s-1)
            x=(s-.76)/.48
            return e+.24*(f*x*x-e*(1-x)**2)
        def point(a,l):
            s=-.263+l*2.134
            c=center(s);b=unit(center(s+.018)-center(s-.018))
            # exterior seam goes over the deltoid
            r=unit(X-b*b.x)
            p=b.cross(r)
            radius=interp([(-.263,.009),(-.222,.043),(-.165,.064),(-.082,.079),
                (.04,.087),(.17,.084),(.34,.08),(.58,.073),(.84,.067),
                (1,.07),(1.21,.065),(1.44,.058),(1.7,.053),(1.88,.045)],s)
            # Soft peaks over the elbow and compression ridges above the wrist.
            a=tau*a
            w=.00195*cos(a*5+1.1*s)+.00136*sin(a*9-s*2.6)+.0007*cos(a*17+s*1.8)
            for z,depth,slant in [(.17,.0027,.07),(.51,.0027,-.091),(.78,.0047,.092),(.872,.0043,-.048),
                    (1.06,.0051,-.1),(1.216,.0046,.06),(1.536,.0036,-.083),(1.73,.0043,.066),(1.814,.003,.028)]:
                t=s-z+slant*sin(a+.67*z)+.018*cos(3*a+z*6)
                w+=depth*(gauss(t,.034)-1.06*gauss(t-.039,.023))*(.67+.33*cos(a+z*8))
            radius+=w*min(1,(s+.262)*7)
            # Tuck the gathered cloth inside the cuff so an open rim never cuts through it.
            tuck=max(0,min(1,(s-max(1.68,2-.05/d.length))/.10))
            radius=radius*(1-tuck)+.033*tuck
            c.x-=side*.048*gauss(s+.213,.188)
            c.z-=.012*gauss(s+.217,.09)
            return c+(r*cos(a)+p*sin(a))*radius
        return point
    rest=pattern(0)
    ob=patch('Sleeve  /  continuous shoulder to cuff',n,rings,rest,coats[j],p)
    sub(ob)
    if seat:
        ob.shape_key_add(name='Grip')
        curl=ob.shape_key_add(name='Waiting')
        bend=pattern(1.025)
        for k,vert in enumerate(curl.data):vert.co=bend((k%n)/(n-1),(k//n)/(rings-1))
        keys(curl,'value',(289,1),(348,1),(368,.105),(383,0))
    elif detail:
        q=[rest(.083 if side>0 else .416,i/72) for i in range(4,73)]
        curve('Sleeve   /   welt',q,.00106,coats[j],p)
    sewn_cuff(elbow,O,d,j,detail)

def insert_sleeve(parent):
    apex=pinch_wrist
    start=V((-.381,.003,-.182))
    g=null('Left sleeve   /   detail',O,parent)
    ax=unit(apex-start)
    lateral=unit(ax.cross(Y))
    def point(u,v):
        a=u*tau
        c=start.lerp(apex,.853*v)
        dr=.0035*cos(6*a+v*2)+.0012*sin(13*a+v*6)
        dr+=.0047*sin(28*v+3*sin(a)+.7*sin(4*a))-.0053*gauss(v-.92+.058*cos(2*a),.048)
        tuck=max(0,min(1,(v-.917)/.072))
        return c+((.066-.018*v+dr)*(1-tuck)+.033*tuck)*(Y*cos(a)+lateral*sin(a))
    weight(patch('Pushed-up twill  /  insert',55,50,point,coats[0],g),.0028,0)
    sewn_cuff(g,start,apex,0,True)

def ear_surface(p,s,j):
    # Concave concha with a rolled helix. Skin material continues onto both folds.
    normal=unit((s,-.36,0));horizontal=unit((.36*s,1,0))
    origin=V((s*.0707,-.005,-.022))
    def pt(x,z,d):
        return origin+(.001*(horizontal*(x+z*.19)+normal*d+Z*z))
    def fn(u,v):
        a=-s*tau*u
        z=25.4*v*sin(a)
        x=14.6*v*cos(a)*(1+.22*sin(a))
        h=4.3+4.1*gauss(v-.834,.16)-2.65*gauss(x+3.3,5.5)*gauss(z+1,8)
        h+=2.1*gauss(z+19,9)-5*max(0,(v-.88)/.12)**2
        return pt(x,z,h)
    shape=patch('Ear  /  concha and helix',48,22,fn,dermis[j],p)
    shape.modifiers.new('Cartilage','SOLIDIFY').thickness=.004
    ell('Ear  /  lobule',pt(-1,-17.8,2),(.0069,.009,.0097),dermis[j],p,k=24)
    curve('Ear  /  antihelix',[pt(x,z,h) for x,z,h in [(-4,-11,5),(2,-8,5.7),(6,-.7,6.1),(5,7,6.3),(0,13,6)]],.00225,dermis[j],p)
    curve('Ear  /  tragus',[pt(-8,-7,6),pt(-6,-4,6.7),pt(-7,0,6)],.00236,dermis[j],p)



