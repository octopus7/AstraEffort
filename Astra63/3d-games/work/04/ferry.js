import {at,PI,TAU,box,rod,cyl,sheet,panel,oval,flush,wire} from './mesh.js'

const cedar=0x9e4127,tar=0x251629,night=0x102944,blue=0x298a9a
const butter=0xffdd90,red=0xfa3323,cream=0xffefd3,gold=0xf9b94e

// A single mesh, including the people seen through the paper screens.
function hull(){
  // Each station gives the length, half-beam at the gunwale, sheer and inward slope.
  const spans=[[-4.14,.688,.62,.41],[-3.58,.89,.531,.12],[-2.75,.952,.49,.05],
    [1.61,.952,.49,0],[2.74,.817,.551,-.121],[3.62,.554,.68,-.31],[4.466,.021,.935,-.794]]
  for(let s of [-1,1]){
    const edge=([x,z,y,inset],f)=>[x+inset*(1-f),y*f-.192*(1-f),s*z*(.722+.278*f)]
    for(let i=1;i<spans.length;i++){
      const a=spans[i-1],b=spans[i]
      for(const [lo,hi,c,e] of [[0,.343,night,.45],[.343,.407,red,.83],[.407,.769,blue,.54],[.769,.853,cream,.92],[.853,1,cedar,.61]]){
        sheet(edge(a,lo),edge(b,lo),edge(b,hi),edge(a,hi),c,e)
      }
      const p=edge(a,1),q=edge(b,1)
      sheet(p,q,[q[0],q[1],0],[p[0],p[1],0],cedar,.39)
      rod(p,q,.036,gold,.72)
    }
    const a=spans[0]
    sheet(edge(a,0),edge(a,1),[a[0],a[2],0],[a[0]+a[3],-.192,0],night,.4)
    for(let i=0;i<2;i++){
      let x=-3.826+i*.835,z=(i?.891:.73)*s
      rod([x,.54,z],[x,.834,z],.024,cream,.75)
    }
    wire([-3.826,.834,.73*s],[-2.991,.834,.891*s],.092,.021,cream)
    for(let x of [-2.38,-.592,1.381]){
      const z=.971*s
      rod([x,.326,z],[x,.624,z],.015,gold,.5)
      oval(x,.299,z,.081,.213,.084,night,.61)
      cyl(x,.387,z,.079,.039,cream,.83)
    }
  }
  for(let x of [2.79,3.58]){
    const z=x<3?.75:.49,y=x<3?.549:.69
    for(let s of [-1,1])rod([x,y,z*s],[x,y+.31,z*s],.021,gold,.78)
  }
  for(let s of [-1,1]){
    rod([2.303,.84,.83*s],[2.79,.858,.75*s],.023,cream,.62)
    rod([2.79,.858,.75*s],[3.58,1,.49*s],.023,cream,.62)
    rod([3.58,1,.49*s],[4.32,1.211,.028*s],.023,cream,.62)
  }
  cyl(4.318,1.101,0,.042,.546,tar,.52)
  oval(4.318,1.412,0,.086,.117,.086,cream,1.51)
  box(-3.625,.684,0,.57,.239,1.103,night,.54)
}
function guest(x,dir,k){
  const y=k===2?1.305:1.24
  const coat=k%2?0x662338:0x2c2646
  const px=x+.029*dir,z=.737
  cyl(x,.977,z,.163,.351,coat,.5,.122,10)
  oval(x,1.115,z,.15,.093,.083,coat,.42)
  cyl(px,1.157,z,.044,.154,tar,.57)
  oval(px,y,z,.1,.12,.086,0x542427,.47)
  oval(px-.026*dir,y+.037,z,.117,.113,.092,tar,.51)
  oval(px+.091*dir,y-.019,z,.024,.021,.036,0x522532,.51)
  if(k===1||k===3){
    oval(px-.102*dir,y+.126,z,.057,.058,.061,tar,.51)
    rod([px-.152*dir,y+.169,z+.055],[px-.061*dir,y+.094,z+.055],.009,red,.87)
  }
  rod([x,1.103,z+.052],[x+.142*dir,.95,z+.056],.057,coat,.51)
  rod([x+.142*dir,.95,z+.056],[x+.21*dir,k===2?1.22:1.068,z+.046],.048,coat,.5,.029)
  if(k===2)cyl(x+.21*dir,1.246,z+.051,.034,.073,tar,.54,.042)
}
function cabin(){
  box(-.251,.772,0,5.298,.577,1.668,cedar,.49,5)
  box(-.251,1.342,0,5.291,1.119,1.296,night,.63)
  for(let i=0;i<6;i++){
    const x=-2.45+.88*i
    box(x,1.283,.653,.819,.915,.052,i===5?0x81eeeb:i%2?0xffbf68:butter,1.07)
    for(let h of [1.572,1.681])box(x,h,.707,.83,.018,.027,cedar,.52)
    if(i!==0)guest(x+.133*(i%2?1:-1),i%2?-1:1,i)
    for(let j=0;j<3;j++)box(x-.283+j*.284,1.629,.711,.019,.222,.022,tar,.49)
    if(i===0||i===4){
      for(let j=-2;j<=2;j++)box(x+j*.141,1.212,.825,.019,.766,.024,cedar,.43)
      for(let j=0;j<4;j++)box(x,.971+j*.164,.824,.812,.016,.025,cedar,.53)
    }
    box(x,.822,.868,.873,.094,.073,gold,.76)
    box(x,.646,.835,.814,.162,.032,0x452238,.55)
  }
  for(let i=0;i<=6;i++){
    const x=-2.89+i*.88
    box(x,1.253,.759,.088,1.34,.203,tar,.61)
    cyl(x,1.875,.943,.011,.313,tar,.54)
    const tint=i%3===1?butter:red
    oval(x,1.698,.943,.131,.188,.131,tint,1.145,14,10,2)
    for(let s of [-1,1])cyl(x,1.697+s*.168,.943,.077,.04,tar,.68,.077)
  }
  for(let s of [-1,1])at(-.25+s*2.66,0,0,s*PI/2,()=>{
    box(0,1.274,0,1.653,1.101,.062,tar,.58)
    for(let k=-1;k<=1;k++)box(k*.498,1.318,.039,.439,.745,.04,s===1?0x7acfde:butter,.89)
    box(0,1.484,.066,1.555,.038,.047,cedar,.59)
  })
  box(-.25,1.872,0,5.732,.095,2.113,tar,.59)
  box(-.25,1.928,0,5.766,.046,2.127,red,.93)
  for(let s of [-1,1]){
    const point=(x,u)=>[x,2.344-.614*u+.238*u*u+.138*Math.max(0,Math.abs(x+.25)-2.512),1.084*s*u]
    for(let i=0;i<26;i++){
      let a=i*.221-3.123,b=a+.221
      for(let j=0;j<4;j++){
        const p=point(a,j*.25),q=point(a,j*.25+.25)
        sheet(p,q,point(b,j*.25+.25),point(b,j*.25),j%2?night:0x224066,.66)
        rod(p,q,.021,0x417693,.66,.021,5)
      }
    }
    rod([-3.157,2.097,1.09*s],[2.648,2.097,1.09*s],.033,blue,.89)
    const x=s>0?2.411:-2.921
    oval(x,2.234,.989,.04,.051,.041,s>0?0x64fff7:red,1.35)
  }
  rod([-3.24,2.384,0],[2.741,2.384,0],.058,0x20426d,.71)
  // The nameplate sits in front of the eave and the life ring hangs on the stern rail.
  box(-.25,2.154,1.126,.508,.508,.052,gold,.86)
  panel(-.25,2.154,1.156,.469,.469,63,1.17)
  for(let i=0;i<16;i++){
    const p=i=>[-3.503+.226*Math.cos(TAU*i/16),.85+.226*Math.sin(TAU*i/16),.874]
    rod(p(i),p(i+1),.053,i%4===0?cream:red,.93,.053,7)
  }
}
export function nightBoat(scene,mat){
  hull();cabin()
  const boat=flush(scene,mat)
  // Mark this batch for the terminal shadow, retaining the original surface types.
  const a=boat.geometry.attributes.maps.array
  for(let i=2;i<a.length;i+=3)a[i]+=50
  return boat
}
