import * as THREE from 'three';

export const view = [.5,.58,1];

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const up = V(0,1,0);
const {sin,cos,PI} = Math, tau = 2*PI;
const polar = (a,r=1,h=0) => V(r*cos(a),h,r*sin(a));
const color = hex => new THREE.Color(hex);
const tint = (c,k) => c.clone().multiplyScalar(k);
const mix = (a,b,t) => a.clone().lerp(b,t);
function frame(n) {
  const u = V().crossVectors(Math.abs(n.y)>.9 ? V(0,0,1) : up,n).normalize();
  const v = V().crossVectors(n,u);
  return a => u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
}

// Index each surface independently, so hard edges and the folds in the foliage stay crisp.
class Surface {
  constructor(name,roughness=.8,metalness=0) {
    this.name=name;
    this.p=[]; this.c=[]; this.f=[];
    this.roughness=roughness; this.metalness=metalness;
  }
  point(p,c) {
    this.p.push(p.x,p.y,p.z); this.c.push(c.r,c.g,c.b);
    return this.p.length/3-1;
  }
  quad(a,b,c,d) { this.f.push(a,b,d, b,c,d); }
  join(A,B,wrap=true) {
    for(let j=0;j<A.length-(wrap?0:1);j++) {
      const k=(j+1)%A.length;
      this.quad(A[j],A[k],B[k],B[j]);
    }
  }
  cap(row,p,c,flip=false) {
    const tip=this.point(p,c);
    for(let j=0;j<row.length;j++) {
      const a=row[j], b=row[(j+1)%row.length];
      this.f.push(tip,flip?b:a,flip?a:b);
    }
    return tip;
  }
  solid(p,x,y,z,c,segments=7,rings=3) {
    let row;
    for(let i=1;i<rings;i++) {
      const a=PI*i/rings, r=sin(a);
      const next=Array.from({length:segments},(_,j)=>{
        const b=j*tau/segments;
        return this.point(p.clone().add(V(r*x*cos(b),y*cos(a),r*z*sin(b))),tint(c,1+.18*cos(a)));
      });
      if(row) this.join(row,next);
      else this.cap(next,p.clone().addScaledVector(up,y),tint(c,1.18),true);
      row=next;
    }
    this.cap(row,p.clone().addScaledVector(up,-y),tint(c,.65));
  }
  stem(path,radii,c,steps=5) {
    const axis=path.at(-1).clone().sub(path[0]).normalize(), ring=frame(axis);
    let row;
    for(let i=0;i<path.length;i++) {
      const next=Array.from({length:steps},(_,j)=>this.point(path[i].clone().addScaledVector(ring(tau*j/steps),radii[i]),tint(c,.68+.32*i/(path.length-1))));
      if(row) this.join(row,next);
      row=next;
    }
  }
  finish(root) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setIndex(this.f); g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({name:this.name,roughness:this.roughness,
      metalness:this.metalness,vertexColors:true,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,m); mesh.name=this.name;
    root.add(mesh);
  }
}


