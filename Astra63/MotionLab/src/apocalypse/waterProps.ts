import {Kit,type Build,tar,tire,iron,steel,tin,bark,oak,pine,brass,ivory,red,orange,blue,jade,canvas} from './kit'

const teal=0x226673, patina=0x367f75, aqua=0x54c7e1, ice=0xb1f4ff, slate=0x353b46
const water=(b:Kit,x:number,y:number,z:number,r:number)=>{
  b.rod([x,y-.009,z],[x,y,z],r,aqua,20)
  b.ring([x,y,z],[x,y+.002,z],r*.686,.003,ice)
  b.rod([x-r*.5,y+.001,z+r*.6],[x-r*.11,y+.001,z+r*.68],.002,ice,6)
}
function droplet(b:Kit,x:number,y:number,z:number,size:number){
  const outline=([[-.89,-.15],[-.68,-.74],[0,-1],[.68,-.74],[.89,-.15],[0,1.45]] as [number,number][])
  b.face(outline.map(([u,v])=>[x+u*size,y+v*size]),z,.003,ivory)
}
function crate(b:Kit,x:number,z:number,w:number,h:number,d:number){
  b.box(x,h*.5,z,w-.036,h-.014,d-.028,bark,.012)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const y=(i+.5)*h/4
      b.box(x,y,z+s*(d*.5-.009),w-.016,h/4-.004,.016,i%2?oak:pine)
      b.box(x+s*(w*.5-.011),y,z,.019,h/4-.004,d-.018,i%2?pine:oak)
    }
    for(const u of [-1,1]){
      b.box(x+s*(w*.5-.022),h*.5,z+u*(d*.5-.018),.052,h,.061,iron,.009)
      for(const y of [.041,h-.041]){
        const X=x+s*(w*.5-.022),Z=z+u*(d*.5+.012)
        b.rod([X,y,Z],[X,y,Z+u*.005],.009,steel,6)
      }
    }
  }
  for(let i=0;i<4;i++) b.box(x,h-.013,z+d*(i-1.5)/4,w,.026,d/4-.003,i%2?pine:oak,.006)
}

