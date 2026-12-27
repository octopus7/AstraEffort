import { Group, Vector3, type Mesh } from 'three'
import { Batch, finishes, type Point } from '../weapons/forge'
import type { V } from '../types'

export type HatchKind = 'swing' | 'slider' | 'wheel' | 'floor' | 'overhead'

const well=0x09151d, ink=0x19272e, rubber=0x293941, frame=0x455861, bevel=0x6d838a, bright=0xb4c2bf
const tide=0x3e686e, leaf=0x617f7d, moss=0x647869, sand=0xb7a987
const white=0xebe3cc, orange=0xe48131, yellow=0xf5bb51, red=0xb54828, light=0x7de5db
const sides=[-1,1] as const
const tau=2*Math.PI
const templates=new Map<HatchKind,Group>()
let finish:ReturnType<typeof finishes> | undefined

// Each rigid component is one indexed mesh, including the hardware and
// self-lit status lenses. All five mechanisms share a single PBR material.
class Fabrication {
  body=new Batch()
  glow=new Batch()

  panel(x:number,y:number,z:number,w:number,h:number,d:number,color:number,cut=0,edge=color) {
    const u=x-w/2,v=x+w/2,a=y-h/2,b=y+h/2
    const k=Math.min(cut,w*.48,h*.48)
    const pts:Point[]=k ? [[u+k,a],[v-k,a],[v,a+k],[v,b-k],[v-k,b],[u+k,b],[u,b-k],[u,a+k]]
      : [[u,a],[v,a],[v,b],[u,b]]
    const batch=color===light ? this.glow : this.body
    batch.plate(pts,z-d/2,z+d/2,color,color===light ? light : edge,'shield')
  }

  deck(x:number,y:number,z:number,w:number,h:number,d:number,color:number,cut=0,edge=color) {
    const u=x-w/2,v=x+w/2,a=z-d/2,b=z+d/2
    const k=Math.min(cut,w*.48,d*.48)
    const pts:Point[]=k ? [[u+k,a],[v-k,a],[v,a+k],[v,b-k],[v-k,b],[u+k,b],[u,b-k],[u,a+k]]
      : [[u,a],[v,a],[v,b],[u,b]]
    this.body.plate(pts,y-h/2,y+h/2,color,edge,'impact')
  }

  rod(a:V,b:V,r:number,color:number,n=10,cap=color) {
    const axis=new Vector3(...b).sub(new Vector3(...a)).normalize()
    const u=axis.clone().cross(Math.abs(axis.x)<.9?new Vector3(1,0,0):new Vector3(0,1,0)).normalize()
    const v=axis.clone().cross(u)
    const at=(origin:V,i:number):V=>{
      const t=tau*(i%n)/n
      return new Vector3(...origin).addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray()
    }
    for(let i=0;i<n;i++){
      const p=at(a,i),q=at(a,i+1),s=at(b,i+1),t=at(b,i)
      this.body.quad(p,q,s,t,color)
      this.body.tri(a,q,p,cap)
      this.body.tri(b,t,s,cap)
    }
  }

