import * as THREE from 'three';

// Rainwater head for a .18 m eaves gutter and a .12 m downpipe.
// Insert on the pipe centreline at the bottom of the socket. The open rim
// is .454 m above the datum. +Z faces the street, rear lugs seat at Z=-.180.
export const view=[.56,.745,1];

export function createProp(){
  const root=new THREE.Group();
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const {sin,cos,PI:pi}=Math;
  const paint=(name,roughness,metalness,options={})=>new THREE.MeshStandardMaterial({
    name,roughness,metalness,vertexColors:true,...options
  });
  const tone=(c,amount)=>new THREE.Color(c).multiplyScalar(amount);
  let frame=new THREE.Matrix4(), part=root;
  const batches=new Map();
  function at(x,y,z,rx,ry,rz,build){
    const old=frame;
    frame=old.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    build();
    frame=old;
  }
  // Each continuous skin or cap gets a chart in metres. Pack per material
  // at a common scale with gutters, ready for a later material bake.
  function chart(mat,w,h){
    if(!batches.has(part))batches.set(part,new Map());
    const inventory=batches.get(part);
    if(!inventory.has(mat))inventory.set(mat,{pos:[],norm:[],rgb:[],uv:[],charts:[]});
    const b=inventory.get(mat);
    b.charts.push({w,h,start:b.uv.length});
    return (p,n,c,u,v)=>{
      const q=p.clone().applyMatrix4(frame), f=n.clone().transformDirection(frame), rgb=new THREE.Color(c);
      b.pos.push(q.x,q.y,q.z);
      b.norm.push(f.x,f.y,f.z);
      b.rgb.push(rgb.r,rgb.g,rgb.b);
      b.uv.push(u,v);
    };
  }
  function finish(){
    for(const [node,inventory] of batches)for(const [mat,b] of inventory){
      const gap=.0017;
      const charts=b.charts.map((c,i)=>({...c,end:b.charts[i+1]?.start??b.uv.length})).sort((a,d)=>d.h-a.h);
      const width=Math.max(...charts.map(c=>c.w+2*gap),Math.sqrt(charts.reduce((s,c)=>s+(c.w+gap)*(c.h+gap),0))*1.18);
      let x=gap,y=gap,row=0;
      for(const c of charts){
        if(x+c.w+gap>width){y+=row+gap; x=gap; row=0;}
        for(let k=c.start;k<c.end;k+=2){b.uv[k]+=x;b.uv[k+1]+=y;}
        row=Math.max(row,c.h); x+=c.w+gap;
      }
      const scale=Math.max(width,y+row+gap);
      const g=new THREE.BufferGeometry();
      for(const [name,values,size] of [['position',b.pos,3],['normal',b.norm,3],['color',b.rgb,3],['uv',b.uv.map(q=>q/scale),2]]){
        g.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
      }
      const mesh=new THREE.Mesh(g,mat);
      mesh.name=mat.name;
      node.add(mesh);
    }
    return root;
  }
  function cap(row,mat,c,reverse=false){
    const points=reverse?row.slice().reverse():row;
    const center=points.reduce((a,p)=>a.add(p),V(0,0,0)).multiplyScalar(1/points.length);
    const u=points[0].clone().sub(center).normalize();
    const n=u.clone().cross(points[1].clone().sub(center)).normalize();
    const v=n.clone().cross(u).normalize();
    const r=Math.max(...points.map(p=>p.distanceTo(center)));
    const vertex=chart(mat,2*r,2*r);
    for(let i=0;i<points.length;i++)for(const p of [center,points[i],points[(i+1)%points.length]]){
      const d=p.clone().sub(center);
      vertex(p,n,c,r+d.dot(u),r+d.dot(v));
    }
  }
  function skin(rows,mat,color,smooth=true){
    const n=rows[0].length, U=[0], H=[0];
    for(let i=0;i<n;i++)U.push(U[i]+rows.reduce((s,r)=>s+r[i].distanceTo(r[(i+1)%n]),0)/rows.length);
    for(let k=1;k<rows.length;k++)H.push(H[k-1]+rows[k].reduce((s,p,i)=>s+p.distanceTo(rows[k-1][i]),0)/n);
    const vertex=chart(mat,U[n],H[H.length-1]);
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j];
      const normals=a.map((p,i)=>a[(i+1)%n].clone().sub(p).cross(b[i].clone().sub(p)).normalize());
      for(let i=0;i<n;i++){
        for(const [ds,dt] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
          const k=(i+ds)%n, h=j-1+dt;
          const normal=smooth?normals[(k+n-1)%n].clone().add(normals[k]).normalize():normals[i];
          const c=typeof color==='function'?color(h,k):color;
          vertex(rows[h][k],normal,c,U[i+ds],H[h]);
        }
      }
    }
  }
  function circle(y,r,n=32){
    return Array.from({length:n},(_,k)=>V(r*sin(2*pi*k/n),y,r*cos(2*pi*k/n)));
  }
  function turned(profile,m,c,n=32,solid=false){
    const rows=profile.map(([y,r])=>circle(y,r,n));
    skin(rows,m,c,n>8);
    if(solid){
      cap(rows[0],m,typeof c==='function'?c(0,0):c,true);
      cap(rows.at(-1),m,typeof c==='function'?c(rows.length-1,0):c);
    }
  }
  function bolt(x,y,z,r,h,m,c,n=8){
    at(x,y,z,pi/2,0,0,()=>turned([[0,r*.85],[h*.16,r],[h*.81,r],[h,r*.8]],m,c,n,true));
  }
  function rect(y,w,d,b){
    return [[w-b,d],[w,d-b],[w,-d+b],[w-b,-d],[-w+b,-d],[-w,-d+b],[-w,d-b],[-w+b,d]].map(([x,z])=>V(x,y,z));
  }
  function block(x,y,z,w,h,d,b,m,c){
    at(x,y,z,0,0,0,()=>{
      const end=l=>rect(l,w/2-b*.56,d/2-b*.56,b*.48);
      const rows=[end(-h/2),rect(-h/2+b,w/2,d/2,b),rect(h/2-b,w/2,d/2,b),end(h/2)];
      skin(rows,m,c,false);
      cap(rows[0],m,c,true);
      cap(rows[3],m,c);
    });
  }
  function tube(path,r,m,c,steps=14,sides=8){
    const pts=path.map(p=>V(...p));
    const axis=pts.length===2?new THREE.LineCurve3(...pts):new THREE.CatmullRomCurve3(pts);
    const frames=axis.computeFrenetFrames(steps,false);
    const rings=Array.from({length:steps+1},(_,j)=>{
      const p=axis.getPointAt(j/steps),a=frames.normals[j],b=frames.binormals[j];
      return Array.from({length:sides},(_,i)=>p.clone().addScaledVector(a,r*cos(2*pi*i/sides)).addScaledVector(b,r*sin(2*pi*i/sides)));
    });
    skin(rings,m,c);
    cap(rings[0],m,c,true);
    cap(rings[steps],m,c);
  }

  root.name='Cast iron rainwater hopper';
  const teal=paint('Bottle green baked iron enamel',.42,.34);
  const copper=paint('Aged copper rolled edge',.39,.6);
  const interior=paint('Oxidised hopper and pipe lining',.63,.28);
  const bronze=paint('Burnished foundry bronze',.36,.68);
  const iron=paint('Blackened iron fittings',.55,.56);
  const edge=paint('Weathered green arrises',.51,.39);
  const green=0x255052,light=0x46827a,blue=0x234849,shadow=0x1b3539;
  const gold=0xb78445,lip=0xc6854d,black=0x3c4647;
  // The pipe socket is hollow. Its inside shoulder locates the downpipe.
  turned([[0,.067],[.003,.072],[.009,.075],[.019,.075],[.022,.071],[.026,.068],
          [.069,.068],[.077,.072],[.082,.076],[.1,.076],[.107,.073],[.122,.079]],
          teal,(k,i)=>tone(green,[.79,1,1.22,1.09,.98,.88,.9,1,1.32,1.12,.93,1][k]*(1+.043*cos(i*2.3))));
  turned([[.122,.079],[.122,.052],[.073,.052],[.069,.061],[0,.061],[0,.067]],interior,shadow);
  turned([[.01,.075],[.0115,.076],[.014,.076],[.015,.075]],copper,lip);
  turned([[.082,.076],[.084,.078],[.096,.078],[.098,.076]],bronze,gold);
  turned([[.106,.074],[.11,.079],[.114,.08],[.118,.078]],edge,light);
  // A single continuous rectangular bell-mouthed casting, transitioning through
  // a run of progressively rounder sections into the circular throat.
  const count=56;
  function bell([y,w,d,p],i){
    const a=2*pi*i/count, x=sin(a),z=cos(a);
    const t=(Math.abs(x/w)**p+Math.abs(z/d)**p)**(-1/p);
    return V(t*x,y,t*z);
  }
  const ring=row=>Array.from({length:count},(_,i)=>bell(row,i));
  const body=[
    [.12,.078,.078,2],[.131,.081,.082,2.1],[.156,.093,.093,2.5],
    [.202,.124,.103,3.1],[.248,.161,.115,4.25],[.282,.193,.128,5.1],
    [.305,.209,.134,6.1],[.329,.212,.138,6.35],[.367,.216,.141,6.7],
    [.393,.218,.143,7],[.417,.22,.145,7],[.436,.223,.147,7]
  ];
  skin(body.map(ring),teal,(k,i)=>{
    const fall=[.71,.83,.93,.96,1.01,.98,.88,.83,1,.97,.84,.76][k];
    const bloom=Math.max(0,cos(i*2.69)*.55+sin(i*1.33)*.47-.27);
    return tone(green,fall*(1+.065*cos(i*.72))).lerp(new THREE.Color(0x538874),bloom*(k>6?.51:.32));
  });
  const lining=[
    [.45,.208,.135,7],[.417,.207,.132,7],[.393,.205,.13,7],[.368,.202,.129,6.6],
    [.327,.199,.124,6.3],[.307,.195,.12,6],[.287,.181,.116,5.1],[.246,.142,.103,4.25],
    [.2,.108,.092,3.1],[.155,.079,.078,2.4],[.128,.059,.059,2],[.122,.052,.052,2]
  ];
  skin(lining.map(ring),interior,(k,i)=>{
    const stain=.091*sin(2.22*i)+.13*cos(.81*i)+.083*cos(1.3*i);
    return tone(0x376460,Math.max(.25,1.12-k*.086+stain));
  });
  function band(y,w,d,p,h,m,c){
    skin([[y,w,d,p],[y+h*.18,w+.005,d+.005,p],[y+h*.74,w+.006,d+.006,p],
        [y+h,w+.001,d+.001,p]].map(ring),m,(k,i)=>tone(c,[.82,.99,1.14,.97][k]*(1+.05*sin(i*.86))));
  }
  band(.293,.198,.129,5.6,.019,edge,0x396b68);
  band(.31,.209,.135,6.1,.011,copper,0xb47744);
  band(.323,.211,.137,6.3,.009,edge,light);
  band(.408,.218,.143,7,.011,edge,0x3b726f);
  // Rolled copper lip is returned over the inside for a drip-free mouth.
  skin([[.423,.22,.145,7],[.427,.234,.158,7.1],[.434,.24,.164,7.2],[.447,.24,.164,7.2],
      [.454,.234,.158,7.1],[.454,.214,.141,7],[.45,.208,.135,7]].map(ring),copper,
      (k,i)=>tone(lip,[.65,.85,1.06,.99,1.23,1.05,.68][k]*(.95+.08*sin(.74*i)+.056*cos(i*1.33))));
  band(.416,.22,.145,7,.007,bronze,0xa27545);
  // Raised flutes grow out of the casting. They flare wider toward the belt.
  for(let i=0;i<count;i+=4) {
    const pts=body.slice(0,7).concat([[.316,.21,.136,6.15]]).map(row=>{
      const p=bell(row,i);
      const offset=V(p.x/(row[1]**2),0,p.z/(row[2]**2)).normalize().multiplyScalar(.0004);
      return p.add(offset).toArray();
    });
    tube(pts,.0055,edge,i%8===0?0x4a7c74:0x3a6b68,10,7);
  }
  // Clamping ears, cast backplate and coach screws, all accessible from the street.
  block(0,.367,-.154,.482,.116,.033,.008,teal,blue);
  block(0,.367,-.164,.533,.088,.024,.006,teal,green);
  for(const s of [-1,1]){
    block(s*.252,.368,-.16,.06,.117,.038,.009,teal,0x2e5e5b);
    block(s*.25,.368,-.143,.057,.075,.024,.006,edge,0x376e69);
    bolt(s*.254,.368,-.133,.023,.008,iron,black,16);
    bolt(s*.254,.368,-.127,.016,.017,bronze,gold,6);
    bolt(s*.254,.368,-.111,.008,.004,bronze,0xc38b54,10);
    block(s*.135,.369,-.175,.066,.082,.01,.003,iron,black);
    bolt(s*.151,.369,.139,.014,.007,edge,light,14);
    bolt(s*.151,.369,.144,.009,.007,bronze,gold,8);
    at(s*.215,.366,0,0,s*pi/2,0,()=>{
      bolt(0,0,-.006,.028,.012,teal,blue,20);
      bolt(0,0,.004,.02,.009,edge,light,16);
      bolt(0,0,.012,.011,.009,bronze,gold,8);
    });
  }
  // Restrained shell relief on the foundry face, with seven flush bronze flutes.
  at(0,.367,.147,pi/2,0,0,()=>{
    turned([[-.012,.06],[-.006,.068],[.003,.068],[.008,.063],[.008,.052],[.004,.049]],teal,0x244949,32,true);
    turned([[.005,.061],[.007,.063],[.01,.061],[.01,.056],[.007,.054]],bronze,0xb8864c,36);
  });
  for(let i=-3;i<=3;i++){
    const a=i*.34, h=.066-.0024*i*i;
    at(0,.342,.152,0,0,-a,()=>{
      turned([[.003,.0025],[h*.47,.0054],[h*.8,.0093],[h*.94,.0076],[h,.0022]],bronze,i%2?0xc29459:0xb5814c,10,true);
    });
  }
  bolt(0,.341,.156,.01,.007,bronze,gold,14);
  for(const s of [-1,1]){
    tube([[s*.068,.367,.142],[s*.089,.373,.142],[s*.114,.373,.142],[s*.128,.369,.141]],.0037,edge,light,8,6);
  }
  // Open brass leaf guard; gaps between the bowed wires let water into the neck.
  for(const y of [.151,.185]){
    const r=y<.16?.074:.052;
    turned([[y-.003,r-.002],[y-.003,r+.002],[y+.003,r+.002],[y+.003,r-.002],[y-.003,r-.002]],bronze,0x98643e,24);
  }
  for(let i=0;i<6;i++){
    at(0,0,0,0,i*pi/6,0,()=>{
      tube([[-.081,.148,0],[-.051,.186,0],[0,.201,0],[.051,.186,0],[.081,.148,0]],.0026,bronze,0xc18b51,12,6);
    });
  }
  turned([[.195,.012],[.201,.015],[.206,.012],[.209,.007]],bronze,gold,12,true);
  return finish();
}
