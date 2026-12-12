import * as T from 'three'
import {Parts,group,gradientTexture} from './geometry.js'
import {warningSkin,barbSkin} from './warning.js'
import {clamp,waveDelay,rootTime} from './combat.js'
const tau=Math.PI*2
const gold='+#ffc453',jade='+#81ffcc',rose='+#fd5279',basalt=0x183e3c

// Each leaf pivots at the outer rim. Its curved center rib covers the
// overlap between the two facets of a section of the iris.
function bud(parent){
  const petals=[]
  for(let i=0;i<9;i++){
    const mount=group(parent),leaf=group(mount,5.84,0,0),p=new Parts(leaf)
    mount.rotation.z=i*tau/9
    function pt(r,d){
      const a=(1-r/6)*-.79+d
      return [r*Math.cos(a)-5.84,r*Math.sin(a),.52*Math.sin(r*.54)-Math.abs(d)*.72]
    }
    for(let j=0;j<5;j++){
      const r=.008+1.223*j,b=r+1.223
      p.face(i%2?0x236958:0x216356,[pt(r,-.39),pt(b,-.39),pt(b,0),pt(r,0)])
      p.face(i%2?0x12433e:0x193a38,[pt(r,0),pt(b,0),pt(b,.39),pt(r,.39)])
      p.pipe(j<2?gold:0x93ac50,pt(r,0),pt(b,0),.11)
      p.pipe(basalt,pt(r,-.365),pt(b,-.365),.135)
      if(j===2||j===3)p.pipe(0x629e51,pt(r,0),pt(b,-.22),.078)
    }
    p.finish(false);petals.push(leaf)
  }
  return petals
}

