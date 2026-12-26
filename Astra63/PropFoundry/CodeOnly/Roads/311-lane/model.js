import * as THREE from 'three';

// 물 고인 돌길. A 4 x 4 m tile, road axis X, paving from Z -1.5 to +1.5.
// Butt end cuts at X +/-2. Lay adjacent origins 4 m apart. Crown is Y=0.
export const view = [.48,1.16,1];

export function createProp() {
  const root = new THREE.Group();
  root.name = '물 고인 돌길';
  const {max,min,sin,cos,hypot,atan2,PI,abs} = Math, tau=2*PI;
  let seed=1594311;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const R=(a,b)=>a+(b-a)*rnd();
  const pick=list=>list[Math.floor(rnd()*list.length)];
  const tint=(a,f=1)=>new THREE.Color(a).multiplyScalar(f);
  const mix=(x,y,t)=>x+(y-x)*t;
  const sat=x=>max(0,min(1,x));
  const smooth=x=>{const t=sat(x);return t*t*(3-2*t);};
  const materials=[];
  function batch(name,roughness,extra={}) {
    const material=new THREE.MeshStandardMaterial({name,roughness,vertexColors:true,...extra});
    const b={material,p:[],t:[],c:[],i:[]};
    materials.push(b);
    return b;
  }
  function vertex(b,x,y,z,color) {
    const n=b.p.length/3;
    b.p.push(x,y,z);
    b.t.push((x+2)*.25,(z+2)*.25);
    b.c.push(color.r,color.g,color.b);
    return n;
  }
  // A clockwise loop when seen from below, with the upper face pointing +Y.
  function belt(b,lo,hi,closed=true) {
    for(let j=0;j<lo.length-(closed?0:1);j++) {
      const k=(j+1)%lo.length;
      b.i.push(lo[j],lo[k],hi[k],lo[j],hi[k],hi[j]);
    }
  }
  function fan(b,ring,id,reverse=false) {
    ring.forEach((p,i)=>{
      const q=ring[(i+1)%ring.length];
      if(reverse) b.i.push(id,q,p);
      else b.i.push(id,p,q);
    });
  }
  // Broad paint daubs, a few veins in the stone and tiny worn quartz flecks.
  function mineral() {
    if(typeof document==='undefined') return null;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const g=canvas.getContext('2d');
    g.fillStyle='#ecebea'; g.fillRect(0,0,1024,1024);
    let s=1425;
    const f=()=>(s=Math.imul(s,48271)>>>0)/4294967296;
    for(let j=0;j<1470;j++){
      const x=f()*1024,y=f()*1024;
      const size=j<310 ? f()*42+7 : f()*4+.8;
      g.fillStyle= j<310 ? (j%2?'rgba(110,94,86,.089)':'rgba(251,250,233,.5)') :
        (j%3?'rgba(97,88,88,.171)':'rgba(255,255,255,.7)');
      g.beginPath();
      for(let i=0;i<8;i++) {
        const a=tau*i/8, r=size*(.57+.55*f());
        g.lineTo(x+sin(a)*r,y+.6*cos(a)*r+.26*sin(a)*r);
      }
      g.closePath();g.fill();
    }
    for(let i=0;i<63;i++) {
      let x=f()*1024,y=f()*1024;
      g.beginPath();g.moveTo(x,y);
      for(let j=0;j<5;j++) {
        x+=6+f()*11;y+=f()*13-5;g.lineTo(x,y);
      }
      g.strokeStyle='rgba(129,105,89,.16)';
      g.lineWidth=.85+f()*2;g.stroke();
    }
    const m=new THREE.CanvasTexture(canvas);
    m.name='Watercolour mineral mottling';
    m.colorSpace=THREE.SRGBColorSpace;
    m.anisotropy=4;
    return m;
  }
  const rock=batch('Rounded basalt and warm river stone',.81,{map:mineral()});
  const soil=batch('Ram-packed loam, moss and gravel',.93,{map:rock.material.map});
  const grass=batch('Rain-darkened tufts in the verge',.87,{side:THREE.DoubleSide});
  const water=batch('Rainwater | shallow sky reflection',.125,{
    transparent:true,opacity:.68,depthWrite:false,metalness:.12,side:THREE.DoubleSide
  });
  const glimmer=batch('Ripple edges and broken reflected light',.23,{metalness:.04,side:THREE.DoubleSide});

  // The same outlines displace the stone crowns and trim the free water surface.
  const pools=[
    [-.485,.167,.937,.531,.16,.341],
    [.924,-.577,.588,.303,-.28,4.59],
    [.842,.691,.39,.206,.33,1.88],
    [-1.39,-.643,.236,.146,-.24,3.28]
  ].map(([x,z,w,h,angle,phase])=>({x,z,w,h,c:cos(angle),s:sin(angle),phase}));
  function rim(a,p) {
    return 1+.113*sin(3*a+p)+.123*cos(4*a-p*.8)+.071*cos(7*a+p)+.032*sin(11*a-.6*p);
  }
  function wet(x,z) {
    let d=4;
    for(const p of pools) {
      const dx=x-p.x,dz=z-p.z;
      const a=(dx*p.c+dz*p.s)/p.w, b=(dz*p.c-dx*p.s)/p.h;
      const r=hypot(a,b);
      if(r<1.9) d=min(d,r/rim(atan2(a,b),p.phase));
    }
    return d;
  }
  const level=-.029;

  // Continuous subgrade with straight, matching end profiles, and softened
  // earthen verges. The top of the bedding remains below the deepest pool.
  const N=24, M=32, grid=[];
  const dirt=tint(0x785843), moss=tint(0x697337);
  for(let j=0;j<=M;j++) {
    const row=[];
    for(let i=0;i<=N;i++) {
      const x=-2+4*i/N,z=-2+4*j/M;
      const m=smooth((abs(z)-1.29)*4.3);
      const t=.36+.19*cos(PI*x*1.5+z*1.4)+.143*sin(x*2*PI+z*4)+.21*cos(z*8);
      const noise=cos(PI*x*3+z*6)*.0065+.009*sin(PI*x+z*7.3);
      const y=mix(-.119,-.055+noise,m);
      const c=dirt.clone().lerp(moss,sat(t+.2)).multiplyScalar(
        mix(.264,.97,m)*(.84+.18*cos(x*2*PI+z*8)+.13*sin(x*PI*3+z))*(.6+.4*smooth((abs(z)-1.43)*5.9)));
      row.push([x,y,z,vertex(soil,x,y,z,c)]);
    }
    grid.push(row);
    if(j) for(let i=0;i<N;i++) {
      const q=grid[j-1];
      soil.i.push(q[i][3],row[i][3],row[i+1][3],q[i][3],row[i+1][3],q[i+1][3]);
    }
  }
  const loop=[...grid[M].slice(0,-1),...grid.slice(1).reverse().map(r=>r[N]),
    ...grid[0].slice(1).reverse(),...grid.slice(0,-1).map(r=>r[0])];
  let prev=null;
  for(let j=0;j<3;j++) {
    const row=loop.map(([x,y,z])=>vertex(soil,x,[-.182,y-.027,y][j],z,tint([0x412e29,0x52372a,0x6f5538][j])));
    if(prev) belt(soil,prev,row);
    if(!j) fan(soil,row,vertex(soil,0,-.182,0,tint(0x48342e)),true);
    prev=row;
  }

  const palette=[0x948d81,0xa69076,0x857f7b,0x8b8a86,0x818589,0x9c9485,0x928a81,0x7f7771,0x868484];
  function sett(x1,x2,z1,z2,curb,high) {
    const x=(x1+x2)*.5,z=(z1+z2)*.5, W=(x2-x1)*.5, H=(z2-z1)*.5;
    const stone=tint(pick(palette),R(.896,1.106)*(curb?1.03:1));
    const height=high?0:R(-.0125,-.002);
    const pitch=R(-.011,.011), bank=R(-.011,.011);
    // Hand cut corner radii and intermittent nicks along the long edges.
    const outer=[];
    for(let i=0;i<4;i++) {
      const sx=[-1,1,1,-1][i], sz=[1,1,-1,-1][i];
      const dx=R(.014,.032), dz=R(.014,.03), r=R(.027,.062);
      const corner=[
        [sx*(W-dx*.5),sz*(H-dz*.5-r)],
        [sx*(W-dx*.5-r*.22),sz*(H-dz*.5-r*.25)],
        [sx*(W-dx*.5-r),sz*(H-dz*.5)]
      ];
      outer.push(...(i%2?corner.reverse():corner));
      const pt=i%2 ? [sx*(W-R(.006,.016)),R(-.02,.02)] : [R(-.06,.06),sz*(H-R(.006,.016))];
      if(rnd()<.243 && !curb) {
        const sign=sz, k=i%2?.019:.029;
        outer.push([pt[0]-k*sign*(1-i%2),pt[1]+k*sign*(i%2)]);
        outer.push([pt[0]-.021*sx*(i%2),pt[1]-.026*sz*(1-i%2)]);
        outer.push([pt[0]+k*sign*(1-i%2),pt[1]-k*sign*(i%2)]);
      } else outer.push(pt);
    }
    const grain=outer.map(()=>R(.88,1.084));
    function crown(u,v,drop,f,rough) {
      const X=x+u,Z=z+v;
      const d=wet(X,Z), dip=smooth((1.283-d)/.546);
      const y=min(0,height+pitch*u/W+bank*v/H)-drop-.062*dip;
      const c=stone.clone().lerp(tint(0x334451),smooth((1.487-d)*2.2)*.78);
      c.multiplyScalar(f*rough*(.985+.046*sin(X*17-Z*11)+.038*cos(24*Z+X*13)));
      return vertex(rock,X,y,Z,c);
    }
    const bevel=R(.018,.036);
    let prev;
    for(let layer=0;layer<6;layer++) {
      const cut=[.007,0,.006,bevel,bevel,bevel][layer];
      const factor=[1,1,1,1,.697,.35][layer];
      const row=outer.map(([a,b],idx)=>{
        const u=a*(1-cut/W)*factor,v=b*(1-cut/H)*factor;
        if(!layer) return vertex(rock,x+u,-.141,z+v,stone.clone().multiplyScalar(.24));
        const drop=[0,.049,.021,.004,.001,0][layer];
        return crown(u,v,drop,[0,.48,.83,1.105,.978,1.01][layer],mix(1,grain[idx],layer>3?.43:1));
      });
      if(prev) belt(rock,prev,row);
      else fan(rock,row,vertex(rock,x,-.141,z,stone.clone().multiplyScalar(.31)),true);
      prev=row;
    }
    fan(rock,prev,crown(0,0,0,1.016,1));
  }
  const edges=[-1.50,-1.235,-.881,-.531,-.176,.178,.527,.876,1.235,1.50];
  for(let row=0;row<9;row++) {
    const curb=row===0 || row===8;
    const count=curb?10:row%2?8:9;
    const cuts=[-2];
    for(let i=1;i<count;i++) cuts.push(-2+4*i/count+R(-.07,.07)+(row%2?-.037:.06));
    cuts.push(2);
    for(let i=0;i<count;i++) sett(cuts[i],cuts[i+1],edges[row],edges[row+1],curb,curb && i===0);
  }

  // Gravel is limited to the narrow strips of soil on either side.
  function pebble(x,z,r,green) {
    const c=green?tint(pick([0x66742b,0x778231,0x80913d,0x526326])):tint(pick(palette),R(.61,.93));
    const n=green?9:7,h=min(green?.014:.029,r*R(.55,.87)),w=R(.46,.87);
    const outline=Array.from({length:n},(_,i)=>{
      const a=tau*i/n;
      return [sin(a)*R(.76,1),w*cos(a)*R(.78,1)];
    });
    let previous;
    for(const [d,y,f] of [[.88,-.082,.48],[1,-.046,.77],[.638,-.045+h*.79,1.027]]) {
      const row=outline.map(([u,v])=>vertex(soil,x+r*d*u,y,z+r*d*v,c.clone().multiplyScalar(f)));
      if(previous) belt(soil,previous,row);
      previous=row;
    }
    fan(soil,previous,vertex(soil,x,-.044+h,z,c.clone().multiplyScalar(1.09)));
  }
  function sprout(x,z) {
    for(let n=0;n<10;n++) {
      const angle=R(0,tau),r=R(.034,.082);
      const u=sin(angle),v=cos(angle);
      const a=x+u*.032, b=z+v*.032, width=R(.007,.014);
      const hue=tint(pick([0x8c9c38,0x809242,0x96a851,0x73943b]));
      const tip=vertex(grass,a+u*r,R(-.022,0),b+v*r,hue.clone().multiplyScalar(1.14));
      const row=[-1,1].map(s=>vertex(grass,a+u*r*.31+s*v*width,-.026,b+v*r*.31-s*u*width,hue));
      const foot=[-1,1].map(s=>vertex(grass,a+s*v*width,-.074,b-s*u*width,tint(0x34422a)));
      belt(grass,foot,row,false);
      grass.i.push(row[0],row[1],tip);
    }
  }
  for(const s of [-1,1]) {
    for(let j=0;j<11;j++) {
      const x=R(-1.79,1.79),z=s*R(1.602,1.847);
      const green=rnd()<.42;
      pebble(x,z,R(.058,.124),green);
      for(let k=0;k<4;k++) pebble(x+R(-.144,.144),z+R(-.08,.08),R(.016,.058),green&&k<3);
      if(green||j%3===0) sprout(x,z);
      sprout(R(-1.83,1.83),s*R(1.536,1.859));
    }
  }

  function ripple(x,z,r,from,to,width,shade) {
    let prev;
    const count=18;
    for(let i=0;i<=count;i++) {
      const t=i/count,a=mix(from,to,t)+3*x+z,thickness=width*(.06+.94*sin(PI*t));
      const row=[-1,1].map(sign=>vertex(glimmer,x+sin(a)*(r+sign*thickness),level+.0031,z+cos(a)*(r+sign*thickness),tint(shade)));
      if(prev) belt(glimmer,prev,row,false);
      prev=row;
    }
  }
  function puddle(p,index) {
    const steps=index===0?68:index===1?52:40;
    function paint(x,z,q) {
      const v=x*.74+z*1.55+.047*sin(6*x+z*2.4);
      const c=tint(0x39657e).lerp(tint(0x85b6c9),.55+.41*cos(v*3.1));
      c.lerp(tint(0xcbf1f5),.219*smooth((cos(v*5)-.73)/.31));
      return c.lerp(tint(0x23465c),smooth((q-.86)*7)*.65);
    }
    let prev;
    for(const [q,y] of [[1,-.119],[1,level],[.935,level],[.83,level],[.642,level],[.459,level],[.272,level],[.125,level]]) {
      const row=[];
      for(let i=0;i<steps;i++) {
        const a=tau*i/steps;
        const u=p.w*q*rim(a,p.phase)*sin(a),v=p.h*q*rim(a,p.phase)*cos(a);
        const x=p.x+u*p.c-v*p.s,z=p.z+v*p.c+u*p.s;
        row.push(vertex(water,x,y,z,y<level?tint(0x21475c):paint(x,z,q)));
      }
      if(prev) belt(water,prev,row);
      prev=row;
    }
    fan(water,prev,vertex(water,p.x,level,p.z,paint(p.x,p.z,0)));
    // Segments of the shallow meniscus facing the brighter side of the sky.
    for(const [start,len] of [[2.2,.72],[3.18,.41],[4.28,.75],[-.67,.51]]) {
      let last=null;
      for(let i=0;i<=12;i++) {
        const a=start+len*i/12;
        const row=[0,1].map(s=>{
          const r=rim(a,p.phase)*(.946+.024*s*(.06+sin(PI*i/12)));
          const u=p.w*r*sin(a),v=p.h*r*cos(a);
          return vertex(glimmer,p.x+u*p.c-v*p.s,level+.002,p.z+v*p.c+u*p.s,tint(0x9bcbd6));
        });
        if(last) belt(glimmer,last,row,false);
        last=row;
      }
    }
  }
  pools.forEach(puddle);
  for(const [x,z,k] of [[-.713,.162,1],[.985,-.57,.64],[-.063,.083,.52],[.81,.674,.377]]) {
    for(const [r,from,to,w,c] of [
      [.217,-2.19,.835,.007,0xc0eff8],[.214,1.42,2.32,.0054,0xb0d1e5],
      [.165,.64,4.43,.0067,0xb5ddec],[.153,3.27,5.81,.005,0x376581],
      [.089,-1.39,2.24,.009,0xd6f6f6],[.073,2.56,4.44,.005,0x4c7897]
    ]) ripple(x,z,r*k,from,to,w*k,c);
  }
  for(const b of materials) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.t,2));
    g.setIndex(b.i);
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;
    root.add(mesh);
  }
  return root;
}
