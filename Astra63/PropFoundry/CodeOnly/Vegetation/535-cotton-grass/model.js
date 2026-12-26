import * as THREE from 'three';

// 솜풀 군락 — three adjoining tussocks of hare's-tail cottongrass.
// The origin is at the central crown on the peat surface. Dimensions below are cm.
export const view = [.34,.20,1];

export function createProp(){
  const group=new THREE.Group();
  group.name='솜풀 군락';
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
  const C=col=>new THREE.Color(col);
  const {sin,cos,PI,abs,pow}=Math, tau=2*PI;
  const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const tint=(a,b,t)=>C(a).lerp(C(b),clamp(t));
  const radial=a=>V(cos(a),0,sin(a));
  let seed=535;
  function rand(a=0,b=1){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return lerp(a,b,seed/4294967296);
  }

  function batch(name,roughness){
    const xyz=[],rgb=[],uv=[],weights=[],index=[],seams=[];
    function patch(n,m,f,close=false){
      const start=weights.length;
      for(let i=0;i<=n;i++){
        const base=start+i*(m+1);
        if(close)seams.push([base,base+m]);
        for(let j=0;j<=m;j++){
          const [p,c,w]=f(i/n,j/m,i,j);
          xyz.push(.01*p.x,.01*p.y,.01*p.z); rgb.push(c.r,c.g,c.b);
          uv.push(i/n,j/m);weights.push(clamp(w));
          if(i&&j){
            const k=base+j,h=k-m-2;
            index.push(h,k-1,k,h,k,h+1);
          }
        }
      }
    }
    function finish(){
      const g=new THREE.BufferGeometry();
      for(const [name,arr,itemSize] of [['position',xyz,3],['color',rgb,3],
          ['uv',uv,2],['windWeight',weights,1]]){
        g.setAttribute(name,new THREE.Float32BufferAttribute(arr,itemSize));
      }
      g.setIndex(index);g.computeVertexNormals();
      const N=g.attributes.normal;
      for(const [i,j] of seams){
        const normal=V().fromBufferAttribute(N,i).add(V().fromBufferAttribute(N,j)).normalize();
        N.setXYZ(i,normal.x,normal.y,normal.z);N.setXYZ(j,normal.x,normal.y,normal.z);
      }
      const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({
        name,vertexColors:true,side:THREE.DoubleSide,roughness
      }));
      mesh.name=name;group.add(mesh);
    }
    return {patch,finish};
  }
  const reed=batch('Glaucous sedge, copper sheaths and glumes',.62);
  const silk=batch('Ivory cotton and pale flax fibres',.92);

  // A grass blade starts folded, twists as it opens, then turns over at the tip.
  // Each of the two sides has a different glaze on its way to the pale central rib.
  function blade(root,a,reach,height,arch,width,age,initial=0){
    const dir=radial(a),cross=radial(a+PI/2);
    const bend=rand(-.21,.21)*reach, twist=rand(-1.48,1.48), curl=rand(.4,1.28);
    const tipDrift=rand(.045,.144)*(height+arch*.46);
    const dry=age>.8, straw=age>.64;
    const base=tint(0x103b37,0x6a3a21,.14+.71*age);
    const fresh=tint(0x177065,0x7d963d,age*1.61);
    const mid=dry?tint(0xaf6226,0xb88a3f,rand()):straw?tint(fresh,0xbd993e,.61):fresh;
    const tip=straw?tint(0xd47b36,0xffdb80,rand()):tint(0xa3bf51,0xf4c45a,age);
    const opening=rand(.31,.62);
    reed.patch(reach>16?10:8,2,(s,t,i,j)=>{
      const w=2*t-1,h=height*s+arch*4*s*(1-s);
      const sw=width*pow(1.004-s,.71)*(.64+.64*sin(PI*.81*s));
      const theta=twist*s+.15*sin(7*s);
      const x=reach*(opening*s+(1-opening)*s*s);
      const p=root.clone().addScaledVector(dir,x)
        .addScaledVector(cross,bend*s*s+sw*w*cos(theta));
      p.y+=h+sw*w*sin(theta);
      p.x+=tipDrift*s*s;
      if(j===1){
        const slope=height+4*arch*(1-2*s),u=reach*(opening+2*s*(1-opening));
        const n=Math.max(.01,Math.hypot(slope,u));
        p.addScaledVector(dir,.36*sw*slope/n);
        p.y-=.36*sw*u/n;
      }
      p.addScaledVector(dir,-curl*pow(s,8)*.5);
      if(i===0 && root.y===0)p.y=0;
      const c=tint(base,mid,pow(s,.69)*1.63);
      c.lerp(tip,pow(s,dry?1.3:2.84)*(.73+.27*age));
      c.multiplyScalar([.79,1.24,.98][j]*(.86+.14*sin(PI*s)));
      return [p,c,initial+(.97-initial)*pow(s,1.67)];
    });
  }

  function cotton(p,axis,radius,length,phase,maturity){
    const A=V(0,0,1).cross(axis).normalize(),B=A.clone().cross(axis);
    const radialAt=a=>A.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a));
    const wind=s=>.68+.225*s;
    function puff(s,angle,lift=0,radialS=s){
      const v=clamp(radialS,.0005,.9995);
      const fullness=pow(sin(PI*v),.492)*(.82+.30*v);
      const uneven=1+.054*sin(5*angle+phase+s*2)+.037*cos(3*angle-1.72*s)+
        .031*sin(9*angle+phase+2.5*s);
      const y=s+.024*fullness*sin(4*angle+phase+s*3);
      const pt=p.clone().addScaledVector(axis,y*length)
        .addScaledVector(radialAt(angle),radius*(fullness*uneven+lift));
      pt.x+=radius*(.47*s*s+.075*sin(PI*s));
      return pt;
    }
    const cool=tint(0x95929e,0xa2b1c6,maturity), ivory=tint(0xeacb8d,0xfff2d7,maturity);
    function fiber(s,a){
      const c=tint(cool,ivory,.075+1.46*s+.092*cos(a*3+phase)+.067*sin(5*a-1.69*s));
      c.lerp(C(0xfff9ef),.27*s);
      return c.multiplyScalar(.825+.107*cos(4*a+phase+2*s)+.065*sin(a+phase));
    }
    silk.patch(8,11,(s,t)=>{
      const angle=t*tau;
      return [puff(s,angle),fiber(s,angle).multiplyScalar(.88),wind(s)];
    },true);

    // Broad locks follow the rounded envelope. A second, sparse pass breaks up
    // their edges with thin combed hairs, all attached beneath the visible shell.
    for(let j=0;j<46;j++){
      const hair=j>=18,crown=(j%3===0);
      const angle=j*2.39996+phase+rand(-.16,.16);
      const begin=crown?rand(.36,.65):rand(.008,.30);
      const end=crown?rand(1.014,1.145):rand(.554,.953);
      const drift=rand(-.35,.32);
      const span=hair?rand(.031,.068):rand(.19,.359);
      const tip=(hair?rand(.19,.42):rand(.103,.235))*(crown?.49:1);
      const tone=rand(.83,1.13);
      silk.patch(hair?4:5,hair?1:2,(u,v,i,k)=>{
        const w=2*v-1,s=lerp(begin,end,u),shape=sin(PI*pow(u,1.33));
        const a=angle+drift*u+span*w*(.025+.98*shape);
        const lift=-.068*(1-u)+tip*pow(u,.72)+(!hair&&k===1?.073*shape:0);
        const envelope = s<.78?s:.78+.206*Math.tanh((s-.78)*5.54);
        const pt=puff(s,a,lift,envelope);
        if(hair)pt.x+=radius*.164*u*u;
        const c=fiber(s,a).multiplyScalar(tone*(hair?1.14:k===1?1.055:.945));
        return [pt,c,wind(s)+.076*u];
      });
    }

    // Chestnut scales remain visible at the base of the ripe seed head.
    for(let i=0;i<7;i++){
      const a=phase+i*tau/7, end=rand(.17,.325),opening=rand(.029,.138);
      const gold=tint(0xbb6b27,0xedbb62,rand());
      reed.patch(3,2,(s,v,k,j)=>{
        const w=2*v-1, t=s*end;
        const angle=a+w*[.21,.54,.25,.014][k]+s*.08;
        const pt=puff(t,angle,opening*s+(j===1?.048:.012)*sin(PI*s));
        if(k===0)pt.addScaledVector(axis,-.68);
        const color=tint(0x482219,gold,.045+.82*pow(s,1.27));
        return [pt,color.multiplyScalar(j===1?.74:1.03),.67+.092*s];
      });
    }
  }

  function stalk(root,tip,lean,size,ripe){
    const height=tip.y, width=rand(.193,.257)*size;
    const axis=lean.clone().normalize();
    const bend=rand(-2.87,1.78);
    const v1=root.clone().lerp(tip,.17).add(V(bend,height*.205,rand(-1.65,1.61)));
    const v2=tip.clone().addScaledVector(axis,-height*.32);
    const stem=new THREE.CubicBezierCurve3(root,v1,v2,tip);
    const warm=rand(.12,.92);
    const color=tint(0x527941,0x928532,warm);
    const pose=Array.from({length:11},(_,i)=>{
      const s=i/10,n=stem.getTangent(s);
      const a=V(0,0,1).cross(n).normalize();
      return [stem.getPoint(s),a,a.clone().cross(n)];
    });
    reed.patch(10,5,(s,t,i)=>{
      const [p,a,b]=pose[i],angle=tau*t;
      const r=width*(1.34-.79*s+.34*pow(s,8));
      const pt=p.clone().addScaledVector(a,r*cos(angle)).addScaledVector(b,r*sin(angle));
      if(!i)pt.y=0;
      const shade=tint(0x554023,color,s*2.51).lerp(C(0xe7b452),pow(s,3)*.84);
      return [pt,shade.multiplyScalar(.89+.213*cos(angle)),.68*pow(s,1.54)];
    },true);
    const joint=rand(.23,.4),dt=.081;
    const p=stem.getPoint(joint);
    const a=rand(0,tau);
    reed.patch(3,5,(s,t,i)=>{
      const angle=tau*t;
      const h=joint-dt+dt*s+.005*s*cos(angle);
      const pt=stem.getPoint(h).addScaledVector(radial(angle),width*[1,1.32,1.47,1.07][i]);
      return [pt,tint(0x6b4727,0xc49739,s),.68*pow(h,1.54)];
    },true);
    blade(p,a,rand(4.7,10.2),rand(5,10.22),rand(1.31,3.42),rand(.38,.59),rand(.16,.71),.68*pow(joint,1.54));
    cotton(tip,axis,2.49*size,5.94*size,rand(0,tau),ripe);
  }

  const crowns=[V(),V(-10.8,0,1.81),V(11.4,0,-4.64)];
  for(const [idx,x,y,z,kx,kz,s,b] of [
    [0,-4.3,52.37,-3.5,.149,.11,1.15,1],
    [0,9.72,44.81,-4.81,.399,-.11,.97,.85],
    [0,2.61,33.34,5.3,.26,.28,.92,.62],
    [0,-8.42,36.67,4.1,-.096,.22,1.1,.98],
    [1,-17.65,41.35,.25,-.113,-.05,.91,.74],
    [1,-23.56,33,7.64,-.461,.16,1.07,.94],
    [1,-9.85,26.97,8.99,.114,.28,.78,.47],
    [2,18.28,37.87,-7.2,.451,-.21,1.08,.96],
    [2,25.26,28.4,-4.3,.611,.19,.92,.9],
    [2,12.31,28.26,3.75,.199,.23,.85,.65]
  ]){
    const root=crowns[idx].clone().addScaledVector(radial(rand(0,tau)),rand(.43,2.69));
    stalk(root,V(x,y,z),V(kx,1,kz),s,b);
  }

  for(let j=0;j<crowns.length;j++){
    const count=j===0?32:26, scale=j===0?1:.84;
    for(let i=0;i<count;i++){
      const a=2.39996*i+j*.93+rand(-.11,.11);
      const open=i/count;
      const root=crowns[j].clone().addScaledVector(radial(a),rand(.42,1.53)+2.32*open);
      const reach=(3+open*rand(12.6,22.6))*scale;
      const rise=(rand(20,34)*(1-open)+1.1)*scale;
      const arch=rand(3.5,10.8)*(.58+.63*open)*scale;
      const age=clamp(rand(.028,.56)+.47*open*open);
      blade(root,a,reach,rise,arch,rand(.57,1.06)*scale,age);
    }
    for(let i=0;i<10;i++){
      const a=i*2.39996+j;
      const root=crowns[j].clone().addScaledVector(radial(a),rand(.35,2.42));
      blade(root,a,rand(7.1,15.6),rand(1.42,4.77),rand(2.56,6.89),rand(.32,.81),rand(.843,1));
    }
  }
  reed.finish(); silk.finish();
  return group;
}
