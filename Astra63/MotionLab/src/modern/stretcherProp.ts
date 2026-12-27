import { Group, Vector3, type Object3D } from 'three'
import type { V } from '../types'
import { Batch, finishes, type Point } from '../weapons/forge'

const rubber=0x19242d, graphite=0x354551, steel=0x80969f, alloy=0xc5d0cd
const orange=0xf38e2f, amber=0xffc052, teal=0x197b80, dark=0x145260
const canvas=0x7b9997, pad=0x9fbdb2, white=0xf2f1df
const finish=finishes([alloy],[rubber,graphite,orange,amber,teal,dark,canvas,pad,white],[])
finish.material.name='Rescue • aluminium, upholstery and rubber'
finish.material.metalnessMap!.name='Stretcher finishes'
finish.material.emissiveMap!.name='Stretcher shade'

class Frame extends Batch {
  meshPart(name:string) {
    const mesh=this.mesh(name,new Batch(),finish)
    mesh.castShadow=mesh.receiveShadow=mesh.matrixAutoUpdate=true
    return mesh
  }

  box([x,y,z]:V,[w,h,d]:V,c:number,edge=c,cut=0) {
    const a=z-d/2,b=z+d/2,l=y-h/2,u=y+h/2
    const profile:Point[]=cut ? [[a+cut,l],[b-cut,l],[b,l+cut],[b,u-cut],
      [b-cut,u],[a+cut,u],[a,u-cut],[a,l+cut]] : [[a,l],[b,l],[b,u],[a,u]]
    this.plate(profile,x-w/2,x+w/2,c,edge)
  }

  rod(a:V,b:V,r:number,c:number,n=8) {
    const start=new Vector3(...a), end=new Vector3(...b)
    const axis=end.clone().sub(start).normalize()
    const u=axis.clone().cross(Math.abs(axis.y)<.94?new Vector3(0,1,0):new Vector3(0,0,1)).normalize()
    const v=axis.clone().cross(u)
    const point=(center:Vector3,i:number):V=>{
      const angle=i*2*Math.PI/n
      return center.clone().addScaledVector(u,r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle)).toArray()
    }
    for(let i=0;i<n;i++){
      const q=point(start,i),s=point(start,i+1),t=point(end,i+1),p=point(end,i)
      this.quad(q,s,t,p,c)
      this.tri(a,s,q,c)
      this.tri(b,p,t,c)
    }
  }

  // Lathe around +X. The same profile gives the handlebars, hubs and tyre.
  spindle(y:number,z:number,rings:[x:number,radius:number,colour:number][],n=10) {
    const point=(k:number,i:number):V=>{
      const [x,r]=rings[k]
      const angle=i*2*Math.PI/n
      return [x,y+r*Math.cos(angle),z+r*Math.sin(angle)]
    }
    for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++) {
      this.quad(point(k-1,i),point(k-1,i+1),point(k,i+1),point(k,i),rings[k-1][2])
    }
  }

  // Layered shell with a rounded upper edge and clipped corners in plan.
  cushion(rings:[y:number,w:number,d:number,cut:number,colour:number][]) {
    const rims=rings.map(([y,w,d,c])=>[
      [-w,y,-d+c],[-w,y,d-c],[-w+c,y,d],[w-c,y,d],
      [w,y,d-c],[w,y,-d+c],[w-c,y,-d],[-w+c,y,-d],
    ] as V[])
    for(let i=0;i<8;i++){
      const j=(i+1)%8, top=rims.length-1
      this.tri([0,rings[0][0],0],rims[0][j],rims[0][i],rings[0][4])
      for(let k=1;k<rims.length;k++){
        this.quad(rims[k-1][i],rims[k-1][j],rims[k][j],rims[k][i],rings[k-1][4])
      }
      this.tri([0,rings[top][0],0],rims[top][i],rims[top][j],rings[top][4])
    }
  }
}

function mattress(f:Frame) {
  // The patient's contact plane stays flat. All piping is below Y=.83.
  f.cushion([
    [.687,.303,1.018,.044,steel],[.697,.326,1.04,.054,graphite],
    [.724,.326,1.04,.054,steel],[.73,.328,1.042,.054,alloy],
    [.738,.326,1.04,.054,graphite],[.744,.319,1.033,.051,graphite],
  ])
  f.cushion([
    [.742,.297,1.007,.043,dark],[.752,.307,1.017,.049,teal],
    [.775,.31,1.02,.052,canvas],[.781,.31,1.02,.052,dark],
    [.787,.31,1.02,.052,canvas],[.808,.31,1.02,.052,pad],
    [.822,.302,1.012,.047,pad],[.83,.29,.998,.035,pad],
  ])
  for(const z of [-.56,.48]){
    f.box([0,.828,z],[.572,.0045,.01],canvas,canvas)
    for(const s of [-1,1]) {
      f.box([s*.309,.79,z],[.005,.042,.013],teal,dark,.003)
    }
  }
}

