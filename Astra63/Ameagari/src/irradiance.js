import * as THREE from 'three'
import { shadowGLSL } from './shadows.js'
import { sources } from './core.js'

// Diffuse light volume for a static street. Atlas axes are X, Z, Y.
// RGB = indirect irradiance, A = visibility of the sky hemisphere.
const W=96, D=288, H=40, layer=W*D, N=layer*H, step=1/3
const min = new THREE.Vector3(-10,-67,-.5)
const extent = new THREE.Vector3(W*step,D*step,H*step)

function rasterize(scene, coverage, reflectance) {
  function splat(i,c,m) {
    if (m < coverage[i]) return
    coverage[i]=m
    reflectance[i*3]=c.r
    reflectance[i*3+1]=c.g
    reflectance[i*3+2]=c.b
  }
  const a=new THREE.Vector3(), b=a.clone(), c=a.clone()
  const tint = new THREE.Color()
  for(const mesh of scene.children) {
    const m=mesh.material
    if(!m?.isMeshStandardMaterial || m.transparent) continue
    const geo=mesh.geometry, p=geo.attributes.position, index=geo.index.array
    const vertex=geo.attributes.color
    const albedo=m.color.clone().multiplyScalar(m.map ? .59 : .88)
    for(let k=0;k<index.length;k+=3) {
      a.fromBufferAttribute(p,index[k])
      b.fromBufferAttribute(p,index[k+1]).sub(a)
      c.fromBufferAttribute(p,index[k+2]).sub(a)
      const area = Math.max(0,b.lengthSq()*c.lengthSq()-b.dot(c)**2)
      if(area<.000003 && !vertex) continue
      const cover=vertex ? .17 : Math.min(.96,.1+Math.pow(area,.23)*1.55)
      const size=Math.ceil(Math.max(b.length(),c.length())*4.5)
      tint.copy(albedo)
      if(vertex) {
        const v=index[k]
        tint.r*=vertex.getX(v)
        tint.g*=vertex.getY(v)
        tint.b*=vertex.getZ(v)
      }
      for(let i=0;i<=size;i++) for(let j=0;j<=size-i;j++) {
        const u=size===0 ? 0 : i/size, v=size===0 ? 0 : j/size
        const x=Math.floor((a.x+u*b.x+v*c.x-min.x)/step)
        const z=Math.floor((a.z+u*b.z+v*c.z-min.y)/step)
        const y=Math.floor((a.y+u*b.y+v*c.y-min.z)/step)
        if(x>=0&&x<W&&y>=0&&y<H&&z>=0&&z<D) splat(y*layer+z*W+x,tint,cover)
      }
    }
  }
  const pavement = new THREE.Color(.075,.078,.084)
  for(let i=0;i<layer;i++) splat(i,pavement,.99)
}

export function bakeIrradiance(scene) {
  const albedo = new Float32Array(N*3), occ = new Float32Array(N)
  rasterize(scene,occ,albedo)
  const sky = new Float32Array(N).fill(1)
  // Cone filter visibility down from open sky. Increasing the radius mixes
  // directions at each level, so openings and roof overhangs have soft penumbrae.
  for(let y=H-2;y>=0;y--) for(let z=2;z<D-2;z++) for(let x=2;x<W-2;x++) {
    const i=y*layer+z*W+x,t=i+layer
    sky[i]=(.22*sky[t]+.135*(sky[t-1]+sky[t+1]+sky[t-W]+sky[t+W])
      +.06*(sky[t-2]+sky[t+2]+sky[t-2*W]+sky[t+2*W]))*(1-.91*occ[i])
  }
  const outgoing = new Float32Array(N*3)
  // Inject the exterior lights into the receivers, keeping HDR energy in linear units.
  for(const {pos:p,color,intensity,radius,kind} of sources) {
    const xx=(p.x-min.x)/step-.5, zz=(p.z-min.y)/step-.5, yy=(p.y-min.z)/step-.5
    const r=radius/step
    for(let y=Math.max(0,Math.floor(yy-r));y<=Math.min(H-1,yy+r);y++)
      for(let z=Math.max(0,Math.floor(zz-r));z<=Math.min(D-1,zz+r);z++)
        for(let x=Math.max(0,Math.floor(xx-r));x<=Math.min(W-1,xx+r);x++) {
          const i=y*layer+z*W+x
          if(occ[i]<.05) continue
          const d2=((x-xx)**2+(y-yy)**2+(z-zz)**2)*step*step
          if(d2>=radius*radius) continue
          const cone=kind==='headlight' ? Math.max(0,(z-zz)*step/Math.sqrt(.01+d2))**6 : 1
          const strength=cone*intensity*(1-d2/(radius*radius))**2/(.35+d2)
          outgoing[i*3]+=strength*color.r
          outgoing[i*3+1]+=strength*color.g
          outgoing[i*3+2]+=strength*color.b
        }
  }
  for(let i=0;i<N-layer;i++) {
    if(!occ[i]) continue
    const incident=sky[i+layer]
    const energy=occ[i]*.72
    outgoing[3*i]=albedo[3*i]*energy*(outgoing[3*i]+incident*.84)
    outgoing[3*i+1]=albedo[3*i+1]*energy*(outgoing[3*i+1]+incident*1.1)
    outgoing[3*i+2]=albedo[3*i+2]*energy*(outgoing[3*i+2]+incident*1.85)
  }
  // Jacobi transport. Free space diffuses the incident flux, solid cells absorb
  // and re-emit it multiplied by the local diffuse colour at each bounce.
  let front=outgoing.slice(), back=new Float32Array(front.length)
  for(let pass=0;pass<10;pass++) {
    for(let i=layer;i<N-layer;i++) {
      const density=occ[i]
      for(let j=i*3;j<i*3+3;j++) {
        const incident=(front[j-3]+front[j+3]+front[j-3*W]+front[j+3*W]+front[j-3*layer]+front[j+3*layer])/6
        back[j]=outgoing[j]+incident*.95*(1-density*(1-albedo[j]))
      }
    }
    const swap=front; front=back; back=swap
  }
  const data=new Uint16Array(N*4), half=THREE.DataUtils.toHalfFloat
  for(let i=0;i<N;i++) {
    for(let j=0;j<3;j++) data[i*4+j]=half(front[i*3+j])
    data[i*4+3]=half(sky[i])
  }
  const tex=new THREE.Data3DTexture(data,W,D,H)
  tex.type=THREE.HalfFloatType
  tex.format=THREE.RGBAFormat
  tex.minFilter=tex.magFilter=THREE.LinearFilter
  tex.needsUpdate=true
  return { volume:{value:tex}, boundsMin:{value:min}, boundsSize:{value:extent} }
}

