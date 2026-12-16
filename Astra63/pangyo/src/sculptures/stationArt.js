// Station public art studies, in metres. All surfaces are made locally.
// The individual tesserae and perforation patterns are original approximations.
const tau=Math.PI*2
const stone=rgb=>[rgb,'stone']
const paint=rgb=>[rgb,'paint']
const metal=rgb=>[rgb,'metal']
function quad(facet,color,a,b,c,d){
 facet(color,a,b,c)
 facet(color,a,c,d)
}
function hash(i,j,k){
 let n=Math.imul(i+23,73856093)^Math.imul(j+13,19349663)^Math.imul(k+19,83492791)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))>>>0)/4294967296
}

// La Street, 6 m, three traditions of mosaic on a rounded, three-sided tower.
export function mosaic({rod,facet}){
 const bronze=metal(0xb28143),gold=metal(0xe6b954)
 rod(stone(0x66615d),[0,0,0],[0,.11,0],2.46,2.4)
 rod(stone(0xbcb19d),[0,.11,0],[0,.24,0],2.28,2.17)
 rod(bronze,[0,.24,0],[0,.34,0],1.49,1.27)
 const colors=[0xf1daab,0x884531,0x424034,0x356b55,0x819856,0x293b5e,
  0x327783,0x86aca3,0xc25637,0xe89e3b,0xf4eddb,0x72496a].map(stone)
 const rows=52,cols=18
 // The three motifs have separate silhouettes, visible across the square.
 function tile(s,i,j){
  if(i===0||i===cols-1)return bronze
  if(i===1||i===cols-2)return (j%4===0)?gold:colors[2]
  if(j===0||j===rows-1)return gold
  const x=(i+.5-cols/2)/7,y=(j+.5)/rows
  const seed=hash(i,j,s)
  if(s===0){
   // A trunk dividing into pairs of curved branches and leaves.
   const dx=x+.09*Math.sin(y*10)
   const k=(y*5)%1,a=Math.abs(dx)
   if(a<.07+.09*(1-y)||Math.abs(a-k*.86)<.077&&k<.77)return colors[2]
   if(Math.hypot((a-.52)*2.5,(k-.64)*3.1)<.78)return colors[seed<.5?3:4]
   if(Math.hypot(a-.18,(k-.78)*2)<.12)return colors[8]
   return colors[seed>.76?10:0]
  }
  if(s===1){
   // Jewel-coloured medallions against a field of warm gold.
   const v=((y*4)%1-.5)*2,r=Math.hypot(x,v)
   const lobes=Math.cos(8*Math.atan2(v,x))
   if(r<.16)return gold
   if(r<.48+.12*lobes)return colors[seed<.3?1:8]
   if(r<.74)return colors[seed<.28?6:5]
   if(r<.87)return colors[10]
   return seed>.28?gold:colors[9]
  }
  const wave=Math.floor(y*17+1.6*Math.sin(y*9+2*x)+x)
  return colors[[5,6,7,10,9,8,11][(wave+21)%7]]
 }
 for(let side=0;side<3;side++){
  const a=tau*side/3,c=Math.cos(a),s=Math.sin(a)
  const point=(i,j)=>{
   const t=i*2/cols-1,v=j/rows
   const radius=.37+.725*Math.sqrt(Math.max(0,4*v*(1-v)))
   const x=radius*t*Math.sqrt(.75),z=radius*(.5+.264*(1-t*t))
   return [c*x+s*z,.34+5.62*v,c*z-s*x]
  }
  for(let j=0;j<rows;j++){
   for(let i=0;i<cols;i++){
    const col=tile(side,i,j),a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1)
    // Unequal stone reflectance keeps the outlines visible in direct sun.
    const delta=Math.floor(hash(i,j,side+5)*23)-11
    const lit=[col[0]+delta*0x010101,col[1]]
    facet(lit,a,b,c)
    facet(hash(i,j,11)>.7?col:lit,a,c,d)
   }
   if(j%2===0)rod(bronze,point(0,j),point(0,j+2),.05)
  }
  for(let i=0;i<cols;i++)facet(bronze,point(i,rows),point(i+1,rows),[0,6,0])
 }
}

