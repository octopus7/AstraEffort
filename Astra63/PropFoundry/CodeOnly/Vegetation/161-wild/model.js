import * as THREE from 'three';

// 마른 덤불. The crown of the root sits at the origin, with the broken
// branch reaching towards +X. Designed for rotation in patches of scrub.
export const view = [.39,.34,1];

export function createProp() {
  const bush = new THREE.Group();
  bush.name='마른 덤불';
  const v=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI}=Math;
  const up=v(0,1,0),xaxis=v(1,0,0);
  let seed=193231;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand();
  const col=(hex,value=1)=>new THREE.Color(hex).multiplyScalar(value);
  const batch=name=>({name,xyz:[],rgb:[],uv:[]});
  const wood=batch('Split scrub bark | raw umber to sunbleached tips');
  const leaf=batch('Dry curled leaves | copper, ochre and parchment');
  const husk=batch('Old seed husks | honey straw');
  function tri(buf,a,b,c,ca,cb=ca,cc=ca){
    for (const p of [a,b,c]) {
      buf.xyz.push(p.x,p.y,p.z);
      buf.uv.push(p.x+.23*p.z,p.y-.12*p.z);
    }
    for (const s of [ca,cb,cc]) buf.rgb.push(s.r,s.g,s.b);
  }
  function off(p,d,l){return p.clone().addScaledVector(d,l)}
  function dir(a,r,y) { return v(r*cos(a),y,r*sin(a)); }
  function frame(t){
    const x=(Math.abs(t.y)>.91?xaxis:up).clone().cross(t).normalize();
    return [x,t.clone().cross(x).normalize()];
  }
  // Angular, lightly fluted stems with a continuous transported cross section.
  function stem(points,radii,n,light=1,stump=false){
    let x,prev,last;
    const bark=Array.from({length:n},()=>range(.72,1.16));
    const phase=rand()*6;
    points.forEach((p,i)=>{
      const d=points[Math.min(i+1,points.length-1)].clone()
        .sub(points[Math.max(0,i-1)]).normalize();
      if(!i)[x]=frame(d);
      x.addScaledVector(d,-x.dot(d)).normalize();
      const y=d.clone().cross(x);
      const row=[];
      const t=i/(points.length-1),glaze=.67+.40*t+.18*rand();
      const base=col(0x6e3826).lerp(col(0xb57039),Math.min(1,p.y*1.04+t*.32))
        .multiplyScalar(light*glaze);
      for(let j=0;j<n;j++){
        const a=phase+2*PI*j/n+t*.50;
        const r=radii[i]*(.92+.13*sin(4*a+phase));
        const point=off(off(p,x,r*cos(a)),y,r*sin(a));
        if(p.y===0)point.y=0;
        row.push(point);
      }
      if(prev){
        for(let j=0;j<n;j++){
          const k=(j+1)%n;
          const ca=last.clone().multiplyScalar(bark[j]),cb=base.clone().multiplyScalar(bark[j]);
          tri(wood,prev[j],prev[k],row[k],ca,ca,cb);
          tri(wood,prev[j],row[k],row[j],ca,cb,cb);
        }
      }else{
        for(let j=1;j<n-1;j++)tri(wood,row[0],row[j+1],row[j],col(0x512b20));
      }
      prev=row;last=base;
    });
    for(let j=1;j<n-1;j++)tri(wood,prev[0],prev[j],prev[j+1],stump?col(0xdda25f):last);
  }

  const pigments=[0xca8235,0xc59347,0xa75e27,0xb66f2d,0xe2ae56,0xe1b872,0xa9602e];
  function curl(p,a,length,attitude) {
    const reach=dir(a,length,0),cross=dir(a+PI/2,1,0);
    const side=range(-.45,.45),roll=range(-1.08,1.08),curve=range(.31,.87);
    const w=length*range(.145,.222);
    const color=col(pigments[Math.floor(rand()*pigments.length)],range(.88,1.09));
    const base=color.clone().multiplyScalar(.58),rim=color.clone().lerp(col(0xffcf78),.42);
    function at(t) {
      return off(off(off(p,reach,t),cross,side*t*t*length),up,length*(t*attitude-curve*t*t));
    }
    function section(t,b) {
      const c=at(t),normal=off(cross.clone().multiplyScalar(cos(roll+t*.4)),up,sin(roll+t*.4));
      const left=off(c,normal,w*b),right=off(c,normal,-w*b);
      c.y+=w*.56;
      return [left,c,right];
    }
    const [l,m,r]=section(.37,1),[ll,mm,rr]=section(.72,.76),tip=at(1);
    const shade=color.clone().multiplyScalar(.7);
    const back=color.clone().multiplyScalar(.68);
    function skin(a,b,c,ca,cb,cc){
      tri(leaf,a,b,c,ca,cb,cc);
      tri(leaf,c,b,a,back,back,back);
    }
    skin(p,l,m,base,rim,color);skin(p,m,r,base,color,shade);
    skin(l,ll,m,rim,color,color);skin(m,ll,mm,color,color,rim);
    skin(m,mm,rr,color,rim,shade);skin(m,rr,r,color,shade,shade);
    skin(ll,tip,mm,color,rim,rim);skin(mm,tip,rr,rim,rim,shade);
  }

  // Each little capsule has three open valves and a dark hollow centre.
  function pod(p,d,size){
    const [x,y]=frame(d),phase=rand()*6;
    function edge(angle,r,z){
      return off(off(off(p,d,size*z),x,cos(angle)*size*r),y,sin(angle)*size*r);
    }
    for(let i=0;i<3;i++){
      const a=phase+i*2*PI/3;
      const l=edge(a-PI/3,.60,.64),r=edge(a+PI/3,.60,.64),
        m=edge(a,.76,.83),tip=edge(a,.62,1.52);
      const dark=col(0x794128),mid=col(0xbe7739),lit=col(0xedae5a);
      tri(husk,p,r,m,dark,mid,lit);tri(husk,p,m,l,dark,lit,mid);
      tri(husk,l,m,tip,mid,lit,lit);tri(husk,m,r,tip,lit,mid,lit);
      tri(husk,l,tip,r,dark,mid,dark);
    }
  }
  function twig(p,a,scale,altitude,rich) {
    const side=rand()<.5?-1:1;
    const len=range(.095,.168)*scale;
    const q=off(p,dir(a,.41,altitude*.48),len);
    const r=off(q,dir(a+side*.46,.30,altitude*.23),len);
    const top=dir(a-side*.21,.24,altitude*.42+.05);
    const t=off(r,top,len);
    stem([p,q,r,t],[.005,.004,.0027,.0012].map(k=>k*scale),4,1.29);
    if(rand()<.64) {
      const spike=off(q,dir(a-side*1.24,.22,.33),len);
      stem([q,spike],[.0028,.00055],4,1.43);
    }
    if(rich || rand()<.20){
      const size=range(.045,.077)*scale;
      curl(q,a+side*.84,size,range(.15,.68));
      if(rand()<.84)curl(r,a-side*1.15,.88*size,range(-.13,.78));
      if(rand()<.45)curl(t,a,.73*size,range(.12,.88));
    }
    if(rand()<.24)pod(t,top.normalize(),range(.012,.021)*scale);
  }
  function arm(p,a,scale,angle,rich) {
    const sign=rand()<.5?-1:1;
    const step=range(.18,.26)*scale;
    const q=off(p,dir(a,.27,angle*.32),step);
    const r=off(q,dir(a+sign*.34,.38,angle*.19),step);
    const s=off(r,dir(a+sign*.03,.21,angle*.38),step);
    const t=off(s,dir(a+sign*.52,.12,angle*.26),step);
    stem([p,q,r,s,t],[.010,.0085,.006,.0042,.0015].map(k=>k*scale),5,1.08);
    twig(q,a-sign*1.17,.84*scale,.80,rich);
    twig(r,a+sign*1.09,scale,range(.46,1.30),rich);
    twig(s,a-sign*.53,.82*scale,range(.55,.91),rich);
    if(rand()<.58)curl(t,a+.52*sign,.055*scale,range(.06,1.06));
  }
  // Low outward fans and a few high, gnarled leaders. Different forks carry
  // their leaves in small groups so that bare twigs remain part of the outline.
  for(let i=0;i<9;i++){
    const a=i*2.39996+.23;
    const tall=i>=6;
    const r=tall?range(.065,.195):range(.236,.369);
    const h=tall?range(.521,.626):range(.262,.468);
    const side=i%2===0?1:-1;
    const root=dir(a,tall?.023:.060,0);
    const p=[root,dir(a+.20*side,.065+r*.065,.087*h),
      dir(a+.19*side,.059+r*.21,.234*h),dir(a-.19*side,.048+r*.43,.414*h),
      dir(a-.09*side,.043+r*.63,.526*h),dir(a+.09*side,.018+r*.76,.767*h),
      dir(a-.026*side,.008+r*.93,.851*h),dir(a+.09*side,r,h)];
    stem(p,[.021,.023,.017,.013,.011,.008,.005,.0017],7,.96);
    arm(p[2],a+.66*side,.96,.66,i%2===0);
    arm(p[4],a-.69*side,1.03,tall?.82:.72,i%3!==1);
    arm(p[5],a+.76*side,.90,.64,i%2===1);
    twig(p[6],a-.78*side,1.06,.99,i%3===0);
    if(rand()<.65)pod(p[7],p[7].clone().sub(p[6]).normalize(),.022);
    const spur=off(p[3],dir(a+1.69*side,.046,.057),1);
    stem([p[3],spur],[.009,.0046],5,.91,true);
  }
  for(let i=0;i<4;i++){
    const a=.89+i*PI/2;
    const p=dir(a,.036,0),q=dir(a-.08,.082,.068),r=dir(a-.22,.188,.091);
    stem([p,q,r],[.013,.011,.007],6,.87);
    arm(r,a+.39,.85,.48,i!==2);
    twig(q,a-1.19,.72,1,i===3);
  }
  for (const mat of [wood,leaf,husk]) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(mat.xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(mat.rgb,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(mat.uv,2));
    geo.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:mat.name,vertexColors:true,roughness:.80});
    const mesh=new THREE.Mesh(geo,m);mesh.name=mat.name;
    bush.add(mesh);
  }
  return bush;
}
