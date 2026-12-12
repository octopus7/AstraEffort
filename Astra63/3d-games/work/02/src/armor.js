// Shells are built from cross sections, with local bevels and inset seams.
import {Parts,group,v} from './geometry.js'
export const cobalt=0x185bcb, azure=0x287af2, royal=0x0a369b, edge=0x6caaff
export const ivory=0xffedd1, graphite=0x18283b, gasket=0x080f1f, alloy=0x5c7992, gold=0xff8a19, lamp='+#46f7ff'
const TAU=Math.PI*2
const sPow=(x,p)=>Math.sign(x)*Math.abs(x)**p
function point(center,section,angle,power){
  const [y,xr,zr,x=0,z=0,slope=0]=section
  const u=sPow(Math.sin(angle),power),w=sPow(Math.cos(angle),power)
  return [center[0]+x+xr*u,center[1]+y+slope*w,center[2]+z+zr*w]
}
export function shell(parts,center,rows,paint,power=.8,n=12,start=0,end=TAU){
  const loops=rows.map(row=>Array.from({length:n+1},(_,i)=>point(center,row,start+(end-start)*i/n,power)))
  const last=loops.length-1
  // Smooth only around a section. Keep seams, hard bevels and the two
  // open ends of the visor crisp, even when the material catches sunlight.
  for(let j=0;j<last;j++){
    const normals=Array.from({length:n},(_,i)=>{
      const p=v(...loops[j][i])
      return v(...loops[j][i+1]).sub(p).cross(v(...loops[j+1][i]).sub(p)).normalize()
    })
    for(let i=0;i<n;i++){
      const lo=loops[j],hi=loops[j+1]
      const edge=k=>normals[i].clone().lerp(normals[k]||(end-start===TAU?normals[(k+n)%n]:normals[i]),.41).normalize()
      parts.face(paint[j],[lo[i],lo[i+1],hi[i+1],hi[i]],[edge(i-1),edge(i+1)])
    }
  }
  for(let i=0;i<n;i++){
    if(end-start===TAU)for(const j of [0,last]){
      const row=rows[j],pts=loops[j]
      const mid=[center[0]+(row[3]||0),center[1]+row[0],center[2]+(row[4]||0)]
      parts.face(paint[j?last-1:0],j?[mid,pts[i],pts[i+1]]:[mid,pts[i+1],pts[i]])
    }
  }
}
export function helmet(body){
  const head=group(body,0,1.012,-.087)
  const h=new Parts(head)
  const origin=[0,0,0]
  shell(h,origin,[
    [-.25,.174,.24,0,-.063],[-.186,.25,.328,0,-.049],[-.078,.314,.35,0,-.023],
    [.075,.336,.362],[.156,.322,.34],[.217,.27,.292]
  ],[gasket,graphite,gasket,royal,cobalt],.78,16)
  // Wrap the visor around the temples, with a dark seal, glass and a white-hot highlight.
  shell(h,origin,[
    [-.083,.325,.399,0,-.025,.04],[-.05,.346,.405,0,-.025,.049],
    [.013,.353,.419,0,-.017,.045],[.063,.353,.415,0,-.016,.029],
    [.08,.35,.417,0,-.015,.026],[.122,.346,.41,0,-.013,.022]
  ],[graphite,'+#028caf',lamp,'+#c5fffa',gasket],.85,16,1.36,TAU-1.36)
  shell(h,origin,[
    [.071,.351,.378,0,-.026,.013],[.105,.367,.412,0,-.035,-.012],
    [.143,.36,.411,0,-.037,.006],[.233,.314,.34,0,.002,.021],
    [.294,.236,.273,0,.02,.02],[.321,.146,.176,0,.021,.009],[.329,.088,.119,0,.023]
  ],[royal,azure,cobalt,cobalt,azure,azure],.78,16)
  // Crown inlays and stepped ridges running from the brow to the nape.
  for(const k of [-1,1]){
    const ridge=[[.12,.142,-.435],[.127,.257,-.284],[.116,.313,-.172],[.093,.339,.04],[.095,.313,.231],[.131,.242,.325]]
    for(let j=1;j<ridge.length;j++){
      const A=ridge[j-1],B=ridge[j]
      h.link('box',j===3?royal:cobalt,[A[0]*k,A[1],A[2]],[B[0]*k,B[1],B[2]],.041,.028)
    }
    h.plate(royal,k*.279,-.077,.143,.16,.255,.282,.171,k*.31,k*.09)
    h.pipe(graphite,[k*.291,-.056,.098],[k*.368,-.056,.098],.25)
    h.pipe(alloy,[k*.367,-.056,.098],[k*.38,-.056,.098],.194)
    h.pipe(royal,[k*.379,-.056,.098],[k*.394,-.056,.098],.16)
    h.pipe(gold,[k*.392,-.056,.098],[k*.401,-.056,.098],.086)
    h.plate(graphite,k*.21,-.09,.249,.117,.147,.185,-.37,k*.47)
    h.box(azure,k*.23,.133,.27,.065,.136,.071,-.45,k*.53)
    h.link('box',cobalt,[k*.33,-.062,.009],[k*.215,-.201,-.253],.096,.121)
    h.link('box',alloy,[k*.326,-.101,.056],[k*.201,-.236,-.254],.05,.067)
    h.box(gold,k*.261,-.086,.333,.06,.055,.029,.18,k*.46)
  }
  h.plate(graphite,0,-.029,.328,.424,.196,.105,-.15)
  h.plate(royal,0,.053,.335,.44,.096,.127,-.15)
  h.plate(cobalt,0,.083,.363,.352,.056,.088,-.12)
  h.box(gasket,0,.015,.399,.287,.079,.023)
  h.box(lamp,0,.018,.414,.215,.028,.011)
  for(let i=-2;i<=2;i++)h.box(alloy,i*.054,-.081,.384,.024,.04,.022,-.24)
  h.finish()
  return head
}
export function shoulder(body,k){
  const socket=group(body,k*.569,.594,-.033),pad=new Parts(socket)
  socket.rotation.z=-k*.19
  const origin=[k*.032,0,0]
  pad.ball(graphite,0,-.043,0,.51,.525,.568)
  const profile=[
    [-.223,.25,.294,k*.04],[-.186,.301,.368,k*.046],[-.118,.314,.39,k*.036],
    [-.092,.322,.399,k*.029],[-.066,.328,.402,k*.02],[.068,.324,.401,k*.005],
    [.162,.299,.381,-k*.011],[.258,.239,.305,-k*.035],[.302,.144,.206,-k*.052],
    [.314,.092,.137,-k*.054]
  ]
  shell(pad,origin,profile,[graphite,royal,alloy,gasket,cobalt,cobalt,azure,cobalt,azure],.64,12)
  // Paired field chevrons follow the curved outer surface of each pauldron.
  function mark(i,j,h){
    const theta=k*i*TAU/12
    const y=[-.055,-.023,.012,-.049][i]+.101*j+h
    const a=point(origin,profile[j+4],theta,.64)
    const b=point(origin,profile[j+5],theta,.64)
    const t=(y-a[1])/(b[1]-a[1])
    return [a[0]*(1-t)+b[0]*t+.008*Math.sin(theta),y,a[2]*(1-t)+b[2]*t+.008*Math.cos(theta)]
  }
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const stripe=[mark(i,j,0),mark(i+1,j,0),mark(i+1,j,.052),mark(i,j,.052)]
    pad.face(ivory,k>0?stripe:stripe.reverse())
  }
  pad.plate(royal,k*.027,.289,.053,.244,.061,.357,.045,0,.037*k)
  pad.plate(cobalt,k*.021,.314,.048,.181,.042,.298,.045,0,.037*k)
  for(let j=0;j<3;j++)pad.box(graphite,k*.044,.338,-.004+j*.054,.104,.014,.023)
  pad.box(gold,k*.342,.02,-.065,.048,.121,.067)
  pad.box(graphite,k*.294,-.145,.171,.064,.081,.122,.04,k*.18)
  pad.box(gold,k*.326,-.144,.171,.021,.029,.074,.04,k*.18)
  for(const j of [-1,1])pad.pipe(alloy,[k*.336,-.139,j*.102],[k*.372,-.139,j*.102],.051)
  pad.finish()
  return socket
}
export function chest(body){
  const b=new Parts(body)
  shell(b,[0,0,0],[
    [-.11,.319,.233],[.053,.326,.245],[.144,.331,.237],[.28,.358,.264],
    [.337,.41,.282],[.489,.459,.334],[.677,.468,.307],[.765,.356,.242]
  ],[gasket,graphite,royal,graphite,cobalt,royal,azure],.69,12)
  shell(b,[0,0,-.049],[
    [.637,.267,.237],[.709,.377,.308],[.76,.389,.329],[.795,.346,.295],[.821,.241,.235]
  ],[graphite,royal,alloy,gasket],.9,14)
  // V-shaped harness and an illuminated, vented power pack.
  b.plate(gasket,0,.434,.287,.616,.654,.225,.037)
  b.pipe(graphite,[0,.75,-.061],[0,.901,-.061],.424)
  shell(b,[0,0,.372],[
    [.142,.125,.098],[.237,.206,.126],[.548,.253,.139],[.674,.238,.131],
    [.736,.173,.1]
  ],[graphite,royal,cobalt,azure],.38,8)
  b.plate(graphite,0,.442,.509,.287,.407,.079,-.03)
  b.plate(gasket,0,.434,.542,.223,.313,.024)
  for(let j=0;j<4;j++){
    b.box(j===3?'+#c0faff':lamp,0,.336+j*.069,.565,.133+j*.015,.036,.023,.17)
  }
  b.plate(azure,0,.651,.507,.266,.061,.059)
  b.plate(alloy,0,.214,.47,.173,.043,.096)
  for(const k of [-1,1]){
    b.link('plate',graphite,[k*.159,.091,.282],[k*.421,.665,.247],.141,.167)
    b.link('box',alloy,[k*.204,.158,.385],[k*.361,.656,.318],.062,.063)
    b.plate(royal,k*.292,.483,.341,.15,.425,.15,.16,0,-k*.141)
    b.plate(azure,k*.295,.616,.379,.169,.177,.152,.18,0,-k*.141)
    b.plate(gasket,k*.285,.447,.425,.095,.206,.037,.136,0,-k*.141)
    b.box(lamp,k*.282,.461,.447,.034,.152,.012,.136,0,-k*.141)
    b.box(gold,k*.263,.292,.392,.112,.064,.082)
    b.plate(graphite,k*.354,.067,.084,.23,.209,.379,.19,k*.23)
    b.plate(alloy,k*.377,.083,.232,.187,.12,.135,.19,k*.23)
    b.box(gold,k*.385,.095,.308,.096,.034,.017,.19,k*.23)
    b.link('box',royal,[k*.187,.199,.221],[k*.38,.241,.119],.074,.084)
    for(let j=0;j<3;j++)b.box(gasket,k*.414,.269+j*.073,.004,.06,.034,.206,.097)
  }
  b.plate(graphite,0,.018,.248,.345,.154,.143)
  b.plate(royal,0,.027,.311,.29,.119,.098)
  b.plate(alloy,0,.031,.349,.153,.072,.056)
  b.finish()
}
