import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

let source, pending, cloth
const outfits = new Map()
const sin=Math.sin, cos=Math.cos, smooth=THREE.MathUtils.damp
const unit = x => Math.min(1,Math.max(0,x))
const V = THREE.Vector3
const dye = {
  nell: ['4d3427','ad7236','39393a','ab2113'],
  sheriff: ['282321','28333a','242226','7a3923'],
  stable: ['98704a','795338','454953','53666d'],
  printer: ['805936','62897e','302d27','efd7a5'],
  pursuer: ['272126','352f30','211f21','3b4044'],
  citizen: ['705037','637077','343334','a66237'],
  merchant: ['785841','66362e','383231','c19248']
}
// Each citizen and shopkeeper has their own cut, palette and idle posture.
const cast = {
  citizen: [
    ['a67544','5c797a','52504c','d4c2a0',.93,.98,0],
    ['3e3327','b28254','342921','904136',1.04,1.05,1],
    ['ac8554','523747','3e3128','dfa25d',1.10,.95,0],
    ['654330','55604c','4d4c44','decdad',.95,1.02,1]
  ],
  merchant: [
    ['8d6040','853e2c','3b2e23','eac17a',1.13,.99,1],
    ['4c3530','b49870','48352f','5b2933',1.07,.945,0],
    ['664332','263444','483837','739586',.96,1.083,1]
  ],
  pursuer:[
    ['29232a','3a3033','211f21','601b1c',1.06,1,1],
    ['44342f','525347','2e302e','7c4a2b',1,1,1]
  ]
}
const appearances = {}
let people = 0

// Tiled linen slubs. Vertex colors carry leather, soil, skin and faded cloth.
function weave() {
  const n=128, pixels=new Uint8Array(n*n*4)
  let seed=1894
  function rng(){ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296 }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const v=208+36*rng()+6*((i+j)%2)+7*sin(i/8*Math.PI)
    pixels.set([v,v,v,255],(j*n+i)*4)
  }
  const t=new THREE.DataTexture(pixels,n,n)
  t.wrapT=t.wrapS=THREE.RepeatWrapping
  t.generateMipmaps=true
  t.magFilter=THREE.LinearFilter
  t.minFilter=THREE.LinearMipmapLinearFilter
  t.needsUpdate=true
  return t
}
export function loadPerson(){
  return pending??=new GLTFLoader().loadAsync('./models/person.glb').then(({scene})=>{
    cloth=weave()
    source=scene
  })
}

