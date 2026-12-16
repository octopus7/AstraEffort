// Painted public art. Local coordinates in metres, +Z toward the viewer.
// Read the oval sections from hem to shoulder. A stripe follows the same
// seam even when a knee strides forward or a flared coat trails behind.
const paint=c=>[c,'paint'],stone=c=>[c,'stone'],metal=c=>[c,'metal']
const dark=paint(0x20202a),hair=paint(0x30252a),ivory=paint(0xffedce)
const peach=paint(0xe1a271),rose=paint(0xc36950),gold=metal(0xe9b369)
const pi=Math.PI
function cut({facet},color,rows,n=16,stripe){
 let last
 for(const [y,x,z,w,d] of rows){
  const ring=Array.from({length:n},(_,i)=>{
   const a=2*pi*i/n
   return [x+Math.sin(a)*w*.5,y,z+Math.cos(a)*d*.5]
  })
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   if(last){
    const c=stripe&&i%3===0?stripe:color
    facet(c,last[i],last[j],ring[j])
    facet(c,last[i],ring[j],ring[i])
   }else facet(color,[x,y,z],ring[j],ring[i])
   if(y===rows.at(-1)[0])facet(color,[x,y,z],ring[i],ring[j])
  }
  last=ring
 }
}
function seam({rod},color,w,...path){
 for(let i=1;i<path.length;i++)rod(color,path[i-1],path[i],w)
}
function hand({ellipsoid:e},x,y,z,r,side){
 e(peach,x,y,z,r,r*1.2,r*.92)
 for(let i=-1;i<=1;i++)e(peach,x+r*i*.239,y-r*.296,z+r*.24,r*.37,r*.69,r*.43)
 e(peach,x+side*r*.369,y+.014,z+r*.19,r*.48,r*.74,r*.48,0,0,side*.54)
}
function steps({box},w,d,h){
 box(stone(0x292c33),0,h*.43,0,w-.09,h*.86,d-.09)
 box(stone(0x1c232d),0,h*.9,0,w,h*.2,d)
 box(metal(0xb49c6a),0,h*.45,d/2-.034,w*.158,h*.43,.026)
}
function jacket({facet,ellipsoid:e},x,y,z,w,h,lapel,tie){
 const point=(u,v,t)=>[x+u*w,y+v*h,z+t]
 const waist=point(0,-1,0)
 for(const side of [-1,1]){
  const p=(u,v,t=0)=>point(side*u,v,t)
  facet(ivory,p(0,0,-.036),p(.22,0,-.034),waist)
  facet(lapel,p(.219,0,-.019),p(.374,-.248,-.043),p(.142,-.412,.01))
  facet(lapel,p(.206,0,-.014),p(.304,-.38,-.009),waist)
  facet(lapel,p(.304,-.38,-.009),p(.424,-.407,-.042),waist)
  facet(ivory,p(.191,.03,-.006),p(0,-.077,.016),p(.108,-.34,.018))
 }
 if(tie){
  const a=point(0,-.157,.04),b=point(-.05,-.78,.034),c=point(.05,-.78,.034)
  facet(tie,a,b,c);facet(tie,b,c,point(0,-1.02,.016))
  e(tie,x,y-.091*h,z+.018,w*.122,.096,.073)
 }
}

