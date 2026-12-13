"""Flight hardware finishes. Distances and noise frequencies are local to each asset."""
def flight_finish(name,c,metal=.46,r=.43,unit=1,spread=.21):
    m,t,b=base(name,c,metal,r)
    uv=newnode(t,'ShaderNodeTexCoord').outputs['Object']
    pos=vec(t,'MULTIPLY',uv,(unit,unit,unit))
    slow=noise(t,pos,1.55,6,.74)
    grain=noise(t,vec(t,'MULTIPLY',pos,(1,1,.22)),38,4,.68)
    grit=noise(t,pos,156,3,.63)
    dust=scalar(t,'ADD',scalar(t,'MULTIPLY',grain,.34),scalar(t,'MULTIPLY',slow,.66))
    feed(t,ramp(t,dust,[(.26,times(c,1-1.8*spread)),(.47,times(c,1-.13*spread)),(.712,times(c,1+spread))]),b.inputs['Base Color'])
    feed(t,scalar(t,'ADD',r-.153,scalar(t,'MULTIPLY',grain,.319)),b.inputs['Roughness'])
    bump(t,b,scalar(t,'ADD',scalar(t,'MULTIPLY',grit,.15),grain),.0027/unit,.21)
    return m

panels=[flight_finish('Fired silica  /  blanket '+str(i),c,.35,.46,1.25) for i,c in enumerate(['A9AAA5','ABACA8','9A9D9C','BDBBB1','92938F','ACAEA9','A3A49F'])]
titanium=flight_finish('Stock   /   satin titanium','6D747A',.76,.38,2)
moly=flight_finish('Stock   /   Mo coated steel','393E43',.61,.44,1.4)
burnt=flight_finish('Oxidized thermal shroud','4D4B46',.67,.47,1.5)
plenum=flight_finish('Shadow well','171B20',.35,.56,1.8)
edge=flight_finish('Stock   /   worked edge','AFB1AE',.77,.35,2.3,.15)
witness=flight_finish('Inspection stripe   /   faded oxide','714837',.32,.51,4,.25)
dullgold=flight_finish('Insulated conduit   /   buff','847359',.65,.41,2.9)
glazing=mat('Vacuum port | smoked glass','15212D',.5,.18)
clothpad=flight_finish('Aramid   /   woven charcoal','32363A',.048,.73,8,.3)
armcast=flight_finish('Seat   /   scuffed alloy','555957',.6,.49,5,.36)
armwhite=flight_finish('Seat   /   warm grey shell','848279',.25,.49,7,.27)
pinline=emit('Path strip  /  low','FADBB1',1.63)
distantlight=emit('Position beacon  /  white','E8F1FF',3.1)
docklight=emit('Exterior work light','FFDAAA',3.6)
lowred=emit('Position beacon  /  red','FF805F',2.1)
observation=[emit('Aster   /   occupancy '+str(j),c,w) for j,(c,w) in enumerate([
    ('F7D6A4',.47),('FFE1B9',1.65),('F6D4A9',2.55),('FCD5A0',4.55),('FFDFB5',6.1),('D3DEDF',1.59)])]
def flight_lamp(rng):
    return rng.choice([glazing,glazing,plenum,observation[0],observation[0],pinline,*observation])
def bearing(t,c,n,r):
    t.tube(c,c+n*(.042*r),r,plenum,28)
    t.tube(c+n*(.04*r),c+n*(.113*r),.799*r,titanium,24)
    t.tube(c+n*(.113*r),c+n*(.136*r),.48*r,moly,16)
    t.tube(c+n*(.134*r),c+n*(.162*r),.27*r,edge,6)

