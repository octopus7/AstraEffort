import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[1,.325,.474]

// Origin at centre of mounting flange. Place on the +Z side of an X-running
// tram track, 2.98 m off centre. Bottom of the clamped contact shoe is at
// y=5.212, z=-2.98 locally. The wire continues along X at either end of the shoe.
export function createProp(){
  const prop=new THREE.Group(),lots=new Map(),V=THREE.Vector3,PI=Math.PI,S=[-1,1]
  prop.name='Side mast with insulated trolley-wire cantilever'
  function material(name,color,metalness=.45,roughness=.46){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness})
  }
  const iron=material('Blued cast iron',0x334450,.62), navy=material('Deep marine enamel',0x1f4650,.42)
  const teal=material('Peacock green enamel',0x246d69,.39),light=material('Raised green ribs',0x3e8b7b,.3)
  const cream=material('Cream visibility band',0xf2dbad,.18),gilt=material('Gold leaf accents',0xfac366,.39)
  const ochre=material('Weathered bronze',0xa86837,.6),gold=material('Burnished brass',0xe3a24b,.69,.27)
  const steel=material('Galvanised fasteners',0x89999e,.66),copper=material('Red copper conductor',0xd57d47,.66,.29)
  const black=material('Tarred insulation',0x242c36,.17,.61),red=material('Oxide red junction cover',0xab4832,.31)
  const white=material('Ivory glazed porcelain',0xffebc4,.17,.17),brown=material('Brown vitrified ceramic',0x7f3429,.24,.19)
  const aqua=material('Sea green strain glass',0x5db4a6,.28,.18)
  const Y=new V(0,1,0)
  function add(m,g,p=[0,0,0],rot=[0,0,0]){
    if(g.index)g=g.toNonIndexed()
    const q=rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'))
    g.applyQuaternion(q).translate(...p)
    if(!lots.has(m))lots.set(m,[])
    lots.get(m).push(g)
  }
  function pad(m,x,y,z,l,h,w,r=0,rot){
    add(m,r?new RoundedBoxGeometry(l,h,w,1,r):new THREE.BoxGeometry(l,h,w),[x,y,z],rot)
  }
  function rod(m,a,b,r,t=r,n=12){
    const v=new V(...a),w=new V(...b),d=w.clone().sub(v)
    add(m,new THREE.CylinderGeometry(t,r,d.length(),n),v.add(w).multiplyScalar(.5).toArray(),new THREE.Quaternion().setFromUnitVectors(Y,d.normalize()))
  }
  const shaft=(m,y,v,r,t=r,n=18)=>rod(m,[0,y,0],[0,v,0],r,t,n)
  const collar=(m,y,r,h)=>shaft(m,y-h*.5,y+h*.5,r)
  function cast(m,x,y,z,profile,n=18){
    add(m,new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n),[x,y,z])
  }
  function eye(m,x,y,z,r,t,rot=[0,PI/2,0],n=20){
    add(m,new THREE.TorusGeometry(r,t,7,n),[x,y,z],rot)
  }
  function bend(m,pts,r,k=12,seg=7){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),k,r,seg))
  }
  function oval(m,x,y,z,rx,ry,rz){
    add(m,new THREE.SphereGeometry(1,14,9).scale(rx,ry,rz),[x,y,z])
  }
  // Bell foot, bolt seats and scalloped gussets keep the mast self-supporting.
  shaft(iron,0,.072,.391,.391,24)
  shaft(steel,.072,.094,.385,.37,24)
  cast(navy,0,.09,0,[[0,.359],[.034,.354],[.047,.317],[.061,.299],[.124,.274],[.213,.25],[.234,.25]],24)
  for(let k=0;k<8;k++){
    const a=k*PI/4,x=.32*Math.sin(a),z=.32*Math.cos(a)
    rod(iron,[x,.111,z],[x,.145,z],.046,.046,10)
    rod(steel,[x,.138,z],[x,.175,z],.035,.031,6)
    rod(ochre,[x,.171,z],[x,.186,z],.019,.018,8)
    const shape=new THREE.Shape([[.18,.136],[.351,.128],[.352,.167],[.305,.196],[.267,.254],[.249,.343],[.179,.322]].map(p=>new THREE.Vector2(...p)))
    add(teal,new THREE.ExtrudeGeometry(shape,{depth:.044,bevelEnabled:false}).translate(0,0,-.022),[0,0,0],[0,a+PI/8,0])
  }
  shaft(teal,.297,1.169,.251,.224,12)
  collar(gold,.32,.272,.047)
  collar(navy,.371,.265,.049)
  collar(navy,1.103,.244,.068)
  cast(teal,0,1.127,0,[[0,.231],[.039,.269],[.082,.269],[.104,.212],[.135,.183],[.179,.165]])
  collar(gold,1.212,.258,.03)
  // Recessed access doors on both faces of the cable chamber.
  for(const s of S){
    pad(navy,.225*s,.731,0,.096,.658,.318,.038)
    pad(iron,.272*s,.731,0,.051,.566,.274,.023)
    pad(s>0?red:teal,.295*s,.728,0,.041,.538,.238,.018)
    for(const j of S){
      rod(gold,[.306*s,.718+j*.213,-.073],[.331*s,.718+j*.213,-.073],.018,.017,7)
      rod(steel,[.298*s,.708+j*.213,.075],[.332*s,.708+j*.213,.075],.016,.016,6)
      pad(ochre,.294*s,.737+j*.16,.125,.06,.093,.061,.014)
    }
    for(let j=0;j<3;j++){
      pad(iron,.315*s,.817+j*.044,0,.022,.017,.139,.007)
      pad(gold,.323*s,.83+j*.044,0,.023,.013,.15,.006)
    }
    rod(ochre,[.31*s,.609,0],[.331*s,.609,0],.076,.07,14)
    rod(gold,[.329*s,.609,0],[.356*s,.609,0],.039,.037,8)
    pad(iron,.361*s,.609,0,.019,.064,.019,.004,[.687,0,0])
  }
  for(let k=0;k<10;k++){
    const a=2*PI*k/10
    if(Math.abs(Math.sin(a))>.82)continue
    rod(light,[.248*Math.sin(a),.377,.248*Math.cos(a)],[.22*Math.sin(a),1.113,.22*Math.cos(a)],.021,.016,7)
  }
  // Telescoped iron tubes and beaded joints, with a visible white street band.
  shaft(teal,1.264,4.249,.164,.123)
  collar(navy,1.342,.19,.086)
  collar(gold,1.397,.174,.037)
  shaft(cream,1.438,1.828,.164,.161)
  collar(gold,1.853,.174,.041)
  collar(navy,1.91,.174,.072)
  for(let k=0;k<10;k++){
    const a=2*PI*k/10
    rod(light,[.152*Math.sin(a),1.936,.152*Math.cos(a)],[.134*Math.sin(a),3.627,.134*Math.cos(a)],.013,.009,7)
  }
  collar(navy,3.694,.158,.152)
  collar(gold,3.615,.162,.027)
  collar(gold,3.772,.157,.026)
  shaft(teal,4.173,5.804,.126,.108)
  shaft(navy,5.742,6.607,.11,.091)
  function splitBand(y,r,h){
    collar(iron,y,r,h)
    collar(ochre,y+h*.48,r+.009,.026)
    collar(gold,y-h*.48,r+.009,.023)
    for(const s of S){
      pad(navy,s*(r-.005),y,0,.063,h,.139,.012)
      for(const t of S)rod(steel,[(r+.02)*s,y+t*h*.272,0],[(r+.058)*s,y+t*h*.272,0],.028,.027,6)
    }
  }
  splitBand(4.193,.168,.259)
  splitBand(5.704,.164,.264)
  splitBand(6.551,.132,.189)
  // Radial head moulding and modest gilded lance finial.
  cast(teal,0,6.639,0,[[0,.106],[.052,.154],[.103,.154],[.126,.112],[.155,.072],[.185,.057]])
  collar(gold,6.741,.156,.029)
  oval(gold,0,6.852,0,.096,.116,.096)
  shaft(navy,6.916,7.115,.057,.007)
  collar(gilt,6.93,.071,.031)
  // Tubular arm, shouldered ferrules, cast end caps. Positive distance s is over the road.
  const arm=(m,a,b,r,t=r,n=14)=>rod(m,[0,5.718,-a],[0,5.718,-b],r,t,n)
  arm(teal,-.658,3.301,.093,.064)
  arm(navy,.062,.401,.134,.107)
  arm(gold,.389,.446,.114,.109)
  arm(gold,-.674,-.612,.104,.109)
  arm(navy,-.633,-.132,.117,.129)
  for(const d of [1.112,2.097,2.723,3.226]){
    arm(navy,d-.071,d+.065,.093)
    arm(gold,d-.062,d-.02,.101)
  }
  arm(ochre,3.289,3.398,.078,.052)
  oval(gold,0,5.718,-3.387,.071,.071,.077)
  // The arch carries the arm at two points. A sunburst web is cast into its spandrel.
  const at=(u,h,x=0)=>[x,h,-u]
  const arch=[[.086,4.155],[.233,4.304],[.466,4.738],[.826,5.112],[1.355,5.41],[2.125,5.665]]
  bend(teal,arch.map(a=>at(...a)),.062,23,9)
  for(const s of S)bend(gold,arch.map(([u,y])=>at(u,y,s*.055)),.014,21)
  bend(navy,[[0,4.945,-.122],[0,5.065,-.196],[0,5.389,-.503],[0,5.607,-.937],[0,5.674,-1.352]],.042,16)
  eye(teal,0,5.156,-.484,.324,.043)
  eye(gold,0,5.156,-.484,.263,.015)
  for(let k=0;k<6;k++){
    const a=k*PI/3+.12
    const pt=(r,b)=>at(.484+r*Math.sin(a+b),5.156+r*Math.cos(a+b))
    bend(teal,[pt(.042,0),pt(.185,.177),pt(.293,0)],.021,6)
  }
  rod(ochre,[-.075,5.156,-.484],[.075,5.156,-.484],.104,.104,12)
  for(const s of S){
    rod(gold,[.074*s,5.156,-.484],[.105*s,5.156,-.484],.078,.064,10)
    rod(steel,[.105*s,5.156,-.484],[.121*s,5.156,-.484],.036,.032,6)
  }
  bend(teal,[[0,4.301,-.14],[0,4.702,-.172],[0,4.822,-.344],[0,4.688,-.413],[0,4.644,-.322]],.028,12)
  bend(teal,[[0,5.621,-1.852],[0,5.589,-1.418],[0,5.469,-1.19],[0,5.312,-1.095],[0,5.371,-.942],[0,5.49,-1.04]],.035,18)
  eye(ochre,0,5.521,-.269,.113,.022)
  pad(navy,0,5.612,-2.071,.129,.109,.186,.017)
  rod(steel,[-.097,5.62,-2.081],[.097,5.62,-2.081],.027,.026,6)
  // Raked stay with a fork at each end, two glass strain spools, and a turnbuckle.
  const stay=(u,x=0,dy=0)=>at(u,6.576-.227*u+dy,x)
  function along(m,a,b,r,t=r,n=10){rod(m,stay(a),stay(b),r,t,n)}
  along(iron,.126,3.218,.024)
  for(const d of [.119,3.22]){
    for(const s of S){
      rod(navy,[.049*s,stay(d)[1]-.111,-d],stay(d,s*.049),.041)
      rod(steel,stay(d,.067*s),stay(d,.094*s),.032,.03,7)
    }
    rod(ochre,stay(d,-.063),stay(d,.063),.053)
  }
  for(const d of [.715,2.534]){
    along(ochre,d-.171,d+.171,.043)
    along(aqua,d-.131,d+.106,.069,.073)
    for(let j=-1;j<=1;j++){
      const f=d+.077*j
      along(aqua,f-.034,f,.067,.111,14)
      along(aqua,f,f+.018,.111,.106,14)
      along(aqua,f+.018,f+.036,.106,.069,14)
    }
    along(steel,d+.109,d+.153,.081,.057)
  }
  along(steel,1.343,1.439,.041)
  along(steel,1.702,1.787,.041)
  for(const s of S)bend(ochre,[stay(1.398),stay(1.448,0,.052*s),stay(1.685,0,.052*s),stay(1.724)],.021)
  // An enclosed supply riser, a brown post insulator, and insulated jumper over to the shoe.
  bend(iron,[[0,.782,.211],[0,1.095,.287],[0,1.324,.247],[0,2,.198],[0,3.78,.183],
    [0,4.723,.176],[0,5.18,.184],[0,5.432,.314],[0,5.523,.483],[0,5.712,.493]],.026,27)
  for(const y of [2.003,3.647,4.885]){
    const z=y<3?.201:.181
    pad(steel,0,y,z-.042,.086,.058,.137,.012)
    rod(ochre,[0,y-.025,z],[0,y+.026,z],.039)
  }
  pad(navy,0,5.811,.493,.255,.129,.259,.023)
  rod(gold,[0,5.855,.493],[0,5.941,.493],.104,.089)
  cast(brown,0,5.923,.493,[[0,0],[0,.079],[.043,.082],[.055,.138],[.089,.139],[.128,.095],[.14,.083],[.159,.128],[.19,.131],[.229,.084],[.291,.084],[.301,.119],[.337,.117],[.368,.071],[.377,0]],18)
  eye(copper,0,6.184,.493,.092,.017,[PI/2,0,0])
  for(const s of S){
    rod(steel,[s*.086,5.85,.579],[s*.086,5.905,.579],.02,.018,6)
    rod(steel,[s*.086,5.85,.407],[s*.086,5.905,.407],.02,.018,6)
  }
  bend(black,[[.063,6.187,.516],[.223,6.231,.234],[.239,6.133,-.143],[.141,5.908,-.554],
    [.054,5.811,-1.112],[.052,5.811,-2.114],[.079,5.865,-2.62],[.173,5.758,-2.916],[.205,5.467,-3.094],
    [.143,5.329,-3.095],[.055,5.314,-3.003]],.021,32)
  for(const d of [1.112,2.097]){
    pad(ochre,.048,5.81,-d,.083,.064,.062,.012)
    pad(iron,.02,5.781,-d,.092,.051,.079)
  }
  // White ceramic suspension stack. The metal jaw is parallel with the rail.
  const hanger=(m,a,b,r,t=r,n=14)=>rod(m,[0,a,-2.98],[0,b,-2.98],r,t,n)
  arm(navy,2.881,3.079,.109)
  pad(iron,0,5.641,-2.98,.203,.117,.197,.017)
  rod(steel,[-.132,5.647,-2.98],[.132,5.647,-2.98],.036,.036,6)
  hanger(ochre,5.563,5.628,.092,.08)
  hanger(white,5.324,5.582,.068)
  for(let k=0;k<3;k++){
    const y=5.341+.079*k
    hanger(white,y,y+.015,.111,.137,18)
    hanger(white,y+.015,y+.039,.137,.137,18)
    hanger(white,y+.039,y+.079,.137,.077,18)
  }
  hanger(gold,5.284,5.352,.072)
  pad(ochre,0,5.279,-2.98,.277,.078,.093,.014)
  for(const s of S)rod(steel,[s*.094,5.274,-3.045],[s*.094,5.274,-2.918],.023,.023,6)
  pad(copper,0,5.228,-2.98,.437,.032,.047,.007)
  for(const [m,parts] of lots){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m)
    mesh.name=m.name
    prop.add(mesh)
  }
  return prop
}
