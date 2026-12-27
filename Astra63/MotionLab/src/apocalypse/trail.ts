import {Euler} from 'three'
import type {V} from '../types'
import {rad} from '../pose'
import {arch,curve,point,q,ramp} from './action'
import {place,socket,type Placement} from './scene'
import {tar,iron,steel,brass,bark,oak,pine,ivory,red,tire,type Kit} from './kit'

// The offset from the grip matches the objective cell on the hunting rifle.
// Both the hand and the hinged disc are evaluated from this same local axis.
const hinge:V=[0,.204,.286]
const coverPitch=(t:number)=>-123*ramp(t,.478,.641)+8*arch(t,.642,.676,.733)
export const tab=(t:number)=>point(hinge,[coverPitch(t),0,0],[.018,-.094,.008])
export const cover={
  draw:{
    LensCover(b:Kit){
      b.rod([0,-.045,-.004],[0,-.045,.006],.045,tire,18)
      b.ring([0,-.045,.006],[0,-.045,.01],.037,.004,brass,18)
      b.rod([-.038,0,0],[.038,0,0],.009,steel)
      b.box(.018,-.092,.008,.034,.029,.016,red,.003)
      for(const x of [-.015,0,.015])b.box(x,-.045,.007,.005,.044,.006,iron)
    }
  },
  frame(t:number,gun:Placement){
    const turn=q(gun.rot).multiply(q([coverPitch(t),0,0]))
    const e=new Euler().setFromQuaternion(turn,'YXZ'),k=180/Math.PI
    return {LensCover:place(socket(gun,hinge),[k*e.x,k*e.y,k*e.z])}
  }
}

export const spoor={
  draw:{
    TrailDust(b:Kit){
      b.deck([[-.45,.18],[-.29,.068],[.08,.153],[.289,.144],[.417,.244],[.485,.632],
        [.335,1.034],[.1,1.119],[-.376,.884],[-.455,.493]],.007,.014,0x94613e,bark)
      for(const [x,z,a] of [[.17,.332,-10],[.017,.564,6],[.161,.772,-19],[.013,.952,4]]){
        const p=(x0:number,z0:number):V=>[
          x+x0*Math.cos(rad(a))+z0*Math.sin(rad(a)),.015,z+z0*Math.cos(rad(a))-x0*Math.sin(rad(a))]
        for(const [u,v,r] of [[0,-.016,.043],[-.052,.025,.016],[-.018,.052,.019],[.021,.05,.019],[.054,.02,.015]]){
          const [x,y,z]=p(u,v)
          b.rod([x,y,z],[x,y+.004,z],r,0x442e25,8)
        }
      }
      for(const [x,z,r] of [[-.26,.284,.039],[.316,.52,.019],[.348,.514,.025],
          [-.284,.72,.047],[.272,.824,.038],[-.116,.548,.027],[-.135,.574,.02]]){
        b.rod([x,.014,z],[x,.014+.57*r,z],r,oak,6,.59*r)
      }
      // Pebbles and tufts cling to the rim of the patch. Keep the shallow
      // centre unobstructed where the left glove follows the paw prints.
      for(const [x,z,s] of [[-.373,.578,1],[.368,.29,-1],[.262,.968,1]]){
        for(let i=-1;i<=1;i++){
          const h=.076+.021*(i+1)
          b.rod([x+.016*i,.012,z],[x+.061*i,h,z+.039*s],.008,i===0?pine:0x827343,5,.001)
        }
      }
      for(const [x,z,k] of [[-.207,.614,.13],[.258,.603,.114],[.033,.779,.079],[-.147,.243,.06]]){
        b.deck([[x-k,z],[x-.015,z-.034],[x+k*.6,z+.004],[x+.023,z+.043]],.0145,.001,0x895736)
      }
    },
    DryLeaves(b:Kit){
      b.deck([[-.049,.002],[-.02,-.017],[.02,-.013],[.055,.003],[.02,.016],[-.018,.013]],0,.002,brass)
      b.deck([[-.036,.017],[-.025,.009],[.007,.023],[.015,.052],[-.007,.043]],.001,.003,0xbb6f2c)
      b.rod([-.064,.002,.003],[.05,.002,.002],.0019,bark,5)
    }
  },
  frame(t:number){
    // Brush away a curled leaf at the first print. A gust carries it back
    // on a different arc as the survivor stands up, closing the loop.
    const slide=arch(t,.456,.581,.745,.955)
    const flutter=arch(t,.457,.502,.592),wind=arch(t,.735,.864,.963)
    return {DryLeaves:place([.158-.207*slide-.083*wind,.023+.057*flutter+.164*wind,
      .373+.034*slide+.192*wind],[26*flutter+64*wind,24-89*slide-37*wind,33*flutter-40*wind])}
  },
  view:{pitch:24,focus:[0,.801,.34] as V}
}

