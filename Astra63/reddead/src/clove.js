import * as T from 'three'

const {smoothstep:smooth,lerp}=T.MathUtils

// Deform the leather, rolled edges and saddle stitching as a unit. These
// offsets refer to the original bridle centre lines in horse.py.
function fitTack(p,i,slot,red,secondary){
  const x=p.getX(i),u=Math.abs(x),y=p.getY(i),z=p.getZ(i)
  const side=Math.sign(x)
  if(slot>2&&slot<2.5){
    // All vertices in a lock share a colour. Offset its rings together to
    // break up the flat fringe without detaching the fine guide hairs.
    const t=((slot-2)*64-1)/8
    const wave=Math.sin(Math.PI*t),seed=red*4781
    const sweep=.039*smooth(t,.14,.85)-.024*smooth(t,.65,1)
    p.setXYZ(i,x+sweep+.011*wave*Math.sin(seed),
      y+.013*wave*Math.cos(seed)-.012*smooth(u,.022,.058)+.01*Math.sin(6.28*t),
      z+.028*smooth(t,.1,.68)+.015*wave*Math.sin(seed+t*4))
    return
  }
  if(slot!==0&&slot!==4&&slot!==7)return
  const bit=1-smooth(y,1.48,1.61)
  const poll=smooth(y,1.949,2.008)
  const throat=smooth(y,1.69,1.755)*(1-smooth(y,1.775,1.815))
  const reins=slot===0&&red<.061&&(y<1.467||secondary.startsWith('grip'))
  // Bring the bit rings up against the lips and fasten the rein ends to
  // their rear circumference. Their opposite ends are still hand weighted.
  if(reins){
    const f=smooth(-z,1.07,1.44)
    p.setXYZ(i,x-.016*side*f,y+.01*f,z+.031*f)
    return
  }
  const cheek=.01+.006*bit-.006*throat
  const crown=.015*smooth(y,1.96,2.012)
  const band=smooth(y,1.89,1.923)*(1-smooth(y,1.965,2.015))*smooth(-z,1.191,1.293)
  const bridge=1-smooth(u,.035,.115)
  const nose=smooth(y,1.538,1.562)*(1-smooth(y,1.603,1.635))*
    (1-smooth(u,.091,.101))*smooth(-z,1.417,1.462)
  const curve=1-smooth(u,.049,.093)
  let dx=lerp(-cheek,.018,poll)-.021*smooth(y,2.007,2.024)
  dx*=1.-band*bridge
  dx+=.014*smooth(-z,1.148,1.182)*(1-smooth(-z,1.216,1.275))*
    smooth(y,1.88,1.911)*(1-smooth(y,1.968,2.01))
  dx-=.011*smooth(y,1.483,1.524)*(1-smooth(y,1.557,1.625))
  dx=lerp(dx,-.022*smooth(u,.052,.106),nose)
  dx+=.005*nose*smooth(u,.042,.058)*(1.-smooth(u,.078,.094))
  const dy=crown+.01*bit+.04*smooth(y,1.493,1.548)*(1.-smooth(y,1.59,1.702))
  const dz=band*(.013+.034*bridge+.65*(y-1.934)*bridge)
    +nose*curve*(-.034+.65*(y-1.578))+.043*smooth(y,1.971,2.024)
  p.setXYZ(i,x+side*dx,y+dy,z+dz)
}

