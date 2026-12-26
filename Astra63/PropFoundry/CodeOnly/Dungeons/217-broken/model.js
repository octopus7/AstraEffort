import * as THREE from 'three';

// 갈라진 주춧돌 • the square socket remains open for a 24 cm timber post.
// Both halves of the original block sit at grade.
export const view = [.54,.50,1];

const { sin, cos, abs, PI, pow, hypot } = Math;
const c = hex => new THREE.Color(hex);
const clamp = a => Math.min(1,Math.max(0,a));
const V = (x,y,z) => new THREE.Vector3(x,y,z);

class Batch {
  xyz=[]; color=[]; uv=[]; tris=[];
  vert(p,col,u=p.x,v=p.z) {
    this.color.push(col.r,col.g,col.b);
    this.uv.push(u,v);
    return this.xyz.push(p.x,p.y,p.z)/3-1;
  }
  tri(a,b,c,flip=false) {
    if (flip) this.tris.push(c,b,a);
    else this.tris.push(a,b,c);
  }
  build(parent,name,roughness=.92,double=false) {
    const g=new THREE.BufferGeometry();
    for (const [tag,values,n] of [['position',this.xyz,3],['color',this.color,3],['uv',this.uv,2]])
      g.setAttribute(tag,new THREE.Float32BufferAttribute(values,n));
    g.setIndex(this.tris);
    g.computeVertexNormals();
    const material=new THREE.MeshStandardMaterial({
      name,vertexColors:true,roughness,side: double ? THREE.DoubleSide : THREE.FrontSide
    });
    const mesh=new THREE.Mesh(g, material);
    mesh.name=name;
    parent.add(mesh);
  }
}