// Bail and bucket have the same trunnion origin so each can swing under
// gravity while the hand remains attached to the centre of the grip.
function pail(b:Kit,paint:number){
  b.lathe([0,-.226,0],[0,.055,0],[[0,0,iron],[0,.117,tire],[.035,.119,steel],[.06,.121,paint],
    [.27,.128,steel],[.305,.129,paint],[.84,.15,paint],[.955,.155,tin],[.955,.161,steel],
    [1,.161,tin],[1,.148,iron],[.11,.112,slate],[.11,0,slate]],18)
  for(const s of [-1,1]){
    b.rod([s*.139,0,0],[s*.177,0,0],.027,iron)
    b.rod([s*.173,0,0],[s*.182,0,0],.014,brass,6)
    b.box(0,-.089,s*.141,.092,.092,.011,teal,.004)
    droplet(b,0,-.091,s*.148,.028)
  }
}
export const bucket:Build=b=>pail(b,steel)
export const blueBucket:Build=b=>pail(b,blue)
export const bail:Build=b=>{
  for(const s of [-1,1]){
    b.pipe(.008,iron,[s*.163,0,0],[s*.163,.079,0],[s*.095,.195,0],[s*.045,.199,0])
    b.rod([s*.043,.199,0],[s*.064,.199,0],.023,brass)
  }
  b.rod([-.051,.199,0],[.051,.199,0],.022,bark)
}
export const freeSurface:Build=b=>water(b,0,0,0,.14)
export const pumpBase:Build=b=>{
  const z=.938
  b.box(0,.031,z,.388,.062,.398,slate,.042)
  b.lathe([0,.062,z],[0,1.075,z],[[0,0,tire],[0,.16,iron],[.056,.16,steel],[.066,.12,teal],
    [.15,.098,patina],[.21,.084,teal],[.55,.082,teal],[.58,.112,iron],[.65,.112,patina],
    [.877,.108,teal],[.89,.123,brass],[.92,.123,teal],[.965,.107,iron],[1,.073,tire],[1,0,tire]],16)
  for(const x of [-.104,.104])for(const u of [-.104,.104])
    b.rod([x,.061,z+u],[x,.082,z+u],.019,steel,6)
  for(const y of [.292,.574,.753]) b.rod([0,y,z],[0,y+.019,z],y>.6?.113:.089,brass,14)
  for(const s of [-1,1]){
    b.profile([[z-.1,.983],[z-.143,1.163],[z-.131,1.219],[z-.063,1.219],[z-.019,1.021]],s*.044,.03,teal,iron)
    b.rod([s*.058,1.178,z-.104],[s*.074,1.178,z-.104],.032,brass,8)
  }
  b.rod([-.079,1.178,z-.104],[.079,1.178,z-.104],.018,steel,8)
  b.rod([.082,.962,z],[.368,.962,z],.052,patina,14,.046)
  b.rod([.119,.962,z],[.158,.962,z],.066,iron)
  b.rod([.148,.962,z],[.159,.962,z],.069,brass)
  b.ring([.368,.76,z],[.368,.992,z],.045,.025,teal)
  b.ring([.368,.76,z],[.368,.79,z],.054,.036,brass)
  b.rod([.368,.984,z],[.368,1.007,z],.041,iron)
  crate(b,.368,z,.366,.298,.371)
  for(const s of [-1,1]){
    b.rod([s*.083,.862,z],[s*.117,.862,z],.046,ivory,14)
    b.rod([s*.116,.862,z],[s*.12,.862,z],.029,blue,14)
  }
}
export const pumpHandle:Build=b=>{
  b.profile([[-.477,-.019],[-.423,-.039],[-.165,.002],[-.023,-.031],[.127,-.026],
    [.127,.025],[0,.031],[-.173,.054],[-.475,.019]],0,.048,red,iron)
  b.rod([-.202,0,-.469],[.202,0,-.469],.02,steel)
  for(const s of [-1,1]){
    b.rod([s*.038,0,-.469],[s*.171,0,-.469],.026,bark)
    b.rod([s*.175,0,-.469],[s*.202,0,-.469],.031,brass,10)
  }
  b.rod([-.04,0,.104],[.04,0,.104],.024,brass,10)
}
export const pumpPiston:Build=b=>{
  b.rod([0,-.221,0],[0,0,0],.018,tin)
  b.rod([0,-.059,0],[0,-.025,0],.027,steel)
}
export function flow(length:number,r=.01):Build{
  return b=>{
    b.rod([0,0,0],[0,-length,0],r,aqua,9,r*.78)
    b.rod([-r*.72,0,r*.61],[-r*.57,-length,r*.44],r*.22,ice,6)
  }
}
export const well:Build=b=>{
  const x=.073,z=.705
  b.ring([x,0,z],[x,.414,z],.337,.076,iron,14)
  b.rod([x,.042,z],[x,.047,z],.264,teal,16)
  for(const y of [0,.366]) b.ring([x,y,z],[x,y+.049,z],.357,.096,steel,14)
  for(const y of [.079,.31]) b.ring([x,y,z],[x,y+.032,z],.346,.03,tire,14)
  // Slats and iron feet either side of an open shaft.
  for(const s of [-1,1]){
    const X=x+s*.287
    b.box(X,.912,.655,.091,1.057,.134,oak,.009)
    b.box(X,.535,.655,.098,.241,.146,iron,.015)
    b.box(X,1.378,.655,.101,.16,.152,iron,.009)
    b.rod([X-s*.062,1.402,.655],[X+s*.061,1.402,.655],.069,brass)
    b.box(X,1.465,.655,.112,.029,.156,bark,.013)
    for(const y of [.456,.609,1.335])
      b.rod([X,y,.587],[X,y,.57],.018,steel,6)
  }
  b.pipe(.019,iron,[.36,1.031,.598],[.36,1.031,.513],[.36,1.258,.513],[.36,1.258,.598])
  b.rod([.36,1.066,.513],[.36,1.222,.513],.025,red)
}
export const crank:Build=b=>{
  b.rod([-.394,0,0],[.361,0,0],.027,steel)
  b.rod([-.198,0,0],[.198,0,0],.044,oak,16)
  for(const x of [-.168,.168]) b.rod([x-.018,0,0],[x+.018,0,0],.1,iron,14)
  for(let i=-10;i<=10;i++) b.rod([i*.012-.0056,0,0],[i*.012+.0056,0,0],.049,i%2?pine:ivory,16)
  b.profile([[-.026,-.018],[.026,-.018],[.023,.166],[.016,.185],[-.018,.185],[-.023,.162]],
    -.374,.031,red,iron)
  b.rod([-.374,.161,0],[-.516,.161,0],.02,steel)
  b.rod([-.396,.161,0],[-.506,.161,0],.027,bark,12)
  b.rod([-.507,.161,0],[-.518,.161,0],.029,brass)
}
export const cord=(i:number):Build=>b=>b.rod([0,0,0],[0,-.258,0],.009+i*.0005,pine,8)
export const wellPail:Build=b=>{
  pail(b,oak);bail(b)
  b.ring([-.014,.211,0],[.014,.211,0],.034,.009,iron)
  water(b,0,.015,0,.147)
}

