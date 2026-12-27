import {type Build,type Kit,tar,tire,iron,steel,tin,bark,oak,pine,brass,ivory,red,orange,blue,jade,glow} from './kit'
import type {V} from '../types'

const sides=[-1,1]
const rust=0x873f2a,petrol=0x214653,gold=0xe79e3e
function rivet(b:Kit,x:number,y:number,z:number,c=steel,r=.011){
  b.rod([x,y,z-.005],[x,y,z+.005],r,c,6)
}
function caution(b:Kit,x:number,y:number,z:number,n:number,pitch=.068,h=.064){
  const start=x-n*pitch/2
  b.box(x,y,z,n*pitch+h*.48,h,.005,tar)
  for(let i=0;i<n;i++){
    const u=start+i*pitch-h*.24
    b.face([[u,y-h/2],[u+pitch*.5,y-h/2],[u+pitch*.5+h*.48,y+h/2],[u+h*.48,y+h/2]],z,.007,gold)
  }
}
function grab(b:Kit,x:number,y:number,z:number,w:number,d:number,color=brass){
  for(const s of sides)b.rod([x+s*w/2,y,z],[x+s*w/2,y,z+d],.014,iron)
  b.rod([x-w/2-.014,y,z],[x+w/2+.014,y,z],.017,color)
}

// Inset service panels break up the broad surfaces seen from the side.
function louvers(b:Kit,x:number,y:number,z:number,width:number,h:number){
  const s=Math.sign(x)
  b.box(x,y,z,.014,h,width,iron,.006)
  b.box(x+s*.007,y,z,.009,h-.021,width-.021,petrol,.004)
  for(const a of sides)for(const d of sides){
    const v=y+a*(h/2-.021),w=z+d*(width/2-.021)
    b.rod([x+s*.009,v,w],[x+s*.016,v,w],.007,steel,6)
  }
  for(let i=-1;i<=1;i++){
    const v=y+h*.19*i
    b.box(x+s*.013,v,z,.008,.017,width*.64,tar)
    b.box(x+s*.018,v+.011,z,.013,.009,width*.68,steel,.003)
  }
}

export const chest:Record<string,Build>={
  ScrapCache:b=>{
    b.box(0,.33,.725,.784,.516,.432,petrol,.026)
    b.box(0,.592,.725,.795,.042,.452,iron,.027)
    b.box(0,.04,.725,.814,.08,.461,iron,.031)
    for(const s of sides){
      b.box(.39*s,.328,.725,.053,.564,.459,blue,.016)
      b.box(0,.538,.725+s*.222,.79,.035,.025,steel,.006)
      louvers(b,s*.418,.342,.725,.289,.185)
      b.box(s*.418,.492,.725,.016,.033,.362,brass,.005)
      for(const z of [.55,.899])b.box(s*.417,.316,z,.015,.382,.025,petrol,.005)
      b.box(.247*s,.325,.725,.054,.536,.464,tire,.012)
      b.box(.247*s,.438,.725,.069,.088,.477,steel,.009)
      b.box(.247*s,.438,.725,.05,.054,.482,iron,.006)
      for(const z of [.49,.96]){
        for(const y of [.123,.527])rivet(b,.39*s,y,z)
      }
      grab(b,.13*s,.36,.445,.135,.062)
      b.box(.344*s,.622,.725,.085,.035,.424,blue)
      b.rod([s*.27,.644,.95],[s*.36,.644,.95],.028,steel)
    }
    b.box(0,.61,.725,.612,.025,.348,tar)
    for(let i=0;i<6;i++)b.rod([-.266+i*.074,.61,.657],[-.266+i*.074,.61,.863],.035,i%2?rust:brass)
    b.box(.202,.62,.748,.185,.033,.173,tire,.01)
    for(let i=0;i<3;i++)b.box(.2,.637,.701+i*.04,.133,.008,.022,i?jade:glow)
    for(const z of [.502,.948])caution(b,0,.196,z,5)
  },
  CacheLid:b=>{
    b.box(0,.038,-.225,.81,.075,.45,blue,.021)
    b.box(0,.05,-.228,.58,.061,.351,petrol,.014)
    b.box(0,.005,-.224,.663,.021,.345,iron,.015)
    for(const x of [-.273,0,.273])b.box(x,.035,-.225,.048,.102,.463,steel,.009)
    b.box(0,.068,-.225,.26,.04,.163,orange,.006)
    b.ring([0,.089,-.225],[0,.095,-.225],.056,.023,ivory,8)
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,cos=Math.cos(angle),sin=Math.sin(angle)
      b.rod([.047*cos,.092,-.225+.047*sin],[.067*cos,.092,-.225+.067*sin],.01,ivory,6)
    }
    grab(b,.153,.034,-.52,.174,.08)
  },
  PryBar:b=>{
    b.profile([[.019,0],[-.064,-.009],[-.103,.02],[-.196,.13],[-.172,.143],[-.074,.018]],0,.038,steel,iron)
    b.rod([0,.064,-.126],[0,.288,-.331],.016,red,10)
    b.rod([0,.161,-.215],[0,.252,-.298],.022,tire,10)
    for(const t of [0,.047,.087])b.rod([0,.159+t,-.213-.92*t],[0,.169+t,-.222-.92*t],.024,orange,10)
    b.pipe(.018,steel,[0,.248,-.295],[-.032,.271,-.301],[-.079,.27,-.292],[-.108,.253,-.259])
  },
}