function outfit(mesh,role,look,key,male){
  if(outfits.has(key))return outfits.get(key)
  const g=mesh.geometry.clone()
  const {uv,position:p,color:c,skinIndex:joint,skinWeight:weight}=g.attributes
  const dyeValues=(look||dye[role]).slice(0,4).map((s,i)=>{
    const a=new THREE.Color('#'+s), b=new THREE.Color('#'+dye.nell[i])
    return new THREE.Color(a.r/b.r,a.g/b.g,a.b/b.b)
  })
  const tint=new THREE.Color()
  const longSkirt=look&&!male
  const names=mesh.skeleton.bones.map(o=>o.name)
  const handL=names.indexOf('HandL'),handR=names.indexOf('HandR')
  const folded=names.indexOf('Paper')
  for(let i=0;i<p.count;i++){
    const area=Math.round(uv.getX(i)*16)
    let x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const grain=unit((1.27-y)*1.31)
    const bind=joint.getX(i)
    if(bind===handL||bind===handR){
      // Bend distal digits while keeping knuckles attached to the glove.
      const curl=unit((.772-y)*44)*unit((.255-Math.abs(x))*33)
      if(curl>0){
        joint.setY(i,names.length+(bind===handR?1:0))
        weight.setXY(i,1-curl,curl)
      }
    }
    tint.fromBufferAttribute(c,i)
    if(area)tint.multiply(dyeValues[area===5 ? 1 : area-1])
    if(area===1 && role!=='nell'){
      const cap=role==='printer'
      const brim = 1 + (cap?-.61:(role==='stable'?.28:longSkirt?.35:role==='merchant'?-.46:-.08))*unit((Math.hypot(x,z+.018)-.118)/.08)
      x*=brim
      z=(z+.018)*brim-.018
      if(role==='printer'||longSkirt)y=1.65+(y-1.65)*.9
      if(cap){
        // Visor on the printmaker's narrow work cap.
        z-=.045*unit((-z-.126)/.048)
        y-=.015*unit((1.706-y)/.052)
      }
      if(role==='merchant'&&male)y=1.65+(y-1.65)*1.28
      if(longSkirt)y-=.12*Math.abs(x)
    }
    if(area===0&&role==='printer'&&y>1.659){
      y-=.015
      x*=1.04
      z=(z+.018)*1.04-.018
    }
    if(area===2&&Math.abs(y-.825)<.0001&&Math.abs(x)>.169){
      // Turn the inside of the sleeve back over its seam.
      x=.23*Math.sign(x)
      y=.842
      z=0
      tint.multiplyScalar(.37)
    }
    if(area===3&&y>.8){
      // Leave room for the split coat to fall over the bent thigh.
      x*=1-.125*unit((y-.8)/.08)
      z*=1-.11*unit((y-.8)/.08)
    }
    if(area===5 && longSkirt){
      const hem=unit((1.045-y)/(.53+.14*z/.18))
      y=1.045-.83*hem
      x*=1+.35*hem
      z*=1+.54*hem
      tint.multiplyScalar(.78-.36*hem)
    }else if(area===5 && role!=='nell' && role!=='sheriff'){
      // Short chore coats, long sheriff and courier dusters.
      const lift=role==='pursuer'?.42:.84
      const low=unit((1.03-y)/.47)
      if(y<.92)y+=(.92-y)*lift
      x*=1-.238*low*lift
      z*=1-.20*low*lift
    }
    if(male&&y>1.485&&area===0){
      x*=1.045
      if(role==='stable') tint.multiplyScalar(.60)
      if(role==='printer')x*=.96
      if(role==='sheriff'&&tint.r<.11)tint.lerp(gray,.43)
      if(role==='printer'&&tint.r>.12)tint.multiplyScalar(1.16)
    }
    if(role==='stable'&&area===2&&Math.abs(x)>.187)tint.lerp(worn,.42)
    if(role==='printer'&&area===2&&Math.abs(x)>.192&&y>1.12)tint.lerp(worn,.21)
    if(role==='merchant'&&y<1.34&&y>.85&&area===2)z*=1.12
    if(role==='sheriff'&&y<1.31&&y>.92)z*=1+.14*sin((y-.92)*8.06)
    if(area===2||area===5){
      // The two shoulders and the waist are shaded by neighbouring cloth.
      const crease=Math.exp(-Math.pow((Math.abs(x)-.157)/.033,2))
      const belt=Math.exp(-Math.pow((y-1.033)/.047,2))
      tint.multiplyScalar((1-.22*grain)*(1-.37*crease*unit((y-.96)/.2)*unit((1.42-y)/.07))*(1-.3*belt))
    }
    if(area===2&&y>1.38 && Math.abs(x)<.13)tint.multiplyScalar(.81)
    if(area===0&&y>1.6&&y<1.646)tint.multiplyScalar(1-(y-1.60)*5.2)
    c.setXYZ(i,Math.min(1,tint.r),Math.min(1,tint.g),Math.min(1,tint.b))
    p.setXYZ(i,x,y,z)
    uv.setXY(i,(x+.66*z)*4,(y+.33*z)*4)
  }
  // Render the creased, printed sheet separately only when in use.
  const kept=[]
  for(let i=0;i<g.index.count;i+=3)if(joint.getX(g.index.getX(i))!==folded)
    kept.push(g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))
  g.setIndex(kept)
  const material=mesh.material.clone()
  material.map=cloth
  material.side=THREE.DoubleSide
  material.forceSinglePass=true
  const o={geometry:g,material}
  outfits.set(key,o)
  return o
}
const gray=new THREE.Color(0x91847a)
const worn=new THREE.Color(0xcdaf80)

