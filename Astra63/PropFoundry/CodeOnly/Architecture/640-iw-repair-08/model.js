import * as THREE from 'three';

export const view = [.52,.39,1];

// 4 m bay along X, 4 m horizontal run. Butt joints at x,z = +/-2 m.
// Eave centre (0,0,2), ridge (0,2.3094,-2). Rise towards -Z at 30 degrees.
// s is distance up the rake. Vertical offsets preserve plumb cuts at every end.
const L = 4 / Math.cos(Math.PI/6);
const point = (x,s,h) => new THREE.Vector3(x, .5*s+h, 2-s*4/L);
const color = c => new THREE.Color(c);
const shade = (c,k) => c.clone().multiplyScalar(k);
const tau=2*Math.PI;
function rng(seed) {
  return (lo=0,hi=1)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return lo+(hi-lo)*seed/4294967296;
  };
}

function grain(isWood) {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=768;
  const ctx=canvas.getContext('2d'), rnd=rng(isWood?43:87);
  ctx.fillStyle='#f1f1f1'; ctx.fillRect(0,0,768,768);
  for(let i=0;i<2100;i++) {
    const x=rnd(0,768), y=rnd(0,768);
    const a=isWood?rnd(-.018,.018):rnd(-1.7,-1.16);
    const len=isWood?rnd(9,160):rnd(4,62), w=isWood?rnd(.3,3.8):rnd(.35,13);
    const value=rnd()>.42?'255,255,255':(isWood?'92,64,39':'90,105,117');
    ctx.fillStyle='rgba('+value+','+rnd(.022,isWood?.21:.09)+')';
    ctx.beginPath(); ctx.ellipse(x,y,len,w,a,0,tau); ctx.fill();
  }
  if(isWood) {
    for(let i=0;i<9;i++) {
      const x=rnd(0,768), y=rnd(0,768);
      for(let j=0;j<7;j++) {
        ctx.strokeStyle='rgba(73,41,23,'+(j===0?.54:.19)+')';
        ctx.lineWidth=rnd(.75,2.5);
        ctx.beginPath(); ctx.ellipse(x,y,6+j*7,4+j*3,.02,0,tau); ctx.stroke();
      }
    }
  }
  for(let i=0;i<22000;i++) {
    ctx.fillStyle=rnd()<.5?'rgba(65,60,53,.12)':'rgba(255,255,255,.4)';
    ctx.fillRect(rnd(0,768),rnd(0,768),rnd(.35,2.2),rnd(.35,3));
  }
  const t=new THREE.CanvasTexture(canvas);
  t.name=isWood?'Brush-streaked oak grain':'Cleaved slate grain';
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

class Batch {
  constructor(name,roughness,map=null,metalness=0) {
    this.p=[]; this.c=[]; this.uv=[]; this.idx=[];
    this.material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,vertexColors:true});
  }
  vertex(p,c,u,v) {
    this.p.push(p.x,p.y,p.z);
    this.c.push(c.r,c.g,c.b);
    this.uv.push(u,v);
    return this.p.length/3-1;
  }
  finish(root) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.idx); g.computeVertexNormals();
    const m=new THREE.Mesh(g,this.material);
    m.name=this.material.name;
    root.add(m);
  }
}

