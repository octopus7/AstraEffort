import {
  add, ease, hold, lerp, local, orientation, point, pulse, rad, reach, rotate, stand, sub, take, wave,
  type Frame, type Motion, type Pose, type Side, type V,
} from './direction'

const group='romanceDate'
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const deg=180/Math.PI
const sides=['L','R'] as const

// A wrist rolls around the grip without displacing it. Align the thumb
// with the axis of a cylinder, then solve the offset to the centre of the
// wrapped fingers. Both hands on the umbrella use this very same shaft.
function grasp(p:Pose,side:Side,center:V,axis:V,radius:number,pole:V,w=1){
  const s=side==='L'?1:-1
  let target=center, twist=0
  for(let k=0;k<5;k++){
    reach(p,side,target,1,pole)
    const r=orientation(p,`forearm${side}`)
    twist=deg*Math.atan2(dot(axis,rotate([1,0,0],r)),dot(axis,rotate([0,0,1],r)))
    target=add(center,rotate(rotate([s*radius,0,0],[0,twist,0]),r))
  }
  reach(p,side,add(target,[.51*(1-w),.39*(1-w),0]),w,pole,twist)
}

function lookAt(p:Pose,target:V,roll:number,amount:number,rest:V) {
  const d=sub(target,point(p,'head'))
  const r=orientation(p,'neck')
  const x=dot(d,rotate([1,0,0],r)),y=dot(d,rotate([0,1,0],r)),z=dot(d,rotate([0,0,1],r))
  p.head=lerp(rest,[-deg*Math.atan2(y,Math.hypot(x,z)),deg*Math.atan2(x,z),roll],amount)
}

// One gait cycle. Move the ground backwards at constant speed on stance.
// Roll about the actual heel and toe of the shoes. The short swing adds
// one full stride back to that linear path with matched velocity at wrap.
function footfall(p:Pose,side:Side,phase:number,x:number) {
  const u=phase-Math.floor(phase)
  const h=side==='L'?1:-1
  const stride=.79
  const swing=pulse(u,.615,.763,1)
  const angle=-13*(1-ease(u,0,.092))+34*hold(u,.382,.63,.672,.898)-13*ease(u,.84,1)
  const yaw=4*h, a=rad(angle)
  const pivot=angle<0?-.072:.121+.025*ease(angle,9,13)+.026*ease(angle,13,17)
  const roll=pivot*(1-Math.cos(a))+.08*Math.sin(a)
  const heel=.08*Math.cos(a)-.072*Math.sin(a)
  const toe=Math.max(.08*Math.cos(a)+.121*Math.sin(a),.07509*Math.cos(a)+.146*Math.sin(a),.068*Math.cos(a)+.172*Math.sin(a))
  // Smooth the change of support only in free flight. The stance phase
  // stays exactly tangent to the sole, even through the toe pivot.
  const inAir=.027*hold(u,.671,.798,.908,.994)
  const y=.5*(heel+toe+Math.hypot(heel-toe,inAir))+.071*swing
  const z=stride*(.27-u+ease(u,.615,1))
  p[`ankle${side}`]=[x+h*(.098+.018*swing)+roll*Math.sin(rad(yaw)),y,z+roll*Math.cos(rad(yaw))]
  p[`foot${side}`]=[angle,yaw,0]
}