export const slats=13
export const gate:Record<string,Build>={
  ShutterFrame:b=>{
    for(const s of sides){
      b.box(s*.61,1.04,.615,.092,2.08,.143,petrol,.015)
      b.box(s*.588,1.029,.558,.066,2.058,.03,steel,.007)
      b.box(s*.61,.201,.615,.141,.402,.199,iron,.018)
      for(const y of [.06,.329,.825,1.23,1.768])rivet(b,s*.61,y,y<.41?.514:.542)
      for(const y of [.09,.205,.32])b.box(s*.61,y,.615,.146,.044,.204,gold,.017)
    }
    b.box(0,2.047,.62,1.405,.236,.289,blue,.026)
    b.box(0,2.15,.62,1.46,.042,.327,iron,.016)
    for(const z of [.474,.766]){
      caution(b,0,2.041,z,9,.093,.081)
      for(const s of sides)rivet(b,s*.574,2.041,z,steel,.019)
    }
  },
  LiftRail:b=>{
    b.box(0,0,.104,1.15,.096,.103,rust,.009)
    b.box(0,-.048,.104,1.148,.024,.107,tire,.01)
    b.rod([-.405,0,0],[.405,0,0],.019,brass)
    for(const x of [-.397,0,.397])b.rod([x,0,-.012],[x,0,.063],.021,steel)
    for(const x of [-.262,.262])b.rod([x-.095,0,0],[x+.095,0,0],.023,tire)
  },
}
for(let i=0;i<slats;i++){
  gate['ShutterSlat'+i]=b=>{
    if(i<4||i===12){
      b.box(0,.06,0,1.167,.12,.023,i%5===0?blue:steel)
      b.box(0,.033,0,1.166,.022,.037,i%5===0?petrol:iron)
    }else{
      // Open grille keeps the opposite side of the gate usable for comparison.
      for(const s of sides)b.box(s*.501,.06,0,.166,.12,.023,i%3===1?blue:steel)
      for(const x of [-.265,0,.265])b.box(x,.06,0,.014,.12,.017,iron,.003)
      b.box(0,.01,0,1.166,.018,.031,iron,.004)
    }
    for(const x of [-.503,.503])rivet(b,x,.085,-.012,tar,.007)
    if(i===2||i===3){
      const y=i===2?.117:0
      for(const s of sides)b.face([[0,y],[.135*s,y-.104],[.135*s,y-.058],[0,y+.046]],-.021,.005,ivory)
    }
  }
}