  // A sloping, clipped rim leaves real space in the middle. Use it for
  // windows and pressed ribs so highlights move when a door turns.
  rim(x:number,y:number,z:number,w:number,h:number,trim:number,depth:number,
      color:number,cut=.04) {
    const loop=(k:number,offset:number):V[]=>{
      const a=x-w/2+k,b=x+w/2-k,c=y-h/2+k,d=y+h/2-k
      const r=Math.min(cut-k*.45,(d-c)*.47,(b-a)*.47)
      return [[a+r,c],[b-r,c],[b,c+r],[b,d-r],[b-r,d],[a+r,d],[a,d-r],[a,c+r]]
        .map(([u,v])=>[u,v,z+offset])
    }
    const outside=loop(0,0),inside=loop(trim,depth)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      this.body.quad(outside[i],outside[j],inside[j],inside[i],color,depth<0)
    }
  }

  // Flat inlays have no duplicate backs. Wind them towards the viewer.
  mark(points:Point[],z:number,color:number) {
    const p=points.map(([x,y]):V=>[x,y,z])
    this.body.quad(p[0],p[1],p[2],p[3],color,z<0)
  }

  ring(x:number,y:number,z:number,r:number,R:number,color:number) {
    const at=(i:number,d:number):V=>[x+d*Math.cos(i*tau/40),y+d*Math.sin(i*tau/40),z]
    for(let i=0;i<40;i++){
      this.body.quad(at(i,R),at(i+1,R),at(i+1,r),at(i,r),color,z<0)
    }
  }

  bolt(x:number,y:number,z:number,sign:number,r=.013) {
    this.rod([x,y,z],[x,y,z+sign*.009],r,frame,6,bright)
  }

  mesh(name:string,offset:V):Mesh {
    if(!finish) {
      finish=finishes([bright],[well,ink,rubber,tide,leaf,moss,white,orange,red,yellow],[light])
      finish.material.name='Hatch enamel, steel and rubber'
    }
    const part=this.body.mesh(name,this.glow,finish)
    part.geometry.name=name+'Geometry'
    part.matrixAutoUpdate=true
    part.rotation.order='YXZ'
    part.position.set(...offset)
    part.castShadow=part.receiveShadow=true
    return part
  }
}

function doorway(kind:'swing'|'slider'|'wheel') {
  const sliding=kind==='slider', hinged=kind==='swing'
  const a=new Fabrication()
  for(const s of sides) {
    // The kick plate sweeps past the hinge at either limit. Set the
    // hinge-side post back; the sliding panel travels in front of its post.
    const x=s===1 && hinged ? .664 : s*.608, z=sliding && s===1 ? .185 : 0
    a.panel(x,1.053,z,.105,2.106,.165,frame,.018,rubber)
    a.panel(x,.097,z,.118,.194,.227,ink,.016,frame)
    a.panel(x,1.966,z,.115,.226,.186,bevel,.024,frame)
    for(const face of sides){
      a.panel(x,1.021,z+face*.085,.071,1.662,.009,rubber,.012)
      a.panel(x,1.348,z+face*.091,.029,.924,.005,bevel,.009)
      a.panel(x,.454,z+face*.092,.039,.414,.006,orange,.008)
      a.panel(x,.998,z+face*.096,.055,.114,.014,frame,.012)
      for(const y of [.276,.636,1.78,1.905]) a.bolt(x,y,z+face*.094,face,.011)
    }
  }
  a.panel(hinged ? .028 : 0,2.144,0,hinged ? 1.409 : 1.353,.122,.187,frame,.034,ink)
  for(const s of sides){
    a.panel(0,2.144,s*.097,1.212,.064,.012,ink,.012)
    for(const x of [-.503,.503]){
      a.panel(x,2.144,s*.106,.128,.023,.009,yellow)
      a.bolt(x*.79,2.144,s*.102,s)
    }
    a.panel(0,2.144,s*.107,.246,.03,.011,light,.008)
  }
  if(sliding){
    a.panel(1.217,2.144,0,1.139,.093,.102,frame,.012,ink)
    a.panel(1.218,2.123,-.058,1.127,.021,.021,bright,.004)
    a.panel(1.716,1.053,0,.102,2.106,.151,frame,.022,rubber)
    a.panel(1.716,.11,0,.143,.22,.172,ink,.013)
    a.panel(1.716,1.037,-.077,.039,1.507,.012,orange,.009)
    a.panel(.538,.006,0,2.187,.012,.082,bevel)
  }
  return a
}