function breach(parent){
  const rift=new T.Mesh(new T.CircleGeometry(6.18,52),new T.ShaderMaterial({
    uniforms:{time:{value:0}},
    vertexShader:`varying vec2 coord;
      void main(){coord=position.xy/6.18;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord;uniform float time;
      void main(){
        float r=length(coord),angle=atan(coord.y,coord.x);
        float a=angle+r*4.-time*1.34;
        float b=sin(6.*a+1.2*sin(13.*angle-time*2.6))+sin(r*38.-time*4.+5.*angle);
        float swirl=pow(max(0.,.5+.25*b),2.);
        vec3 glow=mix(vec3(.066,.006,.153),vec3(.61,.028,.39),swirl);
        glow+=vec3(.82,.12,.38)*pow(r,3.6);
        glow+=vec3(.32,.91,1.)*(1.-smoothstep(0.,.57,r));
        glow+=vec3(.62,.73,.97)*(1.-smoothstep(0.,.18,r));
        gl_FragColor=vec4(glow,1.);
        #include <colorspace_fragment>
      }`
  }))
  rift.position.z=-.75
  parent.add(rift)
  return rift
}
export function gate(scene){
  const root=group(scene,-2.28,4.02,-36.7),p=new Parts(root)
  p.ring(basalt,0,0,0,13.1,13.1,23)
  p.put('rim',0x78ab55,0,0,.69,12.18,12.18,11)
  p.put('rim',jade,0,0,.83,11.93,11.93,10)
  const charged=group(root),g=new Parts(charged)
  for(let i=0;i<17;i++){
    const a=i/16*Math.PI,s=Math.sin(a),c=Math.cos(a)
    const cap=i%4===0
    p.box(i%2?0x386457:0x33534b,c*6.77,s*6.77,-.04,cap?2.3:1.64,1.22,2.28,0,0,a)
    p.box(0x162f36,c*6.78,s*6.78,1.14,.92,.92,.24,0,0,a+.785)
    p.box(0x598668,c*6.78,s*6.78,1.28,.56,.56,.15,0,0,a+.785)
    if(cap){
      p.fang(0x2f503a,[c*7.41,s*7.41,.5],[c*9.16,s*9.16,.7],1.75)
      p.rock(0x589444,c*7.94,s*7.94,.83,1.69,1.41,1.33)
    }
    g.box(gold,c*6.78,s*6.78,1.65,.735,.735,.187,0,0,a+.785)
  }
  for(const k of [-1,1]){
    for(let j=0;j<5;j++){
      const end=[k*(8+j*.86),-4.21,1.53+j*1.41]
      const elbow=[k*(7.93+j*.42),-2.4+j*.32,1+j*.62]
      p.pipe(0x385333,[k*7.85,j*.6,.22],elbow,1.03)
      p.fang(0x526232,elbow,end,1.38)
    }
    p.rock(0x4e883a,k*6.8,-2.37,2.19,4.81,4.16,3.18)
  }
  p.finish(false);g.finish(false)
  charged.children[0].material=new T.MeshBasicMaterial({vertexColors:true,fog:false})
  const gems=charged.children[0].geometry,perGem=gems.index.count/17
  const leaves=bud(root),rift=breach(root)
  const core=group(root,0,0,1.22),heart=new Parts(core)
  heart.rock(0x923655,0,0,0,2.13,2.13,1.42)
  heart.put('wedge',gold,0,0,.68,1.37,2.07,.67)
  heart.put('wedge','+#fffddd',0,0,.98,.52,1.41,.33)
  heart.finish(false)
  const glow=new T.Sprite(new T.SpriteMaterial({map:gradientTexture([[0,'#ffe16c'],[.18,'#ff941394'],[1,'#ffaf1100']]),depthWrite:false,blending:T.AdditiveBlending}))
  glow.material.fog=false
  glow.position.z=1;glow.scale.setScalar(5.2);core.add(glow)
  return run=>{
    const clear=run.kills===run.total
    const q=clear?clamp((1-run.wait/waveDelay)*1.38,0,1):0
    const t=q*q*(3-2*q)
    gems.setDrawRange(0,perGem*run.kills)
    for(const [i,leaf] of leaves.entries())leaf.rotation.z=-.087*(run.kills/run.total)-t*1.542+.012*Math.sin(run.time*2+i*.77)
    core.visible=t<.7
    core.scale.setScalar((1+.12*Math.sin(run.time*3.21))*Math.max(.001,1-t*1.6))
    rift.material.uniforms.time.value=run.time
  }
}

