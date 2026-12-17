import { V,X,Y,Z,PI,sin,cos,abs,mix,min,max,clamp,curve,seq,grain,ramp,pow,clay,timber } from './form.js'

// A family of curved cross sections. The ridge rises above the tall front
// gable, the tiles settle in the middle, and the last few inches flare upward.
const top=[[0,986],[.12,892],[.26,825],[.48,709],[.7,597],[.86,532],[.927,518],[.973,527],[1,548]]
const face=[[0,932],[.16,816],[.34,704],[.57,585],[.74,517],[.855,493],[.928,497],[.991,531],[1,553]]
const sag=(u,z)=>{
  const t=(459-z)/900
  return (231-139*u)*t+(120-81*u)*t*(1-t)
}
const cx=z=>-10-7*cos((z+30)/260)
const span=(side,z)=>side>0?505-18*(459-z)/900:437+28*(459-z)/900
const h=(u,z)=>curve(top,u)-sag(u,z)
export const profile={cx,span,h}
const tx=(u,z,d)=>cx(z)+d*span(d,z)*u
const roofP=(u,z,d)=>V(tx(u,z,d),h(u,z),z)
const palette=[0xb74d2c,0xbf532e,0xb44a2c,0xb0462b,0xa9452b,0xbd5432,0xc65b34]
const roofWood=[0xa66434,0xb37038,0x9d5d2c,0xa45e30]
const rib=(u,z,side)=>{
  const p=roofP(u,z,side)
  const a=roofP(u+.001,z,side).sub(roofP(u-.001,z,side)).normalize()
  const b=Z
  const n=b.clone().cross(a).multiplyScalar(side)
  return {p,n,a}
}