function swingDoor(root:Group) {
  const jamb=doorway('swing'), door=new Fabrication(), lever=new Fabrication()
  door.panel(-.54,.714,0,1.076,1.402,.068,tide,0,frame)
  door.panel(-.54,1.895,0,1.076,.35,.068,tide,0,frame)
  for(const x of [-.976,-.104])door.panel(x,1.5675,0,.204,.305,.068,tide,0,frame)
  // Alternating sleeves rotate about one shared physical hinge pin.
  for(const y of [.361,1.045,1.804]){
    jamb.rod([.54,y-.128,0],[.54,y+.128,0],.019,bright,10)
    door.rod([0,y-.071,0],[0,y+.071,0],.038,bevel,10,frame)
    for(const s of sides){
      jamb.rod([.54,y+s*.074,0],[.54,y+s*.12,0],.036,rubber,10,bright)
      jamb.panel(.59,y+s*.097,0,.087,.038,.044,bevel)
      door.panel(-.049,y,s*.033,.095,.098,.018,bevel,.015,frame)
      door.bolt(-.077,y,s*.041,s,.009)
    }
  }
  for(const s of sides){
    door.rim(-.54,1.5675,s*.034,.81,.447,.072,s*.019,rubber,.047)
    door.rim(-.54,1.5675,s*.035,.785,.422,.022,s*.013,bevel,.036)
    for(const x of [-.881,-.199]) for(const y of [1.383,1.752]) door.bolt(x,y,s*.045,s,.01)
    door.panel(-.54,1.893,s*.039,.725,.131,.016,frame,.025,ink)
    for(let i=0;i<3;i++) door.panel(-.54,1.852+i*.039,s*.05,.642,.014,.013,bevel,.006)
    door.panel(-.54,.234,s*.039,.967,.361,.014,bevel,.028,rubber)
    door.panel(-.54,.234,s*.049,.913,.269,.012,frame,.015,ink)
    // The third tread bears the boot at y=.29, 63 mm off the door plane.
    for(let i=0;i<4;i++)door.panel(-.54,.156+i*.067,s*.0575,.787,.021,.011,bevel,.007)
    for(const x of [-.995,-.085])for(const y of [.089,.381])door.bolt(x,y,s*.045,s,.011)
    door.rim(-.469,.882,s*.034,.667,.746,.034,s*.009,leaf,.073)
    door.panel(-.469,.882,s*.039,.601,.68,.011,leaf,.061,frame)
    door.panel(-.469,1.244,s*.0395,.571,.051,.013,bevel,.009,frame)
    door.panel(-.469,.672,s*.046,.501,.079,.012,rubber,.012)
    for(let i=0;i<6;i++){
      const x=-.712+i*.077
      door.mark([[x,.64],[x+.033,.64],[x+.068,.704],[x+.035,.704]],s*.053,yellow)
    }
    door.panel(-.91,1.022,s*.041,.111,.244,.023,ink,.019)
    door.panel(-.91,.947,s*.057,.047,.036,.01,light,.009)
    door.rod([-.91,1.04,s*.049],[-.91,1.04,s*.074],.043,frame,14,bright)
    door.rod([-.91,1.04,s*.074],[-.91,1.04,s*.114],.024,bright)
    const z=s*.115+.115
    lever.rod([0,0,z],[.14,0,z],.022,yellow,12,bright)
    lever.rod([.031,0,z],[.121,0,z],.0226,orange,12)
    lever.rod([0,0,z-.025],[0,0,z+.025],.027,bevel,12,bright)
  }
  const panel=door.mesh('HatchDoor',[.54,0,.66])
  panel.add(lever.mesh('HatchLever',[-.91,1.04,-.115]))
  root.add(jamb.mesh('HatchJamb',[0,0,.66]),panel)
}

