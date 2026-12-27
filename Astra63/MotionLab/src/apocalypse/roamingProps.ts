import {
  type Build, tar,tire,iron,steel,tin,bark,oak,pine,brass,ivory,red,orange,blue,jade,canvas,
  glow,ember,light,
} from './kit'

const rubble=0x71645c, concrete=0x988876, sand=0xceb28c, oxide=0x884938
const side=[-1,1]

// Pivot at the centre of the knurled grip, with the reflector facing +Z.
const torch:Build=b=>{
  b.lathe([0,0,-.113],[0,0,.223],[
    [0,0,iron],[0,.035,tire],[.025,.04,iron],[.078,.04,brass],[.091,.031,tire],
    [.473,.031,iron],[.492,.033,orange],[.596,.033,steel],[.62,.034,tire],
    [.781,.063,orange],[.86,.063,iron],[.886,.067,steel],[.963,.067,tar],
    [1,.061,tin],[1,.055,tin],[.96,.051,light],[.94,.045,light],[.892,0,light],
  ],20)
  for(let i=0;i<9;i++)b.rod([0,0,i*.016-.076],[0,0,i*.016-.071],.033,iron,12)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,x=.062*Math.sin(a),y=.062*Math.cos(a)
    b.rod([x,y,.154],[x,y,.207],.005,tire,6)
  }
  b.box(0,.034,.068,.033,.012,.033,red,.005)
  b.pipe(.005,steel,[0,-.029,-.096],[0,-.071,-.105],[0,-.102,-.09],[0,-.076,-.069],[0,-.027,-.07])
}

// The chipped edge faces the actor. The brace point is on the painted iron rail.
const pier:Build=b=>{
  b.box(.505,.05,.563,.327,.10,.36,rubble,.021)
  b.box(.5,.494,.57,.239,.80,.232,concrete,.019)
  b.face([[.381,.87],[.619,.87],[.619,1.324],[.56,1.306],[.537,1.22],[.468,1.255],[.381,1.175]],
    .57,.219,rubble,concrete)
  for(let i=0;i<5;i++)b.box(.5,.16+i*.159,.57,.246,.014,.244,rubble,.02)
  for(const s of side){
    b.box(.5,.736,.57+s*.127,.207,.247,.026,tar,.008)
    for(let i=0;i<3;i++){
      const y=.623+i*.068
      b.face([[.404,y],[.596,y+.065],[.596,y+.097],[.404,y+.032]],.57+s*.142,.006,orange)
    }
    for(const y of [.629,.833]) b.rod([.413,y,.57+s*.137],[.413,y,.57+s*.144],.007,tin,6)
  }
  b.pipe(.005,tar,[.376,.954,.642],[.375,1.031,.57],[.374,1.071,.619],[.375,1.159,.528])
  b.pipe(.005,tar,[.492,1.239,.68],[.548,1.128,.68],[.526,1.06,.68],[.569,.974,.68])
  b.pipe(.012,oxide,[.574,1.241,.552],[.574,1.395,.552],[.621,1.467,.544])
  b.pipe(.01,iron,[.479,1.217,.576],[.479,1.35,.576],[.445,1.378,.539])
  for(const y of [.964,1.15])b.box(.416,y,.431,.051,.045,.109,iron,.008)
  b.rod([.416,.945,.392],[.416,1.167,.392],.02,brass)
  b.rod([.416,.994,.392],[.416,1.115,.392],.021,tire)
  b.box(.68,.037,.477,.117,.074,.147,rubble,.026)
  b.box(.324,.02,.597,.091,.04,.089,concrete,.012)
}
export const searchKit={SearchLight:torch,RuinedPier:pier}