export const drawer:Record<string,Build>={
  PartsCabinet:b=>{
    b.box(0,.414,.921,.782,.776,.437,iron,.024)
    for(const s of sides){
      b.box(s*.389,.57,.92,.051,1.14,.501,petrol,.014)
      b.box(s*.386,.053,.921,.092,.106,.536,tire,.014)
      for(const y of [.185,.371,.564,.753,1.036])rivet(b,s*.389,y,.669)
      louvers(b,s*.415,.888,.92,.33,.185)
      b.box(.415*s,.492,.92,.011,.51,.36,iron,.004)
      b.box(.423*s,.492,.92,.008,.476,.335,blue,.003)
      for(const y of [.31,.667])b.box(.428*s,y,.92,.008,.014,.292,steel,.002)
    }
    for(let i=0;i<4;i++){
      const y=.185+i*.176
      b.box(0,y,.72,.71,.155,.091,i===2?blue:steel,.008)
      b.box(0,y,.667,.361,.06,.019,iron)
      b.box(0,y+.018,.645,.32,.022,.061,tin,.003)
      b.box(-.267,y,.671,.099,.052,.012,ivory)
      for(let j=0;j<3;j++)b.box(-.302+j*.022,y,.663,.012+j*.003,.031,.005,tire)
    }
    b.box(0,1.092,.92,.852,.067,.529,bark,.013)
    b.box(0,1.134,.92,.85,.026,.526,oak,.012)
    b.box(0,.936,1.122,.752,.275,.035,tar)
    for(const x of [-.248,-.18,-.112])b.rod([x,1.149,.919],[x,1.217,.919],.032,iron,8)
    b.box(.212,1.174,.893,.203,.053,.205,rust,.014)
    caution(b,.212,1.174,.788,4,.038,.033)
  },
  PartsDrawer:b=>{
    b.box(0,.013,.204,.699,.027,.412,iron,.008)
    b.box(0,.102,.008,.707,.205,.042,red,.005)
    b.box(0,.098,.012,.705,.044,.056,rust)
    for(const s of sides)b.box(s*.341,.072,.21,.019,.141,.407,steel)
    b.box(0,.072,.407,.689,.142,.019,steel)
    grab(b,.166,.104,-.086,.214,.088)
    for(const x of [.08,.148,.216]){
      b.rod([x,.066,.1],[x,.066,.237],.031,brass)
      b.rod([x,.066,.116],[x,.066,.136],.034,tire)
    }
    b.box(-.135,.057,.16,.242,.061,.234,tar,.02)
    b.box(-.135,.095,.16,.182,.017,.157,steel,.012)
  },
  FuseCell:b=>{
    b.rod([0,-.105,0],[0,.105,0],.025,blue,12)
    b.rod([0,-.055,0],[0,.055,0],.028,glow)
    for(const s of sides){
      b.rod([0,s*.057,0],[0,s*.095,0],.055,brass,12)
      b.rod([0,s*.094,0],[0,s*.111,0],.046,iron,12)
      b.rod([0,s*.111,0],[0,s*.127,0],.019,tin)
      b.rod([0,s*.046,0],[0,s*.061,0],.049,glow)
    }
  },
}
export const segments=9
export const motor:Record<string,Build>={
  Genset:b=>{
    for(const s of sides){
      const x=s*.389
      b.pipe(.021,tire,[x,.045,.526],[x,.045,1.076],[x,.62,1.076],[x,.629,.541],[x,.045,.526])
      b.box(x,.038,.799,.08,.076,.601,iron,.018)
      b.pipe(.022,red,[x,.094,.522],[x,.587,.534],[x,.626,.578],[x,.626,1.049],[x,.566,1.088],[x,.097,1.088])
      b.box(0,.104,.795+s*.186,.806,.043,.052,iron,.006)
      b.box(0,.124,.795+s*.185,.68,.031,.093,tar,.006)
    }
    b.rod([-.389,.627,.532],[.389,.627,.532],.021,red)
    b.box(0,.33,1.025,.677,.329,.055,iron,.02)
    b.box(.127,.33,1.057,.312,.264,.016,tire,.008)
    b.ring([.127,.33,1.063],[.127,.33,1.079],.109,.02,steel,16)
    for(let j=-2;j<=2;j++)b.box(.127,.33+.028*j,1.074,.17,.009,.015,steel)
    b.box(-.181,.333,1.056,.236,.266,.029,blue,.009)
    caution(b,-.181,.26,1.072,4,.041,.052)
    for(const x of [-.23,-.134]){
      b.rod([x,.375,1.066],[x,.375,1.091],.033,tar)
      b.rod([x,.375,1.086],[x,.375,1.095],.021,x<-.2?brass:red)
    }
    louvers(b,-.337,.354,.785,.19,.152)
    b.rod([.114,.627,.532],[.309,.627,.532],.025,tire)
    b.box(-.15,.318,.79,.352,.34,.433,iron,.018)
    b.box(-.143,.492,.769,.398,.076,.406,steel,.014)
    b.box(.198,.334,.825,.278,.354,.37,tire,.017)
    b.rod([-.162,.33,.548],[-.162,.33,.624],.168,tar,24)
    b.ring([-.162,.33,.535],[-.162,.33,.59],.173,.022,steel,24)
    for(let i=0;i<5;i++)b.box(.181,.242+.033*i,.622,.202,.018,.053,iron,.004)
    b.box(.187,.45,.61,.136,.065,.058,steel,.005)
    b.box(.16,.447,.579,.04,.043,.012,red,.003)
    b.box(.224,.45,.579,.035,.035,.012,orange,.003)
    b.box(0,.55,.806,.688,.144,.342,red,.038)
    b.box(0,.568,.806,.695,.024,.348,rust,.038)
    b.rod([.164,.614,.79],[.164,.658,.79],.06,tire,12)
    b.rod([.164,.657,.79],[.164,.664,.79],.059,brass,12)
    b.box(-.17,.589,.605,.136,.107,.11,iron,.013)
    b.rod([-.164,.602,.614],[-.175,.647,.582],.037,brass,10)
    for(const s of sides){
      for(const y of [.532,.595])b.box(s*.344,y,.804,.007,.018,.231,rust)
      for(const z of [.784,.964])b.rod([s*.338,.236,z],[s*.348,.236,z],.022,steel,8)
    }
  },
  Flywheel:b=>{
    b.ring([0,0,0],[0,0,.023],.14,.029,red,24)
    b.rod([0,0,-.009],[0,0,.043],.053,steel)
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7
      b.rod([0,0,.011],[.124*Math.cos(a),.124*Math.sin(a),.011],.016,i===0?orange:iron,8)
    }
    b.rod([0,0,-.019],[0,0,0],.029,brass,6)
  },
  StarterHandle:b=>{
    b.rod([0,-.065,0],[0,.006,0],.018,iron)
    b.rod([-.089,0,0],[.089,0,0],.018,orange)
    b.rod([-.055,0,0],[.055,0,0],.022,tire)
    for(const s of sides)b.rod([s*.077,0,0],[s*.093,0,0],.026,red)
  },
}
for(let i=0;i<segments;i++)motor['PullCord'+i]=b=>b.rod([0,0,0],[0,.092,0],.0055,ivory,7)

