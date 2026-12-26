import * as THREE from 'three';

// 붉은 수수풀. Five tillers, rooted at the soil plane. Y is up and units are metres.
export const view = [.29, .155, 1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '붉은 수수풀';
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = (color,scale=1) => new THREE.Color(color).multiplyScalar(scale);
  const {sin,cos,PI,pow} = Math, TAU=PI*2;
  let seed=8709580;
  const rng = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const choose = arr => arr[Math.floor(rng()*arr.length)];
  const clamp = x => Math.max(0,Math.min(1,x));
  const lerp = (a,b,t) => a+(b-a)*t;
  const radial = a => V(cos(a),0,sin(a));
  const mat = (name,roughness) => ({name,roughness,p:[],c:[],uv:[],w:[],i:[]});
  const leaves = mat('Sorghum blades with ivory ribs and sun-cured tips',.87);
  const stalks = mat('Jointed jade culms and reddish leaf sheaths',.75);
  const grain = mat('Russet and cinnabar grain panicles',.82);

  function vert(m,p,c,w,u,v){
    m.p.push(p.x,p.y,p.z);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(u,v);
    m.w.push(clamp(w));
    return m.w.length-1;
  }
  function connect(m,a,b,n,closed=false) {
    for(let j=0;j<(closed?n:n-1);j++){
      const k=(j+1)%n;
      m.i.push(a+j,a+k,b+j, a+k,b+k,b+j);
    }
  }
  const sway = t => .51*pow(t,1.45);
  const palettes=[
    ['#284f39','#518442','#96ac44','#e8d276'],
    ['#254e3b','#3f7951','#7d9f4a','#bfc963'],
    ['#375b37','#67883a','#abb245','#e9bb58'],
    ['#27493e','#427348','#75a549','#d3cd6a'],
    ['#6b4e32','#a07b32','#ca9a42','#cc6c37']
  ];

  // Alternating leaves rise out of a sheath, unfold about the midrib, then
  // twist again as the thin end of the blade falls under its own weight.
  function leaf(base,angle,node,scale,lower,flag){
    const L=scale*(.88+.21*rng());
    const dir=radial(angle), side=radial(angle+PI/2);
    const up=V(0,1,0);
    const w=L*(flag?.062:.083)*(.88+.22*rng());
    const bend=flag?.69:lower?.26:.29+.32*rng();
    const reach=flag?.64:.73+.26*rng();
    const curl=(rng()-.5)*.73;
    const turn=(rng()>.5?1:-1)*(.69+rng()*.88);
    const tipY=Math.max(.048-base.y,L*(flag?.38+rng()*.36:lower?-.28:-.47+.83*rng()));
    const point=(x,y,z)=>base.clone().addScaledVector(dir,x*L).addScaledVector(up,y).addScaledVector(side,z*L);
    const line=new THREE.CubicBezierCurve3(
      base,
      point(.116,L*(bend+.12),-.074*curl),
      point(reach*(.67+.56*rng()),L*(bend+.08),-.30*curl),
      point(reach,tipY,curl)
    );
    const tone=palettes[lower&&rng()<.69?4:Math.floor(rng()*4)];
    const rows=flag?8:10;
    const phase=TAU*rng();
    const rusty=rng()<.32;
    let prev;
    for(let i=0;i<=rows;i++){
      const t=i/rows, edge=Math.pow(t,3);
      const p=line.getPoint(t), tangent=line.getTangent(t);
      const across=side.clone().addScaledVector(tangent,-side.dot(tangent)).normalize();
      across.applyAxisAngle(tangent,turn*pow(t,1.53)+.32*sin(t*6+phase));
      const normal=across.clone().cross(tangent).normalize();
      const half=w*(.33+.74*Math.pow(sin(PI*(.08+.92*t)),.7))*(1-.976*Math.pow(t,2.75));
      const fold=half*(.57*(1-t)+.12+.075*sin(t*9+phase));
      const mid=C(tone[0]).lerp(C(tone[1]),clamp(t*5)).lerp(C(tone[2]),clamp(t*1.23-.17));
      mid.lerp(C(tone[3]),pow(t,5));
      const rib=mid.clone().lerp(C(lower?'#edbb68':'#e6df98'),.48*(1-edge));
      const weight=lerp(sway(node),lower?.84:1,pow(t,1.36));
      const B=leaves.w.length;
      for(const x of [-1,-.098,-.047,.047,.098,1]){
        const edgeVert=Math.abs(x)>.99;
        const nearVein=Math.abs(x)<.06;
        const ruffle=edgeVert?half*.15*sin(t*17+x*phase)*t:0;
        const pos=p.clone().addScaledVector(across,x*half)
          .addScaledVector(normal,fold*Math.abs(x)+ruffle+(nearVein?half*.078:0));
        const color=nearVein?rib:edgeVert?
          C(mid,x>0?1.19:1.04).lerp(C('#bf4225'),rusty?.48*edge:.02*edge):
          C(mid,x>0?1:.82);
        vert(leaves,pos,color,weight,(x+1)*.5,t);
      }
      if(i)connect(leaves,prev,B,6);
      prev=B;
    }
  }

  // A four-sided pointed glume with a swollen grain inside. The top facets
  // catch a little straw colour, while the overlaps stay red-wine dark.
  function floret(base,branch,direction,side,width,length,phase,shade,weight,awn) {
    const N=4;
    const A=direction.clone().cross(side).normalize();
    const B=A.clone().cross(direction).normalize();
    const start=vert(grain,base.clone().lerp(branch,.58),C(shade,.42),weight,0,0);
    for(let k=0;k<2;k++){
      const h=k?.779:.31;
      const center=base.clone().addScaledVector(direction,length*h);
      for(let j=0;j<N;j++){
        const a=phase-j*TAU/N;
        const r=width*(k?.93:1);
        const p=center.clone().addScaledVector(A,r*cos(a)).addScaledVector(B,r*sin(a));
        const color=C(shade,k?1.09+.12*cos(a):.68+.12*sin(a));
        if(k)color.lerp(C('#ffae42'),.03);
        vert(grain,p,color,weight+.015*h,j/N,h);
      }
    }
    const tip=base.clone().addScaledVector(direction,length);
    const end=vert(grain,tip,C(shade,1.23).lerp(C('#ffbb5f'),.155),weight+.02,.5,1);
    connect(grain,start+1,start+1+N,N,true);
    for(let j=0;j<N;j++){
      const a=start+1+j,b=start+1+(j+1)%N;
      grain.i.push(start,b,a, end,a+N,b+N);
    }
    if(awn){
      const q=tip.clone().addScaledVector(direction,length*.32).addScaledVector(B,width*.32);
      const a=vert(grain,tip.clone().addScaledVector(B,.0017),C('#c56532'),weight+.02,0,0);
      vert(grain,tip.clone().addScaledVector(B,-.0017),C('#d46826'),weight+.02,1,0);
      vert(grain,q,C('#e9a448'),weight+.04,.5,1);
      grain.i.push(a,a+1,a+2);
    }
  }
  function panicle(bottom,delta,lean,scale,variant){
    const line=t=>bottom.clone().addScaledVector(delta,t).addScaledVector(lean,t*t);
    const wide=t=>scale*(.009+.081*pow(Math.max(0,sin(PI*t)),.57)*(1-.47*t));
    const weight=t=>sway(1)+.26*t;
    const phase=rng()*TAU;
    const red=['#a31f26','#b32323','#8e1929','#ba3023','#bf3522','#cd4027','#ab1d23'];
    // Dark central rachis and the packed inner spikelets, visible through gaps.
    for(let k=0;k<=10;k++){
      const t=k/10,center=line(t), r=wide(t)*.645;
      const b=grain.w.length;
      for(let j=0;j<7;j++){
        const a=phase-j*TAU/7+k*.19;
        const p=center.clone().addScaledVector(radial(a),r*(.91+.17*rng()));
        vert(grain,p,C(k===0?'#a1672a':choose(red),.42+.17*rng()),weight(t),j/7,t);
      }
      if(k)connect(grain,b-7,b,7,true);
    }
    // Small groups share a branch and spread like a fan. Successive tiers
    // rotate about the rachis so the heads read equally well from all sides.
    const rows=27;
    for(let i=0;i<rows;i++){
      const t=.023+.912*(i+.33*rng())/rows;
      const a=phase+i*2.399963+.15*rng();
      const R=radial(a), Q=radial(a+PI/2);
      const tangent=delta.clone().addScaledVector(lean,2*t).normalize();
      const size=scale*(.84+.24*rng())*(1-.16*t);
      const base=line(t).addScaledVector(R,.56*wide(t));
      const tint=C(choose(red)).lerp(C(variant),.35).multiplyScalar(.82+.26*t);
      for(let j=0;j<4;j++){
        const s=(j-1.5)/1.5;
        const origin=base.clone().addScaledVector(Q,.016*s*size)
          .addScaledVector(tangent,(j%2)*.019*size);
        const direction=tangent.clone().multiplyScalar(.82+.28*rng())
          .addScaledVector(R,.88-.59*t+.22*rng()).addScaledVector(Q,s*.61).normalize();
        const hue=tint.clone().lerp(C(choose(red)),.29);
        floret(origin,line(t),direction,Q,size*(.0149+.0043*rng()),size*(.046+.012*rng()),
          TAU*rng(),hue,weight(t),rng()<.27);
      }
    }
  }

  // Each stem has its own bend, height, leaf plane and stage of ripeness.
  const plants=[
    [-.153,-.045, -.402,-.048,1.178,-.096,-.03,.332,.87, .23,'#a62a25'],
    [-.07,.082, -.202,.165,1.51,-.058,.049,.389,1.01, .83,'#d54e27'],
    [.017,-.127, .034,-.198,1.686,.067,-.02,.423,1.07,-.21,'#b02825'],
    [.147,.01, .383,.08,1.303,.122,.02,.352,.97,-.57,'#d74a21'],
    [.072,.124, .137,.344,1.012,.053,.101,.297,.81,1.29,'#99242c']
  ];
  for(const [x,z,tipX,tipZ,h,dx,dz,head,scale,leafPlane,hue] of plants){
    const bottom=V(x,0,z), top=V(tipX,h,tipZ);
    const at=t=>bottom.clone().lerp(top,t*.57+.43*t*t).setY(t*h);
    const nodes=[.099,.241,.387,.533,.678,.795,.891];
    const radii=t=>scale*(.0205-.0107*t);
    const first=stalks.w.length;
    const levels=[[0,1.15,'#743831']];
    for(let i=0;i<nodes.length;i++){
      const t=nodes[i];
      levels.push([t-.036,1.03,i<2?'#914635':'#55803b'],
        [t-.012,1.25,i<3?'#ba7540':'#99ad4c'],
        [t,1.16,'#c6c066']);
    }
    levels.push([1,.94,'#b79841']);
    for(const [t,f,hue] of levels){
      const B=stalks.w.length, center=at(t);
      for(let j=0;j<6;j++){
        const a=leafPlane-TAU*j/6;
        const p=center.clone().addScaledVector(radial(a),radii(t)*f);
        vert(stalks,p,C(hue,.9+.15*cos(a*3)),sway(t),j/6,t);
      }
      if(B!==first)connect(stalks,B-6,B,6,true);
    }
    for(let j=1;j<5;j++)stalks.i.push(first,first+j+1,first+j);
    for(let j=0;j<nodes.length;j++){
      const t=nodes[j];
      const spread=j===6&&Math.abs(tipX)>.36?(tipX>0?-.29:2.92):leafPlane+j*PI+.34*j;
      const a=spread+(rng()-.5)*.75;
      const p=at(t).addScaledVector(radial(a),radii(t)*.78);
      leaf(p,a,t,[.49,.62,.702,.75,.645,.517,.389][j]*(.58+.42*scale),j===0,j===6);
    }
    panicle(top,V(.27*dx,head,.27*dz),V(.73*dx,0,.73*dz),scale,hue);
  }

  for(const m of [stalks,leaves,grain]){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('windWeight',new THREE.Float32BufferAttribute(m.w,1));
    g.setIndex(m.i);
    g.computeVertexNormals();
    const mat=new THREE.MeshStandardMaterial({name:m.name,vertexColors:true,roughness:m.roughness,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