// A continuous, open skin with a staggered pattern of letterbox apertures.
// Profiles follow the limb instead of scaling a solid ellipsoid at each joint.
function skin(facet,sections,n,axis,key){
 const ivory=paint(0xf8f8f2),porcelain=paint(0xe4e9e6),lip=metal(0xa5b2b4)
 const rows=sections.map(([x,y,z,w,d],j)=>Array.from({length:n},(_,i)=>{
  const a=tau*i/n,dx=w*Math.sin(a),dr=d*Math.cos(a)
  return axis==='z'?[x+dx,y-dr,z]:[x+dx,y,z+dr]
 }))
 const center=(j)=>sections[j].slice(0,3)
 const inset=(p,j)=>p.map((v,k)=>v+(sections[j][k]-v)*.118)
 for(let j=0;j<rows.length-1;j++){
  for(let i=0;i<n;i++){
   const k=(i+1)%n,a=rows[j][i],b=rows[j][k],c=rows[j+1][k],d=rows[j+1][i]
   const aperture=j>0&&j<rows.length-2&&hash(i,j,key)<.27
   if(aperture){
    const aa=inset(a,j),bb=inset(b,j),cc=inset(c,j+1),dd=inset(d,j+1)
    quad(facet,lip,a,b,bb,aa)
    quad(facet,lip,b,c,cc,bb)
    quad(facet,lip,c,d,dd,cc)
    quad(facet,lip,d,a,aa,dd)
   }else quad(facet,hash(i,j,key+14)<.14?porcelain:ivory,a,b,c,d)
   if(!j)facet(porcelain,b,a,center(j))
   if(j===rows.length-2)facet(ivory,d,c,center(j+1))
  }
 }
}

