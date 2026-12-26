import * as THREE from 'three';

// 흙길 끝단. Square 4 m terrain tile. Nominal walk surface and all four
// edge heights are Y=0. The 3 m opening is on +Z between X=-1.5 and +1.5.
// The earth skirt extends to Y=-.20. Rotate by quarter turns about the origin.
export const view=[.34,1.33,1];

export function createProp() {
  const root=new THREE.Group();
  root.name='흙길 끝단';
  let state=6173509;
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const {sin,cos,sqrt,abs,max,min,floor,PI}=Math;
  const TAU=2*PI;
  const pick=p=>p[floor(random()*p.length)];
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>max(0,min(1,x));
  const smooth=x=>{ const t=clamp(x); return t*t*(3-2*t); };
  const color=h=>new THREE.Color(h);
  const seeds=Float32Array.from({length:65536},()=>random()-.5);
  const lookup=(x,z)=>seeds[(x&255)+((z&255)<<8)];
  function noise(x,z) {
    const i=floor(x),j=floor(z);
    const u=smooth(x-i),v=smooth(z-j);
    return mix(mix(lookup(i,j),lookup(i+1,j),u),mix(lookup(i,j+1),lookup(i+1,j+1),u),v);
  }
  const boundary=(x,z)=>smooth(6*(2-max(abs(x),abs(z))));
  function route(x,z) {
    const w=smooth(2-z),q=x+w*(.079*sin(3*z)-.034*cos(4*z+.56));
    const cap=min(0,z-.122)*1.044;
    const drift=w*(.17*noise(4*x+39,4*z)+.091*noise(8*x,8*z+35)+.034*noise(18*x,18*z));
    return sqrt(q*q+cap*cap)-1.5+drift;
  }
  function track(x,z) {
    const axle=.643+.028*sin(z*2.7+.75);
    const g=x+.086*sin(2*z-.85)+.015*sin(6*z+.55);
    const d=abs(abs(g)-axle);
    const k=x<0?1.17:.91;
    return (1-smooth(d*4.8))*smooth(1.35*(z+k))*(.82+.3*noise(3*x,4*z));
  }
  function height(x,z) {
    const d=route(x,z), grass=smooth((d+.09)*8);
    const n=noise(5*x,4*z)*.021+noise(11*x,10*z)*.009;
    return boundary(x,z)*(-.009-.022*track(x,z)+n+.012*grass-.014*(1-smooth(abs(d)*6)));
  }

  // Ground paint in square world coordinates. The path has a crumbly, broken
  // shoulder and two broad swept tracks that trail off before the rounded end.
  const N=640, pixels=new Uint8Array(4*N*N);
  function pigment() {
    const loam=[129,68,38],dust=[202,140,80],green=[51,97,44],straw=[137,154,56];
    for(let j=0;j<N;j++) for(let i=0;i<N;i++) {
      const x=(i+.5)*4/N-2,z=(j+.5)*4/N-2, k=(i+j*N)*4;
      const f=boundary(x,z),n=noise(2.6*x,2.6*z), m=noise(7*x+43,8*z);
      const flecks=noise(31*x+21,29*z+11),grain=noise(77*x,74*z);
      const rough=.52*n+.265*m+.114*flecks+.038*grain;
      const d=route(x,z)+f*(.061*flecks+.026*grain);
      const edge=smooth(.46+19*d);
      const worn=track(x,z);
      const bank=1-smooth(abs(d)*5.6);
      const broken=(smooth((rough+.11)*5)-.5)*.14;
      const grass=clamp(.46+1.15*rough+broken+.12*flecks-.44*bank);
      const lip=.094*(1-smooth(abs(d+.094)*17));
      const dirt=clamp(.53+.64*rough+.085*m+broken+.29*worn-.4*bank-.15*smooth((d+.5)*2.2)+lip);
      const jitter=(4*grain+1.3*flecks)*f;
      for(let c=0;c<3;c++) {
        const earth=mix(loam[c],dust[c],dirt);
        const leaf=mix(green[c],straw[c],grass);
        const fixed=d>0?[91,126,51][c]:[167,105,59][c];
        pixels[k+c]=Math.round(mix(fixed,mix(earth,leaf,edge)+jitter,f*.86+.14));
      }
      pixels[k+3]=255;
    }
    // Short chisel-shaped strokes give a broken painted edge to the washes.
    function dab(x,z,rx,rz,a,tone,strength) {
      const c=cos(a),s=sin(a),r=max(rx,rz), step=4/N;
      const x0=max(0,floor((x-r+2)/step)),x1=min(N-1,floor((x+r+2)/step));
      const z0=max(0,floor((z-r+2)/step)),z1=min(N-1,floor((z+r+2)/step));
      for(let j=z0;j<=z1;j++) for(let i=x0;i<=x1;i++) {
        const dx=(i+.5)*step-2-x,dz=(j+.5)*step-2-z;
        const u=(dx*c+dz*s)/rx,v=(-dx*s+dz*c)/rz;
        const w=(1-smooth((abs(u)+.93*abs(v+.13*u*u)-.64)*2.7))*strength;
        if(w<=0) continue;
        const p=4*(i+j*N);
        for(let channel=0;channel<3;channel++)
          pixels[p+channel]=mix(pixels[p+channel],tone[channel],w);
      }
    }
    for(let i=0;i<3800;i++) {
      const x=random()*3.94-1.97,z=random()*3.94-1.97,d=route(x,z);
      const f=boundary(x,z);
      if(d>0) {
        const tint=pick([[180,185,59],[212,200,77],[65,109,52],[77,128,47]]);
        const s=.009+random()*.049;
        dab(x,z,s,s*.38,-.55+.8*random(),tint,.4*f);
      } else {
        const tint=pick([[132,66,41],[231,166,86],[219,149,79],[249,198,126]]);
        const s=.006+random()*random()*.046;
        dab(x,z,s,s*(.2+random()*.53),random()*1.28-.6,tint,.33*f);
      }
    }
    // Partly polished streaks in each wheel rut, discontinuous at the cap.
    for(const side of [-1,1]) for(let i=0;i<55;i++) {
      const z=-.96+random()*2.87,k=.62*side-.08*sin(2*z-.85);
      const x=k+(random()-.5)*.34;
      dab(x,z,.055+.14*random(),.005+.012*random(),1.54+.14*cos(2*z),
        pick([[134,72,38],[216,148,85],[200,133,68]]),.34*boundary(x,z)*smooth((1+z)*2.2));
    }
    // Exposed clay on the little cuts between tyre runs.
    for(let i=0;i<16;i++) {
      let x=2.67*random()-1.34,z=3.05*random()-1.27;
      if(route(x,z)>-.08||track(x,z)>.5) continue;
      let a=random()*TAU;
      for(let k=0;k<5;k++) {
        const r=.012+random()*.034;
        a+=random()*1.4-.7;
        const dx=cos(a)*r,dz=sin(a)*r;
        dab(x+dx,z+dz,r*1.3,.009-k*.0009,a,[103,59,39],.53);
        dab(x+dx,z+dz+.008,r,.004,a,[240,178,98],.48);
        x+=2*dx;z+=2*dz;
      }
    }
    const map=new THREE.DataTexture(pixels,N,N,THREE.RGBAFormat);
    map.name='Packed ochre earth, fine grit and trampled turf';
    map.colorSpace=THREE.SRGBColorSpace;
    map.magFilter=THREE.LinearFilter;
    map.minFilter=THREE.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.anisotropy=4;
    map.needsUpdate=true;
    return map;
  }

  const layers=[];
  function layer(name,roughness,extras={}) {
    const mat=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extras});
    const b={mat,p:[],uv:[],rgb:[],idx:[]};
    layers.push(b);
    return b;
  }
  const ground=layer('Dirt lane and turf',.97,{map:pigment()});
  const bank=layer('Cut earth and grass roots',.96);
  const rock=layer('Water-worn shale and river grit',.84);
  const blade=layer('Orchard grass and broadleaf weeds',.78,{side:THREE.DoubleSide});
  const bloom=layer('Field daisies and buttercups',.67,{side:THREE.DoubleSide});
  function point(b,pos,c,u=0,v=0) {
    b.p.push(...pos);b.uv.push(u,v);b.rgb.push(c.r,c.g,c.b);
    return b.p.length/3-1;
  }
  function mesh(b,w,h,fn,reverse=false) {
    const start=b.p.length/3;
    for(let j=0;j<=h;j++) for(let i=0;i<=w;i++) {
      const u=i/w,v=j/h;
      const [p,c]=fn(u,v);
      point(b,p,c,u,v);
      if(i===w||j===h) continue;
      const a=start+j*(w+1)+i,k=a+w+1;
      if(reverse) b.idx.push(a,k,a+1,k,k+1,a+1);
      else b.idx.push(a,a+1,k,k,a+1,k+1);
    }
  }
  const white=color(0xffffff);
  mesh(ground,52,52,(u,v)=>{
    const x=4*u-2,z=4*v-2;
    return [[x,height(x,z),z],white];
  },true);
  const corners=[[-2,2],[2,2],[2,-2],[-2,-2],[-2,2]];
  for(let side=0;side<4;side++) mesh(bank,52,5,(u,v)=>{
    const [x0,z0]=corners[side],[x1,z1]=corners[side+1];
    const x=mix(x0,x1,u),z=mix(z0,z1,u),j=Math.round(v*5);
    const n=noise(x*4.5+18,z*5),m=noise(x*13,z*13);
    const grass=route(x,z)>0;
    const y=[-.2,-.169+n*.019,-.108+m*.023+n*.02,-.052+m*.018,-.025+.018*n,0][j];
    const tones=[0x643825,0x7b4228,0x89502d,0x9b562e,grass?0x57672c:0x9e5b31,grass?0x7f9d36:0xbb7945];
    return [[x,y,z],color(tones[j]).multiplyScalar(1+.28*n+.19*m)];
  });
  mesh(bank,1,1,(u,v)=>[[4*u-2,-.2,4*v-2],color(0x623a29)]);

  // Pebbles have chipped shoulders, flat weathered crowns and embedded feet.
  const palette=[0x9d8068,0xca9261,0xbba684,0x9a8168,0xd6b587,0xae6941,0x927865];
  function pebble(x,z,r,tint) {
    if(max(abs(x),abs(z))+1.27*r>1.99) return;
    const a=TAU*random(),h=height(x,z)-.004,thick=r*(.46+.29*random());
    const spread=.45+.42*random(),slope=.23*random()-.13;
    const poly=Array.from({length:7},(_,i)=>{
      const t=TAU*(i+random()*.35)/7, f=.8+.36*random();
      return [cos(t)*f,sin(t)*f*spread,.9+.19*random()];
    });
    const c=color(tint).multiplyScalar(.82+.22*random());
    mesh(rock,7,3,(u,v)=>{
      const [dx,dz,k]=poly[Math.round(7*u)%7],j=Math.round(v*3);
      const rate=[.93,1,.73,.0001][j];
      const X=dx*r*rate,Z=dz*r*rate;
      const y=h+thick*[-.34,.34,.79,.87][j]+(j===3?0:thick*(slope*dx+k-.96));
      return [[x+X*cos(a)-Z*sin(a),y,z+X*sin(a)+Z*cos(a)],c.clone().multiplyScalar([.4,.75,1.08,1.13][j]*k)];
    },true);
  }
  for(let i=0;i<125;i++) {
    const x=random()*3.64-1.82,z=random()*3.72-1.86;
    const d=route(x,z);
    if(d>.22 || (d<-.36 && random()>.48)) continue;
    const r=(.023+random()*.041)*(d<-.45?.64:1.12);
    pebble(x,z,r,pick(palette));
  }
  const groups=[
    [-1.48,1.33,.12],[1.52,1.68,.093],[1.43,.51,.133],[-1.53,-.22,.113],
    [-1.19,-.975,.117],[.75,-1.153,.119],[.31,-1.336,.085],[1.395,-.58,.108]
  ];
  for(const [x,z,r] of groups) {
    pebble(x,z,r,pick(palette));
    for(let i=0;i<4;i++) {
      const a=random()*TAU;
      pebble(x+r*1.2*cos(a),z+r*1.24*sin(a),r*(.26+.34*random()),pick(palette));
    }
  }
  // Folded ribbons lean out from the centre of each clump. Wide, bent
  // leaves take over from narrow blades near the boot-worn edges.
  function tuft(x,z,s,wide=false) {
    const count=wide?6:5+floor(4*random()),a=TAU*random();
    const base=color(pick([0x3f672b,0x506929,0x4c762e]));
    const tip=color(pick(wide?[0x9cc24a,0x87b143,0xbec64a]:[0xe1d75c,0xa5bf38,0xe3d36b,0x95b844]));
    for(let n=0;n<count;n++) {
      const r=a+TAU*(n+.21*random())/count,dir=sin(r),dep=cos(r);
      const w=s*(wide?.18:.082)*(.7+.68*random());
      const h=s*(.61+.53*random())*(wide?.65:1);
      const length=s*(.19+.68*random())*(wide?1.13:.96);
      const px=x+dir*s*.126,pz=z+dep*s*.126;
      const y=height(px,pz)-.015;
      const top=tip.clone().multiplyScalar(.8+.35*random());
      mesh(blade,2,2,(u,v)=>{
        const b=u*2-1, k=v===0?.46:v===.5?1:.026;
        const push=length*(.27*v+.73*v*v)+abs(b)*w*k*.16;
        const Y=y+h*(v+(wide?.41:.16)*sin(v*PI))+k*w*(.28-.28*abs(b));
        const c=base.clone().lerp(top,v).multiplyScalar(1.05-.16*b);
        return [[px+push*dir+b*w*k*dep,Y,pz+push*dep-b*w*k*dir],c];
      });
    }
  }
  for(let i=0;i<235;i++) {
    const x=random()*3.67-1.835,z=random()*3.67-1.835,d=route(x,z);
    if(d<-.19||d>.27&&random()<.32) continue;
    const s=(.069+random()*.108)*(d<-.05?.55:1);
    tuft(x,z,s,random()>.72);
  }
  for(const [x,z,r] of groups) {
    tuft(x+.12,z-.069,r*1.37,true);
    tuft(x-.119,z-.037,r*.91);
  }
  function flowers(x,z,count) {
    tuft(x,z,.146,true);
    for(let i=0;i<count;i++) {
      const a=i*2.409,dx=.079*sin(a),dz=.068*cos(a);
      const y=height(x,z),h=.11+random()*.081,w=.023+random()*.022;
      mesh(blade,1,2,(u,v)=>[[x+dx*v+(u-.5)*.009,y-.006+h*v,z+dz*v*v],color(0x618133)]);
      const tone=pick([0xffe8ac,0xfff5d6,0xffbf32]);
      for(let j=0;j<5;j++) mesh(bloom,1,2,(u,v)=>{
        const t=TAU*j/5+a,l=v*w,p=(u-.5)*w*(v===.5?.79:.39);
        return [[x+dx+l*sin(t)+p*cos(t),y+h-.008+.011*v+.32*l*sin(t),z+dz+l*cos(t)-p*sin(t)],
          color(v===0?0xe7a325:tone)];
      });
      mesh(bloom,6,1,(u,v)=>[[x+dx+w*.36*cos(TAU*u)*(1-v),y+h+.005*v,z+dz+w*.36*sin(TAU*u)*(1-v)],color(0xf1a529)]);
    }
  }
  flowers(-1.728,.925,3);
  flowers(1.627,-.455,2);
  flowers(.953,-1.52,3);
  flowers(-.62,-1.599,2);
  for(const b of layers) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.rgb,3));
    g.setIndex(b.idx);
    g.computeVertexNormals();
    const m=new THREE.Mesh(g,b.mat);
    m.name=b.mat.name;
    root.add(m);
  }
  return root;
}
