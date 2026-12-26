import * as THREE from 'three';

export const view = [.59,.40,1];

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
    this.p.push(p.x*.001,p.y*.001,p.z*.001); this.c.push(c.r,c.g,c.b);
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
  stem(path,radii,c,steps=5) {
    const axis=path.at(-1).clone().sub(path[0]).normalize(), ring=frame(axis);
    let row;
    for(let i=0;i<path.length;i++) {
      const next=Array.from({length:steps},(_,j)=>{
        const p=path[i].clone().addScaledVector(ring(tau*j/steps),radii[i]);
        if(path[i].y===0) p.y=0;
        return this.point(p,tint(c,.68+.32*i/(path.length-1)));
      });
      if(row) this.join(row,next);
      else if(path[i].y===0) this.cap(next,path[i],c,true);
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


// A clipped, freestanding run of four box plants. All working dimensions in mm.
export function createProp() {
  const root=new THREE.Group();
  root.name='Parterre boxwood hedge';
  let seed=8791;
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const between=(a,b)=>a+(b-a)*rand();
  const bark=new Surface('Furrowed umber boxwood',.91);
  const heart=new Surface('Deep shaded evergreen undergrowth',.94);
  const outer=new Surface('Glossy paired box leaves',.55);
  const sprout=new Surface('Lime green unfolding shoots',.63);

  // Swollen stools branch from the same root at several heights.
  for(const x of [-600,-200,200,600]) {
    const a=rand()*tau;
    const base=V(x,0,between(-33,33)), knee=base.clone().add(polar(a,19,68));
    const stem=knee.clone().add(polar(a+.7,42,140));
    const barkTint=tint(color(0x6a4830),between(.84,1.22));
    bark.stem([base,knee,stem],[47,32,27],barkTint,8);
    for(let j=0;j<7;j++) {
      const bearing=j*tau/7+a;
      const p=mix(base,knee,.81);
      const q=p.clone().add(polar(bearing,between(56,81),between(19,45)));
      const top=q.clone().add(polar(bearing+.24,between(32,82),122));
      bark.stem([p,q,top],[18,13,8],tint(barkTint,between(.8,1.3)),5);
      if(j%2===0) {
        const foot=base.clone().add(polar(bearing,40,13));
        bark.stem([p,foot,base.clone().add(polar(bearing+.14,61,0))],[22,13,7],barkTint,5);
      }
    }
  }

  function leaves(p,n,phase,count,scale,green,surface) {
    const plane=frame(n);
    for(let i=0;i<count;i++) {
      const angle=phase+i*PI+between(-.45,.45);
      const r=plane(angle), s=plane(angle+PI*.5);
      const a=r.clone().multiplyScalar(.93).addScaledVector(n,between(.14,.7)).addScaledVector(up,.25);
      const d=between(40,63)*scale, width=between(.28,.39)*d;
      const axis=a.normalize().multiplyScalar(d);
      const twist=between(-.32,.32);
      const c=tint(green,between(.76,1.17));
      // The paired leaflets are convex along the veins, with a broad blunt point.
      function pt(t,side,lift,k) {
        return surface.point(p.clone().addScaledVector(axis,t).addScaledVector(s,side*width)
          .addScaledVector(n,(lift+twist*side)*width),tint(c,k));
      }
      const poly=[pt(0,0,0,.59),pt(.42,-.98,.17,.8),pt(.82,-.81,.12,.99),
                  pt(1,0,.03,1.21),pt(.82,.81,.12,1.05),pt(.42,.98,.17,.85)];
      const mid=pt(.56,0,.59,1.13);
      for(let j=0;j<6;j++) surface.f.push(poly[j],poly[(j+1)%6],mid);
    }
  }

  // Round the corners of a continuous clipped crown and ease the top in at the sides.
  // A fine undulation over each stool preserves the rhythm of the original planting.
  const size=V(805,290,269), counts=[23,9,8];
  const vtx=new Map();
  function sample(i,j,k) {
    const key=(i*32+j)*32+k;
    if(vtx.has(key)) return vtx.get(key);
    const v=V(i/counts[0]*2-1,j/counts[1]*2-1,k/counts[2]*2-1).multiply(size);
    const ext=size.clone().addScalar(-138);
    const closest=v.clone().clamp(ext.clone().negate(),ext);
    const n=v.clone().sub(closest).normalize();
    const t=(v.y+290)/580;
    const tuft=-cos(v.x*tau/400);
    const rough=9*sin(v.x*.034+v.z*.012)*cos(v.y*.039)+5*sin(v.y*.029+v.z*.033);
    const h=138+rough+tuft*8+between(-10,10);
    const p=closest.clone().addScaledVector(n,h);
    p.y+=428+5*sin(.018*v.x);
    p.z*=1.07-.134*t;
    const lightness=Math.min(1,Math.max(0,.07+.64*t+.17*n.y+.068*tuft+.035*sin(.028*v.z)+.025*rough));
    const shade=mix(color(0x173e2b),color(0x558532),lightness**1.38);
    const id=heart.point(p,tint(shade,between(.7,1.04)));
    const record={p,n,id};
    vtx.set(key,record);
    return record;
  }
  function patch(a,b,c) {
    heart.f.push(a.id,b.id,c.id);
    const u=between(.12,.84), v=between(.14,.86)*(1-u);
    const p=a.p.clone().multiplyScalar(u).addScaledVector(b.p,v).addScaledVector(c.p,1-u-v);
    const n=a.n.clone().multiplyScalar(u).addScaledVector(b.n,v).addScaledVector(c.n,1-u-v).normalize();
    const t=(p.y-90)/590;
    const wave=.11*sin(p.x*.026+p.z*.019)*cos(p.y*.025)+.069*sin(p.z*.033-p.y*.009+p.x*.014);
    const light=Math.max(0,Math.min(1,.07+.60*t+.154*n.y+wave+between(-.17,.17)));
    const shade=mix(color(0x1f5737),color(0x83ad38),light**1.5);
    const phase=rand()*tau;
    leaves(p.clone().addScaledVector(n,-1),n,phase,2,between(.94,1.21),shade,outer);
    if(p.y>170 && rand()<.042+.031*n.y) {
      const flick=frame(n)(phase+.71);
      const q=p.clone().addScaledVector(n,between(15,29)).addScaledVector(up,10);
      const tip=q.clone().addScaledVector(n,between(12,29)).addScaledVector(flick,11).addScaledVector(up,7);
      const c=mix(shade,color(0xb2c845),between(.23,.57));
      sprout.stem([p,q,tip],[2.7,1.7,.9],shade,4);
      leaves(q,n,phase+1.61,2,.75,c,sprout);
      leaves(tip,n,phase,2,.54,tint(c,1.15),sprout);
    }
  }
  for(let f=0;f<3;f++) for(const sign of [-1,1]) {
    const u=(f+1)%3, v=(f+2)%3;
    const cell=(x,y)=>{
      const t=[0,0,0];
      t[f]=sign>0?counts[f]:0; t[u]=x; t[v]=y;
      return sample(...t);
    };
    for(let i=0;i<counts[u];i++) for(let j=0;j<counts[v];j++) {
      const a=cell(i,j), b=cell(i+1,j), c=cell(i+1,j+1), d=cell(i,j+1);
      if(sign>0) {patch(a,b,d); patch(c,d,b);}
      else {patch(a,d,b); patch(c,b,d);}
    }
  }
  for(const s of [bark,heart,outer,sprout]) s.finish(root);
  return root;
}
