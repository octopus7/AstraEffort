import * as THREE from 'three';

// 양손 톱. Two-person lance-tooth bucking saw, standing on both handle heels.
// Length 1.65 m. X runs down the blade. Y=0 is the resting surface.
export const view=[-.938,.624,1];
const {PI,min,max,sin,cos,abs,pow,sqrt}=Math;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=hex=>new THREE.Color(hex);
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));

class Part {
  constructor(name,roughness,metalness){
    this.material=new THREE.MeshStandardMaterial({name,roughness,metalness,
      vertexColors:true,side:THREE.DoubleSide});
    this.positions=[];this.colors=[];this.uv=[];this.indices=[];
  }
  v(p,color,u,t){
    const id=this.positions.length/3;
    this.positions.push(p.x,p.y,p.z);
    this.colors.push(color.r,color.g,color.b);this.uv.push(u,t);
    return id;
  }
  grid(segments,levels,fn,reverse=false){
    for(let j=0;j<=levels;j++)for(let i=0;i<=segments;i++){
      const u=i/segments,t=j/levels;
      const [p,c]=fn(i,j,u,t);
      const b=this.v(p,c,u,t);
      if(i*j===0)continue;
      const a=b-segments-2;
      if(reverse)this.indices.push(a,b-1,b,a,b,a+1);
      else this.indices.push(a,a+1,b,a,b,b-1);
    }
  }
  build(parent){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,this.material);
    mesh.name=this.material.name;parent.add(mesh);
  }
}

const shoulder=x=>.0625+.083*pow(x/.723,2);
const spine=x=>.237+.035*pow(x/.723,2);

function blade(flat,edge,random){
  // Each pack consists of four alternating cutters, a rounded sawdust
  // gullet and one double-lipped raker. All teeth share the blade's web.
  const pattern=[
    [0,.011],[.022,.009],[.042,.004],[.084,-.048],[.17,-.009],
    [.25,-.048],[.329,-.009],[.42,-.048],[.488,-.009],[.591,-.048],
    [.645,.003],[.664,.009],[.694,.011],[.724,.009],[.745,.003],
    [.78,-.042],[.818,-.041],[.842,-.028],[.868,-.041],[.907,-.042],
    [.942,.003],[.97,.009]
  ];
  const sections=[[-.753,.019],[-.711,.012],[-.665,.011]];
  for(let g=0;g<7;g++)for(const [u,h] of pattern){
    const x=-.631+(g+u)/7*1.262;
    const depth=h+(random()-.5)*.00186;
    sections.push([x,depth]);
  }
  sections.push([.631,.011],[.665,.011],[.711,.012],[.753,.019]);
  const n=sections.length-1;
  const bladeRows=[
    [0,.022,.0038,0x657783],[.042,.024,.004,0x89999a],[.136,.029,.004,0xa8b8b8],
    [.361,.018,.004,0x96a8af],[.611,.011,.004,0x7c909b],[.826,.003,.004,0x83959e],
    [.949,0,.004,0x657985],[.98,0,.004,0x536773],[1,0,.0027,0xc9d7d3]
  ];
  for(const side of [-1,1]){
    flat.grid(n,bladeRows.length-1,(i,j)=>{
      const [x]=sections[i],low=shoulder(x),high=spine(x);
      const [t,offset,z,hex]=bladeRows[j];
      const y=lerp(low,high,t)+offset;
      const tint=C(hex);
      const age=.824+.147*abs(sin(11*x+.417*sin(23*x+3*t)))+.069*random();
      const rust=(.112+.786*pow(abs(x)/.753,5))*
        (.4+.475*cos(20*x+.75*sin(t*8)));
      tint.multiplyScalar(age);
      tint.lerp(C(0x874e30),max(0,rust)*.745);
      tint.multiplyScalar(1-.46*clamp((abs(x)-.6)*8.2));
      return [V(x,y,side*z),tint];
    },side<0);
    edge.grid(n,3,(i,j)=>{
      const [x,depth]=sections[i],y=shoulder(x);
      const sharp=clamp(-depth/.047);
      const relief=.00072*sharp*(i%4===2?1:-1);
      const h=[depth,depth+.0024,.012+.73*depth,.022][j];
      const z=[.00054,.00123,.00365,.0038][j];
      const tint=C([0xfff9e2,0xe5ece3,0xa4b6bd,0x556b79][j]);
      tint.multiplyScalar(.947+.15*cos(19*x)+.093*sin(2.43*i));
      return [V(x,y+h,side*z+relief*(1-j/3)),tint];
    },side<0);
  }
  edge.grid(n,1,(i,j)=>{
    const [x,depth]=sections[i];
    const relief=.00072*clamp(-depth/.047)*(i%4===2?1:-1);
    return [V(x,shoulder(x)+depth,(j-.5)*.00108+relief),C(0xdcd9bc)];
  });
  flat.grid(n,1,(i,j)=>{
    const [x]=sections[i];
    return [V(x,spine(x),(j-.5)*.0054),C(0xb7c9c7)];
  },true);
}