// IDIS. The brisk walk and belongings follow the local press description.
export function traveler(kit){
 const {box,ellipsoid:e,rod,ring}=kit
 const green=paint(0x85bc31),trim=paint(0xbade54),blue=paint(0x146994),edge=paint(0x153b62)
 const leather=paint(0x722d22),line=paint(0xc8c2a9)
 steps(kit,2.47,1.34,.22)
 // Long striped trousers. The heel of the rear shoe lifts off the plinth.
 for(const s of [-1,1]){
  cut(kit,paint(0x282838),[
   [.514,s*.83,s*.274,.328,.34],[.64,s*.8,s*.259,.278,.288],
   [1.25,s*.472+.055,s*.159+.032,.257,.277],[1.37,s*.435+.048,s*.15+.027,.285,.289],
   [2.066,s*.162,-.009,.332,.351]
  ],30,line)
  const back=s<0
  const x=s*.83+.064,z=s*.274+.06
  e(dark,x,.29+(back?.042:0),z,.416,.142,.74,1.04,back?.268:0)
  e(leather,x,.386+(back?.047:0),z,.393,.269,.725,1.04,back?.26:0)
  e(leather,x-.104,.48,z-.068,.34,.245,.391,1.04,.21)
  for(let i=0;i<3;i++)box(gold,x+i*.042,.53-i*.011,z+i*.022,.202,.018,.024,1.04)
 }
 // The coat sweeps out on the trailing side.
 cut(kit,green,[[1.796,-.115,-.046,.94,.534],[2.16,-.045,0,.76,.475],
  [2.58,.027,.052,.65,.433],[2.965,.064,.062,.715,.481],
  [3.117,.074,.042,.662,.404],[3.184,.076,.05,.298,.26]],20)
 rod(peach,[.08,3.09,.04],[.092,3.441,.073],.208,.173)
 e(ivory,.07,3.15,.059,.351,.128,.345)
 jacket(kit,.071,3.132,.311,.721,.657,trim,paint(0xcb4422))
 seam(kit,paint(0x537c23),.021,[.07,2.51,.302],[-.032,2.154,.252],[-.099,1.799,.229])
 for(let i=0;i<3;i++)e(gold,.062-.038*i,2.469-.152*i,.295-.017*i,.046,.047,.036)
 for(const s of [-1,1])box(trim,s*.264-.04,2.139,.194,.203,.047,.047,s*.41,0,s*.08)
 // Shoulder strap, camera, raised arm and free arm with a blue travel bag.
 const shoulder=[-.236,3.019,.12],elbow=[-.473,2.557,.316],wrist=[-.211,2.785,.527]
 e(green,...shoulder,.296,.319,.306)
 rod(green,shoulder,elbow,.282,.214);e(green,...elbow,.226,.226,.226)
 rod(green,elbow,wrist,.216,.187)
 rod(ivory,wrist,[-.176,2.825,.553],.19,.184)
 hand(kit,-.128,2.844,.575,.18,-1)
 seam(kit,leather,.039,[-.13,3.118,.156],[-.134,2.847,.435],[.07,2.833,.486],[.265,3.087,.175])
 box(dark,.055,2.822,.513,.326,.228,.159,0,-.086)
 box(metal(0x92958c),.055,2.897,.511,.342,.056,.167)
 box(dark,.114,2.941,.511,.104,.053,.082)
 rod(dark,[.055,2.8,.578],[.055,2.8,.706],.175,.147)
 ring(metal(0xbdbbbe),[.055,2.8,.71],.071,.071,.018)
 e(metal(0x29455e),.055,2.8,.706,.116,.041,.116,0,pi/2)
 e(green,.372,3.004,.021,.295,.308,.309)
 rod(green,[.37,3.018,.016],[.57,2.61,-.085],.267,.233)
 e(green,.57,2.611,-.085,.237,.255,.223)
 rod(green,[.57,2.61,-.085],[.734,2.191,-.123],.246,.183)
 rod(ivory,[.731,2.216,-.123],[.757,2.144,-.132],.187,.176)
 hand(kit,.767,2.084,-.127,.19,1)
 ring(edge,[.767,1.988,-.126],.116,.124,.037)
 box(blue,.781,1.681,-.122,.494,.515,.274,-.11,0,.069)
 e(blue,.765,1.91,-.126,.492,.176,.27)
 box(edge,.793,1.439,-.12,.51,.064,.277,-.11)
 box(edge,.765,1.691,.024,.377,.237,.043,-.11,0,.07)
 box(blue,.764,1.687,.052,.352,.212,.032,-.11,0,.07)
 box(gold,.758,1.78,.07,.079,.036,.018,-.11)
 // Chin tilted into the sky, cheeks, round glasses and a side part.
 e(peach,.107,3.567,.096,.484,.659,.492,.28,-.19,-.171)
 e(hair,.075,3.774,.029,.531,.45,.525,.31,-.211,-.235)
 e(hair,.079,3.634,-.049,.504,.504,.338)
 e(hair,-.027,3.816,.231,.305,.18,.164,.37,0,.354)
 for(const s of [-1,1]){
  const x=.159+s*.102
  e(peach,.092+s*.23,3.539,.073,.103,.155,.112)
  ring(dark,[x,3.613,.355-s*.021],.091,.083,.018,.21,-.178)
  e(hair,x,3.615,.334-s*.022,.025,.047,.027)
  rod(dark,[x+s*.081,3.612,.337-s*.019],[.092+s*.223,3.57,.105],.018)
 }
 e(peach,.173,3.548,.352,.09,.102,.104)
 seam(kit,rose,.017,[.084,3.449,.321],[.149,3.422,.329],[.224,3.458,.295])
}

