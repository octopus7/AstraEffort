import {Parts,group,v} from './geometry.js'
import {coating} from './lighting.js'
import {cobalt,azure,royal,ivory,graphite,gasket,alloy,gold,lamp,shell,helmet,chest,shoulder} from './armor.js'

function leg(root,k){
  const thigh=group(root), shin=group(root), boot=group(root)
  const thighMesh=new Parts(thigh),calf=new Parts(shin),foot=new Parts(boot)
  const origin=[0,0,0]
  thighMesh.ball(graphite,0,0,0,.342,.305,.318)
  shell(thighMesh,origin,[
    [-.511,.119,.132],[-.384,.141,.146],[-.349,.17,.171],[-.246,.187,.204],
    [-.104,.19,.213],[-.066,.176,.185],[-.018,.156,.14]
  ],[gasket,alloy,royal,cobalt,azure,graphite],.76,10)
  thighMesh.plate(graphite,k*.169,-.172,.006,.081,.21,.264,.081)
  thighMesh.plate(cobalt,k*.194,-.157,-.009,.085,.178,.211,.113)
  thighMesh.box(ivory,k*.241,-.152,-.009,.013,.035,.158)
  thighMesh.finish()
  calf.ball(gasket,0,0,0,.285,.274,.32)
  calf.pipe(alloy,[k*.101,0,0],[k*.167,0,0],.18)
  calf.pipe(royal,[k*.164,0,0],[k*.185,0,0],.114)
  calf.plate(cobalt,0,-.027,-.111,.303,.266,.209,.137)
  shell(calf,origin,[
    [-.493,.112,.121],[-.389,.123,.144],[-.331,.141,.145],[-.226,.17,.188],
    [-.154,.177,.19],[-.111,.171,.172],[-.064,.128,.13]
  ],[graphite,alloy,royal,cobalt,azure,graphite],.68,10)
  calf.plate(graphite,0,-.23,.165,.143,.213,.097,.12)
  calf.box(lamp,0,-.204,.222,.085,.029,.017)
  calf.finish()
  foot.plate(gasket,0,-.123,-.061,.318,.096,.512)
  foot.plate(graphite,0,-.045,-.061,.32,.179,.483)
  foot.plate(royal,0,-.037,-.168,.332,.172,.318,.12)
  foot.plate(alloy,0,-.017,.142,.273,.106,.132,.09)
  foot.box(royal,0,-.019,.216,.192,.059,.021)
  foot.finish()
  return {thigh,shin,boot,k}
}

function sleeve(body,k){
  const upper=group(body),fore=group(body)
  const a=new Parts(upper),b=new Parts(fore)
  a.pipe(graphite,[0,0,0],[0,-.391,0],.303)
  a.plate(royal,k*.024,-.26,0,.305,.191,.317)
  a.box(alloy,k*.157,-.281,0,.066,.044,.191)
  a.plate(cobalt,k*.041,-.329,.079,.262,.118,.241,.125)
  a.finish()
  b.ball(gasket,0,.008,0,.281,.266,.29)
  b.pipe(alloy,[.087*k,-.012,0],[.162*k,-.012,0],.146)
  b.pipe(royal,[.162*k,-.012,0],[.174*k,-.012,0],.107)
  shell(b,[0,0,0],[
    [-.504,.095,.104],[-.412,.111,.116],[-.363,.141,.152],[-.139,.156,.154],
    [-.06,.131,.14],[.007,.1,.114]
  ],[graphite,alloy,cobalt,royal,graphite],.72,10)
  b.plate(azure,k*.119,-.219,0,.119,.242,.172)
  b.box(gold,k*.179,-.16,.012,.024,.052,.101)
  b.finish()
  return {k,upper,fore,pad:shoulder(body,k)}
}

function projector(body){
  const arm=group(body,.51,.561,-.235)
  const b=new Parts(arm)
  b.plate(gasket,0,-.042,-.554,.31,.311,1.28)
  b.plate(alloy,0,.044,-.622,.352,.211,1.109)
  b.plate(royal,0,.037,-.751,.388,.279,.692)
  b.plate(cobalt,0,.041,-.89,.393,.249,.496)
  b.plate(graphite,0,.126,-.403,.216,.116,.721)
  b.box(lamp,0,.182,-.516,.046,.018,.452)
  b.plate(graphite,0,.221,-.302,.17,.127,.358)
  b.box(lamp,0,.217,-.119,.098,.05,.023)
  b.plate(graphite,0,.021,-1.164,.339,.315,.19)
  b.pipe(cobalt,[0,.012,-1.248],[0,.012,-1.414],.267)
  b.pipe(lamp,[0,.012,-1.413],[0,.012,-1.453],.227)
  b.pipe(gasket,[0,.012,-1.45],[0,.012,-1.538],.227)
  for(const k of [-1,1]){
    b.box(gasket,k*.188,.028,-.756,.038,.146,.557)
    b.box(lamp,k*.206,.076,-.852,.017,.043,.287)
    for(let j=0;j<3;j++)b.box(gold,k*.204,-.021,-.571-j*.108,.036,.077,.043,.25)
    b.plate(royal,k*.174,.081,-1.143,.091,.221,.235,.19)
  }
  const grips=[]
  for(const k of [-1,1]){
    const z=k===1?-.298:-.55,x=k===1?.056:-.12
    b.plate(graphite,x,-.198,z,.285,.232,.273)
    b.plate(gasket,x,-.079,z,.221,.287,.144)
    for(let j=0;j<3;j++)b.plate(royal,x+k*.117,-.171,z-.074+j*.073,.083,.129,.064,.047)
    grips.push(group(arm,x,-.198,z))
  }
  b.finish()
  return {arm,grips,muzzle:group(arm,0,.012,-1.55)}
}