export const battery:Record<string,Build>={
  Skids:b=>{
    for(const x of [-.246,0,.246])b.box(x,.061,.625,.077,.122,.423,bark,.004)
    for(let i=0;i<4;i++){
      const z=.465+i*.106
      b.box(0,.136,z,.696,.03,.099,i%2?oak:pine,.001)
      for(const x of [-.246,0,.246])b.rod([x,.151,z],[x,.154,z],.006,iron,7)
    }
  },
  Battery:b=>{
    b.box(0,0,0,.467,.289,.266,tire,.022)
    b.box(0,-.13,0,.479,.035,.28,tar,.016)
    b.box(0,.147,0,.483,.049,.286,iron,.015)
    b.box(0,.122,0,.474,.017,.277,brass,.015)
    for(const s of sides){
      b.box(s*.173,.179,0,.082,.042,.102,s===1?blue:red,.012)
      b.rod([s*.173,.197,0],[s*.173,.227,0],.025,tin,8)
      b.box(0,0,s*.136,.214,.153,.011,gold,.003)
      const bolt:[number,number][]=[[-.01,.063],[.055,.063],[.012,.009],[.054,.009],[-.039,-.068],[-.012,-.014],[-.051,-.014]]
      b.face(bolt,.144*s,.007,tar)
      for(const x of [-.203,-.148,.148,.203])b.box(x,0,s*.135,.026,.231,.014,iron)
      for(const z of [-.088,.088])b.pipe(.012,steel,[s*.226,.075,z],[s*.293,.095,z],[s*.293,.144,z])
      b.rod([s*.293,.144,-.099],[s*.293,.144,.099],.016,orange)
      b.rod([s*.293,.144,-.069],[s*.293,.144,.069],.019,tire)
    }
    for(let i=0;i<4;i++)b.rod([-.093+.062*i,.166,0],[-.093+.062*i,.192,0],.019,steel,8)
  },
}