// Mould one thick tile. A scored channel runs down its face, breaking open
// slightly at the toe. Individual lips sag and twist along their width.
function tile(g,side,u0,u1,z0,z1){
  const s=g.style(clay,g.pick(palette),g.rand(.965,1.045))
  const width=z0-z1, length=(u1-u0)*640, score=g.rand(.42,.57)
  const bow=g.rand(2.3,5), roll=g.rand(-2.4,2.4), yaw=g.rand(-.009,.009), lift=g.rand(-1,2.5)
  const thick=g.rand(18.9,22.8)
  const q=8/width
  const cross=[0,q,2*q,.15,.29,score-1.3*q,score-.25*q,score+.24*q,score+1.45*q,.72,.86,1-q*2,1-q,1]
  const L=cross.length-1
  const M=13
  const rows=seq(M+1,i=>i<11?i*.089:i===11?.946:i===12?.976:1)
  const nodes=seq(M+1,i=>seq(L+1,j=>{
    const u=rows[i],v=cross[j], k=sin(PI*v)
    const cut=j===6||j===7, lip=i===M, corner=min(v,1-v)<.08
    const chip=g.rand(-.72,.72)
    const inset=lip?(corner?5*(1-ramp(min(v,1-v),.0,.08)):cut?2.5:0):0
    const a=mix(u0,u1,u)+yaw*(v-.5)*u+(k*3-inset+chip)*u/600
    const z=mix(z0,z1,v)+roll*(u-.5)+grain(s.seed,5*v+u*2)*.97+lip*corner*(v>.5?4:-4)
    const {p,n}=rib(a,z,side)
    const top=lift-18*(1-u)+10*u+bow*k+roll*(v-.5)+1.9*sin(v*PI*4)+grain(s.seed,z/44+u*2.3)*1.2
      +7.7*ramp(abs(z),300,410)*(1-ramp(a,.71,.95))
    const edge=j===0||j===L||lip
    const erosion=edge?g.rand(3.4,5.7):0
    const dent=cut?(2.08+4.1*pow(u,3)):0
    const upper=p.clone().addScaledVector(n,top-erosion-dent)
    const lower=p.clone().addScaledVector(n,top-thick+(edge?2:0))
    const gain=mix(.78,1.065,ramp(u,0,.65))*(cut?.79:1)
    const wear=edge?.84:(i===M-1?.47:cut?.04:j===5||j===8?.32:0)
    return {upper,lower,u:u*length,v:v*width,gain,wear}
  }))
  const pt=(r,upper,edge)=>{
    const {u,v,gain,wear}=r
    // Fold out the ends and the sides on their respective axes.
    const tu=u+(upper||edge!==1?0:u===0?-thick:thick)
    const tv=v+(upper||edge!==2?0:v===0?-thick:thick)
    return g.point(s,upper?r.upper:r.lower,tu,tv,upper?gain*(edge?.95:1):.78,upper?wear:.1)
  }
  g.grid(M,L,(_,__,i,j)=>pt(nodes[i][j],true,false),side>0,true)
  g.grid(M,L,(_,__,i,j)=>pt(nodes[i][j],false,false),side<0)
  for(let end of [0,1]){
    g.grid(1,L,(k,_,__,j)=>pt(nodes[M*end][j],k,1),end?side<0:side>0)
    g.grid(M,1,(_,k,i)=>pt(nodes[i][L*end],k,2),end?side<0:side>0)
  }
}
function ridge(g){
  function shell(z0,z1,r,inner,over){
    const s=g.style(clay,g.pick(palette),over?1.065:.94)
    const L=20,m=over?6:16
    const section=(i,j,outer,edge=0)=>{
      const t=i/m,v=j/L
      const z=mix(z0,z1,t)
      const phi=mix(-.104,PI+.104,v)
      const end=i===0||i===m, lip=j===0||j===L
      const radius=(outer?r:inner)+(end||lip?(outer?-3:2):0)+grain(2+s.seed,z/130+v*1.8)*1.45
      const p=V(cx(z)+radius*cos(phi),927-sag(.045,z)+radius*sin(phi),z)
      const scuff=end||lip?.56:(over&&(i===1||i===m-1)?.28:.07)
      const thick=outer?0:r-inner
      return g.point(s,p,z+(edge===1?(i===0?thick:-thick):0),r*phi+(edge===2?(j===0?-thick:thick):0),outer?1:.83,scuff)
    }
    for(let side of [false,true]){
      g.grid(m,L,(_,__,i,j)=>section(i,j,side),side)
      g.grid(1,L,(k,_,__,j)=>section(m*Number(side),j,k,1),!side)
      g.grid(m,1,(_,k,i)=>section(i,L*Number(side),k,2),!side)
    }
  }
  const joints=[438,225,-5,-226,-420]
  for(let i=0;i<4;i++)shell(joints[i],joints[i+1],67,47,false)
  for(let z of joints)shell(z+32,z-25,77,43,true)
}
function barge(g,sign,side){
  const s=g.style(timber,g.pick(roofWood))
  const z=sign*393
  const at=u=>{
    const v=clamp(u)
    const f=(1-v)*sag(.0,z)+v*sag(1,z)
    return V(tx(v,z,side),curve(face,v)-f*(sign>0?.43:.92),z)
  }
  g.sweep(s,677,t=>{
    const u=.015+t*.985
    const a=at(u+.001).sub(at(u-.001)).cross(Z).normalize().multiplyScalar(-side)
    const b=Z.clone().multiplyScalar(sign)
    const p=at(u).addScaledVector(a,1.7*grain(side,t*5+sign))
    return {p,a,b,w:35+1.2*grain(s.seed,t*5)-19*ramp(u,.87,1),h:47-10*ramp(u,.88,1)}
  },{b:8,cuts:52,gouges:1.15})
}
export function roof(g){
  for(let d of [-1,1]){
    // Solid dark wooden sarking and the supporting eave beam.
    const backing=g.style(timber,0x7b4324)
    g.sweep(backing,851,t=>{
      const z=mix(378,-378,t)
      const u=.829
      return {p:V(tx(u,z,d),h(.894,z)-49,z),a:X,b:Y,w:27,h:26}
    },{b:8,step:14})
    for(let i=0;i<8;i++){
      const s=g.style(timber,0x743919)
      g.grid(7,32,(a,t)=>{
        const u=(i+a)*.116, z=mix(-391,392,t)
        const p=roofP(u,z,d)
        p.y-=63-33*ramp(u,.72,.93)
        return g.point(s,p,z,u*500)
      },d>0)
    }
    g.grid(3,36,(a,t)=>{
      const z=mix(-391,392,t)
      const p=roofP(.928,z,d)
      p.y+=mix(-31,-4,a)
      return g.point(backing,p,z,a*25)
    },d>0)
    const cuts=[.035,.26,.48,.7,.972]
    const limits=[[411,195,-11,-209,-426],[411,167,-61,-271,-426],[411,244,74,-108,-279,-426],[411,270,135,0,-148,-283,-426]]
    for(let i=3;i>=0;i--){
      const row=limits[i]
      for(let j=0;j<row.length-1;j++){
        tile(g,d,cuts[i]-(i?.055:0),cuts[i+1]+g.rand(-.005,.005),row[j],row[j+1]+2)
      }
    }
    for(let sign of [1,-1])barge(g,sign,d)
  }
  ridge(g)
}
