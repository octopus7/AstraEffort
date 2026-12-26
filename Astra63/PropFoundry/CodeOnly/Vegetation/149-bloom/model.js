import * as THREE from 'three';

// A single rooted tuft, with the crown at y=0. Scatter at 0.28–0.42 m intervals.
export const view = [.39, .24, 1];
const { sin, cos, PI } = Math;
const V = (x, y, z) => new THREE.Vector3(x,y,z);
const radial = a => V(cos(a),0,sin(a));
const up = V(0,1,0);
const tint = hex => new THREE.Color(hex);

function patch() {
  const positions = [], colors = [], uv = [], idx = [];
  function point(p, color, u, v) {
    positions.push(p.x,p.y,p.z);
    colors.push(color.r,color.g,color.b);
    uv.push(u,v);
    return positions.length/3-1;
  }
  function face(a,b,c) { idx.push(a,b,c); }
  function bridge(a,b,n) {
    for (let i=0;i<n;++i) {
      const j=(i+1)%n;
      face(a+i,a+j,b+i);
      face(b+i,a+j,b+j);
    }
  }
  function finish(group,name,roughness,twoSided=false) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      vertexColors:true,roughness,side:twoSided ? THREE.DoubleSide : THREE.FrontSide
    });
    mat.name = name;
    const object = new THREE.Mesh(geo,mat);
    object.name = name;
    group.add(object);
  }
  return {point,face,bridge,finish};
}

