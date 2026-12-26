import * as THREE from 'three';

// 은행나무 · Ginkgo biloba, the first cool week of autumn.
// A young maidenhair tree, rooted at the centre of the trunk flare.
export const view = [.400,.283,1];

const {sin,cos,abs,PI,min,max,pow}=Math;
const tau=PI*2;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
const up=vec(0,1,0);
const radial=a=>vec(sin(a),0,cos(a));
const offset=(p,d,k)=>p.clone().addScaledVector(d,k);
const color=(hex,m=1)=>new THREE.Color(hex).multiplyScalar(m);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>min(1,max(0,t));

export function createProp() {
  const tree=new THREE.Group();
  tree.name='은행나무';
  let seed=5451029;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(lo,hi)=>mix(lo,hi,rand());
  function batch(name,roughness,twoSided=false) {
    return {name,roughness,twoSided,p:[],c:[],uv:[],w:[]};
  }
  const bark=batch('Ginkgo | ridged silver-brown bark',.92);
  const lamina=batch('Gold and citron | pleated fan blades',.73,true);
  const stalk=batch('Ochre leaf stalks and short spurs',.81,true);
  const node=(p,c,w,u=0,t=0)=>({p,c,w,u,t});
  function face(b,a,d,e){
    for(const q of [a,d,e]){
      b.p.push(q.p.x,q.p.y,q.p.z);
      b.c.push(q.c.r,q.c.g,q.c.b);
      b.uv.push(q.u,q.t);
      b.w.push(clamp(q.w));
    }
  }
  const quad=(b,a,d,e,f)=>{face(b,a,d,e);face(b,a,e,f);};
  const trunkWeight=y=>.32*pow(clamp(y/4.15),1.65);

  // Transport one bark profile from joint to joint so that the furrows
  // continue around the bends, flaring gently above the ground.
  function woody(points,radii,weights,sides,kind) {
    const trunk=kind==='trunk',root=kind==='root';
    const values=Array.from({length:sides},(_,i)=>
      (trunk&&i%3===0?.70:.96)*range(.78,1.15));
    const cuts=Array.from({length:sides},(_,i)=>
      (trunk&&i%3===0?.91:1)*range(.946,1.049));
    const phase=range(0,tau);
    let prev,x;
    for(let i=0;i<points.length;i++){
      const p=points[i],t=i/(points.length-1);
      const d=points[min(i+1,points.length-1)].clone().sub(points[max(0,i-1)]).normalize();
      if(!x)x=vec(1,0,0);
      if(abs(d.dot(x))>.96)x=vec(0,0,1);
      x.addScaledVector(d,-x.dot(d)).normalize();
      const y=d.clone().cross(x),row=[];
      const sun=clamp(.13+p.y*.155+(!trunk&&!root?.25*t:0));
      const base=color(0x4a3833).lerp(color(0x956742),sun);
      if(!root&&!trunk)base.lerp(color(0x9c7038),.22*t);
      for(let j=0;j<sides;j++){
        const a=phase+tau*j/sides+.37*t+.041*sin(i*.92+j*.36);
        const r=radii[i]*cuts[j]*(1+.037*sin(2.13*i+j));
        const q=offset(offset(p,x,r*cos(a)),y,r*sin(a));
        if(root||trunk)q.y=max(0,q.y);
        if(trunk&&i===0)q.y=0;
        const c=base.clone().multiplyScalar(values[j]*(.90+.12*sin(i*.68+j*1.37)));
        if(q.y<.12)c.multiplyScalar(.72+.28*q.y/.12);
        if(kind==='root'&&j%2===0)c.lerp(color(0x776542),.26);
        row.push(node(q,c,weights[i],j/sides,t));
      }
      if(!i) {
        for(let j=1;j<sides-1;j++)face(bark,row[0],row[j+1],row[j]);
      }else {
        for(let j=0;j<sides;j++){
          const k=(j+1)%sides;
          quad(bark,prev[j],prev[k],row[k],row[j]);
          if(trunk&&i<11&&(i*7+j*3)%5<3){
            // Long, broken plates of silvery bark, with a recessed-looking
            // seam between their warm sunlit faces and the cooler sides.
            const n=prev[k].p.clone().sub(prev[j].p)
              .cross(row[j].p.clone().sub(prev[j].p)).normalize();
            function ridge(u,t,h,tint){
              const a=prev[j].p.clone().lerp(prev[k].p,u),b=row[j].p.clone().lerp(row[k].p,u);
              const pos=a.lerp(b,t).addScaledVector(n,h);
              return node(pos,tint,trunkWeight(pos.y),u,t);
            }
            const r=.42+.18*sin(i+j*3);
            const tip=ridge(r-.14,.033,.0016,prev[j].c);
            const head=ridge(r+.14,.91,.0019,row[j].c);
            const lit=ridge(r-.126,.57,.0039,color(0x886454,.72+.17*sin(i+3*j)));
            const dark=ridge(r+.086,.45,.0034,color(0x4b3430,.64));
            const spine=ridge(r,.49,.0053,color(0x836450,.80));
            face(bark,tip,spine,lit);face(bark,lit,spine,head);
            face(bark,spine,tip,dark);face(bark,spine,dark,head);
          }
        }
      }
      prev=row;
    }
    for(let i=1;i<sides-1;i++)face(bark,prev[0],prev[i],prev[i+1]);
  }

  const trunk=[
    [0,0,0,.194],[-.014,.116,.009,.168],[.010,.299,.025,.134],
    [.031,.551,.018,.121],[.017,.824,-.008,.108],[-.013,1.02,-.012,.100],
    [-.026,1.234,-.007,.094],[.012,1.452,.007,.088],[.045,1.664,.026,.078],
    [.056,1.878,.016,.071],[.049,2.075,-.015,.066],[.017,2.289,-.011,.061],
    [.009,2.49,-.014,.055],[-.006,2.704,.001,.045],[-.011,2.906,-.019,.038],
    [.021,3.081,-.047,.032],[.067,3.290,-.052,.026],[.074,3.478,-.030,.020],
    [.066,3.692,-.019,.015],[.105,3.884,-.036,.011],[.121,4.038,-.058,.006]
  ];
  const spine=trunk.map(([x,y,z])=>vec(x,y,z));
  woody(spine,trunk.map(p=>p[3]),spine.map(p=>trunkWeight(p.y)),18,'trunk');
  for(let i=0;i<7;i++){
    const a=i*tau/7+.22*rand(),r=range(.262,.385),d=radial(a);
    const path=[offset(vec(0,range(.222,.409),.019),d,.085),
      offset(vec(0,.132,.011),d,.128),offset(vec(0,.047,.008),d,r*.69),
      offset(vec(0,.009,.008),radial(a+.16),r)];
    woody(path,[.048,.064,.054,.013],[0,0,0,0],7,'root');
  }

  // A leaf grows from a narrow petiole, then unfolds into two unequal
  // radiating lobes. The valley, rippled edge and rolled shoulders vary.
  const hues=[0xd7950a,0xe2ad13,0xe5b923,0xc8aa11,0xe89a0a,0xb4a424,0xe0af10];
  function fan(p,a,pitch,length,baseWeight,hue,vigour) {
    const d=radial(a).multiplyScalar(cos(pitch)).addScaledVector(up,sin(pitch));
    const across=radial(a+PI/2).applyAxisAngle(d,range(-.76,.76));
    const normal=d.clone().cross(across);
    const stem=length*range(.32,.54);
    const joint=offset(offset(p,d,stem),up,.011);
    const rootWeight=mix(baseWeight,1,.27),tipWeight=min(1,range(.905,1.024));
    const base=color(0x928331,vigour),line=color(0xc69a24,vigour);
    const pa=node(offset(p,across,-.0033),base,baseWeight,0,0);
    const pb=node(offset(p,across,.0033),base,baseWeight,1,0);
    const pc=node(offset(joint,across,.0023),line,rootWeight,1,1);
    const pd=node(offset(joint,across,-.0023),line,rootWeight,0,1);
    quad(stalk,pa,pb,pc,pd);
    const gold=color(hue,vigour);
    const weather=clamp((2.63-p.y)*.82);
    gold.lerp(color(0x9aa321),weather*.53*(.5+.5*sin(5.3*p.x+2.2*p.y-3*p.z)));
    const bright=gold.clone().lerp(color(0xffd332,vigour),range(.22,.44));
    const underside=gold.clone().lerp(color(0x6d8121),range(.25,.66)).multiplyScalar(.72);
    const hinge=node(joint,underside,rootWeight,.5,0);
    const vein=node(offset(offset(joint,d,length*.32),normal,length*.027),
      gold.clone().multiplyScalar(.93),mix(rootWeight,tipWeight,.36),.5,.32);
    const rim=[];
    const split=range(.59,.86),fold=range(.15,.31),twist=range(-.18,.18);
    const width=range(.92,1.22),lean=range(-.15,.15);
    for(let i=0;i<=10;i++) {
      const s=i/5-1,theta=s*width;
      const r=(i===5?split:(1-.13*s*s+lean*s+(i%2?.017:-.014)))*length;
      const side=sin(theta)*r;
      const roll=length*(-fold*cos(theta)+.13*abs(s)+twist*s+.029*cos(i*PI));
      const q=offset(offset(offset(joint,d,r*cos(theta)),across,side),normal,roll);
      const c=i===5?gold.clone().multiplyScalar(.81):
        bright.clone().multiplyScalar((i%2===0?.91:1.06)*(1-.10*abs(s)));
      rim.push(node(q,c,tipWeight,.5+side/(length*2),r*cos(theta)/length));
    }
    const pleated=length>.171;
    if(pleated)face(lamina,hinge,rim[0],vein);
    for(let i=0;i<10;i++)face(lamina,pleated?vein:hinge,rim[i],rim[i+1]);
    if(pleated)face(lamina,vein,rim[10],hinge);
  }
  function rosette(p,a,w,count,size,tilt=0) {
    const shade=range(.82,1.11)*(.79+.24*clamp((p.y-1.38)/2));
    const primary=hues[Math.floor(rand()*hues.length)];
    for(let j=0;j<count;j++){
      const direction=a+j*2.39996+range(-.27,.27);
      const elevation=mix(-.61,1.10,(j+.12)/count)+range(-.18,.17)+tilt;
      const hue=rand()<.69?primary:hues[Math.floor(rand()*hues.length)];
      fan(p,direction,elevation,range(.135,.188)*size,w,hue,shade*range(.86,1.02));
    }
  }
  // Long shoots carry alternate dwarf shoots. Their leaf clusters grow
  // directly out of the joints, including those on the inside of the crown.
  function lateral(start,a,rise,reach,weight,side,scale) {
    const q=offset(offset(start,radial(a),reach*.34),up,.29*rise);
    const r=offset(offset(start,radial(a+.12*side),reach*.76),up,.57*rise);
    const top=offset(offset(start,radial(a+.19*side),reach),up,rise);
    const mid=mix(weight,.68,.48);
    woody([start,q,r,top],[.017,.012,.008,.004],[weight,mid,.61,.68],5,'twig');
    rosette(q,a-.92*side,mid,4,.90*scale,-.04);
    rosette(r,a+.88*side,.61,5,scale);
    rosette(top,a,.68,6,scale,.12);
  }
  function limb(index,tx,ty,tz,scale) {
    const p=spine[index],delta=vec(tx,ty,tz).sub(p);
    const a=Math.atan2(delta.x,delta.z),cross=radial(a+PI/2);
    const sweep=range(-.120,.120),radius=trunk[index][3]*range(.49,.59);
    const branch=[],weights=[];
    const template=[[0,0],[.15,.18],[.334,.33],[.506,.41],[.69,.55],[.838,.675],[.942,.822],[1,1]];
    const fractions=[1.12,.95,.79,.66,.53,.38,.23,.12];
    template.forEach(([x,y],j)=>{
      const q=p.clone().add(vec(delta.x*x,delta.y*y,delta.z*x));
      q.addScaledVector(cross,sin(x*PI)*sweep+.038*sin(4*x*PI));
      branch.push(q);
      weights.push(mix(trunkWeight(p.y),.58,pow(j/7,1.22)));
    });
    woody(branch,fractions.map(f=>max(.0037,f*radius)),weights,7,'branch');
    const s=rand()<.5?1:-1;
    for(let j=0;j<3;j++){
      const sign=j===1?-s:s;
      const k=j+2;
      const reach=range(.285,.455)*scale;
      lateral(branch[k],a+sign*range(.69,1.25),
        range(.34,.57)*scale,reach,weights[k],sign,scale);
    }
    for(let i=4;i<=7;i++)
      rosette(branch[i],a+(i%2?1:-1)*.63,weights[i],i<7?5:7,scale,i===7?.10:-.06);
  }
  [
    [5,-1.435,1.960,.240,1.07],[6,.42,2.135,-1.088,1.01],
    [7,1.330,2.128,.432,1.11],[8,-.463,2.462,-1.02,1.03],
    [9,-.190,2.468,1.087,1.03],[10,-1.106,2.846,.103,1.05],
    [11,.895,3.138,-.548,1.0],[12,.93,3.282,.665,1.01],
    [13,-.482,3.424,.635,.96],[14,-.467,3.621,-.608,.95],
    [15,.522,3.846,-.168,.86]
  ].forEach(args=>limb(...args));
  for(let i=14;i<21;i++){
    const a=i*2.4+.16;
    if(i>=16&&i<20)lateral(spine[i],a,range(.29,.454),range(.165,.376),
      trunkWeight(spine[i].y),i%2?1:-1,.88);
    rosette(spine[i],a,trunkWeight(spine[i].y),i===20?9:6,.98,.18);
  }
  lateral(spine[6],-.645,.437,.461,trunkWeight(spine[6].y),-1,.86);
  for(const b of [bark,stalk,lamina]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.w,1));
    g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({
      name:b.name,roughness:b.roughness,vertexColors:true,side:b.twoSided?THREE.DoubleSide:THREE.FrontSide
    });
    const mesh=new THREE.Mesh(g,m);
    mesh.name=b.name;
    tree.add(mesh);
  }
  return tree;
}
