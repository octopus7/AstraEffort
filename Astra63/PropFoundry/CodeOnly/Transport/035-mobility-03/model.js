import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view = [.91,.405,1]

// Double-ended electric saloon, 1435 mm gauge. X follows the track, tire contact at Y=0.
// Centre of the trolley wheel runs 5.12 m above rail level.
export function createProp(){
  const prop = new THREE.Group(), batches = new Map(), V = THREE.Vector3, PI=Math.PI
  prop.name = 'Harbour tram • short wheelbase motor car'
  function paint(name,color,metalness=.12,roughness=.45,options={}){
    return new THREE.MeshStandardMaterial({name,color,metalness,roughness,...options})
  }
  const enamel=paint('Deep malachite enamel',0x12605a),green=paint('Raised bottle green mouldings',0x208074)
  const shade=paint('Recessed green coach panels',0x114a4b),cream=paint('Buttercream upper coach',0xffdf9c)
  const ivory=paint('Ivory coach lining',0xffefc5), gilt=paint('Gold leaf pinstriping',0xf4bc58,.38,.31)
  const brass=paint('Worn brass hardware',0xd7953b,.67,.26), bronze=paint('Oxidised brass fittings',0x85522c,.64)
  const iron=paint('Blued undercarriage',0x313e48,.55), slate=paint('Gunmetal castings',0x505e69,.48)
  const steel=paint('Bright steel tires and edges',0x98a5a5,.65,.3), rubber=paint('Graphite recesses',0x202c35,.3)
  const oak=paint('Honey oak sash',0xb36732),chestnut=paint('Varnished mahogany',0x753e27),wood=paint('Oiled teak floor',0x865332)
  const roof=paint('Warm lead painted canvas',0x889694,.22,.68), edging=paint('Weathered zinc roll',0xc2c0a9,.44)
  const pane=paint('Smoky aquamarine glazing',0x83bccc,.26,.16,{transparent:true,opacity:.61,depthWrite:false,side:THREE.DoubleSide,vertexColors:true})
  shade.vertexColors=true
  const fanlight=paint('Prismatic blue transom glass',0x36717a,.41,.21)
  const opal=paint('Fluted opal headlamp glass',0xffedb4,.24,.17)
  const red=paint('Ruby marker glass',0xbd431f,.28,.24)
  const Y=new V(0,1,0), signs=[-1,1]
  let frame=new THREE.Matrix4()
  function emit(m,g,pos=[0,0,0],rot=[0,0,0]){
    if(g.index)g=g.toNonIndexed()
    if(m.vertexColors){
      const colors=[],points=g.attributes.position
      for(let i=0;i<points.count;i++){
        const level=points.getY(i)+pos[1]
        const gain=m===pane?THREE.MathUtils.clamp(.54+(level-2.41)*.84,.14,.95):.94+.19*(level-1.5)+.032*Math.cos(4*pos[0])
        colors.push(gain,gain,gain)
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    }
    const q = rot.isQuaternion ? rot : new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot,'YXZ'))
    g.applyMatrix4(new THREE.Matrix4().compose(new V(...pos),q,new V(1,1,1)).premultiply(frame))
    if(!batches.has(m))batches.set(m,[])
    batches.get(m).push(g)
  }
  function block(m,x,y,z,w,h,d,r=0,rot){
    emit(m,r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d),[x,y,z],rot)
  }
  function bar(m,a,b,r,r2=r,n=10){
    const v=new V(...a),w=new V(...b),dir=w.clone().sub(v)
    emit(m,new THREE.CylinderGeometry(r2,r,dir.length(),n),v.add(w).multiplyScalar(.5).toArray(),
         new THREE.Quaternion().setFromUnitVectors(Y,dir.normalize()))
  }
  function tube(m,pts,r,count=12){
    emit(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),count,r,7,false))
  }
  function ring(m,x,y,z,r,t,rot,n=20){
    emit(m,new THREE.TorusGeometry(r,t,6,n),[x,y,z],rot)
  }
  function sheet(m,pts,d,center,rot){
    const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)))
    emit(m,new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),center,rot)
  }
  function panel(m,x,y,z,w,h,f,d){
    for(const t of signs){
      block(m,x+t*(w-f)*.5,y,z,f,h,d)
      block(m,x,y+t*(h-f)*.5,z,w-2*f,f,d)
    }
  }
  function crown(m,len,z,y,rise,thick){
    const arc=Array.from({length:15},(_,i)=>[z*(i/7-1),y+rise*(1-(i/7-1)**2)])
    sheet(m,[[z,y-thick],[-z,y-thick],...arc],len,[0,0,0],[0,-PI/2,0])
  }
  // The two motor wheelsets and the external journals hang below the timber sole bars.
  block(iron,0,.793,0,4.73,.25,1.32,.05)
  block(rubber,0,.633,0,2.1,.48,1.1,.075)
  for(const a of signs){
    const x=a*1.36
    bar(iron,[x,.404,-.98],[x,.404,.98],.095)
    bar(slate,[x,.404,-.48],[x,.404,.48],.23,.23,14)
    for(const s of signs){
      const wheel=(m,u,v,r,n=24)=>bar(m,[x,.404,s*u],[x,.404,s*v],r,r,n)
      wheel(steel,.6515,.7835,.404)
      wheel(iron,.781,.801,.354)
      wheel(rubber,.799,.81,.273)
      wheel(slate,.81,.915,.153,14)
      ring(slate,x,.404,s*.818,.294,.023)
      for(let j=0;j<7;j++){
        const phi=2*PI*j/7
        block(iron,x+.208*Math.cos(phi),.404+.208*Math.sin(phi),s*.823,.194,.061,.032,0,[0,0,phi])
      }
      block(iron,x,.47,s*.943,.38,.49,.15,.033)
      block(slate,x,.405,s*1.032,.307,.254,.105,.026)
      wheel(steel,1.08,1.11,.094,12)
      wheel(bronze,1.11,1.13,.057,8)
      for(const t of signs){
        block(slate,x+t*.222,.582,s*.977,.056,.48,.1)
        bar(iron,[x+t*.41,.665,s*.98],[x+t*.41,.945,s*.98],.068)
        for(let j=0;j<4;j++)bar(slate,[x+t*.41,.688+.059*j,s*.98],[x+t*.41,.722+.059*j,s*.98],.095,.095,8)
      }
      for(let j=0;j<3;j++)block(j===2?slate:iron,x,.64+.039*j,s*1.028,.69+.1*j,.036,.119)
    }
  }
  for(const s of signs){
    block(iron,0,.803,s*.96,4.45,.18,.16,.02)
    block(slate,0,.753,s*1.046,4.5,.041,.045)
    block(slate,0,.439,s*.99,2.39,.11,.106,.014)
    for(let k=-1;k<=1;k++){
      block(iron,k*.654,.59,s*.99,.072,.293,.08,0,[0,0,k*.56])
      bar(bronze,[k*.655,.444,1.03*s],[k*.655,.444,1.065*s],.042,.042,8)
    }
    for(let j=0;j<2;j++)block(j?iron:slate,0,.57+j*.074,s*1.026,1.65,.041,.04)
  }
  block(iron,0,.943,0,5.74,.175,2.14,.033)
  block(wood,0,1.047,0,5.62,.111,2.144,.027)
  // Side walls. Each of the six drop windows has a transom and a separate sill.
  for(const s of signs){
    block(enamel,0,1.486,s*1.031,5.62,.89,.114,.023)
    block(green,0,1.074,s*1.098,5.72,.092,.084,.017)
    block(gilt,0,1.135,s*1.116,5.63,.021,.028)
    block(shade,0,1.848,s*1.09,5.645,.159,.058)
    block(gilt,0,1.817,s*1.132,5.624,.031,.022)
    block(cream,0,1.936,s*1.077,5.69,.11,.14,.02)
    block(chestnut,0,1.882,s*1.114,5.68,.042,.107)
    block(cream,0,2.979,s*1.033,5.66,.19,.148)
    block(oak,0,2.897,s*1.076,5.57,.034,.09)
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.91
      block(shade,x,1.464,s*1.095,.799,.529,.028)
      panel(green,x,1.465,s*1.116,.846,.583,.038,.047)
      panel(gilt,x,1.465,s*1.116,.739,.47,.012,.02)
      panel(oak,x,2.436,s*1.034,.852,.944,.046,.091)
      block(pane,x,2.368,s*1.036,.772,.714,.012)
      block(chestnut,x,2.718,s*1.054,.78,.051,.088)
      block(fanlight,x,2.807,s*1.03,.789,.129,.047)
      block(gilt,x,2.733,s*1.101,.787,.015,.012)
      block(brass,x,2.017,s*1.092,.104,.039,.044)
      block(oak,x,1.843,s*.937,.867,.098,.092)
    }
    for(let i=0;i<7;i++){
      const x=(i-3)*.91
      block(cream,x,2.443,s*1.057,.104,1.104,.119)
      block(ivory,x,2.453,s*1.119,.056,.765,.021)
      block(cream,x,2.862,s*1.082,.171,.117,.105)
      block(green,x,1.475,s*1.103,.052,.676,.052)
    }
    // Small brass wings and a lozenge on the central stile.
    for(const t of signs)for(let j=0;j<3;j++){
      block(gilt,(.16-j*.022)*t,1.548-j*.06,1.15*s,.26-j*.054,.026,.018)
    }
    block(gilt,0,1.48,1.161*s,.246,.246,.044,.012,[0,0,PI/4])
    block(shade,0,1.48,1.187*s,.194,.194,.029,.012,[0,0,PI/4])
    bar(brass,[0,1.48,s*1.201],[0,1.48,s*1.231],.068,.057,12)
    block(oak,0,1.485,s*.77,4.97,.112,.438,.034)
    for(let k=0;k<4;k++)block(k%2?wood:oak,0,1.566+.1*k,s*.947,4.95,.087,.04)
    for(const t of signs){
      block(chestnut,t*1.87,1.29,s*.756,.138,.419,.35)
      bar(brass,[t*1.78,1.48,s*.526],[t*1.78,3.078,s*.526],.021)
    }
  }
  // Both open platforms are guarded by a three-facet glass screen.
  for(const end of signs){
    frame.makeRotationY(end===1?0:PI)
    block(iron,3.292,.953,0,1.137,.159,1.953,.039)
    block(wood,3.311,1.048,0,1.145,.102,1.925,.03)
    block(chestnut,2.769,1.526,0,.087,.853,2.119)
    block(oak,2.82,1.541,0,.034,.743,.731)
    block(cream,2.774,2.967,0,.165,.236,2.123)
    block(pane,2.777,2.387,0,.03,.942,2.055)
    block(oak,2.781,1.91,0,.134,.097,2.073)
    block(chestnut,2.788,2.727,0,.098,.054,2.052)
    for(const s of signs){
      block(oak,2.79,1.991,s*.42,.115,1.909,.092)
      block(cream,2.78,2.423,s*1.003,.148,1.093,.081)
      bar(brass,[2.88,1.72,s*.306],[2.88,1.981,s*.306],.026)
      for(let k=0;k<2;k++){
        const y=.342+.331*k,z=s*(1.168-.165*k)
        block(iron,3.218,y,z,.872,.085,.329,.017)
        block(wood,3.218,y+.043,z,.849,.033,.289)
        block(steel,3.218,y+.015,z+s*.162,.87,.034,.034)
      }
      for(const x of [2.862,3.575]){
        bar(iron,[x,.319,s*1.147],[x,.944,s*.815],.048)
        tube(brass,[[x,1.11,s*.986],[x,1.212,s*1.128],[x,1.88,s*1.128],[x,2.147,s*1.11],[x,2.242,s*1.013]],.026,10)
      }
    }
    block(slate,3.163,1.477,-.677,.403,.814,.342,.063)
    bar(brass,[3.163,1.872,-.677],[3.163,1.942,-.677],.174)
    bar(iron,[3.163,1.942,-.677],[3.163,2.023,-.677],.058)
    bar(brass,[3.163,2.009,-.677],[3.016,2.009,-.55],.024)
    bar(chestnut,[3.016,1.981,-.55],[3.016,2.094,-.55],.035)
    bar(iron,[3.387,1.087,.51],[3.387,1.971,.51],.044)
    ring(brass,3.387,1.965,.51,.18,.017,[PI/2,0,0])
    for(const j of [0,1])block(brass,3.387,1.965,.51,j?.03:.351,.022,j?.351:.03)
    const car=frame.clone()
    for(const facet of [-1,0,1]){
      const w=facet?.605:.965
      frame=car.clone().multiply(new THREE.Matrix4().makeTranslation(facet?3.78:3.913,0,facet*.733))
       .multiply(new THREE.Matrix4().makeRotationY(-facet*.464))
      block(enamel,0,1.448,0,.129,1.009,w+.014,.02)
      block(shade,.064,1.487,0,.031,.558,w-.113)
      block(green,.085,1.045,0,.063,.132,w+.043,.012)
      block(gilt,.081,1.155,0,.031,.029,w+.031)
      block(gilt,.08,1.805,0,.03,.035,w+.035)
      block(oak,.03,1.891,0,.18,.081,w+.04,.016)
      block(cream,0,1.971,0,.148,.1,w+.021)
      block(pane,0,2.426,0,.016,.855,w-.08)
      block(cream,0,2.945,0,.165,.22,w+.041)
      block(oak,.009,2.81,0,.105,.063,w-.039)
      block(chestnut,.009,2.049,0,.102,.064,w-.039)
      for(const t of signs){
        block(cream,0,2.417,t*(w/2-.022),.148,.91,.085,.016)
        block(oak,.013,2.412,t*(w/2-.083),.094,.81,.051)
      }
      block(iron,.041,.913,0,.211,.17,w+.025,.024)
      block(slate,.153,.916,0,.035,.066,w+.027)
      if(facet){
        bar(bronze,[.072,1.594,0],[.152,1.594,0],.085)
        bar(red,[.152,1.594,0],[.169,1.594,0],.059,.048,12)
      }
    }
    frame=car
    const lens=(m,x,u,r,r2=r)=>bar(m,[x,1.492,0],[u,1.492,0],r,r2,24)
    lens(iron,3.943,4.105,.213,.243)
    lens(brass,4.105,4.176,.242,.227)
    lens(opal,4.177,4.214,.193,.169)
    ring(brass,4.18,1.492,0,.202,.02,[0,PI/2,0])
    // Bell under eave and the suspended slat lifeguard.
    bar(bronze,[4.045,3.103,0],[4.045,2.945,0],.044)
    bar(brass,[4.045,2.846,0],[4.045,2.971,0],.13,.055,14)
    bar(iron,[4.045,2.81,0],[4.045,2.866,0],.035)
    block(iron,4.072,.182,0,.113,.105,1.964,.029)
    block(slate,4.094,.223,0,.094,.042,1.936)
    for(let k=-7;k<=7;k++)block(slate,3.902,.512,k*.129,.052,.766,.041,0,[0,0,.494])
    for(const t of signs)bar(iron,[4.086,.186,t*.941],[3.577,.926,t*.867],.045)
    block(iron,4.052,.77,0,.407,.141,.267,.035)
    block(bronze,4.22,.772,0,.173,.097,.157,.022)
    bar(slate,[4.194,.79,0],[4.194,.944,0],.047)
  }
  frame.identity()
  // Layered barrel roof, ribbed canvas and glazed clerestory.
  block(chestnut,0,3.068,0,8.163,.132,2.353,.056)
  block(cream,0,3.146,0,8.245,.121,2.402,.053)
  crown(roof,8.27,1.234,3.206,.194,.047)
  for(const s of signs){
    block(edging,0,3.193,s*1.227,8.261,.062,.05,.021)
    block(shade,0,3.481,s*.497,6.14,.258,.109,.021)
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.602
      block(fanlight,x,3.493,s*.559,.51,.153,.032)
      block(green,x-.267,3.493,s*.559,.065,.21,.052)
    }
    block(gilt,0,3.385,s*.575,6.15,.026,.039)
    block(enamel,3.054*s,3.477,0,.176,.256,1.109,.032)
    for(let i=0;i<4;i++)block(slate,3.147*s,3.402+.041*i,0,.049,.021,.819)
  }
  for(let k=-5;k<=5;k++)for(const s of signs){
    const pts=[]
    for(let j=0;j<5;j++){
      const z=1.22-j*.169
      pts.push([k*.743,3.205+.194*(1-(z/1.234)**2),s*z])
    }
    tube(edging,pts,.012,4)
  }
  block(edging,0,3.626,0,6.474,.111,1.376,.033)
  crown(roof,6.477,.694,3.684,.072,.036)
  // Sprung, swivelling trolley pole with grooved contact wheel and retriever line.
  for(const s of signs){
    block(wood,.11,3.77,s*.324,1.317,.102,.116,.019)
    for(const x of [-.302,.469])bar(bronze,[x,3.786,s*.322],[x,3.887,s*.322],.076)
  }
  block(iron,.1,3.9,0,1.056,.058,.774,.017)
  bar(slate,[.1,3.925,0],[.1,4.049,0],.338,.278,18)
  bar(bronze,[.193,4.128,-.188],[.193,4.128,.188],.11)
  for(const s of signs){
    block(iron,.198,4.09,s*.114,.232,.168,.064)
    bar(slate,[.16,4.098,s*.132],[-.814,4.27,s*.061],.042)
    for(let j=0;j<8;j++){
      const x=-.066-.064*j
      bar(steel,[x,4.14+.011*j,s*.096],[x-.031,4.147+.011*j,s*.096],.061,.061,8)
    }
    bar(iron,[-2.846,5.012,0],[-3.19,5.12,s*.077],.03)
    bar(brass,[-3.19,5.12,s*.037],[-3.19,5.12,s*.067],.117,.117,14)
  }
  bar(iron,[.319,4.089,0],[-3.129,5.106,0],.058,.032)
  bar(bronze,[-3.19,5.12,-.047],[-3.19,5.12,.047],.092,.092,14)
  ring(brass,-4.174,3.178,0,.049,.014,[PI/2,0,0],12)
  tube(iron,[[-3.222,5.052,0],[-3.733,4.078,0],[-4.174,3.178,0],[-4.153,2.055,0],[-4.031,1.844,0]],.012)
  for(const [m,items] of batches){
    const mesh=new THREE.Mesh(mergeGeometries(items),m)
    mesh.name=m.name
    prop.add(mesh)
  }
  return prop
}
