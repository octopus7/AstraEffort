import * as THREE from 'three';

// 수정 대나무 군락 | the culms share a ground pivot at the centre of the clump.
export const view = [.225, .306, 1];
const V=THREE.Vector3, C=THREE.Color, TAU=Math.PI*2, Y=new V(0,1,0);
const mix=(a,b,t)=>a+(b-a)*t;
const lerp=(a,b,t)=>a.clone().lerp(b,t);
const tone=(c,f)=>c.clone().multiplyScalar(f);
const direction=a=>new V(Math.cos(a),0,Math.sin(a));
const point=(p,c,w,u,v,n)=>({p,c,w,u,v,n});

function surface(root,name,material) {
  const xyz=[],nor=[],rgb=[],uv=[],weight=[];
  function add(a,n,k) {
    const q=a.n||n;
    xyz.push(a.p.x,a.p.y,a.p.z);nor.push(q.x,q.y,q.z);
    rgb.push(a.c.r*k,a.c.g*k,a.c.b*k);uv.push(a.u,a.v);
    weight.push(THREE.MathUtils.clamp(a.w,0,1));
  }
  function tri(a,b,c,k=1) {
    const n=new V().subVectors(b.p,a.p).cross(new V().subVectors(c.p,a.p)).normalize();
    if(n.lengthSq()<.1) return;
    add(a,n,k);add(b,n,k);add(c,n,k);
  }
  function quad(a,b,c,d,k=1,m=k) { tri(a,b,c,k);tri(a,c,d,m); }
  function finish() {
    const geo=new THREE.BufferGeometry();
    for (const [key,array,n] of [['position',xyz,3],['normal',nor,3],['color',rgb,3],['uv',uv,2],['windWeight',weight,1]]) {
      geo.setAttribute(key,new THREE.Float32BufferAttribute(array,n));
    }
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({name,vertexColors:true,...material}));
    mesh.name=name;root.add(mesh);
  }
  return {tri,quad,finish};
}

