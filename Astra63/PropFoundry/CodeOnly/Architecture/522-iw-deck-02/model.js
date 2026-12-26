import * as THREE from 'three';

// 4 x 4 m modular floor bay. Walk at y=0, underside at -.292 m.
// X-running boards, 400 mm joist centres. Repeat every 4 m in either axis.
export const view=[.48,1.26,1];

function randomSource(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

// A strip atlas: each grain line bends around its own small set of knots.
function oakGrain(){
  if(typeof document==='undefined')return null;
  const rnd=randomSource(81274);
  const canvas=document.createElement('canvas');
  const width=canvas.width=2048, height=canvas.height=2048, rowHeight=height/24;
  const c=canvas.getContext('2d');
  c.fillStyle='#eee9e0';c.fillRect(0,0,width,height);
  for(let k=0;k<24;k++){
    c.save();
    c.translate(0,k*rowHeight);c.beginPath();c.rect(0,0,width,rowHeight);c.clip();
    const knots=[],alpha=rnd()*8;
    for(let j=0;j<2+rnd()*2;j++){
      knots.push([75+440*j+310*rnd(),12+64*rnd(),8+13*rnd(),4+6*rnd()]);
    }
    for(let j=-10;j<74;j++){
      const y=j*1.45+2*rnd(), f=.12+.8*rnd();
      c.beginPath();
      for(let x=-5;x<width+16;x+=8){
        let v=y+3*Math.sin(.011*x+.05*y+alpha)+1.4*Math.sin(.021*x+.13*y)+.7*Math.sin(.037*x+.2*y+alpha);
        for(const [cx,cy,rx,ry] of knots){
          const u=(x-cx)/rx,d=(v-cy)/ry;
          if(Math.abs(u)<10&&Math.abs(d)<6){
            v+=Math.sign(d)*ry*1.48*Math.exp(-u*u*.065-d*d*.104);
          }
        }
        c.lineTo(x,v+rnd()*.55);
      }
      c.strokeStyle=j%6===0?'rgba(255,254,231,.48)':'rgba(111,60,27,'+(.025+f*f*.155)+')';
      c.lineWidth=.45+f*f*2.5;c.stroke();
    }
    for(const [x,y,rx,ry] of knots){
      c.save();c.translate(x,y);c.rotate((rnd()-.5)*.32);
      for(let i=5;i>=1;i--){
        c.beginPath();c.ellipse(0,0,rx*i*.44,ry*i*.36,0,0,2*Math.PI);
        c.strokeStyle='rgba(92,47,27,.44)';c.lineWidth=.9;c.stroke();
        c.fillStyle=i===1?'#925838':'rgba(120,65,29,.052)';c.fill();
      }
      c.beginPath();c.moveTo(-rx*2,0);c.lineTo(0,-1);c.lineTo(rx*2,.75);
      c.strokeStyle='#895f3d';c.stroke();c.restore();
    }
    for(let i=0;i<430;i++){
      c.fillStyle=i%5===0?'rgba(253,250,229,.48)':'rgba(101,63,43,.18)';
      c.fillRect(width*rnd(),rowHeight*rnd(),1+24*rnd()**3,.7+rnd());
    }
    c.restore();
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.name='Planed timber grain and knots';texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;
  return texture;
}

export function createProp(){
  const root=new THREE.Group();
  root.name='Plank floor on blocked timber joists';
  const rnd=randomSource(89891);
  const timber=new THREE.MeshStandardMaterial({name:'Oiled oak boards',map:oakGrain(),roughness:.58,vertexColors:true});
  const joist=new THREE.MeshStandardMaterial({name:'Sawn heartwood joists',map:timber.map,roughness:.82,vertexColors:true});
  const iron=new THREE.MeshStandardMaterial({name:'Hammered iron flooring nails',metalness:.55,roughness:.52,vertexColors:true});
  const rust=new THREE.MeshStandardMaterial({name:'Oxidation around nail heads',roughness:.81,vertexColors:true});
  const parts=new Map();
  // Flat faces have independent atlas coordinates and burnished arrises.
  function quad(material,points,color,uv=[0,0,1,1]){
    if(!parts.has(material))parts.set(material,{p:[],u:[],c:[]});
    const a=parts.get(material);
    const [u,v,w,h]=uv;
    for(const j of [0,1,2,0,2,3]){
      a.p.push(...points[j]);a.u.push(j===1||j===2?w:u,j<2?v:h);a.c.push(color.r,color.g,color.b);
    }
  }
  function board(mat,x,y,z,length,depth,breadth,bevel,tone,across=false){
    const color=new THREE.Color(tone).multiplyScalar(.78+.11*rnd());
    const at=(u,v,w)=>across?[x-w,y+v,z+u]:[x+u,y+v,z+w];
    const ring=(inset,v)=>{
      const a=length/2-inset,b=breadth/2-inset;
      return [at(-a,v,b),at(a,v,b),at(a,v,-b),at(-a,v,-b)];
    };
    const lo=ring(bevel,-depth),lower=ring(0,bevel-depth),upper=ring(0,-bevel),hi=ring(bevel,0);
    const uv=(size,span=1)=>{
      const f=Math.floor(rnd()*24),delta=size/4*.995,offset=rnd()*(1-delta);
      const v=(f+.06)/24,t=(f+.06+.87*span)/24;
      return rnd()<.5?[offset,v,offset+delta,t]:[offset+delta,t,offset,v];
    };
    quad(mat,hi,color,uv(length));
    quad(mat,lo.slice().reverse(),color.clone().multiplyScalar(.74),uv(length));
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      const len=i%2?breadth:length;
      const strip=(a,b,value,span)=>quad(mat,[a[i],a[j],b[j],b[i]],color.clone().multiplyScalar(value),uv(len,span));
      strip(lo,lower,.58,.13);
      strip(lower,upper,i%2?.62:.84,Math.min(depth/.2,1));
      strip(upper,hi,i%2?.58:i===0?1.08:.65,.14);
    }
  }
  function nail(x,y,z,r,side=0){
    const angle=.65*(rnd()-.5),a=Math.cos(angle),b=Math.sin(angle);
    function head(radius,h){
      const pts=[];
      for(let i=0;i<4;i++){
        const u=(i===0||i===3?-1:1)*radius,w=(i<2?1:-1)*radius;
        const dx=u*a-w*b,dz=u*b+w*a;
        pts.push(side?[x+dx,y-dz*side,z+side*h]:[x+dx,y+h,z+dz]);
      }
      return pts;
    }
    const outer=head(1.52*r,.00014),middle=head(r,.00038),top=head(.78*r,.00078);
    const color=new THREE.Color(rnd()<.4?0x716051:0x51463b);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(rust,[outer[i],outer[j],middle[j],middle[i]],new THREE.Color(0x71412c));
      quad(iron,[middle[i],middle[j],top[j],top[i]],color);
    }
    quad(iron,top,color.clone().multiplyScalar(1.26));
  }

  const centers=[-1.949,-1.6,-1.2,-.8,-.4,0,.4,.8,1.2,1.6,1.949];
  const cuts=[[3,8],[5],[2,7],[4,8],[6],[3,7],[5,8],[2,6],[4],[7],[3,6],[5],[2,8],[4,7],[6],[3,8],[5],[2,6],[4,8],[7]];
  const colors=[0xc48350,0xd7a76f,0xd4965d,0xc39768,0xd5a36d,0xbb7949,0xdeb57e,0xc88952];
  const surface=-.00078;
  for(let row=0;row<20;row++){
    const z=-1.9+row*.2;
    const joints=cuts[row];
    const limits=[-2,...joints.map(i=>centers[i]),2];
    for(let k=1;k<limits.length;k++){
      const l=limits[k-1]+(k===1?0:.0018), r=limits[k]-(k===limits.length-1?0:.0018);
      const color=colors[Math.floor(rnd()*colors.length)];
      board(timber,(l+r)/2,surface,z,r-l,.052+surface,.197,.0047,color);
    }
    // Cut nails straddle each joint, carried by the same joist below.
    for(let i=0;i<centers.length;i++){
      const offsets=joints.includes(i)?[-.029,.029]:[0];
      for(const d of offsets)for(const side of [-1,1]){
        nail(centers[i]+d+(rnd()-.5)*.005,surface,z+side*(.052+.007*rnd()),.0057);
      }
    }
  }

  // Perimeter rims tie the joists together; staggered blocking arrests twist.
  for(const s of [-1,1]){
    board(joist,0,-.052,1.9616*s,4,.24,.0752,.005,0xb07142);
    for(const x of centers)for(const y of [-.112,-.233])nail(x,y,1.99922*s,.009,s);
  }
  for(let i=0;i<centers.length;i++){
    const x=centers[i];
    board(joist,x,-.052,0,3.848,.24,.102,.005,i%2?0x9e633e:0xaa7045,true);
    if(i===0)continue;
    const prev=centers[i-1];
    board(joist,(x+prev)*.5,-.052,i%2?.043:-.043,x-prev-.102,.204,.079,.004,0x925435);
  }
  for(const [material,a] of parts){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));
    g.computeVertexNormals();
    const mesh=new THREE.Mesh(g,material);mesh.name=material.name;root.add(mesh);
  }
  return root;
}
