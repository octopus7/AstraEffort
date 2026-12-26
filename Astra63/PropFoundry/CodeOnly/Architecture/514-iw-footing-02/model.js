import * as THREE from 'three';

function randomStream(seed) {
  return () => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}

// Periodic grain at three scales. Each planar projection covers 0.72 m.
function mineralGrain(seed) {
  if(typeof document==='undefined') return null;
  const rand=randomStream(seed);
  const size=256,canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d'), data=ctx.createImageData(size,size);
  function field(n) {
    const v=Array.from({length:n*n},()=>rand()-.5);
    const sample=(x,y)=>v[(x%n)+n*(y%n)];
    return (u,v)=>{
      const x=u*n,y=v*n, a=Math.floor(x),b=Math.floor(y);
      const f=x-a,g=y-b;
      const top=sample(a,b)*(1-f)+sample(a+1,b)*f;
      const low=sample(a,b+1)*(1-f)+sample(a+1,b+1)*f;
      return top*(1-g)+low*g;
    };
  }
  const patch=field(4),vein=field(17),chip=field(67);
  for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
    const u=x/size,v=y/size, i=(y*size+x)*4;
    const p=patch(u,v),q=vein(u,v),r=chip(u,v),salt=rand();
    const value=238+p*17+q*11+r*23+(rand()-.5)*14+(salt<.024?-46:salt>.934?19:0);
    data.data.set([value+p*7,value,value-p*13,255],i);
  }
  ctx.putImageData(data,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Quarried stone | mineral flecks';
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}

function sculpt(name) {
  const group=new THREE.Group();
  group.name=name;
  const layers=new Map();
  function material(name,color,roughness=.86,metalness=0,map=null) {
    const m=new THREE.MeshStandardMaterial({name,color,roughness,metalness,map,vertexColors:true});
    layers.set(m,{position:[],normal:[],uv:[],color:[]});
    return m;
  }
  const a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3();
  function triangle(mat,p,q,r,facing,tint=1) {
    const layer=layers.get(mat);
    a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
    b.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);
    n.crossVectors(a,b);
    if(n.lengthSq()<1e-18) return;
    n.normalize();
    if(n.x*facing[0]+n.y*facing[1]+n.z*facing[2]<0) {
      [q,r]=[r,q];
      n.negate();
    }
    const dx=Math.abs(n.x),dy=Math.abs(n.y),dz=Math.abs(n.z);
    const onX=dx>=dy&&dx>=dz;
    const u=onX?2:0, v=!onX&&dy>=dz?2:1;
    for(const point of [p,q,r]) {
      layer.position.push(...point);
      layer.normal.push(n.x,n.y,n.z);
      layer.uv.push(point[u]/.72,point[v]/.72);
      layer.color.push(tint,tint,tint);
    }
  }
  function quad(mat,a,b,c,d,normal,tint=1) {
    triangle(mat,a,b,c,normal,tint);
    triangle(mat,a,c,d,normal,tint);
  }
  function done() {
    for(const [m,attributes] of layers) {
      if(!attributes.position.length) continue;
      const g=new THREE.BufferGeometry();
      for(const [key,values] of Object.entries(attributes))
        g.setAttribute(key,new THREE.Float32BufferAttribute(values,key==='uv'?2:3));
      const mesh=new THREE.Mesh(g,m);
      mesh.name=m.name;
      group.add(mesh);
    }
    return group;
  }
  return {material,triangle,quad,done};
}

// Outside strip footing. Pivot at the intersection of the two wall axes.
// Mate the 600 mm wide arms at x = -2 and z = -2. Top 0, bottom -0.6 m.
// Both exposed elevations face the street (+X and +Z).
export const view=[.855,.918,1];

