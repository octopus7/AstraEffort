import { Group, Vector3 } from 'three'
import { Batch, finishes, type Point } from '../weapons/forge'
import type { V } from '../types'

// Open reconnaissance pickup. Dimensions are metres in operator space,
// +Z at the grille and +X on the accessible side. All rigid parts except
// the driver's gate share one indexed mesh, including the four wheel sets.
const shadow=0x151c21, rubber=0x242b30, tread=0x323a3d, steel=0x465157
const bright=0x889691, olive=0x697754, sage=0x86916b, dark=0x414e3b
const edge=0xa4ac85, green=0x515f44, tan=0xb1986d, canvas=0x736b51
const cream=0xf0e5b7, yellow=0xe3942b, red=0xa94332, lens=0x408993
const headlight=0xffe6ac, amber=0xff9b36, brake=0xff4527, panel=0x56dfd1
const sides=[-1,1]
const tau=2*Math.PI

class Parts extends Batch {
  // Opposite corners rather than centre/size, so the authored contact
  // planes are literal dimensions throughout the model.
  box(x0:number,x1:number,y0:number,y1:number,z0:number,z1:number,paint:number){
    const [l,r]=x0<x1?[x0,x1]:[x1,x0]
    const [a,b]=z0<z1?[z0,z1]:[z1,z0]
    const v:V[]=[[l,y0,a],[r,y0,a],[r,y1,a],[l,y1,a],[l,y0,b],[r,y0,b],[r,y1,b],[l,y1,b]]
    for(const [i,j,k,h] of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])
      this.quad(v[i],v[j],v[k],v[h],paint)
  }

  tube(a:V,b:V,r:number,paint:number,n=8){
    const axis=new Vector3(...b).sub(new Vector3(...a)).normalize()
    const u=new Vector3(Math.abs(axis.x)<.85?1:0,Math.abs(axis.x)<.85?0:1,0).cross(axis).normalize()
    const v=axis.clone().cross(u)
    const point=(p:V,i:number):V=>{
      const t=tau*(i%n)/n
      return new Vector3(...p).addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray()
    }
    for(let i=0;i<n;i++){
      const p=point(a,i),q=point(a,i+1),s=point(b,i),t=point(b,i+1)
      this.quad(p,q,t,s,paint)
      this.tri(a,q,p,paint)
      this.tri(b,s,t,paint)
    }
  }
  rail(points:V[],r:number,paint:number,n=8) {
    for(let i=1;i<points.length;i++)this.tube(points[i-1],points[i],r,paint,n)
  }
  side(s:number,x:number,width:number,outline:Point[],paint:number,trim=paint){
    this.plate(outline,s*x-width/2,s*x+width/2,paint,trim)
  }
}

// Radial section runs from the inner shoulder to the recessed outer hub.
// Two staggered rows of tread blocks leave an alternating centre seam.
function wheel(p:Parts,s:number,z:number){
  const centre=.37
  const at=(x:number,r:number,a:number):V=>[s*x,centre+r*Math.cos(a),z+r*Math.sin(a)]
  const profile=[
    [.616,0,shadow],[.616,.277,rubber],[.646,.324,rubber],[.675,.348,shadow],
    [.872,.348,rubber],[.899,.323,rubber],[.919,.27,tread],[.919,.239,shadow],
    [.911,.217,steel],[.914,.205,bright],[.928,.193,dark],[.925,.169,olive],
    [.897,.144,shadow],[.897,.102,steel],[.934,.084,dark],[.944,.065,steel],[.944,0,steel],
  ]
  for(let i=0;i<20;i++){
    const a=tau*i/20,b=tau*(i+1)/20
    for(let k=1;k<profile.length;k++){
      const [x0,r0,c]=profile[k-1],[x1,r1]=profile[k]
      p.quad(at(x0,r0,a),at(x0,r0,b),at(x1,r1,b),at(x1,r1,a),c,s<0)
    }
    for(const row of [0,1]){
      const x=.651+row*.119, y=x+.115
      const lo=a+.065*row,hi=lo+.197
      const inside=(r:number)=>[at(x,r,lo),at(x,r,hi),at(y,r,hi+.041),at(y,r,lo+.041)]
      const cap=inside(.37),base=inside(.327)
      p.quad(cap[0],cap[1],cap[2],cap[3],i%3?tread:rubber,s<0)
      for(let k=0;k<4;k++){
        const j=(k+1)%4
        p.quad(base[k],base[j],cap[j],cap[k],rubber,s<0)
      }
    }
    if(i%2===0){
      p.quad(at(.938,.09,a),at(.938,.163,a-.045),at(.938,.163,b),at(.938,.09,b-.04),green,s<0)
      p.tube(at(.926,.18,a),at(.937,.18,a),.011,i===0?yellow:bright,5)
    }
  }
}

