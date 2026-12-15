import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

import {dress} from './fibers.js'

let source, portrait, pending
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

export function loadPerson(){
  if(pending)return pending
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  return pending=Promise.all([
    loader.loadAsync('./models/person.glb'),loader.loadAsync('./models/nell-head.glb')
  ]).then(([actor,head])=>{
    source=actor.scene
    portrait=head.scene.getObjectByName('Nell')
    if(!portrait?.isSkinnedMesh||!portrait.material.normalMap)throw Error('Missing courier portrait')
  })
}

function complexion(material,uniforms){
  const skin=material.clone()
  skin.map.anisotropy=skin.normalMap.anisotropy=4
  skin.customProgramCacheKey=()=>'courier skin'
  skin.onBeforeCompile=s=>{
    s.uniforms.faceWet=uniforms.rainOnCoat
    s.uniforms.faceBlink=uniforms.blink
    const varying='varying vec3 vHead, vCornea;\n'
    s.vertexShader=varying+s.vertexShader.replace('#include <skinnormal_vertex>',`
      #include <skinnormal_vertex>
      vHead=position;
      // A smooth corneal dome follows the animated head. Keep the iris and
      // the lash line in the baked colour, even as the eyelids close.
      vec2 iris=position.xy-vec2(sign(position.x)*.0322,1.599);
      vCornea=normalMatrix*mat3(skinMatrix)*vec3(iris,-.014);
    `)
    s.fragmentShader=varying+'uniform float faceWet, faceBlink;\n'+s.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float u=(abs(vHead.x)-.0322)/.0166;
        float lid=(vHead.y-1.5987-.0017*u)/.0051;
        float eye=(1.-smoothstep(.69,1.12,u*u+lid*lid))*
          (1.-smoothstep(-.076,-.067,vHead.z))*(1.-faceBlink);
        float damp=faceWet*(1.-smoothstep(1.571,1.666,vHead.y));
        diffuseColor.rgb*=1.-.058*damp;
        roughnessFactor=mix(max(.32,roughnessFactor-.046-.183*damp),.21,eye);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(mix(normal,normalize(vCornea),.94*eye));
      `)
      .replace('#include <opaque_fragment>',`
        vec3 gaze=normalize(vViewPosition);
        vec3 sky=reflect(-gaze,normal)*mat3(viewMatrix);
        float edge=pow(1.-clamp(dot(normal,gaze),0.,1.),3.);
        outgoingLight+=eye*vec3(.035,.046,.059)*smoothstep(.13,.64,sky.y)*(1.-.4*faceWet);
        outgoingLight+=sqrt(diffuseColor.rgb)*vec3(.085,.042,.03)*edge*(1.-eye);
        #include <opaque_fragment>
      `)
  }
  return skin
}

function mountPortrait(avatar,bones,uniforms){
  const face=portrait.clone()
  const rig=portrait.skeleton
  face.bind(new THREE.Skeleton(rig.bones.map(b=>bones[b.name]),rig.boneInverses),portrait.bindMatrix)
  face.castShadow=face.receiveShadow=true
  face.boundingSphere=new THREE.Sphere(new V(0,1.11,0),.85)
  face.material=complexion(portrait.material,uniforms)
  avatar.add(face)
  bones.Head.add(templeHair())
  return face
}

// Tapered wisps swept over the new hairline and across the cheekbones.
// Coordinates are in millimetres in the courier's unposed head frame.
function templeHair(){
  const vertices=[],rgb=[],triangles=[]
  for(const side of [-1,1])for(let j=0;j<24;j++){
    const wave=sin(2.36*j+side),offset=cos(4.1*j),t=(j%12)/11
    const line=j<12?[
      [69+t*5,38+t*10,1634],[74+t*4,32+7*t,1609],
      [73+2*wave,36+6*t,1587],[70+2*wave,42+5*t,1566+offset*4],
      [68+2*wave,40+5*t+offset,1551+wave*4],
      [68+5*t+2*offset,31+4*t,1528+14*t+6*offset]
    ]:[
      [39+t*20,102-18*t,1664],[50+t*17,90-22*t,1646+offset*3],
      [63+t*11,71-22*t,1629+offset*3],[75+t*4,48-19*t,1618+4*wave],
      [79+t,23-16*t,1613+6*wave],[82,2-9*t,1625]
    ]
    const curve=new THREE.CatmullRomCurve3(line.map(([x,y,z])=>new V(x*side,y-16,z-1507)))
    const shade=new THREE.Color(j%5===0?0x663621:j%3===0?0x321c14:0x45261a)
    const width=(j<12?.69:.53)*(.86+.26*offset)
    const axis=new V(),radial=new V(),point=new V()
    for(let k=0;k<=16;k++){
      const u=k/16
      curve.getPoint(u,point)
      curve.getTangent(u,axis)
      const radius=width*Math.pow(1-u,.58)+.025
      const first=vertices.length/3
      for(let h=0;h<3;h++){
        radial.set(side,0,0).addScaledVector(axis,-axis.x*side).normalize()
          .applyAxisAngle(axis,h*2.094395).multiplyScalar(radius).add(point).multiplyScalar(.001)
        vertices.push(...radial)
        rgb.push(shade.r,shade.g,shade.b)
        const a=first+h,b=first+(h+1)%3
        if(k)triangles.push(a-3,b-3,a,a,b-3,b)
      }
    }
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  const hair=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.57}))
  hair.receiveShadow=true
  return hair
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
  const head=names.indexOf('Head'),jaw=names.indexOf('Jaw'),chest=names.indexOf('Chest')
  const omit=new Uint8Array(p.count)
  for(let i=0;i<p.count;i++){
    const area=Math.round(uv.getX(i)*16)
    let x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const grain=unit((1.27-y)*1.31)
    const bind=joint.getX(i)
    // Only the courier replaces the original neck, face and eyebrows.
    // The felt brim, scalp, loose locks and Braid stay on their own bones.
    if(bind===folded)omit[i]=1
    if(role==='nell'){
      const kind=Math.floor(uv.getY(i)*16)
      if(bind===jaw || (bind===chest&&kind===8) ||
         (bind===head&&(kind===8||kind===9||
           (kind===7&&y<1.63&&Math.abs(x)<.061&&z<-.072))))omit[i]=1
      if(bind===head&&kind===7){
        if(y<1.581&&z<-.029)omit[i]=1
        // Tuck the hair behind the ears and lift the centre of the
        // hairline under the brim. Leave the braid's attachment fixed.
        const side=THREE.MathUtils.smoothstep(Math.abs(x),.045,.064)
        const tuck=side*(1-THREE.MathUtils.smoothstep(Math.abs(z+.002),.014,.032))
        const lower=1-THREE.MathUtils.smoothstep(y,1.599,1.626)
        x-=Math.sign(x)*.018*tuck*lower
        y+=.011*tuck*lower
        y+=.016*THREE.MathUtils.smoothstep(-z,.071,.091)*unit((1.676-y)/.025)
      }
    }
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
      const radius=Math.hypot(x,(z+.018)/1.13)
      const brim=cap?1-.81*unit((radius-.107)/Math.max(radius,.001)):
        1+(role==='stable'?.28:longSkirt?.35:role==='merchant'?-.37:-.08)*unit((radius-.118)/.08)
      x*=brim
      z=(z+.018)*brim-.018
      if(role==='printer'||longSkirt)y=1.65+(y-1.65)*(cap?.81:.9)
      if(cap){
        // Visor on the printmaker's narrow work cap.
        z-=.057*unit((-z-.08)/.061)*unit((radius-.106)/.082)
        y-=.012*unit((1.706-y)/.052)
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
      if(role==='printer')x*=1+.065*unit((1.554-y)/.055)
      if(role==='sheriff'&&tint.r<.11)tint.lerp(gray,.43)
      if(role==='printer'&&tint.r>.12)tint.multiplyScalar(.94)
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
  }
  // Render the creased, printed sheet separately only when in use.
  const kept=[]
  for(let i=0;i<g.index.count;i+=3){
    const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2)
    if(!omit[a]&&!omit[b]&&!omit[c])kept.push(a,b,c)
  }
  g.setIndex(kept)
  const material=dress(mesh.material,false,male)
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
  const face=role==='nell'?mountPortrait(avatar,B,mat.userData):null
  const id=people++
  const phase=(id*5.221)%6.283
  const scale=look?.[5]??({sheriff:1.076,stable:1.026})[role]??1
  const breadth=look?.[4]??({sheriff:1.193,stable:1.14,printer:.975})[role]??1
  avatar.scale.set(breadth,scale,scale)
  if(role!=='nell'){
    B.Bag.scale.setScalar(.0001)
    B.Sling.scale.setScalar(.0001)
  }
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
    mat.userData.rainOnCoat.value=wet
    const eyelid=Math.abs((t+.21*sin(t*.93))%4.43-2.13)
    mat.userData.blink.value=1-THREE.MathUtils.smoothstep(eyelid,.015,.109)
    if(face)face.morphTargetInfluences[face.morphTargetDictionary.Blink]=mat.userData.blink.value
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
