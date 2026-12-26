import * as THREE from 'three';

export const view = [.418,.716,1];

// 솔방울 무더기. Local modelling units are centimetres. The root lies between
// the four cones resting on the ground, immediately below the loose top cone.
export function createProp() {
  const root = new THREE.Group();
  root.name='솔방울 무더기';
  const V=(...p)=>new THREE.Vector3(...p),C=h=>new THREE.Color(h);
  const {cos,sin,PI,pow,max}=Math;
  let seed=325134;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const jitter=()=>random()*2-1;
  const layer=(name,r)=>({name,r,p:[],c:[],uv:[],i:[]});
  const scales=layer('Pine | honey edges and chestnut seed scales',.73);
  const bark=layer('Pine | umber stem and seed core',.92);
  const needles=layer('Fallen needles | olive and dry straw',.66);
  const vertex=(m,p,c,u,v)=>{
    m.p.push(p.x,p.y,p.z);
    m.c.push(c.r,c.g,c.b);
    m.uv.push(u,v);
    return m.p.length/3-1;
  };
  const join=(m,a,b,n)=>{
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      m.i.push(a+i,a+j,b+i,b+i,a+j,b+j);
    }
  };
  const close=(m,start,n,tip)=>{
    for(let i=0;i<n;i++) m.i.push(start+i,start+(i+1)%n,tip);
  };
  const profile=[[0,-1],[.722,-.688],[1,.112],[.835,.87],
    [0,1.064],[-.725,.815],[-1,.132],[-.753,-.65]];
  function cone(x,z,length,az,up,spread,tint,height=0,count=59) {
    const first=[bark.p.length,scales.p.length];
    const axis=V(cos(az),up,sin(az)).normalize();
    const u=V(-sin(az),0,cos(az)),v=axis.clone().cross(u);
    const bow=.026*jitter(),twist=PI*jitter();
    const centre=t=>axis.clone().multiplyScalar((t-.5)*length)
      .addScaledVector(u,length*bow*sin(PI*t)).add(V(x,0,z));
    const radial=a=>u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
    const radius=t=>length*spread*(1.02-.287*t)*pow(max(.008,sin(PI*(.08+.92*t))),.638);
    const core=[[-.072,.032],[-.057,.042],[-.006,.046],[0,.083],[.11,.114],[.25,.144],
      [.402,.14],[.561,.126],[.759,.097],[.919,.051],[.991,.009]];
    for(let k=0;k<core.length;k++) {
      const [t,r]=core[k],index=bark.p.length/3;
      for(let j=0;j<10;j++) {
        const d=radial(j*.2*PI);
        vertex(bark,centre(t).addScaledVector(d,length*r*(1+jitter()*.07)),
          C(k<3?0x794534:0x3a1c19).multiplyScalar(1+.19*jitter()),j/10,t);
      }
      if(k)join(bark,index-10,index,10);
      else close(bark,index,10,vertex(bark,centre(-.078),C(0xcb955c),.5,.5));
    }
    // Each seed scale follows a golden-angle spiral. The narrow, dark stem
    // curls to a flared shield with a rolled lip and its own woody umbo.
    for(let k=0;k<count;k++) {
      const t=.037+.946*(k+.26*jitter())/(count-1),r=radius(t);
      const a=twist+k*2.3999632+.042*jitter(),n=radial(a),b=axis.clone().cross(n);
      const size=Math.sqrt(59/count);
      const width=(.398*r+.012*length)*size*(1+.113*jitter());
      const depth=(.043*length+.043*r)*size*(1+.083*jitter());
      const reach=r*(1+.105*jitter());
      const tilt=(t-.525)*1.298+.152*jitter()-.107;
      const face=n.clone().multiplyScalar(cos(tilt)).addScaledVector(axis,sin(tilt));
      const rise=axis.clone().multiplyScalar(cos(tilt)).addScaledVector(n,-sin(tilt));
      const p=centre(t).addScaledVector(n,reach);
      const start=centre(max(0,t-.148)).addScaledVector(n,r*.235);
      const hue=C(tint).lerp(C(0xb7582a),random()*.32).multiplyScalar(.53+.52*random());
      const dark=C(0x2e1616).lerp(hue,.082),light=hue.clone().lerp(C(0xf9c583),.215);
      const ringShape=profile.map(([i,j])=>[i*(1+.106*jitter()),j+.1*jitter(),.078*jitter()]);
      const base=scales.p.length/3;
      for(let ring=0;ring<5;ring++) {
        const center=[start,start.clone().lerp(p,.695).addScaledVector(axis,.018*length),
          p,p.clone().addScaledVector(face,.009*length),p.clone().addScaledVector(face,.013*length)][ring];
        const w=[.28,.883,1,.862,.237][ring],h=[.324,.376,1,.761,.327][ring];
        for(let j=0;j<profile.length;j++) {
          const [sx,sy,dz]=ringShape[j];
          const pos=center.clone().addScaledVector(b,width*sx*w).addScaledVector(rise,depth*sy*h)
            .addScaledVector(face,depth*(dz-.244*sx*sx+.13*sy*sy));
          const col=[dark,dark.clone().lerp(hue,.376+.254*sy),
            hue.clone().lerp(light,.099+.155*sy),light.clone().lerp(hue,.214-.154*sy),
            hue.clone().lerp(dark,.628)][ring];
          vertex(scales,pos,col,.5+.44*sx*w,.5+.44*sy*h);
        }
        if(ring)join(scales,base+8*(ring-1),base+8*ring,8);
      }
      const bud=p.clone().addScaledVector(face,length*.025)
        .addScaledVector(b,.14*width*jitter()).addScaledVector(rise,-.11*depth);
      close(scales,base+32,8,vertex(scales,bud,dark,.5,.45));
    }
    let minY=Infinity;
    for(const [i,m] of [bark,scales].entries())
      for(let j=first[i]+1;j<m.p.length;j+=3) minY=Math.min(minY,m.p[j]);
    for(const [i,m] of [bark,scales].entries())
      for(let j=first[i]+1;j<m.p.length;j+=3) m.p[j]+=height-minY;
  }
  cone(-4.32,3.65,10.28,3.316,-.084,.301,0xa45129);
  cone(4.18,2.09,9.43,2.053,-.16,.295,0x753723);
  cone(-2.54,-2.34,10.29,.135,-.144,.293,0x8b492d);
  cone(3.349,-4.875,7.58,-2.13,.199,.317,0xb05e2c,0,46);
  cone(-.274,.583,8.86,2.30,.071,.302,0x904b29,4.283,54);

  function fascicle(x,z,a,l,color) {
    for(let k=0;k<3;k++) {
      const angle=a+.145*(k-1)+.037*jitter(), len=l*(1+.12*jitter());
      const bend=.108*jitter(),start=needles.p.length/3;
      for(let j=0;j<=5;j++) {
        const t=j/5,side=len*bend*t*t,w=.084*(1-.791*t*t);
        const p=V(x+cos(angle)*len*t-side*sin(angle),.047+(.06+.062*k)*sin(t*PI),z+sin(angle)*len*t+side*cos(angle));
        for(let q=-1;q<=1;q++){
          const col=C(color).lerp(C(0xeacb73),.34*t*t+.23*(1-q*q));
          vertex(needles,p.clone().add(V(q*w*cos(angle+PI*.5),.038*(1-q*q),q*w*sin(angle+PI*.5))),col,.5*q+.5,t);
        }
        let h=start+j*3;
        if(j)for(let q=0;q<2;q++) needles.i.push(h-3+q,h-2+q,h+q,h+q,h-2+q,h+1+q);
      }
    }
  }
  fascicle(-3,3.94,.47,5.72,0x686c27);
  fascicle(-5.33,.01,-2.524,5.697,0x626e29);
  fascicle(4.324,.984,.106,5.824,0x737332);
  fascicle(3.387,3.64,.715,4.154,0xaa702e);
  fascicle(-.672,-4.017,-1.911,4.216,0xb07532);
  for(const m of [scales,bark,needles]) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(m.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));
    g.setIndex(m.i);
    g.computeVertexNormals();
    g.scale(.01,.01,.01);
    const material=new THREE.MeshStandardMaterial({name:m.name,roughness:m.r,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,material);
    mesh.name=m.name;
    root.add(mesh);
  }
  return root;
}