function promenade(t:number):Frame {
  const u=2*t
  const pendulum=wave(u,.222)
  const clasp:V=[.013*wave(u,.01),.851+.043*pendulum**2-.014*wave(2*u,.047),.059-.147*pendulum]
  const first=hold(t,.049,.235,.443,.663)
  const reply=hold(t,.241,.469,.713,.916)
  function step(s:number,glance:number) {
    const p:Pose={}
    const near:Side=s>0?'L':'R', far=near==='L'?'R':'L'
    const phase=u+(s>0?0:-.042)
    const sway=wave(phase,-.043)
    const stride=wave(phase,.226)
    const x=-s*.354
    p.move=[x+s*.028*sway,-.033-.017*wave(phase*2,.131),.011*wave(phase*2,.063)]
    p.root=[.8,-s*5.1*stride,-s*2.1*sway]
    p.spine=[2.5,s*(4.8*stride+3*glance),s*.86*sway]
    p.chest=[-1.6+1.1*wave(phase*2),s*(5.4*stride+4*glance),s*.54*sway]
    p.neck=[-.7,s*10*glance,s*.83*sway]
    p.head=[2+1.2*wave(phase*2,.38)+3*glance,s*(27*glance-4*stride),-s*5.7*glance]
    footfall(p,near,phase,x)
    footfall(p,far,phase+.5,x)
    p[`upperArm${far}`]=[4-17*stride,4*s,-s*(9+1.5*sway)]
    p[`forearm${far}`]=[-15-6*wave(phase,.142),-4*s,0]
    p[`hand${far}`]=[4*wave(phase,.07),-5*s,0]
    reach(p,near,add(clasp,[-.013*s,.008*s,.021*s]),1,[.075*s,-.64,-1],-76)
    return p
  }
  return {
    lead:step(1,first),mate:step(-1,reply),
    face:{smile:.32+.51*first,shy:.38*reply,lookL:.72*first,curlL:.61,curlR:.19},
    other:{smile:.25+.58*reply,lookR:.63*reply,curlR:.64,curlL:.21},
  }
}

function umbrella(t:number):Frame {
  const invite=hold(t,.035,.241,.36,.727)
  const cover=ease(t,.12,.572)
  const join=ease(t,.19,.714)
  const settle=pulse(t,.575,.735,.939)
  const answer=pulse(t,.695,.794,.942)
  const support=ease(t,.283,.56)
  const lift=.082*invite-.024*settle
  const position:V=[-.169+.153*cover,1.238+lift+.022*cover,.31+.019*invite]
  const rotation:V=[-1.3-3*invite,-4+7*cover,7-8*cover-15*invite]
  const axis=rotate([0,1,0],rotation)
  const lead=stand(-.324,-.005,9,.031,.116,.064)
  lead.move![0]+=.027*invite+.009*cover
  lead.move![1]+=.009*invite-.008*settle
  lead.spine=[1+3*invite,9*invite,-2*invite]
  lead.chest=[-3*invite,8*invite+4*cover,3*invite-3*cover]
  lead.neck=[0,11*invite+7*cover,0]
  lead.head=[2-7*invite+6*answer,30*invite+22*cover,-8*invite+5*cover]
  lead.upperArmR=[-3-25*invite,9,-10-8*invite]
  lead.forearmR=[-22-50*invite-15*cover,9,-3]
  lead.handR=[8*invite,-12-35*invite,3]
  grasp(lead,'L',position,axis,.03,[.26,-1,-.31])

  // One full side step under the canopy. The trailing foot stays down
  // until the inside foot has landed and accepted the weight.
  const right=ease(t,.186,.439),left=ease(t,.466,.704)
  const crouch=hold(t,.118,.282,.397,.661)
  const mate=stand(.634,.006,-12,.041)
  mate.move=[.634-.318*join,-.04-.078*crouch-.016*settle,.006-.018*join]
  mate.ankleR=[.505-.308*right,.08+.075*pulse(t,.186,.294,.439),-.042+.015*right]
  mate.ankleL=[.736-.303*left,.08+.063*pulse(t,.466,.561,.704),.057-.019*left]
  mate.footR=[0,-21+6*right,0]
  mate.footL=[0,-4+3*left,0]
  mate.spine=[7*crouch,-4*invite,4*crouch+1.3*join]
  mate.chest=[2*crouch,-6*cover,3*invite]
  mate.neck=[-2*invite,-7*join,2*join]
  mate.head=[-9*invite+11*crouch+12*answer,-19-16*cover+13*answer,6*crouch+3*join]
  mate.upperArmL=[7+13*crouch,0,8+11*crouch-2*settle]
  mate.forearmL=[-18-12*crouch,0,0]
  grasp(mate,'R',add(position,rotate([0,.143,0],rotation)),axis,.027,[-.495+.615*support,-1,-.18],support)
  return {
    lead,mate,props:{Parasol:{position,rotation}},
    face:{smile:.24+.37*invite+.37*cover,lookL:.63*invite+.31*cover,shy:.41*support,curlL:.93,curlR:.29-.19*invite},
    other:{surprise:.46*invite,smile:.2+.63*support,lookR:.65*cover,blink:.63*answer,curlR:.15+.77*support,curlL:.14},
  }
}