// Two ridges travel towards the locked ground circle. Reveal whole segments
// so their spikes stay solid even at a low frame rate.
export function briars(scene){
  const root=group(scene)
  barbSkin(scene,root,true)
  const crown=group(root),p=new Parts(crown)
  const amber='+#ffae52',hot='+#ff3357',bark=0x6b213a
  for(let i=0;i<11;i++){
    const a=(i-5)*.421,x=Math.sin(a),z=-Math.cos(a)
    const h=1.52+.3*(i%3),pt=(r,y)=>[x*r,y,z*r]
    p.rock(0x3e2036,...pt(2.28,.1),.84,.89,.87)
    p.pipe(bark,pt(2.28,0),pt(2.39,h*.49),.5)
    p.link('spire',0xd4324a,pt(2.39,h*.37),pt(2.04,h*.81),.52)
    p.fang(hot,pt(2.19,h*.61),pt(1.57,h),.32)
    p.fang(amber,pt(1.94,h*.8),pt(1.5,h*1.015),.19)
    p.fang(0xa42e54,pt(2.26,.38),pt(2.85,h*.67),.36)
    p.fang(0x5ba434,pt(2.47,.21),pt(3.17,h*.34),.38)
    p.rock(amber,...pt(2.12,h*.42),.16,.22,.16)
  }
  p.finish(false)
  const trails=group(root),r=new Parts(trails),steps=24
  function at(k,q,y=0){
    const a=1-q
    return [k*(1.46+6.65*a+Math.sin(11*a)*1.17),y,-3.95-12*a]
  }
  for(let i=0;i<steps;i++)for(const k of [-1,1]){
    const q=i/steps,a=(i+1)/steps
    const h=.36+.48*(i%3===0)+.23*Math.sin(i*3.5)
    r.pipe(0x422335,at(k,q,.04),at(k,a,.04),.6)
    r.rock(0x793040,...at(k,q,.15),.76,.6,.82,.14*i)
    r.pipe(hot,at(k,q,.37),at(k,a,.37),.127)
    r.fang(0xb42349,at(k,q,.26),at(k,a,h+.24),.36)
    r.fang(amber,at(k,(a+q)/2,.28+h*.51),at(k,a,h+.31),.18)
  }
  r.finish(false)
  const tips=[]
  const flare=new T.SpriteMaterial({map:gradientTexture([[0,'#ffeaa5cc'],[.31,'#ff4f269e'],[1,'#fa205800']]),blending:T.AdditiveBlending,depthWrite:false,transparent:true})
  for(const side of [-1,1]){
    const node=group(root),v=new Parts(node)
    v.rock(0x512239,0,.13,0,1.43,.8,1.21)
    v.rock(hot,0,.48,0,.74,.63,.85)
    v.rock(amber,0,.56,.17,.44,.52,.61)
    for(const k of [-1,1]){
      v.fang(0xa32543,[k*.43,.12,-.1],[k*.58,.95,-.53],.46)
      v.fang(amber,[k*.5,.62,-.37],[k*.59,1,-.55],.2)
      v.fang(0x408141,[k*.16,.17,0],[k*.91,.48,.45],.54)
    }
    v.finish(false)
    const spark=new T.Sprite(flare)
    spark.scale.set(2.5,2.5,1);spark.position.set(0,.65,.25);node.add(spark)
    tips.push({node,side})
  }
  const surface=(inner,color,opacity)=>{
    const mesh=new T.Mesh(new T.RingGeometry(inner,1,64),new T.MeshBasicMaterial({
      color,opacity,transparent:true,depthWrite:false
    }))
    mesh.rotation.x=-Math.PI/2;mesh.position.y=.078;mesh.renderOrder=2
    root.add(mesh)
    return mesh
  }
  const fill=surface(0,0xffffff,1),rim=surface(.974,0xffefab,1),clock=surface(.953,0xffcf56,1)
  fill.material.map=warningSkin(true)
  rim.renderOrder=3;clock.renderOrder=4
  let start=-10,last
  return {
    impact(s,time){start=time;last=s},
    animate(run){
      const active=run.strikes[0],s=active||last
      const age=run.time-start
      root.visible=!!(active||last&&age<.88)
      if(!root.visible)return
      root.position.set(s.x,0,s.z)
      const t=active?1-s.t/rootTime:1
      fill.visible=rim.visible=clock.visible=!!active
      rim.scale.setScalar(s.radius);fill.scale.setScalar(s.radius)
      fill.material.opacity=.86+.10*t+.04*Math.cos(t*23)
      clock.scale.setScalar(Math.max(.01,s.radius*(1-t)))
      crown.scale.y=active?.06+.22*t*t:Math.max(.01,Math.min(.28+age*6,1,(.88-age)*2.15))
      crown.rotation.y=.08*t
      trails.visible=!!s.pack
      for(const {node,side} of tips){
        node.visible=!!s.pack&&!!active
        node.position.set(...at(side,Math.min(1,t*1.11)))
        node.rotation.y=.32*side*Math.cos(11*(1-t))
        node.scale.y=.94+.14*Math.sin(39*t)
      }
      if(!s.pack)return
      trails.scale.y=active?1:Math.max(.01,1-age*1.7)
      for(const obj of trails.children){
        const g=obj.geometry
        g.setDrawRange(0,g.index.count/steps*Math.min(steps,Math.floor(t*steps*1.11)))
      }
    }
  }
}
