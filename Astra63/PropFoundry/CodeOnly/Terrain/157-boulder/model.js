import * as THREE from 'three';

// 날카로운 능선 바위 — jointed slabs of blue-grey gneiss.
// Origin at the middle of the bearing surface, Y up. The long arris runs on X.
export const view = [.53,.342,1];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const C=x=>new THREE.Color(x);
const {sin,cos,abs,min,max,floor,sqrt}=Math;
const sat=v=>max(0,min(1,v));
const smooth=v=>sat(v)**2*(3-2*sat(v));

// Periodic stone grain. Folded veins are much narrower and less frequent
// than the large, cloudy bands of the parent stone.
function grain() {
  let state=910019;
  function noise(nx,ny) {
    const arr=Float32Array.from({length:nx*ny},()=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return state/4294967296-.5;
    });
    const get=(x,y)=>arr[(x+nx)%nx+(y+ny)%ny*nx];
    return (u,v)=>{
      let x=u*nx,y=v*ny;
      const i=floor(x),j=floor(y);
      x=smooth(x-i); y=smooth(y-j);
      return (1-y)*((1-x)*get(i,j)+x*get(i+1,j))+y*((1-x)*get(i,j+1)+x*get(i+1,j+1));
    };
  }
  const f=noise(5,7),g=noise(12,19),h=noise(37,48),k=noise(101,116);
  const strata=noise(6,65),mica=noise(184,217);
  const size=384,px=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const u=i/size,v=j/size;
    const a=f(u,v),b=g(u,v),c=h(u,v),d=k(u,v),e=mica(u,v);
    const lamina=strata(u,v+.048*a+.013*b+.004*c);
    const line=sat(1-abs(a+.29*b+.093*c+.022*d-.16)*41);
    const value=211+46*a+31*b+17*c+9*d+7*e+36*lamina+28*line;
    const t=4*(i+j*size);
    px[t]=min(255,value+13*a); px[t+1]=min(255,value);
    px[t+2]=min(255,value-14*a); px[t+3]=255;
  }
  const map=new THREE.DataTexture(px,size,size);
  map.name='Gneiss • folded mineral bands';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

function ordered(points,n) {
  const ctr=points.reduce((s,p)=>s.add(p),V()).divideScalar(points.length);
  const x=points[0].clone().sub(ctr).normalize(),y=n.clone().cross(x);
  const angle=p=>Math.atan2(p.clone().sub(ctr).dot(y),p.clone().sub(ctr).dot(x));
  return points.sort((a,b)=>angle(a)-angle(b));
}

function slice(faces,n,limit,bevel=false) {
  const len=n.length();
  n.divideScalar(len);limit/=len;
  const border=[],out=[];
  for(const f of faces) {
    const pts=[];
    function push(p) {
      if(!pts.some(q=>q.distanceToSquared(p)<1e-14)) pts.push(p);
    }
    f.pts.forEach((p,i)=>{
      const q=f.pts[(i+1)%f.pts.length];
      const d=p.dot(n)-limit,e=q.dot(n)-limit;
      if(d<=0) push(p);
      if((d<=0)!==(e<=0)) {
        const r=p.clone().lerp(q,d/(d-e));
        push(r);
        if(!border.some(b=>b.distanceToSquared(r)<1e-14)) border.push(r);
      }
    });
    if(pts.length>=3) out.push({...f,pts});
  }
  if(border.length>2) out.push({pts:ordered(border,n),n,bevel});
  return out;
}

function box() {
  const pts=[];
  for(const x of [-1,1]) for(const y of [0,1]) for(const z of [-1,1]) pts.push(V(x,y,z));
  return [V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)]
    .map(n=>({n,pts:ordered(pts.filter(p=>p.dot(n)===(n.y===-1?0:1)),n)}));
}