// A seated, white perforated figure with the right knuckles under its chin.
export function thinker({box,ellipsoid,rod,facet}){
 const white=paint(0xf5f7f3),grey=stone(0x7e8180),slate=stone(0x4e5456)
 box(slate,0,.053,0,2.34,.106,2.7)
 box(grey,0,.134,0,2.28,.057,2.64)
 box(slate,0,.237,-.72,1.51,.15,1.05)
 box(stone(0xb0b3b1),0,.85,-.72,1.58,1.12,1.12)
 box(white,0,1.419,-.72,1.63,.086,1.16)
 // Lower legs are staggered. The right heel stays a little further back.
 for(const side of [-1,1]){
  const x=side*.453,dz=side*.109
  const limb=(rows,n,axis,key)=>skin(facet,rows.map(([dx,y,z,w,d])=>[x+dx*side,y,z+dz,w,d]),n,axis,key)
  limb([
   [.018,.291,.405,.137,.13],[.026,.493,.382,.146,.14],
   [.042,.656,.377,.17,.182],[.048,.843,.369,.199,.218],
   [.066,1.022,.389,.215,.227],[.086,1.174,.406,.202,.191],
   [.11,1.319,.455,.195,.182],[.124,1.475,.494,.198,.21],
   [.128,1.633,.526,.221,.215],[.13,1.769,.543,.19,.166]
  ],12,'y',side+5)
  limb([
   [-.179,1.667,-.774,.244,.229],[-.168,1.696,-.571,.317,.281],
   [-.131,1.697,-.402,.322,.308],[-.101,1.678,-.246,.309,.295],
   [-.069,1.656,-.06,.289,.266],[-.016,1.64,.126,.267,.233],
   [.038,1.638,.291,.243,.213],[.099,1.643,.449,.233,.212],
   [.122,1.657,.569,.222,.21],[.124,1.658,.688,.189,.157],
   [.124,1.654,.748,.115,.102]
  ],12,'z',side+14)
  limb([
   [.01,.286,.217,.086,.089],[.02,.306,.34,.15,.144],
   [.042,.324,.49,.16,.158],[.066,.286,.645,.193,.119],
   [.092,.269,.815,.216,.103],[.11,.26,.95,.183,.091],
   [.113,.26,1.011,.085,.061]
  ],10,'z',side+22)
 }
 // Pelvis, lower back, chest and rounded shoulders on a forward-leaning spine.
 skin(facet,[
  [0,1.44,-.642,.405,.344],[0,1.56,-.667,.562,.414],
  [0,1.725,-.665,.597,.441],[0,1.871,-.643,.564,.418],
  [0,2.022,-.615,.526,.408],[0,2.177,-.574,.536,.43],
  [-.02,2.341,-.504,.579,.457],[-.038,2.515,-.42,.632,.487],
  [-.058,2.678,-.316,.692,.492],[-.071,2.849,-.207,.739,.49],
  [-.082,2.987,-.111,.736,.431],[-.096,3.114,-.066,.604,.342],
  [-.099,3.175,-.044,.421,.22]
 ],24,'y',62)
 rod(white,[-.114,2.952,-.076],[-.149,3.377,.239],.486,.42)
 // The head is faceless, with a rounded occiput and the jaw near the hand.
 skin(facet,[
  [-.132,3.062,.537,.162,.15],[-.137,3.135,.47,.283,.292],
  [-.145,3.218,.416,.357,.387],[-.156,3.31,.383,.422,.45],
  [-.166,3.404,.358,.456,.488],[-.171,3.512,.344,.481,.499],
  [-.169,3.626,.339,.464,.487],[-.159,3.733,.326,.426,.439],
  [-.152,3.837,.321,.369,.381],[-.149,3.928,.31,.27,.286],
  [-.147,3.986,.298,.133,.137],[-.145,4,.296,.049,.05]
 ],20,'y',31)
 // One elbow and the opposite relaxed forearm rest on the knees.
 skin(facet,[
  [-.53,1.856,.546,.11,.134],[-.569,1.944,.511,.184,.198],
  [-.627,2.078,.401,.208,.21],[-.69,2.233,.301,.207,.227],
  [-.746,2.398,.196,.224,.253],[-.777,2.55,.102,.236,.254],
  [-.782,2.694,.01,.238,.255],[-.773,2.85,-.057,.236,.274],
  [-.732,2.972,-.085,.202,.23],[-.669,3.059,-.086,.163,.163]
 ],12,'y',32)
 skin(facet,[
  [-.53,1.827,.534,.12,.123],[-.538,1.942,.625,.182,.19],
  [-.508,2.074,.706,.201,.196],[-.481,2.214,.741,.197,.193],
  [-.441,2.362,.771,.189,.18],[-.395,2.494,.781,.17,.156],
  [-.335,2.638,.796,.152,.14],[-.293,2.788,.812,.135,.127],
  [-.253,2.919,.818,.131,.123]
 ],12,'y',33)
 ellipsoid(white,-.176,2.994,.751,.364,.314,.308,.15,.15,-.45)
 for(let i=0;i<4;i++)ellipsoid(white,-.286+i*.079,3.061+.022*Math.sin(i),.839-i*.012,.105,.178,.122,0,.38,-.24)
 skin(facet,[
  [.734,1.842,.006,.12,.126],[.761,1.98,-.01,.186,.181],
  [.747,2.175,-.052,.188,.2],[.73,2.357,-.094,.204,.218],
  [.706,2.522,-.126,.222,.239],[.675,2.686,-.162,.225,.233],
  [.655,2.847,-.182,.239,.245],[.625,2.966,-.192,.212,.209],
  [.574,3.049,-.178,.136,.166]
 ],12,'y',34)
 skin(facet,[
  [.757,2.009,-.128,.106,.126],[.736,1.991,.002,.184,.194],
  [.688,1.977,.177,.191,.19],[.624,1.971,.35,.19,.179],
  [.55,1.989,.501,.168,.159],[.474,1.985,.627,.147,.149],
  [.393,1.946,.739,.138,.125],[.31,1.894,.838,.149,.119],
  [.253,1.79,.901,.133,.127]
 ],12,'z',35)
 for(let i=0;i<4;i++){
  const x=.135+.074*i
  rod(white,[x+.03,1.814,.905],[x,1.542+.034*Math.abs(i-1),.946],.087,.069)
 }
}
