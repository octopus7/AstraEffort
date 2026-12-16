import * as T from 'three'
import {batch,canvas,group,panel,lettering} from './kit.js'
import {members} from './bridges.js'

// Match facade.js. The glass joins the common city draw, while relief and
// lettering are grouped by building for independent frustum culling.
export const officeStyles={neowiz:5,nexon:6,nc:7,wemade:9,wemix:9,hancom:9,dtc:9,smile:12,smileSouth:12,
 annex:12,idis:12,square:13,hotel:14,restaurants:13,pangyoTower:13,skOffice:13,
 terrace:13,terraceTop:13,carwash:13,westGlass:14}
const N=Math.PI,W=-N/2,E=N/2
const silver=0xc3cbd0,pale=0xdddeda,ink=0x24313c,metal=0x677985,cream=0xd6cbb6

// Transparent channel letters. Fitted in the local plane of the glass or stone.
function mark(g,label,x,y,z,w,h,yaw=0,fill='#f4f6ee',weight=800){
 const tex=canvas(Math.max(256,Math.round(160*w/h)),160,(c,u)=>{
  c.fillStyle=fill
  if(label==='nc'){
   c.scale(u/330,1)
   c.beginPath()
   for(const [i,j] of [[6,148],[6,12],[120,12],[155,47],[155,148],[106,148],[106,54],[55,54],[55,148]])c.lineTo(i,j)
   c.fill();c.beginPath()
   for(const [i,j] of [[324,12],[324,54],[222,54],[222,106],[324,106],[324,148],[205,148],[172,115],[172,45],[205,12]])c.lineTo(i,j)
   c.fill()
   return
  }
  const neo=label==='NEOWIZ'
  const badge=label==='WEMIX',hancom=label==='HANCOM'
  const left=neo||badge?167:hancom?66:9
  if(badge){
   c.lineWidth=10;c.strokeStyle=fill
   c.beginPath();c.arc(80,80,66,0,2*N);c.stroke()
   for(const [i,h] of [24,43,29,47,29,43,24].entries())c.fillRect(33+14*i,80-h,9,2*h)
  }
  if(hancom){
   c.fillStyle='#ff854b'
   c.beginPath();c.arc(31,41,23,0,2*N);c.fill()
   c.fillStyle=fill
  }
  c.font=weight+' 170px Arial, "Malgun Gothic", sans-serif'
  const size=c.measureText(label)
  if(neo){
   // The angular wordmark shares the same compact block proportions
   // as the built-up letters above the stone window bays.
   c.save();c.translate(left,25);c.scale((u-left-12)/933,1)
   c.lineWidth=26;c.strokeStyle=fill;c.lineJoin='miter'
   for(const path of [
    [14,108,14,14,134,96,134,2],[309,15,177,15,177,95,309,95],[177,55,288,55],
    [348,15,475,15,475,95,348,95,348,15],[348,15,395,15],
    [499,2,547,96,600,18,654,96,699,2],[731,2,731,108],[769,15,899,15,784,95,924,95]
   ]){
    c.beginPath()
    for(let i=0;i<path.length;i+=2)c.lineTo(path[i],path[i+1])
    c.stroke()
   }
   c.restore()
  }else{
   c.save();c.translate(left,143)
   c.scale((u-left-9)/size.width,127/(size.actualBoundingBoxAscent||124))
   c.fillText(label,0,0);c.restore()
  }
  if(neo){
   c.fillStyle='#eb572c';c.beginPath();c.arc(81,80,75,0,2*N);c.fill()
   c.fillStyle='#ffdd9d';c.beginPath();c.arc(81,80,16,0,2*N);c.fill()
   for(let j=0;j<8;j++){
    c.save();c.translate(81,80);c.rotate(j*N/4)
    c.fillRect(-4,12,8,28);c.beginPath();c.arc(0,43,11,0,2*N);c.fill();c.restore()
   }
  }
 })
 const mesh=panel(g,tex,x,y,z,w,h,yaw)
 Object.assign(mesh.material,{transparent:true,depthWrite:false,side:T.FrontSide})
 return mesh
}

