import * as THREE from 'three';

// 쌓인 어망 — three wet seine nets flaked down on the quay, lead line underneath.
export const view = [.51, .75, 1];
const V = THREE.Vector3, TAU = Math.PI*2;
const mix = (a,b,t)=>a+(b-a)*t;

function rng(seed) {
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}

// The compressed folds behind the open netting. Painted shadows between the
// strands are part of the cloth texture, so the outside mesh stays lightweight.
function webbing() {
  if (typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'), rnd=rng(642);
  ctx.fillStyle='#404647'; ctx.fillRect(0,0,512,512);
  for(let k=0;k<4;k++) {
    const count=[12,10,9,8][k], step=512/count;
    for(const side of [-1,1]) for(let i=-count-1;i<=2*count;i++) {
      const band=(i+count*2)%count;
      const x0=step*i + 7*k;
      const path=new Path2D();
      for(let j=-1;j<42;j++) {
        const y=j*12.8;
        const x=x0+side*y+12*Math.sin(TAU*y/256+k+band)+5*Math.sin(TAU*y/128+side*k+band*.73);
        path.lineTo(x,y);
      }
      for (const [width,col] of [[17,'#151b20aa'],[12,'#797f82'],[6,'#afafab'],[2,'#ddddcd']]) {
        ctx.save(); ctx.translate((12-width)*.27,0);
        ctx.lineWidth = width; ctx.strokeStyle = col;
        ctx.globalAlpha=.44+.125*k;
        ctx.stroke(path); ctx.restore();
      }
    }
  }
  for(let i=0;i<900;i++) {
    ctx.fillStyle=rnd()>.5?'#f9efce31':'#0807122e';
    ctx.fillRect(rnd()*512,rnd()*512,2+rnd()*3,2+rnd()*4);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.anisotropy=4;
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}

function hemp() {
  if(typeof document==='undefined') return null;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  for(let y=0;y<128;y++) for(let x=0;x<128;x++) {
    const h=(3*x+5*y)*TAU/128;
    const v=Math.round(210+26*Math.cos(h)-14*Math.cos(2*h)+5*Math.sin(h*4));
    ctx.fillStyle='rgb('+v+','+v+','+(v-6)+')';ctx.fillRect(x,y,1,1);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.anisotropy=4;
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}

function batch(group,params) {
  const pos=[],normal=[],color=[],uv=[];
  function add(pt) {
    pos.push(...pt.p.toArray()); normal.push(...pt.n.toArray());
    color.push(pt.c.r,pt.c.g,pt.c.b); uv.push(pt.u,pt.v);
  }
  function tri(a,b,c) { add(a);add(b);add(c); }
  function quad(a,b,c,d) { tri(a,b,c);tri(c,d,a); }
  function finish() {
    const g=new THREE.BufferGeometry();
    for(const [attr,data,dim] of [['position',pos,3],['normal',normal,3],['color',color,3],['uv',uv,2]])
      g.setAttribute(attr,new THREE.Float32BufferAttribute(data,dim));
    group.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,...params})));
  }
  return {tri,quad,finish};
}

// Parallel-transport sweeps for cords and turned floats. A profile can change
// both the radius and the colour at each ring.
function sweep(mesh,points,rad,base,sides=5,closed=false,twist=0) {
  const len=points.length;
  let last,first,axis,distance=0;
  for(let i=0;i<len;i++) {
    const p=points[i], prev=points[i-1] || (closed ? points[len-1]:p), next=points[i+1] || (closed ? points[0]:p);
    const tangent=next.clone().sub(prev).normalize();
    if(!axis) axis=Math.abs(tangent.y)>.91?new V(1,0,0):new V(0,1,0);
    axis.addScaledVector(tangent,-tangent.dot(axis)).normalize();
    const perp=new V().crossVectors(tangent,axis);
    const radius=typeof rad==='number'?rad:rad[i];
    const c=Array.isArray(base)?base[i]:base;
    const ring=[];
    if(i) distance+=p.distanceTo(prev);
    for(let j=0;j<=sides;j++) {
      const t=j/sides*TAU;
      const n=axis.clone().multiplyScalar(Math.cos(t)).addScaledVector(perp,Math.sin(t));
      const val=1+.065*Math.sin(t*2+i*2.1)+twist*Math.sin(t*3+distance*154);
      ring.push({p:p.clone().addScaledVector(n,radius),n,c:c.clone().multiplyScalar(val),u:j/sides,v:distance*6});
    }
    if(last) for(let j=0;j<sides;j++) mesh.quad(last[j],last[j+1],ring[j+1],ring[j]);
    else first=ring;
    last=ring;
  }
  if(closed) for(let j=0;j<sides;j++) mesh.quad(last[j],last[j+1],first[j+1],first[j]);
  else if (Array.isArray(rad)) {
    const f=points[0].clone().sub(points[1]).normalize(), b=points[len-1].clone().sub(points[len-2]).normalize();
    for(let j=0;j<sides;j++) {
      mesh.tri({...first[0],p:points[0],n:f},{...first[j+1],n:f},{...first[j],n:f});
      mesh.tri({...last[0],p:points[len-1],n:b},{...last[j],n:b},{...last[j+1],n:b});
    }
  }
}

