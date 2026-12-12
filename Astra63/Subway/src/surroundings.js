import { K as k, random } from './geometry.js'

const steel=0x79766e, concrete=0xab9e8b, wire=0x453d36, dark=0x453c36
const signs=[-1,1]
export function tracks(b,L){
  const {box,face,group,beam,tube}=b
  for (const s of signs) {
    const X=8*s
    box(X,-1.51,0,3.94,.512,264,0x928170,k.stone)
    box(X,-1.97,0,4.04,.479,264,concrete,k.concrete)
    box(s*9.93,-.798,0,.18,1.824,264,concrete,k.concrete)
    box(s*9.93,.148,0,.222,.118,264,0xb2aca4,k.paint)
    box(s*9.794,-1.045,0,.193,.43,264,0x7d7367,k.concrete)
    for(let n=-28;n<=28;n++) {
      box(9.817*s,-.411,n*3.48,.077,1.138,.108,0x897e70,k.metal)
      if(n%3===0){
        box(9.718*s,-.47,n*3.48,.156,.393,.249,0xe1daca,k.paint)
        box(9.624*s,-.47,n*3.48,.034,.102,.203,0xb6904d,k.paint)
      }
    }
    for(let j=-150;j<150;j++){
      const z=j*.637
      box(X,-1.222,z,2.3,.128,.222,j%5===0?0x736359:0x8b796a,k.sleeper)
      if(Math.abs(j)<66)for(const d of signs)
        box(X+.534*d,-1.138,z,.374,.054,.166,0x574035,k.metal)
    }
    for(const d of signs){
      const x=X+.534*d
      box(x,-1.11,0,.145,.037,264,0x54382c,k.metal)
      box(x,-1.04,0,.041,.126,264,0x784e36,k.metal)
      box(x,-.976,0,.078,.048,264,0x805134,k.metal)
      box(x,-.949,0,.065,.008,264,0xc2bdaf,k.metal)
    }
    for(let n=-7;n<=7;n++){
      const z=n*16+6.4
      const x=10.02*s
      tube([x,-1.6,z],[x,6.26,z],.098,steel,k.paint)
      for(const y of [1,4.43,5.86]) box(x,y,z,.239,.137,.24,wire,k.metal)
      beam([x,5.94,z],[s*7.291,5.94,z],.098,.102,steel,k.metal)
      beam([x,4.43,z],[7.51*s,5.93,z],.051,.072,steel,k.metal)
      tube([x,4.82,z],[X,4.52,z],.029,wire,k.metal)
      for(let i=0;i<5;i++)tube([X,5.84-i*.062,z],[X,5.807-i*.062,z],.078,0xbdac96,k.enamel)
      if(n<7){
        tube([X,4.52,z],[X,4.52,z+16],.017,wire,k.metal,5)
        for(let j=0;j<4;j++){
          const y=t=>5.56-.599*Math.sin(t*Math.PI/4)
          const Z=z+j*4
          tube([X,y(j),Z],[X,y(j+1),Z+4],.019,wire,k.metal,5)
          tube([X,y(j),Z],[X,4.52,Z],.011,wire,k.metal,5)
        }
      }
    }
    for(const z of [-34,-11,12,36]){
      group(s*9.86,0,z,-s*Math.PI/2,()=>{
        for(const dx of [-1.13,1.13]) box(dx,1.22,0,.083,1.66,.079,steel,k.paint)
        box(0,1.712,0,2.753,.888,.135,dark,k.metal)
        face(0,1.712,.073,2.7,.827,0xffffff,k.print,L.name)
      })
    }
    group(0,0,s>0?44.5:-50.5,0,()=>{
      for(let n=0;n<8;n++)box((n-3.5)*1.738,.597,0,.053,1.2,.052,steel,k.metal)
      for(let n=0;n<4;n++)box(0,.258+n*.29,0,12.5,.052,.055,steel,k.metal)
    })
  }
}
export function city(b,L){
  const {box,slab,group,tube,face}=b
  const rng=random(2565)
  const between=(a,b)=>a+(b-a)*rng()
  const gray=[0xa79a89,0xb4a796,0xcfc5b7,0x716458,0xbdafa2,0x979790]
  const dye=()=>gray[Math.floor(rng()*gray.length)]
  const ground=-5.84
  box(0,ground-.26,0,330,.51,350,0x77726a,k.asphalt)
  for(const s of signs){
    // Back streets and hazy skyline. Low roofs leave sightlines above the shopping street.
    for(let row=0;row<3;row++){
      let z=-160
      while(z<160) {
        const w=between(7,22),h=between(7,17+row*6),x=(row*28+46+between(-3,9))*s
        group(x,ground,z+w*.5,-s*Math.PI/2,()=>{
          box(0,h*.5,0,w,h,12,dye(),k.concrete)
          const f=Math.floor(rng()*8),u=f%4/4,v=f>3?.5:0
          face(0,h*.5,6.02,w,h,0xe1dad4,k.shop,[u+.003,v+.002,u+.248,v+.497])
          box(0,h+.892,0,w*.45,1.79,6,dye(),k.concrete)
          if(rng()>.6) tube([0,h,0],[0,h+4,0],.042,steel,k.metal,5)
        })
        z+=w+between(.6,4)
      }
    }
    for(const d of signs){
      for(let j=0;j<5;j++){
        const h=between(8,24)
        box((8+j*12)*d,h*.5+ground,145*s,11,h,13,dye(),k.concrete)
      }
    }
    // Shop fronts always face the tracks. Roof tanks, parapets, blade signs and cables break the silhouette.
    let z=-119, n=0
    while(z<115){
      const w=between(7.1,13.5),idx=[0,4,1,6,7,2,5,3,6,0,7,1,4,5,2,3][(n+(s>0?4:0))%16]
      const location=z+w/2
      const h=(idx===4?between(12,16):between(8.8,11.8))*(s>0&&location<21&&location>-27?.79:1)
      const depth=between(7,13)
      const u=(idx%4)*.25,v=idx>3?.5:0
      group(s*between(18.4,21.7),ground,location,-s*Math.PI/2,()=>{
        box(0,h/2,-depth/2,w,h,depth,dye(),k.concrete)
        face(0,h/2,.006,w,h,0xfffff6,k.shop,[u+.002,v+.004,u+.248,v+.497])
        box(0,h,-depth/2,w+.21,.19,depth+.34,concrete,k.paint)
        box(.14*w,h+.96,-depth*.67,w*.345,1.9,depth*.41,dye(),k.concrete)
        const ax=between(-w*.4,w*.2)
        tube([ax,h,-1],[ax,h+2.975,-1],.034,wire,k.metal,5)
        box(ax,h+2.78,-1,.96,.033,.058,wire)
        for(const d of signs) {
          box(d*w*.488,h*.49,.063,.094,h,.085,dye(),k.metal)
          for(let j=1;j<=3;j++){
            const y=(j-.32)*h/3
            box(d*(w*.5+.025),y,-depth/2,.096,h*.147,depth*.69,0x7a8183,k.glass)
            box(d*(w*.5+.058),y-h*.073,-depth/2,.145,.105,depth*.72,dye(),k.paint)
          }
        }
        if(rng()>.28) {
          box(-w*.39,h*.651,.365,.978,4.56,.54,0x66564d,k.metal)
          const ad=(Math.floor(rng()*8)+n+(s===1?3:0))%8
          face(-w*.39,h*.651,.647,.923,4.49,0xfffff0,k.led,L['ad'+ad])
        }
        if(rng()>.68) {
          const bw=between(2.5,3.7)
          for(const d of signs)box(d*bw*.36,h+1.18,-.64,.056,2.34,.059,steel,k.metal)
          box(0,h+1.86,-.64,bw,1.41,.24,0xd3c1a7,k.paint)
          const target=idx===1?1:idx===3?3:2
          face(0,h+1.86,-.513,bw-.08,1.29,0xffffff,k.shop,[.25*target+.034,.348,.25*target+.215,.383])
        }
        for(let j=0;j<3;j++){
          box(w*.29-j*1.24,h+.517,-1.4,1.133,.885,.664,0xc4bbaa,k.paint)
          box(w*.29-j*1.24,h+.517,-1.048,.822,.644,.04,0x645f56,k.metal)
        }
      })
      z+=w+((n++%4)===2?between(4,7):between(.3,.9))
    }
    box(s*17.644,ground+.091,0,3.5,.182,250,0xaba299,k.concrete)
    for(let j=-30;j<30;j++)slab(s*13.27,ground+.007,j*4,.106,2,0xf3e1bc)
    for(let i=-6;i<6;i++){
      const z=18*i+4.02,x=16.45*s
      tube([x,ground,z],[x,6.2,z],.132,concrete,k.concrete)
      box(x,5.84,z,1.54,.087,.08,steel,k.metal)
      box(x+.247,4.91,z,.461,.89,.525,0x7b7872,k.metal)
      for(const j of [-1,0,1,2,3]){
        const X=x+.32*j-.32
        const y=t=>5.95-(j>1?1.88:0)-(.5+j*.075)*Math.sin(t*Math.PI*.25)
        for(let n=0;n<4;n++)tube([X,y(n),z+n*4.5],[X,y(n+1),z+(n+1)*4.5],j===3?.038:.016,wire,0,4)
      }
    }
  }
}
