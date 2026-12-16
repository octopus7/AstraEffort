// The Man, Pangyo.
// Dimensions, panel seams and the schematic coastlines are approximations.
export function globe({box,ellipsoid,rod,ring,facet}){
 const silver=[0xdce3e5,'metal'],bright=[0xf5f6ed,'metal']
 const steel=[0x9caeb9,'metal'],joint=[0x536672,'metal'],seam=[0x273c4b,'metal']
 const stone=[0x969491,'stone'],granite=[0x666865,'stone'],pale=[0xc3beb2,'stone']
 const half=Math.PI/2
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 const shift=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
 const bead=(c,p,d)=>ellipsoid(c,...p,d,d,d)

 // A low circular seat with a recessed shadow joint and a flush information panel.
 rod(granite,[0,.005,0],[0,.095,0],4.58,4.54)
 rod(stone,[0,.095,0],[0,.185,0],4.36)
 rod(pale,[0,.185,0],[0,.244,0],4.47,4.42)
 ring(steel,[0,.245,0],1.91,1.91,.026,0,half)
 ring(granite,[0,.245,0],1.81,1.81,.012,0,half)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  rod(stone,[1.91*Math.sin(a),.245,1.91*Math.cos(a)],[2.18*Math.sin(a),.245,2.18*Math.cos(a)],.012)
 }
 box(steel,.25,.28,1.88,.75,.05,.32,0,.12)
 box(seam,.25,.316,1.881,.695,.025,.271,0,.12)
 for(const side of [-1,1])bead(bright,[.25+side*.309,.332,1.88],.027)

 // Bearings on the outer face of each joint, with recessed hubs.
 function bearing(p,r,side){
  bead(joint,p,2*r)
  const out=t=>shift(p,side*r*t,0,0)
  rod(silver,out(.38),out(.93),r*1.85,r*1.68)
  rod(seam,out(.93),out(.985),r*1.4)
  rod(bright,out(.985),out(1.08),r*1.1,r*.97)
  rod(steel,out(1.08),out(1.12),r*.49)
 }
 function casing(a,b,w,v,side){
  const axis=t=>lerp(a,b,t)
  rod(joint,a,b,w*.69,v*.74)
  rod(steel,axis(.12),axis(.21),w*.85,w)
  rod(silver,axis(.21),axis(.62),w,v*1.12)
  rod(bright,axis(.64),axis(.76),v*1.1,v)
  rod(steel,axis(.77),axis(.87),v*.96,v*.81)
  const offset=(t,k)=>shift(axis(t),side*(w+(v-w)*t)*k,0,0)
  rod(steel,offset(.09,.42),offset(.84,.42),.066)
  rod(bright,offset(.17,.42),offset(.51,.42),.117,.097)
 }
 // One knee on the plinth. The opposite sole and the folded foot both
 // support weight, so the silhouette also reads from the sides and rear.
 const hip=[0,1.86,-.38]
 ellipsoid(steel,...hip,1.09,.63,.77)
 rod(joint,[-.41,1.85,-.38],[.41,1.85,-.38],.47)
 for(const side of [-1,1]){
  const planted=side<0
  const socket=shift(hip,.33*side,0,0)
  const knee=planted?[-.66,1.86,.93]:[.59,.548,.028]
  const ankle=planted?[-.65,.556,1.15]:[.63,.55,-1.32]
  bearing(socket,.308,side)
  casing(socket,knee,.661,.512,side)
  bearing(knee,.298,side)
  casing(knee,ankle,.511,.318,side)
  bearing(ankle,.188,side)
  ellipsoid(bright,...shift(knee,0,.011,.209),.423,.439,.244)
  if(planted){
   box(joint,-.65,.292,1.36,.5,.095,.81,-.08)
   ellipsoid(silver,-.65,.416,1.39,.51,.32,.91)
   ellipsoid(steel,-.65,.492,1.203,.469,.344,.521)
   for(let j=0;j<3;j++)box(silver,-.66,.508-j*.021,1.47+j*.097,.41,.089,.079,-.08,.22)
  }else{
   ellipsoid(steel,.63,.606,-1.48,.478,.731,.311,0,-.19)
   ellipsoid(silver,.63,.387,-1.381,.467,.279,.532)
   for(let j=0;j<3;j++)box(joint,.63,.394+.152*j,-1.589-j*.023,.333,.068,.059,0,-.19)
  }
 }

 // A tall silver cabinet with bright corner returns and a ribbed waist.
 rod(joint,[0,1.94,-.363],[0,2.49,-.251],.605,.813)
 for(let i=0;i<3;i++)ring(silver,[0,2.038+i*.112,-.33+i*.021],.448,.37,.066,0,half+.17)
 box(steel,0,2.929,-.23,1.146,1.322,.752,0,.16)
 box(silver,0,2.88,.154,1.07,1.264,.072,0,.16)
 box(bright,0,3.579,-.129,1.186,.08,.786,0,.16)
 box(joint,0,2.27,-.34,1.095,.057,.724,0,.16)
 for(const side of [-1,1]){
  box(bright,.537*side,2.877,.159,.058,1.307,.101,0,.16)
  box(silver,.587*side,2.801,-.238,.074,1.017,.676,0,.16)
  for(let j=0;j<5;j++)box(joint,.63*side,2.508+j*.078,-.297+.012*j,.022,.026,.37,0,.16)
  for(const y of [2.35,3.41])bead(steel,[.456*side,y,.201+.16*(y-2.88)],.055)
 }
 rod(joint,[0,3.39,-.124],[0,3.912,.009],.374,.316)
 for(let i=0;i<3;i++)ring(silver,[0,3.592+i*.093,-.08+i*.026],.214,.193,.05,0,half+.13)
 // A box monitor, inset dark glass and a fine raised bezel.
 box(silver,0,4.112,-.011,.754,.681,.671,0,-.101)
 box(steel,0,4.132,.327,.759,.664,.074,0,-.101)
 box(bright,0,4.14,.37,.709,.613,.03,0,-.101)
 box([0x0b1c25,'paint'],0,4.144,.39,.639,.55,.021,0,-.101)
 box(steel,0,4.404,.422,.62,.014,.01,0,-.101)
 for(const side of [-1,1]){
  rod(joint,[side*.376,4.073,0],[side*.398,4.073,0],.237)
  rod(bright,[side*.398,4.073,0],[side*.429,4.073,0],.192)
  for(let k=0;k<4;k++)box(steel,side*.38,4.25+.039*k,-.091,.013,.014,.224,0,-.101)
 }

 const centre=[0,6.061,.21],radius=1.307
 for(const side of [-1,1]){
  const shoulder=[.748*side,3.354,-.125]
  const elbow=[2.185*side,3.492,.072]
  const wrist=[1.023*side,5.031,.276]
  bearing(shoulder,.293,side)
  casing(shoulder,elbow,.437,.353,side)
  box(silver,1.47*side,3.423,-.025,1.022,.373,.382,-.134*side,0,.095*side)
  rod(bright,[1.002*side,3.195,.027],[2.104*side,3.294,.167],.061)
  bearing(elbow,.226,side)
  casing(elbow,wrist,.404,.277,side)
  bearing(wrist,.157,side)
  ellipsoid(bright,1.065*side,5.192,.274,.252,.457,.451,0,0,-.543*side)
  // Bend each finger to the sphere instead of leaving flat mitts.
  const onGlobe=(y,z)=>[side*Math.sqrt((radius+.048)**2-(y-centre[1])**2-(z-centre[2])**2),y,z]
  for(let i=0;i<4;i++){
   const z=.062+i*.113
   const a=onGlobe(5.251,z),b=onGlobe(5.434,z),c=onGlobe(5.612-.041*Math.abs(i-1),z)
   rod(silver,a,b,.105,.097)
   bead(steel,b,.106)
   rod(bright,b,c,.092,.073)
   bead(silver,c,.079)
  }
  rod(silver,[1.029*side,5.096,.395],onGlobe(5.275,.568),.14,.117)
  rod(bright,onGlobe(5.275,.568),onGlobe(5.407,.63),.114,.094)
 }

 // Blue enamel with raised gold plates. Each strip follows a coastline
 // from one latitude to the next, with the Korean peninsula near the front.
 ellipsoid([0x0463a6,'paint'],...centre,radius*2,radius*2,radius*2)
 const gold=[0xf1bf55,'metal']
 function at(lon,lat){
  const u=(lon-108)*Math.PI/180,v=lat*Math.PI/180,r=radius+.046
  return shift(centre,r*Math.cos(v)*Math.sin(u),r*Math.sin(v),r*Math.cos(v)*Math.cos(u))
 }
 function land(rows){
  let previous
  for(const [lat,west,east] of rows){
   const a=at(west,lat),b=at(east,lat)
   if(previous){
    const [c,d]=previous
    facet(gold,c,a,d)
    facet(gold,d,a,b)
   }
   previous=[a,b]
  }
 }
 // Eurasia, including peninsulas and the Japanese archipelago.
 land([[72,52,68],[65,40,70],[54,36,62],[42,39,59],[31,49,60],[24,55,59]])
 land([[75,68,93],[63,70,87],[54,62,84],[42,59,80],[31,60,79],[24,66,78],[12,74,79],[8,77,78]])
 land([[75,93,112],[63,87,108],[54,84,103],[42,80,100],[31,79,98],[24,78,91],[22,83,88]])
 land([[75,112,123],[63,108,130],[54,103,122],[42,100,122],[31,98,122],[24,91,116],[18,97,107],[8,99,105],[2,101,104]])
 land([[71,130,143],[63,130,152],[54,122,141],[42,122,130],[35,126,129]])
 land([[68,150,173],[63,149,177],[58,146,164],[51,156,160]])
 land([[44,141,145],[37,137,141],[33,130,135]])
 land([[70,16,31],[60,9,40],[54,8,36],[46,-2,33],[40,-9,8],[37,-8,-1]])
 land([[45,8,17],[38,14,18]])
 land([[29,36,49],[22,39,57],[13,46,50]])
 land([[7,96,99],[-6,104,108],[-8,115,118]])
 land([[7,114,117],[0,109,118],[-4,113,116]])
 land([[-2,132,138],[-8,140,150]])
 // Australia, Africa and the Americas on the reverse side.
 land([[-13,130,136],[-19,120,136],[-25,113,135],[-35,116,127]])
 land([[-11,141,143],[-19,136,147],[-25,135,153],[-35,131,151],[-39,144,149]])
 land([[36,-6,11],[28,-13,9],[15,-17,8],[5,-6,10]])
 land([[33,11,31],[28,9,33],[15,8,28],[5,10,29],[-7,12,30],[-19,12,33],[-34,18,26]])
 land([[26,32,35],[15,28,41],[5,29,48],[-7,30,41],[-19,33,35]])
 land([[70,-162,-137],[61,-161,-127],[54,-134,-114],[41,-124,-105],[30,-115,-101],[20,-106,-97],[13,-93,-86]])
 land([[70,-134,-96],[61,-127,-99],[54,-114,-93],[41,-105,-82],[30,-101,-83],[23,-98,-96]])
 land([[72,-79,-69],[61,-99,-71],[54,-93,-58],[44,-82,-67],[35,-83,-78]])
 land([[82,-63,-27],[70,-54,-22],[61,-48,-43]])
 land([[12,-74,-64],[1,-80,-64],[-12,-77,-61],[-24,-70,-55],[-38,-73,-58],[-54,-72,-66]])
 land([[9,-64,-61],[1,-64,-48],[-8,-61,-35],[-14,-59,-39],[-24,-55,-45]])
 // Interlocking stainless hoops, separated in depth even in a head-on view.
 ring(bright,centre,1.516,1.516,.058,.23,.12,-.1)
 ring(silver,centre,1.599,1.599,.062,.98,-.46,.12)
 ring(bright,centre,1.68,1.68,.051,-.72,1.17,.48)
 // Satellites sit directly on the hoops. An in-plane rotation of a
 // circular hoop only changes its parameter, not the satellite's orbit.
 for(const [r,yaw,rx,t,size] of [[1.516,.23,.12,.49,.17],[1.516,.23,.12,2.32,.216],
  [1.599,.98,-.46,3.22,.18],[1.599,.98,-.46,.92,.139],[1.68,-.72,1.17,2.01,.176],
  [1.68,-.72,1.17,5.71,.194],[1.68,-.72,1.17,4.06,.131]]){
  const x=r*Math.cos(t),y=r*Math.sin(t)*Math.cos(rx),z=r*Math.sin(t)*Math.sin(rx)
  bead(silver,shift(centre,x*Math.cos(yaw)+z*Math.sin(yaw),y,z*Math.cos(yaw)-x*Math.sin(yaw)),size)
 }
}
