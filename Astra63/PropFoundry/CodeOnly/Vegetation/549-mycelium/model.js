import * as THREE from 'three';

// 발광 균사체 • a spreading mat of rhizomorphs, hyphal knots and guttation.
// Plant at ground level. Station coordinates and cord radii below are in cm.
export const view = [.282, 1.36, 1];

const V = (...q) => new THREE.Vector3(...q);
const color = hex => new THREE.Color(hex);
const {sin,cos,PI,sqrt} = Math;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.min(1,Math.max(0,t));
const mix=(a,b,t)=>a.clone().lerp(b,clamp(t));
const up=V(0,1,0);

// One packed surface per material. Geometry is shared within continuous
// strands, with split UVs along the meridian.
function batch(name,emission,roughness) {
  const pos=[],normals=[],uv=[],tint=[],wind=[],indices=[];
  function vertex(p,n,c,u,v,w) {
    pos.push(p.x*.01, Math.max(0,p.y)*.01,p.z*.01);
    normals.push(n.x,n.y,n.z);
    uv.push(u,v);
    tint.push(c.r,c.g,c.b);
    wind.push(clamp(w));
    return wind.length-1;
  }
  function face(a,b,c) { indices.push(a,b,c); }
  function join(k,sides) {
    const prev=k-1-sides;
    face(prev-1,prev,k);
    face(prev-1,k,k-1);
  }
  function mesh() {
    const geo=new THREE.BufferGeometry();
    geo.setIndex(indices);
    for(const [key,values,size] of [
      ['position',pos,3],['normal',normals,3],['color',tint,3],
      ['uv',uv,2],['windWeight',wind,1]
    ]) geo.setAttribute(key,new THREE.Float32BufferAttribute(values,size));
    const material=new THREE.MeshStandardMaterial({name,vertexColors:true,emissive:emission,roughness});
    const m=new THREE.Mesh(geo,material);
    m.name=name;
    return m;
  }
  return {vertex,face,join,mesh};
}