export function landmark(scene,wall,entries,id,a,b,c,d,h,footprint){
 const g=group(scene),kit=batch(g)
 g.name='Pangyo · '+id
 const {block,strip,post}=kit
 function slab(col,l,t,r,bottom,y,dy){
  block(col,(l+r)/2,y,(t+bottom)/2,r-l,dy,bottom-t)
 }
 function glass(l,t,r,s,base,top,style=.4){
  wall(l,s,r,s,top,style,base)
  wall(r,s,r,t,top,style,base)
  wall(r,t,l,t,top,style,base)
  wall(l,t,l,s,top,style,base)
  slab(metal,l,t,r,s,top-.14,.28)
 }
 function portico(x,z,y,w,yaw=0){
  const point=(u,h,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,h,z+Math.cos(yaw)*v-Math.sin(yaw)*u]
  block(ink,...point(0,y,1.33),w,.39,3.27,yaw)
  block(silver,...point(0,y+.11,2.98),w+.06,.2,.08,yaw)
  strip(0xffde9e,...point(0,y-.21,2.76),w-.25,.043,.093,yaw)
  for(let i=-4;i<=4;i++)block(metal,...point(i*.118*w,y/2,.08),.095,y,.19,yaw)
  for(const i of [-1,1])block(pale,...point(i*.17,1.3,.23),.064,1.07,.056,yaw)
  const [u,,v]=point(0,0,1.6)
  entries.push([u,v])
 }
 const x=(a+c)/2,z=(b+d)/2
 switch(id){
 case 'nc':{
  // The recessed west wing, east wing and occupied top span share a
  // horizontal brise-soleil. The teeth stop at each outside corner.
  const high=50.9,low=9.5,bridge=40.55,step=2.07
  glass(a+.2,b+.2,c-.2,d-.2,0,low,.23)
  slab(cream,a-.22,b-.24,c+.21,d+.24,7.85,3.25)
  for(let i=a+1;i<c;i+=2.15){
   block(0x8c8b81,i,7.87,d+.251,.033,3.25,.025)
   block(0x8c8b81,i,7.87,b-.251,.033,3.25,.025)
  }
  for(const edge of [b-.27,d+.27])block(pale,x,9.47,edge,c-a,.26,.35)
  for(const edge of [b-.09,d+.09])for(let i=a+2;i<c;i+=7.35){
   if(Math.abs(i-x)>8)block(0xb2ae9f,i,3.05,edge,2.8,6.1,1.15)
  }
  portico(x,d-.18,4.76,18);portico(x,b+.18,4.76,17,N)
  mark(g,'nc',x,7.75,b-.32,3.8,1.9,N,'#253549')
  const wing=(l,t,r,s,base,top)=>{
   glass(l,t,r,s,base,top,.29)
   for(let y=base+.12;y<top;y+=step){
    for(const f of [t-.23,s+.23])block(0x405b65,(l+r)/2,y,f,r-l+.75,.178,.66)
    for(const f of [l-.22,r+.22])block(0x405b65,f,y,(t+s)/2,.65,.178,s-t)
    for(let i=l+1;i<r;i+=2){
     for(const f of [t-.55,s+.55])block(silver,i,y-.092,f,.56,.362,.25)
    }
    for(let i=t+1;i<s;i+=2)for(const f of [l-.55,r+.55])block(silver,f,y-.092,i,.25,.362,.56)
   }
  }
  wing(a,b,-260,-508,low,bridge)
  wing(-236,-527,c,d,low,bridge)
  wing(a,b,-209,-508,bridge,high)
  wing(-287,-507.98,c,d,bridge,high)
  slab(pale,a-.25,b-.35,-209,-508,high,.5)
  slab(pale,-287,-508,c+.23,d+.3,high,.5)
  slab(ink,-287,-527,-236,d,bridge-.23,.43)
  for(let i=-286;i< -236;i+=1.55)block(metal,i,bridge-.47,-512,.23,.18,29)
  for(const v of [-504,-520])strip(0xf4c983,-261,bridge-.53,v,49,.068,.095)
  for(let i=a+2;i< -251;i+=3){
   post(0x524332,i,10.36,d-1.55,.138,1.95,.138)
   for(const j of [-1,0,1])post(0x375336,i+.41*j,11.83-.43*Math.abs(j),d-1.56,1.76,1.94,1.76)
  }
  mark(g,'nc',c-4.69,48.84,d+.74,4.9,2.52)
  break
 }
 case 'neowiz':{
  const top=42,base=8.88
  glass(a+.64,b+.64,c-.64,d-.64,0,top,.19)
  function front(u,v,yaw,len){
   function bay(col,t,y,width,height,depth,off=0){
    block(col,u+Math.cos(yaw)*t+Math.sin(yaw)*off,y,v-Math.sin(yaw)*t+Math.cos(yaw)*off,width,height,depth,yaw)
   }
   const n=Math.round(len/2.21),step=len/n
   for(let i=0;i<=n;i++){
    const shade=[0xc4beb2,0xcdc9bf,0xbebdb7,0xcac6bd][i%4]
    const w=i===0||i===n?.72:1.48
    const t=i*step+(i===0?.32:i===n?-.32:0)
    bay(shade,t,(top+base)/2,w,top-base,.78,-.29)
    bay(0x887e74,t-w*.45,(top+base)/2,.05,top-base,.5,-.23)
    if(i%2===0||i===n)bay(0xc8c5bf,t,base/2,1.17,base,1.52,-.49)
   }
   for(let i=0;i<4;i++){
    const mid=base+i*7.67
    bay(0xbebbb3,len/2,mid+.52,len+.09,1.04,.81,-.26)
    bay(0x8f8b82,len/2,mid+1.05,len,.08,.95,-.3)
    for(let j=1;j<=4;j++)bay(0x989690,len/2,mid+1.53*j,len,.03,.051,.103)
   }
   bay(0xc6c2b9,len/2,top-1.28,len+.05,2.63,.84,-.25)
   bay(0x858788,len/2,top,len+.28,.19,1.25,-.28)
   bay(ink,len/2,base-.24,len,.47,.96,-.57)
  }
  front(a,d,0,c-a);front(a,b,W,d-b);front(c,d,E,d-b);front(c,b,N,c-a)
  portico(x,d-.62,4.63,13)
  // Stand the letters a little proud of the stone coping. No backing board.
  mark(g,'NEOWIZ',a+7.07,40.69,d+.27,11.81,2.31)
  mark(g,'NEOWIZ',c+.27,40.69,d-7.07,11.81,2.31,E)
  break
 }
 case 'nexon':{
  const top=42.6,base=8.35
  glass(a+.75,b+.75,c-.9,d-2.14,0,base,.27)
  glass(a,b,c,d-.63,base,top,.42)
  slab(ink,a,b,c,d,base,.54)
  // Horizontal double skin on the west, dense vertical screen in the middle.
  const split=a+56,slot=c-26
  for(let i=a+2;i<c;i+=6.8)if(Math.abs(i-split-8)>4)post(0x646c6c,i,base/2,d-.23,.73,base,.73)
  for(let i=0;i<=9;i++){
   const y=base+i*(top-base)/9
   block(pale,(a+split)/2,y,d-.04,56.37,.51,1.59)
   block(silver,a-.23,y,z,.76,.53,d-b)
   block(0x869a9e,(a+split)/2,y-.24,d+.79,56,.095,.13)
  }
  for(let i=a;i<split;i+=1.39)block(silver,i,25.43,d+.29,.066,34.12,.25)
  for(let i=split;i<slot;i+=.55)block(i%2>1?0x687885:0xa7bdbe,i,25.43,d-.14,.115,34.18,.94)
  for(let i=a+1;i<split;i+=2.74)block(0x37444c,i,4,d-1,.45,8,.87)
  const mid=c-13
  block(0x324550,mid,26,d-.43,26,33.94,.63)
  for(let i=0;i<9;i++){
   const y=10.2+i*3.78
   if(i===5||i===6)continue
   wall(slot,d-.085,c,d-.085,y+2.16,.16,y-1.31)
   block(0x607483,mid,y-1.39,d+.07,26,.14,.43)
  }
  block(0x152730,mid,31,d-.038,19.3,7.08,.14)
  for(let i=-8;i<=8;i+=4)block(metal,mid+i,31,d+.11,.19,7,.24)
  for(const y of [25,18])block(cream,mid,y,d+.77,25.62,1.02,2.46)
  for(const sign of [-1,1])block(cream,mid+sign*12.31,21.5,d+.77,1,6,2.46)
  block(0x385942,mid,27.58,d+.34,19,.73,1.11)
  portico(split+8,d-2.1,5.8,16)
  mark(g,'NEXON',split+8,4.86,d-1.88,3.6,.77)
  nexonGarden(kit)
  const chrome=new T.MeshStandardMaterial({color:0xe0e4e2,metalness:.92,roughness:.091,envMapIntensity:1.45})
  const sphere=new T.SphereGeometry(1,28,20)
  for(const [u,v,y,r] of [[-701.12,-782.41,1.78,1.55],[-704.17,-781.68,1.14,.91],[-703.22,-782.44,2.67,1.08],[-707.63,-781.17,.86,.57],[-702,-781,1.89,.39]]){
   const orb=new T.Mesh(sphere,chrome)
   orb.position.set(u,y,v);orb.scale.setScalar(r);g.add(orb)
  }
  break
 }
 case 'wemade':
 case 'wemix':
 case 'hancom':
 case 'dtc':{
  const main=id==='wemade',upper=main||id==='hancom'
  const north=upper?b:id==='wemix'?-701:-610
  const south=upper?(main?-737.5:-648):d,top=43
  glass(a+3.4,north+.4,66.5,south-.4,0,8,.38)
  glass(a,north,66.5,south,8,top,.32)
  glass(66.51,b,c,d,0,top,.24)
  for(const f of [north,south]){
   for(let i=a;i<=66.5;i+=1.35)block(silver,i,25.45,f,.149,35.1,.65)
   block(ink,53,8,f,27.24,.41,.75)
   for(let i=a+1;i<65;i+=7.3)post(silver,i,3.98,f+(f===north?1:-1),.92,8,.92)
  }
  for(let i=0;i<=16;i++)block(0xc9d3d6,a,25.53,north+i*(south-north)/16,.78,35.2,.14)
  for(const f of [8,42.96]){
   slab(silver,a-.71,north-.34,66.5,south+.34,f,.4)
   block(ink,a-.33,f+.19,(north+south)/2,.27,.2,south-north+.68)
  }
  // Each pair's service cores face each other on the boulevard side.
  const core=upper?d-5.6:b+5.6
  block(0x5c6166,c+.26,21.9,core,.65,43.8,11.26)
  for(let i=1;i<=10;i++)block(silver,c+.61,3.81*i,core,.14,.33,11.2)
  for(let i=9;i<43;i+=3.75)block(silver,66.24,i,z,.69,.55,d-b)
  for(const f of [core-5.53,core+5.53])block(0x979fa6,c+.24,22.1,f,1.26,44.2,.52)
  portico(a+3.37,(north+south)/2,4.82,10,W)
  // Keep the permanent building letters. No temporary advertising wraps.
  if(id!=='dtc')mark(g,id.toUpperCase(),c+.84,41.15,core,9.42,2.06,E)
  if(main){
   mark(g,'WEMADE',a-.52,40.6,south-5.12,8.47,1.9,W)
   glass(59.2,-737.4,66.45,-701.1,0,10.55,.38)
   for(let j=-737;j<=-702;j+=1.52)block(silver,59.17,5.3,j,.16,10.57,.079)
   for(const y of [5.25,10.42])block(ink,59.11,y,-719,.66,.43,36.5)
   portico(59.03,-719,5.45,17,W)
   mark(g,'WEMADE',58.87,11.39,-722.9,7.47,1.42,W)
   mark(g,'WEMIX',58.87,11.39,-715.3,6.19,1.42,W)
  }else if(id==='wemix'){
   mark(g,'WEMIX',a-.55,40.58,north+5.93,9.9,2.38,W)
  }else if(id==='hancom'){
   mark(g,'HANCOM',a-.57,40.46,north+7.43,11.4,2.27,W)
   mark(g,'HANCOM',a+7.65,40.46,south+.52,11.4,2.27)
   glass(59.2,-647.9,66.45,-610.6,0,6.35,.4)
   for(let j=-647;j< -611;j+=1.6)block(silver,59.1,3.2,j,.17,6.42,.087)
   slab(silver,58.9,-648,66.4,-610.4,6.45,.35)
  }else{
   mark(g,'DTC',a+6.19,40.65,d+.53,6.29,2.26)
   mark(g,'DISPLAYTECH',c+.33,40.6,d-9.09,15.63,2.12,E)
   block(metal,53,1.02,d+.74,4.23,2.04,.43)
   mark(g,'DTC',53,1.51,d+1,3.1,1.12,0,'#77aaff')
   mark(g,'DISPLAYTECH',53,.67,d+1,3.82,.55)
  }
  break
 }
 case 'smile':
 case 'smileSouth':{
  const first=id==='smile',t=first?b:-853.5,top=43.16
  glass(a+2,t+1,c-1,d-2,0,7.23,.23)
  glass(a,t,c,d,7.23,top,.36)
  for(let i=a+1;i<c;i+=6.15)for(const f of [t+1.06,d-.79])post(pale,i,3.65,f,.89,7.3,.89)
  for(let j=t+1;j<d;j+=5.76)post(silver,a+.77,3.62,j,.84,7.23,.84)
  for(let i=0;i<=9;i++){
   const y=7.23+3.98*i
   const col=i===0||i===9?silver:0x5e737f
   for(const f of [t,d])block(col,x,y,f,c-a,.18,.45)
   block(col,a,y,(t+d)/2,.5,.18,d-t)
  }
  slab(ink,a-.43,t-.33,c+.5,d+.43,7.12,.48)
  slab(silver,a-.56,t-.49,c+.59,d+.52,top,.39)
  for(let i=a+1;i<c;i+=5.2)post(metal,i,43.93,d-2,.12,1.54,.12)
  slab(pale,a-.92,t-.32,c,d+.86,44.63,.32)
  // The long building has one wordmark facing Pangyo-ro and the
  // other facing the inner court, on opposite corners of the same wing.
  if(first){
   mark(g,'Smilegate',c-6.37,40.87,t-.36,10.25,1.93,N,'#faf9ed',600)
   mark(g,'Smilegate',a+6.37,40.87,d+.36,10.25,1.93,0,'#faf9ed',600)
  }else{
   portico(a+1.98,t+6.42,3.76,6.15,W)
   mark(g,'Smilegate',a+1.73,4.46,t+6.42,4.32,.84,W,'#faf9ed',600)
   glass(60,-883.95,78,-853.56,0,40.11,.32)
   for(let i=0;i<10;i++){
    const y=3.72+i*3.98
    block(pale,58.76,y,-868.75,2.76,.67,30.36)
    block(silver,57.43,y+1.27,-868.75,.14,.11,30.32)
    for(let k=-883;k< -854;k+=2.6)block(metal,57.48,y+.79,k,.12,1.06,.105)
   }
   for(const k of [-881,-876,-861,-856])block(silver,58.45,21.55,k,1.6,43.1,1.1)
  }
  for(let j=1;j<9;j++){
   const y=7.23+j*3.98
   block(pale,c+.15,y,first?d-6.55:t+6.55,.18,1.03,13.1)
   if(first)block(pale,a+14.52,y,t-.17,29,1.03,.17)
   else block(pale,a-.19,y,d-6.55,.17,1.03,13.1)
  }
  break
 }
 case 'annex':
 case 'idis':{
  glass(a,b,c,d,0,h,.28)
  for(let i=5.5;i<h;i+=3.84){
   block(silver,x,i,d,c-a,.52,.61)
   block(silver,a,i,z,.61,.52,d-b)
  }
  if(id==='idis'){
   block(0xb7443b,a-.19,7.46,z,.45,.72,d-b)
   mark(g,'IDIS',a-.42,h-3,b+5.1,6.7,2.3,W)
   portico(a,z,4.3,12,W)
  }
  break
 }
 case 'square':
  wedding(g,kit,wall,a,b,c,d,h)
  entries.push([-.8,b-1.7])
  break
 case 'westGlass':{
  glass(a,b,-54.21,d,0,8.7,.21)
  glass(a,b,-52.3,d,8.7,h,.52)
  for(let i=b+1;i<d;i+=4.27){
   const reach=2.12*Math.sin((i-b)/(d-b)*N)
   block(0x457185,-52.21+reach*.5,h/2+4.25,i,.28+reach,h-8.52,.11)
   post(silver,-52.47,4.34,i,.71,8.68,.71)
  }
  for(let i=0;i<9;i++)block(0x456071,x,9.14+i*3.46,d,c-a-1.97,.245,.18)
  portico(-54.21,-628,5.2,16,E)
  break
 }
 case 'skOffice':{
  glass(a,b,c,d,0,9.67,.28)
  for(const y of [1.1,4.14,8.35,9.51])block(0xc9c6c2,x,y,d,c-a,1.63,.42)
  for(const i of [a+.77,-9.43,-3.24,c-.44])block(0xb6b8b9,i,4.81,d,.89,9.58,.45)
  slab(0x787f80,a+2,b+.77,a+6,d-2,10.25,1.21)
  break
 }
 case 'terrace':
 case 'terraceTop':{
  const roof=id==='terraceTop'
  const bottom=roof?16.36:0,top=roof?22.46:16.31
  // The two mapped volumes are nested. Keep only the upper storeys of
  // the penthouse above the slatted parking building.
  let area=0
  for(let i=0,j=footprint.length-2;i<footprint.length;j=i,i+=2)
   area+=footprint[j]*footprint[i+1]-footprint[i]*footprint[j+1]
  for(let i=0,j=footprint.length-2;i<footprint.length;j=i,i+=2){
   const [l,r]=area>0?[i,j]:[j,i]
   wall(footprint[l],footprint[l+1],footprint[r],footprint[r+1],top,.155,bottom)
  }
  if(!roof){
   for(const [left,right,v] of [[-248,-218.5,-970],[-218.5,-179,-986]]){
    const mid=(left+right)*.5
    for(let i=left+.11;i<right;i+=.361)block(0x927561,i,11.19,v+.315,.132,10.56,.39)
    for(const y of [5.65,9.29,13,16.31])block(0xc0afa1,mid,y,v+.23,right-left,.82,.56)
    for(let i=left+2;i<right;i+=4.12)post(0x385431,i,16.83,v-1.2,1.87,1.05,1.78)
   }
   mark(g,'DE TERRACE',-186.6,16.36,-985.11,10.5,1.28)
  }else{
   for(let y=17;y<22.5;y+=2.5)block(silver,x,y,-998.45,c-a,.91,.52)
  }
  break
 }
 case 'carwash':{
  glass(a,b,c,d,0,11.57,.33)
  for(const y of [3.42,5.46,8.42,11.19])block(0x8bb2ae,x,y,d+.13,c-a,1.58,.44)
  block(0x22323a,x,1.5,d+.27,7.45,3,.14)
  lettering(g,x,3.55,d+.46,7.31,.94,0,'AUTO WASH','#f0f1ee','#284990')
  break
 }
 case 'hotel':{
  wall(a,d-.39,c,d-.39,h,.21)
  wall(c,d-.39,c,b+1.23,h,.21)
  wall(a,b+1.23,a,d-.39,h,.21)
  slab(metal,a,b+1.19,c,d-.39,h-.17,.35)
  slab(ink,a,b+.96,c,d,12.76,1.56)
  for(let j=b+3;j<d;j+=1.03){
   const edge=j< -313||j> -309
   if(edge)block(0xc2c8c7,c+.19,39.2,j,.55,51.47,.49)
  }
  for(let j=0;j<14;j++){
   const y=14.19+j*3.87
   block(0x9fa9ac,c+.07,y,z,.43,1.31,d-b)
   block(pale,x,y,d-.27,c-a,1.32,.61)
  }
  for(let i=a;i<c;i+=1.43)block(silver,i,39.27,d-.28,.53,51.44,.51)
  // On the river side the glass rolls out at the base, with a second
  // projecting volume on the high eastern corner.
  const curve=y=>2.86*(1-T.MathUtils.smoothstep(y,23,36))
  const edge=y=>curve(y)+3.29*T.MathUtils.smoothstep(y,42,49)
  wall(c,b+1.23,c-13,b+1.23,h,.34,0,edge)
  wall(c-13,b+1.23,a,b+1.23,h,.34,0,curve)
  for(let i=0;i<40;i++){
   const y=(i+.5)*h/40
   const dep=edge(y)
   if(dep>.01)for(const u of [c,c-13])block(0x84959c,u,y,b+1.23-dep*.5,.147,h/40+.01,dep)
  }
  for(let i=a+.42;i<c;i+=1.75){
   for(const [low,high] of [[12.91,22.9],[36,h-1]]){
    const relief=i>c-13?edge:curve
    if(i>c-13&&low>30)continue
    block(0x516777,i,(low+high)/2,b+1.18-relief(low),.067,high-low,.129)
   }
  }
  slab(ink,a,b-3.6,c,b+1.21,6.21,.73)
  slab(0x61727e,c-13,b-2.13,c,b+1.23,h-.18,.36)
  mark(g,'COURTYARD',a+10.64,h-4.21,b+.98,17,3.06,N)
  mark(g,'MARRIOTT',a+10.64,h-6.29,b+.98,8.24,1.43,N,'#fa664b')
  slab(pale,a,b+1.11,c+.3,d,h,.43)
  break
 }
 case 'pangyoTower':
 case 'restaurants':{
  const tower=id==='pangyoTower',t=tower?-353:b
  const r=tower?1.16:c
  glass(a,t,r,d,0,h,.21)
  for(let i=6.95;i<h;i+=3.9){
   const trim=tower?0x82645a:0x555863
   block(trim,a,i,(d+t)/2,.46,1.43,d-t)
   block(trim,(a+r)/2,i,d,r-a,1.43,.46)
   block(0xa4a3a0,a-.23,i+.69,(d+t)/2,.14,.095,d-t)
  }
  for(let j=t+.78;j<d;j+=6.64)block(0x7b7672,a-.18,h/2+2.84,j,.77,h-5.68,1.05)
  for(const v of [t+.3,d-.3])block(cream,a-.33,h/2+3.2,v,.96,h-5.53,1.07)
  slab(pale,a-.75,t-.43,r+.45,d+.55,h-.43,1.24)
  slab(metal,a+4,t+4,r-3,d-5,h+1.25,2.45)
  if(tower){
   mark(g,'판교타워',a-.97,h-3,t+7.9,12.51,3.06,W)
   mark(g,'판교타워',(a+r)/2,h-3,t-.54,11.6,2.72,N)
  }
  const shops=['손칼국수','숯불구이','치과의원','이자카야','약 국','설렁탕','커피공방','순대국','한의원','국수집']
  const colors=['#21655c','#b8361b','#f0ede1','#263039','#794326','#4e5366']
  for(let i=0;i<Math.floor((d-t)/6.64);i++)for(let j=0;j<5;j++){
   const k=i*3+j*7+(tower?1:3)
   if(j>1&&k%5>1)continue
   const v=t+4.04+i*6.64,y=7.04+j*3.9
   block(ink,a-.41,y,v,.29,1.59,5.86)
   lettering(g,a-.58,y,v,5.58,1.36,W,shops[k%shops.length],colors[k%6],k%6===2?'#153667':'#fff1d7')
  }
  break
 }
 }
 kit.finish()
}