export function createProp() {
  const root = new THREE.Group();
  root.name='Cottage crescent | spring border';
  let seed = 621531;
  const random=()=> ((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*random();
  const pick=list=>list[Math.floor(random()*list.length)];
  const clay = new Surface('Handmade russet edging bricks',.88);
  const bed = new Surface('Loam, gravel and lime pointing',.98);
  const foliage = new Surface('Wax-green spring foliage',.66);
  const petals = new Surface('Silk tulip cups and daisy rays',.78);
  const heart = new Surface('Saffron pollen',.88);

  // Two offset courses of radial bricks follow the semicircular ends of the bed.
  const radius=.49, run=.95, length=2*(run+PI*radius);
  function rim(s,d,y) {
    s=((s%length)+length)%length;
    let sign=1;
    if(s>=length/2) { sign=-1; s-=length/2; }
    if(s<run) return V(sign*(s-run/2),y,sign*(radius+d));
    const a=(s-run)/radius;
    return V(sign*(run/2+(radius+d)*sin(a)),y,sign*(radius+d)*cos(a));
  }
  let prev;
  for (const [y,d,hex] of [[.004,.047,0x847269],[.16,.047,0xac9381],[.16,-.048,0x826759],[.166,-.055,0x513325],[.19,-.105,0x714734],[.198,-.28,0x5e3824]]) {
    const row=Array.from({length:72},(_,j)=>bed.point(rim(j*length/72,d,y),tint(color(hex),between(.82,1))));
    if(prev) bed.join(prev,row);
    else bed.cap(row,V(0,y,0),color(hex),true);
    prev=row;
  }
  bed.cap(prev,V(0,.2,0),color(0x62412c));
  const pitch=length/23;
  for(let layer=0;layer<2;layer++) for(let i=0;i<23;i++) {
    const s=pitch*(i+layer*.5)+between(-.001,.001), w=pitch/2-.0025;
    const h=layer?.083:0, top=h+between(.078,.081);
    const c=tint(color(pick([0xb3573b,0x944730,0xc5724d,0xbb5e40,0xae5e42,0x9e4b34])),between(.78,1.08));
    const depth=(layer?.067:.058)+between(-.002,.002);
    const slope=between(-.0015,.0015);
    let row;
    for(const [y,b,k] of [[h,.006,.54],[h+.006,0,.84],[top-.007,0,.96],[top,.007,1.09]]) {
      const x=w-b, z=depth-b, q=.008;
      const ring=[[-x+q,z],[0,z],[x-q,z],[x,z-q],[x,-z+q],[x-q,-z],[0,-z],[-x+q,-z],[-x,-z+q],[-x,z-q]];
      const next=ring.map(([u,d])=>clay.point(rim(s+u,d,y+(y>0?u/w*slope:0)),tint(c,k*between(.91,1.04))));
      if(row) clay.join(row,next);
      else clay.cap(next,rim(s,0,h),tint(c,.6),true);
      row=next;
    }
    clay.cap(row,rim(s,0,top),tint(c,.98));
  }

  for(let i=0;i<95;i++) {
    const s=between(0,length), d=-between(.08,.28), r=between(.006,.018);
    bed.solid(rim(s,d,d<-.11?.192:.182),r,r*.49,r*.77,color(pick([0x96704f,0x674029,0x442d24,0xbf9166])),5,2);
  }

  function blade(base,a,len,rise,w,sag,c) {
    let row;
    const sweep=between(-.45,.45), roll=between(-.5,.5);
    for (const t of [0,.22,.49,.74,.9,1]) {
      const angle=a+sweep*t, width=w*(.035+Math.pow(sin(PI*t),.82));
      const p=base.clone().add(polar(angle,len*t,rise*t+sag*sin(PI*t)));
      const next=[-1,0,1].map(side=>{
        const v=p.clone().add(polar(angle+PI/2,side*width,(.31*Math.abs(side)+side*roll*t)*width));
        return foliage.point(v,tint(c,(.46+.7*t)*(side===0?.89:1.05)));
      });
      if(row) foliage.join(row,next,false);
      row=next;
    }
  }

  const palettes=[
    [0xd0323e,0xff7861,0xffbf71],
    [0xff911a,0xffdf50,0xffdc5d],
    [0xbd2646,0xff6e8b,0xffa75d],
    [0xe44e2e,0xffa258,0xffde63]
  ];
  function tulip(x,z,height,palette) {
    const origin=V(x,.186,z), lean=between(0,tau);
    const n=polar(lean,between(.06,.27),1).normalize();
    const ring=frame(n), p=origin.clone().addScaledVector(n,height);
    const bend=mix(origin,p,.6).add(polar(lean+PI,between(.01,.042)));
    const green=color(pick([0x557d40,0x61984d,0x4a8755,0x638f44]));
    foliage.stem([origin,bend,p],[.009,.0065,.005],green,6);
    for(let j=0;j<6;j++) {
      const a=lean+j*2.40;
      blade(origin,a,between(.086,.218),height*between(.32,.89),between(.026,.046),between(.03,.084),green);
    }
    const [red,light,base]=palettes[palette].map(color);
    const radius=between(.052,.066), size=between(1.8,2.2)*radius, twist=between(0,tau);
    for(let j=0;j<6;j++) {
      const inner=j>2, angle=twist+2*PI*j/3+(inner?PI/3:0);
      const k=between(.93,1.05), r=radius*(inner?.82:1), h=size*(inner?1.05:.99)*k;
      let row;
      for(const [t,f,w] of [[0,.04,.7],[.19,.72,1.06],[.52,1,1.21],[.84,.96,1.06],[1,1.02,.67]]) {
        const next=[-1,-.5,0,.5,1].map(u=>{
          const edge=Math.abs(u), lip=t**4;
          const ang=angle+u*w+.2*t;
          const v=p.clone().addScaledVector(n,h*(t-.14*lip*edge**3))
            .addScaledVector(ring(ang),r*(f+lip*(.105-.21*edge)+.08*t*u));
          const c=mix(mix(red,light,t*t*.92),base,(1-t)**6);
          return petals.point(v,tint(c,k*(1+u*.08)));
        });
        if(row) petals.join(row,next,false);
        row=next;
      }
    }
    const core=p.clone().addScaledVector(n,size*.35);
    heart.solid(core,.027,.027,.027,color(0x722c1e),7,3);
    for(let j=0;j<6;j++) {
      const tip=p.clone().addScaledVector(n,size*.62).addScaledVector(ring(j*tau/6),.015);
      heart.stem([core,tip],[.0024,.003],color(0xf7c443),4);
      heart.solid(tip,.0045,.009,.0045,color(0x833528),4,2);
    }
  }
  for (const specimen of [
    [-.69,-.06,.31,1],[-.52,-.2,.415,0],[-.32,-.24,.36,2],[-.1,-.22,.455,1],
    [.08,-.23,.37,3],[.28,-.24,.42,0],[.51,-.19,.33,2],[.66,-.09,.36,1],
    [-.52,.035,.29,3],[-.32,.03,.325,0],[-.12,.055,.275,1],[.06,-.02,.38,3],
    [.23,.105,.29,2],[.41,-.01,.34,0],[.57,.08,.26,1]
  ]) tulip(...specimen);

  function daisy(p,r,a,blue) {
    const n=polar(a,between(.2,.94),1).normalize(), ring=frame(n);
    const count=blue?6:11, c=color(blue?pick([0x7770eb,0x9967ce,0x8476d8]):0xfff9e7);
    for(let j=0;j<count;j++) {
      const angle=tau*j/count;
      const ray=ring(angle), side=ring(angle+PI/2);
      const size=r*between(.87,1.06), slope=between(-.13,.27);
      let row;
      for(const [t,f] of [[.1,.24],[.72,1],[1,.65]]) {
        const next=[-1,0,1].map(u=>{
          const v=p.clone().addScaledVector(ray,size*(t-.09*u*u*f))
            .addScaledVector(side,r*u*f*(blue?.45:.23))
            .addScaledVector(n,r*(slope*t+.08*u*u*f+.11*t*t));
          return petals.point(v,tint(c,.64+.5*t));
        });
        if(row) petals.join(row,next,false);
        row=next;
      }
    }
    heart.solid(p.clone().addScaledVector(n,.11*r),r*.34,r*.25,r*.34,color(blue?0xfad668:0xf8a016),8,3);
  }

  // Low daisies and drifts of purple primroses around the taller bulbs.
  for(let i=0;i<20;i++) {
    const s=(i+.26)*length/20, blue=[0,1,5,6,9,12,13,17,18].includes(i);
    const o=rim(s,-between(.162,.212),.184), k=between(.83,1.16);
    for(let j=0;j<10;j++) {
      const c=color(pick([0x629337,0x7b9f3e,0x477e42,0x59924b]));
      blade(o,j*2.4+s,between(.088,.177),between(.004,.116),between(.026,.052),between(.047,.078),c);
    }
    for(let j=0;j<(blue?5:3);j++) {
      const a=j*2.4+i, p=o.clone().add(polar(a,j?.081:.01,k*between(.10,.185)));
      const b=mix(o,p,.55).add(polar(a,.015));
      foliage.stem([o,b,p],[.004,.003,.0025],color(0x699441));
      daisy(p,k*(blue?.043:.054),a,blue);
    }
  }

  // Small rosettes sit between the crowns, leaving broken windows onto the soil.
  for(const [x,z] of [[-.72,.095],[-.395,.19],[-.255,.145],[-.025,.184],[.075,.171],[.362,.182],[.684,.02],[-.59,-.08],[.49,-.106]]) {
    const base=V(x,.187,z), c=color(pick([0x4a8545,0x7e9a3e,0x4b783d]));
    for(let i=0;i<8;i++)
      blade(base,i*2.4,between(.067,.13),between(.017,.09),.029,.046,c);
  }
  for(const surface of [clay,bed,foliage,petals,heart]) surface.finish(root);
  return root;
}
