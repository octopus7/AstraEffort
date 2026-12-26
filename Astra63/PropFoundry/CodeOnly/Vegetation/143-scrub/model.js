import * as THREE from 'three';

// 쌓인 낙엽 | A drift of windblown autumn leaves. The lowest edges touch y = 0.
export const view = [0.39, 1.17, 1];

export function createProp() {
  const prop = new THREE.Group();
  prop.name = '쌓인 낙엽';
  let seed = 142991;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const { PI, sin, cos, max, min, abs, pow } = Math;
  const range = (a,b) => a + rand()*(b-a);
  const tau = PI*2;
  const col = c => new THREE.Color(c);
  const positions=[], colors=[], triangles=[], uv=[];
  function vertex(p,c,u,v) {
    const i=positions.length/3;
    positions.push(...p); colors.push(c.r,c.g,c.b); uv.push(u,v);
    return i;
  }
  function quad(i,j,k,l) {
    triangles.push(i,j,k,i,k,l);
  }
  const swatches=[
    [0x712827,0xbc3e1d,0xf07e27], [0x873719,0xe47a1c,0xffb93b],
    [0x883d16,0xe0a329,0xffdc65], [0x5c291e,0x984325,0xe07637],
    [0x75271a,0xbd251d,0xf8541d], [0x573321,0x8a571e,0xbb9335],
    [0x573414,0x98802b,0xd5ab39], [0x522121,0x8c3425,0xca5227]
  ];
  // Polar outline around the petiole. Each leaf has its own uneven broken margins.
  const maple=[
    [0,1],[.105,.74],[.17,.78],[.235,.52],[.308,.55],[.405,.255],
    [.49,.54],[.56,.628],[.615,.597],[.741,.883],[.842,.616],
    [.926,.647],[1.032,.444],[1.131,.464],[1.203,.225],[1.31,.373],
    [1.421,.422],[1.529,.615],[1.675,.438],[1.798,.465],[1.992,.331],
    [2.217,.354],[2.323,.207],[2.575,.146]
  ];
  const wind = (x,z) => {
    const X=x/.263, Z=z/.204;
    const d = X*X+Z*Z+.061*sin(19*x+28*z)+.079*cos(24*x-14*z);
    return .099*pow(max(0,1-d),1.46);
  };
  function leaf(x,z,turn,len,layer,hue,type,lod=1,loose=false) {
    const s=sin(turn), c=cos(turn);
    const width=type===0?range(.85,1.03):range(.26,.385);
    const [base,mid,tip]=swatches[hue].map(col);
    const tilt=range(-.09,.09), arc=range(-.09,.18), curl=range(.05,.17);
    const skew=range(-.105,.105), phase=rand()*tau;
    const cup=range(.04,.162);
    const level=loose?0:layer>.9?range(.002,.0068):0;
    const intensity=(layer<.65?.22:layer<.92?.4:layer<1?.57:.83)*range(.8,1.035);
    const first=positions.length;
    function P(u,v,lift=0) {
      const w=u+skew*v*v;
      const X=x+len*(w*c+(v-.37)*s), Z=z+len*(w*s-(v-.37)*c);
      const r=abs(u)/(type===0?.69:.36);
      const kink=.017*sin(phase+10*v+5*u)*r;
      const folded=tilt*u+curl*r*r+arc*(v-.3)*(v-.3)+cup*abs(u)+kink;
      const y=(loose?0:wind(X,Z)*layer)+level+len*folded+lift;
      return [X,y,Z];
    }
    function mottling(u,v,f,edge) {
      const mix=max(0,min(1,.08+f*.73+v*.15+.071*sin(8*v+u*4+phase)));
      const paint=mix<.58 ? base.clone().lerp(mid,mix/.58) : mid.clone().lerp(tip,(mix-.58)/.42);
      return paint.multiplyScalar(intensity*(edge?range(.68,1.02):range(.9,1.09)));
    }
    const veinColor=mid.clone().lerp(col(0xffcb74),.47).multiplyScalar(intensity);
    function rib(x0,y0,x1,y1,thickness,n=3) {
      const dx=x1-x0, dy=y1-y0, m=thickness/Math.hypot(dx,dy);
      for(let i=0;i<=n;i++) {
        const t=i/n, u=x0+t*dx, v=y0+t*dy, r=m*(1-.95*t);
        const p=P(u,v,len*.007);
        const left=vertex([p[0]+len*r*(dy*c-dx*s),p[1],p[2]+len*r*(dy*s+dx*c)],
          veinColor,u+.5,v);
        vertex([p[0]-len*r*(dy*c-dx*s),p[1],p[2]-len*r*(dy*s+dx*c)],veinColor,u+.5,v);
        if(i) quad(left-2,left-1,left+1,left);
      }
    }
    if(type===0) {
      const center=vertex(P(0,0),base.clone().multiplyScalar(intensity),.5,.22);
      const outline=maple.slice(1).reverse().map(([a,r])=>[-a,r]).concat(maple);
      const stalks=[];
      for(const [a,r] of outline) {
        const R=r*range(.952,1.048)*(rand()<.048?.862:1);
        const u=width*R*sin(a), v=R*cos(a);
        const k=positions.length/3;
        const rings=lod===2?4:2;
        const tint=mottling(u*.52,v*.52,.435,false);
        const edge=mottling(u,v,.65+.26*R,true);
        for(let j=1;j<=rings;j++) {
          const t=j/rings;
          vertex(P(u*t,v*t),t<=.5?tint.clone().multiplyScalar(t+.53):tint.clone().lerp(edge,t*2-1),
            .5+.64*u*t,.22+.76*v*t);
        }
        if(k>center+1) {
          triangles.push(center,k-rings,k);
          for(let j=0;j<rings-1;j++) quad(k+j-rings,k+j-rings+1,k+j+1,k+j);
        }
        if(r===1||r===.883||r===.615) stalks.push([u,v]);
      }
      if(lod) {
        for(const [u,v] of stalks) {
          const n=lod===2?4:2;
          // Trace the longitudinal fold exactly on its matching radial edge.
          for(let j=0;j<=n;j++) {
            const t=j/n, w=.013*(1-.96*t), q=w/Math.hypot(u,v);
            const p=P(u*t,v*t,.00047);
            const k=vertex([p[0]+len*q*(v*c-u*s),p[1],p[2]+len*q*(v*s+u*c)],veinColor,.5+u*t,v*t);
            vertex([p[0]-len*q*(v*c-u*s),p[1],p[2]-len*q*(v*s+u*c)],veinColor,.5+u*t,v*t);
            if(j) quad(k-2,k-1,k+1,k);
          }
        }
        if(lod===2) for(const side of [-1,1]) {
          rib(0,.316,.193*side,.523,.007);
          rib(side*.236,.256,side*.426,.311,.007);
        }
      }
    } else {
      const n=lod===0?8:14;
      for(let i=0;i<=n;i++) {
        const v=i/n;
        const w=width*(.012+pow(max(0,sin(v*PI)),type===1?.87:.64)*
          (type===1?1.15-.32*v:.89+.28*v)*(i%2?(type===1?.96:.78):1.04));
        const a=range(.94,1.06), b=range(.94,1.06);
        const spread=[-w*a,-w*a*.43,0,w*b*.43,w*b];
        for(let j=0;j<5;j++) {
          const u=spread[j], r=j===2?0:abs(j-2)*.5;
          const l=vertex(P(u,v),mottling(u,v,.14+.55*v+.29*r,r===1),.5+u,v);
          if(i && j) quad(l-6,l-5,l,l-1);
        }
        if(lod && i>1 && i<n && (i%4===0 || i===n-2)) {
          const d=i===n-2?.124:.176;
          // Save secondary veins for after the surface grid.
          veinEnds.push([v-d,spread[0]*.9,v],[v-d,spread[4]*.9,v]);
        }
      }
      if(lod) {
        rib(0,0,0,.957,.013,8);
        for(const [a,b,d] of veinEnds) rib(0,a,b,d,.0075);
        veinEnds.length=0;
      }
    }
    // Crooked petiole with a darkened, rounded stalk.
    if(lod) {
      const extension = range(.178,.346), bend=range(-.074,.074);
      for(let i=0;i<=4;i++) {
        const t=i/4,u=bend*t*t,v=-extension*t;
        const p=P(u,v,.0005+.0012*sin(t*PI));
        const radius=len*(.009-.003*t);
        const begin=positions.length/3;
        for(let j=0;j<4;j++) {
          const a=tau*j/4;
          vertex([p[0]+radius*cos(a)*c,p[1]+radius*sin(a),p[2]+radius*cos(a)*s],
            base.clone().lerp(tip,.39+.27*sin(a)).multiplyScalar(intensity),j/4,t);
          if(i) quad(begin+j-4,begin+(j+1)%4-4,begin+(j+1)%4,begin+j);
        }
      }
    }
    let low=Infinity;
    for(let i=first+1;i<positions.length;i+=3) low=min(low,positions[i]);
    if(loose || low<0) for(let i=first+1;i<positions.length;i+=3) positions[i]-=low;
  }
  const veinEnds=[];
  function ring(n,r,layer,lod) {
    const rot=rand()*tau;
    for(let i=0;i<n;i++) {
      const a=rot+tau*(i+range(-.21,.21))/n, d=r*range(.88,1.12);
      const type=rand()<.39?0:rand()<.58?1:2;
      const hue=layer<.81?[0,3,5,7][i%4]:[3,2,0,5,4,1,6,0,7,1][i%10];
      const t=rand()<.68 ? a+PI/2+range(-1.13,1.13) : rand()*tau;
      leaf(.247*d*cos(a),.19*d*sin(a),t,range(.103,.151)*(type===0?.84:1.08),layer,hue,type,lod);
    }
  }
  ring(13,.75,.42,0);
  ring(10,.52,.68,0);
  ring(16,.94,.815,1);
  ring(13,.677,.95,1);
  ring(9,.427,.938,1);
  leaf(-.061,-.062,-.84,.152,1.054,5,2,2);
  leaf(.062,-.082,.23,.147,1.03,1,1,2);
  leaf(.107,-.005,1.63,.172,1.12,2,2,2);
  leaf(-.123,.078,-1.235,.123,1.23,2,0,2);
  leaf(.031,.124,2.1,.151,1.17,3,1,2);
  leaf(.176,.117,2.35,.096,1.24,4,0,2);
  leaf(-.016,.01,.32,.138,1.31,4,0,2);
  // Outliers keep seams between adjacent piles indistinct.
  leaf(-.24,.172,-2.0,.099,1,7,1,1,true);
  leaf(.044,.24,1.83,.134,1,5,2,1,true);
  leaf(.29,.153,2.13,.091,1,3,0,1,true);
  leaf(.296,-.106,1.22,.126,1,2,1,1,true);
  leaf(-.299,-.039,.23,.09,1,6,2,1,true);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({
    name:'Dry leaves | russet maple and ochre beech',side:THREE.DoubleSide,
    roughness:.79,metalness:0,vertexColors:true
  });
  const drift=new THREE.Mesh(geometry,material);
  drift.name='Fallen autumn leaves and petioles';
  prop.add(drift);
  return prop;
}
