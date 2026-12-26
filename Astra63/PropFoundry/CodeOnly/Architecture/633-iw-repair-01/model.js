import * as THREE from 'three';

// 4 m factory infill along X. Half height 2 m, 350 mm masonry thickness.
// Centre at the foot of the wall y=0, street face +Z. Both ends cut at X=±2.
// Cast ties seat in a shallow dished recess within the 350 mm envelope.
// Half-brick bond grid 125 mm. Stretcher courses use paired wythes.
export const view=[.43,.58,1];
const V=(...p)=>new THREE.Vector3(...p);
const C=c=>new THREE.Color(c);
const TAU=2*Math.PI;
function randomSource(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}

// Fine, non-directional aggregate. World-space UVs keep the grain at the same
// scale on a broken bond stone, a header, or a full face brick.
function grit(){
  if(typeof document==='undefined')return null;
  const rand=randomSource(1852),n=512;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(n,n);
  const octaves=[6,17,43,121].map(k=>{
    const field=Array.from({length:k*k},()=>rand()-.5);
    const at=(x,y)=>field[x%k+y%k*k];
    return (x,y)=>{
      const i=Math.floor(x*=k),j=Math.floor(y*=k),u=x-i,v=y-j;
      return (1-v)*((1-u)*at(i,j)+u*at(i+1,j))+v*((1-u)*at(i,j+1)+u*at(i+1,j+1));
    };
  });
  for(let i=0;i<n*n;i++){
    const x=i%n/n,y=Math.floor(i/n)/n;
    const s=octaves.reduce((r,f,j)=>r+f(x,y)*[17,13,12,16][j],237);
    const p=s+(rand()-.5)*24-(rand()>.971?rand()*52:0);
    pixels.data[4*i]=p;
    pixels.data[4*i+1]=p;
    pixels.data[4*i+2]=p;
    pixels.data[4*i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.anisotropy=4;
  map.name='Fired clay pores and sand';
  return map;
}

// Lime bloom and old rain tracks continue over several bricks. Large stains
// live in wall coordinates, leaving the individual brick colours independent.
function weather(){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas'),w=1024,h=512;
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d'),out=ctx.createImageData(w,h),rand=randomSource(3712);
  const field=Float32Array.from({length:256*256},()=>rand()-.5);
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    const a=(i&255),b=((i+1)&255),c=(j&255)*256,d=((j+1)&255)*256;
    return (1-v)*(field[a+c]*(1-u)+field[b+c]*u)+v*(field[a+d]*(1-u)+field[b+d]*u);
  }
  const sat=t=>Math.max(0,Math.min(t,1));
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
    const x=col/w*4-2,y=2-2*row/h,idx=4*(row*w+col);
    const broad=noise(3*x,3*y);
    const grain=noise(12*x,12*y)*.41+noise(29*x,29*y)*.28+noise(64*x,64*y)*.17;
    const thread=noise(28*x,2*y);
    const fleck=rand()-.5;
    const run=sat((1.3-y)*4)*sat((y-.55)*3)*sat(.98-7*Math.abs(x+1.54));
    const shade=.905+.22*broad+.145*thread+.22*grain+.104*fleck-.39*run*(.67+thread);
    const damp=sat((.62-y)*3+thread*.31+grain);
    const wash=sat((broad*.68+grain+.12*fleck+.07*thread+.07*damp-.256)*3.5);
    const salt=.55*wash;
    out.data[idx]=((164-37*damp)*(1-salt)+211*salt)*shade;
    out.data[idx+1]=((81-5*damp)*(1-salt)+179*salt)*shade;
    out.data[idx+2]=((56-8*damp)*(1-salt)+137*salt)*shade;
    out.data[idx+3]=255;
  }
  ctx.putImageData(out,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.name='Lime bloom and weathered clay';
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Half-height factory ruin';
  const rand=randomSource(1905),pick=a=>a[Math.floor(rand()*a.length)];
  const tex=grit();
  function batch(name,roughness=.89,metalness=0,map=tex){
    const material=new THREE.MeshStandardMaterial({name,roughness,metalness,map,side:THREE.DoubleSide,vertexColors:true});
    return {material,p:[],c:[],uv:[],idx:[]};
  }
  const patina=weather(),baseClay=C(0xa7543c);
  const red=batch('Hand-pressed red brick | oxidised faces',.89,0,patina);
  const stone=batch('Weathered warm granite | rock-faced footing');
  const bed=batch('Recessed lime mortar and broken bedding');
  const iron=batch('Cast iron spreader plates | deep green patina',.57,.43);
  const rust=batch('Wrought tie and corroded nut',.64,.46);
  const cracks=batch('Open cracks and spalled edges',.94,0,null);
  function put(b,p,col,u,v){
    if(b===red||b===cracks)p.z-=Math.sign(p.z)*.0021;
    const distance=Math.hypot(p.x+1.536,p.y-1.315);
    const seat=.037*Math.min(1,Math.max(0,(.478-distance)/.19));
    p.z-=Math.sign(p.z)*seat*Math.min(1,Math.max(0,(Math.abs(p.z)-.07)/.07));
    if(b===red){
      u=.5+.25*(p.x+.167*(p.z-.175));
      v=.5*(p.y+.071*(p.z-.175));
      if(patina)col=C(col).multiply(C(0xffffff).setRGB(1/baseClay.r,1/baseClay.g,1/baseClay.b));
    }
    b.p.push(...p.toArray());b.c.push(...col.toArray());b.uv.push(u,v);
    return b.p.length/3-1;
  }
  function finish(b){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.idx);g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,b.material);
    mesh.name=b.material.name;root.add(mesh);
  }
  // Extruded arrises get their own normals and lighter rubbed high points.
  // The back face and the interior of each broken end remain fully modelled.
  function masonry(b,poly,z0,z1,col,bevel=.006,broken=false,damp=0){
    const n=poly.length,du=rand(),dv=rand();
    const edge=poly.map(([x,y],i)=>{
      const a=poly[(i+n-1)%n],d=poly[(i+1)%n];
      const normal=(dx,dy)=>new THREE.Vector2(-dy,dx).normalize();
      const inner=normal(x-a[0],y-a[1]).add(normal(d[0]-x,d[1]-y)).normalize();
      const s=Math.min(bevel*1.14,.32*Math.hypot(x-a[0],y-a[1]),.32*Math.hypot(x-d[0],y-d[1]));
      return [x+s*inner.x,y+s*inner.y];
    });
    const outline=poly.map(p=>new THREE.Vector2(...p));
    const faces=THREE.ShapeUtils.triangulateShape(outline,[]);
    const colors=poly.map(([x,y])=>{
      const dark=Math.min(1,Math.max(0,(.86-y)*1.58));
      const shade=.94+.14*(rand()-.5)+.057*Math.sin(13*x+7*y)-.29*dark;
      const c=col.clone().multiplyScalar(shade);
      if(damp)c.lerp(C(0x605533),damp*dark*(.47+.48*Math.cos(5*x+2*y)));
      return c;
    });
    for(let s of [-1,1]){
      const z=s===1?z1:z0;
      const base=b.p.length/3;
      for(let i=0;i<n;i++){
        const [x,y]=edge[i];
        put(b,V(x,y,z),colors[i],x/.88+du,y/.88+dv);
      }
      for(const [a,d,e] of faces){
        if(s>0)b.idx.push(base+a,base+d,base+e);
        else b.idx.push(base+a,base+e,base+d);
      }
    }
    let u=du;
    for(let i=0;i<n;i++){
      const j=(i+1)%n,[x,y]=poly[i],[X,Y]=poly[j];
      const run=Math.hypot(X-x,Y-y);
      const crown=broken&&(X<x||Math.abs(y-Y)>.016);
      const facets=[ [edge,z0,.73], [poly,z0+bevel,1.04], [poly,z1-bevel,1.04], [edge,z1,.84] ];
      let last;
      for(let k=0;k<facets.length;k++){
        const [line,z,f]=facets[k];
        const row=[i,j].map((id,m)=>{
          const [a,d]=line[id];
          const c=colors[id].clone().multiplyScalar(f);
          if(crown)c.lerp(C(0xdd8851),.21);
          return put(b,V(a,d,z),c,u+m*run/.88,dv+(z-z0)/.88);
        });
        if(k)b.idx.push(last[0],last[1],row[0],last[1],row[1],row[0]);
        last=row;
      }
      u+=run/.88;
    }
  }
  // Extreme faces of the two leaves never exceed ±175 mm. The depth
  // varies inward a little so the mortar shadows do not all look identical.
  const H=[16,16,16,15,15,15,12,12,12,10,10,11,11,10,8,8,7,7,8,7,6,6,7,8,8,8,11,11,12,14,14,16];
  const X=i=>-2+i*.125;
  const tops=H.map(h=>h*.125-(h===16 ? .031 : .095+rand()*.013));
  function mortarQuad(p,q,r,s){
    const base=bed.p.length/3;
    const a=p.distanceTo(q),d=p.distanceTo(s);
    for(const [pos,u,v] of [[p,0,0],[q,a,0],[r,a,d],[s,0,d]]){
      const tint=C(0xc9b79b).multiplyScalar(.55+.22*Math.min(1,pos.y));
      put(bed,pos,tint,u,v);
    }
    bed.idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  const d=.159;
  for(let i=0;i<H.length;i++){
    const a=X(i)+(i===0 ? .014 : 0),b=X(i+1)-(i===31 ? .014 : 0),h=tops[i];
    for(const s of [-1,1]){
      const l=s>0?a:b,r=s>0?b:a;
      let y=0;
      for(const Y of (i<8?[.75,.875,1,1.125,1.25,1.375,1.5,1.625,1.75,1.875,h]:[h])){
        if(y>=h)break;
        mortarQuad(V(l,y,s*d),V(r,y,s*d),V(r,Math.min(h,Y),s*d),V(l,Math.min(h,Y),s*d));
        y=Y;
      }
    }
    mortarQuad(V(a,h,d),V(b,h,d),V(b,h,-d),V(a,h,-d));
    mortarQuad(V(a,0,-d),V(b,0,-d),V(b,0,d),V(a,0,d));
    for(const s of [-1,1]){
      const bottom=tops[i+s]??0,x=s<0?a:b;
      if(bottom<h)mortarQuad(V(x,bottom,s*d),V(x,bottom,-s*d),V(x,h,-s*d),V(x,h,s*d));
    }
  }

  const brickColors=[0xa7543c,0xb15639,0x9b4c36,0x98432c,0xa7543c,0xae5034,0x9f4934,
    0xbe613f,0xa65036,0x95452e,0xb25b3d,0xa45035,0xa15237,0x893e31];
  const stoneColors=[0x998f80,0xa0927c,0x8d8375,0xa49a88];
  // The exposed break cuts across the bond, leaving half bats and torn edges.
  function block(row,i,j,z0,z1,isStone=false){
    const top=row+(isStone?2:1);
    const left=i>0&&H[i-1]<top,right=j<32&&H[j]<top;
    const exposed=left||right||H.slice(i,j).includes(top)&&top<16;
    const a=X(i)+(i===0?0:.004+rand()*.003);
    const b=X(j)-(j===32?0:.004+rand()*.003);
    const lo=isStone?0:row*.125+.004+rand()*.002;
    const hi=top*.125-(top===16?0:.004+rand()*.003);
    const rim=(isStone ? .013 : .007)+rand()*.004;
    const r1=rim*(.81+.62*rand()),r2=rim*(.87+.63*rand());
    const damaged=exposed&&top<16;
    const drop=(damaged ? .047 : 0)*rand(),extendL=left ? .014+rand()*.046 : 0,extendR=right ? .013+rand()*.044 : 0;
    const lip=exposed?(b-a)*.22*rand():0;
    const poly=[[a+rim,lo],[b-rim,lo],[b+extendR,lo+r1]];
    if(right){
      poly.push([b+extendR*.72,lo+.026],[b-.005,lo+.044],[b-.009,hi-.054],[b-.025,hi-.05]);
    }else poly.push([b,hi-r2-drop]);
    poly.push([b-rim-(right ? .027 : 0),hi-drop]);
    if(exposed&&b-a>.17)poly.push([(a+b)*.5+lip,hi-.004-rand()*.044]);
    poly.push([a+rim+(left ? .028 : 0),hi-drop*.33]);
    if(left){
      poly.push([a+.019,hi-.026],[a+.015,hi-.049],[a-extendL*.53,lo+.041]);
    }else poly.push([a,hi-r1-drop*.65]);
    poly.push([a-extendL,lo+r2]);
    const base=isStone?pick(stoneColors):row===2?pick([0x704135,0x764639,0x834433]):pick(brickColors);
    const color=C(base).multiplyScalar((tex?1.15:1.0)*(.945+rand()*.127));
    masonry(isStone?stone:red,poly,z0,z1,color,isStone ? .009 : .0052,exposed,isStone ? .54 : .4);
  }

  for(let i=0;i<32;i+=4)block(0,i,i+4,-.175,.175,true);
  for(let row=2;row<16;row++){
    const header=row%4===2;
    const spans=header?[[-.175,.175]]:[[-.175,-.004],[.004,.175]];
    for(const [front,back] of spans){
      let i=0;
      while(i<32){
        if(H[i]<=row){i++;continue;}
        const parity=front<0?row%2:(row+1)%2;
        const width=header?1:((i+parity)%2===1?1:2);
        let j=i+1;
        if(width===2&&j<32&&H[j]>row)j++;
        block(row,i,j,front<0?front+rand()*.003:front,back>0?back-rand()*.003:back);
        i=j;
      }
    }
  }
  // Broken fragments left on the bed, in varied sizes and orientations.
  for(const [x,y,z,w,h,a] of [[-1.13,1.49,.051,.203,.098,-.16],[-.804,1.228,-.061,.125,.091,.18],
    [-.326,1.226,.059,.107,.088,-.2],[-.167,.984,-.087,.165,.113,.03],[.164,.846,.048,.118,.087,.15],
    [.425,.852,-.062,.122,.071,-.17],[.576,.727,.024,.065,.035,.08],[1.059,.978,-.03,.137,.101,-.14],
    [1.34,1.355,.044,.113,.067,.13],[1.766,1.737,-.04,.134,.098,.08]]){
    const poly=[[-.47,-.1],[.5,-.1],[.42,.29],[.18,.61],[.04,.93],[-.39,.75],[-.51,.27]].map(([u,v])=>[x+w*u,y+h*v+w*u*a]);
    masonry(red,poly,z-w*.36,z+w*.35,C(pick(brickColors)),.003,true);
  }

  // Through-wall tie. Flared cruciform plates clamp both remaining faces.
  function anchor(x,y,s){
    const face=(z0,z1)=>{
      const cap=z=>.173+(z-.175)*.51;
      return s>0?[cap(z0),cap(z1)]:[-cap(z1),-cap(z0)];
    };
    const poly=[];
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.672;
      for(const [dx,dy] of [[.042,-.027],[.167,-.038],[.186,-.032],[.191,-.023],[.191,.023],[.186,.032],[.167,.038],[.042,.027]]){
        poly.push([x+Math.cos(a)*dx-Math.sin(a)*dy,y+Math.sin(a)*dx+Math.cos(a)*dy]);
      }
    }
    masonry(iron,poly,...face(.174,.195),C(0x414a48),.0039);
    function disk(batch,r,a,b,n,color){
      const pts=Array.from({length:n},(_,j)=>[x+r*Math.cos(j*TAU/n+.36),y+r*Math.sin(j*TAU/n+.36)]);
      masonry(batch,pts,...face(a,b),C(color),.00155);
    }
    disk(iron,.066,.193,.208,16,0x5e6259);
    disk(rust,.049,.206,.215,16,0x99592f);
    disk(iron,.039,.214,.242,6,0x494d4d);
    disk(rust,.018,.241,.251,10,0x6c4834);
  }
  for(const s of [-1,1])anchor(-1.536,1.315,s);
  // Dark tapered checks and a narrow rubbed lip edge. The little forks
  // follow the step pattern of the lime bedding.
  function check(path,s){
    let prev;
    for(const [x,y,w] of path){
      const row=[];
      for(const [dx,dz,col] of [[-.72,.1755,0xcf9062],[-.43,.177,0x5d3529],[.46,.1768,0x4d2e21]]){
        row.push(put(cracks,V(x+w*dx,y,s*dz),C(col),dx+.72,y));
      }
      if(prev)for(let i=0;i<2;i++){
        if(s===1)cracks.idx.push(prev[i],row[i],row[i+1],prev[i],row[i+1],prev[i+1]);
        else cracks.idx.push(prev[i],row[i+1],row[i],prev[i],prev[i+1],row[i+1]);
      }
      prev=row;
    }
  }
  for(const s of [-1,1]){
    check([[-1.376,1.809,.019],[-1.38,1.774,.017],[-1.405,1.744,.015],[-1.351,1.704,.014],[-1.33,1.629,.011],
      [-1.298,1.61,.014],[-1.277,1.566,.008],[-1.282,1.541,.01],[-1.264,1.499,.012],[-1.183,1.42,.009],
      [-1.211,1.377,.004],[-1.173,1.313,.002]],s);
    check([[1.559,1.452,.016],[1.548,1.44,.019],[1.533,1.411,.018],[1.492,1.371,.016],[1.503,1.287,.01],
      [1.464,1.251,.008],[1.407,1.246,.009],[1.386,1.203,.009],[1.375,1.121,.006],[1.348,1.083,.001]],s);
    check([[1.492,1.37,.007],[1.561,1.339,.006],[1.593,1.284,.002]],s);
  }
  [red,stone,bed,iron,rust,cracks].forEach(finish);
  return root;
}
