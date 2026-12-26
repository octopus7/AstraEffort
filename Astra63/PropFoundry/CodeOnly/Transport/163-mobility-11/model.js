import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.72,.408,1]

// Open knife-board horse omnibus. Coach runs towards +X. The four tires and
// eight shoes all meet y=0. 1.84 m axle track, 1.12 m between the horses.
export function createProp(){
  const prop=new THREE.Group(), V=THREE.Vector3, PI=Math.PI, S=[-1,1], inventory=new Map()
  prop.name='The pair and knife-board omnibus'
  function mat(name,color,metalness=.1,roughness=.5,params={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...params})
  }
  const red=mat('Carmine lake coach enamel',0xb33828), vermilion=mat('Vermilion raised rails',0xdb5234)
  const ox=mat('Oxblood coach shadow',0x742734),gold=mat('Yellow ochre lining',0xffc750,.37)
  const ivory=mat('Warm ivory sash paint',0xffe0a2),cream=mat('Opaline carriage lamp',0xffecc4,.25,.17)
  const black=mat('Coal black tire',0x222936,.42),steel=mat('Worn tire rims',0x657384,.62,.34)
  const blue=mat('Prussian blue running gear',0x314451,.42),brass=mat('Antique brass',0xdf9b3a,.66,.32)
  const oak=mat('Varnished golden oak',0xb56831),teak=mat('Sapele wood',0x863e24)
  const seat=mat('Deep teal leather',0x1d5150,.12,.44)
  const glass=mat('Blue smoke window glass',0x6596a5,.38,.19,{transparent:true,opacity:.73,depthWrite:false})
  const leather=mat('Waxed saddle leather',0x402727),brown=mat('Chestnut trace leather',0x73432a)
  const bay=mat('Copper bay summer coat',0xb46335,.04,.72),seal=mat('Smoky dapple coat',0x919caa,.03,.71)
  const sock=mat('Ivory fetlock and blaze',0xf7dfb7,.01,.71),mane=mat('Black brown horsehair',0x382328,.03,.69)
  const hilite=mat('Warm mane streak',0x633933,.1,.59),muzzle=mat('Velvet muzzle',0x544046,.01,.8)
  const horn=mat('Striped horn hoof',0x484049), pupil=mat('Dark amber eye',0x20151a,.21,.19)
  const Y=new V(0,1,0)
  function add(m,g,xyz=[0,0,0],rot=[0,0,0]){
    if(g.index)g=g.toNonIndexed()
    g.deleteAttribute('uv')
    const q=rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'))
    g.applyQuaternion(q).translate(...xyz)
    if(!inventory.has(m))inventory.set(m,[])
    inventory.get(m).push(g)
  }
  function box(m,x,y,z,l,h,d,r=0,rot){
    add(m,r?new RoundedBoxGeometry(l,h,d,1,r):new THREE.BoxGeometry(l,h,d),[x,y,z],rot)
  }
  function axis(a,b){
    const v=new V(...a),w=new V(...b),u=w.clone().sub(v)
    return [v.add(w).multiplyScalar(.5).toArray(),u.length(),new THREE.Quaternion().setFromUnitVectors(Y,u.normalize())]
  }
  function post(m,a,b,r,t=r,n=9){
    const [p,h,q]=axis(a,b)
    add(m,new THREE.CylinderGeometry(t,r,h,n),p,q)
  }
  function beam(m,a,b,w,d){
    const [p,h,q]=axis(a,b)
    box(m,...p,w,h,d,0,q)
  }
  function ribbon(m,points,thickness,n=10,seg=6){
    add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new V(...p))),n,thickness,seg,false))
  }
  function oval(m,x,y,z,l,h,d,roll=0,n=10){
    add(m,new THREE.SphereGeometry(1,n,7).scale(l,h,d),[x,y,z],[0,0,roll])
  }
  function loop(m,x,y,z,r,t,rot,seg=16){
    add(m,new THREE.TorusGeometry(r,t,6,seg),[x,y,z],rot)
  }
  function felly(m,x,y,z,r,ri,w){
    const points=[[ri,-w/2],[r,-w/2],[r,w/2],[ri,w/2],[ri,-w/2]]
    add(m,new THREE.LatheGeometry(points.map(([u,v])=>new THREE.Vector2(u,v)),32),[x,y,z],[PI/2,0,0])
  }
  function trim(m,x,y,z,l,h,t,d){
    for(const s of S){
      box(m,x+s*(l-t)/2,y,z,t,h,d)
      box(m,x,y+s*(h-t)/2,z,l-2*t,t,d)
    }
  }
  // Dropped chassis, fifth-wheel pin, and curved elliptic leaf packs.
  box(blue,-1.38,.812,0,4.56,.145,1.388,.034)
  box(black,-1.52,.911,0,4.059,.104,1.506,.023)
  box(teak,-1.832,.971,0,3.466,.115,1.633,.034)
  post(blue,[-.094,.529,0],[-.094,.772,0],.443,.46,18)
  for(const [x,r,n] of [[-2.714,.762,14],[-.087,.549,12]]){
    post(blue,[x,r,-1.032],[x,r,1.032],.075)
    for(const s of S){
      for(let j=0;j<3;j++){
        const l=.547-j*.07
        ribbon(steel,[[x-l,.866-j*.003,s*.734],[x,r-.096-j*.035,s*.734],[x+l,.866-j*.003,s*.734]],.022,10)
      }
      const z=s*.926
      felly(black,x,r,z,r,r-.045,.119)
      felly(vermilion,x,r,z,r-.043,r-.109,.11)
      loop(gold,x,r,z+s*.057,r-.076,.011,undefined,32)
      for(let j=0;j<n;j++){
        const a=2*PI*j/n,pt=(rad,depth)=>[x+Math.cos(a)*rad,r+Math.sin(a)*rad,z+depth*s]
        post(red,pt(.062,.013),pt(r-.095,0),.038,.024,7)
        if(j%2===0)post(brass,pt(r-.075,.055),pt(r-.075,.075),.019,.017,7)
      }
      const hub=(m,a,b,u,v=u)=>post(m,[x,r,s*a],[x,r,s*b],u,v,14)
      hub(ox,.807,1.007,.133)
      hub(steel,1.002,1.051,.124,.108)
      hub(brass,1.042,1.098,.105,.088)
      hub(blue,1.094,1.124,.06,.055)
    }
  }
  // Lower saloon with raised mahogany panels, four lights on each side.
  for(const s of S){
    box(ox,-1.815,1.292,s*.76,3.393,.685,.128,.031)
    box(red,-1.815,1.265,s*.814,3.361,.548,.052,.018)
    box(vermilion,-1.815,.984,s*.809,3.421,.084,.093,.019)
    box(gold,-1.815,1.054,s*.844,3.364,.021,.019)
    box(gold,-1.815,1.561,s*.846,3.367,.021,.026)
    box(teak,-1.815,1.657,s*.798,3.393,.084,.158,.015)
    box(ivory,-1.815,1.718,s*.787,3.363,.074,.132)
    box(ivory,-1.815,2.52,s*.787,3.374,.141,.13)
    for(let k=0;k<4;k++){
      const x=-1.815+(k-1.5)*.822
      box(ox,x,1.302,s*.846,.734,.4,.021)
      trim(vermilion,x,1.302,s*.859,.748,.423,.03,.035)
      trim(gold,x,1.302,s*.86,.621,.312,.014,.017)
      trim(oak,x,2.113,s*.79,.769,.749,.044,.072)
      box(glass,x,2.104,s*.793,.693,.666,.024)
      box(brass,x,1.787,s*.832,.102,.031,.038)
      box(teak,x,2.39,s*.792,.701,.045,.061)
      box(ox,x,2.547,s*.837,.733,.054,.058)
      for(const t of S)beam(ivory,[x+.34*t,2.344,s*.808],[x+.23*t,2.483,s*.808],.052,.092)
    }
    for(let k=0;k<=4;k++)box(ivory,-1.815+(k-2)*.822,2.112,s*.792,.085,.784,.126,.013)
    for(const t of S){
      box(gold,-1.815+.147*t,1.304,s*.9,.219,.032,.022,0,[0,0,-t*.21])
      oval(brass,-1.815+t*.233,1.284,s*.898,.039,.041,.026)
    }
    loop(gold,-1.815,1.317,s*.9,.134,.023,undefined,16)
    post(blue,[-1.815,1.317,s*.847],[-1.815,1.317,s*.912],.109,.109,16)
    box(gold,-1.815,1.317,s*.922,.117,.117,.026,0,[0,0,PI/4])
    box(seat,-1.848,1.382,s*.508,3.133,.139,.443,.045)
    box(teak,-1.848,1.202,s*.541,3.109,.281,.268)
  }
  // Open boarding vestibule at the rear, enclosed bulkhead behind the driver.
  box(red,-.154,1.325,0,.138,.652,1.544)
  box(ivory,-.155,2.086,0,.131,.885,.103)
  box(glass,-.158,2.105,0,.051,.881,1.508)
  box(ivory,-.155,2.53,0,.148,.139,1.514)
  box(ivory,-.155,1.733,0,.15,.143,1.507)
  for(const s of S){
    box(red,-3.465,1.34,s*.544,.138,.749,.461)
    box(glass,-3.465,2.108,s*.54,.051,.825,.43)
    box(ivory,-3.465,1.786,s*.324,.112,1.552,.083)
    box(ivory,-3.465,1.739,s*.549,.116,.123,.428)
  }
  box(ivory,-3.455,2.512,0,.129,.165,1.554)
  box(ox,-1.815,2.608,0,3.548,.149,1.776,.042)
  box(red,-1.815,2.711,0,3.607,.116,1.838,.032)
  for(let k=-5;k<=5;k++)box(k%2?teak:oak,-1.824,2.788,k*.158,3.536,.048,.152)
  // The knife-board seat is a double bench, facing outwards.
  for(const s of S){
    box(red,-1.819,2.951,s*.87,3.586,.397,.079,.022)
    box(ox,-1.819,3.124,s*.877,3.627,.095,.108,.018)
    trim(gold,-1.819,2.939,s*.914,3.454,.185,.016,.02)
    box(gold,-1.819,2.745,s*.918,3.569,.024,.033)
    for(let k=0;k<=6;k++){
      const x=-3.569+k*.581
      post(blue,[x,3.153,s*.88],[x,3.446,s*.88],.022)
      post(brass,[x,3.332,s*.88],[x,3.415,s*.88],.034)
    }
    post(brass,[-3.598,3.429,s*.88],[-.053,3.429,s*.88],.028)
    for(let k=0;k<4;k++){
      const x=-2.892+k*.766
      box(blue,x,3.101,s*.174,.109,.635,.121)
      beam(blue,[x,2.861,s*.175],[x,3.175,s*.51],.061,.081)
      box(blue,x,3.159,s*.294,.105,.078,.53)
    }
    for(let k=0;k<4;k++)box(k%2?oak:teak,-1.759,3.22,s*(.157+.11*k),2.969,.067,.102,.014)
    for(let k=0;k<5;k++)box(k%2?teak:oak,-1.759,3.343+.099*k,s*(.125-.017*k),2.951,.086,.052,.012)
    for(const x of [-3.167,-.337]){
      ribbon(blue,[[x,3.199,s*.51],[x,3.422,s*.457],[x,3.486,s*.138],[x,3.736,s*.068]],.027,9)
      box(blue,x,3.469,0,.072,.629,.058)
    }
  }
  box(ox,-1.758,3.803,0,3.032,.081,.174,.021)
  box(gold,-1.758,3.842,0,2.909,.019,.077)
  box(red,-.091,2.954,0,.099,.415,1.727,.022)
  box(ox,-.04,2.943,0,.032,.242,1.574)
  for(const s of S){
    box(gold,-.019,2.943+s*.087,0,.024,.017,1.488)
    box(gold,-.019,2.943,s*.74,.026,.178,.02)
  }
  box(brass,.004,2.942,0,.04,.143,.143,.009,[PI/4,0,0])
  for(const s of [-.832,-.393,0,.393,.832])post(blue,[-.095,3.098,s],[-.095,3.431,s],.026)
  post(brass,[-.093,3.431,-.901],[-.093,3.431,.901],.029)
  // The rear staircase winds around the centre newel, leaving space for the lower door.
  box(blue,-3.874,.853,0,.844,.134,1.536,.028)
  box(oak,-3.873,.962,0,.825,.109,1.564,.024)
  for(let i=0;i<2;i++){
    box(blue,-4.063,.297+.331*i,-.862+.202*i,.686,.095,.312,.023)
    box(oak,-4.063,.358+.33*i,-.862+.202*i,.667,.048,.313,.01)
  }
  for(const x of [-4.33,-3.801])beam(black,[x,.288,-.898],[x,.862,-.529],.052,.069)
  post(blue,[-3.794,.964,.186],[-3.794,3.46,.186],.049)
  post(brass,[-3.794,3.394,.186],[-3.794,3.485,.186],.065,.053)
  box(ox,-3.709,2.709,.592,.275,.128,.643,.018)
  box(oak,-3.704,2.794,.596,.273,.041,.627)
  post(brass,[-3.794,3.451,.186],[-3.166,3.451,.188],.027)
  for(const x of [-3.634,-3.994,-4.242])post(blue,[x,.98,.72],[x,1.72,.72],.025)
  post(brass,[-3.481,1.72,.72],[-4.263,1.72,.72],.031)
  post(blue,[-3.481,1.281,.72],[-4.263,1.281,.72],.023)
  const rail=[]
  for(let j=0;j<=8;j++){
    const angle=PI*(.99-j*.116),x=-3.794-.464*Math.sin(angle),y=1.069+.214*j,z=.186+.464*Math.cos(angle)
    const loc=(d,h)=>[x-d*Math.sin(angle),y+h,z+d*Math.cos(angle)]
    box(blue,...loc(-.041,-.049),.196,.084,.648,0,[0,-angle,0])
    box(oak,...loc(-.04,.009),.226,.054,.644,0,[0,-angle,0])
    post(blue,loc(.232,0),loc(.232,.689),.023)
    rail.push(loc(.232,.696))
  }
  ribbon(brass,rail,.031,24)
  post(brass,rail.at(-1),[-3.554,3.429,.88],.031)
  post(blue,[-4.242,1.14,.72],[-4.242,1.14,.292],.025)
  post(blue,[-4.242,.974,.292],[-4.242,1.72,.292],.025)
  post(brass,[-4.242,1.72,.72],[-4.242,1.72,.292],.031)
  for(const x of [-3.784,-4.359]){
    ribbon(brass,[[x,.348,-.957],[x,1.196,-.918],[x,1.6,-.584],[x,1.677,-.376]],.026,10)
    post(blue,[x,.937,-.38],[x,1.687,-.38],.024)
  }
  // Forward boot, coachman's bench, splash apron, matching oil lanterns.
  box(red,.248,1.419,0,.723,.849,1.305,.057)
  box(ox,.182,1.894,0,.614,.15,1.541,.043)
  box(seat,.192,2.018,0,.514,.166,1.441,.061)
  box(seat,-.022,2.217,0,.135,.44,1.472,.051,[0,0,.134])
  box(teak,.728,1.296,0,.675,.103,1.426,.033)
  box(ox,.939,1.586,0,.104,.627,1.478,.032,[0,0,-.231])
  box(red,1.001,1.587,0,.028,.526,1.346,.014,[0,0,-.231])
  for(const s of S)box(gold,1.033+.049*s,1.586+.213*s,0,.018,.018,1.24,0,[0,0,-.231])
  post(brass,[1.01,1.874,-.782],[1.01,1.874,.782],.037)
  for(const s of S){
    trim(ox,.205,1.516,s*.662,.531,.562,.044,.041)
    trim(gold,.205,1.516,s*.674,.389,.417,.015,.021)
    box(blue,.205,1.516,s*.678,.149,.149,.042,.013,[0,0,PI/4])
    post(brass,[.205,1.516,s*.689],[.205,1.516,s*.718],.051,.043)
    ribbon(blue,[[.423,1.993,s*.699],[.446,2.229,s*.699],[.184,2.315,s*.699],[-.031,2.311,s*.699]],.032)
    beam(blue,[.812,.863,s*.604],[1.002,1.273,s*.67],.084,.07)
    beam(blue,[.727,1.262,s*.663],[.453,1.925,s*.678],.081,.068)
    box(blue,.856,1.669,s*.782,.157,.084,.262)
    post(black,[.855,1.613,s*.867],[.855,1.81,s*.867],.039,.103)
    box(cream,.855,1.919,s*.867,.173,.224,.166,.027)
    post(brass,[.855,2.014,s*.867],[.855,2.129,s*.867],.151,.046,6)
    post(blue,[.855,2.127,s*.867],[.855,2.157,s*.867],.071)
    for(const a of S)for(const b of S)post(blue,[.855+a*.078,1.811,s*.867+b*.077],[.855+a*.091,2.024,s*.867+b*.081],.011,.012,6)
  }
  // Swept anatomical sections. Each station holds its own perpendicular and breadth.
  // Varying the direction keeps the planes of the knees, jaw and crest distinct.
  function loft(m,sections,n=12){
    const pos=[],ix=[]
    for(let i=0;i<sections.length;i++){
      const [x,y,z,width,half,angle=0]=sections[i]
      for(let j=0;j<n;j++){
        const a=j*PI*2/n,off=Math.cos(a)*width
        pos.push(x+off*Math.cos(angle),y+off*Math.sin(angle),z+Math.sin(a)*half)
        if(i){
          const a0=(i-1)*n+j,a1=(i-1)*n+(j+1)%n
          ix.push(a0,a1,a1+n,a0,a1+n,a0+n)
        }
      }
    }
    const last=(sections.length-1)*n
    for(let j=1;j<n-1;j++)ix.push(0,j+1,j,last,last+j,last+j+1)
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals()
    add(m,g)
  }
  // Drawbar, splinter bar and two pivoting whippletrees.
  post(teak,[.212,.791,0],[3.349,1.08,0],.072,.046)
  post(blue,[.879,.864,-1.059],[.879,.864,1.059],.057)
  post(brass,[3.303,1.073,0],[3.407,1.083,0],.071)
  post(blue,[3.301,1.096,-.375],[3.301,1.096,.375],.035)
  for(const side of S){
    const z=.56*side,coat=side>0?bay:seal,dx=side<0?.135:0
    const p=(x,y,d=0)=>[x+dx,y,z+d]
    const shape=(m,stations,d=0,angle=0,n=12)=>loft(m,stations.map(([x,y,w,b,a=angle])=>[...p(x,y,d),w,b,a]),n)
    shape(coat,[
      [1.424,1.281,.081,.154],[1.481,1.274,.226,.266],[1.598,1.265,.322,.339],
      [1.788,1.256,.389,.363],[1.973,1.238,.374,.324],[2.172,1.204,.354,.321],
      [2.411,1.185,.395,.368],[2.664,1.203,.423,.371],[2.884,1.252,.412,.348],
      [3.041,1.251,.347,.309],[3.158,1.233,.246,.229],[3.217,1.225,.143,.142],
      [3.237,1.229,.049,.069]],0,PI/2,16)
    // Neck rises forward from the brisket. Separate wedge-shaped jaw and soft muzzle.
    shape(coat,[[2.831,1.366,.354,.31],[2.953,1.477,.383,.3],[3.067,1.627,.321,.249],
       [3.18,1.794,.271,.201],[3.259,1.927,.225,.17],[3.351,2.023,.158,.143],[3.45,2.058,.089,.093]],0,2.59,14)
    shape(coat,[[3.32,2.059,.064,.085],[3.38,2.039,.15,.136],[3.451,1.989,.207,.166],
      [3.53,1.898,.218,.178],[3.604,1.842,.189,.153],[3.687,1.774,.151,.125],
      [3.786,1.683,.115,.111],[3.864,1.616,.106,.118]],0,.674,14)
    shape(muzzle,[[3.794,1.665,.113,.117],[3.843,1.616,.127,.134],[3.908,1.567,.125,.128],
      [3.946,1.523,.083,.107],[3.963,1.498,.045,.068]],0,.674,14)
    shape(mane,[[2.705,1.601,.024,.027],[2.836,1.671,.071,.088],[2.97,1.823,.096,.097],
       [3.083,1.969,.098,.112],[3.21,2.099,.081,.121],[3.376,2.16,.063,.105],
       [3.529,2.155,.049,.08],[3.645,2.07,.02,.061]],0,2.41,10)
    for(let j=0;j<6;j++){
      const a=2.857+.087*j,b=1.693+.103*j-.008*j*j
      shape(j===3?hilite:mane,[[a,b,.08,.053],[a-.07,b-.082,.071,.06],[a-.073,b-.172,.014,.017]],.086+j*.011,0,8)
    }
    shape(mane,[[1.625,1.532,.053,.044],[1.491,1.481,.092,.091],[1.384,1.351,.107,.103],
       [1.347,1.143,.113,.109],[1.317,.897,.118,.127],[1.286,.66,.125,.124],
       [1.228,.491,.096,.098],[1.197,.372,.053,.064],[1.215,.315,.012,.022]])
    ribbon(hilite,[p(1.5,1.506,.064),p(1.364,1.288,.101),p(1.296,.781,.119),p(1.188,.42,.064)],.014)
    for(const t of S){
      const d=.216*t,front=-t*side*.085,back=-t*side*.119
      for(const fore of [true,false]){
        const a=fore?2.901+front:1.643+back
        const leg=fore?[[2.918,1.371,.204,.119],[2.91,1.164,.219,.145],
         [2.855,.947,.178,.126],[2.841,.818,.131,.106],[a,.618,.089,.075],[a,.532,.081,.073]]
         :[[1.793,1.392,.247,.132],[1.797,1.113,.28,.161],[1.854,.948,.238,.156],
         [1.813,.817,.177,.122],[a+.051,.659,.122,.095],[a-.018,.581,.093,.079],[a,.503,.081,.069]]
        const white=(fore?t===1:side>0)
        shape(coat,[...leg,[a,.438,.064,.062],[a+.012,.323,.057,.056],[a+.014,.257,.065,.064]],d)
        shape(white?sock:mane,[[a+.011,.289,.06,.061],[a+.005,.236,.075,.072],
        [a+.028,.189,.071,.065],[a+.072,.127,.071,.07],[a+.092,.102,.074,.076]],d,0,10)
        shape(horn,[[a+.075,.131,.074,.074],[a+.099,.105,.093,.085],[a+.119,.039,.121,.103],
         [a+.115,.015,.118,.102]],d,0,10)
        shape(steel,[[a+.116,.025,.119,.101],[a+.118,0,.114,.099]],d,0,10)
      }
      loft(coat,[[...p(3.401,2.086,t*.091),.057,.05],[...p(3.385,2.19,t*.122),.059,.067],
        [...p(3.402,2.283,t*.153),.038,.042],[...p(3.432,2.339,t*.164),.007,.009]].map(q=>[...q,PI]),9)
      oval(mane,...p(3.432,2.233,t*.141),.014,.066,.029,-.15,8)
      oval(mane,...p(3.626,1.961,t*.143),.056,.043,.033,.126)
      oval(pupil,...p(3.633,1.963,t*.162),.041,.031,.023,.126)
      oval(cream,...p(3.65,1.975,t*.182),.012,.011,.008,0,7)
      oval(pupil,...p(3.949,1.625,t*.095),.043,.025,.022,-.427,8)
      ribbon(pupil,[p(3.877,1.503,t*.111),p(3.923,1.496,t*.097),p(4.013,1.549,t*.05)],.009,5)
    }
    if(side>0){
      ribbon(sock,[p(3.583,2.118),p(3.656,2.064),p(3.727,1.976),p(3.79,1.858),p(3.881,1.757),p(3.934,1.673)],.034,12)
    }
    // Crownpiece, broad leather noseband, brass bit, girth and piped breast collar.
    function band(m,x,y,w,b,a,r){
      const path=[]
      for(let k=0;k<=16;k++){
        const theta=k*PI/8,f=w*Math.cos(theta)
        path.push(p(x+Math.cos(a)*f,y+Math.sin(a)*f,Math.sin(theta)*b))
      }
      ribbon(m,path,r,20,7)
    }
    band(leather,3.791,1.69,.129,.128,.677,.027)
    band(brass,3.775,1.704,.132,.128,.677,.009)
    band(leather,3.484,1.955,.215,.176,1.29,.019)
    band(leather,2.364,1.201,.404,.366,PI/2,.044)
    band(brown,2.388,1.201,.41,.373,PI/2,.015)
    band(leather,3.022,1.412,.463,.349,2.14,.084)
    band(brass,3.073,1.437,.483,.37,2.14,.025)
    band(brown,3.108,1.461,.457,.341,2.14,.032)
    post(teak,[1.031,.909,z-.431],[1.031,.909,z+.431],.041)
    post(blue,[.874,.866,z],[1.034,.909,z],.045)
    for(const t of S){
      ribbon(leather,[p(3.467,2.077,t*.155),p(3.645,2.076,t*.104),p(3.673,2.052,0)],.022,6)
      ribbon(leather,[p(3.432,2.11,t*.143),p(3.506,1.914,t*.182),p(3.68,1.737,t*.148),p(3.813,1.563,t*.123)],.023,8)
      box(leather,...p(3.536,1.904,t*.187),.117,.146,.021,.012,[0,0,-.27])
      for(const [x,y,o,r] of [[3.814,1.56,.126,.046],[3.484,2.001,.179,.027],[2.387,1.214,.412,.041],[3.07,1.331,.419,.074],[1.86,1.257,.38,.038]]){
        loop(brass,...p(x,y,t*o),r,.012,undefined,10)
      }
      ribbon(leather,[p(2.372,1.248,.372*t),p(1.883,1.231,.376*t),p(1.596,1.209,.354*t),p(1.443,1.174,.224*t),p(1.403,1.173,0)],.032,12)
      ribbon(leather,[p(1.871,1.229,.382*t),p(1.884,1.524,.273*t),p(1.906,1.642,0)],.022,8)
      ribbon(brown,[[1.033,.911,z+.413*t],p(1.568,.988,.40*t),p(2.411,1.12,.404*t),p(3.075,1.32,.421*t)],.032,10)
      for(let k=0;k<4;k++)loop(steel,1.073+.046*k,.916+.006*k,z+t*.414,.029,.008,[k%2*1.26,0,0],8)
      ribbon(leather,[p(3.831,1.564,.148*t),p(3.446,1.507,.289*t),p(3.021,1.572,.382*t),p(2.358,1.647,.309*t),[1.064,1.914,z*.683+.197*t],[.644,2.029,.35*side+.118*t],[.413,2.113,.283*side+.078*t],[.141,2.1,.283*side+.078*t],[.119,2.067,.283*side+.078*t]],.012,22)
    }
    ribbon(brown,[p(3.107,1.216,-.375*side),[3.319,1.099,side*.309],[3.34,1.09,0]],.026)
  }
  for(const [m,gs] of inventory){
    const mesh=new THREE.Mesh(mergeGeometries(gs),m)
    mesh.name=m.name
    prop.add(mesh)
  }
  const center=new THREE.Box3().setFromObject(prop,true).getCenter(new V())
  for(const child of prop.children)child.geometry.translate(-center.x,0,-center.z)
  return prop
}
