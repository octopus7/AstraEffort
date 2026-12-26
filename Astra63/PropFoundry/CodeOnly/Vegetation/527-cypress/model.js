import * as THREE from 'three';

// 사이프러스 | Mediterranean cypress, narrow fastigiate form. Soil line y = 0.
export const view = [.43,.165,1];

export function createProp() {
  const tree=new THREE.Group();
  tree.name='사이프러스';
  const {PI,sin,cos,max,min,pow,abs}=Math;
  const tau=PI*2, H=7.3;
  let seed=527013;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const range=(a,b)=>a+(b-a)*random();
  const clamp=t=>min(1,max(0,t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const tint=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp(t));
  const batch=(name,roughness)=>({
    material:new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,side:THREE.DoubleSide}),
    p:[],c:[],uv:[],wind:[],index:[]
  });
  const bark=batch('Cypress | fluted cinnamon heartwood',.88);
  const leaf=batch('Cypress | deep evergreen scale foliage',.82);
  const wind=(y,flex=0)=>{
    const sway=pow(clamp(y/H),1.85);
    return clamp(sway+flex*(1-sway));
  };
  function surface(b,n,m,fn) {
    for(let i=0;i<=n;i++) for(let j=0;j<=m;j++) {
      const [p,c,w]=fn(i/n,j/m,i,j);
      const k=b.wind.length;
      b.p.push(...p); b.c.push(c.r,c.g,c.b); b.uv.push(j/m,i/n); b.wind.push(w);
      if(i&&j) b.index.push(k-m-2,k-1,k,k-m-2,k,k-m-1);
    }
  }
  // All boughs follow the same slight bend in the leader.
  function local(y,a,r,d=0) {
    const X=.074*sin(1.19*y)+.098*pow(y/H,4);
    const Z=.054*sin(.68*y);
    return [X+cos(a)*r-sin(a)*d,y,Z+sin(a)*r+cos(a)*d];
  }
  const trunk=[
    [0,.26],[.064,.236],[.19,.182],[.47,.149],[.76,.135],[1.06,.123],
    [1.68,.114],[2.6,.095],[4.1,.064],[5.6,.034],[6.89,.006]
  ];
  surface(bark,trunk.length-1,22,(v,u,i,j)=>{
    const [y,r]=trunk[i],a=tau*u+.26*sin(y);
    const flute=.092*sin(5*a+.7*y)+.063*sin(9*a+2*y)+.044*cos(11*a);
    const k=.63+.22*sin(7*a+.66*y)+.115*cos(11*a+.35*y);
    const c=tint(0x361f20,0xb67b4c,k).multiplyScalar(.62+.14*sin(y*6)+flute);
    return [local(y,a,r*(1+flute)),c,wind(y)];
  });
  // Follow the flutes with narrow, broken strips of lighter and darker bark.
  for(let j=0;j<22;j++) {
    const h=j%3===0?0:1;
    surface(bark,4,1,(v,u,i)=>{
      const [y,r]=trunk[i+h],a=tau*j/22+.26*sin(y);
      const fl=.092*sin(5*a+.7*y)+.063*sin(9*a+2*y)+.044*cos(11*a);
      const p=local(y,a,r*(1+fl)+.002,.014*(u-.5)*(.04+sin(PI*v)));
      return [p,tint(0x4b261b,0xbe8242,(j%2?.71:.14)+.18*u),wind(y)];
    });
  }
  // Shallow tapering buttresses start inside the trunk and flare at ground level.
  for(let i=0;i<6;i++) {
    const angle=i*tau/6+range(-.18,.18),len=range(.32,.48),h=range(.35,.78);
    surface(bark,5,6,(v,u)=>{
      const a=angle+.14*sin(v*PI), k=cos(PI*(u-.5));
      const y=v*h;
      const r=.105+(len-.105)*pow(1-v,2.8);
      const p=local(y,a,.102+(r-.102)*k,.118*sin(PI*(u-.5))*(1-.84*v));
      return [p,tint(0x39211c,0x905431,k*.71+v*.15),wind(y)];
    });
  }
  for(let i=0;i<9;i++) {
    const a=i*2.4, h=range(.5,.72);
    surface(bark,4,5,(t,u)=>{
      const y=h+.84*t, r=.055*(1-t*.93), q=u*tau;
      const p=local(y,a,.06+.36*pow(t,.8)+r*cos(q),r*sin(q));
      return [p,tint(0x48291f,0x8d5630,.5+.41*sin(q)),wind(y)];
    });
  }
  // The crown is widest just above the low skirt. Upper branches hug the
  // central stem instead of forming the horizontal tiering of a pine.
  const profile=[
    [.68,.058],[.8,.367],[.98,.484],[1.32,.607],[1.82,.65],[2.36,.652],
    [3.18,.603],[3.65,.588],[4.12,.529],[4.67,.447],[5.18,.368],
    [5.7,.283],[6.15,.205],[6.51,.154],[6.84,.1],[7.1,.047],[H,.003]
  ];
  function radius(y) {
    for(let i=1;i<profile.length;i++) {
      const [b,r]=profile[i], [a,q]=profile[i-1];
      if(y<=b) return mix(q,r,clamp((y-a)/(b-a)));
    }
    return .002;
  }
  surface(leaf,profile.length-1,16,(t,u,i,j)=>{
    const [y,r]=profile[i],a=u*tau+.29*sin(t*5);
    const f=1+.071*sin(6*a+y*.99)+.055*cos(4*a-1.6*y);
    const c=tint(0x0b2929,0x365f35,.165+.66*t+.18*sin(5*a+y));
    c.lerp(new THREE.Color(0x94ad44),pow(t,15));
    return [local(y,a,r*f),c,wind(y)];
  });
  const greens=[
    [0x133932,0x326b40,0x77984e],
    [0x10302f,0x24563c,0x659352],
    [0x10382f,0x3e723a,0x8ca53f],
    [0x102d2f,0x215445,0x569262],
    [0x163d31,0x4a7436,0xa6ba53]
  ];
  const paint=(pal,v,b)=>{
    const c=v<.62?tint(pal[0],pal[1],v/.62):tint(pal[1],pal[2],(v-.62)/.38);
    return c.multiplyScalar(b);
  };
  // Several pairs of scale leaves flatten into a single ridged spray.
  function spray(p,a,len,lean,phase,pal,w0,push=.133) {
    const levels=[0,.237,.314,.52,.608,.78,1];
    const widths=[.015,.133,.066,.122,.063,.074,.004];
    surface(leaf,6,2,(u,v,i,j)=>{
      const f=levels[i], k=2*v-1;
      const off=len*(lean*f+.09*sin(f*PI+phase)*f+k*widths[i]);
      const out=len*(push*f+.045*(1-abs(k))*sin(f*PI));
      const y=p[1]+len*(f+abs(k)*widths[i]*.54);
      const q=[p[0]+out*cos(a)-off*sin(a),y,p[2]+out*sin(a)+off*cos(a)];
      return [q,paint(pal,.48+.45*f,j===1?1.08:.82+.075*k),mix(w0,wind(y,.34),f)];
    });
  }
  // Successive upright boughs wind around the leader with gently curling tips.
  // Their lateral sprays lie in different planes so the crown reads in the round.
  const count=38;
  for(let i=0;i<count;i++) {
    const q=i/(count-1),a=i*2.39996+range(-.13,.13);
    const low=.601+5.69*pow(q,1.21)+range(-.052,.062);
    const height=min(range(1.85,2.74)*(1-.57*q*q),H-low-.078);
    const w=radius(low+.45*height);
    const width=(.031+.42*w)*range(.85,1.17);
    const thickness=width*range(.71,.93), lean=range(-.58,.58), reach=range(.79,1.22);
    const phase=random()*tau;
    const pal=greens[q<.23?[0,1,3,1][i%4]:[1,2,0,3,2,0,4][i%7]];
    const brightness=range(.78,1.02)*(.86+q*.23);
    const angle=t=>a+.093*sin(phase+t*3.3);
    function bough(t,theta) {
      const y=low+t*height, az=angle(t);
      const f=pow(max(0,sin(t*PI)),.71+.21*t)*(1.28-.52*t)+.012;
      const ribs=1+.092*sin(theta*4+phase+.81*t)+.084*cos(3*theta-1.5*t+phase);
      const r=radius(y)*(.584+.421*pow(t,.55)+.054*t)
        +w*reach*(.094*t+.094*sin(t*PI));
      const x=r+thickness*ribs*f*cos(theta);
      const z=width*(f*ribs*sin(theta)+lean*t*t+.125*sin(t*PI*2+phase));
      return local(y,az,x,z);
    }
    const stations=[0,.141,.292,.451,.613,.756,.897,1];
    surface(leaf,7,8,(u,v,j,k)=>{
      const t=stations[j],theta=v*tau;
      const rib=sin(theta*3+phase-.84*t);
      const c=paint(pal,.074+.78*t+.083*cos(theta)+.092*rib,
        brightness*(.815+.172*cos(theta)+.118*rib+.106*sin(10*t+theta*3)));
      return [bough(t,theta),c,wind(low+t*height,.122*t*t)];
    });
    for(const side of [-1,1]) {
      const start=range(.094,.368),anchor=bough(start,.74*side);
      const az=angle(start)+side*.36;
      const len=min(height*range(.35,.701),H-anchor[1]-.058);
      const breadth=min(width*range(.37,.585),len*.32);
      const curl=range(-.164,.236);
      const child=greens[(i+(side===1?0:2))%4];
      const t0=wind(anchor[1],.122*start*start);
      function tuft(t,q) {
        const f=breadth*(.012+pow(max(0,sin(PI*t)),.82)*(1.18-.45*t));
        const out=breadth*(-.37+1.02*sin(t*2.14)+curl*t*t)+f*cos(q)*.81+
          .64*(radius(anchor[1]+t*len)-radius(anchor[1]));
        const tang=side*(width*(.619*t+.122*sin(t*5.2)))+f*sin(q);
        return [anchor[0]+out*cos(az)-tang*sin(az),anchor[1]+t*len,anchor[2]+out*sin(az)+tang*cos(az)];
      }
      surface(leaf,5,5,(t,v,j,k)=>{
        const q=tau*v,p=tuft(t,q);
        const c=paint(child,.18+.73*t+.077*cos(q),brightness*(.86+.17*cos(q)+.069*cos(q*3+t)));
        return [p,c,mix(t0,wind(p[1],.221),t)];
      });
      const h=range(.27,.56),base=tuft(h,side*.29);
      base[0]-=.029*cos(az);base[2]-=.029*sin(az);
      spray(base,az,len*.43,.21*side,phase,child,mix(t0,wind(base[1],.221),h));
    }
    for(const sign of [-1,1]) {
      const t=range(.28,.66),p=bough(t,sign*range(.04,.63));
      p[0]-=.024*cos(a);p[2]-=.024*sin(a);
      spray(p,angle(t),min(height*.262,.43),sign*range(.16,.33),phase,pal,wind(p[1],.122*t*t));
    }
    // Three small folded scales pick out the central line of each upright bough.
    const az=angle(.57);
    for(const k of [-1,0,1]) {
      surface(leaf,2,1,(u,v)=>{
        const t=.405+.318*u*(1-.24*abs(k)),p=bough(t,0);
        const s=width*(k*u*.395+(v-.5)*(.021+.22*sin(PI*u)));
        const out=mix(-.018,.047,u)+sin(u*PI)*.013;
        p[0]+=cos(az)*out-sin(az)*s;
        p[2]+=sin(az)*out+cos(az)*s;
        return [p,paint(pal,.405+.476*u,brightness*(.78+.25*v)),wind(p[1],.122*t*t+.084*u)];
      });
    }
  }
  // Short sprays break up the shaded skirt where the lowest branches fold up.
  for(let i=0;i<31;i++) {
    const a=2.399*i,y=range(.934,1.91),len=range(.29,.66);
    const p=local(y,a,radius(y)*.91);
    spray(p,a,len,range(-.43,.43),i*1.07,greens[i%3],wind(y),.55);
  }
  for(const b of [bark,leaf]) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    geometry.setAttribute('windWeight',new THREE.Float32BufferAttribute(b.wind,1));
    geometry.setIndex(b.index);
    geometry.computeVertexNormals();
    const part=new THREE.Mesh(geometry,b.material);
    part.name=b.material.name;
    tree.add(part);
  }
  return tree;
}
