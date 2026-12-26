import * as THREE from 'three';

// 브로멜리아 — a scarlet-star bromeliad. Root plane Y=0, dimensions in metres.
export const view=[.42,.69,1];
const {sin,cos,abs,pow,PI}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const mix=(a,b,t)=>a+(b-a)*t;
const tau=2*PI;
const golden=PI*(3-Math.sqrt(5));
const Y=V(0,1,0);
const radial=a=>V(sin(a),0,cos(a));
const tangent=a=>V(cos(a),0,-sin(a));

function ramp(colors,t) {
  const k=Math.min(colors.length-1.00001,Math.max(t,0)*(colors.length-1));
  const i=Math.floor(k);
  return C(colors[i]).lerp(C(colors[i+1]),k-i);
}

// The two sides of a blade have separate pigments and normals, with the
// same centreline and wind field. Batches retain a single material apiece.
function batch(root,name,roughness) {
  const p=[],color=[],uv=[],wind=[],indices=[];
  function vertex(point,tint,u,v,weight){
    const index=wind.length;
    p.push(point.x,point.y,point.z);
    color.push(tint.r,tint.g,tint.b);
    uv.push(u,v);
    wind.push(weight);
    return index;
  }
  function patch(nx,ny,f,dual=false){
    const stride=nx+1;
    const front=[],back=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny;
      const [pt,top,weight,bottom]=f(u,v,i,j);
      front.push(vertex(pt,top,u,v,weight));
      if(dual)back.push(vertex(pt,bottom,u,v,weight));
    }
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const a=i+stride*j,b=a+stride;
      indices.push(front[a],front[a+1],front[b],front[b],front[a+1],front[b+1]);
      if(dual)indices.push(back[a],back[b],back[a+1],back[b],back[b+1],back[a+1]);
    }
  }
  function finish(){
    const geo=new THREE.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('windWeight',new THREE.Float32BufferAttribute(wind,1));
    geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness
    }));
    mesh.name=name;
    root.add(mesh);
  }
  return {patch,finish};
}