const gripProfile=[
  [0,0],[0,.024],[.003,.032],[.01,.037],[.021,.0385],[.032,.038],
  [.039,.036],[.048,.032],[.057,.0305],[.078,.0305],[.09,.031],
  [.101,.0305],[.136,.031],[.253,.031],[.289,.031],[.298,.03],
  [.306,.0305],[.31,.032],[.315,.0325],[.32,.0295],[.332,.028],
  [.344,.027],[.361,.0266],[.376,.0264],[.391,.0268],[.409,.0274],
  [.419,.0283],[.427,.0294],[.435,.0323],[.438,.034],[.441,.0345],
  [.444,.0332],[.447,.0345],[.452,.0365],[.458,.0378],[.467,.0375],
  [.472,.0344],[.476,.0295],[.477,.023],[.478,0]
];

// Cylindrical ash grain. The latewood bends around two narrow knots.
function ashGrain(){
  const w=192,h=288;
  const data=new Uint8Array(4*w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5)/w,t=(j+.5)/h,a=2*PI*u;
    let curl=.127*sin(5*a+3*t)+.35*cos(16*t+2*a)+.12*sin(36*t+a);
    let dark=0;
    for(const [x,y] of [[.934,.633],[.595,.589],[.161,.182]]){
      const dx=u-x,dy=t-y;
      const r=sqrt(411*dx*dx+324*dy*dy);
      curl+=.86*Math.exp(-.7*r*r);
      dark+=.426*clamp(1-1.86*r)+.19*clamp(1-abs(r-.675)*8);
    }
    const phase=a*13+3*curl+.22*cos(3*a-16*t);
    const core=clamp(.53+.47*cos(phase));
    const grain=pow(core,8)*(.159+.093*cos(a*7+9*t));
    const ring=pow(.5+.5*cos(3*phase+.4),7)*.049;
    const tone=1-.05*core-grain-ring-dark;
    const k=(j*w+i)*4;
    data[k]=max(0,255*tone);
    data[k+1]=max(0,255*(tone*1.184-.184));
    data[k+2]=max(0,255*(tone*1.389-.389));
    data[k+3]=255;
  }
  const map=new THREE.DataTexture(data,w,h);
  map.name='Flowing radial ash grain';
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.wrapS=THREE.RepeatWrapping;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

function handleCenter(side,y){
  const bend=clamp((y-.292)/.182);
  return side*(.773+.017*bend*bend);
}
function turn(part,side,profile,segments,pigment){
  part.grid(segments,profile.length-1,(i,j,u,t)=>{
    const [y,r]=profile[j],a=PI*2*u;
    const p=V(handleCenter(side,y)+sin(a)*r,y,r*cos(a));
    return [p,pigment(a,j,y,t)];
  });
}

function handle(side,wood,iron,brass){
  turn(wood,side,gripProfile,28,(a,j,y)=>{
    // Flow the grain around the shoulder and the swell at the pommel.
    const spin=a+sin(y*41+cos(a*3)+side)*.048+.085*sin(y*5);
    const grain=sin(spin*7+.4*sin(3*spin+37*y))+.435*cos(12*spin-.7);
    const col=C(0x722e18).lerp(C(0xd67b32),.52+.33*grain);
    const worn=.494*clamp(1-abs(y-.379)/.085);
    col.lerp(C(0xe5ad64),worn);
    const seam=clamp(1-abs(y-.299)*52)+clamp(1-abs(y-.105)*48);
    col.multiplyScalar(.968-.43*seam);
    if([8,19,31].includes(j))col.multiplyScalar(.6);
    if([4,18,29,36].includes(j))col.multiplyScalar(1.155);
    if(j===38||j===1)col.lerp(C(0xe7ae70),.43);
    return col;
  });
  turn(iron,side,[
    [.102,.028],[.102,.037],[.108,.04],[.122,.04],
    [.133,.038],[.137,.0365],[.268,.0365],[.272,.038],
    [.278,.04],[.29,.04],[.295,.036],[.295,.028]],18,
    (a,j)=>C([0x242e35,0x424747,0x607079,0x42525c,0x303c45,0x28333a,
      0x33414c,0x35454d,0x627078,0x434f58,0x809197,0x303639][j])
      .lerp(C(0xaf6633),.14+.14*sin(a*4+side)));
  for(const h of [.11,.282]){
    turn(brass,side,[[h-.0038,.039],[h-.003,.041],[h+.003,.041],[h+.004,.039]],
      20,(a,j)=>C([0x794428,0xdf9a4a,0xba723a,0xe9b366][j]));
  }
}

