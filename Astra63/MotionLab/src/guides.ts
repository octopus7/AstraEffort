import { BufferAttribute, BufferGeometry, Group, Line, LineBasicMaterial, Points,
  ShaderMaterial, Vector3 } from 'three'
import type { Motion } from './types'
import { createRig, type Rig } from './rig'
import { muzzleHeight, reach } from './loadout'
import { vestTravel } from './partner'

export const paths={
  off:'궤적 끄기',gripR:'오른손',gripL:'왼손',footR:'오른발',footL:'왼발',root:'골반'
}
export const partnerPaths={
  partnerR:'상대 오른손',partnerL:'상대 왼손',partnerRoot:'상대 골반',partnerChest:'상대 흉부',
}
export type Path=keyof typeof paths|keyof typeof partnerPaths|'radio'
type Anchor=Exclude<Path,'off'>

function anchor(rig:Rig,m:Motion,name:Anchor,out:Vector3,t:number,partner?:Rig){
  if(name==='radio')return out.fromArray(m.partner!.radio!(t))
  if(name==='partnerChest'){
    const pressure=m.partner!.compression?.(t)??0
    return out.set(0,.075,.125-vestTravel*pressure).applyMatrix4(partner!.bones.chest.matrixWorld)
  }
  if(name==='partnerL'||name==='partnerR'||name==='partnerRoot'){
    const bone=name==='partnerL'?'gripL':name==='partnerR'?'gripR':'root'
    return out.setFromMatrixPosition(partner!.bones[bone].matrixWorld)
  }
  const hand=name==='gripL'||name==='gripR'
  const length=hand?reach(m.weapon,name==='gripL'?'L':'R',m.group):0
  out.set(0,name==='gripR'?muzzleHeight(m.weapon):0,length)
  if(name==='footL'||name==='footR') out.set(0,-.079,.08)
  return out.applyMatrix4(rig.bones[name].matrixWorld)
}

const samples=320

/** World-space motion path, independent of wardrobe, VFX and camera angle.
 * Small ticks are evenly spaced in time, making acceleration visible. */
export class Guide {
  readonly group=new Group()
  private readonly line:Line<BufferGeometry,LineBasicMaterial>
  private readonly cursor:Points<BufferGeometry,ShaderMaterial>
  private readonly ticks:Points<BufferGeometry,ShaderMaterial>
  private readonly active:Line<BufferGeometry,LineBasicMaterial>
  private readonly v=new Vector3()

  constructor(readonly target:Anchor,private readonly motion:Motion) {
    this.group.name='Trajectory'
    const probe=createRig()
    const second=Object.hasOwn(partnerPaths,target)?createRig():undefined
    if(second&&!motion.partner||target==='radio'&&!motion.partner?.radio) throw new Error('Unavailable motion path '+target)
    const positions=new Float32Array(3*(samples+1))
    const dots:number[]=[]
    for(let i=0;i<=samples;i++){
      const t=i/samples
      const lead=motion.sample(t)
      if(second) second.apply(motion.partner!.sample(t,lead))
      else if(target!=='radio') probe.apply(lead)
      const p=anchor(probe,motion,target,this.v,t,second)
      p.toArray(positions,i*3)
      if(i%16===0) dots.push(p.x,p.y,p.z)
    }
    function line(opacity:number,color:number){
      const geometry=new BufferGeometry().setAttribute('position',new BufferAttribute(positions,3))
      const material=new LineBasicMaterial({color,depthTest:false,depthWrite:false,opacity,transparent:true})
      return new Line(geometry,material)
    }
    function points(coords:number[],size:number) {
      const geometry=new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array(coords),3))
      const material=new ShaderMaterial({
        transparent:true,depthTest:false,depthWrite:false,
        uniforms:{width:{value:size}},
        vertexShader:`
          uniform float width;
          void main(){
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            gl_PointSize=width;
          }`,
        fragmentShader:`
          void main(){
            float r=length(gl_PointCoord-vec2(.5));
            vec3 c=mix(vec3(1.,.84,.55),vec3(.12,.18,.22),smoothstep(.22,.39,r));
            gl_FragColor=vec4(c,1.-smoothstep(.38,.5,r));
          }`,
      })
      return new Points(geometry,material)
    }
    this.line=line(.54,0xffecb1)
    this.active=line(1,0x83fcff)
    this.ticks=points(dots,6)
    this.cursor=points([0,0,0],15)
    this.line.renderOrder=1000
    this.active.renderOrder=1001
    this.ticks.renderOrder=1002
    this.cursor.renderOrder=1003
    this.group.add(this.line,this.active,this.ticks,this.cursor)
  }

  update(rig:Rig,t:number,partner?:Rig) {
    const end=Math.floor(samples*t)
    const start=Math.max(0,end-Math.round(samples*.22/this.motion.duration))
    this.active.geometry.setDrawRange(start,end-start+1)
    anchor(rig,this.motion,this.target,this.cursor.position,t,partner)
  }

  dispose(){
    this.group.removeFromParent()
    for(const o of [this.line,this.active,this.ticks,this.cursor]){
      o.geometry.dispose()
      o.material.dispose()
    }
  }
}