let pressMaterial
function proofSheet(){
  if(!pressMaterial){
    let map=null
    if(typeof document!=='undefined'){
      const page=document.createElement('canvas')
      page.width=512;page.height=368
      const c=page.getContext('2d')
      c.fillStyle='#f9e7bb';c.fillRect(0,0,512,368)
      c.fillStyle=c.strokeStyle='#422a18'
      c.strokeRect(13,11,486,344)
      c.font='bold 48px Georgia,serif'
      c.textAlign='center'
      c.fillText('The Mercy Press',256,61)
      c.fillRect(27,70,458,4)
      c.font='bold 20px Georgia,serif'
      c.fillText('THE STOLEN WATER OF MERCY CREEK',256,100)
      for(let i=0;i<3;i++)for(let j=0;j<22;j++){
        if(i===2&&j>13)continue
        const len=j%6===5?74:122+10*sin(i*21+j*17)
        c.fillRect(29+156*i,115+j*10,len,3)
      }
      c.fillStyle='#95291a'
      c.font='italic bold 33px Georgia,serif';c.fillText('E. Vale',403,304)
      c.fillRect(331,311,135,2)
      map=new THREE.CanvasTexture(page)
      map.colorSpace=THREE.SRGBColorSpace
      map.anisotropy=2
    }
    pressMaterial=new THREE.MeshStandardMaterial({map,side:THREE.DoubleSide,roughness:.9})
  }
  const page=new THREE.Mesh(new THREE.PlaneGeometry(.35,.238,12,4),pressMaterial)
  // Front points along the printmaker's forward axis in Blender space.
  page.rotation.order='ZXY'
  page.rotation.z=Math.PI
  page.castShadow=true
  return page
}

function articulateDigits(mesh,bones){
  const {bones:chain,boneInverses}=mesh.skeleton
  const all=chain.slice(), inverse=boneInverses.slice()
  for(const side of ['L','R']){
    const palm=bones['Hand'+side]
    const fingers=new THREE.Bone()
    fingers.name='Fingers'+side
    fingers.position.set(side==='L'?-.014:.014,.013,-.085)
    palm.add(fingers)
    bones[fingers.name]=fingers
    all.push(fingers)
    const wristToKnuckle=new THREE.Matrix4().makeTranslation(fingers.position).invert()
    inverse.push(wristToKnuckle.multiply(inverse[chain.indexOf(palm)]))
  }
  mesh.bind(new THREE.Skeleton(all,inverse),mesh.bindMatrix)
}

// The bones below retain Blender's bind axes: local Y forward, Z up.
// Analytic two-link IK positions the ankle on a moving stirrup or planted foot.
const v=new V(),w=new V(),d=new V(),k=new V(),h=new V(),a=new V(),b=new V(),q=new THREE.Quaternion()
const down=new V(0,0,-1)
function solve(first,second,last,start,end,bend,upper,lower,bind,parent){
  const length=d.subVectors(end,start).length()
  d.normalize()
  const reach=Math.min(upper+lower-.00001,Math.max(.045,length))
  const offset=(reach*reach+upper*upper-lower*lower)/(2*reach)
  k.copy(bend).addScaledVector(d,-bend.dot(d)).normalize()
    .multiplyScalar(Math.sqrt(Math.max(0,upper*upper-offset*offset)))
    .addScaledVector(d,offset)
  h.copy(d).multiplyScalar(reach).sub(k).normalize()
  first.quaternion.setFromUnitVectors(bind,k.normalize())
  second.quaternion.setFromUnitVectors(down,h)
  last.quaternion.premultiply(q.copy(second.quaternion).invert())
  second.quaternion.premultiply(q.copy(first.quaternion).invert())
  if(parent)first.quaternion.premultiply(q.copy(parent).invert())
}