export const rainTank:Build=b=>{
  const x=.327,z=.964
  for(const s of [-1,1]){
    b.box(x+s*.22,.199,z,.084,.398,.49,bark,.019)
    b.box(x+s*.22,.052,z,.093,.07,.526,iron,.014)
  }
  b.box(x,.37,z,.677,.054,.66,oak,.014)
  b.lathe([x,.394,z],[x,1.398,z],[[0,0,tar],[0,.283,teal],[.04,.306,blue],
    [.058,.307,teal],[.086,.296,blue],[.87,.296,blue],[.918,.305,teal],
    [.958,.305,blue],[.971,.294,iron],[.973,.311,tire],[1,.311,iron],[1,0,iron]],20)
  for(const y of [.41,.635,1.075,1.305]) b.ring([x,y,z],[x,y+.043,z],.314,.032,steel,20)
  b.rod([x-.16,1.384,z],[x-.16,1.431,z],.054,brass,10)
  for(const s of [-1,1]){
    b.pipe(.022,tire,[x+s*.304,1.304,z],[x+s*.386,1.26,z],[x+s*.386,1.16,z],[x+s*.304,1.125,z])
    b.box(x,.875,z+s*.295,.192,.183,.013,teal,.003)
    droplet(b,x,.869,z+s*.302,.051)
  }
  // A short goose-neck leaves a clear line of sight to the mug.
  b.pipe(.024,brass,[.236,.93,.746],[.236,.93,.59],[.143,.93,.53])
  b.rod([.236,.93,.712],[.236,.93,.627],.061,iron)
  b.rod([.236,.93,.646],[.236,.93,.625],.063,brass,8)
  b.rod([.143,.93,.549],[0,.93,.49],.026,brass)
  b.ring([0,.786,.49],[0,.948,.49],.029,.014,brass)
  b.ring([0,.786,.49],[0,.815,.49],.034,.019,iron)
  b.rod([.143,.93,.536],[.143,.93,.432],.019,iron)
}
export const tapHandle:Build=b=>{
  b.rod([0,0,-.021],[0,0,.025],.042,iron)
  b.box(.066,0,0,.213,.038,.033,red,.013)
  b.rod([.122,0,.02],[.122,0,-.101],.024,red)
  b.rod([.122,0,-.101],[.122,0,-.112],.023,brass,8)
  b.rod([0,0,-.033],[0,0,-.016],.021,steel,6)
}
export const mug:Build=b=>{
  b.lathe([0,-.069,0],[0,.068,0],[[0,0,iron],[0,.07,teal],[.055,.072,ivory],[.9,.078,ivory],
    [.92,.081,blue],[1,.081,tire],[1,.074,tin],[.106,.066,slate],[.106,0,slate]],16)
  b.pipe(.011,blue,[-.064,.044,0],[-.124,.044,0],[-.132,.03,0],[-.132,-.029,0],[-.118,-.041,0],[-.064,-.041,0])
  for(const s of [-1,1]){
    b.box(0,.001,s*.074,.056,.068,.005,red)
    b.box(0,0,s*.077,.039,.012,.002,ivory)
  }
}
export const mugWater:Build=b=>water(b,0,0,0,.068)
export const cupStand:Build=b=>crate(b,.171,.513,.396,.727,.34)

const jerrycan:Build=b=>{
  b.box(0,-.006,0,.306,.335,.174,blue,.024,teal)
  b.box(0,-.174,0,.318,.019,.181,tire,.025)
  b.box(0,.157,0,.304,.018,.177,steel,.021)
  for(const s of [-1,1]){
    const z=s*.089
    for(const j of [-1,1])b.pipe(.012,blue,[j*.114,.122,z],[j*.036,.042,z],
      [j*.036,-.05,z],[j*.114,-.131,z])
    b.box(0,-.01,z,.109,.102,.011,blue,.004)
    droplet(b,0,-.018,z+s*.007,.035)
    b.rod([.139,-.096,s*.061],[.183,-.096,s*.061],.016,steel)
  }
  b.rod([.183,-.096,-.072],[.183,-.096,.072],.02,tire)
  b.pipe(.019,iron,[-.126,.151,0],[-.126,.222,0],[-.107,.248,0],[.042,.248,0],[.064,.223,0],[.064,.15,0])
  b.rod([-.109,.248,0],[.044,.248,0],.022,tire)
  b.pipe(.023,blue,[.114,.142,0],[.114,.176,0],[.161,.19,0])
  b.ring([.15,.187,0],[.203,.203,0],.031,.017,brass)
  b.ring([.186,.198,0],[.205,.204,0],.034,.019,iron)
}