export function createProp(){
  const root=new THREE.Group();
  root.name='수정 대나무 군락';
  let seed=610596;
  const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const jitter=()=>rnd()-.5;
  const quartz=surface(root,'Sea glass jade | cut culms',{roughness:.24,metalness:.16});
  const joint=surface(root,'Honey nacre | nodes and leaf sheaths',{roughness:.42,metalness:.21});
  const blade=surface(root,'Folded nephrite blades',{roughness:.48,metalness:.07});
  const glint=surface(root,'Prismatic quartz growth',{roughness:.19,metalness:.13,emissive:0x135765,emissiveIntensity:.28});

  // Ring vertices run clockwise from +X when viewed from overhead.
  function connect(mat,lower,upper,gem=0) {
    for(let j=0;j<lower.length-1;j++) {
      const x=1+gem*jitter(),y=1+gem*jitter();
      if (j%2) mat.quad(lower[j],upper[j],upper[j+1],lower[j+1],x,y);
      else mat.quad(upper[j],upper[j+1],lower[j+1],lower[j],x,y);
    }
  }
  function cap(mat,row,center,bottom=false) {
    for(let j=0;j<row.length-1;j++) {
      if(bottom) mat.tri(center,row[j],row[j+1]);
      else mat.tri(center,row[j+1],row[j]);
    }
  }
  function basis(axis) {
    const n=axis.clone().normalize();
    const a=new V().crossVectors(Math.abs(n.z)>.93 ? new V(1,0,0):new V(0,0,1),n).normalize();
    return [a,new V().crossVectors(a,n).normalize()];
  }

  // The inclusions break into triangular planes as the crystal comes to a tip.
  function spear(origin,delta,r,weight,endWeight,variant=0) {
    const colors=[
      ['#21679e','#39c1d6','#b1fff0','#ecfff2'],
      ['#514989','#9275d1','#ecbbef','#fff2e2'],
      ['#256f80','#4ddaba','#c1fcce','#fffbba']
    ][variant].map(s=>new C(s));
    const axis=delta.clone().normalize(),[a,b]=basis(axis);
    const count=6,phase=rnd()*TAU;
    let row;
    for(let i=0;i<3;i++) {
      const next=[];
      for(let j=0;j<=count;j++) {
        const theta=phase+TAU*j/count;
        const f=[0,.26,.68][i]+(i===2?.115*Math.cos(theta*3):0);
        const rad=r*[.78,1,.84][i];
        const p=origin.clone().addScaledVector(delta,f)
          .addScaledVector(a,rad*Math.cos(theta)).addScaledVector(b,rad*Math.sin(theta));
        if(i===0 && origin.y===0) p.y=0;
        next.push(point(p,tone(colors[i],.87+.25*Math.sin(theta)),mix(weight,endWeight,f),j/count,f));
      }
      if(row) connect(glint,row,next,.85);
      else cap(glint,next,point(origin,colors[0],weight,.5,.5),true);
      row=next;
    }
    cap(glint,row,point(origin.clone().add(delta),colors[3],endWeight,.5,1));
  }

  // Slender noded branchlets; the secondary branches grow in pairs at the nodes.
  function twig(points,r,w0,w1) {
    let prev;
    const sides=5;
    for(let i=0;i<points.length;i++) {
      const f=i/(points.length-1),g=mix(w0,w1,f);
      const axis=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]);
      const [a,b]=basis(axis),ring=[];
      const c=lerp(new C('#1b6070'),new C('#b4d580'),f);
      for(let j=0;j<=sides;j++) {
        const t=TAU*j/sides;
        const n=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));
        ring.push(point(points[i].clone().addScaledVector(n,r*(1-.8*f)),tone(c,.91+.25*n.y),g,j/sides,f,n));
      }
      if(prev) connect(quartz,prev,ring);
      prev=ring;
    }
    cap(quartz,prev,point(points.at(-1),new C('#9ce7a9'),w1,.5,1));
  }

  const leafPalette=[
    ['#0c4050','#14816a','#93d765','#cfef85'],
    ['#0d3e5f','#138769','#4ec78d','#a3e9ae'],
    ['#14395e','#1a6d8b','#36a8bc','#95dfca'],
    ['#294b80','#3a64a2','#83afea','#d5e6ff']
  ].map(set=>set.map(c=>new C(c)));
  function leaf(origin,aim,length,width,lift,fall,wind,index) {
    const palette=leafPalette[index], lean=.33+jitter()*.57;
    const lateral=new V(aim.z,0,-aim.x);
    const drift=jitter()*.35, twist=jitter()*1.48;
    const tipW=.81+rnd()*.19, shadow=new C('#144665');
    const rows=[];
    for (const [k,t] of [0,.18,.41,.64,.83,1].entries()) {
      const fY=lift*t-fall*t*t;
      const mid=origin.clone().addScaledVector(aim,length*(t-.11*t*t*t))
        .addScaledVector(lateral,length*drift*t*t).addScaledVector(Y,length*fY);
      const angle=lean+twist*t;
      const side=lateral.clone().multiplyScalar(Math.cos(angle)).addScaledVector(Y,Math.sin(angle));
      const tangent=aim.clone().multiplyScalar(1-.33*t*t).addScaledVector(lateral,2*drift*t).addScaledVector(Y,lift-2*fall*t).normalize();
      const normal=new V().crossVectors(tangent,side).normalize();
      const span=width*[.046,.68,1,.83,.47,0][k];
      const weight=mix(wind,tipW,t);
      const c=t<.42 ? lerp(palette[0],palette[1],t/.42) : t<.83 ? lerp(palette[1],palette[2],(t-.42)/.41):lerp(palette[2],palette[3],(t-.83)/.17);
      const row=[];
      for (const i of [-1,0,1]) {
        const p=mid.clone().addScaledVector(side,span*i).addScaledVector(normal,span*(i===0?.21:-.065));
        const n=normal.clone().addScaledVector(side,i*.25).normalize();
        const col=i===0 ? lerp(c,palette[3],.14) : tone(c,i===-1?.82:1.17);
        row.push(point(p,col,weight,.5+i*.5,t,n));
      }
      rows.push(row);
    }
    for(let k=1;k<rows.length;k++) {
      const a=rows[k-1],b=rows[k];
      for(let j=0;j<2;j++) {
        const back=p=>({...p,c:tone(lerp(p.c,shadow,.25),.74),n:p.n.clone().negate()});
        blade.quad(a[j],b[j],b[j+1],a[j+1]);
        blade.quad(back(a[j+1]),back(b[j+1]),back(b[j]),back(a[j]));
      }
      // Narrow pale midrib following the fold, tapering before the tip.
      if(index!==2 && k<5) {
        const vein=t=>t.map((v,i)=>point(v.p.clone().addScaledVector(v.n,.00055),lerp(v.c,palette[3],.45),v.w,i,v.v,v.n));
        const edge=row=>[row[1],{...row[1],p:lerp(row[1].p,row[2].p,.066)}];
        const x=vein(edge(a)),y=vein(edge(b));
        blade.quad(x[0],y[0],y[1],x[1]);
      }
    }
  }
  function fan(p,angle,size,rise,wind,sub,palette) {
    const axis=direction(angle),side=direction(angle+Math.PI/2);
    const pts=[], count=sub?4:5;
    const endW=wind+(sub?.17:.23);
    for(let i=0;i<=count;i++) {
      const t=i/count;
      pts.push(p.clone().addScaledVector(axis,size*t)
        .addScaledVector(side,size*(Math.sin(t*3.6)*.074+.024*(i%2)))
        .addScaledVector(Y,size*(rise*t+.141*Math.sin(t*Math.PI))));
    }
    twig(pts,size*(sub?.026:.031),wind,endW);
    const sign=rnd()>.5?1:-1;
    for(let i=2;i<=count;i++) {
      const k=i/count,slope=(i%2?sign:-sign)*mix(1.16,.46,k)+jitter()*.28;
      const l=size*(sub?.91:.75)*(.85+rnd()*.37);
      const col=(i===2||rnd()<.25)?Math.min(palette+1,3):palette;
      leaf(pts[i],direction(angle+slope),l,l*(.098+.032*rnd()),.29+jitter()*.62,.54+rnd()*.74,mix(wind,endW,k),col);
    }
    leaf(pts[count],direction(angle-.08),size*.69,size*.069,.53+jitter()*.3,.66+rnd()*.37,endW,palette);
    if(!sub) {
      const a=angle+sign*(.79+.3*rnd());
      fan(pts[2],a,size*.64,.22+rnd()*.56,mix(wind,endW,2/count),true,Math.min(2,palette+1));
      leaf(pts[1],direction(angle-sign*.78),size*.49,size*.05,.84,.54,wind+.036,1);
    }
  }

  function cane(spec) {
    const {x,z,h,dx,dz,r,n,phase,sprays}=spec;
    const centers=[];
    const count=8;
    for(let i=0;i<=n;i++) {
      const t=i/n,f=t*(1.035-.035*t);
      const p=new V(x+dx*f+Math.sin(t*4.3+phase)*.036*t,h*(t+.018*Math.sin(t*Math.PI)),z+dz*f+.046*t*Math.sin(t*5+phase));
      const radius=r*(1-.33*t-.10*t*t);
      centers.push({p,r:radius,w:t*t*.245});
    }
    const ink=new C('#173367'),mid=new C('#158298'),high=new C('#5addbe');
    const nacre=new C('#ffd988'),dark=new C('#1b5466');
    const sector=[.82,1.17,.89,1.04,.66,.85,1.13,.76];
    for(let i=0;i<n;i++) {
      const lo=centers[i],hi=centers[i+1],f=i/n;
      const stemHue=lerp(ink,mid,.36+f*.64);
      const caustic=lerp(mid,high,.35+.58*f);
      let prev;
      const sections=[
        [0,1,tone(stemHue,.63)],
        [.086,.97,stemHue],
        [.56,.91,caustic],
        [.899,.96,lerp(caustic,high,.32)],
        [.939,1.075,tone(stemHue,.66)],
        [.961,1.107,nacre],
        [.986,1.095,new C('#a6ffdc')],
        [1,1,new C('#4ba7a0')]
      ];
      for(const [k,[t,scale,color]] of sections.entries()) {
        const next=[];
        for(let j=0;j<=count;j++) {
          const a=TAU*j/count+phase+.16*(i+t)/n;
          const slant=k===2?.235*Math.sin(a*3+i*1.5):k>3&&k<7?.013*Math.sin(a*2+i):0;
          const q=t+slant;
          const pos=lerp(lo.p,hi.p,q).addScaledVector(direction(a),mix(lo.r,hi.r,q)*scale*(1+.026*Math.sin(a*3+phase)));
          const val=sector[j%count]*(k===2 ? .82+.37*Math.cos(3*a+phase+i*.43):1);
          next.push(point(pos,tone(color,val),mix(lo.w,hi.w,q),j/count,(i+q)/n));
        }
        if (prev) connect(k>=5 ? joint : quartz,prev,next,k===2||k===3?.77:.22);
        else if(i===0) cap(quartz,next,point(lo.p,dark,0,.5,.5),true);
        // Triangular specular inclusions sit just proud of individual cut faces.
        if (k===2 || k===3) {
          for(let face=0;face<2;face++) {
            const j=(1+2*((i+face*2+(k-2))%4));
            const p=prev[j],q=next[j],s=next[j+1];
            const a=direction(TAU*(j+.5)/count+phase+.16*p.v);
            const light=k===2 ? new C('#65edda'):new C('#bbffe5');
            function flash(u,v,c) {
              const p0=lerp(p.p,q.p,u);
              const at=lerp(p0,s.p,v).addScaledVector(a,.00055);
              return point(at,c,mix(mix(p.w,q.w,u),s.w,v),v,u);
            }
            glint.tri(flash(.11,.034,stemHue),flash(.94,.034,light),flash(.8,.111,caustic));
            if (i%2===0) {
              glint.tri(flash(.51,.17,caustic),flash(.87,.16,light),flash(.8,.216,caustic));
            }
          }
        }
        prev=next;
      }

      // Alternate bud sheaths sit just below each ring.
      for (let j=0;j<2;j++) {
        const a=phase+i*2.4+j*Math.PI,dir=direction(a),side=direction(a+Math.PI/2);
        const base=hi.p.clone().addScaledVector(dir,hi.r*.87).addScaledVector(Y,-hi.r*.8);
        const mid=hi.p.clone().addScaledVector(dir,hi.r*1.21);
        const tip=hi.p.clone().addScaledVector(dir,hi.r*1.48).addScaledVector(Y,hi.r*(.84+.75*rnd()));
        const left=point(mid.clone().addScaledVector(side,-hi.r*.42),new C('#3b9295'),hi.w,0,.48);
        const right=point(mid.clone().addScaledVector(side,hi.r*.42),new C('#6be0c7'),hi.w,1,.48);
        const ridge=point(mid.clone().addScaledVector(dir,hi.r*.21),new C('#d5d985'),hi.w,.5,.43);
        const foot=point(base,dark,hi.w,.5,0),top=point(tip,nacre,hi.w+.055,.5,1);
        joint.tri(foot,left,ridge);joint.tri(foot,ridge,right);
        joint.tri(ridge,left,top);joint.tri(ridge,top,right);
        joint.tri(left,right,top);joint.tri(left,foot,right);
      }
      if(i===n-1) cap(quartz,prev,point(hi.p,mid,hi.w,.5,.5));
    }
    const tip=centers[n],lean=new V(dx*.07,.215+r*.55,dz*.08);
    spear(tip.p,lean,tip.r,tip.w,tip.w+.14,spec.end||0);
    for(let k=0;k<2;k++) {
      const dir=direction(phase+k*3.25);
      const p=tip.p.clone().addScaledVector(dir,tip.r*.57);
      spear(p,dir.multiplyScalar(tip.r*.9).addScaledVector(Y,.076+rnd()*.087),tip.r*.39,tip.w,tip.w+.1,k===0?1:2);
    }
    for(const [at,angle,length,rise,col,small] of sprays) {
      const node=centers[at];
      const pos=node.p.clone().addScaledVector(direction(angle),node.r*.86);
      fan(pos,angle,length,rise,node.w,small,col);
    }
    // Amethyst shoots grow only from live buds, in the alternating arrangement.
    for(const [at,a] of spec.buds||[]) {
      const node=centers[at],dir=direction(a);
      for(let j=-1;j<=1;j++) {
        const base=node.p.clone().addScaledVector(dir,node.r*.83);
        const d=direction(a+j*.62).multiplyScalar(.09).addScaledVector(Y,j===0?.18:.112);
        spear(base,d,node.r*(j===0?.5:.33),node.w,node.w+.12,j===0?1:0);
      }
    }
  }

  cane({x:-.1,z:-.04,h:2.94,dx:-.057,dz:-.032,r:.084,n:8,phase:.14,buds:[[3,1.36],[6,2.8]],sprays:[
    [4,2.37,.405,.34,1],[5,-.25,.39,.43,1],[6,3.05,.527,.4,0],[7,.44,.475,.48,1],[8,2.63,.4,-.04,1,true]
  ]});
  cane({x:-.332,z:.035,h:2.18,dx:-.46,dz:.032,r:.072,n:6,phase:.5,end:2,buds:[[4,2.02]],sprays:[
    [1,3.74,.32,.53,2,true],[2,2.68,.418,.62,1],[4,3.18,.485,.41,0],[5,.4,.35,.18,2,true],[6,3.76,.36,.13,1,true]
  ]});
  cane({x:.234,z:.046,h:2.49,dx:.46,dz:.012,r:.075,n:7,phase:-.39,buds:[[2,.79],[6,1.32]],sprays:[
    [2,-.23,.347,.21,1,true],[3,.36,.492,.18,1],[5,-.31,.536,.35,0],[6,2.12,.343,.1,2,true],[7,.43,.327,.066,1,true]
  ]});
  cane({x:.068,z:-.27,h:1.84,dx:.132,dz:-.392,r:.064,n:5,phase:.58,end:1,sprays:[
    [2,-1.89,.37,.5,1,true],[3,-2.45,.42,.32,2],[4,-.8,.36,.25,1,true]
  ]});
  cane({x:.015,z:.31,h:1.081,dx:.132,dz:.24,r:.068,n:4,phase:.29,end:2,buds:[[2,1.59]],sprays:[
    [2,2.53,.32,.24,1,true],[3,.76,.378,.18,0]
  ]});
  // Young culms still wrapped in spearlike scales.
  for (const [x,z,h,a] of [[.353,.171,.58,.02],[-.443,-.121,.45,3.7],[.036,.09,.35,1.73]]) {
    const p=new V(x,0,z),axis=direction(a).multiplyScalar(.19*h).addScaledVector(Y,h);
    spear(p,axis,.067,0,.152,2);
    for(let k=0;k<6;k++) {
      const dir=direction(a+k*2.38),f=k*.084;
      const start=p.clone().addScaledVector(axis,f).addScaledVector(dir,.039);
      const delta=dir.multiplyScalar(.038+.033*rnd()).addScaledVector(Y,h*(.24+.12*rnd()));
      spear(start,delta,.029,0,.18,k===4?1:0);
    }
  }
  quartz.finish();joint.finish();blade.finish();glint.finish();
  // Use the rooted footprint, independent of the spread of the canopy.
  const footprint=new THREE.Box3(),v=new V();
  for(const mesh of root.children) {
    const {position,windWeight}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++) {
      if(position.getY(i)===0) {
        footprint.expandByPoint(v.fromBufferAttribute(position,i));
        windWeight.setX(i,0);
      }
    }
  }
  const center=footprint.getCenter(v);
  for(const mesh of root.children) mesh.geometry.translate(-center.x,0,-center.z);
  return root;
}