export function createProp(){
  const root=new THREE.Group();
  root.name='브로멜리아';
  const leaves=batch(root,'Glossy channeled strap leaves',.52);
  const bracts=batch(root,'Vermilion and carmine bracts',.5);
  const bloom=batch(root,'Lemon petals and saffron buds',.63);
  const stalk=batch(root,'Sheaths and green inflorescence stalk',.66);
  let state=76452;
  const rnd=()=>(state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  const vary=amount=>(2*rnd()-1)*amount;
  const axis=y=>V(-.059*y+.015*sin(y*10.5),y,.073*y);
  const stemWind=y=>.315*pow(Math.min(1,y/.411),1.83);

  const shaft=[
    [0,.0001,0x563020],[0,.021,0x573325],[.009,.028,0x57422a],[.038,.032,0x424429],
    [.076,.028,0x405322],[.129,.024,0x496627],[.209,.018,0x729635],
    [.253,.017,0x853729],[.328,.021,0xa72f20],[.382,.022,0xd84d12],
    [.395,.015,0xf29118],[.397,.0001,0xc27614]
  ];
  stalk.patch(15,shaft.length-1,(u,v,i,j)=>{
    const [y,r,tone]=shaft[j],a=u*tau;
    const pt=axis(y).addScaledVector(radial(a),r*(1+.035*cos(5*a+.37*j)));
    return [pt,C(tone).multiplyScalar(.94+.075*sin(7*a)),stemWind(y)];
  });

  // One cubic controls the side view. Twist the cross-section around its
  // tangent, retaining the deep rainwater channel near the growing point.
  function blade({angle,y,r,reach,lift,arch,tip,width,twist,bend,cup,tone,scarlet}) {
    const dir=radial(angle),side=tangent(angle);
    const origin=axis(y),startW=stemWind(y);
    const endW=scarlet?mix(.48,.63,rnd()):1;
    const xs=scarlet?[-1,-.85,-.09,0,.09,.85,1]:[-1,-.9,-.5,-.061,0,.061,.5,.9,1];
    const count=scarlet?8:reach>.318?12:reach>.255?10:9;
    const hue=vary(.085),wave=rnd()*tau;
    const x1=r+(scarlet?.047:.084)*reach,x2=reach*(scarlet?.59:.535);
    const y1=lift,y2=arch;
    const fade=scarlet?3.65:6.45;
    const frames=[];
    for(let i=0;i<=count;i++){
      const t=i/count,k=1-t;
      const x=k*k*k*r+3*k*k*t*x1+3*k*t*t*x2+t*t*t*reach;
      const h=3*k*k*t*y1+3*k*t*t*y2+t*t*t*tip;
      const dx=3*k*k*(x1-r)+6*k*t*(x2-x1)+3*t*t*(reach-x2);
      const dy=3*k*k*y1+6*k*t*(y2-y1)+3*t*t*(tip-y2);
      const center=origin.clone().addScaledVector(dir,x).addScaledVector(Y,h)
        .addScaledVector(side,bend*t*t*(1-.2*sin(PI*t)));
      const normal=Y.clone().multiplyScalar(dx).addScaledVector(dir,-dy).normalize();
      const roll=twist*t*t+.055*sin(t*6+wave)*t;
      const right=side.clone().multiplyScalar(cos(roll)).addScaledVector(normal,sin(roll));
      const up=normal.multiplyScalar(cos(roll)).addScaledVector(side,-sin(roll));
      const broad=scarlet?(.54+.49*sin(PI*pow(t,.825))):(.49+.52*sin(PI*t*.76));
      const taper=pow(1.0003-pow(t,fade),scarlet?.8:.86);
      const w=width*broad*taper*(1+.018*sin(wave+14*t));
      const sunlight=ramp(tone,t).multiplyScalar(1+hue+.045*sin(11*t+wave));
      const underside=scarlet?C(0xb01539):C(0x0e5850);
      const shade=sideColor(underside,sunlight);
      frames.push({center,right,up,w,sunlight,shade});
    }
    function sideColor(base,pigment) {
      return base.lerp(pigment,scarlet?.58:.38).multiplyScalar(scarlet?.92:.8);
    }
    const mesh=scarlet?bracts:leaves;
    mesh.patch(count,xs.length-1,(t,v,i,j)=>{
      const u=xs[j],a=abs(u),f=frames[i];
      const flute=cup*(.93-.68*t)*pow(a,1.68);
      const vein=u===0?.052:0;
      const edge=a>.88?.035*sin(t*10+wave):0;
      const p=f.center.clone().addScaledVector(f.right,u*f.w)
        .addScaledVector(f.up,(flute+vein+edge)*f.w);
      const variation=1+.096*u+.051*sin(6*t+3*u+wave)+.042*sin(12*t+u*.51);
      const col=f.sunlight.clone().multiplyScalar(variation);
      if(a===1) col.lerp(C(scarlet?0xffb128:0xb5d454),scarlet?.19:.115);
      else if(a===0) col.lerp(C(scarlet?0xff9521:0xaac948),scarlet?.37:.27);
      else if(a<.48)col.multiplyScalar(.88);
      if(!scarlet && a===.5)col.multiplyScalar(1.13);
      if(!scarlet && y>.062)col.lerp(C(0xad3925),.66*pow(1-t,1.92));
      if(!scarlet && y<.017)col.lerp(C(0xbd762f),.68*pow(t,15));
      const back=f.shade.clone().multiplyScalar(u===0?1.28:a===1?1.16:1);
      return [p,col,mix(startW,endW,pow(t,1.38)),back];
    },true);
  }

  const foliage=[
    [0x353e21,0x123f36,0x135344,0x1c654a,0x377d48,0x8b9d36],
    [0x243a21,0x0b4838,0x13553e,0x18723e,0x4e8c30,0x8ba332],
    [0x314622,0x105432,0x196d3f,0x2f8038,0x58a234,0x8ab435],
    [0x513a1e,0x5b5924,0x3e772f,0x548a2e,0x78a434,0xa6c845]
  ];
  for(let i=0;i<28;i++){
    const f=i/27,angle=-.19+i*golden+vary(.065);
    const reach=.382-.134*f-.082*f*f+vary(.036);
    const target=.014+.189*pow(f,.96)+vary(.022);
    blade({
      angle,y:.006+.082*pow(f,1.7),r:.021-.008*f,
      reach,lift:.063+.143*f+vary(.019),arch:.123+.201*f+vary(.031),
      tip:Math.max(.01,target),width:.04+.006*sin(f*PI)+vary(.004),
      twist:vary(.59),bend:vary(.079),cup:.71+vary(.1),
      tone:foliage[Math.min(3,Math.floor(f*3.46+.25*rnd()))]
    });
  }
  const scarlet=[
    [0x632122,0x911026,0xb50c25,0xde1725,0xf54b19,0xff8f20],
    [0x711632,0xb20423,0xe7171d,0xfa2917,0xff5c12,0xffaf19],
    [0x8c1028,0xca2113,0xf74010,0xff5d0d,0xff8b10,0xffc328]
  ];
  for(let i=0;i<21;i++){
    const f=i/20,angle=.18+i*golden+vary(.062);
    blade({
      angle,y:.251+.101*f,r:.011+.003*f,reach:.181-.139*f+vary(.012),
      lift:.061-.027*f,arch:.134-.089*f+vary(.009),
      tip:.087-.026*f+.038*sin(PI*f)+vary(.011),width:.041-.019*f+vary(.003),
      twist:vary(.44),bend:vary(.022),cup:.79+vary(.08),
      tone:scarlet[Math.floor(f*2.95)],scarlet:true
    });
  }

  // Small individual flowers nested in the centre of the much larger red star.
  for(let i=0;i<8;i++){
    const open=i%3===0;
    const a=i*golden,r=.025*Math.sqrt(i/8),h=(open?.051:.038)+.012*rnd();
    const origin=axis(.383).addScaledVector(radial(a),r*.55);
    const rows=[[0,.0043,0xb76714],[.46,.0061,0xf5950b],[.82,.0076,0xffc624],
      [.97,.009,0xffe772],[1,.0067,0xfff0a4],[.91,.0036,0xffb117],[.89,.0001,0xff8010]];
    bloom.patch(12,rows.length-1,(u,v,k,j)=>{
      const [t,width,tint]=rows[j],p=u*tau+a;
      const petal=(1+cos(3*p))*.5;
      const center=origin.clone().addScaledVector(radial(a),t*r*.74);
      const lifted=j>1&&j<5?petal*(open?.006:.002):0;
      const flare=open&&j>1?1+.53*petal:open?1:.77;
      const pos=center.addScaledVector(radial(p),width*(.78+.39*petal)*flare);
      pos.y+=t*h+lifted;
      const col=C(tint).multiplyScalar(.87+.17*petal);
      if(open&&j>2&&j<5)col.lerp(C(0xfff4cb),.7);
      return [pos,col,mix(stemWind(.383),.56,t)];
    });
  }
  for(const mesh of [leaves,bracts,bloom,stalk])mesh.finish();
  return root;
}