export const axle:Record<string,Build>={
  JackStand:b=>{
    for(const s of sides){
      b.box(.308*s,.038,1.012,.122,.076,.547,tire,.008)
      b.rod([.308*s,.054,1.035],[.036*s,.693,1.035],.052,red)
      b.rod([.308*s,.054,.816],[.036*s,.693,1.035],.029,iron)
      b.box(.36*s,.72,1.04,.132,.319,.274,petrol,.028)
      for(const y of [.632,.74,.848])b.box(.36*s,y,1.04,.148,.027,.291,steel,.018)
    }
    b.box(0,.738,1.026,.64,.205,.224,iron,.017)
    b.box(0,.078,1.032,.698,.048,.172,rust,.016)
    b.rod([0,.739,.515],[0,.739,1.113],.051,steel,16)
    b.box(0,.739,1.144,.56,.133,.039,tar,.012)
    caution(b,0,.739,1.165,7,.062,.064)
    b.rod([0,.739,.51],[0,.739,.553],.045,tin,10)
    b.rod([0,.739,.777],[0,.739,.921],.162,iron,16)
    b.ring([0,.739,.749],[0,.739,.804],.197,.057,tar,20)
    b.ring([0,.739,.74],[0,.739,.758],.149,.047,brass,16)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      rivet(b,.118*Math.cos(a),.739+.118*Math.sin(a),.737,iron,.014)
    }
  },
  Wheel:b=>{
    b.lathe([0,0,-.099],[0,0,.099],[[0,.185,tire],[0,.25,tire],[.063,.284,tar],
      [.197,.31,tar],[.82,.31,tire],[.944,.287,tire],[1,.25,tire],[1,.185,tar],[0,.185,tar]],32)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,cos=Math.cos(a),sin=Math.sin(a)
      const p=(r:number,z:number,u:number):V=>[r*cos-u*sin,r*sin+u*cos,z]
      b.rod(p(.306,-.071,-.012),p(.306,.071,.012),.016,i%4===0?tire:tar,6)
    }
    b.ring([0,0,-.101],[0,0,.101],.201,.029,steel,24)
    b.ring([0,0,-.105],[0,0,-.093],.21,.018,tin,24)
    b.ring([0,0,-.062],[0,0,.087],.099,.041,iron,16)
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      const ray=(r:number,z:number):V=>[Math.cos(a)*r,Math.sin(a)*r,z]
      b.rod(ray(.087,-.009),ray(.184,-.072),.032,i===1?orange:steel,6,.041)
      rivet(b,.079*Math.cos(a),.079*Math.sin(a),-.064,brass,.012)
    }
  },
}