function undercarriage(p:Parts){
  p.box(-.56,.56,.263,.398,-1.79,1.735,shadow)
  for(const z of [-1.277,1.348]){
    p.tube([-.73,.37,z],[.73,.37,z],.077,steel)
    p.tube([-.169,.37,z],[.169,.37,z],.131,rubber)
    for(const s of sides) {
      wheel(p,s,z)
      p.box(.406*s,.545*s,.246,.381,z-.374,z+.374,steel)
    }
  }
  p.box(-.879,.879,.397,.466,-.33,.935,green)
  p.box(-.881,.881,.466,.48,-.21,.902,rubber)
  for(const s of sides){
    // Non-slip kick rails. The level metal lands are at exactly .360 m.
    p.box(.807*s,1.145*s,.295,.344,-.12,.90,steel)
    for(let i=0;i<11;i++){
      const z=-.112+i*.092
      p.box(.892*s,1.12*s,.344,.36,z,z+.066,i===0||i===10?yellow:tread)
    }
    p.box(1.12*s,1.145*s,.317,.36,-.12,.90,dark)
    for(const z of [.027,.722])p.box(.589*s,1.04*s,.26,.304,z,z+.091,shadow)
  }
}

function gate(p:Parts,s:number){
  // Gate coordinates are local to the hinge. The inside face of the
  // cut-down door clears the cab; the pull is centred 770 mm aft.
  const outline:Point[]=[[-.938,.036],[-.873,.01],[-.091,.01],[-.013,.072],
    [-.013,.564],[-.11,.6],[-.302,.6],[-.483,.443],[-.938,.443]]
  p.side(s,0,.061,outline,olive,dark)
  p.side(s,.034,.012,[[-.879,.067],[-.171,.067],[-.089,.151],[-.089,.487],
    [-.217,.487],[-.422,.346],[-.808,.346],[-.879,.287]],green,edge)
  p.side(s,.043,.008,[[-.795,.108],[-.274,.108],[-.199,.182],[-.233,.269],
    [-.799,.269]],olive,dark)
  for(const i of [0,1]){
    const z=-.503+i*.121
    p.side(s,.049,.006,[[z-.047,.124],[z+.039,.19],[z-.047,.254],[z+.012,.254],
      [z+.104,.19],[z+.012,.124]],i?cream:yellow)
  }
  p.side(s,.006,.072,[[-.935,.442],[-.477,.442],[-.296,.593],[-.04,.593],[-.04,.6],
    [-.31,.6],[-.491,.46],[-.935,.46]],rubber)
  // The raised bridge carries the grip above the cutaway panel.
  for(const z of [-.868,-.672])p.box(-.021*s,.063*s,.394,.523,z-.014,z+.014,steel)
  p.tube([s*.06,.52,-.88],[s*.06,.52,-.66],.017,rubber)
  p.tube([s*.06,.52,-.833],[s*.06,.52,-.707],.019,yellow)
  p.box(-.041*s,-.031*s,.237,.316,-.752,-.51,shadow)
  for(const y of [.084,.386]){
    p.box(.029*s,.055*s,y,y+.055,-.14,0,steel)
    p.tube([0,y-.012,0],[0,y+.066,0],.031,dark)
  }
}