// Hancom: Kim Won-geun, Start.
// Both faces look forward. The hair, hands and silhouettes differ.
function portrait(kit,x,y,bob){
 const {ellipsoid:e,rod}=kit
 const ink=paint(0x211e21)
 const w=bob?.53:.572
 rod(peach,[x,y-.465,0],[x,y-.167,.015],.231,.21)
 if(bob){
  e(ink,x,y+.012,-.115,.698,.716,.576)
  for(const s of [-1,1]){
   e(ink,x+s*.26,y-.041,.019,.16,.537,.45,0,.02,s*.082)
   e(ink,x+s*.235,y-.221,.044,.202,.173,.414,0,-.06)
  }
 }
 cut(kit,peach,[
  [y-.339,x,.072,.214,.239],[y-.302,x,.053,.349,.352],
  [y-.173,x,.03,.493,.45],[y-.031,x,.024,w,.486],
  [y+.192,x,.012,w*.981,.476],[y+.297,x,0,w*.79,.395]
 ],20)
 e(ink,x,y+.264,-.016,w+.068,.315,.568)
 e(ink,x,y+.124,-.097,w+.058,.471,.434)
 if(bob){
  e(ink,x-.115,y+.206,.182,.355,.151,.176,.23,.02,.282)
  e(ink,x+.148,y+.216,.178,.283,.139,.175,-.36,.02,-.271)
 }else{
  e(ink,x-.04,y+.244,.15,.455,.217,.206,.12,.009,.094)
  for(let i=0;i<4;i++)e(hair,x-.164+i*.089,y+.256+i*.011,.224,.164,.075,.076,.12,0,.38)
 }
 for(const side of [-1,1]){
  const u=x+side*.107
  if(!bob){
   e(ink,x+side*.257,y+.092,.072,.055,.211,.119,side*.137,0,side*.11)
   e(peach,x+side*.281,y-.043,.02,.096,.137,.082)
  }
  e(ink,u,y+.018,.251,.029,.046,.021,side*.345)
  e(ink,u,y+.079,.239,.089,.016,.024,side*.345,0,-.026*side)
 }
 e(peach,x,y-.054,.269,.079,.134,.082,.04)
 e(bob?paint(0xb04236):rose,x,y-.181,.253,.067,.041,.019)
 e(ink,x,y-.181,.262,.033,.024,.013)
}
export function startPair(kit){
 const {box,ellipsoid:e,rod,facet}=kit
 const blue=paint(0x308eae),hem=paint(0x23718d),lapel=paint(0x5aacc4)
 const skirt=paint(0x348051),silk=paint(0x71af43),red=paint(0xc83932)
 const man=-.687,woman=.68
 // Raised lawn, kept clear along its centre for shoes and their shadows.
 box(stone(0x6d6a66),0,.063,0,3.25,.126,1.5)
 box(stone(0x99948a),0,.122,0,3.21,.044,1.46)
 box(stone(0x486039),0,.158,0,3.128,.053,1.392)
 for(let i=0;i<19;i++){
  const t=i*1.279
  e(stone(i%2?0x507036:0x61764a),-1.394+i*.157,.173,-.521+.039*Math.sin(t),.301,.179+.067*Math.cos(t),.281)
 }
 // Broad square shoulders and trouser creases on the blue suit.
 for(const s of [-1,1]){
  const x=man+s*.224
  e(dark,x,.234,.083,.309,.109,.5,s*.104)
  e(paint(0x48322d),x,.306,.088,.305,.18,.479,s*.104)
  e(hair,x,.369,.02,.269,.17,.34,s*.104,.144)
  cut(kit,blue,[[.355,x,0,.36,.317],[.467,x,0,.356,.302],
   [.938,x,.015,.34,.329],[1.138,x,.017,.367,.377],
   [1.581,man+s*.178,0,.421,.393]],16)
  seam(kit,lapel,.011,[x,.395,.16],[x,.927,.183],[x,1.139,.208],[man+s*.18,1.545,.198])
  const arm=man+s*.47
  e(blue,arm,2.466,-.004,.292,.29,.386)
  rod(blue,[arm,2.476,0],[arm+s*.089,2.062,-.033],.297,.245)
  e(blue,arm+s*.089,2.066,-.033,.248,.225,.256)
  rod(blue,[arm+s*.089,2.068,-.033],[arm+s*.096,1.647,.062],.244,.211)
  rod(ivory,[arm+s*.096,1.659,.063],[arm+s*.096,1.584,.074],.188,.19)
  hand(kit,arm+s*.096,1.508,.08,.172,-s)
 }
 cut(kit,blue,[[1.435,man,0,.977,.521],[1.634,man,-.005,.964,.516],
  [1.971,man,.003,.932,.509],[2.351,man,.006,1.008,.541],
  [2.532,man,0,1.042,.523],[2.618,man,0,.762,.426],[2.667,man,0,.413,.303]],20)
 e(ivory,man,2.639,.027,.405,.14,.315)
 jacket(kit,man,2.605,.284,.993,.672,lapel,skirt)
 rod(hem,[man,1.456,.263],[man,1.964,.264],.014)
 for(let i=0;i<3;i++)e(hem,man+.013,1.954-i*.161,.266,.046,.046,.029)
 for(const s of [-1,1])box(hem,man+s*.306,1.765,.198,.229,.046,.026,s*.425)
 box(ivory,man+.281,2.274,.231,.158,.059,.033,.29)
 box(lapel,man+.281,2.239,.225,.212,.047,.046,.29)
 // Document folio seen edge-on next to the man's hand.
 box(paint(0x80432d),man+.541,1.456,.237,.122,.501,.489,-.058,.126,-.038)
 box(paint(0xd39756),man+.612,1.478,.239,.017,.457,.448,-.058,.126,-.038)
 box(paint(0x5b2d24),man+.621,1.502,.251,.025,.08,.483,-.058,.126,-.038)
 portrait(kit,man,3.078,false)

 // The narrower shoulders and hem are offset by the hand on the scarf.
 for(const s of [-1,1]){
  const x=woman+.12*s
  rod(peach,[x,.339,0],[woman+s*.157,1.167,0],.113,.199)
  e(peach,x+.022*s,.764,.003,.182,.476,.208)
  e(dark,x,.246,.078,.222,.121,.418,s*.057)
  e(paint(0x6d2824),x,.296,.051,.219,.155,.401,s*.057,.181)
  box(dark,x,.236,-.081,.149,.103,.131)
 }
 cut(kit,skirt,[[.989,woman,-.006,.74,.414],[1.107,woman,-.003,.776,.432],
  [1.481,woman,.012,.772,.458],[1.733,woman,0,.593,.388]],18)
 cut(kit,red,[[1.554,woman,.002,.727,.441],[1.79,woman,.003,.611,.374],
  [2.103,woman,.029,.756,.434],[2.291,woman,.007,.758,.451],
  [2.387,woman,0,.602,.359],[2.422,woman,0,.328,.241]],18)
 for(let i=0;i<5;i++)e(ivory,woman,2.189-.125*i,.244-.011*i,.029,.029,.025)
 // Her left sleeve hangs down, her right crosses the front of the torso.
 for(const s of [-1,1]){
  const shoulder=[woman+s*.346,2.251,0]
  const elbow=[woman+s*.439,1.858,s<0?.169:.035]
  const wrist=s<0?[woman-.169,2.148,.314]:[woman+.448,1.516,.099]
  e(red,...shoulder,.256,.249,.292)
  rod(red,shoulder,elbow,.247,.197);e(red,...elbow,.199,.22,.208)
  rod(red,elbow,wrist,.207,.164)
  e(paint(0x9e2a28),...wrist,.187,.147,.173)
 }
 hand(kit,woman+.451,1.409,.131,.151,-1)
 portrait(kit,woman,2.731,true)
 e(silk,woman,2.398,.043,.463,.143,.422,0,.099,-.083)
 e(skirt,woman-.065,2.334,.214,.182,.134,.128,0,.119,.272)
 facet(silk,[woman-.123,2.358,.267],[woman+.029,2.342,.275],[woman+.18,1.934,.257])
 facet(silk,[woman-.107,2.368,.254],[woman+.066,2.306,.291],[woman-.171,1.832,.286])
 hand(kit,woman-.108,2.239,.326,.162,1)
}
