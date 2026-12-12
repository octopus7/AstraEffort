import {birds,TAU,sin,cos,min} from './game.js'

const cream=0xfff6cf,eye=0x281e38,beak=0xff9014
function nest(m,b){
  m.frame(b.x,b.y-1.86,b.z,b.side*.77)
  m.box(0,.58,0,.52,1.16,.52,0x98522c)
  for(const d of [-1,1]){
    m.box(.31*d,.84,0,.23,1.12,.25,0x763421,0,-d*.57)
    m.box(.59*d,.48,.14,.78,.18,.48,0x5eb635,0,.46*d)
    m.box(.38*d,.36,.21,.24,.68,.28,0x298350,0,-.4*d)
    m.box(.76*d,.74,.12,.29,.28,.29,b.plume,0,.4)
    m.box(.76*d,.74,.28,.15,.14,.11,cream)
  }
  m.box(0,.83,0,.57,.17,.57,b.tip)
  m.box(0,.79,.328,.23,.23,.082,0xffc536,0,.785)
  m.box(0,1.25,0,1.24,.28,1.21,0x844525)
  for(let j=0;j<9;j++){
    const a=j*TAU/9
    m.box(.698*sin(a),1.38,.698*cos(a),.65,.215,.243,j%2?0xd77c25:0xc26224,-a,.16)
    m.box(.743*sin(a),1.515,.743*cos(a),.61,.128,.221,j%2?0xf5bb4d:0xffd452,-a,-.12)
  }
}

export function chick(m,b,t,f,scale=1,r=null){
  const k=f?min(1,f.age*1.56):0,blink=!f||t%4.19<.095
  const job=r?.jobs.find(j=>j.f===f)
  const perched=job&&r.done?r.hands:0
  const a=f?.18+.81*sin(18*t)-perched*(.99+.77*sin(18*t)):-.94
  if(f)m.frame(f.x,f.y+.127*scale*sin(t*4.7)*(1-perched),f.z,f.yaw,(1.28-.47*k)*scale)
  else m.frame(b.x,b.y+.029*sin(3*t),b.z,b.side*.8,1.28)
  const box=m.box.bind(m)
  // Plump head with a cream mask, two swept feathers and a two-tone tail.
  box(0,.037,0,.86,.636,.712,b.plume)
  box(0,.342,-.021,.677,.171,.59,b.plume)
  box(0,-.198,.044,.663,.301,.648,cream)
  box(0,-.052,.365,.692,.321,.059,cream)
  box(0,.469,-.099,.147,.284,.139,b.tip,0,.22,-.52)
  box(.107,.444,-.068,.098,.19,.122,b.plume,0,-.73,-.31)
  box(0,-.038,.476,.184,.127,.185,beak,0,.785)
  box(0,-.119,.468,.162,.058,.122,0xd36012)
  box(0,-.044,-.409,.27,.127,.44,b.tip,0,0,.39)
  box(0,.053,-.553,.153,.132,.286,cream,0,0,.39)
  for(const d of [-1,1]){
    box(.206*d,.052,.41,blink?.139:.107,blink?.035:.144,.042,eye,0,blink?d*.18:0)
    if(!blink)box(.206*d-.02,.088,.436,.041,.045,.018,0xffffff,0,0,0,1)
    box(d*.282,-.068,.405,.098,.047,.034,0xff9871)
    box(d*.168,-.337,.176,.145,.114,.247,beak)
    for(let j=0;j<3;j++){
      const l=.078+.148*j
      box(d*(.403+l*cos(a)),.039+l*sin(a),-.05-j*.062,.198,.146,.423-j*.074,
        [b.tip,b.plume,cream][j],0,a*d)
    }
  }
  if(job?.holding&&!r.done){
    const gold=0xffba1e
    for(const a of [0,.785]){
      box(0,-.523,.208,.497,.497,.123,gold,0,a,0,1)
      box(0,-.521,.253,.393,.393,.094,0xffec4e,0,a,0,1)
    }
    box(0,-.513,.343,.175,.201,.085,cream,0,.785,0,1)
    for(let j=0;j<8;j++){
      const u=(j*.125+t*.57)%1
      box(.52*cos(u*TAU),-.42+.42*sin(u*TAU),.14,.092,.119,.088,cream,0,u*TAU,0,1)
    }
  }
  if(perched>.2){
    const u=(r.time-2.3)*.56,rise=.86+.36*u
    const size=Math.min(1,u*5,(1.16-u)*5)
    if(size>0){
      for(const side of [-1,1])box(.121*side*size,rise+.125*size,0,.228*size,.22*size,.094,0xff395d,0,0,0,1)
      box(0,rise,0,.334*size,.334*size,.102,0xff395d,0,.785,0,1)
      box(-.134*size,rise+.158*size,.064,.078*size,.074*size,.022,cream,0,0,0,1)
      for(let j=0;j<6;j++){
        const a=j*TAU/6+u*1.83
        box(cos(a)*.55,rise+sin(a)*.45,0,.093*size,.093*size,.07,j%2?cream:0xffbd18,0,.785,0,1)
      }
    }
  }
  if(!f){
    for(let j=0;j<2;j++){
      const h=(t*.51+.5*j)%1,w=.17+.13*h,x=.384+h*.27,y=.64+h*.68
      for(const d of [-1,1])box(x,y+d*w*.41,.14,w,.055,.052,0xfffee1,0,0,0,1)
      box(x,y,.14,w*1.13,.057,.052,0xfffee1,0,.82,0,1)
    }
  }else if(f.age<1.43){
    const y=.7+f.age*.43
    for(const d of [-1,1])box(d*.12,y+.137,.02,.156,.091,.086,0xff3962,0,0,0,1)
    for(let i=0;i<4;i++)box(0,y+.06-i*.085,.02,.53-.145*i,.09,.086,0xff3962,0,0,0,1)
  }
}
export function companions(m,s,t){
  for(const b of birds){
    nest(m,b)
    chick(m,b,t+b.side*.61,s.friends.find(f=>f.bird===b),1,s.call)
  }
}
export function titleFlock(m,s,t,portrait,compact){
  for(const {bird:b} of s.friends){
    const j=b.side===1
    const x=portrait?(j?1.47:.36):(j?1.91:.72)+(compact?.88:0)
    const y=portrait?(j?.23:.91):(j?.79:1.31)
    chick(m,b,t+(j?.79:0),{x,y,z:portrait?-2.71:-.54,yaw:j?.65:.34,age:4})
  }
}