function rails(f:Frame,s:number) {
  const x=s*.34
  f.rod([x,.874,-.869],[x,.874,.869],.016,orange)
  for(const j of [-1,1]) {
    const end=j*.856
    f.rod([x,.874,end],[x,.821,j*.912],.016,orange)
    f.rod([x,.821,j*.912],[x,.71,j*.912],.016,steel)
    f.rod([x,.874,j*.252],[x,.874,j*.597],.0175,graphite)
    for(const z of [.258,.592])f.rod([x,.874,j*(z-.008)],[x,.874,j*(z+.008)],.019,amber)
    for(const z of [.335,.912]) {
      f.box([x,.712,j*z],[.062,.076,.091],rubber,graphite,.015)
      f.box([x+s*.03,.712,j*z],[.008,.039,.047],orange,amber,.006)
    }
    f.rod([x,.711,j*.335],[x,.856,j*.335],.015,steel)
    f.rod([x,.761,j*.335],[x,.823,j*.335],.018,graphite)
    f.rod([x,.712,j*.766],[x,.714,j*.41],.013,orange)
    f.box([x,.714,j*.695],[.031,.028,.083],white,white,.004)
  }
  // White aid symbol on teal and reflective orange chevrons remain visible
  // from either flank, even when a patient covers the entire top of the bed.
  f.box([x,.782,0],[.041,.159,.535],dark,graphite,.024)
  f.box([x+s*.021,.782,0],[.006,.136,.515],teal,dark,.019)
  const outer=x+s*.026
  f.box([outer,.782,0],[.006,.112,.039],white)
  for(const j of [-1,1]){
    f.box([outer,.782,j*.0375],[.006,.039,.036],white)
    for(const k of [.115,.166]) {
      const stripe:Point[]=[[k,.739],[k+.027,.739],[k+.066,.782],[k+.027,.825],
        [k,.825],[k+.039,.782]]
      f.plate(stripe.map(([z,y])=>[z*j,y]),outer-.001,outer+.001,amber,orange)
    }
  }
}

function grip(f:Frame,s:number,j:number) {
  const z=j*1.155, x=s*.345
  f.box([s*.297,.713,j*.985],[.12,.083,.128],graphite,rubber,.017)
  f.rod([x,.70,j*.986],[x,.858,z],.019,steel)
  f.rod([x,.856,z],[x,.95,z],.019,steel)
  f.box([x,.949,z],[.046,.05,.052],graphite,steel,.009)
  f.box([x,.819,j*1.108],[.046,.045,.054],orange,amber,.009)
  const rings:[number,number,number][]=[
    [.178,0,graphite],[.178,.016,orange],[.184,.023,amber],[.194,.023,rubber],
    [.2,.018,rubber],[.326,.018,graphite],[.332,.022,orange],[.344,.022,steel],[.344,0,steel],
  ]
  if(s<0) {
    rings.reverse()
    for(let k=0;k<rings.length;k++){
      rings[k][0]*=-1
      if(k+1<rings.length) rings[k][2]=rings[k+1][2]
    }
  }
  f.spindle(.95,z,rings)
  for(const a of [.212,.226,.304,.318])f.rod([s*(a-.002),.95,z],[s*(a+.002),.95,z],.019,graphite,10)
}

function undercarriage(f:Frame) {
  for(const j of [-1,1]) {
    const z=j*.785
    f.box([0,.25,z],[.595,.054,.061],graphite,steel,.01)
    f.box([0,.25,z],[.372,.061,.068],graphite,graphite,.011)
    f.box([0,.25,z],[.182,.063,.071],orange,orange,.008)
    f.box([0,.687,j*.69],[.596,.045,.074],graphite,steel,.009)
  }
  for(const s of [-1,1]) {
    f.box([s*.265,.252,0],[.058,.048,1.659],steel,alloy,.014)
    f.box([s*.295,.252,0],[.005,.019,1.295],graphite,graphite,.006)
    for(const j of [-1,1]){
      const x=s*(.239+j*.022),z=j*.69
      // Offset the two scissor members so their faces do not intersect.
      f.plate([[z,.23],[z+j*.019,.278],[-z,.705],[-z-j*.019,.657]],
        x-.019,x+.019,j>0?orange:alloy,j>0?amber:steel)
      for(const [y,k] of [[.254,z],[.681,-z]]) {
        f.box([x,y,k],[.052,.072,.089],graphite,rubber,.016)
        f.rod([s*.189,y,k],[s*.302,y,k],.021,graphite)
        f.rod([s*.302,y,k],[s*.31,y,k],.014,alloy,6)
      }
      f.box([s*.265,.244,j*.785],[.081,.069,.112],graphite,rubber,.011)
      f.box([s*.308,.244,j*.785],[.01,.038,.086],orange,amber,.006)
    }
    f.rod([s*.187,.468,0],[s*.289,.468,0],.055,graphite,12)
    f.rod([s*.289,.468,0],[s*.298,.468,0],.042,steel,12)
    f.rod([s*.298,.468,0],[s*.309,.468,0],.025,rubber,8)
    f.rod([s*.309,.468,0],[s*.313,.468,0],.017,amber,6)
  }
  f.rod([-.199,.468,0],[.199,.468,0],.021,graphite)
}