// A hand reaching face height travels in an arc in front of the
// shoulder. Linear blending can fold the elbow completely shut.
function liftHand(p:Pose,side:Side,goal:V,w:number,pole:V,twist:number) {
  const out=side==='L'?1:-1
  const arc=rotate([out*.127*(1-w),0,.653*(1-w)],orientation(p,'chest'))
  reach(p,side,add(goal,arc),w,pole,twist)
}

// The front camera faces the midpoint between the two eyes even while
// one performer is still moving into the frame.
function selfie(t:number):Frame {
  const raise=ease(t,.046,.366)
  const pose=hold(t,.182,.451,.747,.967)
  const shoot=pulse(t,.604,.64,.702)
  const check=ease(t,.731,.975)
  const victory=hold(t,.267,.497,.741,.967)
  const late=hold(t,.378,.561,.782,.986)
  const grin=pulse(t,.705,.808,.949)
  const lead=stand(-.321,0,12,.032,.111,.067)
  const mate=stand(.333,-.035,-18,.038,.122,-.069)
  lead.move=[-.321+.021*pose,-.032+.014*pose-.013*grin,.012*check]
  lead.spine=[-3*pose,5*check,-3*pose]
  lead.chest=[-2*pose+7*check,-8*raise+8*check,-2*pose]
  lead.neck=[-2*pose,5*check,-4*pose]
  mate.move=[.333-.037*pose-.021*check,-.038-.036*pose-.018*grin,-.035+.028*pose]
  mate.spine=[6*check,-5*check,4.3*pose]
  mate.chest=[-3*pose+5*check,9*raise-14*check,pose]
  mate.neck=[-4*pose,-4*check,4*pose]
  const center=lerp(point(lead,'head',[0,.09,0]),point(mate,'head',[0,.09,0]),.5)
  const position:V=[-.11+.149*raise-.076*check,1.194+.616*raise-.474*check-.007*shoot,.326+.119*raise-.037*check]
  const [dx,dy,dz]=sub(position,center)
  const rotation:V=lerp([23,8,-9],[-deg*Math.atan2(dy,Math.hypot(dx,dz)),deg*Math.atan2(dx,dz),5+3*shoot],raise)
  lookAt(lead,position,-7*pose,1,[0,0,0])
  lookAt(mate,position,8*pose,ease(t,.135,.39),[4,-32,3])
  reach(lead,'L',add(position,rotate([.048,-.047,.008],rotation)),1,[.72,-1,-.49],47)
  const tilt=wave(2*t,.06)
  liftHand(lead,'R',point(lead,'head',[-.191-.019*shoot,.062-.017*tilt,.154]),victory,[-.78,-.89,-.47],32)
  liftHand(mate,'L',point(mate,'head',[.225+.024*tilt,.074+.022*shoot,.136]),late,[.7,-.88,-.61],4)
  lead.handR![0]=27*victory
  mate.handL![0]=22*late
  // Keep the inside elbow clear as the phone rises.
  mate.upperArmR=[-6-14*check,0,-5-5*check]
  mate.forearmR=[-18-29*check,1,0]
  return {
    lead,mate,props:{SelfiePhone:{position,rotation}},
    face:{smile:.18+.68*pose+.13*grin,shy:.54*pose,curlL:.57,peaceR:victory,lookL:.28*check},
    other:{smile:.22+.61*late+.15*grin,surprise:.25*pulse(t,.031,.165,.279),lookR:.29*check,peaceL:late,curlR:.18},
  }
}