function slideDoor(root:Group) {
  const rail=doorway('slider'), door=new Fabrication()
  door.panel(0,.723,0,1.08,1.414,.068,moss,0,frame)
  door.panel(0,1.9,0,1.08,.34,.068,moss,0,frame)
  for(const x of [-.459,.459])door.panel(x,1.58,0,.162,.30,.068,moss,0,frame)
  for(const s of sides){
    door.rim(0,1.58,s*.034,.889,.433,.067,s*.016,rubber,.045)
    door.rim(0,1.58,s*.036,.869,.413,.024,s*.012,bright,.04)
    door.panel(0,1.894,s*.036,.612,.098,.014,ink,.018)
    door.panel(0,1.894,s*.045,.358,.035,.006,light,.008)
    for(const x of [-.474,.474]){
      door.panel(x,1.042,s*.036,.071,1.984,.018,frame,.015,ink)
      door.panel(x,.828,s*.046,.026,.937,.008,sand)
      door.panel(x,1.927,s*.047,.039,.121,.008,orange,.01)
      for(const y of [.093,1.37,1.768])door.bolt(x,y,s*.043,s)
    }
    door.panel(.139,.913,s*.038,.528,.766,.019,frame,.039,ink)
    door.panel(.139,.913,s*.05,.475,.687,.011,rubber,.032,bevel)
    for(const [x,c] of [[-.039,white],[.147,yellow]]){
      door.mark([[x,.68],[x+.068,.68],[x+.18,.913],[x+.112,.913]],s*.057,c)
      door.mark([[x+.112,.913],[x+.18,.913],[x+.068,1.146],[x,1.146]],s*.057,c)
    }
    door.panel(-.27,1.019,s*.042,.163,.69,.022,ink,.022,rubber)
    door.panel(-.27,.761,s*.056,.095,.031,.011,light,.006)
    for(const y of [.168,.295,.422]) {
      door.panel(0,y,s*.037,.774,.074,.018,frame,.019,ink)
      door.panel(0,y+.012,s*.048,.705,.022,.009,bevel,.006)
    }
  }
  for(const y of [.962,1.358]){
    door.rod([-.27,y,-.034],[-.27,y,-.078],.046,bevel,12,bright)
    door.rod([-.27,y,-.065],[-.27,y,-.14],.022,bright)
    door.rod([-.27,y-.024,-.14],[-.27,y+.024,-.14],.03,rubber,12,bright)
  }
  door.rod([-.27,.958,-.14],[-.27,1.362,-.14],.023,yellow,12)
  door.rod([-.27,1.106,-.14],[-.27,1.214,-.14],.0235,orange,12)
  for(const x of [-.314,.314]) {
    door.panel(x,2.017,-.078,.114,.108,.10,frame,.015,bevel)
    door.rod([x,2.099,-.116],[x,2.099,-.143],.054,rubber,16,bevel)
    door.bolt(x,2.099,-.142,-1,.023)
  }
  root.add(rail.mesh('HatchRail',[0,0,.66]),door.mesh('HatchSlide',[0,0,.66]))
}

