import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const view=[.79,.59,1]

const pitch=Math.atan2(.16,.54)
export function setState(root,active){
  const desk=root.getObjectByName('Hinged reading desk')
  desk.rotation.x=active?1.03:-pitch
}

export function createProp(){
  // Portable rally platform. Approach from -Z, two steps to the 540 mm deck.
  const root=new THREE.Group(),lid=new THREE.Group()
  root.name='Trade society rally rostrum'
  lid.name='Hinged reading desk'
  lid.position.set(0,1.716,.706)
  root.add(lid)
  const PI=Math.PI, V=(...xyz)=>new THREE.Vector3(...xyz)
  const mat=(name,color,roughness=.64,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness})
  const oak=mat('Honey oak rail and nosing',0xbd733e,.46)
  const frame=mat('Oiled chestnut frame',0x874b2c,.54)
  const plank=mat('Weathered fir boards',0xaf7146,.73)
  const pale=mat('Sun worn fir',0xc48a59,.69)
  const walnut=mat('Dark walnut margins',0x67361f,.46)
  const paint=mat('Petrol blue panel paint',0x265559,.53)
  const trim=mat('Worn blue panel beads',0x4a7e78,.48)
  const iron=mat('Gunmetal hardware',0x364348,.42,.62)
  const gold=mat('Tarnished yellow brass',0xd19a45,.36,.66)
  const braid=mat('Gilt braid',0xe4ac53,.68)
  const silk=mat('Crimson union bunting',0xb62e2b,.89)
  const standard=mat('Trade society embroidered banner',0xb33228,.9)
  const woods=new Set([oak,frame,plank,pale,walnut])
  silk.side=standard.side=THREE.DoubleSide
  function drawn(w,h,draw){
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h
    draw(canvas.getContext('2d'))
    const t=new THREE.CanvasTexture(canvas)
    t.colorSpace=THREE.SRGBColorSpace
    return t
  }
  function paintEmblem(ctx){
    // Two joined hands beneath a toothed wheel. No lettering on the society cloth.
    const TAU=PI*2
    const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    const dot=(x,y,r,c)=>{
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
    }
    const path=(arr,c,border,width=8)=>{
      ctx.beginPath()
      for(const p of arr)ctx.lineTo(...p)
      if(c){ctx.closePath();ctx.fillStyle=c;ctx.fill()}
      if(border){ctx.lineWidth=width;ctx.strokeStyle=border;ctx.stroke()}
    }
    const gold='#ebad48', straw='#f5d994',ox='#781e20'
    ctx.lineJoin='round';ctx.lineCap='round'
    fill(0,0,768,1024,'#b02c26')
    for(const s of [0,1]){
      fill(s?728:0,0,40,1024,ox)
      fill(s?739:16,0,13,1024,gold)
      fill(s?712:52,0,4,1024,straw)
    }
    fill(0,55,768,8,gold)
    fill(0,934,768,13,gold)
    fill(0,958,768,6,straw)
    ctx.save();ctx.translate(384,413)
    for(let i=0;i<16;i++){
      ctx.rotate(TAU/16)
      path([[-31,186],[-26,224],[26,224],[31,186]],gold)
    }
    dot(0,0,202,gold);dot(0,0,181,ox);dot(0,0,164,'#9e2923')
    ctx.restore()
    // Cream shirt cuffs, ochre hands, dark stitches.
    path([[222,361],[285,346],[346,354],[385,335],[443,337],[493,354],[548,341],[573,437],[499,456],[420,501],[339,504],[264,441],[219,437]],gold,ox,10)
    path([[215,370],[282,352],[329,355],[366,372],[474,444],[467,464],[446,464],[441,480],[419,483],[409,501],[382,500],[371,511],[344,503],[279,452],[231,437]],straw,ox,9)
    path([[551,350],[487,355],[436,328],[382,332],[317,389],[327,405],[351,412],[400,382],[482,445],[548,427]],gold,ox,9)
    for(let i=0;i<3;i++)path([[451-i*29,426+i*18],[476-i*29,446+i*18]],null,ox,7)
    for(let j=0;j<4;j++){
      const x=270+j*26,y=440+j*17
      path([[x-7,y+4],[x+8,y-12],[x+21,y-8],[x+25,y+3],[x+5,y+23],[x-9,y+17]],gold,ox,6)
    }
    for(const s of [-1,1]){
      ctx.save();ctx.translate(384,0);ctx.scale(s,1)
      path([[95,343],[158,319],[190,436],[125,457]],straw,ox,9)
      dot(141,425,7,ox)
      ctx.restore()
    }
    // Wreath of paired leaves under the seal.
    for(const s of [-1,1]){
      ctx.save();ctx.translate(384,0);ctx.scale(s,1)
      ctx.strokeStyle=gold;ctx.lineWidth=8
      ctx.beginPath();ctx.moveTo(-32,785);ctx.bezierCurveTo(169,705,303,575,275,358);ctx.stroke()
      for(let i=0;i<9;i++){
        const a=i*.159+.115,x=275*Math.sin(a),y=395+352*Math.cos(a)
        for(const t of [-1,1]){
          ctx.save();ctx.translate(x,y);ctx.rotate(-a+t*.58)
          ctx.fillStyle=t===1?gold:straw
          ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(25,-25,58,0);ctx.quadraticCurveTo(22,22,-8,0);ctx.fill()
          ctx.restore()
        }
      }
      ctx.restore()
    }
    path([[384,761],[423,810],[384,863],[345,810]],gold)
    path([[384,781],[405,810],[384,842],[363,810]],ox)
    for(let i=0;i<768;i+=3)fill(i,0,1,1024,'#ffd6ab0b')
    for(let i=0;i<1024;i+=4)fill(0,i,768,1,'#3f141311')
  }
  if(typeof document!=='undefined'){
    const wood=drawn(1024,256,c=>{
      c.fillStyle='#f5e6d3';c.fillRect(0,0,1024,256)
      let seed=3668
      function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
      for(let i=0;i<175;i++){
        const y=random()*256
        c.beginPath()
        for(let a=0;a<=64;a++){
          const u=a*PI/32
          c.lineTo(a*16,y+5*Math.sin(u+y*.025)+3*Math.sin(3*u+y*.027)+1.3*Math.cos(6*u+y*.076))
        }
        c.strokeStyle=i%2?'#71390e21':'#fff6d533'
        c.lineWidth=.4+2*random();c.stroke()
      }
    })
    wood.wrapS=wood.wrapT=THREE.RepeatWrapping
    for(const m of woods)m.map=wood
    standard.map=drawn(768,1024,paintEmblem);standard.color.set(0xffffff)
    silk.map=drawn(512,256,c=>{
      c.fillStyle='#ae302d';c.fillRect(0,0,512,256)
      for(const [i,h,col] of [[0,16,'#781c23'],[187,69,'#8b2324'],[196,6,'#dda855'],[214,18,'#f3c167'],[242,5,'#e4ad52']]){
        c.fillStyle=col;c.fillRect(0,i,512,h)
      }
    })
    silk.color.set(0xffffff)
  }
  const batches=new Map([[root,new Map()],[lid,new Map()]])
  let target=root,serial=0
  function add(g,m,x=0,y=0,z=0){
    g.translate(x,y,z)
    const group=batches.get(target)
    if(!group.has(m))group.set(m,[])
    group.get(m).push(g.index?g.toNonIndexed():g)
  }
  function timber(x,y,z,w,h,d,m,r=.004,rot=null){
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new THREE.BoxGeometry(w,h,d)
    if(woods.has(m)){
      const {position,uv}=g.attributes,offset=serial++*.173
      for(let i=0;i<position.count;i++){
        const a=position.getX(i),b=position.getY(i),c=position.getZ(i)
        const [u,v]=w>=h&&w>=d?[a+.04*c,b+c]:h>=d?[b+.05*c,a+c]:[c+.05*a,b+a]
        uv.setXY(i,u/1.92+offset,v/.39+offset*.77)
      }
    }
    if(rot)g.applyQuaternion(rot)
    add(g,m,x,y,z)
  }
  function brace(from,to,h,d,m){
    const axis=V(...to).sub(V(...from)),mid=V(...from).lerp(V(...to),.5)
    const dir=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),axis.clone().normalize())
    timber(mid.x,mid.y,mid.z,axis.length(),h,d,m,.004,dir)
  }
  function pin(x,y,z,r,h,m,axis='z',segments=8){
    const g=new THREE.CylinderGeometry(r,r,h,segments)
    if(axis==='z')g.rotateX(PI*.5)
    if(axis==='x')g.rotateZ(PI*.5)
    add(g,m,x,y,z)
  }
  function ball(x,y,z,r,m){
    add(new THREE.SphereGeometry(r,10,6),m,x,y,z)
  }
  // Cross braced knock-down stage with visible joists and screwed decking.
  for(const s of [-1,1]){
    for(const x of [-.853,0,.853]){
      timber(x,.228,.582*s,.113,.456,.113,frame,.006)
      timber(x,.039,.582*s,.122,.078,.122,iron)
      pin(x,.057,.645*s,.014,.01,gold)
    }
    timber(0,.433,.666*s,1.92,.143,.07,frame,.006)
    timber(0,.489,.699*s,1.96,.032,.025,oak)
    timber(s*.922,.428,0,.071,.145,1.266,frame,.005)
    timber(s*.956,.485,0,.023,.028,1.304,oak)
    for(const f of [-1,1]){
      brace([0,.085,s*.59],[f*.803,.387,s*.59],.074,.065,plank)
      for(const y of [.398,.455])pin(.854*f,y,s*.705,.014,.013,iron,'z',6)
      brace([s*.858,.078,.53*f],[s*.858,.387,0],.065,.074,plank)
      for(const y of [.403,.456])pin(.96*s,y,.565*f,.014,.01,iron,'x',6)
    }
  }
  for(let i=0;i<4;i++)timber(0,.461,(i-1.5)*.335,1.82,.062,.057,frame,0)
  for(let j=0;j<12;j++){
    const x=(j-5.5)*.164
    timber(x,.515,0,.162,.05,1.445,j%3===0?pale:plank,.005)
    for(const s of [-1,1])pin(x,.54,.643*s,.006,.002,iron,'y',6)
  }
  for(const s of [-1,1]){
    // The sawtooth shoulder supports both treads without crossing the walking plane.
    const outline=[[-1.214,.005],[-1.214,.13],[-.968,.13],[-.968,.31],[-.71,.31],[-.71,.421],[-.674,.421],[-.674,.254],[-1.063,.005]]
    const shape=new THREE.Shape(outline.map(([z,y])=>new THREE.Vector2(z,y)))
    const cheek=new THREE.ExtrudeGeometry(shape,{depth:.067,bevelThickness:.005,bevelSize:.005,bevelSegments:1})
    cheek.rotateY(-PI/2)
    add(cheek,frame,.387*s+.0335,0,0)
    pin(s*.426,.073,-1.147,.014,.008,iron,'x',6)
    pin(s*.426,.244,-.896,.014,.008,iron,'x',6)
  }
  for(let i=0;i<2;i++){
    const z=-1.121+.267*i,y=.18*(i+1)
    timber(0,y-.023,z,.922,.046,.275,plank,.005)
    timber(0,y-.023,z-.139,.934,.048,.037,oak,.006)
    for(const s of [-1,1]){
      pin(.386*s,y,z,.009,.002,iron,'y',6)
    }
  }
  // Rail posts, upper caps, and brass bolt heads.
  for(const s of [-1,1]){
    timber(s*.887,1.318,.068,.073,.067,1.22,oak,.012)
    timber(s*.647,1.318,.66,.518,.067,.076,oak,.012)
    for(const [x,z] of [[s*.887,.66],[s*.887,-.526],[s*.412,.66]]){
      timber(x,.961,z,.078,.855,.078,frame,.006)
      timber(x,.602,z,.101,.119,.101,iron,.006)
      timber(x,.667,z,.104,.015,.104,gold,.003)
      pin(x,.595,z+.052,.012,.01,gold)
      pin(x+.051*s,.595,z,.012,.01,gold,'x')
      timber(x,1.359,z,.103,.034,.103,walnut,.006)
      timber(x,1.385,z,.089,.02,.089,oak)
      pin(x,1.4,z,.034,.016,gold,'y',12)
      ball(x,1.429,z,.034,oak)
    }
    timber(s*.887,.799,.062,.036,.042,1.146,frame)
    timber(s*.65,.799,.66,.476,.042,.036,frame)
  }
  // Panelled reading stand, storage well, and a real hinge axis at its front.
  timber(0,.586,.432,.827,.09,.623,walnut,.007)
  timber(0,.639,.432,.796,.034,.594,oak,.005)
  timber(0,1.034,.432,.71,.777,.51,paint,.004)
  for(const s of [-1,1]){
    timber(s*.334,1.028,.43,.079,.77,.529,frame,.005)
    for(const f of [-1,1]){
      timber(s*.355,1.031,.43+.232*f,.068,.78,.069,oak,.005)
      timber(s*.306,1.028,.17,.039,.749,.044,oak)
    }
    timber(.376*s,1.026,.43,.015,.641,.361,walnut)
    timber(.386*s,1.026,.43,.012,.604,.331,paint)
    timber(.392*s,1.026,.43,.013,.521,.279,trim)
    timber(.399*s,1.026,.43,.009,.492,.248,paint)
  }
  for(const [w,h,z,m] of [[.564,.676,.167,walnut],[.524,.64,.16,trim],[.496,.599,.152,paint]])timber(0,1.03,z,w,h,.016,m)
  timber(0,1.418,.43,.833,.056,.607,oak,.007)
  timber(0,1.477,.163,.791,.105,.045,frame)
  timber(0,1.581,.68,.787,.269,.052,frame)
  for(const s of [-1,1]){
    const shape=new THREE.Shape()
    shape.moveTo(.159,1.441);shape.lineTo(.672,1.441)
    shape.lineTo(.672,1.697);shape.lineTo(.159,1.545);shape.closePath()
    const g=new THREE.ExtrudeGeometry(shape,{depth:.041,bevelThickness:.004,bevelSize:.004,bevelSegments:1})
    g.rotateY(-PI/2)
    add(g,frame,.37*s+.0205,0,0)
    pin(.286*s,1.714,.71,.019,.114,gold,'x',12)
    timber(.286*s,1.673,.708,.086,.067,.008,gold,.002)
    pin(s*.286,1.661,.716,.009,.006,iron)
  }
  timber(0,1.454,.416,.678,.016,.46,plank)
  timber(-.137,1.496,.416,.015,.077,.45,oak)
  target=lid
  timber(0,.029,-.291,.927,.054,.644,walnut,.007)
  timber(0,.06,-.291,.907,.019,.626,oak,.006)
  timber(0,.07,-.284,.799,.01,.49,paint,.004)
  for(const s of [-1,1]){
    timber(.381*s,.075,-.284,.004,.002,.452,gold,0)
    timber(0,.075,-.284+.226*s,.766,.002,.004,gold,0)
    for(const f of [-1,1])pin(.381*f,.076,-.284+.226*s,.01,.002,gold,'y',10)
  }
  timber(0,.09,-.572,.791,.054,.031,oak,.005)
  for(const s of [-1,1])pin(s*.366,.118,-.572,.008,.003,gold,'y',8)
  target=root
  // Soft, tied swags with a doubled woven hem along the free edge.
  function fabric(fn,across,down,m){
    const pos=[],uv=[],index=[]
    for(let j=0;j<=down;j++)for(let i=0;i<=across;i++){
      const u=i/across,v=j/down
      pos.push(...fn(u,v));uv.push(u,1-v)
      if(i&&j){
        const d=j*(across+1)+i,c=d-1,b=d-across-1,a=b-1
        index.push(a,c,b,b,c,d)
      }
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,m)
  }
  for(const s of [-1,1]){
    for(const side of [false,true]){
      fabric((u,v)=>{
        const arch=4*u*(1-u)
        const y=1.29-(side?.173:.066)*arch-(.083+(side?.224:.154)*arch)*v
        const ripple=.025*arch+.015*Math.sin(PI*(v*4+.24*Math.sin(PI*u)))+.007*Math.sin(29*u)
        return side?[s*(.949+ripple),y,s*(.593-1.186*u)+.067]:[s*(.41+.48*u),y,.715+ripple]
      },side?24:14,11,silk)
    }
    for(const z of [.66,-.526]){
      pin(s*.943,1.255,z,.039,.031,gold,'x',12)
      pin(s*.961,1.255,z,.027,.012,walnut,'x',10)
      pin(s*.969,1.255,z,.017,.011,braid,'x',10)
    }
    for(const x of [.412,.887]){
      pin(s*x,1.259,.719,.041,.029,gold,'z',12)
      ball(s*x,1.259,.731,.025,braid)
    }
  }
  // Front hanging standard on a removable rod, clear of the desk hinge.
  pin(0,1.574,.789,.014,.951,gold,'x',14)
  for(const s of [-1,1]){
    pin(s*.365,1.574,.742,.013,.089,gold)
    ball(s*.482,1.574,.789,.027,gold)
    for(let i=0;i<3;i++){
      const x=s*(.068+i*.118)
      timber(x,1.546,.789,.057,.067,.033,silk,.011)
    }
  }
  const cloth=(u,v)=>{
    const a=2*u-1
    const folds=.014*Math.sin(u*PI*8+.6*v)+.008*Math.cos(u*PI*13-v)
    return [.373*a+.007*Math.sin(v*PI*2),1.548-v*(.878+.14*(1-Math.abs(a)))-.006*Math.sin(u*PI*5)*v,.809+.015*v+folds*(.65+v*.55)]
  }
  fabric(cloth,40,20,standard)
  for(let i=0;i<39;i++){
    const [x,y,z]=cloth((i+.5)/39,1)
    const g=new THREE.CylinderGeometry(.004,.007,.036+.005*Math.sin(i*6),5,1,true)
    g.rotateZ(.19*Math.sin(i*4))
    add(g,braid,x,y-.015,z)
  }
  for(const [group,items] of batches)for(const [m,parts] of items){
    const mesh=new THREE.Mesh(mergeGeometries(parts),m)
    mesh.name=m.name;group.add(mesh)
  }
  setState(root,false)
  return root
}
