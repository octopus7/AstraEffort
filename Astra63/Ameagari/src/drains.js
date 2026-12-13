import * as THREE from 'three';
import { box, cyl, mat, rand, roadX, roadYaw } from './core.js';

const tau = Math.PI*2;
const choose = (palette, rng) => palette[Math.floor(rng()*palette.length)];
function place(scene,s,x) {
  const p = new THREE.Group();
  const a = roadYaw(s);
  p.rotation.y = a;
  p.position.set(roadX(s)+Math.cos(a)*x, 0, -s-Math.sin(a)*x);
  scene.add(p);
  return p;
}

// A cast iron plate with seigaiha waves around a cherry blossom. The height
// stamp doubles as a wear mask: rain polishes exposed edges, recesses oxidize.
function foundry() {
  const n = 768;
  const stamp = document.createElement('canvas');
  stamp.width = stamp.height = n;
  const c = stamp.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#303030';
  c.fillRect(0,0,n,n);
  c.translate(n/2,n/2);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  function circle(x,y,r,color,width=0) {
    c.beginPath();
    c.arc(x,y,r,0,tau);
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  c.save();
  c.beginPath();
  c.arc(0,0,332,0,tau);
  c.clip();
  for (let j=-7; j<=8;j++) {
    const y=j*57;
    for (let i=-4; i<=4; i++) {
      const x = i*114+(j%2)*57;
      circle(x,y,57,'#282828');
      for(let r=16;r<57;r+=18) {
        c.beginPath();
        c.arc(x,y,r,Math.PI,tau);
        c.strokeStyle = '#bebebe';
        c.lineWidth = 8;
        c.stroke();
      }
    }
  }
  c.restore();
  for(let j=0;j<60;j++) {
    c.rotate(tau/60);
    c.fillStyle = '#bebebe';
    c.fillRect(-10,340,20,21);
  }
  circle(0,0,369,'#c7c7c7',6);
  circle(0,0,331,'#dedede',9);
  circle(0,0,197,'#252525');
  circle(0,0,188,'#bdbdbd',11);
  for(let j=0;j<5;j++) {
    c.rotate(tau/5);
    c.beginPath();
    c.moveTo(0,-18);
    c.bezierCurveTo(-33,-26,-109,-112,-26,-165);
    c.lineTo(0,-140);
    c.lineTo(26,-165);
    c.bezierCurveTo(109,-112,33,-26,0,-18);
    c.closePath();
    c.strokeStyle = '#d0d0d0';
    c.lineWidth = 12;
    c.stroke();
    c.fillStyle = '#686868';
    c.fill();
    for (const s of [-1,0,1]) {
      c.beginPath();
      c.moveTo(0,-27);
      c.lineTo(s*19,s===0?-102:-73);
      c.strokeStyle = '#a7a7a7';
      c.lineWidth = 5;
      c.stroke();
      circle(s*19,s===0?-105:-76,7,'#e3e3e3');
    }
    circle(0,-183,10,'#d7d7d7');
  }
  circle(0,0,32,'#c9c9c9');
  circle(0,0,18,'#393939');
  c.fillStyle = '#323232';
  c.fillRect(-101,208,202,89);
  c.lineWidth = 6;
  c.strokeStyle = '#bfbfbf';
  c.strokeRect(-98,211,196,83);
  c.textAlign = 'center';
  c.fillStyle = '#e7e7e7';
  c.font = 'bold 66px "Yu Gothic", "MS Gothic", sans-serif';
  c.fillText('雨 水',0,277,174);
  for(const s of [-1,1]) {
    circle(s*276,0,42,'#2f2f2f');
    circle(s*276,0,38,'#d3d3d3',8);
    c.fillStyle='#000';
    c.fillRect(s*276-11,-24,22,48);
  }

  const rng=rand(379101);
  const raw=c.getImageData(0,0,n,n).data;
  const albedo=new Uint8Array(n*n*4);
  const normal=new Uint8Array(n*n*4);
  const wet=new Uint8Array(n*n*4);
  function pixels(array,srgb=false) {
    const t=new THREE.DataTexture(array,n,n);
    if(srgb) t.colorSpace=THREE.SRGBColorSpace;
    t.flipY=true;
    t.generateMipmaps=true;
    t.minFilter=THREE.LinearMipmapLinearFilter;
    t.magFilter=THREE.LinearFilter;
    t.anisotropy=8;
    t.needsUpdate=true;
    return t;
  }
  const at = (x,y) => raw[((x+n)%n+((y+n)%n)*n)*4]/255;
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const i=(x+y*n)*4;
    const val = at(x,y);
    const grain = rng()-.5;
    const shade = 39+val*73+grain*22;
    albedo[i]=shade+6;
    albedo[i+1]=shade+2;
    albedo[i+2]=shade;
    const dx = 1.03*(at(x-2,y)-at(x+2,y))+.54*(at(x-1,y)-at(x+1,y))+.25*grain;
    const dy = 1.03*(at(x,y+2)-at(x,y-2))+.54*(at(x,y+1)-at(x,y-1))+.22*(rng()-.5);
    const l = 127.4/Math.hypot(dx,dy,1);
    normal[i]=127.5+dx*l;
    normal[i+1]=127.5+dy*l;
    normal[i+2]=127.5+l;
    wet[i+1]=135-val*98+grain*15;
    albedo[i+3]=normal[i+3]=wet[i+3]=255;
  }
  return new THREE.MeshStandardMaterial({
    map:pixels(albedo,true), normalMap:pixels(normal), roughnessMap:pixels(wet),
    roughness:1,metalness:.72,
  });
}

