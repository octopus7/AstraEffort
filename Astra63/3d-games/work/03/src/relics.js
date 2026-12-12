import {islands,gems,TAU,sin,cos,clamp} from './game.js'
import {tint} from './draw.js'

const gold=0xffbd39,ivory=0xfff9c8,slate=0x233454,quart=TAU/8
const trims=[0,0x186080,0x954161,0xad5627]
const stone=[0,0x506685,0x90506a,0x87513a]
const order=[2,1,3] // West, centre, east on both the arch and gate.

// Draw in the active island frame so this is shared by menu and gameplay.
export function mount(m,y,z,scale=1){
  m.box(0,y,z,3.88*scale,.38*scale,.21*scale,slate)
  for(const d of [-1,1]){
    m.box(0,y+d*.23*scale,z,3.93*scale,.09*scale,.222*scale,gold)
    for(let j=0;j<3;j++){
      const w=(.93-.21*j)*scale
      m.box(d*(1.81*scale+w*.5),y+(.225-j*.206)*scale,z+.065*scale,w,.164*scale,.18*scale,j===2?gold:ivory,0,d*.156)
    }
  }
  for(let j=-1;j<=1;j++){
    const x=j*1.244*scale,k=(j===0?1:.82)*scale
    m.box(x,y,z+.095*scale,k,k,.28*scale,0x79402c,0,quart)
    m.box(x,y,z+.154*scale,k*.91,k*.91,.3*scale,gold,0,quart)
    m.box(x,y,z+.189*scale,k*.72,k*.72,.315*scale,slate,0,quart)
  }
}
export function sockets(m,s,y,z,scale){
  for(const [j,id] of order.entries()){
    const x=(j-1)*1.244*scale,k=(j===1?1:.82)*scale
    const color=islands[id].gem,lit=s?.found.has(id)
    const base=lit?color:tint(color,.37),flash=lit?clamp(1-(s.elapsed-s.litAt[id])*1.46,0,1):0
    m.box(x,y,z+.378*scale,k*.57,k*.57,.082*scale,base,0,quart,0,1)
    m.box(x,y,z+.429*scale,k*.28,k*.28,.055*scale,lit?ivory:slate,0,quart,0,1)
    if(flash>0){
      for(let j=0;j<10;j++){
        const a=j*.628,u=k*(1.16-flash*.76)
        m.box(x+cos(a)*u,y+sin(a)*u,z+.475*scale,.23*flash,.076*flash,.09,color,0,a,0,1)
      }
    }
  }
}

export function dais(m,b){
  const i=b.i,s=islands[i],h=b.y-s.y,x=b.x-s.x,z=b.z-s.z
  if(b.w>3){
    m.box(x,h*.47,z,b.w-.04,h*.94,b.d-.04,stone[i])
    m.box(x,h-.133,z,b.w,.265,b.d,i===2?0xffd0b7:0xffd880)
    for(let j=0;j<8;j++){
      const a=j*TAU/8
      m.box(x+1.71*sin(a),h+.015,z+1.71*cos(a),.45,.039,.146,trims[i],-a)
    }
    return
  }
  const body=stone[i],dark=trims[i]
  m.box(x,h*.5,z,2.39,h,2.39,body)
  m.box(x,h-.431,z,2.47,.23,2.47,dark)
  m.box(x,h-.321,z,2.52,.071,2.52,gold)
  m.box(x,h-.152,z,2.54,.249,2.54,0xffe3a3)
  m.box(x,h-.036,z,2.49,.069,2.49,slate)
  m.box(x,h+.002,z,1.68,.018,1.68,gold,quart)
  m.box(x,h+.018,z,1.52,.022,1.52,dark,quart)
  for(let d of [-1,1])for(let e of [-1,1]){
    const u=x+d*1.022,v=z+e*1.022
    m.box(u,h-.095,v,.416,.437,.416,dark)
    m.box(u,h+.108,v,.425,.084,.425,gold)
    m.box(u,h+.177,v,.244,.069,.244,s.gem,quart,0,0,1)
  }
  // Inlaid centre motifs echo the island: a wind rose, blossom or sun.
  const n=[0,4,6,12][i]
  for(let j=0;j<n;j++){
    const a=j*TAU/n,r=i===1?.52:.55
    const w=i===1?.193:i===2?.325:.135,d=i===1?.65:i===2?.36:j%2?.275:.464
    m.box(x+r*sin(a),h+.036,z+r*cos(a),w,.02,d,ivory,-a+(i===2?quart:0))
  }
  m.box(x,h+.049,z,.54,.018,.54,gold,quart)
  m.box(x,h+.062,z,.428,.018,.428,slate,quart)
}

