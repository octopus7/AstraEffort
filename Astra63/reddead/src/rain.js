import * as T from 'three'
import {seeded,floorY} from './land.js'

// Wind carries the drops through a repeating volume anchored to the valley.
// Both ends use the same wrapped head, so no segments cross the whole box.
export function showers(scene,{clock,wet,grain}){
  const random=seeded(7041),count=7800
  const pos=new Float32Array(6*count)
  for(let i=0;i<pos.length;i+=6){
    const x=random()*42,y=random()*19,z=random()*42
    pos.set([x,y,z,x,y,z],i)
  }
  const lines=new T.BufferGeometry()
  lines.setAttribute('position',new T.BufferAttribute(pos,3))
  const streaks=new T.LineSegments(lines,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock,wet},
    vertexShader:`
      uniform float clock,wet;
      varying float intensity;
      void main(){
        vec3 seed=fract(position*vec3(.715,.819,.346));
        float endPoint=mod(float(gl_VertexID),2.);
        float wind=1.63+.5*sin(clock*.53+position.z*.15);
        vec3 velocity=vec3(-wind,-12.5-5.2*seed.r,-.96+.48*seed.b);
        vec3 volume=vec3(42.,19.,42.);
        vec3 head=position+velocity*clock;
        // All drops share a drifting crosswind, independent of lifetime.
        head.x=position.x-1.63*clock+.94*cos(clock*.53+position.z*.15);
        vec3 world=mod(head+volume*.5-cameraPosition,volume)-volume*.5+cameraPosition;
        world-=velocity*endPoint*(.006+.011*seed.y);
        vec4 view=modelViewMatrix*vec4(world,1.);
        float nearFade=smoothstep(1.42,5.3,-view.z);
        float farFade=1.-smoothstep(12.,22.,length(view.xyz));
        float depthFade=nearFade*farFade;
        float sheltered=step(99.,world.z)*step(world.z,177.)*step(6.34,abs(world.x))*
          step(abs(world.x),12.)*step(world.y,5.);
        intensity=wet*(.09+.189*seed.z)*mix(1.,.09,endPoint)*depthFade*(1.-sheltered);
        gl_Position=projectionMatrix*view;
      }
    `,
    fragmentShader:`
      varying float intensity;
      void main(){
        gl_FragColor=vec4(.69,.786,.87,intensity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }))
  streaks.frustumCulled=false
  streaks.renderOrder=5
  scene.add(streaks)

  // Short ballistic crowns use the same impact centres and phase as the
  // normal perturbations on puddles and the creek. One update per grid move.
  const n=60
  const points=new T.BufferGeometry()
  const cells=new T.BufferAttribute(new Float32Array(n*n*3*3),3)
  points.setAttribute('position',cells)
  const crowns=new T.Points(points,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{clock,wet,grain},
    vertexShader:`
      uniform sampler2D grain;
      uniform float clock,wet;
      varying float a;
      void main(){
        vec3 salt=textureLod(grain,(position.xz+.5)/512.,0.).gba;
        float t=fract(.92*clock+salt.r)*6.4;
        float k=mod(float(gl_VertexID),3.);
        float theta=k*2.094+salt.g*6.28;
        vec2 xz=(position.xz+.28+.44*salt.gb)/2.1;
        xz+=vec2(cos(theta),sin(theta))*t*(.037+salt.b*.041);
        float y=position.y+.007+(.131+.082*fract(salt.b+k*.39))*t*(1.-t);
        vec4 mv=modelViewMatrix*vec4(xz.x,y,xz.y,1.);
        float distanceToEye=length(mv.xyz);
        a=wet*.37*(1.-smoothstep(.11,1.,t))*(1.-smoothstep(6.,12.5,distanceToEye));
        gl_PointSize=clamp(11./distanceToEye,1.,3.8);
        gl_Position=a>.005?projectionMatrix*mv:vec4(2.,2.,2.,1.);
      }
    `,
    fragmentShader:`
      varying float a;
      void main(){
        vec2 delta=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(.71,.815,.91,a*(1.-smoothstep(.12,1.,dot(delta,delta))));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }))
  crowns.frustumCulled=false
  crowns.renderOrder=4
  scene.add(crowns)
  let cx,cz
  return s=>{
    streaks.visible=crowns.visible=s.wet>.052
    if(!crowns.visible)return
    const ix=Math.round(s.x*2.1/10)*10,iz=Math.round(s.z*2.1/10)*10
    if(ix===cx&&iz===cz)return
    cx=ix;cz=iz
    let used=0
    for(let i=cx-n/2;i<cx+n/2;i++)for(let j=cz-n/2;j<cz+n/2;j++){
      const x=(i+.5)/2.1,z=(j+.5)/2.1
      if(z>98&&z<178&&Math.abs(x)>6.2&&Math.abs(x)<21)continue
      if(z< -178&&z> -194&&x> -21&&x<9)continue
      const y=Math.max(0,floorY(x,z))
      for(let k=0;k<3;k++)cells.setXYZ(used++,i,y,j)
    }
    points.setDrawRange(0,used)
    cells.needsUpdate=true
  }
}