function covers(scene,a) {
  const m = foundry();
  const face = new THREE.CircleGeometry(.266,72);
  face.rotateX(-Math.PI/2);
  for(const [s,x] of [[3.8,-1.15],[14.4,.6],[-8.71,.91],[-19.26,-1.23],[24.2,-.46],[37,1.06],[48,-.83],[59,.9]]) {
    const p = place(scene,s,x);
    p.rotation.y += Math.sin(s)*.17;
    cyl(p,a.rust,0,-.006,0,.323,.327,.014,66);
    cyl(p,a.iron,0,-.005,0,.292,.296,.017,72);
    cyl(p,a.dark,0,-.008,0,.277,.278,.024,72);
    cyl(p,a.iron,0,-.007,0,.269,.271,.023,72);
    const lid = new THREE.Mesh(face,m);
    lid.position.y=.005;
    p.add(lid);
    for (const sign of [-1,1]) {
      box(p,a.dark,sign*.191,.0052,0,.016,.001,.031);
    }
  }
}

// Analytic profile around the U. Joining consecutive cross-sections directly
// avoids cracks in the narrow bends at either end of the residential street.
function channel(scene,a,side,sections) {
  const profile = [
    [1.974,-.042],[1.974,.001],[1.981,.005],[2.006,.005],
    [2.009,-.072],[2.055,-.072],[2.058,-.223],
    [2.301,-.223],[2.303,-.072],[2.351,-.072],[2.355,.005],
    [2.383,.005],[2.39,.002],[2.4,.002],[2.406,.006],[2.93,.006],
  ];
  for(const [start,end,material] of [[0,4,a.edge],[4,9,a.well],[9,12,a.edge],[12,13,a.grout],[13,15,a.path]]) {
    const positions=[],uv=[],indices=[];
    const stride=end-start+1;
    let length=0,prev=0;
    for(const s of sections) {
      const angle=roadYaw(s);
      const x=roadX(s);
      if(positions.length) length+=(s-prev)/Math.cos(angle);
      prev=s;
      for(let j=start;j<=end;j++) {
        const i=positions.length/3;
        const [offset,h] = profile[j];
        positions.push(x+side*offset*Math.cos(angle),h,-s-side*offset*Math.sin(angle));
        uv.push(offset+h,length);
        if(j>start && i>=stride) {
          const A = i-stride-1, B=i-stride, C=i-1, D=i;
          if(side>0) indices.push(A,B,C,B,D,C);
          else indices.push(A,C,B,B,C,D);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    scene.add(new THREE.Mesh(geo,material));
  }
}

// The two half-notches of neighboring lids form a real through-hole. Give
// even the 4 mm chamfer its own face normal so the sky picks out wet edges.
function slab(p,material,length,rng) {
  const h = length*.5-.003;
  const y = .006+rng()*.004;
  const path = [
    [-.17,-h], [-.17,h], [-.061,h], [-.048,h-.018], [.048,h-.018], [.061,h],
    [.17,h], [.17,-h], [.061,-h], [.048,-h+.018], [-.048,-h+.018], [-.061,-h],
  ];
  const bevel = .0035;
  const pos=[],uv=[],indices=[];
  function vert(x,j,z,u,v) {
    pos.push(x,j,z);
    uv.push(u,v);
  }
  function top(x,z) {
    return [x-Math.sign(x)*bevel, y, z-Math.sign(z)*bevel, x,z];
  }
  vert(0,y,0,0,0);
  for(const [x,z] of path) vert(...top(x,z));
  for(let i=0;i<path.length;i++) {
    const n = (i+1)%path.length;
    indices.push(0,i+1,n+1);
    const [x,z]=path[i];
    const [xx,zz]=path[n];
    const k = pos.length/3;
    vert(...top(x,z));
    vert(x,y-bevel,z,x,z);
    vert(xx,y-bevel,zz,xx,zz);
    vert(...top(xx,zz));
    indices.push(k,k+1,k+2,k,k+2,k+3);
    const dist = Math.hypot(xx-x,zz-z);
    vert(x,y-bevel,z,0,.078);
    vert(x,-.071,z,0,0);
    vert(xx,-.071,zz,dist,0);
    vert(xx,y-bevel,zz,dist,.078);
    indices.push(k+4,k+5,k+6,k+4,k+6,k+7);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  p.add(new THREE.Mesh(geo,material));
}

function grate(p,a,length) {
  const half = length/2-.006;
  for (const s of [-1,1]) {
    box(p,a.iron,s*.158,-.018,0,.021,.053,length-.009);
    box(p,a.galvanized,0,-.019,s*(half-.006),.296,.053,.012);
    box(p,a.rust,s*.138,-.051,0,.045,.036,length-.014);
  }
  for(let i=-1;i<=1;i++) box(p,a.iron,i*.089,-.021,0,.007,.048,length-.012);
  const n = Math.round((length-.026)/.031);
  for(let j=1;j<n;j++) box(p,a.galvanized,0,-.011,(j/n-.5)*(length-.026),.299,.04,.0085);
}

// Moss clusters grow out from a crack onto the adjacent concrete apron.
function moss(p,a,rng,side,length) {
  const start=(rng()-.5)*length*.47;
  const size=.063+rng()*.23;
  const pos=[],uv=[],indices=[];
  const count=10;
  for(let j=0;j<=count;j++) {
    const z=start+(j/count-.5)*size;
    const width=.006+.027*rng()*Math.sin(Math.PI*j/count);
    for(const x of [.212-rng()*.005,.214+width]) {
      pos.push(side*x,(x<.213?.001:.0065)+rng()*.0015,z);
      uv.push(x,z);
    }
    if(j===count) break;
    const k=j*2;
    if(side>0) indices.push(k,k+2,k+1,k+1,k+2,k+3);
    else indices.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  p.add(new THREE.Mesh(geo,a.moss));
}

function weeds(p,a,x,z,rng) {
  const length = .034+rng()*.108;
  const pos=[],uv=[],ix=[];
  const num = Math.floor(4+rng()*10);
  for(let k=0;k<num;k++) {
    const angle=rng()*tau;
    const h=length*(.38+rng()*.76);
    const w=.002+rng()*.006;
    const spread=h*(.18+rng()*.89);
    const px=Math.cos(angle), pz=Math.sin(angle);
    const i=pos.length/3;
    const base = rng()*.018;
    for(const [r,y,offset] of [[0,0,-w*.2],[0,0,w*.2],[spread*.42,h*.6,-w],[spread*.42,h*.6,w],[spread,h,0]]) {
      pos.push(x+px*(r+base)-pz*offset,.001+y,z+pz*(r+base)+px*offset);
      uv.push(offset,y);
    }
    ix.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(ix);
  geo.computeVertexNormals();
  p.add(new THREE.Mesh(geo,choose(a.reeds,rng)));
}

function scatter(p,a,rng,side,length) {
  const outer = rng() < .74;
  const base = side * (outer ? .215 : -.185);
  const z = (rng()-.5)*length;
  const total = rng() < .48 ? 4 : 12;
  for(let j=0;j<total;j++) {
    const r=.0025+.009*rng();
    // Keep the bearing point on the solid concrete apron or inner lip,
    // clear of the slots and the storm drain's recessed ledges.
    const x=side*(outer ? .231+rng()*.062 : -.193+rng()*.015);
    const y=outer ? .006 : .005;
    const v=THREE.MathUtils.clamp(z+(rng()-.5)*.179,-length/2+.016,length/2-.016);
    const material=choose(a.shingle,rng);
    const pebble=new THREE.Mesh(a.grit,material);
    pebble.scale.set(r*1.19,r*.57,r*.88);
    pebble.position.set(x,y,v);
    pebble.rotation.y=tau*rng();
    p.add(pebble);
  }
  if (rng() < .42) weeds(p,a,base,z,rng);
}

export function buildDrains(scene) {
  const a = {
    edge:mat('concrete',0x989487,.79),
    path:mat('concrete',0x847f73,.84),
    grout:mat('concrete',0x514e43,.87),
    well:mat('concrete',0x252728,.95),
    dark:mat('plain',0x121411,.91),
    moss:mat('stone',0x454e2b,.84),
    galvanized:mat('metal',0xb1aca2,.41,.7),
    rust:mat('metal',0x564d3c,.57,.51),
    iron:mat('metal',0x66676a,.32,.64),
    grit:new THREE.OctahedronGeometry(1,0),
    reeds:[0x6c772f,0x70853e,0x3c5434,0x55622e].map(color=>new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide})),
    shingle:[0x524d47,0x916f46,0x504934,0x433f3a,0x4f5337].map(color=>mat('plain',color,.79)),
    covers:[0xa59d90,0x978f7d,0x9f988d,0x888479,0x878379,0xa19c90].map(color=>mat('concrete',color,.74)),
  };
  a.grit.setIndex(Array.from({length:a.grit.attributes.position.count},(_,i)=>i));
  covers(scene,a);
  for(const side of [-1,1]) {
    const rng=rand(28775+side);
    const growth=rand(17343+side);
    const sections=[-28];
    let s=-28;
    const at = (s) => {
      const angle=roadYaw(s);
      return new THREE.Vector2(roadX(s)+side*2.18*Math.cos(angle),-s-side*2.18*Math.sin(angle));
    };
    let next = side<0?6:9;
    while(s<66) {
      const start=at(s);
      const ds=.602/at(s+.1).distanceTo(start)*.1;
      const end = s+ds*1.48>66 ? 66 : s+ds;
      sections.push(end);
      const length=at(end).distanceTo(start);
      const p=place(scene,(s+end)/2,side*2.18);
      if (--next===0) {
        grate(p,a,length);
        next=10+Math.floor(5*rng());
      } else {
        slab(p,choose(a.covers,rng),length,rng);
        if(rng()<.65) scatter(p,a,rng,side,length);
      }
      if(sections.length%2===0) {
        box(p,a.grout,side*.489,.0051,-length/2,.545,.003,.009);
        if(rng()<.21) weeds(p,a,side*(.315+.085*rng()),-length/2,rng);
      }
      if(growth()<.32) moss(p,a,growth,side,length);
      s=end;
    }
    channel(scene,a,side,sections);
  }
}