export function shrineLights(m,s,t){
  m.frame(0,islands[1].y,4)
  sockets(m,s,4.51,-1.115,.9)
  // Hang a matching standard above each side exit. White diamonds on silk
  // glow with the shrine's colour once that island has been explored.
  for(const side of [-1,1]){
    const id=side===-1?2:3,lit=s.found.has(id)
    const cloth=side===-1?0xeb346a:0xff8419,fold=side===-1?0xaa244d:0xd64b16
    const x=side*3.42,z=-1.73
    m.box(side*3.33,4.62,z,1.71,.113,.109,0x84532b)
    m.box(side*4.185,4.62,z,.246,.246,.239,gold,0,.785)
    for(const u of [-.38,.38])m.box(x+u,4.534,z,.148,.284,.145,gold)
    for(let j=0;j<13;j++){
      const f=j/12,a=t*3.25-j*.49+side*1.45
      const X=x+.155*f*sin(a),Z=z+.194*f*cos(a),y=4.443-.161*j
      const edge=j>=11?j===11?.29:.416:0
      const c=j===0||j===10?gold:j===1||j===9?fold:cloth
      for(const d of [-1,1]){
        m.box(X+d*(.273+edge*.5),y,Z,.554-edge,.18,.087,c)
        m.box(X+d*.522,y,Z,.059,.18,.099,gold)
      }
      if(j>=3&&j<=7){
        const w=3-Math.abs(j-5)
        m.box(X,y,Z,.196*w,.166,.122,ivory,0,0,0,1)
        if(w>1)m.box(X,y,Z,(w-1.27)*.168,.167,.138,lit?islands[id].gem:fold,0,0,0,1)
      }
    }
  }
  for(const g of gems){
    const i=g.island,stone=islands[i],color=stone.gem,lit=s.found.has(i)
    const y=stone.y+g.h,elapsed=s.elapsed-s.litAt[i]
    m.frame(g.x,y,g.z)
    const n=i===2?6:i===1?4:12
    if(!lit){
      for(let j=0;j<n;j++){
        const angle=TAU*j/n+t*.62
        const r=.78+sin(t*2)*.086
        m.box(r*cos(angle),.216+.062*sin(t*3+j),r*sin(angle),.119,.119,.119,color,0,quart,0,1)
      }
      continue
    }
    m.box(0,.079,0,.383,.019,.383,color,quart,0,0,1)
    for(let d of [-1,1]){
      m.box(d*1.25,-.4,0,.036,.078,2.51,color,0,0,0,1)
      m.box(0,-.4,d*1.25,2.51,.078,.036,color,0,0,0,1)
    }
    for(let j=0;j<24;j++){
      const a=TAU*j/24,r=.92+.031*cos(4*a+t*2)
      m.box(r*sin(a),.08,r*cos(a),.214,.062,.098,j%3?color:ivory,-a,0,0,1)
    }
    for(let d of [-1,1])for(let e of [-1,1]){
      const h=.385+.048*sin(t*3+d-e)
      m.box(d*1.022,h,e*1.022,.222,.222,.222,color,t,quart,0,1)
      m.box(d*1.022,h+.291,e*1.022,.068,.077,.069,ivory,t,quart,0,1)
    }
    // One upward wave on pickup, then the lit ring remains as a landmark.
    if(elapsed<1.23){
      const phase=elapsed/1.23,r=.724+Math.sqrt(phase)*1.28
      for(let j=0;j<36;j++){
        const a=TAU*j/36+phase
        const h=.66+phase*1.76+.21*sin(3*a+t*2),w=(1-phase)*.127
        m.box(r*cos(a),h,r*sin(a),w,w*1.4,w,j%3?color:ivory,0,a,0,1)
      }
    }
  }
}