export function createProp() {
  const {material,triangle,quad,done}=sculpt('Outside granite footing corner');
  const granite=mineralGrain(9081), random=randomStream(6397);
  const stone=material('Warm granite | split ashlar',0x998f80,.88,0,granite);
  const cap=material('Warm granite | dressed bearing course',0x998f80,.79,0,granite);
  const bed=material('Recessed lime mortar',0xcaba9f,.95,0,granite);
  const signs=[-1,1];

  // One cut block. Profiled faces lie inside the 600 mm module even where
  // a piece of the rough split face is left proud of the chisel margin.
  function block(low,high,type,exposed=[]) {
    const midpoint=low.map((a,i)=>(a+high[i])/2);
    const half=low.map((a,i)=>(high[i]-a)/2);
    const mortar=type===bed, dressed=type===cap;
    const bevel=mortar ? 0 : dressed ? .013 : .0085;
    const atGrade=low[1]<-.5;
    const shade=mortar ? .97 : (dressed ? 1.025 : atGrade ? .602 : .766)+random()*(dressed?.162:.252);
    const corner=(s,axis)=>s.map((sign,i)=>midpoint[i]+sign*(half[i]-(i===axis?0:bevel)));
    const on=(i,s)=>[0,1,2].map(j=>i===j?s:0);
    for(let axis=0;axis<3;axis++) {
      const u=axis===0?2:0,v=axis===1?2:1;
      const w=half[u]-bevel,h=half[v]-bevel;
      for(const side of signs) {
        const point=(x,y,d=0)=>{
          const p=midpoint.slice();
          p[u]+=x; p[v]+=y; p[axis]+=side*(half[axis]+d);
          return p;
        };
        const normal=on(axis,side);
        const street=exposed.some(([a,s])=>a===axis&&s===side);
        if(!street||mortar) {
          quad(type,point(-w,-h),point(w,-h),point(w,h),point(-w,h),normal,shade);
          continue;
        }
        // Concentric, lightly irregular arrises around a flatter rock face.
        // Keeping the point count identical avoids cracks between the rings.
        const nx=Math.ceil(w/.047),ny=3, perimeter=[];
        for(let j=0;j<nx;j++) perimeter.push([-1+j*2/nx,-1]);
        for(let j=0;j<ny;j++) perimeter.push([1,-1+j*2/ny]);
        for(let j=0;j<nx;j++) perimeter.push([1-j*2/nx,1]);
        for(let j=0;j<ny;j++) perimeter.push([-1,1-j*2/ny]);
        function loop(margin,drift,depth,variation) {
          return perimeter.map(([s,t])=>{
            const jitter=margin+drift*(random()-.5);
            return point(s*(w-jitter),t*(h-jitter),depth+variation*random());
          });
        }
        function connect(a,b,factor,scatter) {
          for(let i=0;i<a.length;i++) {
            const j=(i+1)%a.length;
            const k=shade*(factor+scatter*(random()-.5));
            triangle(type,a[i],a[j],b[j],normal,k);
            triangle(type,b[j],b[i],a[i],normal,k*(.992+.016*random()));
          }
        }
        const outside=loop(0,0,0,0);
        if(dressed) {
          const fillet=loop(.009,.006,0,-.0015);
          connect(outside,fillet,.964,.068);
          const centre=point(0,0,-.0008);
          for(let i=0;i<fillet.length;i++)
            triangle(type,fillet[i],fillet[(i+1)%fillet.length],centre,normal,shade);
        } else {
          const edge=loop(.013,.012,0,.0012);
          const fracture=loop(.029,.015,.003,.008);
          const ridge=loop(.047,.015,.015,.005);
          connect(outside,edge,.955,.081);
          connect(edge,fracture,1.017,.129);
          connect(fracture,ridge,.996,.105);
          // A long chisel pass down the centre leaves small planar facets.
          const spine=Array.from({length:nx+1},(_,i)=>
            point((2*i/nx-1)*(w-.066),(random()-.5)*.021,.018+.003*random()));
          for(let i=0;i<nx;i++) {
            const last=2*nx+ny-i;
            quad(type,ridge[i],ridge[i+1],spine[i+1],spine[i],normal,shade*(.969+.052*random()));
            quad(type,ridge[last],ridge[last-1],spine[i+1],spine[i],normal,shade*(.969+.052*random()));
          }
          for(let i=0;i<ny;i++) {
            const k=2*nx+ny+i;
            triangle(type,ridge[nx+i],ridge[nx+i+1],spine[nx],normal,shade);
            triangle(type,ridge[k],ridge[(k+1)%ridge.length],spine[0],normal,shade);
          }
        }
      }
      if(mortar) continue;
      const j=(axis+1)%3,k=(axis+2)%3;
      for(const a of signs) for(const b of signs) {
        const s=[0,0,0]; s[axis]=a; s[j]=b;
        const p=s.slice(),q=s.slice(); p[k]=-1; q[k]=1;
        quad(type,corner(p,axis),corner(q,axis),corner(q,j),corner(p,j),s,shade*1.06);
      }
    }
    if(!mortar) for(const x of signs) for(const y of signs) for(const z of signs) {
      const s=[x,y,z];
      triangle(type,corner(s,0),corner(s,1),corner(s,2),s,shade*1.06);
    }
  }
  block([-1.999,-.597,-.268],[.268,-.011,.268],bed);
  block([-.268,-.597,-1.999],[.268,-.011,-.268],bed);

  // Run the quoin through the corner on alternating courses. The cut faces
  // at the two connection planes remain square and at the grid limit.
  function course(y0,y1,mainAxis,joints,returns,material) {
    const dressed=material===cap, half=dressed ? .3 : .279, gap=dressed ? .0045 : .007;
    function run(axis,breaks,through) {
      const across=2-axis;
      for(let i=0;i<breaks.length-1;i++) {
        const low=[-half,y0,-half], high=[half,y1,half];
        low[axis]=breaks[i]+(i>0?gap:0);
        high[axis]=breaks[i+1]-(i<breaks.length-2?gap:0);
        const outside=[[across,1],[across,-1]];
        if(through&&i===breaks.length-2) outside.push([axis,1]);
        block(low,high,material,outside);
      }
    }
    run(mainAxis,[-2,...joints,half],true);
    run(2-mainAxis,[-2,...returns,-.3-gap],false);
  }
  course(-.6,-.388,0,[-1.294,-.611],[-1.419,-.887],stone);
  course(-.375,-.172,2,[-1.209,-.573],[-1.574,-.929],stone);
  course(-.16,0,0,[-1.208,-.462],[-1.511,-.84],cap);
  return done();
}