// Solve for a contact point on a finger, rather than the wrist. Rotating
// the wrist changes this offset, so re-evaluate it after each arm solve.
function touch(p:Pose,side:Side,target:V,offset:V,w:number,pole:V,twist:number) {
  let goal=target
  for(let k=0;w>0&&k<7;k++){
    reach(p,side,goal,1,pole,twist)
    goal=add(point(p,`grip${side}`),sub(target,point(p,`hand${side}`,offset)))
  }
  reach(p,side,goal,w,pole,twist)
}

function dessert(t:number):Frame {
  const offer=hold(t,.045,.347,.662,.932)
  const lean=hold(t,.274,.491,.605,.846)
  const open=hold(t,.369,.516,.574,.645)
  const chew=hold(t,.601,.738,.832,.99)
  const swallow=ease(t,.549,.616)
  const touchLips=hold(t,.326,.548,.58,.695)
  const nod=pulse(t,.656,.761,.842)+.52*pulse(t,.808,.891,.982)
  const lead=stand(-.406,.002,59,.022,.122,.069)
  lead.move![0]+=.042*offer
  lead.spine=[2+4*offer,6*offer,1]
  lead.chest=[2*lean,3+5*offer,-3*offer]
  lead.neck=[2,8,1]
  lead.head=[15-14*offer+6*nod,14+3*offer,-4-6*lean]
  const mate=stand(.407,.01,-57,.021,.134,-.042)
  mate.move![0]-=.047*lean
  mate.move![1]-=.023*lean+.014*nod
  mate.spine=[2+8*lean,-5*lean,2*lean]
  mate.chest=[2+3*lean,-4-6*lean,-1]
  mate.neck=[2,-8,-1]
  mate.head=[5+6*lean-8*open+11*nod,-16+4*lean,5*lean-4*chew]

  // The moving mouth supplies a frame for the bite. The fork withdraws
  // empty. From the swallow onwards the small morsel stays in the mouth
  // volume, fixed to the head even when the listener nods and smiles.
  const head=orientation(mate,'head')
  const mouth=point(mate,'head',[0,.0263-.0037*open,.117-.001*open])
  const tilt:V=lerp([-13,79,-7],[-.48*head[0],180+head[1],-head[2]],offer)
  const bite=lerp([-.176+.222*offer,1.172+.286*offer,.294-.16*offer],mouth,touchLips)
  const fork=sub(bite,rotate([0,.014,.132],tilt))
  touch(lead,'R',fork,[.031,-.076,.023],1,[-.74,-1,-.58],-14)
  reach(lead,'L',add(bite,[-.027,-.135,-.045]),offer,[.64,-1,-.46],98)
  liftHand(mate,'L',point(mate,'head',[.103,.002,.156]),.86*chew,[.75,-1,-.47],17)
  mate.upperArmR=[-1-7*lean+9*nod,-2,-9-6*lean]
  mate.forearmR=[-21-16*lean,0,0]
  return {
    lead,mate,
    props:{
      DessertFork:{position:fork,rotation:tilt},
      StrawberryBite:{position:lerp(bite,point(mate,'head',[0,.026,.057]),swallow),rotation:lerp(tilt,[-head[0],180+head[1],-head[2]],swallow)},
    },
    face:{smile:.22+.42*offer+.25*nod,shy:.37*lean,lookL:.44*offer,curlL:.26-.2*offer,curlR:.71,pointR:.22},
    other:{smile:(.18+.76*chew)*(1-open),surprise:open,blink:.79*swallow*(1-ease(t,.694,.792)),lookR:.37*offer,curlL:.27,curlR:.23},
  }
}

// Trace the printed route with the actual pointed index fingertip. The
// wrist position has to change as the elbow opens and closes over the map.
function trace(p:Pose,target:V,amount:number){
  const tip:V=[.003,-.163,.029]
  const pole:V=[.33,-1,-.54]
  let grip=target
  function pointIndex(w:number){
    reach(p,'L',grip,w,pole,0,[.172,.042,.274])
    p.handL=[50*w,-23*w,0]
  }
  for(let k=0;amount>0&&k<9;k++){
    pointIndex(1)
    grip=add(point(p,'forearmL',[0,-.34,0]),sub(target,point(p,'handL',tip)))
  }
  pointIndex(amount)
}

