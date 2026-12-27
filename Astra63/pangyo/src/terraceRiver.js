import * as T from 'three'
import {group,batch,canvas,panel} from './kit.js'
import {riverGroves} from './foliage.js'
import {momo,chapel} from './roofRiver.js'

const pi=Math.PI
function surface(root,map,x,y,z,w,d,yaw=0,horizontal=false){
 const mat=new T.MeshStandardMaterial({map,roughness:.83,side:T.DoubleSide})
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat)
 mesh.position.set(x,y,z);mesh.rotation.set(horizontal?-pi*.5:0,yaw,0,'YXZ')
 root.add(mesh)
}
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function tileMap(lawn){
 const r=random(407)
 const map=canvas(512,512,c=>{
  if(!lawn){
   c.fillStyle='#462f22';c.fillRect(0,0,512,512)
   for(let j=0;j<24;j++){
    const x=j*512/24
    c.fillStyle='hsl(22,36%,'+(29+r()*10)+'%)';c.fillRect(x,0,20.2,512)
    for(let i=0;i<82;i++){
     c.fillStyle=i%2?'#f8cfa91f':'#180d0a22'
     c.fillRect(x+19*r(),512*r(),r(),50+r()*120)
    }
    c.fillStyle='#221c19';c.fillRect(x,0,20,1)
    for(const dx of [4,15])c.fillRect(x+dx,4,1.6,1.6)
   }
  }else{
   c.fillStyle='#508338';c.fillRect(0,0,512,512)
   for(let i=0;i<45000;i++){
    c.fillStyle=['#18350e58','#54772788','#adc74073','#9ac92e56'][i%4]
    c.fillRect(r()*512,r()*512,1+2*r(),1+4*r())
   }
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

// Marriott's terrace photos show one row of charcoal four-tops, small square
// lights and a clear wind screen. Keep the facade-side aisle open.
function cafe(root){
 const {left,right,wall,edge,tables,row}=momo
 const {block,strip,post,finish}=batch(root)
 const center=(left+right)/2,len=right-left,steel=0xb5c1ca,dark=0x24262a
 const wood=tileMap(false)
 wood.repeat.set(.96,len/3.8)
 surface(root,wood,center,.015,(edge+wall)/2,wall-edge,len,pi/2,true)
 block(0xb2bfc8,center,1.98,wall+.1,len,3.96,.19)
 block(0x677686,center,3.95,wall+.74,len,.15,1.7)
 block(0x435460,center,.085,wall-.02,len,.17,.11)
 for(let i=0;i<=27;i++){
  const x=left+.06+(len-.12)*i/27
  block(0x839199,x,2,wall-.03,.045,4,.1)
  block(steel,x-.05,2,wall-.084,.068,4,.04)
  block(0xa2afba,x,.57,edge+.063,.079,1.14,.122)
  block(0x5b6771,x,.14,edge+.065,.115,.28,.16)
 }
 block(steel,center,1.13,edge+.063,len,.091,.143)
 block(steel,center,.095,edge+.063,len,.113,.154)
 block(0x9cabb9,center,-.12,edge,len,.33,.125)
 strip(0xffba75,center,1.08,edge+.141,len-.3,.021,.028)
 // Transparent side returns and the blue glass canopy at the west door.
 const glass=new T.MeshStandardMaterial({color:0xbde3ef,transparent:true,opacity:.17,
  metalness:.29,roughness:.17,depthWrite:false,side:T.DoubleSide})
 const g=new T.PlaneGeometry()
 function pane(x,y,z,w,d,angle=0,tilt=0){
  const m=new T.Mesh(g,glass);m.scale.set(w,d,1);m.rotation.set(tilt,angle,0)
  m.position.set(x,y,z);root.add(m)
 }
 pane(center,.618,edge+.058,len-.08,1.03)
 for(const x of [left+.06,right-.06]){
  pane(x,.61,(wall+edge)/2,wall-edge,1.1,pi/2)
  block(steel,x,1.13,(wall+edge)/2,.132,.09,wall-edge)
 }
 pane(left+1.62,2.92,wall-1.16,3.24,2.32,0,-pi/2)
 for(const x of [left+.12,left+1.62,left+3.12]){
  block(steel,x,2.854,wall-1.16,.079,.087,2.32)
  block(steel,x,3.12,wall-.96,.036,.038,2.06,0,-.268)
 }
 block(0x719652,left+1.68,.034,wall-1.66,3.1,.033,2.92)
 for(const x of [left+1.63,right-1.32]){
  block(0x303e48,x,1.27,wall-.12,2.22,2.54,.074)
  for(const s of [-1,1]){
   block(0x344755,x+s*.534,1.26,wall-.171,1.02,2.4,.05)
   block(steel,x+s*.08,1.15,wall-.217,.029,.62,.064)
   for(const y of [2.14,2.3])strip(0xffcd91,x+s*.534,y,wall-.201,.85,.022,.012)
  }
  strip(0xffcd91,x,2.57,wall-.182,2.23,.039,.049)
 }
 for(const x of tables){
  block(0x474644,x,.732,row,1.39,.076,1.12)
  for(const s of [-1,1])for(const v of [-1,1]){
   block(dark,x+s*.61,.359,row+v*.487,.054,.714,.054,0,0,s*.074)
   const u=x+s*.886,z=row+v*.278
   block(0x303035,u,.447,z,.465,.065,.473)
   for(const dz of [-.197,.197]){
    block(dark,u+s*.19,.422,z+dz,.037,.823,.036,0,0,-s*.078)
    block(dark,u-s*.19,.227,z+dz,.036,.44,.035)
   }
   for(let i=0;i<5;i++)block(0x282831,u+s*(.21+i*.006),.605+i*.054,z,.043,.048,.484,0,0,-s*.117)
  }
  const light=x-1.19
  post(0x3b4144,light,.251,edge+.3,.103,.502,.103)
  strip(0xffca85,light,.681,edge+.3,.251,.383,.251)
  block(0xb3a599,light,.885,edge+.3,.258,.029,.258)
 }
 finish()
}

function stoneMap(){
 const r=random(339)
 const map=canvas(768,768,c=>{
  c.fillStyle='#b39465';c.fillRect(0,0,768,768)
  for(let row=0;row<8;row++)for(let i=-1;i<4;i++){
   c.fillStyle='hsl('+(36+r()*3)+',46%,'+(62+r()*6)+'%)'
   c.fillRect(i*192+(row%2)*96,row*96,191,95)
  }
  for(let i=0;i<41500;i++){
   c.fillStyle=i%2?'#59372321':'#ffe4ae3c';c.fillRect(768*r(),768*r(),r()*3,r()*2)
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return map
}

function courtyard(root){
 const {block,strip,post,add,finish}=batch(root)
 const {x,front,porch,west,east,back,end,path,hedge}=chapel
 const honey=0xcaa36f,cream=0xe1c18c,shadow=0x725535,bronze=0x342c21
 const base=stoneMap(),trees=riverGroves(root),r=random(73)
 function wall(x,z,w,h,angle=0){
  const map=base.clone();map.repeat.set(w/5.4,h/5.4);map.needsUpdate=true
  surface(root,map,x,h*.5,z,w,h,angle)
 }
 wall(x,front+.027,east-west,6.38)
 wall(west-.028,(front-646.51)/2,3.33,6.38,-pi/2)
 wall(west+1.84,(-646.51+end)/2,-646.51-end,6.38,-pi/2)
 wall((-20.86+west)/2,end+.024,west+20.86,5.91)
 const grass=tileMap(true)
 grass.repeat.set(3.66,8.1)
 surface(root,grass,-6.15,.057,-645.04,27.48,35.65,0,true)
 // Understated stepping stones connect the two buildings.
 for(let i=0;i<58;i++){
  const z=-661.65+i*.59
  block([0x848785,0x90918c,0x787e7e][i%3],path+(r()-.5)*.035,.058,z,1.02,.065,.389,(r()-.5)*.038)
 }
 // Projecting roof, carved frieze and repeating dentils on three exposed faces.
 const scroll=canvas(256,128,c=>{
  c.fillStyle='#c49e6d';c.fillRect(0,0,256,128)
  for(const tint of ['#8a653c','#f6d6a2']){
   c.strokeStyle=tint;c.lineWidth=5;c.translate(0,-2)
   for(const s of [-1,1]){
    c.save();c.translate(128,92);c.scale(s,1)
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(58,9,56,-60,94,-56)
    c.bezierCurveTo(132,-52,118,-8,92,-15);c.bezierCurveTo(76,-19,91,-39,99,-30);c.stroke()
    c.beginPath();c.moveTo(6,-2);c.quadraticCurveTo(6,-68,46,-67);c.quadraticCurveTo(42,-34,6,-2);c.stroke()
    c.restore()
   }
  }
 })
 scroll.wrapS=T.RepeatWrapping
 function cornice(cx,z,w,height,westFacing=false){
  const yaw=westFacing?-pi/2:0
  function beam(color,y,out,width,h,d,side=0){
   block(color,cx+(westFacing?-out:side),height+y,z+(westFacing?side:out),width,h,d,yaw)
  }
  beam(honey,-.74,0,w,1.42,.48)
  beam(shadow,-1.33,.22,w+.06,.065,.17)
  beam(cream,-1.39,.14,w+.11,.082,.35)
  beam(cream,-.74,.22,w+.09,.07,.19)
  beam(shadow,-.28,.25,w+.29,.12,.27)
  beam(cream,-.12,.25,w+.46,.18,.52)
  beam(0x9d885d,-.025,.25,w+.56,.057,.63)
  for(let i=.19;i<w;i+=.38)beam(cream,-.44,.27,.115,.23,.17,i-w*.5)
  const map=scroll.clone();map.repeat.x=Math.ceil(w/1.1);map.needsUpdate=true
  surface(root,map,cx-(westFacing?.251:0),height-1.046,z+(westFacing?0:.251),w,.488,yaw)
 }
 cornice(x,front+.11,13.6,7.16)
 cornice(x,porch+.1,7.2,7.16)
 cornice(x-3.47,(front+porch)/2,porch-front,7.16,true)
 cornice(west+.08,(back+front)/2,front-back,7.16,true)
 cornice((-20.86+west)/2,end,15.42,6.03)
 block(0xb69967,x,6.4,(porch+front)/2,7.1,1.41,porch-front)
 block(0xc2a672,west+.87,6.41,(front+back)/2,1.84,1.48,front-back)
 block(0xbd9c6a,west+.77,.257,(front+back)/2,1.87,.514,front-back)
 function column(u,v,y,top,r){
  const h=top-y
  post(honey,u,(top+y)/2,v,r,h,r)
  for(let i=0;i<14;i++){
   const a=i*pi/7
   post(0xdaba83,u+Math.cos(a)*r*.453,(top+y)/2,v+Math.sin(a)*r*.453,r*.123,h-.44,r*.123)
  }
  for(const [b,w,d] of [[.09,1.31,.18],[.21,1.16,.083],[h-.29,1.11,.095],[h-.18,1.26,.17]]){
   post(cream,u,y+b,v,r*w,d,r*w)
  }
  block(honey,u,top-.06,v,r*1.32,.12,r*1.32)
 }
 for(const s of [-1,1])column(x+2.9*s,porch-.61,.56,5.82,.72)
 for(let i=0;i<5;i++)column(west+.542,-648.12-i*3.12,.514,5.82,.77)
 for(const u of [-17.9,-7.3])column(u,end+1,.046,4.69,.55)

 // Paneled walnut doors on a low stair plinth and carved balustrades.
 const red=0x552219
 block(0x381f17,x,2.639,front+.071,2.86,4.17,.13)
 block(honey,x,.28,(front+porch)/2,7.16,.56,porch-front+.26)
 for(let j=0;j<4;j++){
  const z=porch+.94-j*.31,y=.14*(j+1)
  block(honey,x,y*.5,z,5.19,y,.314)
  block(cream,x,y-.017,z+.124,5.22,.039,.121)
 }
 for(const s of [-1,1]){
  const u=x+.652*s
  block(red,u,2.594,front+.16,1.282,4.014,.073)
  for(const [y,h] of [[1.39,1.27],[2.69,.95],[3.89,1.08]]){
   block(0x361a13,u,y,front+.216,1.028,h,.074)
   block(0x643126,u,y,front+.266,.912,h-.12,.047)
  }
  post(0xba9054,x+.112*s,2.04,front+.337,.045,.61,.045)
  const cx=x+s*4.37
  block(honey,cx,.281,porch-.088,3.25,.562,.65)
  block(cream,cx,1.231,porch-.088,3.25,.124,.42)
  for(let i=-3;i<4;i++){
   const u=cx+i*.426
   block(honey,u,.623,porch-.088,.23,.139,.23)
   post(honey,u,.904,porch-.088,.117,.581,.117)
   for(const y of [.75,1.098])post(cream,u,y,porch-.088,.195,.116,.195)
  }
  block(honey,x+s*5.98,.615,porch-.09,.57,1.23,.69)
  block(cream,x+s*5.98,1.278,porch-.09,.66,.11,.73)
  for(const side of [-1,1])block(honey,x+s*4.94+side*.706,3.13,front+.081,.053,2.67,.068)
  for(const y of [1.8,4.46])block(cream,x+s*4.94,y,front+.081,1.46,.055,.064)
 }
 function lantern(x,z,y){
  post(bronze,x,y,z,.171,.597,.171)
  strip(0xffcc91,x,y,z,.246,.433,.246)
  for(const d of [-1,1]){
   post(bronze,x,y+.244*d,z,.335,.074,.335)
   for(const s of [-1,1])block(bronze,x+d*.126,y,z+s*.126,.021,.433,.021)
  }
 }
 for(const u of [x-4.94,x+4.94])lantern(u,front+.257,4.92)
 lantern(west-.247,-645.08,4.91)
 // Covered rear doorway, arched fanlight and a folded canvas canopy.
 const door=canvas(256,512,c=>{
  c.fillStyle='#b99667';c.fillRect(0,0,256,512)
  for(const [inset,col] of [[7,'#edcc92'],[16,'#30241c'],[21,'#aa946f'],[30,'#22333a']]){
   c.fillStyle=col;c.beginPath();c.arc(128,132,128-inset,pi,2*pi)
   c.lineTo(256-inset,512);c.lineTo(inset,512);c.fill()
  }
  c.fillStyle='#bba575';c.fillRect(123,144,10,368);c.fillRect(25,141,206,10)
 })
 surface(root,door,-13.31,1.61,end+.06,1.67,3.22)
 block(0xceb79b,-12.6,3.74,end+1,11.54,.122,2.36)
 for(let j=0;j<7;j++)block(j%2?0x978276:0xb49e8a,-12.6,3.71-.072*j,end+2.12,11.56,.065,.18)
 for(const u of [-15.53,-10.84])lantern(u,end+.26,2.39)
 // White stone grilles facing the avenue with a warm brown perforated screen.
 const frame=0xd1cfc5
 for(let i=0;i<10;i++){
  const z=end+3.04*i
  block(frame,-20.48,2.8,z,.56,5.62,.39)
  for(let j=0;j<7;j++)block(0x78634b,-20.72,2.72,z+.27+j*.41,.17,4.86,.156)
  for(let j=0;j<10;j++)block(0x8b7965,-20.76,.38+j*.504,z+1.52,.24,.128,3.04)
 }
 for(const y of [.31,3.69,5.51])block(frame,-20.58,y,-647.54,.6,.47,30.83)
 for(let i=0;i<32;i++){
  const z=end+.61+i*.951
  trees.plant(hedge,.48,z,.642,.64+r()*.2)
  trees.plant(hedge-.122,.47,z,.684,1.69+.57*r())
 }
 for(let j=0;j<5;j++){
  const z=-658.94+j*5.8
  post(bronze,hedge+1.05,.298,z,.052,.596,.052)
  lantern(hedge+1.05,z,.773)
 }
 // The canopy and flower sprays flank the rear doorway. Low planting leaves
 // the central aisle clear even when the camera runs through the garden.
 const cone=new T.ConeGeometry(.5,1,8)
 const blooms=new T.IcosahedronGeometry(.5,0)
 const ux=-16.38,uz=-660.2
 post(0x545659,ux,1.15,uz,.056,2.3,.056)
 post(bronze,ux,.127,uz,.49,.191,.49)
 add(cone,0x13666b,ux,2.458,uz,2.72,.616,2.72)
 post(0x14575a,ux,2.15,uz,2.64,.161,2.64)
 for(const [u,v] of [[-9.46,-661.71],[-16.98,-661.91]]){
  block(0x9f8766,u,.317,v,1.46,.583,.813)
  trees.plant(u,.53,v,1.035,1.54)
  for(let i=0;i<42;i++){
   const a=i*2.4,k=.81*Math.sqrt(r())
   add(blooms,[0xf5e3d4,0xfff4df,0xecdddd,0xd1adbf][i%4],u+Math.cos(a)*k,1.645+.26*r()-.32*k,
    v+Math.sin(a)*k*.79,.197,.21,.224,a)
  }
 }
 trees.finish();finish()
}

// Signs are mounted as individual letters on glass or open brickwork.
function letters(root,map,x,y,z,w,h,yaw=0){
 const face=panel(root,map,x,y,z,w,h,yaw)
 Object.assign(face.material,{transparent:true,depthWrite:false,side:T.FrontSide})
}
function squareFront(root,{c,d,h}){
 const {block,post,strip,finish}=batch(root)
 // The short end in W Square's parking photograph carries both the high
 // Korean name and the blue vertical wedding marker, above a louvred grille.
 const name=canvas(1024,148,ctx=>{
  ctx.shadowColor='#302223';ctx.shadowBlur=5;ctx.shadowOffsetY=5
  ctx.font='bold 136px Georgia,serif';ctx.fillStyle='#c11937'
  ctx.fillText('W',8,122,143)
  ctx.font='bold 118px "Malgun Gothic",sans-serif'
  ctx.fillStyle='#fff8ee';ctx.fillText('스퀘어',162,119,378)
  ctx.fillStyle='#941434';ctx.fillRect(543,13,466,119)
  ctx.fillStyle='#fff8ee';ctx.fillText('컨벤션',588,116,382)
 })
 letters(root,name,-10.28,h-2.74,d+.16,11.96,1.91)
 const banner=canvas(192,768,ctx=>{
  ctx.fillStyle='#f5f3f0';ctx.fillRect(0,0,192,768)
  ctx.textAlign='center';ctx.fillStyle='#bc1336';ctx.font='bold 114px Georgia,serif'
  ctx.fillText('W',96,127)
  ctx.fillStyle='#254679';ctx.font='bold 185px "Malgun Gothic",sans-serif'
  ctx.fillText('웨',96,391,170);ctx.fillText('딩',96,653,170)
 })
 block(0xb7b9b7,-19.44,16.23,d+.095,2.52,10.07,.18)
 letters(root,banner,-19.44,16.23,d+.194,2.45,9.97)
 const x=c-8.21
 block(0x272c2c,x,7.39,d+.067,10.8,3.5,.12)
 for(let i=0;i<15;i++)block(0x8d8f86,x,5.8+i*.229,d+.162,10.87,.076,.28,0,.19)
 for(let i=0;i<=6;i++)block(0x505652,x-5.43+i*1.81,7.4,d+.21,.11,3.6,.11)
 for(const u of [c-.89,c-5.17,c-9.45])post(0xc3c8c5,u,2.48,d-.72,.79,4.96,.79)
 // Seen obliquely in the same photograph, the tall entrance reveal has
 // a much finer perforated screen than the surrounding brown brick courses.
 const bay=d-16,stone=0xc4c6be
 const holes=canvas(128,128,ctx=>{
  ctx.fillStyle='#b7baba';ctx.fillRect(0,0,128,128)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*32+4,y=j*32+5
   ctx.fillStyle='#e5e6e2';ctx.fillRect(x,y,24,24)
   ctx.fillStyle='#7e8487';ctx.fillRect(x,y,24,21)
   ctx.fillStyle='#42494e';ctx.fillRect(x+3,y,18,17)
  }
 })
 holes.wrapS=holes.wrapT=T.RepeatWrapping;holes.repeat.set(12,17)
 surface(root,holes,c+.066,12.69,bay,8.16,11.38,pi/2)
 for(const s of [-1,1])block(stone,c+.55,11.89,bay+s*4.18,1.13,13.69,.28)
 block(stone,c+.55,18.59,bay,1.13,.31,8.64)
 block(0x586d79,c+.052,5.84,bay,.096,2.34,8.15)
 for(let i=-4;i<=4;i++)block(stone,c+.143,5.86,bay+i*.992,.106,2.42,.058)
 block(0x2d363c,c+1.13,5.08,bay,2.44,.32,11.62)
 strip(0xffd59c,c+2.22,4.90,bay,.071,.055,11.43)
 finish()
}

// New gold wordmark on the river facade. The second, station-facing location
// and the split glass curtain wall are visible in Junglim's exterior views.
function hotelFront(root,{a,b,c,d,x,h}){
 const {block,strip,finish}=batch(root)
 const logo=canvas(1024,252,ctx=>{
  ctx.shadowColor='#100f0c';ctx.shadowBlur=6;ctx.shadowOffsetX=4;ctx.shadowOffsetY=6
  ctx.fillStyle='#f6d68b';ctx.font='600 160px Arial,sans-serif'
  ctx.textAlign='center'
  for(const [i,glyph] of [...'COURTYARD'].entries())ctx.fillText(glyph,66+i*111,145,103)
  ctx.font='bold 46px Arial,sans-serif';ctx.textAlign='right'
  ctx.fillText('BY  M A R R I O T T',1005,218,394)
 })
 letters(root,logo,a+8.39,h-2.93,b+.88,15.13,3.77,pi)
 letters(root,logo,c-8.39,h-2.93,d+2.29,15.13,3.77)
 const steel=0x8796a0,deep=0x2a3844
 // The curved return is sampled in the same strips as the glass mesh.
 const bend=y=>2.4*T.MathUtils.smoothstep(y,29,36)
 const cuts=Math.ceil(h/1.48)
 const low=d-.39
 for(let i=0;i<=34;i++){
  const u=a+(c-a)*i/34
  const fin=(y0,y1,z0,z1)=>{
   block(steel,u,(y0+y1)/2,(z0+z1)*.5+.051,.083,Math.hypot(y1-y0,z1-z0),.146,0,
    Math.atan2(z1-z0,y1-y0))
  }
  if(u<c-23)fin(5.18,h,low,low)
  else{
   const t0=Math.floor(29*cuts/h),t1=Math.ceil(36*cuts/h)
   fin(5.18,h*t0/cuts,low,low)
   for(let t=t0;t<t1;t++){
    const y0=h*t/cuts,y1=h*(t+1)/cuts
    fin(y0,y1,low+bend(y0),low+bend(y1))
   }
   fin(h*t1/cuts,h,low+2.4,low+2.4)
  }
 }
 for(const side of [c-23,c]){
  for(let i=0;i<cuts;i++){
   const y=(i+.5)*h/cuts,dz=bend(y)
   if(dz>.005)block(steel,side,y,low+dz/2,.117,h/cuts+.01,dz)
  }
 }
 for(const [u,v,w] of [[x,d-.32,c-a],[c-11.5,d+2.08,23],[x,b+1.1,c-a],[c-6.5,b-2.18,13]]){
  block(deep,u,h-.79,v,w,.13,.16)
  block(steel,u,h-.25,v,w,.09,.17)
 }
 // Recessed central mechanical grille between the mirrored east wings.
 const mid=b+15.79
 block(0x17202a,c+.047,34.83,mid,.102,58.9,4.94)
 for(let i=0;i<15;i++){
  const y=6.15+i*3.92
  block(steel,c+.153,y,mid,.156,.32,4.91)
  for(let j=1;j<8;j++)block(0x34404b,c+.121,y+.48*j,mid,.106,.097,4.89)
 }
 for(let i=-7;i<=10;i++){
  if(Math.abs(i)<2)continue
  block(steel,c+.066,35,mid+1.79*i,.104,58.94,.068)
 }
 // Warm linear uplights above the two-storey podium.
 for(let i=0;i<34;i++){
  const u=a+(c-a)*(i+.5)/34
  block(deep,u,13.46,b-1.74,.24,.22,.28)
  strip(0xffc787,u,13.569,b-1.69,.164,.048,.16)
 }
 for(const [u,v] of [[a+.22,b+.91],[c-.22,b-2.21],[c-.22,d+2.12]]){
  block(deep,u,h+.21,v,.24,.43,.24)
  strip(0xfd3c32,u,h+.49,v,.225,.19,.225)
 }
 finish()
}

export function terraceRiver(parent,buildings){
 const lights=[]
 for(const building of buildings){
  const {site,h}=building
  if(site!=='hotel'&&site!=='square')continue
  const facade=group(parent)
  facade.userData.range=400
  facade.name=site==='hotel'?'Courtyard · glass fins and letters':'W Square · wedding signs'
  if(site==='hotel')hotelFront(facade,building)
  else squareFront(facade,building)
  const root=group(parent,0,site==='hotel'?momo.level:h,0)
  root.userData.range=230
  root.name=site==='hotel'?'MoMo Café terrace':'Chapel garden'
  if(site==='hotel'){
   cafe(root)
   for(const x of momo.tables)lights.push([x-1.19,momo.level+.77,momo.edge+.47,3.4,3.2])
  }else{
   courtyard(root)
   for(const x of [-1.44,4.36])lights.push([x,h+3.8,-640.2,27,6.5])
  }
 }
 return lights
}