export function makePerson(role='nell'){
  if(!source) throw Error('Await loadPerson() before creating a character')
  if(!dye[role])role='citizen'
  const root=new THREE.Group()
  const avatar=clone(source), bones={}
  root.name=role
  root.add(avatar)
  const variant=appearances[role]??0
  appearances[role]=variant+1
  const look=cast[role]?.[variant%cast[role].length]
  const male=look?!!look[6]:['sheriff','stable','pursuer','printer'].includes(role)
  let mat,mesh
  avatar.traverse(o=>{
    if(o.isBone) bones[o.name]=o
    if(o.isSkinnedMesh){
      mesh=o
      const clothing=outfit(o,role,look,role+(look?variant%cast[role].length:''),male)
      o.geometry=clothing.geometry
      mat=o.material=clothing.material
      o.castShadow=o.receiveShadow=true
      o.boundingSphere=new THREE.Sphere(new V(0,.62,0),1.45)
    }
  })
  const B=bones
  articulateDigits(mesh,B)
  const id=people++
  const phase=(id*5.221)%6.283
  const scale=look?.[5]??({sheriff:1.076,stable:1.026})[role]??1
  const breadth=look?.[4]??({sheriff:1.193,stable:1.14,printer:.975})[role]??1
  avatar.scale.set(breadth,scale,scale)
  if(role!=='nell')B.Bag.scale.setScalar(.0001)
  if(role!=='sheriff')B.Badge.scale.setScalar(.0001)
  if(male)B.Braid.scale.setScalar(.0001)
  else B.Beard.scale.setScalar(.0001)
  if(role==='printer')B.Beard.scale.setScalar(.0001)
  const sides=[-1,1].map(s=>{
    const suffix=s<0?'L':'R'
    return {
      s, suffix, arm:B['Arm'+suffix],fore:B['Fore'+suffix],hand:B['Hand'+suffix],fingers:B['Fingers'+suffix],
      thigh:B['Thigh'+suffix],shin:B['Shin'+suffix],foot:B['Foot'+suffix],
      bind:new V(.046*s,0,-.295).normalize()
    }
  })
  const shoulders=new V(), chestRotation=new THREE.Quaternion()
  let stride=0, motion=0, riding=0, steer=0, holding=0
  let speaking=0,dialogTime=0,poseOffset=0,page=null,saddle,slack=0,brake=0,lastSpeed=0
  function update(dt,{speed=0,time=0,turn=0,wet=0,mounted=false,talk=false,paper=false,lift:mountLift}={}){
    // Dialogue pauses the outside world, but the exchange is still live.
    if(talk){dialogTime+=dt;poseOffset+=dt}
    else dialogTime=0
    speaking=smooth(speaking,talk?1:0,9,dt)
    const t=time+phase+poseOffset, velocity=Math.abs(speed)
    const idle=mounted?0:(1-motion)*(1-speaking)*(1-holding)
    const shift=idle*sin(t*.78+phase)
    const slouch=role==='printer'?.055:role==='sheriff'?-.047:.018
    if(mounted&&saddle!==root.parent){
      saddle=root.parent
      for(const limb of sides)limb.grip=saddle?.parent?.getObjectByName('grip'+limb.suffix)
    }else if(!mounted)saddle=null
    brake=smooth(brake,mounted?Math.max(-1,Math.min(1,(lastSpeed-speed)/Math.max(.12,dt*15))):0,7,dt)
    lastSpeed=speed
    slack=smooth(slack,mounted?unit(((sides[0].grip?.position.z??-.4)+(sides[1].grip?.position.z??-.4)+.8)*-5.8):0,6,dt)
    const gallop=mounted?unit((velocity-2)/10):0
    const run=mounted?0:unit((velocity-1.8)/2.3)
    motion=smooth(motion,mounted?0:unit(velocity*1.6),12,dt)
    steer=smooth(steer,turn,7,dt)
    riding=smooth(riding,gallop,5,dt)
    holding=smooth(holding,paper?1:0,6.8,dt)
    const offer=role==='printer'?unit((dialogTime-.46)*1.68)*speaking:0
    stride+=dt*(mounted?3.8+velocity*.78:Math.sign(speed)*Math.PI*Math.min(3.76,velocity/(.48+.26*run)))
    const hoofPhase=saddle?.parent?.parent?.userData?.stride
    const cadence=hoofPhase!=null?hoofPhase*2*Math.PI:stride
    const ripple=sin(t*2.13), nod=sin(cadence-.56)
    const step=motion*sin(stride), lift=motion*(1+cos(2*stride))*.5
    mat.color.setScalar(1-wet*.13)
    mat.roughness=.79-wet*.4
    B.Hips.position.y=mounted?.112+.023*(1+nod)*riding:.932-motion*(.022+.062*run)+lift*(.025+.026*run)
    if(mountLift!=null)B.Hips.position.y=.932-.82*mountLift
    B.Hips.position.x=mounted?-.034*steer*(.4+riding):.022*motion*cos(stride)+.032*shift
    B.Spine.rotation.set(-.018-.31*riding-.115*run-.021*motion+.014*ripple-.065*offer-.19*slack+.133*brake-slouch*idle,-.107*steer*(.28+riding)-.04*step-.038*shift,.093*step-.05*steer+.065*shift)
    if(mountLift!=null)B.Spine.rotation.x-=.41*sin(Math.PI*mountLift)
    B.Chest.rotation.set(.018*ripple-.084*riding*nod-.047*speaking,.015*step+.029*shift,.052*step-.11*steer+.035*sin(.96*t)-.074*speaking*sin(t*2))
    B.Head.rotation.set(.019*ripple+.2*riding+.087*run-.32*holding+.43*offer+speaking*(.049*sin(t*5.8)+.035)-.19*slack,.033*sin(t*1.47)+.042*steer+.045*shift,-.265*steer-.14*step+.047*sin(t*.9)+idle*.24*sin(.71*t))
    B.Jaw.rotation.x=-speaking*.047*(1+sin(t*14.3)+.23*sin(t*23.8))
    B.Beard.rotation.x=B.Jaw.rotation.x
    B.Tail.rotation.set(-.62*riding+.09*sin(.77*t+stride)+riding*.23*sin(16*t),.13*sin(t*2.3)+.14*step-.27*steer,0)
    B.Braid.rotation.set(-.062-.07*motion-.27*riding+.047*sin(stride+t),.087*step+.054*sin(t*2.44)-.235*steer,.14*steer)
    B.Bag.rotation.y=.026*sin(2*t)+.05*step
    // Keep grip targets in the saddle frame as shoulders lean toward the neck.
    chestRotation.copy(B.Spine.quaternion).multiply(B.Chest.quaternion)
    shoulders.copy(B.Chest.position).applyQuaternion(B.Spine.quaternion).add(B.Spine.position)
    const unfold=unit((holding-.13)/.8)
    const fold=.022+.091*(1-unfold)+.011*sin(t*2)
    if(holding>.13){
      if(!page){page=proofSheet();B.Chest.add(page)}
      page.visible=true
      const sheet=page.geometry.attributes.position
      page.rotation.x=Math.PI*.5+.5-.7*offer+.025*sin(t*2.7)
      page.position.set(0,.212+.14*unfold+.185*offer,.035-.224*(1-unfold)+.039*offer+.008*ripple)
      page.scale.set(.34+.66*unfold,.96,.99)
      // A pressed valley down the spine and loose, trembling outer corners.
      for(let i=0;i<sheet.count;i++){
        const half=Math.abs(sheet.getX(i)/.175)
        sheet.setZ(i,fold*(1-half)+half*half*.006*sin(t*4+sheet.getY(i)*18))
      }
      sheet.needsUpdate=true
      page.geometry.computeVertexNormals()
    }else if(page)page.visible=false
    for(const {s,arm,fore,hand,fingers,thigh,shin,foot,bind,grip} of sides){
      const swing=s*step
      const fly=motion*Math.max(0,s*cos(stride)*Math.sign(speed))
      if(mounted){
        thigh.position.x=s*.108
        v.set(.409*s/breadth-B.Hips.position.x,.082,-.553-B.Hips.position.y)
        w.set(.91*s,1,0)
        foot.rotation.set(.045,-.038*s,-.12*s)
      }else{
        thigh.position.x=s*.093
        v.set((.099+.024*idle)*s-B.Hips.position.x,(.23+.12*run)*swing-.11*run*fly+s*.045*idle,
          .094-B.Hips.position.y+(.111+.165*run)*fly*fly)
        w.set(.064*s,1,0)
        foot.rotation.set(-fly*(.26+.56*run)+.08*swing,0,-s*.094)
      }
      if(mountLift!=null){
        const t=mountLift,knee=sin(t*Math.PI)
        thigh.position.x=.093+.015*t
        v.set((.094+.315*t)*s,.082*t-(s>0?.5:.02)*knee,-.838+.174*t+(s>0?.51:.24)*knee)
        w.set(s*(.15+.76*t),1,.2*knee)
      }
      solve(thigh,shin,foot,thigh.position,v,w,.448,.403,down)
      a.copy(arm.position).applyQuaternion(chestRotation).add(shoulders)
      if(mounted){
        // Target the rein end itself, removing the palm-to-wrist offset.
        hand.rotation.set(1.25-.12*slack,s*.22,s*.38)
        if(grip&&saddle){
          const rein=grip.position, anchor=saddle.position
          b.set(-s*.007,.014,-.076).applyQuaternion(hand.quaternion)
          v.set((rein.x-anchor.x)/breadth-B.Hips.position.x,anchor.z-rein.z,
            rein.y-anchor.y-B.Hips.position.y).sub(b)
        }else v.set(s*.142,.334,.331-B.Hips.position.y)
        w.set(s*.35,-.69,-1)
      }else{
        const gest=speaking*(s>0?.45+.24*sin(4*t):.095)
        const onHip=idle*(s>0?(role==='sheriff'?.95:.5+.43*sin(t*.83)):role==='stable'?.92:0)
        v.set(s*(.236+.045*run-.083*onHip-.097*gest),.077-swing*(.214+.055*run)+.115*run+.37*gest+.017*onHip,
          -.105+.013*ripple+.075*swing*swing+.175*run+.61*gest+.225*onHip)
        w.set(s*(.47+onHip),-1,-.18-gest)
        hand.rotation.set(.12-.25*swing+.77*run+2.9*gest+.4*onHip,s*.59*onHip,s*.62*gest)
      }
      if(mountLift!=null){v.lerp(b.set(.17*s,.402,-.234),Math.min(1,mountLift*3));w.set(s*.35,-.69,-1)}
      fingers.rotation.y=-s*(mounted?.085*slack:(.31+.12*sin(t*2.3)+.4*speaking)*(1-holding)+.46*holding)
      if(holding>.13){
        // Read with both hands. Extend the sheet toward Nell as Toby speaks.
        const gripWeight=unit((holding-.13)/.52)
        b.set(s*(.175*page.scale.x+.018),page.position.y-.066,page.position.z-.035)
          .applyQuaternion(chestRotation).add(shoulders)
        v.lerp(b,gripWeight)
        w.lerp(b.set(s*.43,-.35,-1),gripWeight)
        hand.rotation.x+=(1.94-.34*offer-hand.rotation.x)*gripWeight
        hand.rotation.y+=s*.23*gripWeight
      }
      solve(arm,fore,hand,a,v,w,.29856,.259,bind,chestRotation)
    }
  }
  update(0)
  return {root,update}
}