export function createProp() {
  const roof=new THREE.Group();
  roof.name='Slipped slates | open rafters';
  const rand=rng(426711);
  const slate=new Batch('Hand split blue grey slate',.78,grain(false));
  const wood=new Batch('Sawn pitch pine with rain-darkened ends',.87,grain(true));
  const nails=new Batch('Oxidised copper roofing nails',.5,null,.42);
  const growth=new Batch('Lichen and creeping moss',.97);

  // Slates and timbers use a separately shaded broken arris above a darker cut face.
  // "depth" gives vertical thickness, "drop" the fall of a tile into its head lap.
  function prism(batch,pts,h,depth,b,c,drop=0,along=false,lap=false) {
    const n=pts.length;
    const cx=pts.reduce((v,p)=>v+p[0],0)/n, cy=pts.reduce((v,p)=>v+p[1],0)/n;
    const minX=Math.min(...pts.map(p=>p[0])), maxX=Math.max(...pts.map(p=>p[0]));
    const minY=Math.min(...pts.map(p=>p[1])), maxY=Math.max(...pts.map(p=>p[1]));
    const top=(x,y)=>h-drop*(y-minY);
    const offsetU=rand(), offsetV=rand(), r=batch===wood;
    function cap(ring,upper) {
      const uv=(x,y)=>[(along?y:x)/(r?1.55:.84)+offsetU,(along?x:y)/(r?.37:.85)+offsetV];
      const vertex=(x,y)=>{
        const h=top(x,y)-(upper?0:depth);
        const wear=lap?Math.min(1,Math.max(0,(y-minY-pitch+.057)/.054)):0;
        const light=upper?(r?.95:1.08-.22*(y-minY)/(maxY-minY)-wear*.33):.58;
        return batch.vertex(point(x,y,h),shade(c,light*rand(.94,1.06)),...uv(x,y));
      };
      function clip(shape,y,sign) {
        const out=[];
        for(let i=0;i<shape.length;i++) {
          const a=shape[i], b=shape[(i+1)%shape.length];
          if((a[1]-y)*sign>=0) out.push(a);
          if((a[1]-y)*(b[1]-y)<0)
            out.push([a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y]);
        }
        return out;
      }
      const y1=minY+pitch-.057, y2=minY+pitch-.003;
      const strips=upper&&lap?[clip(ring,y1,-1),clip(clip(ring,y1,1),y2,-1),clip(ring,y2,1)]:[ring];
      for(const strip of strips) {
        if(strip.length<3) continue;
        const row=strip.map(([x,y])=>vertex(x,y));
        const triangles=THREE.ShapeUtils.triangulateShape(strip.map(([x,y])=>new THREE.Vector2(x,y)),[]);
        for(const [a,b,d] of triangles)
          batch.idx.push(row[a],row[upper?b:d],row[upper?d:b]);
      }
    }
    const inner=pts.map(([x,y])=>[x+(cx-x)*b*2/(maxX-minX),y+(cy-y)*b*2/(maxY-minY)]);
    cap(pts,false); cap(inner,true);
    for(let i=0;i<n;i++) {
      const j=(i+1)%n, a=pts[i], d=pts[j];
      const length=Math.hypot(a[0]-d[0],a[1]-d[1]);
      const edge=c.clone().multiplyScalar(rand(.86,1.05));
      function vert(p,k,offset,u) {
        return batch.vertex(point(p[0],p[1],top(...p)-offset),shade(edge,k),offsetU+u/(r?1.41:.51),offsetV+offset/.28);
      }
      const v0=vert(a,.4,depth,0), v1=vert(d,.4,depth,length);
      const v2=vert(d,r?.95:.66,b,length), v3=vert(a,r?.95:.66,b,0);
      const v4=vert(a,1.04,b,0), v5=vert(d,1.04,b,length);
      const v6=vert(inner[j],1.36,0,length), v7=vert(inner[i],1.36,0,0);
      batch.idx.push(v0,v1,v2,v0,v2,v3,v4,v5,v6,v4,v6,v7);
    }
  }
  const rectangle=(x0,x1,s0,s1)=>[[x0,s0],[x1,s0],[x1,s1],[x0,s1]];
  function peg(x,s,h,r=.009,proud=.005) {
    const ring=Array.from({length:7},(_,i)=>[x+r*Math.cos(i*tau/7),s+r*Math.sin(i*tau/7)]);
    prism(nails,ring,h+proud,proud+.004,.002,color(rand()>.52?0xb0744c:0x68837b));
  }

  const pitch=L/19, width=4/13, drop=.018/pitch;
  // Common rafters are set back just enough to leave a single rafter at a joined edge.
  for(let i=0;i<=8;i++) {
    const x=-2+i*.5;
    const l=Math.max(-2,x-.051), r=Math.min(2,x+.051);
    prism(wood,rectangle(l,r,0,L),-.079,.161,.006,shade(color(0x845135),rand(.82,1.14)),0,true);
  }
  for(let j=0;j<19;j++) {
    const s=j*pitch;
    const c=shade(color(0xb77e52),rand(.69,1.12));
    prism(wood,rectangle(-2,2,s,s+.066),-.039,.04,.0038,c);
    if(j>=3 && j<=16) for(const x of [-1,-.5,0,.5,1]) peg(x,s+.032,-.039,.009);
  }
  prism(wood,rectangle(-2,2,L-.071,L),-.039,.04,.0038,color(0x906649));
  prism(wood,rectangle(-2,2,0,.049),-.016,.023,.002,color(0x895337));
  // Exposed nail holes, lost courses and chipped edges of the principal break.
  const loss=new Map([
    [2,[8,8]],[3,[7,8]],[4,[6,8]],[5,[6,8]],[6,[4,9]],[7,[4,9]],
    [8,[4,8]],[9,[4,7]],[10,[3,7]],[11,[4,8]],[12,[4,7]],[13,[5,6]],
    [14,[4,6]],[15,[5,5]]
  ]);
  const missing=(i,j)=>{
    const row=loss.get(j);
    return !!(row && i>=row[0] && i<=row[1]) || ((j===12||j===13||j===14)&&i===10);
  };
  function lichen(x,y,h,scale) {
    const c=color(rand()>.44?0x797d57:0x5b7059);
    for(let i=0;i<4;i++) {
      const rad=rand(.012,.029)*scale;
      const dx=rand(-.024,.024)*scale,dy=rand(-.025,.026)*scale;
      const ring=Array.from({length:7},(_,j)=>{
        const a=j*tau/7,r=rad*rand(.71,1.18);
        return [x+dx+r*Math.cos(a),y+dy+r*Math.sin(a)];
      });
      const b=Math.min(...ring.map(p=>p[1]));
      prism(growth,ring,h-(b-y)*drop+.002+i*.00052,.002,.0007,shade(c,rand(.87,1.13)),drop);
    }
  }
  const colors=[0x57677a,0x4f6374,0x49576e,0x4a606a,0x5f6f80,0x505d74,0x5a6377];
  for(let j=0;j<19;j++) for(let i=0;i<13+j%2;i++) {
    const x=-2+width*(i-(j%2)*.5);
    const l=Math.max(-2,x+.003),r=Math.min(2,x+width-.003);
    const bottom=j*pitch, end=Math.min(L,bottom+pitch*2+.037);
    if(missing(i,j)) {
      if(!missing(i,j+1) && j!==15) continue;
      if((i+2*j)%4===0) peg((l+r)/2,bottom+pitch+.021,-.039,.007,.019);
      continue;
    }
    const s=bottom+(j===0?0:rand(0,.005));
    const d=rand(.011,.034);
    const brokenL=missing(i-1,j)&&r-l>.25;
    const brokenR=missing(i+1,j)&&r-l>.25;
    const slip=(i===5&&j===5)||(i===8&&j===9)||(i===7&&j===13);
    const fractured=(i===5&&j===3)||(i===7&&j===1)||(i===10&&j===11);
    const shape=[];
    if(brokenL) shape.push([l+.069,s+rand(.031,.082)],[l+.11,s+.064],[l+rand(.123,.196),s]);
    else shape.push([l+d,s]);
    if(fractured) shape.push([l+.07,s+.005],[l+.084,s+.068],[l+.12,s+.101],[l+.161,s+.044],[l+.21,s]);
    if(brokenR) shape.push([r-rand(.129,.194),s],[r-.092,s+.068],[r-.065,s+.057],[r,s+rand(.082,.19)]);
    else shape.push([r-d*.9,s+rand(0,.005)],[r,s+d]);
    shape.push([r,end],[l,end]);
    if(brokenL) shape.push([l,s+.135]);
    else shape.push([l,s+d*.72]);
    if(slip) {
      const k=(i===5?1:-1)*.323;
      for(const p of shape) {
        p[0]+=(end-p[1])*k;
        p[1]-=.057;
      }
    }
    const c=shade(color(colors[Math.floor(rand()*colors.length)]),rand(.88,1.1));
    const h=slip?.019:j===18?.0025:0, fall=j===18?0:drop;
    prism(slate,shape,h,.016,.005,c,fall,false,!slip&&j<18&&!missing(i,j+1));
    if(j===18||(!slip&&missing(i,j+1))) {
      const y=j===18?L-.034:s+pitch+.031;
      for(const a of [l+.041,r-.041]) peg(a,y,h-(y-s)*fall,.0085);
    }
    if(!slip&&!fractured&&!brokenL&&!brokenR&&r-l>.27 && rand()<(j<4?.27:.068)) {
      const y=s+rand(.076,.174);
      lichen(rand(l+.075,r-.075),y,h-(y-s)*fall,rand(.74,1.19));
    }
  }
  // A cracked slate retained by one copper nail, and a remnant of its neighbour.
  const piece=[[-.65,1.76],[-.49,1.72],[-.46,1.81],[-.397,1.84],[-.238,2.205],[-.513,2.25]];
  prism(slate,piece,.005,.016,.0045,color(0x455366),.058);
  peg(-.44,2.216,.005-.058*(2.216-1.72));
  prism(slate,[[.26,2.72],[.291,2.696],[.403,2.77],[.447,2.903],[.55,2.953],[.51,2.982],[.257,2.976]],
    -.012,.015,.004,color(0x5a6b79),.053);
  peg(.322,2.94,-.012-.053*(2.94-2.696));
  for(const b of [wood,slate,nails,growth]) b.finish(roof);
  return roof;
}