function cab(p:Parts,lit:Parts){
  // Narrow transmission tunnel, hand brake, instrument pod and pedals.
  p.box(-.117,.117,.48,.666,-.183,.904,green)
  p.box(-.123,.123,.664,.731,-.164,.364,steel)
  p.box(-.105,.105,.73,.766,-.155,.137,canvas)
  p.tube([0,.664,.474],[0,.81,.405],.017,steel)
  p.tube([0,.786,.417],[0,.839,.392],.031,rubber)
  p.box(-.819,.819,.916,1.149,.835,.97,green)
  p.box(-.826,.826,1.142,1.18,.821,.988,rubber)
  p.box(.229,.649,1.122,1.266,.803,.946,shadow)
  for(const x of [.347,.475,.568]){
    p.tube([x,1.196,.809],[x,1.196,.796],.049,bright)
    p.tube([x,1.196,.796],[x,1.196,.788],.041,shadow)
    lit.tube([x,1.196,.786],[x+.023,1.213,.786],.004,panel,5)
  }
  p.box(-.121,.143,.966,1.116,.798,.839,shadow)
  lit.box(-.092,.115,.995,1.083,.794,.798,lens)
  for(const x of [.346,.51])p.box(x-.048,x+.048,.481,.496,.794,.868,steel)

  // Steering rim lies in XY, radius .170. The shaft terminates at the dash.
  p.tube([.44,1.27,.72],[.44,1.117,.879],.039,steel)
  p.tube([.44,1.27,.682],[.44,1.27,.75],.053,rubber)
  const rim=(i:number):V=>[.44+.17*Math.cos(tau*i/20),1.27+.17*Math.sin(tau*i/20),.72]
  for(let i=0;i<20;i++){
    p.tube(rim(i),rim(i+1),.016,i===5?yellow:rubber)
    if([0,10,15].includes(i))p.tube([.44,1.27,.72],rim(i),.013,steel,6)
  }
  for(const s of sides){
    const x=.44*s
    p.box(x-.177,x+.177,.48,.662,-.037,.326,dark)
    p.side(s,.44,.47,[[-.04,.65],[.319,.65],[.36,.694],[.36,.746],
      [.318,.78],[-.04,.78]],canvas,canvas)
    // Recess the shoulder section so the operator can turn and reach the
    // grab bar without catching the elbow on the backrest.
    p.side(s,.44,.408,[[-.04,.715],[-.066,.994],[-.112,1.045],[-.191,1.045],
      [-.195,.718]],tan,canvas)
    p.side(s,.44,.211,[[-.091,.971],[-.15,1.299],[-.184,1.349],[-.237,1.349],
      [-.256,1.291],[-.187,.971]],tan,canvas)
    for(const y of [1.053,1.123,1.193,1.263]){
      const z=-.091-.18*(y-.971)
      p.box(x-.093,x+.093,y,y+.013,z-.01,z+.003,canvas)
    }
    for(const k of [-1,1]){
      const b=x+.204*k
      p.box(b-.029,b+.029,.702,.779,.008,.297,green)
      p.box(b-.024,b+.024,.78,.989,-.143,-.063,dark)
    }
    p.box(x-.106,x+.106,1.338,1.503,-.25,-.158,canvas)
    p.box(x-.097,x+.097,1.384,1.461,-.158,-.153,tan)

    // No opaque roof or windshield across the playable area.
    const a=.849*s
    p.rail([[a,.734,-.235],[a,1.92,-.235],[a,1.994,-.145],
      [a,1.994,.853],[a,1.944,.928],[a,1.068,.966]],.034,steel,10)
    p.tube([a,1.17,-.235],[a,1.483,-.235],.037,rubber)
    p.side(s,.834,.125,[[-.384,.406],[-.069,.406],[-.069,1.078],
      [-.166,1.167],[-.382,1.167]],green,dark)
    p.box(.897*s,.914*s,.556,1.008,-.337,-.133,olive)
    for(const y of [.634,.736,.838])p.box(.914*s,.926*s,y,y+.029,-.311,-.165,shadow)
    // Exposed yellow pull coincides with the animated palm target.
    p.rail([[a,1.035,-.235],[.942*s,1.035,-.10],
      [.942*s,1.858,-.10],[a,1.858,-.235]],.019,steel)
    p.tube([.942*s,1.05,-.1],[.942*s,1.84,-.1],.022,yellow)

    p.tube([a,1.189,.956],[1.014*s,1.36,1.009],.016,steel)
    p.box(.99*s,1.122*s,1.306,1.495,.98,1.052,shadow)
    p.box(1.006*s,1.108*s,1.327,1.474,.971,.981,lens)
    p.box(.99*s,1.122*s,1.383,1.408,1.053,1.057,yellow)
  }
  for(const z of [-.214,.907])p.tube([-.849,1.975,z],[.849,1.975,z],.035,steel,10)
  // Fixed hinge knuckle and bracket sit below the moving gate barrel.
  p.tube([.89,.469,.89],[.89,.536,.89],.024,steel)
  p.tube([.89,.536,.89],[.89,.552,.89],.011,bright)
  p.box(.81,.891,.449,.478,.852,.985,steel)
  // The passenger-side shade and marker lights leave the driver's silhouette open.
  p.box(-.874,-.055,1.987,2.036,-.189,.902,dark)
  p.box(-.855,-.074,2.036,2.04,-.17,.884,olive)
  for(const z of [.105,.285]){
    p.plate([[-.691,z],[-.465,z+.123],[-.239,z],[-.239,z+.066],
      [-.465,z+.189],[-.691,z+.066]],2.04,2.042,z===.105?cream:yellow,dark,'impact')
  }
  p.box(-.87,-.05,1.89,1.983,.883,.927,green)
  for(const x of [-.726,-.526,-.326,-.126]){
    p.box(x-.069,x+.069,1.898,1.977,.927,.972,shadow)
    lit.box(x-.052,x+.052,1.911,1.965,.972,.978,amber)
  }
  p.side(-1,.875,.069,[[-.047,.49],[.875,.49],[.875,1.078],
    [.59,1.078],[.407,.942],[-.047,.942]],olive,dark)
  p.box(-.933,-.906,.592,.875,.032,.433,dark)
  p.box(-.983,-.932,.608,.865,.046,.419,canvas)
  for(const z of [.088,.339])p.box(-.991,-.982,.589,.886,z,z+.037,shadow)
  p.box(-.995,-.991,.687,.788,.211,.238,cream)
  p.box(-.996,-.991,.725,.752,.175,.274,cream)
}

