import * as THREE from 'three';

// 목재 기둥 받침. Set on the floor at local y = 0. The 0.24 m square
// timber seats at y = 0.279. The transverse pin runs along X at y = 0.470.
export const view = [0.72,0.79,1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = '목재 기둥 받침';
  const { PI, sin, cos, abs, pow, max, min, exp } = Math;
  const tau = 2*PI;
  const V = (x,y,z) => new THREE.Vector3(x,y,z);
  const C = c => c.isColor ? c : new THREE.Color(c);
  const shade = (color,k) => C(color).clone().multiplyScalar(k);

  // Broad wavy bands, pairs of close growth lines and a few stretched knots.
  // The field is periodic so each face can select a different part of the cut.
  function oakMap() {
    const n = 384;
    const data = new Uint8Array(n*n*4);
    for (let j=0;j<n;j++) for (let i=0;i<n;i++) {
      const u=i/n*tau, v=j/n*tau;
      const bend = sin(2*u+0.8*sin(3*v))+0.7*sin(3*u+v)
        +0.32*cos(6*u+4*v)+0.125*cos(11*u-8*v);
      const sx=sin((u-2.15)*0.5), sy=sin((v-3.2)*0.5);
      const d2=18*sx*sx+106*sy*sy;
      const knot=exp(-d2);
      const p=17*v+1.34*bend+33*sy*exp(-0.26*d2);
      const thin=pow(0.5+0.5*cos(2*p+0.72*sin(5*v)),12);
      const stripe=pow(0.5+0.5*sin(p),4);
      const flake=pow(0.5+0.5*sin(7*p+2*cos(5*u-v)),4);
      const tone=0.924+0.064*sin(p*2-0.65)-0.126*stripe-0.145*thin
        -0.061*flake-0.37*knot*(0.72+0.28*cos(d2*14));
      const k=(j*n+i)*4;
      data[k]=min(255,255*tone);
      data[k+1]=min(255,255*(tone-0.048*stripe));
      data[k+2]=min(255,255*(tone-0.085*stripe));
      data[k+3]=255;
    }
    const map = new THREE.DataTexture(data,n,n);
    map.name = 'Saw cut oak grain';
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearMipMapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
    return map;
  }
  const batch = (name,rough,metal,map=null) => ({
    material: new THREE.MeshStandardMaterial({
      name,roughness:rough,metalness:metal,vertexColors:true,map
    }),pos:[],nor:[],col:[],uv:[]
  });
  const oak=batch('Hand planed golden oak',0.61,0.02,oakMap());
  const steel=batch('Blued steel straps and pin lugs',0.39,0.59);
  const head=batch('Burnished edges of wrought fasteners',0.36,0.65);
  const rot = (p,i) => [
    V(p.x,p.y,p.z),V(p.z,p.y,-p.x),V(-p.x,p.y,-p.z),V(-p.z,p.y,p.x)
  ][i%4];
  function node(p,c,u=p.x*2,v=p.y*2) { return [p,C(c),u,v]; }
  function tri(mat,a,b,c) {
    const n=b[0].clone().sub(a[0]).cross(c[0].clone().sub(a[0]));
    if (n.lengthSq()<1e-20) return;
    n.normalize();
    for(const [p,col,u,v] of [a,b,c]) {
      mat.pos.push(...p.toArray());
      mat.nor.push(...n.toArray());
      mat.col.push(...col.toArray());
      mat.uv.push(u,v);
    }
  }
  function stitch(mat,rings) {
    for(let j=1;j<rings.length;j++) for(let i=1;i<rings[j].length;i++) {
      const a=rings[j-1][i-1], b=rings[j-1][i], c=rings[j][i], d=rings[j][i-1];
      tri(mat,a,b,c);
      tri(mat,a,c,d);
    }
  }
  // Clipped corners followed by a narrow plane catch light at each arris.
  // Profile entries give half width, height, corner cut and local colour.
  function block(mat,shape,mode='horizontal') {
    for(let s=0;s<4;s++) {
      const faces=shape.map(([r,y,cut,color])=>{
        const c = min(r*0.68,cut);
        const ring=[[-r+c,r],[r-c,r],[r-0.74*c,r-0.092*c],
          [r-0.092*c,r-0.74*c],[r,r-c]];
        return ring.map(([x,z],i)=>{
          const p=rot(V(x,y,z),s);
          const col=shade(color,[0.97,1,1.08,1.02,0.97][i]*(1-0.036*s));
          let a=x*1.55+s*0.26+0.53, b=2.4*y+0.18+s*0.41+0.48*(r-z);
          if(mode==='vertical') {
            a=2.09*y+0.07*s;
            b=2.62*x+0.28*s+0.4;
          }
          if(mode==='top') {
            a=1.78*p.x+0.38;
            b=2.25*p.z+0.19;
          }
          return node(p,col,a,b);
        });
      });
      stitch(mat,faces);
    }
  }
  block(oak,[
    [0.0001,0,0,0x5b361e],[0.25,0,0.027,0x57301e],[0.272,0.006,0.032,0x714227],
    [0.281,0.014,0.034,0x95532b],[0.281,0.031,0.034,0xb06835],
    [0.279,0.039,0.034,0xa55c26],[0.273,0.044,0.034,0x754022],
    [0.273,0.083,0.034,0x58311c],[0.282,0.088,0.036,0xbc753c],
    [0.282,0.106,0.036,0xbe7334],[0.277,0.113,0.037,0xe6a055]
  ]);
  block(oak,[
    [0.277,0.113,0.037,0xe6a055],[0.252,0.130,0.036,0xc67d3a],
    [0.230,0.135,0.030,0x985d35],[0.219,0.135,0.03,0x784321],
    [0.214,0.139,0.027,0x63381d]
  ],'top');
  block(oak,[
    [0.214,0.139,0.027,0x63381d],[0.212,0.146,0.028,0x98603b],
    [0.212,0.154,0.028,0xd09359],[0.209,0.159,0.029,0xb67034],
    [0.194,0.176,0.032,0xca7f40],[0.18,0.209,0.034,0xa75b2a],
    [0.173,0.239,0.037,0xb66f39],[0.173,0.268,0.037,0xa35d2e],
    [0.178,0.275,0.035,0x8d4e26],[0.181,0.279,0.033,0x723d20],
    [0.183,0.288,0.032,0x5f321d],[0.19,0.297,0.032,0x663520]
  ],'vertical');
  block(oak,[
    [0.19,0.297,0.032,0x663520],[0.198,0.303,0.028,0xb67036],
    [0.211,0.307,0.027,0xd18a48],[0.217,0.314,0.027,0xc7813c],
    [0.217,0.322,0.027,0x92512a],[0.213,0.323,0.027,0x75432d],
    [0.213,0.354,0.027,0x784021],[0.217,0.356,0.027,0xa9672f],
    [0.217,0.377,0.027,0xbd7134],[0.212,0.384,0.025,0xe5a45c]
  ]);
  block(oak,[
    [0.212,0.384,0.025,0xe5a45c],[0.203,0.389,0.024,0xca8945],
    [0.139,0.389,0.008,0xc08141],[0.126,0.384,0.004,0xe4a45c],
    [0.123,0.377,0.002,0x844a24],[0.123,0.316,0.002,0x64321e],
    [0.123,0.282,0.002,0x42241b],[0.117,0.279,0.002,0x3c2319],
    [0.0001,0.279,0,0x573523]
  ],'top');

  function strap(r,y,h,c) {
    block(steel,[
      [r-0.01,y-h,c,0x2b2223],[r+0.002,y-h,c,0x4b4850],
      [r+0.006,y-h+0.005,c+0.002,0x65696d],[r+0.006,y+h-0.005,c+0.002,0x48545e],
      [r+0.004,y+h-0.002,c+0.001,0x869498],[r+0.001,y+h,c,0x6c777a],
      [r-0.01,y+h,c,0x2c2525]
    ]);
  }
  strap(0.278,0.063,0.022,0.035);
  strap(0.217,0.339,0.022,0.028);
  function bolt(pos,normal,radius) {
    const axis=Math.abs(normal.y)>0.99?V(1,0,0):V(normal.z,0,-normal.x);
    const side=V().crossVectors(normal,axis);
    function spin(mat,n,profile) {
      const rings=profile.map(([r,h,color])=>Array.from({length:n+1},(_,i)=>{
        const a=tau*i/n+PI/6;
        const p=pos.clone().addScaledVector(axis,sin(a)*radius*r)
          .addScaledVector(side,-cos(a)*radius*r).addScaledVector(normal,radius*h);
        return node(p,color,i/n,h);
      }));
      stitch(mat,rings);
    }
    spin(steel,12,[[1.08,-0.1,0x2d3139],[1.08,0.085,0x63696d],
      [0.937,0.22,0x8b8d8b],[0.45,0.22,0x3e4146]]);
    spin(head,6,[[0.73,0.19,0x604b3a],[0.73,0.478,0x988570],
      [0.542,0.601,0xc1ac8a],[0.001,0.62,0x9e875e]]);
  }
  for(let s=0;s<4;s++) {
    const norm=rot(V(0,0,1),s);
    for(const x of [-0.192,0,0.192]) bolt(rot(V(x,0.063,0.284),s),norm,0.015);
    for(const x of [-0.135,0.135]) bolt(rot(V(x,0.339,0.223),s),norm,0.0156);
  }

  // Opposed iron lugs. A continuous bevel wraps the circular pin bore,
  // both faces, and the round shoulder of each strap.
  for(const s of [-1,1]) {
    const outline=[
      [0.027,0,0x525968],[null,0,0x444e56],
      [null,0.0035,0x808c8f],[null,0.022,0x50565a],
      [null,0.025,0x909794],[0.037,0.025,0x414e59],
      [0.032,0.026,0x70838a],[0.027,0.028,0x768087],
      [0.023,0.024,0x878784],[0.023,0.004,0x2d3136],[0.027,0,0x525968]
    ];
    const loop=outline.map(([radius,d,color],j)=>Array.from({length:49},(_,i)=>{
      const theta=tau*i/48;
      const du=sin(theta),dv=-cos(theta);
      const R=dv>0?0.078:min(0.078/max(abs(du),1e-6),-0.092/dv);
      const r=radius??(R-((j===1||j===4)?0.0045:0));
      const p=V(s*(0.122+d),0.47+r*dv,-s*r*du);
      return node(p,shade(color,0.91+0.12*dv+0.05*cos(3*theta)),i/48,j*0.1);
    }));
    stitch(steel,loop);
    // Slightly radiused return plates, let into the top of the cap.
    const foot=[
      [0.045,0.095,0.384,0x372f2b],[0.045,0.095,0.397,0x414752],
      [0.041,0.091,0.401,0x899298],[0.032,0.079,0.401,0x525c61],
      [0.0001,0.0001,0.401,0x4e545c]
    ].map(([w,l,y,c])=>{
      const cut=min(0.011,0.5*w);
      return [[-w+cut,l],[w-cut,l],[w,l-cut],[w,-l+cut],[w-cut,-l],
        [-w+cut,-l],[-w,-l+cut],[-w,l-cut],[-w+cut,l]].map(([x,z])=>
          node(V(s*0.165+x,y,z),c,x,z));
    });
    stitch(steel,foot);
    for(const z of [-0.058,0.058]) bolt(V(s*0.179,0.401,z),V(0,1,0),0.016);
  }
  for(const b of [oak,steel,head]) {
    const g=new THREE.BufferGeometry();
    for(const [key,array,size] of [['position',b.pos,3],['normal',b.nor,3],
      ['color',b.col,3],['uv',b.uv,2]]) {
      g.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
    }
    const m=new THREE.Mesh(g,b.material);
    m.name=b.material.name;
    prop.add(m);
  }
  return prop;
}
