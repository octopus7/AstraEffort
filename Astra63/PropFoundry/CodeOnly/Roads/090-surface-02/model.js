import * as THREE from 'three';

// 4 m square. The 3 m carriageway and the embedded tram heads meet y=0.
// Traffic runs along X. Rail centre lines z=+/-0.7175, cut sections x=+/-2.
export const view = [.66,1.35,1];

export function createProp() {
  const street = new THREE.Group();
  street.name = 'Brick tramway, straight bay';
  let seed = 9031;
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick = a => a[Math.floor(rand()*a.length)];
  const color = (c,v=1) => (c.isColor ? c.clone() : new THREE.Color(c)).multiplyScalar(v);

  // A few layers of limestone flecks and short veins at different scales.
  function dressedStone() {
    if (typeof document === 'undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=512;
    const ctx=canvas.getContext('2d');
    let n=2148;
    const r=()=>((n=Math.imul(n,16807)>>>0)/4294967296);
    ctx.fillStyle='#faf9f8';
    ctx.fillRect(0,0,512,512);
    for(let i=0;i<8800;i++){
      const x=r()*512,z=r()*512,s=(i<1100?18:3)*r();
      ctx.fillStyle=i<1100?'rgba(80,72,66,.039)':r()<.35?'rgba(255,255,255,.63)':'rgba(77,74,70,.13)';
      ctx.beginPath();
      ctx.moveTo(x-s,z+s*.16);ctx.lineTo(x+s*.27,z-s*.64);ctx.lineTo(x+s,z);ctx.lineTo(x+.3*s,z+s*.5);ctx.fill();
    }
    const tex=new THREE.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.name='Spalled mineral grain';
    return tex;
  }
  const grain=dressedStone();
  const batch=(name,roughness,metalness=0,map=null)=>({
    mat:new THREE.MeshStandardMaterial({name,roughness,metalness,vertexColors:true,map}),
    p:[],c:[],uv:[]
  });
  const clay=batch('Kiln-fired herringbone clinker',.82,0,grain);
  const rock=batch('Dressed blue granite and buff limestone',.87,0,grain);
  const bedding=batch('Compacted ballast and pitch grout',.97,0,grain);
  const iron=batch('Oxidised iron and cast drain frames',.6,.48);
  const polished=batch('Wheel-burnished manganese steel',.26,.55);
  const leaf=batch('Windblown ochre leaves',.86);
  function tri(m,a,b,c,A,B=A,C=A){
    for(const v of [a,b,c]){
      m.p.push(...v);m.uv.push(v[0]+v[1]*.6,v[2]+v[1]);
    }
    for(const v of [A,B,C])m.c.push(v.r,v.g,v.b);
  }
  function quad(m,a,b,c,d,A,B=A,C=A,D=A){
    tri(m,a,b,c,A,B,C);tri(m,a,c,d,A,C,D);
  }
  // Sweep a convex section [z,y] along the street. Each side can have its
  // own finish, so only the wearing face of the heavy grooved rail shines.
  function section(m,l,h,shape,colors,cap,mirror=1){
    const end=(x)=>shape.map(([z,y])=>[x,y,z*mirror]);
    const a=end(mirror>0?l:h),b=end(mirror>0?h:l);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      const spec=colors[i]??cap;
      quad(Array.isArray(spec)?polished:m,a[i],a[j],b[j],b[i],color(Array.isArray(spec)?spec[0]:spec));
    }
    for(let i=1;i+1<a.length;i++){
      tri(m,a[0],a[i+1],a[i],color(cap));tri(m,b[0],b[i],b[i+1],color(cap));
    }
  }
  function box(m,x0,x1,z0,z1,y0,y1,c){
    section(m,x0,x1,[[z0,y0],[z0,y1],[z1,y1],[z1,y0]],[color(c,.85),c,color(c,.85)],c);
  }
  box(bedding,-2,2,-2,2,-.214,-.122,0x695a50);
  box(bedding,-2,2,-2,2,-.122,-.113,0x968571);
  for(const [a,b] of [[-2,-.78],[-.606,.606],[.78,2]]){
    box(bedding,-2,2,a,b,-.113,-.021,0x534b46);
  }
  for(const s of [-1,1]){
    const profile=(points,colors,cap=0x644235)=>section(iron,-2,2,points.map(([z,y])=>[z+.7175,y]),colors,cap,s);
    profile([[-.1115,-.113],[-.1115,-.062],[.0625,-.062],[.0625,-.113]],[0x423835,0x312c29],0x51463d);
    profile([[-.102,-.062],[-.095,-.049],[.050,-.049],[.059,-.062]],[0x684538,0x372f2d,0x936044]);
    profile([[-.027,-.049],[-.028,-.028],[.027,-.028],[.024,-.049]],[0x674638,0x744d39,0x7c4c34]);
    profile([[-.028,-.028],[-.036,-.017],[-.036,-.006],[-.031,-.001],[-.023,0],[.023,0],[.031,-.002],[.036,-.008],[.036,-.028]],
      [0x7d4e36,0x594c45,[0x909596],[0xc5c3b6],[0xe8e9df],[0xb8b9b5],0xa07251,0x8d5638],0x625b55);
    profile([[-.102,-.049],[-.102,-.015],[-.098,-.007],[-.079,-.007],[-.075,-.014],[-.074,-.049]],
      [0x916244,0x9f6b4b,0xa7876e,0x88715c,0x58443a]);
    box(bedding,-2,2,s>0?.754:-.78,s>0?.78:-.754,-.062,-.008,0x392f2b);
    box(bedding,-2,2,s>0?.606:-.614,s>0?.614:-.606,-.062,-.01,0x302d2b);
  }

  // Each paver is chipped differently. A raised centre and a bevel ring
  // leave a thin pocket of shaded mortar along every joint.
  function block(m,x0,x1,z0,z1,y0,y1,c,w=.011,g=.004){
    x0+=g;x1-=g;z0+=g;z1-=g;
    let chip=Array.from({length:4},()=>w*(.58+rand()*1.23));
    const ring=(d,y)=>{
      const l=x0+d,r=x1-d,f=z0+d,b=z1-d;
      const [p,q,s,t]=chip.map(v=>v-.22*d);
      return [[l+p,y,f],[l,y,f+p],[l,y,b-q],[l+q,y,b],[r-s,y,b],[r,y,b-s],[r,y,f+t],[r-t,y,f]];
    };
    const a=ring(0,y0), b=ring(0,y1-w), top=ring(w*.81,y1);
    const base=color(c,.44),side=color(c,.72),centre=color(c,1.1);
    const tones=top.map(()=>color(c,.84+rand()*.22));
    const peak=[(x1+x0)*.5,y1+rand()*.003,(z0+z1)*.5];
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      quad(m,a[i],a[j],b[j],b[i],base,base,side,side);
      quad(m,b[i],b[j],top[j],top[i],side,side,tones[j],tones[i]);
      tri(m,top[i],top[j],peak,tones[i],tones[j],centre);
    }
  }
  const oxides=[0xad6551,0x9c5843,0xae6d53,0x905544,0xbd7553,0xb57459,0xa36148,0xa36c55];
  const greys=[0x78817f,0x8e8d81,0x777979,0x858884,0x798385,0x777975,0x93948a];
  const flags=[0xb6ab92,0xc0b399,0xb8b19c,0xb7ab94,0xb5a58f];
  const curb=[0xcabfa7,0xd3c6ad,0xd2bfa5,0xc6b99e];
  for(let j=-1;j<8;j++)for(let i=-1;i<28;i++){
    const k=(i-j+32)%4;
    if(k!==0&&k!==3)continue;
    const x0=Math.max(0,i),x1=Math.min(28,i+(k===0?2:1)),z0=Math.max(0,j),z1=Math.min(8,j+(k===0?1:2));
    if(x0>=x1||z0>=z1)continue;
    const tint=[.72,.94,1,1,1,1,.94,.72][z0];
    block(clay,x0/7-2,x1/7-2,z0*.1515-.606,z1*.1515-.606,-.029,-.003-rand()*.004,
      color(pick(oxides),tint),.009,.003);
  }
  for(const s of [-1,1]){
    const sett=(l,r,f,b,y,c,w=.011,g=.004,base=-.029)=>block(rock,l,r,s===1?f:-b,s===1?b:-f,base,y,c,w,g);
    for(let j=0;j<4;j++){
      const offset=j%2?-.5:0;
      for(let i=0;i<14-offset;i++){
        const a=Math.max(0,i+offset)/3.5,b=Math.min(14,i+1+offset)/3.5;
        const slight=rand()*.04-.02;
        sett(a-2,b-2,.78+j*.145,.78+(j+1)*.145,-.002-rand()*.005,
          color(pick(greys),[.67,1,1,.85][j]+slight));
      }
    }
    // Broad ashlar kerbs with staggered joints on the walk behind them.
    box(bedding,-2,2,s===1?1.526:-2,s===1?2:-1.526,-.021,.034,0x7d7365);
    for(let i=0;i<6;i++)sett(i/1.5-2,(i+1)/1.5-2,1.5,1.672,.102,pick(curb),.016,.003,-.02);
    for(let i=0;i<=8;i++)sett(Math.max(-2,i*.50-2.25),Math.min(2,i*.50-1.75),1.672,2,.097,pick(flags),.009,.003,.028);
    for(let i=0;i<10;i++){
      const x=i*.4-2,z=s*1.43;
      if(i!==(s>0?2:7)){
        sett(x,x+.4,1.36,1.5,-.012,color(pick(greys),.63),.007,.003);
        continue;
      }
      // Silt trap set into a dressed low channel, with ribs and corner lugs.
      box(iron,x,x+.4,z-.07,z+.07,-.021,-.018,0x282926);
      for(const d of [-1,1])box(iron,x,x+.4,z+d*.059-.01,z+d*.059+.01,-.018,-.004,0x58605b);
      for(let k=0;k<12;k++){
        const l=x+.013+k*.034;
        box(iron,l-.007,l+.007,z-.05,z+.05,-.018,-.006,0x64716b);
      }
      for(const u of [.016,.384])for(const v of [-.058,.058]){
        box(iron,x+u-.006,x+u+.006,z+v-.006,z+v+.006,-.004,-.001,0xb28352);
      }
    }
  }
  // Occasional dry leaves lodged in the channel.
  for(const [x,z] of [[-1.55,1.45],[-1.49,1.39],[-1.40,1.44],[.53,1.453],[1.67,-1.44],[1.62,-1.405],[-.37,-1.453]]){
    const a=rand()*6.28,c=pick([0xd6a049,0xb96e2b,0xd6ad55]);
    const p=(u,v,h)=>[x+u*Math.cos(a)-v*Math.sin(a),h,z+u*Math.sin(a)+v*Math.cos(a)];
    const outline=[[-.04,0],[-.016,.018],[.009,.016],[.037,0],[.014,-.018],[-.011,-.016]];
    for(let k=0;k<6;k++)tri(leaf,p(...outline[k],.001),p(...outline[(k+1)%6],.001),p(0,0,.008),color(c,k<3?1.1:.74));
  }
  for(const m of [clay,rock,bedding,iron,polished,leaf]){
    const g=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',m.p,3],['color',m.c,3],['uv',m.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,m.mat);
    mesh.name=m.mat.name;
    street.add(mesh);
  }
  return street;
}