function nose(p:Parts,lit:Parts){
  p.box(-.635,.635,.378,.949,.903,1.767,green)
  p.box(-.867,.867,.667,1.034,1.754,1.824,olive)
  const profile:Point[]=[[.924,.983],[.924,1.152],[1.623,1.095],[1.798,1.031],[1.798,.983]]
  p.side(1,0,1.303,profile,sage,olive)
  p.side(1,0,.71,[[1.123,1.123],[1.163,1.182],[1.526,1.155],[1.615,1.091]],olive,sage)
  for(let i=0;i<6;i++){
    const z=1.185+.052*i,y=1.183-.0039*i
    p.box(-.289,.289,y-.013,y,z,z+.019,shadow)
  }
  p.box(-.486,.486,.59,.98,1.821,1.848,shadow)
  for(let i=-6;i<=6;i++){
    const x=.072*i
    p.box(x-.014,x+.014,.602,.962,1.848,1.875,steel)
  }
  p.box(-.125,.125,.735,.859,1.875,1.899,dark)
  p.plate([[-.096,.829],[0,.781],[.096,.829],[.096,.793],[0,.748],[-.096,.793]],
    1.899,1.906,cream,cream,'shield')
  p.box(-.898,.898,.455,.614,1.764,1.941,steel)
  p.box(-.343,.343,.414,.556,1.91,1.964,shadow)
  p.box(-.164,.164,.464,.524,1.963,1.972,bright)
  p.box(-.138,.138,.479,.507,1.971,1.976,shadow)
  for(const s of sides){
    // Angular wheel arch, armoured headlight pod and amber side repeater.
    p.side(s,.794,.344,[[.956,.482],[.991,.482],[1.105,.743],
      [1.642,.743],[1.735,.562],[1.815,.562],[1.815,.963],[.956,1.041]],green,dark)
    p.side(s,.798,.36,[[.956,.97],[.956,1.06],[1.703,1.01],[1.833,.963],[1.833,.902]],sage,olive)
    p.side(s,.972,.018,[[.956,.474],[1.062,.791],[1.658,.791],
      [1.785,.532],[1.732,.532],[1.622,.739],[1.101,.739],[.99,.474]],rubber)
    for(let i=0;i<4;i++){
      const z=1.092+i*.091
      p.side(s,.972,.014,[[z,.824],[z+.049,.824],[z+.095,.943],[z+.047,.943]],shadow)
    }
    const a=.687*s
    p.box(.516*s,.866*s,.706,.973,1.816,1.845,dark)
    p.tube([a,.843,1.839],[a,.843,1.89],.119,shadow,12)
    p.tube([a,.843,1.89],[a,.843,1.899],.094,bright,12)
    lit.tube([a,.843,1.899],[a,.843,1.904],.081,headlight,12)
    p.box(.584*s,.79*s,.834,.855,1.905,1.916,steel)
    lit.box(.974*s,.99*s,.831,.896,1.64,1.761,amber)
    p.box(.609*s,.851*s,.489,.559,1.939,1.947,yellow)
    p.rail([[.369*s,.494,1.933],[.369*s,.424,1.973],[.453*s,.424,1.973],
      [.453*s,.494,1.933]],.017,red)
  }
}