function mapDate(t:number):Frame {
  const fold=hold(t,.021,.223,.591,.882)
  const route=hold(t,.066,.241,.51,.698)
  const turn=ease(t,.398,.509)
  const show=hold(t,.463,.697,.855,1)
  const follow=ease(t,.586,.877)
  const nod=pulse(t,.801,.871,.973)
  const position:V=[-.014+.031*fold,1.092+.083*fold+.021*show,.366+.022*fold]
  const rotation:V=[78+12*fold,-6+9*turn,4-7*show]
  const pin=(offset:V)=>add(position,rotate(offset,rotation))
  const lead=stand(-.406,-.012,17,.031,.127,.043)
  lead.move![2]+=.028*fold
  lead.spine=[7*fold,4*fold,-fold]
  lead.chest=[5*fold,5*follow,-3*follow]
  lead.neck=[9*fold,8*follow,-2*fold]
  lead.head=[14+11*fold-23*follow+13*nod,12*fold+19*follow,-6*fold+3*follow]
  const mate=stand(.405,.001,-18,.03,.12,-.064)
  mate.move![2]+=.024*fold
  mate.spine=[7*fold,-6*fold,3*fold]
  mate.chest=[5*fold,22*show,-3*show]
  mate.neck=[7*fold-5*show,12*show,1]
  mate.head=[15+8*fold-24*show,-13*fold+15*show,-6*show]
  reach(lead,'R',pin([-.205,-.036,.012]),1,[-.94,-1,-.22],-37)
  reach(mate,'R',pin([.192,-.081,.023]),1,[-.76,-1,-.33],-24)
  // The paper folds at x = -width / 6. Stay just above the printed
  // path as the index crosses the crease and arrives at the pin.
  const x=-.116+.096*ease(t,.244,.351)+.059*turn
  const y=-.034+.069*ease(t,.314,.419)+.037*turn
  const halfPanel=.205/3
  const surface=.0045*(Math.abs(x+halfPanel)/halfPanel-1)-.0015
  trace(lead,pin([x,y,surface-.006]),route)
  reach(mate,'L',local(mate,[.414+.061*show,.396+.053*show,.412]),show,[.72,-1,-.45],18)
  return {
    lead,mate,props:{CityMap:{position,rotation}},
    face:{smile:.2+.45*follow,lookL:.6*follow,pointL:route,curlR:.56,blink:.69*nod},
    other:{smile:.23+.43*show,lookL:.57*show,lookR:.46*fold,pointL:show,curlR:.51},
  }
}