function nexonGarden(kit){
 const {block,post}=kit
 const beam=members(kit)
 block(0x999a90,-704,.116,-781.6,17.8,.232,4.32)
 block(0x72723c,-704,.243,-781.6,17.68,.042,4.2)
 block(0x35502e,-708.64,.697,-782.41,8.19,.89,2.22)
 for(let i=0;i<190;i++){
  const x=-712.5+7.79*(i%49)/48,z=-782.41+.85*Math.sin(i*1.43)
  post([0x496838,0x4b6138,0x658044][i%3],x,1.14+Math.sin(i)*.072,z,.49,.39,.54)
 }
 // Raised metal letters can be seen edge-on from the walkway.
 const shapes={
  N:[[0,0,0,1],[0,1,1,0],[1,0,1,1]],
  E:[[0,0,0,1],[0,0,1,0],[0,.5,.87,.5],[0,1,1,1]],
  X:[[0,0,1,1],[0,1,1,0]],
  O:[[0,0,0,1],[-.14,0,1.14,0],[1,0,1,1],[-.14,1,1.14,1]]
 }
 for(const [i,l] of [...'NEXON'].entries()){
  const pos=(u,v)=>[-708.18+i*1.78+u*1.16,.405+1.06*v,-779.91]
  for(const [u,v,r,s] of shapes[l])beam(0xfafbf1,pos(u,v),pos(r,s),.33,.333)
 }
}

