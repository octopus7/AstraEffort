import * as T from 'three'
import {livery,glowTexture,batch} from './finish'
import {finish,lacquer,tint} from './reflections'
import {coachwork,fillet,patch} from './panels'
import {aero} from './aero'
import {diffuser} from './diffuser'
import {track,axle,radius} from './ride'
import {exhaust,motor} from './boost'
import {decal} from './paints'
import {revolve,spokes} from './wheels'

export function makeCar(){
  const root=new T.Group(),body=new T.Group(),tires=[]
  root.add(body)
  const light=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
  const roofCoat=lacquer(0xfff2df),bodyCoat=lacquer(0xff4108),trim=lacquer(0xff4108)
  roofCoat.userData.intake=bodyCoat.color
  const ink=finish(0x141123,.56,.085),carbon=finish(0x29273a,.42,.19)
  const windowMat=finish(0x080d1e,.078),tread=finish(0x18151f,.89),wheel=finish(0xbcbecb,.255,.94)
  windowMat.ior=1.52
  const blue=light(0x45faff),tail=light(0xff2c29),hot=light(0xffac6c)
  const {door,plate,vent,rubber}=livery(),glow=glowTexture()
  for(const material of [rubber,tread,wheel,ink,carbon])material.defines.WHEEL_ARCH=''
  const flares=[],jets=exhaust()
  body.add(jets)
  function mesh(geo,m,x,y,z,parent=body){
    const o=new T.Mesh(geo,m)
    o.position.set(x,y,z);parent.add(o);return o
  }
  function box(m,x,y,z,w,h,l,parent){
    return mesh(new T.BoxGeometry(w,h,l),m,x,y,z,parent)
  }
  function rounded(m,x,y,z,w,h,l,r=.02){
    return mesh(fillet(w,h,l,r),m,x,y,z)
  }
  function plane(m,x,y,z,w,h,rot=0,parent){
    const o=mesh(new T.PlaneGeometry(w,h),m,x,y,z,parent)
    o.rotation.y=rot;return o
  }
  function beam(m,a,b,w,h){
    const p=new T.Vector3(...a),q=new T.Vector3(...b)
    const c=p.clone().lerp(q,.5)
    const o=box(m,c.x,c.y,c.z,w,h,p.distanceTo(q))
    o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.sub(p).normalize())
  }
  function flare(x,y,z,w,h,color){
    const m=new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,color,opacity:.65})
    // Give the exhaust halo enough depth clearance to soften both lips
    // in a drift. Projected size and centre stay fixed, nearer objects
    // still occlude it. The two tail-lamp sprites keep their original depth.
    if(y<.6)m.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('mvPosition.xy += rotatedPosition;',
        'mvPosition.xy += rotatedPosition; mvPosition.xyz*=1.+.155/mvPosition.z;')
    }
    const sprite=new T.Sprite(m)
    sprite.position.set(x,y,z);sprite.scale.set(w,h,1)
    body.add(sprite)
    return sprite
  }
  box(ink,0,.535,0,1.91,.39,4.23)
  const lens=finish(0x61091c,.16)
  coachwork(mesh,bodyCoat,roofCoat,ink,windowMat,door,lens)
  // Form the dark interior below the sill, the two bucket seat backs,
  // and the tubular safety cell visible through the curved glazing.
  rounded(tread,0,1.109,.294,1.815,.098,2.013,.049)
  rounded(tread,0,1.136,-.525,1.551,.141,.379,.066)
  // The driver sits on the left. Nest the visor and chin guard on the
  // same ellipsoid to retain a continuous reflection around the helmet.
  const cx=-.389
  rounded(ink,cx,1.217,-.038,.422,.231,.215,.102)
  const shell=(m,inflate,from,span,top,arc)=>{
    const g=new T.SphereGeometry(1,20,10,from,span,top,arc)
    g.scale(.129*inflate,.158*inflate,.159*inflate)
    mesh(g,m,cx,1.427,-.047)
  }
  shell(roofCoat,1,0,Math.PI*2,0,Math.PI)
  shell(ink,1.041,3.307,2.81,1.043,.686)
  shell(wheel,1.046,3.307,2.81,1.023,.089)
  rounded(carbon,cx,1.362,-.151,.219,.075,.126,.037)
  const ring=new T.TorusGeometry(.141,.016,7,24)
  mesh(ring,tread,cx,1.254,-.283).rotation.x=-.28
  rounded(ink,cx,1.254,-.291,.262,.043,.044,.021)
  function tube(a,b,r=.026){
    const p=new T.Vector3(...a),q=new T.Vector3(...b)
    const c=p.clone().lerp(q,.5)
    const o=mesh(new T.CylinderGeometry(r,r,p.distanceTo(q),12,1,true),wheel,c.x,c.y,c.z)
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize())
  }
  tube([-.68,1.518,.518],[.68,1.518,.518])
  for(const s of [-1,1]){
    const x=s*.389
    rounded(carbon,x,1.224,.132,.486,.317,.158,.078).rotation.x=.169
    rounded(ink,x,1.413,.182,.314,.209,.173,.084).rotation.x=.169
    for(const t of [-1,1]){
      rounded(ink,x+t*.227,1.297,.076,.104,.155,.218,.05)
      rounded(trim,x+t*.098,1.298,.232,.058,.174,.017,.008).rotation.x=.146
    }
    tube([s*.826,1.105,.423],[s*.665,1.546,.522],.032)
    tube([s*.675,1.52,.508],[s*.68,1.521,-.238])
    tube([s*.67,1.524,.519],[-s*.681,1.161,.961+.137*s],.024)
  }
  rounded(ink,.5,1.658,.45,.067,.052,.089)
  beam(ink,[.5,1.665,.45],[.54,2.2,.74],.013,.012)
  // The rear fascia returns into the quarters. The light bars, vents and
  // lens bezels all use the same wrap so they stay seated on the surface.
  const across=[0,.08,.19,.34,.5,.66,.81,.92,1]
  const wrap=x=>2.241-.034*x*x-.062*x**8
  lens.emissive.set(0x33020a)
  const core=light(0xceffff)
  const surface=(m,...args)=>mesh(patch(...args),m,0,0,0)
  const wide=[-1.061,-1.049,-1.026,-1,-.95,-.89,-.8,-.66,-.46,-.23,0,.23,.46,.66,.8,.89,.95,1,1.026,1.049,1.061]
  rounded(ink,0,.824,2.08,2.108,.414,.213,.08)
  surface(ink,wide,[[.607,-.096],[.637,-.018],[.664,-.002],[.8,.002],[1.001,0],[1.02,-.009],[1.036,-.03],[1.04,-.097]],
    (x,[y,d])=>[x,y-.015*x*x,wrap(x)+d],true)
  diffuser(surface,rounded,bodyCoat,ink,carbon,wheel,blue,core)
  rounded(carbon,0,.786,2.246,.584,.174,.034)
  plane(plate,0,.786,2.266,.521,.136)
  box(wheel,0,.953,2.256,.229,.013,.02)
  for(let i=-1;i<=1;i++)box(roofCoat,i*.048,.958,2.274,.028,.058,.018).rotation.z=-.38
  aero(mesh,surface,rounded,bodyCoat,roofCoat,trim,carbon,ink,wheel)
  const cover=finish(0x1c0208,.105),reflector=finish(0x64051b,.285,.44)
  cover.ior=1.585
  for(const s of [-1,1]){
    rounded(ink,s*1.059,.477,0,.14,.146,1.86)
    box(trim,s*1.116,.451,.005,.068,.032,1.75)
    rounded(ink,s*1.044,.989,.46,.027,.05,.214)
    rounded(carbon,s*1.059,1.002,.454,.028,.031,.172)
    beam(ink,[s*.935,1.13,-.678],[s*1.19,1.244,-.668],.055,.055)
    rounded(ink,s*1.169,1.236,-.689,.244,.137,.133,.05)
    rounded(trim,s*1.175,1.266,-.705,.248,.105,.158,.049)
    rounded(wheel,s*1.169,1.246,-.62,.18,.077,.016)
    // Each lamp follows the body return. The six LED light guides sit
    // inside a dark reflector, several millimetres behind the moulded cover.
    const lamp=(m,cols,rows,f)=>surface(m,cols,rows,(u,p)=>{
      const [x,v,d]=f(u,p)
      return [s*x,.805+.197*v+.01*(x-.7)-.012*x*x,wrap(x)+d]
    },s>0)
    const aperture=(u,v)=>{
      const l=.398+.077*v+.019*v*v
      return l+(1.028-.026*v**4-l)*u
    }
    const band=(m,rows)=>lamp(m,across,rows,(u,[v,d])=>[aperture(u,v),v,d])
    band(ink,[[-.044,-.008],[-.019,.014],[.028,.021],[.974,.021],[1.025,.017],[1.054,-.008]])
    band(reflector,[[.021,.022],[.095,.028],[.161,.021],[.831,.021],[.931,.028],[.982,.022]])
    band(tail,[[.052,.03],[.076,.034],[.115,.032]])
    band(hot,[[.872,.029],[.898,.034],[.922,.03]])
    const edge=[0,.016,.035,.067,.14,.28,.5,.72,.86,.933,.965,.984,1]
    lamp(cover,edge,[[.018,.015],[.052,.042],[.106,.056],[.195,.062],[.38,.068],
      [.625,.068],[.817,.063],[.897,.056],[.958,.042],[.984,.013]],(u,[v,d])=>{
      const t=(2*u-1)**12
      return [aperture(u,v),v+.035*t*(1-2*v),d*(1-.72*t)]
    })
    for(let i=0;i<3;i++){
      const stem=.549+i*.163
      const guide=(m,width,rows)=>lamp(m,[-1,-.84,0,.84,1],rows,(u,[v,d,k=1])=>
        [stem+.092*(v-.5)+width*u*k,v,d-.004*u**6])
      guide(carbon,.056,[[.128,.027,.68],[.164,.032],[.826,.032],[.861,.027,.68]])
      guide(tail,.044,[[.141,.033,.61],[.167,.038,.94],[.211,.042],[.78,.042],[.819,.038,.94],[.843,.033,.61]])
      guide(hot,.018,[[.189,.044,.51],[.225,.046],[.763,.046],[.801,.044,.51]])
    }
    surface(vent,across,[0,1],(u,v)=>{
      const x=.34+.652*u
      return [s*x,.685+.104*v,wrap(x)+.008,u,v]
    },s>0)
    flares.push(flare(s*.75,.912,2.334,.95,.455,0xff2011))
    flares.push(flare(s*.73,.456,2.387,.84,.445,0x18ddff))
    // Flared arches and black lower lip wrap around each tire.
    for(const z of [-axle,axle]){
      const arch=(m,rows)=>mesh(revolve(s,rows,28,true),m,0,.484,z)
      arch(bodyCoat,[[.97,.639],[1.07,.638],[1.13,.634],[1.187,.623],[1.232,.601],[1.25,.579],[1.252,.556]])
      arch(carbon,[[1.241,.577],[1.258,.574],[1.267,.567],[1.27,.553],[1.27,.536],[1.262,.526]])
      arch(ink,[[1.265,.531],[1.249,.52],[1.225,.516],[1.138,.516],[1.127,.51],[1.121,.476],[1.121,.33]])
      const tire=new T.Group()
      tire.position.set(s*track,radius,z)
      root.add(tire);tires.push(tire)
      const ring=(m,rows,n=48)=>mesh(revolve(s,rows,n,false,m===rubber),m,0,0,0,tire)
      ring(rubber,[[-.21,.28],[-.21,.415],[-.2,.444],[-.177,.46],[-.14,.467],[.14,.467],[.176,.46],[.198,.445],[.214,.419],[.222,.384],[.22,.336],[.206,.288]])
      ring(ink,[[.094,.001],[.094,.298],[.207,.298],[.22,.276],[.16,.252]],36)
      ring(carbon,[[.115,.233],[.136,.233],[.14,.223],[.14,.124],[.137,.115]],36)
      ring(wheel,[[.185,.292],[.213,.305],[.228,.302],[.237,.294],[.237,.281],[.228,.274],[.197,.27]])
      ring(wheel,[[.15,.088],[.194,.094],[.21,.09],[.217,.08],[.217,.047]],30)
      ring(ink,[[.21,.05],[.223,.049],[.228,.04],[.228,.001]],24)
      ring(trim,[[.227,.034],[.234,.03],[.234,.001]],24)
      mesh(spokes(s),wheel,0,0,0,tire)
      for(let i=0;i<6;i++){
        const f=(i+.5)*Math.PI/3
        const nut=new T.CylinderGeometry(.014,.017,.016,6)
        nut.rotateZ(Math.PI/2)
        mesh(nut,ink,s*.221,.067*Math.cos(f),.067*Math.sin(f),tire)
      }
      for(let i=0;i<36;i++){
        for(const k of [-1,1]){
          const f=(2*i+(k>0?.42:0))*Math.PI/36
          const lug=box(tread,k*.098,.463*Math.cos(f),.463*Math.sin(f),.183,.026,.057,tire)
          lug.rotation.x=f;lug.rotateY(k*.24)
        }
      }
      batch(tire)
      box(ink,s*1.039,.368,z+.511,.381,.389,.036).rotation.x=-.064
    }
  }
  batch(body)
  tint(windowMat)
  tint(cover,true)
  function update(c,ride,time){
    const {pitch,roll,base,heave}=ride
    // Rotate around the axle plane so the arches stay centred over the hubs.
    const h=radius*Math.cos(roll)
    body.position.set(radius*Math.sin(roll),radius-h*Math.cos(pitch)+heave+Math.sin(time*29)*.002,-h*Math.sin(pitch))
    body.rotation.set(pitch,0,roll,'YXZ')
    for(let i=0;i<tires.length;i++){
      const tire=tires[i],front=i%2===0
      tire.position.y=radius+ride.feet[i][1]-base
      tire.rotation.set(front?ride.spin:ride.rear,front?-c.steer*.3:0,0,'YXZ')
    }
    reflector.emissive.set(c.brake?0xe6100f:0x230106)
    // A little of the guided red light scatters in the cover itself.
    cover.emissive.set(c.brake?0x370305:0x080001)
    tail.color.set(c.brake?0xff522a:0xf70c12)
    hot.color.set(c.brake?0xffffda:0xff6337)
    lens.emissive.set(c.brake?0xff321a:0x3b030d)
    const charge=c.charge,ready=charge>=1
    const thrust=c.boost>0&&c.gas?c.surge:0
    const flash=ready?.63+.086*Math.sin(22*c.t):charge*.35
    motor.set(c.t,thrust,charge,c.yaw)
    jets.visible=charge>.025||thrust>.01
    blue.color.set(ready?0xeaff43:charge?0xffb139:0x45faff)
    for(let i=0;i<2;i++){
      flares[i*2].material.opacity=c.brake?1:.46
      const fx=flares[i*2+1]
      fx.material.color.set(ready?0xcaff22:charge?0xff9715:0x18ddff)
      fx.material.opacity=(c.gas?.86:.53)+.055*Math.sin(time*51)+thrust*.39+flash*.67
      fx.scale.set(.88+.7*thrust+.81*flash,.48+.55*thrust+.76*flash,1)
    }
  }
  function repaint(paint){
    bodyCoat.color.set(paint[2]);roofCoat.color.set(paint[3]);trim.color.set(paint[4])
    decal(door.map.image.getContext('2d'),paint)
    door.map.needsUpdate=true
  }
  return {root,update,repaint}
}