function earbuds(t:number):Frame {
  const offer=hold(t,.017,.162,.325,.584)
  const sway=hold(t,.598,.698,.92,1)
  const nod=(delay:number)=>sway*wave(8.3*(t-.611-delay),-.22)
  const rock=(delay:number)=>sway*wave(4.15*(t-.611-delay),-.1)
  const lead=stand(-.303,0,16,.041,.121,.043)
  const mate=stand(.334,-.014,-26,.047,.136,-.062)
  lead.move![0]+=.024*offer+.027*rock(.02)
  lead.move![1]-=.014*nod(.02)
  lead.spine=[3*offer,7*offer-7*sway,-2*offer-3*rock(.02)]
  lead.chest=[3*offer,9*offer-7*sway,1.5*rock(.02)]
  lead.neck=[1+3*offer,5*offer,4*rock(.02)]
  lead.head=[5+15*offer+8*nod(.02),-14*offer+18*pulse(t,.423,.571,.724),5*offer+8*rock(.02)]
  mate.move![0]-=.041*offer-.034*rock(0)
  mate.move![1]-=.012*nod(0)
  mate.spine=[5*offer,-9*offer+11*sway,2*offer-3*rock(0)]
  mate.chest=[3*offer,-12*offer+9*sway,-2*offer+2*rock(0)]
  mate.neck=[4*offer,2*offer,4*rock(0)]
  mate.head=[6+11*offer+9*nod(0),-4*offer-17*pulse(t,.385,.509,.684),-4*offer+7*rock(0)]
  const tray:V=[-.061+.129*offer,1.134+.108*offer,.263+.05*offer]
  const palm=1-ease(t,.365,.684)
  reach(lead,'L',tray,palm,[.58,-.91,-.69],98,[.227,-.402,.143])
  mate.upperArmR=[-2-9*offer-5*nod(0),3,-7-2*rock(0)]
  mate.forearmR=[-14-12*offer-23*sway-9*nod(0),1,0]

  // Both earpieces start on the same open palm. First the partner and
  // then the lead picks one up. The fingertips release independently;
  // after that, the two inserts follow their own head frames.
  function insert(p:Pose,s:number,start:number,land:number) {
    const pickup=ease(t,start-.133,start)
    const lift=ease(t,start,land-.085)
    const plug=ease(t,land-.094,land)
    const letGo=ease(t,land+.019,land+.094)
    const active=pickup*(1-ease(t,land+.053,land+.184))
    const ear=point(p,'head',[s*.108,.074,.005])
    const initial=point(lead,'handL',[-.033,s>0?-.111:-.051,s>0?-.011:.015])
    const approach=point(p,'head',[s*.204,.025,.133])
    const position=lerp(lerp(initial,approach,lift),ear,plug)
    const rotation=lerp([86,7*s,2],orientation(p,'head'),lift)
    const grip=add(position,[s*.087*letGo,-.028*letGo,.053*letGo])
    const arc=rotate([s*.19*(1-active)*letGo,.67*(1-pickup),1.084*(1-active)*letGo],orientation(p,'chest'))
    const pinch=lerp([-s*.039,-.099,-.003],[-s*.029,-.093,.025],lift)
    // Bring the elbow forward as the hand nears the ear. Holding its
    // pole at the hip would jut the elbow out at eye level.
    const atEar=hold(t,start+.042,land-.098,land+.048,land+.147)
    const pole=lerp([s*.84,-1,-.24],[s*.34,-1,.95],atEar)
    touch(p,s>0?'L':'R',add(grip,arc),pinch,active,pole,-s*17)
    return {position,rotation,active}
  }
  const left=insert(mate,1,.172,.423)
  const right=insert(lead,-1,.298,.555)
  return {
    lead,mate,props:{
      EarbudL:{position:left.position,rotation:left.rotation},
      EarbudR:{position:right.position,rotation:right.rotation},
    },
    face:{smile:.33+.42*sway,lookL:.43*offer,curlL:.24*(1-palm),curlR:.15+.6*right.active,blink:.68*pulse(t,.727,.792,.889)},
    other:{smile:.17+.38*ease(t,.396,.506)+.29*sway,lookR:.41*offer,curlL:.17+.61*left.active,curlR:.24+.16*nod(0)},
  }
}