// One continuous UV unwrap around the curved screen. Mipped colour keeps
// the offset punched courses legible even when the slots become subpixel.
function wedding(g,kit,wall,a,b,c,d,h){
 const {block,post,strip}=kit
 const tiles=canvas(768,768,ctx=>{
  ctx.fillStyle='#675141';ctx.fillRect(0,0,768,768)
  for(let j=0;j<24;j++)for(let i=-1;i<12;i++){
   const x=i*64+j%2*32,y=j*32
   const lum=56+4*Math.sin(i*73+j*37)
   ctx.fillStyle='hsl(35 33% '+lum+'%)';ctx.fillRect(x,y,63,32)
   ctx.fillStyle='#f3d494';ctx.fillRect(x,y,63,3)
   ctx.fillStyle='#95693e';ctx.fillRect(x,y+30,63,2)
   ctx.fillStyle='#f3ce8d';ctx.fillRect(x+7,y+7,52,21)
   ctx.fillStyle='#59391e';ctx.fillRect(x+7,y+6,52,19)
   ctx.fillStyle=(i*13+j*57)%17===1?'#c58744':'#221f20'
   ctx.fillRect(x+10,y+11,48,14)
  }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.anisotropy=8
 const mat=new T.MeshStandardMaterial({map:tiles,bumpMap:tiles,bumpScale:.074,emissiveMap:tiles,
  emissive:0xffb571,emissiveIntensity:.285,roughness:.54,metalness:.19,side:T.DoubleSide})
 const points=[[-4.22,b],[a+4,b]]
 const corner=(x,z,r,from,to)=>{
  for(let i=1;i<=14;i++){
   const angle=from+(to-from)*i/14
   points.push([x+r*Math.cos(angle),z+r*Math.sin(angle)])
  }
 }
 corner(a+4,b+4,4,-N/2,-N)
 points.push([a,d],[c,d],[c,b+7])
 corner(c-7,b+7,7,0,-N/2)
 points.push([.89,b])
 const pos=[],uv=[],indices=[]
 let len=0
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],k=i*2
  if(i){
   len+=Math.hypot(x-points[i-1][0],z-points[i-1][1])
   indices.push(k-2,k,k+1,k-2,k+1,k-1)
  }
  for(const y of [4.77,h]){
   pos.push(x,y,z);uv.push(len/9.66,y/9.66)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 g.add(new T.Mesh(geo,mat))
 block(0x574737,-6.5,h-.29,-642,29,.51,60)
 block(0x333b42,-6.5,2.35,d-1.1,27,4.73,1.93)
 // The west elevation is interrupted by a tall, pale recessed bay.
 const bay=d-16
 block(0x63666a,a-.046,11.33,bay,.095,14.32,8.26)
 for(const side of [-1,1])block(0xc1bdb2,a-.58,11.28,bay+4.06*side,1.22,14.67,.34)
 block(0xc6c5bb,a-.58,18.46,bay,1.22,.35,8.47)
 for(let i=0;i<36;i++)block(0xa4a299,a-.203,5.37+.34*i,bay,.29,.126,7.97)
 block(ink,a-1.72,5.11,bay,3.59,.38,11.84)
 strip(0xffce95,a-3.45,4.91,bay,.082,.064,11.68)
 mark(g,'W SQUARE',-1.77,h-2.66,d+.13,9.11,1.45,0)
 for(const f of [a+1.8,c-1.8]){
  if(f<0)wall(f,b+6,f,d,5.63,.13)
  else wall(f,d,f,b+6,5.63,.13)
  for(let i=b+6;i<d;i+=5.56)post(pale,f+.99*Math.sign(f),2.49,i,.78,4.99,.78)
 }
 wall(.87,b+2,-4.21,b+2,h,.16,4)
 for(const x of [-4.14,.82]){
  block(cream,x,h/2,b+.96,.35,h,2.18)
  strip(0xffbf67,x,h/2+2,b-.12,.071,h-4,.046)
 }
 for(let y=5.36;y<h;y+=.7)block(0x95613f,-1.65,y,b+1.34,4.91,.23,.61)
 for(let i=-17;i<4;i+=4.7)post(pale,i,2.36,b+1.25,.77,4.75,.77)
 block(0x17212b,-7,2.2,b+2.75,23,4.65,.41)
 block(ink,-1.68,4.47,b-.42,9.8,.46,4.58)
 for(let i=-6;i<3;i++)strip(0xffc183,i,4.23,b-.69,.18,.045,3.25)
 block(0x9d1720,-1.64,5.27,b-2.73,4.72,1.93,.21)
 mark(g,'W',-1.64,5.29,b-2.86,2.58,1.96,N)
 mark(g,'W SQUARE',a-.11,6.6,b+13,13.7,1.92,W)
 mark(g,'W SQUARE',c+.11,6.6,b+15,13.7,1.92,E)
 lettering(g,-12.18,4.21,b-.26,5.72,.76,N,'P   주차장  ↓','#152132','#fbf6e8')
}
