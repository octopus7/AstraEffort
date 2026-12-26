import * as THREE from 'three';

// 습지 물이끼. The tuft is modelled in centimetres, uploaded in metres.
// Each capitulum carries a fan of spreading branches and a pendant skirt.
export const view = [.395,1.04,1];
const {sin,cos,PI}=Math, tau=2*PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const up=V(0,1,0);
const radial=a=>V(cos(a),0,sin(a));
const tint=(c,k=1)=>new THREE.Color(c).multiplyScalar(k);
const mix=(a,b,t)=>a.clone().lerp(b,t);

export function createProp() {
  const root=new THREE.Group();
  root.name='습지 물이끼';
  let seed=599;
  const rnd=()=>{ seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296; };
  const batches=[];
  function material(name,roughness) {
    const b={name,roughness,p:[],c:[],uv:[],wind:[],tri:[]};
    batches.push(b);
    return b;
  }
  const foliage=material('Sphagnum • water-filled leaf cushions',.71);
  const fibre=material('Sphagnum • amber stems and pendant fascicles',.84);
  const capsule=material('Sphagnum • ripe spore capsules',.42);
  function vertex(b,p,c,u,v,wind) {
    b.p.push(.01*p.x,wind===0?0:.01*p.y,.01*p.z);
    b.c.push(c.r,c.g,c.b);b.uv.push(u,v);
    b.wind.push(Math.max(0,Math.min(wind,1)));
  }

  // A cupped, ovate, clasping scale. The lifted margins curl into a fine beak.
  function leaf(b,base,tip,face,width,baseColour,tipColour,w0,w1,slender=false) {
    const dir=tip.clone().sub(base).normalize();
    const across=face.clone().cross(dir).normalize();
    const normal=dir.clone().cross(across).normalize();
    const tuck=rnd()*.42-.21,j=b.wind.length;
    function put(t,x,z,c) {
      const p=mix(base,tip,t).addScaledVector(across,width*(x+tuck*sin(PI*t))).addScaledVector(normal,z*width);
      vertex(b,p,c,x*.5+.5,t,w0+(w1-w0)*t);
    }
    const mid=mix(baseColour,tipColour,.39);
    const lit=mix(baseColour,tipColour,.81);
    put(0,0,0,baseColour);
    put(.39,-1,.42,mid.clone().multiplyScalar(.85));
    put(.44,0,.15,mid.clone().multiplyScalar(1.08));
    put(.38,1,.49,mid);
    b.tri.push(j,j+1,j+2,j,j+2,j+3);
    if(slender) {
      put(1,tuck,.21,tipColour);
      b.tri.push(j+1,j+4,j+2,j+2,j+4,j+3);
    } else {
      put(.76,-.68,.6,lit);
      put(.78,0,.4,lit.clone().multiplyScalar(1.09));
      put(.745,.62,.67,lit.clone().multiplyScalar(.91));
      put(1,tuck,-.08,tipColour);
      b.tri.push(j+1,j+4,j+2,j+2,j+4,j+5,j+2,j+5,j+3,j+3,j+5,j+6,
        j+4,j+7,j+5,j+5,j+7,j+6);
    }
  }

  // Cross sections specified by a centre, radius, pigment and softness.
  function tube(b,sections,n) {
    let axis=V(0,0,1);
    sections.forEach(([p,r,c,w],i)=>{
      const dir=sections[Math.min(i+1,sections.length-1)][0].clone()
        .sub(sections[Math.max(0,i-1)][0]).normalize();
      if(Math.abs(axis.dot(dir))>.98)axis=V(1,0,0);
      axis=axis.clone().addScaledVector(dir,-axis.dot(dir)).normalize();
      const side=dir.clone().cross(axis),k=b.wind.length;
      for(let j=0;j<n;j++){
        const a=tau*j/n;
        const q=p.clone().addScaledVector(axis,r*cos(a)).addScaledVector(side,r*sin(a));
        vertex(b,q,c,j/n,i/(sections.length-1),w);
        if(i){
          const l=k+j,m=k+(j+1)%n;
          b.tri.push(l-n,m-n,l,m-n,m,l);
        }
      }
      if(i===0||i===sections.length-1){
        for(let j=2;j<n;j++)b.tri.push(k,k+j-(i?1:0),k+j-(i?0:1));
      }
    });
  }
  // Root fibre, cool outer growth, head, and the young light-catching leaf tips.
  const colourways=[
    ['#69522a','#2f6044','#74a43e','#d5e471'],
    ['#72512c','#40683a','#9ab540','#e4c358'],
    ['#68422d','#79512f','#c07831','#f5b345'],
    ['#69422a','#744637','#b04c34','#ed8e44'],
    ['#594d25','#286044','#72a958','#bedb79']
  ].map(row=>row.map(c=>tint(c)));
  // Staggered high hummock, a rust-coloured shoulder and a low, cool apron.
  const locations=[
    [-3.45,-1.04,2.73,1.42,1],[-1.85,-2.31,3.43,1.56,0],[.38,-2.59,3.25,1.58,1],
    [2.5,-2.03,3.34,1.6,2],[4.18,-.63,2.68,1.46,3],
    [-4.3,.75,2.15,1.26,4],[-2.21,.26,3.72,1.8,0],[-.11,-.32,4.06,1.78,1],
    [2.03,.08,3.57,1.67,3],[3.72,1.4,2.45,1.47,2],
    [-2.75,2.18,2.23,1.38,4],[-.94,1.9,2.96,1.63,0],[1.23,1.92,2.62,1.57,1],
    [2.66,2.81,1.78,1.19,4],[.05,3.14,1.65,1.21,4]
  ];
  const hubs=[];
  for(const [px,pz,h,r,palette] of locations){
    const x=.94*px,z=.936*pz;
    const [umber,cool,green,lemon]=colourways[palette];
    const lean=V(.063*x+.18*(rnd()-.5),0,.075*z+.17*(rnd()-.5));
    const phase=tau*rnd();
    const stem=t=>V(x,h*t,z).addScaledVector(lean,t*t);
    const hub=stem(1);
    hubs.push(hub);
    tube(fibre,[[stem(0),.109,mix(umber,cool,.41),0],[stem(.52),.116,mix(umber,cool,.61),.07],
      [stem(.84),.135,cool,.165],[hub,.102,green,.29]],4);

    // Pendant branches wick water up the stem. Their older leaves are ochre below.
    for(let i=0;i<7;i++){
      const a=phase+tau*i/7;
      const outward=radial(a),side=radial(a+PI/2);
      const height=.68+.19*rnd(),w=r*(.57+.24*rnd());
      const base=stem(height);
      const pt=t=>base.clone().addScaledVector(outward,w*(1-(1-t)**3))
        .addScaledVector(side,.13*sin(4*t+i)*t).addScaledVector(up,-(h*height-.045)*t**1.54);
      tube(fibre,[[base,.094,cool,.108],[pt(.37),r*.167,mix(cool,green,.23),.16],
        [pt(.73),r*.147,mix(umber,cool,.49),.08],[pt(1),.031,umber,.005]],3);
      for(let j=0;j<5;j++){
        const t=.18+j*.118;
        const b=pt(t),end=pt(t+.28).addScaledVector(outward,r*(.156+.08*rnd()))
          .addScaledVector(side,r*(j%2?-.121:.121));
        const near=mix(cool,umber,t*.65);
        const far=mix(mix(green,cool,.17),umber,.12+t*.84);
        leaf(fibre,b,end,outward,r*.15,near,far,.1,.19-.1*t,true);
      }
    }

    // Sphagnum's star is a cluster of short branches, each with its own imbricate scales.
    for(let i=0;i<10;i++){
      const inner=i>=5;
      const ang=phase+tau*i/5+(inner?PI/5:0)+.19*(rnd()-.5);
      const out=radial(ang),side=radial(ang+PI/2);
      const len=r*(inner?.55:1.02)*(.92+.19*rnd());
      const curve=(rnd()-.5)*.42,fall=inner?-.145:.26+.22*rnd();
      const lift=inner?.38:.172;
      const p=t=>hub.clone().addScaledVector(out,len*t).addScaledVector(side,curve*r*t*t)
        .addScaledVector(up,r*((inner?-.015:-.097)+lift*sin(t*PI*.79)-fall*t**2));
      const shade=green.clone().multiplyScalar(.87+.17*rnd());
      const shine=mix(green,lemon,(inner?.74:.49)+rnd()*.21);
      // The green keel under overlapping scales also closes the branch tip.
      const a=foliage.wind.length;
      for(let j=0;j<3;j++) {
        const t=j*.415;
        const w=r*(inner?.104:.122)*(1-.23*t);
        for(let k=-1;k<=1;k++){
          const q=p(t).addScaledVector(side,w*k).addScaledVector(up,k===0?-.84*w:0);
          vertex(foliage,q,mix(cool,shade,.18+.91*t),.5+.5*k,t,.23+.28*t);
        }
        if(j)for(let k=0;k<2;k++){
          const b=a+3*j+k;
          foliage.tri.push(b-3,b-2,b,b-2,b+1,b);
        }
      }
      vertex(foliage,p(1.09),shine,.5,1,.64);
      foliage.tri.push(a+6,a+7,a+9,a+7,a+8,a+9);
      const count=inner?5:8;
      for(let j=0;j<count;j++){
        const t=.044+.85*j/count,s=j%2===0?1:-1;
        const at=p(t);
        const end=p(t+.31).addScaledVector(side,r*s*(.18+.038*rnd())*(1-.39*t))
          .addScaledVector(up,r*(.17+.095*rnd())*(1-.37*t));
        const face=up.clone().addScaledVector(side,s*.57);
        leaf(foliage,at,end,face,r*(.119+.045*rnd())*(1-.26*t),
          mix(cool,shade,t*.62+(inner?.23:0)),mix(shade,shine,.25+.73*rnd()),
          .24+.234*t,.52+.36*t,inner&&j<3);
      }
    }
    for(let j=0;j<8;j++){
      const a=phase+j*2.4,d=radial(a);
      const tip=hub.clone().addScaledVector(d,r*(.101+.18*rnd())).addScaledVector(up,r*(.41+.13*rnd()));
      leaf(foliage,hub,tip,d,.159*r,green,mix(green,lemon,.45+.47*rnd()),.25,.76,j%2===0);
    }
  }

  // Brown spherical sporangia on short pale pseudopodia, with a dark operculum.
  for(const [i,a,length,radius] of [[6,-1.43,1.72,.202],[6,1.45,1.42,.168],[7,.16,1.82,.192],
    [9,.31,1.28,.166],[9,2.28,1.56,.187]]){
    const foot=hubs[i],d=radial(a);
    const center=t=>foot.clone().addScaledVector(up,length*t).addScaledVector(d,.46*sin(t*1.45)+.19*t*t);
    tube(foliage,[[center(0),.063,tint('#95ae43'),.24],[center(.56),.046,tint('#cfcb6e'),.49],
      [center(.86),.038,tint('#e5b654'),.78],[center(1),.046,tint('#9a6328'),.92]],6);
    const head=center(1);
    const rows=[[-.43,.14,'#8a512d'],[-.25,.48,'#ab6235'],[.09,.84,'#78432e'],[.56,1,'#6c382a'],
      [1.12,.88,'#7c3f21'],[1.32,.75,'#c58039'],[1.47,.79,'#612f23'],[1.63,.56,'#502920'],[1.72,.17,'#563424']];
    tube(capsule,rows.map(([h,r,c],j)=>[head.clone().addScaledVector(up,radius*h).addScaledVector(d,.24*h*radius),
      r*radius,tint(c),.92+.08*j/8]),10);
  }

  for(const b of batches){
    const g=new THREE.BufferGeometry();
    for(const [name,size,data] of [['position',3,b.p],['color',3,b.c],['uv',2,b.uv],['windWeight',1,b.wind]])
      g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    g.setIndex(b.tri);g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:b.name,side:THREE.DoubleSide,vertexColors:true,roughness:b.roughness});
    const mesh=new THREE.Mesh(g,m);mesh.name=b.name;root.add(mesh);
  }
  return root;
}