function bulkhead(root:Group) {
  const body=doorway('wheel'), wheel=new Fabrication()
  body.panel(0,1.044,0,1.096,2.06,.09,leaf,.092,frame)
  for(const s of sides){
    body.rim(0,1.04,s*.045,.991,1.922,.044,s*.012,frame,.149)
    body.panel(0,1.04,s*.053,.892,1.824,.014,tide,.121,rubber)
    for(const y of [.392,.514,1.807]){
      body.panel(0,y,s*.063,.681,.09,.024,frame,.023,rubber)
      body.panel(0,y,s*.078,.572,.037,.008,bevel,.007)
    }
    for(const x of [-.455,.455])for(const y of [.394,.867,1.59,1.851]){
      body.panel(x,y,s*.057,.135,.102,.038,ink,.015,frame)
      body.panel(x,y,s*.08,.092,.071,.021,bevel,.012,bright)
      body.bolt(x,y,s*.089,s,.017)
    }
    body.rod([0,1.23,s*.054],[0,1.23,s*.071],.398,rubber,40,ink)
    body.ring(0,1.23,s*.073,.342,.382,bevel)
    body.ring(0,1.23,s*.074,.191,.326,frame)
    body.ring(0,1.23,s*.075,.127,.184,tide)
    for(let i=0;i<12;i++){
      const a=tau*i/12
      body.bolt(.361*Math.sin(a),1.23+.361*Math.cos(a),s*.071,s,.012)
    }
    body.panel(0,.71,s*.066,.416,.093,.032,ink,.012)
    body.panel(0,.71,s*.084,.276,.029,.01,light,.006)
  }
  body.rod([0,1.23,-.071],[0,1.23,-.106],.126,bevel,20,bright)
  body.rod([0,1.23,-.1],[0,1.23,-.116],.073,ink,16)
  wheel.rod([0,0,-.041],[0,0,.034],.086,orange,16,red)
  wheel.rod([0,0,-.04],[0,0,-.056],.058,frame,12,bright)
  wheel.rod([0,0,-.055],[0,0,-.065],.035,ink,6,frame)
  // Continuous torus instead of a row of cylinders. A single pale sector
  // makes wheel rotation legible even between two identical spoke angles.
  const rim=(i:number,j:number):V=>{
    const u=(i%48)*tau/48,v=(j%8)*tau/8,r=.295+.024*Math.cos(v)
    return [r*Math.cos(u),r*Math.sin(u),.024*Math.sin(v)]
  }
  for(let i=0;i<48;i++){
    const paint=i===10||i===14 ? rubber : i>10&&i<14 ? white : orange
    for(let j=0;j<8;j++)
      wheel.body.quad(rim(i,j),rim(i+1,j),rim(i+1,j+1),rim(i,j+1),paint)
    if(i%8===4) {
      const x=Math.cos(i*tau/48),y=Math.sin(i*tau/48)
      wheel.rod([x*.076,y*.076,0],[x*.294,y*.294,0],.018,red,8)
      wheel.rod([x*.224,y*.224,0],[x*.288,y*.288,0],.022,orange,8)
    }
  }
  wheel.panel(0,.063,-.044,.019,.038,.011,white)
  root.add(body.mesh('HatchBulkhead',[0,0,.66]),wheel.mesh('HatchWheel',[0,1.23,.51]))
}

