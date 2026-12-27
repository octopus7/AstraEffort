import * as T from 'three'
import {batch,group,panel,canvas} from './kit.js'
import {fourth,fifth} from './roofKakao.js'
import {riverGroves} from './foliage.js'

// Another Garden, 107 m² on 4F and 515 m² on 5F.
// https://www.another-garden.com/projects/?bmode=view&idx=17476729
export function terraceKakao(parent,buildings){
 if(!buildings.some(b=>b.site==='kakao'))return
 const g=group(parent)
 g.userData.range=175
 const grove=riverGroves(g)
 const {block,strip,post,add,finish}=batch(g)
 const crown=new T.IcosahedronGeometry(.5,0)
 let seed=724
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const frame=0x374449,edge=0x979b98

 // Planted borders of dark folded steel, tufted ground cover, multi-stem trees.
 function bed(x,y,z,w,d,n){
  const steps=Math.ceil(Math.max(w,d)*3)
  block(0x524d45,x,y+.211,z,w,.422,d)
  block(0x443927,x,y+.424,z,w-.08,.019,d-.08)
  for(let i=0;i<steps;i++){
   const u=x+(rand()-.5)*(w-.3),v=z+(rand()-.5)*(d-.3)
   add(crown,i%2?0x617c3e:0x768b48,u,y+.55,v,.57,.24+rand()*.37,.57,rand()*3)
   for(let j=-1;j<=1;j++)
    block(i%3?0x96ab61:0xcac588,u+.09*j,y+.66,v,.042,.37+rand()*.44,.035,rand()*3,.38*j,.19*j)
  }
  for(let i=0;i<n;i++){
   const step=(i+.5)/n-.5
   const u=x+(w>d?w*step:0),v=z+(d>w?d*step:0),H=1.46+rand()*.57
   grove.plant(u,y+.39,v,1.31+rand()*.42,H+1.42,1)
   for(let j=0;j<4;j++){
    const a=j*1.57+rand()*.4
    post(0x67543c,u+.2*Math.sin(a),y+.38+H*.5,v+.2*Math.cos(a),.065,H+.13,.062,a,.22)
   }
  }
 }
 bed(-93.81,fifth,-79.4,2,13.87,6)
 bed(-83.34,fifth,-86.64,16.3,1.33,0)
 bed(-83.34,fifth,-72.15,16.3,1.3,0)
 bed(-56.4,fourth,-89.77,12.45,.98,6)
 bed(-50.61,fourth,-93.83,.95,6.99,3)
 bed(-56.66,fourth,-96.97,11.2,.78,0)
 // Planted ledge visible above the stepped northeast bay.
 bed(-56.51,36.54,-89.93,12.46,.92,5)
 bed(-50.8,36.54,-94.07,.91,7.33,3)
 for(let i=0;i<=13;i++)block(edge,-62.94+i*.978,37.12,-89.32,.048,1.15,.043)
 block(edge,-56.58,37.68,-89.32,12.79,.06,.062)
 for(const x of [-137.84,-63.32])for(let i=0;i<=10;i++)block(edge,x,fifth+.68,-87.36+1.59*i,.047,1.05,.047)
 for(let i=0;i<74;i++){
  const x=-137.5+i
  if(x< -91.4||x> -73.7)block(edge,x,fifth+.004,-79.4,.016,.009,15.9)
  else for(const z of [-85.95,-72.85])block(edge,x,fifth+.004,z,.016,.009,2.9)
 }
 for(let i=1;i<16;i++)block(edge,-100.6,fifth+.005,-87.4+i,74.63,.01,.018)
 for(let i=0;i<9;i++){
  const x=-62.12+i*1.23,z=-93.31+Math.sin(i*.8)*.7
  block(0xbbaa89,x,fourth+.04,z,1.42,.032,1.48,-Math.cos(i*.8)*.35)
  for(let j=0;j<2;j++)block(0x938471,x+j*.41,fourth+.066,z,.36,.031,.78,.04*i)
  add(crown,0x887e65,x,fourth+.128,z+.86,.45,.33,.41,.37*i)
 }
 // Slatted teak folding chairs in small, loose clusters around wicker drums.
 const feet=[]
 function pair(x,y,z,a){
  feet.push([x,y,z,.49])
  const wood=0xa36a3c
  post(0x574237,x,y+.246,z,.63,.421,.63)
  for(let k=0;k<6;k++)post(k===5?0x826347:0x695139,x,y+.097+k*.073,z,.65,.031,.65)
  for(const side of [-1,1]){
   const yaw=a+(side<0?Math.PI:0)+rand()*.33-.16
   const c=Math.cos(yaw),s=Math.sin(yaw)
   feet.push([x-1.04*s,y,z-1.04*c,.63])
   const piece=(col,u,h,v,w,b,d,r=0)=>block(col,x+u*c+(v-1.04)*s,y+h,z-u*s+(v-1.04)*c,w,b,d,yaw,r)
   for(const u of [-.238,.238]){
    piece(wood,u,.264,0,.038,.63,.041,.79)
    piece(wood,u,.264,0,.038,.63,.041,-.79)
    piece(wood,u,.738,-.288,.036,.62,.046,-.29)
   }
   for(let j=-3;j<=3;j++){
    piece(0xc7945f,0,.475,.053*j,.504,.025,.046)
    piece(0xb78351,.064*j,.739,-.289,.042,.51,.024,-.29)
   }
   for(const k of [-1,1])piece(wood,0,.74+k*.266,-.288-k*.079,.51,.049,.04,-.29)
  }
 }
 for(const [x,z,a] of [[-89,-82,.4],[-88,-76.8,1.21],[-84.7,-79.7,1.08],[-84,-84.4,1.61],
  [-80.2,-76.67,.98],[-78.54,-82.27,-1.15],[-75.4,-79.3,.29],[-67,-74.62,1.44],[-69.76,-83.7,.34]])
  pair(x,fifth,z,a)
 for(const [x,z,a] of [[-60,-95.23,1.51],[-55.62,-95.3,1.55],[-58.66,-91.56,1.75],[-54.43,-91.04,1.18]])
  pair(x,fourth,z,a)

 // Dappled turf and contact shadows under the seat groups.
 function grass(x,y,z,width,depth){
  const tex=canvas(768,448,(c,w,h)=>{
   c.fillStyle='#77974e';c.fillRect(0,0,w,h)
   for(let i=0;i<52000;i++){
    c.fillStyle=['#18390830','#97bb4c3f','#ece4733a','#45691e33'][i%4]
    c.fillRect(w*rand(),h*rand(),1+rand(),1+rand()*3)
   }
   c.translate(w/2,h/2);c.scale(w/width,h/depth)
   for(const [a,b,t,r] of feet)if(b===y){
    const u=a-x,v=t-z,shadow=c.createRadialGradient(u,v,0,u,v,r)
    shadow.addColorStop(0,'#101d0ba6');shadow.addColorStop(.43,'#0c160b65')
    shadow.addColorStop(1,'#0a190600')
    c.fillStyle=shadow;c.fillRect(u-r,v-r,r*2,r*2)
   }
  })
  const turf=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshLambertMaterial({map:tex}))
  turf.rotation.x=-Math.PI/2;turf.position.set(x,y+.043,z);g.add(turf)
 }
 grass(-82.55,fifth,-79.4,17.7,10.2)
 grass(-56.52,fourth,-93.35,12.56,7.9)
 grove.finish()

 // East-facing atrium and dark stone frame. No bitmap logos or ads.
 // https://www.ebn.co.kr/news/articleView.html?idxno=1658342
 const z=-79.4
 block(0x356370,-62.6,7.94,z,1.89,15.86,15.96)
 for(let i=0;i<=10;i++)block(0x758d93,-61.62,8,z+(i-5)*1.583,.115,15.96,.049)
 for(let y=4.29;y<16;y+=1.92)block(0x93a4a1,-61.59,y,z,.106,.06,15.94)
 for(const u of [-4.07,4.07])block(0x82978f,-61.6,8.41,z+u,.23,14.71,.23)
 block(frame,-61.56,1.62,z,.21,3.24,15.72)
 for(let i=-6;i<=6;i++){
  const v=z+i*1.058
  block(0x28434b,-61.402,1.54,v,.11,3.08,.99)
  block(0x819699,-61.33,1.55,v-.51,.141,3.08,.052)
  block(0xc3c6c1,-61.27,1.35,v+.36,.08,.79,.048)
 }
 for(const s of [-1,1])block(0x292b2f,-61.41,1.61,z+s*7.43,.98,3.22,1.05)
 block(0x242629,-61.44,3.69,z,1.12,1.14,15.97)
 for(let k=0;k<5;k++)strip(0xffefb8,-61.42,3.111,z+(k-2)*2.8,.21,.019,.11)
 const sign=canvas(768,128,c=>{
  c.fillStyle='#242629';c.fillRect(0,0,768,128)
  c.fillStyle='#fffefa';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 100px Arial';c.fillText('KAKAO AGIT',384,68)
 })
 panel(g,sign,-60.86,3.69,z,3.96,.66,Math.PI/2)
 finish()
}