function plate(part,shape,z0,z1,s,side,hex,bevel=.004){
  const mid=V(0,0,0);
  const base=shape.map(([x,y])=>{const p=V(s*x,y,0);mid.add(p);return p;});
  mid.divideScalar(shape.length);
  const rows=[[z0,0,.55],[z1-bevel,0,.845],[z1,.04,1.298],[z1,.135,.911]];
  const orient=s*side<0;
  part.grid(base.length,rows.length-1,(i,j)=>{
    const [z,t,shade]=rows[j];
    const p=base[i%base.length].clone().lerp(mid,t);
    p.z=side*z;
    const tint=C(hex).multiplyScalar(shade*(.891+.163*sin(16*p.y)));
    return [p,tint];
  },orient);
  const c=C(hex);
  for(let j=0;j<2;j++){
    const p=mid.clone();p.z=side*(j===0?z0:z1);
    const index=part.v(p,c.clone().multiplyScalar(.733),.5,.5);
    const ids=base.map((point,i)=>{
      const b=point.clone().lerp(mid,j===0?0:.135);
      b.z=p.z;
      return part.v(b,c.clone().multiplyScalar(.927),.5+.49*cos(2*PI*i/base.length),
        .5+.49*sin(2*PI*i/base.length));
    });
    for(let i=0;i<base.length;i++){
      const k=(i+1)%base.length;
      if((!j)!==orient)part.indices.push(index,ids[k],ids[i]);
      else part.indices.push(index,ids[i],ids[k]);
    }
  }
}

function bolt(part,slots,x,y,z,side,r,sides=12){
  const profile=[[0,1,.49],[.003,1,.722],[.005,.861,1.176],[.006,.695,1],
    [.011,.646,.85],[.012,.515,1.46],[.013,0,1.04]];
  part.grid(sides,profile.length-1,(i,j,u)=>{
    const a=PI*2*u+.23;
    const [depth,size,shade]=profile[j];
    const tint=C(0xb07438).multiplyScalar(shade*(1+.146*sin(a)));
    return [V(x+r*size*cos(a),y+r*size*sin(a),side*(z+depth)),tint];
  },side<0);
  const angle=x*17.5;
  slots.grid(1,1,(i,j,u,t)=>{
    const dx=(u-.5)*r*.98,dy=(t-.5)*.0036;
    const p=V(x+dx*cos(angle)-dy*sin(angle),y+dy*cos(angle)+dx*sin(angle),side*(z+.01312));
    return [p,C(j?0x392118:0x704326)];
  },side<0);
}

// Thin, slightly bowed marks from sharpening and many passes through timber.
function scuffs(parts,random){
  for(const side of [-1,1]){
    for(let k=0;k<43;k++){
      const x=(random()-.5)*1.22;
      const y=lerp(shoulder(x)+.037,spine(x)-.032,random());
      const length=.028+random()*.104;
    const dx=k%6===0 ? .021 : length;
    const dy=k%6===0 ? .028 : .0016*(random()-.5);
      const width=.00051+random()*.00145;
      const hex=k%3===1?0x6d818a:0xb6c5ca;
      parts.grid(5,1,(i,j,u,t)=>{
        const tint=C(hex);
        const offset=sin(PI*u)*(t-.5)*width;
        return [V(x+u*dx,y+dy*u+offset+.00073*sin(PI*u),side*.00408),tint];
      },side<0);
    }
  }
}

export function createProp(){
  let seed=444;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const root=new THREE.Group();root.name='양손 톱';
  const flat=new Part('Tempered blue carbon steel',.375,.616);
  const teeth=new Part('Honed cutting teeth and rakers',.279,.69);
  const wood=new Part('Hand-turned honey ash handles',.555,.02);
  wood.material.map=ashGrain();
  const iron=new Part('Blued iron handle sockets',.408,.568);
  const brass=new Part('Worn brass ferrule bands and lock nuts',.332,.628);
  const scratches=new Part('Brushed steel wear',.418,.597);
  blade(flat,teeth,random);
  scuffs(scratches,random);
  for(const s of [-1,1]){
    handle(s,wood,iron,brass);
    for(const side of [-1,1]){
      // Tapered fishplates sandwich the saw web between the two sockets.
      plate(iron,[[.606,.184],[.636,.154],[.674,.16],[.71,.172],[.76,.167],
        [.773,.227],[.763,.26],[.661,.259],[.627,.246],[.606,.217]],
        .00376,.015,s,side,0x465661);
      plate(iron,[[.686,.185],[.721,.166],[.766,.161],[.792,.172],
        [.793,.249],[.769,.258],[.716,.253],[.686,.241]],
        .014,.035,s,side,0x566976,.006);
      bolt(brass,iron,s*.643,.201,.0145,side,.018);
      bolt(brass,iron,s*.718,.208,.0345,side,.016);
      bolt(brass,iron,s*.771,.207,.0354,side,.019,8);
    }
  }
  for(const part of [flat,teeth,wood,iron,brass,scratches])part.build(root);
  return root;
}
