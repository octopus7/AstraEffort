import * as T from 'three'
import {batch,canvas,group,panel} from './kit.js'

const light=0xdadbd6,steel=0xaeb9bc,shadow=0x344653,smoke=0x506975

// North entry and the staggered south towers.
// https://www.4gamer.net/games/999/G999905/20241213076/ (last photo)
// https://www.fntimes.com/html/view.php?ud=2024052415371333847492587736_18
function nc(g,{block,post,add},{a,b,c,d,x}){
 // Dark pairs of opening lights flank the gap. Keep them behind the
 // horizontal sunshades and clear of the cantilever and its wordmark.
 for(const [u,v] of [[-263,-508],[-233,d]]){
  for(let i=1;i<15;i+=2){
   const y=9.62+2.07*i+.99
   block(0x16262f,u,y,v+.084,3.71,1.89,.15)
   block(smoke,u,y,v+.19,.105,1.88,.18)
   block(steel,u,y-.91,v+.18,3.8,.084,.31)
  }
 }
 // Horizontal panel joints across the recessed underside of the bridge.
 for(let i=0;i<7;i++)block(shadow,-261.5,39.994,d-2.4-4.16*i,50.6,.068,.12)
 for(const [l,r,z] of [[a,-260,-508],[-236,c,d]]){
  for(let i=0;i<15;i++){
   const y=9.62+2.07*i
   block(0x91a5ab,(l+r)/2,y+.051,z+.58,r-l,.083,.052)
  }
 }
 // The limestone fascia drops towards the ends of the north colonnade.
 // Leave the small raised nc on its original centreline.
 const limestone=0xd8d0bf
 block(limestone,x,7.84,b-.31,c-a,3.24,.13)
 for(const y of [7.29,8.39])block(0xa19a8d,x,y,b-.386,c-a,.024,.022)
 for(const side of [-1,1]){
  for(let i=0;i<25;i++)block(0xafa698,x+side*(1.08+i*2.19),7.84,b-.387,.025,3.23,.024)
  const u=x+side*30
  block(limestone,u,6.95,b-.28,25,1.95,.27,0,0,-side*.069)
  block(limestone,x+side*48.94,5.57,b-.28,13.06,1.35,.27)
  for(const offset of [7.18,14.41,21.77])post(light,x+side*offset,3.12,b-.74,.76,6.24,.76)
 }
 // Clear windscreen over the planted deck. Two faces share a single
 // instanced pane draw, plus a solid cap and vertical shoe joints.
 const rails=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({
  color:0x85bccc,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide,roughness:.18,forceSinglePass:true
 }),2)
 for(const [index,[l,r,v]] of [[-259.8,c,b-.22],[a,-236.2,d+.22]].entries()){
  const mid=(l+r)/2
  rails.setMatrixAt(index,new T.Matrix4().makeScale(r-l,1.19,1).setPosition(mid,10.13,v))
  block(steel,mid,10.73,v,r-l,.059,.083)
  block(shadow,mid,9.6,v,r-l,.082,.11)
  for(let i=l;i<r;i+=1.97)block(steel,i,10.16,v,.034,1.12,.042)
 }
 rails.computeBoundingSphere()
 g.add(rails)
 const crown=new T.IcosahedronGeometry(.5,1)
 for(let i=0;i<10;i++){
  const u=-256+i*5.99,v=b+1.84+.43*Math.cos(i*1.6)
  const h=1.36+.23*Math.sin(i*7.3)
  post(0x5b4939,u,10.47,v,.16,1.97,.16)
  for(const side of [-1,0,1]){
   add(crown,[0x465936,0x36553d,0x64774a][(i+side+1)%3],u+side*.87,10.74+h-.56*Math.abs(side),v,2.34,1.71*h,2.1,i,.16,-side*.42)
  }
 }
 for(let i=0;i<17;i++){
  const u=a+2+i*3
  add(crown,i%2?0x516e3e:0x3c603b,u,12.39+.28*Math.sin(i*1.9),d-1.57,3.28,2.27,2.19,i,.21,.26)
 }
 // Brushed canopy, recessed transom, double sliding doors and sidelights.
 block(steel,x,4.79,b-2.99,17.06,.44,.43)
 for(let i=-4;i<=4;i++)block(0x707c7e,x+1.92*i,4.79,b-3.21,.024,.44,.018)
 for(let i=-6;i<=6;i++)block(0x929ea0,x+1.31*i,4.551,b-1.46,.031,.029,2.86)
 for(const y of [.12,3.15,3.26])block(steel,x,y,b-.162,11.95,.118,.17)
 for(let i=-4;i<=4;i++){
  const u=x+i*1.48
  block(steel,u,1.57,b-.191,.092,3.08,.14)
  if(i%2)block(light,u,1.19,b-.307,.047,.89,.061)
 }
}