export const drum:Record<string,Build>={
  FuelDrum:b=>{
    b.lathe([0,0,0],[0,.716,0],[[0,0,iron],[0,.244,iron],[.033,.244,rust],[.04,.233,red],
      [.292,.233,rust],[.312,.238,rust],[.325,.238,ivory],[.656,.238,steel],[.679,.238,rust],[.693,.233,red],
      [.947,.233,rust],[.967,.244,iron],[1,.244,iron],[1,.22,steel],[.984,.22,rust],[.984,0,rust]],32)
    for(const y of [.223,.477])b.ring([0,y-.009,0],[0,y+.009,0],.244,.018,iron,32)
    for(const s of sides){
      b.rod([s*.144,.705,0],[s*.144,.716,0],.042,tire,12)
      b.rod([s*.144,.714,0],[s*.144,.72,0],.029,brass,8)
    }
    // A worn diamond with a cutout stripe, repeated on the curved label.
    for(let i=0;i<4;i++){
      const a=(i+.5)*Math.PI/2
      const point=(u:number,v:number):V=>[.241*Math.sin(a+u/.238),v,.241*Math.cos(a+u/.238)]
      for(const sign of sides){
        for(let j=0;j<5;j++){
          const x=sign*j*.017,w=sign*(j+1)*.017
          const band=(u:number,h:number):V=>point(u,.35+h*(.085-Math.abs(u)))
          const p=[band(x,-1),band(w,-1),band(w,1),band(x,1)]
          b.pipe(.006,tar,p[0],p[1]);b.pipe(.006,tar,p[3],p[2])
        }
      }
      b.pipe(.013,rust,point(0,.327),point(0,.391))
      b.pipe(.01,rust,point(0,.297),point(0,.303))
    }
  },
}

export const winch:Record<string,Build>={
  WinchStand:b=>{
    b.box(0,.075,.866,.689,.15,.518,tire,.028)
    b.box(0,.128,.866,.701,.029,.53,rust,.028)
    for(const s of sides){
      b.box(s*.238,.499,.863,.101,.794,.22,steel,.012)
      b.box(s*.238,.543,.863,.056,.615,.244,iron,.007)
      b.rod([s*.228,.161,.681],[s*.224,.718,.857],.033,red,8)
      b.rod([s*.228,.161,1.055],[s*.224,.718,.857],.033,red,8)
      b.box(s*.279,.992,.869,.087,.299,.452,blue,.017)
      for(const z of [.661,1.077])b.box(s*.238,.96,z,.231,.289,.082,iron,.018)
    }
    b.box(0,.85,.879,.65,.101,.46,blue,.02)
    for(const s of sides){
      louvers(b,.326*s,.994,.869,.282,.169)
      for(const y of [.481,.624,.767])b.box(.283*s,y,.863,.026,.026,.159,orange,.006)
    }
    b.box(0,.778,.678,.548,.115,.048,iron,.009)
    caution(b,0,.775,.65,6)
    b.box(.202,1.122,.865,.217,.08,.423,red,.009)
    grab(b,.198,1.134,.563,.185,.132)
    b.rod([-.118,1.025,.555],[-.118,1.025,1.104],.056,steel)
    b.box(0,1.035,.68,.608,.261,.085,petrol,.007)
    for(const s of sides)b.pipe(.013,ivory,[-.118+s*.124,1.025,.869],[-.118+s*.124,.571,.869],[-.118+s*.124,.258,.897])
    b.box(-.118,.264,.895,.326,.166,.132,iron,.016)
    for(const x of [-.242,.006])b.rod([x,.301,.849],[x,.355,.849],.027,steel)
  },
  WinchSpool:b=>{
    b.rod([0,0,-.115],[0,0,.115],.108,iron,24)
    for(let i=0;i<10;i++)b.ring([0,0,-.103+.02*i],[0,0,-.086+.02*i],.127,.033,i%3?ivory:oak,22)
    for(const s of sides)b.rod([0,0,s*.108],[0,0,s*.125],.163,red,24)
    b.rod([0,.126,-.107],[0,.126,.107],.008,brass)
  },
  Crank:b=>{
    b.ring([0,0,-.018],[0,0,.018],.207,.024,brass,24)
    b.rod([0,0,-.034],[0,0,.049],.044,tire)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2
      b.rod([0,0,0],[.192*Math.cos(a),.192*Math.sin(a),0],.014,steel)
    }
    b.rod([-.174,0,.014],[-.174,0,-.151],.017,iron)
    b.rod([-.174,0,-.052],[-.174,0,-.148],.024,red)
    b.rod([-.174,0,-.146],[-.174,0,-.157],.03,orange)
  },
}
