import * as THREE from 'three'

// 도서관 책장 | freestanding walnut library case, readers' side toward +Z.
export const view = [.44,.255,1]

export function createProp() {
  const root=new THREE.Group()
  root.name='도서관 책장'
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), C=t=>new THREE.Color(t)
  const {sin,cos,PI}=Math
  let seed=429012
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const pick=xs=>xs[Math.floor(rnd()*xs.length)]
  function batch(name,roughness,metalness=0) {
    const m=new THREE.MeshStandardMaterial({roughness,metalness,vertexColors:true})
    m.name=name
    return {m,positions:[],colors:[],uv:[]}
  }
  const oak=batch('French polished walnut',.48)
  const recess=batch('Walnut backs and shadowed joints',.79)
  const metal=batch('Aged brass hardware and tooling',.36,.59)
  const leather=batch('Dyed leather and bookcloth',.62)
  const pages=batch('Untrimmed rag paper',.83)
  const bookmark=batch('Silk marker ribbon',.46)
  function grain() {
    if(typeof document==='undefined') return
    const c=document.createElement('canvas')
    c.width=512
    c.height=256
    const ctx=c.getContext('2d')
    ctx.fillStyle='#f8ebe0'
    ctx.fillRect(0,0,512,256)
    for(let k=0;k<180;k++) {
      const u=rnd()*512, v=rnd()*256, w=18+175*rnd()
      const h=k<30?2.3+6*rnd():.24+rnd()*1.55
      const q=rnd()*2*PI
      ctx.fillStyle=pick(['rgba(111,46,24,.14)','rgba(126,60,25,.18)','rgba(255,247,219,.35)'])
      for(const shift of [-512,0,512]) {
        if(u+shift-w>512||u+shift+w<0) continue
        ctx.beginPath()
        for(let j=0;j<33;j++){
          const t=2*PI*j/32, x=u+w*cos(t)
          const y=v+3.6*sin(x/70+v/20)+2*sin(x/28+q)+h*sin(t)
          ctx.lineTo(x+shift,y)
        }
        ctx.fill()
      }
    }
    const texture=new THREE.CanvasTexture(c)
    texture.name='Hand-brushed walnut figure'
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping
    texture.colorSpace=THREE.SRGBColorSpace
    texture.anisotropy=4
    oak.m.map=texture
    recess.m.map=texture
  }
  grain()
  const walnut=0x8d4827, bevel=0xb46733, heart=0x68321e, chocolate=0x46251d, black=0x301b19
  const brass=0xd89846, gold=0xefbe65, ox=0x835025
  function tri(b,a,d,e,c,cd=c,ce=c,grain=0) {
    for(const [p,col] of [[a,c],[d,cd],[e,ce]]) {
      b.positions.push(p.x,p.y,p.z)
      b.colors.push(col.r,col.g,col.b)
      if(grain===1) b.uv.push(p.y*.72,p.z*2.15+p.x*1.69)
      else b.uv.push(p.x*.92+p.z*.63,p.y*2.27+p.z*.78)
    }
  }
  function quad(b,a,d,e,f,c,cd=c,ce=c,cf=c,grain=0) {
    tri(b,a,d,e,c,cd,ce,grain)
    tri(b,a,e,f,c,ce,cf,grain)
  }
  // Stacked moulding profiles, with a rubbed highlight on the upper lip.
  function milled(x,z,tint,rows,b=oak,grain=0) {
    const base=C(tint)
    const rings=rows.map(([y,w,d,k,l])=>{
      const u=w/2,v=d/2
      const corners=[[u-k,-v],[-u+k,-v],[-u,-v+k],[-u,v-k],[-u+k,v],[u-k,v],[u,v-k],[u,-v+k]]
      return corners.map(([a,t])=>[V(x+a,y,z+t),base.clone().multiplyScalar(l*(.976+.047*rnd()))])
    })
    for(let j=1;j<rings.length;j++){
      const p=rings[j-1],q=rings[j]
      for(let i=0;i<8;i++){
        const k=(i+1)%8
        quad(b,p[i][0],p[k][0],q[k][0],q[i][0],p[i][1],p[k][1],q[k][1],q[i][1],grain)
      }
    }
    const last=rings.at(-1)
    for(let i=1;i<7;i++) {
      tri(b,rings[0][0][0],rings[0][i+1][0],rings[0][i][0],base.clone().multiplyScalar(.55))
      tri(b,last[0][0],last[i][0],last[i+1][0],last[0][1])
    }
  }
  function board(x,y,z,w,h,d,color,t=.007,b=oak,vertical=false) {
    t=Math.min(w*.24,h*.27,d*.28,t)
    const y0=y-h*.5,y1=y+h*.5
    milled(x,z,color,[[y0,w-2*t,d-2*t,t*.51,.61],[y0+t,w,d,t,.77],
      [y1-t,w,d,t,1.015],[y1,w-2*t,d-2*t,t*.54,1.22]],b,vertical?1:0)
  }
  function pin(x,y,z,r,b=metal,color=brass) {
    const p=(t,h,k)=>V(x+cos(t)*r*k,y+sin(t)*r*k,z+h*r)
    for(let i=0;i<10;i++) {
      const a=i*PI/5,d=(i+1)*PI/5,c=C(color)
      quad(b,p(a,0,1),p(d,0,1),p(d,.47,.86),p(a,.47,.86),c.clone().multiplyScalar(.57),c,c,c)
      tri(b,p(a,.47,.86),p(d,.47,.86),V(x,y,z+.83*r),c,c,c.clone().multiplyScalar(1.23))
    }
  }
  for(const s of [-1,1]){
    // Mortised sides and raised panels on the outside.
    board(s*.709,1.105,-.012,.119,1.94,.353,heart,.012,oak,true)
    board(s*.771,1.126,-.021,.023,1.681,.293,chocolate,.007,recess,true)
    for(const y of [.714,1.535]) {
      board(s*.787,y,-.021,.028,.769,.266,walnut,.009,oak,true)
      board(s*.798,y,-.021,.019,.715,.216,heart,.008,oak,true)
    }
    for(const z of [-.179,.137]) board(s*.777,1.089,z,.051,1.879,.057,walnut,.008,oak,true)
    for(const y of [.259,1.119,1.968]) board(s*.782,y,-.021,.047,.076,.327,bevel,.009)
    // Reeding and pilaster capitals flank the open shelves.
    board(s*.723,1.125,.191,.148,1.845,.083,walnut,.013,oak,true)
    board(s*.723,1.158,.232,.099,1.512,.022,heart,.007,oak,true)
    for(const d of [-1,1]) board(s*.723+d*.036,1.153,.244,.013,1.461,.014,bevel,.005,oak,true)
    board(s*.723,1.153,.243,.043,1.411,.013,walnut,.005,oak,true)
    milled(s*.723,.184,heart,[[.116,.174,.141,.015,.75],[.292,.174,.141,.015,1.04],
      [.319,.157,.131,.014,.84],[.345,.154,.113,.013,.78],[.363,.154,.113,.013,1]])
    board(s*.723,.365,.19,.177,.052,.145,bevel,.008)
    board(s*.723,.393,.204,.153,.017,.102,brass,.005,metal)
    milled(s*.723,.186,bevel,[[1.879,.152,.111,.01,.62],[1.9,.166,.121,.012,1.07],
      [1.918,.155,.11,.01,.92],[1.977,.187,.152,.013,.97],[2.005,.187,.152,.014,1.16]])
    board(s*.723,1.919,.19,.165,.016,.137,brass,.005,metal)
    for(const y of [.461,1.844]) pin(s*.723,y,.248,.012)
    for(const z of [-.15,.145]) {
      milled(s*.696,z,heart,[[0,.143,.136,.012,.56],[.018,.158,.146,.018,.94],
        [.053,.146,.131,.012,.82],[.085,.167,.164,.015,1.14]])
    }
  }
  milled(0,0,heart,[[.061,1.579,.43,.018,.68],[.084,1.675,.513,.021,.86],
    [.134,1.675,.513,.021,1],[.165,1.594,.464,.014,1.18],[.179,1.574,.462,.014,.85]])
  board(0,.151,0,1.667,.025,.507,bevel,.008)
  board(0,.238,0,1.472,.176,.399,black,.004,recess)
  for(let i=0;i<9;i++) {
    board((i-4)*.148,1.105,-.181,.1474,1.873,.045,i%3===1?0x4a241c:0x562c1f,.004,recess,true)
  }
  for(const y of [.231,1.134,1.98]) board(0,y,-.208,1.519,.094,.047,heart,.009)
  board(0,1.114,-.208,.072,1.782,.038,heart,.006,oak,true)
  for(const y of [.369,.769,1.169,1.569]) {
    board(0,y-.006,.019,1.326,.047,.381,heart,.005)
    board(0,y-.006,.183,1.311,.054,.052,walnut,.008)
    board(0,y+.016,.201,1.303,.015,.029,bevel,.004)
    board(0,y-.029,.188,1.312,.012,.031,chocolate,.003)
  }
  // Pair of catalogue drawers. Shallow loop pulls and empty card slots.
  for(const s of [-1,1]) {
    const x=s*.319
    board(x,.251,.196,.627,.161,.058,walnut,.01)
    board(x,.251,.227,.558,.117,.018,heart,.006)
    board(x,.251,.24,.532,.098,.016,walnut,.005)
    board(x,.266,.251,.19,.052,.014,brass,.003,metal)
    board(x,.266,.26,.169,.036,.009,ox,.002,metal)
    board(x,.266,.266,.151,.024,.004,0xe2c289,.001,pages)
    for(const d of [-1,1]) pin(x+d*.065,.23,.248,.018)
    const at=(q,r)=>{
      const a=PI*(1+q)
      const side=.008*cos(r)
      return V(x+(.065+side)*cos(a),.232+(.031+side)*sin(a),.259-.033*sin(a)+.008*sin(r))
    }
    for(let j=0;j<12;j++) for(let k=0;k<6;k++){
      const a=j/12,d=(j+1)/12, u=PI*k/3,v=PI*(k+1)/3
      quad(metal,at(a,u),at(d,u),at(d,v),at(a,v),C(brass))
    }
  }
  // An ogee cornice and a shallow curved apron over the top shelf.
  board(0,2.01,.006,1.601,.099,.409,heart,.009)
  board(0,2.016,.018,1.627,.034,.458,bevel,.007)
  milled(0,0,walnut,[[2.03,1.599,.435,.013,.55],[2.052,1.614,.446,.014,.87],
    [2.084,1.646,.485,.016,.97],[2.106,1.701,.53,.018,1.04],
    [2.136,1.713,.539,.021,1.06],[2.156,1.682,.502,.018,1.23]])
  board(0,2.085,0,1.666,.013,.505,heart,.004)
  const apron=[]
  for(let i=0;i<=32;i++) {
    const x=(i/16-1)*.674
    const y=1.979-.039*(x/.674)**2-.101*(x/.674)**8
    const row=[[y,.141,.53],[y,.207,.65],[y+.009,.223,1.16],[y+.02,.223,.91],
      [y+.026,.216,.75],[2.006,.216,1.02],[2.006,.141,.73]]
    apron.push(row.map(([y,z,v])=>[V(x,y,z),C(walnut).multiplyScalar(v)]))
  }
  for(let i=1;i<apron.length;i++) {
    const a=apron[i-1],d=apron[i]
    for(let j=0;j<a.length;j++) {
      const k=(j+1)%a.length
      quad(oak,a[j][0],d[j][0],d[k][0],a[k][0],a[j][1],d[j][1],d[k][1],a[k][1])
    }
  }

  // The text blocks, case bindings and tooled leather are separate material batches.
  const red=0x963d2a, wine=0x742337, sienna=0xb4552c, yellow=0xc08433, spruce=0x285546
  const teal=0x16706a, navy=0x203950, cobalt=0x285778, loden=0x63703e, umber=0x70402b
  function book(x,floor,width,h,depth,front,color,style=0,angle=0,ribbon=false) {
    const s=sin(angle),c=cos(angle),w=width*.5
    const y=floor+Math.abs(s)*w
    function p(u,v,q) {
      return V(x+u*c-v*s,y+u*s+v*c,front+q)
    }
    const leatherTint=C(color).multiplyScalar(.86+.18*rnd())
    const paper=C(pick([0xcbb28a,0xc7aa78,0xd8c492,0xb9a47f]))
    const gilding=C(style===3?0xc49856:gold)
    function box(b,l,r,bottom,top,back,z,col) {
      const fl=p(l,bottom,z),fr=p(r,bottom,z),tl=p(l,top,z),tr=p(r,top,z)
      const al=p(l,bottom,back),ar=p(r,bottom,back),bl=p(l,top,back),br=p(r,top,back)
      const shade=col.clone().multiplyScalar(.58),base=col.clone().multiplyScalar(.87)
      quad(b,fl,fr,tr,tl,base,base,col,col)
      quad(b,ar,al,bl,br,shade,shade,base,base)
      quad(b,al,fl,tl,bl,shade,base,col,base)
      quad(b,fr,ar,br,tr,base,shade,base,col)
      quad(b,tl,tr,br,bl,col,col,base,base)
      quad(b,al,ar,fr,fl,shade)
    }
    const boardWidth=Math.min(.0052,w*.168)
    box(pages,-w+boardWidth,w-boardWidth,.004,h-.004,-depth+.009,-.002,paper)
    for(const d of [-1,1]){
      const a=d*w,z=d*(w-boardWidth)
      box(leather,Math.min(a,z),Math.max(a,z),0,h,-depth,0,leatherTint)
      // Blind-tooling runs around the boards, visible on the open ends of groups.
      const ink=leatherTint.clone().multiplyScalar(.54)
      const light=leatherTint.clone().multiplyScalar(1.31)
      const strip=(v0,v1,q0,q1,tint,b=leather)=>{
        const u=a+d*.0006, near=d>0?q0:q1, far=d>0?q1:q0
        quad(b,p(u,v0,near),p(u,v1,near),p(u,v1,far),p(u,v0,far),tint)
      }
      strip(.011,.014,-depth+.014,-.014,ink)
      strip(h-.014,h-.011,-depth+.014,-.014,light)
      strip(.011,h-.011,-.017,-.014,ink)
      strip(.011,h-.011,-depth+.014,-depth+.017,ink)
      if(style===1||style===0) {
        for(const v of [.02,h-.023]) {
          strip(v,v+.003,-.052,-.021,gilding,metal)
          strip(v,v+.003,-depth+.021,-depth+.052,gilding,metal)
        }
        const u=a+d*.0007
        quad(leather,p(u,h*.5,-depth*.5-.027*d),p(u,h*.5+.04,-depth*.5),
          p(u,h*.5,-depth*.5+.027*d),p(u,h*.5-.04,-depth*.5),ink)
      }
    }
    for(const t of [-.51,.23,.54]) {
      const x0=w*t,v=h-.0036,tint=paper.clone().multiplyScalar(.72)
      quad(pages,p(x0,v,-.005),p(x0+.0013,v,-.005),p(x0+.0013,v,-depth+.011),p(x0,v,-depth+.011),tint)
    }
    const bow=Math.min(.017,w*.47)
    function spine(u,v,raised=0) {
      return p(w*u,v,bow*(1-u*u)+raised)
    }
    function band(y0,y1,col,mat=leather,z0=0,z1=z0,scale=1,from=-1,to=1,steps=6,lo=1) {
      const bot=col.clone().multiplyScalar(lo),top=col.clone().multiplyScalar(scale)
      for(let i=0;i<steps;i++) {
        const u=from+(to-from)*i/steps,v=from+(to-from)*(i+1)/steps
        quad(mat,spine(u,y0,z0),spine(v,y0,z0),spine(v,y1,z1),spine(u,y1,z1),bot,bot,top,top)
      }
    }
    band(0,.004,leatherTint,leather,-.001,.001,.86,-1,1,6,.58)
    band(.004,h*.3,leatherTint,leather,.001,0,.98,-1,1,6,.86)
    band(h*.3,h-.004,leatherTint,leather,0,.001,1.12,-1,1,6,.98)
    band(h-.004,h,leatherTint,leather,.001,0,.85)
    for(const d of [0,1]) {
      const v=d*h
      for(let k=0;k<6;k++){
        const a=spine(-1+k/3,v,d?0:-.001),t=spine(-1+(k+1)/3,v,d?0:-.001)
        const back=p(0,v,-.005)
        if(d) tri(leather,back,a,t,leatherTint)
        else tri(leather,back,t,a,leatherTint)
      }
    }
    for(const r of (style===2?[.14,.86]:[.095,.889])) {
      const yy=h*r
      const raised=leatherTint.clone().multiplyScalar(1.16)
      band(yy-.005,yy-.002,raised,leather,.001,.0035,1,-1,1,6,.54)
      band(yy-.002,yy+.002,style===2?raised:gilding,style===2?leather:metal,.0035)
      band(yy+.002,yy+.005,raised,leather,.0035,.001)
    }
    if(style!==2) {
      const a=h*(style===1?.53:.596),d=h*.8
      const label=C(style===1?0x482622:style===3?0xb89052:0x262932)
      band(a,d,gilding,metal,.002,.002,1,-.666,.666,4)
      band(a+.0035,d-.0035,label,leather,.003,.003,1,-.592,.592,4)
      for(const yy of [a+(d-a)*.41,a+(d-a)*.64]) {
        band(yy-.001,yy+.001,gilding,metal,.004,.004,1,-.333,.333,2)
      }
    }
    if(style===1||style===2) {
      for(const yy of [h*.23,h*.765]) band(yy-.0015,yy+.0015,gilding,metal,.002,.002)
    }
    if(style===0||style===1) {
      const m=style===1?h*.319:h*.385
      const a=spine(0,m+.014,.004),d=spine(.231,m,.004),e=spine(0,m-.014,.004),f=spine(-.231,m,.004)
      quad(metal,e,d,a,f,gilding)
    }
    if(ribbon) {
      const col=C(color===wine?0xe4b953:0xb62826), tip=col.clone().multiplyScalar(.6)
      const a=p(-.01,h-.003,-.063),d=p(.01,h-.003,-.063)
      const e=p(.009,h+.003,.027),f=p(-.011,h+.003,.027)
      quad(bookmark,f,e,d,a,col)
      const r=p(.004,h-.082,.034),l=p(-.018,h-.086,.034)
      quad(bookmark,l,r,e,f,tip,tip,col,col)
      tri(bookmark,l,p(-.02,h-.106,.034),r,col)
    }
  }
  function row(x,y,items) {
    for(const [w,h,color,style=0,ribbon=false] of items) {
      book(x+w*.5,y,w,h,.247+rnd()*.031,.13+rnd()*.047,color,style,0,ribbon)
      x+=w+.005
    }
    return x
  }
  function stack(x,y,items) {
    for(const [w,h,color,style] of items) {
      book(x+h*.5+rnd()*.015-.0075,y,w,h,.248,.142+.022*rnd(),color,style,PI*.5)
      y+=w+.001
    }
  }
  const shelves=[.392,.792,1.192,1.592]
  row(-.631,shelves[0],[[.09,.307,wine,1],[.09,.311,wine,1],[.09,.311,wine,1],
    [.095,.309,wine,1],[.072,.254,yellow,2],[.061,.266,loden,3],[.087,.286,spruce,0]])
  book(.085,shelves[0],.091,.307,.27,.148,cobalt,1,.193)
  book(.173,shelves[0],.067,.264,.249,.166,navy,2,.193)
  stack(.456,shelves[0],[[.081,.344,umber,1],[.054,.296,sienna,2],[.081,.306,teal,0]])
  stack(-.466,shelves[1],[[.066,.329,loden,2],[.081,.304,red,0],[.062,.327,navy,1],[.047,.253,yellow,2]])
  row(-.264,shelves[1],[[.064,.267,spruce,3],[.061,.245,teal,2,true],[.079,.293,sienna,1],
    [.043,.229,umber,2],[.068,.302,navy,1],[.075,.302,navy,1],[.069,.302,navy,1],
    [.068,.302,navy,1],[.052,.23,red,2]])
  book(.469,shelves[1],.077,.304,.252,.154,wine,0,.325)
  book(.559,shelves[1],.083,.279,.238,.135,yellow,2,.325)
  row(-.63,shelves[2],[[.092,.311,teal,1],[.092,.314,teal,1],[.092,.311,teal,1],[.063,.25,loden,0],
    [.048,.225,yellow,2],[.069,.283,red,0]])
  book(-.075,shelves[2],.061,.273,.247,.143,umber,2,-.208)
  book(.004,shelves[2],.077,.292,.264,.151,navy,1,-.208)
  row(.091,shelves[2],[[.053,.229,sienna,2],[.063,.25,umber,3],[.087,.314,wine,0],
    [.081,.313,wine,0],[.073,.271,cobalt,1],[.065,.266,spruce,2],[.054,.258,loden,0]])
  row(-.631,shelves[3],[[.083,.267,navy,1],[.072,.28,cobalt,2],[.066,.283,red,0]])
  book(-.302,shelves[3],.071,.277,.248,.142,yellow,2,.227)
  stack(-.036,shelves[3],[[.077,.332,spruce,1],[.061,.31,umber,2],[.053,.271,red,0]])
  row(.165,shelves[3],[[.062,.257,loden,0],[.065,.26,teal,2],[.094,.306,sienna,1],
    [.069,.284,wine,3,true],[.058,.257,navy,1],[.07,.234,umber,0]])
  for(const b of [oak,recess,metal,leather,pages,bookmark]){
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.positions,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.colors,3))
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2))
    g.computeVertexNormals()
    const ob=new THREE.Mesh(g,b.m)
    ob.name=b.m.name
    root.add(ob)
  }
  return root
}
