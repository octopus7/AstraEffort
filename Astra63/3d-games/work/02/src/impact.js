import * as T from 'three'
import {canvas,rng} from './geometry.js'
import {pulseRange} from './combat.js'
import {colors} from './brood.js'

// World-space light, occluded by the player and by the surviving creatures.
export function impacts(scene){
  const field=new T.Group()
  scene.add(field)
  const layer=(geometry,map,parent=field)=>{
    const m=new T.Mesh(geometry,new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide
    }))
    m.material.forceSinglePass=true
    m.renderOrder=2
    parent.add(m)
    return m
  }
  const disc=layer(new T.PlaneGeometry(2,2),canvas(512,512,(c,w)=>{
    c.translate(256,256)
    const g=c.createRadialGradient(0,0,0,0,0,256)
    for(const [i,color] of [[0,'#229aff00'],[.54,'#039dff20'],[.72,'#12ddff1a'],
      [.865,'#13c3ff58'],[.94,'#11f9ffbd'],[.957,'#e3ffff'],[.985,'#199cff51'],[1,'#00f1ff00']])g.addColorStop(i,color)
    c.fillStyle=g;c.fillRect(-256,-256,w,w)
    for(const [r,stroke,width] of [[243,'#f2ffff',3],[235,'#67f6ff',2],[175,'#57ffffac',2]]){
      c.strokeStyle=stroke;c.lineWidth=width
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
    }
    for(let j=0;j<96;j++){
      c.rotate(Math.PI/48)
      c.fillStyle=j%4?'#57eaffe0':'#e1ffff'
      c.fillRect(-2,229,4,j%4?-6:-21)
      if(!(j%4)){
        c.beginPath();c.arc(0,0,192,-.09,.09)
        c.lineWidth=5;c.strokeStyle='#00dafec7';c.stroke()
      }
    }
  }))
  disc.rotation.x=-Math.PI/2
  disc.position.y=.09
  const columns=canvas(256,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [i,color] of [[0,'#00afff00'],[.72,'#17e1ff32'],[.96,'#21efffab'],[1,'#a9ffff']])g.addColorStop(i,color)
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
      const y=36+Math.cos(i*11)*24
      c.fillStyle='#23d8ff59';c.fillRect(16*i+2,y,12,h-y)
      c.fillStyle='#7cffffc2';c.fillRect(16*i+2,y,12,3)
    }
  })
  columns.wrapS=T.RepeatWrapping;columns.repeat.x=8
  const edge=layer(new T.CylinderGeometry(1,1,1,96,1,true),columns)
  field.visible=false
  let elapsed=0
  // A forward impact raises a curved visor on the leading edge of the dash.
  // Keep it independent of the floor pulse, which may be active too.
  let defender,age=0
  const plate=layer(new T.CylinderGeometry(1,1,1,32,1,true,Math.PI-1.17,2.34),canvas(384,192,(c,w,h)=>{
    const frost=c.createLinearGradient(0,0,0,h)
    for(const [p,ink] of [[0,'#acffff'],[.07,'#009dff89'],[.28,'#085bff31'],[.72,'#00bcee54'],[1,'#7dfaff']])frost.addColorStop(p,ink)
    c.fillStyle=frost;c.fillRect(0,0,w,h)
    c.lineWidth=2;c.strokeStyle='#67faff99'
    for(let i=0;i<16;i++)for(let j=-1;j<7;j++){
      c.beginPath()
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3
        c.lineTo(3+i*27+18*Math.cos(a),(j+(i%2)*.5)*31.18+18*Math.sin(a))
      }
      c.closePath();c.stroke()
    }
    c.fillStyle='#d6ffff'
    for(const y of [1,186])c.fillRect(0,y,w,5)
    const fade=c.createLinearGradient(0,0,w,0)
    for(const t of [0,.2,.8,1])fade.addColorStop(t,t&&t<1?'white':'transparent')
    c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,w,h)
  }),scene)
  plate.visible=false
  // Both planes depth-test against the opaque scene. The beam keeps its
  // world endpoints and turns its broad side toward the current camera.
  const quad=new T.PlaneGeometry(1,1)
  const ray=layer(quad,canvas(8,64,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    for(const [n,col] of [[0,'#09cfff00'],[.32,'#11edffa0'],[.44,'#c8feff'],[.5,'white'],[.56,'#c8feff'],[.68,'#11edffa0'],[1,'#09cfff00']])g.addColorStop(n,col)
    c.fillStyle=g;c.fillRect(0,0,w,h)
  }),scene)
  const flash=layer(quad,canvas(128,128,c=>{
    c.translate(64,64)
    const g=c.createRadialGradient(0,0,0,0,0,64)
    g.addColorStop(0,'white');g.addColorStop(.22,'#46faffd9');g.addColorStop(1,'#12ceff00')
    c.fillStyle=g;c.fillRect(-64,-64,128,128)
    c.beginPath()
    for(let i=0;i<8;i++){
      const t=i*Math.PI/4-.22,r=i%2?7:i%4?25:34
      c.lineTo(Math.cos(t)*r,Math.sin(t)*r)
    }
    c.fillStyle='white';c.fill()
  }),scene)
  const along=new T.Vector3(),side=new T.Vector3(),view=new T.Vector3(),basis=new T.Matrix4()
  // Paired streams taper back to the launch point. A single depth-tested
  // quad faces the eye around the axis of travel, also for a forward burst.
  const wake=layer(quad,canvas(256,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    for(const [x,color] of [[0,'#286bff00'],[.26,'#176aff7f'],[.76,'#19efff'],[1,'#dfffff']])
      g.addColorStop(x,color)
    c.fillStyle=g
    function jet(start,y,bend,width){
      c.beginPath();c.moveTo(start,y+bend)
      c.quadraticCurveTo(168,y-bend*.19,w,y-width)
      c.lineTo(w,y+width);c.quadraticCurveTo(188,y+width*.54,start,y+bend)
      c.fill()
    }
    for(const [x,y,bend] of [[4,45,17],[31,79,-13],[92,29,-5],[126,92,11]]){
      c.globalAlpha=.25;jet(x,y,bend,26)
      c.globalAlpha=.55;jet(x,y,bend,12)
      c.globalAlpha=1;jet(x,y,bend,4)
    }
    for(let i=0;i<16;i++)jet(50+127*Math.sin(i*17)**2,20+i*5,12*Math.cos(i*3),1.2)
  }),scene)
  wake.visible=false
  function stream(camera){
    const d=camera.userData.dash
    wake.visible=false
    if(!d)return
    const t=Math.max(0,(d.age-d.duration)/.32)
    const len=Math.hypot(d.dx,d.dz)
    if(t>=1||len<.18)return
    along.set(d.dx/len,0,d.dz/len)
    const a=.5+.41*t*t
    wake.position.set(d.x+d.dx*a,1.19-.33*t,d.z+d.dz*a)
    view.subVectors(camera.position,wake.position)
    side.crossVectors(view,along).normalize()
    view.crossVectors(along,side)
    wake.quaternion.setFromRotationMatrix(basis.makeBasis(along,side,view))
    wake.scale.set(len*(1-.82*t*t),1.34-.55*t,1)
    wake.material.opacity=1-t*t
    wake.visible=true
  }
  // All fragments share one draw. The cap exceeds seven simultaneous kills.
  const bits=[],obj=new T.Object3D(),color=new T.Color(),rand=rng(732)
  // One short, depth-tested discharge per pulse kill, drawn in a single
  // batch. The origin and the hit locations stay put after the marine moves.
  const links=[],origin=new T.Vector3()
  const arcMap=canvas(256,96,(c,w,h)=>{
    const g=c.createRadialGradient(232,48,0,232,48,44)
    g.addColorStop(0,'white');g.addColorStop(.24,'#76fcffdc');g.addColorStop(1,'#1caeff00')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.beginPath();c.moveTo(0,48)
    for(let i=1;i<20;i++){
      const y=48+Math.sin(i*17)*Math.sin(i*.157)*14
      c.lineTo(i*11.6,y)
      if(i%5===3){c.lineTo(i*11.6+9,48+(y-48)*2.1);c.lineTo(i*11.6+32,48+(y-48)*2.6);c.moveTo(i*11.6,y)}
    }
    c.lineTo(232,48);c.lineJoin=c.lineCap='round'
    for(const [size,ink] of [[21,'#0e5aff35'],[10,'#0fbfff7f'],[4,'#35eaff'],[1.8,'white']]){
      c.strokeStyle=ink;c.lineWidth=size;c.stroke()
    }
    for(let i=0;i<12;i++){
      c.translate(232,48);c.rotate(Math.PI/6);c.translate(-232,-48)
      c.fillStyle=i%2?'#31ddff':'#deffff'
      c.fillRect(231,13+i%3*5,2,24-i%3*5)
    }
  })
  const arcs=new T.InstancedMesh(quad,flash.material.clone(),10)
  arcs.material.map=arcMap
  arcs.material.forceSinglePass=true
  arcs.instanceMatrix.setUsage(T.DynamicDrawUsage)
  arcs.frustumCulled=false;arcs.renderOrder=3
  scene.add(arcs)
  function discharge(camera){
    arcs.visible=links.length>0&&elapsed<.36
    if(!arcs.visible)return
    const t=elapsed/.36
    arcs.material.opacity=1-t*t
    arcs.count=links.length
    for(const [i,hit] of links.entries()){
      along.subVectors(hit,origin)
      const length=along.length()*256/232
      along.normalize()
      view.subVectors(camera.position,origin)
      side.crossVectors(view,along).normalize()
      if(i%2===0)side.negate()
      view.crossVectors(along,side)
      obj.quaternion.setFromRotationMatrix(basis.makeBasis(along,side,view))
      obj.position.copy(origin).addScaledVector(along,.5*length)
      obj.scale.set(length,1.52+.44*Math.sin(t*20+i),1)
      obj.updateMatrix();arcs.setMatrixAt(i,obj.matrix)
    }
    arcs.instanceMatrix.needsUpdate=true
  }
  const debris=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshStandardMaterial({roughness:.57,metalness:.26}),112)
  debris.frustumCulled=false;debris.visible=false
  debris.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(debris)
  return {
    trace(shot,camera){
      stream(camera)
      discharge(camera)
      ray.visible=!!shot
      flash.visible=!!shot&&shot.t>=.06
      if(!shot)return
      const {m,end,t}=shot
      along.subVectors(end,m)
      const length=along.length()*Math.min(1,t/.06)
      along.normalize()
      view.subVectors(camera.position,m)
      side.crossVectors(view,along)
      ray.visible=side.lengthSq()>1e-10
      side.normalize()
      view.crossVectors(along,side)
      ray.quaternion.setFromRotationMatrix(basis.makeBasis(along,side,view))
      ray.position.copy(end).addScaledVector(along,-.5*length)
      ray.scale.set(length,.138,1)
      ray.material.opacity=Math.min(1,t/.068)
      if(flash.visible){
        flash.position.copy(m).addScaledVector(along,Math.min(.17,length*.2))
        flash.quaternion.copy(camera.quaternion)
        flash.scale.setScalar(.56+2.6*t)
      }
    },
    guard(p){
      defender=p;age=0
      plate.rotation.y=Math.atan2(-p.dx,-p.dz)
      plate.visible=true
    },
    pulse(p){
      links.length=0
      origin.set(p.x,1.38,p.z)
      field.position.set(p.x,0,p.z)
      elapsed=0;field.visible=true
    },
    shatter(e,pulse){
      if(pulse&&links.length<10)links.push(new T.Vector3(e.x,e.y,e.z))
      const size=Math.min(e.size,1.9)
      for(let i=0;i<(e.boss?23:12)&&bits.length<112;i++){
        const a=i*2.4+e.id,b=2.4+rand()*3.4,dx=Math.cos(a),dz=Math.sin(a)
        bits.push({x:e.x+dx*size*.56,y:e.y+rand()*.55-.3,z:e.z+dz*size*.44,
          vx:dx*b,vy:1+rand()*5.1,vz:dz*b,spin:rand()*21-10,turn:a,
          tint:colors[e.kind][i%3],radius:size*(.115+rand()*.14),age:0})
      }
    },
    update(dt){
      if(plate.visible){
        const t=Math.min(1,(age+=dt)/.48),r=1.2+1.6*(1-(1-t)**2)
        const h=1.22+.83*Math.sin(Math.PI*Math.min(1,t*1.65))
        plate.scale.set(r,h,r)
        plate.position.set(defender.x,h*.5+.065,defender.z)
        plate.material.opacity=Math.min(1,(1-t)*1.75)
        plate.visible=t<1
      }
      if(field.visible){
        const t=Math.min(1,(elapsed+=dt)/.62),radius=pulseRange*t
        const h=.3+Math.sin(Math.PI*t)*.86
        disc.scale.set(radius,radius,1)
        edge.scale.set(radius*.952,h,radius*.952)
        edge.position.y=h*.5+.09
        disc.material.opacity=edge.material.opacity=Math.min(1,(1-t)*3.7)
        field.visible=t<1
      }
      let n=0
      for(const f of bits){
        f.age+=dt
        if(f.age>=.84)continue
        f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt-10*dt*dt;f.vy-=20*dt
        if(f.y<.11){f.y=.11;f.vy=Math.abs(f.vy)*.35;f.vx*=.68;f.vz*=.68}
        bits[n]=f
        const r=f.radius*Math.min(1,(.84-f.age)*2.3)
        obj.position.set(f.x,f.y,f.z)
        obj.rotation.set(f.age*13+f.turn,f.turn+f.age*f.spin,f.age*8)
        obj.scale.set(r*.66,r*1.44,r*.83)
        obj.updateMatrix()
        debris.setMatrixAt(n,obj.matrix)
        debris.setColorAt(n++,color.set(f.tint))
      }
      bits.length=debris.count=n;debris.visible=n>0
      if(n){debris.instanceMatrix.needsUpdate=true;debris.instanceColor.needsUpdate=true}
    }
  }
}