export function createProp() {
  const group=new THREE.Group();
  group.name='갈라진 주춧돌';
  let seed=21749;
  function r() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const range=(a,b) => a+(b-a)*r();
  const stone=new Batch(), fracture=new Batch(), carpet=new Batch(), sprigs=new Batch();

  // Radius, height, squareness, quarry colour, displacement of the shear plane.
  // No line decals. The silhouette, split and broken edges follow every fillet.
  const profile=[
    [0,0,1,'#594d43',0],
    [.668,0,1,'#625346',-.021],
    [.707,.034,1,'#6a604e',-.033],
    [.714,.103,1,'#857864',.002],
    [.705,.139,1,'#908272',-.007],
    [.669,.170,1,'#ae9e88',-.029],
    [.625,.173,1,'#92816b',-.022],
    [.606,.19,1,'#716965',-.014],
    [.604,.215,1,'#786f69',-.019],
    [.617,.235,1,'#a69887',-.005],
    [.617,.294,1,'#b0a594',.034],
    [.608,.320,1,'#b5ac98',.027],
    [.578,.342,1,'#c6b8a4',.019],
    [.537,.343,.73,'#afa18b',-.016],
    [.515,.343,.19,'#a1947d',-.008],
    [.506,.358,0,'#746957',-.013],
    [.495,.379,0,'#817767',-.017],
    [.485,.391,0,'#c3b39a',-.008],
    [.464,.403,0,'#c8bda6',.003],
    [.452,.405,0,'#a79985',-.007],
    [.444,.419,0,'#8f816e',-.014],
    [.431,.466,0,'#a89c86',.008],
    [.424,.484,0,'#b7ad98',.017],
    [.402,.499,0,'#d4c7aa',.013],
    [.349,.500,0,'#bdb096',-.008],
    [.266,.499,.08,'#b3a78d',-.041],
    [.211,.497,.36,'#bcad92',-.014],
    [.154,.496,1,'#a69b86',-.024],
    [.135,.481,1,'#867b69',-.019],
    [.132,.414,1,'#5c5549',.005],
    [.129,.370,1,'#453d36',-.02],
    [0,.370,1,'#433d36',.002]
  ];

  function half(sign) {
    const cols=[];
    // The narrow recess on each side is a second, incomplete fracture.
    const splinter = sign>0 ? .665 : 1.89;
    for(let i=0;i<=66;i++) {
      const t=PI*i/66;
      if(abs(t-splinter)>.16) cols.push({t});
    }
    for(const t of [-.031,-.017,-.008,0,.008,.017,.031]) cols.push({t:t+splinter,cut:t});
    cols.sort((a,b)=>a.t-b.t);
    const n=cols.length;
    const vertices=profile.map(([radius,h,q,color,split],j) => {
      const spoke=[];
      const near=profile[Math.max(0,j-1)], far=profile[Math.min(profile.length-1,j+1)];
      const dr=far[0]-near[0], dh=far[1]-near[1], l=hypot(dr,dh);
      const fissure=clamp((j-6)/7)*clamp((28-j)/3);
      const wander=(.073*sin(j*.64)+.042*cos(j*1.31)) * fissure;
      for(let i=0;i<n;i++) {
        const {t,cut}=cols[i];
        const edge=i===0 || i===n-1;
        const crease= cut!==undefined;
        const a=-.27+sign*(t + (crease ? wander : 0));
        const si=sin(a), co=cos(a);
        const square=pow(pow(abs(si),13)+pow(abs(co),13),-1/13);
        const angularDist=Math.min(t,PI-t);
        const shade=(.93+.085*cos(a*4+2*h)+.034*sin(a*13-h*7)+.018*sin(a*23+h*13));
        const scar=crease ? clamp(1-abs(cut)/.017)*fissure : 0;
        const bruise=Math.max(0,cos(a*5-1.73))**12 * (j>=9 && j<=13 ? .026 : .005);
        const broken=edge ? range(.006,.015) : 0;
        const chip=(broken + bruise + scar*.019 + (crease?0:range(-.0013,.0013))) * clamp(radius/.26);
        const ripple=1+.008*cos(a*8+h*3)+.007*sin(5*a+h*8)+.003*sin(a*18);
        const R=radius*(1+q*(square-1))*ripple - chip*dh/l;
        const y=h===0?0:h+chip*dr/l + radius*(.011*sin(a*5)-.009*cos(a*3+h*3));
        const raw=(split+.018*sin((co>0?1:-1)*j*.94) + (co<0?.012*cos(j):0)) * clamp(radius/.1);
        const shift=raw*clamp(1-angularDist/.68) + sign*(.012+h*.031+co*.009*radius);
        const pt=V(si*R + shift*cos(.27), y*(sign>0?1:.958), co*R+shift*sin(.27));
        const col=c(color).lerp(c('#756f68'),.07+.06*sin(a*17+h*3))
          .multiplyScalar(shade*range(.965,1.035)).multiply(new THREE.Color(.60,.68,.82));
        const stain=clamp((.35-h)*2.9)*clamp(.38+.8*cos(a*6-1)+.28*sin(a*17));
        col.lerp(c('#495035'),.54*stain);
        if(edge) col.lerp(c('#766354'),.58);
        if (crease) col.lerp(c('#3f362f'),clamp(scar*1.65));
        if (crease && abs(cut)===.017) col.multiplyScalar(1+.20*fissure);
        spoke.push({pt,col});
      }
      return spoke;
    });

    // Smooth around the turned moulding, retaining a crisp tool-cut profile.
    for(let j=0;j<profile.length-1;j++) {
      const a=[], b=[];
      for(let i=0;i<n;i++) {
        const p=vertices[j][i], q=vertices[j+1][i];
        a.push(stone.vert(p.pt,p.col,i/(n-1),j/31));
        b.push(stone.vert(q.pt,q.col,i/(n-1),(j+1)/31));
        if(i>0) {
          if(j!==0) stone.tri(a[i-1],a[i],b[i-1],sign<0);
          if(j!==profile.length-2) stone.tri(a[i],b[i],b[i-1],sign<0);
        }
      }
    }

    // Each face inside the cleft has its own rough chipped stone.
    for(const i of [0,n-1]) {
      const side=i===0?1:-1;
      const outline=vertices.map(row=>row[i].pt);
      const points=outline.map(p=>new THREE.Vector2(side*(p.z*cos(.27)-p.x*sin(.27)),p.y));
      const face=THREE.ShapeUtils.triangulateShape(points,[]);
      const ids=outline.map((p,j)=>fracture.vert(p,
        c('#39302e').lerp(c('#796b5d'),range(.07,.60)*(.4+1.1*p.y)),points[j].x,p.y));
      for(const [a,b,d] of face) fracture.tri(ids[a],ids[b],ids[d],sign*side<0);
    }
    return {vertices,n,cols};
  }
  const east=half(1), west=half(-1);

  // Rounded islands of moss and ochre lichen stain the exposed ledges.
  function cushion(p,normal,sz,color,flat) {
    const tangent=V(1,0,0);
    if(abs(tangent.dot(normal))>.86) tangent.set(0,0,1);
    const e=V().crossVectors(normal,tangent).normalize(), f=V().crossVectors(normal,e);
    const resolution=7;
    const contour=[], lip=[];
    const height=flat?.067:.29, ratio=range(.61,1.10);
    for(let i=0;i<resolution;i++) {
      const a=(i+range(-.13,.13))*2*PI/resolution;
      const dx=cos(a)*sz*range(.85,1.17), dz=sin(a)*sz*ratio;
      const pos=(s,h) => p.clone().addScaledVector(e,dx*s).addScaledVector(f,dz*s).addScaledVector(normal,sz*h);
      contour.push(carpet.vert(pos(1,-.195), color.clone().multiplyScalar(.56)));
      lip.push(carpet.vert(pos(.86,range(.38,.75)*height), color.clone().multiplyScalar(range(.88,1))));
    }
    const tip=carpet.vert(p.clone().addScaledVector(normal,height*sz),color.clone().multiplyScalar(1.13));
    for(let i=0;i<resolution;i++) {
      const k=(i+1)%resolution;
      carpet.tri(contour[i],contour[k],lip[i]);
      carpet.tri(contour[k],lip[k],lip[i]);
      carpet.tri(lip[i],lip[k],tip);
    }
  }
  function growth(part,j,angle,count,size,flat=false) {
    const {cols,n,vertices}=part;
    const idx=cols.findIndex(a=>a.t>=angle);
    for(let k=0;k<count;k++) {
      const i=Math.max(1,Math.min(n-3,idx+Math.round(range(-2.5,2.5))));
      const row=Math.max(0,j + (j===12 && r()>.52?1:0));
      const a=vertices[row][i].pt,b=vertices[row][i+1].pt,d=vertices[row+1][i].pt;
      const normal=V().crossVectors(b.clone().sub(a),d.clone().sub(a)).normalize();
      if(part===west) normal.negate();
      const v=range(.08,.80),u=range(.02,1-v);
      const p=a.clone().multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(d,v);
      const sz=size*range(.23,1.06);
      const pigment=flat ? c('#8d794f').lerp(c('#c5a268'),r()) : c('#415533').lerp(c('#849036'),r());
      if (!flat && k%2===0) {
        cushion(p,normal,sz*1.41,c('#475539').lerp(c('#6d762e'),r()),true);
      }
      cushion(p,normal,sz,pigment,flat);
    }
  }
  for(const [part,j,angle,count,size] of [
    [east,12,1.02,20,.062],[east,12,1.17,18,.049],[west,12,.46,29,.054],
    [west,12,2.59,22,.064],[east,12,2.53,16,.046],[east,23,2.47,16,.031],
    [west,23,.17,9,.019],[east,5,1.12,22,.039],[west,5,.51,14,.036],
    [east,5,2.65,18,.037],[west,5,1.59,17,.034],[east,5,.22,15,.033]
  ]) growth(part,j,angle,count,size);
  for (const [part,j,a] of [[east,9,.38],[west,9,.79],[west,9,2.35],[east,2,1.54],
      [east,9,1.95],[west,21,.67],[east,23,.38],[west,24,2.1],[east,24,1.45]])
    growth(part,j,a,12,.016,true);
  for(const [part,a] of [[west,.47],[east,1.12],[west,2.57]]) {
    const idx=part.cols.findIndex(col=>col.t>a);
    const base=part.vertices[13][idx].pt;
    for(let j=0;j<10;j++) {
      const theta=j*2.4, length=range(.035,.116), wide=range(.003,.009);
      const shade=c('#7c8c32').lerp(c('#c5ba4e'),r());
      const pos=(d,h,w) => base.clone().add(V(cos(theta)*d+sin(theta)*w,h,sin(theta)*d-cos(theta)*w));
      const left=sprigs.vert(pos(.01,-.012,-wide),c('#536639'));
      const right=sprigs.vert(pos(.01,-.012,wide),c('#536639'));
      const l=sprigs.vert(pos(.022,length*.56,-wide*.7),shade);
      const q=sprigs.vert(pos(.022,length*.56,wide*.7),shade);
      const apex=sprigs.vert(pos(.034+length*.16,length,0),shade.clone().multiplyScalar(1.22));
      sprigs.tri(left,l,right); sprigs.tri(right,l,q); sprigs.tri(l,apex,q);
    }
  }
  stone.build(group,'Limestone • worn drafted faces');
  fracture.build(group,'Shadowed stone • fresh and weathered breaks');
  carpet.build(group,'Cushion moss and ochre lichen');
  sprigs.build(group,'Grass in the ledges',.82,true);
  return group;
}
