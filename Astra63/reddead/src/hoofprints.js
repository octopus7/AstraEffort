import * as T from 'three'
import {floorY,onBridge,seeded} from './land.js'

// The marks under Clove are transient. Quest clues keep their own art,
// position and lifetime. Paint the shoe, heel gap, frog and displaced grit.
export function hoofprints(scene){
  const count=116,canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'),random=seeded(10091)
  ctx.save()
  ctx.translate(64,65)
  ctx.lineCap='round'
  function arc(r,dy,c,w){
    ctx.strokeStyle=c
    ctx.lineWidth=w
    ctx.beginPath()
    ctx.ellipse(0,dy,r,r*1.14,0,2.37,7.04)
    ctx.stroke()
  }
  arc(38,0,'#130c0688',20)
  arc(43,2,'#936442ac',6)
  arc(37,-1,'#24150cf5',9)
  arc(31,-2,'#1c1009bb',4)
  ctx.beginPath()
  ctx.moveTo(-22,25);ctx.lineTo(-4,-16);ctx.lineTo(0,14)
  ctx.lineTo(5,-16);ctx.lineTo(22,25)
  ctx.closePath();ctx.fillStyle='#301f14a2';ctx.fill()
  for(let i=0;i<860;i++){
    const a=random()*6.283,h=34+random()*22
    ctx.fillStyle=i%2?'#ae8c6b56':'#2a140d7c'
    ctx.fillRect(Math.cos(a)*h,Math.sin(a)*h*1.06,random()*3.2,random()*2.8)
  }
  ctx.restore()
  const stamp=new T.CanvasTexture(canvas)
  stamp.colorSpace=T.SRGBColorSpace
  stamp.anisotropy=4
  const g=new T.PlaneGeometry(.222,.247,2,2).rotateX(-Math.PI/2)
  const birth=new T.InstancedBufferAttribute(new Float32Array(count).fill(-100),1)
  g.setAttribute('birth',birth)
  const uniforms={imprint:{value:stamp},age:{value:0},rain:{value:0}}
  const m=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
    vertexShader:`
      attribute float birth;
      varying vec2 coord;
      varying float visibility;
      uniform float age,rain;
      void main(){
        coord=uv;
        visibility=(1.-smoothstep(6.,18.,age-birth))*(.61-.18*rain);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D imprint;
      varying vec2 coord;
      varying float visibility;
      void main(){
        vec4 col=texture2D(imprint,coord);
        gl_FragColor=vec4(col.rgb,col.a*visibility);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const prints=new T.InstancedMesh(g,m,count)
  prints.count=0
  prints.frustumCulled=false
  prints.renderOrder=1
  scene.add(prints)
  const dummy=new T.Object3D(),normal=new T.Vector3(),up=new T.Vector3(0,1,0)
  let cursor=0
  return {
    age(dt,wet){
      uniforms.age.value+=dt*(1+3.7*wet)
      uniforms.rain.value=wet
    },
    step(x,y,z,yaw){
      if(y<.038||onBridge(x,z)||Math.abs(x-30)<1.46||
          (z>98&&z<178&&Math.abs(x)>6.5&&Math.abs(x)<19))return
      normal.set(floorY(x-.081,z)-floorY(x+.081,z),.162,floorY(x,z-.081)-floorY(x,z+.081)).normalize()
      dummy.position.set(x,y+.009,z)
      dummy.quaternion.setFromUnitVectors(up,normal)
      dummy.rotateY(-yaw+.14*(random()-.5))
      dummy.scale.setScalar(.91+.145*random())
      dummy.updateMatrix()
      prints.setMatrixAt(cursor,dummy.matrix)
      birth.setX(cursor,uniforms.age.value)
      birth.needsUpdate=prints.instanceMatrix.needsUpdate=true
      prints.count=Math.min(count,prints.count+1)
      cursor=(cursor+1)%count
    }
  }
}