// A four-count side step and return in a shared turning frame. The feet
// have two fixed sets of marks, with the step and the close on separate
// beats. Chest contacts travel with the other actor throughout the turn.
function dance(t:number):Frame {
  const across=hold(t,.072,.447,.566,.951)
  const front=hold(t,.048,.251,.747,.947)
  const rear=hold(t,.266,.463,.544,.731)
  const bob=wave(2*t,-.23)
  const sway=wave(t,-.027)
  const turn=-11+22*across
  const angle:V=[0,turn,0]
  const z=-.157+.314*across
  const offset=(v:V)=>add([0,0,z],rotate(v,angle))
  const arc=.036*wave(2*t,.026)
  function dancer(s:number):Pose {
    const p:Pose={}
    const soft=s>0?wave(t,.061):wave(t,-.071)
    p.move=offset([-.288*s,-.022+.011*bob,.017*sway])
    p.root=[.2,s*81+turn,-2*s*sway]
    p.spine=[2.1,s*2.1,1.4*s*sway]
    p.chest=[-1.8,s*(1.6+4*soft),s*(1.8*soft-2*sway)]
    p.neck=[-.7,s*3,-1.6*s*soft]
    p.head=[-1+4*wave(t,s*.071),s*(3-7*soft),s*(-4+4*sway)]
    for(const side of sides){
      const forward=side===(s>0?'R':'L')
      const f=forward?front:rear
      const lift=forward ? pulse(t,.048,.149,.251)+pulse(t,.747,.86,.947)
        : pulse(t,.266,.36,.463)+pulse(t,.544,.636,.731)
      const mark=(h:number)=>add([0,.08+.059*lift,.157*h],
        rotate([-.288*s,0,forward?.117:-.117],[0,h*11,0]))
      p[`ankle${side}`]=lerp(mark(-1),mark(1),f)
      p[`foot${side}`]=[6*lift,81*s+(side==='L'?5:-5)+22*f-11,0]
      // Keep a small bend even at the widest transfer of weight.
      const hip=rotate([side==='L'?.103:-.103,0,0],p.root)
      const [ax,ay,az]=p[`ankle${side}`]!
      const reachY=Math.sqrt(.877**2-(ax-p.move[0]-hip[0])**2-(az-p.move[2]-hip[2])**2)
      const limit=ay+reachY-.96-hip[1]
      const blend=Math.max(.009-Math.abs(limit-p.move[1]),0)
      p.move[1]=Math.min(p.move[1],limit)-blend*blend/.036
    }
    return p
  }
  const lead=dancer(1),mate=dancer(-1)
  const holdPoint:V=[arc,1.375+.031*bob+.032*sway,.455+.023*wave(t,.38)]
  reach(lead,'R',offset(add(holdPoint,[-.029,-.017,.005])),1,[-.72,-1,-.12],-107)
  reach(mate,'L',offset(add(holdPoint,[.029,.017,-.005])),1,[.69,-1,-.11],-29)
  reach(lead,'L',point(mate,'chest',[-.195,.264,.026]),1,[1,.06,-.34],6)
  reach(mate,'R',point(lead,'chest',[.166,.032,-.031]),1,[-1,-.89,-.28],-6)
  return {
    lead,mate,
    face:{smile:.53+.17*sway,lookL:.21,shy:.36+.14*bob,curlL:.27,curlR:.49},
    other:{smile:.42+.21*wave(t,-.089),lookR:.22,curlR:.21,curlL:.53},
  }
}

function constellation(t:number):Frame {
  const notice=hold(t,.018,.167,.699,.89)
  const show=hold(t,.107,.353,.607,.883)
  const traceStar=ease(t,.398,.572)
  const follow=ease(t,.284,.534)
  const shade=hold(t,.327,.574,.771,.979)
  const glance=ease(t,.658,.973)
  const wonder=pulse(t,.43,.6,.815)
  const lead=stand(-.322,.017,-11,.029,.125,.064)
  lead.move![0]-=.029*show
  lead.move![1]+=.014*show-.008*glance
  lead.spine=[-4*notice,-8*show+13*glance,3*show]
  lead.chest=[-8*show,4*traceStar+12*glance,4*show]
  lead.neck=[-7*notice,10*glance,2*show]
  lead.head=[3-21*notice-4*show,-9*notice+13*traceStar+29*glance,5*traceStar-13*glance]
  const hand=point(lead,'upperArmR')
  const ray:V=lerp([-.293,.437,.312],[-.065,.502,.354],traceStar)
  liftHand(lead,'R',add(hand,ray),show,[-.8,-.74,-.64],18)
  reach(lead,'L',local(lead,[.092,.084,.179]),.84*notice,[.86,-1,-.52],-3)
  const mate=stand(.336,-.05,-18,.037,.142,-.06)
  mate.move![0]-=.031*follow
  mate.spine=[2-8*follow,-7*follow,-2*follow]
  mate.chest=[-7*follow,4*follow,-3*follow]
  mate.neck=[-8*follow,-7*follow,3*follow]
  mate.head=[3-17*follow,-35+31*follow,4+7*wonder]
  liftHand(mate,'L',point(mate,'head',[.135,.176,.153]),shade,[.94,-.65,-.41],-62)
  mate.upperArmR=[-1+11*follow,0,-8-4*follow]
  mate.forearmR=[-24+11*follow,-4,0]
  return {
    lead,mate,
    face:{surprise:.44*notice*(1-show),smile:.27+.31*show+.37*glance,lookR:.6*notice,lookL:.57*glance,pointR:show,curlL:.42*notice},
    other:{surprise:.72*wonder,smile:.19+.43*follow,lookR:.65-.34*follow,curlR:.26,curlL:.15*(1-shade)},
  }
}