export const plankAngle=curve([0,-6],[.28,-6],[.407,-4],[.512,7],[.578,5.5],[.648,6.5],[.875,7],[1,7])
export const axis:V=[0,.18,0]
export const crossing={
  draw:{
    Trestle(b:Kit){
      for(const x of [-.208,.208]){
        b.box(x,.032,0,.059,.064,.425,iron,.014)
        b.box(x,.094,0,.056,.108,.114,tire,.01)
        b.box(x,.119,0,.059,.02,.122,brass)
      }
      b.rod([-.249,.108,0],[.249,.108,0],.034,steel)
      for(const sign of [-1,1]){
        // Touch the underside of the outer brace at its mechanical limit.
        const limit=rad(sign===1?7:6)
        const h=axis[1]-.716*Math.sin(limit)-.0765*Math.cos(limit)
        b.box(0,h/2,sign*.682,.218,h,.078,tire,.009)
        b.box(0,h*.36,sign*.682,.227,.006,.085,brass,.009)
      }
    },
    RockingBeam(b:Kit){
      for(const x of [-.121,0,.121]){
        b.box(x,-.021,0,.119,.042,1.554,x===0?pine:oak,.01,bark)
        for(const z of [-.658,0,.658]) b.rod([x,0,z],[x,.002,z],.008,iron)
      }
      for(const z of [-.679,0,.679]){
        b.box(0,-.059,z,.348,.035,.074,iron,.012)
        for(const x of [-.182,.182])b.box(x,-.032,z,.008,.064,.075,brass)
      }
      for(const end of [-1,1])for(const i of [-1,0,1]){
        const x=i*.094,z=end*.52
        b.deck([[x-.037,z-.051],[x-.012,z-.051],[x+.04,z+.051],[x+.015,z+.051]],.001,.002,tar)
      }
    }
  },
  frame:(t:number)=>({RockingBeam:place(axis,[plankAngle(t),0,0])}),
  view:{focus:[0,1,0] as V,pitch:16}
}

// Split planks remain captive on their end bolts. The leading edge of the
// canted butt hits the seam. Both leaves then kick away from the performer.
const breakTime=.318
const hinges:V=[-.44,1.037,.7865]
const half=.38
function panel(b:Kit,s:number){
  const z=(x:number)=>-s*x
  b.face([[0,-.095],[z(.362),-.095],[z(.394),-.06],[z(.357),-.02],
    [z(.39),.03],[z(.37),.061],[z(.387),.095],[0,.095]],0,.035,oak,pine)
  b.box(z(.159),.061,-.019,.294,.016,.004,ivory)
  b.box(z(.114),-.045,-.019,.153,.006,.004,bark)
  b.rod([0,0,-.033],[0,0,.04],.017,steel)
  for(let i=0;i<3;i++){
    const x=.112+i*.052
    b.face([[z(x),-.017],[z(x+.022),-.017],[z(x+.05),.033],[z(x+.028),.033]],-.02,.004,tar)
  }
}
// The three splinters stay embedded until impact. Each reaches the floor
// on an exact 60 Hz key, so a linear GLB sampler cannot blur the landing.
const breakDuration=2.19
function splinter(b:Kit,len:number){
  b.deck([[-len,-.004],[-.012,-.008],[len,-.005],[len*.44,.006],[-len*.71,.008]],0,.006,pine,oak)
}
function scatter(t:number,y:number,toX:number,toZ:number,frame:number,spin:number){
  const start=breakTime*breakDuration
  const flight=frame/60-start
  const u=Math.min(1,Math.max(0,(t*breakDuration-start)/flight))
  const h=y+(.003-y)*u+4.905*flight*flight*u*(1-u)
  const roll=ramp(u,0,1)
  return place([hinges[0]+toX*u,h,hinges[2]+toZ*u],
    [90*(1-roll),spin*91*roll,spin*360*roll])
}
export const barricade={
  duration:breakDuration,
  draw:{
    WindowFrame(b:Kit){
      for(const s of [-1,1]){
        const x=hinges[0]+s*(half+.071)
        b.box(x,.087,.807,.196,.174,.275,iron,.012)
        b.box(x,.692,.7865,.092,1.265,.088,oak,.008,bark)
        b.box(x-s*.041,hinges[1],.7865,.114,.08,.063,iron,.006)
        for(const y of [.274,.926,1.144])b.box(x,y,.7865,.102,.039,.098,steel,.008)
        b.box(x,1.27,.7865,.1,.068,.098,red,.008)
      }
      b.box(hinges[0],.146,.816,.807,.035,.104,bark)
    },
    PlankLeft:(b:Kit)=>panel(b,-1),
    PlankRight:(b:Kit)=>panel(b,1),
    HighChip:(b:Kit)=>splinter(b,.053),
    LowChip:(b:Kit)=>splinter(b,.034),
    WoodSliver:(b:Kit)=>splinter(b,.041)
  },
  frame(t:number){
    const open=(s:number)=>{
      const start=breakTime
      // The impulse imparts velocity on the very first frame after contact.
      const u=Math.max(0,Math.min(1,(t-start)/(s>0?.143:.116)))
      const a=1-(1-u)**2,fall=ramp(t,start+.065,start+.338)
      const bounce=arch(t,start+.209,start+.286,start+.393)
      return place([hinges[0]+s*half,hinges[1],hinges[2]],[0,s*(76*a-42*fall),s*(82*fall+11*bounce)])
    }
    return {PlankLeft:open(-1),PlankRight:open(1),
      HighChip:scatter(t,1.096,-.213,.552,84,-1),
      LowChip:scatter(t,.981,.242,.389,74,1),
      WoodSliver:scatter(t,1.044,.089,.592,80,-1)}
  },
  view:{pitch:22,focus:[-.195,.91,.325] as V}
}

