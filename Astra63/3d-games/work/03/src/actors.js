import {sin,cos,TAU,islands,gems,coins,pads,clamp,abs,floorAt,rng,trace,leapTarget} from './game.js'
import {tint} from './draw.js'
import {wet} from './streams.js'
import {portal} from './relics.js'
import {windRing} from './wind.js'
import {carrying} from './flock.js'
const feathers=[0xff6381,0xff9745,0xffc842,0xffef6b,0x72ff91,0x2cecd5,0x44cbff,0xa082ff]
const sea=[0xfff1b0,0xfff7d8,0xb8fffa,0x65f8f6,0x3edee7,0x28c0ee,0x3186dd,0x415ac5]
// The quills open from the pack and flex together. Both the mesh and each
// ribbon sample the same curved leading edge, even while the glider banks.
function quill(p,age,j,f=p?age/p.duration:.5){
  const k=clamp(Math.min((f-.15)*8.8,(1-f)*8),0,1)
  const span=k*k*(3-2*k),u=j/7,wave=.35+.155*sin(age*6.3-u*.7)
  const x=.33+span*(.142+1.7*u),y=1.12+span*(.36*u+wave*u*u)
  const roll=Math.atan((.36+2*wave*u)/1.7),pitch=.31+.12*(1-u)
  const z=-.29+.42*u*u+.55*(1-span)
  const length=(1.03+.17*sin(4*u)-.24*u)*span
  return {x,y,z,roll,pitch,length,width:.268*span/cos(roll)}
}
function glider(b,state,t){
  const p=state.flight,age=p?state.flightTime:t,ride=state.rescue
  const start=ride?.spin?.36:.14
  const phase=ride?.15+.85*(ride.q-start)/(.94-start):undefined
  for(let j=0;j<8;j++){
    const {x,y,z,roll:a,pitch:r,length:l,width:w}=quill(p,age,j,phase)
    if(w<.015)continue
    const lit=state.rings.size>=8-j,ink=lit?feathers[j]:p?.swell>(.1+.08*j)?sea[j]:j%2?0xffe9b6:cream
    const edge=lit?tint(ink,.74):0x167897
    for(const d of [-1,1]){
      const piece=(u,v,h,depth,color,light=0,scale=1)=>{
        const f=u*l,g=f*sin(r)-v*cos(r)
        b(d*(x+g*sin(a)),y-g*cos(a),z+f*cos(r)+v*sin(r),w*scale,h,l*depth,color,0,d*a,r,light)
      }
      piece(.46,0,.126,.89,ink,Number(lit))
      piece(.91,0,.123,.164,edge,1,.9)
      piece(1.025,0,.105,.09,lit?ink:0x70f6ff,1,.55)
      piece(.74,.072,.027,.056,lit?cream:honey,1,.92)
      piece(.044,.028,.147,.144,honey)
      piece(.143,.084,.041,.052,cream,1)
      if(j===2||j===6){
        piece(.354,.088,.075,.213,0xca721b,0,.88)
        piece(.354,.134,.043,.141,0x164374,1,.68)
        piece(.354,.165,.04,.091,0x40faff,1,.39)
      }
    }
  }
}
const honey=0xffbf34,cream=0xfff4ce
const capes=[[0xf33a27,0xdb241b,0x962133,0xff452b],[0x129dff,0x1161dd,0x252b92,0x47ebff]]
export function traveler(m,x,y,z,yaw,time,state=null,scale=1){
  const [ember,scarlet,wine,tip]=capes[state?.blue?1:0]
  const cheer=state?.won,fly=cheer?state.rings.size===8:state?.glide,walk=state?.ground&&!cheer?state.run:0
  const jump=state&&!state.ground&&!fly&&!cheer
  const bend=state?.crouch||0
  const stride=sin(state?.stride||0)*walk,sway=sin(time*2)
  const bank=-(state?.flight?.shift||0)*.097,c=cos(bank),s=sin(bank)
  const b=bank?(x,y,z,w,h,d,col,a=0,r=0,p=0,k=0)=>m.box(
    x*c-(y-1)*s,1+x*s+(y-1)*c,z,w,h,d,col,a,r+bank,p,k):m.box.bind(m)
  m.frame(x,y,z,yaw,scale)
  for(const d of [-1,1]){
    const step=state?.ride?-d*.181:jump?d*.135:d*stride*.184
    const h=state?.ride?(.047-.22*d)*Math.tan(state.tilt):jump?(d===1?.14:.04):Math.max(0,step*.79)
    b(d*.136,.338+h-bend*.53,-step*.5-bend*.29,.19,.34-bend*.45,.207,0x344165,0,0,-step*2-bend*2.1)
    b(d*.148,.135+h,-step-.037,.219,.231,.319,0x623427)
    b(d*.148,.225+h,-step,.237,.079,.254,0xaa582a)
    b(d*.148,.038+h,-step-.05,.238,.076,.338,0x382732)
    b(d*.148,.21+h,-step-.136,.081,.062,.034,honey)
  }
  const bob=state?.ride?-.072+.051*state.lift:abs(stride)*.055+.012*sway
  m.frame(x,y+bob-bend,z,yaw,scale)
  b(0,.706,0,.538,.575,.392,0x2c6691)
  b(0,.422,0,.596,.107,.433,0x194276)
  b(0,.493,0,.592,.036,.435,honey)
  b(0,.618,0,.57,.115,.447,0x68362b);b(0,.616,-.237,.15,.137,.045,honey)
  b(-.06,.803,-.218,.074,.49,.052,0x8d4428,0,.81)
  for(const d of [-1,1]){
    const arm=d*stride*.14
    if(state?.hands){
      const a=.11+1.632*state.hands,u=d*sin(a),v=-cos(a)
      b(d*.29+.228*u,.91+.228*v,0,.193,.465,.24,0x28476a,0,a*d)
      b(d*.29+.457*u,.91+.457*v,0,.207,.085,.244,honey,0,a*d)
      b(d*.29+.579*u,.91+.579*v,-.049,.227,.221,.229,0xc26937,0,a*d)
      continue
    }
    if(d===1&&state?.lift!=null){
      const a=1.72+.71*state.lift,x=sin(a),y=-cos(a)
      b(.28+.208*x,.9+.208*y,-.09,.201,.444,.234,0x24457a,0,a)
      b(.28+.391*x,.9+.391*y,-.09,.219,.086,.239,honey,0,a)
      b(.28+.473*x,.9+.473*y,-.09,.207,.191,.219,0xc26937,0,a)
      continue
    }
    if(state?.kite&&d===1){
      b(.456,.994,0,.223,.487,.229,0x28476a,0,-.924)
      b(.651,1.148,0,.197,.214,.209,0xcd7432)
      b(.714,1.254,0,.338,.15,.148,cream,0,.344)
      for(const side of [-1,1])b(.714+.157*side,1.254+.057*side,0,.06,.274,.231,honey,0,.344)
      continue
    }
    if(cheer){
      const a=2.14+d*.25*sin(time*4),dx=d*sin(a),dy=-cos(a)
      b(d*.29+.186*dx,.88+.186*dy,-.036,.204,.41,.232,0x28476a,0,d*a)
      b(d*.29+.371*dx,.88+.371*dy,-.036,.215,.097,.235,honey,0,d*a)
      b(d*.29+.487*dx,.88+.487*dy,-.036,.215,.211,.217,0xb76232,0,d*a)
      continue
    }
    b(d*(fly?.43:.329),.802,arm*.5,.195,.37,.221,0x28476a,0,fly?d*1.26:d*.11,-arm*2)
    b(d*(fly?.62:.36),fly?.747:.648,arm,.183,.184,.177,0xb76232)
    b(d*(fly?.6:.37),fly?.754:.709,arm,.193,.073,.195,honey)
  }
  // A windblown cape, with a gold diamond worked into the hem.
  for(let j=0;j<6;j++){
    const s=sin(4*time-j*.86)
    const p=.248+.049*j+(fly?.064*j:.012*s*j)
    b(-j*.013,.96-.105*j,p,.621+.041*j,.164,.09,j===5?wine:scarlet,0,-.05,.23)
    if(j===4)b(-.076,.526,p+.063,.152,.152,.043,honey,0,.785)
  }
  b(0,1.008,0,.715,.224,.581,scarlet)
  b(.026,.962,-.337,.19,.183,.072,honey,0,.785)
  // Hood, dark hair, face and tiny woven rim.
  b(0,1.356,.052,.796,.648,.683,wine)
  b(0,1.39,.061,.824,.594,.658,ember)
  b(0,1.697,.021,.682,.123,.596,ember)
  b(0,1.762,.055,.442,.063,.443,tip)
  if(state?.taken.size===coins.length){
    b(0,1.76,.049,.735,.15,.695,0xffb829)
    b(0,1.808,.049,.755,.058,.723,0xffea6c,0,0,0,1)
    for(const d of [-1,1])for(const j of [-1,0,1]){
      b(j*.289,j?1.887:1.93,.05+d*.285,.172,j?.198:.29,.164,0xffc124)
      b(j*.289,j?2.003:2.085,.05+d*.285,.142,.142,.147,0xffe456,0,.785,0,1)
      b(j*.289,j?1.861:1.91,.05+d*.377,.103,.103,.047,[0xff5899,0x38edff,0xff7b26][j+1],0,.785,0,1)
    }
  }
  b(0,1.397,.385,.635,.483,.152,scarlet)
  b(0,1.548,.47,.402,.172,.154,scarlet)
  b(0,1.115,.308,.729,.199,.225,wine)
  b(0,1.342,-.285,.64,.551,.23,0x492531)
  b(0,1.312,-.359,.522,.348,.121,0xffbb79)
  for(const d of [-1,1]){
    b(d*.128,1.333,-.427,.064,.107,.035,0x242639)
    if(cheer||state?.portrait){
      b(d*.128-.011,1.36,-.449,.025,.028,.011,0xfff5ce,0,0,0,1)
      b(d*.187,1.251,-.427,.082,.041,.031,0xf07e65)
      b(d*.059,1.246,-.431,.038,.025,.03,0x792e31,0,d*.49)
    }
    b(d*.339,1.389,-.247,.126,.53,.339,scarlet)
    b(d*.395,1.324,-.211,.079,.15,.14,honey)
  }
  if(cheer||state?.portrait)b(0,1.227,-.43,.098,.026,.029,0x792e31)
  b(.039,1.571,-.343,.692,.139,.248,0x70252c)
  b(0,1.633,-.311,.764,.139,.261,ember)
  b(-.069,1.488,-.406,.086,.122,.066,0x652f24,0,.21)
  // Scarf trails to the left in a loose S curve.
  for(let j=0;j<12;j++){
    const a=sin(3.2*time-j*.56)
    if(state?.hands)b(-.29-j*.026,1.04-.067*j+a*.072,.22+j*.059,.137,.16,.124,scarlet,0,-.25)
    else if(state?.ride)b(-.29+j*.027,1.015+.025*j+a*.108,.218+j*.194,.126,j===11?.107:.182,.285,j>8?ember:scarlet,0,0,-.14+.31*cos(3.2*time-j*.56))
    else b(-.29-j*.097,1.05+.039*j+a*.083,.219+j*.02,.157,j===11?.107:.164,.083,j>8?ember:scarlet,0,-.34+.42*cos(3.2*time-j*.56))
  }
  for(let j=0;j<6;j++)b(-.33-j*.086,.977+sin(time*3-j*.48)*.06,.251+j*.037,.126,.103,.068,wine,0,.21)
  // Travel pack and rolled blanket.
  b(.061,.879,.396,.441,.429,.233,0x6c3428)
  b(.061,.875,.484,.391,.315,.114,0xab5428)
  b(.061,.946,.546,.394,.119,.063,0xde7f34)
  b(.061,.885,.584,.086,.114,.03,honey)
  b(.057,1.112,.487,.576,.153,.172,0xf7ba55)
  for(const d of [-1,1])b(.06+d*.157,1.112,.488,.063,.169,.194,0x6d3628)
  if(fly&&!cheer)glider(b,state,time)
  if(fly&&cheer) {
    for(const d of [-1,1]){
      for(let j=0;j<8;j++){
          // Fan the flight feathers up behind the shoulders for a front view.
          const a=.439+.05*sin(time*3),x=.497+.2*j,y=1.443+j*.2*Math.tan(a),z=.37+.036*j
          const height=.48+.077*sin(.85*j),u=sin(a),v=cos(a)
          const feather=(offset,width,h,col,depth=0,roll=0)=>b(d*(x+offset*u),y-offset*v,z-depth,width,h,.09,col,0,d*(a+roll),0,1)
          feather(height*.5,.235,height,feathers[j])
          feather(height,.149,.149,feathers[j],.001,.785)
          feather(height-.022,.087,.087,tint(feathers[j],.86),.034,.785)
          feather(.163,.06,.06,cream,.056,.785)
          b(d*x,y,z,.25,.092,.193,honey,0,d*a)
          b(d*x,y+.045,z-.089,.25,.025,.016,cream,0,d*a,0,1)
      }
    }
  }
}
export function flag(m,x,y,z,h,t){
  m.box(x,y+h*.5,z,.087,h,.087,0x8f5427)
  m.box(x,y+h,z,.207,.211,.22,honey)
  for(let j=0;j<9;j++) {
    const a=t*3.5-j*.66
    m.box(x+.145+j*.244,y+h-.66+.13*sin(a),z+.15*cos(a),.275,j>5?1.1-.2*(j-5):1.1,.13,0xfa3122)
  }
}
export function castleMotion(m,t,state=null){
  flag(m,0,17,-4.8,2.6,t);flag(m,-5.65,11.24,-1,2.1,t+.2);flag(m,5.65,11.94,-1,2.03,t+2.2)
  portal(m,state,t)
}
export function sails(m,t){
  for(let j=0;j<4;j++) {
    const a=j*TAU/4+t*.68
    const b=(x,y,z,w,h,d,col)=>m.box(1.25+x*cos(a)-y*sin(a),4.13+x*sin(a)+y*cos(a),z,w,h,d,col,0,a)
    b(0,1.92,-.22,.127,3.87,.127,0x6c3c2f)
    b(.411,2.364,-.238,.746,2.7,.071,0xffffdb)
    for(let j=0;j<6;j++)b(.396,1.11+j*.527,-.142,.92,.08,.089,0xc78344)
  }
  m.box(1.25,4.13,-.195,.5,.5,.5,bark)
  m.box(1.25,4.13,.1,.24,.24,.13,honey)
}
const bark=0x934627
export function crystal(m,color,k,t){
  const ring=[[],[]]
  for(let j=0;j<6;j++){
    const a=j*TAU/6
    for(let i=0;i<2;i++)ring[i].push([sin(a)*k*(.46-i*.13),k*(.25-i*.58),cos(a)*k*(.46-i*.13)])
  }
  const bottom=[0,-.9*k,0],top=[0,.91*k,0]
  for(let j=0;j<6;j++){
    const n=(j+1)%6,a=ring[0][j],b=ring[0][n],c=ring[1][n],d=ring[1][j]
    m.facet(a,b,top,null,j%2?0xfffee8:tint(color,1.19),1)
    m.facet(b,a,d,c,j%2?tint(color,.86):color,1)
    m.facet(c,d,bottom,null,tint(color,j%2?.63:.78),1)
  }
  const s=sin(t*3)
  m.box(0,.17*k,.45*k,.08*k,.24*k,.09*k,0xffffff,0,.45+s*.06,0,1)
}
// The glider sheds a pair of broken streamers following its actual arc.
export function slipstream(m,state,t){
  const p=state.flight,age=state.flightTime
  for(const side of [-1,1]){
    const start=age-p.duration*.15
    const span=Math.min(.44,start,Math.max(0,2.8*(.92-age/p.duration)))
    if(span<.007)return
    const strip=(i,u)=>{
      const at=age-span*u,tilt=p.trail[Math.floor(at*60)]||0
      const q=trace(p,at/p.duration,tilt),wing=quill(p,at,7-i)
      const d=wing.length*sin(wing.pitch),bank=-tilt*.097
      const wx=side*(wing.x+d*sin(wing.roll)),wy=wing.y-1-d*cos(wing.roll)
      const x=wx*cos(bank)-wy*sin(bank)+side*u*.22
      const y=q.y+1.058+wx*sin(bank)+wy*cos(bank)-u*u*.18
      const z=wing.z+wing.length*cos(wing.pitch)
      return [q.x+x*cos(p.yaw)-z*sin(p.yaw),y,q.z+x*sin(p.yaw)+z*cos(p.yaw)]
    }
    m.frame()
    for(let i=0;i<2;i++){
      const n=i?10:15
      let previous
      for(let j=0;j<=n;j++){
        const u=j/15,[x,y,z]=strip(i,u)
        const w=(1-j/n)*(i?.029:.059)*(1+1.35*(p.swell||0))
        const a=[x-w*cos(p.yaw),y+w*.34,z-w*sin(p.yaw)],b=[x+w*cos(p.yaw),y-w*.34,z+w*sin(p.yaw)]
        if(previous){
          const col=state.rings.size===8?feathers[(j+i)%8]:i?0x7ef5ff:0xfff4bc
          m.facet(...previous,b,a,col,1)
          m.facet(a,b,previous[1],previous[0],col,1)
        }
        previous=[a,b]
      }
    }
    for(let j=0;j<14;j++){
      const u=(t*1.9+j*.3536)%1
      const [x,y,z]=strip(0,u),w=(1-u)*(.046+.05*abs(sin(j*29)))
      m.box(x+sin(j*36)*.24,y+cos(j*4)*.217,z,w,w,w,j%2?0xffe45f:0xfffee1,p.yaw,j*1.63+t*4,0,1)
    }
  }
}
function landingMark(m,state,t){
  const p=state.flight,phase=state.flightTime/p.duration
  const k=clamp(Math.min(phase*4,(1-phase)*5),0,1)
  const at=trace(p,1)
  // The gilded feathers bracket the actual checkpoint, not the return pad.
  m.frame(at.x,at.y+.08,at.z,p.yaw)
  for(let j=0;j<24;j++){
    const a=j*TAU/24+t*.55,r=1.13+.08*sin(4*t)
    m.box(r*sin(a),.03,r*cos(a),.245*k,.056*k,.09,j%4?0xffffbe:0xffbb2a,-a,0,0,1)
  }
  for(const d of [-1,1]){
    const x=d*1.44,h=.37+k*(.85+.105*sin(t*4))
    const b=(u,v,w,l,color,roll=0,z=0)=>m.box(x+d*u*k,h+v*k,z,w*k,l*k,.097*k,color,0,d*roll,0,1)
    for(let j=0;j<3;j++){
      const w=.97-j*.214,y=.387-j*.217
      b(w*.54,y-.031,w,.248,0xb5681e,.223)
      b(w*.54,y+.012,w-.027,.172,j===2?0xffcf46:0xffffe4,.223,.032)
    }
    b(0,0,.48,.48,0x83432c,.785,.074)
    b(0,0,.426,.426,0xffc039,.785,.108)
    b(0,0,.334,.334,0x105285,.785,.136)
    b(0,0,.225,.225,0x61ffff,.785,.171)
    for(let j=0;j<4;j++){
      const u=(j*.25+t*.88)%1
      m.box(x,.1+(h-.53)*u,.014,.091*k,.119*k,.087*k,0xffe968,0,.785,0,1)
    }
  }
}
export function items(m,state,t,guide) {
  if(state.flight){landingMark(m,state,t);windRing(m,state,t)}
  for(let i=0;i<coins.length;i++) {
    if(state.taken.has(i)||carrying(state,i))continue
    const c=coins[i]
    if(c===guide){
      m.frame(c.x,c.y,c.z)
      for(let j=0;j<8;j++){
        const a=t*2+j*TAU/8
        m.box(.412*cos(a),.12*sin(a*3+t),.412*sin(a),.069,.085,.069,j%2?0xfffdb7:0xffce25,0,a,0,1)
      }
    }
    m.frame(c.x,c.y+.085*sin(i+t*3),c.z,t*1.94+i*.7)
    m.box(0,0,0,.39,.39,.107,0xff9910,0,0,0,1)
    m.box(0,0,0,.39,.39,.106,0xffab14,0,.785,0,1)
    for(let d of [-1,1]){
      m.box(0,0,d*.059,.333,.333,.029,0xffec43,0,.785,0,1)
      m.box(0,0,d*.06,.335,.335,.033,0xffdf21,0,0,0,1)
      m.box(0,0,d*.089,.174,.174,.046,0xfffbc0,0,.785,0,1)
    }
  }
  for(const g of gems){
    const col=islands[g.island].gem
    if(state.found.has(g.island))continue
    const y=g.y+.18*sin(t*2.6)
    m.frame(g.x,y,g.z,t*1.5)
    crystal(m,col,1,t)
    for(let j=0;j<14;j++){
      const a=j*2.4+t*.58,h=(t+j*.51)%2
      const w=.09*sin(h*1.56)
      m.box(.75*sin(a),h-1,.75*cos(a),w,w,w,j%2?0xfff9b2:col,0,t,0,1)
    }
    if(guide===g&&leapTarget(state,g)){
      // A pair of in-world pointers closes around the selected crystal.
      m.frame(g.x,y,g.z,state.yaw)
      for(const d of [-1,1])for(const v of [-1,1]){
        const x=d*(.86+.073*cos(t*6)),a=v*d*.79
        m.box(x,.124*v,.08,.48,.218,.12,0x703723,0,a,0,1)
        m.box(x,.124*v,.14,.44,.155,.085,0xffbc27,0,a,0,1)
        m.box(x,.124*v,.19,.395,.082,.033,0xfffee0,0,a,0,1)
      }
    }
  }
  for(const p of pads){
    m.frame(p.x,p.y,p.z,p.yaw)
      if(p.id===0&&p.to===1){
        // Twin pennants frame the first jump without obscuring the island beyond.
        for(const side of [-1,1])for(let j=0;j<8;j++){
          const x=side*(1.713+.153*j),y=1.744+.077*sin(t*3.21-j*.62)+.024*j
          const z=2.1+.106*sin(t*3.21-j*.64),h=.746-j*.078
          m.box(x,y,z,.161,h,.084,j===0?0xffc22a:0xe22c28)
          m.box(x,y+h*.5,z,.161,.066,.096,0xffb521)
          if(j>0&&j<6)m.box(x,y+.045,z,.16,.104,.106,0xfff2ad,0,0,0,1)
        }
      }
    if(p===guide){
      const pulse=.5+.5*sin(t*4.5)
      // A gold frame and chasing lights distinguish the suggested exit.
      for(const side of [-1,1]){
        m.box(side*1.11,.325,0,.084,.08,2.24,0xffe065,0,0,0,1)
        m.box(0,.301,side*1.08,2.26,.065,.087,0xffe065,0,0,0,1)
        for(let j=0;j<4;j++){
          const z=1.08-((t*1.84+j*.54)%2.16)
          m.box(side*1.07,.48+pulse*.12,z,.095,.095,.095,0xfff4b2,0,.785,0,1)
        }
      }
    }
    if(state.call?.hands>.14)continue
    for(let j=0;j<7;j++){
      const h=(t*1.18+j*.234)%1.46,s=.066*(1-h*.61)
      m.box(.884*sin(j*1.75),.25+h,.3-h*.64+sin(j),s,s*2,s,0xcdffff,0,0,-.44,1)
    }
  }
  const y=floorAt(state.x,state.z)
  if(y>-15){
    const o=islands[state.island]
    if(wet(state.island,state.x-o.x,state.z-o.z)){
      m.frame(state.x,y+.075,state.z,state.face)
      m.box(0,0,0,.6,.009,.381,0x0d96aa,0,0,0,1)
      m.box(0,.002,0,.44,.011,.54,0x0d96aa,0,0,0,1)
      if(state.ground)for(let j=0;j<18;j++){
        const a=TAU*j/18,pulse=sin(t*5+3*a),radius=.397+pulse*.03
        const dx=sin(a)*radius,dz=cos(a)*radius
        if(wet(state.island,state.x-o.x+sin(a-state.face)*radius,state.z-o.z+cos(a-state.face)*radius)){
          m.box(dx,.016,dz,.102,.016,.044,j%3?0xcbffff:0x5ef4ff,-a,0,0,1)
          if(j%2===0&&state.run>.15){
            const rise=(t*3.47+j*.281)%1
            const size=(.035+rise*(1-rise)*.21)*state.run
            m.box(dx*(1+rise*.55),.02+rise*(1-rise)*1.13,dz+.082*rise,size,size*1.37,size,0xeaffff,0,t*2+j,0,1)
          }
        }
      }
      return
    }
    const shrine=y>o.y+.2,ink=shrine?0x372d46:0x596537
    m.frame(state.x,y+(shrine?.092:.068),state.z,state.face,clamp(1-(state.y-y)*.19,.35,1))
    m.box(0,0,0,.69,.016,.446,ink,0,0,0,5)
    m.box(0,.002,0,.48,.02,.59,ink,0,0,0,5)
  }
}
const R=rng(633)
const motes=Array.from({length:117},()=>[R()*53-26,R()*5,R()*48-24,R()])
export function life(m,t,title){
  m.frame()
  for(let j=0;j<18;j++){
    const f=j%3,angle=t*.21+f*2+j*.023+2
    const x=(f-1)*21+cos(angle)*12+(j%5)*1.96,z=(title?-44:-20)+sin(angle)*6+sin(j*45)*4.7,y=7+f*2+sin(j)*1.26+.45*cos(angle*5)
    m.frame(x,y,z,angle+.57,.72+j%3*.24)
    const a=sin(t*5.1+j)*.32
    for(const d of [-1,1]){
      m.box(d*.245,.09+a*.28,0,.54,.105,.223,0xfffcdd,0,d*(a+.34))
      m.box(d*.569,.084+a*.51,0,.27,.09,.166,0x424562,0,d*(a-.46))
    }
    m.box(0,0,0,.174,.144,.44,0xfff9de)
  }
  m.frame()
  for(const [x,y,z,s] of motes){
    const h=(y+t*.28)%5,w=.061*sin(h*.62)
    m.box((title?x*.45:x)+sin(t*.32+y),h,title?z*.4-7:z,w,w,w,0xfffbac,0,t+s,0,1)
  }
  if(!title)for(let j=0;j<59;j++){
    const a=t*.6+j*11.33
    m.box(-20+5*sin(j*2)+cos(a),6-(j*1.3+t*.75)%5,1+sin(j*.87)*5+sin(a),.13,.08,.13,0xffa1af,0,a,0,1)
  }
}