const dates:Motion[]=[
  take(group,'walk-hand-in-hand','손잡고 걷기',2.94,
    [[0,'발맞춰 걷기'],[.235,'곁눈질'],[.469,'눈 맞추기'],[.916,'앞을 보기']],
    promenade,{pair:true,loop:true,preview:.47,yaw:-19,tags:['산책','손잡기','발걸음']}),
  take(group,'share-umbrella','우산 같이 쓰기',4.26,
    [[0,'비를 피하기'],[.241,'우산 기울이기'],[.439,'한 걸음 다가가기'],[.56,'우산 받치기'],[.794,'감사 인사']],
    umbrella,{pair:true,preview:.68,yaw:8,pitch:4,tags:['비 오는 날','우산','배려'],props:{Parasol:'umbrella'}}),
  take(group,'couple-selfie','함께 셀카 찍기',3.78,
    [[0,'카메라 켜기'],[.366,'팔 뻗기'],[.561,'브이 포즈'],[.64,'찰칵'],[.975,'사진 확인']],
    selfie,{pair:true,preview:.598,yaw:4,pitch:5,tags:['사진','셀카','스마트폰','브이'],props:{SelfiePhone:'phone'}}),
  take(group,'share-a-bite','디저트 한입 먹여주기',4.51,
    [[.045,'포크 들기'],[.347,'한입 권하기'],[.516,'입 벌리기'],[.58,'한입 먹기'],[.761,'맛있다는 미소']],
    dessert,{pair:true,preview:.491,yaw:-9,pitch:6,tags:['디저트','딸기 케이크','포크'],props:{DessertFork:'fork',StrawberryBite:'bite'}}),
  take(group,'map-together','지도 함께 보기',4.72,
    [[0,'지도 펼쳐 들기'],[.241,'출발점 짚기'],[.509,'길 따라가기'],[.697,'방향 알려 주기'],[.871,'목적지 확인']],
    mapDate,{pair:true,preview:.394,yaw:-24,pitch:36,tags:['산책로','여행','길 찾기'],props:{CityMap:'map'}}),
  take(group,'share-earbuds','나란히 이어폰 나눠 끼기',6.29,
    [[0,'이어폰 내밀기'],[.172,'하나씩 집기'],[.423,'왼쪽 귀에 끼기'],[.555,'오른쪽 귀에 끼기'],[.698,'리듬 맞추기']],
    earbuds,{pair:true,preview:.468,yaw:5,pitch:8,tags:['무선 이어폰','음악 감상','리듬'],props:{EarbudL:'earbudL',EarbudR:'earbudR'}}),
  take(group,'slow-dance','느린 커플 댄스',4.69,
    [[0,'춤의 시작'],[.149,'옆으로 한 발'],[.463,'발 모으기'],[.636,'반대편으로'],[.947,'제자리로']],
    dance,{pair:true,loop:true,preview:.315,yaw:-27,pitch:8,tags:['커플 댄스','춤','스텝']}),
  take(group,'trace-constellation','별자리 가리키기',4.88,
    [[.018,'별 찾기'],[.353,'하늘 가리키기'],[.534,'시선 따라가기'],[.572,'별 이어 그리기'],[.973,'미소로 돌아보기']],
    constellation,{pair:true,preview:.524,yaw:8,pitch:2,tags:['밤하늘','별자리','손가락']}),
]
export default dates