export function createProp() {
  const root = new THREE.Group();
  root.name = '라벤더 다발';
  const leaves = patch(), stems = patch(), blooms = patch();
  let seed = 149;
  const rand = () => ((seed = Math.imul(1664525,seed) + 1013904223 >>> 0) / 4294967296);

  // Linear, silvery leaves. The folded middle catches light like a raised vein.
  function leaf(base,angle,length,width,rise,bend) {
    const axis = radial(angle), side = radial(angle+PI/2);
    const cool = rand(), twist=(rand()-.5)*1.25;
    const shadow = tint(0x235347).lerp(tint(0x577134),cool);
    const tip = tint(0x71ad88).lerp(tint(0xabc373),cool);
    const start = leaves.point(base,shadow.clone().multiplyScalar(.51),.5,0);
    for (let r=0;r<3;++r) {
      const t = [.28,.56,.81][r];
      const center = base.clone().addScaledVector(axis,length*t*(.76+.24*t))
        .addScaledVector(up,length*(rise*t+bend*t*(1-t)));
      const half = width*[.88,1,.694][r];
      const color = shadow.clone().lerp(tip,t*.82);
      for (let i=-1;i<=1;++i) {
        const p = center.clone().addScaledVector(side,i*half)
          .addScaledVector(up,half*(i ? twist*i*t : .43));
        leaves.point(p,color.clone().multiplyScalar(i ? (i>0?.88:.73) : 1.15),(i+1)*.5,t);
      }
    }
    const end = leaves.point(base.clone().addScaledVector(axis,length)
      .addScaledVector(up,length*rise),tip,.5,1);
    for (let k=1;k<=2;++k) {
      leaves.face(start,start+k+1,start+k);
      for (let j=0;j<6;j+=3) {
        leaves.face(start+k+j,start+k+j+1,start+k+j+3);
        leaves.face(start+k+j+3,start+k+j+1,start+k+j+4);
      }
      leaves.face(start+k+6,start+k+7,end);
    }
  }

  // Each calyx is lifted off axis, with a scalloped crown and an open floret
  // on the older whorls. The topmost buds remain tightly furled.
  function bud(center,axis,out,s,height,tone,open) {
    const side = axis.clone().cross(out);
    const foot = center.clone().addScaledVector(axis,-.003*s);
    const body = center.clone().addScaledVector(out,.0085*s).addScaledVector(axis,.012*s);
    const tip = body.clone().addScaledVector(out,.002*s).addScaledVector(axis,.0105*s);
    const baseColor = tint(0x341957).lerp(tint(0x503478),height);
    const midColor = tint(0x5031a8).lerp(tint(0xaf58db),tone);
    const topColor = tint(0x9679f0).lerp(tint(0xe799fb),height*.29+tone*.6);
    const bottom = blooms.point(foot,baseColor,.5,0);
    for (let i=0;i<5;i++) {
      const a = i*PI*.4;
      const p = body.clone().addScaledVector(side,sin(a)*.0074*s)
        .addScaledVector(out,cos(a)*.0058*s).addScaledVector(axis,-cos(a)*.0031*s);
      blooms.point(p,midColor.clone().multiplyScalar(i===2 || i===3 ? .63 : 1),i/4,.54);
    }
    const end = blooms.point(tip,topColor,.5,1);
    for (let i=0;i<5;i++) {
      const a = bottom+i+1, b=bottom+(i+1)%5+1;
      blooms.face(bottom,b,a);
      blooms.face(a,b,end);
    }
    if (!open) return;
    for (const d of [-1,1]) {
      const crest = tip.clone().addScaledVector(out,.007*s)
        .addScaledVector(side,d*.0042*s).addScaledVector(axis,-.0023*s);
      const p = blooms.point(crest,topColor.clone().multiplyScalar(1.14),.5+.2*d,.95);
      const q = d<0 ? bottom+5 : bottom+2;
      if (d<0) {
        blooms.face(q,bottom+1,p);
        blooms.face(q,p,end);
      } else {
        blooms.face(bottom+1,q,p);
        blooms.face(p,q,end);
      }
    }
  }

  for (let i=0;i<14;++i) {
    const angle=2.39996*i+.17*rand();
    const radius=Math.sqrt((i+.2)/14), spread=.2*radius;
    const h=.531-.15*radius+.071*(rand()-.5);
    const outward=radial(angle), side=radial(angle+PI/2);
    const drift=.035*(rand()-.5);
    const center=t => outward.clone().multiplyScalar(spread*(.13+.47*t+.4*t*t))
      .addScaledVector(side,drift*sin(t*PI)).addScaledVector(up,h*t);
    const axis=center(1).sub(center(.76)).normalize();
    const normal=axis.clone().cross(side).normalize();
    const start=.695+.052*rand();
    const stemColor = tint(0x6e9d60).lerp(tint(0x95ae60),rand());
    let prev;
    for (const t of [0,.2,.43,.64,start,.88,1]) {
      const top = center(t);
      const r = .0032-.00157*t;
      const col = tint(0x274832).lerp(stemColor,Math.min(1,t*1.65));
      if (t>.7) col.lerp(tint(0x714a8d),.64);
      let first;
      for (let j=0;j<4;++j) {
        const a=j*PI/2;
        const id=stems.point(top.clone().addScaledVector(outward,r*cos(a))
          .addScaledVector(side,-r*sin(a)),col,j/3,t);
        if (!j) first=id;
      }
      if (prev !== undefined) stems.bridge(prev,first,4);
      prev=first;
    }
    for (let j=0;j<5;++j) {
      const t=.056+j*.118+rand()*.046;
      const len=(.099-.014*j)*(.8+.35*rand());
      const a=angle+j*PI/2+.64*rand();
      for (const d of [0,PI]) {
        leaf(center(t),a+d,len,.0094-.001*j,.38+j*.212+.53*rand(),.4+rand()*.62);
      }
    }
    const tiers = 7+i%2;
    const scale = .87+.21*rand(), hue=rand();
    for (let j=0;j<tiers;++j) {
      const t=j/(tiers-1), at=start+(.99-start)*(1-(1-t)**1.46);
      const count = j===tiers-1 ? 3 : 5;
      const size = scale*(1.04+.114*sin(PI*t)-.42*t*t);
      for (let k=0;k<count;++k) {
        const a=k*2*PI/count+j*1.72+angle;
        const out=normal.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a));
        bud(center(at+.013*rand()),axis,out,size*(.84+.32*rand()),t,
          .46*hue+.25*t+.29*rand(),j<tiers-2 && (i+j+k)%3===0);
      }
    }
  }
  for (let i=0;i<33;++i) {
    const angle=i*2.4, r=.108+rand()*.053;
    leaf(radial(angle).multiplyScalar(.018),angle+.6*(rand()-.5),r,.012,
      .18+.67*rand(),.55+rand()*.9);
  }
  stems.finish(root,'Lavender stems • sage green',.86);
  leaves.finish(root,'Silver lavender leaves • folded blade',.83,true);
  blooms.finish(root,'Lavender florets • violet to lilac',.77);
  return root;
}