// Lights are culled to one-metre slices along the lane, independent of camera motion.
export function lightGrid(volume) {
  const lightPos=[],lightEnergy=[]
  for (const {pos,color,intensity,radius,kind} of sources) {
    lightPos.push(new THREE.Vector4(...pos.toArray(),radius))
    lightEnergy.push(new THREE.Vector4(...color.clone().multiplyScalar(intensity).toArray(),kind==='headlight'?2:kind==='lamp'?1:0))
  }
  const indices=new Float32Array(96*12).fill(-1)
  for(let i=0;i<96;i++) {
    const matches=lightPos.map((p,id)=>({id,d:Math.abs(i-66.5-p.z)-p.w}))
      .filter(m=>m.d<.55).sort((a,b)=>a.d-b.d)
    matches.slice(0,12).forEach(({id},j)=>indices[i*12+j]=id)
  }
  const grid=new THREE.DataTexture(indices,3,96,THREE.RGBAFormat,THREE.FloatType)
  grid.needsUpdate=true
  return {...volume,lightPos:{value:lightPos},lightEnergy:{value:lightEnergy},grid:{value:grid}}
}

export function lightShader() {
  return `
    ${shadowGLSL}
    uniform highp sampler3D volume;
    uniform vec3 boundsMin,boundsSize;
    uniform vec4 lightPos[${sources.length}],lightEnergy[${sources.length}];
    uniform sampler2D grid;
    vec4 probe(vec3 p, vec3 n) {
      vec3 q=p+n*.34;
      return texture(volume,(q.xzy-boundsMin)/boundsSize);
    }
    void streetLights(vec3 p, vec3 n, vec3 v, float rough, out vec3 diffuseI, out vec3 specI) {
      diffuseI=specI=vec3(0);
      int row=int(clamp(p.z+67.,0.,95.));
      for(int block=0;block<3;block++) {
        ivec4 ids=ivec4(texelFetch(grid,ivec2(block,row),0));
        for(int j=0;j<4;j++) {
          int id=ids[j];
          if(id<0) return;
          vec4 src=lightPos[id];
          vec3 l=src.xyz-p;
          float d2=max(dot(l,l),.001);
          if (d2>src.w*src.w) continue;
          float invD=inversesqrt(d2);
          l*=invD;
          vec4 energy=lightEnergy[id];
          float fall=clamp(1.-d2/(src.w*src.w),0.,1.);
          float cosA=max(dot(n,l),0.);
          float spot=energy.w>1.5?pow(max(dot(-l,vec3(-.134,-.085,.987)),0.),12.):energy.w>.5?smoothstep(-.05,.44,l.y):1.;
          if(spot*cosA<.0001)continue;
          float visibility=visibleLight(id,-l,1./invD,cosA);
          vec3 incident=energy.rgb*(fall*fall*spot*visibility/(d2+.33));
          diffuseI+=incident*cosA;
          vec3 h=normalize(l+v);
          float ndh=max(dot(n,h),0.);
          float a2=pow(max(.15,rough),4.);
          float t=1.+ndh*ndh*(a2-1.);
          float f=.04+.32*pow(1.-max(dot(v,h),0.),5.);
          specI+=incident*(cosA*f*a2/(12.566*t*t*max(.23,dot(n,v))));
        }
      }
    }
  `
}

export function bindLighting(scene, uniforms) {
  const code=lightShader()
  for(const {material:m} of scene.children) {
    if(!m?.isMeshStandardMaterial) continue
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms)
      shader.fragmentShader=shader.fragmentShader
        .replace('void main() {',code+'\nvoid main() {')
        .replace('#include <lights_fragment_end>',`
          vec3 wp=cameraPosition - (vec4(vViewPosition,0.) * viewMatrix).xyz;
          vec3 wn=inverseTransformDirection(normal,viewMatrix);
          vec3 viewDir=normalize(cameraPosition-wp);
          vec4 bounce=probe(wp,wn);
          float openSky=.10+.9*pow(bounce.w,.87);
          vec3 pool,flash;
          streetLights(wp,wn,viewDir,material.roughness,pool,flash);
          irradiance=irradiance*openSky + bounce.rgb*.89 + pool*1.04;
          iblIrradiance*=openSky*vec3(.68,.89,1.12);
          radiance*=vec3(.5,.78,.99)*(.095+.9*bounce.w);
          #include <lights_fragment_end>
          reflectedLight.directSpecular+=flash;
        `)
    }
  }
}
