import {Mesh, Vector3, type BufferGeometry, type Object3D} from 'three'

// work() places its fixed scenery in stage coordinates. Moving nodes still have
// identity transforms when World constructs the floor. Only known bases are
// sampled here, never a held tool, particle, painted trail or unposed limb.
const fixed:Record<string,string[]>={
  'shotgun-duck':['RuinedGantry'],
  'hunting-balance':['Trestle'],'hunting-break':['WindowFrame'],
  'salvage-pry':['ScrapCache'],'salvage-shutter':['ShutterFrame'],'salvage-fuse':['PartsCabinet'],
  'salvage-starter':['Genset'],'salvage-battery':['Skids'],'salvage-wheel':['JackStand'],
  'salvage-winch':['WinchStand'],
  'workshop-bend':['BenchVise'],'workshop-hone':['StoneStand'],'workshop-saw':['Sawhorse'],
  'workshop-nail':['Case'],'workshop-coupling':['PipeStand'],'workshop-inflate':['PumpAndWheel'],
  'workshop-brace':['DrillJig'],'workshop-crossbar':['Brackets'],
  'water-pump':['PumpBase'],'water-well':['WellFrame'],'water-rain':['RainBarrel'],
  'water-pour':['PourStand'],'water-filter':['FilterStation'],
  'camp-bellows':['CampStones'],'camp-tinder':['CampLog'],'camp-seal':['PrepTable'],
  'camp-burner':['CampBurner'],'camp-unload':['SoupStove','LowCrate'],'camp-doze':['SupplySeat'],
  'roaming-flashlight':['RuinedPier'],'roaming-meter':['LeakDrum'],'roaming-staff':['RubbleRidge'],
}
type Patch={offset:Vector3;radius:number;strength:number}
type Spot=Patch & {node:Object3D}
const cache=new WeakMap<BufferGeometry,Map<number,Patch[]>>()

// Sample the actual bottom faces, including wide polygons with no interior
// vertices. Quantization prevents a ring of tiny bolts dominating a broad base.
function footprintSamples(g:BufferGeometry){
  const vertices=g.getAttribute('position'),index=g.getIndex()
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),p=new Vector3()
  const cells=new Map<number,Vector3>()
  function add(v:Vector3){
    if(v.y<-.003||v.y>.018)return
    const cell=Math.round(v.x/.035)*1024+Math.round(v.z/.035)
    if(!cells.has(cell))cells.set(cell,v.clone())
  }
  for(let i=0;i<vertices.count;i++)add(p.fromBufferAttribute(vertices,i))
  const count=index?index.count:vertices.count
  for(let i=0;i<count;i+=3){
    a.fromBufferAttribute(vertices,index?index.getX(i):i)
    b.fromBufferAttribute(vertices,index?index.getX(i+1):i+1)
    c.fromBufferAttribute(vertices,index?index.getX(i+2):i+2)
    if(Math.max(a.y,b.y,c.y)>.018)continue
    const n=Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.04)
    if(n<2)continue
    b.sub(a);c.sub(a)
    for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++)add(p.copy(a).addScaledVector(b,j/n).addScaledVector(c,k/n))
  }
  return [...cells.values()]
}

// Start with separated feet, then refine each centre onto the nearest occupied
// patch. A shelf with two legs does not receive a third shadow in the gap.
function base(g:BufferGeometry,limit:number):Patch[]{
  let byLimit=cache.get(g)
  if(!byLimit){byLimit=new Map();cache.set(g,byLimit)}
  const cached=byLimit.get(limit)
  if(cached)return cached
  const samples=footprintSamples(g)
  if(!samples.length)return []
  const seeds=[samples[0]]
  function closest(v:Vector3,points:Vector3[]){
    let index=0,distance=Infinity
    for(let i=0;i<points.length;i++){
      const d=v.distanceToSquared(points[i])
      if(d<distance){distance=d;index=i}
    }
    return {index,distance}
  }
  while(seeds.length<limit){
    let far=.19**2,next:Vector3|undefined
    for(const p of samples){
      const d=closest(p,seeds).distance
      if(d>far){far=d;next=p}
    }
    if(!next)break
    seeds.push(next)
  }
  let regions:Vector3[][]=[]
  for(let pass=0;pass<4;pass++){
    regions=seeds.map(()=>[])
    for(const p of samples)regions[closest(p,seeds).index].push(p)
    for(const [i,set] of regions.entries()){
      const center=set.reduce((sum,p)=>sum.add(p),new Vector3()).multiplyScalar(1/set.length)
      seeds[i]=set[closest(center,set).index]
    }
  }
  const patches=seeds.map((offset,i)=>{
    const points=regions[i]
    const spread=Math.sqrt(points.reduce((sum,p)=>sum+p.distanceToSquared(offset),0)/points.length)
    return {offset,radius:Math.min(.196,.065+spread),strength:1.6}
  })
  byLimit.set(limit,patches)
  return patches
}

// updateStage reads the gain each frame, after applying the prop tracks.
// Fade quickly after lift-off. A suspended tire should cast no foot contact.
function moving(node:Object3D,offset:Vector3,radius:number,gain:number):Spot{
  return {node,offset,radius,get strength(){
    const e=node.matrixWorld.elements
    // None of the three animated pivots rests at the stage origin.
    if(e[12]===0&&e[13]===0&&e[14]===0)return 0
    const height=offset.x*e[1]+offset.y*e[5]+offset.z*e[9]+e[13]
    if(height<-.006||height>.07)return 0
    const u=Math.max(0,(height-.008)/.062)
    return gain*(1-u*u*(3-2*u))
  }}
}

export function survivorFootprint(id:string,root:Object3D){
  const spots:Spot[]=[]
  const wheel=id==='salvage-wheel'?root.getObjectByName('Wheel'):undefined
  if(wheel instanceof Mesh&&wheel.geometry.boundingBox){
    const y=wheel.geometry.boundingBox.min.y
    for(const z of [-.062,.062])spots.push(moving(wheel,new Vector3(0,y,z),.095,1.42))
  }
  const staff=id==='roaming-staff'?root.getObjectByName('TrekkingStaff'):undefined
  if(staff instanceof Mesh)spots.push(moving(staff,new Vector3(),.048,1.9))
  const drum=id==='salvage-drum'?root.getObjectByName('FuelDrum'):undefined
  if(drum instanceof Mesh&&drum.geometry.boundingBox){
    // Follow the fixed pivot, the two reinforcing hoops and the top lip
    // until the drum lands, then switch to the underside of its circular foot.
    const r=-drum.geometry.boundingBox.min.z
    for(const y of [0,.223,.477,.707])spots.push(moving(drum,new Vector3(0,y,-r),.147,1.63))
    for(const x of [-.106,.106])for(const z of [-.077,.117])
      spots.push(moving(drum,new Vector3(x,0,z),.155,1.47))
  }
  const names=Object.hasOwn(fixed,id)?fixed[id]:[]
  for(const [i,name] of names.entries()){
    const node=root.getObjectByName(name)
    if(!(node instanceof Mesh))continue
    const budget=Math.floor((8-spots.length)/(names.length-i))
    for(const patch of base(node.geometry,budget))spots.push({...patch,node,offset:patch.offset.clone()})
  }
  return {spots,extent:2.85}
}