// Three card-stock panels, printed on both faces. Register the dotted line through
// the two shared hinges so it remains continuous in the flat position.
const chart=(index:number):Build=>b=>{
  const xs=index===-1?-.091:index===1?.091:0
  b.box(xs,0,0,.182,.302,.004,index===0?ivory:sand)
  for(const s of side){
    const z=s*.0026
    for(let i=-2;i<=2;i++)b.box(xs,i*.054,z,.175,.002,.0007,concrete)
    for(let i=-1;i<=1;i++)b.box(xs+.054*i,0,z,.002,.281,.0007,concrete)
    b.face([[xs-.077,-.084],[xs-.036,-.063],[xs+.039,-.092],[xs+.083,-.042],
      [xs+.074,-.092],[xs+.035,-.118],[xs-.031,-.082]],s*.0036,.0008,blue)
    b.face([[xs-.056,.062],[xs-.021,.116],[xs+.004,.073],[xs+.018,.093],[xs+.062,.047]],
      s*.0036,.0008,canvas)
    for(let i=-2;i<=2;i++){
      const y=.041*Math.sin((i+5*index)*.83)
      b.rod([xs+.035*i,y,s*.0038],[xs+.035*i+.024,.041*Math.sin((i+.68+5*index)*.83),s*.0038],.004,red,6)
    }
    if(index===1){
      b.ring([.115,.038,s*.004],[.115,.038,s*.006],.029,.005,red)
      b.pipe(.004,red,[.105,.028,s*.005],[.125,.048,s*.005])
      b.pipe(.004,red,[.105,.048,s*.005],[.125,.028,s*.005])
    }
    if(index===-1){
      b.ring([-.128,.088,s*.004],[-.128,.088,s*.006],.031,.003,tar)
      b.face([[-.128,.123],[-.139,.084],[-.128,.09],[-.117,.084]],s*.005,.001,red)
      b.face([[-.128,.053],[-.139,.092],[-.128,.086],[-.117,.092]],s*.005,.001,iron)
    }
  }
}
export const mapKit={TrailMap:chart(0),MapWest:chart(-1),MapEast:chart(1)}

const radio:Build=b=>{
  b.box(0,.031,0,.092,.227,.069,tire,.011)
  b.box(0,.077,0,.098,.12,.074,orange,.01)
  b.box(0,.088,0,.089,.092,.082,tar,.009)
  b.box(0,-.066,0,.10,.049,.077,iron,.009)
  for(const s of side){
    b.box(0,.111,s*.042,.065,.027,.005,glow)
    b.box(.007,.112,s*.045,.027,.004,.002,iron)
    for(let j=0;j<4;j++)b.box(0,.057+j*.009,s*.042,.057,.005,.006,steel)
    b.box(s*.048,.033,0,.012,.041,.042,red,.005)
    b.rod([s*.032,.143,0],[s*.032,.163,0],.014,iron)
  }
  b.rod([.032,.162,0],[.032,.252,0],.013,tire)
  b.rod([.032,.242,0],[.032,.254,0],.014,brass)
  b.rod([0,.142,0],[0,.15,0],.006,ember)
}
// Each section has 13 mm of overlap at full extension. Both slide on the
// radio's local vertical axis, with a flared cap at the second section's pivot.
const middle:Build=b=>{
  b.rod([0,-.103,0],[0,0,0],.009,steel)
  b.rod([0,-.012,0],[0,0,0],.011,orange)
}
const aerial:Build=b=>{
  b.rod([0,-.121,0],[0,-.008,0],.0055,tin)
  b.rod([0,-.016,0],[0,.014,0],.012,tire)
  b.rod([0,.01,0],[0,.023,0],.014,orange)
}
export const radioKit={RescueRadio:radio,AerialSleeve:middle,AerialTip:aerial}

const lantern:Build=b=>{
  b.lathe([0,-.134,0],[0,.162,0],[
    [0,0,tar],[0,.087,tire],[.06,.097,steel],[.089,.095,blue],[.27,.088,iron],[.31,.089,brass],
    [.34,.072,light],[.789,.072,iron],[.8,.088,blue],[.89,.098,brass],[.91,.082,blue],
    [.96,.066,steel],[.965,.046,tar],[1,.041,iron],[1,0,iron],
  ],16)
  for(let i=0;i<6;i++){
    const x=.074*Math.sin(i*Math.PI/3),z=.074*Math.cos(i*Math.PI/3)
    b.rod([x,-.041,z],[x,.105,z],.005,steel)
  }
  b.ring([0,.029,0],[0,.036,0],.081,.006,iron)
  b.pipe(.013,iron,[.071,.103,0],[.146,.105,0],[.177,.082,0],[.177,-.08,0],[.078,-.091,0])
  b.rod([.177,-.063,0],[.177,.064,0],.022,tar)
  b.rod([-.119,-.06,0],[-.064,-.06,0],.036,brass)
  for(let i=0;i<3;i++)b.box(.038*i-.038,-.075,.088,.021,.01,.009,i===2?glow:jade)
}
const crank:Build=b=>{
  b.rod([-.018,0,0],[.018,0,0],.028,iron)
  b.box(-.016,.05,0,.021,.118,.031,steel,.004)
  b.rod([-.163,.103,0],[-.012,.103,0],.014,steel)
  b.rod([-.152,.103,0],[-.042,.103,0],.022,red)
  b.rod([-.166,.103,0],[-.147,.103,0],.024,brass)
}
export const lanternKit={HandLamp:lantern,LampCrank:crank}