export const sealedCan:Build=b=>{
  jerrycan(b)
  b.rod([.184,.198,0],[.214,.207,0],.036,red,10)
}
export const pouringCan:Build=b=>{
  jerrycan(b)
  // Offset top bar and heel strap leave room for both wrists when tipped.
  b.pipe(.018,iron,[-.127,.134,-.082],[-.127,.178,-.161],[.108,.178,-.161],[.108,.134,-.082])
  b.rod([-.108,.178,-.161],[.097,.178,-.161],.022,tire)
  b.pipe(.014,iron,[-.14,-.124,-.08],[-.14,-.14,-.142],[.003,-.14,-.142],[.003,-.124,-.08])
  b.rod([-.128,-.14,-.142],[-.012,-.14,-.142],.015,tire)
}

export const canteen:Build=b=>{
  b.lathe([0,-.14,0],[0,.124,0],[[0,0,iron],[0,.059,iron],[.06,.072,canvas],[.62,.072,canvas],
    [.73,.071,oak],[.835,.05,tin],[.845,.032,steel],[1,.027,tar],[1,0,tar]],14)
  for(const y of [-.091,.006]) b.rod([0,y,0],[0,y+.024,0],.074,blue,14)
  b.rod([0,.121,0],[0,.139,0],.032,orange)
  b.rod([0,.136,0],[0,.202,0],.013,tin)
  b.rod([0,.185,0],[0,.222,0],.019,slate)
  b.ring([0,.216,0],[0,.223,0],.015,.006,jade)
  b.pipe(.011,bark,[-.055,-.076,0],[-.106,-.075,0],[-.106,.039,0],[-.059,.052,0])
  droplet(b,0,-.031,.073,.021)
}

export const filterRack:Build=b=>{
  const x=0,z=.529
  b.box(0,.029,z,.847,.058,.344,iron,.038)
  b.box(0,.674,z,.811,.057,.353,steel,.026)
  for(const s of [-1,1]){
    b.box(s*.341,.36,z+.083,.077,.662,.087,teal,.017)
    b.rod([s*.292,.384,z+.097],[0,.654,z+.097],.022,iron)
    b.rod([s*.294,.701,z],[s*.294,.76,z],.082,iron,12)
    b.ring([s*.294,.758,z],[s*.294,.778,z],.083,.017,s===1?jade:red)
  }
  b.box(.147,.953,z+.128,.116,.515,.064,teal,.017)
  b.box(.071,1.201,z,.423,.134,.26,iron,.034)
  b.rod([x,1.119,z],[x,1.189,z],.087,brass,12)
  const tank=.15
  b.rod([tank,1.237,z],[tank,1.53,z],.115,blue,16)
  for(const y of [1.273,1.502]) b.rod([tank,y,z],[tank,y+.032,z],.124,tire,16)
  for(const s of [-1,1]){
    b.box(tank,1.396,z+s*.115,.084,.115,.012,teal,.005)
    droplet(b,tank,1.379,z+s*.122,.034)
  }
  b.pipe(.022,brass,[-.108,1.192,z],[-.209,1.192,z],[-.209,.758,z+.086])
  b.pipe(.019,tire,[.102,1.234,z],[.198,1.234,z],[.198,.748,z+.078])
  for(const s of [-1,1]){
    b.box(s*.096,1.197,z-.13,.026,.063,.016,tire,.003)
    b.box(s*.096,1.2,z-.14,.013,.036,.004,s===1?jade:orange)
  }
}
export function cartridge(color:number):Build{
  return b=>{
    b.rod([0,-.117,0],[0,.117,0],.055,ivory,14)
    for(const y of [-.117,.076])b.rod([0,y,0],[0,y+.04,0],.058,color,14)
    b.rod([0,.116,0],[0,.136,0],.038,steel)
    for(const s of [-1,1]){
      b.box(0,.008,s*.055,.039,.103,.005,color)
      b.box(0,.033,s*.059,.02,.021,.004,ivory)
    }
    b.rod([0,-.109,0],[0,-.099,0],.059,iron)
    b.rod([0,.08,0],[0,.09,0],.059,iron)
  }
}