export function createProp() {
  const group=new THREE.Group();
  group.name='날카로운 능선 바위';
  const xyz=[],norm=[],colors=[],uv=[],idx=[];
  const joints=[];
  let seed=9087;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function slab(x,z,w,d,h,crest,angle,baseShade,tilt=-.28) {
    let faces=box();
    const cut=(a,b,c,d)=>{faces=slice(faces,V(a,b,c),d);};
    // Two fracture families. A long sloping ridge meets shorter cross-joints.
    cut(-1,.13,.37,1.146);
    cut(.72,.19,1,1.406);
    cut(1,.31,-.46,1.223);
    cut(-.53,-.08,-1,1.212);
    cut(-1,.45,-.21,1.208);
    cut(.31,.346,1,1.217);
    cut(-.11,.28,-1,1.161);
    const slope=.429-.316*crest;
    cut(-.55,1,.058,1-.55*crest);
    cut(slope,1,-.043,1+slope*crest);
    cut(.08,1,.54,1.03+.08*crest);
    cut(.11,1,-.437,.949+.11*crest);
    cut(.265,1,.30,1.004+.265*crest);
    cut(-.396,1,-.247,.944-.396*crest);
    cut(-.625,.47,.68,1.052);
    cut(.745,.543,.51,1.081);
    cut(.58,.49,-.58,1.009);
    for(const f of faces) {
      f.pts=f.pts.map(p=>{
        const a=p.x*w,b=p.z*d,y=p.y*h;
        return V(x+a*cos(angle)+b*sin(angle)+tilt*y,y,z+b*cos(angle)-a*sin(angle)+.044*y);
      });
      const [p,q,r]=f.pts;
      f.n=q.clone().sub(p).cross(r.clone().sub(p)).normalize();
    }
    const edges=[];
    const joint={from:xyz.length/3,planes:faces.map(f=>[f.n,f.n.dot(f.pts[0])])};
    joints.push(joint);
    for(let i=0;i<faces.length;i++) for(let j=i+1;j<faces.length;j++) {
      const a=faces[i],b=faces[j];
      const shared=a.pts.filter(p=>b.pts.some(q=>p.distanceToSquared(q)<1e-12));
      if(shared.length!==2||a.n.dot(b.n)>.925||a.n.y<-.99||b.n.y<-.99) continue;
      const n=a.n.clone().add(b.n).normalize();
      const span=shared[0].distanceTo(shared[1]);
      const wear=min(.013*sqrt(h),span*.078)*(.55+.89*rnd());
      edges.push([n,n.dot(shared[0])-wear]);
    }
    for(const [n,k] of edges) faces=slice(faces,n,k,true);
    for(const {n,pts,bevel} of faces) {
      const ctr=pts.reduce((a,p)=>a.add(p),V()).divideScalar(pts.length);
      const grade=.91+.13*rnd()+(bevel?.114:0);
      const warm=rnd()*.116;
      const palette=C(baseShade).lerp(C(0xb8b19f),warm+.15*sat(n.y));
      const projection=abs(n.z)>.54?0:abs(n.y)>.59?1:2;
      function vertex(p,edge) {
        const t=sat(p.y/1.86);
        const stratum=sin(p.x*3.94+p.y*7.3+sin(p.z*5.4)*.55)+.39*sin(13*p.x+p.z*3.4+22*p.y);
        const base=palette.clone().lerp(C(0x534f52),.48*(1-smooth(p.y*2.65)));
        base.lerp(C(0x9c7657),.17*sat(stratum-.33)*(1-t));
        base.lerp(C(0xd7d3c0),.137*sat(t+t*n.y-.54));
        const patina=sin(12*p.x+2.6*p.y+cos(p.z*5))+sin(p.y*23-p.z*11+cos(p.x*8));
        if(n.y>-.45) base.lerp(C(0x858351),.67*sat((patina-.98)*1.26)*(1-smooth(p.y*1.92)));
        base.multiplyScalar(grade*(.526+.245*sqrt(t)+.09*stratum+.099*edge));
        colors.push(base.r,base.g,base.b);
        norm.push(n.x,n.y,n.z);
        xyz.push(p.x,p.y,p.z);
        const u=projection===2?p.z:p.x;
        const v=projection===1?p.z:p.y;
        uv.push(.49*u-.22*v,.218*u+.49*v);
        return xyz.length/3-1;
      }
      // Nested face loops grade the exposed edges into the rock.
      const count=bevel||n.y<-.97?1:3;
      const centre=vertex(ctr,0);
      let prev=[];
      for(let k=1;k<=count;k++) {
        const loop=[];
        const t=count===1?1:[0,.51,.89,1][k];
        for(let i=0;i<pts.length;i++) {
          const a=pts[i],b=pts[(i+1)%pts.length];
          const steps=max(1,Math.ceil(a.distanceTo(b)/.114));
          for(let j=0;j<steps;j++) {
            const p=a.clone().lerp(b,j/steps).lerp(ctr,1-t);
            loop.push(vertex(p,k===count?1:0));
          }
        }
        for(let i=0;i<loop.length;i++) {
          const j=(i+1)%loop.length;
          if(prev.length) idx.push(prev[i],loop[i],loop[j],prev[i],loop[j],prev[j]);
          else idx.push(centre,loop[i],loop[j]);
        }
        prev=loop;
      }
    }
  }
  slab(.09,-.178,1.256,.59,2.047,-.231,.085,0x687991,-.217);
  slab(.328,.273,.85,.393,1.258,.412,-.113,0x768492,-.256);
  slab(-.652,.21,.385,.403,1.509,-.172,.34,0x616978,-.311);
  slab(1.062,.11,.436,.417,1.077,-.196,-.18,0x818184,-.23);
  slab(-.641,.507,.448,.334,.642,.302,-.21,0x7b818b,-.32);
  slab(.06,.592,.427,.268,.378,-.202,.068,0x646f83,-.32);
  slab(-.997,-.205,.339,.496,.705,-.18,.37,0x828790,-.297);
  slab(.953,-.546,.428,.35,1.572,-.111,.297,0x687b8b,-.235);
  // Joint staining and local cavity occlusion, without ground shadows.
  for(let k=0;k<joints.length;k++) {
    const last=k+1<joints.length?joints[k+1].from:xyz.length/3;
    for(let i=joints[k].from;i<last;i++) {
      const p=V().fromArray(xyz,3*i);
      let nearest=1;
      for(const joint of joints) {
        if(joint===joints[k]) continue;
        let distance=-2;
        for(const [n,d] of joint.planes) distance=max(distance,n.dot(p)-d);
        nearest=min(nearest,distance);
      }
      const light=.37+.63*smooth((nearest+.017)/.248);
      for(let j=0;j<3;j++) colors[i*3+j]*=light;
    }
  }
  const geo=new THREE.BufferGeometry();
  for(const [name,data,n] of [['position',xyz,3],['normal',norm,3],['color',colors,3],['uv',uv,2]]) {
    geo.setAttribute(name,new THREE.Float32BufferAttribute(data,n));
  }
  geo.setIndex(idx);
  geo.computeBoundingBox();
  const mid=geo.boundingBox.getCenter(V());
  geo.translate(-mid.x,0,-mid.z);
  const material=new THREE.MeshStandardMaterial({
    name:'Blue gneiss • mineral wash and weathered arrises',
    vertexColors:true,map:grain(),roughness:.86
  });
  const outcrop=new THREE.Mesh(geo,material);
  outcrop.name='Fractured ridge';
  group.add(outcrop);
  return group;
}