const signalPole:Build=b=>{
  b.rod([0,-.157,0],[0,.583,0],.015,oak,10,.011)
  b.rod([0,-.098,0],[0,.081,0],.019,tar)
  for(const y of [-.157,-.089,.066,.256,.545])b.rod([0,y,0],[0,y+.017,0],.021,brass)
  b.rod([0,.563,0],[0,.6,0],.026,orange,10,.017)
}
const banner:Build=b=>{
  b.box(-.11,0,0,.22,.281,.007,red)
  b.box(-.015,0,0,.03,.284,.012,ivory)
  for(const s of side){
    b.box(-.115,s*.122,0,.207,.021,.009,orange)
    b.face([[-.206,0],[-.11,.095],[-.036,0],[-.11,-.095]],s*.004,.001,ivory)
    b.face([[-.165,0],[-.11,.057],[-.068,0],[-.11,-.057]],s*.005,.001,red)
  }
}
const pennant:Build=b=>{
  b.face([[0,.14],[-.256,.14],[-.171,.056],[-.205,.037],[-.142,.008],
    [-.244,-.14],[0,-.14]],0,.006,red)
  for(const s of side){
    b.box(-.112,s*.122,0,.226,.021,.009,orange)
    b.face([[-.076,.108],[-.113,.108],[-.061,0],[-.113,-.108],[-.076,-.108],[-.023,0]],
      s*.004,.001,ivory)
  }
}
export const flagKit={SignalPole:signalPole,SignalBanner:banner,SignalTail:pennant}

const detector:Build=b=>{
  b.rod([0,-.092,0],[0,.061,0],.024,tire)
  b.rod([0,-.091,0],[0,-.076,0],.026,brass)
  b.box(0,.092,.047,.127,.087,.179,orange,.014)
  b.box(0,.079,.046,.135,.041,.185,iron,.014)
  b.box(0,.129,.06,.13,.022,.124,tar,.009)
  b.box(0,.14,.067,.103,.004,.085,ivory)
  for(const s of side){
    for(let i=0;i<4;i++)b.rod([s*.067,.08,.027*i],[s*.071,.08,.027*i],.009,tar)
    b.box(s*.069,.111,.1,.011,.013,.035,glow)
  }
  b.rod([0,.089,.127],[0,.089,.264],.017,steel)
  b.rod([0,.089,.156],[0,.089,.263],.024,tar)
  b.rod([0,.089,.235],[0,.089,.251],.026,brass)
  b.rod([0,.089,.256],[0,.089,.306],.027,iron,16,.061)
  b.rod([0,.089,.303],[0,.089,.328],.066,tire,16)
  b.ring([0,.089,.325],[0,.089,.332],.058,.006,tin)
  for(let i=-4;i<=4;i++){
    const a=i*.17,x=.06*Math.sin(a),z=.034+.06*Math.cos(a)
    b.box(x,.143,z,.004,.002,.011,i>2?red:iron)
  }
}
const needle:Build=b=>{
  b.rod([0,0,0],[0,0,.063],.003,red,6,.0015)
  b.rod([0,-.003,0],[0,.004,0],.009,iron)
}
const drum:Build=b=>{
  const x=-.29,z=.726
  b.lathe([x,.002,z],[x,.536,z],[
    [0,0,iron],[0,.188,tire],[.035,.196,steel],[.064,.186,blue],[.27,.186,iron],
    [.284,.194,iron],[.32,.194,rubble],[.337,.186,blue],[.66,.186,rubble],[.675,.194,iron],
    [.711,.194,iron],[.724,.186,blue],[.963,.186,steel],[.97,.195,iron],[1,.195,iron],
    [1,.18,rubble],[.976,.175,steel],[.976,0,steel],
  ],20)
  b.rod([x-.093,.521,z-.054],[x-.093,.54,z-.054],.043,iron)
  b.rod([x-.093,.54,z-.054],[x-.093,.545,z-.054],.032,brass,6)
  for(const s of side){
    b.rod([x+s*.17,.264,z],[x+s*.194,.264,z],.085,orange,16)
    b.rod([x+s*.194,.264,z],[x+s*.198,.264,z],.015,tar,12)
    for(let j=0;j<3;j++){
      const a=Math.PI*(j*2/3+.5)
      b.profile([-.44,.44].flatMap((u,i)=>[i?.069:.019,i?.019:.069].map((r):[number,number]=>
        [z+r*Math.cos(a+u),.264+r*Math.sin(a+u)])),x+s*.196,.003,tar)
    }
    b.rod([x,.264,z+s*.172],[x,.264,z+s*.194],.084,orange,16)
    b.face([[x-.026,.32],[x+.026,.32],[x+.013,.253],[x-.013,.253]],z+s*.195,.003,tar)
    b.rod([x,.23,z+s*.194],[x,.23,z+s*.2],.014,tar)
  }
}
export const detectorKit={RadMeter:detector,RadNeedle:needle,LeakDrum:drum}

