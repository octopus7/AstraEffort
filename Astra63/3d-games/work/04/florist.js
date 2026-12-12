import {Group} from 'three'
import {at,blade,box,cyl,flush,lamp,oval,pick,range,rod,sheet,sound,sounds,TAU,withSeed,xyz} from './mesh.js'

const green=[0x468547,0x177b59,0x8fbb46,0x2b9462,0x23816c]
const gold=0xe5a04b,wood=0x914736,ivory=0xffdeb3
const palette=[
  [0xff4266,0xf22355,0xff7891], [0xffb525,0xffd245],
  [0xe799ff,0xa084ff,0x8c72fa], [0xffebba,0xfff1e5],
  [0xff8c61,0xff735a,0xffae85], [0xff98ce,0xff6c9a]
]
// A tilted corolla. Each blade follows the plane of its own flower with a cupped tip.
function bloom(x,y,z,r,type,k){
  const p=[x,y,z],sun=type===1,tulip=type===4,rose=type%5===0
  const tilt=tulip?range(1,1.43):range(.15,.79),c=Math.cos(tilt),s=Math.sin(tilt)
  const count=rose?13:sun?14:tulip?6:type===2?5:9,angle=range(0,TAU)
  for(let j=0;j<count;j++){
    const t=j*2.4+angle+(rose?.1:0),a=Math.sin(t),b=Math.cos(t)
    const u=rose?j/count:0,h=r*(tulip?1.51:rose?.22+u*.6:.208+.124*a)
    const L=r*(tulip?.63:1-.76*u),w=L*(rose?.634:tulip?.84:1.931/count)
    blade(p,[a*L,b*c*L+s*h,-b*s*L+c*h],[b*w,-a*c*w,a*s*w],
      tulip?[a*r*.221,b*c*r*.221,-b*s*r*.221]:[0,-s*r*.219,-c*r*.219],
      pick(palette[type]),range(.687,.893)-u*.251-(type===3?.077:0),k,true)
  }
  if(!tulip){
    const g=r*(rose?.19:sun?.355:.257)
    oval(x,y+s*g*.64,z+c*g*.64,g,g,g,sun?0x75332a:rose?0xeb3b54:gold,.78,9,5,k)
    if(sun)for(let j=0;j<8;j++){
      const a=j*TAU/8,b=Math.cos(a)*g*.77
      oval(x+Math.sin(a)*g*.77,y+b*c+g*s*1.311,z-b*s+g*c*1.311,.004,.005,.005,gold,.74,4,3,k)
    }
  }
}
function pot(x,y,z,h,r,col){
  if(y<1.8)oval(x,y+.001,z,.91*r,.004,.864*r,0x2a1221,.13,14,4)
  cyl(x,y+h*.5,z,r*.687,h,col,.371,r,13)
  if(r>.15)cyl(x,y+h*.91,z,1.052*r,.041,ivory,.493,1.06*r,13)
  cyl(x,y+.041,z,.733*r,.027,gold,.48,.757*r,13)
  oval(x,y+h-.019,z,r,.027,r,0x39222c,.24,13,4)
}
export function bouquet(x,y,z,type,k){
  const h=range(.179,.289),shade=pick([0x286079,0xb55c41,0x52787b,0x9d6256])
  pot(x,y,z,type%2?h:.173,type%2?.184:.146,shade)
  const bunch=type%3===0||type===1,count=bunch?6:9
  if(type%2===0){
    for(let i=0;i<7;i++){
      at(x,y,z,i*TAU/7,()=>{
        sheet([-.074,.127,.139],[.076,.127,.139],[.124,.341,.224],[-.109,range(.295,.416),.219],i%2?0xde9964:0xfcbd84,.549)
      })
    }
    cyl(x,y+.178,z,.183,.035,0xd94146,.593,.198,14)
    for(let s of [-1,1]){
      const p=[x,y+.171,z+.206]
      blade(p,[s*.098,.037,.018],[0,.041,0],[0,0,.033],0xff535e,.734,0,true)
      blade(p,[s*.053,-.096,.015],[.018,0,0],[0,0,.019],0xe43548,.633)
    }
    oval(x,y+.175,z+.208,.026,.025,.018,0xff8370,.734)
  }else{
    box(x,y+.119,z+.171,.145,.077,.015,ivory,.627)
    for(let j=0;j<2;j++)box(x-.012*j,y+.135-j*.029,z+.18,.089-j*.025,.009,.006,wood,.31)
  }
  for(let f=0;f<count;f++){
    const a=f*2.4+type,s=Math.sin(a),c=Math.cos(a)
    const v=Math.sqrt(f/count),r=(bunch?.121:.079)*range(.78,1.11)
    const X=x+.248*v*s,Z=z+.191*v*c,Y=y+range(.596,.66)-v*v*.15-.048*c
    rod([x,y+.098,z],[X,Y,Z],.015,0x487e38,.41,.007,5,k)
    for(let j of [-1,1]){
      const t=a+.85*j,dx=Math.sin(t),dz=Math.cos(t)
      blade([x+(X-x)*.53,y+.303,Z*.53+z*.47],[dx*.158,range(.057,.195),dz*.168],
        [dz*.059,0,-dx*.059],[0,.065,0],pick(green),range(.447,.692),k)
    }
    at(X,Y,Z,range(-.73,.73),()=>bloom(0,0,0,r,type,k))
  }
}
function ivy(x,y,z,n){
  rod([x,2.083,.226],[x,y,z],.009,0x61a148,.476)
  for(let j=0;j<n;j++){
    const dir=j%2?1:-1,u=x+range(-.032,.032),v=y-range(.072,.141)
    rod([x,y,z],[u,v,z+.011],.007,0x7b8c39,.38,.007,4)
    const s=dir*(1-j*.054)
    blade([x,y,z],[s*.124,-.127,.062],[.046,s*.047,0],[0,0,.038],pick(green),.531)
    rod([x,y,z+.007],[x+s*.062,y-.064,z+.071],.004,0x8ec661,.611,.002,4)
    x=u;y=v;z+=.011
  }
}
// Only the large leaf under each copper spout moves about a real stem hinge.
export function dew(scene,mat){
  const row=[]
  sounds.forEach(([kind,x,y,z,,angle],id)=>{
    if(kind!=='leaf')return
    const frame=new Group(),leaf=new Group(),drop=new Group(),spray=new Group()
    frame.position.set(x,y,z);frame.rotation.y=angle
    frame.add(leaf,drop,spray);scene.add(frame)
    leaf.position.set(0,.072,-.355)
    blade([0,0,0],[0,-.188,.552],[.218,0,0],[0,.074,0],0x32b583,.628)
    const rib=[0,-.016,.276]
    rod([0,.005,0],rib,.007,0x88cd66,.653,.005)
    rod(rib,[0,-.188,.552],.005,0x97da67,.648,.002)
    for(let s of [-1,1]){
      for(let j=0;j<3;j++){
        const a=j===0?[0,-.004,.064]:j===1?[0,-.008,.18]:[0,-.03,.3]
        const b=[s*[.173,.218,.139][j],[-.015,-.057,-.126][j],[.105,.254,.425][j]]
        const mid=[b[0]*.49,(a[1]+b[1])*.5+(j==1?.013:.002),(a[2]+b[2])*.5]
        rod(a,mid,.004,0x7ad975,.65,.003,5)
        rod(mid,b,.003,0x7ad975,.65,.0016,5)
      }
      oval(s*.093,-.017,.183,.018,.013,.017,0x8cdcc8,.82,8,5,6.25)
      oval(s*.054,-.013,.138,.01,.009,.011,0x8cdcc8,.82,8,5,6.25)
    }
    flush(leaf,mat)
    oval(0,0,0,.018,.022,.018,0x87e6ff,.9,9,6,6.25)
    rod([0,0,0],[0,.046,0],.016,0xa8dcff,.881,.001,7,6.25)
    flush(drop,mat)
    for(let j=0;j<9;j++){
      const a=TAU*j/9,r=.133+.052*Math.cos(3*a)
      oval(Math.sin(a)*r,.072+.062*Math.cos(j*4),Math.cos(a)*r,.009,.013,.009,0xc2f9ff,1.11,5,4)
    }
    flush(spray,mat)
    const bead=drop.clone()
    leaf.add(bead)
    row.push({id,leaf,drop,spray,bead})
  })
  return audio=>{
    for(const {id,leaf,drop,spray,bead} of row){
      const a=audio.zones[id],age=a?audio.ctx.currentTime-a.struck:-99
      const dt=Math.max(0,age+Math.sqrt(1.356/4.905))
      drop.visible=age<0&&age>-.782
      if(drop.visible){
        drop.position.y=1.356-4.905*dt*dt
        const u=Math.min(1,(.782+age)*3.93)
        drop.scale.set(u,u*(.72+1.21*dt),u)
      }
      const turn=age>=0&&age<1.4?.223*Math.sin(age*21)*Math.exp(-4.76*age):0
      leaf.rotation.x=turn
      bead.visible=age>=0&&age<.602
      if(bead.visible){
        const t=Math.min(1,age/.341),f=Math.max(0,age-.341)
        bead.position.set(.021,-.053-.12*t*t-4.905*f*f,.355+.196*t*t+.42*f)
        bead.scale.set(.92,.423+2.13*f,.899)
      }
      spray.visible=age>=0&&age<.264
      if(spray.visible){
        const u=age/.264
        spray.position.y=-.355*Math.sin(turn)
        spray.scale.set(.059+u,4*u*(1-u),.059+u)
      }
    }
  }
}
export function flowers(){
  const [x,,z]=xyz(0,0,0),offset=Math.round(x+2*z+63)%6
  withSeed(x*45+z*117,()=>{
    box(.89,1.515,-.793,4.149,2.042,.095,0x183639,.317)
    for(let j=0;j<19;j++)box(-1.08+.217*j,1.51,-.708,.023,1.96,.052,wood,.421,5)
    for(let j=0;j<6;j++){
      const x=-.787+.672*j
      box(x,.392,.197,.639,.613,.076,wood,.387,5)
      box(x,.379,.241,.546,.469,.021,0x623033,.284,5)
      box(x,.526,.26,.17,.061,.033,gold,.48)
      box(x,.525,.286,.089,.021,.033,0x432831,.359)
    }
    for(let i=0;i<2;i++){
      const y=.719+.776*i,z=.008-.429*i
      box(.899,y,z,4.126,.076,.541,wood,.34,5)
      box(.899,y-.054,z+.248,4.119,.021,.032,0xffb85a,1.19)
      for(let j=0;j<6;j++)bouquet(-.787+.672*j,y+.04,z,(j+offset+i*2)%6,i?6.47:6.43)
    }
    for(let s of [-1,1]){
      const x=.888+1.88*s
      for(let dir of [-1,1])rod([x,2.461,.243],[x+.143*dir,2.059,.243],.008,gold,.42)
      pot(x,1.896,.243,.209,.17,0xd57345)
      for(let j=0;j<3;j++)ivy(x+.116*(j-1),2.139,.414,4+Math.floor(range(0,6)))
      lamp(x,1.618,.224,0xffb356,.53,1.846)
    }
    for(let j=0;j<3;j++){
      const x=2.6-j*.59,z=.581
      pot(x,0,z,.378,.213,j===1?0x559586:0xbe6648)
      for(let i=0;i<10;i++){
        const a=i*2.4,c=Math.cos(a),s=Math.sin(a)
        blade([x,.349,z],[.369*s,range(.034,.419),.354*c],[.106*c,0,-.106*s],[0,.15,0],pick(green),.51)
      }
    }
    const x=2.01
    rod([x,.317,.581],[x,1.046,.507],.022,0x378353,.412,.012,7)
    rod([x,2.574,.345],[x,2.498,.862],.031,0xb86c45,.45)
    cyl(x,2.426,.862,.034,.161,gold,.42,.052)
    sound('leaf',x,.974,.862,5.13)
    lamp(x,.947,.989,0x70f8d7,.399,1.77)
  })
}