// A miniature night sky behind the doors. Keep the raised ornament in
// castle-local space so the same crest appears in the atlas and finale.
function crownSky(m,t,open,s){
  const z=1.54+(open-.48)*1.08
  let turn=0
  const light=(x,y,depth,w,h,color,roll=0,d=.06)=>{
    const offset=depth-z
    m.box(x*cos(turn)-offset*sin(turn),y,z+x*sin(turn)+offset*cos(turn),w,h,d,color,turn,roll,0,1)
  }
  light(0,1.78,1.397,2.61,3.58,gold)
  light(0,3.67,1.402,1.84,.71,gold)
  const sky=[0xfffbd5,0xaafffd,0x59edff,0x2acedf,0x15acdf,0x1686cf,0x2466bc,0x25429c,0x2a3182,0x28256c,0x342481,0x4839ad,0x5258d3,0x508ce0,0x64cffa,0xb2faff]
  for(const [i,color] of sky.entries())light(0,.121+i*.244,1.441,i>=14?1.62:2.39,.246,color)
  for(const side of [-1,1]){
    light(side*1.161,1.724,1.483,.069,3.452,ivory)
    light(side*.81,3.67,1.482,.071,.496,ivory)
    light(side,3.429,1.482,.392,.068,ivory)
  }
  for(let j=0;j<32;j++){
    const phase=(t*.32+j*.313)%1,w=.092*sin(phase*3.14)
    const x=(j%2?-1:1)*(.37+.78*(j*.381%1)),y=phase*3.83
    light(x,y,1.64+(j%6)*.362,w,w*1.51,j%3?0xfffcdd:gold,j+t,w)
  }
  if(open<.48)return
  const y=2.25+.094*sin(2.72*t)
  for(let j=0;j<16;j++){
    const a=j*TAU/16+t*.32,r=.94+.044*sin(3*t)
    light(r*cos(a),y+r*sin(a),1.555,j%2?.08:.204,.049,j%2?0x79faff:ivory,a)
  }
  // Three jewel colours repeat the lit sockets above the arch.
  // Bow toward either side approach as the doors swing clear.
  turn=clamp(-s.x*.145,-.64,.64)*clamp((open-.49)*2,0,1)
  light(0,y-.137,z,1.21,.49,0xe8791e,0,.23)
  light(0,y-.062,z+.036,1.2,.412,0xffce29,0,.24)
  for(const side of [-1,1]){
    light(side*.529,y+.142,z,.29,.68,gold,-side*.394,.219)
    light(side*.565,y+.195,z+.065,.16,.592,0xffea5a,-side*.394,.179)
    light(side*.68,y+.493,z+.09,.198,.198,ivory,quart,.188)
  }
  light(0,y+.182,z+.094,.526,.526,gold,quart,.18)
  light(0,y+.234,z+.123,.38,.38,0xffec5d,quart,.18)
  light(0,y+.571,z+.12,.231,.231,ivory,quart,.17)
  light(0,y-.455,z+.065,1.24,.146,0xffdc39,0,.27)
  light(0,y-.424,z+.128,1.24,.065,ivory,0,.165)
  for(const [j,id] of order.entries()){
    const x=(j-1)*.407,w=j===1?.286:.207
    light(x,y-.095,z+.213,w,w,0x773519,quart,.059)
    light(x,y-.095,z+.247,w*.69,w*.69,islands[id].gem,quart,.034)
  }
}
export function portal(m,s,t){
  const u=s?.gateOpen||0,open=u*u*(3-2*u)
  sockets(m,s,5.1,1.46,.963)
  if(open>0)crownSky(m,t,open,s)
  if(!open&&s&&s.found.size<3&&(s.island===4||s.flight?.to===4)){
    // A keyhole seal holds the two leaves together. Its chains run to
    // the metal straps rather than floating over the traveler.
    for(const d of [-1,1]){
      for(let i=1;i<6;i++){
        const x=i*.21*d,y=2.43+.022*i*i
        m.box(x,y,1.792,.176,.176,.103,0x603137,0,quart)
        m.box(x,y,1.835,.141,.141,.088,gold,0,quart,0,1)
      }
      m.box(d*.203,2.868,1.884,.129,.39,.141,ivory)
      m.box(d*.138,3.046,1.884,.207,.13,.141,gold)
    }
    m.box(0,3.107,1.884,.304,.115,.142,ivory)
    m.box(0,2.461,1.858,.99,.762,.254,0x633334)
    m.box(0,2.486,1.947,.903,.68,.148,0xffab16,0,0,0,1)
    m.box(0,2.55,2.018,.876,.506,.071,0xffdc42,0,0,0,1)
    m.box(0,2.534,2.072,.235,.235,.067,slate,0,quart,0,1)
    m.box(0,2.386,2.076,.128,.234,.068,slate,0,0,0,1)
    for(let j=0;j<8;j++){
      const a=j*quart+t*.44,w=.057+.032*sin(t*4+j)
      m.box(.72*sin(a),2.585+.64*cos(a),2.062,w,w,.042,ivory,0,quart,0,1)
    }
  }
  // Each leaf swings around its own hinge. Metal bands and bosses stay
  // in the local door frame throughout the opening.
  for(const side of [-1,1]){
    const a=-side*open*2.53
    const board=(r,y,d,w,h,depth,col,roll=0)=>{
      const x=side*(1.31-r*cos(a))-d*sin(a),z=1.51-side*r*sin(a)+d*cos(a)
      m.box(x,y,z,w,h,depth,col,a,roll)
    }
    board(.65,1.79,0,1.31,3.58,.12,0x582932)
    for(const f of [-1,1]){
      if(!open&&f<0)continue
      for(let j=0;j<4;j++)board(.177+j*.318,1.79,f*.072,.292,3.51,.065,j%2?0x993d24:0xb15629)
      for(const h of [.49,2.93]){
        board(.65,h,f*.12,1.29,.178,.114,0x562937)
        for(const r of [.18,.99])board(r,h,f*.197,.11,.11,.077,gold,quart)
      }
      board(1.104,1.715,f*.14,.313,.313,.102,gold,quart)
      board(1.104,1.715,f*.221,.16,.16,.102,0x532e31,quart)
    }
    if(s?.found.size===3)for(let j=0;j<8;j++){
      const h=(t*.8+j*.125)%1,d=.13*(1-h)
      m.box(side*2.72+.225*sin(t*3+j),2.79+h*1.55,1.43+.2*cos(j+t),d,d*1.69,d,gold,0,t+j,0,1)
    }
  }
}