function tie(mesh,p,r,c) {
  const ring=[];
  for(const [x,y,z] of [[0,1,0],[1,0,0],[0,0,-1],[-1,0,0],[0,0,1],[0,-1,0]]) {
    const n=new V(x,y,z);
    ring.push({p:p.clone().addScaledVector(n,r),n,c,u:x*.5+.5,v:y*.5+.5});
  }
  for(let j=1;j<=4;j++) {
    const h=j%4+1;
    mesh.tri(ring[0],ring[j],ring[h]);
    mesh.tri(ring[5],ring[h],ring[j]);
  }
}

export function createProp() {
  const root=new THREE.Group(), rnd=rng(354);
  root.name='쌓인 어망';
  const fiber=batch(root,{name:'Salt faded hemp and dyed seine twine',roughness:.91});
  const rope=batch(root,{name:'Three ply hauling line',roughness:.9,map:hemp()});
  const core=batch(root,{name:'Compressed layers of netting',roughness:.94,map:webbing()});
  const hardware=batch(root,{name:'Sea worn lead sinkers',roughness:.59,metalness:.52});
  const cork=batch(root,{name:'Split cork floats with chipped vermilion paint',roughness:.76});
  const line=new THREE.Color('#d4a568'),line2=new THREE.Color('#925f39');
  const lead=new THREE.Color('#46525e');

  function float(p,dir,index,scale=1) {
    const t=dir.clone().normalize(), size=scale*(.95+.1*rnd());
    const flax=new THREE.Color('#cd8d4e'), tip=new THREE.Color('#8e4d29');
    const red=new THREE.Color(index%2===0 ? '#a73123':'#bf4328'), ivory=new THREE.Color('#f1d596');
    const h=[-.071,-.066,-.056,-.037,-.035,-.022,-.020,.02,.022,.035,.037,.056,.066,.071];
    const r=[.019,.035,.045,.05,.05,.051,.051,.051,.051,.05,.05,.045,.035,.019];
    const palette=[tip,flax,flax,flax,red,red,ivory,ivory,red,red,flax,flax,flax,tip];
    sweep(cork,h.map(v=>p.clone().addScaledVector(t,v*size)),r.map(v=>v*size),palette,9);
    for(const s of [-1,1]) {
      const pp=p.clone().addScaledVector(t,s*.079*size);
      tie(fiber,pp,.024,line2);
    }
  }
  function sinker(p,dir) {
    const n=dir.clone().normalize();
    sweep(hardware,[-.034,-.027,.027,.034].map(x=>p.clone().addScaledVector(n,x)),
      [.016,.027,.027,.016],lead,7);
  }
  // Side rows shift by half a mesh each time, so the net has true interlaced
  // diamonds even at its bent, rumpled corners.
  function flake(id,wx,wz,base,height,dx,dz,yaw,nx,nz,ink,tint) {
    const s=Math.sin(yaw),c=Math.cos(yaw);
    const dark=new THREE.Color(ink), bright=new THREE.Color(tint);
    const cord=id===2 ? line : id===1 ? new THREE.Color('#bb9063'):new THREE.Color('#807156');
    const count=(nx+nz)*2,perimeter=[];
    for(let i=0;i<nx;i++) perimeter.push([-1+2*i/nx,1]);
    for(let i=0;i<nz;i++) perimeter.push([1,1-2*i/nz]);
    for(let i=0;i<nx;i++) perimeter.push([1-2*i/nx,-1]);
    for(let i=0;i<nz;i++) perimeter.push([-1,-1+2*i/nz]);
    function shape(u,v,h,r) {
      let x=u*Math.sqrt(1-.39*v*v), z=v*Math.sqrt(1-.38*u*u);
      const theta=Math.atan2(z,x), rim=Math.max(Math.abs(u),Math.abs(v));
      const wave=.05*Math.sin(4*theta+id*1.78+.9*h)+.031*Math.sin(theta*7-h*1.7+id)+.024*Math.sin(11*theta+.7);
      x=wx*(x*r*(1+wave*rim)+.037*Math.sin(4*v+id)*h);
      z=wz*(z*r*(1+wave*rim)+.072*Math.cos(u*4+id*1.5)*h);
      const X=dx+x*c-z*s,Z=dz+x*s+z*c;
      const wrinkle=.021*Math.sin(8*X+3*Z+id*.74)+.025*Math.cos(9*Z-4*X)+.012*Math.sin(16*X-14*Z+id);
      const puff=(1-rim**2)*(.069+.036*Math.cos(u*5+v*2+id));
      const drop=id===2 ? .107*Math.max(0,v)**3*(.55+.45*Math.cos(4*u-2)) : 0;
      const y=base+h*height+(id===0?h:1)*wrinkle+puff*h-drop;
      return new V(X,y,Z);
    }
    function edge(t,h,r) {
      const a=(t+count)%count, j=Math.floor(a);
      const [u,v]=perimeter[j], [u1,v1]=perimeter[(j+1)%count];
      return shape(mix(u,u1,a-j),mix(v,v1,a-j),h,r);
    }
    const profile=[[.076,.89],[.22,.993],[.466,1.035],[.748,1.005],[1,.898]];
    const rows=[];
    function segment(a,b,dye,rad=.0083) {
      const cc=dye.clone().multiplyScalar(.86+rnd()*.25);
      sweep(fiber,[a,b],rad,cc,4);
    }
    for(let k=0;k<profile.length;k++) {
      const [h,r]=profile[k], row=[];
      for(let i=0;i<count;i++) {
        const p=edge(i+.5*(k%2),h,r);
        p.y+=.009*(rnd()-.5);
        row.push(p);
        if(k>0) {
          const last=rows[k-1], j=(i+(k%2?1:-1)+count)%count;
          segment(last[i],p,bright);
          segment(last[j],p,bright);
        }
        if (k===2 || k===3) tie(fiber,p,.015,bright.clone().multiplyScalar(1.17));
      }
      if(k===0 || k===4) sweep(rope,row,k===4?.019:.016,k===4?cord:dark,6,true,.07);
      rows.push(row);
    }
    // Tightly packed inner layers, set back behind the open knots.
    let last;
    for (let j=0;j<profile.length;j++) {
      const [h,r]=profile[j], row=[];
      for(let i=0;i<=count;i++) {
        const p=edge(i,h,r-.073);
        const normal=new V(p.x-dx,(h-.48)*1.04,p.z-dz).normalize();
        row.push({p,n:normal,c:dark.clone().multiplyScalar(.48+.49*h),u:i/4,v:h*.58});
      }
      if (last) for(let i=0;i<count;i++) core.quad(last[i],last[i+1],row[i+1],row[i]);
      last=row;
    }
    const deck=[];
    for(let j=0;j<=nz;j++) {
      const row=[];
      for(let i=0;i<=nx;i++) {
        const p=shape(i*2/nx-1,1-j*2/nz,1,.898);
        const atEdge=!i||!j||i===nx||j===nz;
        if(!atEdge) {
          p.x+=(rnd()-.5)*.032; p.z+=(rnd()-.5)*.026;
        }
        row.push(p);
        if (j>0 && i>0) {
          const a=deck[j-1][i-1],b=deck[j-1][i],d=row[i-1];
          const m=a.clone().add(b).add(p).add(d).multiplyScalar(.25);
          m.y+=.008+.012*Math.sin(i*2+j+id);
          if(id===2 || i===1||j===1||i===nx||j===nz) {
            for(const point of [a,b,d,p]) segment(point,m,bright,.0085);
            tie(fiber,m,.015,bright);
          }
        }
      }
      deck.push(row);
    }
    for(const top of [true,false]) {
      const layers=[];
      for(let j=0;j<=nz;j++) {
        const row=[];
        for(let i=0;i<=nx;i++) {
          const p=shape(i*2/nx-1,1-j*2/nz,top?1:.076,top?.825:.817);
          if(top && i*j && i!==nx && j!==nz) p.y-=.027;
          row.push({p,n:new V(0,top?1:-1,0),c:dark,u:i/4,v:j/4});
          if(i>0&&j>0) {
            const a=layers[j-1][i-1],b=layers[j-1][i],d=row[i-1],e=row[i];
            if (top) core.quad(a,b,e,d); else core.quad(a,d,e,b);
          }
        }
        layers.push(row);
      }
    }
    if(id===0) {
      const weights=rows[1];
      sweep(fiber,weights,.012,line2,5,true);
      for(let i=1;i<count;i+=3) sinker(weights[i],weights[(i+1)%count].clone().sub(weights[i-1]));
    }
    if(id===2) {
      const floats=rows[4];
      for(let i=1;i<count;i+=3) {
        if(i===7 || i===4) continue;
        const p=floats[i],axis=floats[(i+1)%count].clone().sub(floats[i-1]);
        float(p,axis,i,.96);
      }
      return {floats,deck};
    }
    return rows[4];
  }
  flake(0,.75,.49,.005,.222,-.025,0,-.12,12,8,'#42716c','#5b9a8e');
  flake(1,.67,.453,.181,.197,.023,-.01,.133,11,7,'#2e565f','#4d8590');
  const {floats,deck}=flake(2,.615,.389,.335,.237,-.025,.022,-.17,10,6,'#438282','#699c8e');

  // Free end runs down over the stack and doubles back at the deck.
  const start=floats[4].clone();
  const tail=new THREE.CatmullRomCurve3([
    start,new V(.006,.527,.433),new V(.106,.41,.495),new V(.166,.233,.577),
    new V(.246,.071,.59),new V(.407,.022,.599),new V(.604,.033,.535),
    new V(.653,.025,.426),new V(.58,.025,.395),new V(.507,.026,.457)
  ]);
  sweep(rope,tail.getPoints(51),.0175,line,7,false,.09);
  for(const t of [.235,.488]) float(tail.getPoint(t),tail.getTangent(t),3,.99);
  tie(fiber,tail.getPoint(1),.027,line2);
  // Loose coil of the hauling rope on the uppermost folds.
  const pts=[],knots=deck.flat();
  function settledHeight(x,z) {
    let total=0,weight=0;
    for(const p of knots) {
      const w=Math.exp(-135*((x-p.x)**2+(z-p.z)**2));
      total+=w*p.y;weight+=w;
    }
    return total/weight+.043;
  }
  for(let i=0;i<=88;i++){
    const t=i/88,a=TAU*(.22+t*2.72);
    const r=.295-t*.197;
    const x=-.098+r*Math.cos(a),z=-.014+r*.80*Math.sin(a);
    pts.push(new V(x,settledHeight(x,z),z));
  }
  sweep(rope,pts,.023,line,7,false,.1);
  for(const [k,dir] of [[0,1],[pts.length-1,-1]]) {
    const p=pts[k],q=pts[k+dir],axis=q.clone().sub(p).normalize();
    sweep(fiber,[-.012,.002,.004,.009,.014,.019,.022].map(d=>p.clone().addScaledVector(axis,d)),
      [.012,.022,.025,.025,.022,.025,.021],line2,7);
  }
  fiber.finish();core.finish();hardware.finish();cork.finish();rope.finish();
  const bounds=new THREE.Box3().setFromObject(root),mid=bounds.getCenter(new V());
  for (const obj of root.children) obj.geometry.translate(-mid.x,-bounds.min.y,-mid.z);
  return root;
}
