import * as THREE from 'three';

// 깃털새풀 • flowering clump at the turn from green to straw.
// The basal sheaths meet the soil at y=0, with roughly 0.8 m between crowns.
export const view = [.34,.205,1];
const V = (x,y,z) => new THREE.Vector3(x,y,z);
const C = hex => new THREE.Color(hex);
const up = V(0,1,0);
const turn = Math.PI*2;
const radial = a => V(Math.cos(a),0,Math.sin(a));
const lerp = THREE.MathUtils.lerp;
const mix = (a,b,t) => a.clone().lerp(b,THREE.MathUtils.clamp(t,0,1));
const perpendicular = (u,d) => u.clone().addScaledVector(d,-u.dot(d)).normalize();

export function createProp() {
  const grass = new THREE.Group();
  grass.name = '깃털새풀';
  let state = 5780301;
  const rand = () => ((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  const between = (a,b) => lerp(a,b,rand());
  const vertices=[],colors=[],uv=[],wind=[],indices=[];
  function vertex(p,c,u,t,w) {
    vertices.push(p.x,p.y,p.z);
    colors.push(c.r,c.g,c.b);
    uv.push(u,t); wind.push(w);
  }
  // Connect the last two transverse sections. All the petals and leaves
  // have a real fold, so that they can catch light even seen edge on.
  function link(n,wrap=false) {
    const start=wind.length-2*n;
    for(let i=0;i<(wrap?n:n-1);i++){
      const a=start+i, b=start+(i+1)%n;
      indices.push(a,a+n,b,b,a+n,b+n);
    }
  }
  function stalk(curve,sections,radius,shade,weight) {
    let side=V(1,0,.32);
    for(let j=0;j<sections.length;j++){
      const [t,r]=sections[j], p=curve.getPoint(t), d=curve.getTangent(t);
      side=perpendicular(side,d);
      for(let i=0;i<5;i++){
        const out=side.clone().applyAxisAngle(d,-turn*i/5);
        const c=shade(t).multiplyScalar((1+.12*out.x)*(r>1?.91:1));
        const pos=p.clone().addScaledVector(out,r*radius);
        if(!j && p.y===0)pos.y=0;
        vertex(pos,c,i/5,t,weight(t));
      }
      if(j) link(5,true);
    }
  }
  const shades=[
    ['#184548','#327664','#75a772','#d2d780'],
    ['#264f42','#698e50','#b2b954','#f2cd71'],
    ['#1a4c47','#407950','#83a646','#dbd972'],
    ['#2a554e','#437e69','#8db075','#d5d783'],
    ['#5d4b36','#a07138','#d39942','#ffdf89']
  ].map(a=>a.map(C));
  function leaf(origin,angle,reach,height,fall,width,palette,initial,limit) {
    const dir=radial(angle), side=radial(angle+turn/4);
    const sweep=between(-.09,.09), lean=height*between(.06,.21);
    const a=origin.clone().addScaledVector(dir,reach*.04).addScaledVector(up,height*.47);
    const b=origin.clone().addScaledVector(dir,reach*.37).addScaledVector(side,sweep)
      .add(V(lean*.25,height*(1.03+fall*.055),0));
    const c=origin.clone().addScaledVector(dir,reach).addScaledVector(side,sweep*1.24)
      .add(V(lean,height*(1-fall),0));
    const curve=new THREE.CubicBezierCurve3(origin,a,b,c);
    const torsion=between(-1.38,1.38), tilt=between(-.79,.79), gain=between(.81,1.075);
    const sections=fall>.37 ? [0,.2,.365,.51,.605,.68,.755,.84,.93,1] :
      [0,.2,.397,.57,.71,.825,.93,1];
    for(let j=0;j<sections.length;j++){
      const t=sections[j], p=curve.getPoint(t), d=curve.getTangent(t);
      const across=perpendicular(side,d).applyAxisAngle(d,tilt+torsion*t*t);
      const crest=across.clone().cross(d);
      const r=width*.5*(.45+.55*Math.min(1,t*4))*(1-.986*t*t);
      const weight=lerp(initial,limit,t**1.4);
      const u=t*.9+(initial? .1:0);
      const tint=(u<.28?mix(palette[0],palette[1],u/.28):
        u<.7?mix(palette[1],palette[2],(u-.28)/.42):
        mix(palette[2],palette[3],(u-.7)/.20)).multiplyScalar(gain);
      const left=p.clone().addScaledVector(across,-r),right=p.clone().addScaledVector(across,r);
      const fold=p.clone().addScaledVector(crest,r*(.37+.33*(1-t)));
      if(!j && origin.y===0) left.y=right.y=fold.y=0;
      vertex(left,tint.clone().multiplyScalar(.77),0,t,weight);
      vertex(fold,tint.clone().multiplyScalar(1.23),.45,t,weight);
      vertex(right,tint,1,t,weight);
      if(j)link(3);
    }
  }
  // Young leaves in the centre stand high. The outer layers are looser and
  // curl back past older ochre-coloured leaves in the same basal rosette.
  for(let i=0;i<89;i++){
    const phase=i*2.39996+between(-.19,.19);
    const distance=Math.sqrt((i+.3)/89), side=radial(phase);
    const root=side.multiplyScalar(.113*distance);
    const old=distance>.71 && rand()<.26;
    const h=between(.54,.72)*(1-.52*distance*distance);
    const reach=between(.055,.122)+distance**1.9*between(.188,.32);
    const fall=Math.min(.945,between(.04,.19)+distance**3*between(.55,.99));
    leaf(root,phase+between(-.83,.83),reach,h,fall,between(.012,.025),
      shades[old?4:Math.floor(rand()*4)],0,between(.52,.84));
  }
  // Awned branchlets spiral around each rachis. Their bases are coppery
  // glumes and the light tips separate into long, finer, curling silks.
  const blossom=[
    ['#99534b','#d38a66','#f3c78b','#fff3ca'],
    ['#94535a','#c8826c','#f3c8aa','#ffefd0'],
    ['#967038','#d6964f','#f1cd87','#fdf0b9']
  ].map(p=>p.map(C));
  function plume(neck,tangent,length,sweep,zdrift,kind,phase) {
    const palette=blossom[kind],scale=length/.3;
    const direction=tangent.clone().multiplyScalar(length);
    const end=neck.clone().addScaledVector(direction,.87).add(V(sweep,0,zdrift));
    const spine = new THREE.CubicBezierCurve3(neck,neck.clone().addScaledVector(direction,.4),
      neck.clone().addScaledVector(direction,.73).add(V(sweep*.32,0,zdrift*.73)),end);
    const stages=[[0,1],[.14,.97],[.29,.89],[.45,.8],[.61,.66],[.76,.51],[.89,.34],[1,.1]];
    const carried = t=>.6+.34*t;
    stalk(spine,stages,.0041*scale,t=>mix(palette[0],palette[2],t),carried);
    for(let j=0;j<29;j++){
      const t=(j+rand()*.52)/30;
      const angle=phase+j*2.4+between(-.23,.23);
      const initial=spine.getPoint(t),d=spine.getTangent(t);
      const out=perpendicular(V(1,0,.23),d).applyAxisAngle(d,angle);
      const across=out.clone().cross(d).normalize();
      const flared=(.9+.22*Math.sin(t*Math.PI))*(1-.58*t*t);
      const reach=scale*between(.017,.033)*flared;
      const h=scale*between(.065,.106)*(1-.42*t*t);
      const arc=spine.getTangent(Math.min(1,t+.15));
      const tip=initial.clone().addScaledVector(arc,h).addScaledVector(out,reach)
        .addScaledVector(across,between(-.011,.011));
      const lift=initial.clone().addScaledVector(d,h*.34).addScaledVector(out,reach*.94);
      const branch=new THREE.QuadraticBezierCurve3(initial,lift,tip);
      const r=scale*between(.007,.011)*flared;
      const gain=between(.84,1.07);
      const shades=[
        mix(palette[0],palette[1],t),mix(palette[1],palette[2],t*.92),
        mix(palette[2],palette[3],t*.79),palette[3].clone()
      ];
      const along=s=>lerp(carried(t),Math.min(1,carried(t)+.105),s);
      for(let i=0;i<4;i++){
        const s=[0,.29,.56,1][i],center=branch.getPoint(s);
        const w=r*[.16,1,.55,.013][i],c=shades[i].multiplyScalar(gain);
        vertex(center.clone().addScaledVector(across,-w),c.clone().multiplyScalar(.84),0,s,along(s));
        vertex(center.clone().addScaledVector(out,w*.55),c.clone().multiplyScalar(1.09),.5,s,along(s));
        vertex(center.clone().addScaledVector(across,w),c,1,s,along(s));
        if(i)link(3);
      }
      // A trailing filament starts within the branchlet, then catches
      // the breeze. A few extend beyond the rest to soften the silhouette.
      const span=between(.78,1.37);
      const silkStart=branch.getPoint(.34);
      const drift=between(-.012,.016);
      for(let i=0;i<=3;i++){
        const s=i/3;
        const pos=silkStart.clone().addScaledVector(arc,s*span*h*.9)
          .addScaledVector(out,(1.06-.43*s)*s*reach*1.28).addScaledVector(across,s*drift)
          .add(V(.014*s*s,-.004*s*s,0));
        const width=r*(.26-.249*s*s);
        const c=mix(shades[1],palette[3],s*1.47);
        const weight=along(.34+s*.66);
        vertex(pos.clone().addScaledVector(across,-width),c,0,s,weight);
        vertex(pos.clone().addScaledVector(across,width),c,1,s,weight);
        if(i)link(2);
      }
    }
  }
  // Neck position, tilt of the last internode, inflorescence length,
  // sideways displacement and stage of ripeness.
  const stalks=[
    [-.29,.565,-.028,-.35,.26,-.042,2],
    [-.186,.746,-.103,-.258,.303,.038,0],
    [-.17,.529,.08,-.16,.244,.022,1],
    [-.076,.84,.005,.15,.334,.106,1],
    [.063,.781,-.115,.23,.31,.094,0],
    [.008,.612,.097,.156,.264,.045,2],
    [.13,.683,.044,.42,.324,.138,1],
    [.243,.621,-.05,.47,.26,.097,2],
    [.211,.506,.097,.62,.252,.125,0],
    [-.217,.435,.09,-.48,.211,-.045,2],
    [.04,.445,.16,.28,.241,.086,0]
  ];
  const sections=[[0,1],[.18,.99],[.36,.9],[.37,1.09],[.384,.87],[.526,.83],
    [.675,.77],[.685,.92],[.696,.74],[.827,.69],[1,.63]];
  for(const [x,y,z,tilt,len,sweep,kind] of stalks){
    const az=Math.atan2(z,x)+between(-.45,.45);
    const root=radial(az).multiplyScalar(between(.02,.089));
    const neck=V(x,y,z),tangent=V(tilt,1,z*1.33).normalize();
    const curve=new THREE.CubicBezierCurve3(root,
      root.clone().add(V((x-root.x)*.18,y*.46,(z-root.z)*.36)),
      neck.clone().addScaledVector(tangent,-y*.36),neck);
    const weight=t=>.6*t**1.53;
    const shade=t=>t<.56?mix(C('#335b44'),C('#9caa54'),t/.56):
      mix(C('#9caa54'),C('#c8904c'),(t-.56)/.44);
    stalk(curve,sections,.0056,shade,weight);
    leaf(curve.getPoint(.37),az,between(.111,.216),between(.17,.31),
      between(.12,.63),.017,shades[2],weight(.37),.62);
    leaf(curve.getPoint(.685),az+3.1,between(.078,.165),between(.084,.143),
      between(.04,.48),.0115,shades[1],weight(.685),.73);
    plume(neck,tangent,len,sweep,between(-.077,.067),kind,rand()*turn);
  }
  const geometry=new THREE.BufferGeometry();
  for(const [key,values,size] of [['position',vertices,3],['uv',uv,2],['color',colors,3],['windWeight',wind,1]])
    geometry.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({name:'Feather grass • sage leaves and sunlit silk',
    roughness:.83,vertexColors:true,side:THREE.DoubleSide});
  grass.add(new THREE.Mesh(geometry,material));
  return grass;
}
