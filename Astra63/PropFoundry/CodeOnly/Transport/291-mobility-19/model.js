import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.61,.322,1]

// Open to the track on +Z. Post centres on a 3.72 x 1.46 m rectangle,
// 4.62 x 2.16 m roof before gutters. Clock projects an extra 10 cm.
export function createProp(){
  const prop=new THREE.Group(),batch=new Map(),V=THREE.Vector3,PI=Math.PI,S=[-1,1]
  prop.name='Harbour line • clock shelter'
  const mat=(name,color,metalness=.2,roughness=.46,extra={})=>
    new THREE.MeshStandardMaterial({name,color,metalness,roughness,...extra})
  const iron=mat('Oil black cast iron',0x283e49,.59),green=mat('Peacock green ironwork',0x1d5854,.45)
  const edge=mat('Light green enamel trim',0x34786e,.37),shadow=mat('Recessed Brunswick enamel',0x154749,.28)
  const gold=mat('Worn honey brass',0xd89338,.65,.31),line=mat('Gold leaf details',0xffcc71,.42,.31)
  const cream=mat('Warm ivory cornice',0xf1d69f),amber=mat('Leaded amber glass',0xd77b27,.28,.21)
  const turquoise=mat('Prussian blue fanlight',0x277385,.3,.23)
  const glass=mat('Blue rain screen glass',0x8fbac9,.32,.16,{transparent:true,opacity:.47,depthWrite:false,side:THREE.DoubleSide,vertexColors:true})
  const oak=mat('Varnished oak slats',0xc97938,.07,.49),wood=mat('Weathered oak slats',0xa4552b,.07,.57)
  const wear=mat('Exposed oak grain',0xe39954,.09,.61)
  const dial=mat('Porcelain clock dial',0xffedc4,.08,.32),ink=mat('Lampblack clock hands',0x212936,.23)
  const copper=mat('Weathered copper roof',0x488579,.39,.62,{vertexColors:true,side:THREE.DoubleSide})
  const ridge=mat('Verdigris folded seams',0x72a797,.41,.53),cocoa=mat('Patinated copper lips',0x99502b,.48,.47)
  const yAxis=new V(0,1,0)
  let offset=new THREE.Matrix4()
  function piece(m,g,p=[0,0,0],rot=[0,0,0]){
    if(g.index)g=g.toNonIndexed()
    if(m===glass){
      const points=g.getAttribute('position'),color=[]
      for(let i=0;i<points.count;i++){
        const k=.62+.55*points.getY(i)+.11*points.getX(i)
        color.push(k,k,k)
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
    }
    const q=rot.isQuaternion?rot:new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'))
    g.applyQuaternion(q).translate(...p).applyMatrix4(offset)
    if(!batch.has(m))batch.set(m,[])
    batch.get(m).push(g)
  }
  function block(m,x,y,z,l,h,w,r=0,rot){
    piece(m,r?new RoundedBoxGeometry(l,h,w,1,r):new THREE.BoxGeometry(l,h,w),[x,y,z],rot)
  }
  function rod(m,a,b,r,t=r,n=10){
    const v=new V(...a),w=new V(...b),u=w.clone().sub(v)
    piece(m,new THREE.CylinderGeometry(t,r,u.length(),n),v.add(w).multiplyScalar(.5).toArray(),
      new THREE.Quaternion().setFromUnitVectors(yAxis,u.normalize()))
  }
  function bent(m,pts,r,n=12){
    piece(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n,r,6),[0,0,0])
  }
  function ring(m,x,y,z,r,d,rot,n=16){
    piece(m,new THREE.TorusGeometry(r,d,6,n),[x,y,z],rot)
  }
  function cast(m,x,y,z,profile,n=10){
    piece(m,new THREE.LatheGeometry(profile.map(([h,r])=>new THREE.Vector2(r,h)),n),[x,y,z])
  }
  function inset(m,x,y,z,w,h,f,d){
    for(const s of S){
      block(m,x+s*(w-f)/2,y,z,f,h,d)
      block(m,x,y+s*(h-f)/2,z,w-2*f,f,d)
    }
  }
  function ball(m,x,y,z,r,elongation=1){
    piece(m,new THREE.SphereGeometry(r,10,6).scale(1,elongation,1),[x,y,z])
  }
  // Tapered cast columns with fluted shafts and stepped shoe plates.
  for(const a of S)for(const b of S){
    const x=1.86*a,z=.73*b
    block(iron,x,.037,z,.296,.074,.296,.018)
    block(green,x,.118,z,.24,.118,.24,.018)
    for(const t of S)for(const u of S)rod(gold,[x+.114*t,.072,z+.114*u],[x+.114*t,.09,z+.114*u],.019,.017,6)
    cast(green,x,.161,z,[[0,.123],[.071,.107],[.082,.116],[.123,.116],[.146,.091],[.544,.086],[.591,.107],
       [.632,.104],[.692,.068],[1.836,.063],[1.897,.094],[1.946,.098],[2.029,.131],[2.078,.133]],12)
    for(const [h,r] of [[.245,.121],[.778,.11],[.841,.079],[2.04,.095],[2.206,.14]]){
      rod(gold,[x,h,z],[x,h+.025,z],r,r+.003,12)
    }
    for(let k=0;k<6;k++){
      const a=PI*k/3,dx=.064*Math.sin(a),dz=.064*Math.cos(a)
      rod(edge,[x+dx,.863,z+dz],[x+dx,1.995,z+dz],.012,.009,6)
    }
    block(green,x,2.263,z,.286,.108,.286,.014)
    block(gold,x,2.328,z,.309,.03,.304)
  }
  // Repeated glazed bays. The timber kick panels are fielded on each face.
  function bay(width){
    block(shadow,0,.47,0,width,.66,.081)
    block(green,0,.138,0,width+.016,.119,.123,.016)
    block(edge,0,.792,0,width+.018,.091,.148,.017)
    block(gold,0,.847,0,width,.023,.126)
    block(glass,0,1.432,0,width-.058,1.168,.012)
    block(green,0,1.991,0,width,.075,.102)
    block(cream,0,1.952,0,width,.023,.08)
    block(turquoise,0,2.136,0,width-.023,.218,.039)
    block(green,0,2.277,0,width,.103,.111)
    const step=width/3
    for(let k=-1;k<=1;k++){
      const x=k*step
      block(green,x,.468,0,step-.04,.499,.093)
      inset(edge,x,.468,0,step-.031,.528,.029,.121)
      block(shadow,x,.467,0,step-.121,.403,.098)
      block(gold,x,.472,0,.104,.104,.128,0,[0,0,PI/4])
      block(amber,x,2.134,0,.149,.149,.057,0,[0,0,PI/4])
      for(const s of S){
        block(line,x+s*.052,2.134+.052,0,.153,.02,.072,0,[0,0,-s*PI/4])
        block(line,x+s*.052,2.134-.052,0,.153,.02,.072,0,[0,0,s*PI/4])
      }
    }
    for(const s of S){
      const x=s*(width/2-.035)
      block(green,x,1.572,0,.069,1.44,.079)
      block(cream,x-s*.036,1.407,0,.027,1.081,.068)
      block(cream,s*width/6,2.136,0,.038,.217,.069)
      block(edge,s*width/6,1.439,0,.029,1.125,.053)
      block(green,x-s*.088,1.864,0,.255,.049,.08,0,[0,0,-s*PI/4])
    }
  }
  for(let k=-1;k<=1;k++){
    offset.makeTranslation(1.24*k,0,-.73)
    bay(1.199)
  }
  for(const s of S){
    offset.makeTranslation(1.86*s,0,-.175).multiply(new THREE.Matrix4().makeRotationY(-s*PI/2))
    bay(1.05)
    block(green,.531,1.19,0,.096,2.244,.121,.014)
    block(iron,.53,.067,0,.146,.134,.152,.014)
    for(const h of [.18,.785,2.181])block(gold,.53,h,0,.112,.038,.139)
    offset.identity()
    block(green,s*.62,1.177,-.73,.109,2.27,.136,.013)
    block(iron,s*.62,.064,-.73,.195,.128,.212,.018)
    block(gold,s*.62,.795,-.73,.136,.044,.171)
  }
  // Quarter-circle openwork and a curled corbel flanking the waiting area.
  for(const s of S){
    const p=(d,h)=>[s*(1.86-d),h,.73]
    bent(green,[p(.03,1.596),p(.136,1.85),p(.284,2.015),p(.54,2.134),p(.966,2.217),p(1.871,2.251)],.041,24)
    bent(gold,[p(.03,1.651),p(.138,1.885),p(.29,2.045),p(.579,2.174),p(1.01,2.249)],.015,18)
    bent(green,[p(.564,2.143),p(.411,2.244),p(.286,2.224),p(.171,2.116),p(.155,2.012),p(.21,2.002)],.022,18)
    ring(green,...p(.198,2.116),.125,.027)
    ring(gold,...p(.198,2.116),.084,.012,undefined,12)
    rod(green,p(.202,2.037),p(.202,2.202),.014,.013,7)
    rod(green,p(.122,2.119),p(.283,2.119),.014,.014,7)
    ball(gold,...p(.2,2.118),.042)
    ring(green,...p(.564,2.227),.059,.018,undefined,12)
    bent(green,[[s*1.86,1.833,.732],[s*1.86,2.044,.61],[s*1.86,2.161,.359],[s*1.86,2.219,-.232]],.028)
    ring(edge,1.86*s,2.161,.567,.094,.019,[0,PI/2,0],14)
  }
  block(green,0,2.285,.73,3.786,.098,.135,.018)
  block(cream,0,2.314,.73,3.791,.043,.162)
  // Bentwood slats and cast arm-rest brackets, with visible screw heads.
  for(const x of [-1.39,0,1.39]){
    const p=(z,h)=>[x,h,z]
    for(const z of [-.481,-.035]){
      block(iron,x,.032,z,.137,.064,.156,.014)
      bent(green,[p(z,.045),p(z,.159),p(z+(-.262-z)*.48,.342),p(-.266,.414)],.034)
    }
    bent(green,[p(-.588,1.044),p(-.556,.751),p(-.496,.438),p(-.336,.401),p(.011,.406)],.042)
    bent(green,[p(-.533,.644),p(-.425,.688),p(-.066,.683),p(.018,.637),p(-.003,.543),p(-.157,.425)],.031)
    ring(edge,x,.568,-.18,.097,.02,[0,PI/2,0],12)
    block(wood,x,.704,-.241,.112,.055,.485,.023)
    for(let k=0;k<5;k++){
      rod(gold,[x,.479,-.448+.105*k],[x,.492,-.448+.105*k],.011,.011,6)
      rod(gold,[x,.563+.118*k,-.431-.017*k],[x,.563+.118*k,-.419-.017*k],.012,.012,6)
    }
  }
  for(let k=0;k<5;k++){
    block(k%2?wood:oak,0,.459,-.448+.105*k,3.149,.055,.096,.014)
    block(k%2?wood:oak,0,.563+.118*k,-.467-.017*k,3.156,.103,.079,.016,[-.144,0,0])
    for(let i=0;i<4;i++){
      const x=-1.21+.78*i+.115*Math.sin(i+k*7), y=.563+.118*k, z=-.467-.017*k
      const a=.024*Math.cos(i+1.5*k)
      block(k%2?oak:wear,x,y+a,z+.041-a*.145,.267+.095*Math.cos(i*4+k),.005,.002,0,[-.144,0,.008])
      block(k%2?oak:wear,x,.487,-.448+.105*k+a,.363+.13*Math.sin(k-i),.002,.004)
    }
  }
  rod(iron,[-1.415,.294,-.247],[1.415,.294,-.247],.034)
  // Ceiling, laminated eaves and a copper roof with a kicked lower slope.
  block(wood,0,2.351,0,4.364,.107,1.945,.026)
  for(let j=-4;j<=4;j++)block(j%2?wood:oak,0,2.305,j*.202,4.293,.042,.194)
  block(green,0,2.413,0,4.463,.166,2.044,.027)
  block(cream,0,2.4,0,4.523,.092,2.089,.025)
  block(gold,0,2.445,0,4.576,.022,2.119,.009)
  block(iron,0,2.486,0,4.641,.085,2.166,.025)
  const tiers=[[2.315,1.078,2.511],[2.12,.885,2.552],[1.924,.692,2.619],[1.549,.313,2.813],[1.343,.109,2.974],[1.25,.019,3.097]]
  function roofPoint(a,b,i){const [x,z,y]=tiers[i];return [x*a,y,z*b]}
  for(const s of S){
    for(const end of [false,true]){
      const data=[],colors=[],ids=[]
      for(let i=0;i<tiers.length;i++){
        const f=[.62,.87,1.02,1.08,.91,.78][i]
        for(const v of S){
          data.push(...(end?roofPoint(s,v,i):roofPoint(v,s,i)))
          colors.push(f,f,.97*f)
        }
        if(i){
          const k=i*2-2
          if((s===1)!==end)ids.push(k,k+1,k+3,k,k+3,k+2)
          else ids.push(k,k+3,k+1,k,k+2,k+3)
        }
      }
      const g=new THREE.BufferGeometry()
      g.setAttribute('position',new THREE.Float32BufferAttribute(data,3))
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
      g.setIndex(ids);g.computeVertexNormals();piece(copper,g)
    }
    for(const a of S)bent(ridge,tiers.map((_,i)=>roofPoint(a,s,i)),.026,15)
    for(let j=-6;j<=6;j++){
      const d=Math.abs(j*.329)
      const pts=[]
      for(const [x,z,y] of tiers){
        if(x>=d)pts.push([.329*j,y+.002,s*z])
        else{
          pts.push([.329*j,pts.at(-1)[1]+(y-pts.at(-1)[1])*(Math.abs(pts.at(-1)[2])-d+1.234)/(Math.abs(pts.at(-1)[2])-z),s*(d-1.234)])
          break
        }
      }
      bent(ridge,pts,.012,10)
    }
    for(const j of [-1,0,1]){
      const pts=[]
      for(const [x,z,y] of tiers)if(z>=Math.abs(j*.413))pts.push([x*s,y+.002,j*.413])
      if(j)pts.push([1.646*s,2.766,j*.413])
      bent(ridge,pts,.013,9)
    }
    // Collecting gutter and round downpipe with two wall clips and an open shoe.
    rod(green,[-2.305,2.532,1.066*s],[2.305,2.532,1.066*s],.045,.045,10)
    bent(green,[[1.86*s,2.549,-1.063],[1.86*s,2.312,-1.029],[1.86*s,2.155,-.879],
      [1.86*s,1.857,-.865],[1.86*s,.397,-.865],[1.86*s,.197,-.918],[1.86*s,.15,-1.037]],.048,26)
    for(const y of [.593,1.911]){
      block(iron,1.86*s,y,-.824,.127,.059,.154)
      rod(cocoa,[1.86*s,y-.031,-.864],[1.86*s,y+.031,-.864],.062)
    }
    ring(cocoa,1.86*s,.15,-1.037,.049,.01)
    cast(green,1.25*s,3.062,0,[[0,.088],[.095,.077],[.131,.049],[.186,.043],[.206,.069],[.239,.069],[.275,.035],[.392,.002]])
    ball(gold,1.25*s,3.254,0,.054,1.18)
  }
  rod(edge,[-1.337,3.097,0],[1.337,3.097,0],.072,.072,12)
  rod(ridge,[-1.234,3.15,0],[1.234,3.15,0],.031)
  // Street-side eight-day clock with cast feet, stepped bezel, convex crown and winding nut.
  for(const s of S){
    bent(green,[[.47*s,2.473,1.026],[.462*s,2.599,1.026],[.314*s,2.622,1.026],[.212*s,2.721,1.026]],.035)
    ring(gold,.419*s,2.55,1.068,.061,.014,undefined,12)
    rod(iron,[.162*s,2.597,.78],[.162*s,2.897,1.002],.033)
  }
  const clockY=2.834
  const face=(m,z1,z2,r,t=r)=>rod(m,[0,clockY,z1],[0,clockY,z2],r,t,36)
  face(green,.911,1.061,.359,.382)
  face(shadow,.885,.916,.294,.314)
  ring(edge,0,clockY,.886,.283,.016,undefined,24)
  for(const s of S){
    block(gold,.272*s,clockY,.88,.055,.082,.037,.006)
    rod(iron,[.28*s,clockY-.06,.857],[.28*s,clockY+.06,.857],.016)
  }
  face(gold,.866,.887,.041)
  face(iron,.855,.868,.024)
  face(gold,1.052,1.097,.383,.359)
  face(ink,1.095,1.114,.353,.335)
  face(dial,1.111,1.118,.323)
  ring(line,0,clockY,1.123,.319,.009,undefined,32)
  for(let k=0;k<60;k++){
    const hr=k%5===0,a=k*PI/30,r=hr?.268:.29
    block(ink,Math.sin(a)*r,clockY+Math.cos(a)*r,1.124,hr?.026:.007,hr?.066:.018,.01,0,[0,0,-a])
  }
  for(const [a,h,w] of [[-.977,.184,.039],[.839,.243,.024]]){
    block(ink,.39*h*Math.sin(a),clockY+.39*h*Math.cos(a),1.14,w,1.22*h,.019,0,[0,0,-a])
  }
  face(gold,1.151,1.176,.042,.029)
  cast(gold,0,3.205,1.008,[[0,.046],[.051,.034],[.063,.052],[.12,.009]])
  // Centre the actual canopy footprint, including the clock bezel.
  for(const [m,parts] of batch){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m)
    mesh.name=m.name;prop.add(mesh)
  }
  const mid=new THREE.Box3().setFromObject(prop,true).getCenter(new V())
  for(const part of prop.children)part.geometry.translate(-mid.x,0,-mid.z)
  return prop
}
