import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const view = [1.18,.85,1]

export function createProp(){
  const cradle=new THREE.Group()
  cradle.name='Painted nursery rocker'
  const PI=Math.PI
  const paint=(name,color,roughness=.64,metalness=0)=>new THREE.MeshStandardMaterial({name,color,roughness,metalness})
  const blue=paint('Peacock blue milk paint',0x246773)
  const edge=paint('Deep marine edges',0x154854)
  const bright=paint('Worn blue highlights',0x529899)
  const maple=paint('Honey maple handrail',0xc27b3d,.44)
  const heartwood=paint('Stained maple runners',0x95502a,.51)
  const gild=paint('Oiled maple beads',0xe5a757,.43)
  const dowel=paint('Dark wooden pegs',0x6c3724)
  const cream=paint('Buttermilk enamel',0xf3d695,.57)
  const linen=paint('Warm linen',0xe5d4b2,.95)
  const welt=paint('Wheat coloured piping',0xb49168,.85)
  const gold=paint('Aged brass bolts',0xd8a155,.34,.68)
  const petals=paint('Vermilion flowers',0xcf5136)
  const stems=paint('Golden ochre stems',0xf0bd59)
  const quilt=paint('Patchwork cotton',0xd66c54,.91)
  const cuff=paint('Saffron blanket binding',0xd48a35,.87)
  function add(g,m,x=0,y=0,z=0){
    const o=new THREE.Mesh(g,m)
    o.position.set(x,y,z);cradle.add(o);return o
  }
  function soft(x,y,z,w,h,d,r,m){
    return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z)
  }
  function oval(x,y,z,a,b,c,m,n=10){
    const o=add(new THREE.SphereGeometry(1,n,Math.ceil(n*.64)),m,x,y,z)
    o.scale.set(a,b,c);return o
  }
  function carve(x,y,z,profile,m,n=12){
    const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),n)
    g.normalizeNormals()
    return add(g,m,x,y,z)
  }
  function strip(path,r,m,count,radial=7){
    const c=new THREE.CatmullRomCurve3(path.map(a=>new THREE.Vector3(...a)))
    return add(new THREE.TubeGeometry(c,count,r,radial),m)
  }
  function board(shape,z,thickness,bevel,m,n=7,x=0){
    return add(new THREE.ExtrudeGeometry(shape,{depth:thickness-2*bevel,curveSegments:n,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2}),m,x,0,z-thickness/2+bevel)
  }
  // The floor is tangent to both rocker arcs at their centres.
  const runner=new THREE.Shape()
  runner.moveTo(-.406,.111)
  runner.quadraticCurveTo(0,-.099,.406,.111)
  runner.bezierCurveTo(.444,.13,.419,.179,.38,.156)
  runner.quadraticCurveTo(0,-.032,-.38,.156)
  runner.bezierCurveTo(-.419,.179,-.444,.13,-.406,.111)
  runner.closePath()
  function top(x){return .067+.625*x*x}
  for(const f of [-1,1]){
    const z=f*.451
    board(runner,z,.055,.006,heartwood,16)
    const points=Array.from({length:19},(_,j)=>{const x=(j-9)*.043;return [x,top(x)-.026,z+f*.028]})
    strip(points,.0038,gild,24,6)
    for(const s of [-1,1]){
      const x=.231*s
      oval(s*.394,.132,z+.028*f,.012,.012,.004,dowel)
      oval(s*.394,.132,z+.031*f,.007,.007,.003,gild)
      carve(x,.092,z,[[.027,0],[.03,.006],[.03,.016],[.022,.021],[.019,.036],[.026,.049],[.028,.054],[.028,.083]],maple)
      carve(x,.103,z,[[.027,0],[.032,.004],[.032,.01],[.026,.012]],gild)
      soft(x,.385,z,.049,.452,.048,.007,edge)
      soft(x,.393,z+.022*f,.036,.418,.013,.004,blue)
      for(const y of [.192,.295,.582]){
        soft(x,y,z,.057,.024,.064,.004,maple)
        oval(x,y,z+f*.032,.0075,.0075,.0035,gold)
      }
      soft(x,.607,z,.055,.014,.058,.003,heartwood)
      carve(x,.61,z,[[.022,0],[.027,.008],[.027,.015],[.014,.023],[.012,.031]],maple)
      oval(x,.656,z,.028,.031,.028,gild,12)
      carve(x,.681,z,[[.012,0],[.012,.006],[.006,.012],[0,.013]],heartwood)
    }
    // A fret-sawn heart doubles as a handhold. The head is slightly higher.
    const H=f<0?.772:.701
    const outline=new THREE.Shape()
    outline.moveTo(-.219,.179)
    outline.lineTo(.219,.179);outline.lineTo(.219,.6)
    outline.bezierCurveTo(.126,.599,.144,H,0,H)
    outline.bezierCurveTo(-.144,H,-.126,.599,-.219,.6)
    outline.closePath()
    const hole=new THREE.Path()
    hole.moveTo(0,H-.093)
    hole.bezierCurveTo(-.024,H-.045,-.088,H-.078,-.054,H-.122)
    hole.bezierCurveTo(-.037,H-.142,-.015,H-.157,0,H-.172)
    hole.bezierCurveTo(.015,H-.157,.037,H-.142,.054,H-.122)
    hole.bezierCurveTo(.088,H-.078,.024,H-.045,0,H-.093)
    outline.holes=[hole]
    board(outline,z,.04,.005,blue,9)
    // Rounded cap follows the shoulders precisely on both faces.
    const crest=outline.getPoints(10).filter(v=>v.y>.58)
    strip(crest.map(v=>[v.x,v.y+.002,z]),.014,maple,32,10)
    strip(crest.map(v=>[v.x,v.y-.024,z+.02*f]),.0037,stems,28,6)
    soft(0,.201,z,.45,.05,.053,.006,edge)
    soft(0,.229,z,.448,.012,.048,.004,bright)
    soft(0,.247,z+.021*f,.429,.007,.006,.002,gild)
    // Low relief folk tulips facing outwards, painted on both end pieces.
    const face=z+.021*f,cy=.334+(H-.7)*.22
    for(const s of [-1,1]){
      const path=[[0,cy-.018],[.052,cy-.014],[.111,cy+.012],[.15,cy+.065],[.146,cy+.117]]
      strip(path.map(([x,y])=>[x*s,y,face]),.004,stems,16,6)
      for(const [x,y,angle,rad] of [[.078,.049,.71,.039],[.107,-.011,-1.23,.032],[.124,.08,.7,.03],[.168,.049,-.55,.031]]){
        const leaf=oval(x*s,cy+y,face,.011,rad,.004,cream,8)
        leaf.rotation.z=angle*s
      }
      for(let j=-1;j<=1;j++){
        oval(.146*s+j*.014,cy+.13-Math.abs(j)*.003,face+.003*f,.011,j===0?.028:.023,.005,petals,9).rotation.z=-j*.55
      }
      oval(.146*s,cy+.108,face+.005*f,.012,.01,.004,stems,8)
    }
    oval(0,cy-.016,face,.021,.021,.008,edge)
    oval(0,cy-.016,face+.004*f,.015,.015,.009,gild)
  }
  soft(0,.227,0,.438,.028,.878,.004,maple)
  soft(0,.299,0,.416,.121,.856,.035,linen)
  for(const s of [-1,1]){
    const x=s*.23
    soft(x,.25,0,.039,.122,.898,.007,blue)
    soft(x,.198,0,.046,.039,.885,.005,edge)
    soft(x,.226,0,.046,.01,.88,.003,bright)
    soft(x,.307,0,.049,.023,.874,.005,maple)
    soft(x+.02*s,.278,0,.004,.006,.853,.001,stems)
    for(let i=-2;i<=2;i++)oval(x+.019*s,.251,.182*i,.004,.007,.007,gold,8)
    const yRail=z=>.515+.065*(z/.45)**2
    const rail=Array.from({length:13},(_,i)=>{const z=(i-6)*.074;return [x,yRail(z),z]})
    strip(rail,.023,maple,24,12)
    strip(rail.map(([a,b,c])=>[a+.013*s,b-.016,c]),.005,gild,20,6)
    for(let i=-4;i<=4;i++){
      const z=i*.09,d=yRail(z)-.324
      carve(x,.315,z,[[.016,0],[.016,.015],[.01,.021],[.009,.04],[.013,d*.43],[.018,d*.5],[.017,d*.55],[.011,d*.64],[.009,d-.031],[.015,d-.023],[.015,d]],cream,10)
      carve(x,.315+.5*d,z,[[.018,0],[.019,.002],[.019,.009],[.017,.011]],gild,9)
    }
  }
  // A tucked, lightly quilted cover with a pinwheel block repeat.
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=768
    const c=canvas.getContext('2d')
    c.fillStyle='#f3d5a5';c.fillRect(0,0,512,768)
    for(let row=0;row<6;row++)for(let col=0;col<4;col++){
      const x=128*col,y=128*row
      c.save()
      c.translate(x+64,y+64)
      for(let k=0;k<4;k++){
        c.rotate(PI*.5)
        c.fillStyle=(row+col)%2?'#bd4e38':'#d59032'
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-64);c.lineTo(64,-64);c.closePath();c.fill()
      }
      c.setLineDash([4,4]);c.strokeStyle='#9f603d';c.lineWidth=1.8
      c.strokeRect(-60,-60,120,120)
      c.restore()
    }
    quilt.map=new THREE.CanvasTexture(canvas)
    quilt.map.colorSpace=THREE.SRGBColorSpace;quilt.color.set(0xffffff)
  }
  const blanket=new RoundedBoxGeometry(.431,.06,.61,5,.029)
  const {position,uv}=blanket.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const u=x/.431+.5,v=z/.61+.5
    uv.setXY(i,u,v)
    const quilting=.005*(Math.sin(u*4*PI)*Math.sin(v*6*PI))**2
    position.setY(i,y+quilting+.006*Math.sin(x*21+z*14)+.004*Math.sin(z*30-17*x))
  }
  blanket.computeVertexNormals()
  add(blanket,quilt,0,.373,.111)
  soft(0,.401,-.166,.421,.049,.055,.021,cuff).rotation.z=-.016
  soft(0,.411,-.145,.411,.039,.019,.009,linen).rotation.z=-.016
  const pillow=new RoundedBoxGeometry(.351,.094,.196,4,.045)
  const p=pillow.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    p.setY(i,y*(1-.32*(x/.175)**2-.15*(z/.098)**2)+.004*Math.cos(33*x+7*z))
  }
  pillow.computeVertexNormals()
  add(pillow,linen,0,.395,-.307).rotation.set(.16,-.036,.031)
  for(const s of [-1,1]){
    strip([[.15*s,.399,-.405],[.175*s,.395,-.382],[.18*s,.39,-.318],[.17*s,.38,-.235],[.14*s,.383,-.213]],.003,welt,12,6)
  }
  const ground=new THREE.Box3().setFromObject(cradle,true).min.y
  for(const item of cradle.children)item.position.y-=ground
  return cradle
}