// Clove and the herd share the body GLB. Only the player's index stream is
// trimmed at the poll; saddle, rein weights and mane guides stay untouched.
function trimPoll(mesh){
  const original=mesh.geometry
  const g=new T.BufferGeometry()
  for(const [k,v] of Object.entries(original.attributes))g.setAttribute(k,v)
  for(const k of ['position','color','skinIndex','skinWeight'])g.setAttribute(k,original.attributes[k].clone())
  const joints=mesh.skeleton.bones.map(b=>b.name)
  const neck=joints.indexOf('neck'),head=joints.indexOf('head'),body=joints.indexOf('body')
  const {position:p,uv,skinIndex:joint,skinWeight:weight,color}=g.attributes
  const keep=new Uint8Array(p.count).fill(1)
  for(let i=0;i<p.count;i++){
    const bone=joints[joint.getX(i)]
    if(bone.startsWith('ear')||bone.startsWith('lid')){
      keep[i]=0
      continue
    }
    const slot=uv.getX(i)*16
    if(slot===1){
      let z=p.getZ(i)
      const y=p.getY(i)
      if(z< -1.16){
        keep[i]=0
        continue
      }
      // Extend the throat under the rear cap of the new skull. Match the
      // poll weights from equine.py after moving the original surface.
      const throat=smooth(y,1.518,1.691)*(1-smooth(y,1.779,1.94))*
        smooth(-z,.766,.987)*(1-smooth(-z,.98,1.162))
      if(throat>0){
        z-=.083*throat
        p.setZ(i,z)
        const nod=smooth(-z+.12*(y-1.845),.954,1.16)
        const lift=smooth((y-1.292)*2.52+(-.64-z)*1.151,.003,1.07)
        joint.setXYZW(i,body,neck,head,0)
        weight.setXYZW(i,(1-lift)*(1-nod),lift*(1-nod),nod,0)
      }
      const collar=smooth(-z,.87,1.113)*smooth(y,1.534,1.807)
      if(collar>0){
        p.setX(i,p.getX(i)*(1+collar*(.032-.142*smooth(-z,1.068,1.13)-.092*smooth(y,1.852,1.985))))
        color.setXYZ(i,color.getX(i)+.105*collar,color.getY(i)+.07*collar,color.getZ(i)+.058*collar)
      }
    }else if(bone==='head'){
      if(slot===0&&color.getX(i)>.29)keep[i]=0
      else fitTack(p,i,slot,color.getX(i),joints[joint.getY(i)])
    }
  }
  const source=original.index.array,visible=[]
  for(let i=0;i<source.length;i+=3){
    if(keep[source[i]]&&keep[source[i+1]]&&keep[source[i+2]])
      visible.push(source[i],source[i+1],source[i+2])
  }
  g.setIndex(visible)
  // The extended throat has different curvature. Keep the authored normals
  // on the tack, legs and mane, including the vertices meeting the cut.
  g.deleteAttribute('normal')
  g.computeVertexNormals()
  const normal=g.attributes.normal,originalNormal=original.attributes.normal
  for(let i=0;i<p.count;i++)
    if(uv.getX(i)!==1/16||p.getZ(i)>-.76||p.getY(i)<1.51||p.getZ(i)< -1.125)
      normal.copyAt(i,originalNormal,i)
  return g
}

function coat(material,rain){
  const mat=material.clone()
  for(const map of [mat.map,mat.normalMap,mat.roughnessMap])if(map)map.anisotropy=4
  mat.onBeforeCompile=s=>{
    s.uniforms.coatRain=rain
    s.vertexShader='varying vec3 skull;\n'+s.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n skull=position;')
    s.fragmentShader='varying vec3 skull;\n uniform float coatRain;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        // Meet the grey roan body at the jaw. The blaze, muzzle and iris
        // retain their own warmer colours from the baked map.
        float jaw=smoothstep(-1.335,-1.104,skull.z);
        diffuseColor.rgb*=mix(vec3(.955,.984,1.),vec3(.666,.785,.905),jaw);
        diffuseColor.rgb*=1.-.255*coatRain;
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec2 orbit=(skull.yz-vec2(1.86,-1.308))*vec2(31.,26.);
        float eye=(1.-smoothstep(.42,.64,roughnessFactor))*(1.-smoothstep(.72,1.15,length(orbit)));
        roughnessFactor=max(.15,roughnessFactor-.106-.198*coatRain);
      `)
      .replace('#include <opaque_fragment>',`
        // Match the sky reflection and the grazing sheen on the neck.
        vec3 direction=normalize(vViewPosition);
        vec3 sky=reflect(-direction,normal)*mat3(viewMatrix);
        outgoingLight+=eye*vec3(.055,.071,.087)*smoothstep(.12,.52,sky.y)*(.97-.4*coatRain);
        float grazing=pow(1.-clamp(dot(normal,direction),0.,1.),3.);
        outgoingLight+=sqrt(diffuseColor.rgb)*vec3(.095,.116,.144)*grazing*
          (1.-eye)*(.95-.56*coatRain)*smoothstep(1.496,1.634,skull.y);
        #include <opaque_fragment>
      `)
  }
  return mat
}

export function mountCloveHead(mare,source){
  mare.geometry=trimPoll(mare)
  // SkeletonUtils shares inverse bind matrices between clones. The groom
  // reuses the body skeleton, so give this instance the new face pivots.
  const body=mare.skeleton
  body.boneInverses=body.boneInverses.slice()
  const joints=source.skeleton.bones.map((bone,i)=>{
    const live=body.getBoneByName(bone.name)
    // Only the face's auxiliary pivots move. The existing neck and head
    // bones already drive the reins, the mane and the drinking solver.
    if(bone.name!=='neck'&&bone.name!=='head'){
      live.position.copy(bone.position)
      body.boneInverses[body.bones.indexOf(live)]=source.skeleton.boneInverses[i]
    }
    return live
  })
  const skin=new T.Skeleton(joints,source.skeleton.boneInverses)
  const face=new T.SkinnedMesh(source.geometry,coat(source.material,mare.material.userData.rainOnCoat))
  face.name='CloveHead'
  face.bind(skin,source.bindMatrix)
  face.castShadow=face.receiveShadow=true
  face.boundingSphere=mare.boundingSphere.clone()
  mare.add(face)
}