function frame() {
  const f=new Frame()
  mattress(f)
  undercarriage(f)
  for(const s of [-1,1]) {
    rails(f,s)
    for(const j of [-1,1])grip(f,s,j)
  }
  f.rod([-.345,.861,-1.154],[-.345,.886,-1.09],.013,graphite)
  f.rod([-.345,.886,-1.09],[-.27,.886,-1.09],.013,steel)
  return f.meshPart('stretcherFrame')
}

function caster() {
  const f=new Frame()
  for(const s of [-1,1]){
    const x=s*.034
    f.plate([[-.02,-.014],[-.007,-.022],[.009,-.022],[.02,-.011],
      [.026,.064],[.043,.084],[.039,.126],[-.035,.126],[-.029,.065]],
      x-.006,x+.006,graphite,steel)
    f.box([s*.041,.066,.001],[.004,.054,.021],steel,alloy,.004)
    f.rod([s*.04,0,0],[s*.045,0,0],.022,rubber,10)
    f.rod([s*.045,0,0],[s*.052,0,0],.014,alloy,6)
  }
  f.box([0,.117,.003],[.081,.018,.073],graphite,steel,.005)
  f.rod([0,.125,0],[0,.139,0],.03,steel,10)
  f.rod([0,.139,0],[0,.155,0],.026,rubber,10)
  return f.meshPart('caster')
}

function wheel() {
  const f=new Frame()
  // A rounded rubber shoulder, inset bright rim and an index spoke make
  // both rolling and swivelling apparent even in a small moving thumbnail.
  f.spindle(0,0,[
    [-.014,0,graphite],[-.014,.049,steel],[-.024,.054,alloy],[-.024,.065,steel],
    [-.021,.069,rubber],[-.023,.083,graphite],[-.016,.093,rubber],
    [-.01,.095,rubber],[.01,.095,rubber],[.016,.093,graphite],[.023,.083,rubber],
    [.021,.069,steel],[.024,.065,alloy],[.024,.054,steel],[.014,.049,graphite],[.014,0,graphite],
  ],24)
  for(let k=0;k<5;k++) {
    const a=k*2*Math.PI/5
    const p=(r:number,w:number):Point=>[r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a)]
    f.plate([p(.017,-.011),p(.056,-.005),p(.056,.009),p(.017,.011)],
      -.021,.021,k===0?amber:steel,graphite)
  }
  f.rod([-.029,0,0],[.029,0,0],.024,alloy,12)
  return f.meshPart('wheel')
}

function brake() {
  const f=new Frame()
  f.rod([-.017,0,0],[.017,0,0],.016,graphite)
  f.rod([-.019,0,0],[.019,0,0],.009,amber,6)
  f.rod([0,0,0],[0,0,-.105],.006,steel)
  f.box([0,0,-.098],[.086,.014,.027],amber,orange,.005)
  const lever=f.meshPart('stretcherBrake')
  lever.position.set(-.27,.886,-1.09)
  return lever
}

function assemble() {
  const cart=new Group()
  cart.name='stretcher'
  cart.add(frame(),brake())
  const fork=caster(), tire=wheel()
  for(const j of [1,-1]) for(const s of [1,-1]) {
    const suffix=(j>0?'F':'R')+(s>0?'L':'R')
    const swivel=fork.clone(), rolling=tire.clone()
    swivel.name='stretcherCaster'+suffix
    swivel.position.set(s*.265,.095,j*.785)
    rolling.name='stretcherWheel'+suffix
    swivel.add(rolling)
    cart.add(swivel)
  }
  return cart
}

let cached:Group | undefined
/** Local +Z is the patient's foot end. A +X wheel turn rolls forward. */
export function createStretcher():Object3D {
  return (cached ??= assemble()).clone(true)
}