// The survivor ducks below a broken service gate. Its torn cable moves at
// the far end of the lintel, clear of the route taken by the hood and pack.
export const overhang={
  draw:{
    RuinedGantry(b:Kit){
      const x=.735,z=.072
      b.box(x,.088,z,.243,.176,.43,iron,.032,tire)
      b.box(x,.17,z,.204,.026,.372,steel,.012)
      b.box(x,.854,z,.138,1.35,.14,iron,.011)
      for(const end of [-1,1]){
        b.box(x,.795,z+.074*end,.174,1.22,.012,steel,.004)
        for(const y of [.245,.911,1.306])b.rod([x,y,z+.077*end],[x,y,z+.089*end],.014,tire,6)
        b.rod([x,.181,z+.146*end],[x,.194,z+.146*end],.021,tire,6)
      }
      for(const y of [.42,1.17,1.5])b.box(x,y,z,.163,.058,.184,red,.007)
      b.face([[-.533,1.391],[.788,1.391],[.788,1.531],[-.554,1.531],
        [-.504,1.481],[-.553,1.462],[-.49,1.442]],z,.041,oak,bark)
      b.box(.142,1.394,z,1.333,.021,.108,steel,.005,tire)
      b.box(.131,1.53,z,1.365,.02,.11,steel,.005,iron)
      for(let n=-3;n<5;n++){
        const u=n*.135
        b.face([[u-.036,1.408],[u+.027,1.408],[u-.021,1.517],[u-.084,1.517]],z,.048,brass)
      }
      for(const u of [-.386,.536,.675]){
        b.box(u,1.465,z,.029,.158,.118,iron,.004)
        b.rod([u,1.46,z-.068],[u,1.46,z+.068],.01,steel,6)
      }
      b.pipe(.009,iron,[-.551,1.528,z],[-.605,1.56,z],[-.658,1.57,.031])
      b.pipe(.009,bark,[-.5,1.42,z],[-.603,1.403,z],[-.639,1.37,.102])
    },
    BrokenCable(b:Kit){
      b.pipe(.011,tar,[0,0,0],[.032,-.129,-.007],[-.002,-.236,.016],[.003,-.316,.018])
      b.rod([.003,-.27,.015],[.003,-.302,.017],.018,red)
      for(const s of [-1,1])b.pipe(.004,brass,[.003,-.315,.018],[s*.012,-.352,.024],[s*.033,-.37,.02])
    },
  },
  frame(t:number){
    const shake=arch(t,.234,.422,.607)-.66*arch(t,.416,.639,.857)+.31*arch(t,.608,.826,1)
    return {BrokenCable:place([-.526,1.398,.071],[-6+22*shake,0,-8+6*shake])}
  },
  view:{pitch:10,focus:[.044,.879,.071] as V}
}