export function createProp() {
  const root = new THREE.Group();
  root.name='발광 균사체';
  const cortex = batch('Indigo fungal cords • living turquoise ridges',0x03091c,.621);
  const silk = batch('Luminous seafoam hyphae',0x05413e,.524);
  const dew = batch('Phosphorescent nectar • opaline mint',0x145a48,.232);
  const gold = batch('Lemon spore pearls',0x802a09,.346);
  const plum=color(0x412259), iris=color(0x514298), blue=color(0x265485);
  const jade=color(0x148c93), mint=color(0x28cbba), foam=color(0xc0ffdd);
  const ivory=color(0xffe48d), apricot=color(0xe05f2e);
  let number=0;
  const branch=(p,r,w=0)=>({p,r,w});
  function bead(base,r,isGold=false,detail=6,aspect=1) {
    const pack=isGold?gold:dew, s=detail, count=detail>7?5:detail>6?4:3;
    const {p,w}=base, seed=4.27*number++;
    for(let i=0;i<=count;i++) {
      const t=i/count, theta=t*PI;
      const rad=sin(theta), h=-cos(theta);
      for(let j=0;j<=s;j++) {
        const u=j/s, a=seed+u*PI*2;
        const n=V(rad*cos(a),h/aspect,rad*sin(a)).normalize();
        const pt=p.clone().add(V(rad*cos(a),h*aspect,rad*sin(a)).multiplyScalar(r));
        const value=clamp(t*.989+.11*n.z-.074*n.x);
        const c=isGold ? mix(apricot,ivory,value**1.49) :
          value<.57 ? mix(jade,mint,value/.57) : mix(mint,foam,(value-.57)/.43);
        c.multiplyScalar(.42+.64*t+.117*cos(a+.4));
        const k=pack.vertex(pt,n,c,u,t,w);
        if(i&&j) {
          const prev=k-s-1;
          if(i>1) pack.face(prev-1,k,prev);
          if(i<count) pack.face(prev-1,k-1,k);
        }
      }
    }
  }

  // Transport a slightly fluted cross section along the strand. Floor
  // runners are compressed against the earth. Fruiting hairs remain round.
  function cord(path, sides=6, luminous=false, ground=true,filament=false) {
    const pack=filament?dew:luminous?silk:cortex;
    const seed=number++*3.781, last=path.length-1;
    const u=ground ? up.clone() : V(.63,-.04,.82).normalize();
    let first=0, final=0;
    for(let i=0;i<=last;i++) {
      const {p,r,w}=path[i], f=i/last;
      const before=path[Math.max(0,i-1)],after=path[Math.min(last,i+1)];
      const tangent=after.p.clone().sub(before.p).normalize();
      const taper=(before.r-after.r)/Math.max(.01,after.p.distanceTo(before.p));
      u.addScaledVector(tangent,-tangent.dot(u)).normalize();
      const v=tangent.clone().cross(u);
      const pinch=ground?.674:.967;
      for(let j=0;j<=sides;j++) {
        const a=PI*2*j/sides+.226*sin(seed+f*6.82);
        const dr=1+.096*sin(3*a+.34+seed)+.05*sin(4.672*i-a);
        const side=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
        const pt=p.clone().add(V(side.x,pinch*side.y,side.z).multiplyScalar(r*dr));
        const n=V(side.x,side.y/pinch,side.z).addScaledVector(tangent,taper).normalize();
        const ridge=Math.pow(Math.max(0,cos(a)),10);
        const face=clamp(.466+.48*cos(a));
        const wash=.829+.115*sin(i*1.15+j*2.48+seed)+.12*cos(i*.697-seed);
        let c;
        if(filament) {
          c=mix(jade,mint,.63+.37*sin(seed+f*10));
          c.lerp(foam,clamp(.21+.28*cos(seed-f*12.1)));
        } else if(luminous) {
          c=mix(blue,jade,face*.569+.48*f);
          c.lerp(mint,clamp(.454*ridge+.223*f));
          c.lerp(foam,clamp(f*2.84-2.093));
        } else {
          c=mix(plum,iris,face+.22*sin(f*5.9+seed));
          c.lerp(blue,clamp(.697*face+.233*sin(f*4+seed)));
          c.lerp(jade,clamp(.363*face+.674*f-.259));
          c.lerp(mint,clamp(ridge*(.173+.242*f)+f*f*.137));
          c.lerp(foam,clamp(f*4.2-3.36)*.67);
        }
        c.multiplyScalar(wash);
        const k=pack.vertex(pt,n,c,j/sides,f,w);
        if(!i&&!j) first=k;
        if(i===last&&!j) final=k;
        if(i&&j) pack.join(k,sides);
      }
    }
    for(let j=1;j<sides-1;j++) {
      pack.face(first,first+j+1,first+j);
      pack.face(final,final+j,final+j+1);
    }
    return path;
  }

  // Irregular runs bend out from a dense knot and divide into exploring
  // tips. The final stations are occasionally lifted off the ground.
  function runner(points,width,end,steps,baseY=null,exitY=null,lift=0) {
    const spline=new THREE.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
    const seed=number*4.82;
    return Array.from({length:steps+1},(_,i)=>{
      const f=i/steps,p=spline.getPoint(f);
      const r=lerp(end,width,(1-f)**.83)*(1+.135*sin(seed+f*11)*sin(f*PI));
      const roll=sin(1.637*i+seed);
      p.y=r*(.656+.114*roll)+.125+.22*roll+lift*f**5;
      if(baseY!==null) p.y=lerp(p.y,baseY,Math.max(0,1-3*f));
      if(exitY!==null) p.y=lerp(p.y,exitY,Math.max(0,3*f-2));
      return branch(p,r,clamp((p.y-r*.82-.46)*.052)*f);
    });
  }
  const runs=[
    [[-3,0],[6,-3],[14,-9],[16,-17],[23,-22],[33,-21],[41,-25],[50,-26]],
    [[-2,1],[1,-9],[2,-15],[-1,-22],[3,-30],[13,-35],[16,-42],[22,-46]],
    [[1,2],[-10,-5],[-16,-12],[-23,-16],[-25,-24],[-35,-32],[-36,-42]],
    [[2,-2],[-14,-1],[-19,3],[-27,-5],[-36,-1],[-43,-3],[-52,-2]],
    [[2,-1],[-5,8],[-12,14],[-18,17],[-24,24],[-34,27],[-39,32]],
    [[-3,-2],[1,12],[-1,16],[-4,20],[-5,29],[-1,34],[-3,41]],
    [[-4,-1],[8,3],[13,13],[21,20],[29,23],[34,29],[37,36]],
    [[-3,1],[15,-4],[19,-1],[26,4],[31,1],[40,3],[49,0]]
  ];
  const roots=[];
  runs.forEach((r,i)=>{
    const parent=i===3?roots[2][2]:i===5?roots[4][2]:i===7?roots[0][3]:null;
    r[0]=parent?[parent.p.x,parent.p.z]:[0,0];
    const strand=runner(r,[2.69,1.77,2.41,1.91,2.83,1.58,2.27,1.68][i],
      .171,14,parent?parent.p.y:1.044,null,(i%3)*.71);
    roots.push(cord(strand,8));
  });
  const flat=p=>[p.x,p.z];
  function point(p,dx,dz) { return [p.x+dx,p.z+dz]; }
  function link(a,b,bend,w=.957,bright=false) {
    const delta=b.p.clone().sub(a.p);
    const center=a.p.clone().lerp(b.p,.49);
    const norm=V(-delta.z,0,delta.x).normalize();
    const handle=center.addScaledVector(norm,bend);
    const from=a.p.clone().lerp(handle,.513).addScaledVector(norm,-1.4-.92*sin(number));
    const to=b.p.clone().lerp(handle,.57).addScaledVector(norm,1.419+.75*cos(number));
    const row=runner([flat(a.p),flat(from),flat(handle),flat(to),flat(b.p)],w,w*.768,8,a.p.y,b.p.y);
    return cord(row,bright?5:6,bright);
  }
  const nets=[];
  for(let i=0;i<8;i++) {
    const a=roots[i], b=roots[(i+1)%8];
    const inner=link(a[2+(i%3)],b[4],3.088*cos(i*5.89),1.064+.256*sin(i*7));
    const outer=link(a[7+i%3],b[6+(i+1)%3],i===1?-4.08:4.67+2.96*sin(i*4.62),.548,true);
    if(i!==4) link(inner[4],outer[2+i%3],2.48*sin(i*1.43),.634,i%2===0);
    nets.push(outer);
  }
  function fork(source,theta,len,width,sweep,rows=6,lift=.55) {
    const p=source.p;
    const nodes=[flat(p)];
    let x=0,z=0;
    for(let k=0;k<4;k++) {
      const a=theta+sweep*(k/3)+.16*sin(k*5.4+number);
      x+=.25*len*cos(a); z+=.25*len*sin(a);
      nodes.push(point(p,x,z));
    }
    return cord(runner(nodes,width,.095,rows,p.y,null,lift),width>.79?6:width>.584?5:4,width<.87);
  }
  for(let i=0;i<8;i++) {
    const ray=roots[i],yaw=Math.atan2(ray[12].p.z,ray[12].p.x);
    for(const side of [-1,1]) {
      const start=ray[side<0 ? 9+(i%2) : 11];
      const len=14.73+3.13*sin(i*4.53+side);
      const a=fork(start,yaw+side*1.18,len,start.r*.843,-side*.851,7,.86+i%3);
      const b=fork(a[3],yaw+side*1.54,len*.648,.517,-side*.673,5,.86);
      if((i+side)%3) fork(a[5],yaw-side*.19,len*.475,.371,-side*.154,4,1.18);
      if(side<0) {
        const q=fork(ray[12],yaw-.722,8.9+i%3,.573,.68,5,.35);
        if(i%2) bead(q[4],.471,false,5);
      } else if(i%2) link(nets[(i+7)%8][4],a[3],1.39,.42,true);
      if(i%2 || side===1) bead(b[3],.589+.114*cos(i),false,5);
    }
    if(i%3!==2) fork(nets[i][3],yaw-.267,11.6+sin(3.34*i),.578,-.75,6,1.6);
  }

  // A lifted net of hyphae growing towards the light. Each knot shares a
  // station and wind weight with its stem, including the pendant exudate.
  function hair(path,startR,tipR,startWind,weight,steps,bright) {
    const spline=new THREE.CatmullRomCurve3(path);
    const strand=Array.from({length:steps+1},(_,i)=>{
      const f=i/steps, p=spline.getPoint(f);
      const r=lerp(tipR,startR,(1-f)**1.44)*(1+.111*sin(9*f)*sin(PI*f));
      return branch(p,r,lerp(startWind,weight,f**1.27));
    });
    return cord(strand,bright?5:6,bright,false);
  }
  function tuft(start,height,count,angle,warm) {
    const {p}=start;
    for(let i=0;i<count;i++) {
      const t=i/count, theta=angle+i*2.39996;
      const out=V(cos(theta),0,sin(theta)), side=V(-out.z,0,out.x);
      const orbit=(.12+.45*t)*height;
      const h=height*(1-.502*t+.08*sin(i*23.63));
      const atlas=(u,v,q)=>p.clone().addScaledVector(out,orbit*u)
        .addScaledVector(up,h*v).addScaledVector(side,q*height);
      const base=atlas(.129,.006,0);
      const end=atlas(1,1,.045);
      const reach=clamp(.259+h*.036);
      const size=.634+.051*h;
      const strand=hair([base,atlas(.24,.325,.052),atlas(.714,.61,.115),
        atlas(.952,.816,.092),end],size,.371*size,start.w,reach,9,false);
      const sweet=(i+(warm?1:0))%4===0;
      bead(strand[9],size*(i===0?1.371:1.085),sweet,9,1.087);
      const split=strand[4+i%2];
      const distal=split.p.clone().addScaledVector(out,.174*h).addScaledVector(side,.187*h)
        .addScaledVector(up,.267*h);
      const neck=split.p.clone().lerp(distal,.491).addScaledVector(side,.413).addScaledVector(up,.938);
      const branchlet=hair([split.p,neck,distal],size*.483,.183,split.w,reach*.861,5,true);
      bead(branchlet[5],size*.694,false,7);
      if(i%2===0) bead(strand[7],size*.591,!sweet,6);
    }
  }
  tuft(roots[0][0],20.4,6,3.42,false);
  tuft(roots[0][6],11.7,4,-.73,true);
  tuft(roots[4][6],8.33,3,1.78,false);
  tuft(roots[2][8],7.46,2,1.01,true);
  for(const [stem,station,r] of [[0,3,1.53],[1,7,1.24],[2,5,1.42],[3,7,1.53],
    [4,10,1.174],[5,6,1.345],[6,7,1.287],[7,11,.979],[2,11,.737]]) {
    const run=roots[stem];
    const a=run[station];
    const p=a.p.clone().addScaledVector(up,.61*a.r);
    bead(branch(p,r,0),r,stem%4===1,7,.813);
    const offset=run[station+1].p.clone().sub(a.p).normalize();
    const q=p.clone().addScaledVector(offset,1.439*r).addScaledVector(up,-r*.322);
    bead(branch(q,r,0),r*.591,false,6,.922);
  }
  // Thin luminous cords run over the wider rhizomorphs, slipping across
  // the surface and dividing into secondary anastomosing loops.
  for(let i=0;i<8;i++) {
    const a=roots[i], b=roots[(i+1)%8];
    const ridge=a.slice(1,12).map(({p,r,w},j)=>{
      const delta=a[j+2].p.clone().sub(a[j].p);
      const side=V(-delta.z,0,delta.x).normalize();
      const bend=sin(i*3.47+j*1.149);
      const c=p.clone().addScaledVector(up,r*(.67-.073*bend*bend))
        .addScaledVector(side,.328*bend*r);
      return branch(c,.154+.085*r,w);
    });
    cord(ridge,4,true,false,true);
    const a1=a[5+i%3], b1=b[8-i%2];
    const middle=a1.p.clone().lerp(b1.p,.56);
    const tangent=V(-middle.z,0,middle.x).normalize();
    middle.multiplyScalar(.824+.109*sin(i*4.81));
    const path=runner([flat(a1.p),flat(middle),flat(nets[i][5].p)],.263,.213,8,a1.p.y,nets[i][5].p.y);
    cord(path,4,true);
    if(i%3) {
      const p=nets[i][2];
      const q=middle.clone().addScaledVector(tangent,-3.81);
      cord(runner([flat(p.p),flat(q),flat(b1.p)],.226,.231,8,p.p.y,b1.p.y),4,true);
    }
  }
  for(const i of [0,2,4,6]) {
    const base=roots[i][1];
    const p=base.p.clone().addScaledVector(up,base.r*.563);
    const out=V(-p.z,0,p.x).normalize();
    bead(branch(p,1.082),1.082,false,7,.94);
    bead(branch(p.clone().addScaledVector(out,.994).addScaledVector(up,.156),.712),
      .712,i===4,6,.98);
    bead(branch(p.clone().addScaledVector(out,-.82).addScaledVector(up,.52),.524),.524,false,5);
  }
  bead(branch(V(.28,2.65,1.81),1.42),1.42,false,8,1.088);
  bead(branch(V(-.71,3.387,2.37),.712),.712,true,6);
  root.add(cortex.mesh(),silk.mesh(),dew.mesh(),gold.mesh());
  return root;
}