function trapdoor(root:Group,overhead:boolean) {
  const framePart=new Fabrication(), lid=new Fabrication()
  const w=overhead ? 1.06 : .86,d=overhead ? .94 : .84,s=overhead ? -1 : 1
  const at:V=overhead?[0,2.15,1.27]:[0,.045,1.17]
  const z=overhead ? -1.005 : -.895
  for(const j of sides){
    const x=j*(w/2+.048)
    framePart.deck(x,-s*.004,-d/2,.076,.079,d+.176,frame,.018,rubber)
    framePart.deck(x,s*.036,-d/2,.038,.006,d+.114,ink,.011)
    for(const end of [-d+.047,-.072])framePart.deck(x,s*.04,end,.038,.006,.139,yellow,.009)
    for(const offset of [-.18,-.06,.06,.18])
      framePart.deck(x,s*.04,-d/2+offset,.026,.006,.073,bevel,.007)
    if(overhead){
      // Keep the opening clear for the operator. The hinge end is carried
      // by a rear gantry with knee braces rather than a floating roof.
      framePart.panel(j*.605,-1.075,.05,.091,2.15,.105,frame,.014,ink)
      framePart.panel(j*.605,-1.082,-.006,.048,1.678,.012,bevel,.012)
      framePart.panel(j*.605,-2.069,.05,.151,.162,.17,rubber,.009)
      framePart.panel(j*.605,-1.906,-.014,.072,.105,.02,orange,.011)
      framePart.rod([j*.605,-.478,.053],[x,0,-.415],.035,bevel,8)
      framePart.rod([j*.605,-.082,-.004],[j*.605,-.082,.11],.071,ink,12,bevel)
      framePart.bolt(j*.605,-.082,-.003,-1,.033)
      framePart.deck(j*(w/2-.104),.014,-d-.037,.22,.041,.063,frame,.008)
    }
    // Free-edge handle with end stops. The mounts are outside the two
    // grip regions and the centre is clear on both sides of the bar.
    lid.deck(j*.288,s*.027,-d+.079,.081,.018,.119,frame,.014,ink)
    lid.rod([j*.288,s*.029,-d+.061],[j*.288,s*.065,z],.018,bright)
    lid.rod([j*.268,s*.065,z],[j*.302,s*.065,z],.022,rubber,10,bright)
    const c=j*w*.312
    lid.deck(c,0,-.036,.138,.058,.114,bevel,.011,frame)
    lid.rod([c-.076,0,0],[c+.076,0,0],.033,frame,12,bright)
    for(const k of sides){
      framePart.rod([c+k*.078,0,0],[c+k*.123,0,0],.035,bevel,10,frame)
      framePart.deck(c+k*.101,0,.037,.042,.049,.068,frame,.009)
    }
  }
  framePart.deck(0,0,.073,w+.019,.07,.065,frame,.012,rubber)
  if(!overhead){
    // A shadowed shaft under the lid, with a recessed front threshold so
    // the bar stays reachable. All surfaces remain above stage level.
    framePart.deck(0,-.044,-d/2,w+.022,.001,d+.037,rubber,.019,ink)
    framePart.deck(0,-.0432,-d/2,w-.067,.0009,d-.06,ink,.052)
    framePart.deck(0,-.0425,-d/2,w-.174,.0009,d-.174,well,.038)
    framePart.deck(0,-.019,-d-.044,w+.021,.049,.063,frame,.013,rubber)
  }
  lid.deck(0,0,-d/2,w,.048,d,overhead?moss:tide,.036,frame)
  for(const face of sides){
    lid.deck(0,face*.024,-d*.482,w-.111,.008,d-.23,ink,.041,rubber)
    lid.deck(0,face*.029,-d*.482,w-.152,.008,d-.277,overhead?sand:leaf,.036,bevel)
    for(let i=0;i<4;i++){
      const depth=-d*.482+(i-1.5)*.109
      lid.deck(0,face*.034,depth,w-.265,.009,.061,frame,.016,rubber)
      lid.deck(0,face*.039,depth-.011,w-.313,.005,.017,bevel,.008)
    }
    for(const j of sides){
      const x=j*(w/2-.027)
      for(const depth of [-d+.07,-d/2,-.066])
        lid.rod([x,face*.023,depth],[x,face*.031,depth],.012,frame,6,bright)
    }
    lid.deck(0,face*.026,-d+.06,.401,.008,.064,rubber,.011)
    for(let i=-2;i<=2;i++)lid.deck(.073*i,face*.031,-d+.06,.047,.005,.04,orange,.006)
  }
  lid.rod([-.27,s*.065,z],[.27,s*.065,z],.018,yellow,12)
  lid.rod([-.038,s*.065,z],[.038,s*.065,z],.019,orange,12)
  root.add(framePart.mesh(overhead?'HatchCanopy':'HatchSill',at),
    lid.mesh(overhead?'HatchOverhead':'HatchFloor',at))
}

/** The scene root stays in world space. Every animated node owns its
 * pivot, so the exported hierarchy has the exact same local transforms. */
export function createHatch(kind:HatchKind):Group {
  let template=templates.get(kind)
  if(!template) {
    template=new Group()
    template.name='HatchRig'
    if(kind==='swing') swingDoor(template)
    else if(kind==='slider') slideDoor(template)
    else if(kind==='wheel') bulkhead(template)
    else trapdoor(template,kind==='overhead')
    template.updateMatrixWorld(true)
    templates.set(kind,template)
  }
  return template.clone()
}