// The strap is rigid at the grip, the loaded satchel trails the hand through the turn.
const bag:Build=b=>{
  b.box(0,-.226,0,.207,.231,.415,canvas,.042)
  b.box(0,-.128,0,.219,.044,.423,oak,.046)
  b.box(0,-.326,0,.217,.046,.422,bark,.049)
  b.box(.108,-.23,0,.045,.138,.153,oak,.011)
  b.box(.118,-.182,0,.049,.047,.158,bark,.009)
  b.box(.146,-.211,0,.014,.054,.032,brass,.003)
  for(const s of side){
    b.pipe(.012,bark,[-.067,-.125,s*.133],[0,.001,s*.071],[.078,-.123,s*.133])
    b.box(0,-.227,s*.133,.218,.246,.046,tire,.011)
    b.box(.112,-.159,s*.133,.018,.048,.058,brass,.006)
    b.box(.124,-.16,s*.133,.016,.022,.031,tire,.004)
    b.box(0,-.219,s*.21,.138,.082,.014,blue,.006)
    b.box(0,-.203,s*.218,.109,.011,.004,ivory)
    b.box(-.022,-.232,s*.218,.065,.009,.004,ivory)
  }
  b.rod([0,0,-.082],[0,0,.082],.019,bark)
}
export const stormKit={TrailBag:bag}

const staff:Build=b=>{
  // A narrow ferrule has its contact point at y=0, even while the shaft tilts.
  b.lathe([0,0,0],[0,1.444,0],[
    [0,0,steel],[.015,.016,tire],[.038,.018,iron],[.049,.013,oak],
    [.224,.016,bark],[.239,.019,pine],[.252,.018,oak],[.600,.021,bark],
    [.608,.027,brass],[.622,.026,tire],[.781,.022,brass],[.793,.023,oak],
    [.919,.025,red],[.941,.025,bark],[.962,.021,iron],[.973,.03,steel],[.994,.04,brass],[1,0,brass],
  ],10)
  for(let i=0;i<8;i++)b.rod([0,.912+i*.026,0],[0,.925+i*.026,0],.026,iron)
  b.pipe(.006,bark,[0,1.231,0],[-.076,1.163,0],[-.081,1.074,0],[-.032,1.042,0],[0,1.093,0])
  b.rod([0,1.382,0],[0,1.382,.036],.032,tar)
  b.rod([0,1.382,.031],[0,1.382,.039],.022,glow)
}
const ridge:Build=b=>{
  b.profile([[-.123,.001],[-.107,.124],[-.08,.152],[-.044,.146],[-.014,.192],
    [.051,.172],[.098,.112],[.112,.001]],.03,.832,rubble,concrete)
  b.box(-.314,.039,-.072,.183,.078,.18,rubble,.027)
  b.box(.387,.046,.07,.136,.092,.168,rubble,.016)
  b.box(.251,.03,-.132,.111,.06,.073,sand,.024)
  b.box(.024,.024,.129,.105,.048,.063,sand,.018)
  b.pipe(.011,oxide,[.274,.132,-.033],[.32,.228,.007],[.426,.246,.007])
  b.pipe(.009,oxide,[-.345,.138,-.018],[-.375,.215,-.023],[-.422,.231,-.048])
}
export const trekKit={TrekkingStaff:staff,RubbleRidge:ridge}