function cargo(p:Parts,lit:Parts){
  // Rear loading lane stays open between the twin uprights. Raised ribs on
  // the bed and both outer step edges terminate at the boot contact plane.
  p.box(-.611,.611,.379,.792,-1.916,-.315,dark)
  p.box(-.891,.891,.767,.899,-1.92,-.372,green)
  for(let i=0;i<13;i++){
    const x=(i-6)*.118
    p.box(x-.05,x+.05,.899,.91,-1.91,-.39,i%2?steel:tread)
  }
  p.box(-.738,.738,.903,1.277,-.389,-.316,olive)
  p.box(-.761,.761,1.26,1.293,-.393,-.308,steel)
  for(let i=-3;i<=3;i++)p.box(i*.193-.027,i*.193+.027,.926,1.258,-.398,-.39,green)
  p.box(-.897,.897,.484,.759,-1.922,-1.768,olive)
  p.box(-.65,.65,.369,.427,-2.422,-1.894,steel)
  p.box(-.55,.55,.427,.44,-2.425,-1.91,rubber)
  p.box(-.644,.644,.385,.411,-2.425,-2.422,yellow)
  p.box(-.509,.509,.518,.711,-1.941,-1.919,dark)
  p.box(-.472,.472,.542,.69,-1.947,-1.941,green)
  p.box(-.164,.164,.553,.678,-1.951,-1.947,shadow)
  for(const x of [-.116,-.072,-.028,.056,.099])p.box(x,x+.022,.584,.645,-1.955,-1.951,cream)
  for(const s of sides){
    for(const x of [.24,.338])p.plate([[x*s,.623],[(x+.086)*s,.677],[(x+.134)*s,.677],
      [(x+.048)*s,.623],[(x+.134)*s,.565],[(x+.086)*s,.565]],-1.953,-1.947,
      x===.24?yellow:cream,dark,'shield')
  }
  for(const s of sides){
    p.side(s,.81,.363,[[-1.889,.431],[-1.664,.431],[-1.549,.75],[-1.021,.75],
      [-.895,.43],[-.352,.43],[-.352,.802],[-1.889,.802]],green,dark)
    p.side(s,.989,.04,[[-1.745,.427],[-1.59,.802],[-.986,.802],[-.829,.427],[-.891,.427],
      [-1.027,.75],[-1.549,.75],[-1.686,.427]],rubber)
    p.box(.627*s,1.013*s,.8,.875,-1.816,-.762,olive)
    p.box(.774*s,.877*s,.871,1.094,-1.919,-.372,olive)
    p.box(.75*s,.886*s,1.069,1.112,-1.913,-.395,sage)
    for(const z of [-1.876,-1.147,-.431]){
      p.box(.779*s,.839*s,1.112,1.309,z-.023,z+.023,steel)
      p.box(.877*s,.897*s,.879,1.086,z-.03,z+.03,dark)
    }
    p.tube([.797*s,1.30,-1.914],[.797*s,1.30,-.394],.026,steel)
    for(const z of [-1.767,-.993]){
      p.box(.877*s,.887*s,.929,1.024,z,z+.492,green)
      p.box(.887*s,.89*s,.959,.999,z+.023,z+.132,cream)
    }
    // Side stowage and tail lamps leave the step and centre aisle exposed.
    p.box(.737*s,.977*s,.46,.77,-.791,-.39,steel)
    p.box(.977*s,.993*s,.483,.743,-.768,-.414,dark)
    p.box(.992*s,1.002*s,.642,.698,-.632,-.544,bright)
    p.box(.61*s,.853*s,.535,.702,-1.953,-1.916,rubber)
    lit.box(.63*s,.749*s,.555,.682,-1.959,-1.953,brake)
    lit.box(.767*s,.836*s,.555,.682,-1.959,-1.953,amber)
    p.box(.714*s,.864*s,.856,1.03,-1.933,-1.919,steel)
    for(let j=0;j<3;j++){
      const x=.719+j*.045
      p.plate([[x*s,.875],[(x+.027)*s,.875],[(x+.045)*s,1.015],[(x+.018)*s,1.015]],
        -1.94,-1.933,yellow,dark,'shield')
    }
    p.rail([[.798*s,1.092,-1.872],[.798*s,1.487,-1.926],
      [.59*s,1.487,-1.96],[.59*s,1.193,-1.96],[.801*s,1.105,-1.907]],.022,steel)
    p.tube([.59*s,1.21,-1.96],[.59*s,1.48,-1.96],.024,yellow)
    p.box(.378*s,.457*s,.316,.404,-2.351,-1.802,dark)
    for(let i=0;i<7;i++){
      const z=-2.425+i*.073
      p.box(.55*s,.65*s,.427,.44,z,z+.073,i%2?tread:yellow)
    }
  }
}