// NDC plaza elevation and the corner sign, distinct from the garden letters.
// https://zdnet.co.kr/view/?no=20160426091214
// https://www.ajupress.com/view/20260623112870942
function nexonMark(g,x,y,z){
 const tex=canvas(720,180,c=>{
  c.shadowColor='rgba(15,27,39,.85)';c.shadowBlur=4
  c.shadowOffsetX=3;c.shadowOffsetY=5
  function face(color,...points){
   c.fillStyle=color;c.beginPath()
   for(const [u,v] of points)c.lineTo(u,v)
   c.closePath();c.fill()
  }
  face('#243d73',[6,45],[90,7],[90,75],[6,106])
  face('#288abe',[6,72],[90,104],[6,146])
  face('#77b94d',[6,146],[90,104],[177,134],[105,173])
  const white='#f5f5ef'
  for(const u of [137,610]){
   face(white,[u,104],[u,14],[u+20,14],[u+76,72],[u+76,14],
    [u+99,14],[u+99,104],[u+78,104],[u+23,48],[u+23,104])
  }
  c.fillStyle=white
  c.fillRect(257,14,24,90)
  for(const v of [14,49,84])c.fillRect(257,v,v===49?90:99,20)
  face(white,[369,14],[399,14],[467,104],[437,104])
  face(white,[437,14],[467,14],[399,104],[369,104])
  c.fillRect(481,14,108,90);c.clearRect(505,34,60,50)
 })
 const sign=panel(g,tex,x,y,z,6.74,1.685,Math.PI/2)
 Object.assign(sign.material,{transparent:true,depthWrite:false,side:T.FrontSide})
}

function nexon(g,{block,post},{a,b,c,d,x}){
 const span=d-b-.63,mid=b+span/2
 // Seven office rows over a recessed transfer storey. The white outer
 // edge stops around the two-storey blue recess on the eastern return.
 const base=13.92,pitch=(42.6-base)/7
 for(let i=0;i<=7;i++){
  const y=base+pitch*i
  const reveal=i===6?13.33:0
  const height=i===0?1.03:.56
  block(light,c+.26,y,mid+reveal/2,1.01,height,span-reveal)
  block(light,x,y,b-.24,c-a+.86,height,.97)
  block(shadow,c+.52,y-height/2-.084,mid+reveal/2,.39,.18,span-reveal)
  block(shadow,x,y-height/2-.084,b-.52,c-a,.18,.39)
  if(i===7)continue
  const gap=i>=5?13.33:0
  for(const offset of [1.12,2.2,3.24]){
   block(0x889ea2,c+.36,y+offset,mid+gap/2,.073,.057,span-gap)
  }
 }
 for(let i=0;i<=27;i++){
  const s=d-.63-i*span/27
  const h=i>18?pitch*5:pitch*7
  block(steel,c+.44,base+h*.5,s,.21,h,.064)
 }
 for(let i=0;i<69;i++)block(steel,a+.7+i*1.55,28.19,b-.44,.061,28.66,.21)
 for(const y of [9.33,10.18,11.18,12.21])block(smoke,c+.032,y,mid,.13,.095,span)
 for(const y of [8.31,9.51])block(steel,c+.49,y,mid,1.19,.19,span)
 for(let i=0;i<24;i++)block(steel,c+.97,8.91,b+i*span/23,.069,1.2,.064)
 nexonMark(g,c+.91,42.28,d-5.62)

 // The sheltered drive has a ribbed dark canopy between round piers.
 // https://www.sidae.com/article/2021040518188071330
 const door=a+64
 for(const side of [-1,1])post(0xc7c6bb,door+side*5.84,4.11,d-.36,1.26,8.22,1.26)
 block(shadow,door,5.77,d+.91,16.07,.62,.51)
 for(let i=-32;i<=32;i++){
  block(0x677075,door+.246*i,5.77,d+1.187,.046,.6,.078)
  block(0x3e474a,door+.246*i,5.528,d-.77,.067,.078,3.36)
 }
 for(const y of [3.34,4.22])block(steel,door,y,d-1.79,9.36,.092,.11)
 for(let i=-3;i<=3;i++)block(steel,door+1.54*i,1.66,d-1.81,.073,3.32,.11)
 for(const u of [-708.18,-706.4,-704.62,-702.84,-701.06]){
  block(0x797c6b,u+.58,.327,-779.91,1.46,.123,.31)
 }
}

export function frontWest(parent,buildings){
 for(const building of buildings){
  const {site}=building
  if(site!=='nc'&&site!=='nexon')continue
  const g=group(parent),kit=batch(g)
  g.name='Pangyo · '+site+' facade'
  g.userData.range=site==='nc'?155:245
  if(site==='nc')nc(g,kit,building)
  else nexon(g,kit,building)
  kit.finish()
 }
}