export function marine(scene){
  const root=group(scene),body=group(root,0,1.014,0)
  const skin=coating(scene,root,true)
  chest(body)
  const head=helmet(body)
  const legs=[leg(root,-1),leg(root,1)]
  const arms=[sleeve(body,-1),sleeve(body,1)]
  const rig=projector(body)
  const motion={prevX:null,prevZ:null,mx:0,mz:0,phase:0,boost:0}
  return {root,body,head,legs,arms,...rig,motion,skin}
}

const down=v(0,-1,0),pole=v(),dir=v(),delta=v(),joint=v(),hip=v(),hand=v(),pivot=v()
// Two-segment solve. Each joint bends toward a pole while the end stays at
// the boot or grip, including when the upper body leans during a dash.
function connect(upper,lower,from,end,pole,l1,l2){
  delta.subVectors(end,from)
  const len=Math.max(.001,delta.length())
  delta.multiplyScalar(1/len)
  const split=(l1*l1-l2*l2+len*len)/(2*len)
  const bend=Math.sqrt(Math.max(0,l1*l1-split*split))
  pole.addScaledVector(delta,-pole.dot(delta)).normalize()
  joint.copy(from).addScaledVector(delta,split).addScaledVector(pole,bend)
  segment(upper,from,joint,l1)
  segment(lower,joint,end,l2)
}
function segment(obj,a,b,rest){
  obj.position.copy(a)
  dir.subVectors(b,a)
  obj.scale.y=dir.length()/rest
  obj.quaternion.setFromUnitVectors(down,dir.normalize())
}
export function animate(hero,run,aimYaw,aimPitch,dt){
  const {body,head,legs,arms,arm,motion:m}=hero,p=run.player
  const dx=p.x-(m.prevX??p.x),dz=p.z-(m.prevZ??p.z)
  m.prevX=p.x;m.prevZ=p.z
  const dist=Math.hypot(dx,dz),speed=Math.max(.0001,dist,dt*5.79)
  const smooth=1-Math.exp(-dt*17)
  m.mx+=(dx/speed-m.mx)*smooth
  m.mz+=(dz/speed-m.mz)*smooth
  m.phase+=Math.min(dist,dt*7)*2.08
  m.boost+=((p.boost>0?1:0)-m.boost)*(1-Math.exp(-dt*28))
  const walk=Math.min(1,Math.hypot(m.mx,m.mz))
  const step=Math.sin(m.phase),bob=Math.abs(Math.cos(m.phase))
  const recoil=Math.max(0,p.fire/.112)**2
  hero.skin.cue.w=m.boost
  const load=Math.sin(Math.PI*Math.max(0,p.reload)/1.18)
  const shift=Math.sin(run.time*2.68)*.009
  const hipHeight=1.018+walk*(bob*.08-.054)-m.boost*.16
  hero.root.position.set(p.x,0,p.z)
  body.position.set(.032*step*walk,hipHeight+shift,.041*step*m.mz)
  body.rotation.set(-.113+.1*m.mz+.052*recoil-.18*m.boost,
    aimYaw*.81-.255+.058*step*walk-load*.075,
    -.124*m.mx-.024*walk*step-.09*m.boost*m.mx,'YXZ')
  head.rotation.set(aimPitch*.58-body.rotation.x*.77-.12*load,aimYaw*.17+.209,-body.rotation.z*.5,'YXZ')
  arm.position.set(.409,.61-recoil*.021+.032*load,-.135+.094*recoil+.043*load)
  arm.rotation.set(aimPitch-body.rotation.x+.063*recoil+.61*load-.22*m.boost,
    aimYaw-body.rotation.y-load*.16,-body.rotation.z*.71-.57*load,'YXZ')
  hero.root.updateMatrixWorld()
  for(const {thigh,shin,boot,k} of legs){
    const swing=Math.sin(m.phase+k*Math.PI*.5)
    const lift=Math.max(0,-step*k)
    const lateral=m.mx*swing*.231
    hip.set(k*.183+body.position.x,hipHeight-.014,body.position.z)
    boot.position.set(k*.278+lateral,.173+lift*walk*.245,
      k*(.147+.048*Math.abs(m.mx))+swing*m.mz*.428+.09*lift*walk)
    boot.rotation.set(lift*walk*.315,-k*.108-.35*m.mx,0,'YXZ')
    connect(thigh,shin,hip,boot.position,pole.set(k*.26+.31*m.mx,0,-1),.493,.489)
  }
  for(const [j,{k,pad,upper,fore}] of arms.entries()){
    pad.rotation.z=-k*(.208+.029*walk*step+.064*load)
    pad.position.y=.589+recoil*.018+step*.014*k*walk
    hand.copy(hero.grips[j].position).applyMatrix4(arm.matrix)
    pivot.set(k*.534,.548,-.041)
    // Bring the shoulder forward inside its plate when the support hand reaches.
    const reach=hand.distanceTo(pivot)
    if(reach>.917)pivot.lerp(hand,1-.917/reach)
    connect(upper,fore,pivot,hand,pole.set(k*.47,-1,.38),.408,.515)
  }
  hero.root.updateMatrixWorld()
}