function buildPickup(){
  const p=new Parts(), lit=new Parts(), door=new Parts()
  const paint=finishes([bright],[rubber,tread,shadow,olive,green,canvas,sage,dark,tan],[headlight,amber,brake,panel,lens])
  paint.material.name='Patrol pickup • painted metal, rubber and lamps'
  paint.material.roughnessMap!.name='Pickup finishes'
  paint.material.emissiveMap!.name='Pickup lamps'
  undercarriage(p)
  cab(p,lit)
  nose(p,lit)
  cargo(p,lit)
  gate(door,1)
  const root=new Group()
  root.name='patrolPickup'
  const truck=p.mesh('vehicleChassis',lit,paint)
  const hinge=door.mesh('vehicleDoor',new Batch(),paint)
  hinge.position.set(.89,.48,.89)
  hinge.rotation.order='YXZ'
  for(const mesh of [truck,hinge]){
    mesh.geometry.name=mesh.name+'Geometry'
    mesh.castShadow=mesh.receiveShadow=true
    mesh.matrixAutoUpdate=true
    mesh.updateMatrix()
    root.add(mesh)
  }
  return root
}

let template:Group|undefined

/** Independent hierarchy per preview or GLB bake. Animate vehicleDoor.rotation.y
 * from 0 to -85 degrees around the front hinge; the geometry stays local. */
export function createVehicle():Group {
  return (template??=buildPickup()).clone(true)
}
